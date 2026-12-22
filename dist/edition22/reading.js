'use strict';
// A manuscript page owns artwork, cues and route state. A leaf is only a
// window into that page. Offsets are in the original text, never screen rows.
const HIGHLIGHTS=/(私、まだ中にいる|誰にも言うなよ|村を閉じる|黒い犬の首に、50歳ぐらいの男の顔がついていた。|かり、かり。こつ。|板がない。|今度は、私が|まだ、上がっていた。|もうひと口、いるかい|黄色い服の子がいない。|誰かが指を組んだ|今、代わります|戸の内側だ。|ち、ち、ち。)/g;
const japaneseWords=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'word'}):null;
let readingLeaves=[],leafIndex=0,choosing=false;
function writeLines(el,lines){
 const parts=document.createDocumentFragment();
 const full=unpack(current()).words;
 const start=lines[0].from;
 const emphasis=[];
 if(!app.classList.contains('warm'))for(const m of full.matchAll(HIGHLIGHTS))emphasis.push([m.index,m.index+m[0].length]);
 for(const {from,to} of lines){
  if(from!==start&&full[from-1]!=='\n')parts.append(document.createElement('br'));
  let at=from;
  for(const [a,b] of emphasis){
   if(a>=to||b<=at)continue;
   if(at<a)parts.append(full.slice(at,a));
   const em=document.createElement('em');
   em.textContent=full.slice(Math.max(at,a),Math.min(b,to));parts.append(em);at=Math.min(to,b);
  }
  if(at<to)parts.append(full.slice(at,to));
 }
 el.replaceChildren(parts);
}
// Prefer the end of a sentence or phrase. Penalize stranded punctuation,
// particles, fragments of a number and very short lines.
function breakCost(text,i,edges){
 if(i===text.length)return 0;
 const a=text[i-1],b=text[i];
 if(b==='\u3000'||/[「『（【〈]/.test(a)||/[、。！？…」』）】〉っゃゅょぁぃぅぇぉー々]/.test(b)||/\d/.test(a)&&/[\d時分秒日年月人回歳]/.test(b))return 5000;
 if(a==='\u3000'||/[。！？」』\n]/.test(a))return 0;
 if(/[、…]/.test(a))return 3;
 if(!edges.has(i))return 96;
 if(/[はをがもへでにのとやねよ]/.test(b))return 39;
 if(/[はをがもへでにとての]/.test(a))return 8;
 return 14;
}
function wordEdges(text){
 const edges=new Set([0,text.length]);
 if(japaneseWords)for(const s of japaneseWords.segment(text))edges.add(s.index);
 else{
  const kind=c=>/[一-龯々〆]/.test(c)?1:/[ぁ-ゖ]/.test(c)?2:/[ァ-ヺー]/.test(c)?3:/[a-z0-9Ａ-Ｚａ-ｚ０-９]/i.test(c)?4:0;
  for(let i=1;i<text.length;i++)if(!kind(text[i])||kind(text[i-1])!==kind(text[i]))edges.add(i);
 }
 return edges;
}
// Each paragraph retains its original UTF-16 offsets, including the newline.
function paragraphsOf(text){
 const result=[];let begin=0;
 for(const part of text.split('\n')){
  const end=begin+part.length;
  if(begin<text.length||!begin)result.push({begin,end,to:Math.min(text.length,end+1)});
  begin=end+1;
 }
 return result;
}
function flowText(text,pos,width,rows,paragraphs=paragraphsOf(text),edges=wordEdges(text)){
 const cost=i=>breakCost(text,i,edges),lines=[];
 for(const {begin,end,to} of paragraphs){
  const best=[],after=[];
  best[end]=0;
  for(let i=end-1;i>=begin;i--){
   best[i]=Infinity;
   for(let j=i+1;j<=end;j++){
    if(j<end&&/[\uDC00-\uDFFF]/.test(text[j]))continue;
    const fill=(pos[j]-pos[i])/width;
    if(fill>1&&after[i]!==undefined)break;
    if(j<end&&text[j]==='\u3000')continue;
    const loss=best[j]+26+(j===end?18:46)*(1-fill)**2+(j===end?0:cost(j))+(fill<.27&&i!==begin?38:0);
    if(loss<best[i]){best[i]=loss;after[i]=j}
   }
  }
  if(begin===end)lines.push({from:begin,to});
  for(let i=begin;i<end;i=after[i])lines.push({from:i,to:after[i]===end?to:after[i]});
 }
 // Minimize turns first. Distribute spare rows across leaves, reserving
 // at least two for the last one whenever the viewport allows it.
 const leaves=[],count=Math.ceil(lines.length/rows);
 for(let i=0,left=count;left>0;left--){
  let at=lines.length;
  if(left>1){
   const remaining=lines.length-i,ideal=remaining/left;
   const min=Math.max(i+1,lines.length-(left-1)*rows);
   const max=Math.min(i+rows,lines.length-(left-1)-(rows>1&&remaining>left?1:0));
   let best=Infinity;
   for(let j=max;j>=min;j--){
    const last=lines.length-j===1;
    const score=Math.min(52,cost(lines[j-1].to))+12*(j-i-ideal)**2+
     (last?(lines.at(-1).to-lines.at(-1).from<10?110:65):0)+(j===i+1?32:0);
    if(score<best){best=score;at=j}
   }
  }
  leaves.push(lines.slice(i,at));i=at;
 }
 return leaves;
}
function measureLeaves(text,box=$('words').getBoundingClientRect()){
 const probe=$('measureBox'),type=getComputedStyle($('words'));
 for(const prop of ['fontFamily','fontSize','fontWeight','fontStyle','fontStretch','fontKerning','fontFeatureSettings','letterSpacing','wordSpacing','lineHeight','lineBreak','wordBreak','overflowWrap','textRendering','textSpacingTrim']){
  if(type[prop])probe.style[prop]=type[prop];
 }
 // Some readers force line-height: normal. Measure the browser's actual line box.
 let lh=parseFloat(type.lineHeight);
 if(!Number.isFinite(lh)||lh<=0){
  // Include fallback fonts used by this page, even if only one glyph needs them.
  probe.style.whiteSpace='pre';probe.textContent=text.replace(/[\r\n]/g,'')||'あ';
  lh=Math.max(probe.getBoundingClientRect().height,1.5*(parseFloat(type.fontSize)||16));
 }
 const rows=Math.max(1,Math.floor((box.height+.1)/lh));
 const paragraphs=paragraphsOf(text),edges=wordEdges(text);
 probe.style.width=box.width+'px';probe.style.whiteSpace='pre';
 writeLines(probe,[{from:0,to:text.length}]);
 const pos=[0],range=document.createRange();
 for(const node of probe.childNodes){
  const t=node.firstChild||node;
  let begin=0,base=pos.at(-1);
  range.setStart(t,0);
  for(let i=1;i<=t.length;i++){
   if(t.data[i-1]==='\n'){
    begin=i;base=pos.at(-1);pos.push(base);range.setStart(t,begin);
   }else{
    range.setEnd(t,i);pos.push(base+range.getBoundingClientRect().width);
   }
  }
 }
 probe.style.whiteSpace=type.whiteSpace;
 const floor=Math.min(box.width,Math.max(6*lh,.65*box.width));
 let width=Math.max(floor,box.width-1),leaves;
 for(let attempt=0;attempt<12;attempt++){
  leaves=flowText(text,pos,width,rows,paragraphs,edges);
  const lines=leaves.flat();
  writeLines(probe,lines);
  const h=probe.getBoundingClientRect().height;
  if(h<=lh*(lines.length+.45)&&probe.scrollWidth<=box.width+2||width<=floor)break;
  width=Math.max(floor,width-lh*.4);
 }
 return leaves;
}
function atBranch(){return state.ptr===cur().pages.length-1&&choices(cur(),state).length>1}
let readingCache=null,layoutPending=false,retryFrame=0;
let retryCount=0,sizeObserver=null,layoutRetryTimer=0,pendingChoice=null;
function clearPending(){
 layoutPending=false;retryCount=0;pendingChoice=null;
 if(retryFrame)cancelAnimationFrame(retryFrame);
 retryFrame=0;clearTimeout(layoutRetryTimer);layoutRetryTimer=0;
 sizeObserver?.disconnect();sizeObserver=null;
 $('words').removeAttribute('data-waiting');
}
function resumeLayout(){
 retryFrame=0;layoutRetryTimer=0;
 if(!layoutPending||document.hidden||app.dataset.mode!=='play')return;
 fitLines();
 if(!layoutPending){stageSize();save()}
}
function waitForSize(w,ctl){
 layoutPending=true;choosing=false;
 // The underlying route may already have advanced. Never expose the old answers.
 ctl.hidden=true;if(ctl.childElementCount)ctl.replaceChildren();
 $('reminder').hidden=true;$('subtitle').hidden=true;$('next').hidden=false;
 w.hidden=false;w.dataset.waiting='yes';
 if(retryFrame||document.hidden||layoutRetryTimer||sizeObserver)return;
 if(retryCount++<3)retryFrame=requestAnimationFrame(resumeLayout);
 else if(typeof ResizeObserver==='function'){
  sizeObserver=new ResizeObserver(entries=>{
   if(!layoutPending||retryFrame||document.hidden)return;
   const {width,height}=entries[0].contentRect;
   if(width>=16&&height>=16)retryFrame=requestAnimationFrame(resumeLayout);
  });
  sizeObserver.observe(w);
 }else layoutRetryTimer=setTimeout(resumeLayout,250);
}
function fitLines(){
 if(app.dataset.mode!=='play'||!state)return;
 const m=bookmark(state),line=unpack(current()),answers=!!m?.answers&&atBranch();
 const w=$('words'),ctl=$('controls'),key=keyOf(),cached=readingCache;
 const bounds=app.getBoundingClientRect();
 // When the text is hidden, the viewport is the stable size of a choice screen.
 const same=cached&&cached.page===key&&cached.text===line.words&&cached.big===prefs.big&&
  cached.choosing===answers&&cached.warm===app.classList.contains('warm')&&
  cached.viewportW===bounds.width&&cached.viewportH===bounds.height;
 if(same&&answers&&choosing&&!ctl.hidden&&cached.owner===state&&!layoutPending)return;
 // A refit must preserve the focused toolbar command as well as the last answer.
 const returning=pendingChoice?.owner===state&&pendingChoice.page===key;
 // The toolbar survives the temporary removal of all answer buttons.
 // Read the current command on recovery, in case the user moved meanwhile.
 const action=answers&&!sheet.open&&(choosing||returning)&&ctl.dataset.page===key&&
   !(returning&&pendingChoice.dialogOpener===document.activeElement)&&
   !(sameChoiceDialog()&&choiceDialog.opener===document.activeElement)&&
   document.activeElement?.matches?.('#log,#back,#settings,#sound')?document.activeElement:null;
 const priorFocus=sheet.open?returnTo:dialogReturn();
 // Removing a focused option during a zero-size interval also detaches
 // the dialog's return element. Retain the index only for this exact visit.
 const oldFocus=!answers?-1:returning?
  pendingChoice.index:ctl.dataset.page===key?Array.from(ctl.children).indexOf(priorFocus):-1;
 if(w.hidden){w.hidden=false;ctl.hidden=true;$('reminder').hidden=true;$('next').hidden=false}
 const box=w.getBoundingClientRect();
 if(box.width<16||box.height<16){
  if(!returning&&oldFocus>=0)pendingChoice={owner:state,page:key,index:oldFocus};
  waitForSize(w,ctl);return;
 }
 // The sunny card grows to its text. Measure the available height without
 // growing the live region or making the illustration jump during probing.
 if(app.classList.contains('warm')){
  const card=$('reading'),style=getComputedStyle(card);
  const limit=style.maxHeight.endsWith('px')?parseFloat(style.maxHeight):
   $('play').clientHeight-parseFloat(getComputedStyle($('play')).paddingTop);
  const nonText=page.getBoundingClientRect().height-box.height+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom);
  box.height=Math.max(box.height,Math.floor(limit-nonText));
 }
 // Accessibility tools can enlarge glyphs without changing the viewport.
 const style=getComputedStyle(w);
 const font=[style.fontFamily,style.fontSize,style.fontWeight,style.lineHeight,style.letterSpacing,style.wordSpacing].join('|');
 const hit=same&&cached.width===box.width&&cached.height===box.height&&cached.font===font;
 const offset=m?.offset||0;
 if(hit&&!layoutPending&&cached.owner===state&&choosing===answers&&readingLeaves[leafIndex]?.[0].from===offset)return;
 if(layoutPending)clearPending();
 choosing=answers;
 // A temporary larger viewport can merge leaves. Keep the user's location
 // separate from the first character currently painted in the larger box.
 const anchor=m?.anchor??offset;
 readingLeaves=hit?cached.leaves:measureLeaves(line.words,box);
 leafIndex=choosing?readingLeaves.length-1:Math.max(0,readingLeaves.findLastIndex(part=>part[0].from<=anchor));
 readingCache={owner:state,page:key,text:line.words,font,width:box.width,height:box.height,viewportW:bounds.width,viewportH:bounds.height,
  big:prefs.big,choosing,warm:app.classList.contains('warm'),leaves:readingLeaves};
 displayLeaf();
 const visible=bookmark(state);
 if(!choosing&&m&&!m.backwards&&anchor>visible.offset)visible.anchor=anchor;
 if(choosing&&oldFocus>=0&&ctl.children[oldFocus]){
  if(sheet.open||sameChoiceDialog())returnTo=ctl.children[oldFocus];
  if(!sheet.open&&oldFocus>0)ctl.children[oldFocus].focus({preventScroll:true});
  if(action?.isConnected&&!action.disabled)action.focus({preventScroll:true});
 }
}
function displayLeaf(){
 const w=$('words'),part=readingLeaves[leafIndex],speaker=$('speaker'),hint=$('reminder');
 const line=unpack(current()),more=leafIndex+1<readingLeaves.length,who=playerName(state,line.who);
 w.hidden=choosing;hint.hidden=!choosing;
 speaker.textContent=choosing?'選択肢':who;
 subtitle();
 if(choosing){
  const text=Array.from(line.words.trim().replace(/\s+/g,' '));
  // Measure the choice column, which can be narrower than the preceding text.
  $('controls').hidden=false;
  const limit=Math.max(4,Math.min(24,Math.floor(page.clientWidth/14)-Array.from(who).length-3));
  const last=text.join('').match(/[^。！？「」]+[。！？…]?」?$/u)?.[0];
  let tail=last&&last.length>=6&&last.length<=limit?last:text.slice(-limit).join('');
  if(line.words.startsWith('「')&&text.length<=limit)tail=text.join('');
  const prefix=tail.length<text.length?(tail.endsWith('」')&&!tail.includes('「')?'「…':'…'):'';
  hint.textContent=who+'　'+prefix+tail;
  controls(more);
 }else{
  hint.textContent='';controls(more);
  w.removeAttribute('data-overflow');
  writeLines(w,part);
  if(w.scrollHeight>w.clientHeight+2)w.dataset.overflow='yes';
  w.scrollTop=0;
 }
 if(!choosing&&readingLeaves.length>1){
  const n=document.createElement('small');n.className='part';
  n.textContent=(leafIndex+1)+' / '+readingLeaves.length;
  n.setAttribute('aria-label','この文章の'+readingLeaves.length+'ページ中'+(leafIndex+1)+'ページ目');
  speaker.append(n);
 }
 if(readingCache)readingCache.choosing=choosing;
 bookmarks.set(state,{page:keyOf(),offset:part[0].from,answers:choosing});
}
function turnLeaf(i,answers=false){
 leafIndex=i;choosing=answers;
 displayLeaf();stageSize();save();guard(answers?460:330);
}
