'use strict';
// Visual continuity from the municipal bulletin to the roll call.
// A frame depends only on the current line and the saved viewpoint.
(()=>{
const hall=(view,parts='',focus='')=>({base:'house-entrance',view,parts:parts.split(' ').filter(Boolean),focus});
const phone=(view='door',focus='receiver')=>hall(view,'',focus);
const atFoot=[1.32,50,71],shoes=[1.22,44,80];
const date='6月9日';
const copy='各戸への送湯試験';
const note=(add,text)=>add('sceneCaption',text);
const bubble=(add,kind='')=>add('hi-drop '+kind);
const targeted=new Set('work dig mountain stay porch caller shut welcome bye memory forgot name recall askName nod word letters map address hot threshold god liar liar2 believe resident list'.split(' '));
registerScenePass({
 shot(x,a){
  const {id,flags:f}=x,p=x.ptr+1;
  switch(id){
   case 'work':
    if(p>=11&&p<=18||p===22||p===24||p===25)return 'chart';
    if(p===20)return 'table-leg';
    if(p===32||p===33||p===34)return 'kitchen';
    if(p===35)return 'd-handset';
    break;
   case 'dig':if(p===21)return 'd-after';if(p===23)return 'd-after';if(p===3)return 'latch';if(p===35)return 'd-valve';break;
   case 'mountain':
    if(p===5)return 'd-fork';
    if(p===6)return 'd-clear';
    if(p>=9&&p<13)return 'ascent';
    if(p>=13&&p<=15)return 'rev-depot';
    if(p===16)return 'rev-rock';
    break;
   case 'stay':if(p===20)return 'kitchen';break;
   case 'porch':if(p===13)return 'latch';break;
   case 'shut':if(p===6)return 'eaves';break;
   case 'bye':
    if(p>=4&&p<=6)return ['r32-shelf','r32-shoes','r32-sand'][p-4];
    if(p===13||p===17)return 'wallet';break;
   case 'memory':if(p===5)return 'wet-paw';break;
   case 'forgot':if(p===3&&f.byePick!==1)return 'd-empty';break;
   case 'name':if(p===1)return 'd-planks';if(p===2)return 'chart';break;
   case 'recall':if(p===2||p===9)return 'rev-cuff';break;
   case 'threshold':if(p===6)return 'd-before';if(p===35)return 'vertical';break;
   case 'god':
    if(p===3)return 'wallet';
    if(p===19||p===20)return 'cThroat';
    if(p===52||p===53)return 'mDoor';
    if(p===69)return 'spring';
    if(p===75)return 'd-after';
    if(p===84)return 'd-whiteTree';
    if(p===85)return 'vertical';
    break;
   case 'believe':if(p===14)return 'rHall';if(p===24||p===29)return 'd-towelback';break;
   case 'resident':if([10,13,18].includes(p))return 'guest-shoes';if(p===25)return 'd-fork';break;
   case 'list':if(p===9||p===10)return 'rev-grin';if(p>=5&&p<9)return 'rev-neighbor';if(p>=2&&p<=4)return 'rev-stairs';if(p===11||p===12)return 'rHall';break;
  }
 },
 setting(x,a,plan){
  const {id,flags:f}=x,p=x.ptr+1;
  if(!targeted.has(id))return;
  if(a==='d-handset'&&plan?.focus===''&&!(id==='dig'&&[31,40].includes(p))&&!(id==='stay'&&p===21)&&!(id==='liar'&&p===8))return phone();
  if(id==='work'&&p===20)return {base:'table-leg',view:'wide',parts:[],focus:''};
  if(id==='work'&&p===7)return hall('bowl','front vessel');
  if(id==='dig'&&p===3)return hall(atFoot);
  if(id==='dig'&&p===22||id==='dig'&&p===23||id==='address'&&p>=16&&p<=17||id==='mountain'&&p===1)return {base:a,view:[1.22,67,31],parts:[],focus:''};
  if(id==='hot'&&(p===1||p===2))return {base:a,view:[1.22,67,31],parts:[],focus:''};
  if(id==='dig'&&p===35)return hall('window','shutter');
  if(id==='dig'&&p===36)return {base:'pipe-window',view:'wide',parts:[],focus:''};
  if(id==='dig'&&[37,38].includes(p)||id==='stay'&&[8,9].includes(p)||id==='recall'&&p>=3&&p<=8||id==='askName'&&p===3)return {base:'pipe-window',view:'wide',parts:[],focus:''};
  if(id==='stay'&&[3,4,14].includes(p))return {base:'pipe-window',view:'wide',parts:[],focus:p===14?'portable':''};
  if(id==='work'&&p===9)return {base:'pipe-window',view:'wide',parts:[],focus:''};
  if(id==='dig'&&p===21)return null;
  if(id==='work'&&p===21)return {base:'mPaper',view:'wide',parts:[],focus:''};
  if(id==='recall'&&[2,9].includes(p))return {base:'rev-cuff',view:'wide',parts:[],focus:''};
  if(id==='mountain'&&p>=13&&p<=15)return {base:'rev-depot',view:'wide',parts:[],focus:''};
  if(id==='list'&&p>=2&&p<=10)return {base:a,view:p===9?[1.19,49,58]:'wide',parts:[],focus:''};
  if(id==='mountain'&&p===8)return hall('wide','crack front');
  if(id==='stay'&&p>=5&&p<=13)return phone('window');
  if(id==='stay'&&p===29||id==='porch'&&p>=6&&p<=9)return hall([1.22,58,73],'resting');
  if(id==='porch'&&p===3||id==='god'&&p>=48&&p<=58&&p!==52&&p!==53)return {...plan,base:'house-downhill-still'};
  if(id==='porch'&&p===16)return hall('wide','canopy front');
  if(id==='caller'&&p===6)return hall([1.32,70,36],'canopy sleeve');
  if(id==='caller'&&p===13)return hall('latch','canopy sleeve');
  if(id==='shut'&&p>=7&&p<=10)return hall(atFoot,p===10?'damp':'seep');
  if(id==='welcome'&&p===2)return hall('floor','shoes canopy');
  if(id==='bye'&&p===2)return hall(shoes,'shoes');
  if(id==='memory'&&p===5)return hall([1.22,48,79],'damp');
  if(id==='hot'&&[19,25].includes(p)||id==='threshold'&&[1,35,45].includes(p)||id==='god'&&p===2||id==='believe'&&p===32||id==='resident'&&p===2)return hall([1.22,59,73],'resting');
  if(id==='threshold'&&[34,36,38,39].includes(p)||id==='god'&&p>=15&&p<=18)return hall(atFoot);
  if(id==='god'&&p===5)return hall('wide','front vessel');
  if(id==='god'&&p===45||id==='god'&&p>=52&&p<=53)return hall('wide','crack');
  if(id==='god'&&p===59)return {...plan,view:'wide'};
  if(id==='god'&&p===81)return {base:'d-whiteTree',view:[1.32,78,30],parts:[],focus:''};
  if(id==='god'&&p===82)return {base:'d-whiteTree',view:[1.32,73,44],parts:[],focus:''};
  if(id==='god'&&p===85)return hall('wide','front');
  if(id==='liar2'&&p===15)return hall('wide','opening');
  if(id==='believe'&&(p===24||p===29))return hall('wide','rear');
  if(id==='resident'){
   if([10,13,18].includes(p))return hall(shoes,'shoes');
   if(p===23)return hall('floor','rear shoes');
   if(p===24)return hall('wide','opening departing seep');
   if(p===25)return null;
  }
 },
 props(x,add){
  const {id}=x,p=x.ptr+1;
  if(!targeted.has(id))return;
  const prop=$('props');
  const pageNote=t=>note(add,t);
  switch(id){
   case 'work':
    if(p===26||p===30||p===31)note(add,copy+'<br><b>'+date+'</b>');
    if(p===27)note(add,'6月9日　雨');
    break;
   case 'dig':
    if(p===21){
     prop.querySelector('.stampDate')?.remove();
     note(add,copy+'　'+date+'<br>試験中止後の点検');
    }
    break;
   case 'mountain':
    break;
   case 'stay':
    break;
   case 'porch':if(p===3){add('hi-redirect');add('hi-far-rain')}break;
   case 'memory':
    if(p===6)bubble(add,'fall');
    break;
   case 'recall':
    break;
   case 'askName':
    if(p===6)add('hi-fibre');
    if(p>=7)pageNote('むかし、とある村にね');
    break;
   case 'nod':
    if(p>=3&&p<=4)pageNote(p===3?'と':'とあるむら');
    break;
   case 'word':
    if(p!==5)pageNote(p<3?'むかし、とある、村にね':'とある村');
    break;
   case 'letters':
    if(p===7){add('hi-water','杜');const word=prop.querySelector('.traceChar');if(word)word.innerHTML='<ruby>杜有村<rt>と・ある・むら</rt></ruby>'}
    break;
   case 'map':case 'address':
    if(id==='address'&&p===1)zoomTo('58% 21%',1.18);
    break;
   case 'threshold':
    if(p===36||p===38||p===39)bubble(add,p===38?'burst':'');
    break;
   case 'god':
    if(p===3)note(add,'9時25分');
    if(p>=15&&p<=18)bubble(add,'trembling');
    if(p===23)bubble(add,'pressed');
    if(p>=48&&p<=51)add('hi-far-rain');
    if(p>=54&&p<=58)add('hi-far-rain basin-gap').style.setProperty('--shelter',((x.flags.basinX??.51)*100)+'%');
    if(p===52||p===53)add('basinArt');
    if(p>=54&&p<=59){
     add('basinArt resting').style.setProperty('--basin-x',x.flags.basinX??.51);
    }
    if(p===84)prop.querySelector('.clock')?.classList.add('hi-clock');
    break;
   case 'liar':if(p===8)note(add,'9時45分');break;
   case 'liar2':
    if(p===7||p===13)bubble(add,'speaker');
    break;
   case 'believe':
    if(p===27)bubble(add,'speaker burst');
    break;
   case 'resident':if(p===18)bubble(add,'fall');break;
   case 'list':
    if(p===10)note(add,'10時55分');
    break;
  }
 }
});
})();
