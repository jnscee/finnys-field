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
    // 'three_rows'(세 칸의 기준)는 세바스찬 튜토리얼과 같은 내용을 되풀이해서 뺐다.
    {
      id: 'kitchen_spec', title: '주방에서 필요한 것', mapId: 'hall', location: '저택 1층 주방', npc: 'bard',
      requires: ['firstHarvest'], related: ['firstHarvest', 'pantryDelivery'],
      hint: '순무 3개를 납품하고 주방으로 가세요.',
      summary: '바르도 씨가 같은 요리를 몇 번 만들어 맛을 비교해 본다고 했다. 밭에서 난 자리에 따라 바구니를 나눠 보내기로 했다.',
      lines: facts => [
        said('bard', q(facts, 'firstHarvest') ? '피니, 네 순무 잘 받았어. 근데 상품에 쓰려면 만들 때마다 맛이 똑같아야 하거든.' : '피니, 네 밭 채소 얘기 좀 하자. 상품에 쓰려면 만들 때마다 맛이 똑같아야 하거든.'),   // 순무 납품을 아직 안 마쳤으면 받았다고 하지 않는다
        said('finnian', '[기쁨] 그럼 제가 전부 똑같이 키우면 되겠네요!'),
        said('bard', q(facts, 'pantryDelivery') ? '당근이랑 감자도 들어왔으니 같은 요리로 몇 번 만들어 볼 거야. 섞이지 않게 따로 꺼내 줘.' : '그럼 당근 셋, 감자 셋만 더 갖다 줘. 같은 요리를 몇 번 만들어 볼 거야.'),
        said('finnian', '같은 요리를 몇 번이나요? 재료도 똑같이 넣고요?'),
        said('bard', '그럼. 어제도 당근 두 개가 크기는 똑같았는데 단맛은 영 다르더라고.'),
        said('meyrin', '[당황] 양지에서 거둔 쪽이 훨씬 달았습니다요!'),
        said('finnian', '그럼 바구니를 나눠 둘게요. 어느 밭에서 거뒀는지도 적어 두고요!'),
        said('bard', '[기쁨] 잘 생각했어. 넌 밭을 구분해 두고, 난 맛이 어떻게 다른지 적어 둘게.')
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
        said('finnian', '[놀람] 발자국을 따라가 볼까요? 제가 아는 구두일지도 몰라요!'),
        said('sebastian', '[당황] ……구두만 보고도 아시겠습니까? 확인은 순찰 때 하시죠.'),
        said('finnian', '[기쁨] 네! 숲에 나갈 때 먹을 건 바르도 씨가 벌써 싸 주셨어요!')
      ]
    },
    {
      id: 'trial_order', title: '주문서의 빈칸', mapId: 'hall2', location: '저택 2층 서재', npc: 'ciel',
      requires: ['pantryDelivery'], related: ['pantryDelivery', 'rareTrial'],
      hint: '주방 채소 납품을 마치고 시엘의 서재로 가세요.',
      summary: '도련님께서 시험 재배를 맡기신 이유를 들었다. 영지나 상회에서 바로 구하기 어려운 품종을 내가 길러 보기로 했다.',
      lines: () => [
        said('ciel', '흔한 식재료는 영지나 상회에서 들여오면 돼. 이번에는 바로 구할 수 없는 품종을 직접 시험할 거야.'),
        said('sebastian', '바르도가 피니의 채소를 맛보고 시식 기록을 보내왔습니다.'),
        said('sebastian', '그래서 이제 백딸기의 재배와 납품을 맡기겠습니다.'),
        said('finnian', '[놀람] 하얀 딸기요? 익어도 빨개지지 않는 거예요?'),
        said('ciel', '그래. 맛도 봐야 하고, 수확할 때마다 같은 맛이 나는지도 알아야 하니까.'),
        said('finnian', '[놀람] 그럼 제가 하나씩 맛을 보고 제일 맛있는 걸로 골라 올게요!'),
        said('ciel', '첫 세 알은 그대로 주방에 갖다 줘. 도중에 먹지 말고.'),
        said('finnian', '[당황] ……한 알도요?'),
        said('ciel', '그래. 나도 한 알밖에 못 먹거든.')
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
        said('sebastian', '예. 채소밭이나 복구한 온실에 심으세요. 장미 화단은 그대로 두시고요.'),
        said('finnian', '[기쁨] 그럼 하얀 거니까 눈에 잘 띄게 맨 앞줄에 심을게요!'),
        said('sebastian', '맨 앞줄은 메이린이 빨래를 널러 지나가는 길입니다.'),
        said('finnian', '[놀람] ……그럼 맨 뒷줄이요.'),
        said('sebastian', '물을 준 날로 나흘이면 익습니다. 색이 그대로니 수확 표시를 잘 보세요.'),
        said('finnian', '네! 세 개는 따로 남겨 두고, 다음 열매가 나오는 것도 보고할게요.')
      ]
    },
    {
      id: 'three_test_fruits', title: '세 개의 시험품', mapId: 'hall', location: '저택 1층 주방', npc: 'bard',
      requires: ['rareTrial'], related: ['rareTrial', 'receptionFlowers'],
      hint: '백딸기 3개를 납품하고 주방에서 시험품을 확인하세요.',
      summary: '바르도 씨가 자기 몫의 백딸기를 반으로 잘라 나한테 주셨다. 다음에 딴 거랑 맛을 비교해 보기로 했다.',
      lines: facts => [
        said('bard', '피니, 백딸기 세 알 잘 받았어. 하나는 생으로 맛보고, 하나는 세바스찬이 졸여 볼 거래.'),
        said('finnian', '나머지 하나는요?'),
        said('bard', '[기쁨] 그건 도련님께 올릴 거야. 메이린, 접시 좀 줄래?'),
        said('meyrin', '네! 도련님께는 작은 접시로 내면 됩니까요?'),
        said('bard', '그래. 그 옆에 작은 숟가락도 두 개만 놔 줘.'),
        said('finnian', '[놀람] 두 개요? 도련님 혼자 드시는 거 아니에요?'),
        said('meyrin', q(facts, 'receptionFlowers') ? '하나는 피니 겁니다요! 장미 옆에 피니 이름도 써 놨습니다요.' : '하나는 피니 겁니다요! 접시 옆에 이름표가 보이십니까요?'),
        said('finnian', '제 것도 있어요? 도련님이 제 몫은 없다고 하셨는데요?'),
        said('bard', '그래서 내 걸 반으로 잘랐지. 맛을 알아야 다음에 딴 거랑 비교할 수 있잖아.'),
        said('meyrin', '……바르도 씨, 이게 반입니까요? 피니 쪽이 두 배는 더 큽니다요!')
      ]
    },
    {
      id: 'first_trial_report', title: '첫 시험 보고', mapId: 'hall2', location: '저택 2층 서재', npc: 'ciel',
      requires: ['rareTrial'], related: ['rareTrial', 'orchardStart', 'greenhouse'],
      hint: '주방에서 시험품을 확인한 뒤 시엘에게 보고하세요.',
      summary: '도련님께서 백딸기 견본을 맛보셨다. 다음 수확량을 적어 오면 거래처에 보낼 견본을 직접 고르신다고 하셨다.',
      lines: facts => [
        said('sebastian', '피니가 기른 백딸기입니다. 이쪽은 생과고, 이쪽은 졸인 겁니다.'),
        said('ciel', '졸인 건 왜 반밖에 없어?'),
        said('sebastian', '[기쁨] 바르도가 식힌 뒤에도 향이 남는지 보겠다며 반을 덜어 뒀습니다.'),
        said('ciel', '그럼 식힌 것도 가져와. 내가 비교해 보지.'),
        said('finnian', '[기쁨] 도련님, 다음번에도 제가 길러도 돼요?'),
        said('ciel', '물론이지. 이번엔 수확량도 적어 둬. 거래처에 보낼 견본은 내가 고를게.'),
        said('finnian', '[기쁨] 네! 이번엔 바르도 씨도 한 알 다 드실 수 있게 많이 기를게요!'),
        said('sebastian', '물을 계속 주시면 사흘마다 다시 거둘 수 있습니다.'),
        said('ciel', q(facts, 'orchardStart') ? '과수원에서 거둔 것도 따로 기록해. 다음 시험에 쓸 작물은 그걸 보고 정할게.' : '수확량이 안정되면 과수원도 살펴보지. 다음 예산은 그때 정할게.')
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
    s.story = { version: 1, seen: entries, deferredId: Object.hasOwn(byId,old.deferredId)?old.deferredId:null, deferredDay: Math.min(day(s), number(old.deferredDay)) };
    return s.story;
  }
  function init(s) {
    if (!s || typeof s !== 'object') return null;
    if (state(s)) return normalize(s);
    s.story = { version: 1, seen: {}, deferredId:null, deferredDay: 0 };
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
    if (!story || (story.deferredId === next(s)?.id && number(story.deferredDay) === day(s))) return null;
    const chapter = next(s);
    return chapter ? start(s, chapter.id) : null;
  }
  function finish(s, id) {
    if (!start(s, id)) return false;
    const story = state(s);
    story.seen = { ...record(story.seen), [id]: { day: day(s), facts: snapshot(s) } };
    story.deferredId = null;
    return true;
  }
  function defer(s) {
    const story = state(s);
    if (!story) return false;
    story.deferredId = next(s)?.id;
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
    // 다음 이야기는 미리 보여 주지 않는다: 읽은 장과 지금 장만.
    const cards = chapters.map((chapter, index) => {
      const done = seen(s, chapter.id), currentChapter = current?.id === chapter.id;
      if (!done && !currentChapter) return '';
      const unlocked = currentChapter && ready(s, chapter), here = s.mapId === chapter.mapId;
      const status = done ? '기록' : unlocked ? '이어 볼 수 있음' : currentChapter ? '준비 중' : '앞 이야기 대기';
      const details = done ? `<p>${esc(chapter.summary)}</p><small>${esc(dateLabel(record(state(s)?.seen)[chapter.id].day))} · ${esc(chapter.location)}</small>` : `<p>${esc(chapter.hint)}</p><small>${esc(chapter.location)}${unlocked && !here ? '에서 이어 볼 수 있습니다.' : ''}</small>`;
      const duties = chapter.related.filter(id => F.QUESTS[id]).map(id => `<span class="tag ${s.quests?.[id] ? 'complete' : ''}">${s.quests?.[id] ? '✓ ' : ''}${esc(F.QUESTS[id].title)}</span>`).join('');
      const action = done ? `<button data-story-replay="${chapter.id}">기록 다시 보기</button>` : unlocked ? `<button data-story-open="${chapter.id}" ${here ? '' : 'disabled'}>${here ? '이어서 보기' : esc(chapter.location) + '에서 이어 보기'}</button>` : '';
      return `<article class="list-card story-chapter ${done ? 'completed' : ''}"><div class="row"><h3>${index + 1}장 · ${esc(chapter.title)}</h3><span class="tag ${done ? 'complete' : ''}">${status}</span></div>${details}<div class="story-duties">${duties}</div>${action}</article>`;
    }).join('');
    return `<section class="story-journal"><div class="notice"><h3>${TITLE}</h3><strong>이야기 ${completed} / ${chapters.length}</strong><div class="journal-meter"><i style="width:${100 * completed / chapters.length}%"></i></div></div>${cards}</section>`;
  }

  window.GardenStory = { init, normalize, poll, start, finish, defer, get, journal, TITLE };
})();
