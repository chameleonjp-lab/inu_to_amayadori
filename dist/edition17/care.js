'use strict';
// Exactly one pointer owns a gesture. Cancelling or leaving the scene must not
// pour more tea, award points, or let the release turn the next page.
function enableTask(n){
 const root=$('task'),wipe=n.kind==='wipe',rice=n.kind==='rice';
 const field=document.createElement('div');field.className='toweling';
 const done=wipe?'耳の後ろまで、きれいに拭けた。':rice?'のりが、ご飯にぴたりとついた。':'器の底で、何かがまばたきをした。';
 const initial=wipe?'濡れた毛のしずくをなぞる　3か所':rice?'ご飯の両側から、中央へなぞる':'急須を左に傾け、器の線で離す';
 const title=wipe?'タオルで毛を拭く':rice?'おにぎりを握る':'麦茶を注ぐ';
 const tea=!rice&&!wipe;
 let restoring=false,earReady=false,earPermit=false,rate=1,portionEpoch=0;
 let firstEar=null,secondEar=null,folding=0,teaReveal=0;
 const silentMotion=()=>typeof prefs!=='undefined'&&(prefs.soft||!prefs.dogMotion);
 function bendEar(side){
  if(ended||!live||silentMotion())return;
  const key=side?'right-wince':'left-wince';
  field.classList.remove('left-wince','right-wince');
  void field.offsetWidth;
  field.classList.add(key);const id=++folding;
  later(()=>{if(id===folding)field.classList.remove(key)},720)
 }
 function revealSurface(restored=false){
  // The last drop, closed eyes and delayed reflection have the same clock
  // on replays. Returning to this scene never starts the tea or earns points.
  const run=++teaReveal;
  root.classList.remove('revealAgain','waterStill','cupSettled');
  void box.offsetWidth;
  root.classList.add('revealAgain');
  if(restored||silentMotion()){
   root.classList.add('waterStill');expression(0);
   text('犬の目は閉じた。水面の目は開いたままだ。');
   return
  }
  expression(-1);
  text('水面が、静かになった。');
  later(()=>{
   if(run!==teaReveal)return;
   if(document.hidden||sheet.open){root.classList.add('waterStill');expression(0);text(done);return}
   root.classList.add('cupSettled');expression(0);
   foley.play('under',.67,910)
  },520);
  later(()=>{if(run===teaReveal)text(done)},1510)
 }
 const retained=state.careProgress?.kind===n.kind?state.careProgress:null;
 let watchSize=null,ended=false,committed=false,live=true,pointer=null,advanceFrame=0,backup=0,prevX,prevY,ctrl,markers=[],towel,owner,level=0,beforePour=0,phase=0,drag=null,progress=[0,0],tilt=0,flowing=false,flowTime,overflow=false;
 const cleared=new Set(),timers=new Set();
 const later=(fn,t)=>{const id=setTimeout(()=>{timers.delete(id);if(live)fn()},t);timers.add(id)};
 root.className='task '+n.kind;
 root.innerHTML='<div class="careName">'+title+'</div><div id="careBox"></div><div id="careHint" aria-live="polite">'+initial+'</div>';
 const box=$('careBox'),hint=$('careHint');
 const assist=document.createElement('button');
 assist.type='button';assist.id='careAssist';assist.className='textbtn';
 const next=$('careNext');next.before?.(assist);
 function assistLabel(){
  assist.textContent=wipe?(cleared.size===3?'耳の後ろを拭く':'1か所拭く'):rice?(phase?'のりを巻く':progress[0]===1?'右から寄せる':'左から寄せる'):'少しずつ注ぐ';
 }
 function keep(){
  if(!live||ended||restoring)return;
  state.careProgress={kind:n.kind,spots:[...cleared],rice:progress.slice(),level};
  save()
 }
 assistLabel();
 assist.onclick=()=>{
  if(!live||!ready()||owner||pointer!==null||overflow||committed)return;
  if(ended){
   if(tea){
    revealSurface();protectReading(next,1720)
   }
   return
  }
  if(wipe){
   const i=markers.findIndex((_,idx)=>!cleared.has(idx));
   if(i>=0&&i<4)erase(i);
  }else if(rice){
   if(phase)wrap();else knead(progress[0]===1?1:0,1);
  }else{
   beforePour=level;
   // A limited pour cannot overshoot the rim. A tap never starts an
   // unbounded timer, and hiding the tab revokes the pending amount.
   const aim=Math.min(69,level+23);
   owner='tap';box.style.setProperty('--flow','4.8');turn(.99);root.classList.add('pouring');foley.stream(true);
   const start=performance.now(),portionId=++portionEpoch;
   const portion=()=>{
    if(!live||owner!=='tap'||portionId!==portionEpoch)return;
    if(document.hidden||sheet.open){clear();return}
    const amount=Math.min(1,(performance.now()-start)/420);
    level=beforePour+(aim-beforePour)*amount;fill();
    if(amount<1){later(portion,25);return}
    foley.stream(false);owner=null;
    judge()
   };
   portion()
  }
 };
 function text(s){if(hint.textContent!==s)hint.textContent=s}
 function halt(){
  portionEpoch++;cancelAnimationFrame(advanceFrame);clearTimeout(backup);
  if(flowing||owner==='tap')foley.stream(false);flowing=false;
  root.classList.remove('pouring','holding');
 }
 function reset(){
  halt();pointer=null;drag=null;owner=null;if(earReady){
   earPermit=true;if(!ended)text('耳の後ろも、もう少し。')
  }
  towel?.classList.remove('moving');
  if(wipe)for(const el of markers){el.style.removeProperty('--at-x');el.style.removeProperty('--at-y')}
  if(rice&&!ended){
   box.style.removeProperty('--pull');box.style.removeProperty('--ny');box.style.removeProperty('--nx');
   root.classList.remove('unroll');
  }
  if(tea)turn(0);
 }
 function clear(){
  if(tea&&ended){
   teaReveal++;
   root.classList.add('waterStill');expression(0);text(done);
   return
  }
  if(ended||overflow)return;
  const interrupted=tea&&(flowing||pointer!==null||owner);
  reset();
  if(interrupted){level=beforePour;fill();text(level?'あと少し。もう1度傾けて注ぐ':initial)}
 }
 const clean=()=>{
  live=false;watchSize?.disconnect();reset();timers.forEach(clearTimeout);
  field.remove();app.classList.remove('wiping','preparing','taskDone');window.removeEventListener('blur',clear);window.removeEventListener('resize',clear);
  document.removeEventListener('visibilitychange',clear);window.removeEventListener('resize',place);sheet.removeEventListener('focusin',clear);
  taskCancel=null;
 };
 taskCancel=clean;
 window.addEventListener('blur',clear);window.addEventListener('resize',clear);document.addEventListener('visibilitychange',clear);sheet.addEventListener('focusin',clear);
 next.onclick=()=>{
  if(!ended||!live||committed||!ready()||readingGuard.blocked())return;
  committed=true;delete state.careProgress;go(n.to,'care',n.points,n.flag)
 };
 function finish(restored=false){
  if(!live||ended)return;
  ended=true;reset();text(done);root.classList.add('success');if(!tea)expression(wipe?0:2);
  app.classList.add('taskDone');
  if(!restored){
   if(tea)foley.play('teaStop')
   else if(rice)foley.play('wrap');
  }
  if(wipe)for(const el of markers)el.classList.add('gone');
  if(rice){root.classList.add('formed','left-in','right-in');box.style.setProperty('--packed','1')}
  if(tea){
   if(restored)level=Math.max(58,Math.min(87,Number(state.teaFinish)||68));
   else state.teaFinish=level;
   fill();revealSurface(restored);
   assist.textContent='水面を見る'
  }else assist.hidden=true;
  delete state.careProgress;
  state.careDone=n.kind;save();
  next.hidden=false;next.textContent='次へ';
  protectReading(next,tea?1690:970);
  if(wipe)place();
 }
 function place(){
  if(!wipe||!live)return;
  const {dw,dh,top,left,name}=layout;
  const portrait=name==='vertical';
  const mid=Math.max(70,Math.min(width-70,left+dw*(portrait?.51:.742)));
  const xmax=Math.max(44,Math.min(mid-32,width-mid-32,dw*(portrait?.135:.072),109));
  const bottom=Math.max(156,page.getBoundingClientRect().top-34);
  const earY=Math.max(94,Math.min(bottom-50,top+dh*(portrait?.154:.104)));
  const upper=Math.max(95,Math.min(bottom-61,top+dh*(portrait?.39:.39)));
  const lower=Math.max(upper+52,Math.min(bottom,top+dh*(portrait?.54:.57)));
  const at=[[mid-xmax,upper],[mid+xmax,upper+7],[mid,lower],[mid-xmax*.82,earY]];
  const earTop=portrait?top+dh*.117:top+dh*.051;
  firstEar=[left+dw*(portrait?.367:.683),earTop];
  secondEar=[left+dw*(portrait?.657:.808),earTop];
  field.style.setProperty('--back-ear-x',at[3][0]+'px');field.style.setProperty('--back-ear-y',earY+'px');
  field.style.setProperty('--ear-size',Math.min(56,Math.max(32,dh*(portrait?.052:.079)))+'px')
  markers.forEach((el,i)=>{
   el.style.left=at[i][0]+'px';el.style.top=at[i][1]+'px';
  });
 }
 function erase(i){
  if(ended||cleared.has(i)||i<0||i>3||i===3&&(!earReady||!earPermit))return;
  cleared.add(i);markers[i].classList.add('gone');
  if(!restoring)foley.play('wipe');
  if(cleared.size===4){finish();return}
  if(cleared.size===3){
   earReady=true;earPermit=pointer===null;
   expression(0);markers[3].hidden=false;
   text(earPermit?'耳の後ろも、もう少し。':'指を離して、耳の後ろも拭く');
   field.classList.add('ear-last');
  }else text('しずくをなぞる　あと'+(3-cleared.size)+'か所');
  assistLabel();keep()
 }
 function stroke(x,y){
  towel.style.left=x+'px';towel.style.top=y+'px';towel.classList.add('moving');
  const dx=x-prevX,dy=y-prevY;
  if(dx*dx+dy*dy<14)return;
  towel.style.setProperty('--rag',Math.max(-20,Math.min(20,dx*.75))+'deg');
  markers.forEach((el,i)=>{
   if(cleared.has(i)||el.hidden)return;
   const px=parseFloat(el.style.left)-prevX,py=parseFloat(el.style.top)-prevY;
   const r=Math.max(0,Math.min(1,(px*dx+py*dy)/(dx*dx+dy*dy)));
   const gap=Math.hypot(px-r*dx,py-r*dy);
   const pull=Math.max(0,1-gap/77)*.37;
   el.style.setProperty('--at-x',Math.max(-13,Math.min(13,(dx-px)*pull))+'px');
   el.style.setProperty('--at-y',Math.max(-13,Math.min(13,(dy-py)*pull))+'px');
   if(gap<=34)erase(i);
  });
  prevX=x;prevY=y;
 }
 function knead(side,amount){
  if(phase||progress[side]>=1||progress[side]>=amount)return;
  progress[side]=Math.min(1,Math.max(amount,progress[side]));
  const mass=progress[0]+progress[1],difference=progress[0]-progress[1];
  const w=box.clientWidth,h=box.clientHeight;
  for(const grain of box.querySelectorAll?.('.grain')||[]){
   const left=Number(grain.dataset.side)===0;
   const q=progress[left?0:1],other=progress[left?1:0];
   const band=Number(grain.dataset.band),near=Number(grain.dataset.near);
   const displacement=(left?1:-1)*(q*(3.2+band*.39)-other*1.8);
   const swell=Math.sin(+grain.dataset.turn)*other*1.49;
   if(near){
    grain.style.opacity=String(Math.max(0,1-q*1.19));
    grain.style.transform='translate('+displacement*w*.01+'px,'+(-q*11)+'px)';continue
   }
   grain.style.transform='translate('+displacement*w*.01+'px,'+((-q*(5+band*.21)+swell)*h*.01)+'px) rotate('+(q*57+(+grain.dataset.turn))+'deg)';
   grain.style.opacity='1'
  }
  box.style.setProperty('--mound-x',(39+difference*4)+'%');
  box.style.setProperty('--mound-w',(42-mass*6.5)+'%');box.style.setProperty('--mound-h',(31+mass*6)+'%');
  const pile=box.querySelector('.rice-mound');
  pile.style.transform='translate(-50%,-50%) translateX('+(difference*5)+'%) scale('+(1.38-mass*.23)+','+(.72+mass*.12)+') rotate('+difference*5+'deg)';
  if(progress[side]===1){
   if(!restoring)foley.play('press');root.classList.add(side?'right-in':'left-in');
   if(mass>=2){
    phase=1;root.classList.add('formed');
    text('右ののりを、ご飯の手前に重ねる');
   }else text(side?'左から、中央へなぞる':'右から、中央へなぞる');
   assistLabel();keep()
  }
 }
 function wrap(){
  if(phase!==1||ended)return;
  phase=2;root.classList.remove('unroll');
  box.style.removeProperty('--nx');box.style.removeProperty('--ny');
  finish();
 }
 let lipX=119,lipY=73;
 function spout(){
  if(!tea)return;
  // The bowl's opening is centred under the stream. The impact creeps up
  // with the surface, even if a short pour started with a half-filled bowl.
  const y=(.43+.51*(.42-.11*level/100))*175;
  const path='M'+lipX+' '+lipY+' Q102 '+(lipY+(y-lipY)*.17)+' 102 '+y;
  for(const line of box.querySelectorAll?.('.pour path')||[])line.setAttribute('d',path);
  box.style.setProperty('--impact',y/1.75+'%')
 }
 function turn(value){
  tilt=Math.max(0,Math.min(1,value));
  const ratio=box.clientHeight&&box.clientWidth?box.clientWidth/box.clientHeight:360/175;
  const x=.76-.25*tilt,y=.43-.13*tilt;
  // Mouth at (2.6%,31.5%) of the 650-by-456 teapot cutout. Rotate this
  // point, not the pot's bounding box. Keep the spout clear on wide screens.
  const angle=Math.asin(Math.sin(-39*tilt*Math.PI/180)*Math.min(1,360/(175*ratio)));
  const dx=(.026-.5)*.40,dy=(.315-.5)*.56;
  lipX=360*(x+dx*Math.cos(angle)-dy*Math.sin(angle)/ratio);
  lipY=175*(y+dx*Math.sin(angle)*ratio+dy*Math.cos(angle));
  box.style.setProperty('--angle',(angle*180/Math.PI)+'deg');
  box.style.setProperty('--px',(x*100)+'%');
  box.style.setProperty('--py',(y*100)+'%');
  spout()
 }
 function fill(){
  const v=level/100;spout();
  box.style.setProperty('--tea-w',(v?33+60*v:0)+'%');
  box.style.setProperty('--tea-y',(42-11*v)+'%');
  box.style.setProperty('--tea-h',(v?21+32*v:0)+'%');
  root.classList.toggle('filled',level>=58&&level<=87);
  if(level>=58&&level<=87&&owner!=='tap')text('今、指を離す');
  else if(flowing&&level<58)text('器の線まで届いたら離す');
  if(level>87){spill()}
 }
 function measure(){
  if(!flowing)return;
  const now=performance.now();
  level+=Math.min(180,now-flowTime)*rate/32;flowTime=now;fill();
 }
 function runStream(){
  if(!live||!flowing||ended)return;
  if(sheet.open||document.hidden){clear();return}
  measure();if(!flowing)return;
  const again=()=>{cancelAnimationFrame(advanceFrame);clearTimeout(backup);runStream()};
  advanceFrame=requestAnimationFrame(again);backup=setTimeout(again,55);
 }
 function pour(speed=1){
  rate=speed;box.style.setProperty('--flow',String(1.6+4*rate));
  if(overflow||ended)return;
  turn(.89+.11*speed);if(flowing)return;
  flowing=true;flowTime=performance.now();root.classList.add('pouring');
  foley.stream(true);runStream();
 }
 function spill(){
  overflow=true;reset();delete state.careProgress;save();text('こぼれた。器を替えよう。');expression(3);foley.play('spill');
  root.classList.add('spilled');
  later(()=>{root.classList.add('changed14');text('こぼれた分を拭いて、空の器に替えた。')},510);
  later(()=>{overflow=false;level=0;root.classList.remove('spilled','changed14');fill();text(initial);expression()},1160);
 }
 function judge(){
  if(!tea||!live||ended||overflow)return;
  // The last rendered surface is authoritative. Never charge for the time
  // between the last displayed frame and a finger-up event.
  if(level<58)measure();
  if(overflow)return;
  if(level>=58&&level<=87){finish();return}
  if(level>beforePour)foley.play('teaStop');reset();keep();text(level?'あと少し。もう1度傾けて注ぐ':'急須をつかんで左へ動かす');
 }
 function point(e){
  const r=ctrl.getBoundingClientRect();
  return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];
 }
 function start(e){
  if(!live||ended||overflow||!ready()||owner||!e.isPrimary||pointer!==null||e.button!==0)return;
  const [x,y]=point(e);
  if(!wipe){
   if(tea&&(x<51||y<6||y>82)){text('右の急須をつかんで左へ');return}
   if(rice&&phase===1&&(x<65||x>99||y<18||y>87)){text('右ののりをつかんで、ご飯の上へ');return}
   if(rice&&!phase&&(x<10||x>68||y<27||y>85||Math.hypot((x-39)/30,(y-56)/31)>1)){text('先にご飯を両側から中央へ寄せる');return}
  }
  e.preventDefault();if(tea)beforePour=level;
  ctrl.focus({preventScroll:true});pointer=e.pointerId;ctrl.setPointerCapture?.(pointer);
  prevX=e.clientX;prevY=e.clientY;root.classList.add('holding');
  if(wipe){
   const ear=(p)=>p&&Math.hypot(prevX-p[0],prevY-p[1])<25;
   if(ear(firstEar)||ear(secondEar))bendEar(ear(secondEar));
   stroke(prevX,prevY);return
  }
  const side=x<39?0:1;
  drag={x,y,side,amount:progress[side],phase};
  if(rice&&phase)root.classList.add('unroll');
 }
 function move(e){
  if(pointer!==e.pointerId||ended||!live||overflow||sheet.open)return;
  if(wipe){stroke(e.clientX,e.clientY);return}
  const [x,y]=point(e);
  if(tea){
   const fraction=(drag.x-x)/23;
   if(fraction>=.66)pour(Math.max(.34,Math.min(1,(fraction-.52)*2.2)));
   else if(!flowing||fraction<.58){if(flowing)halt();turn(fraction)}
  }else if(!drag.phase){
   if(y<12||y>92)return;
   const d=(x-drag.x)*(drag.side?-1:1);
   knead(drag.side,drag.amount+Math.max(0,d)/13);
  }else{
   drag.dropX=Math.min(91,Math.max(6,82+x-drag.x));drag.dropY=Math.min(91,Math.max(8,53+y-drag.y));
   box.style.setProperty('--nx',drag.dropX+'%');box.style.setProperty('--ny',drag.dropY+'%');
  }
 }
 function up(e){
  if(pointer!==e.pointerId||ended||!live)return;
  if(wipe){reset();return}
  if(tea){judge();return}
  if(drag.phase===1){
   // Only count a release on the rice, never a last move that crossed it.
   const [u,v]=point(e),a=82+u-drag.x,b=53+v-drag.y;
   if(drag.dropX!=null&&a>=23&&a<=55&&b>=39&&b<=74&&Math.hypot((a-39)/19,(b-58)/22)<=1){wrap();return}
  }
  if(drag.phase===1)text('のりの端をご飯の手前に重ねる');
  reset();keep();
 }
 function keyDown(e){
  if(!live||!ready()||ended||overflow||pointer!==null)return;
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Enter',' '].includes(e.key))return;
  e.stopPropagation();e.preventDefault();
  if(e.repeat)return;
  if(wipe){erase(markers.findIndex((_,i)=>!cleared.has(i)));return}
  if(rice){if(phase){if(['Enter',' '].includes(e.key))wrap()}else knead(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?0:progress[0]===1?1:0,1)}
  else if(!owner){beforePour=level;owner=e.key;pour()}
 }
 if(wipe){
  app.classList.add('wiping');stage.append(field);
  field.setAttribute('aria-label','肩と背のしずくを3か所、次に耳の後ろをなぞる。キーボードでは矢印キーで拭く。');field.setAttribute('role','group');field.tabIndex=0;
  field.innerHTML=Array.from({length:4},(_,i)=>'<i class="droplet" style="--lag:-'+i*.63+'s"><b></b><b></b><b></b></i>').join('')+'<i class="towel"></i>';
  markers=[...field.querySelectorAll('.droplet')];markers[3].hidden=true;towel=field.querySelector('.towel');ctrl=field;
  const behind=document.createElement('i');behind.className='earFold14';behind.setAttribute('aria-hidden','true');field.append?.(behind);
  box.innerHTML='';
  // Place before the first touch, including in a throttled in-app view.
  place();requestAnimationFrame(place);
  if(typeof ResizeObserver==='function'){
   watchSize=new ResizeObserver(place);watchSize.observe(page)
  }
  window.addEventListener('resize',place);
 }else{
  app.classList.add('preparing');ctrl=box;ctrl.tabIndex=0;ctrl.setAttribute('role','group');
  ctrl.setAttribute('aria-label',rice?'ご飯を両側から中央へ。左右の矢印キーで握り、決定キーでのりを巻く。':'急須を左へ。空白キーでも押して注ぎ、離して止められます。');
  ctrl.setAttribute('aria-describedby','careHint');
  box.innerHTML=rice?
   '<i class="platter"></i><i class="softRice14"></i><img class="rice-mound" alt="" src="art/rice.webp"><div class="haze"><i></i><i></i><i></i></div><i class="push from-left"></i><i class="push from-right"></i><i class="nori-shadow"></i><img alt="" class="strip" src="art/nori.webp"><i class="roll-arrow"></i>':
   '<i class="shyPaw14"></i><div class="bowl"><img alt="" src="art/tea-bowl.webp"><i class="brew"><i></i></i><i class="goal"></i></div><img alt="" class="pot" src="art/tea-pot.webp"><svg class="pour" viewBox="0 0 360 175" preserveAspectRatio="none"><path d="M119 73 C111 78 103 86 102 108"/><path d="M119 73 C111 78 103 86 102 108"/></svg><i class="wave"></i><i class="pour-arrow"></i><i class="puddle"></i><img alt="" class="dampCloth14" src="art/cloth.webp"><i class="newCup14"></i><i class="lastDrop14"></i>';
  if(rice){
   // Scatter actual individual grains on the plate; the triangular cutout
   // belongs only to the two-handed, pressed state. The spiral is repeatable.
   for(let i=0;i<173;i++){
    const grain=document.createElement('i'),near=i>=168,r=Math.sqrt((i+.3)/168);
    const dx=near?[15,-4,2,-14,8][i-168]:22*r*Math.cos(i*2.39996);
    const dy=near?18+i%4*1.4:17.8*r*Math.sin(i*2.39996)+.92*Math.cos(i*.77);
    grain.className='grain';
    grain.setAttribute('aria-hidden','true');grain.setAttribute('data-near',String(+near));
    grain.setAttribute('data-side',String(+(dx>0)));grain.setAttribute('data-turn',String(i*47%168));
    grain.setAttribute('data-band',String(Math.abs(dx)));
    grain.style.left=(37.65+dx)+'%';grain.style.top=(55.5+dy)+'%';
    grain.style.transform='rotate('+(i*47%168)+'deg)';
    box.append?.(grain)
   }
  }
  if(tea){turn(0);fill()}
 }
 ctrl.onblur=()=>{if(owner)clear()};
 ctrl.onkeydown=keyDown;
 ctrl.onkeyup=e=>{if(tea&&owner===e.key){owner=null;e.preventDefault();if(!ended)judge()}};
 ctrl.onpointerdown=start;ctrl.onpointermove=move;ctrl.onpointerup=up;
 ctrl.onpointercancel=ctrl.onlostpointercapture=e=>{if(pointer===e.pointerId)clear()};
 ctrl.oncontextmenu=e=>e.preventDefault();
 if(state.careDone===n.kind)finish(true);
 else if(retained){
  restoring=true;
  if(tea){level=Math.max(0,Math.min(57.999,Number(retained.level)||0));fill();if(level)text('あと少し。もう1度傾けて注ぐ')}
  if(wipe&&Array.isArray(retained.spots))for(const i of retained.spots)if(Number.isInteger(i)&&i>=0&&i<3)erase(i);
  if(rice&&Array.isArray(retained.rice))for(let i=0;i<2;i++)knead(i,Number(retained.rice[i])||0);
  restoring=false;
 }

}
