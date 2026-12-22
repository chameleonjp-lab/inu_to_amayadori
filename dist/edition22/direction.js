'use strict';
// A cut starts on the numbered line and lasts until the next one.
// A leading + is an illustration from the new set. ! is the dog at the threshold.
const cuts={
 start:'1+valley 2bed-phone 3+sesame 6bed-phone 9+sesame 10mDoor',
 outside:'1+veranda',orient:'1pane',turn:'1+veranda 2!',
 door:'1+chain 2mDoor 3kitchen 4current 7mDoor 8+handset 14latch 17ears-glass 24latch 27+groove 33rCut 35ears-glass 40wet-paw 41latch 42wet-paw 43+groove 44wet-paw 46ears-glass 49current 50ears-glass',
 lock:'1+groove 5ears-glass 6latch 7+slit 16gouges 18+slit 21current 23black',
 wet:'1wet-paw 5+chain 12ears-glass 17wet-paw 18mDoor 19wet-paw 20latch 22kitchen 25current 27kitchen 31mDoor 32! 38+towelback',
 towel:'1+towelback',dry:'1+towelback 8+pot',wait:'1rPaws 3!',
 peg:'1+pot 4+tin 8! 10+pot 12!',tag:'1+pot 2tagwood 3+bath 6tagwood 10+bath 12tagwood 14! 19tagwood 21! 22+valve 23tagwood',
 tie:'1rCut 4! 5tagwood 8wet-paw 9+chain 13+stairs 15! 16end9',
 food:'1+pot 2kitchen 3! 5+slippers 6+sesame 8! 9+stained 13! 17+empty 18!',
 rice:'1+pinches 5! 8+pinches',ate:'1+pinches 2! 6+pinches 7! 14+pinches 15+stained',
 alone:'1+riceFull 4! 6kitchen 8mDoor 11+riceLeft 13!',
 machine:'1+chrome 4! 7+chrome 10kitchen 13+chrome 17! 19+valve 21! 23+chrome',
 wellCheck:'1+chrome 7finger 9+chrome 12! 16+chrome 17finger 18+chrome',
 well:'1+chrome 7bLight',flight:'1+chrome 3mDoor 8! 11+handset 13+valley 15chart',
 computer:'1! 3+stained 4chart 6! 9chart 12+before 13+wheel 16+before 17! 21+laptop',
 teach:'1+laptop 9! 10+laptop',close:'1+laptop 4lid-down 5! 7lid-down 8!',
 camera:'1! 2phone-touch 5! 6aHand 10phone-touch 11+pot 12! 15aHand',
 photo:'1aHand 5end2',past:'1aHand 2phone-touch 3! 7rCut 8! 12train 15! 18mDoor 19! 28rCut 29! 32lid-down',
 bed:'1+cushions18 5! 8+pillows',floor:'1+floor18 5! 7+mat',
 sleep:'1~bed 6bed-phone 9+thread 11~bed',awake:'1~bed 2+thread 3~bed 17bed-phone',
 asleep:'1~bed 4+thread 5~bed 18bed-phone',morning:'1pane 3~bed 6! 10+thread',
 quilt:'1+thread',wake:'1+thread 5cCheek',kitchen:'1mDoor 3! 8+thread 9! 13+chrome 14kettle',
 tea:'1kettle 3+empty 6! 8kettle 9! 11+empty 12! 14+empty',
 pour:'1kettle 2! 4+empty 8+barley 9! 11+barley',drink:'1+barley 4! 8+barley',
 thirst:'1+clear 4! 8+clear 9+empty',
 story:'1+empty 3pipe-window 4! 5+empty 6+valve 8+empty 9+valve 10! 13pipe-window 15!',
 flood:'1+peaks 3+ladle 6+empty 7+ladle 9pipe-window 10! 11+empty',same:'1! 3+ladle 5! 9+empty',doubt:'1!',
 listen:'1pipe-window 3! 9pipe-window 10!',spring:'1storm 2kitchen 3! 5+ladle 8+valve 9storm 11! 13+valve 15! 16pipe-window 17! 20+valve 21!',
 kind:'1! 2+empty 3! 4+empty 5!',curse:'1! 5+ladle 7!',weather:'1! 7+valve 8!',
 bowl:'1pipe-window 2! 6kitchen 7+handset 8+empty 9~food 10+empty 11! 12+empty',
 offerDrink:'1! 3+empty 5! 6+empty',askPlace:'1+empty 3! 6+empty',closeWindow:'1! 2+valve 4! 7+valve 8!',
 work:'1~drink 3! 9+valve 10+chrome 11+valve 19chart 20mPaper 23+tin 24mPaper 27kitchen 28! 30mPaper 32+depot 34+handset 35kitchen',
 dig:'1+handset 16+valve 18+handset 21+after 23+before 24+handset 28! 29+handset 32+valve 35! 36+valve 39+depot 40+handset',
 mountain:'1+before 2+handset 6+empty 7! 8mDoor 9highland-night 16+crevice',
 stay:'1+handset 3+valve 4+handset 15pipe-window 16! 20kitchen 21+handset 26+bucket18 29mDoor 30!',
 porch:'1! 2+bucket18 4mDoor 6! 10umbrella 13! 14umbrella 16mDoor',
 caller:'1umbrella 6+sleeve 8! 11umbrella 13latch',shut:'1+sleeve 3latch 4+sleeve 6+valve 7latch 10! 11+handset',
 welcome:'1umbrella 2guest-shoes 3umbrella 5! 7umbrella 8+sleeve',
 bye:'1latch 3! 5mDoor 7! 9eaves 10! 14~drink 16! 19eaves',
 memory:'1! 4wet-paw 5+peaks 6+empty 7! 8+empty',forgot:'1! 6wet-paw',
 name:'1chart 2mDoor 3!',recall:'1! 3+valve 4pipe-window 8+valve 9!',askName:'1! 3pipe-window 4! 7chart',
 nod:'1chart 2! 3chart 5!',word:'1chart 5! 6chart',letters:'1chart 3+wetprint 6! 7chart',
 map:'1chart 2! 3chart 4! 6+peaks',address:'1+peaks 7chart 10+valley 11! 12chart 16+before 18!',
 hot:'1+after 2+before 3+after 4+before 8! 13+after 14! 16+before 18! 19wet-paw 20! 23+after 25mDoor',
 threshold:'1! 4latch 5! 6+wheel 7! 11wet-paw 13! 18+ladle 20! 29wet-paw 31! 34latch 37! 38latch 40! 45wet-paw 46! 49+bucket18',
 god:'1! 3rCut 4! 10storm 11! 15latch 19rCut 21! 23wet-paw 24! 29+chrome 30! 34+veranda 35! 40+after 41! 45mDoor 46+bucket18 47wet-paw 48+bucket18 54+basin18 59+bucket18 60! 69+tree 70! 75+valley 76! 81+whiteTree 84+handset 86+bucket18 87!',
 liar:'1! 4mDoor 5+bucket18 8+handset',liar2:'1+handset 3end6 6+handset 12eaves 13+handset 15mDoor',
 believe:'1! 3+handset 10+whiteTree 12rHall 14+tree 15+handset 20! 21+handset 24! 25+handset 28+whiteTree 29!',
 resident:'1! 10+slippers 11! 18+slippers 19! 23+towelback 24mDoor 25eaves',
 list:'1+whiteTree 2rHall 11+list18',gift:'1! 4+veranda 5! 18bed-phone 19! 25+wetprint 27! 32+wetprint 35! 38+wetprint 39! 43+handset 44! 46+handset 48! 53+handset 54! 63+sesame',
 cede:'1+handset 7! 12mDoor 14eaves 15mDoor 19eaves 20mDoor 23bFoot 29+wetprint',
 promise:'1! 5mDoor 7eaves 10! 13+planks 14! 17rCut 18! 24latch 26! 28mDoor 35eaves',
 leave:'1mDoor 4+fork 5+tin 7+handset 10+tin 11+handset',phone:'1+handset 5rHall 7+handset 12mDoor 13+handset 21mDoor 23+handset 26eaves 27+handset 29+stairs',
 broadcast:'1mDoor 3+wetprint 5mDoor 6+fork 8end6 10+fork',noon:'1+tin 4+print 6+tin 8+child 11+print 13+tin 14+fork',
 bell:'1+fork 5+bath 6bank 8+planks 10bank 12current',
 run:'1+tin 3mDoor 4+stairs 5+fork 7+bath 8+wetprint 9+planks 17bank 19+planks 22+board 25+bolts 27+planks',
 truck:'1+bolts 2+truck18 9+seat 20bCloth 21+seat 25car 26mLeaf 28clear-road 30+seat',
 tell:'1+seat 9clear-road 10+seat 23bCloth 24+seat 28bCloth',lost:'1+seat 4clear-road 5+seat 9chart 10bCloth 14+seat 15chart 17+seat',
 calls:'1+sesame 3+seat 13+sesame 14+noodles 16+seat 21+sesame 22+seat 26bed-phone 27+seat',
 mom:'1+seat 4~voice 7+seat 14clear-road 15+seat 20+laundry 22+seat',
 town:'1+peaks 4clear-road 8+police 15chart 16+police 25chart 26+police 34chart',
 homeAgain:'1station 2mRoom 13~home 14+laundry 15mRoom',years:'1+police 5chart 6flat 7chart 11flat 17mPillow',
 echo:'1black',vow:'1mPillow 6+slit 7mPillow 10+hair 12mPillow 16+chain 17mPillow 20+hair 21rEmpty 26kettle 27rEmpty 34mPillow 36rEmpty 44mPillow',
 remember:'1flat 3mRoom 6+hallway 7+mother 9mPillow',
 another:'1~voice 2+hallway 4+mother 7+hallway 10+mother 17+hallway 18+mother 20+hallway 21+mother',
 keep:'1+hallway 2+mother 5mRoom 6+mother 12mPillow',confide:'1+mother 5+hallway 6+mother 12+hallway 14+mother',
 bad1:'1+slit 10gouges 11+slit 15+chain 16+slit 22+groove 28wet-paw 30latch 31+slit 36black',
 bad2:'1end2 4+sesame 5end2 7! 12+chain 14aHand 16end2 18aHand 19end2 23+stairs 24! 28aHand 29end2',
 bad3:'1highland-night 4+crevice 17end3 22+crevice 26end10 28+crevice',
 bad4:'1+list18 5rHall 8hall 11rHall 12+list18',
 bad5:'1+stairs 7+bucket18 8+stairs 11+bucket18 14current 16breach',
 bad6:'1eaves 2+pot 4+hook 5+fork 7+hook 9end6 10current 12+hook 13current 20+pot 21+ring 23breach 24current',
 bad7:'1bank 2+print 3+child 5current 6+planks 7+board 11+child 12+grown 13+planks 15+board 16current',
 bad8:'1bCloth 4+seat 5mirror 8+seat 14cThroat 17+seat 22bCloth 23+seat 29cThroat 30+seat',
 bad9:'1end9 2tagwood 4! 7+handset 10+stairs 13mDoor 14! 17+stairs 24+pot 25tagwood 27! 29+stairs 32+handset 37tagwood',
 bad10:'1+chrome 2bLight 7end10 10bLight 13+chrome 14bLight 17finger 18bLight 24end10 25bLight 30+chrome 32bLight',
 bad11:'1+thread 3end11 7+double 12rPaws 15+thread 16rPaws 21+double 26+thread 27rPaws 31end11',
 bad12:'1umbrella 6guest-shoes 9+redboots 11end12 16crowd 22cPress 24+cuff 26crowd 29cFog 30+cuff 33crowd',
 bad13:'1+wetprint 4bFoot 5+wetprint 10bFoot 13+wetprint 16bFoot',
 bad14:'1+hallway 4+mother 11+touch 14+mother 17+hallway 18~voice 20+hallway 22+mother 24+goodbye 25+mother 28+hallway'
};
const takes=Object.fromEntries(Object.entries(cuts).map(([id,s])=>[id,s.split(' ').map(q=>{const [,p,art]=q.match(/^(\d+)(.+)$/);return [+p,art.replace(/^\+/,'d-')]} )]));
// A scene pass owns one section of the story. It may change the shot,
 // the physical set or the props, but never the manuscript or its choices.
