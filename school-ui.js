let schoolSession=null;
function schoolAttemptId(setNo){return "grade-10/midterm-1/set-"+setNo}
function persistSchoolAttempt(){
  if(!schoolSession)return;
  const s=schoolSession;
  if(!s.ownerId||s.ownerId!==LearningCore.userId())return;
  LearningCore.writeDraft("school",schoolAttemptId(s.setNo),{
    ...s,sourceVersion:LearningCore.fingerprint(schoolSetItems(s.setNo)),wrongChoices:s.wrongChoices.map(x=>[...x])
  });
  LearningFlow.track({category:"school",slug:"school/"+schoolAttemptId(s.setNo),
    ownerId:s.ownerId,started:true,startedAt:s.startedAt,
    done:s.solved.filter(Boolean).length,total:s.items.length,completed:!!s.finished,
    synced:!!s.remoteSaved,mode:"mastery"});
}
function restoreSchoolAttempt(setNo){
  const d=LearningCore.readDraft("school",schoolAttemptId(setNo));
  if(!d||d.ownerId!==LearningCore.userId()||d.setNo!==Number(setNo)||!Array.isArray(d.items)||!d.items.length
    ||d.solved?.length!==d.items.length||d.mistakes?.length!==d.items.length)return null;
  if(d.items.length!==schoolSetItems(setNo).length||d.sourceVersion!==LearningCore.fingerprint(schoolSetItems(setNo)))return null;
  return {...d,wrongChoices:d.items.map((_,i)=>new Set(Array.isArray(d.wrongChoices?.[i])?d.wrongChoices[i]:[]))};
}
async function saveSchoolOutcome(){
  const s=schoolSession;
  if(!s||s.ownerId!==LearningCore.userId()||!s.finished||s.remoteSaved||s.saving)return;
  s.saving=true;
  const status=document.getElementById("schoolSaveStatus");
  if(status)status.textContent="Đang lưu kết quả…";
  try{
    await LearningCore.submitPractice({
      category:"school",slug:"school/"+schoolAttemptId(s.setNo),
      correct:s.mistakes.filter(x=>x===0).length,total:s.items.length,
      duration:Math.max(0,Math.round((Date.now()-s.startedAt)/1000)),
      submissionId:s.submissionId,details:{mistakes:s.mistakes.reduce((a,b)=>a+b,0)}
    });
    s.remoteSaved=true;
    persistSchoolAttempt();
    if(status)status.textContent="✓ Đã lưu kết quả vào tài khoản";

  }catch(err){
    console.error("School result save failed",err);
    if(status)status.textContent="Chưa lưu được kết quả. Bấm thử lại để đồng bộ.";
  }finally{s.saving=false;persistSchoolAttempt()}
}


