const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");

const {read}=require("./helpers/main-source.cjs");
const html=read("app/account-access.js");
function section(start,end){
  const a=html.indexOf(start), b=html.indexOf(end,a);
  assert.ok(a>=0&&b>a,"Access gate source section exists");
  return html.slice(a,b);
}
const accessSource=[
  section("const ACCESS_FUNCTION_URL=","/* Teacher preview access"),
  html.slice(html.indexOf("function renderAccessPrompt(")),
  read("app/router.js").split("// One manifest registers")[0]
].join("\n");
function storage(){
  const rows=new Map();
  return {getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,String(v)),removeItem:k=>rows.delete(k)};
}
const future=()=>new Date(Date.now()+86400000).toISOString();
function response(status,data){
  return {status,ok:status>=200&&status<300,json:async()=>data};
}
function fixture(area="school",initial=area){
  const calls=[], rendered=[];
  const input={value:"test-fixture-code",type:"password",focus(){},addEventListener(){}};
  const btn={disabled:false,textContent:""}, err={textContent:""};
  let hash="#"+initial, hashChanges=0, currentInput=input;
  const session={user:{id:"fixture-user"}};
  const ctx={
    SUPABASE_URL:"https://fixture.invalid", SUPABASE_KEY:"fixture-publishable",
    localStorage:storage(),sessionStorage:storage(),
    crypto:{randomUUID:()=>"fixture-device"},
    location:{get hash(){return hash},set hash(value){
      const next=value.startsWith("#")?value:"#"+value;
      if(next!==hash){hashChanges++;hash=next}
    }},
    document:{getElementById:id=>({accessPassInput:currentInput,accessSubmitBtn:btn,accessError:err})[id]},
    window:{},pageMount:{style:{},innerHTML:""},quizShell:{style:{}},resultScreen:{style:{}},
    esc:x=>String(x), syncLearnerHeader(){},
    consumeLearnerAuthCallback(){}, readLearnerSession:()=>session,
    ensureLearnerSession:async()=>session, hasTeacherPreviewAccess:async()=>false,
    MotionCore:{capture(){},beginRoute(){},loading(){},authorize(){},commit(_h,_m,render){render()}},
    LearningCore:{flushPending:async()=>{},renderRoute:r=>{rendered.push(r);return true}},
    renderHome:()=>rendered.push("tutoring"),renderPortal:()=>rendered.push("portal"),
    fetch:async(_url,init)=>{
      const payload=JSON.parse(init.body);calls.push(payload);
      return response(200,{ok:true,token:"fixture-token",expiresAt:future()});
    }
  };
  vm.createContext(ctx);
  vm.runInContext(accessSource,ctx);
  const stored=()=>ctx.getStoredAccess(area);
  const seed=(expiresAt=future())=>ctx.saveStoredAccess(area,{token:"saved-token",expiresAt});
  const reject=(status,data={ok:false,error:"Mã truy cập không đúng."})=>{
    ctx.fetch=async(_url,init)=>{calls.push(JSON.parse(init.body));return response(status,data)};
  };
  return {ctx,input,btn,err,calls,rendered,stored,seed,reject,
    get hashChanges(){return hashChanges},replaceInput(){currentInput={...input}}};
}

