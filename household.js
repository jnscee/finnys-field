(function(){
  'use strict';
  const F=window.FarmModel, affinity=F.AFFINITY;
  const profile={
    sebastian:{
      role:'집사',place:'뒤뜰 정원',map:'garden',likes:['herb','tea'],color:'#e9dad2',
      like:'고맙습니다, 피니. 향이 너무 강하지 않군요. 다과를 내기 전에 한 잔 마시겠습니다.',
      gift:'고맙습니다, 피니. 주방에 내려놓을까요? …제게 주시는 거라고요?',
      intro:s=>workReminder(s),
      topics:[
        ['저녁 식탁에 낼 채소를 고를 때에는 어느 줄부터 살피시겠습니까?',
          ['한꺼번에 다 뽑아 오면 되죠?','덜 자란 것은 남겨 두세요, 피니. 주방에 넘길 수량부터 함께 확인하지요.',1],
          ['익은 줄부터 거두고 빈자리에 다시 심을게요!','그렇게 해 주세요, 피니. 납품할 몫은 출하 상자에 넣기 전에 따로 남겨 두시고요.',3]],
        ['응접실 꽃병에는 어떤 꽃을 골라 꽂으면 좋겠습니까?',
          ['마주 앉은 사람 얼굴이 보이게 짧게요!','좋습니다, 피니. 손님들께 차를 내릴 자리도 남겠군요. 꽃은 피니가 골라 주세요.',3],
          ['제일 큰 꽃을 한 아름 가져올게요!','꽃병보다 먼저 손님이 보여야겠지요, 피니. 몇 송이만 골라 보시겠어요?',1]],
        ['제가 정문에서 손님을 맞는 동안, 바깥 담장에서는 무엇부터 살피시겠어요?',
          ['남은 발자국이랑 울타리 틈이요!','예, 피니. 달라진 곳을 기억해 두었다가 돌아와서 알려 주세요. 출입 명부와 대조하겠습니다.',3],
          ['누가 오든 모두 붙잡으면 될까요?','초대받은 손님도 오십니다, 피니. 담장을 넘은 흔적부터 확인해 주세요.',1]]
      ],
      favors:[
        ['흰 팻말','피니, 저택에서 쓸 작물을 여섯 칸 더 심어 주시겠어요? 이름표는 제가 써 두겠습니다.','planted',6,'수고했습니다, 피니. 팻말을 꽂아 두겠습니다. 다음에 심을 작물도 정해 두세요.'],
        ['화병용 허브','피니, 식탁에 놓을 허브 다섯 줄기를 부탁드립니다.','herb',5,'이 정도면 됐습니다, 피니. 식기를 놓을 자리도 충분하군요.'],
        ['비어 있는 바구니','피니, 오늘 식탁에 낼 것을 고르게 여덟 칸만 수확해 보세요.','harvested',8,'수고했습니다, 피니. 그중 어느 것을 주방에 넘길지 함께 살펴보지요.'],
        ['동쪽 오솔길','피니, 담장 바깥에 숨어든 침입자 다섯 명을 제압하고 돌아오세요.','enemiesDefeated',5,'보고 잘 받았습니다, 피니. 정문과 실내는 제가 확인하겠습니다.']
      ],
      help:'물 주기',story:'짧아진 자루',
      scene:['피니, 괭이를 잠깐 이쪽으로 주시겠어요?','자루를 손 한 마디만큼 줄였습니다. 양손에 힘을 주지 말고, 이대로 땅에 대 보세요.','그 정도면 됐습니다. 제가 옆줄을 맡죠.'],
      memory:'세바스찬 씨가 내 손에 맞춰 괭이 자루를 줄여 주셨다. 둘이 나란히 밭을 한 줄씩 갈았다.',
      boost:'물 주기 4칸 → 8칸'
    },
    bard:{
      role:'요리사',place:'1층 주방',map:'hall',likes:['potato','carrot','lunch'],color:'#ffe2a4',
      like:'이걸 다 나 주는 거야? 고마워, 피니. 자, 너도 옆에 앉아.',
      gift:'고마워, 피니. 어이, 거기 서 있을 거면 접시 하나만 꺼내 줘.',
      intro:s=>s.player.rp<s.player.maxRp*.45?'피니, 점심은 먹었어? 안 먹었으면 거기 앉아. 금방 한 접시 내줄게.':s.inventory.potato?'알이 아주 실하네. 저녁에 같이 구워 먹자.':s.minutes<660?'마침 잘 왔어. 이거 맛 좀 봐. 뜨거우니까 후후 불어서.':'피니, 이쪽이야. 거기 서 있으면 위험해. 오븐이 방금 이상한 소리를 냈거든.',
      topics:[
        ['감자를 반으로 잘라 달랬더니 왜 도마까지 두 쪽이야?',
          ['한쪽씩 쓰면 두 개잖아요!','말 한번 잘하네. 그럼 반쪽은 네 거야. 같이 해 보자고.',3],
          ['세바스찬 씨한테 말할까요?','이따 내가 얘기할게. 넌 손에 가시 박힌 데 없나 먼저 봐.',1]],
        ['이 수프, 간이 좀 세지? 뭘 더 넣으면 좋을까?',
          ['설탕으로 달게 만들어요!','짠 데다 단맛까지 나겠네. 이리 와. 우리 한 숟갈만 떠서 시험해 보자.',1],
          ['남은 감자랑 물이요!','그래, 그거야! 이 감자는 네가 썰어 봐. 내가 옆에서 볼게.',3]],
        ['비상 식량으로 싸 둔 빵이 하나 모자라는데.',
          ['제가 먼저 맛봤어요. 맛있던데요?','그래서, 무슨 비상사태였는데?',3],
          ['다 같이 한 입씩 나눌까요?','그렇게 나누면 내 차례가 오기 전에 부스러기만 남겠는데.',1]]
      ],
      favors:[
        ['화덕 옆 장작','잘 마른 목재 여덟 개만 부탁할게. 화덕에 넣을 거야.','timber',8,'딱 좋네. 이번엔 장작으로 얌전히 구울게. 화염방사기는 안 꺼낼 거야.'],
        ['솥에 넣을 당근','수프에 넣을 당근이 다섯 뿌리 모자라.','carrot',5,'크기도 딱 맞네. 칼은 내가 들 테니까 넌 멀찍이 서 있어.'],
        ['한 접시 시식','주방에서 요리 세 번만 해 볼래? 뒤처리는 내가 할게.','cooked',3,'이거 봐라, 이제 나한테 한 수 가르쳐 줘야겠는데?'],
        ['구운 감자','감자 다섯 개만 가져다줘. 이번엔 재 속에 안 묻어 놓을 테니까.','potato',5,'크기가 고르니 한꺼번에 굽기 좋겠어. 이따 한 개 먹으러 와.']
      ],
      help:'주방의 새참',story:'둘이 먹을 분량',
      scene:['피니, 저녁에 먹을 수프 좀 덜어 가. 두 그릇이야.','어제 메이린이랑 한 그릇으로 나눠 먹는 거 다 봤어. 오늘은 한 그릇씩 들고 가.','그 위에 얹은 건 네 밭에서 난 거야. 쟁반은 내가 들어 줄게.'],
      memory:'바르도 씨가 메이린 씨 몫까지 새참을 챙겨 줬다. 한 그릇씩, 꼭 두 그릇.',
      boost:'새참 체력 24 → 48 · 기력 10 → 20'
    },
    meyrin:{
      role:'하녀',place:'1층 중앙 홀',map:'hall',likes:['rose','strawberry'],color:'#fbd8cf',
      like:'저한테 주시는 겁니까요? 이건 제 방까지 제가 들고 가겠습니다요. 두 손으로 꼭 잡았습니다요!',
      gift:'감사합니다요, 피니. 아차, 앞치마 주머니에 또 집게가 가득합니다요.',
      intro:s=>s.weather==='rain'?'피니, 신발 밑창 좀 보여 주십시오요. 아유, 방금 닦은 마루입니다요!':s.inventory.rose?'저, 장미 가시는 제가 떼어 드리겠습니다요!':s.minutes>=1020?'어머, 벌써 저녁 차릴 시간입니다요!':'피니, 복도 끝에서 빨래 바구니 보셨습니까요?',
      topics:[
        ['테이블보가 너무 길어서 혼자서는 똑바로 못 개겠습니다요.',
          ['저한테 던져 주세요!','아, 제가 던지는 건 좀…… 지난번에도 샹들리에에 걸렸습니다요.',1],
          ['저쪽 끝을 잡고 있을게요!','하나, 둘…… 어머, 모서리가 딱 맞습니다요! 이번엔 다림질도 금방 하겠습니다요.',3]],
        ['빨랫줄에 앉은 새가 흰 시트에 발자국을 찍었습니다요.',
          ['옆에 앉을 나뭇가지를 묶어 볼까요?','거기 앉으라고 제가 빵 부스러기를 조금 가져오겠습니다요!',3],
          ['제가 줄을 힘껏 흔들게요!','잠깐만 기다려 주십시오요! 저번에 날아간 베갯잇도 아직 못 찾았습니다요.',1]],
        ['새 안경닦이를 어디에 뒀는지 기억이 안 납니다요.',
          ['안경 위에 얹은 건 뭐예요?','어머나! 피니가 안 보이길래 안경이 또 흐려진 줄 알았습니다요.',3],
          ['제가 앞치마로 닦아 드릴까요?','괜찮습니다요. 거기는 흙이 좀 묻어 있어서…… 저도 한 번 그래 봤습니다요.',1]]
      ],
      favors:[
        ['빨랫줄 손질','줄 꼬는 데 쓸 식물 섬유 열두 개만 구해 주시겠습니까요?','fiber',12,'이제 시트를 세 장쯤 널어도 끄떡없겠습니다요!'],
        ['꽃병 받침','바닥이 평평한 돌 여덟 개만 있으면 좋겠습니다요.','stone',8,'이렇게 괴어 놓으니 꽃병이 안 기웁니다요. 감사합니다요!'],
        ['응접실 꽃병','응접실에 꽂을 장미 다섯 송이를 부탁드립니다요.','rose',5,'도련님이 늘 앉으시는 자리에서 제일 잘 보이는 곳에 두겠습니다요.'],
        ['깨끗한 유리창','유리창을 닦는 동안 뒤뜰에서 열두 칸만 더 갈아 주십시오요. 흙이 튀는 곳은 나중에 닦겠습니다요.','tilled',12,'그럼 이제 아래쪽 창도 닦아도 되겠습니다요!']
      ],
      help:'깨끗한 작업복',story:'앞치마의 작은 주머니',
      scene:['피니, 앞치마를 한번 뒤집어 보십시오요. 어제 단추를 달다가 주머니도 하나 더 달았습니다요.','씨앗이 자꾸 흘러내린다고 하셨잖습니까요. 다물면 입구가 꼭 붙게 만들었습니다요.','자, 한번 뛰어 보십시오요! ……아니, 여기 말고 정원에서입니다요!'],
      memory:'메이린 씨가 앞치마 안쪽에 단추 달린 주머니를 꿰매 줬다. 씨앗 한 알도 떨어지지 않았다.',
      boost:'작업복 기력 22 → 44'
    },
    tanaka:{
      role:'하우스 스튜어드',place:'1층 북관 연회 식당',map:'grandHall',likes:['tea','herb'],color:'#d9e7cf',
      like:'호호호. 향이 참 좋군요. 이왕이면 한 잔 더 우리도록 하죠.',
      gift:'호호호. 고맙습니다. 두고두고 잘 쓰겠습니다.',
      intro:s=>s.flags.greenhouseRestored?'호호호. 온실 유리가 깨끗해졌군요.':s.quests.camp?'호호호. 오래된 온실을 다시 써 볼까요?':s.weather==='rain'?'호호호. 오늘은 물뿌리개를 쉴 수 있겠군요.':'호호호. 마침 차가 있습니다. 한 잔 하시지요.',
      topics:[
        ['호호호. 저쪽 창고에서 정원용 물뿌리개를 둘이나 발견했습니다.',
          ['두 손에 하나씩 들면 되겠어요!','호호호. 그럼 물을 채울 때에는 누구 손을 빌려야겠군요.',1],
          ['작은 건 새싹에 써도 될까요?','호호호. 물줄기가 가늘지요? 저도 그것을 썼답니다.',3]],
        ['호호호. 작년 정원 수첩에 그려진 동그라미는 무슨 뜻일까요?',
          ['도련님께서 산책하신 날이요?','호호호. 그렇습니다. 그날 핀 꽃을 옆에 적었지요.',3],
          ['씨앗을 심은 날이요!','호호호. 그건 세모입니다. 씨앗 주머니의 모양을 따서요.',1]],
        ['호호호. 오후에는 어디에 의자를 놓을까요?',
          ['연못가요. 그때쯤엔 그늘이 져요.','호호호. 역시 정원사답군요. 제가 찻잔을 내오겠습니다.',3],
          ['제가 들고 따라다닐게요!','호호호. 그러다가는 피니 군이 앉질 못하지 않겠습니까.',1]]
      ],
      favors:[
        ['온실 점검','호호호. 정원에서 재료를 열다섯 개만 모아 보시겠어요?','gathered',15,'호호호. 온실을 손볼 때 참고하겠습니다. 모은 것은 가지고 계세요.'],
        ['차 한 잔','호호호. 오늘은 허브차 다섯 잔을 부탁드리지요.','tea',5,'호호호. 거름망이 없어도 향이 퍽 좋군요.'],
        ['화단의 경계','호호호. 화단 끝에 놓을 돌 아홉 개면 되겠습니다.','stone',9,'호호호. 이렇게 표를 해 두면 잔디를 깎다가 실수할 일이 없지요.'],
        ['옛 정원의 씨앗','호호호. 아홉 칸을 더 심으면 싹이 트는 날을 적어 두겠습니다.','planted',9,'호호호. 정원 수첩에 오늘 날짜를 적었습니다.']
      ],
      help:'온상 돌보기',story:'낡은 정원 수첩',
      scene:['호호호. 온실을 치우다가 옛날 수첩을 한 권 찾았습니다. 여기, 뒷장을 보시겠습니까?','호호호. 마지막 장에 아직 두 줄이 비었더군요. 이름을 써 두시지요.','호호호. 예. 올해 정원사를 적는 칸이니까요.'],
      memory:'타나카 씨가 내민 정원 수첩의 마지막 장에 내 이름을 적었다.',
      boost:'성장 촉진 1칸 → 2칸'
    },
    ciel:{
      role:'팬텀하이브 백작',place:'2층 서재',map:'hall2',likes:['strawberry','jam'],color:'#d3e8f4',
      like:'마침 차를 마시려던 참이야. 좋은 때에 가져왔네.',
      gift:'내 거야? 거기 두고 가. 서류 위 말고, 접시 위에.',
      intro:s=>s.inventory.strawberry?'그 바구니에 든 건 뭐지? 하나 줘 봐.':s.flags.campCleared?'동쪽 길은 다시 열어도 되겠네.':s.minutes>=1050?'오늘 보고는 짧게 해 줘.':'정원 일로 온 거야?',
      topics:[
        ['올해는 딸기를 얼마나 심을 생각이야?',
          ['전부 딸기로 바꿀까요?','그럼 주방에는 뭘 보낼 건데. 순무도 남겨 둬.',1],
          ['두 줄이요. 잼을 만들 몫까지요!','그래. 잼은 작은 병에 담아 줘. 오래 열어 두는 건 싫으니까.',3]],
        ['수확량이 예상보다 많으면 어떻게 할 거야?',
          ['다들 먹을 만큼 남기고 출하해요.','그 순서면 됐어. 남길 분량은 바르도한테 물어봐.',3],
          ['처음부터 큰 바구니를 써요!','……그건 옮길 때 얘기잖아.',1]],
        ['저 창에서 보면 자꾸 한쪽 길만 비어 있던데.',
          ['똑같이 꽃을 채울까요?','굳이 그럴 것까진 없어. 지나갈 자리는 남겨 둬.',1],
          ['도련님 산책하실 때 가시가 걸릴까 봐요.','그래? 그럼 그대로 둬. 오후에 내려갈 테니까.',3]]
      ],
      favors:[
        ['재배 장부','오늘 여섯 칸을 심고 나한테 알려 줘. 장부에는 내가 적을게.','planted',6,'확인했어. 다음번엔 수확한 날짜를 알려 줘.'],
        ['다과 시간','다과에 곁들일 허브 여섯 줄기면 돼. 딸기는 철이 지나면 없잖아.','herb',6,'……향은 이 정도면 됐어.'],
        ['수확량 확인','작물 아홉 칸을 수확하고 나한테 알려 줘.','harvested',9,'두 칸에서 이만큼이야? 단가는 손볼 필요가 없겠네.'],
        ['저택의 잼','차랑 같이 낼 딸기잼 다섯 병을 준비해 줘.','jam',5,'포장만 잘하면 시제품으로도 쓰겠네.']
      ],
      help:'출하 장려금',story:'견본 한 병',
      scene:['피니안, 두 번째 선반에 있는 병 좀 가져와 봐.','상표를 고르는 중이야. 네가 그린 딸기 그림이 다른 것보다 눈에 잘 띄더라.','알아. 그래서 골랐어. 한 번 보면 잊을 수가 없거든.'],
      memory:'도련님이 고른 견본에는 내가 그린 딸기가 붙어 있었다.',
      boost:'출하 장려금 10% → 20%'
    },
    snake:{
      role:'풋맨',place:'3층 스네이크의 방',map:'hall3',likes:['egg','smoked_fish'],color:'#d7e3da',
      like:'……스네이크도 이걸 좋아해, 라고 오스카가 말했어.',
      gift:'……선물은 스네이크 몫이야. 고마워, 라고 오스카가 말했어.',
      intro:s=>s.weather==='rain'?'비 와. 뱀들은 비를 좋아해, 라고 브론테가 말했어.':s.minutes>=1080?'……이제 뱀들 수를 셀 시간이야, 라고 에밀리가 말했어.':'……어서 와, 라고 에밀리가 말했어.',
      topics:[
        ['메이린이 또 계단에서 넘어질 뻔했어. 어떻게 하면 좋을까, 라고 에밀리가 물었어.',
          ['계단에 뱀들이 줄 서서 잡아 주면 어때요?','……메이린이 더 놀라서 굴러떨어질 거야, 라고 키츠가 말했어.',1],
          ['안경을 닦아 드리면 덜 넘어질 거예요!','……오스카가 안경닦이를 물어다 줄 거야, 라고 오스카가 말했어.',3]],
        ['바르도가 오늘 저녁에 또 화염방사기를 꺼냈어, 라고 단이 말했어.',
          ['주방 근처엔 가지 말라고 뱀들한테 말해 줘요!','……다 숨었는데 괴테만 구경하러 나왔어, 라고 워즈워스가 말했어.',3],
          ['저도 구경하러 갈래요!','……피니까지 가면 주방이 남아나지 않아, 라고 와일드가 말했어.',1]],
        ['세바스찬이 뱀들 수를 셌어. 하나도 안 틀렸어, 라고 브론테가 말했어.',
          ['세바스찬 씨는 뭐든지 다 아는 것 같아요.','……그래서 스네이크도 조금 무섭대, 라고 와일드가 말했어.',3],
          ['저도 뱀들의 이름을 다 외웠어요! 저쪽은 키츠죠?','……그건 단이야. 그래도 고마워, 라고 단이 말했어.',1]],
        ['타나카 씨가 뱀들 몫으로 찻잔을 하나 더 놓아 줬어, 라고 괴테가 말했어.',
          ['뱀들도 차를 마셔요?','……안 마셔. 그래도 자리는 좋대, 라고 괴테가 말했어.',1],
          ['타나카 씨다워요. 다음엔 저도 같이 앉을래요!','……응. 같이 앉자. 뱀들까지 하면 열한 자리야, 라고 에밀리가 말했어.',3]],
        ['스마일이 오늘 창문으로 정원을 오래 내려다봤어, 라고 에밀리가 말했어.',
          ['장미가 예쁘게 피어서 그런가 봐요!','……표정은 그대로였지만 그런 것 같아, 라고 오스카가 말했어.',3],
          ['잡초를 덜 뽑아서 화나셨나 봐요……','……아닐 거야. 그랬으면 세바스찬이 먼저 왔을 거래, 라고 키츠가 말했어.',1]]
      ],
      favors:[
        ['뱀들의 잠자리','온실 구석에 뱀들이 잘 상자를 만들고 싶대. 식물 섬유 열두 개가 필요해, 라고 키츠가 말했어.','fiber',12,'……따뜻해. 피니, 고마워, 라고 오스카가 말했어.'],
        ['달걀을 좋아하는 녀석','달걀이 먹고 싶대. ……여섯 개, 라고 오스카가 말했어.','egg',6,'한입에 삼켰어. ……맛있다, 라고 오스카가 말했어.'],
        ['해 드는 돌','연못가에 뱀들이 몸을 말릴 돌을 놓고 싶어. 돌 여덟 개면 돼, 라고 브론테가 말했어.','stone',8,'……따뜻해서 벌써 셋이나 올라가 있어, 라고 브론테가 말했어.'],
        ['뱀들 간식','붕어 두 마리를 낚아 줘. 통째로 먹을 거야, 라고 단이 말했어.','crucian',2,'……벌써 다 먹었어. 고마워, 피니, 라고 단이 말했어.']
      ],
      help:'뱀들의 심부름',story:'풋맨의 이름표',
      scene:['피니, 풋맨 스네이크라고 적힌 이름표를 받았어, 라고 키츠가 말했어.','……여기 사람들은 뱀이랑 같이 있어도 아무 말 안 해, 라고 에밀리가 말했어.','……식구. 좋은 말이네, 라고 에밀리가 말했어.'],
      memory:'스네이크 씨가 세바스찬 씨에게 받은 이름표를 보여 줬다. 스네이크 씨도 뱀들도 우리 식구다.',
      boost:'뱀들의 심부름 식물 섬유 3 → 6 · 목재 2 → 4'
    }
  };
  const labels={coop:'닭장 짓기',tilled:'경작',planted:'파종',harvested:'수확',enemiesDefeated:'침입자 제압',gathered:'재료 채집',cooked:'요리'};
  const num=v=>Number.isFinite(+v)?Math.max(0,Math.floor(+v)):0;
  const record=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  const get=(s,id)=>record(s.household?.[id]);
  const rel=(s,id)=>Math.max(0,+s.relationships[id]||0);
  function commissions(s,id){
    return Object.keys(F.QUESTS).filter(key=>{
      const giver=F.QUESTS[key].giver;
      return giver===id||giver===F.NPC_NAMES[id];
    }).map(key=>F.getQuestStatus(s,key)).filter(q=>q.active&&!q.claimed&&!s.quests[q.id]);
  }
  function workReminder(s){
    const orders=commissions(s,'sebastian'),ready=orders.find(q=>q.ready);
    const crops=s.plots.filter(p=>p.crop&&F.CROPS[p.crop]);
    const ripe=crops.filter(p=>p.growth>=F.CROPS[p.crop].days).length;
    const dry=s.weather==='rain'?0:crops.filter(p=>p.growth<F.CROPS[p.crop].days&&!p.watered).length;
    if(ready?.id==='gardenExtension')return '피니, 밭을 넓힐 준비가 끝났군요. 작업 기록을 가져오시면 제가 확인하고 다음 예산을 전달하겠습니다.';
    if(ready)return `피니, 「${ready.title}」 보고를 받을 수 있겠군요. 납품할 물건과 작업 기록을 확인한 뒤 목록에서 보고해 주세요.`;
    if(s.minutes>=1260||s.minutes<300)return '피니, 늦었습니다. 공구는 제자리에 두고 이만 쉬세요. 내일 아침 물 주기는 해가 뜬 뒤에 해도 늦지 않습니다.';
    if(s.minutes>=1080)return '피니, 저녁 점검 시간입니다. 작업을 마치면 공구를 제자리에 정리해 주세요. 저는 정문과 실내 잠금 상태를 확인하겠습니다.';
    if(ripe)return `피니, 익은 작물이 ${ripe}칸 보입니다. 오늘 식탁에 낼 몫부터 거두고, 납품 목록에 필요한 수량을 남겨 주세요.`;
    if(dry)return `피니, 아직 물을 주지 않은 작물이 ${dry}칸입니다. 오늘 작업을 마치기 전에 흙을 살피고 물을 주세요.`;
    if(orders.some(q=>q.id==='receptionFlowers'))return '피니, 손님을 맞을 꽃을 준비해 주세요. 꽃대가 기울지 않았는지 살피고, 응접실에 낼 몫은 따로 남겨 두세요.';
    if(orders.some(q=>q.id==='gardenExtension'))return '피니, 주방에서 쓸 작물을 더 기를 자리가 필요합니다. 밭을 넓힐 준비를 하시고, 심을 순서는 직접 정해 주세요.';
    if(orders.some(q=>q.id==='pantryDelivery'))return '피니, 주방에 보낼 채소를 부탁드립니다. 식사 준비에 차질이 없도록 납품 목록을 확인하고 필요한 몫은 남겨 주세요.';
    if(orders.some(q=>q.id==='orchardStart'))return '피니, 도련님께서 과일이 나는 나무를 보고 싶다고 하셨습니다. 심을 자리는 피니가 정하고 준비가 끝나면 알려 주세요.';
    if(orders.some(q=>q.id==='prepare'))return '피니, 주방에 쓸 채소부터 준비해 주세요. 우선 밭 세 칸을 갈고 씨앗을 심은 뒤 물을 주시면 됩니다.';
    if(orders.some(q=>q.id==='firstHarvest'))return '피니, 식탁에 쓸 순무 세 개를 부탁드립니다. 다 자라면 출하하기 전에 제게 가져와 납품을 보고해 주세요.';
    if(orders.some(q=>q.id==='camp'))return '피니, 동쪽 담장 밖의 야영지를 확인해 주세요. 충분히 준비해서 다녀오시고, 돌아오시면 저택에 접근한 흔적을 보고해 주세요.';
    if(orders.some(q=>q.id==='patrol'))return '피니, 담장 밖의 침입자 때문에 손님들의 통행이 곤란합니다. 뒷숲을 순찰한 뒤 제압한 인원과 남은 흔적을 알려 주세요.';
    return s.weather==='rain'?'피니, 오늘은 비가 오니 물 주기는 쉬어도 되겠습니다. 납품할 채소와 꽃을 확인하고, 실내에 들어올 때에는 흙을 털어 주세요.':'피니, 다음 식사와 응접실에 쓸 채소와 꽃을 살펴 주세요. 필요한 몫을 남긴 뒤, 나머지를 무엇으로 심을지는 피니가 정하세요.';
  }
  function workDialogue(s){
    const orders=commissions(s,'sebastian'),pending=orders.filter(q=>!q.ready),budget=F.gardenBudget?.(s);
    const assignment=pending.length?`「${pending[0].title}」부터 확인하죠. ${pending[0].description.replace(/세바스찬에게/g,'제게')}${pending[1]?` 「${pending[1].title}」도 함께 맡아 주세요.`:''}`:orders.length?'마친 업무는 의뢰 목록에서 하나씩 보고해 주세요. 제가 납품 수량과 작업 기록을 확인하겠습니다.':'현재 맡긴 의뢰는 모두 마쳤습니다. 다음 식사와 손님맞이에 쓸 채소와 꽃을 준비해 두세요.';
    const allowance=budget?`도련님께서 승인하신 배정 누계는 ${coin(num(budget.allocated))}, 현재 정원 예산은 ${coin(num(budget.remaining))}입니다. 씨앗과 구입 순서는 피니가 정하세요.`:'정원 예산은 도련님께서 승인하셨습니다. 어떤 씨앗을 언제 살지는 피니가 정하시고, 납품할 채소와 꽃은 확보해 주세요.';
    return [workReminder(s),assignment,allowance];
  }
  function budgetCard(s){
    const budget=F.gardenBudget?.(s);
    if(!budget)return '';
    return `<article class="hh-main"><div class="hh-line"><h3>정원 예산 장부</h3><span class="tag">시엘 승인 · 세바스찬 전달</span></div>
      <div class="hh-line"><span>승인된 배정 누계 <b>${window.priceTag(num(budget.allocated))}</b></span><span>현재 정원 예산 <b>${window.priceTag(num(budget.remaining))}</b></span></div>
      <small>현재 예산에는 판매 수입과 사용 내역이 반영됩니다. 씨앗 구입과 재배 순서는 피니가 결정합니다.</small></article>`;
  }
  function progress(s){
    let completed=0,active=0;
    for(const id of Object.keys(profile)){
      const row=get(s,id);completed+=num(row.count);active+=favor(s,id)?.active?1:0;
    }
    return {completed,active};
  }
  // 새 부탁은 첫 주가 지난 뒤(8~14일째부터) 사람마다 들쭉날쭉한 날에 들어온다(적어도 이레 간격, 길어도 보름 남짓).
  // 날짜와 이름으로 정해지므로 저장을 불러와도 같다. 맡지 않은 부탁은 나흘이 지나면 거둬 간다.
  // 첫 주에는 튜토리얼에서 받은 연습 부탁만 있다.
  const roll=(...k)=>{let h=2166136261;for(const c of k.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h^=h>>>13;h=Math.imul(h,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
  const OFFER_DAYS=4;
  const TUTORIAL_FAVOR={
    bard:['tools',['연습 · 개량 재료','작업대에서 농기구를 손보려면 목재가 있어야 해. 다섯 개만 가져와 줘.','timber',5,'좋아, 이 정도면 괭이 자루 하나는 새로 깎을 수 있겠어. 철까지 모이면 작업대로 가 봐.']],
    tanaka:['fishing',['연습 · 첫 붕어','호호호. 연못에서 붕어 한 마리만 낚아 오시겠습니까? 손맛을 익히는 데에는 붕어가 제일이지요.','crucian',1,'호호호. 훌륭합니다. 첫 고기는 오래 기억에 남는 법이지요.']],
    snake:['ranch',['연습 · 첫 닭장','닭장 지을 돈이랑 재료를 가져와. 내가 지을게. 집이 없으면 닭도 못 와, 라고 에밀리가 말했어.','coop',1,'……닭장 냄새가 좋아. 이제 닭을 들일 수 있어, 라고 오스카가 말했어.']]
  };
  const favorList=id=>TUTORIAL_FAVOR[id]?[...profile[id].favors,TUTORIAL_FAVOR[id][1]]:profile[id].favors;
  // 타나카의 첫 붕어는 대화 자체가 수주다. 예전 저장에서도 이미 들은 부탁만 복구한다.
  function acceptFirstFish(s){
    const d=get(s,'tanaka'),index=profile.tanaka.favors.length;
    if(!window.GardenTutorial?.lessonSeen?.(s,'fishing')||d.tutDone||
       (Number.isInteger(d.index)&&favorList('tanaka')[d.index]))return false;
    s.household={...record(s.household),tanaka:{...d,index,since:s.day,start:0}};
    return true;
  }
  const favorPlan={};
  function favorTurn(id,day,len){   // 지금 차례의 번호와 그 차례에 고른 부탁. 첫 부탁 전이면 null.
    day=Math.max(1,num(day));
    const plan=favorPlan[id]||(favorPlan[id]={days:[8+Math.floor(roll(id,'first')*7)],picks:[Math.floor(roll(id,'favor',1)*len)%len]});
    if(day<plan.days[0])return null;
    for(let d=plan.days.at(-1)+1;plan.days.at(-1)<day&&d<=day;d++){
      const gap=d-plan.days.at(-1);
      if(gap<7||(gap<16&&roll(id,'arrive',d)>.15))continue;
      const last=plan.picks.at(-1),pick=len>1?(last+1+Math.floor(roll(id,'pick',d)*(len-1)))%len:0;
      plan.days.push(d);plan.picks.push(pick);
    }
    let i=plan.days.length-1;while(i>0&&plan.days[i]>day)i--;
    return {slot:i,pick:plan.picks[i],since:plan.days[i]};
  }
  // 지금 보여 줄 부탁. 없으면 null.
  function favor(s,id){
    const d=get(s,id),all=favorList(id),base=profile[id].favors.length;
    const active=Number.isInteger(d.index)&&!!all[d.index];
    let index=null,done=false;
    if(active)index=d.index;
    else{
      const tut=TUTORIAL_FAVOR[id];
      if(tut&&!d.tutDone&&(num(s.day)<=14||tut[1][2]==='coop')&&window.GardenTutorial?.lessonSeen?.(s,tut[0]))index=base;   // 연습 부탁은 14일째까지만(돈이 드는 닭장은 기한 없이)
      else if(tut&&d.tutDone===s.day&&d.last===base){index=base;done=true;}
      else{
        const turn=favorTurn(id,s.day,base);
        if(!turn)return null;
        const paidHere=num(d.paid)>0&&d.paidSlot===turn.slot;
        if(paidHere){if(d.paid!==s.day)return null;index=Number.isInteger(d.last)&&all[d.last]?d.last:turn.pick;done=true;}
        else if(s.day-turn.since>=OFFER_DAYS)return null;
        else index=turn.pick;
      }
    }
    const [title,desc,key,n,end]=all[index],it=F.ITEMS[key];
    const has=it?F.owned(s,key):key==='coop'?(s.content?.ranch?.coop?1:0):active?Math.max(0,num(s.stats[key])-num(d.start)):0;   // 닭장은 지어져 있으면 완료
    const reward=key==='coop'?300:it?it.sell*n+12:10+n*6;
    const label=it?it.name+' 전달':labels[key];
    const direct=!active&&!done&&(!!it||key==='coop')&&has>=n;   // 맡지 않았어도 물건이 다 있으면 바로 건넬 수 있다
    return {title,desc,key,index,n,end,it,reward,active,done,label,today:index,direct,tutorial:index===base&&!!TUTORIAL_FAVOR[id],qty:done?n:Math.min(n,has),ready:(active||direct)&&has>=n};
  }
  function aid(s,id){
    const k=get(s,id).scene?2:1,p=s.player;
    const growing=s.plots.filter(q=>q.crop&&q.growth<F.CROPS[q.crop].days);
    if(id==='sebastian'){
      const dry=growing.filter(q=>!q.watered&&s.weather!=='rain').slice(0,4*k);
      return {label:`마른 작물 최대 ${4*k}칸에 물 주기`,block:!dry.length?'물이 필요한 작물이 없습니다.':'',use(){
        dry.forEach(q=>q.watered=true);s.stats.watered+=dry.length;
        return [`물 주기 ${dry.length}칸 완료`,'피니, 여기까지 해 두었습니다. 나머지를 살핀 뒤 물뿌리개는 제자리에 두세요.'];
      }};
    }
    if(id==='snake'){
      const f=3*k,t=2*k;
      return {label:`식물 섬유 ${f} · 목재 ${t} 받기`,block:'',use(){
        const r=F.receiveItems?F.receiveItems(s,{fiber:f,timber:t}):(F.addItem(s,'fiber',f),F.addItem(s,'timber',t),{});
        return [`식물 섬유 ${f} · 목재 ${t}${r?.text?' · '+r.text:''}`,'뒤뜰에서 괴테는 덩굴을, 단은 나뭇가지를 물어 왔어, 라고 오스카가 말했어.'];
      }};
    }
    if(id==='tanaka'){
      const wet=growing.filter(q=>q.watered||s.weather==='rain').sort((a,b)=>(F.CROPS[a.crop].days-a.growth)-(F.CROPS[b.crop].days-b.growth)).slice(0,k);
      return {label:`물 준 작물 ${k}칸을 하루 더 성장시키기`,block:!wet.length?'먼저 자라는 작물에 물을 주세요.':'',use(){
        wet.forEach(q=>q.growth++);
        return [`${wet.map(q=>F.CROPS[q.crop].name).join(' · ')} 성장 +1일`,'호호호. 수확이 가까운 작물부터 볕을 더 받게 해 두었습니다.'];
      }};
    }
    if(id==='ciel'){
      const income=Object.entries(s.shipping).reduce((sum,[key,q])=>sum+num(q)*num(F.shippingPrice?.(s,key)??F.ITEMS[key]?.sell),0);
      const bonus=Math.min(60*k,Math.ceil(income*k/10));
      return {label:`현재 출하액의 ${10*k}% 지급 · 최대 ${coin(60*k)}`,block:!bonus?'출하 상자에 물건을 넣고 오세요.':'',preview:`장려금 ${coin(bonus)} 받기`,use(){
        s.gold+=bonus;return [`출하 장려금 +${coin(bonus)}`,'장부에 적어 뒀다. 오늘 몫은 정원에 필요한 데 써.'];
      }};
    }
    const meal=id==='bard',hp=Math.min(Math.max(0,p.maxHp-p.hp),meal?24*k:0),rp=Math.min(Math.max(0,p.maxRp-p.rp),(meal?10:22)*k);
    return {label:meal?`체력 +${24*k} · 기력 +${10*k} 회복`:`기력 +${22*k} 회복`,block:!hp&&!rp?(meal?'체력과 기력이 가득 찼습니다.':'기력이 가득 찼습니다.'):'',use(){
      p.hp+=hp;p.rp+=rp;
      return [[hp?`체력 +${Math.ceil(hp)}`:'',rp?`기력 +${Math.ceil(rp)}`:''].filter(Boolean).join(' · '),meal?'자, 뜨거울 때 먹어. 접시는 나갈 때 두고 가.':'흙이 묻은 옷은 제가 빨겠습니다요! 갈아입을 옷도 가져왔습니다요!'];
    }};
  }
  function topic(s,id){const topics=profile[id].topics;return topics[F.dailyTopic(s,'staff:'+id,topics.length)];}
  const fail=text=>({ok:false,text});
  function act(s,id,action,talking=false){
    // 일과표에 따라 다른 층에 가 있어도, 같은 곳에 있으면 말을 걸 수 있다.
    const near=s.mapId===profile[id]?.map||(F.MAPS[s.mapId]?.objects||[]).some(o=>o.kind==='npc'&&o.id===id)||(id==='snake'&&window.GardenContent?.snakeMap?.(s)===s.mapId);
    if(!Object.hasOwn(profile,id)||(!near&&!talking))return fail('직접 찾아가서 말을 걸어 보세요.');   // 이미 대화 중인 상대는(그사이 일과로 자리를 옮겨도) 대답을 이어 간다
    if(id==='sebastian'&&action==='work')return {ok:true,text:'',dialogue:workDialogue(s),sound:'talk'};
    const a=profile[id],d={...get(s,id)},q=favor(s,id),score=rel(s,id);
    function finish(text,dialogue,sound='talk'){
      s.household={...record(s.household),[id]:d};
      if(id==='tanaka'&&action==='finish'&&q?.ready&&!q.tutorial)acceptFirstFish(s);
      F.save(s);
      return {ok:true,text,dialogue:typeof dialogue==='string'?[dialogue]:dialogue,sound};
    }
    if(action==='reply1'||action==='reply2'){
      if(F.talkedToday(s,id))return fail('오늘은 이미 이야기를 나눴습니다.');
      const choice=+action.slice(-1),[answer,response]=topic(s,id)[choice];
      d.spoke=s.day;d.choice=choice;
      const gain=affinity.greet(s,id);
      return finish(gain?affinity.text(gain):'', [`피니안|${answer}`,response]);
    }
    if(action==='accept'){
      if(!q||q.done||q.active)return fail('부탁을 다시 확인하세요.');
      d.since=s.day;d.index=q.today;const job=favorList(id)[d.index];
      d.start=num(s.stats[job[2]]);
      return finish(`부탁 수락 · ${job[0]}`,job[1],'accept'); // 맡을 때 그 부탁의 대사를 들려준다
    }
    if(action==='finish'){
      if(!q)return fail('지금은 맡은 부탁이 없습니다.');
      if(q.active&&!q.ready&&!q.done)return finish(`${q.label} ${q.qty}/${q.n}`,window.GardenContent?.SHORT?.[id]||'이걸로는 부족한데요?');
      if(!q.ready||q.done)return fail('부탁을 먼저 마쳐 주세요.');
      if(q.it){
        // 품질 차감은 모델에 맡기고, 저장 전에 차감된 품질별 품종 장부를 맞춘다.
        const variety=window.GardenVariety,remove=()=>F.removeItem(s,q.key,q.n);
        const removed=variety?.use?variety.use(s,remove,{high:()=>!variety.V(s).opt.useLow},['bag']).r:remove();
        if(!removed)return fail('건넬 물건이 부족합니다.');
      }
      const gain=affinity.award(s,id,affinity.favor);
      s.gold+=q.reward;
      d.lastFavorGain=gain;
      d.last=q.index;d.index=null;d.paid=s.day;d.count=num(d.count)+1;
      {const c=s.content||(s.content={}),log=Array.isArray(c.favorLog)?c.favorLog:(c.favorLog=[]);log.unshift({day:s.day,id,title:q.title,gold:q.reward});log.length=Math.min(log.length,80);}   /* 완료한 의뢰 목록에 사람별로 남긴다 */
      if(q.tutorial)d.tutDone=s.day;else d.paidSlot=favorTurn(id,s.day,a.favors.length)?.slot;
      return finish(`부탁 완료 · ${coin(q.reward)} · ${affinity.text(gain)}`,q.direct?[q.desc,'피니안|마침 딱 가지고 있어요!',q.end]:q.end,'quest');
    }
    if(action==='help'){
      if(score<10||d.help===s.day)return fail('친밀도 10부터 하루에 한 번 부탁할 수 있습니다.');
      const service=aid(s,id);
      if(service.block)return fail(service.block);
      d.help=s.day;
      const [text,dialogue]=service.use();return finish(text,dialogue,'confirm');
    }
    if(action==='scene'){
      if(score<25||d.scene)return fail('친밀도와 완료 기록을 확인하세요.');
      d.scene=true;
      s.journal.unshift({day:s.day,title:`${F.NPC_NAMES[id]} · ${a.story}`,text:a.memory});
      s.journal=s.journal.slice(0,30);
      const lines={sebastian:'이렇게요? 어, 이번엔 자루가 안 부러졌어요!',bard:'두 그릇이요? 하나는 누구 거예요?',meyrin:'정말요? 그럼 지금 시험해 봐도 돼요?',tanaka:'제 이름을요? 여기 적으면 안 지워지잖아요.',snake:'당연하죠. 스네이크 씨도 에밀리도 저희 식구잖아요!',ciel:'제가 그린 건 이쪽에 있는 못생긴 딸기인데요……?'};
      const scene=[...a.scene];scene.splice(id==='bard'?1:2,0,'피니안|'+lines[id]);return finish(a.boost,scene,'quest');
    }
    if(action.startsWith('gift:')){
      const key=action.slice(5);
      if(!F.GIFT_TYPES.includes(F.ITEMS[key]?.type))return fail('선물할 수 없는 물건입니다.');
      const r=F.gift(s,id,key);
      return r.ok?{...r,sound:'gift',dialogue:[r.reaction||(r.liked?a.like:a.gift)]}:r;
    }
    return fail('선택할 수 없습니다.');
  }
  function greeting(s,id){
    if(F.talkedToday(s,id))return {text:id==='sebastian'?workReminder(s):profile[id].intro(s),choices:[]};
    const [question,...answers]=topic(s,id);
    const text=id==='sebastian'?workReminder(s)+'\n'+question:question;
    return {text,choices:answers.map(([text],i)=>({text,action:`reply${i+1}`}))};
  }
  const button=(key,text,enabled=true)=>`<button data-house="${key}" ${enabled?'':'disabled'}>${text}</button>`;
  const pill=(text,good=false)=>`<span class="tag ${good?'complete':''}">${text}</span>`;
  function head(s,id,full){
    const a=profile[id],d=get(s,id),r=rel(s,id);
    const next=r<10?'10 · '+a.help:r<25?'25 · '+a.story:'';
    return `<div class="hh-head" style="--hh:${a.color}"><div class="portrait ${id}"></div><div class="hh-person"><h3>${full?a.role:F.NPC_NAMES[id]} <small>${window.GardenContent?.whereNow?.(s,id)||a.place}</small></h3>
      <div class="hh-meter">${window.heartRow?window.heartRow(r):`♥ ${Math.floor(r)}`}<small>${next?'다음 '+next:d.scene?'도움 강화':'일화 열림'}</small></div>
      <small>선물 취향 · ${window.GardenContent?.tasteLine?.(s,id)||''}</small></div></div>`;
  }
  function favorReward(s,id,q){
    if(q.done)return get(s,id).lastFavorGain==null?'완료':affinity.text(get(s,id).lastFavorGain);
    return affinity.text(affinity.gain(rel(s,id),affinity.favor));
  }
  function favorCard(s,id,full){
    const q=favor(s,id);
    if(!q)return full?'':'<div class="hh-line"><span class="tag">부탁 없음</span></div>';
    const state=q.done?'완료':q.ready?'보고 가능':q.active?'진행 중':'새 부탁';
    const label=`${q.label} ${q.qty}/${q.n}`;
    if(!full)return `<div class="hh-line">${pill(state,q.done||q.ready)} <b>${q.title}</b> <span>${label}</span></div>`;
    let cmd=q.done?'':q.active?button('finish',q.it?'전달하기':'보고하기'):q.direct?button('finish','바로 전달하기'):button('accept','맡기');
    return `<article><div class="hh-line"><h3>${q.title}</h3>${pill(state,q.done||q.ready)}</div>
      <p>${q.done?q.end:q.desc}</p><strong>${label}</strong>
      <div class="journal-meter"><i style="width:${100*q.qty/q.n}%"></i></div>
      <small>${window.priceTag(q.reward)} · ${favorReward(s,id,q)}${!q.done&&!q.it&&!q.active?' · 수락 후 집계':''}</small>
      <div class="hh-actions">${cmd}</div></article>`;
  }
  // 인물 정보: 맨 위에 사람, 그 아래 "지금 할 수 있는 일"을 한 줄씩. 버튼의 data 속성은 대화 메뉴가 그대로 쓴다.
  function panel(s,id,icon=()=> ''){
    const a=profile[id],d=get(s,id),r=rel(s,id),help=aid(s,id),today=d.help===s.day,q=favor(s,id),reply=greeting(s,id);
    const row=(title,note,actions,cls='',extra='')=>`<article class="hh-row ${cls}"><div class="hh-row-text"><h3>${title}</h3>${note?`<small>${note}</small>`:''}${extra}</div><div class="hh-actions">${actions}</div></article>`;
    const meter=v=>`<div class="journal-meter"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></div>`;
    const rows=[];
    if(reply.choices.length)rows.push(row('이야기',reply.text,reply.choices.map(c=>button(c.action,c.text)).join(''),'hh-talk'));
    for(const t of commissions(s,id))rows.push(row(`${t.title} ${pill(t.ready?'보고 가능':'저택 의뢰',t.ready)}`,`${t.progress} · ${t.reward}`,t.ready||t.costs?`<button data-commission="${t.id}">${t.costs?'납품하기':'완료 보고하기'}</button>`:'',t.ready?'hh-ready':''));
    if(q){
      const state=q.done?'완료':q.ready?'보고 가능':q.active?'진행 중':'새 부탁';
      let cmd=q.done?'':q.active?button('finish',q.it?'전달하기':'보고하기'):q.direct?button('finish','바로 전달하기'):button('accept','맡기');
        rows.push(row(`${q.title} ${pill(state,q.done||q.ready)}`,`${q.done?q.end:q.desc}`,cmd,q.ready?'hh-ready':'',`<small class="hh-count">${q.label} ${q.qty}/${q.n} · ${coin(q.reward)} · ${favorReward(s,id,q)}</small>${meter(100*q.qty/q.n)}`));
    }
    rows.push(row(a.help,r<10?'친밀도 10에 열립니다.':today?'내일 다시 부탁할 수 있습니다.':help.block||help.label,button('help',today?'오늘 완료':help.preview||'도움받기',!today&&r>=10&&!help.block)));
    if(!d.scene&&r>=25)rows.push(row(`새 일화 ${pill('열림',true)}`,a.boost,button('scene',a.story)));
    const shortcuts=id==='sebastian'?button('work','맡은 일과 예산 확인'):id==='bard'?'<button data-open="cook">요리하기</button>':id==='tanaka'?'<button data-open="estate">저택 기여</button>':'';   // 시엘의 주간 의뢰는 combat.js에서 의뢰 목록에 한 번만 넣는다.
    if(shortcuts)rows.push(row('바로 가기','',shortcuts));
    const gift=window.GardenContent.giftStatus(s,id);
    return `<div class="hh-wrap hh-simple">${head(s,id,true)}
      <p class="hh-say">${a.intro(s)}</p>
      <div class="hh-list">${rows.join('')}</div>
      <p class="hh-gift-hint"><b>선물</b> 말을 걸고 「선물하기」에서 건넬 물건을 고르세요. ${pill(gift.today?'오늘 건넴':gift.weekly?'주 2회 완료':'하루 한 번',!gift.allowed)}</p>
      ${id==='sebastian'&&budgetCard(s)?`<details class="hh-more"><summary>정원 예산 장부</summary>${budgetCard(s)}</details>`:''}
    </div>`;
  }
  function journal(s){
    const p=progress(s),G=window.GardenContent;
    const cards=Object.entries(profile).map(([id,a])=>{
      const d=get(s,id),r=rel(s,id),q=favor(s,id);
      const known=Object.keys(G?.knownTastes?.(s,id)||{}).length;
      const place=G?.whereNow?.(s,id)||a.place;
      const help=d.help===s.day?'오늘 완료':aid(s,id).block||'가능';
      return `<article style="--person:${a.color}"><header><div class="portrait ${id}"></div>
        <div><h3>${F.NPC_NAMES[id]}<small>♥ ${Math.floor(r)}</small></h3>${window.heartRow?.(r)||''}
        <span>${window.msIcon?.('location_on')||''}${place}</span></div></header>
        ${r>=10?`<div class="fp-aid"><b>${a.help}</b><span>${help}</span></div>`:''}
        ${q?favorCard(s,id,false):''}
        ${known||s.giftsToday[id]?`<small>${s.giftsToday[id]?'선물 완료　':''}${known?G.tasteLine(s,id):''}</small>`:''}
        </article>`;
    }).join('');
    return `<div class="fp fp-people" data-folio><div class="fp-row"><nav class="fp-switch">
      <button data-leaf-tab="home" aria-pressed="true">저택 사람들</button><button data-leaf-tab="gift" aria-pressed="false">선물 취향</button></nav>
      <span>진행 중 <b>${p.active}</b> · 완료 <b>${p.completed}</b></span><button class="fp-btn" data-open="map">${window.msIcon?.('map')||''} 지도</button></div>
      <div class="fp-profiles" data-leaf-body="home">${cards}</div><div data-leaf-body="gift" hidden>${G?.tasteBookHtml?.(s)||''}</div></div>`;
  }
  // 튜토리얼로 시작한 첫 만남: 사용인들이 먼저 텃밭 일을 아는 척하며 말을 건다. 한 사람에 한 번.
  const WELCOME={
    bard:['어, 피니. 너 이제 뒤뜰 텃밭 보게 됐다며?','피니안|네! 세바스찬 씨가 맡겨 주셨어요!','잘됐네. 채소가 나면 주방에도 좀 넘겨 줘. 일손이 필요하면 나부터 부르고.'],
    meyrin:['피니! 이제 뒤뜰 텃밭을 맡으셨습니까요? 축하드립니다요!','피니안|헤헤, 고마워요, 메이린 씨!','도와드릴 일이 있으면 언제든 말씀해 주십시오요! 빨래 너는 틈틈이 달려가겠습니다요!'],
    tanaka:['호호호. 피니 군, 이제 뒤뜰 텃밭을 맡으셨다지요.','피니안|네! 열심히 해 볼게요!','호호호. 이 늙은이도 정원 일이라면 조금은 압니다. 도울 일이 있으면 언제든 말씀하십시오.'],
    ciel:['피니안. 뒤뜰에 밭을 만들어 보니까 어때?','피니안|네, 도련님! 열심히 할게요!','필요한 게 있으면 세바스찬한테 말해 둬. 예산은 내가 내 줄 테니까.'],
    snake:['피니, 텃밭을 맡았다며, 라고 에밀리가 물었어.','피니안|네! 스네이크 씨도 놀러 와요!','……피니, 도울 일이 있으면 불러, 라고 오스카가 말했어.']
  };
  const canWelcome=(s,id)=>!!WELCOME[id]&&s?.tutorial?.enabled===true&&!!s.flags?.introSeen&&!get(s,id).welcomed;
  function welcome(s,id){
    if(!canWelcome(s,id))return null;
    s.household={...record(s.household),[id]:{...get(s,id),welcomed:num(s.day)||1}};
    return WELCOME[id].slice();
  }
  const sceneReady=(s,id)=>!!profile[id]&&rel(s,id)>=25&&!get(s,id).scene;
  // 완료한 부탁 목록(사람별). 기록(content.favorLog)이 생기기 전에 끝낸 부탁도 남은 정보로 되살린다:
  // 마지막으로 끝낸 부탁은 제목과 날짜를, 그 전 것은 건수만 안다.
  function doneLog(s){
    const log=Array.isArray(s.content?.favorLog)?s.content.favorLog:[],out=[...log];
    for(const id of Object.keys(profile)){
      const d=get(s,id),count=Math.floor(num(d.count)),have=log.filter(f=>f.id===id).length;
      if(count<=have)continue;
      let missing=count-have;
      const job=Number.isInteger(d.last)?favorList(id)[d.last]:null;
      if(job&&!log.some(f=>f.id===id&&f.title===job[0]&&f.day===num(d.paid))){
        const it=F.ITEMS[job[2]];
        out.push({day:num(d.paid)||num(d.tutDone)||s.day,id,title:job[0],gold:job[2]==='coop'?300:it?it.sell*job[3]+12:10+job[3]*6});missing--;
      }
      if(missing>0)out.push({id,title:`그 전에 들어준 부탁 ${missing}건`,old:true});
    }
    return out;
  }
  window.Household={doneLog,profile,acceptFirstFish,canWelcome,welcome,sceneReady,hello:(s,id)=>profile[id].intro(s),panel,journal,act,greeting,progress,favor:(s,id)=>profile[id]?favor(s,id):null,likes:()=>[],ids:()=>Object.keys(profile)};
})();
