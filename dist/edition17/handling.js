'use strict';
// Text is advanced only through a control that was already armed on press.
// Quiet time is measured from the last rejected press, never from a hidden page.
const readingGuard=(()=>{
 let serial=0,owner=null,timeout=0,last=0,held=false;
 const presses=new Map();
 const isPage=e=>e.target.closest('#next,.choice,#inspect,#careNext,#careAssist,#vAction,#vHold,#vAlt,#vEnd,#vSkip');
 function clear(){
  ++serial;clearTimeout(timeout);owner?.classList.remove('settling');owner=null;last=0;held=false
 }
 function protect(el,ms){
  clear();owner=el;last=ms;
  const id=serial;
  held=true;owner.classList.add('settling');
  lockUntil=Math.max(lockUntil,performance.now()+ms);
  function settled(){
   if(serial!==id||!owner?.isConnected||document.hidden||sheet.open)return;
   const remaining=lockUntil-performance.now();
   if(remaining>0){timeout=setTimeout(settled,remaining+8);return}
   held=false;owner.classList.remove('settling')
  }
  requestAnimationFrame(()=>{
   if(id!==serial)return;
   if(ms>700)lockUntil=Math.max(lockUntil,performance.now()+ms);
   settled()
  })
 }
 function wait(e){
  if(!owner||!owner.isConnected||!isPage(e)||sheet.open)return false;
  if(!held&&performance.now()>=lockUntil)return false;
  lockUntil=Math.max(lockUntil,performance.now()+290);
  return true
 }
 document.addEventListener('pointerdown',e=>{
  if(!isPage(e))return;
  if(presses.size>18)presses.clear();
  presses.set(e.pointerId,{id:serial,target:isPage(e),ignore:!e.isPrimary||wait(e)})
 },true);
 document.addEventListener('pointercancel',e=>presses.delete(e.pointerId),true);
 document.addEventListener('click',e=>{
  if(!isPage(e))return;
  const numeric=e.pointerId!=null&&presses.has(e.pointerId);
  const key=numeric?e.pointerId:[...presses.keys()].reverse().find(i=>presses.get(i).target===isPage(e));
  const down=presses.get(key);presses.delete(key);
  if(wait(e)||(e.detail>0||numeric)&&down&&(down.ignore||down.id!==serial||down.target!==isPage(e))){
   e.preventDefault();e.stopImmediatePropagation()
  }
 },true);
 function rearm(){
  if(!document.hidden&&owner?.isConnected&&!sheet.open)protect(owner,Math.min(last,790))
 }
 document.addEventListener('visibilitychange',rearm);
 document.getElementById('sheet').addEventListener('close',rearm);
 window.addEventListener('pageshow',rearm);
 return {protect,clear,blocked:()=>held&&owner?.isConnected}
})();
const protectReading=(el,ms)=>readingGuard.protect(el,ms);

