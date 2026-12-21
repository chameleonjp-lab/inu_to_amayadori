'use strict';
// A gesture belongs to a particular sentence. Reading more sentences never
// spends another gesture. Keep v12's action numbers for saved games and cues.
const originalPageCount=Object.fromEntries(Object.values(scenes).map(s=>[s.id,s.pages.length]));
function chapter13(n,entry,why,hint,rows){
 const node=scenes['bad'+n], original=node.sequence.filter(x=>x.verb);
 let i=0;
 const spec=rows.map(x=>x&&typeof x==='object'?x:{text:x});
 node.pages=spec.map(x=>x.text);
 node.sequence=spec.map((p,j)=>{
  const step=i,op=p.act?original[i++]:null;
  if(!p.text||p.act&&!op)throw new Error('Invalid sequence '+n+' / '+j);
  return {step,art:p.art,cue:p.cue,sound:p.cue,...(op||{}),key:p.key||node.id+'/'+(op?'act'+step:'text'+j)};
 });
 if(i!==original.length||node.sequence.at(-1).verb)throw new Error('Incomplete sequence '+n);
 ends[n][1]=entry;ends[n][2]=hint;cause[n]=why;
}
