"""Compare the signed-off archive to *both* checkouts without using an importer.

python3 verify-source.py approved.scenario studio/public/edition22.json game/dist/edition22/manuscript.js
Requires Node for the two local route engines. No network, writes or browser.
"""
from collections import defaultdict
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
import sys
from zipfile import ZipFile


def check(actual, expected, where):
    if actual != expected:
        raise AssertionError(f"{where}: got {actual!r}, expected {expected!r}")


def read_text(entry):
    return "".join(block["text"] for block in entry)


archive, studio_path, script_path = [Path(x).resolve() for x in sys.argv[1:]]
with ZipFile(archive) as package:
    file = json.loads(package.read("manifest.json"))["files"][0]
    payload = package.read("data/project.json")
digest = sha256(payload).hexdigest()
check(digest, "5f8c05e679be8d7d52e728777081ba096710e7ae80c82f57cb58643be4bf66ad", "approved revision")
check((file["sha256"], file["byteSize"]), (digest, len(payload)), "manifest")
entities = json.loads(payload)["entities"]
by_id = {x["id"]: x for x in entities}
kind = defaultdict(list)
for ent in entities:
    kind[ent["kind"]].append(ent)

studio = json.loads(studio_path.read_text(encoding="utf8"))
check((studio["edition"], studio["sourceDigest"]), (22, digest), "studio origin")
edit = {s["id"]: s for s in studio["scenes"]}
script = script_path.read_text(encoding="utf8")
game = json.loads(re.search(r"const scenes\s*=\s*(\{.*\})\s*;\s*$", script, re.S).group(1))
scenes = {s["customValues"]["sceneKey"]: s for s in kind["scene"]}
check(len(studio["scenes"]), 117, "studio scenes")
check(set(edit), set(scenes), "studio IDs")
check(set(game), set(scenes), "game IDs")

# Page-level actions and the three completion records are separate in the archive.
actions = {}
for obj in kind["gameplay_spec"]:
    data = obj["data"]
    ident = by_id[data["sceneId"]]["customValues"]["sceneKey"]
    page = obj["customValues"].get("pageNumber")
    actions[ident, page] = dict(scene=ident, page=page, label=read_text(data["action"]),
                               issue=data["mechanic"], fix=data.get("intentionalDifference", ""),
                               test=read_text(data["tutorial"]))
check(len(studio["actions"]), 88, "studio actions")
for action in studio["actions"]:
    key = action["scene"], action["page"]
    check(action, actions[key], key)
check(len({(x["scene"], x["page"]) for x in studio["actions"]}), len(actions), "unique actions")
check({k for k, page in actions if page is None}, {"towel", "rice", "pour"}, "care")

pages = lines = variants = alternatives = 0
seen_cues = set()
terminals = {}
for k, scene in scenes.items():
    data, cv = scene["data"], scene["customValues"]
    a, b = edit[k], game[k]
    number = cv["endingNumber"]
    for site, row in (("studio", a), ("game", b)):
        check((row["id"], row["title"], row["day"], row["art"], len(row["pages"])),
              (k, scene["name"], cv["dayNumber"], cv["backgroundKey"], cv["pageCount"]), (site, k))
        if number is not None:
            check(row["go"], number, (site, k, "ending"))
            terminals[number] = k
        if number:
            check(row["end"][:2], [scene["name"], read_text(data["results"])], (site, k, "ending text"))
        else:
            check(row.get("end"), None, (site, k, "no ending"))
    page_lines = defaultdict(list)
    cues = {}
    for pos, line_id in enumerate(data["dialogueLineIds"]):
        line = by_id[line_id]
        info, content = line["customValues"], line["data"]
        page = info["pageNumber"]
        check((info["sceneKey"], info["variantIndex"]), (k, len(page_lines[page]) + 1), (k, page))
        page_lines[page].append(dict(who=by_id[content["speakerId"]]["name"],
                                     s=read_text(content["text"]), when=info["variantLabel"]))
        check(a["pages"][page-1]["pic"], info["referenceArt"], (k, page, "reference art"))
        for cue_id in content["cueIds"]:
            cue = by_id[cue_id]
            anchor = cue["data"]["anchor"]
            check((anchor["entityId"], anchor["blockId"]), (scene["id"], data["blockIds"][pos]), (k, page))
            cues[page] = (cue["customValues"]["soundKey"], cue["data"]["camera"])
            seen_cues.add(cue_id)
    for p in range(1, cv["pageCount"]+1):
        src = page_lines[p]
        ep, gp = a["pages"][p-1], b["pages"][p-1]
        check((ep["id"], ep["p"], ep["lines"]), (k, p, src), (k, p, "studio lines"))
        check(gp["lines"], [[x["who"], x["s"]] for x in src], (k, p, "game lines"))
        check((ep["sound"], ep["memo"]), cues.get(p, ("", "")), (k, p, "cue"))
        label = actions.get((k, p), {}).get("label", "")
        check(ep.get("action", ""), label, (k, p, "archived action"))
        check(gp.get("cut", False), bool(label), (k, p, "save boundary"))
        check("action" in gp, False, (k, p, "no instruction in game"))
        pages += 1
        lines += len(src)
        if len(src) > 1:
            variants += 1
            alternatives += len(src)

