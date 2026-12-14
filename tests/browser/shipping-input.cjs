// Requires Playwright + Chromium. Run node tests/browser/shipping-input.cjs [checkout]
// CHROMIUM_PATH optionally points to a system Chromium. No live site or existing saves are used.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../..'));
const ship = id => '[data-ship-one="' + id + '"]';
const visible = view => '#modal:not(.hidden)[data-view="' + view + '"]';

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
    s.flags.introSeen = true;
    s.quickSlots[0] = 'carrot';
    const box = F.MAPS.garden.objects.find(o => o.kind === 'ship');
    Object.assign(s.player,{x:box.x*F.TILE, y:box.y*F.TILE, face:'up'});
    s.estate = {cart:true};
    s.visited = {hall3:true};
    Object.assign(s.inventory, {carrot:5, turnip:6, potato:103});
    return F.saveSlot(s,1).ok;
  });
  assert(ok);
  const act = sel => touch ? page.locator(sel).tap() : page.locator(sel).click();
  await act('#continueBtn');
  await act('[data-slot-load="1"]');
  await page.waitForFunction(() => window.GardenScene?.state() && document.querySelector('#startScreen.hidden'));
  await page.evaluate(() => {
    window.rightEvents = [];
    window.addEventListener('contextmenu', e => {
      if (e.isTrusted && e.target.closest('[data-ship-one]')) {
        window.rightEvents.push([e.button,e.defaultPrevented]);
      }
    });
    window.calls = [];
    const original = FarmModel.ship;
    FarmModel.ship = (s,id,n) => {
      window.calls.push([id,n]);
      return original(s,id,n);
    };
  });
  const open = async () => {
    if (touch) await act('#mobileAction');
    else await page.keyboard.press('x');
    await page.locator(visible('shipping')).waitFor();
  };
  const estate = async which => {
    // The contribution screen is reached through Tanaka, not the pause menu.
    // Meet him in the garden so both the cart and the bed are available.
    await page.evaluate(() => {
      const s = GardenScene.state(), t = FarmModel.TILE;
      Object.assign(s.player, {x:19.35*t, y:21.35*t, face:'up'});
      GardenScene.npcs().push({type:'npc', id:'tanaka', name:'타나카',
        x:s.player.x, y:s.player.y-20, face:'down', walkTime:0, moving:false});
    });
    await page.keyboard.press('x');
    await page.locator('#dialogue:not(.hidden)').waitFor();
    const contribution = page.locator('#dialogueChoices button').filter({hasText:'저택 기여'});
    for (let i=0; i<8 && !(await contribution.isVisible()); i++) await page.keyboard.press('x');
    await contribution.click();
    await page.locator(visible('contribution')).waitFor();
    await act('[data-estate="' + which + '"]');
  };
  const state = () => page.evaluate(() => {
    const s = GardenScene.state();
    return {modal:document.querySelector('#modal:not(.hidden)')?.dataset.view || '',
      inventory:s.inventory, shipping:s.shipping, quick:s.quickSlots, day:s.day, gold:s.gold,
      earned:s.stats.earned, calls:window.calls, balance:document.querySelector('.sb-info .balance')?.textContent};
  });
  return { page, act, state, estate, errors, open };
}
// Send exactly one physical gesture even if the target is replaced during pointerdown.
async function right(page, selector) {
  const cell = page.locator(selector);
  await cell.hover();
  const {x,y,width,height} = await cell.boundingBox();
  await page.mouse.click(x+width/2,y+height/2,{button:'right'});
}

