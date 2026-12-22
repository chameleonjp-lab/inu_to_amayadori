'use strict';
// Every shot is composed in its final state. Temporary exposures cover it
// while the text stays readable. Nothing here advances or scores the story.
const cutImages={pour7:'p3-half',listen3:'pipe-window',hot3:'d-before'};
const sceneMotion=[];
let basinSlide=null;
function basinInMotion(){return !!basinSlide&&basinSlide.playState==='running'}
function finishSceneMotion(){
 for(const a of sceneMotion)a.cancel();
 sceneMotion.length=0;
 basinSlide=null;
}
function directCut(k,fresh){
 const picture=$('world').lastElementChild,props=$('props');
 const find=name=>props.querySelector('.'+name);
 const layer=(name,body='')=>{
  const node=document.createElement('div');
  node.className=name;node.textContent=body;props.append(node);
  return node;
 };
 // Use the same crop as the original plate, including during orientation changes.
 // If a supplementary painting is missing the underlying illustration stays visible.
 const second=name=>{
  const node=layer('insert '+name),img=preload(cutImages[k]);
  node.style.backgroundImage='url("'+img.src+'")';
  if(img.complete&&!img.naturalWidth)node.hidden=true;
  else if(!img.complete)img.addEventListener('error',()=>{node.hidden=true},{once:true});
  return node;
 };
 const move=fresh&&!prefs.soft&&!document.hidden&&
  (prefs.dogMotion||!['turn5','teach6','listen3','towel7'].includes(k));
 const animate=(el,frames,duration,delay=0,easing='ease-in-out',fill='backwards')=>{
  if(!move||!el?.animate)return null;
  // No completion callbacks. Cancelling (even on the same frame) reveals
  // the finished shot behind the animation and cannot touch the next page.
  const a=el.animate(frames,{duration,delay,easing,fill});
  sceneMotion.push(a);
  return a;
 };
 const focus=(scale,duration)=>animate(picture,[{scale},{scale:1}],duration,0,'ease-out');
 const dim=(alpha,duration,delay=0)=>animate(layer('exposure'),[{opacity:alpha},{opacity:0}],duration,delay);
 const flutter=(node,duration,delay=0)=>animate(node,[{translate:'0 0'},{translate:'1.3px 0'},{translate:'-1px .45px'},{translate:'.4px 0'},{translate:'0 0'}],duration,delay,'ease-out');
 switch(k){
  case 'start3':{
   // The sound of chopsticks precedes the shutter by 385 ms.
   if(!move)break;
   animate(layer('exposure'),[{opacity:0},{opacity:.88,offset:.45},{opacity:0}],212,294);
   break;
  }
  case 'turn5':{
   if(!move)break;
   const dog=picture.querySelector('.visitor');
   if(dog?.dataset.footing){
    // Each cell is a complete painted pose. Cut on weight transfer,
    // without stretching the legs or letting the former face show through.
    const poses=['0% 0%','100% 0%','0% 100%','100% 100%'];
    animate(dog.querySelector('.face'),poses.map((backgroundPosition,i)=>({
     backgroundPosition,offset:[0,.23,.48,.82][i],easing:'steps(1,end)'
    })).concat({backgroundPosition:poses[3]}),880,0,'linear');
    animate(dog,[
     {transform:'translateX(0%)'},
     {transform:'translateX(1%)',offset:.23},
     {transform:'translateX(6%)',offset:.42},
     {transform:'translateX(30%)',offset:.79},
     {transform:'translateX(35%)'}
    ],880,0,'linear');
   }else{
    // When the strip isn't ready, keep the supplied portrait until the cut.
    animate(dog,[{transform:'none'},{transform:'translateX(35%)'}],445,0,'steps(1,end)');
    animate(layer('lids'),[
     {clipPath:'inset(50% 0)',opacity:0},
     {clipPath:'inset(0)',opacity:1,offset:.37},
     {clipPath:'inset(0)',opacity:1,offset:.56},
     {clipPath:'inset(50% 0)',opacity:0}
    ],350,280,'linear');
   }
   break;
  }
  case 'tag13':{
   if(!move)break;
   const frame=a=>({transform:'perspective(850px) rotateY('+a+'deg)'});
   const label=find('tagLabel'),front=layer('tagLabel frontLabel');
   front.innerHTML='迷子の送り札<br><small>帰るところ</small>';
   animate(picture.querySelector('.talisman'),[frame(0),frame(180)],860);
   animate(front,[{...frame(0),opacity:1},{...frame(90),opacity:1}],430,0,'ease-in');
   animate(label,[frame(-90),frame(0)],430,430,'ease-out');
   break;
  }
  case 'teach6':{
   if(!move)break;
   // Each keypress sounds 310 ms apart. The last glyph is real text in
   // the base composition, so it survives a settings change or a reload.
   const at=(el,delay,ms)=>animate(el,[{opacity:1},{opacity:1}],ms,delay,'linear','none');
   const slot=find('candidate');
   if(!slot)break;
   animate(slot,[{opacity:0},{opacity:0}],646);
   for(const [i,c] of ['守','盛'].entries()){
    const alt=layer('candidate typed',c);
    at(alt,26+310*i,310);
   }
   break;
  }
  case 'camera10':
   animate(find('lensStill'),[{filter:'brightness(0)'},{filter:'brightness(.07)',offset:.23},{filter:'brightness(1)'}],760);
   break;
  case 'morning11':
   animate(find('ngFold'),[{clipPath:'inset(0% 0 0)'},{clipPath:'inset(100% 0 0)'}],718);
   break;
  case 'pour7':{
   const tea=second('teaFill');
   if(!move)break;
   // Follow the inner curve of the bowl. The foreground lip and the tile
   // remain fixed, with a last reflected droplet after the stream stops.
   animate(tea,[
    {clipPath:'ellipse(0% 0% at 50% 73.5%)'},
    {clipPath:'ellipse(17% 4.3% at 50% 71.7%)',offset:.35},
    {clipPath:'ellipse(24% 8.6% at 50% 69.4%)',offset:.76},
    {clipPath:'ellipse(26% 10% at 50% 69%)'}
   ],420,0,'ease-out');
   animate(layer('teaGleam'),[{opacity:0,scale:'.32'},{opacity:.6,offset:.24},{opacity:0,scale:'1.3'}],492,148);
   animate(layer('lastDrop'),[{opacity:0,scale:'.1'},{opacity:.9,scale:'1',offset:.23},{opacity:0,scale:'1.6'}],472,504);
   break;
  }
  case 'listen3':
   animate(second('pipeCut'),[{opacity:0},{opacity:0,offset:.29},{opacity:1}],1020);
   break;
  case 'letters7':
   animate(find('hi-water'),[{opacity:1},{opacity:0}],595);
   animate(find('traceChar'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],854,340,'linear');
   break;
  case 'hot3':{
   animate(second('lastAutumn'),[{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0%)'}],692);
   if(!move)break;
   const date=find('stampDate');
   animate(date,[{opacity:0},{opacity:1}],120,343);
   animate(layer('stampDate priorDate','6月9日　試験中止後の点検'),[{opacity:1},{opacity:1,offset:.74},{opacity:0}],343);
   break;
  }
  case 'god54':
   basinSlide=animate(find('basinArt'),[
    {transform:'translate(-46%,114%) scale(1.18) rotate(-8deg)'},
    {transform:'translate(1%,-2%) scale(1) rotate(2deg)',offset:.78},
    {transform:'translate(0,0) rotate(-1deg)',offset:.88},
    {transform:'none'}
   ],734,0,'ease-out');
   break;
  case 'liar5':
   flutter(picture,288);
   break;
  case 'phone21':
  case 'bad10.23':
   animate(layer('hushed'),[{opacity:0},{opacity:.75}],k==='phone21'?625:1310);
   break;
  case 'echo22':
   animate(picture,[{scale:1},{scale:1.075,offset:.75},{scale:1.064}],1310);
   animate(layer('pillowShadow'),[{opacity:0},{opacity:1}],1110);
   break;
  default:
   if(!move)break;
   // Short shifts of light and focus follow a discovery, never a prompt.
   if(exposures[k]){
    const [before,beat,ms]=exposures[k];
    animate(picture,[before,beat,1].map(n=>({filter:'brightness('+n+')'})),ms,0,'ease-out');
   }else if(audibleBeats[k]){
    for(const at of audibleBeats[k])flutter(picture,167,at);
   }else if(sightlines[k]){
    const [scale,ms]=sightlines[k];
    focus(scale,ms);
   }else if(k==='bad4.2')animate(find('lastDigit'),[{opacity:0},{opacity:1}],530,296);
   else if(k==='bad8.4')dim(.95,309);
 }
}
const exposures={
 towel7:[.84,1.04,520],rice2:[.88,1.09,680],wellCheck6:[.36,.74,620],
 dig21:[.3,.54,690],recall2:[.92,.62,540],run24:[.15,.42,610],
 noon4:[.25,1.08,940],'bad2.10':[.54,1.03,726],'bad5.11':[.45,.89,948],
 'bad12.30':[.61,1.07,964]
};
const audibleBeats={
 'bad1.10':[0,275,669],'bad2.14':[0],'bad3.17':[0],
 'bad10.19':[0,275,669],'bad13.10':[378],dig36:[0,170]
};
const sightlines={
 'bad6.20':[1.034,728],bed4:[1.043,670],floor4:[1.048,790],gift33:[1.073,712],
 'bad7.11':[1.065,960],'bad9.18':[1.038,584],'bad9.19':[1.033,510],
 'bad11.8':[1.058,815],'bad14.11':[1.064,1480]
};
