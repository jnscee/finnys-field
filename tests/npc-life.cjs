// 4단계 NPC 일상 이벤트: 대본 수(40종 이상)·말투 규칙, 하루 계획(조건·겹침·반복 방지), 이동·마주 보기, 손님 걸어오기, 대사 진행, 끼어들기, 정기 모임 연속 에피소드.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const store = {};
global.window = global;
global.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.document = { getElementById: () => null, querySelector: () => null, createElement: () => ({ classList: { toggle() {} }, append() {}, addEventListener() {} }), addEventListener() {} };
global.addEventListener = () => {}; global.Image = class {}; global.setInterval = () => 0;   // 화면용 타이머가 시험을 붙잡지 않게
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)\?/g)) { const f = m[1]; if (/^(game|windows|ms-icons|orient|renderer|edge|estate-map|field-pointer|manor|greenhouse)/.test(f)) continue; try { require(path.join(root, f)); } catch (e) {} }
let S; window.GardenScene = { state: () => S, npcs: () => [], toast() {}, reset() {} };
const F = window.FarmModel, G = window.GardenContent, D = window.NpcLifeData, N = window.GardenNpcLife, T = F.TILE;

// --- 대본: 40종 이상, 모두 서로 다른 id, 대사는 두 사람 이상, 장소가 실제로 있음 ---
assert(D.EVENTS.length >= 40, '일상 이벤트 ' + D.EVENTS.length);
assert.equal(new Set(D.EVENTS.map(e => e[0])).size, D.EVENTS.length);
const GATHER_KIND = D.GATHER.map(g => g[1]);
for (const k of ['사용인들의 저녁 식사', '오후 티타임', '주방 시식회', '정원 관리 회의', '주말 방문객 모임', '당구실 모임', '비 오는 날의 실내 모임', '계절별 특별 모임']) assert(GATHER_KIND.includes(k), k);
const all = [...D.EVENTS.map(e => [e[0], e[2], e[3], e[4]]), ...D.GATHER.flatMap(g => g[3].map((ep, i) => [g[0] + i, g[2], ep.lines, ep.join]))];
for (const [id, c, lines, join] of all) {
  assert(c.who.length >= 2, id + ' 두 사람 이상');
  assert(new Set(lines.map(l => l[0])).size >= 2, id + ' 서로 주고받는 대화');
  for (const [who] of lines) assert(c.who.includes(who), `${id}: ${who}는 참가자가 아님`);
  if (!String(c.at).startsWith('anchor:')) { const loc = D.LOC[c.at]; assert(loc, id + ' 장소'); if (loc.length === 2) assert(F.MAPS[loc[0]].rooms.some(r => r.id === loc[1]), id + ' 방'); }
  for (const [, t] of [...lines, ...(join?.lines || []), ...(join?.choices || []).flatMap(c2 => c2[2])]) assert(t && t.length < 120, id);
}
const said = who => all.flatMap(([, , l, j]) => [...l, ...(j?.lines || []), ...(j?.choices || []).flatMap(c => c[2])]).filter(l => l[0] === who).map(l => l[1]);
assert(said('meyrin').every(t => /요/.test(t)), '메이린은 ~요');
assert(said('ciel').every(t => /고모님/.test(t) || !/습니다|세요/.test(t)), '시엘의 평소 반말과 고모님께 드리는 존댓말');

