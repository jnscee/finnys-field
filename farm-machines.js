/* 1-3 가공 기계. 작업대에서 만들고 편집 모드(B)로 남쪽 개간지에 놓는다.
 * 저장실 선반(life.js)의 가공 목록·재료·완성품을 그대로 나눠 맡고, 기계만의 일(숙성·씨앗·퇴비·꿀·마요네즈·옷감)을 더한다.
 *  - 저장실: 여러 칸에 한꺼번에 맡기고 며칠 뒤 꺼낸다.
 *  - 기계: 한 대에 한 가지씩, 저장실 하루 = 기계 6시간. 잠자는 동안에도 돌아간다.
 * 품질: 특상(은별 _prime)·최상(금별 _gold) 재료로 맡기면 완성품도 같은 등급이 된다. 숙성통은 등급을 한 단계 올린다.
 * 옮기거나 거둘 때: 옮겨도 작업은 그대로, 작업 중이거나 완성품이 남은 기계는 거둘 수 없다(유실·복제 방지). */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend || !G.cellar) return;
  const { num, rec, ok, fail, josa } = G._, T = F.TILE, I = F.ITEMS;
  const { PROCESS } = G.cellar;
  const HOURS_PER_DAY = 6, MAX_EACH = 8;
  const Q = ['', '_prime', '_gold'], QN = ['보통', '특상', '최상'];

  // ---------- 새 아이템(완성품) ----------
  const addGoods = (id, name, icon, color, sell, description) => { if (!I[id]) I[id] = { id, name, icon, color, type: 'goods', sell, description }; };
  addGoods('mayonnaise', '마요네즈', '🥣', '#f4e9b8', 190, '달걀을 저어 만든 고소한 마요네즈입니다.');
  addGoods('cloth', '옷감', '🧶', '#d9c7a4', 640, '털실을 방직기로 짜낸 부드러운 옷감입니다.');

  // ---------- 기계 작업 목록 ----------
  // {id, name, min(분), in:{}, out:{}, q: 재료 등급이 완성품에 이어지는지}
  const fromCellar = id => { const p = PROCESS.find(x => x[0] === id); return p && { id: p[0], name: p[1], min: p[2] * HOURS_PER_DAY * 60, in: p[3], out: p[4], q: true, cellar: true }; };
  const AGE = [['wine', 3], ['ale', 2], ['apple_cordial', 3], ['cheese', 3], ['goat_cheese', 3], ['aged_cheese', 4]];
  const EXTRA = {
    mayo: { id: 'mayo', name: '마요네즈 만들기', min: 180, in: { egg: 2 }, out: { mayonnaise: 1 }, q: true },
    mayo_l: { id: 'mayo_l', name: '큰 달걀 마요네즈', min: 180, in: { large_egg: 1 }, out: { mayonnaise_prime: 1 } },
    cloth: { id: 'cloth', name: '옷감 짜기', min: 360, in: { yarn: 3 }, out: { cloth: 1 }, q: true },
    compost: { id: 'compost', name: '섬유 퇴비', min: 720, in: { fiber: 10 }, out: { fertilizer: 3 } },
    compost_s: { id: 'compost_s', name: '남은 작물 퇴비', min: 720, in: { scrap: 6 }, out: { fertilizer: 3 } },
    honey: { id: 'honey', name: '꿀 모으기', min: 2 * 1440, in: {}, out: { honey: 1 }, auto: true }
  };
  for (const [id, d] of AGE) {
    EXTRA['age_' + id] = { id: 'age_' + id, base: id, min: d * HOURS_PER_DAY * 60, in: { [id]: 1 }, out: { [id + '_prime']: 1 }, age: id };
    EXTRA['age2_' + id] = { id: 'age2_' + id, base: id, min: (d + 2) * HOURS_PER_DAY * 60, in: { [id + '_prime']: 1 }, out: { [id + '_gold']: 1 }, age: id, two: true };
  }
  // 재료·완성품 아이템이 모두 있는 작업만 쓴다(다른 모듈이 나중에 아이템을 더하므로 그때그때 확인).
  const real = j => j && [...Object.keys(j.in), ...Object.keys(j.out)].every(id => id === 'fish' || id === 'scrap' || I[id]) ? j : null;
  const job = id => { init(); return real(rawJob(id)); };
  const rawJob = id => {
    if (EXTRA[id]) { const e = EXTRA[id]; if (e.age && !e.name && I[e.base]) e.name = `${e.two ? '특상 ' : ''}${I[e.base].name} 숙성`; return e; }
    if (/^seed_/.test(id)) { const c = id.slice(5); return I[c + '_seed'] && { id, name: `${I[c].name} 씨앗 받기`, min: 120, in: { [c]: 1 }, out: { [c + '_seed']: 2 }, q: true, seed: true }; }
    return fromCellar(id);
  };
  const animals = s => (s.content?.ranch?.animals || []).map(a => a.kind);
  const hasAnimal = (s, ...k) => animals(s).some(a => k.includes(a));
  const winter = s => F.getSeason?.(s)?.index === 3;

  const KINDS = {
    jam: { name: '잼 제조기', shape: 'pot', tone: '#c27a45', jobs: ['jam', 'bjam', 'p_cranberry_jam', 'p_rhubarb_jam', 'p_melon_preserve', 'p_kunlun_jam'], cost: { timber: 30, stone: 10, iron: 2 }, desc: '과일을 졸여 잼과 병조림을 만듭니다.' },
    pickler: { name: '절임통', shape: 'barrel', tone: '#8a6a3a', lid: '#5f7f4a', jobs: ['pickle', 'p_beet_pickle', 'p_pepper_sauce'], cost: { timber: 25, fiber: 10 }, desc: '채소를 절이고 소스를 담급니다.' },
    keg: { name: '양조통', shape: 'barrel', tone: '#9a6334', lid: '#6d4628', jobs: ['p_ale', 'p_wine', 'p_kunlun_wine', 'cordial'], cost: { timber: 40, iron: 5 }, desc: '에일·포도주·코디얼을 빚습니다.',
      unlock: s => s.day >= 15 || '2주 차(15일)부터' },
    cask: { name: '숙성통', shape: 'cask', tone: '#6f4527', jobs: ['aged', ...AGE.flatMap(([id]) => ['age_' + id, 'age2_' + id])], cost: { timber: 50, iron: 8 }, desc: '술과 치즈를 오래 두어 한 단계 좋은 것으로 숙성합니다.',
      unlock: s => (s.day >= 22 && st(s).built.keg) || '4주 차(22일)부터, 양조통을 만든 뒤' },
    cheese: { name: '치즈 제조기', shape: 'press', tone: '#b57a42', jobs: ['cheese', 'goat_cheese'], cost: { timber: 35, stone: 10, iron: 6 }, desc: '우유를 굳혀 치즈를 만듭니다.',
      unlock: s => hasAnimal(s, 'cow', 'goat') || '목장에 소나 염소가 있을 때' },
    mayo: { name: '마요네즈 제조기', shape: 'bowl', tone: '#e9e1cf', jobs: ['mayo', 'mayo_l'], cost: { timber: 20, stone: 15, iron: 3 }, desc: '달걀로 마요네즈를 만듭니다.',
      unlock: s => hasAnimal(s, 'chicken', 'duck') || '닭장에 닭이 있을 때' },
    churn: { name: '버터 제조기', shape: 'churn', tone: '#c99a5e', jobs: ['butter'], cost: { timber: 25, iron: 2 }, desc: '우유를 저어 버터를 만듭니다.',
      unlock: s => hasAnimal(s, 'cow', 'goat') || '목장에 소나 염소가 있을 때' },
    dryer: { name: '건조대', shape: 'rack', tone: '#b57a42', jobs: ['dry_herb', 'dry_mushroom'], cost: { timber: 30, fiber: 20 }, desc: '허브와 버섯을 말립니다.' },
    mill: { name: '제분기', shape: 'mill', tone: '#9b968c', jobs: ['p_flour'], cost: { stone: 40, timber: 20, iron: 4 }, desc: '밀을 빻아 밀가루를 만듭니다.',
      unlock: s => s.day >= 8 || '2주 차(8일)부터' },
    oilpress: { name: '착유기', shape: 'oil', tone: '#8a5a30', jobs: ['p_sunflower_oil'], cost: { timber: 30, iron: 6 }, desc: '해바라기를 눌러 기름을 짭니다.',
      unlock: s => s.day >= 8 || '2주 차(8일)부터' },
    loom: { name: '방직기', shape: 'loom', tone: '#a4703c', jobs: ['yarn', 'cloth'], cost: { timber: 45, fiber: 20, iron: 5 }, desc: '양털로 털실을 잣고, 털실로 옷감을 짭니다.',
      unlock: s => hasAnimal(s, 'sheep') || '목장에 양이 있을 때' },
    seedmaker: { name: '씨앗 추출기', shape: 'seed', tone: '#7f9e6d', jobs: 'seeds', cost: { timber: 25, stone: 20, iron: 8 }, desc: '수확물 하나에서 씨앗 1~3개를 받습니다. 품종 레벨을 이어받고, 좋은 등급일수록 품종이 개량될 확률이 높습니다.',
      unlock: s => s.day >= 8 || '2주 차(8일)부터' },
    compost: { name: '퇴비통', shape: 'barrel', tone: '#7a6a44', lid: '#4f6a3a', jobs: ['compost', 'compost_s'], cost: { timber: 20, stone: 5 }, desc: '식물 섬유나 남은 작물로 비료를 만듭니다.' },
    beehive: { name: '벌통', shape: 'hive', tone: '#efe3c4', jobs: ['honey'], cost: { timber: 40, fiber: 10, iron: 2 }, desc: '이틀마다 꿀이 모입니다(겨울에는 쉽니다). 꽃 곁에 두면 좋습니다.',
      unlock: s => s.day >= 8 || '2주 차(8일)부터' },
    smoker: { name: '훈제통', shape: 'smoker', tone: '#8d8478', jobs: ['smoke'], cost: { stone: 30, timber: 15, iron: 3 }, desc: '생선을 훈제합니다.' }
  };
  const ALIAS = { preserves: 'jam', press: 'cheese' };   // dev 초기판 저장

  // 기계 완성품의 등급별 아이템(특상·최상)을 만든다.
  const qualityOf = id => id.endsWith('_gold') ? 2 : id.endsWith('_prime') ? 1 : 0;
  const baseOf = id => id.replace(/_(prime|gold)$/, '');
  function ensureQuality(id) {
    const b = I[id]; if (!b || I[id + '_prime'] && I[id + '_gold']) return;
    if (!I[id + '_prime']) I[id + '_prime'] = { ...b, id: id + '_prime', name: '특상 ' + b.name, prime: id, sell: Math.round(b.sell * 1.25), description: `${b.name} 가운데 잘 된 것입니다. 보통보다 25% 비싸게 팔립니다.` };
    if (!I[id + '_gold']) I[id + '_gold'] = { ...b, id: id + '_gold', name: '최상 ' + b.name, prime: id, gold: true, sell: Math.round(b.sell * 1.5), description: `${b.name} 가운데 가장 좋은 것입니다. 보통보다 50% 비싸게 팔립니다.` };
  }
  // 모든 모듈이 아이템을 더한 뒤(처음 쓸 때) 한 번: 완성품 등급 아이템 만들기.
  let inited = false;
  function init() {
    if (inited) return;
    inited = !!window.GardenScene;   // 게임이 뜬 뒤(모든 모듈 로드 뒤)에만 끝난 것으로 본다
    for (const k of Object.values(KINDS)) if (Array.isArray(k.jobs)) for (const id of k.jobs) {
      const j = rawJob(id); if (!j || !(j.q || j.age)) continue;
      for (const o of Object.keys(j.out)) ensureQuality(baseOf(o));
    }
    for (const [id] of AGE) ensureQuality(id);
  }

  // ---------- 저장 ----------
  function st(s) {
    init();
    const c = s.content || (s.content = {});
    if (!rec(c.machines)) c.machines = {};
    const m = c.machines;
    if (!rec(m.pending)) m.pending = {};
    for (const [a, b] of Object.entries(ALIAS)) if (m.pending[a]) { m.pending[b] = num(m.pending[b]) + num(m.pending[a]); delete m.pending[a]; }
    for (const k of Object.keys(KINDS)) m.pending[k] = Math.max(0, Math.floor(num(m.pending[k])));
    if (!rec(m.built)) m.built = {};
    if (!Array.isArray(m.list)) m.list = [];
    for (const x of m.list) if (rec(x) && ALIAS[x.kind]) x.kind = ALIAS[x.kind];
    m.list = m.list.filter(x => rec(x) && KINDS[x.kind] && typeof x.id === 'string');
    for (const x of m.list) {
      x.map = F.MAPS[x.map] ? x.map : 'garden'; x.x = +x.x || 20; x.y = +x.y || 30;
      if (x.job && (!rec(x.job) || !job(x.job.p) || !canDo(x.kind, x.job.p))) x.job = null;
      if (x.job) { x.job.q = Math.max(0, Math.min(2, Math.floor(num(x.job.q)))); x.job.end = num(x.job.end); }
      m.built[x.kind] = true;
    }
    return m;
  }
  const canDo = (kind, id) => { const k = KINDS[kind]; return k.jobs === 'seeds' ? /^seed_/.test(id) && !!job(id) : k.jobs.includes(id); };
  const now = s => num(s.day) * 1440 + num(s.minutes);
  const byId = (s, id) => st(s).list.find(x => x.id === id);
  const ready = (s, x) => !!x.job && x.job.end <= now(s);
  const count = (s, k) => st(s).list.filter(x => x.kind === k).length + st(s).pending[k];
  const unlocked = (s, k) => { const u = KINDS[k].unlock?.(s); return u === undefined || u === true ? true : u; };
  const timeText = m => m >= 1440 && m % 1440 === 0 ? `${m / 1440}일` : m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ' ' + (m % 60) + '분' : ''}` : `${Math.max(1, Math.ceil(m))}분`;

  // ---------- 재료 계산(등급 포함) ----------
  // 등급이 있는 재료(작물·동물 생산품)는 고른 등급으로 낸다. 'fish'는 아무 물고기, 'scrap'은 아무 보통 작물·채집물.
  const graded = id => !!I[id + '_prime'];
  const fishList = s => Object.keys(s.inventory).filter(id => I[id]?.type === 'fish' && num(s.inventory[id]) > 0).sort((a, b) => I[a].sell - I[b].sell);
  const SCRAP_SKIP = new Set(['honey', 'truffle']);
  const scrapList = s => Object.keys(s.inventory).filter(id => ['crop', 'forage'].includes(I[id]?.type) && !qualityOf(id) && !SCRAP_SKIP.has(id) && num(s.inventory[id]) > 0).sort((a, b) => I[a].sell - I[b].sell);
  const pool = (s, id, q) => id === 'fish' ? fishList(s) : id === 'scrap' ? scrapList(s) : [graded(id) && q ? id + Q[q] : id];
  const have = (s, id, q) => pool(s, id, q).reduce((n, k) => n + num(s.inventory[k]), 0);
  const canPay = (s, j, q) => Object.entries(j.in).every(([id, n]) => have(s, id, q) >= n);
  function pay(s, j, q) {
    for (const [id, n] of Object.entries(j.in)) { let left = n; for (const k of pool(s, id, q)) { const t = Math.min(left, num(s.inventory[k])); if (t > 0) F.removeItem(s, k, t); left -= t; if (!left) break; } }
  }
  // 이 작업에서 고를 수 있는 등급(재료 중 등급이 있는 것이 있을 때만 1·2)
  const grades = j => j.q && Object.keys(j.in).some(graded) ? [0, 1, 2] : [0];
  function output(j, q) {
    const got = {};
    for (const [id, n] of Object.entries(j.out)) {
      if (j.seed) { got[id] = n + q; continue; }   // 좋은 작물일수록 씨앗이 많다
      const out = q && j.q && I[id + Q[q]] ? id + Q[q] : id;
      got[out] = num(got[out]) + n;
    }
    return got;
  }
  // 기계 하나의 완성품(벌통은 곁의 꽃에 따라 꿀이 달라진다: 1-5 farm-flowers.js가 honeyOf를 채운다)
  // 2-2 씨앗 추출: 수확물 1개 → 씨앗 1~3개, 품종 레벨은 그대로 이어받고, 등급이 좋을수록 개량(+1) 확률이 높다. 레벨은 절대 내려가지 않는다.
  const VMAX = 10, UP = [.12, .3, .5];
  const upChance = (q, L) => L >= VMAX ? 0 : UP[q] || UP[0];
  const hash = str => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
  function seedResult(x) {
    const c = x.job.p.slice(5), L = Math.max(1, Math.floor(num(x.job.lv)) || 1), q = x.job.q;
    const n = 1 + Math.floor(hash(`${x.id}:${x.job.start}:n`) * 3), up = hash(`${x.id}:${x.job.start}:u`) < upChance(q, L);
    return { c, seed: c + '_seed', n, from: L, to: up ? L + 1 : L, up };
  }
  const outFor = (s, x) => { const j = job(x.job.p); if (j.seed) { const r = seedResult(x); return { [r.seed]: r.n }; } if (j.id === 'honey') { const h = window.GardenMachines?.honeyOf?.(s, x); if (h && I[h]) return { [h]: 1 }; } return output(j, x.job.q); };
  const inText = (j, q) => Object.entries(j.in).map(([id, n]) => `${id === 'fish' ? '물고기' : id === 'scrap' ? '작물·채집물' : (graded(id) && q ? QN[q] + ' ' : '') + I[id].name} ${n}개`).join(' · ');

  // ---------- 그리기 (임시 도트: 정식 스프라이트는 6단계 에셋 문서) ----------
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const L = '#3b2a1c';
  function drawBody(g, kind, x, y, working) {
    // 6단계: assets/farm-machines.webp(기계 15줄 × 쉼·작업1·작업2)가 있으면 그것을 쓴다
    const row = Object.keys(KINDS).indexOf(kind);
    if (row >= 0 && window.GardenAssets?.draw(g, 'farm-machines', row * 3 + (working ? 1 + Math.floor((typeof performance !== 'undefined' ? performance.now() : 0) / 400) % 2 : 0), x, y + 3, 64)) return;
    const k = KINDS[kind], o = (dx, dy, w, h, c) => px(g, x + dx * 3, y + dy * 3, w * 3, h * 3, c), tone = k.tone;
    const steam = (dx, c = '#f4ead8') => { if (!working) return; g.globalAlpha *= .7; o(dx, -16, 1, 2, c); o(dx + 1, -19, 1, 2, c); g.globalAlpha /= .7; };
    switch (k.shape) {
      case 'rack':
        o(-7, -13, 1, 13, L); o(6, -13, 1, 13, L); o(-7, -13, 14, 1, L); o(-6, -12, 12, 1, tone); o(-6, -1, 12, 1, '#8a5a30');
        for (const [dx, c] of [[-5, '#7f9e6d'], [-2, '#a6b86a'], [1, '#7f9e6d'], [4, '#9c7a4a']]) { o(dx, -11, 1, 2, '#6b4a2a'); o(dx - .5, -9, 2, 4, c); }
        o(-6, -5, 12, 1, '#c99a5e'); break;
      case 'pot':
        o(-7, -4, 14, 4, L); o(-6, -4, 12, 3, '#8d8478'); o(-3, -3, 6, 2, working ? '#e0803a' : '#4a3a2e');
        o(-6, -11, 12, 7, L); o(-5, -11, 10, 6, tone); o(-5, -11, 10, 1, '#e0a06a'); o(-7, -12, 14, 1, L); o(-6, -12, 12, 1, '#d99460'); steam(-1); break;
      case 'bowl':
        o(-6, -3, 12, 3, L); o(-5, -3, 10, 2, '#8a5a30'); o(-6, -9, 12, 6, L); o(-5, -9, 10, 5, tone); o(-5, -9, 10, 1, '#fff9e8');
        o(1, -15, 1, 7, '#6d665c'); o(0, -15, 3, 1, L); if (working) o(-2, -10, 4, 1, '#f4e9b8'); break;
      case 'barrel': case 'churn': {
        const w = k.shape === 'churn' ? 8 : 12, h = k.shape === 'churn' ? 14 : 11, l = -w / 2;
        o(l - 1, -h - 1, w + 2, h + 1, L); o(l, -h, w, h, tone); o(l + 1, -h, 1, h, '#ffffff22');
        o(l, -h + 2, w, 1, '#4a3a2e'); o(l, -3, w, 1, '#4a3a2e');
        if (k.lid) o(l, -h, w, 1, k.lid);
        if (k.shape === 'churn') { o(-.5, -h - 4, 1, 4, '#6d4628'); o(-2, -h - 4, 4, 1, L); }
        if (working && kind === 'keg') o(l + w, -6, 2, 1, '#9a3a3a');
        if (working && kind === 'compost') { o(-3, -h - 2, 1, 1, '#7f9e6d'); o(2, -h - 3, 1, 1, '#a6b86a'); }
        break; }
      case 'cask':
        o(-8, -9, 16, 9, L); o(-7, -8, 14, 7, tone); o(-7, -8, 14, 1, '#8a5a30'); o(-3, -8, 1, 7, '#4a3a2e'); o(2, -8, 1, 7, '#4a3a2e');
        o(-9, -1, 2, 1, L); o(7, -1, 2, 1, L); o(-1, -5, 2, 2, working ? '#c2742c' : '#3b2a1c'); break;
      case 'press': case 'oil':
        o(-6, -3, 12, 3, L); o(-5, -3, 10, 2, '#8a5a30');
        o(-5, -10, 1, 7, L); o(4, -10, 1, 7, L); o(-5, -11, 10, 1, L); o(-4, -10, 8, 1, tone);
        o(-1, -13, 2, 3, '#6d665c'); o(-3, -14, 6, 1, L);
        if (k.shape === 'press') { o(-4, -6, 8, 3, L); o(-3, -6, 6, 2, '#f1e2a8'); } else { o(-3, -6, 6, 3, L); o(-2, -6, 4, 2, '#e8c04a'); o(5, -4, 2, 3, '#e8c04a'); }
        break;
      case 'mill':
        o(-6, -3, 12, 3, L); o(-5, -3, 10, 2, '#8a5a30'); o(-6, -8, 12, 5, L); o(-5, -8, 10, 4, tone); o(-6, -11, 12, 3, L); o(-5, -11, 10, 2, '#b2ada2');
        o(3, -15, 1, 4, '#6d4628'); o(3, -15, 3, 1, L); if (working) o(-4, -2, 2, 1, '#f4ecd8'); break;
      case 'loom':
        o(-7, -14, 1, 14, L); o(6, -14, 1, 14, L); o(-7, -14, 14, 1, L); o(-7, -2, 14, 2, L); o(-6, -13, 12, 1, tone);
        for (let i = -5; i <= 4; i += 2) o(i, -12, 1, 10, '#efe3c4');
        o(-6, -7, 12, 2, working ? '#c47a8a' : '#d9c7a4'); break;
      case 'seed':
        o(-6, -8, 12, 8, L); o(-5, -8, 10, 7, '#a4703c'); o(-5, -8, 10, 1, '#c99a5e');
        o(-4, -12, 8, 4, L); o(-3, -12, 6, 3, tone); o(-1, -9, 2, 1, '#3b2a1c'); if (working) { o(-4, -3, 1, 1, '#e8c04a'); o(3, -4, 1, 1, '#e8c04a'); } break;
      case 'hive':
        o(-1, -2, 2, 2, L); o(-6, -6, 12, 4, L); o(-5, -6, 10, 3, tone); o(-6, -11, 12, 5, L); o(-5, -11, 10, 4, tone); o(-7, -13, 14, 2, L); o(-6, -13, 12, 1, '#c99a5e');
        o(-1, -5, 2, 1, '#3b2a1c'); if (working) { o(6, -15, 1, 1, '#e8b840'); o(-8, -12, 1, 1, '#e8b840'); } break;
      default: // smoker
        o(-6, -10, 12, 10, L); o(-5, -10, 10, 9, tone); o(-5, -10, 10, 1, '#b2a998');
        o(-3, -6, 6, 3, L); o(-2, -6, 4, 2, working ? '#d0682e' : '#3b2f27');
        o(2, -15, 3, 5, L); o(3, -15, 1, 5, '#6d665c'); steam(3, '#ddd8cc');
    }
  }
  function drawMachine(g, x, now0, tint, alpha = 1) {
    const X = x.x * T, Y = x.y * T + 6;
    g.save(); g.globalAlpha *= alpha; g.imageSmoothingEnabled = false;
    g.fillStyle = 'rgba(40,30,20,.28)'; g.beginPath(); g.ellipse(X, Y + 2, 22, 6, 0, 0, Math.PI * 2); g.fill();
    drawBody(g, x.kind, X, Y, !!x.job && x.job.end > now0);
    if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(X - 30, Y - 70, 60, 72); g.globalCompositeOperation = 'source-over'; }
    if (x.job && alpha === 1) {
      const j = job(x.job.p), left = x.job.end - now0;
      if (left > 0) { px(g, X - 16, Y - 60, 32, 6, L); px(g, X - 15, Y - 59, Math.round(30 * Math.min(1, 1 - left / j.min)), 4, '#8fc06a'); }
      else {
        const b = Y - 66;
        g.fillStyle = '#fff9e8'; g.strokeStyle = '#5b3f24'; g.lineWidth = 3;
        g.beginPath(); g.roundRect ? g.roundRect(X - 14, b - 14, 28, 24, 8) : g.rect(X - 14, b - 14, 28, 24); g.fill(); g.stroke();
        g.fillStyle = x.job.q === 2 ? '#d49a1c' : x.job.q === 1 ? '#8c9aa8' : '#c2742c'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText(x.job.q ? '★' : '!', X, b + 5);
      }
    }
    g.restore();
  }

  // ---------- 맵 물체·충돌 ----------
  const oid = x => 'machine_' + x.id;
  function sync(s) {
    const m = st(s);
    for (const [mapId, map] of Object.entries(F.MAPS)) {
      if (!map.objects) continue;
      for (let i = map.objects.length - 1; i >= 0; i--) { const o = map.objects[i]; if (/^machine_/.test(o.id) && !m.list.some(x => oid(x) === o.id && x.map === mapId)) map.objects.splice(i, 1); }
    }
    for (const x of m.list) {
      const list = F.MAPS[x.map]?.objects; if (!list) continue;
      let o = list.find(q => q.id === oid(x));
      if (!o) { o = { id: oid(x), kind: 'inspect', live: true, panel: 'machine-' + x.id, x: x.x, y: x.y }; list.push(o); }
      o.x = x.x; o.y = x.y; o.label = ready(s, x) ? `${KINDS[x.kind].name} · 완성!` : KINDS[x.kind].name;
    }
  }
  const footprint = x => [x.x - .45, x.y - .78, .9, .6];
  F.registerBeds?.(mapId => {
    const s = window.GardenScene?.state?.(); if (!s?.content?.machines?.list) return [];
    return s.content.machines.list.filter(x => x.map === mapId && !window.FarmEdit?.ignoring?.(x.id)).map(footprint);
  });
  window.GardenLand?.blockers?.push((s, tx, ty) => st(s).list.some(x => x.map === 'farmland' && x.x > tx - .6 && x.x < tx + 1.6 && x.y > ty - .5 && x.y < ty + 1.7));

  // ---------- 동작 ----------
  function begin(s, x, j, q) { x.job = { p: j.id, q, start: now(s), end: now(s) + j.min }; }
  function autoStart(s, x) {   // 벌통: 겨울이 아니면 저절로 다시 모은다
    if (x.kind !== 'beehive' || x.job || winter(s)) return false;
    begin(s, x, EXTRA.honey, 0); return true;
  }
  const inReach = (s, x, tiles) => x.map === s.mapId && Math.hypot(x.x - s.player.x / T, x.y - s.player.y / T) <= tiles;
  const nearbyReady = s => st(s).list.filter(x => inReach(s, x, 6) && ready(s, x));
  function collectOne(s, x, panel) {
    if (!ready(s, x)) return fail('아직 완성되지 않았습니다.');
    const j = job(x.job.p), got = outFor(s, x);
    if (Object.entries(got).some(([i, n]) => !F.canStow(s, i, n))) return fail('가방에 자리가 없습니다.');
    const V = window.GardenVariety, sr = j.seed ? seedResult(x) : null, lv = sr ? sr.to : Math.max(1, Math.floor(num(x.job.lv)) || 1);
    x.job = null; st(s).ran = num(st(s).ran) + 1;   // 기계를 돌려 본 횟수(바르도와의 두 번째 안내)
    const d = V ? V.use(s, () => F.receiveItems(s, got), { level: () => lv }).r : F.receiveItems(s, got);
    const again = autoStart(s, x);
    if (sr && V) {
      const notes = sr.up ? V.improved(s, sr.c, sr.from, sr.to, '씨앗 추출') : (V.reachLevel(s, sr.c, sr.to), []);
      return ok(sr.up ? `✨ 품종 개량 성공! ${I[sr.seed].name} Lv.${sr.from} → Lv.${sr.to} · ${sr.n}개${notes.length ? ' · ' + notes.join(' ') : ''}` : `${I[sr.seed].name} Lv.${sr.to} ${sr.n}개를 받았습니다.`, { panel, improved: sr.up, sound: sr.up ? 'quest' : '' });
    }
    return ok(`${KINDS[x.kind].name}에서 꺼냈습니다 · ${F.inventoryText(got)}${d.text ? ' ' + d.text : ''}${again ? ' 벌들이 다시 꿀을 모읍니다.' : ''}`, { panel });
  }
  function act(s, a, id, b) {
    const m = st(s);
    if (a === 'build') {
      const k = KINDS[id]; if (!k) return fail('알 수 없는 기계입니다.');
      const u = unlocked(s, id); if (u !== true) return fail(`${k.name}${josa(k.name, '은', '는')} ${u} 만들 수 있습니다.`);
      if (count(s, id) >= MAX_EACH) return fail(`${k.name}${josa(k.name, '은', '는')} ${MAX_EACH}대까지 만들 수 있습니다.`);
      if (!Object.entries(k.cost).every(([i, n]) => num(s.inventory[i]) >= n)) return fail(`${costText(k.cost)}${josa(costText(k.cost), '이', '가')} 필요합니다.`);
      for (const [i, n] of Object.entries(k.cost)) F.removeItem(s, i, n);
      m.pending[id]++; m.built[id] = true; F.save(s);
      return ok(`${k.name}${josa(k.name, '을', '를')} 만들었습니다. 뒤뜰이나 남쪽 개간지에서 정원 편집을 눌러 놓으세요.`);
    }
    const x = byId(s, id); if (!x) return fail('기계를 찾지 못했습니다.');
    const panel = 'machine-' + x.id;
    if (a === 'start') {
      const [jid, qs, ls] = String(b || '').split('.'), j = job(jid), q = Math.max(0, Math.min(2, Math.floor(num(qs)))), V = window.GardenVariety;
      if (!j || !canDo(x.kind, jid)) return fail('이 기계로는 할 수 없는 일입니다.');
      if (x.job) return fail('이미 일을 하고 있습니다.');
      if (!grades(j).includes(q)) return fail('그 등급으로는 맡길 수 없습니다.');
      if (j.auto && winter(s)) return fail('겨울에는 벌이 쉽니다.');
      if (j.seed) {   // 씨앗 추출기: 고른 품종 레벨의 작물 1개
        const id = Object.keys(j.in)[0] + Q[q], L = Math.max(1, Math.min(VMAX, Math.floor(num(ls)) || 1));
        if (V ? !V.takeAt(s, id, L, 1) : !F.removeItem(s, id, 1)) return fail(`${I[id]?.name || '작물'} Lv.${L}${josa(I[id]?.name || '작물', '이', '가')} 없습니다.`);
        begin(s, x, j, q); x.job.lv = L; F.save(s); sync(s);
        return ok(`${I[id].name} Lv.${L}에서 씨앗을 받기 시작했습니다. 개량 확률 ${Math.round(upChance(q, L) * 100)}%`, { panel });
      }
      if (!canPay(s, j, q)) return fail(`${inText(j, q)}${josa(inText(j, q), '이', '가')} 필요합니다.`);
      let lv = 1;
      if (V) lv = Math.round(V.avg(V.use(s, () => pay(s, j, q), { high: () => !V.V(s).opt.useLow }).taken)); else pay(s, j, q);
      begin(s, x, j, q); if (lv > 1) x.job.lv = lv; F.save(s); sync(s);
      return ok(`${j.name}${josa(j.name, '을', '를')} 시작했습니다. ${timeText(j.min)} 뒤에 완성됩니다.`, { panel });
    }
    if (a === 'collect' || a === 'collectNear') {
      if (a === 'collectNear' && !inReach(s, x, 3)) return fail('먼저 기계 앞에 서 주세요.');
      if (a === 'collect' && !ready(s, x)) return fail('아직 완성되지 않았습니다.');
      const batch = a === 'collectNear' ? nearbyReady(s) : [x];
      if (!batch.length) return fail('근처에 완성된 일이 없습니다.');
      const collected = batch.map(machine => collectOne(s, machine, panel)).filter(r => r.ok);
      if (!collected.length) return fail('가방에 자리가 없습니다. 완성품은 기계에 남아 있습니다.');
      F.save(s); sync(s);
      if (a === 'collect') return collected[0];
      const left = batch.length - collected.length, improved = collected.filter(r => r.improved);
      return ok(`기계 ${collected.length}대에서 꺼냈습니다.${left ? ' 가방이 부족해 ' + left + '대는 그대로 두었습니다.' : ''}${improved.length ? ' ' + improved.map(r => r.text).join(' ') : ''}`, { panel, sound: improved.length ? 'quest' : '' });
    }
    if (a === 'again') {   // 꺼내고 같은 일을 같은 등급으로 바로 다시 맡기기
      const last = x.job && `${x.job.p}.${x.job.q}.${x.job.lv || 1}`, r = act(s, 'collect', id);
      if (!r.ok || !last || x.job) return r;
      const r2 = act(s, 'start', id, last);
      return r2.ok ? ok(`${r.text} · 다시 맡겼습니다.`, { panel }) : ok(`${r.text} (${r2.text})`, { panel });
    }
    return fail('알 수 없는 동작입니다.');
  }
  const costText = cost => Object.entries(cost).map(([i, n]) => `${I[i].name} ${n}개`).join(' · ');

  // ---------- 화면 ----------
  const art = {};
  const artOf = k => {
    // 정식 그림(farm-machines.webp)이 있으면 그 칸을 그대로 쓴다. 아직 못 불러왔으면 임시 도트를 보여 주고 다음에 다시 확인한다.
    // 그림을 아직 불러오기 전이어도 배경 그림으로 바로 지정한다(예전에는 불러오기 전에 그린 임시 도트가 작업대에 남았다).
    const A = window.GardenAssets, row = Object.keys(KINDS).indexOf(k), n = Object.keys(KINDS).length;
    if (A && row >= 0 && !A._cache['farm-machines']?.bad) { A.load('farm-machines'); return `<span class="mc-art mc-sheet" style="background-image:url('assets/farm-machines.webp?v=${A.V}');background-size:300% ${n * 100}%;background-position:0% ${row * 100 / (n - 1)}%"></span>`; }
    if (art[k] !== undefined) return art[k];
    const c = typeof document !== 'undefined' && document.createElement?.('canvas');
    if (!c?.getContext) return '';
    c.width = 54; c.height = 54; const g = c.getContext('2d'); drawBody(g, k, 27, 50, false);
    return (art[k] = `<img class="mc-art" alt="" src="${c.toDataURL()}">`);
  };
  const jobsOf = (s, x) => {
    const k = KINDS[x.kind];
    if (k.jobs !== 'seeds') return k.jobs.map(job).filter(Boolean);
    // 씨앗 추출기: 가진 작물 가운데 씨앗이 있는 것(등급 무관)
    const V = window.GardenVariety, out = [];
    const crops = [...new Set(Object.keys(s.inventory).filter(id => num(s.inventory[id]) > 0 && I[id]?.type === 'crop').map(baseOf))].filter(c => I[c + '_seed']);
    for (const c of crops) {
      const j = job('seed_' + c); if (!j) continue;
      const byL = {};   // 레벨 → [보통 수, 특상 수, 최상 수]
      Q.forEach((suf, q) => { const d = V ? V.dist(s, 'bag', c + suf) : { 1: num(s.inventory[c + suf]) }; for (const [L, n] of Object.entries(d)) if (n > 0) (byL[L] ||= [0, 0, 0])[q] += n; });
      for (const L of Object.keys(byL).map(Number).sort((a, b) => b - a)) out.push({ ...j, L, counts: byL[L], name: `${I[c].name} Lv.${L}` });
    }
    return out;
  };
  function tile(s, icon, x, j) {
    if (j.seed) {   // 씨앗 추출기 칸: 레벨·등급별 개량 확률과 예상 결과
      const c = Object.keys(j.in)[0], seed = c + '_seed';
      const btns = j.counts.map((n, q) => n > 0 ? `<button class="small-btn${q ? ' mc-q q' + q : ''}" data-content="machine:start:${x.id}:${j.id}.${q}.${j.L}" ${x.job ? 'disabled' : ''} title="${QN[q]} ${n}개">${QN[q]} · ${Math.round(upChance(q, j.L) * 100)}%</button>` : '').join('');
      return `<article class="cl-tile can"><div class="cl-head"><span class="cl-out">${icon(seed)}<em>1~3</em></span><span class="cl-days">${timeText(j.min)}</span></div><h4>${j.name}</h4>
        <div class="mc-seedinfo">${j.L >= VMAX ? `Lv.${VMAX} 최고 품종 · 씨앗만 받습니다` : `씨앗 Lv.${j.L} 그대로, 개량되면 Lv.${j.L + 1}`}<br><small>보통 ${Math.round(UP[0] * 100)}% · 특상 ${Math.round(UP[1] * 100)}% · 최상 ${Math.round(UP[2] * 100)}%</small></div>
        <div class="cl-ings">${j.counts.map((n, q) => n ? `<span class="cl-ing ok">${icon(c + Q[q])}<em>${n}</em></span>` : '').join('')}</div><div class="mc-btns">${btns}</div></article>`;
    }
    const out = Object.keys(j.out)[0], ing = (q) => Object.entries(j.in).map(([id, n]) => {
      const shown = id === 'fish' ? '<span class="emoji-icon">🐟</span>' : id === 'scrap' ? '<span class="emoji-icon">🥬</span>' : icon(graded(id) && q ? id + Q[q] : id);
      return `<span class="cl-ing ${have(s, id, q) >= n ? 'ok' : ''}">${shown}<em>${Math.min(99, have(s, id, q))}/${n}</em></span>`;
    }).join('');
    const gs = grades(j);
    const btn = q => { const okp = canPay(s, j, q) && !x.job && !(j.auto && winter(s)); return `<button class="small-btn${q ? ' mc-q q' + q : ''}" data-content="machine:start:${x.id}:${j.id}.${q}" ${okp ? '' : 'disabled'}>${x.job ? '작업 중' : q ? QN[q] + '으로' : okp ? '맡기기' : (j.auto && winter(s) ? '겨울 휴식' : '재료 부족')}</button>`; };
    const extra = gs.length > 1 ? gs.slice(1).filter(q => have(s, Object.keys(j.in).find(graded), q) > 0).map(btn).join('') : '';
    return `<article class="cl-tile ${canPay(s, j, 0) && !x.job ? 'can' : ''}"><div class="cl-head"><span class="cl-out">${icon(out)}<em>×${j.out[out]}</em></span><span class="cl-days">${timeText(j.min)}</span></div><h4>${j.name}</h4>
      <div class="cl-ings">${j.auto ? '<span class="cl-ing ok"><em>재료 없음</em></span>' : ing(0)}</div><div class="mc-btns">${btn(0)}${extra}</div></article>`;
  }
  function machinePanel(s, icon, x) {
    const k = KINDS[x.kind], t = now(s);
    let head;
    if (!x.job) head = `<p class="mc-state">${x.kind === 'beehive' && winter(s) ? '겨울이라 벌들이 쉬고 있습니다.' : '쉬는 중 · 아래에서 맡길 일을 고르세요.'}</p>`;
    else {
      const j = job(x.job.p), left = x.job.end - t, got = outFor(s, x), out = Object.keys(got)[0];
      if (j.seed && left > 0) { got[out] = '1~3'; }
      head = left > 0
        ? `<div class="mc-job"><span class="cl-ico">${icon(out)}</span><div><b>${j.name}${x.job.q ? ` · ${QN[x.job.q]}` : ''}</b><i class="cl-bar"><i style="width:${Math.round(Math.min(1, 1 - left / j.min) * 100)}%"></i></i><small>${timeText(left)} 남음 · ${F.inventoryText(got)}</small></div></div>`
        : `<div class="mc-job done"><span class="cl-ico">${icon(out)}</span><div><b>${j.name} 완성!</b><small>${F.inventoryText(got)}</small></div>
           <button class="primary" data-content="machine:collect:${x.id}">꺼내기</button>${!j.auto && canPay(s, j, x.job.q) ? `<button class="small-btn" data-content="machine:again:${x.id}">꺼내고 다시 맡기기</button>` : ''}</div>`;
    }
    const nearby = inReach(s, x, 3) ? nearbyReady(s).length : 0;
    if (nearby > 1) head += `<button class="small-btn" data-content="machine:collectNear:${x.id}">주변 완성품 모으기 · 6칸 이내 ${nearby}대</button>`;
    const list = jobsOf(s, x);
    const tiles = list.length ? list.map(j => tile(s, icon, x, j)).join('') : '<p class="mc-state">씨앗을 받을 작물이 가방에 없습니다.</p>';
    const note = k.jobs === 'seeds' ? '레벨은 내려가지 않으며 최대 Lv.10입니다. 개량된 품종은 종자 도감에 등록됩니다.' : x.kind === 'cask' ? '보통 → 특상, 특상 → 최상으로 한 단계씩 숙성합니다.' : '특상·최상 재료로 맡기면 완성품도 같은 등급이 됩니다.';
    return `<div class="cl-wrap mc-wrap"><div class="cl-top mc-top">${artOf(x.kind)}<div><b>${k.name}</b><small>${k.desc} ${note} 자는 동안에도 돌아갑니다.</small></div></div>
      ${head}<h3 class="book-heading">맡길 수 있는 일</h3><div class="cl-grid">${tiles}</div></div>`;
  }
  function benchCards(s) {
    const rows = Object.entries(KINDS).map(([id, k]) => {
      const u = unlocked(s, id), okk = u === true && Object.entries(k.cost).every(([i, n]) => num(s.inventory[i]) >= n), n = count(s, id), pend = st(s).pending[id];
      const costs = Object.entries(k.cost).map(([i, v]) => `<span class="${num(s.inventory[i]) >= v ? 'ok' : ''}">${I[i].name} ${num(s.inventory[i])}/${v}</span>`).join(' · ');
      return `<div class="ch-build${u === true ? '' : ' mc-locked'}"><span class="ch-ico">${artOf(id)}</span><div><b>${k.name}${n ? ` <em class="mc-n">${n}대</em>` : ''}</b><small>${u === true ? `${k.desc} · ${costs}${pend ? ` · 놓지 않은 것 ${pend}대(편집 모드 B)` : ''}` : `🔒 ${u} 만들 수 있습니다.`}</small></div>
        <button class="small-btn" data-content="machine:build:${id}" ${okk && n < MAX_EACH ? '' : 'disabled'}>만들기</button></div>`;
    }).join('');
    return `<details class="mc-bench"${st(s).list.length || Object.values(st(s).pending).some(Boolean) ? '' : ' open'}><summary class="book-heading">가공 기계 만들기 <small>저장실 일을 몇 시간 만에 · 편집 모드(B)로 배치</small></summary>${rows}</details>`;
  }
  function cellarNote(s) {
    const m = st(s); if (!m.list.length) return '<p class="mc-note">작업대에서 가공 기계를 만들어 정원에 놓으면, 같은 일을 몇 시간 만에 끝낼 수 있습니다.</p>';
    const done = m.list.filter(x => ready(s, x)).length, busy = m.list.filter(x => x.job && !ready(s, x)).length;
    return `<p class="mc-note">정원 가공 기계 ${m.list.length}대 · 작업 중 ${busy} · 완성 ${done}${done ? ' (기계 앞에서 꺼내 주세요)' : ''}</p>`;
  }

  const basePanel = G.panel;
  G.panel = (s, id, icon) => {
    if (/^machine-/.test(id)) { const x = byId(s, id.slice(8)); if (!x) return null; return { title: KINDS[x.kind].name, html: machinePanel(s, icon, x) }; }
    const r = basePanel?.(s, id, icon);
    if (id === 'cellar' && r) r.html = cellarNote(s) + r.html;
    return r;
  };
  const baseBench = G.chestBench;
  G.chestBench = (s, icon) => (baseBench?.(s, icon) || '') + benchCards(s);

  let lastNow = -1;
  G.extend({
    ensure(c, s) { if (s) st(s); },
    actions: { machine: (s, a, id, b) => act(s, a, id, b) },
    sleep(s, notes) {
      for (const x of st(s).list) autoStart(s, x);
      const n = st(s).list.filter(x => ready(s, x)).length;
      if (n) notes.push(`정원 가공 기계 ${n}대에서 완성품이 기다리고 있습니다.`);
    },
    layers(s, map) {
      if (!s?.content) return [];
      const t = now(s);
      if (t !== lastNow) { lastNow = t; sync(s); }
      return st(s).list.filter(x => x.map === map.id && !window.FarmEdit?.hidden?.(x.id)).map(x => ({ x: x.x * T, y: x.y * T + 6, draw: g => drawMachine(g, x, t) }));
    }
  });

  // ---------- 편집 모드 등록 ----------
  const E = window.FarmEdit;
  if (E) for (const [kind, k] of Object.entries(KINDS)) E.register('m_' + kind, {
    name: k.name, rotates: false, hideEmpty: true,
    none: `놓지 않은 ${k.name}${josa(k.name, '이', '가')} 없습니다. 작업대에서 만들어 보세요.`,
    icon: () => artOf(kind),
    list: s => st(s).list.filter(x => x.kind === kind),
    available: s => st(s).pending[kind],
    place(s, map, x, y) {
      const m = st(s); if (m.pending[kind] <= 0) return null;
      let n = 1; while (m.list.some(q => q.id === 'm' + n)) n++;
      const it = { id: 'm' + n, kind, map, x: +x.toFixed(2), y: +y.toFixed(2), job: null };
      m.list.push(it); m.pending[kind]--; autoStart(s, it); sync(s); return it;
    },
    unplace(s, id) { const m = st(s), i = m.list.findIndex(q => q.id === id); if (i >= 0 && (!m.list[i].job || m.list[i].kind === 'beehive')) { m.list.splice(i, 1); m.pending[kind]++; sync(s); } },
    move(s, it, map, x, y) { if (!it) return; it.map = map; it.x = +x.toFixed(2); it.y = +y.toFixed(2); sync(s); },
    // 벌통은 모으던 꿀이 아직 없을 때(진행 중)도 거둘 수 있다 — 재료를 넣지 않으므로 잃는 것이 없다.
    canRemove: (s, it) => it.job && !(it.kind === 'beehive' && !ready(s, it)) ? (ready(s, it) ? '먼저 완성품을 꺼내 주세요.' : '일이 끝난 뒤에 거둘 수 있습니다.') : '',
    snapshot: (s, it) => JSON.parse(JSON.stringify(it)),
    remove(s, it) { const m = st(s), i = m.list.indexOf(it); if (i < 0) return false; m.list.splice(i, 1); m.pending[kind]++; sync(s); return true; },
    restore(s, snap) { const m = st(s); if (m.pending[kind] > 0) m.pending[kind]--; m.list.push(snap); sync(s); },
    ghost(g, x, y, r, okk) { drawMachine(g, { x, y, kind, job: null }, 0, okk ? '' : 'rgba(220,70,60,.45)', .6); }
  });

  window.GardenMachines = { KINDS, EXTRA, job, st, act, now, output, outFor, HOURS_PER_DAY, unlocked, jobsOf, honeyOf: null };
})();
