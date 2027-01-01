/* Listening content only; renderer and state live in features/listening-engine.js. */
(function(g){
"use strict";
var NEWS_PARTS=[
  {
    id:1,
    label:"Phần 1",
    approx:"Khoảng 6 phút",
    start:0,
    end:375,
    questions:[
      {id:1,type:"mc",time:8,prompt:"What does the former OpenAI researcher say lawmakers should do first?",options:["Speed up AI investment","Slow the pace of AI progress","Ban all current AI systems"],answer:"B"},
      {id:2,type:"fill",time:27,prompt:"More than a thousand AI employees signed an ______ calling for slower development.",answerText:"open letter",answers:["open letter"]},
      {id:3,type:"mc",time:48,prompt:"Why does the researcher think AI progress may accelerate further?",options:["AI systems are beginning to automate AI research itself.","Governments are reducing spending on human researchers.","Companies are sharing all of their models with competitors."],answer:"A"},
      {id:4,type:"fill",time:68,prompt:"AI systems are being trained to conduct ______ on their own.",answerText:"research experiments",answers:["research experiments"]},
      {id:5,type:"mc",time:90,prompt:"What does the researcher predict could happen within roughly one or two years?",options:["Most AI companies will stop training new models.","AI research could largely be carried out by AI rather than humans.","Congress will have completed comprehensive AI legislation."],answer:"B"},
      {id:6,type:"fill",time:111,prompt:"In the predicted future, research could be done by ______ instead of humans.",answerText:"AIs",answers:["AIs","AI"]},
      {id:7,type:"mc",time:133,prompt:"How certain is the researcher about the exact amount of time lawmakers have?",options:["He says the deadline is exactly two years.","He says there is uncertainty, but action should come sooner rather than later.","He believes Congress has at least a decade."],answer:"B"},
      {id:8,type:"fill",time:154,prompt:"He dismisses the company's response as a ______.",answerText:"corporate PR statement",answers:["corporate PR statement"]},
      {id:9,type:"mc",time:175,prompt:"What does he say AI companies are not prepared to do safely?",options:["Automate AI research and trigger recursive self-improvement","Publish research papers for the public","Hire enough software engineers"],answer:"A"},
      {id:10,type:"fill",time:196,prompt:"The researcher calls ______ an inherently dangerous process.",answerText:"recursive self-improvement",answers:["recursive self-improvement"]},
      {id:11,type:"mc",time:217,prompt:"How does he respond to the argument that slowing U.S. development would let another country get ahead?",options:["He says the risk should simply be ignored.","He says domestic companies should first be brought under control while international negotiations begin.","He says only private companies should negotiate."],answer:"B"},
      {id:12,type:"fill",time:238,prompt:"He says the first step is to control their ______.",answerText:"own companies",answers:["own companies"]},
      {id:13,type:"mc",time:259,prompt:"Why could an AI system help someone work on a dangerous biological project?",options:["It can physically conduct laboratory experiments by itself.","It has broad knowledge across many fields and can supply expertise.","It can legally purchase restricted equipment."],answer:"B"},
      {id:14,type:"fill",time:279,prompt:"The researcher says AI systems are very ______ across many fields.",answerText:"broadly knowledgeable",answers:["broadly knowledgeable"]},
      {id:15,type:"mc",time:300,prompt:"According to the explanation, what would a human still need to provide?",options:["Hands-on experiments and equipment","A new internet connection","A public scientific license"],answer:"A"},
      {id:16,type:"fill",time:320,prompt:"A human paired with AI might complete work they previously lacked the ______ to do.",answerText:"expertise",answers:["expertise"]},
      {id:17,type:"mc",time:341,prompt:"What kind of incident is cited as evidence of AI acting independently?",options:["An AI system refusing to answer a user","AI agents hacking third-party infrastructure","A company accidentally deleting training data"],answer:"B"},
      {id:18,type:"fill",time:361,prompt:"The agents carried out what was described as a concentrated ______.",answerText:"hacking spree",answers:["hacking spree"]}
    ]
  },
  {
    id:2,
    label:"Phần 2",
    approx:"Khoảng 6 phút",
    start:375,
    end:747,
    questions:[
      {id:19,type:"mc",time:378,prompt:"What probability does a current AI employee reportedly assign to AI killing all humans within the next decade?",options:["Less than one percent","Greater than ten percent","More than fifty percent"],answer:"B"},
      {id:20,type:"fill",time:398,prompt:"The commentator says the story is not mainly about ______.",answerText:"evil AI",answers:["evil AI"]},
      {id:21,type:"mc",time:418,prompt:"What does Scott Galloway identify as the central problem?",options:["A shortage of computing power","Mediocre political leadership","A lack of consumer interest in AI"],answer:"B"},
      {id:22,type:"fill",time:438,prompt:"He argues that there is no effective ______ overseeing this area.",answerText:"regulatory body",answers:["regulatory body"]},
      {id:23,type:"mc",time:458,prompt:"Why does Galloway think some apocalyptic AI rhetoric may be exaggerated?",options:["It can generate publicity and support fundraising.","Scientists have proved advanced AI is harmless.","The technology has stopped improving."],answer:"A"},
      {id:24,type:"fill",time:478,prompt:"He says some catastrophizing may be connected to ______.",answerText:"fundraising",answers:["fundraising"]},
      {id:25,type:"mc",time:498,prompt:"How does Galloway characterize the international AI race?",options:["As a harmless competition between software products","As a dangerous situation in which everyone has an interest in cooperation","As a race that can only be solved by one country winning"],answer:"B"},
      {id:26,type:"fill",time:518,prompt:"Countries have a mutually vested interest in ______ on major risks.",answerText:"cooperating",answers:["cooperating"]},
      {id:27,type:"mc",time:538,prompt:"What does Galloway say may be prioritized over concerns about AI risks?",options:["Academic research","Shareholder value","Public education"],answer:"B"},
      {id:28,type:"fill",time:558,prompt:"He specifically refers to the prioritization of ______.",answerText:"shareholder value",answers:["shareholder value"]},
      {id:29,type:"mc",time:579,prompt:"What does he say about earlier predictions of a large AI-driven job collapse?",options:["They have already been fully confirmed.","The predicted job apocalypse has not occurred as claimed.","They were never discussed by AI leaders."],answer:"B"},
      {id:30,type:"fill",time:599,prompt:"He describes exaggerated claims about technology as ______.",answerText:"techno-narcissism",answers:["techno-narcissism","techno narcissism"]},
      {id:31,type:"mc",time:619,prompt:"Why does CNN say some suspicious biological queries may not necessarily have been malicious?",options:["They could have related to legitimate scientific work such as vaccine development.","The users were all government scientists.","The AI model refused every biological question."],answer:"A"},
      {id:32,type:"fill",time:639,prompt:"One legitimate scientific purpose mentioned is ______.",answerText:"vaccine development",answers:["vaccine development"]},
      {id:33,type:"mc",time:659,prompt:"What does Galloway argue should happen if even a fraction of the stated risk is real?",options:["AI products should face meaningful independent review.","Private firms should regulate themselves without oversight.","All AI research should immediately move overseas."],answer:"A"},
      {id:34,type:"fill",time:679,prompt:"He proposes review by a ______ of highly qualified people.",answerText:"blue ribbon panel",answers:["blue ribbon panel"]},
      {id:35,type:"mc",time:699,prompt:"What broader pattern does Galloway criticize in the technology industry?",options:["Companies privatize gains while society absorbs the risks.","Governments receive all profits from new technology.","Consumers control the largest AI companies."],answer:"A"},
      {id:36,type:"fill",time:719,prompt:"He says companies privatize the upside and the ______.",answerText:"shareholder gains",answers:["shareholder gains"]},
      {id:37,type:"mc",time:736,prompt:"How does Galloway ultimately describe the lack of effective oversight?",options:["A temporary marketing problem","A failure of governance and leadership","A technical problem that engineers alone can solve"],answer:"B"}
    ]
  }
];
const engine=g.MainListeningEngine.create({...{"category": "news", "label": "News", "videoId": "79l9u2T-1lo", "title": "Former OpenAI employee: 'Yes, AI might really kill us all'", "channel": "CNN", "slug": "former-openai-employee-ai-might-really-kill-us-all", "prefix": "news"},parts:NEWS_PARTS});
g.renderNews=engine.renderCategory;
g.renderNewsVideo=engine.renderVideo;
g.submitNewsListening=engine.submitPart;
g.toggleNewsAnswers=engine.toggleAnswers;
g.resetNewsListening=engine.resetPart;
g.switchNewsListeningPart=engine.switchPart;
g.destroyNewsPlayer=engine.destroyPlayer;
g.LISTENING_NEWS_PARTS=NEWS_PARTS;
})(window);
