const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const R=require("../core/exercises/registry.js"),V=require("../core/exercises/validator.js"),G=require("../core/exercises/grading.js"),E=require("../core/exercises/exercise-engine.js");
const root=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),catalog=JSON.parse(read("tutor/content/catalog.json"));
const lesson=id=>{const d=catalog.find(x=>x.id===id);return [JSON.parse(read("tutor/content/"+d.file)),d]};
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),m}};
test("Exercise catalogue metadata, paths, types and JSON schemas are valid",()=>{
 assert.equal(new Set(catalog.map(d=>d.id)).size,catalog.length);
 assert.ok(!catalog.some(d=>d.id==="reflexive-pronouns-sample"));
 assert.ok(!fs.existsSync(path.join(root,"tutor/content/grammar/reflexive-pronouns-sample.json")));
 assert.deepEqual([...new Set(catalog.map(d=>d.skill))].sort(),["grammar","listening"]);
 for(const skill of ["reading","writing","speaking","vocabulary"])assert.ok(!fs.existsSync(path.join(root,"tutor/content",skill)), "Removed skill must not remain in Tutor content: "+skill);
 for(const d of catalog){const [e]=lesson(d.id);assert.deepEqual(V.validate(e),[]);assert.equal(e.id,d.id);assert.equal(e.skill,d.skill);assert.equal(e.title,d.title);assert.equal(e.level,d.level);assert.equal(R.questions(e).length,d.total)}
 assert.equal(R.types["mcq-single"].input,"choice");
 assert.equal(R.layouts.length,6);
});
test("TV shows replacement preserves 20 IDs, sections, source and auto grading",()=>{
 const [e,d]=lesson("social-media");assert.equal(e.grading,"auto");assert.equal(e.media.kind,"apple-podcasts");assert.ok(e.media.src.startsWith("https://embed.podcasts.apple.com/"));
 assert.deepEqual(R.questions(e).map(q=>q.id),Array.from({length:20},(_,i)=>String(i+1)));
 assert.deepEqual(e.sections.map(s=>s.questions.length),[9,8,3]);assert.ok(R.questions(e).every(q=>q.answer!==undefined));
 assert.equal(e.source,"BBC Learning English · Real Easy English");
 assert.equal(d.legacyDraft.key,"eph:standalone:social-media:c1KFqXL0I0Q:v1");
 const store=storage();store.setItem(d.legacyDraft.key,JSON.stringify({answers:{"1":"C","10":"bored","18":"F"},active:1}));
 const session=E.create(e,d,store);assert.equal(session.state.answers["1"],"c");assert.equal(session.state.answers["18"],"false");assert.equal(session.summary().answered,3);assert.equal(session.state.section,1);
 session.setAnswer("19","true");const draft=JSON.parse(store.getItem(d.legacyDraft.key));assert.equal(draft.answers["19"],"T");assert.equal(draft.answers["1"],"C");assert.equal(session.summary().score,null);
});
test("Validator rejects invalid answers, duplicate IDs, missing evidence media and manual keys",()=>{
 const [base]=lesson("empower-b1-unit1a-question-forms");
 const update=fn=>{const x=structuredClone(base);fn(x);return V.validate(x)};
 assert.ok(update(x=>x.sections[0].questions[0].answer="missing").length);
 assert.ok(update(x=>x.sections[0].questions[1].id="q1").length);
 assert.ok(update(x=>x.template="listening-split").length);
 assert.ok(update(x=>x.sections[0].questions[0].type="constructor").length);
 assert.ok(update(x=>x.sections[0].questions[0].type="writing-task").length);
 const [s]=lesson("social-media");s.sections[1].notes[0].rows[0]="No blank";assert.ok(V.validate(s).length);
});
test("Shared grading accepts declared variants only and separates manual scores",()=>{
 const q={id:"q",type:"gap-fill",prompt:"word",answer:["make time","make-time"],wordLimit:2};
 assert.equal(G.correct(q," MAKE   TIME "),true);assert.equal(G.correct(q,"time"),false);
 const options=[{id:"a",text:"one"},{id:"b",text:"two"},{id:"c",text:"three"}];
 assert.equal(G.correct({type:"mcq-single",options,answer:"a"},"a"),true);
 assert.equal(G.correct({type:"mcq-multiple",options,selectCount:2,answer:["a","c"]},["c","a"]),true);
 assert.equal(G.correct({type:"mcq-multiple",options,selectCount:2,answer:["a","c"]},["a","a"]),false);
 assert.equal(G.correct({type:"sentence-ordering",options,answer:["a","c","b"]},["a","b","c"]),false);
 assert.equal(G.correct({type:"sentence-ordering",options,answer:["a","c","b"]},["a","c","b"]),true);
 assert.equal(G.correct({type:"true-false-not-given",answer:"not-given"},"not-given"),true);
 assert.equal(G.correct({type:"writing-task"},"anything"),null);
 assert.equal(G.legacyListeningCorrect({type:"fill",answers:["one-step"]},"ONE STEP"),true);
});
test("Grammar exam keeps responses editable until the single submission, persists score and resets safely",()=>{
 const [e,d]=lesson("empower-b1-unit1a-question-forms"),store=storage(),s=E.create(e,d,store);
 assert.equal(s.submit(),false);assert.equal(s.setAnswer("q1","b"),true);assert.equal(s.check("q1"),false);
 assert.equal(s.setAnswer("q1","a"),true);assert.equal(s.summary().score,null);
 assert.equal(e.template,"exam-workspace");assert.equal(e.feedback,"submit");assert.deepEqual(e.sections.map(part=>part.questions.length),[10,10]);
 for(const q of R.questions(e))s.setAnswer(q.id,Array.isArray(q.answer)?q.answer[0]:q.answer);
 assert.equal(s.submit(),true);assert.equal(s.summary().score,20);assert.equal(s.setAnswer("q1","a"),false);
 const restored=E.create(e,d,store);assert.equal(restored.summary().score,20);assert.equal(restored.state.checked.q1,undefined);
 restored.reset();assert.equal(restored.summary().answered,0);
 const manual={schemaVersion:1,id:"manual-fixture",title:"Manual grading fixture",skill:"writing",level:"A2",template:"writing-practice",grading:"manual",feedback:"submit",sections:[{id:"s1",title:"Writing",questions:[{id:"q1",type:"writing-task",prompt:"Write a sentence."}]}]},m=E.create(manual,{id:manual.id,total:1},store);m.setAnswer("q1","Hello");assert.equal(m.submit(),true);assert.equal(m.summary().score,null);
});
test("Changed content cannot silently reuse old draft; storage failure remains local",()=>{
 const [e,d]=lesson("empower-b1-unit1a-question-forms"),store=storage(),s=E.create(e,d,store);s.setAnswer("q1","b");const changed=structuredClone(e);changed.sections[0].questions[0].prompt+="!";
 assert.equal(E.create(changed,d,store).summary().answered,0);
 const failed=E.create(e,d,{getItem(){throw Error("blocked")},setItem(){throw Error("blocked")}});
 failed.setAnswer("q1","b");assert.equal(failed.summary().saved,false);assert.equal(failed.summary().answered,1);
});
test("Main listening content wrappers share engine without duplicate renderers and keep routes",()=>{
 const manifest=read("content/manifest.js");
 for(const name of ["entertainment","news"]){
  const f=read("listening-"+name+".js");assert.match(f,/MainListeningEngine\.create/);assert.doesNotMatch(f,/function (?:newsQuestionHtml|questionHtml|submitPart|submitNewsPart)/);
  assert.match(manifest,new RegExp('"listening-'+name+'\\.js":\\["core/exercises/registry'));
 }
 const engine=read("features/listening-engine.js");assert.match(engine,/LearningCore\.attachListening/);assert.match(engine,/LearningFlow\.track/);assert.match(engine,/ExerciseGrading\.legacyListeningCorrect/);
});
test("Authoring standard and legacy entry point are registered",()=>{
 assert.match(read("AGENTS.md"),/EXERCISE-STANDARD-V1/);
 const legacy=read("tutor/listening/social-media/index.html");assert.match(legacy,/exercise=social-media/);assert.doesNotMatch(legacy,/const DATA|<style>/);
});
