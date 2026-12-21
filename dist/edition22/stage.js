'use strict';
const exposed=new Set('rev-brace rev-bridge rev-truck rev-wettruck rev-yard rev-stairs d-bath sunny sunny-tall d-veranda d-stone d-chain d-fork d-valley d-depot d-bucket18 d-stairs d-hook d-planks d-board d-bolts d-whiteTree d-basin18 storm highland highland-night ascent current wet-paw bank bend eaves breach aCurtain floodwater end6 end9 end13'.split(' '));
const preloads={}, turnFrames=[0,155,290,416,531,670,793,934,1056,1195,1346,1510];
let width=0,height=0,placeArt='',artSerial=0;
let activeSet=null,planKey='',layout=null;
const turning={busy:false,hush:false,token:0};
function preload(name){
 if(!name||name==='black')return;
 if(!preloads[name]){
  const img=new Image();
  // Failed speculative requests must be retried on the next visit.
  img.addEventListener('error',()=>{if(preloads[name]===img)delete preloads[name]},{once:true});
  preloads[name]=img;img.src='art/'+name+'.webp';
 }
 return preloads[name];
}
function warmNext(){
 if(cur().pages[state.ptr+1]){
  const upcoming={...state,ptr:state.ptr+1};
  warmLocation(upcoming);
  const extra=cutImages[keyOf(upcoming)];
  if(extra)preload(extra);
 }
 else for(const c of choices(cur(),state,prefs.soft))warmLocation({...state,id:c.to,ptr:0});
 if(['turn','outside','orient'].includes(state.id))for(const k of ['turning','p3-visitor','visitor-step'])preload(k);
}
// Focus points are in the source picture, before cropping. No stretched background.
const fullPlate=new Set(['d-bolts','d-before','d-after','chart','d-police']);
const shotFocus={
 'p3-low':[.48,.63], 'p3-floating':[.54,.58], 'p3-drift':[.5,.50], 'p3-puddle':[.56,.52],
 'p3-cups':[.5,.54], 'p3-listen':[.585,.55], 'p3-clear':[.50,.52],
 'p3-broken':[.446,.46], 'p3-mended':[.44,.46], 'p3-groove':[.477,.58],
 'p3-chin':[.568,.602], 'p3-tabi':[.5,.518], 'p3-crowd':[.534,.48], 'p3-window':[.561,.56], 'p3-pane':[.58,.5], 'p3-ear':[.568,.58], 'p3-shoes':[.54,.605], 'p3-arc':[.52,.55], 'p3-down':[.542,.54], 'p3-ajar':[.51,.5], 'p3-torrent':[.46,.55],
 'p3-ebb':[.51,.64], 'p3-sand':[.51,.64], 'p3-surge':[.59,.63],
 'd-double':[.62,.48], 'd-groove':[.56,.57], 'd-slit':[.53,.64], 'r32-slit':[.53,.64], 'r32-sand':[.5,.57], 'r32-tap':[.5,.47], 'd-chain':[.48,.47],
 'd-handset':[.49,.53], 'd-tin':[.47,.37], 'd-ring':[.53,.62],
 'rev-hair':[.51,.53], 'rev-brace':[.56,.61], 'rev-held':[.52,.46],
 'rev-yard':[.49,.54], 'rev-doorway':[.54,.45], 'd-valve':[.62,.44],
 'd-towelback':[.5,.5], 'rev-cam1':[.5,.44], 'rev-cam2':[.5,.46], 'rev-cam3':[.53,.48],
 'd-child':[.5,.43], 'd-grown':[.5,.42], 'd-whiteTree':[.64,.43],
 'rHill':[.54,.45], 'pane':[.55,.3], 'end10':[.50,.52], 'd-board':[.51,.39], 'night':[.47,.4], 'vertical':[.51,.4]
};
function sceneBounds(art,plan,w,h,ending){
 const asset=plan?.painting||plan?.base||art;
 const src=preloads[asset];
 const view=plan&&(typeof plan.view==='string'?houseViews[plan.view]:plan.view);
 const aspect=plan?1:src?.naturalWidth&&src?.naturalHeight?src.naturalWidth/src.naturalHeight:1;
 const portrait=w<h;
 let [fx,fy]=shotFocus[asset]||[.5,.5];
 if(plan){
  // A held item has its own coordinates, independent of the shelf behind it.
  if(plan.focus){fx=.5;fy=.5}
  else if(plan.painting&&!shotFocus[asset]){
   fx=plan.painting==='p3-depart'?.598:plan.painting==='p3-open'?.565:.5;
   fy=plan.painting==='p3-genkan'?.55:plan.painting==='p3-served'?.568:.555;
  }
  else if(plan.parts.includes('front')){
   fx=plan.parts.includes('aside')?.59:state.id==='turn'&&state.ptr===4?.55:.5;
   if(state.id==='god'&&state.ptr===84)fx=.32;
   fy=plan.base==='house-corridor'?.42:.548;
  }else if(view&&view[0]>1){
   fx=Math.max(.18,Math.min(.82,view[1]/100));
   fy=Math.max(.18,Math.min(.82,view[2]/100));
  }
 }
 // Keep the lower lip visible in the wide two-column presentation.
 if(!portrait&&['p3-empty','p3-half','p3-barley','p3-cups','p3-clear'].includes(asset))fy=.595;
 const fullHeight=ending&&portrait?Math.min(h,Math.max(h*.7,w*1.35)):h;
 const whole=fullPlate.has(asset)&&!plan&&!ending;
 const dh=whole?Math.min(fullHeight,w/aspect):Math.max(fullHeight,w/aspect),dw=dh*aspect;
 const place=(area,image,focus)=>image<=area?(area-image)/2:Math.min(0,Math.max(area-image,area*.5-image*focus));
 return {dw,dh,left:place(w,dw,fx),top:place(fullHeight,dh,fy)};
}
function placeTurn(x,y,side,ears){
 const size=side*.319;
 Object.assign($('turnBox').style,{left:x+side*.322+'px',top:y+side*ears+'px',width:size+'px',height:size+'px'});
}
function stageSize(){
 width=app.clientWidth;height=app.clientHeight;
 const home=app.dataset.mode==='home',story=app.dataset.mode==='play';
 if(home&&placeArt!==(width<height?'sunny-tall':'sunny')){setArt(width<height?'sunny-tall':'sunny');return}
 const el=$('world').lastElementChild;
 if(!el)return;
 const stageRect=stage.getBoundingClientRect();
 if(!home&&!app.classList.contains('warm')){
  const sw=story?stageRect.width:width,sh=story?stageRect.height:height;
  if(sw<=0||sh<=0)return;
  const inTurn=story&&state.id==='turn'&&!state.ptr;
  // The final frames share the visitor's scale and floor line, including landscape.
  const {left,top,dw,dh}=sceneBounds(placeArt,inTurn?{...activeSet,parts:['front']}:activeSet,sw,sh,!story);
  if(inTurn)placeTurn(left,top,dw,.287);
  layout={left,top,dw,dh,name:placeArt,sw,sh};
  const position={width:dw+'px',height:dh+'px',left:left+'px',top:top+'px'};
  Object.assign(el.style,position);
  const props=$('props');
  Object.assign(props.style,position);
  props.style.setProperty('--picture-x',-left+'px');
  props.style.setProperty('--picture-y',-top+'px');
  props.style.setProperty('--picture-w',sw+'px');
  props.style.setProperty('--picture-h',sh+'px');
  fitRain();return;
 }
 // Home, the sunny introduction and the pre-reveal animation keep the original projection.
 const a=placeArt;
 const split=story&&width>=height&&height<=600;
 const top=story?stageRect.top:0,h=story?stageRect.height:height;
 const full=home||a==='vertical'||a==='night'||a==='black'||app.dataset.mode==='end';
 let w0=preloads[a]?.naturalWidth||(['vertical','sunny-tall'].includes(a)?941:a==='night'||a==='sunny'?1672:506);
 let h0=preloads[a]?.naturalHeight||(w0===941?1672:w0===1672?941:506);
 const square=Math.abs(w0/h0-1)<.1;
 const actor=a==='vertical'||a==='night';
 let z=full?Math.max(width/w0,height/h0):Math.max(Math.min(width,h*1.52)/w0,Math.min(h,width*1.25)/h0);
 if(!full&&square)z=Math.min(Math.max(Math.min(width,h*1.10),Math.min(h,width*1.18))/w0,(width*1.18)/w0);
 if(!full&&['d-sesame','d-noodles','d-child','d-grown','d-before','d-after','d-wheel','d-print','tagwood','d-bolts','d-board','d-after','d-redboots','d-cuff'].includes(a))z=Math.min(width/w0,h/h0)*1.012;
 if(a.startsWith('rev-'))z=Math.min(split?stageRect.width:width,h*1.08)/Math.max(w0,h0);
 if(actor){
  if(a==='vertical'){z=Math.max(Math.min(width,h*.98)/w0,Math.min(height,h*1.51)/h0);if(story&&!['turn','door','wet'].includes(state.id))z*=1.22;}
  else z=Math.max(Math.min(width,h*1.66)/w0,h/h0);
 }
 if(activeSet){
  w0=h0=1;
  z=story?Math.min(split?stageRect.width:width,h*1.08):Math.max(width,height);
 }
 const dw=w0*z,dh=h0*z;
 let left=((split?stageRect.width:width)-dw)*.5,y=full?(height-dh)*.42:top+(h-dh)*.49;
 if(a==='night')y=top+(h-dh)*.29;
 if(activeSet)y=top+(h-dh)*.49;
 else if(a==='vertical')y=top+h*.37-dh*.257;
 if(a==='sunny-tall')y=(height-dh)*.50;
 if(a==='sunny')left=(width-dw)*.62;
 Object.assign(el.style,{width:dw+'px',height:dh+'px',left:left+'px',top:y+'px'});
 Object.assign($('props').style,{width:dw+'px',height:dh+'px',left:(left-stageRect.left)+'px',top:(y-top)+'px'});
 const name=a.startsWith('sunny')?'cover':a;
 layout={left,top:y,dw,dh,name};
 if(home)dogMotion.sync(el,{...layout,left:0,top:0});
 else dogMotion.release();
 const box=$('turnBox'),side=Math.min(width*1.13,h*1.08);
 Object.assign(box.style,{left:((split?stageRect.width:width)-side)/2+'px',top:top+h*.43-side*.47+'px',width:side+'px',height:side+'px'});
 if(activeSet&&state.id==='turn')placeTurn(left,y,dw,.318);
 fitRain();
}
function setArt(a){
 const plan=state&&app.dataset.mode!=='home'?settingFor(state,a):null;
 const currentKey=plan?JSON.stringify(plan):'';
 syncBreath();
 if(placeArt===a&&currentKey===planKey){stageSize();return}
 planKey=currentKey;activeSet=plan;
 if(plan)app.dataset.room=plan.base;else delete app.dataset.room;
 if(plan?.focus)app.dataset.held=plan.focus;else delete app.dataset.held;
 dogMotion.release();
 placeArt=a;const image=preload(plan?.painting||plan?.base||a),serial=++artSerial;
 const world=$('world'),el=document.createElement('div');
 el.className='plate';el.dataset.art=a;
 const bg=image?'url("'+image.src+'")':'none';
 world.style.setProperty('--painting',bg);
 if(plan)mountRoom(el,plan);
 world.replaceChildren(el);app.dataset.art=a;quietBlink();
 world.classList.toggle('dark',a==='black');
 // Keep the current room and text intact if the base image fails.
 // The neutral backup cannot show the dog's face or a later story event.
 const backup=()=>{
  if(artSerial!==serial)return;
  const bg='linear-gradient(#08111a55,#130e0fb0),url("art/house-entrance.webp")';
  const room=el.querySelector('.roomFrame');
  if(room){delete room.dataset.paint;quietBlink();room.style.backgroundImage=bg;}
  else world.style.setProperty('--painting',bg);
 };
 if(image?.complete&&!image.naturalWidth)backup();
 if(image&&!image.complete){
  image.addEventListener('load',()=>{if(artSerial===serial)stageSize()},{once:true});
  image.addEventListener('error',backup,{once:true});
 }
 stageSize();
}
function scenePicture(){
 const a=shot(state);
 setArt(a);warmNext();
 const k=keyOf(),x=state,p=x.ptr+1;
 app.classList.toggle('ominous',/^bad/.test(x.id));
 app.classList.toggle('cold',a==='black');
 app.classList.toggle('past',x.id==='flood'||k==='start6'||k==='start7'||x.id==='tag'&&p>=3&&p<=11);
 app.classList.toggle('impact',['door1','door27','lock22','bad6.23','bad10.2','bad7.16'].includes(k)&&!prefs.soft);
 const el=$('world').lastElementChild;

 el.classList.toggle('highwater',x.id==='bad5'&&p>=14||x.id==='bad6'&&p>=24);
 if(k==='leave5'&&!prefs.soft)el.animate([{translate:'0'},{translate:'-3px 2px'},{translate:'1px'}],{duration:520});
 syncBreath();
}
function effect(cls){
 if(prefs.soft)return;
 const e=document.createElement('i');e.className='effect '+cls;
 $('props').append(e);e.onanimationend=()=>e.remove();
}
// Some embedded browsers run requestAnimationFrame well below the refresh rate.
// Use the first clock to fire, and discard the other one on every frame.
function schedulePaint(cb){
 let raf,timer,fired=false;
 const run=()=>{if(fired)return;fired=true;cancelAnimationFrame(raf);clearTimeout(timer);cb(performance.now())};
 raf=requestAnimationFrame(run);timer=setTimeout(run,48);
 return ()=>{fired=true;cancelAnimationFrame(raf);clearTimeout(timer)}
}
function stopTurn(){
 turning.cancel?.();turning.cancel=null;
 turning.token++;turning.busy=turning.hush=false;$('turnBox').hidden=true;app.classList.remove('turning');
}
function turnAround(){
 if(turning.busy||sheet.open||document.hidden||state?.id!=='turn'||state.ptr!==0)return;
 // Hold the back-facing cut until the player advances. Keep line 1 on
 // screen during the turn. Show the man's eyes in the text after the film.
 const img=preload('turning'),token=++turning.token;
 if(!img.complete||!img.naturalWidth||prefs.soft||!prefs.dogMotion){reveal();return}
 const canvas=$('turnFilm'),c=canvas.getContext('2d');
 if(!c){reveal();return}
 const w=img.naturalWidth/4,h=img.naturalHeight/3;
 const draw=i=>{c.globalAlpha=1;c.drawImage(img,i%4*w+1,Math.floor(i/4)*h+1,w-2,h-2,0,0,362,362)};
 let last=performance.now(),elapsed=0,switched=false;
 turning.busy=true;app.classList.add('turning');$('turnBox').hidden=false;
 const step=now=>{
  if(token!==turning.token)return;
  if(!document.hidden&&!sheet.open)elapsed+=Math.min(220,Math.max(0,now-last));
  last=now;
  const i=turnFrames.findLastIndex(t=>t<=elapsed);
  // Never expose a fraction of frame 7 while the introduction is still warm.
  c.clearRect(0,0,362,362);draw(i);
  c.globalAlpha=1;
  if(i>=7&&!switched){
   switched=true;turning.hush=true;setWarm(false);mixScene();foley.play('inhale');
  }
  if(elapsed<1720)turning.cancel=schedulePaint(step);
  else{stopTurn();reveal()}
 };
 step(last);
}
const rainCanvas=document.getElementById('rain'),pen=rainCanvas.getContext('2d');
let drops=[],frame=0,stamp=0,atmosphere='';
function fitRain(){
 cancelAnimationFrame(frame);
 const scale=Math.min(1.5,devicePixelRatio||1);
 if(rainCanvas.width!==Math.round(width*scale)||rainCanvas.height!==Math.round(height*scale)){
  rainCanvas.width=Math.round(width*scale);rainCanvas.height=Math.round(height*scale);
  pen.setTransform(scale,0,0,scale,0,0);
  drops=Array.from({length:Math.min(560,Math.ceil(width*height/1480))},()=>({x:Math.random()*(width+height*.14),y:Math.random()*height,z:.12+Math.random()*.88}));
 }
 pen.clearRect(0,0,width,height);
 if(document.hidden||prefs.soft||app.dataset.mode==='end')return;
 const outdoors=activeSet?[frontView,porchView,'p3-torrent','p3-pail','p3-puddle','p3-drift','house-downhill-still','rev-bridge','rev-truck','rev-wettruck','rev-stairs'].includes(activeSet.base):exposed.has(placeArt);
 atmosphere=outdoors&&fallingRain(state)?'rain':(/^(d-barley|d-pinches|kettle|d-noodles)$/.test(placeArt)?'steam':'');
 if(atmosphere){stamp=performance.now();frame=requestAnimationFrame(weather)}
}
function weather(t){
 frame=requestAnimationFrame(weather);
 if(t-stamp<35||sheet.open)return;
 const dt=Math.min(70,t-stamp);stamp=t;
 pen.clearRect(0,0,width,height);
 const {dw,dh,left,top}=layout;
 if(atmosphere==='steam'){
  for(let i=0;i<4;i++){
   const a=(t*.00032+i*.25)%1;
   pen.beginPath();pen.strokeStyle='rgba(248,245,225,'+(.09*Math.sin(Math.PI*a))+')';pen.lineWidth=3+a*8;
   const x=left+dw*((placeArt==='kettle'?.51:.44)+.04*i), y=top+dh*((placeArt==='kettle'?.40:.57)-a*.29);
   pen.moveTo(x,y);pen.bezierCurveTo(x+16,y-20,x-17+Math.cos(t/1000)*10,y-29,x+7,y-dh*.15);pen.stroke();
  }
  return;
 }
 const storm=state&&app.dataset.mode==='play'&&cur().day>1,wind=.08+.04*Math.sin(t/1300);
 const bucketDry=state?.id==='god'&&state.ptr>=47&&state.ptr<53;
 const guard=state?.id==='god'&&state.ptr>=53&&state.ptr<58&&!basinInMotion();
 const basinX=state?.flags?.basinX??.51;
 pen.strokeStyle='#d6efff';
 for(const d of drops){
  const v=(.27+.84*d.z)*dt*(storm?1.47:1);
  d.x-=wind*v;d.y+=v;
  if(d.y>height+34||d.x<0){d.x=Math.random()*(width+height*.14);d.y=-25}
  const x=(d.x-left)/dw,y=(d.y-top)/dh;
  if(layout.sh&&(x<0||x>1||y<0||y>1||d.x>layout.sw||d.y>layout.sh))continue;
  if(placeArt==='vertical'&&(!['turn','door'].includes(state?.id)||x<.1||x>.87||y>.12&&Math.abs(x-.51)<.28))continue;
  if(placeArt==='d-veranda'&&(x<.2||x>.87||y>.29&&Math.abs(x-.5)<.19))continue;
  if(placeArt==='d-chain'&&(x<.37||x>.72))continue;
  if(bucketDry&&x<.55&&y>.22)continue;
  if(state?.id==='god'&&state.ptr>=53&&state.ptr<58&&x<.31&&y>.22)continue;
  if(guard&&Math.abs(d.x/layout.sw-basinX)<.15&&y>.15)continue;
  const length=4+d.z*d.z*24;
  pen.lineWidth=.45+.81*d.z;pen.globalAlpha=d.z*(storm?.46:.35);
  pen.beginPath();pen.moveTo(d.x,d.y);pen.lineTo(d.x+length*wind,d.y-length);pen.stroke();
 }
 pen.globalAlpha=1;
 if(placeArt.startsWith('sunny')||placeArt==='d-veranda'||placeArt==='d-bucket18'&&!bucketDry||placeArt==='d-wetprint'){
  for(let i=0;i<12;i++){
   const n=(t+311*i)%1070/1070;
   const x=((i*.618+Math.floor((t+i*311)/1070)*.36)%1)*width;
   const y=top+dh*(.73+(i*.137%1)*.25);
   pen.lineWidth=1;pen.strokeStyle='rgba(255,245,218,'+(.43*(1-n))+')';
   pen.beginPath();pen.ellipse(x,y,2+n*14,.4+n*3,0,0,Math.PI*2);pen.stroke()
  }
 }
}
function cueProps(){
 const {id,ptr,flags:f}=state,p=ptr+1,k=keyOf();
 const div=$('props');div.style.transformOrigin='';div.innerHTML='';
 const add=(cls,value='')=>{const el=document.createElement('div');el.className=cls;el.innerHTML=value;div.append(el);return el};
 if(placeArt==='d-sesame'&&!activeSet){
  const dish=add('dish');dish.style.rotate=(f.plateAngle||0)+'deg';
  if(id==='start'&&p===9||id==='calls'){
   add('capture','<span>6月19日　金曜日</span><b>既読</b>');
  }
 }
 if(k==='god84')add('clock','9<small>時</small>41<small>分</small>');
 if(id==='outside'&&p===3)add('earLight');
 if(k==='turn1')preload(porchView);
 if(id==='god'&&p>=51&&p<=59)preload('p3-basin');
 if(['start10','outside9'].includes(k)&&!prefs.soft)add('knocking');

 if(k==='food12')add('flashSpot');
 if(id==='noon'&&p===5)zoomTo('42% 53%',1.14);
 if(placeArt==='d-laptop'||placeArt==='rev-pc')add('candidate',id==='teach'&&p>=6?'杜':'森');
 if(placeArt==='tagwood'||placeArt==='end9'){
  const back=id==='tag'&&p===13;
  const address=id==='tie'||id==='bad9'||id==='tag'&&p>=19;
  add('tagLabel',back?'どこへ帰りたいか、<br>迷子に聞いてください':'迷子の送り札<br><small>帰るところ</small><br><b>'+(address?'川端通り28':'')+'</b>');
 }
 if(k==='wellCheck1'||k==='flight1'||k==='bad10.13')add('fabric');
 if(id==='dig'&&p>=21&&p<=23||id==='hot'&&['d-before','d-after'].includes(placeArt)){
  add('stampDate',placeArt==='d-after'&&k!=='hot3'?'6月9日　試験中止後の点検':'去年の秋　私の写真');
 }
 if(id==='letters'&&p>=3&&p<6)add('traceChar','杜');
 if(k==='letters7')add('traceChar handwritten','杜有村');
 if((id==='letters'&&p>=8||id==='map')&&placeArt==='chart')add('handwritten','<ruby>杜有村<rt>とあるむら</rt></ruby>');
 if(placeArt==='d-handset'&&id==='leave'&&p>=7&&p<13)add('sceneCaption','集会所');
 if(placeArt==='d-board'&&(id!=='run'||p>=23))add('signName','ここまで<br>有湯村');
 if(k==='vow21')add('sceneCaption','着信　お母さん');
 if(k==='list13')add('tally','1,001');
 // Insert transient effects after replacing the props of the preceding line.
 if(k==='photo5'||k==='door1')effect('shutterBlink');
 for(const pass of scenePasses)pass.props?.(state,add);
}
function zoomTo(at,scale){
 const el=$('world').lastElementChild;
 const room=Number(el.querySelector('.roomFrame')?.dataset.zoom||1);
 const limited=Math.max(1,Math.min(scale,maxCameraZoom/room));
 el.style.transformOrigin=at;el.style.transform='scale('+limited+')';
}