check((pages, lines), (2307, 2337), "pages & lines")
check(len(seen_cues), 158, "cue anchors")
check(terminals, {0:"keep", 15:"vow", **{i:f"bad{i}" for i in range(1,15)}}, "ending IDs")
print(f"Both match: 117 scenes / {pages} pages / {lines} lines / {alternatives} readings on {variants} variant pages / "
      "15 endings + keep / 85 automatic cuts / 0 player actions. Studio: 158 cues.", flush=True)

# Extract the original directed graph, not a copy of either app's routes.
edges = defaultdict(list)
for ent in kind["flow_edge"]:
    raw, data = ent["customValues"], ent["data"]
    k = raw["fromScene"]
    cond = data["condition"]
    condition = None
    if cond["op"] == "compare":
        condition = [by_id[cond["variableId"]]["data"]["key"], cond["comparator"], cond["value"]["value"]]
    else:
        check(cond, {"op":"constant", "value":True}, (k, "condition"))
    row = dict(to=raw["toScene"], priority=data["priority"], condition=condition,
               delta=raw["scoreDelta"], flags={}, label=data["label"])
    delta = 0
    for effect_id in data["effectIds"]:
        effect = by_id[effect_id]["data"]
        field = by_id[effect["targetId"]]["data"]["key"]
        value = effect["value"]["value"]
        if field == "trust":
            check(effect["operation"], "add", k)
            delta += value
        else:
            check(effect["operation"], "set", k)
            row["flags"][field] = value
    check(delta, row["delta"], (k, "scoreDelta"))
    edges[k].append(row)
for rows in edges.values():
    rows.sort(key=lambda x: -x["priority"])
check(len(kind["flow_edge"]), 136, "edges")
limits = next(obj["data"]["allowed"] for obj in kind["variable"] if obj["data"]["key"] == "trust")
check(limits, {"min":0,"max":9}, "trust limits")

