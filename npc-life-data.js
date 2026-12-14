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
    teaGarden: ['garden', 25.4, 20.2], roseWalk: ['garden', 20.6, 15.3], pond: ['garden', 31.2, 23.9], ranch: ['garden', 30.4, 32.6], glasshouse: ['garden', 7.2, 17.4], shed: ['garden', 17.6, 30], gate: ['garden', 21, 36.6]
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
      ['bard', '메이린, 창문 좀 열어 줘. 오븐이 조금 신났어.'],
      ['meyrin', '[당황] 조금이 아닙니다요! 천장이 안 보입니다요! 바르도 씨 얼굴도 안 보입니다요!'],
      ['bard', '불을 두 배로 하면 시간이 반이잖아. 그럼 네 배로 하면……'],
      ['meyrin', '[당황] 하지 마십시오요!'],
      ['bard', '……이미 했어.'],
      ['meyrin', '(펑) 바르도 씨 머리가…… 또 폭탄 맞은 모양이 되었습니다요.'],
      ['bard', '괜찮아. 이 머리, 원래 이랬어.']
    ], { lines: [['bard', '어, 피니! 타이밍 좋네. 이 연기 좀 정원 쪽으로 부쳐 줄 수 있어?']], choices: [
      ['창문을 열어 준다', { bard: 1, meyrin: 1 }, [['meyrin', '살았습니다요! ……피니, 창틀째 뽑으셨습니다요.'], ['bard', '[기쁨] 환기는 확실하게 됐네!']]],
      ['앞치마로 연기를 힘껏 부친다', { bard: 2 }, [['meyrin', '[당황] 연기가 아니라 불이 커졌습니다요!'], ['bard', '[기쁨] 오, 화력 좋은데! 피니, 주방 일로 전직할래?']]]
    ] }],
    ['butler_cleanup', '세바스찬의 뒷정리', { at: 'kitchen', who: ['sebastian', 'bard', 'meyrin'], act: { sebastian: 'clean', bard: 'clean', meyrin: 'clean' }, from: 690, to: 1020 }, [
      ['sebastian', '두 분, 손을 멈추세요. 지금 이 주방에서 제자리에 있는 물건을 세어 보죠.'],
      ['bard', '냄비는 제자리야. 천장에 붙어 있긴 하지만.'],
      ['sebastian', '어떻게 붙었는지는 묻지 않겠습니다. 바르도는 오븐, 메이린은 행주를 삶으세요.'],
      ['meyrin', '네, 넷! 행주는 절대 안 깨집니다요!'],
      ['meyrin', '세, 세바스찬 씨! 행주 삶던 냄비 바닥이 빠졌습니다요!'],
      ['bard', '아, 그 냄비. 아까 천장에서 떨어진 거야.'],
      ['sebastian', '……오늘 점심은 없습니다. 냄비 값은 두 분 급료에서 나눠 빼겠습니다.']
    ]],
    ['menu_meeting', '내일 식단 회의', { at: 'kitchen', who: ['sebastian', 'bard'], act: { sebastian: 'read', bard: 'sit' }, from: 1050, to: 1140, cool: 6 }, [
      ['sebastian', '내일 저녁은 도련님 한 분 몫입니다. 가볍게 가죠.'],
      ['bard', '가볍게라면 통구이지. 화염방사기로 삼 초면 끝나.'],
      ['sebastian', '양고기 수프로 하겠습니다.'],
      ['bard', '수프도 화염방사기로 끓이면……'],
      ['sebastian', '냄비째 증발합니다.'],
      ['bard', '증발하면 설거지가 없잖아. 이득이야.'],
      ['sebastian', '당신의 주방 출입을 허락제로 바꾸는 게 나을까요…….']
    ]],
    ['late_snack', '야식 원정대', { at: 'kitchen', who: ['bard', 'meyrin', 'tanaka'], act: { bard: 'cook', meyrin: 'eat', tanaka: 'tea' }, from: 1230, to: 1290, cool: 8 }, [
      ['bard', '쉿. 이 시간 주방은 우리 거야. 빵 한 덩이만 굽자.'],
      ['meyrin', '세바스찬 씨는 벌써 주무십니까요……?'],
      ['tanaka', '호호호. 그분이 주무시는 걸 본 사람은 아직 없지요.'],
      ['bard', '그럼 들키기 전에 빨리 굽자. 화력 최대로.'],
      ['meyrin', '(펑) ……빵이 숯이 되었습니다요.'],
      ['tanaka', '호호호. 그리고 방금 그 소리로 저택 사람들이 전부 깼지요.']
    ]],
    ['snake_cupboard', '찬장 속 손님', { at: 'kitchen', who: ['snake', 'bard'], act: { snake: 'pet', bard: 'cook' }, from: 600, to: 1020, need: 'snake' }, [
      ['bard', '스네이크, 밀가루 통에서 뭔가 움직여.'],
      ['snake', '……따뜻해서 들어갔대, 라고 오스카가 말했어.'],
      ['bard', '그럼 아까 그 빵 반죽은 왜 혼자 꿈틀거린 거야?'],
      ['snake', '거기엔 와일드가 들어갔어, 라고 오스카가 말했어.'],
      ['bard', '그 반죽, 아까 구워서 도련님 아침상에 올렸는데.'],
      ['snake', '……와일드는 여기 있어. 다행이지, 라고 키츠가 말했어.'],
      ['bard', '그럼 반죽에 들어간 건 누구야……?']
    ]],
    ['grey_raid', '그레이의 간식 습격', { at: 'anchor:grey', who: ['grey', 'bard'], act: { grey: 'eat', bard: 'cook' }, guests: ['grey'], cool: 10 }, [
      ['grey', '요리사 군, 그 접시 뭐야? 냄새가…… 음, 냄새가 나긴 나네.'],
      ['bard', '도련님 디저트야. 손님 거 아니야.'],
      ['grey', '여왕 폐하의 집사가 독이 없는지 봐 줄게. 이건 친절이라고~. (와작)'],
      ['grey', '……이거 돌이지? 돌 맞지?'],
      ['bard', '스콘이야. 겉이 좀 단단할 뿐이야.'],
      ['grey', '핍스한테 갖다줘야겠다. 걔 이빨 튼튼하거든. 아니, 그냥 무기고에 넣어.'],
      ['bard', '[화남] 먹으라고 만든 거라니까!']
    ]],
    ['curry_kitchen', '주방의 커리 냄비', { at: 'anchor:agni', who: ['agni', 'soma', 'bard'], act: { agni: 'cook', soma: 'eat', bard: 'cook' }, guests: ['agni', 'soma'], cool: 10 }, [
      ['soma', '아그니, 오늘은 영국식 카레를 만들자! 시엘이 매운 건 싫대.'],
      ['agni', '소마 님의 뜻대로. 바르도 님, 사과를 조금 빌려도 되겠습니까?'],
      ['bard', '저 바구니째 가져가. 도련님 건 맨 위에 있는 빨간 놈으로 하고.'],
      ['agni', '바르도 님, 벌써 껍질까지 벗겨 두셨군요.'],
      ['bard', '도련님이 커리 얘길 꺼내셨을 때부터 알았지. 소마가 널 데리고 올 거라고.'],
      ['soma', '그럼 저쪽 냄비는 뭐야? 바르도, 너도 커리 만들어?'],
      ['bard', '저건 우리 먹을 거야. 밭에서 일하고 온 녀석들한텐 고기가 이만큼은 들어가야지.'],
      ['agni', '소마 님, 양쪽을 다 맛보시려면 빵은 그만 드시는 편이 좋겠습니다.']
    ], { lines: [['agni', '피니안 님, 마침 잘 오셨습니다. 정원 허브를 넣은 카레를 맛보시겠습니까?']], choices: [
      ['아그니의 카레를 맛본다', { agni: 2, soma: 1 }, [['soma', '어때, 피니? 아그니 카레는 세계 최고지!'], ['bard', '피니, 이쪽에도 그릇 한번 내밀어 봐. 네 몫 남겨 놨어.']]],
      ['바르도 씨가 만든 카레도 맛본다', { bard: 2 }, [['agni', '저런, 고기가 숟가락보다 크군요!'], ['bard', '좀 작게 썰면 한입에 삼켜 버리거든. 천천히 씹어, 피니.']]]
    ] }],

    // ───────── 세탁·바느질 ─────────
    ['laundry_mixup', '뒤섞인 세탁물', { at: 'wash', who: ['meyrin', 'sebastian'], act: { meyrin: 'clean', sebastian: 'carry' }, from: 540, to: 840 }, [
      ['meyrin', '세바스찬 씨…… 도련님 셔츠가 분홍색이 되었습니다요.'],
      ['sebastian', '빨간 수건과 함께 삶으셨군요.'],
      ['meyrin', '수건이 외로워 보였습니다요……. 그래서 세바스찬 씨 셔츠도 같이 넣었습니다요.'],
      ['sebastian', '제 셔츠는 흰색으로 남아 있습니까.'],
      ['meyrin', '[당황] 흰색은 남았습니다요! 표백제를 한 병 다 넣어서 구멍도 남았습니다요!'],
      ['sebastian', '도련님 셔츠는 제가 되살리겠습니다. 제 셔츠는 오늘 밤에 새로 짓죠.']
    ], { lines: [['meyrin', '피, 피니! 혹시 정원에 분홍색 꽃 말고…… 분홍색 셔츠는 없습니까요?']], choices: [
      ['레몬즙이 얼룩에 좋다고 알려 준다', { meyrin: 2, sebastian: 1 }, [['sebastian', '정답입니다, 피니. 그럼 레몬을 좀 부탁합니다.']]],
      ['못 본 척 지나간다', {}, [['meyrin', '네…… 저도 못 본 척하고 싶습니다요.']]]
    ] }],
    ['nina_mending', '니나의 사용인복 수선', { at: 'anchor:nina', who: ['nina', 'meyrin', 'bard'], act: { nina: 'clean', meyrin: 'sit', bard: 'sit' }, guests: ['nina'], cool: 9 }, [
      ['nina', '메이린! 그 앞치마 끈, 매듭이 세 개잖아!'],
      ['meyrin', '풀리지 말라고 세 번 묶었습니다요.'],
      ['nina', '대신 영원히 못 벗겠네. 이리 와, 치수부터 다시 잴게. 허리, 어깨, 팔 길이……'],
      ['meyrin', '니, 니나 씨! 줄자가 너무 바쁘십니다요!'],
      ['bard', '나도 해 줘. 앞치마에 불탄 구멍이 있거든.'],
      ['nina', '남자 옷은 안 해. 그 구멍은 숯검정으로 칠해.'],
      ['bard', '……숯검정이라면 주방에 많아.']
    ]],
    ['nina_measure', '니나의 가봉 시간', { at: 'anchor:nina', who: ['nina', 'meyrin', 'sebastian'], act: { nina: 'carry', meyrin: 'sit', sebastian: 'carry' }, guests: ['nina'], cool: 12 }, [
      ['nina', '메이린, 가만히 있어. 새 드레스 가봉이야. 프릴은 세 겹!'],
      ['meyrin', '청소할 때 프릴이 걸레에 걸립니다요……!'],
      ['sebastian', '니나 씨, 사용인복은 실용성이 우선입니다.'],
      ['nina', '미스터 딱딱이는 저기 가서 서 있어. 당신 옷엔 관심 없으니까.'],
      ['sebastian', '치수를 재 달라고 부탁드린 적은 없습니다만.'],
      ['nina', '미리 말해 두는 거야. 그리고 백작님 치수는 오후에 잴 거야. 반바지 새로 맞춰야지!'],
      ['sebastian', '도련님은 오후에 회의가 있습니다.'],
      ['nina', '취소해.']
    ]],

    // ───────── 타나카 ─────────
    ['tanaka_paper', '타나카의 조간신문', { at: 'staffHall', who: ['tanaka', 'bard'], act: { tanaka: 'read', bard: 'tea' }, from: 450, to: 600 }, [
      ['tanaka', '호호호. 런던에 새 다리가 생긴다는군요.'],
      ['bard', '다리? 군대에 있을 때 다리 많이 날려 봤는데.'],
      ['tanaka', '호호호. 이번 다리는 날리지 않는 쪽으로 부탁드리지요.'],
      ['bard', '그건 자신 없어.'],
      ['tanaka', '호호호. 다음 주 신문에 바르도 군의 이름이 나지 않기를 빌지요.'],
      ['bard', '신문에 나면 유명해지는 거잖아. 좋은 거야.'],
      ['tanaka', '호호호. 수배범으로 유명한 거라도 좋은 건가요.']
    ]],
    ['wine_cellar', '포도주 저장고 점검', { at: 'silver', who: ['tanaka', 'sebastian'], act: { tanaka: 'read', sebastian: 'carry' }, from: 1080, to: 1230, cool: 8 }, [
      ['sebastian', '타나카 씨, 지난 겨울에 들인 보르도가 두 병 모자랍니다.'],
      ['tanaka', '호호호. 한 병은 바르도 군이 요리에 썼다더군요.'],
      ['sebastian', '나머지 한 병은요?'],
      ['tanaka', '호호호. 그 요리에 불이 붙어서 끄는 데 썼답니다.'],
      ['sebastian', '포도주로 불을 끄면 불이 커집니다.'],
      ['tanaka', '호호호. 그래서 주방 커튼이 새것이지요.'],
      ['sebastian', '……재고표에는 "소화 실패"라고 적겠습니다.']
    ]],
    ['steward_ledger', '서재의 낮잠', { at: 'study', who: ['ciel', 'tanaka'], act: { ciel: 'read', tanaka: 'tea' }, from: 540, to: 720 }, [
      ['ciel', '타나카, 지난달 사탕 공장 원료비가 왜 이렇게 올랐지?'],
      ['tanaka', '호호호. 사탕무 작황이 나빴다고 들었습니다. 날씨 탓이지요.'],
      ['ciel', '그럼 공급처를 하나 더 알아봐.'],
      ['tanaka', '호호호…….'],
      ['ciel', '……타나카? 자는 거야?'],
      ['tanaka', '호호호…… (쿨쿨)'],
      ['ciel', '[화남] 찻잔 든 채로 자지 마. 종이에 다 쏟잖……세바스찬! 좀 어떻게 해 봐!']
    ]],

    // ───────── 스네이크 ─────────
    ['snake_missing', '사라진 에밀리', { at: 'attic', who: ['snake', 'meyrin'], act: { snake: 'window', meyrin: 'carry' }, from: 600, to: 1020, need: 'snake' }, [
      ['snake', '……에밀리가 없어, 라고 오스카가 말했어.'],
      ['meyrin', '에, 에밀리 씨는…… 그 긴 분 말씀입니까요?'],
      ['snake', '응. 린넨실 시트 사이가 따뜻하대, 라고 키츠가 말했어.'],
      ['meyrin', '그 시트는 방금 도련님 침대에 깔아 드렸습니다요……!'],
      ['snake', '……그러면 지금 도련님 침대에 있을 거야, 라고 단이 말했어.'],
      ['meyrin', '[당황] 방금 2층에서 도련님 비명이 들렸습니다요……!'],
      ['snake', '에밀리도 놀랐대, 라고 워즈워스가 말했어.']
    ], { lines: [['snake', '……피니도 같이 찾아 줘, 라고 괴테가 말했어.']], choices: [
      ['도련님 방으로 달려간다', { snake: 2 }, [['snake', '……피니가 문을 부쉈어. 에밀리는 찾았어, 라고 워즈워스가 말했어.'], ['meyrin', '문은 세바스찬 씨 담당입니다요……!']]],
      ['정원 쪽을 찾아본다', { snake: 1 }, [['snake', '정원에는 없어. 키츠까지 따라 나가서 이제 둘이 없어, 라고 브론테가 말했어.']]]
    ] }],
    ['footman_lesson', '풋맨 수업 · 은식기', { at: 'silver', who: ['sebastian', 'snake'], act: { sebastian: 'clean', snake: 'clean' }, from: 600, to: 900, need: 'snake' }, [
      ['sebastian', '스네이크, 포크는 이빨 사이까지 닦습니다. 반사된 얼굴이 흐리면 다시.'],
      ['snake', '……얼굴이 길게 보여, 라고 키츠가 말했어.'],
      ['sebastian', '스푼은 원래 그렇게 비칩니다. 키츠의 잘못이 아닙니다.'],
      ['snake', '와일드도 거울을 보고 싶대, 라고 에밀리가 말했어.'],
      ['sebastian', '거울은 복도에 있습니다. 은식기 말고 그쪽으로 가라고 전하세요.'],
      ['snake', '……벌써 스푼 열두 개에 혀 자국을 남겼대, 라고 와일드가 말했어.'],
      ['sebastian', '처음부터 다시 닦습니다.']
    ]],

    // ───────── 시엘과 세바스찬 ─────────
    ['morning_brief', '오늘의 일정', { at: 'cielRoom', who: ['ciel', 'sebastian'], act: { ciel: 'sit', sebastian: 'read' }, from: 390, to: 450 }, [
      ['sebastian', '오늘은 오전에 팬텀 사 서류 결재, 오후에 바이올린 수업, 그 사이에 사용인들의 사고가 세 건 있겠습니다.'],
      ['ciel', '[화남] 사고가 일정에 들어가 있어?'],
      ['sebastian', '빠진 날이 없어서 넣어 두었습니다.'],
      ['ciel', '바이올린은 다음 주로 미룰까.'],
      ['sebastian', '네. ……(쾅) 방금 첫 번째 사고가 일정보다 일찍 왔군요.'],
      ['ciel', '……결재 서류는 사고 사이사이에 가져와.']
    ]],
    ['window_garden', '창밖의 정원', { at: 'study', who: ['ciel', 'sebastian'], act: { ciel: 'window', sebastian: 'tea' }, from: 840, to: 930, w: 'sunny', need: 'opened', cool: 8 }, [
      ['ciel', '[화남] 세바스찬, 저기서 땅을 파는 건 피니야, 두더지야?'],
      ['sebastian', '피니입니다. 두더지는 저렇게 빨리 파지 못하니까요.'],
      ['ciel', '……방금 엎은 저 돌은 분수대 받침 아니었어?'],
      ['sebastian', '맞습니다. 오후 일정에 분수대 수리를 넣겠습니다.'],
      ['ciel', '……이제 분수대 본체를 들었는데.'],
      ['sebastian', '분수 수리를 분수 재건으로 바꾸겠습니다.']
    ]],
    ['ciel_meyrin_fall', '2층 복도의 낙하', { at: 'hall2way', who: ['ciel', 'meyrin', 'sebastian'], act: { ciel: 'sit', meyrin: 'carry', sebastian: 'carry' }, floor: ['ciel'], from: 600, to: 1080 }, [
      ['meyrin', '도, 도련님! 비켜 주십시오요! 수건이 앞을 가렸습니다요!'],
      ['ciel', '……세바스찬.'],
      ['sebastian', '네. 수건, 꽃병, 그리고 꽃병 안의 장미까지 모두 받았습니다.'],
      ['meyrin', '저는 말입니까요……?'],
      ['sebastian', '메이린은 바닥이 받았습니다.'],
      ['ciel', '……저 꽃병은 선대 때부터 있던 거야. 잘했어.'],
      ['meyrin', '저도 선대 때부터 있던 걸로 해 주십시오요……!']
    ]],
    ['lau_business', '곤륜 상회와의 거래', { at: 'anchor:lau', who: ['lau', 'ciel'], act: { lau: 'tea', ciel: 'read' }, guests: ['lau'], cool: 10 }, [
      ['lau', '백작, 이번에 들여온 찻잎 말인데, 런던에선 아직 아무도 안 팔아.'],
      ['ciel', '왜 아무도 안 팔지?'],
      ['lau', '음…… 왜일까? 나도 몰라.'],
      ['ciel', '성분표는.'],
      ['lau', '배에 두고 왔어. 배는 어제 떠났고.'],
      ['ciel', '……반 상자만 들여. 세바스찬이 먼저 마셔 보고.'],
      ['lau', '역시 백작. 그럼 나는 시음으로 한 잔만…… 어라, 이거 마시니까 졸리네…… (쿨쿨)']
    ]],
    ['soma_challenge', '왕자의 도전', { at: 'anchor:soma', who: ['soma', 'ciel'], act: { soma: 'sit', ciel: 'sit' }, guests: ['soma'], cool: 10 }, [
      ['soma', '시엘! 오늘은 체스로 붙자. 지면 정원에서 같이 공 차기야!'],
      ['ciel', '이기면?'],
      ['soma', '이기면…… 내가 공을 차 줄게!'],
      ['ciel', '어느 쪽이든 공은 차는군. 싫어. 안 해.'],
      ['soma', '치사해!!']
    ]],
    ['edward_fencing', '결투 신청', { at: 'anchor:edward', who: ['edward', 'ciel'], act: { edward: 'sit', ciel: 'read' }, guests: ['edward'], cool: 12 }, [
      ['edward', '시엘 팬텀하이브! 오늘이야말로 네가 리지의 약혼자로 적합한지 시험해 보겠다!'],
      ['ciel', '[화남] 또야? 이번 달만 세 번째야.'],
      ['edward', '대체 언제까지 내 동생한테 보호받고 있을 셈이야? 이번엔 네가 직접 상대해!'],
      ['ciel', '세바스찬, 나 대신 나가.'],
      ['edward', '방금 내가 뭐라고 했어!'],
      ['ciel', '그럼 리지한테 부탁하지. 네가 못 이길 텐데.'],
      ['edward', '……그건 나도 알아!']
    ]],

    // ───────── 손님들 ─────────
    ['lizzy_tea', '정원의 티타임', { at: 'anchor:lizzy', who: ['lizzy', 'ciel', 'meyrin'], act: { lizzy: 'tea', ciel: 'tea', meyrin: 'carry' }, guests: ['lizzy'], w: 'sunny', cool: 7 }, [
      ['lizzy', '시엘, 오늘은 장미 옆에서 차 마시자! 귀여운 컵도 가져왔어.'],
      ['ciel', '리지, 이 리본 모양 손잡이는 대체 어디로 손가락을 넣는 거야?'],
      ['lizzy', '그럼 리본째 들어서 마시면 돼! 아, 메이린! 케이크 좀 가져다줘!'],
      ['ciel', '……리지, 메이린한테 케이크를 들리면 안 돼.'],
      ['lizzy', '어? 왜? ……아.'],
      ['meyrin', '(와장창) ……엎었습니다요.']
    ], { lines: [['lizzy', '피니! 마침 잘 왔어. 이 장미, 이름이 뭐야?']], choices: [
      ['장미 품종 이름을 알려 준다', { lizzy: 2, ciel: 1 }, [['lizzy', '이름까지 귀여워! 시엘, 이 장미로 화관 만들자!'], ['ciel', '가시는 누가 빼는데?']]],
      ['떨어진 케이크를 수습한다', { meyrin: 2 }, [['meyrin', '[놀람] 피니, 그걸 드시면 안 됩니다요! 바닥에 떨어진 겁니다요!'], ['ciel', '……벌써 반 먹었어.']]]
    ] }],
    ['frances_inspect', '후작부인의 점검', { at: 'anchor:frances', who: ['frances', 'sebastian'], act: { frances: 'window', sebastian: 'carry' }, guests: ['frances'], cool: 12 }, [
      ['frances', '세바스찬, 저 화단 모서리. 각도가 2도 틀어졌다.'],
      ['sebastian', '어제 정원사가 손을 본 자리입니다.'],
      ['frances', '그리고 저 하녀의 앞치마 끈. 그리고 저 요리사의 머리. 왜 폭발해 있지?'],
      ['sebastian', '아침에 오븐이 폭발했습니다.'],
      ['frances', '오븐이 폭발하는 집안이 어디 있나!'],
      ['sebastian', '이 집입니다.'],
      ['frances', '……다음 주까지 전부 바로잡도록. 그 밉살맞은 얼굴에 지저분한 머리까지.']
    ]],
    ['queens_butlers', '식당의 두 집사', { at: 'anchor:grey', who: ['grey', 'phipps'], act: { grey: 'eat', phipps: 'sit' }, guests: ['grey', 'phipps'], cool: 9 }, [
      ['grey', '핍스, 이 저택 의자 딱딱해. 승차감 최악이야.'],
      ['phipps', '앉으러 온 게 아니다.'],
      ['grey', '그럼 뭐 하러 왔는데? 간식 받으러?'],
      ['phipps', '당연히, 여왕 폐하의 친서를 전하기 위해서지.'],
      ['grey', '재미없어. 나는 주방 가서 간식이나 찾아올게.'],
      ['phipps', '그 주방은 오늘 아침에 폭발했다고 들었다.'],
      ['grey', '……그 셰프는 왜 안 잘리는 거지?']
    ]],
    ['soma_garden', '왕자의 정원 산책', { at: 'anchor:soma', who: ['soma', 'meyrin'], act: { soma: 'window', meyrin: 'carry' }, guests: ['soma'], w: 'sunny', cool: 9 }, [
      ['soma', '메이린! 피니는 어디 있어? 정원 구경시켜 달라고 할 거야.'],
      ['meyrin', '아까 수레를…… 머리에 이고 가셨습니다요.'],
      ['soma', '역시 피니! 나도 수레 이고 걸어 볼래! 아그니, 수레 가져와!'],
      ['meyrin', '[놀람] 와, 왕자님! 그 수레엔 거름이 실려 있습니다요!'],
      ['soma', '……아그니!!!'],
      ['meyrin', '아그니 씨가 거름을 뒤집어쓰셨습니다요……. 그래도 웃고 계십니다요.']
    ]],

    // ───────── 날씨·계절 ─────────
    ['rain_buckets', '비 새는 복도', { at: 'service', who: ['bard', 'meyrin'], act: { bard: 'carry', meyrin: 'carry' }, from: 540, to: 1080, w: 'rain' }, [
      ['meyrin', '[당황] 바르도 씨! 천장에서 물이 떨어집니다요!'],
      ['bard', '양동이 하나, 냄비 하나, 그리고…… 이건 세바스찬 모자네.'],
      ['meyrin', '모자는 안 됩니다요!'],
      ['bard', '알아, 알아. 대신 내 프라이팬을 두자. 어차피 바닥이 탔거든.'],
      ['meyrin', '바르도 씨…… 프라이팬 바닥에 구멍이 있습니다요.'],
      ['bard', '그럼 결국 세바스찬 모자밖에 없어.'],
      ['meyrin', '모자에 물이 가득 찼습니다요……. 저는 아무것도 못 봤습니다요!']
    ]],
    ['storm_shutters', '폭풍 대비', { at: 'reception', who: ['sebastian', 'bard', 'tanaka'], act: { sebastian: 'window', bard: 'carry', tanaka: 'sit' }, from: 600, to: 1020, w: 'storm', cool: 4 }, [
      ['sebastian', '덧창을 모두 닫겠습니다. 바르도, 동쪽 창부터 빗장을.'],
      ['bard', '(뚝) ……빗장이 부러졌어.'],
      ['sebastian', '그럼 몸으로 막으세요.'],
      ['tanaka', '호호호. 바람 소리가 사납군요.'],
      ['bard', '타나카 씨, 창문 좀 같이 잡아 줘!'],
      ['tanaka', '호호호. 차가 식으면 곤란하지요.'],
      ['bard', '[당황] (덜컹) 창문째 날아가! 세바스찬!']
    ]],
    ['snow_paths', '눈 치우기', { at: 'gate', who: ['bard', 'snake'], act: { bard: 'clean', snake: 'clean' }, from: 480, to: 780, w: 'snow', need: 'snake', cool: 4 }, [
      ['bard', '스네이크, 삽질은 그만. 더 좋은 게 있어.'],
      ['snake', '……그거 세바스찬이 압수한 화염방사기잖아, 라고 괴테가 말했어.'],
      ['bard', '눈만 녹이고 제자리에 돌려놓으면 몰라.'],
      ['snake', '(화르륵) ……눈이 녹았어. 대문도 녹았어, 라고 오스카가 말했어.'],
      ['bard', '대문은 원래 좀 휘어 있었어.'],
      ['snake', '지금은 엿가락 같대, 라고 키츠가 말했어.']
    ]],
    ['spring_curtains', '봄맞이 커튼 교체', { at: 'library', who: ['meyrin', 'sebastian'], act: { meyrin: 'carry', sebastian: 'clean' }, from: 540, to: 900, season: [0], cool: 10 }, [
      ['sebastian', '겨울 커튼을 내리고 봄 커튼을 겁니다. 사다리는 제가 잡겠습니다.'],
      ['meyrin', '높은 곳은 자신 있습니다요! 앗, 사다리가 아니라 책장에 올라왔습니다요.'],
      ['sebastian', '내려오세요. 천천히.'],
      ['meyrin', '[당황] (우르르) 책장이 같이 내려옵니다요!'],
      ['sebastian', '……책장은 잡았습니다. 책 이백 권은 바닥이 받았군요.'],
      ['meyrin', '커튼은 걸었습니다요! 거꾸로입니다요!']
    ]],
    ['summer_ice', '얼음 창고', { at: 'packing', who: ['bard', 'tanaka'], act: { bard: 'carry', tanaka: 'tea' }, from: 720, to: 960, season: [1], cool: 8 }, [
      ['bard', '얼음이 벌써 반이나 녹았어. 이대로면 셔벗이 물이 돼.'],
      ['tanaka', '호호호. 톱밥을 덮어 두면 사흘은 가지요.'],
      ['bard', '녹으면 다시 얼리면 되잖아. 불로.'],
      ['tanaka', '호호호. 불로 어떻게 얼립니까.'],
      ['bard', '얼음 옆에 불을 피우면 둘이 싸우다 비기지 않을까?'],
      ['tanaka', '호호호. 그럼 셔벗 대신 수프가 되겠군요.']
    ]],
    ['autumn_jam', '사과잼 냄비', { at: 'kitchen', who: ['meyrin', 'bard'], act: { meyrin: 'cook', bard: 'cook' }, from: 600, to: 1020, season: [2], cool: 8 }, [
      ['bard', '사과는 피니 밭에서 온 거야. 오늘은 잼으로 가자.'],
      ['meyrin', '젓는 건 제가 하겠습니다요. 젓기는 깨질 게 없습니다요. ……앗, 계량컵이 냄비에 빠졌습니다요.'],
      ['bard', '괜찮아, 끓이면 소독돼. 불 세게 해 줄게.'],
      ['meyrin', '(펑) 잼이 천장에 붙었습니다요!'],
      ['bard', '천장 잼이야. 신메뉴로 하자.'],
      ['meyrin', '어떻게 떠 먹습니까요……?']
    ]],

    // ───────── 정원·목장 ─────────
    ['bbq_attempt', '바르도의 정원 바비큐', { at: 'shed', who: ['bard', 'sebastian'], act: { bard: 'cook', sebastian: 'window' }, from: 1020, to: 1140, w: 'sunny', season: [1, 2], need: 'opened', cool: 10 }, [
      ['bard', '오늘 저녁엔 밖에서 구워 먹자고. 몇 인분 준비하면 돼?'],
      ['sebastian', '손님까지 열두 분입니다.'],
      ['bard', '그럼 열여섯.'],
      ['sebastian', '피니 몫도 세셨습니까?'],
      ['bard', '그 녀석 오늘 점심 먹었어?'],
      ['sebastian', '……열여덟으로 하시죠.']
    ]],
    ['ranch_visit', '목장 구경', { at: 'ranch', who: ['snake', 'meyrin'], act: { snake: 'pet', meyrin: 'pet' }, from: 780, to: 1020, w: 'sunny', need: 'ranch', cool: 8 }, [
      ['meyrin', '[당황] 닭들이 저를 쫓아옵니다요! 살려 주십시오요!'],
      ['snake', '……앞치마에 빵가루가 묻어 있어, 라고 오스카가 말했어.'],
      ['meyrin', '아침에 바르도 씨가 빵을 터뜨렸습니다요……. 앗, 울타리 문이!'],
      ['snake', '닭이 전부 나갔어. 정원 쪽으로, 라고 키츠가 말했어.'],
      ['meyrin', '세바스찬 씨가 오시기 전에 다 잡아야 합니다요!']
    ], { lines: [['meyrin', '[당황] 피니! 닭이 전부 탈출했습니다요!']], choices: [
      ['닭을 쫓아 정원으로 달려간다', { meyrin: 1 }, [['meyrin', '피니가 뛰시니까 닭보다 화단이 먼저 쓰러집니다요!'], ['snake', '……세바스찬이 이쪽으로 와, 라고 오스카가 말했어.']]],
      ['울타리 문부터 닫는다', { snake: 2 }, [['snake', '……문 경첩이 떨어졌어. 피니 힘이 세대, 라고 와일드가 말했어.']]]
    ] }],

    // ───────── 그 밖의 일상 ─────────
    ['mail_sorting', '아침 우편물 분류', { at: 'foyer', who: ['meyrin', 'tanaka'], act: { meyrin: 'read', tanaka: 'read' }, from: 540, to: 690 }, [
      ['meyrin', '도련님께 편지가 열한 통, 바르도 씨께는…… 화약 가게 청구서입니다요.'],
      ['tanaka', '호호호. 그건 세바스찬 군께 먼저 보여 드려야겠군요.'],
      ['meyrin', '그리고 그릇 가게 청구서…… 접시 마흔두 장입니다요.'],
      ['tanaka', '호호호. 그건 메이린 양의 이름으로 왔군요.'],
      ['meyrin', '세바스찬 씨 책상 맨 아래에 넣어 두면 안 됩니까요……?'],
      ['tanaka', '호호호. 그분은 맨 아래부터 읽으십니다.']
    ]],
    ['boot_room', '구두 손질방', { at: 'boot', who: ['bard', 'snake'], act: { bard: 'clean', snake: 'clean' }, from: 1080, to: 1230, need: 'snake', cool: 9 }, [
      ['bard', '스네이크, 구두약 말리는 데 한참 걸리잖아. 불로 말리자.'],
      ['snake', '……하지 마, 라고 키츠가 말했어.'],
      ['bard', '(화르륵) 봐, 금방 말랐어.'],
      ['snake', '도련님 구두 앞코가 숯이 됐어, 라고 괴테가 말했어.'],
      ['bard', '숯도 검정이잖아. 티 안 나.'],
      ['snake', '……연기가 나, 라고 오스카가 말했어.']
    ]],
    ['work_room_tools', '작업실의 연장', { at: 'work', who: ['bard', 'sebastian'], act: { bard: 'carry', sebastian: 'read' }, from: 780, to: 1020, need: 'extension', cool: 9 }, [
      ['sebastian', '정원 연장 목록입니다. 괭이 둘, 삽 셋, 갈퀴 하나.'],
      ['bard', '갈퀴가 하나뿐이야? 지난달엔 셋이었잖아.'],
      ['sebastian', '둘은 피니가 "정리"했습니다. 지금은 매듭 모양입니다.'],
      ['bard', '그럼 손잡이 새로 깎아 줄게. (철컥)'],
      ['sebastian', '그건 칼이 아니라 총검입니다.'],
      ['bard', '이게 더 잘 깎여.'],
      ['sebastian', '……미리 새 갈퀴를 주문해 두는 게 나을까요.']
    ]],
    ['silver_count', '은식기 세기', { at: 'silver', who: ['sebastian', 'meyrin'], act: { sebastian: 'read', meyrin: 'carry' }, from: 1020, to: 1170 }, [
      ['sebastian', '[화남] 메이린, 디저트 포크가 마흔여덟 개여야 합니다. 몇 개죠?'],
      ['meyrin', '마흔일곱입니다요……. 아, 앞치마 주머니에 하나 있습니다요!'],
      ['sebastian', '왜 거기 있는지는 묻지 않겠습니다.'],
      ['meyrin', '케이크를 시식하다가…… 묻지 않으셔서 다행입니다요.'],
      ['sebastian', '마흔여덟. 오늘은 무사히 끝났군요.'],
      ['meyrin', '(와장창) ……방금까지는 무사했습니다요.']
    ]],
    ['bard_tanaka_war', '옛날이야기 한 토막', { at: 'staffHall', who: ['bard', 'tanaka', 'meyrin'], act: { bard: 'sit', tanaka: 'tea', meyrin: 'tea' }, from: 1200, to: 1290, rel: { bard: 30 }, cool: 12 }, [
      ['meyrin', '바르도 씨는 저택에 오기 전에 뭘 하셨습니까요?'],
      ['bard', '음…… 불이 많은 데 있었어. 요리 말고.'],
      ['tanaka', '호호호. 바르도 군은 그때 배운 걸 지금 주방에서 써먹는 중이지요.'],
      ['bard', '그렇지. 오븐도 결국 작은 대포잖아.'],
      ['meyrin', '[화남] 오븐을 대포라고 생각하시니까 빵이 날아다니는 겁니다요!']
    ]],
    ['snake_ciel_post', '풋맨의 첫 전언', { at: 'study', who: ['snake', 'ciel', 'sebastian'], act: { snake: 'carry', ciel: 'sit', sebastian: 'read' }, from: 600, to: 960, need: 'snake', rel: { snake: 30 }, cool: 14 }, [
      ['snake', '……도련님, 손님이 오셨어, 라고 오스카가 말했어.'],
      ['ciel', '손님 이름은?'],
      ['snake', '……오스카도 손님 이름까지는 못 들었대, 라고 단이 말했어.'],
      ['sebastian', '스네이크, 전언은 이름과 용건을 함께 전하는 겁니다. 뱀이 아니라 본인이.'],
      ['snake', '다시 다녀올게. 이번엔 끝까지 들을게, 라고 키츠가 말했어.'],
      ['ciel', '……세바스찬, 네가 가.'],
      ['sebastian', '네. 손님은 이미 삼십 분째 현관에 서 계십니다. 와일드와 함께.']
    ]],

    // ───────── 세바스찬의 뒷수습 ─────────
    ['teaset_disaster', '손님 오기 십 분 전', { at: 'reception', who: ['sebastian', 'meyrin'], act: { sebastian: 'carry', meyrin: 'carry' }, from: 570, to: 870 }, [
      ['meyrin', '[당황] 세바스찬 씨! 손님용 찻잔을 옮기다가…… 큰일 났습니다요!'],
      ['sebastian', '몇 개입니까.'],
      ['meyrin', '여섯 개 다입니다요. 쟁반까지입니다요.'],
      ['sebastian', '은식기실 맨 위 칸에 예비가 있습니다.'],
      ['meyrin', '제가 얼른 가져오겠습니다요!'],
      ['sebastian', '아니요, 제가—'],
      ['meyrin', '(와장창) ……예비도 여섯 개 다입니다요.']
    ]],
    ['lawn_fire', '불타는 잔디', { at: 'roseWalk', who: ['sebastian', 'bard'], act: { sebastian: 'carry', bard: 'carry' }, from: 600, to: 1020, w: 'sunny', need: 'opened', cool: 10 }, [
      ['bard', '세바스찬, 장미 쪽 좀 맡아 줘. 이쪽은 내가 막을게.'],
      ['sebastian', '벌써 물을 뿌려 뒀습니다. 바람이 바뀌었군요.'],
      ['bard', '아까까지만 해도 연기가 저쪽으로 갔거든.'],
      ['sebastian', '물통을 드세요. 피니가 보기 전에 꺼야 합니다.'],
      ['bard', '벌써 봤어. 저기 잔디 들고 뛰어오잖아.'],
      ['sebastian', '……그럼 저는 삽을 가져오겠습니다.']
    ]],
    ['triple_report', '세 사람의 보고', { at: 'foyer', who: ['sebastian', 'bard', 'meyrin', 'tanaka'], act: { sebastian: 'read', bard: 'sit', meyrin: 'sit', tanaka: 'tea' }, from: 840, to: 1080, cool: 9 }, [
      ['bard', '세바스찬, 보고할 게 있어. 오븐 문이 떨어졌어.'],
      ['meyrin', '저도요! 계단 난간이…… 제 손에 있습니다요.'],
      ['sebastian', '타나카 씨는요.'],
      ['tanaka', '호호호. 저는 차를 마셨습니다.'],
      ['sebastian', '오늘 유일하게 잘된 일이군요. 순서대로 고치겠습니다. 난간, 오븐, 그리고 제 두통.']
    ]],
    ['soup_snake', '수프 냄비 속 뱀', { at: 'kitchen', who: ['sebastian', 'bard', 'snake'], act: { sebastian: 'cook', bard: 'cook', snake: 'pet' }, from: 1050, to: 1140, need: 'snake', cool: 10 }, [
      ['sebastian', '바르도, 수프 냄비 뚜껑이 들썩이는 이유를 설명해 주시겠습니까.'],
      ['bard', '끓어서 그렇지. ……아직 불 안 켰는데.'],
      ['snake', '……와일드가 거기 있어. 따뜻해 보였대, 라고 오스카가 말했어.'],
      ['sebastian', '와일드, 그 안은 곤란합니다.'],
      ['snake', '와일드가 미안하대, 라고 오스카가 말했어.'],
      ['sebastian', '수프는 새로 끓일까요. 냄비는 세 번 삶읍시다.']
    ]],
    ['wax_floor', '거울처럼 닦인 바닥', { at: 'gfoyer', who: ['sebastian', 'meyrin'], act: { sebastian: 'clean', meyrin: 'clean' }, from: 540, to: 900, cool: 9 }, [
      ['meyrin', '대현관 바닥을 반짝반짝하게 닦았습니다요! 왁스를 세 통 썼습니다요!'],
      ['sebastian', '한 통이면 충분합니다. 지금 이 바닥은 바닥이 아니라 빙판이군요.'],
      ['meyrin', '얼굴이 비칠 정도입니다요. 앗—'],
      ['sebastian', '……잡았습니다. 지금 손님이 오시면 현관에서 응접실까지 미끄러져 가실 겁니다.'],
      ['meyrin', '빨리 가실 수 있어서 좋지 않습니까요……?'],
      ['sebastian', '왁스는 제가 벗기겠습니다. 메이린은 오늘 걸레를 내려놓으세요.']
    ]],
    ['damage_bill', '이번 달 수리비', { at: 'study', who: ['sebastian', 'ciel'], act: { sebastian: 'read', ciel: 'read' }, from: 1020, to: 1140, cool: 14 }, [
      ['sebastian', '이번 달 저택 수리비 명세입니다.'],
      ['ciel', '……사탕 공장 한 달 이익이랑 비슷하잖아.'],
      ['sebastian', '주방이 사 할, 접시가 삼 할, 정원 울타리가 이 할, 나머지는 원인 불명입니다.'],
      ['ciel', '원인 불명은 뭔데.'],
      ['sebastian', '셋이 서로 상대 탓을 해서 원인을 특정하지 못했습니다.'],
      ['ciel', '……셋 다 급료에서 조금씩 빼.'],
      ['sebastian', '이미 셋 다 내년 급료까지 빠져 있습니다.']
    ]],
    ['midnight_repairs', '한밤의 수리', { at: 'service', who: ['sebastian', 'tanaka'], act: { sebastian: 'clean', tanaka: 'tea' }, from: 1230, to: 1290, cool: 8 }, [
      ['tanaka', '호호호. 이 시간에도 일하십니까.'],
      ['sebastian', '낮에 부서진 것을 밤에 고치지 않으면 내일 부서질 것을 둘 곳이 없습니다.'],
      ['tanaka', '호호호. 오늘은 무엇입니까.'],
      ['sebastian', '난간 하나, 오븐 문 하나, 찻잔 열둘, 그리고 정체를 알 수 없는 구멍 하나.'],
      ['tanaka', '호호호. 구멍은 정원사 쪽이지요. 아까 수레를 들고 지나가더군요.'],
      ['sebastian', '……그렇다면 내일 아침엔 수레도 고쳐야겠군요.']
    ]],
    // ───────── 시엘과 사용인 (추가) ─────────
    ['ciel_bard_menu', '도련님의 메뉴 주문', { at: 'kitchen', who: ['ciel', 'bard'], act: { ciel: 'sit', bard: 'cook' }, from: 840, to: 1000, cool: 8 }, [
      ['ciel', '바르도, 오늘 저녁은 차가운 요리로 해. 이 더위에 수프는 질색이야.'],
      ['bard', '차가운 요리? 그건 요리가 아니라 그냥 재료잖습니까.'],
      ['ciel', '네가 지난번에 내온 로스트비프 말이야. 얇게 썰어서 겨자를 곁들여.'],
      ['bard', '대신 디저트는 불 좀 써도 되지요? 살짝, 아주 살짝.'],
      ['ciel', '크레프라면 내 앞에서 불을 붙여. 그걸 보는 맛에 먹는 거니까.']
    ]],
    ['ciel_tanaka_chess', '서재의 체스 한 판', { at: 'study', who: ['ciel', 'tanaka'], act: { ciel: 'sit', tanaka: 'tea' }, from: 860, to: 920, cool: 9 }, [
      ['tanaka', '호호호. 도련님, 그 비숍은 함정입니다.'],
      ['ciel', '알고 뒀어. 다음 수에 네 퀸을 잡을 거야.'],
      ['tanaka', '호호호. 선대께서도 꼭 그렇게 말씀하셨지요.'],
    ]],
    ['ciel_snake_letters', '뱀이 물어 온 편지', { at: 'study', who: ['ciel', 'snake'], act: { ciel: 'read', snake: 'carry' }, from: 560, to: 700, need: 'snake', cool: 8 }, [
      ['snake', '편지 세 통. 하나는 여왕 폐하 문장이야, 라고 오스카가 말했어.'],
      ['ciel', '여왕 폐하 편지는 이리 줘. 나머지는?'],
      ['snake', '하나는 리지 아가씨, 하나는 소마. 소마 건 카레 냄새가 나, 라고 워즈워스가 말했어.'],
      ['ciel', '……리지 편지부터 읽지. 카레는 나중에.'],
      ['snake', '현명해, 라고 에밀리가 말했어.']
    ]],
    ['ciel_meyrin_glasses', '안경 너머의 서류', { at: 'study', who: ['ciel', 'meyrin'], act: { ciel: 'read', meyrin: 'clean' }, from: 600, to: 700, cool: 9 }, [
      ['meyrin', '도련님, 책상 먼지를 털겠습니다요! ……앗, 서류가 날아갔습니다요!'],
      ['ciel', '메이린. 창문부터 닫아.'],
      ['meyrin', '네넷! 닫았습니다요! ……서류는 정원으로 갔습니다요.'],
      ['ciel', '……피니한테 주워 오라고 해. 흙 묻은 채로라도 괜찮으니까.'],
      ['meyrin', '피니라면 서류보다 나무를 먼저 뽑아 올 것 같습니다요……!']
    ]],
    ['ciel_servants_report', '사용인들의 저녁 보고', { at: 'lounge2', who: ['ciel', 'sebastian', 'bard', 'meyrin'], act: { ciel: 'tea', sebastian: 'carry', bard: 'sit', meyrin: 'sit' }, from: 940, to: 1010, cool: 10 }, [
      ['sebastian', '도련님, 오늘 저택의 피해 보고입니다.'],
      ['bard', '주방은 무사합니다! 냄비 하나만 빼고.'],
      ['meyrin', '접시는 세 장만 깨졌습니다요! 어제보다 두 장 적습니다요!'],
      ['ciel', '……정원은?'],
      ['sebastian', '피니는 오늘 아무것도 뽑지 않았습니다. 기록적인 날이지요.'],
      ['ciel', '이건 오히려 불안한데…. 내일 배로 오는 거 아니야?']
    ]],

    // ───────── 시엘과 손님 (추가) ─────────
    ['ciel_lizzy_dance', '연주실의 왈츠', { at: 'anchor:lizzy', who: ['lizzy', 'ciel'], act: { lizzy: 'window', ciel: 'window' }, guests: ['lizzy'], cool: 7 }, [
      ['lizzy', '시엘! 한 곡만 같이 춰 줘. 사흘이나 있는데 한 번도 안 췄잖아!'],
      ['ciel', '좋아, 리지. 첫 곡은 네가 골라.'],
      ['lizzy', '약속이야! 발 밟아도 웃으면서 넘어가기!'],
      ['ciel', '밟는 건 보통 리지 쪽이잖아.'],
      ['lizzy', '그건 시엘이 너무 빨리 돌아서 그래!']
    ]],
    ['ciel_frances_posture', '고모님의 자세 검사', { at: 'anchor:frances', who: ['frances', 'ciel', 'sebastian'], act: { frances: 'sit', ciel: 'sit', sebastian: 'carry' }, guests: ['frances'], cool: 8 }, [
      ['frances', '시엘. 등이 굽었다. 서류만 들여다보니 그렇지.'],
      ['ciel', '고모님, 오늘은 일이 많았을 뿐입니다.'],
      ['frances', '핑계다. 집사, 저 아이 책상 높이를 다시 재도록.'],
      ['sebastian', '이미 재 두었습니다, 후작부인. 높이에는 문제가 없습니다.'],
      ['frances', '그럼 문제는 앉는 사람이로군. 내일 아침 검술 연습에 나와라, 시엘.'],
      ['ciel', '……알겠습니다, 고모님.']
    ]],
    ['ciel_agni_curry', '아그니의 카레 시식', { at: 'anchor:agni', who: ['agni', 'ciel'], act: { agni: 'cook', ciel: 'sit' }, guests: ['agni'], cool: 8 }, [
      ['agni', '팬텀하이브 백작님, 소마 님께서 오늘의 카레는 백작님이 먼저 맛보셔야 한다고 하셨습니다.'],
      ['ciel', '……독 시식이라도 시키는 건가.'],
      ['agni', '아닙니다. 맛있는 것은 가장 소중한 친구에게 먼저, 라는 것이 소마 님의 뜻입니다.'],
      ['ciel', '그럼 소마 몫도 이쪽으로 가져와. 같이 먹게.'],
      ['agni', '예, 백작님. 그럼 소마 님도 이쪽으로 모시겠습니다.']
    ]],
    ['ciel_phipps_report', '여왕의 집사의 전갈', { at: 'anchor:phipps', who: ['phipps', 'ciel'], act: { phipps: 'tea', ciel: 'tea' }, guests: ['phipps'], cool: 8 }, [
      ['phipps', '팬텀하이브 백작님, 폐하께서 정원 이야기를 즐겁게 들으셨습니다.'],
      ['ciel', '그런 이야기까지 보고한 건가.'],
      ['phipps', '흰 딸기가 맛있었다고 전하라 하셨습니다. 이상입니다.'],
      ['ciel', '……정원사한테 전해 두지. 아마 울 거야.'],
      ['phipps', '그냥 두시지요. 기뻐서 흘리는 눈물이니까요.']
    ]],
    ['ciel_grey_bored', '심심한 그레이', { at: 'anchor:grey', who: ['grey', 'ciel'], act: { grey: 'sit', ciel: 'read' }, guests: ['grey'], cool: 8 }, [
      ['grey', '백작~ 심심해. 이 저택은 왜 이렇게 조용해?'],
      ['ciel', '조용한 게 정상이야. 오늘은 주방이 쉬거든.'],
      ['grey', '그럼 정원사 군한테 놀러 갈까~? 누가 더 힘이 센지 궁금한데.'],
      ['ciel', '그레이, 내 정원은 좀 내버려 둬.'],
      ['grey', '쳇, 그럼 체스나 한 판 두자~. 꼬마라고 봐주진 않아.']
    ]],
    ['ciel_nina_shorts', '반바지 논쟁', { at: 'anchor:nina', who: ['nina', 'ciel'], act: { nina: 'carry', ciel: 'sit' }, guests: ['nina'], cool: 8 }, [
      ['nina', '백작님! 이번 신작은 무릎 위 5센티 반바지야. 지금 입어 봐!'],
      ['ciel', '……지난번 것도 아직 안 입었어.'],
      ['nina', '그러니까 새로 맞추는 거지! 유행은 기다려 주지 않아!'],
      ['ciel', '세바스찬, 니나 씨를 응접실로 모셔.'],
      ['nina', '도망가도 소용없어! 치수는 이미 다 알고 있으니까!']
    ]],

    // ───────── 손님과 사용인 (추가) ─────────
    ['soma_bard_fire', '불 맛 대결', { at: 'anchor:soma', who: ['soma', 'bard'], act: { soma: 'eat', bard: 'cook' }, guests: ['soma'], cool: 8 }, [
      ['soma', '바르도! 카레는 불이 생명이라던데 정말이야?'],
      ['bard', '아그니는 늘 향신료부터 보던데. 오늘은 뭘 배워 왔어?'],
      ['soma', '아그니 몰래 혼자 만들어 보고 싶어! 같이 해 줄래?'],
      ['bard', '좋지. 그럼 난 옆에서 맛만 볼게. 마지막에 제일 잘된 한 접시를 따로 남겨 둬.'],
      ['soma', '알았어! 아그니한테 내가 직접 갖다줄게!']
    ]],
    ['agni_meyrin_spice', '향신료 정리', { at: 'anchor:agni', who: ['agni', 'meyrin'], act: { agni: 'cook', meyrin: 'carry' }, guests: ['agni'], cool: 9 }, [
      ['meyrin', '아그니 씨! 이 노란 가루는 어디에 두면 됩니까요?'],
      ['agni', '그것은 강황입니다, 메이린 님. 왼쪽 두 번째 칸에 부탁드립니다.'],
      ['meyrin', '왼쪽…… 앗, 오른쪽에 쏟았습니다요! 앞치마가 노래졌습니다요!'],
      ['agni', '괜찮습니다. 강황은 행운의 색입니다. 오늘 하루가 밝을 겁니다.'],
      ['meyrin', '아그니 씨는 정말 다정하십니다요……. 세탁은 제가 할 겁니다요.']
    ]],
    ['lizzy_meyrin_ribbon', '리본 묶기 수업', { at: 'anchor:lizzy', who: ['lizzy', 'meyrin'], act: { lizzy: 'sit', meyrin: 'sit' }, guests: ['lizzy'], cool: 8 }, [
      ['lizzy', '메이린, 리본은 이렇게! 고리 두 개를 똑같은 크기로!'],
      ['meyrin', '고리 두 개…… 하나가 사라졌습니다요.'],
      ['lizzy', '어머, 매듭에 손가락이 들어갔잖아! 하하, 다시 해 보자!'],
      ['meyrin', '아가씨는 정말 참을성이 많으십니다요…….'],
      ['lizzy', '귀여운 건 참을 수 있어! 메이린도 귀엽고!']
    ]],
    ['frances_tanaka_old', '오래된 이야기', { at: 'anchor:frances', who: ['frances', 'tanaka'], act: { frances: 'sit', tanaka: 'tea' }, guests: ['frances'], cool: 10 }, [
      ['frances', '타나카. 이 정원, 오빠가 살아 있을 때와 꼭 닮았군.'],
      ['tanaka', '호호호. 정원사가 바뀌어도 땅은 기억하는 법입니다.'],
      ['frances', '그 정원사는 좀 덜렁거리지만.'],
      ['tanaka', '호호호. 선대께서도 그런 아이를 좋아하셨지요.'],
      ['frances', '……차가 식겠다. 한 잔 더 다오.']
    ]],
    ['phipps_tanaka_tea', '집사들의 다도', { at: 'anchor:phipps', who: ['phipps', 'tanaka'], act: { phipps: 'tea', tanaka: 'tea' }, guests: ['phipps'], cool: 9 }, [
      ['phipps', '타나카 공. 이 찻잎은 어디 것입니까.'],
      ['tanaka', '호호호. 정원사 소년이 온실 구석에서 기른 것입니다.'],
      ['phipps', '……소년이? 의외로군. 향이 곧다.'],
      ['tanaka', '호호호. 사람이 곧으면 차도 곧게 자라지요.'],
      ['phipps', '폐하께 한 봉지 가져가도 되겠습니까.']
    ]],
    ['grey_bard_spar', '주방의 칼싸움', { at: 'anchor:grey', who: ['grey', 'bard'], act: { grey: 'sit', bard: 'cook' }, guests: ['grey'], cool: 9 }, [
      ['grey', '요리사 군~ 그 식칼, 휘두르는 폼이 꽤 좋은데~?'],
      ['bard', '칼은 써는 데 쓰는 거야. 싸우는 데 쓰는 거 아니고.'],
      ['grey', '에이~ 한 번만 겨뤄 보자~. 국자랑 식칼로~.'],
      ['bard', '좋아, 대신 지는 쪽이 설거지.'],
      ['grey', '……설거지는 싫어~. 없던 걸로 하자~.']
    ]],
    ['lau_tanaka_tea', '차 상인과 노집사', { at: 'anchor:lau', who: ['lau', 'tanaka'], act: { lau: 'tea', tanaka: 'tea' }, guests: ['lau'], cool: 9 }, [
      ['lau', '타나카 씨, 이 차 맛있네~. 어디서 들여온 거야~?'],
      ['tanaka', '호호호. 곤륜 상회에서 들여온 것입니다. 라우 씨 가게 것이지요.'],
      ['lau', '오, 그래~? 우리 가게 차가 이렇게 맛있었나~.'],
      ['tanaka', '호호호. 우리는 물을 잘 끓이는 법을 알지요.'],
      ['lau', '그럼 비결 좀 가르쳐 줘~. 대신 다음 차는 싸게 줄게~.']
    ]],
    ['edward_sebastian_guard', '예비 처남의 감시', { at: 'anchor:edward', who: ['edward', 'sebastian'], act: { edward: 'sit', sebastian: 'carry' }, guests: ['edward'], cool: 9 }, [
      ['edward', '집사, 리지…… 아니, 엘리자베스가 시엘 방에 들어가게 두진 않았겠지?'],
      ['sebastian', '네. 두 분은 응접실에 계십니다.'],
      ['edward', '둘이서? 언제부터?!'],
      ['sebastian', '삼십 분 전부터요. 피니도 방금 꽃을 놓고 나왔습니다.'],
      ['edward', '정원사는 들어가도 되는데 난 왜 여기서 기다려야 하는 거야?']
    ]],
    ['nina_bard_apron', '불탄 앞치마', { at: 'anchor:nina', who: ['nina', 'bard'], act: { nina: 'carry', bard: 'sit' }, guests: ['nina'], cool: 9 }, [
      ['nina', '요리사! 그 앞치마 구멍, 또 늘었잖아!'],
      ['bard', '불이 좀 셌어. 요리는 화력이니까.'],
      ['nina', '앞치마는 방화복이 아니야! 이리 줘, 이번엔 천을 두 겹으로 댈 거야.'],
      ['bard', '……고마워. 남자 옷은 안 한다며.'],
      ['nina', '앞치마는 옷이 아니야. 그러니까 괜찮아!']
    ]]
