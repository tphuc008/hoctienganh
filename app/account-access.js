/* Main application: account access; classic-script API for existing routes and print integration. */
const SUPABASE_URL="https://ouicitkpfukterkilqzu.supabase.co";
const SUPABASE_KEY="sb_publishable_JI7CbbcaNM_3NJOr81qODg_yemK8QJ2";

window.SUPABASE_URL=SUPABASE_URL;
window.SUPABASE_KEY=SUPABASE_KEY;
const LEARNER_AUTH_KEY="hoctienganh_learner_auth_v1";

function normalizeLearnerUsername(value){
  return String(value||"").trim().toLowerCase();
}
function readLearnerSession(){
  try{
    const data=JSON.parse(localStorage.getItem(LEARNER_AUTH_KEY)||"null");
    return data&&data.access_token?data:null;
  }catch(_){return null}
}
function saveLearnerSession(data){
  const old=readLearnerSession()||{};
  const expiresAt=data.expires_at
    ? Number(data.expires_at)*1000
    : Date.now()+Math.max(60,Number(data.expires_in)||3600)*1000;
  const session={
    access_token:data.access_token||old.access_token||"",
    refresh_token:data.refresh_token||old.refresh_token||"",
    token_type:data.token_type||old.token_type||"bearer",
    expires_at_ms:expiresAt,
    user:data.user||old.user||null
  };
  localStorage.setItem(LEARNER_AUTH_KEY,JSON.stringify(session));
  const meta=session.user?.user_metadata||{};
  const learnerName=String(meta.display_name||meta.username||"").trim();
  if(learnerName){
    currentNickname=learnerName.slice(0,24);
    localStorage.setItem("vocabNickname",currentNickname);
  }
  return session;
}
function clearLearnerSession(){
  localStorage.removeItem(LEARNER_AUTH_KEY);
}
function learnerMeta(){
  const s=readLearnerSession();
  return s?.user?.user_metadata||{};
}
function learnerDisplayName(){
  const m=learnerMeta();
  return String(m.display_name||m.username||"Học viên");
}
function learnerUsername(){
  const m=learnerMeta();
  return String(m.username||"");
}
function syncLearnerHeader(){
  const session=readLearnerSession();
  const menu=document.getElementById("learnerAccountMenu");
  const name=document.getElementById("learnerHeaderUser");
  const avatar=document.getElementById("learnerAvatar");
  const forget=document.getElementById("forgetCurrentAreaBtn");
  if(menu){menu.style.display=session?"block":"none";menu.open=false;}
  if(name)name.textContent=learnerDisplayName();
  if(avatar)avatar.textContent=learnerDisplayName().trim().charAt(0).toUpperCase()||"H";
  if(forget)forget.hidden=!session||!getActiveArea();
}
async function learnerAuthRequest(path,init={}){
  const headers={
    "apikey":SUPABASE_KEY,
    "Content-Type":"application/json",
    ...((init.headers)||{})
  };
  const res=await fetch(SUPABASE_URL+path,{...init,headers});
  const raw=await res.text();
  let data=null;
  if(raw){try{data=JSON.parse(raw)}catch(_){data={message:raw}}}
  if(!res.ok){
    const err=new Error(data?.msg||data?.message||data?.error_description||data?.error||"Authentication failed");
    err.status=res.status;
    throw err;
  }
  return data||{};
}
async function hydrateLearnerUser(session){
  if(!session?.access_token)return null;
  if(session.user)return session;
  try{
    const user=await learnerAuthRequest("/auth/v1/user",{
      method:"GET",
      headers:{"Authorization":"Bearer "+session.access_token}
    });
    return saveLearnerSession({...session,user});
  }catch(_){
    return null;
  }
}
async function refreshLearnerSession(session){
  if(!session?.refresh_token)return null;
  try{
    const data=await learnerAuthRequest("/auth/v1/token?grant_type=refresh_token",{
      method:"POST",
      body:JSON.stringify({refresh_token:session.refresh_token})
    });
    return saveLearnerSession(data);
  }catch(_){
    clearLearnerSession();
    return null;
  }
}
async function ensureLearnerSession(){
  let session=readLearnerSession();
  if(!session)return null;
  if(!session.expires_at_ms||session.expires_at_ms<Date.now()+60000){
    session=await refreshLearnerSession(session);
    if(!session)return null;
  }
  if(!session.user){
    session=await hydrateLearnerUser(session);
    if(!session){clearLearnerSession();return null}
  }
  return session;
}
function consumeLearnerAuthCallback(){
  const raw=location.hash.replace(/^#/,"");
  if(!raw.includes("access_token="))return false;
  const p=new URLSearchParams(raw);
  const accessToken=p.get("access_token");
  const refreshToken=p.get("refresh_token");
  if(!accessToken)return false;
  saveLearnerSession({
    access_token:accessToken,
    refresh_token:refreshToken||"",
    token_type:p.get("token_type")||"bearer",
    expires_in:Number(p.get("expires_in"))||3600
  });
  history.replaceState(null,"",location.pathname+location.search);
  return true;
}
function authErrorMessage(error){
  const m=String(error?.message||"");
  if(/invalid login credentials/i.test(m))return "Tài khoản hoặc mật khẩu không đúng.";
  if(/user already registered/i.test(m))return "Tài khoản này đã được sử dụng.";
  if(/database error saving new user/i.test(m))return "Tài khoản này đã được sử dụng.";
  if(/password/i.test(m)&&/least/i.test(m))return "Mật khẩu chưa đủ mạnh hoặc quá ngắn.";
  return m||"Không thể xử lý tài khoản lúc này.";
}
function renderAccountGate(mode="login",message="",success=false){
  clearActiveArea();
  syncLearnerHeader();
  pageMount.style.display="block";
  const signup=mode==="signup";
  pageMount.innerHTML=`
    <div class="account-shell">
      <div class="account-card">
        <h1><span class="gradient">${signup?"Tạo tài khoản học viên":"Đăng nhập để bắt đầu"}</span></h1>
        <div class="auth-tabs">
          <button class="auth-tab ${signup?"":"active"}" type="button" onclick="renderAccountGate('login')">Đăng nhập</button>
          <button class="auth-tab ${signup?"active":""}" type="button" onclick="renderAccountGate('signup')">Tạo tài khoản</button>
        </div>
        ${signup?`
          <div class="auth-fields">
            <div class="auth-field"><label for="signupDisplayName">Tên học viên</label><input id="signupDisplayName" maxlength="40" autocomplete="name" placeholder="Ví dụ: Nguyễn Minh Anh"></div>
            <div class="auth-field"><label for="signupUsername">Tài khoản</label><input id="signupUsername" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Ví dụ: minhanh12"></div>
            <div class="auth-field"><label for="signupPassword">Mật khẩu</label><input id="signupPassword" type="password" minlength="6" maxlength="72" autocomplete="new-password" placeholder="Tối thiểu 6 ký tự · chỉ chữ cũng được"></div>
            <div class="auth-help">3–24 ký tự: a–z, 0–9, dấu chấm, _ hoặc -.</div>
          </div>
          <div class="auth-message ${success?"success":""}" id="authMessage">${esc(message)}</div>
          <button class="primary" id="authSubmitBtn" type="button" style="width:100%;margin-top:8px" onclick="submitLearnerSignup()">Tạo tài khoản →</button>
        `:`
          <div class="auth-fields">
            <div class="auth-field"><label for="loginUsername">Tài khoản</label><input id="loginUsername" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Ví dụ: minhanh12"></div>
            <div class="auth-field"><label for="loginPassword">Mật khẩu</label><input id="loginPassword" type="password" autocomplete="current-password" placeholder="Mật khẩu"></div>
          </div>
          <div class="auth-message ${success?"success":""}" id="authMessage">${esc(message)}</div>
          <button class="primary" id="authSubmitBtn" type="button" style="width:100%;margin-top:8px" onclick="submitLearnerLogin()">Đăng nhập →</button>
        `}
      </div>
    </div>`;
  const ids=signup?["signupDisplayName","signupUsername","signupPassword"]:["loginUsername","loginPassword"];
  ids.forEach(id=>document.getElementById(id)?.addEventListener("keydown",e=>{
    if(e.key!=="Enter")return;
    e.preventDefault();
    signup?submitLearnerSignup():submitLearnerLogin();
  }));
  setTimeout(()=>document.getElementById(signup?"signupDisplayName":"loginUsername")?.focus(),0);
}
async function submitLearnerLogin(){
  const username=normalizeLearnerUsername(document.getElementById("loginUsername")?.value);
  const password=String(document.getElementById("loginPassword")?.value||"");
  const msg=document.getElementById("authMessage");
  const btn=document.getElementById("authSubmitBtn");
  if(!username||!password){if(msg)msg.textContent="Nhập đầy đủ tài khoản và mật khẩu.";return}
  if(btn){btn.disabled=true;btn.textContent="Đang đăng nhập…"}
  if(msg){msg.textContent="";msg.classList.remove("success")}
  try{
    const email=username+"@learners.hoctienganh.local";
    const data=await learnerAuthRequest("/auth/v1/token?grant_type=password",{
      method:"POST",
      body:JSON.stringify({email,password})
    });
    saveLearnerSession(data);
    clearActiveArea();
    history.replaceState(null,"",location.pathname+location.search);
    await route();
  }catch(e){
    if(msg)msg.textContent=authErrorMessage(e);
  }finally{
    if(btn){btn.disabled=false;btn.textContent="Đăng nhập →"}
  }
}
async function submitLearnerSignup(){
  const displayName=String(document.getElementById("signupDisplayName")?.value||"").trim().replace(/\s+/g," ");
  const username=normalizeLearnerUsername(document.getElementById("signupUsername")?.value);
  const password=String(document.getElementById("signupPassword")?.value||"");
  const msg=document.getElementById("authMessage");
  const btn=document.getElementById("authSubmitBtn");
  if(displayName.length<2){if(msg)msg.textContent="Nhập tên học viên ít nhất 2 ký tự.";return}
  if(!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(username)){if(msg)msg.textContent="Tài khoản chưa đúng định dạng.";return}
  if(password.length<6){if(msg)msg.textContent="Mật khẩu phải có ít nhất 6 ký tự. Chỉ dùng chữ cũng được.";return}
  if(btn){btn.disabled=true;btn.textContent="Đang tạo tài khoản…"}
  if(msg){msg.textContent="";msg.classList.remove("success")}
  try{
    const signupRes=await fetch(SUPABASE_URL+"/functions/v1/learner-signup",{
      method:"POST",
      headers:{"apikey":SUPABASE_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({username,displayName,password})
    });
    const signupData=await signupRes.json().catch(()=>({}));
    if(!signupRes.ok||!signupData?.ok)throw new Error(signupData?.error||"Không thể tạo tài khoản lúc này.");

    const email=username+"@learners.hoctienganh.local";
    const data=await learnerAuthRequest("/auth/v1/token?grant_type=password",{
      method:"POST",
      body:JSON.stringify({email,password})
    });
    saveLearnerSession(data);
    clearActiveArea();
    history.replaceState(null,"",location.pathname+location.search);
    await route();
  }catch(e){
    if(msg)msg.textContent=authErrorMessage(e);
  }finally{
    if(btn){btn.disabled=false;btn.textContent="Tạo tài khoản →"}
  }
}
async function logoutLearner(){
  const session=readLearnerSession();
  if(session?.access_token){
    try{
      await learnerAuthRequest("/auth/v1/logout",{
        method:"POST",
        headers:{"Authorization":"Bearer "+session.access_token},
        body:"{}"
      });
    }catch(_){}
  }
  clearLearnerSession();
  clearActiveArea();
  clearStoredAccess("school");
  clearStoredAccess("tutoring");
  localStorage.removeItem("vocabNickname");
  currentNickname="";
  history.replaceState(null,"",location.pathname+location.search);
  renderAccountGate("login","Đã đăng xuất.",true);
}


const ACCESS_FUNCTION_URL=SUPABASE_URL+"/functions/v1/access-gate";
const ACCESS_DEVICE_KEY="hoctienganh_device_id";
const ACCESS_ACTIVE_KEY="hoctienganh_active_area";
const ACCESS_HISTORY_KEY="hoctienganh_access_history";
const accessValidationErrors=Object.create(null);
function getDeviceId(){
  let id=localStorage.getItem(ACCESS_DEVICE_KEY);
  if(!id){
    id=(crypto.randomUUID?crypto.randomUUID():("dev-"+Date.now()+"-"+Math.random().toString(36).slice(2)));
    localStorage.setItem(ACCESS_DEVICE_KEY,id);
  }
  return id;
}
function accessStorageKey(area){return "hoctienganh_access_"+area}
function getStoredAccess(area){
  try{return JSON.parse(localStorage.getItem(accessStorageKey(area))||"null")}catch(_){return null}
}
function saveStoredAccess(area,data){
  localStorage.setItem(accessStorageKey(area),JSON.stringify({
    token:data.token,
    area,
    expiresAt:data.expiresAt,
    verifiedAt:new Date().toISOString()
  }));
}
function clearStoredAccess(area){
  localStorage.removeItem(accessStorageKey(area));
  sessionStorage.removeItem("hoctienganh_valid_"+area);
}
function recordLocalAccess(area){
  let history=[];
  try{history=JSON.parse(localStorage.getItem(ACCESS_HISTORY_KEY)||"[]")}catch(_){}
  history.unshift({area,loggedInAt:new Date().toISOString()});
  localStorage.setItem(ACCESS_HISTORY_KEY,JSON.stringify(history.slice(0,30)));
}
function lastLocalAccess(area){
  try{
    const history=JSON.parse(localStorage.getItem(ACCESS_HISTORY_KEY)||"[]");
    return history.find(x=>x.area===area)?.loggedInAt||"";
  }catch(_){return ""}
}
function accessAreaLabel(area){return area==="school"?"School":"Tutoring"}
async function accessRequest(payload){
  const res=await fetch(ACCESS_FUNCTION_URL,{
    method:"POST",
    headers:{"Content-Type":"application/json","apikey":SUPABASE_KEY},
    body:JSON.stringify(payload)
  });
  let data={};
  try{data=await res.json()}catch(_){}
  if(!res.ok){
    const error=new Error(data.error||"Không thể xác minh quyền truy cập.");
    error.status=res.status;
    throw error;
  }
  return data;
}
function cachedAccessValid(area,token){
  try{
    const row=JSON.parse(sessionStorage.getItem("hoctienganh_valid_"+area)||"null");
    return !!(row&&row.token===token&&row.until>Date.now());
  }catch(_){return false}
}
function cacheAccessValid(area,token){
  sessionStorage.setItem("hoctienganh_valid_"+area,JSON.stringify({token,until:Date.now()+30*60*1000}));
}
async function validateStoredAccess(area){
  delete accessValidationErrors[area];
  const stored=getStoredAccess(area);
  if(!stored?.token)return false;
  if(stored.expiresAt&&Date.parse(stored.expiresAt)<=Date.now()){
    clearStoredAccess(area);
    return false;
  }
  if(cachedAccessValid(area,stored.token))return true;
  try{
    const data=await accessRequest({action:"validate",area,token:stored.token,deviceId:getDeviceId()});
    if(data?.ok===true){cacheAccessValid(area,stored.token);return true}
    if(data?.ok===false){clearStoredAccess(area);return false}
    throw new Error("Phản hồi xác minh không hợp lệ.");
  }catch(error){
    // Only an explicit rejection invalidates a saved grant. Temporary failures
    // must not erase it, but must not authorize the protected area either.
    if(error?.status===401){clearStoredAccess(area);return false}
    accessValidationErrors[area]="Chưa thể xác minh quyền truy cập. Quyền đã lưu vẫn được giữ; vui lòng thử lại.";
    return false;
  }
}
function setActiveArea(area){
  localStorage.setItem(ACCESS_ACTIVE_KEY,area);
  syncLearnerHeader();
}
function getActiveArea(){
  const area=localStorage.getItem(ACCESS_ACTIVE_KEY);
  return area==="school"||area==="tutoring"?area:"";
}
function clearActiveArea(){
  localStorage.removeItem(ACCESS_ACTIVE_KEY);
  syncLearnerHeader();
}
/* Teacher preview access is verified through an authenticated, RLS-protected table.
 * Never authorize from editable user_metadata, localStorage, or a URL flag.
 * Pages in this public static repository are placeholders, not private lesson data.
 */
async function hasTeacherPreviewAccess(session){
  const userId=String(session?.user?.id||"");
  if(!session?.access_token||!userId)return false;
  try{
    const query="?select=user_id&user_id=eq."+encodeURIComponent(userId)+"&limit=1";
    const response=await fetch(SUPABASE_URL+"/rest/v1/lesson_teacher_roles"+query,{
      method:"GET",
      headers:{"apikey":SUPABASE_KEY,"Authorization":"Bearer "+session.access_token},
      cache:"no-store"
    });
    if(!response.ok)return false;
    const rows=await response.json();
    return Array.isArray(rows)&&rows.some(row=>row.user_id===userId);
  }catch(_){return false}
}
function renderAccessPrompt(area,message=""){
  const title=area==="school"?"Học trên trường":"Học thêm";
  pageMount.style.display="block";
  pageMount.innerHTML=`
    <div class="breadcrumbs"><button class="crumb-btn" onclick="goAreaHome()">Home</button><span>›</span><span>${title}</span></div>
    <div class="exercise-intro" style="max-width:620px;margin:28px auto">
      <div class="eyebrow">${accessAreaLabel(area)} access</div>
      <h1><span class="gradient">Nhập mã truy cập</span></h1>
      <p style="color:var(--muted);margin:8px 0 18px">Nhập một lần · ghi nhớ 1 năm trên thiết bị này.</p>
      <div class="nickname-box">
        <label for="accessPassInput">Mã truy cập</label>
        <div style="display:flex;gap:8px;align-items:center">
          <input id="accessPassInput" type="password" autocomplete="off" placeholder="Nhập mã" style="flex:1">
          <button type="button" class="secondary" id="accessToggleBtn" style="white-space:nowrap;padding:10px 14px" onclick="toggleAccessPassword()">Hiện</button>
        </div>
      </div>
      <div id="accessError" style="min-height:24px;margin-top:10px;color:#ef4444">${esc(message)}</div>
      <button class="primary" id="accessSubmitBtn" style="margin-top:6px" onclick="submitAreaPass('${area}')">Xác nhận →</button>
      ${message&&getStoredAccess(area)?.token?'<button class="secondary" style="margin:6px 0 0 8px" onclick="enterArea(\''+area+'\')">Thử lại quyền đã lưu</button>':""}
      <button class="secondary" style="margin:6px 0 0 8px" onclick="location.hash=''">Quay lại</button>
    </div>`;
  const input=document.getElementById("accessPassInput");
  input?.focus();
  input?.addEventListener("keydown",e=>{if(e.key==="Enter")submitAreaPass(area)});
}
function toggleAccessPassword(){
  const input=document.getElementById("accessPassInput");
  const btn=document.getElementById("accessToggleBtn");
  if(!input||!btn)return;
  const show=input.type==="password";
  input.type=show?"text":"password";
  btn.textContent=show?"Ẩn":"Hiện";
  input.focus();
}
async function enterArea(area){
  if(area!=="school"&&area!=="tutoring")return;
  // The router remains authoritative for access; avoid a second loading screen.
  if(location.hash==="#"+area)await route();else location.hash=area;
}
async function submitAreaPass(area){
  const input=document.getElementById("accessPassInput");
  const btn=document.getElementById("accessSubmitBtn");
  const err=document.getElementById("accessError");
  if(!input||!btn||btn.disabled||!["school","tutoring"].includes(area))return;
  const initialHash=location.hash;
  const passcode=input.value||"";
  if(!passcode){if(err)err.textContent="Vui lòng nhập mã truy cập.";return}
  btn.disabled=true;btn.textContent="Đang xác minh…";
  if(err)err.textContent="";
  try{
    const data=await accessRequest({action:"login",area,passcode,deviceId:getDeviceId()});
    if(!data?.ok||!data?.token)throw new Error("Không thể tạo quyền truy cập.");
    // Ignore a stale response if the learner left while verification was pending.
    if(location.hash!==initialHash||document.getElementById("accessPassInput")!==input)return;
    saveStoredAccess(area,data);
    recordLocalAccess(area);
    cacheAccessValid(area,data.token);
    delete accessValidationErrors[area];
    setActiveArea(area);
    // Assigning the same hash does not dispatch hashchange. enterArea reruns
    // the authorized router explicitly for that case.
    await enterArea(area);
  }catch(e){
    if(err)err.textContent=e?.message||"Mã truy cập không đúng.";
    if(input){input.value="";input.focus()}
  }finally{
    if(btn){btn.disabled=false;btn.textContent="Xác nhận →"}
  }
}
async function ensureActiveAccess(){
  const area=getActiveArea();
  if(!area)return "";
  if(await validateStoredAccess(area)){setActiveArea(area);return area}
  clearActiveArea();
  return "";
}
function goAreaHome(){
  const area=getActiveArea();
  location.hash=area||"";
}
async function forgetAreaAccess(area){
  const stored=getStoredAccess(area);
  if(stored?.token){
    try{await accessRequest({action:"logout",area,token:stored.token,deviceId:getDeviceId()})}catch(_){}
  }
  clearStoredAccess(area);
  if(getActiveArea()===area)clearActiveArea();
  location.hash="";
}
