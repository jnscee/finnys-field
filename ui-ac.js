/* 동물의숲풍 화면 정리.
 *  - 화면에는 시계·날씨·예산, 단축칸, 필요할 때만 체력·기력(다쳤거나 숲·미궁에 있을 때)만 남긴다.
 *  - 가방·일지·지도·저장·설정 단추 줄, 화면·간편 화면·저장 슬롯 표시, 장소 이름표, 미니맵, 도구 설명 줄은 숨긴다.
 *    대신 '피니의 수첩'(동물의숲의 휴대폰처럼) 하나에서 모든 창을 앱으로 연다. P 키 또는 오른쪽 위 수첩 단추.
 *  - 의뢰 표시는 제목 한 줄로 접어 둔다(눌러서 펼치기).
 *  - 수첩의 '화면 표시'에서 예전처럼 자세히 보기로 돌아갈 수 있다(기기에 저장).
 * 키보드 단축키(E 가방, F 일지, M 지도, Esc)는 그대로다. */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const KEY = 'finny-ui-mode', hasDom = typeof document !== 'undefined' && !!document.getElementById;
  const mode = () => { try { return localStorage.getItem(KEY) === 'classic' ? 'classic' : 'simple'; } catch (_) { return 'simple'; } };
  const WILD = new Set(['woods', 'camp', 'deepwoods', 'ruins', 'maze']);
  const APPS = [
    ['bag', '가방', '🎒', '#e8a65a', () => true],
    ['journal:quests', '할 일', '📋', '#5fae7a', () => true],
    ['map', '지도', '🗺️', '#5b9bd5', () => true],
    ['journal:calendar', '달력', '📅', '#e07b7b', () => true],
    ['journal:people', '저택 사람들', '💌', '#d98bb3', () => true],
    ['journal:book', '도감', '📖', '#8a7bd1', () => true],
    ['cook', '레시피', '🍳', '#e0a03a', () => true],
    ['journal:skills', '숙련', '⭐', '#c9a23a', () => true],
    ['journal:mail', '편지', '✉️', '#6aa0c8', () => true],
    ['panel:ranch', '목장', '🐑', '#8fb06a', s => !!(s.tutorial?.seen?.ranch || s.content?.ranch?.coop || s.content?.ranch?.barn)],
    ['panel:seedbook', '종자 도감', '🌱', '#5f9e4a', s => !!s.quests?.pantryDelivery],
    ['panel:biz', '팬텀 사 장부', '📒', '#3e3a52', s => !!s.quests?.rareTrial],
    ['panel:missions', '번견 의뢰', '⚔️', '#8a4a4a', s => (+s.stats?.enemiesDefeated || 0) >= 3],
    ['journal:estate', '저택 정비', '🏛️', '#a0805a', () => true],
    ['saves', '저장', '💾', '#6b8a8a', () => true],
    ['settings', '설정', '⚙️', '#7a7a7a', () => true]
  ];
  function phone(s) {
    const d = F.getSeason(s), hh = Math.floor(s.minutes / 60), mm = String(Math.floor(s.minutes % 60)).padStart(2, '0');
    const apps = APPS.filter(a => { try { return a[4](s); } catch (_) { return false; } });
    const guide=window.GardenTutorial?.firstWeek(s);
    let dry=0, ripe=0;
    if(!guide) for(const p of F.allPlots(s)){
      if(!F.CROPS[p.crop])continue;
      if(p.growth>=F.CROPS[p.crop].days)ripe++;
      else if(!F.plotWet(s,p))dry++;
    }
    const canEdit=['garden','farmland'].includes(s.mapId) && (s.quests?.prepare || !s.tutorial?.enabled);
    const note=guide
      ? `<button class="week-note" data-open="journal:quests"><b>${s.day}일째 · ${guide.title}</b><span>${guide.detail}</span></button>`
      : `<button class="week-note" data-open="journal:field"><b>밭 살피기</b><span>수확 ${ripe}칸 · 물 주기 ${dry}칸</span></button>`;
    return `<div class="acp"><div class="acp-top"><b>${hh}:${mm}</b><span>${d.year > 1 ? d.year + '년째 ' : ''}${d.name} ${d.day}일</span></div>
      ${note}<div class="acp-grid">${apps.map(([k, n, ic, col]) => `<button class="acp-app" data-open="${k}" style="--app:${col}"><i>${ic}</i><span>${n}</span></button>`).join('')}</div>
      <div class="acp-foot">${canEdit?'<button class="fe-tool" data-edit-garden="1">정원 편집</button>':''}<span>화면 표시</span><button class="fe-tool${mode() === 'simple' ? ' on' : ''}" data-content="ui:mode:simple">간단히</button><button class="fe-tool${mode() === 'classic' ? ' on' : ''}" data-content="ui:mode:classic">자세히</button></div></div>`;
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
    const p = s.player, show = WILD.has(s.mapId) || p.hp < p.maxHp || p.rp < p.maxRp * .6;
    hud.classList.toggle('ac-stats', show);
  }
  function open() {
    if(window.FarmEdit?.on)return;
    const modal = document.getElementById('modal');
    if (modal && !modal.classList.contains('hidden')) return;
    if (!document.getElementById('dialogue')?.classList.contains('hidden')) return;
    window.GardenUI?.open?.('panel:phone');
  }
  if (hasDom) {
    const init = () => {
      apply();
      const hud = document.getElementById('hud');
      if (hud && !document.getElementById('acPhone')) {
        const b = document.createElement('button'); b.id = 'acPhone'; b.className = 'ac-phone'; b.title = '피니의 수첩 (P)'; b.setAttribute('aria-label', '피니의 수첩 열기');
        b.innerHTML = '<i>📔</i><span>수첩</span><kbd>P</kbd>'; b.onclick = e => { e.stopPropagation(); open(); };
        hud.append(b);
      }
      // 의뢰 표시는 처음에 접어 둔다(한 번만)
      try { if (mode() === 'simple' && !localStorage.getItem('finny-ui-quest-folded')) { localStorage.setItem('finny-ui-quest-folded', '1'); const t = document.getElementById('questToggle'); if (t?.getAttribute('aria-expanded') === 'true') t.click(); } } catch (_) {}
      setInterval(tick, 400);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
    document.addEventListener('keydown', e => {
      if (e.code !== 'KeyP' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const modal = document.getElementById('modal');
      if (modal && !modal.classList.contains('hidden') && modal.dataset.panel === 'phone') { document.getElementById('closeModal')?.click(); e.preventDefault(); return; }
      if (window.GardenScene?.state?.() && document.getElementById('startScreen')?.classList.contains('hidden') && !window.GardenScene.busy()) { e.preventDefault(); open(); }
    });
  }
  window.GardenAC = { APPS, phone, apply, mode };
})();
