// node checks/edition22/novel-test.mjs [path to the previous dist/edition22]
// Test data lives in memory. Optional old builds use their own save writer and
// validator, including the earlier setting for how to operate a picture.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const previous=process.argv[2],root=fileURLToPath(new URL('../../dist/edition22',import.meta.url));
const copy=x=>JSON.parse(JSON.stringify(x));
const slot='amayadori-player-22';
let serialized='';
const localStorage={
 getItem(k){return k===slot?serialized:null},
 setItem(k,value){assert.equal(k,slot);serialized=value}
};
function engine(directory,modern){
 const src=['manuscript','routes','play'].map(f=>readFileSync(resolve(directory,f+'.js'),'utf8')).join('\n');
 return vm.runInNewContext(src+`
   function write(x,main,soft){
    state=x;mainRun=main;record=[2,15];prefs.soft=soft;save();
   }
   function reopen(){
    state=null;mainRun=null;record=[];loadSave();
    if(!state)throw Error('Discarded an existing save');
    const first=${modern?'enterCut(state)':'false'};
    ${modern?'if(enterCut(state))throw Error("Second completion");save();':''}
    return {first,valid:validState(state),line:unpack(current()),rows:choices(cur(),state,prefs.soft)};
   }
   ({scenes,initial,choices,route,validState,write,reopen,unpack,variant})`,{
    localStorage,document:{getElementById:()=>({})},window:{}
   });
}
const source=engine(previous||root,false),reader=engine(root,true);
const markers=new Set(),plates=new Set(),orientations=new Set();
const revisedSpeakers={
 "tie.9": [
  "戸の外",
  "声"
 ],
 "broadcast.8": [
  "斜め向かいのおじさん",
  "屋外放送"
 ],
 "confide.14": [
  "私",
  "母"
 ],
 "bad4.12": [
  "斜め向かいのおじさん",
  "窓の向こうの声"
 ],
 "bad5.15": [
  "斜め向かいのおじさん",
  "おじさんの声"
 ],
 "bad6.10": [
  "斜め向かいのおじさん",
  "網の下の声"
 ],
 "bad6.15": [
  "斜め向かいのおじさん",
  "網の下の声"
 ],
 "bad6.18": [
  "斜め向かいのおじさん",
  "網の下の声"
 ],
 "bad6.25": [
  "斜め向かいのおじさん",
  "水の中の声"
 ],
 "bad10.9": [
  "戸の上の声",
  "外の私"
 ],
 "bad10.28": [
  "戸の上の声",
  "外の私"
 ],
 "mountain.14": [
  "管の声",
  "すぐそばの声"
 ],
 "shut.8": [
  "戸の外",
  "私の声"
 ],
 "tell.21": [
  "私",
  "運転手"
 ],
 "bad3.3": [
  "岩の奥の男",
  "声"
 ],
 "bad3.6": [
  "岩の奥の男",
  "石の下の声"
 ]
};
const revisedCuts={
 "turn.5": "ざりっ。隙間をのぞくと、濡れた石の上で犬が立ち上",
 "door.27": "爪の先が戸板を2度こすって",
 "bad2.14": "おじさんだ。私の声が届かなくても",
 "bad6.12": "笛みたいな息の音",
 "bad6.20": "今度はかめの中だ",
 "bad11.15": "次の息を吸うのに少しかかった",
 "tag.23": "連絡先なら、うちでいいか。ここなら私に知らせても",
 "well.4": "左手の指を、1本ずつ手首からほどいた。左手で布巾",
 "listen.3": "犬は窓の隙間に鼻を寄せた。小さく口を開けて、すぐ",
 "dig.21": "広報紙の折り目を伸ばして待っていると、スマホの写",
 "recall.2": "低い窓に近づくと、犬がいきなり私の左袖をくわえた",
 "bad3.26": "「ねえ、聞こえる？　誰もここへ来させないで！　代",
 "bad5.5": "棚のタオルをつかんで、引き返して、と大きく振った",
 "bad7.6": "頭の上で、きい、と橋板が鳴った。「そこにいるのか",
 "bad14.23": "この半年、ずっと、その顔をしてほしかった。母の手",
 "bad12.30": "こほん。やっとあの人も入れたんだ。ガラスの端へ目",
 "camera.10": "指を離すと、画面が明るくなった。",
 "bad12.22": "私の声が「みんな」と言った。続きが聞こえる前に、"
};
let pending=0,complete=0;
for(const soft of [false,true])for(const angle of [0,180])for(const position of [.23,.51,.77]){
 const main={...source.initial(),ptr:3,flags:{plateAngle:angle}};
 const queued=[source.initial(),source.initial('remember',{awake:true}),source.initial('remember',{asleep:true})];
 const seen=new Set();
 for(const cursor of queued){
  const {id,score,flags}=cursor,node=source.scenes[id];
  const signature=[id,score>=5,!!flags.asleep,!!flags.rice,!!flags.bed].join('/');
  if(seen.has(signature))continue;
  seen.add(signature);
  for(const [ptr,page] of node.pages.entries()){
   const current=reader.scenes[id].pages[ptr],k=id+'.'+(ptr+1);
   // Saves encode the page and the selected reading, not the literal dialogue.
   // The current text is independently checked against the studio archive.
   if(previous&&revisedSpeakers[k]){
    const [oldName,newName]=revisedSpeakers[k];
    assert.ok([oldName,newName].includes(page.lines[0][0]),k);
    assert.equal(current.lines[0][0],newName,k);
   }else assert.deepEqual(copy(current.lines.map(l=>l[0])),copy(page.lines.map(l=>l[0])),k);
   assert.equal(reader.variant(id,flags),source.variant(id,flags),k);
   assert.equal(!!current.cut,!!(page.cut||page.action),k);
   assert(!Object.hasOwn(current,'action'),k);
   if(!current.cut)continue;
   markers.add(k);
   for(const done of [false,true]){
    const saved={...copy(cursor),ptr,done};
    if(done&&k==='start.3')saved.flags.plateAngle=angle;
    if(done&&k==='god.54')saved.flags.basinX=position;
    assert(source.validState(saved),k);
    source.write(saved,saved.side?main:null,soft);
    const expected=JSON.parse(serialized);
    delete expected.prefs.tapMode;
    if(!done&&k==='start.3')expected.state.flags.plateAngle=0;
    if(!done&&k==='god.54')expected.state.flags.basinX=.51;
    expected.state.done=true;
    const before=copy(source.reopen()),after=copy(reader.reopen());
    assert(before.valid&&after.valid,k);
    assert.deepEqual(after.line,copy(reader.unpack(current,expected.state)),k);
    assert.equal(before.line.who,after.line.who,k);
    if(!previous||!revisedCuts[k])assert.deepEqual(after.line,before.line,k);
    else assert.ok(after.line.words.includes(revisedCuts[k]),k);
    if(id==='spring'){
     // The answer still remembers the same index, destination and score.
     assert.equal(before.rows[1].to,'curse');
     assert.equal(before.rows[2].to,'weather');
     assert.equal(after.rows[1].label,'「その朝も、岩を挟んで話したの？」');
     assert.equal(after.rows[2].label,'「その人、逃げられたよね？」');
     for(const ix of [1,2])before.rows[ix].label=after.rows[ix].label;
    }
    assert.deepEqual(after.rows,before.rows,k);
    assert.equal(after.first,!done,k);
    assert.deepEqual(JSON.parse(serialized),expected,k);
    const once=serialized;
    assert(!reader.reopen().first,k);
    assert.equal(serialized,once,k);
    assert(source.reopen().valid,k);
    if(k==='start.3'&&done)plates.add(angle);
    if(k==='god.54'&&done)orientations.add(angle+'/'+position);
    done?complete++:pending++;
   }
   if(k==='start.3')flags.plateAngle=angle;
   if(k==='god.54')flags.basinX=position;
  }
  source.choices(node,cursor,soft).forEach((_,i)=>queued.push(source.route(cursor,i,soft)));
 }
}
assert.equal(markers.size,85);assert.equal(plates.size,2);assert.equal(orientations.size,6);
assert.equal(pending,complete);
console.log({oldBuild:!!previous,pages:markers.size,pending,complete,records:pending+complete,orientations:orientations.size});

