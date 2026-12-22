// Test a close notification arriving on either side of a resize. All network I/O is local.
const { chromium, webkit } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(process.env.GAME_ROOT || path.join(__dirname,'../dist'));
const out = process.env.EVIDENCE_DIR;
if(out) fs.mkdirSync(out,{recursive:true});
async function inspect(engine) {
  const b = await engine.launch({executablePath:engine===chromium ? process.env.CHROME : undefined});
  const results = { engine:engine.name(), version:b.version(), errors:[], decisions:[], visits:[] };
  try {
    const p = await b.newPage({viewport:{width:320,height:568},isMobile:true,locale:'ja-JP'});
    p.setDefaultTimeout(120000);
    p.on('pageerror',e=>results.errors.push(e.message));
    await p.route('**/*',route=>{
      const url=new URL(route.request().url());
      if (url.protocol==='blob:' || url.protocol==='data:') return route.continue();
      if (url.origin!=='https://example.invalid')return route.abort();
      const file=path.join(root,url.pathname);
      if (!file.startsWith(root+path.sep)||!fs.existsSync(file)) return route.abort();
      return route.fulfill({path:file});
    });
    await p.goto('https://example.invalid/index.html');
    await p.evaluate(async()=>{await document.fonts.ready;prefs.sound=false;prefs.soft=true;prefs.big=true;record=[15]});
    await p.addScriptTag({path:path.resolve(__dirname,'edition22/branch-fixtures.js')});
    await p.evaluate(()=>{
      window.restoreCase = async (id, i, command, when) => {
        qa.choose(id);
        const ctl=$('controls'), w=$('words'), expected=choices(cur(),state)[i].to;
        ctl.children[i].focus();
        $(command).focus();$(command).click();
        if(!sheet.open) throw Error('Dialog did not open');
        const closed=new Promise(resolve=>sheet.addEventListener('close',()=>resolve(),{once:true}));
        const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
        w.style.width='0px';
        app.style.height=app.clientHeight===568?'540px':'568px';
        fitLines();fitLines();
        if(!layoutPending)throw Error('Test requires an interrupted layout');
        $('closeModal').click();
        if(when==='frame')await frame();
        if(when==='closed')await closed;
        w.style.width='';fitLines();
        await closed;
        const index=[...ctl.children].indexOf(document.activeElement);
        const cursor=[...ctl.children].findIndex(x=>x.tabIndex===0);
        return {id,i,command,when,index,cursor,expected,ok:index===i&&cursor===i&&!sheet.open&&choosing};
      };
    });
    for(const command of ['settings','log']) {
      for(const key of ['Enter','Space']) {
        const sample=await p.evaluate(c=>restoreCase('food',1,c,'sync'),command);
        await p.waitForTimeout(500);
        const capture=stage=>out&&p.screenshot({path:path.join(out,engine.name()+'-'+command+'-'+key+'-'+stage+'.jpg'),type:'jpeg',quality:92});
        await capture('before');
        await p.keyboard.press(key);
        await p.waitForTimeout(400);
        sample.actual=await p.evaluate(()=>state.id);
        sample.key=key;
        sample.ok=sample.ok&&sample.actual===sample.expected;
        results.decisions.push(sample);
        await capture('after');
      }
    }
    for(const command of ['settings','log']) for(const timing of ['sync','frame','closed']) {
      const rows=await p.evaluate(async({command,timing})=>{
        const rows=[];
        for (const id of qa.branches) {
          const options=choices(scenes[id],qa.paths.get(id));
          for (let i=0;i<options.length;i++) rows.push(await restoreCase(id,i,command,timing));
        }
        return rows;
      },{command,timing});
      results.visits.push(...rows);
      console.log(engine.name(),command,timing,rows.length,'misplaced',rows.filter(r=>!r.ok).length);
    }
  }finally {
    if (out) fs.writeFileSync(path.join(out,engine.name()+'.json'),JSON.stringify(results,null,1));
    await b.close();
  }
  return results;
}
(async()=>{
  const results=[];
  for(const e of [chromium,webkit]) results.push(await inspect(e));
  for (const r of results) {
    assert.equal(r.errors.length,0);
    assert.equal(r.visits.length,366);
    assert.equal(new Set(r.visits.map(v=>v.id)).size,28);
    assert.equal(r.decisions.length,4);
    assert.equal([...r.visits,...r.decisions].filter(v=>!v.ok).length,0);
  }
})().catch(error=>{console.error(error);process.exitCode=1});
