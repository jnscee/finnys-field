// 더 깊게: 저택 안의 작은 소동(하루 한 건), 해마다 정하는 주력 작물, 연말 결산 편지.
// after.js 뒤에 불러야 한다.
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { I, C, num, rec, ok, fail, ensure, josa, hash, season } = G._, T = F.TILE;

  /* ================= 1. 저택의 작은 소동 ================= */
  // 하루에 한 건, 절반쯤의 날에 저택 어느 방에 느낌표가 뜬다. 가서 도우면 짧은 장면과 보답이 있다.
  // [지도, 방, 말하는 사람, 제목, 대사, 보답]
  const INCIDENTS = {
    plates: ['grandHall', 'dining', 'meyrin', '기울어진 접시 탑', ['꺄악! 피니, 접시 탑이 기울고 있습니다요! 그쪽을 좀 받쳐 주시겠습니까요?!', '피니안|한 손으로 받쳤어요! 이제 위에서부터 하나씩 내려놓으세요!', '살았습니다요……! 세바스찬 씨께는 비밀입니다요!'], { rel: ['meyrin', 3] }],
    smoke: ['hall', 'kitchen', 'bard', '삐진 오븐', ['콜록, 콜록! 피니, 창문 좀 열어 줘! 오븐이 또 화났어!', '피니안|창틀이 통째로 빠졌어요! ……다시 끼워 둘게요.', '환기는 확실하네. 탄 건 내가 먹을게. 멀쩡한 건 네가 가져가.'], { rel: ['bard', 2], item: ['bread', 1] }],
    saucer: ['grandHall', 'reception', 'tanaka', '굴러간 찻잔 받침', ['호호호. 찻잔 받침이 장식장 뒤로 굴러 들어갔습니다.', '피니안|장식장째 들어 올릴게요. 지금 꺼내세요!', '호호호. 덕분에 찾았습니다. 차 한 잔 하고 가시지요.'], { rel: ['tanaka', 2], item: ['tea', 1] }],
    shelf: ['hall2', 'library', 'ciel', '맨 위 선반', ['거기 서. 맨 위 선반의 책이 필요한데 사다리가 없어.', '피니안|그럼 책장을 살짝 기울일게요!', '기울이지 말고 꺼내 와. 됐어, 그거야. 수고했어.'], { rel: ['ciel', 2] }],
    crate: ['grandHall', 'grandFoyer', 'sebastian', '현관을 막은 상자', ['피니, 마침 잘 오셨습니다. 팬텀 사에서 온 나무 상자가 현관을 막고 있군요.', '피니안|이거요? 한 손으로 들 수 있어요! 어디에 둘까요?', '창고에 부탁드립니다.'], { rel: ['sebastian', 2], gold: 48 }],
    oscar: ['hall3', 'linenRoom', 'snake', '이불 속의 오스카', ['……오스카가 이불 더미에 들어가서 안 나와, 라고 에밀리가 말했어.', '피니안|이불을 한꺼번에 들어 볼게요. ……찾았다!', '……고마워, 피니. 이불은 다시 덮어 줘, 라고 오스카가 말했어.'], { guest: ['snake', 3] }],
  };
  const KEYS = Object.keys(INCIDENTS);
  function today(s) {
    // 저장마다 다른 씨앗(손님 방문과 같은 content.guestSeed)을 섞는다. 같은 저장 안에서는 날짜마다 늘 같다.
    const seed = num(s.content?.guestSeed);
    if (!F.opened(s) || hash(s.day, 'incident', seed) % 100 >= 50) return null;
    return KEYS[hash(s.day, 'incident-kind', seed) % KEYS.length];
  }
  const done = s => ensure(s).incident?.day === s.day;
  const spots = {}, objects = {};
  function place(id) {
    if (objects[id]) return objects[id];
    const [mapId, roomId, , title] = INCIDENTS[id], m = F.MAPS[mapId], r = m.rooms.find(x => x.id === roomId);
    const cx = r.x + r.w * .32, cy = r.y + r.h * .62; let at = { x: cx, y: cy };
    search: for (let d = 0; d < 6; d += .25) for (let a = 0; a < 16; a++) { const x = cx + Math.cos(a * Math.PI / 8) * d, y = cy + Math.sin(a * Math.PI / 8) * d; if (F.canStand(mapId, x * T, y * T, 12) && F.canStand(mapId, x * T, (y + 1) * T, 10)) { at = { x, y }; break search; } }
    return (objects[id] = { id: 'incident_' + id, kind: 'roomSpot', live: true, x: at.x, y: at.y, label: `${title} · 돕기`, act: ['incident', id] });
  }
  // 오늘의 소동만 지도에 올려 둔다. 끝났거나 날이 바뀌면 내린다.
  function sync(s) {
    const want = done(s) ? null : today(s);
    for (const id of KEYS) {
      const o = place(id), list = F.MAPS[INCIDENTS[id][0]].objects, at = list.indexOf(o);
      if (id === want && at < 0) list.push(o); else if (id !== want && at >= 0) list.splice(at, 1);
    }
  }
  function act(s, id) {
    const c = ensure(s), row = INCIDENTS[id];
    if (!row || today(s) !== id || done(s)) return fail('지금은 도울 일이 없습니다.');
    const [, , speaker, title, lines, gain] = row, got = [];
    if (gain.rel) { const d = F.AFFINITY.award(s, gain.rel[0], gain.rel[1]); got.push(`${F.NPC_NAMES[gain.rel[0]]}의 ${F.AFFINITY.text(d)}`); }
    if (gain.guest && G.GUESTS?.[gain.guest[0]]) { if (!rec(c.guests[gain.guest[0]])) c.guests[gain.guest[0]] = { rel: 0 }; c.guests[gain.guest[0]].rel = num(c.guests[gain.guest[0]].rel) + gain.guest[1]; got.push(`${G.GUESTS[gain.guest[0]].name}의 친밀도 +${gain.guest[1]}`); }
    if (gain.item && I[gain.item[0]] && F.addItem(s, gain.item[0], gain.item[1])) got.push(`${I[gain.item[0]].name} ${gain.item[1]}개`);
    if (gain.gold) { s.gold += gain.gold; got.push(`${coin(gain.gold)}`); }
    if (gain.rp) { const n = Math.min(gain.rp, s.player.maxRp - s.player.rp); s.player.rp += n; got.push(`기력 +${Math.round(n)}`); }
    c.incident = { day: s.day, id }; c.incidents = num(c.incidents) + 1; F.advanceMinutes(s, 10); sync(s); F.save(s);
    return ok(`${title} · ${got.join(' · ')}`, { speaker, lines, sceneTitle: title });
  }

  /* ================= 2. 해마다 정하는 주력 작물 (2년차부터) ================= */
  // 시엘에게서 그해의 주력 작물을 하나 정한다. 그해 동안 그 작물과 특상품의 출하가가 20% 오른다.
  const FOCUS = 1.2;
  const year = s => season(s).year;
  function candidates(s) {
    const all = Object.keys(C).filter(k => I[k]?.sell && I[k + '_seed']), y = year(s), out = [];
    for (let i = 0; out.length < Math.min(4, all.length) && i < 40; i++) { const k = all[hash(y, 'focus', i) % all.length]; if (!out.includes(k)) out.push(k); }
    return out;
  }
  const focusOf = s => { const f = ensure(s).focus; return f && f.year === year(s) ? f.crop : null; };
  F.hooks.price = (s, id, price) => { const crop = focusOf(s); return crop && (id === crop || id === crop + '_prime') ? price * FOCUS : price; };
  function chooseFocus(s, crop) {
    const c = ensure(s);
    if (year(s) < 2 || focusOf(s) || !candidates(s).includes(crop)) return fail('지금은 정할 수 없습니다.');
    c.focus = { year: year(s), crop }; F.save(s);
    return ok(`올해의 주력 작물 · ${I[crop].name} (출하가 20% 인상)`, { sceneTitle: '올해의 주력 작물', lines: [
      `올해는 ${I[crop].name}${josa(I[crop].name, '으로', '로')} 가자는 거지. 좋아, 계약서에 그렇게 적어 두겠어.`, `피니안|네! 올해는 ${I[crop].name}${josa(I[crop].name, '을', '를')} 제일 크게 기를게요!`, '크기보다 맛이 먼저야. 올해도 기대하겠어.'] });
  }

  /* ================= 3. 연말 결산 편지 ================= */
  // 해가 바뀌는 날, 지난해의 숫자를 적은 시엘의 편지가 온다. 상여금은 지난해 출하 수익의 5%(100~5,000파딩).
  function yearEnd(s, notes) {
    const c = ensure(s), d = season(s);
    if (!rec(c.yearMark)) c.yearMark = { year: 1, earned: 0, harvested: 0, guard: 0 };
    if (d.year <= c.yearMark.year) return;
    const last = c.yearMark, earned = num(s.stats.earned) - num(last.earned), harvested = num(s.stats.harvested) - num(last.harvested), guard = num(s.stats.enemiesDefeated) - num(last.guard);
    const bonus = Math.max(100, Math.min(5000, Math.round(earned * .05 / 10) * 10));   // 100~5,000파딩, 10파딩 단위
    const sent = G.sendLetter?.(s, { id: `ciel_year_${last.year}`, from: '시엘', title: `${last.year}년째 결산`, gold: bonus,
      body: `${last.year}년째 장부를 닫았어. 출하 수익 ${coin(earned)}, 수확 ${harvested.toLocaleString()}개, 제압한 침입자 ${guard}명.${G.bizYearLine?.(s, last.year) || ''} ……숫자로는 합격이야. 상여금을 넣어 둔다. 올해의 주력 작물을 정하러 서재로 와.` });
    c.yearMark = { year: d.year, earned: num(s.stats.earned), harvested: num(s.stats.harvested), guard: num(s.stats.enemiesDefeated) };
    if (sent) notes.push(`${last.year}년째 결산 편지가 왔습니다. 시엘에게 가면 올해의 주력 작물을 정할 수 있습니다.`);
  }

  const baseSchedule = G.schedule;
  G.schedule = s => { const changed = baseSchedule ? baseSchedule(s) : false; sync(s); return changed; };
  G.extend({
    ensure(c) { if (!rec(c.incident)) c.incident = null; if (!rec(c.focus)) c.focus = null; c.incidents = num(c.incidents); },
    actions: { incident: (s, id) => act(s, id) },
    scenes(s, npc) {
      if (npc !== 'ciel' || year(s) < 2 || focusOf(s)) return [];
      return candidates(s).map(crop => ({ title: `올해의 주력 작물 · ${I[crop].name}`, start: () => chooseFocus(s, crop) }));
    },
    sleep(s, notes) {
      yearEnd(s, notes);
      const id = today(s); if (id) notes.push(`저택에 작은 소동이 있습니다 · ${INCIDENTS[id][3]} (${F.MAPS[INCIDENTS[id][0]].shortName || ''} ${F.MAPS[INCIDENTS[id][0]].rooms.find(r => r.id === INCIDENTS[id][1]).name})`);
      F.save(s);
    },
    layers(s, map, now) {
      const id = done(s) ? null : today(s); if (!id || INCIDENTS[id][0] !== map.id) return [];
      const o = place(id), x = o.x * T, bob = Math.sin(now * .006) * 3;
      return [{ x, y: o.y * T, draw: g => { const y = o.y * T - 22 - bob; g.save();
        g.fillStyle = '#1b302c33'; g.beginPath(); g.ellipse(x, o.y * T + 3, 13, 5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#e0862f'; g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill(); g.stroke();
        g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fffdf2'; g.fillText('!', x, y + 1); g.restore(); } }];
    },
  });
  Object.assign(G, { INCIDENTS, incidentToday: today, focusOf, focusCandidates: candidates, yearEnd });
})();
