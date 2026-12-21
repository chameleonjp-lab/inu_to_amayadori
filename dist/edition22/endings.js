'use strict';
// Each ending has its own point of view. In particular, never show the outside
// of a phone to a character who hasn't yet discovered that she is inside it.
(()=>{
 const num=id=>/^bad\d+$/.test(id)?Number(id.slice(3)):0;
 const scene=(base,view='wide',parts=[])=>({base,view,parts,focus:''});
 // One viewpoint per beat.
 const stills={
  'bad2.3':'d-sesame','bad2.4':'d-sesame','bad2.19':'rev-cam3','bad2.20':'rev-cam3',
  'bad2.21':'rev-cam3','bad2.22':'rev-cam3','bad3.17':'end3',
  'bad4.8':'rHall','bad6.4':'d-hook','bad6.9':'current',
  'bad7.2':'rev-child','bad7.6':'d-planks','bad7.11':'rev-grown',
  'bad8.3':'sun-lap','bad8.4':'rev-mouth1','bad8.18':'rev-mouth2','bad8.19':'rev-mouth2',
  'bad9.18':'d-stairs','bad9.19':'d-stairs','bad9.21':'d-stairs',
  'bad10.1':'bLight','bad10.5':'bLight','bad10.16':'bLight','bad10.19':'bLight',
  'bad11.2':'rev-cheek','bad11.8':'d-double','bad11.15':'d-thread','bad11.26':'d-thread',
  'bad12.8':'d-redboots',
  'bad14.11':'d-touch','bad14.23':'d-touch'
 };
 function finalArt(x){
  if(!num(x.id))return;
  const i=x.ptr+1;
  if(x.id==='bad4'&&(i<=4||i>=12))return 'd-list18';
  if(x.id==='bad8'&&i>=5&&i<=8)return 'rev-mouth1';
  if(x.id==='bad12'&&(i>=24&&i<=26||i>=30&&i<=32))return 'd-cuff';
  if(x.id==='bad13'&&i<=15)return i<=3?'d-stairs':i<=5||i===10||i>=14?'bFoot':i===6?'d-fork':'d-planks';
  return stills[x.id+'.'+i];
 }
 function shot(x,a){
  const frame=finalArt(x);if(frame)return frame;
  const i=x.ptr+1;
  switch(num(x.id)){
   case 1:if(i===15||i===30)return 'd-slit';break;
   case 2:
    if(i<=6||i===14||i===16||i===17||i===28)return 'rev-ceiling';
    if(i===12||i===13)return 'vertical';
    if(i===15||i===29||i===30)return 'rev-cam3';
    if(i>=18&&i<=22)return 'gouges';
    break;
   case 3:if(i<=11)return 'rev-rock';if(i===26||i===27)return 'd-crevice';break;
   case 4:return 'rHall';
   case 5:if(i===13)return 'd-stairs';if(i>=16)return 'current';break;
   case 6:if(i===9)return 'current';break;
   case 7:if([3,4].includes(i))return 'rev-child';if(i===12)return 'rev-grown';break;
   case 8:if(i<=3)return 'sun-lap'; if(i<=19)return 'd-seat';return i<26||i>=29?'rev-mouth3':'rev-mouth4';
   case 9:if(i===29)return 'd-pot';break;
   case 10:
    // The cloth covers the outlet twice. No view of the room, even on replay.
    if(i===13||(i>=27&&i<=29))return 'black';
    if(i===30||i===31)return 'finger';
    if(i>=20&&i<=22)return 'end10';
    break;
   case 11:if(i>=3&&i<=7)return 'rev-cheek';break;
   case 12:if(i>=35)return 'rev-cam1';break;
   case 14:
    if(i===9||i===10)return 'd-hallway';
    if(i>=13&&i<=16||i===22||i===23)return 'd-touch';
    if(i===18||i===19)return 'house-mother';
    if(i>=29)return 'rev-doorway';
    if(i<=8||i===25||i===26||i===27)return 'rev-pair';
  }
 }
 function setting(x,a,r){
  if(finalArt(x)){
   if(a==='d-sesame')return null;
   if(a==='d-cuff')return scene(a,[1.29,59,55]);
   if(x.id==='bad9')return scene(a,[1.03+.035*(x.ptr-17),50,72]);
   return scene(a);
  }
  const i=x.ptr+1;
  switch(num(x.id)){
   case 2:if(i>=7&&i<=13)return scene('house-entrance',[1.22,50,44],['front']);break;
   case 3:if(a==='d-crevice'){
    if(i>=22&&i<=31)return scene(a,[1.22,16,65]);
    if(i<=14||i>=32)return scene(a,[1.22,80,58]);
   }break;
   case 4:if(i<5||i>7)return scene(a,[1.18,52,41]);break;
   case 5:if(i>=11&&i<=12)return scene('house-downhill','pail',['evacuees','flood']);break;
   case 6:if(i===21||i===22)return scene('d-ring',i===22?[1.22,54,65]:'wide');break;
   case 8:return scene(a,i>=29?[1.32,21.5,79]:'wide');
   case 9:
    if(i===14||i===15||i===16)return scene('house-entrance','wide',['opening','front']);
    if(i===30)return scene('house-downhill','wide',['front']);
    break;
   case 10:if([2,5,11,14,16,19,23,30,31].includes(i))return scene(a);break;
   case 11:
    if(i>=3&&i<=7)return scene('rev-cheek');
    if(i>=8&&i<=11||i>=20&&i<=24)return scene('d-double');
    if(i>=12)return scene('house-corridor','reverse',[x.flags.bed?'cushions':'mat',...(i<=30?['front']:[])]);
    break;
   case 12:
    if(i>=35)return scene(a,[1.22,51,56]);
    if(r){
     const parts=r.parts.filter(b=>!(b==='sleeve'&&i>=6&&i<24));
     if(i>=18&&i<=21)parts.push('front');
     return {...r,view:i>=16&&i<=21?'wide':i>=24?[1.32,54,48]:r.view,parts};
    }break;
   case 13:if(i===16)return scene('house-entrance',[1.33,50,92]);break;
   case 14:
    if(i===18||i===19)return scene('house-mother',[1.22,38,70]);
    if(i===9||i===10)return scene('d-hallway',[1.22,50,76]);
    if(i===13||i===14||i===15||i===16)return scene('d-touch',[1.22,52,37]);
    break;
  }
 }
 function props(x,add){
  if(!num(x.id))return;
  const i=x.ptr+1;
  const fx=name=>add('bx-'+name);
  switch(x.id){
   case 'bad1':
    if(i===15||i===16)fx('glint');
    if(i===19||i===20||i===33)fx('water');
    break;
   case 'bad2':if(i===30)fx('dim');break;
   case 'bad3':
    if(i===11||i===12)fx('beam');
    if(i===26)fx('steam');
    break;
   case 'bad4':
    if(i===3||i===4||i>=12)add('sceneCaption','1,00<span class="lastDigit">1</span>');
    break;
   case 'bad12':if(i>=35&&i<=37)fx('steam');break;
  }
 }
 registerScenePass({shot,setting,props});
})();
