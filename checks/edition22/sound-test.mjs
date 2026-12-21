// Deterministic signal-model test. This verifies the audio parameter schedules
// and predicted output of each isolated cue, not the physical iPhone speaker.
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const code=n=>fs.readFileSync(new URL('../../dist/edition22/'+n+'.js',import.meta.url),'utf8');
let seed=37;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const params=()=>({events:[],setValueAtTime(v,t){this.events.push([t,v])},linearRampToValueAtTime(v,t){this.events.push([t,v])},exponentialRampToValueAtTime(v,t){assert(v>0);this.events.push([t,v])}});
const connect=function(node){this.out=node};
let sources=[];
const ctx={currentTime:0,state:'running',
 createBufferSource(){return {connect,start(t,offset){this.t=t;this.offset=offset;sources.push(this)},stop(){}}},
 createBiquadFilter(){return {frequency:params(),Q:params(),connect}},
 createGain(){return {gain:params(),connect}},createStereoPanner(){return {pan:params(),connect}}
};
const env={context:ctx,noise:{},master:{},sheet:{open:false},document:{hidden:false},prefs:{sound:true},state:{flags:{awake:true}},Math:Object.assign(Object.create(Math),{random})};
vm.createContext(env);
vm.runInContext(['manuscript','routes','direction','foley'].map(code).join('\n')+'\nObject.assign(this,{foley,perform,cueSheet})',env);
const list=new Set(Object.values(env.cueSheet).map(row=>row[0]).filter(s=>s!=='memory'&&s!=='-'));
for(const s of ['tail+laughUnder','wood+quiltCut','wash+claw+teaStop','clink+shutter','shortExhale','wipe','line','glassNail','press','snapKey','rock','shutter','floorStep'])list.add(s);
env.setTimeout=(fn,ms)=>{ctx.currentTime=ms/1000;fn();ctx.currentTime=0};
for(const rate of [44100,48000]){
 const noise=Float32Array.from({length:rate*3.5},()=>random()*2-1);
 let highest=0,lowest=1,shapes=0;
 for(const name of list){
  sources=[];env.perform(name);
  assert(sources.length,'No sound scheduled: '+name);
  const L=new Float32Array(rate*7),R=new Float32Array(rate*7);
  for(const src of sources){
   shapes++;
   const filter=src.out,vol=filter.out,pan=vol.out.pan.value;
   const [[begin,hz],[stop,endHz]]=filter.frequency.events;
   const [[t0,v0],[attack,level],[t1,v1]]=vol.gain.events;
   assert.equal(begin,t0);assert.equal(stop,t1);assert(t1>attack&&attack>begin&&level>0&&hz>0&&endHz>0&&Math.abs(pan)<=1,name);
   assert(['lowpass','bandpass'].includes(filter.type));
   const q=filter.type==='lowpass'?10**(filter.Q.value/20):filter.Q.value;
   const gl=.56*Math.cos((pan+1)*Math.PI/4),gr=.56*Math.sin((pan+1)*Math.PI/4);
   let y1=0,y2=0,x1=0,x2=0;
   for(let i=Math.ceil(t0*rate);i<t1*rate;i++){
    const t=i/rate,ct=(t-t0)/(t1-t0);
    const omega=2*Math.PI*hz*(endHz/hz)**ct/rate,alpha=Math.sin(omega)/(2*q),cos=Math.cos(omega);
    const x=noise[Math.floor((src.offset+t-t0)*rate)%noise.length];
    const z=filter.type==='bandpass'?alpha*(x-x2):(1-cos)*.5*(x+2*x1+x2);
    const y=(z+2*cos*y1-(1-alpha)*y2)/(1+alpha);y2=y1;y1=y;x2=x1;x1=x;
    const amp=t<attack?v0+(level-v0)*(t-t0)/(attack-t0):level*(v1/level)**((t-attack)/(t1-attack));
    L[i]+=gl*y*amp;R[i]+=gr*y*amp;
   }
  }
  let peak=0;for(let i=0;i<L.length;i++)peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));
  assert(peak>=.0001&&peak<1,name+' peak: '+peak);highest=Math.max(peak,highest);lowest=Math.min(peak,lowest);
  env.foley.detach()
 }
 console.log({rate,schedules:list.size,shapes,lowestPeak:lowest,highestPeak:highest});
}
env.prefs.sound=false;sources=[];for(const n of list)env.perform(n);assert.equal(sources.length,0);
console.log('Muting prevented all scheduled effects.')
