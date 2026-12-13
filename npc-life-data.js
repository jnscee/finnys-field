/* 4단계 NPC 일상 이벤트 대본 데이터. 이 팬게임을 위해 새로 쓴 대사이며 원작의 인용이 아니다.
 * 엔진은 npc-life.js. 대본 검토용 문서는 tools/npc-life-script.cjs 가 이 파일에서 만든다.
 *
 * 이벤트: [id, 제목, 조건, 대사, 끼어들기(선택)]
 *  조건 at: 장소 키(LOC) 또는 'anchor:손님id'(그 손님이 있는 자리) · who: 나오는 사람 · act: 사람별 생활 동작
 *       from/to: 시작 가능한 시각(분) · len: 길이(분, 기본 30) · w: 'rain'|'sunny'|'storm'|'snow' · season: [0봄,1여름,2가을,3겨울]
 *       dow: 요일(day % 7) · rel: {사람: 피니와의 친밀도 이상} · need: 진행 조건 키(NEED) · cool: 다시 나오기까지 최소 일수(기본 7)
 *  대사: [말하는 사람, 대사] · 끼어들기: { lines, choices: [[선택지, {사람: 친밀도 변화}, 대답]] }
 * 정기 모임: 정해진 때에 열리고, 열릴 때마다 다음 에피소드로 이어진다(연속 에피소드). */
