'use strict';
// Keep the original background still. Register a small expression atlas to its painted eyes.
const faceRects = {
  hero:     [1060,65,354, .52,.446,.69],
  vertical: [267,245,420, .52,.446,.69],
  inside:   [759,105,420, .50,.397,.64],
  night:    [584,200,552, .42,.439,.68]
};
const darkPaths={lock:1,photo:2,mountain:3,resident:4,list:4,liar:5,liar2:5,phone:6,broadcast:6,noon:7,bell:7,tell:8};
const goldPath=new Set(['town','lost','calls','mom','homeAgain','years','echo','vow']);
// 0 closed, 2 amused, 3 hurt, 4 watchful, 5 an unnatural grin.
// Leave the unpainted portrait in place between specific reactions.
const moods={
 turn:[-1,-1],door:[3,3,3,-1,-1,4,-1],wet:[-1,-1,1,2,-1],
 towel:[0],dry:[0,2,2,0,-1,3],wait:[3,-1,3,3],tag:[-1,-1,-1,4],tie:[-1,4],
 food:[-1,-1,2,-1,1,1],rice:[-1,-1,2,2],ate:[-1,1,2,2],alone:[-1,3,1,3,3],
 machine:[-1,1,-1,2,-1,-1,-1,2,-1,-1,4,4],flight:{7:2},computer:[-1,1,2],teach:[1,4,3],
 camera:[1,4,4,4,3],past:[-1,-1,3,1,3,-1,0,0,-1,4,2],bed:[2,0],floor:[3],sleep:[0],
 tea:[1,-1,-1,1],pour:[-1],drink:[0,0,2,2],thirst:[3,3,3,3],story:[1,-1,2,1],
 same:[-1,4,4],doubt:[-1,1,4],listen:[-1,4,4,-1],kind:[1,-1,3,0,3],
 curse:[-1,-1,3,0],weather:[-1,1,3,4],faith:[1,4],thanks:[1,2],meet:[1,2],atheist:[4,4,-1],
 work:{0:2,15:4},dig:{18:3,19:3,20:4,21:4,22:4},stay:{3:3,4:-1,5:0},porch:{1:4},
 bye:{1:1,2:0,4:0,6:2,7:0,9:2,16:1,18:2},memory:[-1,-1,4],forgot:[-1,4],
 name:[-1,1,4,4,4],recall:[4,-1,1,4,-1],askName:[-1,1],
 god:{1:4,2:4,3:4,4:-1,5:-1,6:-1,7:3,9:1,10:4,11:4,12:4,13:0,14:0,15:1,16:1},
 believe:[4,-1,3,3,0,1,3,3],resident:[0,2,-1,3,-1,3,3,0,3,3,3],gift:[0,2,2,2,4,-1,3,4,-1,4,4,3],
 promise:[0,-1,4,-1,4,1,4,-1,2],liar:[-1,4,4]
};
function register(){
 const scene=$('world').lastElementChild;
 if(!scene||!width||!height)return;
 const portrait=width<height;
 const name=portrait&&placeArt==='hero'?'vertical':placeArt;
 const isTall=name==='vertical'||(placeArt==='cover'&&portrait);
 const square=/^end(9|1[0-4])$/.test(name);
 const w=square?508:isTall?941:1672,h=square?508:isTall?1672:941;
 let ax=.5,ay=.5,scale=Math.max(width/w,height/h);
 if(name==='lore'&&app.classList.contains('daytime'))ax=.595;
 if(name==='hero'){ax=.68;ay=.25}
 if(name==='vertical')ay=.25;
 if(name==='cover'){ax=portrait?.5:.63;ay=portrait?.45:.47}
 if(name==='inside'){ax=.58;ay=.32}
 if(name==='inside'&&state?.id==='recall'){ax=.515;ay=.32}

 if(name==='night'){ax=.53;ay=.48}
 if(portrait&&['night','inside'].includes(name)){
  scale=Math.max(width/w,height/h*(name==='night'?.73:.85));ay=0;
 }
 if(portrait&&/^end[1-8]$/.test(name)){
  scale=Math.max(width/w,height/h*.68);ay=.08;ax=name==='end8'?.56:name==='end5'?.406:.5
 }
 if(portrait&&name==='dawn'){scale=Math.max(width/w,height/h*.69);ay=0}
 if(square&&portrait){scale=Math.max(width/w,height/h*.78);ay=.08;ax=name==='end13'?.87:.5}
 if(name==='last'&&portrait){scale=Math.max(width/w,height/h*.7);ay=.24}
 const dw=Math.round(w*scale),dh=Math.round(h*scale);
 const left=Math.round((width-dw)*ax),top=Math.round((height-dh)*ay);
 layout={left,top,dw,dh,name};
 if(name==='cover'&&app.dataset.mode==='home'){
  // Bind the title and both ear overlays to the same scaled painting.
  app.style.setProperty('--earTop',Math.round(top+dh*.43)+'px');
  app.dataset.poster=portrait?'tall':'wide'
 }
 scene.style.backgroundSize=dw+'px '+dh+'px';
 scene.style.backgroundPosition=left+'px '+top+'px';
 scene.style.backgroundRepeat='no-repeat';
 dogMotion.sync(scene,layout);
 const trim=scene.querySelector('.insidePatch');
 if(trim)Object.assign(trim.style,{left:left+'px',top:top+'px',width:dw+'px',height:dh+'px'});
 let face=scene.querySelector('.face');
 if(face?.dataset.asset!==name){
  face?.remove();faceLayer(scene,name);face=scene.querySelector('.face');
 }
 if(face){
  const [x,y,side]=faceRects[name];
  face.style.cssText+= ';left:'+(left+x*dw/w)+'px;top:'+(top+y*dh/h)+'px;width:'+(side*dw/w)+'px;height:'+(side*dh/h)+'px';
  if(face.dataset.mood===undefined)expression();
 }
 weatherMask=null;
 if(name==='inside'||name==='night'){
  const path=new Path2D();
  const rects=name==='inside'?[[.28,.09,.122,.35],[.685,.05,.313,.35],[.924,.35,.075,.38]]:[[.705,.005,.295,.36],[.2,.005,.085,.18]];
  for(const [x,y,w2,h2] of rects)path.rect(left+dw*x,top+dh*y,dw*w2,dh*h2);
  weatherMask=path;
 }
}
let faceClock=0,faceFrame=0,beatTimers=[],layout=null,weatherMask=null;
let perfToken=0;
function stopLine(){
 ++perfToken;
 clearTimeout(faceClock);
 cancelAnimationFrame(faceFrame);
}
// Each atlas has its own camera crop. Align to the pupils and mouth once, never move the background.
const crop={
 vertical:[6,24,288,273],
 inside:[9,5,270,268],
 night:[41,59,196,202]
};
function faceLayer(scene,name){
 const rect=faceRects[name];if(!rect)return;
 const face=document.createElement('div');face.className='face';
 face.dataset.asset=name;
 for(const part of ['mood','lid','lip']){
  const layer=document.createElement('canvas');layer.width=layer.height=384;
  layer.className=part;face.append(layer);
 }
 face.style.setProperty('--cx',rect[3]*100+'%');
 face.style.setProperty('--ey',rect[4]*100+'%');
 face.style.setProperty('--my',rect[5]*100+'%');
 face.style.setProperty('--fy',(rect[4]+rect[5])*50+'%');
 scene.append(face);
}
// Static expressions use the original six frames. The extra four-by-four drawings
// supply eyelid positions, Japanese mouth shapes, and a progression into a grin.
function paintPose(ctx,pose,asset,sheet,motion,alpha=1){
 if(pose===null||alpha<=0)return;
 const original=pose>=16,frameId=original?pose-16:pose;
 const src=original?sheet:motion;
 if(!src?.naturalWidth)return;
 const cols=original?3:4,rows=original?2:4;
 const w=src.naturalWidth/cols,h=src.naturalHeight/rows;
 const [x,y,cw,ch]=original?[0,0,300,300]:crop[asset];
 ctx.globalAlpha=alpha;
 ctx.drawImage(src,frameId%cols*w+1,Math.floor(frameId/cols)*h+1,w-2,h-2,x*1.28,y*1.28,cw*1.28,ch*1.28);
 ctx.globalAlpha=1;
}
// Mouth key poses are shared between a full phrase. Keep the jaw open between
// adjacent vowels. Give commas, stops and an unfinished thought their own rests.
function lineFrames(text){
 const kana=['あかさたなはまやらわがざだばぱぁゃ','いきしちにひみりぎじぢびぴぃ','うくすつぬふむゆるぐずづぶぷゅぅ','えけせてねへめれげぜでべぺぇ','おこそとのほもよろをごぞどぼぽょぉ'];
 const shapes=[6,10,8,6,9],other=[6,5,8,5,6,9,6,5];
 const line=text.replace(/<ruby>[^<]*<rt>(.*?)<\/rt><\/ruby>/g,'$1')
   .replace(/<[^>]*>|[「」『』（）　 ]/g,'').replace(/…+/g,'…').replace(/―+/g,'―')
   .replaceAll('入って','はいって').replaceAll('言った','いった')
   .replaceAll('教えた','おしえた').replaceAll('前足','まえあし').replaceAll('土地','とち').replaceAll('昔','むかし').replaceAll('村','むら')
   .replaceAll('雨','あめ').replaceAll('降り','ふり').replaceAll('続い','つづい').replaceAll('気','き').replaceAll('変わ','かわ')
   .replaceAll('耳','みみ').replaceAll('手','て').replaceAll('底','そこ').replaceAll('麦茶','むぎちゃ').replaceAll('目','め')
   .replaceAll('寝ま','ねま').replaceAll('起こ','おこ').replaceAll('起き','おき').replaceAll('返事','へんじ').replaceAll('昼','ひる')
   .replaceAll('山の家','やまのいえ').replaceAll('米の中にも','こめのなかにも').replaceAll('米が','こめが')
   .replaceAll('明日','あした').replaceAll('私','わたし').replaceAll('誰','だれ').replaceAll('神様','かみさま')
   .replaceAll('13日','じゅうさんにち').replaceAll('3日','みっか').replaceAll('今日','きょう').replaceAll('10日','とおか').replaceAll('聞','き')
   .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const keys=[[0,null],[110,4]];
 let time=110,previous=4,syllable=0;
 function hold(pose,ms){time+=ms;keys.push([time,pose]);previous=pose}
 for(const ch of line){
  const punctuation={'、':380,'。':620,'…':870,'？':620,'！':530,'―':520,'\n':520};
  if(punctuation[ch]){
   if(previous!==4){if(previous!==5)hold(5,88);hold(4,118)}
   hold(4,punctuation[ch]);syllable=0;continue;
  }
  if('ゃゅょ'.includes(ch)){if(keys.length>2)keys.pop();time=keys.at(-1)[0]}
  if('んっー'.includes(ch)){hold(ch==='ー'?previous:4,ch==='っ'?180:234);continue}
  const k=kana.findIndex(group=>group.includes(ch));
  const target=k<0?other[syllable%other.length]:shapes[k];
  const bilabial='まみむめもばびぶべぼぱぴぷぺぽ'.includes(ch);
  if(bilabial&&previous!==4)hold(4,106);
  if(previous===4&&target!==5)hold(5,82);
  const span=k<0?345:233+19*(syllable%3);
  // Repeat vowels share one opening. The tongue carries the next syllable.
  hold(target,Math.round(span*.68));
  hold(target,Math.round(span*.32));
  syllable++;
 }
 if(previous!==4){hold(5,114);hold(4,125)}
 hold(null,180);
 return keys;
}
function drawSequence(layer,keys,at,asset,sheet,motion){
 if(!keys.length)return;
 let i=0;
 while(i<keys.length-1&&at>=keys[i+1][0])i++;
 const [time,a]=keys[i],next=keys[i+1];
 const ctx=layer.getContext('2d');
 const b=next?.[1]??null;
 const linear=next?Math.max(0,Math.min(1,(at-time)/(next[0]-time))):0;
 const mix=layer.className==='lip'?linear*linear*(3-2*linear):linear;
 ctx.clearRect(0,0,384,384);
 paintPose(ctx,a,asset,sheet,motion,b===null?1-mix:1);
 if(b!==null&&a!==b)paintPose(ctx,b,asset,sheet,motion,mix);
 layer.dataset.pose=a===null?'base':String(a);
}
// A blink belongs to the visible pair of eyes. Turning a page only replaces
// the dialogue track. Keep the lid timer and even a half-finished blink.
let blinkTrack=null;
function stopBlink(){
 const run=blinkTrack;
 if(!run)return;
 blinkTrack=null;
 clearTimeout(run.timer);
 cancelAnimationFrame(run.frame);
 run.layer.getContext('2d').clearRect(0,0,384,384);
 run.layer.dataset.pose='base';
}
function stopPerformance(){
 stopLine();
 stopBlink();
}
function startBlink(layer,asset,atlas,motion){
 if(blinkTrack?.layer===layer)return;
 stopBlink();
 const run=blinkTrack={layer,timer:0,frame:0};
 layer.dataset.pose='base';
 const atDoor=state.id==='bye'&&state.ptr===0;
 let keys,elapsed,last,followUp=false,first=true;
 const active=()=>blinkTrack===run;
 const visible=()=>active()&&layer.isConnected&&app.dataset.mode==='play'&&prefs.dogMotion&&!document.hidden;
 function schedule(ms){
  run.timer=setTimeout(begin,ms);
 }
 function begin(){
  if(!active())return;
  if(!visible()){stopBlink();return}
  if(sheet.open){schedule(300);return}
  // Close briskly, stay closed for a beat, then ease the eyes open.
  // Each position is a separate painting. Only the two eyelids are masked in.
  const speed=followUp ? .79 : (first&&atDoor ? 1.12 : .88+Math.random()*.24);
  const hold=followUp?36:first&&atDoor?102:54+Math.random()*42;
  const shut=110*speed,open=shut+hold;
  keys=[[0,null],[48*speed,1],[80*speed,2],[shut,3],
        [open,3],[open+36*speed,2],[open+92*speed,1],[open+184*speed,null]];
  elapsed=0;last=undefined;
  step();
 }
 function step(){
  if(!active())return;
  if(!visible()){stopBlink();return}
  if(sheet.open){
   drawSequence(layer,keys,keys.at(-1)[0],asset,atlas,motion);
   schedule(420);return;
  }
  // Cap a slow frame at the next drawing, so a busy phone cannot skip closure.
  const now=performance.now();
  if(last!==undefined){
   const next=keys.find(([at])=>at>elapsed);
   elapsed=Math.min(next[0],elapsed+Math.max(0,now-last));
  }
  last=now;
  drawSequence(layer,keys,elapsed,asset,atlas,motion);
  if(elapsed<keys.at(-1)[0]){
   // A throttled rendering callback must not leave the lids shut for seconds.
   // Only run this backup during a blink, never between blinks.
   const nextFrame=()=>{
    clearTimeout(run.timer);
    cancelAnimationFrame(run.frame);
    step();
   };
   run.frame=requestAnimationFrame(nextFrame);
   // Once fully closed, allow a paint before opening. On a normal display
   // this resolves on the very next refresh. A hidden tab cannot strand it.
   const justClosed=elapsed===keys[3][0];
   run.timer=setTimeout(nextFrame,justClosed?640:38);
   return;
  }
  followUp=!first&&!followUp&&Math.random()<.16;
  first=false;
  schedule(followUp?160+Math.random()*115:2100+Math.random()*2150);
 }
 schedule(atDoor?850+Math.random()*220:960+Math.random()*530);
}

