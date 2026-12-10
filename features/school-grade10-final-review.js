/* School Grade 10 final review — adapts the HSG topic practice visual system.
 * Content is imported from the teacher's Google Docs, with original PDF options.
 * No teacher-only HSG routes or state are reused; shared CSS is loaded on demand.
 */
(function(global){
"use strict";
const KIND="school-grade10-final-v1";
const inSchool=()=>hash().startsWith("school/");
const base=()=>inSchool()?"school/grade-10/final-1":"grade-10/final-1";
const DATA=global.SchoolGrade10FinalData;
if(!DATA||!Array.isArray(DATA.exams))throw new Error("Missing Grade 10 final review data");
const types=["Vocabulary","Grammar","Reading","Writing"];
const letters="ABCD";
const pad=n=>String(n).padStart(2,"0");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const root=()=>document.getElementById("pageMount");
const route=(id,mode="all")=>base()+"/exam-"+pad(id)+(mode==="all"?"":"/"+mode.toLowerCase());
const core=()=>global.LearningCore;
const hash=()=>global.location.hash.replace(/^#/,"");
const nav=path=>{global.location.hash=path};
const questionLabel=q=>q.type==="Reading"?"Blank ("+q.n+")":q.stem;
function stemMarkup(q){
 const text=questionLabel(q),term=q.n===1&&q.type==="Vocabulary"?q.title:"";
 const at=term?text.toLowerCase().indexOf(term.toLowerCase()):-1;
 return at<0?esc(text):esc(text.slice(0,at))+"<u>"+esc(text.slice(at,at+term.length))+"</u>"+esc(text.slice(at+term.length));
}
const button=(label,action,attr="",primary=false,disabled=false)=>'<button type="button" class="hsg-p-action'+(primary?' primary':'')+'" data-sf="'+esc(action)+'" '+attr+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const attr=(name,value)=>'data-'+name+'="'+esc(value)+'" ';
const goButton=(label,path,primary=false)=>button(label,"route",attr("path",path),primary);
const percent=(n,d)=>d?Math.round(n/d*100):0;
const section=(title,body)=>'<section class="hsg-full-section"><h2>'+esc(title)+'</h2>'+body+'</section>';
const para=s=>'<p>'+esc(s)+'</p>';
const lines=arr=>(arr||[]).map(para).join("");
const norm=s=>String(s??"").toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/,"").replace(/\s+/g," ").trim();
const letterAnswer=q=>q.answer+". "+(q.options?.[letters.indexOf(q.answer)]||"");
const correct=(q,a)=>a===q.answer;
function ensureStyle(){
 for(const [id,url] of [["school-final-hsg-style","features/hsg-topic-practice.css?v=20261210-school-final"],["school-final-local-style","features/school-grade10-final-review.css?v=20261210-v1"]]){
  if(document.getElementById(id))continue;
  const el=document.createElement("link");el.id=id;el.rel="stylesheet";el.href=url;document.head.appendChild(el);
 }
}
function crumbs(tail=[]){
 const links=[inSchool()?["School","school"]:["Học thêm","tutoring"],["Lớp 10",inSchool()?"school/grade-10":"grade-10"],["Ôn tập cuối học kỳ I",base()],...tail];
 return '<nav class="hsg-p-crumbs" aria-label="Breadcrumb">'+links.map(([title,path],i)=>i===links.length-1?'<span aria-current="page">'+esc(title)+'</span>':'<button type="button" data-sf="route" data-path="'+esc(path)+'">'+esc(title)+'</button><span>›</span>').join("")+'</nav>';
}
function intro(title,subtitle,kicker=(inSchool()?"SCHOOL":"TUTORING")+" · GRADE 10"){
 return '<header class="hsg-p-intro"><div class="hsg-p-kicker">'+esc(kicker)+'</div><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></header>';
}
function mount(html,handler,keep=false){
 const el=root();if(!el)return;
 const y=keep?global.scrollY:0;
 el.style.display="block";
 el.innerHTML='<div class="hsg-p-root school-final-review">'+html+'</div>';
 el.querySelector(".school-final-review").addEventListener("click",event=>{
  const b=event.target.closest("[data-sf]");
  if(!b||b.disabled)return;
  if(b.dataset.sf==="route"){nav(b.dataset.path);return;}
  handler?.(b.dataset.sf,b.dataset);
 });
 global.scrollTo?.({top:y,behavior:"auto"});
}
function state(exam){
 const raw=core().readDraft(KIND,String(exam.id))||{};
 const fp=core().fingerprint(exam.questions);
 const base={fingerprint:fp,index:0,answers:{},checked:{},writing:{},hints:{},minis:{},extended:{},transfers:{},completed:{},synced:{}};
 const s=raw.fingerprint===fp?{...base,...raw}:base;
 // Persisted state is account-scoped by LearningCore; never share attempts.
 for(const k of ["answers","checked","writing","hints","minis","extended","transfers","completed","synced"]){if(!s[k]||typeof s[k]!=="object")s[k]={};}
 return s;
}
function save(exam,s){return core().writeDraft(KIND,String(exam.id),s);}
function filtered(exam,mode){return mode==="all"?exam.questions:exam.questions.filter(q=>q.type.toLowerCase()===mode);}
function reviewed(s,q){return q.type==="Writing"?!!s.writing[q.id]?.revealed:!!s.checked[q.id];}
function progress(s,questions){return questions.filter(q=>reviewed(s,q)).length;}
function mainScore(s,questions){
 const mc=questions.filter(q=>q.type!=="Writing"),done=mc.filter(q=>reviewed(s,q)),right=done.filter(q=>correct(q,s.answers[q.id]));
 const writing=questions.filter(q=>q.type==="Writing"),wDone=writing.filter(q=>reviewed(s,q));
 return {mc,done,right,writing,wDone,checked:done.length+wDone.length};
}
function catalogue(mode="all"){
 const selected=types.find(t=>t.toLowerCase()===mode)||"Tất cả mã đề";
 const tabs=[["all","Tất cả mã đề"],...types.map(t=>[t.toLowerCase(),t])].map(([m,label])=>button(label,"filter",attr("mode",m),m===mode)).join("");
 let total=0,done=0;
 const cards=DATA.exams.map(exam=>{
  const s=state(exam),qs=filtered(exam,mode),n=progress(s,qs),complete=n===qs.length;total+=qs.length;done+=n;
  return '<button class="hsg-p-card hsg-p-set-card" type="button" data-sf="route" data-path="'+esc(route(exam.id,mode))+'"><div class="hsg-p-card-top"><span class="hsg-p-number">'+pad(exam.id)+'</span><span class="hsg-p-status '+(complete?'done':n?'ready':'')+'">'+(complete?'Completed':n?'In progress':'Not started')+'</span></div><h3>Mã đề '+pad(exam.id)+'</h3><p>'+qs.length+' questions · '+(mode==="all"?'4 sections':esc(selected))+'</p><div class="hsg-p-set-bar"><i style="width:'+percent(n,qs.length)+'%"></i></div><div class="hsg-p-card-foot"><span>'+n+'/'+qs.length+' reviewed</span><span>'+(complete?'Review':n?'Continue':'Start')+' →</span></div></button>';
 }).join("");
 mount(crumbs()+intro("Ôn tập cuối học kỳ I","20 mã đề · 510 câu hỏi gốc · Vocabulary, Grammar, Reading, Writing · Full Explanation")+
 '<section class="sf-overview"><div><strong>'+done+'/'+total+'</strong><span>'+esc(selected)+' · questions reviewed</span><div class="hsg-p-progress"><i style="width:'+percent(done,total)+'%"></i></div></div></section>'+
 '<div class="sf-tabs" role="group" aria-label="Filter by skill">'+tabs+'</div>'+
 '<section class="hsg-p-group"><div class="hsg-p-group-head"><h2>'+esc(selected)+'</h2><small>20 mã đề</small></div><div class="hsg-p-grid">'+cards+'</div></section>',
 (action,d)=>{if(action==="filter")catalogue(d.mode);});
}
function options(q,selected,done,action,extra=""){
 return '<div class="hsg-p-options hsg-full-options">'+q.options.map((op,i)=>{
  const l=letters[i],active=selected===l,good=done&&q.answer===l,bad=done&&active&&!good;
  return '<button type="button" class="hsg-p-option'+(active?' selected':'')+(good?' full-correct':'')+(bad?' full-incorrect':'')+'" data-sf="'+esc(action)+'" data-letter="'+l+'" '+extra+' aria-pressed="'+active+'"'+(done?' disabled':'')+'><b>'+l+'</b><span>'+esc(op)+'</span>'+(good?'<small>Correct ✓</small>':bad?'<small>Incorrect ✕</small>':'')+'</button>';
 }).join("")+'</div>';
}
function feedback(q,a){
 const ok=correct(q,a);
 return '<div class="hsg-full-feedback '+(ok?'good':'bad')+'" role="status"><strong>'+(ok?'Correct!':'Incorrect.')+'</strong><span>Correct answer: '+esc(letterAnswer(q))+'</span></div>';
}
function detail(q){
 const d=q.detail||[];
 if(q.type==="Vocabulary"){
  const translation=d.find(x=>x.startsWith("1. Dịch câu:"));
  const expressions=d.find(x=>x.startsWith("2. Phân tích các cụm hay:"));
  const expr=expressions?.replace(/^2\. Phân tích các cụm hay:\s*/,"").split(/;\s*/)??[];
  const exprHtml=expr.map(s=>{const i=s.indexOf(":");return '<div><dt>'+esc(i<0?s:s.slice(0,i))+'</dt><dd>'+esc(i<0?"":s.slice(i+1).trim())+'</dd></div>'}).join("");
  let idx=d.findIndex(x=>x==="3. Phân tích A–D"),groups=[],g=null;
  for(const s of d.slice(idx+1)){
   if(/^[A-D]\.\s/.test(s)){g={label:s,lines:[]};groups.push(g);}else if(g)g.lines.push(s);
  }
  return (translation?section("1. Dịch câu",para(translation.replace(/^1\. Dịch câu:\s*/,""))):"")+
    (expr.length?section("2. Phân tích các cụm hay",'<dl class="hsg-full-expressions">'+exprHtml+'</dl>'):"")+
    section("3. Phân tích A–D",groups.length?groups.map(g=>'<article class="hsg-full-word'+(g.label[0]===q.answer?' is-correct':'')+'"><h3>'+esc(g.label)+(g.label[0]===q.answer?' <small>Correct ✓</small>':'')+'</h3>'+lines(g.lines)+'</article>').join(""):lines(d.slice(idx+1)));
 }
 if(q.type==="Writing"){
  return d.map(t=>{const i=t.indexOf(":");return i>0&&i<45?section(t.slice(0,i),para(t.slice(i+1).trim())):section("Explanation",para(t))}).join("");
 }
 return section(q.type==="Reading"?"Phân tích ngữ cảnh và A–D":"Grammar Pattern & Explanation",d.map(t=>{
  const i=t.indexOf(":");return i>0&&i<55?'<p><strong>'+esc(t.slice(0,i+1))+'</strong> '+esc(t.slice(i+1).trim())+'</p>':para(t)
 }).join(""));
}
function passage(exam,q,s){
 const p=exam.passage||"",i=p.indexOf("\n"),first=i<0?p:p.slice(0,i);
 const hasTitle=i>0&&first.length<100&&!/[.!?]$|\(\d+\)|_{2,}/.test(first),title=hasTitle?first:"Reading passage",body=hasTitle?p.slice(i+1):p;
 const html=esc(body.replace(/\n/g," ")).replace(/\((18|19|20|21)\)\s*_+/g,(m,n)=>{
  const item=exam.questions.find(x=>x.n===Number(n)),active=Number(n)===q.n;
  const ans=item&&s.checked[item.id]&&active?item.options[letters.indexOf(item.answer)]:m;
  return active?'<mark class="sf-blank">('+n+') '+esc(ans===m?"______":ans)+'</mark>':esc(m);
 });
 return '<div class="sf-passage"><div class="hsg-p-kicker">READING PASSAGE</div><h2>'+esc(title)+'</h2><div class="hsg-p-passage">'+html+'</div></div>';
}
function practiceItems(q){return DATA.practice[q.practice]?.minis||[];}
function extendedItems(qs){const seen=new Set();return qs.flatMap(q=>{
  const p=DATA.practice[q.practice];if(!p||seen.has(q.practice))return [];
  seen.add(q.practice);return (p.extended||[]).map((item,i)=>({...item,key:q.practice+":"+i,source:q.n,sourceType:q.type}));
 });}
function miniBlock(q,s){
 const minis=practiceItems(q);if(!minis.length)return "";
 const body=minis.map((m,i)=>{
  const key=q.practice+":"+i,record=s.minis[key]||{};
  return '<article class="hsg-full-mini"><h3>Mini '+q.n+'.'+(i+1)+'</h3><p class="hsg-full-mini-stem">'+esc(m.stem)+'</p>'+options(m,record.answer,record.checked,"mini-choice",attr("key",key))+
    (record.checked?'<div class="hsg-full-mini-solution"><h4>'+esc(letterAnswer(m))+' · '+(record.answer===m.answer?'Correct!':'Incorrect.')+'</h4>'+para(m.solution)+'</div>':button("Check answer","mini-check",attr("key",key),true,!record.answer))+'</article>';
 }).join("");
 return section(q.type==="Vocabulary"?"4. Mini practice":"Mini practice",body);
}
function transferBlock(q,s){
 const t=DATA.transfer[q.transfer];if(!t)return "";
 const rec=s.transfers[q.transfer]||{};
 return section("Examples",lines(t.examples))+section("Contextual Transfer",
  para(t.prompt)+'<textarea class="hsg-p-input sf-writing" data-transfer="'+esc(q.transfer)+'" placeholder="Write your transformed sentence…" aria-label="Contextual transfer answer">'+esc(rec.answer||"")+'</textarea>'+
  '<div class="sf-action-row">'+button("Reveal reference answer","transfer-reveal","",true,rec.revealed)+'</div>'+
  (rec.revealed?'<div class="hsg-full-mini-solution"><h4>Reference answer</h4>'+para(t.answer)+lines(t.other)+'</div>':''));
}
function writingBody(q,s){
 const w=s.writing[q.id]||{},h=Math.min(3,s.hints[q.id]||0),revealed=!!w.revealed;
 return '<p class="hsg-p-stem">'+esc(q.stem)+'</p><label class="sf-label" for="sf-writing-answer">Your transformed sentence</label><textarea class="hsg-p-input sf-writing" id="sf-writing-answer" placeholder="Write your answer…">'+esc(w.answer||"")+'</textarea>'+
 '<div class="sf-action-row">'+button(h<3?"Progressive Hint "+(h+1):"All hints shown","hint","",false,h>=3||revealed)+button("Reveal answer","write-reveal","",true,revealed)+'</div>'+
 q.hints.slice(0,h).map((t,i)=>'<div class="hsg-full-mini-solution"><h4>Hint '+(i+1)+'</h4>'+para(t)+'</div>').join("")+
 (revealed?'<div class="hsg-full-explanation"><div class="hsg-full-feedback sf-neutral"><strong>Reference answer</strong><span>'+esc(q.answer)+'</span></div>'+
 '<p class="sf-note">Đối chiếu câu của bạn với đáp án mẫu. Các biến thể đúng ngữ pháp và giữ nghĩa đều có thể được chấp nhận.</p>'+
 detail(q)+'<div class="sf-action-row">'+button("I got it right","write-mark",attr("value","yes"),w.self==="yes")+button("Needs review","write-mark",attr("value","no"),w.self==="no")+'</div>'+transferBlock(q,s)+'</div>':"");
}
function session(exam,mode){
 const expected=route(exam.id,mode),owner=core().userId(),qs=filtered(exam,mode);
 if(!qs.length){catalogue();return;}
 const s=state(exam);
 const key=mode;
 let index=Math.max(0,qs.findIndex(q=>q.n===s.index));
 let view=s.completed[key]?"results":"questions",extIndex=0,syncing=false;
 const ext=extendedItems(qs);
 function safe(){return hash()===expected&&core().userId()===owner;}
 function persist(){if(!safe())return;s.index=qs[index]?.n||1;save(exam,s);}
 const qNow=()=>qs[index];
 function navTabs(){
  return '<div class="sf-tabs" aria-label="Practice mode">'+[["all","Full test"],...types.map(t=>[t.toLowerCase(),t])].map(([m,t])=>goButton(t,route(exam.id,m),m===mode)).join("")+'</div>';
 }
 function sidebar(){
  const done=progress(s,qs),dots=qs.map((x,i)=>'<button type="button" aria-label="Question '+x.n+'" class="hsg-p-dot '+(i===index?'is-active ':'')+(reviewed(s,x)?'is-done':'')+'" data-sf="jump" data-index="'+i+'">'+x.n+'</button>').join("");
  return '<aside class="hsg-p-side"><h2>Questions</h2><p>'+done+'/'+qs.length+' reviewed</p><div class="hsg-p-dot-grid">'+dots+'</div><div class="hsg-p-progress"><i style="width:'+percent(done,qs.length)+'%"></i></div><div class="sf-side-parts">'+types.filter(t=>qs.some(x=>x.type===t)).map(t=>{const part=qs.filter(x=>x.type===t);return '<div><span>'+t+'</span><strong>'+progress(s,part)+'/'+part.length+'</strong></div>'}).join("")+'</div><div class="sf-action-row">'+button("View results","results")+'</div></aside>';
 }
 function question(){
  const q=qNow(),done=reviewed(s,q),selected=s.answers[q.id];
  const body=q.type==="Writing"?writingBody(q,s):
   '<p class="hsg-p-stem">'+stemMarkup(q)+'</p>'+
   (q.n===1?'<p class="sf-note">Choose the option closest in meaning to the underlined word.</p>':'')+
   options(q,selected,done,"choose")+
   (!done?button("Check answer","check","",true,!selected):'<div class="hsg-full-explanation">'+feedback(q,selected)+detail(q)+miniBlock(q,s)+'</div>');
  const controls='<div class="hsg-p-actions">'+button("← Previous","previous","",false,index===0)+button(index===qs.length-1?"Finish set →":"Next →",index===qs.length-1?"finish":"next","",true)+'</div>';
  let main='<main class="hsg-p-main"><div class="hsg-p-q-meta"><span>QUESTION '+q.n+' / '+exam.questions.length+'</span><span>'+esc(q.type)+' · '+(q.type==="Writing"?"Sentence Transformation":"Full Explanation")+'</span></div>'+body+controls+'</main>';
  if(q.type==="Reading")main='<div class="sf-reading-grid">'+passage(exam,q,s)+main+'</div>';
  return crumbs([["Mã đề "+pad(exam.id),route(exam.id,mode)]])+intro("Mã đề "+pad(exam.id),qs.length+" questions · "+(mode==="all"?"Full test":q.type)+" · Immediate feedback","FULL EXPLANATION")+navTabs()+
   '<div class="hsg-p-exercise hsg-full-layout">'+main+sidebar()+'</div>';
 }
 function results(){
  const m=mainScore(s,qs),pct=percent(m.right.length,m.done.length),wrong=m.done.filter(q=>!correct(q,s.answers[q.id])),wWrong=m.wDone.filter(q=>s.writing[q.id]?.self==="no");
  const review=[...wrong,...wWrong].sort((a,b)=>a.n-b.n),done=m.checked,complete=done===qs.length;
  const stat=(value,label,cls="")=>'<div class="hsg-f-stat '+cls+'"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>';
  const reviewRows=items=>items.map(q=>'<button type="button" class="hsg-f-question" data-sf="jump" data-index="'+qs.indexOf(q)+'"><span class="hsg-f-question-num">'+q.n+'</span><span class="hsg-f-question-text"><strong>'+esc(questionLabel(q))+'</strong><small>'+esc(q.type==="Writing"?(s.writing[q.id]?.revealed?"Reference answer revealed":"Not reviewed"):s.checked[q.id]?(s.answers[q.id]===q.answer?"Correct":"Incorrect")+" · "+(s.answers[q.id]||"—")+" → "+q.answer:"Not checked")+'</small></span><span aria-hidden="true">›</span></button>').join("");
  const vocab=new Map();
  for(const q of qs.filter(x=>x.type==="Vocabulary"&&reviewed(s,x))){
   const ex=q.detail.find(t=>t.startsWith("2. Phân tích các cụm hay:"));
   for(const p of (ex?.replace(/^2\. Phân tích các cụm hay:\s*/,"").split(/;\s*/)||[])){const i=p.indexOf(":");if(i>0&&!vocab.has(norm(p.slice(0,i))))vocab.set(norm(p.slice(0,i)),[p.slice(0,i),p.slice(i+1).trim()]);}
  }
  const tool=(title,desc,n,body)=>'<details class="hsg-f-tool"><summary><span class="hsg-f-icon" aria-hidden="true">▤</span><span class="hsg-f-row-text"><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></span><span class="hsg-f-row-count">'+n+'</span><span class="hsg-f-chevron" aria-hidden="true">⌄</span></summary><div class="hsg-f-tool-body">'+body+'</div></details>';
  const extraDone=ext.filter(x=>s.extended[x.key]?.checked).length;
  return crumbs([["Mã đề "+pad(exam.id),route(exam.id,mode)],["Results"]])+
   '<section class="hsg-f-dashboard"><section class="hsg-f-hero"><div class="hsg-f-ring" style="--score:'+pct+'%" role="img" aria-label="'+pct+' percent MCQ accuracy"><div><strong>'+(m.done.length?pct+"%":"—")+'</strong><small>MCQ accuracy</small></div></div><div class="hsg-f-hero-copy"><div class="hsg-p-kicker">'+(complete?"SESSION COMPLETE":"SESSION SUMMARY")+'</div><h1>'+(complete?"Set completed!":"Tổng kết bài làm")+'</h1><p>Mã đề '+pad(exam.id)+' · '+done+'/'+qs.length+' questions reviewed</p><p class="hsg-f-mini">Writing tự đối chiếu, không tính vào điểm MCQ.</p></div></section>'+
   '<section class="hsg-f-stats">'+stat(m.right.length+"/"+m.done.length,"First-try MCQ correct","good")+stat(wrong.length,"Incorrect MCQs","bad")+stat(m.wDone.length+"/"+m.writing.length,"Writing reviewed")+'</section>'+
   '<section class="hsg-p-main"><h2>Section progress</h2>'+types.filter(t=>qs.some(q=>q.type===t)).map(t=>{const part=qs.filter(q=>q.type===t),n=progress(s,part);return '<div class="sf-section-progress"><div><strong>'+t+'</strong><span>'+n+'/'+part.length+'</span></div><div class="hsg-p-progress"><i style="width:'+percent(n,part.length)+'%"></i></div></div>'}).join("")+'</section>'+
   '<section class="hsg-f-learning"><h2>Continue learning</h2>'+tool("Review mistakes","Revisit incorrect answers and marked writing.",review.length,reviewRows(review)||para("Chưa có câu sai đã kiểm tra."))+
   tool("Vocabulary review","Review expressions from answered questions.",vocab.size,'<dl class="hsg-f-vocabulary">'+Array.from(vocab.values()).map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join("")+'</dl>')+
   tool("Answer review","Open any original question.",qs.length,reviewRows(qs))+
   '<section class="hsg-f-extended"><div class="hsg-f-ext-head"><span class="hsg-f-icon" aria-hidden="true">▱</span><div class="hsg-f-row-text"><h2>Extended MCQs</h2><small>Distractor-based vocabulary expansion</small></div></div><p>'+extraDone+'/'+ext.length+' checked · sourced from Google Docs</p>'+button("Start Extended MCQs →","extended","",true,!ext.length)+'</section></section>'+
   '<p class="sf-note" id="sf-save-status" role="status">'+(s.synced[key]?.remote?"✓ Đã lưu kết quả vào tài khoản":complete?"Kết quả được lưu trên thiết bị; đang đồng bộ nếu có kết nối.":"Tiến độ được lưu trên thiết bị theo tài khoản.")+'</p><footer class="hsg-f-footer">'+button("Retry set","retry")+button(complete?"Answer review":"Continue practice","questions","",true)+goButton("Back to sets",base())+'</footer></section>';
 }
 function extended(){
  const q=ext[extIndex];if(!q)return results();
  const rec=s.extended[q.key]||{};
  return crumbs([["Mã đề "+pad(exam.id),route(exam.id,mode)],["Extended MCQs"]])+intro("Extended MCQs",ext.length+" questions · Mã đề "+pad(exam.id),"VOCABULARY EXPANSION")+
  '<div class="hsg-p-exercise hsg-full-layout"><main class="hsg-p-main"><div class="hsg-p-q-meta"><span>QUESTION '+(extIndex+1)+' / '+ext.length+'</span><span>Source question '+q.source+'</span></div><p class="hsg-p-stem">'+esc(q.stem)+'</p>'+options(q,rec.answer,rec.checked,"ext-choice")+
  (rec.checked?'<div class="hsg-full-explanation">'+feedback(q,rec.answer)+section("Full Explanation",para(q.solution))+'</div>':button("Check answer","ext-check","",true,!rec.answer))+
  '<div class="hsg-p-actions">'+button("← Previous","ext-prev","",false,extIndex===0)+button(extIndex===ext.length-1?"Back to results →":"Next →",extIndex===ext.length-1?"results":"ext-next","",true)+'</div></main><aside class="hsg-p-side"><h2>Extended MCQs</h2><p>'+ext.filter(x=>s.extended[x.key]?.checked).length+'/'+ext.length+' checked</p><div class="hsg-p-dot-grid">'+ext.map((x,i)=>'<button class="hsg-p-dot '+(i===extIndex?'is-active ':'')+(s.extended[x.key]?.checked?'is-done':'')+'" type="button" data-sf="ext-jump" data-index="'+i+'">'+(i+1)+'</button>').join("")+'</div><div class="sf-action-row">'+button("Back to results","results")+'</div></aside></div>';
 }
 function render(keep=false){
  if(!safe())return;
  mount(view==="questions"?question():view==="extended"?extended():results(),handle,keep);
  const el=root();
  const w=el.querySelector("#sf-writing-answer");
  if(w)w.addEventListener("input",()=>{const q=qNow();s.writing[q.id]={...(s.writing[q.id]||{}),answer:w.value};persist();});
  el.querySelectorAll("[data-transfer]").forEach(t=>t.addEventListener("input",()=>{const k=t.dataset.transfer;s.transfers[k]={...(s.transfers[k]||{}),answer:t.value};persist();}));
 }
 async function sync(){
  const m=mainScore(s,qs);
  if(!m.mc.length||m.done.length!==m.mc.length||m.checked!==qs.length||s.synced[key]?.remote)return;
  if(syncing)return;
  syncing=true;
  const entry=s.synced[key]||{submissionId:core().uuid()};s.synced[key]=entry;persist();
  try{
   await core().submitPractice({category:inSchool()?"school":"exam",slug:"grade-10/final-1/exam-"+pad(exam.id)+"/"+mode,submissionId:entry.submissionId,total:m.mc.length,correct:m.right.length,duration:Math.round((Date.now()-(s.startedAt||Date.now()))/1000),details:{writingReviewed:m.wDone.length,writingTotal:m.writing.length,source:"grade10-final-review"}});
   entry.remote=true;
  }catch(e){console.warn("School final review: result queued or unavailable",e);}
  finally{syncing=false;if(safe()){persist();const el=document.getElementById("sf-save-status");if(el)el.textContent=entry.remote?"✓ Đã lưu kết quả vào tài khoản":"Đã lưu tiến độ trên thiết bị; kết quả MCQ chưa đồng bộ."}}
 }
 function handle(action,d){
  if(!safe())return;
  const q=qNow(),rec=s.writing[q.id]||{},m=mainScore(s,qs);
  let keep=true;
  if(action==="choose"&&!s.checked[q.id]&&letters.includes(d.letter))s.answers[q.id]=d.letter;
  else if(action==="check"&&!s.checked[q.id]&&s.answers[q.id])s.checked[q.id]=true;
  else if(action==="hint"&&!rec.revealed)s.hints[q.id]=Math.min(3,(s.hints[q.id]||0)+1);
  else if(action==="write-reveal")s.writing[q.id]={...rec,revealed:true};
  else if(action==="write-mark")s.writing[q.id]={...rec,self:d.value};
  else if(action==="transfer-reveal"&&q.transfer)s.transfers[q.transfer]={...(s.transfers[q.transfer]||{}),revealed:true};
  else if(action==="mini-choice"||action==="mini-check"){
   const k=d.key,items=practiceItems(q);
   if(!k||!k.startsWith(q.practice+":")||!items[Number(k.split(":").at(-1))])return;
   const r=s.minis[k]||{};
   if(!r.checked){if(action==="mini-choice")r.answer=d.letter;else if(r.answer)r.checked=true;s.minis[k]=r;}
  }else if(action==="jump"){const i=Number(d.index);if(i>=0&&i<qs.length){index=i;view="questions";keep=false;}}
  else if(action==="next"||action==="previous"){index=Math.max(0,Math.min(qs.length-1,index+(action==="next"?1:-1)));keep=false;}
  else if(action==="results"||action==="finish"){
   if(action==="finish"&&m.checked!==qs.length&&!global.confirm("Một số câu chưa được kiểm tra. Xem tổng kết tạm thời?"))return;
   if(m.checked===qs.length)s.completed[key]=true;
   view="results";keep=false;
  }else if(action==="questions"){view="questions";keep=false;}
  else if(action==="extended"&&ext.length){view="extended";extIndex=Math.max(0,ext.findIndex(x=>!s.extended[x.key]?.checked));keep=false;}
  else if(action==="ext-choice"||action==="ext-check"){
   const x=ext[extIndex];if(!x)return;const r=s.extended[x.key]||{};
   if(!r.checked){if(action==="ext-choice")r.answer=d.letter;else if(r.answer)r.checked=true;s.extended[x.key]=r;}
  }else if(action==="ext-next"||action==="ext-prev"||action==="ext-jump"){
   extIndex=Math.max(0,Math.min(ext.length-1,action==="ext-jump"?Number(d.index):extIndex+(action==="ext-next"?1:-1)));keep=false;
  }else if(action==="retry"){
   if(!global.confirm("Làm lại các câu trong chế độ này? Tiến độ các câu thuộc chế độ khác sẽ không bị xóa."))return;
   for(const x of qs){delete s.answers[x.id];delete s.checked[x.id];delete s.writing[x.id];delete s.hints[x.id];}
   for(const m of Object.keys(s.completed))delete s.completed[m];
   for(const m of Object.keys(s.synced))delete s.synced[m];
   // Supplemental tasks are retained, as they are shared between repeated questions.
   view="questions";index=0;keep=false;
  }else return;
  s.startedAt=s.startedAt||Date.now();persist();render(keep);
  if(view==="results"&&progress(s,qs)===qs.length)sync();
 }
 render();
 if(view==="results"&&progress(s,qs)===qs.length)sync();
}
global.renderSchoolGrade10Final=function(examId,mode="all"){
 ensureStyle();
 const m=String(mode).toLowerCase();
 if(!["all","vocabulary","grammar","reading","writing"].includes(m))return catalogue();
 if(examId==null)return catalogue();
 const exam=DATA.exams.find(x=>x.id===Number(examId));if(!exam)return catalogue();
 session(exam,m);
};
})(window);
