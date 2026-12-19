'use strict';
// node --test tests/workbench-costs.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

function boot() {
  const data = new Map();
  const localStorage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key)
  };
  const ctx = vm.createContext({ console, localStorage, performance, Image: class {} });
  ctx.window = ctx;
  for (const file of ['model.js', 'content.js', 'life.js', 'fields.js', 'balance.js', 'depth.js', 'growth.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), ctx, { filename: file });
  }
  return { F: ctx.FarmModel, G: ctx.GardenContent, ctx, data };
}

// Independent expectations: never derive a test price or ingredient count from the implementation.
const recipes = [
  ['w_rake', 1, 350, '350', { timber: 6 }],
  ['w_club', 2, 600, '600', { timber: 15, iron: 3 }],
  ['w_spade', 4, 1200, '1,200', { iron: 8, timber: 6, stone: 10 }],
  ['w_pestle', 6, 2400, '2,400', { stone: 30, iron: 12 }],
  ['w_cane', 8, 4800, '4,800', { iron: 20, old_coin: 3, amber: 2 }],
  ...['garden', 'woods', 'deep'].map(id => [id, null, 400, '400', { timber: 10, iron: 2 }])
];
const icon = () => '';
const snapshot = s => JSON.stringify([s.gold, s.inventory, s.content.weapons, s.content.weapon, s.content.traps, s.content.rod]);

for (const [id, level, price, display, materials] of recipes) {
  const trap = level === null;
  const action = trap ? ['trap', 'build', id] : ['weapon', 'make', id];
  const cmd = action.join(':');
  function check(name, mutate, disabledLabel, reason) {
    test(cmd + ' / ' + name, () => {
      const { F, G, data } = boot(), s = F.newGame();
      s.day = 7;
      s.gold = price;
      s.inventory = { ...materials, bread: 1 };
      s.skills.combat = level || 1;
      s.stats.enemiesDefeated = id === 'deep' ? 3 : 0;
      if (trap) G.ensure(s).rod = 1;
      mutate(s);
      const render = () => (trap ? G.trapBench : G.weaponBench)(s, icon);
      const row = render().split('</article>').find(row => row.includes('data-content="' + cmd + '"'));
      const cost = row?.match(/<small><b class="(ok|no)"><span class="farthing-price"><i [^>]+><\/i>([^<]+)<\/span><\/b> · /);
      assert.equal(cost?.[2], display, row);
      assert.equal(cost[1], s.gold >= price ? 'ok' : 'no');
      assert.doesNotMatch(row, /게임 내|옛 화폐|[0-9¼½¾][sd]\b/);
      const button = row.match(/<button\b([^>]*)>([^<]+)<\/button>/);
      assert.equal(/\bdisabled\b/.test(button[1]), !!disabledLabel);
      assert.equal(button[2], disabledLabel || '만들기');
      const before = snapshot(s), gold = s.gold, inventory = { ...s.inventory };
      const result = G.action(s, ...action);
      assert.equal(result.ok, !disabledLabel, result.text);
      if (disabledLabel) {
        assert.match(result.text, reason);
        assert.equal(snapshot(s), before);
        assert.equal(data.size, 0);
        return;
      }
      assert.equal(s.gold, gold - price);
      for (const [key, n] of Object.entries(materials)) {
        inventory[key] -= n;
        if (!inventory[key]) delete inventory[key];
      }
      if (!trap) inventory[id] = 1;   // 만든 무기는 가방에 들어간다
      assert.deepEqual({ ...s.inventory }, inventory);
      assert.equal((trap ? s.content.traps : s.content.weapons)[id], s.day);
      if (!trap) assert.equal(s.content.weapon ?? null, null, '만들기만 하고 손에 들지는 않는다(단축칸에서 고른다)');
      assert.equal(snapshot(F.loadSlot('auto')), snapshot(s));
      assert.ok(!render().includes('data-content="' + cmd + '"'));
      assert.ok(render().includes(trap ? '만듦 · 가서 놓기' : '가지고 있음'));
      const after = snapshot(s);
      const again = G.action(s, ...action);
      assert.equal(again.ok, false);
      assert.match(again.text, /이미/);
      assert.equal(snapshot(s), after);
    });
  }
  check('exact', () => {});
  check('budget -1', s => s.gold--, '예산 부족', /예산/);
  check('budget +1', s => s.gold++);
  for (const key of Object.keys(materials)) {
    check(key + ' -1', s => s.inventory[key]--, '재료 부족', /재료/);
    check(key + ' +1', s => s.inventory[key]++);
  }
  check('budget and materials missing', s => { s.gold = 0; s.inventory = {}; }, '예산 부족', /예산/);
  if (!trap) {
    if (level === 1) check('legacy missing level defaults to 1', s => delete s.skills.combat);
    else check('level -1', s => s.skills.combat--, '전투 ' + level + ' 필요', /전투 숙련/);
    check('level +1', s => s.skills.combat++);
  } else {
    check('no rod', s => delete s.content.rod, '낚싯대 필요', /낚싯대/);
    check('no rod or budget', s => { s.content.rod = 0; s.gold = 0; }, '낚싯대 필요', /낚싯대/);
    if (id === 'deep') {
      check('2 defeats, stale true', s => { s.stats.enemiesDefeated = 2; s.flags.deepOpen = true; }, '깊은 숲 잠김', /갈 수 없는/);
      check('3 defeats, stale false', s => { s.flags.deepOpen = false; });
      check('4 defeats', s => s.stats.enemiesDefeated++);
      check('locked and no rod', s => { s.stats.enemiesDefeated = 2; delete s.content.rod; }, '깊은 숲 잠김', /갈 수 없는/);
    }
  }
}

