(function () {
  'use strict';
  const F = window.FarmModel;
  const NIGHT_LINE = '피니. 들어가서 잘 시간입니다.';
  const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const enabled = s => record(s?.tutorial).enabled === true ? s.tutorial : null;
  const hasSeen = (tutorial, id) => record(tutorial.seen)[id] === true;
  const markSeen = (tutorial, id) => { tutorial.seen = { ...record(tutorial.seen), [id]: true }; };
  const number = value => Number.isFinite(+value) ? Math.max(0, Math.floor(+value)) : 0;

  // These conversations belong to this farming AU. The module changes only its
  // own seen flags; the caller displays one dialogue and saves the game once.
  const lessons = {
    intro: () => [
      '피니, 팬텀 사에서 식품 사업을 시작합니다. 영지에도 없고 상회에서도 제때 구해 주기 어려운 희귀 품종은 우리 밭에서 직접 길러 볼 생각입니다.',
      '제가 기르면 편하겠지요. 하지만 우리 집에 정원사가 있는데 그 일을 제가 해서야 되겠습니까? 여러 가지 배울 겸, 피니가 한번 길러 보시겠어요?',
      '피니안|에~ 밭인가요? 꽃이랑은 또 다르잖아요. 제가 잘할 수 있을까요?',
      '그럼요. 할 수만 있어서야 곤란하지요. 잘하셔야 합니다. 당신은 정원사잖아요?',
      '피니안|네, 힘내 볼게요—!!',
      '여기 180 G입니다. 도련님께서 승인하신 정원 예산이지요. 다음에 어떤 씨앗을 살지는 피니에게 맡기겠습니다.',
      '자, 오늘은 순무부터 시작하지요. ……피니, 울타리 끝까지 가실 것 없습니다. 딱 세 칸이면 됩니다.',
      '1번 괭이를 들어 보세요. 가까운 밭 세 칸을 하나씩 좌클릭해서 흙을 뒤집어 주시겠어요?'
    ],
    sowing: () => [
      '피니안|세바스찬 씨! 이만큼이면 돼요?',
      '네. 흙도 잘 풀렸군요. 이번엔 3번 씨앗을 들어 보세요. 방금 간 세 칸에 순무 씨앗을 한 알씩 심어 주시겠어요?',
      '피니안|한 칸에 한 알씩…… 아까처럼 흙을 좌클릭하면 되는 거죠?'
    ],
    watering: () => [
      '피니안|씨앗이 너무 작아서 흙을 덮으니까 하나도 안 보여요.',
      '괜찮습니다. 싹이 트면 어디 심었는지 보일 테니까요. 이제 2번 물뿌리개를 들고, 방금 심은 세 칸을 좌클릭해 물을 주세요.',
      '피니안|세 칸에 골고루요. 내일 아침에 보러 와야지!'
    ],
    reporting: () => [
      '피니안|다 됐다! 세바스찬 씨, 이쪽 좀 봐 주세요!',
      '잘하셨습니다. 그럼 이쪽으로 와서 저를 우클릭해 보세요. 오늘 하신 일을 장부에 적어 두지요.',
      '의뢰 목록에서 ‘밭 준비’를 열고 ‘완료 보고하기’를 고르시면 됩니다. 다음에 쓸 씨앗도 챙겨 드리지요.'
    ],
    shop: s => [
      '피니, 씨앗과 식량은 밭 왼쪽 위의 물품 창고에서 구입할 수 있습니다.',
      `지금 쓸 수 있는 정원 예산은 ${number(s.gold)} G입니다. 납품에 필요한 몫을 확인하고, 어떤 씨앗부터 살지는 피니가 정하세요.`,
      '남쪽 화단에 심을 장미 씨앗도 이곳에 있습니다.'
    ],
    shipping: s => [
      '피니, 밭 오른쪽에 있는 것이 출하 상자입니다. 팔 물건을 넣으면 다음 날 아침에 정원 예산으로 들어옵니다.',
      s.quests?.firstHarvest ? '납품 의뢰에 필요한 몫을 따로 남긴 뒤 나머지를 넣어 주세요.' : '첫 납품에 쓸 순무 세 개는 따로 남겨 두세요. 그 순무는 제게 가져오시면 됩니다.',
      '출하할 수량과 예상 금액을 확인하고 넣으세요.'
    ],
    bed: () => [
      '피니, 오늘 일을 마쳤으면 저택 3층 침대에서 쉬세요.',
      '물을 준 작물은 밤사이 하루만큼 자랍니다. 물을 주지 않은 날에는 자라지 않으니 들어오기 전에 확인해 주세요.',
      '잠을 자면 HP와 RP가 회복되고, 다음 날 출하 대금도 정산됩니다.'
    ],
    orchard: s => [
      s.flags?.orchardUnlocked ? '피니, 남쪽 과수원의 여섯 자리를 사용할 수 있게 됐습니다. 사과나무나 배나무 묘목을 심으세요.' : '피니, 과수원 시작 업무를 보고하면 남쪽의 여섯 자리를 사용할 수 있습니다. 이곳에는 씨앗 대신 나무 묘목을 심습니다.',
      '사과나무와 배나무는 심은 뒤 7일이 지나면 열매를 맺고, 이후에는 3일마다 두 개씩 수확할 수 있습니다.',
      '어떤 나무를 어느 자리에 심을지는 피니가 정하세요. 나무 자리에서 우클릭하면 묘목을 고르거나 수확할 수 있습니다.'
    ],
    report: () => [
      '피니, 밭 준비 보고는 받았습니다. 추가 예산과 씨앗을 챙기세요.',
      '가방은 E로 열 수 있습니다. 처음에는 20칸이고, 정원 작업대에서 30칸, 마지막에는 40칸으로 늘릴 수 있습니다.',
      '첫 수확에서는 순무 세 개를 남겨 제게 가져오세요. 그 뒤에 남은 수확물을 출하하시면 됩니다.'
    ],
    morning: s => [
      '피니, 아침입니다. 오늘도 밭부터 확인해 주세요.',
      s.weather === 'rain' ? '오늘은 비가 오니 물을 따로 줄 필요가 없습니다. 다 자란 작물은 우클릭으로 수확하세요.' : '밭의 작물에 물을 주고, 다 자란 것은 우클릭으로 거두세요.',
      '수확물은 납품할 몫과 팔 몫으로 나누세요. 마친 일은 제게 보고하시면 됩니다.'
    ],
    flowers: () => [
      '피니, 이쪽이 남쪽 화단입니다. 장미를 기를 자리 24칸을 채소밭과 따로 마련했습니다.',
      '장미 씨앗은 이 화단에 심고, 채소와 허브는 채소밭에 심어 주세요.',
      '응접실에 낼 꽃이 필요합니다. 장미가 피면 납품할 몫을 남기고 제게 보고하세요.'
    ]
  };

  function start(s) {
    if (!s || typeof s !== 'object' || Object.hasOwn(s, 'tutorial')) return false;
    const worked = Object.entries(record(s.stats)).some(([id, amount]) => id !== 'daysPlayed' && number(amount) > 0);
    if (s.day !== 1 || s.flags?.introSeen || worked || Object.values(record(s.quests)).some(Boolean)) return false;
    s.tutorial = { enabled: true, seen: {} };
    return true;
  }

  function explain(s, id) {
    const tutorial = enabled(s);
    if (!tutorial || !Object.hasOwn(lessons, id) || hasSeen(tutorial, id)) return null;
    const lines = lessons[id](s);
    markSeen(tutorial, id);
    return lines;
  }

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
    if (s.quests?.prepare && !hasSeen(tutorial, 'flowers') && s.player?.x > 21 * F.TILE && s.player?.y > 28 * F.TILE) {
      return { id: 'flowers', lines: explain(s, 'flowers') };
    }
    return null;
  }

  window.GardenTutorial = { start, intro, opening:()=>lessons.intro(), poll, explain, NIGHT_LINE };
})();