const voiceTest = require('node:test');
const {table,cast,guestAddress,check}=require('./voice-rules.cjs');
const {names,collect,readSource}=require('./voice-source.cjs');
function verifyVoice(id,text){
  assert.deepEqual(check(id,text),[],id+' · '+text);
}
voiceTest('확정 호칭표 6행, 30개 관계와 잘못된 접미사·조사',()=>{
  const expected=['세바스찬','타나카','바르도','메이린','피니안','스네이크'];
  assert.deepEqual(cast,expected);
  const endings=['-씨____','군-군양군군','_씨-___','씨씨씨-_씨','씨씨씨씨-씨','_씨___-'];
  assert.equal(Object.keys(table).length,6);
  let n=0;
  for (const [i,from] of expected.entries()) for (const [j,to] of expected.entries()) {
    const id=names[from], target=names[to], base=to==='피니안'?'피니':to;
    const wrap=v=>(id==='tanaka'?'호호호. ':'')+v+(id==='snake'?', 라고 단이 말했어.':'!');
    if (i===j) { assert.equal(table[id][target],'—'); continue; }
    const suffix=endings[i][j], good=base+(suffix==='_'?'':' '+suffix);
    assert.equal(table[id][target],good);
    for(const extra of ['', ' 씨', ' 군', ' 양', ' 님','씨',' 군 군']) {
      assert.equal(check(id,wrap(base+extra)).length===0,base+extra===good,from+' → '+base+extra);
    }
    verifyVoice(id,wrap(good+(['군','양'].includes(suffix)?'이 왔어요':'도 여기')));
    n++;
  }
  assert.equal(n,30);
  for (const [id,line] of [['tanaka','호호호. 피니 군는요?'],['meyrin','피니 씨!'],['sebastian','피니안!'],['finnian','시엘!'],['bard','타나카 씨은?']]) assert(check(id,line).length,line);
});
voiceTest('손님 9명의 직접 호칭과 직업·나이 언급을 구분한다',()=>{
  assert.deepEqual(guestAddress,{
    lizzy:'피니',frances:'정원사',edward:'정원사',lau:'정원사 군',grey:'정원사 군',
    phipps:'소년',nina:'정원사 소년',soma:'피니',agni:'피니안 님'
  });
  for(const [id,call] of Object.entries(guestAddress)){
    verifyVoice(id,call+'!');
    assert(check(id,'피니 씨!').length,id);
  }
  verifyVoice('nina','성장기 소년의 치수는 매달 달라지거든!');
  verifyVoice('grey','정원사 그만두면 폐하 호위로 와도 되겠는데?');
  verifyVoice('phipps','폐하께서 “정원사, 수고했구나.” 하셨다.');
  assert(check('edward','정원사 군, 리지 못 봤어?').length);
  assert(check('nina','정원사 군, 새 옷이야!').length);
  const tagged=[];
  readSource('chatter', "L.edward = { r:['피니 씨, 잘 있었나?'] };", r=>tagged.push(r));
  readSource('depth', "const letters=[{from:'니나 홉킨스',body:'정원사 군, 새 옷이야!'}];",r=>{if(r.id)tagged.push(r);});
  assert.deepEqual(tagged.map(r=>r.id),['edward','nina']);
  assert(tagged.every(r=>check(r.id,r.t).length));
});
voiceTest('인용·표정·화자 전환·수첩 및 편지의 화자',()=>{
  verifyVoice('meyrin','[기쁨] 타나카 씨가 “피니 군, 차 드시지요.” 하셨습니다요!');
  verifyVoice('finnian','“바르도 출입 금지”라고 쓰여 있어요.');
  verifyVoice('meyrin','“피니 군”이라고 타나카 씨가 부르셨습니다요.');
  assert(check('meyrin','“피니 씨”라고 타나카 씨가 부르셨습니다요.').length);
  assert(check('meyrin','타나카 씨가 피니 군에게 전하라고 하셨습니다요.').length);
  verifyVoice('meyrin','타나카 씨가 피니에게 전하라고 하셨습니다요.');
  verifyVoice('tanaka','호호호. 「피니 씨」라고 쓴 팻말은 틀렸습니다.');
  verifyVoice('sebastian','피니, 씨앗은 챙기셨나요?');
  assert(check('meyrin','타나카 씨가 “피니 씨!” 하셨습니다요.').length);
  assert(check('meyrin','“피니 군”이라는 말은 피니 씨도 들었습니까요?').length);
  assert(check('snake','고마워, 라고 본인이 말했어.').length);
  assert(check('bard','"그랬다"는 알겠는데, 누가 그랬냐?').length);
  const rows=[];
  const read=(f,src)=>readSource(f,src,r=>{if(r.id)rows.push(r);});
  read('tale',`const SCENES=[{memory:'스네이크는 갔다.',lines:[ta('호호호. 바르도 씨!'),me('피니 씨!'),f('메이린 씨!')]}]`);
  read('depth',`const LETTERS=[{from:'타나카',body:'호호호. 세바스찬 씨!'}]`);
  read('content',`const FESTIVALS=[{host:'meyrin',lines:['피니안|바르도 씨!','피니 씨!']}]`);
  read('tutorial',`const lessons={ranch:()=>['피니, '+control('피니 씨','잘 가')+', 라고 단이 말했어.']}`);
  read('growth',`const EV={meyrin:[[20,'제목','메이린 씨가 왔다.',[P+'스네이크 씨!','피니 씨!']]]}`);
  assert.deepEqual(rows.map(r=>r.id),['journal','tanaka','meyrin','finnian','tanaka','finnian','meyrin','snake','snake','journal','finnian','meyrin']);
  assert.deepEqual(rows.map(r=>!!check(r.id,r.t).length),[true,true,true,false,true,false,true,true,false,false,false,true]);
});
voiceTest('전체 대본 · 선택지 · 일화 · 계절 축제 · 편지 · 수업 · 수첩',()=>{
  const rows=collect(root).filter(r=>r.id);
  for (const file of ['chatter','tale','tutorial','fest-lines','festivals','growth','guest-bonds','story','content','life','ask-more','together','npc-life-data','depth','household','model','game','guests','intros','talk-plus']) {
    assert(rows.some(r=>r.file===file),file+' 대사 누락');
  }
  assert(rows.filter(r=>r.id==='journal').length>=130);
  assert(rows.filter(r=>r.p.at(-1)==='body').length>=13);
  const problems=[];
  for (const r of rows) {
    const errors=check(r.id,r.t);
    if (errors.length) problems.push(r.file+'.js:'+r.line+' '+r.id+' · '+errors.join(', ')+' · '+r.t);
  }
  console.log('대사/기록 검사',rows.length,'수첩',rows.filter(r=>r.id==='journal').length,'편지',rows.filter(r=>r.p.at(-1)==='body').length);
  assert.equal(problems.length,0,problems.join('\n'));
});
voiceTest('피니가 수첩에 적는 조리법 선생님 호칭', () => {
  const s=F.newGame(), c=G.ensure(s);
  for (const k of Object.keys(F.ITEMS)) c.collection[k]=1;
  for (const id of ['sebastian','tanaka','meyrin','bard']) {
    s.relationships[id]=100;
    const lesson=G.npcScenes(s,id).find(e=>e.title==='새 조리법 배우기');
    assert(lesson,id);
    const x=lesson.start();
    assert(x.ok);
    for (const line of x.lines) verifyVoice(id,line);
    assert.equal(s.journal[0].title,table.finnian[id]+'에게 배운 조리법');
  }
});
voiceTest('일상, 축제, 계절, 비 오는 날, 시간대별 말투', () => {
  const visit = (id, value) => {
    if (typeof value==='string') verifyVoice(id,value);
    else if(value && typeof value==='object') for (const item of Object.values(value)) visit(id,item);
  };
  for(const collection of [G.CHATTER,G.CHATTER_TIME,G.CHATTER_RAIN,...Object.values(G.FEST_LINES)]) {
    for(const [id,lines] of Object.entries(collection)) visit(id,lines);
  }
  for (const [, , lines, join] of all) {
    for(const [id,t] of [...lines,...(join?.lines||[]),...(join?.choices||[]).flatMap(c=>c[2])]) verifyVoice(id,t);
  }
  for (const [id,g] of Object.entries(G.GUESTS)) visit(id,[g.hello,g.chat,g.thanks,...g.requests.flatMap(q=>[q.ask,q.done])]);
});

