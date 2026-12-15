/* 작업대 창을 공방 게임의 작업대처럼: 왼쪽 분류 탭 + 만들 것 그림 칸, 오른쪽에 고른 것의 재료와 「만들기」.
   game.js·farm-machines.js·combat.js 등이 그리는 기존 작업대 내용을 그대로 읽어 다시 배치한다(「만들기」는 숨긴 원래 버튼을 대신 누르므로 동작은 그대로).
   다시 그려져도(만들기 뒤) 고르던 분류와 항목을 기억한다. */
(() => {
  'use strict';
  if (typeof document === 'undefined') return;
  let cat = '', pick = '';
  const keyOf = btn => btn ? Object.entries(btn.dataset).map(([k, v]) => k + '=' + v).join('&') : '';
  const text = el => (el?.textContent || '').trim();

  function collect(root) {
    const out = [];
    const add = (group, icon, name, desc, cost, btn, extra = '') => {
      if (!btn) return;
      out.push({ group, icon, name, desc, cost, btn, key: keyOf(btn), extra, can: !btn.disabled, locked: btn.disabled && /필요|🔒|잠김/.test(btn.textContent + desc) });
    };
    for (const row of root.querySelectorAll('.ch-build')) {
      const inMachines = !!row.closest('.mc-bench');
      const b = row.querySelector('b'), em = b?.querySelector('em');
      const name = text(b).replace(text(em), '').trim();
      const small = row.querySelector('small');
      const parts = (small?.innerHTML || '').split(' · ');
      const descParts = parts.filter(p => !/\d+\/\d+/.test(p)), costParts = parts.filter(p => /\d+\/\d+/.test(p));
      add(inMachines ? '가공 기계' : '보관함', row.querySelector('.ch-ico')?.innerHTML || '', name, descParts.join(' · '), costParts.join(''), row.querySelector('button'), em ? text(em) : '');
    }
    for (const art of root.querySelectorAll('.weapon-bench article')) {
      const trap = !!art.closest('.trap-bench'), h = art.querySelector('h4'), em = h?.querySelector('em');
      const icon = art.querySelector('.item-art')?.outerHTML || '';
      add(trap ? '덫' : art.closest('.gear-bench') ? '장비' : '무기', icon, text(h).replace(text(em), '').trim(), art.querySelector('p')?.innerHTML || '', (art.querySelector('small')?.innerHTML || '').split(' · ').map(x => `<span>${x}</span>`).join(''), art.querySelector('button'), em ? text(em) : '');
    }
    for (const card of root.querySelectorAll('.list-card')) {
      const btn = card.querySelector('[data-upgrade]'); if (!btn) continue;
      const cost = card.querySelector('.recipe-cost');
      add('도구 개량', btn.dataset.iconHtml || cost?.querySelector('.item-art')?.outerHTML || '', text(card.querySelector('h3')), card.querySelector('p')?.innerHTML || '', (cost?.innerHTML || '').split(' · ').map(x => `<span>${x}</span>`).join(''), btn, text(card.querySelector('.tag')));
    }
    return out;
  }

  function build() {
    const modal = document.getElementById('modal'), box = document.getElementById('modalContent');
    if (!modal || modal.dataset.view !== 'workbench' || !box || box.querySelector('.craft')) return;
    const list = collect(box); if (!list.length) return;
    const groups = [...new Set(list.map(r => r.group))];
    if (!groups.includes(cat)) cat = groups[0];
    const shown = list.filter(r => r.group === cat);
    let sel = shown.find(r => r.key === pick) || shown.find(r => r.can) || shown[0];
    const wrap = document.createElement('div'); wrap.className = 'craft';
    wrap.innerHTML = `<nav class="craft-tabs">${groups.map(g => { const n = list.filter(r => r.group === g && r.can).length; return `<button type="button" data-craft-cat="${g}" class="${g === cat ? 'on' : ''}">${g}${n ? `<i>${n}</i>` : ''}</button>`; }).join('')}</nav>
      <div class="craft-body"><div class="craft-grid">${shown.map((r, i) => `<button type="button" class="craft-tile ${r.can ? 'can' : ''} ${r.locked ? 'locked' : ''} ${r === sel ? 'on' : ''}" data-craft-i="${i}" title="${r.name}"><span class="ct-ico">${r.icon}</span><span class="ct-name">${r.name}</span></button>`).join('')}</div>
      <section class="craft-detail"></section></div>`;
    const detail = wrap.querySelector('.craft-detail');
    const show = r => {
      sel = r; pick = r.key;
      wrap.querySelectorAll('.craft-tile').forEach((t, i) => t.classList.toggle('on', shown[i] === r));
      detail.innerHTML = `<div class="cd-head"><span class="cd-ico">${r.icon}</span><div><h3>${r.name}</h3>${r.extra ? `<em>${r.extra}</em>` : ''}</div></div>
        ${r.desc ? `<p class="cd-desc">${r.desc}</p>` : ''}<h4>재료</h4><div class="cd-cost">${r.cost || '<span>재료 없음</span>'}</div><div class="cd-act"></div>`;
      // 재료 칸 색: 채웠으면 초록, 모자라면 빨강. '가진 수/필요한 수'와 가격(예산과 비교)을 읽어 정한다.
      const gold = Number(window.GardenScene?.state?.()?.gold) || 0;
      for (const chip of detail.querySelectorAll('.cd-cost > span')) {
        const t = chip.textContent.replace(/,/g, ''), m = t.match(/(\d+)\s*\/\s*(\d+)/);
        let ok = null;
        if (m) ok = +m[1] >= +m[2];
        else if (chip.querySelector('.farthing-price')) { const n = t.match(/\d+/); if (n) ok = gold >= +n[0]; }
        chip.classList.remove('ok', 'missing'); chip.querySelectorAll('.missing').forEach(x => x.classList.remove('missing'));
        if (ok !== null) chip.classList.add(ok ? 'ok' : 'missing');
      }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'primary cd-btn'; b.textContent = text(r.btn); b.disabled = r.btn.disabled;
      b.onclick = () => r.btn.click();   // 원래 버튼(숨긴 원본 안)을 누른다 → 기존 처리 그대로
      detail.querySelector('.cd-act').append(b);
    };
    wrap.addEventListener('click', e => {
      const t = e.target.closest('[data-craft-cat]'); if (t) { cat = t.dataset.craftCat; pick = ''; wrap.remove(); build(); return; }
      const tile = e.target.closest('[data-craft-i]'); if (tile) show(shown[+tile.dataset.craftI]);
    });
    // 원래 내용은 숨겨 두고(버튼만 옮겨 씀) 새 배치를 맨 앞에.
    for (const el of [...box.children]) if (!el.classList.contains('craft')) el.classList.add('craft-src');
    box.prepend(wrap);
    if (sel) show(sel);
  }
  const start = () => {
    const box = document.getElementById('modalContent'); if (!box) return;
    new MutationObserver(() => { try { build(); } catch (e) { console.warn('workbench-ui', e); } }).observe(box, { childList: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.WorkbenchUI = { build };
})();
