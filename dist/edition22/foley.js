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
   // Keep the sound of a repeated event recognisable even in mono.
   // Offset and pan are constant for the motifs that the player has to remember.
   case 'lostLine':
    air(335,245,.152,.26,0,-.34,2,.02,'bandpass',.021);
    air(3860,1200,.042,.108,.149,-.32,.6,.002,'bandpass',.213);break;
   case 'incomingCall':
    for(const t of [0,.226]){air(1293,1784,.146,.166,t,-.57,13,.016);air(3280,2540,.127,.087,t,-.55,17,.014)}break;
   case 'inhale':
    air(575,1960,.297,.19,0,.13,.85,.115,'bandpass',.314);
    air(1423,2580,.174,.09,.109,.21,1.57,.086,'bandpass',.903);break;
   case 'shortExhale':
    air(550,267,.245,.25,0,.15,2,.075,'bandpass',1.2);break;
   case 'exhale':
    air(1437,633,1.36,.175,0,.13,.78,.33,'bandpass',1.284);
    air(803,182,1.2,.116,.075,.17,.58,.53,'bandpass',.323);break;
   case 'pairedSleep':
    for(const p of [-.72,.72]){air(530,1210,.63,.085,0,p,.7,.24,'bandpass',.805);air(1420,420,.88,.09,.595,p,.78,.27,'bandpass',.721)}break;
   case 'sniff':
   case 'farSniff':
    air(1810,963,.19,name==='sniff'?.194:.086,.026,name==='sniff'?-.57:.47,1.36,.075,'bandpass',1.362);
    air(843,1321,.29,name==='sniff'?.147:.068,.19,name==='sniff'?-.51:.44,.82,.08,'bandpass',.377);break;
   case 'sneeze':
    air(794,1190,.198,.117,0,.08,.81,.07);
    air(2390,1127,.23,.27,.226,-.03,.5,.015);
    air(682,215,.31,.273,.242,-.04,1.34,.043);break;
   case 'tapOpen':
    air(891,2183,.174,.275,0,.28,17,.029,'bandpass',.162);
    air(521,855,.078,.111,.009,.28,3,.015,'bandpass',.729);break;
   case 'tapClose':case 'floorClose':
    air(2500,1820,.122,.274,0,name==='floorClose'?-.26:.25,18,.012,'bandpass',.29);
    air(872,629,.094,.118,.021,name==='floorClose'?-.26:.25,5,.009,'bandpass',.719);break;
   case 'slipClose':case 'floorSlip':
    for(const [a,b,d,t,off] of [[2600,2010,.411,0,.29],[1390,2240,.181,.367,1.22],[2500,1820,.122,.57,.29]])
     air(a,b,d,.272,t,name==='floorSlip'?-.26:.25,17,.014,'bandpass',off);break;
   case 'gurgleTwo':
    for(const t of [0,.302]){
     air(417,870,.134,.21,t,.09,4,.014,'bandpass',.87);
     air(1740,953,.092,.13,t+.018,.12,1,.023,'bandpass',.23)
    }break;
   case 'singleBubble':
    air(417,870,.134,.23,0,.09,4,.014,'bandpass',.87);
    air(1740,953,.092,.13,.018,.12,1,.023,'bandpass',.23);break;
   case 'pipeFar':
    air(550,350,.154,.094,0,.58,2,.044,'bandpass',1.1);
    air(827,1154,.56,.081,.31,.61,1.2,.15,'bandpass',.11);
    air(2550,1400,.53,.021,.36,.62,.7,.076,'bandpass',.72);break;
   case 'quiltEcho':
    air(662,1089,.459,.143,0,.27,.93,.12,'bandpass',.619);
    air(1720,2300,.22,.103,.42,.31,2,.037,'bandpass',1.512);break;
   case 'quiltCut':
    air(1720,1910,.114,.084,0,.31,2,.037,'bandpass',1.512);break;
   case 'drizzleGlass':
    for(const [j,t] of [0,.063,.105,.284,.364,.393,.644,.757].entries()){
     air(1435,641,.127,.081+j%3*.031,t,-.49+j*.074,1.42,.008);
     air(429,268,.125,.154,t+.018,-.45+j*.074,3,.012)
    }break;
   case 'bucketRun':
    for(const t of [0,.074,.242,.527,.594,.653,.942]){
     air(945,1060,.084,.138,t,.32,3.4,.013);
     air(264,114,.326,.189,t+.018,.35,4.6,.024)
    }break;
   case 'telephoneDrop':
    for(const [t,l] of [[0,.38],[.324,.29]]){
     air(1160,416,.077,l*.69,t,.21,1.7,.004);
     air(340,114,.218,l,t+.011,.16,1.23,.005)
    }break;
   case 'receiverBreath':case 'grateBreath':case 'jarBreath':{
    // One wheeze heard over the phone, below the grate, then inside the jar.
    // Keep the pitch contour and noise phase. Only the surroundings change.
    const phone=name==='receiverBreath',jar=name==='jarBreath';
    const pan=phone?-.18:jar?.12:.28;
    for(const t of phone?[0,.614]:[0]){
     const power=t?.64:1;
     air(985,1620,.452,.146*power,t,pan,.93,.109,'bandpass',.526);
     air(1176,1398,.285,.213*power,t+.067,pan,12,.077,'bandpass',.258);
     air(1450,755,.281,.092*power,t+.215,pan,3,.042,'bandpass',.448);
     if(jar)air(402,271,.621,.235,t+.066,pan,3.4,.133,'bandpass',.912);
     else if(!phone)air(673,313,.465,.153,t+.139,pan,1.35,.074,'bandpass',.583);
    }break;
   }
   case 'clothPop':
    air(364,146,.231,.393,0,.14,2.05,.011);
    air(1450,447,.266,.186,.025,.12,.89,.012);
    air(2390,870,.217,.092,.051,.17,.51,.042);break;
   case 'approach':
    for(const [t,g] of [[0,.137],[.321,.207],[.613,.317]]){
     air(334,146,.252,g,t,-.36+.37*t,1.45,.014);
     air(1240,470,.165,g*.36,t+.031,-.36+.37*t,.92,.008)
    }break;
   case 'pawSignal':case 'pawTwo':case 'pawLast':
    for(const t of name==='pawSignal'?[0,.183,.847]:name==='pawTwo'?[0,.183]:[0]){
     const far=name==='pawLast';
     air(2880,1710,.084,far?.068:.16,t,far?.65:-.29,3,.005,'bandpass',1.28);
     air(920,460,.159,far?.091:.139,t+.012,far?.6:-.27,2,.004,'bandpass',.816)
    }break;
   case 'rightCough':
    air(589,318,.208,.249,.02,.88,1.15,.037,'bandpass',.17);
    air(1768,428,.242,.184,.035,.84,.66,.022,'bandpass',.913);break;
   case 'overlapAir':
    air(511,329,.97,.153,0,-.38,1,.112);
    air(1430,2460,.643,.115,.264,.48,.8,.14);break;
   case 'coughBreath':
    air(589,318,.208,.218,.02,-.36,1.15,.037,'bandpass',.17);
    air(1768,428,.242,.162,.035,-.33,.66,.022,'bandpass',.913);
    air(1290,2150,.85,.131,0,.44,1,.32);break;
   case 'dialStop':
    air(431,421,.204,.168,0,-.36,10,.013);
    air(2530,1720,.046,.096,.176,-.35,1.3,.004);break;
   case 'timeAlert': // a watch's dry electronic warning, no tune
    for(const t of [0,.15,.30])air(3660,3652,.084,.179,t,.54,27,.004,'bandpass',.115);break;
   case 'publicCut':
    air(2481,988,.238,.127,0,-.58,1.3,.024);
    air(934,920,.211,.21,.115,-.54,21,.011);
    air(2334,1520,.067,.088,.292,-.52,.7,.005);break;
   case 'engineOff':
    air(169,65,.65,.31,0,.09,2.11,.042,'lowpass');
    for(const t of [0,.068,.161,.291,.483])air(365,176,.157,.107,t,.1,1,.034);
    air(834,493,.106,.097,.58,-.19,1,.01);break;
   case 'cupShake':
    for(const t of [0,.103,.441,.544]){air(2292,1961,.12,.137,t,.13,15,.003);air(990,737,.104,.107,t+.009,.12,3,.006)}break;
   case 'wash':
    air(1680,1410,.475,.151,0,-.25,.8,.09);
    for(const t of [.046,.122,.177,.278])air(850,1827,.129,.085,t,-.24,2,.016);break;
   case 'edgeSteps':
    for(const t of [0,.296])air(421,142,.26,.319,t,.27,1.61,.01,'bandpass',1.01);break;
   case 'heelTap':
    air(432,164,.223,.298,0,.23,1.69,.012);air(1276,584,.126,.139,.014,.21,1.84,.009);break;
   case 'farDoor':
    air(1170,250,.24,.28,0,-.47,1.3);air(310,85,.46,.65,.105,.16,2,.004);air(2400,1430,.135,.133,.14,.15,2,.004);break;
   case 'dragPillow':
    air(1620,574,.89,.125,0,-.23,.69,.129,'bandpass',.331);
    for(let j=0;j<13;j++)air(2483,1214,.091,.056,.041*j,-.26,1.57,.008,'bandpass',.328+j*.1);
    break;
   case 'slurp':
    air(408,1571,.323,.157,0,-.24,2.3,.093,'bandpass',.923);
    air(1970,1553,.125,.084,.213,-.24,1.38,.024,'bandpass',.31);break;
   case 'dialTone':
    air(431,421,1.36,.212,0,-.36,10,.013);break;
   case 'callerCough':
    air(516,353,.183,.195,.039,-.2,1.19,.045,'bandpass',.168);
    air(1462,510,.194,.154,.049,-.2,.62,.022,'bandpass',.399);break;
   case 'cane':
    for(const [i,t] of [0,.312,.566,.884].entries()){
     air(965,430,.136,.112+i*.033,t,.62-i*.16,3,.007);air(2514,1530,.081,.074,t+.007,.61-i*.16,6,.004)
    }break;
   case 'rubber':
    air(898,622,.246,.124,0,.22,12,.018);air(341,145,.134,.134,.118,.22,2,.007);break;
   case 'sole':
    for(const t of [0,.394,.788]){
     air(445,142,.194,.224,t,-.39,1.81,.008);
     air(886,327,.179,.194,t+.107,.31,2.3,.005)
    }break;
   case 'keyThree':
    for(const t of [0,.31,.62]){air(2700,490,.079,.18,t,-.14,1.4,.002);air(670,470,.093,.119,t+.082,-.14,3,.004)}
    break;
   case 'tiltIn':
    air(271,145,.245,.18,0,.02,3,.016);
    air(1650,571,.294,.124,.085,.11,.73,.027);break;
   case 'clink':air(3120,2220,.21,.21,0,.24,16,.002);air(1092,857,.1,.14,.014,.21,4,.005);break;
   case 'twoDoors':
    for(const t of [0,.36]){air(1170,250,.24,.28,t,-.47,1.3);air(310,85,.46,.65,t+.105,.16,2,.004);air(2400,1430,.135,.133,t+.14,.15,2,.004)}break;
   case 'breathPipe':
    air(550,350,.154,.23,0,.58,2,.044,'bandpass',1.1);
    air(827,1154,.56,.22,.31,.61,1.2,.15,'bandpass',.11);
    air(2550,1400,.53,.058,.36,.62,.7,.076,'bandpass',.72);break;
   case 'insideDoor':
    // The same movement now felt through the wood under her hand.
    for(const t of [0,.275])air(2500,870,.225,.24,t,-.31,2.4,.025,'bandpass',.342+t/.275*.326);
    air(693,280,.166,.49,.669,-.27,2.3,.005,'bandpass',.41);
    air(326,132,.212,.26,.672,-.26,1.4,.009,'bandpass',.43);break;
   case 'dripPair':for(const t of [0,.39])air(690,2300,.119,.32,t,.53,12,.004,'bandpass',1.3);break;
   case 'dropsBack':air(1350,550,.27,.18,0,.4,1,.018);air(660,2860,.2,.32,.23,.3,10);break;
   case 'snapKey':air(2700,490,.079,.18,0,-.14,1.4,.002);air(670,470,.093,.119,.082,-.14,3,.004);break;
   case 'squeak':air(860,2370,.172,.28,0,.27,19,.025);air(2400,1860,.11,.21,.25,.24,18,.011);break;
   case 'glassNail':air(3350,2100,.084,.34,0,.09,8,.002);air(885,558,.124,.12,0,.09,5,.002);break;
   case 'underwater':
    for(let i=0;i<5;i++)air(160+i*40,97,.86,.19,i*.12,.24*Math.cos(i),3,.104);break;
   case 'tiptoe':for(let i=0;i<4;i++)air(405,108,.272,.37-i*.076,i*.32,-.34+i*.24,1.5,.01);break;
   case 'tail':air(148,920,.26,.15,0,-.46,1,.06);air(520,98,.202,.55,.16,-.35,2,.002);break;
   case 'stomach':air(176,96,.74,.54,0,.04,3.22,.127);air(241,131,.59,.29,.31,.01,5,.098);break;
   case 'buzz':for(const t of [0,.28])air(167,138,.177,.43,t,.12,7,.026);break;
   case 'insects':for(let i=0;i<4;i++)air(7200,5060,.147,.048,.18*i,-.45,4,.047);break;
   case 'line':
    air(2510,1090,.65,.148,0,-.55,1,.035,'bandpass',.09);air(270,166,.84,.27,.05,-.49,2,.162);break;
   case 'signal':for(const t of [0,.243,.894])air(550,267,.245,.25,t,.15,2,.075,'bandpass',1.2);break;
   case 'singleMetal':air(2150,2080,.28,.218,0,.6,18,.004);air(581,277,.21,.31,0,.6,3.6,.003);break;
   case 'street':
    for(let i=0;i<6;i++)air(370,88,.41,.28,i*.2,-.52+i*.15,1.4,.08);break;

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
   case 'cough':air(540,318,.23,.29,.02,-.21,1.15,.046,'bandpass',.47);air(1640,482,.22,.17,.05,-.18,.5,.027,'bandpass',.929);air(410,311,.29,.21,.34,.22,1.2,.05,'bandpass',.132);break;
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
 function listen(name,continuation=false){
  if(!sheet.open||document.hidden||!prefs.sound||!context||context.state!=='running')return false;
  historyOnly=true;
  try{if(!continuation)stop();play(name);return true}finally{historyOnly=false}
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

