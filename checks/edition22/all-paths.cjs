'use strict';
const fs=require('fs'),assert=require('node:assert/strict');
const base=require('node:path').resolve(__dirname,'../..')+'/';
const read=f=>fs.readFileSync(base+f,'utf8');
const src=read('checks/edition22/paths-test.mjs');
const {scenes,initial,route,choices,rewindTo,validState}=new Function(read('dist/edition22/manuscript.js')+'\n'+read('dist/edition22/routes.js')+'\nreturn {scenes,initial,route,choices,rewindTo,validState}')();
const {expectedExits,endings}=new Function(src.slice(src.indexOf('const index='),src.indexOf('const conditions='))+';return {expectedExits,endings}')();
const baseline=[0,1,32,9216,132352,110592,88832,88832,88832,2,8,128,9216,88832,0,88832];
const assertAt=(ok,id)=>{if(!ok)throw new Error('mismatch: '+id)};
const list=[],visited=new Set(),options=new Set();
for(const kind of ['moving','still','side']){
 const still=kind==='still',result={kind,routes:0,transitions:0,rewinds:0,saveSample:0,hist:Array(16).fill(0),scores:Array.from({length:16},()=>Array(10).fill(0))};
 const walk=(x,branch)=>{
  const {id,trail,score}=x;visited.add(id);
  const sc=scenes[id],rows=choices(sc,x,still),rules=expectedExits(x,still);
  assertAt(trail.length<117&&rows.length===rules.length&&score>=0&&score<=9,id);
  if(id==='start')x.flags.plateAngle=0;
  if(id==='god')x.flags.basinX=.51;
  x.ptr=sc.pages.length-1;x.done=!!sc.pages.at(-1).cut;
  if(rows.length>1)branch=trail.length;
  if(!rows.length){
   const n=endings.get(id);assertAt(n===sc.go&&Number.isInteger(n),id);
   x.end=n;result.routes++;result.scores[n][score]++;
   if(!result.hist[n]||result.routes%2000===0){assertAt(validState(x),id);result.saveSample++}
   result.hist[n]++;
   const r=rewindTo(x,branch),m=trail[branch],child=route(r,m.c,still),to=trail[branch+1]||x;
   assertAt(r.id===m.id&&r.score===m.score&&r.ptr===scenes[m.id].pages.length-1&&child.id===to.id&&child.score===to.score,id);
   result.rewinds++;return
  }
  for(let i=0;i<rows.length;i++){
   const y=route(x,i,still),rule=rules[i],s=Math.max(0,Math.min(9,score+rule.points));
   if(rows.length>1)options.add(id+'/'+i);
   assertAt(y.id===rule.to&&y.score===s&&(!rule.flag||y.flags[rule.flag]===true)&&y.trail.length===trail.length+1&&y.trail.at(-1).c===(rows.length>1?i:undefined),id);
   result.transitions++;walk(y,branch);
  }
 };
 walk(kind==='side'?initial('remember'):initial(),-1);
 assert.deepEqual(result.hist,kind==='side'?baseline.map((_,n)=>n===0||n===14?2:0):baseline);
 console.log(kind,result.routes,result.transitions,result.rewinds,result.saveSample);list.push(result)
}
assert.deepEqual(list[0].scores,list[1].scores);assert.equal(visited.size,117);assert.equal(options.size,61);
console.log('Scenes',visited.size,'answers',options.size);
