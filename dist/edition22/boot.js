'use strict';
loadSave();updateSound();
$('settings').innerHTML=ico('settings');$('shareHome').innerHTML=ico('share');
bind('next',next);bind('words',next);bind('back',previous);
bind('settings',settings);bind('sound',()=>{toggleSound();if(app.dataset.mode==='play')subtitle()});
bind('guide',guide);bind('book',book);bind('log',log);bind('shareHome',()=>postcards.open());
sheet.addEventListener('click',e=>{if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close()}});
sheet.addEventListener('close',()=>{
 if(sheet.open)return;
 const origin=sameChoiceDialog()?choiceDialog:null;
 choiceDialog=null;
 // A Tab move after closing is intentional, even before this notification.
 const moved=origin&&document.activeElement!==origin.opener&&
  document.activeElement?.matches?.('#log,#back,#settings,#sound');
 if(deferredSaveCheck){deferredSaveCheck=false;save();if(sheet.open)return}
 postcards.clean();quiet();guard();syncBreath();stageSize();if(context)setAudio();
 // A native dialog can restore its opener while the answers are absent.
 // Let the answer take focus once it is drawn, unless the user moves again.
 if(layoutPending&&pendingChoice?.owner===state&&pendingChoice.page===keyOf())
  pendingChoice.dialogOpener=origin?.opener??document.activeElement;
 if(moved)return;
 if(choosing&&app.dataset.mode==='play'){
  const ctl=$('controls');
  if(!ctl.contains(document.activeElement)){
   const answer=ctl.contains(returnTo)?returnTo:ctl.querySelector('[tabindex="0"]')||ctl.firstElementChild;
   answer?.focus({preventScroll:true});
  }
 }else if(returnTo?.isConnected&&returnTo.getClientRects?.().length)returnTo.focus({preventScroll:true});
});
document.addEventListener('keydown',e=>{
 if(sheet.open||app.dataset.mode!=='play'||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
 const confirm=e.key==='Enter'||e.key===' ';
 const w=$('words');
 if(!choosing&&!layoutPending&&w.dataset.overflow==='yes'&&['ArrowDown','ArrowUp','PageUp','PageDown'].includes(e.key)){
  e.preventDefault();
  const step=e.key.startsWith('Page')?w.clientHeight*.85:Math.max(20,w.clientHeight*.5);
  w.scrollTop+=e.key.endsWith('Up')?-step:step;
  return;
 }
 if(e.repeat){if(confirm)e.preventDefault();return}
 if(e.key==='Escape'){e.preventDefault();settings();return}
 if(layoutPending){if(confirm&&e.target.closest?.('#controls'))e.preventDefault();return}
 if(e.key==='ArrowLeft'){e.preventDefault();previous();return}
 if(choosing){
  const options=Array.from($('controls').querySelectorAll('.option')),i=options.indexOf(document.activeElement);
  if(!options.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();
   const d=e.key==='ArrowDown'?1:-1;
   // Blurring an answer on the illustration keeps the same cursor for
   // arrows and confirmation. Tab navigation to another button is separate.
   const at=i>=0||e.target.closest?.('button')?i:options.findIndex(b=>b.tabIndex===0);
   options[at<0?(d>0?0:options.length-1):(at+d+options.length)%options.length].focus({preventScroll:true});
  }else if(confirm&&(i>=0||!e.target.closest?.('button'))){
   e.preventDefault();
   // Tapping the art can blur a choice without changing which answer was selected.
   const target=i>=0?options[i]:options.find(option=>option.tabIndex===0);
   if(ready()&&target)target.click();
  }
  return;
 }
 if(e.key==='ArrowRight'||confirm&&!e.target.closest?.('button')){
  e.preventDefault();next();
 }
});
let refitFrame=0;
function refit(){
 if(refitFrame)return;
 refitFrame=requestAnimationFrame(()=>{
  refitFrame=0;
  const vv=window.visualViewport;
  const h=vv&&vv.scale===1?Math.round(vv.height):window.innerHeight;
  // A mobile browser can reduce the visible height without changing CSS media queries.
  const clipped=vv&&vv.scale===1&&h<document.documentElement.clientHeight-1;
  const fit=!clipped?'':matchMedia('(orientation:portrait)').matches?
    (h<460?'split':h<=720?'compact':''):(h<=350?'wide':'');
  if((app.dataset.viewFit||'')!==fit){
   if(fit)app.dataset.viewFit=fit;else delete app.dataset.viewFit;
   readingCache=null;
  }
  if(app.style.height!==h+'px'){
   app.style.height=h+'px';app.style.setProperty('--visible-limit',h*.5+'px');
  }
  fitLines();stageSize();
 });
}
window.addEventListener('resize',refit);
window.visualViewport?.addEventListener('resize',refit);
if(typeof ResizeObserver==='function')new ResizeObserver(stageSize).observe(stage);
function sleepAudio(){
 finishSceneMotion();quiet();syncBreath();cancelAnimationFrame(frame);setAudio();
}
function wake(){
 if(document.hidden)return;
 leftPage=false;if(unsaved)save();refit();dogMotion.wake();
 if(app.dataset.mode==='play')syncBreath();
 returnAudio()
}
window.addEventListener('pagehide',()=>{leftPage=true;sleepAudio()});
window.addEventListener('pageshow',wake);window.addEventListener('focus',wake);
document.addEventListener('visibilitychange',()=>document.hidden?sleepAudio():wake());
document.addEventListener('resume',wake);
home();refit();document.fonts?.ready.then(refit);
document.fonts?.addEventListener('loadingdone',()=>{readingCache=null;refit()});
