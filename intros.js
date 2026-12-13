/* 새 시스템 소개 이벤트.
 * 1~5단계에서 생긴 기능이 열리면, 담당 인물이 있는 방에 들어갔을 때 짧은 장면으로 알려 준다(스타듀밸리의 편지·장면처럼).
 * game.js의 '방에 들어가면 저절로' 흐름이 제목이 '안내 · '로 시작하는 장면을 자동으로 튼다. 한 번 본 안내는 다시 나오지 않고,
 * 일지 → 이야기에서 다시 볼 수는 없지만 각 기능의 창에 설명이 남아 있다.
 * 저장: content.intros { id: 본 날 } */
(() => {
  const F = window.FarmModel, G = window.GardenContent;
  if (!F || !G?.extend) return;
  const { rec, ok } = G._;
  const L = (speaker, text) => ({ speaker, text });
  const me = t => L('finnian', t);
  const INTROS = [
    { id: 'field', npc: 'sebastian', title: '남쪽 개간지', when: s => !!s.flags?.fieldOpen, hint: '뒤뜰 남쪽 담장의 문 → 남쪽 개간지 · 빈 잔디에 괭이를 쓰면 밭이 됩니다.', lines: [
      L('sebastian', '피니, 뒤뜰 남쪽 담장에 문을 하나 냈습니다. 그 너머 빈 땅은 오늘부터 피니의 담당입니다.'),
      me('우와, 저기 전부요? 잡초랑 돌이 엄청 많던데요!'),
      L('sebastian', '치우면서 넓히면 됩니다. 빈 잔디에 괭이를 쓰면 밭이 됩니다. 사흘 넘게 비워 둔 밭은 다시 잔디로 돌아가니 주의하시고요.'),
      L('sebastian', '……그리고 큰 바위는 괭이로 치세요. 맨손으로 들어서 담장 너머로 던지지 말고요.'),
      me('아, 어제 그거 보셨어요?')] },
    { id: 'edit', npc: 'sebastian', title: '정원 편집 모드', when: s => !!s.flags?.fieldOpen && s.day >= 9 && !!s.content?.intros?.field, hint: 'B 키 · 편집 모드(뒤뜰·남쪽 개간지). 1 놓기 · 2 옮기기 · 3 거두기 · Ctrl+Z 되돌리기. 켜 있는 동안 시간이 멈춥니다.', lines: [
      L('sebastian', '피니, 상자와 기계를 아무 데나 두는 버릇은 오늘로 끝냅시다. 어제는 현관 앞에 상자가 있더군요.'),
      me('거기가 제일 가까워서요……'),
      L('sebastian', 'B를 누르면 정원 배치를 바꿀 수 있습니다. 1로 놓고, 2로 옮기고, 3으로 거둡니다. 잘못 놓으면 Ctrl+Z로 되돌리세요.'),
      L('sebastian', '배치를 고르는 동안은 시간이 멈춥니다. 고민은 마음껏 하셔도 됩니다. 상자를 현관 앞에 두는 것만 빼고요.')] },
    { id: 'machines', npc: 'bard', title: '가공 기계', when: s => !!s.quests?.firstHarvest && s.day >= 6, hint: '작업대 → 가공 기계 만들기 · 편집 모드(B)로 놓기. 기계 앞에서 X로 재료를 맡기면 몇 시간 뒤 완성됩니다.', lines: [
      L('bard', '피니, 이거 봐. 작업대에서 잼 끓이는 기계를 만들 수 있대.'),
      me('잼이요? 바르도 씨가 끓이면 되잖아요.'),
      L('bard', '그게, 세바스찬이 나한테 잼 냄비 금지령을 내렸거든. 지난번에 냄비가 천장에 붙어서.'),
      L('bard', '기계는 불 조절을 알아서 해 줘. 작업대에서 만들고, B 눌러서 정원에 놓고, 재료 넣으면 몇 시간 뒤에 완성이야.'),
      L('bard', '……재미는 없어. 하나도 안 터지거든.')] },
    { id: 'machines2', npc: 'bard', title: '정말 안 터지는 기계', when: s => !!s.content?.intros?.machines && (+s.content?.machines?.ran || 0) >= 1, hint: '기계 앞에서 X · 「꺼내고 다시 맡기기」로 같은 일을 바로 이어서 맡길 수 있습니다.', lines: [
      me('바르도 씨! 기계 돌려 봤는데요, 진짜 하나도 안 터지더라고요!'),
      L('bard', '거봐, 내 말이 맞지? 연기도 안 나고 소리도 안 나.'),
      me('잼은 엄청 맛있게 나왔어요. 근데…… 조금 심심했어요.'),
      L('bard', '그치. 그럼 우리 둘이……'),
      me('(바르도 씨와 동시에) 한 번만 세게 돌려 볼까요?!'),
      L('bard', '(피니와 동시에) 한 번만 세게 돌려 볼까?!'),
      L('sebastian', '……다 들립니다, 두 분.'),
      L('bard', '……방금 그건 농담이야. 진짜야.')] },
    { id: 'flowers', npc: 'meyrin', title: '화단 만들기', when: s => !!s.quests?.receptionFlowers, hint: '편집 모드(B) → 화단 · 테두리와 크기를 골라 만들고, 화단 앞에서 X로 꽃을 심습니다. 다른 색 꽃을 곁에 심으면 새 색이 피기도 합니다.', lines: [
      L('meyrin', '피니 씨! 응접실 장미가 너무 예뻐서 도련님께서 꽃을 더 늘리라고 하셨습니다요!'),
      me('정말요? 그럼 화단을 새로 만들어야겠다!'),
      L('meyrin', '편집 모드에서 화단을 고르면 흙, 나무, 벽돌, 돌 테두리를 고를 수 있습니다요. 꽃은 화단 앞에서 심으면 됩니다요.'),
      L('meyrin', '빨간 장미랑 하얀 장미를 나란히 두면 분홍 장미가 피기도 한답니다요! 저는 그 사이에서 넘어져서 둘 다 꺾었지만요……')] },
    { id: 'seedbook', npc: 'ciel', title: '품종 개량과 종자 도감', when: s => !!s.quests?.pantryDelivery && s.day >= 12, hint: '가방에서 아이템을 고르면 품종 레벨이 보입니다. 일지 또는 가방 → 종자 도감에서 등록 종자를 살 수 있습니다.', lines: [
      L('ciel', '피니. 같은 당근이라도 밭마다 맛이 다르더군. 상회에서 품종 이야기를 하던데.'),
      me('좋은 포기에서 씨를 받으면 다음 해에 더 좋아져요! 씨앗 추출기를 쓰면 가끔 한 단계 올라가요.'),
      L('ciel', '품종 레벨이 높을수록 값도, 수확량도 오른다고 들었어. 레벨은 가방에서 아이템을 보면 나와.'),
      L('ciel', '좋은 품종이 나오면 종자 도감에 등록해 둬. 등록한 건 나중에 다시 살 수 있게 해 두지. ……그 도감, 흙 묻은 손으로 넘기지 말고.')] },
    { id: 'soil', npc: 'tanaka', title: '흙 돌보기', when: s => !!s.quests?.firstHarvest && s.day >= 16, hint: '같은 작물을 계속 심으면 흙이 지칩니다. 다른 작물을 번갈아 심거나 쉬게 하고, 비료(기름진 퇴비·성장·품질·수확량)를 쓰세요. 괭이를 든 채 밭을 보면 흙 상태가 보입니다.', lines: [
      L('tanaka', '호호호. 피니안 씨, 동쪽 밭에 순무만 세 번째로군요.'),
      me('순무가 제일 빨리 자라서요!'),
      L('tanaka', '흙도 같은 밥만 먹으면 질리지요. 다른 작물을 번갈아 심거나, 하루쯤 쉬게 두면 기운을 되찾습니다.'),
      L('tanaka', '퇴비통에서 비료도 만들 수 있습니다. 성장, 품질, 수확량. ……호호호, 저는 차를 마시겠습니다. 흙은 젊은 분께 맡기지요.')] },
    { id: 'orchard', npc: 'sebastian', title: '과수원 배치', when: s => !!s.quests?.orchardStart, hint: '과일나무 묘목은 정원 어디에나(다른 나무와 2칸 넘게 떨어진 곳) 심을 수 있고, 편집 모드에서 옮겨 심어도 나무가 그대로 자랍니다.', lines: [
      L('sebastian', '피니, 과수원 여섯 자리 말고도 나무를 심을 수 있게 했습니다. 다른 나무와 두 칸 넘게만 떨어뜨리세요.'),
      me('그럼 저택 앞에 사과나무를 쭉 심어도 돼요?'),
      L('sebastian', '도련님 창문을 가리지 않는 곳이라면요. 옮겨 심어도 나무는 그대로 자랍니다.'),
      L('sebastian', '단, 뿌리째 들고 뛰지는 마세요. 지난번 배나무는 정원을 세 바퀴 돌았습니다.')] },
    { id: 'ranch', npc: 'snake', title: '목장 관리', when: s => !!s.content?.ranch?.coop, hint: '목장 문 앞에서 X → 목장 관리. 동물 하나하나의 배고픔·기분·건강, 짝짓기와 부화기, 자동 급수기·수거기를 여기서 봅니다.', lines: [
      L('snake', '……피니. 닭들이 이름을 갖고 싶대, 라고 오스카가 말했어.'),
      me('이름이요? 그럼 한 마리씩 지어 줘야겠다!'),
      L('snake', '목장 문 앞에서 관리 창을 열면 한 마리씩 다 보여. 배고픈지, 기분이 어떤지, 아픈지, 라고 키츠가 말했어.'),
      L('snake', '같은 종끼리 짝을 지어 주면 새끼가 태어나. 알은 부화기에 넣고. ……괴테는 달걀이 자기 알인 줄 알아. 아니라고 말해 줘.')] },
    { id: 'missions', npc: 'ciel', title: '여왕의 번견 의뢰', when: s => (+s.stats?.enemiesDefeated || 0) >= 3, hint: '시엘에게 말을 걸어 「여왕의 번견 · 이번 주 의뢰」. 매주 토벌·미궁·보스·저택 습격 방어 의뢰가 옵니다. U 키로 돌 던지기(전투 숙련 3).', lines: [
      L('ciel', '피니. 뒷숲 침입자를 혼자 정리했다고 들었어.'),
      me('네! 담장 넘어오길래 담장 밖으로 다시 넘겨 줬어요!'),
      L('ciel', '……좋아. 앞으로 매주 일을 맡기지. 팬텀하이브는 여왕의 번견이야. 정원사라고 예외는 없어.'),
      L('ciel', '토벌, 숲 안쪽 조사, 저택 방어. 끝나면 나한테 보고해. 보수는 정원 예산으로 넣어 둘게. ……정원을 부수면서 싸우지만 마.')] },
    { id: 'maze', npc: 'sebastian', title: '검은 숲 미궁', when: s => !!s.flags?.mazeOpen, hint: '깊은 숲 동쪽 끝 → 검은 숲 미궁(20층). 5·10·15·20층에 보스, 보스를 쓰러뜨리면 계단과 상자가 열립니다. 5층마다 지름길. 흑철로 무기를 강화하세요(작업대).', lines: [
      L('sebastian', '피니, 깊은 숲 동쪽 끝의 돌계단 말입니다. 옛 수도원 터로 이어지는 길인데, 밀수단이 숨어들었다는군요.'),
      me('그 가시덤불 너머요? 제가 치워 버릴게요!'),
      L('sebastian', '안쪽은 층층이 이어진 미궁입니다. 다섯 층마다 우두머리가 길을 막고 있고요. 그 깊은 곳에서 나는 흑철로 무기를 강화할 수 있습니다.'),
      L('sebastian', '단, 해가 지기 전에 돌아오세요. 저녁 식사 전에 피니를 찾으러 미궁에 내려가는 일은 사양하겠습니다.')] },
    { id: 'biz', npc: 'ciel', title: '팬텀 사 식품 사업', when: s => !!s.quests?.rareTrial, hint: '서재의 업무 장부 → 팬텀 사 사업 장부. 주방에서 시제품 → 시식회 → 서재에서 보고 → 출시 → 생산 → 판매.', lines: [
      L('ciel', '백딸기 결과는 봤어. 팬텀 사에서 이걸로 식품 사업을 시작한다.'),
      me('제가 기른 딸기가 가게에 나가는 거예요?'),
      L('ciel', '그냥 딸기가 아니라 상품이 돼서. 주방에서 시제품을 만들고, 사용인들한테 시식회를 받고, 통과하면 나한테 보고해.'),
      L('ciel', '장부는 저 책상에 있어. 거래처, 재고, 매출 전부 거기 적혀. ……시식회에서 바르도 점수는 반만 믿어. 다 "불이 부족해"라고 할 테니까.')] }
  ];
  const BY = Object.fromEntries(INTROS.map(x => [x.id, x]));
  const st = s => { const c = s.content || (s.content = {}); if (!rec(c.intros)) c.intros = {}; return c.intros; };
  const due = (s, npc) => INTROS.filter(x => x.npc === npc && !st(s)[x.id] && (() => { try { return x.when(s); } catch (_) { return false; } })());
  function play(s, id) {
    const x = BY[id]; if (!x || st(s)[id]) return { ok: false, text: '' };
    st(s)[id] = s.day; F.save(s);
    const touch=window.GardenTutorial?.touch?.();
    const hint=touch ? x.hint.replace(/B 키 · 편집 모드.*$/, '수첩 → 정원 편집 → 설치 · 이동 · 철거')
      .replace(/편집 모드\(B\)/g,'수첩의 정원 편집').replace(/X로/g,'‘사용’으로').replace(/ X →/g,' 사용 →') : x.hint;
    const lines=touch ? x.lines.map(l=>({...l,text:l.text.includes('Ctrl+Z')
      ? '수첩에서 정원 편집을 고르세요. 설치, 이동, 철거 중 하나를 고른 뒤 자리를 누르면 됩니다. 실수했을 땐 실행 취소를 누르세요.'
      : l.text.replace('B 눌러서 정원에 놓고','수첩에서 정원 편집을 골라 놓고')})) : x.lines;
    return ok(`새 기능 · ${x.title} — ${hint}`, { lines, sceneTitle: '안내 · ' + x.title });
  }
  G.extend({
    ensure(c) { if (!rec(c.intros)) c.intros = {}; },
    // 한 번에 하나씩(먼저 열린 것부터). 제목 '안내 · '는 game.js가 방에 들어가면 자동으로 튼다.
    scenes(s, npc) { const x = due(s, npc)[0]; return x ? [{ title: '안내 · ' + x.title, start: () => play(s, x.id) }] : []; }
  });
  window.GardenIntros = { INTROS, due, play, st };
})();