(() => {
  // 장소: [맵, 방 id] 또는 [맵, x, y]
  const LOC = {
    kitchen: ['hall', 'kitchen'], wash: ['hall', 'washroom'], silver: ['hall', 'silverPantry'], office: ['hall', 'gardenOffice'], foyer: ['hall', 'foyer'], service: ['hall', 'servicePassage'], packing: ['hall', 'packingRoom'],
    study: ['hall2', 'study'], library: ['hall2', 'library'], lounge2: ['hall2', 'privateLounge'], cielRoom: ['hall2', 'cielBedroom'], hall2way: ['hall2', 'upperCrossHall'],
    work: ['hall3', 'workRoom'], linen: ['hall3', 'linenRoom'], boot: ['hall3', 'bootRoom'], tanakaRoom: ['hall3', 'stewardRoom'], attic: ['hall3', 'atticCrossHall'],
    staffHall: ['staffGallery', 'staffGallery1'], sewing: ['staffGallery', 'staffGallery2'], press: ['staffGallery', 'linenPressRoom'],
    dining: ['grandHall', 'dining'], salon: ['grandHall', 'winterSalon'], music: ['grandHall', 'musicRoom'], reception: ['grandHall', 'reception'], gfoyer: ['grandHall', 'grandFoyer'],
    gallery: ['upperGallery', 'pictureGallery'],
    teaGarden: ['garden', 14.7, 21.4], roseWalk: ['garden', 20.6, 15.3], pond: ['garden', 31.2, 23.9], ranch: ['garden', 30.4, 32.6], glasshouse: ['garden', 7.2, 17.4], shed: ['garden', 17.6, 30], gate: ['garden', 21, 36.6]
  };
  // 진행 조건
  const NEED = {
    opened: s => !!s.quests?.firstHarvest,
    extension: s => !!s.quests?.gardenExtension,
    greenhouse: s => !!s.flags?.greenhouseRestored,
    ranch: s => !!s.content?.ranch?.coop,
    snake: s => !!Object.values(window.FarmModel?.MAPS || {}).some(m => (m.objects || []).some(o => o.id === 'snake')),
    ended: s => !!s.content?.saga?.ended
  };

  const EVENTS = [
    // ───────── 주방 ─────────
    ['kitchen_smoke', '주방에 피어오른 연기', { at: 'kitchen', who: ['bard', 'meyrin'], act: { bard: 'cook', meyrin: 'carry' }, from: 600, to: 1050 }, [
      ['bard', '메이린, 창문 좀 열어 줘. 오븐이 조금 신이 났거든.'],
      ['meyrin', '조금이 아닙니다요! 천장이 안 보입니다요!'],
      ['bard', '불 세기를 두 배로 하면 시간이 반으로 줄잖아. 계산은 맞았어.'],
      ['meyrin', '접시를 들고 있어서 창문을 못 엽니다요……. 아, 접시가.'],
      ['bard', '괜찮아, 깨진 건 한 장뿐이야. ……세 장이네.'],
      ['meyrin', '세바스찬 씨가 오시기 전에 둘 다 치워야 합니다요!']
    ], { lines: [['bard', '어, 피니! 타이밍 좋네. 이 연기 좀 정원 쪽으로 보내 줄 수 있어?']], choices: [
      ['창문을 활짝 열어 준다', { bard: 1, meyrin: 1 }, [['meyrin', '살았습니다요! 피니 씨는 창문도 한 번에 여십니다요…… 아, 경첩이.'], ['bard', '경첩은 세바스찬이 고치겠지. 고마워!']]],
      ['깨진 접시부터 줍는다', { meyrin: 2 }, [['meyrin', '피니 씨, 손 조심하십시오요. 저는 주우면 꼭 더 깨뜨립니다요.']]]
    ] }],
    ['butler_cleanup', '세바스찬의 뒷정리', { at: 'kitchen', who: ['sebastian', 'bard', 'meyrin'], act: { sebastian: 'clean', bard: 'clean', meyrin: 'clean' }, from: 690, to: 1020 }, [
      ['sebastian', '두 분, 잠시 손을 멈추세요. 지금 이 주방에서 제자리에 있는 물건이 몇 개인지 세어 볼까요.'],
      ['bard', '냄비는 제자리야. 바닥에 있긴 하지만.'],
      ['sebastian', '바르도는 오븐 청소, 메이린은 행주를 삶아 주세요. 접시는 제가 맡겠습니다.'],
      ['meyrin', '네, 넷! 행주는 절대 안 깨집니다요!'],
      ['sebastian', '좋습니다. 점심 전까지 끝내면 오늘 일은 없었던 걸로 하죠.'],
      ['bard', '역시 세바스찬이야. 말은 무서운데 결론은 다정하거든.']
    ]],
    ['menu_meeting', '내일 식단 회의', { at: 'kitchen', who: ['sebastian', 'bard'], act: { sebastian: 'read', bard: 'sit' }, from: 1050, to: 1140, cool: 6 }, [
      ['sebastian', '내일 저녁은 손님이 없습니다. 도련님 한 분 몫이니 가볍게 가죠.'],
      ['bard', '가볍게라면 역시 통구이지. 통째로 구우면 손이 덜 가잖아.'],
      ['sebastian', '양고기 수프로 하겠습니다. 정원에서 온 당근과 감자를 쓰고요.'],
      ['bard', '수프도 결국 불이 필요해. 그러니까 내 담당이야.'],
      ['sebastian', '불은 약불로. 약불이 뭔지는 오늘 밤에 따로 설명드리죠.']
    ]],
    ['late_snack', '야식 원정대', { at: 'kitchen', who: ['bard', 'meyrin', 'tanaka'], act: { bard: 'cook', meyrin: 'eat', tanaka: 'tea' }, from: 1230, to: 1290, cool: 8 }, [
      ['bard', '쉿. 이 시간 주방은 우리 거야. 빵 한 덩이만 굽자.'],
      ['meyrin', '세바스찬 씨는 벌써 주무십니까요……?'],
      ['tanaka', '호호호. 그분이 주무시는 걸 본 사람은 아직 없지요.'],
      ['bard', '……그럼 빵은 두 덩이 굽자. 하나는 뇌물로.'],
      ['tanaka', '버터는 찬장 오른쪽에 있습니다. 왼쪽은 은식기니 열지 마시고요.']
    ]],
    ['snake_cupboard', '찬장 속 손님', { at: 'kitchen', who: ['snake', 'bard'], act: { snake: 'pet', bard: 'cook' }, from: 600, to: 1020, need: 'snake' }, [
      ['bard', '스네이크, 밀가루 통에서 뭔가 움직여.'],
      ['snake', '……따뜻해서 들어갔대, 라고 오스카가 말했어.'],
      ['bard', '오스카는 밀가루 안 먹지? 먹으면 오늘 빵은 포기야.'],
      ['snake', '안 먹어. 그냥 하얘지는 게 좋대, 라고 와일드가 말했어.'],
      ['bard', '좋아, 그럼 오스카는 밀가루 감시 담당이야. 메이린이 오면 꼭 숨어 있어.']
    ]],
    ['grey_raid', '그레이의 간식 습격', { at: 'anchor:grey', who: ['grey', 'bard'], act: { grey: 'eat', bard: 'cook' }, guests: ['grey'], cool: 10 }, [
      ['grey', '요리사 군, 그 접시 뭐야? 냄새가 좋은데~.'],
      ['bard', '도련님 디저트야. 손님 거 아니야.'],
      ['grey', '여왕 폐하의 집사가 독이 없는지 확인해 주겠다는데? 이건 친절이라고~.'],
      ['bard', '그 친절, 벌써 세 개째야.'],
      ['grey', '세 개는 시험이고 네 개부터가 간식이지. 하나 더!']
    ]],
    ['curry_kitchen', '주방의 커리 냄비', { at: 'anchor:agni', who: ['agni', 'soma', 'bard'], act: { agni: 'cook', soma: 'eat', bard: 'cook' }, guests: ['agni', 'soma'], cool: 10 }, [
      ['soma', '아그니, 오늘은 영국식 카레를 만들자! 시엘이 매운 건 싫다고 했거든.'],
      ['agni', '소마 님의 뜻대로. 바르도 님, 사과를 조금 빌려도 되겠습니까?'],
      ['bard', '사과를 카레에? ……넣으면 터지나?'],
      ['agni', '터지지 않습니다. 단맛이 매운맛을 감싸 줍니다.'],
      ['soma', '봐, 아그니는 뭐든지 알아! 바르도, 너도 제자로 받아 줄까?'],
      ['bard', '불 쓰는 법만 가르쳐 주면 생각해 볼게.']
    ], { lines: [['agni', '피니안 님, 마침 잘 오셨습니다. 정원의 허브를 조금 맛보시겠습니까?']], choices: [
      ['한 숟갈 맛본다', { agni: 2, soma: 1 }, [['soma', '어때, 피니? 아그니 카레는 세계 최고지!'], ['agni', '부족한 맛이 있으면 말씀해 주십시오.']]],
      ['허브를 더 가져오겠다고 한다', { agni: 1 }, [['agni', '감사합니다. 고수가 있으면 더할 나위 없겠습니다.']]]
    ] }],

    // ───────── 세탁·바느질 ─────────
    ['laundry_mixup', '뒤섞인 세탁물', { at: 'wash', who: ['meyrin', 'sebastian'], act: { meyrin: 'clean', sebastian: 'carry' }, from: 540, to: 840 }, [
      ['meyrin', '세바스찬 씨…… 도련님 셔츠가 분홍색이 되었습니다요.'],
      ['sebastian', '빨간 수건과 함께 삶으셨군요.'],
      ['meyrin', '수건이 너무 외로워 보여서 같이 넣었습니다요…….'],
      ['sebastian', '수건의 기분은 다음부터 고려하지 않으셔도 됩니다. 셔츠는 제가 맡죠.'],
      ['meyrin', '하, 할 수 있습니까요? 원래 색으로요?'],
      ['sebastian', '팬텀하이브가의 집사라면 이 정도도 못 해서야 쓰겠습니까.']
    ], { lines: [['meyrin', '피, 피니 씨! 혹시 정원에 분홍색 꽃 말고…… 분홍색 셔츠 없습니까요?']], choices: [
      ['레몬즙이 얼룩에 좋다고 알려 준다', { meyrin: 2, sebastian: 1 }, [['sebastian', '정답입니다, 피니. 마침 레몬이 필요했습니다.']]],
      ['못 본 척 지나간다', {}, [['meyrin', '네…… 저도 못 본 척하고 싶습니다요.']]]
    ] }],
    ['nina_mending', '니나의 사용인복 수선', { at: 'anchor:nina', who: ['nina', 'meyrin', 'bard'], act: { nina: 'clean', meyrin: 'sit', bard: 'sit' }, guests: ['nina'], cool: 9 }, [
      ['nina', '메이린, 그 앞치마 끈 누가 묶었어? 매듭이 세 개나 있잖아!'],
      ['meyrin', '풀리지 말라고 세 번 묶었습니다요.'],
      ['nina', '안 풀리는 대신 영원히 못 벗겠네. 이리 와, 단추로 바꿔 줄게.'],
      ['bard', '나도 해 줘. 앞치마에 불탄 구멍이 있거든.'],
      ['nina', '구멍이 아니라 창문이네! 이건 패치로 막자. 불꽃 무늬로.'],
      ['bard', '불꽃 무늬라니, 이 사람 뭘 좀 아네.']
    ]],
    ['nina_measure', '미스터 딱딱이의 치수', { at: 'anchor:nina', who: ['nina', 'sebastian'], act: { nina: 'carry', sebastian: 'sit' }, guests: ['nina'], cool: 12 }, [
      ['nina', '미스터 딱딱이, 가만히 있어. 어깨 치수만 잴 거야.'],
      ['sebastian', '제 옷은 지금 것으로 충분합니다만.'],
      ['nina', '검은색, 검은색, 또 검은색! 단추라도 은색으로 바꿔 보는 건 어때?'],
      ['sebastian', '은색 단추는 은식기와 헷갈립니다. 매일 닦아야 하니까요.'],
      ['nina', '……그런 이유로 패션을 포기하는 사람은 처음 봐.']
    ]],
    ['press_room', '다림질실의 김', { at: 'press', who: ['meyrin', 'tanaka'], act: { meyrin: 'clean', tanaka: 'sit' }, from: 600, to: 960 }, [
      ['meyrin', '타나카 씨, 다리미가 너무 뜨겁습니다요. 손수건이 갈색이 되었습니다요.'],
      ['tanaka', '호호호. 손수건이 구운 빵 색이 되었군요.'],
      ['meyrin', '버려야 합니까요……?'],
      ['tanaka', '아니요. 그건 제가 쓰지요. 늙은이 손수건은 원래 그런 색입니다.'],
      ['meyrin', '타나카 씨는 정말 다정하십니다요.'],
      ['tanaka', '다음 것은 물을 조금 뿌리고 다리세요. 다리미도 목이 마르니까요.']
    ]],

    // ───────── 타나카 ─────────
    ['tanaka_paper', '타나카의 조간신문', { at: 'staffHall', who: ['tanaka', 'bard'], act: { tanaka: 'read', bard: 'tea' }, from: 450, to: 600 }, [
      ['tanaka', '호호호. 런던에 새 다리가 생긴다는군요.'],
      ['bard', '다리? 군대에 있을 때 다리 많이 날려 봤는데.'],
      ['tanaka', '이번 다리는 날리지 않는 쪽으로 부탁드리지요.'],
      ['bard', '알았어. 그래서 그 다리 근처에 맛있는 가게는 있대?'],
      ['tanaka', '신문은 다리 이야기만 합니다. 가게는 직접 가 보시는 수밖에요.']
    ]],
    ['glasses_polish', '안경 닦기', { at: 'staffHall', who: ['tanaka', 'meyrin'], act: { tanaka: 'tea', meyrin: 'sit' }, from: 780, to: 1020 }, [
      ['meyrin', '타나카 씨, 안경이 또 뿌옇습니다요. 세상이 전부 안개입니다요.'],
      ['tanaka', '호호호. 이리 주시지요. ……손가락 자국이 열 개나 있군요.'],
      ['meyrin', '떨어질 때마다 잡아서 그렇습니다요.'],
      ['tanaka', '잡는 솜씨는 훌륭하군요. 떨어뜨리는 솜씨만 조금 줄이면 되겠습니다.'],
      ['meyrin', '와아, 타나카 씨 얼굴이 또렷하게 보입니다요!'],
      ['tanaka', '그렇다면 오늘은 접시도 또렷하게 보이겠군요.']
    ]],
    ['chess_evening', '저녁의 체스 한 판', { at: 'staffHall', who: ['bard', 'tanaka'], act: { bard: 'sit', tanaka: 'sit' }, from: 1140, to: 1260 }, [
      ['bard', '타나카 씨, 오늘은 이길 거야. 작전이 있거든.'],
      ['tanaka', '호호호. 지난번 작전은 퀸을 먼저 내보내는 것이었지요.'],
      ['bard', '이번엔 퀸을 두 번 먼저 내보낼 거야.'],
      ['tanaka', '……체크입니다.'],
      ['bard', '벌써? 아직 작전 설명도 안 끝났는데!']
    ], { lines: [['bard', '피니, 내 편 해 줘. 다음 수는 뭐로 할까?']], choices: [
      ['기사를 앞으로 보내라고 한다', { bard: 1 }, [['tanaka', '호호호. 좋은 수입니다. 두 수 늦었을 뿐이지요.']]],
      ['타나카 씨 편을 든다', { tanaka: 2 }, [['bard', '배신자! ……근데 타나카 씨 쪽이 이길 것 같긴 해.']]]
    ] }],
    ['wine_cellar', '포도주 저장고 점검', { at: 'silver', who: ['tanaka', 'sebastian'], act: { tanaka: 'read', sebastian: 'carry' }, from: 1080, to: 1230, cool: 8 }, [
      ['sebastian', '타나카 씨, 지난 겨울에 들인 보르도가 두 병 모자랍니다.'],
      ['tanaka', '호호호. 한 병은 요리에 썼다고 바르도가 말하더군요.'],
      ['sebastian', '나머지 한 병은요?'],
      ['tanaka', '그 요리가 실패해서 다시 만들었답니다.'],
      ['sebastian', '……장부에는 "요리 연습"이라고 적어 두죠.']
    ]],
    ['steward_ledger', '서재의 장부', { at: 'study', who: ['ciel', 'tanaka'], act: { ciel: 'read', tanaka: 'tea' }, from: 540, to: 720 }, [
      ['ciel', '타나카, 지난달 사탕 공장 원료비가 왜 이렇게 올랐지?'],
      ['tanaka', '사탕무 작황이 나빴다고 들었습니다. 날씨 탓이지요.'],
      ['ciel', '날씨 탓이라면 다음 달도 오르겠군. 공급처를 하나 더 알아봐.'],
      ['tanaka', '호호호. 예전 백작님께서도 같은 말씀을 하셨지요.'],
      ['ciel', '……그래서 아버지는 어떻게 하셨는데.'],
      ['tanaka', '차를 한 잔 드시고 다음 날 정하셨습니다.']
    ]],

    // ───────── 스네이크 ─────────
    ['snake_missing', '사라진 에밀리', { at: 'attic', who: ['snake', 'meyrin'], act: { snake: 'window', meyrin: 'carry' }, from: 600, to: 1020, need: 'snake' }, [
      ['snake', '……에밀리가 없어, 라고 오스카가 말했어.'],
      ['meyrin', '에, 에밀리 씨는…… 그 긴 분 말씀입니까요?'],
      ['snake', '응. 린넨실 쪽으로 갔대, 라고 키츠가 말했어.'],
      ['meyrin', '린넨실은 제가 방금 시트를 개어 둔 곳입니다요……!'],
      ['snake', '시트 사이가 따뜻하대. ……같이 찾아 줄래?'],
      ['meyrin', '차, 찾겠습니다요! 다만 제가 먼저 소리 지르면 미안합니다요!']
    ], { lines: [['snake', '……피니도 같이 찾아 줘, 라고 괴테가 말했어.']], choices: [
      ['린넨실 선반을 살살 들춰 본다', { snake: 2 }, [['snake', '……찾았어. 시트를 돌돌 말고 자고 있었대, 라고 워즈워스가 말했어.']]],
      ['정원 쪽은 자기가 보겠다고 한다', { snake: 1 }, [['snake', '정원은 흙이 따뜻하니까 거기 있을지도 몰라. 고마워.']]]
    ] }],
    ['footman_lesson', '풋맨 수업 · 은식기', { at: 'silver', who: ['sebastian', 'snake'], act: { sebastian: 'clean', snake: 'clean' }, from: 600, to: 900, need: 'snake' }, [
      ['sebastian', '스네이크, 포크는 이빨 사이까지 닦습니다. 반사된 얼굴이 흐리면 다시.'],
      ['snake', '……얼굴이 길게 보여, 라고 키츠가 말했어.'],
      ['sebastian', '스푼은 원래 그렇게 비칩니다. 키츠의 잘못이 아닙니다.'],
      ['snake', '와일드가 자기를 비춰 보고 싶대.'],
      ['sebastian', '식탁에 오르는 은식기에 뱀을 비추는 건 이번 한 번만 허락하죠.']
    ]],
    ['snake_tanaka', '뱀과 노신사', { at: 'tanakaRoom', who: ['snake', 'tanaka'], act: { snake: 'pet', tanaka: 'tea' }, from: 840, to: 1080, need: 'snake', cool: 9 }, [
      ['snake', '……타나카 씨는 우리가 무섭지 않아?'],
      ['tanaka', '호호호. 이 나이가 되면 무서운 건 계단 정도지요.'],
      ['snake', '워즈워스가 무릎에 올라가도 되냐고 물어, 라고 괴테가 말했어.'],
      ['tanaka', '차를 엎지르지 않는다면 얼마든지.'],
      ['snake', '……따뜻하대. 여기가 저택에서 두 번째로 따뜻하대.'],
      ['tanaka', '첫 번째는 어디인지 여쭤봐도 되겠습니까?'],
      ['snake', '피니가 뒤집은 밭 흙.']
    ]],
    ['ciel_snake_books', '서고의 시인들', { at: 'library', who: ['ciel', 'snake'], act: { ciel: 'read', snake: 'read' }, from: 1140, to: 1260, need: 'snake', cool: 10 }, [
      ['snake', '……도련님, 이 책에 워즈워스가 있어.'],
      ['ciel', '그건 시인이야. 네 뱀 이름의 주인.'],
      ['snake', '워즈워스가 자기가 이렇게 긴 시를 썼냐고 놀랐대.'],
      ['ciel', '……뱀한테 시집을 읽어 줄 생각이면 서고 밖에서 해. 여긴 조용히 하는 곳이야.'],
      ['snake', '그럼 조용히 읽을게, 라고 에밀리가 말했어.'],
      ['ciel', '에밀리는 브론테 쪽 책장에 있어. 거기서 꺼내 가.']
    ]],

    // ───────── 시엘과 세바스찬 ─────────
    ['morning_brief', '오늘의 일정', { at: 'cielRoom', who: ['ciel', 'sebastian'], act: { ciel: 'sit', sebastian: 'read' }, from: 390, to: 450 }, [
      ['sebastian', '오늘은 오전에 팬텀 사 장부 검토, 오후에 바이올린 수업이 있습니다.'],
      ['ciel', '바이올린은 다음 주로 미뤄.'],
      ['sebastian', '지난주에도 같은 말씀을 하셨습니다.'],
      ['ciel', '그럼 지난주의 내가 옳았던 거지. 장부부터 가져와.'],
      ['sebastian', '네. 바이올린은 장부 사이에 끼워 두겠습니다.']
    ]],
    ['window_garden', '창밖의 정원', { at: 'study', who: ['ciel', 'sebastian'], act: { ciel: 'window', sebastian: 'tea' }, from: 840, to: 930, w: 'sunny', need: 'opened', cool: 8 }, [
      ['ciel', '세바스찬, 저기 정원에서 땅을 파는 건 피니야, 두더지야?'],
      ['sebastian', '피니입니다. 두더지는 저렇게 빨리 파지 못하니까요.'],
      ['ciel', '……밭 모양이 지난주보다 나아졌어.'],
      ['sebastian', '그 말씀은 피니에게 전할까요?'],
      ['ciel', '하지 마. 들뜨면 또 뭘 부숴.']
    ]],
    ['ciel_meyrin_fall', '2층 복도의 낙하', { at: 'hall2way', who: ['ciel', 'meyrin'], act: { ciel: 'sit', meyrin: 'carry' }, from: 600, to: 1080 }, [
      ['meyrin', '도, 도련님! 비켜 주십시오요! 수건이 앞을 가렸습니다요!'],
      ['ciel', '……이미 비켰어. 너도 멈춰.'],
      ['meyrin', '멈췄습니다요. 수건만 계단으로 갔습니다요.'],
      ['ciel', '수건은 다시 주우면 돼. 너까지 굴러 내려가지만 마.'],
      ['meyrin', '네! 도련님은 오늘도 침착하십니다요!']
    ]],
    ['lau_business', '곤륜 상회와의 거래', { at: 'anchor:lau', who: ['lau', 'ciel'], act: { lau: 'tea', ciel: 'read' }, guests: ['lau'], cool: 10 }, [
      ['lau', '백작, 이번에 들여온 찻잎 말인데, 런던에선 아직 아무도 안 팔아.'],
      ['ciel', '그 말은 값이 비싸다는 뜻이군.'],
      ['lau', '아니, 귀하다는 뜻이지. 값은…… 음, 비싸려나.'],
      ['ciel', '반 상자만 시험으로 들이지. 반응이 좋으면 나머지를 계약해.'],
      ['lau', '역시 백작. 그럼 나머지 반은 내가 마셔 두지.']
    ]],
    ['soma_challenge', '왕자의 도전', { at: 'anchor:soma', who: ['soma', 'ciel'], act: { soma: 'sit', ciel: 'sit' }, guests: ['soma'], cool: 10 }, [
      ['soma', '시엘! 오늘은 체스로 붙자. 지면 정원에서 같이 공 차기야!'],
      ['ciel', '이기면?'],
      ['soma', '이기면…… 내가 공을 차 줄게!'],
      ['ciel', '어느 쪽이든 공은 차는군. ……말 놔. 열 수 안에 끝낼 테니까.'],
      ['soma', '좋아! 아그니, 응원해!']
    ]],
    ['edward_fencing', '펜싱 이야기', { at: 'anchor:edward', who: ['edward', 'ciel'], act: { edward: 'sit', ciel: 'read' }, guests: ['edward'], cool: 12 }, [
      ['edward', '시엘, 다음 달 학교 펜싱 대회에 나와.'],
      ['ciel', '나는 그 학교 학생이 아니야.'],
      ['edward', '그러니까 초청 선수로. 리지 약혼자가 칼 한 번 못 쥐면 체면이 안 서.'],
      ['ciel', '체면 걱정은 네 칼솜씨부터 해. 작년 결승에서 누구한테 졌더라.'],
      ['edward', '……그건 바닥이 미끄러웠던 거야!']
    ]],

    // ───────── 손님들 ─────────
    ['lizzy_tea', '정원의 티타임', { at: 'anchor:lizzy', who: ['lizzy', 'ciel'], act: { lizzy: 'tea', ciel: 'tea' }, guests: ['lizzy'], w: 'sunny', cool: 7 }, [
      ['lizzy', '시엘, 오늘은 장미 옆에서 차 마시자! 귀여운 컵도 가져왔어.'],
      ['ciel', '……이 컵, 손잡이가 리본 모양이야.'],
      ['lizzy', '응! 손가락을 걸면 리본을 묶는 기분이 들잖아.'],
      ['ciel', '차가 식어. 빨리 마셔.'],
      ['lizzy', '시엘 컵에도 리본 달아 줄까?'],
      ['ciel', '……다음에.']
    ], { lines: [['lizzy', '피니! 마침 잘 왔어. 이 장미, 이름이 뭐야?']], choices: [
      ['장미 품종 이름을 알려 준다', { lizzy: 2, ciel: 1 }, [['lizzy', '이름까지 예뻐! 시엘, 우리 집에도 이거 심자!'], ['ciel', '……정원사한테 물어봐. 나 말고.']]],
      ['차 시간을 방해하지 않고 물러난다', { ciel: 1 }, [['ciel', '……눈치가 늘었네.']]]
    ] }],
    ['lizzy_ribbons', '리본 대작전', { at: 'anchor:lizzy', who: ['lizzy', 'meyrin'], act: { lizzy: 'carry', meyrin: 'sit' }, guests: ['lizzy'], cool: 9 }, [
      ['lizzy', '메이린, 가만히 있어 봐. 머리에 리본 하나만 달아 줄게.'],
      ['meyrin', '저, 저 같은 게 리본을 달아도 됩니까요……?'],
      ['lizzy', '당연하지! 귀여운 건 모두의 권리야.'],
      ['meyrin', '앞이 잘 안 보입니다요. 리본이 안경을 덮었습니다요.'],
      ['lizzy', '아, 너무 컸나? 그럼 조금 작은 걸로…… 이건 어때?'],
      ['meyrin', '보입니다요! 그리고 귀엽습니다요!']
    ]],
    ['frances_inspect', '후작부인의 점검', { at: 'anchor:frances', who: ['frances', 'sebastian'], act: { frances: 'window', sebastian: 'carry' }, guests: ['frances'], cool: 12 }, [
      ['frances', '세바스찬, 저 화단 모서리. 각도가 2도 틀어졌다.'],
      ['sebastian', '어제 정원사가 손을 본 자리입니다.'],
      ['frances', '정원은 집안의 얼굴이다. 얼굴이 기울면 집안이 기운다.'],
      ['sebastian', '말씀 전하겠습니다. 다만 장미는 올해 유난히 곧게 자랐습니다.'],
      ['frances', '……그건 인정하지. 각도는 다음 주까지 바로잡도록.']
    ]],
    ['queens_butlers', '식당의 두 집사', { at: 'anchor:grey', who: ['grey', 'phipps'], act: { grey: 'eat', phipps: 'sit' }, guests: ['grey', 'phipps'], cool: 9 }, [
      ['grey', '핍스, 이 저택 식당은 의자가 딱딱해. 폐하 궁보다 더.'],
      ['phipps', '앉으러 온 게 아니다.'],
      ['grey', '그럼 뭐 하러 왔는데? 백작 얼굴 보러? 맛있는 거 먹으러?'],
      ['phipps', '서류를 전하러.'],
      ['grey', '……재미없어. 서류는 네가 전해. 나는 주방 좀 다녀올게.'],
      ['phipps', '사과는 미리 해 두지.']
    ]],
    ['agni_tea', '향신료 차 한 잔', { at: 'anchor:agni', who: ['agni', 'tanaka'], act: { agni: 'tea', tanaka: 'tea' }, guests: ['agni'], cool: 10 }, [
      ['agni', '타나카 님, 벵골식 차를 한 잔 올려도 되겠습니까?'],
      ['tanaka', '호호호. 영광이지요. ……오, 생강과 계피가 들었군요.'],
      ['agni', '몸이 따뜻해지는 차입니다. 무릎에 좋다고 합니다.'],
      ['tanaka', '그렇다면 계단을 오를 때마다 한 잔씩 필요하겠군요.'],
      ['agni', '언제든 끓여 드리겠습니다. 소마 님이 주무실 때라면.']
    ]],
    ['soma_garden', '왕자의 정원 산책', { at: 'anchor:soma', who: ['soma', 'meyrin'], act: { soma: 'window', meyrin: 'carry' }, guests: ['soma'], w: 'sunny', cool: 9 }, [
      ['soma', '메이린! 저 꽃 이름 알아? 벵골엔 없는 색이야.'],
      ['meyrin', '저, 저는 꽃 이름은 잘 모릅니다요. 피니 씨 담당입니다요.'],
      ['soma', '그럼 피니한테 물어봐야겠다. 근데 피니는 어디 있어?'],
      ['meyrin', '아까 수레를 들고…… 아니, 수레를 머리에 이고 가셨습니다요.'],
      ['soma', '역시 피니! 나도 수레 이고 걸어 볼래!']
    ]],

    // ───────── 날씨·계절 ─────────
    ['rain_buckets', '비 새는 복도', { at: 'service', who: ['bard', 'meyrin'], act: { bard: 'carry', meyrin: 'carry' }, from: 540, to: 1080, w: 'rain' }, [
      ['meyrin', '바르도 씨! 천장에서 물이 떨어집니다요!'],
      ['bard', '양동이 하나, 냄비 하나, 그리고…… 이건 세바스찬 모자네.'],
      ['meyrin', '모자는 안 됩니다요!'],
      ['bard', '알아, 알아. 대신 내 프라이팬 두자. 어차피 바닥이 탔거든.'],
      ['meyrin', '물소리가 똑똑, 땡땡, 쨍쨍. 노래 같습니다요.'],
      ['bard', '그럼 비 그칠 때까지 공연이야.']
    ]],
    ['storm_shutters', '폭풍 대비', { at: 'reception', who: ['sebastian', 'bard', 'tanaka'], act: { sebastian: 'window', bard: 'carry', tanaka: 'sit' }, from: 600, to: 1020, w: 'storm', cool: 4 }, [
      ['sebastian', '덧창을 모두 닫겠습니다. 바르도, 동쪽 창부터.'],
      ['bard', '못 박아? 아니면 그냥 힘으로 잡고 있어?'],
      ['sebastian', '빗장만 걸면 됩니다. 힘은 내일 정원 정리에 쓰세요.'],
      ['tanaka', '호호호. 바람 소리가 젊은 시절 배 위 같군요.'],
      ['bard', '타나카 씨 배도 탔어? 어디까지?'],
      ['tanaka', '이야기가 길어서, 폭풍이 그치기 전에 끝날지 모르겠군요.']
    ]],
    ['snow_paths', '눈 치우기', { at: 'gate', who: ['bard', 'snake'], act: { bard: 'clean', snake: 'clean' }, from: 480, to: 780, w: 'snow', need: 'snake', cool: 4 }, [
      ['bard', '스네이크, 눈삽 하나 더 있어. 같이 치우자.'],
      ['snake', '……애들이 추워서 다 주머니에 들어갔어, 라고 오스카가 말했어.'],
      ['bard', '주머니가 꿈틀거리는 이유가 그거였어?'],
      ['snake', '응. 그래서 나는 삽질을 천천히 해야 해.'],
      ['bard', '좋아, 그럼 나는 두 배로 빨리. 화염방사기만 있으면 일 분인데.'],
      ['snake', '그건 압수당했잖아, 라고 괴테가 말했어.']
    ]],
    ['spring_curtains', '봄맞이 커튼 교체', { at: 'library', who: ['meyrin', 'sebastian'], act: { meyrin: 'carry', sebastian: 'clean' }, from: 540, to: 900, season: [0], cool: 10 }, [
      ['sebastian', '겨울 커튼을 내리고 봄 커튼을 겁니다. 사다리는 제가 잡겠습니다.'],
      ['meyrin', '높은 곳은 자신 있습니다요! 저격할 때도 늘 높은 곳이었…… 아, 아무것도 아닙니다요.'],
      ['sebastian', '고리는 왼쪽부터 끼우세요. 그래야 주름이 고르게 집니다.'],
      ['meyrin', '왼쪽은 어느 쪽입니까요……? 거꾸로 보면 오른쪽입니다요.'],
      ['sebastian', '지금 메이린이 보고 있는 쪽입니다. 사다리 위에서 뒤돌지 마시고요.']
    ]],
    ['summer_ice', '얼음 창고', { at: 'packing', who: ['bard', 'tanaka'], act: { bard: 'carry', tanaka: 'sit' }, from: 720, to: 960, season: [1], cool: 8 }, [
      ['bard', '얼음이 벌써 반이나 녹았어. 이대로면 셔벗은 물이 되겠는데.'],
      ['tanaka', '호호호. 톱밥을 더 덮어 두면 사흘은 가지요.'],
      ['bard', '톱밥? 불붙기 좋은 그거?'],
      ['tanaka', '불만 붙이지 않으면 아주 좋은 이불입니다.'],
      ['bard', '알았어. 오늘만은 불 생각 안 할게.']
    ]],
    ['autumn_jam', '사과잼 냄비', { at: 'kitchen', who: ['meyrin', 'bard'], act: { meyrin: 'cook', bard: 'cook' }, from: 600, to: 1020, season: [2], cool: 8 }, [
      ['bard', '사과는 피니 밭에서 온 거야. 오늘은 잼으로 가자.'],
      ['meyrin', '젓는 건 제가 하겠습니다요. 젓기는 깨질 게 없습니다요.'],
      ['bard', '좋아. 설탕은 사과 반만큼. 계량컵은…… 어디 갔지?'],
      ['meyrin', '제가 들고 있습니다요. 아, 냄비에 빠졌습니다요.'],
      ['bard', '괜찮아. 끓이면 소독돼.']
    ]],
    ['winter_firewood', '겨울 장작', { at: 'music', who: ['tanaka', 'snake'], act: { tanaka: 'sit', snake: 'carry' }, from: 900, to: 1140, season: [3], need: 'snake', cool: 8 }, [
      ['snake', '……장작 가져왔어. 키츠가 굴뚝 앞에 있고 싶대.'],
      ['tanaka', '호호호. 불 가까이는 위험하니 조금만 떨어지라고 전해 주시지요.'],
      ['snake', '알아들었대. ……안 움직이지만.'],
      ['tanaka', '그렇다면 제가 의자를 조금 당기지요. 둘 다 따뜻하게.'],
      ['snake', '타나카 씨는 우리가 오면 늘 의자를 당겨 줘, 라고 에밀리가 말했어.']
    ]],

    // ───────── 정원·목장 ─────────
    ['garden_tea_table', '정원 찻자리', { at: 'teaGarden', who: ['tanaka', 'bard'], act: { tanaka: 'tea', bard: 'eat' }, from: 900, to: 990, w: 'sunny', need: 'opened' }, [
      ['tanaka', '호호호. 이 자리에서 보면 밭이 한눈에 보이지요.'],
      ['bard', '저 줄은 당근이야. 저 줄은 감자고. 저건…… 뭐더라.'],
      ['tanaka', '피니안 씨가 "비밀"이라고 팻말을 꽂아 둔 줄이지요.'],
      ['bard', '비밀 작물이라니 수상한데. 먹을 수 있는 거면 좋겠어.'],
      ['tanaka', '다 자라면 알게 되겠지요. 기다리는 것도 차 맛입니다.']
    ]],
    ['bbq_attempt', '바르도의 정원 바비큐', { at: 'shed', who: ['bard', 'sebastian'], act: { bard: 'cook', sebastian: 'window' }, from: 1020, to: 1140, w: 'sunny', season: [1, 2], need: 'opened', cool: 10 }, [
      ['bard', '오늘 저녁은 밖에서 굽는다. 바람도 좋고 장작도 좋아.'],
      ['sebastian', '헛간 옆에서는 안 됩니다. 헛간이 장작보다 잘 탑니다.'],
      ['bard', '그럼 어디서? 연못 옆?'],
      ['sebastian', '연못 옆이라면 허락하죠. 최악의 경우 물이 가까우니까요.'],
      ['bard', '최악의 경우를 계산에 넣는 게 좀 서운한데.'],
      ['sebastian', '경험에서 나온 계산입니다.']
    ]],
    ['ranch_visit', '목장 구경', { at: 'ranch', who: ['snake', 'meyrin'], act: { snake: 'pet', meyrin: 'pet' }, from: 780, to: 1020, w: 'sunny', need: 'ranch', cool: 8 }, [
      ['meyrin', '닭들이 저를 따라옵니다요! 모이도 안 들고 있는데 말입니다요.'],
      ['snake', '……앞치마에 빵가루가 묻어 있어, 라고 오스카가 말했어.'],
      ['meyrin', '아침에 바르도 씨가 빵을 터뜨렸습니다요.'],
      ['snake', '닭들은 그 빵이 좋대. 우리는 달걀이 좋고.'],
      ['meyrin', '스네이크 씨, 달걀은 피니 씨가 세고 있으니 안 됩니다요!']
    ], { lines: [['meyrin', '피니 씨! 닭들이 저를 대장으로 생각하는 것 같습니다요!']], choices: [
      ['앞치마를 털어 주며 웃는다', { meyrin: 1, snake: 1 }, [['snake', '……대장 자리는 빵가루가 가져갔대, 라고 와일드가 말했어.']]],
      ['닭들에게 모이를 나눠 준다', { meyrin: 2 }, [['meyrin', '와아, 이제 닭들이 피니 씨를 따라갑니다요. 조금 서운합니다요.']]]
    ] }],
    ['glasshouse_tour', '온실 견학', { at: 'glasshouse', who: ['tanaka', 'ciel'], act: { tanaka: 'window', ciel: 'window' }, from: 780, to: 900, need: 'greenhouse', cool: 12 }, [
      ['ciel', '타나카, 이 온실을 마지막으로 쓴 게 언제였지?'],
      ['tanaka', '도련님이 아주 어리셨을 때입니다. 마님께서 레몬을 키우셨지요.'],
      ['ciel', '……레몬.'],
      ['tanaka', '도련님께서 그 레몬을 통째로 깨무시고 우셨던 일도 있었지요. 호호호.'],
      ['ciel', '그 얘긴 다른 사람한테 하지 마.'],
      ['tanaka', '정원사에게만 하겠습니다. 레몬 나무를 다시 심어 달라고요.']
    ]],
    ['pond_feeding', '연못가의 빵 부스러기', { at: 'pond', who: ['meyrin', 'tanaka'], act: { meyrin: 'pet', tanaka: 'sit' }, from: 600, to: 960, w: 'sunny' }, [
      ['meyrin', '잉어들이 입을 뻐끔뻐끔합니다요. 배가 고픈 걸까요?'],
      ['tanaka', '호호호. 잉어는 늘 배가 고프다고 말하는 물고기지요.'],
      ['meyrin', '빵 부스러기를 너무 많이 주면 안 됩니까요?'],
      ['tanaka', '한 줌이면 됩니다. 나머지는 피니안 씨의 낚싯대를 위해 남겨 두지요.'],
      ['meyrin', '앗, 그럼 잉어들은 낚이는 게 됩니까요……?']
    ]],

    // ───────── 그 밖의 일상 ─────────
    ['mail_sorting', '아침 우편물 분류', { at: 'foyer', who: ['meyrin', 'tanaka'], act: { meyrin: 'read', tanaka: 'read' }, from: 540, to: 690 }, [
      ['meyrin', '도련님께 편지가 열한 통, 세바스찬 씨께 두 통, 바르도 씨께는…… 고기 가게 청구서입니다요.'],
      ['tanaka', '호호호. 그건 세바스찬 씨께 먼저 보여 드려야겠군요.'],
      ['meyrin', '이 편지는 봉투에 장미 향이 납니다요. 엘리자베스 아가씨입니다요!'],
      ['tanaka', '맨 위에 올려 두시지요. 도련님은 모른 척하시겠지만.'],
      ['meyrin', '모른 척하시면서도 제일 먼저 뜯으십니다요.']
    ]],
    ['boot_room', '구두 손질방', { at: 'boot', who: ['bard', 'snake'], act: { bard: 'clean', snake: 'clean' }, from: 1080, to: 1230, need: 'snake', cool: 9 }, [
      ['bard', '스네이크, 구두약은 조금만. 많이 바르면 끈적해져.'],
      ['snake', '……괴테가 구두약 냄새가 싫대.'],
      ['bard', '나도 싫어. 그래도 도련님 구두는 반짝여야 하거든.'],
      ['snake', '세바스찬 구두는? 저건 손 안 대도 늘 반짝여.'],
      ['bard', '그건 미스터리야. 저 사람 구두는 먼지가 알아서 피해 가.']
    ]],
    ['work_room_tools', '작업실의 연장', { at: 'work', who: ['bard', 'sebastian'], act: { bard: 'carry', sebastian: 'read' }, from: 780, to: 1020, need: 'extension', cool: 9 }, [
      ['sebastian', '정원 연장 목록입니다. 괭이 둘, 삽 셋, 갈퀴 하나.'],
      ['bard', '갈퀴가 하나뿐이야? 지난달엔 셋이었잖아.'],
      ['sebastian', '둘은 피니가 "정리"했습니다. 정리된 갈퀴는 지금 장작더미에 있습니다.'],
      ['bard', '그럼 내가 손잡이 새로 깎아 줄게. 칼질은 자신 있거든.'],
      ['sebastian', '부탁하죠. 칼은 칼집에서 꺼낸 채로 걸어 다니지 마시고요.']
    ]],
    ['silver_count', '은식기 세기', { at: 'silver', who: ['sebastian', 'meyrin'], act: { sebastian: 'read', meyrin: 'carry' }, from: 1020, to: 1170 }, [
      ['sebastian', '메이린, 디저트 포크가 마흔여덟 개여야 합니다. 몇 개죠?'],
      ['meyrin', '마흔일곱입니다요……. 아, 앞치마 주머니에 하나 있습니다요!'],
      ['sebastian', '왜 거기 있는지는 묻지 않겠습니다.'],
      ['meyrin', '케이크를 시식하다가…… 묻지 않으셔서 다행입니다요.'],
      ['sebastian', '마흔여덟. 좋습니다. 오늘은 무사히 끝났군요.']
    ]],
    ['gallery_dusting', '회랑의 초상화', { at: 'gallery', who: ['meyrin', 'tanaka'], act: { meyrin: 'clean', tanaka: 'window' }, from: 600, to: 900, cool: 10 }, [
      ['meyrin', '이 초상화 액자, 먼지를 털어도 됩니까요? 너무 비싸 보입니다요.'],
      ['tanaka', '호호호. 비싼 건 맞지만 먼지는 공평하게 쌓이지요.'],
      ['meyrin', '이분은 누구십니까요? 도련님이랑 눈매가 닮으셨습니다요.'],
      ['tanaka', '도련님의 할아버님이십니다. 저도 그분 밑에서 처음 일을 배웠지요.'],
      ['meyrin', '와아…… 그럼 타나카 씨는 엄청 오래…… 아, 아닙니다요!'],
      ['tanaka', '괜찮습니다. 오래된 건 이 액자나 저나 마찬가지니까요.']
    ]],
    ['bard_tanaka_war', '옛날이야기 한 토막', { at: 'staffHall', who: ['bard', 'tanaka', 'meyrin'], act: { bard: 'sit', tanaka: 'tea', meyrin: 'tea' }, from: 1200, to: 1290, rel: { bard: 30 }, cool: 12 }, [
      ['meyrin', '바르도 씨는 저택에 오기 전에 뭘 하셨습니까요?'],
      ['bard', '음…… 불이 많은 데 있었어. 요리 말고.'],
      ['tanaka', '호호호. 바르도는 그때 배운 걸 지금 주방에서 잊는 중이지요.'],
      ['bard', '잊는 게 아니라 응용하는 거야. 오븐도 결국 작은 대포잖아.'],
      ['meyrin', '오븐을 대포라고 생각하니까 빵이 날아가는 겁니다요!']
    ]],
    ['meyrin_window', '창밖을 보는 메이린', { at: 'hall2way', who: ['meyrin', 'sebastian'], act: { meyrin: 'window', sebastian: 'carry' }, from: 900, to: 1080, rel: { meyrin: 40 }, cool: 12 }, [
      ['sebastian', '메이린, 창문 닦던 손이 멈췄군요.'],
      ['meyrin', '아, 죄송합니다요. 저기 정원에 피니 씨가 꽃을 심고 계셔서요.'],
      ['sebastian', '구경도 일의 일부라고 해 두죠. 오 분만.'],
      ['meyrin', '오 분이면 꽃이 한 줄 늘어날 겁니다요. 피니 씨는 손이 빠르십니다요.'],
      ['sebastian', '손이 빠른 건 다행입니다. 부수는 속도와 비슷하니까요.']
    ]],
    ['snake_ciel_post', '풋맨의 첫 전언', { at: 'study', who: ['snake', 'ciel', 'sebastian'], act: { snake: 'carry', ciel: 'read', sebastian: 'sit' }, from: 600, to: 960, need: 'snake', rel: { snake: 30 }, cool: 14 }, [
      ['snake', '……도련님, 손님이 왔어. 라고 오스카가 말했어.'],
      ['ciel', '손님 이름은?'],
      ['snake', '……오스카는 이름까지는 못 들었대.'],
      ['sebastian', '스네이크, 전언은 이름과 용건을 함께 전하는 겁니다. 뱀이 아니라 본인이.'],
      ['snake', '다시 다녀올게. 이번엔 내가 들을게.'],
      ['ciel', '……천천히 해. 급한 손님이면 알아서 기다릴 거야.']
    ]]
  ];

  // ───────── 4-3 정기 모임(연속 에피소드) ─────────
  // [id, 이름, 조건, 에피소드들] · 에피소드: { title, lines, join? }
  const GATHER = [
    ['servants_dinner', '사용인들의 저녁 식사', { at: 'kitchen', who: ['sebastian', 'bard', 'meyrin', 'tanaka'], act: { sebastian: 'eat', bard: 'eat', meyrin: 'eat', tanaka: 'eat' }, time: 1140, dow: [3, 6], need: 'opened' }, [
      { title: '비밀 레시피 대회 · 1화', lines: [
        ['bard', '선언할게. 다음 달 이 식탁에서 비밀 레시피 대회를 열 거야!'],
        ['meyrin', '대회입니까요? 상품도 있습니까요?'],
        ['bard', '우승자는 일주일 동안 설거지 면제.'],
        ['sebastian', '설거지는 원래 메이린의 일이 아닙니다만, 접시가 남아나지 않아서 제가 하고 있죠.'],
        ['tanaka', '호호호. 그럼 상품은 세바스찬 씨가 받으셔야겠군요.']] },
      { title: '비밀 레시피 대회 · 2화', lines: [
        ['meyrin', '바르도 씨, 대회에 무엇을 내실 겁니까요?'],
        ['bard', '비밀이야. 힌트는…… 불.'],
        ['tanaka', '호호호. 힌트가 너무 크군요.'],
        ['meyrin', '저는 샌드위치를 낼 겁니다요. 자르기만 하면 되니까요!'],
        ['sebastian', '칼은 제가 미리 갈아 두겠습니다. ……아니, 무딘 칼로 하죠.']] },
      { title: '비밀 레시피 대회 · 3화', lines: [
        ['bard', '심사위원은 누가 하지? 세바스찬은 너무 엄격하고.'],
        ['tanaka', '도련님께 부탁드리는 건 어떻습니까.'],
        ['meyrin', '도련님은 단것만 좋아하십니다요! 샌드위치가 불리합니다요!'],
        ['sebastian', '그렇다면 정원사에게 맡기죠. 피니는 무엇이든 맛있게 먹으니까요.'],
        ['bard', '그건 심사가 아니라 시식이잖아.']], join: { lines: [['bard', '피니, 들었지? 네가 심사위원이야. 기준을 정해 줘.']], choices: [
          ['"정원 채소를 넣은 요리에 가산점"', { bard: 1, sebastian: 1 }, [['sebastian', '좋은 기준입니다. 재료비도 줄겠군요.']]],
          ['"다 맛있으면 다 우승"', { meyrin: 2 }, [['meyrin', '피니 씨는 천사십니다요!'], ['bard', '그럼 설거지는 누가 해?']]]] } },
      { title: '비밀 레시피 대회 · 결승', lines: [
        ['bard', '자, 내 요리는 "불꽃 감자 탑"이야. 위에서부터 불이 붙어.'],
        ['sebastian', '불을 끄고 드시는 요리라면 나쁘지 않군요.'],
        ['meyrin', '제 샌드위치는 네모 반듯합니다요. 오늘은 하나도 안 떨어뜨렸습니다요!'],
        ['tanaka', '호호호. 저는 차를 냈습니다. 요리는 아니지만 대회는 즐겨야지요.'],
        ['sebastian', '결과는…… 모두 공동 우승입니다. 설거지는 제가 하겠습니다. 늘 그렇듯.']] },
      { title: '대회가 끝난 뒤', lines: [
        ['meyrin', '대회가 끝나니까 조금 허전합니다요.'],
        ['bard', '그럼 다음엔 디저트 대회 하자.'],
        ['tanaka', '호호호. 그때는 도련님이 직접 심사하시겠다고 하시겠군요.'],
        ['sebastian', '디저트라면 제가 출전하지 않겠습니다. 너무 쉽게 이기니까요.']] }
    ]],
    ['afternoon_tea', '오후 티타임', { at: 'lounge2', who: ['ciel', 'sebastian'], act: { ciel: 'tea', sebastian: 'tea' }, time: 930, dow: [1, 4] }, [
      { title: '새 홍차 · 1화', lines: [
        ['sebastian', '오늘의 홍차는 실론입니다. 정원에서 딴 민트를 곁들였습니다.'],
        ['ciel', '민트? 피니가 기른 거야?'],
        ['sebastian', '네. 다른 화분은 세 번 엎었지만 민트는 살아남았습니다.'],
        ['ciel', '……맛은 괜찮네. 회사 신제품으로 쓸 수 있을지 봐.'],
        ['sebastian', '팬텀 사 박하 사탕 말씀이군요. 알아보겠습니다.']] },
      { title: '새 홍차 · 2화', lines: [
        ['ciel', '박하 사탕 시제품은?'],
        ['sebastian', '공장에서 세 가지 배합을 보내왔습니다. 하나는 너무 맵고, 하나는 너무 달고.'],
        ['ciel', '나머지 하나는?'],
        ['sebastian', '바르도가 시식하다 전부 먹었습니다.'],
        ['ciel', '……그 배합으로 해. 바르도가 다 먹었으면 그게 정답이야.']] },
      { title: '새 홍차 · 3화', lines: [
        ['sebastian', '박하 사탕이 내일부터 런던 가게에 깔립니다. 포장지는 정원 민트 그림으로 했습니다.'],
        ['ciel', '그림은 누가 그렸지?'],
        ['sebastian', '메이린입니다. 민트를 그렸는데 처음엔 시금치처럼 보였죠.'],
        ['ciel', '……지금은?'],
        ['sebastian', '제가 세 번 고쳤습니다. 이제 민트처럼 보입니다.']] },
      { title: '평범한 오후', lines: [
        ['ciel', '오늘은 신제품 얘기는 하지 마.'],
        ['sebastian', '알겠습니다. 그럼 날씨 이야기를 할까요.'],
        ['ciel', '날씨도 하지 마. 그냥 차만 줘.'],
        ['sebastian', '네. 오늘 같은 날을 위해 스콘을 하나 더 구워 두었습니다.']] }
    ]],
    ['tasting', '주방 시식회', { at: 'kitchen', who: ['bard', 'meyrin', 'tanaka', 'sebastian'], act: { bard: 'cook', meyrin: 'eat', tanaka: 'eat', sebastian: 'read' }, time: 840, dow: [5], need: 'opened' }, [
      { title: '시식회 · 감자 세 가지', lines: [
        ['bard', '오늘 시식은 감자 세 가지야. 삶은 것, 구운 것, 그리고 터진 것.'],
        ['meyrin', '터진 감자는 바삭합니다요! 바닥까지 바삭합니다요!'],
        ['tanaka', '호호호. 저는 삶은 것이 제일 좋군요. 이가 편하니까요.'],
        ['sebastian', '구운 것이 가장 좋습니다. 터진 것은 다음부터 굽기 전에 칼집을 내세요.']] },
      { title: '시식회 · 수프의 날', lines: [
        ['bard', '오늘은 수프. 정원 당근으로 끓였어.'],
        ['tanaka', '색이 곱군요. 피니안 씨 당근은 단맛이 있습니다.'],
        ['meyrin', '수프는 흘리지 않게 숟가락을 꽉 잡겠습니다요. ……앗.'],
        ['sebastian', '숟가락을 너무 꽉 잡으면 휘어집니다, 메이린. 피니처럼요.']] },
      { title: '시식회 · 손님용 디저트', lines: [
        ['sebastian', '다음 주 손님 디저트를 정합니다. 바르도는 손대지 마시고, 의견만 주세요.'],
        ['bard', '의견: 불을 붙여서 내면 멋있어.'],
        ['tanaka', '호호호. 크레프 쉬제트 말이군요. 그건 정말 불을 붙이지요.'],
        ['bard', '거봐! 내가 옳았어!'],
        ['sebastian', '……이번만은 인정하죠. 불은 제가 붙입니다.']] }
    ]],
    ['garden_meeting', '정원 관리 회의', { at: 'office', who: ['sebastian', 'tanaka'], act: { sebastian: 'read', tanaka: 'tea' }, time: 510, dow: [1], need: 'opened' }, [
      { title: '정원 회의 · 물 주기 순서', lines: [
        ['sebastian', '이번 주 정원 회의입니다. 안건은 물 주기 순서.'],
        ['tanaka', '호호호. 예전 정원사는 장미부터 주었지요.'],
        ['sebastian', '피니는 가까운 것부터 줍니다. 효율은 좋지만 장미가 늘 마지막이죠.'],
        ['tanaka', '장미는 기다릴 줄 아는 꽃이니 괜찮습니다.']], join: { lines: [['sebastian', '마침 피니가 왔군요. 물 주는 순서, 의견 있습니까?']], choices: [
          ['"장미를 먼저 주겠습니다"', { sebastian: 2 }, [['sebastian', '좋습니다. 도련님 창에서 제일 잘 보이는 화단이니까요.']]],
          ['"밭부터 주는 게 편해요"', { tanaka: 1 }, [['tanaka', '호호호. 일하는 사람이 편해야 오래 가지요.'], ['sebastian', '……그럼 장미는 타나카 씨가 차 마시며 봐 주시죠.']]]] } },
      { title: '정원 회의 · 울타리 예산', lines: [
        ['sebastian', '울타리 수리 예산입니다. 올해만 일곱 번 고쳤습니다.'],
        ['tanaka', '피니안 씨가 기대는 쪽만 부서지더군요.'],
        ['sebastian', '그래서 그쪽만 철로 바꾸려 합니다.'],
        ['tanaka', '호호호. 철이 휘면 그다음은 돌이겠군요.']] },
      { title: '정원 회의 · 다음 계절 계획', lines: [
        ['sebastian', '다음 계절 작물 목록을 피니에게 받아 왔습니다.'],
        ['tanaka', '글씨가 크군요. 읽기 좋습니다.'],
        ['sebastian', '목록 끝에 "수박 많이"라고 세 번 적혀 있습니다.'],
        ['tanaka', '호호호. 진심이 세 번이면 들어 줘야지요.']] },
      { title: '정원 회의 · 칭찬 한 줄', lines: [
        ['tanaka', '이번 주 회의 안건은 무엇입니까.'],
        ['sebastian', '없습니다. 이번 주엔 부서진 게 없었습니다.'],
        ['tanaka', '호호호. 그럼 회의는 차만 마시고 끝내지요.'],
        ['sebastian', '회의록에는 "이상 없음"이라고 적겠습니다. 처음 쓰는 말이군요.']] }
    ]],
    ['weekend_guests', '주말 방문객 모임', { at: 'anchor:grey', who: ['grey', 'phipps', 'ciel'], act: { grey: 'eat', phipps: 'sit', ciel: 'tea' }, time: 870, guests: ['grey', 'phipps'] }, [
      { title: '주말 손님 · 여왕의 전언', lines: [
        ['phipps', '백작, 폐하께서 정원 사진을 보고 싶어 하신다.'],
        ['ciel', '사진? 왜 하필 정원을.'],
        ['grey', '요즘 궁에서 장미 얘기가 많거든~. 이 집 장미가 소문났대.'],
        ['ciel', '……정원사가 들으면 사흘은 일을 못 하겠군.']] },
      { title: '주말 손님 · 사진 찍는 날', lines: [
        ['grey', '사진사 불렀어? 장미 앞에서 내가 서 있을게. 배경이 너무 수수하잖아.'],
        ['phipps', '사진의 주인공은 장미다.'],
        ['ciel', '둘 다 비켜서 있어. 정원만 찍으면 돼.'],
        ['grey', '쳇, 백작은 장미보다 차갑다니까.']] },
      { title: '주말 손님 · 폐하의 답장', lines: [
        ['phipps', '폐하께서 사진을 보셨다. 장미가 "단정하다"고 하셨다.'],
        ['grey', '그리고 "정원사에게 상을 주라"고도 하셨지~. 그건 내가 들었어.'],
        ['ciel', '상이라면 새 괭이로 하지. 지금 것도 곧 부러질 테니까.'],
        ['phipps', '실용적이군. 전하겠다.']] }
    ]],
    ['billiards', '당구실 모임', { at: 'salon', who: ['bard', 'tanaka', 'meyrin'], act: { bard: 'sit', tanaka: 'sit', meyrin: 'sit' }, time: 1230, dow: [2, 5] }, [
      { title: '당구실 · 첫 큐', lines: [
        ['bard', '도련님 오락실이 비어 있잖아. 한 판만 치자.'],
        ['tanaka', '호호호. 공은 조심히. 작년에 창문으로 나간 공이 하나 있지요.'],
        ['meyrin', '저는 공이 안 보입니다요. 전부 같은 색입니다요.'],
        ['bard', '흰 공만 치면 돼. 나머지는 알아서 굴러가.']] },
      { title: '당구실 · 메이린의 비밀', lines: [
        ['meyrin', '안경을 벗으니까…… 이상하게 공이 잘 보입니다요.'],
        ['bard', '어? 방금 세 개가 한 번에 들어갔어.'],
        ['tanaka', '호호호. 메이린은 멀리 있는 걸 잘 보는 눈이었지요.'],
        ['meyrin', '쉬, 쉿! 아무것도 아닙니다요! 우연입니다요!']] },
      { title: '당구실 · 설욕전', lines: [
        ['bard', '오늘은 설욕전이야. 메이린, 안경 쓰고 쳐.'],
        ['meyrin', '안경을 쓰면 공이 다섯 개로 보입니다요.'],
        ['tanaka', '그럼 공평하군요. 바르도는 불 없이, 메이린은 안경을 쓰고.'],
        ['bard', '……그래도 질 것 같은데.']] }
    ]],
    ['rainy_gathering', '비 오는 날의 실내 모임', { at: 'staffHall', who: ['meyrin', 'bard', 'tanaka', 'snake'], act: { meyrin: 'sit', bard: 'sit', tanaka: 'tea', snake: 'pet' }, time: 840, w: 'rain', need: 'snake' }, [
      { title: '빗소리 모임 · 무서운 이야기', lines: [
        ['bard', '비 오는 날엔 무서운 이야기지. 3층 복도에 밤마다 발소리가…….'],
        ['meyrin', '그, 그건 세바스찬 씨입니다요! 밤마다 순찰하십니다요!'],
        ['snake', '……에밀리도 밤에 복도를 다녀, 라고 오스카가 말했어.'],
        ['tanaka', '호호호. 그렇다면 발소리 없는 쪽이 에밀리겠군요.']] },
      { title: '빗소리 모임 · 뜨개질', lines: [
        ['meyrin', '비 오는 날엔 뜨개질입니다요. 목도리를 뜨겠습니다요.'],
        ['snake', '……와일드한테 맞는 목도리도 떠 줄 수 있어?'],
        ['meyrin', '와일드 씨는 목이 어디까지입니까요……?'],
        ['bard', '처음부터 끝까지 목이잖아. 털실 엄청 필요하겠어.']] },
      { title: '빗소리 모임 · 창문 낙서', lines: [
        ['bard', '김 서린 창문에 그림 그리기. 내가 먼저. ……대포.'],
        ['meyrin', '저는 꽃입니다요. 피니 씨 화단의 꽃입니다요.'],
        ['snake', '……괴테를 그렸어. 길게.'],
        ['tanaka', '호호호. 세바스찬 씨가 오시기 전에 지워야겠군요. 창문은 그분 담당이니.']] },
      { title: '빗소리 모임 · 비가 그친 뒤', lines: [
        ['meyrin', '비가 그쳤습니다요. 무지개입니다요!'],
        ['bard', '무지개 끝에 금이 있대. 파 볼까?'],
        ['snake', '그 끝은 피니 밭이야, 라고 키츠가 말했어.'],
        ['tanaka', '호호호. 그럼 피니안 씨에게 허락부터 받아야겠군요.']] }
    ]],
    ['seasonal', '계절별 특별 모임', { at: 'dining', who: ['sebastian', 'ciel', 'bard', 'meyrin', 'tanaka'], act: { sebastian: 'carry', ciel: 'eat', bard: 'eat', meyrin: 'eat', tanaka: 'eat' }, time: 1110, seasonDay: 27, need: 'opened' }, [
      { title: '봄의 끝 · 첫 수확 만찬', season: 0, lines: [
        ['sebastian', '봄을 보내는 저녁입니다. 오늘은 사용인도 같은 식탁에 앉습니다. 도련님의 허락입니다.'],
        ['ciel', '한 번뿐이야. 다음 계절까지.'],
        ['bard', '이 순무, 우리 정원 거지? 크기가 주먹만 해.'],
        ['meyrin', '피니 씨 주먹만 합니다요. 그러니까 아주 큽니다요.'],
        ['tanaka', '호호호. 정원이 저택의 식탁을 채우는 건 오랜만이군요.']] },
      { title: '여름의 끝 · 정원 등불 저녁', season: 1, lines: [
        ['ciel', '정원에 등을 단 건 누구 생각이지?'],
        ['meyrin', '피니 씨입니다요! 벌레가 등불로 가니까 사람은 안 물린답니다요.'],
        ['bard', '대신 등불이 벌레 범벅이야.'],
        ['sebastian', '내일 아침 청소는 정원사 몫으로 하죠.'],
        ['tanaka', '호호호. 여름밤은 원래 조금 시끄러워야 제맛이지요.']] },
      { title: '가을의 끝 · 수확 감사 저녁', season: 2, lines: [
        ['sebastian', '올가을 정원 수확량이 지난해의 세 배입니다.'],
        ['ciel', '지난해엔 정원사가 없었으니까. 비교가 안 되지.'],
        ['bard', '그래도 세 배는 대단해. 나도 세 배로 구울게.'],
        ['meyrin', '타지 않게 세 배로 부탁드립니다요!'],
        ['tanaka', '호호호. 감사할 일이 많은 가을이었습니다.']] },
      { title: '겨울의 끝 · 한 해를 닫는 저녁', season: 3, lines: [
        ['ciel', '한 해 동안 큰 사고 없이 지나간 건…… 처음인가.'],
        ['sebastian', '큰 사고는 없었습니다. 작은 사고는 이백열두 건이었고요.'],
        ['bard', '그중 절반은 내가 낸 거야? 아니면 피니?'],
        ['sebastian', '사이좋게 나누셨습니다.'],
        ['meyrin', '저는 몇 건입니까요……? 아니, 듣지 않겠습니다요!'],
        ['tanaka', '호호호. 내년에도 이 식탁이 시끄럽기를 바랍니다.']] }
    ]]
  ];

  // 생활 동작(4-4): 지금은 머리 위 작은 그림으로 표시한다. 정식 스프라이트 규격은 docs/ASSETS_NPC_LIFE.md.
  const ACTS = { sit: ['🪑', '의자에 앉기'], tea: ['☕', '차 마시기'], eat: ['🍽️', '음식 먹기'], read: ['📖', '책 읽기'], clean: ['🧹', '청소하기'], window: ['🪟', '창밖 바라보기'],
    cook: ['🍳', '요리하기'], carry: ['📦', '물건 나르기'], pet: ['🐾', '동물 쓰다듬기'], sleep: ['💤', '잠자기'] };

  window.NpcLifeData = { LOC, NEED, EVENTS, GATHER, ACTS };
})();
