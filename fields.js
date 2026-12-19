// 밭·목장·도감·탐험 확장 1.9: 비료, 스프링클러, 특상품, 넓은 도구, 양과 먹이통, 물고기·채집물 추가와 기록,
// 걸어 다니는 깊은 숲과 폐허. 진행은 s.content 아래에 저장한다.
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent, H = G._;
  const { I, C, R, num, rec, ok, fail, josa, ensure, season, hash, T, FORAGE, FISH, SEASONS } = H;
  const point = (x, y) => ({ x: x * T, y: y * T }), rect = (x, y, w, h, kind) => ({ x, y, w, h, kind });
  const resource = (id, x, y, item, amount = 3) => ({ id, kind: 'gather', x, y, resource: item, amount, label: I[item].name + ' 모으기' });

  /* ================= 밭 ================= */
  I.fertilizer = { id: 'fertilizer', name: '퇴비', icon: '🟫', color: '#7a5a3a', type: 'seed', field: true, crop: '', price: 30, sell: 8, description: '갈아 둔 밭 한 칸에 뿌립니다. 그 칸의 다음 수확에서 특상품이 훨씬 잘 나옵니다.' };
  I.sprinkler = { id: 'sprinkler', name: '스프링클러', icon: '⛲', color: '#7fb6c8', type: 'seed', field: true, crop: '', price: 450, sell: 120, unlock: s => !!s.quests.gardenExtension,
    description: '빈 밭 칸에 놓으면 매일 아침 둘레 8칸에 물을 줍니다. 괭이로 다시 거둘 수 있습니다.' };
  for (const c of Object.values(C)) I[c.id + '_prime'] = { id: c.id + '_prime', name: '특상 ' + c.name, icon: c.icon || I[c.id]?.icon, color: c.color, type: 'crop', prime: c.id, sell: Math.round(c.sell * 1.6),
    description: `흠 하나 없는 특상품 ${c.name}입니다. 값이 높고, 요리할 때는 일반품처럼 쓸 수 있습니다.` };
  F.UPGRADES.wideHoe = { id: 'wideHoe', name: '넓은 괭이날', cost: 400, materials: { iron: 4, timber: 6 }, maxLevel: 1, description: '괭이질 한 번에 양옆 칸까지 함께 갑니다.' };
  F.UPGRADES.wideWater = { id: 'wideWater', name: '넓은 물뿌리개 주둥이', cost: 400, materials: { iron: 4, fiber: 8 }, maxLevel: 1, description: '물 주기 한 번에 양옆 칸까지 함께 줍니다.' };
  // Equipment keys retain the numeric garden IDs used by existing saves.
  const { bedKey } = F;
  function equipmentPlot(s, key) {
    if (key.startsWith('ld:')) return s.landPlots?.[key.slice(3)];   // 남쪽 개간지
    return key.startsWith('gh:') ? s.greenhousePlots?.[key.slice(3)] : s.plots[key];
  }
  const primeChance = (s, i) => { const c = ensure(s); return Math.min(.8, .06 + (c.fert[i] ? .34 : 0) + (num(s.skills?.farming) - 1) * .02 + (c.snakeGuard ? .05 : 0)); };
  const farm = F.farmAction;
  F.farmAction = (s, i, tool, seedId) => {
    const c = ensure(s), plots = F.activePlots(s), p = plots[i], key = bedKey(p, i);
    if (p) {
      if (c.sprinklers[key]) {
        if (tool === 'hoe') { if (!F.addItem(s, 'sprinkler')) return fail('가방이 가득 찼습니다.'); delete c.sprinklers[key]; F.save(s); return ok('스프링클러를 거뒀습니다.'); }
        if (tool !== 'harvest') return fail('스프링클러가 놓인 칸입니다. 괭이로 거둘 수 있습니다.');
      }
      if (tool === 'seed' && seedId === 'fertilizer') {
        if (!p.tilled) return fail('먼저 괭이로 땅을 갈아 주세요.');
        if (c.fert[key]) return fail('이미 퇴비를 준 칸입니다.');
        if (!num(s.inventory.fertilizer)) return fail('퇴비가 없습니다. 씨앗 창고에서 살 수 있습니다.');
        F.removeItem(s, 'fertilizer', 1); c.fert[key] = s.day; F.save(s); return ok('퇴비를 뿌렸습니다. 다음 수확에서 특상품이 잘 나옵니다.');
      }
      if (tool === 'seed' && seedId === 'sprinkler') {
        if (p.crop) return fail('작물이 없는 칸에 놓아 주세요.');
        if (!num(s.inventory.sprinkler)) return fail('스프링클러가 없습니다.');
        F.removeItem(s, 'sprinkler', 1); c.sprinklers[key] = s.day; p.tilled = false; p.watered = false; F.save(s); return ok('스프링클러를 놓았습니다. 매일 아침 둘레 8칸에 물을 줍니다.');
      }
    }
    const crop = p?.crop, r = farm(s, i, tool, seedId);
    if (!r.ok || !p) return r;
    if (tool === 'harvest' && crop && I[crop + '_prime'] && num(s.inventory[crop]) > 0) {
      const hit = Math.random() < primeChance(s, key); delete c.fert[key];
      if (hit) { F.removeItem(s, crop, 1); if (F.addItem(s, crop + '_prime')) { F.save(s); return { ...r, text: `${r.text} 특상품입니다!`, prime: true }; } F.addItem(s, crop); }
      F.save(s);
    }
    if (tool === 'water' && num(s.upgrades.wideWater)) {
      // 양옆 칸도 물 주기 한 번에 포함된다.
      plots.forEach((q, j) => { if (q.y === p.y && Math.abs(q.x - p.x) === 1 && !c.sprinklers[bedKey(q, j)]) farm(s, j, tool, seedId, true); });
    }
    return r;
  };
  const craft = F.craft;
  F.craft = (s, id) => {
    const r0 = R[id], moved = [];
    if (r0) {
      const short = Object.entries(r0.ingredients).map(([k, n]) => [k, n - num(s.inventory[k])]).filter(([, n]) => n > 0);
      if (short.every(([k, n]) => num(s.inventory[k + '_prime']) >= n)) for (const [k, n] of short) { F.removeItem(s, k + '_prime', n); F.addItem(s, k, n); moved.push([k, n]); }
    }
    const r = craft(s, id);
    if (!r.ok) for (const [k, n] of moved) { F.removeItem(s, k, n); F.addItem(s, k + '_prime', n); }
    return r;
  };

  /* ================= 목장 ================= */
  H.add('animal', [['wool', '양털', '🧶', '#efe9dc', 120, null, '사흘에 한 번 깎는 양털입니다.'], ['large_wool', '고운 양털', '🧶', '#f6f0e2', 190, null, '정성껏 돌본 양에게서 깎은 고운 양털입니다.']]);
  H.add('goods', [['yarn', '털실', '🧵', '#e8dcc0', 260, null, '양털을 저장실에서 자아 만든 털실입니다.'], ['butter', '버터', '🧈', '#f2d77a', 230, null, '우유를 저어 굳힌 버터입니다.']]);
  G.PROCESS.push(['yarn', '털실 잣기', 2, { wool: 2 }, { yarn: 2 }], ['butter', '버터 만들기', 1, { milk: 2 }, { butter: 1 }]);
  G.ANIMALS.sheep = { name: '양', home: 'barn', price: 500, max: 2, product: 'wool', large: 'large_wool', every: 3, names: ['솜', '보리'] };
  const ranchTab = G.ranchTab;
  G.ranchTab = (s, icon) => { const r = ensure(s).ranch;
    return ranchTab(s, icon) + (r.coop ? `<div class="list-card ${r.feeder ? 'completed' : ''}"><div class="row"><h3>자동 먹이통</h3><span class="tag ${r.feeder ? 'complete' : ''}">${r.feeder ? '설치함' : `${window.priceTag(5000)} · 목재 30개 · 철 15개`}</span></div>
      <p>밤마다 식물 섬유로 자동 급여</p>${r.feeder ? '' : `<button class="small-btn" data-content="field:feeder" ${s.gold >= 5000 && num(s.inventory.timber) >= 30 && num(s.inventory.iron) >= 15 ? '' : 'disabled'}>설치하기</button>`}</div>` : ''); };
  const tab = G.tab; G.tab = (s, id, icon) => id === 'ranch' ? (ensure(s), G.ranchTab(s, icon)) : tab(s, id, icon);

  /* ================= 물고기 ================= */
  H.add('fish', [
    ['goldfish', '금붕어', '🐠', '#e8703a', 80, null, '봄과 여름에 뒤뜰 연못에서 잡히는 금붕어입니다.'], ['shrimp', '민물새우', '🦐', '#d98a70', 35, null, '깊은 숲 개울의 돌 틈에 사는 민물새우입니다.'],
    ['sweetfish', '은어', '🐟', '#b8c8b0', 85, null, '여름에 뒷숲 연못으로 올라오는 은어입니다.'], ['salmon', '연어', '🐟', '#d9806a', 150, null, '가을에 뒷숲 연못까지 거슬러 오는 연어입니다.'],
    ['smelt', '빙어', '🐟', '#c8d4dc', 45, null, '겨울 뒷숲 연못에서 잡히는 작은 빙어입니다.'], ['crayfish', '가재', '🦞', '#b8523a', 70, null, '비 오는 날 뒷숲 연못가로 기어 나오는 가재입니다.'],
    ['char', '산천어', '🐟', '#8fa08a', 120, null, '깊은 숲 개울의 찬물에 사는 산천어입니다.'],
    ['pond_lord', '연못의 주인', '🐉', '#e0b040', 600, null, '뒤뜰 연못에 선대부터 살았다는 금빛 잉어입니다. 해 질 무렵에만 올라옵니다.'],
    ['forest_lord', '숲의 주인', '🐊', '#5a6a4a', 800, null, '깊은 숲 개울의 커다란 강꼬치입니다. 낚시 솜씨가 쌓여야 만날 수 있습니다.']
  ]);
  const caughtTotal = s => Object.values(ensure(s).fishLog).reduce((n, v) => n + num(v), 0);
  FISH.push(['goldfish', 'garden', [0, 1], null, 22, 1], ['shrimp', 'deep', null, null, 24, 1],   // 민물새우는 맑은 개울(깊은 숲)에서
     ['pond_lord', 'garden', null, s => s.minutes >= 1020 && caughtTotal(s) >= 15, 3, 3],
    ['sweetfish', 'woods', [1], null, 26, 2], ['salmon', 'woods', [2], null, 22, 2], ['smelt', 'woods', [3], null, 30, 1], ['crayfish', 'woods', null, s => s.weather === 'rain', 20, 2],
    ['char', 'deep', null, null, 40, 2], ['trout', 'deep', null, null, 28, 2], ['loach', 'deep', null, null, 20, 1], ['eel', 'deep', null, s => s.minutes >= 1080, 16, 3], ['forest_lord', 'deep', null, s => caughtTotal(s) >= 25, 3, 3]);
  const SIZE = { crucian: [12, 30], carp: [35, 80], koi: [40, 90], loach: [8, 18], trout: [25, 60], perch: [15, 40], catfish: [40, 110], eel: [45, 100], goldfish: [8, 25], shrimp: [3, 9],
    sweetfish: [14, 28], salmon: [55, 100], smelt: [7, 15], crayfish: [6, 14], char: [20, 50], pond_lord: [95, 130], forest_lord: [100, 150] };
  const SPOT = { garden: '뒤뜰 연못', woods: '뒷숲 연못', deep: '깊은 숲 개울' };
  function fishHint(id) {
    const rows = FISH.filter(f => f[0] === id); if (!rows.length) return '';
    const places = [...new Set(rows.map(f => SPOT[f[1]]))].join('·'), seasons = rows.some(f => !f[2]) ? '' : ' · ' + [...new Set(rows.flatMap(f => f[2]))].map(i => SEASONS[i]).join('·');
    const special = { catfish: ' · 비', crayfish: ' · 비', eel: ' · 밤', pond_lord: ' · 해 질 무렵', forest_lord: ' · 낚시 25마리 이상' }[id] || '';
    return places + seasons + special;
  }

  /* ================= 채집물 ================= */
  H.add('forage', [['bracken', '고사리', '🌱', '#7a9a52', 35, null, '봄 숲 그늘에서 돋는 고사리입니다.'], ['blackberry', '블랙베리', '🫐', '#3b2f4a', 45, null, '여름 숲 덤불에 열리는 블랙베리입니다.'],
    ['acorn', '도토리', '🌰', '#9a7040', 25, null, '가을 숲 바닥에 떨어진 도토리입니다.'], ['mistletoe', '겨우살이', '🌿', '#8fb080', 60, null, '겨울 나뭇가지에 붙어 자라는 겨우살이입니다.'],
    ['honey', '야생 꿀', '🍯', '#e0a030', 180, null, '깊은 숲 고목의 벌집에서 얻은 꿀입니다.']]);
  ['bracken', 'blackberry', 'acorn', 'mistletoe'].forEach((id, i) => FORAGE[i].push(id));
  const FSPOTS = { g1: ['garden', 37.3, 22.6], g2: ['garden', 2.0, 21.0], w1: ['woods', 11.5, 18.3], w2: ['woods', 20.6, 6.5], w3: ['woods', 31.4, 17.6], w4: ['woods', 6.6, 20.6],
    d1: ['deepwoods', 7.5, 9.5], d2: ['deepwoods', 15.5, 20.5], d3: ['deepwoods', 26.5, 18.5], d4: ['deepwoods', 34.5, 9.5], d5: ['deepwoods', 39.5, 22.5],
    r1: ['ruins', 10.5, 7.5], r2: ['ruins', 5.5, 14.5], r3: ['ruins', 24.5, 12.5] };
  function forageAct(s, id) {
    const c = ensure(s), sp = FSPOTS[id]; if (!sp) return fail('알 수 없는 곳입니다.');
    if (c.foraged[id] === s.day) return fail('오늘은 이미 살펴본 풀숲입니다.');
    const list = FORAGE[season(s).index], deep = sp[0] === 'deepwoods', roll = hash('forage', s.day, id);
    const item = deep && roll % 4 === 0 ? (season(s).index === 3 ? 'truffle' : roll % 8 === 0 ? 'truffle' : 'honey') : list[(roll >>> 4) % list.length];
    const n = 1 + (roll >>> 9) % 2 + (F.hooks.sky?.(s.day, s) === 'wind' ? 1 : 0);   // 바람 부는 날은 하나 더
    if (!I[item]) return fail('풀숲에서 아무것도 찾지 못했습니다.');
    if (!F.stow(s, item, n)) return fail('가방이 가득 찼습니다.');
    c.foraged[id] = s.day; F.gainSkill(s, 'foraging', 7); F.save(s);
    return ok(`풀숲에서 ${I[item].name} ${n}개를 찾았습니다.`);
  }

  /* ================= 깊은 숲 · 폐허 ================= */
  const trees = list => list.map(([x, y]) => rect(x, y, 1.3, 1.3, 'tree'));
  // 뒷숲 북쪽 나무 벽의 통행 한계에 문턱을 둔다. 길과 표지, 귀환 위치가 같은 중심선을 쓴다.
  const gateX=31.5, gateY=2.55, gateWidth=1.5, gateDepth=.9;
  F.MAPS.woods.trails = [
    [[[0,14.6],[8,14.6],[13,10],[21,10],[26,13],[40,12.2]],2],
    [[[14,10],[15,21],[29,22]],1.25],
    [[[26,13],[29,6],[gateX,4],[gateX,gateY]],1.2]
  ];
  F.MAPS.deepwoods = { id: 'deepwoods', name: '저택 외곽 · 깊은 숲', shortName: '깊은 숲', w: 44, h: 30, ground: 'forest', wild: true,
    trails: [[[[0, 15], [10, 15], [18, 11], [28, 12], [36, 16], [44, 16]], 1.7], [[[18, 11], [20, 22], [31, 24.5]], 1.15], [[[28, 12], [26, 8.6]], 1]],
    solids: [...trees([[5, 6], [9, 20], [12, 5], [13, 24], [16, 16], [22, 15.5], [23, 26], [30, 6], [32, 20], [35, 11], [38, 25], [40, 5], [6, 25], [3, 10], [15, 8], [34, 26], [41, 20], [27, 19]]),
      rect(22.5, 3.2, 7, 4.2, 'pond'), rect(23, 3.9, 7, 3.6, 'pond')],
    objects: [resource('dwWoodA', 8, 12.5, 'timber', 6), resource('dwWoodB', 33, 23, 'timber', 6), resource('dwStone', 14, 21.5, 'stone', 6), resource('dwIronA', 37, 8, 'iron', 4), resource('dwIronB', 21, 25, 'iron', 3),
      resource('dwHerb', 30, 15, 'herb', 3), resource('dwTruffle', 6.5, 22.5, 'truffle', 1), resource('dwAmber', 41, 8.5, 'amber', 1),
      { id: 'dwChest', kind: 'chest', x: 31.5, y: 25.6, label: '이끼 낀 상자', loot: { old_coin: 3, amber: 1 }, gold: 120 },
      { id: 'deepFishing', kind: 'inspect', fishing: 'deep', x: 26, y: 8.3, label: '깊은 숲 개울 · 낚시' }],
    portals: [{ id: 'deepBack', x: .6, y: 13.7, w: 1.6, h: 2.6, to: 'woods', spawn: { ...point(gateX, gateY+1.5), face:'down' }, label: '뒷숲으로 돌아가기' },
      { id: 'ruinsPath', x: 41.9, y: 14.7, w: 1.6, h: 2.6, to: 'ruins', spawn: point(3, 11), label: '숲속 폐허', requiredFlag: 'ruinsOpen', lockedText: '덩굴이 길을 막고 있습니다. 본편 5장 ‘여왕의 집사들’을 마치면 길이 열립니다.' }],
    spawns: [{ id: 'dw1', x: 12, y: 13.5, type: 'scout', hp: 110, attack: 13, speed: 66, name: '밀렵단 정찰꾼' }, { id: 'dw2', x: 20, y: 18, type: 'raider', hp: 140, attack: 15, speed: 54, name: '밀렵단 덫꾼' },
      { id: 'dw3', x: 29, y: 13, type: 'scout', hp: 120, attack: 14, speed: 70, name: '밀렵단 정찰꾼' }, { id: 'dw4', x: 36, y: 18, type: 'raider', hp: 150, attack: 16, speed: 54, name: '밀렵단 덫꾼' }, { id: 'dw5', x: 26, y: 23.5, type: 'scout', hp: 120, attack: 14, speed: 68, name: '밀렵단 망꾼' }] };
  F.MAPS.ruins = { id: 'ruins', name: '깊은 숲 · 숲속 폐허', shortName: '숲속 폐허', w: 30, h: 22, ground: 'forest', wild: true,
    trails: [[[[0, 11], [10, 11], [18, 10], [25, 10]], 1.6], [[[18, 10], [19, 16]], 1]],
    // Keep the first ten tree indices for saved stumps. Leave the west approach and the clearing open.
    scenery: [[0,8,6,96],[1,16,9,135],[2,22,7,154],[3,24,14,63]],
    solids: trees([[4, 5], [8, 16], [12, 4], [14, 17], [22, 4.5], [26, 15], [27, 6], [6, 9], [16, 6.5], [24, 18],
      [2, 7.9], [8.7, 3.6], [18.8, 4.4], [2.7, 16.6], [6, 19], [11, 18.4], [17.6, 19], [21, 17.2],
      // Append trees so existing cut-tree save IDs retain their positions.
      [2, 3.2], [5.3, 2.2], [13.8, 2.3], [25.3, 2.6],
      [27.7, 11.8], [4.4, 18.5], [11.3, 14.7], [15.6, 14.2]]),
    objects: [resource('ruStoneA', 13, 8, 'stone', 6), resource('ruStoneB', 21, 14, 'stone', 6), resource('ruIron', 9, 13.5, 'iron', 4),
      { id: 'ruChest', kind: 'chest', x: 25.5, y: 8.4, label: '밀렵단의 궤짝', requiredFlag: 'ruinsCleared', loot: { amber: 2, truffle: 2, old_coin: 4, white_strawberry_seed: 3 }, gold: 300 }],
    portals: [{ id: 'ruinsBack', x: .6, y: 9.7, w: 1.6, h: 2.6, to: 'deepwoods', spawn: point(40.3, 16), label: '깊은 숲으로 돌아가기' }],
    spawns: [{ id: 'rg1', x: 13, y: 11.5, type: 'raider', hp: 160, attack: 16, speed: 56, name: '밀렵단 경비' }, { id: 'rg2', x: 19, y: 14.5, type: 'scout', hp: 130, attack: 15, speed: 72, name: '밀렵단 망꾼' },
      { id: 'poacher', x: 23, y: 10, type: 'boss', hp: 380, attack: 22, speed: 48, name: '밀렵단 두목' }] };
  F.MAPS.woods.portals.push({ id: 'deepPath', x: gateX-gateWidth/2, y: gateY-gateDepth/2, w: gateWidth, h: gateDepth, to: 'deepwoods', spawn: point(3.2, 15), label: '깊은 숲', requiredFlag: 'deepOpen', lockedText: '덤불이 우거져 있습니다. 숲의 침입자를 3명 제압하면 길이 열립니다.' });
  const BOSS = F.MAPS.ruins.spawns.find(e => e.id === 'poacher');
  const spotObjects = {};
  for (const [id, [mapId, x, y]] of Object.entries(FSPOTS)) { spotObjects[id] = { id: 'forage_' + id, kind: 'inspect', live: true, act: ['forage', id], x, y, label: '풀숲 뒤지기' }; F.MAPS[mapId].objects.push(spotObjects[id]); }

  /* ---------------- 그리기 ---------------- */
  function drawSprinkler(c, x, y, now) {
    const im = H.img('field-sprinkler.webp');
    if (im) return H.cell(c, im, 3, 1, Math.floor(now / 170) % 3, x, y, 44, .93);
    c.save(); c.translate(x, y); c.fillStyle = '#5d6b70'; c.fillRect(-2, -14, 4, 14); c.fillStyle = '#8fb6c2'; c.fillRect(-7, -17, 14, 4); c.fillStyle = '#3f4a4e'; c.fillRect(-6, -2, 12, 3);
    c.strokeStyle = '#bfe3f0b0'; c.lineWidth = 1.5; const a = now / 400; for (let k = 0; k < 3; k++) { const t = a + k * 2.1; c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(Math.cos(t) * 14, -30, Math.cos(t) * 24, -8); c.stroke(); }
    c.restore();
  }
  function drawTuft(c, x, y, id, index) {
    const im = H.img('forage-tuft.webp');
    if (im) return H.cell(c, im, 4, 1, index, x, y, 39, .86);
    c.save(); c.translate(x, y); const n = hash('tuft', id);
    for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#4f8a45' : '#6aa857'; c.beginPath(); c.ellipse((k - 2) * 6, -7 - (k % 2) * 4, 7, 9, 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = ['#f2d24a', '#e88aa8', '#f5f1e6'][n % 3]; for (const [ox, oy] of [[-8, -13], [3, -17], [9, -10]]) { c.beginPath(); c.arc(ox, oy, 2.4, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }

  const sleep = F.sleep;
  F.sleep = s => {
    const c = ensure(s), r = c.ranch;
    if (r.feeder) for (const a of r.animals) if (a.fedDay !== s.day) {
      if (num(s.inventory.fiber) > 0) F.removeItem(s, 'fiber', 1); else if (num(s.storage?.fiber) > 0) s.storage.fiber--; else break;
      a.fedDay = s.day;
    }
    return sleep(s);
  };

  G.extend({
    ensure(c, s) {
      for (const k of ['fert', 'sprinklers', 'foraged', 'fishBest']) if (!rec(c[k])) c[k] = {};
      s.flags.deepOpen = num(s.stats?.enemiesDefeated) >= 3;
      if (s.defeated?.['ruins:poacher']) s.flags.ruinsCleared = true;
      // 두목은 한 번 제압하면 다시 나오지 않는다(다른 적은 매일 돌아온다).
      const ru = F.MAPS.ruins.spawns, at = ru.indexOf(BOSS);
      if (s.flags.ruinsCleared && at >= 0) ru.splice(at, 1); else if (!s.flags.ruinsCleared && at < 0) ru.push(BOSS);
    },
    sleep(s, notes) {
      const c = ensure(s); let wet = 0;
      for (const i of Object.keys(c.sprinklers)) { const p = equipmentPlot(s, i); if (!p) { delete c.sprinklers[i]; continue; }
        for (const q of p.greenhouse ? s.greenhousePlots : p.land ? s.landPlots : s.plots) if (q !== p && Math.abs(q.x - p.x) <= 1 && Math.abs(q.y - p.y) <= 1 && q.tilled && !q.watered) { q.watered = true; wet++; } }
      if (wet) notes.push(`스프링클러가 ${wet}칸에 물을 주었습니다.`);
    },
    caught(s, fish) {
      const c = ensure(s), range = SIZE[fish]; if (!range) return '';
      const size = Math.round((range[0] + Math.pow(Math.random(), 1.6) * (range[1] - range[0])) * 10) / 10, best = num(c.fishBest[fish] * 10) / 10 || 0;
      if (size > best) c.fishBest[fish] = size;
      return ` ${size}cm${size > best && best ? ' · 새 기록!' : ''}`;
    },
    bookExtra(s, id) { const c = ensure(s); return I[id].type === 'fish' && c.fishLog[id] ? ` · ${c.fishLog[id]}마리${c.fishBest[id] ? ` · 최대 ${c.fishBest[id]}cm` : ''}` : ''; },
    bookHint(s, id) {
      if (I[id].type === 'fish') return fishHint(id);
      if (I[id].type === 'forage') { const i = FORAGE.findIndex(l => l.includes(id)); return i >= 0 ? `${SEASONS[i]} 숲` : id === 'truffle' || id === 'honey' ? '깊은 숲 풀숲' : ''; }
      return '';
    },
    actions: { forage: (s, a) => forageAct(s, a), field: (s, a) => {
      const r = ensure(s).ranch; if (a !== 'feeder' || r.feeder || !r.coop) return fail('설치할 수 없습니다.');
      if (s.gold < 5000 || num(s.inventory.timber) < 30 || num(s.inventory.iron) < 15) return fail(`${window.coin(5000)}과 목재 30개, 철 15개가 필요합니다.`);   // 2026-12-19: 1,000 · 목재 8 · 철 2에서 올림
      s.gold -= 5000; F.removeItem(s, 'timber', 30); F.removeItem(s, 'iron', 15); r.feeder = s.day; F.save(s); return ok('자동 먹이통을 설치했습니다.', { tab: 'ranch' });
    } },
    layers(s, map, now) {
      const out = [], c = s.content || {};
      if (map.id === 'woods') {
        const im=H.img('deepwoods-sign.webp');
        // 그림 왼쪽의 팻말을 제외한 통로의 중심은 이미지 폭의 56% 지점이다.
        // 피니가 문턱에 닿아도 나뭇잎 뒤로 사라지지 않게 북쪽 경계 바로 뒤에 그린다.
        const size=168, x=gateX*T, y=(gateY-gateDepth/2)*T+6;
        if(im)out.push({x,y,draw:g=>H.cell(g,im,1,1,0,x-size*.06,y,size,.80)});
      } else if (map.id === 'ruins') {
        const im=H.img('ruins-props.webp');
        if(im)for(const [i,x,y,h] of map.scenery)out.push({x:x*T,y:y*T,draw:g=>H.cell(g,im,4,1,i,x*T,y*T,h,.95)});
      }
      for (const [id, [mapId, x, y]] of Object.entries(FSPOTS)) if (mapId === map.id && c.foraged?.[id] !== s.day) out.push({ x: x * T, y: y * T, draw: g => drawTuft(g, x * T, y * T, id, season(s).index) });
      if (map.id === 'garden' || map.id === 'greenhouse' || map.farm) {
        // 칸이 놓인 맵에서만 그린다: 온실(gh:), 개간지(ld:), 뒤뜰(번호만).
        const here = (key, p) => map.farm ? String(key).startsWith('ld:') : map.id === 'greenhouse' ? !!p.greenhouse : !p.greenhouse && !String(key).startsWith('ld:');
        for (const i of Object.keys(c.sprinklers || {})) { const p = equipmentPlot(s, i); if (p && here(i, p)) out.push({ x: (p.x + .5) * T, y: (p.y + .8) * T, draw: g => drawSprinkler(g, (p.x + .5) * T, (p.y + .8) * T, now) }); }
        for (const i of Object.keys(c.fert || {})) { const p = equipmentPlot(s, i); if (p && here(i, p)) out.push({ x: (p.x + .5) * T, y: (p.y + .05) * T, draw: g => { g.fillStyle = '#4a3524'; for (let k = 0; k < 6; k++) g.fillRect((p.x + .15 + ((k * 37) % 70) / 100) * T, (p.y + .2 + ((k * 53) % 60) / 100) * T, 3, 2); } }); }
      }
      return out;
    }
  });
  Object.assign(G, { FSPOTS, fishHint, primeChance });
})();
