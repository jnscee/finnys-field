// 저장 직후와 로드 직후의 방문 일정, 첫 선물, 일·주간 한도, 출하 정산 회귀 검사.
const assert = require('node:assert/strict');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), body: { classList: { toggle() {} }, append() {}, dataset: {} }, addEventListener() {} };
global.addEventListener = () => {}; global.setInterval = () => 0; global.Image = class {};
for (const f of ['model', 'content', 'life', 'guests', 'fields', 'farm-land', 'harvest', 'balance', 'variety']) require(`../${f}.js`);
const F = window.FarmModel, G = window.GardenContent, V = window.GardenVariety;
function fresh(day = 1) {
  const s = F.newGame();
  F.normalize(s);
  s.flags.introSeen = true;
  s.day = day;
  G.ensure(s);
  return s;
}
function calendar(s) {
  G.initGuestSeed(s);
  G.ensure(s);
  return Object.keys(G.GUESTS).map(id => Array.from({ length: 28 }, (_, i) => G.guestStay(id, i + 1)?.mode));
}
{
  const s = fresh();
  G.initGuestSeed(s, true);
  const seed = s.content.guestSeed, expected = calendar(s);
  assert.ok(seed > 0);
  assert.ok(F.saveSlot(s, 1).ok);
  for (let i = 0; i < 3; i++) {
    const loaded = F.loadSlot(1);
    assert.equal(loaded.content.guestSeed, seed);
    assert.deepEqual(calendar(loaded), expected);
  }
  delete s.content.guestSeed;
  assert.ok(F.saveSlot(s, 2).ok);
  const a = F.loadSlot(2), b = F.loadSlot(2);
  assert.deepEqual(calendar(a), calendar(b));
  assert.ok(a.content.guestSeed > 0);
  assert.equal(a.content.guestSeed, b.content.guestSeed);
}
{
  const s = fresh(5);
  s.inventory.rose = 3;
  assert.ok(!G.guestGift(s, 'lizzy', 'turnip_seed').ok);
  assert.ok(!s.content.guests.lizzy);
  assert.ok(G.guestGift(s, 'lizzy', 'rose').ok);
  const loaded = F.load();
  assert.equal(loaded.content.guests.lizzy.rel, 2);
  assert.equal(loaded.content.guests.lizzy.met, 5);
  assert.ok(!G.guestGift(loaded, 'lizzy', 'rose').ok);
  assert.equal(loaded.inventory.rose, 2);
  loaded.day++;
  assert.ok(G.guestGift(loaded, 'lizzy', 'rose').ok);
  loaded.day++;
  assert.ok(G.giftStatus(loaded, 'lizzy').weekly);
  assert.ok(!G.guestGift(loaded, 'lizzy', 'rose').ok);
  assert.equal(G.nextGiftDay(loaded, 'lizzy').day, 8);
  loaded.day++;
  assert.ok(G.guestGift(loaded, 'lizzy', 'rose').ok);
}
{
  const s = fresh(17);
  s.inventory.rose_tea = 5;
  const give = () => F.gift(s, 'tanaka', 'rose_tea');
  const normal = give();
  assert.ok(normal.ok);
  F.sleep(s);
  assert.ok(give().ok);
  F.sleep(s);
  assert.ok(G.giftStatus(s, 'tanaka').weekly);
  assert.ok(!give().ok);
  assert.equal(G.nextGiftDay(s, 'tanaka').day, 20);
  assert.ok(F.sleep(s).notes.some(n => n.includes('생일') && n.includes('8배')));
  assert.ok(G.giftStatus(s, 'tanaka').allowed);
  assert.equal(give().amount, 8 * normal.amount);
  assert.ok(!give().ok);
  assert.equal(s.inventory.rose_tea, 2);
  assert.equal(G.nextGiftDay(s, 'tanaka').day, 22);
}
for (const [id, day, level, base, bonus] of [
  ['turnip', 1, 1, 70, 0], ['turnip', 1, 7, 70, 21], ['carrot', 7, 7, 106, 21]
]) {
  const s = fresh(day);
  s.inventory = {};
  V.giveAt(s, id, 2, level);
  assert.equal(V.shippingBonusFor(s, id, 2), bonus);
  assert.ok(F.ship(s, id, 2).ok);
  assert.deepEqual(F.shippingQuote(s), { base, bonus, total: base + bonus });
  assert.ok(F.saveSlot(s, 2).ok);
  const t = F.loadSlot(2), amount = F.shippingQuote(t).total, gold = t.gold, earned = t.stats.earned;
  assert.equal(amount, base + bonus);
  assert.equal(F.sleep(t).income, amount);
  assert.equal(t.gold - gold, amount);
  assert.equal(t.stats.earned - earned, amount);
  const again = F.load();
  assert.equal(F.shippingQuote(again).total, 0);
  assert.equal(F.sleep(again).income, 0);
  assert.equal(again.gold, t.gold);
}
{
  const s = fresh(7);
  s.inventory = {};
  V.giveAt(s, 'turnip', 1, 7);
  V.giveAt(s, 'turnip', 2, 1);
  V.giveAt(s, 'carrot', 2, 7);
  assert.equal(V.shippingBonusFor(s, 'turnip', 1), 11);
  assert.ok(F.ship(s, 'turnip', 2).ok && F.ship(s, 'carrot', 2).ok);
  assert.deepEqual(F.shippingQuote(s), { base: 176, bonus: 32, total: 208 });
  assert.equal(F.sleep(s).income, 208);
}
console.log('OK: guest calendars, first gift, weekly limits, birthday and shipping');
