const {chromium}=require("playwright");
const assert=require("node:assert/strict");

(async()=>{
  const browser=await chromium.launch({
    headless:true,
    ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})
  });
  const base="http://127.0.0.1:4173/";
  try{
    for(const area of ["school","tutoring"]){
      const ctx=await browser.newContext();
      try{
        const page=await ctx.newPage(), errors=[], calls=[];
        page.on("pageerror",e=>errors.push(e.message));
        let unavailable=false;
        // Intercept every Supabase request; never submit a real code or account.
        await page.route("https://ouicitkpfukterkilqzu.supabase.co/**",async route=>{
          const req=route.request();
          const headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"POST,GET,OPTIONS"};
          if(req.method()==="OPTIONS")return route.fulfill({status:204,headers,body:""});
          const json=(status,data)=>route.fulfill({status,headers,contentType:"application/json",body:JSON.stringify(data)});
          if(req.url().includes("/functions/v1/access-gate")){
            const payload=req.postDataJSON();calls.push(payload);
            if(unavailable)return json(503,{error:"Temporary service failure"});
            if(payload.action==="login"){
              if(payload.passcode!=="browser-fixture")return json(401,{ok:false,error:"Mã truy cập không đúng."});
              return json(200,{ok:true,token:"mock-"+payload.area,area:payload.area,expiresAt:new Date(Date.now()+86400000).toISOString()});
            }
            if(payload.action==="validate")return json(200,{ok:true,area:payload.area,expiresAt:new Date(Date.now()+86400000).toISOString()});
          }
          return json(200,req.url().includes("/rest/v1/")?[]:{ok:true});
        });
        await page.addInitScript(()=>{
          localStorage.setItem("hoctienganh_learner_auth_v1",JSON.stringify({
            access_token:"fixture-jwt",refresh_token:"fixture",expires_at_ms:Date.now()+3600000,
            user:{id:"00000000-0000-4000-8000-000000000042",user_metadata:{username:"fixture",display_name:"Fixture Learner"}}
          }));
        });
        await page.goto(base+"#"+area,{waitUntil:"domcontentloaded"});
        const input=page.locator("#accessPassInput"), submit=page.locator("#accessSubmitBtn");
        const home=page.locator(area==="school"?".portal-areas .unit-card":".td-grade-grid");
        await input.waitFor({timeout:20000});
        // Wrong code must not navigate or authorize.
        await input.fill("wrong-fixture");
        await submit.click();
        await page.locator("#accessError").filter({hasText:"Mã truy cập không đúng."}).waitFor();
        assert.equal(new URL(page.url()).hash,"#"+area);
        assert.equal(await home.count(),0);
        // Correct code must enter immediately from the same hash.
        await input.fill("browser-fixture");
        await input.press("Enter");
        await home.first().waitFor({timeout:15000});
        assert.equal(new URL(page.url()).hash,"#"+area);
        assert.equal(await input.count(),0);
        assert.equal(calls.filter(c=>c.action==="login").length,2);
        const stored=await page.evaluate(a=>localStorage.getItem("hoctienganh_access_"+a),area);
        assert.equal(JSON.parse(stored).token,"mock-"+area);
        // Force fresh validation, then simulate an unavailable server.
        unavailable=true;
        await page.evaluate(a=>sessionStorage.removeItem("hoctienganh_valid_"+a),area);
        await page.reload({waitUntil:"domcontentloaded"});
        await page.getByRole("button",{name:"Thử lại quyền đã lưu"}).waitFor({timeout:15000});
        assert.equal(await home.count(),0);
        assert.equal(await page.evaluate(a=>localStorage.getItem("hoctienganh_access_"+a),area),stored);
        // Retry existing token, without typing the access code again.
        unavailable=false;
        await page.getByRole("button",{name:"Thử lại quyền đã lưu"}).click();
        await home.first().waitFor({timeout:15000});
        assert.equal(calls.filter(c=>c.action==="login").length,2);
        assert.deepEqual(errors,[],"No browser runtime errors");
        console.log(area+": WRONG CODE / CORRECT CODE / SAVED ACCESS RETRY OK");
      }finally{await ctx.close()}
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