voiceTest('그레이와 핍스의 첫 용건 및 백작에게 쓰는 말투', () => {
  const s=F.newGame(); s.day=18;
  for(const id of ['grey','phipps']){
    const first=G.guest(s,id).hello;
    assert.match(first,/여왕 폐하의 서신/);
    assert.match(first,id==='grey'?/^정원사 군.+왔어\.$/:/^소년.+왔다\.$/);
    assert.equal(G.guest(s,id).hello,first);
  }
  const grey=D.EVENTS.find(e=>e[0]==='ciel_grey_bored')[3];
  const phipps=D.EVENTS.find(e=>e[0]==='ciel_phipps_report')[3];
  for(const [id,t] of grey) if(id==='grey') assert.doesNotMatch(t,/(?:요|습니다|습니까|입니다)[.!?~]/);
  for(const [id,t] of phipps) if(id==='phipps') assert.match(t,/(?:요|습니다|입니다)[.!?]$/);
});

voiceTest('같은 날 같은 시간대의 인사, 화제별 답변과 친밀도는 다시 말해도 고정', () => {
  const s=F.newGame(); s.day=21; s.minutes=840; s.quests.prepare=true;
  for (const id of Object.keys(G.CHATTER)){
    const first=G.chatterLine(s,id);
    assert.ok(first,id);
    assert.equal(G.chatterLine(s,id),first,id);
  }
  for(const id of ['grey','phipps','lizzy']){
    const option=()=>G.guest(s,id).choices.find(c=>c.text==='이야기 나누기');
    const original=option();
    assert.ok(original.start().lines.length);
    const points=s.content.guests[id].rel;
    assert.ok(!option());
    assert.ok(!original.start().ok);
    assert.equal(s.content.guests[id].rel,points);
  }
  const ask = (state,key) => G.npcScenes(state,'tanaka').find(c=>c.title==='물어보기').start().choices.find(c=>c.title===key).start().lines;
  for(const key of ['오늘은 어때요?','이런저런 이야기']){
    const first=ask(s,key),points=s.relationships.tanaka;
    assert.deepEqual(ask(s,key),first);
    assert.deepEqual(ask(JSON.parse(JSON.stringify(s)),key),first);
    assert.equal(s.relationships.tanaka,points);
  }
});

