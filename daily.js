/* 오늘의 할 일(매일 세 가지)과 친밀도의 하루 상한.
   할 일은 잠자리에 들 때 정산한다. 진행은 s.content.daily 아래에 저장한다. */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, rec, ensure, hash } = G._;
  const REL_CAP = 2;
  // [이름, 목표, 세는 법]
  const stat = k => s => num(s.stats?.[k]);
  const TASKS = [
    ['작물에 물 주기', 12, stat('watered')], ['작물 수확하기', 6, stat('harvested')], ['밭 갈기', 4, stat('tilled')], ['씨앗 심기', 4, stat('planted')],
    ['채집하기', 5, stat('gathered')], ['요리하기', 1, stat('cooked')], ['침입자 제압하기', 3, stat('enemiesDefeated')],
    ['방에서 일 돕기', 2, s => num(ensure(s).roomCount)],
    ['저택 사람과 같이 하기', 2, s => num(ensure(s).social?.count)]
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
  // 친밀도는 하루에 한 사람당 REL_CAP까지만 오른다.
  const save = F.save;
  F.save = (s, ...rest) => {
    try {
      const c = ensure(s);
      if (!rec(c.relDay) || c.relDay.day !== s.day) c.relDay = { day: s.day, base: { ...s.relationships } };
      for (const id of Object.keys(s.relationships || {})) { const cap = num(c.relDay.base[id]) + REL_CAP; if (s.relationships[id] > cap) s.relationships[id] = cap; }
    } catch (e) { /* 저장은 계속한다 */ }
    return save(s, ...rest);
  };
  G.extend({
    ensure(c) { if (!rec(c.daily)) c.daily = null; if (!rec(c.relDay)) c.relDay = null; },
    sleep(s, notes) {
      const c = ensure(s), d = c.daily;
      if (rec(d) && d.day === s.day - 1 && s.quests?.prepare) {
        const done = progress(s, d).filter(r => r.done).length;
        if (done === 3) { const gift = F.ITEMS.fertilizer ? 'fertilizer' : 'turnip_seed'; F.addItem(s, gift, 1); notes.push(`어제의 할 일을 모두 마쳤습니다 · 세바스찬이 ${F.ITEMS[gift].name} 1개를 두고 갔습니다`); }
        else if (done) notes.push(`어제의 할 일 ${done} / 3`);
      }
      c.relDay = { day: s.day, base: { ...s.relationships } };
      today(s); F.save(s);
    }
  });
  G.dailyCard = card; G.dailyToday = s => progress(s, today(s)); G.REL_CAP = REL_CAP;
})();
