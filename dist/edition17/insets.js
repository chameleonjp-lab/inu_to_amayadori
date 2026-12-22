'use strict';
// Voluntary, untimed close-ups. The object and the accessible controls share
// one state. No camera, phone, microphone, or device data is accessed.
const insets=(()=>{
 const pages={
  'start/9':['plate','このまま撮る','皿を回す','mPlate'],
  'tag/1':['tag','話を続ける','札を返す','pot-tag'],
  'quilt/0':['quilt','耳を澄ます','布団に触れる','quilt-morning'],
  'flood/3':['height','窓を離れる','立つ','rHill'],
  'work/12':['paper','広報紙を読む','卓を支える','table-leg'],
  'dig/3':['date','話を続ける','日付を照らす','mPaper'],
  'dig/14':['pipe','耳を当てる','金具に触れる','pipe-window'],
  'letters/0':['word','続きを聞く','左端','pane'],
  'hot/0':['ridge','岩を調べる','写真を重ねる','summit'],
  'promise/9':['door','戸を開ける','引き戸を引く','mDoor'],
  'run/3':['path','先を見る','道をたどる','chart'],
  'calls/1':['sent','返事を見る','写真を開く','mPlate'],
  'calls/7':['call','電話する','母','clear-road'],
  'town/7':['ticket','日付を見る','控えを重ねる','paper'],
  'homeAgain/10':['pillow','顔を埋める','枕に触れる','rEmpty'],
  'homeAgain/19':['ring','電話に出る','母','mMother']
 };
 const assets=[...new Set([...Object.values(pages).map(p=>p[3]),'highland','mPillow','finger','portrait','bMark','summit'])];
 let obj=null,timer=0,obs=null,beforeLeave=null,clean=null;
 function clear(){
  if(clean)clean();clean=null;clearTimeout(timer);obs?.disconnect();obs=null;obj?.remove();obj=null;beforeLeave=null;
 }
 function mount(s){
  const entry=pages[s.id+'/'+s.ptr],ahead=pages[s.id+'/'+(s.ptr+1)];
  if(ahead)preload(ahead[3]);
  if(!entry||!$('next'))return;
  let [kind,cap,tool,key]=entry;
  const owner=s.id,index=s.ptr,next=$('next');preload(key);if(kind==='pipe')preload('finger');
  const phone=kind==='call'||kind==='ring',readOnly=kind==='sent';
  const box=document.createElement('section');obj=box;
  box.className='object13 '+kind;box.setAttribute('aria-label',tool);
  const word='むかし、とある村にね。';
  let flip=false,a=0,b=word.length-1,selected='',p=0,busy=false,finger=null,angle=Number(s.flags.plateAngle)||0;
  const img=n=>'<img draggable="false" alt="" src="art/'+n+'.webp">';
  const drawings={
   plate:'<i class="dish13"></i><span class="focus13"></span>',
   sent:'<i class="dish13"></i><b class="seenPhoto">既読</b>',
   tag:'<div class="label13"><span>飼い主のお名前<br>＿＿＿＿＿＿<br>ご住所<br>＿＿＿＿＿＿</span></div>',
   quilt:'<i class="breath13"></i>',
   height:'<i class="view13"></i><i class="roof14"></i><i class="frame13"></i>',
   paper:'<i class="leg14"></i><i class="plateRim14"></i><div class="slip13">有湯村だより<br>温泉引き込み工事<br><b>試験日　6月9日</b></div>',
   date:'<div class="notice13">広報紙　6月9日<br>試験の予定</div><div class="notice13 stamp13">6月9日　試験実施<br>同日、作業中断</div>',
   pipe:'<i class="joint14"></i><i class="wave13"></i><i class="wave13 late13"></i>',
   word:'<div class="line13x">'+Array.from(word,(c,i)=>'<i style="--delay:'+((s.flags.askedAgain?word.length-1-i:i)*54)+'ms">'+c+'</i>').join('')+'</div>',
   ridge:'<div class="photo13">'+img('summit')+'</div><div class="photo13 recent13">'+img('highland')+'</div>',
   door:'<i class="door13"></i><i class="doorHandle14"></i>',path:'<svg class="path13" viewBox="0 0 302 302" preserveAspectRatio="xMidYMid slice"><path d="M47 239 Q60 237 78 232 Q103 226 89 199 C75 186 77 167 111 162 L138 157 L216 157 Q230 155 253 140" stroke="#23180e" stroke-opacity=".55" stroke-width="6" fill="none"/><path pathLength="1" d="M47 239 Q60 237 78 232 Q103 226 89 199 C75 186 77 167 111 162 L138 157 L216 157 Q230 155 253 140" stroke="#ffcf78" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="1"/></svg>',
   call:'<b class="receiver13">母</b>',ring:'<b class="receiver13">母</b>',
   ticket:'<div class="notice13">お客様控え<br>5月24日　発送</div><div class="notice13 stamp13">乗車券<br>6月21日　発行</div>',
   pillow:'<i class="dent13"></i><i class="crease14"></i>'
  };
  box.innerHTML='<div class="object-view" role="img" aria-label="'+tool+'">'+drawings[kind]+'</div><output aria-live="polite"></output><div class="actions13"></div>';
  $('play').insertBefore(box,page);
  let view=box.firstElementChild,output=box.querySelector('output'),actions=box.lastElementChild;
  view.style.setProperty('--art13','url("art/'+key+'.webp")');
  next.textContent=cap;
  const set=(k,v)=>box.style.setProperty('--'+k,String(v));
  function fit(){
   if(!box.isConnected)return;
   let top=Math.max(60,document.querySelector('header').getBoundingClientRect().bottom+5);
   let floor=Math.min(page.getBoundingClientRect().top-36,($('speaker').hidden?Infinity:$('speaker').getBoundingClientRect().top-6)||Infinity);
   if(floor<=top)floor=page.getBoundingClientRect().top-38;
   if(floor-top<122)top=Math.min(top,Math.max(50,floor-122));
   box.style.top=top+'px';box.style.height=Math.max(0,floor-top)+'px';
   box.classList.toggle('short13',floor-top<182);box.classList.toggle('tiny13',floor-top<106);
  }
  fit();obs=new ResizeObserver(fit);obs.observe(page);obs.observe($('play'));requestAnimationFrame(fit);
  let resetAudio=()=>{};
  const alive=()=>box.isConnected&&state===s&&s.id===owner&&s.ptr===index;
  const status=t=>{if(output.textContent!==t)output.textContent=t};
  const sound=n=>{if(n)foley.play(n)};
  function paint(v,speak=true){
   p=Math.max(0,Math.min(v,1));set('p',p);box.classList.toggle('used13',p>.5);
   switch(kind){
    case 'plate':case 'sent':set('spin',angle+'deg');status(readOnly?(p?'送った日のまま':'金曜の晩ご飯'):'縁をなぞると皿が回る');next.textContent=angle&&!readOnly?'この向きで撮る':cap;break;
    case 'tag':box.querySelector('.label13 span').innerHTML=p>.5?'迷子を見つけた方へ<br>必ず有湯村まで<br>お届けください':'飼い主のお名前<br>＿＿＿＿＿＿<br>ご住所<br>＿＿＿＿＿＿';status(p>.5?'裏':'表');break;
    case 'quilt':status(p?'……布団も止まった':'ふくらんで、沈む');break;
    case 'height':status(p>.5?'山のてっぺんが桟の上に出た':'山のてっぺんは、桟の下にある');tools[0].textContent=p>.5?'座る':'立つ';break;
    case 'paper':box.classList.toggle('lifted14',p>.08);status(p===0?'脚の下に紙がある':p<.95?'折り目に爪の跡':'雨の降り始めと同じ日');tools[0].textContent=p===0?'卓を支える':p<.95?'紙を引き抜く':'紙を戻す';break;
    case 'date':status(p>.5?'最初の傘も、同じ日だ':'広報紙と工事のお知らせ');break;
    case 'ticket':status(p>.5?'たった28日。':'荷物の控えと切符');break;
    case 'pipe':box.classList.toggle('touchPipe14',p>.45);status(p?'こん、こん。指先が震える':'管の中で、何かが鳴る');break;
    case 'word':box.classList.toggle('chosen13',a!==0||b!==word.length-1);selected=word.slice(a,b+1);Array.from(view.querySelectorAll('i')).forEach((c,i)=>c.classList.toggle('selected13',i>=a&&i<=b));status(a===0&&b===word.length-1?'指でなぞって、言葉を残す':'「'+selected+'」');break;
    case 'ridge':status(flip?'向きが逆だ。戻してみよう':p>.94?'岩の割れ目が重なった':'左は私の写真、右は村の写真');break;
    case 'door':status(p>.9?'外へ続く隙間':'引き戸に指をかける');break;
    case 'path':view.querySelector('path:last-child').setAttribute('stroke-dashoffset',1-p);status(p>.94?'橋を渡って、白い看板へ':'石垣を右へ');break;
    case 'pillow':status(p?'まだ、少しぬくい':'手の形に、布がへこんでいる');break;
    case 'call':status('母の電話番号');break;
    case 'ring':status('着信　母');break;
   }
   if(speak&&!(kind==='paper'&&p<.95))sound(({plate:'rub',tag:'flip',quilt:'cloth',paper:'paper',date:'paper',ticket:'paper',pipe:'pipeTwice',word:'wipe',ridge:'flip',door:'wood',path:'foot',pillow:'cloth',height:'rub',sent:'tapglass'})[kind]);
  }
  const tools=[];
  function button(label,handler){
   const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=e=>{e.stopPropagation();if(!busy&&!finger&&alive()&&ready())handler()};actions.append(el);tools.push(el)
  }
  if(kind==='word'){
   button('左端',()=>{a=a>=b?0:a+1;paint(0)});
   button('右端',()=>{b=b<=a?word.length-1:b-1;paint(0)});
   button('戻す',()=>{a=0;b=word.length-1;paint(0)});
  }else if(!phone)button(tool,()=>activate());
  if(kind==='ridge')button('上下を返す',()=>{flip=!flip;box.classList.toggle('flip14',flip);tools[1].textContent=flip?'元に戻す':'上下を返す';paint(0)});
  if(kind==='plate')button('戻す',()=>{angle=0;paint(0)});
  function activate(){
   if(phone){advance();return}
   if(kind==='plate')angle=(angle+45)%360;
   if(kind==='paper')paint(p===0?.35:p<.95?1:0);
   else paint(p>.5?0:1);
   if(kind==='pipe'&&p){
    clearTimeout(timer);timer=setTimeout(()=>{if(alive()){paint(0,false);status('指を引いても、金具だけが震えている')}},790)
   }
   if(kind==='quilt'&&p){
    clearTimeout(timer);timer=setTimeout(()=>{if(alive()){box.classList.remove('used13');status('私より先に、向こうが吸った');sound('breath');p=0}},prefs.soft?600:1550)
   }

  }
  const pos=e=>{const r=view.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
  const chooseLetter=x=>Math.max(0,Math.min(word.length-1,Math.floor((x-.055)/.89*word.length)));
  view.onpointerdown=e=>{
   if(!ready()||busy||finger||e.button!==0||!e.isPrimary)return;
   const [x,y]=pos(e);finger={id:e.pointerId,x,y,p,a,b,angle,which:chooseLetter(x),moved:false};
   view.setPointerCapture(e.pointerId);view.classList.add('held13');
   if(kind==='pipe')paint(1,false);
   if(kind==='quilt')box.classList.add('used13');
  };
  view.onpointermove=e=>{
   if(!finger||e.pointerId!==finger.id)return;
   let [x,y]=pos(e),dx=x-finger.x,dy=y-finger.y;
   if(Math.hypot(dx,dy)<.032&&!finger.moved)return;finger.moved=true;
   if(kind==='plate')angle=Math.round(finger.angle+(Math.atan2(y-.41,x-.48)-Math.atan2(finger.y-.41,finger.x-.48))*180/Math.PI+720)%360;
   if(kind==='word'){a=Math.min(finger.which,chooseLetter(x));b=Math.max(finger.which,chooseLetter(x))}
   paint(kind==='door'||kind==='ridge'?finger.p-dx*1.55:kind==='height'?finger.p-dy*1.9:kind==='path'?Math.max(0,(x-.14)*1.44):kind==='paper'?finger.p===0?.35:finger.p+Math.abs(dx)*1.6:kind==='word'||kind==='plate'?0:1,false)
  };
  function cancel(){
   if(!finger)return;
   a=finger.a;b=finger.b;angle=finger.angle;const q=finger.p;finger=null;view.classList.remove('held13');paint(q,false)
  }
  view.onpointercancel=view.onlostpointercapture=e=>{if(finger?.id===e.pointerId)cancel()};
  view.onpointerup=e=>{
   if(!finger||finger.id!==e.pointerId)return;
   const u=finger;let [x,y]=pos(e);
   if(!ready()||x<-.08||x>1.08||y<-.12||y>1.12){cancel();return}
   finger=null;view.classList.remove('held13');
   if(kind==='word'){if(!u.moved)a=b=u.which;paint(0);return}
   if(!u.moved||phone){if(kind==='pipe')p=0;activate();return}
   if(['quilt','pipe'].includes(kind)){p=0;activate();return}
   paint(kind==='plate'?0:kind==='paper'&&p<.95?.35:kind==='height'?p:p>.5?1:0)
  };
  function suspend(){if(document.hidden)cancel()}
  document.addEventListener('visibilitychange',suspend);
  globalThis.addEventListener?.('blur',cancel);globalThis.addEventListener?.('resize',cancel);sheet.addEventListener?.('focusin',cancel);
  clean=()=>{document.removeEventListener('visibilitychange',suspend);globalThis.removeEventListener?.('blur',cancel);globalThis.removeEventListener?.('resize',cancel);sheet.removeEventListener?.('focusin',cancel);resetAudio()};
  paint(0,false);
  if(kind==='ring'){
   const ring=()=>{if(alive()&&!busy&&!document.hidden&&!sheet.open)sound('ringback')};
   ring();const id=setInterval(ring,2700);resetAudio=()=>clearInterval(id)
  }
  beforeLeave=()=>{
   if(finger||busy)return true;
   if(!alive())return false;
   if(kind==='ridge'&&flip){flip=false;box.classList.remove('flip14');tools[1].textContent='上下を返す';paint(0,false)}
   if(kind==='door'){box.classList.add('exit14');set('p',1)}
   if(kind==='height'){
    const high=p>.5;
    paint(high?0:1);next.disabled=true;busy=true;
    timer=setTimeout(function restore(){
     if(!alive())return;
     if(document.hidden||sheet.open){timer=setTimeout(restore,200);return}
     clearTimeout(timer);
     if(!high)paint(0);
     timer=setTimeout(function endView(){
      if(!alive())return;
      if(document.hidden||sheet.open){timer=setTimeout(endView,200);return}
      next.disabled=false;busy=false;state.ptr++;render()
     },prefs.soft?350:620)
    },prefs.soft?500:910);return true
   }
   if(kind==='word')s.flags.wipedName=word.slice(a,b+1);
   if(kind==='plate'){s.flags.plateAngle=angle;save();status('送信しました');sound('shutter')}
   else if(kind==='call'){status('呼び出し中');sound('ringback')}
   else if(kind==='ring'){status('通話中');foley.stop();sound('switch')}
   else if(kind==='door'){if(p<.9)paint(1)}
   else if(['paper','pillow','path','ticket','ridge','height','date','pipe','tag'].includes(kind)&&p<.9)paint(1);
   else return false;
   busy=true;box.classList.add('done13');next.disabled=true;
   clearTimeout(timer);timer=setTimeout(function complete(){
    if(!alive())return;
    if(document.hidden||sheet.open){timer=setTimeout(complete,160);return}
    next.disabled=false;busy=false;box.classList.remove('done13');
    state.ptr++;render()
   },prefs.soft?240:kind==='plate'?660:kind==='call'?710:phone?240:kind==='door'?1250:['paper','date','ticket','tag'].includes(kind)?1050:640);
   return true
  }
 }
 return {assets,clear,mount,asset:s=>pages[s.id+'/'+s.ptr]?.[3],commit:()=>!!beforeLeave?.()};
})();
