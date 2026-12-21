'use strict';
const ends=Array(16).fill(null);
for(const s of Object.values(scenes))if(s.end)ends[s.go]=s.end;
const clamp=n=>Math.max(0,Math.min(10,n));
const sideIds=new Set(['remember','another','keep','confide','bad14']);
const selected=new Set(['flood','spring','faith','bye','computer']);
function initial(id='start'){return {id,ptr:0,flags:{},score:0,trail:[],done:false,side:id==='remember'}}
function choices(node,x,still=false){
 if(node.choices)return node.choices;
 if(node.inspect)return [node.inspect,{label:node.nextLabel,to:node.go}];
 if(node.id==='outside'&&still)return [{to:'orient'}];
 if(node.id==='believe')return [{to:x.score>=7?'gift':'resident'}];
 if(typeof node.go==='string')return [{to:node.go}];
 return node.go&&typeof node.go==='object'?[node.go]:[];
}
function route(x,c=0,still=false){
 const node=scenes[x.id], options=choices(node,x,still), row=options[c];
 if(!row||!Object.hasOwn(scenes,row.to))throw Error('Invalid route '+node.id);
 const flags={...x.flags};
 if(selected.has(x.id))flags[x.id+'Pick']=c;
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
 case 'pour':case 'faith':return +!!f.rice;
 case 'homeAgain':return +!f.rice;
 case 'work':case 'bye':return +!f.tea;
 case 'forgot':return +(f.byePick!==1);
 case 'believe':return +!!f.listenAfraid;
 case 'resident':return f.springPick===2?0:f.floodPick===1?1:!f.tea?2:!f.pc?3:f.faithPick===2?4:5;
 case 'gift':return f.towel?0:f.rice?1:2;
 case 'calls':return +!!f.plateAngle;
 case 'mom':case 'another':case 'bad14':return +!!f.asleep;
 default:return 0;
 }
}
function unpack(p,x=state){
 const [who,words]=p.lines[p.lines.length>1?variant(x.id,x.flags):0];
 return {who,words,dog:who==='人面犬'||(who==='戸口の声'&&x.id==='turn')};
}
function rewindTo(x,i){
 const mark=x.trail[i],node=scenes[mark.id];
 return {id:mark.id,score:mark.score,flags:{...mark.flags},ptr:node.pages.length-1,done:!!node.pages.at(-1).action,trail:x.trail.slice(0,i),side:x.side};
}
function validState(x){
 const known=o=>o&&Object.hasOwn(scenes,o.id)&&Number.isInteger(o.score)&&o.score>=0&&o.score<=10&&o.flags&&typeof o.flags==='object'&&!Array.isArray(o.flags);
 return !!(known(x)&&Array.isArray(x.trail)&&x.trail.length<125&&x.trail.every(known)&&Number.isInteger(x.ptr)&&scenes[x.id].pages[x.ptr]&&
 (!('end'in x)||(Number.isInteger(x.end)&&x.end===scenes[x.id].go))&&sideIds.has(x.id)===!!x.side);
}
