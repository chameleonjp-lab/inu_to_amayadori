'use strict';
// A vertical bar is a preferred line break. It is never added to the script,
// read-aloud text, backlog or saved story. Shorter screens may need more rows.
const reading=(()=>{
 const setPieces=[
  'こん、こん。|写真を拡大した指が止まった。|もう1度、こん、こん。',
  'むかし、|とある村にね。',
  '……ここまで、|入っていいのかい',
  '……いま、|誰に話してる？'
 ];
 const fixed=new Map(setPieces.map(s=>[s.replaceAll('|',''),s.split('|')]));
 // Named places, numbers and important lines can wrap before or after the phrase.
 const keep=/村境まで200メートル|あと200メートル|11時59分|空白のキー|……こん、こん。|こん、こん。|……|――|お前|村の真ん中に|すりガラスの向こうで|ごっそり|なっていた|変わっていた|たちの|山の斜面|1度も|言った|お礼のひとつ|下の熱いもの|見過ごせない|覚えてるか|してしまった|やらせた|した。|そいつ|どうしても|おはよう|見ていた|聞こえた|かけたとき|とある村の話|とある村|有湯村|杜有村|人面犬|村境まで|(?:午前|午後)?[0-9]+(?:,[0-9]{3})*(?:時[0-9]+分|時までに?|メートル|日間|日目|週間前|週間|日後|年前|往復|文字|日|人|年|件|時|分|度|枚|軒|本|回|匹|粒|つ|号|歳|台|周|か所)?|12時まで|軽トラック|天然温泉|温泉街|温泉宿|ひょいと|パソコン|ブックマーク|フロントガラス|バッテリー|残量 1%|スマホ|スリッパ|スピーカー|メッセージ|バックミラー|スイッチ|ワイパー|シャッター|チャイム|決定キー|変換キー|すりガラス|おじいさん|おじさん|おにぎり|いっしょに|あんた|おやすみ|おはよう|ありがとう|誰にも|誰かに|ひとつ|ひと言|さよなら|というわけで|行ってきます|わからない|かもしれない|ひと口|気に入っている|できなかった|いなかった|なかった|じゃないか|だろうね|いいかい|いつまで|見に行った|言わずに|出なさい|言わない|思ってた|ぴくぴく|ぴたりと|ぽたぽたと|さっきまで|聞いていた|閉ざされた|手を合わせ|よくしてくれた|つもりだ|悪神ではない|よく聞いて|寝てしまった|思い出し|かかって|やっぱり|一大行事|村の外|神様|土地神|森の神|村の名前|親御さん|目撃情報|防犯カメラ|すきま風|水源跡|集会所|捜索願|逃げ道|好感度|終わってる|一面の緑|真っ黒な水|あのときも|思わなかった|荷物をまとめて|あさっての昼までに/g;
 const kana=/[ぁ-ん]/, kanji=/[一-龯々]/;
 const particles=/[はをもがでとのにへや]/;
 // Extra turns of phrase for long utterances and clauses without punctuation.
 const turns=[
  "背中は|自分じゃ|届かなくてね",
  "あんたと同じもので|いいよ",
  "昔聞いた話を|してやろうか",
  "雨が降り続いたことが|あったんだ",
  "ちゃんと|名前をつけ直すんだね",
  "今日の昼、|12時までに",
  "みんなを村の外へ|逃がしてください",
  "あんたのために|開けておいた道は",
  "話していいと|思ったのかい？",
  "軽トラックの助手席で|溺れた"
 ].filter(t=>t.includes('|')).map(t=>[t.replaceAll('|',''),t.split('|').slice(0,-1).map((_,i,a)=>a.slice(0,i+1).join('').length)]);
 function plan(text,cap,units=null,ending=false){
  const size=text.length;
  if(!size)return [];
  const pos=[0];
  for(let i=0;i<size;i++)pos.push(pos[i]+(units?.[i]??1));
  const pattern=fixed.get(text);
  if(pattern&&(ending||cap<32)){
   let cursor=0;
   if(pattern.every(s=>{const start=cursor;cursor+=s.length;return pos[cursor]-pos[start]<=cap+.001}))return pattern;
  }
  if(pos.at(-1)<=cap+.001)return [text];
  const bonus=new Set(),barrier=new Set();
  for(const [match,positions] of turns){
   const at=text.indexOf(match);if(at>=0)for(const k of positions)bonus.add(at+k);
  }
  for(const item of text.matchAll(keep)){
   const a=item.index,end=a+item[0].length;
   if(pos[end]-pos[a]+(/[、。！」』]/.test(text[end])?1:0)>cap)continue;
   for(let i=a+1;i<end;i++)barrier.add(i);
  }
  function penalty(i){
   const prev=text[i-1],next=text[i];
   if(i===size)return 0;
   if(/[0-9]/.test(prev)&&/[0-9]/.test(next))return Infinity;
   if(units?.[i]===0||barrier.has(i)||/[「『（【〈]/.test(prev)||/^[　。、！？!?）」』】・っゃゅょー々]/.test(next))return Infinity;
   if(/[。！？　]/.test(prev))return 0;
   if(/[。、！？」「！]/.test(text[i+1])&&!(prev==='、'||prev==='…'))return 270;
   if(/[。！？　]/.test(text[i-2]))return 300;
   if(prev==='、')return 3;
   if(bonus.has(i))return 6;
   if(next==='「'||next==='『'||next==='…'||prev==='…')return 10;
   if(particles.test(next)||/[たてだれらいう]/.test(next)&&kana.test(prev))return 160;
   if(particles.test(prev))return 21;
   if(kanji.test(next)&&kana.test(prev))return 33;
   if(/[ぁ-ん]/.test(next)&&kanji.test(prev))return 110;
   if(kanji.test(prev)&&kanji.test(next))return 145;
   if(/[ァ-ヶ]/.test(prev)&&/[ァ-ヶ]/.test(next))return 220;
   return 78;
  }
  const score=Array(size+1).fill(Infinity),cut=[];score[size]=0;
  for(let i=size-1;i>=0;i--){
   if(units?.[i]===0)continue;
   for(let j=i+1;j<=size;j++){
    const w=pos[j]-pos[i];if(w>cap+.001)break;
    if(!Number.isFinite(score[j]))continue;
    const remain=(cap-w)/cap;
    const tiny=w<3.6?380:w<5?84:0;
    const row=text.slice(i,j);
    // A short fragment of the following sentence should move to the next row.
    const tail=/[。！？　][^。！？　]{1,4}$/.test(row)&&j!==size&&!/[。！？　、]$/.test(row)?63:0;
    const split=j!==size&&/[のと]/.test(text[j-1])&&!bonus.has(j)?20:0;
    const p=score[j]+penalty(j)+23+tiny+tail+split+remain*remain*(ending?165:j===size?48:63);
    if(p<score[i]){score[i]=p;cut[i]=j}
   }
  }
  if(!cut[0])return [text];
  const lines=[];for(let at=0;at<size;at=cut[at])lines.push(text.slice(at,cut[at]));
  return lines;
 }
 const originals=new WeakMap();
 function tokens(el){
  const paragraphs=[[]];
  function visit(item,tag){
   const row=()=>paragraphs.at(-1);
   if(item.nodeType===3){
    for(const ch of item.data){
     if(ch==='\n')paragraphs.push([]);else row().push({ch,tag});
    }
   }else if(item.nodeName==='BR')paragraphs.push([]);
   else if(item.nodeName==='RUBY'){
    const ch=[...item.childNodes].filter(n=>n.nodeName!=='RT').map(n=>n.textContent).join('');
    row().push({ch,ruby:item});
   }else for(const n of item.childNodes)visit(n,item.nodeName==='STRONG'?item:tag);
  }
  visit(el,null);return paragraphs;
 }
 function prepare(el){
  if(!el||!el.clientWidth)return;
  let old=originals.get(el);
  if(!old){old={paragraphs:tokens(el)};originals.set(el,old)}
  const style=getComputedStyle(el);
  const advance=parseFloat(style.fontSize)+(parseFloat(style.letterSpacing)||0);
  const width=el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  const cap=(width-.65)/advance;
  if(cap<5||old.cap===cap)return;
  old.cap=cap;
  const output=document.createDocumentFragment();
  const result=el.matches('.ending p');
  for(const atoms of old.paragraphs){
   const units=[],text=atoms.map(a=>a.ch).join('');
   for(const a of atoms){
    const annotation=a.ruby?.querySelector('rt')?.textContent.length||0;
    units.push(Math.max(a.ch.length,annotation*.57));
    for(let i=1;i<a.ch.length;i++)units.push(0);
   }
   const lines=plan(text,cap,units,result);
   let cursor=0;
   lines.forEach(line=>{
    const row=document.createElement('span');row.className='jp-line';
    let count=0,tag=null,run=null;
    while(count<line.length&&cursor<atoms.length){
     const a=atoms[cursor++];count+=a.ch.length;
     if(a.ruby){row.append(a.ruby.cloneNode(true));run=null;continue}
     if(!run||tag!==a.tag){
      tag=a.tag;run=document.createTextNode('');
      if(tag){const copy=tag.cloneNode(false);copy.append(run);row.append(copy)}else row.append(run);
     }
     run.appendData(a.ch);
    }
    output.append(row);
   });
  }
  return ()=>{el.classList.add('typeset');el.replaceChildren(output)};
 }
 function paint(nodes){
  const changes=Array.from(nodes,prepare).filter(Boolean);
  for(const commit of changes)commit();
 }
 return {paint,plan};
})();
function layoutReading(){
 if(app.dataset.vision)return;
 if(app.dataset.mode==='play'){
  if(!['echo','years','letters','address','vow'].includes(state.id)||state.id==='address'&&state.ptr>0)
   reading.paint(page.querySelectorAll('#words,.choice>span'));
  opening.place();
 }else if(app.dataset.mode==='end')reading.paint($('result').querySelectorAll('.ending p'));
}
function layoutDialog(){
 reading.paint(sheet.querySelectorAll('.history .entry,.picked,.row b,.explain,:scope>p:not(:has(.explain))'));
}
