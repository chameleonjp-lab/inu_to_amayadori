'use strict';
// Scene-local cuts and cues. Page numbers here are zero based. After a rewind,
// only this run's flags can select an image; no cached visual state is reused.
const shots=(()=>{
 const repeated=(n,art)=>Array(n).fill(art);
 const pages={
  start:{5:'summit',6:'summit',7:'mRoom',8:'mPlate',9:'mRoom',10:'mRoom',11:'mRoom'},
  turn:{1:'wet-paw'},door:{7:'wet-paw'},wet:{1:'wet-paw',4:'wet-paw'},
  lock:repeated(3,'ears-glass'),
  dry:{4:'pot-tag'},wait:{1:'rPaws',3:'rPaws'},
  peg:['pot-tag'],tag:['pot-tag','tagwood'],tie:['tagwood'],
  food:['table-leg','table-leg',null,'tabletop',null,null,'slipper','slipper'],
  machine:{4:'faucet',5:'faucet',6:'pane',8:'faucet',9:'faucet',10:'faucet'},
  wellCheck:['faucet','finger','finger','finger','faucet','finger','finger','finger','faucet'],
  well:['finger','faucet'],flight:{2:'mHands',3:'mHands',4:'mHands',5:'mHands'},
  alone:{1:'rRice',3:'rRice',4:'rRice'},close:['lid-down','lid-down'],bed:{1:'cushions'},floor:['bare-mat'],
  sleep:{1:'quilt-morning',2:'quilt-morning',3:'bed-phone',4:'bed-phone',5:'bed-phone'},
  morning:['pane','pane','pane','pane','pane','quilt-morning'],
  quilt:repeated(5,'quilt-morning'),wake:repeated(3,'quilt-morning'),
  kitchen:['kettle'],tea:{1:'kettle',2:'kettle'},thirst:{2:'mDish'},
  flood:['bend',...repeated(6,'aRidge'),'storm'],
  spring:['mCold','mCold','mCold','mCold','mCold','mCold','tabletop','mCold'],
  kind:{3:'cKnee'},past:{6:'cKnee',7:'cKnee',8:'cKnee',9:'cKnee'},
  work:[null,'table-leg','table-leg','mPaper','mPaper','bend','bend','bend','bend','mPaper','bend','mPaper','table-leg','mPaper','mPaper',null,'mRoom','mPaper'],
  dig:[...repeated(2,'mRoom'),'mPaper','mPaper',...repeated(3,'mRoom'),...repeated(5,null),...repeated(6,'pipe-window'),null,null,null,null,null,'mPaper'],
  mountain:['pipe-window','ascent','highland-night','highland-night','fissure','fissure','boot-tip','fissure'],
  stay:{0:'mPaper',1:'pane',2:'pane',6:'rBucket',7:'rBucket',8:'hall'},
  porch:['pane'],caller:repeated(7,'umbrella'),shut:['umbrella','umbrella'],welcome:['umbrella','guest-shoes'],
  nod:{1:'pane'},word:{1:'pane'},letters:repeated(8,'pane'),
  bye:{0:'portrait',3:'wet-paw',11:'pane',12:'pane',13:'pane',14:'pipe-window',15:'table-leg',17:'kettle'},
  recall:{1:'table-leg',4:'rGaze'},map:{0:'pane',1:'pane'},address:{1:'chart',2:'bend',3:'bend',5:'chart',6:'mPaper'},
  hot:['summit','summit','summit','summit','summit','summit','summit',...repeated(8,'spring-now'),'mPaper'],
  gift:{5:'eaves',12:'bend',13:'bend'},promise:{1:'eaves',9:'mDoor',10:'portrait'},
  liar:{3:'eaves'},liar2:['eaves','ruins'],list:['bend','bend','hall','hall'],
  leave:{1:'wallet',2:'wallet',3:'eaves',4:'eaves'},noon:['wallet','family','family'],bell:['bend','bMark','bank'],
  broadcast:['bend','end6','end6'],run:['wallet','eaves','bend','chart','bridge','bMark','bMark','bMark','pickup'],
  truck:['pickup','pickup',null,null,null,'clear-road','clear-road'],
  town:[...repeated(4,'paper'),...repeated(3,'station'),'paper','station','station','paper','train'],
  homeAgain:[...repeated(7,'parents'),...repeated(3,'pillow'),'rEmpty','rEmpty',...repeated(7,null),...repeated(3,'mMother')],
  remember:['bed-phone','bed-phone'],another:repeated(9,'flat'),keep:repeated(4,'flat'),
  confide:repeated(3,'flat')
 };
 function base({id,ptr}){
  if(id==='work'||id==='bye'&&ptr>=5||id==='memory'||id==='forgot')return 'inside';
  if(id==='map')return 'hero';
  if(id==='town')return 'black';
  return scenes[id].art;
 }
 const alternatives=['rRice','rGaze','rCut','rPaws','rBucket','rTable','rSleeve','mPillow','tea-bowl','tea-pot','tabletop','rice','nori','vertical','turning','mDish','mLeaf','aBucket','cushions','bare-mat','bed-phone','phone-touch','lid-down','kettle','highland','bCloth','clear-road','mMother','sun-lap','bMark','bFoot','bRoad','bWood','bLight'];
 const assets=[...new Set([...Object.values(pages).flatMap(Object.values),...alternatives,...Object.values(scenes).flatMap(s=>s.shots13||[])].filter(Boolean))];
 function view({id,ptr,flags:f={}}){
  if(id==='bye'&&ptr===6&&!f.rice)return 'rRice';
  if(id==='resident'&&ptr===3){
   const line=scenes.resident.pages[ptr],words=typeof line==='function'?line({flags:f}):line;
   if(/麦茶|水皿/.test(words))return 'mDish';
   if(/ご飯|茶碗/.test(words))return 'rRice';
   if(/新聞紙/.test(words))return 'rPaws'
  }
  if(!f.pc&&(id==='camera'||id==='photo'))return 'lid-down';
  const mapped=scenes[id]?.shots13;
  if(mapped && Object.hasOwn(mapped,ptr))return mapped[ptr]||null;
  if(id==='awake'||id==='asleep')return ptr===4?'phone-touch':'bed-phone';
  if(id==='sleep'&&!ptr)return f.bed?'cushions':'bare-mat';
  if(id==='work'&&ptr===18)return f.tea?'kettle':'mPaper';
  if(id==='mom'&&ptr>=5&&ptr<=10||id==='truck'&&ptr===5)return 'mLeaf';
  if(id==='bye'&&ptr===7&&!f.tea)return 'mDish';
  if(id==='same'&&ptr===2)return 'rBucket';
  if(['lost','mom','calls'].includes(id))return 'clear-road';
  if(id==='tell')return 'clear-road';
  return pages[id]?.[ptr]||null;
 }
 function report({id,ptr}){return id==='dig'&&ptr>=7&&ptr<=11}
 function dry({id,ptr}){
  return id==='mountain'&&ptr>=2||id==='start'&&ptr<7||id==='hot'||id==='flight'&&ptr>1&&ptr<6||
     id==='truck'&&ptr>=5||['lost','mom','calls','tell','town','homeAgain','years','echo','vow','another','keep','confide'].includes(id)
 }
 function hush(s){
  if(!s)return false;
  const {id,ptr}=s;
  return ['turn','letters','years','vow','echo'].includes(id)||id==='listen'&&ptr===2||
    id==='stay'&&ptr===7||id==='quilt'&&ptr===1||id==='god'&&ptr===5
 }
 function warm(run){
  const {id,ptr,flags}=run;
  function inside(s){
   const art=view(s);
   if(art)preload(art);
   if(report(s))preload('highland')
  }
  inside(run);
  const next=scenes[id].next;
  if(ptr+1<scenes[id].pages.length)inside({id,ptr:ptr+1,flags});
  else for(const target of typeof next==='string'?[next]:Array.isArray(next)?next.map(o=>o.to):[])
    if(scenes[target])inside({id:target,ptr:0,flags});
 }
 // Page-owned effects. game.mode clears beatTimers when the page changes.
 const cues={
  start:{7:'cloth',11:'scratch'},outside:{2:'scratch'},turn:{1:'wood'},door:{3:'rub',7:'drip'},
  wet:{1:'paw',4:'drip'},dry:{0:'paw',3:'wipe',4:'rattle'},wait:{1:'paper'},
  peg:['wood'],food:{0:'paw',1:'paper',5:'blow',6:'spill',7:'wipe',8:'cup'},
  rice:{1:'cloth'},ate:{0:'wrap',3:'lastGrain'},alone:{0:'ceramic',1:'ceramic',4:'rub'},
  machine:{4:'handle',5:'pump',6:'pump',8:'handle',9:'swirl'},wellCheck:{1:'drip',5:'rub'},
  well:{0:'drip',1:'swirl'},flight:{0:'wipe',2:'paper',4:'scrape'},
  computer:{0:'paw',1:'tick'},teach:['switch','tick'],close:['wood'],camera:{1:'switch'},
  bed:{1:'cloth'},floor:['cloth'],sleep:{1:'cloth',3:'press',4:'switch',5:'breath'},
  awake:{2:'answerAwake',3:'wire'},asleep:{2:'answerAsleep',3:'wire'},
  morning:{1:'cloth',3:'blow',5:'breath'},quilt:{0:'breath',1:'cloth',3:'rub'},
  kitchen:['boil'],tea:{1:'cup',2:'blow'},drink:['drip'],thirst:{1:'wipe',2:'cup'},
  flood:{0:'thunder',4:'cloth',6:'earth',7:'flood'},same:{2:'bucket'},doubt:{2:'wipe'},
  listen:{1:'blow',2:'switch'},spring:{1:'drip',5:'metal',6:'rub'},
  kind:{3:'cloth'},work:{0:'cup',1:'rattle',3:'paper',4:'rub',12:'paper',13:'tick'},
  dig:{0:'foot',2:'switch',5:'cloth',7:'switch',11:'metal',12:'metal',13:'scrape',14:'metal',16:'whisper',17:'scrape',18:'paw',22:'under',23:'paper'},
  mountain:{0:'thunder',1:'wipe',2:'gravel',4:'metal',6:'scrape'},
  stay:{0:'ringback',2:'press',6:'bucket',7:'bucketWait',8:'earth'},
  porch:{0:'scratch',1:'cloth'},caller:{2:'handle',5:'whisper',6:'cough'},welcome:{1:'wood'},shut:{1:'foot'},
  phone:{2:'ringback',7:'switch',8:'under'},broadcast:{1:'cough',2:'radio'},
  noon:{1:'scrape',4:'metal',5:'tick',9:'shutter'},bell:{1:'foot',2:'flood'},tell:{7:'bucket',9:'press'},
  another:{1:'cloth'},confide:{1:'scratch'},vow:['breath']
 };
 Object.assign(cues,{
  bye:{0:'paw',3:'blow',5:'rub',7:'cup',10:'drip',11:'wood',15:'paw',17:'rattle'},
  name:{0:'paw',3:'under',4:'cup'},recall:{0:'twoRooms',1:'paper',2:'whisper',3:'breath'},
  nod:{1:'blow'},word:{1:'breath'},letters:{2:'under'},address:{0:'whisper',1:'paper',5:'paper'},
  hot:{6:'under',7:'earth',8:'drip',11:'breath'},threshold:['paw'],god:{5:'under',13:'breath',14:'wipe'},
  believe:{2:'paw'},resident:{2:'paw',10:'blow',11:'foot'},gift:{3:'cloth',5:'wood'},
  list:['flood'],promise:{1:'scrape',8:'blow'},leave:{0:'tick',1:'paper',3:'wood'},
  run:{0:'cloth',1:'scrape',2:'wood',4:'foot',5:'foot',8:'press'},truck:{2:'cloth',3:'cloth',4:'wiper'},
  lost:{3:'switch',10:'pencil',13:'press'},calls:{0:'press',3:'wire'},mom:{5:'rub',9:'wire',17:'switch'},
  town:{0:'pencil',3:'paper',7:'paper',11:'metal'},homeAgain:{0:'foot',1:'cloth',7:'cloth',12:'cup',17:'shutter'},
  years:{3:'scratch'},echo:{2:'whisper'}
 });
 const clocks={
  leave:repeated(5,'11:05'),run:{5:'11:58'},truck:{4:'12:00'},
  noon:{0:'11:05',5:'11:13'},bell:['11:13','11:59','11:59'],broadcast:{1:'11:25',2:'11:25'}
 };
 function sounds(id,p){
  const name=id==='kitchen'&&state.flags.quiltLeft?'sinkQuilt':cues[id]?.[p];
  if(name)foley.play(name);
  const after=(delay,cue)=>beatTimers.push(setTimeout(()=>foley.play(cue),delay));
  if(id==='dig'&&[11,12,14].includes(p)||id==='mountain'&&p===4)after(355,'metal');
  if(id==='dig'&&[13,17].includes(p))after(303,'wood');
  if(id==='work'&&p===13)after(330,'cup');
  if(id==='machine'&&p===6)after(745,'pump');
  if(id==='mom'&&p===7){
   if(state.flags.awake)foley.play('answerAwake');
   else if(state.flags.asleep)foley.play('answerAsleep')
  }
 }
 const screenReaderFallback={
  'rTable':'犬の前の卓は空で、片側の塗りが剥がれている。',
  'rPaws':'犬が新聞紙の上だけに足を置き、私を待っている。',
  'rCut':'左袖に白線が2本。右の人さし指には小さな切り傷がある。',
  'rSleeve':'母が袖を握り、玄関で私の靴をそろえている。',
  'rGaze':'机の陰に、擦り切れた膝とこちらをのぞく目が見える。',
  'rRice':'鼻が茶碗の縁につかえて、底まで届かない。',
  'ears-glass':'戸にかけた金具。その上に黒い耳が2つ。',
  'wet-paw':'濡れた黒い前足が上がる。足先から水滴が落ちる。',
  'bed-phone':'青暗い畳の上に、伏せたスマホがある。',
  'highland':'工事の写真。机の向こうに、運び込まれた管がある。',
  'bend':'坂から石垣を右に曲がった先に、まだ橋が架かっている。',
  'slipper':'右足のスリッパに、細く枝分かれした染みがある。',
  'quilt-morning':'布団の花の刺繍にほつれがあり、布がかすかに膨らんでいる。',
  'pipe-window':'窓のすぐ外に、新しい太い管と、青く丸いハンドルがある。',
  'mPlate':'きゅうりを盛った皿と箸。割れ目にごまがついている。',
  'mRoom':'雨の続く夕方。軒下の洗濯物は乾いていない。',
  'fissure':'懐中電灯の明かりが、岩と岩の隙間を照らす。',
  'boot-tip':'隙間から、長靴の先だけが見えている。',
  'phone-touch':'伏せたスマホの背に、犬の鼻が触れている。',
  'spring-now':'立ちこめた湯気の向こうに、岩の奥が見える。',
  'mLeaf':'ワイパーに葉が1枚残っている。',
  'mDish':'卓に空の皿がある。',
  'mHands':'箱の底を、もう1人の手が支える。'
 };
 // Position the props in the same coordinate system as the fixed illustration.
 // Everything is owned by this page. A repeated entry uses the original flags.
 function stage14(id,p,f,photo,elem){
  const drawing=stage.querySelector('.trace')||stage;
  const add=(cls,text='',parent=drawing)=>{
   const node=elem(parent,cls);
   if(text)node.textContent=text;
   return node;
  };
  const scene=$('world').lastElementChild;
  scene?.querySelector('.insidePatch')?.remove();
  const mark=id+'/'+p;
  if(!photo&&scene&&layout?.name==='inside'){
   const field=add('insidePatch','',scene);
   Object.assign(field.style,{left:layout.left+'px',top:layout.top+'px',width:layout.dw+'px',height:layout.dh+'px'});
   add('bareTable14','',field);
   const eating=['food','rice','ate','alone'].includes(id);
   // This is a plain towel, never a change in fur colour.
   if(!f.towel||cur().day!==1){
    add('sideFur14 left14','',field);add('sideFur14 right14','',field);
   }
   if(!f.pc||eating||id==='machine')add('lidPatch14','',field);
   if(id==='food'||id==='alone'||id==='rice'){
    add('bowl14','',field);add('bowl14 other14','',field);
   }
   if(id==='ate'&&p===0||id==='rice'&&p===0)add('ball14'+(id==='ate'?' wrapped14':''),'',field);
   if(id==='ate'&&p===3)add('sticky14','',field);
   if(['drink','tea'].includes(id)||id==='bye'&&p>=7&&p<=10&&(f.tea||p>=9))add('teaDish14'+(id==='drink'||id==='bye'?' filled14':''),'',field);
   if(id==='past'||id==='bed'||id==='flight'&&p>=6)add('frameBack14','',field);
   if(id==='food'&&p===5||id==='alone')add('nose14','',field);
  }
  if(id==='start'&&p===11||id==='outside'&&p===0||id==='porch'&&p===0||id==='lock'&&p===2){
   add('latchView14');add('latchMotion14');
   if(id==='outside')add('earGlass14');
  }
  if(id==='turn'&&p===1||id==='door'&&p<=3)add('caught14');
  if(id==='door'&&p===7||id==='wet'&&p===1)add('sill14'+(id==='wet'?' in14':''));
  if(id==='wet'&&p===4){
   add('pawMove14');add('ring14');
  }
  if(id==='dry'&&p===0)add('kick14');
  if(id==='dry'&&p===4)add('tailStrike14');
  if(id==='peg'||id==='tag'&&!p||id==='dry'&&p===4){
   add('brokenRib14');add('streetGrate14');
   if(f.towel||id==='dry')add('tilted14')
  }
  if(id==='wait'&&p===3)add('wetInk14');
  if(id==='food'&&p===3)add('chip14');
  if(id==='food'&&p===6)add('soy14');
  if(id==='food'&&p===8)add('rim14');
  if(id==='alone'&&p===3)add('try14');
  if(photo==='rRice'){add('bowlPatch14');if(id==='alone'&&p===4)add('riceRest14')}
  if(id==='rice'&&p===0)add('childRice14');
  if(id==='ate'&&p===3)add('fingerRice14');
  if(id==='machine'&&p>=4&&p<=8){
   add('dogPeek14'+(p===6?' turn14':''));
   if(p!==7)add('tapRun14'+(p===6?' twice14':''));
  }
  if(id==='flight'&&p===4)add('boxFall14');
  if(id==='flight'&&p===5)add('walletFall14');
  if(id==='close'&&p===0)add('pullPaw14');
  if(id==='close'&&p===1)add('settle14');
  if(id==='teach'&&p===1)add('key14');
  if(id==='bed'&&p===1)add('nest14');
  if(id==='floor'&&!p)add('closeTail14');
  if(id==='sleep'&&p===2)add('needle14');
  if(photo==='phone-touch')add('sameBed14');
  if(id==='quilt'&&p===3)add('tug14');
  if(id==='kitchen')add('blackBack14');
  if(id==='pour'&&!p){
   add('fromPot14');add('pourStream14');add('intoPot14')
  }
  if(id==='drink'&&!p||id==='god'&&p===14||id==='tea'&&p===3||id==='bye'&&p===10)add('clean14');
  if(id==='thirst'&&p===1||id==='work'&&p===18&&!f.tea)add('cupboard14');
  if(id==='flood'&&!p)add('oldRiver14');
  if(id==='list'&&p<=2||id==='address'&&(p===2||p===3))add('raisedWater14'+(id==='list'?' rise14':''));
  if(photo==='rBucket')add('fixed14');
  if(id==='spring'&&p===1)add('treeLeaf14');
  if(id==='spring'&&p===5)add('pickShadow14');
  if(id==='work'&&p===8)add('canMap14');
  if(id==='work'&&p===13){add('calendar14','6月　9日　☂');add('fold14')}
  if(id==='work'&&p===3)add('radio14','放送当番');
  if(id==='work'&&p===4)add('fold14');
  if(id==='dig'&&p===15)add('pipeSkin14');
  if(id==='shut'&&p===1)add('umbrellaFade14');
  if(id==='porch'&&p===1)add('onHands14');
  if(id==='bye'&&p===0)add('morningDoor14');
  if(id==='bye'&&p===3)add('pickFur14');
  if(id==='bye'&&p===11||id==='leave'&&p===0||id==='run'&&p===4||id==='bell'&&p===2)add('leftSleeve14');
  if(id==='name'&&!p||id==='recall'&&p===1)add('creasePaper14');
  if(id==='nod'&&p===1)add('mistFinger14');
  if(id==='word'&&p===1)add('mistVoice14');
  if(id==='hot'&&p<=4)add('ridgeSplit14');
  if(id==='god'&&p===4&&f.faithPick===0)add('pray14');
  if(id==='believe'&&p===2&&f.listenAfraid)add('retreat14');
  if(id==='gift'&&p===3)add('pullArm14');
  if(id==='run'&&p===5||id==='bell'&&p===1)add('sign14',id==='bell'?'村境まで 200m':'ここまで 有湯村');
  if(id==='bell'&&p===2)add('branch14');
  if(id==='broadcast'&&p===1){add('speakerLight14');add('overhead14','頭上で、ん、ん。')}
  if(id==='truck'&&p>=3&&p<=4)add('lapCloth14');
  if(id==='truck'&&p===4)add('clearing14');
  if(photo==='clear-road')add('windowDrop14');
  if(id==='calls'&&p===8||id==='mom'&&p<=7)add('receiverHand14'+(id==='calls'?' slip14':''));
  if(id==='mom'&&p===7)add('replyMemory14');
  if(id==='town'&&p===6)add('date14','6月21日');
  if(id==='homeAgain'&&p<=1)add('motherGrip14');

  if(id==='homeAgain'&&p===12)add('breakfast14');
 }

 function atmosphere(){
  const {id,ptr:p,flags:f}=state;
  app.dataset.day=cur().day;
  const photo=view(state);
  const elem=(base,cls,kind='div')=>{
   const el=document.createElement(kind);el.className=cls;el.setAttribute('aria-hidden','true');base.append(el);return el;
  };
  if(report(state)){
   const report=elem(stage,'reportPhoto');
   elem(report,'newsDetail');
   elem(report,'caption13','span').textContent='村だより　資材搬入の日';
  }
  if(photo){
   app.dataset.shot=photo;
   const frame=elem(stage,'trace');
   stage.prepend(frame);
   frame.style.setProperty('--photo','url("art/'+photo+'.webp")');
   if(id==='tie'&&photo==='tagwood')elem(frame,'tag-note').innerHTML='飼い主　<span class="smudge13">＿＿＿＿</span><br>住所　有湯村<br>川端通り <s>17</s> 28';
   if(id==='hot'&&p===8)elem(frame,'ladleMemory');

   if(id==='flood'&&p===4)elem(frame,'ridge13');
   if(id==='address'&&photo==='chart')elem(frame,'mapFold');
   if(id==='food'&&p===7)elem(frame,'cutDetail');
   if(id==='sleep'&&p===1)elem(frame,'stitch13');
   if(id==='work'&&p===4)elem(frame,'paperIndent13');
   if(id==='town'&&p<4)elem(frame,'drawnMap13');
   if(id==='truck'&&p===5||id==='mom'&&p===5)elem(frame,'leafFocus');
   if(id==='morning'&&p===2)elem(frame,f.bed?'twoMats13':'oneTuft13');
   if(photo==='lid-down'&&id==='camera'&&(p===2||p===4))elem(frame,'jaw13');

   if(photo==='wet-paw'&&id!=='wait')elem(frame,'fallenDrop');
   if(photo==='quilt-morning')elem(frame,'breathingQuilt');
   if(id==='dry'&&p===4)elem(frame,'umbrella13');
   if(id==='machine'&&p===9)elem(frame,'upDrop');
   if(id==='wellCheck'&&p===5)elem(frame,'fingerShadow');
   if(id==='spring'&&p===6)elem(frame,'crescent');
   if(photo==='bed-phone'&&!(id==='asleep'&&p===2))elem(frame,'waitEar14');
   if(id==='asleep'&&p===2)elem(frame,'sleepTail');
   if(photo==='cKnee')elem(frame,'restedChin');
   if(photo==='ears-glass')elem(frame,'glassEars');

   if(['bend','bMark','umbrella','ears-glass','pane','hall','pipe-window','stand','pot-tag','mRoom','aBucket','eaves','bank','pickup','quilt-morning'].includes(photo))elem(frame,'wetGlass');
   const img=preloads[photo];
   const fallback=()=>{
    if(!frame.isConnected||img?.naturalWidth)return;
    frame.classList.add('noPicture');
    frame.style.setProperty('--photo','none');
    if(!screenReaderFallback[photo])return;
    const alt=elem(frame,'lostPicture');
    alt.removeAttribute('aria-hidden');frame.removeAttribute('aria-hidden');
    alt.textContent=screenReaderFallback[photo];
   };
   if(img?.complete)fallback();else img?.addEventListener('error',fallback,{once:true});
  }
  if(id==='truck'&&p===4)elem(stage,'wiper13');
  if(id==='lost'&&p>=7&&p<=9)elem(stage,'river13');
  if(id==='calls'&&p===0){
   const list=elem(stage,'missed13');
   for(const label of ['母','母','知らない番号','母'])elem(list,'line13').textContent=label;
  }
  if(id==='calls'&&p>1&&p<7||id==='start'&&p===10){
   const message=elem(stage,'message13');
   const text=['','ごはんの写真、今週もまだ？','食べてないなら何でもいいよ。お箸でも','ごめんね、電話するよ'];
   elem(message,'plate13').style.setProperty('--plate-angle',(Number(f.plateAngle)||0)+'deg');
   if(p>=2)elem(message,'seen13').textContent='既読';
   for(let i=1;id==='calls'&&i<=p-3;i++)elem(message,'msg13').textContent=text[i];
  }
  if(id==='town'&&p===11){
   const pair=elem(stage,'station13');
   const name=elem(pair,'stationName13');name.textContent='水　越';
   elem(pair,'myRoute13').textContent='水越';
   elem(pair,'reply13').textContent='母　水越'
  }
  if(id==='town'&&p===10)elem(stage,'receipt13').textContent='網戸の寸法を測る';
  if(id==='outside'&&p>0)elem(stage,'frameEdge');
  if(id==='outside'&&p>=3||id==='turn'&&!p||id==='door'&&p<=6)elem(stage,'villageLights');
  if(id==='recall'&&p===3){
   const close=elem(stage,'nearSpace13'); close.textContent='玄関';
   const far=elem(stage,'farSpace13');far.textContent='居間';
  }
  if(id==='recall'&&p<=3)elem(stage,'post13');
  if(id==='teach'&&p<2)elem(stage,'typing13').textContent=p?'もり':'ひこうき';
  if(id==='awake'&&p===2||id==='asleep'&&p===2||id==='mom'&&p===7){
   const reply=id==='awake'||id==='mom'&&f.awake?'answerAwake':id==='asleep'||id==='mom'&&f.asleep?'answerAsleep':null;
   if(reply)elem(stage,'subtitle13').textContent=foley.caption(reply);
  }
  if(id==='outside'&&p===2){
   const paws=elem(stage,'dogPaws13');
   paws.style.setProperty('--panel-bottom',Math.min(75,100*page.getBoundingClientRect().top/height)+'%');
  }
  if(id==='work'&&p===13)elem(stage,'readStamp13').textContent='試験通水　6月9日 予定';
  if(id==='dig'&&p>=12&&p<=17&&!report(state)&&p!==14)elem(stage,'vibration13');
  if(id==='caller'&&p===6)elem(stage,'subtitle13').textContent='低い声と、高い声。小さな咳。';
  if(id==='alone'&&p===4)app.dataset.grain='1';else delete app.dataset.grain;
  const time=clocks[id]?.[p];
  if(time){
   $('status').hidden=true;
   elem(stage,'noon-clock'+(time==='12:00'?' past':'')).textContent=time;
  }
  stage14(id,p,f,photo,elem);
  sounds(id,p);
 }
 function clue(id,p,flags){
  if(id==='kitchen'&&flags?.quiltLeft)return 'sinkQuilt';
  if(id==='mom'&&p===7)return flags?.awake?'answerAwake':flags?.asleep?'answerAsleep':null;
  if(id==='dig'&&[11,12,14].includes(p)||id==='mountain'&&p===4)return 'pipeTwice';
  return cues[id]?.[p]
 }
 return {assets,base,view,report,dry,hush,warm,atmosphere,clue};
})();
