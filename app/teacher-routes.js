/* Main application: teacher routes; classic-script API for existing routes and print integration. */
/* Lazily load the teacher-only Topic 21 preview after Supabase teacher-role validation.
 * Source files are public on GitHub Pages; keep unpublished/secret content on the server.
 */
let grammar21AssetsPromise=null;
function loadGrammar21Asset(tag,url){
  return new Promise((resolve,reject)=>{
    const node=document.createElement(tag);
    if(tag==="link"){node.rel="stylesheet";node.href=url}
    else{node.src=url;node.async=false}
    node.onload=()=>resolve();
    node.onerror=()=>reject(new Error("Không thể tải tệp "+url));
    document.head.appendChild(node);
  });
}
function ensureTeacherGrammar21(){
  if(window.TeacherGrammar21)return Promise.resolve();
  if(!grammar21AssetsPromise){
    grammar21AssetsPromise=(async()=>{
      await loadGrammar21Asset("link","features/grammar-topic21.css?v=20261029-phonetics-audio-v3");
      await loadGrammar21Asset("script","content/grammar-topic21-data.js?v=20261020-pilot1");
      await loadGrammar21Asset("script","content/grammar-topic21-explanations.js?v=20261020-explain1");
      await loadGrammar21Asset("script","content/grammar-topic21-interactions.js?v=20261020-focus3");
      await loadGrammar21Asset("script","content/grammar-topic21-upgrade.js?v=20261021-structure-meaning1");
      await loadGrammar21Asset("script","content/grammar-topic21-review-refinements.js?v=20261021-review64-v1");
      await loadGrammar21Asset("script","content/grammar-topic21-example-bank.js?v=20261021-3plus7-v1");
      await loadGrammar21Asset("script","content/grammar-topic21-review-set1.js?v=20261021-review64-v1");
      await loadGrammar21Asset("script","content/grammar-topic21-review-set2.js?v=20261021-review64-v1");
      await loadGrammar21Asset("script","content/grammar-topic21-explanation-v2.js?v=20261021-explanation-v2");
      await loadGrammar21Asset("script","content/grammar-topic21-learn-v1.js?v=20261021-learn-v1");
      await loadGrammar21Asset("script","content/grammar-explanation-depth-v3.js?v=20261028-depth-v3-t21");
      await loadGrammar21Asset("script","features/grammar-topic21.js?v=20261028-depth-v3");
      if(!window.TeacherGrammar21)throw new Error("Grammar preview chưa khởi tạo.");
    })().catch(err=>{grammar21AssetsPromise=null;throw err});
  }
  return grammar21AssetsPromise;
}
async function renderTeacherGrammar21(hash,session){
  pageMount.style.display="block";
  pageMount.innerHTML='<div class="empty"><b>Đang tải chuyên đề 21</b>Đang chuẩn bị bài học tương tác…</div>';
  try{
    await ensureTeacherGrammar21();
    if(location.hash.replace(/^#/,"")!==hash)return;
    window.TeacherGrammar21.open(hash,session);
  }catch(err){
    pageMount.innerHTML='<div class="empty"><b>Không thể tải bài học</b>'+esc(err?.message||"Vui lòng tải lại trang.")+'</div>';
  }
}



/* Grammar 3 / 4 / 5 / 6 / 8 / 19 / 22 reuse the interactive Topic 21 studio after teacher authorization.
 * The 25-topic library lists all topics in their official sequence.
 */
let grammarLibraryAssetsPromise=null,grammarNewAssetsPromise=null;
function ensureTeacherGrammarLibrary(){
  if(window.TeacherGrammarLibrary)return Promise.resolve();
  if(!grammarLibraryAssetsPromise){
    grammarLibraryAssetsPromise=(async()=>{
      await loadGrammar21Asset("link","features/grammar-topic21.css?v=20261029-phonetics-audio-v3");
      await loadGrammar21Asset("link","features/grammar-library.css?v=20261023-foundation-v1");
      await loadGrammar21Asset("script","features/grammar-library.js?v=20261031-t9-11-v1");
      if(!window.TeacherGrammarLibrary)throw Error("Không thể mở thư viện Grammar");
    })().catch(e=>{grammarLibraryAssetsPromise=null;throw e});
  }
  return grammarLibraryAssetsPromise;
}
async function renderTeacherGrammarLibrary(hash){
  pageMount.style.display="block";
  pageMount.innerHTML='<div class="empty">Đang tải thư viện ngữ pháp…</div>';
  try{
    await ensureTeacherGrammarLibrary();
    if(location.hash.replace(/^#/,"")!==hash)return;
    window.TeacherGrammarLibrary.render();
  }catch(e){
    pageMount.innerHTML='<div class="empty"><b>Không thể tải Grammar</b>'+esc(e?.message||"Vui lòng tải lại trang.")+'</div>';
  }
}
function ensureTeacherGrammarNew(){
  if([1,2,3,4,5,6,7,8,9,10,11,19,22].every(n=>window['TeacherGrammar'+n]))return Promise.resolve();
  if(!grammarNewAssetsPromise){
    grammarNewAssetsPromise=(async()=>{
      await loadGrammar21Asset("link","features/grammar-topic21.css?v=20261029-phonetics-audio-v3");
      await loadGrammar21Asset("script","content/grammar-topic-compiler.js?v=20261022-studio4");
      await loadGrammar21Asset("script","content/grammar-topic1.js?v=20261024-foundation-v1");
      await loadGrammar21Asset("script","content/grammar-topic2.js?v=20261024-foundation-v1");
      await loadGrammar21Asset("script","content/grammar-topic3.js?v=20261023-foundation-v2");
      await loadGrammar21Asset("script","content/grammar-topic4.js?v=20261023-foundation-v3");
       await loadGrammar21Asset("script","content/grammar-topic5.js?v=20261022-studio4");
       await loadGrammar21Asset("script","content/grammar-topic6.js?v=20261023-foundation-v1");
      await loadGrammar21Asset("script","content/grammar-topic7.js?v=20261024-foundation-v1");
      await loadGrammar21Asset("script","content/grammar-topic8.js?v=20261023-foundation-v3");
      await loadGrammar21Asset("script","content/grammar-topics9-11-factory.js?v=20261031-t9-11-v2");
      await loadGrammar21Asset("script","content/grammar-topic9.js?v=20261031-t9-11-v2");
      await loadGrammar21Asset("script","content/grammar-topic10.js?v=20261031-t9-11-v2");
      await loadGrammar21Asset("script","content/grammar-topic11.js?v=20261031-t9-11-v2");
      await loadGrammar21Asset("script","content/grammar-topic19.js?v=20261022-studio4");
      await loadGrammar21Asset("script","content/grammar-topic22.js?v=20261022-studio4");
      await loadGrammar21Asset("script","content/grammar-topic-focused-explanations.js?v=20261022-focused-v3");
       await loadGrammar21Asset("script","content/grammar-foundation-explanations.js?v=20261023-foundation-v1");
      await loadGrammar21Asset("script","content/grammar-foundation-advanced-explanations.js?v=20261023-foundation-v3");
      await loadGrammar21Asset("script","content/grammar-new-foundation-feedback.js?v=20261024-foundation-v1");
      await loadGrammar21Asset("script","content/grammar-explanation-depth-v3.js?v=20261028-depth-v3-studio");
      await loadGrammar21Asset("script","content/grammar-topic5-learn-v11.js?v=20261028-topic5-v11");
      await loadGrammar21Asset("script","content/grammar-foundation-learn-v11.js?v=20261029-phonetics-audio-v1");
      await loadGrammar21Asset("script","content/grammar-topics9-11-explanation-audit.js?v=20261031-t9-11-v3");
      await loadGrammar21Asset("script","features/grammar-phonetics-audio.js?v=20261029-phonetics-audio-v4");
      await loadGrammar21Asset("script","features/grammar-topic-studio.js?v=20261031-t9-11-studio-v1");
      const configs={
        1:{topicNum:1,heroVi:"Phát âm",heroEn:"Pronunciation",
          subtitle:"Phân biệt IPA, cặp âm dễ nhầm, phụ âm và cách đọc hậu tố -ed/-s theo giọng Anh-Anh.",beforeLabel:"Cách đọc dễ nhầm",afterLabel:"Phiên âm đúng",reviewCount:24},
        2:{topicNum:2,heroVi:"Trọng âm",heroEn:"Word stress",
          subtitle:"Nhận diện trọng âm chính qua từ loại, cặp danh từ–động từ và hậu tố thường gặp.",beforeLabel:"Cách nhấn sai",afterLabel:"Cách nhấn đúng",reviewCount:24},
        3:{topicNum:3,heroVi:"Thì động từ",heroEn:"Verb tenses",
          subtitle:"Nhận diện trục thời gian, phân biệt thì và thể, vận dụng trong câu thực tế.",beforeLabel:"Câu gốc / lỗi thường gặp",afterLabel:"Câu đúng",reviewCount:24},
        4:{topicNum:4,heroVi:"Sự phối hợp thì",heroEn:"Sequence of tenses",
          subtitle:"Thuật lại câu nói, câu hỏi và lời yêu cầu theo đúng điểm nhìn thời gian.",beforeLabel:"Câu gốc / lỗi thường gặp",afterLabel:"Câu đúng",reviewCount:24},
        5:{topicNum:5,heroVi:"Sự hòa hợp chủ ngữ – động từ",heroEn:"Subject–verb agreement",
          subtitle:"Xác định chủ ngữ thực, lựa chọn động từ đúng và tránh các bẫy hòa hợp.",beforeLabel:"Câu gốc / lỗi thường gặp",afterLabel:"Câu đúng",reviewCount:24},
        6:{topicNum:6,heroVi:"Động từ khuyết thiếu",heroEn:"Modal verbs",
          subtitle:"Phân biệt khả năng, sự cho phép, lời khuyên, nghĩa vụ và suy luận theo chứng cứ.",beforeLabel:"Câu gốc / lỗi thường gặp",afterLabel:"Câu đúng",reviewCount:24},
        7:{topicNum:7,heroVi:"Cụm động từ",heroEn:"Phrasal verbs",
          subtitle:"Hiểu nghĩa theo ngữ cảnh, cách kết hợp tân ngữ và khác biệt giữa các cụm dễ nhầm.",beforeLabel:"Lựa chọn sai/nghĩa dễ nhầm",afterLabel:"Cách dùng đúng",reviewCount:24},
        8:{topicNum:8,heroVi:"Thức giả định",heroEn:"Subjunctive mood",
          subtitle:"Nhận diện yêu cầu, tình huống không thực, mong ước và hối tiếc theo từng cấu trúc.",beforeLabel:"Câu gốc / lỗi thường gặp",afterLabel:"Câu đúng",reviewCount:24},
        9:{topicNum:9,heroVi:"Danh động từ & Động từ nguyên mẫu",heroEn:"Gerunds & Infinitives",
          subtitle:"Nhận diện V-ing, to-infinitive, bare infinitive và các động từ đổi nghĩa theo cấu trúc.",beforeLabel:"Đáp án dễ nhầm / nghĩa khác",afterLabel:"Câu đúng theo ngữ cảnh",reviewCount:24},
        10:{topicNum:10,heroVi:"Câu hỏi đuôi",heroEn:"Tag Questions",
          subtitle:"Chọn đúng trợ động từ, cực tính, đại từ và các trường hợp tag đặc biệt.",beforeLabel:"Câu hỏi đuôi dễ nhầm",afterLabel:"Câu đúng theo ngữ cảnh",reviewCount:24},
        11:{topicNum:11,heroVi:"So sánh",heroEn:"Comparison",
          subtitle:"So sánh hơn, so sánh nhất, bằng nhau, lượng từ và so sánh kép.",beforeLabel:"Cách so sánh dễ nhầm",afterLabel:"Cách diễn đạt đúng",reviewCount:24},
        19:{topicNum:19,heroVi:"Câu điều kiện",heroEn:"Conditional sentences",
          subtitle:"Từ điều kiện thực đến giả định, mixed conditionals và các cách diễn đạt tương đương.",beforeLabel:"Câu gốc",afterLabel:"Câu đúng / viết lại",reviewCount:24},
        22:{topicNum:22,heroVi:"Mệnh đề quan hệ",heroEn:"Relative clauses",
          subtitle:"Xác định, bổ sung thông tin, đại từ quan hệ và rút gọn mệnh đề.",beforeLabel:"Hai câu gốc",afterLabel:"Câu kết hợp / đúng",reviewCount:24}
      };
      for(const n of [1,2,3,4,5,6,7,8,9,10,11,19,22]){
        const obj=window["GrammarTopic"+n+"Data"];
        if(!obj||!window.TeacherGrammarStudioFactory)throw Error("Thiếu dữ liệu Chuyên đề "+n);
        window["TeacherGrammar"+n]=window.TeacherGrammarStudioFactory(obj,configs[n]);
      }
    })().catch(e=>{grammarNewAssetsPromise=null;throw e});
  }
  return grammarNewAssetsPromise;
}
async function renderTeacherGrammarNew(hash,session){
  const num=Number(hash.match(/topic-(1|2|3|4|5|6|7|8|9|10|11|19|22)$/)?.[1]||0);
  pageMount.style.display="block";
  pageMount.innerHTML='<div class="empty">Đang tải Chuyên đề '+num+'…</div>';
  try{
    await ensureTeacherGrammarNew();
    if(location.hash.replace(/^#/,"")!==hash)return;
    window["TeacherGrammar"+num].open(hash,session);
  }catch(e){
    pageMount.innerHTML='<div class="empty"><b>Không thể tải chuyên đề</b>'+esc(e?.message||"Vui lòng tải lại trang.")+'</div>';
  }
}

/* HSG tỉnh is loaded only after verified teacher-role access. */
let hsgAssetsPromise=null;
function ensureTeacherHSG(){
  if(window.TeacherHSG)return Promise.resolve();
  if(!hsgAssetsPromise){
    hsgAssetsPromise=(async()=>{
      await loadGrammar21Asset("link","features/hsg-tinh.css?v=20261116-compact-list-v1");
       await loadGrammar21Asset("link","features/hsg-topic-practice.css?v=20261127-extended-pilot-v1");
      await loadGrammar21Asset("link","features/hsg-print.css?v=20261021-error-lines-v1");
      await loadGrammar21Asset("link","features/hsg-hai-phong-workspace-v2.css?v=20261023-silent-save-v1");
      await loadGrammar21Asset("link","features/hsg-workspace-v1.css?v=20261023-two-provinces-v2");
      await loadGrammar21Asset("link","features/hsg-hai-phong-results-v1.css?v=20261022-autograde-v2");
      await loadGrammar21Asset("script","features/hsg-part-system.js?v=20261021-pilot-v3");
      await loadGrammar21Asset("script","features/hsg-workspace-v1.js?v=20261023-explanation-v3");
      await loadGrammar21Asset("script","features/hsg-print-engine.js?v=20261021-print-v11");
      await loadGrammar21Asset("script","features/hsg-error-lines.js?v=20261021-error-lines-v3");
      await loadGrammar21Asset("script","features/hsg-hai-phong-v11-full.js?v=20261022-hp-keys-corrected2");
      await loadGrammar21Asset("script","features/hsg-hai-phong-explanations.js?v=20261022-full-v11");
      await loadGrammar21Asset("script","features/hsg-hai-phong-explanation-formats.js?v=20261028-type-specific-v1");
      await loadGrammar21Asset("script","features/hsg-hai-phong-results-v1.js?v=20261022-autograde-v2");
      await loadGrammar21Asset("script","features/hsg-exam-solutions-v1.js?v=20261023-explanation-v3");
      await loadGrammar21Asset("script","features/hsg-next-three-explanation-formats.js?v=20261028-next-three-v1");
      await loadGrammar21Asset("script","content/hsg-tinh/practice-bank.js?v=20261127-extended-all-v1");
       await loadGrammar21Asset("script","content/hsg-tinh/sentence-transformation-bank.js?v=20261116-import-v1");
       await loadGrammar21Asset("link","features/trio-focus.css?v=20261128-clean-v3");
       await loadGrammar21Asset("script","content/hsg-tinh/trio-bank.js?v=20261128-sets01-10-v2");
       await loadGrammar21Asset("script","features/trio-focus.js?v=20261128-clean-v3");
       await loadGrammar21Asset("link","features/word-formation.css?v=20261128-semantic-tabs");
       await loadGrammar21Asset("script","content/hsg-tinh/word-formation-bank.js?v=20261128-semantic-tabs");
       await loadGrammar21Asset("script","features/word-formation.js?v=20261128-semantic-tabs");
       await loadGrammar21Asset("script","features/hsg-topic-practice.js?v=20261128-word-formation-v5");
       await loadGrammar21Asset("script","features/hsg-tinh.js?v=20261116-compact-list-v1");
      if(!window.TeacherHSG)throw new Error("Không thể khởi tạo thư viện HSG tỉnh.");
    })().catch(err=>{hsgAssetsPromise=null;throw err});
  }
  return hsgAssetsPromise;
}
async function renderTeacherHSG(hash){
  pageMount.style.display="block";
  pageMount.innerHTML='<div class="empty"><b>Đang mở thư viện HSG tỉnh</b>Đang tải giao diện làm đề…</div>';
  try{
    await ensureTeacherHSG();
    if(location.hash.replace(/^#/,"")!==hash)return;
    await window.TeacherHSG.open(hash);
  }catch(err){
    pageMount.innerHTML='<div class="empty"><b>Không thể tải HSG tỉnh</b>'+esc(err?.message||"Vui lòng thử lại.")+'</div>';
  }
}

function renderTeacherPreviewPage(hash){
  const grammar=hash==="teacher/grammar";
  const title=grammar?"Grammar":"HSG tỉnh";
  clearActiveArea();
  pageMount.style.display="block";
  pageMount.innerHTML=[
    '<div class="breadcrumbs"><button class="crumb-btn" type="button" onclick="location.hash=\'\'">Home</button><span>›</span><span>'+title+'</span></div>',
    '<div class="unit-hero"><div class="eyebrow">Teacher preview · Testing</div><h1>'+title+'</h1>',
    '<p>Chỉ dành cho tài khoản giáo viên.</p></div>',
    '<div class="empty"><b>Nội dung đang được xây dựng</b>Bài học đang được chuẩn bị.</div>'
  ].join("");
  window.scrollTo({top:0,behavior:MotionCore.scrollBehavior()});
}
