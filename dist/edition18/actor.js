'use strict';
// Keep the original background still. Register a small expression atlas to its painted eyes.
const faceRects = {
  hero:     [1060,65,354, .52,.446,.69],
  vertical: [267,245,420, .52,.446,.69],
  inside:   [759,105,420, .50,.397,.64],
  night:    [584,200,552, .42,.439,.68]
};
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
 const m=override??actorMood(state);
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
  const muted='';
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

