const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch({headless:true});
 const uid="00000000-0000-4000-8000-000000002121";
 const context=await browser.newContext({viewport:{width:1280,height:850}});
 const page=await context.newPage(),errors=[];
 let teacher=true;
 page.on("pageerror",err=>errors.push(err.message));
 try{
  await page.route("https://ouicitkpfukterkilqzu.supabase.co/**",async route=>{
   const url=route.request().url();
   if(url.includes("/rest/v1/lesson_teacher_roles")){
     return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(teacher?[{user_id:uid}]:[])});
   }
   return route.fulfill({status:200,contentType:"application/json",body:url.includes("/rest/v1/")?"[]":"{}"});
  });
  await page.addInitScript(userId=>{
   localStorage.setItem("hoctienganh_learner_auth_v1",JSON.stringify({
    access_token:"fake-topic21-jwt",refresh_token:"fake",expires_at_ms:Date.now()+3600000,
    user:{id:userId,user_metadata:{username:"teacherpilot",display_name:"Teacher Pilot"}}
   }));
  },uid);
  const base="http://127.0.0.1:4173/";
  await page.goto(base+"#teacher/grammar",{waitUntil:"domcontentloaded"});
  await page.locator('.g-lib-card:has([data-open-topic="21"])').waitFor({timeout:20000});
  assert.match(await page.locator('.g-lib-card:has([data-open-topic="21"])').innerText(),/CHUYÊN ĐỀ 21/i);
  await page.locator('[data-open-topic="21"]').click();
  await page.locator(".g21-main").waitFor({timeout:20000});
  assert.match(await page.locator(".g21-main").innerText(),/Cơ chế đảo trợ động từ/);
  const desktopLayout=await page.evaluate(()=>{
    const main=document.querySelector(".g21-main").getBoundingClientRect();
    const rail=document.querySelector(".g21-reader-rail").getBoundingClientRect();
    const paragraph=document.querySelector(".g21-v1-meaning p"),reading=paragraph.getBoundingClientRect();
    return {mainWidth:main.width,railWidth:rail.width,railRight:rail.right,mainLeft:main.left,
      readingWidth:reading.width,readingLeft:reading.left,readingRight:reading.right,mainRight:main.right,
      fontSize:parseFloat(getComputedStyle(paragraph).fontSize),overflow:document.documentElement.scrollWidth>innerWidth+3};
  });
  assert.ok(desktopLayout.mainWidth>=desktopLayout.railWidth*2,"Desktop reader should be wider than the outline");
  assert.ok(desktopLayout.mainLeft>=desktopLayout.railRight,"Lesson outline should sit left of the reader");
  assert.ok(desktopLayout.readingWidth>0&&desktopLayout.readingLeft>=desktopLayout.mainLeft&&desktopLayout.readingRight<=desktopLayout.mainRight&&desktopLayout.fontSize>=13&&!desktopLayout.overflow,"Reading text must fit the reader at a legible size");

  const data=await page.evaluate(()=>window.GrammarTopic21Data);
  const [q1,q2]=data.sections[0].checks;
  const answer=async(q,kind,index)=>page.locator('[data-g21="answer"][data-kind="'+kind+'"][data-id="'+q.id+'"][data-index="'+index+'"]').click();
  const discover=async q=>{
    await page.locator('[data-g21="detect"][data-id="'+q.id+'"][data-index="'+q.discovery.correct+'"]').click();
    await page.locator('[data-g21="discovery-next"][data-id="'+q.id+'"]').click();
  };
  const wrong=q=>q.options.findIndex((_,i)=>i!==q.correct);
  assert.equal(await page.locator(".g21-main .g21-question").count(),1);
  await discover(q1);
  await answer(q1,"guided",wrong(q1));
  assert.match(await page.locator("#g21-"+q1.id+" .g21-feedback").innerText(),/Chưa đúng/);
  await answer(q1,"guided",q1.correct);
  assert.match(await page.locator("#g21-"+q1.id+" .g21-feedback").innerText(),/Chính xác/);
  await page.locator('[data-g21="guided-next"]').click();
  await discover(q2);
  await answer(q2,"guided",q2.correct);
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator(".g21-main").waitFor({timeout:20000});
  assert.equal(await page.locator(".g21-progress-track .g21-progress-label strong").innerText(),"1/"+data.sections.length);
  console.log("TOPIC 21 GUIDED LEARN + RESUME: OK");
  await page.locator('[data-g21="tab"][data-tab="practice"]').click();
  assert.equal(await page.locator(".g21-main .g21-feedback").count(),0);
  async function answerWholeStage(kind,wrongFirst=false){
    const items=data[kind];
    for(let p=0;p<items.length;p++){
      const q=items[p];
      await answer(q,kind,wrongFirst&&p===0?wrong(q):q.correct);
      const feedback=page.locator("#g21-"+q.id+" .g21-feedback");
      assert.equal(await feedback.count(),kind==="practice"?1:0,"Practice gives immediate feedback; Mastery waits for submission");
      if(p<items.length-1)await page.locator('[data-g21="page"][data-kind="'+kind+'"][data-page="'+(p+1)+'"]').click();
    }
  }
  assert.equal(await page.locator(".g21-assessment .g21-question").count(),1);
  await answerWholeStage("practice",true);
  await page.locator('[data-g21="submit"][data-kind="practice"]').click();
  assert.equal(await page.locator(".g21-score").innerText(),(data.practice.length-1)+"/"+data.practice.length);
  assert.equal(await page.locator(".g21-assessment > .g21-question .g21-feedback").count(),1);
  await page.locator('.g21-tabs [data-g21="tab"][data-tab="clinic"]').click();
  const detective=data.detectives.find(d=>d.skill===data.practice[0].skill);
  assert.ok(detective);
  const repair=page.locator('.g21-repair[data-g21-skill="'+detective.skill+'"]');
  await repair.locator("summary").click();
  assert.equal(await repair.locator(".g21-broken p").innerText(),detective.wrongSentence);
  await repair.locator('[data-g21="detective-answer"][data-index="'+detective.correct+'"]').click();
  assert.match(await repair.locator(".g21-feedback").innerText(),/sửa đúng/);
  console.log("TOPIC 21 SINGLE-QUESTION PRACTICE + ERROR DETECTIVE: OK");
  await page.locator('.g21-tabs [data-g21="tab"][data-tab="mastery"]').click();
  assert.equal(await page.locator(".g21-main .g21-question").count(),1);
  await answerWholeStage("mastery");
  await page.locator('[data-g21="submit"][data-kind="mastery"]').click();
  assert.match(await page.locator(".g21-main").innerText(),/Đạt chuẩn · Sang phần ôn tập/);
  await page.locator('.g21-tabs [data-g21="tab"][data-tab="review"]').click();
  assert.match(await page.locator(".g21-main").innerText(),/REVIEW · 2 SETS/);
  assert.equal(await page.locator(".g21-review-set-card").count(),2);
  console.log("TOPIC 21 MASTERY + REVIEW: OK");
  await page.locator('.g21-tabs [data-g21="tab"][data-tab="learn"]').click();
  await page.setViewportSize({width:1600,height:900});
  const wide=await page.evaluate(()=>{
    const layout=document.querySelector(".g21-layout"),rail=document.querySelector(".g21-reader-rail"),main=document.querySelector(".g21-main");
    return {layout:layout.getBoundingClientRect().width,rail:rail.getBoundingClientRect().width,main:main.getBoundingClientRect().width,
      gap:parseFloat(getComputedStyle(layout).columnGap),overflow:document.documentElement.scrollWidth>innerWidth+3};
  });
  // Interface Standard caps the whole reader at 980px. At wide breakpoints,
  // the outline and gap grow, so the reader may be slightly narrower.
  assert.ok(wide.layout>=900&&wide.layout<=982&&wide.main>=600&&wide.main>=wide.rail*2
    &&Math.abs(wide.layout-wide.rail-wide.gap-wide.main)<3&&!wide.overflow,
    "Wide desktop should fill the bounded two-column reader: "+JSON.stringify(wide));
  console.log("TOPIC 21 WIDE DESKTOP WORKSPACE: OK");
  await page.setViewportSize({width:390,height:844});
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator(".g21-main").waitFor({timeout:20000});
  assert.equal(await page.locator(".g21-layout").evaluate(el=>getComputedStyle(el).display),"block",
    "Mobile should use a single-column layout");

  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+3),"Topic 21 must not overflow mobile viewport");
  teacher=false;
  await page.goto(base+"#teacher/grammar/topic-21",{waitUntil:"domcontentloaded"});
  await page.reload({waitUntil:"domcontentloaded"});
  await page.getByText("Không có quyền truy cập",{exact:true}).waitFor({timeout:20000});
  assert.equal(await page.locator(".g21-main").count(),0);
  assert.deepEqual(errors,[],"No uncaught page errors");
  console.log("TOPIC 21 TEACHER ROLE CHECK: OK");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
