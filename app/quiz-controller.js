/* Main application: quiz controller; classic-script API for existing routes and print integration. */
// Preserve the classic bindings used by the existing UI; the core owns attempt rules.
function attemptState(){
  return {current,answers,solved,mistakes,wrongChoices,skipped,wordformDrafts,startedAt:quizStartedAt};
}
function applyAttemptState(state){
  ({current,answers,solved,mistakes,wrongChoices,skipped,wordformDrafts,startedAt:quizStartedAt}=state);
  scoreSubmitted=false;quizFinished=false;
}
function initQuizState(){
  applyAttemptState(MainQuizState.create(activeQuestions.length));
  readingScrollTop=0;
  readingQuestionScrollTop=0;
  readingContextText="";
}
function quizAttemptIdentity(){
  return activeMode==="grammar"
    ?"grammar/"+activeGrammarSlug+"/set-"+activeSet
    :"grade-"+activeGrade+"/unit-"+activeUnit+"/set-"+activeSet+(activeLevel?.contextGuessing?"/context":"");
}
function saveQuizAttempt(){
  if(!quizStartedAt||quizFinished||!activeQuestions?.length)return;
  LearningCore.writeDraft("quiz",quizAttemptIdentity(),{
    version:activeBank?.version||1,startedAt:quizStartedAt,
    indices:activeQuestionIndices,questions:activeQuestions,
    sourceHashes:activeQuestionIndices.map(i=>LearningCore.fingerprint(activeBank.questions[i])),
    ...MainQuizState.snapshot(attemptState()),sublevel:activeSublevelKey
  });
  LearningFlow.track({category:activeMode==="grammar"?"grammar":"vocabulary",
    slug:quizAttemptIdentity(),ownerId:LearningCore.userId(),started:true,
    startedAt:quizStartedAt,done:solved.filter(Boolean).length,total:activeQuestions.length,
    mode:"mastery"});
}
function restoreQuizAttempt(){
  const d=LearningCore.readDraft("quiz",quizAttemptIdentity());
  const state=MainQuizState.restore(d,activeBank,LearningCore.fingerprint);
  if(!state)return false;
  activeQuestionIndices=d.indices;
  activeQuestions=d.questions;
  activeExplanations=d.indices.map((i,p)=>activeBank?.explanationById?.[d.questions[p]?.id]||activeBank.explanations[i]||{});
  applyAttemptState(state);
  activeSublevelKey=d.sublevel||activeSublevelKey;
  return true;
}
function readNickname(){
  const nickname=String(learnerDisplayName()||learnerUsername()||"").trim().replace(/\s+/g," ");
  if(nickname.length<2){toast("Không đọc được tên học viên từ tài khoản");return false}
  currentNickname=nickname.slice(0,24);
  localStorage.setItem("vocabNickname",currentNickname);
  return true;
}
function showQuizShell(){
  hideAll();
  document.getElementById("exitQuizBtn").textContent=activeMode==="grammar"
    ? "← "+activeBank.title+" · Set "+activeSet
    : (activeLevel?.contextGuessing
      ? "← "+currentUnitLabel()+" · Context Guessing"
      : "← "+currentUnitLabel()+" · Set "+activeSet);
  quizShell.style.display="block";
  renderQuestion({direction:1});
  window.scrollTo({top:0,behavior:"instant"});
}
function startContextGuessing(levelKey,fromRetry=false){
  const cfg=activeLevelConfig[activeSet];
  if(!cfg?.contextGuessing)return;
  if(!fromRetry&&!readNickname())return;
  if(fromRetry&&currentNickname.length<2){goUnit(activeUnit,activeGrade);return}

  activeLevel=cfg;
  activeSublevelKey="mixed";
  if(!fromRetry&&restoreQuizAttempt()){showQuizShell();return}
  if(fromRetry)LearningCore.clearDraft("quiz",quizAttemptIdentity());
  const progress=readContextProgress();
  const combinedPool=[...(cfg.pool||[])];
  const picked=pickContextAdaptive(combinedPool,cfg.sessionSize||10,progress);
  const passage=picked.map(i=>activeBank.questions[i]?.contextSentence||activeBank.questions[i]?.context||"").filter(Boolean).join(" ");

  activeQuestionIndices=picked;
  activeQuestions=activeQuestionIndices.map(i=>{
    const original=activeBank.questions[i]||{};
    const q={...original,context:passage||original.context||"",contextLevelLabel:"Mixed adaptive set"};
    return shuffleQuestionOptions(q);
  });
  activeExplanations=activeQuestions.map((q,pos)=>activeBank?.explanationById?.[q.id]||activeBank.explanations[activeQuestionIndices[pos]]||{});

  initQuizState();
  showQuizShell();
}
function startQuiz(reset=false,forceNew=false){
  if(reset&&activeLevel?.contextGuessing&&activeSublevelKey){
    startContextGuessing(activeSublevelKey,forceNew);
    return;
  }
  if(reset){
    if(activeMode!=="grammar"&&!readNickname())return;
    if(!forceNew&&restoreQuizAttempt()){showQuizShell();return}
    LearningCore.clearDraft("quiz",quizAttemptIdentity());
    LearningFlow.reset(activeMode==="grammar"?"grammar":"vocabulary",quizAttemptIdentity());
    selectSet(activeSet);
    initQuizState();
  }
  showQuizShell();
}