test('all eight prices use the same coin formatter as the budget', () => {
  const { F, G, ctx } = boot(), s = F.newGame();
  const prices = [];
  ctx.priceTag = value => { prices.push(value); return 'budget-' + value; };
  const html = G.weaponBench(s, icon) + G.trapBench(s, icon);
  assert.deepEqual(prices, recipes.map(r => r[2]));
  assert.equal((html.match(/budget-400</g) || []).length, 3);
  assert.ok(html.includes('budget-4800<'));
  assert.doesNotMatch(html, /£/);
});

test('recheck resources and unlocks after rendering', () => {
  const { G, F } = boot(), s = F.newGame();
  s.stats.enemiesDefeated = 3;
  s.inventory = { timber: 10, iron: 2 };
  s.skills.combat = 1;
  G.ensure(s).rod = 1;
  G.trapBench(s, icon);
  G.weaponBench(s, icon);
  s.stats.enemiesDefeated = 2;
  assert.match(G.action(s, 'trap', 'build', 'deep').text, /갈 수 없는/);
  delete s.content.rod;
  assert.match(G.action(s, 'trap', 'build', 'garden').text, /낚싯대/);
  s.gold = 349;
  assert.match(G.action(s, 'weapon', 'make', 'w_rake').text, /예산/);
  s.gold = 350;
  s.inventory.timber = 5;
  assert.match(G.action(s, 'weapon', 'make', 'w_rake').text, /재료/);
  assert.equal(s.gold, 350);
  assert.equal(s.inventory.timber, 5);
});

test('v2 manual and automatic saves with and without crafting data', () => {
  const { F, G } = boot(), s = F.newGame();
  assert.equal(s.version, 2);
  s.day = 8;
  s.gold = 1201;
  s.inventory = { timber: 26, iron: 4 };
  s.content = { rod: 2, collection: { turnip: 4 } };
  assert.ok(F.saveSlot(s, 1).ok);
  const loaded = F.loadSlot(1);
  assert.ok(G.action(loaded, 'weapon', 'make', 'w_rake').ok);
  assert.ok(G.action(loaded, 'trap', 'build', 'garden').ok);
  assert.equal(loaded.gold, 451);
  assert.ok(F.saveSlot(loaded, 2).ok);
  for (const id of ['auto', 2]) {
    const restored = F.loadSlot(id);
    assert.equal(snapshot(restored), snapshot(loaded));
    assert.equal(restored.content.collection.turnip, 4);
    assert.equal(restored.content.rod, 2);
    assert.ok(G.action(restored, 'weapon', 'equip', 'none').ok);
    assert.ok(G.action(restored, 'weapon', 'equip', 'w_rake').ok);
    assert.ok(G.action(restored, 'trap', 'build', 'woods').ok);
    assert.equal(restored.gold, 51);
    assert.deepEqual({ ...restored.content.traps }, { garden: 8, woods: 8 });
  }
  assert.equal(F.loadSlot(1).gold, 1201);
  assert.equal(F.loadSlot(1).content.weapons, undefined);
});