function schoolReviewData(){
  return window.SCHOOL_G10_MIDTERM1||null;
}
const SCHOOL_MIDTERM1_SETS={
  1:{start:0,end:12,title:"Phát âm & Trọng âm"},
  2:{start:12,end:27,title:"Grammar"},
  3:{start:27,end:39,title:"Communication & Vocabulary"},
  4:{start:39,end:51,title:"Advertisement Cloze"},
  5:{start:51,end:66,title:"Reading Cloze"},
  6:{start:66,end:81,title:"Word Form"},
  7:{start:81,end:96,title:"Sentence Transformation"}
};
function schoolSetItems(setNo){
  const data=schoolReviewData();
  const config=SCHOOL_MIDTERM1_SETS[Number(setNo)];
  if(!data||!config)return [];
  return data.items.slice(config.start,config.end);
}
function schoolSetTopic(setNo){
  return SCHOOL_MIDTERM1_SETS[Number(setNo)]?.title||"Ôn tập";
}
function schoolShuffleArray(values){
  const arr=[...values];
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}
function schoolPrepareQuizItems(items){
  const preserveQuestionOrder=items.some(item=>!!item?.ctx);
  const prepared=items.map(item=>{
    const q={...item};
    if(Array.isArray(item.answers))q.answers=[...item.answers];
    if(item.kind==="mcq"&&Array.isArray(item.o)){
      const choices=item.o.map((text,index)=>({text,correct:index===item.a}));
      const shuffledChoices=schoolShuffleArray(choices);
      q.o=shuffledChoices.map(choice=>choice.text);
      q.a=shuffledChoices.findIndex(choice=>choice.correct);
    }else if(Array.isArray(item.o)){
      q.o=[...item.o];
    }
    return q;
  });
  return preserveQuestionOrder?prepared:schoolShuffleArray(prepared);
}
function schoolText(value){
  return esc(value??"").replace(/\n/g,"<br>");
}
function schoolPlain(value){
  return String(value??"").replace(/<[^>]*>/g,"");
}
function schoolExpected(item){
  if(item.kind==="mcq")return `${"ABCD"[item.a]}. ${schoolPlain(item.o[item.a])}`;
  return item.answers?.[0]||"";
}
function schoolExplanationData(item){
  return window.SCHOOL_G10_EXPLANATIONS?.[String(item?.sourceNo||"")]||null;
}
function schoolExplanationLayout(detail){
  const mode=detail?.mode||"";
  const labels={
    phonetic:["Quy tắc / điểm cần nhận ra","Vì sao đúng","Phân tích / quy tắc cần nhớ","So sánh / điểm dễ nhầm"],
    stress:["Trọng âm cần nhận ra","Vì sao đúng","Cách nhận diện","So sánh / điểm dễ nhầm"],
    grammar:["Cấu trúc & ý nghĩa","Vì sao đúng trong câu","Cách dùng / cấu trúc liên quan","Phân biệt / lỗi dễ nhầm"],
    dialogue:["Logic hội thoại","Vì sao thứ tự đúng","Móc nối cần nhìn","Điểm khóa / loại phương án sai"],
    vocab:["Nghĩa & sắc thái","Vì sao đúng trong câu","Cách dùng / collocation","Phân biệt từ dễ nhầm"],
    cloze:["Cấu trúc / collocation","Bằng chứng trong ngữ cảnh","Cách dùng / mẫu cần nhớ","Loại đáp án nhiễu"],
    wordform:["Từ loại cần điền","Vì sao đúng","Cách dùng / cấu trúc","Phân biệt dạng từ"],
    transform:["Công thức","Các bước biến đổi","Cách dùng / mẫu câu","Lỗi dễ gặp"]
  };
  return labels[mode]||["Kiến thức trọng tâm","Vì sao đúng","Cách dùng","Điểm dễ nhầm"];
}
function schoolDeepFeedback(item){
  const detail=schoolExplanationData(item);
  if(!window.ExplanationV1)return "";
  const safeItem={...item,o:Array.isArray(item.o)?item.o.map(schoolPlain):item.o};
  return window.ExplanationV1.render(window.ExplanationV1.school(safeItem,detail));
}