// --- 하루 계획 ---
S = F.newGame(); F.normalize(S); G.ensure(S); S.quests.firstHarvest = true; S.quests.prepare = true; S.weather = 'sunny';
const seen = new Set();
for (let d = 10; d < 70; d++) {
  S.day = d; S.content.sky = d % 9 === 0 ? 'storm' : ''; S.weather = d % 5 === 0 ? 'rain' : 'sunny';
  const list = N.plan(S);
  assert(list.length >= 3, d + '일 계획 ' + list.length);
  for (const e of list) {
    seen.add(e.k + ':' + e.id);
    assert.equal(e.start % 30, 0, '30분 단위로 시작');
    // 같은 사람이 동시에 두 이벤트에 나오지 않는다
    for (const f of list) if (f !== e && f.start < e.start + e.len && e.start < f.start + f.len) assert(!N.EV[e.id]?.[2]?.who?.some?.(p => (f.k === 'g' ? N.GA[f.id][2] : N.EV[f.id][2]).who.includes(p)) || e.k === 'g', '사람 겹침 없음');
    const c = e.k === 'g' ? N.GA[e.id][2] : N.EV[e.id][2];
    if (c.w === 'rain') assert.equal(S.weather, 'rain');
    if (c.dow) assert(c.dow.includes(d % 7));
    if (c.season) assert(c.season.includes(F.getSeason(S).index));
  }
}
assert(seen.size >= 30, '여러 날 동안 다양한 이벤트 ' + seen.size);
// 반복 방지: 같은 일상 이벤트는 최소 3일(대부분 cool 일수) 안에 다시 나오지 않는다
{
  const last = {};
  S.content.npcLife = {};
  for (let d = 100; d < 160; d++) { S.day = d; for (const e of N.plan(S)) if (e.k === 'e') { if (last[e.id]) assert(d - last[e.id] >= 3, e.id + ' 반복'); last[e.id] = d; } }
}
// 정기 모임 연속 에피소드: 열릴 때마다 다음 화
{
  S.content.npcLife = {}; const eps = [];
  for (let d = 200; d < 260; d++) { S.day = d; S.weather = 'sunny'; S.content.sky = ''; for (const e of N.plan(S)) if (e.k === 'g' && e.id === 'servants_dinner') eps.push(e.ep); }
  assert(eps.length >= 6); assert.deepEqual(eps.slice(0, 5), [0, 1, 2, 3, 4], '1화부터 차례로');
}
// 조건: 손님이 와야 하는 이벤트는 손님이 오는 날에만
{
  S.content.npcLife = {};
  for (let d = 300; d < 360; d++) { S.day = d; for (const e of N.plan(S)) { const c = e.k === 'g' ? N.GA[e.id][2] : N.EV[e.id][2]; for (const g of c.who.filter(x => !['sebastian', 'ciel', 'bard', 'meyrin', 'tanaka', 'snake'].includes(x))) assert(G.guestBasePose(S, g, e.start + 1), `${e.id}: ${g}가 와 있어야`); } }
}

