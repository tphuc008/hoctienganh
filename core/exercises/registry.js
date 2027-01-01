/* Exercise Standard V1. One source of type/layout semantics, independent of content. */
(function(g){
"use strict";
const types=Object.freeze({
 "mcq-single":{label:"Multiple choice",input:"choice"},
 "mcq-multiple":{label:"Multiple answers",input:"multi"},
 "gap-fill":{label:"Gap fill",input:"text"},
 "true-false":{label:"True / False",input:"choice",fixed:["true","false"]},
 "true-false-not-given":{label:"True / False / Not Given",input:"choice",fixed:["true","false","not-given"]},
 "yes-no-not-given":{label:"Yes / No / Not Given",input:"choice",fixed:["yes","no","not-given"]},
 "matching":{label:"Matching",input:"select"},
 "word-formation":{label:"Word formation",input:"text"},
 "sentence-transformation":{label:"Sentence transformation",input:"text"},
 "trio":{label:"Trio practice",input:"text"},
 "error-correction":{label:"Error correction",input:"text"},
 "sentence-ordering":{label:"Sentence ordering",input:"order"},
 "dictation":{label:"Dictation",input:"text"},
 "speaking-prompt":{label:"Speaking",input:"long",manual:true},
 "writing-task":{label:"Writing",input:"long",manual:true}
});
Object.values(types).forEach(Object.freeze);
const layouts=Object.freeze(["focus-mode","listening-split","reading-split","exam-workspace","speaking-practice","writing-practice"]);
const skills=Object.freeze(["listening","vocabulary","grammar","reading","speaking","writing","exam"]);
const labels={true:"True",false:"False",yes:"Yes",no:"No","not-given":"Not Given"};
const options=q=>types[q.type]?.fixed?.map(id=>({id,text:labels[id]}))||q.options||[];
const questions=e=>e.sections.flatMap(s=>s.questions);
const legacy=Object.freeze({
 vocabulary:{engine:"index.html",type:"mcq-single",template:"focus-mode"},
 grammar:{engine:"index.html",type:"mcq-single",template:"focus-mode"},
 hsgMcq:{engine:"features/hsg-topic-practice.js",type:"mcq-single",template:"hsg-full-explanation"},
 trio:{engine:"features/trio-focus.js",type:"trio",template:"trio-focus"},
 wordFormation:{engine:"features/word-formation.js",type:"word-formation",template:"word-family"},
 reading:{engine:"features/reading-docs-engine.js",template:"reading-split"},
 listening:{engine:"features/listening-engine.js",template:"listening-split"},
 tutor:{engine:"ui/templates/exercise-workspace.js"}
});
const api=Object.freeze({types,layouts,skills,options,questions,legacy});
if(typeof module==="object"&&module.exports)module.exports=api;else g.ExerciseRegistry=api;
})(typeof window!=="undefined"?window:globalThis);