# Run actual functions for both renderers. Node's VM values have different object prototypes.
node = r"""
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const [manifest,router,studio,reader]=process.argv.slice(1);
const read=path=>readFileSync(path,'utf8');
const game=runInNewContext(read(manifest)+'\n'+read(router)+'\n({scenes,initial,choices,route,variant})',{});
const manager=await import(pathToFileURL(reader));
const graph=JSON.parse(read(0));
const rows=JSON.parse(read(studio)).scenes;
const reached=new Set();
let transitions=0;
for(const scene of rows){
  const id=scene.id, node=game.scenes[id];
  for(let score=0;score<=9;score++)for(const missingTurn of [true,false]){
    const expected=(graph[id]||[]).filter(e=>{
      if(!e.condition)return true;
      const [key,op,n]=e.condition, v={missingTurn,trust:score}[key];
      assert.notEqual(v,undefined);
      return ({eq:v===n,ge:v>=n,lt:v<n})[op];
    });
    const input={...game.initial(id),flags:{missingTurn},score};
    const first=game.choices(node,input,missingTurn),second=manager.options(scene,input);
    for(const list of [first,second]){
      assert.equal(list.length,expected.length,id);
      expected.forEach((e,i)=>{
        const row=list[i];
        assert.equal(row.to,e.to,id);
        if(expected.length>1||e.delta)assert.equal(row.label,e.label,id);
        assert.equal(row.points??0,e.delta,id);
      });
    }
    expected.forEach((e,i)=>{
      for(const out of [game.route(input,i,missingTurn),manager.step(scene,input,i)]){
        assert.equal(out.id,e.to,id);
        assert.equal(out.score,Math.min(9,Math.max(0,score+e.delta)),id);
        assert.deepEqual({...out.flags},{missingTurn,...e.flags},id);
      }
      reached.add(id+'#'+e.priority);
      transitions++;
    });
  }
}
assert.equal(reached.size,136);
console.log('Both route engines: '+reached.size+' edges / '+transitions+' transitions each, all 10 trust scores and both image modes.');

// Use variant labels from the archive (compared above) to avoid assuming any
// shared index order between the game and the studio's novel reader.
const examples=[];
function test(flags,label){examples.push([flags,label]);}
for(const truth of [false,true]){
  test({tagBack:truth},truth?'札を調べて戻す':'札を調べない');
  test({pc:truth},truth?'キーを教えた':'ふたを閉じた');
  test({bed:truth},truth?'座布団':'敷物');
  test({quiltLeft:truth},truth?'布団から離れた':'調べずに戻った');
  test({rice:truth},truth?'握り飯':'茶碗');
  test({tea:truth},truth?'麦茶':'水');
  test({byePick:truth?1:2},truth?'雨のやんだ時刻':'今の村との関係');
  test({listenAfraid:truth},truth?'そばにいてほしい':'通してほしい');
  test({plateAngle:truth?180:0},truth?'皿を回した':'皿の向きはそのまま');
  test({awake:!truth,asleep:truth},truth?'もう寝ました':'まだ起きてるよ');
}
for(const towel of [false,true])for(const rice of [false,true])for(const tea of [false,true]){
  test({towel,rice,tea},towel?'タオル':rice?'タオルなし、握り飯':tea?'タオルと握り飯なし、麦茶':'新聞紙、茶碗、水');
}
for(const springPick of [0,1,2])for(const floodPick of [0,1])for(const tea of [false,true])
for(const pc of [false,true])for(const bowlPick of [0,1,2]){
  const label=springPick===2?'逃げたと決めた':floodPick===1?'前項以外で岩をのぞく':!tea?'上記以外で水を置く':
    !pc?'上記以外でふたを閉じる':bowlPick===2?'上記以外で窓を閉める':'上記のどれも選ばなかった';
  test({springPick,floodPick,tea,pc,bowlPick},label);
}
let readings=0,probes=0;
for(const scene of rows)for(const page of scene.pages){
  if(page.lines.length<=1)continue;
  page.lines.forEach(({when},idx)=>{
    const probesForLabel=examples.filter(([,label])=>label===when);
    assert(probesForLabel.length,when);
    for(const [flags] of probesForLabel){
      const context=scene.id+' '+page.p+' '+when+' '+JSON.stringify(flags);
      assert.equal(manager.variant(scene,page,{flags}),idx,'studio '+context);
      assert.equal(game.variant(scene.id,flags),idx,'game '+context);
      probes++;
    }
    readings++;
  });
}
assert.equal(readings,54);
console.log('All '+readings+' alternate readings selected by label, '+probes+' flag combinations per engine.');
// Starting from the true ending must not keep both answers after a re-selection.
const remembered=rows.find(s=>s.id==='remember');
for(const original of ['awake','asleep'])for(const [i,chosen] of ['awake','asleep'].entries()){
  const from=game.initial('remember',{[original]:true});
  for(const step of [game.route(from,i),manager.step(remembered,from,i)]){
    assert.deepEqual({...step.flags},{[chosen]:true});
    assert.equal(step.id,'another');
  }
}
console.log('Side story: both remembered answers and both re-selections matched.');
"""
subprocess.run(["node", "--input-type=module", "-e", node, str(script_path), str(script_path.with_name("routes.js")),
                str(studio_path), str(studio_path.parent.parent/"app/path.mjs")],
               input=json.dumps(edges), text=True, check=True)
