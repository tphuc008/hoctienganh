/* Reusable controls; one renderer per interaction, independent of skill/template. */
(function(g){
"use strict";
const R=g.ExerciseRegistry,G=g.ExerciseGrading;
const h=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function control(q,v,locked=false){
 const t=R.types[q.type],opts=R.options(q),d=locked?" disabled":"",k=h(q.id),a=Array.isArray(v)?v:[v];
 if(t.input==="choice"||t.input==="multi"){
  return '<div class="ex-options" role="group" aria-label="'+h(q.prompt)+'">'+opts.map((o,i)=>'<label class="ex-option"><input type="'+(t.input==="multi"?"checkbox":"radio")+'" name="q-'+k+'" data-answer="'+k+'" value="'+h(o.id)+'"'+(a.includes(o.id)?" checked":"")+d+'><span>'+(t.fixed?"":"<b>"+String.fromCharCode(65+i)+".</b> ")+h(o.text)+'</span></label>').join("")+'</div>'+(t.input==="multi"?'<p class="ex-muted">Choose '+q.selectCount+' answers.</p>':'');
 }
 if(t.input==="select")return '<select aria-label="'+h(q.prompt)+'" data-answer="'+k+'"'+d+'><option value="">Choose an answer</option>'+opts.map(o=>'<option value="'+h(o.id)+'"'+(o.id===v?" selected":"")+'>'+h(o.text)+'</option>').join("")+'</select>';
 if(t.input==="order"){
  let order=Array.isArray(v)?v:[];
  return '<div class="ex-order">'+order.map((id,i)=>'<div><b>'+String(i+1)+'.</b> '+h(opts.find(o=>o.id===id)?.text)+'<button type="button" data-order-remove="'+k+'" data-value="'+h(id)+'"'+d+' aria-label="Remove item">×</button></div>').join("")+'</div><div class="ex-options">'+opts.filter(o=>!order.includes(o.id)).map(o=>'<button class="ex-secondary" type="button" data-order-add="'+k+'" data-value="'+h(o.id)+'"'+d+'>'+h(o.text)+'</button>').join("")+'</div>';
 }
 if(t.input==="long")return '<textarea rows="7" data-answer="'+k+'" aria-label="'+h(q.prompt)+'" placeholder="'+(q.type==="speaking-prompt"?"Optional notes / mark practised below":"Write your response here")+'"'+d+'>'+h(v||"")+'</textarea>'+(q.type==="speaking-prompt"&&!locked?'<button class="ex-secondary" type="button" data-practised="'+k+'">Mark as practised</button>':'')+'<p class="ex-muted" data-word-count="'+k+'">'+words(v)+' words'+(q.wordLimit?' · target '+q.wordLimit:'')+'</p>';
 return '<input class="ex-fill" type="text" data-answer="'+k+'" aria-label="'+h(q.prompt)+'" autocomplete="off" spellcheck="false" value="'+h(v||"")+'" placeholder="'+(q.wordLimit?"Max "+q.wordLimit+" word"+(q.wordLimit===1?"":"s"):"Enter your answer")+'"'+d+'>';
}
const words=v=>String(v||"").trim().split(/\s+/).filter(Boolean).length;
function timeText(seconds){const n=Math.floor(seconds);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")}
function timecode(q){if(!Number.isFinite(q.time))return "";return '<span class="ex-muted ex-timecode">Approx. audio: '+timeText(q.time)+(Number.isFinite(q.timeEnd)?"–"+timeText(q.timeEnd):"")+"</span>"}
function solution(q,exercise){
 const x=q.solution;
 if(x&&g.ExplanationV1){
  const opts=R.options(q),fields={type:exercise.skill==="vocabulary"&&opts.length===4?"vocabulary":"exercise",answer:G.answerLabel(q),quickReason:x.quickReason,evidence:Array.isArray(x.evidence)?x.evidence.filter(v=>typeof v==="string"):[],reasoning:x.reasoning,application:x.application,options:opts.map(o=>({word:o.text,correct:o.id===q.answer,analysis:x.analysis?.find(a=>a.id===o.id)?.text||""})),examples:opts.map(o=>({word:o.text,en:x.examples?.find(a=>a.id===o.id)?.en||"",vi:x.examples?.find(a=>a.id===o.id)?.vi||""})),needsReview:q.explanationStatus==="needs_review"};
  return g.ExplanationV1.render(fields)+timecode(q);
 }
 return '<div class="ex-solution"><b>Answer: '+h(G.answerLabel(q))+'</b>'+(q.explanation?'<p>'+h(q.explanation)+'</p>':'')+((exercise.skill!=="grammar"||q.explanationStatus==="needs_review")?'<p class="ex-muted">Detailed explanation pending review.</p>':'')+timecode(q)+'</div>';
}
function card(q,v,state,exercise,n){
 const checked=!!state.checked[q.id],marked=exercise.grading==="auto"&&(state.submitted||checked),show=checked||state.review,ok=marked?G.correct(q,v):false;
 let cls=marked?" "+(ok?"ex-correct":"ex-wrong"):"";
 return '<article class="ex-question'+cls+'" id="question-'+h(q.id)+'"><div class="ex-q-top"><span>Question '+n+'</span><span>'+h(R.types[q.type].label)+'</span></div><h3>'+h(q.prompt)+'</h3>'+
 (q.context?'<p class="ex-context">'+h(q.context)+'</p>':'')+(q.root?'<p><b>Base word:</b> '+h(q.root)+'</p>':'')+(q.cue?'<p><b>Key word:</b> '+h(q.cue)+'</p>':'')+(q.sentences?'<ol>'+q.sentences.map(s=>'<li>'+h(s)+'</li>').join("")+'</ol>':'')+(q.clues?'<div class="ex-clues"><b>Guiding clues</b><ul>'+q.clues.map(c=>'<li>'+h(c)+'</li>').join("")+'</ul></div>':'')+
 control(q,v,state.submitted||checked)+(q.time!==undefined&&exercise.media&&exercise.media.kind!=="apple-podcasts"?'<button type="button" class="ex-secondary ex-replay" data-seek="'+q.time+'">Replay from '+Math.floor(q.time/60)+':'+String(Math.floor(q.time%60)).padStart(2,"0")+'</button>':'')+
 (exercise.grading==="auto"&&exercise.feedback==="immediate"&&!checked&&!state.submitted?'<button class="ex-primary ex-check" type="button" data-check="'+h(q.id)+'">Check answer</button>':'')+
 (marked?'<p class="ex-result" role="status">'+(ok?'Correct':'Incorrect')+'</p>':'')+
 (show&&marked?solution(q,exercise):"")+'</article>';
}
g.ExerciseControls={h,control,card,words};
})(window);
