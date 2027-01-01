/* Main application: bank explanations; classic-script API for existing routes and print integration. */
function explanationGloss(question,detail,answer){
  const direct=String(question?.q||"").match(/(?:means|có nghĩa|nghĩa)\s*[“"]([^”"]+)[”"]/i);
  if(direct)return direct[1].trim();
  const e=String(question?.e||"");
  let m=e.match(/=\s*([^.;]+)/);
  if(m)return m[1].trim();
  const meaning=String(detail?.meaning||"");
  m=meaning.match(/(?:=|—)\s*[“"]?([^.;”"]+)/);
  if(m)return m[1].trim();
  return "";
}

function explanationFamily(detail,answer){
  let family=String(detail?.family||"").trim();
  if(!family){
    const usage=String(detail?.usage||"");
    const wf=usage.match(/Word family:\s*([^.]*(?:→[^.]*)?)/i);
    if(wf)family=wf[1].trim();
    if(!family){
      const arrow=usage.split(/\.\s+/).find(x=>x.includes("→"));
      if(arrow)family=arrow.replace(/^Word family:\s*/i,"").replace(/^Collocations?:\s*/i,"").trim();
    }
  }
  if(!family||family==="—")return "";
  if(!family.includes("→"))return "";
  if(/tài liệu|không mở rộng|cụm cố định|dạng từ trọng tâm|ghi nhớ cả cụm|giữ đúng từ loại|rare|thường dùng|\s\+\s|community-based|city \(n\).*urban|cultural heritage|project-based|peer group|plural n|fauna|flora|qualitative|anciently|due date/i.test(family))return "";
  return family;
}
function questionCore(text){
  return String(text||"")
    .replace(/^Choose the vocabulary item that best completes the source sentence:\s*/i,"")
    .replace(/^Choose the most precise vocabulary item from the source:\s*/i,"")
    .trim();
}

function blankInfo(text,answer){
  const core=questionCore(text);
  const m=core.match(/_{2,}/);
  if(!m)return {core,completed:core,before:"",after:""};
  const pos=m.index;
  const before=core.slice(0,pos).trim();
  const after=core.slice(pos+m[0].length).trim();
  const completed=core.slice(0,pos)+answer+core.slice(pos+m[0].length);
  const clip=(s,n=92)=>{
    const clean=s.replace(/\s+/g," ").replace(/^[“"]|[”"]$/g,"").trim();
    return clean.length<=n?clean:clean.slice(clean.length-n).trim();
  };
  const clipAfter=(s,n=92)=>{
    const clean=s.replace(/\s+/g," ").replace(/^[“"]|[”"]$/g,"").trim();
    return clean.length<=n?clean:clean.slice(0,n).trim()+"…";
  };
  return {core,completed,before:clip(before),after:clipAfter(after)};
}

function partOfSpeechClue(detail){
  const text=String(detail?.meaning||"").toLowerCase();
  if(/\((?:adj|adjective)[^)]*\)/.test(text))return "Vị trí chỗ trống cần một tính từ để mô tả đặc điểm hoặc trạng thái của đối tượng đang được nói tới.";
  if(/\((?:adv|adverb)[^)]*\)/.test(text))return "Vị trí chỗ trống cần một trạng từ để bổ nghĩa cho hành động hoặc đặc điểm trong câu.";
  if(/\((?:v|verb|phr\.? ?v|pv)[^)]*\)/.test(text))return "Vị trí chỗ trống cần một động từ hoặc cụm động từ để diễn tả hành động xảy ra trong tình huống này.";
  if(/\((?:n|noun)[^)]*\)/.test(text))return "Vị trí chỗ trống cần một danh từ hoặc cụm danh từ để gọi tên người, vật, sự việc hoặc khái niệm được nhắc tới.";
  return "";
}

