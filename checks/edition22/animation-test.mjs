// Exercise the actual animation loop and guard under sparse frame callbacks,
// with simulated monotonic time. No network, DOM engine or display required.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const code=n=>fs.readFileSync(new URL('../../dist/edition22/'+n+'.js',import.meta.url),'utf8');
const source=code('stage');
for(const fps of [60,30,5,1,0]){
 let now=0,seq=0,seen=[],clock=new Map(),finish=0,switched=0;
 const schedule=(action,ms)=>{clock.set(++seq,{time:now+ms,action});return seq};
 const ctx={clearRect(){},drawImage(img,x,y){seen.push(Math.floor((x-1)/362)+4*Math.floor((y-1)/362))}};
 const elem={classList:{add(){},remove(){}},getContext(){return ctx}};
 const env={
  performance:{now:()=>now},document:{hidden:false,getElementById:()=>elem},app:elem,$:()=>elem,sheet:{open:false},
  prefs:{dogMotion:true,soft:false},state:{id:"turn",ptr:0},Image:class{addEventListener(){}naturalWidth=1448;naturalHeight=1086;complete=true},
  setTimeout:schedule,clearTimeout:t=>clock.delete(t),requestAnimationFrame:fn=>schedule(fn,fps?1000/fps:20000),
  cancelAnimationFrame:t=>clock.delete(t),foley:{play(){}},mixScene(){},setWarm(){switched=now},reveal(){finish=now}
 };
 vm.createContext(env);vm.runInContext(source,env);
 env.turnAround();
 for(let i=0;i<300&&clock.size;i++){
  const [id,event]=[...clock].sort((a,b)=>a[1].time-b[1].time)[0];clock.delete(id);now=event.time;event.action(now)
 }
 assert.equal(new Set(seen).size,12);assert(switched>=934&&switched<=1010,switched);
 assert(finish>=1720&&finish<=1780,finish);
 assert.equal(clock.size,0);
 console.log(fps+' fps', {frames:new Set(seen).size,horror:Math.round(switched),end:Math.round(finish)})
}

// Use the real controller, including the wait, the 125ms exposure and cleanup.
{
 const clock=new Map(),prefs={soft:false,dogMotion:true},sheet={open:false};
 const doc={hidden:false},app={dataset:{mode:'play'},classList:{contains:()=>false}};
 let seq=0,visible=true;
 const register={dataset:{},isConnected:true,removeAttribute(k){assert.equal(k,'data-blink');delete this.dataset.blink}};
 const img={complete:true,naturalWidth:1254};
 const env={app,prefs,sheet,document:doc,$:()=>({querySelector:s=>visible&&s.includes('p3-genkan')?register:null}),
  preload:name=>{assert.equal(name,'r32-lids');return img},
  setTimeout(fn,ms){clock.set(++seq,{fn,ms});return seq},clearTimeout:i=>clock.delete(i)};
 vm.createContext(env);vm.runInContext(code('actor'),env);
 const run=()=>{
  assert.equal(clock.size,1);
  const [key,v]=[...clock][0];clock.delete(key);v.fn();return v.ms
 };
 env.syncBreath();env.syncBreath();
 const first=run();assert(first>=4200&&first<=7300);
 assert.equal(register.dataset.blink,'yes');assert.equal(run(),125);assert(!register.dataset.blink);
 for(const [o,k,v] of [[prefs,'soft',true],[prefs,'dogMotion',false],[doc,'hidden',true],[app.dataset,'mode','home']]){
  run();assert(register.dataset.blink);const was=o[k];o[k]=v;
  env.syncBreath();assert(!register.dataset.blink);assert.equal(clock.size,0);
  o[k]=was;env.syncBreath();
 }
 run();assert(register.dataset.blink);app.dataset.line=7;env.syncBreath();
 assert(!register.dataset.blink);run();assert(register.dataset.blink);
 sheet.open=true;env.syncBreath();assert(!register.dataset.blink);assert.equal(clock.size,0);
 sheet.open=false;env.syncBreath();
 sheet.open=true;run();assert(!register.dataset.blink);sheet.open=false;
 img.naturalWidth=0;run();assert(!register.dataset.blink);img.naturalWidth=1254;
 run();visible=false;env.syncBreath();assert(!register.dataset.blink);assert.equal(clock.size,0);
 console.log('Blink: single timer, registered frame, motion settings, failed image, dialog, hide, home and page change passed.');
}
// Interruption, late load and exactly when the first profile is visible.
{
 let time=0,frame,shown=[],cue=[],finish=0;
 const paint={clearRect(){},drawImage(img,x,y){shown.push((x-1)/362+4*(y-1)/362)}};
 const e={classList:{add(){},remove(){}},getContext:()=>paint};
 const env={document:{hidden:false,getElementById:()=>e},$:()=>e,app:e,sheet:{open:false},performance:{now:()=>time},
  state:{id:'turn',ptr:0},prefs:{dogMotion:true,soft:false},Image:class{addEventListener(){}naturalWidth=1448;naturalHeight=1086;complete=true},
  setWarm:()=>cue.push(time),mixScene(){},foley:{play(){}},reveal(){finish++},setTimeout(){},clearTimeout(){},
  requestAnimationFrame:cb=>{frame=cb;return 1},cancelAnimationFrame(){}};
 vm.createContext(env);vm.runInContext(source,env);
 const tick=ms=>{time=ms;frame()};
 env.turnAround();env.turnAround();
 for(let t=10;t<934;t+=10)tick(t);tick(933);
 assert.equal(Math.max(...shown),6);assert.equal(cue.length,0);
 tick(934);assert.equal(shown.at(-1),7);assert.deepEqual(cue,[934]);
 for(let t=950;t<=1720;t+=10)tick(t);
 assert.equal(finish,1);assert.equal(new Set(shown).size,12);
 env.turnAround();tick(1740);env.stopTurn();tick(1900);assert.equal(finish,1);
 const img=env.preload('turning');img.complete=false;env.turnAround();assert.equal(finish,2);
 img.complete=true;img.naturalWidth=0;env.turnAround();assert.equal(finish,3);
 img.naturalWidth=1448;env.prefs.soft=true;env.turnAround();assert.equal(finish,4);
 env.prefs.soft=false;env.prefs.dogMotion=false;env.turnAround();assert.equal(finish,5);
 console.log('At 933 ms last frame 6, at 934 ms frame 7, 1720 ms finish. Double start, exit, delayed/failed image and motion off passed.');
}
