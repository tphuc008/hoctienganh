(function(g){
"use strict";
const R=typeof module==="object"&&module.exports?require("./registry.js"):g.ExerciseRegistry;
const id=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9_-]{0,99}$/.test(x);
const str=x=>typeof x==="string"&&x.trim().length>0;
const strings=x=>Array.isArray(x)&&x.length>0&&x.every(str);
const unique=x=>new Set(x).size===x.length;
function validate(e){
 const errors=[],req=(ok,path,msg)=>{if(!ok)errors.push(path+": "+msg);return !!ok};
 if(!e||typeof e!=="object")return ["exercise: expected object"];
 req(e.schemaVersion===1,"schemaVersion","expected 1");
 req(id(e.id),"id","stable slug required");
 req(str(e.title),"title","required");
 req(R.skills.includes(e.skill),"skill","unknown skill");
 req(str(e.level),"level","required");
 req(R.layouts.includes(e.template),"template","unknown layout");
 req(["auto","manual"].includes(e.grading),"grading","choose auto or manual");
 req(["submit","immediate"].includes(e.feedback),"feedback","choose submit or immediate");
 if(e.template==="listening-split"){
  const m=e.media;
  const podcast=!!m&&m.kind==="apple-podcasts"&&typeof m.src==="string"&&(()=>{try{const u=new URL(m.src);const episode=u.searchParams.get("i");return u.protocol==="https:"&&u.hostname==="embed.podcasts.apple.com"&&u.pathname.includes("/podcast/")&&episode!==null&&Number.isInteger(Number(episode))&&Number(episode)>0}catch(_){return false}})();
  req(m&&(m.kind==="youtube"&&/^[A-Za-z0-9_-]{11}$/.test(m.id)||m.kind==="audio"&&typeof m.src==="string"&&/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:mp3|wav|ogg|m4a)$/i.test(m.src)||podcast),"media","valid video, relative audio, or approved Apple Podcasts embed required");
 }
 if(e.template==="reading-split")req(strings(e.passage),"passage","paragraphs required");
 if(["speaking-practice","writing-practice"].includes(e.template))req(e.grading==="manual","grading","open skills require manual assessment");
 if(!req(Array.isArray(e.sections)&&e.sections.length,"sections","nonempty array required"))return errors;
 const seen=new Set(),sectionIds=new Set();
 for(const [i,s] of e.sections.entries()){
  const sp="sections["+i+"]";
  if(!s||typeof s!=="object"){errors.push(sp+": expected object");continue}
  req(id(s.id)&&!sectionIds.has(s.id),sp+".id","unique slug required");sectionIds.add(s.id);
  req(str(s.title),sp+".title","required");
  if(!req(Array.isArray(s.questions)&&s.questions.length,sp+".questions","nonempty array required"))continue;
  for(const [j,q] of s.questions.entries()){
   const p=sp+".questions["+j+"]";
   if(!q||typeof q!=="object"){errors.push(p+": expected object");continue}
   req(id(q.id)&&!seen.has(q.id),p+".id","unique stable slug required");seen.add(q.id);
   const t=R.types[q.type];if(!req(Object.hasOwn(R.types,q.type),p+".type","unknown question type"))continue;
   req(str(q.prompt),p+".prompt","required");
   if(q.clues!==undefined)req(strings(q.clues),p+".clues","nonempty strings");
   if(q.time!==undefined)req(Number.isFinite(q.time)&&q.time>=0,p+".time","nonnegative seconds");
   if(q.timeEnd!==undefined){req(Number.isFinite(q.timeEnd)&&q.timeEnd>=0,p+".timeEnd","nonnegative seconds");req(Number.isFinite(q.time)&&Number.isFinite(q.timeEnd)&&q.timeEnd>q.time,p+".timeEnd","must be greater than time");}
   if(q.wordLimit!==undefined)req(Number.isInteger(q.wordLimit)&&q.wordLimit>0,p+".wordLimit","positive integer");
   if(q.type==="word-formation")req(str(q.root),p+".root","required");
   if(q.type==="trio")req(strings(q.sentences)&&q.sentences.length===3,p+".sentences","three contexts required");
   if(t.manual)req(e.grading==="manual"&&q.answer===undefined,p+".answer","open response must be manual without answer key");
   const choice=["choice","multi","select","order"].includes(t.input);
   let opts=R.options(q);
   if(choice){
    if(!req(Array.isArray(opts)&&opts.length>=2&&opts.every(o=>o&&id(o.id)&&str(o.text))&&unique(opts.map(o=>o.id)),p+".options","at least two unique option IDs/text required"))continue;
    const valid=a=>opts.some(o=>o.id===a),a=q.answer;
    if(t.input==="multi")req(Number.isInteger(q.selectCount)&&q.selectCount>=2&&q.selectCount<=opts.length,p+".selectCount","invalid selection count");
    if(e.grading==="auto"||a!==undefined){
     if(t.input==="multi"||t.input==="order")req(Array.isArray(a)&&unique(a)&&a.every(valid)&&a.length===(t.input==="order"?opts.length:q.selectCount),p+".answer","invalid option list");
     else req(valid(a),p+".answer","must match option ID");
    }
   }else if(!t.manual&&(e.grading==="auto"||q.answer!==undefined))req(strings(q.answer),p+".answer","nonempty accepted strings required");
  }
  if(s.notes!==undefined){
   req(e.feedback==="submit",sp+".notes","note groups use submit feedback");
   if(!req(Array.isArray(s.notes)&&s.notes.length&&s.notes.every(b=>b&&str(b.heading)&&strings(b.rows)),sp+".notes","valid blocks required"))continue;
   const gaps=s.notes.flatMap(b=>b.rows.flatMap(row=>[...row.matchAll(/\{([a-z0-9_-]+)\}/g)].map(m=>m[1])));
   req(gaps.length===s.questions.length&&unique(gaps)&&gaps.every(k=>s.questions.some(q=>q?.id===k&&q.type==="gap-fill")),sp+".notes","one slot for each gap-fill question");
  }
 }
 return errors;
}
function assertValid(e){const errors=validate(e);if(errors.length)throw Error("Invalid Exercise V1:\n"+errors.join("\n"));return e}
const api={validate,assertValid,id};
if(typeof module==="object"&&module.exports)module.exports=api;else g.ExerciseValidator=api;
})(typeof window!=="undefined"?window:globalThis);
