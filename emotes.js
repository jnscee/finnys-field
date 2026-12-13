/* 대화 표정 스탠딩. 주연 6명만 표정 그림(assets/emote-<id>.webp, 768칸 4장: happy panic angry shock)이 있다.
 * 대사 앞에 [기쁨] [당황] [화남] [놀람] (또는 [happy] 등)을 붙이면 그 표정, 없으면 대사 모양으로 짐작한다.
 * 짐작은 조심스럽게: 확실한 기호가 없으면 기본 그림 그대로. */
(() => {
  const CAST = ['finnian', 'sebastian', 'ciel', 'meyrin', 'bard', 'tanaka'];
  const KINDS = ['happy', 'panic', 'angry', 'shock'];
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
    return { emo: e, text: t };
  }

  function apply(el, emo) {
    if (!el) return;
    for (const k of KINDS) el.classList.toggle('emo-' + k, k === emo);
  }

  // 처음 대화가 열리기 전에 미리 받아 두어 표정이 바뀔 때 깜빡이지 않게 한다.
  const cache = [];
  function preload() {
    if (cache.length || typeof Image === 'undefined') return;
    for (const id of CAST) { const img = new Image(); img.src = 'assets/emote-' + id + '.webp?v=1'; cache.push(img); }
  }
  if (typeof window !== 'undefined') {
    if (typeof setTimeout === 'function') setTimeout(preload, 4000);
    window.GardenEmote = { CAST, KINDS, pick, guess, apply, preload };
  }
  if (typeof module !== 'undefined') module.exports = { CAST, KINDS, pick, guess };
})();
