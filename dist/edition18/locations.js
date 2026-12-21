'use strict';
// Physical sets use one still per sight line. Coordinates are in hundredths
// of that still, before cropping for a close-up. Keep action cues independent.
const entry='house-entrance',porchView='house-downhill',frontView='house-facade';
const houseViews={
 wide:[1,50,50], face:[1.46,50,43], near:[2.08,50,44], latch:[2.47,50,45],
 door:[1.52,50,39], glass:[2.14,57,32], cuff:[3.18,68,38],
 shelf:[2.86,17,40],tin:[3.1,14,19],pot:[2.36,81,60], window:[3.42,88,29],
 floor:[1.77,50,75],step:[2.85,50,87],bowl:[2.67,50,82], shoe:[2.07,51,83],
 faucet:[1.78,32,44],stove:[1.79,71,43],table:[1.61,38,73],
 pail:[2.03,22,67],hook:[1.71,48,50],stairs:[1.54,52,76],slope:[1.26,52,48],
 reverse:[1.1,50,56],quilt:[1.76,52,77],phone:[2.15,51,63]
};
function cameraBounds([zoom,x,y]){
 const offset=n=>Math.max((1-zoom)*100,Math.min(0,50-n*zoom));
 return {zoom,left:offset(x),top:offset(y)}
}
function settingFor(x,a=shot(x)){
 const {id,flags:f}=x,p=x.ptr+1;
 const scene=(base,view='wide',parts='',focus='')=>({base,view,parts:parts.split(' ').filter(Boolean),focus});
 const hall=(view,parts,focus)=>scene(entry,view,parts,focus);
 const out=(view,parts)=>scene(porchView,view,parts);
 const gate=(view,parts)=>scene(frontView,view,parts);
 const galley=(view,parts)=>scene('house-kitchen',view,parts);
 const bedding=f.bed?'cushions':'mat';
 const room=(view,parts='')=>scene('house-corridor',view,parts);
 const trip=['truck','lost','tell','mom','calls','bad8'].includes(id);
 if(id==='start'){
  if(p===1)return galley('wide');
  if(p===8||p===9)return galley('table','mobile');
  if(p===19)return hall('wide');
 }
 if(id==='bell'&&p===3)return scene('d-bath');
 if(id==='bad4'&&(a==='hall'||a==='aRidge'))return scene('rHall',[2.15,84,34]);
 if(id==='homeAgain'&&(p!==9||!f.rice))return scene('house-mother',p<5?[1.38,53,48]:'wide');
 if((id==='remember'||id==='keep')&&!['d-mother','d-hallway'].includes(a))return scene('house-mother',a==='mPillow'?[1.62,38,68]:'wide');
 if(id==='vow'&&a==='d-thread')return scene('flat',[2.1,24,72]);
 if(id==='orient')return hall('glass','ears');
 if(a==='d-veranda')return out('wide','rear');
 if(a==='vertical'&&(id==='turn'||id==='door'))return out(id==='turn'&&p<4?'wide':p===11&&id==='turn'?'near':'face','front');
 if(a==='bFoot'||(id==='bad13'&&a==='d-wetprint')){
  const one=id==='bad9'||(id==='bad13'&&p>=10);
  return hall('shoe','boots'+(one?' lone':'')+(id==='bad13'?' tracks':'')+(id==='bad9'?' opening':''));
 }
 if(a==='wet-paw'&&id!=='wet')return hall([2.8,50,82],'front damp');
 if(id==='wet'){
  if(p===3)return hall('wide','opening');
  if(p===4||p===5)return hall('floor','front barrier');
  if(p===6)return galley('wide');
 }
 if(id==='kitchen'&&p<9)return p<3?room('reverse',bedding+' rear'):hall(p<6?'wide':'face','front');
 if(id==='promise'&&p>=15)return p===15?hall('wide','opening departing'):out('wide',p<18?'leaving':'far');
 if(id==='cede'&&p>=6&&p<=7)return hall('wide',p===6?'opening departing':'boots');
 if(id==='bed')return p===5?hall('floor','cushions curled'):hall(p===4?'face':'wide','cushions front'+(p<=3?' separated':''));
 if(id==='floor')return p===4?hall('floor','mat curled'):hall('wide','mat front rolling');
 if(id==='sleep'||id==='awake'||id==='asleep'){
  if(a==='d-thread'&&id!=='asleep')return room('quilt',bedding+' curled'+(id==='sleep'?'':' night'));
  if(id==='sleep'&&p===6)return hall('face',bedding+' front');
  const night=id==='sleep'&&p<7?'':' night';
  const listening=id==='sleep'?p>=8:p<9;
  return room(listening?'phone':'wide',bedding+(listening?' listeningDog':' curled')+night)
 }
 if(id==='morning'){
  if(p===1)return room('reverse',bedding);
  if(p<5)return hall(p===2?'wide':'floor',bedding+(p>=3?' hair':''));
  if(p<=8)return hall('wide',bedding+(p>=6?' front':''));
 }
 if(id==='bad11')return room(a==='d-thread'?'quilt':'reverse',bedding+' double'+(p>=7?' front':'')+(p>=16?' slippers':''));
 if(['morning','quilt','wake'].includes(id)&&a==='d-thread')return room('quilt',bedding+' front');
 if(['d-mat','d-pillows'].includes(a))return room('phone',bedding+' listeningDog night');
 if(a==='d-thread'&&['mom','another','bad14'].includes(id))return room('quilt',bedding+' curled night');
 if(id==='bad12'){
  const feet=p>=4?' shoes boots'+(p>=7?' red':''):'';
  const squeeze=p>=12?' crowd':'';
  return hall(p>=14?'cuff':p>=4&&p<9?'shoe':p>=9?'door':'wide',(p<14?'opening':'crack')+' sleeve'+feet+squeeze+(p===6?' skew':''));
 }
 if(['porch','caller','shut','welcome'].includes(id)){
  const shadow=id==='shut'&&p>=3?'':'canopy';
  const sleeve=a==='d-sleeve'||id==='caller'&&p>6?' sleeve':'';
  if(a==='vertical')return hall('face','front '+shadow+sleeve);
  if(id==='welcome'&&p===4)return hall('wide','opening sleeve');
  return hall(sleeve?'cuff':a==='latch'?'latch':a==='guest-shoes'?'floor':'door',shadow+sleeve+(id==='welcome'?' shoes':''));
 }
 if(id==='bad6'){
  if(p===1)return gate('wide','openFront');
  if(p===3)return hall('pot','emptyPot lifting');
  if(p>=20&&p<=21)return hall('pot','emptyPot '+(p===21?'fallen':'tipping'));
  if(p===24||p===25)return hall('wide','opening emptyPot fallen flood');
  if(a==='d-hook')return gate(p===8?'wide':'hook','hung');
 }
 if(id==='bad5'&&a!=='current')return out(p<4?'slope':p<=6?'wide':'pail','evacuees'+(p>=7?' flood':''));
 if(id==='bad9'&&['d-stairs','d-hook'].includes(a)){
  if(p===7)return hall('wide','front boots');
  if(p===12)return gate('wide');
  if(p===18||p===19)return hall('pot');
  return out(p>=13&&p<18?'stairs':'wide',p===22?'distantBoot':p===8||p===11?'puddleBoot':'');
 }
 if(id==='bad9'&&p===5)return hall('floor','front');
 if(id==='bad9'&&p>=23&&p<=25)return hall('wide','mobile opening');
 if(id==='bad6'&&a==='d-ring')return hall([3.6,77,73],'emptyPot fallen ringed');
 if(a==='d-bucket18'||a==='d-basin18')return out(a==='d-basin18'?'wide':'pail');
 if(['eaves','d-stairs','d-hook'].includes(a))return id==='run'?gate('wide'):out('wide');
 if(a==='d-handset')return hall(id==='stay'?'window':'shelf','',id==='stay'?'portable':(id==='leave'&&p>=7?'receiver':''));
 if(a==='d-towelback'&&id==='wet'&&p>=10)return hall('floor','resting');
 if(a==='d-tin')return hall('tin');
 if(a==='d-pot')return hall('pot',id==='peg'&&p>=3?'string':'');
 if(a==='d-towelback')return hall(id==='wet'?'wide':'floor','rear');
 if(a==='tagwood'||a==='end9')return hall('pot','', 'talisman');
 if(a==='d-stained'||a==='d-slippers')return hall('step','slippers'+(a==='d-stained'?' marked':''));
 if(a==='d-valve'||a==='pipe-window')return hall('window',((id==='listen'&&p===6)||(id==='recall'&&p===2))?'shutter':'');
 if(a==='latch')return hall('latch');
 if(a==='ears-glass')return hall('glass','ears');
 if(a==='pane')return hall('wide','rear');
 if(a==='mDoor')return hall('wide',id==='stay'?'front':'');
 if(a==='phone-touch'||a==='lid-down'||id==='camera'&&a==='aHand')return hall('wide','front '+(a==='lid-down'?'computer':'mobile'));
 if(a==='vertical'){
  const behind=['story','listen','spring','kind','curse','weather','faith','thanks','meet','atheist','doubt','same','drink','thirst','pour'].includes(id);
  const view=['god','threshold','doubt'].includes(id)&&p===1?'near':(['wet','dry','wait','food','camera','gift','bye','promise','resident'].includes(id)&&p<8?'wide':'face');
  return hall(view,'front'+(behind?' vessel':''))
 }
 if(['d-empty','d-barley','d-clear'].includes(a))return hall('bowl','front vessel'+(a==='d-empty'?'':a==='d-clear'?' clear':' tea'));
 if(a==='kettle'&&id!=='vow')return galley(id==='kitchen'&&p===9?'wide':'stove');
 if(a==='d-wheel')return scene('d-before',[1.83,71,36]);
 if(a==='highland')return scene('d-depot',[1.42,47,54]);
 if(trip&&['car','bCloth','d-seat','clear-road'].includes(a))return scene('d-seat',a==='bCloth'?[1.97,43,80]:a==='clear-road'?[2.05,55,28]:'wide');
 if(['homeAgain','years','vow','remember','keep'].includes(id)&&['mRoom','bed-phone','rEmpty','mPillow','kettle'].includes(a))return scene('flat',a==='mPillow'?[1.67,27,63]:'wide');
 return null
}
function setAssets(s){
 const names=[s.base];if(s.parts.includes('front'))names.push('vertical','sheet_vertical','motion_vertical');
 if(s.base==='house-corridor')names.push(entry);
 if(s.parts.includes('rear'))names.push('house-back');
 if(s.parts.includes('curled'))names.push('house-asleep');
 if(s.parts.includes('listeningDog')||s.parts.includes('resting'))names.push('house-rest');
 return names;
}
function frameCamera(frame,v){
 const {zoom,left,top}=cameraBounds(typeof v==='string'?houseViews[v]:v);
 Object.assign(frame.style,{width:100*zoom+'%',height:100*zoom+'%',left:left+'%',top:top+'%'});
}
function mountRoom(plate,s){
 const put=(parent,cls,file='')=>{
  const obj=document.createElement('div');obj.className=cls;
  if(file)obj.style.backgroundImage='url("art/'+file+'.webp")';
  parent.append(obj);return obj;
 };
 plate.dataset.room=s.base;
 const frame=put(plate,'roomFrame '+s.parts.join(' '),s.base);
 frameCamera(frame,s.view);
 const has=name=>s.parts.includes(name);
 // The view through the bedroom doorway is the entrance reduced to its jambs.
 const space=s.base==='house-corridor'?put(frame,'hallInset',entry):frame;
 const piece=(name,asset='')=>put(space,'item '+name,asset?'house-'+asset:'');
 if(has('opening')||has('crack'))piece('openingView','downhill');
 if(has('openFront'))piece('porchGap');
 if(has('emptyPot')){piece('vacancy','wall');piece('potBody',has('fallen')?'fallen':'pot')}
 if(has('lifting'))piece('lifted','umbrella');
 if(has('evacuees')&&s.view==='pail')piece('pailRim');
 if(has('hung'))piece('hooked','umbrella');
 if(has('string'))piece('redString','tag');
 if(has('shutter'))piece('sash');
 if(has('ears')||has('canopy')){
  const pane=piece('glassShadow');
  if(has('ears'))put(pane,'earShadow','house-back');
  else put(pane,'visitorShadow');
 }
 if(has('sleeve'))piece('coat','sleeve');
 if(has('evacuees'))for(let i=0;i<3;i++)piece('canopyTop guest'+i);
 if(has('mat'))piece('rug','mat');
 if(has('cushions')){
  piece('pillow pillowLeft','cushions');piece('pillow pillowRight','cushions');
 }
 if(has('hair'))piece('looseHair');
 if(has('rear')||has('departing')||has('leaving')||has('far'))piece('rearDog','back');
 if(has('curled'))piece('curledDog','asleep');
 if(has('listeningDog'))put(frame,'item restingDog','house-rest');
 if(has('resting'))piece('restingDog','rest');
 if(has('ringed'))put(space,'item ringDetail','d-ring');
 if(has('tracks'))piece('waterPrint');
 if(has('distantBoot')||has('puddleBoot'))piece('ghostBoot','boots');
 if(has('front')){
  const dog=piece('visitor');
  preload('vertical');faceLayer(dog,'vertical');
  const [x,y,d]=faceRects.vertical;
  Object.assign(dog.querySelector('.face').style,{left:100*x/941+'%',top:100*y/1672+'%',width:d/941*100+'%',height:d/1672*100+'%'});
 }
 if(has('vessel'))piece('dishware','bowl');
 if(has('damp'))put(space,'item wetClaw','wet-paw');
 if(has('barrier'))piece('barrierStick','umbrella');
 if(has('mobile'))piece('smartphone');
 if(has('computer'))piece('closedComputer');
 if(has('slippers'))piece('slipperPair','slippers');
 if(has('boots'))piece('blackPair','boots');
 if(has('red'))piece('redPair','redshoes');
 if(has('shoes'))piece('lacePair','laces');
 if(has('crowd'))piece('throng');
 if(has('double'))put(frame,'doppel');
 if(has('flood'))piece('highTide');
 if(s.focus)put(plate,'held '+s.focus,s.focus==='talisman'?'house-tag':'house-receiver');
}
function warmLocation(x){
 const art=shot(x),s=settingFor(x,art);
 if(s)setAssets(s).forEach(preload);else preload(art)
}

