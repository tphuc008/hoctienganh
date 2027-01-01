/* Shared exercise state. Standalone Tutor drafts stay device-local, never submit to Supabase. */
(function(g){
"use strict";
const load=n=>typeof module==="object"&&module.exports?require("./"+n+".js"):g[({registry:"ExerciseRegistry",validator:"ExerciseValidator",grading:"ExerciseGrading"})[n]];
const R=load("registry"),V=load("validator"),G=load("grading");
const key=d=>d.legacyDraft?.key||"eph:exercise:v1:"+d.id;
const fingerprint=e=>{let x=2166136261;for(const c of JSON.stringify(e)){x^=c.charCodeAt(0);x=Math.imul(x,16777619)}return (x>>>0).toString(36)};
const read=(d,storage)=>{try{return JSON.parse(storage.getItem(key(d))||"null")||{}}catch(_){return {}}};
function decode(q,v,legacy){
 if(!legacy||typeof v!=="string")return v;
 return q.type==="true-false"?({T:"true",F:"false"}[v]||v):q.type==="mcq-single"?v.toLowerCase():v;
}
function encode(q,v,legacy){
 if(!legacy||typeof v!=="string")return v;
 return q.type==="true-false"?({true:"T",false:"F"}[v]||v):q.type==="mcq-single"?v.toUpperCase():v;
}
function sanitize(q,v){
 const input=R.types[q.type].input,opts=R.options(q);
 if(input==="multi"||input==="order"){
  if(!Array.isArray(v))return [];
  return [...new Set(v.filter(k=>opts.some(o=>o.id===k)))].slice(0,input==="multi"?q.selectCount:opts.length);
 }
 if(input==="choice"||input==="select")return opts.some(o=>o.id===v)?v:"";
 return typeof v==="string"?v.slice(0,input==="long"?30000:2000):"";
}
function create(exercise,descriptor,storage){
 V.assertValid(exercise);
 const qs=R.questions(exercise),byId=new Map(qs.map(q=>[q.id,q])),sig=fingerprint(exercise),legacy=descriptor.legacyDraft?.encoding==="letter-tf";
 const fresh=()=>({answers:{},checked:{},section:0,question:0,submitted:false,review:false});
 const previous=read(descriptor,storage);let state=fresh(),saved=true;
 if(previous.fingerprint===sig||legacy&&!previous.fingerprint){
  for(const q of qs){const v=sanitize(q,decode(q,previous.answers?.[q.id],legacy));if(G.answered(q,v)||Array.isArray(v)&&v.length||typeof v==="string"&&v)state.answers[q.id]=v}
  state.section=Math.min(exercise.sections.length-1,Math.max(0,Number.isInteger(previous.active)?previous.active:0));
  state.question=Math.min(qs.length-1,Math.max(0,Number.isInteger(previous.question)?previous.question:0));
  for(const q of qs)if(exercise.grading==="auto"&&exercise.feedback==="immediate"&&previous.checked?.[q.id]===true&&G.answered(q,state.answers[q.id]))state.checked[q.id]=true;
  state.submitted=previous.submitted===true&&qs.every(q=>G.answered(q,state.answers[q.id]));
  state.review=state.submitted&&previous.review===true;
 }
 function save(){
  try{const answers=Object.fromEntries(qs.filter(q=>Object.hasOwn(state.answers,q.id)).map(q=>[q.id,encode(q,state.answers[q.id],legacy)]));
   storage.setItem(key(descriptor),JSON.stringify({fingerprint:sig,answers,active:state.section,question:state.question,checked:state.checked,submitted:state.submitted,review:state.review,answered:qs.filter(q=>G.answered(q,state.answers[q.id])).length}));saved=true;
  }catch(_){saved=false}
  return saved;
 }
 function setAnswer(id,value){const q=byId.get(id);if(!q||state.submitted||state.checked[id])return false;state.answers[id]=sanitize(q,value);save();return true}
 function check(id){const q=byId.get(id);if(!q||exercise.grading!=="auto"||exercise.feedback!=="immediate"||!G.answered(q,state.answers[id]))return false;state.checked[id]=true;save();return true}
 function submit(){if(!qs.every(q=>G.answered(q,state.answers[q.id])))return false;state.submitted=true;state.review=false;save();return true}
 function reveal(){if(state.submitted&&exercise.grading==="auto"){state.review=!state.review;save()}}
 function go(section,question){state.section=Math.max(0,Math.min(exercise.sections.length-1,section));state.question=Math.max(0,Math.min(qs.length-1,question));save()}
 function reset(){state=fresh();save()}
 function summary(){return {answered:qs.filter(q=>G.answered(q,state.answers[q.id])).length,total:qs.length,score:state.submitted?G.score(exercise,state.answers):null,submitted:state.submitted,saved}}
 return {get state(){return state},exercise,qs,setAnswer,check,submit,reveal,go,reset,summary,save};
}
function progress(d,storage){const raw=read(d,storage);let count=0;for(const v of Object.values(raw.answers||{})){if(typeof v==="string"&&v.trim()||Array.isArray(v)&&v.length)count++}return {answered:Math.min(d.total,Number.isInteger(raw.answered)?Math.max(0,raw.answered):count),submitted:raw.submitted===true}}
const api={create,key,progress,fingerprint,sanitize};
if(typeof module==="object"&&module.exports)module.exports=api;else g.ExerciseEngine=api;
})(typeof window!=="undefined"?window:globalThis);
