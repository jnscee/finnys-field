/* 피니의 수첩: 정원사의 낮과 밤을 잇는 이야기.
   이 팬게임을 위한 창작 장면이며 원작의 인용이 아니다.
   진행은 s.content.tale 아래에 저장한다. 각 장면은 한 번 기록하며, 미룬 장면만 그날의 자동 재생에서 뺀다. */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { num, rec, ensure, remember, season, hash, esc } = G._;
  const L = (speaker, text) => ({ speaker, text });
  const f = t => L('finnian', t), se = t => L('sebastian', t), ba = t => L('bard', t), me = t => L('meyrin', t), ta = t => L('tanaka', t), ci = t => L('ciel', t);
  const rel = (s, id) => num(s.relationships?.[id]);
  const beaten = s => num(s.stats?.enemiesDefeated);
  const evening = s => s.minutes >= 1020;
  const ended = s => num(ensure(s).saga?.ended);
  const seals = s => num(ensure(s).royal?.seals);
  const WHO = { sebastian: '세바스찬', bard: '바르도', meyrin: '메이린', tanaka: '타나카', ciel: '도련님' }, josaW = id => G._.josa(WHO[id], '이', '가').slice(WHO[id].length);
  const MAPS = { garden: '뒤뜰 정원', hall: '저택 1층', hall2: '저택 2층', woods: '뒷숲', camp: '침입자의 야영지' };
  // 숲의 손님들. 1024px 초상에서 머리 중심과 자르기 크기.
  const FOES = {
    scout: { name: '회색 모자', head: [512, 205, 420] },
    maddock: { name: '매덕', head: [466, 230, 460] },
    wren: { name: '렌', head: [506, 228, 456] }
  };
  const sc = t => L('scout', t), ma = t => L('maddock', t), wr = t => L('wren', t);

  const ARCS = [
    ['week', '첫 일주일', '저택에서 보내는 첫 일곱 날. 하루에 하나씩 할 수 있는 일이 늘어난다.'],
    ['night', '밤의 저택', '도련님은 여왕의 번견이고, 하인에게는 밤의 일이 있다.'],
    ['foes', '숲의 손님들', '쳐들어오는 사람들에게도 사정이 있다. 대개는 시시한 사정이다.'],
    ['finny', '바깥의 흙', '부러진 삽, 날아간 묘목, 그리고 해바라기 백 송이.'],
    ['house', '저택 사람들', '둘 이상이 모이면 생기는 일들.'],
    ['heart', '가까워진 사이', '친밀도 20과 100에서 열리는, 한 사람씩의 이야기.'],
    ['after', '이듬해의 정원', '인증서가 걸린 뒤에도 정원은 이어진다.']
  ];

  const SCENES = [
    // week2~4의 기존 저장 키는 유지한다. 실제 재생은 세바스찬의 세 수업과 묶는다.
    { id: 'week2', lesson: 'shop', arc: 'week', title: '일터 안내', map: 'garden', who: ['sebastian'],
      when: s => s.day >= 1 && s.quests?.prepare, hint: '첫날 · 밭 준비 보고',
      memory: '씨앗은 밭 남쪽의 물품 창고에서 산다. 다음에 심을 작물은 내가 골라도 된다고 하셨다.',
      lines: [
        f('순무를 다 거두고 나면 그다음엔 뭘 심어요?'),
        se('그건 피니가 정하시면 됩니다.'),
        f('[기쁨] 그럼 바르도 씨한테 저녁에 뭐가 필요한지 물어봐야겠어요!')] },
    { id: 'week3', lesson: 'shipping', arc: 'week', title: '쓸 만한 것들', map: 'garden', who: ['sebastian'],
      when: s => s.day >= 2, hint: '2일째 · 출하 상자',
      memory: '목재와 돌, 풀에서 얻은 섬유는 모아 둔다. 순무 세 개는 납품용으로 남기고 나머지는 출하해도 된다.',
      lines: [
        f('세바스찬 씨, 어제 치운 나무랑 돌도 팔까요?'),
        se('아뇨. 밭을 넓히거나 도구를 손볼 때 필요합니다. 풀에서 얻은 섬유도 모아 두세요.'),
        f('그럼 제가 기른 채소는요?')] },
    { id: 'week4', lesson: 'flowers', arc: 'week', title: '정원 벤치의 쓸모', map: 'garden', who: ['sebastian'],
      when: s => s.day >= 3, hint: '3일째 · 응접실 꽃',
      memory: '벤치에 앉으면 기력이 돌아온다. 응접실에 놓을 장미 여섯 송이를 부탁받았다. 세바스찬 씨는 도련님을 모시러 돌아가셨다.',
      lines: [
        se('피니, 잠깐 저 벤치에 앉으세요.'),
        f('아직 화단에 할 일이 남았는데요?'),
        se('지칠 때는 앉아서 쉬는 편이 기력을 되찾는 데 좋습니다.'),
        f('아, 그러고 보니 장미도 곧 피겠어요!')] },
    { id: 'week5', arc: 'week', title: '주방의 규칙', map: 'garden', credit: ['sebastian', 'bard'], who: ['bard'],
      when: s => s.day >= 5 && s.day <= 12, hint: '5일째', items: { bread: 2 },
      recipe: 'green_bean_saute',
      memory: '바르도 씨에게 강낭콩 마늘볶음을 배웠다. 꼭지만 따고 통째로 볶는다. 빵도 두 개 받았다.',
      lines: [
        ba('피니, 손 좀 닦아 봐. 빵 두 개, 하나는 지금 먹고 하나는 이따 먹어.'),
        f('바르도 씨, 그 프라이팬에서 나는 건 무슨 냄새예요?'),
        ba('강낭콩 마늘볶음. 네가 화덕 앞에서 맨날 기웃거리길래 하나 알려 주려고.'),
        ba('강낭콩은 꼭지만 따고 통째로 볶아. 아삭할 때 꺼내는 게 요령이야.'),
        f('[기쁨] 그럼 첫 접시는 바르도 씨 거예요!')] },
    { id: 'week6', arc: 'week', title: '담장 너머', map: 'garden', credit: ['sebastian'], who: ['bard'], need: ['week5'],
      when: s => s.day >= 6 && s.day <= 13, hint: '6일째',
      memory: '숲에 갈 땐 바르도 씨가 싸 주신 도시락을 챙긴다. 나무를 세 번 밀면 장작을 얻을 수 있다.',
      lines: [
        ba('피니, 숲으로 갈 거면 이거 챙겨.'),
        f('와, 도시락! 저 숲에 가는 줄 어떻게 아셨어요?'),
        ba('장작 주우러 간다면서 바구니를 두 개나 챙기더구먼.'),
        ba('나무는 세 번쯤 밀면 넘어가. 그루터기는 그대로 놔둬. 이레 지나면 다시 자라니까.'),
        f('버섯도 따 올게요!'),
        ba('그래. 낯선 놈이 보이면 무리하지 말고 돌아와. 순찰 의뢰는 따로 확인하고.')] },
    { id: 'week7', arc: 'week', title: '첫 일주일', map: 'garden', credit: ['sebastian', 'ciel'], who: ['ciel'], need: ['week6'],
      when: s => s.day >= 7 && s.day <= 14, hint: '7일째', gold: 120, items: { strawberry_seed: 4 },
      memory: '텃밭을 맡은 지 일주일. 도련님이 서재 창으로 밭을 보셨다고 한다. 딸기 씨앗과 수당을 받았다.',
      lines: [
        ci('피니, 텃밭을 맡은 지 일주일이군.'),
        f('[기쁨] 벌써요? 매일 물을 주다 보니까 금방 갔어요!'),
        ci('서재 창에서 보니 싹이 제법 가지런히 났더군.'),
        f('도련님도 보셨어요?'),
        ci('내 밭인데 당연하지. 자, 이번엔 딸기를 길러 봐.'),
        f('[기쁨] 감사합니다! 잘 키울게요!')] },

    /* ───────── 밤의 저택 ───────── */
    { id: 'uninvited', arc: 'night', title: '정문으로 오지 않는 손님', map: 'hall', who: ['sebastian'],
      when: s => !!s.quests?.patrol || beaten(s) >= 1 || Object.keys(s.defeated||{}).some(k=>k.startsWith('woods:')&&s.defeated[k]), hint: '뒷숲에서 침입자를 한 번 제압한 뒤',
      memory: '도련님께는 정문으로 오지 않는 손님이 많다. 밤에는 그 손님들을 숲 쪽으로 던지는 것도 내 일이다. 온실 쪽은 안 된다.',
      lines: [
        se('피니, 뒷숲에서 돌아오는 길이군요. 장갑에 묻은 흙이 밭의 흙과 다릅니다.'),
        f('[당황] 숲에 이상한 사람들이 있었어요! 장작 도둑인 줄 알았는데 칼을 차고 있었어요.'),
        se('도련님께는 정문으로 오지 않는 손님이 많습니다. 대개 칼을 들고 있고, 대개 예의가 없죠.'),
        f('그럼 그 사람들은 어떻게 해요?'),
        se('정원사가 돌려보내면 됩니다. 뒤뜰은 숲과 맞닿은 곳이니까요.'),
        f('[기쁨] 알겠어요! 밭에 들어오기 전에 던지면 되죠?'),
        se('[화남] 던지는 방향은 숲 쪽으로 부탁합니다. 지난번처럼 온실 쪽으로 던지면 유리값은 피니의 급료에서 나갑니다.'),
        f('[당황] 그, 그건 손이 미끄러져서…….'),
        se('[기쁨] 그럼 미끄러지지 않게 장갑을 하나 더 드리죠. 낮에는 꽃, 밤에는 손님. 바쁜 정원사가 되겠군요, 피니.'),
        f('[기쁨] 둘 다 할게요!')] },
    { id: 'posts', arc: 'night', title: '지붕과 주방과 뜰', map: 'garden', who: ['bard', 'meyrin'], need: ['uninvited'],
      when: s => beaten(s) >= 6 && evening(s), hint: '침입자를 6명 제압하고 오후 5시 이후',
      memory: '밤의 자리를 정했다. 메이린 씨는 지붕, 바르도 씨는 주방 뒷문, 나는 뒤뜰이다.',
      lines: [
        ba('어이 피니, 여기 있었네. 오늘 밤 자리부터 정하자. 난 주방 뒷문이야.'),
        me('저, 저는 지붕입니다요! 높은 데서는 멀리까지 잘 보입니다요.'),
        f('메이린 씨, 지붕에서는 안 넘어져요?'),
        me('안경을 벗으면 괜찮습니다요. 가까운 것은 흐려도 먼 것은 숲 끝의 나뭇잎까지 셀 수 있습니다요.'),
        ba('그래서 접시는 깨도 표적은 안 놓치는 거야. 넌 뒤뜰이야, 피니. 숲에서 넘어오는 놈들은 전부 네 앞을 지나가.'),
        f('제 앞이요? 밭 바로 옆인데요…….'),
        ba('그러니까 네가 서는 거지. 제일 센 놈이 제일 뚫리기 쉬운 데를 막는 거야. 전쟁터에서는 그걸 상식이라고 불렀어.'),
        me('피니가 놓치는 사람은 제가 지붕에서 보고 있겠습니다요. 걱정 마십시오요!'),
        f('네! 그럼 저는 한 사람도 밭에 못 들어가게 할게요.')] },
    { id: 'glasses', arc: 'night', title: '안경을 벗은 사람', map: 'hall', who: ['meyrin'], need: ['posts'],
      when: s => rel(s, 'meyrin') >= 30, hint: '메이린과의 친밀도 30',
      memory: '안경을 벗은 메이린 씨는 숲 끝 사람의 단추까지 센다. 쓰든 벗든 접시는 깨진다. 안경은 도련님이 주신 거라 안 바꾼다고 한다.',
      lines: [
        me('피니, 어젯밤에 보셨습니까요? 제가 지붕에서…….'),
        f('[기쁨] 봤어요! 안경 벗은 메이린 씨, 숲 끝에 있는 사람 단추 개수까지 셌잖아요!'),
        me('[기쁨] 일곱 개였습니다요! 그중 하나는 떨어지기 직전이었습니다요.'),
        f('[놀람] 그럼 낮에도 안경 벗고 다니면 접시 안 깨지는 거 아니에요?'),
        me('그게…… 벗으면 먼 것만 보여서 가까운 접시를 못 봅니다요. 쓰면 가까운 것도 흐릿하게 보입니다요.'),
        f('그럼 어느 쪽이든 접시는 깨지는 거네요?'),
        me('[당황] ……그렇습니다요.'),
        f('도수 맞는 안경으로 바꾸면 되잖아요!'),
        me('[기쁨] 이건 도련님께서 주신 안경이라 안 바꿉니다요! 흐릿한 것도 정이 들었습니다요!'),
        f('(……세바스찬 씨가 접시를 나무로 바꾸자고 한 이유를 알 것 같다.)')] },
    { id: 'night_gardener', arc: 'night', title: '밤의 정원사', map: 'garden', who: ['sebastian', 'bard', 'meyrin', 'ciel'], need: ['glasses'],
      when: s => num(ensure(s).patrolDays) >= 3 && evening(s), hint: '하루 순찰을 3일 채우고 오후 5시 이후', gold: 800,
      memory: '울타리 안으로 한 사람도 들이지 않은 밤. 도련님이 가꾸는 것도 지키는 것도 내 일이라고 하셨다.',
      lines: [
        se('피니. 오늘 밤은 숲이 조용하군요.'),
        f('다 돌려보냈어요! 울타리 안으로는 한 사람도 못 들어왔어요. 메이린 씨가 수를 불러 줬고, 주방 쪽은 바르도 씨가 맡았고요.'),
        se('보고 있었습니다. 제가 나설 틈이 없더군요.'),
        ba('[기쁨] 잘했어, 피니. 메이린이 수를 다 세기도 전에 네가 고개를 끄덕이더라.'),
        me('[기쁨] 저희끼리 다 해치웠습니다요!'),
        ci('한밤중에 무슨 소란이야?'),
        f('도, 도련님! 깨우려던 건 아니었어요!'),
        ci('그래서, 내 장미는 무사해?'),
        f('한 송이도 안 꺾였어요. 고랑도 그대로고요!'),
        ci('역시 내 정원사답네. 앞으로도 그 정원은 네가 지켜, 피니.'),
        f('네, 도련님!'),
        se('그럼 도련님, 침실로 돌아가시죠. 피니, 내일 아침의 물 주기는 한 시간 늦춰도 좋습니다.')] },

    /* ───────── 숲의 손님들: 회색 모자, 스털링 제과, 사냥터지기 매덕, 순무 도둑 렌 ───────── */
    { id: 'grey_cap', arc: 'foes', title: '회색 모자', map: 'woods', who: [],
      when: s => beaten(s) >= 2 && (!!ensure(s).collection?.white_strawberry_seed || !!ensure(s).collection?.white_strawberry), hint: '백딸기 씨앗을 받은 뒤 · 침입자를 2명 제압하고 뒷숲에서',
      memory: '숲에 오는 사람들은 삯을 받고 백딸기 모종을 가지러 온다고 했다. 회색 모자를 하나 주웠다. 안쪽에 "S"와 부두 이름이 수놓여 있었다.',
      lines: [
        sc('으윽…… 무슨 정원사가 이렇게 세!'),
        f('죄송해요! 살살 한다고 했는데……. 저, 근데 왜 자꾸 숲으로 들어오세요?'),
        sc('삯을 받았으니까 오는 거지. 흰 딸기 모종 하나에 2,000파운드. 저택 담 안쪽 밭에 있다던데.'),
        f('백딸기요? 그건 도련님 거예요. 제가 키우는 거고요!'),
        sc('네가 키워? ……그럼 다음엔 너부터 피해서 가야겠군. 두목한테 말해 둬야겠어.'),
        f('(가 버렸다. 회색 모자를 떨어뜨리고 갔네. 안쪽에 "S"랑 부두 이름이 수놓여 있네……. 무슨 뜻이지? 세바스찬 씨한테 보여 드려야지.)')] },
    { id: 'sterling', arc: 'foes', title: '모자 안쪽의 이름', map: 'garden', who: ['sebastian'], need: ['grey_cap'],
      when: () => true, hint: '다음 날',
      memory: '모자는 스털링 제과의 작업모였다. 팬텀 사와 진열대를 다투는 회사다. 백딸기가 시장에 나오기 전에 모종과 장부를 훔치려고 사람을 샀다.',
      lines: [
        f('세바스찬 씨! 숲에서 이걸 주웠어요. 안쪽에 "S"랑 부두 이름이 수놓여 있는데, 무슨 뜻이에요?'),
        se('"스털링 제과 납품 — 부두 3번 창고". 과자 상자를 나르던 인부의 작업모군요.'),
        f('과자 회사요? 과자 회사가 왜 우리 밭에…….'),
        se('스털링은 팬텀 사와 같은 진열대를 다투는 회사입니다. 올해는 내놓을 물건이 없다는 소문이 돌았죠.'),
        se('도련님의 백딸기가 시장에 나오기 전에 모종과 재배 장부를 손에 넣을 생각인가 봅니다. 사람을 사서요.'),
        f('그럼 그 사람들은 딸기 때문에 오는 거예요? 도련님을 해치러 오는 게 아니라요?'),
        se('둘 다 옵니다, 피니. 다만 숲에서 마주치는 회색 모자들은 딸기 쪽이겠죠.'),
        se('궁금한 건 길잡이입니다. 저 숲길은 지도에 없는 길이니까요.')] },
    { id: 'wren', arc: 'foes', title: '순무 도둑', map: 'garden', who: ['bard'], need: ['sterling'],
      when: s => num(ensure(s).thief?.day) > 0 || beaten(s) >= 8, hint: '밤사이 작물을 도둑맞았거나 침입자를 8명 제압한 뒤',
      memory: '순무를 훔치던 아이를 잡았다. 이름은 렌. 딸기가 어떻게 생긴 줄 몰라서 순무를 들고 있었다. 순무를 들려서 보냈다. 바르도 씨는 한숨을 쉬었다.',
      lines: [
        f('[놀람] 거기 누구세요! ……어? 어린애잖아요.'),
        wr('놔! 순무 두 개야, 두 개! 딸기는 손도 안 댔어!'),
        f('순무는 왜요? 딸기를 가져오라고 시킨 거 아니에요?'),
        wr('……딸기가 하얗다며? 여기서 하얀 건 이것밖에 없던데.'),
        f('[놀람] 그건 순무예요! 딸기는 저쪽에 있는 작은 거고요.'),
        ba('[당황] 피니, 도둑한테 딸기 자리를 알려 주면 어떡해.'),
        f('[당황] 아, 앗!'),
        wr('고마워! ……근데 순무 들고 있어서 손이 없어.'),
        ba('묶어 둬, 피니. 세바스찬한테 넘기면 누가 보냈는지 다 불 거야.'),
        f('이름이 뭐예요?'),
        wr('렌.'),
        f('렌, 순무는 가져가요. 대신 다음엔 밭 밟지 말고 정문으로 와요. 그럼 그냥 줄게요.'),
        ba('[당황] 야, 그걸 그냥 보내? ……하아. 저택 순무가 동네 애들 간식이 되겠네.')] },
    { id: 'tipoff', arc: 'foes', title: '울타리 밑의 쪽지', map: 'garden', who: ['sebastian'], need: ['wren'],
      when: s => beaten(s) >= 12, hint: '침입자를 12명 제압한 뒤',
      memory: '렌이 순무 잎에 싼 그림 쪽지를 두고 갔다. 숲 안쪽 야영지의 자리였다. 혼자 가지 말라고 하셨다.',
      lines: [
        f('울타리 밑에 순무 잎으로 싼 쪽지가 있어요. 그림이에요. 나무 세 그루랑 천막이랑…… 해가 지는 그림?'),
        se('숲 안쪽 야영지의 위치군요. 해 질 녘에 사람이 모인다는 뜻이겠죠. 누가 두고 갔습니까?'),
        f('렌일 거예요! 저번에도 순무 한 개를 달라고 순무 그림을 그려 왔거든요.'),
        se('순무 값을 치른 셈이군요. ……피니, 그 아이를 보낸 일은 도련님께 보고하지 않았습니다. 결과가 좋으니 이번에는 넘어가죠.'),
        f('감사합니다! 그럼 야영지에 가 볼게요.'),
        se('혼자 가지는 마세요. 메이린이나 바르도를 데려가세요. 길잡이가 거기 있을 겁니다.')] },
    { id: 'maddock', arc: 'foes', title: '사냥터지기', map: ['camp', 'woods'], who: [], need: ['sterling'],
      when: s => !!s.flags?.campCleared, hint: '야영지의 대장을 제압한 뒤 야영지나 뒷숲에서',
      memory: '대장은 선대 때 이 숲의 사냥터지기였던 매덕 아저씨였다. 꿩을 쫓다 길을 잃었는데, 민망해서 못 돌아왔다고 한다. 스털링의 도장이 찍힌 주문서를 받았다.',
      lines: [
        ma('……허. 주먹 한 번에 천막 기둥이 부러지는군. 선대 때는 이런 정원사가 없었는데.'),
        f('선대 때요? 아저씨, 이 숲을 알아요?'),
        ma('알다마다. 서른 해를 이 숲에서 꿩을 쳤다. 팬텀하이브의 사냥터지기 매덕이지.'),
        f('[놀람] 그럼 왜 저택에 안 계시고 여기서 천막을 치고 계세요?'),
        ma('꿩을 쫓다가 길을 잃었지. 겨우 나와 보니 저택에 새 사람들이 와 있더군. 들어가기가 좀 민망해서.'),
        f('서른 해 동안 있던 숲에서 길을 잃어요?'),
        ma('……꿩이 빨랐다. 그러다 스털링이 숲길 아는 사람을 찾길래 손을 들었다. 삯이 좋더군.'),
        f('근데 아저씨, 숲을 아는 사람이 왜 밭을 밟게 놔둬요? 고랑을 밟으면 싹이 죽어요. 렌은 알던데요.'),
        ma('……그 녀석이 쪽지를 넣었군. 그래, 졌다. 딸기 주문서는 저 상자에 있다. 스털링의 도장이 찍힌 걸로.'),
        f('(상자 안에 종이 뭉치가 있다. 도련님께 가져가야 해.)')] },
    { id: 'verdict', arc: 'foes', title: '도련님의 셈', map: 'hall2', who: ['ciel', 'sebastian'], need: ['maddock'],
      when: () => true, hint: '다음 날', gold: 800,
      memory: '도련님은 매덕 아저씨를 숲지기로 다시 쓰고 렌을 상회 배달 일에 붙이셨다. 또 길을 잃으면 삯에서 뺀다고 하셨다.',
      lines: [
        ci('스털링의 도장, 삯의 액수, 모종 하나에 2,000파운드. 증거로는 충분해.'),
        se('스털링 제과는 머지않아 진열대에서 내려오게 될 겁니다. 번견의 일까지 갈 것도 없이 상회 쪽에서 끝나겠군요.'),
        f('도련님, 그럼 매덕 아저씨랑 렌은 어떻게 돼요?'),
        ci('사유지 침입에 절도 미수야. 넘기면 감옥이지.'),
        f('[당황] 아저씨는 꿩 쫓다가 길 잃은 것뿐이에요! 렌은 딸기가 어떻게 생긴 줄도 몰랐고요!'),
        ci('[놀람] ……그런 사람들한테 2,000파운드를 걸었어? 스털링은 사람 보는 눈이 없네.'),
        se('[기쁨] 매덕 씨는 저택 장부에 서른 해째 ‘장기 출장’으로 적혀 있더군요.'),
        ci('숲길을 아는 사람이 바깥에 있는 건 곤란해. 매덕은 숲지기로 다시 써. 또 길을 잃으면 삯에서 뺀다고 전해. 아이는 상회 배달 일에 붙이고.'),
        f('[기쁨] 네! ……도련님, 감사합니다!'),
        ci('대신 두 사람 다 내일부터 출근이야. 네가 전해 둬.')] },
    { id: 'gamekeeper', arc: 'foes', title: '숲지기의 인사', map: 'woods', who: [], need: ['verdict'],
      when: () => true, hint: '다음 날 뒷숲에서', items: { mushroom: 5 },
      memory: '매덕 아저씨가 숲지기로 돌아왔다. 렌은 과자 상자를 나른다. 다른 패는 또 올 거라고 했다. 버섯 나는 자리를 배웠다.',
      lines: [
        ma('정원사 양반. 숲 안쪽 길은 내가 본다. 남쪽 울타리까지는 네 몫이고.'),
        f('[기쁨] 매덕 아저씨! 돌아오셨네요!'),
        ma('백작이 또 길을 잃으면 삯에서 뺀다더군. 셈이 빠른 도련님이야. 그래서 이번엔 나무마다 표시를 해 뒀다.'),
        f('[놀람] 숲이 온통 하얀 끈투성이인 게 그거였어요?'),
        ma('……스털링이 망해도 다른 패는 또 온다. 회색 모자 말고 진짜 칼잡이들이. 끈은 건드리지 마라.'),
        f('그건 제가 막을게요. 메이린 씨랑 바르도 씨도 있고요.'),
        wr('피니! 나 상회 배달 맡았어. 과자 상자 나르는 거야. 삯도 매주 나와!'),
        f('[기쁨] 렌! 잘됐다. 그럼 이제 순무는 사 먹어요.'),
        wr('사 먹긴. 네가 주는 게 더 달던데.'),
        ma('버릇없는 녀석. ……정원사 양반, 숲에서 버섯 나는 자리를 알려 주지. 선대 정원사한테도 안 알려 준 자리다.')] },

    /* ───────── 바깥의 흙 ───────── */
    { id: 'spade', arc: 'finny', title: '세 번째 삽자루', map: 'garden', who: ['sebastian'],
      when: s => s.day >= 3 && num(s.stats?.tilled) >= 10, hint: '3일째 이후 · 밭을 10칸 갈고',
      memory: '삽자루를 또 부러뜨렸다. 강철 자루 삽을 받았는데 이번엔 삽날이 떨어졌다. 다음에는 통째로 쇳덩이인 삽이 온다고 한다.',
      lines: [
        f('[당황] 아…… 또 부러졌어요. 살살 쥔다고 쥐었는데요.'),
        se('[당황] 이번 달 들어 세 번째 삽자루군요, 피니.'),
        f('[당황] 죄송합니다! 흙이 단단해서 조금만 힘을 줬는데 자루가 먼저…….'),
        se('그래서 오늘은 새 삽을 준비했습니다. 자루를 강철로 만들었죠.'),
        f('[기쁨] 우와, 무거워요! 이건 절대 안 부러지겠어요!'),
        f('(뚝)'),
        f('[당황] ……삽날이 떨어졌어요.'),
        se('[화남] ……자루가 버티니 날이 지는군요. 다음에는 통째로 쇳덩이로 만들겠습니다.'),
        f('그럼 너무 무거워서 바르도 씨도 못 들 텐데요.'),
        se('[기쁨] 피니에게 맞춘 삽이니 그걸로 충분합니다.')] },
    { id: 'hat', arc: 'finny', title: '모자는 빨지 마세요', map: 'hall', who: ['meyrin', 'bard'], need: ['spade'],
      when: s => s.day >= 6 && rel(s, 'meyrin') >= 15, hint: '메이린과의 친밀도 15',
      memory: '밀짚모자는 도련님이 주신 거라 표백제는 사양했다. 메이린 씨가 끈을 새로 달아 줬다. 머리카락까지 같이 꿰매서 한동안 고개가 안 돌아갔다.',
      lines: [
        me('피니, 그 밀짚모자를 이리 주십시오요! 땀에 절어서 색이 변했습니다요. 제가 빨아 드리겠습니다요!'),
        f('[당황] 아, 안 돼요! 이건 도련님이 주신 거예요!'),
        me('[기쁨] 그러니까 더 깨끗하게 빨아야 합니다요! 표백제를 한 병 다 넣으면 새것처럼 하얘집니다요!'),
        ba('지난번에 그렇게 해서 내 앞치마에 구멍이 났잖아.'),
        me('[당황] 그, 그건 앞치마가 약했던 겁니다요!'),
        f('그럼 모자는 그냥 쓰고 있을게요. 대신 끈만 새로 달아 주세요!'),
        me('[기쁨] 맡겨 주십시오요! 쓴 채로 계시면 됩니다요. 가, 가만히 계십시오요. 바늘이…… 아얏!'),
        ba('……메이린, 지금 피니 머리카락까지 같이 꿰매고 있어.'),
        f('[놀람] 고개가 안 돌아가요!')] },
    { id: 'rain', arc: 'finny', title: '비 맞는 정원사', map: 'garden', who: ['tanaka'], need: ['hat'],
      when: s => s.weather === 'rain', hint: '비 오는 날',
      memory: '작물 기분을 알아보려고 비를 맞고 있었더니 바르도 씨가 타나카 씨 편에 우산을 보내 주셨다.',
      lines: [
        ta('호호호. 피니 군, 비를 다 맞고 계시군요.'),
        f('[기쁨] 타나카 씨! 비 오는 날은 물을 안 줘도 되잖아요. 그래서 오늘은 제가 대신 맞고 있어요!'),
        ta('호호호. 무슨 뜻인지요?'),
        f('작물이 물 맞는 기분을 알아야 좋은 정원사래요. 바르도 씨가 그랬어요!'),
        ta('호호호. 그러셨군요. 방금 그 바르도 군이 저더러 피니 군에게 우산 좀 갖다 주라고 하시던데요.'),
        f('[놀람] 어라? 그럼 우산을 써도 되는 거예요?'),
        ta('호호호. 잎이 무성한 나무 아래에도 꽃은 피지 않습니까.'),
        f('[기쁨] 아하! 그럼 이 우산 밑은 나무 그늘인 셈이네요!'),
        ta('호호호. 차도 한 잔 드리지요. 따뜻할 때 드십시오.')] },
    { id: 'sapling', arc: 'finny', title: '뽑힌 묘목', map: 'garden', who: ['bard', 'sebastian'], need: ['rain', 'posts'],
      when: s => beaten(s) >= 10, hint: '「지붕과 주방과 뜰」을 본 뒤 · 침입자 10명 제압',
      memory: '침입자를 던졌는데 사과나무 묘목을 끌어안고 담 너머로 날아갔다. 묘목은 덤불에서 찾아 다시 심었다. 다음엔 나무 없는 쪽으로 던지기.',
      lines: [
        f('[당황] 어떡해요…… 어떡해요, 바르도 씨.'),
        ba('왜 그래. 다쳤어?'),
        f('어젯밤에 넘어온 사람을 던졌는데, 그 사람이 사과나무 묘목을 끌어안았어요. 뿌리째 뽑혔어요.'),
        ba('[놀람] 끌어안았는데 뽑혀? 대체 얼마나 세게 던진 거야.'),
        f('살살 던졌어요! ……그 사람, 묘목 끌어안은 채로 담 너머까지 갔어요.'),
        ba('[기쁨] 하! 그럼 그놈은 사과나무 도둑이네. 죄목 하나 추가야.'),
        se('덧붙이자면 묘목은 담 너머 덤불에 꽂혀 있었습니다. 뿌리가 마르지 않았으니 오늘 안에 다시 심으면 삽니다, 피니.'),
        f('[기쁨] 다시 심을게요! 이번에는 사람이 안 날아오는 쪽에요.'),
        se('[화남] 반대입니다. 사람을 나무가 없는 쪽으로 던지세요.')] },
    { id: 'question', arc: 'finny', title: '도련님의 질문', map: 'hall2', who: ['ciel', 'sebastian'], need: ['sapling'],
      when: s => rel(s, 'ciel') >= 30, hint: '시엘과의 친밀도 30',
      memory: '도련님이 상으로 갖고 싶은 걸 물으셨다. 해바라기 백 송이를 심고 싶다고 했다. 서재 창문만 가리지 않으면 된다고 하셨다.',
      lines: [
        ci('피니. 정원 장부를 봤어. 다시 심은 묘목이 한 그루 있더라.'),
        f('[당황] 죄, 죄송합니다! 제가 뽑았다가 다시…….'),
        ci('요즘 일을 제법 잘하더군. 상을 줄 테니 갖고 싶은 걸 말해 봐.'),
        f('[놀람] 네? 제가요?'),
        ci('그래. 갖고 싶은 거 없어?'),
        f('음…… 안 부러지는 삽이요!'),
        se('그건 이미 주문했습니다. 통째로 쇳덩이로요.'),
        f('그럼…… 도련님 정원에 해바라기를 백 송이 심고 싶어요!'),
        ci('그럼 네 일만 늘어나는 거잖아.'),
        f('[기쁨] 그게 갖고 싶은 거예요!'),
        ci('[당황] 좋아, 그렇게 해. 예산은 장부에 올리고 서재 창문만 가리지 않도록 해.'),
        se('도련님, 차가 준비되었습니다. 피니의 몫도 있습니다.')] },
    { id: 'bulbs', arc: 'finny', title: '내년의 구근', map: 'garden', who: ['meyrin', 'bard', 'tanaka', 'sebastian'], need: ['question'],
      when: () => true, hint: '다음 날',
      memory: '구근 서른 알을 묻었다. 매일 파서 확인하면 안 된다고 한다. 표지도 세웠다. 꽃 그림과, 발자국에 가위표를 친 그림으로.',
      lines: [
        f('하나, 둘…… 서른. 됐다!'),
        me('피니, 빈 땅에 뭘 그렇게 묻고 계십니까요?'),
        f('[기쁨] 구근이에요! 지금 심으면 한참 동안 아무것도 안 올라와요. 추운 철을 한 번 지나야 피거든요.'),
        ba('그럼 그때까지는 맨땅이란 말이지. 성질 급한 네가 그걸 기다려?'),
        f('[기쁨] 기다릴 거예요! 대신 매일 아침 파서 잘 크나 확인할게요.'),
        me('[놀람] 그러면 안 나옵니다요!'),
        ta('호호호. 선대 때의 정원사도 같은 자리에 구근을 묻었지요. 그분도 매일 파 보셨습니다.'),
        f('[놀람] 그래서 어떻게 됐어요?'),
        ta('호호호. 감자가 났습니다.'),
        se('피니, 이 자리에 푯말을 세워 두세요.'),
        f('네! 멀리서도 보이게 꽃을 크게 그리고 발자국에는 가위표를 칠게요!'),
        me('[기쁨] 꽃이 순무처럼 보이지만 뜻은 잘 통합니다요!')] },

    /* ───────── 저택 사람들 ───────── */
    { id: 'cat', arc: 'house', title: '창고의 고양이', map: 'garden', who: ['sebastian'],
      when: s => rel(s, 'sebastian') >= 20, hint: '세바스찬과의 친밀도 20',
      memory: '도구 창고에 까만 고양이가 있다. 도련님께는 비밀이다. 손가락 끝으로만 쓰다듬었다.',
      lines: [
        f('어? 도구 창고에서 소리가……. 세바스찬 씨?'),
        se('……피니. 노크를 하지 않았군요.'),
        f('[기쁨] 창고에 노크를 해요? 와, 고양이다! 까만 고양이예요!'),
        se('목소리를 낮추세요. 도련님께서는 고양이 털에 기침을 하십니다. 저택 안에는 들일 수 없죠.'),
        f('그래서 여기서 몰래 키우시는 거예요?'),
        se('[기쁨] 키우는 것이 아닙니다. 비를 피하게 해 주었을 뿐입니다. ……보십시오, 이 말랑한 발바닥을. 군더더기 없는 몸의 선을.'),
        f('[기쁨] 세바스찬 씨도 그런 얼굴을 하시네요.'),
        se('[화남] 피니. 이 창고의 일은 도련님께 말씀드릴 필요가 없습니다.'),
        f('네! 대신 저도 쓰다듬어 봐도 돼요? 손가락 끝으로만요.'),
        se('……허락하죠. 손가락 끝으로만입니다.')] },
    { id: 'kitchen_war', arc: 'house', title: '주방 전선 이상 있음', map: 'hall', who: ['bard', 'meyrin', 'sebastian'],
      when: s => rel(s, 'bard') >= 20 && rel(s, 'meyrin') >= 20, hint: '바르도·메이린과의 친밀도 20',
      memory: '오늘 접시 아홉 장이 깨지고 식기장 문도 떨어졌다. 내가 문짝을 든 사이에 바르도 씨와 세바스찬 씨는 저녁까지 제시간에 내셨다.',
      lines: [
        ba('[기쁨] 좋아, 오늘은 화력으로 가자. 통구이는 센 불에 단번에!'),
        me('바, 바르도 씨! 그건 조리 도구가 아닙니다요! 접시, 접시를 치우겠습니다요…… 아앗!'),
        f('[놀람] 메이린 씨, 넘어져요! 제가 받을…… 아.'),
        ba('[놀람] ……피니. 방금 그 소리는 뭐야.'),
        f('[당황] 식기장이요. 받으려다가 같이 밀었어요. 문짝이 떨어졌어요.'),
        me('[기쁨] 접시는 무사합니다요! 열두 장 중에 세 장이나 무사합니다요!'),
        ba('[당황] 둘 다 안 다쳤지? 메이린은 빗자루 가져와. 피니, 그대로 문짝 받치고 있어.'),
        se('[화남] 경첩은 이쪽입니까?'),
        f('세바스찬 씨! 언제 오셨어요?'),
        se('접시가 세 장쯤 깨졌을 때부터요.'),
        ba('그럼 여긴 너한테 맡길게. 난 한 시간 안에 저녁을 다시 내야 하거든.'),
        se('두 번째 고기는 벌써 오븐에 넣어 두었습니다.'),
        f('[기쁨] 와, 두 분이 언제 그걸 정하셨어요?'),
        se('[기쁨] 피니, 문짝을 조금만 더 높이.')] },
    { id: 'sweets', arc: 'house', title: '저녁 전의 딸기', map: 'hall2', who: ['ciel', 'sebastian'],
      when: s => rel(s, 'ciel') >= 20 && rel(s, 'sebastian') >= 20, hint: '시엘·세바스찬과의 친밀도 20',
      memory: '딸기가 과일이면 후식으로 드셔도 된다고 세바스찬 씨가 말씀하셨다. 도련님은 가토 쇼콜라를 고르셨다.',
      lines: [
        ci('피니. 바구니에 든 건 딸기지.'),
        f('네! 방금 딴 거예요. 주방에 가져가는 길이에요.'),
        ci('세 알만 두고 가. 주방에는 처음부터 그만큼 적게 열렸다고 해.'),
        f('그치만 세바스찬 씨가 저녁 전에는 단것을 드리지 말라고…….'),
        ci('딸기는 과일이야. 과자가 아니야.'),
        f('[기쁨] 아, 그렇네요! 과일이네요!'),
        se('[기쁨] 훌륭한 논리입니다, 도련님.'),
        ci('……언제부터 있었어.'),
        se('바구니 얘기부터요. 그럼 오늘 후식은 딸기로 하시죠.'),
        ci('[놀람] 뭐? 오늘 디저트는 가토 쇼콜라라고…….'),
        se('[기쁨] 어느 쪽으로 하시겠습니까?'),
        ci('……피니, 딸기는 주방에 가져가.'),
        f('[당황] 네, 도련님! ……죄송해요!')] },
    { id: 'former_garden', arc: 'house', title: '동쪽 담 밑의 보물', map: 'garden', who: ['tanaka', 'ciel'],
      when: s => rel(s, 'tanaka') >= 30 && rel(s, 'ciel') >= 20, hint: '타나카와의 친밀도 30 · 시엘과의 친밀도 20',
      memory: '동쪽 담 밑에서 돌처럼 딱딱한 빵이 나왔다. 도련님이 빵은 바르도 씨께 돌려드리고 그 자리엔 흰 장미를 심으라고 하셨다.',
      lines: [
        ta('호호호. 피니 군, 동쪽 담 밑은 파지 않는 편이 좋겠습니다.'),
        f('여기요? 볕이 잘 들어서 밭으로 딱인데요.'),
        ta('호호호. 거긴 바르도 군이 빵을 묻어 둔 자리입니다.'),
        f('[놀람] 빵을 왜 묻어요? ……어라? 삽 끝에 딱딱한 게 걸렸어요. 이게 빵이에요, 돌이에요?'),
        ta('호호호. 둘 다 맞습니다.'),
        ci('파도 돼.'),
        f('[놀람] 도련님! 언제 오셨어요?'),
        ci('다 파내서 바르도한테 돌려줘. 거기엔 흰 장미를 심으면 좋겠는데.'),
        f('[기쁨] 네! 장미는 제가 잘 키울게요. 빵은…… 연못 오리들 줄까요?'),
        ta('호호호. 오리들도 연못에 가라앉은 건 못 먹습니다.')] },
    { id: 'tea', arc: 'house', title: '하인들의 차 시간', map: 'hall', who: ['tanaka', 'bard', 'meyrin'],
      when: s => ['tanaka', 'bard', 'meyrin'].every(id => rel(s, id) >= 30), hint: '타나카·바르도·메이린과의 친밀도 30',
      memory: '타나카 씨가 진짜 모습으로 차를 내주셨다. 삼 분 안에 마셔야 해서 다들 허둥댔고, 쿠키는 날아갔다.',
      lines: [
        ta('호호호. 세 분, 손이 비었으면 차 한 잔 하시지요.'),
        ba('타나카 씨가 진짜 모습으로 차를 내는 날이네. 오늘은 길한 날이야.'),
        me('삼 분밖에 안 되니까 서둘러 앉아야 합니다요!'),
        f('타나카 씨, 왜 평소에는 작아져 계세요?'),
        ta('호호호. 기운을 아끼는 겁니다. 이 저택에서 오래 일하려면 그것이 요령이지요.'),
        ba('[놀람] 잠깐, 1분밖에 안 남았어. 메이린, 쿠키!'),
        me('[당황] 쿠, 쿠키 접시가…… 아앗!'),
        f('[놀람] 쿠키가 날아가요!'),
        ta('호호호. 쿠키는 제 찻잔에 들어왔습니다. 호호…… 호.'),
        ba('[놀람] 아, 줄어들었어.'),
        f('타나카 씨, 찻잔은 제가 들게요!')] },

    /* ───────── 가까워진 사이: 친밀도 20(첫 장면)과 100(마지막 장면) ───────── */
    { id: 'seb20', arc: 'heart', title: '장갑 속의 흙', map: 'garden', who: ['sebastian'], when: s => rel(s, 'sebastian') >= 20, hint: '세바스찬과의 친밀도 20',
      memory: '손톱 밑에 흙이 들어갔다. 세바스찬 씨가 장갑 끝이 다 터진 걸 보시고 새로 꺼내 주셨다.',
      lines: [se('피니, 손 좀 보여 주시겠어요?'), f('손이요? 왜요?'), se('장갑을 끼고 일했을 텐데 손톱 밑까지 흙이 들어갔군요.'), f('[당황] 앗, 죄송해요! 씻고 올게요!'), se('장갑부터 새로 드리죠. 손가락 끝이 다 터졌군요.'), f('네!')] },
    { id: 'seb100', arc: 'heart', title: '집사의 합격점', map: 'garden', who: ['sebastian'], need: ['seb20'], when: s => rel(s, 'sebastian') >= 100, hint: '세바스찬과의 친밀도 100',
      memory: '세바스찬 씨가 정원을 한 바퀴 돌아보시고 수고했다고 하셨다. 창틀에 있는 세바스찬 씨 화분도 멀쩡하다!',
      lines: [se('피니, 방금 정원을 한 바퀴 돌아봤습니다.'), f('[당황] 어…… 뭐 망가진 데가 있었어요?'), se('없더군요. 울타리도, 창틀도 전부 멀쩡했습니다.'), f('[놀람] 정말요? 창틀도요?'),
        se('네. 창틀에 놓아둔 제 화분까지요.'), f('[기쁨] 우와~ 저 칭찬받은 거예요?'), se('[기쁨] 그럼요. 수고하셨습니다, 피니.')] },
    { id: 'bard20', arc: 'heart', title: '새참', map: 'hall', who: ['bard'], when: s => rel(s, 'bard') >= 20, hint: '바르도와의 친밀도 20', items: { bread: 1 },
      memory: '바르도 씨가 샌드위치를 주셨다. 두꺼운 쪽은 내 몫이라고 하셨다.',
      lines: [ba('어이 피니, 이거 먹고 가.'), f('[기쁨] 샌드위치다! 바르도 씨가 만든 거예요?'), ba('그래. 네가 한 손으로 들고 먹기 좋게 종이도 감아 놨어.'), f('[기쁨] 맛있어요! ……바르도 씨 건 왜 이렇게 얇아요?'), ba('내 건 아까 하나 먹었거든. 두꺼운 쪽은 네가 먹어.')] },
    { id: 'bard100', arc: 'heart', title: '주방장의 자리', map: 'hall', who: ['bard'], need: ['bard20'], when: s => rel(s, 'bard') >= 100, hint: '바르도와의 친밀도 100',
      memory: '바르도 씨가 저녁 메뉴를 정하기 전에 내 밭부터 살펴보셨다. 호박이 좋다고 했더니 저녁이 전부 호박이다!',
      lines: [
        ba('피니, 이리 와 봐. 저녁에 뭘 낼지 정하는 중이야.'),
        f('오늘은 뭘로 하실 건데요?'),
        ba('늘 하던 대로 네 밭부터 살펴봐야지. 요즘 뭐가 제일 좋아?'),
        f('[기쁨] 호박이요! 리크도 달아요.'),
        ba('[기쁨] 그럼 오늘은 호박이야. 호박 수프, 호박 파이, 호박 구이.'),
        f('[놀람] 전부 호박이에요?'),
        ba('수프랑 파이는 세바스찬이, 구이는 내가 맡을 거야. 넌 뭘 맡을래?'),
        f('저는요? 시식이요!'),
        ba('[기쁨] 하하, 그럴 줄 알았어. 그럼 저녁 늦지 마라, 정원사!')] },
    { id: 'mey20', arc: 'heart', title: '양동이', map: 'hall', who: ['meyrin'], when: s => rel(s, 'meyrin') >= 20, hint: '메이린과의 친밀도 20',
      memory: '넘어지는 메이린 씨를 잡았다. 양동이 물은 내가 다 뒤집어썼다. 수건이 어디 있는지는 메이린 씨도 몰랐다.',
      lines: [me('피, 피니! 거기 서 계십시오요! 바닥이 미끄럽…… 꺄악!'), f('잡았다! 메이린 씨, 괜찮아요?'), me('[당황] 괜찮습니다요! 양동이도 무사합니다요. 물은…… 피니가 다 맞으셨습니다요.'), f('괜찮아요! 어차피 밭에서 젖을 거였어요.'), me('[놀람] 수건을 가져오겠습니다요! ……수건이 어디 있었습니까요?')] },
    { id: 'mey100', arc: 'heart', title: '깨지지 않은 날', map: 'hall', who: ['meyrin'], need: ['mey20'], when: s => rel(s, 'meyrin') >= 100, hint: '메이린과의 친밀도 100',
      memory: '메이린 씨가 하루 종일 접시를 한 장도 안 깼다. 내가 모종을 옮기는 걸 보고 따라 했다고 한다. 찻잔은 접시가 아니다.',
      lines: [me('[기쁨] 피니, 들어 보십시오요! 오늘 접시를 한 장도 안 깼습니다요!'), f('[놀람] 우와~ 하루 종일요?'), me('[기쁨] 하루 종일입니다요! 세바스찬 씨도 놀라셨습니다요.'), f('어떻게 한 거예요?'),
        me('피니가 모종을 옮길 때 살살 잡으시잖습니까요. 그걸 따라 했습니다요.'), f('제 걸요? 헤헤, 저도 세바스찬 씨한테 배운 건데요.'), me('[놀람] 그럼 저희는 같은 걸 배운 겁니다요! ……아앗!'), f('방금 무슨 소리예요?'), me('[당황] 차, 찻잔입니다요! 찻잔은 접시가 아니니까 괜찮습니다요!')] },
    { id: 'tan20', arc: 'heart', title: '찻잔 하나 더', map: 'garden', who: ['tanaka'], when: s => rel(s, 'tanaka') >= 20, hint: '타나카와의 친밀도 20',
      memory: '타나카 씨가 내 찻잔을 가져다 두셨다. 깨뜨릴까 봐 가장 두꺼운 것으로 고르셨다고 한다.',
      lines: [ta('호호호. 피니 군, 오늘은 찻잔을 두 개 가져왔습니다.'), f('두 개요? 누가 또 와요?'), ta('호호호. 하나는 피니 군 것입니다. 일하다 목이 마르면 드세요.'), f('[당황] 제 거예요? 깨뜨리면 어떡하죠…….'), ta('호호호. 그래서 제일 두꺼운 것으로 골랐습니다.')] },
    { id: 'tan100', arc: 'heart', title: '선대의 열쇠', map: 'garden', who: ['tanaka'], need: ['tan20'], when: s => rel(s, 'tanaka') >= 100, hint: '타나카와의 친밀도 100',
      memory: '선대 때 정원 창고의 열쇠를 받았다. 지금은 아무것도 열리지 않지만 정원사가 갖고 있는 거라고 하셨다.',
      lines: [ta('호호호. 피니 군, 이것을 받으세요.'), f('열쇠예요? 엄청 오래된 것 같은데요.'), ta('호호호. 예전 정원 창고의 열쇠입니다. 정원사가 바뀔 때마다 집사가 건네주던 것이지요.'), f('근데 창고는 새로 지었잖아요.'),
        ta('호호호. 맞습니다. 이제는 아무것도 열리지 않습니다. 그래도 정원사가 갖고 있는 물건입니다.'), f('[기쁨] ……잘 간직할게요. 안 구부러지게요!'), ta('호호호. 부탁합니다.')] },
    { id: 'ciel20', arc: 'heart', title: '창문 아래', map: 'garden', who: ['ciel'], when: s => rel(s, 'ciel') >= 20, hint: '시엘과의 친밀도 20',
      memory: '도련님이 바이올린으로 켜시던 곡을 흥얼거리다 한 군데 틀렸다. 점심 먹고 연주실에서 가르쳐 주신다고 하셨다.',
      lines: [ci('피니.'), f('도련님! 위에서 부르셨어요?'), ci('방금 흥얼거리던 곡 말이야. 어디서 배웠어?'), f('[놀람] 도련님이 바이올린 켜실 때 들었어요! ……혹시 제가 틀렸어요?'), ci('한 군데. 점심 먹고 연주실로 와. 내가 가르쳐 주지.')] },
    { id: 'ciel100', arc: 'heart', title: '정원에 내려온 날', map: 'garden', who: ['ciel'], need: ['ciel20'], when: s => rel(s, 'ciel') >= 100, hint: '시엘과의 친밀도 100',
      memory: '도련님이 밭을 보러 오셨다. 내년 봄에 제일 먼저 피는 꽃은 서재에 가져다드리기로 했다.',
      lines: [ci('피니. 밭 좀 보여 줘.'), f('[놀람] 도련님이 직접 내려오셨어요? 신발에 흙 묻어요!'), ci('묻으면 세바스찬이 닦겠지. 이건 순무고, 저건 뭐야?'), f('리크예요! 겨울에 달아져요. 이쪽은 내년에 필 구근이고요.'),
        ci('내년 것까지 심어 놨어?'), f('[기쁨] 네! 저 여기 계속 있을 거니까요.'), ci('그럼 내년 봄에 제일 먼저 피는 꽃은 내 서재에 가져다줘.'), f('[기쁨] 네! 그럼 창가에 놓을 꽃병부터 골라 둘게요!')] },

    /* ───────── 이듬해의 정원 ───────── */
    { id: 'under_warrant', arc: 'after', title: '인증서 아래', map: 'hall2', who: ['ciel', 'sebastian'],
      when: s => ended(s) && s.day > ended(s), hint: '엔딩을 본 다음 날 이후',
      memory: '인증서가 걸리고 주문도 밤손님도 늘었다. 밭이 넓어진 것과 같다. 더 일찍 일어나면 된다.',
      lines: [
        ci('워런트를 걸고 나서 주문서가 세 배로 늘었어. 상회 쪽은 비명을 지르고 있지.'),
        f('[기쁨] 와! 그럼 더 많이 심으면 되겠네요!'),
        ci('뒷숲으로 찾아오는 손님도 늘었더군. 왕실 납품처라니까 별 녀석들이 다 꼬여.'),
        se('지난주만 해도 견본 상자에 손을 대려던 자가 둘 있었습니다. 둘 다 정문까지 가지 못했습니다만.'),
        f('……이름이 커지면 지킬 것도 커지는 거네요.'),
        ci('그래. 그만두고 싶어?'),
        f('아니요! 밭이 넓어진 거랑 같잖아요. 넓어지면 더 일찍 일어나면 돼요.'),
        ci('[기쁨] 하. 그 계산법은 마음에 드네. 세바스찬, 정원 예산을 다시 짜.'),
        se('예, 도련님. 피니, 매주 들어오는 왕실 주문은 지금까지처럼 제가 전하겠습니다.')] },
    { id: 'letters', arc: 'after', title: '정원사의 글씨', map: 'hall2', who: ['ciel', 'sebastian'], need: ['under_warrant'],
      when: s => seals(s) >= 1, hint: '왕실 주문을 1번 납품',
      memory: '도련님과 왕실에 낼 서명을 연습했다. 종이는 다섯 장이나 썼는데 내 이름은 아직도 칸보다 크다.',
      lines: [
        ci('피니, 이 보고서는 누가 썼지?'),
        f('제가 썼어요! 수확량도 품종별로 나눠서 적었어요.'),
        ci('[놀람] 그런데 딸기 밑에 이건 뭐야? 지렁이?'),
        f('[당황] ……제 서명인데요, 도련님.'),
        ci('왕실에 올릴 기록이야. 네 서명은 이 칸에 해.'),
        se('제가 견본을 써 드리겠습니다.'),
        ci('내가 가르치지. 세바스찬, 잉크 좀 더 가져와.'),
        f('[당황] 도련님이 직접요? 그럼 종이를 좀 더 가져올까요?'),
        ci('앉아. 첫 글자부터 반으로 줄여 봐.'),
        f('네! ……도련님, 벌써 칸이 다 찼어요.'),
        se('후후. 도련님께서 가르치는 쪽이 되시다니요.'),
        ci('세바스찬, 칸이 좀 더 큰 장부는 없어?')] },
    { id: 'second_spring', arc: 'after', title: '두 번째 봄', map: 'garden', who: ['meyrin', 'bard', 'tanaka', 'ciel', 'sebastian'], need: ['bulbs'],
      when: s => season(s).year >= 2 && season(s).index === 0, hint: '「내년의 구근」을 본 뒤 · 2년째 봄',
      memory: '구근 서른 송이가 전부 피었다. 다 같이 꽃 앞에서 차를 마셨다.',
      lines: [
        f('[기쁨] 폈다……. 폈어요! 서른 송이 전부요!'),
        me('[기쁨] 정말입니다요! 표지의 그림이랑 똑같습니다요. 이번에는 꽃으로 보입니다요!'),
        ba('겨울 내내 맨땅만 들여다보더니. 잘 참았어, 피니. ……근데 이거 먹는 거야?'),
        me('[놀람] 먹으면 안 됩니다요!'),
        ta('호호호. 약속대로 차를 내오지요.'),
        ci('서른 송이라더니 정말이군. 저 멀리서도 보이던데.'),
        f('[기쁨] 도련님! 보러 와 주셨어요!'),
        ci('약속했잖아. 내년엔 서재 창 아래에도 심어 줘.'),
        f('[기쁨] 네! 내년에도, 그 다음 해에도 심을게요!'),
        se('그럼 다들 앉으시죠. 오늘은 피니가 가꾼 꽃 앞에서 차를 들겠습니다.')] },
    { id: 'name_label', arc: 'after', title: '라벨의 이름', map: 'hall2', who: ['ciel', 'sebastian'], need: ['letters'],
      when: s => seals(s) >= 3, hint: '왕실 문장 3개', gold: 1500,
      memory: '상회의 견본 라벨에 재배자 이름으로 내 이름이 들어간다. N 하나가 거꾸로 됐는데 세바스찬 씨가 그대로 두자고 했다.',
      lines: [
        ci('왕실 문장이 세 번 찍혔어. 상회에서 견본 라벨을 새로 찍겠대.'),
        se('시안입니다. ‘팬텀 사 · 팬텀하이브 저택 정원 재배’.'),
        ci('한 줄이 비어. 재배자 이름을 넣어.'),
        f('[놀람] 재배자요? 거기에는 도련님 이름이 들어가는 거 아니에요?'),
        ci('난 순무를 뽑아 본 적도 없어. 네가 서명해.'),
        f('[기쁨] 이번에는 칸 안에 딱 맞춰 썼어요! 보세요, 도련님!'),
        ci('[놀람] ……왜 N 하나가 거꾸로야?'),
        f('[당황] 앗! 거꾸로 쓰면 더 눈에 띌 것 같아서…….'),
        se('[기쁨] 그대로 두시죠. 눈에 잘 띄는군요.'),
        ci('[당황] ……인쇄소에 넘겨, 세바스찬.')] }
  ];
  const BY = Object.fromEntries(SCENES.map(x => [x.id, x]));

  const state = s => { const c = ensure(s); if (!rec(c.tale)) c.tale = {}; const t = c.tale; if (!rec(t.seen)) t.seen = {}; if (!rec(t.deferred)) t.deferred = {}; return t; };
  const seen = (s, id) => num(state(s).seen[id]);
  const open = (s, x) => !seen(s, x.id) && (x.need || []).every(id => seen(s, id));
  const ready = (s, x) => !x.lesson && open(s, x) && !!x.when(s);
  // lead: 이 장면을 머리 위 「…」로 알릴 사람(who의 첫 사람). 주 단위 장면과 주인공이 없는 장면은 없다.
  const leadOf = x => x.arc === 'week' ? '' : x.who?.[0] || '';
  const pack = (x, replay) => ({ id: x.id, title: x.title, npc: x.lines.find(l => l.speaker !== 'finnian').speaker, lines: x.lines, replay, lead: leadOf(x) });

  // 장면은 주인공(who의 첫 사람)이 지금 있는 곳에서 열린다. 주인공이 없는 장면만 정해 둔 장소에서 열린다.
  const leadHere = (s, id) => (F.MAPS[s.mapId]?.objects || []).some(o => o.kind === 'npc' && o.id === id) || (s.content?.social?.party || []).some(p => p.id === id && p.day === s.day);
  const here = (s, x) => x.arc === 'week' ? x.map === s.mapId : x.who?.length ? leadHere(s, x.who[0]) : Array.isArray(x.map) ? x.map.includes(s.mapId) : x.map === s.mapId;
  // 첫 제압 보고는 같은 날의 수업이나 다른 이야기와 별개다. 직접 미룬 경우에만 자동 진행을 멈춘다.
  function firstReport(s) {
    const t=state(s);
    if(t.seen.uninvited || t.deferred.uninvited===s.day || !ready(s,BY.uninvited))return null;
    return here(s,BY.uninvited) ? pack(BY.uninvited,false) : null;
  }
  function poll(s) {
    const t = state(s);
    if (!s.flags?.introSeen && s.day < 2) return null;
    const report=firstReport(s);
    if(report)return report;
    const x = SCENES.find(x => x.id!=='uninvited' && t.deferred[x.id]!==s.day && here(s, x) && ready(s, x));
    return x ? pack(x, false) : null;
  }
  // 말을 걸었을 때 이 사람이 열 장면(game.js가 「…」 말풍선과 재생에 쓴다).
  function pendingFor(s, npc) {
    if (!npc || (!s.flags?.introSeen && s.day < 2)) return null;
    const t = state(s), r = firstReport(s); if (r && r.lead === npc) return r;
    const x = SCENES.find(x => x.id !== 'uninvited' && leadOf(x) === npc && t.deferred[x.id] !== s.day && here(s, x) && ready(s, x));
    return x ? pack(x, false) : null;
  }
  function start(s, id, replay) { const x = BY[id]; if (!x) return null; if (replay) return seen(s, id) ? pack(x, true) : null; return here(s, x) && ready(s, x) ? pack(x, false) : null; }
  function finish(s, id) {
    const x = BY[id], t = state(s); if (!x || t.seen[id]) return '';
    t.seen[id] = s.day; delete t.deferred[id];
    for (const who of x.credit || x.who) if (who in (s.relationships || {})) { G.relBonus?.(s, who, 1.5); s.relationships[who] = (+s.relationships[who] || 0) + 1.5; }   // 하트 이벤트 한 번 = 50점
    if (x.gold) s.gold += x.gold;
    const got = Object.entries(x.items || {}).filter(([id, n]) => F.ITEMS[id] && F.addItem(s, id, n)).map(([id, n]) => `${F.ITEMS[id].name} ${n}개`);
    if (x.recipe && F.RECIPES[x.recipe]) { if (!s.content.recipes || typeof s.content.recipes !== 'object') s.content.recipes = {}; if (!s.content.recipes[x.recipe]) { s.content.recipes[x.recipe] = s.day; got.push(`조리법 ‘${F.ITEMS[x.recipe].name}’`); } }
    remember(s, x.title, x.memory); F.save(s);
    return [`수첩에 적었습니다 · ${x.title}`, x.gold ? `수당 ${window.coin(x.gold)}` : '', got.join(', '), x.toast || ''].filter(Boolean).join(' · ');
  }
  // 강의와 수첩 회상은 같은 대사를 쓴다. 다시 읽어도 관계도나 일지는 중복 지급하지 않는다.
  function lessonScene(s, lesson) {
    const x = SCENES.find(x => x.lesson === lesson);
    return x && !seen(s, x.id) ? pack(x, false) : null;
  }
  function defer(s,id) { if(!Object.hasOwn(BY,id))return; state(s).deferred[id] = s.day; F.save(s); }

  function tab(s) {
    const visible = SCENES.filter(x => !x.lesson || seen(s, x.id) || (window.GardenTutorial?.guiding(s) && !s.tutorial.seen?.[x.lesson]));
    const total = visible.filter(x => seen(s, x.id)).length;
    const arcs = ARCS.map(([arc, name, blurb]) => {
      const list = visible.filter(x => x.arc === arc), done = list.filter(x => seen(s, x.id)).length;
      const cards = list.map(x => {
        const d = seen(s, x.id), can = open(s, x), here = can && ready(s, x);
        if (d) return `<article class="list-card story-chapter completed"><div class="row"><h3>${esc(x.title)}</h3><span class="tag complete">${d}일째</span></div><p>${esc(x.memory)}</p><button data-tale-replay="${x.id}">다시 보기</button></article>`;
        if (x.lesson) return `<article class="list-card story-chapter"><div class="row"><h3>${esc(x.title)}</h3><span class="tag">${esc(x.hint)}</span></div></article>`;
        if (!can) return '';   // 아직 열리지 않은 다음 이야기는 보여 주지 않는다(스포일러 방지)
        if(x.id==='uninvited' && here){
          const present=leadHere(s,'sebastian');
          return `<article class="list-card story-chapter"><div class="row"><h3>${esc(x.title)}</h3><span class="tag complete">침입자 제압 완료</span></div><p>세바스찬에게 돌아가 보고하세요.</p>${present?'<button data-tale-open="uninvited">보고하기</button>':''}</article>`;
        }
        return `<article class="list-card story-chapter"><div class="row"><h3>${esc(x.title)}</h3><span class="tag ${here ? 'complete' : ''}">${here ? (x.who?.length ? WHO[x.who[0]] + josaW(x.who[0]) + ' 있는 곳에서 열림' : MAPS[[].concat(x.map)[0]] + '에서 열림') : '준비 중'}</span></div><p>${esc(x.hint)}</p></article>`;
      }).join('');
      return `<section class="tale-arc"><div class="notice"><h3>${name} <small>${done} / ${list.length}</small></h3></div>${cards}</section>`;
    }).join('');
    return `<section class="story-journal tale-notes"><div class="notice"><h3>피니의 수첩</h3><strong>적은 일 ${total} / ${visible.length}</strong></div>${arcs}</section>`;
  }

  G.extend({
    ensure(c) { if (!rec(c.tale)) c.tale = {}; if (!rec(c.tale.seen)) c.tale.seen = {}; },
    tabs: { tale: tab }
  });
  G.FOES = FOES;
  window.GardenTale = { pendingFor, firstReport, poll, start, finish, lessonScene, defer, SCENES, ARCS, seen };
})();