// Verify the order in which the player and protagonist learn each detail.
// History and the live page both call playerName and getCue.
{
 const read=id=>readFileSync(resolve(root,id+'.js'),'utf8');
 const d=read('direction'),p=read('play');
 const ctx=vm.createContext({});
 for(const n of ['manuscript','routes'])vm.runInContext(read(n),ctx);
 const f=vm.runInContext(d.slice(d.indexOf('const cueSheet='),d.indexOf('let soundsQueued='))+'\n'+
   p.slice(p.indexOf('function playerName'),p.indexOf('function render(delta'))+'\n({scenes,variant,getCue,playerName})',ctx);
 function reading(id,n,flags={}){
   const x={id,ptr:n-1,flags},lines=f.scenes[id].pages[n-1].lines;
   const [speaker,text]=lines[lines.length>1?f.variant(id,flags):0];
   return {who:f.playerName(x,speaker),text,cap:f.getCue(x)[1]};
 }
 for(const [where,[,name]] of Object.entries(revisedSpeakers)){
   const [id,n]=where.split('.');
   assert.equal(reading(id,+n).who,name,where);
 }
 const line=(id,n,flags)=>reading(id,n,flags).text;
 const cap=(id,n,flags)=>reading(id,n,flags).cap;
 for(const n of [10,11,12,13])assert.doesNotMatch(line('start',n)+cap('start',n),/爪|ノック|リズム|叩き方/);
 assert.match(line('outside',2),/そこのワンちゃん/);
 assert.doesNotMatch(line('turn',5)+cap('turn',5),/爪/);
 assert.equal(cap('tie',9),'水音に低い声が重なる');
 assert.match(line('tie',11),/唇.*閉じ/);
 assert.match(line('dig',15),/かな/);
 assert.match(line('thirst',3),/横にずれて/);
 assert.equal(line('caller',10),line('shut',8));
 assert.match(line('believe',5),/トマト/);
 assert.match(line('believe',7),/きゅうり/);
 assert.match(line('list',8),/トマト.*きゅうり/);
 assert.doesNotMatch([7,8,9].map(n=>line('list',n)).join(''),/欠け|差し歯/);
 assert.doesNotMatch(cap('phone',5),/長靴|引き戸/);
 assert.match(cap('bad14',19,{asleep:true}),/ぱたん/);
 assert.doesNotMatch(cap('bad14',19,{asleep:true}),/尾/);
 assert.match(cap('bad14',19,{awake:true}),/枕/);
 // The second review covers short routes, unknown speakers and interrupted actions.
 const cue=(id,n)=>f.getCue({id,ptr:n-1,flags:{}})[0];
 assert.match(line('bye',1),/昨夜.*脇の窓/);
 assert.doesNotMatch(line('bye',1),/もう1度|もう一度/);
 assert.match(line('recall',2),/窓から引き離した.*鉢が空/);
 assert.doesNotMatch(cap('dig',40),/石|岩/);
 assert.ok(line('stay',12).includes('おれの弁当だよ')&&line('stay',14).includes('おれの弁当だよ'));
 assert.doesNotMatch(line('bad2',5),/私が撮/);
 assert.doesNotMatch(line('believe',20),/窓の下/);
 assert.match(line('shut',2),/いるなら/);
 assert.match(line('story',8),/鉢を抱え.*犬と窓辺へ戻.*足もとに置/);
 assert.match(line('tell',21),/声.*捜し/);
 assert.match(line('confide',12)+line('confide',13),/手を引っ込めた.*母がスマホを引き寄せ.*ひっくり返/);
 assert.match(line('confide',15),/声を聞いた.*顔だって見た/);
 assert.doesNotMatch(line('tag',20),/また迷子/);
 assert.match(line('tie',7),/私を呼んで/);
 assert.match(line('bad9',26),/私を呼んで.*私が自分で答え/);
 assert.match(line('god',64)+line('god',65),/番台.*奥さんかい.*おじさん.*坂を上る/);
 assert.match(line('bad5',1),/貸してくれって/);
 assert.match(line('bad12',29),/当たったままの胸が、ゆっくり膨ら/);
 assert.match(line('bad10',27)+line('bad10',30),/暗く.*声.*布巾がめくれ/);
 assert.match(line('dig',39),/^名簿に載っていた人/);
 assert.match([8,9,10].map(n=>line('camera',n)).join(''),/裏返.*水の玉.*ふさいだ.*指を離す/);
 assert.match(line('keep',12),/襖をもう少し/);
 assert.equal(reading('bad3',3).who,'声');
 assert.doesNotMatch(cap('bad12',1)+cap('bad12',22),/傘|止ま/);
 assert.equal(cue('bad2',29),'whisper');
 assert.doesNotMatch(cap('bad2',29),/足音|雨だれ/);
 assert.equal(cue('bad2',30),'dripPair+heelTap');
 assert.match(cap('bad2',30),/雨だれが2つ.*足音がもう1つ/);
 assert.match(line('curse',4),/膝の横/);
 assert.match(line('bad4',6),/廊下.*向きかけた.*頬.*目が合ってから/);

 console.log('Checked narrator, captions, recollections and both pillow branches.');
}
