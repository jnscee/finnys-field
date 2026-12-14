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
    if (!s.quests?.prepare && !F.opened(s)) return '';
    const rows = progress(s, today(s)), done = rows.filter(r => r.done).length;
    return `<section class="list-card daily-card ${done === 3 ? 'completed' : ''}"><div class="row"><h3>오늘의 할 일</h3><span class="tag ${done === 3 ? 'complete' : ''}">${done} / 3</span></div>
      <ul class="daily-list">${rows.map(r => `<li class="${r.done ? 'done' : ''}"><span>${r.done ? '✓ ' : ''}${r.name}</span><b>${r.now} / ${r.goal}</b><span class="dl-bar"><span style="width:${Math.round(100 * r.now / r.goal)}%"></span></span></li>`).join('')}</ul>
      <p class="butler-note">셋을 모두 마치면 다음 날 아침에 비료를 두고 가겠습니다.<span>―세바스찬―</span></p></section>`;
  }
  // 대화는 1인당 하루 한 번. 선물·부탁·장면·축제 보상은 별도로 인정한다.
  const TALK = F.AFFINITY.talk, r1 = n => Math.round(n * 100) / 100, DECAY = .08;
  const val = x => Number.isFinite(+x) ? +x : 0;   // 친밀도는 소수 첫째 자리까지 쓴다(G._.num은 내림을 한다)
  const relState = s => { const c = ensure(s), w = Math.floor((s.day - 1) / 7); if (!rec(c.relDay) || c.relDay.day !== s.day) c.relDay = { day: s.day, talk: {} }; if (!rec(c.relDay.talk)) c.relDay.talk = {}; if (!rec(c.relWeek) || c.relWeek.week !== w) c.relWeek = { week: w, gifts: {} }; return c; };
  function talkGain(s, id) {
    const c = relState(s); if (c.relDay.talk[id] || !(id in (s.relationships || {}))) return 0;
    if (s.talkedToday?.[id]) { c.relDay.talk[id] = 1; return 0; }   // 오늘 이미 말을 걸었다
    c.relDay.talk[id] = 1;
    if (rec(s.talkedToday)) s.talkedToday[id] = true;
    const gain = F.AFFINITY.gain(s.relationships[id], TALK);
    s.relationships[id] = r1(val(s.relationships[id]) + gain);
    return gain;
  }
  function bonus(s, id, n) { const c = relState(s); if (!rec(c.relDay.bonus)) c.relDay.bonus = {}; c.relDay.bonus[id] = val(c.relDay.bonus[id]) + n; }
  const save0 = F.save;
  F.save = (s, ...rest) => {
    try {
      const c = relState(s); if (!rec(c.relDay.base)) c.relDay.base = {};
      for (const id of Object.keys(s.relationships || {})) {
        const v = val(s.relationships[id]); if (!(id in c.relDay.base)) { c.relDay.base[id] = v; continue; }
        const cap = r1(val(c.relDay.base[id]) + TALK + val(c.relDay.bonus?.[id]));
        s.relationships[id] = Math.min(v, cap, 100);
      }
    } catch (e) { /* 저장은 계속한다 */ }
    return save0(s, ...rest);
  };
  G.extend({
    ensure(c) { if (!rec(c.daily)) c.daily = null; if (!rec(c.relDay)) c.relDay = null; if (!rec(c.relWeek)) c.relWeek = null; },
    sleep(s, notes) {
      const c = ensure(s), d = c.daily;
      if (rec(d) && d.day === s.day - 1 && (s.quests?.prepare || F.opened(s))) {
        const done = progress(s, d).filter(r => r.done).length;
        if (done === 3) { const gift = F.ITEMS.fertilizer ? 'fertilizer' : 'turnip_seed'; F.addItem(s, gift, 1); notes.push(`어제의 할 일을 모두 마쳤습니다 · 세바스찬이 ${F.ITEMS[gift].name} 1개를 두고 갔습니다`); }
        else if (done) notes.push(`어제의 할 일 ${done} / 3`);
      }
      if (rec(c.relDay) && c.relDay.day === s.day - 1 && (s.quests?.prepare || F.opened(s))) for (const id of Object.keys(s.relationships || {})) { const v = val(s.relationships[id]); if (!c.relDay.talk?.[id] && v > 0 && v < 100) s.relationships[id] = r1(Math.max(0, v - DECAY)); }
      relState(s);
      today(s); F.save(s);
    }
  });
  G.dailyCard = card; G.dailyToday = s => progress(s, today(s)); G.talkGain = talkGain; G.relBonus = bonus;
})();
