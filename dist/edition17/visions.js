'use strict';
// A scene has one committed page. Pointer motion only previews the next image.
const visionArt=[
 [],['latch','jam','current','floodwater','gouges'],['slipper','end2','pane','finger'],['end3','pick'],['hall','breach','paper','current','floodwater','finger'],
 ['eaves','end5','broken-bridge','ruins'],['chart','end6','paper','current','floodwater','stand','pole'],['bridge','family','bank','broken-bridge'],['sun-lap','clear-road','mirror','end8'],
 ['tagwood','end9','road','stand'],['faucet','end10','sink','finger'],['quilt-morning','end11','kitchen'],['guest-shoes','end12','crowd'],
 ['chart','span','end13','vertical','finger'],['end14']
];
if(typeof scenes!=='undefined'){
 for(let n=1;n<=14;n++){
  const node=scenes['bad'+n];
  const frames=(node?.sequence||[]).map(s=>s.art).filter(k=>typeof k==='string'&&k);
  visionArt[n]=[...new Set([...visionArt[n],...(node?.extraArt||[]),...frames])];
 }
}
const visionAssets=[...new Set([...visionArt.flat(),'highland','cloth','pane'])];
const visions=(()=>{
 let root,studio,canvas,ctx,part=null,anim=0,live=null,drag=null,token=0;
 let H,V,observer,still=false,cycle=0,inkLayer,watchdog=0;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 const step=(t,n,d=1)=>ease((t-n)/d);
 const tau=2*Math.PI,cream='#ffedd0';
 const valid=name=>preloads[name]?.complete&&preloads[name].naturalWidth>0;
 function warm(n){for(const key of visionArt[n])preload(key)}
 function saveLayer(f){ctx.save();f();ctx.restore()}
 function alpha(a,f){if(a>0)saveLayer(()=>{ctx.globalAlpha*=clamp(a);f()})}
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function clip(x,y,w,h,f){saveLayer(()=>{ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();f()})}
 function shade(amount){rect(0,0,600,H,'rgba(1,5,8,'+clamp(amount)+')')}
 function spot(x,y,r,...colors){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function stroke(P,c,w=2){
  ctx.beginPath();for(const [x,y]of P)ctx.lineTo(x,y);
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin=ctx.lineCap='round';ctx.stroke()
 }
 function words(s,x,y,size=32,c=cream,max=535){
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='600 '+size+'px "Hiragino Mincho ProN","YuMincho","Noto Serif CJK JP",serif';
  ctx.fillStyle=c;ctx.fillText(s,x,y,max)
 }
 function light(s,x,y,size=32,c=cream,max){
  saveLayer(()=>{ctx.shadowColor='#030506';ctx.shadowBlur=10;words(s,x,y,size,c,max);ctx.shadowBlur=4;words(s,x,y,size,c,max)})
 }
 // Cover at native aspect ratio. Focus is expressed in image space, destination in stage space.
 function cover(k,z=1,x=.5,y=.5,u=.5,v=.5){
  if(!valid(k))return;
  const im=preloads[k],scale=Math.max(600/im.naturalWidth,H/im.naturalHeight)*z;
  const w=im.naturalWidth*scale,h=im.naturalHeight*scale;
  const X=Math.max(600-w,Math.min(0,600*u-x*w)),Y=Math.max(H-h,Math.min(0,V*v-y*h));
  ctx.drawImage(im,X,Y,w,h);return {X,Y,w,h}
 }
 function cross(k,a,...args){alpha(a,()=>cover(k,...args))}
 function lens(x,y,r,f){saveLayer(()=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.clip();f()})}
 function card(k,x,y,w,angle=0,f=()=>{}){
  if(!valid(k))return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(angle);ctx.scale(w/500,w/500);
   ctx.shadowColor='#000c';ctx.shadowBlur=24;ctx.shadowOffsetY=8;
   ctx.drawImage(preloads[k],-250,-250,500,500);ctx.shadowColor='transparent';f()
  })
 }
 function vignette(x=300,y=V*.51,r=Math.max(510,V*.81)){
  rect(0,0,600,H,spot(x,y,r,'#0000','#07080704','#0507087d','#020507eb'))
 }
 let sceneTime=0;
 function water(level,t){
  if(level>H+25)return;
  const clock=sceneTime,flow=clock*.86+t*.58;
  const wave=x=>level+13*Math.sin(.019*x+flow*1.71)+7*Math.sin(.041*x-flow*2.1)+3*Math.sin(x*.081+flow*3.65);
  saveLayer(()=>{
   // Wet reflection beneath the door, foam with different travel and depth.
   const edge=new Path2D();
   edge.moveTo(-5,wave(-5));
   for(let x=-5;x<=604;x+=3)edge.lineTo(x,wave(x));
   edge.lineTo(604,H+1);edge.lineTo(-5,H+1);ctx.clip(edge);
   const size=Math.max(H-level+146,844);
   if(valid('current'))ctx.drawImage(preloads.current,-104+82*Math.sin(flow*.47),level-93+31*Math.cos(flow),size,size);
   if(valid('floodwater'))alpha(.54+.11*Math.sin(flow*.52),()=>{
    ctx.drawImage(preloads.floodwater,-108-87*Math.sin(flow*.67),level-54-17*Math.cos(flow*1.8),size,size)
   });
   const g=ctx.createLinearGradient(0,level-8,0,level+142);
   g.addColorStop(0,'#05172999');g.addColorStop(.27,'#bb93613a');g.addColorStop(1,'#080d1410');rect(0,level-40,600,H,g);
   for(let j=0;j<105;j++){
    const x=(j*111.13+clock*(32+j%11)*((j%2)*2-1)+9000)%653-24;
    const y=wave(x)+2+Math.pow(j%16/16,2)*89;
    const w=3+j%20;
    stroke([[x,y],[x+w*.44,y+Math.sin(j+flow)*4],[x+w,y-2]],j%3?'#c5d8da46':'#f6d49686',.8+j%3)
   }
  });
  if(part.next===1&&t>=1.3)spray(level+18,clock,.32)
 }
