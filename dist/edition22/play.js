'use strict';
const $=id=>document.getElementById(id);
const app=$('app'),stage=$('stage'),sheet=$('sheet'),page=$('page'),homePage=$('home');
const key='amayadori-player-22',priorKey='amayadori-player-18',oldKey='aritou-three-nights-v1';
const prefs={sound:true,soft:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,dogMotion:true,big:false,showScore:false,captions:true};
let state=null,record=[],mainRun=null,canStore=true,legacyProgress=false,priorProgress=false,until=0,noticeTimer,returnTo=null;
const cur=()=>scenes[state.id],current=()=>cur().pages[state.ptr];
const ready=()=>!turning.busy&&!sheet.open&&!document.hidden&&performance.now()>=until;
function guard(ms=230){until=performance.now()+ms}
const bookmarks=new WeakMap();
function bookmark(x){
 const mark=bookmarks.get(x);
 return mark&&mark.page===keyOf(x)?mark:undefined;
}
function restoreBookmark(x,m){
 if(!x||x.end!=null||!m||m.page!==keyOf(x))return;
 const len=unpack(scenes[x.id].pages[x.ptr],x).words.length;
 if(Number.isInteger(m.offset)&&m.offset>=0&&m.offset<len){
  const mark={page:m.page,offset:m.offset,answers:m.answers===true};
  if(Number.isInteger(m.anchor)&&m.anchor>m.offset&&m.anchor<len)mark.anchor=m.anchor;
  bookmarks.set(x,mark);
 }
}
let storedSnapshot, deferredSaveCheck=false;
function loadSave(){
 const read=k=>{
  let raw;
  try{raw=localStorage.getItem(k)}catch{canStore=false;return null}
  if(k===key)storedSnapshot=raw;
  try{return JSON.parse(raw)}catch{return null}
 };
 const old=read(oldKey),prior=read(priorKey),saved=read(key);
 legacyProgress=!!old?.state&&!old.state.end;
 priorProgress=!!prior?.state;
 applySave(saved,prior,old);
}
function applySave(saved,prior,old){
 const own=saved?.edition===22?saved:null,obj=own||prior||old;
 if(!obj)return;
 for(const name of Object.keys(prefs))if(typeof obj.prefs?.[name]==='boolean'&&(own||prior||name!=='sound'||obj.prefs.soundSet))prefs[name]=obj.prefs[name];
 const raw=Array.isArray(obj.record)?obj.record:[];
 record=[...new Set(raw.filter(v=>Number.isInteger(v)&&v>=1&&v<=15).map(n=>!own&&!prior&&obj.edition<8&&n===9?15:n))];
 if(!own)return;
 if(validState(own.mainRun)&&!own.mainRun.side)mainRun=own.mainRun;
 if(validState(own.state)&&(!own.state.side||record.includes(15)))state=own.state;
 else state=mainRun;
 if(!state?.side)mainRun=null;
 restoreBookmark(state,own.reading);restoreBookmark(mainRun,own.mainReading);
}
// A failed write can outlive this tab's turn. Compare the exact last read
// with the current save before retrying or overwriting another tab's progress.
let unsaved=false;
function save(){
 const retrying=unsaved;
 let current;
 try{current=localStorage.getItem(key)}catch{return failedWrite()}
 if(current!==null&&current!==storedSnapshot){
  let other;
  try{other=JSON.parse(current)}catch{}
  if(other?.edition===22&&validState(other.state)){
   unsaved=true;
   const warning=$('notice');
   warning?.removeAttribute?.('data-unsaved');
   notice('別の画面で記録が変わりました。こちらは未保存です');
   if(sheet.open){if(!$('keepDisk'))deferredSaveCheck=true;return}
   resolveSave(current,other);return;
  }
 }
 const nextSave=JSON.stringify({edition:22,state,mainRun,record,prefs,reading:bookmark(state),mainReading:bookmark(mainRun)});
 try{localStorage.setItem(key,nextSave)}catch{return failedWrite()}
 storedSnapshot=nextSave;canStore=true;unsaved=false;deferredSaveCheck=false;
 if(retrying)notice('最新の進行を保存しました');
}
function failedWrite(){
 canStore=false;unsaved=true;
 notice('進行は未保存です。再表示時に再試行します');
}
function resolveSave(raw,other){
 function describe(x,mark,peer){
  if(!x)return 'タイトル';
  if(x.end!=null)return x.end?'結末 '+x.end:'別編の結び';
  const title=scenes[x.id].title+'　'+(x.ptr+1)+'頁';
  if(!peer||x.id!==peer.id||x.ptr!==peer.ptr||peer.end!=null)return title;
  const text=unpack(scenes[x.id].pages[x.ptr],x).words;
  const at=mark?.page===keyOf(x)?mark:null;
  if(at?.answers===true&&x.ptr===scenes[x.id].pages.length-1&&choices(scenes[x.id],x).length>1)return title+'・選択肢';
  const offset=Number.isInteger(at?.offset)&&at.offset>0&&at.offset<text.length?at.offset:0;
  // A wider viewport may have joined two leaves. Report the original
  // reading mark even if the visible leaf now starts at the first letter.
  const anchor=Number.isInteger(at?.anchor)&&at.anchor>offset&&at.anchor<text.length?at.anchor:offset;
  return title+(anchor?'・本文の'+(Array.from(text.slice(0,anchor)).length+1)+'文字目'+(anchor!==offset?'付近':'から'):'・本文の冒頭');
 }
 const canKeep=!!state;
 function describePair(left,right,mark){
  let here=describe(left,bookmark(left),right),there=describe(right,mark,left);
  if(left&&right&&here===there){
   // Show a known answer, not a score or an unrevealed consequence.
   function answers(x){return x.trail.filter(r=>Number.isInteger(r.c))}
   const a=answers(left),b=answers(right);
   const different=Array.from({length:Math.max(a.length,b.length)},(_,i)=>i).findIndex(i=>a[i]?.id!==b[i]?.id||a[i]?.c!==b[i]?.c);
   function label(m){
    if(!m)return '・分岐の前';
    const row=choices(scenes[m.id],m)[m.c];
    return '・選んだ答え　'+row.label;
   }
   if(different>=0){here+=label(a[different]);there+=label(b[different])}
   else if(left.side&&right.side){
    const initialReply=x=>{
     const f=(x.trail[0]||x).flags;
     const answer=scenes.sleep.choices.find(r=>f[r.flag]);
     return answer?'・初夜の返事　'+answer.label:'・初夜の返事なし';
    };
    const first=initialReply(left),second=initialReply(right);
    if(first!==second){here+=first;there+=second}
   }
  }
  return [here,there];
 }
 let [here,there]=describePair(state,other.state,other.reading);
 // Identical side stories may lead back to different main saves.
 if(state?.side&&other.state.side&&here===there){
  const savedMain=validState(other.mainRun)&&!other.mainRun.side?other.mainRun:null;
  const [mine,theirs]=describePair(mainRun,savedMain,other.mainReading);
  if(mine!==theirs){here+='・本編に戻ると　'+mine;there+='・本編に戻ると　'+theirs}
 }
 modal('続きの選択','<p>別の画面で記録が変わりました。残す続きを選んでください。結末帳は両方の記録を残します。</p>'+
  btn('keepDisk','保存済みの続き　'+there,'option')+
  (canKeep?btn('keepHere','この画面の続き　'+here):'')+
  btn('laterSave','今は選ばない'));
 function choose(useDisk){
  let latest;
  try{latest=localStorage.getItem(key)}catch{sheet.close();return failedWrite()}
  // Confirm the exact snapshot shown. A third writer may have arrived.
  if(raw!==latest){sheet.close();save();return}
  const found=record.slice();
  if(useDisk){
   // The exact snapshot was just confirmed. A second read may fail or
   // return a different choice. The next write still checks for newer data.
   storedSnapshot=raw;state=null;mainRun=null;applySave(other);updateSound();
  }else storedSnapshot=raw;
  const theirs=Array.isArray(other.record)?other.record.filter(n=>Number.isInteger(n)&&n>=1&&n<=15):[];
  record=[...new Set([...record,...found,...theirs])];
  sheet.close();
  if(useDisk){
   if(state?.end!=null)ending(state.end);else if(state)render();else home();
  }else{
   save();
   if($('endbook'))$('endbook').innerHTML=ico('book')+'結末帳 '+record.length+'/15';
  }
 }
 bind('keepDisk',()=>choose(true));
 if(canKeep)bind('keepHere',()=>choose(false));
 bind('laterSave',()=>sheet.close());
}
function notice(message){
 const t=$('notice');
 if(!t)return;
 if(unsaved&&t.hasAttribute('data-unsaved'))return;
 clearTimeout(noticeTimer);
 t.toggleAttribute('data-unsaved',unsaved);
 t.textContent=message;t.hidden=false;
 if(!unsaved)noticeTimer=setTimeout(()=>t.hidden=true,2650);
}
function setWarm(value){app.classList.toggle('warm',value);document.querySelector('meta[name="theme-color"]').content=value?'#aedee5':'#080d13'}
function resetDetail(){
 const el=$('world').lastElementChild;
 if(el){
  el.style.transform='';el.style.transformOrigin='';el.style.filter='';el.classList.remove('breathe','tense','highwater')}
 $('props').replaceChildren();
}
function mode(next){
 stopTurn();finishSceneMotion();quiet();resetDetail();guard();if(!unsaved)$('notice').hidden=true;
 if(next!=='play'){readingCache=null;clearPending();choosing=false}
 app.dataset.mode=next;
 homePage.hidden=next!=='home';$('play').hidden=next!=='play';$('result').hidden=next!=='end';
 $('status').hidden=next!=='play';$('shareHome').hidden=next!=='home';
 app.classList.remove('impact','ominous','past','cold');app.classList.toggle('still',prefs.soft);app.classList.toggle('big',prefs.big);
 setWarm(next==='home'||next==='play'&&(['start','outside','orient'].includes(state.id)||state.id==='turn'&&!state.ptr));
 if(next!=='end')$('result').replaceChildren();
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
function start(){
 mainRun=null;state=initial();render();
 globalThis.dispatchEvent?.(new Event('amayadori:start'));
}
function alternate(){
 if(!record.includes(15))return;
 if(!state?.side)mainRun=state;
 state=initial('remember',mainRun?.flags);render()
}
function restoreMain(){
 if(!state?.side)return;
 state=mainRun;mainRun=null;save();
 if(state?.end!=null)ending(state.end);else if(state)render();else home()
}
function playerName(x,who){
 if(x.id==='door'&&x.ptr===11)return 'おじさんの声';
 return who==='人面犬'?'いぬ':who;
}
function render(delta=0){
 mode('play');const n=cur(),p=current(),x=state;
 const k=keyOf(),fresh=enterCut(x);
 const line=unpack(p);
 app.dataset.scene=n.id;app.dataset.line=x.ptr+1;
 const outside=['town','years','homeAgain','vow','echo','tell','lost','calls','mom','bad8'].includes(n.id);
 const place=x.side?'もしも':outside?'村の外':n.day+'日目';
 const sub=x.side?'帰って半年後':outside?'':n.day===1?'金曜日':n.day===2?'土曜日':'日曜日';
 $('status').innerHTML='<b>'+place+'</b><small>'+sub+'</small>'+(prefs.showScore&&!x.side?'<span>好感度 '+x.score+' / 9</span>':'');
 $('speaker').textContent=playerName(x,line.who);
 page.dataset.voice=line.dog?'dog':line.who==='私'?'me':line.who==='母'?'mom':/声|中|放送|立ち上がった|写真|外の私/.test(line.who)?'spirit':'other';
 fitLines();scenePicture();cueProps();
 save();setAudio();
 if(p.cut)directCut(k,fresh);
 const openingFx=!p.cut||fresh?getCue()[0]:'';
 perform(openingFx);
 if(delta&&prefs.showScore)notice('好感度 '+(delta>0?'＋':'−')+Math.abs(delta));
 const min=keyOf()==='turn2'?690:keyOf()==='turn3'?620:['ring3','signal','nail3','insideDoor','scratch','breathPipe'].includes(getCue()[0])?1020:340;
 guard(Math.max(min,Math.min(550,line.words.length*11)));
 protectCue(openingFx);
}
function subtitle(){
 const [,text]=getCue();
 if($('subtitle').textContent!==text)$('subtitle').textContent=text;
 $('subtitle').hidden=choosing||!text||prefs.sound&&!prefs.captions;
}
// Keep the last answer while Tab moves to a toolbar or history button.
// A control from a previous scene must never become a return target.
let lastAnswer=null;
function dialogReturn(){
 const active=document.activeElement,ctl=$('controls');
 if(choosing&&!ctl.hidden&&ctl.dataset.page===keyOf()&&lastAnswer&&ctl.contains(lastAnswer))return lastAnswer;
 return active;
}
function controls(more){
 const node=cur(),last=state.ptr===node.pages.length-1;
 const choice=choosing,rows=choice?choices(node,state):[];
 const ctl=$('controls'),back=$('back');
 const focused=document.activeElement;
 const keep=choice&&!ctl.hidden&&ctl.dataset.page===keyOf()&&ctl.contains(focused)?Array.from(ctl.children).indexOf(focused):0;
 const leaving=ctl.contains(focused);
 lastAnswer=null;ctl.replaceChildren();ctl.hidden=!choice;ctl.dataset.page=keyOf();
 back.textContent=choice?'文章へ戻る':'戻る';
 back.setAttribute('aria-label',choice?'文章へ戻る':'1つ前の画面へ戻る');
 $('count').textContent=(state.ptr+1)+' / '+node.pages.length;
 $('next').hidden=choice;
 $('next').innerHTML=more?'続き<span></span>':last&&typeof node.go==='number'?'結末へ<span></span>':'次へ<span></span>';
 $('back').disabled=!choice&&!leafIndex&&state.ptr===0&&!state.trail.length;
 if(choice){
  const owner=state,at=keyOf();
  ctl.className='choices';
  rows.forEach((r,i)=>{
   const b=document.createElement('button');b.className='option';b.textContent=r.label;
   b.tabIndex=i===keep?0:-1;
   b.onfocus=()=>{
    for(const option of ctl.children)option.tabIndex=option===b?0:-1;
    lastAnswer=b;
   };
   if(node.id==='remember'&&state.flags[r.flag]){
    b.classList.add('remembered');b.setAttribute('aria-label',r.label+'（初夜の返事）');
   }
   // A drag can end on a button even when the browser also dispatches a click.
   let start=null,drag=false;
   const moved=e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8)drag=true};
   b.onpointerdown=e=>{start={x:e.clientX,y:e.clientY};drag=false};
   b.onpointermove=moved;b.onpointerup=e=>{moved(e);start=null};
   b.onpointercancel=()=>{start=null;drag=true};
   b.onclick=e=>{if(e?.detail&&drag)return;if(b.isConnected&&!ctl.hidden&&choosing&&!layoutPending&&state===owner&&keyOf()===at&&app.dataset.mode==='play'&&ready())to(i)};ctl.append(b)
  });
  if(!sheet.open)(ctl.children[keep]||ctl.firstElementChild)?.focus({preventScroll:true});
 }else if(leaving&&!sheet.open)$('next').focus({preventScroll:true});
}
function to(i){
 const mode=prefs.soft||!prefs.dogMotion||!preloads.turning?.naturalWidth;
 const score=state.score;state=route(state,i,mode);render(state.score-score)
}
function reveal(){state.ptr=1;state.done=false;render()}
function next(){
 if(layoutPending||!ready()||app.dataset.mode!=='play'||choosing)return;
 if(leafIndex+1<readingLeaves.length){turnLeaf(leafIndex+1);return}
 if(atBranch()){turnLeaf(leafIndex,true);return}
 if(state.id==='turn'&&state.ptr===0){turnAround();return}
 if(state.ptr<cur().pages.length-1){state.ptr++;state.done=false;render();return}
 if(typeof cur().go==='number'){ending(cur().go);return}
 if(choices(cur(),state).length===1)to(0)
}
function previous(){
 if(layoutPending||!ready()||app.dataset.mode!=='play')return;
 if(choosing){turnLeaf(leafIndex);return}
 if(leafIndex>0){turnLeaf(leafIndex-1);return}
 if(state.ptr>0){
  state.ptr--;state.done=!!current().cut;
  if(state.id==='start'&&state.ptr<2)delete state.flags.plateAngle;
  if(state.id==='god'&&state.ptr<53)delete state.flags.basinX;
  bookmarks.set(state,{page:keyOf(),offset:unpack(current()).words.length-1,backwards:true});
  render()
 }else if(state.trail.length)rewind(state.trail.length-1)
}
function rewind(i){
 state=rewindTo(state,i);
 // Rewind creates a new state, so its reading position must be seeded here.
 const offset=Math.max(0,unpack(current()).words.length-1);
 bookmarks.set(state,{page:keyOf(),offset,answers:atBranch(),backwards:true});
 returnTo=null;
 render();
}
function branchMarks(){return state.trail.map((m,i)=>Number.isInteger(m.c)?i:-1).filter(i=>i>=0)}
function ending(number){
 state.end=number;
 if(number&&!record.includes(number))record.push(number);
 mode('end');save();setAudio();setArt(number===15?'rev-hair':shot(state));
 const last=$('result'),survived=number===15;
 const [title,line]=ends[number]||[scenes.keep.title,unpack(current()).words];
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
// The native close notification may follow the frame that rebuilt the choices.
// Compare the opener only within the same visit, never across pages or saves.
let choiceDialog=null;
function sameChoiceDialog(){
 return !!choiceDialog&&choiceDialog.owner===state&&choiceDialog.page===keyOf();
}
function modal(title,html){
 finishSceneMotion();quiet();
 if(!sheet.open){
  returnTo=dialogReturn();
  choiceDialog=state&&app.dataset.mode==='play'&&(choosing||pendingChoice)?
   {owner:state,page:keyOf(),opener:document.activeElement}:null;
 }
 sheet.innerHTML='<div class="sheetTitle"><h2 id="sheetTitle">'+title+'</h2>'+btn('closeModal',ico('close'),'close')+'</div><div class="body">'+html+'</div>';
 $('closeModal').setAttribute('aria-label','閉じる');bind('closeModal',()=>sheet.close());
 if(!sheet.open)sheet.showModal();quietBlink();sheet.scrollTop=0;sheet.querySelector('.body').scrollTop=0;
 setAudio();
}
function book(){
 modal('結末帳　'+record.length+' / 15',(record.includes(15)?btn('bookSide','別編　もしも、帰って半年後','option'):'')+
 ends.slice(1).map(([name,txt,cause],i)=>'<details '+(!record.includes(i+1)?'inert':'')+'><summary><span>'+String(i+1).padStart(2,'0')+'</span>'+(record.includes(i+1)?name:'未到達')+'</summary>'+(record.includes(i+1)?'<p>'+cause+'</p>':'')+'</details>').join(''));
 if($('bookSide'))bind('bookSide',alternate)
}
function branches(){
 const marks=branchMarks().reverse();
 modal('分岐を選んで戻る',(marks.length?marks.map(i=>{
  const mark=state.trail[i],s=scenes[mark.id];
  return btn('rew'+i,'<small>'+(state.side?'別編':s.day+'日目')+'　'+s.title+'</small>'+choices(s,mark)[mark.c].label,'rew')
 }).join(''):'<p>まだ選択した場面はありません。</p>')+(state.side?btn('modalMain','本編の記録に戻る'):''));
 marks.forEach(i=>bind('rew'+i,()=>rewind(i)));
 if($('modalMain'))bind('modalMain',restoreMain);
}
function log(){
 if(layoutPending)return;
 const runs=state.trail.concat(state),playbacks=[];
 let h='';
 for(let i=runs.length-1;i>=0;i--){
  const x=runs[i],node=scenes[x.id];
  h+='<h3>'+node.title+'</h3>';
  for(let j=x.ptr??(node.pages.length-1);j>=0;j--){
   const p=node.pages[j],z={...x,ptr:j},l=unpack(p,z);
   if(x===state&&j===state.ptr&&!choosing)l.words=l.words.slice(0,readingLeaves[leafIndex].at(-1).to);
   const [fx,description]=getCue(z);
   const listen=fx&&fx!=='-'&&description&&prefs.sound?btn('hear'+(playbacks.push(fx)-1),ico('volume')+description,'hear'):'';
   h+='<p class="oldLine"><small>'+playerName(z,l.who)+'</small>'+l.words+(listen||description&&'<small>'+description+'</small>'||'')+'</p>';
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
 modal('遊び方','<p>本文か「次へ」をタップして、自分のペースで読み進めてください。長い文章は、画面に収まるように分けて表示します。「続き」で先を読めます。</p><p>絵は物語に合わせて動きます。分岐では、最後の文章を読んでからもう一度進むと、選択肢が出ます。「文章へ戻る」で直前の文章を確認できます。キーボードでは左右の矢印で読み進めたり戻ったりできます。上下の矢印で選び、Enterかスペースで決定します。Tabで選択肢の外へ移動します。時間制限はありません。</p><p>犬への接し方や、何気ない返事が結末につながります。設定から、前の分岐に戻れます。</p><p>「読み返す」で前の文章や音を確かめられます。動きが気になるときは、設定の「動きを抑える」をオンにしてください。</p><p>'+(canStore?'進行と結末は、このブラウザに自動で保存されます。':'今はブラウザに保存できません。')+'</p>')
}
function settings(){
 const playing=app.dataset.mode==='play';
 const switches={sound:['雨音と効果音','オン','オフ'],captions:['音の字幕','表示','消音時のみ'],dogMotion:['犬の動き','オン','オフ'],soft:['動きを抑える','オン','オフ'],big:['本文の大きさ','大きめ','標準'],showScore:['好感度','表示','非表示']};
 modal('設定　｜　第22稿',Object.entries(switches).map(([k,[label,on,off]])=>btn('sw'+k,label+'<span>'+(prefs[k]?on:off)+'</span>','row')).join('')+
 (prefs.sound&&app.dataset.mode!=='end'?btn('repairAudio','音が戻らないとき<span>鳴らし直す</span>','row'):'')+
 (playing?btn('change','分岐を選んで戻る','option'):'')+(state?.side?btn('modalMain','本編の記録に戻る'):'')+
 btn('how','遊び方')+(app.dataset.mode!=='home'?btn('return','タイトルへ戻る'):'')+
 '<a class="oldLink" href="https://chameleonjp.com/chameleonjp_lab/">カメレオンJPの実験場へ</a>'+
 (priorProgress?'<a class="oldLink" href="edition18.html">前の版の記録を開く（第18稿）</a>':'')+
 (legacyProgress?'<a class="oldLink" href="edition17.html">第17版の続きへ</a>':'')+btn('ok','閉じる'));
 for(const k of Object.keys(switches)){
  bind('sw'+k,()=>{
   const scroll=sheet.querySelector('.body').scrollTop;
   if(k==='sound')toggleSound();else prefs[k]=!prefs[k];
   app.classList.toggle('big',prefs.big);app.classList.toggle('still',prefs.soft);
   if(playing){
    subtitle();
    $('status').querySelector('span')?.remove();
    if(prefs.showScore&&!state.side)$('status').insertAdjacentHTML('beforeend','<span>好感度 '+state.score+' / 9</span>');
    syncBreath()
   }
   fitLines();stageSize();
   // Explicit text-size changes start at the newly visible leaf.
   if(k==='big'&&!layoutPending&&bookmark(state))delete bookmark(state).anchor;
   save();settings();sheet.querySelector('.body').scrollTop=scroll;
   // The old switch was replaced along with the dialog's contents.
   $('sw'+k).focus({preventScroll:true});
  })
 }
 if($('repairAudio'))bind('repairAudio',restartAudio);
 if(playing)bind('change',branches);if($('modalMain'))bind('modalMain',restoreMain);
 if($('return'))bind('return',home);bind('how',guide);bind('ok',()=>sheet.close());
}
