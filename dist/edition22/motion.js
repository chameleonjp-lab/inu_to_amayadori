'use strict';
// The sunny title is the only scene that uses the original cover animation.
const dogMotion=(()=>{
 const poses={
  portrait:{
   ears:[[213,397,[199,404,199,386,200,367,206,364,211,363,218,378,228,386],-22],
         [254,397,[269,404,269,386,268,367,262,364,257,361,249,377,241,386],21]],
   chest:[234,491,58,89,5.3,0]},
  cover:{
   ears:[[615,207,[603,214,603,199,606,184,611,183,615,182,621,192,626,198],-15],
         [646,207,[660,214,660,200,655,185,650,183,645,181,644,190,636,198],16]],
   chest:[633,273,40,56,3.6,0]}
 };
 function canvas(w,h){
  const el=document.createElement('canvas');el.width=Math.ceil(w*2);el.height=Math.ceil(h*2);return el;
 }
 function part(host,el,kind,x,y,w,h){
  el.className=kind;
  const sx=100/host.w,sy=100/host.h;
  Object.assign(el.style,{position:'absolute',pointerEvents:'none',left:x*sx+'%',top:y*sy+'%',width:w*sx+'%',height:h*sy+'%'});
  host.node.append(el);return el;
 }
 function motion(holder,el,frames,ms){
  // Compositor animations run even when the story has no input or speech events.
  if(typeof el.animate==='function'){
   const animation=el.animate(frames,{duration:ms,iterations:Infinity,fill:'both',easing:'linear'});
   holder.animations.push(animation);
  }else{
   const start=performance.now();
   const loop=()=>{
    if(!el.isConnected)return;
    const t=(performance.now()-start)%ms/ms;
    const key=frames.findLast(k=>k.offset<=t)||frames[0];
    if(key.transform)el.style.transform=key.transform;
    if(key.opacity!==undefined)el.style.opacity=key.opacity;
    holder.fallback.push(setTimeout(()=>{holder.fallback.shift();loop()},34));
   };
   loop();
  }
 }
 function drawFur(img,x,y,rx,ry,front){
  const el=canvas(rx*2,ry*2),g=el.getContext('2d');
  g.drawImage(img,(x-rx)*2,(y-ry)*2,el.width,el.height,0,0,el.width,el.height);
  g.save();g.scale(rx*2,ry*2);g.translate(1,1);
  const edge=g.createRadialGradient(0,0,.02,0,0,1);
  edge.addColorStop(0,'#000');edge.addColorStop(front?.42:.57,'#000');edge.addColorStop(.83,'#0006');edge.addColorStop(1,'#0000');
  g.globalCompositeOperation='destination-in';g.fillStyle=edge;g.fillRect(-1,-1,2,2);g.restore();
  return el;
 }
 // A faster intake and a long release. The hanging tips follow the sternum.
 function breathFrames(rx,ry,height,side,front){
  const frames=[];
  for(let i=0;i<=96;i++){
   const t=i/96,phase=(t+(front?.96:0))%1,p=phase<.394?phase/.394:1-(phase-.394)/.606;
   const v=(1-Math.cos(Math.PI*p))*.5,d=height*(front ? .76 : 1)*v;
   frames.push({offset:t,transform:'translate3d('+side*v/(rx*2)*100+'%,'+(-d*100/(ry*2))+'%,0) scale('+ (1+v*(front ? .031 : .046))+','+(1+v*(front ? .016 : .022))+')'});
  }
  return frames;
 }
 function chest(host,img,[x,y,rx,ry,up,side]){
  for(const front of [false,true]){
   if(front){x+=side;y+=ry*.02;rx*=.74;ry*=.9}
   const el=drawFur(img,x,y,rx,ry,front);
   part(host,el,front?'ruff':'chest',x-rx,y-ry,rx*2,ry*2);
   el.style.transformOrigin='50% 78%';
   motion(host,el,breathFrames(rx,ry,up,side,front),host.name==='night'?4210:3760);
  }
 }
 // A pinna is hinged low on the head. Rotate outwards, spring back, settle.
 // The hollow darkens when the ear turns away from its light.
 function earFrames(index,rear){
  const s=index?1:-1,period=index?7910:6870,times=index?[1620,4770,5140]:[450,3620,6010];
  const keys=[],frames=[];
  const pose=(ms,value)=>{
   const a=s*value*(rear?14:12);
   keys.push({offset:ms/period,transform:'perspective(370px) rotateZ('+a+'deg) rotateY('+(-a*1.45)+'deg) rotateX('+(value*9)+'deg)'});
   frames.push({offset:ms/period,opacity:Math.min(1,Math.abs(value)*2.5)});
  };
  pose(0,0);
  times.forEach((start,j)=>{
   const amount=(index?[1,.78,.43]:[.86,.6,.95])[j];
   pose(start,0);
   for(let k=1;k<=18;k++){
    const t=k/18;
    const v=t<.32?.5-.5*Math.cos(t/.32*Math.PI):Math.exp(-6.4*(t-.32))*Math.cos(10.5*(t-.32));
    pose(start+k*18,v*amount);
   }
   pose(start+348,0);
  });
  pose(period,0);
  return {period,keys,frames};
 }
 function ear(host,img,[cx,cy,outline,shift],index){
  const [ax,ay,bx,by,dx,dy,tx,ty,ex,ey,fx,fy,gx,gy]=outline;
  const x=Math.floor(Math.min(ax,gx,bx,dx)-4),y=Math.floor(ty-4);
  const w=Math.ceil(Math.max(ax,gx,bx,dx)-x+4),h=ay-y+4;
  function piece(negative){
   const el=canvas(w,h),g=el.getContext('2d');g.save();g.scale(2,2);g.translate(-x,-y);
   g.beginPath();g.moveTo(ax,ay);
   g.bezierCurveTo(bx,by,dx,dy,tx,ty);g.bezierCurveTo(ex,ey,fx,fy,gx,gy);
   g.lineTo(gx,ay+2);g.closePath();g.clip();
   if(!negative)g.drawImage(img,0,0,host.w,host.h);
   else{
    // The small wedge exposed by a flick comes from adjacent sky or glass.
    // Keep an unbroken edge behind the pinna as it swings away.
    const side=shift>0?-1:1;
    function curve(k,a,b,c,d){const r=1-k;return r*r*r*a+3*r*r*k*b+3*r*k*k*c+k*k*k*d}
    // Reflect just the narrow strip exposed on the inside. Each scanline
    // follows its own edge, preserving depth of the trees and window bars.
    for(let yy=Math.max(0,ty);yy<gy;yy+=.5){
     let lo=0,hi=1;
     for(let n=0;n<10;n++){
      const k=(lo+hi)/2;
      if(curve(k,ty,ey,fy,gy)<yy)lo=k;else hi=k;
     }
     const edge=curve(hi,tx,ex,fx,gx);
     g.save();g.translate(edge,yy);g.scale(-side,1);
     const start=side>0?edge+3:edge-3-w;
     if(side<0){g.translate(w,0);g.scale(-1,1)}
     g.drawImage(img,2*start,2*yy,2*w,1,0,0,w,.5);
     g.restore();
    }
   }
   g.restore();
   const fade=g.createLinearGradient(0,2*(ty-y),0,2*((negative?gy:cy+3)-y));
   fade.addColorStop(0,'black');fade.addColorStop(negative?.64:.52,'black');fade.addColorStop(1,'#0000');
   g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,el.width,el.height);
   part(host,el,negative?'ear-shade':'ear',x,y,w,h);
   el.style.transformOrigin=(cx-x)*100/w+'% '+(cy-y)*100/h+'%';
   return el;
  }
  const action=earFrames(index,host.rear);
  const shade=piece(true);shade.style.opacity='0';
  host.ears.push(shade);
  motion(host,shade,action.frames,action.period);
  const shell=piece(false);host.ears.push(shell);
  motion(host,shell,action.keys,action.period);
 }
 let body=null;
 function release(){
  if(!body)return;
  for(const a of body.animations)a.cancel();
  body.fallback.forEach(clearTimeout);
  body.node.remove();body=null;
 }
 function sync(scene,layout){
  if(app.dataset.mode!=='home'){release();return}
  const name=layout.name==='cover'&&height>width?'portrait':layout.name;
  const desc=poses[name];
  const texture=app.dataset.mode==='home'&&name==='portrait'?'sunny-tall':app.dataset.mode==='home'&&name==='cover'?'sunny':name;
  if(!prefs.dogMotion||prefs.soft||!desc||app.dataset.mode==='end'){release();return}
  if(body?.scene!==scene||texture!==body?.texture){
   release();
   const node=document.createElement('div');node.className='dog-parts';
   node.style.cssText='position:absolute;pointer-events:none';
   scene.prepend(node);
   const host=body={node,name,texture,scene,animations:[],ears:[],fallback:[],rear:['cover','portrait'].includes(name)};
   preload(texture);const img=preloads[texture];
   const start=()=>{
    if(body!==host||!img.naturalWidth||!scene.isConnected)return;
    host.w=img.naturalWidth/2;host.h=img.naturalHeight/2;
    chest(host,img,desc.chest);
    desc.ears.forEach((e,i)=>ear(host,img,e,i));cue();
   };
   if(img.complete)start();else img.addEventListener('load',start,{once:true});
  }
  Object.assign(body.node.style,{left:layout.left+'px',top:layout.top+'px',width:layout.dw+'px',height:layout.dh+'px'});
  cue();
 }
 function cue(){
  if(!body)return;
  for(const a of body.animations)if(a.playState==='paused')a.play();
 }
 function wake(){
  if(document.hidden||!body)return;
  body.tag=null;cue();
 }
 return {sync,cue,wake,release};
})();
