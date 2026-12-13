(function () {
  'use strict';
  const F = window.FarmModel;
  const TITLE = '팬텀사의 시험 재배';
  const QUEST_IDS = ['prepare', 'firstHarvest', 'gardenExtension', 'receptionFlowers', 'pantryDelivery', 'orchardStart', 'patrol', 'camp', 'greenhouse', 'rareTrial'];
  const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const number = value => Number.isFinite(+value) ? Math.max(0, Math.floor(+value)) : 0;
  const day = s => Math.max(1, number(s?.day));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const said = (speaker, text) => ({ speaker, text });
  const q = (facts, id) => facts.quests.includes(id);

  // Original story for this fan-game AU. The food-business project, test
  // cultivar, dialogue and events are not quotations or claims about canon.
  // Scenes acknowledge model milestones; they grant no rewards or quest flags.
  const chapters = [
    {
      id: 'three_rows', title: '세 칸의 기준', mapId: 'garden', location: '뒤뜰 정원', npc: 'sebastian',
      requires: ['prepare'], related: ['prepare'], alternateDay: 2,
      hint: '밭 준비를 보고하거나 둘째 날을 맞이하세요.',
      summary: '첫 세 칸을 시험 재배의 기준으로 삼고, 주방에 보낼 수확량부터 확인하기로 했다.',
      lines: facts => [
        said('sebastian', q(facts, 'prepare') ? '피니, 처음 심은 세 칸은 그대로 살펴 두세요. 팬텀사에 보낼 재배 기록의 기준으로 쓰겠습니다.' : '피니, 우선 밭 세 칸부터 준비해 주세요. 팬텀사에 보낼 재배 기록의 기준으로 쓸 생각입니다.'),
        said('finnian', '제일 큰 순무부터 뽑아 오면 되는 거죠?'),
        said('sebastian', '크기뿐 아니라 같은 때 얼마나 거둘 수 있는지도 알아야 합니다. 그래야 어떤 물건을 만들 수 있을지 정하지요.'),
        said('finnian', '아, 작은 것도 세어 둬야겠네요. 나중에 밭을 늘리면 비교해 볼 수 있겠어요!'),
        said('sebastian', '그렇습니다, 피니. 첫 순무 세 개는 주방에 보내겠습니다. 그걸 보고 다음 일을 정하지요.')
      ]
    },
    {
      id: 'kitchen_spec', title: '주방에서 필요한 것', mapId: 'hall', location: '저택 1층 주방', npc: 'bard',
      requires: ['firstHarvest'], related: ['firstHarvest', 'pantryDelivery'],
      hint: '순무 3개를 납품하고 주방으로 가세요.',
      summary: '바르도는 같은 요리를 반복해 비교하려고 한다. 작물은 바구니와 재배 자리별로 나누어 보내기로 했다.',
      lines: facts => [
        said('bard', '피니, 네 순무는 잘 받았다. 그런데 상품에 쓰려면 만들 때마다 맛이 달라져선 곤란하겠지?'),
        said('finnian', '[기쁨] 그럼 제가 전부 똑같이 키우면 되겠네요!'),
        said('bard', q(facts, 'pantryDelivery') ? '당근이랑 감자도 들어왔으니 같은 요리로 몇 번 만들어 볼 거야. 섞이지 않게 따로 꺼내 줘.' : '말은 쉽지. 이번엔 당근 셋, 감자 셋이다. 같은 요리로 몇 번 만들어 볼 거야.'),
        said('finnian', '그럼 바구니를 나눠 둘게요. 어느 밭에서 거뒀는지도 적어 두고요!'),
        said('bard', '좋아. 간은 세바스찬이 맞출 테니 넌 거둘 양을 맞춰 봐. 나는…… 불 끄는 걸 맡을게.')
      ]
    },
    {
      id: 'southern_hedge', title: '남쪽 울타리의 흔적', mapId: 'garden', location: '뒤뜰 정원', npc: 'sebastian',
      requires: [], anyRequires: ['gardenExtension', 'pantryDelivery'], related: ['gardenExtension', 'orchardStart', 'patrol', 'camp'],
      hint: '남쪽 채소밭 정비 또는 주방 채소 납품을 마치고 뒤뜰로 가세요.',
      summary: '시험 품종을 나누어 기를 자리를 살폈다. 울타리 바깥의 흔적은 별도의 순찰 보고로 확인하기로 했다.',
      lines: facts => [
        said('sebastian', q(facts, 'gardenExtension') ? '피니, 새 밭까지 통로가 이어졌군요. 시험할 품종은 일반 채소와 자리를 나눠 두세요.' : '피니, 시험 품종을 심을 자리도 정해 두세요. 남쪽 밭을 넓히면 일반 채소와 나누어 기를 수 있겠군요.'),
        said('finnian', '네! 그런데 울타리 바깥에 신발 자국이 있었어요. 장작 가지러 다니는 길하고는 달랐는데요.'),
        said('sebastian', facts.campCleared || q(facts, 'camp') ? '침입자들이 지나간 자리겠군요. 피니가 살핀 흔적과 정문 출입 기록을 함께 확인하겠습니다.' : q(facts, 'patrol') ? '순찰 보고와 같은 방향입니다. 동쪽 야영지까지 이어지는지도 살펴 주세요, 피니.' : '손님은 정문으로 들어옵니다. 뒷숲을 순찰할 때 그 방향도 살펴 주세요, 피니.'),
        said('finnian', '씨앗을 보러 온 걸까요?'),
        said('sebastian', '아직 단정할 수 없습니다. 경비 보고는 따로 받겠습니다. 밭 준비는 예정대로 진행하세요, 피니.'),
        said('finnian', '알겠어요. 작물부터 돌보고 갈게요. 숲에 나갈 땐 바르도 씨한테 먹을 것도 받아야겠네요!')
      ]
    },
    {
      id: 'trial_order', title: '주문서의 빈칸', mapId: 'hall2', location: '저택 2층 서재', npc: 'ciel',
      requires: ['pantryDelivery'], related: ['pantryDelivery', 'rareTrial'],
      hint: '주방 채소 납품을 마치고 시엘의 서재로 가세요.',
      summary: '시엘이 시험 재배의 목적을 확인했다. 영지나 상회에서 바로 구하기 어려운 품종으로 식품사업의 시험품을 준비한다.',
      lines: () => [
        said('ciel', '흔한 식재료는 영지나 상회에서 들여오면 된다. 이번에는 필요할 때 바로 구할 수 없는 품종을 직접 시험할 거야.'),
        said('sebastian', '피니가 기른 채소는 주방에서 확인했습니다. 이제 백딸기의 재배와 납품을 맡기겠습니다.'),
        said('finnian', '[놀람] 하얀 딸기요? 익어도 빨개지지 않는 거예요?'),
        said('ciel', '그래. 팬텀사의 새 식품에 쓸 수 있을지, 같은 것을 계속 만들 수 있는지부터 확인해야 해.'),
        said('finnian', '[기쁨] 그럼 한 번 따고 끝내지 않고, 다음 열매가 맺는 것도 볼게요!'),
        said('ciel', '수확한 세 개는 따로 보내. 나머지 양으로 약속부터 잡지는 말고.')
      ]
    },
    {
      id: 'white_seed_packet', title: '백딸기 씨앗 봉투', mapId: 'garden', location: '뒤뜰 정원', npc: 'sebastian',
      requires: ['pantryDelivery'], related: ['rareTrial', 'receptionFlowers', 'greenhouse'],
      hint: '시엘의 지시를 들은 뒤 뒤뜰에서 시험 재배를 준비하세요.',
      summary: '백딸기는 채소밭에 심고 첫 열매 세 개를 시험용으로 남긴다. 꽃과 재배 자리를 구분하고 재수확까지 살핀다.',
      lines: facts => [
        said('sebastian', facts.seedOnHand ? '피니, 가방에 든 백딸기 씨앗은 팬텀사의 시험용입니다. 재수확까지 볼 생각으로 자리를 정하세요.' : '피니, 시험용 백딸기 씨앗은 물품 창고에서 구입할 수 있습니다. 처음 납품할 몫은 열매 세 개입니다.'),
        said('finnian', '몇 줄을 심을지도 제가 정해도 돼요?'),
        said('sebastian', '예, 피니. 채소밭을 쓰세요. 온실 복구로 연 밭도 쓸 수 있지만 장미 화단은 따로 두시고요.'),
        said('finnian', '[기쁨] 그럼 바구니 이름도 미리 써 둘게요! 그런데 하얀 채로 있으면 다 익은 건 어떻게 알아봐요?'),
        said('sebastian', '물을 준 날로 나흘을 기르면 첫 열매가 익습니다. 흰 열매라도 수확 표시를 확인하세요, 피니.'),
        said('finnian', '네! 세 개는 따로 남겨 두고, 다음 열매가 나오는 것도 보고할게요.')
      ]
    },
    {
      id: 'three_test_fruits', title: '세 개의 시험품', mapId: 'hall', location: '저택 1층 주방', npc: 'bard',
      requires: ['rareTrial'], related: ['rareTrial', 'receptionFlowers'],
      hint: '백딸기 3개를 납품하고 주방에서 시험품을 확인하세요.',
      summary: '백딸기는 생과·조리·보고용으로 나뉘었다. 메이린은 시식 접시를 구분하고 바르도는 다음 수확분과 비교할 준비를 한다.',
      lines: facts => [
        said('bard', '피니, 시험용으로 넘긴 백딸기 세 개다. 하나는 그대로 먹고 하나는 세바스찬이 졸여 본대.'),
        said('finnian', '나머지 하나는요?'),
        said('bard', '도련님께 보여 드려야지. 다 써 버리면 보고할 게 없잖냐.'),
        said('meyrin', q(facts, 'receptionFlowers') ? '피니 씨의 장미는 접시 바깥쪽에 놓았습니다요. 맛보는 접시에는 이름표만 남겨 두겠습니다요!' : '시식용 접시는 제가 구분해 두겠습니다요. 꽃 장식은 옆으로 치우고 이름표가 보이게 놓겠습니다요!'),
        said('finnian', '처음부터 과일만 심었으면 이 바구니도 뒤섞었을 거예요. 이번에는 딱 세 개, 따로 가져왔어요!'),
        said('bard', '다음에도 같은 이름표로 가져와. 맛이 달라졌는지 비교해 봐야 하니까.')
      ]
    },
    {
      id: 'first_trial_report', title: '첫 시험 보고', mapId: 'hall2', location: '저택 2층 서재', npc: 'ciel',
      requires: ['rareTrial'], related: ['rareTrial', 'orchardStart', 'greenhouse'],
      hint: '주방에서 시험품을 확인한 뒤 시엘에게 보고하세요.',
      summary: '첫 시험품을 확인한 시엘은 다음 수확분과의 비교를 지시했다. 피니안은 시험 재배를 계속 맡고 상품화 여부는 시엘이 판단한다.',
      lines: facts => [
        said('sebastian', '피니가 기른 백딸기와 주방의 시식 기록입니다. 생과와 조리한 것을 나누어 준비했습니다.'),
        said('ciel', '색은 눈에 띄네. 첫 시험품으로는 쓸 수 있겠어. 다음 수확분도 같은지 확인해 줘.'),
        said('finnian', '[기쁨] 그럼 다음에도 제가 맡아도 돼요?'),
        said('ciel', '네가 시작했잖아. 수확한 양도 세어서 알려 줘. 거래처에 보낼 샘플은 내가 정할게.'),
        said('finnian', '[기쁨] 네! 밭은 그대로 돌볼게요. 다음 열매가 나오면 이번 것과 나눠서 가져올게요!'),
        said('sebastian', '피니, 계속 물을 주면 사흘마다 다시 수확할 수 있습니다. 예산과 납품할 수량도 함께 확인하세요.'),
        said('ciel', q(facts, 'orchardStart') ? '과수원에서 거둔 것도 따로 기록해. 다음 시험에 쓸 작물은 그걸 보고 정하겠다.' : '수확량이 안정되면 과수원도 살펴보지. 다음에 쓸 예산은 보고를 보고 정하겠다.')
      ]
    }
  ];
  const byId = Object.fromEntries(chapters.map((chapter, index) => [chapter.id, { ...chapter, chapter: index + 1 }]));
  const state = s => s?.story && typeof s.story === 'object' && !Array.isArray(s.story) ? s.story : null;
  const seen = (s, id) => !!record(state(s)?.seen)[id];
  const next = s => chapters.find(chapter => !seen(s, chapter.id));
  const done = (s, id) => !!s.quests?.[id] || ((id === 'firstHarvest' || id === 'prepare') && !!window.FarmModel?.opened?.(s));
  const ready = (s, chapter) => chapter.requires.every(id => done(s, id)) && (!chapter.anyRequires || chapter.anyRequires.some(id => !!s.quests?.[id])) || !!chapter.alternateDay && day(s) >= chapter.alternateDay;

  function snapshot(s) {
    return { quests: QUEST_IDS.filter(id => !!s.quests?.[id]), campCleared: !!s.flags?.campCleared, seedOnHand: number(s.inventory?.white_strawberry_seed) > 0 };
  }
  function cleanFacts(value) {
    const facts = record(value);
    return { quests: Array.isArray(facts.quests) ? QUEST_IDS.filter(id => facts.quests.includes(id)) : [], campCleared: facts.campCleared === true, seedOnHand: facts.seedOnHand === true };
  }
  function normalize(s) {
    const old = state(s);
    if (!old) return null;
    const entries = {};
    for (const chapter of chapters) {
      const entry = record(old.seen)[chapter.id];
      const data = record(entry);
      if (entry !== true && !(typeof entry === 'number' && number(entry) > 0) && !(entry && typeof entry === 'object' && !Array.isArray(entry) && number(data.day) > 0)) continue;
      entries[chapter.id] = { day: Math.max(1, Math.min(day(s), (typeof entry === 'number' ? number(entry) : number(data.day)) || day(s))), facts: data.facts ? cleanFacts(data.facts) : snapshot(s) };
    }
    s.story = { version: 1, seen: entries, lastDay: Math.min(day(s), number(old.lastDay)), deferredDay: Math.min(day(s), number(old.deferredDay)) };
    return s.story;
  }
  function init(s, { legacy = false } = {}) {
    if (!s || typeof s !== 'object') return null;
    if (state(s)) return normalize(s);
    s.story = { version: 1, seen: {}, lastDay: legacy ? day(s) : 0, deferredDay: 0 };
    return s.story;
  }
  function get(id) {
    if (!Object.hasOwn(byId, id)) return null;
    const chapter = byId[id];
    return { id, title: chapter.title, chapter: chapter.chapter, mapId: chapter.mapId, location: chapter.location, npc: chapter.npc, hint: chapter.hint, requires: [...chapter.requires], anyRequires: [...(chapter.anyRequires || [])], related: [...chapter.related] };
  }
  function build(s, chapter, replay) {
    const entry = record(record(state(s)?.seen)[chapter.id]);
    const facts = replay ? cleanFacts(entry.facts) : snapshot(s);
    return { ...get(chapter.id), lines: chapter.lines(facts), replay, recordedDay: replay ? number(entry.day) : null };
  }
  function start(s, id, { replay = false } = {}) {
    if (!state(s) || !Object.hasOwn(byId, id)) return null;
    const chapter = byId[id];
    if (replay) return seen(s, id) ? build(s, chapter, true) : null;
    if (seen(s, id) || next(s)?.id !== id || !ready(s, chapter) || s.mapId !== chapter.mapId) return null;
    return build(s, chapter, false);
  }
  function poll(s) {
    const story = state(s);
    if (!story || number(story.lastDay) >= day(s) || number(story.deferredDay) >= day(s)) return null;
    const chapter = next(s);
    return chapter ? start(s, chapter.id) : null;
  }
  function finish(s, id) {
    if (!start(s, id)) return false;
    const story = state(s);
    story.seen = { ...record(story.seen), [id]: { day: day(s), facts: snapshot(s) } };
    story.lastDay = day(s);
    return true;
  }
  function defer(s) {
    const story = state(s);
    if (!story) return false;
    story.deferredDay = day(s);
    return true;
  }
  function dateLabel(value) {
    const date = F.getSeason({ day: Math.max(1, number(value)) });
    return `${date.year > 1 ? date.year + '년 ' : ''}${date.name} ${date.day}일`;
  }
  function journal(s) {
    const completed = chapters.filter(chapter => seen(s, chapter.id)).length;
    const current = next(s);
    const cards = chapters.map((chapter, index) => {
      const done = seen(s, chapter.id), currentChapter = current?.id === chapter.id;
      const unlocked = currentChapter && ready(s, chapter), here = s.mapId === chapter.mapId;
      const status = done ? '기록' : unlocked ? '이어 볼 수 있음' : currentChapter ? '준비 중' : '앞 이야기 대기';
      const details = done ? `<p>${esc(chapter.summary)}</p><small>${esc(dateLabel(record(state(s)?.seen)[chapter.id].day))} · ${esc(chapter.location)}</small>` : `<p>${esc(chapter.hint)}</p><small>${esc(chapter.location)}${unlocked && !here ? '에서 이어 볼 수 있습니다.' : ''}</small>`;
      const duties = chapter.related.filter(id => F.QUESTS[id]).map(id => `<span class="tag ${s.quests?.[id] ? 'complete' : ''}">${s.quests?.[id] ? '✓ ' : ''}${esc(F.QUESTS[id].title)}</span>`).join('');
      const action = done ? `<button data-story-replay="${chapter.id}">기록 다시 보기</button>` : unlocked ? `<button data-story-open="${chapter.id}" ${here ? '' : 'disabled'}>${here ? '이어서 보기' : esc(chapter.location) + '에서 이어 보기'}</button>` : '';
      return `<article class="list-card story-chapter ${done ? 'completed' : ''}"><div class="row"><h3>${index + 1}장 · ${esc(chapter.title)}</h3><span class="tag ${done ? 'complete' : ''}">${status}</span></div>${details}<div class="story-duties">${duties}</div>${action}</article>`;
    }).join('');
    return `<section class="story-journal"><div class="notice"><h3>${TITLE}</h3><p>희귀 작물의 첫 시험품을 준비합니다. 필요한 일을 마치고 각 장소에서 이야기를 이어 보세요.</p><strong>이야기 ${completed} / ${chapters.length}</strong><div class="journal-meter"><i style="width:${100 * completed / chapters.length}%"></i></div><small>자동 이야기는 하루 한 번입니다. ‘이어서 보기’로 직접 진행하거나 읽은 기록을 다시 볼 수 있습니다.</small></div>${cards}</section>`;
  }

  window.GardenStory = { init, normalize, poll, start, finish, defer, get, journal, TITLE };
})();
