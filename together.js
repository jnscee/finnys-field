/* 사람들과 함께: 같이 하기(하루 한 번), 물어보기(화제 고르기), 하인들의 저녁 식사.
   이 팬게임을 위한 창작 대사이며 원작의 인용이 아니다. 진행은 s.content.social 아래에 저장한다. */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G) return;
  const { I, num, rec, ok, fail, josa, ensure, hash } = G._;
  const NAME = { sebastian: '세바스찬', bard: '바르도', meyrin: '메이린', tanaka: '타나카', ciel: '시엘', snake: '스네이크' };
  const CALL = { sebastian: '세바스찬 씨', bard: '바르도 씨', meyrin: '메이린 씨', tanaka: '타나카 씨', ciel: '도련님', snake: '스네이크' };
  const P = '피니안|';
  const social = s => { const c = ensure(s); if (!rec(c.social)) c.social = {}; for (const k of ['together', 'asked']) if (!rec(c.social[k])) c.social[k] = {}; return c.social; };
  // 함께하는 일은 모두 그날의 '대화' 한 번으로 친다(스타듀밸리와 같은 하루 +20점).
  const rel = (s, id) => G.talkGain ? G.talkGain(s, id) : 0;

  /* ───────── 같이 하기 ─────────  [제목, 대사, 덤] */
  const TOGETHER = {
    sebastian: [
      ['저녁 점검 따라가기', ['피니, 마침 잘 왔습니다. 창문 걸쇠를 확인하러 가는 길입니다.', P + '저도 같이 갈게요! 뭘 보면 돼요?', '걸쇠가 끝까지 내려가 있는지만 보세요. 힘을 줘서 누르진 말고요.', P + '……하나가 휘어 있어요.', '괜찮습니다. 그건 원래 휘어 있었습니다. 지난달에 피니가 닫은 창이니까요.']],
      ['홍차 우리는 것 구경하기', ['물이 끓고 나서 삼 분입니다. 그보다 길면 떫어집니다.', P + '삼 분이 얼마나 긴지 모르겠어요.', '모래시계가 다 떨어질 때까지입니다. 뒤집어 보시겠어요?', P + '네! ……아, 유리가.', '……모래시계는 제가 뒤집겠습니다. 피니는 향만 맡아 보세요.']],
      ['은식기 닦는 것 돕기', ['포크는 날 사이를 먼저 닦습니다. 천을 접어서 이렇게요.', P + '이렇게요?', '네. 힘은 지금의 절반이면 충분합니다.', P + '절반…… 이 정도요?', '좋습니다. 구부러지지 않은 포크는 오늘 처음 보는군요. 잘 하셨습니다.']]
    ],
    bard: [
      ['감자 껍질 같이 벗기기', ['마침 손이 모자랐어. 감자 좀 깎아 봐.', P + '네! ……어, 감자가 작아졌어요.', '껍질만 벗기랬지 누가 반을 깎아 내래. 칼을 눕혀.', P + '이렇게요? 오, 길게 벗겨져요!', '그렇지. 열 개만 더 해 줘. 끝나면 빵 하나 줄게. 세바스찬이 구운 거라 안심해도 돼.'], 'bread'],
      ['스튜 간 보기', ['어이 피니, 이거 간 좀 봐라. 내 혀는 화약 맛에 절어서 믿을 수가 없어.', P + '음…… 탄 맛이 나요.', '탄 맛? 그건 불맛이라고 하는 거야.', P + '숟가락이 냄비 바닥에 붙었는데요.', '……저녁은 세바스찬한테 맡기자. 이건 우리 둘만 아는 거다.']],
      ['화덕 불 지키기', ['빵 들어갔어. 불이 세지면 말해 줘.', P + '지금은 센 거예요, 약한 거예요?', '장작이 탁탁거리면 센 거고 조용하면 약한 거야. 소리로 봐.', P + '……탁탁거려요!', '그럼 장작을 하나 빼. ……오, 안 탔다. 내가 구운 빵이 안 탄 건 처음이야.']]
    ],
    meyrin: [
      ['빨래 같이 널기', ['피니 씨, 마침 잘 오셨습니다요! 시트가 너무 커서 혼자서는 끝이 안 잡힙니다요.', P + '제가 저쪽 끝을 잡을게요! 하나, 둘!', '아앗, 너무 높습니다요! 제 발이 떴습니다요!', P + '아, 죄송해요! 살살 내릴게요.', '후우……. 그래도 주름 하나 없이 널렸습니다요. 감사합니다요!']],
      ['복도 창문 닦기', ['위쪽 창은 제 손이 안 닿습니다요. 사다리는 지난주에 제가 부러뜨려서…….', P + '그럼 제가 메이린 씨를 들어 드릴게요!', '네? 아, 아니 그건 좀…… 우와아, 높습니다요!', P + '닿아요?', '닿습니다요! 이렇게 편한 사다리는 처음입니다요!']],
      ['찻잔 나르기', ['쟁반은 세 개인데 손은 두 개입니다요…….', P + '하나는 제가 들게요.', '조심하십시오요, 그건 도련님이 아끼시는 잔입니다요!', P + '손가락 끝으로만 들게요. ……도착!', '하나도 안 깨졌습니다요! 저, 저도 안 깼습니다요! 오늘은 기념일입니다요!']]
    ],
    tanaka: [
      ['차 한 잔 하기', ['호호호. 피니안 씨, 마침 물이 끓었습니다. 한 잔 하시지요.', P + '감사합니다! ……쓴데 맛있어요.', '녹차입니다. 천천히 드십시오.', P + '타나카 씨는 매일 이걸 마셔요?', '호호호. 매일 같은 것을 마시면 달라진 날을 알 수 있습니다.'], 'rest'],
      ['정원 수첩 같이 보기', ['호호호. 올해 밭에 심은 것을 적어 볼까요.', P + '저는 글씨를 잘 못 써서요. 그림으로 그려도 돼요?', '물론입니다. 예전 정원사도 그림으로 적었습니다.', P + '그럼 이건 순무예요. 이건…… 순무처럼 보이지만 당근이에요.', '호호호. 알아볼 수 있습니다. 충분합니다.']],
      ['연못가에 앉아 있기', ['호호호. 오늘은 잉어가 얌전하군요.', P + '아무것도 안 하고 앉아 있어도 돼요?', '이것도 일입니다. 정원이 어떤지 보는 일이지요.', P + '……바람 소리가 들려요. 일할 때는 몰랐는데.', '호호호.'], 'rest']
    ],
    ciel: [
      ['체스 상대하기', ['피니. 거기 앉아. 세바스찬이 자리를 비워서 상대가 없어.', P + '저는 규칙을 모르는데요!', '말은 내가 대신 옮겨 줄 테니까 어디로 갈지만 말해.', P + '그럼 저 말 모양으로 생긴 걸 제일 앞으로요!', '……그 수는 책에 없네. 재미있어. 한 판 더 해.']],
      ['밭 이야기 보고하기', ['이번 주 밭은 어때.', P + '싹이 많이 올라왔어요! 어제는 무당벌레도 봤어요.', '무당벌레는 보고에 필요 없어.', P + '진딧물을 먹어 줘요!', '……그럼 필요한 보고네. 계속해.']],
      ['간식 시간에 불려 가기', ['혼자 먹기엔 많아. 하나 가져가.', P + '와, 스콘이다! 정말 먹어도 돼요?', '남으면 세바스찬이 잔소리를 하니까.', P + '맛있어요! 도련님, 잼을 발라 드릴까요?', '……내 건 내가 발라. 네가 바르면 스콘이 부서져.']]
    ],
    snake: [
      ['뱀들 수 세기 돕기', ['하나, 둘…… 오스카가 또 이불 속에 숨었어, 라고 에밀리가 말했어.', P + '여기 있어요! 꼬리가 보여요!', '……피니 눈 좋다, 라고 오스카가 말했어. 들켜서 분하대.']],
      ['연못가 돌에서 볕 쬐기', ['……여기 앉아. 돌이 따뜻해, 라고 브론테가 말했어.', P + '정말 따뜻해요! 졸려요…….', '……조금 자도 돼. 뱀들이 지켜 줄게, 라고 단이 말했어.'], 'rest']
    ]
  };

  /* ───────── 물어보기 ───────── */
  const PROMPT = { sebastian: '무엇이 궁금합니까, 피니?', bard: '뭔데. 말해 봐.', meyrin: '무, 무엇이든 물어보십시오요!', tanaka: '호호호. 무엇이든 물어보십시오.', ciel: '짧게 해.', snake: '……뭐가 궁금해? 라고 에밀리가 물었어.' };
  // 친밀도 0 / 20 / 40 / 60에서 하나씩 열린다.
  const SELF = {
    sebastian: [
      [P + '세바스찬 씨는 언제 자요?', '집사는 주인이 잠든 뒤에 자고, 주인이 깨기 전에 일어납니다.', P + '그럼 거의 안 자는 거네요!', '후후. 그렇게 되겠죠.'],
      [P + '세바스찬 씨는 못하는 게 뭐예요?', '글쎄요. 못한다고 말할 만한 건 떠오르지 않는군요.', P + '우와~', '팬텀하이브 가의 집사라면 이 정도는 할 수 있어야죠.'],
      [P + '세바스찬 씨도 좋아하는 게 있어요?', '……고양이를 좋아합니다.', P + '고양이요? 의외예요!', '변덕스럽고 말이 없고, 발바닥이 부드럽죠. 흠잡을 데가 없습니다.'],
      [P + '세바스찬 씨는 이 저택이 좋아요?', '지루하지는 않군요. 피니가 온 뒤로 창틀을 고치는 솜씨가 늘었습니다.', P + '헤헤, 죄송해요.', '……뭐, 무거운 짐은 피니가 한 번에 옮겨 주니 계산은 맞습니다.']
    ],
    bard: [
      [P + '바르도 씨는 왜 요리사가 됐어요?', '사람 먹이는 일이 하고 싶었어. 전쟁터에선 그럴 일이 없었으니까.', P + '근데 요리는 세바스찬 씨가 다 하잖아요.', '……마음은 내가 제일 요리사야.'],
      [P + '바르도 씨 고향은 어디예요?', '미국이야. 바다 건너서 한참 가야 돼.', P + '거기에도 순무가 있어요?', '있지. 옥수수가 더 많지만. 네 밭에 옥수수가 열리면 고향 음식을 해 줄게.'],
      [P + '화염방사기는 왜 주방에 있어요?', '빨리 익히려고.', P + '빨리 타던데요.', '……그건 화력 조절 문제야. 연구 중이라고.'],
      [P + '바르도 씨는 여기 계속 있을 거예요?', '당연하지. 그보다 너, 오늘 점심 먹었어? 또 밭에서 순무 날로 씹었지?', P + '어떻게 알았어요?!', '입가에 흙 묻었잖아. 씻고 와. ……뭐 그런 거까지 챙기냐고? 몰라, 버릇이야.']
    ],
    meyrin: [
      [P + '메이린 씨는 안경이 없으면 안 보여요?', '가까운 건 안 보이고 먼 건 너무 잘 보입니다요.', P + '그럼 저는 지금 흐려요?', '피니 씨는 노란 덩어리로 보입니다요!'],
      [P + '메이린 씨는 왜 자꾸 넘어져요?', '바닥이 갑자기 가까워지는 겁니다요…….', P + '치마가 길어서 그런 거 아니에요?', '그, 그럴 수도 있습니다요! 하지만 메이드 옷은 이 길이여야 합니다요!'],
      [P + '메이린 씨는 메이드 일 중에 뭐가 제일 자신 있어요?', '자, 자신 있는 것 말입니까요? ……접시를 깨는 소리로 몇 장인지 맞히는 것입니다요.', P + '그건 메이드 일이 아닌 것 같은데요.', '저도 그렇게 생각합니다요…….'],
      [P + '메이린 씨는 쉬는 날에 뭐 해요?', '연애 소설을 읽습니다요……. 아, 세바스찬 씨께는 비밀입니다요!', P + '왜요?', '왜, 왜긴요! 아무튼 비밀입니다요!'],
      [P + '메이린 씨는 여기 와서 좋아요?', '좋습니다요! 근데 피니 씨, 어제 제 몫의 스콘 드셨지요?', P + '아, 아니에요! ……반만요.', '역시! 오늘 피니 씨 푸딩은 제가 반 먹겠습니다요!']
    ],
    tanaka: [
      [P + '타나카 씨는 이 저택에 얼마나 계셨어요?', '호호호. 선대 어르신 때부터입니다. 피니안 씨가 태어나기 전이지요.'],
      [P + '타나카 씨는 왜 항상 차를 마셔요?', '호호호. 차를 마시는 동안에는 서두를 수가 없으니까요.'],
      [P + '옛날 정원은 어땠어요?', '장미가 많았습니다. 지금보다 조용했고요.', P + '지금은 시끄러워요?', '호호호. 지금이 더 좋습니다.'],
      [P + '타나카 씨, 저 잘하고 있어요?', '호호호. 정원은 정원사를 닮습니다.', P + '그럼 우리 정원은요?', '밝고, 튼튼하고, 가끔 울타리가 부러져 있지요. 좋은 정원입니다.']
    ],
    ciel: [
      [P + '도련님은 채소를 좋아하세요?', '……먹을 수는 있어.', P + '당근은요?', '그 질문은 여기까지야.'],
      [P + '도련님은 맨날 서류만 보세요?', '회사 일이야. 안 보면 쌓여.', P + '밭이랑 똑같네요! 잡초도 안 뽑으면 쌓여요.', '……내 일을 잡초에 비유한 건 네가 처음이야.'],
      [P + '도련님은 단것 중에 뭐가 제일 좋아요?', '가토 쇼콜라. 세바스찬한테는 말하지 마.', P + '세바스찬 씨는 이미 아실 것 같은데요.', '……알겠지. 그래도 말하지 마.'],
      [P + '도련님, 정원이 마음에 드세요?', '네가 제초제를 통째로 부어서 민둥산을 만들었을 때보다는 낫지.', P + '그, 그건 잊어 주세요!', '……그리고 너 감기 기운 있지? 코 훌쩍이는 소리 2층까지 들려. 오늘은 일찍 자.']
    ],
    snake: [
      [P + '스네이크는 뱀들 말을 어떻게 알아들어요?', '……그냥 들려, 라고 오스카가 말했어.', P + '신기해요!', '……피니는 꽃들 말이 안 들려? 라고 에밀리가 물었어.'],
      [P + '서커스에 있을 때는 어땠어요?', '……뱀들이랑 같이 있었어. 그건 지금이랑 같아, 라고 키츠가 말했어.', P + '다른 건요?', '……여기는 밥이 따뜻해. 이건 내가 하는 말이야.'],
      [P + '풋맨 일은 이제 익숙해요?', '손님 앞에서 말을 해야 해서 어려워, 라고 와일드가 말했어.', P + '뱀들이 대신 말해 주면 되잖아요!', '……그래서 세바스찬한테 혼났어, 라고 와일드가 말했어.'],
      [P + '뱀들 중에 누가 제일 좋아요?', '……그런 거 물으면 다들 삐쳐, 라고 에밀리가 말했어.', P + '앗, 미안해요!', '……다 좋아. 피니도. 이건 내가 하는 말이야.']
    ]
  };
  const OTHERS = {
    sebastian: {
      bard: [P + '바르도 씨 요리는 어때요?', '불을 쓰지 않는 요리라면 믿을 만합니다.', P + '샐러드요?', '네. 샐러드는 훌륭하죠.'],
      meyrin: [P + '메이린 씨는 어때요?', '성실합니다. 접시가 그 성실함을 따라가지 못할 뿐이죠.'],
      ciel: [P + '도련님은 어떤 분이에요?', '한번 정한 일은 물리지 않는 분입니다. 피니를 정원사로 두신 것도 그렇고요.'],
      tanaka: [P + '타나카 씨는 어때요?', '이 저택에서 제가 유일하게 일을 가르쳐 드릴 수 없는 분이죠.', P + '왜요?', '이미 다 알고 계시니까요. 차 시간만큼은 저도 따릅니다.'],
      snake: [P + '스네이크는 어때요?', '말수는 적지만 일은 꼼꼼합니다. 뱀들이 도와주니 손이 많은 셈이죠.', P + '뱀들도 일해요?', '오스카가 은식기를 세는 걸 봤습니다. 틀린 적이 없더군요.']
    },
    bard: {
      sebastian: [P + '세바스찬 씨는 어때요?', '얄밉게 뭐든 잘하지. 내 통구이가 탄 날엔 꼭 저녁이 미리 준비돼 있더라.', P + '다행이잖아요!', '그러니까 더 얄밉다는 거야.'],
      meyrin: [P + '메이린 씨는 어때요?', '접시 깨는 솜씨는 저택 제일이지. ……그래도 급할 땐 제일 믿을 만해.'],
      tanaka: [P + '타나카 씨는 어때요?', '저 양반이 "호호호" 하고 웃으면 이상하게 다 괜찮은 것 같아져.'],
      ciel: [P + '도련님은 어때요?', '쪼그만 게 무섭다니까. 지난번에 내 화염방사기 압수당했어.', P + '그건 바르도 씨가 커튼을 태워서잖아요.', '커튼이 약했던 거야! ……아무튼 도련님 말은 잘 들어. 너까지 압수당하면 곤란하니까.'],
      snake: [P + '스네이크는 어때요?', '처음엔 뱀 때문에 주방 근처에 오지 말라고 했는데…… 쥐가 싹 사라졌어.', P + '그럼 좋은 거네요!', '그래서 요즘은 남은 고기를 챙겨 둬. 뱀들 몫으로.']
    },
    meyrin: {
      sebastian: [P + '세바스찬 씨는 어때요?', '세, 세바스찬 씨는…… 완벽하십니다요……!', P + '메이린 씨, 얼굴이 빨개요.', '안경에 김이 서린 겁니다요!'],
      bard: [P + '바르도 씨는 어때요?', '주방에서 큰 소리가 나면 일단 양동이를 들고 갑니다요.'],
      ciel: [P + '도련님은 어때요?', '무서워 보이시지만 안경을 골라 주신 분입니다요. 저는 그걸로 충분합니다요.'],
      tanaka: [P + '타나카 씨는 어때요?', '타나카 씨가 차를 주시면 접시를 깬 일도 금방 잊힙니다요.', P + '깬 건 그대로잖아요.', '마음이 잊는 겁니다요! 접시는…… 세바스찬 씨가 기억하십니다요.'],
      snake: [P + '스네이크는 어때요?', '처음에는 무서웠습니다요……. 그런데 에밀리가 빨래집게를 물어다 줬습니다요.', P + '착하네요!', '이제는 빨래 널 때 같이 있으면 든든합니다요!']
    },
    tanaka: {
      ciel: [P + '도련님은 어릴 때 어땠어요?', '호호호. 잘 웃는 분이셨습니다. 지금도 가끔은 웃으십니다. 피니안 씨가 울타리를 부러뜨린 날이라든가요.'],
      sebastian: [P + '세바스찬 씨는 어때요?', '호호호. 훌륭한 집사입니다. 이 늙은이가 차만 마셔도 될 만큼요.'],
      bard: [P + '바르도 씨는 어때요?', '호호호. 그 사람의 주먹밥은 맛있습니다. 불을 안 쓰니까요.'],
      meyrin: [P + '메이린 씨는 어때요?', '호호호. 접시는 자주 깨지만 손님 앞에서는 한 번도 넘어진 적이 없습니다.', P + '정말요?', '호호호. 정말입니다. 사람은 중요한 순간을 아는 법이지요.'],
      snake: [P + '스네이크는 어때요?', '호호호. 조용한 젊은이입니다. 뱀들과 함께 제 찻잔 옆에 앉아 있곤 하지요.']
    },
    ciel: {
      sebastian: [P + '세바스찬 씨는 어때요?', '유능해. 그게 다야.', P + '칭찬이에요?', '사실을 말한 거야.'],
      tanaka: [P + '타나카 씨는 어때요?', '타나카는 타나카야. 이 저택에서 제일 오래된 건 벽이 아니라 그 사람이지.'],
      bard: [P + '바르도 씨는 어때요?', '요리사로 고용했는데 요리를 못해. 주방 수리비가 장부에 따로 잡혀 있어.', P + '그럼 왜 계속 두세요?', '……세바스찬이 혼자 다 하면 재미없잖아.'],
      snake: [P + '스네이크는 어때요?', '말을 뱀들한테 시키는 녀석이지. 덕분에 이 저택은 대답이 두 배로 늘었어.', P + '시끄러워졌어요?', '너희 넷이 원래 시끄러웠어.'],
      meyrin: [P + '메이린 씨는 어때요?', '접시 값이 장부에 따로 잡혀 있어. ……그래도 내보낼 생각은 없어.']
    },
    snake: {
      sebastian: [P + '세바스찬 씨는 어때요?', '……눈빛만으로 뱀들을 방에 들여보내, 라고 와일드가 말했어.', P + '무서워요?', '……조금. 그래도 뱀들 수를 한 번도 안 틀렸어, 라고 키츠가 말했어.'],
      bard: [P + '바르도 씨는 어때요?', '요리를 폭탄으로 한대, 라고 단이 말했어.', P + '그래도 맛있을 때도 있어요!', '……남은 고기를 뱀들 몫으로 챙겨 줘. 그래서 좋아, 라고 오스카가 말했어.'],
      meyrin: [P + '메이린 씨는 어때요?', '처음엔 뱀을 보고 소리를 질렀어, 라고 에밀리가 말했어.', P + '지금은요?', '……에밀리한테 리본을 달아 줬어. 에밀리가 자랑하고 다녀.'],
      tanaka: [P + '타나카 씨는 어때요?', '호호호, 하고 웃어. 뱀들이 따라 하려다 혀만 날름거려, 라고 괴테가 말했어.', P + '귀여워요!', '……타나카 씨 옆은 따뜻해. 찻잔이 있어서.'],
      ciel: [P + '도련님은 어때요?', '……스마일은 여기 있어도 된다고 했어, 라고 와일드가 말했어.', P + '도련님은 말은 그렇게 해도 다정하시잖아요.', '……응. 그래서 일은 제대로 할 거야. 이건 내가 하는 말이야.']
    }
  };
  const TODAY = {   // [맑은 날, 비 오는 날, 저녁]
    sebastian: ['볕이 좋군요. 밭이 금방 마를 테니 물을 넉넉히 주세요. 다만 지난번처럼 제초제를 물인 줄 알고 뿌리지는 마시고요.', '비가 오는군요. 물 주는 수고는 덜었겠습니다. 대신 흙 묻은 장화는 현관에서 벗어 주세요.', '하루가 저물었군요. 도구는 제자리에 두고 들어오세요.'],
    bard: ['날 좋네. 이런 날은 밖에서 구워 먹어야 되는데. ……세바스찬이 허락을 안 하지.', '비 오는 날엔 스튜지. 채소 남는 게 있으면 가져와.', '저녁 준비하느라 바빠. ……세바스찬이. 나는 불 끄는 중이고.'],
    meyrin: ['빨래가 잘 마르는 날입니다요! 시트를 전부 널 겁니다요! ……세제 대신 밀가루를 넣은 것 같지만요.', '비가 와서 빨래를 못 넙니다요……. 복도에 줄을 쳤더니 세바스찬 씨가 한숨을 쉬셨습니다요.', '오늘은 접시를 두 장밖에 안 깼습니다요! 좋은 하루였습니다요!'],
    tanaka: ['호호호. 볕이 좋으니 차 맛도 좋습니다.', '호호호. 빗소리를 들으며 마시는 차도 좋지요.', '호호호. 하루가 무사히 갔군요.'],
    ciel: ['날씨? 창밖은 안 봤어. ……밝긴 하네.', '비 오는 날은 마차가 늦어. 서류도 늦고.', '벌써 이런 시간이야. 넌 일찍 자. 내일도 밭에 나가야 하잖아.'],
    snake: ['……오늘은 햇볕이 좋아서 다들 밖에 나가 있어, 라고 브론테가 말했어.', '비 와. 뱀들은 비를 좋아해. ……나는 우산이 좋아. 이건 내 말이야.', '……이제 뱀들 수를 셀 시간이야. 하나라도 없으면 찾으러 가야 해, 라고 단이 말했어.']
  };

  /* ───────── 동행: 친밀도 30(하트 세 칸)부터 침입자를 잡으러 같이 간다 ───────── */
  const BUDDY = {
    snake: { min: 30, hp: 105, range: 185, every: 2, damage: 20,
      join: '……길은 우리가 잘 알아. 같이 가자고 에밀리가 말했어.',
      lines: ['에밀리, 부탁해.', '저쪽이야…… 라고 오스카가 말했어.'],
      chat: ['……저 풀숲에 작은 길이 있대. 에밀리가 알려 줬어.', '다들 네 모자 위에서 햇볕을 쬐고 싶대.'],
      leave: '……먼저 돌아갈게. 조심해서 와, 라고 에밀리가 말했어.' },
    meyrin: { min: 30, hp: 90, range: 300, every: 1.8, damage: 22, join: '저, 저도 가도 됩니까요? 안경은…… 벗고 가겠습니다요!', lines: ['명중입니다요!', '거기입니다요!', '피니 씨, 왼쪽입니다요!'],
      chat: ['숲은 멀리까지 잘 보여서 좋습니다요. 가까운 나뭇가지에는 자꾸 걸리지만요…….', '피니 씨 뒤는 제가 보고 있겠습니다요!', '안경을 벗으니 피니 씨 얼굴이 흐릿합니다요. 노란 덩어리입니다요.'], leave: '그럼 저는 빨래를 걷으러 가 보겠습니다요! 조심히 다니십시오요!' },
    bard: { min: 30, hp: 150, range: 170, every: 2.6, damage: 16, area: 110, join: '좋아, 드디어 내 차례네. 주방보다 이쪽이 전공이야.', lines: ['요리는 못해도 이건 자신 있다고!', '화력으로 간다!', '피니, 엎드려!'],
      chat: ['주방보다 여기가 마음이 편해. ……세바스찬한테는 말하지 마.', '넌 앞만 봐. 옆이랑 뒤는 내가 볼 테니까.', '이따 돌아가면 뭐 좀 구워 줄까? ……왜 대답이 없어.'], leave: '그래, 먼저 들어갈게. 다치지 말고 와.' },
    tanaka: { min: 30, hp: 80, range: 90, every: 4, damage: 45, join: '호호호. 이 늙은이도 가끔은 걸어야지요.', lines: ['호호호.', '실례.'],
      chat: ['호호호. 숲 공기가 좋군요.', '호호호. 피니안 씨는 걸음이 빠르십니다. 이 늙은이는 천천히 따라가지요.'], leave: '호호호. 그럼 차를 끓여 두겠습니다.' },
    sebastian: { min: 60, hp: 320, range: 200, every: 1.4, damage: 40, join: '도련님의 일정이 비는 동안이라면 함께 가죠, 피니.', lines: ['실례하겠습니다.', '정원을 어지럽히시면 곤란합니다.'],
      chat: ['피니, 힘은 어디에 쓸지 정하고 쓰세요. 지금은 써도 되는 때입니다.', '도련님의 차 시간 전에는 돌아가야 합니다. 서두르죠.'], leave: '그럼 저는 저택으로 돌아가겠습니다. 저녁 전에는 들어오세요, 피니.' }
  };
  // 동행의 레벨과 장비(룬팩토리 4처럼 함께 싸울수록 오르고, 장비를 건네면 강해진다).
  const GEAR = { guard_vest: ['가죽 조끼', '🦺', '#8a6a44', '동행에게 건네면 체력이 40 오릅니다. 강한 침입자가 가끔 떨어뜨립니다.', 'vest'], fine_gloves: ['가죽 장갑', '🧤', '#7a5a3a', '동행에게 건네면 공격이 20% 오릅니다. 강한 침입자가 가끔 떨어뜨립니다.', 'gloves'] };
  for (const [id, [name, icon, color, description]] of Object.entries(GEAR)) if (!I[id]) I[id] = { id, name, icon, color, type: 'goods', sell: 120, description };
  const buddyLevel = (s, id) => Math.min(10, 1 + Math.floor(Math.sqrt(num(social(s).partyXp?.[id]) / 3)));
  function buddyStat(s, id) {
    const k = BUDDY[id], lv = buddyLevel(s, id), gear = social(s).gear?.[id] || {};
    return { level: lv, hp: k.hp + (lv - 1) * 12 + (gear.vest ? 40 : 0), damage: Math.round(k.damage * (1 + (lv - 1) * .1) * (gear.gloves ? 1.2 : 1)), gear };
  }
  // 침입자를 제압할 때마다 함께 있던 동행이 경험을 얻는다. 강한 상대는 가끔 장비를 떨어뜨린다.
  function partyWin(s, strong, roll) {
    const so = social(s), out = []; if (!rec(so.partyXp)) so.partyXp = {};
    for (const id of partyOf(s)) { const before = buddyLevel(s, id); so.partyXp[id] = num(so.partyXp[id]) + (strong ? 3 : 1); const now = buddyLevel(s, id); if (now > before) out.push(`${NAME[id]}의 동행 레벨이 ${now}${[0, 1, 3, 6, 7, 8].includes(now % 10) ? '이' : '가'} 되었습니다`); }
    if (strong && roll < .3) { const id = roll < .15 ? 'guard_vest' : 'fine_gloves'; if (F.addItem(s, id, 1)) out.push(`${I[id].name}${josa(I[id].name, '을', '를')} 주웠습니다`); }
    return out;
  }
  function equip(s, id, item) {
    const so = social(s), slot = GEAR[item]?.[4]; if (!slot || num(s.inventory[item]) < 1) return fail('건넬 장비가 없습니다.');
    if (!rec(so.gear)) so.gear = {}; if (!rec(so.gear[id])) so.gear[id] = {};
    if (so.gear[id][slot]) return fail(`${NAME[id]}${josa(NAME[id], '은', '는')} 이미 ${I[item].name}${josa(I[item].name, '을', '를')} 갖고 있습니다.`);
    s.inventory[item]--; if (s.inventory[item] <= 0) delete s.inventory[item]; so.gear[id][slot] = true;
    if (slot === 'vest') { const p = so.party.find(x => x.id === id && x.day === s.day); if (p) p.hp = num(p.hp) + 40; }
    F.save(s); return ok(`${NAME[id]}에게 ${I[item].name}${josa(I[item].name, '을', '를')} 건넸습니다.`);
  }
  const partyOf = s => { const so = social(s); if (rec(so.buddy)) { so.party = [...(Array.isArray(so.party) ? so.party : []), { ...so.buddy }]; so.buddy = null; } if (!Array.isArray(so.party)) so.party = []; return so.party.filter(p => rec(p) && p.day === s.day).map(p => p.id); };
  const buddyOf = s => partyOf(s)[0] || '';
  // 같이 못 갈 때: 다들 바쁘다는 핑계를 댄다.
  const BUSY = {
    snake: ['……오늘은 여기 있어야 해. 다음에 같이 가자고 오스카가 말했어.'],
    meyrin: ['죄, 죄송합니다요! 지금 빨래를 널다 말아서…… 다음에 꼭 같이 가겠습니다요!', '아앗, 오늘은 은식기를 닦아야 합니다요. 안 닦으면 세바스찬 씨가…… 죄송합니다요!'],
    bard: ['미안, 지금 불 앞이라 자리를 못 비워. ……탄 냄새 나기 전에 가 봐야 돼.', '오늘은 바빠. 저녁 재료 다듬어야 하거든. 다음에 같이 가자.'],
    tanaka: ['호호호. 오늘은 차를 끓이던 참이라서요. 다음에 함께 걷지요.', '호호호. 이 늙은이는 오늘 할 일이 조금 남았습니다.'],
    sebastian: ['죄송하지만 도련님의 일정이 빽빽합니다. 피니 혼자서도 충분하겠죠.', '지금은 손님 맞을 준비 중입니다. 다음에 시간을 내 보죠.']
  };
  const busy = (s, npc) => { const l = BUSY[npc] || ['지금은 바빠서 못 가겠어.']; return ok('', { lines: [P + '같이 가요!', l[hash(s.day, npc, 'busy') % l.length]], sceneTitle: '동행' }); };
  function party(s, npc) {
    const k = BUDDY[npc];
    return { social: true, title: '같이 가요 (동행)', start: () => {
      const so = social(s), now = partyOf(s);
      if (now.length >= 2) return fail('두 명까지 함께 다닐 수 있습니다.');
      if (so.rested?.[npc] === s.day) return fail(`${NAME[npc]}${josa(NAME[npc], '은', '는')} 오늘 다쳐서 쉬고 있습니다.`);
      if (now.includes(npc)) return fail('이미 함께 걷고 있습니다.');
      const affinity = num(npc === 'snake' ? ensure(s).guests?.snake?.rel : s.relationships?.[npc]);
      if (affinity < k.min || s.minutes >= 1140) { const r = busy(s, npc); r.text = affinity < k.min ? `친밀도 ${k.min}부터 함께 갈 수 있습니다.` : ''; return r; }
      so.party = [...so.party.filter(p => p.day === s.day), { id: npc, day: s.day, hp: buddyStat(s, npc).hp }]; so.count = num(so.count) + 1;
      if (npc !== 'snake') rel(s, npc);
      F.save(s);
      return ok(`${NAME[npc]}${josa(NAME[npc], '이', '가')} 함께 갑니다 (Lv.${buddyStat(s, npc).level} · 체력 ${buddyStat(s, npc).hp}). 바라보고 말을 걸면 돌려보낼 수 있습니다. 저녁 8시에는 저택으로 돌아갑니다.`, { lines: [P + '같이 가요!', k.join], sceneTitle: '동행' });
    } };
  }
  function together(s, npc) {
    const so = social(s), list = TOGETHER[npc], pick = list[hash(s.day, npc, 'together') % list.length];
    return { social: true, title: `같이 하기 · ${pick[0]}`, start: () => {
      if (so.together[npc] === s.day) return fail('오늘은 이미 함께했습니다.');
      so.together[npc] = s.day; so.count = num(so.count) + 1; const up = rel(s, npc);
      let extra = '';
      if (pick[2] === 'bread' && I.bread && F.addItem(s, 'bread', 1)) extra = ' · 빵 1개';
      if (pick[2] === 'rest') { const before = s.player.rp; s.player.rp = Math.min(s.player.maxRp, s.player.rp + 15); if (s.player.rp > before) extra = ` · 기력 +${s.player.rp - before}`; }
      F.save(s);
      return ok(`${NAME[npc]}${josa(NAME[npc], '과', '와')} 함께했습니다${up ? ' · 친밀도가 올랐습니다' : ''}${extra}`, { lines: pick[1], sceneTitle: pick[0] });
    } };
  }
  function answer(s, npc, lines, title) {
    const so = social(s); let text = '';
    if (so.asked[npc] !== s.day) { so.asked[npc] = s.day; if (rel(s, npc)) text = `${NAME[npc]}${josa(NAME[npc], '과', '와')} 이야기했습니다 · 친밀도가 올랐습니다`; F.save(s); }
    return ok(text, { lines, sceneTitle: title });
  }
  function ask(s, npc) {
    return { social: true, title: '물어보기', start: () => {
      const open = SELF[npc].filter((_, i) => num(s.relationships?.[npc]) >= i * 20);
      const self = open[hash(s.day, npc, 'self') % open.length];
      const now = TODAY[npc][s.minutes >= 1020 ? 2 : s.weather === 'rain' ? 1 : 0];
      const choices = [
        { title: '오늘은 어때요?', start: () => answer(s, npc, [P + '오늘은 어때요?', now], '오늘 이야기') },
        { title: `${CALL[npc]} 이야기`, start: () => answer(s, npc, self, `${NAME[npc]} 이야기`) },
        ...Object.entries(OTHERS[npc]).map(([who, lines]) => ({ title: `${CALL[who]}${josa(CALL[who], '은', '는')} 어때요?`, start: () => answer(s, npc, lines, `${NAME[who]} 이야기`) })),
        { title: '그만 묻기', start: () => ok('', { lines: [] }) }
      ];
      return ok('', { lines: [PROMPT[npc]], choices });
    } };
  }

  /* ───────── 하인들의 저녁 식사 (주방의 바르도, 오후 6시 이후) ───────── */
  const L = (speaker, text) => ({ speaker, text });
  function meal(s) {
    const so = social(s);
    const serve = dish => () => {
      if (so.meal === s.day) return fail('오늘 저녁은 이미 먹었습니다.');
      if (dish && num(s.inventory[dish]) < 1) return fail('내놓을 요리가 없습니다.');
      so.meal = s.day; so.count = num(so.count) + 1; const v = hash(s.day, 'meal') % 2, name = dish ? I[dish].name : '';
      let lines;
      if (dish) {
        s.inventory[dish]--; if (s.inventory[dish] <= 0) delete s.inventory[dish];
        lines = [L('finnian', `${name}${josa(name, '을', '를')} 가져왔어요! 같이 먹어요!`),
          L('bard', v ? `오, ${name}${josa(name, '이', '')}냐. 마침 한 가지가 모자랐어. 이리 줘 봐.` : `${name}${josa(name, '이라', '라')}. 재료 맛이 살아 있네. 밭이 좋은 거야.`),
          L('meyrin', v ? '맛있습니다요! 한 접시 더 먹어도 됩니까요?' : '피니 씨는 못하는 게 없습니다요! 화분 받침 옮기기만 빼고요!'),
          L('tanaka', v ? '호호호. 잘 먹겠습니다.' : '호호호. 차와 잘 어울리는군요.'),
          L('sebastian', v ? '피니가 만든 겁니까. ……도련님 상에도 한 접시 올려 볼까요.' : '맛을 보겠습니다. ……합격입니다, 피니.')];
        for (const id of ['bard', 'meyrin', 'tanaka', 'sebastian']) rel(s, id);
      } else {
        lines = [L('bard', '오늘은 스튜야. 세바스찬이 끓였으니까 안심하고 먹어.'), L('finnian', '잘 먹겠습니다!'), L('meyrin', v ? '저는 벌써 두 그릇째입니다요!' : '빵은 제가 잘랐습니다요! 두께가 제각각이지만요!'), L('tanaka', '호호호.')];
        for (const id of ['bard', 'meyrin', 'tanaka']) rel(s, id);
      }
      const p = s.player, rp = Math.min(p.maxRp, p.rp + 20) - p.rp, hp = Math.min(p.maxHp, p.hp + 20) - p.hp; p.rp += rp; p.hp += hp;
      F.save(s);
      return ok(`하인들과 저녁을 먹었습니다${rp ? ` · 기력 +${rp}` : ''}${hp ? ` · 체력 +${hp}` : ''}`, { lines, sceneTitle: '하인들의 저녁' });
    };
    return { social: true, title: '저녁 식사 함께하기', start: () => {
      if (so.meal === s.day) return fail('오늘 저녁은 이미 먹었습니다.');
      const foods = Object.keys(s.inventory).filter(id => I[id]?.type === 'food' && num(s.inventory[id]) > 0).slice(0, 4);
      const intro = [L('bard', '왔어, 피니? 하인들 저녁은 지금이야. 앉아.'), L('meyrin', '피니 씨 자리는 여기입니다요!')];
      return ok('', { lines: intro, choices: [...foods.map(id => ({ title: `${I[id].name} 내놓기`, start: serve(id) })), { title: '그냥 앉기', start: serve(null) }] });
    } };
  }

  G.extend({
    ensure(c) { if (!rec(c.social)) c.social = {}; },
    // 동행의 머리 위에 체력 막대와 레벨을 그린다.
    layers(s, map) {
      return (window.GardenParty?.list() || []).map(m => ({ x: m.x, y: m.y + 1, draw: g => {
        const w = 46, x = m.x - w / 2, y = m.y - 92, r = Math.max(0, Math.min(1, m.hp / m.max));
        g.save(); g.fillStyle = '#2a2523'; g.fillRect(x, y, w, 7); g.fillStyle = r > .35 ? '#8fd17a' : '#e2735f'; g.fillRect(x + 1, y + 1, (w - 2) * r, 5);
        g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#2a2523'; g.fillStyle = '#fff8e6'; g.strokeText('Lv.' + m.level, m.x, y - 3); g.fillText('Lv.' + m.level, m.x, y - 3); g.restore();
      } }));
    },
    scenes(s, npc) {
      if (!TOGETHER[npc] || !(s.quests?.prepare || F.opened(s))) return [];
      const so = social(s), out = [];
      if (BUDDY[npc] && !partyOf(s).includes(npc)) out.push(party(s, npc));
      if (npc === 'bard' && s.minutes >= 1080 && so.meal !== s.day) out.push(meal(s));
      out.push(ask(s, npc));
      return out;
    }
  });
  G.inviteCompanion = party;
  G.BUDDY = BUDDY; G.buddyOf = buddyOf; G.partyOf = partyOf; G.buddyStat = buddyStat; G.partyWin = partyWin; G.equipBuddy = equip; G.GEAR = GEAR;
  G.SOCIAL = { TOGETHER, SELF, OTHERS, TODAY, PROMPT };
})();