for(const area of ["school","tutoring"]){
  test(area+": correct code renders the area even with an unchanged hash",async()=>{
    const f=fixture(area);
    await f.ctx.submitAreaPass(area);
    assert.equal(f.hashChanges,0);
    assert.deepEqual(f.rendered,[area]);
    assert.equal(f.stored().token,"fixture-token");
    assert.equal(f.calls.length,1);
    assert.equal(f.calls[0].action,"login");
    assert.equal(f.btn.disabled,false);
  });
  test(area+": wrong code leaves the area locked",async()=>{
    const f=fixture(area);f.reject(401);
    await f.ctx.submitAreaPass(area);
    assert.equal(f.stored(),null);
    assert.equal(f.rendered.length,0);
    assert.match(f.err.textContent,/không đúng/);
  });
  test(area+": invalid saved token is removed and access is denied",async()=>{
    const f=fixture(area);f.seed();f.reject(401);
    await f.ctx.route();
    assert.equal(f.stored(),null);
    assert.equal(f.rendered.length,0);
    assert.doesNotMatch(f.ctx.pageMount.innerHTML,/Thử lại quyền đã lưu/);
  });
  test(area+": temporary failure preserves grant, denies access, retries without code",async()=>{
    const f=fixture(area);f.seed();
    f.ctx.fetch=async()=>{throw new Error("network unavailable")};
    await f.ctx.route();
    assert.equal(f.stored().token,"saved-token");
    assert.equal(f.rendered.length,0);
    assert.match(f.ctx.pageMount.innerHTML,/Thử lại quyền đã lưu/);
    f.ctx.fetch=async(_url,init)=>{
      assert.equal(JSON.parse(init.body).action,"validate");
      return response(200,{ok:true,expiresAt:future()});
    };
    await f.ctx.enterArea(area);
    assert.deepEqual(f.rendered,[area]);
    assert.equal(f.stored().token,"saved-token");
  });
}
test("empty code is rejected locally",async()=>{
  const f=fixture();f.input.value="";
  await f.ctx.submitAreaPass("school");
  assert.equal(f.calls.length,0);
  assert.match(f.err.textContent,/Vui lòng nhập/);
});
test("rapid repeated submissions send one login request",async()=>{
  const f=fixture();
  let release;
  f.ctx.fetch=async(_url,init)=>{
    f.calls.push(JSON.parse(init.body));
    return new Promise(resolve=>{release=resolve});
  };
  const first=f.ctx.submitAreaPass("school");
  const second=f.ctx.submitAreaPass("school");
  await second;
  assert.equal(f.calls.length,1); assert.equal(f.btn.disabled,true);
  release(response(200,{ok:true,token:"fixture-token",expiresAt:future()}));
  await first;assert.deepEqual(f.rendered,["school"]);
});
test("a stale login response does not redirect a learner who left the page",async()=>{
  const f=fixture();
  let release;
  f.ctx.fetch=()=>new Promise(resolve=>{release=resolve});
  const pending=f.ctx.submitAreaPass("school");
  f.ctx.location.hash="";
  f.replaceInput();
  release(response(200,{ok:true,token:"fixture-token",expiresAt:future()}));
  await pending;
  assert.equal(f.stored(),null);
  assert.equal(f.ctx.location.hash,"#");
  assert.equal(f.rendered.length,0);
});
test("successful submission from a school subroute changes to the canonical area",async()=>{
  const f=fixture("school","school/grade-10");
  await f.ctx.submitAreaPass("school");
  assert.equal(f.ctx.location.hash,"#school");
  assert.equal(f.hashChanges,1);assert.equal(f.stored().token,"fixture-token");
});
test("expired grant is removed locally and never authorizes access",async()=>{
  const f=fixture();f.seed(new Date(Date.now()-1000).toISOString());
  await f.ctx.route();
  assert.equal(f.stored(),null);
  assert.equal(f.calls.length,0);
  assert.equal(f.rendered.length,0);
});
test("server 5xx and malformed successful responses retain the saved grant",async()=>{
  for(const [status,data] of [[503,{error:"Unavailable"}],[200,{}]]){
    const f=fixture();f.seed();f.reject(status,data);
    await f.ctx.route();
    assert.equal(f.stored().token,"saved-token");
    assert.equal(f.rendered.length,0);
    assert.match(f.ctx.pageMount.innerHTML,/Thử lại quyền đã lưu/);
  }
});
test("a deep tutoring route also offers a retry when its grant cannot be verified",async()=>{
  const f=fixture("tutoring","grade-12");f.seed();
  f.ctx.setActiveArea("tutoring");
  f.reject(503,{error:"Unavailable"});
  await f.ctx.route();
  assert.equal(f.stored().token,"saved-token");
  assert.equal(f.rendered.length,0);
  assert.match(f.ctx.pageMount.innerHTML,/Thử lại quyền đã lưu/);
});
