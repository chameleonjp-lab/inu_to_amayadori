// Run with node checks/edition22/paths-test.mjs. No network, dependencies, or real browser saves.
// Policy below is independent of the two applications' code. It is frozen to the approved edition 22.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const dist=new URL('../../dist/',import.meta.url);
const dir=new URL('edition22/',dist);
const sandbox=vm.createContext({});
for(const file of ['manuscript.js','routes.js'])vm.runInContext(readFileSync(new URL(file,dir),'utf8'),sandbox,{filename:file});
const {scenes,ends,initial,variant,choices,route,unpack,validState,rewindTo}=vm.runInContext(
  '({scenes,ends,initial,variant,choices,route,unpack,validState,rewindTo})',sandbox);
const clone=x=>JSON.parse(JSON.stringify(x));
const index=Array.from({length:16},(_,n)=>n);
const endings=new Map(index.map(n=>[n===15?'vow':n===0?'keep':'bad'+n,n]));
const side=new Set(['remember','another','keep','confide','bad14']);
const picks=new Set(['flood','spring','bowl','bye']);
// Each row contains the scene followed by its ordered exits. +1/-1 and a flag are optional.
// The remembered plate angle changes a line, never the score. Two conditional gates are handled below.
const graph=Object.fromEntries(`
start outside
orient turn
turn door
door wet lock
lock bad1
wet towel wait
towel dry+1:towel
dry peg
wait peg
peg tag food
tag food:tagBack tie
tie bad9
food alone rice
rice ate+1:rice
ate machine
alone machine
machine wellCheck flight
wellCheck flight well
well bad10
flight computer
computer teach+1:pc close
teach camera
close camera
camera past photo
photo bad2
past bed:bed floor
bed sleep
floor sleep
sleep awake:awake asleep:asleep
awake morning
asleep morning
morning quilt kitchen
quilt kitchen:quiltLeft wake
wake bad11
kitchen tea
tea pour thirst
pour drink+1:tea
drink story
thirst story
story flood
flood same+1 doubt
same listen
doubt listen
listen spring
spring kind+1 curse+1 weather-1
kind bowl
curse bowl
weather bowl
bowl offerDrink+1 askPlace+1 closeWindow
offerDrink work
askPlace work
closeWindow work
work dig
dig mountain stay
mountain bad3
stay porch
porch caller bye
caller shut welcome
shut bye
welcome bad12
bye memory+1 forgot forgot-1
memory name
forgot name
name recall
recall askName
askName nod+1 word
nod letters
word letters
letters map
map address
address hot
hot threshold
threshold god
god believe believe:listenAfraid liar
liar liar2
liar2 bad5
resident list
list bad4
gift promise cede
cede bad13
promise leave
leave phone run noon
phone broadcast
broadcast bad6
noon bell
bell bad7
run truck
truck lost tell
tell bad8
lost calls
calls mom
mom town
town homeAgain
homeAgain years
years echo
echo vow
remember another:awake another:asleep
another keep confide
confide bad14
`.trim().split('\n').map(line=>{
  const [id,...out]=line.split(' ');
  return [id,out.map(s=>{
    const [,to,delta,flag]=/^(\w+)([+-]1)?(?::(\w+))?$/.exec(s);
    return {to,points:Number(delta||0),flag:flag||''};
  })];
}));
function expectedExits({id,score},still){
  if(endings.has(id))return [];
  if(id==='outside')return [{to:still?'orient':'turn',points:0,flag:''}];
  if(id==='believe')return [{to:score>=5?'gift':'resident',points:0,flag:''}];
  return graph[id];
}
const conditions={
  food:['tagBack',f=>!f.tagBack],
  camera:['pc',f=>!f.pc],map:['pc',f=>!f.pc],
  morning:['bed',f=>!f.bed],kitchen:['quiltLeft',f=>!f.quiltLeft],
  pour:['rice',f=>!!f.rice],bowl:['rice',f=>!!f.rice],homeAgain:['rice',f=>!f.rice],
  work:['tea',f=>!f.tea],bye:['tea',f=>!f.tea],forgot:['byePick',f=>f.byePick!==1],
  believe:['listenAfraid',f=>!!f.listenAfraid],
  resident:['springPick floodPick tea pc bowlPick',f=>[f.springPick===2,f.floodPick===1,!f.tea,!f.pc,f.bowlPick===2,true].indexOf(true)],
  gift:['towel rice tea',f=>[!!f.towel,!!f.rice,!!f.tea,true].indexOf(true)],
  calls:['plateAngle',f=>f.plateAngle===180],
  mom:['asleep',f=>!!f.asleep],another:['asleep',f=>!!f.asleep],bad14:['asleep',f=>!!f.asleep]
};
// All route choices depend only on outside's image mode and believe's score.
// Retain every flag which can still affect a later paragraph in the suffix cache.
const downstream=new Map();
function live(id){
  if(!downstream.has(id)){
    const keys=new Set(conditions[id]?.[0].split(' ')||[]);
    for(const branch of [true,false])for(const {to} of expectedExits({id,score:branch?9:0},branch)){
      for(const flag of live(to))keys.add(flag);
    }
    downstream.set(id,Array.from(keys));
  }
  return downstream.get(id);
}
const cache=new Map(),seen=new Set(),checkedEdges=new Set(),reachedLines=new Set(),checkedVariants=new Set();
const scores={resident:new Set(),gift:new Set()},finished=new Map(),branches=new Map();
let successfulLoads=0,rewinds=0,tampering=0,validEdges=0;
function resumable(x,comment=''){
  assert.equal(validState(clone(x)),true,'Rejected valid save '+x.id+':'+(x.ptr+1)+' '+comment);
  successfulLoads++;
}
function reject(x,why){
  assert.equal(validState(clone(x)),false,'Accepted invalid save: '+why);
  tampering++;
}
function checkPage(x,p,ptr){
  const {id,flags}=x;
  const v=p.lines.length===1?0:Number(conditions[id][1](flags));
  const k=id+'/'+ptr+'/'+v;
  if(p.lines.length>1){
    assert.equal(variant(id,flags),v,'Wrong variant '+id+' '+JSON.stringify(flags));
    checkedVariants.add(k);
  }
  if(reachedLines.has(k))return;
  reachedLines.add(k);
  const l=unpack(p,{...x,ptr});
  assert.equal(l.words,p.lines[v][1],k);
  assert.equal(l.who,p.lines[v][0],k);
}
// Move exactly as a reader would, only storing completed shots on their assigned pages.
function advancePage(x,ptr,plate){
  x.ptr=ptr;
  x.done=!!scenes[x.id].pages[ptr].cut;
  if(x.id==='start'&&ptr===2)x.flags.plateAngle=plate;
  if(x.id==='god'&&ptr===53)x.flags.basinX=.51;
}
const multi=new Map(Object.values(scenes).map(s=>[s.id,s.pages.flatMap((p,ptr)=>p.lines.length>1?[ptr]:[])]));
function walk(x,still=false,plate=0){
  const {id,flags,score,trail}=x,node=scenes[id];
  assert(node,id);
  assert(trail.length<117,id);
  assert(score>=0&&score<=9&&Number.isInteger(score),id);
  assert.equal(x.side,side.has(id),id);
  assert.equal(x.ptr,0);assert.equal(x.done,false);
  const key=[id,score,still,plate,...live(id).map(k=>flags[k])].join('/');
  if(cache.has(key))return cache.get(key);
  const first=!seen.has(id);
  seen.add(id);
  if(scores[id])scores[id].add(score);
  if(first){
    for(const [ptr,p] of node.pages.entries()){
      x.ptr=ptr;x.done=false;
      resumable(x);
      checkPage(x,p,ptr);
      advancePage(x,ptr,plate);
      if(p.cut)resumable(x,'shot completed');
    }
  }else{
    for(const ptr of multi.get(id))checkPage(x,node.pages[ptr],ptr);
    if(id==='start')advancePage(x,2,plate);
    if(id==='god')advancePage(x,53,plate);
    advancePage(x,node.pages.length-1,plate);
  }
  const rows=choices(node,x,still),expected=expectedExits(x,still);
  assert.equal(rows.length,expected.length,id);
  const counts=index.map(()=>0);
  if(endings.has(id)){
    const no=endings.get(id);
    assert.equal(node.go,no,id);if(no)assert(node.end&&ends[no],id);
    if(!finished.has(no)){
      const save=clone({...x,end:no});
      resumable(save);finished.set(no,save);
      for(let i=0;i<trail.length;i++){
        const r=rewindTo(save,i),m=trail[i];
        resumable(r,'rewind from '+no);
        assert.equal(r.id,m.id);assert.equal(r.score,m.score);
        assert.deepEqual(clone(r.flags),clone(m.flags));
        assert.equal(r.trail.length,i);assert.equal(r.end,undefined);
        assert.equal(r.ptr,scenes[m.id].pages.length-1);
        assert.equal(r.done,!!scenes[m.id].pages.at(-1).cut);rewinds++;
      }
    }
    counts[no]=1;
  }
  for(const [i,e] of expected.entries()){
    const row=rows[i],edge=id+'/'+i+'/'+e.to;
    assert.equal(row.to,e.to,edge);assert.equal(row.points??0,e.points,edge);assert.equal(row.flag??'',e.flag,edge);
    const f={...flags};
    if(picks.has(id))f[id+'Pick']=i;
    if(e.flag)f[e.flag]=true;
    const child=route(x,i,still);
    assert.equal(child.id,e.to,edge);
    assert.equal(child.score,Math.max(0,Math.min(9,score+e.points)),edge);
    assert.equal(child.trail.length,trail.length+1,edge);
    assert.equal(child.trail.at(-1).c,expected.length>1?i:undefined,edge);
    assert.equal(Object.keys(f).length,Object.keys(child.flags).length,edge);
    for(const k of Object.keys(f))assert.equal(child.flags[k],f[k],edge+' '+k);
    validEdges++;
    if(!checkedEdges.has(edge)){
      checkedEdges.add(edge);
      resumable(child,'enter via '+edge);
      const again=rewindTo(child,trail.length);
      assert.deepEqual(clone(again),clone(x),edge);
      resumable(again,'reverse '+edge);
      const replay=route(again,i,still);
      assert.deepEqual(clone(replay),clone(child),'duplicate points after '+edge);rewinds++;
      if(expected.length>1)branches.set(id,clone(x));
    }
    const suffix=walk(child,still,plate);
    for(const n of index)counts[n]+=suffix[n];
  }
  cache.set(key,counts);
  return counts;
}
const main=[0,1,32,9216,132352,110592,88832,88832,88832,2,8,128,9216,88832,0,88832];
for(const still of [false,true])for(const plate of [0,180]){
  assert.deepEqual(walk(initial(),still,plate),main,'different routes '+JSON.stringify({still,plate}));
}
const book=index.map(n=>n===0||n===14?2:0);
assert.deepEqual(walk(initial('remember')),book);
for(const reply of ['asleep','awake']){
  const inherited=initial('remember',{[reply]:true});
  assert.equal(inherited.flags[reply],true);resumable(inherited);
  for(const i of [0,1]){
    const x=route(inherited,i);
    assert.equal(x.flags[i?'asleep':'awake'],true);
    assert(!x.flags[i?'awake':'asleep'],'contradictory first-night replies');
    resumable(x);resumable(rewindTo(x,0));assert.equal(variant('another',x.flags),i);
  }
}
assert.equal(Object.keys(scenes).length,117);assert.equal(seen.size,117);
assert.equal(checkedEdges.size,136);assert.equal(finished.size,16);
assert.equal(reachedLines.size,2337);assert.equal(checkedVariants.size,54);
assert.deepEqual([...scores.resident].sort(),[0,1,2,3,4]);
assert.deepEqual([...scores.gift].sort(),[5,6,7,8,9]);
assert.equal(Object.values(scenes).reduce((n,s)=>n+s.pages.length,0),2307);
const won=finished.get(15);
for(const [invalid,why] of [
  [null,'null'],[{},'empty'],[[], 'array'],[{...won,id:'constructor'},'prototype id'],
  [{...won,ptr:-1},'negative paragraph'],[{...won,ptr:scenes.vow.pages.length},'overrun'],
  [{...won,ptr:0},'ending before final page'],[{...won,score:10},'old score'],
  [{...won,score:won.score-1},'forged score'],[{...won,flags:['tea']},'non-object flags'],
  [{...won,side:true},'wrong story'],[{...won,end:4},'ending mismatch'],
  [{...won,trail:[]},'orphan ending'],[{...won,trail:won.trail.slice(1)},'truncated trail'],
  [{...won,trail:[...won.trail,...won.trail]},'duplicate trail'],
  [{...won,flags:{...won.flags,plateAngle:777}},'invalid plate'],
  [{...won,flags:{...won.flags,basinX:42}},'invalid basin'],
  [{...won,done:true},'completion outside a shot'],
  [{...initial(),flags:{tea:true}},'prepaid tea'],
  [{...initial(),flags:{plateAngle:180}},'plate before shot'],
  [{...initial(),flags:{basinX:.51}},'basin before shot'],
  [{...initial(),ptr:2,done:true},'missing plate angle'],
  [{...initial('remember'),flags:{awake:true,asleep:true}},'both replies'],
  [{...finished.get(0),end:14},'numbered extra ending from keep']
])reject(invalid,why);
for(const [key,value] of [['c',999],['c',1],['c',.5],['c','0'],['id','vow'],['score',4],['flags',{towel:true}]]){
  const copy=clone(won);copy.trail.find(m=>m.id==='door')[key]=value;reject(copy,'door '+key+'='+JSON.stringify(value));
}
for(const x of branches.values()){
  for(const bad of [-1,.5,choices(scenes[x.id],x).length])assert.throws(()=>route(x,bad),x.id+' route '+bad);
}
// Exercise the actual save/load functions using a new, isolated key/value store per case.
// No browser or player profile is involved, including when storage fails.
const legacy='aritou-three-nights-v1',old='amayadori-player-18',own='amayadori-player-22';
const script=new vm.Script(readFileSync(new URL('play.js',dir),'utf8')+
  '\nloadSave();save();JSON.stringify({state,mainRun,record,prefs,legacyProgress,priorProgress,canStore})');