test('borrow a rod, place a trap, reload and collect the next morning', () => {
  const { F, G } = boot(), s = F.newGame();
  s.day = 4;
  s.gold = 400;
  s.inventory = { timber: 10, iron: 2 };
  assert.match(G.trapBench(s, icon), /타나카/);
  const scene = G.npcScenes(s, 'tanaka').find(x => x.title === '낚싯대 빌리기');
  assert.ok(scene.start().ok);
  assert.equal(s.content.rod, 4);
  assert.doesNotMatch(G.trapBench(s, icon), /낚싯대 필요/);
  assert.ok(G.action(s, 'trap', 'build', 'garden').ok);
  // 만들기만 해서는 아무것도 걸리지 않는다. 낚시터에 가서 놓아야 하고, 걸린 것도 가서 걷어야 한다.
  assert.ok(!s.content.trapSet.garden);
  const unplaced = F.loadSlot('auto');
  assert.doesNotMatch(F.sleep(unplaced).text, /통발/);
  assert.ok(!unplaced.content.trapCatch.garden);
  assert.match(G.action(s, 'trap', 'use', 'garden').text, /통발을 놓았습니다/);
  assert.ok(!G.action(s, 'trap', 'use', 'garden').ok, '하룻밤은 지나야 한다');
  const t = F.loadSlot('auto');
  const day = F.sleep(t);
  assert.ok(day.ok && !day.notes.some(note => note.includes('통발')), '아침 알림으로 알려 주지 않는다');
  assert.ok(t.content.trapCatch.garden);
  const held = JSON.stringify(t.content.trapCatch.garden);
  { const u = F.loadSlot('auto'); F.sleep(u); assert.equal(JSON.stringify(u.content.trapCatch.garden), held, '안 걷으면 새로 걸리지 않는다'); }
  assert.match(G.action(t, 'trap', 'use', 'garden').text, /통발을 걷었습니다/);
  assert.ok(!t.content.trapCatch.garden);
  assert.equal(t.day, 5);
  assert.equal(t.gold, 0);
  assert.equal(t.content.rod, 4);
  assert.equal(t.content.traps.garden, 4);
});

function readyTrap(catchItems, free, inventory = {}) {
  const env = boot(), { F, G } = env, s = F.newGame();
  s.day = 7;
  s.quests.prepare = true;
  const c = G.ensure(s);
  c.traps.garden = 6;
  c.trapSet.garden = true;
  c.trapCatch.garden = catchItems;
  Object.assign(s.inventory, inventory);
  s.inventory.stone = (F.bagCapacity(s) - F.bagUsed(s) - free) * F.stackSize('stone');
  assert.equal(F.bagCapacity(s) - F.bagUsed(s), free);
  G.ensure(s);
  return { ...env, s, collect: state => G.action(state, 'trap', 'use', 'garden') };
}

function trapSnapshot(s) {
  const c = s.content;
  return JSON.parse(JSON.stringify([
    s.inventory, s.storage, s.quickSlots, s.slotOverrides, s.hotbarOrder, s.activeSlot,
    s.selectedSeed, s.selectedFood, c.collection, c.lastNew, c.book, c.fishLog,
    c.feats, c.featSeen, c.title, c.traps, c.trapSet, c.trapCatch
  ]));
}

test('trap: one free slot for two new items never starts a grant, even on retry', t => {
  const { F, G, s, data, collect } = readyTrap({ crucian: 1, mussel: 1 }, 1);
  F.clearHotbarSlot(s, 0); // 첫 획득이 기존 단축칸에도 자동 등록될 수 있다.
  assert.ok(F.saveSlot(s, 1).ok && F.save(s).ok);
  const before = trapSnapshot(s), saved = new Map(data);
  const add = t.mock.method(F, 'addItem'), obtain = t.mock.method(F.hooks, 'obtain');
  for (let i = 0; i < 2; i++) {
    const r = collect(s);
    assert.equal(r.ok, false);
    assert.match(r.text, /가방/);
    assert.equal(add.mock.callCount(), 0);
    assert.equal(obtain.mock.callCount(), 0);
    assert.deepEqual(trapSnapshot(s), before);
    assert.deepEqual(data, saved);
  }
  assert.ok(F.deposit(s, 'stone', F.stackSize('stone')).ok);
  assert.ok(collect(s).ok);
  assert.equal(add.mock.callCount(), 2);
  assert.equal(obtain.mock.callCount(), 2);
  assert.equal(s.inventory.crucian, 1);
  assert.equal(s.inventory.mussel, 1);
  assert.equal(F.hotbarItem(s, 0), 'crucian');
  assert.ok(s.quickSlots.includes('mussel'));
  assert.equal(s.content.collection.crucian, s.day);
  assert.equal(s.content.collection.mussel, s.day);
  assert.equal(s.content.lastNew, 'mussel');
  assert.equal(s.content.trapCatch.garden, undefined);
  assert.equal(s.content.trapSet.garden, true);
  const loaded = F.loadSlot('auto');
  assert.deepEqual(trapSnapshot(loaded), trapSnapshot(s));
  assert.deepEqual(trapSnapshot(F.loadSlot(1)), before);
  assert.equal(collect(loaded).ok, false);
  assert.equal(add.mock.callCount(), 2);
  assert.equal(G._.count(loaded), G._.count(s));
});

