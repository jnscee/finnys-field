/* 2단계 농업 품종 개량 (2-1 품종 레벨, 2-3 종자 도감·등록, 2-5 저장 설계).
 *
 * ■ 저장 설계(2-5)
 *  - 아이템 ID와 수량 인벤토리(s.inventory, s.storage, 상자 items)는 그대로다. 품질(_prime·_gold)도 그대로다.
 *  - 품종 레벨은 별도 장부 content.variety.lv[상자][아이템] = { 레벨: 개수 } 에 Lv.2 이상만 적는다.
 *    장부에 없는 나머지 = Lv.1. 그래서 예전 저장은 아무것도 바꾸지 않아도 모두 Lv.1이 된다.
 *  - 다른 코드가 수량을 줄이면(요리·의뢰·선물·출하…) 자연히 Lv.1부터, 그다음 낮은 레벨부터 빠진다(장부 > 수량이면 낮은 레벨부터 정리).
 *  - 가방↔상자 이동은 레벨을 그대로 옮긴다(transfer). 서로 다른 레벨이 섞이거나 사라지지 않는다.
 *  - 수확·가공·요리처럼 '어떤 레벨이 생겼는지'가 정해지는 곳은 use()로 감싸 늘어난 수량에 레벨을 붙인다.
 *  - 상자: 'bag'(가방), 'c0'(첫 보관 상자 = s.storage), 'c1'… (storage.js 상자).
 *
 * ■ 레벨 효과(2-1): Lv.L 마다 판매가 +5%, 특상 전환 +2.5%, 추가 수확 +4%, 밤사이 한 단계 더 자랄 확률 +3%,
 *   가공품·요리는 재료의 평균 레벨을 이어받아 그 값과 회복량이 오른다(+5%/Lv). 품질과 레벨은 따로 간다. */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const { num, rec, ok, fail, josa } = G._, I = F.ITEMS;
  const MAX = 10;
  const EFF = L => ({ sell: .05 * (L - 1), quality: .025 * (L - 1), extra: .04 * (L - 1), grow: .03 * (L - 1), cook: .05 * (L - 1) });
  const QN = ['보통', '특상', '최상'];
  const baseOf = id => String(id).replace(/_(prime|gold)$/, '');
  const qOf = id => /_gold$/.test(id) ? 2 : /_prime$/.test(id) ? 1 : 0;
  const cropOf = id => { const b = baseOf(id); return F.CROPS?.[b] && I[b]?.type === 'crop' ? b : null; };
  const seedCrop = id => I[id]?.type === 'seed' && F.CROPS?.[I[id].crop] ? I[id].crop : null;

  // ---------- 장부 ----------
  function V(s) {
    const c = s.content || (s.content = {});
    if (!rec(c.variety)) c.variety = {};
    const v = c.variety;
    if (!rec(v.lv)) v.lv = {};
    if (!rec(v.book)) v.book = {};
    if (!rec(v.opt)) v.opt = {};
    v.opt.useLow = v.opt.useLow !== false;       // 요리·의뢰에는 낮은 레벨부터
    v.opt.plantHigh = v.opt.plantHigh !== false; // 심을 때는 높은 레벨부터
    v.shipBonus = Math.max(0, Math.floor(num(v.shipBonus)));
    return v;
  }
  const box = (s, key) => key === 'bag' ? (s.inventory || {}) : key === 'c0' ? (s.storage || {}) : (G.chests?.boxOf?.(s, key)?.items || {});
  const total = d => Object.values(d).reduce((a, b) => a + b, 0);
  // 한 상자·한 아이템의 레벨 분포 {레벨: 개수} (Lv.1 포함). 장부가 수량보다 많으면 낮은 레벨부터 정리한다.
  function dist(s, key, id) {
    const book = (V(s).lv[key] ||= {}), count = Math.max(0, Math.floor(num(box(s, key)[id])));
    const d = book[id]; let sum = 0;
    if (rec(d)) {
      for (const k of Object.keys(d)) { const L = +k, n = Math.floor(num(d[k])); if (!(Number.isInteger(L) && L >= 2 && L <= MAX) || n <= 0) delete d[k]; else { d[k] = n; sum += n; } }
      if (sum > count) { let over = sum - count; for (const L of Object.keys(d).map(Number).sort((a, b) => a - b)) { const t = Math.min(over, d[L]); d[L] -= t; over -= t; if (!d[L]) delete d[L]; if (!over) break; } sum = count; }
      if (!Object.keys(d).length) delete book[id];
    } else if (d !== undefined) delete book[id];
    const out = {}; if (count - sum > 0) out[1] = count - sum;
    if (rec(book[id])) for (const k in book[id]) out[k] = book[id][k];
    return out;
  }
  function setDist(s, key, id, full) {
    const book = (V(s).lv[key] ||= {}), d = {};
    for (const [k, n] of Object.entries(full)) if (+k >= 2 && n > 0) d[k] = n;
    if (Object.keys(d).length) book[id] = d; else delete book[id];
  }
  const pick = (d, n, high) => { const out = {}; for (const L of Object.keys(d).map(Number).sort((a, b) => high ? b - a : a - b)) { const t = Math.min(n, d[L]); if (t > 0) { out[L] = t; n -= t; } if (!n) break; } return out; };
  const levelOf = (s, key, id) => Math.max(0, ...Object.keys(dist(s, key, id)).map(Number));
  const avg = taken => { let n = 0, sum = 0; for (const t of Object.values(taken)) for (const [L, k] of Object.entries(t)) { n += k; sum += L * k; } return n ? sum / n : 1; };

  // 어떤 동작을 감싸 전후 수량을 비교한다. 줄어든 것은 opts.high(id)면 높은 레벨부터, 아니면 낮은 레벨부터 뺀 것으로 장부를 맞추고,
  // 늘어난 것에는 opts.level(id, taken) 레벨을 붙인다(없으면 Lv.1). 내부에서 아이템이 오가도 '최종 증감'만 본다.
  function use(s, fn, opts = {}, keys = ['bag', 'c0']) {
    const before = keys.map(key => { const b = box(s, key), m = {}; for (const id of new Set([...Object.keys(b), ...Object.keys(V(s).lv[key] || {})])) m[id] = dist(s, key, id); return [key, m]; });
    const r = fn();
    const taken = {}, gained = {};
    for (const [key, m] of before) {
      const b = box(s, key);
      for (const id of new Set([...Object.keys(m), ...Object.keys(b)])) {
        const was = m[id] || {}, wasN = total(was), now = Math.max(0, Math.floor(num(b[id])));
        if (now < wasN) {
          const t = pick(was, wasN - now, !!opts.high?.(id)), rest = { ...was };
          for (const L in t) { rest[L] -= t[L]; (taken[id] ||= {})[L] = (taken[id][L] || 0) + t[L]; }
          setDist(s, key, id, rest);
        } else setDist(s, key, id, was);
      }
    }
    for (const [key, m] of before) {
      const b = box(s, key);
      for (const id of Object.keys(b)) {
        const was = m[id] || {}, add = Math.max(0, Math.floor(num(b[id]))) - total(was);
        if (add <= 0) continue;
        const L = Math.max(1, Math.min(MAX, Math.round(num(opts.level?.(id, taken)) || 1))), rest = { ...was };
        rest[L] = (rest[L] || 0) + add; setDist(s, key, id, rest);
        (gained[id] ||= {})[L] = (gained[id][L] || 0) + add;
      }
    }
    return { r, taken, gained };
  }
  // 정확한 레벨로 꺼내기·넣기
  function takeAt(s, id, L, n = 1) {
    const d = dist(s, 'bag', id); if ((d[L] || 0) < n) return false;
    const rest = { ...d }; rest[L] -= n;
    if (!F.removeItem(s, id, n)) return false;
    setDist(s, 'bag', id, rest); return true;
  }
  function giveAt(s, id, n, L) {
    const d = dist(s, 'bag', id);
    if (!F.addItem(s, id, n)) return false;
    if (L >= 2) { d[L] = (d[L] || 0) + n; setDist(s, 'bag', id, d); }
    return true;
  }
  // 상자와 같은 순서로 품종을 옮긴다. 수량을 바꾸기 전에 호출한다.
  function moveGroundLevels(s, drop, n, intoBag) {
    const bag=dist(s,'bag',drop.id);
    const ground=drop.levels|| (intoBag?{1:drop.qty}:{});
    const [from,to]=intoBag?[ground,bag]:[bag,ground];
    for (const [L,k] of Object.entries(pick(from,n,false))) {
      to[L]=(to[L]||0)+k;
      from[L]-=k;
      if (!from[L]) delete from[L];
    }
    setDist(s,'bag',drop.id,bag);
    drop.levels=ground;
  }
  // 상자 사이 이동: 옮긴 수만큼 낮은 레벨부터 그대로 옮긴다.
  function transfer(s, from, to, id, fn) {
    const a = dist(s, from, id), b = dist(s, to, id), na = total(a);
    const r = fn();
    const moved = na - Math.max(0, Math.floor(num(box(s, from)[id])));
    if (moved > 0) {
      const t = pick(a, moved, false), ra = { ...a }, rb = { ...b };
      for (const L in t) { ra[L] -= t[L]; rb[L] = (rb[L] || 0) + t[L]; }
      setDist(s, from, id, ra); setDist(s, to, id, rb);
    }
    return r;
  }

  // ---------- 종자 도감 기록(2-3) ----------
  function bk(s, crop) {
    const b = V(s).book; const e = rec(b[crop]) ? b[crop] : (b[crop] = {});
    for (const k of ['max', 'planted', 'harvested', 'best', 'rare']) e[k] = Math.max(0, Math.floor(num(e[k])));
    e.max = Math.max(1, Math.min(MAX, e.max || 1)); e.best = Math.min(2, e.best);
    if (!Array.isArray(e.log)) e.log = []; if (!Array.isArray(e.rareLog)) e.rareLog = []; if (!rec(e.rew)) e.rew = {};
    return e;
  }
  const REWARDS = [[5, 100, '품종 Lv.5 달성'], [10, 500, '품종 Lv.10 달성 · 최고 품종']];
  function reachLevel(s, crop, L, notes) {
    const e = bk(s, crop); if (L <= e.max) return;
    e.max = L;
    for (const [need, gold, title] of REWARDS) if (L >= need && !e.rew[need]) { e.rew[need] = s.day; s.gold += gold; notes?.push(`${I[crop].name} ${title}! 보상 ${window.coin(gold)}`); }
  }
  function improved(s, crop, from, to, why) {
    const e = bk(s, crop), notes = [];
    e.log.unshift({ d: s.day, f: from, t: to, w: why || '' }); e.log.length = Math.min(e.log.length, 12);
    reachLevel(s, crop, to, notes);
    return notes;
  }
  const RARE_NAMES = ['황금빛', '은빛', '무지갯빛', '쌍둥이', '하트 모양', '별 무늬'];

  // ---------- 효과 연결 ----------
  const mode = s => ({ high: () => !V(s).opt.useLow });
  // 판매·출하: 판 것의 레벨만큼 값을 더 쳐 준다(출하는 다음 날 아침에 함께).
  const bonusOf = (s, taken) => { let g = 0; for (const [id, t] of Object.entries(taken)) for (const [L, n] of Object.entries(t)) g += Math.round((I[id]?.sell || 0) * EFF(+L).sell * n); return g; };
  const shippingBonusFor = (s, id, qty) => bonusOf(s, { [id]: pick(dist(s, 'bag', id), qty, true) });
  F.hooks.shippingBonus = s => V(s).shipBonus;
  F.hooks.clearShippingBonus = s => { const v = V(s); v.shipBonus = Math.max(0, Math.floor(num(v.shipBonusLate))); v.shipBonusLate = 0; };
  const baseSell = F.sell;
  F.sell = (s, id, q) => {
    const { r, taken } = use(s, () => baseSell(s, id, q), { high: () => true });   // 팔 때는 레벨 높은 것부터(값을 더 받도록)
    if (!r?.ok) return r;
    const g = bonusOf(s, taken); if (!g) return r;
    s.gold += g; s.stats.earned = num(s.stats.earned) + g; F.save(s);
    return { ...r, text: `${r.text} · 품종 보너스 ${window.coin(g)}`, income: num(r.income) + g };
  };
  const baseShip = F.ship;
  F.ship = (s, id, q) => {
    const { r, taken } = use(s, () => baseShip(s, id, q), { high: () => true });
    if (!r?.ok) return r;
    const g = bonusOf(s, taken); if (!g) return r;
    V(s).shipBonus += g; F.save(s);
    return { ...r, text: `${r.text} 품종 보너스 ${window.coin(g)}도 함께 받습니다.` };
  };
  // 요리·제작: 재료 레벨의 평균을 완성품이 이어받는다.
  const baseCraft = F.craft;
  F.craft = (s, id) => {
    // 3-8: 특상·최상 재료(작물·축산물)를 쓰면 요리 레벨이 +1·+2 더 붙어 회복이 오른다
    const { r } = use(s, () => baseCraft(s, id), { ...mode(s), level: (gid, taken) => avg(taken) + Math.max(0, ...Object.keys(taken).map(qOf)) });
    // 모델의 자동 저장 이후에 재료와 완성품 장부가 바뀐다. 단건 제작도 이 결과를 남긴다.
    if (r?.ok) F.save(s);
    return r;
  };
  // 먹기: 높은 레벨 요리일수록 더 회복
  const baseConsume = F.consume;
  F.consume = (s, id) => {
    const hp = s.player.hp, rp = s.player.rp;
    const { r, taken } = use(s, () => baseConsume(s, id), { high: () => true });
    if (!r?.ok) return r;
    const L = avg(taken), e = EFF(L).cook;
    if (e > 0 && I[id]) {
      const dh = Math.round(num(I[id].hp) * e), dr = Math.round(num(I[id].rp) * e);
      s.player.hp = Math.min(s.player.maxHp, s.player.hp + dh); s.player.rp = Math.min(s.player.maxRp, s.player.rp + dr); F.save(s);
      if (dh || dr) return { ...r, text: `${r.text || ''} 품종 Lv.${Math.round(L)} 요리라 더 기운이 납니다.`.trim() };
    }
    return r;
  };
  // 의뢰·선물: 낮은 레벨부터(설정으로 바꿀 수 있음)
  for (const fn of ['claimQuest', 'gift']) {
    const base = F[fn]; if (typeof base !== 'function') continue;
    F[fn] = (...a) => {
      const { r } = use(a[0], () => base(...a), mode(a[0]));
      if (fn === 'gift' && r?.ok) F.save(a[0]); // 내부 저장 이후 정리한 품종 장부도 자동 저장
      return r;
    };
  }
  // 방문객은 F.gift를 거치지 않는다. 저택 식구(스네이크) 위임에는 중복 적용하지 않는다.
  const baseGuestGift = G.guestGift;
  if (typeof baseGuestGift === 'function') G.guestGift = (s, id, item) => {
    if (G.GUESTS[id]?.resident) return baseGuestGift(s, id, item);
    const { r } = use(s, () => baseGuestGift(s, id, item), mode(s));
    if (r?.ok) F.save(s);
    return r;
  };
  // 가방↔첫 보관 상자
  for (const [fn, from, to] of [['deposit', 'bag', 'c0'], ['withdraw', 'c0', 'bag']]) {
    const base = F[fn];
    F[fn] = (s, id, q) => transfer(s, from, to, id, () => base(s, id, q));
  }
  // 콘텐츠 동작(의뢰·납품 등): 낮은 레벨부터. 상자·기계·저장실·화단·납품은 각자 처리한다.
  const baseAction = G.action;
  const SELF = new Set(['chest', 'machine', 'cellar', 'bed', 'seedbook', 'bundle']);
  G.action = (s, key, ...rest) => {
    if (SELF.has(key) || !s?.inventory) {
      if (key !== 'cellar') return baseAction(s, key, ...rest);
      return cellar(s, key, rest);
    }
    return use(s, () => baseAction(s, key, ...rest), mode(s)).r;
  };
  // 저장실: 맡길 때 재료 레벨을 기억했다가, 꺼낼 때 완성품에 붙인다.
  function cellar(s, key, rest) {
    const [a] = rest, c = s.content?.cellar;
    if (a === 'start') {
      const n0 = c?.jobs?.length || 0;
      const { r, taken } = use(s, () => baseAction(s, key, ...rest), mode(s));
      if (r?.ok && c?.jobs?.length > n0) c.jobs[c.jobs.length - 1].lv = Math.round(avg(taken));
      return r;
    }
    if (a === 'collect') {
      const done = (c?.jobs || []).filter(j => j.ready <= s.day), PROCESS = G.cellar?.PROCESS || [];
      const lvFor = {}; for (const j of done) { const p = PROCESS.find(x => x[0] === j.p); if (!p) continue; for (const [id, n] of Object.entries(p[4])) { const e = (lvFor[id] ||= [0, 0]); e[0] += n * (j.lv || 1); e[1] += n; } }
      return use(s, () => baseAction(s, key, ...rest), { level: id => lvFor[id] ? lvFor[id][0] / lvFor[id][1] : 1 }).r;
    }
    return baseAction(s, key, ...rest);
  }

  // 밭: 심기(높은 레벨부터)·수확(레벨 이어받기, 추가 수확·특상 전환)·도감 기록
  const baseFarm = F.farmAction;
  F.farmAction = (s, i, tool, seedId) => {
    const p = F.activePlots(s)?.[i], hadCrop = p?.crop, L = Math.max(1, Math.min(MAX, Math.floor(num(p?.lv)) || 1));
    if (tool === 'seed' && p && !p.crop && seedCrop(seedId)) {
      const v = V(s);
      const { r, taken } = use(s, () => baseFarm(s, i, tool, seedId), { high: id => id === seedId ? v.opt.plantHigh : !v.opt.useLow });
      if (r?.ok && p.crop) { const t = taken[seedId] || {}; p.lv = Math.max(1, ...Object.keys(t).map(Number)); bk(s, p.crop).planted++; F.save(s); }
      return r;
    }
    if (tool === 'harvest' && hadCrop) {
      const { r, gained } = use(s, () => baseFarm(s, i, tool, seedId), { level: id => cropOf(id) === hadCrop ? L : 1 });
      if (!r?.ok) return r;
      const extra = [], e = EFF(L);
      let n = Object.entries(gained).filter(([id]) => cropOf(id) === hadCrop).reduce((a, [, t]) => a + total(t), 0);
      if (n > 0 && Math.random() < e.extra && giveAt(s, hadCrop, 1, L)) { n++; extra.push('품종 덕분에 하나 더 거뒀습니다.'); }
      if (n > 0 && Math.random() < e.quality && I[hadCrop + '_prime'] && (dist(s, 'bag', hadCrop)[L] || 0) > 0 && takeAt(s, hadCrop, L)) {
        if (giveAt(s, hadCrop + '_prime', 1, L)) extra.push('품종 덕분에 특상품이 하나 더 나왔습니다.'); else giveAt(s, hadCrop, 1, L);
      }
      const e2 = bk(s, hadCrop); e2.harvested += n;
      for (const id of Object.keys(gained)) if (cropOf(id) === hadCrop) e2.best = Math.max(e2.best, qOf(id));
      if (dist(s, 'bag', hadCrop + '_gold')[L]) e2.best = 2; else if (dist(s, 'bag', hadCrop + '_prime')[L]) e2.best = Math.max(e2.best, 1);
      reachLevel(s, hadCrop, L);
      if (!p.crop) delete p.lv;
      F.save(s);
      const lvText = L > 1 ? ` (품종 Lv.${L})` : '';
      return { ...r, text: `${r.text}${lvText}${extra.length ? ' ' + extra.join(' ') : ''}`, varietyLevel: L };
    }
    return baseFarm(s, i, tool, seedId);
  };

  // 밤사이: 레벨 높은 작물은 한 단계 더 자랄 수 있다.
  G.extend({
    ensure(c, s) { if (s) V(s); },
    sleep(s, notes) {
      let grew = 0;
      for (const p of F.allPlots(s)) {
        const L = Math.floor(num(p.lv)); if (!p.crop || L < 2) continue;
        const days = F.CROPS[p.crop]?.days || 0;
        if (p.growth > 0 && p.growth < days && Math.random() < EFF(L).grow) { p.growth++; grew++; }
      }
      if (grew) notes.push(`품종 좋은 작물 ${grew}포기가 밤사이 한 단계 더 자랐습니다.`);
    },
    actions: { seedbook: (s, a, b, c) => bookAct(s, a, b, c) }
  });

  // ---------- 종자 도감·등록(2-3, 2-2 복구) ----------
  const seedOf = crop => Object.keys(I).find(id => I[id].type === 'seed' && I[id].crop === crop);
  const regPrice = (crop, L) => Math.round((I[seedOf(crop)]?.price || 40) * (1 + (L - 1) * .6));
  function bookAct(s, a, b, c) {
    const v = V(s);
    if (a === 'opt') { if (!['useLow', 'plantHigh'].includes(b)) return fail('알 수 없는 설정입니다.'); v.opt[b] = !v.opt[b]; F.save(s); return ok('', { panel: 'seedbook' }); }
    if (a === 'buy') {
      const crop = b, L = Math.floor(num(c)), e = v.book[crop], seed = seedOf(crop);
      if (!F.CROPS[crop] || !seed || !e || L < 2 || L > num(e.max)) return fail('등록된 품종이 아닙니다.');
      const price = regPrice(crop, L);
      if (s.gold < price) return fail(`${window.coin(price)}이 필요합니다.`);
      if (F.roomFor(s, seed) < 1) return fail('가방에 자리가 없습니다.');
      s.gold -= price; giveAt(s, seed, 1, L); F.save(s);
      return ok(`등록 종자에서 ${I[seed].name} Lv.${L} 1개를 받았습니다 · ${window.coin(price)}`, { panel: 'seedbook' });
    }
    return fail('알 수 없는 동작입니다.');
  }
  function bookPanel(s, icon) {
    const v = V(s), crops = Object.keys(F.CROPS).filter(c => I[c] && seedOf(c));
    const rows = crops.map(c => {
      const e = v.book[c] ? bk(s, c) : null, seen = e && (e.planted || e.harvested);
      if (!seen) return `<div class="vb-row unknown"><span class="vb-ico">${icon(seedOf(c))}</span><b>${I[c].name}</b><small>아직 기른 적이 없습니다</small></div>`;
      const last = e.log[0], rare = e.rareLog[0];
      const reg = e.max >= 2 ? `<span class="vb-reg">${Array.from({ length: e.max - 1 }, (_, k) => k + 2).map(L => `<button class="small-btn" data-content="seedbook:buy:${c}:${L}" ${s.gold >= regPrice(c, L) ? '' : 'disabled'} title="${window.coin(regPrice(c, L))}">Lv.${L}</button>`).join('')}</span>` : '';
      return `<div class="vb-row"><span class="vb-ico">${icon(c)}</span><b>${I[c].name}</b>
        <span class="vb-lv">최고 Lv.${e.max}${e.rew[10] ? ' 👑' : e.rew[5] ? ' ★' : ''}</span>
        <small>심은 횟수 ${e.planted} · 거둔 수 ${e.harvested} · 최고 품질 ${QN[e.best]}${e.rare ? ` · 희귀 변이 ${e.rare}` : ''}</small>
        <small class="vb-log">${last ? `${last.d}일 Lv.${last.f}→Lv.${last.t}${last.w ? ' · ' + last.w : ''}` : '개량 기록 없음'}${rare ? ` · ${rare.d}일 ${rare.n} ${I[c].name}` : ''}</small>
        ${reg ? `<div class="vb-regline"><small>등록 종자 받기</small>${reg}</div>` : ''}</div>`;
    }).join('');
    const tog = (k, t) => `<button class="fe-tool${v.opt[k] ? ' on' : ''}" data-content="seedbook:opt:${k}">${v.opt[k] ? '✓ ' : ''}${t}</button>`;
    return `<div class="vb-wrap">
      <p class="vb-note">같은 작물을 거듭 길러 씨앗 추출기로 씨앗을 받으면 품종 레벨이 오릅니다(최대 Lv.10). 레벨마다 판매가 +5%, 특상 +2.5%, 추가 수확 +4%, 성장 +3%. 가공품·요리는 재료 레벨을 이어받습니다.
      한 번 오른 품종은 여기 등록되어, 씨앗을 다 써도 다시 받을 수 있습니다.</p>
      <div class="vb-opts">${tog('plantHigh', '심을 때 높은 레벨부터')}${tog('useLow', '요리·의뢰에 낮은 레벨부터')}</div>
      <div class="vb-list">${rows}</div>
      <p class="vb-note">보상: 작물마다 Lv.5에 ${window.coin(100)}, Lv.10에 ${window.coin(500)}.</p></div>`;
  }
  const basePanel = G.panel;
  G.panel = (s, id, icon) => id === 'seedbook' ? { title: '종자 도감', html: bookPanel(s, icon) } : basePanel?.(s, id, icon);

  // 가방 상세: 레벨 분포와 도감 바로가기
  function detail(s, id, key = 'bag') {
    if (!I[id]) return '';
    const d = dist(s, key, id), levels = Object.keys(d).map(Number).sort((a, b) => b - a);
    const c = cropOf(id) || seedCrop(id);
    if (!c && levels.every(L => L === 1)) return '';
    const parts = levels.map(L => `<span class="vb-chip${L >= 2 ? ' hi' : ''}">Lv.${L} ×${d[L]}</span>`).join('');
    return `<div class="vb-detail"><b>품종</b>${parts || '<span class="vb-chip">없음</span>'}${c ? `<button class="small-btn" data-open="panel:seedbook">종자 도감</button>` : ''}</div>`;
  }

  window.GardenVariety = { shippingBonusFor, SELF, MAX, EFF, V, dist, setDist, use, takeAt, giveAt, transfer, moveGroundLevels, levelOf, detail, bk, improved, reachLevel, avg, cropOf, seedCrop, RARE_NAMES, regPrice, seedOf };
})();
