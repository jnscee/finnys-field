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
  const mode = () => 'simple';   // '자세히' 화면은 없앴다(예전 설정값은 무시)
  const WILD = new Set(['woods', 'camp', 'deepwoods', 'ruins', 'maze']);
  // 수첩 목차. [열 것, 이름, 작은 설명, 보일 조건]. 시계·날짜 줄과 화면 표시 전환은 뺐다(화면 오른쪽 위에 이미 있다).
  const INDEX = [
    ['bag', '가방', '짐 · 보관함', () => true],
    ['journal:quests', '할 일', '의뢰 · 본편 · 이야기', () => true],
    ['journal:field', '농장', '작물 · 목장 · 달력', () => true],
    ['journal:people', '사람들', '저택 사람들과 손님', () => true],
    ['journal:book', '기록', '도감 · 숙련 · 편지', () => true],
    ['map', '지도', '저택과 정원', () => true],
    ['journal:feats', '업적', '이룬 일과 보상', () => true],
    ['cook', '요리책', '아는 조리법', () => true],
    ['journal:estate', '저택 정비', '고칠 곳 · 늘릴 곳', () => true],
    ['panel:ranch', '목장 관리', '동물 · 축사', s => !!(s.tutorial?.seen?.ranch || s.content?.ranch?.coop || s.content?.ranch?.barn)],
    ['panel:seedbook', '종자 도감', '품종과 씨앗', s => !!s.quests?.pantryDelivery],
    ['panel:biz', '팬텀 사 장부', '상품 · 거래처', s => !!s.quests?.rareTrial],
    ['panel:missions', '번견 의뢰', '토벌 · 미궁', s => (+s.stats?.enemiesDefeated || 0) >= 3]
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
    const canEdit=['garden','farmland'].includes(s.mapId) && (s.quests?.prepare || !s.tutorial?.enabled);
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
        b.innerHTML = '<i class="nb-ico" aria-hidden="true"><u></u></i><span>수첩</span><kbd>P</kbd>'; b.onclick = e => { e.stopPropagation(); open(); };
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
  window.GardenAC = { INDEX, APPS: INDEX, phone, apply, mode };
})();
