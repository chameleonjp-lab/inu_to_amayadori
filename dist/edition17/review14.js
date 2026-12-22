'use strict';
// No progress is awarded by an inspection. The separate choice opens only
// after the player has let go, and only on a fresh press on the later page.
const inspect14=(()=>{
 const spec={
  peg:['pot-tag','赤い紐を上に引く','木札が傘立てに当たった。','rattle'],
  machine:['faucet','金具に指を近づける','引っ込めたのに、映った指がまだ曲がる。','rub'],
  morning:['quilt-morning','縫い目を押す','……先に息を吸ったのは、布団のほうだ。','breath'],
  porch:['umbrella','すりガラスに触れる','傘が1本。指を離すと、声がした。','cloth']
 };
 const assets=[...new Set([...Object.values(spec).map(a=>a[0]),'finger','pane','tagwood'])];
 let clear=()=>{},held=false;
 function mount(s){
  if(!spec[s.id]||!$('inspect'))return;
  const id=s.id,p=s.ptr,op=spec[id],btn=$('inspect'),el=document.createElement('div');
  el.className='look14 '+id;el.innerHTML='<button type="button" class="close14" aria-label="'+op[1]+'"><span class="layer14"></span><i class="sample14"></i><i class="reach14"></i><i class="join14"></i><i class="pin14"></i></button><output aria-live="polite">'+op[1]+'</output>';
  const box=el.firstElementChild,out=el.lastElementChild;
  box.style.setProperty('--plate','url("art/'+op[0]+'.webp")');
  $('play').insertBefore(el,page);let a=null,ms=0,settled=false,ro;
  const valid=()=>state===s&&s.id===id&&s.ptr===p&&el.isConnected;
  function place(){
   if(!valid())return;
   const head=document.querySelector('header').getBoundingClientRect().bottom+3;
   const floor=Math.min(page.getBoundingClientRect().top-38,$('speaker').getBoundingClientRect().top-6);
   let height=floor-head;el.style.top=head+'px';el.style.height=Math.max(0,height)+'px';
   el.classList.toggle('low14',height<144);
  }
  place();ro=new ResizeObserver(place);ro.observe(page);ro.observe($('play'));
  const shade=t=>box.style.setProperty('--u',Math.max(0,Math.min(1,t)));
  const revert=()=>{if(!a)return;a=null;held=false;box.classList.remove('feel14');shade(0)};
  function inspect(){
   if(!ready()||a||settled||!valid())return;
   held=true;settled=true;box.classList.remove('feel14');box.classList.add('found14');shade(1);
   out.textContent=op[2];foley.play(op[3]);
   const handoff=()=>{
    if(!valid())return;
    if(document.hidden||sheet.open){ms=setTimeout(handoff,140);return}
    held=false;go(cur().inspect.to,'inspect')
   };
   ms=setTimeout(handoff,prefs.soft?540:id==='morning'?1450:950)
  }
  box.onpointerdown=e=>{
   if(!ready()||a||settled||!e.isPrimary||e.button!==0)return;
   const r=box.getBoundingClientRect();a={id:e.pointerId,x:e.clientX,y:e.clientY,r,t:0};
   held=true;box.setPointerCapture(e.pointerId);box.classList.add('feel14');shade(id==='peg'?.12:.6);
  };
  box.onpointermove=e=>{
   if(!a||a.id!==e.pointerId)return;
   a.t=Math.min(1,Math.max(0,(a.y-e.clientY)/Math.min(97,a.r.height*.29)));
   if(id==='peg')shade(.12+.88*a.t);
   else if(id==='porch')box.style.setProperty('--x',Math.max(.15,Math.min(.85,(e.clientX-a.r.left)/a.r.width))*100+'%')
  };
  box.onpointerup=e=>{
   if(!a||a.id!==e.pointerId)return;
   const f=a,r=f.r,tap=Math.hypot(e.clientX-f.x,e.clientY-f.y)<12;
   const inside=e.clientX>=r.left-5&&e.clientX<=r.right+5&&e.clientY>=r.top-5&&e.clientY<=r.bottom+5;
   if(!inside||!ready()||id==='peg'&&!tap&&(f.y-e.clientY)/Math.min(97,r.height*.29)<.82){revert();return}
   a=null;held=false;inspect()
  };
  box.onpointercancel=box.onlostpointercapture=e=>{if(a?.id===e.pointerId)revert()};
  box.onclick=e=>{if(!e.detail)inspect()};btn.onclick=inspect;
  const pause=()=>{if(document.hidden)revert()};
  window.addEventListener('resize',revert);window.addEventListener('blur',revert);
  document.addEventListener('visibilitychange',pause);sheet.addEventListener('focusin',revert);
  clear=()=>{
   clearTimeout(ms);ro.disconnect();window.removeEventListener('resize',revert);window.removeEventListener('blur',revert);
   document.removeEventListener('visibilitychange',pause);sheet.removeEventListener('focusin',revert);el.remove();
   a=null;held=false;clear=()=>{}
  };
 }
 return {mount,assets,asset:id=>spec[id]?.[0],note:id=>spec[id]?.[2]||"",clear:()=>clear(),held:()=>held}
})();