function expression(override){
 stopLine();
 const token=perfToken;
 const face=$('world').lastElementChild?.querySelector('.face');
 if(!face||!state||state.end||app.dataset.mode!=='play'||document.hidden){stopBlink();return}
 const m=override??moods[state.id]?.[state.ptr]??-1;
 const asset=face.dataset.asset==='hero'?'vertical':face.dataset.asset;
 const [base,eyes,mouth]=face.children;
 const canBlink=prefs.dogMotion&&!prefs.soft&&m!==0&&m!==5;
 if(!canBlink||blinkTrack?.layer!==eyes)stopBlink();
 const speech=unpack(cur().pages[state.ptr]);
 const talk=override===undefined&&speech.dog;
 const sheetId='sheet_'+asset,animId='motion_'+asset;
 preload(sheetId);preload(animId);
 const atlas=preloads[sheetId],motion=preloads[animId];
 const live=()=>token===perfToken&&face.isConnected;
 const begin=()=>{
  if(!live())return;
  const canMove=prefs.dogMotion&&!prefs.soft&&motion.naturalWidth>0;
  const last=base.dataset.pose;
  const from=last&&last!=='base'?Number(last):null;
  const target=[16,null,18,19,20,21][m]??null;
  const prior=mouth.dataset.pose;
  const jaw=prior&&prior!=='base'&&Number.isFinite(+prior)?+prior:null;
  face.dataset.mood=m;
  dogMotion.gaze(face,m,from===target?0:m===2?550:365);
  const repaint=(layer,keys,at)=>drawSequence(layer,keys,at,asset,atlas,motion);
  const still=(layer,pose)=>repaint(layer,[[0,pose]],0);
  if(jaw===null||!canMove)still(mouth,null);
  if(!canMove){stopBlink();still(base,target);return}
  if(canBlink){if(!blinkTrack&&eyes.dataset.pose!=='base')still(eyes,null);startBlink(eyes,asset,atlas,motion)}
  const now=performance.now();
  const faceKeys=from===target?[[0,target]]:[[0,from],[230,target]];
  if(from!==target&&m===5){
   faceKeys.splice(0,faceKeys.length,[0,from],[225,12],[455,13],[690,14],[915,15],[1165,21]);
  }else if(from!==target&&m===2){
   faceKeys.splice(0,faceKeys.length,[0,from],[160,12],[330,13],[550,18]);
  }else if(from!==target&&m===0){
   faceKeys.splice(0,faceKeys.length,[0,from],[125,0],[195,1],[245,2],[305,3],[430,16]);
  }else if(from===16&&m!==0){
   faceKeys.splice(0,faceKeys.length,[0,16],[75,2],[130,1],[220,0],[390,target]);
  }else if(from!==target&&(m===3||m===4)){
   faceKeys.splice(0,faceKeys.length,[0,from],[175,11],[395,target]);
  }
  if(state.id==='teach'&&state.ptr===1&&canBlink){
   stopBlink();
   const click=[[0,null],[195,null],[268,2],[305,3],[380,3],[471,1],[555,null]];
   const cueAt=performance.now();
   const eye=()=>{
    if(!live()||!canMove)return;
    const t=performance.now()-cueAt;
    if(t>558){still(eyes,null);startBlink(eyes,asset,atlas,motion);return}
    repaint(eyes,click,t);requestAnimationFrame(eye)
   };eye()
  }
  const muted=state.id==='god'&&state.ptr===13?'yawn':state.id==='listen'&&state.ptr===1?'hesitate':'';
  const lipKeys=muted==='yawn'?[[0,null],[148,5],[353,6],[598,7],[896,7],[1150,6],[1284,5],[1510,null]]:
   muted==='hesitate'?[[0,null],[220,5],[486,10],[890,5],[1210,null]]:
   talk?lineFrames(state.id==='turn'?speech.words.replace(/…+/g,''):speech.words):[];
  const wait=state.id==='door'&&state.ptr===1?620:state.id==='turn'?244:m===2?620:m===0?470:255;
  const normalMouth=m===5?14:m>=3?11:m===2?13:4;
  if(normalMouth!==4)for(const k of lipKeys)if(k[1]===4)k[1]=normalMouth;
  let prev=null,elapsed=0;
  // Some embedded browsers only request a paint once a second. Race a
  // short timer while speaking. Each callback cancels its counterpart.
  const scheduleFace=()=>{
   let fired=false;
   const next=()=>{
    if(fired||!live())return;
    fired=true;cancelAnimationFrame(faceFrame);clearTimeout(faceClock);
    tick(performance.now());
   };
   faceFrame=requestAnimationFrame(next);
   faceClock=setTimeout(next,34);
  };
  const tick=time=>{
   if(!live())return;
   if(document.hidden||sheet.open){prev=null;faceClock=setTimeout(()=>tick(performance.now()),180);return}
   if(prev!==null&&time-prev<14){scheduleFace();return}
   if(prev!==null)elapsed+=Math.min(80,Math.max(0,time-prev));
   prev=time;
   const facial=elapsed<faceKeys.at(-1)[0];
   if(facial||base.dataset.pose!==(target===null?'base':String(target)))repaint(base,faceKeys,elapsed);
   let speaking=lipKeys.length>0&&elapsed<=wait+lipKeys.at(-1)[0];
   const releasing=jaw!==null&&elapsed<156;
   if(releasing)repaint(mouth,[[0,jaw],[94,4],[156,null]],elapsed);
   else if(speaking&&elapsed>=wait)repaint(mouth,lipKeys,elapsed-wait);
   else if(!speaking&&mouth.dataset.pose!=='base')still(mouth,null);
   if(facial||speaking||releasing)scheduleFace();
  };
  tick(now);
 };
 if(atlas.complete&&motion.complete)begin();
 else {
  // A decode request can reject before the image finishes loading.
  const ready=img=>img.complete?null:new Promise(done=>{
   img.addEventListener('load',done,{once:true});
   img.addEventListener('error',done,{once:true});
  });
  Promise.all([ready(atlas),ready(motion)]).then(begin);
 }
}

