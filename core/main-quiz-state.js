/* Main-site mastery quiz domain logic. No DOM, routing, storage or network access. */
(function(global){
"use strict";
function create(size,now=Date.now()){
  return {current:0,answers:Array(size).fill(null),solved:Array(size).fill(false),
    mistakes:Array(size).fill(0),wrongChoices:Array.from({length:size},()=>new Set()),
    skipped:Array(size).fill(false),wordformDrafts:Array(size).fill(""),startedAt:now};
}
function normalize(value){
  return String(value??"").toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:]+$/g,"").replace(/\s+/g," ").trim();
}
function restore(d,bank,fingerprint,now=Date.now()){
  if(!d||d.version!==(bank?.version||1)||!Array.isArray(d.questions)||!d.questions.length
      ||!Array.isArray(d.indices)||d.indices.length!==d.questions.length
      ||!Array.isArray(d.solved)||d.solved.length!==d.questions.length
      ||!Array.isArray(d.mistakes)||d.mistakes.length!==d.questions.length
      ||!Array.isArray(d.sourceHashes)||d.sourceHashes.length!==d.indices.length
      ||d.indices.some((i,p)=>!Number.isInteger(i)||!bank.questions[i]||d.sourceHashes[p]!==fingerprint(bank.questions[i])))return null;
  const size=d.questions.length,state=create(size,Number(d.startedAt)||now);
  const field=(key,fallback)=>Array.isArray(d[key])&&d[key].length===size?d[key]:fallback;
  state.current=Math.max(0,Math.min(size-1,Math.trunc(Number(d.current)||0)));
  state.answers=field("answers",state.answers).slice();
  state.solved=d.solved.map(Boolean);
  state.mistakes=d.mistakes.map(x=>Math.max(0,Number(x)||0));
  state.wrongChoices=d.questions.map((_,i)=>new Set(Array.isArray(d.wrongChoices?.[i])?d.wrongChoices[i]:[]));
  state.skipped=field("skipped",state.skipped).map(Boolean);
  state.wordformDrafts=field("wordformDrafts",state.wordformDrafts).slice();
  return state;
}
function submit(state,q,index,value){
  if(!q||state.solved[index]||!Number.isInteger(index)||index<0||index>=state.solved.length)return "ignored";
  const input=q.kind==="input";
  const choice=input?normalize(value):value;
  if(input?!choice:(!Number.isInteger(choice)||choice<0||choice>=q.o?.length))return "ignored";
  const correct=input?(q.answers||[q.answer]).filter(Boolean).map(normalize).includes(choice):choice===q.a;
  if(correct){
    state.answers[index]=input?String(value).trim():choice;
    state.wordformDrafts[index]="";state.solved[index]=true;
    return "correct";
  }
  state.mistakes[index]++;state.wrongChoices[index].add(choice);
  return "wrong";
}
function skip(state,q,index,enabled){
  if(!enabled||q?.kind!=="input"||state.solved[index]||state.mistakes[index]<5)return false;
  state.skipped[index]=true;state.answers[index]=q.answers?.[0]||q.answer||"";
  state.solved[index]=true;return true;
}
function nextIndex(state,step){
  const n=state.current+step;
  return n<0||n>=state.solved.length||(step>0&&!state.solved[state.current])?state.current:n;
}
function summarize(state){
  const total=state.solved.length,mastered=state.solved.filter(Boolean).length;
  const totalMistakes=state.mistakes.reduce((a,b)=>a+b,0);
  const firstTry=state.mistakes.filter(x=>x===0).length;
  return {total,mastered,totalMistakes,firstTry,pct:total?Math.round(firstTry/total*100):0,complete:total>0&&mastered===total};
}
function snapshot(state){
  return {current:state.current,answers:state.answers,solved:state.solved,mistakes:state.mistakes,
    wrongChoices:state.wrongChoices.map(x=>[...x]),skipped:state.skipped,wordformDrafts:state.wordformDrafts};
}
global.MainQuizState=Object.freeze({create,normalize,restore,submit,skip,nextIndex,summarize,snapshot});
})(window);