function correctAnswerText(q){
  if(q?.kind==="input")return q.answers?.[0]||q.answer||"";
  return Array.isArray(q?.o)&&Number.isInteger(q?.a)?`${"ABCD"[q.a]}. ${q.o[q.a]}`:"";
}
function normalizeQuizInput(value){return MainQuizState.normalize(value);}
function questionPromptHTML(q){
  const raw=String(q?.q||"");
  let body=esc(raw);
  const target=String(q?.target||"").trim();
  if(target){
    const pos=raw.toLowerCase().indexOf(target.toLowerCase());
    if(pos>=0){
      body=esc(raw.slice(0,pos))+'<u class="vocab-target">'+esc(raw.slice(pos,pos+target.length))+'</u>'+esc(raw.slice(pos+target.length));
    }
  }
  const label=q?.promptType?'<span class="question-mode">'+esc(q.promptType)+'</span>':"";
  return label+body;
}

function readingPassageHTML(q){
  let plain=String(q?.context||"").replace(/\*\*/g,"");
  let html=esc(plain).replace(/\n/g,"<br>");
  const focus=String(q?.focus||"").replace(/\*\*/g,"");
  if(focus){
    const token=esc(focus);
    const pos=html.indexOf(token);
    if(pos>=0)html=html.slice(0,pos)+'<span class="reading-focus">'+token+'</span>'+html.slice(pos+token.length);
  }
  return html;
}
function renderQuestion(motion={}){
  saveQuizAttempt();
  const q=activeQuestions[current],isSolved=solved[current];
  const solvedCount=solved.filter(Boolean).length;
  progress.style.width=((current+1)/activeQuestions.length*100)+"%";
  counter.textContent=`${current+1} / ${activeQuestions.length}`;
  LearningFlow.paint(document.getElementById("quizFlowStatus"),{started:true,
    done:solvedCount,total:activeQuestions.length,mode:"mastery"});
  if(q.context!==readingContextText){
    readingContextText=q.context||"";
    readingScrollTop=0;
    readingQuestionScrollTop=0;
  }
  const feedback=isSolved ? deepFeedback(current) : (wrongChoices[current].size ? wrongFeedback(current) : "");
  const answerBlock=q.kind==="input"
    ? `<div class="wordform-wrap">
        <input class="wordform-input" id="wordformInput" type="text" autocomplete="off" spellcheck="false"
          placeholder="Nhập đáp án" ${isSolved?"disabled":""} value="${isSolved?esc(correctAnswerText(q)):esc(wordformDrafts[current]||"")}">
        <button class="primary" id="wordformSubmit" ${isSolved?"disabled":""}>Kiểm tra</button>
      </div>`
    : `<div class="answers">
        ${q.o.map((opt,i)=>{
          const isCorrect=isSolved&&i===q.a;
          const wasWrong=wrongChoices[current].has(i);
          return `<button class="answer ${isCorrect?"correct":wasWrong?"wrong-choice":""}" data-i="${i}" ${isSolved||wasWrong?"disabled":""}>
            <span class="letter">${"ABCD"[i]}</span><span>${esc(opt)}</span>
          </button>`
        }).join("")}
      </div>`;
  const navBlock=`
      <div class="nav ${q.type==="context_guessing"?"context-nav":""}">
        <button class="secondary" id="prevBtn" ${current===0?"disabled":""}>← ${LearningFlow.labels.previous}</button>
        ${isSolved
          ? (current===activeQuestions.length-1
              ? '<button class="primary" id="finishBtn">Xem kết quả ✓</button>'
              : '<button class="primary" id="nextBtn">Câu tiếp theo →</button>')
          : '<span class="next-lock">Trả lời đúng để tiếp tục →</span>'}
      </div>`;
  const isReading=!!q.context&&(q.type==="reading"||q.type==="context_guessing")&&activeBank?.pilotFixedFormat;
  if(isReading){
    const paneLabel=q.type==="context_guessing"
      ? "CONTEXT GUESSING · "+(q.contextLevelLabel||activeLevel?.label||"")
      : "READING / CLOZE";
    qMount.innerHTML=`
      <div class="question-card reading-card">
        <div class="reading-layout ${q.type==="context_guessing"?"context-reading-layout":""}">
          <section class="reading-pane" id="readingPane">
            <div class="reading-pane-head"><b>Reading passage</b><span>${esc(paneLabel)}</span></div>
            <div class="reading-text">${readingPassageHTML(q)}</div>
          </section>
          <section class="reading-question-pane" id="readingQuestionPane">
            <div class="kicker"><span class="qnum">QUESTION ${String(current+1).padStart(2,"0")}</span><span>${solvedCount} mastered</span></div>
            <h2 class="question">${questionPromptHTML(q)}</h2>
            ${answerBlock}
            ${q.type==="context_guessing"?navBlock:""}
            <div id="feedbackMount">${feedback}</div>
            ${q.type==="context_guessing"?"":navBlock}
          </section>
        </div>
      </div>`;
    const pane=document.getElementById("readingPane");
    if(pane){
      pane.scrollTop=readingScrollTop;
      pane.addEventListener("scroll",()=>{readingScrollTop=pane.scrollTop},{passive:true});
    }
    const questionPane=document.getElementById("readingQuestionPane");
    if(questionPane){
      questionPane.scrollTop=readingQuestionScrollTop;
      questionPane.addEventListener("scroll",()=>{readingQuestionScrollTop=questionPane.scrollTop},{passive:true});
    }
  }else{
    const legacyContext=q.context?`<div class="reading-passage">${esc(q.context).replace(/\n/g,"<br>")}</div>`:"";
    qMount.innerHTML=`
      <div class="question-card">
        <div class="kicker"><span class="qnum">QUESTION ${String(current+1).padStart(2,"0")}</span><span>${solvedCount} mastered</span></div>
        ${legacyContext}
        <h2 class="question">${questionPromptHTML(q)}</h2>
        ${answerBlock}
        <div id="feedbackMount">${feedback}</div>
        ${navBlock}
      </div>`;
  }

  qMount.querySelectorAll(".answer:not(:disabled)").forEach(btn=>btn.onclick=()=>checkAnswer(Number(btn.dataset.i)));
  const input=document.getElementById("wordformInput");
  const submit=document.getElementById("wordformSubmit");
  const skipBtn=document.getElementById("skipWordformBtn");
  if(skipBtn)skipBtn.onclick=skipWordformQuestion;
  if(input&&!isSolved){
    input.addEventListener("input",()=>{wordformDrafts[current]=input.value;saveQuizAttempt()});
    if(submit)submit.onclick=()=>checkInputAnswer(input.value);
    input.addEventListener("keydown",e=>{
      if(e.key!=="Enter")return;
      e.preventDefault();
      e.stopPropagation();
      checkInputAnswer(input.value);
    });
    setTimeout(()=>input.focus(),0);
  }
  const p=document.getElementById("prevBtn"); if(p)p.onclick=()=>move(-1);
  const n=document.getElementById("nextBtn"); if(n)n.onclick=()=>move(1);
  const finish=document.getElementById("finishBtn"); if(finish)finish.onclick=finishLearning;
  MotionCore.question(qMount,motion);
}

