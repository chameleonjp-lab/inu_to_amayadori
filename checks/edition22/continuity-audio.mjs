// Verify what actually plays, including silent pages, automatic scenes, and replay.
// No system audio, account storage or network access is required.
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const code=n=>readFileSync(new URL('../../dist/edition22/'+n+'.js',import.meta.url),'utf8')
const events=[],queue=new Set()
let now=0
const shape=()=>({setTargetAtTime(v){this.last=v},setValueAtTime(v){this.last=v},cancelScheduledValues(){}})
const gain=()=>({gain:shape()})
const env={performance:{now:()=>now},until:0,state:null,document:{hidden:false,createElement:()=>({}),addEventListener(){}},
 sheet:{open:false},prefs:{sound:true},app:{dataset:{mode:'play'}},turning:{hush:false},frontView:'front',porchView:'porch',activeSet:{base:'room'},$:()=>({insertBefore(){}}),
 foley:{play(name){events.push([name,now])},listen(name,follow){events.push([name,follow])},stop(){events.length=0}},
 setTimeout(fn,wait){const entry={fn,at:now+wait};queue.add(entry);return entry},clearTimeout(entry){queue.delete(entry)}
}
vm.createContext(env)
vm.runInContext(['manuscript','routes','direction','sound'].map(code).join('\n'),env)
Object.assign(env,{master:gain(),shower:gain(),floorHum:gain(),receiverHum:gain()})
vm.runInContext('context={currentTime:0};master=globalThis.master;shower=globalThis.shower;floorHum=globalThis.floorHum;receiverHum=globalThis.receiverHum',env)
function drain(){
 for(const event of [...queue].sort((a,b)=>a.at-b.at)){
  queue.delete(event); now=event.at;event.fn()
 }
}
function show(id,line,flags={},done=false){
 env.quiet();now=0;env.until=0;env.state={id,ptr:line-1,flags,done}
 env.mixScene()
 return env.getCue()[0]
}
function verify(id,line,expected,flags={}){
 const cue=show(id,line,flags)
 env.perform(cue);env.protectCue(cue)
 drain();assert.deepEqual(events.map(p=>p[0]),expected,id+line)
 if(events.length)assert(env.until>=events.at(-1)[1],id+line+' omitted final sound')
}
verify('machine',2,['tapOpen','wash','tapClose'])
verify('machine',9,['floorClose'])
verify('machine',14,['slipClose'])
verify('machine',15,['floorSlip'])
verify('machine',25,['tapOpen'])
verify('well',4,['pump'])
verify('wellCheck',17,['scratch','gurgleTwo'])
verify('bad10',1,['tapClose'])
verify('bad10',33,['tapOpen'])
for(const [id,n] of [['door',2],['flight',11],['sleep',15],['quilt',2],['bowl',7],['caller',11],['broadcast',2],['bad5',9]])verify(id,n,[])
verify('kitchen',1,['wood','quiltCut'],{quiltLeft:true});verify('kitchen',1,['wood'])
for(const [id,line] of [['mom',6],['another',1],['bad14',19]]){
 verify(id,line,['tail','laughUnder'],{asleep:true})
 verify(id,line,['dragPillow'],{awake:true})
}
verify('leave',7,['incomingCall','incomingCall','incomingCall'])
assert.deepEqual(events.map(p=>p[1]),[0,545,1465])
// The caller has no knock pattern. The reader learns the source at door 27.
verify('start',10,['scratch']);verify('start',13,[])
verify('outside',9,['insideDoor']);verify('door',27,['scratch']);verify('door',28,[])
verify('bad1',10,['scratch']);verify('bad1',11,[]);verify('bad1',14,['approach'])
verify('dig',1,['line','cough']);verify('dig',5,['paper'])
verify('believe',3,['line','cough']);verify('believe',6,['cup'])
verify('run',13,['cough']);verify('run',15,['whisper']);verify('run',16,['rub'])
verify('bad2',12,['approach']);verify('bad5',8,[]);verify('bad5',13,['singleMetal','radio'])
assert.deepEqual(events.map(e=>e[1]),[0,419])
for(const [id,n] of [['start',10],['start',13],['outside',9],['outside',11],['door',8]]){
 show(id,n);assert.doesNotMatch(env.getCue()[1]||'',/爪|指輪|合図|戸の内側|かり、かり/)
}
verify('bad11',16,['pawSignal']);verify('bad11',26,['shortExhale','shortExhale'])
verify('bad11',27,['pawTwo']);verify('bad11',31,['pawLast'])
show('wellCheck',6);assert(env.floorHum.gain.last>0)
show('wellCheck',6,{},true);assert.equal(env.floorHum.gain.last,0)
show('bad10',23);assert(env.shower.gain.last>0)
show('bad10',23,{},true);assert.equal(env.shower.gain.last,0)
show('gift',52);assert(env.receiverHum.gain.last>0)
show('gift',53);assert.equal(env.receiverHum.gain.last,0)
for(const [id,n] of [['liar',3],['liar2',4],['bad5',6],['address',9],['turn',2],['truck',27],['mountain',13],['bad8',3]]){
 show(id,n);assert.equal(env.shower.gain.last,0)
}
for(const [id,n] of [['god',55],['quilt',2],['truck',26],['mountain',12]]){
 show(id,n);assert(env.shower.gain.last>0)
}
verify('phone',2,['receiverBreath'])
verify('bad6',12,['snapKey','grateBreath'])
verify('bad6',20,['jarBreath']);verify('bad6',21,['clothPop'])
verify('bad13',10,['floorStep','heelTap'])
assert.deepEqual(events.map(e=>e[1]),[0,378])
assert(env.until>=610)
assert.deepEqual(events.map(e=>e[0]),['floorStep','heelTap'])
verify('start',3,['clink','shutter'])
assert.deepEqual(events.map(e=>e[1]),[0,385])
verify('teach',6,['keyThree'])
assert(env.until>=795)
verify('pour',7,['wash','claw','teaStop'])
assert.deepEqual(events.map(e=>e[1]),[0,414,510])
show('pour',7);env.perform(env.getCue()[0]);env.quiet();drain();assert.equal(events.length,0)
show('leave',7);env.perform('ring3');env.quiet();drain();assert.equal(events.length,0)
show('leave',7);env.sheet.open=true;env.perform('ring3',true);drain();assert.deepEqual(events.map(e=>e[1]),[false,true,true])
env.prefs.sound=false;env.perform('ring3',true);drain();assert.equal(events.length,3)
console.log('Sound cues, silence, timing guards, automatic scene sound, alternate replies, replay and cancellation passed.')