function connectorClue(core,gloss){
  const because=core.match(/\bbecause\b\s+(.+)$/i);
  if(because)return `Mệnh đề sau “because” — “${because[1].trim()}” — nêu lý do trực tiếp làm rõ đặc điểm hoặc ý “${gloss}” mà chỗ trống cần diễn đạt.`;
  const semi=core.split(";");
  if(semi.length>1)return `Phần sau dấu chấm phẩy — “${semi.slice(1).join(";").trim()}” — giải thích cụ thể cho ý cần điền ở vế trước.`;
  const soThat=core.match(/\bso\b[^.?!]*\bthat\b[^.?!]*/i);
  if(soThat)return `Cấu trúc “${soThat[0].trim()}” cho thấy vế sau là kết quả trực tiếp của đặc điểm hoặc hành động được chọn ở chỗ trống.`;
  if(/\binstead of\b/i.test(core))return "Cụm “instead of” tạo thế đối chiếu ngay trong câu, nên đáp án phải phù hợp với hành động hoặc ý được đặt đối lập ở hai vế.";
  if(/\brather than\b/i.test(core))return "Cụm “rather than” đặt hai khả năng trong thế đối chiếu; đáp án đúng phải khớp với hành động hoặc đặc điểm mà câu ưu tiên ở vế còn lại.";
  return "";
}

