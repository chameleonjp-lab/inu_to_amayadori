'use strict';
// Texture coordinates below are in half-resolution artwork units.
// Ears pivot at the skull. The two bands of fur sit over the rib cage.
// The window, paws, tips of the blanket and the horizon never follow them.
const dogMotion=(()=>{
 const poses={
  vertical:{
   ears:[[187,144, [156,149,155,119,159,84,172,75,180,74,205,107,221,121],-36],
         [298,144, [326,150,328,120,326,86,313,75,308,73,281,106,266,122],40]],
   chest:[237,385,114,101,8.8,0]},
  hero:{
   ears:[[579,52,[553,60,551,32,555,6,563,-2,568,-5,589,20,603,34],-32],
         [664,53,[689,61,691,34,687,3,679,-2,672,-4,652,20,637,36],23]],
   chest:[623,230,94,62,5.7,0]},
  inside:{
   ears:[[417,62,[391,77,391,39,391,10,401,3,411,-1,435,32,453,44],-38],
         [530,62,[557,76,560,39,553,8,543,-2,536,-3,515,26,494,44],35]],
   chest:[481,271,85,61,6,-.5]},
  night:{
   ears:[[298,92,[262,111,254,73,259,10,276,3,289,1,333,43,357,65],-57],
         [480,88,[528,99,531,53,518,4,506,-12,485,-23,450,34,430,62],58]],
   chest:[551,263,101,59,5.6,2.9]},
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
 // A sound may interrupt the animal mid-flick. Hold the currently painted
 // angle instead of hiding the ears and exposing their resting position.
 function cue(){
  if(!body)return;
  const story=app.dataset.mode==='play'&&state;
  const key=story?story.id+':'+story.ptr:'home';
  if(body.tag===key&&body.count===body.animations.length)return;
  body.tag=key;body.count=body.animations.length;
  const tense=['listen:2','recall:0','recall:2','recall:3','name:3','god:5','camera:1','camera:2','camera:3','camera:4','photo:0'].includes(key);
  const paired=['drink:0','bye:7','dry:2','dry:3','ate:1','god:13'].includes(key);
  const right=['listen:3','bye:5','same:2','resident:10','name:4','computer:1'].includes(key);
  const attentive=['turn:1','food:5','rice:1','towel:0','gift:3','gift:5','teach:0','teach:1','porch:1','stay:6'].includes(key);
  const rest=['bed','sleep','past','dry','stay','believe'].includes(story?.id);
  const urgent=['wet','wait','listen','camera','god'].includes(story?.id);
  const quiet=['god:5','listen:2','name:3','past:9'].includes(key);
  body.animations.forEach((a,i)=>{
   if(i>=2&&key==='listen:3'&&i<4){
    a.pause();setTimeout(()=>{if(body?.tag===key&&body.animations[i]===a)a.play()},620);
    return;
   }
   if(i<2){
    a.playbackRate=quiet?.54:rest?.79:urgent?1.16:1;
    return;
   }
   if(tense){a.pause();return}
   if(a.playState==='paused')a.play();
   const side=i>=4?1:0;
   a.playbackRate=attentive?1.36:rest?.72:1;
   if(attentive||paired||right&&side){
    a.currentTime=side?1506:428;
    if(paired||right&&side){
     // Pin both the ear shell and its occlusion to one frame.
     a.currentTime=side?1723:553;
     a.pause();
    }
   }
  });
 }
 function focus(){
  if(!state||app.dataset.mode!=='play')return 'idle';
  const {id,ptr:p}=state;
  if(id==='rice'&&p>=1)return 'hands';
  if(id==='listen'&&p===2||id==='name'&&p===4||id==='bye'&&p===5)return 'door';
  if(id==='ate'&&p===1)return 'raise';
  if(id==='god'&&p===4)return state.flags.faithPick===1?'stare':'hands';
  if(id==='turn'&&!p)return 'settle';
  if(id==='teach'||id==='computer'||id==='dig'&&p<18)return 'screen';
  if(id==='listen'&&p===2||id==='god'&&p===5||id==='camera'&&p>=1||id==='turn'||id==='promise'&&p===8)return 'stare';
  if(id==='memory'&&p===2||id==='name'&&p===4||id==='gift'&&p===5||id==='same'&&p===2||id==='stay'&&p>=5)return 'door';
  if(id==='door'&&p<4||id==='food'&&p>=3||id==='wet'||id==='alone'||id==='drink'||id==='ate'&&p===0||id==='atheist'&&p===1||id==='bye'&&p<11||id==='believe'&&p===7)return 'bowl';
  if(id==='resident'||id==='believe')return 'avert';
  return 'idle';
 }
 // The eye opening is fixed to the current painted expression. Both eyes look at
 // the same point. The iris moves beneath the upper lid and the corneal reflection.
 const sight={
  vertical:{
   plain:[[119,134,33,8.5,4],[193,133,33,8.5,-3]],
   2:[[118,127.3,28,3,0],[192,127,28,3,-2]],
   3:[[117,127.2,31,8,1],[192,127,31,8,3]],
   4:[[117,128.4,29,6.5,7],[192,127.5,29,6,-7]]},
  inside:{
   plain:[[110,121,33,8.2,1],[182,116,33,8.2,-6]],
   2:[[111,119,28,3,-1],[184,114,28,3,-4]],
   3:[[110,119.5,32,8,1],[182,115,32,8,-6]],
   4:[[112,120.8,29,6,8],[184,115.5,29,6,-7]]},
  night:{
   plain:[[85.5,136,36,8.5,-1],[164,126,36,8.5,-9]],
   2:[[85,134,31,4.2,-2],[165,124,30,4.5,-9]],
   3:[[86,135.5,33,9,-1],[164,125,34,9,-7]],
   4:[[87,135.5,32,6,6],[164,126,32,6,-8]]}
 };
 function lookKeys(asset,aim){
  const target={
   settle:[[0,.54,.15],[.032,.54,.15],[.058,.025,0],[.78,.025,0],[.85,0,.025],[1,0,0]],
   raise:[[0,-.44,.81],[.051,.03,-.2],[.63,.03,-.2],[.82,0,.01],[1,0,.01]],
   stare:[[0,.03,0],[.73,.03,0],[.75,.01,.07],[1,.03,0]],
   hands:[[0,-.76,.45],[.18,-.76,.45],[.26,.86,.44],[.56,.86,.44],[.64,-.76,.45],[1,-.76,.45]],
   screen:[[0,-.75,.61],[.08,-.75,.61],[.22,.45,.5],[.43,.45,.5],[.51,-.36,.48],[.78,-.36,.48],[.87,-.75,.61],[1,-.75,.61]],
   bowl:[[0,0,0],[.06,-.44,.81],[.44,-.44,.81],[.49,.1,.08],[.7,.1,.08],[.76,.31,.57],[.95,.31,.57],[1,0,0]],
   door:[[0,0,0],[.025,.96,-.32],[.67,.96,-.32],[.72,.79,-.31],[.94,.79,-.31],[1,0,0]],
   avert:[[0,-.52,.45],[.14,-.52,.45],[.18,0,.04],[.23,0,.04],[.26,-.79,.43],[.84,-.79,.43],[1,-.52,.45]]
  }[aim];
  if(target)return target.map(([offset,x,y])=>({offset,transform:'translate3d('+x*30+'%,'+y*22+'%,0)'}));

  const sign=asset==='night'?1:-1;
  return [[0,0,0],[.044,0,0],[.061,.98,.08],[.079,.91,.07],[.159,.91,.07],
   [.179,0,0],[.315,0,0],[.335,-.8,.3],[.352,-.74,.3],[.42,-.74,.3],
   [.439,-.43,.16],[.47,-.43,.16],[.489,0,0],[.66,0,0],[.679,.52,.21],
   [.746,.52,.21],[.763,0,0],[.841,0,0],[.857,-.62,.12],[.928,-.62,.12],
   [.949,0,0],[1,0,0]].map(([offset,x,y])=>({offset,transform:'translate3d('+sign*x*36+'%,'+y*23+'%,0)'}));
 }
 function gaze(face,m,delay){
  const asset=face.dataset.asset==='hero'?'vertical':face.dataset.asset;
  const old=face.querySelector('.gaze');
  const aim=focus();
  const possible=prefs.dogMotion&&!prefs.soft&&m!==0&&m!==5;
  const key=sight[asset][m]?String(m):'plain';
  if(possible&&old?.dataset.shape===key&&old.dataset.aim===aim)return;
  if(old){
   old.track.animations.forEach(a=>a.cancel());old.track.fallback.forEach(clearTimeout);
   old.remove();
  }
  if(!possible)return;
  const node=document.createElement('div');node.className='gaze';node.dataset.shape=key;node.dataset.aim=aim;
  face.append(node);
  const track=node.track={animations:[],fallback:[]};
  for(const [cx,cy,w,h,angle] of sight[asset][key]){
   const mask=document.createElement('div');mask.className='socket';
   Object.assign(mask.style,{left:(cx-w*.5)/3+'%',top:(cy-h*.5)/3+'%',width:w/3+'%',height:h/3+'%',transform:'rotate('+angle+'deg)'});
   const pupil=document.createElement('i');
   pupil.style.width=100*16/w+'%';
   pupil.style.height=100*16/h+'%';
   mask.append(pupil);node.append(mask);
   if(['settle','raise'].includes(aim)&&pupil.animate){
    track.animations.push(pupil.animate(lookKeys(asset,aim),{duration:aim==='settle'?2940:4730,fill:'both'}));
   }else motion(track,pupil,lookKeys(asset,aim),aim==='hands'?2160:aim==='screen'?3420:aim==='bowl'?2880:8850);
  }
  if(node.animate){
   const intro=node.animate([{opacity:0},{opacity:1}],{duration:120,delay,fill:'backwards'});
   track.animations.push(intro);
  }
 }
 function wake(){
  if(document.hidden||!body)return;
  body.tag=null;cue();
 }
 return {sync,cue,gaze,wake,release};
})();
