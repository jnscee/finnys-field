// node tests/browser/cellar-variety.cjs [checkout] (Playwright + Chromium, optional CHROMIUM_PATH)
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const origin = 'http://localhost', key = 'phantomhive-garden-autosave-v2';

async function load(browser, errors, raw) {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce', serviceWorkers: 'block',
    storageState: { cookies: [], origins: [{ origin, localStorage: raw ? [{ name: key, value: raw }] : [] }] }
  });
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url()), file = path.join(root, url.pathname);
    if (url.origin !== origin || !file.startsWith(root + path.sep) ||
        !/\.(html|js|css)$/.test(file) || !fs.existsSync(file)) return route.abort();
    const policy = "default-src 'self' data: blob: 'unsafe-inline'; img-src data: blob:; media-src 'none'; font-src data:";
    return route.fulfill({ path: file, headers: { 'Content-Security-Policy': policy } });
  });
  await page.addInitScript(() => {
    localStorage.setItem('phantomhive-sound', 'off');
    localStorage.setItem('phantomhive-music', 'off');
  });
  await page.goto(origin + '/index.html');
  if (!raw) await page.evaluate(() => {
    const s = FarmModel.newGame();
    s.flags.introSeen = true;
    FarmModel.normalize(s);
    GardenContent.ensure(s);
    s.inventory = { strawberry_prime: 4 };
    GardenVariety.setDist(s, 'bag', 'strawberry_prime', { 5: 4 });
    if (!FarmModel.saveSlot(s, 1).ok) throw Error('fixture save failed');
  });
  await page.locator('#continueBtn').click();
  await page.locator('[data-slot-load="' + (raw ? 'auto' : '1') + '"]').click();
  await page.waitForFunction(() => window.GardenScene?.state() && document.querySelector('#startScreen.hidden'));
  return page;
}

const read = page => page.evaluate(() => {
  const s = GardenScene.state();
  return { day: s.day, jobs: s.content.cellar.jobs, berries: FarmModel.owned(s, 'strawberry'),
    jam: GardenVariety.dist(s, 'bag', 'jam'), storedJam: GardenVariety.dist(s, 'c0', 'jam'),
    storedCheese: GardenVariety.dist(s, 'c0', 'cheese') };
});

// 클릭 중 기록된 자동 저장본만 새 컨텍스트에서 읽는다. 화면 종료 시의 재저장으로 오류가 가려지지 않게 한다.
async function clickAndLoad(browser, errors, page, button) {
  await page.evaluate(key => {
    const original = Storage.prototype.setItem;
    window.autoWrites = [];
    window.addEventListener('click', () => {
      Storage.prototype.setItem = function(k, v) {
        original.call(this, k, v);
        if (this === localStorage && k === key) window.autoWrites.push(v);
      };
    }, { once: true, capture: true });
    window.addEventListener('click', () => { Storage.prototype.setItem = original; }, { once: true });
  }, key);
  await button.click();
  const writes = await page.evaluate(() => window.autoWrites);
  assert.equal(writes.length, 1);
  const raw = JSON.parse(writes[0]).state;
  assert.equal(raw.content.variety.lv.bag?.strawberry_prime, undefined);
  const memory = await read(page);
  await page.close();
  const next = await load(browser, errors, writes[0]);
  const restored = await read(next);
  console.log(JSON.stringify({ writes: writes.length, memory, restored }));
  assert.deepEqual(restored, memory);
  return next;
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-gpu', '--mute-audio'] });
  console.log('Chromium', browser.version());
  const errors = [];
  try {
    let page = await load(browser, errors);
    const { day } = await read(page);
    await page.evaluate(() => GardenUI.open('panel:cellar'));
    const start = page.locator('[data-content="cellar:start:jam"]');
    const label = await page.locator('article').filter({ has: start }).locator('.cl-ing em').innerText();
    console.log('strawberry_prime Lv.5', label, 'enabled', await start.isEnabled());
    assert.equal(label, '4/4');
    assert(await start.isEnabled());
    page = await clickAndLoad(browser, errors, page, start);
    const empty = { berries: 0, jam: {}, storedJam: {}, storedCheese: {} };
    assert.deepEqual(await read(page), { ...empty, day, jobs: [{ p: 'jam', ready: day + 2, lv: 5 }] });
    await page.evaluate(() => {
      const s = GardenScene.state();
      FarmModel.sleep(s);
      FarmModel.sleep(s);
      GardenUI.open('panel:cellar');
    });
    page = await clickAndLoad(browser, errors, page, page.locator('[data-content="cellar:collect"]'));
    assert.deepEqual(await read(page), { ...empty, day: day + 2, jobs: [], jam: { 5: 2 } });
    console.log('PASS cellar: start → restore → sleep twice → collect → restore');

    // 세 칸 동시 수거. 기존 잼 묶음에 한 개만 들어가고, 남은 잼과 치즈는 보관함으로 간다.
    const n = await page.evaluate(() => {
      const s = GardenScene.state(), F = FarmModel, V = GardenVariety;
      const n = F.stackSize('jam') - 1;
      s.inventory = { timber: (F.bagCapacity(s) - 1) * F.stackSize('timber'), jam: n };
      V.setDist(s, 'bag', 'jam', { 5: n });
      s.storage.jam = 1;
      V.setDist(s, 'c0', 'jam', { 7: 1 });
      s.content.cellar.jobs = [
        { p: 'jam', ready: s.day, lv: 8 }, { p: 'cheese', ready: s.day, lv: 3 }, { p: 'jam', ready: s.day, lv: 2 }
      ];
      GardenUI.open('panel:cellar');
      return n;
    });
    page = await clickAndLoad(browser, errors, page, page.locator('[data-content="cellar:collect"]'));
    assert.deepEqual(await read(page), { day: day + 2, jobs: [], berries: 0, jam: { 5: n, 8: 1 },
      storedJam: { 2: 2, 7: 1, 8: 1 }, storedCheese: { 3: 2 } });
    await page.close();
    assert.deepEqual(errors, []);
    console.log('PASS cellar: three shelves → split between bag and storage → restore');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
