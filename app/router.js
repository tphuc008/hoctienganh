/* Main application: router; classic-script API for existing routes and print integration. */
function hideAll(){
  pageMount.style.display="none";
  quizShell.style.display="none";
  resultScreen.style.display="none";
}

async function route(){
  consumeLearnerAuthCallback();
  const hash=location.hash.replace(/^#/,"");
  MotionCore.capture(pageMount,readLearnerSession()?.user?.id);
  if(typeof destroyEntertainmentPlayer==="function")destroyEntertainmentPlayer();
  if(typeof destroyNewsPlayer==="function")destroyNewsPlayer();
  hideAll();
  if(typeof window.destroyMISReading==="function")window.destroyMISReading();
  if(typeof window.destroyRobotsReading==="function")window.destroyRobotsReading();
  if(typeof window.destroySmartReading==="function")window.destroySmartReading();

  MotionCore.beginRoute(hash,pageMount);
  const learnerSession=await ensureLearnerSession();
  if(location.hash.replace(/^#/,"")!==hash)return;
  if(!learnerSession){
    clearActiveArea();
    renderAccountGate("login");
    return;
  }
  syncLearnerHeader();
  LearningCore.flushPending().catch(e=>console.warn("Pending score sync failed",e));
  if(!hash){const teacher=await hasTeacherPreviewAccess(learnerSession);if(location.hash.replace(/^#/,"")!==hash)return;MotionCore.authorize(hash,learnerSession.user?.id);MotionCore.commit(hash,pageMount,()=>renderPortal(teacher));return}
  if(hash==="history"){LearningCore.renderRoute(hash);return}

  if(hash.startsWith("teacher/")){
    if(hash!=="teacher/grammar"&&!/^teacher\/grammar\/topic-(?:1|2|3|4|5|6|7|8|9|10|11|19|21|22)$/.test(hash)&&!/^teacher\/hsg-tinh(?:\/[a-z0-9-]+){0,3}$/.test(hash)){
      location.hash="";
      return;
    }
    const teacherAllowed=await hasTeacherPreviewAccess(learnerSession);
    if(location.hash.replace(/^#/,"")!==hash)return;
    if(!teacherAllowed){
      clearActiveArea();
      pageMount.style.display="block";
      pageMount.innerHTML='<div class="breadcrumbs"><button class="crumb-btn" type="button" onclick="location.hash=\'\'">Home</button></div><div class="empty"><b>Không có quyền truy cập</b>Khu vực thử nghiệm này chỉ dành cho giáo viên.</div>';
      return;
    }
    if(hash==="teacher/grammar"){
      await renderTeacherGrammarLibrary(hash);
    }else if(hash==="teacher/grammar/topic-21"){
      await renderTeacherGrammar21(hash,learnerSession);
    }else if(/^teacher\/grammar\/topic-(?:1|2|3|4|5|6|7|8|9|10|11|19|22)$/.test(hash)){
      await renderTeacherGrammarNew(hash,learnerSession);
    }else{
      await renderTeacherHSG(hash);
    }
    return;
  }

  if(hash==="school"){
    MotionCore.loading(hash,pageMount);
    const allowed=await validateStoredAccess("school");
    if(location.hash.replace(/^#/,"")!==hash)return;
    if(allowed){
      setActiveArea("school");
      if(!LearningCore.renderRoute("school")){
        pageMount.style.display="block";
        pageMount.innerHTML='<div class="empty"><b>Không mở được Học trên trường</b>Vui lòng tải lại trang.</div>';
      }
    }else{
      clearActiveArea();
      renderAccessPrompt("school",accessValidationErrors.school||"");
    }
    return;
  }

  if(hash==="tutoring"){
    const allowed=await validateStoredAccess("tutoring");
    if(location.hash.replace(/^#/,"")!==hash)return;
    if(allowed){
      setActiveArea("tutoring");
      MotionCore.authorize(hash,learnerSession.user?.id);
      MotionCore.commit(hash,pageMount,renderHome);
    }else{
      clearActiveArea();
      renderAccessPrompt("tutoring",accessValidationErrors.tutoring||"");
    }
    return;
  }

  if(hash.startsWith("school/")){
    MotionCore.loading(hash,pageMount);
    const allowed=await validateStoredAccess("school");
    if(location.hash.replace(/^#/,"")!==hash)return;
    if(!allowed){
      clearActiveArea();
      renderAccessPrompt("school",accessValidationErrors.school||"");
      return;
    }
    setActiveArea("school");

    if(LearningCore.renderRoute(hash))return;
    location.hash="school";
    return;
  }

  const requestedArea=getActiveArea();
  const area=await ensureActiveAccess();
  if(location.hash.replace(/^#/,"")!==hash)return;
  if(!area){
    if(requestedArea&&accessValidationErrors[requestedArea]){
      renderAccessPrompt(requestedArea,accessValidationErrors[requestedArea]);
      return;
    }
    const teacher=await hasTeacherPreviewAccess(learnerSession);if(location.hash.replace(/^#/,"")!==hash)return;MotionCore.commit(hash,pageMount,()=>renderPortal(teacher));return
  }
  if(area!=="tutoring"){location.hash="school";return}
  MotionCore.authorize(hash,learnerSession.user?.id);

  if(LearningCore.renderRoute(hash))return;
  const dynamic=ContentManifest.matchSetRoute(hash);
  if(dynamic){renderManifestItem(dynamic);return}

  goAreaHome();
}

// One manifest registers every published page; no duplicated route declarations.
function renderManifestItem(item){
  if(item.kind==="grade"){MotionCore.commit(item.route,pageMount,()=>renderGrade(item.grade));return}
  if(item.kind==="handler"){
    const handler=window[item.handler];
    if(typeof handler==="function"){MotionCore.commit(item.route,pageMount,()=>handler(...(item.args||[])));return}
    const requested=item.route;
    MotionCore.loading(requested,pageMount);
    ContentManifest.ensureHandler(item).then(fn=>{
      if(location.hash.slice(1)===requested)MotionCore.commit(requested,pageMount,()=>fn(...(item.args||[])));
    }).catch(err=>{
      if(location.hash.slice(1)!==requested)return;
      console.error("Content Manifest renderer load failed",err);
      pageMount.innerHTML='<div class="empty"><b>Không tải được bài học</b>'+esc(err.message||String(err))+'</div>';
    });
    return;
  }
  if(item.kind==="vocabulary-unit"||item.kind==="vocabulary-set"||
     item.kind==="grammar-unit"||item.kind==="grammar-set"){
    const requested=item.route;
    const isGrammar=item.kind.startsWith("grammar");
    const key=item.grade+"-"+item.unit;
    if((isGrammar&&!window.GRAMMAR_BANKS?.[item.slug])||(!isGrammar&&!BANKS[key])){
      MotionCore.loading(requested,pageMount);
    }
    ContentManifest.ensureBank(item).then(bank=>{
      if(location.hash.slice(1)!==requested)return;
      if(!isGrammar&&!BANKS[key]){
        // Keep source banks untouched so lazy cross-unit review imports are order-independent.
        const prepared={...bank,explanations:[...bank.explanations]};
        prepareManifestBank(prepared);
        BANKS[key]=prepared;
      }
      MotionCore.commit(requested,pageMount,()=>{
        if(item.kind==="vocabulary-unit")renderUnit(item.grade,item.unit);
        else if(item.kind==="vocabulary-set")renderExercise(item.grade,item.unit,item.setNo);
        else if(item.kind==="grammar-unit")renderGrammarUnit(item.slug);
        else renderGrammarExercise(item.slug,item.setNo);
      });
    }).catch(err=>{
      if(location.hash.slice(1)!==requested)return;
      console.error("Content Manifest loading error",err);
      pageMount.style.display="block";
      pageMount.innerHTML='<div class="empty"><b>Không tải được bài học</b>'+esc(err.message||String(err))+'</div>';
    });
    return;
  }
  throw new Error("Unsupported page in Content Manifest: "+item.id);
}
