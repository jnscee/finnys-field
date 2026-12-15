/* 여왕 폐하께 올릴 진상품: 계절마다 여덟 가지(작물 2 · 물고기 2 · 채집물 2 · 직접 만든 요리 2)를 모아 세바스찬에게 건넨다.
   계절의 마지막 날까지 받고, 다음 계절 첫 아침에 채운 수대로 하사금이 온다. 5일째부터.
   목록은 해와 계절로 정해진다(저장마다 같다). 씨앗을 살 수 있는 작물, 뒤뜰과 뒷숲에서 낚이는 물고기만 고른다.
   저장: s.content.tribute { key: '해-계절', got: [칸 번호…], dishes: [건넨 요리 id…], told: 처음 본 날 } */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G?.extend) return;
  const { I, R, num, rec, ok, fail, josa, ensure, hash, FORAGE, FISH } = G._;
  const OPEN_DAY = 5, SEASON_DAYS = 28;
  const SKIP = ['tulip', 'sunflower', 'rose', 'black_rose', 'blue_rose', 'hops', 'herb', 'white_strawberry', 'kunlun_peach'];
  const keyOf = d => `${d.year}-${d.index}`;
  const open = s => s.day >= OPEN_DAY;
  const by = (list, ...salt) => [...list].sort((a, b) => hash(...salt, a) - hash(...salt, b));
  const cooked = id => I[id]?.type === 'food' && Object.values(R).some(r => r.output && id in r.output);
  // 목록은 계절이 시작될 때(처음 볼 때) 한 번 정해서 저장해 둔다: 도중에 새 씨앗이 풀려도 칸이 바뀌지 않는다.
  function draw(s, d = F.getSeason(s)) {
    const se = d.index, salt = ['tribute', d.year, se];
    const buyable = c => I[c.id] && !SKIP.includes(c.id) && I[c.id + '_seed']?.price && (!F.itemUnlocked || F.itemUnlocked(s, c.id + '_seed'));
    const crops = Object.values(F.CROPS).filter(c => buyable(c) && (!c.seasons || c.seasons.includes(se)));
    const own = c => c.seasons ? 0 : 1;   // 그 계절에만 나는 작물을 먼저
    const order = (list, tag) => by(list.map(c => c.id), ...salt, tag).sort((a, b) => own(F.CROPS[a]) - own(F.CROPS[b]));
    const quick = order(crops.filter(c => c.days <= 6), 'q'), slow = order(crops.filter(c => c.days > 6 && c.days <= 14), 's');
    const cropA = quick[0] || 'turnip', cropB = slow[0] || quick[1] || 'potato';
    const fish = FISH.filter(f => f[1] !== 'deep' && (!f[2] || f[2].includes(se)) && I[f[0]]);
    const easy = by([...new Set(fish.filter(f => f[5] === 1).map(f => f[0]))], ...salt, 'f1'), mid = by([...new Set(fish.filter(f => f[5] === 2).map(f => f[0]))], ...salt, 'f2');
    const forage = by((FORAGE[se] || []).filter(id => I[id]), ...salt, 'g');
    return [
      { kind: 'crop', id: cropA, n: 5 }, { kind: 'crop', id: cropB, n: 3 },
      { kind: 'fish', id: easy[0] || 'crucian', n: 2 }, { kind: 'fish', id: mid[0] || easy[1] || 'carp', n: 1 },
      { kind: 'forage', id: forage[0] || 'wild_greens', n: 4 }, { kind: 'forage', id: forage[1] || forage[0] || 'wild_greens', n: 3 },
      { kind: 'dish' }, { kind: 'dish' }
    ];
  }
  const st = s => {
    const c = ensure(s), k = keyOf(F.getSeason(s));
    if (!rec(c.tribute) || c.tribute.key !== k) c.tribute = { ...(rec(c.tribute) ? { last: c.tribute.last } : {}), key: k, got: [], dishes: [] };
    if (!Array.isArray(c.tribute.list) || c.tribute.list.length !== 8 || c.tribute.list.some(x => !x || (x.kind !== 'dish' && !I[x.id]))) c.tribute.list = draw(s);
    if (!Array.isArray(c.tribute.got)) c.tribute.got = []; if (!Array.isArray(c.tribute.dishes)) c.tribute.dishes = [];
    return c.tribute;
  };
  const spec = s => st(s).list;
  const filled = t => t.got.length;
  // 요리 칸: 직접 만든 요리 가운데 아직 올리지 않은 것. 값이 싼 것부터 낸다.
  const dishFor = (s, t, taken = []) => Object.keys(s.inventory || {}).filter(id => num(s.inventory[id]) > 0 && cooked(id) && !t.dishes.includes(id) && !taken.includes(id)).sort((a, b) => num(I[a].sell) - num(I[b].sell))[0];
  function ready(s) {
    const t = st(s), list = spec(s), out = [], taken = [];
    list.forEach((x, i) => {
      if (t.got.includes(i)) return;
      if (x.kind === 'dish') { const id = dishFor(s, t, taken); if (id) { taken.push(id); out.push({ i, id, n: 1 }); } }
      else if (num(s.inventory[x.id]) >= x.n) out.push({ i, id: x.id, n: x.n });
    });
    return out;
  }
  const slotName = (x, t, i) => x.kind === 'dish' ? (t.got.includes(i) ? I[t.dishes[t.got.filter(g => g >= 6).sort((a, b) => a - b).indexOf(i)]]?.name || '요리' : '직접 만든 요리') : `${I[x.id].name} ${x.n}개`;
  const daysLeft = s => SEASON_DAYS - F.getSeason(s).day;
  const GRADES = [[8, 3000, '여덟 가지를 모두 올렸습니다'], [6, 1500, ''], [4, 600, '']];
  function hand(s) {
    const t = st(s), list = spec(s), give = ready(s);
    if (!give.length) {
      const rest = list.map((x, i) => t.got.includes(i) ? '' : slotName(x, t, i)).filter(Boolean);
      if (!rest.length) return ok('', { sceneTitle: '여왕 폐하의 진상품', lines: ['이번 계절의 상자는 이미 봉했습니다, 피니. 뚜껑을 다시 열어 보려 하지 마세요.', '피니안|한 번만 더 보면 안 돼요? ……안 열게요! 만지지도 않을게요!'] });
      return ok('', { sceneTitle: '여왕 폐하의 진상품', lines: [`아직 남은 것은 ${rest.join(', ')}입니다, 피니. 이번 계절이 끝나기 전까지입니다.`, '피니안|네! 계절이 안 끝나게 붙잡고 있을게요!', '붙잡을 것은 계절이 아니라 낚싯대와 괭이입니다.'] });
    }
    for (const g of give) { if (!F.removeItem(s, g.id, g.n)) continue; t.got.push(g.i); if (list[g.i].kind === 'dish') t.dishes.push(g.id); }
    t.got.sort((a, b) => a - b); F.save(s);
    const names = give.map(g => I[g.id].name).join(', '), all = filled(t) >= list.length;
    return ok(`진상품 ${filled(t)} / ${list.length}`, { sceneTitle: '여왕 폐하의 진상품', lines: all
      ? [`${names}. ……여덟 가지가 모두 찼습니다, 피니. 궁으로 보낼 상자를 봉하겠습니다.`, '피니안|제가 마차까지 들어다 드릴게요!', '상자를 안아 올리지 마세요. 지난번 상자는 그 뒤로 뚜껑이 닫히지 않습니다.']
      : [`${names}. 확인했습니다, 피니. 궁으로 보낼 상자에 넣어 두겠습니다.`, ['피니안|폐하께서 이걸 드시는 거예요? ……씻어서 가져올걸 그랬어요!', '피니안|상자가 다 차면 저도 궁에 가 볼 수 있어요?', '피니안|이름표에 제 이름도 써 주세요! 크게요!'][filled(t) % 3], ['제가 씻겠습니다. 피니가 씻으면 껍질이 남지 않습니다.', '상자만 갑니다, 피니.', '상자에는 팬텀하이브의 문장만 찍습니다.'][filled(t) % 3]] });
  }
  // 수첩 카드: 종류별 네 묶음(작물·물고기·채집물·요리) × 두 칸. 칸마다 그림·이름·가진 수.
  function card(s) {
    if (!open(s)) return '';
    const t = st(s), list = spec(s), d = F.getSeason(s), n = filled(t), can = ready(s), left = daysLeft(s), icon = id => window.itemIcon?.(id) || '';
    const dishIds = t.got.filter(g => g >= 6).sort((a, b) => a - b);
    const slot = (x, i) => {
      const got = t.got.includes(i), dish = x.kind === 'dish', id = dish ? (got ? t.dishes[dishIds.indexOf(i)] : can.find(c => c.i === i)?.id) : x.id;
      const have = dish ? 0 : Math.min(x.n, num(s.inventory[x.id])), able = !got && can.some(c => c.i === i);
      const name = id && I[id] ? I[id].name : '직접 만든 요리', sub = got ? '올렸습니다' : dish ? (able ? '준비됨' : '아무 요리나 하나') : `${have} / ${x.n}${able ? ' · 준비됨' : ''}`;
      return `<div class="tb-slot ${got ? 'ok' : able ? 'can' : ''}"><span class="tb-icon">${id && I[id] ? icon(id) : '<i class="tb-plate"></i>'}</span><div><b>${name}</b><small>${sub}</small></div>${got ? '<em>✓</em>' : ''}</div>`;
    };
    const group = (title, from) => `<section class="tb-group"><h4>${title}</h4>${slot(list[from], from)}${slot(list[from + 1], from + 1)}</section>`;
    const prize = GRADES.slice().reverse().map(g => `<li class="${n >= g[0] ? 'hit' : ''}"><b>${g[0]}가지</b><span>${window.priceTag(g[1])}</span></li>`).join('');
    return `<article class="tribute-card ${can.length ? 'ready' : ''}"><header><div><small>여왕 폐하께 올리는 상자</small><h3>${d.name}의 진상품</h3></div><span class="tb-left">${n >= list.length ? '상자를 봉했습니다' : left ? `${left}일 남음` : '오늘까지'}</span></header>
      <div class="tb-groups">${group('작물', 0)}${group('물고기', 2)}${group('채집물', 4)}${group('요리', 6)}</div>
      <footer><div class="tb-count"><b>${n}</b> / ${list.length}<div class="tb-pips">${list.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div></div><ol class="tb-prize">${prize}</ol><p class="tb-to">${can.length ? `세바스찬에게 ${can.length}가지를 건넬 수 있습니다` : '모은 것은 세바스찬에게 건넵니다'}</p></footer></article>`;
  }
  G.extend({
    ensure(c) { if (!rec(c.tribute)) c.tribute = null; },
    scenes(s, npc) {
      if (npc !== 'sebastian' || !open(s)) return [];
      const t = st(s), can = ready(s).length, fresh = t.told !== t.key;
      return [{ title: can ? `여왕 폐하의 진상품 · ${can}가지 올리기` : '여왕 폐하의 진상품', mark: can ? '!' : fresh ? '?' : '', start: () => { t.told = t.key; return hand(s); } }];
    },
    sleep(s, notes) {
      const c = ensure(s), d = F.getSeason(s), old = rec(c.tribute) ? c.tribute : null;
      // 계절이 바뀐 아침: 지난 계절 상자를 평가한다.
      if (old && old.key !== keyOf(d) && old.key) {
        const n = (old.got || []).length, g = GRADES.find(x => n >= x[0]), prev = ['봄', '여름', '가을', '겨울'][+String(old.key).split('-')[1]] || '지난 계절';
        if (g) { const pay = Math.round(g[1] * (1 + .25 * Math.max(0, (+String(old.key).split('-')[0] || 1) - 1))); s.gold += pay; if (s.stats) s.stats.earned = num(s.stats.earned) + pay;
          if (n >= 8) { s.player.maxRp += 5; s.player.rp = s.player.maxRp; }
          notes.push(`${prev} 진상품 ${n} / 8 · 폐하의 하사금 ${window.coin(pay)}${n >= 8 ? ' · 최대 기력 +5' : ''}`); }
        else if (n) notes.push(`${prev} 진상품 ${n} / 8 · 상자가 덜 차서 궁으로 가지 못했습니다`);
        c.tribute = { key: keyOf(d), got: [], dishes: [], last: { key: old.key, n } };
      }
      if (open(s)) st(s);
      {
      }
      if (open(s) && (s.day === OPEN_DAY || d.day === 1)) notes.push(`${d.name}의 진상품 목록이 왔습니다. 일지의 의뢰에서 볼 수 있습니다.`);
      F.save(s);
    }
  });
  Object.assign(G, { tributeCard: card, tributeSpec: spec, tributeDraw: draw, tributeHand: hand, tributeReady: ready, tributeState: st });
})();