function normalizeSchoolAnswer(value){
  return String(value??"")
    .toLowerCase()
    .replace(/[’‘]/g,"'")
    .replace(/[“”]/g,'"')
    .replace(/[.,!?;:]+$/g,"")
    .replace(/\s+/g," ")
    .trim();
}
function renderSchoolHome(){
  const data=schoolReviewData();
  pageMount.style.display="block";
  pageMount.innerHTML=`
    <div class="section-title portal-title"><h1>Chọn lớp học</h1></div>
    <div class="units portal-areas">
      <button class="unit-card" onclick="location.hash='school/grade-10'">
        <div class="unit-top"><span class="portal-area-symbol" aria-hidden="true">▤</span></div>
        <h3>Lớp 10</h3>
        <p>${data?esc(data.title):"Ôn tập trên trường"}</p>
        <span class="unit-arrow">→</span>
      </button>
    </div>`;
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}
function renderSchoolGrade10(){
  const data=schoolReviewData();
  if(!data){location.hash="school";return}
  pageMount.style.display="block";
  pageMount.innerHTML=`
    <div class="breadcrumbs"><button class="crumb-btn" onclick="location.hash='school'">Home</button><span>›</span><span>Lớp 10</span></div>
    <div class="unit-hero">
      <div class="eyebrow">School · Grade 10</div>
      <h1>Lớp 10</h1>
    </div>
    <div class="section-title"><h2>Ôn tập & các Unit</h2><span>4 mục</span></div>
    <div class="exercise-grid">
      <button class="exercise-card" onclick="location.hash='school/grade-10/midterm-1'">
        <div class="exercise-icon">1</div>
        <h3>${esc(data.title)}</h3>
        <div class="meta">
          <span class="chip">${data.items.length} questions</span>
          <span class="chip">7 sets</span>
          <span class="chip">${esc(data.subtitle)}</span>
          <span class="chip">Immediate feedback</span>
        </div>
      </button>
      <button class="exercise-card" onclick="location.hash='school/grade-10/final-1'">
        <div class="exercise-icon">2</div>
        <h3>Ôn tập cuối học kỳ I</h3>
        <div class="meta"><span class="chip">510 questions</span><span class="chip">20 mã đề</span><span class="chip">Full Explanation</span><span class="chip">4 skills</span></div>
      </button>
      <button class="exercise-card" onclick="location.hash='school/grade-10/unit-3'">
        <div class="exercise-icon">3</div>
        <h3>Unit 3: Music</h3>
        <div class="meta"><span class="chip">142 questions</span><span class="chip">72 vocabulary items</span><span class="chip">Original PDF</span></div>
      </button>
      <button class="exercise-card" onclick="location.hash='school/grade-10/unit-4'">
        <div class="exercise-icon">4</div>
        <h3>Unit 4: For a Better Community</h3>
        <div class="meta"><span class="chip">164 questions</span><span class="chip">68 vocabulary items</span><span class="chip">Original PDF</span></div>
      </button>
    </div>`;
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}
function renderSchoolMidterm1(){
  const data=schoolReviewData();
  if(!data){location.hash="school/grade-10";return}
  pageMount.style.display="block";
  const cards=Array.from({length:7},(_,i)=>{
    const setNo=i+1,items=schoolSetItems(setNo);
    return `
      <button class="exercise-card" onclick="location.hash='school/grade-10/midterm-1/set-${setNo}'">
        <div class="exercise-icon">${setNo}</div>
        <h3>Set ${setNo}</h3>
        <div class="meta">
          <span class="chip">${items.length} questions</span>
          <span class="chip">${esc(schoolSetTopic(setNo))}</span>
          <span class="chip">Immediate feedback</span>
        </div>
      </button>`;
  }).join("");
  pageMount.innerHTML=`
    <div class="breadcrumbs">
      <button class="crumb-btn" onclick="location.hash='school'">Home</button><span>›</span>
      <button class="crumb-btn" onclick="location.hash='school/grade-10'">Lớp 10</button><span>›</span>
      <span>${esc(data.title)}</span>
    </div>
    <div class="unit-hero">
      <div class="eyebrow">Lớp 10 · ${esc(data.schoolYear)}</div>
      <h1>${esc(data.title)}</h1>
      <div class="meta">
        <span class="chip">${data.items.length} questions</span>
        <span class="chip">${esc(data.subtitle)}</span>
      </div>
    </div>
    <div class="section-title"><h2>Sets</h2><span>7 sets · chia theo dạng bài</span></div>
    <div class="exercise-grid">${cards}</div>`;
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}
function renderSchoolSetIntro(setNo){
  const data=schoolReviewData();
  const items=schoolSetItems(setNo);
  if(!data||!items.length){location.hash="school/grade-10/midterm-1";return}
  schoolSession=null;
  pageMount.style.display="block";
  pageMount.innerHTML=`
    <div class="breadcrumbs">
      <button class="crumb-btn" onclick="location.hash='school'">Home</button><span>›</span>
      <button class="crumb-btn" onclick="location.hash='school/grade-10'">Lớp 10</button><span>›</span>
      <button class="crumb-btn" onclick="location.hash='school/grade-10/midterm-1'">${esc(data.title)}</button><span>›</span>
      <span>Set ${setNo}</span>
    </div>
    <div class="exercise-intro">
      <div class="eyebrow">Lớp 10 · ${esc(data.title)} · Set ${setNo}</div>
      <h1><span class="gradient">Set ${setNo}</span></h1>
      <div class="pills">
        <span class="pill">${items.length} questions</span>
        <span class="pill">${esc(schoolSetTopic(setNo))}</span>
        <span class="pill">Immediate feedback</span>
        <span class="pill">First-try accuracy</span>
      </div>
      <button class="primary" onclick="startSchoolQuiz(${setNo})">${LearningFlow.labels.start} →</button>
    </div>`;
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}
function startSchoolQuiz(setNo,forceNew=false){
  const sourceItems=schoolSetItems(setNo);
  if(!sourceItems.length)return;
  if(!forceNew){
    schoolSession=restoreSchoolAttempt(setNo);
    if(schoolSession){
      if(schoolSession.finished){finishSchoolQuiz();return}
      renderSchoolQuestion();return;
    }
  }else{
    LearningCore.clearDraft("school",schoolAttemptId(setNo));
    LearningFlow.reset("school","school/"+schoolAttemptId(setNo));
  }
  const items=schoolPrepareQuizItems(sourceItems);
  schoolSession={
    setNo:Number(setNo),
    ownerId:LearningCore.userId(),startedAt:Date.now(),submissionId:LearningCore.uuid(),remoteSaved:false,finished:false,
    items,
    current:0,
    solved:Array(items.length).fill(false),
    mistakes:Array(items.length).fill(0),
    wrongChoices:Array.from({length:items.length},()=>new Set()),
    drafts:Array(items.length).fill(""),
    lastWrong:Array(items.length).fill(false)
  };
  persistSchoolAttempt();
  renderSchoolQuestion();
}
function renderSchoolQuestion(motion={}){
  if(!schoolSession)return;
  persistSchoolAttempt();
  const s=schoolSession,q=s.items[s.current],solved=s.solved[s.current];
  const progressPct=((s.current+1)/s.items.length*100);
  const context=q.ctx?schoolReviewData()?.contexts?.[q.ctx]:"";
  const feedback=solved
    ? schoolDeepFeedback(q)
    : s.lastWrong[s.current]
      ? `<div class="feedback wrong"><div class="feedback-title">✕ Sai — hãy chọn lại</div></div>`
      : "";

  let answerHTML="";
  if(q.kind==="mcq"){
    answerHTML=`<div class="answers">${
      q.o.map((opt,i)=>{
        const correct=solved&&i===q.a;
        const wrong=s.wrongChoices[s.current].has(i);
        const optionText=q.rich?opt:esc(opt);
        return `<button class="answer ${correct?"correct":wrong?"wrong-choice":""}" onclick="checkSchoolMcq(${i})" ${solved||wrong?"disabled":""}>
          <span class="letter">${"ABCD"[i]}</span><span>${optionText}</span>
        </button>`;
      }).join("")
    }</div>`;
  }else{
    const value=solved?schoolExpected(q):s.drafts[s.current];
    const border=s.lastWrong[s.current]&&!solved?"border-color:rgba(251,113,133,.78);":"";
    answerHTML=`
      <div class="nickname-box" style="max-width:none;margin:0">
        <label for="schoolAnswerInput">Nhập đáp án</label>
        <input id="schoolAnswerInput" autocomplete="off" value="${esc(value)}" ${solved?"disabled":""} style="${border}">
      </div>
      ${solved?"":'<button class="primary" style="margin-top:12px" onclick="checkSchoolInput()">Kiểm tra</button>'}`;
  }

  pageMount.style.display="block";
  pageMount.innerHTML=`
    <div data-school-quiz="1">
      <div class="breadcrumbs">
        <button class="crumb-btn" onclick="location.hash='school'">Home</button><span>›</span>
        <button class="crumb-btn" onclick="location.hash='school/grade-10'">Lớp 10</button><span>›</span>
        <button class="crumb-btn" onclick="location.hash='school/grade-10/midterm-1'">Ôn tập giữa kì 1</button><span>›</span>
        <button class="crumb-btn" onclick="location.hash='school/grade-10/midterm-1/set-${s.setNo}'">Set ${s.setNo}</button>
      </div>
      <div class="quiz-top" style="padding:0 0 20px;border:0">
        <div class="progress-track"><div class="progress" style="width:${progressPct}%"></div></div>
        <div class="counter">${s.current+1} / ${s.items.length}</div>
        ${LearningFlow.markup({started:true,done:s.solved.filter(Boolean).length,total:s.items.length,mode:"mastery"})}
      </div>
      <div class="question-card">
        <div class="kicker"><span class="qnum">CÂU ${s.current+1}</span><span>${esc(q.section)}</span></div>
        ${context?`<div class="deep-box wide" style="margin-bottom:18px"><b>Đoạn văn / ngữ cảnh</b><span style="white-space:normal">${schoolText(context)}</span></div>`:""}
        <h2 class="question">${schoolText(q.q)}</h2>
        ${answerHTML}
        <div id="feedbackMount">${feedback}</div>
        <div class="nav">
          <button class="secondary" onclick="moveSchoolQuestion(-1)" ${s.current===0?"disabled":""}>← ${LearningFlow.labels.previous}</button>
          ${solved
            ? (s.current===s.items.length-1
                ? '<button class="primary" onclick="finishSchoolQuiz()">Xem kết quả ✓</button>'
                : '<button class="primary" onclick="moveSchoolQuestion(1)">Câu tiếp theo →</button>')
            : '<span class="next-lock">Trả lời đúng để tiếp tục →</span>'}
        </div>
      </div>
    </div>`;

  if(q.kind==="input"&&!solved){
    const inp=document.getElementById("schoolAnswerInput");
    inp?.focus();
    inp?.addEventListener("input",()=>{
      if(schoolSession){schoolSession.drafts[schoolSession.current]=inp.value;persistSchoolAttempt()}
    });
    inp?.addEventListener("keydown",e=>{
      if(e.key==="Enter"){
        e.preventDefault();
        e.stopPropagation();
        checkSchoolInput();
      }
    });
  }
  MotionCore.question(pageMount,motion);
  if(!motion.feedback)window.scrollTo({top:0,behavior:"instant"});
}
function checkSchoolMcq(i){
  const s=schoolSession;
  if(!s)return;
  const q=s.items[s.current];
  if(q.kind!=="mcq"||s.solved[s.current])return;
  if(i===q.a){
    s.solved[s.current]=true;
    s.lastWrong[s.current]=false;
  }else{
    s.mistakes[s.current]++;
    s.wrongChoices[s.current].add(i);
    s.lastWrong[s.current]=true;
  }
  renderSchoolQuestion({feedback:true});
  if(s.solved[s.current])document.querySelector(".feedback.correct")?.scrollIntoView({behavior:MotionCore.scrollBehavior(),block:"nearest"});
}
function checkSchoolInput(){
  const s=schoolSession;
  if(!s)return;
  const q=s.items[s.current];
  if(q.kind!=="input"||s.solved[s.current])return;
  const inp=document.getElementById("schoolAnswerInput");
  const value=(inp?.value||"").trim();
  s.drafts[s.current]=value;
  const normalized=normalizeSchoolAnswer(value);
  const ok=(q.answers||[]).some(ans=>normalizeSchoolAnswer(ans)===normalized);
  if(ok){
    s.solved[s.current]=true;
    s.lastWrong[s.current]=false;
  }else{
    s.mistakes[s.current]++;
    s.lastWrong[s.current]=true;
  }
  renderSchoolQuestion({feedback:true});
  if(s.solved[s.current])document.querySelector(".feedback.correct")?.scrollIntoView({behavior:MotionCore.scrollBehavior(),block:"nearest"});
}
function moveSchoolQuestion(step){
  const s=schoolSession;
  if(!s)return;
  if(step>0&&!s.solved[s.current])return;
  const next=s.current+step;
  if(next<0||next>=s.items.length)return;
  s.current=next;
  renderSchoolQuestion({direction:step});
}
function finishSchoolQuiz(){
  const s=schoolSession;
  if(!s||s.solved.some(x=>!x))return;
  s.finished=true;
  persistSchoolAttempt();
  const firstTry=s.mistakes.filter(x=>x===0).length;
  const totalMistakes=s.mistakes.reduce((a,b)=>a+b,0);
  const pct=Math.round(firstTry/s.items.length*100);
  const review=s.items.map((q,i)=>`
    <div class="review-item correct">
      <div class="review-q">${i+1}. ${schoolText(q.q)}</div>
      <div class="review-meta">
        <span class="tag good">Đáp án: ${esc(schoolExpected(q))}</span>
        <span class="tag">${s.mistakes[i]===0?"Đúng ngay lần đầu":`${s.mistakes[i]} lần sai trước khi đúng`}</span>
      </div>
      <div class="explain">${esc(q.note||"")}</div>
    </div>`).join("");

  pageMount.style.display="block";
  pageMount.innerHTML=`
    <div class="breadcrumbs">
      <button class="crumb-btn" onclick="location.hash='school'">Home</button><span>›</span>
      <button class="crumb-btn" onclick="location.hash='school/grade-10'">Lớp 10</button><span>›</span>
      <button class="crumb-btn" onclick="location.hash='school/grade-10/midterm-1'">Ôn tập giữa kì 1</button><span>›</span>
      <span>Set ${s.setNo} Result</span>
    </div>
    <div class="score-wrap">
      <div class="score-ring" style="background:conic-gradient(var(--accent2) ${pct*3.6}deg,rgba(255,255,255,.08) 0deg)">
        <div class="score-inner"><div class="score-big">${pct}%</div><div class="score-label">first-try accuracy</div></div>
      </div>
      <div>
        <div class="eyebrow">Hoàn thành Set ${s.setNo}</div>
        <h2 style="font-size:36px;margin:10px 0 8px">Đã hoàn thành toàn bộ câu hỏi.</h2>
        <div class="stats">
          <div class="stat"><b>${s.items.length}</b><span>Mastered</span></div>
          <div class="stat"><b>${totalMistakes}</b><span>Total mistakes</span></div>
          <div class="stat"><b>${firstTry}</b><span>First-try correct</span></div>
        </div>
        <button class="primary" onclick="startSchoolQuiz(${s.setNo},true)">Làm lại bài</button>
        <button class="secondary" style="margin-left:8px" onclick="location.hash='school/grade-10/midterm-1'">Về Ôn tập giữa kì 1</button>
      </div>
    </div>
    <div style="margin:12px 0">${LearningFlow.markup({started:true,done:s.items.length,total:s.items.length,completed:true,mode:"mastery"})}</div>
    <div id="schoolSaveStatus" role="status" style="margin:12px 0">Kết quả đang được đồng bộ…</div>
    <button class="secondary" type="button" onclick="saveSchoolOutcome()" style="margin-bottom:12px">Thử lưu lại kết quả</button>
    <div class="review"><h3>Answer review</h3><div class="review-list">${review}</div></div>`;
  const status=document.getElementById("schoolSaveStatus");
  if(s.remoteSaved&&status)status.textContent="✓ Đã lưu kết quả vào tài khoản";
  if(!s.remoteSaved)saveSchoolOutcome();
  if(pct>=75)confetti();
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}

