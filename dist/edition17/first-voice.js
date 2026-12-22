'use strict';
// Protect the first exchange from input that began on the previous picture.
// Do not count time in a background tab or under a settings/history sheet.
const firstVoice=(()=>{
 let generation=0,frame=0,timer=0,release=0,quiet=0,down=null,required=false;
 const guarded=()=>app.dataset.mode==='play'&&!!state&&
    (state.id==='turn'||state.id==='orient'||state.id==='door'&&state.ptr===0);
 const blocked=()=>required&&(performance.now()<release||performance.now()<quiet);
 function cancel(){
  generation++;cancelAnimationFrame(frame);clearTimeout(timer);
  required=false;release=0;quiet=0;app.classList.remove('listening')
 }
 function paint(){
  cancel();if(!guarded())return;
  required=true;release=Infinity;
  const generationHere=generation;
  app.classList.add('listening');
  const current=()=>generationHere===generation&&guarded();
  function unlock(){
   if(!current())return;
   if(document.hidden||sheet.open)return;
   if(blocked()){timer=setTimeout(unlock,Math.max(15,Math.max(release,quiet)-performance.now()+1));return}
   app.classList.remove('listening')
  }
  function visible(){
   if(!current()||document.hidden||sheet.open)return;
   const line=$('words')?.querySelector('.jp-line')||$('words');
   if(!line||!line.getBoundingClientRect().height||Number(getComputedStyle(line).opacity)<.98){
    frame=requestAnimationFrame(visible);return
   }
   // Start the hold only after an actual opportunity to present the page.
   release=performance.now()+(state.id==='turn'&&!state.ptr?1050:650);
   unlock()
  }
  frame=requestAnimationFrame(()=>{if(current())frame=requestAnimationFrame(visible)})
 }
 function reject(){quiet=performance.now()+320}
 function watch(){
  const play=$('play');
  play.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.target.closest('#hist'))return;
   const waiting=opening.busy||blocked();
   down={waiting,generation};
   if(waiting)reject()
  },true);
  play.addEventListener('pointercancel',()=>{down=null},true);
  play.addEventListener('click',e=>{
   const press=down;down=null;
   if(e.target.closest('#hist')||!guarded()&&!opening.busy)return;
   if(blocked()||opening.busy||e.detail>0&&press&&(press.waiting||press.generation!==generation)){
    e.preventDefault();e.stopImmediatePropagation();reject()
   }
  },true);
  const restore=()=>{if(guarded())paint()};
  document.addEventListener('visibilitychange',restore);
  window.addEventListener('pageshow',restore);
  sheet.addEventListener('close',restore);
 }
 return {paint,watch,cancel,blocked}
})();