async function desktop(browser) {
  const {page,act,state,estate,errors,open} = await start(browser);
  await open();
  const before = await state();
  const prices = await page.evaluate(() => ['carrot','turnip','potato'].map(id =>
    FarmModel.shippingPrice(GardenScene.state(),id)));
  assert.equal(await page.locator('[data-ship-mode]').count(),0);
  const old = await page.locator(ship('carrot')).elementHandle();
  await right(page,ship('carrot'));
  const one = await state();
  console.log('Right-click',one.modal,one.inventory.carrot,one.shipping,one.balance);
  assert.equal(one.modal,'shipping');
  assert.deepEqual(one.calls,[['carrot',1]]);
  assert.deepEqual(await page.evaluate(() => rightEvents),[[2,true]]);
  assert.equal(one.inventory.carrot,4);
  assert.deepEqual(one.shipping,{carrot:1});
  assert.equal(one.balance,prices[0].toLocaleString('en-US')+'펜스');
  // A late event targeting the discarded grid, or a non-primary click, must not sell again.
  await old.dispatchEvent('contextmenu',{button:2,bubbles:true});
  await old.dispatchEvent('click',{button:0,bubbles:true});
  await page.locator(ship('carrot')).dispatchEvent('click',{button:2});
  assert.deepEqual(await state(),one);
  await right(page,ship('carrot')+' em');
  await act(ship('carrot'));
  const after = await state();
  assert.deepEqual(after.calls,[['carrot',1],['carrot',1],['carrot',3]]);
  assert.equal(after.inventory.carrot,undefined);
  assert.equal(after.shipping.carrot,5);
  assert.equal(after.quick[0],null);
  console.log('PASS single, explicit repeat, stale events, left click, empty stack');

  await act('[data-ship="potato:99"]');
  assert.equal((await state()).inventory.potato,4);
  assert.equal((await state()).shipping.potato,99);
  await act('[data-ship="potato:4"]');
  await right(page,ship('turnip'));
  await act('[data-ship="turnip:2"]');
  const shipped = await state();
  const due = prices[0]*5 + prices[1]*3 + prices[2]*103;
  assert.equal(shipped.inventory.turnip,3);
  assert.equal(await page.locator(ship('turnip')).count(),0);
  assert.equal(await page.locator('.sb-grid button[title*="납품용"]:disabled').count(),1);
  assert.equal(await page.locator('.sb-grid button[title*="씨앗"]:disabled').count(),1);
  assert.deepEqual(shipped.shipping,{carrot:5,turnip:3,potato:103});
  assert.equal(shipped.calls.length,7);
  assert.equal(shipped.gold,before.gold);
  assert.equal(shipped.earned,before.earned);
  const money = due.toLocaleString('en-US')+'펜스';
  assert.equal(shipped.balance,money);
  const saved = await page.evaluate(() => {
    const s = FarmModel.loadSlot('auto');
    return [s.inventory, s.shipping, s.gold, s.stats.earned];
  });
  assert.deepEqual(saved,[shipped.inventory, shipped.shipping, before.gold, before.earned]);
  console.log('PASS split stacks, protected turnips, blocked seeds, autosave',prices,shipped);
  await right(page,'.sb-help');
  assert.equal((await state()).modal,'');
  await estate('bed');
  assert((await page.locator('.day-summary').textContent()).includes(money));
  await act('[data-command="sleep"]');
  await page.locator(visible('morning')).waitFor();
  const paid = await state();
  console.log('Morning',paid.day,paid.gold,paid.earned,paid.shipping);
  assert.equal(paid.day,before.day+1);
  assert.equal(paid.gold,before.gold+due);
  assert.equal(paid.earned,before.earned+due);
  assert.deepEqual(paid.shipping,{});
  assert.equal(await page.locator('.fp-results .paid b').textContent(),money);
  const next = await page.evaluate(() => {
    const F = FarmModel, s = F.loadSlot('auto'), first = s.gold;
    const r = F.sleep(s);
    return [first,r.income,s.gold,s.stats.earned];
  });
  assert.deepEqual(next,[paid.gold,0,paid.gold,paid.earned]);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS preview, sleep, payout, reload and second day without duplicate income');
}

async function otherInputs(browser) {
  const {page,act,state,open,estate,errors} = await start(browser);
  await page.keyboard.press('f');
  await right(page,'#modalTitle');
  assert.equal((await state()).modal,'');
  await page.keyboard.press('e');
  const before = await state();
  assert.equal(before.quick[0],'carrot');
  await right(page,'.quick-row [data-rack="0"]');
  const after = await state();
  assert.equal(after.modal,'bag');
  assert.equal(after.quick[0],null);
  assert.deepEqual(after.inventory,before.inventory);
  assert.deepEqual(after.calls,[]);
  assert.equal(await page.evaluate(() => FarmModel.loadSlot('auto').quickSlots[0]),null);
  await right(page,'#modalTitle');
  assert.equal((await state()).modal,'');
  await open();
  const t = page.locator(ship('turnip'));
  // Inventory can change between render and activation. Recheck the three reserved turnips.
  await page.evaluate(() => { GardenScene.state().inventory.turnip = 3; });
  await t.click();
  await right(page,ship('turnip'));
  assert.deepEqual((await state()).calls,[]);
  assert.equal((await state()).inventory.turnip,3);
  await page.keyboard.press('Escape');
  await page.evaluate(() => { GardenScene.state().quests.firstHarvest = true; });
  await estate('ship');
  await act(ship('turnip'));
  assert.equal((await state()).shipping.turnip,3);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS modal back, hotbar removal, stale quantity, release after first delivery');
}

async function mobile(browser) {
  const {page,act,state,open,errors} = await start(browser,true);
  await open();
  const mode = m => '[data-ship-mode="'+m+'"]';
  const check = async m => assert.equal(await page.locator(mode(m)).getAttribute('aria-pressed'),'true');
  await check('one');
  await act(ship('carrot'));
  assert.equal((await state()).inventory.carrot,4);
  await act(mode('stack'));
  await check('stack');
  await page.locator(ship('carrot')).dispatchEvent('contextmenu',{button:2,pointerType:'touch'});
  assert.deepEqual((await state()).calls,[['carrot',1]]);
  await act(ship('carrot'));
  await check('stack');
  await act(ship('turnip'));
  await act(mode('one'));
  await check('one');
  await page.locator(ship('potato')).first().tap();
  const s = await state();
  assert.equal(s.modal,'shipping');
  assert.deepEqual(s.calls,[['carrot',1],['carrot',4],['turnip',3],['potato',1]]);
  assert.deepEqual(s.shipping,{carrot:5,turnip:3,potato:1});
  assert.equal(s.inventory.turnip,3);
  assert.equal(s.inventory.potato,102);
  await act('#closeModal');
  await open();
  await check('one');
  assert.deepEqual((await state()).calls,s.calls);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log('PASS touch one, stack, one, protected turnips, contextmenu ignored',s);
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH, args:['--disable-gpu']});
  console.log('Chromium',browser.version());
  try {
    for (const scenario of [desktop,otherInputs,mobile]) {
      try { await scenario(browser); }
      catch(e) { console.error(scenario.name,e.stack); process.exitCode=1; }
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
