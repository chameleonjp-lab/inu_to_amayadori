'use strict';
// Scene-local foley. Each sound is noise passing through a changing acoustic
// filter. There are no uploads, samples, music tracks or external requests.
const foley=(()=>{
 const playing=new Set();
 let water=null,historyOnly=false,wood=null;
 // Plan a sound once, then fit *all* of its impacts to the actual, committed
 // gesture. A fast presentation must not replay the last impacts on a new page.
 let drawing=null,channel='';

 function air(freq,end,duration,level,at=0,pan=0,q=.85,rise=.01,type='bandpass',offset=null){
  if(drawing){drawing.push([freq,end,duration,level,at,pan,q,rise,type,offset]);return null}
  if(!context||context.state&&context.state!=='running'||!noise||!prefs.sound||document.hidden||(sheet.open&&!historyOnly))return null;
  const src=context.createBufferSource(),f=context.createBiquadFilter(),vol=context.createGain();
  const t=context.currentTime+at;
  src.buffer=noise;src.loop=true;
  f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(end,t+duration);
  vol.gain.value=0;vol.gain.setValueAtTime(.00001,t);vol.gain.linearRampToValueAtTime(level,t+rise);
  vol.gain.exponentialRampToValueAtTime(.00001,t+duration);
  src.connect(f);f.connect(vol);
  if(context.createStereoPanner){const pos=context.createStereoPanner();pos.pan.value=pan;vol.connect(pos);pos.connect(master)}
  else vol.connect(master);
  src.start(t,offset??Math.random()*2.4);src.stop(t+duration+.02);
  const voice={src,vol,channel};playing.add(voice);src.onended=()=>playing.delete(voice);
  return voice;
 }
 function silence(voice){
  if(!voice||!context||!playing.has(voice))return;
  const t=context.currentTime;
  const gain=voice.vol.gain;
  if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);
  else{const value=gain.value;gain.cancelScheduledValues(t);gain.setValueAtTime(value,t)}
  gain.setTargetAtTime(.00001,t,.014);
  try{voice.src.stop(t+.06)}catch{}
 }
 function stream(on){
  if(water){for(const v of water)silence(v);water=null}
  if(!on||!prefs.sound||!context)return;
  water=[air(1200,2800,4,.18,0,-.18,.72,.18),air(3600,1900,4,.09,0,-.17,.48,.24)];
  for(let i=0;i<30;i++)water.push(air(750+Math.random()*1300,2600,.11,.14,.07+i*.093+Math.random()*.055,-.22,4));
 }
 function holdWood(active){
  if(wood){for(const v of wood)silence(v);wood=null}
  if(!active)return;
  wood=[air(226,141,1.8,.13,0,-.22,2.3,.43),air(764,507,1.37,.077,.17,-.43,2.3,.34)];
 }
 function stop(keep){holdWood(false);stream(false);for(const v of playing)if(v.channel!==keep)silence(v)}
 function play(name,speed=1,actualMs=0){
  if(!context||context.state&&context.state!=='running'||!prefs.sound||document.hidden||(sheet.open&&!historyOnly))return;
  switch(name){case 'answer':name=state.flags.awake?'answerAwake':state.flags.asleep?'answerAsleep':'wire';break}
  if(name==='cutRadio')for(const v of playing)if(v.channel==='radio')silence(v);
  const parts=[];
  drawing=parts;
  try{plan(name)}finally{drawing=null}
  if(!parts.length)return;
  const tail=Math.max(...parts.map(row=>row[2]+row[4]));
  const ratio=Math.max(.03,Math.min(1,Number(speed)||1,actualMs>0?(actualMs*.001-.020)/tail:1));
  channel=name;
  try{
   for(const row of parts){
    row[2]*=ratio;row[4]*=ratio;row[7]=Math.min(row[2]*.68,row[7]*ratio);
    // Several close transients can now overlap. Retain their separation without
    // a jump in loudness, including for the "動きだけ省く" setting.
    row[3]*=Math.max(.62,Math.sqrt(ratio));
    air(...row)
   }
  }finally{channel=''}
 }
 function plan(name){
  if(!context||!prefs.sound||document.hidden||(sheet.open&&!historyOnly))return;
  if(!historyOnly&&typeof dipRain==='function')dipRain(name);
  switch(name){
   case 'pillowSeeds':
    for(let i=0;i<18;i++)air(1980+190*(i%4),620,.062,.041+i%3*.011,.023*i,-.45+.034*i,1.4,.007);
    air(485,194,.67,.108,0,-.33,.81,.08);break;
   case 'laughUnder':
    for(const t of [.06,.26,.43]){
     air(478,327,.156,.136-t*.1,t,.51,1.8,.029,'bandpass',1.3);
     air(1350,720,.129,.087-t*.075,t+.015,.51,1.7,.035,'bandpass',.46)
    }
    air(1140,870,.37,.062,.72,.45,.88,.116);break;
   case 'cupboardLift':
    air(670,292,.22,.123,0,.22,1.63);
    air(258,106,.164,.191,.21,.22,1.96);
    air(460,831,.24,.091,.49,.22,1.8);
    air(511,144,.34,.229,.78,.26,1.34);
    air(1550,930,.189,.13,.805,.29,1.5);break;
   case 'recedePaws':
    for(let j=0;j<5;j++){
     const t=.202*j+.036*(j%2);
     air(2467,1408,.088,.104-j*.015,t,-.16+.173*j,2,.005);
     air(710,384,.155,.097-j*.012,t,-.16+.173*j,1.42,.009)
    }break;
   case 'bootPair':
    for(const t of [.412,.638]){
     air(324,92,.254,.238,t,-.38,1.18,.014);
     air(1940,914,.189,.106,t+.014,-.38,1.27,.014)
    }break;
   case 'dampSocks':
    for(let j=0;j<5;j++){
     const t=.291*j;
     air(400,154,.19,.149-j*.016,t,(j%2?-.12:.12),1.23,.055);
     air(1265,2333,.142,.067-j*.006,t+.047,(j%2?-.12:.12),1.62,.03)
    }break;
   case 'bareAndTabi':
    for(let j=0;j<3;j++){
     const t=.19+.273*j;
     air(531,151,.189,.195-j*.018,t,-.37,1.38,.007);
     air(1980,920,.102,.11-j*.012,t+.031,-.37,.84,.008);
     air(359,173,.185,.11-j*.011,t+.741,.34,1.4,.046);
     air(2000,1270,.246,.073-j*.006,t+.752,.34,.74,.077);
    }break;
   case 'echoCough':
    for(const [pos,hz,gain]of [[.64,1630,.144],[-.41,398,.212]]){
     air(hz,hz*.53,.23,gain,.015,pos,1.18,.046,'bandpass',.123);
     air(hz*.81,hz*.49,.22,gain*.68,.04,pos,.82,.027,'bandpass',.794);
     air(hz*.72,hz*.62,.20,gain*.74,.319,pos,1.21,.042,'bandpass',1.287)
    }break;
   case 'keyBunch':
    for(let i=0;i<4;i++){
     const t=[0,.083,.14,.281][i];
     air(2965+i*236,2100,.138,.134,t,.21,6,.004);
     air(1580,1220,.14,.083,t+.018,.21,5,.006)
    }break;
   case 'pipeRain':
    air(427,264,1.93,.15,0,.22,1,.32);
    air(1736,1110,1.61,.066,.08,.23,.6,.13);
    air(540,284,.32,.078,.25,-.27,3,.048);
    for(const a of [.88,1.087,1.272]){air(2515,1345,.09,.065,a,-.12,3,.006);air(762,488,.18,.065,a+.013,.11,1.45,.01)}
    break;
   case 'pipeWindow':
    air(513,894,.47,.123,0,.41,3.4,.075);
    air(1778,1217,.28,.045,.159,.24,.69,.071);
    air(314,162,.33,.184,.51,-.16,1.42,.011);
    air(778,580,.19,.081,.535,-.16,2.7);break;
   case 'cupboard':
    air(418,203,.35,.11,.01,.34,1.76);
    air(2270,1560,.086,.16,.11,.37,3.83,.003);
    air(1030,897,.296,.13,.126,.35,7.2);break;
   case 'dishes':
    for(const t of [.032,.087,.163,.226,.36,.428,.59,.79]){
     air(2974-1230*t,1160,.14,.08,t,.32,2.14,.004);
     air(847+31*t,780,.24,.093,t+.019,.35,4.46);
    }
    air(1767,2120,.323,.044,.635,.31,2);break;
   case 'yelp':
    air(553,882,.25,.152,0,.18,3.26,.069);
    air(886,594,.29,.115,.19,.20,3.56,.076);
    air(2407,1123,.35,.049,.055,.20,.87,.041);break;
   case 'claw':
    air(2157,633,.438,.147,0,-.35,.76,.107);
    for(const t of [.12,.21,.25,.37])air(1290,473,.08,.088,t,-.24,1.73,.01);break;
   case 'railSnap':
    air(636,294,.39,.18,0,.36,2.38,.087);
    air(2431,1127,.12,.22,.501,.23,.61,.004);
    air(283,88,.69,.31,.523,.11,.88);
    for(const t of [.57,.611,.71,.86])air(2208,780,.099,.085,t,.23,.74,.004);break;
   case 'beltClick':air(2260,1312,.086,.19,.17,-.18,4.1,.003);air(831,481,.21,.166,.171,-.18,4.6,.005);break;
   case 'metalPaws':
    air(3160,2670,.288,.104,0,.47,1.6,.07);
    for(const a of [.321,.477]){air(2260,1580,.108,.183,a,.35,4.6,.004);air(847,712,.233,.133,a+.011,.36,6.2)}
    break;
   case 'sinkQuilt':
    air(490,131,.42,.184,0,-.42,.82,.16);
    air(1605,796,.596,.073,.057,-.41,1.29,.127);break;
   case 'twoRooms':
    // A nail against the near floor and a bowl on the far table distinguish
    // both locations even if played through one loudspeaker.
    air(2280,1225,.107,.123,0,-.71,2.22,.007);
    air(632,276,.156,.131,.014,-.71,1.25);
    air(1630,820,1.12,.149,.076,-.63,.73,.26);
    air(1475,1425,.29,.093,.305,.62,12,.006);
    air(640,1110,.802,.156,.394,.67,.81,.16);break;
   case 'pump':
    air(152,74,.68,.22,.06,.29,1.08,.051,'lowpass');
    for(let i=0;i<4;i++)air(380,181,.168,.086,.09+.103*i,.26,1.47,.038);break;
   case 'boil':
    air(1990,1150,.919,.109,0,.36,.75,.23);
    for(const t of [.05,.165,.27,.306,.41,.516,.739])air(425,720,.128,.079,t,.38,1.5,.02);break;
   case 'ceramic':
    for(const t of [.05,.49]){air(2220,1350,.31,.086,t,-.27,1.6,.073);air(342,167,.32,.096,t+.02,-.28,2,.11)}break;
   case 'lastGrain':
    air(727,1419,.196,.094,0,.29,.96,.047);air(1421,634,.158,.092,.161,.32,1.73,.033);break;
   case 'teaStop':
    air(1247,616,.147,.078,0,.21,1.57,.034);
    air(782,1334,.149,.135,.192,-.2,4.2,.005);
    air(487,268,.258,.113,.198,-.21,1.87,.016);break;
   case 'bucketWait':
    // One roof drip and one short hollow resonance. No ninth impact.
    for(let i=0;i<8;i++){
     const t=.518*i+[.014,0,.007][i%3];
     air(781,1310,.149,.096,t,.34,3.2,.012);
     air(247,149,.32,.142,t+.022,.35,4.16,.043)
    }
    break;
   case 'wiper':
    air(1631,535,.617,.124,.006,-.38,.89,.092);
    air(323,173,.156,.136,.589,.63,1.74);
    air(550,1310,.531,.098,.69,.37,.87,.117);
    air(297,165,.155,.114,1.19,-.43,1.6);break;
   case 'latch':air(1320,620,.09,.15);air(2350,890,.12,.19,.11);air(282,205,.18,.2,.117);break;
   case 'wood':air(460,200,.53,.25,0,.2,4,.05);air(1120,530,.61,.1,.12,.45,2,.11);break;
   case 'glass':air(5100,2200,.44,.065,0,.3);air(800,480,.29,.21,.15);break;
   case 'tapglass':air(1490,740,.142,.27);air(2140,970,.111,.11,.009,.12);break;
   case 'echoRock':air(640,230,.26,.4);air(2380,870,.12,.14);air(620,200,.39,.19,.55,.72);break;
   case 'digging':for(const [offset,pan] of [[.11,-.65],[.32,-.54],[.68,.28],[.91,.24]]){air(offset<.5?855:1380,420,.15,offset<.5?.11:.18,offset,pan,2);air(350,163,.22,.26,offset+.03,pan)}break;
   case 'rockfall':air(1300,350,.68,.16);air(200,60,1.15,.48,.18);break;
   case 'lead':case 'softPencil':air(4350,2260,.115,name==='lead'?.082:.038,0,.25,1.4,.016);break;
   case 'pencil':for(let j=0;j<3;j++)air(4780,2160,.34,.11,.18*j,.24,.9,.071);break;
   case 'seep':air(2150,698,.83,.15,.07,-.2,.67,.28);air(405,230,1.32,.21,.25,.1,.9,.25);break;
   case 'flood':air(65,264,1.8,.65,0,.25,.83,.54);air(940,210,1.14,.26,.26,-.2,.6,.32);air(3620,520,.55,.21,.9);break;
   case 'cutRadio':air(1850,870,.695,.11,0,-.5,.85,.52);air(3450,770,.097,.13,.596);break;
   case 'foot':for(let j=0;j<4;j++){air(254,78,.28,.32,.26*j,(j%2-.5)*.79);air(1450,599,.19,.11,.26*j+.02)}break;
   case 'paper':air(3390,900,.38,.167,0,.25,.6,.045);air(1550,610,.49,.1,.19,-.23);break;
   case 'collapse':air(1520,1300,.43,.17,0,.64,12);air(340,71,1.28,.53,.29,-.1,.91,.15);for(let i=0;i<5;i++)air(1800,430,.13,.24,.27+i*.097);break;
   case 'drop':air(870,1460,.17,.17,0,.11,4);air(490,710,.18,.16,.39,-.13,3);break;
   case 'pipeTwice':
    // One impact drives both the short scrape and the resonance of the tube.
    for(const t of [0,.355]){
     air(2600,2350,.28,.21,t,.34,6,.006,'bandpass',.34);
     air(740,680,.74,.16,t+.035,-.25,7,.015,'bandpass',.44)
    }
    break;
   case 'bubbleThree':
    for(const t of [0,.286,.64]){
     air(417,870,.134,.21,t,.09,4,.014,'bandpass',.87);
     air(1740,953,.092,.13,t+.018,.12,1,.023,'bandpass',.23)
    }
    break;
   case 'choke':air(280,517,.7,.24,0,.0,2,.09);air(1080,363,.83,.18,.22);air(260,680,.44,.147,.77);break;
   case 'flip':air(500,224,.134,.24);air(2350,1300,.22,.14,.24,.05);air(370,140,.17,.22,.44);break;
   case 'stamp':air(470,110,.24,.32,.14);air(1750,760,.26,.18,.14);air(240,89,.43,.36,1);break;
   case 'suction':air(1900,338,1.64,.36,0,.1,.79,.61);air(560,114,.85,.23,.48,-.36);break;
   case 'cloth':air(1890,1100,.68,.125,0,-.17,.8,.12);air(830,390,.81,.14,.21,.13,.9,.18);break;
   case 'visitors':air(800,310,.49,.22,0,.3);for(let j=0;j<8;j++){
    let t=.76+.161*j;air(290,112,.21,.28,t,Math.sin(j*5)*.7);air(1750,480,.17,.09,t+.046)
   }break;
   case 'crowd':air(345,87,1.49,.43,0,.45,.84,.27);air(1700,391,.71,.1,.49,-.45);break;
   // Rain drops and the movement after the answer use the same positions in
   // the noise buffer on the first night and on both sides of the later call.

   case 'answerAwake':
   case 'answerAsleep':{
    if(name==='answerAwake'){
     air(2150,920,.55,.135,0,-.28,.82,.062,'bandpass',.221);
     air(1030,470,.32,.083,.17,-.31,.56,.043,'bandpass',.59)
    }else{
     air(480,156,.24,.27,.087,.21,1.8,.01,'bandpass',1.125);
     air(2060,670,.188,.122,.09,.23,.8,.012,'bandpass',1.348)
    }
    for(const at of [.615,1.021]){
     air(972,1490,.179,.152,at,.16,4,.012,'bandpass',.726);
     air(561,440,.241,.123,at+.016,.175,2,.024,'bandpass',.49);
    }
    break
   }
   case 'fridge':
    air(530,115,.13,.15,.04,-.2,1.5);
    air(86,91,4.8,.19,.15,-.29,2.7,.68,'lowpass');
    air(305,272,4,.075,.16,-.3,2,.6);air(950,470,2,.044,.57,.56,.84,.28);break;
   case 'bucket':
    air(750,1220,.21,.19,0,.35,3.1,.018);
    air(245,126,1.05,.34,.024,.35,4.1,.062);
    air(1440,370,.24,.14,.34,.25,.85);break;
   case 'rattle':
    for(let i=0;i<3;i++){air(2290,1570,.18,.145-i*.025,i*.085,.05,7,.007);air(707,612,.26,.155-i*.032,i*.085,.08,8,.014)}break;
   case 'paw':
    for(let i=0;i<3;i++){air(2670,1520,.08,.11,.13*i+.037*(i%2),-.25+i*.2,2,.005);air(820,411,.145,.115,.13*i+.041*(i%2),-.24+i*.2,1.4)}break;
   case 'drain':air(415,213,.98,.19,0,-.2,1.6,.092);air(760,190,.62,.2,.31,.1,2.8,.071);break;
   case 'blow':air(960,710,.47,.127,0,-.25,1,.075);air(1420,1160,.34,.14,.55,-.27,1.55,.069);break;
   case 'drip':air(890,1540,.14,.15,0,.12,4);air(360,240,.23,.13,.013,.09,2);break;
   case 'handle':air(370,181,.19,.175);air(992,460,.32,.114,.08);break;
   case 'whisper':air(1230,2930,.65,.087,0,-.45,.8,.24);air(2200,860,.53,.081,.29,.42,.7,.19);break;
   case 'cough':air(540,318,.23,.29,.02,-.21,1.15,.046);air(1640,482,.22,.17,.05,-.18,.5,.027);air(410,311,.29,.21,.34,.22,1.2,.05);break;
   case 'swirl':air(348,1700,1.24,.19,.01,.1,.62,.56);air(686,140,1,.25,.15,-.06,2,.41);break;
   case 'scrape':air(970,416,.41,.17,0,-.22,1.6,.04);air(2290,885,.36,.084,.07,.12,1.4,.036);break;
   case 'palm':air(740,288,.13,.23);air(421,174,.19,.21,.008);break;
   case 'rock':air(450,235,.17,.27);air(2320,1230,.113,.111,.012);break;
   case 'wetStep':air(448,192,.26,.24);air(1770,418,.31,.13,.075);break;
   case 'gravel':air(352,157,.22,.23);for(let i=0;i<5;i++)air(2203+i*94,871,.074,.086,.032*i);break;
   case 'floorStep':air(315,112,.27,.26);air(1170,660,.12,.118,.015);break;
   case 'wire':air(3670,2900,.09,.12,.22,0,.85,.01,'bandpass',.18);air(1760,920,.66,.155,.32,-.12,1.6,.048,'bandpass',.55);break;
   case 'static':air(2160,1590,.82,.079,.08,-.25,.72,.07);break;
   case 'mute':break;
   case 'wipe':air(2600,580,.36,.11,0,-.1,.55,.072);break;
   case 'press':air(510,175,.21,.26);air(1800,340,.14,.07,.065);break;
   case 'wrap':air(5500,1800,.27,.085,0,.34);air(3650,870,.24,.13,.16,-.2);air(620,110,.31,.22,.3);break;
   case 'cup':air(3200,2200,.09,.17,0,-.12);air(1480,1450,.46,.24,.02,-.12,24);break;
   case 'spill':air(1000,540,.38,.38,0,.1,.55,.055);air(3800,1070,.49,.125,.14);break;
   case 'under':air(340,90,1.5,.47,0,-.28,1.4,.2,'lowpass');air(630,160,.96,.22,.22,.4,3,.15);break;
   case 'scratch':
    for(let i=0;i<2;i++)air(3700,600,.32,.164,i*.275,-.42+i*.06,2,.035,'bandpass',.342+i*.326);
    air(1340,652,.107,.147,.669,-.27,3,.005,'bandpass',.41);
    air(406,233,.18,.26,.672,-.25,2,.007,'bandpass',.43);break;
   case 'breath':air(560,1190,1.05,.12,0,-.72,.6,.38);air(1420,420,1.72,.17,.96,.72,.78,.45);break;
   case 'shutter':air(4550,420,.09,.36);air(2430,840,.15,.23,.094);air(420,140,.15,.3,.16);break;
   case 'switch':air(1860,305,.09,.28);air(280,100,.42,.23,.08);break;
   case 'radio':air(2920,1230,.71,.14,0,.55,.66,.032);air(1750,1580,1.97,.1,.14,.35,4,.17);air(4980,710,.24,.24,1.24,.12);break;
   case 'splinter':for(let i=0;i<8;i++)air(2000+Math.random()*1100,130,.17+Math.random()*.21,.18+Math.random()*.22,.095*i,Math.random()*1.5-.75,1.3);break;
   case 'earth':air(230,65,4.1,.86,0,-.15,1.1,.41,'lowpass');air(115,225,2.78,.55,.4,.34,1.3,.73,'lowpass');air(730,150,1.63,.16,.06,-.22,.7,.13);break;
   case 'thunder':air(1310,70,.45,.19);air(261,63,3.6,.74,.08,-.5,1.3,.16,'lowpass');air(144,72,2.7,.52,.31,.5,1.5,.38);break;
   case 'metal':air(2600,2350,.28,.31,0,.34,6);air(740,680,.74,.19,.035,-.25,7);break;
   case 'tick':air(1710,440,.087,.16,0,.15);air(890,450,.08,.105,.054,-.11);break;
   case 'rub':air(1260,280,.22,.08,0,.05,1,.045);break;
   case 'ringback':air(210,180,.32,.49,0,-.12,3,.015);air(235,170,.37,.52,.24,.27,3,.014);break;
  }
 }
 const captions={
  pillowSeeds:'枕の中で、ざらざらと鳴る',laughUnder:'台所で誰かが笑う',cupboardLift:'戸がつかえ、がたんと開く',recedePaws:'爪の音が遠のく',bootPair:'長靴が、どすっ、どすっ',dampSocks:'濡れた靴下が板を踏む',bareAndTabi:'ぺたぺた。続いて布のすれる音',echoCough:'外と、背中で同じ咳',keyBunch:'鍵が、ちゃりちゃりと鳴る',
  pipeRain:'管の奥に、雨と爪の音',pipeWindow:'管の中で、うちの窓が鳴った',cupboard:'戸棚の奥で金物が鳴る',dishes:'受話口で食器が崩れる',yelp:'くうん、と鼻が鳴る',claw:'濡れた木を爪がこする',
  railSnap:'木がきしむ。ばきっ。',beltClick:'かちり。',metalPaws:'金具を滑った爪が2度、跳ねる',
  sinkQuilt:'布団が沈む音が1度',twoRooms:'手前で爪が鳴り、奥で椀が揺れる',pump:'床の下の低い響き',boil:'やかんの湯が沸く',ceramic:'しゃり、しゃり。',lastGrain:'ぺろりと、ひと舐め',teaStop:'最後の1滴が、ぽとん',bucketWait:'雨だれが8つ。……',wiper:'ワイパーが、もう1度だけ動く',

  answerAwake:'衣擦れのあと、雨だれが2つ',answerAsleep:'畳が鳴る。そのあとに雨だれが2つ',
  scratch:'かり、かり。こつ。',metal:'金属の鳴る音',cough:'こほん、と小さな咳',paw:'爪が、かつかつと鳴る',
  bucket:'バケツの底で水が響く',rattle:'がらがら、と鳴る',blow:'湿った鼻息',whisper:'かすれた息',
  fridge:'冷蔵庫の低い音',drain:'足元で水が鳴る',wire:'ざり、と音が混じる',drip:'ぽたり',
  collapse:'木が裂ける',thunder:'遠くで雷が鳴る',shutter:'かしゃり',radio:'放送がかすれる',cutRadio:'放送が途切れる',
  pipeTwice:'管の響きが2度、遠くへ抜ける',bubbleThree:'ぽこ、ぽこ、ぽこ。',cup:'かちん、と食器が鳴る',pencil:'鉛筆の芯が紙をこする',static:'ざあっと雑音が入る',visitors:'いくつもの足音が重なる',
  glass:'きん、と硬い響き',earth:'足元の低い響き',ringback:'呼び出し音',rockfall:'石がぶつかり合う'
 };
 function caption(cue){
  if(cue==='answer')cue=state.flags.awake?'answerAwake':state.flags.asleep?'answerAsleep':'wire';
  return captions[cue]||''
 }
 function listen(name){
  if(!sheet.open||document.hidden||!prefs.sound||!context||context.state!=='running')return false;
  historyOnly=true;
  try{stop();play(name);return true}finally{historyOnly=false}
 }
 function detach(){
  // Closed graphs can keep old source nodes alive without ever firing ended.
  for(const voice of playing){
   voice.src.onended=null;
   try{voice.src.stop()}catch{}
   try{voice.src.disconnect()}catch{}
  }
  playing.clear();wood=water=drawing=null;channel=''
 }
 return {play,stream,holdWood,stop,caption,listen,detach};
})();

