'use strict';
// Day 1, camera through the three ways of listening to the pipe.
// Never change the printed line or infer a player's next decision.
(()=>{
 const phone=(id,p)=>id==='camera'&&p>=5||id==='photo'&&p<6||id==='past'&&p===1;
 const pipe=(id,p)=>id==='story'&&[3,8,9,13,14].includes(p)||id==='flood'&&p===9||id==='listen'&&[1,9].includes(p)||id==='closeWindow'&&[2,7].includes(p)||id==='bowl'&&p===1;
 const view=(base,v='wide',parts=[])=>({base,view:v,parts,focus:''});
 const hall=(v,parts)=>view('house-entrance',v,parts);
 const framed=(plan,v,plus=[],remove=[])=>({...plan,view:v||plan.view,parts:[...new Set([...plan.parts.filter(k=>!remove.includes(k)),...plus])]});
 const teaView=[1.22,47,80];
 const genkan=(v='wide')=>hall(v,['front','vessel']);
 const isEyes=(id,p)=>id==='doubt'&&[2,3,4,7].includes(p);
 const recollection=(id,p)=>id==='spring'&&[13,14,15,16,17,20].includes(p);
 const paw=(id,p)=>id==='pour'&&[5,6,7,8,11,12].includes(p)||id==='flood'&&(p===6||p===11)||id==='same'&&p===9||id==='kind'&&p===2;
 const cut=(id,p)=>id==='morning'&&p>=10||id==='quilt'||id==='wake'||id==='kitchen'&&p===8;
 function shotN(x){
  const {id,ptr}=x,p=ptr+1;
  if(id==='kind'&&[4,7].includes(p))return 'rev-held';
  if(id==='curse'&&p>=3&&p<=6)return 'rev-knee';
  if(phone(id,p))return 'phone-touch';
  if(id==='past'&&[7,28].includes(p))return p===7?'phone-touch':'vertical';
  if(id==='past'&&p===18)return 'pane';
  if(id==='photo'&&p===6)return 'rev-ceiling';
  if(id==='sleep'&&p===1||id==='awake'&&p===2)return 'd-thread';
  if(cut(id,p))return 'd-thread';
  if(id==='kitchen'&&p===10)return 'r32-palm';
  if(id==='kitchen'&&p===13)return 'kettle';
  if(id==='thirst'&&p<3)return 'd-empty';
  if(id==='thirst'&&p===4||id==='story'&&[1,2,4].includes(p))return 'rev-cuff';
  if(id==='weather'&&p>=7)return 'd-towelback';
  if(id==='spring'&&(p===8||p===11))return 'd-empty';
  if(id==='spring'&&(p===9||p===10))return 'd-ladle';
  if(id==='spring'&&p===19)return 'ruins';
  if(id==='spring'&&p===2)return 'kettle';
  if(id==='bowl'&&p===6)return 'rev-yard';
  if(id==='bowl'&&p===9&&x.flags.rice)return 'rev-palms';
  if(id==='curse'&&[5,6].includes(p))return 'vertical';
  if(recollection(id,p))return p===17?'rHill':'pane';
  if(pipe(id,p))return 'pipe-window';
  if(id==='closeWindow'&&p===3)return 'vertical';
  if(id==='drink'&&p===8)return 'd-empty';
 }
 function settingN(x,a,plan){
  if(a==='rev-held'||a==='rev-knee')return view(a,a==='rev-held'?[1.13,50,57]:'wide');
  const {id,ptr}=x,p=ptr+1;
  if(id==='camera'&&p===1)return hall('wide',x.flags.pc?['front']:['front','computer']);
  if(phone(id,p))return hall('wide',['front','nightLens']);
  if(id==='camera'&&p>=2&&p<5)return hall('wide',['front']);
  if(id==='photo'&&p===6)return view('rev-ceiling');
  if(id==='past'&&p===7)return hall('step',['mobile']);
  if(id==='past'&&p===18)return hall('window',['shutter']);
  if(id==='past'&&p===16)return hall('floor',['resting']);
  if(id==='bed'&&p===7)return hall('floor',['cushions','front','separated']);
  if(id==='floor'&&[5,6].includes(p))return hall('floor',['mat','rolled','resting']);
  if(id==='sleep'&&p===1)return view('d-thread');
  if(id==='sleep'&&p<4)return hall('wide',[x.flags.bed?'cushions':'mat','curled']);
  if(id==='sleep'&&p===5)return framed(plan,'wide',['front'],['curled']);
  if(id==='sleep'&&[9,10].includes(p)||id==='awake'&&p===2||id==='asleep'&&p===4)return view('d-thread','wide',['night']);
  if(id==='awake'&&p>=8||id==='asleep'&&p>=10){
   return framed(plan,'wide',['nightTaken',...(id==='asleep'&&p>=16||id==='awake'&&p===17?['curled']:['front'])],['listeningDog']);
  }
  if(id==='morning'&&p<=2)return framed(plan,undefined,['nightTaken']);
  if(id==='morning'&&p===7)return hall('wide',[x.flags.bed?'cushions':'mat','front','nightPeek']);
  if(id==='morning'&&p>=11&&p<=13)return view('rEmpty');
  if(cut(id,p))return view('d-thread','wide',['nightThread']);
  if(id==='kitchen'&&p===2)return hall('near',['front']);
  if(id==='kitchen'&&p===13)return view('house-kitchen','faucet');
  if(id==='tea'&&p===3)return view('house-kitchen','stove');
  if(id==='tea'&&p===4||id==='tea'&&p===5)return genkan();
  if(id==='tea'&&(p===11||p===14))return hall('floor',['resting','vessel']);
  if(id==='pour'&&p===7||id==='drink'&&p===8)return view('d-empty');
  if(id==='pour'&&(p===8||p>=11)||id==='drink'&&p<=3)return view('d-barley');
  if(id==='pour'&&(p===9||p===10))return hall('face',['front']);
  if(id==='pour'&&p>=4)return genkan(teaView);
  if(id==='thirst'&&p<3)return genkan(teaView);
  if(id==='thirst'&&p===3)return view('d-clear');
  if(id==='story'&&[1,2,4].includes(p)||id==='thirst'&&p===4)return view('rev-cuff');
  if(id==='story'&&p===5)return view('rev-cuff');
  if(pipe(id,p))return view('pipe-window','wide',['nightPipe']);
  if(id==='listen'&&p===3)return hall('wide',['front']);
  if(recollection(id,p))return null;
  if(id==='spring'&&[8,11].includes(p)||paw(id,p))return genkan(teaView);
  if(id==='weather'&&p>=7)return hall('wide',['rear','vessel']);
  if(id==='curse'&&p===7)return hall('face',['front']);
  if(isEyes(id,p))return hall('face',['front','vessel']);
  if(id==='bowl'&&p===6)return view('rev-yard');
  if(id==='bowl'&&[8,10,11,12,13].includes(p))return genkan('wide');
  if(id==='offerDrink'&&p>=3||id==='askPlace')return genkan();
 }
 function camera(x,p,add){
  const cut=add('lensStill');
  if(x.id==='camera'&&(p===8||p===9))return;
  const v=x.id==='photo'?p===1?3:4:x.id==='past'?4:p<8?1:p>=15?3:2;
  cut.style.backgroundImage='url(art/rev-cam'+v+'.webp)';
 }
 function quilt(x,p,add){
  const {id}=x;
  if(id==='morning'&&p>=11&&p<=13){
   if(p===11)add('ngFold');
  }
 }
 function calendar(add){add('sceneCaption','6月9日 — 20日　雨')}
 function propsN(x,add){
  const {id,ptr}=x,p=ptr+1;
  if(id==='camera'&&p===3)for(let n=1;n<=4;n++)preload('rev-cam'+n);
  if(phone(id,p))camera(x,p,add);
  if(id==='kitchen'&&p===10)add('ngHair');
  if(id==='kind'&&[4,7].includes(p)&&!prefs.soft)$('world').lastElementChild.animate([{scale:1},{scale:1.035},{scale:1}],{duration:p===4?630:390});
  // The embroidered thread is part of the blanket painting. Follow that one thread.
  if(id==='sleep'&&p===9&&!prefs.soft)zoomTo('53% 67%',1.055);
  if(id==='awake'&&[8,9].includes(p)||id==='asleep'&&[10,11].includes(p)||id==='morning'&&p===1)add('sceneCaption',(id==='morning'?'':'<small>圏外</small>')+'<div>着信履歴</div><strong>0</strong> 件');
  if(cut(id,p))quilt(x,p,add);
  if(id==='kitchen'&&p===1)add('ngCloseDoor');
  if(id==='kitchen'&&p===13)add('ngBlueCloth');
  if(id==='kitchen'&&p===14||id==='spring'&&p===2)calendar(add);
  if(id==='same'&&p===3)add('ngShade');
  
  if(id==='closeWindow'&&(p===2||p===7))add('ngSash');

 }
 registerScenePass({shot:shotN,setting:settingN,props:propsN});
})();