function grade9MeaningMap(bank){
  const map={};
  bank.questions.forEach((q,i)=>{
    const answer=q.o[q.a];
    const detail=bank.explanations[i]||{};
    const gloss=explanationGloss(q,detail,answer);
    if(answer&&gloss)map[answer]=gloss;
  });
  return map;
}
function grade9SemanticClue(core,info,answer,gloss){
  const text=String(core||"").replace(/\s+/g," ").trim();

  const because=text.match(/\bbecause\b\s+([^.!?]+)/i);
  if(because){
    return `Mệnh đề “because ${because[1].trim()}” nêu lý do trực tiếp. Chi tiết này giải thích vì sao đặc điểm “${gloss}” đúng với đối tượng được nói tới.`;
  }

  const show=text.match(/^(.{1,150}?)\b(?:show|shows|showed)\b\s+(.+)$/i);
  if(show){
    return `Phần “${show[1].trim()}” là bằng chứng, còn động từ “show” cho biết bằng chứng đó đang chứng minh một đặc điểm. Vì các chi tiết này thể hiện rõ “${gloss}”, đáp án “${answer}” phù hợp về nghĩa.`;
  }

  const soThat=text.match(/\bso\b\s+([^.!?]+?)\s+\bthat\b\s+([^.!?]+)/i);
  if(soThat){
    return `Cấu trúc “so ${soThat[1].trim()} that ${soThat[2].trim()}” nối mức độ với kết quả. Kết quả ở vế sau giúp xác định đặc điểm cần điền là “${gloss}”.`;
  }

  const result=text.match(/;\s*(it|this|that|he|she|they|we)\s+([^.!?]+)/i);
  if(result){
    return `Vế sau dấu chấm phẩy — “${result[0].slice(1).trim()}” — giải thích hoặc cho thấy hệ quả của ý ở chỗ trống. Hệ quả này phù hợp với nghĩa “${gloss}”.`;
  }

  const before=String(info.before||"");
  const after=String(info.after||"");

  if(/\b(a|an|the)\s*$/i.test(before) && /^[a-z][^.!?]{2,120}/i.test(after)){
    return `Cụm sau chỗ trống — “${after}” — mô tả hành động hoặc vai trò của người/vật cần điền. Những hành động đó phù hợp với “${answer}” (= “${gloss}”), nên đáp án được xác định từ chính vai trò trong câu.`;
  }

  if(/\b(to|can|could|will|would|should|may|might|must)\s*$/i.test(before)){
    return `Chỗ trống đứng sau “${before.split(/\s+/).slice(-1)[0]}”, nên cần một động từ hoặc cụm động từ. Phần còn lại “${after}” cho biết đối tượng hoặc kết quả của hành động; “${answer}” mang nghĩa “${gloss}” nên khớp với hành động câu đang mô tả.`;
  }

  if(/\b(is|are|was|were|be|become|became|seem|feel|look|remain)\s*$/i.test(before)){
    return `Chỗ trống đứng sau động từ nối, nên cần một từ mô tả trạng thái hoặc đặc điểm. Chi tiết “${after}” làm rõ trạng thái đó và phù hợp với nghĩa “${gloss}” của “${answer}”.`;
  }

  return `Cụm ngay trước chỗ trống là “${info.before}”, còn phần sau là “${info.after}”. Hai phần này cùng xác định ý cần điền là “${gloss}”; “${answer}” diễn đạt đúng ý đó và đúng vai trò ngữ pháp trong câu.`;
}
function grade9StandardExplanation(bank,question,detail){
  const answer=question.o[question.a];
  const gloss=explanationGloss(question,detail,answer);
  const direct=/Which English word or phrase means|có nghĩa/i.test(question.q);
  const info=blankInfo(question.q,answer);

  const rawMeaning=String(detail.meaning||question.e||`${answer} = ${gloss}`).trim();
  const sentences=rawMeaning.split(/(?<=[.!?])\s+/);
  const isPhrase=/phr|phrasal|pv|cụm động từ|cụm giới từ/i.test(rawMeaning);
  const meaning=isPhrase&&sentences[1] ? sentences.slice(0,2).join(" ") : sentences[0];

  let why;
  if(direct){
    why=`“${answer}” mang nghĩa “${gloss}”. Đây là câu nhận diện nghĩa trực tiếp, nên không cần suy luận thêm từ ngữ cảnh.`;
  }else{
    const grammar=partOfSpeechClue(detail);
    const semantic=grade9SemanticClue(info.core,info,answer,gloss);
    why=`${grammar?grammar+" ":""}${semantic}`;
  }

  const meaningMap=grade9MeaningMap(bank);
  const distractors=question.o
    .filter(x=>x!==answer)
    .map(x=>meaningMap[x]?`“${x}” = “${meaningMap[x]}”`:`“${x}”`)
    .join("; ");
  const contrast=`“${answer}” = “${gloss}”. So với các lựa chọn còn lại: ${distractors}. ${direct
    ? `Các nghĩa khác nhau rõ ràng nên chỉ “${answer}” khớp với khái niệm được hỏi.`
    : `Trong câu này, chỉ “${answer}” vừa đúng nghĩa “${gloss}” vừa phù hợp với vai trò mà câu đang mô tả; các lựa chọn kia sẽ làm câu đổi nghĩa hoặc sai vai trò.`}`;

  return {meaning,why,contrast,family:explanationFamily(detail,answer),standard:true};
}
function unit6StandardExplanation(question,detail){
  const answer=question.o[question.a];
  const gloss=explanationGloss(question,detail,answer);
  const info=blankInfo(question.q,answer);
  const meaning=String(detail.meaning||"").trim();
  const baseWhy=String(detail.why||"").trim();
  let why=baseWhy;
  if(info.before||info.after){
    const left=info.before?` Trước chỗ trống là “${info.before}”.`:"";
    const right=info.after?` Sau chỗ trống là “${info.after}”.`:"";
    const glossNote=gloss?` “${answer}” ở đây mang nghĩa “${gloss}”.`:"";
    why+=`${left}${right}${glossNote} Hai phần này cho thấy trực tiếp vai trò của “${answer}” trong câu và giải thích vì sao đáp án phù hợp với tình huống đang được mô tả.`;
  }
  return {
    meaning,
    why,
    contrast:String(detail.contrast||"").trim(),
    family:explanationFamily(detail,answer),
    standard:true
  };
}
function fallbackStandardExplanation(bank,question,detail){
  const answer=question.o[question.a];
  const gloss=explanationGloss(question,detail,answer);
  const info=blankInfo(question.q,answer);
  const meaning=String(detail.meaning||question.e||`${answer} = ${gloss}`).trim();
  const why=String(detail.why||"").trim() || (info.before||info.after
    ? `Ngay trước chỗ trống là “${info.before}”, còn sau chỗ trống là “${info.after}”. “${answer}” mang nghĩa “${gloss}”, nên nó hoàn chỉnh đúng ý và đúng vai trò ngữ pháp của câu.`
    : `“${answer}” mang nghĩa “${gloss}”, nên đáp án này khớp trực tiếp với yêu cầu của câu hỏi.`);
  return {
    meaning,
    why,
    contrast:String(detail.contrast||"").trim(),
    family:explanationFamily(detail,answer),
    standard:true
  };
}


