/* Listening content only; renderer and state live in features/listening-engine.js. */
(function(g){
"use strict";
var PARTS=[
  {
    id:1,
    label:"Phần 1",
    approx:"Khoảng 5–6 phút",
    start:0,
    end:348,
    questions:[
      {id:1,type:"mc",time:0,prompt:"What problem does the narrator introduce at the beginning?",options:["People set goals that are too easy.","There is a gap between who people are and who they want to be.","People spend too much time choosing hobbies."],answer:"B"},
      {id:2,type:"mc",time:19,prompt:"Which activity is contrasted with actually doing a hobby?",options:["Reading more","Learning a language","Browsing Reddit"],answer:"C"},
      {id:3,type:"mc",time:39,prompt:"What often happens after people initially succeed at changing themselves?",options:["They permanently lose interest in the goal.","They slip back into their old ways.","They choose a more difficult goal immediately."],answer:"B"},
      {id:4,type:"fill",time:58,prompt:"The narrator stresses that change is ______.",answerText:"hard",answers:["hard"]},
      {id:5,type:"mc",time:78,prompt:"What does the jungle analogy mainly show about making decisions and taking action?",options:["It can require energy and effort.","It becomes impossible in adulthood.","It depends mainly on motivation."],answer:"A"},
      {id:6,type:"fill",time:96,prompt:"When a behavior begins, it creates rough, ______ through the undergrowth.",answerText:"improvised trails",answers:["improvised trails"]},
      {id:7,type:"mc",time:113,prompt:"What happens to a repeatedly used mental path over time?",options:["It disappears when the brain gets bored.","It develops from a path into a street and eventually a highway.","It becomes harder to use because it requires more attention."],answer:"B"},
      {id:8,type:"fill",time:149,prompt:"To understand how brain highways are built, the narrator distinguishes between ______.",answerText:"routines and habits",answers:["routines and habits"]},
      {id:9,type:"mc",time:167,prompt:"Which example is used to illustrate a routine?",options:["Cooking a favorite dish with familiar ingredients and steps","Unlocking a phone whenever it appears","Buying food even when you are not hungry"],answer:"A"},
      {id:10,type:"fill",time:189,prompt:"The wise planner is responsible for strategizing and ______.",answerText:"mental calculations",answers:["mental calculations"]},
      {id:11,type:"mc",time:205,prompt:"What can the wise planner make a person do?",options:["Choose actions that support a future outcome even if they are uncomfortable","Avoid any behavior that takes physical effort","Act only when an immediate reward is available"],answer:"A"},
      {id:12,type:"fill",time:218,prompt:"Habits are sequences of actions carried out ______.",answerText:"without thinking",answers:["without thinking"]},
      {id:13,type:"mc",time:231,prompt:"What is the main function of a trigger in a habit?",options:["It signals the brain to begin a behavior.","It evaluates several long-term outcomes.","It makes the action physically easier."],answer:"A"},
      {id:14,type:"fill",time:262,prompt:"The impulsive toddler responds to your ______.",answerText:"immediate desires",answers:["immediate desires"]},
      {id:15,type:"mc",time:280,prompt:"Why does the toddler choose the familiar 'easy road' in the brain?",options:["It expects a familiar rewarding result.","It wants to plan for distant goals.","It tries to avoid all repeated behavior."],answer:"A"},
      {id:16,type:"fill",time:300,prompt:"Bad habits are reinforced by ______ associated with an action.",answerText:"rewarding feelings",answers:["rewarding feelings"]},
      {id:17,type:"fill",time:333,prompt:"The brain can outsource ______ tasks to habits.",answerText:"mundane and repetitive",answers:["mundane and repetitive"]}
    ]
  },
  {
    id:2,
    label:"Phần 2",
    approx:"Khoảng 5–6 phút",
    start:348,
    end:691,
    questions:[
      {id:18,type:"mc",time:350,prompt:"What approach does the narrator recommend when introducing a new behavior?",options:["Focus on small changes rather than ambitious ones.","Rely on willpower until the behavior becomes automatic.","Change several major areas of life at the same time."],answer:"A"},
      {id:19,type:"fill",time:370,prompt:"One way to make change easier is to create ______ and then turn them into habits.",answerText:"new routines",answers:["new routines"]},
      {id:20,type:"mc",time:389,prompt:"Why should a vague goal such as getting fitter be broken down?",options:["To make the action clear, specific and manageable","To make the long-term goal more impressive","To remove the need for any trigger"],answer:"A"},
      {id:21,type:"fill",time:408,prompt:"A concrete example of a small action is doing ______ every morning.",answerText:"ten squats",answers:["ten squats","10 squats"]},
      {id:22,type:"mc",time:427,prompt:"Which of the following can serve as a trigger?",options:["Only a particular time of day","Only a visual object","A visual cue, a time, a place, or a combination of them"],answer:"C"},
      {id:23,type:"fill",time:447,prompt:"The action should always begin in a ______.",answerText:"specific context",answers:["specific context"]},
      {id:24,type:"mc",time:468,prompt:"What does the home-workout example recommend?",options:["Changing the place and time every day","Using the same gear, place and time and repeating the action regularly","Increasing the number of exercises before creating a trigger"],answer:"B"},
      {id:25,type:"fill",time:492,prompt:"Many desired habits provide less ______ than wasting time online.",answerText:"instant gratification",answers:["instant gratification"]},
      {id:26,type:"mc",time:510,prompt:"How does the narrator suggest making a new action easier to repeat?",options:["Make the behavior itself more enjoyable.","Give yourself a large reward every time.","Wait until motivation is very high."],answer:"A"},
      {id:27,type:"fill",time:532,prompt:"The time required to establish a habit may depend partly on a person's ______.",answerText:"stress levels",answers:["stress levels"]},
      {id:28,type:"mc",time:548,prompt:"What does the narrator say about the time needed for a new habit to become automatic?",options:["It is almost always two weeks.","It can range widely, from about 15 to 250 days.","It is fixed once the trigger is chosen."],answer:"B"},
      {id:29,type:"fill",time:566,prompt:"According to the narrator, starting is the ______.",answerText:"easy part",answers:["easy part"]},
      {id:30,type:"mc",time:586,prompt:"What broader message follows the statement that there are no 'silver bullets' for change?",options:["Change is possible regardless of age, and even small improvements count.","Only young people can build new habits reliably.","A habit is successful only if it completely transforms your life."],answer:"A"},
      {id:31,type:"fill",time:602,prompt:"In the conclusion, change is described as ______, not a destination.",answerText:"a direction",answers:["a direction"]},
      {id:32,type:"mc",time:625,prompt:"What is the main purpose of the habit journal described near the end?",options:["To track progress toward a desired behavior","To replace the need for routines","To compare users with other people"],answer:"A"},
      {id:33,type:"fill",time:644,prompt:"During the guided process, users receive ______ and reflect on their progress.",answerText:"helpful pointers",answers:["helpful pointers"]},
      {id:34,type:"mc",time:668,prompt:"How is the journal physically described?",options:["As a digital-only workbook","As a cloth-bound book with a hardcover and illustrations","As a loose collection of printable pages"],answer:"B"}
    ]
  }
];
const engine=g.MainListeningEngine.create({...{"category": "entertainment", "label": "Entertainment", "videoId": "75d_29QWELk", "title": "Change Your Life – One Tiny Step at a Time", "channel": "Kurzgesagt – In a Nutshell", "slug": "change-your-life-one-tiny-step-at-a-time", "prefix": "ent"},parts:PARTS});
g.renderListeningHome=g.MainListeningEngine.renderListeningHome;
g.renderEntertainment=engine.renderCategory;
g.renderEntertainmentVideo=engine.renderVideo;
g.submitEntertainmentListening=engine.submitPart;
g.toggleEntertainmentAnswers=engine.toggleAnswers;
g.resetEntertainmentListening=engine.resetPart;
g.switchEntertainmentPart=engine.switchPart;
g.destroyEntertainmentPlayer=engine.destroyPlayer;
g.seekEntertainmentQuestion=engine.seekQuestion;
g.LISTENING_ENTERTAINMENT_PARTS=PARTS;
})(window);
