(function(g){
"use strict";
const R=typeof module==="object"&&module.exports?require("./registry.js"):g.ExerciseRegistry;
const normalize=s=>String(s??"").normalize("NFKC").trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g," ");
const legacyListeningNormalize=s=>String(s||"").toLowerCase().replace(/[–—-]/g," ").replace(/[^a-z0-9\s']/g," ").replace(/\s+/g," ").trim();
const answered=(q,value)=>Array.isArray(value)?(R.types[q.type].input==="order"?value.length===R.options(q).length:value.length===(q.selectCount||1)):typeof value==="string"&&!!value.trim();
function correct(q,value){
 const t=R.types[q.type];
 if(t.manual||q.answer===undefined)return null;
 if(!answered(q,value))return false;
 if(t.input==="order")return Array.isArray(value)&&value.length===q.answer.length&&value.every((v,i)=>v===q.answer[i]);
 if(t.input==="multi")return Array.isArray(value)&&new Set(value).size===q.answer.length&&q.answer.every(v=>value.includes(v));
 if(t.input==="text"){
  if(q.wordLimit&&String(value).trim().split(/\s+/).length>q.wordLimit)return false;
  return q.answer.some(a=>normalize(a)===normalize(value));
 }
 return q.answer===value;
}
function score(e,answers){if(e.grading==="manual")return null;return R.questions(e).reduce((n,q)=>n+(correct(q,answers[q.id])?1:0),0)}
function legacyListeningCorrect(q,value){return q.type==="mc"?value===q.answer:q.answers.some(a=>legacyListeningNormalize(a)===legacyListeningNormalize(value))}
function answerLabel(q){
 const opts=R.options(q),label=v=>opts.find(o=>o.id===v)?.text||v;
 return Array.isArray(q.answer)?q.answer.map(label).join(R.types[q.type].input==="order"?" → ":" / "):label(q.answer??"");
}
const api={normalize,answered,correct,score,answerLabel,legacyListeningCorrect};
if(typeof module==="object"&&module.exports)module.exports=api;else g.ExerciseGrading=api;
})(typeof window!=="undefined"?window:globalThis);
