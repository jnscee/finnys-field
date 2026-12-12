// 오래 하는 재미: 일상 인사의 변화, 밤사이 일, 전투의 변화(정예·전리품·현상금·도둑 추적), 엔딩 뒤의 왕실 주문.
// depth.js 뒤에 불러야 한다(편지 목록에 뒤이야기 편지를 더한다).
(() => {
  const F = window.FarmModel, G = window.GardenContent, H = window.Household; if (!F || !G) return;
  const { I, C, num, rec, ok, fail, ensure, josa, hash, season, has, spend, costText } = G._;
  const ended = s => !!ensure(s).saga?.ended;
  const add = (s, id, n = 1) => !!I[id] && F.addItem(s, id, n);

  /* ================= 1. 일상 인사 ================= */
  // 계절·비·친밀도·엔딩 여부에 따라 인사가 달라진다. 하루의 시간대마다 절반쯤은 원래 인사가 나온다.
  const GREET = {
    sebastian: {
      season: ['피니, 봄에는 싹이 하루가 다르게 자랍니다. 물 주는 순서를 정해 두면 빠뜨리지 않습니다.', '피니, 한낮에는 그늘에서 잠깐 쉬십시오. 당신은 멀쩡해도 작물은 더위를 탑니다.', '피니, 가을걷이는 서두를수록 손해입니다. 다 익은 것부터 거두십시오.', '피니, 겨울 밭은 쉬게 두는 것도 일입니다. 온실 쪽은 평소대로 부탁드립니다.'],
      rain: '피니, 비가 오니 물뿌리개는 내려놓으셔도 됩니다. 대신 장화의 흙은 현관에서 털어 주십시오.',
      close: '피니, 요즘 밭이 눈에 띄게 정돈됐습니다. 도련님께서도 창밖을 보시는 일이 늘었습니다.',
      after: '피니, 왕실 납품 이후로 문의가 늘었습니다. 밭은 평소대로만 해 주시면 됩니다.' },
    bard: {
      season: ['봄나물이 나올 때지. 피니, 숲에서 뭐 보이면 주방으로 가져와라.', '한여름 주방은 지옥이다. 피니, 차갑게 먹을 만한 재료 좀 없냐?', '가을엔 뭘 넣어도 맛이 난다. 호박이든 고구마든 익는 대로 가져와.', '겨울엔 스튜지. 피니, 뿌리채소 남은 거 있으면 다 내놔 봐.'],
      rain: '비 오는 날은 화덕 불이 잘 안 붙는다. ……화염방사기는 안 쓴다니까. 아마도.',
      close: '어이 피니, 너 요즘 채소 고르는 눈이 생겼다. 요리사 다 됐네.',
      after: '여왕님 식탁에 오른 채소로 저녁을 차린다니, 나도 출세했지. 안 그러냐, 피니?' },
    meyrin: {
      season: ['봄맞이 대청소 중입니다요! 피니 씨, 창밖 화단이 보여서 자꾸 손이 멈춥니다요.', '여름 이불로 다 바꿨습니다요! 한 채는 지붕에 널려 있는데…… 어떻게 올라갔는지는 묻지 말아 주십시오.', '낙엽이 현관으로 자꾸 들어옵니다요. 피니 씨, 쓸어도 쓸어도 끝이 없습니다요!', '유리창에 성에가 껴서 닦아도 닦아도 뿌옇습니다요. ……아, 제 안경이었습니다요.'],
      rain: '비 오는 날은 빨래가 안 말라서 큰일입니다요. 복도에 널면 세바스찬 씨께 혼납니다요…….',
      close: '피니 씨가 꽃을 가져다주신 뒤로 응접실이 환해졌습니다요. 손님들도 칭찬하셨습니다요!',
      after: '여왕 폐하께 올라간 딸기를 피니 씨가 길렀다니, 저도 어깨가 으쓱합니다요!' },
    tanaka: {
      season: ['호호호. 봄볕이 좋습니다. 이런 날은 차가 더 답니다.', '호호호. 여름에는 찬물에 우린 차도 좋지요.', '호호호. 가을 정원은 색이 깊어서 보기 좋습니다.', '호호호. 겨울에는 온실이 제일 따뜻한 자리입니다.'],
      rain: '호호호. 빗소리를 들으며 마시는 차도 좋습니다.',
      close: '호호호. 피니안 씨가 온 뒤로 정원이 젊어졌습니다. 선대 때가 생각나는군요.',
      after: '호호호. 왕실에 올린 정원이라니, 오래 살고 볼 일입니다.' },
    ciel: {
      season: ['꽃가루가 날려. 창문은 네 화단 반대쪽만 열어 두라고 해.', '더워. ……밭일은 오전에 끝내. 쓰러지면 세바스찬 일이 늘어나.', '수확량 보고는 주 단위로 해. 가을엔 숫자가 커지니까.', '겨울엔 온실만 돌아가는 거지? 난방비는 장부에 따로 적어.'],
      rain: '비 오는 날까지 보고하러 온 거야? ……흙은 털고 들어와.',
      close: '네 밭 장부, 요즘은 고칠 데가 없더라. 그대로 해.',
      after: '인증서 하나 받았다고 느슨해지지 마. ……다음 분기 물량도 맡길 테니까.' },
  };
  // 상황별 인사: 생일, 축제 전날, 도둑 든 날, 지쳤을 때, 아침, 밤, 손님 온 날, 아주 친할 때.
  const SITU = {
    sebastian: { birthday: '피니, 오늘이 제 생일이라는 걸 누가 말했습니까. ……일은 평소대로입니다.', festEve: '피니, 내일은 저택 행사가 있습니다. 낼 것을 오늘 미리 챙겨 두십시오.', thief: '피니, 밭에 발자국이 남아 있더군요. 뒷숲 쪽입니다. 다녀오시겠습니까.', tired: '피니, 안색이 좋지 않습니다. 주방에서 뭐라도 드시고 하십시오.', morning: '좋은 아침입니다, 피니. 이슬이 마르기 전에 물을 주면 좋습니다.', night: '피니, 해가 졌습니다. 내일 일은 내일 하시지요.', guest: '피니, 오늘은 손님이 계십니다. 저택 안에서는 뛰지 마십시오.', dear: '피니, 이 정원은 이제 당신 없이는 돌아가지 않습니다. ……칭찬입니다.' },
    bard: { birthday: '뭐? 내 생일? ……그런 걸 다 기억하냐. 오늘 저녁은 내가 쏜다. 내가 만들지만.', festEve: '내일 행사 음식 준비로 정신없다. 피니, 좋은 재료 있으면 오늘 넘겨라.', thief: '밭에 도둑이 들었다고? 화염방사기 빌려줄까. ……농담이다. 반쯤은.', tired: '어이, 얼굴이 반쪽이다. 여기 앉아서 이거라도 먹고 가.', morning: '일찍 나왔네. 아침은 먹었냐? 안 먹었으면 빵 한 쪽 집어 가.', night: '아직 안 잤냐. 내일 새벽에 밭 나갈 녀석이.', guest: '손님 오는 날은 접시가 두 배다. 피니, 설거지할 생각 있냐?', dear: '피니, 전쟁터에서도 너 같은 녀석은 못 봤다. 든든하다는 뜻이야.' },
    meyrin: { birthday: '제, 제 생일을 기억해 주셨습니까요? 피니 씨……! 안경에 김이 서립니다요!', festEve: '내일 행사 때문에 은식기를 전부 닦는 중입니다요! 이번에는 하나도 안 구부렸습니다요!', thief: '밭에 도둑이 들었다고 들었습니다요! 제가 지붕에서 봤어야 했는데……!', tired: '피니 씨, 비틀거리십니다요! 잠깐 앉으십시오. 물 떠 오겠습니다요!', morning: '좋은 아침입니다요, 피니 씨! 오늘은 아직 아무것도 안 깼습니다요!', night: '피니 씨도 아직 안 주무셨습니까요? 저는 복도 불을 끄는 중입니다요.', guest: '손님이 오시는 날은 긴장됩니다요. 찻잔을 든 손이 자꾸 떨려서…….', dear: '피니 씨랑 있으면 실수를 해도 웃게 됩니다요. 늘 고맙습니다요!' },
    tanaka: { birthday: '호호호. 이 나이에 생일이라니요. 그래도 기억해 주시니 기쁩니다.', festEve: '호호호. 내일은 저택이 떠들썩하겠군요. 차를 넉넉히 준비해 두겠습니다.', thief: '호호호. 밭에 손님 아닌 손님이 다녀갔다지요. 조심해서 다녀오십시오.', tired: '호호호. 쉬는 것도 일입니다. 여기 앉아서 차 한 모금 드시지요.', morning: '호호호. 좋은 아침입니다. 아침 공기가 달군요.', night: '호호호. 밤이 깊었습니다. 좋은 꿈 꾸십시오.', guest: '호호호. 손님이 오시면 저택에 생기가 돕니다.', dear: '호호호. 피니안 씨는 이 저택의 봄 같은 사람입니다.' },
    ciel: { birthday: '……누가 말한 거야. 생일 같은 건 챙기지 않아도 돼. ……그건 두고 가.', festEve: '내일 행사에 낼 건 정했어? 팬텀하이브의 이름으로 나가는 거야. 대충 하지 마.', thief: '밭에 도둑이 들었다고 들었어. 팬텀하이브의 물건에 손댄 대가는 치르게 해.', tired: '서 있는 것도 힘들어 보이는데. 쓰러지기 전에 쉬어. 명령이야.', morning: '아침부터 시끄러워. ……보고가 있으면 짧게 해.', night: '이 시간에 뭐야. 밭은 내일도 거기 있어. 가서 자.', guest: '오늘은 손님이 있어. 흙투성이로 응접실 앞을 지나가지 마.', dear: '……네가 기른 건 믿고 먹을 수 있어. 그게 전부야.' },
  };
  function situation(s, id) {
    const g = SITU[id], c = ensure(s), d = season(s), out = [];
    const b = G.BIRTHDAYS?.[id]; if (b && b[0] === d.index && b[1] === d.day) return g.birthday;        // 생일은 반드시
    if ((G.FESTIVALS || []).some(f => f.season === d.index && f.day === d.day + 1)) out.push(g.festEve);
    if (c.thief?.day === s.day && !c.thief.caught) out.push(g.thief);
    if (s.player.rp < 25) out.push(g.tired);
    if (s.minutes < 540) out.push(g.morning); else if (s.minutes >= 1200) out.push(g.night);
    if (Object.entries(G.GUESTS || {}).some(([k, v]) => !v.resident && G.guestPresent?.(s, k))) out.push(g.guest);
    if (num(s.relationships?.[id]) >= 50) out.push(g.dear);
    return out.length ? out[hash(s.day, id, Math.floor(s.minutes / 180), 'situ') % out.length] : null;
  }
  function greeting(s, id) {
    const g = GREET[id]; if (!g || !s.quests?.firstHarvest) return null;
    if (id === 'sebastian' && Object.keys(F.QUESTS).some(q => { const st = F.getQuestStatus(s, q); return st.ready && !st.claimed; })) return null;   // 보고 안내가 먼저다
    const block = Math.floor(s.minutes / 180), pick = hash(s.day, id, block, 'greet');
    const special = situation(s, id);
    if (special && (pick % 100 < 40 || special === SITU[id].birthday)) return special;   // 상황에 맞는 인사가 먼저
    if (pick % 100 >= 70) return null;
    const pool = [g.season[season(s).index]];
    if (s.weather === 'rain') pool.push(g.rain, g.rain);
    if (num(s.relationships?.[id]) >= 30) pool.push(g.close);
    if (ended(s)) pool.push(g.after);
    return pool[(pick >>> 8) % pool.length];
  }
  if (H?.hello) { const hello = H.hello; H.hello = (s, id) => greeting(s, id) || hello(s, id); }

  /* ================= 2. 밤사이 일 ================= */
  const ready = s => s.plots.map((p, i) => [p, i]).filter(([p]) => p.crop && C[p.crop] && p.growth >= C[p.crop].days && !p.boxTrial);
  function night(s, notes) {
    if (!s.quests?.firstHarvest) return;
    const c = ensure(s), r = hash(s.day, 'night') % 100;
    if (r < 5 && s.day > 14) {                                  // 작물 도둑
      const list = ready(s);
      if (!list.length) return;
      if (c.snakeGuard) { add(s, 'fiber', 2); notes.push('밤사이 누가 밭에 들었지만, 스네이크의 뱀들이 쫓아냈습니다. 덫에 쓰던 끈만 떨어져 있었습니다.'); return; }
      const [p] = list[hash(s.day, 'thief') % list.length], crop = p.crop;
      p.crop = null; p.growth = 0; p.quality = 1; c.thief = { day: s.day, crop, n: 1 };
      notes.push(`밤사이 누가 ${I[crop].name} 1개를 뽑아 갔습니다. 발자국이 뒷숲으로 이어집니다. 오늘 안에 뒷숲의 침입자를 제압하면 되찾을 수 있습니다.`);
    } else if (r < 15) {                                        // 누가 두고 간 것
      const pick = ['jam', 'tea', 'bread', 'fertilizer'].filter(k => I[k])[hash(s.day, 'gift') % 4];
      if (pick && add(s, pick)) notes.push(`현관 앞에 ${I[pick].name}${josa(I[pick].name, '이', '가')} 놓여 있었습니다. 쪽지는 없습니다.`);
    } else if (r < 23) {                                        // 밤이슬
      if (s.weather === 'rain') return; let n = 0;
      for (const p of s.plots) if (p.tilled && !p.watered) { p.watered = true; n++; }
      if (n) notes.push('밤이슬이 흠뻑 내렸습니다. 오늘 아침에는 밭에 물을 주지 않아도 됩니다.');
    } else if (r < 29) {                                        // 낙과
      if (add(s, 'apple', 2)) notes.push('밤바람에 사과 두 알이 떨어져 있었습니다. 상하기 전에 주웠습니다.');
    } else if (r < 33) {                                        // 별똥별
      c.luckStar = s.day; notes.push('새벽에 별똥별이 정원 위로 떨어졌습니다. 오늘은 운이 아주 좋을 것 같습니다.');
    } else if (r < 37 && c.cat?.adopted) {                      // 고양이의 선물
      const fish = Object.keys(I).filter(k => I[k].type === 'fish'), pick = fish[hash(s.day, 'cat') % Math.max(1, fish.length)];
      if (pick && add(s, pick)) notes.push(`${c.cat.name}${josa(c.cat.name, '이', '가')} 머리맡에 ${I[pick].name}${josa(I[pick].name, '을', '를')} 물어다 놓았습니다.`);
    }
  }

  /* ================= 3. 전투의 변화 ================= */
  // 정예: 그날그날 일부 침입자가 더 세고(★), 쓰러뜨리면 더 많이 떨어뜨린다.
  function spawnTweak(s, e) {
    if (e.boss || (!e.raid && hash(s.day, e.id, 'elite') % 5)) return;
    // 정예는 세 종류: 날쌘(빠름), 단단한(체력), 사나운(공격).
    const kind = ELITE[hash(s.day, e.id, 'kind') % ELITE.length];
    e.elite = kind[0]; e.hp = e.maxHp = Math.round(Math.min(e.hp * kind[2], e.hp + (F.BALANCE?.eliteHpCap || 110))); e.attack = Math.round(e.attack * kind[3]); e.speed = Math.round((e.speed || 60) * kind[4]); e.name = kind[1] + ' ' + (e.name || '침입자');
  }
  const ELITE = [['swift', '날쌘', 1.3, 1.1, 1.4], ['tough', '단단한', 2.1, 1.1, .9], ['fierce', '사나운', 1.4, 1.5, 1.05]];
  // 습격의 날: 이레에 한 번, 뒷숲에 정예 둘이 더 나타난다. 하루에 다섯을 제압하면 격퇴 포상이 나온다.
  const raidDay = s => !!s.quests?.firstHarvest && s.day > 7 && s.day % 7 === 3;
  function extraSpawns(s, mapId) {
    if (mapId !== 'woods' || !raidDay(s)) return [];
    const base = F.MAPS.woods.spawns, spot = (x, y) => { for (let r = 0; r < 5; r += .5) for (let k = 0; k < 8; k++) { const px = x + Math.cos(k * Math.PI / 4) * r, py = y + Math.sin(k * Math.PI / 4) * r; if (F.canStand('woods', px * 48, py * 48, 12)) return [px, py]; } return [x, y]; };
    return [[18, 14], [28, 17]].map(([x, y], i) => { const [px, py] = spot(x, y), b = base[i % base.length]; return { ...b, id: 'raid' + i, x: px, y: py, raid: true, name: '습격조' }; });
  }
  const RANKS = [[5, '순찰 견습'], [15, '저택의 파수꾼'], [30, '팬텀하이브의 방패']];
  const BOUNTY = 3;
  function defeated(s, e) {
    const c = ensure(s), out = [];
    if (e.elite) { const gold = (e.elite === 'tough' ? 48 : 36) + (hash(s.day, e.id) % 7) * 4; if (e.elite === 'swift') add(s, 'fiber', 2); if (e.elite === 'fierce') add(s, 'iron', 1); s.gold += gold; add(s, 'iron', 1); if (hash(s.day, e.id, 'amber') % 3 === 0 && add(s, 'amber', 1)) out.push('호박 조각을 떨어뜨렸습니다.'); out.push(`정예 제압 · ${coin(gold)}`); }
    else if (hash(s.day, e.id, s.stats.enemiesDefeated) % 100 < 30) { const pick = ['timber', 'stone', 'herb'].filter(k => I[k])[hash(s.day, e.id, 'drop') % 3]; if (pick && add(s, pick)) out.push(`${I[pick].name}${josa(I[pick].name, '을', '를')} 떨어뜨렸습니다.`); }
    if (c.thief?.day === s.day && !c.thief.caught && s.mapId === 'woods') {     // 작물 도둑 추적
      c.thief.caught = true; add(s, c.thief.crop, 2); out.push(`도둑맞은 ${I[c.thief.crop].name}${josa(I[c.thief.crop].name, '을', '를')} 되찾았습니다. 덤으로 하나가 더 나왔습니다.`);
    }
    if (c.patrol.day !== s.day) c.patrol = { day: s.day, n: 0, paid: false };
    c.patrol.n++;
    if (!c.patrol.paid && c.patrol.n >= BOUNTY) { c.patrol.paid = true; const pay = 96 + 12 * Math.min(6, num(s.skills?.combat)); s.gold += pay; out.push(`오늘의 순찰 완료 (${BOUNTY}명) · 세바스찬의 수당 ${coin(pay)}`); }
    if (c.patrol.paid && !c.patrol.counted) {                     // 순찰 등급: 수당을 받은 날 수가 쌓인다
      c.patrol.counted = true; c.patrolDays = num(c.patrolDays) + 1;
      const rank = RANKS.find(r => r[0] === c.patrolDays);
      if (rank) { s.player.maxHp += 10; s.player.hp += 10; out.push(`순찰 등급 「${rank[1]}」 · 최대 체력 +10`); }
    }
    if (raidDay(s) && !c.patrol.raid && c.patrol.n >= 5) { c.patrol.raid = true; s.gold += 192; add(s, 'amber', 1); out.push('습격 격퇴 · 포상 £192와 호박 조각'); }
    F.save(s);
    return out.join(' ');
  }

  /* ================= 4. 엔딩 뒤: 왕실 주문 ================= */
  // 주마다 특상품 주문이 한 건 온다. 세바스찬에게 건네면 문장(紋章)이 쌓이고, 3·6·10개에서 편지와 포상이 온다.
  const week = s => Math.floor((s.day - 1) / 7);
  const TIERS = [[3, '청동 문장'], [6, '은 문장'], [10, '금 문장']];
  const tierOf = n => TIERS.filter(t => n >= t[0]).length;
  function order(s) {
    const c = ensure(s), w = week(s), d = season(s);
    let crops = Object.keys(C).filter(k => I[k + '_prime'] && (!C[k].seasons || C[k].seasons.includes(d.index)));   // 계절 표시가 없는 작물은 사철 작물
    if (crops.length < 2) crops = Object.keys(C).filter(k => I[k + '_prime']);
    const a = crops[hash(w, 'royal-a') % crops.length], rest = crops.filter(k => k !== a), b = rest[hash(w, 'royal-b') % rest.length];
    const qty = 2 + Math.min(2, tierOf(c.royal.seals));
    // 대금은 그냥 출하하는 값의 1.5배에 문장·연차 수당을 더한다(주문에 내는 편이 늘 이득이어야 한다).
    const worth = (I[a + '_prime'].sell + I[b + '_prime'].sell) * qty;
    return { week: w, cost: { [a + '_prime']: qty, [b + '_prime']: qty }, pay: Math.round(worth * (F.BALANCE?.royalMarkup || 1.5) / 12) * 12 + 96 * tierOf(c.royal.seals) + 48 * Math.min(4, d.year - 1) };
  }
  const orderOpen = s => ended(s) && ensure(s).royal.done !== week(s);
  function royalCard(s) {
    if (!ended(s)) return '';
    const c = ensure(s), o = order(s), open = orderOpen(s), next = TIERS.find(t => c.royal.seals < t[0]);
    const rows = Object.entries(o.cost).map(([k, n]) => { const have = num(s.inventory[k]); return `<li class="${have >= n ? 'ok' : ''}"><i>${have >= n ? '✓' : ''}</i>${I[k].name} ${Math.min(have, n)}/${n}</li>`; }).join('');
    return `<article class="q-card royal ${open && has(s, o.cost) ? 'ready' : ''}"><header><h3>왕실 주문</h3><span class="q-state">${open ? `이번 주 · ${7 - (s.day - 1) % 7}일 남음` : '이번 주 납품 완료'}</span></header>
      <p>${open ? '특상품을 모아 세바스찬에게 건네세요. 주마다 한 건씩 새 주문이 옵니다.' : '다음 주에 새 주문이 옵니다.'}</p>${open ? `<ul class="q-steps">${rows}</ul>` : ''}
      <footer><span class="q-giver">세바스찬</span><div class="q-reward">${open ? `<span>${coin(o.pay)}</span>` : ''}<span>문장 ${c.royal.seals}개${next ? ` · 다음 ${next[1]}까지 ${next[0] - c.royal.seals}개` : ' · 금 문장'}</span></div></footer></article>`;
  }
  function royalScene(s) {
    const c = ensure(s), o = order(s);
    if (!has(s, o.cost)) return fail(`${costText(o.cost)}${josa(costText(o.cost), '이', '가')} 필요합니다.`);
    spend(s, o.cost); s.gold += o.pay; c.royal.done = o.week; c.royal.seals++; F.save(s);
    const n = c.royal.seals, tier = TIERS.find(t => t[0] === n);
    return ok(`왕실 주문 납품 · ${coin(o.pay)} · 문장 ${n}개${tier ? ` · ${tier[1]} 달성` : ''}`, { sceneTitle: '왕실 주문', lines: [
      n === 1 ? '피니, 왕실의 첫 정기 주문분입니다. ……흠잡을 데가 없군요. 마차에 싣겠습니다.' : ['피니, 이번 주 주문분을 확인했습니다. 지난주보다 알이 고르군요.', '피니, 수고하셨습니다. 왕실 주방에서 당신의 이름을 묻더군요.', '피니, 확인했습니다. 포장은 제가 하지요. 당신이 하면 상자가 부서지니까요.'][n % 3],
      ['피니안|다음 주에도 맡겨 주세요! 더 큰 걸로 기를게요!', '피니안|제 이름을요? ……팬텀하이브의 정원사라고 전해 주세요!', '피니안|상자는 살살 들면 안 부서져요! ……아마도요.'][n === 1 ? 0 : n % 3]] });
  }
  // 문장이 쌓이면 오는 편지(동봉품은 depth.js의 편지함에서 받는다).
  const seals = s => num(ensure(s).royal?.seals);
  (G.LETTERS || []).push(
    { id: 'royal_bronze', from: '찰스 핍스', title: '청동 문장', when: s => seals(s) >= 3, gold: 288,
      body: '……여왕 폐하께서 지난번 딸기를 다시 찾으셨다. 팬텀하이브의 정원사에게 청동 문장을 내린다.' },
    { id: 'royal_silver', from: '찰스 그레이', title: '은 문장', when: s => seals(s) >= 6, gold: 576,
      body: '정원사 군, 폐하의 간식 시간이 길어졌어. 네 탓이야. 은 문장을 보낸다. 다음 상자에는 내 몫의 파이도 넣어 줘.' },
    { id: 'royal_gold', from: '찰스 핍스', title: '금 문장', when: s => seals(s) >= 10, gold: 1440,
      body: '폐하께서 전하라 하셨다. “네 밭의 맛은 해마다 깊어지는구나. 팬텀하이브의 정원이 오래 푸르기를.” 금 문장을 내린다.' });

  G.extend({
    ensure(c) {
      if (!rec(c.royal)) c.royal = {}; c.royal.seals = num(c.royal.seals);
      if (!rec(c.patrol)) c.patrol = { day: 0, n: 0, paid: false };
      if (!rec(c.thief)) c.thief = null;
    },
    scenes(s, npc) {
      if (npc !== 'sebastian' || !orderOpen(s)) return [];
      const o = order(s);
      return [{ title: `왕실 주문 · ${costText(o.cost)}`, start: () => royalScene(s) }];
    },
    sleep(s, notes) {
      night(s, notes);
      if (raidDay(s)) notes.push('오늘은 뒷숲이 소란스럽습니다. 침입자가 평소보다 많습니다. 어림잡아 5명은 되는 것 같습니다.');
      if (ended(s) && (s.day - 1) % 7 === 0) notes.push(`이번 주 왕실 주문 · ${costText(order(s).cost)}. 일지의 의뢰에서 볼 수 있습니다.`);
      F.save(s);
    },
  });
  Object.assign(G, { extraSpawns, raidDay, SITU, RANKS, spawnTweak, defeated, royalCard, royalOrder: order, greetingFor: greeting, GREET, nightEvent: night });
})();
