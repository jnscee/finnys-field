/* 모바일 웹: 세로로 들고 있으면 가로 화면을 권한다.
   안드로이드 크롬은 전체 화면에서 가로로 고정할 수 있고, 아이폰 사파리는 고정을 지원하지 않아 직접 돌려야 한다. */
(function () {
  'use strict';
  const coarse = matchMedia('(pointer:coarse)'), portrait = matchMedia('(orientation:portrait)');
  let skipped = false, el = null;
  async function landscape() {
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* 전체 화면을 지원하지 않는 브라우저 */ }
    try { await screen.orientation.lock('landscape'); return true; } catch { return false; }
  }
  function build() {
    el = document.createElement('div'); el.id = 'rotateAsk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '가로 화면 안내');
    el.innerHTML = '<div class="rotate-card"><div class="rotate-phone" aria-hidden="true"><i></i></div><h2>가로로 보면 더 넓어요</h2><p>휴대폰을 옆으로 돌려 주세요.</p><button type="button" class="rotate-go">가로 전체 화면으로 보기</button><small class="rotate-note" hidden>이 기기에서는 화면을 자동으로 돌릴 수 없습니다. 세로 고정을 끄고 휴대폰을 옆으로 돌려 주세요.</small><button type="button" class="rotate-skip">세로로 계속하기</button></div>';
    el.querySelector('.rotate-go').addEventListener('click', async () => { if (!(await landscape())) el.querySelector('.rotate-note').hidden = false; update(); });
    el.querySelector('.rotate-skip').addEventListener('click', () => { skipped = true; update(); });
    document.body.appendChild(el);
  }
  function update() {
    const show = coarse.matches && portrait.matches && !skipped;
    if (show && !el) build();
    if (el) el.classList.toggle('hidden', !show);
  }
  for (const m of [coarse, portrait]) m.addEventListener?.('change', update);
  window.addEventListener('resize', update);
  // 설정의 전체 화면 버튼으로 들어갔을 때도 가로로 고정해 본다.
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement && coarse.matches) screen.orientation?.lock?.('landscape').catch(() => {}); update(); });
  if (document.body) update(); else document.addEventListener('DOMContentLoaded', update);
  window.GardenOrient = { landscape, update };
})();
