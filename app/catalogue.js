/* Main application: catalogue; classic-script API for existing routes and print integration. */
function portalAccessLabel(area){
  const stored=getStoredAccess(area);
  const expiry=Date.parse(stored?.expiresAt||"");
  return stored?.token&&Number.isFinite(expiry)&&expiry>Date.now()
    ?"Đã lưu mã trên thiết bị":"Cần mã truy cập";
}
function renderPortal(teacherPreview=false){
  clearActiveArea();
  syncLearnerHeader();
  pageMount.style.display="block";
  PortalWorkspace.render(pageMount,{name:learnerDisplayName(),teacherPreview,
    accessLabel:portalAccessLabel,enter:enterArea});
  window.scrollTo({top:0,behavior:"auto"});
}
const STREAK_WEEKS=27;
function vnDateKey(date=new Date()){
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Ho_Chi_Minh",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
  const pick=t=>parts.find(p=>p.type===t)?.value||"";
  return pick("year")+"-"+pick("month")+"-"+pick("day");
}
function utcDateFromKey(key){
  const a=String(key).split("-").map(Number);
  return new Date(Date.UTC(a[0],a[1]-1,a[2]));
}
function dateKeyUTC(date){
  return date.getUTCFullYear()+"-"+String(date.getUTCMonth()+1).padStart(2,"0")+"-"+String(date.getUTCDate()).padStart(2,"0");
}
function addDaysKey(key,days){
  const d=utcDateFromKey(key);
  d.setUTCDate(d.getUTCDate()+days);
  return dateKeyUTC(d);
}
function streakHeatmapStart(todayKey=vnDateKey()){
  const today=utcDateFromKey(todayKey);
  const sundayOffset=today.getUTCDay();
  const currentSunday=new Date(today);
  currentSunday.setUTCDate(today.getUTCDate()-sundayOffset);
  currentSunday.setUTCDate(currentSunday.getUTCDate()-(STREAK_WEEKS-1)*7);
  return dateKeyUTC(currentSunday);
}
function streakLevel(count){
  const n=Number(count)||0;
  if(n<=0)return 0;
  if(n===1)return 1;
  if(n===2)return 2;
  if(n<=4)return 3;
  return 4;
}
function calculateCurrentStreak(activityMap,todayKey=vnDateKey()){
  let cursor=activityMap[todayKey]>0?todayKey:addDaysKey(todayKey,-1);
  if(!(activityMap[cursor]>0))return 0;
  let streak=0;
  while(activityMap[cursor]>0){
    streak++;
    cursor=addDaysKey(cursor,-1);
  }
  return streak;
}
function renderTutoringStreak(rows=[]){
  const heat=document.getElementById("tutoringStreakHeatmap");
  const months=document.getElementById("tutoringStreakMonths");
  const number=document.getElementById("tutoringStreakNumber");
  if(!heat||!months||!number)return;
  const today=vnDateKey();
  const start=streakHeatmapStart(today);
  const map={};
  rows.forEach(r=>{map[String(r.activity_date)]=Number(r.activity_count)||0});
  const cells=[];
  const monthSlots=[];
  let previousMonth="";
  const monthNames=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  for(let week=0;week<STREAK_WEEKS;week++){
    const weekStart=addDaysKey(start,week*7);
    const d=utcDateFromKey(weekStart);
    const month=d.getUTCMonth();
    const monthKey=d.getUTCFullYear()+"-"+month;
    if(monthKey!==previousMonth){
      monthSlots.push('<span style="grid-column:'+(week+1)+'">'+monthNames[month]+'</span>');
      previousMonth=monthKey;
    }
    for(let day=0;day<7;day++){
      const key=addDaysKey(weekStart,day);
      const count=map[key]||0;
      const future=key>today;
      const level=future?0:streakLevel(count);
      const label=future?"":key+" · "+count+" hoạt động";
      cells.push('<span class="streak-cell '+(future?"future":"level-"+level)+'" title="'+esc(label)+'" aria-label="'+esc(label)+'"></span>');
    }
  }
  months.innerHTML=monthSlots.join("");
  heat.innerHTML=cells.join("");
  number.textContent=String(calculateCurrentStreak(map,today));
}
async function loadTutoringStreak(){
  if(!document.getElementById("tutoringStreakCard"))return;
  const session=await ensureLearnerSession();
  if(!session?.user?.id||!session?.access_token)return;
  try{
    const query="?select=activity_date,activity_count&user_id=eq."+encodeURIComponent(session.user.id)+"&order=activity_date.asc";
    const res=await fetch(SUPABASE_URL+"/rest/v1/learner_daily_activity"+query,{headers:{"apikey":SUPABASE_KEY,"Authorization":"Bearer "+session.access_token}});
    if(!res.ok)throw new Error("Streak fetch failed");
    renderTutoringStreak(await res.json());
  }catch(err){
    console.error(err);
    const number=document.getElementById("tutoringStreakNumber");
    if(number)number.textContent="—";
  }
}
// Streak credit is now awarded atomically by a database trigger when an
// eligible result is first inserted. The browser must never increment it.

