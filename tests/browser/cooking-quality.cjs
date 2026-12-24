// Run node tests/browser/cooking-quality.cjs [checkout] with Playwright and Chromium.
// Each case loads a temporary local save. No external requests, assets or live game data.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const jam = '[data-cooksel="jam"]';

async function exercise(browser, { label, berries, levels, full = false, touch = false }) {
  const viewport = touch ? {width:844,height:390} : {width:1366,height:768};
  const page = await browser.newPage({ viewport, isMobile:touch, hasTouch:touch, serviceWorkers:'block', reducedMotion:'reduce' });
  const act = locator => touch ? locator.tap() : locator.click();
  const errors = [];
  page.on('pageerror', e => { console.error(e.stack); errors.push(e.message); });
  page.setDefaultTimeout(15000);
  try {
    await page.addInitScript(() => {
      localStorage.setItem('phantomhive-sound', 'off');
      localStorage.setItem('phantomhive-music', 'off');
    });
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = path.join(root, url.pathname);
      if (url.origin !== 'http://localhost' || !file.startsWith(root + path.sep) ||
          !/\.(js|css|html)$/.test(file) || /\/(rain-sound|step-sounds)\.js$/.test(file)) return route.abort();
      const policy = "default-src 'self' data: blob: 'unsafe-inline'; media-src 'none'; img-src data: blob:; font-src data:";
      return route.fulfill({path:file, headers:{'Content-Security-Policy':policy}});
    });
    await page.goto('http://localhost/index.html');
    assert(await page.evaluate(() => {
      const F = FarmModel, s = F.newGame();
      Object.assign(s.flags, {introSeen:true,firstCampSeen:true});
      Object.assign(s, {day:2, minutes:630, weather:'clear', mapId:'hall'});
      const stove = F.MAPS.hall.objects.find(o => o.kind === 'stove');
      Object.assign(s.player, {x:stove.x * F.TILE, y:stove.y * F.TILE + 24, face:'up'});
      GardenContent.ensure(s);
      return F.saveSlot(s,1).ok;
    }));
    await act(page.locator('#continueBtn'));
    await act(page.locator('[data-slot-load="1"]'));
    await page.waitForFunction(() => document.querySelector('#startScreen.hidden') && !GardenScene.busy());
    await page.evaluate(({berries,full}) => {
      const s = GardenScene.state(), F = FarmModel;
      s.inventory = {};
      ['strawberry','strawberry_prime','strawberry_gold'].forEach((id,i) => {
        if (berries[i]) s.inventory[id] = berries[i];
      });
      if (full) s.inventory.timber = (F.bagCapacity(s) - F.bagUsed(s)) * F.stackSize('timber');
    }, {berries,full});
    if (touch) await page.locator('#mobileAction').tap();
    else await page.keyboard.press('x');
    await act(page.locator(jam));
    const state = () => page.evaluate(() => {
      const s = GardenScene.state(), F = FarmModel;
      const r = F.RECIPES.jam;
      return {inventory:s.inventory, slots:F.bagUsed(s), capacity:F.bagCapacity(s), minutes:s.minutes, rp:s.player.rp, cooked:s.stats.cooked,
        levels:GardenVariety.dist(s,'bag','jam'), cost:r.rp, time:F.cookMinutes(s,r),
        fits:F.canFit(s,r.output,r.ingredients)};
    });
    const before = await state();
    const go = page.locator('.cw-go[data-craft="jam"]');
    const batch = page.locator('.cw-batch[data-craft="jam"]');
    const ui = { count:await page.locator('.cw-ings b').innerText(), enabled:await go.isEnabled(),
      text:await go.innerText(), batch:await batch.count() ? Number(await batch.getAttribute('data-servings')) : 0 };
    await act(page.locator('[data-cooktab="can"]'));
    ui.available = !!(await page.locator(jam).count());
    console.log(label, JSON.stringify({slots:before.slots, fits:before.fits, ...ui}));
    const n = Object.values(levels).reduce((sum,k) => sum + k, 0);
    assert.equal(before.slots === before.capacity, full);
    assert.equal(ui.count, berries.reduce((a,b) => a+b) + ' / 3');
    assert.equal(before.fits, n > 0);
    assert.equal(ui.enabled, n > 0);
    assert.equal(ui.available, n > 0);
    assert.equal(ui.batch, n > 1 ? n : 0);
    if (!n) {
      assert.match(ui.text, /가방/);
      const result = await page.evaluate(() => FarmModel.cookBatch(GardenScene.state(),'jam',1));
      assert.equal(result.status, 'bag-full');
      assert.deepEqual(await state(), before);
    } else {
      await act(page.locator(jam));
      await act((n > 1 ? batch : go));
      await page.locator('.cooking-fx.done').waitFor();
      await page.locator('.cooking-fx').waitFor({ state:'detached' });
      const after = await state();
      console.log(label, JSON.stringify({inventory:after.inventory, levels:after.levels, elapsed:after.minutes-before.minutes, spent:before.rp-after.rp}));
      assert.deepEqual(after.inventory, full ? {timber:before.inventory.timber, jam:n} : {jam:n});
      assert.deepEqual(after.levels, levels);
      assert.equal(after.minutes - before.minutes, n * before.time);
      assert.equal(before.rp - after.rp, n * before.cost);
      assert.equal(after.cooked - before.cooked, n);
      assert(after.slots <= after.capacity);
    }
    assert.deepEqual(errors, []);
    console.log('PASS', label);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, args:['--disable-gpu','--disable-dev-shm-usage']});
  console.log('Chromium', browser.version());
  try {
    for (const test of [
      { label:'regular', berries:[3,0,0], levels:{1:1} },
      { label:'prime', berries:[0,3,0], levels:{2:1} },
      { label:'gold', berries:[0,0,3], levels:{3:1} },
      { label:'mixed', berries:[1,1,1], levels:{3:1} },
      { label:'batch', berries:[2,2,2], levels:{2:1,3:1} },
      { label:'full-reuse', berries:[0,3,0], levels:{2:1}, full:true },
      { label:'full-block', berries:[0,4,0], levels:{}, full:true },
      { label:'touch-regular', berries:[3,0,0], levels:{1:1}, touch:true },
      { label:'touch-batch', berries:[2,2,2], levels:{2:1,3:1}, touch:true }
    ]) {
      try { await exercise(browser, test); }
      catch (e) { process.exitCode = 1; console.error('FAIL', test.label, e.message); }
    }
  } finally { await browser.close(); }
})();
