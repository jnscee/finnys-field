/* 대화 표정 스탠딩. assets/emote-<id>.webp 한 줄에 기쁨·당황·화남·놀람 순서. 주연은 768px, 추가 인물은 1024px.
 * 대사 앞에 [기쁨] [당황] [화남] [놀람] (또는 [happy] 등)을 붙이면 그 표정, 없으면 대사 모양으로 짐작한다.
 * 짐작은 조심스럽게: 확실한 기호가 없으면 기본 그림 그대로. */
(() => {
  const LEADS = ['finnian', 'sebastian', 'ciel', 'meyrin', 'bard', 'tanaka'];
  const EXTRA = ['lizzy', 'soma', 'grey', 'snake'];
  const CAST = [...LEADS, ...EXTRA];
  const KINDS = ['happy', 'panic', 'angry', 'shock'];
  const NO_ANGRY = ['finnian', 'sebastian', 'ciel', 'bard', 'tanaka', 'soma', 'grey', 'snake'];
  const TAG = { 기쁨: 'happy', 웃음: 'happy', 당황: 'panic', 질림: 'panic', 화남: 'angry', 짜증: 'angry', 놀람: 'shock', 기본: '' };
  for (const k of KINDS) TAG[k] = k;
  TAG.base = '';
  const TAG_RE = /^\s*\[([^\]\s]{1,6})\]\s*/;

  function guess(id, text) {
    const t = String(text || '');
    if (/^\s*\((와장창|펑|쾅|쨍그랑|우당탕|콰당|털썩)/.test(t)) return 'panic';
    if (/[?？][!！]|[!！][?？]/.test(t)) return 'shock';
    if (/(^|[\s.,!?~…'"(])(호호|하하|헤헤|히히|후후)|만세|야호|와아|♪/.test(t)) return 'happy';   // '출하하거나' 같은 낱말 속 '하하'는 웃음이 아니다
    // 말더듬기: "어, 어떡해", "죄, 죄송합니다요"
    if (/^\s*([가-힣])[,…]\s*\1/.test(t) || /으아|으악|히익|흐엑|엉엉|흑흑|ㅠ/.test(t)) return 'panic';
    if (/(이 녀석|시끄러|그만해|그만둬|젠장|빌어먹을|닥쳐)/.test(t)) return 'angry';
    if (/[!！]{2,}/.test(t)) return id === 'finnian' ? 'happy' : 'shock';
    if (/^\s*……/.test(t) && (id === 'sebastian' || id === 'ciel')) return 'panic';
    return '';
  }

  // 대사에서 표정과, 표정 표시를 뺀 글을 돌려준다. raw.emo 가 있으면 그것을 쓴다.
  function pick(id, text, emo) {
    let t = String(text || ''), e = emo;
    const m = t.match(TAG_RE);
    if (m && Object.hasOwn(TAG, m[1])) { t = t.slice(m[0].length); if (e == null) e = TAG[m[1]]; }
    if (e == null) e = guess(id, t);
    if (!CAST.includes(id) || !KINDS.includes(e)) e = '';
    if (e === 'angry' && NO_ANGRY.includes(id)) e = '';   // 남자 캐릭터의 화난 그림은 너무 과해서 쓰지 않는다(기본 그림)
    return { emo: e, text: t };
  }

  // 큰 손님 시트는 첫 등장 때 요청한다. 로딩 중에는 기본 초상을 유지하고
  // 그 사이 화자나 표정이 바뀐 경우 이전 요청이 새 대사를 덮지 않게 한다.
  const cache = new Map();
  const pending = new WeakMap();
  function load(id) {
    if (!cache.has(id)) {
      const img = new Image();
      img.src = 'assets/emote-' + id + '.webp?v=' + (id === 'meyrin' ? 3 : 1);
      cache.set(id, img);
    }
    return cache.get(id);
  }
  function preload() {
    if (typeof Image !== 'undefined') LEADS.forEach(load);
  }
  function apply(el, emo) {
    if (!el) return;
    const prev = pending.get(el);
    if (prev) {
      prev.img.removeEventListener('load', prev.show);
      pending.delete(el);
    }
    const id = CAST.find(k => el.classList.contains(k));
    const skin = () => id==='ciel' && document.body?.dataset?.cielOutfit || '';
    const outfit = skin();
    const img = id && emo && typeof Image !== 'undefined' && load(outfit ? id+'-'+outfit : id);
    const ready = !img || img.naturalWidth > 0;
    for (const k of KINDS) el.classList.toggle('emo-' + k, ready && k === emo);
    if (!ready && emo && !img.complete) {
      const show = () => {
        pending.delete(el);
        if (el.classList.contains(id) && skin()===outfit) el.classList.add('emo-' + emo);
      };
      pending.set(el, { img, show });
      img.addEventListener('load', show, { once: true });
    }
  }
  if (typeof window !== 'undefined') {
    window.GardenEmote = { CAST, KINDS, pick, guess, apply, preload };
  }
  if (typeof module !== 'undefined') module.exports = { CAST, KINDS, pick, guess };
})();
