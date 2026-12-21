const fs=require("node:fs"), assert=require("node:assert/strict"),vm=require("node:vm");
process.chdir(require('node:path').resolve(__dirname,'../../dist/edition22'));
const file=f=>fs.readFileSync(f,'utf-8'),source=f=>file(f+'.js');
const assets=new Set(fs.readdirSync('../art').map(d=>d.replace('.webp','')));
const foley=new Set(Array.from(source("foley").matchAll(/case '([^']+)'/g),m=>m[1]));
const anchors={"start3": 1, "start10": 1, "outside6": 1, "outside9": 1, "turn2": 1, "turn7": 1, "door1": 1, "turn5": 1, "door40": 1, "door27": 1, "wet20": 1, "towel7": 1, "peg3": 1, "peg9": 1, "peg12": 1, "tag13": 1, "tag23": 1, "tie6": 1, "tie9": 1, "tie16": 1, "food9": 1, "food12": 1, "rice2": 1, "machine9": 1, "machine23": 1, "machine25": 1, "wellCheck4": 1, "wellCheck6": 1, "wellCheck9": 1, "well4": 1, "flight7": 1, "computer21": 1, "teach6": 1, "camera10": 1, "photo5": 1, "bed4": 1, "floor4": 1, "sleep9": 1, "sleep17": 1, "awake2": 1, "asleep2": 1, "morning11": 1, "quilt2": 1, "tea4": 1, "pour7": 1, "drink5": 1, "thirst1": 1, "story2": 1, "story5": 1, "story6": 1, "flood1": 1, "listen1": 1, "listen3": 1, "listen9": 1, "spring8": 1, "spring16": 1, "work20": 1, "dig1": 1, "dig5": 1, "dig21": 1, "dig36": 1, "dig37": 1, "mountain13": 1, "mountain15": 1, "stay14": 1, "stay26": 1, "caller6": 1, "shut7": 1, "recall2": 1, "letters7": 1, "address9": 1, "hot3": 1, "hot7": 1, "threshold34": 1, "god54": 1, "god59": 1, "liar5": 1, "believe6": 1, "gift26": 1, "gift33": 1, "gift43": 1, "gift53": 1, "leave2": 1, "leave5": 1, "leave7": 1, "phone2": 1, "phone21": 1, "broadcast7": 1, "noon4": 1, "run16": 1, "run24": 1, "tell28": 1, "lost14": 1, "calls16": 1, "town15": 1, "echo7": 1, "echo22": 1, "bad1.10": 1, "bad2.3": 1, "bad2.10": 1, "bad2.12": 1, "bad2.14": 1, "bad2.15": 1, "bad2.20": 1, "bad2.25": 1, "bad2.29": 1, "bad3.9": 1, "bad3.11": 1, "bad3.17": 1, "bad3.22": 1, "bad3.26": 1, "bad4.2": 1, "bad4.8": 1, "bad5.5": 1, "bad5.11": 1, "bad6.4": 1, "bad6.9": 1, "bad6.12": 1, "bad6.20": 1, "bad6.22": 1, "bad6.23": 1, "bad7.2": 1, "bad7.6": 1, "bad7.11": 1, "bad7.13": 1, "bad8.3": 1, "bad8.4": 1, "bad8.18": 1, "bad9.1": 1, "bad9.6": 1, "bad9.13": 1, "bad9.18": 1, "bad9.19": 1, "bad9.21": 1, "bad9.24": 1, "bad10.1": 1, "bad10.5": 1, "bad10.16": 1, "bad10.17": 1, "bad10.19": 1, "bad10.23": 1, "bad11.2": 1, "bad11.8": 1, "bad11.15": 1, "bad11.16": 1, "bad11.26": 1, "bad12.8": 1, "bad12.22": 1, "bad12.30": 1, "bad13.5": 1, "bad13.10": 1, "bad14.11": 1, "bad14.23": 1, "bad14.24": 1, "bad12.1": 1, "bad2.30": 1, "dig40": 1, "keep12": 1};
const document={getElementById:id=>({getContext:()=>({})})};
const ctx=vm.createContext({document,app:{dataset:{mode:'play'}},state:null});
for(const f of ['manuscript','routes','direction','locations','first','night','hill','return','endings','stage','cinema'])vm.runInContext(source(f),ctx,{filename:f});
const {scenes,shot,settingFor,keyOf,houseViews,getCue,cuts,takes,cueSheet,setAssets,fallingRain,ambience}=vm.runInContext('({scenes,shot,settingFor,keyOf,houseViews,getCue,cuts,takes,cueSheet,setAssets,fallingRain,ambience})',ctx);
const {cutImages,exposures,sightlines,audibleBeats}=vm.runInContext('({cutImages,exposures,sightlines,audibleBeats})',ctx);
const archived=JSON.parse(file('../../checks/edition22/original-actions.json'));
const readingCuts=new Set(Object.keys(archived).filter(k=>typeof archived[k]==='string'));
assert.equal(readingCuts.size,85);
assert.equal([...readingCuts].filter(k=>k.startsWith('bad')).length,42);
for(const file of Object.values(cutImages))assert(assets.has(file),file);
for(const key of Object.keys({...cutImages,...exposures,...sightlines,...audibleBeats}))assert(readingCuts.has(key),key);
let lines=0,states=0,events=0,keys=new Set(),arts=new Set(),fx=new Set(),picks=new Set(),changes=0;
assert.deepEqual(Object.keys(cuts).sort(),Object.keys(scenes).sort());
function asset(a,k){
 if(a==='black')return;arts.add(a);
 assert(assets.has(a),k+' missing '+a);
}
for(const [id,scene] of Object.entries(scenes)){
 lines+=scene.pages.length;changes+=takes[id].length;
 assert(takes[id][0][0]===1);
 let prev=0;
 for(const [page,art] of takes[id]){
  assert(page>prev&&page<=scene.pages.length,id+' '+page+' invalid '+scene.pages.length);prev=page;
 }
 for(let ptr=0;ptr<scene.pages.length;ptr++)for(let i=0;i<16;i++){
  const x=ctx.state={id,ptr,flags:{rice:!!(i&1),tea:!!(i&2),asleep:!!(i&4),bed:!!(i&8)}},k=keyOf(x),a=shot(x),s=settingFor(x,a),cue=getCue(x)[0];
  states++;keys.add(k);asset(a,k);
  if(s){
   assert(Array.isArray(s.view)||Object.hasOwn(houseViews,s.view),k+' bad view '+s.view);
   for(const n of setAssets(s))asset(n,k);
  }
  if(!i){
   assert.equal(readingCuts.has(k),!!scene.pages[ptr].cut,k+' reading cut');
   assert(!Object.hasOwn(scene.pages[ptr],'action'),k+' instruction leaked');
   if(scene.pages[ptr].cut)picks.add(k);
   if(k==='turn5')assert(s?.parts.includes('front')&&s?.parts.includes('aside'));
   if(k==='tag13')assert.equal(s?.focus,'talisman');
   if(k==='pour7')assert.equal(s?.base,'p3-empty');
   if(k==='listen3')assert.equal(s?.base,'p3-window');
   if(k==='echo22')assert.equal(s?.base,'rEmpty');
  }
  if(['outside','start','orient'].includes(id)||k==='turn1')assert(a!=='vertical'&&!s?.parts.includes('front'),k+' spoiler');
  if(k==='turn2')assert(s.base==='house-downhill'&&s.parts.includes('front'));
  if(id==='liar2'||id==='liar'&&ptr>=2||id==='bad5')assert(fallingRain(x)&&ambience()===0,k+' rain must be silent');
  if(id==='bad3'||id==='truck'&&ptr>=26||id==='mountain'&&ptr>=12)assert(!fallingRain(x)&&ambience()===0,k+' dry period');
  if(cue&&cue!=='-'){
   if(!i)events++;
   for(const n of cue.split('+')){
    assert(foley.has(n)||['ring3','twoBreaths'].includes(n),k+' unknown '+n);fx.add(n)
   }
  }
 }
}
for(const k of readingCuts)assert(picks.has(k),k+' missing cut');
for(const k of Object.keys(anchors))assert(cueSheet[k],k+' missing cue');
for(const k of Object.keys(cueSheet))assert(keys.has(k),k+' orphan cue');
for(const f of ['stage.css','locations.css','cinema.css'])for(const m of file(f).matchAll(/\.\.\/art\/([^() ]+)\.webp/g))asset(m[1],f);
console.log({scenes:Object.keys(scenes).length,lines,states,changes,events,assets:arts.size,foley:fx.size,cues:Object.keys(cueSheet).length,anchors:Object.keys(anchors).length,requiredInputs:0,passive:picks.size});
// What may be visible to a first-time player at specific discoveries.
const paint=(id,p,flags={})=>{
 const x={id,ptr:p-1,flags};
 const frame=shot(x);return settingFor(x,frame)?.base||frame;
};
for(const [id,frames] of Object.entries({
 door:{4:'rev-yard',41:'rev-brace'},wet:{3:'rev-brace',25:'rev-yard'},
 peg:{5:'rev-child'},rice:{8:'rev-fists',10:'rev-palms'},computer:{14:'rev-shoe',21:'rev-pc'},
 camera:{10:'house-entrance',11:'house-entrance'},photo:{6:'rev-ceiling'},
 kind:{4:'rev-held',7:'rev-held'},curse:{3:'rev-knee'},story:{4:'rev-cuff'},recall:{2:'rev-cuff'},
 mountain:{13:'rev-depot',15:'rev-depot',16:'rev-rock'},god:{48:'house-downhill-still',55:'house-downhill-still'},
 list:{2:'rev-stairs',6:'rev-neighbor',9:'rev-grin'},
 run:{17:'rev-bridge'},truck:{3:'rev-truck',9:'rev-wettruck',27:'d-seat',30:'rev-splinter'},
 homeAgain:{4:'rev-shoe'},vow:{20:'rev-hair'},bye:{4:'r32-shelf',5:'r32-shoes',6:'r32-sand',7:'house-entrance'},another:{4:'rev-call',16:'rev-listen',21:'rev-listen',22:'r32-pair',23:'r32-pair',27:'r32-pair'},
 bad3:{1:'rev-rock'},bad7:{3:'rev-child',12:'rev-grown'},bad14:{29:'rev-doorway'}
}))for(const [p,expected] of Object.entries(frames))assert.equal(paint(id,+p),expected,id+' / '+p);
for(let p=1;p<20;p++)assert(!['rev-hair','d-hair'].includes(paint('vow',p)));
const files=fs.readdirSync('.').filter(v=>/\.(css|js)$/.test(v)),html=file('../index.html');
for(const f of files)assert(html.includes('edition22/'+f+'?'),f);
const text=files.map(file).concat([1,2,3,4].map(n=>'rev-cam'+n)).join('\n');
assert(!/guideRing|gestureHelp|tapGesture|setupGestures|stayPlate|tapMode|操作を完了|絵の操作|ボタンでも操作/.test(text+html),'retired control');
assert(!/id="act"|id="hand"|gesture\.js/.test(html));
// Share still offers long-press to save a generated image. Reading must not require it.
assert(!/長押し|絵かボタン|光の輪/.test(source('play')+source('cinema')+source('manuscript')));
const revised=fs.readdirSync('../art').filter(f=>/^rev-|^house-downhill-still/.test(f));
for(const art of assets)if(art.startsWith('p3-')&&!['p3-basin','p3-blink'].includes(art))assert(arts.has(art),'unused '+art);
for(const name of revised){
 assert.equal(fs.readFileSync('../art/'+name).toString('ascii',8,12),'WEBP');
 assert(text.includes(name.slice(0,-5))||arts.has(name.slice(0,-5)),'unreferenced '+name);
}
for(const entry of text.matchAll(/url\(["']?(?:\.\.\/)?art\/([\w-]+)\.webp["']?\)/g))asset(entry[1],entry[0]);
assert(!fs.readdirSync('../').some(n=>/^(?:sample22|gallery-qa|screen-check22|verify22)/.test(n)));
console.log('Discovery ordering, approved continuity frames, CSS assets, '+revised.length+' new art files and production entrypoint passed.');
