// 저택 생활: 방마다 하루 한 번 할 수 있는 소소한 일. 저택을 마을처럼 돌아다닐 이유를 만든다.
(() => {
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, ok, fail, ensure, josa } = G._, T = F.TILE;
  // id: [지도, 방, 표시, 이름, 안내 문구]
  const SPOTS = {
    piano: ['hall', 'musicRoom', '🎹', '피아노', '건반 눌러 보기'],
    vase: ['hall', 'reception', '🌷', '응접실 꽃병', '꽃 꽂기'],
    reading: ['hall2', 'library', '📖', '독서 의자', '책 읽기'],
    linen: ['hall3', 'linenRoom', '🧺', '빨래 바구니', '빨래 나르기'],
    tools: ['hall3', 'workRoom', '🛠', '작업대', '도구 손질'],
  };
  const HOUSE = ['sebastian', 'bard', 'meyrin', 'tanaka', 'ciel'];
  const done = (s, id) => ensure(s).rooms?.[id] === s.day;
  function act(s, id) {
    const spot = SPOTS[id], c = ensure(s); if (!spot) return fail('할 수 없습니다.');
    if (done(s, id)) return fail('오늘은 이미 했습니다. 내일 다시 오세요.');
    const p = s.player; let text = '';
    if (id === 'piano') { const gain = Math.min(15, p.maxRp - p.rp); p.rp += gain; text = `건반을 손끝으로 살살 눌러 봤습니다. 부서지지 않았어요! 기력 +${Math.round(gain)}`; }
    if (id === 'vase') {
      const flower = ['rose', 'violet'].find(k => num(s.inventory[k]) > 0);
      if (!flower) return fail('꽃병에 꽂을 장미나 제비꽃이 없습니다.');
      F.removeItem(s, flower, 1); for (const n of HOUSE) s.relationships[n] = Math.round(((+s.relationships[n] || 0) + .2) * 100) / 100;
      text = `응접실 꽃병에 ${F.ITEMS[flower].name}${josa(F.ITEMS[flower].name, '을', '를')} 꽂았습니다. 저택 사람들의 친밀도 +1`;
    }
    if (id === 'reading') { F.gainSkill(s, 'farming', 6); F.advanceMinutes?.(s, 20); text = '『채소 기르기』를 한 장 읽었습니다. 농사 경험 +6'; }
    if (id === 'linen') { s.relationships.meyrin = num(s.relationships.meyrin) + 2; F.advanceMinutes?.(s, 10); text = '젖은 이불 여섯 채를 한 팔에 들고 날랐습니다. 메이린의 친밀도 +2'; }
    if (id === 'tools') { F.gainSkill(s, 'farming', 4); F.advanceMinutes?.(s, 10); text = '휜 괭이 날을 맨손으로 펴 놓았습니다. 농사 경험 +4'; }
    c.rooms[id] = s.day; F.save(s);
    return ok(text);
  }
  // 방 한가운데 근처에서, 설 수 있고 앞이 트인 자리를 찾아 놓는다.
  for (const [id, [mapId, roomId, , name, verb]] of Object.entries(SPOTS)) {
    const m = F.MAPS[mapId], r = m?.rooms.find(x => x.id === roomId); if (!r) continue;
    const cx = r.x + r.w * .72, cy = r.y + r.h * .42; let at = { x: cx, y: cy };
    search: for (let d = 0; d < 6; d += .25) for (let a = 0; a < 16; a++) { const x = cx + Math.cos(a * Math.PI / 8) * d, y = cy + Math.sin(a * Math.PI / 8) * d; if (F.canStand(mapId, x * T, y * T, 12) && F.canStand(mapId, x * T, (y + 1) * T, 10)) { at = { x, y }; break search; } }
    m.objects.push({ id: 'room_' + id, kind: 'roomSpot', live: true, x: at.x, y: at.y, label: `${name} · ${verb}`, act: ['room', id] });
  }
  G.extend({
    ensure(c) { if (!c.rooms || typeof c.rooms !== 'object') c.rooms = {}; },
    actions: { room: (s, id) => act(s, id) },
    layers(s, map, now) {
      const out = [];
      for (const [id, [mapId, , emoji]] of Object.entries(SPOTS)) {
        if (mapId !== map.id) continue; const o = map.objects.find(x => x.id === 'room_' + id); if (!o) continue;
        const used = done(s, id), bob = used ? 0 : Math.sin(now * .004 + o.x) * 2.5;
        out.push({ x: o.x * T, y: o.y * T, draw: g => {
          const x = o.x * T, y = o.y * T - 18 - bob; g.save(); g.globalAlpha = used ? .45 : 1;
          g.fillStyle = '#1b302c33'; g.beginPath(); g.ellipse(x, o.y * T + 3, 13, 5, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#fffaf0'; g.strokeStyle = used ? '#b8a67f' : '#2f6650'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); g.fill(); g.stroke();
          g.font = '20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(emoji, x, y + 1);
          g.restore(); } });
      }
      return out;
    },
  });
  G.ROOM_SPOTS = SPOTS; G.roomDone = done;
})();
