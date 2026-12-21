'use strict';
const ends=Array(16).fill(null);
for(const s of Object.values(scenes))if(s.end)ends[s.go]=s.end;
const clamp=n=>Math.max(0,Math.min(9,n));
const sideIds=new Set(['remember','another','keep','confide','bad14']);
const selected=new Set(['flood','spring','bowl','bye']);
function initial(id='start',memory={}){
 const flags=id==='remember'?(memory.asleep?{asleep:true}:memory.awake?{awake:true}:{}):{};
 return {id,ptr:0,flags,score:0,trail:[],done:false,side:id==='remember'}}
function choices(node,x,still=false){
 if(node.choices)return node.choices;
 if(node.inspect)return [node.inspect,{label:node.nextLabel,to:node.go}];
 if(node.id==='outside'&&still)return [{to:'orient'}];
 if(node.id==='believe')return [{to:x.score>=5?'gift':'resident'}];
 if(typeof node.go==='string')return [{to:node.go}];
 return node.go&&typeof node.go==='object'?[node.go]:[];
}
function route(x,c=0,still=false){
 const node=scenes[x.id], options=choices(node,x,still), row=options[c];
 if(!Number.isInteger(c)||!row||!Object.hasOwn(scenes,row.to))throw Error('Invalid route '+node.id);
 const flags={...x.flags};
 if(selected.has(x.id))flags[x.id+'Pick']=c;
 if(x.id==='remember'){delete flags.awake;delete flags.asleep}
 if(row.flag)flags[row.flag]=true;
 const mark={id:x.id,score:x.score,flags:x.flags};
 if(options.length>1)mark.c=c;
 return {id:row.to,ptr:0,flags,score:clamp(x.score+(row.points||0)),trail:x.trail.concat(mark),done:false,side:x.side};
}
function variant(id,f){
 switch(id){
 case 'food':return +!f.tagBack;
 case 'camera':case 'map':return +!f.pc;
 case 'morning':return +!f.bed;
 case 'kitchen':return +!f.quiltLeft;
 case 'pour':case 'bowl':return +!!f.rice;
 case 'homeAgain':return +!f.rice;
 case 'work':case 'bye':return +!f.tea;
 case 'forgot':return +(f.byePick!==1);
 case 'believe':return +!!f.listenAfraid;
 case 'resident':return f.springPick===2?0:f.floodPick===1?1:!f.tea?2:!f.pc?3:f.bowlPick===2?4:5;
 case 'gift':return f.towel?0:f.rice?1:f.tea?2:3;
 case 'calls':return +!!f.plateAngle;
 case 'mom':case 'another':case 'bad14':return +!!f.asleep;
 default:return 0;
 }
}
function unpack(p,x=state){
 const [who,words]=p.lines[p.lines.length>1?variant(x.id,x.flags):0];
 return {who,words,dog:who==='人面犬'||(who==='戸口の声'&&x.id==='turn')};
}
// Save the final picture when entering a cut. The animation never writes to
// the record, so a reload midway, the still setting and a fast reader agree.
function enterCut(x){
 if(!scenes[x.id].pages[x.ptr].cut||x.done)return false;
 if(x.id==='start'&&x.ptr===2)x.flags.plateAngle=0;
 if(x.id==='god'&&x.ptr===53)x.flags.basinX=.51;
 x.done=true;
 return true;
}
function rewindTo(x,i){
 const mark=x.trail[i],node=scenes[mark.id];
 return {id:mark.id,score:mark.score,flags:{...mark.flags},ptr:node.pages.length-1,done:!!node.pages.at(-1).cut,trail:x.trail.slice(0,i),side:x.side};
}
// Reloads are accepted only when the recorded choices reproduce this state.
function validState(x){
 const known=o=>!!o&&typeof o.id==='string'&&Object.hasOwn(scenes,o.id)&&Number.isInteger(o.score)&&o.score>=0&&o.score<=9&&o.flags&&typeof o.flags==='object'&&!Array.isArray(o.flags);
 if(!known(x)||!Array.isArray(x.trail)||x.trail.length>117||typeof x.done!=='boolean'||typeof x.side!=='boolean'||sideIds.has(x.id)!==x.side)return false;
 const here=scenes[x.id], p=x.ptr;
 if(!Number.isInteger(p)||!here.pages[p]||(x.done&&!here.pages[p].cut))return false;
 if('end' in x&&(!Number.isInteger(x.end)||x.end!==here.go||p!==here.pages.length-1||(here.pages[p].cut&&!x.done)))return false;
 const history=x.trail.concat(x);
 if(!history.every(known))return false;
 let replay=x.side?initial('remember',history[0].flags):initial();
 for(let i=0;i<history.length;i++){
  const item=history[i],finished=i<x.trail.length;
  if(item.id!==replay.id||item.score!==replay.score)return false;
  const have=item.flags, expected=replay.flags;
  // Earlier saves may contain a different plate angle or basin position.
  const passed=n=>finished||p>n-1||(p===n-1&&x.done);
  if(item.id==='start'&&passed(3)){
   if(![0,180].includes(have.plateAngle))return false;
   expected.plateAngle=have.plateAngle;
  }
  if(item.id==='god'&&passed(54)){
   if(!Number.isFinite(have.basinX)||have.basinX<.23||have.basinX>.77)return false;
   expected.basinX=have.basinX;
  }
  if(Object.keys(have).length!==Object.keys(expected).length||Object.keys(expected).some(k=>!Object.hasOwn(have,k)||have[k]!==expected[k]))return false;
  if(!finished)return !('c' in item);
  const still=history[i+1].id==='orient',rows=choices(scenes[item.id],replay,still);
  if(!rows.length||(rows.length>1?(!Number.isInteger(item.c)||!rows[item.c]):'c' in item))return false;
  replay=route(replay,item.c??0,still);
 }
 return false;
}