,
    // ───────── 추가 2: 사용인끼리 ─────────
    ['bard_meyrin_bread', '빵 굽기 대작전', { at: 'kitchen', who: ['bard', 'meyrin'], act: { bard: 'cook', meyrin: 'carry' }, from: 450, to: 600, cool: 8 }, [
      ['meyrin', '바르도 씨! 오븐에서 연기가 납니다요!'],
      ['bard', '그건 빵이 익는 냄새야. 향긋하지?'],
      ['meyrin', '향긋한 연기는 처음 봅니다요……. 까만색입니다요.'],
      ['bard', '겉은 바삭, 속은 촉촉. 프로의 기술이야.'],
      ['meyrin', '속까지 바삭합니다요……!']
    ]],
    ['tanaka_snake_tea', '노집사와 뱀', { at: 'tanakaRoom', who: ['tanaka', 'snake'], act: { tanaka: 'tea', snake: 'sit' }, from: 1150, to: 1230, need: 'snake', cool: 9 }, [
      ['tanaka', '호호호. 스네이크 군, 차 한 잔 드시겠습니까.'],
      ['snake', '……뜨거운 건 뱀들이 싫어해, 라고 에밀리가 말했어.'],
      ['tanaka', '호호호. 그럼 식혀서 드리지요. 기다리는 것도 차의 맛입니다.'],
      ['snake', '……기다리는 거, 나쁘지 않아, 라고 워즈워스가 말했어.'],
      ['tanaka', '호호호. 뱀들과는 말이 잘 통할 것 같군요.']
    ]],
    ['meyrin_snake_laundry', '빨랫줄의 뱀', { at: 'wash', who: ['meyrin', 'snake'], act: { meyrin: 'clean', snake: 'carry' }, from: 900, to: 1000, need: 'snake', cool: 8 }, [
      ['meyrin', '스네이크 씨! 빨랫줄에 뱀이 걸려 있습니다요!'],
      ['snake', '……빨래랑 같이 햇볕을 쬐는 중이야, 라고 오스카가 말했어.'],
      ['meyrin', '뱀도 빨래랑 같이 마릅니까요……?'],
      ['snake', '셔츠보다 우리가 더 빨리 말라, 라고 키츠가 말했어.'],
      ['meyrin', '이상하게 지는 기분입니다요…….']
    ]],
    ['bard_tanaka_garden', '정원의 담배 한 대', { at: 'roseWalk', who: ['bard', 'tanaka'], act: { bard: 'window', tanaka: 'tea' }, from: 1200, to: 1260, w: 'sunny', cool: 9 }, [
      ['bard', '타나카 씨, 밤바람이 좋지? 이런 날은 별이 잘 보여.'],
      ['tanaka', '호호호. 별을 보는 젊은이는 오래 삽니다.'],
      ['bard', '진짜? 그럼 매일 볼래. 주방 불 앞보다 훨씬 낫거든.'],
      ['tanaka', '호호호. 다만 밤이슬은 조심하시길. 감기는 별보다 가까이 있지요.'],
      ['bard', '……그건 진짜 그래. 들어가자.']
    ]],
    ['sebastian_snake_shoes', '구두 닦는 법', { at: 'boot', who: ['sebastian', 'snake'], act: { sebastian: 'clean', snake: 'clean' }, from: 390, to: 470, need: 'snake', cool: 9 }, [
      ['sebastian', '스네이크, 구두는 원을 그리듯 닦으세요. 힘은 손목에서.'],
      ['snake', '……뱀이 똬리를 틀듯이 원을 그려, 라고 와일드가 말했어.'],
      ['sebastian', '……그 비유가 정확하군요. 그대로 하세요.'],
      ['snake', '얼굴이 비칠 만큼 반짝거려, 라고 에밀리가 말했어.'],
      ['sebastian', '합격입니다. 내일부터 도련님 구두도 맡기겠습니다.']
    ]],
    ['meyrin_tanaka_glasses', '안경 닦기', { at: 'gfoyer', who: ['meyrin', 'tanaka'], act: { meyrin: 'clean', tanaka: 'tea' }, from: 600, to: 700, cool: 9 }, [
      ['tanaka', '호호호. 메이린 양, 안경에 김이 서렸군요.'],
      ['meyrin', '앗, 그래서 앞이 안 보였던 거였습니다요! 아까 기둥에 인사했습니다요!'],
      ['tanaka', '호호호. 기둥도 기뻐했을 겁니다. 이 손수건으로 닦으시지요.'],
      ['meyrin', '감사합니다요! ……이제 타나카 씨가 두 분으로 보입니다요.'],
      ['tanaka', '호호호. 그건 안경 탓이 아닐지도 모르겠군요.']
    ]],
    ['bard_sebastian_knife', '부엌칼 정리', { at: 'kitchen', who: ['bard', 'sebastian'], act: { bard: 'cook', sebastian: 'clean' }, from: 1140, to: 1200, cool: 8 }, [
      ['sebastian', '바르도, 부엌칼이 한 자루 모자랍니다.'],
      ['bard', '아, 그거? 정원에 두고 왔어. 피니가 가지치기한다고 빌려 갔거든.'],
      ['sebastian', '……정원사에게 칼을 빌려주면 어떻게 되는지 아십니까.'],
      ['bard', '나무가 짧아지지. 그게 가지치기잖아.'],
      ['sebastian', '저택이 짧아질까 걱정입니다. 지금 당장 찾아오세요.']
    ]],
    ['snake_bard_cook', '뱀들의 간식 요리', { at: 'kitchen', who: ['snake', 'bard'], act: { snake: 'sit', bard: 'cook' }, from: 900, to: 1000, need: 'snake', cool: 9 }, [
      ['snake', '……바르도, 뱀들 간식도 만들어 줄 수 있어? 라고, 단이 물었어.'],
      ['bard', '뱀 간식? 생쥐 구이 같은 거? 화력이면 자신 있어.'],
      ['snake', '굽지 마. 날것이 좋아, 라고 오스카가 말했어.'],
      ['bard', '요리사한테 굽지 말라니, 그건 좀 슬픈데.'],
      ['snake', '그 대신 고맙다고 할게, 라고 에밀리가 말했어.']
    ]],

    // ───────── 추가 2: 시엘과 ─────────
    ['ciel_bard_garden', '도련님의 산책 동행', { at: 'roseWalk', who: ['ciel', 'bard'], act: { ciel: 'window', bard: 'carry' }, from: 780, to: 840, w: 'sunny', cool: 9 }, [
      ['bard', '도련님, 양산 들어 드릴까요? 볕이 셉니다.'],
      ['ciel', '됐어. 지난번처럼 양산에 구멍을 낼 셈이야?'],
      ['bard', '양산은 안 태우죠. ……아마도?'],
      ['ciel', '그 \'아마도\'가 문제야.'],
      ['bard', '알았습니다, 알았습니다. 그럼 그늘 쪽으로만 걸으시죠.']
    ]],
    ['ciel_tanaka_memory', '선대의 이야기', { at: 'library', who: ['ciel', 'tanaka'], act: { ciel: 'read', tanaka: 'tea' }, from: 1150, to: 1250, cool: 10 }, [
      ['tanaka', '호호호. 도련님, 그 책은 선대께서 즐겨 읽으시던 것입니다.'],
      ['ciel', '알아. 여백에 글씨가 있더라고.'],
    ]],
    ['ciel_meyrin_tea', '쏟아진 홍차', { at: 'lounge2', who: ['ciel', 'meyrin'], act: { ciel: 'tea', meyrin: 'carry' }, from: 930, to: 1010, cool: 9 }, [
      ['meyrin', '도련님, 홍차를 가져왔습니다요! 이번엔 한 방울도 안 쏟았습니다요!'],
      ['ciel', '……찻잔이 비어 있는데.'],
      ['meyrin', '앗! 쟁반에 다 쏟았습니다요! 그래서 찻잔에는 안 쏟았습니다요!'],
      ['ciel', '그건 쏟은 거라고 말하는 거야, 메이린.'],
      ['meyrin', '네넷! 다시 가져오겠습니다요!']
    ]],
    ['ciel_snake_poem', '뱀들의 시', { at: 'library', who: ['ciel', 'snake'], act: { ciel: 'read', snake: 'sit' }, from: 1160, to: 1260, need: 'snake', cool: 10 }, [
      ['snake', '……스마일, 여기서 시를 읽어도 돼? 라고, 키츠가 말했어.'],
      ['ciel', '조용히만 읽으면.'],
      ['snake', '조용히 읽을게. 한 줄만 소리 내도 돼? 라고, 워즈워스가 말했어.'],
      ['ciel', '……한 편만이야.'],
      ['snake', '고마워. 스마일의 목소리로도 듣고 싶어, 라고 에밀리가 말했어.']
    ]],

    // ───────── 추가 2: 손님과 ─────────
    ['soma_meyrin_kite', '연 날리기', { at: 'anchor:soma', who: ['soma', 'meyrin'], act: { soma: 'window', meyrin: 'carry' }, guests: ['soma'], cool: 8 }, [
      ['soma', '메이린! 연 날리자! 바람이 딱 좋아!'],
      ['meyrin', '제가 연을 들면 연보다 제가 먼저 날아갈 것 같습니다요!'],
      ['soma', '그럼 내가 줄을 잡을게! 메이린은 달려!'],
      ['meyrin', '달리면 넘어집니다요……! 앗, 연이 나무에 걸렸습니다요!'],
      ['soma', '괜찮아! 피니한테 나무째 뽑아 달라고 하면 돼!']
    ]],
    ['agni_sebastian_cook', '두 집사의 주방', { at: 'anchor:agni', who: ['agni', 'sebastian'], act: { agni: 'cook', sebastian: 'cook' }, guests: ['agni'], cool: 9 }, [
      ['agni', '세바스찬 님, 오늘 저녁은 제가 거들어도 되겠습니까?'],
      ['sebastian', '손님께 일을 시킬 수는 없습니다만…… 그 향신료 배합은 궁금하군요.'],
      ['agni', '소마 님을 위해 열일곱 가지를 섞었습니다. 비율은 비밀입니다.'],
      ['sebastian', '열일곱이라. 저라면 열여덟 가지로 하겠습니다.'],
      ['agni', '……역시 대단하십니다. 오늘은 열아홉 가지로 해 보겠습니다.']
    ]],
    ['lizzy_bard_cake', '귀여운 케이크', { at: 'anchor:lizzy', who: ['lizzy', 'bard'], act: { lizzy: 'eat', bard: 'cook' }, guests: ['lizzy'], cool: 8 }, [
      ['lizzy', '바르도! 오늘 케이크는 리본 모양으로 해 줘!'],
      ['bard', '리본? 케이크를? ……좋아, 해 보지 뭐.'],
      ['lizzy', '분홍색 크림으로! 딸기도 잔뜩!'],
      ['bard', '크림은 세바스찬이 해야 예쁘게 나와. 난 굽는 담당이야.'],
      ['lizzy', '그럼 둘이 같이 해! 그게 제일 귀엽잖아!']
    ]],
    ['frances_bard_kitchen', '후작부인의 주방 검사', { at: 'anchor:frances', who: ['frances', 'bard'], act: { frances: 'sit', bard: 'cook' }, guests: ['frances'], cool: 9 }, [
      ['frances', '요리사. 냄비가 기울어져 있다. 바로 세워라.'],
      ['bard', '이건 일부러 기울인 거야. 불이 고르게 닿게.'],
      ['frances', '……그런 요령이 있었나. 핑계라면 용서하지 않는다.'],
      ['bard', '진짜야. 군대에서 배운 거거든.'],
      ['frances', '좋다. 군대식이라면 믿겠다. 냄비는 그대로 둬라.']
    ]],
    ['phipps_meyrin_mend', '핍스의 바느질', { at: 'anchor:phipps', who: ['phipps', 'meyrin'], act: { phipps: 'sit', meyrin: 'sit' }, guests: ['phipps'], cool: 9 }, [
      ['meyrin', '핍스 님, 앞치마 끈이 또 끊어졌습니다요…….'],
      ['phipps', '이리 다오. 실은 두 겹으로, 매듭은 안쪽으로.'],
      ['meyrin', '핍스 님은 바느질도 하십니까요?'],
      ['phipps', '폐하의 집사는 무엇이든 한다. ……다 됐다.'],
      ['meyrin', '와아, 끊어진 자국이 하나도 안 보입니다요!']
    ]],
    ['grey_snake_sword', '뱀과 검사', { at: 'anchor:grey', who: ['grey', 'snake'], act: { grey: 'sit', snake: 'sit' }, guests: ['grey'], need: 'snake', cool: 9 }, [
      ['grey', '오~ 뱀 많네~. 이거 물어~?'],
      ['snake', '……나쁜 사람만 물어, 라고 와일드가 말했어.'],
      ['grey', '그럼 난 안전하네~. 착하니까~.'],
      ['snake', '……칼이 너무 많아서 아직 모르겠어, 라고 에밀리가 말했어.'],
      ['grey', '에이~ 칼은 하나뿐이야~. 지금은~.']
    ]],
    ['lau_meyrin_tea', '라우의 찻잔', { at: 'anchor:lau', who: ['lau', 'meyrin'], act: { lau: 'tea', meyrin: 'carry' }, guests: ['lau'], cool: 9 }, [
      ['lau', '메이린, 차 한 잔만 더 부탁해~.'],
      ['meyrin', '네넷! 이번엔 조심하겠습니다요……! 앗!'],
      ['lau', '오, 찻잔이 공중에서 한 바퀴 돌았는데 안 깨졌네~. 재주가 좋아~.'],
      ['meyrin', '저도 처음 봤습니다요……!'],
      ['lau', '이거 곤륜 상회에서 공연해도 되겠어~. 진지하게~.']
    ]],
    ['nina_lizzy_dress', '드레스 회의', { at: 'anchor:nina', who: ['nina', 'lizzy'], act: { nina: 'carry', lizzy: 'sit' }, guests: ['nina', 'lizzy'], cool: 9 }, [
      ['lizzy', '니나! 이번 무도회 드레스는 리본을 열두 개 달고 싶어!'],
      ['nina', '열두 개?! 좋아, 그런데 서른 개는 어때?'],
      ['lizzy', '서른 개! 그럼 시엘 옷에도 맞춰서 리본 달자!'],
      ['nina', '백작님 반바지에 리본 서른 개! 영감이 폭발한다!'],
      ['lizzy', '시엘한테는 비밀로 하자! 깜짝 선물이야!']
    ]],
    ['edward_bard_sword', '검과 식칼', { at: 'anchor:edward', who: ['edward', 'bard'], act: { edward: 'sit', bard: 'carry' }, guests: ['edward'], cool: 9 }, [
      ['edward', '요리사, 그 식칼 다루는 솜씨를 보니 검도 쓸 줄 아는 것 같은데.'],
      ['bard', '검은 별로. 난 총이 더 편해.'],
      ['edward', '그래도 그건 기사도에 어긋나지 않아?'],
      ['bard', '전장에선 기사도보다 살아 돌아오는 게 중요하거든.'],
      ['edward', '……하긴, 네 입장에선 그렇겠군.']
    ]],
    ['soma_tanaka_tea', '왕자의 차 수업', { at: 'anchor:soma', who: ['soma', 'tanaka'], act: { soma: 'tea', tanaka: 'tea' }, guests: ['soma'], cool: 9 }, [
      ['soma', '타나카! 차는 왜 이렇게 천천히 마셔? 한 번에 마시면 안 돼?'],
      ['tanaka', '호호호. 천천히 마시면 한 잔이 두 잔만큼 즐겁습니다.'],
      ['soma', '오! 그럼 열 번에 나눠 마시면 열 잔이야?'],
      ['tanaka', '호호호. 왕자님은 계산이 빠르시군요.'],
      ['soma', '좋아! 오늘은 백 번에 나눠 마실 거야!']
    ]]
  ];

  // ───────── 4-3 정기 모임(연속 에피소드) ─────────
  // [id, 이름, 조건, 에피소드들] · 에피소드: { title, lines, join? }
  const GATHER = [
    ['servants_dinner', '사용인들의 저녁 식사', { at: 'kitchen', who: ['sebastian', 'bard', 'meyrin', 'tanaka'], act: { sebastian: 'eat', bard: 'eat', meyrin: 'eat', tanaka: 'eat' }, time: 1140, dow: [3, 6], need: 'opened' }, [
      { title: '비밀 레시피 대회 · 1화', lines: [
        ['bard', '[기쁨] 자, 다음번엔 각자 요리 한 가지씩 해 오자고. 누가 제일 잘하나 보게.'],
        ['meyrin', '대회입니까요? 상품도 있습니까요?'],
        ['bard', '우승자는 일주일 동안 설거지 면제.'],
        ['sebastian', '잠시만요. 설거지는 평소에도 제가 합니다만?'],
        ['tanaka', '호호호. 그럼 세바스찬 군도 꼭 참가하셔야겠군요.']] },
      { title: '비밀 레시피 대회 · 2화', lines: [
        ['meyrin', '바르도 씨, 대회에 무엇을 내실 겁니까요?'],
        ['bard', '그걸 지금 말하면 어떡해. 메이린, 감자 깎는 것 좀 도와줄래?'],
        ['tanaka', '호호호. 감자 요리로군요.'],
        ['meyrin', '저는 샌드위치입니다요! 속에 뭘 넣을지는 비밀입니다요!'],
        ['sebastian', '메이린, 달걀은 몇 개나 삶아 두면 됩니까?']] },
      { title: '비밀 레시피 대회 · 3화', lines: [
        ['bard', '심사위원은 누가 해? 세바스찬은 너무 엄격하고.'],
        ['tanaka', '호호호. 도련님께 부탁드리는 건 어떻습니까.'],
        ['sebastian', '도련님께선 단것만 골라 드실 텐데요.'],
        ['meyrin', '그럼 저희 요리를 골고루 맛볼 사람이 필요합니다요!'],
        ['sebastian', '피니에게 부탁해 보죠.']], join: { lines: [['bard', '피니, 들었지? 네가 심사위원이야. 기준을 정해 줘.']], choices: [
          ['"정원 채소를 넣은 요리에 가산점"', { bard: 1, sebastian: 1 }, [['sebastian', '오늘은 정원에서부터 승부가 나겠군요.']]],
          ['"다 맛있으면 다 우승"', { meyrin: 1, bard: 1 }, [['bard', '그럼 설거지는 누가 해?'], ['sebastian', '……언제나처럼 제가 하겠죠.']]]] } },
      { title: '비밀 레시피 대회 · 결승', lines: [
        ['bard', '자, 내 건 감자 파이야. 한 사람에 한 조각씩이니까 차례대로…….'],
        ['meyrin', '[당황] 피니! 제 샌드위치도 한 사람에 하나씩입니다요!'],
        ['tanaka', '호호호. 피니 군, 차도 한 잔 하시지요.'],
        ['meyrin', '……저, 피니. 어느 쪽이 더 맛있었습니까요?'],
        ['sebastian', '천천히 대답하셔도 됩니다. 일단 삼키시죠.']] },
      { title: '대회가 끝난 뒤', lines: [
        ['bard', '그래서 누가 이긴 거야? 피니가 뭐래?'],
        ['meyrin', '한 번씩 더 먹어 봐야 알겠답니다요!'],
        ['tanaka', '호호호. 아까 두 접시째에도 그러시더군요.'],
        ['sebastian', '제가 보기에는 이미 승부가 난 것 같습니다만.'],
        ['bard', '그래? 누가 이겼는데?'],
        ['sebastian', '피니요.']] }
    ]],
    ['afternoon_tea', '오후 티타임', { at: 'lounge2', who: ['ciel', 'sebastian'], act: { ciel: 'tea', sebastian: 'tea' }, time: 930, dow: [1, 4] }, [
      { title: '새 홍차 · 1화', lines: [
        ['sebastian', '오늘의 홍차는 실론입니다. 정원 민트를 곁들였습니다.'],
        ['ciel', '민트? 피니가 기른 거야?'],
        ['sebastian', '네. 아침에 피니가 따 온 겁니다.'],
        ['ciel', '이 향이면 팬텀 사 신제품에 써도 되겠어. 견본을 올려 봐.'],
        ['sebastian', '박하 사탕 말씀이십니까? 바로 준비하겠습니다.']] },
      { title: '새 홍차 · 2화', lines: [
        ['ciel', '박하 사탕 시제품은?'],
        ['sebastian', '공장에서 세 가지 배합을 보내왔습니다. 하나는 너무 맵고, 하나는 너무 달고.'],
        ['ciel', '나머지 하나는?'],
        ['sebastian', '바르도가 따로 표시해 두었습니다. 향이 가장 오래 남더군요.'],
        ['ciel', '그걸로 정하지. 세 번째 배합으로 한 상자 더 보내라고 해.']] },
      { title: '새 홍차 · 3화', lines: [
        ['sebastian', '박하 사탕이 내일부터 런던 가게에 깔립니다. 포장지는 메이린이 그린 민트 그림입니다.'],
        ['ciel', '……이거 시금치잖아.'],
        ['sebastian', '처음엔 브로콜리였습니다. 세 번 고쳐서 시금치까지 왔습니다.'],
        ['ciel', '그럼 박하가 될 때까지 다시 그리라고 해.'],
        ['sebastian', '인쇄는 내일입니다. 시금치 맛 사탕으로 팔죠.']] },
      { title: '조용하지 않은 오후', lines: [
        ['ciel', '오늘은 아무 말도 하지 마. 차만 줘.'],
        ['sebastian', '네, 도련님. (달그락)'],
        ['ciel', '방금 무슨 소리지?'],
        ['sebastian', '바르도가 스콘을 한 접시 더 두고 갔습니다.'],
        ['ciel', '내가 더 달라고 할 줄 알았나?'],
        ['sebastian', '어제도 이쯤에서 접시가 비었으니까요.']] }
    ]],
    ['tasting', '주방 시식회', { at: 'kitchen', who: ['bard', 'meyrin', 'tanaka', 'sebastian'], act: { bard: 'cook', meyrin: 'eat', tanaka: 'eat', sebastian: 'read' }, time: 840, dow: [5], need: 'opened' }, [
      { title: '시식회 · 감자 세 가지', lines: [
        ['bard', '오늘 시식은 감자 세 가지야. 삶은 것, 구운 것, 그리고 터진 것.'],
        ['meyrin', '셋 다 까맣습니다요……. 어느 게 어느 겁니까요?'],
        ['bard', '제일 까만 게 삶은 거야.'],
        ['tanaka', '호호호. 삶았는데 왜 까맣습니까.'],
        ['bard', '물이 다 졸아서 그 뒤로 구워졌거든.'],
        ['sebastian', '……오늘 시식은 제가 새로 삶은 감자로 대신하겠습니다.']] },
      { title: '시식회 · 수프의 날', lines: [
        ['bard', '오늘은 수프. 정원 당근으로 끓였어.'],
        ['tanaka', '호호호. ……(조용히 찻잔으로 바꿔 든다)'],
        ['meyrin', '숟가락이 수프에 서 있습니다요. 넘어지지 않습니다요.'],
        ['sebastian', '바르도, 이 정도 농도면 내일 아침까지 두기는 어렵겠군요.'],
        ['bard', '그럼 오늘 다 먹이지, 뭐. 늦게 들어올 녀석들 몫까지 끓였거든.'],
        ['sebastian', '[기쁨] 그럼 늦는 분들 몫은 제가 따로 덜어 두지요.']] },
      { title: '시식회 · 손님용 디저트', lines: [
        ['sebastian', '다음 주에 오실 손님들께 어떤 디저트를 낼까요, 바르도?'],
        ['bard', '오렌지가 좋더라고. 얇게 구워서 소스를 끼얹어 내면 어때?'],
        ['tanaka', '호호호. 크레프 쉬제트 말이군요. 그건 정말 불을 붙이지요.'],
        ['bard', '[기쁨] 맞아, 그거! 메이린, 접시 다섯 장만 꺼내 줘.'],
        ['meyrin', '[놀람] 다섯 장입니까요? 손님은 네 분이신데요?'],
        ['sebastian', '한 접시는 늘 그렇듯 저희가 맛을 볼 몫입니다.']] }
    ]],
    ['garden_meeting', '정원 관리 회의', { at: 'office', who: ['sebastian', 'tanaka'], act: { sebastian: 'read', tanaka: 'tea' }, time: 510, dow: [1], need: 'opened' }, [
      { title: '정원 회의 · 물 주기 순서', lines: [
        ['sebastian', '이번 주 정원 회의입니다. 안건은 물 주기 순서.'],
        ['tanaka', '호호호. 예전 정원사는 장미부터 주었지요.'],
        ['sebastian', '피니는 가까운 것부터 줍니다. 그리고 한 번에 한 양동이가 아니라 한 우물을 줍니다.'],
        ['tanaka', '호호호. 그래서 장미가 늘 떠내려가는군요.']], join: { lines: [['sebastian', '마침 피니가 왔군요. 물 주는 순서, 의견 있습니까?']], choices: [
          ['"장미를 먼저 주겠습니다"', { sebastian: 2 }, [['sebastian', '좋습니다. 양은 지금의 십분의 일로 부탁합니다.']]],
          ['"밭부터 주는 게 편해요"', { tanaka: 1 }, [['tanaka', '호호호. 일하는 사람이 편해야 오래 가지요.'], ['sebastian', '……그럼 장미는 오늘도 떠내려가겠군요.']]]] } },
      { title: '정원 회의 · 울타리 예산', lines: [
        ['sebastian', '울타리 수리 예산입니다. 올해만 일곱 번 고쳤습니다.'],
        ['tanaka', '호호호. 피니 군이 기대는 쪽만 부서지더군요.'],
        ['sebastian', '그래서 그쪽만 철로 바꾸려 합니다.'],
        ['tanaka', '호호호. 철이 휘면 그다음은 돌이겠군요.'],
        ['sebastian', '돌은 지난달에 이미 분수대 받침으로 들고 가셨습니다.']] },
      { title: '정원 회의 · 다음 계절 계획', lines: [
        ['sebastian', '다음 계절 작물 목록을 피니에게 받아 왔습니다.'],
        ['tanaka', '호호호. 글씨가 크군요. 읽기 좋습니다.'],
        ['sebastian', '피니는 “수박 많이”, 바르도는 그 옆에 “더 많이”라고 적었군요.'],
        ['tanaka', '호호호. 둘 다 진심이군요.']] },
      { title: '정원 회의 · 이번 주 피해 목록', lines: [
        ['sebastian', '이번 주 피해 목록입니다. 울타리 둘, 화분 일곱, 분수대 받침 하나.'],
        ['tanaka', '호호호. 화분은 지난주보다 줄었군요.'],
        ['sebastian', '화분이 남아 있지 않아서 줄어든 겁니다.'],
        ['tanaka', '호호호. 그렇다면 다음 주는 더 줄겠군요.'],
        ['sebastian', '……회의록에는 "개선 중"이라고 적겠습니다.']] }
    ]],
    ['weekend_guests', '주말 방문객 모임', { at: 'anchor:grey', who: ['grey', 'phipps', 'ciel'], act: { grey: 'eat', phipps: 'sit', ciel: 'tea' }, time: 870, guests: ['grey', 'phipps'] }, [
      { title: '주말 손님 · 여왕의 전언', lines: [
        ['phipps', '백작님, 폐하께서 정원 사진을 보고 싶어 하십니다.'],
        ['ciel', '사진? 왜 하필 정원이지?'],
        ['grey', '궁에서 네 장미가 소문이 났거든~.'],
        ['ciel', '그럼 내일 아침으로 하지. 장미가 가장 보기 좋을 때야.']] },
      { title: '주말 손님 · 사진 찍는 날', lines: [
        ['grey', '사진사는 불렀어? 내가 장미 앞에 서 줄게~.'],
        ['phipps', '그레이, 주인공은 장미다.'],
        ['ciel', '그레이, 옆으로 좀 비켜. 피니, 넌 장미 옆에 그대로 서 있어.'],
        ['grey', '정원사 군~ 수레는 내려놓고 찍어도 되잖아?'],
        ['ciel', '잠깐, 그걸 왜 머리 위로…….']] },
      { title: '주말 손님 · 폐하의 답장', lines: [
        ['phipps', '백작님, 폐하께서 장미가 아주 탐스럽다고 하셨습니다.'],
        ['grey', '그런데 저 수레를 머리에 이고 있는 애는 누구냐고도 물으시더라~.'],
        ['ciel', '내 정원사지. 저 녀석, 두 손을 다 흔들겠다고 수레를 머리에 인 거야?'],
        ['phipps', '예. 폐하께서도 사진에 손을 흔들어 주셨습니다.']] }
    ]],
    ['billiards', '당구실 모임', { at: 'salon', who: ['bard', 'tanaka', 'meyrin'], act: { bard: 'sit', tanaka: 'sit', meyrin: 'sit' }, time: 1230, dow: [2, 5] }, [
      { title: '당구실 · 첫 큐', lines: [
        ['bard', '도련님 오락실이 비어 있잖아. 한 판만 치자.'],
        ['tanaka', '호호호. 공은 조심히. 작년에 창문으로 나간 공이 하나 있지요.'],
        ['bard', '세게 치면 다 들어가. (쾅)'],
        ['meyrin', '[당황] 공이 창문으로 나갔습니다요! 두 개째입니다요!']] },
      { title: '당구실 · 메이린의 비밀', lines: [
        ['meyrin', '안경을 벗으니까…… 이상하게 공이 잘 보입니다요.'],
        ['bard', '어? 방금 세 개가 한 번에 들어갔어.'],
        ['tanaka', '호호호. 메이린 양은 멀리 있는 걸 잘 보는 눈이었지요.'],
        ['meyrin', '[당황] 쉬, 쉿! 아무것도 아닙니다요! (다시 안경을 쓰고 일어나다 당구대를 엎는다)']] },
      { title: '당구실 · 설욕전', lines: [
        ['bard', '오늘은 설욕전이야. 공에 화약을 조금 넣었어.'],
        ['tanaka', '호호호. 그 당구대는 선대 백작님 때부터 있던 겁니다.'],
        ['bard', '조금이라니까. (펑)'],
        ['meyrin', '당구대가 두 개가 되었습니다요……!'],
        ['tanaka', '호호호. 이제 두 판을 동시에 칠 수 있군요.']] }
    ]],
    ['rainy_gathering', '비 오는 날의 실내 모임', { at: 'staffHall', who: ['meyrin', 'bard', 'tanaka', 'snake'], act: { meyrin: 'sit', bard: 'sit', tanaka: 'tea', snake: 'pet' }, time: 840, w: 'rain', need: 'snake' }, [
      { title: '빗소리 모임 · 무서운 이야기', lines: [
        ['bard', '비 오는 날엔 무서운 이야기지. 3층 복도에 밤마다 발소리가…….'],
        ['meyrin', '그, 그건 세바스찬 씨입니다요! 밤마다 순찰하십니다요!'],
        ['snake', '……에밀리도 밤에 복도를 다녀, 라고 오스카가 말했어.'],
        ['meyrin', '[놀람] 발목에 뭔가 차가운 게 감겼습니다요! 꺄아아!'],
        ['tanaka', '호호호. 그건 제 지팡이입니다.']] },
      { title: '빗소리 모임 · 뜨개질', lines: [
        ['meyrin', '비 오는 날엔 뜨개질입니다요. 목도리를 뜨겠습니다요.'],
        ['snake', '……와일드한테 맞는 목도리도 떠 줄 수 있어, 라고 오스카가 물었어.'],
        ['meyrin', '와일드 씨는 목이 어디까지입니까요……?'],
        ['bard', '처음부터 끝까지 목이잖아.'],
        ['meyrin', '다 떴습니다요! ……어라, 제 손이 같이 떠졌습니다요.']] },
      { title: '빗소리 모임 · 창문 낙서', lines: [
        ['bard', '김 서린 창문에 그림 그리기. 내가 먼저. ……대포.'],
        ['meyrin', '저는 꽃입니다요. 피니 화단의 꽃입니다요.'],
        ['snake', '……창문 여섯 장에 걸쳐서 괴테를 그렸어, 라고 단이 말했어.'],
        ['tanaka', '호호호. 세바스찬 군이 오시기 전에 지워야겠군요. 창문은 그분 담당이니.'],
        ['bard', '닦을 땐 불로 말리면 금방이야.'],
        ['meyrin', '그러다 지난번 유리가 녹았습니다요!']] },
      { title: '빗소리 모임 · 진흙 발자국', lines: [
        ['meyrin', '비가 그쳤습니다요! 마당에 나가 보겠습니다요!'],
        ['bard', '나도! 웅덩이가 몇 개나 생겼나 세 봐야지.'],
        ['snake', '……둘 다 장화 안 신었어, 라고 괴테가 말했어.'],
        ['tanaka', '호호호. 복도는 세바스찬 군이 아침에 닦아 두셨지요.'],
        ['snake', '……방금 다시 갈색이 됐어, 라고 괴테가 말했어.']] }
    ]],
    ['sunning', '연못가 볕 쬐기 모임', { at: 'pond', who: ['snake', 'tanaka', 'meyrin'], act: { snake: 'pet', tanaka: 'tea', meyrin: 'sit' }, time: 900, dow: [2, 6], w: 'sunny', need: 'snake' }, [
      { title: '볕 쬐기 모임 · 자리 정하기', lines: [
        ['snake', '……여기 돌이 제일 따뜻해. 다들 여기 앉아, 라고 브론테가 말했어.'],
        ['tanaka', '호호호. 그럼 이 늙은이는 브론테 옆자리를 얻겠습니다.'],
        ['meyrin', '저, 저도 앉아도 됩니까요? 뱀을 깔고 앉으면 안 되니까 조심하겠습니다요!'],
        ['snake', '……메이린 쪽은 비워 둘게, 라고 오스카가 말했어.'],
        ['meyrin', '감사합니다요! ……어, 그런데 왜 비워 두십니까요?']] },
      { title: '볕 쬐기 모임 · 차 한 잔', lines: [
        ['tanaka', '호호호. 볕 아래에서 마시는 차는 각별하지요. 스네이크 군도 한 잔 드시겠습니까?'],
        ['snake', '……뜨거운 건 못 마셔, 라고 단이 말했어.'],
        ['meyrin', '제가 식혀 드리겠습니다요! 후, 후―!'],
        ['snake', '……찻잔이 날아갈 뻔했어, 라고 키츠가 말했어.'],
        ['tanaka', '호호호. 차는 천천히 식는 것도 맛이지요.']] },
      { title: '볕 쬐기 모임 · 허물', lines: [
        ['meyrin', '앗, 돌 위에 하얀 것이 있습니다요! 무, 무엇입니까요?'],
        ['snake', '……와일드가 벗은 허물이야, 라고 에밀리가 말했어.'],
        ['tanaka', '호호호. 새 옷으로 갈아입었군요. 축하할 일입니다.'],
        ['snake', '……버리지 말아 줘. 모아 두고 있어, 라고 와일드가 말했어.'],
        ['meyrin', '모, 모으고 계십니까요……? 어디에 말입니까요?']], join: { lines: [['snake', '……피니, 허물 모을 상자 하나 있어? 라고 와일드가 물었어.']], choices: [
          ['"씨앗 상자 하나 비워 드릴게요"', { snake: 1 }, [['snake', '……칸이 나뉘어 있어서 좋아, 라고 와일드가 말했어.']]],
          ['"온실 선반에 두면 바람에 안 날아가요"', { snake: 1, tanaka: 1 }, [['tanaka', '호호호. 온실이라면 따뜻해서 허물도 좋아하겠군요.']]]] } },
      { title: '볕 쬐기 모임 · 낮잠', lines: [
        ['snake', '……다들 졸려, 라고 괴테가 말했어.'],
        ['tanaka', '호호호. 저도 눈꺼풀이 무겁군요.'],
        ['meyrin', '두 분 다 주무시면 제가 망을 보겠습니다요! ……후아암.'],
        ['snake', '……메이린이 제일 먼저 잤어, 라고 오스카가 말했어.']] },
      { title: '볕 쬐기 모임 · 해가 기울 때', lines: [
        ['tanaka', '호호호. 해가 기울었군요. 오늘은 여기까지 하지요.'],
        ['snake', '……돌이 식으면 다들 주머니로 들어와, 라고 브론테가 말했어.'],
        ['meyrin', '오늘은 아무것도 안 깼습니다요! 볕 쬐기는 안전한 일입니다요!'],
        ['snake', '……다음 주에도 여기서 모여, 라고 단이 말했어.']] }
    ]],
    ['seasonal', '계절별 특별 모임', { at: 'dining', who: ['sebastian', 'ciel', 'bard', 'meyrin', 'tanaka'], act: { sebastian: 'carry', ciel: 'eat', bard: 'eat', meyrin: 'eat', tanaka: 'eat' }, time: 1110, seasonDay: 27, need: 'opened' }, [
      { title: '봄의 끝 · 첫 수확 만찬', season: 0, lines: [
        ['sebastian', '봄을 보내는 저녁입니다. 오늘은 사용인도 같은 식탁에 앉죠. 도련님이 허락해 주셨습니다.'],
        ['ciel', '계절이 바뀔 때마다 한 번씩은 다 같이 식사하는 것도 괜찮겠지.'],
        ['bard', '도련님, 이 순무 좀 보십시오. 피니가 거둔 것 중에 제일 작은 게 제 주먹만 합니다.'],
        ['meyrin', '피니 주먹만 합니다요. 그러니까 아주 큽니다요. ……앗, 소스 그릇이.'],
        ['sebastian', '도련님, 갈아입으실 옷을 가져오겠습니다.'],
        ['ciel', '다음엔 소스 그릇을 내 쪽에서 좀 치워 두도록 해.']] },
      { title: '여름의 끝 · 정원 등불 저녁', season: 1, lines: [
        ['ciel', '정원에 등을 단 건 누구 생각이지?'],
        ['meyrin', '피니입니다요! 벌레가 등불로 가니까 사람은 안 물린답니다요.'],
        ['bard', '도련님, 등불에 벌레가 모이니 이쪽에 앉으시죠.'],
        ['meyrin', '등불 하나가 기울었습니다요! 제가 바로 세우겠습니다요!'],
        ['sebastian', '메이린, 물러나세요. 바르도, 물통 부탁합니다.'],
        ['ciel', '……다음 접시부터는 식당에서 받지.']] },
      { title: '가을의 끝 · 수확 감사 저녁', season: 2, lines: [
        ['sebastian', '올가을 정원 수확량이 지난해의 세 배입니다.'],
        ['ciel', '세 배나? 이건 내 예상보다 훨씬 많은데.'],
        ['bard', '예, 도련님. 덕분에 오늘은 고기보다 곁들일 채소가 더 많습니다.'],
        ['meyrin', '그럼 채소는 두 접시씩 먹어도 되는 겁니까요?'],
        ['bard', '그럼. 피니랑 네가 얼마나 먹는지 내가 모를까 봐?'],
        ['sebastian', '접시는 미리 넉넉히 내 두었습니다.']] },
      { title: '겨울의 끝 · 한 해를 닫는 저녁', season: 3, lines: [
        ['ciel', '한 해 동안 큰 사고 없이 지나간 건…… 처음인가.'],
        ['sebastian', '큰 사고는 없었습니다. 작은 사고는 이백열두 건이었고요.'],
        ['bard', '도련님, 그중에 제가 보고드린 게 절반은 되겠는데요?'],
        ['sebastian', '그렇습니다. 바르도는 포크가 휜 것까지 적어 냈더군요.'],
        ['meyrin', '저는 몇 건입니까요……? 아니, 듣지 않겠습니다요!'],
        ['ciel', '내년 목표는?'],
        ['sebastian', '이백 건 이하입니다.']] }
    ]]
  ];

  // 생활 동작(4-4): 지금은 머리 위 작은 그림으로 표시한다. 정식 스프라이트 규격은 docs/ASSETS_NPC_LIFE.md.
  const ACTS = { sit: ['🪑', '의자에 앉기'], tea: ['☕', '차 마시기'], eat: ['🍽️', '음식 먹기'], read: ['📖', '책 읽기'], clean: ['🧹', '청소하기'], window: ['🪟', '창밖 바라보기'],
    cook: ['🍳', '요리하기'], carry: ['📦', '물건 나르기'], pet: ['🐾', '동물 쓰다듬기'], sleep: ['💤', '잠자기'] };

  window.NpcLifeData = { LOC, NEED, EVENTS, GATHER, ACTS };
})();
