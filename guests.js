// 인물 확장 1.9: 풋맨 스네이크, 방문객 9명, 본편 ‘로열 워런트’과 엔딩, 시엘의 옷 선물.
// 방문객의 친밀도와 부탁은 s.content.guests 아래에, 본편 진행은 s.content.saga 아래에 저장한다.
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent, H = G._;
  const { I, R, num, rec, ok, fail, josa, ensure, grant, remember, has, spend, costText, season, esc, count, T } = H;
  const pick = (list, n) => list[n % list.length];

  /* ---------------- 새 요리 ---------------- */
  H.add('food', [
    ['curry', '카레', '🍛', '#c98a2b', 260, { hp: 70, rp: 70 }, '체력 70 · 기력 70 회복. 아그니에게 배운 채소 카레입니다.'],
    ['curry_bun', '카레빵', '🥯', '#b9772a', 380, { hp: 60, rp: 90 }, '체력 60 · 기력 90 회복. 카레를 빵 반죽에 싸서 튀긴 팬텀 사의 명물입니다.'],
    ['chai', '짜이', '🍵', '#c8a070', 150, { hp: 15, rp: 70 }, '체력 15 · 기력 70 회복. 우유에 찻잎을 넣고 끓인 달콤한 차입니다.']
  ]);
  for (const [id, ingredients, priceWeight] of [['curry', { potato: 1, carrot: 1, herb: 1 }, 4], ['curry_bun', { curry: 1, bread: 1 }, 3], ['chai', { milk: 1, tea: 1 }, 2]])
    R[id] = { id, name: I[id].name, ingredients, output: { [id]: 1 }, rp: F.ACTION_RP, priceWeight, description: `체력 ${I[id].hp} · 기력 ${I[id].rp} 회복`, learn: { teacher: 'agni', need: [], when: () => false, hint: '아그니에게 배움', line: '' } };

  /* ---------------- 인물 ---------------- */
  // when: 14일 주기 안의 방문일(day % 14). hours: 머무는 시간(분). at: 맑은 날 자리, rain: 비 오는 날 자리.
  const GUESTS = {
    snake: { name: '스네이크', role: '풋맨', resident: true,
      style: { skin: '#e6d3c0', hair: '#d9dcd6', hairLight: '#f1f3ee', coat: '#2f3a3c', coatLight: '#4c5a5c', pants: '#222b2d', height: 47 },
      hello: ['……어서 와, 라고 에밀리가 말했어.', '오늘도 흙냄새가 난다, 라고 오스카가 말했어.', '……피니, 좋은 아침이야, 라고 워즈워스가 말했어.'],
      chat: ['밭의 흙이 따뜻해도 이랑에서는 자면 안 돼, 라고 괴테가 말했어.', '스마일이 여기 있어도 된다고 했어. 앞으로 일은 제대로 할게, 라고 와일드가 말했어.', '피니는 뱀을 봐도 소리를 안 질러서 좋다, 라고 브론테가 말했어.',
        '세바스찬은 뱀들이 복도에 나오면 눈빛만으로 들여보내, 라고 와일드가 말했어.',
        '손님이 오면 숨으래. 우린 그거 하나는 잘해, 라고 키츠가 말했어.',
        '메이린은 안경을 쓰면 아무것도 못 본대. 그런데 접시는 꼭 보고 떨어뜨려, 라고 오스카가 말했어.',
        '메이린이 우릴 보고 소리를 지르더니 뱀한테도 사과했어, 라고 에밀리가 말했어.',
        '바르도는 스네이크 몫을 따로 챙겨 둬. 늦게 와도 따뜻해, 라고 단이 말했어.',
        '바르도가 담배를 물고 뱀들한테 인사했어. 연기 때문에 키츠가 기침했어, 라고 워즈워스가 말했어.',
        '타나카 씨가 차를 한 모금 마실 때마다 조금씩 커지는 것 같아, 라고 괴테가 말했어.',
        '타나카 씨는 뱀들 이름을 하나도 안 틀렸어, 라고 브론테가 말했어.',
        '스마일이 뱀을 쓰다듬었어. 이름하고 달리 웃지는 않았어, 라고 오스카가 말했어.',
        '스마일이 공부하니까 방 앞에서는 조용히 걸어 줘, 라고 에밀리가 말했어.',
        '피니랑 메이린이랑 바르도가 모이면 시끄러워도 따뜻해, 라고 와일드가 말했어.',
        '셋이 나란히 혼나는데 스네이크는 줄을 안 서도 됐어, 라고 키츠가 말했어.'
      ],
      love: ['egg', 'large_egg', 'smoked_fish'], like: ['crucian', 'loach', 'milk', 'baked_sweet_potato'], thanks: '……선물은 스네이크 몫이야. 고마워, 라고 오스카가 말했어.',
      requests: [
        { title: '뱀들의 잠자리', want: { fiber: 18, timber: 9 }, reward: { gold: 150, items: { egg: 2 } }, ask: '온실에 뱀들이 잘 상자를 만들고 싶어. 식물 섬유와 목재를 좀 줘, 라고 키츠가 말했어.', done: '……따뜻해. 피니, 고마워, 라고 오스카가 말했어.' },
        { title: '달걀을 좋아하는 녀석', want: { egg: 9 }, reward: { gold: 200 }, ask: '달걀을 먹고 싶대. ……아홉 개, 라고 오스카가 말했어.', done: '한입에 삼켰어. ……맛있다, 라고 오스카가 말했어.' }],
      bonds: [
        { rel: 30, title: '풋맨의 이름표', reward: { gold: 200 }, memory: '스네이크 씨가 세바스찬 씨에게 받은 이름표를 보여 줬다. 스네이크 씨도 뱀들도 우리 식구다.', lines: [
          'snake|피니, 풋맨 스네이크라고 적힌 이름표를 받았어, 라고 키츠가 말했어.', '피니안|[기쁨] 와, 멋져요! 저도 처음 정원사 모자를 받았을 때 하루 종일 쓰고 잤어요!',
          'snake|……여기 사람들은 뱀이랑 같이 있어도 아무 말 안 해, 라고 에밀리가 말했어.', '피니안|당연하죠. 스네이크 씨도 에밀리도 저희 식구잖아요!', 'snake|[기쁨] ……식구. 좋은 말이네, 라고 에밀리가 말했어.'] },
        { rel: 60, title: '뱀이 지키는 밭', reward: { gold: 300 }, guard: true, memory: '오늘 밤부터 워즈워스와 단이 밭을 돌며 쥐를 쫓아 준다. 뱀들 몫으로 달걀을 챙겨 두기로 했다.', lines: [
          'snake|피니. 밤에 밭에 쥐가 왔었어. 순무를 갉으려고 했다, 라고 단이 말했어.', '피니안|[놀람] 앗, 그래서 잎에 이빨 자국이 있었군요!',
          'snake|그래서 오늘 밤부터 워즈워스랑 단이 밭을 돌기로 했어. 쥐는 한 마리도 못 들어와, 라고 단이 말했어.', '피니안|고마워요! 그럼 뱀들 몫으로 달걀을 따로 챙겨 둘게요.', 'snake|……약속이야, 라고 와일드가 말했어.'] }] },
    edward: { name:'에드워드 미드포드', role:'엘리자베스의 오빠', when:[9], hours:[660,960], at:['grandHall','grandFoyer'], rain:['grandHall','grandFoyer'],
      style:{skin:'#f2d2b4',hair:'#d4aa62',hairLight:'#fae3a1',coat:'#262735',coatLight:'#454251',pants:'#252631',height:46},
      hello:['실례하지. 리지는 벌써 도착했어?', '정원사, 오늘은 어느 쪽에 꽃이 많이 피었어?'],
      chat:['저 웃음소리, 리지구나. 길은 안 알려 줘도 되겠어.', '리지가 네 칭찬을 하더군. 장미에 가시 하나 안 남기고 다듬어 준다면서?', '시엘한테 볼일이 있어. ……그런데 리지는 아직 안 왔어?'],
      love:['rose','white_tart'], like:['tea','strawberry','violet'], thanks:'고마워. 잘 받을게.',
      requests:[], bonds:[] },
    lizzy: { name: '엘리자베스', role: '시엘의 약혼녀', when: [2, 9], hours: [600, 1020], at: ['garden', 23.07, 20.38], rain: ['grandHall', 'reception'],
      style: { skin: '#f3d6c2', hair: '#f0cf6a', hairLight: '#f8e6a0', coat: '#e58aa6', coatLight: '#f4b9c9', pants: '#f7dfe6', height: 41 },
      hello: ['피니! 오늘은 정원도 너~무 귀여워!', '어머, 피니! 그 꽃 좀 보여 줘! 너~무 귀엽다!', '피니, 안녕! 시엘은 오늘도 서재에 있어?'],
      chat: ['이 정원에 리본을 달면 훨씬 귀여울 것 같지 않아?', '[화남] 시엘은 웃으면 귀여운데 맨날 찡그려. 피니가 간지럼이라도 태워 봐!', '피니, 어머님은 정원을 보실 때 자를 들고 오셔. 고랑은 똑바로 팠지?'],
      love: ['white_tart', 'carrot_cake', 'rose', 'violet'], like: ['strawberry', 'rosewater', 'jam', 'rose_tea', 'blueberry_jam'], thanks: '[기쁨] 꺄아, 귀여워! 고마워, 피니!',
      requests: [
        { title: '시엘의 책상 꽃', want: { violet: 6, rose: 6 }, reward: { gold: 250, items: { rose_seed: 4 } }, ask: '시엘 책상에 놓을 작은 꽃다발을 만들고 싶어. 제비꽃이랑 장미를 여섯 송이씩 구해 줄래?', done: '완벽해! 리본은 내가 묶을게. 시엘이 좋아하면 좋겠다!' },
        { title: '귀여운 간식', want: { carrot_cake: 5 }, reward: { gold: 300 }, ask: '시엘이랑 먹을 귀여운 케이크가 필요해. 당근 케이크 다섯 개, 어때?', done: '주황색이 너무 예뻐! 시엘은 단것을 좋아하니까 분명 다 먹을 거야.' }],
      bonds: [{ rel: 40, title: '가위를 쥔 손', reward: { gold: 300, items: { rose_seed: 6 } }, memory: '엘리자베스 님이 가지를 한 번에 잘라 내셨다. 도련님께는 비밀이다. 우리는 비밀이 있는 정원 친구다.', lines: [
        'lizzy|피니, 그 가지치기 가위 좀 빌려 줄래? ……이 가지, 여기서 자르면 되지?', '피니안|[기쁨] 와! 한 번에 깨끗하게 잘렸어요. 손목 쓰는 게 세바스찬 씨 같아요!',
        'lizzy|[당황] 쉿! ……시엘한테는 비밀이야. 시엘 앞에서는 지켜 주고 싶은 귀여운 약혼녀이고 싶거든.', '피니안|힘이 세도 귀여울 수 있어요! 저도 힘은 세지만 꽃을 좋아하잖아요.', 'lizzy|……후후, 그러네. 고마워, 피니. 우리 둘 다 비밀이 있는 정원 친구네.'] }] },
    frances: { name: '미드포드 후작부인', role: '시엘의 고모', when: [2], hours: [600, 900], at: ['garden', 20.6, 15.3], rain: ['grandHall', 'musicRoom'],
      style: { skin: '#ecd2bd', hair: '#e9d28a', hairLight: '#f4e6b4', coat: '#3f5a4a', coatLight: '#5f7c69', pants: '#33483c', height: 50 },
      hello: ['정원사인가. 등을 펴라.', '팬텀하이브의 정원이 흐트러지지 않았는지 보러 왔다.', '인사는 짧게. 손은 일을 계속하도록.'],
      chat: ['밭고랑이 곧군. 곧은 고랑은 곧은 마음에서 나오는 법이지.', '시엘은 당주야. 당주 식탁에 오르는 건 무엇이든 최고여야 해.', '사냥철에는 이 숲도 쓸 만하겠어. 침입자 따위가 드나들게 두지 마라.'],
      love: ['aged_cheese', 'smoked_fish', 'winter_stew'], like: ['leek', 'potato', 'mushroom', 'grilled_fish'], thanks: '……받아 두지. 성의는 인정하마.',
      requests: [{ title: '사냥 오찬', want: { smoked_fish: 6, mushroom_skewer: 5 }, reward: { gold: 400 }, ask: '사냥 오찬에 낼 것을 준비해라. 훈제 생선 여섯, 버섯 꼬치 다섯. 꾸밈은 필요 없어.', done: '간이 과하지 않군. 합격이야.' }],
      bonds: [{ rel: 40, title: '후작부인의 합격점', need: s => Object.keys(ensure(s).bundles.done).length >= 2, hint: '납품 목록 2개 완료', reward: { gold: 500 }, memory: '후작부인께서 나를 팬텀하이브의 정원사로 인정하셨다. 머리카락은 여전히 흐트러져 있다고 하셨지만.', lines: [
        'frances|정원사. 저택 창가와 선반이 네 밭에서 난 것으로 채워졌더군.', '피니안|네! 납품 목록을 하나씩 채우고 있어요.',
        'frances|머리카락은 여전히 흐트러져 있지만…… 일은 흐트러지지 않았어.', 'frances|팬텀하이브의 정원사로 인정하지. 시엘을 잘 부탁한다.'] }] },
    soma: { name: '소마', role: '벵골의 왕자', when: [4, 11], hours: [600, 1080], at: ['garden', 24.4, 16.7], rain: ['grandHall', 'dining'],
      style: { skin: '#b9825a', hair: '#5a3f7a', hairLight: '#7b5ea0', coat: '#e7d8b0', coatLight: '#f6ecd0', pants: '#d9b24a', height: 46 },
      hello: ['오, 피니! 오늘은 뭐 캤어?', '피니! 나 놀러 왔어!', '시엘은 또 일해? 진짜 재미없는 녀석이라니까.'],
      chat: ['영국 겨울은 너무 추워! 그래도 여기 온실은 벵골 같아서 좋아.', '아그니의 카레는 세계 최고야. 너도 먹어 보면 알 거야!', '[놀람] 나도 밭 좀 갈아 볼래! ……괭이가 생각보다 무겁네.'],
      love: ['curry', 'curry_bun'], like: ['tomato', 'potato', 'apple', 'corn', 'chai'], thanks: '[기쁨] 오, 나 주는 거야? 고마워, 피니!',
      requests: [{ title: '왕자의 밭 체험', want: { turnip: 15 }, reward: { gold: 250 }, ask: '시엘한테 내가 직접 뽑았다고 자랑하고 싶어! 순무 열다섯 개만 갖다줄래?', done: '하하하! 이거 내가 뽑은 순무야! ……라고 해도 되지?' }],
      bonds: [{ rel: 40, title: '왕자의 화분', reward: { gold: 300, items: { tomato_seed: 4 } }, memory: '소마 님이 벵골에서 가져온 씨앗을 화분에 심으셨다. 매주 보러 오시겠다고 한다.', lines: [
        'soma|피니! 나도 화분 하나 줘. 벵골에서 가져온 씨앗 심어 볼래.', '피니안|좋아요! 흙은 이만큼 담고, 물은 손가락 한 마디만큼 주세요.',
        'soma|[당황] ……싹 안 나면 어떡하지. 나 뭘 직접 해 본 적이 별로 없거든.', '피니안|매일 들여다보면 꼭 나와요. 저도 처음에는 순무 하나 못 키웠는걸요.', 'soma|[기쁨] 그렇구나! 그럼 매주 보러 올게. 내 화분 잘 부탁해, 피니!'] }] },
    agni: { name: '아그니', role: '소마의 집사', when: [4, 11], hours: [600, 1080], at: ['hall', 'kitchen'], rain: ['hall', 'kitchen'],
      style: { skin: '#a87650', hair: '#e8e6e0', hairLight: '#f6f5f1', coat: '#2f6a4f', coatLight: '#4f8c6f', pants: '#e6e0cc', height: 52 },
      hello: ['나마스테, 피니안 님. 오늘도 좋은 흙냄새가 납니다.', '피니안 님, 소마 님이 폐를 끼치고 있지는 않습니까?', '오늘도 신께서 이 밭을 굽어보고 계십니다.'],
      chat: ['향신료는 볶는 순서가 맛을 정합니다. 밭일의 순서와 같지요.', '바르도 님께서는 소마 님이 오실 때마다 제 몫의 앞치마까지 꺼내 두십니다.', '소마 님께서는 이곳에 오시면 잘 웃으십니다. 그리고 잘 드십니다. 아주 잘.'],
      love: ['tomato', 'potato', 'dried_herb'], like: ['carrot', 'spinach', 'milk', 'corn', 'herb'], thanks: '이런 귀한 것을. 감사히 받겠습니다, 피니안 님.',
      requests: [{ title: '모자란 향신 채소', want: { dried_herb: 6, tomato: 9 }, reward: { gold: 300 }, ask: '오늘 카레에 넣을 허브와 토마토가 조금 모자랍니다. 나누어 주실 수 있겠습니까?', done: '덕분에 소마 님께 따뜻한 카레를 올릴 수 있겠습니다.' }],
      bonds: [{ rel: 40, title: '한 잔의 짜이', reward: { recipe: 'chai' }, memory: '아그니 씨에게 짜이 끓이는 법을 배웠다. 우유를 먼저 끓이고, 찻잎은 불을 줄인 뒤에 넣는다.', lines: [
        'agni|피니안 님, 우유와 찻잎이 있으시다면 짜이를 끓여 드리겠습니다.', '피니안|짜이요? 달콤하고 매운 냄새가 나요!',
        'agni|우유를 먼저 끓이고, 찻잎은 불을 줄인 뒤에 넣습니다. 서두르면 쓴맛이 납니다.', 'agni|밭일로 지친 날에 드십시오. 만드는 법은 여기에 적어 두었습니다.'] }] },
    phipps: { name: '찰스 핍스', role: '여왕의 집사', when: [6, 13], hours: [720, 1020], at: ['grandHall', 'grandFoyer'], rain: ['grandHall', 'grandFoyer'], gate: s => (s.content?.saga ?? saga(s)).stage >= 3,
      style: { skin: '#ead6c6', hair: '#e9e9e4', hairLight: '#f7f7f3', coat: '#f1f1ec', coatLight: '#ffffff', pants: '#e2e2dc', height: 54 },
      hello: ['……여왕 폐하의 서신을 가지고 왔다.', '울타리 못이 하나 헐거웠다. 고쳐 두었다.', '……실례한다.'],
      chat: ['그레이가 주방을 비웠다면 미리 사과해 두지.', '폐하께서는 정원 산책을 즐기신다. 꽃 이름을 모두 외우고 계시지.', '작업복 소매가 터졌더군. ……꿰매 두었다. 병아리 자수는 덤이다.'],
      love: ['rose_tea', 'dried_herb', 'rose'], like: ['tea', 'violet', 'egg'], thanks: '……정중히 받겠다.',
      requests: [{ title: '폐하의 향 견본', want: { rosewater: 5, rose_tea: 6 }, reward: { gold: 400 }, ask: '폐하께 올릴 견본을 추린다. 장미수 다섯 병과 장미 꽃잎차 여섯 잔 분량을 부탁한다.', done: '향이 과하지 않다. 폐하께서 기뻐하실 것이다.' }],
      bonds: [{ rel: 40, title: '병아리 자수', reward: { gold: 300 }, memory: '핍스 씨가 해진 장갑에 가죽을 덧대 주셨다. 손등에는 병아리 자수가 있다.', lines: [
        'phipps|소년. 장갑을 내놓아라.', '피니안|네? 아, 손가락 끝이 다 해졌어요. 힘 조절을 못 해서…….',
        'phipps|……가죽을 덧대고 두 번 박았다. 네 힘으로도 한 철은 버틸 것이다.', '피니안|[기쁨] 와, 손등에 병아리가 있어요! 감사합니다, 핍스 씨!', 'phipps|……병아리는 눈에 잘 띄어서 잃어버리기는 힘들 거다.'] }] },
    grey: { name: '찰스 그레이', role: '여왕의 집사', when: [6, 13], hours: [720, 1020], at: ['grandHall', 'dining'], rain: ['grandHall', 'dining'], gate: s => (s.content?.saga ?? saga(s)).stage >= 3,
      style: { skin: '#edd8c8', hair: '#dcdcd6', hairLight: '#f2f2ee', coat: '#ececE6', coatLight: '#ffffff', pants: '#dedede', height: 44 },
      hello: ['아~ 배고파. 정원사 군, 뭐 먹을 거 없어?', '여기 밭에서 난 건 다 맛있단 말이지. 오늘은 뭐가 익었어?', '[화남] 핍스가 또 뭘 고치고 있어. 지루해 죽겠네~.'],
      chat: ['여왕 폐하의 집사는 배가 든든해야 검이 잘 나가는 법이라고.', '이 저택 주방은 가끔 폭발하던데, 맛은 괜찮단 말이지.', '백딸기? 그거 맛있더라. 한 바구니 더 없어?'],
      love: ['fish_pie', 'apple_pie', 'carrot_cake', 'curry_bun'], like: ['jam', 'cheese', 'grilled_fish', 'pumpkin_soup', 'bread'], thanks: '[기쁨] 오, 센스 있네! 잘 먹을게~.',
      requests: [{ title: '집사의 간식', want: { apple_pie: 5, fish_pie: 3 }, reward: { gold: 450 }, ask: '돌아가는 마차에서 먹을 게 필요해. 사과 파이 다섯이랑 생선 파이 셋. 금방 되지?', done: '음~ 합격! 폐하께 이 집 주방 얘기를 좋게 해 둘게.' }],
      bonds: [{ rel: 40, title: '검과 포크', reward: { gold: 400 }, memory: '그레이 씨가 내가 던진 장작을 검으로 두 동강 냈다. 여왕 폐하의 호위로 오라고 했지만, 나는 여기 밭이 좋다.', lines: [
        'grey|정원사 군, 저 장작 좀 던져 봐. 세게.', '피니안|세게요? 진짜 세게 던지면 위험한데…… 에잇!',
        'grey|[놀람] ……오, 두 동강. 검이 안 밀렸으면 저택 벽에 구멍이 났겠는걸.', 'grey|[기쁨] 너, 정원사 그만두면 폐하 호위로 와도 되겠는데? 밥은 잘 나온단 말이지~.', '피니안|[기쁨] 저는 여기 밭이 좋아요! 밥도 여기가 제일 맛있고요!', 'grey|하하, 그건 인정. 그러면 내가 계속 먹으러 올게.'] }] },
    nina: { name: '니나 홉킨스', role: '재단사', when: [8], hours: [600, 960], at: ['grandHall', 'reception'], rain: ['grandHall', 'reception'],
      style: { skin: '#f0d4c0', hair: '#8a4a2a', hairLight: '#b06a40', coat: '#7a3f6a', coatLight: '#a8628f', pants: '#3a2a3a', height: 47 },
      hello: ['어머나, 정원사 소년! 그 반바지, 아주 훌륭한 선택이야!', '새 옷감이 들어왔어! 계절은 옷으로 맞이하는 거라고!', '미스터 딱딱이는 어디 갔지? 뭐, 없는 편이 일하기 좋지만!'],
      chat: ['백작님의 옷은 계절마다 새로 지어야 해. 성장기 소년의 치수는 매달 달라지거든!', '작업복도 옷이야. 주머니 위치 하나로 하루가 달라진다고!', '레이스와 리본은 정의야. 미스터 딱딱이는 그걸 몰라!'],
      love: ['rose', 'violet', 'rosewater'], like: ['yarn', 'wool', 'strawberry'], thanks: '어머, 영감이 솟는걸! 고마워!',
      requests: [{ title: '겨울 옷감', want: { yarn: 6 }, reward: { gold: 400 }, ask: '백작님 겨울 외투에 넣을 털실이 필요해. 이 저택 양털로 자은 것으로 여섯 타래!', done: '촉감이 훌륭해! 이건 걸작이 될 거야!' }],
      bonds: [] },
    lau: { name: '라우', role: '곤륜 상회 지사장', when: [1, 7], hours: [780, 1080], at: ['grandHall', 'reception'], rain: ['grandHall', 'reception'],
      style: { skin: '#ecd3b8', hair: '#2a2a33', hairLight: '#4a4a57', coat: '#2f6a66', coatLight: '#4f8f8a', pants: '#263c44', height: 50 },
      hello: ['이런, 정원사 군~. 오늘은 좋은 물건 있어?', '백작네 밭이 소문이 자자하던데. ……근데 무슨 소문이었더라?', '차 한 잔 얻어 마시러 왔단 말야~.'],
      chat: ['장사는 흐름을 읽는 거야. ……근데 방금 무슨 얘기 하고 있었지?', '동쪽에선 이런 흰 열매를 약으로 쓰기도 해. ……아마도 말야.', '란마오도 이 집 과자를 좋아하거든. 다음엔 같이 와야겠다~.'],
      love: ['white_strawberry', 'tea', 'rose_tea'], like: ['jam', 'pear_compote', 'apple_cordial', 'dried_mushroom'], thanks: '오, 고마워~. 대가는 다음에 치를게. 잊어버리지 않으면 말야.',
      requests: [{ title: '동쪽으로 보낼 견본', want: { dried_mushroom: 6, jam: 6 }, reward: { gold: 500 }, ask: '상하이로 보낼 견본을 꾸리는 중이거든. 말린 표고 여섯, 딸기잼 여섯이면 될 것 같은데~.', done: '좋은 물건이네. 백작한텐 내가 잘 말해 둘게. ……뭐라고 말하면 되더라?' }],
      bonds: [{ rel: 40, title: '눈을 감고 보는 것', reward: { gold: 400 }, memory: '라우 씨가 이 밭에서 제일 값진 것은 매일 물을 주는 손이라고 했다. 눈은 계속 감고 계셨다.', lines: [
        'lau|정원사 군. 이 밭에서 제일 값진 게 뭔지 알아?', '피니안|백딸기요! 아니면…… 호박? 엄청 크니까요!',
        'lau|후후. 내가 보기엔 매일 물 주는 그 손이야. 물건은 흉내 낼 수 있어도 손은 못 훔치거든~.', '피니안|라우 씨, 눈을 감고 계신데 어떻게 보셨어요?', 'lau|흠, 감고 있는 걸로 보여?'] }] }
  };
  // 키, 지도용 얼굴 중심과 자르기 크기 (1024px 초상화 기준)
  const ART = {
    edward:[78,511,320,387], snake:[84,512,185,350], grey:[72,560,190,350],
    lizzy:[66,514,322,428], frances:[82,522,264,390], soma:[79,511,269,368],
    agni:[90,501,218,370], phipps:[88,513,185,350], nina:[79,531,245,385], lau:[82,519,207,355],
    spring_coat:[66,520,270,396], summer_sailor:[66,500,296,420],
    autumn_tweed:[66,517,258,396], winter_cape:[66,511,255,405]
  };
  const sprites = new Map();
  let worn = '';
  function loadArt(key) {
    if (sprites.has(key)) return;
    const base = 'assets/' + (GUESTS[key] ? 'guest-' : 'ciel-') + key;
    const img = new Image();
    img.src = base + '-walk.webp?v=1';
    sprites.set(key,{img,h:ART[key][0],portrait:base+'-portrait.webp?v=1'});
  }
  // 새 4×4 시트를 읽는 동안에는 기존 의상의 4×2 걷기를 유지한다.
  function outfitSheet(id,action) {
    return id==='ciel' && worn ? 'life-ciel-'+worn.replace('_','-')+'-'+action : '';
  }
  function applyOutfit(s) {
    const k=s.content?.cielOutfit;
    worn=typeof k==='string' && Object.hasOwn(OUTFITS,k) && s.content.outfits?.[k]==='given' ? k : '';
    if (worn) {
      loadArt(worn);
      window.GardenAssets?.img(outfitSheet('ciel','walk'));
    }
    if (typeof document!=='undefined' && document.body?.dataset) document.body.dataset.cielOutfit=worn;
  }
  function guestSprite(id) {
    const a=sprites.get(id==='ciel'?worn:id);
    return a?.img.complete && a.img.naturalWidth ? a : null;
  }
  const ALL_NAMES = { ...F.NPC_NAMES }; for (const [id, g] of Object.entries(GUESTS)) ALL_NAMES[id] = g.name;
  // "id|대사" 형식의 줄을 대화창이 읽는 { speaker, text }로 바꾼다. "피니안|"으로 시작하는 줄은 그대로 둔다.
  const cast = lines => lines.map(l => { const m = typeof l === 'string' && /^([a-z]+)\|(.*)$/s.exec(l); return m && ALL_NAMES[m[1]] ? { speaker: m[1], text: m[2] } : l; });

  /* ---------------- 상태 ---------------- */
  function gstate(s, id) { const c = ensure(s); if (!rec(c.guests[id])) c.guests[id] = {}; const g = c.guests[id]; g.rel = Number.isFinite(+g.rel) ? +g.rel : 0; g.req = num(g.req); g.bond = num(g.bond); return g; }
  function saga(s) { const c = ensure(s); return c.saga; }
  const WEEK = ['토', '일', '월', '화', '수', '목', '금'];
  const visitDays = g => g.when.map(d => `${d >= 1 && d <= 7 ? '1·3' : '2·4'}째 주 ${WEEK[d % 7]}요일`).join(' · ');
  // 손님별 동선: [맑은 날, 비 오는 날]. 각 칸은 [지도, 방] 또는 [지도, x, y].
  const ROUTES = {
    edward: [[['grandHall','grandFoyer'], ['garden',20.6,15.3], ['hall2','study']], [['grandHall','grandFoyer'], ['grandHall', 'dining'], ['hall2','study']]],
    lizzy: [[['grandHall', 'reception'], ['garden', 23.07, 20.38], ['hall2', 'privateLounge']], [['grandHall', 'reception'], ['grandHall', 'musicRoom'], ['hall2', 'privateLounge']]],
    frances: [[['grandHall', 'grandFoyer'], ['garden', 20.6, 15.3], ['grandHall', 'dining']], [['grandHall', 'grandFoyer'], ['grandHall', 'musicRoom'], ['grandHall', 'dining']]],
    soma: [[['hall', 'kitchen'], ['garden', 24.4, 16.7], ['grandHall', 'musicRoom']], [['hall', 'kitchen'], ['grandHall', 'dining'], ['grandHall', 'musicRoom']]],
    agni: [[['hall', 'kitchen'], ['grandHall', 'dining'], ['hall', 'kitchen']], [['hall', 'kitchen'], ['grandHall', 'dining'], ['hall', 'kitchen']]],   // 아그니는 날씨와 상관없이 주방·식당 일(소마와 겹치지 않게 맞춘 동선)
    // 여왕의 집사 둘은 현관 가까운 방을 걸어서 오간다.
    phipps: [[['grandHall', 'grandFoyer'], ['grandHall', 'reception']], [['grandHall', 'grandFoyer'], ['grandHall', 'musicRoom']]],
    grey: [[['grandHall', 'dining'], ['hall', 'kitchen']], [['grandHall', 'dining'], ['grandHall', 'reception']]],
    nina: [[['grandHall', 'reception'], ['hall2', 'privateLounge'], ['grandHall', 'musicRoom']], [['grandHall', 'reception'], ['hall2', 'privateLounge'], ['grandHall', 'dining']]],
    lau: [[['grandHall', 'reception'], ['hall2', 'study'], ['grandHall', 'reception']], [['grandHall', 'reception'], ['hall2', 'study'], ['grandHall', 'musicRoom']]],
  };
  // 지도에 얼굴로 표시할 그림 조각: [그림, 전체 폭, 전체 높이, 머리 중심 x, y, 한 변].
  const HEADS = { finnian: [0, 0, .50, .245, .43], sebastian: [1, 0, .486, .277, .337], ciel: [2, 0, .454, .269, .329], meyrin: [0, 1, .483, .275, .42], bard: [1, 1, .466, .309, .30], tanaka: [2, 1, .455, .265, .37] };
  function mapFace(id) {
    const head = G.FOES?.[id]?.head;
    if (head) return ['assets/npc-' + id + '-portrait.webp?v=1', 1024, 1024, ...head];
    const key=id==='ciel'?worn:id;
    if (GUESTS[key] && ART[key]) return ['assets/guest-'+key+'-portrait.webp?v=1',1024,1024,...ART[key].slice(1)];
    if (sprites.has(key)) return [sprites.get(key).portrait,1024,1024,...ART[key].slice(1)];
    if (HEADS[id]) { const [c, r, cx, cy, size] = HEADS[id]; return ['assets/dialogue-portraits.webp?v=faces3', 2304, 1536, (c + cx) * 768, (r + cy) * 768, size * 1.22 * 768]; }
    return null;
  }
  // Paths share a trunk from the coach stop. Between two rooms walk back
  // only as far as the last common junction. Never interpolate map IDs.
  const stop = F.MAPS.forecourt.coachStop;
  const point = (map,x,y) => ({map,...(F.MAPS[map].interior ? F.hallAt(x,y,F.MAPS[map]) : {x,y})});
  function crossing(from,to) {
    const threshold = (map,dest) => {
      const p = F.MAPS[map].portals.find(v=>v.to===dest);
      return {map, x:p.x+p.w/2, y:p.y+p.h/2, portal:p.id};
    };
    return [threshold(from,to), threshold(to,from)];
  }
  const ground = (x,y) => point('hall',x,y), second = (x,y) => point('hall2',x,y);
  const north = (x,y) => point('grandHall',x,y);
  const entrance = [point('forecourt',stop.x,stop.y), point('forecourt',14,5),
    ...crossing('forecourt','grandHall'), north(724,350)];
  const banquet = [...entrance,north(724,794)];
  const drive = [...banquet,...crossing('grandHall','hall'), ground(724,362)];
  const west = [...drive,ground(588,362)];
  const landing = [...west,...crossing('hall','hall2'), second(588,358)];
  const centre = [...landing,second(724,358)];
  const corridor = [...centre, ...crossing('hall2','upperGallery'), point('upperGallery',724,564)];
  const south = [...drive,ground(724,801)];
  const outdoors = [...south,...crossing('hall','garden'),point('garden',20.7,15.3)];
  const paths = {
    reception:[...entrance,north(460,350)],
    grandFoyer:[...entrance,north(789,382)],
    kitchen:[...west,ground(460,380),ground(405,378)],
    dining:[...banquet,north(469,794)],
    musicRoom:[...entrance,north(950,350)],
    privateLounge:[...centre,second(724,546),second(330,546),second(330,790)],
    study:[...landing,second(475,355)],
    linenRoom:[...centre,second(860,358),...crossing('hall2','hall3'),
      point('hall3',860,358),point('hall3',724,358),point('hall3',724,550),point('hall3',152,550),
      point('hall3',152,754),point('hall3',219,784)]
  };
  const roomPaths = {};
  for (const id of Object.keys(ROUTES)) {
    // The Midfords use the same suite on separate dates (2nd and 9th).
    const roomId = id==='lizzy' ? 'roseGuestRoom' : id==='edward' ? 'francesRoom' : id+'Room';
    const r = F.MAPS.upperGallery.rooms.find(room=>room.id===roomId);
    const x = r.x + r.w/2, y = r.y + r.h*.55;
    // All eight doors now have an unobstructed approach on the centre line.
    roomPaths[id] = [...corridor, {map:'upperGallery',x,y:corridor.at(-1).y},
      {map:'upperGallery',x,y}];
  }
  // 같은 방에 여러 손님이 머물러도 겹치지 않게: 방 안 마지막 자리에서 손님마다 다른 방향으로 한두 걸음 더 들어가 선다.
  const GUEST_ORDER = Object.keys(ROUTES);
  function destination(id,stop) {
    const path=baseDestination(id,stop), e=path.at(-1), idx=GUEST_ORDER.indexOf(id);
    if (!e || idx<0) return path;
    const roomAt=(x,y)=>F.MAPS[e.map].rooms?.find(r=>x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h)?.id||'', home=roomAt(e.x,e.y);
    for (const r of [1.3,2,.8,2.6]) for (let j=0;j<18;j++) {
      const ang=((idx*2+j)%18)*Math.PI/9, x=e.x+Math.cos(ang)*r, y=e.y+Math.sin(ang)*r*.8;
      if ([.25,.5,.75,1].every(f=>F.canStand(e.map,(e.x+(x-e.x)*f)*T,(e.y+(y-e.y)*f)*T,12)) && F.canStand(e.map,x*T,(y+1.1)*T,10) && roomAt(x,y)===home) return [...path,{map:e.map,x,y}];
    }
    return path;
  }
  function baseDestination(id,[map,room,y]) {
    if (map==='garden') return [...outdoors, point(map,room,y)];
    if (room==='kitchen' && id==='soma') return [...paths.kitchen,ground(329,383)];
    if (room==='dining' && id==='agni') return [...paths.dining,north(469,752),north(373,752),north(373,723)];
    return paths[room];
  }
  // 손님이 머무는 곳마다 하는 일(지도·사람들 화면에 보인다). 손님별로 따로 적은 것이 먼저.
  const DOING = { reception: '응접실에서 차를 마시는 중', grandFoyer: '현관 홀을 둘러보는 중', kitchen: '주방을 구경하는 중', dining: '식당에 앉아 있는 중', musicRoom: '연주실에서 쉬는 중',
    privateLounge: '작은 응접실에서 시엘과 이야기하는 중', study: '서재에서 시엘과 이야기하는 중', garden: '정원을 산책하는 중' };
  const DOING_OF = {
    edward: { grandFoyer: '현관에서 검을 점검하는 중', garden: '정원에서 검술을 연습하는 중', dining: '식당에서 검 손질을 하는 중', study: '서재에서 시엘과 체스를 두는 중' },
    lizzy: { reception: '응접실을 귀엽게 꾸미는 중', garden: '꽃을 구경하는 중', musicRoom: '연주실에서 춤 연습을 하는 중', privateLounge: '시엘과 차를 마시는 중' },
    frances: { grandFoyer: '현관의 먼지를 검사하는 중', garden: '정원을 검사하는 중', musicRoom: '연주실에서 자세를 바로잡는 중', dining: '식탁을 검사하는 중' },
    soma: { kitchen: '주방에서 커리를 조르는 중', garden: '정원에서 뛰어노는 중', dining: '식당에서 커리를 기다리는 중', musicRoom: '연주실에서 노래하는 중' },
    agni: { kitchen: '주방에서 커리를 끓이는 중', dining: '식탁을 차리는 중', grandFoyer: '현관에서 마차 편을 살피는 중' },
    phipps: { grandFoyer: '현관에서 서신을 전하는 중', reception: '응접실 장식을 반듯하게 고치는 중', musicRoom: '연주실 의자 줄을 맞추는 중' },
    grey: { dining: '식당에서 간식을 먹는 중', kitchen: '주방에서 먹을 것을 찾는 중', reception: '응접실 소파에서 빈둥거리는 중' },
    nina: { reception: '응접실에 옷감을 펼치는 중', privateLounge: '시엘의 옷을 가봉하는 중', musicRoom: '연주실에서 옷본을 그리는 중', dining: '식당에서 옷본을 그리는 중' },
    lau: { reception: '응접실에서 차를 마시는 중', study: '서재에서 시엘과 거래 이야기를 하는 중', musicRoom: '연주실에서 빗소리를 듣는 중' }
  };
  const doingAt = (id, v) => { const k = v[0] === 'garden' ? 'garden' : v[1]; return DOING_OF[id]?.[k] || DOING[k] || ''; };
  const walkSpeed=.95, messengerSpeed=1.25; // tiles per game minute (약 65·86px/초. 저택 사용인의 걸음 50~84에 맞춘다. 전에는 97·126이라 손님만 뛰어다니는 것처럼 보였다)
  function leg(from,to) {
    let shared=0;
    while (shared<Math.min(from.length,to.length) && from[shared]===to[shared]) shared++;
    const nodes=[...from.slice(shared-1).reverse(),...to.slice(shared)];
    const steps=[];
    for (let i=1;i<nodes.length;i++) {
      const a=nodes[i-1], b=nodes[i], dx=b.x-a.x, dy=b.y-a.y;
      if (a.map!==b.map) {
        // Short pause on the actual stair/door threshold, then step out on
        // the reciprocal threshold, in its own local coordinate system.
        const stairs=F.MAPS[a.map].floor && F.MAPS[b.map].floor && F.MAPS[a.map].floor!==F.MAPS[b.map].floor;
        steps.push({a,b:a,duration:stairs?1.2:.36,face:stairs?'up':a.y>F.MAPS[a.map].h/2?'down':'up'});
      } else {
        const length=Math.hypot(dx,dy);
        // Keep right when walking the processional carpet. Ease back to the
        // centre at either end so door and junction coordinates stay exact.
        const lane=['grandHall','hall','hall2'].includes(a.map) && Math.abs(dx)<.01 && length>4 ? -Math.sign(dy)*.52 : 0;
        if (length>0) steps.push({a,b,lane,duration:length/walkSpeed,
          face:Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'});
      }
    }
    return steps;
  }
  const duration = steps => steps.reduce((n,v)=>n+v.duration,0);
  const dock = drive.slice(0,1);
  const following = new Set(['frances','agni','grey']);
  const wait = (at,minutes) => ({a:at,b:at,duration:minutes,face:'down'});
  const homeward = leg(roomPaths.lizzy,dock);
  const pickup = 540 + duration(homeward);
  // mode: 'day'(당일치기) · 'arrive'(첫날: 도착해서 객실에 짐을 풀고 밤에는 객실) · 'middle'(머무는 날: 객실에서 시작해 객실로) · 'leave'(마지막 날: 객실에서 시작해 마차로)
  function itinerary(id,route,mode='day') {
    const [start,end]=GUESTS[id].hours, room=roomPaths[id];
    const overnight=mode!=='day', fromRoom=mode==='middle'||mode==='leave', exits=mode==='day'||mode==='leave';
    const first=following.has(id) ? point('forecourt',stop.x-.86,stop.y) : dock[0];
    const origin=first===dock[0]?dock:drive.slice(0,2);
    const initial=fromRoom?[wait(room.at(-1),4)]:[wait(first,following.has(id)?2.3:.55)];
    if (!fromRoom && first!==dock[0]) initial.push(...leg([first],[first,drive[1]]));
    if (overnight && !fromRoom) initial.push(...leg(origin,room),wait(room.at(-1),12));
    const activities=route.map(v=>destination(id,v));
    const walks=activities.map((p,i)=>leg(i?activities[i-1]:overnight?room:origin,p));
    const last=leg(activities.at(-1),room);
    if (exits) {
      last.push(wait(room.at(-1),30),...leg(room,origin));
      // The second passenger boards just before the coach leaves.
      if (following.has(id)) last.push(...leg([first,drive[1]],[first]),wait(first,2));
    }
    // Keep the carriage, stairs and room breaks fixed. A longer route
    // (e.g. Lau visiting the study and returning to the salon) may require
    // a brisker pace so that every stop fits inside the original visit.
    const all=[...initial,...walks.flat(),...last];
    const moving=duration(all.filter(s=>s.a!==s.b));
    const available=end-start-(duration(all)-moving)-activities.length*6;
    const pace=Math.min(1,available/moving,end-start<=180?walkSpeed/messengerSpeed:1);
    for(const step of all)if(step.a!==step.b)step.duration*=pace;
    // Share the remaining time among the original sunny/rainy activities.
    const stay=(end-start-duration(initial)-duration(walks.flat())-duration(last))/activities.length;
    const steps=[...initial];
    // Agni sets the table ahead of Soma. Keep them apart at the kitchen
    // door and give each a separate place at dinner on rainy days.
    const offsets=id==='agni' ? [-15,8,7] : [];
    walks.forEach((walk,i)=>steps.push(...walk,{...wait(activities[i].at(-1),stay+(offsets[i]||0)),doing:doingAt(id,route[i])}));
    steps.push(...last);
    steps.pace=pace; steps.stay=stay;
    return steps;
  }
  const MODES = ['day','arrive','middle','leave'];
  const visits = Object.fromEntries(Object.entries(ROUTES).map(([id,routes])=>
    [id,Object.fromEntries(MODES.map(m=>[m,routes.map(route=>itinerary(id,route,m))]))]));
  // 축제 날에는 방문 손님이 전부 놀러 온다(평소 방문일이 아니어도). 여왕의 집사 둘은 이야기에서 만난 뒤부터.
  const festDay = day => { const d = F.getSeason({ day }); return (G.FESTIVALS || []).some(f => f.season === d.index && f.day === d.day); };
  // 손님은 사흘 머문다: 도착한 날 · 머무는 날 · 떠나는 날. 축제 날에만 오는 손님은 당일치기.
  const STAY = 3, FIRST_VISIT = 4;
  // 방문일은 저장마다 다르다(content.guestSeed). 14일 주기마다, 방문 한 번(when의 칸)마다 그 주기 안의 날짜를 새로 뽑는다.
  // 같은 칸을 쓰는 일행(리지·후작부인 / 리지·에드워드 / 소마·아그니 / 핍스·그레이)은 같은 날 함께 온다.
  // 씨앗이 없으면(예전 방식·자동 검사) when에 적힌 요일 그대로.
  let visitSeed = 0;
  const useSeed = s => { visitSeed = Math.floor(num(s?.content?.guestSeed)) || 0; };
  const mix = (...parts) => { let h = 2166136261; for (const ch of parts.join('|')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 새 게임은 첫 슬롯을 쓰기 전에 정한다. 구버전은 같은 원본을 다시 읽어도 일정이 같다.
  G.initGuestSeed = (s, fresh = false) => {
    if (!rec(s.content)) s.content = {};
    const c = s.content;
    if (!Number.isSafeInteger(c.guestSeed) || c.guestSeed <= 0) {
      c.guestSeed = fresh ? 1 + Math.floor(Math.random() * 1e9)
        : 1 + mix('legacy', s.musicSeed ?? '', s.savedAt ?? '', s.saveSlotId ?? '', s.day) % 1e9;
    }
    useSeed(s);
  };
  // 하루에 도착하는 일행은 많아야 두 팀(축제 날의 전원 방문은 별개). 자리가 찬 날을 뽑으면 다음 날로 민다.
  // 같은 손님은 도착과 도착 사이를 닷새 이상 띄운다(주기가 바뀌는 경계도 포함). 맞는 날이 없으면 두 팀 제한만 지킨다.
  const DAY_TEAMS = 2, VISIT_GAP = 5, cycleMemo = {};
  const cycleDays = cycle => {
    const key = visitSeed + ':' + cycle; if (cycleMemo[key]) return cycleMemo[key];
    const people = Object.values(GUESTS).filter(g => g.when?.length);
    const slots = [...new Set(people.flatMap(g => g.when))].sort((x, y) => x - y), used = {}, out = {};
    const prev = cycle > 0 ? cycleDays(cycle - 1) : null;
    const apart = (w, d) => people.filter(g => g.when.includes(w)).every(g => g.when.every(v =>
      (out[v] == null || Math.abs(out[v] - d) >= VISIT_GAP) && (!prev || prev[v] == null || d + 14 - prev[v] >= VISIT_GAP)));
    // 간격을 못 맞춘 배치가 나오면 통째로 다시 뽑는다(최대 40번). 그래도 안 되면 마지막 배치를 쓴다.
    for (let round = 0; round < 40; round++) {
      let clean = true; for (const k of Object.keys(used)) delete used[k]; for (const k of Object.keys(out)) delete out[k];
      for (const w of slots) {
        const first = mix(visitSeed, 'visit', w, cycle, round) % 14, tries = [...Array(14)].map((_, i) => (first + i) % 14).filter(d => (used[d] || 0) < DAY_TEAMS);
        let d = tries.find(x => apart(w, x)); if (d == null) { d = tries[0]; clean = false; }
        used[d] = (used[d] || 0) + 1; out[w] = d;
      }
      if (clean) break;
    }
    return cycleMemo[key] = out;
  };
  const slotDay = (w, cycle) => visitSeed ? cycleDays(cycle)[w] : w;
  const arrives = (g, day) => { const cycle = Math.floor(day / 14), d = ((day % 14) + 14) % 14; return g.when.some(w => slotDay(w, cycle) === d); };
  const stayOf = (g, day) => {
    // 첫 사흘(밭일 안내 기간)에는 손님이 오지 않는다: 4일째부터 도착하는 방문만 친다.
    for (let k = 0; k < STAY; k++) if (day - k >= FIRST_VISIT && arrives(g, day - k)) return { k, mode: k === 0 ? 'arrive' : k === STAY - 1 ? 'leave' : 'middle', last: k === STAY - 1 };
    return day >= FIRST_VISIT && festDay(day) ? { k: 0, mode: 'day', last: true } : null;
  };
  const visitDay = (g, day) => !!stayOf(g, day);
  G.guestVisitDay = (id, day) => !!GUESTS[id] && !GUESTS[id].resident && visitDay(GUESTS[id], day);
  // 축제 날 같은 방에 여럿이 모여도 겹쳐 서지 않게, 머무는 자리만 손님마다 조금씩 벌린다(걸어가는 동안 서서히).
  const SPREAD = Object.fromEntries(Object.keys(ROUTES).map((id, i, all) => [id, i]));   // 손님마다 둘레의 다른 방향(9방향)
  // 머무는 자리에 선 정도(0~1): 선 뒤 1분쯤에 걸쳐 비켜서고, 떠나기 전 1분쯤에 제자리로.
  function stopRamp(steps,elapsed) {
    for (let i = 0, e = elapsed; i < steps.length; i++) { const st = steps[i]; if (e < st.duration) return st.a === st.b && st.duration > 5 ? Math.min(1, e / 1.2, (st.duration - e) / 1.2) : 0; e -= st.duration; }
    return 0;
  }
  function sample(steps,elapsed,departing=false) {
    // 떠나는 날이라도 마지막으로 머문 자리를 지나 마차로 걸어 나가는 동안에만 '떠나는 중'이다.
    // (예전에는 떠나는 날 하루 종일 떠나는 중으로 쳐서 말을 걸 수 없었다.)
    let lastStop=-1; if(departing) steps.forEach((st,i)=>{ if(st.a===st.b&&st.duration>5) lastStop=i; });
    let index=-1;
    for (const {a,b,duration,face,lane=0,doing} of steps) {
      index++;
      if (elapsed<duration) {
        const t=elapsed/duration;
        const side=lane*Math.min(1,Math.min(t,1-t)*Math.abs(b.y-a.y)/1.85);
        return [a.map,a.x+(b.x-a.x)*t+side,a.y+(b.y-a.y)*t,{face,moving:a!==b,departing:departing&&index>lastStop,doing:doing||''}];
      }
      elapsed-=duration;
    }
    return null;
  }
  const rose = roomPaths.lizzy.at(-1);
  const overnightPose = [rose.map,rose.x,rose.y,{face:'down',moving:false}];
  // 스네이크(풋맨)의 하루: 현관·식당 시중, 사용인 일 거들기, 뱀들 돌보기. 비 오는 날 바깥 일은 안에서 한다.
  // [시작, 끝, 위치, 하는 일, 비 오는 날 위치, 비 오는 날 하는 일]
  // 층을 오르내리는 일은 아침과 밤 한 번씩만: 낮에는 1층과 뒤뜰에서만 걸어서 옮겨 다닌다.
  const SNAKE_DAY = [
    [0, 390, ['hall3', 'snakeRoom'], '뱀들을 깨우는 중'],
    [390, 480, ['hall3', 'workRoom'], '구두를 닦는 중'],
    [480, 570, ['grandHall', 'grandFoyer'], '현관에서 문을 지키는 중'],
    [570, 660, ['hall', 'kitchen'], '은식기를 나르는 중'],
    [660, 720, ['grandHall', 'reception'], '응접실 의자를 정돈하는 중'],
    [720, 780, ['grandHall', 'dining'], '점심 시중을 드는 중'],
    [780, 900, ['garden', 7.3, 25.4], '뱀들을 볕에 쬐어 주는 중', ['grandHall', 'musicRoom'], '연주실에서 뱀들을 돌보는 중'],
    [900, 1020, ['hall', 'washroom'], '빨래 바구니를 나르는 중'],
    [1020, 1140, ['grandHall', 'dining'], '저녁 시중을 드는 중'],
    [1140, 1200, ['grandHall', 'grandFoyer'], '현관 문단속을 하는 중'],
    [1200, 1500, ['hall3', 'snakeRoom'], '뱀들 수를 세고 잘 준비하는 중']];
  function snakeSlot(s) {
    const m = s.minutes, e = SNAKE_DAY.find(r => m >= r[0] && m < r[1]) || SNAKE_DAY[0], wet = s.weather === 'rain' && e[4];
    return [e[0], e[1], wet ? e[4] : e[2], wet ? e[5] : e[3]];
  }
  const baseWhereNow = G.whereNow;
  G.whereNow = (s, id) => {
    if (id !== 'snake' && GUESTS[id]) {   // 방문 손님: 지금 있는 곳 · 하는 일
      const w = presentBase(s, id, s.minutes, true); if (!w) return '';
      const m = F.MAPS[w[0]], r = m.rooms?.find(r => w[1] >= r.x && w[1] <= r.x + r.w && w[2] >= r.y && w[2] <= r.y + r.h);
      const where = (m.floor ? m.floor + '층 ' : '') + (r?.name || m.shortName || '');
      return `${where} · ${w[3]?.doing || (w[3]?.moving ? '걸어가는 중' : w[0] === 'upperGallery' ? '손님방에서 쉬는 중' : w[0] === 'forecourt' ? '마차에서 내리는 중' : '잠깐 서 있는 중')}`;
    }
    if (id !== 'snake') return baseWhereNow ? baseWhereNow(s, id) : '';
    const e = snakeSlot(s), [mapId, room] = e[2], map = F.MAPS[mapId];
    const name = typeof room === 'string' ? (map.floor ? map.floor + '층 ' : '') + (map.rooms?.find(r => r.id === room)?.name || '') : map.shortName;
    return `${name} · ${e[3]}`;
  };
  G.SNAKE_DAY = SNAKE_DAY; G.VISITS = visits; G.BYE = {
    lizzy: ['피니, 사흘 동안 정말 즐거웠어! 시엘이랑 정원에서 차도 마시고!', '다음에 올 때도 장미 피워 둬야 해? 약속!'],
    frances: ['사흘 동안 지켜봤다. 정원은 합격이야. 정원사 자세는…… 아직 멀었고.', '다음에 올 때까지 등을 펴고 일하도록.'],
    edward: ['신세 많이 졌어. 리지가 벌써 다음에 올 날짜를 잡아 놨더군.', '다음에 올 때는 나랑 연습 한번 해 주겠어?'],
    soma: ['피니! 벌써 가야 한대! 아그니, 하루만 더 있으면 안 돼?', '다음에 또 놀러 올게! 그때는 연 날리기 이기고 말 거야!'],
    agni: ['피니안 님, 머무는 동안 정성껏 대해 주셔서 감사했습니다.', '소마 님과 함께 또 찾아뵙겠습니다. 부엌의 향신료는 선물로 두고 가겠습니다.'],
    phipps: ['소년. 사흘간 신세를 졌다. 정원은 폐하께 그대로 보고하겠다.', '……꿰매 준 소매는 고맙다. 그럼.'],
    grey: ['아~ 벌써 가야 해? 핍스가 끌고 간대~.', '정원사 군, 다음엔 진짜로 한판 붙자고~! 그럼 안녕~!'],
    nina: ['정원사 소년! 사흘 내내 영감이 넘쳤어! 다음 옷은 꽃무늬로 갈 거야!', '그 작업복, 내가 올 때까지 찢지 말고 입고 있어! 꼭이야!'],
    lau: ['오, 벌써 마차가 왔네. 정원사 군, 사흘 동안 즐거웠어~.', '다음에 올 땐 차도 좀 길러 줘. ……농담이야, 반쯤은.']
  };
  G.guestStay = (id, day) => GUESTS[id] && !GUESTS[id].resident ? stayOf(GUESTS[id], day) : null; G.STAY_DAYS = STAY;
  G.snakeMap = s => snakeSlot(s)[2][0];
  // 4단계: NPC 일상 이벤트(npc-life.js)가 같은 맵 안에서 손님을 이벤트 자리로 걸어오게 할 수 있다.
  function present(s,id,minute=s.minutes,includeExit=false) {
    const w=presentBase(s,id,minute,includeExit);
    return window.GardenNpcLife?.guestPose?.(s,id,minute,w,m=>presentBase(s,id,m,includeExit)) || w;
  }
  G.guestBasePose = (s,id,minute=s.minutes) => presentBase(s,id,minute,true);
  // 손님 순서대로 자리를 정한다: 앞 손님이 고른 자리에서 1칸 이상 떨어진 곳(그 자리까지 가구에 걸리지 않는 곳)으로.
  const ORDER = Object.keys(ROUTES);
  let offMemo = { key: '', map: new Map() };
  function standOff(s,id,minute,w) {
    const key=`${s.day}:${minute}:${s.weather}`; if (offMemo.key!==key) offMemo={key,map:new Map()};
    if (offMemo.map.has(id)) return offMemo.map.get(id);
    offMemo.map.set(id,null);   // 되부름 막기
    const taken=[];
    for (const other of ORDER) { if (other===id) break; const p=presentBase(s,other,minute,true); if (p && p[0]===w[0] && !p[3]?.moving) taken.push([p[1],p[2]]); }
    const idx=ORDER.indexOf(id), cands=[[0,0],...[1.4,2,2.6,3.2].flatMap(r=>Array.from({length:18},(_,j)=>{const ang=((idx*2+j)%18)*Math.PI/9;return [Math.cos(ang)*r,Math.sin(ang)*r*.8];}))];
    const ok=([x,y])=>taken.every(([tx,ty])=>Math.hypot(w[1]+x-tx,w[2]+y-ty)>=1.05)&&(!x&&!y||[.25,.5,.75,1].every(f=>F.canStand(w[0],(w[1]+x*f)*T,(w[2]+y*f)*T,12)));
    const o=cands.find(ok)||null;
    offMemo.map.set(id,o);
    return o;
  }
  function presentBase(s,id,minute=s.minutes,includeExit=false) {
    useSeed(s);
    const g=GUESTS[id];
    if (!g || (!g.resident && !F.opened(s))) return null;
    if (g.resident) { const e = snakeSlot(s); return e[2].slice(); }
    const st=stayOf(g,s.day);
    if (!st || (g.gate && !g.gate(s))) return null;
    const room=roomPaths[id].at(-1), inRoom=[room.map,room.x,room.y,{face:'down',moving:false,doing:minute<g.hours[0]?'객실에서 아침을 맞는 중':'객실에서 쉬는 중'}];
    if (minute<g.hours[0]) return st.mode==='middle'||st.mode==='leave' ? inRoom : null;
    if (minute>=g.hours[1]) return st.mode==='arrive'||st.mode==='middle' ? inRoom : null;
    const steps=visits[id][st.mode][s.weather==='rain'?1:0], el=minute-g.hours[0], w=sample(steps,el,st.mode==='leave');
    const k=w?stopRamp(steps,el):0;
    return w;
  }
  // The carriage is shared by guests travelling together. It approaches
  // from the west, stops at the kerb, then continues east on the drive.
  G.coachAt = (s,minute=s.minutes) => {
    if (!F.opened(s)) return null;
    const run = (arrive,leave) => {
      const approach=(arrive-minute)/12, exit=(minute-leave)/12;
      if (approach>1 || exit>1) return null;
      const t=Math.max(0,approach,exit), distance=t*t*(2-t);
      return {x:stop.x+(approach>0?-1:1)*(stop.x+5)*distance, y:stop.roadY, open:t===0};
    };
    for (const g of Object.values(GUESTS)) {
      const st=g.resident?null:stayOf(g,s.day);
      if (!st || (g.gate && !g.gate(s))) continue;
      const [start,end]=g.hours;
      const coach=((st.mode==='arrive'||st.mode==='day') && run(start,start+5)) || ((st.mode==='leave'||st.mode==='day') && run(end-6,end+1));
      if (coach) return coach;
    }
    return null;
  };
  const objects = {}, spots = {};
  function place(mapId, where, order) {
    let x, y;
    if (typeof where[1] === 'string') { const r = F.MAPS[mapId].rooms.find(v => v.id === where[1]); x = r.x + r.w * (.25 + (order % 4) * .17); y = r.y + r.h * (.72 - (order % 3) * .12); if (F.ownFloor) ({ x, y } = F.ownFloor(mapId, where[1], x, y)); } else { x = where[1]; y = where[2]; }
    const key = `${mapId}:${x.toFixed(1)}:${y.toFixed(1)}`; if (spots[key]) return spots[key];
    const open = (px, py) => { for (let i = 0; i <= 8; i++) if (!F.canStand(mapId, px * T, (py + 1.1 * i / 8) * T, i === 8 ? 10 : 0)) return false; return true; }; // 앞(아래쪽)이 트인 자리여야 말을 걸 수 있다
    for (let r = 0; r < 6; r += .25) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a * Math.PI / 8) * r, py = y + Math.sin(a * Math.PI / 8) * r; if (F.canStand(mapId, px * T, py * T, 10) && open(px, py)) return (spots[key] = { x: px, y: py }); }
    return (spots[key] = { x, y });
  }
  const locations = {};
  function placeGuests(s,minute=s.minutes,visitorsOnly=false) {
    let changed=false;
    Object.keys(GUESTS).forEach((id,order)=>{
      if (visitorsOnly && GUESTS[id].resident) return;
      const w=present(s,id,minute,true), cur=locations[id];
      if (!w && !cur) return;
      const o = (objects[id] ||= { id, kind:'npc', guest:true, style:GUESTS[id].style, label:GUESTS[id].name });
      // 다른 모듈(일상 이벤트)이 자리를 옮겼을 수 있으니, 지금 실제로 있는 맵을 기준으로 한 곳에만 둔다(같은 사람이 둘이 되지 않게).
      const here=Object.keys(F.MAPS).filter(k=>F.MAPS[k].objects?.includes(o));
      if (cur!==w?.[0] || here.length!==(w?1:0) || (w && here[0]!==w[0])) {
        for (const k of here) { const list=F.MAPS[k].objects; let i; while ((i=list.indexOf(o))>=0) list.splice(i,1); }
        locations[id]=w?.[0];
        if (w) F.MAPS[w[0]].objects.push(o);
        changed=true;
      }
      if (!w) return;
      if (w[3]) {
        o.x=w[1]; o.y=w[2];
        // Shared with the renderer's local NPC. Rebuild the list only on
        // map transitions, not on each stride or every clock tick.
        Object.assign(o.arrival ||= {},w[3],{x:o.x*T,y:o.y*T});
      } else {
        const p=place(w[0],w,order);
        if (o.x!==p.x || o.y!==p.y) changed=true;
        Object.assign(o,p);
      }
    });
    return changed;
  }
  // 들고 있는 물건을 방문객에게 바로 건넨다. 하루 한 번.
  // 한 주에 세 번째 선물: 너무 많이 주는 거 아니냐며 사양한다.
  const GIFT_NO = {
    snake: '……이번 주엔 충분히 받았어. 다음 주에 줘, 라고 에밀리가 말했어.',
    lizzy: '피니, 이번 주에 너무 많이 줬잖아! 다음 주에 또 줘. 기다릴게!',
    frances: '이번 주에는 충분히 받았어. 과한 선물은 예의가 아니지.',
    soma: '너무 많이 주는 거 아니야? 이번엔 내가 뭐 줄 차례야!',
    agni: '이번 주에는 이미 과분하게 받았습니다, 피니안 님. 마음만 감사히 받겠습니다.',
    phipps: '……이번 주엔 충분하다, 소년. 다음 주에 받지.',
    grey: '어? 또? 너무 많이 주는 거 아니야, 정원사 군? 내가 그렇게 좋은 거냐고~.',
    nina: '어머, 이번 주에만 몇 번째야! 너무 많이 주는 거 아니야? 다음 주에 받을게!',
    lau: '이런, 너무 많이 받는 것 같은데. 난 빚지는 거 싫단 말야~.'
  };
  function addAffinity(st, amount) {
    const before = Number(st.rel) || 0;
    const delta = F.AFFINITY.gain(before, amount);
    st.rel = Math.round((before + delta) * 100) / 100;
    return delta;
  }
  const affinityText = F.AFFINITY.text;
  function guestGift(s, id, k) {
    if (!Object.hasOwn(GUESTS, id)) return fail('건넬 수 없습니다.');
    if (GUESTS[id].resident) return F.gift(s, id, k);
    const g = GUESTS[id];
    if (!F.GIFT_TYPES.includes(I[k]?.type) || !(num(s.inventory[k]) > 0)) return fail('선물할 수 없는 물건입니다.');
    const status = G.giftStatus(s, id);
    if (status.today) return fail('오늘은 이미 선물을 건넸습니다.', { already: true });
    if (status.weekly) return { ok: false, text: '이번 주에는 이미 두 번 선물했습니다.', refuse: GIFT_NO[id] || '이번 주에는 충분히 받았어요. 다음 주에 받을게요.' };
    const st = gstate(s, id);
    if (!F.removeItem(s, k, 1)) return fail('선물할 수 없는 물건입니다.');
    if (!st.met) st.met = s.day;
    st.gift = s.day; st.giftWeek = status.week; st.giftN = status.count + 1;
    const tier = g.love.includes(k) ? 2 : g.like.includes(k) ? 1.1 : .5; const tierName = tier === 2 ? 'love' : tier > 1 ? 'like' : 'neutral', newTaste = G.learnTaste?.(s, id, k, tierName); const delta = addAffinity(st, tier); F.save(s);
    return ok(`${g.name}에게 ${I[k].name}${josa(I[k].name, '을', '를')} 건넸습니다. ${affinityText(delta)}${newTaste && tierName !== 'neutral' ? ` · 취향 발견: ${G.TIER_NAME?.[tierName] || ''}` : ''}`, { dialogue: [g.thanks], liked: tier > 1 });
  }
  G.arrivalPose = (s,id,fraction=0) => GUESTS[id]?.resident ? null : present(s,id,s.minutes+fraction,true);
  G.advanceArrivals = (s,fraction=0) => placeGuests(s,s.minutes+fraction,true);
  const baseSchedule = G.schedule;
  G.schedule = s => { const a = baseSchedule(s), b = placeGuests(s); return a || b; };

  /* ---------------- 시엘의 옷 ---------------- */
  // 옷감 1장 = 방직기에서 털실 3개. 부재료는 계절마다 다른 장식과 염색용이다.
  const OUTFITS = {
    spring_coat: ['봄 산책복', 600, '[기쁨] 여기에 장미를 달았구나. 피니, 이 옷을 입고 산책할 테니 따라와.', {cloth:1,rose:2}, '이 장미를 봐! 한 송이는 모자에 달고, 한 송이는 옷깃에 수놓을까?'],
    summer_sailor: ['여름 세일러복', 600, '[당황] 오늘같이 더운 날엔 이 세일러복이 딱이겠네. 리지가 보면 한 벌 더 주문하겠어.', {cloth:1,blueberry:3,fiber:6}, '흰 세일러복엔 짙은 남색이 딱이지! 블루베리로 리본을 물들이고 섬유로 모자도 엮어 줄게.'],
    autumn_tweed: ['가을 트위드', 700, '[놀람] 모자까지 한 벌이야? 제법인데. 피니, 거울 좀 가져와 봐.', {cloth:2,chestnut:3}, '밤 껍질로 물들인 갈색 체크에 같은 천으로 모자까지! 아, 벌써 어울려!'],
    winter_cape: ['겨울 망토 외투', 800, '[기쁨] 따뜻하네. 목깃은 이대로 두는 게 좋겠어. 고마워, 피니.', {cloth:2,wool:2,holly:2}, '양털을 목깃에 풍성하게 두르고 호랑가시 열매를 본떠 붉은 자수를 놓자!']
  };
  // 가방만 사용한다. 보통 → 특상 → 최상 순서로 계산하고 주문 전에 실제 쓸 등급을 보인다.
  function fitting(s,k) {
    const [,price,,recipe]=OUTFITS[k], take={}, have=[], missing=[];
    for (const [id,need] of Object.entries(recipe)) {
      let total=0;
      const variants=[id,id+'_prime',id+'_gold'];
      if (id==='wool') variants.push('large_wool');
      for (const item of variants) {
        if (!Object.hasOwn(I,item)) continue;
        const n=Number.isSafeInteger(s.inventory[item]) ? Math.max(0,s.inventory[item]) : 0;
        if (n && total<need) take[item]=Math.min(n,need-total);
        total+=n;
      }
      const name=I[id]?.name || id;
      have.push(name+' '+total+'/'+need);
      if (total<need) missing.push(name+' '+(need-total)+'개');
    }
    const materialsReady=missing.length===0;
    const cash=Number.isFinite(s.gold)?Math.max(s.gold,0):0;
    if (cash<price) missing.push(coin(price-cash));
    return {take,have,materialsReady,needsCash:cash<price,missing:missing.join(' · ')};
  }
  function orderMenu(s,k) {
    const [name,price,,,idea]=OUTFITS[k], shown=fitting(s,k);
    const prompt=!shown.missing ? idea : shown.materialsReady
      ? `어머, 재료는 다 모았네! 정원사 소년, 공임만 ${shown.missing} 더 가져오면 바로 지어 줄게.`
      : '정원사 소년, 빠진 재료를 가방에 담아 와! 옷감은 방직기에 털실 세 타래를 걸면 한 장이 나와.';
    const payment=coin(price)+' · '+costText(shown.take);
    const shortfall='부족한 '+(shown.materialsReady?'공임':shown.needsCash?'재료와 공임':'재료')+' · ';
    return { text:name+' · '+coin(price), fitting:{key:k,counts:shown.have}, pending:!!shown.missing, prompt,
      menu:[{pending:!!shown.missing,text:shown.missing?shortfall+shown.missing:'제작 의뢰 · '+payment, start() {
        const c=ensure(s);
        if (c.outfits[k]) return fail('이미 맞춘 옷입니다.');
        const bill=fitting(s,k);
        if (bill.missing) return fail('부족한 수량 · '+bill.missing);
        if (shown.missing || Object.keys(bill.take).some(id=>bill.take[id]!==shown.take[id])) return fail('가방이 바뀌었습니다. 재료를 다시 확인해 주세요.');
        spend(s,bill.take);
        s.gold-=price;
        c.outfits[k]='made';
        remember(s, `니나의 의상실 · ${name}`, `니나 씨에게 ${name}${josa(name,'을','를')} 맞췄다. 도련님께 직접 드려야지!`);
        F.save(s);
        return ok(name+' 완성 · 도련님(시엘)께 말을 걸어 「옷 선물하기」를 고르세요. 옷은 가방에 들어오지 않고 니나가 맡아 둡니다.', {lines:['마지막 단추까지 달았어! 자, 정원사 소년. 백작님이 뭐라고 하셨는지 꼭 들려줘!']});
      }}] };
  }
  function wardrobe(s,c) {
    const options=Object.keys(OUTFITS).filter(k=>c.outfits[k]==='given');
    if (!options.length) return null;
    const changes=[...options,''].filter(k=>k!==(c.cielOutfit||'')).map(k=>{
      const title=k?OUTFITS[k][0]:'평소 옷';
      return {title,start() {
        if (k && c.outfits[k]!=='given') return fail('아직 선물하지 않은 옷입니다.');
        c.cielOutfit=k;
        applyOutfit(s);
        F.save(s);
        return ok(title+' 착용', {lines:['그럼 오늘은 이걸로 하지.']});
      }};
    });
    changes.push({title:'그대로 두기',start:()=>ok('')});
    return {title:'오늘 입을 옷 고르기',social:true,start:()=>ok('',{lines:['어느 옷이 좋겠어?'],choices:changes})};
  }

  /* ---------------- 본편 ‘로열 워런트’ ---------------- */
  const primeCount = s => Object.keys(s.inventory).filter(id => id.endsWith('_prime')).reduce((n, id) => n + num(s.inventory[id]), 0);
  function takePrimes(s, n) { for (const id of Object.keys(s.inventory).filter(k => k.endsWith('_prime')).sort((a, b) => I[a].sell - I[b].sell)) { const t = Math.min(n, num(s.inventory[id])); F.removeItem(s, id, t); n -= t; if (!n) break; } }
  const SAGA = [
    { title: '상회의 견본', who: 'lau', cost: { white_strawberry: 8, jam: 3 }, need: s => num(s.flags.boxStage) >= 5, hint: '‘흰 열매의 쓰임새’ 완료', reward: { gold: 400 },
      goal: '라우에게 백딸기 8개와 딸기잼 3개를 가져가세요.', memory: '라우 씨가 백딸기 견본을 맡아 갔다. 이끼를 깐 상자에 담으면 런던까지 향이 남는다고 한다.', lines: [
        'lau|오, 이게 백작이 말하던 흰 열매구나. 향이 먼저 온다더니, 진짜네~.', '피니안|도련님이 상회까지 가는 동안에도 향이 남는지 확인하라고 하셨어요!', 'lau|그래서 내가 불려 온 거지. 템스 강 창고까지 반나절, 거기서 가게까지 또 반나절.', 'bard|[기쁨] 그럼 잼은 내가 화력으로 단번에 졸여 줄게. 반나절이 아니라 반 시간이면 돼.', 'meyrin|[당황] 바르도 씨! 지난번 잼은 냄비째 굳어서 망치로 꺼냈습니다요!', 'lau|후후, 망치로 꺼내는 잼이라. 그건 그것대로 팔리겠는데~.', 'lau|생과는 이끼 깐 상자에 담으면 이틀은 버티겠어. 잼은…… 저택에 있는 걸로 받아 갈게.', '피니안|[기쁨] 이끼요! 숲에서 구해 올게요. 그럼 런던 사람들도 이 향을 맡을 수 있는 거죠?', 'lau|후후. 팬텀 사 새 상품이 될지도 몰라. 백작한테 전해 줘, 정원사 군. 견본은 맡았다고~. 망치 잼도.'] },
    { title: '약혼녀의 다과회', who: 'lizzy', cost: { white_tart: 2, rose: 10, rose_tea: 3 }, need: s => count(s) >= 30, hint: '도감 30종', reward: { gold: 500, items: { strawberry_seed: 6 } },
      goal: '엘리자베스에게 백딸기 타르트 2개, 장미 10송이, 장미 꽃잎차 3잔을 가져가세요.', memory: '정원 티테이블에서 다과회를 열었다. 후작부인께서 백딸기는 팔리겠다고 하셨다. 엘리자베스 님은 분홍색 딸기도 길러 달라고 하셨다.', lines: [
        'lizzy|피니, 오늘은 어머님도 함께 오셨어. 시엘이랑 넷이서 정원 다과회를 하고 싶어!', '피니안|타르트랑 장미, 꽃잎차를 가져왔어요. 티테이블은 아침에 닦아 뒀고요!', 'frances|……식탁보에 주름이 없군. 꽃은 세 송이, 과하지 않아.', 'meyrin|[기쁨] 식탁보는 제가 다렸습니다요! 세 장 태우고 네 번째 겁니다요!', 'frances|……네 번째라.', 'ciel|고모님, 이 타르트에 올라간 게 이번에 상회로 보낸 백딸기입니다.', 'frances|흰 딸기라. ……단맛이 뒤에 오는군. 시엘, 이건 팔리겠어.', 'lizzy|그렇지? 그리고 봐, 하얘서 너무 귀여워! 피니, 다음에는 분홍색도 길러 줘!', '피니안|[놀람] 분홍색 딸기요? ……빨간 거랑 하얀 거를 섞어 심으면 될까요?', 'ciel|[당황] 피니안, 지킬 수 있는 약속만 해.', 'frances|그리고 정원사, 모자를 바로 쓰도록. ……메이드, 너는 안경을.', 'meyrin|[당황] 네, 넷! 바로 쓰겠습니다요! ……이미 쓰고 있었습니다요.'] },
    { title: '왕자의 카레빵', who: 'agni', cost: { potato: 10, carrot: 10, tomato: 8 }, reward: { gold: 300, recipes: ['curry', 'curry_bun'] },
      goal: '아그니에게 감자 10개, 당근 10개, 토마토 8개를 가져가세요.', memory: '아그니 씨에게 카레와 카레빵 만드는 법을 배웠다. 소마 님이 다음에는 내가 만든 카레빵을 드시겠다고 한다.', lines: [
        'agni|피니안 님, 소마 님께서 이 밭의 채소로 만든 카레를 드시고 싶다고 하십니다.', '피니안|감자랑 당근, 토마토예요! 오늘 아침에 캤어요.', 'agni|훌륭합니다. 흙이 좋으면 채소가 달고, 채소가 달면 향신료를 줄여도 됩니다.', 'soma|아그니! 냄새만 맡아도 배고파! 피니, 너도 앉아!', 'bard|[기쁨] 카레면 나도 알아. 향신료를 전부 넣고 센 불에 한 번에 볶으면 되잖아.', 'agni|바르도 님, 향신료는 넣는 순서가 생명입니다. 한 번에 넣으시면……', 'bard|(펑)', 'soma|아, 아그니! 바르도 눈썹이 없어졌어!', 'agni|……이렇게 됩니다.', 'agni|피니안 님, 팬텀 사의 카레빵을 아십니까? 이 카레를 빵 반죽에 싸서 튀긴 것입니다. 만드는 법은 세바스찬 님께 전해 두겠습니다.', 'soma|다음에 올 땐 피니가 만든 카레빵 먹을래! 바르도 말고 피니가! 약속이야!'] },
    { title: '여왕의 집사들', who: 'grey', cost: { curry_bun: 4, white_tart: 3 }, reward: { gold: 500, items: { fertilizer: 10 } },
      goal: '찰스 그레이에게 카레빵 4개와 백딸기 타르트 3개를 가져가세요.', memory: '여왕 폐하께서 가든파티 식탁을 내 밭에 맡기고 싶어 하신다. 조건은 특상품만 올리는 것이다.', lines: [
        'grey|정원사 군~ 빵이랑 타르트는 다 준비했어? 그럼 내가 먼저 맛을 볼게~.', 'phipps|그레이. 용건이 먼저다.', 'phipps|소년, 폐하께서 다음 가든파티의 식탁을 이 밭에 맡기고 싶어 하신다.', '피니안|여, 여왕 폐하께서요? 제 밭에요?', 'grey|폐하께서 백작의 흰 딸기를 드셔 보셨거든. “이 아이의 정원을 식탁에서 보고 싶구나” 하셨지. 그러니까 정원사 군, 책임이 막중해~.', 'phipps|조건은 하나다. 특상품만 올리도록. 벌레 먹은 잎 하나도 허락되지 않는다.', 'bard|[기쁨] 그럼 내 스콘도 하나 올려 줘. 이번 건 잘 구워졌어.', 'grey|오, 그래? (와작) ……이, 이가 빠질 뻔했어! 이거 대포알이지?!', 'phipps|그레이. 폐하의 식탁에 대포는 올리지 않는다.', 'grey|그러니까 정원사 군, 비료는 듬뿍, 물은 빠짐없이! 아, 타르트는 내가 다 먹었으니까 또 만들어 놔. 스콘은 빼고.'] },
    { title: '숲의 뿌리', who: 'sebastian', need: s => !!s.flags.ruinsCleared, hint: '깊은 숲 폐허의 밀렵단 두목 제압', reward: { gold: 600 },
      goal: '납품 길을 노리는 밀렵단이 깊은 숲 폐허에 숨어 있습니다. 두목을 제압하고 세바스찬에게 보고하세요.', memory: '깊은 숲 폐허의 밀렵단을 정리했다. 경쟁 상회가 백딸기 모종을 훔치려고 고용한 사람들이었다.', lines: [
        'sebastian|피니, 깊은 숲의 폐허를 정리했다고 들었습니다.', '피니안|네! 거기 있던 사람들이 납품 마차가 지나는 길에 덫을 놓고 있었어요.', 'sebastian|경쟁 상회에 고용된 밀렵단입니다. 백딸기 모종을 훔쳐 오라는 지시서도 나왔지요.', '피니안|모종을요? ……그 사람들, 물은 제대로 줄까요?', 'meyrin|[당황] 세바스찬 씨! 밀렵단 사람들이 정문 앞에 줄을 서서 자수하겠다고 합니다요!', 'sebastian|……무슨 일이 있었습니까, 피니?', '피니안|[당황] 그게…… 두목을 던졌는데 폐허 지붕이 같이 날아갔어요. 다들 그걸 봤나 봐요.', 'bard|[기쁨] 하! 전쟁터에서도 그렇게 빨리 항복하는 놈들은 못 봤어.', 'sebastian|[기쁨] 후후. 덕분에 손님들을 모시기가 한결 수월했습니다.', 'sebastian|이제 가든파티 납품만 남았습니다. 피니의 밭에서 가장 좋은 것들을 골라 주세요.'] },
    { title: '가든파티의 식탁', who: 'sebastian', ending: true, cost: { white_strawberry: 12, curry_bun: 5, white_tart: 5 }, primes: 20,
      need: s => Object.keys(ensure(s).bundles.done).length >= 3, hint: '납품 목록 3개 완료', reward: { gold: 3000 },
      goal: '세바스찬에게 특상품 작물 20개(종류 무관), 백딸기 12개, 카레빵 5개, 백딸기 타르트 5개를 가져가세요.', memory: '여왕 폐하께서 백딸기가 맛있었다고 하셨다! 소마 님이 다 드시기 전에 도련님 몫은 따로 챙겨 놨다.', lines: [
        'sebastian|특상품 스무 개, 백딸기, 카레빵, 타르트. ……모두 확인했습니다. 흠잡을 곳이 없군요.', 'bard|[기쁨] 내가 만든 게 여왕님 식탁에 다 올라가네! 어이, 메이린. 너도 이리 와 봐.',
        'meyrin|[기쁨] 식탁보도 한 장도 안 찢었습니다요! 피니의 꽃을 가운데에 놓았습니다요!', 'tanaka|호호호. 선대께서도 이 정원의 수확물이 왕실 식탁에 오르는 날은 보지 못하셨지요.',
        'snake|[기쁨] ……피니가 해낼 줄 알았어, 라고 에밀리가 말했어.', 'grey|폐하, 이쪽이 그 흰 딸기입니다. 아, 제 몫은 따로 빼 뒀어요.',
        'phipps|폐하께서 전하라 하셨다. “그 작은 흰 딸기가 참 맛있더구나. 정원사에게 내 안부를 전해 주렴.”', 'lizzy|[놀람] 시엘, 들었어? 피니가 여왕 폐하께 칭찬받았어! 너무 멋져!',
        'soma|[기쁨] 당연하지! 이 흰 딸기, 내가 어제부터 몇 번이나 더 달라고 했는데!', 'ciel|그래서 내 몫까지 네가 먹은 거였어?', 'ciel|피니, 이리 와 봐.', '피니안|[기쁨] 네, 도련님!',
        'ciel|나도 그 백딸기 좀 먹어 보자. 아직 남은 게 있겠지?', 'ciel|잘했어, 피니. 앞으로도 이 정원은 네게 맡길게.', '피니안|[기쁨] 네! 도련님 드실 건 따로 챙겨 뒀어요!'] }
  ];
  // 본편은 철을 따라 열린다: 2장 여름, 3장 여름 15일, 4장 가을, 5장 가을 15일, 6장 겨울, 마지막 장은 이듬해 봄부터.
  const SAGA_FROM = [29, 43, 57, 71, 85, 113], sagaDate = d => { const x = F.getSeason({ day: d }); return `${x.year > 1 ? x.year + '년째 ' : ''}${x.name} ${x.day}일`; };
  SAGA.forEach((ch, i) => { ch.from = SAGA_FROM[i] || 0; });
  const available = (s, ch) => !ch.from || s.day >= ch.from;
  function sagaReady(s, ch) { return available(s,ch) && (!ch.need || ch.need(s)) && (!ch.cost || has(s, ch.cost)) && (!ch.primes || primeCount(s) >= ch.primes); }
  function sagaScene(s, who) {
    const sg = saga(s), ch = SAGA[sg.stage]; if (!ch || ch.who !== who || !available(s,ch)) return null;
    return { text: `본편 · ${ch.title}`, ready: sagaReady(s,ch), start: () => {
      if (SAGA[saga(s).stage] !== ch) return fail('본편 진행 상황이 바뀌었습니다. 다시 말을 걸어 주세요.');
      if (!available(s,ch)) return fail(`${sagaDate(ch.from)}부터 이어집니다.`);
      if (ch.need && !ch.need(s)) return fail(`${ch.title} · 조건: ${ch.hint}`);
      if (ch.cost && !has(s, ch.cost)) return fail(`${ch.title}에는 ${costText(ch.cost)}${josa(costText(ch.cost), '이', '가')} 필요합니다.`);
      if (ch.primes && primeCount(s) < ch.primes) return fail(`특상품 작물이 ${ch.primes}개 필요합니다. (지금 ${primeCount(s)}개) 비료를 준 밭에서 잘 나옵니다.`);
      spend(s, ch.cost); if (ch.primes) takePrimes(s, ch.primes);
      sg.stage++; const c = ensure(s), got = [grant(s, ch.reward)];
      for (const id of ch.reward.recipes || []) { c.recipes[id] = s.day; got.push(`조리법 ‘${I[id].name}’`); }
      if (sg.stage === 4) s.flags.ruinsOpen = true;
      if (ch.ending) { sg.ended = s.day; }
      remember(s, `본편 · ${ch.title}`, ch.memory); F.save(s);
      return ok(`본편 「${ch.title}」 완료 · ${got.filter(Boolean).join(' · ')}`, { lines: cast(ch.lines), sceneTitle: ch.title, ending: !!ch.ending });
    } };
  }
  function sagaTab(s, icon) {
    const sg = saga(s), c = ensure(s);
    const chapters = SAGA.map((ch, i) => {
      const done = i < sg.stage, cur = i === sg.stage, who = ALL_NAMES[ch.who], g = GUESTS[ch.who];
      if (!done && !cur) return '';   // 다음 장은 미리 보여 주지 않는다
      return `<div class="list-card ${done ? 'completed' : ''}"><div class="row"><h3>${i + 2}장 · ${ch.title}</h3><span class="tag ${done ? 'complete' : ''}">${done ? '완료' : sagaReady(s, ch) ? '보고 가능' : '진행 중'}</span></div>
        ${done ? `<p>${esc(ch.memory)}</p>` : ''}</div>`;
    }).join('');
    const people = Object.entries(GUESTS).filter(([id]) => !F.NPC_NAMES[id]).map(([id, g]) => { const st = gstate(s, id), known = st.met;
      return `<div class="list-card"><div class="row"><h3>${known ? g.name : '？？？'} <small>${known ? g.role : ''}</small></h3><span class="tag">${g.resident ? '저택에 삶' : visitDays(g)}${id === 'lizzy' ? ' · 숙박' : ''}</span></div>
        ${known ? `${window.heartRow ? window.heartRow(st.rel) : ''}<small class="progress-copy">선물 취향: ${G.tasteLine?.(s, id) || ''}</small>` : '<small class="progress-copy">아직 만나지 않았습니다.</small>'}</div>`; }).join('');
    const keeps = Object.keys(c.owned).filter(k => G.DECO[k]).map(k => `<span class="keepsake">${G.ART[k] && icon ? icon(k) : ''}${G.DECO[k][0]}</span>`).join(' ');
    return `${sg.ended ? `<div class="notice"><b>엔딩을 보았습니다 (${sg.ended}일째).</b> <button class="small-btn" data-content="saga:ending">엔딩 다시 보기</button></div>` : ''}
      ${chapters}${keeps ? `<h3 class="book-heading">받은 기념품</h3><div class="list-card"><p>${keeps}</p></div>` : ''}`;
  }

  /* ---------------- 엔딩 화면 ---------------- */
  function playEnding(s) {
    document.getElementById('endingCard')?.remove();
    const c = ensure(s), d = season(s), el = document.createElement('div'); el.id = 'endingCard';
    const rows = [['함께한 날', `${s.day}일 (${d.year}년째 ${d.name})`], ['출하 수입', `${coin(num(s.stats.earned))}`], ['도감 기록', `${count(s)}종`], ['납품 목록', `${Object.keys(c.bundles.done).length} / ${G.BUNDLES.length}`],
      ['만난 사람', `${Object.keys(F.NPC_NAMES).length + Object.keys(GUESTS).filter(id => !F.NPC_NAMES[id] && c.guests[id]?.met).length}명`], ['깊은 숲', s.flags.ruinsCleared ? '폐허 정리 완료' : '—']];
    el.innerHTML = `<div class="ending-inner"><img class="ending-art" src="assets/ending.webp?v=2" alt="가든파티에 모인 팬텀하이브 저택 사람들"><p class="ending-kicker">놀러와요 피니의 밭</p><h2>로열 워런트 정원사</h2>
      <p class="ending-copy">팬텀하이브의 밭이 왕실 납품 인증을 받았습니다.<br>내일도 팬텀하이브의 정원사 피니안은 해가 뜨기 전에 물뿌리개를 듭니다.</p>
      <dl>${rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>
      <p class="ending-thanks">플레이해 주셔서 고맙습니다. 정원은 계속 가꿀 수 있습니다.</p><button class="primary" id="endingClose">계속 가꾸기</button></div>`;
    document.body.appendChild(el);
    const notifyMusic = () => document.dispatchEvent(new Event('garden-ending-changed'));
    notifyMusic();
    const close = () => { el.remove(); notifyMusic(); document.removeEventListener('keydown', onKey, true); document.getElementById('world')?.focus(); };
    const onKey = e => { e.stopPropagation(); if (['Enter', 'Space', 'Escape', 'KeyX'].includes(e.code)) { e.preventDefault(); close(); } };
    document.addEventListener('keydown', onKey, true);
    el.querySelector('#endingClose').onclick = close; el.querySelector('#endingClose').focus();
  }

  /* ---------------- 방문객 대화 ---------------- */
  const firstGreeting = {
    grey: '정원사 군~ 여왕 폐하의 서신을 가져왔어.',
    phipps: '소년, 여왕 폐하의 서신을 가지고 왔다.'
  };
  function guest(s, id) {
    const g = GUESTS[id]; if (!g) return null;
    const st = gstate(s, id), c = ensure(s), choices = [];
    if (!st.met) { st.met = s.day; F.save(s); }
    const letter = st.met === s.day && !c.npcLife?.letters?.[id] && firstGreeting[id];
    const story = sagaScene(s, id); if (story) choices.push(story);
    if (!F.talkedToday(s, id)) choices.push({ text: '이야기 나누기', start: () => {
      if (F.talkedToday(s, id)) return fail('오늘은 이미 이야기를 나눴습니다.');
      // 사용인처럼 질문 하나에 대답 둘(guest-topics.js). 화제가 없는 손님은 예전처럼 한마디.
      const topics = window.GuestTopics?.[id];
      if (topics?.length) {
        // 질문을 듣는 순간 그날의 대화로 친다(친밀도 기본분). 잘 통하는 대답을 고르면 조금 더 오른다.
        // 비 오는 날에는 바깥에서 놀자는 화제(피크닉 등)를 꺼내지 않는다.
        const fit = s.weather === 'rain' ? topics.filter(t => !/피크닉|소풍/.test(t[0])) : topics, pool = fit.length ? fit : topics;
        const [question, ...answers] = pool[F.dailyTopic(s, 'guestTopic:' + id, pool.length)];
        const delta = addAffinity(st, F.AFFINITY.talk);
        st.talked = s.day; st.chat = num(st.chat) + 1; F.save(s);
        return ok(`${g.name} ${affinityText(delta)}`, { lines: [question], choices: answers.map(([text, reply, score]) => ({ title: text, start: () => {
          let extra = '';
          if (st.answered !== s.day) { st.answered = s.day; if (score >= 3) extra = `${g.name} ${affinityText(addAffinity(st, .25))}`; F.save(s); }
          return ok(extra, { lines: ['피니안|' + text, reply] });
        } })) });
      }
      const line = g.chat[F.dailyTopic(s, 'guest:' + id, g.chat.length)];
      const delta = addAffinity(st, F.AFFINITY.talk);
      st.talked = s.day; st.chat = num(st.chat) + 1;
      F.save(s);
      return ok(`${g.name} ${affinityText(delta)}`, { lines: [line] });
    } });
    const rq = g.requests[st.req];
    if (rq && (st.asked || has(s, rq.want))) {
      const direct = !st.asked, ready = has(s, rq.want);
      choices.push({ text: `부탁 · ${rq.title} ${direct ? '· 바로 전달' : '(' + costText(rq.want) + ')'}`, ready, pending: !ready, start: () => {
        if (g.requests[st.req] !== rq) return fail('부탁 내용이 바뀌었습니다. 다시 확인해 주세요.');
        if (!has(s, rq.want)) return ok(`필요: ${Object.entries(rq.want).map(([k, n]) => `${I[k].name} ${Math.min(n, F.owned(s,k))}/${n}`).join(' · ')}`, { lines: [G.SHORT?.[id] || '이걸로는 부족한데요?'], short: true });
        const variety = window.GardenVariety, deliver = () => spend(s, rq.want);
        if (variety?.use) variety.use(s, deliver, { high: () => !variety.V(s).opt.useLow }, ['bag']);
        else deliver();
        st.req++; st.asked = false;
        const delta = addAffinity(st, F.AFFINITY.favor), got = grant(s, rq.reward);
        remember(s, `${g.name}의 부탁 · ${rq.title}`, `${costText(rq.want)}${josa(costText(rq.want), '을', '를')} 가져다주었다.`); F.save(s);
        const lines = direct ? [rq.ask, '피니안|마침 딱 가지고 있어요!', rq.done] : [rq.done];
        return ok(`부탁 완료 · ${g.name} ${affinityText(delta)} · ${got}`, { lines, sceneTitle: rq.title, done: true });
      } });
    } else if (rq) choices.push({ text: `부탁 듣기 · ${rq.title}`, start: () => {
      if (g.requests[st.req] !== rq || st.asked) return fail('이미 확인한 부탁입니다.');
      st.asked = true; F.save(s);
      return ok(`부탁 · ${rq.title} · ${costText(rq.want)}`, { lines: [rq.ask], sceneTitle: rq.title, accepted: [`${g.name} · ${rq.title}`, `${costText(rq.want)} · 수첩에서 진행을 볼 수 있습니다`] });
    } });
    const b = g.bonds[st.bond];
    if (b && st.rel >= b.rel) choices.push({ text: `일화 · ${b.title}`, start: () => {
      if (b.need && !b.need(s)) return fail(`${b.title} · 조건: ${b.hint}`);
      st.bond++; const got = [b.reward.gold || b.reward.items ? grant(s, b.reward) : ''];
      if (b.reward.recipe) { c.recipes[b.reward.recipe] = s.day; got.push(`조리법 ‘${I[b.reward.recipe].name}’`); }
      if (b.guard) { c.snakeGuard = s.day; got.push('뱀들이 밭을 지켜 특상품이 조금 더 잘 나옵니다'); }
      remember(s, `${g.name} · ${b.title}`, b.memory); F.save(s);
      return ok(`일화 · ${b.title} · ${got.filter(Boolean).join(' · ')}`, { lines: cast(b.lines), sceneTitle: b.title });
    } });
    if (id === 'lau') {
      const goods = Object.keys(s.inventory).filter(k => (I[k]?.type === 'goods' || ['jam', 'blueberry_jam', 'apple_cordial', 'cheese', 'white_strawberry'].includes(k)) && num(s.inventory[k]) > 0);
      if (st.trade !== s.day && goods.length) choices.push({ text: '물건 팔기 (값 1.5배, 하루 한 종류)', prompt: '어느 물건을 보여 주겠나?', menu: goods.slice(0, 6).map(k => ({ text: `${I[k].name} ${s.inventory[k]}개 · ${coin(Math.floor(I[k].sell * 1.5) * s.inventory[k])}`, start: () => {
        const n = num(s.inventory[k]), gold = Math.floor(I[k].sell * 1.5) * n; F.removeItem(s, k, n); s.gold += gold; s.stats.earned = num(s.stats.earned) + gold; st.trade = s.day; F.save(s);
        return ok(`${I[k].name} ${n}개를 ${coin(gold)}에 팔았습니다.`, { lines: ['좋은 거래였어. 이건 동쪽에서 잘 팔릴 거야.'] });
      } })) });
    }
    if (id === 'nina') {
      const stock=Object.keys(OUTFITS).filter(k=>!c.outfits[k]);
      if (stock.length) choices.push({text:'도련님 옷 맞추기', prompt:'정원사 소년, 백작님 옷을 맞추러 왔어? 먼저 옷을 골라 봐! 옷감은 방직기에서 짜 오면 돼.',
        menu:stock.map(k=>orderMenu(s,k))});
    }
    choices.push({ text: '대화 마치기', end: true });
    return { hello: letter || pick(g.hello, s.day + id.length), letter, choices };
  }

  G.extend({
    ensure(c, s) {
      visitSeed = Math.floor(num(c.guestSeed)) || 0;
      for (const k of ['guests', 'outfits']) if (!rec(c[k])) c[k] = {};
      if (!rec(c.saga)) c.saga = { stage: 0 }; c.saga.stage = Math.max(0, Math.min(SAGA.length, num(c.saga.stage)));
      if (c.saga.stage >= 4) s.flags.ruinsOpen = true;
      // 스네이크는 사용인이다: 친밀도는 사용인 쪽(relationships)과 예전 손님 기록 중 큰 값으로 맞춘다.
      if (rec(s.relationships)) {
        const g = rec(c.guests.snake) ? c.guests.snake : (c.guests.snake = {});
        const v = Math.max(+s.relationships.snake || 0, +g.rel || 0);
        s.relationships.snake = v; g.rel = v; if (!g.met) g.met = num(s.day) || 1;
        // 사용인 일화(풋맨의 이름표)를 본 뒤에는 손님 일화의 첫 장을 건너뛴다.
        if (s.household?.snake?.scene && num(g.bond) < 1) g.bond = 1;
      }
    },
    scenes(s, npc) {
      const out = [], c = ensure(s), story = sagaScene(s, npc);
      if (story) out.push({ title: story.text, ready: story.ready, start: story.start });
      if (npc === 'snake') {   // 사용인 메뉴에서도 예전 일화(뱀이 지키는 밭)를 이어서 볼 수 있다
        const st = gstate(s, 'snake'), b = GUESTS.snake.bonds[num(st.bond)];
        if (b && num(st.bond) >= 1 && num(s.relationships.snake) >= b.rel) out.push({ title: `일화 · ${b.title}`, start: () => {
          if (b.need && !b.need(s)) return fail(`${b.title} · 조건: ${b.hint}`);
          st.bond = num(st.bond) + 1; const got = [b.reward.gold || b.reward.items ? grant(s, b.reward) : ''];
          if (b.guard) { c.snakeGuard = s.day; got.push('뱀들이 밭을 지켜 특상품이 조금 더 잘 나옵니다'); }
          remember(s, `스네이크 · ${b.title}`, b.memory); F.save(s);
          return ok(`일화 · ${b.title} · ${got.filter(Boolean).join(' · ')}`, { lines: cast(b.lines), sceneTitle: b.title });
        } });
      }
      if (npc === 'ciel') {
        const change=wardrobe(s,c);
        if (change) out.push(change);
      }
      if (npc === 'ciel') for (const [k, o] of Object.entries(OUTFITS)) if (c.outfits[k] === 'made') out.push({ title: `옷 선물하기 · ${o[0]}`, mark: '!', start: () => {   // 지어 둔 옷이 있으면 시엘 머리 위에 느낌표가 뜬다
        if (c.outfits[k] !== 'made') return fail('이미 선물한 옷입니다.');
        c.outfits[k] = 'given'; c.cielOutfit = k; applyOutfit(s); const gain = F.AFFINITY.award(s, 'ciel', 10);
        remember(s, `도련님께 드린 옷 · ${o[0]}`, '니나 씨에게 맞춘 옷을 도련님께 드렸다.'); F.save(s);
        return ok(`${o[0]}${josa(o[0], '을', '를')} 선물했습니다 · 시엘 ${affinityText(gain)}`, { lines: ['피니안|[기쁨] 도련님, 제가 모은 재료로 니나 씨가 지어 주셨어요!', o[2]], sceneTitle: '도련님의 새 옷' });
      } });
      return out;
    },
    tabs: { saga: sagaTab },
    actions: { saga: (s, a) => { if (a === 'ending' && saga(s).ended) { playEnding(s); return ok('', { close: true }); } return fail('아직 볼 수 없습니다.'); } },
    dayMarks(s, day) {
      useSeed(s);
      if (!F.opened(s) && day < 4) return '';   // 첫 사흘(안내 기간) 뒤의 날은 미리 보여 준다
      // 손님은 사흘 머물지만 달력에는 도착하는 날만 표시한다.
      const names = Object.entries(GUESTS).filter(([, g]) => !g.resident && stayOf(g, day)?.k === 0 && (!g.gate || g.gate(s))).map(([id, g]) => id==='edward'?'에드워드':g.name.split(' ').pop());
      return names.length ? `<i class="cal-guest">${names.join('·')}</i>` : '';
    },
    sleep(s, notes) {
      useSeed(s);
      const here = Object.entries(GUESTS).filter(([id, g]) => !g.resident && visitDay(g, s.day) && F.opened(s) && (!g.gate || g.gate(s)));
      const today = here.filter(([, g]) => stayOf(g, s.day)?.k === 0).map(([, g]) => g.name), stay = here.filter(([, g]) => stayOf(g, s.day)?.k > 0).map(([, g]) => g.name);
      if (today.length) notes.push(`오늘은 ${today.join(', ')}${josa(today[today.length - 1], '이', '가')} 저택을 찾아옵니다.${stay.length ? ` (머무는 중 · ${stay.join(', ')})` : ''}`);
    }
  });
  Object.assign(G, { applyOutfit, outfitSheet, mapFace, guestGift, guestSprite, GUESTS, SAGA, OUTFITS, guest, playEnding, castLines: cast, primeCount, sagaState: saga, guestPresent: present });
})();
