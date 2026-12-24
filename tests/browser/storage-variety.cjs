// node tests/browser/storage-variety.cjs [checkout]  (Playwright + Chromium, optional CHROMIUM_PATH)
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const origin = 'http://localhost', key = 'phantomhive-garden-autosave-v2';

async function open(browser, errors, raw) {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce', serviceWorkers: 'block',
    storageState: { cookies: [], origins: [{ origin, localStorage: raw ? [{ name: key, value: raw }] : [] }] }
  });
  page.on('pageerror', err => errors.push(err.message));
  page.setDefaultTimeout(12000);
  await page.route('**/*', route => {
    const url = new URL(route.request().url()), file = path.join(root, url.pathname);
    if (url.origin !== origin || !file.startsWith(root + path.sep) ||
        !/\.(html|js|css)$/.test(file) || !fs.existsSync(file)) return route.abort();
    return route.fulfill({ path: file });
  });
  await page.addInitScript(() => localStorage.setItem('phantomhive-sound', 'off'));
  await page.goto(origin + '/index.html');
  return page;
}

async function load(page, slot) {
  await page.locator('#continueBtn').click();
  await page.locator('[data-slot-load="' + slot + '"]').click();
  await page.waitForFunction(() => window.GardenScene?.state() && document.querySelector('#startScreen.hidden'));
}

async function run(browser, panel, take) {
  const errors = [], box = panel || 'c0';
  const id = !panel ? 'carrot' : take ? 'carrot_prime' : 'carrot_gold';
  const name = [panel || 'bag', take ? 'take' : 'put', id].join(' ');
  const page = await open(browser, errors);
  const read = p => p.evaluate(({ box, id }) => {
    const s = GardenScene.state();
    return { bag: GardenVariety.dist(s, 'bag', id), [box]: GardenVariety.dist(s, box, id) };
  }, { box, id });
  const expected = await page.evaluate(({ box, id, panel, take }) => {
    const F = FarmModel, G = GardenContent, C = G.chests, V = GardenVariety, s = F.newGame();
    s.flags.introSeen = true;
    F.normalize(s);
    G.ensure(s);
    if (box === 'c1') C.addBox(s, 'garden', 30.5, 30.6);
    const chest = C.itemsOf(s, C.boxOf(s, box)), mixed = { 1: 1, 5: 1 };
    let result;
    if (panel && take) {
      // Four in storage, but only two fit. Only Lv.1 and one Lv.5 should move.
      const n = F.stackSize(id) - 2;
      s.inventory = { timber: (F.bagCapacity(s) - 1) * F.stackSize('timber'), [id]: n };
      V.setDist(s, 'bag', id, { 8: n });
      chest[id] = 4;
      V.setDist(s, box, id, { 1: 1, 5: 2, 7: 1 });
      result = { bag: { 1: 1, 5: 1, 8: n }, [box]: { 5: 1, 7: 1 } };
    } else {
      (take ? chest : s.inventory)[id] = 2;
      V.setDist(s, take ? box : 'bag', id, mixed);
      result = take ? { bag: mixed, [box]: {} } : { bag: {}, [box]: mixed };
    }
    if (!F.saveSlot(s, 1).ok) throw Error('fixture save failed');
    return result;
  }, { box, id, panel, take });
  await load(page, 1);
  const start = await read(page);
  let button;
  if (panel) {
    await page.evaluate(b => GardenUI.open('panel:chest-' + b), box);
    button = '[data-content="chest:' + (take ? 'take:' : 'put:') + id + (take ? ':4' : ':2') + '"]';
  } else {
    await page.keyboard.press('e');
    if (take) await page.locator('[data-tab="storage"]').click();
    await page.locator('[data-pocket="carrot"]').click();
    button = '[data-transfer="carrot:2"]';
  }
  // Observe actual writes during the click, excluding timer, unload and backup writes.
  await page.evaluate(key => {
    const original = Storage.prototype.setItem;
    window.addEventListener('click', () => {
      window.autoWrites = 0;
      Storage.prototype.setItem = function(k, v) {
        original.call(this, k, v);
        if (this === localStorage && k === key) window.autoWrites++;
      };
    }, { once: true, capture: true });
    window.addEventListener('click', () => {
      Storage.prototype.setItem = original;
      window.atClick = localStorage.getItem(key);
    }, { once: true });
  }, key);
  await page.locator(button).click();
  const [raw, writes] = await page.evaluate(() => [window.atClick, window.autoWrites]);
  assert(raw);
  const memory = await read(page);
  await page.close();
  const fresh = await open(browser, errors, raw);
  await load(fresh, 'auto');
  const restored = await read(fresh);
  await fresh.close();
  console.log(name, JSON.stringify({ start, writes, memory, restored, errors }));
  assert.deepEqual(errors, []);
  assert.deepEqual(memory, expected);
  assert.deepEqual(restored, expected);
  assert.equal(writes, 1);
  console.log('PASS', name);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--disable-gpu', '--mute-audio'] });
  console.log('Chromium', browser.version());
  try {
    for (const panel of [null, 'c0', 'c1']) for (const take of [false, true]) {
      try { await run(browser, panel, take); }
      catch (err) { console.error('FAIL', panel || 'bag', take ? 'take' : 'put', err.message); process.exitCode = 1; }
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
