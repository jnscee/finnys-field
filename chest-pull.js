/* 1-4 남은 일: 작업대·요리·기계에서 근처 보관 상자의 재료도 쓴다(스타듀밸리식).
 * - 쓸 수 있는 상자: 첫 보관 상자(c0, 가방의 '보관함' 탭과 같은 짐)는 어디서나, 나머지 상자는 같은 맵 6칸 안.
 * - 가방에 있는 것부터 쓰고, 모자라는 만큼만 상자에서 꺼내 쓴다. 실패하면 꺼낸 것은 그대로 돌아간다.
 * - 레벨이 있는 작물(variety.js)은 장부째 옮긴다(GardenVariety.transfer).
 * 모든 콘텐츠 모듈이 F.craft·F.upgrade·G.action을 감싼 뒤에 감싸야 해서 variety.js 다음, game.js 앞에 읽는다. */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.chests) return;
  const { num } = G._, T = F.TILE, C = G.chests, RANGE = 6;
  const V = () => window.GardenVariety;

  // 2026-12-15: 꺼 둔다. 작업대·요리·기계는 가방에 든 재료만 쓴다(상자에서 직접 꺼내 와야 한다).
  // 장치는 남겨 두었으니 다시 켜려면 G.chestPull.enabled = true.
  function boxes(s) {
    if (!G.chestPull?.enabled) return [];
    const px = num(s.player?.x) / T, py = num(s.player?.y) / T;
    return C.st(s).list.filter(b => b.id === 'c0' || (b.map === s.mapId && Math.hypot(b.x - px, b.y - py) <= RANGE));
  }
  // 상자에 든 수(근처 상자 합계)
  function nearCount(s, id) { return boxes(s).reduce((n, b) => n + num(C.itemsOf(s, b)[id]), 0); }
  // 상자 → 가방(칸 수 제한 없이 잠깐 넣는다). 레벨 장부도 함께. 잠깐 빌리는 것이라 퀵슬롯에는 등록하지 않는다.
  function take(s, b, id, k) {
    const items = C.itemsOf(s, b); k = Math.min(k, num(items[id])); if (k <= 0) return 0;
    const go = () => { items[id] -= k; if (!items[id]) delete items[id]; s.inventory[id] = num(s.inventory[id]) + k; return k; };
    return V() ? V().transfer(s, b.id, 'bag', id, go) : go();
  }
  function give(s, b, id, k) {
    k = Math.min(k, num(s.inventory[id])); if (k <= 0) return 0;
    const items = C.itemsOf(s, b);
    const go = () => { s.inventory[id] -= k; if (!s.inventory[id]) delete s.inventory[id]; items[id] = num(items[id]) + k; return k; };
    return V() ? V().transfer(s, 'bag', b.id, id, go) : go();
  }
  // need: {id: 개수} — 그만큼만 꺼낸다. null이면 근처 상자 재료를 모두 잠깐 꺼낸다(비용을 모르는 콘텐츠 동작).
  function withChests(s, need, fn) {
    if (!s?.inventory) return fn();
    const pulled = [], before = {};
    const want = need ? Object.entries(need).map(([id, n]) => [id, Math.max(0, num(n) - num(s.inventory[id]))]).filter(([, n]) => n > 0)
      : [...new Set(boxes(s).flatMap(b => Object.keys(C.itemsOf(s, b))))].map(id => [id, Infinity]);
    for (const [id] of want) before[id] = num(s.inventory[id]);
    for (let [id, n] of want) for (const b of boxes(s)) { if (n <= 0) break; const k = take(s, b, id, n); if (k) { pulled.push([b, id, k]); n -= k; } }
    if (!pulled.length) return fn();
    let r; const spent = [];
    try { r = fn(); }
    finally {
      // 가방에서 먼저 썼다고 보고, 상자 몫 중 남은 것을 꺼낸 상자로 되돌린다.
      const used = {}; for (const id in before) used[id] = Math.max(0, before[id] + pulled.filter(p => p[1] === id).reduce((a, p) => a + p[2], 0) - num(s.inventory[id]));
      for (const id in used) used[id] = Math.max(0, used[id] - before[id]);   // 상자에서 나간 몫
      for (const [b, id, k] of pulled) {
        const charged = Math.min(k, used[id]); used[id] -= charged;
        if (charged) spent.push(id);
        if (k - charged > 0) give(s, b, id, k - charged);
      }
      if (r?.ok) F.save?.(s);
    }
    if (r?.ok && r.text && spent.length) { const names = []; for (const id of spent) if (F.ITEMS[id] && !names.includes(F.ITEMS[id].name)) names.push(F.ITEMS[id].name); r.text += ` · 상자에서 ${names.slice(0, 3).join(', ')}${names.length > 3 ? ' 등' : ''}을 꺼내 썼습니다.`; }
    return r;
  }
  // 요리(F.craft), 도구 개량(F.upgrade): 필요한 양을 알 수 있다.
  const baseCraft = F.craft;
  F.craft = (s, id) => withChests(s, F.RECIPES[id]?.ingredients || {}, () => baseCraft(s, id));
  const baseUpgrade = F.upgrade;
  F.upgrade = (s, id) => {
    const u = F.UPGRADES[id], lv = num(s.upgrades?.[id]) + 1;
    const need = u?.materials ? Object.fromEntries(Object.entries(u.materials).map(([k, n]) => [k, n * lv])) : {};
    return withChests(s, need, () => baseUpgrade(s, id));
  };
  // 작업대의 콘텐츠 동작(무기·통발·기계·상자 만들기, 무기 강화, 가공 시작): 비용을 몰라서 근처 재료를 잠깐 다 꺼낸다.
  const PULL = { weapon: ['make'], weapon2: ['up'], trap: ['build'], machine: ['build', 'start', 'again'], chest: ['build', 'grow'] };
  const baseAction = G.action;
  G.action = (s, key, a, ...rest) => PULL[key]?.includes(a) ? withChests(s, null, () => baseAction(s, key, a, ...rest)) : baseAction(s, key, a, ...rest);

  // 화면용: 근처 상자 재료를 가방에 있는 것처럼 잠깐 더해 그린다(버튼이 '재료 부족'으로 막히지 않게). 그린 뒤 그대로 되돌린다.
  function peek(s, fn) {
    if (!s?.inventory) return fn();
    const add = {};
    for (const b of boxes(s)) for (const [id, n] of Object.entries(C.itemsOf(s, b))) if (num(n) > 0) add[id] = num(add[id]) + num(n);
    const keys = Object.keys(add); if (!keys.length) return fn();
    const before = Object.fromEntries(keys.map(id => [id, s.inventory[id]]));
    for (const id of keys) s.inventory[id] = num(s.inventory[id]) + add[id];
    try { return fn(); } finally { for (const id of keys) { if (before[id] === undefined) delete s.inventory[id]; else s.inventory[id] = before[id]; } }
  }
  for (const k of ['chestBench', 'weaponBench', 'trapBench']) { const base = G[k]; if (typeof base === 'function') G[k] = (s, ...a) => peek(s, () => base(s, ...a)); }
  const basePanel = G.panel;
  G.panel = (s, id, ...a) => /^machine-/.test(String(id)) ? peek(s, () => basePanel(s, id, ...a)) : basePanel(s, id, ...a);

  G.chestPull = { boxes, nearCount, withChests, peek, RANGE, enabled: false };
})();
