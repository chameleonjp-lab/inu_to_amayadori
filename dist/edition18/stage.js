'use strict';
const exposed=new Set('sunny sunny-tall d-veranda d-stone d-chain d-fork d-valley d-depot d-bucket18 d-stairs d-hook d-planks d-board d-bolts d-whiteTree d-basin18 storm highland highland-night ascent current wet-paw bank bend eaves breach aCurtain floodwater end6 end9 end13'.split(' '));
const preloads={}, turnFrames=[0,155,290,416,531,670,793,934,1056,1195,1346,1510];
let width=0,height=0,placeArt='',artSerial=0;
let activeSet=null,planKey='';
const turning={busy:false,hush:false,token:0};
function preload(name){
 if(!name||name==='black')return;
 if(!preloads[name]){const img=new Image();img.src='art/'+name+'.webp';preloads[name]=img}
 return preloads[name];
}
function warmNext(){
 if(cur().pages[state.ptr+1])warmLocation({...state,ptr:state.ptr+1});
 else for(const c of choices(cur(),state,prefs.soft))warmLocation({...state,id:c.to,ptr:0});
 if(['turn','outside','orient'].includes(state.id))for(const k of ['turning','vertical','sheet_vertical','motion_vertical'])preload(k);
}
function stageSize(){
 width=app.clientWidth;height=app.clientHeight;
 const home=app.dataset.mode==='home',story=app.dataset.mode==='play';
 if(home&&placeArt!==(width<height?'sunny-tall':'sunny')){setArt(width<height?'sunny-tall':'sunny');return}
 const el=$('world').lastElementChild;
 if(!el)return;
 const a=placeArt;
 const split=story&&width>=height&&height<=600;
 const stageRect=stage.getBoundingClientRect();
 const tall=width<height,top=story?stageRect.top:0,h=story?stageRect.height:height;
 const full=home||a==='vertical'||a==='night'||a==='black'||app.dataset.mode==='end';
 let w0=preloads[a]?.naturalWidth||(['vertical','sunny-tall'].includes(a)?941:a==='night'||a==='sunny'?1672:506);
 let h0=preloads[a]?.naturalHeight||(w0===941?1672:w0===1672?941:506);
 const square=Math.abs(w0/h0-1)<.1;
 const actor=a==='vertical'||a==='night';
 let z=full?Math.max(width/w0,height/h0):Math.max(Math.min(width,h*1.52)/w0,Math.min(h,width*1.25)/h0);
 if(!full&&square)z=Math.min(Math.max(Math.min(width,h*1.10),Math.min(h,width*1.18))/w0,(width*1.18)/w0);
 if(!full&&['d-sesame','d-noodles','d-child','d-grown','d-before','d-after','d-wheel','d-print','tagwood','d-bolts','d-board','d-after','d-redboots','d-cuff'].includes(a))z=Math.min(width/w0,h/h0)*1.012;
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
 if(gesture&&!gesture.locked)positionRing(gesture);
 const name=a.startsWith('sunny')?'cover':a;
 layout={left,top:y,dw,dh,name};
 const animal=el.querySelector('.visitor');
 if(animal)dogMotion.sync(animal,{name:'vertical',left:0,top:0,dw:animal.offsetWidth,dh:animal.offsetHeight});
 else if(activeSet)dogMotion.release();
 else dogMotion.sync(el,{...layout,left:0,top:0});
 let face=el.querySelector('.face');
 if(!activeSet&&faceRects[name]){
  if(!face){faceLayer(el,name);face=el.querySelector('.face')}
  const [xx,yy,d]=faceRects[name];
  Object.assign(face.style,{left:100*xx/w0+'%',top:100*yy/h0+'%',width:d/w0*100+'%',height:d/h0*100+'%'});
 }
 const box=$('turnBox'),side=Math.min(width*1.13,h*1.08);
 Object.assign(box.style,{left:((split?stageRect.width:width)-side)/2+'px',top:top+h*.43-side*.47+'px',width:side+'px',height:side+'px'});
 if(activeSet&&state.id==='turn'){
  const size=dw*.64;
  Object.assign(box.style,{left:left+dw*.19+'px',top:y+dh*.235+'px',width:size+'px',height:size+'px'});
 }
 fitRain();
}
function setArt(a){
 const plan=state&&app.dataset.mode!=='home'?settingFor(state,a):null;
 const currentKey=plan?JSON.stringify(plan):'';
 app.dataset.animate=prefs.dogMotion&&!prefs.soft?'yes':'no';
 if(placeArt===a&&currentKey===planKey){stageSize();return}
 planKey=currentKey;activeSet=plan;
 if(plan)app.dataset.room=plan.base;else delete app.dataset.room;
 if(plan?.focus)app.dataset.held=plan.focus;else delete app.dataset.held;
 stopPerformance();dogMotion.release();
 placeArt=a;const image=preload(plan?.base||a),serial=++artSerial;
 const world=$('world'),el=document.createElement('div');
 el.className='plate';el.dataset.art=a;
 const bg=image?'url("'+image.src+'")':'none';
 world.style.setProperty('--painting',bg);
 if(plan)mountRoom(el,plan);
 world.replaceChildren(el);app.dataset.art=a;
 world.classList.toggle('dark',a==='black');
 if(image&&!image.complete){
  image.addEventListener('load',()=>{if(artSerial===serial)stageSize()},{once:true});
  image.addEventListener('error',()=>{if(artSerial===serial&&a!=='pane')setArt('pane')},{once:true});
 }
 stageSize();
}
function scenePicture(){
 const a=shot(state);
 setArt(a);warmNext();
 const k=keyOf(),x=state,p=x.ptr+1;
 app.classList.toggle('ominous',/^bad/.test(x.id));
 app.classList.toggle('cold',a==='black');
 app.classList.toggle('past',x.id==='flood'||k==='start2'||k==='start3');
 app.classList.toggle('impact',['turn4','door22','bad6.24','bad10.2','bad7.16'].includes(k)&&!prefs.soft);
 const el=$('world').lastElementChild;
 el.classList.toggle('breathe',['quilt','bad11'].includes(x.id)&&!x.done);
 el.classList.toggle('tense',['turn3','door13','threshold11','god1','bad2.10','bad7.17','bad14.20'].includes(k));
 el.classList.toggle('highwater',x.id==='bad5'&&p>8||x.id==='bad6'&&p>=24);
 if(!activeSet&&a==='d-veranda'&&x.id==='outside'&&p===5&&!prefs.soft&&prefs.dogMotion)el.animate([{scale:'1'},{scale:'1.075',offset:.38},{scale:'1.04'}],{duration:1500});
 if(k==='truck13'&&!prefs.soft)effect('wiperArm');
 if(k==='turn4'&&!prefs.soft)effect('doorSlam');
 if(k==='bad7.20'&&!prefs.soft)effect('flying');
 if((k==='machine10'||k==='wet5')&&!prefs.soft)effect('reverseDrop');
 if(k==='photo3')effect('shutterBlink');
 if(k==='leave4'&&!prefs.soft)el.animate([{translate:'0'},{translate:'-3px 2px'},{translate:'1px'}],{duration:520});
 expression();
}
function effect(cls){
 if(prefs.soft)return;
 const e=document.createElement('i');e.className='effect '+cls;
 $('props').append(e);e.onanimationend=()=>e.remove();
}
function positionRing(g){
 const bounds=stage.getBoundingClientRect(),p=$('props');
 const x=g.prop==='dish'?88:g.x,y=g.prop==='dish'?45:g.y;
 const inside=(n,size)=>Math.max(27,Math.min(size-27,n));
 const px=inside(p.offsetLeft+p.offsetWidth*x/100,bounds.width);
 const py=inside(p.offsetTop+p.offsetHeight*y/100,bounds.height);
 const pin=['dish','flip','trace','compare','stone','family','keys','chrome','record'].includes(g.prop);
 const r=$('guideRing');r.style.left=pin?px+'px':x+'%';r.style.top=pin?py+'px':y+'%';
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
 const img=preload('turning'),token=++turning.token;
 if(!img.complete||!img.naturalWidth||prefs.soft||!prefs.dogMotion){reveal();return}
 const canvas=$('turnFilm'),c=canvas.getContext('2d');
 if(!c){reveal();return}
 const w=img.naturalWidth/4,h=img.naturalHeight/3;
 const draw=(i,f)=>{c.globalAlpha=f;c.drawImage(img,i%4*w+1,Math.floor(i/4)*h+1,w-2,h-2,0,0,362,362)};
 let last=performance.now(),elapsed=0,switched=false;
 turning.busy=true;app.classList.add('turning');$('turnBox').hidden=false;
 const step=now=>{
  if(token!==turning.token)return;
  if(!document.hidden&&!sheet.open)elapsed+=Math.min(220,Math.max(0,now-last));
  last=now;
  const i=turnFrames.findLastIndex(t=>t<=elapsed);
  let f=i>=7?0:(elapsed-turnFrames[i])/(turnFrames[i+1]-turnFrames[i]);
  c.clearRect(0,0,362,362);draw(i,1-f);
  if(f){c.globalCompositeOperation='lighter';draw(i+1,f);c.globalCompositeOperation='source-over'}
  c.globalAlpha=1;
  if(i>=7&&!switched){
   switched=true;turning.hush=true;setWarm(false);mixScene();foley.play('breath');
  }
  if(elapsed<1720)turning.cancel=schedulePaint(step);
  else{stopTurn();reveal()}
 };
 turning.cancel=schedulePaint(step);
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
 const outdoors=activeSet?[frontView,porchView].includes(activeSet.base):exposed.has(placeArt);
 atmosphere=outdoors&&ambience()>0?'rain':(/^(d-barley|d-pinches|kettle|d-noodles)$/.test(placeArt)?'steam':'');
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
 const guard=state?.id==='god'&&[16,17,18].includes(state.ptr+1)&&(state.ptr!==15||state.done);
 pen.strokeStyle='#d6efff';
 for(const d of drops){
  const v=(.27+.84*d.z)*dt*(storm?1.47:1);
  d.x-=wind*v;d.y+=v;
  if(d.y>height+34||d.x<0){d.x=Math.random()*(width+height*.14);d.y=-25}
  const x=(d.x-left)/dw,y=(d.y-top)/dh;
  if(placeArt==='vertical'&&(!['turn','door'].includes(state?.id)||x<.1||x>.87||y>.12&&Math.abs(x-.51)<.28))continue;
  if(placeArt==='d-veranda'&&(x<.2||x>.87||y>.29&&Math.abs(x-.5)<.19))continue;
  if(placeArt==='d-chain'&&(x<.37||x>.72))continue;
  if(activeSet?.base===porchView&&state?.id==='god'&&[14,15].includes(state.ptr+1)&&x<.55&&y>.22)continue;
  if(guard&&Math.abs(d.x/width-(state.flags.basinX||.51))<.18&&d.y>height*.15)continue;
  const length=4+d.z*d.z*24;
  pen.lineWidth=.45+.81*d.z;pen.globalAlpha=d.z*(storm?.46:.35);
  pen.beginPath();pen.moveTo(d.x,d.y);pen.lineTo(d.x+length*wind,d.y-length);pen.stroke();
 }
 pen.globalAlpha=1;
 if(placeArt.startsWith('sunny')||placeArt==='d-veranda'||placeArt==='d-bucket18'||placeArt==='d-wetprint'){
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
 const {id,ptr,flags:f,done}=state,p=ptr+1,k=keyOf();
 const div=$('props');div.innerHTML='';$('hand').innerHTML='';
 const add=(cls,value='')=>{const el=document.createElement('div');el.className=cls;el.innerHTML=value;div.append(el);return el};
 if(placeArt==='d-sesame'&&!activeSet){
  const dish=add('dish');dish.style.rotate=(f.plateAngle||0)+'deg';
  if((id==='start'&&[7,17,18].includes(p))||id==='calls'||id==='flight'){
   add('capture','<span>6月19日　金曜日</span><b>'+((p>=17||id==='flight')?'既読':'')+'</b>');
  }
 }
 if(k==='god32')add('clock','9<small>時</small>41<small>分</small>');
 if(id==='start'&&p===3)add('chat','<small>6月12日　金曜日</small>野菜は？');
 if(id==='start'&&p===10)add('chat','<small>母</small>ありがとう村に着いた？');
 if(id==='outside'&&p<=6)add('earLight');
 if(k==='turn1')preload(porchView);
 if((k==='outside8'||k==='door24'||k==='bad1.9')&&!prefs.soft)add('knocking');
 if(k==='turn11')add('tear');
 if(k==='food5'&&!activeSet)add('flashSpot');
 if(id==='noon'&&[4,5].includes(p))zoomTo('42% 53%',2.6);
 if(placeArt==='d-laptop'&&(id!=='computer'||p>=5)){
  add('candidate',((id==='teach'&&(p>=5||done))?'杜':'森'));
 }
 if(placeArt==='tagwood'||placeArt==='end9'){
  const back=id==='tag'&&(p===6||p===5&&done);
  add('tagLabel',back?'どこへ帰りたいか、<br>迷子に聞いてください':'迷子の送り札<br><small>帰るところ</small><br><b>'+((id==='tie'||id==='bad9')?'川端通り28':p===8||p===7&&done?'川':'')+'</b>');
 }
 if((id==='machine'&&p===12||id==='wellCheck'&&p===1||k==='flight1'))add('fabric');
 if((id==='camera'&&p>1)||id==='photo')add('viewfinder','<b></b>');
 if(k==='sleep5'||id==='quilt'||id==='bad11'&&p===1)add('thread');
 if(k==='morning10'||k==='morning11')add('hollow');
 if(k==='story2'||k==='story5'||k==='listen1'||k==='listen7')add('listening');
 if(id==='dig'&&[9,10,11].includes(p))add('stampDate','6月9日　試験記録');
 if(id==='hot'&&p<=7)add('stampDate',p===1||p===2&&!done?'6月9日　点検':'私の写真');
 if(id==='hot'&&p===7)zoomTo('13% 78%',2.1);
 if(id==='letters'&&p>=2&&p<5)add('traceChar',p===4?'杜有村':'杜');
 if(id==='letters'&&p>=5||id==='map')add('handwritten','<ruby>杜有村<rt>とあるむら</rt></ruby>');
 if(placeArt==='chart'&&['address','town'].includes(id))add('mapline','<svg viewBox="0 0 300 300"><path d="M97 278Q163 233 160 182T138 105L87 88 61 59" /></svg>');
 if(id==='god'&&p>=16&&p<20){
  const bowl=add('basin'+(p>=19?' ripple':''));
  bowl.style.left=(f.basinX??.51)*100+'%';if(p===16&&!done)bowl.hidden=true;
 }
 if(placeArt==='d-handset'&&id==='leave'&&p>=7)add('callerId','集会所');
 if(placeArt==='d-board')add('signName','ここまで<br>有湯村');
 if(id==='run'&&p===5)add('noCars','車両通行止め');
 if(id==='calls'&&(p===10||p===11))add('dates','<p>6月12日　 野菜は？</p><p>6月19日　 ご飯は？</p><p>6月20日　 何でもいいから返事して</p><p>6月21日　 お母さん</p>');
 if(id==='vow'&&p===10)add('incoming','<small>着信</small>母');
 if(id==='bad10'&&p>=2&&p<26)add('bubbles','<i></i><i></i><i></i>');
 if(id==='bad2'&&p>=6&&p<=9&&!done)add('mist');
 if(id==='bad4'&&p===17)add('tally','1,001');
 if(id==='bad5'&&p>=5)add('rise').style.height=(p-4)*6+'%';
 if(k==='bad9.5')add('tagFall');
 if(k==='bad2.18')add('reflection');
 if(k==='bad2.18')div.querySelector('.reflection').style.backgroundImage='url(art/aHand.webp)';
 if(id==='bad7'&&[10,11,12,13,14].includes(p))add('distant');
 if(k==='bad8.2'||k==='tell9')add('wetMark');
 if(k==='bad11.6'||k==='bad11.7')add('stretch');
 if(k==='bad12.19')add('mist');
 if(k==='bad13.19')add('fadePrint');
}
function zoomTo(at,scale){
 const el=$('world').lastElementChild;el.style.transformOrigin=at;el.style.transform='scale('+scale+')';
}