// --- 이동: 일과를 덮어써 이벤트 자리로, 서로 마주 보기, 끝나면 원래 일과 ---
S.content.npcLife = {}; S.day = 400; S.weather = 'sunny'; S.content.sky = '';
const ev = { k: 'e', id: 'kitchen_smoke', start: 600, len: 30 };
S.content.npcLife.plan = { day: S.day, list: [ev] };
S.minutes = 610; G.schedule(S);
const find = id => { for (const [m, map] of Object.entries(F.MAPS)) { const o = map.objects.find(q => q.id === id && q.kind === 'npc'); if (o) return [m, o]; } };
const [mb, ob] = find('bard'), [mm, om] = find('meyrin');
assert.equal(mb, 'hall'); assert.equal(mm, 'hall');
assert(F.canStand('hall', ob.x * T, ob.y * T, 8) && F.canStand('hall', om.x * T, om.y * T, 8), '설 수 있는 자리');
assert(Math.hypot(ob.x - om.x, ob.y - om.y) < 3, '가까이 모인다');
const facing = (a, b) => (a.faceTo === 'right' && b.x > a.x) || (a.faceTo === 'left' && b.x < a.x) || (a.faceTo === 'down' && b.y > a.y) || (a.faceTo === 'up' && b.y < a.y);
assert(facing(ob, om) && facing(om, ob), '서로 마주 본다');
S.minutes = 640; G.schedule(S);
assert(!find('bard')[1].faceTo, '끝나면 원래 일과');
// 대사 진행: 시작 3분 뒤부터, 끝나기 전에 모두
assert.equal(N.lineIndex(ev, 601), -1); assert.equal(N.lineIndex(ev, 603), 0); assert(N.lineIndex(ev, 628) >= N.linesOf(ev).length - 1);

// --- 손님: 같은 맵 안에서 걸어왔다 돌아간다(순간이동 없음) ---
{
  // 손님이 그 시각에 이벤트가 열리는 맵에 머무는 날을 찾는다(걷는 속도에 따라 방에 닿는 시각이 달라진다).
  const e0 = { k: 'e', id: 'lizzy_tea', start: 660, len: 30 };
  const fits = (d, t) => { const Z = { ...S, day: d, weather: 'sunny' }; Z.content.npcLife.plan = { day: d, list: [{ ...e0, start: t }] }; const pm = N.place(Z, { ...e0, start: t })?.map; return pm && [t, t + 1, t + 30].every(m => G.guestBasePose(Z, 'lizzy', m)?.[0] === pm); };
  let d = 400, t0 = 0; search: for (; d < 520; d++) for (const t of [660, 690, 720, 750, 780, 840]) if (fits(d, t)) { t0 = t; break search; }
  assert(t0, '손님이 이벤트 맵에 머무는 시각이 있다');
  S.day = d; S.weather = 'sunny';
  const base = G.guestBasePose(S, 'lizzy', t0 + 1);
  if (base) {
    const e2 = { ...e0, start: t0 };
    S.content.npcLife.plan = { day: S.day, list: [e2] };
    const p = N.place(S, e2), slot = p.who.lizzy;
    const at = m => N.guestPose(S, 'lizzy', m, G.guestBasePose(S, 'lizzy', m), x => G.guestBasePose(S, 'lizzy', x));
    const a = at(t0), b = at(t0 + 1.5), c = at(t0 + 10);
    assert(a && b && c);
    assert(Math.hypot(c[1] - slot.x, c[2] - slot.y) < .01, '이벤트 자리에 선다');
    assert(Math.hypot(b[1] - a[1], b[2] - a[2]) < Math.hypot(c[1] - a[1], c[2] - a[2]) + .01, '걸어서 온다');
    assert(c[0] === base[0], '맵을 건너뛰지 않는다');
  }
}

