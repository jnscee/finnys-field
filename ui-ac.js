/* 동물의숲풍 화면 정리.
 *  - 화면에는 시계·날씨·예산, 단축칸, 필요할 때만 체력·기력(다쳤거나 숲·미궁에 있을 때)만 남긴다.
 *  - 가방·일지·지도·저장·설정 단추 줄, 화면·간편 화면·저장 슬롯 표시, 장소 이름표, 미니맵, 도구 설명 줄은 숨긴다.
 *    대신 '피니의 수첩'(동물의숲의 휴대폰처럼) 하나에서 모든 창을 앱으로 연다. P 키 또는 오른쪽 위 수첩 단추.
 *  - 의뢰 표시는 제목 한 줄로 접어 둔다(눌러서 펼치기).
 *  - 수첩의 '화면 표시'에서 예전처럼 자세히 보기로 돌아갈 수 있다(기기에 저장).
 * 키보드 단축키(E 가방, F 일지, M 지도, Esc)는 그대로다. */
/* 친밀도 하트 10개(하트 하나 = 10). 채워진 만큼 빨갛게, 다음 하트는 부분만 채운다. */
window.heartRow = (v, max = 100) => { const n = Math.max(0, Math.min(max, +v || 0)), per = max / 10; let h = ''; for (let i = 0; i < 10; i++) { const f = Math.max(0, Math.min(1, (n - i * per) / per)); h += `<i style="--f:${Math.round(f * 100)}%">♥</i>`; } return `<span class="hearts" role="img" aria-label="친밀도 하트 ${Math.floor(n / per)}개 (${Math.floor(n)}/${max})" title="친밀도 ${Math.floor(n)} / ${max}">${h}</span>`; };

