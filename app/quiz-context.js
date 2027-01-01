/* Main application: quiz context; classic-script API for existing routes and print integration. */
// All Grade/Unit metadata and global bank references come from the Content Manifest.
const GRADES=ContentManifest.grades;
const UNITS=ContentManifest.units;
const BANKS=ContentManifest.loadedBanks();

let activeMode="grade";
let activeGrammarSlug="";
let activeGrade=9;
let activeUnit=1;
let activeBank=null;
let activeLevelConfig={};
let activeSet=1;
let activeLevel=null;
let activeSublevelKey="";
let readingScrollTop=0;
let readingQuestionScrollTop=0;
let readingContextText="";
let activeQuestionIndices=[];
let activeQuestions=[];
let activeExplanations=[];

let current=0;
let answers=[];
let solved=[];
let mistakes=[];
let wrongChoices=[];
let skipped=[];
let quizStartedAt=0;
let currentNickname=localStorage.getItem("vocabNickname")||"";
let scoreSubmitted=false;
let quizFinished=false;
let wordformDrafts=[];

function shuffled(items){
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

function shuffleQuestionOptions(question){
  if(question?.lockOptions)return {...question,o:[...(question.o||[])]};
  if(!Array.isArray(question?.o))return {...question};
  const shuffledOptions=shuffled(
    question.o.map((text,originalIndex)=>({text,originalIndex}))
  );
  return {
    ...question,
    o:shuffledOptions.map(item=>item.text),
    a:shuffledOptions.findIndex(item=>item.originalIndex===question.a)
  };
}

function useBank(grade,unit){
  const bank=BANKS[`${grade}-${unit}`];
  if(!bank)return false;
  activeMode="grade";
  activeGrammarSlug="";
  activeGrade=grade;
  activeUnit=unit;
  activeBank=bank;
  activeLevelConfig=bank.levelConfig;
  return true;
}
function useGrammarBank(slug){
  const bank=window.GRAMMAR_BANKS?.[slug];
  if(!bank)return false;
  activeMode="grammar";
  activeGrammarSlug=slug;
  activeGrade=0;
  activeUnit=bank.unit||1;
  activeBank=bank;
  activeLevelConfig=bank.levelConfig;
  return true;
}

function learnerStorageScope(){
  const userId=readLearnerSession()?.user?.id;
  return userId?String(userId):"no-user";
}
function vocabProgressKey(){
  return "g12_vocab_progress_v3_"+learnerStorageScope()+"_u"+activeUnit;
}
function readVocabProgress(){
  if(activeGrade!==12)return {version:0,items:{}};
  try{
    const data=JSON.parse(localStorage.getItem(vocabProgressKey())||"null");
    if(data&&typeof data==="object")return {version:data.version||0,items:data.items||{}};
  }catch(_){}
  return {version:activeBank?.version||1,items:{}};
}
function writeVocabProgress(data){
  if(activeGrade!==12)return;
  data.version=activeBank?.version||data.version||1;
  try{localStorage.setItem(vocabProgressKey(),JSON.stringify(data))}catch(_){}
}
function contextProgressKey(){
  return "context_guessing_progress_v2_"+learnerStorageScope()+"_g"+activeGrade+"_u"+activeUnit;
}
function readContextProgress(){
  try{
    const data=JSON.parse(localStorage.getItem(contextProgressKey())||"null");
    if(data&&typeof data==="object")return {items:data.items||{}};
  }catch(_){}
  return {items:{}};
}
function writeContextProgress(data){
  try{localStorage.setItem(contextProgressKey(),JSON.stringify({items:data.items||{}}))}catch(_){}
}
function contextProgressRank(index,progress){
  const q=activeBank.questions[index]||{};
  const id=q.targetId||q.id||("cg-"+index);
  const st=progress.items[id];
  if(!st)return [0,0,0];
  const seen=Number(st.seenCount)||0;
  const wrong=Number(st.wrongAttempts)||0;
  const first=Number(st.firstTryCorrect)||0;
  const acc=seen?first/seen:0;
  const weakness=wrong>0&&acc<0.75?0:1;
  return [weakness,Number(st.lastSeen)||0,seen];
}
function pickContextAdaptive(pool,count,progress){
  const candidates=shuffled([...(pool||[])]);
  candidates.sort((a,b)=>{
    const A=contextProgressRank(a,progress),B=contextProgressRank(b,progress);
    return A[0]-B[0] || A[1]-B[1] || A[2]-B[2];
  });
  return candidates.slice(0,Math.max(0,count));
}
function recordContextProgress(question,wrongCount){
  if(!question)return;
  const id=question.targetId||question.id;
  if(!id)return;
  const data=readContextProgress();
  const st=data.items[id]||{seenCount:0,firstTryCorrect:0,wrongAttempts:0,lastSeen:0};
  st.seenCount++;
  if(!wrongCount)st.firstTryCorrect++;
  st.wrongAttempts+=Number(wrongCount)||0;
  st.lastSeen=Date.now();
  data.items[id]=st;
  writeContextProgress(data);
}
function progressRank(index,progress){
  const q=activeBank.questions[index]||{};
  const id=q.targetId||q.id||("q-"+index);
  const st=progress.items[id];
  if(!st)return [0,0,0];
  const seen=Number(st.seenCount)||0;
  const first=Number(st.firstTryCorrect)||0;
  const wrong=Number(st.wrongAttempts)||0;
  const acc=seen?first/seen:0;
  let band=2;
  if(st.mastery==="weak" || (wrong>0&&acc<0.7))band=1;
  else if(st.mastery==="mastered" || (seen>=3&&acc>=0.8))band=3;
  return [band,Number(st.lastSeen)||0,seen];
}
function pickAdaptive(pool,count,progress,exclude=new Set()){
  const candidates=shuffled((pool||[]).filter(i=>!exclude.has(i)));
  candidates.sort((a,b)=>{
    const A=progressRank(a,progress),B=progressRank(b,progress);
    return A[0]-B[0] || A[1]-B[1] || A[2]-B[2];
  });
  return candidates.slice(0,Math.max(0,count));
}
function recordVocabProgress(question,wrongCount){
  if(!question)return;
  if(question.type==="context_guessing")recordContextProgress(question,wrongCount);
  if(activeGrade!==12)return;
  const id=question.targetId||question.id;
  if(!id)return;
  const data=readVocabProgress();
  const st=data.items[id]||{seenCount:0,firstTryCorrect:0,wrongAttempts:0,lastSeen:0,mastery:"new"};
  st.seenCount++;
  if(!wrongCount)st.firstTryCorrect++;
  st.wrongAttempts+=Number(wrongCount)||0;
  st.lastSeen=Date.now();
  const acc=st.firstTryCorrect/st.seenCount;
  if(wrongCount>0&&acc<0.75)st.mastery="weak";
  else if(st.seenCount>=3&&acc>=0.8)st.mastery="mastered";
  else st.mastery="learning";
  data.items[id]=st;
  writeVocabProgress(data);
}
function setCompletionKey(grade,unit){
  return "set_completion_v2_"+learnerStorageScope()+"_g"+grade+"_u"+unit;
}
function completedSets(grade,unit){
  try{return JSON.parse(localStorage.getItem(setCompletionKey(grade,unit))||"{}")}catch(_){return {}}
}
function isSetCompleted(grade,unit,setNo){
  return !!completedSets(grade,unit)[String(setNo)];
}
function markSetCompleted(grade,unit,setNo){
  const data=completedSets(grade,unit);
  data[String(setNo)]={completedAt:new Date().toISOString()};
  try{localStorage.setItem(setCompletionKey(grade,unit),JSON.stringify(data))}catch(_){}
}
function getUnitSetNumbers(){
  return Object.keys(activeLevelConfig||{}).map(Number).filter(Number.isFinite).sort((a,b)=>a-b);
}
function explanationForQuestion(question,index){
  return activeBank?.explanationById?.[question?.id] || activeBank?.explanations?.[index] || {};
}
function loadQuestionPool(indices,{shuffleOrder=true}={}){
  activeQuestionIndices=shuffleOrder?shuffled(indices):[...indices];
  activeQuestions=activeQuestionIndices.map(i=>shuffleQuestionOptions(activeBank.questions[i]));
  activeExplanations=activeQuestions.map((q,pos)=>activeBank?.explanationById?.[q.id]||activeBank.explanations[activeQuestionIndices[pos]]||{});
}
function selectSet(setNo){
  const requested=Number(setNo)||1;
  const available=getUnitSetNumbers();
  const safe=available.includes(requested)?requested:(available[0]||1);
  activeSet=safe;
  activeLevel=activeLevelConfig[safe];
  activeSublevelKey="";

  if(activeMode==="grammar"){
    loadQuestionPool(activeLevel.pool||[],{shuffleOrder:false});
    return;
  }

  if(activeLevel?.contextGuessing){
    activeQuestionIndices=[];
    activeQuestions=[];
    activeExplanations=[];
    return;
  }
  if(activeLevel?.fixedOrder){
    loadQuestionPool(activeLevel.pool||[],{shuffleOrder:false});
    return;
  }
  if(activeLevel?.readingTail){
    const pool=[...(activeLevel.pool||[])];
    const head=pool.slice(0,Math.max(0,pool.length-5));
    const tail=pool.slice(-5);
    activeQuestionIndices=shuffled(head).concat(tail);
    activeQuestions=activeQuestionIndices.map(i=>shuffleQuestionOptions(activeBank.questions[i]));
    activeExplanations=activeQuestions.map((q,pos)=>activeBank?.explanationById?.[q.id]||activeBank.explanations[activeQuestionIndices[pos]]||{});
  }else if(activeGrade===12&&activeLevel?.sessionSize){
    const progress=readVocabProgress();
    const selected=[];
    const used=new Set();
    const mix=activeLevel.mix||{};
    const add=(pool,count)=>{
      const picked=pickAdaptive(pool,count,progress,used);
      picked.forEach(i=>{selected.push(i);used.add(i)});
    };
    if(mix.source)add(activeLevel.sourcePool||activeLevel.pool,mix.source);
    if(mix.external)add(activeLevel.externalPool||activeLevel.pool,mix.external);
    if(!mix.source&&!mix.external)add(activeLevel.pool,activeLevel.sessionSize);
    if(selected.length<activeLevel.sessionSize)add(activeLevel.pool,activeLevel.sessionSize-selected.length);
    loadQuestionPool(selected.slice(0,activeLevel.sessionSize),{shuffleOrder:true});
  }else{
    loadQuestionPool(activeLevel.pool||[],{shuffleOrder:true});
  }
}
function getSetCount(setNo){return activeLevelConfig[setNo]?.sessionSize||activeLevelConfig[setNo]?.pool?.length||0}
function getSetLevel(setNo){return activeLevelConfig[setNo]?.label||"B1–B2"}
function getSetLevelName(setNo){return activeLevelConfig[setNo]?.name||"Medium"}
function getSetNote(setNo){return activeLevelConfig[setNo]?.note||getSetLevelName(setNo)}
function currentUnitLabel(){
  return activeBank?.displayUnitLabel || (activeBank?.reviewMode?"Ôn lại cơ bản":"Unit "+activeUnit);
}
function currentUnitEyebrow(){
  return activeBank?.reviewMode?"Ôn lại cơ bản":"Unit "+String(activeBank?.displayUnitNumber||activeUnit).padStart(2,"0");
}
function getSetTitle(setNo){
  const cfg=activeLevelConfig[setNo];
  if(activeBank?.reviewMode)return "Ôn tập · Set "+setNo;
  return cfg?.title || (cfg?.contextGuessing?"Context Guessing Reading":"Vocabulary Practice "+setNo);
}
function getSetIcon(setNo){
  return activeLevelConfig[setNo]?.contextGuessing?"8":String(setNo);
}
