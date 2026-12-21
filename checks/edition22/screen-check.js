// Loaded before the first script of the throwaway copy. Do not ship this file.
'use strict';
(()=>{
  const scope=window.frameElement?.qa22||{data:new Map()};
  const data=scope.data;
  Object.defineProperty(window,'localStorage',{value:{
    getItem(k){return data.get(String(k))??null},
    setItem(k,v){data.set(String(k),String(v))},
    removeItem(k){data.delete(String(k))},
    clear(){data.clear()},
    key(n){return [...data.keys()][n]??null},
    get length(){return data.size}
  }});
  const params=new URLSearchParams(location.search);
  if(!params.has('auto')||!window.frameElement?.qa22){
    // Manual preview supports, for example, ?scene=outside&page=3
    addEventListener('load',async()=>{
      const id=params.get('scene');
      if(!id||!Object.hasOwn(scenes,id))return;
      const ptr=Number(params.get('page')||1)-1;
      if(!Number.isInteger(ptr)||!scenes[id].pages[ptr])return;
      const view=params.get('view');
      prefs.sound=false;prefs.big=view==='big';
      state=initial(id);
      if(view==='pillow')state.flags.bed=true;
      if(view==='tea')state.flags.tea=true;
      state.side=sideIds.has(id);state.ptr=ptr;
      if(view==='end'&&typeof cur().go==='number'){ending(cur().go);return}
      if(['done','left','right'].includes(view)&&current().cut){
        state.done=true;
        if(id==='start')state.flags.plateAngle=180;
        if(id==='god')state.flags.basinX=view==='left'?.23:view==='right'?.77:.51;
      }
      if(id==='turn'&&ptr===4)await preload('visitor-step').decode();
      render();
      if(params.has('part')){app.classList.add('still');prefs.soft=true;finishSceneMotion();}
      const part=Number(params.get('part')||1);
      for(let i=1;i<=readingLeaves.length&&i<part;i++){until=0;next()}
      if(view==='mid')for(const a of sceneMotion){a.pause();a.currentTime=a.effect.getComputedTiming().endTime*(id==='turn'?.63:.42)}
      if(view==='blink')$('world').querySelector('[data-paint=p3-genkan]').dataset.blink='yes';
    });
    return;
  }
  const out=scope.result??={phase:'準備中',pages:0,actions:0,clicks:0,choices:0,ends:[],passed:[],scroll:0,errors:[]};
  function report(phase){
    out.phase=phase;
    parent.postMessage({name:'qa22',result:out},location.origin);
  }
  function problem(value){
    if(!out.errors.includes(value))out.errors.push(value);
    if(out.done)report('要確認');
  }
  addEventListener('error',e=>problem('例外 '+(e.message||'')+' '+(e.filename||'').split('/').at(-1)+'@'+e.lineno));
  addEventListener('unhandledrejection',e=>problem('非同期処理 '+e.reason));
  const delay=n=>new Promise(resolve=>setTimeout(resolve,n));
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const rect=e=>e.getBoundingClientRect();
  const live=e=>!!e?.getClientRects().length;
  const point=e=>{const b=rect(e);return document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)};
  const label=e=>e.id||e.textContent.slice(0,15);
  function assert(ok,message){if(!ok)throw Error(message)}
  function attempt(tag,fn){
    try{fn();return true}
    catch(e){problem(tag+' '+e.message);return false}
  }
  function click(name,rapid=false){
    const el=typeof name==='string'?$(name):name;
    assert(live(el)&&!el.disabled,'押せない '+(typeof name==='string'?name:name?.textContent));
    if(!el.contains(point(el)))el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    assert(el.contains(point(el)),'隠れたボタン '+label(el));
    // Elide only the wait before a separate intentional input. All rapid inputs
    // run synchronously, without altering the guard that the game just set.
    if(!rapid)until=0;
    el.click();out.clicks++;
  }
  function finishText(checkFirst=true){
    const w=$('words'),k=keyOf(),all=unpack(current()).words;
    let combined='',parts=0;
    for(;;){
      assert(!w.hidden&&w.textContent.length&&live(w)&&live($('next')),k+' 本文と送りボタン');
      assert(!live($('controls'))&&!$('controls').childElementCount,k+' 選択肢が先に生成された');
      assert(w.scrollHeight<=w.clientHeight+1&&w.scrollWidth<=w.clientWidth+1,k+' 本文が収まらない '+[w.scrollHeight,w.clientHeight,w.scrollWidth,w.clientWidth]);
      assert(rect(w).bottom<=rect(page.querySelector('footer')).top+1,k+' 本文と操作欄が重なる');
      combined+=w.textContent;parts++;
      if($('next').textContent!=='続き')break;
      const before=w.textContent;
      click(parts%2?'next':'words');
      const after=w.textContent;
      click('next',true);
      assert(parts<50&&keyOf()===k&&before!==after&&w.textContent===after,k+' 改ページ・連打');
    }
    if(checkFirst)assert(combined===all,k+' 結合した本文が違う');
    else assert(all.endsWith(combined),k+' 本文の末尾が違う');
    return parts;
  }
  function advance(){finishText(false);click('next')}
  function verifyChoice(tag){
    const ctl=$('controls'),buttonsNow=[...ctl.querySelectorAll('button')];
    assert(live(ctl)&&!live($('words'))&&!live($('next'))&&$('speaker').textContent==='選択肢',tag+' 選択画面');
    assert(eq(buttonsNow.map(b=>b.textContent),choices(cur(),state).map(r=>r.label)),tag+' 選択肢が違う');
    const read=rect($('reading')),art=rect(stage),portrait=innerWidth<innerHeight;
    (out.choiceScreens??=[]).push([tag,prefs.big,read.height,art.height]);
    assert(art.width*art.height>=rect(app).width*rect(app).height*.50-.1,tag+' 絵の面積が50%未満');
    assert(live($('reminder'))&&rect($('reminder')).height<=parseFloat(getComputedStyle($('reminder')).lineHeight)+.5,tag+' 直前の文脈');
    assert($('subtitle').hidden&&$('back').textContent==='文章へ戻る',tag+' 選択時の字幕・操作');
    if(!portrait)assert(Math.abs(read.width/innerWidth-.39)<.001,tag+' 横画面の比率');
    assert(ctl.scrollHeight<=ctl.clientHeight+1&&rect(ctl).top>=rect($('speaker')).bottom-1&&rect(ctl).bottom<=rect(page.querySelector('footer')).top+1,tag+' 選択肢の配置');
    inside(tag,page);inside(tag,$('speaker'));inside(tag,ctl);
    for(const b of buttonsNow){
      assert(rect(b).height>=43.99&&b.contains(point(b))&&b.scrollWidth<=b.clientWidth+1,tag+' 選択ボタンの配置');
      inside(tag,b);
    }
    buttons(tag,page);
    const before=JSON.stringify(state);
    click(buttonsNow[0],true);
    assert(JSON.stringify(state)===before,tag+' 連打で誤選択');
  }
  function verifyReading(){
    const k=keyOf(),before=JSON.stringify(state),n=finishText();
    out.texts=(out.texts||0)+1;out.leaves=(out.leaves||0)+n;
    if(n>1)out.split=(out.split||0)+1;
    if(state.ptr===cur().pages.length-1&&choices(cur(),state).length>1){
      const last=$('words').textContent;
      click('next');verifyChoice(k);
      click('back');
      assert(!live($('controls'))&&$('words').textContent===last,k+' 戻るで最終行が変化');
      click('words');verifyChoice(k);
      click('back');
      if(!prefs.big)out.choices++;
    }
    assert(JSON.stringify(state)===before,k+' 改ページで記録が変化');
  }
  function inside(tag,el){
    if(!live(el)){problem(tag+' 非表示 '+label(el));return}
    const b=rect(el);
    if(b.left< -1||b.top< -1||b.right>innerWidth+1||b.bottom>innerHeight+1||b.width<1||b.height<1)
      problem(tag+' 画面外 '+label(el)+' '+[b.left,b.top,b.right,b.bottom].map(Math.round).join(','));
    if(el.scrollWidth>el.clientWidth+2)problem(tag+' 横切れ '+label(el));
  }
  function separate(tag,a,b){
    if(!live(a)||!live(b))return;
    const x=rect(a),y=rect(b);
    if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1)
      problem(tag+' 重なり '+label(a)+' / '+label(b));
  }
  function buttons(tag,root){
    const visible=[...root.querySelectorAll('button')].filter(live);
    for(const [i,b] of visible.entries()){
      const scroll=b.closest('#result,#controls,.body');
      if(scroll&&scroll.scrollHeight>scroll.clientHeight+1){
        scroll.scrollTop+=rect(b).top-rect(scroll).top-(rect(scroll).height-rect(b).height)/2;
      }
      inside(tag,b);
      if(!b.disabled&&!b.contains(point(b)))problem(tag+' 中心が押せない '+label(b));
      for(const prev of visible.slice(0,i))separate(tag,b,prev);
    }
    for(const s of root.querySelectorAll('#controls,.body'))s.scrollTop=0;
  }
  function checkHome(tag){
    inside(tag,$('home').querySelector('h1'));
    separate(tag,$('home').querySelector('h1'),$('tools'));
    separate(tag,$('home').querySelector('h1'),$('home').querySelector('.menu'));
    buttons(tag,app);out.pages++;
  }
  function checkPage(tag=keyOf()){
    const words=$('words'),speaker=$('speaker'),cap=$('subtitle');
    inside(tag,page);inside(tag,words);inside(tag,speaker);inside(tag,$('status'));
    separate(tag,speaker,$('tools'));separate(tag,speaker,$('status'));separate(tag,speaker,words);
    separate(tag,$('status'),$('tools'));separate(tag,words,$('controls'));
    separate(tag,$('controls'),page.querySelector('footer'));
    if(!cap.hidden){
      inside(tag,cap);separate(tag,speaker,cap);separate(tag,cap,words);
      separate(tag,cap,$('tools'));separate(tag,cap,$('status'));
    }
    if(!words.textContent||!unpack(current()).words.startsWith(words.textContent))problem(tag+' 本文不一致');
    if(words.scrollHeight>words.clientHeight+1){out.scroll++;problem(tag+' 本文スクロール');}
    if(live($('controls'))||!live($('next')))problem(tag+' 選択肢の先出し');
    if(document.querySelector('#act,#stayPlate,#guideRing,#gestureHelp,.operating'))problem(tag+' 旧操作の残留');
    if(current().cut&&!state.done)problem(tag+' 既読位置の復元');
    if(!app.classList.contains('warm')){
      const art=rect(stage),read=rect($('reading')),portrait=innerWidth<innerHeight;
      const plate=$('world').lastElementChild,room=plate.querySelector('.roomFrame');
      const props=$('props'),name=getComputedStyle(speaker),type=getComputedStyle(words);
      const m=out.appearance??={regular:0,minPicture:100,maxReading:0,maxZoom:1,partialText:0};
      const matrix=getComputedStyle(plate).transform;
      const zoom=(Number(room?.dataset.zoom)||1)*(matrix==='none'?1:new DOMMatrix(matrix).a);
      m.maxZoom=Math.max(m.maxZoom,Math.round(Math.abs(zoom)*1000)/1000);
      if(Math.abs(zoom)>1.3501)problem(tag+' カメラ倍率 '+zoom);
      if($('world').querySelector('.socket,.lip,.mood,.dog-parts,.gaze')||props.querySelector([
        '.f22-tail,.f22-chain,.f22-dial,.f22-hasp,.f22-cap,.f22-pen,.f22-grate',
        '.ngThumb,.ngSecondThumb,.ngIndex,.ngStuck,.ngPhone,.ngShutter,.ngLensDrop,.ngFrontFeet',
        '.hi-alarm,.rtDown,.hi-key,.hi-mobile,.hi-compare,.hi-hardhat,.hi-blue-sign,.hi-note,.hi-tug,.hi-floor',
        '.rtTinLid,.rtSleeve,.rtElbow,.rtUmbrella,.rtPaw,.rtPost',
        '.bx-scrape,.bx-touch,.bx-reach,.bx-fists,.bx-pin,.bx-steel,.bx-glass,.bx-open,.bx-froth',
        '.rtTexts,.bx-bootlet,.wetMark,.stain,.knocking,.viewfinder,.chat,svg,.bx-slide,.bx-visor,.bx-poolView,.bx-sheet,.bx-fists,.bx-held,.teaStream,.ngTendril'
      ].join(',')))
        problem(tag+' 古い合成レイヤーが残留');
      if(keyOf()==='bad12.30'&&props.querySelector('.mist'))problem(tag+' 縫い目の上に曇り');
      if(getComputedStyle(plate).maskImage!=='none'||getComputedStyle($('world'),'::before').content!=='none')
        problem(tag+' ぼかし帯か画面マスク');
      if(name.clipPath!=='none'||parseFloat(getComputedStyle(page).borderTopWidth)!==0)problem(tag+' 台詞の装飾が残留');
      if(rect(words).height+1<parseFloat(type.lineHeight))problem(tag+' 1行も読めない');
      if(words.scrollHeight>words.clientHeight+2){
        m.partialText++;
        const lh=parseFloat(type.lineHeight);
        if(Math.abs(words.clientHeight-Math.round(words.clientHeight/lh)*lh)>1.2)problem(tag+' 本文が行の途中で切れる');
      }
      {
        const picture=100*art.width*art.height/(innerWidth*innerHeight),ratio=100*read.width*read.height/(innerWidth*innerHeight);
        m.regular++;
        if(placeArt==='black')m.dark=(m.dark||0)+1;
        else if(!activeSet&&fullPlate.has(placeArt))m.documents=(m.documents||0)+1;
        else{
          const bounds=rect(plate),coverage=100*Math.max(0,Math.min(bounds.right,art.right)-Math.max(bounds.left,art.left))*Math.max(0,Math.min(bounds.bottom,art.bottom)-Math.max(bounds.top,art.top))/(innerWidth*innerHeight);
          m.minCoverage=Math.min(m.minCoverage??100,Number(coverage.toFixed(2)));
          if(coverage<59.95)problem(tag+' 絵の実領域 '+coverage.toFixed(1)+'%');
        }
        m.minPicture=Math.min(m.minPicture,Number(picture.toFixed(2)));
        m.maxReading=Math.max(m.maxReading,Number(ratio.toFixed(2)));
        if(picture<59.95||ratio>40.05)problem(tag+' 絵と文字の比率');
      }
    }
    buttons(tag,page);out.pages++;
  }
  function runOpening(){
    Object.assign(prefs,{sound:false,soft:true,showScore:false,big:false,captions:true});
    home();checkHome('初回');
    click('book');
    assert(sheet.querySelectorAll('details[inert]').length===15&&!sheet.querySelector('#bookSide'),'未解放の結末');
    click('closeModal');click('new');
    assert(state.id==='start'&&state.ptr===0&&$('back').disabled,'開始位置');
    checkPage();click('words');click('words',true);click('next',true);
    assert(state.ptr===1,'本文連打で進みすぎる');
    click('back');assert(state.ptr===0,'冒頭へ戻れない');
    const photo=scenes.start.pages.findIndex(p=>p.cut);
    assert(photo===2,'皿の位置');
    for(let i=0;i<photo;i++)advance();
    checkCut('start3');
    click('next',true);
    assert(state.done&&state.ptr===photo&&state.flags.plateAngle===0,'撮影直後の連打');
    const saveData=JSON.parse(data.get('amayadori-player-22'));
    assert(saveData.edition===22&&eq(saveData.state,state),'保存内容');
    scope.snap=saveData.state;
    out.passed.push('開始・戻る・本文連打・撮影');
  }
  function afterReload(){
    assert(eq(state,scope.snap),'再読み込みで撮影位置が変わった');
    checkHome('再開');click('resume');
    assert(eq(state,scope.snap)&&!$('next').hidden&&!live($('act')),'完了した操作の再要求');
    click('log');
    const lines=sheet.querySelectorAll('.oldLine');
    assert(lines.length===state.ptr+1&&lines[0].textContent.includes($('words').textContent),'読み返す');
    click('closeModal');advance();click('back');
    assert(eq(state,scope.snap),'戻った時に皿が動いた');
    click('back');assert(!('plateAngle' in state.flags)&&validState(state),'撮影前の状態');
    advance();checkCut('start3');
    click('settings');assert(!$('swtapMode')&&!/長押し|絵の操作/.test(sheet.textContent),'旧設定');
    click('how');assert(!/光の輪|なぞる|長押し|先へ/.test(sheet.textContent),'旧ガイド');click('closeModal');
    const snap=JSON.stringify(state);
    click('settings');click('return');click('new');click('cancel');click('resume');
    assert(JSON.stringify(state)===snap,'最初からを取り消す');
    out.passed.push('実リロード・再開・読み返す・自動撮影・操作案内・最初からを取消');
  }
  // One path per scene and score is enough to obtain the UI fixtures. The
  // exhaustive flag comparison is a separate check against the editor.
  const paths=new Map(),endings=new Map(),trust=new Map();
  function fixtures(){
    const queue=[initial(),initial('remember')],seen=new Set();
    for(const x of queue){
      const s=scenes[x.id],k=x.id+'/'+x.score;
      if(seen.has(k))continue;
      seen.add(k);
      if(!paths.has(x.id))paths.set(x.id,x);
      if(x.id==='believe')trust.set(x.score,x);
      if(typeof s.go==='number'&&!endings.has(s.go))endings.set(s.go,x);
      const done={...x,flags:{...x.flags}};
      if(x.id==='start')done.flags.plateAngle=0;
      if(x.id==='god')done.flags.basinX=.51;
      for(const [i] of choices(s,x).entries())queue.push(route(done,i));
      if(x.id==='outside')queue.push(route(x,0,true));
    }
    assert(paths.size===117&&endings.size===16,'到達数 '+paths.size+' / '+endings.size);
  }
  function show(x,ptr){
    state={...x,ptr,flags:{...x.flags},done:false};
    if(x.id==='start'&&ptr>2)state.flags.plateAngle=0;
    if(x.id==='god'&&ptr>53)state.flags.basinX=.51;
    render();
  }
  function variantsCheck(){
    // Test every reading of the 24 conditional pages by replacing the
    // fixture line in an isolated frame only. Restore even after failure.
    const old={...prefs};
    out.variants=0;
    try{
      for(const big of [false,true]){
        prefs.big=big;
        for(const x of paths.values()){
          for(const [ptr,p] of scenes[x.id].pages.entries()){
            const all=p.lines;if(all.length===1)continue;
            for(const line of all)try{
              p.lines=[line];show(x,ptr);finishText();out.variants++;
            }finally{p.lines=all}
          }
        }
      }
      assert(out.variants===108,'条件文の不足 '+out.variants);
      out.passed.push('条件による54通りの文章を2種類の文字サイズで照合');
    }finally{Object.assign(prefs,old)}
  }
  function readingCheck(){
    const old={...prefs},priorRecord=record;
    try{
      prefs.big=true;prefs.soft=true;
      show(paths.get('spring'),21);
      const full=unpack(current()).words;
      // A wide device can fit the entire page after removal of the forced
      // manuscript break. Test that full view, then force a separate split fixture.
      if(readingLeaves.length===1){
        assert($('words').textContent===full,'広い画面での全文照合');
        out.naturalSingleLeaf={width:innerWidth,height:innerHeight,characters:full.length};
        $('words').style.maxHeight='3.4lh';fitLines();
      }
      const first=$('words').textContent;
      assert(first.length<full.length&&full.startsWith(first),'長い会話の分割');
      click('log');
      const logLine=sheet.querySelector('.oldLine').textContent;
      assert(logLine.includes(first)&&!logLine.includes(full.slice(first.length)),'履歴に未読の会話');
      click('closeModal');click('words');
      const second=$('words').textContent;
      assert(second&&full.startsWith(first+second),'会話の継続');
      const sample=JSON.parse(localStorage.getItem(key));
      assert(sample.reading.offset===first.length&&!sample.reading.answers,'保存位置');
      loadSave();render();
      assert($('words').textContent===second&&!live($('controls')),'改ページ中の再開');
      click('back');assert($('words').textContent===first,'最初の文章へ');
      click('next');click('settings');click('swbig');click('closeModal');
      assert(!live($('controls'))&&full.indexOf($('words').textContent)<=first.length,'文字サイズ変更で読み飛ばし');
      advance();verifyChoice('再開前');
      loadSave();render();verifyChoice('再開後');
      click('back');assert(full.endsWith($('words').textContent),'選択前の行へ戻る');
      delete sample.reading;
      localStorage.setItem(key,JSON.stringify(sample));loadSave();render();
      assert(!live($('controls'))&&$('words').textContent===first,'旧保存からの復帰');
      out.passed.push('2日目の長文の改ページ、履歴、設定、再開、旧保存、選択肢から戻る');
    }finally{$('words').style.removeProperty('max-height');Object.assign(prefs,old);record=priorRecord}
  }
  async function turnCheck(){
    Object.assign(prefs,{soft:false,dogMotion:true,sound:false});
    const x=paths.get('outside'),last=scenes.outside.pages.length-1;
    show(x,last);await preload('turning').decode();
    advance();assert(keyOf()==='turn1','振り向き前');
    const start=performance.now();
    // The footer is intentionally hidden while the dog turns. Deliver events
    // already queued before it disappeared and an arrow key to the live document.
    const nextBtn=$('next'),body=$('words');
    click('next');nextBtn.click();body.click();out.clicks+=2;
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    assert(turning.busy&&keyOf()==='turn1','振り向き中の連打');
    while(turning.busy&&performance.now()-start<15000)await delay(50);
    assert(keyOf()==='turn2'&&!turning.busy&&!app.classList.contains('warm'),'振り向き後');
    out.turnMs=Math.round(performance.now()-start);
    for(const soft of [false,true]){
      prefs.soft=soft;prefs.dogMotion=soft;show(x,last);advance();
      assert(keyOf()==='orient1','静止画に切替');
    }
    out.passed.push('振り向き・連打・静止画2条件');
  }
  function scoreCheck(){
    for(const [n,target] of [[4,'resident'],[5,'gift']]){
      const x=trust.get(n);assert(x,'好感度 '+n+'に到達できない');
      show(x,scenes.believe.pages.length-1);
      advance();assert(state.id===target,'好感度 '+n+' → '+state.id);
    }
    out.passed.push('好感度4と5');
  }
  // A valid URL in the preload cache does not prove that the visible layer
  // references it. Decode the actual computed background URL, not a fixture.
  async function checkPainting(k){
    const expected={pour7:'p3-half',listen3:'pipe-window',hot3:'d-before',echo22:'rEmpty',camera10:'rev-cam2',god54:'p3-basin'}[k];
    if(!expected)return;
    const sel={camera10:'.lensStill',god54:'.basinArt',hot3:'.lastAutumn',pour7:'.teaFill',listen3:'.pipeCut'};
    const layer=k==='echo22'?$('world').querySelector('.roomFrame'):$('props').querySelector(sel[k]);
    const style=getComputedStyle(layer),url=new URL('art/'+expected+'.webp',location.href).href;
    assert(live(layer)&&Number(style.opacity)>.95&&style.visibility!=='hidden',k+' 切替先が非表示');
    assert(style.backgroundImage==='url("'+url+'")',k+' 誤った画像 '+style.backgroundImage);
    const img=new Image();img.src=url;await img.decode();
    assert(img.naturalWidth>96&&img.naturalHeight>96,k+' 画像を展開できない');
    (out.reveals??=[]).push(k);
  }
  function checkCut(k){
    assert(state.done&&validState(state)&&!sceneMotion.length,k+' 既読処理');
    assert(!document.querySelector('#act,#stayPlate,#guideRing,#gestureHelp,.operating')&&!live($('controls'))&&live($('next')),k+' 不要な操作');
    assert(!/先へ/.test($('next').textContent),k+' 操作用ラベル');
    const saved=JSON.parse(localStorage.getItem(key));
    assert(eq(saved.state,state)&&!$('words').textContent.includes('ボタンでも操作'),k+' 保存と本文');
  }
  function passiveCheck(k){
    checkCut(k);
    const page=state.ptr,original=state;
    click('words',true);
    assert(keyOf()===k,'表示直後に読み飛ばし');
    advance();
    assert(state===original?state.ptr===page+1:state.ptr===0&&state.id===scenes[original.id].go,k+' 1ページを超えて移動');
    const after=keyOf();click('words',true);assert(keyOf()===after,k+' 連打');
    if(state===original){
      click('back');assert(keyOf()===k,k+' 戻るで別ページ');
      checkCut(k);advance();assert(keyOf()===after,k+' 再読で位置が変化');
      out.revisited++;
    }
    out.cuts++;if(k.startsWith('bad'))out.badCuts++;
  }
  async function examine(){
    out.cuts=out.badCuts=out.revisited=0;
    Object.assign(prefs,{soft:true,showScore:false,big:false,dogMotion:true,sound:false,captions:true});
    let loops=0;
    for(const s of Object.values(scenes)){
      const x=paths.get(s.id),last=s.pages.length-1;
      const longest=s.pages.map(p=>unpack(p,x).words.length);
      const max=longest.indexOf(Math.max(...longest));
      for(const [ptr,p] of s.pages.entries()){
        const k=keyOf({id:s.id,ptr});
        if(params.has('quick')&&ptr!==last&&ptr!==max&&!p.cut&&!cueSheet[k])continue;
        try{
          show(x,ptr);checkPage();
          verifyReading();
          if(p.cut){const image=checkPainting(k);passiveCheck(k);await image}
        }catch(e){problem(k+' '+e.message)}
        if(++loops%20===0){report('本文・分岐・自動演出');await delay(5)}
      }
    }
    if(out.reveals?.length!==6)problem('切替画像の不足');
    if(out.actions!==0||out.cuts!==85||out.badCuts!==42)problem('操作と自動演出 '+[out.actions,out.cuts,out.badCuts]);
    out.passed.push('追加操作なし、通常送り85（BAD42を含む）の本文・連打・保存');
    prefs.big=true;prefs.showScore=true;
    out.large=0;
    for(const x of paths.values()){
      for(const [ptr,p] of scenes[x.id].pages.entries()){
        attempt('大きめ '+x.id+' '+(ptr+1),()=>{show(x,ptr);checkPage(keyOf()+'大');verifyReading()});
        if(++out.large%24===0){report('大きめ文字・改ページ・選択肢');await delay(5)}
      }
    }
    prefs.big=prefs.showScore=false;
    out.passed.push('全文照合、選択肢の先出し防止、戻る、連打、通常と大きめ');
  }
  // The previous renderer could save on either side of each of 85 old prompts.
  function restoreChecks(){
    const summary=out.restore={done:0,positions:[],pending:0,passive:0,reloads:0};
    const previousRecord=record,previousMain=mainRun;
    // Record the requests leaving render() with the real sound engine muted.
    const engine=perform,played=[];
    perform=(cue,...args)=>{if(cue&&cue!=='-')played.push(cue);return engine(cue,...args)};
    try{
      const replay=original=>{
        const base=original.side?paths.get('outside'):null,book=original.side?[6,15]:[6];
        assert(validState(original),'不正な試験データ '+keyOf(original));
        localStorage.setItem(key,JSON.stringify({edition:22,state:original,record:book,mainRun:base,prefs}));
        state=null;mainRun=null;record=[];loadSave();
        assert(eq(state,original),'読込時に置換 '+keyOf(original));
        played.length=0;render();
        const cue=getCue()[0];
        const expectSound=!original.done&&cue&&cue!=='-';
        assert(eq(played,expectSound?[cue]:[]),'音の重複や欠落 '+keyOf(original));
        if(expectSound)summary.automaticSounds=(summary.automaticSounds||0)+1;
        const expected=structuredClone(original);
        expected.done=true;
        if(keyOf(original)==='start3'&&!original.done)expected.flags.plateAngle=0;
        if(keyOf(original)==='god54'&&!original.done)expected.flags.basinX=.51;
        const saved=JSON.parse(localStorage.getItem(key));
        assert(eq(saved.state,expected)&&eq(state,expected)&&validState(state),'記録や得点・フラグの差 '+keyOf(original));
        assert(eq(saved.mainRun,base)&&eq(saved.record,book),'本編・結末帳を破損');
        summary.reloads++;
      };
      for(const x of paths.values())for(const [ptr,line] of scenes[x.id].pages.entries()){
        if(!line.cut)continue;
        const old={...x,ptr,flags:{...x.flags},done:false},id=keyOf(old);
        replay(old);summary.pending++;
        checkCut(id);summary.passive++;
        assert(keyOf()===id&&unpack(line,state).words.startsWith($('words').textContent),'復帰時の本文 '+id);
        const xs=id==='god54'?[.23,.51,.77]:id==='start3'?[0,180]:[null];
        for(const xx of xs){
          const done={...old,flags:{...old.flags},done:true};
          if(id==='start3')done.flags.plateAngle=xx;
          if(id==='god54')done.flags.basinX=xx;
          assert(validState(done),id+' 操作済みの保存');
          replay(done);checkCut(id);
          if(id==='start3')assert(findPlate()===xx,'以前の皿の向き');
          function findPlate(){return parseFloat($('props').querySelector('.dish').style.rotate)}

          assert(eq(state,done)&&!live($('act'))&&!live($('guideRing')),id+' 操作を再要求した');
          if(id==='camera10')assert(live($('props').querySelector('.lensStill')),'復元後のカメラが暗い');
          if(id==='god54'){
            const checkBasin=()=>{
              const b=rect($('props').querySelector('.basinArt')),r=rect(stage);
              const actual=(b.left+b.width/2-r.left)/r.width;
              assert(Math.abs(actual-xx)<.006&&b.top>=r.top&&b.bottom<=r.bottom,'洗面器の位置 '+xx+' / '+actual);
            };
            checkBasin();state.ptr=54;state.done=false;render();checkBasin();
            summary.positions.push(xx);
            state=JSON.parse(JSON.stringify(done));
          }
        }
        summary.done++;
      }
    }finally{perform=engine;record=previousRecord;mainRun=previousMain}
    assert(summary.done===85&&summary.pending===85&&summary.passive===85&&summary.reloads===173,'途中再開の件数');
    out.passed.push('旧85か所の操作前と完了後、皿の両向き、洗面器の左・中央・右、復元音の二重再生防止');
    for(const [id,n] of [['wellCheck',6],['bad10',23],['quilt',2]]){
      show(paths.get(id),n-1);
      assert(state.done&&getCue()[0]==='-'&&!$('subtitle').hidden,'無音の字幕 '+keyOf());
    }
  }
  // Verify the main image actually rendered in the shipping player's frame.
  // Include full-frame eyelid swap, alternative bedding and left/right placement.
  async function filmCheck(){
    const old={...prefs},shots=out.shots=[];
    const list=['start.3','turn.5','tag.13','teach.6','camera.10','morning.11',
      'pour.7','listen.3','letters.7','hot.3','god.54','liar.5','phone.21','echo.22'];
    try{
      Object.assign(prefs,{soft:false,dogMotion:true,big:false,sound:false});
      await preload('visitor-step').decode();
      for(const name of list){
        const [id,n]=name.split('.'),x=paths.get(id);
        show(x,Number(n)-1);
        const k=keyOf(),saved=JSON.stringify(state),running=[...sceneMotion];
        assert(state.done&&validState(state)&&running.length>0,k+' 開始しない');
        assert(live($('next'))&&!live($('controls')),k+' 演出が進行を止めた');
        for(const a of running){
          assert(a.effect.target.isConnected,k+' 絵から分離');
          assert(!a.effect.target.closest('#reading'),k+' 字幕を動かした');
          a.pause();a.currentTime=a.effect.getComputedTiming().endTime*.48;
        }
        // Opening a log during the shot must leave the final picture.
        click('log');
        assert(!sceneMotion.length&&running.every(a=>a.playState==='idle'),k+' 中断時に動きが残る');
        click('closeModal');assert(JSON.stringify(state)===saved,k+' 中断後に移動');
        if(k==='tag13')assert($('props').querySelector('.tagLabel').textContent.includes('迷子に聞いてください'),'札の裏');
        if(k==='teach6')assert($('props').querySelector('.candidate').textContent==='杜','変換後の文字');
        if(k==='turn5'){
          const pose=$('world').querySelector('.aside .visitor[data-footing]>.face');
          assert(pose&&getComputedStyle(pose).backgroundImage.includes('visitor-step')&&getComputedStyle(pose).backgroundPosition==='100% 100%','犬が立って石段を見せる');
          const step=running.find(a=>a.effect.target===pose);
          assert(step&&new Set(step.effect.getKeyframes().map(f=>f.backgroundPosition)).size===4,'立ち上がる4姿勢');
        }
        if(k==='god54')assert(!basinInMotion(),'洗面器を置いても雨が抜けない');
        show(x,Number(n)-1);
        const film=[...sceneMotion];advance();
        assert(film.every(a=>a.playState==='idle')&&keyOf()!==k,k+' 演出途中の次へ');
        if(id==='echo')assert(keyOf()==='vow1','場面またぎの自動進行');
        click('back');
        assert(keyOf()===k&&state.done&&!sceneMotion.length&&validState(state),k+' 戻った先の再演');
        shots.push(k);
      }
      Object.assign(prefs,{dogMotion:false});show(paths.get('turn'),4);
      assert(!sceneMotion.length&&$('world').querySelector('.aside .visitor'),'犬の動きオフ');
      Object.assign(prefs,{dogMotion:true});show(paths.get('pour'),6);
      const photo=JSON.stringify(state),teaMotion=[...sceneMotion],began=performance.now();
      assert(teaMotion.length===3,'麦茶の水面としずくの組み合わせ');
      const completion=Promise.all(teaMotion.map(a=>a.finished));
      await delay(1100);
      out.tea={at1100:teaMotion.map(a=>a.playState),samePage:JSON.stringify(state)===photo};
      assert(out.tea.samePage,'麦茶の途中に自動送り');
      // Browser animation time starts on the next presented frame. A clock shared
      // by five frames may be late even when no story state has changed.
      await Promise.race([completion,delay(6000)]);
      out.tea.elapsed=Math.round(performance.now()-began);
      assert(teaMotion.every(a=>a.playState==='finished'),'麦茶の描画が完了しない '+teaMotion.map(a=>a.playState));
      assert(JSON.stringify(state)===photo,'完了後に自動送り');
      out.passed.push('14か所で自動再生、演出中の読み返し・次へ・戻る、注ぎ終えた後の本文保持');
    }finally{finishSceneMotion();Object.assign(prefs,old)}
  }
  async function paintedChecks(){
    const old={...prefs},done=out.artChecks=[];
    try{
      Object.assign(prefs,{sound:false,dogMotion:true,soft:false});
      for(const n of [22,23,24,25,23,22]){
        show(paths.get('bad12'),n-1);
        const world=$('world');
        if(n<=23)assert(!world.querySelector('.coat')&&world.querySelector('.openingView'),'戸を引く途中で袖が見えた '+n);
        else assert(world.style.getPropertyValue('--painting').includes(n===24?'p3-snag':'p3-broken'),'黄色い袖が見えない '+n);
      }
      // Jump both forwards and backwards, including the instant of uncovering.
      for(const soft of [false,true]){
        prefs.soft=soft;
        for(const p of [12,13,14,20,26,27,28,29,30,29,27,20,13,14]){
          show(paths.get('bad10'),p-1);
          const shut=p===13||(p>=27&&p<=29),world=$('world');
          assert(world.classList.contains('dark')===shut,'布巾と視界 '+p);
          if(shut){
            assert(!world.querySelector('.roomFrame')&&world.style.getPropertyValue('--painting')==='none','布の向こうが見える '+p);
            assert(getComputedStyle($('lighting')).backgroundImage.includes('repeating-linear-gradient'),'布目が消えた '+p);
          }else assert(world.style.getPropertyValue('--painting').includes('url('),'視界が戻らない '+p);
        }
      }
      prefs.soft=false;
      const seen=new Set();
      for(const [id,p,art] of [
        ['turn',2,'visitor'],['promise',5,'genkan'],['wet',19,'entered'],['wet',20,'ebb'],['wet',21,'sand'],
        ['weather',7,'low'],['bad9',14,'floating'],['bad9',17,'puddle'],['bad9',31,'drift'],
        ['towel',7,'towel'],['bed',4,'lift'],['bed',5,'seat'],['sleep',14,'listen'],
        ['story',7,'window'],['morning',7,'peek'],['pour',7,'empty'],['pour',8,'half'],
        ['pour',11,'cups'],['drink',8,'empty'],['bad5',11,'pail'],['bad6',23,'surge'],['tea',11,'chin'],['bad12',16,'tabi'],['bad12',18,'crowd'],
        ['bad10',20,'eye'],['bad12',24,'snag'],['bad12',25,'broken'],['bad12',30,'mended'],['bad13',10,'camellia'],['bad13',14,'overflow'],['bad13',16,'sole']
      ]){
        show(paths.get(id),p-1);
        const k=keyOf(),frame=$('world').querySelector('.roomFrame'),piece=art==='visitor'?frame.querySelector('.face'):frame;
        const checkSrc=async name=>{
          const img=preload(name==='blink'?'r32-lids':'p3-'+name);
          if(!seen.has(name))await img.decode();
          seen.add(name);
          const expected='url("'+img.src+'")'+(name==='blink'?', url("'+preload('p3-genkan').src+'")':'');
          assert(img.naturalWidth>=500&&getComputedStyle(piece).backgroundImage===expected,k+' 画像 '+name);
        };
        await checkSrc(art);
        assert(!document.querySelector('.thresholdPool,.highTide,.curledDog'),k+' 廃止した部品');
        if(art!=='visitor')assert(!frame.querySelector('.visitor'),k+' 犬の二重表示');
        // Compare marks against the actual crop after zoom and orientation.
        const marks={low:[.629,.94],floating:[.368,.887],drift:[.334,.568],puddle:[.428,.484],genkan:[.266,.842],sole:[.295,.629],window:[.24,.89],cups:[.51,.814],chin:[.296,.905]};
        if(marks[art]&&!(id==='promise'&&p!==5)){
          const [t,b]=marks[art],img=rect(piece),view=rect(stage);
          assert(img.top+t*img.height>view.top+4&&img.top+b*img.height<view.bottom-3,k+' 端の見切れ '+art);
        }
        if(art==='genkan'){
          piece.dataset.blink='yes';await checkSrc('blink');
          prefs.soft=true;syncBreath();assert(!piece.hasAttribute('data-blink'),'減光設定時の閉眼残り');
          await checkSrc(art);prefs.soft=false;syncBreath();
          piece.dataset.blink='yes';prefs.dogMotion=false;syncBreath();await checkSrc(art);
          prefs.dogMotion=true;syncBreath();
        }
        done.push(k);
      }
      out.passed.push('新しい場面絵・透過立ち絵・瞬き停止・二重描画防止');
    }finally{Object.assign(prefs,old);syncBreath()}
  }
  function pressureCheck(){
    const edge=out.edge={count:0};
    const portrait=innerHeight>innerWidth;
    const insets=portrait?{'--t':'59px','--b':'34px','--edge':'34px'}:{'--t':'8px','--l':'52px','--r':'52px','--edge':'21px'};
    for(const [key,value] of Object.entries(insets))app.style.setProperty(key,value);
    const old={...prefs};
    try{
      Object.assign(prefs,{showScore:true,big:true,sound:false,dogMotion:true,soft:false});
      for(const [id,n] of [['turn',2],['turn',7],['turn',11],['promise',5],['wet',20],['door',55],['camera',10],['god',54],['vow',20],['bad10',19],['tag',13]]){
        show(paths.get(id),n-1);
        const k=keyOf(),words=$('words');
        assert(!app.classList.contains('warm')&&!document.querySelector('.dog-parts,.socket,.lip,.mood,.gaze'),k+' 顔の重ね描き');
        const speaker=$('speaker');
        inside(k,speaker);inside(k,words);inside(k,page);
        separate(k,$('subtitle'),speaker);separate(k,$('status'),$('tools'));
        separate(k,words,$('controls'));separate(k,words,page.querySelector('footer'));
        assert(words.clientHeight>=Math.floor(parseFloat(getComputedStyle(words).lineHeight)),k+' セーフエリア内に1行入らない');
        finishText();
        buttons(k,page);edge.count++;
      }
      for(const x of paths.values()){
        const node=scenes[x.id];if(choices(node,x).length<2)continue;
        show(x,node.pages.length-1);verifyReading();edge.count++;
      }
    }finally{
      for(const key of Object.keys(insets))app.style.removeProperty(key);
      Object.assign(prefs,old);
    }
    out.passed.push('画面端の余白・大きい文字・好感度・通常アニメーションの併用');
  }
  function confirmEnd(n){
    assert(state.end===n&&app.dataset.mode==='end'&&validState(state),'結末位置 '+state.id);
    assert($('result').querySelector('h2').textContent===(ends[n]?.[0]||scenes.keep.title),'見出し');
    assert(n?record.includes(n)&&live($('shareEnd')):!record.includes(0)&&!live($('shareEnd')),'結末帳・シェア');
    const saved=JSON.parse(data.get('amayadori-player-22'));
    assert(eq(saved.record,record)&&eq(saved.state,state)&&eq(saved.mainRun,mainRun),'結末の保存');
    const tag='結末'+n;
    buttons(tag,$('result'));out.pages++;
    const result=$('result');result.scrollTop=0;
    if(result.scrollWidth>result.clientWidth+1)problem(tag+' 結末の横切れ');
    separate(tag,result.querySelector('.finale'),result.querySelector('.resultButtons'));
    if(n)out.ends.push(n);
  }
  function choose(i){
    advance();
    const button=$('controls').querySelectorAll('button')[i],s=cur();
    const expected=route(state,i,prefs.soft);
    click(button);
    // A second click queued against the old choice must not branch again.
    button.click();out.clicks++;
    assert(eq(expected,state),'選択の連打 '+s.id);
  }
  function finalPage(){
    const n=cur().pages.length-1;
    if(state.ptr!==n)show(state,n);
    assert(!current().cut||state.done,'結末の直前に操作待ち');
  }
  function mainEnd(n){
    const target=endings.get(n),idx=target.trail.findLastIndex(m=>Number.isInteger(m.c));
    assert(idx>=0,'分岐がない');
    state=rewindTo(target,idx);render();
    for(const mark of target.trail.slice(idx)){
      assert(state.id===mark.id,'選択後の場面 '+state.id);
      finalPage();
      if(Number.isInteger(mark.c))choose(mark.c);else advance();
    }
    assert(state.id===target.id,'終幕に未到達');
    finalPage();advance();confirmEnd(n);
    if(n===15)return;
    const i=n===4?target.trail.findIndex(m=>m.id==='wet'):idx;
    click('again');
    assert(eq(state,rewindTo(target,i))&&validState(state),'選び直し '+state.id);
  }
  function sideEnd(n){
    assert(state.id==='remember'&&state.side&&mainRun?.end===15,'別編の入り口');
    const copy=JSON.stringify(mainRun);
    finalPage();choose(n===14?1:0);
    assert(state.id==='another'&&(n===14?state.flags.asleep&&!state.flags.awake:state.flags.awake&&!state.flags.asleep),'記憶が混在');
    finalPage();choose(n===14?1:0);
    if(n===14){
      assert(state.id==='confide','打ち明ける');
      finalPage();advance();
    }
    assert(state.id===(n===14?'bad14':'keep'),'別編の行き先');
    finalPage();advance();confirmEnd(n);
    click('mainBack');
    assert(JSON.stringify(state)===copy&&!mainRun&&app.dataset.mode==='end','本編に復帰');
  }
  function alternateChecks(){
    click('side');sideEnd(14);
    click('endbook');
    const list=sheet.querySelectorAll('details:not([inert])');
    assert(record.length===15&&list.length===15,'結末帳 '+list.length+'/15');
    assert([...list].every((d,i)=>d.textContent.includes(ends[i+1][0])),'結末帳の見出し');
    click('bookSide');sideEnd(0);
    click('title');checkHome('生還後');
    click('book');click('bookSide');
    assert(state.id==='remember','タイトルの結末帳から別編');
    click('settings');click('modalMain');
    assert(state.end===15&&validState(state)&&!mainRun,'設定から本編復帰');
    const back=branchMarks()[0],copy=rewindTo(state,back);
    click('branch');click('rew'+back);
    assert(eq(state,copy)&&validState(state),'最初の分岐に戻れない');
    out.passed.push('生還後に別編2通り・本編復帰・結末帳・分岐の選び直し');
  }
  async function run(){
    await document.fonts.ready;
    assert(!document.hidden,'検査タブを前面にしてください');
    if(!scope.opened){
      scope.opened=true;
      if(attempt('開始',runOpening)){
        report('再読み込み');
        location.reload();return;
      }
    }else attempt('続きから',afterReload);
    fixtures();report('振り向き');
    try{await turnCheck()}catch(e){problem('振り向き '+e.message)}
    Object.assign(prefs,{sound:false,soft:true});
    attempt('好感度',scoreCheck);
    await examine();
    attempt('条件文',variantsCheck);
    attempt('ページ再開',readingCheck);
    attempt('完了位置の復元',restoreChecks);
    attempt('画面端の余白',pressureCheck);
    try{await filmCheck()}catch(e){problem('自動演出 '+e.message)}
    try{await paintedChecks()}catch(e){problem('作画 '+e.message)}
    report('結末・選び直し');
    for(const n of [1,2,3,4,5,6,7,8,9,10,11,12,13,15]){
      attempt('結末'+n,()=>mainEnd(n));
      if(n%4===0)await delay(10);
    }
    attempt('別編',alternateChecks);
    out.ends.sort((a,b)=>a-b);
    if(!eq(out.ends,Array.from({length:15},(_,i)=>i+1)))problem('不足する結末あり');
    if([...data.keys()].some(k=>k!=='amayadori-player-22'))problem('他のセーブへの書き込み');
    home();await delay(70);
    out.done=true;report(out.errors.length?'要確認':'合格');
  }
  addEventListener('load',()=>run().catch(e=>{
    problem(String(e)+' '+String(e.stack).slice(0,200));out.done=true;report('例外');
  }),{once:true});
})();
