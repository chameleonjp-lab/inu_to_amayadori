'use strict';
// The last ordinary line remains on screen until the dog's face is fully in view.
// Each square is a separate view of the visitor, drawn with the neck in the same place.
const opening=(()=>{
 const visitor=document.getElementById('visitor'),ctx=visitor.getContext('2d');
 const tone=document.querySelector('meta[name=theme-color]');
 const times=[0,170,302,420,520,664,783,894,1032,1179,1308,1450];
 const profile=7,finish=1640;
 let run=null,listener=null,resize=null;
 function light(warm,story){
  app.classList.toggle('daytime',!!story);
  tone.content=warm?'#9ae2ec':'#07090d';
 }
 function place(){
  if(app.dataset.mode!=='play')return;
  const speaker=$('speaker');
  if(speaker.hidden)return;
  const box=page.getBoundingClientRect();
  const x=Math.round(box.left+Math.min(box.width*.046,26));
  speaker.style.left=x+'px';
  speaker.style.top=Math.round(box.top)+'px';
  if(state.id==='dig'){
   const roof=document.querySelector('header').getBoundingClientRect().bottom;
   const space=speaker.getBoundingClientRect().top-roof;
   app.style.setProperty('--photoTop',Math.ceil(roof+12)+'px');
   app.style.setProperty('--photoMax',Math.max(64,(space-54)*1.5)+'px')
  }
  if(state.id!=='outside')return;
  // Let the dialogue occlude the lower edge of the coat, including in landscape.
  const roof=document.querySelector('header').getBoundingClientRect().bottom;
  const space=box.top-roof;
  const size=Math.round(Math.min(width*1.25,Math.max(104,space*1.026)));
  visitor.style.width=size+'px';
  visitor.style.height=size+'px';
  visitor.style.top=Math.round(box.top-size*.852)+'px';
  visitor.style.left=Math.round((width-size)/2)+'px';
 }
 function draw(img,n,m=n,f=0){
  const size=img.naturalWidth/4;
  // Avoid blending two noses together. The late profile frames already
  // contain a human face and have to advance as intact poses.
  if(n>=profile&&m!==n)f=0;
  function pose(i,alpha){
   ctx.globalAlpha=alpha;
   ctx.drawImage(img,(i%4)*size+1,Math.floor(i/4)*size+1,size-2,size-2,0,0,362,362);
  }
  ctx.clearRect(0,0,362,362);
  pose(n,1-f);
  if(f>0){ctx.globalCompositeOperation='lighter';pose(m,f);ctx.globalCompositeOperation='source-over'}
  ctx.globalAlpha=1;
  visitor.dataset.pose=String(n);
 }
 // Interpolate between the real canvas eye line and the framing used by
 // register(). A resize recalculates both, including a change of orientation.
 function align(t){
  if(!run)return;
  if(!run.anchor||run.anchor.width!==width||run.anchor.height!==height){
   visitor.style.transform='';
   const r=visitor.getBoundingClientRect();
   const vertical=width<height;
   const [w,h,ax,ay,ex,ey,side]=vertical?[941,1672,.5,.25,485,432,420]:[1672,941,.68,.25,1244,223,354];
   const z=Math.max(width/w,height/h);
   const eyeX=(width-w*z)*ax+ex*z,eyeY=(height-h*z)*ay+ey*z;
   const scale=Math.max(.5,Math.min(1.63,z*side*1.38/Math.max(1,r.width)));
   run.anchor={width,height,dx:eyeX-r.left-r.width*.5,dy:eyeY-r.top-r.height*(.87+(.427-.87)*scale),scale};
  }
  const a=run.anchor;
  const u=Math.max(0,Math.min(1,(t-210)/1310)),q=u*u*(3-2*u);
  const swing=Math.sin(Math.PI*u);
  const lag=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-170)/350)));
  const coat=Math.sin(Math.PI*Math.min(1,Math.max(0,(t-520)/374)));
  visitor.style.transform='translate3d('+(q*a.dx-5*swing-3*lag+coat)+'px,'+(q*a.dy+3*swing)+'px,0) rotate('+(-1.15*swing-.64*lag)+'deg) scale('+(1+(a.scale-1)*q)+')';
 }
 function arrive(){
  const img=preloads.turning;
  if(state.id==='recall'&&state.ptr!==0&&state.ptr!==2&&state.ptr!==3)return;
  const show=()=>{
   if(!['outside','recall'].includes(state?.id)||app.dataset.mode!=='play'||run)return;
   if(!img.naturalWidth){app.classList.add('still-back');return}
   app.classList.remove('still-back');
   const frontEar=state.id==='outside'&&state.ptr===0;
   draw(img,frontEar?1:0);
   visitor.hidden=false;
   place();
  };
  if(img.complete)show();
  else{app.classList.add('still-back');listener=show;img.addEventListener('load',show);img.addEventListener('error',show)}
 }
 function front(){
  const img=preloads[width<height?'vertical':'hero'];
  const turn=preloads.turning;
  if(!ctx||img?.complete&&img.naturalWidth||!turn?.complete||!turn.naturalWidth)return;
  const latest=state.id;
  draw(turn,11);visitor.hidden=false;
  visitor.style.width=visitor.style.height=Math.min(width*1.25,height*.72)+'px';
  visitor.style.top='9%';
  img?.addEventListener('load',()=>{if(state?.id===latest&&!run)visitor.hidden=true},{once:true})
 }
 function stop(){
  if(listener&&preloads.turning){
   preloads.turning.removeEventListener('load',listener);
   preloads.turning.removeEventListener('error',listener);listener=null;
  }
  if(run){clearTimeout(run.timer);cancelAnimationFrame(run.frame);run=null}
  visitor.hidden=true;
  visitor.style.transform='';
  visitor.style.removeProperty('opacity');
  app.classList.remove('rotating','revealed','still-back');
  $('settings').disabled=false;
 }
 function reveal(){
  light(false,false);app.classList.add('revealed');

 }
 function complete(missing=false){
  go(missing?'orient':'turn');
 }
 function begin(){
  if(run||state.id!=='outside')return;
  const img=preloads.turning;
  if(!prefs.dogMotion||prefs.soft||!ctx){complete();return}
  const take=run={elapsed:0,last:performance.now(),timer:0,frame:0,wait:0,night:false};
  app.classList.add('rotating');$('settings').disabled=true;
  function next(){
   let consumed=false;
   const wake=()=>{
    if(consumed||run!==take)return;
    consumed=true;clearTimeout(take.timer);cancelAnimationFrame(take.frame);
    tick();
   };
   take.frame=requestAnimationFrame(wake);
   take.timer=setTimeout(wake,34);
  }
  function tick(){
   if(run!==take)return;
   const now=performance.now(),delta=Math.max(0,now-take.last);take.last=now;
   if(document.hidden||sheet.open){take.timer=setTimeout(tick,180);return}

   if(!img.complete){
    take.wait+=Math.min(delta,80);
    if(take.wait<2100){next();return}
   }
   if(!img.complete||!img.naturalWidth){complete(true);return}
   app.classList.remove('still-back');
   visitor.hidden=false;
   const t=take.elapsed+=Math.min(46,delta);
   const n=times.findLastIndex(ms=>t>=ms);
   if(n>=profile&&!take.night){take.night=true;reveal()}
   if(t>=1308&&!take.hushed){take.hushed=true;setAudio()}
   if(t>=finish){complete();return}
   const m=Math.min(n+1,times.length-1);
   // No trace of the nose or cheek on the sunny side of the cut.
   const u=m===profile||m===n?0:(t-times[n])/(times[m]-times[n]);
   draw(img,n,m,u*u*(3-2*u));
   align(t);
   next();
  }
  tick();
 }
 function watch(){
  if(typeof ResizeObserver==='function'){
   resize=new ResizeObserver(place);resize.observe(page);
  }
 }
 return {light,begin,arrive,front,stop,place,watch,get busy(){return !!run},get hushed(){return !!run?.hushed}};
})();