function showAnswerFeedback(correct){
  renderQuestion({feedback:true});
  const panel=document.querySelector(correct?".feedback.correct":".feedback.wrong");
  if(panel)panel.scrollIntoView({behavior:MotionCore.scrollBehavior(),block:"nearest"});
}
function checkInputAnswer(value){
  const q=activeQuestions[current];
  if(q?.kind!=="input")return;
  const result=MainQuizState.submit(attemptState(),q,current,value);
  if(result==="ignored")return;
  if(result==="correct"){
    recordVocabProgress(q,mistakes[current]);
    showAnswerFeedback(true);return;
  }
  showAnswerFeedback(false);
  const input=document.getElementById("wordformInput");
  if(input){input.value=value;input.focus();input.select();}
}
function skipWordformQuestion(){
  const q=activeQuestions[current];
  if(!MainQuizState.skip(attemptState(),q,current,activeBank?.pilotFixedFormat))return;
  recordVocabProgress(q,mistakes[current]);showAnswerFeedback(true);
}
function checkAnswer(i){
  const q=activeQuestions[current];
  if(q?.kind==="input")return;
  const result=MainQuizState.submit(attemptState(),q,current,i);
  if(result==="ignored")return;
  if(result==="correct")recordVocabProgress(q,mistakes[current]);
  showAnswerFeedback(result==="correct");
}

