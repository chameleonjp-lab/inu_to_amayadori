(()=>{
 const paths=new Map(),endings=new Map(),seen=new Set(),queue=[initial(),initial('remember')];
 for(const x of queue){
  const s=scenes[x.id],name=x.id+'/'+x.score;
  if(seen.has(name))continue;seen.add(name);
  if(!paths.has(x.id))paths.set(x.id,x);
  if(typeof s.go==='number'&&!endings.has(s.go))endings.set(s.go,x);
  const done={...x,flags:{...x.flags}};
  if(x.id==='start')done.flags.plateAngle=0;
  if(x.id==='god')done.flags.basinX=.51;
  for(const [i] of choices(s,x).entries())queue.push(route(done,i));
  if(x.id==='outside')queue.push(route(done,0,true));
 }
 const show=(id,n=1)=>{
  const x=paths.get(id);
  state={...x,ptr:n===-1?scenes[id].pages.length-1:n-1,flags:{...x.flags},done:false};
  if(id==='start'&&state.ptr>2)state.flags.plateAngle=0;
  if(id==='god'&&state.ptr>53)state.flags.basinX=.51;
  render();
 };
 const branches=[...paths.keys()].filter(id=>choices(scenes[id],paths.get(id)).length>1);
 const choose=id=>{show(id,-1);for(let i=0;i<100&&!choosing;i++){until=0;next()}};
 window.qa={paths,endings,branches,show,choose};
})();
