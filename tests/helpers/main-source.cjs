const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"../..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
// Inspect linked app sources in real document order, rather than assuming a megafile.
function mainSource(){
  const html=read("index.html");
  return html+"\n"+[...html.matchAll(/<script src="(app\/[^"?]+|core\/main-quiz-state\.js)(?:\?[^"]*)?"/g)]
    .map(m=>read(m[1])).join("\n");
}
module.exports={mainSource,read};