function renderHome(){
  pageMount.style.display="block";
  TutoringDashboard.render(pageMount,{
    grades:GRADES,units:UNITS,name:learnerDisplayName(),
    paintStreak:renderTutoringStreak,today:vnDateKey,previousDay:key=>addDaysKey(key,-1),
    session:ensureLearnerSession
  });
  window.scrollTo({top:0,behavior:"auto"});
}
function goGrammar(){location.hash="grammar"}

function renderGrammarHome(){
  activeMode="grammar";
  const units=ContentManifest.grammar;
  pageMount.style.display="block";
  const unitsHTML=units.length ? `
    <div class="section-title"><h2>Units</h2><span>${units.length} unit${units.length===1?"":"s"}</span></div>
    <div class="units">
      ${units.map((u,i)=>`
        <button class="unit-card" onclick="goGrammarUnit('${esc(u.slug)}')">
          <div class="unit-top">
            <span class="unit-no">UNIT ${String(i+1).padStart(2,"0")}</span>
            <span class="status live">Exercises available</span>
          </div>
          <h3>${esc(u.title)}</h3>
          <p>${esc(u.subtitle||"Grammar practice")}</p>
          <span class="unit-arrow">→</span>
        </button>`).join("")}
    </div>`
    : `<div class="empty"><b>Coming soon</b>Grammar content will be added here.</div>`;

  pageMount.innerHTML=`
    <div class="breadcrumbs"><button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span><span>Grammar</span></div>
    <div class="unit-hero">
      <div class="eyebrow">Grammar</div>
      <h1>Grammar</h1>
      <p>Chọn chuyên đề.</p>
    </div>
    ${unitsHTML}`;
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}

function goGrammarUnit(slug){
  if(ContentManifest.grammarItem(slug))location.hash="grammar/"+slug;
}

function renderGrammarUnit(slug){
  if(!useGrammarBank(slug)){goGrammar();return}
  pageMount.style.display="block";
  const setNumbers=getUnitSetNumbers();
  pageMount.innerHTML=`
    <div class="breadcrumbs">
      <button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span>
      <button class="crumb-btn" onclick="goGrammar()">Grammar</button><span>›</span>
      <span>${esc(activeBank.title)}</span>
    </div>
    <div class="unit-hero">
      <div class="eyebrow">Grammar · Unit 01</div>
      <h1>${esc(activeBank.title)}</h1>
      <p>10 câu/bộ.</p>
    </div>
    <div class="section-title"><h2>Exercises</h2><span>${setNumbers.length} sets</span></div>
    <div class="exercise-grid">
      ${setNumbers.map(setNo=>`
        <button class="exercise-card" onclick="openGrammarExercise('${esc(slug)}',${setNo})">
          <div class="exercise-icon">${setNo}</div>
          <h3>Practice Set ${setNo}</h3>
          <div class="meta">
            <span class="chip">5 Build the word</span>
            <span class="chip">5 Context choices</span>
            <span class="chip">${esc(getSetLevel(setNo))}</span>
          </div>
        </button>`).join("")}
    </div>`;
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}

function openGrammarExercise(slug,setNo){
  if(ContentManifest.grammarItem(slug))location.hash="grammar/"+slug+"/set-"+setNo;
}

function renderGrammarExercise(slug,setNo){
  if(!useGrammarBank(slug)){goGrammar();return}
  if(!activeLevelConfig[setNo]){goGrammarUnit(slug);return}
  activeSet=Number(setNo);
  activeLevel=activeLevelConfig[activeSet];
  activeSublevelKey="";
  selectSet(activeSet);
  pageMount.style.display="block";
  pageMount.innerHTML=`
    <div class="breadcrumbs">
      <button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span>
      <button class="crumb-btn" onclick="goGrammar()">Grammar</button><span>›</span>
      <button class="crumb-btn" onclick="goGrammarUnit('${esc(slug)}')">${esc(activeBank.title)}</button><span>›</span>
      <span>Set ${activeSet}</span>
    </div>
    <div class="exercise-intro">
      <div class="eyebrow">Grammar · ${esc(activeBank.title)} · Set ${activeSet}</div>
      <h1><span class="gradient">Practice Set ${activeSet}</span></h1>
      <div class="pills">
        <span class="pill">5 Build the word</span>
        <span class="pill">5 Context choices</span>
        <span class="pill">${esc(activeLevel.label)}</span>
        <span class="pill">Immediate feedback</span>
      </div>
      <button class="primary" style="margin-top:16px" onclick="startQuiz(true)">${LearningFlow.labels.start} →</button>
    </div>`;
}

function exitCurrentQuiz(){
  if(activeMode==="grammar"){
    location.hash="grammar/"+activeGrammarSlug;
    return;
  }
  goUnit(activeUnit,activeGrade);
}

function goGrade(id){location.hash="grade-"+id}