function wrongFeedback(index){
  const q=activeQuestions[index];
  const msg=q?.kind==="input"?"✕ Sai — hãy thử lại":"✕ Sai — hãy chọn lại";
  const canSkip=q?.kind==="input"&&activeBank?.pilotFixedFormat&&mistakes[index]>=5;
  const skipButton=canSkip
    ? `<button class="secondary" id="skipWordformBtn" style="margin-top:10px">Bỏ qua — xem đáp án</button>`
    : "";
  return `<div class="feedback wrong"><div class="feedback-title">${msg}</div>${skipButton}</div>`;
}

function deepFeedback(index){
  const q=activeQuestions[index],d=activeExplanations[index]||{};
  // Grammar testing is intentionally excluded from Explanation Standard V1.
  if(activeMode!=="grammar"&&window.ExplanationV1){
    return ExplanationV1.render(ExplanationV1.vocab(q,d));
  }
  if(d.mode==="semantic_precision"){
    const step1=(d.step1||[]).map(p=>`<p>${esc(p)}</p>`).join("");
    const comparisons=(d.options||[]).map(opt=>`
      <div class="semantic-option ${opt.label==="ABCD"[q.a]?"correct-analysis":""}">
        <div class="semantic-option-head"><span>${esc(opt.label)}</span><b>${esc(opt.word)}</b><em>${esc(opt.meaning)}</em></div>
        <p>${esc(opt.analysis)}</p>
      </div>`).join("");
    const examples=(d.examples||[]).map(ex=>`
      <div class="semantic-example">
        <div class="semantic-example-title"><span>${esc(ex.label)}</span><b>${esc(ex.word)}</b></div>
        <p class="example-en">${esc(ex.en)}</p>
        <p class="example-vi">→ ${esc(ex.vi)}</p>
      </div>`).join("");
    const remember=d.remember?`<div class="semantic-remember"><b>Điểm cần nhớ</b><span>${esc(d.remember)}</span></div>`:"";
    return `<div class="feedback correct semantic-feedback">
      <div class="feedback-title">✓ Đúng — ${esc(correctAnswerText(q))}</div>
      <section class="semantic-step">
        <div class="semantic-step-label"><span>1</span><div><b>Dịch nghĩa + giải thích ngữ cảnh</b><small>Meaning · context · collocation · why this answer</small></div></div>
        <div class="semantic-prose">${step1}</div>
      </section>
      <section class="semantic-step">
        <div class="semantic-step-label"><span>2</span><div><b>So sánh A, B, C, D</b><small>Nuance · collocation · phạm vi nghĩa</small></div></div>
        <div class="semantic-options-grid">${comparisons}</div>
      </section>
      <section class="semantic-step">
        <div class="semantic-step-label"><span>3</span><div><b>Ví dụ thực tế cho từng đáp án</b><small>Đúng 1 ví dụ cho mỗi A–D</small></div></div>
        <div class="semantic-examples-grid">${examples}</div>
      </section>
      ${remember}
    </div>`;
  }
  if(d.mode==="context_guessing"){
    const usage=d.usage?`<div class="deep-box"><b>Cách dùng</b><span>${esc(d.usage)}</span></div>`:"";
    const nuance=d.inferenceNuance?`<div class="deep-box"><b>Sắc thái</b><span>${esc(d.inferenceNuance)}</span></div>`:"";
    return `<div class="feedback correct standard-feedback">
      <div class="feedback-title">✓ Đúng — ${esc(correctAnswerText(q))}</div>
      <div class="deep-grid">
        <div class="deep-box"><b>Nghĩa suy ra</b><span>${esc(d.meaning)}</span></div>
        <div class="deep-box"><b>Clue trong bài</b><span>${esc(d.why)}</span></div>
        ${nuance}
        ${usage}
        <div class="deep-box wide"><b>Phân biệt từ gần nghĩa</b><span>${esc(d.contrast)}</span></div>
      </div>
    </div>`;
  }
  if(activeBank?.explanationFormatV2){
    const translationBox=d.translation
      ? `<div class="deep-box wide"><b>Dịch câu</b><span>${esc(d.translation)}</span></div>`
      : "";
    const usageBox=d.usage
      ? `<div class="deep-box wide"><b>Collocation</b><span>${esc(d.usage)}</span></div>`
      : "";
    const contrastTitle=q?.kind==="mcq"?"Phân biệt với 3 đáp án còn lại":"Phân biệt";
    return `<div class="feedback correct standard-feedback">
      <div class="feedback-title">${skipped[index]?"↷ Đã bỏ qua — đáp án: ":"✓ Đúng — "}${esc(correctAnswerText(q))}</div>
      <div class="deep-grid">
        <div class="deep-box wide"><b>Nghĩa & sắc thái</b><span>${esc(d.meaning)}</span></div>
        ${translationBox}
        ${usageBox}
        <div class="deep-box wide"><b>${contrastTitle}</b><span>${esc(d.contrast||"")}</span></div>
      </div>
    </div>`;
  }

  const familyRow=d.family
    ? `<div class="word-family-row"><b>Word family</b><span>${esc(d.family)}</span></div>`
    : "";
  const translationRow=d.translation
    ? `<div class="sentence-translation"><strong>Dịch câu</strong> ${esc(d.translation)}</div>`
    : "";
  const usageBox=(d.usage||d.family)
    ? `<div class="deep-box"><b>Cách dùng / collocation</b><span>${esc(d.usage||"")}</span>${familyRow}</div>`
    : "";
  return `<div class="feedback correct standard-feedback">
    <div class="feedback-title">${skipped[index]?"↷ Đã bỏ qua — đáp án: ":"✓ Đúng — "}${esc(correctAnswerText(q))}</div>
    <div class="deep-grid">
      <div class="deep-box"><b>Nghĩa & sắc thái</b><span>${esc(d.meaning)}</span>${translationRow}</div>
      <div class="deep-box"><b>Vì sao đúng trong câu</b><span>${esc(d.why)}</span></div>
      ${usageBox}
      <div class="deep-box wide"><b>Phân biệt từ dễ nhầm</b><span>${esc(d.contrast)}</span></div>
    </div>
  </div>`;
}
function move(step){
  const n=MainQuizState.nextIndex(attemptState(),step);
  if(n===current)return;
  current=n;renderQuestion({direction:step});window.scrollTo({top:0,behavior:"instant"});
}

