'use strict';
// Gesture, starting point in percent, then the prop or framing affected by the input.
const gestures=Object.create(null);
for(const row of `
start5 spin 80 47 dish
turn9 down 51 40 gap
door24 right 63 59 nail
towel4 up 47 70 towel
tag5 left 61 45 flip
tag7 down 48 36 trace
tie3 up 49 54 cord
rice4 rock 32 55 rice
machine9 clockwise 52 31 chrome
wellCheck2 right 44 49 finger
wellCheck8 two 38 62 fingers
well2 counter 55 31 chrome
teach4 three 53 51 keys
camera5 release 50 45 lens
bed3 left 65 60 cushion
floor3 up 47 64 mat
morning9 down 52 42 quilt
quilt2 hold 52 53 shut
pour5 pour 65 33 tea
story4 left 55 62 bowl
listen6 right 52 46 window
spring8 down 51 37 kneel
work7 right 38 56 paper
dig9 zoom 61 53 record
dig15 release 53 54 echo
mountain10 down 46 39 windowDown
stay4 right 54 51 handset
caller5 right 57 52 slit
recall2 right 44 43 window
letters2 trace 39 41 letter
address7 left 48 51 map
hot2 left 69 51 compare
hot6 zoom 26 68 stone
god16 up 52 68 bowl
liar4 tap 52 58 hit
gift13 up 47 61 heel
phone9 hold 53 56 mute
noon3 down 42 38 torch
run6 left 65 53 behind
run10 up 52 61 pass
lost9 left 67 51 river
calls10 down 47 33 scroll
echo6 down 50 48 fold
bad1.9 right 40 57 gapSide
bad2.3 left 76 51 slide
bad2.9 up 48 70 mist
bad2.14 tap 51 51 hit
bad2.20 hold 43 47 freeze
bad3.9 up 49 62 stoneLift
bad3.13 right 36 53 behind
bad3.20 hold 46 52 darken
bad4.3 down 48 52 paper
bad4.11 left 68 44 peel
bad5.4 rock 30 50 towel
bad5.12 down 51 52 bucket
bad6.3 right 39 42 hook
bad6.11 hold 50 64 darken
bad6.14 up 41 53 unhook
bad6.21 left 65 55 rotatePot
bad7.3 right 35 58 photo
bad7.9 up 61 64 wave
bad7.15 zoom 51 48 family
bad8.2 left 65 66 cloth
bad8.4 up 52 42 mirror
bad8.12 hold 54 55 mute
bad9.1 down 48 40 cord
bad9.13 down 51 45 stair1
bad9.14 down 51 49 stair2
bad9.17 down 51 53 stair3
bad10.1 clockwise 52 32 chrome
bad10.6 up 51 55 light
bad10.14 hold 48 52 finger
bad10.18 three 52 46 glass
bad10.22 release 50 50 release
bad11.1 up 48 60 quilt
bad11.6 down 52 45 push
bad11.12 breathe 50 56 breath
bad11.19 hold 49 50 darken
bad12.6 left 57 59 shoe
bad12.14 right 40 51 gapSide
bad12.19 zoom 60 46 sleeve
bad13.6 right 49 61 drop
bad13.12 tap 49 60 boot
bad14.7 up 45 65 palm
bad14.17 hold 54 47 grasp
`.trim().split('\n')){
 const [key,kind,x,y,prop]=row.split(' ');gestures[key]={kind,x:+x,y:+y,prop}
}
const directions={up:'上になぞる',down:'下になぞる',left:'左になぞる',right:'右になぞる',spin:'皿の縁をなぞる',rock:'左右に往復する',tap:'1回タップ',two:'2回タップ',three:'3回タップ',breathe:'息に合わせて3回タップ',hold:'輪が満ちるまで長押し',release:'押さえてから離す',trace:'指で線をなぞる',zoom:'2本指で広げるか上になぞる',clockwise:'右へ回す',counter:'左へ回す',pour:'注いで、爪の音で離す'};
const actionArt={towel:'cloth',rice:'d-pinches',cord:'end9',handset:'d-handset',bowl:'d-empty',tea:'d-barley',paper:'mPaper',peel:'d-list18',torch:'d-child',slide:'d-sesame',cloth:'bCloth',hook:'d-hook',unhook:'d-hook',mirror:'mirror',family:'d-grown',gap:'d-stone',light:'bLight',behind:'d-planks',pass:'d-bolts',compare:'d-before',sleeve:'d-cuff',drop:'bFoot',finger:'finger',boot:'bFoot',shoe:'d-redboots',palm:'d-touch',grasp:'d-goodbye',heel:'d-wetprint',lens:'aHand',photo:'d-child',freeze:'aHand',river:'chart',trace:'tagwood',map:'chart',bucket:'d-bucket18',rotatePot:'d-pot',window:'d-valve',keys:'d-laptop'};
let gesture=null,operationSerial=0;
function dropGesture(){
 operationSerial++;
 if(gesture){
  gesture.cancel?.();clearTimeout(gesture.timer);
  gesture=null;
 }
 $('guideRing').hidden=true;
 stage.classList.remove('operating');
 stage.style.removeProperty('--progress');
 $('hand').replaceChildren();$('hand').className='';
}
function placeGesture(){
 const spec=gestures[keyOf()];
 if(!spec||state.done)return;
 const g=gesture={...spec,key:keyOf(),p:0,active:null,points:new Map(),steps:0,locked:false,token:operationSerial};
 const ring=$('guideRing');
 ring.hidden=false;ring.style.left=g.x+'%';ring.style.top=g.y+'%';
 ring.dataset.kind=g.kind;stage.classList.add('operating');positionRing(g);
 const hand=$('hand');
 hand.className=g.prop;
 const image=activeSet&&roomActions.has(g.prop)?null:actionArt[g.prop];
 if(image){hand.style.setProperty('--detail','url("art/'+image+'.webp")');preload(image)}
 if(g.prop==='tea')hand.innerHTML='<i class="teaStream"></i>';
 if(g.prop==='fingers')hand.innerHTML='<b></b><b></b><b></b>';
 if(g.prop==='rice')hand.innerHTML='<i class="morsel"></i>';
 if(g.prop==='river')hand.innerHTML='<i></i><i></i>';
 if(['trace','letter','map','mist'].includes(g.prop)){
  hand.innerHTML='<canvas width="640" height="640"></canvas>';
  g.pen=hand.firstChild.getContext('2d');
 }
 if(g.prop==='photo')hand.innerHTML='<i></i>';
 if(g.prop==='keys')hand.innerHTML='<i></i>';
 if(g.prop==='gapSide')hand.innerHTML='<i></i>';
 if(g.prop==='darken'||g.prop==='shut')hand.innerHTML='<i></i>';
 if(g.prop==='nail')hand.innerHTML='<i></i>';
 if(g.prop==='wave')hand.innerHTML='<i></i>';
 if(g.prop==='torch')hand.innerHTML='<i></i>';
 if(g.prop==='towel'&&g.kind==='up')hand.classList.add('fur');
 if(g.prop==='glass'||g.prop==='hit')hand.innerHTML='<i></i>';
 if(g.prop==='chrome')hand.innerHTML='<i></i>';
 if(g.prop==='bowl'&&g.key==='god16')hand.className='basinMove';
 progress(0);
}
function progress(value,x,y){
 const g=gesture;if(!g)return;
 const p=g.p=Math.max(0,Math.min(1,value)),hand=$('hand');
 const image=$('world').lastElementChild,props=$('props');
 stage.style.setProperty('--progress',p);
 $('guideRing').style.setProperty('--sweep',p*360+'deg');
 hand.style.setProperty('--arc',p*180+'deg');
 const el=cls=>props.querySelector('.'+cls);
 const tx=(h=0,v=0,z=1,a=0)=>'translate('+h+'%,'+v+'%) scale('+z+') rotate('+a+'deg)';
 const scale=(n,ax=50,ay=50)=>zoomTo(ax+'% '+ay+'%',1+p*n);
 if(activeSet&&moveRoomItem(g,p,image,props,tx))return;
 switch(g.prop){
 case 'dish':if(el('dish'))el('dish').style.rotate=p*180+'deg';break;
 case 'gap':hand.style.opacity=p;hand.style.clipPath='inset('+(98-p*98)+'% 0 0)';break;
 case 'nail':hand.style.transform=tx(140*p,-24*p);break;
 case 'towel':hand.style.transform=g.kind==='rock'?tx(-18*Math.cos(p*Math.PI*3),0,1,-25*Math.cos(p*Math.PI*3)):tx(Math.sin(p*Math.PI)*7,-135*p,1-.2*p,8*p);break;
 case 'flip':props.style.transform='perspective(850px) rotateY('+p*180+'deg)';image.style.transform=props.style.transform;
 if(el('tagLabel')){el('tagLabel').innerHTML=p>.5?'どこへ帰りたいか、<br>迷子に聞いてください':'迷子の送り札<br><small>帰るところ</small>';el('tagLabel').style.transform=p>.5?'scaleX(-1)':''}break;
 case 'trace':if(el('tagLabel'))el('tagLabel').innerHTML='迷子の送り札<br><small>帰るところ</small><br><b style="opacity:'+p+'">川</b>';break;
 case 'letter':if(el('traceChar'))el('traceChar').style.clipPath='inset(0 '+(100-p*100)+'% 0 0)';break;
 case 'rice':hand.style.transform=tx(-170*Math.cos(p*3*Math.PI),-56*Math.abs(Math.sin(3*Math.PI*p)),1-p*.23,p*315);break;
 case 'cord':hand.style.transform=tx(0,(g.kind==='up'?-1:1)*55*p,1,p*9);break;
 case 'chrome':hand.style.transform='rotate('+(g.kind==='counter'?-30*p:-52+52*p)+'deg)';break;
 case 'fingers':Array.from(hand.children).forEach((e,i)=>e.hidden=p*2<i);break;
 case 'keys':if(el('candidate'))el('candidate').textContent=['森','もり','盛','杜'][Math.round(p*3)];break;
 case 'lens':hand.style.opacity=1-p;break;
 case 'tea':hand.style.clipPath='inset('+(100-p*100)+'% 0 0)';hand.style.opacity=Math.min(1,p*3);break;
 case 'bowl':if(g.key==='god16'){
   if(x!==undefined)g.basinX=Math.min(.77,Math.max(.23,x));hand.style.left=100*(g.basinX||.51)+'%';hand.style.transform=tx(-50,110-150*p,.77+.23*p)
 }else hand.style.transform=tx(-p*80,0);break;
 case 'window':hand.style.clipPath='inset(0 '+(100-p*100)+'% 0 0)';break;
 case 'compare':hand.style.clipPath='inset(0 0 0 '+(100-p*100)+'%)';break;
 case 'torch':hand.style.setProperty('--beam',(25+p*51)+'%');break;
 case 'paper':hand.style.transform=tx(g.kind==='right'?64*p:0,g.kind==='down'?60*p:0,1,7*p);break;
 case 'stone':scale(1.2,16,82);break;
 case 'stoneLift':image.style.transform=tx(0,-p*6,1+p*.14,2*p);break;
 case 'record':scale(.78,62,65);break;
 case 'light':scale(.54,49,25);break;
 case 'handset':hand.style.transform=tx(85*p,17*p,.99-.38*p,24*p);break;
 case 'slit':hand.style.clipPath='inset(0 0 0 '+(88-p*64)+'%)';scale(.48,87,52);break;
 case 'map':if(el('mapline'))el('mapline').style.setProperty('--draw',p);else scale(.26,45,51);break;
 case 'slide':hand.style.transform=tx(100-p*100,0);break;
 case 'mist':if(el('mist'))el('mist').style.opacity=1-p*.87;break;
 case 'river':hand.lastChild.style.transform=tx(100-100*p,0);break;
 case 'scroll':if(el('dates'))el('dates').style.clipPath='inset(0 0 '+((1-p)*76)+'% 0)';break;
 case 'pass':case 'behind':case 'family':case 'sleeve':case 'drop':case 'hook':case 'finger':
 hand.style.opacity=p;hand.style.transform=tx(0,(1-p)*9,1.1-.1*p);break;
 case 'photo':hand.style.transform='perspective(500px) rotateY('+((1-p)*178)+'deg)';break;
 case 'mirror':hand.style.transform='perspective(500px) rotateX('+((1-p)*-89)+'deg)';break;
 case 'quilt':case 'kneel':case 'windowDown':case 'push':case 'gapSide':case 'heel':case 'stair1':case 'stair2':case 'stair3':
  image.style.transform=tx(g.prop==='gapSide'?p*10:0,g.prop==='heel'||g.prop==='quilt'&&g.kind==='up'?-10*p:9*p,1+.25*p);break;
 case 'rotatePot':case 'bucket':image.style.transform=tx(0,0,1+.3*p,p*(g.prop==='bucket'?14:-75));break;
 case 'wave':hand.style.transform=tx(0,100-100*p,1,Math.cos(p*8)*12);break;
 case 'palm':case 'boot':case 'shoe':case 'unhook':case 'cloth':case 'peel':case 'grasp':
  hand.style.transform=tx(g.kind==='left'?-105*p:0,g.kind==='up'?-82*p:g.prop==='boot'?77*p:7*p,1,-8*p);hand.style.opacity=g.prop==='palm'?p:1-p*.76;break;
 case 'breath':case 'freeze':case 'darken':case 'shut':case 'mute':case 'release':case 'fold':case 'echo':
  hand.style.opacity=g.prop==='release'?1-p:p;scale(.15);break;
 case 'mat':case 'cushion':hand.style.transform=tx(g.prop==='mat'?0:-55*p,g.prop==='mat'?38*p:0,1,7*(1-p));break;
 default:scale(.125);
 }
 if(g.pen&&x!=null){
  const c=g.pen;c.strokeStyle=g.prop==='mist'?'#ffffff90':'#fce1a4cf';c.lineWidth=g.prop==='mist'?23:5;c.lineCap='round';
  if(!g.last){c.beginPath();c.moveTo(x*640,y*640)}
  c.lineTo(x*640,y*640);c.stroke();g.last=[x,y]
 }
}
function settle(g,turned=true){
 if(!g||g!==gesture||g.locked||sheet.open||document.hidden||g.key!==keyOf())return;
 g.locked=true;g.cancel?.();
 if(g.kind==='spin')state.flags.plateAngle=turned?180:0;
 if(g.key==='god16')state.flags.basinX=g.basinX||.51;
 if(g.kind==='pour')foley.stream(false);
 if(g.key!=="bad6.21"&&!g.signalled&&g.kind!=='two'&&g.kind!=='three'&&g.kind!=='breathe')perform(getCue()[0]);
 if(['two','three','breathe'].includes(g.kind)&&g.prop!=='keys'&&g.prop!=='glass')perform(getCue()[0]);
 if(g.key==="bad6.21")perform("rock");
 const t0=performance.now(),a=g.p,b=turned?1:0;
 const finish=t=>{
  if(g!==gesture)return;
  const dt=prefs.soft?1:Math.min(1,(t-t0)/Math.max(180,Math.abs(a-b)*575));
  progress(a+(b-a)*dt*dt*(3-2*dt));
  if(dt<1){g.cancel=schedulePaint(finish);return}
  state.done=true;save();$('guideRing').hidden=true;
  stage.classList.remove('operating');
  if(g.prop==='towel')$('hand').classList.add('rest');
  if(g.key==="start5"){effect("shutterBlink");foley.play("shutter")}
  controls();subtitle();stageSize();guard(395);
 };
 if(prefs.soft)finish(t0);else g.cancel=schedulePaint(finish)
}
function tapGesture(){
 const g=gesture;if(!g||g.locked||sheet.open)return;
 if(['two','three','breathe'].includes(g.kind)){
  const n=g.kind==='two'?2:3;
  g.steps++;progress(g.steps/n);
  foley.play(g.prop==='keys'?'snapKey':g.prop==='glass'?'glassNail':g.kind==='breathe'?'breath':'press');
  $('guideRing').animate([{scale:'.83'},{scale:'1.24'},{scale:'1'}],{duration:prefs.soft?0:175});
  if(g.steps<n){$('act').textContent='もう'+(n-g.steps)+'回タップ';return}
 }
 settle(g)
}
function cancelInput(){
 const g=gesture;if(!g||g.locked||g.active===null)return;
 g.cancel?.();g.points.clear();g.active=null;
 if(g.kind==='pour')foley.stream(false);
 if(!['two','three','breathe'].includes(g.kind))progress(0);
}
function setupGestures(){
 const dist=a=>Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
 stage.addEventListener('pointerdown',e=>{
  const g=gesture;if(!g||g.locked||!ready()||e.button>0)return;
  if(g.active!==null&&g.kind!=='zoom')return;
  e.preventDefault();stage.setPointerCapture(e.pointerId);
  const x=e.clientX,y=e.clientY;g.points.set(e.pointerId,{x,y});
  if(g.active!==null){if(g.points.size===2)g.dist=dist([...g.points.values()]);return}
  Object.assign(g,{active:e.pointerId,start:performance.now(),x,y,last:null,previousX:x,previousY:y,length:0,far:0});
  if(prefs.tapMode)return;
  if(['hold','release','pour'].includes(g.kind)){
   if(g.kind==='pour')foley.stream(true);
   const step=t=>{
    if(g!==gesture||g.locked||g.active===null)return;
    progress((t-g.start)/(g.kind==='release'?420:g.kind==='pour'?1340:880));
    if(g.p<1)g.cancel=schedulePaint(step);
    else{
     if(!g.signalled&&g.kind==="pour"){foley.stream(false);perform('teaStop+claw');g.signalled=true}
     $('act').textContent='指を離す';
    }
   };g.cancel=schedulePaint(step)
  }
 },{passive:false});
 stage.addEventListener('pointermove',e=>{
  const g=gesture;
  if(!g||g.locked||!g.points.has(e.pointerId)||prefs.tapMode)return;
  const x=e.clientX,y=e.clientY;
  g.points.set(e.pointerId,{x,y});
  if(g.kind==='zoom'&&g.points.size===2&&g.dist){progress((dist([...g.points.values()])-g.dist)/65);return}
  if(e.pointerId!==g.active)return;
  const r=stage.getBoundingClientRect(),dx=x-g.x,dy=y-g.y;
  g.length+=Math.hypot(x-g.previousX,y-g.previousY);g.previousX=x;g.previousY=y;
  const len=Math.max(44,Math.min(r.height,r.width)*.26);
  g.far=Math.max(g.far,dx);
  let val={spin:g.length/(len*2.3),up:-dy/len,zoom:-dy/len,down:dy/len,left:-dx/len,right:dx/len,trace:g.length/(len*1.05),rock:g.far<len*.6?g.far/(2*len):.5+(g.far-dx)/(len*1.55),clockwise:dx/len,counter:-dx/len}[g.kind];
  if(val!=null)progress(val,(x-r.x)/r.width,(y-r.y)/r.height);
 },{passive:false});
 stage.addEventListener('pointerup',e=>{
  const g=gesture;if(!g||g.locked||!g.points.has(e.pointerId))return;
  g.points.delete(e.pointerId);
  if(e.pointerId!==g.active&&g.kind!=='zoom')return;
  g.active=null;g.points.clear();g.cancel?.();
  if(g.kind==='pour')foley.stream(false);
  if(!ready())return;
  if(prefs.tapMode||['tap','two','three','breathe'].includes(g.kind)){tapGesture();return}
  const need=g.kind==='hold'||g.kind==='pour'?.95:g.kind==='rock'?.85:g.kind==='release'?.65:.51;
  if(g.p>=need)settle(g);
  else{
   progress(0);if(g.pen)g.pen.clearRect(0,0,640,640);
   $('gestureHelp').textContent=directions[g.kind]+'。下のボタンでも操作できます';
  }
 });
 stage.addEventListener('pointercancel',cancelInput);
 stage.addEventListener('lostpointercapture',e=>{if(gesture?.active===e.pointerId)cancelInput()});
}