const scenePasses=[];
function registerScenePass(pass){scenePasses.push(pass)}
function directed(field,x,a,plan){
 for(const pass of scenePasses){
  const v=pass[field]?.(x,a,plan);
  if(v!==undefined)return v;
 }
 return field==='shot'?a:plan;
}
function shot(x){return directed('shot',x,baseShot(x))}
function baseShot(x){
 const f=x.flags;
 const key=takes[x.id].findLast(([start])=>x.ptr+1>=start)[1];
 return ({'!':'vertical','~bed':f.bed?'d-pillows':'d-mat','~food':f.rice?'d-pinches':'d-riceLeft','~drink':f.tea?'d-barley':'d-clear','~home':f.rice?'d-pinches':'mRoom','~voice':f.asleep?(f.bed?'d-pillows':'d-mat'):'d-thread'})[key]||key;
}
function actorMood(x){
 const k=x.id+':'+(x.ptr+1);
 if(['turn:2','turn:7','wet:32','threshold:48','god:1','god:36','gift:52','bad2:10'].includes(k))return 4;
 if(['wait:4','food:19','ate:8','drink:7','past:29','same:7','listen:8','teach:9','hot:12','gift:8'].includes(k))return 2;
 if(['kind','resident','weather','doubt','memory','curse'].includes(x.id))return 3;
 if(['past:23','bed:8','floor:7','bye:4','believe:30','gift:23'].includes(k))return 0;
 return -1;
}
const cueSheet=Object.create(null);
function scoreSheet(source){
 for(const row of source.trim().split('\n')){
  let [key,sound,...cap]=row.trim().split(' ');
  cueSheet[key]=[sound,cap.join(' ')];
 }
}
scoreSheet(`start2 lostLine 呼び出し音が途中で切れる
start3 clink+shutter 箸が皿に触れ、シャッターが切れる
start5 buzz 写真を送信
start9 clink 箸が皿の縁に当たる
start10 scratch 雨音にまじって、玄関のほうから
start13 - 雨の音だけが続く
outside1 latch 鎖が張る
outside3 drip 耳からしずくが落ちる
outside4 dripPair 雨だれが尻尾に当たる
outside6 drip+edgeSteps 雨だれに交じって、敷石を踏む音が2つ
outside9 insideDoor 戸に触れた手のすぐ下で
orient2 wipe 袖でガラスをぬぐう
turn2 choke 雨音が遠のく
turn5 scrape 濡れた石をこする音
turn7 drip 耳からしずくが落ちる
turn8 inhale 息を吸い込む
turn12 tail+tail 尻尾が敷石を2度たたく
door1 farDoor+latch 戸が閉まり、鎖がガラスを打つ
door2 - 呼び出し音がしない
door8 line+scrape+cough 受話口で椅子が鳴り、咳払い
door11 cough 同じ咳払い
door12 line 受話口から
door13 cough 足もとから咳
door14 singleBubble 溝の泡がはじける
door15 line 戸の溝から
door24 singleBubble 傘の先で泡がつぶれる
door26 glassNail 爪が傘を掻く
door27 scratch 戸の下で金具が鳴る
door30 whisper 溝から、鼻にかかった声
door34 wood 傘が転がる
door40 claw 敷石に爪が触れる
door41 drain 水が引く
door42 scrape+seep 足が滑り、溝に水が戻る
door44 drain 声が途切れ、水が引く
door52 tapglass ガラスに鼻が触れる
lock6 latch 鍵が回る
lock7 seep 溝に水が戻る
lock16 claw 戸板に爪が引っかかる
lock18 palm 手のひらがタイルをたたく
lock21 underwater タイルの下から水の音
wet1 claw 爪が滑る
wet6 latch+latch 留め金が鳴る
wet11 latch 鎖が外れる
wet15 rattle 戸板ががたがた鳴る
wet18 wood 戸を引く
wet19 wetStep 濡れた足が敷居をまたぐ
wet20 drain ごぼっ、と水が引く
wet34 drip 顎から水が落ちる
towel5 cloth タオルを広げる
towel7 inhale 短く息をのむ
dry2 cloth 布で頬をこする
dry8 wood+cup 傘が転がり、かめに当たる
wait2 paper 新聞を畳む
wait11 cup 傘の柄がかめを打つ
peg3 cup 傘がかめの内側に当たる
peg9 -
peg12 stomach ぐうう、と足もとで
tag13 rub+tapglass 指先で木目をたどり、爪が止まる
tag23 pencil 鉛筆の芯が溝を走る
tie6 cloth 紐が毛をこする
tie8 drip 札からしずくが落ちる
tie9 seep 水音に低い声が重なる
tie16 floorStep 鎖骨の下で、こつん
food9 cup+dripPair 醤油差しが倒れ、しずくが落ちる
food11 wood 戸が閉まりかける
food12 -
food17 cup 鼻先が茶碗の縁を打つ
rice2 palm+palm 手のひらでご飯を転がす
rice4 snapKey 歯の鳴る音
ate1 shortExhale 指に犬の息がかかる
ate2 lastGrain 米粒をひと舐め
alone2 clink+clink 茶碗が2度鳴る
alone7 clink 茶碗の音が途切れる
alone10 exhale 引き戸の向こうで息を吐く
machine2 tapOpen+wash+tapClose きゅっ。水が流れ、きっ。
machine7 pump+tapClose ポンプが唸る。きっ。
machine9 floorClose 足もとから、きっ。
machine14 slipClose きい、いっ。
machine15 floorSlip 床下から、きい、いっ。
machine23 tapOpen+tapClose+pump きゅっ、きっ。ポンプの唸りが残る
machine25 tapOpen 蛇口の奥から、きゅっ。
machine27 dropsBack しずくが蛇口へ戻る
wellCheck4 wipe 布が金具を滑る
wellCheck6 - 井戸のポンプが止まる
wellCheck9 scratch 金具の内側から
wellCheck16 gurgleTwo 泡が2つ
wellCheck17 scratch+gurgleTwo こすれる音のあと、泡が2つ
well4 pump 床下でポンプだけが回る
well7 underwater 流しの底へ水が走る
flight7 dripPair 雨だれが2つ落ちる
flight11 - 発信音がしない
computer2 claw+claw 後ろ足の爪を噛む
computer21 snapKey 長いキーが沈む
teach6 keyThree キーを押すたびに、文字が変わる
close4 latch ふたが閉じる
close7 press 閉じたふたを前足で踏む
camera10 rub 指がレンズを離れる
photo5 shutter シャッターが切れる
photo6 telephoneDrop スマホが弾み、タイルに2度当たる
past18 drizzleGlass 雨樋の水が窓を打つ
bed4 cloth 座布団がこすれる
bed8 exhale 隙間で長い息を吐く
floor4 wrap 敷物が重なる
sleep1 breath 廊下から寝息
sleep5 farDoor+wood 引き戸を閉め、そっと開け直す
sleep9 rub 指と糸がこすれる
sleep12 breath+wood 犬の寝息が途切れ、戸が動く
sleep15 - 着信音はない
sleep17 whisper 土間から、低い声
awake2 dragPillow 枕が畳をこする
asleep2 tail 尻尾がタイルを打つ
asleep4 laughUnder こもった笑い声
morning9 inhale 背後で息を吸う
morning10 breath 布団から寝息
morning11 cloth 布団の衿がこすれる
morning13 exhale くぼみから、ふうっ
morning14 sinkQuilt+inhale 布団が落ち、衿の下で息を吸う
quilt1 breath 私の呼吸
quilt2 - 息を止める。雨だけが残る
quilt5 inhale 布団の中から吸う息
quilt6 quiltEcho 布団の中から
quilt10 quiltEcho 布団から同じ抑揚
wake5 rub 指に糸が絡む
kitchen1 wood 和室の引き戸が閉まる
kitchen10 sneeze 犬のくしゃみ
kitchen13 wash+switch 水を入れ、火をつける
kitchen15 switch+sniff 火を止めると、足もとで鼻をすする音
tea4 clink+claw 鉢の隣で爪が滑る
pour7 wash+claw+teaStop 麦茶を注ぐ音、爪が縁に掛かり、最後の1滴
pour12 wash+claw 注ぎ足すと、爪が縁をこする
drink3 spill ぴちゃっ
drink5 spill+sneeze しぶきとくしゃみ
thirst1 snapKey 栓の輪が切れる
thirst3 wash 鉢に水を注ぐ
story2 breathPipe すぐ近くで低い声
story5 cup 鉢を窓から離す
story6 breathPipe 低い窓の下から
story9 lastGrain 鉄管の中で、ごくり
flood1 floorStep 橋板に草履の音
same9 cup 爪が白い鉢に当たる
doubt4 press 前足が床に下りる
listen1 breathPipe 鉄管の中から
listen3 breathPipe 管の中で息継ぎ
listen9 breathPipe 鉄管の中で同じ声
spring7 metal がちん、と硬い音
spring8 claw 爪がタイルをこする
spring16 cloth 衣擦れの向こうから雨音
kind2 cupShake かたかた、かたかた
bowl1 breathPipe 鉄管の中でまた声がする
bowl7 - 呼び出し音はない
bowl11 shortExhale 鼻を鳴らす
offerDrink3 breathPipe 鉢の内側で息継ぎ
offerDrink6 breathPipe+breathPipe 同じ間で息を吸う
askPlace6 breathPipe 鉢の中から吸う息
closeWindow2 wood+pipeFar 窓が閉まり、管の音が遠のく
closeWindow7 wood+breathPipe 窓の隙間から、同じ息
work20 clink+paper 食器が鳴り、卓の下から紙を引き抜く
dig1 line+cough 電話の向こうで咳払い
dig5 paper 耳元で、がさっと紙の音
dig21 paper 電話を待ちながら紙の折り目を伸ばす
dig25 paper 受話口で紙をめくる音
dig34 pipeTwice こん、こん
dig35 pipeTwice 犬が足を下ろしても、こん、こん
dig36 rattle 窓の下で管と金具が触れる
dig37 whisper 鉄管からしわがれた声
dig38 rock+rock ごり、ごり
dig40 rock+rock また、ごり、ごりと重い音
mountain6 clink 鉢がタイルに触れて、ちん
mountain13 wiper ワイパーの音。雨音が途切れる
mountain14 whisper 車のすぐ隣から
mountain15 engineOff+rock+rock エンジンが止まり、前方で、ごり、ごり
mountain16 gravel 小石が転がる
stay4 whisper 窓の外でかすれた声
stay5 cough 声のあとで、ごろっ
stay8 whisper 窓の下から
stay9 line+whisper 電話と鉄管で声が重なる
stay11 paper 電話のそばで、がさがさ
stay14 wire 通話の音が遠のく
stay15 wood+latch 窓を閉め、留め金を掛ける
stay21 incomingCall 玄関で電話が鳴る
stay26 bucketRun 水が不ぞろいにバケツを打つ
porch2 bucketRun バケツの音が声に重なる
porch3 - バケツの音が切れる
porch4 scratch 雨樋の音が途切れた隙に
porch10 spill 傘から戸に水がかかる
porch11 overlapAir 高さの違う声が重なる
porch13 wood 戸がたわむ
caller3 coughBreath 低い咳に、長く吸う息が重なる
caller6 tapglass 傘の先が軒に触れる
caller7 scrape 袖がガラスを滑る
caller11 -
shut7 whisper 玄関から自分の声
shut10 drain 戸の下で水が引く
shut11 ringback 集会所を呼び出す
welcome3 visitors 門のほうへ声が伝わる
bye5 buzz 右の靴の中で、ブブッと音がする
bye6 blow+sneeze 砂を吹くと、犬がくしゃみ
memory6 drip 爪からしずくが落ちる
name2 paper 地図を広げる
recall2 cloth 犬が袖を引く
recall3 pipeTwice 管をたたく雨に交じって、こつ、こつ
recall7 whisper 窓の下で自分の声
recall8 scrape 窓の下で、きゅっ
askName3 whisper+sneeze 窓の下から声。膝の上でくしゃみ
askName7 pencil 鉛筆で地図に書き込む
nod3 snapKey 鉛筆の芯が折れる
nod6 press+pencil 顎が地図に当たり、線が伸びる
word3 pencil 宛名を書き直す
letters3 scrape 爪がタイルをこする
letters7 scrape+pencil 爪がタイルをこすり、鉛筆が紙を走る
map3 paper 地図を回す
address9 paper 手の下の地図が鳴る
hot3 rub 写真を切り替える
hot7 - 雨音が近くなる
hot25 publicCut 9時を告げる放送
threshold12 stomach 喉が低く鳴る
threshold34 pipeFar 敷居の溝から
threshold38 singleBubble 水の玉がはじける
threshold39 pipeFar 同じ溝から、同じ声
threshold49 bucket 雨樋からバケツへ
god15 pipeFar 敷居の溝から
god21 whisper 私の口から男の声
god23 singleBubble+inhale 水の玉がつぶれ、喉に息が入る
god45 bucketRun 雨樋の下で水があふれる
god48 - バケツをたたく音がやむ
god54 scrape 洗面器の縁が石段をこする
god59 bucketRun バケツをたたく音が戻る
god86 bucketRun 雨がバケツを激しくたたく
liar3 - 雨音だけが消える
liar4 rub 耳の中で指がこすれる
liar5 singleMetal バケツの縁をはじく
liar6 singleMetal もう1度、きん
liar9 farSniff 電話の向こうで鼻をすする
liar2.3 static+rattle 受話口に雑音が混じり、戸が震える
liar2.4 radio 拡声器から自分の声
believe3 line+cough 受話口から聞き覚えのある咳払い
believe6 cup お椀が触れ合う音
believe13 scrape 受話口で、ざり、ざり
believe25 ringback+ringback 長い呼び出し音
believe27 singleBubble 受話口で泡がはじける
resident7 sinkQuilt 鞄が膝から落ちる
resident21 claw 爪が木の縁を滑る
list11 paper 窓に貼った紙がめくれる
gift26 -
gift32 wetStep かかとがぺたっと鳴る
gift33 wetStep 濡れた靴底が離れる
gift43 dialTone 子機から発信音
gift53 dialStop 発信音が途切れる
cede7 switch 通話が切れる
cede12 wood 戸を引く
cede14 bootPair 長靴が石を蹴る音
cede27 snapKey 膝がぽきっと鳴る
promise7 whisper すぐ外から呼ぶ声
promise28 wood 戸を引く
leave2 cloth 左の袖がタイルをこする
leave5 scrape+metal 金具が当たり、缶のふたが浮く
leave7 ring3 固定電話が鳴る
leave13 incomingCall もう一度、固定電話が鳴る
phone2 receiverBreath 電話の向こうで、ひゅっと息を吸う
phone5 wood+rattle 電話の向こうで、がらがら
phone7 callerCough 受話器から短い咳
phone12 callerCough すぐ後ろで同じ短い咳
phone21 press 送話口を押さえる
phone26 lostLine 通話が途切れる
phone27 yelp+shortExhale 犬の鼻が鳴る。すぐそばで息
broadcast2 - 発信音がしない
broadcast7 static+shortExhale マイクの雑音と低い息
broadcast8 radio 拡声器から
broadcast9 cutRadio 放送が途切れる
noon1 incomingCall 玄関で電話が鳴っている
noon3 metal+paper 缶が転がり、中身がこぼれる
noon4 keyBunch 棚の奥で中身が転がり、電話がやむ
bell10 gravel+drip 土が水に落ちる
bell12 collapse 岸が崩れる
bell14 choke 体が石に当たり、息が詰まる
run3 wood+incomingCall 閉めた戸の向こうで電話が鳴る
run9 -
run10 floorStep 最初の板を踏む
run13 cough すぐ後ろから咳払い
run15 whisper 背後から「おうい」と呼ぶ声
run16 rub 手のひらにささくれが刺さる
run17 singleBubble 板の隙間で泡がはじける
run20 gravel 靴の下で砂利が鳴る
run24 gravel 砂利を踏む音
truck10 beltClick ベルトが留まる
truck20 drip 足もとの箱にしずくが落ちる
truck26 wiper ワイパーがひと往復
tell3 engineOff エンジンが止まる
tell28 rub 歯の間で、じゃり
lost3 engineOff エンジンが止まる
lost14 rub 地図を指でなぞる
calls5 buzz メッセージを送信
calls7 lostLine 呼び出しの途中で電話に出る
calls16 buzz 母から届いた画面
mom13 inhale ひゅう、と息が漏れる
town13 cane 杖が近づき、机をつつく
town15 pencil 鉛筆で丸をつける
town25 pencil+pencil 鉛筆が同じところを回る
town27 paper 芯が紙を突き抜ける
homeAgain1 sole 駅の階段で足音が重なる
homeAgain2 rubber 靴を脱ぐ音
years17 switch+cloth 明かりが消え、枕が擦れる
echo7 whisper 枕の下から自分の声
echo13 cloth+scratch 枕を返すと、かり、かり。こつ。
echo16 drip+rub しずくに交じる砂の音
echo20 latch+latch 留め金がかちゃかちゃ鳴る
echo22 latch 鎖の留め金が鳴る
vow11 whisper 枕の下から声
vow14 whisper あの晩と同じ声
vow16 latch 鎖の音を思い出す
vow19 whisper 耳もとで声
vow21 incomingCall 枕元の着信
vow26 cupShake 電話の向こうで、かたかた
vow34 inhale 枕の下で息を吸う
vow38 tiptoe 電話の向こうで足音。金物の音がやむ
vow44 pairedSleep 受話口と枕の下から、同じ長さの息
remember4 cloth 足もとで布団が動く
remember5 whisper 襖の向こうで声
another16 slurp 小さく水をすする音
another17 line スマホから男の声
another19 slurp 同じ息継ぎ
another20 line また同じ声
keep5 switch スマホの電源を切る
keep12 wood+dragPillow 襖がもう少し開き、布団がこすれる
confide7 seep スマホの下から水がにじむ
bad1.5 shutter 頭の上で、かしゃ
bad1.10 scratch 木目を2度こすり、金具に当たる
bad1.14 approach 廊下を近づいてくる足音
bad1.17 scratch 伸ばした指の先で
bad1.19 gurgleTwo 口の中で水が鳴る
bad1.20 farDoor 戸が閉まる
bad1.21 tiptoe+cough 遠ざかる足音。水の中から咳払い
bad1.24 scrape 傘の先が爪に当たる
bad1.28 drain 溝に水が引く
bad1.30 latch 鍵が回る
bad1.36 palm タイルをたたく音
bad2.3 glassNail ガラスの縁で爪が鳴る
bad2.10 wipe 曇ったガラスをぬぐう
bad2.12 approach 石段を上がってくる足音
bad2.14 tapglass ガラスの内側から
bad2.15 dripPair 雨だれの間から自分の声
bad2.18 telephoneDrop タイルの継ぎ目を越える
bad2.20 cloth 衣擦れ
bad2.23 edgeSteps 石段を2段、足音が下りる
bad2.25 yelp 耳もとで、甲高い犬の鳴き声
bad2.28 singleMetal 金具に、こつ
bad2.29 whisper さっきと同じ私の声
bad2.30 dripPair+heelTap 雨だれが2つ。石段を下りる足音がもう1つ
bad3.7 cough 声のあとで、ごろっ
bad3.9 gravel 小石が落ちる
bad3.11 rockfall 岩が浮く
bad3.12 rock 岩の重みがのしかかる
bad3.14 spill 足もとの水が穴へ走る
bad3.16 singleMetal 背中で鉄を打つ音
bad3.17 singleMetal 背後で乾いた金属音
bad3.21 rock 籠から石が落ちる
bad3.22 lastGrain+lastGrain+clink 管の奥で、ぴちゃ、ぴちゃ。ちん。
bad3.26 inhale+echoRock 息を吸うと、管が響く
bad3.30 cough 水が喉につかえる
bad4.2 paper 名簿の下端を伸ばす
bad4.8 paper 濡れた紙を剥がす
bad4.11 publicCut 正午のチャイムが1音で止まる
bad4.14 pencil+pencil 紙を鉛筆でぐるぐるとなぞる
bad4.15 paper 紙に穴があく
bad5.4 radio 屋外放送から返事
bad5.5 cloth タオルを振る
bad5.7 singleMetal 取っ手だけが鳴る
bad5.8 -
bad5.9 -
bad5.11 glassNail ブリキの縁に爪が当たる
bad5.12 singleMetal 歯がブリキの縁に当たる
bad5.13 singleMetal+radio 金属の音に続き、スピーカーから私の声
bad6.4 ceramic 傘の骨がかめをこする
bad6.9 static 側溝から、かすれた音
bad6.12 snapKey+grateBreath 傘の骨が網に掛かる。足もとから、ひゅっ
bad6.17 singleBubble 網の下で泡がはじける
bad6.19 ceramic 青いかめが倒れる
bad6.20 jarBreath かめの中で、ひゅっと息を吸う
bad6.21 clothPop ぽん、と布が抜ける
bad6.22 seep かめの中で水が動く
bad6.23 flood 水が戸を押し流す
bad6.24 timeAlert 水中で腕時計が正午を知らせる
bad7.2 suction 濡れた紙が胸に張りつく
bad7.6 wood+whisper 橋がきしみ、頭の上から声がする
bad7.11 suction 濡れた写真がはがれる
bad7.13 paper+wood 写真が手すりを打つ
bad7.16 collapse+timeAlert 枝が抜け、水中で腕時計が鳴る
bad8.1 drip しずくが膝に落ちる
bad8.3 insects+drip 窓の外の虫の声としずくが落ちる音
bad8.4 snapKey 鏡のふたを開ける
bad8.8 spill 口から水がこぼれる
bad8.18 spill 水が手のひらに当たる
bad8.29 underwater 胸に水が入る
bad9.1 rub 紐が襟を滑る
bad9.5 shortExhale 耳の後ろで息
bad9.6 heelTap 札が平らにタイルを打つ
bad9.7 incomingCall+rattle ベルに引き出しの金具の震えが重なる
bad9.13 wetStep+floorStep 膝がタイルに当たる
bad9.18 wetStep 1段目
bad9.19 drip 2段目
bad9.21 breath 唇のすぐそば
bad9.24 cup 傘立てが鳴る
bad9.30 rock ボタンが石に当たる
bad9.32 buzz スマホが鳴る
bad9.33 buzz もう一度、スマホが鳴る
bad10.1 tapClose きっ
bad10.3 singleBubble 鼻先から泡が離れる
bad10.5 underwater 水越しの雨
bad10.11 tapOpen 喉から、きゅっ
bad10.16 glassNail 爪が引っかかる
bad10.17 inhale 息をこらえる
bad10.19 scratch 穴の縁でこすれる音
bad10.20 gurgleTwo 泡が2つ
bad10.23 - 金具から手を離す
bad10.24 scratch 手を離したのに、すぐそばで
bad10.25 gurgleTwo もう一度、泡が2つ
bad10.33 tapOpen 口から、きゅっ
bad11.2 rub 糸が張る
bad11.4 shortExhale 生ぬるい寝息
bad11.8 pillowSeeds 枕が耳もとで鳴る
bad11.14 sniff ぷすっ、と鼻から息
bad11.15 signal 寝息が2つ。間をおいて1つ
bad11.16 pawSignal 土間の爪が2打、間を置いて1打
bad11.25 tiptoe 足音が台所へ向かう
bad11.26 twoBreaths 短い寝息を2つ。間が空く
bad11.27 pawTwo 爪が2度鳴る
bad11.28 farSniff 台所で、ぷすっ
bad11.31 pawLast 台所の前で3つ目
bad11.33 breath ひときわ大きな寝息
bad12.1 wrap+spill ばさっ。水がはねる
bad12.5 cough 戸外で、こほん
bad12.8 rub 靴底が溝をこする
bad12.14 inhale 同じところで吸う息
bad12.16 drip+bareAndTabi 水音のあと、足音が重なる
bad12.21 inhale 台所で息を吸う
bad12.22 wood 戸が勢いよく滑る音
bad12.23 snapKey 戸の隙間で、ぷつ
bad12.30 rightCough 右耳のすぐそばで咳が1度
bad12.36 inhale ガラスの向こうで息を吸う
bad13.4 gravel しずくの中から石を踏む音
bad13.5 gravel 石を踏む音が重なる
bad13.7 floorStep 板を踏む音に変わる
bad13.8 floorStep 板を踏んで止まる
bad13.10 floorStep+heelTap 板の音のあとで、タイルを1度たたく
bad13.14 spill 長靴の中へ水が入る
bad13.15 singleBubble 膝の下でしずくが潰れる
bad14.9 seep 襖の溝を水が伝う
bad14.11 cloth 母の袖がこすれる
bad14.17 whisper 襖の奥から
bad14.23 cloth 耳もとで母の袖がこすれる
bad14.24 inhale 襖の奥で吸う息
bad14.26 inhale 胸いっぱいに息を吸う
bad14.28 tiptoe 廊下を進む足音
bad14.29 wood 襖が閉まる`);
function keyOf(x=state){return x.id+(/\d$/.test(x.id)?'.':'')+(x.ptr+1)}
function getCue(x=state){
 const k=keyOf(x), pair=cueSheet[k];
 if(k==='kitchen1'&&x.flags.quiltLeft)return ['wood+quiltCut','戸に挟まれ、短く声が切れる'];
 if(k==='bad14.19'&&x.flags.asleep)return ['tail+laughUnder','聞き覚えのある、ぱたん。布にこもった笑い声'];
 if(['mom6','bad14.19','another1'].includes(k))return x.flags.asleep?['tail+laughUnder','タイルを打つ尾と、布団の中の笑い声']:['dragPillow','枕を引く、ざりっという音'];
 if(pair)return pair;
 const {who}=unpack(scenes[x.id].pages[x.ptr],x);
 if(/放送/.test(who))return ['radio','拡声器から'];
 if(/電話|管の声/.test(who))return ['line',who==='管の声'?'管の奥から':'受話口から'];
 if(/の声|布団の中|雨宿りの客|外の私/.test(who))return ['whisper',''];
 return ['',''];
}
let soundsQueued=[];
function quiet(){
 soundsQueued.forEach(clearTimeout);soundsQueued=[];foley.stop();
}
const timedSequences={
 ring3:[['incomingCall',0],['incomingCall',545],['incomingCall',1465]],
 twoBreaths:[['shortExhale',0],['shortExhale',248]],
 'static+rattle':[['static',0],['rattle',447]],
 'cloth+scratch':[['cloth',0],['scratch',522]],
 'wood+whisper':[['wood',0],['whisper',452]],
 'singleMetal+radio':[['singleMetal',0],['radio',419]],
 'dripPair+heelTap':[['dripPair',0],['heelTap',720]],
 'tapOpen+wash+tapClose':[['tapOpen',0],['wash',149],['tapClose',548]],
 'pump+tapClose':[['pump',0],['tapClose',521]],
 'tapOpen+tapClose+pump':[['tapOpen',0],['tapClose',257],['pump',340]],
 'scratch+gurgleTwo':[['scratch',0],['gurgleTwo',864]],
 'wash+claw+teaStop':[['wash',0],['claw',414],['teaStop',510]],
 'claw+teaStop':[['claw',0],['teaStop',128]],
 'clink+claw':[['clink',0],['claw',121]],
 'clink+clink':[['clink',0],['clink',612]],
 'wood+quiltCut':[['wood',0],['quiltCut',221]],
 'breathPipe+breathPipe':[['breathPipe',0],['breathPipe',942]],
 'engineOff+rock+rock':[['engineOff',0],['rock',656],['rock',1017]],
 'breath+wood':[['breath',0],['wood',1290]],
 'incomingCall+rattle':[['incomingCall',0],['rattle',59]],
 'wetStep+floorStep':[['wetStep',0],['floorStep',188]],
 'collapse+timeAlert':[['collapse',0],['timeAlert',692]],
 'floorStep+heelTap':[['floorStep',0],['heelTap',378]],
 'ringback+ringback':[['ringback',0],['ringback',695]]
};
function perform(cue,preview=false){
 if(!cue||cue==='-'||!prefs.sound||document.hidden)return;
 const sequence=timedSequences[cue]||cue.split('+').map((name,i)=>[name,i*385]);
 sequence.forEach(([name,t],i)=>{
  const play=()=>{
   if(!prefs.sound||document.hidden)return;
   if(preview)foley.listen(name,i>0);else if(!sheet.open)foley.play(name)
  };
  if(!t)play();else soundsQueued.push(setTimeout(play,t));
 });
}
// Protect the last impact of a clue from a quick next-page tap. Do not make
// silent readers wait for playback. Modal controls and the audio toggle stay available.
const evidenceMs={
 keyThree:795,ring3:1840,insideDoor:904,cough:642,approach:910,signal:1120,shortExhale:244,breathPipe:876,
 scratch:873,pipeTwice:706,pawSignal:1040,pairedSleep:1330,
 slipClose:680,floorSlip:680,receiverBreath:1170,grateBreath:662,jarBreath:742,clothPop:338,paper:618,bucketRun:1010,quiltEcho:641,
 wiper:1310,twoBreaths:865,claw:392,tail:343,engineOff:612,sole:1050,
 telephoneDrop:503,edgeSteps:492,pump:524,callerCough:258,dragPillow:679
};
function protectCue(cue,started=performance.now()){
 if(!cue||cue==='-'||!prefs.sound||typeof until==='undefined')return;
 const seq=timedSequences[cue]||cue.split('+').map((name,i)=>[name,i*385]);
 const ms=Math.max(evidenceMs[cue]||0,...seq.map(([name,at])=>at+(evidenceMs[name]||232)));
 until=Math.max(until,started+ms);
}
// The village rain and the protagonist's ability to hear it are separate.
// At the bucket, her hearing can be taken away while rain is still falling.
function fallingRain(x){
 if(!x||app.dataset.mode==='home')return true;
 const {id,ptr}=x,p=ptr+1;
 if(id==='truck')return p<27;
 if(id==='mountain')return p<13;
 return !['bad3','bad8','tell','lost','calls','mom','town','homeAgain','years','echo','vow','remember','another','keep','confide','bad14'].includes(id)
}
function ambience(){
 if(app.dataset.mode==='home')return .21;
 if(app.dataset.mode!=='play'||!state||!fallingRain(state))return 0;
 const {id,ptr}=state,k=keyOf(),p=ptr+1;
 if(turning.hush||k==='bad10.23'&&state.done||['turn2','turn3','address9','bad2.20'].includes(k))return 0;
 if(id==='liar'&&p>=3||id==='liar2'||id==='bad5')return 0;
 if(id==='god'&&p>=48&&p<59)return .066;
 if(k==='outside9'||k==='run13'||k==='run15'||k==='phone2'||k==='bad6.12'||k==='bad6.20')return .036;
 if(k==='porch3'||k==='porch4'||id==='closeWindow'&&p>=2&&p<7)return .025;
 if(k==='recall2'||k==='past18')return .16;
 if(id==='truck')return .094;
 if(['wellCheck6','bad2.14','flood1','bad10.5'].includes(k))return .012;
 if(k==='hot7'||k==='spring16'||id==='dig'&&p>=36&&p<39||id==='stay'&&p>=14&&p<=15||id==='god'&&p===86)return .215;
 if(id==='bad10'||id==='lock'&&p>=21||id==='bad1')return .019;
 if(['start','quilt','sleep','morning','bad11','story','stay','bad2'].includes(id))return .058;
 return (activeSet?[frontView,porchView,'house-downhill-still'].includes(activeSet.base):exposed.has(placeArt))?.218:.085;
}
