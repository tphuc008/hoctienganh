const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs");
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox"]});
 const base=process.env.EXERCISE_BASE||"http://127.0.0.1:4173/";
 try{
  const context=await browser.newContext({viewport:{width:1365,height:850},acceptDownloads:true});
  const page=await context.newPage(),errors=[],requests=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>{
   const url=route.request().url();
   if(url.startsWith(base))return route.continue();
   if(url==="https://www.youtube.com/iframe_api")return route.fulfill({contentType:"application/javascript",body:"window.YT={Player:function(id){this.seekTo=(t)=>window.__seek=t;this.playVideo=()=>{};this.destroy=()=>{};}};window.onYouTubeIframeAPIReady?.();"});
   if(url.includes("supabase.co/")){requests.push(url);return route.fulfill({status:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:url.includes("/rest/v1/")?"[]":"{}"})}
   if(url.includes("youtube-nocookie.com/embed/"))return route.fulfill({contentType:"text/html",body:"<body style='background:#13243d;color:white'>Video fixture</body>"});
   return route.abort();
  });
  // Standalone portal must never write Supabase.
  await page.goto(base+"tutor/",{waitUntil:"domcontentloaded"});await page.locator(".skill").first().waitFor();
  assert.deepEqual(await page.locator(".skill h2").allTextContents(),["Listening","Grammar"]);
  assert.equal(await page.locator(".skill").count(),2);
  await page.locator(".skill[href=\"#grammar\"]").click();
  await page.locator(".exercise").first().waitFor();
  const grammarTitles=await page.locator(".exercise h3").allTextContents();
  for(const title of ["Question Forms – Grammar Review","Reflexive pronouns · Bài mẫu"])assert.ok(grammarTitles.includes(title));
  for(const id of ["daily-life-vocabulary-sample","weekend-reading-sample","daily-routines-speaking-sample","weekend-writing-sample"]){
   await page.goto(base+"tutor/?exercise="+id,{waitUntil:"domcontentloaded"});await page.locator(".empty-state[role=alert]").waitFor();assert.match(await page.locator(".empty-state").innerText(),/Không tìm thấy bài tập/);
  }
  await page.evaluate(()=>localStorage.setItem("eph:standalone:social-media:c1KFqXL0I0Q:v1",JSON.stringify({answers:{"1":"C","10":"bored","18":"F"},active:0})));
  await page.goto(base+"tutor/listening/social-media/",{waitUntil:"domcontentloaded"});await page.locator(".ex-question").first().waitFor();
  assert.equal(await page.locator(".ex-map button").count(),20);assert.equal(await page.locator('input[data-answer="1"][value="c"]').isChecked(),true);
  assert.match(await page.locator("[data-progress]").innerText(),/3 \/ 20/);
  await page.locator('[data-section="1"]').click();
  assert.equal(await page.locator('input[data-answer="10"]').inputValue(),"bored");
  await page.locator('input[data-answer="11"]').fill("educational");
  await page.locator('[data-section="2"]').click();
  assert.equal(await page.locator('input[data-answer="18"][value="false"]').isChecked(),true);
  await page.locator('input[data-answer="19"][value="true"]').check();
  await page.locator('[data-sheet]').first().click();assert.equal(await page.locator('.ex-sheet button').count(),20);
  const dl=page.waitForEvent("download");await page.locator("[data-download]").click();assert.match((await dl).suggestedFilename(),/social-media-answers/);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator(".ex-map button").first().waitFor();assert.match(await page.locator("[data-progress]").innerText(),/5 \/ 20/);
  assert.equal(requests.length,0,"Tutor must not contact production database");
  await page.screenshot({path:process.env.EXERCISE_SCREENSHOTS?process.env.EXERCISE_SCREENSHOTS+"/listening.png":"/tmp/exercise-listening.png"});
  await page.goto(base+"tutor/?exercise=reflexive-pronouns-sample",{waitUntil:"domcontentloaded"});await page.locator('[data-answer="q1"]').first().waitFor();
  await page.locator('[data-answer="q1"][value="c"]').check();await page.locator('[data-check="q1"]').click();assert.match(await page.locator(".ex-result").innerText(),/Correct/);
  assert.equal(await page.locator('[data-answer="q1"][value="a"]').isDisabled(),true);
  await page.locator("[data-next]").click();await page.locator('[data-answer="q2"]').fill("themselves");await page.locator('[data-check="q2"]').click();
  await page.locator("[data-next]").click();await page.locator('[data-answer="q3"][value="a"]').check();await page.locator("[data-submit]").click();
  assert.match(await page.locator("[data-footer]").innerText(),/3 \/ 3 correct/);
  // The new Question Forms exercise covers both multiple choice and sentence transformation.
  await page.goto(base+"tutor/?exercise=empower-b1-unit1a-question-forms",{waitUntil:"domcontentloaded"});
  await page.locator('[data-answer="q1"][value="b"]').check();
  await page.locator('[data-check="q1"]').click();await page.locator('.ev1[data-explanation-v1="1"]').waitFor();assert.equal(await page.locator(".ev1-step").count(),3);
  const grammar=require("../tutor/content/grammar/empower-b1-unit1a-question-forms.json");
  const questions=grammar.sections.flatMap(s=>s.questions);
  assert.equal(await page.locator(".ex-map button").count(),18);
  for(let i=1;i<questions.length;i++){
   const q=questions[i];await page.locator('.ex-map [data-jump="'+i+'"]').click();
   if(q.type==="mcq-single")await page.locator('input[data-answer="'+q.id+'"][value="'+q.answer+'"]').check();
   else await page.locator('input[data-answer="'+q.id+'"]').fill(q.answer[0].replace(/\?$/,""));
  }
  await page.locator("[data-submit]").click();assert.match(await page.locator("[data-footer]").innerText(),/18 \/ 18 correct/);
  assert.equal(await page.locator(".ev1").count(),0);await page.locator("[data-reveal]").click();assert.equal(await page.locator(".ev1-step").count(),3);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator(".ex-map button").first().waitFor();
  assert.match(await page.locator("[data-footer]").innerText(),/18 \/ 18 correct/);
  await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.screenshot({path:process.env.EXERCISE_SCREENSHOTS?process.env.EXERCISE_SCREENSHOTS+"/grammar-mobile.png":"/tmp/exercise-grammar-mobile.png",fullPage:true});
  assert.equal(requests.length,0);
  console.log("TUTOR: Listening and Grammar catalogue; removed routes, legacy draft, answer sheet, checking, submission, review and mobile PASS");
  // Authenticated legacy main-site journeys. Mock every service call and no production credentials.
  await page.setViewportSize({width:1365,height:850});
  await page.addInitScript(()=>{
   localStorage.setItem("hoctienganh_learner_auth_v1",JSON.stringify({access_token:"fixture",refresh_token:"fixture",expires_at_ms:Date.now()+3600000,user:{id:"00000000-0000-4000-8000-000000000042",user_metadata:{username:"audit",display_name:"Audit"}}}));
   for(const area of ["school","tutoring"]){const token="mock-"+area;localStorage.setItem("hoctienganh_access_"+area,JSON.stringify({token,area,expiresAt:new Date(Date.now()+3600000).toISOString()}));sessionStorage.setItem("hoctienganh_valid_"+area,JSON.stringify({token,until:Date.now()+3600000}))}
   localStorage.setItem("hoctienganh_active_area","tutoring")
  });
  for(const cfg of [
   {route:"listening/entertainment/change-your-life-one-tiny-step-at-a-time",panel:"#listeningQuestionPanel",prefix:"ent",submit:"#submitListeningBtn1",answer:"#showAnswersBtn1",score:"#listeningScore1",key:"entertainment/75d_29QWELk",reset:"resetEntertainmentListening"},
   {route:"listening/news/former-openai-employee-ai-might-really-kill-us-all",panel:"#newsListeningQuestionPanel",prefix:"news",submit:"#newsSubmit1",answer:"#newsShowAnswers1",score:"#newsScore1",key:"news/79l9u2T-1lo",reset:"resetNewsListening"}
  ]){
   await page.goto(base+"#"+cfg.route,{waitUntil:"domcontentloaded"});
   await page.locator(cfg.panel).waitFor({timeout:15000});
   const choice=page.locator(cfg.panel+' input[type="radio"]').first();await choice.check();
   assert.ok(await page.evaluate(k=>LearningCore.readDraft("listening",k)?.[1]?.answers,cfg.key));
   await page.locator(cfg.submit).click();assert.match(await page.locator(cfg.score).innerText(),/correct/);
   assert.equal(await page.locator(cfg.panel+" .listening-answer.show").count(),0);
   await page.locator(cfg.answer).click();assert.ok(await page.locator(cfg.panel+" .listening-answer.show").count()>0);
   await page.reload({waitUntil:"domcontentloaded"});await page.locator(cfg.panel).waitFor();await page.locator(cfg.answer).waitFor();
   assert.ok(await page.locator(cfg.submit).isDisabled());await page.evaluate(reset=>window[reset](1),cfg.reset);assert.equal(await page.locator(cfg.submit).isDisabled(),false);
   console.log("MAIN LISTENING: "+cfg.route+" draft, grading, review, reload, reset PASS");
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
