/* 축제 개편: 빅토리아 시대 영국과 원작 분위기에 맞춰 8개 축제를 다시 꾸미고, 놀이 종류를 늘린다.
 * 축제 id는 그대로 둔다(저장된 참가 기록·놀이 점수·기념품이 이어진다). 이름·주최·준비물·대사·놀이·기념품 이름만 바꾼다.
 *  봄 9  저택 꽃 박람회(왕립 원예 협회 봄 박람회 흉내)  메이린  · 꽃꽂이 순서 외우기(memory)
 *  봄 23 부활절 달걀 찾기                              시엘    · 덤불 속 달걀 찾기(hunt)
 *  여름 11 커리 품평회 연습(원작 커리 편)              바르도  · 향신료 배합(mix)
 *  여름 24 연못 낚시 대회                              타나카  · 낚싯대 들기(timing)
 *  가을 16 수확 감사제(1843년 호커 신부의 교회 행사)    타나카  · 큰 호박 들어 올리기(power)
 *  가을 22 본파이어 나이트(가이 포크스의 밤, 11월 5일)  바르도  · 불꽃 쏘아 올리기(rhythm)
 *  겨울 24 크리스마스 이브 만찬과 캐럴                  세바스찬 · 캐럴 박자 맞추기(rhythm)
 *  겨울 26 박싱 데이(사용인에게 선물 상자를 주는 날)    시엘    · 선물 상자 따라가기(cups)
 * 새 놀이 종류는 life.js의 축제 놀이 창이 G.FEST_KINDS[종류]를 불러 그린다. */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.FESTIVALS || !G.GAMES) return;
  const FEST = {
    flowerShow: { name: '저택 꽃 박람회', season: 0, day: 9, host: 'meyrin', cost: { rose: 1 },
      playLine: '피니, 제가 꽃을 꽂는 순서대로 따라 하시면 됩니다요! ……꽃병을 깨는 건 따라 하지 마십시오요!',
      lines: ['피니! 켄싱턴의 왕립 원예 협회 봄 박람회를 흉내 내서, 오늘은 응접실에서 저택 꽃 박람회를 엽니다요!',
        '피니안|장미 한 송이 가져왔어요! 아침에 딴 거라 이슬도 그대로예요!',
        '와아, 출품작 1번입니다요! ……2번은 제 꽃병이었는데, 방금 깨졌습니다요. 그러니까 피니가 1등입니다요!'] },
    eggRoll: { name: '부활절 달걀 찾기', season: 0, day: 23, host: 'ciel', cost: { violet: 2 },
      playLine: '메이린이 덤불에 숨긴 달걀은 다섯 개야. ……그 뱀이 품고 있는 건 빼고.',
      lines: ['……피니. 리지가 부활절엔 달걀 찾기를 해야 한대서, 메이린한테 정원에 숨기라고 했어.',
        '피니안|제비꽃 두 송이 따 왔어요! 이걸로 물들이면 보라색 달걀이 돼요!',
        '좋아. 문제는 메이린이 어디 숨겼는지 기억을 못 한다는 거야. 그리고 스네이크의 뱀이 몇 개를 품고 있대. ……찾아 봐.'] },
    summerTasting: { name: '커리 품평회 연습', season: 1, day: 11, host: 'bard', cost: { hot_pepper: 2 },
      playLine: '피니, 네 번 맛봐 줄게. 아그니가 만든 커리랑 맛이 같아질 때까지 향신료를 조금씩 넣어 봐.',
      lines: ['피니, 오늘은 커리 품평회 연습이야. 아그니가 만든 커리가 기준이고, 심사위원은 나야!',
        '피니안|고추 두 개 가져왔어요! 엄청 매워요, 만지기만 해도 손이 따가워요!',
        '좋아, 그럼 이제 향신료를 맞춰 봐. 아그니가 적어 준 비율이 있었는데…… 그 종이, 어제 불쏘시개로 썼어.'] },
    pondDerby: { name: '연못 낚시 대회', season: 1, day: 24, host: 'tanaka', cost: { crucian: 2 },
      playLine: '호호호. 찌가 초록 칸에 들어오면 그때 낚싯대를 들어 올리세요, 피니 군.',
      lines: ['호호호. 오늘은 연못 낚시 대회입니다. 해마다 사용인들끼리 누가 큰 고기를 낚나 겨루지요.',
        '피니안|붕어 두 마리 낚아 왔어요! 하나는 진짜 커요, 손바닥보다 커요!',
        '호호호. 작년엔 바르도 군이 화약으로 낚으려다 연못 물이 반으로 줄었지요. 올해는 낚싯대만 쓰기로 했습니다.'] },
    harvestThanks: { name: '수확 감사제', season: 2, day: 16, host: 'tanaka', cost: { pumpkin: 1 },
      playLine: '호호호. 피니 군, 호박만 들어 올리시면 됩니다. 식탁은 그대로 두시고요.',
      lines: ['호호호. 오늘은 수확 감사제입니다. 콘월의 호커 신부님이 교회에서 처음 열었다는 그 행사지요.',
        '피니안|그럼 이 호박이요! 들고 오다가 팔이 빠지는 줄 알았어요.',
        '호호호. 훌륭합니다. 감사제 식탁 가운데는 늘 제일 큰 호박 자리지요. ……작년처럼 식탁째 들어 올리지만 마시고요.'] },
    grapeStomp: { name: '본파이어 나이트', season: 2, day: 22, host: 'bard', cost: { timber: 8 },
      playLine: '피니, 박자를 잘 들어! 원이 딱 겹칠 때야!',
      lines: ['피니! 오늘은 가이 포크스의 밤이야. 모닥불 피우고 불꽃 쏘는 날. 일 년 중 내가 제일 좋아하는 날이야!',
        '피니안|장작 여덟 개 가져왔어요! 모닥불 크게 피워요!',
        '좋아! 불꽃은 내가 준비했어. 세바스찬이 화약 양을 세 번 쟀는데, 네 번째는 안 봤어.'] },
    winterFeast: { name: '크리스마스 이브 만찬', season: 3, day: 24, host: 'sebastian', cost: { leek: 2 },
      playLine: '피니, 원이 겹칠 때 박자를 맞춰 주세요. 올해는 다 같이 한 소절씩 불러 보지요.',
      lines: ['피니, 오늘은 크리스마스 이브입니다. 사용인도 같은 식탁에 앉고, 식사 뒤에는 캐럴을 부르지요.',
        '피니안|대파 가져왔어요! 눈 밑에서 캤더니 엄청 달아요.',
        '고맙습니다. 그런데 캐럴은 박자를 맞춰 주세요. 작년엔 메이린이 반 박자 빠르고, 바르도가 한 박자 느려서 크리스마스가 이틀이 됐습니다.'] },
    snowman: { name: '박싱 데이', season: 3, day: 26, host: 'ciel', cost: { holly: 1 },
      playLine: '피니, 네 상자를 잘 봐 둬. 세바스찬이 섞기 시작하면 나도 못 찾아.',
      lines: ['……박싱 데이야. 선대부터 오늘은 사용인들한테 선물 상자를 줬어.',
        '피니안|호랑가시 열매 가져왔어요! 상자에 달면 예쁠 것 같아서요!',
        '그래. 상자는 세바스찬이 섞어 놨어. 네 거 하나만 진짜고, 나머지는 바르도 거야. ……바르도 상자는 열지 마. 화약 냄새가 나.'] }
  };
  for (const f of G.FESTIVALS) { const x = FEST[f.id]; if (x) Object.assign(f, x); }
  Object.assign(G.GAMES, {
    flowerShow: ['memory', '꽃꽂이 순서 외우기', '메이린이 꽃병에 꽂는 순서를 보여 줍니다. 같은 순서로 골라 주세요. (꽃병은 이미 하나 깨졌습니다)', ['🌹', '🪻', '🌼', '🌷'], 5, 'prize_ribbon'],
    eggRoll: ['hunt', '덤불 속 달걀 찾기', '메이린이 숨긴 달걀 다섯 개를 찾으세요. 덤불은 아홉 번까지 뒤질 수 있습니다. 뱀이 품은 달걀은 건드리지 마세요.', null, 5, 'egg_basket'],
    summerTasting: ['mix', '향신료 배합', '매운맛·단맛·향을 맞춰 바르도에게 맛보이세요. 네 번 안에 아그니의 맛을 맞히면 됩니다.', null, 3, 'fruit_basket'],
    pondDerby: ['timing', '낚싯대 들기', '찌가 초록 구간에 들어오면 낚싯대를 들어 올리세요.', null, 3, 'derby_trophy'],
    harvestThanks: ['power', '큰 호박 들어 올리기', '힘 막대가 초록 구간일 때 멈추세요. 너무 세면 식탁이 부서집니다.', null, 3, 'harvest_wreath'],
    grapeStomp: ['rhythm', '불꽃 쏘아 올리기', '원이 가운데 원과 겹칠 때 눌러 불꽃을 쏘세요. (스페이스 키도 됩니다)', ['🎆'], 8, 'wine_cask'],
    winterFeast: ['rhythm', '캐럴 박자 맞추기', '원이 가운데 원과 겹칠 때 눌러 박자를 맞추세요. (스페이스 키도 됩니다)', ['🎵'], 8, 'feast_candle'],
    snowman: ['cups', '선물 상자 따라가기', '세바스찬이 상자를 섞습니다. 피니의 선물이 든 상자를 고르세요. 세 판입니다.', null, 3, 'snow_globe']
  });
  if (G.DECO) {
    const rename = (id, name, icon, from) => { if (G.DECO[id]) { G.DECO[id][0] = name; if (icon) G.DECO[id][1] = icon; G.DECO[id][4] = from; } };
    rename('prize_ribbon', '꽃 박람회 리본', '🎀', '저택 꽃 박람회'); rename('egg_basket', '부활절 달걀 바구니', '🧺', '부활절 달걀 찾기');
    rename('fruit_basket', '은 커리 국자', '🥄', '커리 품평회 연습'); rename('harvest_wreath', '수확 감사 화환', null, '수확 감사제');
    rename('wine_cask', '불꽃놀이 상자', '🎆', '본파이어 나이트'); rename('snow_globe', '박싱 데이 선물 상자', '🎁', '박싱 데이');
    rename('feast_candle', '크리스마스 촛대', null, '크리스마스 이브 만찬');
  }

  // ---------- 새 놀이 ----------
  const rnd = n => Math.floor(Math.random() * n);
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  // ctx: { stage, status, g, done(hits,total), set(mini), get() }
  function keyHook(ctx, me, fn) {
    const h = e => { if (ctx.get() !== me) { document.removeEventListener('keydown', h, true); return; } if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); fn(); } };
    document.addEventListener('keydown', h, true);
  }
  const KINDS = {
    hunt(ctx) {
      const N = 20, eggs = new Set(), snakes = new Set();
      while (eggs.size < 5) eggs.add(rnd(N));
      while (snakes.size < 2) { const k = rnd(N); if (!eggs.has(k)) snakes.add(k); }
      let left = 9, found = 0;
      ctx.stage.innerHTML = `<div class="fg-grid">${Array.from({ length: N }, (_, i) => `<button class="fg-bush" data-i="${i}">🌿</button>`).join('')}</div>`;
      const me = { timers: [] }; ctx.set(me);
      const say = t => { ctx.status.textContent = `${t} · 남은 횟수 ${left} · 찾은 달걀 ${found}/5`; };
      say('덤불을 골라 보세요');
      ctx.stage.querySelectorAll('.fg-bush').forEach(b => b.onclick = () => {
        if (ctx.get() !== me || b.disabled) return;
        const i = +b.dataset.i; b.disabled = true;
        if (eggs.has(i)) { b.textContent = '🥚'; b.classList.add('ok'); found++; left--; say('달걀!'); }
        else if (snakes.has(i)) { b.textContent = '🐍'; b.classList.add('bad'); left = Math.max(0, left - 2); say('뱀이 품고 있었다… 두 번을 잃었다'); }
        else { b.textContent = '🍃'; left--; say('없다'); }
        if (found >= 5 || left <= 0) me.timers.push(setTimeout(() => ctx.done(found, 5), 500));
      });
    },
    mix(ctx) {
      const T = { spicy: 2 + rnd(7), sweet: 1 + rnd(7), aroma: 2 + rnd(7) }, NAME = { spicy: '매운맛', sweet: '단맛', aroma: '향' };
      let tries = 0;
      ctx.stage.innerHTML = `<div class="fg-mix">${Object.keys(T).map(k => `<label><span>${NAME[k]}</span><input type="range" min="0" max="10" value="5" data-k="${k}"><b>5</b></label>`).join('')}
        <button class="primary" data-mix>맛보이기</button><ul class="fg-notes"></ul></div>`;
      const me = { timers: [] }; ctx.set(me);
      const inputs = [...ctx.stage.querySelectorAll('input')];
      inputs.forEach(x => x.oninput = () => { x.nextElementSibling.textContent = x.value; });
      ctx.status.textContent = '1 / 4번째 시식';
      ctx.stage.querySelector('[data-mix]').onclick = () => {
        if (ctx.get() !== me) return;
        tries++;
        const d = Object.fromEntries(inputs.map(x => [x.dataset.k, +x.value - T[x.dataset.k]]));
        const okAll = Object.values(d).every(v => Math.abs(v) <= 1);
        const word = (k, v) => Math.abs(v) <= 1 ? `${NAME[k]}은 딱 좋아` : `${NAME[k]}${v < 0 ? '이 모자라' : '이 너무 세'}${Math.abs(v) >= 4 ? '. 한참' : ''}`;
        const li = document.createElement('li'); li.textContent = `${tries}번째 · 바르도: "${okAll ? '이거야! 아그니 커리 맛이 나!' : Object.entries(d).map(([k, v]) => word(k, v)).join(', ') + '.'}"`;
        ctx.stage.querySelector('.fg-notes').append(li);
        if (okAll) return void me.timers.push(setTimeout(() => ctx.done(Math.max(1, 4 - tries), 3), 600));
        if (tries >= 4) return void me.timers.push(setTimeout(() => ctx.done(0, 3), 600));
        ctx.status.textContent = `${tries + 1} / 4번째 시식`;
      };
    },
    rhythm(ctx) {
      const n = ctx.g[4], icon = ctx.g[3]?.[0] || '🎵', gap = 720, first = 1200, win = 150;
      const notes = Array.from({ length: n }, (_, i) => ({ t: first + i * gap + (i % 3 === 2 ? gap / 2 : 0), done: false }));
      ctx.stage.innerHTML = `<div class="fg-rhythm"><div class="fg-target"><i class="fg-ring"></i><span>${icon}</span></div><button class="primary" data-hit>쿵!</button></div>`;
      const ring = ctx.stage.querySelector('.fg-ring'), tgt = ctx.stage.querySelector('.fg-target');
      let hits = 0, el = 0, last = now();
      const me = { timers: [], raf: 0 }; ctx.set(me);
      const flash = c => { tgt.classList.remove('ok', 'bad'); void tgt.offsetWidth; tgt.classList.add(c); };
      const hit = () => {
        if (ctx.get() !== me) return;
        const nx = notes.find(x => !x.done && Math.abs(x.t - el) <= win * 2);
        if (nx && Math.abs(nx.t - el) <= win) { nx.done = true; hits++; flash('ok'); } else flash('bad');
        ctx.status.textContent = `맞힌 박자 ${hits} / ${n}`;
      };
      const step = t => {
        if (ctx.get() !== me) return; if (window.finnyPaused) { last = t; me.raf = requestAnimationFrame(step); return; }
        el += Math.min(100, t - last); last = t;
        for (const x of notes) if (!x.done && el - x.t > win) { x.done = true; flash('bad'); }
        const nx = notes.find(x => !x.done);
        if (!nx) { if (el > notes[n - 1].t + 400) return void ctx.done(hits, n); }
        else { const k = Math.max(0, (nx.t - el) / 900); ring.style.transform = `scale(${1 + Math.min(1, k) * 1.2})`; ring.style.opacity = k > 1 ? 0 : 1; }
        me.raf = requestAnimationFrame(step);
      };
      me.step = step; me.raf = requestAnimationFrame(step);
      ctx.stage.querySelector('[data-hit]').onclick = hit; keyHook(ctx, me, hit);
      ctx.status.textContent = `맞힌 박자 0 / ${n}`;
    },
    power(ctx) {
      const total = ctx.g[4]; let round = 0, hits = 0;
      const play = () => {
        ctx.stage.innerHTML = `<div class="fg-power"><div class="fg-bar"><i class="fg-zone"></i><b class="fg-fill"></b></div><button class="primary" data-hit>멈추기</button></div>`;
        const fill = ctx.stage.querySelector('.fg-fill');
        let v = 0, sp = 10 + round * 4, last = now(), stopped = false;
        const me = { timers: [], raf: 0 }; ctx.set(me);
        const end = ok => {
          if (stopped) return; stopped = true; cancelAnimationFrame(me.raf);
          if (ok) hits++;
          ctx.status.textContent = ok ? '번쩍! 호박이 식탁 가운데에 올라갔다' : v > 92 ? '쿵! 식탁 다리가 하나 부러졌다' : '호박이 꿈쩍도 하지 않았다';
          round++; me.timers.push(setTimeout(() => round >= total ? ctx.done(hits, total) : play(), 900));
        };
        const step = t => {
          if (ctx.get() !== me || stopped) return; if (window.finnyPaused) { last = t; me.raf = requestAnimationFrame(step); return; }
          const dt = Math.min(.05, (t - last) / 1000); last = t; sp += 25 * dt; v += sp * dt;
          fill.style.height = Math.min(100, v) + '%';
          if (v >= 104) return end(false);
          me.raf = requestAnimationFrame(step);
        };
        me.step = step; me.raf = requestAnimationFrame(step);
        const hit = () => { if (ctx.get() === me) end(v >= 78 && v <= 92); };
        ctx.stage.querySelector('[data-hit]').onclick = hit; keyHook(ctx, me, hit);
        ctx.status.textContent = `${round + 1} / ${total}번째 호박 · 성공 ${hits}`;
      };
      play();
    },
    cups(ctx) {
      const total = ctx.g[4]; let round = 0, hits = 0;
      const play = () => {
        const me = { timers: [] }; ctx.set(me);
        ctx.stage.innerHTML = `<div class="fg-cups">${[0, 1, 2].map(i => `<button class="fg-cup" data-i="${i}" disabled style="left:${10 + i * 30}%">🎁</button>`).join('')}</div>`;
        const cups = [...ctx.stage.querySelectorAll('.fg-cup')];
        let pos = [0, 1, 2], gift = rnd(3);   // pos[상자] = 자리
        const place = () => cups.forEach((c, i) => { c.style.left = (10 + pos[i] * 30) + '%'; });
        cups[gift].classList.add('gift'); ctx.status.textContent = '반짝이는 상자를 잘 보세요…';
        const swaps = 4 + round * 3, speed = Math.max(260, 520 - round * 110);
        me.timers.push(setTimeout(() => { cups[gift].classList.remove('gift'); }, 1100));
        for (let k = 0; k < swaps; k++) me.timers.push(setTimeout(() => { const a = rnd(3); let c = rnd(3); if (c === a) c = (a + 1) % 3; const ia = pos.indexOf(a), ic = pos.indexOf(c); [pos[ia], pos[ic]] = [pos[ic], pos[ia]]; place(); }, 1300 + k * speed));
        me.timers.push(setTimeout(() => { if (ctx.get() !== me) return; cups.forEach(c => { c.disabled = false; }); ctx.status.textContent = '피니의 선물은 어느 상자일까요?'; }, 1400 + swaps * speed));
        cups.forEach((c, i) => c.onclick = () => {
          if (ctx.get() !== me || c.disabled) return; cups.forEach(x => { x.disabled = true; });
          const ok = i === gift; if (ok) hits++;
          c.textContent = ok ? '🌱' : '💥'; cups[gift].classList.add('gift');
          ctx.status.textContent = ok ? '피니의 선물: 새 원예 가위!' : '바르도의 상자였다… 앞머리가 탔다';
          round++; me.timers.push(setTimeout(() => round >= total ? ctx.done(hits, total) : play(), 1100));
        });
      };
      play();
    }
  };
  G.FEST_KINDS = KINDS;
  window.GardenFestivals = { FEST, KINDS };
})();