// START SHORTS
 // Short stories 01–05. A beat can last several taps at a large print size.
 // The gesture count is independent from the paragraph and the elapsed time.
 let frameA=null,stampA=0;
 function lensA(t){
  const b=part.beatsA?.[state.ptr]??0;
  const key=part.next+'-'+b+(part.next===3&&b===19?'-'+state.ptr:'');
  const now=performance.now();
  if(key!==frameA){frameA=key;stampA=now}
  const sec=reduced()?9:(now-stampA)/1000;
  return {b,sec,pan:step(sec,0,.58)};
 }
 function circleA(x,y,r,c,w=1){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 function registerA(x,y,r,c){
  for(const i of [-1,1])for(const j of [-1,1]){
   stroke([[x+r*i,y+(r-23)*j],[x+r*i,y+r*j],[x+(r-23)*i,y+r*j]],c,2.3)
  }
 }

 // The closeups reuse the same toe, fingertip and cuff on both sides of the cut.
 function fingertipA(x,y,r,size=1,cold=false){
  if(!valid('finger'))return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(r);ctx.scale(size,size);
   ctx.beginPath();ctx.moveTo(116,47);ctx.bezierCurveTo(75,20,33,-15,7,-5);
   ctx.bezierCurveTo(-20,4,-9,27,11,45);ctx.lineTo(142,171);ctx.lineTo(228,118);ctx.closePath();ctx.clip();
   ctx.drawImage(preloads.finger,-229,-196,502,502);
   rect(-19,-16,280,233,cold?'#25405567':'#190e0952')
  })
 }
 function ankleA(x,y,scale,strap,a){
  saveLayer(()=>{
   ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(-.40);
   const g=ctx.createLinearGradient(-59,0,49,2);
   ['#131317','#414242','#737474','#3f3f3f','#161714'].forEach((c,i)=>g.addColorStop(i/4,c));
   ctx.beginPath();ctx.moveTo(-64,184);ctx.lineTo(-42,65);ctx.bezierCurveTo(-48,22,-78,-6,-90,-39);
   ctx.bezierCurveTo(-115,-117,-33,-136,5,-83);ctx.lineTo(46,28);ctx.lineTo(72,180);ctx.closePath();ctx.fillStyle=g;ctx.fill();
   ctx.save();ctx.clip();
   for(let i=0;i<52;i++)stroke([[-104,i*5-101],[-9,i*5-99],[70,i*5-111]],i%2?'#23242166':'#a4a29166',1.6);
   ctx.restore();
   if(strap){
    for(const [w,c] of [[31,'#100e0d'],[24,'#674f3a'],[18,'#28211a']]){
     ctx.beginPath();ctx.moveTo(-63,53);ctx.bezierCurveTo(-56,90,65,92,47,43);
     ctx.bezierCurveTo(-80,79,-199,-73,-316,-15);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()
    }
    ctx.translate(-80,23);ctx.rotate(.24);
    ctx.strokeStyle='#beb69b';ctx.lineWidth=6;ctx.strokeRect(-21,-13,42,27)
   }else{
    for(let i=0;i<5;i++){
     ctx.beginPath();ctx.moveTo(-49,64);ctx.bezierCurveTo(-107,46,-151,27,-190-i*17,54+Math.cos(a*2+i)*27);
     ctx.lineTo(-182-i*14,118+Math.sin(a+i)*23);ctx.quadraticCurveTo(-85,104,52,86-i*4);
     ctx.lineTo(44,38+i*2);ctx.closePath();ctx.fillStyle=i%2?'#b1c2c53d':'#3846488f';ctx.fill();
     ctx.strokeStyle='#b0b8b869';ctx.lineWidth=2;ctx.stroke()
    }
   }
  })
 }
 function latch(t,a){
  const {b,sec,pan}=lensA(t);
  if(b<=7){
   const gap=b===7?pan:0;
   const tremble=b===5?(Math.sin(sec*96)*3*(1-step(sec,.77,.12))):0;
   if(b===7)cover('mDoor',1,.23,.74);else cover('ears-glass',1.2,.46,.36);
   saveLayer(()=>{
    ctx.translate(tremble-240*gap,0);
    const k=cover('latch',1.04,.49,b===7?.71:.35);
    if(!k)return;
    if(b===5){
     const glass=step(sec,.66,.025)*(1-step(sec,.7,.16));
     alpha(glass*.4,()=>rect(0,0,600,Math.max(0,k.Y+k.h*.218),'#a2d1df'));
     const x=k.X+k.w*.25,y=k.Y+k.h*.51;
     alpha(glass*.9,()=>circleA(x,y,k.w*.07,'#ecdbb2',2.5))
    }
   });vignette();return
  }
  if(b===18){
   cover('aExit',1,.49,.68);water(V*.73,t);
   ankleA(405,V*.68,Math.min(.93,V/570),false,a);water(V*.82,t);vignette();return
  }
  if(b===8||b===9){
   // Only the tips of the hairs catch the light. The same clump lies inside
   // the bag when it is opened again.
   cover('latch',3.15,.34,.694);shade(.12);
   const dx=b===9?24:0,dy=b===9?16:0;
   saveLayer(()=>{
    ctx.translate(300,V*.52);ctx.rotate(-.09);
    const s=Math.min(1,V/408);ctx.scale(s,s);
    if(b===9){
     ctx.fillStyle='#d5d6ca42';ctx.beginPath();ctx.moveTo(-230,-148);ctx.lineTo(230,-169);ctx.lineTo(183,172);ctx.lineTo(-201,191);ctx.closePath();ctx.fill();
     for(let i=0;i<8;i++)stroke([[-225+54*i,-150],[-160+39*i,-79],[-175+50*i,172]],'#e0edf02b',3)
    }
    for(let i=0;i<102;i++){
     const x=(i*17%97)-69,y=(i*31%81)-37;
     const spread=b===9?(i%3-1)*pan*32:0;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+35,y-20+i%37,x+57+i%48+spread,y-54+i%88+spread);
     ctx.strokeStyle=i%13===0?'#acb3b1a1':'#090b0dd1';ctx.lineWidth=i%4?.85:1.62;ctx.stroke()
    }
    for(const i of [-1,1]){
     const x=17+dx+Math.sin(a)*2,y=dy+i*(7+(b===9?14*pan:12*(1-pan)));
     stroke([[x,y],[375,-180+i*26]],'#5a341d',12);
     stroke([[x,y-2],[375,-181+i*26]],'#d2ad7e',8);
     stroke([[x+1,y-4],[375,-184+i*26]],'#ffdfaea8',1.6)
    }
   });vignette();return
  }
  // Jammed door. Unlocking and moving the leaf are two separate actions.
  const unlock=.60*step(t,0,.30)+.40*step(t,.48,.33);
  const strikeSec=live&&b===35?(performance.now()-live.start)/1000:b>=37?2:0;
  const kneel=b===25?pan:b>25?1:0;
  const peek=b===31?.65*pan:b===32?(.65+.35*pan):b===32.5||b===33?1:0;
  const open=step(t,1,.77)*(b===34?1-pan:b>=35?0:1);
  const look=b>=35?step(t,3,.9):0;
  cover('jam',1.04,.50+.015*Math.sin(a*.39),.42);
  if(peek)alpha(peek,()=>{
   const k=cover('cover',1.01,.755,.442,.50,.46);
   if(!k)return;
   const x=k.X+k.w*.738,y=k.Y+k.h*.445;
   if(b===32.5||b===33){
    const d=b===32.5?pan:1;
    saveLayer(()=>{
     ctx.translate(x,y);ctx.rotate(-.63*d);
     ctx.beginPath();ctx.moveTo(-14,17);ctx.lineTo(-16,-24);ctx.quadraticCurveTo(-14,-43,-4,-30);
     ctx.lineTo(22,13);ctx.fillStyle='#0b121b';ctx.fill();ctx.strokeStyle='#9da5b3';ctx.lineWidth=1.7;ctx.stroke()
    })
   }
   for(let i=0;i<4;i++)rect(235+i*7,V*.42+Math.sin(i*72)*29,6,3,'#f9c779')
  });
  if(!valid('latch')){water(V*.8,t);return}
  const im=preloads.latch,S=Math.max(1.54,H/646)*(1+.08*kneel+.24*peek+.10*look);
  const knock=Math.sin(strikeSec*85)*step(strikeSec,.64,.03)*(1-step(strikeSec,.72,.12));
  const shake=b===34?Math.sin(pan*tau)*7:knock*4;
  const seam=300+look*65+shake,top=Math.max(H-S*660,Math.min(0,V*(.51-.10*kneel+.13*look)-317*S));
  const gap=(27+61*peek)*open;
  if(open>.28&&peek<.93){
   const g=step(open,.28,.68),u=300+g*5+Math.sin(t*57)*g*2;
   const v=V*.35;
   saveLayer(()=>{
    clip(seam-gap*S*.5,v-64,gap*S,121,()=>{
     ctx.beginPath();ctx.moveTo(u-57,v+59);ctx.lineTo(u-15,v-14);ctx.lineTo(u-14,v+8);ctx.lineTo(u+5,v-39);
     ctx.lineTo(u-1,v+2);ctx.lineTo(u+27,v-18);ctx.lineTo(u+8,v+31);ctx.lineTo(u+46,v+75);ctx.closePath();
     ctx.fillStyle='#c59b65';ctx.fill();ctx.strokeStyle='#f1dcb4';ctx.lineWidth=2;ctx.stroke()
    })
   })
  }
  saveLayer(()=>{
   ctx.translate(seam,top);ctx.scale(S,S);ctx.translate(-220,0);
   const left=-gap*.53,right=gap*.47;
   // Trim the two leaves at the original central seam. The bolt travels with the left leaf.
   clip(left,0,220,660,()=>ctx.drawImage(im,left,0,440,660));
   clip(220+right,0,220,660,()=>ctx.drawImage(im,right,0,440,660));
   if(open>0){
    const g=ctx.createLinearGradient(220+left,0,220+right,0);
    g.addColorStop(0,'#010106da');g.addColorStop(.19,'#0101062d');g.addColorStop(.84,'#0101062d');g.addColorStop(1,'#010106da');
    rect(220+left,0,gap,660,g)
   }
   ctx.translate(left,0);
   const tile=(sx,sy,w,h,x,y,W=w,B=h)=>ctx.drawImage(im,sx/440*im.naturalWidth,sy/660*im.naturalHeight,w/440*im.naturalWidth,h/660*im.naturalHeight,x,y,W,B);
   if(unlock>0){
    tile(214,216,6,26,214,309);
    tile(220,216,44,34,220+gap,307);
    tile(131,341,42,50,88,340);tile(92,290,41,14,92,324,41,14);
    tile(85,309,179,32,85-unlock*56,309);
    tile(90,326,40,56,90-unlock*41,326)
   }
   // Two gouges terminate at the actual metal. Keep the same plank after the gesture.
   for(let i=0;i<2;i++){
    const r=drag&&b===35?clamp((t-3)*.70-i*.18):step(strikeSec,i*.275,i?.39:.275);
    if(!r)continue;
    const sx=220+(233-seam)/S+i*14,sy=Math.min(250,Math.max(120,(V*.23-top)/S));
    const points=Array.from({length:29},(_,j)=>{
     const q=r*j/28;
     return [sx+q*3+Math.sin(j*2.42)*.55,sy+(i?308:296)*q-sy*q]
    });
    stroke(points,'#170f0bcc',5.4);stroke(points,'#af7750',2.2);stroke(points,'#ffe0a4',.8);
    if(b===35&&strikeSec<.82){
     const tip=points.at(-1);fingertipA(tip[0],tip[1],i?.23:.08,.39,true)
    }
    for(let j=3;j<points.length;j+=5){
     const [x,y]=points[j];stroke([[x,y],[x+3,y+6]],'#e1bd85a5',.73)
    }
   }
  });
  water(V*(.87-.18*kneel+.09*look)+3*Math.sin(a),t);
  if(b===25&&pan>.14){
   const q=Math.min(1,V/580);
   ankleA(438,V*.74+Math.sin(a)*4,q,true,a);
   water(V*.86,t)
  }
  if(b===40){
   const x=221,y=V*(.38+.13*pan);
   saveLayer(()=>{
    const k=Math.min(1.08,V*.00155);
    ctx.translate(x,y);ctx.scale(k,k);
    for(const i of [1,0]){
     const xx=77*i,yy=i?32:0;
     fingertipA(xx,yy,.48,1.24,true);
     saveLayer(()=>{
      ctx.translate(xx+9,yy+12);ctx.rotate(-.65);
      for(let j=0;j<6;j++){
       const dx=-14+5*j,dy=-4+Math.sin(j*2)*3;
       stroke([[dx,dy],[dx+5,dy-5-j%3*2]],j%2?'#c99a5d':'#ffdb97',2.4)
      }
     })
    }
   });water(y+Math.min(122,V*.14),t)
  }
  vignette(300,V*.5)
 }
 // The fog is a hole in the mist layer, never an erasure of the picture below.
 let mistCanvasA;
 function mistA(t,a,pan){
  const wipe=step(t,1,.81),x=300,y=V*.42;
  const r=Math.max(360,V*.56);
  const points=typeof fingerTrace==='function'?fingerTrace():[];
  const b=part.beatsA?.[state.ptr]??0;
  const trace=points?.length>1&&b<=17?points:[];
  const end=240+225*wipe;
  if(!mistCanvasA)mistCanvasA=document.createElement('canvas');
  const board=mistCanvasA;
  if(board.width!==600||board.height!==Math.ceil(H)){board.width=600;board.height=Math.ceil(H)}
  const fog=board.getContext('2d');
  fog.clearRect(0,0,600,H);
  const film=fog.createRadialGradient(x,y,0,x,y,r);
  film.addColorStop(0,'#c6d7dfe5');film.addColorStop(.35,'#a9bec9c2');film.addColorStop(1,'#92a2ae10');
  fog.fillStyle=film;fog.fillRect(0,0,600,H);
  if(wipe>0){
   const path=trace.length>1?trace:[[240,y],[end,y-9]];
   fog.save();fog.globalCompositeOperation='destination-out';fog.beginPath();
   for(const pt of path)fog.lineTo(pt[0],pt[1]);
   fog.strokeStyle='#000';fog.lineCap='round';fog.lineJoin='round';fog.lineWidth=74;
   fog.shadowColor='#000';fog.shadowBlur=18;fog.stroke();fog.restore()
  }
  ctx.drawImage(board,0,0);
  if(trace.length>1&&wipe>0)stroke(trace.map(([u,v])=>[u,v+35]),'#edf8fe52',2);
  const lick=step(t,1.73,.27)*(b<=15?1:b===16?1-pan:0);
  if(lick>0){
   const x=370+7*Math.sin(a*.7),top=y+104-105*lick;
   const pink=ctx.createLinearGradient(0,0,0,167);
   pink.addColorStop(0,'#985b54ce');pink.addColorStop(.28,'#5f3333a9');pink.addColorStop(.81,'#3c222400');
   saveLayer(()=>{
    ctx.translate(x,top);ctx.rotate(.23);
    ctx.beginPath();ctx.moveTo(-45,150);ctx.bezierCurveTo(-42,90,-30,0,0,0);
    ctx.bezierCurveTo(27,0,38,91,43,150);ctx.closePath();ctx.fillStyle=pink;ctx.fill();
    stroke([[0,11],[1,39],[5,69]],'#3a162459',2);
    stroke([[-15,17],[-17,25],[-19,48]],'#fdddc460',2.1)
   });
   rect(261,y-85,230,160,spot(x,y,81,'#d6eff580','#c8dce000'))
  }
 }

 function photoEyeA(im,openPc,b,sec,pan){
  if(!im)return;
  const seek=b===20?Math.min(1,sec/1.82):b===21?1:.5;
  const close=b===4?pan*.91:b===5?.91:b===34?pan*.90:b===35?.58:0;
  const eyes=openPc?[[.442,.478],[.532,.457]]:[[.448,.603],[.568,.583]];
  const face=openPc?.20:.26,r=Math.min(26,im.w*face*.091);
  for(const [i,[x,y]] of eyes.entries()){
   const cx=im.X+im.w*x,cy=im.Y+im.h*y;
   const blink=b>=41&&i===0?(b===41?pan:1):close;
   saveLayer(()=>{
    ctx.translate(cx,cy);ctx.rotate(-.089);
    if(b===20||b===21){
     ctx.beginPath();ctx.ellipse((seek-.5)*r*.63,2,r*.39,r*.205,-.1,0,tau);
     ctx.fillStyle='#130d0bee';ctx.fill();
     circleA((seek-.5)*r*.63+1,.7,1.4,'#e4d8c8',1)
    }
    if(blink){
     alpha(blink,()=>{
      ctx.beginPath();ctx.ellipse(0,0,r*1.18,r*.39,0,0,tau);ctx.fillStyle='#634c43';ctx.fill();
      stroke([[-r,0],[-r*.44,2],[0,3],[r*.4,2],[r,-1]],'#231c19',2.2)
     })
    }
   })
  }
  if(b===20||b===21){
   const x=im.X+im.w*(openPc?.503:.538),y=im.Y+im.h*(openPc?.62:.715);
   const m=b===20?Math.sin(seek*Math.PI*8)**2:.0;
   ctx.beginPath();ctx.ellipse(x,y,r*1.1,1.6+m*5,-.09,0,tau);ctx.fillStyle='#271512d5';ctx.fill()
  }
 }
 function photograph(t,a){
  const {b,sec,pan}=lensA(t);
  const openPc=!!state.flags.pc;
  const dog=openPc?'night':'lid-down',xf=openPc?.49:.52,yf=openPc?.51:.6;
  if(b<6){
   const zoom=b>=2?1.25:1;
   const im=cover(dog,zoom,xf,yf);
   if(b>=4)photoEyeA(im,openPc,b,sec,pan);
   if(b>=2)registerA(300,V*.49,Math.min(185,V*.32),'#ecf3f5bc');
   if(b===5)shade(.75*(1-pan));
   vignette();return
  }
  if(b<12){
   const broad=step(t,0,.88);
   const sl=cover('slipper',3.65-2.62*broad,.703-.143*broad,.774-.164*broad,.53,.54);
   if(sl&&b>=8){
    const ink=b===8?step(sec,0,1.37):1;
    const x=sl.X+sl.w*.709,y=sl.Y+sl.h*.79;
    saveLayer(()=>{
     ctx.translate(x,y);ctx.scale(sl.w/502,sl.h/502);
     for(const [dx,dy] of [[-29,22],[-18,-33],[34,-23],[9,-33]]){
      stroke([[0,0],[dx*.5*ink,dy*.3*ink],[dx*ink,dy*ink]],'#3b160ba3',1.8)
     }
    })
   }
   if(b===11&&valid('wet-paw')){
    saveLayer(()=>{
     const im=preloads['wet-paw'];
     ctx.translate(240,-38+pan*25);
     ctx.beginPath();ctx.moveTo(-38,-26);ctx.lineTo(8,180);ctx.bezierCurveTo(8,231,184,251,207,164);ctx.lineTo(224,-24);ctx.closePath();ctx.clip();
     ctx.drawImage(im,im.naturalWidth*.45,im.naturalHeight*.01,im.naturalWidth*.51,im.naturalHeight*.46,-58,0,303,236)
    })
   }
   if(t<.93){
    const edge=348+204*step(t,0,.68);
    rect(edge-4,0,12,H,'#0d1217a1');rect(edge,0,1.5,H,'#e4f4ffd0');
    rect(edge+8,0,300,H,'#121a218c')
   }
   vignette();return
  }
  if(b>=45){
   // A reflection belongs to the black glass. The screaming photograph
   // is never used in this final shot.
   const face=b>=48;
   if(valid('aHand'))cover('aHand',1.01,.51,.51);
   else{cover('pane',1.75,.37,.42);shade(.78);fingertipA(273,V*.38,.77,1.76,true)}
   if(face){
    const y=V*.44,scale=Math.min(.92,V/660),mouth=b===48?1:1-pan;
    saveLayer(()=>{
     ctx.translate(445,y);ctx.rotate(-.06);ctx.scale(scale,scale);ctx.globalAlpha=.49;
     rect(-205,-220,410,440,spot(0,0,202,'#8187903a','#afbcc112','#0000'));
     for(const s of [-1,1]){
      stroke([[s*28,-56],[s*51,-66],[s*80,-56]],'#03060b6a',9);
      stroke([[s*37,-52],[s*58,-48],[s*69,-53]],'#bec8d535',2)
     }
     ctx.beginPath();ctx.ellipse(0,66,36,3+28*mouth,0,0,tau);ctx.fillStyle='#090507ae';ctx.fill();
     stroke([[-36,67],[-4,73+26*mouth],[36,64]],'#aa88874b',2.7)
    })
   }
   shade(b===45?.55:.22);vignette();return
  }
  const fog=b===13?Math.max(.61,pan):1;
  const black=b>=38;
  const approach=b===12?pan:1;
  const closeness=b===41?pan:b>41?1:0;
  const z=b===12?1+approach*.36:1.45+.13*closeness;
  const img=cover(dog,z,xf,yf-.02,.5,.4+.10*closeness);
  if(img&&(b===20||b===21||b>=34))photoEyeA(img,openPc,b,sec,pan);
  if(b>=13&&b<19)alpha(fog,()=>mistA(t,a,pan));
  if(b>=17&&(taps||t>2)&&b<=19){
   const two=t>2.45||b===19;
   for(let j=0;j<(two?2:1);j++){
    const x=275+j*62,y=V*.46-13*j;
    rect(x-66,y-66,132,132,spot(x,y,58,'#e5f6ffa4','#d7f3ff48','#c0d7eb00'));
    circleA(x,y,37,'#d6e6ee70',2)
   }
  }
  if(b>=19&&b<=22){
   const k=b===19?pan:1;
   const caption='ここから出して！';
   const y=V*(.52+.25*k);
   if(b===20||b===21){
    const head=Math.min(7,Math.floor(sec/.225));
    for(let j=0;j<8;j++)light(caption[j],300+(j-3.5)*31,y,29,head===j?'#ffd7a6':'#eaeae5');
    const x=300+(head-3.5)*31;stroke([[x-12,y+19],[x+12,y+19]],'#ffd6a2',1.7)
   }else light(caption,300,y,47-17*k,'#f2edef')
   if(b===22){
    saveLayer(()=>{
     ctx.translate(485,V*.8);ctx.rotate(.05);
     stroke([[-18,-15],[-14,21],[14,21],[18,-15]],'#d1dad9b0',3);
     stroke([[-22,-22],[22,-22]],'#d1dad9b0',3);stroke([[-5,-24],[-5,-29],[5,-29],[5,-24]],'#d1dad9b0',3);
     for(const i of [-6,6])stroke([[i,-10],[i,13]],'#d1dad9b0',2)
    })
   }
  }
  if(b>=23&&b<=29){
   shade(.56);
   const x=b>=27?381:300,y=V*.48,w=Math.min(485,V*.80);
   saveLayer(()=>{
    ctx.translate(x,y);ctx.rotate(-.11);
    const l=w*.55;
    ctx.beginPath();ctx.ellipse(0,0,l,l*.71,0,0,tau);ctx.clip();
    rect(-l,-l,2*l,2*l,'#080907');
    if(valid('end2')&&b<=26)ctx.drawImage(preloads.end2,-l,-l*.57,2*l,1.14*l);
    else if(valid('end2'))alpha(.18,()=>ctx.drawImage(preloads.end2,-l,-l*.57,2*l,1.14*l))
    rect(-l,-l,2*l,2*l,spot(0,0,l,'#0000','#0003','#020303df'));
    if(b===25||b===26)light('待って！',0,78,27)
   });
   if(b>=27&&valid('mPlate')){
    const theta=(Number(state.flags.plateAngle)||0)*Math.PI/180;
    card('mPlate',91,V*.47,214,0,()=>{
     lens(-10,-45,178,()=>{ctx.translate(-10,-45);ctx.rotate(theta);ctx.drawImage(preloads.mPlate,-240,-205,500,500)})
    })
   }
  }
  if(b===30){
   // The cushion shows a depression, without importing the sleeping dog.
   if(valid('cushions')){
    const im=preloads.cushions;
    rect(0,0,600,H,'#15120f');
    ctx.drawImage(im,im.naturalWidth*.26,im.naturalHeight*.795,im.naturalWidth*.32,im.naturalHeight*.19,0,V*.25,600,V*.68);
    rect(0,V*.6,600,V*.4,spot(329,V*.75,195,'#000c','#0006','#0000'))
   }
  }
  if(black){
   const p=step(t,3,.9),dx=318+p*180,dy=V*(.49-.24*p);
   shade(.29+.32*p);
   rect(0,0,600,H,spot(dx,dy,180,'#fcf9f5a1','#c8eef133','#0000'));
   stroke([[dx-63,dy+53],[dx,dy],[dx+39,dy-31]],'#ebf6fb91',2)
  }
  vignette()
 }
 function mine(t,a){
  const {b,sec,pan}=lensA(t);
  if(b<9){
   // A collapsed entrance must no longer look like the open fissure.
   const tilt=b===1?pan:b>1?1:0;
   cover('fissure',1.08+tilt*.35,.51,.46);
   if(b===1&&valid('boot-tip')){
    const im=preloads['boot-tip'],s=Math.max(600/im.naturalWidth,H/im.naturalHeight);
    const w=im.naturalWidth*s,h=im.naturalHeight*s,x=300-w*.5,y=V*.5-h*.48;
    saveLayer(()=>{
     ctx.beginPath();ctx.moveTo(x+w*.45,y+h*.28);ctx.lineTo(x+w*.63,y+h*.27);
     ctx.lineTo(x+w*.56,y+h*.54);ctx.lineTo(x+w*.37,y+h*.53);ctx.closePath();ctx.clip();
     ctx.translate(x+w*.505,y+h*.419-h*.13*pan);ctx.scale(1-pan*.33,1-pan*.33);
     ctx.drawImage(im,-w*.505,-h*.419,w,h)
    });
    for(let j=0;j<7;j++){
     const p=step(sec,j*.025,.56);
     const cx=271+j*11+21*Math.cos(j)*p,cy=V*.54+V*.47*p*p;
     ctx.beginPath();ctx.ellipse(cx,cy,7+(j%4)*3,7,j*.57,0,tau);ctx.fillStyle='#726352';ctx.fill()
    }
   }
   if(b===1.5){
    const k=Math.min(1,V/506);
    saveLayer(()=>{
     ctx.translate(285,V*(.51-.12*pan));ctx.rotate(.32);ctx.scale(k,k);
     fingertipA(-69,-100,.56,2.35,false);
     const raw=ctx.createLinearGradient(-116,-63,107,76);
     raw.addColorStop(0,'#1c1a18');raw.addColorStop(.35,'#6e5640');raw.addColorStop(.69,'#a79274');raw.addColorStop(1,'#463320');
     for(let j=0;j<4;j++){
      const y=j*34-37;stroke([[138,y-76],[64,y-13],[-38,y],[-64,y-9]],'#1f170f',37);
      stroke([[138,y-76],[64,y-13],[-38,y],[-64,y-9]],raw,33)
     }
     stroke([[154,-110],[87,-11],[18,67],[-10,85]],raw,51);
     for(let j=0;j<29;j++)stroke([[55+j%7*4,j-22],[63+j%7*4,j-17]],'#d4c9b69d',1.7)
    })
   }
   if(b>=2){
    const r=b===2?pan:1;
    if(valid('fissure')){
     const im=preloads.fissure;
     const w=im.naturalWidth,h=im.naturalHeight;
     clip(0,0,600,H,()=>{
      for(let i=0;i<7;i++){
       saveLayer(()=>{
        ctx.translate(18+i%3*217,V*(.23+.31*Math.floor(i/3))-V*1.4*(1-r));
        ctx.rotate(.32*Math.sin(i*2.5));ctx.beginPath();ctx.ellipse(30,0,228,185,.27,0,tau);ctx.clip();
        ctx.drawImage(im,w*(.024+i%2*.635),h*(i%4)*.11,w*.237,h*.471,-208,-202,477,404)
       })
      }
     })
    }
    rect(0,0,600,H,spot(370,V*.42,390,'#0002','#000b','#000e'));
    if(b>=4&&b<7){
     const dy=V*(b===5?.61:.75);
     saveLayer(()=>{
      ctx.translate(315,dy);ctx.rotate(-.10);
      ctx.beginPath();ctx.moveTo(-202,0);ctx.lineTo(-166,186);ctx.lineTo(153,186);ctx.lineTo(204,0);ctx.closePath();ctx.clip();
      rect(-211,-8,423,200,'#382a1b');
      for(let j=0;j<13;j++)stroke([[-210,j*16],[0,j*16+27],[211,j*16]],j%2?'#815d39':'#533b26',12);
      for(let j=0;j<16;j++)stroke([[-190+j*24,0],[-157+j*20,194]],j%2?'#372416aa':'#996d3a75',7);
     });
     ctx.beginPath();ctx.ellipse(315,dy,206,54,-.10,0,tau);ctx.fillStyle='#16120e';ctx.fill();ctx.strokeStyle='#a48153';ctx.lineWidth=9;ctx.stroke();
     for(let j=0;j<22;j++){
      ctx.beginPath();ctx.ellipse(147+j*37%312,dy+(j%3-1)*15,17+j%10,9+j%11,j*.57,0,tau);
      ctx.fillStyle=['#322d28','#4a4238','#3c3934'][j%3];ctx.fill()
     }
    }
   }
   vignette();return
  }
  const fog=step(t,2.72,.28);
  const turn=step(t,2,.90),pick=step(t,3.72,.28),off=step(t,4,.88);
  const aim=step(t,3,.93);
  let x=240+turn*142+aim*65,y=V*(.65-turn*.23-aim*.075);
  if(drag&&lastTouch&&t>=2&&t<4&&!drag.assist){
   x=lastTouch[0]*600;y=lastTouch[1]*V
  }
  if(b<17||t<3){
   cover('fissure',2.95,.22+turn*.105,.69-.22*turn);
   cross('end3',fog,1.06,.38,.51,.55,.50);
   const strikes=b===11?1+Number(taps>0||t>1)+Number(t>1):b>=13?3:Number(t>.06);
   for(let j=0;j<strikes;j++){
    const dx=205+j*34,dy=V*.62+(j%2)*22;
    for(let i=0;i<23;i++){
     const z=9+i%14*1.53;
     rect(dx+Math.cos(i)*z,dy+Math.sin(i)*z*.55,3+i%3,1.8,'#d1bc97d1')
    }
   }
   if(b===11||b===13||b===14){
    const m=b===11?1:2;
    for(let j=0;j<m;j++){
     const q=step(sec,j*.26,.60),dx=b===14?105:458;
     for(let i=0;i<9;i++){
      const p=step(sec,j*.26+i*.012,.65);
      const u=dx+(i%5-2)*11,v=V*(.40+.31*p*p);
      stroke([[u,v],[u+4+i%3,v+3]],i%2?'#92816b':'#685746',3)
     }
     alpha(.8*(1-q),()=>circleA(dx,V*.40,26+q*54,'#eac79f8f',3));
    }
   }
   if(b>=13){
    for(let j=0;j<22;j++){
     const p=(a*.41+j*.143)%1,dx=88+j%9*12+p*40;
     rect(dx,V*(.22+.57*p*p),3+j%8,3+j%6,'#7c6e61d7')
    }
   }
  }else if(b<27){
   cover('end3',1.03+.12*aim,.33+.11*aim,.54,.48,.51);
   // A load crosses the foreground from the edge of the picture. Only
   // the current rim is visible. A second load needs a second page turn.
   if(b>=19&&b<=21){
    const second=b>19||part.beatsA[state.ptr-1]===19;
    const t0=b===19?sec:4,previous=second?26:0;
    const loads=second?3:1;
    if(b===19){
     const slide=step(t0,.98,.5),enter=step(t0,0,.22),tip=step(t0,.12,.38);
     saveLayer(()=>{
      ctx.translate(-45+enter*116-slide*275,V*.42-55*tip-60*slide);ctx.rotate(-.33+tip*1.12);
      ctx.shadowColor='#060505';ctx.shadowBlur=15;
      ctx.beginPath();ctx.moveTo(-270,-103);ctx.lineTo(92,-146);ctx.lineTo(92,134);ctx.lineTo(-257,99);ctx.closePath();
      ctx.fillStyle='#33281e';ctx.fill();ctx.shadowBlur=0;
      saveLayer(()=>{
       ctx.clip();const reed=ctx.createLinearGradient(0,-143,0,137);
       reed.addColorStop(0,'#191e21');reed.addColorStop(.18,'#785c3e');reed.addColorStop(.55,'#413325');reed.addColorStop(1,'#100f10');
       rect(-285,-150,390,300,reed);
       for(let i=-18;i<18;i++)stroke([[-279,i*6],[82,i*8]],i%2?'#e5c29155':'#170f0d99',2.4);
       for(let i=-16;i<5;i++){
        const u=i*23;ctx.beginPath();ctx.moveTo(u,-145);ctx.quadraticCurveTo(u-44,0,u,147);
        ctx.strokeStyle='#17130ecc';ctx.lineWidth=6;ctx.stroke();
        ctx.strokeStyle='#bc99604d';ctx.lineWidth=2;ctx.stroke()
       }
      });
      const dark=ctx.createRadialGradient(49,-33,10,86,0,145);
      dark.addColorStop(0,'#050509');dark.addColorStop(.7,'#141413');dark.addColorStop(1,'#4e4030');
      ctx.beginPath();ctx.ellipse(85,-5,53,141,0,0,tau);ctx.fillStyle=dark;ctx.fill();
      ctx.strokeStyle='#34291c';ctx.lineWidth=12;ctx.stroke();ctx.strokeStyle='#a38b62';ctx.lineWidth=3;ctx.stroke();
      for(let i=0;i<65;i++){
       const phi=i*tau/65;stroke([[85+48*Math.cos(phi),-5+136*Math.sin(phi)],[85+60*Math.cos(phi+.02),-5+147*Math.sin(phi+.02)]],i%3?'#8a704f':'#423323',3)
      }
     })
    }
    const floor=V*.86;
    for(let i=0;i<loads*26;i++){
     const batch=Math.floor(i/26),k=i%26;
     const age=i<previous?5:t0-.18-.38*(batch>1?1:0)-k*.023;
     if(age<0)continue;
     const rate=Math.min(1,age/(.55+.12*Math.sin(i*4)));
     const dx=115+((i*97.23)%401),dy=floor-((i*11.07)%49)-batch*31;
     const hop=Math.max(0,age-.55);
     const bounce=hop>0&&hop<.33?Math.sin(hop/.33*Math.PI)*22:0;
     saveLayer(()=>{
      ctx.translate(119+(dx-119)*rate,V*.39+(dy-V*.39)*rate*rate-bounce);
      ctx.rotate(i*2.24+rate*5);ctx.scale(.82+k%5*.14,.81+k%4*.13);
      ctx.beginPath();
      for(let j=0;j<7;j++){const a=j*tau/7,r=16+6*Math.sin(j*4.1+i);ctx[j?'lineTo':'moveTo'](r*Math.cos(a),.77*r*Math.sin(a))}
      ctx.closePath();const stone=ctx.createLinearGradient(0,-13,0,16);
      stone.addColorStop(0,i%2?'#807062':'#727375');stone.addColorStop(.38,i%2?'#473c34':'#393c3f');stone.addColorStop(1,'#100f10');
      ctx.fillStyle=stone;ctx.fill();ctx.strokeStyle='#100e0c';ctx.lineWidth=1;ctx.stroke();
      stroke([[-10,-6],[-1,-3],[5,-9]],'#d4c3ae50',1.15)
     })
    }
   }
   cross('pick',pick,1,.77,.37,.72,.32)
  }else if(b<38){
   const modern=valid('rMiner')?'rMiner':valid('aBoot')?'aBoot':'fissure';
   const g=cover(modern,b===30?1.46:1.03,.51,.54);
   if(b>=36){
    const p=b===36?pan:1;
    saveLayer(()=>{
     ctx.translate(310,V*(.89-.20*p));ctx.rotate(-.7);
     fingertipA(-46,-48,.22,2.08,false);
     const stone=ctx.createLinearGradient(-45,-54,25,42);
     stone.addColorStop(0,'#c1ab8e');stone.addColorStop(.35,'#796f63');stone.addColorStop(1,'#322d27');
     ctx.beginPath();ctx.moveTo(-39,-14);ctx.lineTo(-8,-54);ctx.lineTo(54,-22);ctx.lineTo(38,30);ctx.lineTo(-21,39);ctx.closePath();
     ctx.fillStyle=stone;ctx.fill();stroke([[-39,-14],[-8,-54],[54,-22]],'#dacdb7',3)
    })
   }
   if(b===27){
    shade(.83);
    saveLayer(()=>{
     ctx.translate(328,V*.61);ctx.rotate(-.15);
     rect(-93,-4,186,11,'#b5e4a7');rect(-77,0,150,2,'#eeffd8');
     rect(-178,-130,356,260,spot(0,0,120,'#c0f0b447','#0000'))
    })
   }
   if(b===33)shade(.07+.04*Math.sin(a*5));
   vignette();return
  }else if(b<49){
   cover('end3',1.04,.65,.58);
   if(b>38){
    cover('fissure',1.70,.7,.70);
    // Inside the bore the only wet image is the distant kitchen window.
    const ring=b===41?Math.sin(sec*74)*(1-step(sec,.03,.52)):0;
    const k=Math.min(228,V*.35),cx=311+ring*5,cy=V*.48+ring*2;
    const metal=ctx.createLinearGradient(cx-k,cy-k,cx+k,cy+k);
    ['#120f0e','#594c39','#a8865b','#292422','#0d1418'].forEach((col,i)=>metal.addColorStop(i*.25,col));
    ctx.beginPath();ctx.arc(cx,cy,k*1.10,0,tau);ctx.fillStyle=metal;ctx.fill();
    lens(cx,cy,k,()=>{
     rect(0,0,600,H,'#020408');
     if(b>=40)alpha(.56,()=>cover('pipe-window',1.10,.57,.47));
     rect(0,0,600,H,spot(cx,cy,k,'#0000','#050e1588','#000b','#010406'));
     for(let j=1;j<9;j++)circleA(cx+(1-j/9)*12,cy,k*j/9,'#a8cfcf35',1)
    });
    if(b===46||b===48)light('……誰か、いないか',300,cy,31,'#e0ebeb');
    else if(b===41)light('がたん',304,cy,26,'#abc0c3');
    else if(b===39||b===40||b===45){
     for(let i=0;i<3;i++){
      const q=(a*.61+i/3)%1;alpha(1-q,()=>circleA(cx,cy,k*(.15+.8*q),'#d0dee395',3))
     }
    }
   }
   vignette();return
  }else{
   cover('fissure',1.32,.53,.53);
   if(b>=50)cross('boot-tip',b===50?pan:1,1.32,.53,.53);
   rect(0,0,600,H,spot(320,V*.36,271,'#fff1ce53','#ffd6981b','#0000'));
   if(b===51&&valid('finger'))saveLayer(()=>{
    // Crop just the wet fingertip. Its shadow meets the toe, not the rocks.
    ctx.translate(431-110*pan,V*.371-10*pan);ctx.rotate(-.35);
    ctx.scale(1.32,1.24);
    ctx.beginPath();ctx.moveTo(228,146);ctx.lineTo(35,-3);ctx.bezierCurveTo(3,-27,-27,4,1,44);
    ctx.lineTo(157,216);ctx.closePath();ctx.clip();
    ctx.drawImage(preloads.finger,-244,-206,510,510);
    rect(-45,-45,330,284,'#180f0b6a')
   });
   vignette();return
  }
  const radius=183+turn*172-58*aim;
  rect(0,0,600,H,spot(x,y,radius,'#ffe5bf0d','#231d1a1e','#06080a84','#030509f3'));
  if(pick>0&&valid('pick')){
   const focusX=442,focusY=V*.338;
   alpha(pick,()=>rect(0,0,600,V,spot(focusX,focusY,74,'#ffe9c156','#d6f0ff22','#0000')))
  }
  const dust=t<.16?0:t<1.90?18:87;
  for(let i=0;i<dust;i++){
   const r=(i*.147+a*(.11+i%5*.033)+t*.061)%1;
   const xx=(i*223+Math.cos(a+i*.38)*9)%600;
   rect(xx,V*r*r,1.1+i%3,1.8+i%3,'rgba(231,207,171,'+(.64*Math.sin(Math.PI*r))+')')
  }
  shade(.83*off);
  if(off>.4)alpha(step(off,.4,.6),()=>{
   const x=310,y=V*.61;
   stroke([[x-85,y+11],[x+86,y-14]],'#a3d79a',9);
   stroke([[x-85,y+11],[x+86,y-14]],'#f4fbc7',2)
  })
 }
 function roster(t,a){
  const {b,sec,pan}=lensA(t);
  const mark=step(t,0,.89),wet=step(t,1,.88),lift=step(t,2,.77);
  const size=Math.min(488,V*.73),x=305,y=V*.64,rot=-.075;
  const ridge=valid('aRidge')?'aRidge':'hall';
  const rise=b<33?0:b===33?.41*pan:b===34?.50:b===35?.50+.50*pan:1;
  const begin=b===39?pan:b>=40?1:0;
  // The eye line and the horizontal rail never move while the land rises.
  if(valid(ridge)){
   const im=preloads[ridge],fr=V*.165,w=Math.max(698,V*1.24),h=w;
   const x0=300-w*.53,y0=fr-h*.441;
   cover(ridge,1,.5,.42);
   ctx.drawImage(im,x0,y0,w,h);
   const drawRange=(left,top,right,bottom)=>{
    const x1=x0+left*w,y1=y0+top*h,x2=x0+right*w,y2=y0+bottom*h;
    clip(x1,y1,x2-x1,y2-y1,()=>{
     const sky=ctx.createLinearGradient(0,0,0,V*.47);
     sky.addColorStop(0,'#526468');sky.addColorStop(1,'#839498');
     rect(x1,y1,x2-x1,y2-y1,sky);
     // The same summit starts below the rail and passes it with no camera pan.
     const peakY=fr+V*(.055-.152*rise-.24*begin);
     saveLayer(()=>{
      ctx.beginPath();ctx.moveTo(-4,peakY+91);
      ctx.bezierCurveTo(55,peakY+72,86,peakY+18,134,peakY+18);
      ctx.bezierCurveTo(173,peakY+20,194,peakY-5,218,peakY);
      ctx.bezierCurveTo(286,peakY+14,360,peakY+113,421,peakY+94);
      ctx.lineTo(605,peakY+48);ctx.lineTo(606,H);ctx.lineTo(-7,H);ctx.closePath();ctx.clip();
      const forest=valid('bank')?preloads.bank:im;
      ctx.drawImage(forest,0,forest.naturalHeight*.28,forest.naturalWidth,forest.naturalHeight*.22,0,peakY-44,600,Math.max(460,h*.81));
      rect(0,peakY,600,V*.7,spot(203,peakY+30,320,'#9cb0b442','#17323923'))
     });
     if(begin){
      const rocks=valid('bend')?preloads.bend:preloads.fissure;
      if(rocks){
       const ry=y0+h*(.86-.633*begin);
       ctx.drawImage(rocks,rocks.naturalWidth*.01,rocks.naturalHeight*.42,rocks.naturalWidth*.215,rocks.naturalHeight*.49,x0+.07*w,ry,w*.88,h*.80)
      }
     }
     for(let i=0;i<88;i++){
      const xx=(i*137)%601,yy=((i*193)%631)*V/680;
      stroke([[xx,yy],[xx+.8,yy+6+i%13]],'#cfdadd38',1.1)
     }
    })
   };
   for(const [u,v] of [[.12,.504],[.525,.904]])for(const [yy,y2] of [[.172,.433],[.456,.709]])drawRange(u,yy,v,y2)
  }
  if(b===42&&valid('aRoot')){const w=Math.max(698,V*1.24);alpha(pan,()=>ctx.drawImage(preloads.aRoot,300-w*.53,V*.165-w*.441,w,w))}
  if(b>=43){
   cross('breach',1,1.0,.50,.38);
   water(V*(b>45?.40:.67),t);
   if(b>=52)alpha(.93,()=>{
    const w=Math.min(357,V*.61);
    card('paper',300,V*.53,w,-.18,()=>{
     words('避 難 者 名 簿',0,-154,34,'#35281e');
     stroke([[-199,-79],[194,-79]],'#452c229e',2);
     words('1',-139,4,43,'#423024');
     ctx.beginPath();ctx.ellipse(111,17,48,39,.24,1.2,1.2+tau*(b===52?pan:1));
     ctx.strokeStyle='#352921';ctx.lineWidth=5;ctx.stroke();
     const theta=1.2+tau*(b===52?pan:1);
     const xx=111+48*Math.cos(theta),yy=17+39*Math.sin(theta);
     stroke([[xx+16,yy-26],[xx+126,yy-227]],'#523e29',15);stroke([[xx+11,yy-17],[xx+22,yy-36]],'#eed3a2',9);
     stroke([[xx,yy],[xx+11,yy-17]],'#251e19',4)
    })
   });
   vignette();return
  }
  const desk=V*.66;
  if(b<43){
   const g=ctx.createLinearGradient(0,desk,0,H);g.addColorStop(0,'#3f2c20');g.addColorStop(1,'#0c0a09');
   rect(0,desk,600,H,g);stroke([[306,desk],[350,H]],'#0a0806',7);
   for(let i=0;i<21;i++){
    const sy=desk+7+i*21;
    stroke([[0,sy],[180,sy-4],[302,sy+3]],'#b9975f21',1)
   }
   if(b<38){
    const spill=step(b,18,11)*.38;
    clip(0,desk+12,600,H-desk,()=>{
     alpha(.45+spill,()=>water(V*.85,t));
     for(const s of [-1,1])for(let i=0;i<4;i++){
      const x=300+s*(250+i*10),y=V*.83+Math.cos(i+a)*6;
      stroke([[x-20,y],[x+18,y-5],[x+30,y-5]],'#9eacb272',1.6)
     }
    })
   }
   if(b>=18&&b<25){
    for(let i=0;i<2;i++){
     const x=i?540:84;
     card('paper',x,V*(.68-i*.06),Math.min(265,V*.47),i?.18:-.12,()=>{
      for(let j=0;j<6;j++){
       stroke([[-206,-170+j*62],[180,-170+j*62]],'#42352e8b',2);
       circleA(i?145:-140,-135+j*62,17,'#453e33',2)
      }
      rect(i?40:-220,-222,120,40,'#79a4bd')
     })
    }
   }
   const leak=step(t,2.74,.26);
   if(leak>0)alpha(leak,()=>{
    water(V*.77,t);
    for(let i=0;i<50;i++){
     const q=(a*.74+i/50)%1;
     const xx=327+(i%2?1:-1)*q*(i%13)*14;
     const yy=V*.76-4*q*(1-q)*(95+i%20*5);
     rect(xx,yy,3+i%6,5,'#b5dce177')
    }
   })
  }
  const trace=typeof fingerTrace==='function'?fingerTrace():[];
  alpha(1-step(t,2.68,.32),()=>{
   card('paper',x,y-lift*V*.35,size,rot+lift*.13,()=>{
    const ink='#413126';
    words('有 湯 村　避 難 者 名 簿',0,-170,29,ink);
    for(const x of [-194,-57,61,193])stroke([[x,-114],[x,68]],'#4831228c',2);
    for(let j=0;j<3;j++){
     const sy=j*93-58;
     stroke([[-194,sy-47],[193,sy-47]],'#49341e91',1.8);
     saveLayer(()=>{
      ctx.translate(-122,sy);if(j===2)ctx.rotate(-.058);
      words(['999','1,000','1,001'][j],0,0,j===2?30:27,j===2?'#61513d':ink,107)
     });
     if(j<2){
      words(j?'荒井':'西野',1,sy,25,ink);
      ctx.beginPath();ctx.ellipse(125,sy,32+j,29,.18,0,tau);
      ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke()
     }else{
      if(b>=20){
       for(let i=0;i<3;i++){
        const left=-45+i*29;
        for(let j=0;j<3;j++)stroke([[left,sy-11+j*7],[left+18-j*2,sy-12+j*7]],'#4f4433b7',1.8);
        stroke([[left+4,sy-17],[left+11,sy+8],[left+6,sy+6]],'#45392fb7',1.8)
       }
      }
      const real=trace?.length>1;
      if(real){
       const p=trace.map(([u,v])=>[(Math.cos(rot)*(u-x)+Math.sin(rot)*(v-y))*500/size,(-Math.sin(rot)*(u-x)+Math.cos(rot)*(v-y))*500/size]);
       for(let i=1;i<p.length;i++){
        const gap=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
        stroke([p[i-1],p[i]],gap>21?'#413126a8':ink,gap>21?2.5:3.75)
       }
      }else if(mark){
       const pts=Array.from({length:43},(_,i)=>{
        const q=-Math.PI/2+tau*i*mark/42;
        return [125+(34+Math.sin(q*4)*2.6)*Math.cos(q),sy+30*Math.sin(q)+Math.cos(q*3)]
       });
       stroke(pts,ink,3.5)
      }
     }
    }
    // A crease across the middle protects the name, leaving both pencil ends visible.
    saveLayer(()=>{ctx.translate(-7,126);ctx.rotate(-.12);rect(-28,-27,71,53,'#39271637');rect(-29,-30,71,53,'#c3b297');stroke([[-29,23],[42,23]],'#fbdeac',2)});
    if(b>=20&&b<23)fingertipA(-7,116,.68,.72);
    if(b===29&&wet>0&&b<33)alpha(wet,()=>fingertipA(125,128,-.34,.77,true));
    if(b<20){rect(-187,-131,86,39,'#7b9da3');rect(-185,-128,83,32,'#9ebbc1')}
    alpha(.33+.52*wet,()=>rect(-235,0,470,245,spot(-96,230,83+wet*284,'#141b1c','#302b21b0','#0000')));
    for(let i=0;i<36;i++){
     const x=-223+(i*61)%222,y=240-30*(i%7)/9-wet*(54+i%5*12);
     stroke([[x,245],[x+2,226],[x+4,y]],'#28241c4a',2.3)
    }
   })
  });
  vignette()
 }

 function paneA(edge,a,frozen){
  clip(edge-325,0,325,H,()=>{
   rect(0,0,600,H,'#7290a01d');
   for(let i=0;i<40;i++){
    const x=edge-(i*61)%321,y=V*((i*.76+(frozen?0:a*.019))%1);
    stroke([[x-1,y-5],[x+1,y+2]],'#b8d9de82',2+i%4)
   }
  });
  for(const x of [8,edge,586]){
   rect(x-12,0,26,H,'#18110e');rect(x+7,0,4,H,'#503526')
  }
  rect(0,V*.86,600,H,'#1c130e');rect(0,V*.86,600,5,'#503526')
 }
 function watchHouseA(drop,moving,drift,sec,b,a,t){
  const cut=b>=30&&b<=35;
  const behind=valid('bank')?'bank':'bend';
  cover(behind,1.27,.66-moving*.19,.4,.5,.42);
  const forward=b===25?0:b===39?panA(sec):b>=40?1:0;
  const y=V*.62;
  water(y-84-drop*30,t);
  const r=Math.min(.94,V/580);
  saveLayer(()=>{
   ctx.translate(300+90*moving,y);
   ctx.scale(1,r);
   // The two rails tilt down toward the middle. Keep the viewpoint above both.
   for(const side of [-1,1])saveLayer(()=>{
    ctx.translate(side*279,side===1?-39:32);ctx.rotate(-side*.56*drop-.12);
    ctx.scale(-side,1);
    const w=278-42*drop;
    ctx.fillStyle='#261812';ctx.fillRect(-21,-13,w+21,45);
    for(let j=0;j<21;j++){
     const x=-10+j*(w+10)/21;
     stroke([[x+6,-14],[x+6,15]],j%2?'#97795b':'#5a4533',11)
    }
    for(const y of [-12,23]){
     for(let m=0;m<6;m++)stroke([[m*w/5,y],[m*w/5,y-39]],'#382415',6);
     stroke([[-11,y-39],[w,y-39]],'#422917',8);
     stroke([[-11,y-43],[w,y-43]],'#d2a170',2)
    }
   })
  });
  if(b<=41&&valid('rBucket')){
   const im=preloads.rBucket;
   saveLayer(()=>{
    const q=drift;
    const x=300+q*(65+24*forward)+68*drop;
    const h=V*(.49-.13*q+.073*forward+.29*drop);
    ctx.translate(x,h);ctx.rotate(.052*q+drop*.51);ctx.scale(1,.97);
    const w=680-390*q;
    ctx.beginPath();ctx.moveTo(-w*.5,-w*.46);ctx.lineTo(w*.5,-w*.43);ctx.lineTo(w*.486,w*.30);ctx.lineTo(-w*.44,w*.26);ctx.closePath();ctx.clip();
    ctx.drawImage(im,-w*.5,-w*.5,w,w)
   });
   if(drop>.05)water(y+50-drop*135,t)
  }
  if(b>=42)water(y+75-moving*43,t);
  if(!cut)for(let i=0;i<40;i++){
   const x=(i*133)%621,y=V*((i*.137+a*.25)%1);
   stroke([[x,y],[x-1,y+7+i%17]],'#a7ccdf63',1.27)
  }
 }
 const panA=sec=>step(sec,0,.58);
 function promise(t,a){
  const {b,sec,pan}=lensA(t);
  const curtain=valid('rBucket')?'rBucket':'aCurtain';
  if(b<25){
   if(b===24){
    if(state.flags.tea)cover('kettle',1.24,.49,.51);
    else {
     cover('tabletop',1.34,.26,.93);
     saveLayer(()=>{
      ctx.translate(300,V*.455);
      const z=Math.min(1,V/450);ctx.scale(z,z);
      rect(-262,-193,524,374,'#120e0b');
      if(valid('kettle')){
       const im=preloads.kettle;
       saveLayer(()=>{
        ctx.beginPath();ctx.moveTo(-160,77);ctx.lineTo(-182,-43);ctx.lineTo(-92,-19);ctx.lineTo(-98,-101);ctx.bezierCurveTo(-89,-167,95,-166,94,-88);ctx.lineTo(91,-27);ctx.lineTo(155,38);ctx.lineTo(96,136);ctx.lineTo(-98,137);ctx.closePath();ctx.clip();
        ctx.drawImage(im,-305,-289,610,610);
        rect(-300,-200,600,400,'#291b1194')
       })
      }
      rect(-284,-216,172,439,'#4b3322');rect(125,-216,158,439,'#462f1f');
      for(let i=0;i<22;i++)for(const x of [-286,124])stroke([[x+i*7,-215],[x+i*7+2,217]],i%3?'#332219a2':'#88654766',2);
      for(const y of [-220,174])rect(-300,y,600,27,'#22170f');
      for(const x of [-132,145])circleA(x,20,13,'#ad8b5d',4)
     })
    }
    light('まもなく正午',300,V*.68,28);vignette();return
   }
   if(b<9){
    cover('bend',2.26,.37,.243);
    if(b<=6)saveLayer(()=>{
     ctx.translate(b===6?61:94,V*(b===6?.62:.83));
     ctx.rotate(-.41);
     const g=ctx.createLinearGradient(-47,-122,97,74);
     g.addColorStop(0,'#1a2532');g.addColorStop(.25,'#435268');g.addColorStop(.73,'#162131');g.addColorStop(1,'#111b27');
     for(let j=0;j<11;j++){
      const x=-32+17*j;
      ctx.beginPath();ctx.moveTo(0,-193);ctx.lineTo(x+20,194);ctx.lineTo(x-4,194);ctx.closePath();ctx.fillStyle=g;ctx.fill();
      stroke([[0,-190],[x,190]],'#8ca6b744',1.9);
      if(b===6)circleA(x*.49,-2+j*11,2+j%3,'#c7e3f1ac',1.5)
     }
     stroke([[0,-208],[-5,-243],[-23,-258],[-45,-256],[-49,-242]],'#77503a',17);
     stroke([[0,-216],[-6,-244],[-22,-255],[-39,-254]],'#a9896a',3)
    });
    if(b>=6){
     for(let i=0;i<43;i++){
      const q=(a*.70+i*.147)%1,x=(71*i)%601;
      stroke([[x,V*q-16],[x-2,V*q]],'#c6dce099',1.6)
     }
    }
    vignette();return
   }
   cover(curtain,1.1,.54,.45);
   let k;
   if(valid(curtain)){
    const w=b<12?Math.max(600,Math.min(805,V*1.02)):Math.max(610,Math.min(980,V*1.29));
    const h=b<12?V:Math.max(485,V*1.22);
    const X=Math.min(0,300-w*.542),Y=b<12?0:Math.min(0,V*.31-h*.259);
    k={w,h,X,Y};ctx.drawImage(preloads[curtain],X,Y,w,h);
   }
   if(b>=12){
    const d=b===12?0:b===12.5?pan:1;
    water(V*(b>=19?.57:.64),t);
    if(b<=13){
     const x=473-322*d,y=V*(.721+.046*d);
     saveLayer(()=>{
      ctx.translate(x,y);ctx.rotate(-.3+.58*d);
      const g=ctx.createLinearGradient(-47,0,46,0);
      g.addColorStop(0,'#343e46');g.addColorStop(.38,'#a4b4b6');g.addColorStop(.85,'#4a5a61');g.addColorStop(1,'#141c25');
      ctx.beginPath();ctx.moveTo(-28,-36);ctx.lineTo(28,-36);ctx.lineTo(36,25);ctx.lineTo(-36,25);ctx.closePath();ctx.fillStyle=g;ctx.fill();
      ctx.beginPath();ctx.ellipse(0,-36,29,8,0,0,tau);ctx.fillStyle='#69747b';ctx.fill();
      stroke([[-36,25],[36,25]],'#899ca0',5);
      if(b>=12.5)for(let i=0;i<5;i++){
       const xx=87+9*i,yy=12+Math.sin(i+a)*9;
       stroke([[xx+27,yy+4],[xx,yy]],'#558350',3);
       circleA(xx,yy,5,'#b38393',4)
      }
     })
    }
    if(b===14&&k&&valid(curtain)){
     const im=preloads[curtain];
     const x=k.X+k.w*.453,y=k.Y+k.h*.126;
     const dx=reduced()?0:9*Math.sin(a*2);
     ctx.drawImage(im,im.naturalWidth*.453,im.naturalHeight*.126,im.naturalWidth*.142,im.naturalHeight*.214,x+dx,y,k.w*.142,k.h*.214)
    }
    paneA(b<22?398:342,a,false)
   }
   vignette();return
  }
  const opened=step(t,2,.83),drop=b===41?pan:b>41?1:0;
  const moving=b===49?pan:0;
  const driftA=b===25?pan:1;
  watchHouseA(drop,moving,driftA,sec,b,a,t);
  paneA(342+182*opened,a,b>=30&&b<=35);
  if(b===48||b===49)water(V*(.95-.17*moving),t);
  if(b>=30&&b<=35){
   const align=step(t,0,.81),pull=step(t,1,.78);
   shade(.62);
   light('昨夜',300,V*.165,27,'#ece4cf');
   const scale=Math.min(1,V/490);
   const sy=V*.408;
   const dy=V*(.759-.135*align);
   if(pull<1)alpha(1-pull,()=>{
    const x=300-254*pull;
    rect(x-256,sy-53*scale,512,104*scale,'#031218ce');
    light('私',x-201,sy+19*scale,27*scale,'#a5cfdb');
    light('明日には',x-39,sy,33*scale,'#eadfc8');
    light('やむの？',x+129,sy,33*scale,'#f9efe0')
   });
   rect(44,dy-48*scale,512,99*scale,'#170b08d9');
   light('犬',99,dy+19*scale,27*scale,'#de988b');
   light('明日には',261,dy,33*scale,'#eadfc8');
   if(align>.85)light('終わってる',440,dy,32*scale,'#ffad93');
   else light('……',440,dy,32*scale,'#c9bdae');
   if(align>.85)stroke([[363,dy+26*scale],[518,dy+26*scale]],'#ffb6a4',2)
  }
  vignette()
 }

 // Local shot timing never changes the saved page. Reloading, reducing motion
 // or interrupting a drag always lands on the same side of a cut.
 let bLast=null,bEpoch=0,bOwner=null;
 function bScene(a) {
  const id=part.next+'/'+state.ptr,frame=part.bFrame[state.ptr];
  if(bLast!==id||bOwner!==state||a<bEpoch){bLast=id;bEpoch=a;bOwner=state}
  return {frame,elapsed:reduced()?9:Math.max(0,a-bEpoch)};
 }
 function bImg(key,backup) {return valid(key)?key:backup}
 function bShade(x,y,w,h,c){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,tau);ctx.fillStyle=c;ctx.fill()
 }
 function bPath(path,c){ctx.fillStyle=c;ctx.fill(new Path2D(path))}
 function bGrad(x1,y1,x2,y2,...colors){
  const g=ctx.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
 }
 function bBoard(x,y,s,text){
  saveLayer(()=>{
   ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(-.024);
   rect(-7,14,14,64,'#443b31');rect(-5,20,3,58,'#897764');
   rect(-91,-31,182,62,'#3b433e');rect(-88,-28,176,56,'#d4dad1');
   rect(-85,-25,170,50,'#e9e8d9');
   words(text,0,2,24,'#26342d',159);
   for(let i of [-1,1])bShade(i*81,0,2,2,'#433b32')
  })
 }
 // Project the photographed subject into a square local coordinate system.
 function bCrop(key,x,y,w,h){
  if(valid(key))ctx.drawImage(preloads[key],x,y,w,h)
 }
 function bPalm(x,y,q,k){
  if(!valid('mHands'))return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(q);ctx.scale(k,k);ctx.translate(-111,-341);
   ctx.clip(new Path2D('M79 333 Q94 326 109 276 L148 222 Q158 208 165 222 Q171 232 147 257 L164 276 L242 275 Q275 265 277 277 Q276 288 249 303 L148 364 L124 385 L82 385Z'));
   bCrop('mHands',0,0,385,385)
  })
 }
 function bHold(x,y,angle,z){
  if(!valid('cKey'))return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(angle);ctx.scale(z,z);ctx.translate(-174,-127);
   const sleeve=bGrad(319,107,319,247,'#100e12','#28292c','#222024','#080910');
   stroke([[344,167],[480,188],[850,191]],sleeve,139);
   ctx.clip(new Path2D('M161 129 Q168 116 191 114 L187 94 Q184 51 219 42 Q249 31 288 44 L335 61 L342 78 L342 315 L298 228 L247 200 Q224 186 224 160 L216 143 L190 155 Q164 148 161 129 Z'));
   bCrop('cKey',0,0,342,342)
  })
 }
 function bFinger(x,y,r,s=1,injured=false){
  if(!valid('finger'))return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,s);ctx.translate(-225,-191);
   const skin=bGrad(416,425,478,362,'#1e1211','#583328','#945443','#3a211d');
   stroke([[378,330],[519,463],[875,772]],skin,82);
   ctx.shadowColor='#080502a8';ctx.shadowBlur=13;
   const tip=new Path2D('M222 207 C216 186 235 181 251 189 C289 204 321 232 353 256 L516 391 L521 554 L333 349 C297 304 228 230 222 207Z');
   ctx.fillStyle='#663c30';ctx.fill(tip);ctx.shadowBlur=0;ctx.clip(tip);
   bCrop('finger',0,0,504,504);
   const grad=bGrad(339,323,397,370,'#703b3200','#703b32');
   ctx.fillStyle=grad;ctx.fillRect(288,242,275,319);
   if(!injured){
    ctx.translate(312,263);ctx.rotate(.71);
    rect(-10,-29,20,61,bGrad(-10,0,10,0,'#a1664d00','#996451cd','#8d5847ee','#723f35b8','#86463000'))
   }
  })
 }
 function bPhotoScene(key,z=1,u=.5,v=.5){
  // Photograph remains readable above the caption, even on short phones.
  const k=cover(key,z,u,v,.5,.5);if(!k)return;
  vignette();return k
 }
 function bFork(second,p){
  const sx=600,sy=V;
  // A pencilled route drawn on paper. The two paths meet on the near bank.
  cover('paper',1.12,.5,.49);shade(.45);
  saveLayer(()=>{
   const waterline=[[.82,-.08],[.73,.2],[.86,.46],[.82,.61],[.77,.74],[.80,1.15]].map(([x,y])=>[600*x,V*y]);
   ctx.lineJoin='round';stroke(waterline,'#413b31',74);stroke(waterline,'#516b71',65);
   for(let j=0;j<9;j++)stroke(waterline.map(([x,y],i)=>[x+24*Math.sin(j+ i*.3),y]),'#aebfb450',1.7);
   const y=V*.67;
   stroke([[404,y],[531,y]],'#291e18',26);
   for(let x=409;x<533;x+=9)stroke([[x,y-10],[x,y+10]],'#d1b38c',7);
   for(let j=1;j<=6;j++){
    const d=j*9;stroke([[0,V*.24+d],[54,V*.26+d],[104,V*.18+d],[155,V*.24+d],[198,V*.2+d]],'#2f33247a',1.6)
   }
  });
  const L=[[.50,.27],[.39,.37],[.20,.49],[.23,.6],[.43,.67],[.68,.67]],
   R=[[.50,.27],[.57,.38],[.73,.54],[.69,.61],[.68,.67]];
  const scaled=P=>P.map(([x,y])=>[x*sx,y*sy]);
  function trail(P,col,progress){
   const path=scaled(P),limit=(P.length-1)*Math.min(1,progress/.68);
   const out=path.slice(0,Math.floor(limit)+1);
   if(out.length<path.length){
    const last=out.at(-1),more=path[out.length],u=limit%1;
    out.push(last.map((x,j)=>x+(more[j]-x)*u))
   }
   stroke(out,col,6)
  }
  for(const [i,P] of [L,R].entries()){
   const prev=second&&i===Number(!!state.river);
   stroke(scaled(P),'#1e1611cf',10);stroke(scaled(P),prev?'#796754':'#ebd8aa',4)
  }
  const selected=second?!state.river:state.river;
  if(p>0)trail(selected?R:L,'#f8a75b',p);
  light('分かれ道',300,V*.195,27);light('坂',79,V*.43,29);light('川沿い',501,V*.38,28);
  light('橋',410,V*.735,29);
  vignette()
 }
 function bStand(hanging=0,ox=0,oy=0){
  // Erase the part above the rim with a strip from the same wooden door.
  if(!valid('stand'))return;
  const k=cover('stand',1,.59,.53,.5,.52);
  saveLayer(()=>{
   ctx.translate(k.X+ox,k.Y+oy);ctx.scale(k.w/470,k.h/470);
   const im=preloads.stand;
   const crop=(x,y,w,h)=>ctx.drawImage(im,x*504/470,y*504/470,w*504/470,h*504/470,x,y,w,h);
   if(hanging<=0)return;
   clip(274,0,114,193,()=>{
    ctx.drawImage(im,400,0,96,214,274,0,115,200)
   });
   bShade(285,201,85,9,'#0b0c10');bShade(281,204,69,7,'#09080b');
   stroke([[215,206],[252,210],[266,223],[278,233],[300,210],[369,202]],'#90785966',2.6);
   const X=223,Y=58;
   stroke([[X-7,Y+6],[X+8,Y+7],[X+8,Y+84],[X-4,Y+84]],'#171513',9);
   stroke([[X-7,Y+6],[X+8,Y+7],[X+8,Y+84],[X-4,Y+84]],'#af9a79',3);
   saveLayer(()=>{
    ctx.translate(340+(X-340)*hanging,70+Math.sin(hanging*Math.PI)*-63);
    ctx.rotate(hanging*-.22);ctx.translate(-344,-69);
    saveLayer(()=>{ctx.clip(new Path2D('M349 32 L374 34 L361 93 L318 210 L281 212 L315 102 L334 86Z'));crop(278,30,102,188)});
    stroke([[340,82],[309,100],[317,139],[284,200]],'#180d0b',6);
    stroke([[340,82],[309,100],[317,139],[284,200]],'#a68263',2.4)
   })
  })
 }
 function bDrain(drop,p,a,zoom,e,fromBelow){
  cover('stand',2.22,.083,.901,.41,.26);shade(.43);
  rect(0,0,600,H,bGrad(0,0,0,V,'#181d20ad','#17181a77','#19191587'));
  const x=172+68*zoom,y=V*(.72-.13*zoom),k=Math.min(.93,V/410)*(1+.58*zoom);
  saveLayer(()=>{
   ctx.translate(x,y);ctx.scale(k,k*.66);ctx.rotate(-.19);
   rect(-145,-78,290,156,'#181d21');rect(-136,-69,272,138,'#070d13');
   if(valid('current'))ctx.drawImage(preloads.current,-136,-69,272,138);
   for(let i=-5;i<=5;++i){
    rect(i*23-6,-70,12,140,bGrad(i*23-6,0,i*23+6,0,'#6d7881','#3b4551','#1b222b','#0d1117'));
    stroke([[i*23-5,-70],[i*23-5,70]],'#9aa2a2',1.3)
   }
   for(let i of [-1,1])stroke([[-138,i*72],[138,i*72]],'#7f8582',2);
   for(let i=0;i<2;i++){
    const u=reduced()?.57:clamp((e-.34*i)/.29);
    const r=4+(18+p*6)*u;
    if(fromBelow&&u<1)alpha(1-u*.41,()=>{
     ctx.beginPath();ctx.arc(-36+i*46,-14*u,r,0,tau);
     ctx.strokeStyle='#e1f1ff';ctx.lineWidth=2.4;ctx.stroke()
    });
    if(fromBelow&&u>=1)alpha(Math.max(.16,1-e*.72),()=>{
     for(let j=0;j<7;j++)bShade(-36+i*46+Math.sin(j*2.4)*r,-14+Math.cos(j*2.4)*r,2.4,2.4,'#dae4eb')
    })
   }
   if(drop){
    const d=clamp(e*2.8);
    ctx.translate(49,-96+107*d);ctx.rotate(1.05+.25*d);ctx.scale(1.42,1.4);ctx.translate(-346,-81);
    stroke([[261,191],[252,227],[283,256],[306,243]],'#70513b',9);
    stroke([[327,89],[300,112],[317,145],[281,218]],'#d6ab7d',4);
    stroke([[313,109],[345,91],[358,69]],'#93614a',2);
    ctx.clip(new Path2D('M349 32 L374 34 L361 93 L318 210 L281 212 L315 102 L334 86Z'));bCrop('stand',0,0,470,470)
   }
  })
 }
 function bSlope(fall,a){
  saveLayer(()=>{
   const z=1.08+.18*fall;ctx.translate(300,V*.65);
   ctx.rotate(-.45*(1-fall));ctx.scale(z,z);ctx.translate(-300,-V*.65);
   cover('pole',1.51,.235,.38)
  });
  if(fall<1)for(let i=0;i<63;i++){
   const q=clamp((fall-i/137)*1.81);
   bShade(3+i*2.35+240*q,V*(.19+.47*q*q)+47*Math.sin(i*57),1.3+i%7,2+i%6,i%3?'#5439208c':'#241713ac')
  }
 }
 function bRescue(f,a,e){
  // The chipped vessel is already empty when the surge carries it inside.
  const fall=f===38?step(e,0,.59):1;
  cover('inundated',1.05+.09*fall,.48+.04*Math.sin(a),.46);
  const aperture=24+151*fall;
  const movement=f===39?step(e,0,1.32):f>39?1:0;
  clip(300-aperture,0,2*aperture,H,()=>{
   cover('pole',1.54,.215+.025*Math.sin(a),.35);
   if(movement>0)alpha(movement,()=>cover('eaves',1.34-.32*movement,.42-.15*movement,.47));
   rect(300-aperture,0,2*aperture,H,bGrad(300-aperture,0,300+aperture,0,'#16161fe0','#090a1200','#090b0e00','#151314ef'))
  });
  for(let side of [-1,1]){
   const jamb=300+side*aperture;
   stroke([[jamb,0],[jamb,H]],'#29190f',24);
   stroke([[jamb,0],[jamb,H]],'#9b7854',3)
  }
  if(f>=39){
   const sway=Math.sin(a*3)*45;
   stroke([[245,-14],[245+sway,V*.144]],'#160f0b',4);
   bShade(245+sway,V*.144,44,8,'#392416');bShade(245+sway,V*.144+5,19,9,'#edba75');
   rect(0,0,600,V*.4,spot(245+sway,V*.149,100,'#e7c07570','#ffd5aa00'))
  }
  water(V*.68,a);shade(.08);
  if(f<40)return;
  const r=f===42?step(e,0,.61):Number(f>42);
  const lift=f===40?step(e,0,.6):1;
  const x=310+12*Math.sin(a*.88),y=V*(.52+.21*(1-lift)+.015*Math.cos(a*1.37));
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(-.19+.051*Math.sin(a*1.33));ctx.scale(1.28,1.28);
   saveLayer(()=>{
    ctx.clip(new Path2D('M-93 0 Q-98 115 -75 231 Q0 274 71 231 Q102 101 93 0 Z'));
    bCrop('stand',-284,-200,470,470);
   });
   bShade(0,1,92,20,'#594b3d');bShade(0,0,88,17,'#0a0b0c');
   // The same callused palm that held the box in the move.
   if(r>0){
    saveLayer(()=>{
     ctx.beginPath();ctx.rect(-110,-320,560,331);ctx.clip();
     bPalm(2,79-80*r,-.73,.92);
     alpha(step(r,.32,.57),()=>{
      stroke([[438,-112],[228,-96],[95,-97],[36,-101]],bGrad(0,-138,0,-62,'#532b18','#a97656','#543020'),63);
      for(let i=0;i<4;i++){
       const x=34+i*17;stroke([[x-23,-66],[x-5,-80],[x,-106+4*i]],'#41271b',18);
       stroke([[x-23,-66],[x-5,-80],[x,-106+4*i]],bGrad(x-12,-74,x+9,-73,'#654330','#b18162','#865b48'),14);
      }
     })
    })
   }
   stroke([[-91,2],[-27,9],[-5,30],[19,9],[87,2]],'#b29a7c',5)
  });
  water(V*.76,a)
 }
 function routes(t,a){
  const {frame:f,elapsed:e}=bScene(a),river=!!state.river;
  if(f===15||f===21){
   const v=clamp(t-(f===21?1:0));bFork(f===21,v);
   if(v>.69)cross('bend',step(v,.69,.31),1.4,(f===21?!river:river)?.74:.16,.57);return
  }
  if(f===17){
   cover('bend',1.83,river?.71:.075,river?.603:.71);
   if(reduced())clip(340,0,260,H,()=>cover('stand',1,.47,.53,.55,.52));
   else cross('stand',step(e,.56,.6),1,.59,.53,.5,.52)
  }
  else if(f===19||f===20||f===25||f===26)bStand(f===20?step(e,0,.55):Number(f>20));
  else if(f===23){
   cover('bend',1.33,river?.15:.68,.60);
   if(!river){
    const z=step(e,0,1.5);
    saveLayer(()=>{ctx.translate(479-75*z,V*(.78-z*.24));ctx.scale(1-.47*z,1-.47*z);
     bShade(0,4,33,10,'#8c2e20');bShade(0,-1,34,8,'#cf5130');bShade(0,-3,28,5,'#693630')})
   }
  }else if(f===27){
   const k=cover('end6',1,.565,.31);if(k)rect(0,0,600,H,spot(k.X+k.w*.58,k.Y+k.h*.156,k.w*.106,'#0a1014fa','#101416ce','#15171900'));
   shade(.25)
  }else if(f>=28&&f<=36){
   const up=step(t,3,.73);
   bDrain(f>=34,t-2,a,step(t,2)*(1-up),f>=35?2:e,f===28);
   if(f===28)light('足の下で　ん、ん。',300,V*.37,29,'#eef4fd');
   alpha(up,()=>{const k=cover('end6',1,.565,.31);
    if(k)rect(0,0,600,H,spot(k.X+k.w*.58,k.Y+k.h*.156,k.w*.106,'#0a1014fa','#101416ce','#15171900'))});
   if(t>3.68)alpha(step(t,3.68,.31),()=>bSlope(step(t,3.68,.31)*.45,a))
  }else if(f===38){
   const slide=step(e,0,.94);
   bSlope(.45+.55*slide,a);
   water(V*(.86-.35*slide),a);
   if(slide>.72)alpha(step(slide,.72,.28),()=>bRescue(f,a,(slide-.72)*2.2))
  }else if(f>=39)bRescue(f,a,e);
  else cover('stand');
  vignette()
 }
 function bGrip(a,shake=0,pull=0){
  const k=Math.min(1.12,V/480);
  saveLayer(()=>{
   ctx.translate(68+shake+36*pull,V*(.69+.55*pull)+2*Math.sin(a));ctx.scale(k,k);ctx.rotate(-.14+.54*pull);
   // wet sleeve, with two stripes visible on the forearm
   const sleeve=bGrad(-75,20,44,20,'#0e1519','#2b454d','#1b313e','#0c141a');
   stroke([[-45,360],[-8,66],[14,15]],sleeve,105);
   for(const y of [99,125])stroke([[-54,y-7],[39,y+8]],'#cdd4cb',13);
   const bark=bGrad(-14,-58,15,21,'#19150f','#564538','#271e14','#1b1a14');
   stroke([[-125,-76],[-21,-24],[139,-94],[172,-129]],bark,38);
   stroke([[60,-55],[72,-106],[101,-120]],'#201d15',8);
   if(pull)for(let j=0;j<9;j++){
    stroke([[166,-139],[208+j*8,-133-j*3],[226+j*13,-144+18*Math.sin(a*11+j)]],j%2?'#35200e':'#947458',2+j%6)
   }
   for(let j=1;j<7;j++)stroke([[-115,-86+j*5],[-21,-37+j*5],[139,-106+j*5],[169,-141+j*5]],j%2?'#987c4d56':'#0c141a75',1.9);
       saveLayer(()=>{
     ctx.translate(13,-20);ctx.rotate(-.48);ctx.scale(.67,.67);ctx.translate(-96,-240);
     ctx.clip(new Path2D('M5 226 L54 194 Q101 157 132 167 L155 187 Q173 186 177 202 L188 223 Q196 241 173 241 Q198 254 185 271 Q174 279 153 272 Q97 268 84 342 L3 342 Z'));
     bCrop('cCheek',0,0,342,342)
    });
  })
 }
 function bFamily(x,y,size,angle,f,a,turn=1){
  if(!valid('family'))return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size/470,size/470*Math.max(.03,Math.abs(turn)));
   ctx.translate(-235,-235);ctx.shadowColor='#000b';ctx.shadowBlur=16;
   rect(-3,-3,476,476,'#b29b75');ctx.shadowBlur=0;
   if(turn<0){
    rect(0,0,470,470,bGrad(21,12,411,429,'#a88f68','#766248','#9b7959'));
    for(let i=0;i<4;i++)bShade(401-21*i,62+64*i,19+i*18,31+i*14,'#5e392b26');
    return
   }
   bCrop('family',0,0,470,470);
   if(f>=16){
    const im=preloads.family,fold=reduced()?.11:.5+.5*Math.sin(a*2.9);
    // Finger segments fan from the same four knuckles. The wrist stays fixed.
    saveLayer(()=>{
     ctx.clip(new Path2D('M18 111 L25 65 L105 61 L97 120 L57 111Z'));
     ctx.drawImage(im,216,26,94,65,13,59,95,66);
     stroke([[77,61],[72,116]],'#463526',5)
    });
    const fingers=[[39,80,30,110,14],[62,73,44,105,14],[79,71,57,106,15],[91,81,68,112,14]];
    for(const [tx,ty,kx,ky,w] of fingers){
     saveLayer(()=>{
      ctx.translate(kx,ky);ctx.rotate(fold*(tx<65?.15:-.27));ctx.translate(-kx,-ky);
      stroke([[kx,ky],[tx,ty]],'#bc8e67',w);
      ctx.clip(new Path2D('M'+(kx-8)+' '+ky+' L'+(tx-w*.5)+' '+(ty-4)+' L'+(tx+w*.55)+' '+(ty-4)+' L'+(kx+9)+' '+(ky+3)+'Z'));
      bCrop('family',0,0,470,470)
     })
    }
   }
   if(f>=18&&f<=20){
    const open=reduced()?(f===19?0:.65):f===19?0:Math.pow(Math.sin(a*5.3),2);
    saveLayer(()=>{ctx.translate(266,235);ctx.rotate(-.37);bShade(0,0,13,1+3*open,'#301b17c4')})
   }
   if(f>=33){
    // The rightmost person's left arm now wears this morning's shirt.
    saveLayer(()=>{
     ctx.clip(new Path2D('M398 197 Q425 168 469 206 L470 468 L389 470 L374 333 L337 344 L327 262 L357 241 L382 249 Z'));
     rect(300,175,180,295,'#2a3636b0');
     for(const v of [270,288])stroke([[414,v-4],[474,v+13]],'#f5e8cd',10)
    });
    saveLayer(()=>{
     ctx.translate(309,154);ctx.scale(.63,.63);ctx.translate(-47,-97);
     ctx.clip(new Path2D('M0 221 L1 169 L19 148 L28 102 L37 67 L48 68 L48 79 L59 64 L70 67 L83 64 L97 74 L82 105 L99 111 L59 156 L38 222 Z'));
     bCrop('family',0,0,470,470)
    });
    stroke([[291,227],[309,297],[351,324]],'#453429',34);
    stroke([[293,224],[310,297],[351,319]],'#71553e',26);
    stroke([[465,257],[463,309],[413,267],[392,256]],'#344042',24);
    stroke([[412,265],[390,256]],'#b59073',16);
    for(let i=0;i<4;i++)stroke([[391,254+i*3],[376,249+i*3]],'#b39170',3.5)
   }
   // Waterlogged upper corner.
   if(f>=15){
    const curl=25+6*Math.cos(a*1.75);
    bPath('M'+(470-curl)+' 0 Q453 29 470 '+curl+' L470 -1Z','#57331877');
    bPath('M'+(470-curl)+' 0 Q468 14 470 '+curl+' L470 -1Z','#e1c79c');
    stroke([[470-curl,1],[463,9],[469,curl]],'#fae7c0',1.3)
   }
  })
 }
 function noon(t,a){
  const {frame:f,elapsed:e}=bScene(a);
  const up=step(t,1),follow=step(t,2),clasp=step(t,0),broken=f>=27;
  const focus=broken?0:f>=24?1:up;
  const bridge=bImg('bMark','bridge'),debris=bImg('bWood','broken-bridge');
  const k=cover(bridge,1.06+.09*focus,.55+.34*focus,.45);
  if(k&&f>=24&&f<27){
   saveLayer(()=>{ctx.translate(k.X+k.w*.94,k.Y+k.h*.30);ctx.rotate(-.14);words('有湯村',0,0,k.w*.019,'#17231d',k.w*.064)})
  }
  if(broken){
   const snap=f===27?step(e,.215,.55):1;
   cross(debris,snap,1.06,.55,.45);
   if(f===27&&snap>.03){
    const span=Math.max(600,H)*1.06;
    const v=V*.5-.17*span;
    stroke([[0,v-30],[85,v],[160,v+23],[258,v+146*snap],[337,v+151*snap+8*Math.sin(a*9)],[459,v+48]],'#2a1d13',8);
    stroke([[0,v-33],[85,v-3],[160,v+20],[258,v+146*snap-3],[337,v+151*snap+8*Math.sin(a*9)-3],[459,v+45]],'#8e7859',2.6)
   }
  }
  const clock=broken?'12 : 00':'11 : 59';
  const wash=f>=29;
  if(f>=24&&f<27){
   const z=f===24?.95:1.34;
   saveLayer(()=>{
    ctx.translate(k?Math.min(560,k.X+k.w*.978):555,k?k.Y+k.h*.304:V*.331);ctx.scale(z,z);
    const body=bGrad(-6,0,9,0,'#223743','#4e636c','#1d292b');
    stroke([[-1,9],[-6,34]],'#16191c',6);stroke([[3,7],[9,34]],'#16191c',6);
    stroke([[0,-8],[0,16]],body,15);
    stroke([[6,-8],[12,2],[-1,-2]],body,6);
    stroke([[8,-4],[12,-7]],'#f0eadc',1.7);stroke([[10,-1],[14,-4]],'#f0eadc',1.7);
    bShade(0,-17,5.6,7.8,'#211916');
    stroke([[-5,-7],[-12,-16],[-12+5*Math.sin(a*3),-30]],body,4.5);
    bShade(-12+5*Math.sin(a*3),-31,3,4,'#997256')
   })
  }
  if(!wash){
   const drop=f===28?step(e,0,.45):0;
   alpha(1-step(drop,.42,.58),()=>bGrip(a,(broken?3:0)*Math.sin(9*a),drop));
   if(f<24){
    const m=Math.min(.8*V,408),sz=m*(.84+.16*clasp-.48*up),x=338-32*clasp+88*up,y=V*(.65-.155*clasp+.39*up);
    bFamily(x,y,sz,.18-.24*clasp+.28*up,f,a);
    if(f<=20)bFinger(x+.34*sz,y+.31*sz,-.48,.55,false);
    else{
     const v=12*Math.sin(a*4);
     bFinger(425+v,V*(.68+.2*up)+v,-.80,.79,false)
    }
   }
  }else{
   const clos=f===33?step(e,0,.63):Number(f>=34);
   cover('bank',1.22,.60,.72,.5,.33);
   // Shift the horizon clear of the area being traced, even for a wide viewport.
   const scale=Math.max(600,H*1.44,V*1.79);
   if(valid('bank'))ctx.drawImage(preloads.bank,600-scale,V*.29-scale*.54,scale,scale);
   const pass=f===34?step(e,0,.87):Number(f>34);
   const bx=145,by=V*(.211+.57*pass);
   if(pass<.3)bBoard(bx,by,.82,'ここまで 有湯村');
   if(f===29){
    bFinger(324,V*(.54+.044*Math.sin(a*7)),-1.13,1.24);
    for(let j=0;j<14;j++)bShade(299+87*Math.sin(j*2+a*3),V*(.68-((j/14+a*.29)%1)*.6),2+j%7,2+j%7,'#eee9e781')
   }
   const drift=Math.sin(a*1.9)*8;
   const end=f>=32;
   const chase=follow<.68?follow/.68:1;
   const x=318+102*chase-70*clos+drift*(1-clos),y=V*(.71-.35*chase+.144*clos);
   if(f===30&&follow>0&&follow<.7)for(let j=0;j<9;j++){
    const v=(a*.63+j/9)%1;
    bShade(x-90+v*144,y+53-28*v,2+j%5,3,'#fff6da99')
   }
   const size=Math.min(V*.28,157)*(1-.15*follow)+Math.min(225,V*.4)*clos;
   const spin=end?1:-1+2*step(follow,.68,.31);
   if(f>=30)bFamily(x,y,size,.12+.33*Math.cos(a)*(1-clos)-.2*clos,f,a,spin);
   if(f>=34&&pass>.45)for(let j=0;j<16;j++){
    const k=j/16;
    stroke([[x-size*.42-85*k,y-size*.32-119],[x-size*.43-33*k,y-size*.38-23],[x-size*.34+j*1.25,y-size*.24-j]],j%2?'#566038':'#344321',1.8+3*k)
   }
   water(f>=30?y+size*(end?.45:.31):V*.57,t);
   if(pass>=.3)bBoard(bx,by,.82,'ここまで 有湯村');
  }
  vignette();if(f<30)light(clock,300,V*.174,37,broken?'#f0c1a5':'#f3ede1')
 }
 function bMirror(x,y,w,tilt,smirk,a){
  const h=w*.365;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(-.064+.091*tilt);
   ctx.shadowColor='#0009';ctx.shadowBlur=12;
   const box=new Path2D();box.roundRect(-w*.5,-h*.5,w,h,h*.21);
   ctx.fillStyle='#0e0f12';ctx.fill(box);ctx.shadowBlur=0;
   ctx.strokeStyle='#848788';ctx.lineWidth=2.5;ctx.stroke(box);
   ctx.beginPath();ctx.roundRect(-w*.5+8,-h*.5+8,w-16,h-16,h*.17);ctx.clip();
   rect(-w*.5,-h*.5,w,h,'#1c2929');
   saveLayer(()=>{
    ctx.translate(-w*.5,-h*.5+tilt*h);ctx.scale(w/400,h/147);
    if(valid('clear-road'))ctx.drawImage(preloads['clear-road'],30,0,391,107,0,0,400,94);
    rect(0,63,400,90,bGrad(0,54,0,143,'#c5cdba','#535b53','#282b21'));
    for(const x of [50,200]){
     rect(x,35,129,90,bGrad(x,35,x+10,112,'#7a694a','#847450','#4d3d29'));
     rect(x+7,41,115,21,'#241e16');
     for(let j=0;j<3;j++)rect(x+5,65+18*j,119,14,j===0?'#927842':'#887146');
     for(let j=0;j<8;j++)rect(x+7+14*j,69,7,43,'#342916aa');
     for(let i of [7,106])rect(x+i,56,9,69,'#c9b171')
    }
    stroke([[6,133],[62,89],[302,77],[398,125]],'#272619',7);
    stroke([[6,131],[62,87],[302,75],[398,123]],'#dad1b1',2.4)
   });
   if(tilt>0&&valid('mirror')){
    const Y=-h*.5-(1-tilt)*h;
    ctx.drawImage(preloads.mirror,83,137,345,147,-w*.5,Y,w,h);
    rect(-w*.5,Y,w,h,'#ebb87818');
    if(tilt>.91&&smirk<.02){
     const yy=Y+h*.57,drop=reduced()?.36:(a*1.15)%1;
     stroke([[w*.105,yy],[w*.109,yy+h*.095],[w*.107,yy+h*.22],[w*.114,yy+h*(.23+.16*drop)]],'#53351ad8',3.6);
     bShade(w*.114,yy+h*(.23+.16*drop),3.2,5,'#60391cf9')
    }
    if(smirk>0)bShade(0,Y+h*.54,44,4+12*smirk,'#411819a3');
    alpha(smirk,()=>{
     if(valid('end8')){
      const mid=preloads.end8;
      saveLayer(()=>{
       const arc=new Path2D();arc.ellipse(0,Y+.52*h,w*.31,h*.414,0,0,tau);ctx.clip(arc);
       ctx.filter='brightness(175%) sepia(62%)';
       ctx.drawImage(mid,358,131,278,66,-w*.315,Y+.19*h,w*.63,h*.66);
       ctx.filter='none';
       rect(-w*.36,Y,w*.72,h,'#ee95503d')
      })
     }
    });
   }
   rect(-w*.5,-h*.5,w,h,bGrad(0,-h*.5,0,h*.5,'#faf4cd42','#00000000','#12120f10'))
  })
 }
 function truck(t,a){
  const {frame:f,elapsed:e}=bScene(a);
  const tilt=step(t,0)*(1-step(t,2));
  const hand=step(t,1)*(1-step(t,2)),grin=f>=27&&f<=28?(f===28?1:step(e,.19,.55)):0;
  const k=bImg('bCloth','sun-lap');
  // A continuous clear sky is visible above the fixed wheel and guardrail.
  const road=preloads['clear-road'];
  if(valid('clear-road')){
   // Leave the stock mirror out of the crop. This scene has only one mirror.
   ctx.drawImage(road,road.naturalWidth*.197,road.naturalHeight*.085,road.naturalWidth*.529,road.naturalHeight*.484,0,0,600,V*.455)
  }
  const boundary=V*.438;
  const z=V*.68;
  const y=boundary+.54*z;
  if(valid(k)){
   const im=preloads[k];
   ctx.drawImage(im,0,im.naturalHeight*.296,im.naturalWidth,im.naturalHeight*.694,-19,boundary-9,638,z);
  }
  rect(0,boundary-32,600,57,bGrad(0,boundary-32,0,boundary+23,'#02030400','#07080cdd','#13192100'));
  const move=f<12?0:f===12?step(e,0,.46):1;
  const landing=f===10?step(e,0,.45):1;
  if(f===10&&landing<1)bShade(386,y-150*(1-landing),5,9,'#805137cc');
  if(f>=19&&f<=22){
   const dent=f===19?step(e,0,.48):1;
   bShade(383,y,71,36,spot(378,y,57,'#42302540','#29191122','#12070100'));
   stroke([[315,y+12],[370,y+13*dent+6],[432,y+5]],'#372a1b38',3)
  }
  if(move&&valid('sun-lap')){
    saveLayer(()=>{
     ctx.translate(-16,boundary+.11*z);ctx.scale(move,z/485);
     ctx.clip(new Path2D('M-32 134 Q86 -22 196 27 Q256 43 282 163 L334 519 L-37 525 Z'));
     ctx.drawImage(preloads['sun-lap'],4,169,245,314,-31,9,372,541)
    })
  }
  for(let i=0;i<(landing<.9?1:f>=19?11:4);i++){
   const X=389+Math.cos(i*13)*(16+i*5),Y=y+Math.sin(i*23)*z*.074;
   const r=(6+i%4*(f>=19?4:2.4))*(i===0?landing:1);if(!r)continue;
   ctx.beginPath();
   for(let j=0;j<21;j++){
    const v=j*tau/20,k=r*(1+.17*Math.sin(j*6.7+i)+.12*Math.sin(j*1.8));
    ctx.lineTo(X+Math.cos(v)*k,Y+Math.sin(v)*k*.7)
   }
   ctx.fillStyle=spot(X,Y,r*1.21,'#3a241aee','#59341dc0','#553c2244');ctx.fill();
   bShade(X-1,Y-3,r*.23,1.1,'#e3cdb576')
  }
  if(f>=25)for(let j=0;j<6;j++)stroke([[447+3*j,y+9],[457+2*j,y+21],[455+j*5,y+52]],'#120e0acf',1.6);
  const x=300+10*tilt,h=V*(.19+.175*tilt),w=Math.min(482,V*.68)*(.8+.2*tilt);
  // Red road charm and the stationary windshield frame stay behind the mirror.
  if(road&&valid('clear-road')){
   saveLayer(()=>{
    ctx.translate(552,-4);ctx.scale(.98,.98);
    stroke([[0,-11],[0,62]],'#491c0e',3);
    ctx.clip(new Path2D('M-8 50 Q-16 55 -16 63 L-21 67 L-19 115 L-8 116 L-8 145 L8 145 L8 115 L21 115 L18 65 Q13 47 -8 50Z'));
    ctx.drawImage(road,431,58,51,183,-20,1,40,145)
   })
  }
  stroke([[106,V*.431],[248,V*.418],[381,V*.41]],'#17171a',7);
  rect(x-12,0,24,h,'#1f2122');bMirror(x,h,w,tilt,grin,a);
  bShade(76,V*.33,5.3,8,'#5a6e7677');bShade(74,V*.328,2,3,'#ffffffcb');
  {
   const u=f===40?step(e,.03,.89):Number(f>40);
   saveLayer(()=>{
    ctx.translate(203+u*53,V*(.424+.026*u));ctx.rotate(-.5+1.8*u);
    bPath('M-30 0 Q-14 -35 31 0 Q-14 24 -30 0Z','#829244');
    stroke([[-39,0],[32,0]],'#cacf8c',2);
    for(let j=0;j<5;j++)stroke([[-23+j*9,0],[-16+j*9,-10]],'#cacf8c',1)
   })
  }
  if(hand>0){
   const pulse=f===22?Math.sin(Math.PI*clamp(e/.58)):0;
   const hx=367+248*(1-hand)-36*pulse,hy=V*(.59+.24*(1-hand)-.067*pulse)+7*Math.sin(a*3);
   if(f===23)for(let i=0;i<4;i++){
    const p=(e*1.07+i*.17)%1;
    bShade(hx-22+6*i,hy+38+p*V*.19,3,6,'#a0764bde')
   }
   bHold(hx-48,hy+31,-.05,1.68);
   if(f>=23){bShade(hx-8,hy+23,12,5,'#ecdebb');bShade(hx-11,hy+21,8,2,'#fffee9')}
  }
  if(f===35||f===36||f===37){
   const stop=f===37?0:8*Math.sin(e*5);
   bHold(493,V*.79+stop,-.69,1.22)
  }
  if(f>=31)shade(.18+.06*Math.sin(a*2));
  vignette()
 }
 function bTagFace(f,t,a){
  cover('stand',1.42,.51,.5);shade(.69);
  const lift=step(t,0),flip=step(t,1),pull=Math.min(t,1);
  const swing=t<1?0:step(t,1.48,.46);
  const k=Math.min(1.26,V/550),y=V*(1.37-.869*lift),turn=Math.cos(Math.PI*swing);
  const ropeX=300+12*Math.sin(a*1.66)*(1-lift),top=y-163*k;
  // Thread slack precedes the card. The reverse is never mirrored or exposed on cancellation.
  const slack=54*(1-step(t,0,.31));
  for(let side of [-1,1]){
   const p=[[278+side*37,-22],[ropeX+side*(27+slack*.52),top*.44],[ropeX+side*slack,top*.73],[ropeX,top+20]];
   stroke(p,'#250909',13);stroke(p,'#801e12',8);stroke(p,'#c5482480',3)
  }
  saveLayer(()=>{
   ctx.translate(ropeX,y);ctx.rotate(.058*Math.sin(a*1.6)*(1-flip));ctx.scale(k*Math.max(.021,Math.abs(turn)),k);
   const box=new Path2D('M-98 -139 L-53 -171 L48 -171 L98 -139 L99 202 Q98 213 89 213 L-90 213 Q-99 213 -99 201Z');
   ctx.shadowColor='#080b0a';ctx.shadowBlur=14;ctx.fillStyle='#72472a';ctx.fill(box);
   ctx.shadowBlur=0;ctx.clip(box);bCrop('tagwood',-250,-250,500,500);
   if(t<.69)return;
   const brown='#311b10';
   if(turn>=0){
    words('飼い主のお名前',0,-83,23,brown,164);
    stroke([[-84,-55],[84,-55]],'#4e2b199c',1.4);
    words('有湯村',0,-24,31,brown,155);
    words('川端通り',0,15,28,brown,160);
    words('17　 28',0,56,27,brown,151);
    stroke([[-72,56],[-7,49]],'#342217',2.6);stroke([[-70,59],[-3,53]],'#372313',1.6);
    // The signature is a stroke, not a name taken from the player.
    stroke([[-69,132],[-28,107],[-61,143],[-39,106],[-32,155],[-14,125],[2,151],[27,106],[12,136],[56,120],[34,153],[68,138]],'#362015',3.2);
    stroke([[-79,161],[81,149]],'#352216b0',1.5);
    bShade(64,139,10,5,'#452419b0');bShade(72,145,6,4,'#38190c91')
   }else{
    const rows=['迷子を見つけた方へ','必ず有湯村まで','お届けください'];
    rows.forEach((s,j)=>[...s].forEach((ch,i)=>words(ch,61-j*61,-103+i*34,29,brown)))
   }
  });
  if(f===7&&pull<.75)bHold(300+slack*.35,V*(.68-pull*.3),.03,1.92);
  if(f===9)bHold(399+56*flip,V*(.68+.18*flip),.39,1.36);
  vignette()
 }
 function bLoopTag(f,a){
  cover(f===18?'pane':'stand',1.6,.45,.29);shade(.76);
  const y=V*.48;
  saveLayer(()=>{
   ctx.translate(300,y);ctx.rotate(-.26);
   const r=Math.min(210,V*.369);
   bShade(0,0,r+10,r+10,'#463c35');bShade(0,0,r+3,r+3,'#9d8a76');
   lens(0,0,r,()=>{
    const skin=bGrad(-r,0,r,0,'#2a1716','#573324','#ad775e','#54352a','#271a17');
    rect(-r,-r,r*2,r*2,skin);
    for(let i of [-1,1]){
     stroke([[i*108,-r],[i*90,-20],[i*r,r]],'#26161755',28);
     stroke([[i*99,-r],[i*82,-20],[i*158,r]],'#f8dec416',11)
    }
    const P=[[-r,-34],[-88,4],[33,15],[r,-36]];
    stroke(P,'#4c0f09',14);stroke(P,'#972816',8);stroke(P,'#dc6333a8',2);
    if(f!==18)for(let j=0;j<2;j++)stroke([[-24,5],[3,-10+j*13],[29,7+j*12],[6,29+j*7],[-24,5]],'#691411',8);
    if(f===17){for(let i of [-1,1])stroke([[36+i*4,189],[20,60],[22-i*6,-51]],'#b9b7ac',7)}
    rect(-r,-r,2*r,2*r,bGrad(-r,r,r,-r,'#abc3d342','#d3fbfe00','#ebffff24'))
   })
  });vignette()
 }
 function bRoadShot(f,t,e){
  const reach=step(t,2),switched=f===24?step(e,.16,.13):0;
  const k=cover(bImg('bRoad','car'),1.12+reach*.23,.62+.12*reach,.48-.06*reach);
  if(k&&valid('bRoad')){
   const z=k.w/385;
   if(f===21&&reach<.69){
    const im=preloads.bRoad;
    ctx.drawImage(im,im.naturalWidth*.671,im.naturalHeight*.309,im.naturalWidth*.058,im.naturalHeight*.146,k.X+k.w*.714,k.Y+k.h*.30,k.w*.20,k.h*.183)
   }else words('ここまで 有湯村',k.X+k.w*.809,k.Y+k.h*.383,9.3*z,'#2c3331',54*z)
  }
  if(switched)cross('latch',switched,1.27,.55,.47);
  saveLayer(()=>{
   ctx.translate(299,V*.74);ctx.rotate(-.3);
   alpha(1-switched,()=>{
    stroke([[28,35],[113,192]],'#191e20',60);
    rect(-28,-66,56,84,'#989e9b');rect(-14,-51,28,18,'#1e2321');
    rect(-44,6,89,67,'#252828');stroke([[-36,12],[36,12]],'#64645d',4)
   });
   alpha(switched,()=>{
    stroke([[0,31],[0,-67]],'#bfaf83',18);
    stroke([[-5,26],[-5,-62]],'#554434',3);
    rect(0,-67,25,12,'#a98c65');rect(0,-47,17,11,'#ae946d');
    bShade(0,34,32,34,'#bdac81');bShade(0,44,18,7,'#292623')
   });
   bHold(-20,0,.32,1.84)
  });vignette()
 }
 function bShoePair(ground,p,closeup=false){
  if(!valid('rShoes'))return;
  const img=preloads.rShoes,k=Math.min(2.11,V/279)*(closeup?1.31:1);
  const y=V*(closeup?.49:ground?.74:.756);
  for(const side of [-1,1])saveLayer(()=>{
   ctx.translate(300,y+(side*p)*V*.034);ctx.scale(k,k);ctx.translate(-155,-80);
   ctx.clip(new Path2D(side<0?
    'M-26 338 L-20 291 L33 241 L62 216 L68 187 Q50 126 90 83 Q116 68 131 104 Q149 134 136 172 L130 194 L145 249 L127 316 Z':
    'M160 327 L166 251 L182 207 L181 178 Q164 137 190 100 Q212 61 236 95 Q266 140 241 188 L248 208 L276 245 L326 289 L342 333Z'));
   ctx.drawImage(img,0,0,310,310)
  })
 }
 function bSteps(f,t,a){
  const past=f>=38,stepNo=past?3:t>=3.72?3:t>=3.48?2:t>=3.23?1:0;
  const home=stepNo===3;
  const art=home?'stand':bImg('bMark','bend');
  const q=cover(art,1.1+Math.min(2,stepNo)*.18,home?.58:.892,home?.54:.42);
  if(q&&!home&&valid('bMark')){
   saveLayer(()=>{
    ctx.translate(q.X+.942*q.w,q.Y+.303*q.h);ctx.rotate(-.156);
    words('有湯村',0,0,q.w*.023,'#1d2426',q.w*.062)
   })
  }
  const y=V*.646;
  rect(0,y-36,600,H-y+54,bGrad(0,y-36,0,y+88,'#12171900','#10171be8','#151b1e'));
  saveLayer(()=>{
   ctx.beginPath();ctx.ellipse(293,y,226,Math.max(56,V*.145),-.04,0,tau);ctx.clip();
   ctx.translate(300,y);ctx.scale(1,-1);
   if(home)bCrop('stand',-347,-211,606,439);
   else{
    bCrop(art,-236,-130,476,288);
    if(stepNo)saveLayer(()=>{ctx.scale(stepNo===2?-1:1,1);bBoard(0,8,1.15,'ここまで 有湯村')})
   }
   rect(-254,-210,508,420,'#1e2a388d')
  });
  for(let i=0;i<3;i++){
   const u=(a*.72+i/3)%1;
   ctx.beginPath();ctx.ellipse(277,y+20,u*164,u*44,0,0,tau);ctx.strokeStyle='rgba(193,224,234,'+(.5-u*.46)+')';ctx.lineWidth=2;ctx.stroke()
  }
  vignette();
  if(f>=41)bPhotoScene('bFoot',1,.52,.49);
  bShoePair(home,stepNo===0?0:stepNo%2?1:-1)

 }
 function tag(t,a){
  const {frame:f,elapsed:e}=bScene(a);
  if(f<=15)bTagFace(f,t,a);
  else if(f<19)bLoopTag(f,a);
  else if(f<=24)bRoadShot(f,t,e);
  else if(f===25){
   cover('vertical',1,.5,.3);
   const opening=step(e,.29,.69);
   if(opening<1){
    clip(-600*opening,0,600,H,()=>{
     cover('pane',1.04,.51,.54);
     if(opening<.44){
      bPath('M169 '+V*.43+' l27 -126 86 100Z','#12151bc7');
      bPath('M318 '+V*.427+' l98 -98 19 126Z','#12151bc7')
     }
    })
   }
  }else if(f===34){
   bPhotoScene('bFoot',1,.52,.49);
   alpha(step(e,.03,.7),()=>bShoePair(true,0,true))
  }
  else bSteps(f,t,a)
 }
 function bTap(x,y,r,turn,reflection,hand,a){
  // Reconstruct the central cap separately so its reflection can move after the taps stop.
  saveLayer(()=>{
   ctx.translate(x,y);ctx.scale(r/126,r/126);
   ctx.rotate(turn);
   const metal=bGrad(0,-22,0,22,'#0d1010','#7b623f','#ae8e5b','#594025','#181914');
   for(let i=0;i<4;i++){
    ctx.rotate(Math.PI*.5);
    stroke([[9,0],[97,0]],metal,40);bShade(107,0,26,25,metal);
    stroke([[24,-11],[82,-9],[109,-17]],'#f6dfac8c',3.3);
    if(i===2)stroke([[107,-12],[101,6],[114,15]],'#f8e6b8',4)
   }
   bShade(0,0,44,44,'#161515');bShade(0,0,39,39,metal);
   lens(0,0,34,()=>{ctx.rotate(reflection-turn);bCrop('finger',-46,-46,92,92)});
   if(hand)bHold(56+22*(1-hand),-14+3*Math.sin(a),-.34-turn,1.98)
  })
 }
 function bPipeHole(at,scale,f,a,e){
  const r=Math.min(270,V*.388)*scale,y=V*.512;
  rect(0,0,600,H,'#040507');
  lens(300,y,r+8,()=>{
   const img=bImg('bLight','sink');
   if(img==='bLight'&&valid(img)){
    const pic=preloads[img];
    ctx.drawImage(pic,9,12,pic.naturalWidth*.62,pic.naturalHeight*.8,300-r,y-r,r*2,r*2)
   }else bCrop(img,300-r,y-r,r*2,r*2);
   if(f<=36&&valid('sink')){
    // Recede past the cuff, elbow, serving bowl and light. All strata are from
    // the same room. The position of the kettle cannot jump between shots.
    const zoom=f<32?1.3-(f-29)*.12:1;
    const im=preloads.sink;
    for(let j=0;j<36;j++){
     const u=j/36,dy=f<32?Math.sin(u*10.3+a*3.2)*r*.035:0;
     ctx.drawImage(im,im.naturalWidth*u,0,im.naturalWidth/36+.6,im.naturalHeight,300-r*zoom+2*r*zoom*u,y-r*zoom+dy,2*r*zoom/36+.9,r*2*zoom)
    }
    if(f<=31){
     const handSize=f===29?1.24:f===30?.91:.59;
     const x=290+r*.09,ty=y+r*.08;
     saveLayer(()=>{
      ctx.translate(x,ty);ctx.scale(handSize,handSize);
      stroke([[180,84],[245,134],[388,246]],bGrad(134,158,163,61,'#080d10','#425457','#141a20'),104);
      stroke([[128,42],[200,104]],bGrad(158,111,192,48,'#452a1e','#ab7153','#583529'),75);
      bFinger(0,0,-.34,1.25,true);
      const wx=165,wy=68;
      stroke([[wx,wy],[188,76],[244,132],[451,199]],bGrad(169,128,205,46,'#0d151c','#3e5055','#15232b'),84)
     })
    }
   }
   if(f>=35&&f<=36){
    for(let j=0;j<3;j++){
     const u=reduced()?.42:clamp((e-[0,.286,.64][j])*.72);
     const x=300+(j-1)*29,y0=y+r*(.43-j*.14-u*.6);
     if(!reduced()&&e<[0,.286,.64][j])continue;ctx.beginPath();ctx.arc(x,y0,8+3*j,0,tau);
     ctx.strokeStyle='#d6e4e5';ctx.lineWidth=1.3;ctx.stroke();bShade(x-4,y0-3,2.7,2.2,'#fff')
    }
   }
   if(f>=37&&f<41){
    const blink=f===37?step(e,0,.52):1;
    const ow=2.68+.15*blink;
    bCrop('end10',300-r*.34*ow,y-r*.51*ow,r*ow,r*ow);
    if(f===37){
     const brow=r*(.28+.09*blink);
     stroke([[300-r*.23,y-brow],[300-r*.04,y-brow-r*.09],[300+r*.35,y-brow]],'#20181686',r*.046)
    }
    if(f===38||f===39){
     const d=f===38&&!reduced()?Math.min(e,1.1):1.1;
     const clicks=[.321,.477];
     const reach=.60*step(d,.02,.295)*(1-step(d,.48,.51))+.4*clicks.reduce((u,t)=>u+Math.max(0,1-Math.abs(d-t)/.077),0);
     if(f===38)for(let j=0;j<2;j++){
      if(!reduced()&&d<clicks[j])continue;
      const px=300-r*(.02-.09*j),py=y+r*.43;
      stroke([[px,py],[px-11,py+r*.205]],'#a69c83b2',2);
      bShade(px,py,4,2.5,'#dedbc99e')
     }
     saveLayer(()=>{
      ctx.translate(300-r*.18+r*.21*reach,y+r*(.82-.34*reach));
      ctx.rotate(-1.96);ctx.scale(r/230,r/230);ctx.translate(-282,-197);
      ctx.clip(new Path2D('M178 10 L338 0 L388 158 Q367 253 284 267 Q219 272 183 207 L163 96 Z'));bCrop('wet-paw',0,0,470,470)
     })
    }
    if(f===40){
     const push=step(e,0,.6);
     const sy=y+r*(1-push);
     bShade(300,sy,r*(.52+.6*push),r*(.6+.5*push),'#09090a');
     if(push<1){
      for(const side of [-1,1])bShade(300+side*r*.27,sy-r*.17,r*.148,r*.085,'#000');
      bShade(300,sy-r*.33,r*.235,r*.046,'#514f4a86')
     }
     if(reduced())for(const side of [-1,1])bShade(300+side*r*.27,sy-r*.17,r*.148,r*.085,'#020204')
    }
   }
   rect(300-r-8,y-r-8,2*r+16,2*r+16,spot(300,y,r,'#0e111100','#10101907','#171510a1','#020406'))
  });
  if(f>=41&&f<=43)shade(.96-(f-41)*.273);
  if(f===44||f===45||f===46||f===47){
   lens(300,y,r,()=>{
    if(valid('sink'))bCrop('sink',300-r,y-r,r*2,r*2);
    if(f>=45&&valid('inside')){
     saveLayer(()=>{
      ctx.translate(300,y);ctx.scale(r/192,r/192);
      ctx.clip(new Path2D('M-155 194 Q-165 105 -101 76 L-84 -21 L-66 -83 L-38 -67 L21 -65 L56 -87 L81 -32 L70 21 L90 105 L141 179Z'));
      bCrop('inside',-214,-126,432,247)
     })
    }
    if(f>=45)stroke([[300-r,y-r*.29],[300-r*.58,y-r*.38],[300-r*.18,y-r*.43]],bGrad(242,y-r*.45,242,y-r*.25,'#14212d','#374b54','#142128'),r*.24);
    rect(300-r,y-r,2*r,2*r,spot(300,y,r,'#04050500','#05070800','#020304'))
   })
  }
 }
 function pipe(t,a){
  const {frame:f,elapsed:e}=bScene(a);
  if(f>=29&&f<=47){
   const scale=f<=31?1.29-(f-29)*.19:f>=37?.94:.66+step(t,2)*.28;
   bPipeHole(t,scale,f,a,e);return
  }
  if(f>=48){
   const bend=f===49?step(e,0,.66):0;
   cover('finger',1.05,.54,.5);
   saveLayer(()=>{
    const r=Math.min(267,V*.37),x=300,y=V*.5;
    lens(x,y,r,()=>{
     // Project the image once. A single moving ridge bends the reflected
     // knuckle, without laying a second copy of the fingertip over it.
     const img=preloads.finger,dim=2.7*r;
     if(valid('finger'))for(let stripe=0;stripe<65;stripe++){
       const u=stripe/65;
       const off=bend*Math.exp(-Math.pow((u-.48)/.117,2))*r*.15;
       ctx.drawImage(img,u*img.naturalWidth,0,img.naturalWidth/65+.26,img.naturalHeight,x-r*1.35+u*dim,y-r*1.35+off,dim/65+.75,dim)
     }
     rect(x-r,y-r,r*2,r*2,spot(x,y,r,'#10172103','#14121026','#040808ae'))
    })
   });
   vignette();return
  }
  const shut=clamp(t),touch=step(t,1),release=f>=25?1:step(t,.76,.24);
  const r=Math.min(600,V)*(.165+.055*release),x=300,y=V*(.32+.15*release);
  const angle=2.5*clamp(shut/.68),slide=f>=25?(f===25?step(e,0,.83):1):0;
  const reflection=angle+Math.PI*slide,stop=step(t,.82,.18);
  // No duplicate hardware underneath the rotating cross.
  const k=cover('faucet',1,.5,.66,.5,.55);
  if(k&&valid('faucet')){
   const im=preloads.faucet;
   ctx.drawImage(im,0,0,107,439,k.X,k.Y,k.w*.5,k.h*.8675);
   saveLayer(()=>{ctx.translate(600,0);ctx.scale(-1,1);ctx.drawImage(im,0,0,107,439,k.X,k.Y,k.w*.5,k.h*.8675)});
   ctx.drawImage(im,0,439,505,67,k.X,k.Y+k.h*.867,k.w,k.h*.134);
   shade(.28);
   const spout=r*.53;
   ctx.drawImage(im,228,184,70,179,x-spout*.5,y+r*.22,spout,r*1.28)
  }
  const mouth=y+r*1.5;
  if(!stop)for(let i=0;i<16;i++){
   const u=(a*1.52+i/16)%1;
   const len=V*.23;
   const xx=x+Math.sin(u*11)*3;
   stroke([[xx,mouth+(1-u)*len],[xx-1,mouth+(1-u)*len+13]],'#9ebcca96',2.7);
   if(i%4===0)bShade(xx+6,mouth+(1-u)*len,2,5,'#cbc4a9')
  }
  bTap(x,y,r,angle,reflection,1-release,a);
  if(release>0){
   const X=x+r*(.53-.52*touch),Y=y+r*(1.09-.98*touch);
   bFinger(X,Y,-.51,.93,true);
   if(f>=27){
    const sag=55*touch;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+15,y+68+sag,X+84,Y+7);
    ctx.strokeStyle='#a52215';ctx.lineWidth=3.2;ctx.stroke()
   }
  }
  if(t>1.68)alpha(step(t,1.68,.30),()=>bPipeHole(t,1.29+(1-step(t,1.68,.32))*1.1,29,a,e));
  vignette()
 }

 // Shots 11–14. Each long-form page explicitly chooses a camera beat.
 // A page's local time never changes story state or commits a gesture.
 let cOwner=null,cIndex=-1,cSince=0;
 function cBeat(a){
  if(cOwner!==part||cIndex!==state.ptr){cOwner=part;cIndex=state.ptr;cSince=a}
  return [part.framesC?.[state.ptr]??0,a>0?Math.max(0,a-cSince):12]
 }
 function cReach(t,i){
  const d=t-i;
  if(d<=0||d>=1)return clamp(d);
  if(drag||phase==='touch'||phase==='act')return clamp(d/.68);
  if(phase==='play'&&live?.from>0){
   const first=clamp(live.from/.68);
   return first+(1-first)*clamp((d-live.from)/(1-live.from))
  }
  return clamp(d)
 }
 function cDone(t,i){return (drag||phase==='touch')&&t<i+1?0:step(t,i+.73,.27)}
 function cCaption(text){
  if(!text)return;
  const size=Math.min(27,V*.066),y=V*.813;
  rect(0,y-size*.86,600,size*1.72,'#0507099e');light(text,300,y,size,'#fff3dd',532)
 }
 function cThread(x,y,tx,ty,a){
  saveLayer(()=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-29+Math.sin(a)*4,y+48,tx+11,ty-22,tx,ty);
   ctx.lineWidth=4;ctx.strokeStyle='#070a12c2';ctx.stroke();ctx.lineWidth=1.75;ctx.strokeStyle='#f8efe4';ctx.stroke()
  })
 }
 // The right index finger is clipped from the same shot as the tap in 10.
 function cIndexFinger(x,y,w,rot=0,flip=false){
  if(!valid('finger'))return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(rot);ctx.scale((flip?-1:1)*w/172,w/172);
   ctx.translate(-233,-198);
   // Blend into the hand as the knuckle passes the bottom edge.
   const palm=ctx.createLinearGradient(328,358,411,274);
   palm.addColorStop(0,'#160e0e');palm.addColorStop(.47,'#241a1d');palm.addColorStop(1,'#3b2722');
   ctx.beginPath();ctx.moveTo(339,348);ctx.quadraticCurveTo(369,318,392,288);ctx.bezierCurveTo(459,333,523,339,709,566);
   ctx.lineTo(591,782);ctx.quadraticCurveTo(350,387,339,348);ctx.fillStyle=palm;ctx.fill();
   ctx.beginPath();ctx.moveTo(226,199);
   ctx.bezierCurveTo(245,165,295,215,353,254);ctx.lineTo(405,294);
   ctx.quadraticCurveTo(385,345,342,362);ctx.lineTo(271,282);
   ctx.quadraticCurveTo(212,226,226,199);ctx.clip();ctx.drawImage(preloads.finger,0,0,502,502);
   const g=ctx.createLinearGradient(238,192,391,335);g.addColorStop(0,'#15172741');g.addColorStop(.56,'#06111e26');g.addColorStop(1,'#060812ea');rect(205,163,224,224,g)
  })
 }
 // After the first action the player can pull the loose thread anywhere
 // in the picture. This optional look never advances a page or a gesture.
 let cGaze=null;
 function cEyeInput(enabled){
  if(cGaze&&(!enabled||studio!==cGaze.el)){
   const {el,reset,move,down}=cGaze;
   el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);
   for(const k of ['pointerup','pointercancel','lostpointercapture','pointerleave'])el.removeEventListener(k,reset);
   el.style.removeProperty('touch-action');el.style.removeProperty('cursor');cGaze=null
  }
  if(!enabled||cGaze||!studio?.addEventListener)return;
  const el=studio,g={el,id:null,x:0,y:0};
  const free=()=>part?.next===11&&phase==='read'&&studio===el&&
   [6,7,9].includes(part.framesC[state.ptr])&&!sheet.open&&!document.hidden;
  function locate(e){
   const r=el.getBoundingClientRect();if(!r.width||!r.height)return;
   g.x=clamp((e.clientX-r.left)/r.width)*2-1;
   g.y=clamp((e.clientY-r.top)/r.height)*2-1;
   draw(11,1)
  }
  g.down=e=>{
   if(!free()||g.id!==null||!e.isPrimary||e.button!==0)return;
   e.preventDefault();g.id=e.pointerId;
   if(el.hasPointerCapture&&!el.hasPointerCapture(g.id))try{el.setPointerCapture(g.id)}catch{}
   locate(e)
  };
  g.move=e=>{if(free()&&e.pointerId===g.id)locate(e)};
  g.reset=e=>{if(e.pointerId!==g.id)return;g.id=null;if(free())draw(11,1)};
  cGaze=g;
  el.style.touchAction='none';el.style.cursor='grab';
  el.setAttribute('aria-label','糸を動かすと目が追います。触れずに次へ進めます。');
  el.addEventListener('pointerdown',g.down);el.addEventListener('pointermove',g.move);
  for(const k of ['pointerup','pointercancel','lostpointercapture','pointerleave'])el.addEventListener(k,g.reset)
 }
 function cEyeDetail(p,near,a,sec){
  const held=cGaze&&cGaze.id!==null;
  const dx=held?cGaze.x:Math.sin(Math.min(1,sec/2.4)*Math.PI)*.69;
  const dy=held?cGaze.y:.1;
  const src=near?'cCheek':'end11',k=p.w/(near?504:508);
  const cx=p.X+(near?335:224)*k,cy=p.Y+(near?150:286)*k;
  const rx=(near?31:12)*k,ry=(near?9:8)*k;
  saveLayer(()=>{
   ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,near?.57:-.08,0,tau);ctx.clip();
   const u=dx*rx*.38,v=dy*ry*.28;
   ctx.drawImage(preloads[src],p.X+u,p.Y+v,p.w,p.h);
   ctx.fillStyle='#100909dc';ctx.beginPath();ctx.arc(cx+u,cy+v,ry*.49,0,tau);ctx.fill();
   ctx.beginPath();ctx.arc(cx+u-ry*.35,cy+v-ry*.24,Math.max(1,ry*.11),0,tau);
   ctx.fillStyle='#ced9dfba';ctx.fill()
  });
  const tipX=held?55+490*(dx+1)/2:cx+44+dx*26,tipY=held?V*(.48+.375*dy):cy+67;
  cThread(near?p.X+k*194:cx-16,near?p.Y+k*257:cy-82,tipX,tipY,a);
  if(held)rect(0,0,600,V,spot(tipX,tipY,33,'#fcdfb887','#0000'));
  if(!near&&!held)cCaption('糸を指で動かせる')
 }
 function quilt(t,a){
  const [b,sec]=cBeat(a),lift=cReach(t,0),eye=cDone(t,0),rise=cReach(t,2);
  const breath=3*Math.sin(a*1.9);
  cEyeInput([6,7,9].includes(b)&&phase==='read');
  if(b<=6){
   const x=312,y=V*(.68-.41*step(lift,.14,.86))+breath,sz=Math.max(636,1.49*V);
   // Align the embroidered flower (252,244) with the start of the gesture.
   const left=x-252/502*sz,top=y-244/502*sz;
   cover('quilt-morning',1.3,.5,.77);
   if(valid('quilt-morning'))ctx.drawImage(preloads['quilt-morning'],left,top,sz,sz);
   shade(.12+.16*lift);
   alpha(1-eye,()=>{
    rect(0,0,600,V,spot(x,y,79,'#fff2dd40','#ffe8c611','#0000'));
    cThread(x+6,y-10,x+44-26*lift,y+Math.min(91,V*.15)+54*step(lift,0,.2),a);
    if(b>=3)cIndexFinger(x+43-26*lift,y+Math.min(91,V*.15)+54*step(lift,0,.2),214,.16);
    if(b===4)cIndexFinger(x-35,y+27,165,-.17,true)
   });
   if(eye)alpha(eye,()=>{
    const p=cover('end11',1.14,.44,.565,.5,.49);
    if(!p)return;
    cEyeDetail(p,false,a,sec)
   });
  }else if(b<=13){
   const fall=b===13?step(sec,0,.92):0;
   saveLayer(()=>{
    ctx.translate(300,V*.5);ctx.rotate(-.22*fall);ctx.translate(-300,-V*.5);
    const face=cover(valid('cCheek')?'cCheek':'end11',1.08+.27*fall,.48,.51,.5,.5);
    if(face&&valid('cCheek')){
     const k=face.w/504;
     // Two creases on the same cheek, not another cut on the wrist.
     for(let j=0;j<2;j++){
      const X=face.X+(297+6*j)*k,Y=face.Y+188*k;
      stroke([[X,Y],[X+8*k,Y+22*k],[X+21*k,Y+36*k]],'#2718158c',2*k);
      stroke([[X+2*k,Y],[X+10*k,Y+22*k],[X+23*k,Y+36*k]],'#d996794a',k)
     }
     if(b===7||b===9)cEyeDetail(face,true,a,sec);
     else if(b<=12)cThread(face.X+201*k,face.Y+257*k,face.X+311*k,face.Y+343*k,a)
    }
    if(valid('quilt-morning')){
     // Window high above the cheek. It slips out of sight as the arm passes.
     const h=Math.min(117,V*.19);
     saveLayer(()=>{
      ctx.beginPath();ctx.moveTo(-1,-4);ctx.lineTo(316,-4);ctx.lineTo(278,h*.62-h*fall);
      ctx.bezierCurveTo(125,h*.92-h*fall,122,h-h*fall,-1,h-h*fall);ctx.closePath();ctx.clip();
      ctx.drawImage(preloads['quilt-morning'],3,0,350,136,0,-h*fall,320,h)
     });
     const g=ctx.createLinearGradient(0,h*.42-h*fall,0,h-h*fall);
     g.addColorStop(0,'#0b090d00');g.addColorStop(1,'#0b090db0');rect(0,h*.42-h*fall,281,h*.6,g)
    }
    if(b===11||b===12)cIndexFinger(345,V*.51,240,-.08);
    if(fall)cIndexFinger(538-530*fall,V*(.82-.74*fall),650,.11)
   });shade(.83*fall)
  }else if(b<29){
   const push=b===19?cReach(t,1):0,beat=b===13?0:Math.sin(a*2);
   // Floor-level reverse shot. The stove remains offscreen until the turn.
   cover('quilt-morning',1.55,.54,.78,.5,.58);
   if(b>=18&&b<=25&&valid('cKnee'))cover('cKnee',1.64,.59,.49,.52,.5);
   if(b===19||b===21||b===24||b===25){
    if(valid('cThroat')){
     const p=cover('cThroat',1.69+push*.052,.841,.287,.74,.39);
     if(push&&p){
      const x0=p.X+p.w*.841,y0=p.Y+p.h*.287;
      const pulse=Math.sin(a*32)*push;
      saveLayer(()=>{
       ctx.beginPath();ctx.ellipse(x0-27,y0,60,29,.25,0,tau);ctx.clip();
       ctx.drawImage(preloads.cThroat,p.X+1.7*pulse,p.Y+2.55*pulse,p.w,p.h)
      })
     }
    }
   }
   shade(.42+.15*push);
   if(b===19||b===21||b===24||b===25){
    const y=V*.39+push*3+beat*(push?2:1.5);
    if(!valid('cThroat'))cIndexFinger(444,y,318,.19);
    else if(push){
     const tremor=Math.sin(a*38)*push*3.2;
     rect(0,0,600,V,spot(444+tremor,y+tremor,21+10*push,'#dfb68455','#0000'))
    }
    rect(0,0,600,V,spot(444,y,43+push*20,'#e3ba8350','#0000'))
   }
   if(b===21)cCaption('鼻から、細い寝息');
   if(b===25)cCaption('すぐ耳元で、いびき');
   if(rise)cross('kitchen',rise,1.31-.3*rise,.47,.68-.27*rise);
  }else if(b<=38){
   cover('kitchen',1.04+.055*step(sec,0,1.6),.53,.46);
   if(b===29){
    cross('slipper',1,1.35,.68,.74,.57,.5);
   }else if(b===31||b===32){
    // The left cupboard runs into the jamb, settles, lifts, and slides clear.
    const t=b===31?sec:3;
    const s=step(t,.01,.21)*31-step(t,.22,.2)*31+step(t,.74,.4)*164;
    const lift=step(t,.45,.21)*(1-step(t,1.11,.16))*13;
    const y=.27*V,ht=.38*V;
    rect(6,y,239,ht,'#1a120b');
    for(let i=0;i<3;i++){
     const g=y+ht*(.3+.31*i);
     rect(6,g,239,6,'#4e2b19');
     for(let j=0;j<2;j++){
      ctx.beginPath();ctx.ellipse(52+77*j,g-8,31,7,0,0,tau);ctx.fillStyle='#b1a086';ctx.fill();
     }
    }
    clip(0,y-14,245,ht+28,()=>{
     rect(6-s,y-lift,236,ht,'#50321f');
     if(valid('kitchen'))ctx.drawImage(preloads.kitchen,75,91,56,151,6-s,y-lift,236,ht);
     shade(.19);
     if(valid('kitchen'))for(let j=0;j<3;j++)for(let h=0;h<2;h++){
      const tx=9+j*73,ty=y+(h*.45+.052)*ht;
      ctx.drawImage(preloads.kitchen,138+j*11,121+h*26,34,44,tx,ty,66,.39*ht)
     }
     stroke([[229-s,y-lift],[229-s,y+ht-lift]],'#765038',10);
     stroke([[213-s,y+ht*.34-lift],[213-s,y+ht*.59-lift]],'#1d1612',12)
    });
    if(b===31)cCaption('戸がつかえて、がたんと開く')
   }else if(b===33||b===34){
    const lick=b===33?Math.sin(Math.PI*step(sec,.17,.63)):0;
    cross('cKnee',1,1.74,.63,.52,.5,.45);
    cIndexFinger(284,V*.547,277,.11+.12*lick);
    if(lick>.02){
     ctx.fillStyle='#b66c6b';ctx.beginPath();ctx.ellipse(307,V*.525+19*lick,19,6+29*lick,-.22,0,tau);ctx.fill();
     stroke([[307,V*.52],[311,V*.525+33*lick]],'#76292a',2)
    }
   }
   for(let j=0;j<7;j++){
    const u=(a*.22+j/7)%1;
    alpha(Math.sin(u*Math.PI)*.32,()=>rect(210,0,390,V,spot(454+Math.sin(u*7+j*.15)*13,V*(.405-u*.27),11+32*u,'#fff8da60','#0000')))
   }
  }else{
   cover('quilt-morning',1.78,.49,.74);shade(.26);
   if(b<41){
    if(b===39&&valid('slipper')){
     // Right toe and stain stop behind the pillow edge.
     saveLayer(()=>{
      const d=step(sec,.0,.24),dx=40*(1-d),dy=-16*(1-d);
      ctx.translate(dx,dy);ctx.beginPath();
      ctx.moveTo(-3,-3);ctx.lineTo(600,-3);ctx.lineTo(600,V*.31);
      ctx.bezierCurveTo(410,V*.395,200,V*.293,-3,V*.366);ctx.closePath();ctx.clip();
      ctx.drawImage(preloads.slipper,0,242,502,260,0,0,600,V*.419)
     })
    }
    cIndexFinger(267,V*.53,268);
    const cut=b===39?step(sec,.13,.61):1;
    cThread(218,V*(.47+.26*cut),262,V*(.54+.21*cut),a);
    if(cut<1)cIndexFinger(243-86*cut,V*.49+23*cut,186,.2,true)
   }else{
    shade(.52+.09*cReach(t,3)+.022*Math.sin(a));
    cCaption(({43:'爪の音が、台所へ遠ざかる',45:'浅い皿の音',49:'台所から、私の笑い声'})[b])
   }
  }
  vignette(300,V*.51,Math.max(449,V*.83))
 }
 // Keep the left shoe independently movable. Source positions are measured
 // in the 502 px photograph rather than in cropped viewport coordinates.
 function cMyShoe(flat){
  saveLayer(()=>{
   const x=35,y=.744*V;ctx.translate(x,y);ctx.scale(1-.58*flat,1.0);ctx.rotate(-.22);
   const g=ctx.createLinearGradient(-35,0,41,0);
   g.addColorStop(0,'#111416');g.addColorStop(.55,'#6a747e');g.addColorStop(1,'#14171c');
   ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,37,76,0,0,tau);ctx.fill();
   ctx.beginPath();ctx.ellipse(0,21,23,38,.12,0,tau);ctx.fillStyle='#090b12';ctx.fill();
   for(let j=0;j<3;j++)stroke([[-17,-25+j*8-flat*8],[20,-32+j*8]],'#9c9992',3)
  })
 }
 function cShoes(p){
  const S=Math.max(1.68,Math.min(2.72,V/313)),X=288-249*S,Y=.59*V-382*S;
  const im=preloads['guest-shoes'];if(!valid('guest-shoes'))return;
  cover('guest-shoes',1.5,.5,.84);shade(.77);
  saveLayer(()=>{
   ctx.translate(X,Y);ctx.scale(S,S);ctx.drawImage(im,0,0,502,502);
   // Erase the abandoned umbrella with adjacent wet paving. The one
   // that has been folded up is now out of this floor-level shot.
   saveLayer(()=>{
    ctx.translate(504,0);ctx.scale(-1,1);
    ctx.drawImage(im,252,172,146,135,252,172,146,135)
   });
   ctx.drawImage(im,326,342,56,83,217,342,56,83);
   const left=(1-p)*120/S;
   if(p>0){ctx.fillStyle='#04081074';ctx.beginPath();ctx.ellipse(249-120/S,395,19,27,0,0,tau);ctx.fill()}
   saveLayer(()=>{
    ctx.translate(-left,0);ctx.beginPath();ctx.moveTo(224,371);ctx.lineTo(231,362);ctx.lineTo(238,346);
    ctx.quadraticCurveTo(252,337,264,350);ctx.lineTo(273,378);ctx.lineTo(274,408);
    ctx.quadraticCurveTo(252,423,226,409);ctx.lineTo(223,397);ctx.closePath();ctx.clip();
    ctx.drawImage(im,0,0,502,502)
   });
   const g=ctx.createLinearGradient(0,410,0,503);g.addColorStop(0,'#05070800');g.addColorStop(1,'#050708');rect(0,410,502,93,g)
  });rect(0,Y+S*502,600,H,'#050708');cMyShoe(0)
 }
 function cCuff(x,y,turn,scale){
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(turn);ctx.scale(scale,scale);
   if(valid('cPress')){
    ctx.scale(Math.max(1.04,Math.abs(x/scale)/157),.91);
    ctx.translate(-204,-358);ctx.beginPath();
    ctx.moveTo(0,295);ctx.lineTo(144,256);ctx.quadraticCurveTo(191,252,204,313);
    ctx.lineTo(217,407);ctx.lineTo(205,455);ctx.lineTo(96,504);ctx.lineTo(0,504);ctx.closePath();ctx.clip();
    ctx.drawImage(preloads.cPress,0,0,504,504);
    return
   }
   if(valid('cBoot')){
    ctx.rotate(-1.78);ctx.scale(1.28,Math.max(1.54,x/scale/162));
    ctx.translate(-308,-281);ctx.beginPath();ctx.moveTo(341,79);ctx.lineTo(335,129);ctx.lineTo(323,161);ctx.lineTo(318,181);ctx.lineTo(309,198);
    ctx.lineTo(298,216);ctx.lineTo(279,277);ctx.lineTo(296,291);ctx.lineTo(333,307);ctx.lineTo(342,275);ctx.lineTo(343,186);ctx.lineTo(348,84);ctx.closePath();ctx.clip();
    ctx.drawImage(preloads.cBoot,275,72,76,239,275,72,76,239);
    for(let i=0;i<7;i++)stroke([[294+i*4,269+i*.95],[297+i*4,265+i*.95]],'#f6eec9da',1.55);
    return
   }
   const g=ctx.createLinearGradient(0,-40,0,45);
   for(const [z,c]of [[0,'#604318'],[.22,'#ae8b39'],[.3,'#d2b558'],[.63,'#997827'],[.94,'#51381a'],[1,'#261c12']])g.addColorStop(z,c);
   ctx.beginPath();ctx.moveTo(-610,-65);ctx.lineTo(-83,-37);ctx.lineTo(-67,-28);ctx.lineTo(-56,-35);ctx.lineTo(-26,-31);
   ctx.bezierCurveTo(-7,-46,3,-22,3,2);ctx.lineTo(2,32);ctx.lineTo(-30,36);ctx.lineTo(-66,31);ctx.lineTo(-110,42);ctx.lineTo(-610,66);ctx.closePath();
   ctx.fillStyle=g;ctx.fill();
   stroke([[-65,-27],[-91,0],[-55,-18],[-91,28]],'#36231298',4);
   stroke([[-19,-31],[-13,-14],[-12,2],[-16,33]],'#4b391b',3);
   for(let j=0;j<8;j++)stroke([[-54+3*j,-3+.65*j],[-52+3*j,-11+.6*j]],'#e6ddc3e8',2.3)
  })
 }
 // One pair of boots is set down heel by heel. The illustration also
 // supplies the small footwear detail in the paper bridge close-up.
 function cRubberBoot(x,y,k,tilt,back){
  if(!valid('cBoot')||k<=.001)return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(k,k);
   ctx.translate(-154,-455);
   ctx.beginPath();ctx.moveTo(126,311);ctx.quadraticCurveTo(137,297,170,304);
   ctx.lineTo(174,315);ctx.lineTo(168,387);ctx.lineTo(189,422);
   ctx.lineTo(187,450);ctx.lineTo(136,457);ctx.lineTo(125,445);
   ctx.lineTo(130,393);ctx.closePath();ctx.clip();
   ctx.drawImage(preloads.cBoot,120,296,72,171,120,296,72,171);
   if(back)rect(120,296,72,171,'#02060b58')
  })
 }
 function cLanding(sec){
  cShoes(1);
  for(let j=0;j<2;j++){
   const p=clamp((sec-j*.24)/.44),land=.33*p+.67*p*p;
   if(!p)continue;
   const x=95+j*79+(1-land)*28,y=V*.59+44-j*14,sp=clamp((sec-.44-j*.24)/.34);
   const k=Math.min(1.17,V/378)*(.62+.38*land);
   alpha(.28+.5*land,()=>{
    ctx.fillStyle='#05060a';ctx.beginPath();ctx.ellipse(x,y-5,50-15*land,10+4*land,0,0,tau);ctx.fill()
   });
   const sink=6*Math.sin(sp*Math.PI);
   alpha(step(p,0,.38),()=>cRubberBoot(x,y-(1-land)*V*.27+sink,k*(1-.003*sink),-.21*(1-land)-.05*(1-sp),j===0));
   if(sp>0&&sp<1)alpha(1-sp,()=>{
    for(let m=0;m<12;m++){
     const dir=(m%2?1:-1);const mx=x+dir*(22+sp*(12+3*m));
     const my=y-7-(m%4+1)*6*Math.sin(Math.PI*sp);
     stroke([[mx,my],[mx+dir*2,my+2]],'#d3e3e6bc',1.9)
    }
    ctx.strokeStyle='#adc6d09a';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y-3,33+38*sp,7+14*sp,0,0,tau);ctx.stroke()
   })
  }
 }
 // Wet socks leave one continuous shape, bare feet five separate marks
 // and split-toe socks two. Footsteps stop at the lit corner.
 function cWetPrint(x,y,k,left,type,life){
  if(life<=.001)return;
  saveLayer(()=>{
   ctx.translate(x,y);ctx.rotate((left?-1:1)*.085);ctx.scale((left?-1:1)*k,k);
   const ink=ctx.createLinearGradient(20,-44,-30,30);
   ink.addColorStop(0,'#65869a9f');ink.addColorStop(.28,'#11181dca');ink.addColorStop(.86,'#060e12bb');ink.addColorStop(1,'#afc8cf81');
   ctx.fillStyle=ink;ctx.strokeStyle='#bfccd849';ctx.lineWidth=1.25;
   const stamp=(tx,ty,w,h,r=0)=>{
    ctx.beginPath();ctx.ellipse(tx,ty,w,h,r,0,tau);ctx.fill();ctx.stroke()
   };
   const foot=()=>{
    ctx.beginPath();ctx.moveTo(-17,-26);ctx.bezierCurveTo(-16,-12,-6,-10,-8,9);
    ctx.bezierCurveTo(-19,38,16,49,15,18);ctx.bezierCurveTo(15,8,31,-17,15,-31);
    ctx.quadraticCurveTo(-13,-43,-17,-26);ctx.closePath();ctx.fill();ctx.stroke();
   };
   clip(-50,-50,100,95*life,()=>{
    foot();
    if(type===1){for(let j=0;j<5;j++)stamp(-14+j*8.2,-43+Math.pow(j,1.65),6-j*.69,7-j*.73)}
    else if(type===2){stamp(-12,-37,8,12,.19);stamp(7,-34,12,9,.31)}
    else stamp(0,-34,19,12,.19);
    for(let m=0;m<6;m++)stamp((m%2?1:-1)*(22+m*2),-28+11*m,1.1,1.8)
   });
  })
 }
 function cCorridor(beat,sec){
  // Wet boards narrowing in perspective. No shoes are duplicated during
  // this shot, only the row of marks going away from the observer.
  if(!valid('guest-shoes'))return;
  rect(0,0,600,H,'#0b0a0a');
  let y=0;
  for(let i=0;i<18&&y<V+40;i++){
   const h=V*(.044+i*.0084);
   ctx.drawImage(preloads['guest-shoes'],12+(i%3)*26,449,433,49,0,y,600,h+1);
   stroke([[0,y],[600,y]],'#170f0e8d',1.45);
   y+=h
  }
  const gradient=ctx.createLinearGradient(0,0,0,V);
  gradient.addColorStop(0,'#13100de0');gradient.addColorStop(.34,'#48270a21');gradient.addColorStop(.75,'#090f1d63');gradient.addColorStop(1,'#090b13c9');
  rect(0,0,600,V,gradient);
  const arrival=beat===12?sec:5;
  for(let j=0;j<5;j++){
   const q=step(arrival,.31*j,.16),x=313+(j%2?-30:30),y=V*(.81-j*.155);
   cWetPrint(x,y,(1.18-j*.132)*Math.min(1,V/607),j%2===1,0,q)
  }
  if(beat===13||beat===23){
   const dur=beat===13?sec:4;
   for(let j=0;j<3;j++){
    cWetPrint(170+(j%2===0?29:-25),V*(.85-j*.188),Math.min(1,V/526)*(1.08-.08*j),j%2===1,1,step(dur,.2+j*.29,.16));
    cWetPrint(431+(j%2===1?30:-24),V*(.88-j*.168),Math.min(1,V/526)*(1.18-.08*j),j%2===0,2,step(dur,.99+j*.29,.16))
   }
  }
  if(beat===23)cCaption('廊下の角で、足音が止まる')
 }
 function cOccupants(b,sec){
  const count=b<=15?1:b<19?2:b<21?3:4;
  cLanding(4);shade(.15);
  const y=V*.82,s=Math.max(713,V*1.51),x=(600-s)/2;
  const gap=V*.155;
  for(let i=0;i<count;i++){
   const row=3-i,dy=y-gap*i;
   const q=i===count-1&&[14,16,19,21].includes(b)?step(sec,0,.46):1;
   if(q<.01)continue;
   saveLayer(()=>{
    ctx.translate(0,-42*(1-q));
    ctx.globalAlpha=q;
    if(valid('end12')){
     ctx.drawImage(preloads.end12,0,[218,265,321,389][row],preloads.end12.naturalWidth,[47,56,68,98][row],x,dy-gap*.52,s,gap+2);
    }else{
     // Preserve the number of rows while the photograph loads or if it fails.
     // The original pair and the newly landed boots remain on their own layer.
     rect(0,dy-gap*.49,600,gap,'#171415');
     for(let pair=0;pair<6;pair++){
      const center=50+pair*100,dy0=dy+Math.sin(pair*2+row)*gap*.042;
      for(const side of [-1,1]){
       const u=center+19*side;
       ctx.beginPath();ctx.ellipse(u,dy0,16,gap*.42,.1*side,0,tau);
       ctx.fillStyle=pair%3===1?'#432e21':'#232129';ctx.fill();
       ctx.strokeStyle='#b59c7f90';ctx.lineWidth=1.8;ctx.stroke();
       ctx.beginPath();ctx.ellipse(u,dy0+gap*.15,10,gap*.16,0,0,tau);
       ctx.fillStyle='#060608';ctx.fill();
       stroke([[u-7,dy0-gap*.12],[u+7,dy0-gap*.16]],'#a39a8d',1.6)
      }
     }
    }
    rect(x,dy+gap*.44,s,6,'#0c06053a')
   })
  }
  shade(.12+.045*count);
  cMyShoe(b===27?step(sec,0,.42):b>27?1:0);
  if(b===24&&valid('cKnee')){
   const reach=step(sec,.08,.27)-step(sec,.39,.2);
   saveLayer(()=>{
    ctx.beginPath();ctx.ellipse(395,.32*V+16*reach,100,81,0,0,tau);ctx.clip();
    ctx.drawImage(preloads.cKnee,154,82,311,254,295,V*.32-81+16*reach,202,165)
   })
  }
  if(b>=24){
   const q=b===24?step(sec,.3,.45):b===27?step(sec,.13,.36)*.47+.53:.6;
   for(let side of [-1,1]){
    ctx.fillStyle=spot(300+side*285,V*.41,206,'#2c3032','#17171a','#090b10');
    ctx.beginPath();ctx.ellipse(300+side*(504-176*q),.45*V,218,.49*V,.2*side,0,tau);ctx.fill();
    stroke([[300+side*(430-155*q),V*.18],[300+side*(392-170*q),V*.28],[300+side*(342-159*q),V*.5]],'#8c7d6e42',3)
   }
  }
 }
 function threshold(t,a){
  const [b,sec]=cBeat(a);
  if(b<=4){
   const pos=cover('guest-shoes',2.09,.377,.42,.5,.58);
   if(pos){
    const x=pos.X+.441*pos.w,y=pos.Y+.39*pos.h;
    const pull=b===4?step(sec,.64,.65):0;
    cIndexFinger(x+14,y+23,192,.31);
    if(pull<1){
     cIndexFinger(x-6-pull*386,y+7,165,-.07,true);
     if(b<=4)cCuff(x-69-pull*376,y+76,-.43,.97)
    }
   }
  }else if(b===5){
   cover('stand',1.1,.65,.4)
  }else if(b<=8){
   cShoes(cReach(t,0))
  }else if(b<30){
   if(b<=11)cLanding(b===9?sec:3);
   else if(b===12||b===13||b===23)cCorridor(b,sec);
   else{
    cOccupants(b,sec);
    if(b>=19&&b<=21)cCaption(['低い声','高い声','重なり合う声'][b-19])
   }
  }else if(b<40){
   const press=cReach(t,1),reverse=b===39?.43*step(sec,0,.68):0,x=456-234*(press-reverse),y=V*.45;
   cover('guest-shoes',2.5,.593,.235,.47,.67);shade(.32);
   if(valid('crowd')){
    const scale=Math.max(662,H),off=x-49;
    clip(off,0,600-off,H,()=>ctx.drawImage(preloads.crowd,off,V*.49-scale*.37,scale,scale));
    rect(off,0,19,H,'#201711');rect(off+3,0,3,H,'#785537');
    rect(off+19,0,5,H,'#0f0a08');rect(off-6,0,7,H,'#05070c88');
    stroke([[x,y-46],[x,y+46]],'#724e35',29);stroke([[x,y-42],[x,y+42]],'#150f0d',19)
   }
   if(b>=32&&valid('cPress')){
    cover('cPress',1+.13*reverse,.51-.15*reverse,.41);
    // The moving stile catches the repaired cuff, then yields under the outer hand.
    const jamb=208+93*reverse;
    rect(0,0,jamb,V+85,'#1f1811');
    if(valid('crowd'))ctx.drawImage(preloads.crowd,7,0,178,502,0,0,jamb,H);
    rect(jamb-8,0,20,H,'#20150e');rect(jamb+4,0,3,H,'#936849');
    rect(jamb+11,0,4,H,'#090708ca');
    if(valid('cPress')){
     saveLayer(()=>{
      ctx.translate(jamb+32,V*.63);
      ctx.scale(1.04,.69);ctx.translate(-194,-337);
      ctx.beginPath();ctx.moveTo(0,294);ctx.lineTo(149,258);ctx.lineTo(186,271);ctx.lineTo(203,316);
      ctx.lineTo(218,409);ctx.lineTo(199,449);ctx.lineTo(0,490);ctx.closePath();ctx.clip();
      ctx.drawImage(preloads.cPress,0,0,504,504)
     })
    }
    if(b===39)cIndexFinger(297+101*reverse,V*.54,218,.41)
   }else{
    if(b>=32||cDone(t,1)>0)cCuff(x-46+reverse*125,y+35,.3,.95);
    if(b===30)cIndexFinger(x+4,y+28,190,.36)
   }
  }else{
   const ear=cReach(t,2),press=cReach(t,3),jolt=(b===47||b===48)?Math.sin(step(sec,0,.45)*tau)*6:0;
   saveLayer(()=>{
    const angle=b===40?step(sec,.03,.53):1;
    ctx.translate(300,V*.5);ctx.rotate(-.144*angle);ctx.translate(-300,-V*.5);
    cover(b>=47&&valid('cFog')?'cFog':'crowd',1.28+ear*.18+press*.13,.56,.42,.47,.43)
   });
   rect(0,0,600,V,spot(282,V*.41,98+31*Math.sin(a*1.9)+jolt,'#fff4da30','#eec9960f','#0000'));
   for(let j=0;j<29;j++){
    const x=(j*173.6)%602,y=(j*127.4+a*(4+j%4))%V,r=2+j%4;
    stroke([[x,y],[x-.5,y+r*1.36]],'#170f1173',r);
    stroke([[x-1,y],[x-2,y+2]],'#fff2d088',1.1)
   }
   if(b>=47){
    rect(0,0,600,V,spot(302+jolt,V*.58+jolt,138+8*jolt,'#dce2e693','#dddeeb30','#0000'));
    if(valid('cFog')){
     const reach=b===49?step(sec,.08,.74):b>49?1:0;
     cover('cFog',1.13+.34*reach,.241,.859,.274+jolt/610,.72+jolt/V);
     if(reach>.03&&valid('cPress'))alpha(reach,()=>{
      saveLayer(()=>{
       ctx.translate(133+142*reach,V*.65);ctx.rotate(-.35);ctx.scale(.91,.91);ctx.translate(-170,-276);
       ctx.beginPath();ctx.moveTo(0,295);ctx.lineTo(133,255);ctx.lineTo(181,192);ctx.lineTo(254,137);
       ctx.lineTo(325,128);ctx.lineTo(332,142);ctx.lineTo(292,150);ctx.lineTo(237,202);
       ctx.lineTo(290,163);ctx.lineTo(334,187);ctx.lineTo(335,206);ctx.lineTo(293,196);
       ctx.lineTo(248,272);ctx.lineTo(294,243);ctx.lineTo(313,244);ctx.lineTo(307,266);
       ctx.lineTo(251,320);ctx.lineTo(210,341);ctx.lineTo(217,418);ctx.lineTo(196,453);
       ctx.lineTo(0,504);ctx.closePath();ctx.clip();ctx.drawImage(preloads.cPress,0,0,504,504)
      })
     })
    }else cCuff((b===47?212:b===48?247:362)+jolt,V*.72+jolt,-.31,1.19);
    rect(0,0,600,V,spot(312+jolt,V*.56+jolt,141+jolt*5,'#e4f3f473','#edf0e91c','#0000'))
   }
   cCaption(({47:'こほん。ガラスの外で',48:'外と、背中で同じ咳'})[b])
  }
  vignette(300,V*.5,Math.max(410,V*.78)-54*cReach(t,3))
 }
 function cWeight(d){
  // The stuck heel compresses the forward movement at plank four.
  // Reversing the finger visibly frees it. A continuous stroke also works.
  const push=step(d,.405,.51-.405),release=step(d,.56,.18);
  const stress=push*(1-release);
  const distance=d<.41?d:d<.57?.41+.03*step(d,.41,.16):.44+.56*(d-.57)/.43;
  return {distance:clamp(distance),stress}
 }
 function cWalkPhase(q,side){
  // A foot is planted for 60% of the stride, the other is free to swing.
  const n=q*4+(side<0?.5:0),swing=step(n%1,.60,.40);
  return {stride:((Math.floor(n)+swing-(side<0?.5:0))/4-q)*240,
          height:Math.sin(swing*Math.PI)}
 }
 function cPlanks(x,y,walk,stress,entry){
  // A paper bridge above and a close view of the wooden joints below.
  const wet=preloads.span,base=V*.866,span=V*.269;
  if(!valid('span'))return;
  saveLayer(()=>{
   const z=Math.min(1.18,span/161);
   const tread=79+442*walk;
   // Pointer-only feedback. Repainting, resuming and idle animation
   // cannot retrigger the scrape on an already loaded plank.
   const motion=phase==='touch'?drag:phase==='play'?live:null;
   if(motion&&typeof foley!=='undefined'){
    if(stress>.75&&!motion.cSnagged){motion.cSnagged=true;foley.play('scrape')}
    const board=Math.round(8*walk);
    if(board!==motion.cBoard){
     if(board>0&&board<8&&stress<.25&&Math.abs((motion.cBoard??0)-board)<=2)foley.play('floorStep');
     motion.cBoard=board
    }
   }
   const shadow=ctx.createLinearGradient(0,base-span,0,base+span*.33);
   shadow.addColorStop(0,'#0d0a0700');shadow.addColorStop(.54,'#0d0d11de');shadow.addColorStop(1,'#171014ef');
   rect(22,base-span,556,span*1.33,shadow);
   const load=(i)=>Math.max(0,1-Math.abs(tread-(79+55.25*i))/62);
   for(let i=0;i<9;i++){
    const l=load(i),bend=5*l+(i===4?12*stress:0),xx=79+55.25*i;
    saveLayer(()=>{
     ctx.translate(xx,base+bend*z);ctx.rotate(i===4?.135*stress:l*(tread-xx)*.00165);
     rect(-26,-1,52,24*z,'#190f0b');ctx.drawImage(wet,182+i%3*41,392+i%3*25,49,26,-26,-7*z,52,25*z);
     rect(-26,7*z,52,12*z,'#100b0a8f');stroke([[-25,-7*z],[25,-7*z]],'#dfc99d99',1.4);
     for(let n=0;n<2;n++){ctx.beginPath();ctx.arc(17*(n?1:-1),0,2.3,0,tau);ctx.fillStyle='#1f1914';ctx.fill()}
    })
   }
   // Boots are sampled from the same man on the same bridge.
   for(const side of [-1,1]){
    const leg=cWalkPhase(walk,side),shoeX=79+442*(walk+leg.stride/240)+side*9;
    const planted=side===1?1-stress:1,heel=leg.height*planted;
    const shoeY=base+z*(5+stress*(side>0?10:3)-heel*26);
    saveLayer(()=>{
     ctx.translate(shoeX,shoeY);ctx.scale(1.28*z,1.39*z);ctx.rotate(heel*.15+(side>0?.12*stress:0));
     ctx.translate(-283,-277);ctx.beginPath();ctx.moveTo(274,230);ctx.lineTo(295,230);ctx.lineTo(296,265);
     ctx.lineTo(304,273);ctx.lineTo(304,280);ctx.lineTo(278,280);ctx.lineTo(276,262);ctx.closePath();
     ctx.clip();ctx.drawImage(wet,269,227,39,58,269,227,39,58)
    });
    if(!heel)stroke([[shoeX-10*z,shoeY+2*z],[shoeX+19*z,shoeY+2*z]],'#0008',3)
   }
   if(stress>.25){
    stroke([[294,base+21*z],[298,base+25*z],[313,base+35*z]],'#ffe4b5ad',1.6);
    light('ぎしっ',360,base-37*z,23,'#fff3cf',113)
   }
  })
 }
 function cTraveler(x,y,s,p,welcome,stress=0){
  // Ink figure on the paper, registered to the horizontal bridge.
  saveLayer(()=>{
   const walking=p>0&&p<1,heel=walking?Math.sin(p*tau*6):0;
   ctx.translate(x,y-2*Math.abs(heel)+stress*4);ctx.scale(s,s);
   ctx.fillStyle='#251a127f';ctx.beginPath();ctx.ellipse(1,1,17,3,0,0,tau);ctx.fill();
   for(const side of [-1,1]){
    const leg=cWalkPhase(p,side),j=side*4+leg.stride*.56,z=-7*leg.height;
    const knee=(j+side*5)*.5+3*leg.height+stress*5;
    stroke([[side*5,-23],[knee,-13],[j,z-4],[j+5,z-4]],'#2c2922',5.5);
    stroke([[j-2,z-3],[j+7,z-3]],'#120f0b',3)
   }
   ctx.rotate(stress*.26);const arm=welcome?24:12+6*stress;
   for(const side of [-1,1]){
    stroke([[side*7,-39],[side*13,-32],[side*arm-side*heel*2,welcome?-35:-24]],'#54380d',8);
    stroke([[side*7,-39],[side*13,-32],[side*arm-side*heel*2,welcome?-35:-24]],'#c29133',5);
    stroke([[side*arm,welcome?-35:-24],[side*(arm+3),welcome?-37:-22]],'#c49264',4)
   }
   ctx.beginPath();ctx.moveTo(-8,-43);ctx.lineTo(8,-43);ctx.lineTo(12,-16);ctx.lineTo(-12,-16);ctx.closePath();
   ctx.fillStyle='#b27a1d';ctx.fill();ctx.strokeStyle='#4c3a15';ctx.lineWidth=1.5;ctx.stroke();
   stroke([[-6,-40],[-8,-20]],'#dcb04d',3);stroke([[2,-39],[3,-18]],'#664118',1.1);
   ctx.beginPath();ctx.arc(0,-47,7.4,0,tau);ctx.fillStyle='#b9885e';ctx.fill();
   stroke([[-7,-48],[-5,-53],[2,-54],[7,-50]],'#686151',4)
  })
 }
 function cPaper(b,t,a,sec){
  const peel=cReach(t,0),open=cDone(t,0),arrived=cDone(t,1),follow=cReach(t,3);
  const {distance:walk,stress}=cWeight(cReach(t,1));
  const size=b<21?1.24:1.95,baseY=.52*V,fold=288+168*peel;
  // Only the unprinted reverse of the fold moves before release.
  // The left bank is sampled strictly before the first bridge rail.
  rect(0,0,600,H,'#12100e');
  const sheet=(x,y,w,h)=>{rect(x,y,w,h,'#c5ab81')};
  const mx=204-254*size,my=baseY-260*size;
  clip(22,17,556,V-34,()=>{
   sheet(22,17,556,V-34);
   if(valid('chart')){
    const im=preloads.chart;
    ctx.drawImage(im,0,0,im.naturalWidth*247/506,im.naturalHeight,mx,my,247*size,506*size);
    const left=mx+246*size;
    saveLayer(()=>{
     ctx.translate(left,0);ctx.scale(-1,1);
     // The reverse of the fold is a reversed slice of the bank with a
     // paper wash, never a stretched sliver through the hidden bridge.
     const w=fold-left;
     ctx.drawImage(im,(247-w/size)*im.naturalWidth/506,0,w*im.naturalWidth/(size*506),im.naturalHeight,-w,my,w,506*size);
     rect(-w,0,w,V,'#e2c89e77')
    });
    // No show-through. The coffee trace is on the fixed left corner of the sheet.
    const kraft=ctx.createLinearGradient(fold,0,600,0);
    kraft.addColorStop(0,'#ceb282');kraft.addColorStop(.23,'#ecd9b8');kraft.addColorStop(.93,'#d5ba8e');kraft.addColorStop(1,'#b89267');
    rect(fold,17,600,V,kraft);
    for(let i=0;i<82;i++){
     const xx=fold+(i*179)%317,yy=18+(i*71)%Math.max(1,V-42);
     stroke([[xx,yy],[xx+6+i%6,yy+i%3]],'#6c523617',.85)
    }
    const g=ctx.createLinearGradient(fold-53,0,fold+71,0);
    g.addColorStop(0,'#24150500');g.addColorStop(.69,'#32160073');g.addColorStop(.72,'#fff6c889');g.addColorStop(1,'#f8e3ae00');
    rect(fold-53,17,124,V-34,g);
    if(open)alpha(open,()=>{
     ctx.drawImage(im,mx,my,size*506,size*506);
     stroke([[199,baseY],[229,baseY-1],[294,baseY+2],[375,baseY],[422,baseY-4]],'#493930ba',3);
     stroke([[198,baseY+4],[277,baseY+6],[336,baseY+7],[420,baseY-2]],'#372e299e',1.1)
    });
    saveLayer(()=>{
     ctx.translate(92,V*.316);ctx.rotate(.13);
     for(let j=0;j<4;j++){
      ctx.beginPath();ctx.ellipse(0,0,45+j,41+j,0,.32+j*.06,5.97);
      ctx.strokeStyle='#56280b7a';ctx.lineWidth=j===0?4:1.4;ctx.stroke()
     }
    });
   }
   if(b>=19){
    const flow=b===19?step(sec,.12,1.8):1;
    const slip=b===21?Math.sin(Math.PI*step(sec,.2,.48)):0;
    const px=204+240*walk-98*(1-flow)-13*slip,py=baseY+6+61*(1-flow)+8*slip;
    if(b<=34){
     const vanish=b===34?step(sec,.04,1.03):0;
     const tug=b===25?Math.pow(Math.sin(Math.PI*2*step(sec,0,1.49)),2):0;
     const dx=(b===19?px+23:226)-11*tug-253*vanish,dy=(b===19?py+10:baseY-1)+141*vanish;
     const nose=(b===25||b===26)?-1:1;
     stroke([[dx-11,dy-10],[dx,dy-7],[dx+8,dy-13]],'#201b17',10);
     stroke([[dx-6,dy-9],[dx-4,dy],[dx-1,dy]],'#211914',4);
     stroke([[dx+5,dy-9],[dx+6,dy],[dx+9,dy]],'#261e1a',3);
     stroke([[dx-8*nose,dy-11],[dx-17*nose,dy-19+Math.sin(a*2.34)*4]],'#302316',3);
     stroke([[dx+6*nose,dy-12],[dx+12*nose,dy-19],[dx+17*nose,dy-15]],'#171619',7)
    }
    if(b===27)cPlanks(px,py,walk,stress,sec);
    cTraveler(px,py,b===27?1.46:1.06,walk,b>=32||b===27&&walk===0,stress+slip);
    if(b===27){
     const tx=px+3,ty=py-3;
     if(walk>.01)cIndexFinger(tx,ty,Math.min(176,V*.28),.52);
     // The hand reaches toward the gesture point, not the figure's head.
     stroke([[px-11,py-49],[px-23,py-26],[tx-7,ty-5]],'#634522',8);
     stroke([[px-11,py-49],[px-23,py-26],[tx-7,ty-5]],'#d6a53f',5);
     stroke([[tx-9,ty-8],[tx-6,ty],[tx,ty-2]],'#e8bba0',6)
    }
   }
   if(b>=21){
    for(let j=0;j<10;j++){
     const u=(.17*a+.17*j)%1,xx=open?288+43*Math.sin(j*17):237+26*Math.sin(7*u+j*17),yy=V*u;
     if(Math.abs(yy-baseY)<25)continue;
     stroke([[xx,yy],[xx+4,yy+12]],'#faf1ce68',1.4)
    }
   }
   if(open){
    rect(412,baseY-51,3,53,'#64482c');rect(390,baseY-58,45,22,'#fff9de');
    stroke([[394,baseY-52],[429,baseY-52]],'#645c50',1.25)
   }
  });
  const edge=ctx.createLinearGradient(22,0,578,0);
  edge.addColorStop(0,'#12090758');edge.addColorStop(.12,'#29180100');edge.addColorStop(.86,'#15080500');edge.addColorStop(1,'#10060666');
  rect(22,17,556,V-34,edge);
  if(b>=15&&b<=22)light(b>=21?'11時54分':'11時06分',116,V*.16,26,'#fff7d8',155);
  if(b===34&&t<3)cCaption('地図の下で、膝に触れる毛');
  if(b>=39&&follow>0)rect(0,0,600,V,spot(186+270*follow,V*.53,84,'#ffffd978','#0000'))
 }
 function cBank(){
  if(!valid('cFar')){
   // Never substitute a view of a man halfway across for the far bank.
   cover('chart',1.72,.596,.53);
   cTraveler(456,V*.53,2.1,1,true);light('村 境',186,V*.53,29);return
  }
  // Reflect the text-free photograph. The one white post in the frame
  // sits at the start of the return gesture, never duplicate the sign.
  const z=1.52,x=186+411*z,y=.53*V-212*z;
  // Continue the treeline at the edges of a very tall opening.
  rect(0,0,600,H,'#121616');
  if(y>0)ctx.drawImage(preloads.cFar,0,0,504,66,0,0,600,y);
  ctx.drawImage(preloads.cFar,451,0,53,504,0,y,x-504*z+1,504*z);
  saveLayer(()=>{
   ctx.translate(x,y);ctx.scale(-z,z);ctx.drawImage(preloads.cFar,0,0,504,504)
  });
  light('村 境',186,.53*V,29,'#ebdfba',124)
 }
 function crossing(t,a){
  const [b,sec]=cBeat(a);
  if(b<15){
   if(b===8||b===9){
    cover('bank',1,.45,.45);
    if(valid('span')){
     const z=Math.min(5.7,V/176);
     // He is still standing on our side of the road, above the water.
     const road=V*.5+z*15,feet=V*.5+z*74;
     rect(0,road,600,H,'#191d22');
     if(valid('guest-shoes')){
      const im=preloads['guest-shoes'];
      ctx.drawImage(im,90,15,80,117,0,road,600,H-road);
      ctx.drawImage(im,0,452,502,48,0,Math.min(feet+17,V*.93),600,Math.max(80,H-feet));
      ctx.drawImage(im,0,286,502,51,0,road,600,Math.min(91,V*.15));
      const g=ctx.createLinearGradient(0,road,0,H);
      g.addColorStop(0,'#09121bc0');g.addColorStop(.29,'#14191b54');g.addColorStop(1,'#06070b99');
      rect(0,road,600,H,g)
     }
     ctx.fillStyle='#0c0d13a1';ctx.beginPath();ctx.ellipse(322,feet,33*z,6*z,0,0,tau);ctx.fill();
     saveLayer(()=>{
      ctx.translate(302,V*.5);ctx.scale(z/3,z/3);ctx.translate(-275,-254);
      ctx.beginPath();ctx.moveTo(188,319);
      for(const [x,y] of [[201,251],[190,259],[184,248],[196,228],[210,169],[250,113],[248,96],[279,72],[307,74],[328,31],[351,28],[376,49],[372,75],[352,106],[329,111],[337,136],[332,170],[367,172],[346,184],[375,213],[347,221],[323,214],[318,261],[327,337],[318,337],[315,420],[303,419],[308,453],[335,465],[334,479],[261,477],[259,468],[221,466],[222,411],[215,392],[222,365],[213,328]])ctx.lineTo(x,y);
      ctx.closePath();ctx.clip();ctx.drawImage(preloads.span,190,119,140,180,0,0,420,540)
     })
    }
   }else cover('eaves');vignette();return
  }
  if(b<=34){
   cPaper(b,t,a,sec);
   if(b===30){
    cIndexFinger(367,V*.565,223,.24);
    stroke([[367,V*.565+4],[372,V*.565+8],[380,V*.565+6]],'#743936',2.4);
    cCaption('指の腹に、爪の跡')
   }
   if(b>=31&&b<=33){
    const toBank=b===31?step(sec,.14,.76):1;
    alpha(toBank,()=>cBank());
    if(b===32){
     // A separate ground-level detail of the landing; no walk back onto the bridge.
     const y=V*.88,z=Math.min(1.44,V/450),land=step(sec,.06,.32);
     clip(0,y-83*z,600,102*z,()=>{
      const g=ctx.createLinearGradient(0,y-82*z,0,y+10*z);
      g.addColorStop(0,'#0f111400');g.addColorStop(1,'#27231ffa');rect(0,y-83*z,600,113*z,g);
      for(let j=0;j<37;j++){
       const x=(j*101)%601,r=3+j%5;
       const d=(j%2?1:-1)*(j%13)*land,up=Math.sin(Math.PI*land)*11;
       ctx.beginPath();ctx.ellipse(x+d,y+(j%17)-up*.6,r,r*.63,.24,0,tau);
       ctx.fillStyle=['#57524b','#352d23','#9f9180','#786d56'][j%4];ctx.fill()
      }
      if(valid('span'))ctx.drawImage(preloads.span,273,232,29,50,389,y-69*z-(1-land)*27,40*z,69*z)
     })
    }
   }
   if(b===34&&t>2)cross(valid('cKnee')?'cKnee':'stand',cReach(t,2),1.06,.46,.57)
  }else if(b<39||b===39&&phase==='read'){
   cover(valid('cKnee')?'cKnee':'stand',1.08,.53,.58);
   const drop=b===37?step(sec,.17,.76):1;
   if(b>=37){
    const y=V*.74,slide=b===37?step(sec,.9,.75):1;
    saveLayer(()=>{
     ctx.translate(0,12*step(sec,0,.72));
     if(valid('chart')){
      ctx.translate(0,5*Math.sin(a*1.68));
      ctx.beginPath();ctx.moveTo(126,y+21);ctx.lineTo(271,y-20);
      ctx.lineTo(370,y+4);ctx.lineTo(577,y-29);ctx.lineTo(621,V+140);
      ctx.lineTo(154,V+140);ctx.closePath();ctx.clip();
      ctx.drawImage(preloads.chart,105,218,280,189,126,y-32,505,311)
     }
     stroke([[150,y+12],[332,y+11],[472,y+39],[565,y+65]],'#4b3325',3);
     const x=334+138*slide,yy=y+11+slide*28;
     if(drop<1){ctx.beginPath();ctx.ellipse(335,V*.41+(y+11-V*.41)*drop,4,6,0,0,tau);ctx.fillStyle='#c1e3f5c6';ctx.fill()}
     if(drop>.92){
      stroke([[334,y+11],[x,yy]],'#2753719a',8);
      rect(0,0,600,V+128,spot(x,yy,18,'#ebf5f696','#3846599b','#101b2700'))
     }
    })
   }
   light('正午',88,V*.15,27);
  }else if(b<45){
   // The white post and the man are on the same side. Follow the
   // far bank, not the dog. No missing boards before the final reveal.
   const reach=cReach(t,3),tear=b>=42?(b===42?step(sec,0,.44):1):0;
   cBank();shade(.09);
   if(reach&&b<44)cIndexFinger(186+270*reach,V*(.55-.04*reach),203,.28);
   if(tear>0)saveLayer(()=>{
    ctx.beginPath();ctx.moveTo(172,V*.5);ctx.lineTo(120,V*.56);ctx.lineTo(158,V*.59);
    ctx.lineTo(99,V*.62);ctx.lineTo(158,V*.7);ctx.lineTo(26,V*.91);ctx.strokeStyle='#f0dfc7';
    ctx.lineWidth=3*tear;ctx.stroke()
   });
   if(b===44){
    const travel=step(sec,0,.57);
    ctx.fillStyle='#201914b8';ctx.fillRect(0,V*.79,600,V*.17);
    if(valid('span'))ctx.drawImage(preloads.span,274,232,30,51,265+34*travel,V*.83-16*travel,48,80);
    stroke([[48,V*.91],[270,V*.91],[339,V*.912],[530,V*.92]],'#b99765',3);
   }
   if(b===43){
    ctx.fillStyle='#fff5c7';ctx.beginPath();ctx.moveTo(443,V*.51);ctx.lineTo(474,V*.505);ctx.lineTo(467,V*.54);ctx.fill();
    ctx.strokeStyle='#5c5145';ctx.lineWidth=1;ctx.stroke()
   }
  }else{
   const fall=step(sec,0,.51);
   if(fall<1)cBank();
   cross('end13',fall,1.015,.67,.57,.64,.49);
   if(fall>.15&&a>0)spray(V*.76,a,.3+.55*Math.sin(fall*Math.PI));
   if(fall>.02&&valid('span'))for(let i=0;i<4;i++){
    const y=V*(.64+.22*fall+.032*Math.sin(a+2*i));
    saveLayer(()=>{
     ctx.translate(241+95*i-83*fall,y);ctx.rotate(-.12+i*fall*.43);
     ctx.drawImage(preloads.span,180,404,129,16,-52,-9,98,12)
    })
   }
  }
  vignette()
 }
 function cBento(b,sec){
  cover('flat',1.1,.57,.67);shade(.54);
  if(!valid('cEmpty'))return;
  const w=Math.min(600,1.38*V);
  const p={X:(600-w)/2,Y:.5*V-222/504*w,w,h:w};
  ctx.drawImage(preloads.cEmpty,p.X,p.Y,w,w);
  const moved=b===27?step(sec,.08,.83):b>27?1:0;
  const x=p.X+p.w*(132+280*moved)/504,y=p.Y+p.h*(272-47*moved)/504-Math.sin(moved*Math.PI)*35;
  const r=Math.min(31,p.w*.035);
  ctx.beginPath();ctx.ellipse(x+2,y+r*.45,r*1.08,r*.67,0,0,tau);ctx.fillStyle='#20100682';ctx.fill();
  const g=spot(x-r*.35,y-r*.45,r*1.3,'#ed9680','#bd4837','#832721','#481912');
  ctx.beginPath();ctx.ellipse(x,y,r,r*.9,.32,0,tau);ctx.fillStyle=g;ctx.fill();
  for(let j=0;j<5;j++)stroke([[x-r*.61+j*r*.21,y-r*.15],[x-r*.52+j*r*.21,y+r*.13],[x-r*.58+j*r*.21,y+r*.35]],'#4e180e6b',1.2);
  if(b===27&&sec<1.02){
   // Cover the resting chopsticks while they are held in the hand.
   ctx.drawImage(preloads.cEmpty,108,409,286,26,p.X+p.w*95/504,p.Y+p.h*378/504,p.w*.6,p.h*.11);
   stroke([[x-r*.74,y],[615,y-99]],'#bc9264',7);
   stroke([[x+r*.7,y-3],[617,y-128]],'#e4c593',7)
  }
 }
 function cReceiver(a,b){
  // The device is on the floor. Its screen remains dark except for the
  // fictional incoming call. No real permissions or phone APIs.
  if(!valid('flat'))return;
  const h=Math.min(V*.56,304);
  saveLayer(()=>{
   // Cut to a floor-level close-up. Only clean wood from below the
   // window is sampled. The black phone rests flat against the boards.
   ctx.drawImage(preloads.flat,242,331,101,171,0,0,600,H);
   shade(.25);
   ctx.translate(285,V*.505);ctx.transform(1,.06,-.29,.82,0,0);ctx.rotate(.12);ctx.scale(h/234,h/234);
   ctx.shadowColor='#000c';ctx.shadowBlur=18;ctx.shadowOffsetY=11;
   const tile=(x,y,w,h,r,c)=>{
    ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fillStyle=c;ctx.fill()
   };
   tile(-75,-150,150,309,23,'#101116');ctx.shadowColor='transparent';
   tile(-75,-150,150,303,21,'#968577');tile(-73,-149,146,300,21,'#08080a');
   const lum=b===16?.45+.25*Math.sin(a*8):.18;
   tile(-69,-145,138,287,19,spot(-26,-69,218,'rgba(156,186,203,'+lum+')','#111a20','#040507'));
   stroke([[-16,-136],[16,-136]],'#08080a',8);stroke([[-15,-136],[15,-136]],'#4d4844',2);
   if(b===16){light('母',0,-62,32);light('着信',0,-19,18,'#f1e7d2')}
   else if(b===5||b>=17){
    light('母',0,-87,24,'#e7e5dc');
    for(let i=0;i<17;i++){
     const quiet=b===21||b===22,amp=quiet?2:3+(1+Math.sin(6*a+i*.69))*14*Math.sin(i*Math.PI/16);
     rect(-50+i*6,-amp/2,2,amp,'#d6ddcbae')
    }
    stroke([[-23,91],[23,91]],'#823a36',21);stroke([[-13,90],[13,90]],'#f6dbcb',3)
   }
   else{stroke([[-29,96],[29,96]],'#a14b4088',21);stroke([[-22,93],[18,93]],'#cbd6cf88',2)}
  })
 }
 function phone(t,a){
  const [b,sec]=cBeat(a),delivered=oldAnswer(state)||'あの晩の声';
  if(b>=23&&b<=28){
   if(b===28&&valid('cEmpty')){
    cover('flat');shade(.5);
    for(let i=0;i<2;i++){
     const w=Math.min(284,V*.61),x=300+(i?1:-1)*(w/2+6);
     saveLayer(()=>{
      ctx.translate(x,.52*V);ctx.scale(w/600,w/600);ctx.translate(-300,-.5*V);
      clip(0,V*.5-229,600,458,()=>cBento(i?28:26,3))
     });
     light(i?'2枚目':'1枚目',x,V*.52-w*.41-20,23)
    }
   }else cBento(b,sec);
   vignette();return
  }
  if(b>=55){
   const on=b===55?step(sec,.34,.6):1;
   cover(valid('cDark')?'cDark':'flat',1.04,.52,.51);
   if(valid('cKey'))cross('cKey',on,1.04,.52,.51);
   shade(.07+.19*step(b,55,3)+.39*(1-on));vignette();return
  }
  cover(b>=49&&valid('cDark')?'cDark':'flat',1.075,.47,.56);shade(b>=43?.47:.22);vignette();
  if(b>=43){
   if(b===43||b===44)cCaption('冷蔵庫の低い音');
   if(b===46||b===47){
    const s=Math.min(34,V*.072);
    light('私が言った言葉',300,V*.21,s*.58,'#e7cbb0');
    light('これで？',300,V*.21+s*1.1,s);
    light('母に届いた声',300,V*.478,s*.58,'#e7cbb0');
    light(delivered,300,V*.478+s*1.1,s)
   }
   if(b===46||b===47)cCaption('雨だれが、また2つ');
   if(b===50)cCaption('鍵の鳴る音');
   if(b===50){const z=step(t,4);rect(0,0,600,V,spot(222,V*.58,76+88*z,'#d8b16c37','#0000'))}if(b>=52)shade(.23);
   return
  }
  // The two rows track what was said and what the caller heard. The
  // gesture line lives below the phrase, away from the reading area.
  const speaker=(x,y)=>{
   saveLayer(()=>{
    ctx.translate(x,y);ctx.rotate(-.42);
    stroke([[-18,-1],[-6,3],[9,3],[18,-2]],'#dbc7ac',6);
    stroke([[-18,-7],[-19,5]],'#f9e9c8',8);stroke([[17,-9],[21,4]],'#f9e9c8',8)
   })
  };
  if(b>=15&&b<33){
   cReceiver(a,b);if(b===16)cCaption('母からの着信');
   if(b===19||b===20)cCaption('母には、あの晩の声');
   return
  }
  const first=b<15,lower=b>=35;
  const handle=(y,p)=>{
   stroke([[132,V*y],[462,V*y]],'#e1dbc05e',3);
   const k=132+330*p;
   rect(0,0,600,V,spot(k,V*y,59,'#ffefb991','#ffb25c03','#0000'));
   speaker(462,V*y)
  };
  const say=(label,phrase,y)=>{
   const s=Math.min(34,V*.073),h=s*2.5;
   rect(44,V*y-h*.5,512,h,'#0b1015c9');
   light(label,300,V*y-s*.57,s*.57,'#e8cfaa',443);
   light(phrase,300,V*y+s*.38,s,'#fffff0',459)
  };
  if(b===5){cReceiver(a,b);return}
  const sent=first?cDone(t,0):lower?cDone(t,2):0;
  if(first){
   say('私が言った言葉','お母さん、私だよ',.196);
   if(b===6)handle(.34,cReach(t,0))
  }else if(!lower){
   const q=cReach(t,1);
   rect(0,0,600,V,spot(312,V*(.4+.27*q),84,'#ebdba993','#0000'));
   if(cDone(t,1))say('私が言った言葉','助けて',.196)
  }else{
   say('私が言った言葉','助けて',.196);
   if(b===35)handle(.65,cReach(t,2));
   else if(b===41)speaker(222,V*.58)
  }
  if(sent){
   say('母に届いた声',delivered,.446);
   if(b===8||b===37){
    for(let j=0;j<2;j++){
     // Visual onsets match .615 / 1.021 s in effects.js.
     const r=clamp((sec*.94-.615-j*.406)/.36);
     if(r>0){
      ctx.beginPath();ctx.ellipse(241+121*j,V*.628,6+28*Math.min(.92,r),4+15*r,0,0,tau);ctx.strokeStyle=r===1?'#e0f7ff8d':'#ecf6ff';ctx.lineWidth=2;ctx.stroke()
     }
    }
   }
   if(b!==41)cCaption((state.flags.awake?'衣擦れ':state.flags.asleep?'畳を打つ音':'あの晩の声')+'、雨だれが2つ')
  }
  if(b===41)shade(.65*cReach(t,3))
 }

 const renderers=[null,latch,photograph,mine,roster,promise,routes,noon,truck,tag,pipe,quilt,threshold,crossing,phone];
 function draw(n,t){
  if(!part||!ctx||!canvas.clientWidth||!canvas.clientHeight)return;
  const ratio=Math.min(2.25,window.devicePixelRatio||1,1080/canvas.clientWidth,1780/canvas.clientHeight);
  const W=Math.ceil(canvas.clientWidth*ratio),height=Math.ceil(canvas.clientHeight*ratio);
  if(canvas.width!==W||canvas.height!==height){canvas.width=W;canvas.height=height}
  H=600*height/W;V=H*studio.clientHeight/canvas.clientHeight;
  ctx.setTransform(W/600,0,0,W/600,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  rect(0,0,600,H,'#06090d');
  if(!valid(visionArt[n][0])){
   shade(.77)
  }
  sceneTime=reduced()?0:performance.now()/940;
  const stillArt=pose().art;
  if(stillArt&&typeof stillArt==='string'){
   if(valid(stillArt)){cover(stillArt,1,.5,.48,.5,.5);vignette()}
   else{
    shade(.35);
    light(preloads[stillArt]?.complete?'絵を読み込めませんでした':'雨の向こうに、目を凝らす',300,V*.49,23,'#e7e0cc');
   }
  }else{
   saveLayer(()=>renderers[n](t,sceneTime));
   if(!reduced())saveLayer(()=>ambient(n,t,sceneTime))
  }
  saveLayer(()=>guideMark(sceneTime))
 }
 function reduced(){return still||prefs.soft}
 // Ambient motion is confined to the active shot and pauses behind sheets.
 function idle(){
  clearTimeout(cycle);
  if(!part||live||drag||reduced()||document.hidden||sheet.open)return;
  if(pose().art&&phase==='read')return;
  cycle=setTimeout(()=>{
   if(!part||live||drag||reduced()||document.hidden||sheet.open)return;
   draw(part.next,stageTime());idle()
  },phase==='act'?60:84)
 }
 function close(){
  tapCancel?.();
  cEyeInput(false);
  // Returning to the title while an already committed move is playing
  // must match reloading the stored page, even if no new save is made.
  if(savedPtr()!==null){state.ptr=live.i+1;state.awaitGesture=false}
  if(part?.next===11&&typeof cEyeInput==='function')cEyeInput(false)
  cancelTick();stopTouch();clearTimeout(cycle);observer?.disconnect();
  anim=0;live=null;drag=null;part=null;token++;
  if(root){root.replaceChildren();root.className=''}
  inkLayer=null;
 }
 function pose(){return part.sequence[state.ptr]}
// Independent foreground particles and moving light. The underlying scene
 // stays registered to the finger, including during a slow drag.
 function ambient(n,t,a){
  // Other chapters render rain, spray and condensation in scene coordinates.
  // A screen-wide overlay would put drops inside the room or back on wiped glass.
  if(phase==='read'||!pose().verb)return;
  if(n===3&&t<4.65){
   const drift=Math.sin(a);
   rect(0,0,600,V,spot(240+drift*74,V*.4,235+38*drift,'#afddff1a','#0000'))
  }
 }
 function spray(y,a,p){
  for(let i=0;i<88;i++){
   const u=(i*.618+a*(.52+i%7*.04))%1;
   const x=(i*99.37+u*(i%3-1)*172+86)%740-58;
   const r=.6+(i%7)*.36;
   const v=y+(i%11)*7-4*u*(1-u)*(26+(i%19)*7)*p;
   alpha((1-u)*.65,()=>{
    ctx.beginPath();ctx.ellipse(x,v,r,r*(1.1+1.4*u),.36,0,tau);
    ctx.fillStyle='#dbecf3';ctx.fill()
   })
  }
 }
 function guideMark(a){
  if(!part||phase==='read'||phase==='play')return;
  const spec=goal();if(!spec)return;
  const marked=helped||drag||reduced()||performance.now()-anchored>1050;
  const point=s=>{
   const x=s.x*600,y=s.y*V,rx=(s.r||.066)*Math.min(600,V);
   const p=drag?movable()?clamp((latest-resting)/Math.max(.01,1-resting)):latest:reduced()?.47:(a*.65)%1;
   saveLayer(()=>{
    ctx.shadowColor='#001018';ctx.shadowBlur=5;
    if(s.type==='line'&&marked){
     let u=s.u*600,v=s.v*V;
     stroke([[x,y],[u,v]],'#110b07c2',6);stroke([[x,y],[u,v]],'#ffe7b9da',2.3);
     const q=Math.atan2(v-y,u-x);
     stroke([[u-17*Math.cos(q+.51),v-17*Math.sin(q+.51)],[u,v],[u-17*Math.cos(q-.51),v-17*Math.sin(q-.51)]],'#ffe8b8',3);
     ctx.fillStyle='#fff5d7';ctx.beginPath();ctx.arc(x+(u-x)*p,y+(v-y)*p,5,0,tau);ctx.fill()
    }
    if(s.type==='circle'){
     const turn=part.next===10?2.5:tau;
     if(part.next===4)ctx.setLineDash([6,7]);
     ctx.beginPath();if(part.next===4)ctx.arc(x,y,rx,0,tau);else ctx.arc(x,y,rx,-Math.PI/2,turn-Math.PI/2);
     ctx.strokeStyle='#120a07bb';ctx.lineWidth=5;ctx.stroke();
     ctx.strokeStyle='#f7deabe6';ctx.lineWidth=2.2;ctx.stroke();
     ctx.setLineDash([]);
     ctx.beginPath();ctx.arc(x+Math.sin(p*turn)*rx,y-Math.cos(p*turn)*rx,6,0,tau);ctx.fillStyle=cream;ctx.fill()
    }else{
     ctx.fillStyle='#201a1466';ctx.beginPath();ctx.arc(x,y,22,0,tau);ctx.fill();
     ctx.lineWidth=2.2;ctx.strokeStyle='#fff0c9';ctx.stroke();
     if(!drag)alpha(1-p,()=>{ctx.beginPath();ctx.arc(x,y,23+p*18,0,tau);ctx.stroke()});
     if(s.type==='hold'&&drag){
      ctx.beginPath();ctx.arc(x,y,25,-1.57,-1.57+tau*latest);ctx.strokeStyle='#ffcb7b';ctx.lineWidth=7;ctx.stroke()
     }
     ctx.beginPath();ctx.arc(x,y,4,0,tau);ctx.fillStyle='#fff9df';ctx.fill()
    }
   })
  };
  point(spec);
  if(routeChoice())point(handling.list[6][1]);
  if(lastTouch){
   const [x,y]=lastTouch;
   rect(0,0,600,V,spot(x*600,y*V,part.next===3?205:74,'#fff6c953','#fae7b517','#0000'))
  }
 }

 // Inert reading pages separate every gesture from the next one. Persist the
 // chapter position, route, pen stroke and number of physical taps, never a
 // live finger, frame time or running animation.
 let tapCancel=null;
 let phase='read',taps=0,touchTimer=0,pulse=0,latest=0,lastTouch=null;
 let anchored=null,helped=false,tracedPoints=[],lastTrace=[],resting=0;
 const stageIndex=()=>pose().step??state.ptr;
 const sheetKey=()=>pose().key||part.id+'-'+state.ptr;
 const routeChoice=()=>part.next===6&&stageIndex()===0&&!!pose().verb;
 const endPage=()=>state.ptr===part.pages.length-1;
 const seen=()=>record.includes(part.next);
 // A shoe and a person crossing the bridge can be left partway along a
 // path. No other unfinished action advances the drawing after pointer-up.
 const movable=()=>pose().verb&&!reduced()&&((part.next===12&&stageIndex()===0)||(part.next===13&&stageIndex()===1)||(part.next===7&&stageIndex()===2));
 const drawingInk=()=>part&&pose().verb&&((part.next===2&&stageIndex()===1)||(part.next===4&&!stageIndex()));
 const stageTime=()=>stageIndex()+(movable()||drawingInk() ? .68*resting:part.next===9&&stageIndex()===3&&pose().verb?taps*.25:0);
 function goal(){
  if(!part||!pose().verb)return null;
  const i=stageIndex(),plan=handling.plan(part.next,i,!!state.river);
  if(plan&&drawingInk()&&part.next===2&&resting&&lastTrace.length){
   const [x,y]=lastTrace.at(-1);return {...plan,x,y}
  }
  if(plan&&movable()&&resting){
   return {...plan,x:plan.x+(plan.u-plan.x)*resting,y:plan.y+(plan.v-plan.y)*resting}
  }
  if(!plan||!V)return plan;
  if(part.next===1&&!i){
   const scale=Math.max(1.54,H/646);
   const y=Math.max(H-scale*660,Math.min(0,V*.51-317*scale))+352*scale;
   const x=Math.max(.14,(300-110*scale)/600);
   return {...plan,x,y:y/V,u:Math.max(.026,x-.145),v:y/V}
  }
  if(part.next===4&&i<=1){
   const k=Math.min(488,V*.73);
   return {...plan,x:(305+.268*k)/600,y:.64+.236*k/V,r:Math.max(.061,Math.min(.092,k*.086/Math.min(600,V)))}
  }
  return plan
 }
 function fingerTrace(){
  const points=tracedPoints.length?tracedPoints:lastTrace;
  return points.map(([x,y])=>[x*600,y*V])
 }
 function recordPoint(x,y){
  if(!drag||!((part.next===2&&stageIndex()===1)||(part.next===4&&!stageIndex())))return;
  const prev=tracedPoints.at(-1);
  if(part.next===4&&prev){
   const now=performance.now(),dist=Math.hypot((x-prev[0])*600,(y-prev[1])*V);
   if(dist>4&&now-(drag.pencilTick||0)>125){foley.play(dist>20?'softPencil':'lead');drag.pencilTick=now}
  }
  if(prev&&Math.hypot((x-prev[0])*600,(y-prev[1])*V)<4)return;
  if(tracedPoints.length>=196)tracedPoints=tracedPoints.filter((_,i)=>i%2===0);
  tracedPoints.push([clamp(x),clamp(y)])
 }
 const allowed=()=>!tapCancel&&!!part&&phase==='act'&&!drag&&!live&&ready();
 function setMeter(p){root.style.setProperty('--progress',clamp(p)*100+'%')}
 function status(s){if($('modeLabel').textContent!==s)$('modeLabel').textContent=s}
 function hint(s){if($('aid').textContent!==s)$('aid').textContent=s}
 function stateView(next){
  phase=next;root.dataset.phase=phase;
  const read=next==='read',done=endPage(),busy=next==='play',spec=goal(),route=routeChoice();
  $('vAction').hidden=!read;
  $('vAction').textContent=done?'結末を読む':spec?'操作を始める':'次へ';
  $('vHold').hidden=read;$('vAlt').hidden=read||!route;
  $('vHold').disabled=$('vAlt').disabled=busy;
  $('vSkip').hidden=done||prefs.soft;
  $('vSkip').textContent=still?'動きを戻す':'動きだけ省く';
  $('vEnd').hidden=done||!seen();
  $('vHold').textContent=route?'坂道をたどる':spec?.label||'';
  for(const id of ['vHold','vAlt'])$(id).setAttribute('aria-label',$(id).textContent+'。タップして操作する');
  const tip=({tap:'光の位置をタップ',hold:'光を長押ししてから離す',circle:part.next===10?'光の弧を時計回りにたどる':'空欄に丸を描く',line:'絵の上をなぞる'})[spec?.type];
  $('aid').hidden=read;
  hint(busy?'演出中':read?'':prefs.tapMode?'光の場所か下のボタンをタップ':route?'地図をなぞるか、道を選ぶ':tip+'か、下をタップ');
  studio.setAttribute('aria-label',read?'読み終えたら下のボタンで進みます':route?'坂道か、川沿いを選ぶ':spec?.label||'');
  studio.tabIndex=read?-1:0;
  const completed=read&&part.sequence[state.ptr-1]?.verb;
  $('operation').hidden=read&&!completed;
  status(read?'✓　完了':busy?'演出中':next==='touch'?'操作中':taps?'あと'+(spec.count-taps)+'回':'操作');
  if(next==='act')setMeter(movable() ? .74*resting:taps/(spec?.count||1));
  if(read)setMeter(1);
  root.classList.toggle('last',done);
  root.classList.toggle('busy',busy)
 }
 function rainLevel(){
  if(!part||!state||!pose())return 0;
  const s=stageIndex(),n=part.next;
  if(n===1)return s>=2?.012:.061;
  if(n===2)return s<1?.027:0;
  if(n===4)return s===3?.14:.04;
  if(n===5)return s===3?.13:s===0?.051:.019;
  if(n===6)return s===2?.026:s===4?.15:.095;
  if(n===7)return s>=2?.016:.104;
  if(n===9)return s<2?.044:.078;
  if(n===11)return s===4?.006:.032;
  if(n===12)return s>=2?.012:.082;
  if(n===13)return s<3?.066:.094;
  return 0
 }
 // Keep a paired sound from being cut in half by the next ordinary press.
 function listenFor(){
  if(!prefs.sound||typeof context==='undefined'||!context)return 0;
  return ({answer:1280,scratch:873,pipeTwice:990,bubbleThree:815,cough:610,collapse:1040})[pose().cue]||0
 }
 function pageSound(){
  if(typeof shower!=='undefined'&&shower&&context&&prefs.sound&&!document.hidden)shower.gain.setTargetAtTime(rainLevel(),context.currentTime,.12);
  const cue=typeof storyCue==='function'?storyCue(part,state.ptr,state):pose().cue;
  const actionBefore=part.sequence[state.ptr-1];
  if(cue&&(!actionBefore?.verb||actionBefore.sound!==cue))foley.play(cue)
 }
 function show(enter=false){
  if(enter&&typeof plates14!=='undefined'){
   const names=pose().art?[pose().art]:visionArt[part.next];
   const tokenHere=token,pageHere=state.ptr;
   plates14.check(names,()=>{if(token===tokenHere&&part&&state.ptr===pageHere&&!live&&!drag){draw(part.next,stageTime());idle()}},'絵の一部を読み込めませんでした。下の文と操作ボタンでも進めます。')
  }
  const x=unpack(part.pages[state.ptr]);
  $('voice').textContent=part.next===11&&part.framesC?.[state.ptr]===19?'布団の中の私（心の中）':x.who;
  $('caption').dataset.voice=$('voice').dataset.voice=x.dog?'dog':x.who==='私'?'self':'other';
  root.dataset.step=String(stageIndex());root.dataset.page=String(state.ptr);
  // unpack only decorates trusted narrative text with ruby. Do not render any
  // other markup when a speech line is reconstructed from an older save.
  $('speech').textContent=x.words.replace(/<rt>(.*?)<\/rt>/g,'（$1）').replace(/<[^>]*>/g,'');
  $('speech').scrollTop=0;
  stateView(pose().verb&&state.awaitGesture?'act':'read');
  if(enter){
   helped=false;anchored=performance.now();
   const cue=typeof storyCue==='function'?storyCue(part,state.ptr,state):pose().cue;
   const soundText=foley.caption(cue);
   $('vCue').textContent=x.words.includes(soundText)?'':soundText;
   $('vCue').hidden=!$('vCue').textContent;
   $('caption').scrollTop=0;
   pageSound()
  }
  draw(part.next,stageTime());idle()
 }
 function enterPage(i,afterAction=false){
  const before=state.ptr;
  if(!part||i<0||i>=part.pages.length)return;
  readingGuard.clear();clearBeats();if(!afterAction)foley.stop(part.next===14&&pose().cue==='fridge'?'fridge':undefined);
  state.ptr=i;state.awaitGesture=false;
  delete state.visionTaps;delete state.visionPart;resting=0;taps=0;latest=0;tracedPoints=[];
  show(true);save();
  protectReading($('vAction'),Math.max(listenFor(),afterAction?Math.min(1600,790+$('speech').textContent.length*14):before===0?600:440))
 }
 function finish(i){
  live=null;drag=null;enterPage(i+1,true)
 }
 function nextPage(){
  if(!part||phase!=='read'||live||drag||tapCancel||!ready()||readingGuard.blocked())return;
  if(endPage()){ending(part.next);return}
  if(!pose().verb){enterPage(state.ptr+1);return}
  readingGuard.clear();state.awaitGesture=true;
  helped=false;anchored=performance.now();
  show();save();protectReading($('vHold'),360)
 }
 function cancelTick(){cancelAnimationFrame(anim);clearTimeout(watchdog)}
 function queueTick(){
  cancelTick();
  const job=live;
  let consumed=false;
  const run=()=>{
   if(consumed||!live||live!==job)return;
   consumed=true;cancelTick();tick(performance.now())
  };
  anim=requestAnimationFrame(run);watchdog=setTimeout(run,sheet.open?180:65)
 }
 function tick(now){
  if(!live||!part)return;
  if(document.hidden||sheet.open){
   if(!live.paused)live.paused=now;
   if(!document.hidden)queueTick();return
  }
  if(live.paused){live.start+=now-live.paused;live.paused=0}
  const {i,index,from,duration,start}=live;
  const p=clamp((now-start)/duration);
  setMeter(.74+.26*p);
  if(p>=1){finish(i);return}
  if(!reduced())draw(part.next,index+from+(1-from)*p);
  queueTick()
 }
 function perform(from=0){
  if(!part||live||!pose().verb||!['act','touch'].includes(phase))return;
  const {sound,ms=820}=pose();
  const index=stageIndex();
  if(tracedPoints.length>1){
   lastTrace=tracedPoints;state.visionInk={id:part.id,points:tracedPoints};
  }
  stopTouch();stateView('play');setMeter(.74);
  const duration=reduced()?270:Math.max(490,ms*(1-from*.35));
  delete state.visionPart;
  live={owner:state,i:state.ptr,index,from:reduced()?0:from,duration,start:performance.now(),paused:0};
  clearBeats();
  if(!(part.next===2&&index===2||part.next===9&&index===3)){
   if(!(part.next===3&&index===1))foley.stop();
   foley.play(sound,Math.max(.3,duration/ms),duration)
  }
  // A reload in the committed animation must not require another successful
  // move. Defer only the on-screen text, never the stored operation.
  state.awaitGesture=false;delete state.visionTaps;save()
  queueTick()
 }
 function act(){
  if(!part||!ready()||drag||live)return;
  if(phase==='read'){nextPage();return}
  if(phase==='act'&&!routeChoice())assistAction(false)
 }
 function jump(){
  if(!ready()||!part||drag||live||!seen()||readingGuard.blocked())return;
  const n=part.next;
  modal('既読の結末へ','<p>この先の手順を省いて、前に読んだ結末を表示します。</p>'+btn('toEnd','結末を開く')+btn('stayHere','このまま読む'));
  bind('stayHere',()=>sheet.close());
  bind('toEnd',()=>{if(!part||part.next!==n||!seen())return;sheet.close();state.ptr=part.pages.length-1;state.awaitGesture=false;show();ending(n)})
 }
 function stopTouch(){
  if(drag?.hold)foley.holdWood?.(false);
  clearTimeout(touchTimer);cancelAnimationFrame(pulse);
  drag=null;lastTouch=null;tracedPoints=[]
 }
 function cancelTouch(message){
  tapCancel?.();
  if(!drag)return;
  stopTouch();latest=0;
  if(!part||live)return;
  if(routeChoice())delete state.river;
  helped=true;stateView('act');if(message)hint(message);
  draw(part.next,stageTime());idle()
 }
 function preview(p){
  setMeter(.74*p);latest=clamp(p);
  if(!reduced())draw(part.next,stageIndex()+.68*latest)
 }
 function holdProgress(){
  if(!drag||!part)return;
  if(document.hidden||sheet.open){cancelTouch();return}
  const progress=clamp((performance.now()-drag.start)/drag.hold);
  preview(progress);
  if(progress>=1){hint('指を離す');status('離す');return}
  const run=()=>{clearTimeout(touchTimer);cancelAnimationFrame(pulse);holdProgress()};
  pulse=requestAnimationFrame(run);touchTimer=setTimeout(run,65)
 }
 function tapped(spec){
  const n=part.next,i=stageIndex();
  taps++;
  if(n===2)foley.play(taps===1?'tapglass':'palm');
  if(n===3&&i===1)foley.play('rock');
  if(n===9)foley.play(['wetStep','gravel','floorStep'][taps-1]);
  if(taps>=spec.count){perform(n===9?.5:0);return}
  state.visionTaps={key:sheetKey(),count:taps};save();
  stopTouch();stateView('act');
  hint(n===9?'続けて、もう1歩':'同じ場所にもう1度触れる');
  draw(n,stageTime());idle()
 }
 function assistAction(river){
  if(!allowed())return;
  if(routeChoice())state.river=!!river;
  const plan=goal();
  if(drawingInk()&&resting){
   resting=0;lastTrace=[];delete state.visionInk;delete state.visionPart
  }
  if(plan.type==='tap')tapped(plan);
  else perform(movable() ? .68*resting:0)
 }
 function bindAssist(el,river){
  // The real button's up-event is the commit point, including when an
  // assistive technology sends a click without a prior pointer event.
  let press=null;
  el.onpointerdown=e=>{
   press={key:part&&sheetKey(),ok:e.isPrimary&&e.button===0&&allowed(),id:e.pointerId};
  };
  el.onpointercancel=()=>{press=null};
  el.onpointerup=e=>{
   if(!press||e.pointerId!==press.id)return;
   const r=el.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)press.ok=false
  };
  el.onclick=e=>{
   const down=press;press=null;
   if(e.detail>0&&(!down?.ok||!part||down.key!==sheetKey()))return;
   assistAction(river)
  }
 }
 function input(el){
  el.oncontextmenu=e=>e.preventDefault();
  el.onpointerdown=e=>{
   if(!allowed()||e.button!==0||!e.isPrimary)return;
   const r=studio.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   const left=goal(),right=routeChoice()?handling.list[6][1]:null;
   const attempts=[left,right].map(s=>s&&handling.begin(s,x,y,r.width,r.height));
   if(!attempts[0]&&drawingInk()&&part.next===2&&resting){
    attempts[0]=handling.begin(handling.list[2][1],x,y,r.width,r.height)
   }
   const closest=right&&Math.hypot(x-right.x*r.width,y-right.y*r.height)<Math.hypot(x-left.x*r.width,y-left.y*r.height);
   const attempt=closest?attempts[1]||attempts[0]:attempts[0]||attempts[1];
   if(!attempt){
    helped=true;
    hint(left.type==='circle'?'光の弧に指を置いて回す':'光るところから始める');
    draw(part.next,stageTime());return
   }
   if(prefs.tapMode){
    const point=attempt.spec;
    const id=e.pointerId;let moved=false;
    e.preventDefault();el.setPointerCapture?.(id);
    const up=v=>{
     if(v.pointerId!==id)return;
     end();
     if(!moved&&allowed()&&Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY)<26)assistAction(!!(right&&point===right))
    };
    const move=v=>{if(v.pointerId===id&&Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY)>25)moved=true};
    const end=()=>{for(const [type,fn] of links)el.removeEventListener(type,fn);tapCancel=null};
    const cancelOwn=v=>{if(v.pointerId===id)end()};
    const links=[['pointermove',move],['pointerup',up],['pointercancel',cancelOwn],['lostpointercapture',cancelOwn]];
    tapCancel=end;for(const [type,fn]of links)el.addEventListener(type,fn);return
   }
   if(right)state.river=attempt.spec===right;
   e.preventDefault();el.setPointerCapture?.(e.pointerId);
   const spec=attempt.spec;
   drag={...attempt,id:e.pointerId,start:performance.now(),hold:spec.type==='hold'?spec.ms:0};
   if(drawingInk()&&resting&&lastTrace.length){
    const [tx,ty]=lastTrace.at(-1);
    const dist=Math.hypot(x-tx*r.width,y-ty*r.height);
    if(dist<=Math.max(29,r.width*.09)){
     tracedPoints=lastTrace.slice();
     if(part.next===4)drag.sweep=Number(state.visionPart?.sweep)||0;
     else{
      const q=handling.list[2][1];drag.spec=q;
      drag.sx-=(q.u-q.x)*r.width*resting*.92;drag.sy-=(q.v-q.y)*r.height*resting*.92;
     }
    }
   }
   if(movable()&&resting){
    const original=handling.list[part.next][stageIndex()];
    drag.spec=original;
    drag.sx-=(original.u-original.x)*r.width*resting*.92;
    drag.sy-=(original.v-original.y)*r.height*resting*.92;
   }
   lastTouch=[x/r.width,y/r.height];latest=movable()?resting:0;
   recordPoint(...lastTouch);stateView('touch');
   hint(drag.hold?'光が満ちたら、指を離す':spec.type==='tap'?'指を離す':spec.label);
   if(drag.hold){if(part.next===1&&stageIndex()===2)foley.holdWood?.(true);holdProgress()}
  };
  function motion(e){
   if(!drag||drag.id!==e.pointerId)return;
   const r=studio.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   lastTouch=[x/r.width,y/r.height];
   if(drag.spec.type==='hold'||drag.spec.type==='tap'){
    if(Math.hypot(x-drag.sx,y-drag.sy)>(drag.hold?56:32))cancelTouch('もう1度、光に触れる');
    return
   }
   if(routeChoice()&&Math.abs(x-drag.sx)>12){
    state.river=x>drag.sx;
    drag.spec=handling.list[6][state.river?1:0]
   }
   recordPoint(...lastTouch);
   preview(handling.move(drag,x,y));
   if(latest>=.94)hint('指を離す')
  }
  el.onpointermove=motion;
  el.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   motion(e);if(!drag)return;
   if(drag.hold){
    if(performance.now()-drag.start>=drag.hold)perform(.68);
    else cancelTouch('光が満ちてから、指を離す');
    return
   }
   if(drag.spec.type==='tap'){tapped(drag.spec);return}
   if(latest>=.94){perform(.68*latest);return}
   if(drawingInk()&&latest>.04&&tracedPoints.length>1){
    resting=latest;lastTrace=tracedPoints.slice();
    state.visionInk={id:part.id,points:lastTrace};
    state.visionPart={key:sheetKey(),resting,sweep:drag.sweep};save();
    cancelTouch(part.next===4?'線の端から、丸の続きを描く':'ぬぐった先から、右へ続ける');return
   }
   if(movable()){
    resting=latest;state.visionPart={key:sheetKey(),resting};save();
    cancelTouch(resting>.03?'続きから、もう少し先へ':'光に触れて、線の先へ');return
   }
   cancelTouch(drag.spec.type==='circle'?'光の弧に沿ってもう少し回す':'線の先まで指を滑らせる')
  };
  el.onpointercancel=el.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelTouch()};
 }
 function open(node){
  root=$('vision');part=node;still=!!state.staticVision;root.hidden=false;
  anchored=performance.now();helped=false;
  resting=state.visionPart?.key===sheetKey()&&Number.isFinite(state.visionPart.resting)?Math.min(.939,clamp(state.visionPart.resting)):0;
  const prior=state.visionTaps;
  taps=prior?.key===sheetKey()&&pose().verb?Math.min((goal()?.count||1)-1,Math.max(0,Number(prior.count)||0)):0;
  lastTrace=state.visionInk?.id===node.id&&Array.isArray(state.visionInk.points)?state.visionInk.points.slice(0,196).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)):[];
  latest=0;
  root.innerHTML='<div id="studio" role="group"><canvas id="drawing"></canvas></div>'+
   '<div id="operation" role="status"><span id="modeLabel"></span><i></i></div>'+
   '<div id="caption"><div id="voice"></div><p id="speech" aria-live="polite"></p>'+
   '<div id="vCue" aria-live="polite" hidden></div><div id="aid"></div><div class="verbs">'+btn('vAction','','')+btn('vHold','','')+btn('vAlt','川沿いをたどる','')+'</div>'+
   '<div class="credits">'+btn('vHist',ico('log')+'読み返す','')+btn('vSkip','動きを省く','')+btn('vEnd','既読の結末へ','')+'</div></div>';
  studio=$('studio');canvas=$('drawing');ctx=canvas.getContext('2d');
  const current=token;
  warm(node.next);
  const refresh=()=>{if(current===token&&part&&!live&&!drag){draw(part.next,stageTime());idle()}};
  for(const name of visionArt[node.next]){
   const img=preloads[name];
   if(img&&!img.complete){img.addEventListener('load',refresh,{once:true});img.addEventListener('error',refresh,{once:true})}
  }
  if(typeof ResizeObserver==='function'){observer=new ResizeObserver(refresh);observer.observe(studio)}
  input(studio);bindAssist($('vHold'),false);bindAssist($('vAlt'),true);
  show(true);
  protectReading(phase==='read'?$('vAction'):$('vHold'),Math.max(650,listenFor()));
  bind('vAction',nextPage);bind('vHist',()=>{if(!drag&&!live)log()});bind('vEnd',jump);
  bind('vSkip',()=>{
   if(!ready()||!part||drag||live||endPage())return;
   still=!still;state.staticVision=still;save();show()
  })
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)cancelTouch();
  if(!live){idle();return}
  if(document.hidden){live.paused=performance.now();cancelTick()}
  else{cancelTick();queueTick()}
 });
 window.addEventListener('blur',()=>cancelTouch());
 window.addEventListener('resize',()=>cancelTouch());
 document.getElementById('sheet').addEventListener('focusin',()=>cancelTouch());
 document.getElementById('sheet').addEventListener('close',()=>{if(part&&!live)show()});
 function savedPtr(){return live&&state===live.owner&&state?.id===part?.id&&state.ptr===live.i?live.i+1:null}
 return {open,act,close,warm,rainLevel,savedPtr}
})();
