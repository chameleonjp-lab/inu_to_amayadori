'use strict';
// The figure is a single painting. Only the entrance painting blinks.
function faceLayer(parent,name){
 const art=document.createElement('div');
 art.className='face';art.dataset.asset=name;parent.append(art);
}
const quietBlink=(()=>{
 let timer=0,owner=null,where='';
 function stop(){
  clearTimeout(timer);
  if(owner)owner.removeAttribute('data-blink');
  owner=null;
 }
 function queue(){
  timer=setTimeout(()=>{
   if(!owner?.isConnected||document.hidden||app.dataset.animate!=='yes')return stop();
   const blink=preload('r32-lids');
   if(!blink.complete||!blink.naturalWidth||sheet.open)return queue();
   owner.dataset.blink='yes';
   timer=setTimeout(()=>{
    if(owner){owner.removeAttribute('data-blink');queue()}
   },125);
  },4200+Math.random()*3100)
 }
 return ()=>{
  const key=app.dataset.scene+'/' +app.dataset.line;
  const scene=!sheet.open&&app.dataset.animate==='yes'&&app.dataset.mode==='play'&&!app.classList.contains('warm')
    ?$('world').querySelector('.roomFrame[data-paint="p3-genkan"]'):null;
  // A restored page can carry an attribute from the browser's page cache.
  if(!scene&&!owner)$('world').querySelector('.roomFrame[data-paint="p3-genkan"][data-blink]')?.removeAttribute('data-blink');
  if(owner===scene&&where===key)return;
  stop();where=key;
  if(scene){owner=scene;preload('r32-lids');queue()}
 }
})();
function syncBreath(){
 app.dataset.animate=prefs.dogMotion&&!prefs.soft&&!document.hidden&&!(typeof leftPage!=='undefined'&&leftPage)?'yes':'no';
 quietBlink();
}