// Gestures move the object in the fixed room. Completed actions also call
// this function when restored from a save, with exactly the same geometry.
const roomActions=new Set('flip trace mat cushion hook unhook slit sleeve shoe gapSide window cord rotatePot handset bowl bucket boot drop tea'.split(' '));
function moveRoomItem(g,p,plate,props,tx){
 if(!roomActions.has(g.prop))return false;
 const part=name=>{
  const el=plate.querySelector('.'+name);
  if(el)el.dataset.moved='true';
  return el
 };
 const shift=(name,transform,opacity=1)=>{
  const el=part(name);if(el){el.style.transform=transform;el.style.opacity=opacity}
 };
 switch(g.prop){
 case 'flip':{
  const label=props.querySelector('.tagLabel');
  const value='perspective(850px) rotateY('+p*180+'deg)';
  shift('talisman',value);
  if(label){
   label.innerHTML=p>.5?'どこへ帰りたいか、<br>迷子に聞いてください':'迷子の送り札<br><small>帰るところ</small>';
   label.style.transform=value+(p>.5?' scaleX(-1)':'');
  }
  break;
 }
 case 'cord':shift('talisman',tx(0,(g.kind==='up'?-1:1)*20*p,1,p*7));props.style.transform=tx(0,(g.kind==='up'?-1:1)*20*p,1,p*7);break;
 case 'cushion':case 'mat':part('roomFrame').style.setProperty('--move',p);break;
 case 'slit':shift('visitorShadow',tx(0,-45*p));shift('coat',tx(0,12*p),.3+.7*p);break;
 case 'sleeve':shift('coat',tx(0,0,1+.42*p));break;
 case 'shoe':shift('lacePair',tx(-6*p,12*p,1,-17*p));break;
 case 'gapSide':shift('openingView',tx(0,0,1+1.8*p));shift('coat',tx(26*p));break;
 case 'window':shift('sash',tx(p*75),1-p);break;
 case 'handset':shift('portable',tx(60*p,10*p,1-p*.27,26*p));break;
 case 'hook':shift('lifted',tx(37*p,-65*p,1,18*p),p);shift('vacancy','none',p);shift('potBody','none',p);break;
 case 'unhook':shift('hooked',tx(29*p,-22*p,1,-36*p),1-.95*p);break;
 case 'rotatePot':shift('potBody',tx(-25*p,5*p,1,-72*p));break;
 case 'bucket':shift('pailRim',tx(0,32*p,1,21*p),p);break;
 case 'drop':shift('waterPrint',tx(57*p,0,1-.31*p));break;
 case 'boot':shift('blackPair',tx(0,-44*Math.sin(p*Math.PI),1,-6*Math.sin(p*Math.PI)));break;
 case 'tea':part('roomFrame').style.setProperty('--move',p);return false;
 case 'bowl':if(g.key==='god16')return false;shift('dishware',tx(-64*p));break;
 default:return false;
 }
 return true
}
