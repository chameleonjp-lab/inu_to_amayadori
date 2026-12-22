'use strict';
// A cut starts on the numbered line and lasts until the next one.
// A leading + is an illustration from the new set. ! is the dog at the threshold.
const cuts={
 start:'1+sesame 2+noodles 4+sesame 8bed-phone 10+valley 12+tin 13+bath 14+wheel 15+tin 16+valley 17+sesame 19mDoor',
 outside:'1+veranda 7+stone 11+veranda',orient:'1pane',
 turn:'1+veranda 2! 4latch 6ears-glass 9+chain 11!',
 door:'1mDoor 2current 3+handset 9+chain 10! 19+chain 22+groove 25! 29+groove',
 lock:'1latch 4+slit', wet:'1+chain 3wet-paw 6! 9+towelback', towel:'1+towelback',
 dry:'1+towelback 3+pot 4!',wait:'1rPaws 5!',peg:'1+pot 6!',tag:'1tagwood 2+bath 5tagwood 9+pot 11!',
 tie:'1tagwood 4wet-paw 6end9',food:'1! 3+slippers 4+sesame 5+stained 6! 9+empty 10!',rice:'1+pinches 5! 8+pinches',
 ate:'1! 4+pinches 6! 9+stained',alone:'1+riceFull 4! 6+stained 8+riceLeft 10!',
 machine:'1+chrome 3! 4+chrome',wellCheck:'1+chrome 3finger 8+chrome 10finger',
 well:'1+chrome 4bLight',flight:'1+chrome 2ears-glass 6! 8+handset 9+sesame 10+valley',
 computer:'1+laptop 3chart 5+laptop',teach:'1+laptop 5! 7+laptop',close:'1+laptop 3lid-down',
 camera:'1phone-touch 5! 6aHand 9phone-touch',photo:'1aHand 4end2',past:'1phone-touch 3! 11wet-paw',
 bed:'1+cushions18 4! 5+pillows',floor:'1+floor18 4+mat',sleep:'1bed-phone 5+thread 6! 7bed-phone 8~bed',
 awake:'1bed-phone 2+thread 4~bed 8bed-phone',asleep:'1~bed 4+thread 7~bed 9bed-phone',
 morning:'1pane 3~bed 5bed-phone 9+thread',quilt:'1+thread',wake:'1+thread 4cCheek',
 kitchen:'1mDoor 3kettle 6! 9kettle',tea:'1kettle 4+empty 9!',pour:'1kettle 2! 4+empty 6+barley 8! 9+barley',
 drink:'1+barley 3! 6+barley',thirst:'1+clear 4! 7+clear',
 story:'1! 4+empty 5pane 7!',flood:'1+peaks 4+ladle 8mCold',same:'1+peaks 3+empty 4!',doubt:'1!',
 listen:'1pane 3! 6+valve 9! 10pipe-window',spring:'1+ladle 3storm 5+empty 6+ladle 7+valve 9! 11+valve',
 kind:'1+empty 3!',curse:'1! 4wet-paw 6!',weather:'1! 5+empty 7!',faith:'1+empty 2~food 3!',
 thanks:'1+empty 3!',meet:'1+empty 4pane 5!',atheist:'1+empty 3! 5pane',
 work:'1~drink 3+valve 6mPaper 10+valve 12mPaper',
 dig:'1+handset 5+valve 8mPaper 9+depot 13highland 15+valve 18!',mountain:'1ascent 5highland-night 9+crevice',
 stay:'1+handset 4+valve 7! 10+bucket18 12mDoor',porch:'1umbrella 4! 6mDoor',
 caller:'1umbrella 5+sleeve 7! 9umbrella',shut:'1+sleeve 4latch 6mDoor',welcome:'1guest-shoes 3umbrella',
 bye:'1mDoor 2+empty 4! 9~drink 10!',memory:'1+empty 3+peaks 5!',forgot:'1!',name:'1chart 3! 6chart',
 recall:'1! 2+valve 5!',askName:'1rCut 2!',nod:'1chart 3!',word:'1chart 4!',letters:'1+empty 2+wetprint 4! 5chart',
 map:'1chart 3+peaks 4chart',address:'1+peaks 3chart 8+valley 10chart',hot:'1+after 3+before 8! 11+after 12! 16wet-paw',
 threshold:'1! 6wet-paw 8! 13+valve 15!',
 god:'1! 3rCut 5! 12+bucket18 17+basin18 20! 23+wheel 24! 31+whiteTree 32+handset 33! 35+bucket18',
 liar:'1! 2+bucket18',liar2:'1+handset 4end6 6+bucket18',believe:'1+handset 6+whiteTree 9+tree 10+handset 14+whiteTree 15!',
 resident:'1! 6+whiteTree 8! 10eaves', list:'1+whiteTree 4rHall 7+list18',
 gift:'1! 7wet-paw 10+wetprint 15! 18+handset 21!',cede:'1+handset 5+fork 8bFoot 12+wetprint',
 promise:'1! 6chart 10! 15mDoor 17wet-paw',
 leave:'1rCut 2eaves 4+tin 6+handset 9+tin 11mDoor',phone:'1+handset 6mDoor 7+handset 13eaves',
 broadcast:'1eaves 3+fork 5end6 7+fork',noon:'1+tin 4+print 6+child 7+tin 10+fork',bell:'1+fork 3bank 6+planks 7current',
 run:'1eaves 2+fork 4+bath 5+planks 9+board 11+bolts',truck:'1+truck18 6car 10bCloth 13+seat',
 tell:'1+seat 6bCloth 9+seat',lost:'1+seat 5chart 9+seat 12clear-road',
 calls:'1+sesame 3+seat 8+noodles 10+seat',mom:'1+seat 6~voice 8+seat 12mLeaf 16+seat',
 town:'1+police 7chart 10+police 14mLeaf 17+police',homeAgain:'1+laundry 5mRoom 9~home 11+laundry',
 years:'1+police 4mRoom 6flat',echo:'1black',vow:'1mPillow 4+thread 7+hair 10rEmpty 12kettle 14rEmpty',
 remember:'1flat 3+mother 4bed-phone',another:'1~voice 2+mother 7+hallway 9+mother',keep:'1+hallway 3flat 6mPillow',confide:'1+mother 5+hallway',
 bad1:'1+slit 7gouges 9+slit 17latch 19+slit',
 bad2:'1+stained 3end2 4+sesame 5+stained 6! 12+chain 14aHand 18end2 20aHand 23end2',
 bad3:'1highland-night 5+crevice 11boot-tip 13+crevice 18end3 20+crevice',
 bad4:'1+list18 7rHall 10hall 12aRidge 14+list18 17rHall',
 bad5:'1+bucket18 4+stairs 7aCurtain 11+bucket18 14current 17breach',
 bad6:'1eaves 2+pot 4+hook 5+fork 8+hook 10end6 11current 14+hook 15current 20+pot 22+ring 24breach 26current',
 bad7:'1bank 3current 4+child 7current 8+planks 12+board 14+planks 16+grown 19current 20+planks 22current',
 bad8:'1bCloth 4+seat 5mirror 8+seat 12mirror 14cThroat 16+seat 22bCloth 25+seat',
 bad9:'1end9 2tagwood 6+handset 7+stairs 10bFoot 11+stairs 18+hook 20tagwood 22+stairs 23+handset 26tagwood',
 bad10:'1+chrome 2bLight 10end10 12bLight 15finger 16bLight 21end10 24bLight 26+chrome',
 bad11:'1+thread 3end11 7+double 12+thread 13rPaws 16+double 19+thread 21end11',
 bad12:'1guest-shoes 5umbrella 6guest-shoes 7+redboots 9end12 13cPress 14+cuff 16crowd 19cFog 21+cuff 23crowd',
 bad13:'1+wetprint 4bFoot 6+wetprint 10bFoot 13+wetprint 16bFoot 18+wetprint',
 bad14:'1+hallway 4+mother 7+touch 9+hallway 11~voice 13+hallway 16+goodbye 18+mother 20+hallway'
};
const takes=Object.fromEntries(Object.entries(cuts).map(([id,s])=>[id,s.split(' ').map(q=>{const [,p,art]=q.match(/^(\d+)(.+)$/);return [+p,art.replace(/^\+/,'d-')]} )]));
function shot(x){
 const f=x.flags;
 const key=takes[x.id].findLast(([start])=>x.ptr+1>=start)[1];
 return ({'!':'vertical','~bed':f.bed?'d-pillows':'d-mat','~food':f.rice?'d-pinches':'d-riceLeft','~drink':f.tea?'d-barley':'d-clear','~home':f.rice?'d-pinches':'mRoom','~voice':f.asleep?(f.bed?'d-pillows':'d-mat'):'d-thread'})[key]||key;
}
function actorMood(x){
 const k=x.id+':'+(x.ptr+1);
 if(['turn:2','turn:3','door:13','god:1','threshold:11','gift:20','bad2:10'].includes(k))return 4;
 if(['dry:4','rice:5','ate:6','drink:3','past:9','gift:4','same:4','teach:6'].includes(k))return 2;
 if(['kind','resident','weather','doubt','memory','curse'].includes(x.id))return 3;
 if(['past:7','bye:4','believe:15'].includes(k))return 0;
 return -1;
}
const cueSheet=Object.create(null);
function scoreSheet(source){
 for(const row of source.trim().split('\n')){
  let [key,sound,...cap]=row.trim().split(' ');
  cueSheet[key]=[sound,cap.join(' ')];
 }
}
scoreSheet(`start5 clink 箸が小皿に当たる
start7 buzz 写真を送信
start17 buzz スマホが震える
start19 scratch かり、かり。こつ。
start21 neighbor 手すりの音を思い出す
outside7 drip 軒先で、ぽたり
outside8 insideDoor 引き手の下、戸の内側
turn2 choke 雨が遠のく。喉が鳴る
turn4 twoDoors 戸が2度鳴る
turn9 latch 鎖が張る
door3 wire 受話器の向こう
door8 echoCough 受話器を置いても、咳
door12 scrape 傘の先がこすれる
door20 whisper 戸の内側
door24 insideDoor かり、かり。こつ。
door29 insideDoor 引き手のすぐ下
lock5 wood 戸の中
wet5 drain 水が引く
towel4 breath 息をのむ
dry3 ceramic 傘と、かめの縁
wait2 paper 新聞を広げる
peg3 rock 陶器の内側で、こつ
peg6 stomach ぐう、と足元で
tag5 rub 木目に爪が触れる
tag7 pencil 鉛筆の芯が溝を走る
tie3 cloth 紐が毛をこする
tie4 seep 戸のすぐ下
tie7 wood 鎖骨の下で、こつ
food5 ceramic 陶器が転がる
rice4 palm 手のひらが鳴る
ate5 lastGrain 小さくひと舐め
machine5 squeak+drain 流しの下で、きっ
machine9 squeak+pump 床下でポンプが回る
machine10 dropsBack 蛇口の奥で、きゅっ
wellCheck2 wipe 布が金具を滑る
wellCheck8 - 雨が遠のく
wellCheck9 nail3 金具の奥から3度
well2 pump 床の下だけが鳴る
flight5 dripPair 雨だれが2つ
computer5 snapKey キーが沈む
teach4 snapKey かた、かた
close3 latch ふたが閉じる
camera5 rub 指がガラスを滑る
photo3 shutter シャッターが切れる
bed3 cloth 綿がこすれる
floor3 wrap 布が重なる
sleep5 rub 糸が抜ける
sleep10 breath 土間から
awake2 wipe 枕が畳をこする
asleep2 tail+laughUnder 尾がタイルを打つ。こもった笑い声
morning9 sinkQuilt 布団が足元に落ちる
quilt2 - 息が止まる。雨だけが残る
quilt4 whisper 白い花のそば
quilt7 whisper 同じ位置から
kitchen7 boil やかんが鳴る
tea7 clink+claw 鉢の隣で爪が滑る
pour5 teaStop+claw 爪が鉢の縁に触れる
drink2 spill+blow 鼻先からしぶき
thirst1 snapKey 栓の輪が切れる
story2 breathPipe 低い窓の下から
story4 cup 鉢を持ち上げる
story5 breathPipe 低い窓の下から
flood1 floorStep 橋板に草履の音
listen1 breathPipe 低い窓の下から
listen6 rattle 戸の隙間から雨音
listen7 breathPipe 低い窓の下から
spring6 claw 爪がタイルをこする
spring8 wood 足元で、ぎしっ
work7 clink+paper 匙が茶碗に当たる
dig1 neighbor 受話器から、2度。間をおいて1度
dig5 singleMetal 指輪が鳴る。1度だけ
dig9 paper 折り目を伸ばす
dig15 pipeTwice 壁の向こうから2度
dig17 whisper 古い管のほうから
mountain8 squeak 雨音が途切れる
mountain10 rock 右前で石がこすれる
stay4 wire+breathPipe 受話口のあと、左下から
stay10 bucket バケツに雨だれ
caller5 tapglass 傘の先が軒をたたく
shut4 whisper 戸の下から
welcome3 visitors 足音が近づく
recall2 breathPipe 窓の下から
letters2 scratch 爪がタイルをこする
address7 paper 紙を押さえる
hot2 rub 写真を切り替える
hot6 - 雨が近くなる
threshold13 breathPipe 床のほうから
god12 bucket 軒先のバケツ
god14 - バケツの音が消える
god16 bucket 金属を打つ雨が戻る
god19 drip 洗面器に雨が落ちる
liar4 singleMetal 縁をはじく
liar2.5 radio 屋外放送
believe5 ringTwo+laughUnder 受話器の奥で2打
gift13 wetStep 濡れた靴底が離れる
leave1 cloth 袖が床をこする
leave4 scrape 缶が棚の上を滑る
leave7 ring3 固定電話が鳴る
phone1 neighbor 受話器の向こうから3打
phone9 press 樹脂がきしむ
broadcast5 radio+breath 拡声器から息
noon3 metal 缶のふたが落ちる
run5 floorStep 橋板を踏む
run6 neighbor 左手の手すりに、こつ、こつ。こつ
run10 gravel 靴の下で砂利が鳴る
truck6 beltClick ベルトが留まる
truck13 wiper ワイパーがひと往復
tell9 rub 歯の間で、じゃり
lost9 pump エンジンが止まる
calls10 buzz スマホが震える
town10 pencil 鉛筆が紙をこする
echo4 whisper 枕を通して低い声がする
echo6 sinkQuilt+sinkQuilt 布が2度動く
vow8 whisper 枕の下から
vow10 ringback 着信
vow12 boil 電話の向こうで、ことこと
another1 memory 初夜の音
bad1.9 claw 木をひっかく
bad1.21 scratch 反対側から
bad2.3 glassNail ガラスの縁で爪が鳴る
bad2.9 wipe 指がきしむ
bad2.12 neighbor 手すりの音
bad2.14 tapglass ガラスの内側から
bad2.15 dripPair 写真の声と雨だれ
bad2.20 cloth 衣擦れ
bad2.25 dripPair+tiptoe 雨だれのあとに、遠ざかる足音
bad3.7 gravel 小石が落ちる
bad3.9 rockfall 岩が浮く
bad3.13 singleMetal 背中で金属音
bad3.18 lastGrain 水をすくう音
bad3.20 breath+echoRock 管の中に息が返る
bad4.3 pencil 芯が紙を走る
bad4.11 paper 濡れた紙が裂ける
bad5.4 cloth 水を含んだ布が鳴る
bad5.12 singleMetal 爪が縁に当たる
bad6.3 ceramic 傘の骨がかめをこする
bad6.11 static 側溝から、かすれた音
bad6.14 singleMetal 骨が網をはじく
bad6.15 neighbor 手元に響く3打
bad6.21 ringTwo 陶器の音が2度
bad6.22 rock こつ
bad6.24 flood 水が戸を押し流す
bad7.3 suction 濡れた紙が張りつく
bad7.9 wood 橋がきしむ
bad7.15 flip 紙がはがれる
bad7.20 paper+wood 写真が橋板を打つ
bad8.1 insects 窓の外から虫の声
bad8.2 dripPair ぽつ。ぽつ
bad8.4 beltClick 留め具が外れる
bad8.12 spill 水が手のひらに当たる
bad9.1 rub 紐が襟を滑る
bad9.5 wood 板が床に落ちる
bad9.10 wetStep+floorStep 右足の水音
bad9.13 wetStep 1段目
bad9.14 drip 2段目
bad9.17 breath 唇のすぐそば
bad9.19 ceramic 傘の骨がかめを打つ
bad10.1 squeak きっ
bad10.6 underwater 水越しの雨
bad10.14 glassNail 爪が引っかかる
bad10.16 line 外の私の声
bad10.18 glassNail 硬い縁をたたく
bad10.22 - 雨が遠のく
bad10.23 ringTwo ち、ち
bad11.1 rub 糸が張る
bad11.6 pillowSeeds 枕が耳元で鳴る
bad11.12 signal 寝息が2つ。間をおいて1つ
bad11.13 nail3 土間から爪が3度
bad11.19 twoBreaths 寝息が2つ
bad12.6 rub 靴底が溝をこする
bad12.14 latch 戸車が引っかかる
bad12.19 echoCough すぐ右と、戸の外で咳
bad13.6 gravel 石畳を踏む
bad13.12 bootPair 板とタイルが交互に鳴る
bad14.7 cloth 母の袖がこすれる
bad14.11 whisper 襖の奥から
bad14.12 memory 初夜の音
bad14.17 snapKey 指が鳴る`);
function keyOf(x=state){return x.id+(/\d$/.test(x.id)?'.':'')+(x.ptr+1)}
function getCue(x=state){
 const k=keyOf(x), pair=cueSheet[k];
 if(['mom6','mom7','bad14.12','another1'].includes(k))return x.flags.asleep?['tail+laughUnder','タイルを打つ尾と、布団の中の笑い声']:['wipe','枕を引く、ざりっという音'];
 if(pair)return pair;
 const {who}=unpack(scenes[x.id].pages[x.ptr],x);
 if(/放送/.test(who))return ['radio','拡声器から'];
 if(/電話|管の声/.test(who))return ['line',who==='管の声'?'管の奥から':'受話口から'];
 if(/の声|布団の中|雨宿りの客/.test(who))return ['whisper',''];
 return ['',''];
}
let soundsQueued=[];
function quiet(){
 soundsQueued.forEach(clearTimeout);soundsQueued=[];foley.stop();
}
function perform(cue,preview=false){
 if(!cue||cue==='-'||!prefs.sound||document.hidden)return;
 const patterns={nail3:['glassNail','glassNail','glassNail'],ring3:['ringback','ringback','ringback'],twoBreaths:['breath','breath']};
 const names=patterns[cue]||cue.split('+');
 const timings={nail3:[0,235,470],ring3:[0,610,1580],twoBreaths:[0,420]};
 names.forEach((name,i)=>{
  const play=()=>{if(!prefs.sound||document.hidden)return;if(preview)foley.listen(name);else if(!sheet.open)foley.play(name)};
  const t=timings[cue]?.[i]??i*(cue==='dripPair+tiptoe'?720:385);
  if(!t)play();else soundsQueued.push(setTimeout(play,t));
 });
}
function ambience(){
 if(app.dataset.mode==='home')return .21;
 if(app.dataset.mode!=='play'||!state)return 0;
 const {id,ptr}=state,k=keyOf(),p=ptr+1;
 if(turning.hush||['turn2','turn3','address7','mountain8','bad10.22','bad2.20'].includes(k))return 0;
 if(id==='truck')return p<14?.094:0;
 if(['tell','lost','calls','mom','town','homeAgain','years','echo','vow','remember','another','keep','confide','bad14','bad8'].includes(id))return 0;
 if(['wellCheck8','bad2.14','flood1','bad10.6','bad3.13'].includes(k))return .012;
 if(id==='listen'&&p>=6&&p<10||id==='hot'&&p>=6&&p<8||id==='recall'&&p===2)return .215;
 if(id==='bad10')return .019;
 if(id==='start'||['quilt','sleep','morning','bad11','story','stay','bad2'].includes(id))return .058;
 return (activeSet?[frontView,porchView].includes(activeSet.base):exposed.has(placeArt))?.218:.085;
}
