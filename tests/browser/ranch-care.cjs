// Requires Playwright + Chromium. Run node tests/browser/ranch-care.cjs [checkout]
// CHROMIUM_PATH optionally points to a system Chromium. No live site or existing saves are used.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));

async function start(browser, touch = false) {
  const page = await browser.newPage({
    viewport: touch ? { width: 844, height: 390 } : { width: 1366, height: 768 },
    isMobile: touch, hasTouch: touch, reducedMotion: 'reduce', serviceWorkers: 'block'
  });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', e => { console.error(e.stack); errors.push(e.message); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const file = path.join(root, url.pathname);
    if (url.origin !== 'http://localhost' || !file.startsWith(root + path.sep) ||
        !fs.existsSync(file) || route.request().resourceType() === 'media') return route.abort();
    return route.fulfill({path:file});
  });
  await page.goto('http://localhost/index.html');
  const ok = await page.evaluate(() => {
    const F = window.FarmModel, s = F.newGame();
    const r=GardenRanch.st(s);
    Object.assign(s.flags,{introSeen:true,firstCampSeen:true});
    Object.assign(s,{minutes:630,day:2,weather:'clear'});
    Object.assign(s.player, { x: 27.5 * F.TILE, y: 34 * F.TILE, face: 'up' });
    s.inventory.fiber = 10;
    Object.assign(r, {
      coop: 1, barn: 1, clean: { coop: 47, barn: 65 },
      animals: ['hen','duck','cow','goat'].map((kind,i) => ({ name: '동물' + i, kind })),
      loot: { coop: ['egg','large_egg','duck_egg','duck_feather'], barn: [] }
    });
    GardenContent.ensure(s);
    return F.saveSlot(s,1).ok;
  });
  assert(ok);
  const act = sel => touch ? page.locator(sel).tap() : page.locator(sel).click();
  await act('#continueBtn');
  await act('[data-slot-load="1"]');
  await page.waitForFunction(() => window.GardenScene?.state() && document.querySelector('#startScreen.hidden'));
  await page.waitForTimeout(1350);
  await page.waitForFunction(() => !GardenScene.busy() && !!GardenContent.RANCH.img('ranch-care.webp'));
  return { page, errors };
}

async function exercise(browser, mode) {
  const touch = mode === 'touch';
  const { page, errors } = await start(browser, touch);
  const state = () => page.evaluate(() => {
    const s = GardenScene.state(), r = s.content.ranch;
    return {
      inventory: s.inventory, clean: r.clean, rp: s.player.rp, water: r.water, loot: r.loot.coop,
      fed: r.animals.map(a => a.fedDay === s.day), frames: GardenRanch.careSpots(s).map(o => o.frame)
    };
  });
  async function use(frame, house = 'coop') {
    await page.evaluate(({frame,house}) => {
      const s = GardenScene.state(), spot = GardenRanch.careSpots(s).find(o => o.house === house && o.frame === frame);
      if (!spot) throw Error('missing frame ' + frame);
      Object.assign(s.player, { x: spot.x, y: spot.y + 38, face: 'up' });
    }, {frame,house});
    await page.waitForTimeout(400);
    const {x,y} = await page.evaluate(({frame,house}) => {
      const s = GardenScene.state(), r = GardenScene.renderer;
      const o = GardenRanch.careSpots(s).find(o => o.house === house && o.frame === frame);
      const p = r.worldToScreen(o.x, o.y), b = document.getElementById('world').getBoundingClientRect();
      return {
        x: b.left + (p.x + (r.bShiftX||0)) * b.width / r.width,
        y: b.top + (p.y + (r.bShiftY||0) - (o.size > 40 ? 16 : 10) * (p.scale || r.scale || 1)) * b.height / r.height
      };
    }, {frame,house});
    if (mode === 'keyboard') await page.keyboard.press([4,5,6].includes(frame) ? 'c' : 'x');
    else if (touch) await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y, {button: [4,5,6].includes(frame) ? 'left' : 'right'});
    await page.waitForTimeout(250);
  }
  const before = await state();
  await use(0);
  assert.deepEqual((await state()).fed, [true,true,false,false]);
  assert.equal((await state()).inventory.fiber, 8);
  await use(1);
  assert.equal((await state()).inventory.fiber, 8);
  await use(2);
  assert.equal((await state()).water.coop, 2);
  assert((await state()).frames.includes(3));
  await use(7);
  assert.equal((await state()).rp, before.rp - 1);
  assert.deepEqual((await state()).clean, { coop: 100, barn: 65 });
  for (const [frame,id] of [[4,'egg'],[4,'large_egg'],[5,'duck_egg'],[6,'duck_feather']]) {
    await use(frame);
    assert.equal((await state()).inventory[id], 1, id);
  }
  assert.deepEqual((await state()).loot, []);
  await use(0, 'barn');
  await use(2, 'barn');
  await use(7, 'barn');
  const after = await state();
  assert.equal(after.inventory.fiber, 6);
  assert.equal(after.water.barn, 2);
  assert.equal(after.clean.barn, 100);
  assert.deepEqual(after.frames, [1,3,1,3]);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('Backyard ranch care passed:', mode);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']
  });
  try {
    for (const mode of ['mouse','touch','keyboard']) await exercise(browser, mode);
  } finally { await browser.close(); }
})();
