'use strict';
// A chapter is a pure function of the current page and the choice flags.
// Moving backwards rebuilds the same props (including the photographed plate).
(()=>{
 const entryPlan=(view,parts='',focus='')=>({base:'house-entrance',view,parts:parts.split(' ').filter(Boolean),focus});
 const yard=(s,p)=>s==='door'&&(p===4||p===5||p===49)||s==='wet'&&p>=23&&p<=26;
 const paw=(s,p)=>s==='door'&&p>=40&&p<=45||s==='wet'&&(p<=4||p===17);
 const palms=(s,p)=>s==='rice'&&(p===2||p===4||p===10)||s==='ate'&&(p===1||p===2||p===6);
 const chain=(s,p)=>s==='door'&&p===1||s==='wet'&&p>=5&&p<=11||s==='lock'&&p===6;
 function shot(x,a){
  const s=x.id,p=x.ptr+1;
  if((s==='door'&&p===32)||(s==='lock'&&((p>=7&&p<=15)||(p>=18&&p<=20))))return 'r32-slit';
  if((s==='machine'&&p>=23&&p<=27)||(s==='wellCheck'&&(p===16||p===17)))return 'r32-tap';
  if(yard(s,p))return 'rev-yard';
  if(palms(s,p))return 'rev-palms';
  if(paw(s,p))return 'rev-brace';
  if(a==='d-laptop')return 'rev-pc';
  if(chain(s,p))return s==='wet'&&p<11?'d-chain':'latch';
  if(s==='rice'&&[8,9].includes(p))return 'rev-fists';
  if(s==='door'&&p>=28&&p<=32)return 'd-slit';
  if(s==='door'&&p===6)return 'current';
  if(s==='lock'&&p<=4)return 'latch';
  if(s==='lock'&&p===22)return 'd-slit';
  if(s==='dry'&&p>=2&&p<=7)return 'vertical';
  if(s==='wait'&&p<=3)return 'rPaws';
  if(s==='peg'&&p===5)return 'rev-child';
  if(s==='tie'&&p<=3)return 'tagwood';
  if(s==='tie'&&p>=7&&p<=11)return 'vertical';
  if(s==='tie'&&p===12)return 'mDoor';
  // The original opening plate contains four pieces. By now only one remains.
  if(s==='food'&&(p===6||p===7))return 'd-riceFull';
  if(s==='food'&&(p===10||p===11))return 'vertical';
  if(s==='machine'&&p===1)return 'rCut';
  if(s==='flight'&&p===12)return 'd-sesame';
  if(s==='flight'&&(p===13||p===14))return 'house-downhill';
  if(s==='wellCheck'&&[3,6].includes(p))return 'finger';
  if(s==='wellCheck'&&p>=9&&p<=11)return 'finger';
  if(s==='well'&&p>=7)return [8,9].includes(p)?'finger':'sink';
  if(s==='computer'&&p===13)return 'd-before';
  if(s==='computer'&&p===14)return 'rev-shoe';
  if(s==='computer'&&p===15)return 'mDoor';
 }
 function setting(x,a,plan){
  const s=x.id,p=x.ptr+1;
  if(chain(s,p)||s==='lock'&&p<=4)return {base:a,view:'wide',parts:[],focus:''};
  if(paw(s,p))return null;
  if(s==='wet'&&p>=12&&p<=16)return entryPlan([1.22,52,40],'crack opening');
  if(s==='wet'&&p===19)return entryPlan('wide','opening front');
  if(s==='towel'&&p>=5||s==='dry'&&p===1)return {base:'d-towelback',view:'wide',parts:[],focus:''};
  if(s==='dry'&&p===8)return entryPlan([1.22,77,65]);
  if(s==='peg'&&p<=3)return entryPlan([1.22,78,55]);
  if(s==='peg'&&p===12)return entryPlan('wide','front');
  if(s==='food'&&p===1&&x.flags.tagBack)return entryPlan('pot','string');
  if(s==='food'&&p===8||s==='computer'&&p===7)return entryPlan('near','front');
  if(s==='tie'&&p>=7&&p<=11)return entryPlan('face','front');
  if(s==='food'&&p===19||s==='turn'&&p===9)return {...plan,view:[1.32,50,45]};
  if(s==='food'&&p===17)return entryPlan('floor','front vessel');
  if(s==='machine'&&p>=10&&p<=12)
   return {base:'house-kitchen',view:[1.22,61,73],parts:[],focus:''};
  if(s==='wellCheck'&&p===14)return entryPlan('wide','front');
  if(s==='flight'&&p===11)return entryPlan('shelf','','receiver');
  if(s==='computer'&&p===15)return entryPlan([1.22,27,71],'shoes');
  if(s==='close'&&p>=4)return entryPlan('wide','front computer');
 }
 function props(x,add){
  const s=x.id,p=x.ptr+1,world=$('world').lastElementChild;
  const k=name=>$('props').querySelector('.'+name);
  const prop=(name,body='')=>add('f22-'+name,body);
  const swing=(selector,frames,ms=660)=>{
   if(prefs.soft||!prefs.dogMotion)return;
   const el=world?.querySelector(selector);if(el?.animate)el.animate(frames,{duration:ms,easing:'ease-in-out'});
  };
  if(s==='outside'){
   prop('edge');
   if(p===3)swing('.rearDog',[{rotate:'0deg'},{rotate:'2deg',scale:'1 1.025'},{rotate:'0deg'}],410);
   if(p===4||p===5)prop('tailRain');
  }
  if(s==='orient'&&p>1)prop('breath');
  if(yard(s,p)){
   if(s==='door'){
    prop('highWater'+(p===49?' f22-lastStep':''));
   }
  }
  if(paw(s,p)){
   // Use the same strip of the threshold in every shot so that a change
   // in the position of the paw and one in the water can be read together.
   const firm=s==='door'&&(p===41||p===44||p===45)||s==='wet'&&(p===3||p===4);
   const slipped=s==='door'&&(p===42||p===43)||s==='wet'&&(p<=2||p===17);
   prop('glass');
   if(!prefs.soft){
    if(slipped)world.animate([{translate:'0 0'},{translate:'3% 1%'},{translate:'2% 0'},{translate:'0 0'}],{duration:670});
    if(firm&&p!==45||p===40)world.animate([{translate:'0 -5%'},{translate:'0 0'}],{duration:350});
   }
  }
  if(s==='door'){
   if(p===36||p===46||p===52)swing('.earShadow',[{translate:'0 0'},{translate:p===46?'0 -11%':'0 8%'},{translate:'0 0'}]);
  }
  if(s==='lock'){
   if(p<=4)prop('fallen');
   if(p===14&&world?.animate&&!prefs.soft)world.animate([{translate:'0'},{translate:'2% 0'},{translate:'-1% 0'},{translate:'0'}],{duration:1160});
   if(p===21||p===22)prop('submerge');
  }
  if(s==='wet'){
   if(p>=40)prop('paper');
  }
  if(s==='dry'&&p===8||s==='wait'&&p===11)prop('roll');
  if(s==='wait'&&p>=4&&p<=11)prop('paper');
  if(s==='peg'&&p<=3)prop('rod'+(p===3?' f22-turned':''));
  if(s==='tie'&&p>=7&&p<=11)prop('collar');
  if(s==='food'){
   if(p===12)k('flashSpot')?.remove();
  }
  if(s==='machine'){
   if(p>=23&&p<=27)prop('bead'+(p===27?' f22-reverse':''));
   if(p===30)prop('rag');
  }
  if(s==='wellCheck'){
   if(p===2)prop('rag f22-liftCloth');
   if(p===16||p===17){prop('spoutBubble');prop('spoutBubble f22-extra')}
   if(p>=18)prop('rag');
  }
  if(s==='well'&&p<4)prop('rag');
  if(s==='flight'){
   if(p===2)prop('rag');
   if(p===13||p===14)prop('runoff');
  }
  if(s==='computer'&&p>=21||s==='teach'&&p!==9||s==='close'&&p<4){
   if(s==='teach'&&p===5&&k('candidate'))k('candidate').textContent='もり';
   if(s==='teach'&&p>=11||s==='close'&&p>=2)prop('loading');
  }
 }
 registerScenePass({shot,setting,props});
})();