function renderGrade(id){
  const grade=GRADES.find(g=>g.id===id);
  if(!grade){location.hash="";return}
  pageMount.style.display="block";
  CourseLibrary.render(pageMount,grade,UNITS.filter(u=>u.grade===id));
  window.scrollTo({top:0,behavior:"auto"});
}
function goUnit(id,grade){
  const g=Number(grade)||activeGrade;
  if(ContentManifest.vocabularyItem(g,id))location.hash=`grade-${g}/unit-${id}`;
}
function renderUnit(grade,id){
  if(!useBank(grade,id)){goGrade(grade);return}
  pageMount.style.display="block";
  const sets=getUnitSetNumbers().map(setNo=>{
    const cfg=activeLevelConfig[setNo];
    const slug="grade-"+grade+"/unit-"+id+"/set-"+setNo+(cfg.contextGuessing?"/context":"");
    const lifecycle=LearningFlow.read("vocabulary",slug);
    const draft=LearningCore.readDraft("quiz",slug);
    return {setNo,title:getSetTitle(setNo),level:getSetLevel(setNo),count:getSetCount(setNo),
      name:cfg.name,context:!!cfg.contextGuessing,pending:!!cfg.pending,
      bankSize:cfg.bankSize||cfg.pool?.length||24,review:!!activeBank.reviewMode,
      completed:!!(activeBank.trackSetCompletion&&isSetCompleted(grade,id,setNo))||lifecycle?.phase==="completed",
      inProgress:!!draft&&lifecycle?.phase==="in_progress",
      route:"grade-"+grade+"/unit-"+id+"/vocabulary-practice-"+setNo};
  });
  UnitWorkspace.render(pageMount,{grade,id,unitLabel:currentUnitLabel(),eyebrow:currentUnitEyebrow(),title:activeBank.title,
    test:!!activeBank.testOnly,review:!!activeBank.reviewMode,semantic:!!activeBank.semanticPrecisionPilot,sets});
  window.scrollTo({top:0,behavior:"auto"});
}

function openExercise(id,setNo,grade){
  const g=Number(grade)||activeGrade;
  if(ContentManifest.vocabularyItem(g,id)) location.hash=`grade-${g}/unit-${id}/vocabulary-practice-${setNo}`;
}
function renderExercise(grade,id,setNo){
  if(!useBank(grade,id)){goGrade(grade);return}
  if(!activeLevelConfig[setNo]){goUnit(id,grade);return}
  activeSet=Number(setNo);
  activeLevel=activeLevelConfig[activeSet];
  activeSublevelKey="";
  const nicknameHTML=`<div class="nickname-box"><label>Học viên</label><div style="padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:rgba(255,255,255,.72);font-weight:850">${esc(learnerDisplayName())}</div></div>`;
  const startHTML=activeLevel.pending
    ? '<div class="empty"><b>Test 1 đang chờ đề</b>Nội dung bài kiểm tra sẽ được bổ sung sau khi giáo viên gửi đề.</div>'
    : `${nicknameHTML}<button class="primary" style="margin-top:16px" onclick="startQuiz(true)">${LearningFlow.labels.start} →</button>`;

  if(activeLevel.contextGuessing){
    pageMount.style.display="block";
    const bankSize=activeLevel.bankSize||activeLevel.pool?.length||24;
    pageMount.innerHTML=`
      <div class="breadcrumbs">
        <button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span>
        <button class="crumb-btn" onclick="goGrade(${activeGrade})">Lớp ${activeGrade}</button><span>›</span>
        <button class="crumb-btn" onclick="goUnit(${activeUnit},${activeGrade})">Unit ${activeUnit}</button><span>›</span><span>Context Guessing</span>
      </div>
      <div class="exercise-intro">
        <div class="eyebrow">Grade ${activeGrade} · Unit ${activeUnit} · Context Guessing</div>
        <h1><span class="gradient">Context Guessing Reading</span></h1>
        ${UnitWorkspace.introMeta("10 từ / Set",bankSize+" từ trong ngân hàng","1 bài đọc")}
        ${nicknameHTML}
        <button class="primary" style="margin-top:18px" onclick="startContextGuessing('mixed')">Start 10-word set →</button>
      </div>`;
    return;
  }
  selectSet(activeSet);
  const count=activeQuestions.length;
  pageMount.style.display="block";
  pageMount.innerHTML=`
    <div class="breadcrumbs">
      <button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span>
      <button class="crumb-btn" onclick="goGrade(${activeGrade})">Lớp ${activeGrade}</button><span>›</span>
      <button class="crumb-btn" onclick="goUnit(${activeUnit},${activeGrade})">${esc(currentUnitLabel())}</button><span>›</span><span>${activeBank?.testOnly?esc(getSetTitle(activeSet)):(activeBank?.reviewMode?"Ôn tập Set "+activeSet:"Vocabulary Practice "+activeSet)}</span>
    </div>
    <div class="exercise-intro">
      <div class="eyebrow">Grade ${activeGrade} · ${esc(currentUnitLabel())} · Set ${activeSet}</div>
      <h1><span class="gradient">${activeBank?.testOnly?esc(getSetTitle(activeSet)):(activeBank?.reviewMode?"Ôn tập · Set "+activeSet:"Vocabulary Practice "+activeSet)}</span></h1>
      ${UnitWorkspace.introMeta(activeLevel.pending?"Chờ đề":count+" câu",activeLevel.label)}
      ${startHTML}
    </div>`;
}