// One active scene owns the missing-image notice. A delayed response cannot
// restore the previous scene or commit an action in the next one.
const plates14=(()=>{
 let generation=0,blocked=false,slow,box,controller;
 function clear(){
  generation++;controller?.abort();clearTimeout(slow);blocked=false;box?.remove();box=null;
  delete app.dataset.waitingArt
 }
 function check(keys,update,phrase){
  clear();const ticket=generation;
  const names=[...new Set(keys.filter(k=>k&&k!=='black'&&artNames.includes(k)))];
  const pending=names.filter(k=>{preload(k);return !preloads[k]?.naturalWidth});
  if(!pending.length)return;
  blocked=true;app.dataset.waitingArt='loading';
  controller=new AbortController();let left=pending.length,failed=[];
  function warning(){
   if(generation!==ticket||box)return;
   blocked=true;app.dataset.waitingArt='yes';box=document.createElement('aside');
   box.className='missing14';box.setAttribute('role','status');
   box.innerHTML='<p></p><button type="button">絵を読み直す</button><button type="button">文字で続ける</button>';
   const hints={'pot-tag':'青い傘立ての欠け目から、赤い紐が垂れている。','quilt-morning':'青い布団の襟に白い縫い目がある。',faucet:'流しに、十字の金具がついた蛇口がある。',umbrella:'すりガラスの向こうに、傘が1本見える。'};
   const hint=hints[failed[0]||pending[0]];
   box.firstChild.textContent=phrase||(hint?hint+' 絵が届きません。文字で続けることもできます。':'');
   if(!box.firstChild.textContent)box.firstChild.textContent='この場面の絵を読み込めません。続きは本文と下のボタンで読めます。';
   const [retry,skip]=box.querySelectorAll('button');
   retry.onclick=()=>{
    if(ticket!==generation)return;
    for(const k of pending)if(!preloads[k].naturalWidth){
     const im=preloads[k];im.src='art/'+k+'.webp?reload='+Date.now()
    }
    check(names,update,phrase)
   };
   skip.onclick=()=>{if(generation===ticket){clear();app.dataset.waitingArt='words';lockUntil=performance.now()+400}};
   app.append(box)
  }
  function complete(k){
   if(ticket!==generation)return;
   if(!preloads[k]?.naturalWidth)failed.push(k);
   if(--left)return;
   clearTimeout(slow);
   if(failed.length){warning();return}
   const wasBlocked=!!box;
   clear();
   if(wasBlocked)lockUntil=Math.max(lockUntil,performance.now()+300);
   update?.(wasBlocked)
  }
  slow=setTimeout(warning,3400);
  for(const k of pending){
   const im=preloads[k];
   if(im.complete){complete(k);continue}
   let fired=false;
   const done=()=>{if(!fired){fired=true;complete(k)}};
   for(const event of ['load','error'])im.addEventListener(event,done,{once:true,signal:controller.signal})
  }
 }
 return {clear,check,blocked:()=>blocked}
})();
// Independent names for the pages where an image or an input carries a clue.
// The key travels with the saved action, not the absolute page count.
const landmarks14=(()=>{
 const labels={
  start:{7:'rain-eleven',9:'rotate-dish',10:'seen-photo',11:'scratches'},outside:{2:'both-paws'},
  turn:{0:'first-voice'},lock:{0:'latch-ears',1:'reply-outside',2:'return-sound'},
  tag:{1:'label-back'},quilt:{0:'feel-breath'},flood:{3:'change-height'},work:{12:'lift-table'},
  dig:{3:'compare-date',10:'enlarge',11:'knocks',14:'valve'},letters:{0:'wipe-words',2:'old-name'},
  hot:{0:'compare-crack'},promise:{9:'slide-door'},run:{3:'trace-map',5:'crossed'},truck:{4:'noon'},
  calls:{1:'dish-received',4:'message-one',5:'message-two',6:'message-three',7:'phone-mother'},
  mom:{7:'answer-returned'},town:{7:'compare-ticket'},homeAgain:{10:'pillow',19:'return-call'}
 };
 for(const [id,group] of Object.entries(labels)){
  const node=scenes[id];
  node.pageKeys=node.pages.map((_,i)=>id+'/'+(group[i]??i));
 }
 return (s,k)=>labels[s.id]?.[s.ptr]===k
})();