async function submitLearningScore(firstTry,totalMistakes,totalQuestions,submissionId){
  if(activeMode==="grammar")return;
  if(scoreSubmitted||!currentNickname||!quizStartedAt)return;
  scoreSubmitted=true;
  const duration=Math.max(1,Math.round((Date.now()-quizStartedAt)/1000));
  try{
    const session=await ensureLearnerSession();
    if(!session?.user?.id||!session?.access_token)throw new Error("Learner session unavailable");
    const payload={user_id:session.user.id,nickname:currentNickname,grade:activeGrade,unit_no:activeUnit,set_no:activeSet,difficulty:activeLevel.name,practice_submission_id:submissionId,first_try_correct:firstTry,total_questions:totalQuestions,mistakes:totalMistakes,duration_seconds:Math.min(duration,7200)};
    const res=await fetch(SUPABASE_URL+"/rest/v1/scores?on_conflict=practice_submission_id",{method:"POST",keepalive:true,headers:{"apikey":SUPABASE_KEY,"Authorization":"Bearer "+session.access_token,"Content-Type":"application/json","Prefer":"resolution=ignore-duplicates,return=minimal"},body:JSON.stringify(payload)});
    if(!res.ok)throw new Error("Score submit failed");
    toast("Đã ghi nhận bài hoàn thành vào tài khoản");
  }catch(err){
    scoreSubmitted=false;
    console.error(err);
    toast("Chưa ghi nhận được lượt học — kết quả trên máy vẫn giữ nguyên");
  }
}

