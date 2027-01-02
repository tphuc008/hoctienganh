/* Shared workspace: templates compose controls, navigation, feedback and exports. */
(function(g){
"use strict";
const R=g.ExerciseRegistry,G=g.ExerciseGrading,C=g.ExerciseControls,h=C.h;
function mount(root,session,{home="./",sourceBase="./"}={}){
 const e=session.exercise,qs=session.qs,focus=["focus-mode","speaking-practice","writing-practice"].includes(e.template);
 let sheet=false;
 const secOf=id=>e.sections.findIndex(s=>s.questions.some(q=>q.id===id));
 const num=id=>qs.findIndex(q=>q.id===id)+1;
 const $=s=>root.querySelector(s);
 function resource(){
  if(e.template==="listening-split"){
   const m=e.media;const video=m.kind==="youtube"?'<div class="ex-video"><iframe title="'+h(e.title)+'" src="https://www.youtube-nocookie.com/embed/'+h(m.id)+'?rel=0&amp;playsinline=1&amp;enablejsapi=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>':m.kind==="apple-podcasts"?'<div class="ex-audio-embed"><iframe title="'+h(e.title)+' audio player" src="'+h(m.src)+'" loading="lazy" allow="autoplay; encrypted-media; fullscreen"></iframe></div>':'<audio controls preload="metadata" src="'+h(sourceBase+m.src)+'"></audio>';
   const link=m.kind==="youtube"?'<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+h(m.id)+'">Open on YouTube ↗</a>':m.kind==="apple-podcasts"?'<a target="_blank" rel="noopener" href="'+h(m.src)+'">Open in Apple Podcasts ↗</a>':'';
   return '<section class="ex-resource">'+video+'<div class="ex-resource-meta"><strong>'+h(e.title)+'</strong>'+link+'</div></section>';
  }
  if(e.template==="reading-split")return '<section class="ex-passage"><h2>'+h(e.title)+'</h2>'+e.passage.map(p=>'<p>'+h(p)+'</p>').join("")+'</section>';
  return "";
 }
 function sectionHtml(s){
  if(s.notes){return s.notes.map(b=>'<div class="ex-note"><h3>'+h(b.heading)+'</h3>'+b.rows.map(row=>'<p>'+h(row).replace(/\{([a-z0-9_-]+)\}/g,(_,id)=>{
   const q=s.questions.find(x=>x.id===id),locked=session.state.submitted||session.state.checked[id];
   const marked=e.grading==="auto"&&session.state.submitted,ok=marked&&G.correct(q,session.state.answers[id]);
   return '<span class="ex-note-blank'+(marked?(ok?" ex-correct":" ex-wrong"):"")+'" id="question-'+h(id)+'"><b>'+num(id)+'.</b> '+C.control(q,session.state.answers[id],locked)+(marked?'<span class="ex-result">'+(ok?"✓":"✕")+'</span>':"")+(marked&&session.state.review?'<strong class="ex-solution">'+h(G.answerLabel(q))+'</strong>'+C.timecode(q):"")+'</span>' 
  })+'</p>').join("")+'</div>').join("")}
  const items=focus?[qs[session.state.question]]:s.questions;
  return items.map(q=>C.card(q,session.state.answers[q.id],session.state,e,num(q.id))).join("");
 }
 function render(preserve=false){
  const old=preserve?$("#exScroll")?.scrollTop||0:0,st=session.state,s=e.sections[st.section],sum=session.summary(),current=qs[st.question];
  const existingPanel=$(".ex-panel");
  root.className="ex-root";
  const markup='<nav class="ex-crumbs"><a href="'+h(home)+'">Tutor Practice</a><span>›</span><a href="'+h(home+"#"+e.skill)+'">'+h(e.skill.charAt(0).toUpperCase()+e.skill.slice(1))+'</a><span>›</span><span>'+h(e.title)+'</span></nav>'+
   '<header class="ex-title"><div><div class="ex-kicker">'+h(e.skill)+' · '+h(e.level)+'</div><h1>'+h(e.title)+'</h1>'+(e.source?'<p>'+(/^https:\/\//.test(e.sourceUrl||'')?'<a target="_blank" rel="noopener" href="'+h(e.sourceUrl)+'">'+h(e.source)+'</a>':h(e.source))+'</p>':'')+'</div><button class="ex-secondary" type="button" data-sheet>Answer sheet</button></header>'+
   '<div class="ex-workspace '+(e.template==="reading-split"?"ex-reading":focus?"ex-focus":"")+'"><aside class="ex-aside">'+resource()+(e.instructions?'<div class="ex-tip"><strong>Instructions</strong><p>'+h(e.instructions)+'</p></div>':'')+
   '<section class="ex-nav"><div class="ex-nav-head"><h2>Questions</h2><span data-progress></span></div><div class="ex-track" role="progressbar" aria-valuemin="0" aria-valuemax="'+sum.total+'"><div></div></div><div class="ex-map">'+qs.map((q,i)=>'<button type="button" data-jump="'+i+'" aria-label="Question '+(i+1)+'">'+(i+1)+'</button>').join("")+'</div><p class="ex-muted" data-save></p></section></aside>'+
   '<section class="ex-panel" aria-label="Questions"><div class="ex-tabs" role="group" aria-label="Exercise sections">'+e.sections.map((part,i)=>'<button type="button" class="'+(i===st.section&&!sheet?"active":"")+'" data-section="'+i+'" aria-pressed="'+(i===st.section&&!sheet)+'"><strong>Section '+(i+1)+'</strong><span>'+h(part.title)+'</span></button>').join("")+'</div>'+
   '<div class="ex-scroll" id="exScroll">'+(sheet?sheetHtml():('<div class="ex-section"><h2>'+h(s.title)+'</h2>'+(s.instructions?'<p class="ex-muted">'+h(s.instructions)+'</p>':'')+(focus?'<p class="ex-muted">Question '+num(current.id)+' of '+sum.total+'</p>':'')+sectionHtml(s)+'</div>'))+'</div>'+
   '<footer class="ex-actions"><div><b data-footer></b><p data-feedback class="ex-muted" aria-live="polite"></p></div><div class="ex-buttons"><button type="button" class="ex-secondary" data-reset>Reset</button><button type="button" class="ex-secondary" data-prev'+(st.question===0&&st.section===0?" disabled":"")+'>Previous</button><button type="button" class="ex-primary" data-next>'+((focus?st.question===qs.length-1:st.section===e.sections.length-1)?"Review answers":"Next")+'</button>'+(e.grading==="auto"?(st.submitted?'<button class="ex-secondary" type="button" data-reveal>'+(st.review?"Hide answers":"Show answers")+'</button>':'<button class="ex-primary" type="button" data-submit>Submit</button>'):'<button class="ex-primary" type="button" data-sheet>Answer sheet</button>')+'</div></footer></section></div>';
  if(existingPanel){const t=document.createElement("template");t.innerHTML=markup;existingPanel.replaceWith(t.content.querySelector(".ex-panel"));}else root.innerHTML=markup;
  $("#exScroll").scrollTop=old;paint();
 }
 function display(q){let v=session.state.answers[q.id];if(v===undefined||v==="")return "—";const label=x=>{const opts=R.options(q),i=opts.findIndex(o=>o.id===x);return i<0?x:([ "mcq-single","mcq-multiple"].includes(q.type)?String.fromCharCode(65+i)+". "+opts[i].text:opts[i].text)};return Array.isArray(v)?v.map(label).join(" / "):label(v)}
 function sheetHtml(){
  return '<section class="ex-section"><h2 tabindex="-1" id="exSheetTitle">Answer sheet</h2><p class="ex-muted">'+(e.grading==="manual"?"Share responses with your teacher. This exercise is not automatically graded.":"Review your responses before submitting.")+'</p><div class="ex-sheet">'+qs.map((q,i)=>'<button class="ex-secondary" type="button" data-jump="'+i+'"><b>'+String(i+1)+'.</b> '+h(display(q))+'</button>').join("")+'</div><div class="ex-buttons"><button class="ex-primary" type="button" data-copy>Copy answers</button><button class="ex-secondary" type="button" data-download>Download answers</button></div><p class="ex-muted" data-copy-status role="status"></p></section>';
 }
 function paint(){
  const sum=session.summary(),st=session.state;
  $("[data-progress]").textContent=sum.answered+" / "+sum.total+" answered";
  $(".ex-track").setAttribute("aria-valuenow",sum.answered);$(".ex-track div").style.width=100*sum.answered/sum.total+"%";
  $("[data-save]").textContent=sum.saved?"Progress saved on this device.":"Progress is only saved in this open page.";
  $("[data-footer]").textContent=sum.submitted?(sum.score===null?"Ready for teacher review":sum.score+" / "+sum.total+" correct"):sum.answered+" / "+sum.total+" answered";
  root.querySelectorAll(".ex-map [data-jump]").forEach((b,i)=>{const q=qs[i];b.classList.toggle("done",G.answered(q,st.answers[q.id]));b.classList.toggle("current",!sheet&&i===st.question)});
  root.querySelectorAll("[data-word-count]").forEach(x=>{const q=qs.find(q=>q.id===x.dataset.wordCount);x.textContent=C.words(st.answers[q.id])+" words"+(q.wordLimit?" · target "+q.wordLimit:"")});
 }
 function jump(i){if(!qs[i])return;sheet=false;session.go(secOf(qs[i].id),i);render(true);$("#question-"+qs[i].id)?.scrollIntoView({block:"nearest",behavior:"auto"})}
 function openSheet(){sheet=true;render(true);$("#exSheetTitle")?.focus()}
 function text(){return [e.title,e.level,...qs.map((q,i)=>(i+1)+". "+display(q))].join("\n")}
 root.addEventListener("input",ev=>{
  const el=ev.target,id=el.dataset.answer;if(!id)return;
  if(el.type==="radio"||el.type==="checkbox")return;
  session.setAnswer(id,el.value);paint();
 });
 root.addEventListener("change",ev=>{
  const el=ev.target,id=el.dataset.answer;if(!id||!(el.type==="radio"||el.type==="checkbox"))return;
  if(el.type==="checkbox"){
   const v=[...root.querySelectorAll('[data-answer="'+id+'"]:checked')].map(x=>x.value);session.setAnswer(id,v);
   root.querySelectorAll('[data-answer="'+id+'"]').forEach(x=>x.checked=session.state.answers[id].includes(x.value));
  }else session.setAnswer(id,el.value);paint();
 });
 root.addEventListener("click",async ev=>{
  const b=ev.target.closest("button");if(!b||!root.contains(b))return;const d=b.dataset,st=session.state;
  if(d.jump!==undefined)return jump(Number(d.jump));
  if(d.section!==undefined)return jump(qs.indexOf(e.sections[Number(d.section)].questions[0]));
  if(d.sheet!==undefined)return openSheet();
  if(d.reset!==undefined){if(confirm("Reset all responses for this exercise?")){session.reset();sheet=false;render(true)}return}
  if(d.prev!==undefined)return jump(focus?Math.max(0,st.question-1):qs.indexOf(e.sections[Math.max(0,st.section-1)].questions[0]));
  if(d.next!==undefined){if(focus?st.question===qs.length-1:st.section===e.sections.length-1)return openSheet();return jump(focus?st.question+1:qs.indexOf(e.sections[st.section+1].questions[0]))}
  if(d.check!==undefined){if(session.check(d.check))render(true);else $("[data-feedback]").textContent="Answer the question before checking.";return}
  if(d.submit!==undefined){if(session.submit()){sheet=false;render(true)}else $("[data-feedback]").textContent="Answer all questions before submitting.";return}
  if(d.reveal!==undefined){session.reveal();sheet=false;render(true);return}
  if(d.practised!==undefined){session.setAnswer(d.practised,session.state.answers[d.practised]||"Practised");render(true);return}
  if(d.orderAdd!==undefined||d.orderRemove!==undefined){const id=d.orderAdd??d.orderRemove,old=session.state.answers[id]||[];session.setAnswer(id,d.orderAdd!==undefined?[...old,d.value]:old.filter(x=>x!==d.value));render(true);return}
  if(d.seek!==undefined){const audio=$("audio");if(audio){audio.currentTime=Number(d.seek);audio.play().catch(()=>{})}else{const frame=$("iframe");frame?.contentWindow?.postMessage(JSON.stringify({event:"command",func:"seekTo",args:[Number(d.seek),true]}),"https://www.youtube-nocookie.com")}return}
  if(d.copy!==undefined){try{await navigator.clipboard.writeText(text());$("[data-copy-status]").textContent="Answers copied."}catch(_){$("[data-copy-status]").textContent="Copy unavailable. Use Download answers."}return}
  if(d.download!==undefined){const url=URL.createObjectURL(new Blob([text()],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=e.id+"-answers.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 });
 render();
}
g.ExerciseWorkspace={mount};
})(window);
