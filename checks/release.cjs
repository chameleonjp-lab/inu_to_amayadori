// Browser-level release check. Every URL is intercepted, including the counter.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit } = require('playwright');
const { existsSync } = require('node:fs');
const slug = 'inu_to_amayadori', site = 'https://chameleonjp.com/', game = site + slug + '/';
const source = path.resolve(__dirname, '../dist');
const lab = process.env.LAB_DIR || path.resolve(__dirname, '../../chameleonjp_lab');
const count = () => Object.keys(localStorage).filter(k =>
  k.startsWith('chameleonjp-lab:play-start-retained:v2:') && localStorage.getItem(k).includes('inu_to_amayadori')).length;
const buffered = () => Object.keys(localStorage).filter(k => k.startsWith('inu_to_amayadori:pending-start:1:')).length;
async function check(engine) {
  const browser = await engine.launch({executablePath:engine === chromium ? process.env.CHROME : undefined});
  try {
    const page = await browser.newPage({viewport:{width:402,height:874},hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(90000);
    const errors = [], posts = [];
    let block = false;
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const req = route.request(), u = new URL(req.url());
      if (u.protocol === 'blob:' || u.protocol === 'data:') return route.continue();
      if (u.pathname.startsWith('/rest/v1/rpc/lab_record_play_start')) {
        const payload = req.postDataJSON();
        posts.push({rpc:u.pathname.split('/').pop(),payload});
        return route.fulfill({json:payload.p_play_ids ?? true, headers:{'access-control-allow-origin':'*'}});
      }
      if (u.origin !== 'https://chameleonjp.com') return route.abort();
      const remote = u.pathname.startsWith('/chameleonjp_lab/');
      if (remote && block) return route.abort();
      const name = u.pathname.split('/').slice(2).join('/') || 'index.html';
      if (!/^[a-z0-9_.\/-]+$/i.test(name) || name.includes('..')) return route.abort();
      const file = path.join(remote ? lab : source, name);
      if (!existsSync(file)) {errors.push(name);return route.abort();}
      return route.fulfill({path:file,...(/\.m?js$/.test(file)?{contentType:'text/javascript'}:{})});
    });
    await page.goto(game);
    await page.locator('#new').waitFor();
    assert.equal(await page.evaluate(count),0);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),game);
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),game+'art/share.jpg');
    assert.equal(await page.evaluate(()=>document.querySelector('#app').classList.contains('warm')),true);
    await page.tap('#shareHome');
    assert.equal(new URL(await page.locator('#postX').getAttribute('href')).searchParams.get('url'), game);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    block = true;
    await page.tap('#new');
    await page.locator('#play').waitFor();
    assert.equal(await page.evaluate(buffered),1);
    assert.equal(await page.evaluate(count),0);
    block = false;
    await page.reload();
    await page.waitForFunction(()=>Object.keys(localStorage).some(k=>k.startsWith('chameleonjp-lab:play-start-retained:v2:')));
    assert.equal(await page.evaluate(count),1);
    assert.equal(await page.evaluate(buffered),0);
    await page.tap('#resume');
    await page.waitForTimeout(450);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(450);
    await page.tap('#settings');
    assert.equal(await page.locator('#sheet a.oldLink').first().getAttribute('href'),site+'chameleonjp_lab/');
    await page.tap('#return');
    await page.waitForTimeout(400);
    await page.tap('#new');
    await page.tap('#cancel');
    assert.equal(await page.evaluate(count),1);
    await page.waitForTimeout(400);
    await page.tap('#new');
    await page.tap('#yes');
    assert.equal(await page.evaluate(count),2);
    assert.equal(posts.length,0);
    await page.evaluate(()=>dispatchEvent(new Event('pagehide')));
    await page.waitForTimeout(1200);
    assert.equal(posts.length,1);
    assert.equal(posts[0].rpc,'lab_record_play_start_list_v1');
    const seen = posts[0].payload;
    assert.equal(seen.p_game_slug,slug);
    assert.deepEqual(Object.keys(seen).sort(),['p_game_slug','p_play_ids']);
    assert.equal(seen.p_play_ids.length,2);
    assert.equal(new Set(seen.p_play_ids).size,2);
    assert.equal(await page.evaluate(count),0);
    for (const old of [17,18]) {
      await page.goto(game+'edition'+old+'.html');
      await page.waitForTimeout(300);
      assert.equal(await page.locator('title').count(),1);
    }
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({engine:engine.name(),version:browser.version(),origin:game,offlineRecovered:1,
      newStarts:2,extraStarts:0,batchedRequests:1,queuedAfterAck:0,legacy:[17,18],errors}));
  } finally { await browser.close(); }
}
(async()=>{for (const engine of [chromium,webkit]) await check(engine)})().catch(e=>{console.error(e);process.exitCode=1});