const rainArt=new Set(['cover','lore','storm','spring','hero','inside','night','end1','end5','end6']);
function fit(){
 width=app.clientWidth;height=app.clientHeight;
 const d=Math.min(devicePixelRatio,1.5);
 canvas.width=width*d;canvas.height=height*d;g.setTransform(d,0,0,d,0,0);
 drops=Array.from({length:Math.min(670,Math.max(144,Math.ceil(width*height/1570)))},()=>({x:Math.random()*(width+height*.12),y:Math.random()*height,z:.18+.82*Math.random(),age:Math.random()}));
 register();rain();
}
let rainTimer=0;
function queueRain(){
 const next=()=>{
  cancelAnimationFrame(frame);clearTimeout(rainTimer);
  if(!document.hidden)fall(performance.now());
 };
 frame=requestAnimationFrame(next);rainTimer=setTimeout(next,46);
}
function rain(){
 cancelAnimationFrame(frame);clearTimeout(rainTimer);g.clearRect(0,0,width,height);
 if(document.hidden||prefs.soft||app.dataset.vision||app.dataset.mode==='end'||!rainArt.has(placeArt))return;
 if(app.dataset.mode==='play'&&(shots.dry(state)||shots.report(state)||shots.view(state)))return;
 stamp=performance.now();queueRain();
}
function fall(t){
 queueRain();
 if(t-stamp<30)return;
 const dt=Math.min(52,t-stamp);stamp=t;
 g.clearRect(0,0,width,height);g.save();
 if(weatherMask)g.clip(weatherMask);
 const strong=placeArt==='storm'||(app.dataset.mode==='play'&&cur().day===2);
 const wind=(strong?.17:.06)+.033*Math.sin(t/1800);
 const gate=placeArt==='hero',cover=placeArt==='cover';
 const count=Math.round(drops.length*(strong?1:placeArt==='spring'?.33:.73));
 const {dw,dh,left,top,name}=layout;
 g.strokeStyle='#c8e6ff';g.lineCap='round';
 for(let i=0;i<count;i++){
  const p=drops[i],v=(.34+1.05*p.z)*(strong?1.25:1)*dt;p.y+=v;p.x-=wind*v;
  if(p.y>height+32||p.x<0){p.y=-16;p.x=Math.random()*(width+height*wind)}
  const xx=(p.x-left)/dw,yy=(p.y-top)/dh;
  if(gate&&(name==='vertical'?(xx<.13||xx>.92||(Math.abs(xx-.51)<.25&&yy>.10)):(xx<.3||xx>.94||(xx>.63&&xx<.86&&yy<.89))))continue;
  if(cover&&p.z<.9&&(height>width?yy>.44&&yy<.85&&Math.abs(xx-.5)<.15:yy>.38&&yy<.92&&Math.abs(xx-.775)<.095))continue;
  const dist=5+p.z*p.z*29;
  g.globalAlpha=p.z*(weatherMask?.32:gate?.42:.37);
  g.lineWidth=.45+p.z*.8;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+dist*wind,p.y-dist);g.stroke();
 }
 if(cover||placeArt==='lore'||gate){
  for(let i=0;i<Math.min(35,Math.floor(width/16));i++){
   const p=drops[i];p.age+=dt*.0015;
   if(p.age>1||!p.at){p.age=0;p.at=Math.random()*width;p.base=(.86+.14*Math.random())*height}
   g.globalAlpha=.43*(1-p.age);g.lineWidth=.85;
   g.beginPath();g.ellipse(p.at,p.base,1+p.age*19,.35+p.age*3.1,0,0,Math.PI*2);g.stroke();
  }
 }
 g.restore();
}
function clearBeats(){beatTimers.forEach(clearTimeout);beatTimers=[]}
function knock(times,strength=1){
 if(!prefs.sound)return;
 times.forEach(delay=>beatTimers.push(setTimeout(()=>{if(!sheet.open&&!document.hidden)thud(strength)},delay)));
}
function markWords(words,id){
 if(['letters','echo','vow'].includes(id))return words;
 const accent={wellCheck:'こっちへ来い',quilt:'起きてるかい',dig:'あんたの耳から',name:'いちばん、はじめに',hot:'私の家だよ',god:'この土地の神様は、昔から私だ',gift:'昼、12時まで',promise:'死ぬまで誰にも話さない',mom:'ほらね',town:'1つ足りない',confide:'同じ声'}[id];
 if(!accent)return words;
 return words.replace(accent,'<strong class="omen">$&</strong>');
}
function direct(){
 dogMotion.cue();
 const {id,ptr}=state;
 const bad=darkPaths[id];
 app.dataset.path=bad?'bad':goldPath.has(id)?'true':'';
 app.dataset.part=ptr;

 const special=['echo','years','vow'].includes(id)||(id==='address'&&ptr===0);
 app.classList.toggle('cinema',special);
 if(id==='echo'&&ptr<2)$('words').innerHTML='<span class="titleWord">'+(ptr?'<ruby class="omen">杜有村<rt>とあるむら</rt></ruby>':'とある村')+'</span>'+'で<br>犬を雨宿りさせる<br>事になった';
 if(id==='name'&&ptr===3||id==='address'&&ptr===0||id==='echo'&&ptr===2)knock([0,260],1.26);
 if(id==='god'&&ptr===5)knock([0,350],1.35);
 if(id==='vow')stage.innerHTML='';



 if(id==='echo'||id==='letters'||id==='address'&&ptr===0){
   lockUntil=Math.max(lockUntil,performance.now()+(prefs.soft?180:(id==='letters'&&ptr===2)?1160:520));
 }
 if(bad||goldPath.has(id)||special||['askName','name','recall','word','nod'].includes(id))$('status').hidden=true;
 expression();
}