function finishLearning(){
  if(quizFinished)return;
  const {mastered,totalMistakes,firstTry,pct,complete}=MainQuizState.summarize(attemptState());
  if(!complete)return;
  quizFinished=true;
  LearningCore.clearDraft("quiz",quizAttemptIdentity());
  if(activeMode!=="grammar"&&activeBank?.trackSetCompletion)markSetCompleted(activeGrade,activeUnit,activeSet);
  hideAll();resultScreen.style.display="block";
  const resultCrumbs=resultScreen.querySelector(".breadcrumbs");
  const backUnitBtn=document.getElementById("backUnitBtn");
  if(activeMode==="grammar"){
    if(resultCrumbs) resultCrumbs.innerHTML=`<button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span><button class="crumb-btn" onclick="goGrammar()">Grammar</button><span>›</span><button class="crumb-btn" onclick="goGrammarUnit('${esc(activeGrammarSlug)}')">${esc(activeBank.title)}</button><span>›</span><span>Set ${activeSet} Result</span>`;
    if(backUnitBtn){
      backUnitBtn.textContent="Back to "+activeBank.title;
      backUnitBtn.onclick=()=>goGrammarUnit(activeGrammarSlug);
    }
  }else{
    if(resultCrumbs) resultCrumbs.innerHTML=`<button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span><button class="crumb-btn" onclick="goGrade(${activeGrade})">Lớp ${activeGrade}</button><span>›</span><button class="crumb-btn" onclick="goUnit(${activeUnit},${activeGrade})">${esc(currentUnitLabel())}</button><span>›</span><span>Set ${activeSet} Result</span>`;
    if(backUnitBtn){
      backUnitBtn.textContent=activeBank?.reviewMode?"Back to Ôn lại cơ bản":"Back to "+currentUnitLabel();
      backUnitBtn.onclick=()=>goUnit(activeUnit,activeGrade);
    }
  }
  LearningFlow.track({category:activeMode==="grammar"?"grammar":"vocabulary",
    slug:quizAttemptIdentity(),ownerId:LearningCore.userId(),started:true,
    startedAt:quizStartedAt,done:mastered,total:activeQuestions.length,completed:true,mode:"mastery"});
  LearningFlow.paint(document.getElementById("quizResultFlowStatus"),{
    started:true,done:mastered,total:activeQuestions.length,completed:true,mode:"mastery"});
  document.getElementById("scoreBig").textContent=pct+"%";
  document.getElementById("scoreFraction").textContent="first-try accuracy";
  document.getElementById("correctStat").textContent=mastered;
  document.getElementById("wrongStat").textContent=totalMistakes;
  document.getElementById("answeredStat").textContent=firstTry;
  document.getElementById("scoreRing").style.background=`conic-gradient(var(--accent) ${pct*3.6}deg,rgba(190,24,93,.10) 0deg)`;
  document.getElementById("resultTitle").textContent=totalMistakes===0?"Excellent — all first try.":totalMistakes<=8?"Strong vocabulary control.":"Review the tricky contrasts below.";
  buildReview();
  const completedSubmissionId=LearningCore.uuid();
  if(activeMode!=="grammar")submitLearningScore(firstTry,totalMistakes,activeQuestions.length,completedSubmissionId);
  LearningCore.submitPractice({
    category:activeMode==="grammar"?"grammar":"vocabulary",slug:quizAttemptIdentity(),
    correct:firstTry,total:activeQuestions.length,
    duration:Math.max(0,Math.round((Date.now()-quizStartedAt)/1000)),
    submissionId:completedSubmissionId,details:{mistakes:totalMistakes,firstTryAccuracy:pct}
  }).catch(err=>{console.error("Unified result save failed",err);toast("Chưa đồng bộ được kết quả bổ sung")});
  MotionCore.result(resultScreen,pct);
  if(pct===100&&!MotionCore.reduced())confetti();
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}

function buildReview(){
  const list=document.getElementById("reviewList");
  list.innerHTML=activeQuestions.map((q,i)=>{
    const d=activeExplanations[i];
    const right=esc(correctAnswerText(q));
    const attemptLabel=skipped[i]
      ? `Skipped after ${mistakes[i]} mistakes`
      : (mistakes[i]===0?"Correct on first try":`${mistakes[i]} mistake${mistakes[i]>1?"s":""} before correct`);
    const reviewExplain=d?.mode==="semantic_precision"
      ? `<div class="explain"><b>Tóm tắt:</b> ${esc(d.step1?.[0]||"")}<br><br><b>Điểm cần nhớ:</b> ${esc(d.remember||"")}</div>`
      : `<div class="explain"><b>Nghĩa:</b> ${esc(d.meaning)}<br><br><b>Phân biệt:</b> ${esc(d.contrast)}</div>`;
    return `<div class="review-item correct">
      <div class="review-q">${i+1}. ${esc(q.q)}</div>
      <div class="review-meta"><span class="tag good">Correct: ${right}</span><span class="tag">${attemptLabel}</span></div>
      ${reviewExplain}
    </div>`;
  }).join("");
}
