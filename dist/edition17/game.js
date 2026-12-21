'use strict';
const $=id=>document.getElementById(id);
const app=$('app'),sheet=$('sheet'),stage=$('stage'),page=$('page');
const artNames=[...inspect14.assets,...insets.assets,...visionAssets,...shots.assets,'afternoon','turning','tabletop','nori','rice','tea-pot','tea-bowl','sunny','sunny-tall','portrait','vertical','cover','dawn','sheet_vertical','sheet_night','sheet_inside','motion_vertical','motion_night','motion_inside',...Array.from({length:14},(_,i)=>'end'+(i+1)),'hero','lore','inside','night','spring','storm','road','last'];
const paths={
 share:'<path d="M12 15V2m0 0L7.5 6.5M12 2l4.5 4.5M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M18.75 5.75q6 6.25 0 12.5"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6"/>',
 settings:'<circle cx="12" cy="12" r="3.2"/><path d="M10 2h4l.6 2.3 2.1.9 2.1-1.1 2.6 3.4-1.5 1.9.4 2.2 2.1 1.2-1 4-2.4.1-1.6 1.8.3 2.1-3.8 1.5-1.3-1.9h-2l-1.4 1.7-3.8-1.8.4-2.2-1.2-1.6-2.5-.3-.7-4.1 2.2-1.1.6-2-1.4-2 2.9-3 2 1.1 1.7-.8Z" transform="translate(1 1) scale(.92)"/>',
 book:'<path d="M12 6C9.5 4.1 6.5 4 2 5v14c3.4-1 7.2-1 10 1 2.8-2 6.6-2 10-1V5C17.5 4 14.5 4.1 12 6Zm0 0v14"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.6 2.6Q12 12.3 12 14m0 3h.01"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 log:'<path d="M3 6h18M3 12h13M3 18h16"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
 wipe:'<path d="M3 8q0-4 4-4h11q3 0 3 4v10H8V7a2.5 2.5 0 0 0-5 0v8h5m0-1h13M11 18v2m3-2v2m3-2v2"/>',
 rice:'<path d="M8 5q4-5 8 0l5 9q3.5 7-4 7H7q-7.5 0-4-7ZM9 20v-7h6v7"/>',
 tea:'<path d="M4 10h16c0 5-2 8-5 9H9c-3-1-5-4-5-9Zm5 11h6M9 7c2-2-2-3 0-5m6 5c2-2-2-3 0-5"/>'
};
const ico=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[name]+'</svg>';
const btn=(id,txt,cls='outline')=>'<button type="button" class="'+cls+'" id="'+id+'">'+txt+'</button>';
const bind=(id,fn)=>$(id).onclick=fn;
const key='aritou-three-nights-v1';
const vibrationAvailable=typeof navigator.vibrate==='function';
const prefs={sound:true,soundSet:false,soft:false,softSet:false,dogMotion:true,big:false,showScore:false,tapMode:false};
let state=null,record=[],canStore=true,mainRun=null,homeVoice='';
const validRun=x=>x&&Object.hasOwn(scenes,x.id)&&Number.isInteger(x.ptr)&&x.ptr>=0&&
 Array.isArray(x.trail)&&x.flags&&x.trail.every(t=>t&&Object.hasOwn(scenes,t.id)&&(t.c==='inspect'?!!scenes[t.id].inspect:!Number.isInteger(t.c)||Array.isArray(scenes[t.id].next)&&!!scenes[t.id].next[t.c]))&&(!x.end||ends[x.end]);
function migrate(saved){
 // v7's ninth slot was the true ending. Keep the old key for existing devices.
 const legacy=!(saved.edition>=8);
 const index=i=>legacy&&i===9?TRUE_END:i;
 record=[...new Set((Array.isArray(saved.record)?saved.record:[]).map(index).filter(i=>Number.isInteger(i)&&ends[i]))];
 if(!legacy){
  homeVoice=['awake','asleep'].includes(saved.homeVoice)?saved.homeVoice:'';
  if(validRun(saved.mainRun))mainRun=saved.mainRun;
 }
 if(saved.edition===8){
  for(const run of [mainRun,saved.state]){
   if(!validRun(run))continue;
   const choices={};
   for(const point of run.trail){
    Object.assign(point.flags||(point.flags={}),choices);
    if(Number.isInteger(point.c)&&['computer','flood','spring','faith','bye'].includes(point.id))choices[point.id+'Pick']=point.c;
   }
   Object.assign(run.flags,choices)
  }
 }
 for(const prior of [mainRun,saved.state]){
  if(!validRun(prior)) continue;
  const location=scenes[prior.id];
  prior.score=Number.isInteger(prior.score)?Math.max(0,Math.min(10,prior.score)):0;
  if(saved.edition>=13){
   const recovered={quilt:'quiltLeft',askName:'askedAgain',tag:'tagBack'};
   const memories={};
   for(const point of prior.trail){
    Object.assign(point.flags||(point.flags={}),memories);
    if(point.c===0&&Object.hasOwn(recovered,point.id))memories[recovered[point.id]]=true;
   }
   Object.assign(prior.flags,memories);
   if(location.pageKeys?.includes(prior.checkpoint))prior.ptr=location.pageKeys.indexOf(prior.checkpoint);
   const found=location.sequence?.findIndex(p=>p.key===prior.checkpoint);
   if(found>=0)prior.ptr=found;
  } else if(!prior.end){
   // Old short stories held one page per action. Resume at the consequence
   // of the last committed action, never after an unperformed one.
   if(location.sequence){
    const count=Math.min(originalPageCount[prior.id]-1,prior.ptr);
    const completed=location.sequence.findIndex(v=>v.step===count);
    prior.ptr=Math.max(0,completed);
    delete prior.awaitGesture;delete prior.visionInk;delete prior.visionTaps;
   }else prior.ptr=prior.careDone&&location.next?.kind?location.pages.length-1:0;
  }
  prior.ptr=Math.min(prior.ptr,location.pages.length-1);
  if(validRun(prior)&&!prior.end&&!(saved.edition>=12)){
   if(prior.id==='mountain')prior.ptr=0;
   if(prior.id==='stay'&&prior.ptr>0)prior.ptr=Math.min(prior.ptr+1,scenes.stay.pages.length-1);
  }
  if(validRun(prior)&&!prior.end&&!(saved.edition>=10)&&['dig','askName','word','nod','mountain','hot','work'].includes(prior.id))prior.ptr=0;
 }
 const x=saved.state;
 if(!validRun(x))return;
 if(legacy){
  if(x.end)x.end=index(x.end);
  if(!x.end&&(/^(?:bad[1-8]|mom|homeAgain|gift|machine|morning|sleep|liar2|noon|leave|truck|dig|bell|tell|broadcast|list|mountain|photo|lock)$/.test(x.id)))x.ptr=0;
 }
 x.ptr=Math.min(x.ptr,scenes[x.id].pages.length-1);
 state=x;
}
try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}');
 if(saved.prefs){
  // Older saves also wrote their default mute even when the player had never touched the control.
  // An older save could have inherited the OS setting without a player choice.
  if(saved.prefs.softSet===true){prefs.soft=!!saved.prefs.soft;prefs.softSet=true}
  for(const k of ['dogMotion','big','showScore','tapMode'])if(typeof saved.prefs[k]==='boolean')prefs[k]=saved.prefs[k];
  if(saved.prefs.soundSet===true&&typeof saved.prefs.sound==='boolean'){
   prefs.sound=saved.prefs.sound;prefs.soundSet=true;
  }
 }
 migrate(saved);
}catch{}
const save=()=>{try{
 const persisted=state&&app.dataset.vision?{...state,ptr:visions.savedPtr?.()??state.ptr}:state;
 if(persisted){
  const node=scenes[persisted.id];
  persisted.checkpoint=node.pageKeys?.[persisted.ptr]||node.sequence?.[persisted.ptr]?.key||persisted.id+'/'+persisted.ptr;
  persisted.completed=node.sequence?.slice(0,persisted.ptr).filter(s=>s.verb).map(s=>s.key)||[];
 }
 localStorage.setItem(key,JSON.stringify({edition:14,state:persisted,record,prefs,mainRun,homeVoice}));canStore=true}catch{canStore=false}};
