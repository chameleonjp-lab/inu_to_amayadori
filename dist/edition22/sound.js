let floorHum,receiverHum;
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
 soundsQueued.forEach(clearTimeout);soundsQueued=[];
 floorHum=receiverHum=null;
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
 // The well motor and the open line must outlast a page if the character
 // is still listening. Use independent bands of the same non-musical noise.
 function band(freq,q){
  const filter=c.createBiquadFilter(),amp=c.createGain();
  filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;
  amp.gain.value=0;n.connect(filter);filter.connect(amp);amp.connect(master);return amp;
 }
 floorHum=band(184,2.8);receiverHum=band(430,12);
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
 const gain=sheet.open?0:ambience();
 shower.gain.cancelScheduledValues(t);
 shower.gain.setTargetAtTime(gain,t,turning.hush||!gain ? .019 : turning.busy ? .035 : .14);
 const live=app.dataset.mode==='play'&&!sheet.open&&state;
 const pump=live&&state.id==='wellCheck'&&(state.ptr<5||state.ptr===5&&!state.done);
 const line=live&&state.id==='gift'&&state.ptr>=42&&state.ptr<52;
 for(const [bus,value] of [[floorHum,pump ? .193 : 0],[receiverHum,line ? .083 : 0]]){
  if(!bus)continue;
  bus.gain.cancelScheduledValues(t);
  bus.gain.setTargetAtTime(value,t,value ? .059 : .014)
 }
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
