const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const window={};vm.runInNewContext(fs.readFileSync("core/main-quiz-state.js","utf8"),{window});
const Q=window.MainQuizState;
test("Mastery engine counts every wrong attempt, locks solved items, and gates forward navigation",()=>{
 const s=Q.create(2,100),q={o:["a","b","c","d"],a:2};
 assert.equal(Q.nextIndex(s,1),0);
 assert.equal(Q.submit(s,q,0,1),"wrong");assert.equal(Q.submit(s,q,0,1),"wrong");
 assert.equal(s.mistakes[0],2);assert.equal(s.wrongChoices[0].size,1);
 assert.equal(Q.submit(s,q,0,2),"correct");assert.equal(Q.submit(s,q,0,1),"ignored");
 assert.equal(Q.nextIndex(s,1),1);
 assert.equal(Q.submit(s,q,1,2),"correct");
 assert.equal(Q.summarize(s).pct,50);assert.equal(Q.summarize(s).complete,true);
});
test("Input variants, empty answers and skip threshold preserve the legacy contract",()=>{
 const s=Q.create(1),q={kind:"input",answers:["take part","join"]};
 assert.equal(Q.submit(s,q,0,"  "),"ignored");
 assert.equal(Q.skip(s,q,0,true),false);
 for(let i=0;i<5;i++)assert.equal(Q.submit(s,q,0,"not an answer"),"wrong");
 assert.equal(Q.skip(s,q,0,false),false);assert.equal(Q.skip(s,q,0,true),true);
 assert.equal(s.answers[0],"take part");assert.equal(s.skipped[0],true);
 assert.equal(Q.summarize(s).pct,0);
 const another=Q.create(1);assert.equal(Q.submit(another,q,0,"JOIN!"),"correct");
});
test("Draft restoration preserves attempts, rejects modified question sources and keeps the legacy JSON fields",()=>{
 const bank={version:1,questions:[{q:"one",o:["a","b"],a:0}]},fingerprint=JSON.stringify;
 const s=Q.create(1,123);Q.submit(s,bank.questions[0],0,1);
 const draft={version:1,startedAt:123,questions:bank.questions,indices:[0],
   sourceHashes:[fingerprint(bank.questions[0])],...Q.snapshot(s)};
 const restored=Q.restore(JSON.parse(JSON.stringify(draft)),bank,fingerprint);
 assert.equal(restored.startedAt,123);assert.equal(restored.mistakes[0],1);
 assert.equal(restored.wrongChoices[0].has(1),true);
 assert.equal(Q.restore(draft,{...bank,questions:[{...bank.questions[0],a:1}]},fingerprint),null);
 assert.equal(Q.restore({...draft,solved:"x"},bank,fingerprint),null);
 assert.equal(Q.restore({...draft,current:0.5},bank,fingerprint).current,0);
});
