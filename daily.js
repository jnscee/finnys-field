/* 오늘의 할 일(매일 세 가지)과 친밀도의 하루 상한.
   할 일은 잠자리에 들 때 정산한다. 진행은 s.content.daily 아래에 저장한다. */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, rec, ensure, hash } = G._;
  // [이름, 목표, 세는 법]
  const stat = k => s => num(s.stats?.[k]);
  const TASKS = [
    ['작물에 물 주기', 12, stat('watered')], ['작물 수확하기', 6, stat('harvested')], ['밭 갈기', 4, stat('tilled')], ['씨앗 심기', 4, stat('planted')],
    ['채집하기', 5, stat('gathered')], ['요리하기', 1, stat('cooked')], ['침입자 제압하기', 3, stat('enemiesDefeated')],
    ['방에서 일 돕기', 2, s => num(ensure(s).roomCount)],
    ['저택 사람과 동행하거나 식사하기', 1, s => num(ensure(s).social?.count)]
  ];
  function today(s) {
    const c = ensure(s);
    if (!rec(c.daily) || c.daily.day !== s.day) {
      const order = TASKS.map((_, i) => i).sort((a, b) => hash(s.day, 'daily', a) - hash(s.day, 'daily', b)).slice(0, 3);
      c.daily = { day: s.day, picks: order, base: order.map(i => TASKS[i][2](s)) };
    }
    return c.daily;
  }
  const progress = (s, d) => d.picks.map((i, n) => { const [name, goal, read] = TASKS[i]; const now = Math.max(0, Math.min(goal, read(s) - d.base[n])); return { name, goal, now, done: now >= goal }; });
  function card(s) {
    if (!s.quests?.prepare) return '';
    const rows = progress(s, today(s)), done = rows.filter(r => r.done).length;
    return `<section class="list-card daily-card ${done === 3 ? 'completed' : ''}"><div class="row"><h3>오늘의 할 일</h3><span class="tag ${done === 3 ? 'complete' : ''}">${done} / 3</span></div>
      <ul class="daily-list">${rows.map(r => `<li class="${r.done ? 'done' : ''}"><span>${r.done ? '✓ ' : ''}${r.name}</span><b>${r.now} / ${r.goal}</b></li>`).join('')}</ul>
      <p class="progress-copy">셋을 모두 마치면 다음 날 아침에 세바스찬이 비료를 하나 두고 갑니다.</p></section>`;
  }
  /* 친밀도는 스타듀밸리와 같은 비율로 오른다. 이 게임의 10점이 하트 한 칸(250점)이다.
     대화 하루 한 번 +0.8(20점) · 선물은 하루 한 번, 한 주에 두 번까지: 아주 좋아함 +3.2(80) · 좋아함 +1.8(45) · 보통 +0.8(20) · 싫어함 -0.8 · 아주 싫어함 -1.6
     부탁을 들어주면 +6(150점). */
  const TALK = .8, QUEST = 6, r1 = n => Math.round(n * 100) / 100, DECAY = .08;   // 말을 걸지 않은 날 -2점(스타듀밸리)
  const val = x => Number.isFinite(+x) ? +x : 0;   // 친밀도는 소수 첫째 자리까지 쓴다(G._.num은 내림을 한다)
  const relState = s => { const c = ensure(s), w = Math.floor((s.day - 1) / 7); if (!rec(c.relDay) || c.relDay.day !== s.day) c.relDay = { day: s.day, talk: {} }; if (!rec(c.relDay.talk)) c.relDay.talk = {}; if (!rec(c.relWeek) || c.relWeek.week !== w) c.relWeek = { week: w, gifts: {} }; return c; };
  function talkGain(s, id) {
    const c = relState(s); if (c.relDay.talk[id] || !(id in (s.relationships || {}))) return 0;
    if (s.talkedToday?.[id]) { c.relDay.talk[id] = 1; return 0; }   // 오늘 이미 말을 걸었다
    c.relDay.talk[id] = 1; if (rec(s.talkedToday)) s.talkedToday[id] = true; s.relationships[id] = r1(val(s.relationships[id]) + TALK); return TALK;
  }
  const label = n => n > 0 ? '친밀도가 올랐습니다' : n < 0 ? '친밀도가 내려갔습니다' : '친밀도는 그대로입니다';
  // 하루에 한 사람당 오를 수 있는 양: 대화 0.8 + 아주 좋아하는 선물 3.2 = 4. 부탁·장면·축제·생일 선물은 그만큼 더 허용한다.
  const DAY_CAP = 4;
  function bonus(s, id, n) { const c = relState(s); if (!rec(c.relDay.bonus)) c.relDay.bonus = {}; c.relDay.bonus[id] = val(c.relDay.bonus[id]) + n; }
  const save0 = F.save;
  F.save = (s, ...rest) => {
    try {
      const c = relState(s); if (!rec(c.relDay.base)) c.relDay.base = {};
      // 예전 규칙으로 너무 빨리 오른 친밀도를 한 번만 되돌린다(하루 2까지 오른 것으로 친다).
      if (!c.relFix) { c.relFix = 1; const top = Math.max(2, num(s.day) * 2); for (const id of Object.keys(s.relationships || {})) if (val(s.relationships[id]) > top) s.relationships[id] = top; for (const g of Object.values(c.guests || {})) if (rec(g) && val(g.rel) > top) g.rel = top; c.relDay.base = {}; }
      for (const id of Object.keys(s.relationships || {})) {
        const v = val(s.relationships[id]); if (!(id in c.relDay.base)) { c.relDay.base[id] = v; continue; }
        const cap = r1(val(c.relDay.base[id]) + DAY_CAP + val(c.relDay.bonus?.[id]));
        if (v > cap) s.relationships[id] = cap;
        if (v > 100) s.relationships[id] = 100;
      }
    } catch (e) { /* 저장은 계속한다 */ }
    return save0(s, ...rest);
  };
  const H = window.Household, act = H?.act;
  if (act) H.act = (s, id, action) => {
    const before = val(s.relationships?.[id]), r = act(s, id, action);
    if (!r?.ok || !(id in (s.relationships || {}))) return r;
    const delta = val(s.relationships[id]) - before; if (!delta) return r;
    const c = relState(s); let gain = delta;
    if (/^reply/.test(action)) { s.relationships[id] = before; gain = talkGain(s, id); }
    else if (/^gift:/.test(action)) {
      const n = num(c.relWeek.gifts[id]);
      if (n >= 2) gain = 0; else { c.relWeek.gifts[id] = n + 1; gain = delta; if (delta > 4) bonus(s, id, delta - 4); }
      s.relationships[id] = r1(Math.max(0, before + gain));
      if (n >= 2) r.text = (r.text || '') + ' 이번 주에는 이미 선물을 두 번 했습니다.';
    }
    else if (action === 'finish') { gain = QUEST; bonus(s, id, QUEST); s.relationships[id] = r1(before + gain); }
    else { gain = Math.min(delta, .8); s.relationships[id] = r1(before + gain); }
    if (r.text) r.text = r.text.replace(/친밀도 [+-]?\d+/, label(gain));
    F.save(s); return r;
  };
  G.extend({
    ensure(c) { if (!rec(c.daily)) c.daily = null; if (!rec(c.relDay)) c.relDay = null; if (!rec(c.relWeek)) c.relWeek = null; },
    sleep(s, notes) {
      const c = ensure(s), d = c.daily;
      if (rec(d) && d.day === s.day - 1 && s.quests?.prepare) {
        const done = progress(s, d).filter(r => r.done).length;
        if (done === 3) { const gift = F.ITEMS.fertilizer ? 'fertilizer' : 'turnip_seed'; F.addItem(s, gift, 1); notes.push(`어제의 할 일을 모두 마쳤습니다 · 세바스찬이 ${F.ITEMS[gift].name} 1개를 두고 갔습니다`); }
        else if (done) notes.push(`어제의 할 일 ${done} / 3`);
      }
      if (rec(c.relDay) && c.relDay.day === s.day - 1 && s.quests?.prepare) for (const id of Object.keys(s.relationships || {})) { const v = val(s.relationships[id]); if (!c.relDay.talk?.[id] && v > 0 && v < 100) s.relationships[id] = r1(Math.max(0, v - DECAY)); }
      relState(s);
      today(s); F.save(s);
    }
  });
  G.dailyCard = card; G.dailyToday = s => progress(s, today(s)); G.talkGain = talkGain; G.relBonus = bonus;
})();