test('trap: a rejected catch cannot unlock the 40-entry feat or leak into a later save', () => {
  const { F, G, s, collect } = readyTrap({ crucian: 1, mussel: 1 }, 1);
  for (const id of Object.keys(F.ITEMS)) {
    if (G._.count(s) === 39) break;
    if (G._.tracked(id) && !Object.hasOwn(s.content.trapCatch.garden, id)) s.content.collection[id] = 1;
  }
  assert.equal(G._.count(s), 39);
  assert.equal(G.featNotice(s), null);
  assert.equal(collect(s).ok, false);
  assert.equal(G._.count(s), 39);
  assert.equal(G.featsReady(s), 0);
  assert.equal(G.featNotice(s), null);
  assert.equal(G.action(s, 'feat', 'book30').ok, false);
  assert.ok(F.save(s).ok);
  const loaded = F.loadSlot('auto');
  assert.equal(G._.count(loaded), 39);
  assert.equal(G.featNotice(loaded), null);
  assert.ok(F.deposit(loaded, 'stone', F.stackSize('stone')).ok);
  assert.ok(collect(loaded).ok);
  assert.equal(G._.count(loaded), 41);
  assert.equal(G.featsReady(loaded), 1);
  assert.equal(G.featNotice(loaded).id, 'book30');
  assert.equal(G.featNotice(loaded), null);
  assert.ok(!loaded.content.feats.book30); // 알림과 보상 수령은 별개다.
  assert.ok(F.save(loaded).ok);
  assert.equal(G.featNotice(F.loadSlot('auto')), null);
});

test('trap: a full bag can accept both catches into partial stacks', () => {
  const { F, s, collect } = readyTrap({ crucian: 1, mussel: 1 }, 0, { crucian: 98, mussel: 98 });
  assert.ok(collect(s).ok);
  assert.equal(s.inventory.crucian, 99);
  assert.equal(s.inventory.mussel, 99);
  assert.equal(F.bagUsed(s), F.bagCapacity(s));
  assert.deepEqual(trapSnapshot(F.loadSlot('auto')), trapSnapshot(s));
});

test('trap: two of one kind need room for both, including a stack split', () => {
  const { F, s, collect } = readyTrap({ snail: 2 }, 0, { snail: 98 });
  const before = trapSnapshot(s);
  assert.equal(collect(s).ok, false);
  assert.deepEqual(trapSnapshot(s), before);
  assert.ok(F.deposit(s, 'stone', F.stackSize('stone')).ok);
  assert.ok(collect(s).ok);
  assert.equal(s.inventory.snail, 100);
  assert.equal(F.bagUsed(s), F.bagCapacity(s));
});

test('trap: invalid second quantity cannot grant the first item', t => {
  const { F, s, collect } = readyTrap({ crucian: 1, mussel: 0 }, 2);
  const before = trapSnapshot(s), add = t.mock.method(F, 'addItem');
  assert.equal(collect(s).ok, false);
  assert.equal(add.mock.callCount(), 0);
  assert.deepEqual(trapSnapshot(s), before);
});

test('Victorian prices preserve saved purchasing power, sale proceeds and quest targets', () => {
  const { F, ctx: { coin } } = boot();
  const s = F.newGame();
  assert.equal(coin(s.gold), '500파딩');
  assert.equal(coin(F.ITEMS.bread.price), '120파딩');
  assert.equal(coin(F.ITEMS.turnip_seed.price), '20파딩');
  assert.equal(coin(F.ITEMS.turnip.sell), '35파딩');
  assert.equal(coin(1), '1파딩');
  assert.equal(coin(-1), '-1파딩');
  assert.equal(coin(50000), '50,000파딩');
  assert.match(F.QUESTS.prepare.reward, /예산 100파딩/);
  assert.equal(F.buy(s, 'turnip_seed', 26).ok, false);
  assert.equal(F.buy(s, 'turnip_seed', 25).ok, true);
  assert.equal(s.inventory.turnip_seed, 40);
  assert.equal(s.gold, 0);
  s.gold = 1001;
  const restored = F.saveSnapshot(s);
  assert.equal(restored.gold, 1001);
  assert.equal(coin(restored.gold), '1,001파딩');
  assert.match(F.getQuestStatus(restored, 'greenhouse').progress, /수리비 1,000파딩\/1,000파딩/);
  for (const item of Object.values(F.ITEMS)) {
    for (const cost of [item.price, item.sell]) {
      if (cost > 0) assert.equal(Math.round(Number(coin(cost).replace(/,|파딩/g, ''))), cost);
    }
  }
});
