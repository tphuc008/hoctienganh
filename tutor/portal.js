/* One portal and one exercise entry point. Content is loaded exclusively from the catalogue. */
(function(){
"use strict";
const R=ExerciseRegistry,V=ExerciseValidator,E=ExerciseEngine,h=ExerciseControls.h;
const root=document.getElementById("content"),categories=[
 {id:"listening",title:"Listening",icon:"♫",description:"Video, nghe hiểu và điền từ."},
 {id:"vocabulary",title:"Vocabulary",icon:"Aa",description:"Từ vựng, collocations và vận dụng."},
 {id:"grammar",title:"Grammar",icon:"✓",description:"Cấu trúc, ngữ pháp và luyện tập."},
 {id:"speaking",title:"Speaking",icon:"◉",description:"Câu hỏi giao tiếp và luyện nói."},
 {id:"reading",title:"Reading",icon:"≡",description:"Đọc hiểu và luyện kỹ năng đọc."},
 {id:"writing",title:"Writing",icon:"✎",description:"Viết câu, đoạn văn và bài viết."}
];
let catalog=[];
const base=new URL("./",location.href);
async function json(path){const r=await fetch(new URL(path,base),{cache:"no-cache"});if(!r.ok)throw Error("Content unavailable ("+r.status+")");return r.json()}
function verifyCatalogue(list){
 if(!Array.isArray(list))throw Error("Invalid exercise catalogue");
 const seen=new Set();
 for(const d of list){
  if(!d||!V.id(d.id)||seen.has(d.id)||!R.skills.includes(d.skill)||typeof d.title!=="string"||typeof d.level!=="string"||!Number.isInteger(d.total)||d.total<=0||typeof d.file!=="string"||!new RegExp("^"+d.skill+"/[a-z0-9_-]+\\.json$").test(d.file))throw Error("Invalid catalogue entry");
  seen.add(d.id)
 }return list;
}
function items(c){return catalog.filter(d=>d.skill===c.id)}
function card(c){const n=items(c).length;return '<a class="skill" href="#'+h(c.id)+'"><div class="card-top"><span class="symbol" aria-hidden="true">'+h(c.icon)+'</span><span class="count">'+n+' bài tập</span></div><h2>'+h(c.title)+'</h2><p>'+h(c.description)+'</p><div class="card-footer'+(n?'':' empty')+'">'+(n?'Mở bài tập':'Chưa có bài tập')+'<span class="arrow" aria-hidden="true">→</span></div></a>'}
function exercise(d){
 const done=E.progress(d,localStorage).answered,pct=Math.round(done/d.total*100);
 return '<a class="exercise" href="?exercise='+encodeURIComponent(d.id)+'"><div class="thumb"><span>'+h(d.title)+'</span>'+(d.videoId&&/^[A-Za-z0-9_-]{11}$/.test(d.videoId)?'<img src="https://i.ytimg.com/vi/'+h(d.videoId)+'/hqdefault.jpg" alt="" loading="lazy">':'')+'</div><div class="exercise-body"><span class="level">'+h(d.level)+'</span><h3>'+h(d.title)+'</h3><p class="exercise-source">'+h(d.source||"")+'</p><p class="exercise-detail">'+h(d.detail||"")+'</p><div class="progress-block"><div class="progress-label"><span>'+done+' / '+d.total+' answered</span><span>'+pct+'%</span></div><div class="progress-track" role="progressbar" aria-label="Tiến độ bài tập" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><div class="progress" style="width:'+pct+'%"></div></div></div><div class="start">'+(done===d.total?'Xem lại bài':done?'Tiếp tục luyện tập':'Bắt đầu luyện tập')+'<span aria-hidden="true">→</span></div></div></a>'
}
function render(){
 if(location.hash==="#content"&&root.innerHTML)return;
 const c=categories.find(x=>x.id===location.hash.slice(1));
 document.title=(c?c.title:"Tutor Practice")+" · English Practice Hub";
 root.className="portal";
 root.innerHTML=c?'<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="./">Tutor Practice</a><span>›</span><span>'+h(c.title)+'</span></nav><header class="hero"><div class="eyebrow">Tutor Practice</div><h1>'+h(c.title)+'</h1><p>'+h(c.description)+'</p></header>'+(items(c).length?'<section><div class="section-title"><h2>Exercises</h2><span>'+items(c).length+' bài tập</span></div><div class="exercises">'+items(c).map(exercise).join("")+'</div></section>':'<section class="empty-state"><h2>Chưa có bài tập '+h(c.title)+'</h2><a class="back" href="./">← Tất cả dạng bài tập</a></section>'):'<header class="heading"><h1>Tutor Practice</h1><p>Chọn dạng bài tập bạn muốn luyện hôm nay.</p></header><section class="skills" aria-label="Dạng bài tập">'+categories.map(card).join("")+'</section>';
 window.scrollTo({top:0,behavior:"auto"});
}
async function init(){
 catalog=verifyCatalogue(await json("content/catalog.json"));
 const id=new URL(location.href).searchParams.get("exercise");
 if(!id){render();window.addEventListener("hashchange",render);window.addEventListener("pageshow",render);return}
 const item=catalog.find(d=>d.id===id);if(!item)throw Error("Không tìm thấy bài tập.");
 const e=V.assertValid(await json("content/"+item.file));
 if(e.id!==item.id||e.title!==item.title||e.skill!==item.skill||e.level!==item.level||R.questions(e).length!==item.total)throw Error("Catalogue metadata does not match exercise.");
 document.title=e.title+" · Tutor Practice";
 ExerciseWorkspace.mount(root,E.create(e,item,localStorage),{home:"./",sourceBase:"content/"});
}
init().catch(err=>{root.innerHTML='<section class="empty-state" role="alert"><h2>Không thể mở bài tập</h2><p>'+h(err.message)+'</p><a class="back" href="./">← Tutor Practice</a></section>';console.error(err)});
})();