// Every gesture is defined in the picture's coordinate space (fractions of
// the usable width and height). Alternate taps use the same commit sequence.
const handling=(()=>{
 const line=(x,y,u,v,label)=>({type:'line',x,y,u,v,label});
 const hold=(x,y,label,ms=820)=>({type:'hold',x,y,label,ms});
 const tap=(x,y,label,count=1)=>({type:'tap',x,y,label,count});
 const circle=(x,y,r,label)=>({type:'circle',x,y,r,label});
 const list=[null,
 [line(.19,.615,.045,.615,'金具を左へずらす'),line(.48,.48,.22,.48,'戸を左へ引く'),hold(.5,.30,'隙間を押さえて呼ぶ'),line(.40,.28,.41,.52,'板を下へひっかく')],
 [line(.58,.61,.92,.61,'指でガラスの端を右へ引く'),line(.4,.42,.78,.39,'曇りを横にぬぐう'),tap(.52,.45,'ガラスを2回たたく',2),line(.53,.49,.83,.25,'光の端を指で追う')],
 [tap(.4,.65,'岩を1回たたく'),tap(.4,.65,'同じ石を2回たたく',2),line(.31,.65,.70,.35,'明かりを右上へ向ける'),line(.44,.51,.72,.32,'刃先へ光を寄せる'),hold(.53,.4,'光を手で覆う')],
 [circle(.69,.79,.09,'名簿の空欄に丸を描く'),hold(.69,.76,'印に指を当てる'),line(.53,.74,.53,.32,'名簿を持ち上げる')],
 [line(.52,.65,.52,.44,'昨夜の2人の言葉を重ねる'),line(.265,.442,.095,.442,'自分の言葉を左へ払う'),line(.57,.52,.85,.52,'窓を右に開ける')],
 [line(.39,.37,.20,.49,'左の坂道をたどる'),line(.57,.38,.73,.54,'川沿いの道をたどる'),hold(.31,.72,'排水溝に耳を寄せる'),line(.53,.65,.53,.28,'視線を上げる')],
 [hold(.58,.69,'写真を胸に押し当てる',1040),line(.52,.74,.52,.31,'指を橋に向けて上げる'),line(.53,.71,.7,.36,'写真を指で追う')],
 [line(.47,.19,.47,.38,'鏡を手前に倒す'),hold(.52,.32,'口元に手を当てる'),line(.5,.42,.5,.23,'鏡を上へ戻す')],
 [line(.50,.67,.50,.30,'紐をたぐり上げる'),line(.64,.53,.34,.53,'札を右端から左へめくる'),line(.5,.72,.5,.3,'車窓の先へ目を向ける'),tap(.47,.747,'足を踏み出す　3歩',3)],
 [circle(.50,.32,.165,'金具を時計回りに回す'),hold(.49,.47,'指の跡に触れる'),line(.47,.68,.47,.49,'穴へ顔を近づける')],
 [line(.52,.68,.52,.27,'白い花から布団をめくる'),hold(.74,.39,'喉を押さえて声を出す'),line(.46,.64,.68,.3,'台所へ視線を向ける'),hold(.59,.36,'耳を澄ます')],
 [line(.28,.59,.48,.59,'左の靴を内側へ寄せる'),line(.76,.45,.37,.45,'戸を押し戻す'),hold(.47,.41,'ガラスに耳を当てる'),hold(.47,.41,'そのまま声を聞く',1040)],
 [line(.48,.54,.76,.54,'地図の折り目を広げる'),line(.34,.52,.74,.52,'橋の先まで指を滑らせる'),line(.44,.70,.44,.32,'顔を上げる'),line(.31,.53,.76,.53,'白い看板から向こう岸をたどる')],
 [line(.22,.34,.77,.34,'声を右へ送る'),line(.52,.40,.52,.67,'次の言葉を引き出す'),line(.22,.65,.77,.65,'もう1度、右へ送る'),hold(.37,.58,'受話口に耳を寄せる'),hold(.37,.58,'耳を離さずに待つ',1100)]
 ];
 function plan(n,i,river){
  if(n===6&&i===1&&river)return list[6][0];
  return list[n][i]
 }
 function begin(spec,x,y,w,h){
  const dx=x-spec.x*w,dy=y-spec.y*h;
  const min=Math.min(w,h);
  const radius=(spec.r||0)*min;
  const distance=Math.hypot(dx,dy);
  const tolerance=Math.max(33,Math.min(58,min*.13));
  if(spec.type==='circle'?distance>radius+tolerance:distance>tolerance)return null;
  return {sx:x,sy:y,angle:Math.atan2(dy,dx),sweep:0,w,h,spec,progress:0}
 }
 function move(d,x,y){
  const {spec:s,w,h}=d;
  if(s.type==='circle'){
   const a=x-s.x*w,b=y-s.y*h,angle=Math.atan2(b,a),diff=angle-d.angle;
   const change=Math.atan2(Math.sin(diff),Math.cos(diff));
   const r=Math.hypot(a,b)/Math.min(w,h);
   if(r>=s.r*.35&&r<=s.r*2.35&&Math.abs(change)<1.58)d.sweep=s.r<.1?d.sweep+change:Math.max(0,d.sweep+change);
   d.angle=angle;
   d.progress=Math.min(1,(s.r<.1?Math.abs(d.sweep):Math.max(0,d.sweep))/(s.r<.1?4.86:2.5));
  }else if(s.type==='line'){
   const vx=w*(s.u-s.x),vy=h*(s.v-s.y),size=Math.hypot(vx,vy);
   const projected=((x-d.sx)*vx+(y-d.sy)*vy)/size;
   const miss=Math.abs((x-d.sx)*vy-(y-d.sy)*vx)/size;
   d.progress=Math.min(1,Math.max(0,(projected-Math.max(0,miss-37)*.7)/(size*.92)))
  }
  return d.progress
 }
 return {plan,begin,move,list}
})();
