// 4단계 대본 검토 문서 만들기: node tools/npc-life-script.cjs → docs/NPC_LIFE_SCRIPT.md, docs/npc-life-script.html
// 대사는 npc-life-data.js 그대로 옮긴다(손으로 옮겨 적지 않음).
const fs = require('fs'), path = require('path');
global.window = global; global.FarmModel = { MAPS: {} };
require(path.join(__dirname, '..', 'npc-life-data.js'));
const D = window.NpcLifeData;
const NAMES = { sebastian: '세바스찬', ciel: '시엘', bard: '바르도', meyrin: '메이린', tanaka: '타나카', snake: '스네이크', lizzy: '엘리자베스', edward: '에드워드', frances: '프랜시스(후작부인)', soma: '소마', agni: '아그니', phipps: '핍스', grey: '그레이', nina: '니나', lau: '라우', finnian: '피니안' };
const PLACE = { kitchen: '주방', wash: '세탁실', silver: '은식기실', office: '정원 관리실', foyer: '후문 홀', service: '작업용품실 복도', packing: '식료품 포장실', study: '시엘의 서재', library: '서고', lounge2: '작은 응접실', cielRoom: '시엘의 침실', hall2way: '2층 복도', work: '사용인 작업실', linen: '린넨실', boot: '구두 손질방', tanakaRoom: '타나카의 방', attic: '3층 복도', staffHall: '사용인 휴게 홀', sewing: '재봉실', press: '다림질실', dining: '연회 식당', salon: '겨울 살롱(오락실)', music: '연주실', reception: '대응접실', gfoyer: '대현관 홀', gallery: '객실 회랑', teaGarden: '정원 찻자리', roseWalk: '장미 산책로', pond: '뒤뜰 연못', ranch: '목장', glasshouse: '온실 앞', shed: '헛간 옆', gate: '남쪽 문' };
const SEASON = ['봄', '여름', '가을', '겨울'], DOW = d => `${d}`;
const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const W = { rain: '비', sunny: '맑음', storm: '폭풍', snow: '눈' };
const NEED = { opened: '저택 개방 뒤', extension: '정원 확장 뒤', greenhouse: '온실 복구 뒤', ranch: '닭장 완성 뒤', snake: '스네이크 고용 뒤', ended: '본편 엔딩 뒤' };
function cond(c) {
  const out = [];
  out.push(`장소: ${String(c.at).startsWith('anchor:') ? NAMES[c.at.slice(7)] + '가 있는 곳' : PLACE[c.at] || c.at}`);
  if (c.from !== undefined) out.push(`시각: ${hm(c.from)}~${hm(c.to)} 사이 시작`);
  if (c.time !== undefined) out.push(`시각: ${hm(c.time)}`);
  if (c.dow) out.push(`요일: (날짜 % 7) = ${c.dow.join(', ')}`);
  if (c.seasonDay) out.push(`계절마다 ${c.seasonDay}일`);
  if (c.w) out.push(`날씨: ${W[c.w]}`);
  if (c.season) out.push(`계절: ${c.season.map(i => SEASON[i]).join('·')}`);
  if (c.guests) out.push(`손님: ${c.guests.map(g => NAMES[g]).join('·')} 방문 중`);
  if (c.rel) out.push(`친밀도: ${Object.entries(c.rel).map(([k, v]) => `${NAMES[k]} ${v} 이상`).join(', ')}`);
  if (c.need) out.push(NEED[c.need]);
  if (c.cool) out.push(`다시 나오기까지 ${c.cool}일`);
  if (c.act) out.push(`동작: ${Object.entries(c.act).map(([k, a]) => `${NAMES[k]} ${D.ACTS[a][1]}`).join(', ')}`);
  return out.join(' · ');
}
const md = [], html = [];
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const say = (lines) => lines.map(([w, t]) => ({ w: NAMES[w] || w, t }));
md.push('# 4단계 NPC 일상 이벤트 대본 (검토용)', '', `일상 이벤트 ${D.EVENTS.length}종 · 정기 모임 ${D.GATHER.length}종(에피소드 ${D.GATHER.reduce((n, g) => n + g[3].length, 0)}개). 이 문서는 \`npc-life-data.js\`에서 자동으로 만든 것으로, 게임 속 대사와 같다.`, '', '표기: [번호] 제목 — 조건. 이어서 대사. "끼어들기"는 피니가 참가자에게 말을 걸었을 때 나오는 장면과 선택지다.', '');
let no = 0;
const section = (title) => { md.push(`## ${title}`, ''); html.push(`<h2>${esc(title)}</h2>`); };
const scene = (title, c, lines, join) => {
  no++;
  md.push(`### [${no}] ${title}`, '', `> ${cond(c)}`, '');
  for (const l of say(lines)) md.push(`- **${l.w}**: ${l.t}`);
  html.push(`<article><h3><span>${no}</span>${esc(title)}</h3><p class="c">${esc(cond(c))}</p><ul>${say(lines).map(l => `<li><b>${esc(l.w)}</b>${esc(l.t)}</li>`).join('')}</ul>`);
  if (join) {
    md.push('', '  끼어들기:');
    for (const l of say(join.lines)) md.push(`  - **${l.w}**: ${l.t}`);
    html.push(`<div class="j"><i>끼어들기</i><ul>${say(join.lines).map(l => `<li><b>${esc(l.w)}</b>${esc(l.t)}</li>`).join('')}</ul>`);
    for (const [t, rel, reply] of join.choices) {
      const r = Object.keys(rel).length ? ` (친밀도: ${Object.entries(rel).map(([k, v]) => `${NAMES[k]} +${v}`).join(', ')})` : '';
      md.push(`  - 선택 「${t}」${r}`); for (const l of say(reply)) md.push(`    - **${l.w}**: ${l.t}`);
      html.push(`<div class="ch"><em>선택 「${esc(t)}」${esc(r)}</em><ul>${say(reply).map(l => `<li><b>${esc(l.w)}</b>${esc(l.t)}</li>`).join('')}</ul></div>`);
    }
    html.push('</div>');
  }
  md.push(''); html.push('</article>');
};
section('일상 이벤트 (4-1·4-2)');
for (const [, title, c, lines, join] of D.EVENTS) scene(title, c, lines, join);
section('정기 모임 (4-3)');
for (const [, name, c, eps] of D.GATHER) {
  md.push(`#### ${name}`, '', `> ${cond(c)} · 열릴 때마다 다음 에피소드`, ''); html.push(`<h3 class="g">${esc(name)}</h3><p class="c">${esc(cond(c))} · 열릴 때마다 다음 에피소드</p>`);
  for (const ep of eps) scene(`${name} · ${ep.title}${ep.season !== undefined ? ` (${SEASON[ep.season]})` : ''}`, c, ep.lines, ep.join);
}
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'NPC_LIFE_SCRIPT.md'), md.join('\n') + '\n');
const page = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>4단계 NPC 일상 이벤트 대본</title>
<meta name="claude:search" content="팬게임의 NPC 일상 이벤트와 정기 모임 대본을 장면별로 모아 둔 검토용 문서입니다. 장면마다 장소와 조건, 인물별 대사, 끼어들기 선택지가 순서대로 나옵니다. 게임 시나리오 대본집, 스크립트 검토본에 해당합니다.">
<style>:root{color-scheme:light dark;--bg:light-dark(#f4ead6,#1f1a14);--ink:light-dark(#3b2a1c,#efe4cf);--soft:light-dark(#8a6c48,#c9b08a);--paper:light-dark(#fff9ee,#2a231b);--line:light-dark(#ead8b0,#4a3d2c);--name:light-dark(#5b3f24,#e8c99a);--join:light-dark(#f1f6e6,#26301f)}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 'Pretendard','Noto Sans KR',system-ui,sans-serif}
main{max-width:860px;margin:0 auto;padding:28px 18px 80px}h1{font-size:24px;margin:0 0 6px}.lead{color:var(--soft);margin:0 0 20px}h2{margin:36px 0 12px;font-size:19px;border-bottom:2px solid var(--line);padding-bottom:6px}
h3{font-size:16px;margin:0 0 4px;display:flex;gap:8px;align-items:baseline}h3 span{font-size:12px;color:#fff;background:#8a5a30;border-radius:9px;padding:1px 8px}h3.g{margin:26px 0 2px;font-size:17px;color:var(--name)}
article{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:10px 0}.c{color:var(--soft);font-size:12.5px;margin:0 0 8px}
ul{list-style:none;margin:0;padding:0;display:grid;gap:3px}li b{display:inline-block;min-width:5.2em;color:var(--name);margin-right:6px}.j{margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--join)}.j i{font-style:normal;font-weight:700;color:#4f7a2e;font-size:12.5px}
.ch{margin-top:6px;padding-left:10px;border-left:3px solid #b5c99a}.ch em{font-style:normal;font-weight:700;font-size:13px}</style></head><body><main>
<h1>4단계 NPC 일상 이벤트 대본</h1><p class="lead">일상 이벤트 ${D.EVENTS.length}종 · 정기 모임 ${D.GATHER.length}종(에피소드 ${D.GATHER.reduce((n, g) => n + g[3].length, 0)}개) · 검토용 · npc-life-data.js에서 자동 생성</p>
${html.join('\n')}</main></body></html>`;
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'npc-life-script.html'), page);
console.log(`장면 ${no}개 → docs/NPC_LIFE_SCRIPT.md, docs/npc-life-script.html`);
