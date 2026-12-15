(function () {
  'use strict';
  const F = window.FarmModel;
  const NIGHT_LINE = '피니. 들어오세요. 이제 잘 시간입니다.';
  const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const enabled = s => record(s?.tutorial).enabled === true ? s.tutorial : null;
  const hasSeen = (tutorial, id) => record(tutorial.seen)[id] === true;
  const markSeen = (tutorial, id) => { tutorial.seen = { ...record(tutorial.seen), [id]: true }; };
  const number = value => Number.isFinite(+value) ? Math.max(0, Math.floor(+value)) : 0;

  // The caller saves the lesson and its associated request together.
  const touch = () => !!window.matchMedia?.('(pointer: coarse)').matches;
  const control = (mouse, finger) => touch() ? finger : mouse;
  function seedLocation(s) {
    const pos=s.hotbarOrder?.findIndex(i=>window.FarmModel.hotbarItem(s,i)==='turnip_seed')??-1;
    return pos<0?'가방에서':control(`${pos+1}번에 준비해 둔`,`아래 ${pos+1}번 칸에 든`);
  }
  const coin = window.coin;
  const coopCost = () => { const b = window.GardenContent?.BUILDINGS?.coop; if (!b) return '돈과 재료'; const I = window.FarmModel.ITEMS; return [coin(b.price), ...Object.entries(b.cost || {}).map(([k, n]) => `${I[k]?.name || k} ${n}개`)].join(', '); };
  const henPrice = () => coin(window.GardenContent?.ANIMALS?.hen?.price || 200);
  const lessons = {
    intro: () => [
      '피니, 당신에게 부탁할 일이 있습니다.',
      '피니안|뭔데요?',
      '저택의 텃밭을 당신에게 맡길까 합니다.',
      '피니안|우와~ 텃밭이요?',
      '팬텀 사에서 새 식품 사업을 시작하기로 했습니다. 그런데 이번에 필요한 희귀 품종 중에는 영지에서 나지 않는 것도 있더군요. 상회에 주문해도 제때 받기는 어렵고요.',
      '그래서 도련님께서, 우리 밭에서 직접 길러 보는 건 어떻겠냐고 제안하셨습니다.',
      '물론 제가 기르면 편하겠지만… 이 집에 정원사가 있는데, 그 일까지 제가 해서야 되겠습니까?',
      '피니에게도 좋은 공부가 될 테니, 이번 텃밭은 당신이 맡아 주시겠어요?',
      '피니안|제가요? 꽃은 돌봐 봤지만, 먹을 걸 기르는 건 또 다르잖아요. 제가 잘할 수 있을까요?',
      '그럼요. 다만 할 수 있다는 것만으로는 곤란합니다. 잘 하셔야죠. 당신은 팬텀하이브의 정원사잖아요?',
      '피니안|네, 힘내 볼게요—!!',
      `여기 ${coin(F.START_BUDGET)}입니다. 도련님께서 승인하신 정원 예산이지요. 다음에 어떤 씨앗을 살지는 피니에게 맡기겠습니다.`,
      '자, 오늘은 순무부터 시작해 볼까요. ……피니, 울타리 끝까지 가실 것 없습니다. 딱 세 칸이면 됩니다.',
      control('1번에 준비해 둔 괭이를 들어 보세요. 가까운 밭 세 칸을 하나씩 좌클릭해서 흙을 뒤집어 주시겠어요?', '아래에서 괭이를 고르세요. 피니 발밑에서 한 칸 안쪽의 밭을 손끝으로 세 칸만 쓸어 보시겠어요?')
    ],
    sowing: s => [
      '피니안|세바스찬 씨! 이만큼이면 돼요?',
      '네, 흙이 잘 풀렸군요. 이번에는 ' + seedLocation(s) + ' 순무 씨앗을 꺼내세요. 방금 간 세 칸에 한 알씩 심어 주시겠습니까?',
      control('피니안|한 칸에 한 알씩…… 아까처럼 흙을 좌클릭하면 되는 거죠?', '피니안|한 칸에 한 알씩…… 씨앗 봉투를 고르고 방금 간 흙을 톡톡 누르면 되죠?')
    ],
    watering: () => [
      '피니안|씨앗이 너무 작아서 흙을 덮으니까 잘 안 보여요.',
      '흙 위에 씨앗 자국이 남았지요? 물뿌리개를 들고 방금 심은 세 칸을 ' + control('좌클릭해', '손끝으로 쓸어') + ' 물을 주세요.',
      '물뿌리개에는 서른 칸에 줄 만큼 물이 들어 있습니다. 물이 떨어지면 물뿌리개를 든 채 연못이나 분수 물받이 앞에서 ' + control('우클릭(X)을', '‘사용’을') + ' 누르세요. 다시 가득 채워집니다.',
      '피니안|세 칸에 골고루! 내일 아침에 보러 올게요~!'
    ],
    reporting: () => [
      '피니안|다 됐다! 세바스찬 씨, 이쪽 좀 봐 주세요!',
      '잘하셨습니다. 그럼 이쪽으로 와서 ' + control('저를 우클릭해 보세요.', '저를 향해 ‘사용’을 눌러 보세요.') + ' 오늘 하신 일을 장부에 적어 두겠습니다.',
      '의뢰 목록에서 ‘밭 준비’를 열고 ‘완료 보고하기’를 고르세요. 다음에 쓸 씨앗도 챙겨 드리겠습니다.'
    ],
    // 첫 보고와 함께 창고까지 안내하고, 다음 두 날에 출하와 꽃 부탁을 마친다.
    shop: s => [
      '씨앗은 밭 남쪽 작업대 옆 물품 창고에서 삽니다. 창고 앞에서 ' + control('X를', '‘사용’을') + ' 누르세요.',
      `지금 정원 예산은 ${coin(number(s.gold))}입니다. 첫 납품할 순무가 모자랄 것 같으면 조금 더 심어 두세요. 산 물건은 ${control('E를 눌러 가방에서', '수첩을 열어 가방에서')} 볼 수 있습니다.`,
      '씨앗은 계절마다 바뀝니다. 봉투에 적힌 수확 시기도 확인하세요.'
    ],
    shipping: s => [
      '피니, 밭 오른쪽의 출하 상자가 보이시지요? 팔 물건을 여기에 넣어 두면 다음 날 아침에 대금이 정원 예산에 들어옵니다.',
      s.quests?.firstHarvest ? '납품할 몫은 따로 챙겨 두셨겠지요? 나머지만 상자에 넣으세요.' : '순무가 다 자라면 첫 납품에 쓸 세 개는 제게 가져오세요. 상자에는 남은 것만 넣으시면 됩니다.',
      '참고로 제가 밖에 나와 있는 이유는 당신이 사고를 치지 않나 감시하기 위해서입니다.',
      s.day < 3 ? '내일은 응접실에 쓸 꽃을 부탁드리겠습니다.' : '다음은 응접실에 쓸 꽃입니다.'
    ],
    bed: s => [
      '피니, 오늘 일은 여기까지입니다. 해가 지면 저택 3층 사용인실 침대에서 쉬세요. 물 준 순무는 밤사이 자랍니다.',
      '해가 지기 전까지는 저택을 한 바퀴 돌며 인사라도 하고 오세요. 그릇은 만지지 마시고요.',
      '내일은 출하 상자 쓰는 법을 알려 드리겠습니다.'
    ],
    orchard: s => [
      s.flags?.orchardUnlocked ? '피니, 남쪽 과수원에 여섯 자리를 마련해 두었습니다. 사과나무와 배나무 중 마음에 드는 묘목을 심어도 됩니다.' : '피니, 새 일에 조금 더 익숙해지면 남쪽 과수원도 맡기겠습니다. 목재와 돌을 모아 오시면 여섯 자리를 마련해 두지요. 그동안 심을 묘목도 골라 두세요.',
      '사과나무도 배나무도, 심은 후 7일이면 첫 열매를 맺습니다. 그 뒤에는 3일마다 두 개씩 거두시면 됩니다.',
      '어느 자리에 어떤 나무를 심을지는 피니에게 맡기겠습니다. ' + control('나무 자리를 우클릭하면', '나무 자리 앞에서 ‘사용’을 누르면') + ' 묘목을 고를 수 있습니다. 열매를 거둘 때도 마찬가지입니다.'
    ],
    report: () => [],
    morning: () => [],
    flowers: s => [
      '피니, 응접실 꽃병이 비어 있습니다. 화단의 장미가 피면 여섯 송이만 가져와 주시겠습니까? 의뢰로 적어 두지요.',
      '이제 밭은 피니에게 맡겨도 되겠군요.',
      '피니안|다음에 오시면 제가 기른 장미부터 보여 드릴게요!',
      // 사흘째: 뒷숲과 침입자(전투)도 이 자리에서 알려 준다. 이미 제압해 본 사람에게는 처음 듣는 것처럼 말하지 않는다.
      ...(number(s?.stats?.enemiesDefeated) > 0 ? [
        '뿌리째 들고 오지만 않으면 됩니다. ……그러고 보니 뒷숲의 침입자를 벌써 제압했다고 들었습니다. 숲의 나무는 몇 그루나 남았습니까.',
        '피니안|……거의 다요!'
      ] : [
        '뿌리째 들고 오지만 않으면 됩니다. ……그러고 보니 피니, 요즘 뒷숲을 통해 수상한 자들이 숨어든다더군요.',
        '피니안|수상한 사람이요? 제가 가서 인사하고 올게요!',
        '인사는 필요 없습니다. 보이는 대로 제압하세요. 피니라면 맨손으로도 충분할 겁니다.',
        control('J 키로 치고, 스페이스 키로 피하면 됩니다. 세 번 연달아 치면 마지막 한 방이 크게 들어갑니다.', '공격 버튼으로 치고, 회피 버튼으로 피하면 됩니다. 세 번 연달아 치면 마지막 한 방이 크게 들어갑니다.'),
        '피니안|네! 살살 할게요! ……살살이 어느 정도였죠?',
        '숲의 나무가 남아 있는 정도입니다.'
      ]),
      '그럼 저는 이만 도련님을 모시러 가 보겠습니다.',
      '피니안|네! 다녀오세요, 세바스찬 씨!'
    ],
    // 꽃 부탁을 이미 들은 예전 세이브용: 세바스찬에게 말을 걸면 뒷숲 이야기만 따로 듣는다(침입자를 제압한 적이 있으면 건너뜀).
    woods: () => [
      '피니, 요즘 뒷숲을 통해 수상한 자들이 숨어든다더군요.',
      '피니안|수상한 사람이요? 제가 가서 인사하고 올게요!',
      '인사는 필요 없습니다. 보이는 대로 제압하세요. 피니라면 맨손으로도 충분할 겁니다.',
      control('J 키로 치고, 스페이스 키로 피하면 됩니다. 세 번 연달아 치면 마지막 한 방이 크게 들어갑니다.', '공격 버튼으로 치고, 회피 버튼으로 피하면 됩니다. 세 번 연달아 치면 마지막 한 방이 크게 들어갑니다.'),
      '피니안|네! 살살 할게요! ……살살이 어느 정도였죠?',
      '숲의 나무가 남아 있는 정도입니다.',
    ],
    // 2일째부터 사용인들이 저마다 맡은 일을 알려 준다. 그 사람에게 말을 걸면 듣는다.
    tools: () => [
      '피니, 연장 좀 보자. 자루가 또 손바닥에 쓸리지? 마침 작업대를 손봐 놨어.',
      '피니안|농기구도 고칠 수 있어요?',
      '그럼! 뒤뜰 정원에 있는 농기구 작업대에서 ‘도구 개량’을 골라 봐.',
      '괭이에는 목재랑 철이, 물뿌리개에는 철이랑 식물 섬유가 필요해. 돈도 좀 들지.',
      '괭이는 한 번 손보면 두 칸, 두 번 손보면 세 칸씩 갈 수 있어. 물뿌리개는 물을 더 많이 담을 수 있고.',
      '목재는 뒤뜰 남서쪽, 식물 섬유는 연못 아래 풀밭에서 모으면 돼. 철은 뒷숲에서 구할 수 있어.',
      '연습 삼아 목재 다섯 개만 가져와 볼래? 의뢰로 적어 둘게.',
      '피니안|네! 금방 모아 올게요!',
      '아, 그리고 스네이크가 목장 일을 알려 준대. 내일쯤 찾아가 봐.'
    ],
    fishing: s => [
      '호호호. 피니 군, 마침 잘 오셨습니다. 오늘은 낚시를 가르쳐 드리지요.',
      ...(s.content?.rod ? [] : ['호호호. 선대 백작님의 낚싯대입니다. 오늘부터 피니 군이 쓰시지요.', '피니안|우와, 낚싯대다! 그런데 저, 낚시는 해 본 적이 없어요……!']),
      '호호호. 어렵지 않습니다. 뒤뜰 연못가에서 물을 바라보고 ' + control('X를', '‘사용’을') + ' 누르면 찌를 던집니다.',
      '호호호. 찌가 흔들리면 한 번 누르세요. 꾹 누르면 초록 칸이 올라가고, 떼면 내려갑니다.',
      '호호호. 물고기를 초록 칸 안에 두세요. 밤이나 비가 올 때는 다른 물고기도 잡힌답니다.',
      '호호호. 첫 의뢰로 붕어 한 마리를 낚아 주시겠습니까?'
    ],
    ranch: () => [   // 비용은 실제 값(balance.js가 바꾼 값)을 그대로 읽는다
      '피니, 목장 일 알려 줄게. 지금 목장 터는 비어 있어, 라고 오스카가 말했어.',
      '먼저 닭장이 있어야 해. 닭장은 내가 지을게. 피니는 돈이랑 재료만 가져와, 라고 에밀리가 말했어.',
      `닭장을 지으려면 ${coopCost()}가 필요해. 모으는 데 시간이 걸리니 천천히 해도 돼. 다 모이면 나한테 줘. 뒤뜰 남동쪽 목장 터에 지을게, 라고 단이 말했어.`,
      '닭장이 생기면 닭을 들여. ' + control('일지의 농장 메뉴에서 목장을 열면', '수첩에서 목장을 열면') + ' 살 수 있어, 라고 괴테가 말했어.',
      `닭은 한 마리 ${henPrice()}이고 네 마리까지야, 라고 키츠가 말했어.`,
      '먹이는 식물 섬유야. 닭 한 마리에 하루 하나씩. 닭장 문 앞에서 ' + control('X를', '‘사용’을') + ' 누르면 줘, 라고 워즈워스가 말했어.',
      '닭 곁에서 ' + control('X를', '‘사용’을') + ' 누르면 쓰다듬어. 먹이를 먹은 닭은 다음 날 아침에 달걀을 낳아, 라고 브론테가 말했어.',
      '날마다 먹이 주고 쓰다듬으면 애정이 올라. 애정이 높으면 큰 달걀이 나와, 라고 와일드가 말했어.',
      '피니안|동물들한테 이름을 지어 줘도 돼요?',
      '……응. 이름을 불러 주면 좋아해. 그럼 첫 부탁. 닭장 지을 재료부터 모아 줘, 라고 에밀리가 말했어.'
    ]
  };
  const LESSON_NPC = { tools: 'bard', fishing: 'tanaka', ranch: 'snake', woods: 'sebastian' };
  const LESSON_TITLE = { tools: '바르도의 농기구 손질', fishing: '타나카의 낚시 교실', ranch: '스네이크의 목장 일', woods: '세바스찬의 뒷숲 순찰' };

  function start(s) {
    if (!s || typeof s !== 'object' || Object.hasOwn(s, 'tutorial')) return false;
    const worked = Object.entries(record(s.stats)).some(([id, amount]) => id !== 'daysPlayed' && number(amount) > 0);
    if (s.day !== 1 || s.flags?.introSeen || worked || Object.values(record(s.quests)).some(Boolean)) return false;
    s.tutorial = { enabled: true, seen: {} };
    return true;
  }

  // 이 날 이전에는 그 안내를 하지 않는다(그 사이 창을 열면 그냥 열린다).
  const LESSON_DAY = { shop: 1, shipping: 2, flowers: 3, woods: 3, morning: 2, fishing: 2, tools: 3, ranch: 4 };
  const NPC_ORDER = ['fishing', 'tools', 'ranch', 'woods'];
  const DAY_ORDER = ['shop', 'shipping', 'flowers'];
  function explain(s, id) {
    const tutorial = enabled(s);
    if (!tutorial || !Object.hasOwn(lessons, id) || hasSeen(tutorial, id)) return null;
    if (number(s.day) < (LESSON_DAY[id] || 0)) return null;
    if (DAY_ORDER.includes(id) && id !== nextGuide(s)) return null;
    if (id === 'bed' && s.day !== 1) return null;
    if ((DAY_ORDER.includes(id) || id === 'bed') && !s.quests?.prepare) return null;
    const lines = lessons[id](s);
    markSeen(tutorial, id); if (id === 'flowers') markSeen(tutorial, 'woods');
    return lines;
  }

  // 구버전의 lessonDay는 이전 일정이므로 참조하지 않는다. 본 안내는 반복하지 않는다.
  const guiding = s => !!enabled(s) && !hasSeen(s.tutorial, 'flowers');
  const inGarden = s => number(s.day) <= 3 && (guiding(s) || (s.day === 1 && !s.flags?.introSeen && !s.tutorial));
  const nextGuide = s => guiding(s) && DAY_ORDER.find(k => !hasSeen(s.tutorial, k));
  const shopTourDue = s => s.day === 1 && s.mapId === 'garden' && s.quests?.prepare && nextGuide(s) === 'shop';
  function intro(s) { return explain(s, 'intro'); }

  const stages = [
    { id: 'sowing', after: 'tilled', completed: 'planted' },
    { id: 'watering', after: 'planted', completed: 'watered' },
    { id: 'reporting', after: 'watered' }
  ];
  function poll(s) {
    const tutorial = enabled(s);
    if (!tutorial || s.mapId !== 'garden') return null;
    for (const stage of stages) {
      if (hasSeen(tutorial, stage.id)) continue;
      if (s.quests?.prepare || stage.completed && number(s.stats?.[stage.completed]) >= 3) {
        markSeen(tutorial, stage.id);
        continue;
      }
      if (number(s.stats?.[stage.after]) < 3) return null;
      return { id: stage.id, lines: explain(s, stage.id) };
    }
    if (!s.quests?.prepare || !guiding(s)) return null;
    const id = nextGuide(s);
    if (id && number(s.day) >= LESSON_DAY[id]) return { id, lines: explain(s, id) };
    if (s.day === 1 && !hasSeen(tutorial, 'bed')) return { id: 'bed', lines: explain(s, 'bed') };
    return null;
  }

  // 2일째부터 타나카(낚시), 3일째부터 바르도(농기구), 4일째부터 스네이크(목장). 세바스찬 안내와는 따로, 사용인 안내는 하루에 하나.
  function npcLessonDue(s, npc) {
    const tutorial = enabled(s); if (!tutorial || !s.quests?.prepare) return '';
    const id = Object.keys(LESSON_NPC).find(k => LESSON_NPC[k] === npc);
    if (!id || hasSeen(tutorial, id)) return '';
    if (id === 'woods' && (!hasSeen(tutorial, 'flowers') || number(s.stats?.enemiesDefeated) > 0)) return '';
    const day = number(s.day);
    return day >= LESSON_DAY[id] && number(tutorial.npcLessonDay) !== day ? id : '';
  }
  function npcLessonId(s) {
    const tutorial = enabled(s); if (!tutorial || !s.quests?.prepare) return '';
    const left = NPC_ORDER.filter(k => !hasSeen(tutorial, k) && !(k === 'woods' && (!hasSeen(tutorial, 'flowers') || number(s.stats?.enemiesDefeated) > 0)));
    return left.find(k => npcLessonDue(s, LESSON_NPC[k])) || left.sort((a, b) => LESSON_DAY[a] - LESSON_DAY[b])[0] || '';
  }
  function lessonFor(s, npc) {
    const id = npcLessonDue(s, npc); if (!id) return null;
    const lines = explain(s, id); if (!lines) return null;
    enabled(s).npcLessonDay = number(s.day);
    if (id === 'fishing') window.Household?.acceptFirstFish?.(s);
    return { id, lines, title: LESSON_TITLE[id] };
  }
  const lessonSeen = (s, id) => { const t = enabled(s); return !!t && hasSeen(t, id); };

  // 일지에 보여 줄 다음 안내: 오늘 받을 수 있으면 '오늘', 아니면 '내일'.
  const TOPIC = { shop: '물품 창고에서 씨앗 사는 법', shipping: '출하 상자 쓰는 법', flowers: '응접실 꽃 부탁',
    tools: '뒤뜰 정원 작업대에서 농기구를 개량하는 법', fishing: '낚시하는 법', ranch: '목장 일', woods: '뒷숲 순찰' };
  const WHO = { tools: ['바르도'], fishing: ['타나카 씨'], ranch: ['스네이크'], woods: ['세바스찬'] };
  function upcoming(s) {
    const tutorial = enabled(s); if (!tutorial || !s.quests?.prepare) return '';
    const id = nextGuide(s);
    if (id) {
      const today = number(s.day) >= LESSON_DAY[id];
      if (id === 'flowers') return today ? '오늘은 세바스찬이 뒤뜰에서 응접실 꽃을 부탁합니다.' : '내일은 세바스찬이 응접실 꽃을 부탁합니다.';
      return today ? `오늘은 세바스찬이 뒤뜰에서 ${TOPIC[id]}을 알려 줍니다.` : `내일은 세바스찬이 ${TOPIC[id]}을 알려 줍니다.`;
    }
    const next = npcLessonId(s); if (!next) return '';
    const [who] = WHO[next], subj = who + (who.endsWith('씨') ? '가' : (/[가-힣]$/.test(who) && (who.charCodeAt(who.length - 1) - 0xac00) % 28 ? '이' : '가'));
    const today = !!npcLessonDue(s, LESSON_NPC[next]);
    return today ? `오늘은 ${subj} ${TOPIC[next]}을 알려 줍니다. ${control('지도(M)', '수첩의 지도')}에서 ${who}${/씨$/.test(who) ? '를' : (who.charCodeAt(who.length - 1) - 0xac00) % 28 ? '을' : '를'} 찾아가 보세요.` : `곧 ${subj} ${TOPIC[next]}을 알려 줍니다.`;
  }
  // Do not advance a lesson by opening a menu. Derive the guide from the current save.
  function firstWeek(s) {
    if (!enabled(s)) return null;
    const step = (title, detail, tool) => ({ title, detail, tool });
    if (!s.quests.prepare) {
      for (const [stat, name, tool, text] of [
        ['tilled','밭 갈기','hoe','괭이로 가까운 밭 세 칸을 갈아 주세요.'],
        ['planted','씨앗 심기','seed','순무 씨앗 봉투를 고르고 갈아 둔 세 칸에 심으세요.'],
        ['watered','물 주기','water','물뿌리개로 씨앗을 심은 세 칸에 물을 주세요.']
      ]) {
        const n=number(s.stats[stat]);
        if (n<3) return step(name+' '+n+'/3',text,tool);
      }
      return step('밭 준비 보고','세바스찬에게 말을 걸고 의뢰에서 밭 준비를 보고하세요.');
    }
    if (!s.quests.firstHarvest) {
      const held=number(s.inventory.turnip);
      if (held>=3) return step('순무 납품','세바스찬에게 순무 세 개를 건네세요.');
      const rows=s.plots.filter(p=>p.crop==='turnip'), days=F.CROPS.turnip.days;
      if (rows.some(p=>p.growth>=days)) return step('순무 수확',control('다 자란 순무를 우클릭하세요.', '다 자란 순무를 바라보고 ‘사용’을 누르세요.')+' 세 개는 납품용으로 남겨 두세요.');
      if (rows.length+held<3) return step('순무 더 심기',s.inventory.turnip_seed?'순무 세 개를 납품할 수 있도록 더 심어 주세요.':'밭 남쪽 물품 창고에서 순무 씨앗을 사세요.',s.inventory.turnip_seed?'seed':null);
      const dry=rows.filter(p=>!F.plotWet(s,p)).length;
      if (dry && s.weather!=='rain') return step('순무 물 주기','마른 순무밭 '+dry+'칸에 물을 주세요.','water');
      if (s.day===1 || s.minutes>=1080) return step('오늘 물 주기 끝','밤이 되면 저택 3층 피니의 침대에서 쉬세요. 순무는 밤사이 자랍니다.');
    }
    if (s.day > 3) return null;   // 그날의 일반 안내는 튜토리얼 사흘 동안만. 순무 수확·납품 안내(위)는 끝낼 때까지 나온다.
    const plan=[
      null, ['첫날 마무리','씨앗은 밭 남쪽 물품 창고에서 살 수 있습니다. 밤에는 저택 3층 피니의 침대에서 쉬세요.'],
      ['출하 상자','순무는 아직 자라는 중입니다. 낚은 물고기나 주운 것을 밭 오른쪽 출하 상자에 넣어 보세요.'],
      ['응접실 꽃','화단에서 장미 여섯 송이를 길러 세바스찬에게 가져다주세요. 위치는 지도에서 확인하세요.'],
    ];
    if (s.day === 3 && hasSeen(s.tutorial, 'woods') && !number(s.stats?.enemiesDefeated)) return { ...step('뒷숲 둘러보기', '저택 앞 돌길 동쪽 끝의 뒷숲에서 침입자 한 명을 제압해 보세요.'), general: true };
    return { ...step(...plan[s.day]), general: true };   // 그날의 일반 안내: 의뢰 카드 설명으로는 쓰지 않는다
  }
  window.GardenTutorial = { touch, firstWeek, start, intro, guiding, inGarden, shopTourDue, opening:()=>lessons.intro(), poll, explain, upcoming, lessonFor, npcLessonDue, lessonSeen, NIGHT_LINE };
})();