// --- 끼어들기 ---
{
  S.day = 401; S.minutes = 610; S.relationships.bard = 10; S.relationships.meyrin = 10;
  S.content.npcLife.plan = { day: S.day, list: [{ k: 'e', id: 'kitchen_smoke', start: 600, len: 30 }] };
  const sc = G.npcScenes(S, 'bard').find(x => /끼어들기/.test(x.title)); assert(sc, '끼어들기 선택지');
  const r = sc.start(); assert(r.ok && r.lines.length && r.choices.length === 2);
  const r2 = r.choices[0].start(); assert(r2.ok); assert(S.relationships.bard > 10 && S.relationships.meyrin > 10, '친밀도가 오른다(하루 상한 규칙 적용)');
  assert(!G.npcScenes(S, 'bard').some(x => /끼어들기/.test(x.title)), '한 번만');
  assert(!G.npcScenes(S, 'tanaka').some(x => /끼어들기/.test(x.title)), '참가자에게만');
}
// 저장
{ const raw = JSON.parse(JSON.stringify(S)); assert.deepEqual(raw.content.npcLife.plan, S.content.npcLife.plan); }
console.log(`npc-life: ok · 일상 이벤트 ${D.EVENTS.length}종, 정기 모임 ${D.GATHER.length}종 · 에피소드 ${D.GATHER.reduce((n, g) => n + g[3].length, 0)}개`);
// 앉는 동작은 근처 의자에 앉힌다(없으면 서 있는 그림)
{
  const p = N.place(S, { k: 'e', id: 'morning_brief', start: 390, len: 60 });
  if (p.who.ciel.seat) assert(!F.canStand(p.map, p.who.ciel.x * F.TILE, (p.who.ciel.y - .45) * F.TILE, 0), '의자 바로 앞 자리');
  console.log('npc-life 앉기: ' + (p.who.ciel.seat ? '의자' : '자리 없음'));
}

voiceTest('같은 시각의 다른 저장 슬롯으로 전환하면 의상, 자리와 동작을 다시 고른다', () => {
  const original = S;
  try {
    for (const [slot, clothes, event] of [[1, 'winter_cape', 'morning_brief'], [2, 'summer_sailor', 'steward_ledger']]) {
      const state = F.newGame();
      state.day = 16;
      state.minutes = 610;
      state.quests.prepare = true;
      const c = G.ensure(state);
      c.cielOutfit = clothes;
      c.outfits[clothes] = 'given';
      N.st(state).plan = {day:state.day, list:[{k:'e',id:event,start:600,len:30}]};
      assert(F.saveSlot(state,slot).ok);
    }
    for (const slot of [1, 2, 1]) {
      S = F.loadSlot(slot);
      G.applyOutfit(S);
      G.schedule(S);   // 일과가 사람을 이벤트 자리에 옮겨 놓은 뒤에만 그 자리의 동작을 쓴다
      const action = N.actNow('ciel');
      assert.equal(action, slot === 1 ? 'sit' : 'read', '슬롯 ' + slot);
      assert.equal(G.outfitSheet('ciel',action), slot === 1 ? 'life-ciel-winter-cape-sit' : 'life-ciel-summer-sailor-read');
      assert.equal(N.liftNow('ciel') > 0, slot === 1);
    }
    N.st(S).plan = {day:S.day,list:[]};
    assert.notEqual(N.actNow('ciel'),'sit');   // 이벤트가 없으면 평소 일과의 동작을 쓴다(앉기는 이벤트 자리에서만)
    assert.equal(N.liftNow('ciel'),0);
  } finally {
    S = original;
    if (S) G.applyOutfit(S);
  }
});

voiceTest('직접 말을 걸기 전의 전령 이벤트에서만 첫 서신을 전한다', () => {
  const saved = S, ui = window.GardenUI;
  try {
    for (const [id, event] of [['grey', 'ciel_grey_bored'], ['phipps', 'ciel_phipps_report']]) {
      S = F.newGame();
      S.quests.firstHarvest = true; S.quests.prepare = true; G.ensure(S).saga.stage = G.SAGA.length;
      S.weather = 'sunny';
      S.minutes = 874;
      S.day = Array.from({length: 28}, (_,i)=>400+i).find(d=>G.guestBasePose({...S,day:d},id,870));
      assert.ok(S.day);
      const lines = [];
      window.GardenUI = { say: (_, rows) => lines.push(rows) };
      for (const start of [870, 900]) {
        const e = {k: 'e', id: event, start, len: 30};
        S.minutes = start+4;
        const life = N.st(S);
        life.plan = {day:S.day, list:[e]};
        life.heard = {};
        S.mapId = N.place(S,e).map;
        assert.ok(N.talk(id));
      }
      assert.equal(lines[0][0].speaker,id);
      assert.match(lines[0][0].text, /여왕 폐하의 서신/);
      assert.deepEqual(lines[0].slice(1),lines[1]);
      assert.doesNotMatch(G.guest(S,id).hello,/여왕 폐하의 서신/);
    }
  } finally {
    S = saved; window.GardenUI = ui;
  }
});

