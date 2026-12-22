'use strict';
loadSave();updateSound();
$('settings').innerHTML=ico('settings');$('shareHome').innerHTML=ico('share');
bind('next',next);bind('words',next);bind('back',previous);
bind('settings',settings);bind('sound',()=>{toggleSound();if(app.dataset.mode==='play')subtitle()});
bind('guide',guide);bind('book',book);bind('log',log);bind('shareHome',()=>postcards.open());
sheet.addEventListener('click',e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()}});
sheet.addEventListener('close',()=>{
 if(sheet.open)return;
 postcards.clean();quiet();guard();stageSize();if(context)setAudio();
 if(returnTo?.isConnected&&returnTo.getClientRects?.().length)returnTo.focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{
 if(e.repeat||sheet.open||app.dataset.mode!=='play')return;
 if(e.key==='Escape')settings();
 if(e.key==='ArrowLeft')previous();
 if(e.key==='ArrowRight')next();
 if(['Enter',' '].includes(e.key)&&!e.target.closest('button')){
  e.preventDefault();if(gesture&&!state.done&&ready())tapGesture();else next();
 }
});
function refit(){
 const vv=window.visualViewport;
 const h=vv&&vv.scale===1?Math.round(vv.height):window.innerHeight;
 app.style.height=h+'px';stageSize()
}
window.addEventListener('resize',refit);
window.visualViewport?.addEventListener('resize',refit);
if(typeof ResizeObserver==='function')new ResizeObserver(stageSize).observe(stage);
function sleepAudio(){
 cancelInput();quiet();stopPerformance();cancelAnimationFrame(frame);setAudio();
}
function wake(){
 if(document.hidden)return;
 leftPage=false;refit();dogMotion.wake();
 if(app.dataset.mode==='play')expression();
 returnAudio()
}
window.addEventListener('pagehide',()=>{leftPage=true;sleepAudio()});
window.addEventListener('pageshow',wake);window.addEventListener('focus',wake);
document.addEventListener('visibilitychange',()=>document.hidden?sleepAudio():wake());
document.addEventListener('resume',wake);
setupGestures();home();refit();document.fonts?.ready.then(refit);
