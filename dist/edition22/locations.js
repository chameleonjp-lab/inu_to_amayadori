'use strict';
// Physical sets use one still per sight line. Coordinates are in hundredths
// of that still, before cropping for a close-up. Keep action cues independent.
const entry='house-entrance',porchView='house-downhill',frontView='house-facade';
const maxCameraZoom=1.35;
const houseViews={
 wide:[1,50,50], face:[1.24,50,41], near:[1.31,50,40], latch:[1.19,50,46],
 door:[1.14,50,39], glass:[1.18,57,32], cuff:[1.25,68,38],
 shelf:[1.15,17,40],tin:[1.28,14,19],pot:[1.21,81,60],window:[1.27,88,29],
 floor:[1.10,50,75],step:[1.21,50,87],bowl:[1.25,50,82],shoe:[1.18,51,83],
 faucet:[1.23,32,44],stove:[1.18,71,43],table:[1.16,38,73],
 pail:[1.18,22,67],hook:[1.17,48,50],stairs:[1.13,52,76],slope:[1.16,52,48],
 reverse:[1.1,50,56],quilt:[1.18,52,77],phone:[1.15,51,63]
};
// Two early shots are shared with the later rooms. Preserve their original crops.
const introViews={table:[1.61,38,73],glass:[2.14,57,32]};
function cameraBounds([requested,x,y],opening=false){
 const zoom=opening?requested:Math.max(1,Math.min(maxCameraZoom,requested));
 const offset=n=>Math.max((1-zoom)*100,Math.min(0,50-n*zoom));
 return {zoom,left:offset(x),top:offset(y)}
}
function settingFor(x,a=shot(x)){
 const plan=directed('setting',x,a,baseSetting(x,a));
 // The same illustrated handset is already present on the entrance shelf.
 if(plan?.focus==='receiver'&&!plan.parts.length&&a!=='vertical'){
  return {base:'d-handset',view:'wide',focus:'',parts:[]};
 }
 return illustratedSet(x,a,plan);
}
// Resolve the visible artwork separately from the logical set. Directions,
// audio, saved page numbers and the actor's marks still use the original set.
function illustratedSet(x,a,s){
 const id=x.id,p=x.ptr+1;
 if(s?.openingShot)return s;
 const picture=(key,view='wide')=>({base:'p3-'+key,view,parts:[],focus:''});
 if(id==='door'){
  if(p>=14&&p<=16)return picture('ripple');
  if(p===24)return picture('trickle');
  if(p>=25&&p<=27)return picture('groove');
 }
 if(id==='wet'){
  if(p>=12&&p<=16)return picture('gap');
  if(p===18)return picture('open');
  if(p===19)return picture('entered');
  if(p===20||p===21)return picture(p===20?'ebb':'sand',[1.24,56,75]);
 }
 if(id==='morning'&&p===7)return picture('peek');
 if(id==='story'&&(p===6||p===7)||id==='listen'&&p===3)return picture('window');
 if(id==='closeWindow'&&(p>=3&&p<=6||p===8))return picture('pane');
 if(id==='askPlace'&&p>1)return picture(p===6?'ear':'window');
 if(id==='memory'&&p===10)return picture('inverse');
 if(id==='spring'&&p===8)return picture('arc');
 if(id==='bad6'&&p===23)return picture('surge');
 if(id==='bad5'&&p>=6&&p<=13)return picture(p>=11?'pail':'torrent');
 if(id==='cede'&&p>=23&&p<=28)return picture(p===24?'camellia':'pair');
 if(id==='bad13'){
  if(p===4)return picture('pair');
  if(p===5||p===6||p===15)return picture('drop');
  if(p===10)return picture('camellia');
  if(p===14)return picture('overflow');
  if(p===16)return picture('sole',[1.24,50,47]);
 }
 if(id==='bad12'){
  if(p===9||p===10||p===16||p===17)return picture('tabi');
  if(p>=11&&p<=15||[27,28,29,33,34].includes(p))return picture('shoes');
  if(p>=18&&p<=21)return picture('crowd');
  if(p===23)return s; // only the narrowing gap is visible until the thread snaps
  if(p===24)return picture('snag');
  if(p>=25&&p<=26)return picture('broken');
  if(p===30)return picture('mended');
  if(p===31||p===32)return picture('hem');
 }
 if(a==='d-groove')return picture('groove');
 if(id==='bad9'){
  // Keep the white dot visible between the doorway and the waterline.
  if(p>=17&&p<=23)return picture('puddle',[1+.021*(p-17),56,52]);
  if(p===31)return picture('drift');
 }
 if(id==='bad10'){
  if(a==='black')return null;
  if(p===1)return picture('tap');
  if(p===7||p===8||p===9||p===19)return picture('tunnel');
  if(a==='end10')return picture('eye');
 }
 if(id==='pour'&&p>=7&&p<=12){
  if(p===7)return picture('empty');
  if(p===8)return picture('half');
  if(p>=11)return picture('cups');
 }
 if(id==='drink'&&p<=3)return picture('cups');
 if(id==='drink'&&p===8)return picture('empty');
 if(s?.base==='d-empty')return picture('empty');
 if(s?.base==='d-barley'||a==='d-barley')return picture('barley');
 if(s?.base==='d-clear'||a==='d-clear')return picture('clear');

 if(!s)return s;
 const has=k=>s.parts.includes(k);
 if(has('listeningDog'))return picture('listen');
 if(has('resting')&&id!=='floor')return picture(has('vessel')?'chin':'down');
 if(has('seep')&&!has('departing'))return picture('trickle');
 if(s.base==='d-towelback')return picture('towel');
 if(s.base!==entry&&s.base!=='house-corridor')return s;
 const ink=(key,remove,view=s.view)=>{
  const parts=s.parts.filter(n=>!remove.includes(n));
  // In the long shot the door jambs still crop the very same entrance.
  const src=s.base===entry?'painting':'inset';
  return {...s,parts,view,[src]:'p3-'+key};
 };
 if(has('departing'))return ink('depart',['opening','departing','seep']);
 if(has('rear')){
  const pose=id==='weather'?'low':id==='wet'&&p===38?'turned':'back';
  return ink(pose,['rear','vessel']);
 }
 if(has('curled'))return ink(has('cushions')?'nest':'mat',['curled'],'wide');
 if(id==='floor'&&p>=3)return ink('woven',['front','resting','rolled','rolling'],'wide');
 if(has('front')){
  if(has('crack')||id==='god'&&p===85)return s;
  if(has('opening'))return ink(id==='bad9'?'floating':'entered',['opening','front']);
  if(has('cushions'))return ink(id==='bed'&&p===4?'lift':'seat',['front','separated']);
  if(has('mat'))return ink('straw',['front','rolling']);
  if(has('vessel')&&id==='forgot'&&p===3)return picture('empty');
  if(has('vessel'))return ink('served',['front','vessel'],s.view==='face'?'face':'wide');
  return ink('genkan',['front']);
 }
 if(has('opening')&&!has('crack')&&!has('crowd')&&!has('sleeve'))return ink('open',['opening']);
 if(has('crack')&&!has('front')&&!has('sleeve'))return ink('ajar',['crack','opening']);
 return s
}
function baseSetting(x,a){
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
  if(p===2||p>=6&&p<=8)return {...galley('table','mobile'),openingShot:true};
 }
 if(id==='bad4'&&a==='hall')return scene('rHall',[1.22,84,34]);
 if(id==='homeAgain'&&p>1&&a!=='d-pinches'&&a!=='d-laundry')return scene('house-mother',p<5?[1.22,53,48]:'wide');
 if(['remember','keep'].includes(id)&&!['d-mother','d-hallway'].includes(a))return scene('house-mother',a==='mPillow'?[1.22,38,68]:'wide');
 if(id==='orient')return {...hall('glass','ears'),openingShot:true};
 if(a==='d-veranda')return out('wide','rear'+(id==='outside'&&p<6?' backStep':''));
 if(id==='turn'){
  // Keep the weight on the same paws through the first line of dialogue.
  // Pull back to the sitting pose when the tail strikes the paving stones.
  const view=p===8?[1.21,70,42]:p>=9&&p<=11?[1.35,73,41]:'wide';
  return out(view,p>=5&&p<=11?'front aside':'front');
 }
 if(id==='door'){
  if(p===2)return hall('shelf','mobile');
  if(p>=14&&p<=16||p>=24&&p<=26||p===41)return hall([1.32,50,70],p===41?'':'seep');
  if(p===40||p===42||p===44||p===45)return null;
 }
 if(id==='wet'){
  if(p<5||p===17)return null;
  if(p===18)return hall('wide','opening');
  if(p===19)return hall('floor','opening front damp');
  if(p===20||p===21)return hall([1.23,53,70],p===20?'opening seep':'opening');
  if(p===31)return scene('house-corridor','reverse');
 }
 if(id==='lock'&&p===6)return hall('latch');
 if(id==='bad1'&&a==='wet-paw')return null;
 if(a==='bFoot')return hall('shoe','boots');
 if(a==='wet-paw')return hall([1.32,50,82],'front damp');
 if(id==='kitchen'&&p<3)return room('reverse',bedding);
 if(id==='kitchen'&&p===8)return room('quilt',bedding);
 if(id==='promise'&&p>=28)return p===28?hall('wide','opening departing'):out('wide',p<35?'leaving':'far');
 if(id==='resident'&&p>=24)return p===24?hall('wide','opening departing'):out('wide','leaving');
 if(id==='cede'&&p>=12&&p<14)return hall('wide',p===12?'opening departing':'opening');
 if(id==='bed')return p>=8?hall('floor','cushions curled'):hall(p===6?'face':'wide','cushions front'+(p<=4?' separated':''));
 if(id==='floor')return p>=7?hall('floor','mat curled'):hall('wide','mat front'+(p<=4?' rolling':' rolled'));
 if(['sleep','awake','asleep'].includes(id)){
  const night=id==='sleep'&&p<8?'':' night';
  const listening=id==='sleep'?p>=13:id==='awake'?p<17:p<18;
  const view=a==='d-thread'?'quilt':listening?'phone':'wide';
  return room(view,bedding+(listening?' listeningDog':' curled')+night)
 }
 if(id==='morning'){
  if(p<=2)return room('reverse',bedding);
  if(p<6)return hall(p===3?'wide':'floor',bedding+(p===4?' hair':''));
  if(p<=9)return hall(p===8?'face':'wide',bedding+(p>=7?' front':''));
 }
 if(id==='bad11')return room(a==='d-thread'?'quilt':'reverse',bedding+(p>=3?' double':'')+(p>=12&&p<31?' front':'')+(p>=21&&p<25?' slippers':''));
 if(['morning','quilt','wake'].includes(id)&&a==='d-thread')return room('quilt',bedding+' front');
 if(['d-mat','d-pillows'].includes(a))return room('phone',bedding+' listeningDog night');
 if(a==='d-thread'&&['mom','another','bad14'].includes(id))return room('quilt',bedding+' curled night');
 if(id==='bad12'){
  const feet=p>=6?' shoes boots'+(p>=9?' red':''):'';
  const squeeze=p>=16?' crowd':'';
  return hall(p>=24?'cuff':p>=6&&p<11?'shoe':p>=11?'door':'wide',(p<23?'opening':'crack')+' sleeve'+feet+squeeze+(p===8?' skew':''));
 }
 if(['porch','caller','shut','welcome'].includes(id)&&a!=='d-bucket18'&&a!=='d-handset'&&a!=='d-valve'){
  const shadow=id==='porch'&&p<10||id==='shut'&&p>=6?'':'canopy';
  const sleeve=a==='d-sleeve'||id==='caller'&&p>6?' sleeve':'';
  if(a==='vertical')return hall('face','front '+shadow+sleeve);
  if(id==='welcome'&&p===8)return hall('wide','opening sleeve');
  return hall(sleeve?'cuff':a==='latch'?'latch':a==='guest-shoes'?'floor':a==='mDoor'?'wide':'door',shadow+sleeve);
 }
 if(id==='bad6'){
  if(p===1)return gate('wide','openFront');
  if(p===3||p===4)return hall('pot','emptyPot lifting');
  if(p===19||p===20)return hall('pot','emptyPot tipping');
  if(p===23)return hall('wide','opening emptyPot fallen flood');
  if(a==='d-hook')return gate(p===7?'wide':'hook','hung');
 }
 if(id==='bad5'&&p<14)return out(a==='d-bucket18'?'pail':p<5?'slope':'wide','evacuees'+(p>=6?' flood':''));
 if(id==='bad9'){
  if(p===6)return hall('floor','front');
  if(p===13)return hall('wide','opening');
  if(p>=17&&p<=23)return out('stairs');
  if(p===29||p===30)return out('wide');
  if(p>=32&&p<=36)return hall('wide','mobile opening');
 }
 if(id==='bad6'&&a==='d-ring')return hall([1.32,77,73],'emptyPot fallen ringed');
 if(a==='d-bucket18'||a==='d-basin18')return out(a==='d-basin18'?'wide':'pail');
 if(['eaves','d-stairs','d-hook'].includes(a))return id==='run'?gate('wide'):out('wide');
 if(a==='d-handset'){
  if(id==='stay'&&p>=4&&p<=14)return hall('window','','portable');
  return hall('shelf','',id==='leave'&&p>=7||id==='phone'||id==='door'?'receiver':'');
 }
 if(a==='d-tin')return hall('tin');
 if(a==='d-pot')return hall('pot',id==='peg'&&p>=10||id==='tag'?'string':'');
 if(a==='d-towelback')return hall(id==='wet'?'wide':'floor','rear');
 if(a==='tagwood'||a==='end9')return hall('pot','','talisman');
 if(a==='d-stained'||a==='d-slippers')return hall('step','slippers'+(a==='d-stained'?' marked':''));
 if(a==='d-valve'||a==='pipe-window')return hall('window',id==='dig'&&p===36?'shutter':'');
 if(a==='latch')return hall('latch');
 if(a==='ears-glass')return hall('glass','ears');
 if(a==='pane')return hall('wide','rear');
 if(a==='mDoor')return hall('wide',id==='stay'?'front':id==='phone'&&p>=21?'opening':'');
 if(a==='phone-touch'||a==='lid-down'||id==='camera'&&a==='aHand')return hall('wide','front '+(a==='lid-down'?'computer':'mobile'));
 if(id==='story'&&p===5)return hall('wide','front vessel');
 if(id==='listen'&&p===3||id==='recall'&&p===2)return hall('wide','front');
 if(a==='vertical'){
  const behind=['story','listen','spring','kind','curse','weather','bowl','offerDrink','askPlace','closeWindow','doubt','same','drink','thirst','pour','recall'].includes(id);
  const view=['god','threshold','doubt'].includes(id)&&p===1?'near':(['wet','dry','wait','food','camera','gift','bye','promise','resident'].includes(id)&&p<8?'wide':'face');
  return hall(view,'front'+(behind?' vessel':''))
 }
 if(a==='d-empty')return hall('bowl','front vessel');
 if(a==='d-barley'||a==='d-clear')return scene(a);
 if(a==='kitchen')return galley(id==='door'||id==='wet'?'wide':'table');
 if(a==='kettle'&&id!=='vow')return galley('stove');
 if(a==='d-wheel')return scene('d-before',[1.22,71,36]);
 if(trip&&['car','bCloth','d-seat','clear-road'].includes(a))return scene('d-seat',a==='bCloth'?[1.22,43,80]:a==='clear-road'?[1.22,55,28]:'wide');
 if(['homeAgain','years','vow','remember','keep'].includes(id)&&['mRoom','bed-phone','rEmpty','mPillow','kettle'].includes(a))return scene('flat',a==='mPillow'?[1.22,27,63]:'wide');
 return null
}
function setAssets(s){
 const names=[s.painting||s.base];if(s.parts.includes('front'))names.push('p3-visitor');
 if(s.parts.includes('aside'))names.push('visitor-step');
 if(s.base==='house-corridor')names.push(s.inset||entry);
 const assets={opening:'downhill',crack:'downhill',ears:'back',rear:'back',departing:'back',leaving:'back',far:'back',slippers:'slippers',boots:'boots',shoes:'laces',sleeve:'sleeve',mat:'mat',cushions:'cushions',shutter:'',hung:'umbrella',lifting:'umbrella',string:'tag'};
 for(const part of s.parts){
  if((s.painting||s.inset)&&['mat','cushions'].includes(part))continue;
  if(assets[part])names.push('house-'+assets[part])
 }
 if(s.focus)names.push(s.focus==='talisman'?'house-tag':'house-receiver');
 if(s.parts.includes('emptyPot'))names.push('house-wall',s.parts.includes('fallen')?'house-fallen':'house-pot');
 if(s.parts.includes('ringed'))names.push('d-ring');
 if(s.parts.includes('damp'))names.push('wet-paw');
 return names;
}
function frameCamera(frame,v,opening=false){
 const view=typeof v==='string'?(opening&&introViews[v]||houseViews[v]):v;
 const {zoom,left,top}=cameraBounds(view,opening);
 frame.dataset.zoom=String(zoom);
 Object.assign(frame.style,{width:100*zoom+'%',height:100*zoom+'%',left:left+'%',top:top+'%'});
}
function mountRoom(plate,s){
 const put=(parent,cls,file='')=>{
  const obj=document.createElement('div');obj.className=cls;
  if(file)obj.style.backgroundImage='url("art/'+file+'.webp")';
  parent.append(obj);return obj;
 };
 plate.dataset.room=s.base;
 const frame=put(plate,'roomFrame '+s.parts.join(' '),s.painting||s.base);
 frame.dataset.paint=s.painting||s.base;
 frameCamera(frame,s.view,s.openingShot);
 const has=name=>s.parts.includes(name);
 // The view through the bedroom doorway is the entrance reduced to its jambs.
 const space=s.base==='house-corridor'?put(frame,'hallInset',s.inset||entry):frame;
 const piece=(name,asset='')=>put(space,'item '+name,asset?'house-'+asset:'');
 if(has('opening')||has('crack'))piece('openingView','downhill');
 if(has('openFront'))piece('porchGap');
 if(has('emptyPot')){piece('vacancy','wall');piece('potBody',has('fallen')?'fallen':'pot')}
 if(has('lifting'))piece('lifted','umbrella');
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
 if(!s.painting&&!s.inset&&has('mat'))piece('rug','mat');
 if(!s.painting&&!s.inset&&has('cushions')){
  piece('pillow pillowLeft','cushions');piece('pillow pillowRight','cushions');
 }
 if(has('hair'))piece('looseHair');
 if(has('rear')||has('departing')||has('leaving')||has('far'))piece('rearDog','back');
 if(has('ringed'))put(space,'item ringDetail','d-ring');
 if(has('front')){
  const dog=piece('visitor');
  preload('p3-visitor');faceLayer(dog,'p3-visitor');
  if(has('aside')){
   // A slow or failed request must never leave the stairs vacant.
   const strip=preload('visitor-step');
   const ready=()=>{if(strip.naturalWidth)dog.dataset.footing='stood'};
   if(strip?.complete)ready();
   else strip?.addEventListener('load',ready,{once:true});
  }
 }
 if(has('damp'))put(space,'item wetClaw','wet-paw');
 if(has('barrier'))piece('barrierStick','umbrella');
 if(has('mobile')&&s.openingShot)piece('smartphone');
 if(has('slippers'))piece('slipperPair','slippers');
 if(has('boots'))piece('blackPair','boots');
 if(has('shoes'))piece('lacePair','laces');
 if(s.focus==='talisman'||s.focus==='portable')put(plate,'held '+s.focus,s.focus==='talisman'?'house-tag':'house-receiver');
}
function warmLocation(x){
 const art=shot(x),s=settingFor(x,art);
 if(s)setAssets(s).forEach(preload);else preload(art)
}