function compactCore(text){
  return String(text||"")
    .replace(/^Choose the vocabulary item that best completes the source sentence:\s*/i,"")
    .replace(/^Choose the most precise vocabulary item from the source:\s*/i,"")
    .replace(/^Chọn từ\/cụm từ phù hợp nhất để hoàn thành câu:\s*/i,"")
    .replace(/^Chọn từ\/cụm từ chính xác nhất để hoàn thành câu:\s*/i,"")
    .replace(/^Chọn từ\/cụm từ hoàn thành đúng collocation:\s*/i,"")
    .trim();
}
function compactSnippet(text,max=76){
  const clean=String(text||"")
    .replace(/\s+/g," ")
    .replace(/^[“”"'.,;:!?\s]+|[“”"'.,;:!?\s]+$/g,"")
    .trim();
  if(clean.length<=max)return clean;
  return clean.slice(0,max).replace(/\s+\S*$/,"").trim()+"…";
}
function compactBlankInfo(text,answer){
  const core=compactCore(text);
  const m=core.match(/_{2,}/);
  if(!m)return {core,completed:core,before:"",after:""};
  const pos=m.index;
  const before=core.slice(0,pos).trim();
  const after=core.slice(pos+m[0].length).trim();
  return {
    core,
    completed:core.slice(0,pos)+answer+core.slice(pos+m[0].length),
    before,
    after
  };
}
function explanationPos(detail,answer){
  const text=String(detail?.meaning||"").toLowerCase();
  const a=String(answer||"").toLowerCase().trim();
  if(/\((?:adj|adjective|adj\.)[^)]*\)/.test(text) || /\b(adj\.?|adjective)\b/.test(text))return "adj";
  if(/\((?:adv|adverb|adv\.)[^)]*\)/.test(text) || /\b(adv\.?|adverb)\b/.test(text))return "adv";
  if(/\((?:v|verb|phr\.?\s*v|phr\.?v|pv|v\.)[^)]*\)/.test(text) || /\b(phr\.?\s*v|phrasal verb|verb|v\.)\b/.test(text))return "v";
  if(/\((?:n|noun|n\.)[^)]*\)/.test(text) || /\b(noun|n\.)\b/.test(text))return "n";
  if(/ly$/.test(a))return "adv";
  if(/(tion|sion|ment|ness|ity|ance|ence|ship|ism|ist)$/.test(a))return "n";
  if(/(ous|ive|al|ic|able|ible|less|ful|ant|ent)$/.test(a) || /^(world-class)$/.test(a))return "adj";
  return "";
}
function usageCollocation(detail,answer,info){
  const usage=String(detail?.usage||"");
  if(!usage)return "";
  const candidates=usage
    .split(/[;.]/)
    .map(x=>x.trim())
    .filter(x=>x && !/word family/i.test(x) && x.toLowerCase().includes(String(answer).toLowerCase()));
  if(!candidates.length)return "";
  const local=(info.before+" "+answer+" "+info.after).toLowerCase();
  return candidates.find(x=>{
    const words=x.toLowerCase().match(/[a-z][a-z'-]*/g)||[];
    return words.length>=2 && words.every(w=>local.includes(w));
  })||"";
}
function naturalCombination(question,detail,answer,info,pos){
  const explicit=/collocation/i.test(String(question?.q||""));
  if(explicit && /_{2,}/.test(info.core)){
    return compactSnippet(
      info.completed.replace(/[“”"]/g,"").replace(/[.?!]+$/,"").trim(),
      82
    );
  }

  const after=String(info.after||"").replace(/^[”"',;:.!?()\s]+/,"").trim();
  const next=(after.match(/^([A-Za-z][A-Za-z'-]*)/)||[])[1]||"";
  const stop=/^(because|and|or|but|to|of|in|on|at|for|with|by|from|as|than|that|which|who|whose|where|when|is|are|was|were|be|been|being|has|have|had|can|could|will|would|should|may|might|must|a|an|the|this|these|those|his|her|their|our|your|my)$/i;
  if(next && !stop.test(next) && (pos==="adj" || pos==="adv" || !pos)){
    return answer+" "+next;
  }

  return "";
}
function decisiveGrammar(info,pos,answer,gloss){
  const b=String(info.before||"").replace(/[“"'(),;:.!?]+$/g,"").trim();
  const last=(b.match(/([A-Za-z'-]+)\s*$/)||[])[1]||"";
  if(pos==="v" && /^(to|can|could|will|would|should|may|might|must)$/i.test(last)){
    return "Sau “"+last+"” cần động từ nguyên mẫu; “"+answer+"” vừa đúng cấu trúc vừa diễn tả ý “"+gloss+"”.";
  }
  if(pos==="adj" && /^(is|are|was|were|be|been|being|become|became|seem|seems|feel|feels|look|looks|remain|remains)$/i.test(last)){
    return "Sau động từ nối “"+last+"” cần thành phần mô tả trạng thái hoặc đặc điểm; “"+answer+"” cung cấp đúng ý “"+gloss+"”.";
  }
  if(pos==="n" && /^(a|an|the|this|that|his|her|their|our|your)$/i.test(last)){
    return "Sau “"+last+"” vị trí này cần một danh từ/cụm danh từ; “"+answer+"” gọi đúng đối tượng hoặc khái niệm mà câu đang nói tới.";
  }
  if(pos==="adv"){
    return "Chỗ trống bổ nghĩa cho hành động hoặc cách thức thực hiện, nên cần trạng từ; “"+answer+"” diễn tả đúng sắc thái “"+gloss+"”.";
  }
  return "";
}
function evidenceReason(info,answer,gloss){
  const text=String(info.core||"").replace(/\s+/g," ").trim();
  let m=text.match(/\bbecause\b\s+([^.!?]+)/i);
  if(m)return "Dấu hiệu quyết định là mệnh đề “because "+compactSnippet(m[1],68)+"”: nó cung cấp bằng chứng trực tiếp cho ý “"+gloss+"”.";
  m=text.match(/\bsuch as\b\s+([^.!?]+)/i);
  if(m)return "Các ví dụ sau “such as” — “"+compactSnippet(m[1],68)+"” — xác định đúng trường nghĩa cần điền, dẫn tới “"+answer+"”.";
  m=text.match(/\bfor example\b[,:\s]+([^.!?]+)/i);
  if(m)return "Ví dụ “"+compactSnippet(m[1],68)+"” thu hẹp nghĩa của chỗ trống về đúng ý “"+gloss+"”.";
  m=text.match(/\bso\b\s+([^.!?]+?)\s+\bthat\b\s+([^.!?]+)/i);
  if(m)return "Quan hệ mức độ–kết quả trong “so … that …” là manh mối chính: kết quả phía sau cho thấy đặc điểm cần diễn đạt là “"+gloss+"”.";
  m=text.match(/\bnot\b\s+([^,.]{1,90})\s*,?\s*\bbut(?: rather)?\b\s+([^,.]{1,100})/i);
  if(m)return "Cấu trúc đối lập “not … but …” loại bỏ một khả năng và nhấn mạnh ý còn lại; ý được nhấn mạnh phù hợp với “"+answer+"”.";
  m=text.match(/\bfrom\b\s+([^,.]{1,70})\s+\bto\b\s+([^,.]{1,90})/i);
  if(m)return "Cấu trúc “from … to …” cho thấy một quá trình hoặc sự chuyển biến; “"+answer+"” khái quát đúng đặc điểm của quá trình đó.";
  const semi=text.split(";");
  if(semi.length>1){
    return "Vế sau dấu chấm phẩy — “"+compactSnippet(semi.slice(1).join(";"),72)+"” — đóng vai trò bằng chứng/giải thích cho ý “"+gloss+"”.";
  }
  const after=compactSnippet(info.after,70);
  const before=compactSnippet(info.before,70);
  const clue=after||before;
  if(clue)return "Dấu hiệu quyết định là “"+clue+"”: chi tiết này hướng tới ý “"+gloss+"”, nên “"+answer+"” là cách diễn đạt phù hợp.";
  return "“"+answer+"” diễn đạt chính xác ý “"+gloss+"” mà câu yêu cầu.";
}
function usefulExistingWhy(text){
  const s=String(text||"").trim();
  if(!s)return "";
  if(/Ngay trước chỗ trống|Ngay sau chỗ trống|Câu hoàn chỉnh là|Khi đặt vào|phần câu quanh đáp án|khớp trực tiếp với yêu cầu|không cần suy luận thêm|Hai phần này cùng xác định|đúng vai trò ngữ pháp/i.test(s))return "";
  const sentences=s.split(/(?<=[.!?])\s+/).filter(Boolean);
  const useful=sentences.filter(x=>!/^(“?Audience|“?Participant|“?Judge|“?Organiser|Các lựa chọn|Các phương án)/i.test(x));
  const picked=(useful.length?useful:sentences).slice(0,2).join(" ").trim();
  return picked.length<=460?picked:compactSnippet(picked,440);
}
function usefulExistingContrast(text){
  const s=String(text||"").trim();
  if(!s || s.length>330)return "";
  if(/các lựa chọn còn lại|các phương án còn lại|vì vậy chỉ|câu sẽ chuyển|không còn hợp|khớp chính xác|so với các lựa chọn|đổi nghĩa hoặc sai vai trò/i.test(s))return "";
  return s;
}
/* Never infer an object's semantic category from a suffix:
 * career, clapper and organiser can all end in -er/-or, but only one names a person.
 * Use the curated meaning and actual sentence rather than a guessed ontology.
 */
function nounMeaningContrast(answer,gloss,info){
  const meaning=String(gloss||"").trim();
  const after=compactSnippet(info.after,100);
  const before=compactSnippet(info.before,100);
  const clue=(after&&after.length>=10)?after:before;
  return "“"+answer+"” có nghĩa là “"+meaning+"”."+
    (clue?" Khi phân biệt đáp án, đối chiếu ý này với chi tiết “"+clue+"” trong câu.":" Hãy đối chiếu nghĩa này với nội dung thực tế của câu.")+
    " Một phương án có cùng từ loại vẫn có thể sai nếu không diễn đạt đúng ý đó.";
}
function compactWhy(question,detail,answer,gloss,info,pos){
  const q=String(question?.q||"");
  const direct=/Which English word or phrase means|Từ\/cụm từ nào có nghĩa|có nghĩa/i.test(q) && !/_{2,}/.test(q);
  if(direct)return "“"+answer+"” dùng để chỉ “"+gloss+"”; với dạng nhận diện nghĩa, đây là nét nghĩa cốt lõi cần ghi nhớ.";

  const explicit=/collocation/i.test(q);
  const combo=naturalCombination(question,detail,answer,info,pos);
  if(explicit && combo){
    return "“"+combo+"” là cấu trúc/collocation cố định; “"+answer+"” là thành tố được quy ước để tạo đúng nghĩa “"+gloss+"”.";
  }
  if(combo && (pos==="adj" || pos==="adv" || !pos)){
    return "“"+combo+"” là cách kết hợp tự nhiên; “"+answer+"” tạo đúng sắc thái “"+gloss+"” cho từ đứng cạnh.";
  }

  // Preserve a writer's question-specific explanation before any mechanical
  // part-of-speech heuristic; these carry the actual evidence for the answer.
  const existing=usefulExistingWhy(detail?.why);
  if(existing)return existing;

  const grammar=decisiveGrammar(info,pos,answer,gloss);
  if(grammar)return grammar;

  return evidenceReason(info,answer,gloss);
}
function compactContrast(question,detail,answer,gloss,info,pos){
  const q=String(question?.q||"");
  const explicit=/collocation/i.test(q);
  const combo=naturalCombination(question,detail,answer,info,pos);

  if(explicit && combo){
    return "Khung “"+combo+"” có tính cố định: “"+answer+"” được lựa chọn bởi chính collocation này. Từ gần nghĩa không thể thay vào tùy ý mà vẫn giữ cùng cách dùng và sắc thái.";
  }

  if(combo && (pos==="adj" || pos==="adv" || !pos)){
    const after=String(info.after||"").replace(/^[”"',;:.!?()\s]+/,"").trim();
    const head=(after.match(/^([A-Za-z][A-Za-z'-]*)/)||[])[1]||"";
    if(pos==="adv"){
      return "“"+answer+"” mô tả hành động “"+head+"” theo nghĩa “"+gloss+"”. Một trạng từ gần nghĩa khác có thể mô tả cách thực hiện khác, nên cần xét cả động từ được bổ nghĩa.";
    }
    return "“"+answer+"” bổ nghĩa cho “"+head+"” theo ý “"+gloss+"”. Khi so sánh đáp án, cần xét đúng đặc điểm được mô tả, không chỉ kiểm tra từ loại.";
  }

  const existing=usefulExistingContrast(detail?.contrast);
  if(existing)return existing;

  const after=String(info.after||"").replace(/^[”"',;:.!?()\s]+/,"").trim();
  const before=String(info.before||"").replace(/[”"',;:.!?()\s]+$/,"").trim();
  const prev=(before.match(/([A-Za-z][A-Za-z'-]*)$/)||[])[1]||"";

  if(pos==="adj" && /ly$/i.test(prev)){
    return "“"+prev+" "+answer+"” tạo một quan hệ nghĩa cụ thể: trạng từ giới hạn phương diện đánh giá, còn “"+answer+"” mang sắc thái “"+gloss+"”. Vì vậy điểm phân biệt nằm ở đúng phương diện nghĩa mà tính từ mô tả.";
  }
  if(pos==="v" && after){
    return "“"+answer+"” đi với phần sau “"+compactSnippet(after,48)+"” để diễn tả “"+gloss+"”. Cần chọn động từ diễn tả đúng hành động và quan hệ với phần bổ nghĩa trong câu.";
  }
  if(pos==="n"){
    return nounMeaningContrast(answer,gloss,info);
  }
  if(pos==="adv"){
    return "“"+answer+"” không chỉ đúng từ loại mà còn mang sắc thái “"+gloss+"”, tức mô tả chính xác cách thức hành động diễn ra; đó là điểm phân biệt với các trạng từ có sắc thái khác.";
  }
  if(/\s/.test(String(answer))){
    return "“"+answer+"” hoạt động như một đơn vị nghĩa cố định mang ý “"+gloss+"”; thay từng thành tố bằng từ gần nghĩa không bảo đảm giữ được cùng cách dùng và sắc thái.";
  }

  const direct=/Which English word or phrase means|Từ\/cụm từ nào có nghĩa|có nghĩa/i.test(q) && !/_{2,}/.test(q);
  if(direct){
    return "Điểm cần phân biệt là phạm vi nghĩa: “"+answer+"” gọi đúng khái niệm “"+gloss+"”, còn các lựa chọn khác biểu đạt những khái niệm khác trong cùng nhóm từ vựng.";
  }

  return "Điểm phân biệt nằm ở sắc thái “"+gloss+"”: “"+answer+"” phù hợp với loại đối tượng và quan hệ nghĩa mà ngữ cảnh cho phép.";
}
function unifiedStandardExplanation(bank,question,detail){
  if(detail?.preserve)return {...detail,standard:true};
  const answer=question.o[question.a];
  const gloss=explanationGloss(question,detail,answer);
  const info=compactBlankInfo(question.q,answer);
  const pos=explanationPos(detail,answer);
  const meaning=String(detail?.meaning||question.e||"“"+answer+"” = “"+gloss+"”.").trim();
  return {
    ...detail,
    meaning,
    why:compactWhy(question,detail,answer,gloss,info,pos),
    contrast:compactContrast(question,detail,answer,gloss,info,pos),
    family:explanationFamily(detail,answer),
    standard:true
  };
}

function sentenceTranslation(bank,question,index){
  const key=bank.grade+"-"+bank.unit;
  const mapped=window.SENTENCE_TRANSLATIONS?.[key]?.[index];
  if(mapped)return mapped;

  const text=String(question?.q||"").trim();
  let m=text.match(/^Which English word or phrase means “([^”]+)”\?$/i);
  if(m)return `Từ hoặc cụm từ tiếng Anh nào có nghĩa là “${m[1]}”?`;

  return "";
}

const normalizedBanks=new WeakSet();
function prepareManifestBank(bank){
  if(!bank?.questions||!bank?.explanations||normalizedBanks.has(bank))return;
  bank.explanations=bank.explanations.map((detail,index)=>{
    const question=bank.questions[index];
    if(!question)return detail;
    const normalized=unifiedStandardExplanation(bank,question,detail);
    return {...normalized,translation:normalized.translation||(normalized.preserve?"":sentenceTranslation(bank,question,index))};
  });
  normalizedBanks.add(bank);
}
