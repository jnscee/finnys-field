// 생활 확장 1.8: 인물 일과, 저장실 가공, 날씨, 납품 목록, 연간 감사, 친밀도 100 일화·함께 보내기,
// 축제 놀이, 깊은 숲 탐사, 꾸미기, 고양이. content.js의 확장 훅에 등록하며 진행은 s.content 아래에 저장한다.
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent, H = G._;
  const { I, num, rec, ok, fail, josa, ensure, grant, remember, has, spend, costText, season, hash, esc, count, SEASONS, T, FORAGE } = H;
  const N = F.NPC_NAMES, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const say = (s, title, text) => remember(s, title, text);

  /* ---------------- 새 아이템 ---------------- */
  H.add('goods', [
    ['dried_mushroom', '말린 표고', '🍄', '#8a6a4a', 110, null, '저장실 건조대에서 말린 표고버섯입니다.'],
    ['aged_cheese', '숙성 치즈', '🧀', '#e0b040', 420, null, '진한 우유를 닷새 동안 숙성한 치즈입니다.'],
    ['smoked_fish', '훈제 생선', '🐟', '#b07a4a', 150, null, '저장실 훈연통에서 이틀 동안 훈제한 생선입니다.']
  ]);
  H.add('food', [['apple_cordial', '사과 코디얼', '🧃', '#d9a84a', 240, { hp: 20, rp: 50 }, '체력 20 · 기력 50 회복. 사과를 졸여 병에 담은 달콤한 음료입니다.']]);
  H.add('forage', [['truffle', '송로버섯', '🟤', '#5a4636', 380, null, '깊은 숲 나무뿌리 밑에서만 나는 귀한 버섯입니다.']]);
  H.add('material', [
    ['amber', '호박석', '🟠', '#e09a30', 300, null, '깊은 숲에서 찾은 굳은 나무 진입니다. 값이 높습니다.'],
    ['old_coin', '낡은 은화', '🪙', '#b8b8c0', 120, null, '침입자들이 숲에 흘리고 간 은화입니다.']
  ]);

  /* ================= 1. 인물 일과 ================= */
  // [시작, 끝(분), 맵, 방 id 또는 [x, y], 하는 일, 말을 걸면 하는 대사]. 비는 시간에는 원래 자리에 있다.
  // 하루 일과: 시간 순서대로, 층을 오르내리는 횟수를 줄이고 식사·차 시간은 서로 맞춘다.
  const SCHED = {
    sebastian: [
      [360, 450, 'hall', 'kitchen', '아침 식사를 준비하는 중', '아침 식사를 준비하고 있습니다. 바르도는 벌써 빵을 한 판 구워 냈더군요.'],
      [450, 540, 'hall2', 'cielBedroom', '도련님을 깨우는 중', '도련님의 아침 시중을 드는 중입니다. 피니, 용건은 짧게 부탁합니다.'],
      [540, 720, 'hall2', 'study', '도련님의 서류를 정리하는 중', '오전 서류를 정리하고 있습니다. 밭에 필요한 게 있으면 말씀하세요.'],
      [720, 780, 'grandHall', 'dining', '점심 식탁을 보는 중', '점심 식탁을 보는 중입니다. 피니, 오후 물 주기 전에 뭐라도 드세요.'],
      [780, 870, 'garden', [21.8, 15.6], '도련님의 산책을 모시는 중', '도련님께서 산책 중이십니다. 피니가 정원을 안내해 드리시겠어요?', 'sunny'],
      [780, 870, 'grandHall', 'reception', '응접실을 점검하는 중', '응접실의 꽃을 보고 있었습니다. 피니가 기른 것이죠? 물을 갈아 두었습니다.'],
      [870, 930, 'hall', 'kitchen', '오후 다과를 굽는 중', '도련님의 오후 다과를 굽고 있습니다. 피니, 문은 살살 닫아 주세요. 반죽이 꺼집니다.'],
      [930, 990, 'hall2', 'privateLounge', '오후 차를 올리는 중', '도련님의 오후 차 시간입니다. 피니, 흙 묻은 장화는 문 앞에서 털고 오셨겠지요.'],
      [990, 1140, 'grandHall', 'dining', '저녁 시중을 드는 중', '저녁 식기를 맞추고 있습니다. 포크 하나가 2밀리미터 비뚤어졌군요.'],
      [1140, 1500, 'hall2', 'library', '도련님의 독서 시중을 드는 중', '도련님께서 책을 읽으시는 동안 곁에 있습니다. 피니도 이만 쉬세요.']],
    bard: [
      [360, 450, 'garden', [22.6, 12.2], '아침 재료를 고르는 중', '아침거리 고르는 중이야. 피니, 오늘은 뭐가 제일 잘 익었어?', 'sunny'],
      [450, 720, 'hall', 'kitchen', '점심을 준비하는 중', '점심 준비 중이야. 저쪽 접시에 있는 건 맛봐도 돼.'],
      [720, 780, 'grandHall', 'dining', '점심을 먹는 중', '피니, 밥부터 먹어. 일은 내가 봐 둘 테니까.'],
      [780, 870, 'hall3', 'servantsRoom', '잠깐 눈을 붙이는 중', '십 분만 눈 좀 붙이려고. 급한 일이면 깨우고, 아니면 너도 좀 쉬어.'],
      [870, 1020, 'hall', 'kitchen', '저녁 재료를 손질하는 중', '저녁거리 다듬는 중이야. 마침 손이 하나 더 필요했는데, 잠깐 괜찮아?'],
      [1020, 1140, 'grandHall', 'dining', '저녁 반응을 살피는 중', '오늘 저녁 반응을 보러 나왔어. 접시가 비어서 돌아오면 그게 제일이지.'],
      [1140, 1200, 'hall', 'kitchen', '주방을 정리하는 중', '뒷정리 중이야. 빈 접시는 거기 놓고 가. 오늘은 네가 제일 늦었네.'],
      [1200, 1500, 'garden', [22.6, 12.2], '밤바람을 쐬는 중', '불 앞에 하루 종일 있었더니 밤바람이 좋네. 너도 얼른 자, 내일도 밭일이잖아.', 'sunny']],
    meyrin: [
      [360, 480, 'hall3', 'linenRoom', '아침 린넨을 세는 중', '아, 피니! 아침 린넨을 세고 있었습니다요. 하나, 둘…… 어라, 어디까지 셌는지 잊어버렸습니다요.'],
      [480, 540, 'hall', 'washroom', '빨래를 하는 중', '빨래하는 중입니다요! 비누를 조금 많이 넣었을 뿐인데 거품이 복도까지 갔습니다요…….'],
      [540, 600, 'garden', [14.7, 11.8], '빨래를 너는 중', '빨래 너는 중입니다요! 오늘은 볕이 좋아서 금방 마를 겁니다요. ……앗, 하나가 바람에 날아갔습니다요!'],
      [600, 720, 'grandHall', 'reception', '응접실 창문을 닦는 중', '응접실 창문을 닦는 중입니다요! 이번에는 창틀에 안 올라가고 닦겠습니다요.'],
      [720, 780, 'grandHall', 'dining', '점심을 먹는 중', '점심시간입니다요! 피니도 얼른 앉으십시오요.'],
      [780, 930, 'hall2', 'library', '서고 먼지를 터는 중', '서고 먼지를 터는 중입니다요! 책등은 안 건드리고 선반만 닦고 있습니다요.'],
      [930, 1020, 'hall', 'kitchen', '식기를 닦는 중', '저녁 식기를 닦는 중입니다요. 이 접시는 벌써 세 번째 닦는데, 왜 자꾸 얼룩이 보이는 겁니까요……?'],
      [1020, 1140, 'grandHall', 'dining', '저녁 시중을 돕는 중', '저녁 시중을 돕는 중입니다요. 수프는 세바스찬 씨가 나르십니다요. ……제가 나르면 안 된다고 하셨습니다요.'],
      [1140, 1500, 'hall3', 'staffBedroom', '하루 일을 마친 참', '하루가 끝났습니다요! 오늘은 접시를 한 장도 안 깼습니다요. ……찻잔은 세지 말아 주셨으면 합니다요.']],
    tanaka: [
      [360, 480, 'garden', [25.4, 20.2], '아침 차를 마시는 중', '호호호. 아침 차는 정원에서 마셔야 제맛이지요.', 'sunny'],
      [480, 660, 'grandHall', 'reception', '신문을 읽는 중', '호호호. 아침 신문을 읽고 있었습니다. 날씨란은 피니 군께 드리지요.'],
      [660, 720, 'hall', 'foyer', '저택을 둘러보는 중', '호호호. 하루에 한 번은 저택을 둘러봅니다. 걸음은 느려도 눈은 아직 밝지요.'],
      [720, 780, 'grandHall', 'dining', '점심을 드는 중', '호호호. 점심은 천천히 드는 것이 좋습니다. 피니 군도 앉으시지요.'],
      [780, 900, 'grandHall', 'musicRoom', '깜빡 조는 중', '호호호…… 잠깐 눈을 붙이고 있었습니다. 차가 식기 전에는 일어나지요.'],
      [900, 990, 'garden', [25.4, 20.2], '오후 차를 마시는 중', '호호호. 오후의 차입니다. 피니 군의 정원이 잘 보이는 자리지요.', 'sunny'],
      [990, 1200, 'grandHall', 'musicRoom', '연주실에서 쉬는 중', '호호호. 저녁에는 연주실이 조용해서 좋습니다.'],
      [1200, 1500, 'hall3', 'stewardRoom', '잠자리에 들려는 참', '호호호. 이만 쉬려던 참입니다. 피니 군도 좋은 밤 되십시오.']],
    ciel: [
      [360, 540, 'hall2', 'cielBedroom', '아침 준비 중', '아침부터 무슨 일이야? 준비하면서 들을 테니 얘기해.'],
      [540, 720, 'hall2', 'study', '서류를 보는 중', '서류 보는 중이야. 급한 일 아니면 세바스찬한테 말해.'],
      [720, 780, 'grandHall', 'dining', '점심 식사 중', '이 당근, 네 밭에서 난 거지? 세바스찬도 참 많이 넣었네.'],
      [780, 870, 'garden', [20.6, 15.3], '정원을 산책하는 중', '밭 좀 구경하러 왔어. 얼마나 자랐나 볼까?', 'sunny'],
      [780, 930, 'hall2', 'study', '오후 서류를 보는 중', '아직 결재할 게 산더미야. 네 보고부터 듣지.'],
      [930, 1020, 'hall2', 'privateLounge', '차를 마시는 중', '차 마시는 중이야. 보고할 게 있으면 지금 해.'],
      [1020, 1140, 'grandHall', 'dining', '저녁 식사 중', '이거 네 밭에서 나온 거라며? 한 접시 더 달라고 해 줘.'],
      [1140, 1500, 'hall2', 'library', '서고에서 책을 읽는 중', '책 좀 보려던 참이야. 농사 책은 저쪽 선반에 있어.']]
  };
  // 비 오는 날의 일과: 바깥일이 실내 일로 바뀐다(현관 닦기·실내 빨래·서고·창가의 차). 시간표의 뼈대(식사·차 시간)는 맑은 날과 같아서 규칙적으로 느껴진다.
  const RAIN = {
    sebastian: [
      [360, 450, 'hall', 'kitchen', '아침 식사를 준비하는 중', '비 오는 아침엔 따뜻한 것으로 준비하고 있습니다.'],
      [450, 540, 'hall2', 'cielBedroom', '도련님을 깨우는 중', '도련님의 아침 시중을 드는 중입니다. 비 오는 날엔 조금 더 걸립니다.'],
      [540, 690, 'hall2', 'study', '도련님의 서류를 정리하는 중', '오전 서류를 정리하고 있습니다. 비가 오니 밭에 물은 주지 않으셔도 됩니다.'],
      [690, 720, 'grandHall', 'grandFoyer', '현관의 빗물을 닦는 중', '비 오는 날은 현관이 제일 바쁩니다. 피니, 장화의 진흙은 밖에서 털고 들어오세요.'],
      [720, 810, 'grandHall', 'dining', '점심 식탁을 보는 중', '점심 식탁을 보는 중입니다. 젖은 옷은 갈아입고 오세요, 피니.'],
      [810, 900, 'hall3', 'linenRoom', '젖은 빨래를 살피는 중', '비 오는 날 빨래는 안에서 말립니다. 메이린이 널어 둔 것을…… 다시 널고 있습니다.'],
      [900, 990, 'hall2', 'privateLounge', '오후 차를 올리는 중', '비 오는 날의 차는 조금 진하게 우립니다. 도련님의 기분도 날씨를 타니까요.'],
      [990, 1140, 'grandHall', 'dining', '저녁 시중을 드는 중', '저녁 식탁을 준비하는 중입니다. 은식기만 놓으면 되겠군요.'],
      [1140, 1500, 'hall2', 'library', '도련님의 독서 시중을 드는 중', '도련님께서 책을 읽으시는 동안 곁에 있습니다. 피니도 이만 쉬세요.']],
    bard: [
      [360, 450, 'hall', 'kitchen', '아침 수프를 끓이는 중', '비 오는 날엔 따뜻한 수프지. ……좀 끓어 넘쳤지만 괜찮아.'],
      [450, 720, 'hall', 'kitchen', '점심을 준비하는 중', '오늘은 다들 일찍 들어올 테니 점심도 좀 당겨야겠어.'],
      [720, 780, 'grandHall', 'dining', '점심을 먹는 중', '밥은 먹고 해. 비 오는 날은 뜨끈한 게 최고야.'],
      [780, 870, 'hall3', 'servantsRoom', '빗소리에 조는 중', '비가 시원하게도 오네. 점심 먹고 잠깐 눈 붙이기엔 딱이야.'],
      [870, 1020, 'hall', 'kitchen', '저녁 재료를 손질하는 중', '비 맞은 것들부터 손질하고 있어. 오래 두면 무르거든.'],
      [1020, 1140, 'grandHall', 'dining', '저녁 반응을 살피는 중', '오늘 저녁 반응을 보러 나왔어. 비 오는 날엔 다들 잘 먹더라고.'],
      [1140, 1200, 'hall', 'kitchen', '주방을 정리하는 중', '진흙은 마르면 털면 돼. 닦아 놓은 바닥 신경 쓰지 말고 어서 들어와.'],
      [1200, 1500, 'hall3', 'servantsRoom', '빗소리를 듣는 중', '비 와서 밤바람은 못 쐬겠네. 빗소리 들으면서 자는 것도 나쁘지 않아.']],
    meyrin: [
      [360, 480, 'hall3', 'linenRoom', '아침 린넨을 세는 중', '아, 피니! 비 오는 날은 린넨이 눅눅해서 세기가 더 어렵습니다요…….'],
      [480, 600, 'hall', 'washroom', '빨래를 안에 너는 중', '비가 와서 빨래를 안에 널고 있습니다요! 줄이 모자라서 제 팔에도 걸었습니다요!'],
      [600, 720, 'grandHall', 'grandFoyer', '현관 바닥을 닦는 중', '비 오는 날은 현관이 금방 젖습니다요! 닦고 돌아서면 또 젖어 있습니다요…….'],
      [720, 780, 'grandHall', 'dining', '점심을 먹는 중', '점심시간입니다요! 피니, 머리가 다 젖었습니다요! 수건 드리겠습니다요!'],
      [780, 930, 'hall2', 'library', '서고 먼지를 터는 중', '서고 먼지를 터는 중입니다요! 비 오는 날은 먼지가 덜 날려서 좋습니다요.'],
      [930, 1020, 'hall', 'kitchen', '식기를 닦는 중', '저녁 식기를 닦는 중입니다요. 창밖 빗방울을 보다가 접시를…… 아닙니다요, 아직 안 깼습니다요!'],
      [1020, 1140, 'grandHall', 'dining', '저녁 시중을 돕는 중', '저녁 시중을 돕는 중입니다요. 수프는 세바스찬 씨가 나르십니다요.'],
      [1140, 1500, 'hall3', 'staffBedroom', '하루 일을 마친 참', '하루가 끝났습니다요! 빗소리가 자장가 같습니다요…….']],
    tanaka: [
      [360, 480, 'grandHall', 'reception', '창가에서 아침 차를 마시는 중', '호호호. 비 오는 날의 차는 창가에서 마십니다.'],
      [480, 660, 'grandHall', 'reception', '신문을 읽는 중', '호호호. 날씨란에 비가 온다고 쓰여 있군요. 맞혔습니다.'],
      [660, 720, 'hall', 'foyer', '저택을 둘러보는 중', '호호호. 비가 새는 곳이 없는지 둘러봅니다. 오래된 저택이니까요.'],
      [720, 780, 'grandHall', 'dining', '점심을 드는 중', '호호호. 비 오는 날의 점심은 더 천천히 드는 것이 좋습니다.'],
      [780, 900, 'grandHall', 'musicRoom', '깜빡 조는 중', '호호호…… 빗소리가 좋아서 잠깐 눈을 붙였습니다.'],
      [900, 990, 'hall2', 'library', '옛 장부를 읽는 중', '호호호. 비 오는 날에는 옛 장부를 읽습니다. 선대 때 정원 이야기가 적혀 있지요.'],
      [990, 1200, 'grandHall', 'musicRoom', '연주실에서 쉬는 중', '호호호. 빗소리와 연주실은 잘 어울립니다.'],
      [1200, 1500, 'hall3', 'stewardRoom', '잠자리에 들려는 참', '호호호. 이만 쉬려던 참입니다. 빗소리에 잘 주무십시오.']],
    ciel: [
      [360, 540, 'hall2', 'cielBedroom', '아침 준비 중', '비 오는 아침엔 영 일어나기가 싫단 말이야. 무슨 일이야?'],
      [540, 720, 'hall2', 'study', '서류를 보는 중', '비 오는 날엔 손님이 적거든. 밀린 서류를 좀 보려고.'],
      [720, 780, 'grandHall', 'dining', '점심 식사 중', '피니, 수건은 거기 있어. 머리부터 닦고 와.'],
      [780, 840, 'grandHall', 'musicRoom', '바이올린을 연습하는 중', '산책 대신 바이올린을 켜고 있어. 마침 네가 왔으니 한 곡 들려주지.'],
      [840, 930, 'hall2', 'study', '오후 서류를 보는 중', '아직 서류가 남았어. 비 오는데 밭은 괜찮아?'],
      [930, 1020, 'hall2', 'privateLounge', '차를 마시는 중', '차 마시는 중이야. 비 오는 날엔 단 게 먹고 싶어.'],
      [1020, 1140, 'grandHall', 'dining', '저녁 식사 중', '오늘 수프에 들어간 게 뭐야? 세바스찬한테 물으니까 다 먹으면 가르쳐 주겠다던데.'],
      [1140, 1500, 'hall2', 'library', '서고에서 책을 읽는 중', '비 오는 밤엔 책이 잘 읽혀. 넌 일찍 자.']]
  };
  const HOME = {}, npcObj = {};
  for (const [mapId, m] of Object.entries(F.MAPS)) for (const o of m.objects || []) if (o.kind === 'npc') { HOME[o.id] = { map: mapId, x: o.x, y: o.y }; npcObj[o.id] = o; }
  const spots = {};
  function spot(mapId, x, y) {
    const key = `${mapId}:${x.toFixed(1)}:${y.toFixed(1)}`; if (spots[key]) return spots[key];
    for (let r = 0; r < 6; r += .25) for (let a = 0; a < 16; a++) {
      const px = x + Math.cos(a * Math.PI / 8) * r, py = y + Math.sin(a * Math.PI / 8) * r;
      if (F.canStand(mapId, px * T, py * T, 10)) return (spots[key] = { x: px, y: py });
    }
    return (spots[key] = { x, y });
  }
  const roomName = (mapId, room) => F.MAPS[mapId].rooms?.find(r => r.id === room)?.name || F.MAPS[mapId].shortName;
  // 첫 사흘 중 꽃 부탁을 마치기 전까지만 뒤뜰에서 안내한다.
  const SEB_WALK = [[20.7, 12.2], [22.6, 12.2], [25.4, 20.2], [20.7, 18], [23, 16], [20.7, 27.5], [26.5, 28], [20.7, 22.6], [14.7, 11.8], [7.3, 25.4]];   // 밭 칸·벽 안이 아닌 길과 잔디만
  function sebWalk(s) {
    if (s.minutes < 360 || s.minutes >= 1260) return null;
    const n = SEB_WALK.length, at = k => hash(s.day, 'seb-walk', k) % n, slot = Math.floor(s.minutes / 40);
    let i = at(slot); if (i === at(slot - 1)) i = (i + 1 + hash(s.day, slot) % (n - 1)) % n;   // 40분마다 다른 자리로(같은 자리가 이어지지 않게)
    return [slot * 40, slot * 40 + 40, 'garden', SEB_WALK[i], '정원을 둘러보는 중', '피니, 일은 잘 되어 갑니까? 저는 정원을 한 바퀴 둘러보는 중입니다.'];
  }
  function slotAt(s, id, m) {
    // 다른 사용인은 첫날부터 평소 일과를 따른다.
    const table = s.weather === 'rain' && RAIN[id] ? RAIN[id] : SCHED[id] || [];   // 비 오는 날은 비 오는 날의 일과표
    return table.find(e => m >= e[0] && m < e[1] && !(e[6] === 'sunny' && s.weather === 'rain')) || null; // 'sunny' 표시는 비 오는 날 건너뛴다
  }
  // 걸어서 갈 수 있는 일과: 다른 층·건물로 옮길 때는 문 하나를 지날 때마다 HOP분씩 일찍 나선다.
  // 그동안은 지나가는 층마다 다음 문 앞까지 걸어가므로, 정원에 있던 사람이 갑자기 2층에 나타나지 않는다.
  const HOP = 15, SEEK = 150;
  function mapRoute(a, b) {
    if (a === b) return [a];
    const prev = { [a]: null }, q = [a];
    for (let i = 0; i < q.length; i++) for (const p of F.MAPS[q[i]]?.portals || []) {
      if (!p.to || p.to in prev || !F.MAPS[p.to]) continue; prev[p.to] = q[i]; if (p.to === b) { const r = [b]; for (let k = q[i]; k; k = prev[k]) r.unshift(k); return r; } q.push(p.to);
    }
    return [a, b];
  }
  const placeKey = e => e ? e[2] + ':' + e[3] : '';
  const GOING = {
    sebastian: '지금은 가는 길입니다. 용건은 걸으면서 듣지요, 피니.', bard: '지금 가는 길이야. 걸으면서 말해.',
    meyrin: '지금 가는 중입니다요! 걸으면서 들으셔도 되겠습니까요?', tanaka: '호호호. 가는 길입니다. 이 걸음으로는 조금 걸리지요.', ciel: '가는 중이야. 걸으면서 말해.'
  };
  function transit(s, id, cur) {
    const m = s.minutes, fromMap = cur ? cur[2] : HOME[id]?.map; if (!fromMap) return null;
    let at = -1, next = null;
    for (let t = Math.floor(m) + 1; t <= m + SEEK; t++) { const e = slotAt(s, id, t); if (placeKey(e) !== placeKey(cur)) { at = t; next = e; break; } }
    if (!next || next[2] === fromMap) return null;   // 같은 층 안에서는 렌더러가 걸어서 옮긴다
    const route = mapRoute(fromMap, next[2]), hops = route.length - 1;
    let start = at - hops * HOP;
    if (cur) { let b = Math.floor(m); while (b > 0 && placeKey(slotAt(s, id, b - 1)) === placeKey(cur)) b--; start = Math.max(start, b + 10); }   // 도착하자마자 다시 나서지는 않는다
    if (m < start || m >= at) return null;
    const per = (at - start) / hops, j = Math.min(hops - 1, Math.floor((m - start) / per)), here = route[j];
    const door = F.MAPS[here].portals.find(p => p.to === route[j + 1]); if (!door) return null;
    const dest = Array.isArray(next[3]) ? F.MAPS[next[2]].shortName : (F.MAPS[next[2]].floor ? F.MAPS[next[2]].floor + '층 ' : '') + roomName(next[2], next[3]);
    return [start, at, here, [door.x + door.w / 2, door.y + door.h / 2], `${dest}${josa(dest, '으로', '로')} 가는 중`, GOING[id] || '가는 길이야.', null, true];
  }
  // 일과표상 그 시각에 있는 층(이동 중 표시 없이). 일상 이벤트가 너무 먼 곳에서 사람을 불러오지 않게 쓴다.
  G.schedMap = (s, id, m) => { const e = slotAt({ ...s, minutes: m }, id, m); return e ? e[2] : HOME[id]?.map || null; };
  G.mapHops = (a, b) => mapRoute(a, b).length - 1;
  function slot(s, id) {
    if (id === 'sebastian' && window.GardenTutorial?.inGarden(s)) return sebWalk(s);
    const cur = slotAt(s, id, s.minutes);
    return transit(s, id, cur) || cur;
  }
  function where(s, id) {
    const e = slot(s, id); if (!e) return HOME[id];
    const order = Object.keys(SCHED).indexOf(id);
    if (Array.isArray(e[3])) return { map: e[2], ...spot(e[2], e[3][0] + order * .0, e[3][1]) };
    const r = F.MAPS[e[2]].rooms.find(x => x.id === e[3]);
    const p = F.ownFloor ? F.ownFloor(e[2], e[3], r.x + r.w * (.3 + order * .1), r.y + r.h * (.45 + (order % 2) * .2)) : { x: r.x + r.w * (.3 + order * .1), y: r.y + r.h * (.45 + (order % 2) * .2) };
    return { map: e[2], ...spot(e[2], p.x, p.y) };
  }
  // 일과표의 자리가 가구 위이거나 가구 바로 뒤라면 말을 걸 수 없다. 가장 가까운, 앞이 트인 자리로 옮긴다.
  // 아래쪽(플레이어가 가장 자주 다가오는 쪽)에서 한 칸 거리까지 막힌 것이 없어야 말을 걸 수 있다.
  const open = (map, x, y) => { for (let i = 0; i <= 8; i++) if (!F.canStand(map, x * 48, (y + 1.1 * i / 8) * 48, i === 8 ? 10 : 0)) return false; return true; };
  const snapped = {};
  function snap(w) {
    const key = `${w.map}:${w.x.toFixed(2)}:${w.y.toFixed(2)}`; if (snapped[key]) return { ...w, ...snapped[key] };
    let spot = { x: w.x, y: w.y };
    search: for (let r = 0; r < 6; r += .25) for (let a = 0; a < 16; a++) { const x = w.x + Math.cos(a * Math.PI / 8) * r, y = w.y + Math.sin(a * Math.PI / 8) * r; if (F.canStand(w.map, x * 48, y * 48, 10) && open(w.map, x, y)) { spot = { x, y }; break search; } }
    snapped[key] = spot; return { ...w, ...spot };
  }
  function schedule(s) {
    let changed = false;
    for (const id of Object.keys(HOME)) {
      const w = snap(where(s, id)), o = npcObj[id], cur = Object.keys(F.MAPS).find(m => F.MAPS[m].objects.includes(o));
      o.transit = !!slot(s, id)?.[7];   // 다른 층으로 가는 길: 문에 닿으면 문 앞에 서 있지 않고 지나간 것으로 보인다(game.js)
      if (cur === w.map && Math.abs(o.x - w.x) < .01 && Math.abs(o.y - w.y) < .01) continue;
      if (cur) F.MAPS[cur].objects.splice(F.MAPS[cur].objects.indexOf(o), 1);
      o.x = w.x; o.y = w.y; F.MAPS[w.map].objects.push(o); changed = true;
    }
    return changed;
  }
  function whereNow(s, id) {
    const e = slot(s, id); if (!e) return id === 'sebastian' && window.GardenTutorial?.inGarden(s) ? '뒤뜰 · 밭일을 안내하는 중' : '';
    if (e[7]) return `${F.MAPS[e[2]].floor ? F.MAPS[e[2]].floor + '층 ' : ''}${F.MAPS[e[2]].shortName} · ${e[4]}`;
    return `${Array.isArray(e[3]) ? F.MAPS[e[2]].shortName : (F.MAPS[e[2]].floor ? F.MAPS[e[2]].floor + '층 ' : '') + roomName(e[2], e[3])} · ${e[4]}`;
  }

  /* ================= 2. 날씨 ================= */
  // 바람(wind): 풀숲 채집물이 하나씩 더 · 안개(fog): 귀한 물고기가 잘 물린다
  const SKY = [[['rain', .24], ['wind', .12]], [['storm', .07], ['rain', .14], ['fog', .04]], [['storm', .05], ['rain', .2], ['wind', .14], ['fog', .08]], [['snow', .32], ['rain', .05], ['fog', .1]]];
  function skyFor(day) {
    const d = F.getSeason({ day });
    if (d.day === 1 || G.FESTIVALS.some(f => f.season === d.index && f.day === d.day)) return 'clear';
    let roll = Math.random();
    for (const [kind, p] of SKY[d.index]) { if (roll < p) return kind; roll -= p; }
    return 'clear';
  }
  // 날이 바뀔 때 한 번만 뽑아 밭과 자동 저장, 화면, 아침 이벤트가 같은 날씨를 쓴다.
  F.hooks.weather = s => {
    const c = ensure(s);
    if (c.skyDay !== s.day) {
      c.previousSky = c.sky;
      c.sky = skyFor(s.day);
      c.skyDay = s.day;
    }
    return ['rain', 'storm'].includes(c.sky) ? 'rain' : 'sunny';
  };
  F.hooks.sky = (day, s) => s && day === s.day ? (ensure(s).sky || (s.weather === 'rain' ? 'rain' : 'clear')) : skyFor(day);
  let skyEl = null, skyClass = '';
  // 바람 부는 날: 잎(봄은 꽃잎)이 하나씩 다른 높이·빠르기로 흔들리며 날아가고, 가끔 바람결이 스친다. 움직임은 CSS 애니메이션(content.css).
  function windHTML(season) {
    const tones = [['#f6b7c8', '#fbd5de', '#9fc56b'], ['#8fbf5f', '#6fa64d', '#b5d17a'], ['#d98a3a', '#c9a14a', '#b5562f'], ['#b9a98a', '#d8ccb3', '#9c8f76']][season] || ['#8fbf5f'];
    const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
    let h = '';
    for (let i = 0; i < 16; i++) h += `<span class="wl" style="top:${r(-8, 92)}%;--d:${r(5.5, 10)}s;--w:${r(1.2, 2.6)}s;--delay:-${r(0, 10)}s;--drop:${r(8, 30)}vh;--s:${r(.7, 1.35)};--c:${tones[i % tones.length]}"><i></i></span>`;
    for (let i = 0; i < 5; i++) h += `<span class="wg" style="top:${r(8, 88)}%;--d:${r(3.2, 5.5)}s;--delay:-${r(0, 9)}s;--len:${r(110, 220)}px"></span>`;
    return h;
  }
  function skyOverlay(s, map) {
    if (!skyEl) { const world = document.getElementById('world'); if (!world?.parentNode) return; skyEl = document.createElement('div'); skyEl.id = 'skyfx'; world.parentNode.insertBefore(skyEl, world.nextSibling); }
    const sky = ensure(s).sky, cls = map.interior ? '' : ['snow', 'storm', 'wind', 'fog'].includes(sky) ? sky : '';
    if (cls !== skyClass) { skyClass = cls; skyEl.className = cls; skyEl.innerHTML = cls === 'wind' ? windHTML(F.getSeason(s).index) : ''; }
    // 겨울 바깥: 화면 전체를 서리 낀 색으로(7단계 화면 검증에서 겨울이 봄과 똑같이 보이던 문제). 실내는 그대로.
    const winter = !map.interior && F.getSeason(s).index === 3;
    if (document.body.classList.contains('winter-out') !== winter) document.body.classList.toggle('winter-out', winter);
  }

  /* ================= 3. 저장실 가공 ================= */
  // [id, 이름, 걸리는 날, 재료, 결과]. 재료의 'fish'는 아무 물고기나 뜻한다.
  const PROCESS = [
    ['dry_herb', '허브 말리기', 1, { herb: 3 }, { dried_herb: 2 }],
    ['dry_mushroom', '표고 말리기', 2, { mushroom: 3 }, { dried_mushroom: 2 }],
    ['jam', '딸기 병조림', 2, { strawberry: 4 }, { jam: 2 }],
    ['bjam', '블루베리 병조림', 2, { blueberry: 4 }, { blueberry_jam: 2 }],
    ['pickle', '순무 절이기', 2, { turnip: 4, herb: 1 }, { pickles: 2 }],
    ['smoke', '생선 훈제', 2, { fish: 2 }, { smoked_fish: 2 }],
    ['cheese', '치즈 굳히기', 3, { milk: 3 }, { cheese: 2 }],
    ['cordial', '사과 코디얼 담그기', 4, { apple: 4 }, { apple_cordial: 2 }],
    ['aged', '치즈 숙성', 5, { large_milk: 2 }, { aged_cheese: 1 }]
  ];
  const fishOwned = s => Object.keys(s.inventory).filter(id => I[id]?.type === 'fish' && num(s.inventory[id]) > 0).sort((a, b) => I[a].sell - I[b].sell);
  const fishCount = s => fishOwned(s).reduce((n, id) => n + num(s.inventory[id]), 0);
  const ingredientCount = (s, id) => id === 'fish' ? fishCount(s) : F.owned(s, id);
  const canPay = (s, cost) => Object.entries(cost).every(([id, n]) => ingredientCount(s, id) >= n);
  function pay(s, cost) {
    for (const [id, n] of Object.entries(cost)) {
      if (id !== 'fish') { F.removeItem(s, id, n); continue; }
      let left = n; for (const f of fishOwned(s)) { const take = Math.min(left, num(s.inventory[f])); F.removeItem(s, f, take); left -= take; if (!left) break; }
    }
  }
  const costLabel = cost => Object.entries(cost).map(([id, n]) => `${id === 'fish' ? '물고기' : I[id].name} ${n}개`).join(' · ');
  // 저장실: 위에는 선반(병이 놓인 칸), 아래에는 맡길 수 있는 일을 작은 타일로.
  function cellarPanel(s, icon) {
    const c = ensure(s).cellar, free = c.slots - c.jobs.length, ready = c.jobs.some(j => j.ready <= s.day);
    const shelf = [];
    for (let i = 0, n = c.slots + (c.slots < 5 ? 1 : 0); i < n; i++) {
      const j = c.jobs[i];
      if (j) { const p = PROCESS.find(x => x[0] === j.p), left = j.ready - s.day, pct = Math.round(Math.max(0, Math.min(1, 1 - left / p[2])) * 100), out = Object.keys(p[4])[0];
        shelf.push(`<div class="cl-jar ${left <= 0 ? 'done' : ''}"><span class="cl-ico">${icon(out)}</span><b>${p[1]}</b><i class="cl-bar"><i style="width:${left <= 0 ? 100 : pct}%"></i></i><small>${left <= 0 ? '완성!' : left + '일 남음'}</small></div>`); }
      else if (i < c.slots) shelf.push('<div class="cl-jar empty"><span class="cl-ico">＋</span><small>빈 칸</small></div>');
      else shelf.push(`<div class="cl-jar locked"><span class="cl-ico">🔒</span><small>${window.priceTag(1000)} · 목재 ${num(s.inventory.timber)}/10</small><button class="small-btn" data-content="cellar:expand" ${s.gold >= 1000 && num(s.inventory.timber) >= 10 ? '' : 'disabled'}>칸 늘리기</button></div>`);
    }
    const tiles = PROCESS.map(p => { const out = Object.keys(p[4])[0], okPay = canPay(s, p[3]);
      const ings = Object.entries(p[3]).map(([id, n]) => {
        const have = ingredientCount(s, id);
        return `<span class="cl-ing ${have >= n ? 'ok' : ''}">${id === 'fish' ? '<span class="emoji-icon">🐟</span>' : icon(id)}<em>${have}/${n}</em></span>`;
      }).join('');
      return `<article class="cl-tile ${okPay && free > 0 ? 'can' : ''}"><div class="cl-head"><span class="cl-out">${icon(out)}<em>×${p[4][out]}</em></span><span class="cl-days">${p[2]}일</span></div><h4>${p[1]}</h4><div class="cl-ings">${ings}</div>
        <button class="small-btn" data-content="cellar:start:${p[0]}" ${free > 0 && okPay ? '' : 'disabled'}>${free > 0 ? (okPay ? '맡기기' : '재료 부족') : '선반이 가득'}</button></article>`; }).join('');
    return `<div class="cl-wrap"><div class="cl-top"><div><b>저장실 선반</b><small>기력 없이 며칠 뒤 더 많이 완성 · ${c.jobs.length}/${c.slots}칸 사용 중</small></div>${ready ? '<button class="primary" data-content="cellar:collect">완성품 꺼내기</button>' : ''}</div>
      <div class="cl-shelf">${shelf.join('')}</div>
      <h3 class="book-heading">맡길 수 있는 일</h3><div class="cl-grid">${tiles}</div></div>`;
  }
  // 수량은 한 번에 지급하되 같은 품목도 선반별 레벨을 유지한다.
  function receiveCellar(s, done) {
    const V = window.GardenVariety, got = {}, levels = {};
    for (const j of done) {
      const output = PROCESS.find(p => p[0] === j.p)[4];
      for (const [id, n] of Object.entries(output)) {
        got[id] = num(got[id]) + n;
        if (!V) continue;
        const entry = levels[id] ||= { bag: V.dist(s, 'bag', id), storage: V.dist(s, 'c0', id), batches: [] };
        entry.batches.push([clamp(num(j.lv), 1, V.MAX), n]);
      }
    }
    const delivery = F.receiveItems(s, got);
    for (const [id, { bag, storage, batches }] of Object.entries(levels)) {
      // 실제 가방에 들어간 수량까지 선반 순으로 채우고 나머지는 첫 보관함에 기록한다.
      let left = num(delivery.packed[id]);
      for (const [lv, n] of batches) {
        const packed = Math.min(left, n);
        bag[lv] = num(bag[lv]) + packed;
        storage[lv] = num(storage[lv]) + n - packed;
        left -= packed;
      }
      V.setDist(s, 'bag', id, bag);
      V.setDist(s, 'c0', id, storage);
    }
    return { got, text: delivery.text };
  }
  function cellarAct(s, a, b) {
    const c = ensure(s).cellar;
    if (a === 'start') {
      const p = PROCESS.find(x => x[0] === b); if (!p) return fail('알 수 없는 작업입니다.');
      if (c.jobs.length >= c.slots) return fail('선반이 가득 찼습니다.');
      if (!canPay(s, p[3])) return fail(`${costLabel(p[3])}${josa(costLabel(p[3]), '이', '가')} 필요합니다.`);
      const V = window.GardenVariety, job = { p: p[0], ready: s.day + p[2] };
      if (V) {
        const { taken } = V.use(s, () => pay(s, p[3]), { high: () => !V.V(s).opt.useLow }, ['bag']);
        job.lv = Math.round(V.avg(taken));
      } else pay(s, p[3]);
      c.jobs.push(job);
      F.save(s);
      return ok(`${p[1]}${josa(p[1], '을', '를')} 시작했습니다. ${p[2]}일 뒤에 완성됩니다.`, { panel: 'cellar' });
    }
    if (a === 'collect') {
      const done = c.jobs.filter(j => j.ready <= s.day); if (!done.length) return fail('아직 완성된 것이 없습니다.');
      c.jobs = c.jobs.filter(j => j.ready > s.day);
      const { got, text } = receiveCellar(s, done);
      F.save(s);
      return ok(`저장실에서 꺼냈습니다 · ${F.inventoryText(got)}${text ? ' ' + text : ''}`, { panel: 'cellar' });
    }
    if (a === 'expand') {
      if (c.slots >= 5) return fail('더 늘릴 수 없습니다.');
      if (s.gold < 1000 || num(s.inventory.timber) < 10) return fail(`${window.coin(1000)}과 목재 10개가 필요합니다.`);
      s.gold -= 1000; F.removeItem(s, 'timber', 10); c.slots++; F.save(s);
      return ok(`저장실 선반이 ${c.slots}칸이 되었습니다.`, { panel: 'cellar' });
    }
    return fail('알 수 없는 동작입니다.');
  }

  /* ================= 4. 납품 목록 ================= */
  const BUNDLES = [
    ['spring', '봄 바구니', '응접실 창가 화분대', { pea: 3, turnip: 5, wild_greens: 2, violet: 1 }, { gold: 300, items: { strawberry_seed: 6 } }],
    ['summer', '여름 바구니', '뒤뜰 차양', { tomato: 3, corn: 2, blueberry: 5, raspberry: 2 }, { gold: 300, items: { blueberry_seed: 4 } }],
    ['autumn', '가을 바구니', '식당 장식 선반', { pumpkin: 1, eggplant: 3, sweet_potato: 3, chestnut: 3, mushroom: 2 }, { gold: 400, items: { pumpkin_seed: 3 } }],
    ['winter', '겨울 바구니', '현관 겨울 장식', { spinach: 3, leek: 2, sprouts: 3, holly: 2 }, { gold: 400, items: { winter_stew: 2 } }],
    ['pond', '연못 수조', '서재 수조', { crucian: 1, carp: 1, loach: 1, trout: 1, perch: 1 }, { gold: 300, rod: true }],
    ['pantry', '주방 찬장', '주방 찬장', { jam: 1, pickles: 1, cheese: 1, dried_herb: 1, egg: 3, milk: 2 }, { gold: 300, slot: true }],
    ['parlor', '응접실 진열장', '응접실 진열장', { rose: 3, rosewater: 1, apple: 2, pear: 2, white_strawberry: 1 }, { gold: 500, decor: 'silver_vase' }]
  ];
  const bundleDone = s => Object.keys(ensure(s).bundles.done).length;
  function bundlesTab(s, icon) {
    const c = ensure(s).bundles;
    return `<div class="notice">완료 ${bundleDone(s)} / ${BUNDLES.length}</div>` +
      BUNDLES.map(([id, name, place, need, reward]) => {
        const done = !!c.done[id], got = c.given[id] || {};
        const rows = Object.entries(need).map(([item, n]) => {
          if (done || got[item]) return `<span class="bundle-item given">${icon(item)} ${I[item].name} ${n}개 ✓</span>`;
          const owned = F.owned(s, item);
          return `<button class="small-btn bundle-item" data-content="bundle:${id}:${item}" ${owned >= n ? '' : 'disabled'}>${icon(item)} ${I[item].name} ${owned}/${n}</button>`;
        }).join('');
        const prize = [coin(reward.gold), reward.items ? F.inventoryText(reward.items) : '', reward.rod ? '낚싯대 손질(초록 구간 넓어짐)' : '', reward.slot ? '저장실 선반 +1칸' : '', reward.decor ? '기념품 ‘' + DECO[reward.decor][0] + '’' : ''].filter(Boolean).join(' · ');
        return `<div class="list-card ${done ? 'completed' : ''}"><div class="row"><h3>${name} <small>${place}</small></h3><span class="tag ${done ? 'complete' : ''}">${done ? '완료' : Object.keys(got).length + '/' + Object.keys(need).length}</span></div>
          <div class="bundle-row">${rows}</div><p class="progress-copy">보상 · ${prize}</p></div>`;
      }).join('');
  }
  function bundleAct(s, id, item) {
    const c = ensure(s), b = BUNDLES.find(x => x[0] === id); if (!b || c.bundles.done[id]) return fail('이미 끝난 목록입니다.');
    if (!Object.hasOwn(b[3], item)) return fail('납품 목록에 없는 물품입니다.');
    const n = b[3][item];
    if (c.bundles.given[id]?.[item]) return fail('이미 납품한 물품입니다.');
    if (F.owned(s, item) < n) return fail(`${I[item].name} ${n}개가 필요합니다.`);
    // 품종 장부까지 갱신된 상태로 한 번만 자동 저장한다.
    const V = window.GardenVariety;
    const deliver = () => bundleDeliver(s, c, b, item, n);
    const r = V ? V.use(s, deliver, { high: () => !V.V(s).opt.useLow }).r : deliver();
    if (r.ok) F.save(s);
    return r;
  }
  function bundleDeliver(s, c, b, item, n) {
    const id = b[0];
    if (!F.removeItem(s, item, n)) return fail(`${I[item].name} ${n}개가 필요합니다.`);
    const given = (c.bundles.given[id] ||= {}); given[item] = s.day;
    let text = `${b[1]}에 ${I[item].name} ${n}개를 납품했습니다.`;
    if (Object.keys(given).length === Object.keys(b[3]).length) {
      c.bundles.done[id] = s.day; const r = b[4], got = [grant(s, r)];
      if (r.rod) { c.rodLevel = 1; got.push('낚싯대 손질'); }
      if (r.slot) { c.cellar.slots = Math.min(6, c.cellar.slots + 1); got.push('저장실 선반 +1칸'); }
      if (r.decor) { c.owned[r.decor] = s.day; got.push(`기념품 ‘${DECO[r.decor][0]}’`); }
      F.AFFINITY.award(s, 'sebastian', 5);
      say(s, `${b[1]} 납품 완료`, `${b[2]}${josa(b[2], '이', '가')} 내 밭에서 난 것들로 채워졌다.`);
      text = `${b[1]} 완료! ${b[2]}${josa(b[2], '이', '가')} 채워졌습니다 · ${got.filter(Boolean).join(' · ')}`;
      if (bundleDone(s) === BUNDLES.length && !c.bundles.all) {
        c.bundles.all = s.day; s.gold += 2500; c.owned.garden_plaque = s.day;
        say(s, '팬텀하이브 정원 인증패', '납품 목록 일곱 개를 모두 채웠다. 도련님의 인장이 찍힌 인증패를 받았다.');
        text += ` · 모든 목록 완료! ${window.coin(2500)}과 기념품 ‘정원 인증패’를 받았습니다.`;
      }
    }
    return ok(text, { tab: 'bundles' });
  }

  /* ================= 5. 연간 감사 ================= */
  function auditScore(s, year) {
    const c = ensure(s), base = c.audit.base;
    const earned = Math.max(0, num(s.stats.earned) - num(base.earned));
    const fests = Object.keys(c.festivals).filter(k => k.endsWith(':' + year)).length;
    const bonds = Object.values(c.bonds).reduce((n, v) => n + num(v), 0) + Object.keys(c.keepsake).length;
    const parts = [['출하 수입', Math.min(30, Math.floor(earned / 200)), 30], ['도감 기록', Math.min(25, Math.floor(count(s) * .4)), 25], ['납품 목록', bundleDone(s) * 3, 21],
      ['축제 참가', fests * 3, 12], ['저택 사람들', Math.min(8, Math.floor(bonds / 2)), 8], ['스네이크와 방문객', Math.min(4, Object.values(c.guests || {}).filter(g => num(g.rel) >= 20).length), 4]];
    const biz = G.bizAuditPart?.(s, year); if (biz) parts.push(biz);   // 5단계 팬텀 사 사업(business.js)
    const total = parts.reduce((n, p) => n + p[1], 0);
    return { parts, total, grade: total >= 80 ? 'S' : total >= 60 ? 'A' : total >= 35 ? 'B' : 'C' };
  }
  const AUDIT = {
    S: [3000, '출하, 납품, 기록까지 전부 기준을 넘었어. 역시 내 눈이 틀리지 않았군.', '올해 팬텀하이브의 식탁은 네 밭에서 나왔어. 상여금은 세바스찬한테 받아 가.'],
    A: [1800, '기준은 충분히 넘었어. 빈칸이 몇 군데 있긴 한데, 내년에 채우면 돼.', '잘했어. 상여금은 세바스찬한테 받아 가.'],
    B: [900, '지금 밭 크기라면 납품량을 좀 더 늘릴 수 있겠어.', '내년에는 납품 목록부터 채워 봐. 상여금은 조금만 넣었어.'],
    C: [300, '……장부가 거의 비어 있네. 한 해 동안 뭘 한 거야?', '됐어. 내년 감사 때는 이 종이가 꽉 차 있길 바랄게.']
  };

  /* ================= 6. 친밀도 100 일화 · 함께 보내기 ================= */
  const BOND4 = {
    sebastian: ['손에 맞춘 가위', 'silver_shears', ['피니, 손 좀 내밀어 보세요.', '피니안|어, 가위예요? 엄청 반짝거려요! 제가 쥐면 부러지지 않을까요?',
      '피니의 손에 맞춰 자루를 새로 달았습니다.', '자루만 벌써 세 번째군요.'],
      '세바스찬 씨가 내 손힘에 맞춘 은 전지가위를 주셨다.'],
    ciel: ['귀가 비뚤어진 토끼', 'funtom_rabbit', ['피니안. 이거 가져가.', '피니안|토끼 인형이요? 팬텀 사 상표가 달려 있어요!',
      '이번에 나온 시제품이야. 한쪽 귀가 좀 비뚤어졌는데 난 이쪽이 더 마음에 들더라.', '네게 주려고 따로 빼 뒀어. 이름은 네가 지어.'],
      '도련님이 한쪽 귀가 비뚤어진 토끼 인형을 따로 빼 두셨다가 내게 주셨다. 이름은 내가 짓기로 했다.'],
    bard: ['손잡이를 새로 단 팬', 'iron_pan', ['피니, 이거 받아. 내가 이 주방에 처음 왔을 때 쓰던 팬이야.', '피니안|바르도 씨 거잖아요! 제가 받아도 돼요?',
      '손잡이는 새로 달았어. 네가 쥐어도 안 휘게 두꺼운 걸로.', '……아니, 지금 시험해 보라는 소리는 아니었어.'],
      '바르도 씨가 처음 쓰던 무쇠 팬을 주셨다. 손잡이는 내 힘에 맞춰 두꺼운 것으로 바꿔 주셨다.'],
    meyrin: ['꽃무늬 햇빛', 'lace_curtain', ['피니, 이걸 받아 주십시오요! 린넨실에서 남은 레이스로 커튼을 만들었습니다요.', '피니안|메이린 씨가 직접요? 바느질 자국이 하나도 안 보여요!',
      '안경을 벗고 했습니다요. ……사실 세 번 다시 했습니다요.', '피니 방이 너무 썰렁해서 말입니다요! 대신 다음에 제 화분 받침 깨진 거, 같이 치워 주셔야 합니다요!'],
      '메이린 씨가 레이스 커튼을 만들어 주셨다. 아침 햇빛이 꽃무늬로 들어온다.'],
    tanaka: ['비어 있던 찻잔', 'tea_set', ['호호호. 피니 군, 이 찻잔을 받아 주시겠습니까.', '피니안|엄청 오래된 것 같아요. 제가 받아도 돼요?',
      '호호호. 선대 정원사가 쓰던 잔입니다. 오래 찬장에 있었지요.', '호호호. 오후 세 시에는 이 잔을 들고 오십시오. 다들 모이니까요.'],
      '타나카 씨가 선대 정원사가 쓰던 찻잔을 주셨다. 오후 세 시에는 다들 모인다고 하셨다.']
  };
  const HANG = {
    sebastian: [{ items: { tea: 1 } }, ['피니, 은식기 닦는 것을 도와주시겠습니까. 힘은 절반만 쓰세요.', '피니안|절반의 절반만 쓸게요! ……포크가 아직 곧아요!'],
      ['장미 가지를 함께 정리하지요. 저는 위쪽을, 피니는 아래쪽을 맡으세요.', '피니안|세바스찬 씨는 가시에 안 찔리세요? 저는 벌써 세 번째예요.']],
    ciel: [{ gold: 60 }, ['체스 한 판 둬. 규칙은 지난번에 알려 줬지.', '피니안|앞으로만 가는 말이 졸병이죠? ……어, 도련님, 제 왕이 없어졌어요.'],
      ['상회에 보낼 견본을 고르는 중이야. 네가 보기엔 어느 쪽이 더 잘 익었어?', '피니안|왼쪽이요! 꼭지가 더 싱싱해요. 냄새도 왼쪽이 더 달아요.']],
    bard: [{ items: { bread: 2 } }, ['감자 껍질 좀 같이 벗기자. 칼은 내가 쥘 테니까 너는 씻기만 해.', '피니안|씻는 건 자신 있어요! ……어, 감자가 으깨졌어요.'],
      ['새 소스를 만들었는데 맛 좀 봐라. 솔직하게 말해도 돼.', '피니안|매워요! 근데 맛있어요! 근데 매워요!']],
    meyrin: [{ items: { rose_seed: 2 } }, ['피니, 이불 터는 걸 같이 합시다요! 하나, 둘, 셋에 터는 겁니다요.', '피니안|하나, 둘, 셋! ……메이린 씨, 이불이 지붕 위로 올라갔어요.'],
      ['창가 화분에 물 주는 시간입니다요. 피니가 주면 꽃이 더 좋아하는 것 같습니다요.', '피니안|물은 뿌리 쪽에 천천히 주면 돼요. 메이린 씨도 잘하시는데요!']],
    tanaka: [{ items: { tea: 1 } }, ['호호호. 차 한 잔 하고 가십시오. 오늘은 말린 허브를 넣었습니다.', '피니안|맛있어요! ……타나카 씨, 저도 그렇게 작은 잔에 마셔야 돼요?'],
      ['호호호. 오래된 정원 사진을 정리하던 참입니다. 이 나무가 지금의 그 사과나무지요.', '피니안|이렇게 작았어요? 지금은 제 키의 세 배예요!']]
  };

  /* ================= 7. 꾸미기 ================= */
  // id: [이름, 임시 그림, 구입가(0이면 비매품), 정원에 둘 수 있는지, 얻는 곳]
  const DECO = {
    potted_fern: ['고사리 화분', '🪴', 150, true, '주문'], rag_rug: ['조각천 깔개', '🧶', 200, false, '주문'], wall_print: ['식물 세밀화', '🖼️', 250, false, '주문'],
    birdhouse: ['새집', '🏠', 300, true, '주문'], stone_rabbit: ['돌 토끼상', '🐇', 400, true, '주문'],
    silver_shears: ['은 전지가위', '✂️', 0, false, '세바스찬'], funtom_rabbit: ['팬텀 사 토끼 인형', '🐰', 0, false, '시엘'], iron_pan: ['무쇠 프라이팬', '🍳', 0, false, '바르도'],
    lace_curtain: ['레이스 커튼', '🪟', 0, false, '메이린'], tea_set: ['찻잔 한 벌', '🫖', 0, false, '타나카'],
    prize_ribbon: ['품평회 리본', '🎀', 0, false, '꽃 품평회'], fruit_basket: ['과일 바구니', '🧺', 0, false, '여름 과일 시식회'], harvest_wreath: ['밀짚 리스', '🌾', 0, true, '수확 감사제'],
    feast_candle: ['성찬 촛대', '🕯️', 0, false, '겨울 성찬'], silver_vase: ['은 꽃병', '🏺', 0, false, '응접실 진열장 납품'], garden_plaque: ['정원 인증패', '🏅', 0, true, '납품 목록 전체'],
    forest_lantern: ['숲의 등불', '🏮', 0, true, '깊은 숲 10층']
  };
  const room3 = F.hallAt;
  const SLOTS = {
    window: ['방 · 창가', 'hall3', room3(350, 270)], wall: ['방 · 벽', 'hall3', room3(150, 270)], bedside: ['방 · 침대 곁', 'hall3', room3(228, 292)],
    shelf: ['방 · 선반', 'hall3', room3(458, 270)], floor: ['방 · 바닥', 'hall3', room3(380, 365)],
    fountain: ['정원 · 분수 옆', 'garden', { x: 11.9, y: 21.1 }], glass: ['정원 · 온실 앞', 'garden', { x: 8.3, y: 22.5 }], pond: ['정원 · 연못가', 'garden', { x: 28.7, y: 19.4 }]
  };
  function decorPanel(s) {
    const c = ensure(s), placed = Object.values(c.decor);
    const slots = Object.entries(SLOTS).map(([id, [name, map]]) => {
      const cur = c.decor[id], options = Object.keys(c.owned).filter(d => DECO[d] && !placed.includes(d) && (map !== 'garden' || DECO[d][3]));
      return `<div class="list-card"><div class="row"><h3>${name}</h3><span class="tag ${cur ? 'complete' : ''}">${cur ? DECO[cur][1] + ' ' + DECO[cur][0] : '비어 있음'}</span></div>
        <div class="bundle-row">${cur ? `<button class="small-btn" data-content="decor:clear:${id}">치우기</button>` : ''}${options.map(d => `<button class="small-btn" data-content="decor:put:${id}:${d}">${DECO[d][1]} ${DECO[d][0]}</button>`).join('')}${!cur && !options.length ? '<small>놓을 수 있는 장식이 없습니다.</small>' : ''}</div></div>`;
    }).join('');
    const shop = Object.entries(DECO).filter(([id, d]) => d[2] && !c.owned[id]).map(([id, d]) => `<button class="small-btn" data-content="decor:buy:${id}" ${s.gold >= d[2] ? '' : 'disabled'}>${d[1]} ${d[0]} · ${window.priceTag(d[2])}</button>`).join('');
    const locked = Object.entries(DECO).filter(([id, d]) => !d[2] && !c.owned[id]).map(([, d]) => `${d[0]}(${d[4]})`).join(', ');
    return `<div class="notice">현재 예산 ${window.priceTag(s.gold)}</div>${slots}
      ${shop ? `<h3 class="book-heading">세바스찬에게 주문하기</h3><div class="bundle-row">${shop}</div>` : ''}${locked ? `<p class="progress-copy">아직 없는 장식 · ${locked}</p>` : ''}`;
  }
  function decorAct(s, a, b, d) {
    const c = ensure(s);
    if (a === 'buy') { const x = DECO[b]; if (!x?.[2] || c.owned[b]) return fail('주문할 수 없는 장식입니다.'); if (s.gold < x[2]) return fail(`${coinJosa(x[2],'이','가')} 필요합니다.`); s.gold -= x[2]; c.owned[b] = s.day; F.save(s); return ok(`${x[0]}${josa(x[0], '을', '를')} 주문했습니다.`, { panel: 'decor' }); }
    if (a === 'clear') { delete c.decor[b]; F.save(s); return ok('장식을 치웠습니다.', { panel: 'decor' }); }
    if (a === 'put') {
      if (!SLOTS[b] || !c.owned[d] || Object.values(c.decor).includes(d) || (SLOTS[b][1] === 'garden' && !DECO[d][3])) return fail('여기에는 놓을 수 없습니다.');
      c.decor[b] = d; F.save(s); return ok(`${SLOTS[b][0]}에 ${DECO[d][0]}${josa(DECO[d][0], '을', '를')} 놓았습니다.`, { panel: 'decor' });
    }
    return fail('알 수 없는 동작입니다.');
  }

  /* ================= 8. 축제 놀이 ================= */
  const GAMES = {
    flowerShow: ['memory', '꽃꽂이 순서 외우기', '메이린이 꽃병에 꽂는 순서를 보여 줍니다. 같은 순서로 골라 주세요.', ['🌹', '🪻', '🌼', '🌷'], 5, 'prize_ribbon'],
    summerTasting: ['timing', '과일 썰기', '바르도의 구령에 맞춰 과일을 썹니다. 표시가 초록 구간에 들어오면 누르세요.', null, 3, 'fruit_basket'],
    harvestThanks: ['timing', '호박 무게 달기', '저울 바늘이 눈금에 왔을 때 멈춰서 호박 무게를 잽니다.', null, 3, 'harvest_wreath'],
    winterFeast: ['memory', '촛불 켜는 순서', '세바스찬이 식탁의 촛불을 켜는 순서를 보여 줍니다. 같은 순서로 켜 주세요.', ['🕯️', '🕯️', '🕯️', '🕯️'], 6, 'feast_candle']
  };
  let game = null, mini = null, refreshPanel = () => {};
  function gamePanel(s) {
    if (!game) return '<div class="notice">지금은 축제 놀이가 열리지 않았습니다.</div>';
    const g = GAMES[game.fest];
    if (game.result) return `<div class="day-summary"><div class="day-leaf">${game.score === 3 ? '🏆' : '🎉'}</div><h3>${g[1]} · ${['아쉬워요', '괜찮아요', '잘했어요', '완벽해요'][game.score]}</h3><p>${esc(game.result)}</p><div class="big-actions"><button class="primary" data-command="close">돌아가기</button></div></div>`;
    return `<div class="fest-game" data-kind="${g[0]}"><p class="notice">${g[2]}</p><div class="fest-stage"></div><p class="progress-copy fest-status"></p></div>`;
  }
  function finishGame(s, hits, total) {
    const c = ensure(s), g = GAMES[game.fest], score = hits >= total ? 3 : hits >= total / 2 ? 2 : hits > 0 ? 1 : 0;
    c.festGames[game.key] = score; const gold = [30, 80, 150, 250][score]; s.gold += gold;
    let text = `${coinJosa(gold,'을','를')} 받았습니다.`;
    if (score === 3 && !c.owned[g[5]]) { c.owned[g[5]] = s.day; text += ` 기념품 ‘${DECO[g[5]][0]}’${josa(DECO[g[5]][0], '을', '를')} 받았습니다.`; }
    game.score = score; game.result = text; F.save(s); stopMini(); refreshPanel();
  }
  window.addEventListener?.('finny-pause', ({detail}) => {
    if (!mini?.step) return;
    cancelAnimationFrame(mini.raf);
    if (!detail) {
      mini.last = performance.now();
      mini.raf = requestAnimationFrame(mini.step);
    }
  });
  function stopMini() { if (mini) { cancelAnimationFrame(mini.raf); (mini.timers || []).forEach(clearTimeout); mini = null; } }
  function mountGame(box, s) {
    const g = GAMES[game.fest], stage = box.querySelector('.fest-stage'), status = box.querySelector('.fest-status'); if (!stage) return;
    stopMini();
    const ext = G.FEST_KINDS?.[g[0]];   // festivals.js의 새 놀이(달걀 찾기·향신료 배합·박자·힘 막대·상자 따라가기)
    if (ext) { ext({ stage, status, g, s, done: (h, t) => { if (game && !game.result) finishGame(s, h, t); }, set: m => { mini = m; }, get: () => mini }); return; }
    if (g[0] === 'timing') {
      const round = () => {
        const zone = game.fest === 'harvestThanks' ? 14 : 20, start = 12 + Math.random() * (76 - zone);
        stage.innerHTML = `<div class="fishing-bar"><i class="fishing-zone" style="left:${start}%;width:${zone}%"></i><b class="fishing-mark"></b></div><div class="fishing-row"><button class="primary" data-mini="hit">${game.fest === 'harvestThanks' ? '멈추기' : '썰기'}</button></div>`;
        status.textContent = `${game.round + 1} / ${g[4]}번째 · 맞힌 횟수 ${game.hits}`;
        const mark = stage.querySelector('.fishing-mark');
        mini = { pos: 0, dir: 1, last: performance.now(), zone: [start, start + zone], raf: 0, hit: () => {
          const m = mini; if (!m) return; cancelAnimationFrame(m.raf); mini = null;
          if (m.pos >= m.zone[0] - 1 && m.pos <= m.zone[1] + 1) game.hits++;
          game.round++; if (game.round >= g[4]) finishGame(s, game.hits, g[4]); else round();
        } };
        const step = t => { if (!mini) return; if (window.finnyPaused) return; const dt = Math.min(.05, (t - mini.last) / 1000); mini.last = t; mini.pos += mini.dir * (80 + game.round * 18) * dt;
          if (mini.pos > 100) { mini.pos = 100; mini.dir = -1; } if (mini.pos < 0) { mini.pos = 0; mini.dir = 1; } mark.style.left = mini.pos + '%'; mini.raf = requestAnimationFrame(step); };
        mini.step = step; mini.raf = requestAnimationFrame(step);
        stage.querySelector('[data-mini]').onclick = () => mini?.hit();
      };
      round();
    } else {
      const seq = Array.from({ length: g[4] }, () => Math.floor(Math.random() * 4)), labels = g[3];
      stage.innerHTML = `<div class="memory-row">${labels.map((l, i) => `<button class="memory-cell" data-mini="${i}" disabled><span>${l}</span><small>${i + 1}</small></button>`).join('')}</div>`;
      const cells = [...stage.querySelectorAll('.memory-cell')];
      mini = { timers: [], input: 0, pick: i => {
        if (!mini || !mini.ready) return;
        if (seq[mini.input] !== i) return finishGame(s, mini.input, g[4]);
        cells[i].classList.add('lit'); setTimeout(() => cells[i]?.classList.remove('lit'), 180);
        mini.input++; status.textContent = `${mini.input} / ${g[4]}`;
        if (mini.input >= g[4]) finishGame(s, g[4], g[4]);
      } };
      status.textContent = '순서를 잘 보세요…';
      const owner = mini;
      const cues = [];
      const cue = (run, at) => cues.push({run, at});
      seq.forEach((v, k) => { cue(() => cells[v]?.classList.add('lit'), 500 + k * 700); cue(() => cells[v]?.classList.remove('lit'), 1000 + k * 700); });
      cue(() => { if (!mini) return; mini.ready = true; cells.forEach(b => { b.disabled = false; }); status.textContent = '같은 순서로 고르세요. 숫자 키 1~4도 쓸 수 있습니다.'; cells[0].focus(); }, 700 + seq.length * 700);
      let elapsed=0; owner.last=performance.now();
      const play = now => {
        if (mini !== owner) return;
        if (window.finnyPaused) return;
        elapsed += Math.min(100, Math.max(0, now - owner.last));
        owner.last = now;
        while (cues.length && elapsed >= cues[0].at) cues.shift().run();
        if (cues.length) owner.raf=requestAnimationFrame(play);
      };
      owner.step=play; owner.raf=requestAnimationFrame(play);
      cells.forEach((b, i) => { b.onclick = () => mini?.pick(i); });
    }
  }

  /* ================= 9. 깊은 숲 탐사 ================= */
  const DEEP_MAX = 10;
  const pick = list => list[Math.floor(Math.random() * list.length)];
  function deepLoot(s, floor) {
    const seasonal = FORAGE[season(s).index];
    if (floor >= 7 && Math.random() < .35) return pick(['amber', 'truffle']);
    if (floor >= 4 && Math.random() < .5) return pick(['iron', 'old_coin', 'mushroom', 'chestnut']);
    return pick(['timber', 'fiber', 'stone', ...seasonal]);
  }
  const lootText = loot => Object.keys(loot).length ? F.inventoryText(loot) : '없음';
  function deepPanel(s, icon) {
    const c = ensure(s).deep, run = c.run;
    if (num(s.stats.enemiesDefeated) < 3) return `<div class="notice">덤불 너머로 좁은 길이 이어집니다. 아직은 들어갈 수 없습니다.</div>`;
    if (!run) return `<div class="notice">뒷숲보다 깊은 곳을 한 층씩 탐사합니다. 깊이 들어갈수록 귀한 것이 나오지만 침입자 잔당과 마주칠 수 있습니다.<br>가장 깊이 간 기록 · ${c.best}층 / ${DEEP_MAX}층</div>
      <div class="list-card"><h3>탐사 준비</h3><p>한 층을 들어갈 때마다 20분이 지나고, 채집에는 기력 ${F.ACTION_RP}이 듭니다. 체력이 바닥나면 쓰러져서 모은 것의 절반을 잃습니다. 음식을 챙겨 가세요.</p>
      <p class="progress-copy">체력 ${s.player.hp}/${s.player.maxHp} · 기력 ${s.player.rp}/${s.player.maxRp}</p><button class="primary" data-content="deep:start" ${s.player.hp > 20 && s.minutes < 1200 ? '' : 'disabled'}>탐사 시작</button>
      ${s.minutes >= 1200 ? '<p class="progress-copy">밤 8시 이후에는 들어갈 수 없습니다.</p>' : ''}</div>`;
    return `<div class="notice">깊은 숲 ${run.floor}층 · 체력 ${s.player.hp}/${s.player.maxHp} · 기력 ${s.player.rp}/${s.player.maxRp}<br>모은 것 · ${lootText(run.loot)}</div>
      <div class="list-card"><p>${esc(run.log)}</p></div>
      <div class="big-actions">${run.floor < DEEP_MAX ? '<button class="primary" data-content="deep:go">더 깊이 들어가기</button>' : ''}
      <button data-content="deep:forage" ${s.player.rp >= F.ACTION_RP ? '' : 'disabled'}>주변 채집하기 (기력 ${F.ACTION_RP})</button><button data-content="deep:back">돌아가기</button></div>`;
  }
  function deepEnd(s, lost) {
    const c = ensure(s).deep, loot = c.run.loot, floor = c.run.floor; c.run = null;
    if (lost) for (const id of Object.keys(loot)) { loot[id] = Math.floor(loot[id] / 2); if (!loot[id]) delete loot[id]; }
    const d = Object.keys(loot).length ? F.receiveItems(s, loot) : { text: '' };
    F.gainSkill(s, 'foraging', floor * 3); F.save(s);
    return `${lost ? '쓰러져서 숲 입구로 실려 나왔습니다. 모은 것의 절반을 잃었습니다.' : `${floor}층에서 돌아왔습니다.`} 가져온 것 · ${lootText(loot)}${d.text ? ' ' + d.text : ''}`;
  }
  function deepAct(s, a) {
    const c = ensure(s), dp = c.deep, p = s.player;
    if (a === 'start') {
      if (dp.run) return ok('', { panel: 'deep' });
      if (num(s.stats.enemiesDefeated) < 3 || p.hp <= 20 || s.minutes >= 1200) return fail('지금은 들어갈 수 없습니다.');
      dp.run = { floor: 1, loot: {}, log: '덤불을 헤치고 들어서자 햇빛이 가늘어집니다. 발밑에 낙엽이 두껍게 쌓여 있습니다.' };
      F.advanceMinutes(s, 20); F.save(s); return ok('깊은 숲 1층에 들어섰습니다.', { panel: 'deep' });
    }
    const run = dp.run; if (!run) return fail('탐사 중이 아닙니다.');
    const addLoot = (id, n = 1) => { run.loot[id] = num(run.loot[id]) + n; return `${I[id].name} ${n}개`; };
    if (a === 'back') return ok(deepEnd(s, false), { panel: 'deep' });
    if (a === 'forage') {
      if (!F.payRP(s)) return fail('기력이 부족합니다.');
      F.advanceMinutes(s, 10); const got = addLoot(deepLoot(s, run.floor), 1 + (Math.random() < .3 ? 1 : 0));
      run.log = `주변을 살펴 ${got}${josa(got, '을', '를')} 찾았습니다.`; F.save(s); return ok(run.log, { panel: 'deep' });
    }
    if (a === 'go') {
      if (run.floor >= DEEP_MAX) return fail('더 들어갈 길이 없습니다.');
      run.floor++; F.advanceMinutes(s, 20); const roll = Math.random(); let text;
      if (roll < .3) {
        const dmg = Math.max(4, 8 + run.floor * 3 - p.level * 2 - Math.floor(num(p.attack) / 10)); p.hp = Math.max(0, p.hp - dmg); s.stats.enemiesDefeated = num(s.stats.enemiesDefeated) + 1;
        text = `침입자 잔당과 마주쳤습니다! 한 손으로 밀쳐 냈지만 체력이 ${dmg} 줄었습니다. 달아난 자리에서 ${addLoot(run.floor >= 4 ? 'old_coin' : 'iron')}${josa('개', '을', '를')} 주웠습니다.`;
        if (p.hp <= 0) { p.hp = Math.max(1, Math.floor(p.maxHp * .25)); F.advanceMinutes(s, 60); return ok(deepEnd(s, true), { panel: 'deep' }); }
      } else if (roll < .45 && run.floor >= 3) text = `쓰러진 고목 밑에서 반짝이는 것을 발견했습니다. ${addLoot(pick(run.floor >= 6 ? ['amber', 'truffle'] : ['old_coin', 'mushroom']))}${josa('개', '을', '를')} 얻었습니다.`;
      else text = `${pick(['이끼 낀 바위 사이로 좁은 길이 이어집니다.', '머리 위로 나뭇가지가 지붕처럼 얽혀 있습니다.', '어디선가 물 흐르는 소리가 들립니다.', '오래된 사냥꾼의 표식이 나무에 새겨져 있습니다.'])} 가는 길에 ${addLoot(deepLoot(s, run.floor))}${josa('개', '을', '를')} 주웠습니다.`;
      if (run.floor > dp.best) {
        dp.best = run.floor; s.gold += run.floor * 40; text += ` 새 기록 ${run.floor}층! ${coinJosa(run.floor * 40,'을','를')} 받았습니다.`;
        if (run.floor === DEEP_MAX) { c.owned.forest_lantern = s.day; s.gold += 1000; say(s, '숲의 가장 깊은 곳', '깊은 숲 10층, 아무도 오지 않는 빈터에서 오래된 등불을 찾았다.'); text += ` 숲의 가장 깊은 빈터에서 오래된 등불을 찾았습니다. ${window.coin(1000)}과 장식 ‘숲의 등불’을 얻었습니다.`; }
      }
      run.log = text; F.save(s); return ok(`깊은 숲 ${run.floor}층`, { panel: 'deep' });
    }
    return fail('알 수 없는 동작입니다.');
  }

  /* ================= 10. 고양이 ================= */
  const CAT_NAMES = ['타르트', '그을음', '비로드'];
  const catObj = { id: 'gardenCat', kind: 'inspect', live: true, act: ['cat', 'touch'], label: '검은 고양이' };
  const CAT_AREA = [18.6, 16.9, 23.4, 19.3], CAT_STRAY = { x: 19.1, y: 13.6 };
  const rnd = (...k) => (hash(...k) % 10000) / 10000;
  function catPose(s, now = performance.now()) {
    const c = s.content?.cat || {};
    if (!c.adopted) return { ...CAT_STRAY, sit: true, dir: 1 };
    const t = now / 1000, seg = Math.floor(t / 9), local = t - seg * 9, [x0, y0, x1, y1] = CAT_AREA;
    const at = k => ({ x: x0 + rnd('cat', k, 'x') * (x1 - x0), y: y0 + rnd('cat', k, 'y') * (y1 - y0) }), A = at(seg), B = at(seg + 1);
    if (local < 4) { const k = local / 4; return { x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k, sit: false, dir: B.x < A.x ? -1 : 1, step: Math.floor(now / 200) % 2 }; }
    return { x: B.x, y: B.y, sit: true, dir: B.x < A.x ? -1 : 1 };
  }
  let catState = null;
  Object.defineProperty(catObj, 'x', { enumerable: true, get: () => catState ? catPose(catState).x : 0 });
  Object.defineProperty(catObj, 'y', { enumerable: true, get: () => catState ? catPose(catState).y : 0 });
  const catVisible = s => { const c = s.content?.cat || {}; return !!c.adopted || (F.opened(s) && s.day >= 5 && s.minutes >= 480 && s.minutes < 1080 && s.weather !== 'rain'); };
  function syncCat(s) {
    catState = s; const objs = F.MAPS.garden.objects, at = objs.indexOf(catObj), want = catVisible(s);
    const c = s.content?.cat || {}; catObj.label = c.adopted ? `고양이 ‘${c.name}’ · 쓰다듬기` : '검은 고양이 · 살펴보기';
    if (want && at < 0) objs.push(catObj); if (!want && at >= 0) objs.splice(at, 1);
  }
  const catHearts = [];
  function catAct(s, a, b) {
    const c = ensure(s), cat = c.cat;
    if (a === 'name') {
      // 이름은 직접 적는다(추천 이름을 눌러도 된다). 이미 지은 이름도 다시 고칠 수 있다.
      const name = String(b || '').replace(/[:<>"'`\\]/g, '').trim().slice(0, 10);
      if (cat.fed < 3 && !cat.adopted) return fail('지금은 이름을 지을 수 없습니다.');
      if (!name) return fail('이름을 적어 주세요.');
      if (cat.adopted) {
        if (cat.renamed) return fail('이름은 한 번만 고칠 수 있습니다.');
        if (name === cat.name) return fail('지금 이름과 같습니다.');
        const old = cat.name; cat.name = name; cat.renamed = s.day; syncCat(s); F.save(s);
        return ok(`‘${old}’의 이름을 ‘${name}’${josa(name, '으로', '로')} 고쳤습니다.`, { close: true });
      }
      cat.adopted = s.day; cat.name = name; syncCat(s); say(s, `고양이 ‘${name}’`, `정원에 눌러앉은 검은 고양이에게 ${name}${josa(name, '이라는', '라는')} 이름을 지어 주었다.`); F.save(s);
      return ok(`검은 고양이의 이름은 이제 ‘${name}’입니다. 정원에서 함께 지냅니다.`, { close: true });
    }
    if (a === 'rename') return cat.adopted ? ok('', { panel: 'cat' }) : fail('아직 이름이 없습니다.');
    if (a !== 'touch') return fail('알 수 없는 동작입니다.');
    if (cat.adopted) {
      if (cat.petDay === s.day) return cat.renamed ? fail(`오늘은 이미 ‘${cat.name}’${josa(cat.name, '을', '를')} 쓰다듬었습니다.`) : ok('', { panel: 'cat' });   // 오늘 쓰다듬었으면 이름을 고칠 수 있는 창을 연다(이름은 한 번만 고칠 수 있다)
      cat.petDay = s.day; catHearts.push(performance.now()); F.save(s);
      return ok(`‘${cat.name}’${josa(cat.name, '이', '가')} 가르랑거립니다.`);
    }
    if (cat.fed >= 3) return ok('', { panel: 'cat' });
    if (cat.lastFed === s.day) return fail('고양이가 배부른 얼굴로 앞발을 핥고 있습니다. 내일 다시 와 보세요.');
    const fish = fishOwned(s)[0];
    if (!fish) return fail('검은 고양이가 이쪽을 빤히 봅니다. 물고기를 가져오면 좋아할 것 같습니다.');
    F.removeItem(s, fish, 1); cat.fed++; cat.lastFed = s.day; F.save(s);
    if (cat.fed >= 3) return ok(`${I[fish].name}${josa(I[fish].name, '을', '를')} 주었습니다. 고양이가 다리에 몸을 비빕니다!`, { panel: 'cat' });
    return ok(`${I[fish].name}${josa(I[fish].name, '을', '를')} 주었습니다. 고양이가 조금 가까이 왔습니다. (${cat.fed}/3)`);
  }
  const catPanel = s => { const cat = ensure(s).cat, named = !!cat.adopted;
    return `<div class="notice">${named ? `‘${cat.name}’${josa(cat.name, '은', '는')} 오늘 이미 쓰다듬었습니다. 이름은 한 번만 고칠 수 있습니다. 고치려면 새 이름을 적어 주세요.` : '검은 고양이가 정원을 떠나지 않습니다. 이름을 지어 주세요.'}</div>
      <div class="rk-name cat-name"><input data-cat-name maxlength="10" placeholder="${named ? '새 이름' : '이름을 적어 주세요'}" value="${named ? cat.name : ''}"><button class="primary" data-cat-go>${named ? '이름 고치기' : '이 이름으로 짓기'}</button></div>
      <p class="cat-hint">추천 이름을 누르면 칸에 적힙니다. 옆의 단추를 눌러야 정해집니다.</p>
      <div class="big-actions">${CAT_NAMES.map(n => `<button data-cat-pick="${n}">${n}</button>`).join('')}</div>`; };
  function drawCat(c, x, y, p) {
    const im = H.img('cat.webp');
    if (im) {
      const face = p.dir < 0 ? 2 : 3;
      H.cell(c, im, 4, 3, p.sit ? 8 + face : face * 2 + Number(!!p.step), x, y, 41, .94);
      return;
    }
    c.save(); c.translate(x, y); c.scale(p.dir, 1);
    c.globalAlpha = .22; c.fillStyle = '#2d3b22'; c.beginPath(); c.ellipse(0, 0, 11, 4, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#23211f'; c.strokeStyle = '#23211f'; c.lineWidth = 3; c.lineCap = 'round';
    if (p.sit) { c.beginPath(); c.ellipse(0, -8, 7, 9, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-6, -2); c.quadraticCurveTo(-14, -2, -11, -10); c.stroke(); c.beginPath(); c.arc(3, -19, 6, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(-2, -23); c.lineTo(0, -29); c.lineTo(3, -24); c.moveTo(4, -24); c.lineTo(7, -29); c.lineTo(8, -22); c.fill(); }
    else { c.beginPath(); c.ellipse(0, -9, 11, 5.5, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-10, -10); c.quadraticCurveTo(-18, -14, -15, -22); c.stroke();
      const k = p.step ? 2 : -2; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-6, -5); c.lineTo(-6 + k, 0); c.moveTo(6, -5); c.lineTo(6 - k, 0); c.stroke();
      c.beginPath(); c.arc(11, -14, 5.5, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(7, -18); c.lineTo(8, -24); c.lineTo(11, -19); c.moveTo(12, -19); c.lineTo(15, -24); c.lineTo(16, -17); c.fill(); }
    c.fillStyle = '#d8c24a'; const ex = p.sit ? 3 : 11, ey = p.sit ? -20 : -15; c.fillRect(ex - 3, ey, 2, 2); c.fillRect(ex + 2, ey, 2, 2);
    c.restore();
  }

  /* ---------------- 지도에 놓는 것 ---------------- */
  const pantry = F.MAPS.hall.objects.find(o => o.id === 'pantry');
  F.MAPS.hall.objects.push({ id: 'cellar', kind: 'inspect', live: true, panel: 'cellar', x: pantry.x + 1.9, y: pantry.y + .15, label: '저장실 선반 · 가공' });

  /* ---------------- 확장 등록 ---------------- */
  G.extend({
    ensure(c, s) {
      for (const k of ['owned', 'decor', 'keepsake', 'hang', 'festGames']) if (!rec(c[k])) c[k] = {};
      if (!rec(c.cellar)) c.cellar = {}; c.cellar.slots = clamp(num(c.cellar.slots) || 3, 3, 6); if (!Array.isArray(c.cellar.jobs)) c.cellar.jobs = [];
      c.cellar.jobs = c.cellar.jobs.filter(j => rec(j) && PROCESS.some(p => p[0] === j.p));
      if (!rec(c.bundles)) c.bundles = {}; for (const k of ['given', 'done']) if (!rec(c.bundles[k])) c.bundles[k] = {};
      if (!rec(c.audit)) c.audit = { year: season(s).year, base: { earned: num(s.stats?.earned) } };
      if (!rec(c.audit.base)) c.audit.base = { earned: num(s.stats?.earned) };
      if (!rec(c.deep)) c.deep = { best: 0, run: null }; c.deep.best = num(c.deep.best); if (!rec(c.deep.run)) c.deep.run = null;
      if (!rec(c.cat)) c.cat = { fed: 0 }; c.cat.fed = num(c.cat.fed);
      for (const k of Object.keys(c.decor)) if (!SLOTS[k] || !DECO[c.decor[k]]) delete c.decor[k];
      syncCat(s);
    },
    scenes(s, npc) {
      const c = ensure(s), out = [];
      const e = slot(s, npc);
      if (e) out.push({ title: '지금 뭐 하고 있어요?', start: () => ok(`${N[npc]} · ${e[4]}`, { lines: [e[5]], sceneTitle: e[4] }) });
      if (npc === 'ciel' && season(s).year > c.audit.year) out.push({ title: `연간 정원 감사 · ${c.audit.year}년째`, start: () => {
        const year = c.audit.year, r = auditScore(s, year), a = AUDIT[r.grade];
        c.audit.year = season(s).year; c.audit.base = { earned: num(s.stats.earned) }; c.audit['grade' + year] = r.grade; s.gold += a[0];
        say(s, `${year}년째 정원 감사`, `도련님께 ${year}년째 정원 감사를 받았다. ${r.grade}등급이었다.`); F.save(s);
        return ok(`${year}년째 정원 감사 ${r.grade}등급(${r.total}점) · 상여금 ${coin(a[0])}`, { sceneTitle: '연간 정원 감사', lines: ['피니안. 한 해가 지났어. 정원 장부를 감사한 결과를 말해 줄게.', a[1], a[2], '피니안|네, 도련님! 내년에는 더 많이 기를게요!'] });
      } });
      const b4 = BOND4[npc];
      if (b4 && num(c.bonds[npc]) >= 3 && num(s.relationships[npc]) >= 100 && !c.keepsake[npc]) out.push({ title: `일화 · ${b4[0]}`, start: () => {
        c.keepsake[npc] = s.day; c.owned[b4[1]] = s.day; say(s, `${N[npc]} · ${b4[0]}`, b4[3]); F.save(s);
        return ok(`일화 · ${b4[0]} · 기념품 ‘${DECO[b4[1]][0]}’`, { lines: b4[2], sceneTitle: b4[0] });
      } });
      if (num(c.bonds[npc]) >= 3 && s.day - num(c.hang[npc]?.day) >= 7) out.push({ title: '함께 시간 보내기 (30분)', start: () => {
        const h = HANG[npc], n = num(c.hang[npc]?.n);
        if (s.day - num(c.hang[npc]?.day) < 7) return fail('이미 함께 시간을 보냈습니다.');
        c.hang[npc] = { day: s.day, n: n + 1 };
        const gain = F.AFFINITY.award(s, npc, .5); F.advanceMinutes(s, 30); const got = grant(s, h[0]); F.save(s);
        return ok(`${N[npc]}${josa(N[npc], '과', '와')} 시간을 보냈습니다 · ${F.AFFINITY.text(gain)} · ${got}`, { lines: h[1 + n % 2], sceneTitle: '함께 보내는 시간' });
      } });
      if (npc === 'sebastian' && c.cat.adopted && !c.cat.told) out.push({ title: '일화 · 정원의 고양이', start: () => {
        if (c.cat.told) return fail('이미 들은 일화입니다.');
        c.cat.told = s.day; const gain = F.AFFINITY.award(s, 'sebastian', 5), n = c.cat.name;
        say(s, '세바스찬 · 정원의 고양이', `세바스찬 씨가 ${n}${josa(n, '을', '를')} 한참 쓰다듬으셨다. 도련님께는 비밀이다.`); F.save(s);
        return ok('일화 · 정원의 고양이 · ' + F.AFFINITY.text(gain), { sceneTitle: '정원의 고양이', lines: ['피니, 그 고양이는…… 정원에 자리를 잡았습니까.', `피니안|네! 생선을 줬더니 안 가요. 이름은 ${n}${josa(n, '이에요', '예요')}.`,
          '……훌륭한 이름입니다. 이 부드러운 발바닥, 유연한 꼬리. 완벽한 생물이군요.', '도련님께서는 고양이 털에 재채기를 하십니다. 저택 안으로는 들이지 말고, 이 일은 우리 둘만 아는 것으로 하지요.'] });
      } });
      const f = G.festivalToday(s), key = f && H.festivalKey(s, f);
      if (f && f.host === npc && c.festivals[key] && c.festGames[key] == null) out.push({ title: `축제 놀이 · ${GAMES[f.id][1]}`, start: () => {
        game = { fest: f.id, key, round: 0, hits: 0 };
        return ok('', { lines: [f.playLine || GAMES[f.id][2]], sceneTitle: GAMES[f.id][1], panel: 'festgame' });
      } });
      return out;
    },
    sleep(s, notes, yesterday) {
      const c = ensure(s), sky = c.sky, was = c.previousSky;
      if (was === 'storm') { const got = { timber: 3, fiber: 2 }; F.receiveItems(s, got); notes.push('간밤의 폭풍에 떨어진 가지와 덩굴을 주웠습니다 · 목재 3 · 식물 섬유 2.'); }
      if (sky === 'storm') notes.push('오늘은 폭풍이 붑니다. 비가 밭을 적시고, 연못에는 메기가 올라옵니다.');
      if (sky === 'snow') notes.push('눈이 내립니다. 눈은 밭에 물을 주지 못하니 물뿌리개를 챙기세요.');
      if (sky === 'wind') notes.push('바람이 세게 붑니다. 풀숲마다 채집물이 하나씩 더 날려 와 있습니다.');
      if (sky === 'fog') notes.push('안개가 짙게 꼈습니다. 물가에서 귀한 물고기가 더 잘 물립니다.');
      const ready = c.cellar.jobs.filter(j => j.ready <= s.day).length; if (ready) notes.push(`저장실에 맡긴 것 ${ready}개가 완성되었습니다.`);
      if (c.cat.adopted && hash('catgift', s.day) % 5 === 0) { const id = FORAGE[season(s).index][hash('catpick', s.day) % 2]; F.receiveItems(s, { [id]: 1 }); notes.push(`‘${c.cat.name}’${josa(c.cat.name, '이', '가')} 문 앞에 ${I[id].name}${josa(I[id].name, '을', '를')} 물어다 놓았습니다.`); }
      if (season(s).year > c.audit.year) notes.push('한 해가 지났습니다. 시엘에게 가서 연간 정원 감사 결과를 들어 보세요.');
      if (c.deep.run) { notes.push(deepEnd(s, false)); }
      syncCat(s);
    },
    calendarNote(s) { const r = auditScore(s, season(s).year); return `<div class="audit-head"><span>예상 등급</span><b>${r.grade}</b><small>${r.total}점</small></div><div class="audit-grid">${r.parts.map(p => `<p><span>${p[0]}</span><b>${p[1]} / ${p[2]}</b><span class=\"audit-bar\"><span style="width:${Math.min(100, p[2] ? 100 * p[1] / p[2] : 0)}%"></span></span></p>`).join('')}</div>`; },
    tabs: { bundles: bundlesTab },
    actions: { bundle: bundleAct, cellar: (s, a, b) => cellarAct(s, a, b), decor: (s, a, b, d) => decorAct(s, a, b, d), deep: (s, a) => deepAct(s, a), cat: (s, a, b) => catAct(s, a, b) },
    layers(s, map, now) {
      skyOverlay(s, map); catState = s;
      const out = [], c = ensure(s);
      for (const [id, [, mapId, pos]] of Object.entries(SLOTS)) if (false && mapId === map.id && c.decor[id]) {
        const d = DECO[c.decor[id]];
        out.push({ x: pos.x * T, y: pos.y * T, draw: g => { g.save(); g.globalAlpha = 1; g.fillStyle = '#000'; g.font = '30px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(d[1], pos.x * T, pos.y * T + 4); g.restore(); } });
      }
      if (map.id === 'garden' && catVisible(s)) {
        const p = catPose(s, now), heart = catHearts.find(t => now - t < 1400);
        out.push({ x: p.x * T, y: p.y * T, draw: g => { drawCat(g, p.x * T, p.y * T, p);
          if (heart) { const k = (now - heart) / 1400; g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#e2596e'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText('♥', p.x * T, p.y * T - 36 - k * 16); g.restore(); } } });
      }
      return out;
    }
  });

  /* ---------------- game.js가 쓰는 창 ---------------- */
  const PANELS = { cellar: ['저장실', cellarPanel], decor: ['꾸미기', decorPanel], deep: ['깊은 숲 탐사', deepPanel], cat: ['검은 고양이', catPanel], festgame: ['축제 놀이', gamePanel] };
  // 정원의 가공 기계(farm-machines.js)가 같은 가공 목록과 재료 계산을 쓴다.
  G.cellar = { PROCESS, canPay, pay, costLabel, fishCount };
  G.panel = (s, id, icon) => { ensure(s); const p = PANELS[id]; return p ? { title: id === 'festgame' && game ? GAMES[game.fest][1] : p[0], html: p[1](s, icon) } : null; };
  G.panelMounted = (box, s, id, refresh) => { refreshPanel = refresh; if (id === 'festgame' && game && !game.result) mountGame(box, s);
    if (id === 'cat') {
      const input = box.querySelector('[data-cat-name]'); if (!input) return;
      const go = () => { const r = catAct(s, 'name', input.value); window.GardenScene?.toast?.(r.text, r.ok ? 'good' : 'error'); if (r.ok) window.GardenUI?.close?.(); };
      input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); });
      box.querySelector('[data-cat-go]')?.addEventListener('click', go);
      box.querySelectorAll('[data-cat-pick]').forEach(b => b.addEventListener('click', () => { input.value = b.dataset.catPick; input.focus(); }));
    }
  };
  G.panelKey = e => {
    if (!mini) return false;
    if (mini.hit && ['Space', 'Enter', 'KeyX', 'KeyC'].includes(e.code)) { e.preventDefault(); if (!e.repeat) mini.hit(); return true; }
    if (mini.pick && /^(Digit|Numpad)[1-4]$/.test(e.code)) { e.preventDefault(); if (!e.repeat) mini.pick(+e.code.slice(-1) - 1); return true; }
    return false;
  };
  G.panelClose = (s, id) => { if (id === 'festgame') { if (game && !game.result) { ensure(s).festGames[game.key] = 0; F.save(s); } stopMini(); game = null; } };
  Object.assign(G, { RAIN_SCHED: RAIN, schedule, whereNow, skyFor, auditScore, BUNDLES, PROCESS, DECO, SCHED, BOND4, HANG, AUDIT, GAMES, catPose,
    _life: { startGame: (fest, key) => { game = { fest, key, round: 0, hits: 0 }; }, mini: () => mini, game: () => game } });
})();
