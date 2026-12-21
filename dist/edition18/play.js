'use strict';
const $=id=>document.getElementById(id);
const app=$('app'),stage=$('stage'),sheet=$('sheet'),page=$('page'),homePage=$('home');
const key='amayadori-player-18',oldKey='aritou-three-nights-v1';
const prefs={sound:true,soft:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,dogMotion:true,big:false,tapMode:false,showScore:false,captions:true};
let state=null,record=[],mainRun=null,canStore=true,legacyProgress=false,until=0,noticeTimer,returnTo=null;
const cur=()=>scenes[state.id],current=()=>cur().pages[state.ptr];
const ready=()=>!turning.busy&&!sheet.open&&!document.hidden&&performance.now()>=until;
function guard(ms=230){until=performance.now()+ms}
function loadSave(){
 try{
  const old=JSON.parse(localStorage.getItem(oldKey)||'null');
  legacyProgress=!!old?.state&&!old.state.end;
  const own=JSON.parse(localStorage.getItem(key)||'null'),obj=own||old;
  if(!obj)return;
  for(const name of Object.keys(prefs))if(typeof obj.prefs?.[name]==='boolean'&&(own||name!=='sound'||obj.prefs.soundSet))prefs[name]=obj.prefs[name];
  const raw=Array.isArray(obj.record)?obj.record:[];
  record=[...new Set(raw.filter(v=>Number.isInteger(v)&&v>=1&&v<=15).map(n=>!own&&obj.edition<8&&n===9?15:n))];
  if(own&&validState(own.state))state=own.state;
  if(own&&validState(own.mainRun)&&!own.mainRun.side)mainRun=own.mainRun;
 }catch{canStore=false}
}
function save(){
 try{localStorage.setItem(key,JSON.stringify({edition:18,state,mainRun,record,prefs}));canStore=true}
 catch{canStore=false}
}
function notice(message){
 const t=$('notice');t.textContent=message;t.hidden=false;clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>t.hidden=true,2650);
}
function setWarm(value){app.classList.toggle('warm',value);document.querySelector('meta[name="theme-color"]').content=value?'#aedee5':'#080d13'}
function resetDetail(){
 const el=$('world').lastElementChild;
 if(el){
  el.querySelectorAll('[data-moved]').forEach(item=>{
   for(const k of ['transform','opacity','clip-path','--move'])item.style.removeProperty(k);
   delete item.dataset.moved
  });
  el.style.transform='';el.style.transformOrigin='';el.classList.remove('breathe','tense','highwater')}
 $('props').style.transform='';$('props').replaceChildren();$('hand').className='';
 $('hand').removeAttribute('style');stage.style.removeProperty('--progress')
}
function mode(next){
 stopTurn();dropGesture();quiet();stopLine();resetDetail();guard();$('notice').hidden=true;
 app.dataset.mode=next;
 homePage.hidden=next!=='home';$('play').hidden=next!=='play';$('result').hidden=next!=='end';
 $('status').hidden=next!=='play';$('shareHome').hidden=next!=='home';
 app.classList.remove('impact','ominous','past','cold');app.classList.toggle('still',prefs.soft);app.classList.toggle('big',prefs.big);
 setWarm(next==='home'||next==='play'&&(['start','outside','orient'].includes(state.id)||state.id==='turn'&&!state.ptr));
 if(next!=='play')stopPerformance();
 if(sheet.open)sheet.close();
}
function home(){
 mode('home');setArt(app.clientWidth<app.clientHeight?'sunny-tall':'sunny');
 const available=!!state;
 app.classList.toggle('hasSave',available);
 $('startArea').innerHTML=(available?btn('resume',state.end!=null?'結末に戻る':'つづきから','primary'):'')+
 btn('new','はじめから',available?'secondary':'primary');
 if(available)bind('resume',()=>state.end!=null?ending(state.end):render());
 bind('new',()=>state&&state.end==null?confirmNew():start());
 $('book').innerHTML=ico('book')+'結末帳';$('guide').innerHTML=ico('help')+'遊び方';
 preload('d-sesame');preload('d-noodles');setAudio();
}
function start(){mainRun=null;state=initial();render();if(!canStore)notice('このブラウザでは進行を保存できません')}
function alternate(){
 if(!record.includes(15))return;
 if(!state?.side)mainRun=state;
 state=initial('remember');render()
}
function restoreMain(){
 if(!state?.side)return;
 state=mainRun;mainRun=null;save();
 if(state?.end)ending(state.end);else if(state)render();else home()
}
function render(delta=0){
 mode('play');const n=cur(),p=current(),x=state;
 const line=unpack(p);
 app.dataset.scene=n.id;app.dataset.line=x.ptr+1;
 const outside=['town','years','homeAgain','vow','echo','tell','lost','calls','mom','bad8'].includes(n.id);
 const place=x.side?'もしも':outside?'村の外':n.day+'日目';
 const sub=x.side?'帰って半年後':outside?'':n.id==='start'&&[1,2].includes(x.ptr)?'先週の金曜':n.day===1?'金曜日':n.day===2?'土曜日':'日曜日';
 $('status').innerHTML='<b>'+place+'</b><small>'+sub+'</small>'+(prefs.showScore&&!x.side?'<span>好感度 '+x.score+' / 10</span>':'');
 $('speaker').textContent=line.who==='人面犬'?'いぬ':line.who;
 page.dataset.voice=line.dog?'dog':line.who==='私'?'me':line.who==='母'?'mom':/声|中|放送|立ち上がった|写真/.test(line.who)?'spirit':'other';
 const words=$('words');words.replaceChildren();
 for(const str of line.words.split(/(私、まだ中にいる|誰にも言うなよ|村を閉じる|男の顔だった。|かり、かり。こつ。|板がない。|今度は、私が|まだ、上がっていた。|もうひと口、いるかい|黄色い服の子がいない。|誰かが指を組んだ|今、代わります|戸の内側だ。|ち、ち、ち。)/g).entries()){
  if(str[0]%2&&!app.classList.contains('warm')){const m=document.createElement('em');m.textContent=str[1];words.append(m)}
  else words.append(str[1]);
 }
 words.scrollTop=0;
 controls();subtitle();scenePicture();cueProps();
 if(p.action&&!x.done)placeGesture();
 if(p.action&&x.done)restoredPose();
 $('reading').scrollTop=0;
 setAudio();save();
 if(!p.action||x.done||keyOf()==='bad6.21'||keyOf()==='quilt2')perform(getCue()[0]);
 else if(keyOf()==='bad13.12')perform('floorStep');
 if(delta&&prefs.showScore)notice('好感度 '+(delta>0?'＋':'−')+Math.abs(delta));
 const min=keyOf()==='turn2'?690:keyOf()==='turn6'?620:['neighbor','ring3','signal','nail3','insideDoor','scratch','breathPipe'].includes(getCue()[0])?1020:340;
 guard(p.action&&!x.done?175:Math.max(min,Math.min(550,line.words.length*11)));
}
function restoredPose(){
 // Rebuilding a completed step must not grant another reward or trigger audio.
 if(!gestures[keyOf()])return;
 state.done=false;placeGesture();state.done=true;
 if(gesture){
  gesture.locked=true;gesture.basinX=state.flags.basinX;
  progress(gesture.kind==='spin'&&!state.flags.plateAngle?0:1);
  $('guideRing').hidden=true;stage.classList.remove('operating');
 }
}
function subtitle(){
 const [sound,text]=getCue();
 const off=current().action&&!state.done&&!['bad6.21','quilt2'].includes(keyOf());
 $('subtitle').textContent=text;
 $('subtitle').hidden=!text||off||prefs.sound&&!prefs.captions;
}
function controls(){
 const node=cur(),p=current(),last=state.ptr===node.pages.length-1;
 const rows=last?choices(node,state):[],need=!!p.action&&!state.done,choice=!need&&rows.length>1;
 const ctl=$('controls');ctl.replaceChildren();ctl.hidden=!(need||choice);
 $('count').textContent=(state.ptr+1)+' / '+node.pages.length;
 $('next').hidden=need||choice;
 $('next').innerHTML=last&&typeof node.go==='number'?'結末へ<span></span>':state.done?'先へ<span></span>':'次へ<span></span>';
 $('back').disabled=state.ptr===0&&!state.trail.length;
 if(need){
  const spec=gestures[keyOf()],spin=spec.kind==='spin';
  ctl.className='action';
  const small=document.createElement('small');small.id='gestureHelp';
  small.textContent=prefs.tapMode?'光の輪かボタンをタップ':directions[spec.kind];
  ctl.append(small);
  const row=document.createElement('div');
  if(spin)row.innerHTML=btn('stayPlate','そのまま撮る','option')+btn('act','回して撮る','option');
  else row.innerHTML=btn('act',p.action,'option');
  ctl.append(row);
  bind('act',()=>{if(ready())tapGesture()});if(spin)bind('stayPlate',()=>{if(ready())settle(gesture,false)});
 }else if(choice){
  ctl.className='choices';
  rows.forEach((r,i)=>{
   const b=document.createElement('button');b.className='option';b.textContent=r.label;
   b.onclick=()=>{if(ready())to(i)};ctl.append(b)
  })
 }
}
function to(i){
 const mode=prefs.soft||!prefs.dogMotion||!preloads.turning?.naturalWidth;
 const score=state.score;state=route(state,i,mode);render(state.score-score)
}
function reveal(){state.ptr=1;state.done=false;render()}
function next(){
 if(!ready()||app.dataset.mode!=='play'||(current().action&&!state.done))return;
 if(state.id==='turn'&&state.ptr===0){turnAround();return}
 if(state.ptr<cur().pages.length-1){state.ptr++;state.done=false;render();return}
 if(typeof cur().go==='number'){ending(cur().go);return}
 if(choices(cur(),state).length===1)to(0)
}
function previous(){
 if(!ready())return;
 if(state.ptr>0){
  state.ptr--;state.done=!!current().action;
  if(state.id==='start'&&state.ptr<=4){delete state.flags.plateAngle;state.done=false}
  if(keyOf()==='god16'){delete state.flags.basinX;state.done=false}
  render()
 }else if(state.trail.length)rewind(state.trail.length-1)
}
function rewind(i){state=rewindTo(state,i);render()}
function branchMarks(){return state.trail.map((m,i)=>Number.isInteger(m.c)?i:-1).filter(i=>i>=0)}
function ending(number){
 state.end=number;
 if(number&&!record.includes(number))record.push(number);
 mode('end');save();setAudio();setArt(number===15?'d-hair':shot(state));
 const last=$('result'),survived=number===15;
 const [title,line]=ends[number]||['返さない夜','肩が冷えないように、私は廊下の灯りだけ消した。'];
 last.innerHTML='<section class="finale"><div class="seal">'+(survived?'生還':number?'凶':'別編')+'</div><div class="endNo">'+(survived?'TRUE END':number?'BAD END　'+String(number).padStart(2,'0'):'もしも　帰って半年後')+'</div><h2>'+title+'</h2><p>'+line+'</p><small>'+(number?'おわり':'別編の終わり')+'</small></section><div class="resultButtons">'+
 (number?btn('shareEnd',ico('share')+'結果をシェア','shareResult'):'')+
 (survived?btn('side','別編を読む','option'):btn('again',number===4?'世話から選び直す':'選び直す','option'))+
 (state.side?btn('mainBack','本編の記録に戻る'):btn('branch','分岐を選んで戻る'))+
 '<nav>'+btn('endbook',ico('book')+'結末帳 '+record.length+'/15')+btn('title','タイトルへ')+'</nav></div>';
 if(number)bind('shareEnd',()=>postcards.open(number));
 if(survived)bind('side',alternate);
 else bind('again',()=>{
  const idx=branchMarks(),target=number===4?idx.find(i=>state.trail[i].id==='wet'):idx.at(-1);
  if(target!=null)rewind(target);else home()
 });
 if(state.side)bind('mainBack',restoreMain);else bind('branch',branches);
 bind('title',home);bind('endbook',book);last.scrollTop=0
}
function modal(title,html){
 cancelInput();quiet();
 if(!sheet.open)returnTo=document.activeElement;
 sheet.innerHTML='<div class="sheetTitle"><h2 id="sheetTitle">'+title+'</h2>'+btn('closeModal',ico('close'),'close')+'</div><div class="body">'+html+'</div>';
 $('closeModal').setAttribute('aria-label','閉じる');bind('closeModal',()=>sheet.close());
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;sheet.querySelector('.body').scrollTop=0;
 setAudio();
}
function book(){
 modal('結末帳　'+record.length+' / 15',(record.includes(15)?btn('side','別編　もしも、帰って半年後','option'):'')+
 ends.slice(1).map(([name,txt,cause],i)=>'<details '+(!record.includes(i+1)?'inert':'')+'><summary><span>'+String(i+1).padStart(2,'0')+'</span>'+(record.includes(i+1)?name:'未到達')+'</summary>'+(record.includes(i+1)?'<p>'+cause+'</p>':'')+'</details>').join(''));
 if($('side'))bind('side',alternate)
}
function branches(){
 const marks=branchMarks().reverse();
 modal('分岐を選んで戻る',(marks.length?marks.map(i=>{
  const mark=state.trail[i],s=scenes[mark.id];
  return btn('rew'+i,'<small>'+(state.side?'別編':s.day+'日目')+'　'+s.title+'</small>'+choices(s,mark)[mark.c].label,'rew')
 }).join(''):'<p>まだ選択した場面はありません。</p>')+(state.side?btn('mainBack','本編の記録に戻る'):''));
 marks.forEach(i=>bind('rew'+i,()=>rewind(i)));
 if($('mainBack'))bind('mainBack',restoreMain);
}
function log(){
 const runs=state.trail.concat(state),playbacks=[];
 let h='';
 for(let i=runs.length-1;i>=0;i--){
  const x=runs[i],node=scenes[x.id];
  h+='<h3>'+node.title+'</h3>';
  for(let j=x.ptr??(node.pages.length-1);j>=0;j--){
   const p=node.pages[j],z={...x,ptr:j},l=unpack(p,z);
   const [fx,description]=getCue(z);
   const listen=fx&&fx!=='-'&&description&&prefs.sound?btn('hear'+(playbacks.push(fx)-1),ico('volume')+description,'hear'):'';
   h+='<p class="oldLine"><small>'+(l.who==='人面犬'?'いぬ':l.who)+'</small>'+l.words+(listen||description&&'<small>'+description+'</small>'||'')+'</p>';
  }
 }
 modal('読み返す',h);
 playbacks.forEach((name,i)=>bind('hear'+i,()=>{quiet();perform(name,true)}));
}
function confirmNew(){
 modal('はじめから','<p>今の続きは消えます。結末帳と前の版の記録は残ります。</p>'+btn('yes','新しく始める','option')+btn('cancel','やめる'));
 bind('yes',start);bind('cancel',()=>sheet.close())
}
function guide(){
 modal('遊び方','<p>「次へ」か本文をタップすると、1つずつお話が進みます。制限時間はありません。</p><p>絵の中に光の輪が出たら、下の案内に合わせて指で動かしてみてください。下のボタンを押しても同じ操作ができます。終わったら「先へ」で続きを読めます。</p><p>犬のお世話や、何気ない返事で親しさが変わります。これまでの選択には設定から戻れます。</p><p>雨音と効果音はスピーカーで切り替えられます。「読み返す」では、聞き逃した音も確かめられます。</p><p>'+(canStore?'進行と結末は、このブラウザに自動で保存されます。':'今はブラウザに保存できません。')+'</p>')
}
function settings(){
 const playing=app.dataset.mode==='play';
 const switches={sound:['雨音と効果音','オン','オフ'],captions:['音の字幕','表示','消音時のみ'],dogMotion:['犬の動き','オン','オフ'],soft:['動きを抑える','オン','オフ'],big:['本文の大きさ','大きめ','標準'],tapMode:['絵の操作','タップ','なぞる・長押し'],showScore:['好感度','表示','非表示']};
 modal('設定',Object.entries(switches).map(([k,[label,on,off]])=>btn('sw'+k,label+'<span>'+(prefs[k]?on:off)+'</span>','row')).join('')+
 (prefs.sound&&app.dataset.mode!=='end'?btn('repairAudio','音が戻らないとき<span>鳴らし直す</span>','row'):'')+
 (playing?btn('change','分岐を選んで戻る','option'):'')+(state?.side?btn('mainBack','本編の記録に戻る'):'')+
 btn('how','遊び方')+(app.dataset.mode!=='home'?btn('return','タイトルへ戻る'):'')+
 (legacyProgress?'<a class="oldLink" href="edition17.html">第17版の続きへ</a>':'')+btn('ok','閉じる'));
 for(const k of Object.keys(switches)){
  bind('sw'+k,()=>{
   const scroll=sheet.querySelector('.body').scrollTop;
   if(k==='sound')toggleSound();else prefs[k]=!prefs[k];
   save();app.classList.toggle('big',prefs.big);app.classList.toggle('still',prefs.soft);
   if(playing){
    controls();subtitle();
    $('status').querySelector('span')?.remove();
    if(prefs.showScore&&!state.side)$('status').insertAdjacentHTML('beforeend','<span>好感度 '+state.score+' / 10</span>');
    expression()
   }
   stageSize();settings();sheet.querySelector('.body').scrollTop=scroll;
  })
 }
 if($('repairAudio'))bind('repairAudio',restartAudio);
 if(playing)bind('change',branches);if($('mainBack'))bind('mainBack',restoreMain);
 if($('return'))bind('return',home);bind('how',guide);bind('ok',()=>sheet.close());
}