// Finger-wipe the condensation concealing the old place name. The same action
// can be completed with the reading control or keyboard.
let nameReveal=null;
function oldRoad(){
 const target=$('words');
 target.innerHTML='<div class="sign"><strong aria-hidden="true">杜有村</strong><canvas width="780" height="274"></canvas><span class="mist-name">とある村</span></div><div class="sign-hint">文字の上を指でぬぐう</div>';
 const frame=target.querySelector('.sign'),mist=frame.querySelector('canvas'),pen=mist.getContext('2d');
 const surface=pen.createLinearGradient(0,0,0,274);
 surface.addColorStop(0,'#596369');surface.addColorStop(.52,'#344149');surface.addColorStop(1,'#171e23');
 pen.fillStyle=surface;pen.fillRect(0,0,780,274);
 for(let i=0;i<8100;i++){
  pen.fillStyle='rgba(192,219,228,'+(Math.random()*.14)+')';pen.fillRect(Math.random()*780,Math.random()*274,1+Math.random()*2,1+Math.random()*4);
 }
 for(let i=0;i<115;i++){
  const x=Math.random()*780,y=Math.random()*274,r=1+Math.random()**3*6;
  pen.beginPath();pen.ellipse(x,y,r,r*1.4,0,0,Math.PI*2);pen.fillStyle='#08172262';pen.fill();
  pen.fillStyle='#c8eeff9b';pen.fillRect(x-r*.55,y+r*.48,r*.93,r*.36);
 }
 let owner=null,last=null,finished=false,clock=0;
 const spans=new Set();
 function done(){
  if(sheet.open)return;
  if(finished){if(ready()){nameReveal=null;advance()}return}
  finished=true;frame.classList.add('wiped');foley.play('wipe');
  $('next').textContent='次へ';
  lockUntil=performance.now()+420;
  state.wipedName=true;save();
  target.querySelector('.sign-hint').textContent='拭き取った';
  protectReading($('next'),980);
 }
 function rub(e){
  const r=frame.getBoundingClientRect(),x=Math.max(0,Math.min(780,(e.clientX-r.left)*780/r.width)),y=Math.max(0,Math.min(274,(e.clientY-r.top)*274/r.height));
  if(!last)last=[x,y];
  pen.globalCompositeOperation='destination-out';pen.lineWidth=175;pen.lineCap='round';pen.beginPath();pen.moveTo(...last);pen.lineTo(x+.1,y+.1);pen.stroke();
  if(Math.min(y,last[1])<245&&Math.max(y,last[1])>32){
   const a=Math.floor(Math.min(x,last[0])/65),b=Math.floor(Math.max(x,last[0])/65);for(let n=a;n<=b;n++)spans.add(n);
  }
  last=[x,y];frame.style.setProperty('--fade',Math.max(0,1-spans.size/6));
  if(performance.now()-clock>124){foley.play('rub');clock=performance.now()}
  if(spans.size>=9)done();
 }
 frame.onpointerdown=e=>{
  if(!ready()||!e.isPrimary||owner!==null||finished||sheet.open)return;
  e.preventDefault();owner=e.pointerId;frame.setPointerCapture(owner);rub(e);
 };
 frame.onpointermove=e=>{if(e.pointerId===owner&&!finished)rub(e)};
 frame.onpointerup=frame.onpointercancel=frame.onlostpointercapture=e=>{if(owner===e.pointerId){last=null;owner=null}};
 frame.onclick=e=>e.stopPropagation();
 nameReveal=done;$('next').textContent='代わりに拭く';
 if(state.wipedName)done();
}
function atmosphere(){
 shots.atmosphere()
}