voiceTest('비와 폭풍에는 전 시간대에 우천 인사만 선택하고 다시 걸면 유지', () => {
  for (const [weather, sky] of [['rain','rain'],['rain','storm'],['sunny','storm']]) {
    const s=F.newGame(); s.day=3; G.ensure(s).sky=sky; s.weather=weather;
    for (const [id,d] of Object.entries(G.CHATTER)) {
      for (const [slot,t] of Object.entries({m:540,a:840,e:1140,n:1320})) {
        s.minutes=t;
        const timed=G.CHATTER_RAIN[id][slot];
        assert.ok(timed.length,id+' '+slot);
        for(let i=0;i<8;i++){
          if(s.content.chatter?.slot) delete s.content.chatter.slot[id];
          const line=G.chatterLine(s,id);
          assert.ok([...d.r,...timed].includes(line),id+' '+slot+' '+line);
          assert.equal(G.chatterLine(s,id),line);
        }
      }
    }
  }
});

voiceTest('비 오는 날 예전 세이브의 맑은 날 인사만 다시 뽑고 저장 후에도 유지', () => {
  const s=F.newGame(); s.day=3; s.minutes=540; s.weather='rain'; s.quests.prepare=true;
  const c=G.ensure(s); c.sky='rain';
  const i=G.CHATTER.sebastian.t[0].findIndex(t=>t.includes('오늘 날씨가 좋아서'));
  assert.ok(i>=0);
  c.chatter={slot:{sebastian:{day:3,slot:'m',rain:true,key:'t.0.'+i}}};
  const h=window.Household.hello(s,'sebastian');
  assert.ok([...G.CHATTER.sebastian.r,...G.CHATTER_RAIN.sebastian.m].includes(h),h);
  assert.equal(window.Household.hello(JSON.parse(JSON.stringify(s)),'sebastian'),h);
  s.weather='sunny'; c.sky='clear';
  assert.notEqual(window.Household.hello(s,'sebastian'),h);
});

voiceTest('3일 차 바르도의 도구 개량 수업은 뒤뜰 작업대를 안내', () => {
  const s=F.newGame(); s.day=3; s.tutorial={enabled:true,seen:{}}; s.quests.prepare=true;
  const lesson=window.GardenTutorial.lessonFor(s,'bard');
  assert.equal(lesson.id,'tools');
  assert.match(lesson.lines.join(' '),/뒤뜰 정원.*농기구 작업대.*도구 개량/);
  assert.doesNotMatch(lesson.lines.join(' '),/3층/);
});

voiceTest('바르도는 도련님께 존댓말을 하고 곁에 있는 사용인에게는 편하게 말한다', () => {
  const toCiel=[];
  for(const key of ['ciel_bard_menu','ciel_bard_garden','ciel_servants_report']){
    const lines=D.EVENTS.find(e=>e[0]===key)[3];
    toCiel.push(...lines.filter(([id])=>id==='bard').map(([,t])=>t));
  }
  const seasons=D.GATHER.find(g=>g[0]==='seasonal')[3];
  for(const ep of seasons) toCiel.push(ep.lines.find(([id])=>id==='bard')[1]);
  assert.equal(toCiel.length,10);
  for(const t of toCiel) assert.match(t,/잖습니까|지요|까요|습니다|[가-힣]니다|시죠|죠|는데요/,t);
  assert.match(seasons[2].lines.filter(([id])=>id==='bard')[1][1],/네가/);
  assert(check('bard','“괜찮다”는 알겠는데, 누가 그랬냐?').length);
  assert(check('bard','그건 내가 맡는다.').length);
});