(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const KEY = 'finny-ui-mode', hasDom = typeof document !== 'undefined' && !!document.getElementById;
  const mode = () => 'simple';   // '자세히' 화면은 없앴다(예전 설정값은 무시)
  const WILD = new Set(['woods', 'camp', 'deepwoods', 'ruins', 'maze']);
  // 수첩 목차. [열 것, 이름, 작은 설명, 보일 조건]. 시계·날짜 줄과 화면 표시 전환은 뺐다(화면 오른쪽 위에 이미 있다).
  // 수첩 색인: 가방 · 할 일 · 달력 · 농장 · 사람들 · 기록 · 지도 · 업적. (요리는 주방 화덕, 저택 기여는 타나카, 번견 의뢰는 시엘에게서)
  const INDEX = [
    ['bag', '가방', '짐 · 보관함', () => true],
    ['journal:quests', '할 일', '의뢰 · 본편 · 이야기', () => true],
    ['journal:calendar', '달력', '축제 · 생일 · 방문', () => true],
    ['journal:field', '농장', '작물 · 목장', () => true],
    ['journal:people', '사람들', '저택 사람들과 손님', () => true],
    ['journal:memories', '기록', '일지 · 숙련 · 도감 · 편지', () => true],
    ['map', '지도', '저택과 정원', () => true],
    ['journal:feats', '업적', '이룬 일과 보상', () => true]
  ];
  function phone(s) {
    let ready = 0; try { ready = G.featsReady?.(s) || 0; } catch (_) {}
    const rows = INDEX.filter(a => { try { return a[3](s); } catch (_) { return false; } });
    // 첫 주에는 오늘 할 일, 그 뒤엔 밭 상태를 포스트잇으로(BlBl의 week-note를 수첩 모양으로).
    const guide=window.GardenTutorial?.firstWeek?.(s);
    let dry=0, ripe=0;
    if(!guide) for(const p of F.allPlots(s)){
      if(!F.CROPS[p.crop])continue;
      if(p.growth>=F.CROPS[p.crop].days)ripe++;
      else if(!F.plotWet(s,p))dry++;
    }
    const canEdit=window.FarmEdit?.canEdit?.(s);
    const note=guide
      ? `<button class="week-note" data-open="journal:quests"><b>${s.day}일째 · ${guide.title}</b><span>${guide.detail}</span></button>`
      : `<button class="week-note" data-open="journal:field"><b>밭 살피기</b><span>수확 ${ripe}칸 · 물 주기 ${dry}칸</span></button>`;
    return `${note}<div class="nb-index"><h3 class="nb-h">차례</h3><ol>${rows.map(([k, n, d], i) => `<li><button data-open="${k}"><b>${n}${k === 'journal:feats' && ready ? `<em class="nb-badge">${ready}</em>` : ''}</b><i></i><small>${d}</small></button></li>`).join('')}</ol>
      <div class="nb-foot">${canEdit?'<button data-edit-garden="1">정원 편집</button>':''}<button data-open="saves">저장</button><button data-open="settings">설정</button><button data-command="title">시작 화면으로</button></div></div>`;
  }
  const basePanel = G.panel;
  G.panel = (s, id, icon) => id === 'phone' ? { title: '피니의 수첩', html: phone(s) } : basePanel?.(s, id, icon);
  G.extend({ actions: { ui: (s, a, m) => { if (a !== 'mode') return { ok: false, text: '' }; try { localStorage.setItem(KEY, m === 'classic' ? 'classic' : 'simple'); } catch (_) {} apply(); return { ok: true, text: '', panel: 'phone' }; } } });

  function apply() {
    if (!hasDom) return;
    const hud = document.getElementById('hud'); if (!hud) return;
    hud.classList.toggle('ac', mode() === 'simple');
    document.body.classList.toggle('ui-simple', mode() === 'simple');
  }
  function tick() {
    const hud = document.getElementById('hud'), s = window.GardenScene?.state?.(); if (!hud || !s?.player) return;
    const p = s.player, show = true;   // 피니안 상태창은 늘 보인다(물을 길을 때 등 어디서든 체력·기력 확인)
    hud.classList.toggle('ac-stats', show);
    // 받을 수 있는 업적 보상이 있으면 수첩 단추에 숫자 배지를 단다(수첩 안 업적 색인의 배지와 같은 수).
    let ready = 0; try { ready = s.quests?.prepare ? (G.featsReady?.(s) || 0) : 0; } catch (_) {}
    for (const b of [document.getElementById('acPhone'), document.querySelector('#acDock [data-dock="notebook"]'), document.getElementById('journalBtn')]) {
      if (!b) continue;
      let e = b.querySelector('.hud-badge');
      if (!ready) { e?.remove(); continue; }
      if (!e) { e = document.createElement('em'); e.className = 'hud-badge'; e.setAttribute('aria-label', '받을 업적 보상'); b.append(e); }
      if (e.textContent !== String(ready)) e.textContent = ready;
    }
  }
  function open() {
    if(window.FarmEdit?.on)return;
    const modal = document.getElementById('modal');
    if (modal && !modal.classList.contains('hidden')) return;
    if (!document.getElementById('dialogue')?.classList.contains('hidden')) return;
    cur = 'bag'; window.GardenUI?.open?.('bag');   // 수첩을 열면 바로 가방. 다른 쪽은 위쪽 색인 탭으로 넘긴다.
  }
  // ── 색인 탭: 수첩의 모든 쪽 위에 늘 보인다 ──
  let cur = 'bag';
  const NOTE_VIEWS = new Set(['bag', 'journal', 'map']), NOTE_PANELS = new Set([]);
  const TAB_COLOR = { bag: '#f2c98a', 'journal:quests': '#f4b6a6', 'journal:calendar': '#f5d79a', 'journal:field': '#bfe0a8', 'journal:people': '#f3b8d0', 'journal:memories': '#c9c3ee', map: '#a9d3ea', 'journal:feats': '#f6dd86', cook: '#f7c58f' };
  function strip() {
    const modal = document.getElementById('modal'), card = modal?.querySelector('.modal-card'); if (!card) return;
    const s = window.GardenScene?.state?.(), view = modal.dataset.view, show = !!s && !modal.classList.contains('hidden') && NOTE_VIEWS.has(view) && (view !== 'panel' || NOTE_PANELS.has(modal.dataset.panel));
    let el = document.getElementById('nbStrip');
    if (!show) { el?.remove(); return; }
    // 다른 길(단축키·버튼)로 열린 쪽이면 거기에 맞춘다
    if (view === 'bag') cur = 'bag'; else if (view === 'map') cur = 'map'; else if (view === 'cook') cur = 'cook';
    else if (view === 'panel') cur = 'panel:' + modal.dataset.panel; else if (view === 'journal') { const jt = 'journal:' + (modal.dataset.jtab || ''); if (['book', 'skills', 'mail'].includes(modal.dataset.jtab)) cur = 'journal:memories'; else if (modal.dataset.jtab === 'ranch') cur = 'journal:field'; else cur = INDEX.some(r => r[0] === jt) ? jt : 'journal:quests'; }
    let ready = 0; try { ready = G.featsReady?.(s) || 0; } catch (_) {}
    const rows = INDEX.filter(a => { try { return a[3](s); } catch (_) { return false; } });
    const html = rows.map(([k, n]) => `<button type="button" data-nb="${k}" aria-current="${k === cur ? 'page' : 'false'}" class="${k === cur ? 'on' : ''}" style="--tab:${TAB_COLOR[k] || '#e6dcc0'}">${n}${k === 'journal:feats' && ready ? `<em class="nb-badge">${ready}</em>` : ''}</button>`).join('')
      + '';
    if (!el) { el = document.createElement('nav'); el.id = 'nbStrip'; el.className = 'nb-strip'; el.setAttribute('aria-label', '수첩 색인');
      el.addEventListener('click', e => { const b = e.target.closest('[data-nb]'); if (!b) return; const k = b.dataset.nb;
        if (k === 'edit') { document.getElementById('closeModal')?.click(); window.FarmEdit?.toggle(true); return; }
        cur = k; window.GardenUI?.open?.(k); });
      card.querySelector('header')?.after(el); }
    if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; const on = el.querySelector('.on'); if (on) { const l = on.offsetLeft, r = l + on.offsetWidth; if (l < el.scrollLeft) el.scrollLeft = l - 8; else if (r > el.scrollLeft + el.clientWidth) el.scrollLeft = r - el.clientWidth + 8; } }   /* 가로로만 맞춘다(세로로 화면을 밀지 않게) */
  }
  if (hasDom) {
    const init = () => {
      apply();
      const hud = document.getElementById('hud');
      if (hud && !document.getElementById('acPhone')) {
        const b = document.createElement('button'); b.id = 'acPhone'; b.className = 'ac-phone'; b.title = '피니의 수첩 (P)'; b.setAttribute('aria-label', '피니의 수첩 열기');
        b.innerHTML = '<i class="nb-ico" aria-hidden="true"><u></u></i><span>수첩</span><kbd>P</kbd>'; b.onclick = e => { e.stopPropagation(); open(); };
        hud.append(b);
      }
      // 시계 아래의 바로가기 아이콘(구글 머티리얼 심볼): 수첩 · 지도 · 정원 편집 · 설정
      if (hud && !document.getElementById('acDock')) {
        const d = document.createElement('nav'); d.id = 'acDock'; d.className = 'ac-dock'; d.setAttribute('aria-label', '바로가기');
        const ico = n => window.msIcon ? window.msIcon(n) : '';
        d.innerHTML = [['notebook', 'menu_book', '수첩'], ['map', 'map', '지도'], ['edit', 'potted_plant', '정원 편집'], ['settings', 'settings', '설정']]
          .map(([k, n, t]) => `<button type="button" data-dock="${k}" title="${t}" aria-label="${t}">${ico(n)}<span>${t}</span></button>`).join('');
        d.addEventListener('click', e => { const b = e.target.closest('[data-dock]'); if (!b) return; e.stopPropagation(); const k = b.dataset.dock;
          if (k === 'notebook') return open();
          if (k === 'edit') return window.FarmEdit?.toggle?.(true);
          if (k === 'map') cur = k;
          window.GardenUI?.open?.(k);
        });
        hud.append(d);
      }
      // 의뢰 표시는 처음에 접어 둔다(한 번만)
      try { if (mode() === 'simple' && !localStorage.getItem('finny-ui-quest-folded')) { localStorage.setItem('finny-ui-quest-folded', '1'); const t = document.getElementById('questToggle'); if (t?.getAttribute('aria-expanded') === 'true') t.click(); } } catch (_) {}
      setInterval(tick, 400);
      const modal = document.getElementById('modal');
      if (modal) new MutationObserver(() => { try { strip(); } catch (e) { console.warn('nb-strip', e); } }).observe(modal, { attributes: true, attributeFilter: ['data-view', 'data-panel', 'class'] });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
    document.addEventListener('keydown', e => {
      if (e.code !== 'KeyP' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const modal = document.getElementById('modal');
      if (modal && !modal.classList.contains('hidden') && document.getElementById('nbStrip')) { /* 수첩이 열려 있으면 P로 닫는다 */ document.getElementById('closeModal')?.click(); e.preventDefault(); return; }
      if (window.GardenScene?.state?.() && document.getElementById('startScreen')?.classList.contains('hidden') && !window.GardenScene.busy()) { e.preventDefault(); open(); }
    });
  }
  window.GardenAC = { INDEX, APPS: INDEX, phone, apply, mode };
})();
