(function () {
  'use strict';
  const F = window.FarmModel;
  const NIGHT_LINE = '피니. 들어오세요. 이제 잘 시간입니다.';
  const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const enabled = s => record(s?.tutorial).enabled === true ? s.tutorial : null;
  const hasSeen = (tutorial, id) => record(tutorial.seen)[id] === true;
  const markSeen = (tutorial, id) => { tutorial.seen = { ...record(tutorial.seen), [id]: true }; };
  const number = value => Number.isFinite(+value) ? Math.max(0, Math.floor(+value)) : 0;

  // These conversations belong to this farming AU. The module changes only its
  // own seen flags; the caller displays one dialogue and saves the game once.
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
      '여기 £180입니다. 도련님께서 승인하신 정원 예산이지요. 다음에 어떤 씨앗을 살지는 피니에게 맡기겠습니다.',
      '자, 오늘은 순무부터 시작해 볼까요. ……피니, 울타리 끝까지 가실 것 없습니다. 딱 세 칸이면 됩니다.',
      '1번에 준비해 둔 괭이를 들어 보세요. 가까운 밭 세 칸을 하나씩 좌클릭해서 흙을 뒤집어 주시겠어요?'
    ],
    sowing: () => [
      '피니안|세바스찬 씨! 이만큼이면 돼요?',
      '네, 흙이 잘 풀렸군요. 이번에는 3번에 준비해 둔 순무 씨앗을 꺼내세요. 방금 간 세 칸에 한 알씩 심어 주시겠습니까?',
      '피니안|한 칸에 한 알씩…… 아까처럼 흙을 좌클릭하면 되는 거죠?'
    ],
    watering: () => [
      '피니안|씨앗이 너무 작아서 흙을 덮으니까 하나도 안 보여요.',
      '괜찮습니다. 싹이 트면 어디에 심었는지 금세 알 수 있습니다. 이제 2번 물뿌리개를 들고 방금 심은 세 칸을 좌클릭해 물을 주세요.',
      '피니안|세 칸에 골고루! 내일 아침에 보러 올게요~!'
    ],
    reporting: () => [
      '피니안|다 됐다! 세바스찬 씨, 이쪽 좀 봐 주세요!',
      '잘하셨습니다. 그럼 이쪽으로 와서 저를 우클릭해 보세요. 오늘 하신 일을 장부에 적어 두겠습니다.',
      '의뢰 목록에서 ‘밭 준비’를 열고 ‘완료 보고하기’를 고르세요. 다음에 쓸 씨앗도 챙겨 드리겠습니다.'
    ],
    shop: s => [
      '피니, 씨앗이나 식량이 필요하면 밭 남쪽, 농기구 작업대 옆의 물품 창고에 들르세요.',
      `지금 쓸 수 있는 정원 예산은 ${coin(number(s.gold))}입니다. 납품할 작물이 무엇인지만 먼저 살펴보세요. 어떤 씨앗부터 살지는 피니에게 맡기겠습니다.`,
      '저택 오른쪽 화단에 심을 장미 씨앗도 이곳에 있습니다.'
    ],
    shipping: s => [
      '피니, 밭 오른쪽의 상자가 보이시지요? 팔 물건을 여기에 넣어 두면 다음 날 아침에 대금이 정원 예산에 들어옵니다.',
      s.quests?.firstHarvest ? '납품할 몫은 따로 챙겨 두셨겠지요? 나머지만 상자에 넣으세요.' : '첫 납품에 쓸 순무 세 개는 제게 가져오세요. 상자에는 남은 것만 넣으시면 됩니다.',
      '넣기 전에 수량과 예상 금액도 확인해 주시겠어요?'
    ],
    bed: s => [
      ...(s?.mapId === 'hall3' ? [] : ['피니, 오늘 일을 마치셨으면 사용인실 침대에서 쉬세요. 저택 3층으로 올라가는 길은 기억하시죠?']),
      '물을 준 작물은 밤사이 자랍니다. 물을 못 먹은 작물은 내일도 그대로일 테니, 들어오기 전에 한 번 살펴보세요.',
      '한숨 자고 나면 체력과 기력도 회복됩니다. 출하 대금은 내일 아침에 정산해 두겠습니다.'
    ],
    orchard: s => [
      s.flags?.orchardUnlocked ? '피니, 남쪽 과수원에 여섯 자리를 마련해 두었습니다. 사과나무와 배나무 중 마음에 드는 묘목을 심어도 됩니다.' : '피니, 과수원 시작 업무를 보고하면 남쪽의 여섯 자리를 쓰실 수 있습니다. 과수원에 심을 묘목도 골라 두세요.',
      '사과나무도 배나무도, 심은 후 7일이면 첫 열매를 맺습니다. 그 뒤에는 3일마다 두 개씩 거두시면 됩니다.',
      '어느 자리에 어떤 나무를 심을지는 피니에게 맡기겠습니다. 나무 자리를 우클릭하면 묘목을 고를 수 있습니다. 열매를 거둘 때도 마찬가지입니다.'
    ],
    report: () => [
      '피니, 밭 준비는 장부에 적어 두었습니다. 여기, 약속한 추가 예산과 씨앗입니다.',
      '가방은 E로 열어 보세요. 가방이 비좁아지면 메이린에게 부탁하세요. 요즘 바느질을 연습하는 것 같더군요.',
      '순무를 처음 거두면 납품할 몫으로 세 개만 제게 가져다주시겠어요? 나머지는 출하하셔도 좋습니다.'
    ],
    morning: s => [
      '좋은 아침입니다, 피니. 밭에는 벌써 다녀오셨습니까?',
      s.weather === 'rain' ? '오늘은 비가 오니 따로 물을 줄 필요가 없습니다. 다 자란 작물만 우클릭해서 거두세요.' : '우선 밭에 물을 주세요. 다 자란 작물은 우클릭해서 거두시면 됩니다.',
      '납품할 몫부터 챙기고 나머지를 출하하세요. 일을 마치면 제게 와 주시겠습니까?'
    ],
    flowers: () => [
      '피니, 이쪽이 저택 오른쪽 화단입니다. 장미를 기르실 수 있게 스물네 칸을 따로 마련해 두었습니다.',
      '장미 씨앗은 이 화단에 심으세요. 채소와 허브는 지금처럼 채소밭에 심어 주세요.',
      '응접실에 꽂을 장미가 필요합니다. 꽃이 피면 납품할 몫을 남겨 두고 제게 알려 주세요.'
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
    // 첫 보고를 마치면 잠자리 안내를 뒤뜰에서 미리 듣는다(침대 앞에서 다시 나오지 않는다).
    if (s.quests?.prepare && !hasSeen(tutorial, 'bed')) return { id: 'bed', lines: explain(s, 'bed') };
    const [x,y,w,h] = F.GARDEN_BEDS.flowers, px=s.player.x/F.TILE, py=s.player.y/F.TILE;
    if (s.quests?.prepare && !hasSeen(tutorial, 'flowers') && px>=x-1.5 && px<x+w+1.5 && py>=y-1.8 && py<y+h+1.5) {
      return { id: 'flowers', lines: explain(s, 'flowers') };
    }
    return null;
  }

  window.GardenTutorial = { start, intro, opening:()=>lessons.intro(), poll, explain, NIGHT_LINE };
})();
