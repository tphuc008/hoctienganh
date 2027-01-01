/* Main application: bootstrap; classic-script API for existing routes and print integration. */
const pageMount=document.getElementById("pageMount");
const quizShell=document.getElementById("quizShell");
const resultScreen=document.getElementById("resultScreen");
const qMount=document.getElementById("questionMount");
const progress=document.getElementById("progress");
const counter=document.getElementById("counter");

function focusLearningContent(){
  for(const id of ["quizShell","resultScreen","pageMount"]){
    const el=document.getElementById(id);
    if(el&&getComputedStyle(el).display!=="none"){el.focus();return}
  }
}
document.getElementById("brandBtn").onclick=()=>{location.hash=""};
document.getElementById("exitQuizBtn").onclick=exitCurrentQuiz;
document.getElementById("retryBtn").onclick=()=>startQuiz(true,true);
window.addEventListener("hashchange",route);

function confetti(){
  const h=document.getElementById("confetti");h.innerHTML="";
  for(let i=0;i<28;i++){const e=document.createElement("i");e.style.left=Math.random()*100+"vw";e.style.setProperty("--x",(Math.random()*220-110)+"px");e.style.setProperty("--t",(2.6+Math.random()*2)+"s");e.style.setProperty("--h",Math.floor(Math.random()*360));e.style.animationDelay=Math.random()*.6+"s";h.appendChild(e)}
  setTimeout(()=>h.innerHTML="",5200);
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.__t);window.__t=setTimeout(()=>t.classList.remove("show"),2200)}
document.addEventListener("keydown",e=>{
  if(quizShell.style.display!=="block"||e.key!=="Enter")return;
  const target=e.target;
  if(target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement||target?.isContentEditable)return;
  if(!solved[current])return;
  e.preventDefault();
  if(current<activeQuestions.length-1)move(1);
  else finishLearning();
});
ContentManifest.entries.forEach(item=>LearningCore.register({...item,render:()=>renderManifestItem(item)}));

route();
