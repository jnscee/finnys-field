// node --test tests/maze-weekly.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

// Use the real sleep chain, floor generation and slot codec. Only storage is in memory.
function game(day) {
  const slots = new Map();
  const localStorage = {
    getItem: key => slots.get(key) ?? null,
    setItem: (key, value) => slots.set(key, String(value)),
    removeItem: key => slots.delete(key)
  };
  const ctx = vm.createContext({ localStorage });
  ctx.window = ctx;
  for (const file of ['model.js', 'content.js', 'combat.js', 'combat-plus.js']) {
    vm.runInContext(readFileSync(join(__dirname, '..', file), 'utf8'), ctx, { filename: file });
  }
  const { FarmModel: F, GardenContent: G } = ctx;
  const s = F.newGame();
  s.day = day;
  s.flags.mazeOpen = true;
  G.ensure(s);
  function enter(state, floor) {
    const { spawn } = G.beforeMap(state, 'maze', { mazeFloor: floor });
    state.mapId = 'maze';
    Object.assign(state.player, spawn);
    return F.MAPS.maze.objects.find(o => o.kind === 'chest').id;
  }
  return { F, G, s, enter };
}

const mazeNews = r => r.notes.filter(n => n.includes('폐허'));
const inventory = s => JSON.stringify([s.inventory, s.storage, s.gold]);

test('보스를 잡지 않고 연 1층 상자도 8일 아침 자동 저장에 다시 채워진다', () => {
  const { F, s, enter } = game(7);
  assert.ok(F.openChest(s, enter(s, 1)).ok);
  assert.equal(s.inventory.iron, 2);
  assert.ok(F.saveSlot(s, 1).ok);
  const saved = F.loadSlot(1);
  assert.equal(saved.openedChests['maze:mz1chest'], true);
  const notes = mazeNews(F.sleep(saved));
  assert.equal(saved.openedChests['maze:mz1chest'], undefined);
  assert.equal(notes.length, 1);
  assert.match(notes[0], /상자/);
  const morning = F.loadSlot('auto');
  assert.equal(morning.day, 8);
  assert.ok(!morning.flags.mazeShort);
  assert.ok(F.openChest(morning, enter(morning, 1)).ok);
  assert.equal(morning.inventory.iron, 4);
});

test('8~14일 재입장·자동/수동 저장 복원 시 중복 보상이 없고 15일에 다시 열린다', () => {
  const { F, s, enter } = game(8);
  assert.ok(F.openChest(s, enter(s, 1)).ok);
  assert.ok(F.saveSlot(s, 2).ok);
  const before = inventory(s);
  for (const state of [s, F.loadSlot('auto'), F.loadSlot(2)]) {
    enter(state, 2);
    assert.equal(F.openChest(state, enter(state, 1)).ok, false);
    assert.equal(inventory(state), before);
  }
  for (let d = 9; d <= 14; d++) {
    assert.equal(mazeNews(F.sleep(s)).length, 0);
    assert.equal(s.day, d);
    assert.equal(F.openChest(s, enter(s, 1)).ok, false);
    assert.equal(inventory(s), before);
  }
  F.sleep(s);
  assert.equal(s.day, 15);
  assert.ok(F.openChest(s, enter(s, 1)).ok);
  assert.equal(s.inventory.iron, 4);
});

test('보스만 격파해도 주가 바뀌면 복귀하고, 변경이 없으면 폐허 소식이 없다', () => {
  const { F, s } = game(20);
  s.flags.mazeBoss5 = true;
  assert.equal(mazeNews(F.sleep(s)).length, 0);
  assert.equal(s.flags.mazeBoss5, true);
  assert.equal(mazeNews(F.sleep(s)).length, 1);
  assert.equal(F.loadSlot('auto').flags.mazeBoss5, undefined);
  for (let i = 0; i < 7; i++) assert.equal(mazeNews(F.sleep(s)).length, 0);
});

test('보스층은 다시 잠기고 최고 층·지름길·시작 층·다른 맵 상자는 보존한다', () => {
  const { F, G, s, enter } = game(14);
  const floors = [5, 10, 15, 20];
  s.stats.enemiesDefeated = 10;
  s.flags.campCleared = true;
  assert.ok(F.openChest(s, 'woodsChest', 'woods').ok);
  assert.ok(F.openChest(s, 'campChest', 'camp').ok);
  for (const floor of floors) {
    const id = enter(s, floor);
    s.flags['mazeBoss' + floor] = true;
    assert.ok(F.openChest(s, id).ok);
  }
  assert.ok(F.openChest(s, enter(s, 1)).ok);
  assert.equal(mazeNews(F.sleep(s)).length, 1);
  const t = F.loadSlot('auto');
  assert.equal(t.content.combat.maze.best, 20);
  assert.equal(t.flags.mazeShort, true);
  assert.equal(t.flags.mazeOpen, true);
  assert.equal(t.flags.campCleared, true);
  assert.deepEqual({ ...t.openedChests }, { 'woods:woodsChest': true, 'camp:campChest': true });
  const choices = G.portalChoice(t, { id: 'mazeGateWoods' }).choices;
  assert.deepEqual(Array.from(choices, c => c.spawn?.startFloor).filter(Boolean), [16, 11, 6, 1]);
  for (const floor of floors) {
    assert.equal(t.flags['mazeBoss' + floor], undefined);
    const id = enter(t, floor);
    assert.equal(F.openChest(t, id).ok, false);
    t.flags['mazeBoss' + floor] = true;
    assert.ok(F.openChest(t, id).ok);
    const after = inventory(t);
    assert.equal(F.openChest(t, id).ok, false);
    assert.equal(inventory(t), after);
  }
});

for (const [day, year, name] of [[28, 1, '여름'], [56, 1, '가을'], [84, 1, '겨울'], [112, 2, '봄']]) {
  test(`${day}일 → ${year}년 ${name} 1일, 보스 미격파 상태에서 여러 층 재충전`, () => {
    const { F, s, enter } = game(day);
    for (const n of [1, 3]) assert.ok(F.openChest(s, enter(s, n)).ok);
    const before = inventory(s);
    const news = mazeNews(F.sleep(s));
    const t = F.loadSlot('auto');
    assert.equal(t.day, day + 1);
    const date = F.getSeason(t);
    assert.deepEqual([date.year, date.name, date.day], [year, name, 1]);
    assert.equal(inventory(t), before);
    assert.deepEqual(Object.keys(t.openedChests), []);
    for (const n of [1, 3]) assert.ok(F.openChest(t, enter(t, n)).ok);
    assert.equal(news.length, 1);
  });
}

test('1년 연속 방문 시 각 계절 1·8·15·22일만 보스와 상자가 초기화된다', () => {
  const { F, s, enter } = game(1);
  for (let day = 1; day <= 112; day++) {
    const first = [1, 8, 15, 22].includes(F.getSeason(s).day);
    assert.equal(F.openChest(s, enter(s, 1)).ok, first, '상자 ' + day);
    assert.equal(!s.flags.mazeBoss5, first, '보스 ' + day);
    if (first) s.flags.mazeBoss5 = true;
    F.sleep(s);
    assert.equal(s.day, day + 1);
  }
  assert.equal(s.inventory.iron, 32);
  assert.ok(!s.flags.mazeBoss5);
  assert.ok(!s.openedChests['maze:mz1chest']);
});
