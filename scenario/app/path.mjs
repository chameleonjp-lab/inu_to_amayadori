// 試し読み専用。台本や前のページの記録を変更せず、外部には接続しない。
// 「次へ」で世話を終えた扱いにする。世話を選んだ時点では加点しない。
const picked = new Set(["flood", "spring", "faith", "bye", "computer"]);
const picks22 = new Set(["flood", "spring", "bowl", "bye"]);
const finite = value => Number.isFinite(Number(value)) ? Number(value) : 0;
export const scoreLimit = scene => scene?.edition >= 22 ? 9 : 10;
const clamp = (scene,value) => Math.min(scoreLimit(scene), Math.max(0, finite(value)));
const usable = item => typeof item?.to === "string" && item.to.trim() !== "";
function normalize(item) {
  const row = typeof item === "string" ? {to:item} : item;
  return {...row, label:row?.label ?? "次へ", flag:row?.flag || "", points:finite(row?.points)};
}

// real.json は通常の選択肢を choices と go の両方に収録。編集時は choices が優先。
// 得点分岐は書き出された式を実行せず、対応する比較と遷移先だけを読み取る。
const scoreGate = /^\s*score\s*=>\s*score\s*>=\s*(\d+)\s*\?\s*['"]([\w-]+)['"]\s*:\s*['"]([\w-]+)['"]\s*$/;
export function options(scene, state) {
  if (!scene) return [];
  const list = [];
  if (scene.fallback && state?.flags?.missingTurn) return [normalize({to:scene.fallback,label:'画像の代替説明'})];
  const choiceList = Array.isArray(scene.choices) ? scene.choices : scene.go;
  if (scene.inspect) list.push({...normalize(scene.inspect), inspect:true});
  if (Array.isArray(choiceList)) {
    choiceList.forEach((item, choiceIndex) => list.push({...normalize(item), choiceIndex}));
  } else if (typeof choiceList === "string") {
    const gate = choiceList.match(scoreGate);
    if (gate) {
      const threshold = Number(gate[1]);
      list.push({...normalize(clamp(scene,state?.score) >= threshold ? gate[2] : gate[3]), threshold});
    } else if (!choiceList.includes("=>")) {
      list.push(normalize(scene.nextLabel?{to:choiceList,label:scene.nextLabel}:choiceList));
    }
  } else if (choiceList && typeof choiceList === "object") {
    list.push(normalize(scene.nextLabel?{to:choiceList,label:scene.nextLabel}:choiceList));
  }
  return list.filter(usable);
}

function advance(scene, state, row) {
  const flags = {...state?.flags};
  if ((scene.edition>=22?picks22:picked).has(scene.id) && Number.isInteger(row.choiceIndex)) {
    flags[scene.id + "Pick"] = row.choiceIndex;
  }
  if (scene.edition>=22 && scene.id==='remember') {
    delete flags.awake
    delete flags.asleep
  }
  if (row.flag) flags[row.flag] = true;
  return {id:row.to, score:clamp(scene,clamp(scene,state?.score) + row.points), flags};
}

// 不正な選択と終了時は null。操作列は毎回その場で作り、編集中の遷移先・点数を反映する。
export function step(scene, state, optionIndex = 0) {
  if (!Number.isInteger(optionIndex) || optionIndex < 0) return null;
  const row = options(scene, state)[optionIndex];
  return row ? advance(scene, state, row) : null;
}

// 文章が変更されても選び分けられるよう、条件は台詞の内容と切り離す。
// 戻り値は lines の添字。ページ番号 p は原稿内の 1 始まりの番号。
function lineIndex(id, p, state) {
  const f = state?.flags ?? {};
  switch (id) {
    case "food": return f.tagBack ? 0 : 1;
    case "camera":
    case "map": return f.pc ? 0 : 1;
    case "morning": return f.bed ? 0 : 1;
    case "kitchen": return f.quiltLeft ? 0 : 1;
    case "pour":
    case "faith":
    case "homeAgain": return f.rice ? 1 : 0;
    case "bye":
      if (p === 7) return f.rice ? 1 : 0;
      return f.tea ? 0 : 1;
    case "work":
    case "bad5": return f.tea ? 0 : 1;
    case "forgot": return f.byePick === 1 ? 0 : 1;
    case "god":
      if (p === 5) return f.faithPick === 1 ? 1 : f.faithPick === 0 ? 0 : 2;
      return f.springPick === 0 ? 0 : 1;
    case "believe":
      return f.listenAfraid || state?.trail?.findLast?.(x => x.id === "god")?.c === 1 ? 1 : 0;
    case "resident":
      if (p === 2) {
        if (f.tea && !f.rice) return 0;
        if (f.rice) return 2;
        if (f.towel) return 1;
        if (f.bed) return 3;
        return f.pc ? 4 : 5;
      }
      if (p === 4) return !f.rice ? 0 : !f.tea ? 2 : !f.towel ? 3 : 1;
      return f.rice && f.tea && f.towel ? 1 : 0;
    case "gift":
      // 旧台本の予備の台詞は7点以上の経路に出ないため real.json の収録外。
      if (f.tea && !f.rice) return 0;
      if (f.towel) return 1;
      return f.rice ? 2 : 0;
    case "calls": return Math.abs(finite(f.plateAngle)) % 360 > 0 ? 1 : 0;
    case "mom":
    case "bad14": return !f.awake && f.asleep ? 1 : 0;
    case "bad6": return (state?.river ?? f.river) ? 1 : 0;
    default: return 0;
  }
}
export function variant(scene, page, state) {
  if (!(page?.lines?.length > 1)) return 0;
  if(scene.edition>=18){
    const f=state?.flags||{};
    if(scene.edition>=22){
      if(scene.id==='resident')return f.springPick===2?0:f.floodPick===1?1:!f.tea?2:!f.pc?3:f.bowlPick===2?4:5;
      if(scene.id==='gift')return f.towel?0:f.rice?1:f.tea?2:3;
      if(scene.id==='bowl')return f.rice?1:0;
    }
    if(scene.id==='resident')return f.springPick===2?0:f.floodPick===1?1:!f.tea?2:!f.pc?3:f.faithPick===2?4:5;
    if(scene.id==='gift')return f.towel?0:f.rice?1:2;
    if(scene.id==='another')return f.asleep?1:0;
    if(scene.id==='homeAgain')return f.rice?0:1;
    if(scene.id==='bye')return f.tea?0:1;
  }
  const i = lineIndex(scene?.id ?? page.id, Number(page.p), state);
  return i < page.lines.length ? i : 0;
}

// 遷移先を決める変数は場面と好感度のみ。台詞用フラグは経路にそのまま残す。
// 既訪問の組み合わせを繰り返さない。小数の点数や循環を含む編集中の台本にも上限を置く。
export function pathTo(scenes, targetId) {
  if (!Array.isArray(scenes)) return [];
  const byId = new Map(scenes.filter(s => s?.id).map(s => [s.id, s]));
  if (!byId.has(targetId)) return [];
  const queue = [], seen = new Map();
  const limit = Math.max(32, byId.size * 32);
  function enqueue(state, parent) {
    if (queue.length >= limit || !byId.has(state.id)) return;
    let scores = seen.get(state.id);
    if (!scores) seen.set(state.id, scores = new Set());
    if (scores.has(state.score)) return;
    scores.add(state.score);
    queue.push({state, parent});
  }
  // orient は読み込み時の予備。remember は初夜の記録を補う別編の入口。
  // 通常の生還後は初夜の返事を引き継ぎ、another から直接開始できる。
  const missing = targetId === "orient" && byId.get('outside')?.fallback === "orient";
  enqueue({id:"start", score:0, flags:missing?{missingTurn:true}:{}}, null);
  if (targetId === "orient" && !missing) enqueue({id:"orient", score:0, flags:{}}, null);
  if (byId.get(targetId).group===3 || ["remember","another","keep","confide","bad14"].includes(targetId)) {
    enqueue({id:"remember", score:0, flags:{}}, null);
    if (!byId.has("remember")) enqueue({id:"another", score:0, flags:{awake:true}}, null);
  }
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const node = queue[cursor], state = node.state;
    if (state.id === targetId) {
      const path = [];
      for (let t = node; t; t = t.parent) path.push(t.state);
      return path.reverse();
    }
    const scene = byId.get(state.id);
    for (const row of options(scene, state)) enqueue(advance(scene, state, row), node);
  }
  return [];
}

// 15から続けて読む時だけ初夜の返事を持ち越す。別編だけを開く時は読者が指定する。
export function sideStoryFrame(state){
 const flags=state?.flags||{}
 const reply=flags.awake?'awake':flags.asleep?'asleep':null
 return {idx:0,path:[{id:'remember',score:0,flags:reply?{[reply]:true}:{}}]}
}

// 小説版は場面をまたいでも、読者の判断が要るところまで続けて表示する。
export function passage(map,frame){
 const path=[...frame.path], parts=[], visited=new Set()
 let first=true
 while(true){
   const state=path.at(-1), s=map[state.id]
   const index=first ? frame.idx : 0
   const plate=s.id==='start'?s.pages.findIndex(p=>p.action?.includes('皿の縁')):-1
   const dish=plate>=index && state.flags.plateAngle===undefined
   visited.add(s.id)
   parts.push({s,state,index,pages:s.pages.slice(index,dish?plate+1:undefined)})
   const opts=options(s,state)
   if(dish||s.end||s.choices?.length||opts.length!==1||!map[opts[0].to]||visited.has(opts[0].to))
     return {path,parts,s,state,opts,dish,plate}
   path.push(step(s,state,0))
   first=false
 }
}