window.saveSchoolOutcome=saveSchoolOutcome;
window.getUniversalSchoolPrintData=function(){
 const route=location.hash.replace(/^#/,""),m=route.match(/^school\/grade-10\/midterm-1\/set-(\d+)$/);
 if(!m)return null;
 const setNo=Number(m[1]),data=schoolReviewData();
 if(!data)return null;
 const items=schoolSession?.setNo===setNo?schoolSession.items:schoolSetItems(setNo);
 if(!items?.length)return null;
 const groups=[{label:"Set "+setNo+" · "+schoolSetTopic(setNo),questions:items.map((q,i)=>{
  const options=q.kind==="mcq"&&Array.isArray(q.o)?q.o.map(schoolPlain):[];
  const context=q.ctx?String(data.contexts?.[q.ctx]||""):"";
  return {number:q.sourceNo||i+1,prompt:schoolPlain(q.q),options,context:schoolPlain(context),
   answer:schoolExpected(q),shortAnswer:q.kind==="mcq"?"ABCD"[q.a]:q.answers?.[0]||"",
   detailHtml:schoolDeepFeedback(q)};
 })}];
 return {title:"Lớp 10 · Ôn tập giữa kì 1 · Set "+setNo,groups};
};

document.addEventListener("keydown",e=>{
  if(e.key!=="Enter"||!schoolSession)return;
  if(!document.querySelector("[data-school-quiz='1']"))return;
  const s=schoolSession;
  if(!s.solved[s.current])return;
  e.preventDefault();
  if(s.current===s.items.length-1){
    finishSchoolQuiz();
  }else{
    moveSchoolQuestion(1);
  }
});