let noticeTimer;
function notice(t){
 $('notice').textContent=t;$('notice').hidden=false;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,2300);
}
let context,master,shower,noise,retryTimer=0,duck;
function dipRain(name){
 if(!duck||!context||context.state!=='running'||sheet.open)return;
 const t=context.currentTime,g=duck.gain;
 g.cancelScheduledValues(t);g.setTargetAtTime(.63,t,.02);
 g.setTargetAtTime(1,t+(['scratch','answerAwake','answerAsleep','pipeTwice','bubbleThree'].includes(name)?1.1:name==='bucketWait'?3.96:.48),.125)
}
// Track the output clock as well as state. Some mobile audio sessions keep
// reporting "running" even after the hardware clock has stopped.
const resumeNoise=document.createElement('button');
resumeNoise.id='resumeNoise';resumeNoise.hidden=true;resumeNoise.textContent='音を再開';
$('tools').insertBefore(resumeNoise,$('sound'));
let rainSource=null,pendingContext=null,clockContext=null,clockTime=-1,lastTick=0,lastResume=-Infinity;
let leftPage=false,autoAttempts=0;
const needSound=()=>prefs.sound&&!document.hidden&&!leftPage&&app.dataset.mode!=='end';
function showRecovery(on){
 resumeNoise.hidden=!on;
 $('sound').hidden=!!on;
}
function releaseAudio(){
 const old=context;
 if(old){
  old.onstatechange=null;
  try{foley.detach()}catch{}
  try{master?.disconnect()}catch{}
  try{rainSource?.stop()}catch{}
  try{old.close()?.catch(()=>{})}catch{}
 }
 clearTimeout(retryTimer);
 context=master=duck=noise=shower=rainSource=pendingContext=clockContext=null;
 lastResume=-Infinity;autoAttempts=0
}
function createAudio(){
 const c=context=new (window.AudioContext||window.webkitAudioContext)();
 master=c.createGain();master.gain.value=0;master.connect(c.destination);
 noise=c.createBuffer(1,Math.round(c.sampleRate*3.5),c.sampleRate);
 const data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 shower=c.createGain();shower.gain.value=0;
 const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1700;f.Q.value=.3;
 const n=rainSource=c.createBufferSource();n.buffer=noise;n.loop=true;n.connect(f);f.connect(shower);
 duck=c.createGain();shower.connect(duck);duck.connect(master);n.start();
 clockContext=c;clockTime=c.currentTime;lastTick=performance.now();
 c.onstatechange=()=>{
  if(c!==context)return;
  if(c.state==='running'){
   pendingContext=null;autoAttempts=0;setAudio()
  }else{
   foley.stop();
   if(needSound()&&autoAttempts<2)tryResume(false)
  }
  checkSound()
 }
}
function clockMoving(){
 if(!context||context.state!=='running')return false;
 if(clockContext!==context||context.currentTime>clockTime){
  clockContext=context;clockTime=context.currentTime;lastTick=performance.now();autoAttempts=0;
  return true
 }
 return performance.now()-lastTick<1250
}
function checkSound(){
 clearTimeout(retryTimer);
 if(!needSound()){showRecovery(false);return}
 if(!context)return;
 if(clockMoving())showRecovery(false);
 retryTimer=setTimeout(function probe(){
  if(!needSound()){showRecovery(false);return}
  if(!clockMoving()){
   showRecovery(true);
   if(context&&context.state!=='running'&&autoAttempts<2)tryResume(false)
  }else showRecovery(false);
  retryTimer=setTimeout(probe,1400)
 },1400)
}
function tryResume(gesture){
 const c=context;
 if(!needSound()||!c||c.state==='closed'||c.state==='running')return;
 const now=performance.now();
 if(!gesture&&(pendingContext===c||autoAttempts>=2))return;
 if(now-lastResume<125)return;
 lastResume=now;pendingContext=c;autoAttempts++;
 function settled(){
  if(context!==c)return;
  pendingContext=null;
  if(needSound()&&c.state==='running')mixScene();
  checkSound()
 }
 try{Promise.resolve(c.resume()).then(settled,settled)}catch{settled()}
}
function mixScene(){
 if(!context||!master)return;
 const t=context.currentTime;
 master.gain.cancelScheduledValues(t);
 if(!needSound()){
  foley.stop();master.gain.setValueAtTime(0,t);return
 }
 master.gain.setTargetAtTime(app.dataset.mode==='home'?.37:.56,t,.04);
 const levels={cover:.23,end1:.16,end6:.29,end5:.31,lore:.2,hero:.17,night:.055,inside:.067,storm:.3,spring:.075,road:.033};
 const quiet=opening.hushed||placeArt==='dawn'||app.dataset.mode==='play'&&(shots.hush(state)||shots.dry(state)&&state.id!=='start');
 const home=app.dataset.mode==='play'&&state;
 const gain=sheet.open?0:app.dataset.vision?visions.rainLevel():quiet?0:home&&state.id==='start'&&state.ptr<7?.076:app.classList.contains('daytime')?.104:
  home&&state.id==='stay'?.019:home&&state.id==='truck'?(state.ptr>=4?0:.06):levels[placeArt]??0;
 shower.gain.cancelScheduledValues(t);
 shower.gain.setTargetAtTime(gain,t,opening.hushed?.017:home&&state.id==='truck'&&state.ptr===4?.32:.13)
}
function setAudio(fromGesture=false,force=false){
 if(!needSound()){mixScene();checkSound();return}
 const user=fromGesture===true;
 if(force||context?.state==='closed'||user&&context&&!clockMoving()&&(!resumeNoise.hidden||performance.now()-lastTick>1400))releaseAudio();
 // Build the first graph in a real input event. A temporary failure must
 // never be saved as the player's choice to mute sound.
 if(!context&&!user)return;
 if(!context)try{createAudio()}catch{
  releaseAudio();showRecovery(true);
  notice('再生できませんでした。「音を再開」でやり直せます。');return
 }
 tryResume(user);mixScene();checkSound()
}
function restartAudio(){
 if(!needSound())return;
 showRecovery(false);setAudio(true,true);
 const c=context,button=$('repairAudio');
 if(!c){if(button)button.querySelector('span').textContent='再試行';return}
 const sample=()=>{
  if(c!==context||!needSound()||c.state!=='running')return;
  if(button&&button.isConnected&&sheet.open){
   foley.listen('scratch');button.querySelector('span').textContent='試聴中';
   setTimeout(()=>{if(button.isConnected)button.querySelector('span').textContent='試す'},1350)
  }else if(!sheet.open)foley.play('drip')
 };
 if(c.state==='running')sample();else setTimeout(sample,290)
}
resumeNoise.onclick=restartAudio;
function returnAudio(){
 if(!needSound())return;
 if(context?.state==='running'){
  const c=context,start=c.currentTime;
  setTimeout(()=>{if(c===context&&needSound()&&c.currentTime===start)showRecovery(true)},680)
 }
 autoAttempts=0;pendingContext=null;setAudio()
}
function thud(weight=1){
 if(!context||context.state!=='running'||!prefs.sound)return;
 const t=context.currentTime;
 const n=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain();
 n.buffer=noise;f.type='lowpass';f.frequency.value=weight>1?170:460;f.Q.value=2;
 g.gain.setValueAtTime(.32*weight,t);g.gain.exponentialRampToValueAtTime(.0001,t+.24*weight);
 n.connect(f);f.connect(g);g.connect(master);n.start(t);n.stop(t+.25*weight);
}
function updateSound(){
 $('sound').innerHTML=ico(prefs.sound?'volume':'mute');
 $('sound').setAttribute('aria-label',prefs.sound?'音をオフにする':'音をオンにする');
 $('sound').setAttribute('aria-pressed',String(prefs.sound));
}
function toggleSound(){prefs.sound=!prefs.sound;prefs.soundSet=true;updateSound();if(!prefs.sound)releaseAudio();setAudio(true);save();if(!sheet.open&&app.dataset.mode!=='play')notice(prefs.sound?'雨音と効果音をオンにしました':'音をオフにしました')}
function startSoundOnInput(e){
 if(!needSound()||e.target?.closest?.('#sound,#audio,#resumeNoise,#repairAudio')||clockMoving()&&resumeNoise.hidden)return;
 if(e.type==='keydown'&&e.repeat)return;
 setAudio(true);
}
for(const ev of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(ev,startSoundOnInput,{capture:true,passive:true});
const canvas=$('rain'),g=canvas.getContext('2d');
let drops=[],width,height,stamp=0,frame=0,placeArt='cover';
const preloads={};
function preload(name){
 if(!artNames.includes(name)||preloads[name])return;
 const img=new Image();img.src='art/'+name+'.webp'+(name==='end5'?'?v=6':'');preloads[name]=img;
}
function back(art){
 if(placeArt!==art){
  const el=document.createElement('div');el.className='scene '+art;
  const layer=$('world');layer.append(el);
  while(layer.childElementCount>2)layer.firstChild.remove();
  if(art==='last'||art==='black'||art==='cover'||prefs.soft||art.startsWith('end'))layer.firstChild.remove();
  setTimeout(()=>{if(el===layer.lastElementChild&&layer.firstChild!==el)layer.firstChild.remove()},570);
  placeArt=art;register();
 }
 rain();setAudio();
}
function apply(){
 app.classList.toggle('no-visitor-motion',!prefs.dogMotion);app.classList.toggle('still',prefs.soft);app.classList.toggle('big',prefs.big);
 updateSound();register();rain();if(!app.dataset.vision)expression();layoutReading();
}
function mode(m){
 plates14.clear();inspect14.clear();
 insets.clear();
 $('world').style.removeProperty('visibility');
 $('app').classList.remove('result13');
 $('resultStill')?.remove();
 readingGuard.clear();
 firstVoice.cancel();
 visions.close();
 delete app.dataset.vision;
 $('vision').hidden=true;
 opening.stop();
 $('speaker').hidden=true;
 delete app.dataset.shot;delete app.dataset.dry;
 const day=m==='play'&&(state.id==='start'||state.id==='outside');
 opening.light(day||m==='home',day);
 nameReveal=null;foley.stop();clearBeats();app.dataset.day='';if(m!=='play')stopPerformance();app.dataset.mode=m;app.dataset.place='';app.dataset.path='';app.dataset.part='';app.classList.remove('cinema','verdict');
 $('home').hidden=m!=='home';$('play').hidden=m!=='play';$('result').hidden=m!=='end';$('status').hidden=m!=='play';
 app.classList.remove('shake');
 $('notice').hidden=true;
}
function home(initial=false){
 if(sheet.open)sheet.close();
 if(initial!==true&&state?.side){state=mainRun;mainRun=null;save()}
 mode('home');back('cover');register();stage.replaceChildren();page.replaceChildren();$('result').replaceChildren();
 app.classList.toggle('hasSave',!!state);
 $('startArea').innerHTML=state?btn('resume','つづきから','brush')+btn('new','はじめから','plain'):btn('new','はじめから','brush');
 if(state)bind('resume',()=>state.end?ending(state.end):render());
 bind('new',()=>state&&!state.end?confirmNew():start());
 preload('afternoon');
}
function start(){
 if(sheet.open)sheet.close();
 mainRun=null;state={id:'start',ptr:0,score:0,flags:{},trail:[]};
 render();if(!canStore)notice('この環境では、ページを閉じると記録が消えます');
}
$('guide').innerHTML=ico('help')+'遊び方';$('book').innerHTML=ico('book')+'結末帳';
$('settings').innerHTML=ico('settings');
$('shareHome').innerHTML=ico('share');bind('shareHome',()=>postcards.open());
bind('guide',guide);bind('settings',settings);bind('book',book);bind('sound',toggleSound);

const days=['','1日目','2日目','3日目'];
const weather=['','雨の11日目','雨の12日目','雨の13日目'];
const speakers={管:'管の奥',文:'母のメッセージ',女:'向かいの人',番:'番台の人',夫:'番台の人の夫',工:'工事の人',声:'戸の向こうの私',響:'管の声',客:'雨宿りの客',口:'戸口の声',寝:'布団の中の私',外:'戸の外',岩:'岩の奥の男',布:'布団の中',替:'立ち上がった私',隣:'斜め向かいのおじさん',犬:'人面犬',爺:'運転手',私:'私',母:'母'};
function unpack(item,source=state){
 let words=typeof item==='function'?item(source):item;
 let who=words[1]==='｜'?speakers[words[0]]:null;
 if(who)words=words.slice(2);
 return {who:who||'私',dog:who==='人面犬'||who==='戸口の声',words:words.replace(/｜([^《｜]+)《([^》]+)》/g,'<ruby>$1<rt>$2</rt></ruby>')};
}
function storyCue(node,index,s){
 if(node.next===6&&[17,23].includes(node.bFrame?.[index]))return (node.bFrame[index]===17?s.river:!s.river)?'metal':'rub';
 if(node.next===5&&node.beatsA?.[index]===24&&!s.flags?.tea)return 'cupboard';
 return node.sequence?.[index]?.cue
}
const cur=()=>scenes[state.id];
const action=()=>state.ptr===cur().pages.length-1?cur().next:null;
let lockUntil=0,taskCancel=null;
function render(delta=0){
 if(taskCancel)taskCancel();
 mode('play');const node=cur(),n=action(),day=node.day;
 const final=state.id==='vow',items=Array.isArray(n),job=n&&n.kind;
 app.dataset.place=state.id;
 if(shots.dry(state))app.dataset.dry='1';
 if(node.sequence){
  $('play').hidden=true;$('status').hidden=true;stage.replaceChildren();page.replaceChildren();
  app.dataset.vision=String(node.next);app.dataset.path='bad';
  back(node.art);stopPerformance();
  visions.open(node);save();return;
 }
 app.classList.toggle('shake',final&&!prefs.soft);
 shots.warm(state);
 back(shots.base(state));if(node.art==='cover')register();
 if(node.day===3)preload('last');
 if(node.id==='stay'){preload('sheet_vertical');preload('motion_vertical')}
 if(typeof node.next==='string'){const nextArt=scenes[node.next].art;preload(width<height?(nextArt==='hero'?'vertical':nextArt==='cover'?'portrait':nextArt):nextArt)}
 if(node.id==='start'||node.id==='outside'||node.id==='orient'||node.id==='turn'){
  preload('afternoon');preload('turning');preload(width<height?'vertical':'hero')
 }
 if(node.id==='start')preload('sunny-tall');
 if(node.id==='homeAgain')preload('dawn');
 if(node.id==='dig'||node.id==='work')preload('highland');
 if(node.id==='dig'&&state.ptr>=6)preload('highland-night');
 if(node.id==='recall')preload('pane');
 if(node.id==='wet')for(const key of ['cloth','slipper','stand'])preload(key);
 if(node.id==='recall')preload('turning');
 if(node.id==='leave')preload('family');
 if(node.id==='camera')preload('slipper');
 if(node.id==='tag')preload('tagwood');
 if((node.id==='start'&&state.ptr>0)||node.id==='outside'){preload('lore');preload(width<height?'vertical':'hero');preload('sheet_vertical');preload('motion_vertical')}

 if(node.id==='door'){preload('sheet_inside');preload('motion_inside');preload('latch')}
 if(node.id==='food'||node.id==='tea'){for(const prop of ['tabletop',...(node.id==='food'?['rice','nori']:['tea-pot','tea-bowl'])])preload(prop)}
 if(node.id==='food'){preload('sheet_night');preload('motion_night')}
 if(node.id==='morning')['spring','storm'].forEach(preload);
 if(node.id==='gift')preload('road');
 if(node.id==='another')preload('end14');
 if(typeof node.next==='string'&&scenes[node.next]?.sequence)visions.warm(scenes[node.next].next);
 if(node.id==='truck')preload('dawn');
 $('status').innerHTML='<div class="day">'+days[day]+'<small>'+(node.art==='road'?'村の外':node.art==='black'&&day<3?'その後':node.id==='start'&&state.ptr<7?'回想':weather[day])+'</small></div>'+
 '<div class="love"'+(prefs.showScore?'':' hidden')+'>好感度　'+state.score+' / 10<div aria-hidden="true" class="pips">'+Array.from({length:10},(_,i)=>'<i class="'+(i<state.score?'on':'')+'"></i>').join('')+'</div></div>';
 if(state.side){$('status').hidden=false;$('status').innerHTML='<div class="day">もしも<small>'+(state.id==='remember'?'思い出す　初夜の返事':'帰郷の半年後')+'</small></div>'}
 if(['town','homeAgain','years','echo','vow'].includes(state.id))$('status').hidden=true;
 const {who,dog,words}=unpack(node.pages[state.ptr]);
 stage.innerHTML=delta&&prefs.showScore?'<div class="hit">好感度　'+(delta>0?'＋':'−')+Math.abs(delta)+'</div>':'';
 page.classList.toggle('waiting',!!(items||job));
 $('play').classList.toggle('reading',!(items||job));
 page.dataset.voice=dog?'dog':who==='私'?'self':'other';
 $('speaker').textContent=who;
 if(app.classList.contains('daytime'))$('speaker').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="3.3" cy="10.9" rx="2.3" ry="3.2"/><ellipse cx="8.8" cy="6.4" rx="2.5" ry="3.4"/><ellipse cx="15.2" cy="6.4" rx="2.5" ry="3.4"/><ellipse cx="20.7" cy="10.9" rx="2.3" ry="3.2"/><path d="M5 18Q5 16 8 13 Q12 8 16 13 Q23 22 15 21 Q12 20 9 21 Q4 22 5 18Z"/></svg>');
 $('speaker').dataset.voice=page.dataset.voice;
 page.innerHTML='<div id="words" aria-live="polite">'+markWords(words,node.id)+'</div>'+
 (items?'<div class="choices">'+n.map((o,i)=>btn('opt'+i,'<span>'+o.label+'</span>','choice')).join('')+'</div>':job?'<div id="task" class="task"></div>':'')+
 '<div class="readBar">'+btn('hist',ico('log')+'読み返す','textbtn')+(job?'<button type="button" id="careNext" class="textbtn" hidden>次へ</button>':items?'':btn('next',n===0?'結末帳に戻る':typeof n==='number'?'終':node.id==='name'&&state.ptr===node.pages.length-1?'居間を見る':landmarks14(state,'enlarge')?'写真を拡大':'次へ','textbtn'))+'</div>';
 page.scrollTop=0;
 bind('hist',log);
 if(items)n.forEach((o,i)=>bind('opt'+i,()=>choose(o,i)));
 else if(job)enableTask(n);
 else bind('next',advance);
 direct();
 $('speaker').hidden=app.classList.contains('cinema');
 if(node.id==='leave'||node.id==='truck'||state.id==='another'){
  if(items){$('hist').insertAdjacentHTML('afterend',btn('recallVow','約束を確認','textbtn'));
   bind('recallVow',()=>modal('2つの約束','<p>村境を越えるまで、誰にも連絡しない。何も話さない。</p><p>村を出たあとも、犬のこと、3日間のことは一生秘密にする。</p>'))}
 }
 if(node.inspect&&n===node.next){
  $('next').insertAdjacentHTML('beforebegin',btn('inspect',node.inspect.label,'textbtn'));

 }
 layoutReading();shots.atmosphere();insets.mount(state);inspect14.mount(state);
 const frame14=shots.view(state),art14=frame14||shots.base(state);
 const portrait14=width<height&&art14==='hero'?'vertical':art14;
 const picture=shots.report(state)?'highland':portrait14;
 const detail=node.inspect&&n===node.next?inspect14.asset(node.id):null;
 const keys=[picture,insets.asset?.(state),detail];
 const p14=state.ptr;
 plates14.check(keys,(retry)=>{
  if(!retry||cur()!==node||state.ptr!==p14||opening.busy)return;
  const frame=stage.querySelector('.trace');
  if(frame&&frame14){frame.classList.remove('noPicture');frame.style.setProperty('--photo','url("'+preloads[frame14].src+'")');frame.querySelector('.lostPicture')?.remove()}
  for(const object of document.querySelectorAll('.object-view,.close14')){
   const img=preloads[object.classList.contains('close14')?detail:insets.asset?.(state)];if(img?.naturalWidth)object.style.setProperty(object.classList.contains('close14')?'--plate':'--art13','url("'+img.src+'")')
  }
  const place=$('world').lastElementChild;
  if(!frame14&&place&&preloads[picture]?.naturalWidth)place.style.backgroundImage='url("'+preloads[picture].src+'")'
 },['orient','turn'].includes(node.id)?'黒い犬がこちらを向いた。鼻先まで濡れた毛の間に、男の顔がある。':null);
 if(node.id==='outside'||node.id==='recall')opening.arrive();
 if(node.id==='turn'||node.id==='door'||node.id==='orient')opening.front();
 firstVoice.paint();
 if(final){
  lockUntil=performance.now()+850;
  if(vibrationAvailable&&!prefs.soft){try{navigator.vibrate([110,65,180])}catch{}}

 }
 if(items||job)lockUntil=Math.max(lockUntil,performance.now()+165);
 const post=['care','inspect'].includes(state.trail.at(-1)?.c)&&!state.ptr;
 if(!job&&!['turn','orient'].includes(node.id)&&!(node.id==='door'&&!state.ptr)&&!nameReveal){
  protectReading(page,post?1030:items?560:node.id==='letters'?1010:landmarks14(state,'knocks')?1020:landmarks14(state,'answer-returned')?1300:360)
 }
 save();
}
function go(id,c=null,change=0,flag=''){
 state.trail.push({id:state.id,c,score:state.score,flags:{...state.flags}});
 if(Number.isInteger(c)&&['flood','spring','faith','bye','computer'].includes(state.id))state.flags[state.id+'Pick']=c;
 delete state.visionInk;delete state.visionPart;delete state.visionTaps;delete state.river;delete state.staticVision;delete state.awaitGesture;delete state.careDone;delete state.wipedName;
 state.id=id;state.ptr=0;
 const old=state.score;state.score=Math.max(0,Math.min(10,old+change));
 if(flag)state.flags[flag]=true;
 render(state.score-old);
}
function ready(){return !plates14.blocked()&&(typeof readingGuard==='undefined'||!readingGuard.blocked())&&!document.hidden&&!firstVoice.blocked()&&!opening.busy&&!sheet.open&&app.dataset.mode==='play'&&performance.now()>=lockUntil}
function choose(o,i){
 if(!ready()||action()?.[i]!==o)return;
 lockUntil=performance.now()+190;thud(.55);go(o.to,i,o.points,o.flag);
}
function advance(){
 if(!ready()||inspect14.held())return;
 if(cur().sequence){visions.act();return}
 if(nameReveal){nameReveal();return}
 const n=action();
 if(Array.isArray(n)||n?.kind)return;
 if(state.id==='outside'&&n==='turn'){opening.begin();return}
 lockUntil=performance.now()+115;
 if(n===null){if(insets.commit())return;state.ptr++;render()}
 else if(n===0)leaveStory();
 else if(typeof n==='number')ending(n);
 else go(typeof n==='function'?n(state.score):n);
}
$('play').addEventListener('click',e=>{
 // Only deliberate controls turn a page. A finger lifted on the image never does.
 if(e.target.closest('button'))return;
 if(e.target.closest('.task,.sign,.toweling'))return;
 const next=$('next');
 if(next&&ready()){next.classList.remove('nudge');void next.offsetWidth;next.classList.add('nudge')}
});
function rewind(index){
 if(sheet.open)sheet.close();
 const at=state.trail[index];
 if(!at)return;
 state={side:!!state.side,id:at.id,score:at.score,flags:{...at.flags},ptr:scenes[at.id].pages.length-1,trail:state.trail.slice(0,index)};
 render();
}
function alternate(){
 if(!record.includes(TRUE_END))return;
 if(sheet.open)sheet.close();
 if(!state?.side)mainRun=state;
 state={side:true,id:homeVoice?'another':'remember',ptr:0,score:0,flags:homeVoice?{[homeVoice]:true}:{},trail:[]};
 lockUntil=performance.now()+250;render()
}
function leaveStory(){home();book()}
function regretTarget(list){
 // Seek the latest branch whose best possible continuation can still reach seven.
 const memo=new Map();
 function best(id,score){
  if(id==='believe')return score;
  const key=id+'/'+score;
  if(memo.has(key))return memo.get(key);
  const n=scenes[id]?.next;
  const next=typeof n==='string'?[{to:n}]:Array.isArray(n)?n:n?.kind?[n]:[];
  const value=Math.max(-1,...next.map(o=>best(o.to,Math.max(0,Math.min(10,score+(o.points||0))))));
  memo.set(key,value);return value;
 }
 const eligible=list.filter(i=>{
  const a=state.trail[i],o=scenes[a.id].next;
  if(!['wet','food','tea','past','computer','flood','spring','faith','bye'].includes(a.id))return false;
  return o.some((v,j)=>j!==a.c&&best(v.to,Math.min(10,Math.max(0,a.score+(v.points||0))))>=7&&
   (a.id==='wet'||a.id==='food'||a.id==='tea'?!!scenes[v.to].next?.kind:v.points>o[a.c].points));
 });
 if(eligible.length)list=eligible;

 const priorities=[['towel','wet'],['rice','food'],['tea','tea'],['bed','past']];
 for(const [f,id] of priorities){
  const index=list.find(i=>state.trail[i].id===id);
  if(!state.flags[f]&&index!=null)return {index,label:'世話を選び直す'}
 }
 const index=list.find(i=>['flood','spring','faith','bye','computer'].includes(state.trail[i].id)&&scenes[state.trail[i].id].next[state.trail[i].c].points<=0);
 return {index:index??list.at(-1),label:'話を聞き直す'}
}
function ending(number){
 if(number===TRUE_END&&!state.end)homeVoice=state.flags.awake?'awake':state.flags.asleep?'asleep':'';
 const still=number!==TRUE_END?$('drawing'):null;
 let snapshot;
 if(still&&app.dataset.vision&&still.width){
  try{
   const memory=document.createElement('canvas');memory.width=Math.min(still.width,640);
   memory.height=Math.round(still.height*memory.width/still.width);
   memory.getContext('2d').drawImage(still,0,0,memory.width,memory.height);
   const src=memory.toDataURL('image/webp',.91);
   if(src.length<420000){
    const keyStill=key+'-last-'+(state.side?'if':'main');
    const id=Date.now()+'-'+number;
    localStorage.setItem(keyStill,JSON.stringify({id,src}));state.lastImage=id
   }
  }catch{}
  snapshot=document.createElement('canvas');snapshot.id='resultStill';snapshot.width=still.width;snapshot.height=still.height;
  snapshot.getContext('2d').drawImage(still,0,0)
 }
 state.end=number;mode('end');
 if(!record.includes(number))record.push(number);save();
 back(number===TRUE_END?'last':'black');
 if(snapshot){app.insertBefore(snapshot,$('result'));app.classList.add('result13')}
 else if(number!==TRUE_END){
  const finalArt=['','gouges','aHand','rMiner','breach','ruins','pole','bWood','mirror','stand','bLight','quilt-morning','end12','end13','cKey'][number];
  const img=document.createElement('img');img.id='resultStill';img.alt='';
  let stored;
  try{const last=JSON.parse(localStorage.getItem(key+'-last-'+(state.side?'if':'main'))||'null');
   if(state.lastImage&&last?.id===state.lastImage&&/^data:image\/(webp|png);base64,/.test(last.src))stored=last.src
  }catch{}
  img.src=stored||'art/'+finalArt+'.webp';app.insertBefore(img,$('result'));app.classList.add('result13')
 }
 app.dataset.path=number===TRUE_END?'true':'bad';
 const list=state.trail.map((x,i)=>Number.isInteger(x.c)?i:-1).filter(i=>i>=0);
 const isTrue=number===TRUE_END;
 $('result').innerHTML='<div class="ending"><div class="endStory"><div class="seal">'+(isTrue?'生還':'凶')+'</div><div class="sub"><span></span>'+(isTrue?'TRUE END':'BAD END　'+String(number).padStart(2,'0'))+'<span></span></div><h2>'+ends[number][0]+'</h2><p>'+ends[number][1]+'</p><div class="fin">―　fin　―</div></div><div class="endChoices">'+
 btn('shareEnd',ico('share')+'結果をシェア','shareResult')+
 btn('again',isTrue?'はじめから':number===4?regretTarget(list).label:'選び直す','brush')+
 btn('branch',state.side?'本編の記録に戻る':'分岐を選んで戻る','plain')+
 '<div class="endbuttons">'+btn('endbook',ico('book')+'結末帳 '+record.length+' / '+(ends.length-1),'textbtn')+btn('title','タイトルへ','textbtn')+'</div></div></div>';
 bind('shareEnd',()=>postcards.open(number));
 bind('again',()=>{
  if(isTrue)return start();
  const index=number===4?regretTarget(list).index:list.at(-1);
  if(index==null)branches();else rewind(index)
 });
 bind('branch',state.side?home:branches);bind('title',home);bind('endbook',book);
 layoutReading();$('result').scrollTop=0;
}
function modal(title,body){
 foley.stop();clearBeats();
 if(context&&shower)shower.gain.setTargetAtTime(0,context.currentTime,.028);
 sheet.innerHTML='<h2 id="sheetTitle">'+title+'<button aria-label="閉じる" id="dismiss">'+ico('close')+'</button></h2>'+body;
 bind('dismiss',()=>sheet.close());
 if(!sheet.open)sheet.showModal();
 layoutDialog();sheet.scrollTop=0;
}
function branches(){
 const x=state.trail.map((it,i)=>{
  if(!Number.isInteger(it.c)&&it.c!=='inspect')return '';
  const node=scenes[it.id];
  return btn('back'+i,'<span>'+(state.side?'もしも':days[node.day])+'</span><b>'+(it.c==='inspect'?node.inspect.label:node.next[it.c].label)+'</b>','row');
 }).join('');
 modal('分岐を選ぶ',x?'<p>選んだ行動の直前に戻ります。以降の進行は上書きされ、集めた結末は残ります。</p>'+x:'<p>まだ選択した場面がありません。</p>');
 state.trail.forEach((_,i)=>{if($('back'+i))bind('back'+i,()=>rewind(i))});
}
function book(){
 let rows='';
 ends.forEach((item,i)=>{
  if(!i)return;
  const found=record.includes(i);
  const row='<span>'+(i===TRUE_END?'真':String(i).padStart(2,'0'))+'</span><b>'+(found?item[0]:'未発見')+'</b>'+(found?ico('book'):ico('lock'));
  rows+=found?btn('e'+i,row,'row'):'<div class="row locked">'+row+'</div>';
 });
 const unlocked=record.includes(TRUE_END);
 modal('結末帳　'+record.length+' / '+(ends.length-1),(unlocked?btn('another','もしも　あの日の約束を破ったら')+'<p class="ifNote">帰郷後の別の物語です。本編の進行は残ります。</p>':'')+rows);
 if(unlocked)bind('another',alternate);
 record.forEach(i=>bind('e'+i,()=>{
  modal(ends[i][0],'<p>'+(i===TRUE_END?'TRUE END':'BAD END　'+String(i).padStart(2,'0'))+'</p><p class="book-copy">'+(i===TRUE_END?ends[i][1]:cause[i])+'</p><p><strong>'+(i===TRUE_END?'余韻':'手がかり')+'</strong><br><span class="explain">'+ends[i][2]+'</span></p>'+(i===4?'<details class="goal14"><summary>分岐に必要な好感度を見る</summary><p>3日目、犬が話を終えたときに7以上あると、別の話が続きます。世話を全部しても、返事次第では届きません。設定で好感度を表示できます。</p></details>':'')+btn('backBook','結末帳に戻る'));
  bind('backBook',book);
 }));
}
function log(){

 if(opening.busy)return;
 let html='<div class="history">';const sounds=[];
 for(const item of [...state.trail,{id:state.id,ptr:state.ptr,flags:state.flags,river:state.river}]){
  const node=scenes[item.id];
  node.pages.slice(0,(item.ptr??node.pages.length-1)+1).forEach((l,index)=>{const t=unpack(l,item);
   if(node.id==='bad11'&&node.framesC[index]===19)t.who='布団の中の私（心の中）';
   if(node.id==='bad14'&&[6,35].includes(node.framesC[index]))t.who='私が言った言葉';
   if(node.id==='bad14'&&[8,37].includes(node.framesC[index])){
    html+='<div class="listenPair14"><strong>母に届いた声</strong><br>'+oldAnswer(item)+'</div>'
   }
   html+='<p data-voice="'+(t.dog?'dog':t.who==='私'?'self':'other')+'"><small>'+t.who+'</small><span class="entry">'+markWords(t.words,item.id).replaceAll('\n','<br>')+'</span></p>';
   if(node.id==='letters'&&index===0){
    const chosen=item.flags?.wipedName;
    if(typeof chosen==='string'&&chosen&&chosen!=='むかし、とある村にね。'&&'むかし、とある村にね。'.includes(chosen))html+='<p class="picked">窓に残した文字　「'+chosen+'」</p>'
   }
   const clue=node.sequence?storyCue(node,index,item):shots.clue(item.id,index,item.flags);
   const label=clue&&foley.caption(clue);
   if(label){
    const sound=clue==='answer'?(item.flags?.awake?'answerAwake':item.flags?.asleep?'answerAsleep':'wire'):clue;
    const k=sounds.push([sound,label])-1;
    html+=prefs.sound?btn('replay'+k,ico('volume')+label,'hear13'):'<div class="soundNote13">'+label+'</div>'
   }
  });
  if(item.c==='inspect'&&node.inspect)html+='<p class="picked">◇ '+node.inspect.label+'<br>'+inspect14.note(item.id)+'</p>';
  if(Number.isInteger(item.c))html+='<p class="picked">◇ '+node.next[item.c].label+'</p>';
 }
 modal('これまでの会話',html+'</div>'+btn('backStory','物語に戻る'));
 bind('backStory',()=>sheet.close());sheet.scrollTop=sheet.scrollHeight;
  if(prefs.sound)for(const [i,[clue,label]]of sounds.entries()){
   const el=$('replay'+i);el.setAttribute('aria-label','音を聞き直す　'+label);
   el.onclick=()=>{
    if(!foley.listen(clue)){el.textContent='音を再開して、もう1度お試しください';return}
    el.innerHTML=ico('volume')+label;el.classList.remove('hearing');void el.offsetWidth;el.classList.add('hearing')
   }
  }
}

function guide(){
 modal('遊び方','<p>雨宿りに来た犬と、3日間を過ごします。<strong>「次へ」</strong>で読み進め、返事や行動を選んでください。</p><p>毛を拭いたり、食事を用意したりすると、犬の気持ちが変わります。設定で好感度を表示できます。濡れた毛を拭き、両側からご飯を握ってのりを巻き、急須を傾けて麦茶を注ぎます。場面ごとの案内を見ながら、指を動かしてみてください。うまくいかなくても、何度でも試せます。</p><p>好感度が高くても、ひとつの選択で結末は変わります。途中で金色の言葉が出たら、気になった物を調べるか、そのまま先へ進めます。絵に触れて調べることもできます。絵に細い金色の線が出たら、光に合わせて指を動かします。「操作を始める」を押すと、絵に直接触れられます。下のボタンをタップしても同じ動きができます。長押しは輪が満ちてから離してください。設定の「絵の操作」を「タップで操作」に替えると、光の場所を短く押して進めます。「動きだけ省く」で動きを止められます。「読み返す」では、音をオンにすると、音の手がかりをもう1度聞けます。読む時間に制限はありません。結末のあと、好きな分岐に戻れます。</p><p>音量は控えめからお試しください。右上の設定で、犬の動きと雨や揺れを別々に調整できます。雨音と効果音は最初からオンです。右上のスピーカーで消音できます。</p><p>'+(canStore?'進行と結末はこのブラウザに自動保存されます。':'今は保存が使えません。この画面を閉じると進行は失われます。')+'</p>'+btn('ok','閉じる'));
 bind('ok',()=>sheet.close());
}
function settings(){
 if(opening.busy)return;
 const row=(id,title,text)=>btn(id,title+'<span>'+text+'</span>','row');
 const playing=app.dataset.mode==='play';
 modal('設定',row('audio','雨音と効果音',prefs.sound?'オン':'オフ')+(prefs.sound&&app.dataset.mode!=='end'?row('repairAudio','音が戻らないとき','鳴らし直す'):'')+row('dogMove','犬の動き',prefs.dogMotion?'オン':'オフ')+row('soft',vibrationAvailable?'雨・揺れ・振動を抑える':'雨と揺れを抑える',prefs.soft?'オン':'オフ')+row('larger','本文の文字',prefs.big?'大きめ':'標準')+row('tapMode','絵の操作',prefs.tapMode?'タップで操作':'なぞる・長押し')+row('scoreView','好感度の表示',prefs.showScore?'表示':'非表示')+
 (playing?btn('change','分岐を選んで戻る'):'')+btn('how','遊び方')+
 (app.dataset.mode!=='home'?btn('return','タイトルへ戻る'):'')+btn('done','閉じる'));
 bind('audio',()=>{toggleSound();settings()});
 if($('repairAudio'))bind('repairAudio',restartAudio);
 bind('dogMove',()=>{prefs.dogMotion=!prefs.dogMotion;apply();save();settings()});
 bind('soft',()=>{prefs.softSet=true;prefs.soft=!prefs.soft;apply();save();settings()});
 bind('tapMode',()=>{prefs.tapMode=!prefs.tapMode;save();settings()});
 bind('scoreView',()=>{prefs.showScore=!prefs.showScore;const v=$('status').querySelector('.love');if(v)v.hidden=!prefs.showScore;save();settings()});
 bind('larger',()=>{prefs.big=!prefs.big;apply();save();settings()});
 bind('how',guide);bind('done',()=>sheet.close());
 if(playing)bind('change',branches);
 if($('return'))bind('return',()=>{if(taskCancel)taskCancel();home()});
}
function confirmNew(){
 modal('はじめから','<p>今の進行を上書きして、初日からやり直しますか？　結末帳はそのまま残ります。</p>'+btn('yes','はじめから遊ぶ')+btn('cancel','やめる'));
 bind('yes',start);bind('cancel',()=>sheet.close());
}
sheet.onclick=e=>{
 if(e.target!==sheet)return;
 const r=sheet.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
};
document.addEventListener('keydown',e=>{
 if(sheet.open||app.dataset.mode!=='play'||e.repeat)return;
 if(e.key==='Escape'&&!opening.busy){settings();return}
 if(['Enter',' ','ArrowRight'].includes(e.key)&&e.target.tagName!=='BUTTON'){e.preventDefault();advance()}
});
document.addEventListener('visibilitychange',()=>{rain();if(document.hidden){setAudio();clearBeats();foley.stop();stopPerformance()}else{leftPage=false;returnAudio();if(app.dataset.mode==='play'&&!cur().sequence)expression()}});
window.addEventListener('pagehide',()=>{leftPage=true;stopPerformance();clearBeats();setAudio()});
// Do not resize the playing surface on pinch zoom. Visual viewport changes
// without window.resize occur when the in-app toolbar is shown or hidden.
let boundsKey='',resizeFrame=0;
function syncViewport(){
 const vv=window.visualViewport;
 if(vv&&Math.abs(vv.scale-1)>.02)return false;
 const w=Math.min(innerWidth,Math.round(vv?.width||innerWidth)),h=Math.min(innerHeight,Math.round(vv?.height||innerHeight));
 if(w<1||h<1)return false;
 const x=Math.max(0,Math.round(vv?.offsetLeft||0)),y=Math.max(0,Math.round(vv?.offsetTop||0));
 const k=w+','+h+','+x+','+y;if(k===boundsKey)return false;
 boundsKey=k;
 for(const [prop,v] of Object.entries({winW:w,winH:h,winLeft:x,winTop:y}))document.documentElement.style.setProperty('--'+prop,v+'px');
 return true
}
function refit(){
 cancelAnimationFrame(resizeFrame);
 resizeFrame=requestAnimationFrame(()=>{
  if(!syncViewport()&&width===app.clientWidth&&height===app.clientHeight)return;
  fit();layoutReading();if(sheet.open)layoutDialog()
 })
}
window.addEventListener('resize',refit);
window.visualViewport?.addEventListener('resize',refit);
window.visualViewport?.addEventListener('scroll',refit);
window.addEventListener('orientationchange',()=>{refit();setTimeout(refit,280)});
function resumeArt(){
 if(document.hidden)return;
 syncViewport();fit();dogMotion.wake();layoutReading();
 if(app.dataset.mode==='play'&&!blinkTrack&&!cur().sequence)expression();
}
window.addEventListener('pageshow',()=>{leftPage=false;resumeArt();returnAudio()});
window.addEventListener('focus',()=>{if(!document.hidden){dogMotion.wake();returnAudio()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeArt()});
document.addEventListener('resume',returnAudio);
sheet.addEventListener('close',()=>{if(!sheet.open){postcards.clean();foley.stop();if(context)setAudio()}dogMotion.wake();layoutReading()});
document.fonts?.ready.then(()=>{layoutReading();if(sheet.open)layoutDialog()});
syncViewport();fit();apply();home(true);
opening.watch();firstVoice.watch();
