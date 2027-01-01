/* Shared main-site Listening renderer. Preserves published DOM IDs, route slugs and LearningCore fingerprints. */
(function(g){
"use strict";
function injectStyles(){
  if(document.getElementById("listeningStyles"))return;
  var s=document.createElement("style");
  s.id="listeningStyles";
  s.textContent=[
    ".listening-compact-title{display:flex;align-items:center;gap:10px;min-width:0;margin:0 0 16px;padding:12px 16px;border:1px solid var(--line);border-radius:16px;background:linear-gradient(135deg,rgba(139,92,246,.09),rgba(34,211,238,.045))}",
    ".listening-compact-title .eyebrow{flex:0 0 auto;font-size:10px;letter-spacing:.11em}",
    ".listening-compact-title h1{min-width:0;margin:0;font-size:clamp(18px,2vw,27px);line-height:1.2;letter-spacing:-.025em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".entertainment-video-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}",
    ".entertainment-video-card{display:block;padding:0;overflow:hidden;border:1px solid var(--line);border-radius:20px;background:linear-gradient(145deg,rgba(255,255,255,.07),rgba(255,255,255,.025));color:var(--text);text-align:left;cursor:pointer;transition:.2s ease}",
    ".entertainment-video-card:hover{transform:translateY(-3px);border-color:rgba(103,232,249,.38)}",
    ".entertainment-thumb{position:relative;aspect-ratio:16/9;background:#020617;overflow:hidden}",
    ".entertainment-thumb img{width:100%;height:100%;display:block;object-fit:cover}",
    ".entertainment-play{position:absolute;left:14px;bottom:12px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:rgba(6,17,31,.86);border:1px solid rgba(255,255,255,.2);font-size:16px}",
    ".entertainment-video-info{padding:14px 15px 16px}",
    ".entertainment-video-info h3{margin:0 0 6px;font-size:17px;line-height:1.35}",
    ".entertainment-video-info p{margin:0;color:var(--muted);font-size:12px}",
    ".listening-workspace{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:start}",
    ".listening-video-column{position:sticky;top:14px;min-width:0}",
    ".video-shell{border:1px solid var(--line);background:rgba(0,0,0,.22);border-radius:20px;overflow:hidden}",
    ".video-frame{aspect-ratio:16/9;background:#020617}",
    ".video-frame iframe{width:100%;height:100%;display:block}",
    ".video-meta{padding:12px 15px;border-top:1px solid var(--line);display:flex;gap:10px;align-items:center;justify-content:space-between}",
    ".video-meta strong{display:block;font-size:15px;margin-bottom:3px}",
    ".video-meta span{color:var(--muted);font-size:11px;line-height:1.45}",
    ".listening-tip{margin-top:10px;padding:12px 14px;border:1px solid rgba(103,232,249,.18);border-radius:14px;background:rgba(103,232,249,.045);color:#cbd7e8;font-size:12.5px;line-height:1.55}",
    ".listening-questions{height:min(690px,calc(100vh - 155px));min-height:560px;border:1px solid var(--line);border-radius:20px;background:rgba(255,255,255,.025);overflow-y:auto;scrollbar-gutter:stable}",
    ".listening-part-tabs{position:sticky;top:0;z-index:8;display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px;background:rgba(8,18,33,.97);backdrop-filter:blur(15px);border-bottom:1px solid var(--line)}",
    ".listening-part-tab{border:1px solid var(--line);background:rgba(255,255,255,.04);color:var(--text);border-radius:12px;padding:10px 12px;text-align:left;cursor:pointer;transition:.18s}",
    ".listening-part-tab strong{display:block;font-size:13px;margin-bottom:2px}",
    ".listening-part-tab span{font-size:10.5px;color:var(--muted)}",
    ".listening-part-tab.active{border-color:rgba(103,232,249,.48);background:rgba(103,232,249,.08)}",
    ".listening-part{display:none}",
    ".listening-part.active{display:block}",
    ".listening-part-head{padding:14px 16px 4px;display:flex;align-items:center;justify-content:space-between;gap:12px}",
    ".listening-part-head h2{margin:0;font-size:18px}",
    ".listening-progress{font-size:11px;color:var(--muted)}",
    ".listening-q-list{padding:3px 11px 92px}",
    ".listening-q{position:relative;margin:9px 0;padding:14px;border:1px solid var(--line);border-radius:15px;background:rgba(255,255,255,.035);transition:.18s ease}",
    ".listening-q.correct{border-color:rgba(52,211,153,.48);background:rgba(52,211,153,.06)}",
    ".listening-q.wrong{border-color:rgba(251,113,133,.55);background:rgba(251,113,133,.065);cursor:pointer}",
    ".listening-q.wrong:hover{transform:translateY(-1px);border-color:rgba(251,113,133,.82)}",
    ".listening-q-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}",
    ".listening-q-num{font-size:10.5px;font-weight:900;letter-spacing:.08em;color:#c4b5fd}",
    ".listening-q-type{font-size:9.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:4px 7px}",
    ".listening-prompt{font-size:13.5px;line-height:1.52;font-weight:700;margin-bottom:10px}",
    ".listening-options{display:grid;gap:7px}",
    ".listening-option{width:100%;display:flex;align-items:flex-start;gap:10px;padding:12px 13px;border:1px solid rgba(255,255,255,.075);border-radius:12px;background:rgba(255,255,255,.025);font-size:13.5px;line-height:1.48;cursor:pointer}",
    ".listening-option input{margin-top:2px;accent-color:#8b5cf6}",
    ".listening-fill{width:100%;min-height:48px;border:1px solid var(--line);background:rgba(255,255,255,.045);color:var(--text);border-radius:12px;padding:13px 14px;font:inherit;font-size:14px;outline:none}",
    ".listening-fill:focus{border-color:rgba(103,232,249,.55);box-shadow:0 0 0 3px rgba(103,232,249,.07)}",
    ".listening-fill-note{margin-top:5px;color:var(--muted);font-size:9.5px;text-transform:uppercase;letter-spacing:.07em}",
    ".listening-status{display:none;margin-top:9px;font-size:11.5px;font-weight:800}",
    ".listening-q.correct .listening-status{display:block;color:#a7f3d0}",
    ".listening-q.wrong .listening-status{display:block;color:#fecdd3}",
    ".listening-answer{display:none;margin-top:9px;padding:9px 10px;border-radius:10px;background:rgba(139,92,246,.1);border:1px solid rgba(167,139,250,.18);font-size:11.5px;line-height:1.45;color:#ddd6fe}",
    ".listening-answer.show{display:block}",
    ".listening-actions{position:sticky;bottom:0;z-index:7;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:rgba(8,18,33,.97);backdrop-filter:blur(15px);border-top:1px solid var(--line)}",
    ".listening-actions-left{min-width:0}",
    ".listening-score{font-size:12.5px;font-weight:850}",
    ".listening-score-note{font-size:10.5px;color:var(--muted);margin-top:2px;max-width:300px}",
    ".listening-actions-btns{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end}",
    ".listening-actions .primary,.listening-actions .secondary{padding:9px 11px;border-radius:11px;font-size:11.5px}",
    "@media(max-width:1120px){.listening-workspace{grid-template-columns:repeat(2,minmax(0,1fr))}}",
    "@media(max-width:900px){.entertainment-video-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.listening-compact-title{margin-bottom:10px;padding:9px 12px}.listening-compact-title .eyebrow{display:none}.listening-compact-title h1{font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.listening-workspace{grid-template-columns:1fr;gap:10px}.listening-video-column{position:relative;top:auto}.video-shell{border-radius:14px}.video-meta{display:none}.listening-tip{display:none}.listening-questions{height:clamp(320px,calc(100dvh - 330px),560px);min-height:320px;max-height:560px;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;scrollbar-gutter:stable}.listening-part-tabs{position:sticky;top:0}.listening-actions{position:sticky;bottom:0}.listening-q-list{padding-bottom:92px}}",
    "@media(max-width:560px){.entertainment-video-grid{grid-template-columns:1fr}.entertainment-video-info{padding:12px 13px 14px}.listening-compact-title{display:block;padding:8px 10px}.listening-compact-title h1{font-size:15px}.listening-part-tabs{gap:6px;padding:8px}.listening-part-tab{padding:8px 9px}.listening-q-list{padding-left:7px;padding-right:7px;padding-bottom:96px}.listening-q{padding:12px}.listening-questions{height:clamp(300px,calc(100dvh - 300px),520px);min-height:300px}.listening-actions{align-items:flex-start;flex-direction:column;padding:10px}.listening-actions-btns{width:100%;justify-content:stretch}.listening-actions-btns button{flex:1}}"
  ].join("");
  document.head.appendChild(s);
}

function escHtml(value){
  return String(value==null?"":value).replace(/[&<>"']/g,function(ch){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];
  });
}
function ensureYouTubeApi(){
  if(window.YT&&window.YT.Player)return Promise.resolve();
  if(window.__listeningYTApiPromise)return window.__listeningYTApiPromise;
  window.__listeningYTApiPromise=new Promise(function(resolve){
    var old=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){
      if(typeof old==="function"){try{old();}catch(e){}}
      resolve();
    };
    if(!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')){
      var tag=document.createElement("script");
      tag.src="https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  });
  return window.__listeningYTApiPromise;
}
function renderListeningHome(){
  injectStyles();
  var mount=document.getElementById("pageMount");
  if(!mount)return;
  mount.style.display="block";
  mount.innerHTML=
    '<div class="breadcrumbs"><button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span><span>Listening</span></div>'+
    '<div class="unit-hero"><div class="eyebrow">Listening</div><h1>Listening</h1><p>Luyện nghe video · Câu hỏi IELTS · Nghe lại câu sai.</p></div>'+
    '<div class="section-title"><h2>Videos</h2><span>Choose a category</span></div>'+
    '<div class="units">'+
      '<button class="unit-card listening-unit-card" onclick="location.hash=\'listening/entertainment\'">'+
        '<div class="unit-top"><span class="unit-no">ENTERTAINMENT</span><span class="status live">Available</span></div>'+
        '<h3>Entertainment</h3><p>Luyện nghe theo video.</p><span class="unit-arrow">→</span>'+
      '</button>'+
      '<button class="unit-card listening-unit-card" onclick="location.hash=\'listening/news\'">'+
        '<div class="unit-top"><span class="unit-no">NEWS</span><span class="status live">Available</span></div>'+
        '<h3>News</h3><p>Luyện nghe tin tức theo video.</p><span class="unit-arrow">→</span>'+
      '</button>'+
    '</div>';
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}


const NEWS_IDS={"listeningQuestionPanel": "newsListeningQuestionPanel", "listeningProgressFlow": "newsProgressFlow", "listeningProgress": "newsProgress", "listeningPartTab": "newsPartTab", "listeningPart": "newsPart", "listeningScoreNote": "newsScoreNote", "listeningScore": "newsScore", "showAnswersBtn": "newsShowAnswers", "submitListeningBtn": "newsSubmit", "entertainmentPlayer": "newsListeningPlayer", "toggleEntertainmentAnswers": "toggleNewsAnswers", "resetEntertainmentListening": "resetNewsListening", "submitEntertainmentListening": "submitNewsListening", "switchEntertainmentPart": "switchNewsListeningPart"};
function create(config){
 const {category,label,videoId:VIDEO_ID,title:VIDEO_TITLE,channel,slug,parts:PARTS}=config;
 const prefix=category==="news"?"news":config.prefix||"ent";
 const ids=Object.fromEntries(Object.keys(NEWS_IDS).map(k=>[k,category==="news"?NEWS_IDS[k]:k]));
 const videos=[{slug,title:VIDEO_TITLE,channel,thumbnail:"https://i.ytimg.com/vi/"+VIDEO_ID+"/hqdefault.jpg"}];
 let player=null,activePart=1,state={};
function getPart(partId){
  return PARTS.find(function(p){return p.id===Number(partId);});
}
function getQuestion(partId,qid){
  var part=getPart(partId);
  return part&&part.questions.find(function(q){return q.id===Number(qid);});
}
function questionHtml(part,q){
  var body="";
  if(q.type==="mc"){
    body='<div class="listening-options">'+q.options.map(function(opt,i){
      var letter=String.fromCharCode(65+i);
      return ('<label class="listening-option"><input type="radio" name="'+(prefix+"-p"))+part.id+'-q-'+q.id+'" value="'+letter+'"><span><b>'+letter+'.</b> '+escHtml(opt)+'</span></label>';
    }).join("")+'</div>';
  }else{
    var requiredWords=String(q.answerText||"").trim().split(/\s+/).filter(Boolean).length;
    body=('<input class="listening-fill" id="'+(prefix+"-p"))+part.id+'-input-'+q.id+'" autocomplete="off" spellcheck="false" placeholder="Điền đúng '+requiredWords+' từ"><div class="listening-fill-note">Điền đúng '+requiredWords+' từ trong audio</div>';
  }
  var typeLabel=q.type==="mc"?"Multiple Choice":"Note Completion · "+String(q.answerText||"").trim().split(/\s+/).filter(Boolean).length+" từ";
  return ('<article class="listening-q" id="'+(prefix+"-p"))+part.id+'-q-'+q.id+'" data-part="'+part.id+'" data-qid="'+q.id+'">'+
    '<div class="listening-q-top"><span class="listening-q-num">QUESTION '+q.id+'</span><span class="listening-q-type">'+typeLabel+'</span></div>'+
    '<div class="listening-prompt">'+escHtml(q.prompt)+'</div>'+body+
    ('<div class="listening-status" id="'+(prefix+"-p"))+part.id+'-status-'+q.id+'"></div>'+
    ('<div class="listening-answer" id="'+(prefix+"-p"))+part.id+'-answer-'+q.id+'"></div>'+
  '</article>';
}
function partHtml(part){
  return '<section class="listening-part '+(part.id===1?"active":"")+('" id="'+ids.listeningPart)+part.id+'">'+
    '<div class="listening-part-head"><h2>'+escHtml(part.label)+('</h2><span class="listening-progress" id="'+ids.listeningProgress)+part.id+'">0 / '+part.questions.length+(' answered</span><span id="'+ids.listeningProgressFlow)+part.id+'"></span></div>'+
    '<div class="listening-q-list">'+part.questions.map(function(q){return questionHtml(part,q);}).join("")+'</div>'+
    '<div class="listening-actions">'+
      ('<div class="listening-actions-left"><div class="listening-score" id="'+ids.listeningScore)+part.id+('">Chưa nộp</div><div class="listening-score-note" id="'+ids.listeningScoreNote)+part.id+'">Chọn “Hiện đáp án” để xem lời giải.</div></div>'+
      '<div class="listening-actions-btns">'+
        ('<button class="secondary" type="button" id="'+ids.showAnswersBtn)+part.id+('" style="display:none" onclick="'+ids.toggleEntertainmentAnswers+'(')+part.id+')">Hiện đáp án</button>'+
        ('<button class="secondary" type="button" onclick="'+ids.resetEntertainmentListening+'(')+part.id+')">Làm lại phần</button>'+
        ('<button class="primary" type="button" id="'+ids.submitListeningBtn)+part.id+('" onclick="'+ids.submitEntertainmentListening+'(')+part.id+')">Nộp đáp án</button>'+
      '</div>'+
    '</div>'+
  '</section>';
}

function initPlayer(){
  ensureYouTubeApi().then(function(){
    var mount=document.getElementById(ids.entertainmentPlayer);
    if(!mount)return;
    player=new YT.Player(ids.entertainmentPlayer,{
      videoId:VIDEO_ID,
      playerVars:{playsinline:1,rel:0,modestbranding:1,origin:location.origin}
    });
    window[ids.entertainmentPlayer]=player;
  });
}
function seekQuestion(partId,qid){
  var q=getQuestion(partId,qid);
  if(!q)return;
  var target=Math.max(0,q.time-3);
  if(player&&typeof player.seekTo==="function"){
    player.seekTo(target,true);
    if(typeof player.playVideo==="function")player.playVideo();
  }
  if(window.innerWidth<901){
    var card=document.getElementById((prefix+"-p")+partId+"-q-"+qid);
    if(card)card.scrollIntoView({behavior:MotionCore.scrollBehavior(),block:"center"});
  }
}
function readAnswer(part,q){
  if(q.type==="mc"){
    var checked=document.querySelector(('input[name="'+(prefix+"-p"))+part.id+'-q-'+q.id+'"]:checked');
    return checked?checked.value:"";
  }
  var input=document.getElementById((prefix+"-p")+part.id+"-input-"+q.id);
  return input?input.value:"";
}
function isCorrect(q,value){return ExerciseGrading.legacyListeningCorrect(q,value);}
var sharedListeningOwner=null;
function updateProgress(partId){
  var part=getPart(partId);
  if(!part)return;
  var answered=part.questions.filter(function(q){return readAnswer(part,q).trim()!=="";}).length;
  var el=document.getElementById(ids.listeningProgress+part.id);
  if(el)el.textContent=answered+" / "+part.questions.length+" answered";
  const flowStatus={started:true,done:answered,total:part.questions.length,
    completed:!!state[part.id].submitted,mode:"submit"};
  LearningFlow.paint(document.getElementById(ids.listeningProgressFlow+part.id),flowStatus);
  LearningFlow.track({category:"listening",slug:("listening/"+category+"/")+VIDEO_ID+"/part-"+part.id,ownerId:sharedListeningOwner,
    startedAt:state[part.id].startedAt,...flowStatus,synced:!!state[part.id].remoteSaved});
}
function submitPart(partId,restoring=false){
  var part=getPart(partId);
  if(!part)return;
  var st=state[part.id];
  if(st.submitted&&!restoring)return;
  st.submitted=true;
  st.answersVisible=false;
  st.results={};
  var correct=0;
  part.questions.forEach(function(q){
    var value=readAnswer(part,q);
    var ok=isCorrect(q,value);
    st.results[q.id]=ok;
    if(ok)correct++;
    var card=document.getElementById((prefix+"-p")+part.id+"-q-"+q.id);
    var status=document.getElementById((prefix+"-p")+part.id+"-status-"+q.id);
    if(card){
      card.classList.remove("correct","wrong");
      card.classList.add(ok?"correct":"wrong");
    }
    if(status)status.textContent=ok?"✓ Đúng":"✕ Sai · Bấm để nghe lại";
    document.querySelectorAll(('input[name="'+(prefix+"-p"))+part.id+'-q-'+q.id+'"]').forEach(function(el){el.disabled=true;});
    var fill=document.getElementById((prefix+"-p")+part.id+"-input-"+q.id);
    if(fill)fill.disabled=true;
    var ans=document.getElementById((prefix+"-p")+part.id+"-answer-"+q.id);
    if(ans){ans.classList.remove("show");ans.textContent="";}
  });
  var score=document.getElementById(ids.listeningScore+part.id);
  var note=document.getElementById(ids.listeningScoreNote+part.id);
  var showBtn=document.getElementById(ids.showAnswersBtn+part.id);
  var submitBtn=document.getElementById(ids.submitListeningBtn+part.id);
  if(score)score.textContent=correct+" / "+part.questions.length+" correct";
  if(note)note.textContent="Bấm câu đỏ để nghe lại · Đáp án vẫn ẩn.";
  if(showBtn){showBtn.style.display="inline-flex";showBtn.textContent="Hiện đáp án";}
  if(submitBtn){submitBtn.textContent="Đã nộp";submitBtn.disabled=true;}
  updateProgress(part.id);
  var streakAnswered=part.questions.filter(function(q){return readAnswer(part,q).trim()!=="";}).length;
  if(!restoring){
    st.submissionId=st.submissionId||LearningCore.uuid();
    persistListening();
  }
  if(!st.remoteSaved&&!st.saving){
    st.submissionId=st.submissionId||LearningCore.uuid();
    st.saving=true;
    LearningCore.submitPractice({
      category:"listening",slug:("listening/"+category+"/")+VIDEO_ID+"/part-"+part.id,
      correct,total:part.questions.length,
      duration:Math.max(0,Math.round((Date.now()-(st.startedAt||Date.now()))/1000)),
      submissionId:st.submissionId,details:{answered:streakAnswered}
    }).then(function(){
      st.remoteSaved=true;
      updateProgress(part.id);

    }).catch(function(err){console.error("Listening save failed",err)}).finally(function(){
      st.saving=false;persistListening();
    });
  }
  var firstWrong=part.questions.find(function(q){return !st.results[q.id];});
  if(firstWrong){
    var c=document.getElementById((prefix+"-p")+part.id+"-q-"+firstWrong.id);
    if(c)c.scrollIntoView({behavior:MotionCore.scrollBehavior(),block:"center"});
  }
}
function toggleAnswers(partId,silent=false){
  var part=getPart(partId);
  if(!part)return;
  var st=state[part.id];
  if(!st.submitted)return;
  st.answersVisible=!st.answersVisible;
  part.questions.forEach(function(q){
    var ans=document.getElementById((prefix+"-p")+part.id+"-answer-"+q.id);
    if(!ans)return;
    // Answer-release state still belongs to Listening; Explanation V1 only
    // receives the already released answer. No fabricated transcript is added.
    ans.innerHTML=st.answersVisible&&window.ExplanationV1
      ?window.ExplanationV1.render(window.ExplanationV1.listening(q))
      :"";
    ans.classList.toggle("show",st.answersVisible);
  });
  var btn=document.getElementById(ids.showAnswersBtn+part.id);
  if(btn)btn.textContent=st.answersVisible?"Ẩn đáp án":"Hiện đáp án";
  if(!silent)persistListening();
}
function resetPart(partId){
  var part=getPart(partId);
  if(!part)return;
  state[part.id]={submitted:false,answersVisible:false,results:{},startedAt:Date.now()};
  part.questions.forEach(function(q){
    var card=document.getElementById((prefix+"-p")+part.id+"-q-"+q.id);
    if(card)card.classList.remove("correct","wrong");
    document.querySelectorAll(('input[name="'+(prefix+"-p"))+part.id+'-q-'+q.id+'"]').forEach(function(el){el.disabled=false;el.checked=false;});
    var fill=document.getElementById((prefix+"-p")+part.id+"-input-"+q.id);
    if(fill){fill.disabled=false;fill.value="";}
    var status=document.getElementById((prefix+"-p")+part.id+"-status-"+q.id);
    if(status)status.textContent="";
    var ans=document.getElementById((prefix+"-p")+part.id+"-answer-"+q.id);
    if(ans){ans.textContent="";ans.classList.remove("show");}
  });
  var score=document.getElementById(ids.listeningScore+part.id);
  var note=document.getElementById(ids.listeningScoreNote+part.id);
  var showBtn=document.getElementById(ids.showAnswersBtn+part.id);
  var submitBtn=document.getElementById(ids.submitListeningBtn+part.id);
  if(score)score.textContent="Chưa nộp";
  if(note)note.textContent="Chọn “Hiện đáp án” để xem lời giải.";
  if(showBtn)showBtn.style.display="none";
  if(submitBtn){submitBtn.textContent="Nộp đáp án";submitBtn.disabled=false;}
  updateProgress(part.id);
  persistListening();
}
function switchPart(partId){
  activePart=Number(partId);
  document.querySelectorAll("#"+ids.listeningQuestionPanel+" .listening-part").forEach(function(el){el.classList.remove("active");});
  document.querySelectorAll("#"+ids.listeningQuestionPanel+" .listening-part-tab").forEach(function(el){el.classList.remove("active");});
  var part=document.getElementById(ids.listeningPart+activePart);
  var tab=document.getElementById(ids.listeningPartTab+activePart);
  if(part)part.classList.add("active");
  if(tab)tab.classList.add("active");
  var panel=document.getElementById(ids.listeningQuestionPanel);
  if(panel)panel.scrollTop=0;
}
function bindWorkspace(){
  var panel=document.getElementById(ids.listeningQuestionPanel);
  if(!panel)return;
  panel.addEventListener("input",function(e){
    var card=e.target.closest(".listening-q");
    if(card)updateProgress(card.dataset.part);
  });
  panel.addEventListener("change",function(e){
    var card=e.target.closest(".listening-q");
    if(card)updateProgress(card.dataset.part);
  });
  panel.addEventListener("click",function(e){
    var card=e.target.closest(".listening-q");
    if(!card)return;
    var partId=Number(card.dataset.part);
    if(!state[partId]||!state[partId].submitted||!card.classList.contains("wrong"))return;
    if(e.target.closest("button"))return;
    seekQuestion(partId,card.dataset.qid);
  });
}
function destroyPlayer(){
  if(player&&typeof player.destroy==="function"){try{player.destroy();}catch(e){}}
  player=null;
  window[ids.entertainmentPlayer]=null;
}

function renderCategory(){
  injectStyles();
  var mount=document.getElementById("pageMount");
  if(!mount)return;
  mount.style.display="block";
  mount.innerHTML=
    ('<div class="breadcrumbs"><button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span><button class="crumb-btn" onclick="location.hash=\'listening\'">Listening</button><span>›</span><span>'+(escHtml(label))+'</span></div>')+
    ('<div class="unit-hero"><div class="eyebrow">'+(escHtml(label))+'</div><h1>'+(escHtml(label))+'</h1><p>Chọn video để luyện nghe.</p></div>')+
    '<div class="section-title"><h2>Videos</h2><span>'+videos.length+' video'+(videos.length===1?"":"s")+'</span></div>'+
    '<div class="entertainment-video-grid">'+
      videos.map(function(video){
        return ('<button class="entertainment-video-card" type="button" onclick="location.hash=\''+("listening/"+category+"/"))+escHtml(video.slug)+'\'">'+
          '<div class="entertainment-thumb"><img src="'+escHtml(video.thumbnail)+'" alt="'+escHtml(video.title)+(' thumbnail" loading="lazy"><span class="entertainment-play">▶</span></div>')+
          '<div class="entertainment-video-info"><h3>'+escHtml(video.title)+'</h3><p>'+escHtml(video.channel)+'</p></div>'+
        '</button>';
      }).join("")+
    '</div>';
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}

var persistListening=function(){};
function renderVideo(){
  sharedListeningOwner=LearningCore.userId();
  injectStyles();
  PARTS.forEach(function(part){state[part.id]={submitted:false,answersVisible:false,results:{},startedAt:Date.now()};});
  activePart=1;
  var mount=document.getElementById("pageMount");
  if(!mount)return;
  mount.style.display="block";
  mount.innerHTML=
    ('<div class="breadcrumbs"><button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span><button class="crumb-btn" onclick="location.hash=\'listening\'">Listening</button><span>›</span><button class="crumb-btn" onclick="location.hash=\''+("listening/"+category)+'\'">'+(escHtml(label))+'</button><span>›</span><span>')+escHtml(VIDEO_TITLE)+'</span></div>'+
    ('<div class="listening-compact-title"><div class="eyebrow">'+(escHtml(label))+'</div><h1>')+escHtml(VIDEO_TITLE)+'</h1></div>'+
    '<div class="listening-workspace">'+
      '<section class="listening-video-column">'+
        ('<div class="video-shell"><div class="video-frame"><div id="'+ids.entertainmentPlayer+'"></div></div>')+
        '<div class="video-meta"><div><strong>'+escHtml(VIDEO_TITLE)+('</strong><span>'+(escHtml(channel))+' · YouTube</span></div></div></div>')+
        '<div class="listening-tip"><b>Nghe lại:</b> Câu sai tô đỏ; bấm để phát lại đoạn liên quan. Chọn <b>Hiện đáp án</b> để xem lời giải.</div>'+
      '</section>'+
      ('<section class="listening-questions" id="'+ids.listeningQuestionPanel+'">')+
        '<div class="listening-part-tabs">'+
          PARTS.map(function(part){return '<button type="button" class="listening-part-tab '+(part.id===1?"active":"")+('" id="'+ids.listeningPartTab)+part.id+('" onclick="'+ids.switchEntertainmentPart+'(')+part.id+')"><strong>'+escHtml(part.label)+'</strong><span>'+escHtml(part.approx)+' · '+part.questions.length+' câu</span></button>';}).join("")+
        '</div>'+
        PARTS.map(partHtml).join("")+
      '</section>'+
    '</div>';
  bindWorkspace();
  persistListening=LearningCore.attachListening({
    id:(category+"/")+VIDEO_ID,parts:PARTS,state:state,
    prefix:prefix,panelId:ids.listeningQuestionPanel,
    readAnswer:readAnswer,restoreSubmitted:submitPart,
    restoreAnswers:toggleAnswers,updateProgress:updateProgress
  });
  PARTS.forEach(part=>updateProgress(part.id));
  initPlayer();
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}

return {renderCategory,renderVideo,submitPart,toggleAnswers,resetPart,switchPart,seekQuestion,destroyPlayer};
}
g.MainListeningEngine=Object.freeze({create,renderListeningHome});
})(window);
