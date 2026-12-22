'use strict';
// The only picture inputs for a postcard are the two title-screen assets.
// Never draw #world, #visitor, the ending canvas, or the player's save data.
const postcards=(()=>{
 const title='とある村で犬を雨宿りさせる事になった';
 const wording=[
  null,
  ['両手で耳をふさいだ私に、','どうやったら聞こえるだろう。'],
  ['人に見せるなら、もう少し','ましな顔で写りたかった。'],
  ['長靴の人が私の手首をつかんだわけが、','今ならわかる。'],
  ['私の名を書き足してくれた人が、','水の中でもう1度、私を見つけてくれた。'],
  ['あの人からは、うちの台所が','どんなふうに見えていたのだろう。'],
  ['傘を外すのが、少し遅かった。'],
  ['撮り直さなくてよかったと、','あの日はみんなで笑った。'],
  ['私のほかに、もう1人です。'],
  ['私の右の長靴は、町まで行った。'],
  ['4回目に、私は私を呼んでいた。'],
  ['戸棚の開け方まで、あの人は知っていた。'],
  ['戸の外で傘を持っていた人が、','私の背中で咳をした。'],
  ['向こう岸で、おじさんはまだ、','私を受け止めようと両腕を広げていた。'],
  ['梅干しを動かしたのは私だと、','母には分かった。私の声だけが届かなかった。'],
  ['私は、今日も生きている。']
 ];
 const emblem=n=>n===15?'TRUE END':'BAD END  '+String(n).padStart(2,'0');
 const link=()=>document.querySelector('meta[property="og:url"]').content;
 const description=n=>n?'『'+title+'』\n'+emblem(n)+'「'+ends[n][0]+'」\n'+ends[n][1]:'『'+title+'』\n雨の日、玄関に黒い犬が1匹。';
 const intent=n=>'https://twitter.com/intent/tweet?'+new URLSearchParams({text:description(n),url:link()}).toString();
 function paint(c,n,bg,logo){
  const g=c.getContext('2d'),green='#005960',warm=n===15?'#008f80':'#ea493c',cream='#fffbed';
  if(!g)throw Error('canvas unavailable');
  c.width=1200;c.height=630;
  const h=1200*bg.height/bg.width;
  g.drawImage(bg,0,(630-h)/2,1200,h);
  const font='"Amayadori Maru","Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans CJK JP",sans-serif';
  function pill(x,y,w,h,r,fill,border,l=0){
   g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
   g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fillStyle=fill;g.fill();
   if(l){g.strokeStyle=border;g.lineWidth=l;g.stroke()}
  }
  function oval(x,y,w,h,angle,color){
   g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);g.fillStyle=color;g.fill()
  }
  function paw(x,y,a,scale,color){
   g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);
   for(const [u,v,rad]of [[-18,-5,-.5],[-7,-15,-.2],[7,-15,.2],[18,-5,.5]])oval(u,v,5.4,8.1,rad,color);
   oval(0,6,11,9,0,color);oval(-7,10,8,6,-.55,color);oval(7,10,8,6,.55,color);g.restore()
  }
  const center=385;
  function line(t,y,size,max,color,border=false){
   g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
   g.font='700 '+size+'px '+font;
   const measure=g.measureText(t).width;
   if(measure>max)g.font='700 '+Math.floor(size*max/measure)+'px '+font;
   if(border){g.strokeStyle='white';g.lineWidth=10;g.strokeText(t,center,y,max)}
   g.fillStyle=color;g.fillText(t,center,y,max)
  }
  g.shadowColor='#00363888';g.shadowBlur=12;g.shadowOffsetY=6;
  const w=n?436:640;
  g.drawImage(logo,center-w/2,n?25:(630-w*logo.height/logo.width)/2,w,w*logo.height/logo.width);
  if(!n)return;
  pill(49,334,672,257,48,cream,'#067579',8);
  g.shadowBlur=0;g.shadowColor='transparent';g.shadowOffsetY=0;
  pill(58,343,654,239,39,cream,'#e9c979',2.5);
  pill(225,303,320,69,35,warm,'#fffef4',6);
  paw(262,339,-.27,.73,cream);paw(508,339,.27,.73,cream);
  line(emblem(n),339,31,190,'#fff');
  line(ends[n][0],423,69,562,green,true);
  g.strokeStyle='#f1b552';g.lineWidth=4;g.setLineDash([3,10]);g.lineCap='round';
  g.beginPath();g.moveTo(172,468);g.lineTo(598,468);g.stroke();g.setLineDash([]);
  const body=ends[n][1],rows=wording[n]?.join('')===body?wording[n]:[body];
  rows.forEach((v,i)=>line(v,rows.length===1?521:502+42*i,rows.length===1?35:32,613,'#15464b'));
 }
 let generation=0,url='';
 function clean(){
  generation++;
  if(url)URL.revokeObjectURL(url);url=''
 }
 async function load(src){
  const im=new Image();im.src=src;
  if(im.decode)try{await im.decode()}catch{}
  if(!im.naturalWidth)await new Promise((resolve,reject)=>{
   if(im.complete){reject(Error('missing picture'));return}
   im.onload=resolve;im.onerror=reject
  });
  return im
 }
 async function renderFile(n){
  const [bg,logo]=await Promise.all([load('art/sunny.webp'),load('art/title.webp')]);
  if(document.fonts)await Promise.race([document.fonts.load('700 48px "Amayadori Maru"').catch(()=>{}),new Promise(done=>setTimeout(done,1200))]);
  const canvas=document.createElement('canvas');paint(canvas,n,bg,logo);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
   canvas.width=canvas.height=1;
   if(blob)resolve(blob);else reject(Error('empty image'))
  },'image/jpeg',.96))
 }
 function open(n=0){
  clean();
  const serial=generation;
  const heading=n?'結果をシェア':'ゲームをシェア',text=description(n);
  const filename=n?'amayadori-'+String(n).padStart(2,'0')+'.jpg':'amayadori.jpg';
  modal(heading,'<div class="post15"><div class="postPicture"><img alt="雨の村を眺める黒い犬の後ろ姿" id="postImage" hidden><div id="postBusy">画像を準備しています…</div></div>'+
    '<button id="sendImage" disabled>画像をシェア</button><div class="postActions"><a id="postX" target="_blank" rel="noopener noreferrer">Xでシェア</a><a id="saveImage" hidden>画像を保存</a></div>'+
    '<div id="postStatus" role="status"></div><p class="how15">Xのボタンでは文章とリンクを渡します。画像も付けるときは「画像をシェア」からXを選ぶか、保存した画像を添付してください。</p>'+
    '<button id="copyPost">文章とリンクをコピー</button></div>');
  const alive=()=>generation===serial&&sheet.open&&!!$('postStatus');
  const msg=t=>{if(alive())$('postStatus').textContent=t};
  const send=$('sendImage'),download=$('saveImage'),im=$('postImage'),loading=$('postBusy');
  $('postX').href=intent(n);
  if(n)im.alt+='。'+text;
  $('copyPost').onclick=async()=>{
   const line=text+'\n'+link();
   try{await navigator.clipboard.writeText(line);msg('コピーしました。')}
   catch{
    if(!alive())return;
    msg('長押ししてコピーできます。');
    const area=document.createElement('textarea');area.readOnly=true;area.value=line;area.setAttribute('aria-label','シェアする文章');
    $('postStatus').append(area);area.focus();area.select()
   }
  };
  renderFile(n).then(blob=>{
   if(!alive())return;
   url=URL.createObjectURL(blob);im.src=url;im.hidden=false;loading.hidden=true;
   download.download=filename;download.href=url;download.hidden=false;
   let file,available=false;
   try{
    file=new File([blob],filename,{type:blob.type});
    available=!!navigator.share&&!!navigator.canShare?.({files:[file]})
   }catch{}
   if(!available){
    send.hidden=true;
    sheet.querySelector('.how15').textContent='画像を保存してから「Xでシェア」を開き、画像を添付してください。上の画像を長押ししても保存できます。';
    return
   }
   send.disabled=false;
   send.onclick=async()=>{
    if(!alive()||send.disabled)return;
    send.disabled=true;msg('');
    try{await navigator.share({files:[file],text:text+'\n'+link()})}
    catch(err){if(err?.name!=='AbortError')msg('共有できませんでした。画像を保存してから添付してください。')}
    finally{if(alive())send.disabled=false}
   }
  }).catch(()=>{
   if(!alive())return;
   send.disabled=false;send.textContent='画像を作り直す';send.onclick=()=>open(n);
   loading.textContent='画像を作れませんでした。';
   sheet.querySelector('.how15').textContent='Xには文章とリンクを渡せます。'
  })
 }
 return {open,clean,paint,description,intent,renderFile}
})();