voiceTest('인사의 작물 이름과 조사는 재배 중인 작물을 따르고 빈 밭에서도 자연스럽게 나온다', () => {
  for(const [crop,subject,topic] of [['turnip','순무가','순무는'],['pea','완두콩이','완두콩은'],[null,'정원을','밭일은']]){
    for(const slot of ['m','n']){
      const s=F.newGame();s.day=3;s.mapId='garden';s.weather='sunny';s.minutes=slot==='m'?480:1320;
      const c=G.ensure(s);c.sky='sunny';
      for(const p of s.plots)p.crop=null;
      s.plots[1].crop=crop;
      const n=G.CHATTER_TIME.sebastian[slot].findIndex(t=>t.includes('{작물}'));assert(n>=0);
      c.chatter={slot:{sebastian:{day:s.day,slot,rain:false,key:'T.'+slot+'.'+n}}};
      const line=G.chatterLine(s,'sebastian');
      assert(!line.includes('{') && line.includes(slot==='m'?subject:topic),line);
      s.plots[1].crop=null;
      assert.equal(G.chatterLine(s,'sebastian'),line);
    }
  }
});
voiceTest('식사 인사를 끝낸 날에만 주방에서 한 번 수령하고 생강차는 직접 받는다', () => {
  const times=G.CHATTER_TIME, rain=G.CHATTER_RAIN;
  const lines=[
    [times.sebastian.m,/아침으로는 우유/,'milk'],[times.soma.m,/커리/,'agni_curry'],
    [rain.bard.m,/달걀 수프/,'egg_soup'],[times.agni.a,/짜이/,'chai'],
    [rain.sebastian.a,/따뜻한 수프/,'soup'],[times.soma.e,/^\[기쁨\].*커리/,'curry'],
    [rain.bard.e,/스튜/,'winter_stew'],[rain.agni.e,/생강차/,'ginger_tea']
  ];
  for(const [source,re,id] of lines){
    let s=F.newGame();G.ensure(s);s.mapId='garden';
    const text=source.find(t=>re.test(t));assert(text,id);
    const before=s.inventory[id]||0;
    assert(G.heardGreeting(s,text),id);assert(!G.heardGreeting(s,text));
    assert(!G.collectMeals(s));
    assert.equal(s.inventory[id]||0,before+Number(id==='ginger_tea'));
    s=JSON.parse(JSON.stringify(s));G.ensure(s);
    const kitchen=F.MAPS.hall.rooms.find(r=>r.id==='kitchen');
    s.mapId='hall';s.player.x=(kitchen.x+kitchen.w/2)*T;s.player.y=(kitchen.y+kitchen.h/2)*T;
    G.collectMeals(s);G.heardGreeting(s,text);G.collectMeals(s);
    assert.equal(s.inventory[id],before+1,id);
    s.day++;G.heardGreeting(s,text);s.day++;G.collectMeals(s);
    assert.equal(s.inventory[id],before+1+Number(id==='ginger_tea'),id);
  }
});
voiceTest('가방이 가득 차면 생강차를 주방에 남기고 빈자리가 나면 한 번만 받는다', () => {
  const s=F.newGame(); G.ensure(s);
  s.inventory={turnip:F.STACK_SIZE*F.bagCapacity(s)};
  const line=G.CHATTER_RAIN.agni.e.find(t=>t.includes('생강차'));
  assert.match(G.heardGreeting(s,line),/주방/);
  const room=F.MAPS.hall.rooms.find(r=>r.id==='kitchen');
  s.mapId='hall'; s.player.x=(room.x+room.w/2)*T; s.player.y=(room.y+room.h/2)*T;
  assert.match(G.collectMeals(s),/가방/);
  assert(!s.inventory.ginger_tea);
  s.inventory.turnip-=F.STACK_SIZE;
  assert.match(G.collectMeals(s),/생강차/);
  assert(!G.collectMeals(s));
  assert.equal(s.inventory.ginger_tea,1);
});

// --- 사용인 장면은 하루 하나 ---
{
  const ui = window.GardenUI; window.GardenUI = { say: () => {} };
  S.day = 402; S.minutes = 610; S.mapId = 'hall';
  const life = N.st(S); life.heard = {};
  life.plan = { day: S.day, list: [{ k: 'e', id: 'kitchen_smoke', start: 600, len: 30 }] };
  const other = D.EVENTS.find(e => e[0] !== 'kitchen_smoke' && e[2].who.includes('tanaka'))[0];
  life.plan.list.push({ k: 'e', id: other, start: 600, len: 30 });
  assert(N.pending(S, 'bard'), '첫 장면은 뜬다');
  assert(N.talk('bard'));
  S.mapId = N.place(S, life.plan.list[1])?.map || S.mapId;
  assert(!N.pending(S, 'bard') && !N.pending(S, 'meyrin') && !N.pending(S, 'tanaka'), '하루 한 장면만');
  S.day = 403; life.plan = { day: S.day, list: [{ k: 'e', id: 'kitchen_smoke', start: 600, len: 30 }] };
  assert(N.pending(S, 'bard'), '다음 날은 다시');
  window.GardenUI = ui;
}