let storageTests=0;
function reload(data,fail=''){
  const storage=structuredClone(data);
  const localStorage={
    getItem(k){if(fail==='deny')throw Error('Blocked');return storage[k]??null},
    setItem(k,v){if(fail)throw Error('Quota');storage[k]=v}
  };
  const attrs=new Set();
  const warning={hidden:true,hasAttribute:k=>attrs.has(k),toggleAttribute(k,on){if(on)attrs.add(k);else attrs.delete(k)}};
  const result=JSON.parse(script.runInNewContext({localStorage,validState,window:{},clearTimeout,setTimeout,
    document:{getElementById:id=>id==='notice'?warning:{}}}));
  assert.equal(warning.hidden,!fail);
  assert.equal(warning.hasAttribute('data-unsaved'),!!fail);
  if(fail)assert.match(warning.textContent,/未保存/);
  assert.equal(storage[old],data[old]);assert.equal(storage[legacy],data[legacy]);
  if(!fail){
    const saved=JSON.parse(storage[own]);assert.equal(saved.edition,22);
    for(const field of ['state','mainRun','record','prefs'])assert.deepEqual(saved[field],result[field]);
  }else{
    assert.equal(result.canStore,false);
    assert.deepEqual(storage,data);
  }
  storageTests++;
  return result;
}
const previous={[old]:JSON.stringify({edition:18,state:won,record:[1,15,0,2,1,'5',16],prefs:{sound:false,big:true}})};
for(const data of [previous,{...previous,[own]:'[oops'}, {...previous,[own]:previous[old]}]){
  const x=reload(data);
  assert.equal(x.state,null);assert.equal(x.priorProgress,true);assert.deepEqual(x.record,[1,15,2]);
  assert.equal(x.prefs.sound,false);assert.equal(x.prefs.big,true);
}
assert.deepEqual(reload({[legacy]:JSON.stringify({edition:7,record:[9,2,3]})}).record,[15,2,3]);
const load22=(state,mainRun,record=[15])=>({...previous,[own]:JSON.stringify({edition:22,state,mainRun,record})});
for(const [n,x] of finished){
  const restore=reload(load22(x,x.side?won:null));
  assert.deepEqual(restore.state,x);assert.deepEqual(restore.mainRun,x.side?won:null);
}
assert.equal(reload(load22(finished.get(14),null,[])).state,null,'locked side story opened');
assert.deepEqual(reload(load22({...finished.get(14),ptr:-1},won)).state,won,'valid main save discarded');
assert.equal(reload(load22({...won,score:-1},null)).state,null);
assert.deepEqual(reload(load22(won,null),'quota').state,won);
assert.equal(reload(load22(won,null),'deny').state,null);
console.log(JSON.stringify({
  scenes:seen.size,edges:checkedEdges.size,choiceScenes:branches.size,pages:2307,lines:reachedLines.size,
  conditionalLines:checkedVariants.size,mainPathsPerImageMode:main.reduce((a,b)=>a+b),alternatePaths:4,
  reachableEndings:finished.size-1,keepSeparate:finished.has(0),runtimeTransitions:validEdges,
  validSaves:successfulLoads,rewinds,storageTests,rejectedMalformedSaves:tampering
}));
