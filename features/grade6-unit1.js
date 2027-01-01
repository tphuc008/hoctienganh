/* Unit 1 data-specific configuration; all rendering and draft state use Grade6UnitEngine. */
(function(global){
"use strict";
const IPA={
"boarding school":"/ˈbɔːr.dɪŋ ˌskuːl/","greenhouse":"/ˈɡriːn.haʊs/","swimming pool":"/ˈswɪm.ɪŋ ˌpuːl/","equipment":"/ɪˈkwɪp.mənt/","art":"/ɑːt/",
"school bag":"/ˈskuːl.bæɡ/","pencil case":"/ˈpen.səl ˌkeɪs/","notebook":"/ˈnoʊtˌbʊk/","textbook":"/ˈtekstˌbʊk/","pencil sharpener":"/ˈpen.səl ˌʃɑːr.pə.nər/","ruler":"/ˈruː.lər/","rubber":"/ˈrʌb.ər/","calculator":"/ˈkæl.kjə.leɪ.tər/","compass":"/ˈkʌm.pəs/",
"classmate":"/ˈklæs.meɪt/","international":"/ˌɪn.tərˈnæʃ.ə.nəl/","overseas":"/ˈoʊ.vərˈsiːz/",
"activity":"/ækˈtɪv.ə.ti/","judo":"/ˈdʒuː.doʊ/","interview":"/ˈɪn.tər.vjuː/","help":"/help/","share":"/ʃer/",
"creative":"/kriˈeɪ.tɪv/","excited":"/ɪkˈsaɪ.tɪd/","smart":"/smɑːrt/","friendly":"/ˈfrend.li/","hardworking":"/ˌhɑːdˈwɜː.kɪŋ/","confident":"/ˈkɒn.fɪ.dənt/",
"bicycle":"/ˈbaɪ.sɪ.kəl/","pocket money":"/ˈpɑː.kɪt ˌmʌn.i/","poem":"/ˈpoʊ.əm/","remember":"/rɪˈmem.bər/","knock":"/nɑːk/","surround":"/səˈraʊnd/"
};
global.renderGrade6Unit1=global.Grade6UnitEngine.create({
 unit:1,title:"My New School",attributePrefix:"g6",exampleMode:"translation",ipa:IPA,
 ambiguousAnswers:{"reading-comprehension-5":"Không có đáp án sai để chọn"},
 contrast:{
  title:"Present Simple vs. Present Continuous",
  examples:[
   {label:"Thói quen · Present Simple",before:"She ",emphasis:"usually walks",after:" to school.",note:"Usually nói về điều xảy ra thường xuyên."},
   {label:"Đang diễn ra · Present Continuous",before:"Today, she ",emphasis:"is taking",after:" the bus.",note:"Today tạo sự đối lập với thói quen trong ví dụ này."}
  ],
  note:"Một trạng từ không tự quyết định thì. Cần xem câu mô tả thói quen, sự thật hay hành động đang diễn ra tại thời điểm nói."
 }
});
})(window);
