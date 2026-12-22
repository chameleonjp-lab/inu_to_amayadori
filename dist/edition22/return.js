'use strict';
// Keep the photographed home and village on the same camera as the first night.
(()=>{
 const room=(base,view='wide',parts=[],focus='')=>({base,view,parts,focus});
 const hall=(view,parts=[],focus='')=>room('house-entrance',view,parts,focus);
 // The receiver and tin have dedicated full illustrations.
 const dock=()=>room('d-handset');
 const tin=()=>room('d-tin');
 const firstNight=(f,phone)=>room('house-corridor',phone?'phone':'quilt',[f.bed?'cushions':'mat','listeningDog','night']);
 function shot(x,a){
  const {id,flags:f}=x,p=x.ptr+1;
  switch(id){
   case 'gift':
    if(p===4)return 'vertical';
    if(p===18)return 'phone-touch';
    if(p===62)return 'bed-phone';
    break;
   case 'promise':if(p===5||p===6||p===17)return 'vertical';break;
   case 'leave':if(p===10)return 'mHands';break;
   case 'broadcast':if(p===7)return 'end6';break;
   case 'noon':
    if([4,5,11].includes(p))return 'd-tin';
    if([8,9,10,12].includes(p))return 'rev-child';
    break;
   case 'bell':
    if(p<=3)return 'd-fork';
    if(p===7)return 'aCurtain';
    if(p===10||p===11)return 'd-planks';
    break;
   case 'run':
    if(p===3)return 'd-stairs';
    if(p===8)return 'aCurtain';
    if(p>=16&&p<=18)return 'rev-bridge';
    if(p>=20&&p<=21)return 'd-board';
    if(p>=24)return 'd-bolts';
    break;
   case 'truck':
    if(p>=2&&p<=8)return 'rev-truck';
    if(p>=9&&p<=25)return 'rev-wettruck';
    if(p===27)return 'd-seat';
    if(p===30)return 'rev-splinter';
    break;
   case 'tell':if(p===28)return 'sun-lap';break;
   case 'lost':
    if(p===9||p===10)return 'rev-splinter';
    if(p>=11&&p<=16)return 'sun-lap';
    if(p===23)return 'd-sesame';
    break;
   case 'calls':if(p===26)return 'phone-touch';break;
   case 'mom':
    if(p===13||p===14)return 'eaves';
    if(p===20||p===21)return 'house-mother';
    break;
   case 'town':
    if(p>=4&&p<=6)return 'bank';
    if(p===7)return 'd-peaks';
    if(p>=8)return 'd-police';
    break;
   case 'homeAgain':
    if((p<=3&&p>=2)||p===5)return 'parents';
    if(p===4)return 'rev-shoe';
    if(p===8||p===9||p===10||p===11||p===12)return 'd-touch';
    if(p===13)return f.rice?'d-pinches':'tea-bowl';
    if(p===14)return 'house-mother';
    break;
   case 'years':
    if(p===5)return 'paper';
    if(p>=7&&p<=10)return 'd-police';
    break;
   case 'echo':if(p>=7)return 'rEmpty';break;
   case 'vow':
    if(p===20)return 'rev-hair';
    if(p===6||p===16)return;
    if(p===21||p===22)return 'end14';
    if(p<=12||p>=34)return 'rEmpty';
    if(p>=13)return 'flat';
    break;
   case 'remember':
    if(p===6)return 'house-mother';
    if(p===4||p===5)return 'rev-matroom';
    if(p>=9)return 'phone-touch';
    break;
   case 'another':
    if(p===2||p===3)return 'house-mother';
    if(p===4||p===5||p>=10&&p<=15)return 'rev-call';
    if(p>=6&&p<=21)return 'rev-listen';
    if(p>=22)return 'r32-pair';
    break;
   case 'keep':return 'rev-pair';
   case 'confide':return [5,7,8,9,12,13].includes(p)?'d-hallway':'rev-pair';
  }
 }
 function setting(x,a,plan){
  const {id,flags:f}=x,p=x.ptr+1;
  switch(id){
   case 'gift':
    if((p<6&&p!==4)||(p>=22&&p<=24))return hall('floor',['resting']);
    if(p===4)return hall('face',['front']);
    if(p===10)return hall('floor',['shoes','front']);
    if([25,26,32,33,34,38].includes(p))return hall([1.32,52,83]);
    if(p===18)return firstNight(f,true);
    if([43,46,47,53].includes(p))return hall('latch',[],'receiver');
    if(p===51||p===58)return hall('face',['front'],'portable');
    if(p===62)return hall('wide',['front','mobile']);
    break;
   case 'cede':
    if(p<=6)return hall('latch',[],'receiver');
    if(p>=29)return room('house-downhill','stairs');
    break;
   case 'promise':
    if(p===18)return hall('near',['front']);
    break;
   case 'leave':
    if(p===1||p===2)return hall('shoe',['shoes']);
    if(p===5||p===6)return tin();
    if([7,8,9,11,12,13].includes(p))return dock();
    break;
   case 'phone':
    if(p===1)return dock();
    if(p===21||p===22)return hall('wide',['opening']);
    if(a==='d-handset')return hall('latch',[],'receiver');
    if(p===12)return hall('wide',['opening']);
    break;
   case 'broadcast':
    if([1,2,5].includes(p))return hall('wide',['opening']);
    if(p===3||p===4)return room('house-downhill','stairs');
    break;
   case 'noon':if(a==='d-tin')return [6,7,13].includes(p)?hall('shelf'):tin();break;
   case 'run':if(p===1||p===2)return tin();break;
   case 'truck':
    if(p===2)return room(a,[1.22,34,52]);
    break;
   case 'lost':if(p>=11&&p<=16)return room('sun-lap');break;
   case 'tell':if(p===28)return room('sun-lap');break;
   case 'calls':if(p===26)return firstNight(f,true);break;
   case 'mom':
    if(p===4)return room('r32-mist',[1.28,43,59]);
    if(p===5||p===6)return firstNight(f,f.asleep);
    if(p===13||p===14)return room('house-downhill','wide',['far']);
    break;
   case 'homeAgain':
    if(p<=13&&p!==6&&p!==7)return p===13&&!f.rice?room('tabletop'):null;
    if(p===6||p===7)return room('parents');
    break;
   case 'town':if(p===7)return room('d-peaks',[1.22,58,38]);break;
   case 'years':if(p>=7&&p<=10)return room('d-police',[1.22,53,62]);break;
   case 'echo':if(a==='rEmpty')return room(p>=16&&p<=19?'r32-seep':'rEmpty',[1.22,57,53]);break;
   case 'vow':
    if(a==='rEmpty')return room('rEmpty',[1.22,49,50]);
    if(a==='flat')return room('flat',[1.22,45,66]);
    break;
   case 'remember':if(p>=9)return firstNight(f,true);break;
   case 'another':if(p===1)return firstNight(f,!!f.asleep);break;
   case 'keep':return null;
   case 'confide':if(a==='d-hallway')return room(a,[1.22,50,76]);break;
  }
 }
 const phone=(add,text)=>{if(text)add('sceneCaption',text)};
 function props(x,add){
  const {id,flags:f}=x,p=x.ptr+1;
  const stamp=t=>add('sceneCaption',t);
  switch(id){
   case 'gift':
    if([32,33,34,38].includes(p)){
     if(p!==34)add('rtShoe '+(p===33?'rtLift':''));
    }
    if(p===63)add('capture','<span>6月19日　金曜日</span><b>既読</b>');
    break;
   case 'cede':
    if(p===29)stamp('11:12');
    if(p===30)add('rtBoot');
    break;
   case 'leave':
    if(p===3)stamp('11:05');
    if(p===13)add('sceneCaption','集会所');
    break;
   case 'phone':
    if(p===1)add('sceneCaption','集会所');
    break;
   case 'broadcast':
    if(p===2)phone(add,'圏外');
    if(p===4)stamp('11:08');
    if(p===6)stamp('11:20');
    break;
   case 'noon':
    if(p===6)stamp('11:09');
    if(p===14)stamp('11:13');
    break;
   case 'bell':
    if(p===2||p===3)add('rtShoe rtMud');
    if(p===4)stamp('11:25');
    if(p===5)stamp('11:48');
    if(p===9)stamp('11:59');
    break;
   case 'run':
    if(p===4)stamp('11:05');
    if(p===5)stamp('11:17');
    if(p===7)stamp('11:40');
    if(p===9)stamp('11:51');

    if(p===17)add('rtBubble');
    if(p===26)stamp('11:58');
    break;
   case 'truck':
    if(p>=20&&p<=25)add('rtCloth');
    if(p===25)stamp('12:00');
    break;
   case 'tell':
    if(p===28)add('rtCloth');
    break;
   case 'lost':
    if(p>=11&&p<=16)add('rtCloth');
    if(p===23)add('capture','<span>6月19日　金曜日</span><b>既読</b>');
    break;
   case 'calls':
    if(p===3)stamp('12:16');
    if(p>=4&&p<=6)phone(add,'お母さん'+(p>=5?'<small>既読</small>':'')+(p===6?'<b>そこ、電話できる？</b>':''));
    // One date per line. Do not show later messages on the preceding page.
    if(p>=17&&p<=20)stamp(['6月12日','6月19日','6月20日','6月21日'][p-17]);
    break;
   case 'mom':
    if(p===2)stamp('12:20');
    break;
   case 'town':
    break;
   case 'homeAgain':
    if(p===13&&!f.rice)add('rtRiceBowl');
    if(p===17)add('rtFabric');
    if(p===23)add('rtThrow');
    break;
   case 'years':
    if(p===5)add('sceneCaption','お名前　電話番号');
    if(p===13)phone(add,'そこ、隠したね');
    break;
   case 'echo':
    if([7,9,12].includes(p))add('rtPress rtVoice');
    break;
   case 'vow':
    if(p===3||p===5||p===35||p===44||p===45)add('rtPress');
    if(p===8)add('rtStream');
    if(p===21){const v=$('props').querySelector('.incoming');if(v)v.innerHTML='<small>着信</small>お母さん'}
    break;
   case 'remember':if(p===4)add('rtBlanket');break;
   case 'another':
    if(p>=6&&p<=9)phone(add,p===6?'36:59':'うちの子の家　37分');
    break;
   case 'keep':
    if(p>=12)add('rtCover');
    break;
   case 'confide':
    if([7,8,9,12,13].includes(p))add('rtSeep');
    break;
  }
 }
 registerScenePass({shot,setting,props});
})();
