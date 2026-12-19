# 신규 에셋 목록 (6단계)

1~5단계에서 새로 생긴 것 가운데 아직 임시 그림(코드로 그린 도트·이모지·어른 그림 축소)으로 나오는 것 전부입니다.

## 자동 적용 방식

- 아래 파일 이름 그대로 `assets/` 폴더에 넣으면 **코드를 고치지 않아도** 게임이 알아서 씁니다(`asset-slots.js`).
- 파일이 없으면 지금의 임시 그림으로 그대로 동작합니다. 일부만 넣어도 됩니다.
- 게임 세계 그림(기계·꽃·화단·거대 작물·과일나무 꽃·말·아기 동물·생활 동작)은 처음 그려질 때 한 번만 찾아봅니다. 아이콘 시트(아이템·상품)는 시작할 때 찾아봅니다.
- 시트의 칸 크기는 그림 크기에서 나눠 구합니다. 그래서 원본 해상도가 권장값과 달라도 **열·행 수와 비율**만 맞으면 됩니다.
- 그림을 고쳐서 다시 올릴 때는 `asset-slots.js`의 `V` 값(캐시 번호)을 1 올리면 브라우저가 새 그림을 받습니다. 말씀해 주시면 제가 올리겠습니다.
- 파일 형식: WebP(투명 배경). PNG로 주셔도 제가 WebP로 바꿔 넣겠습니다.

## 공통 화풍 (명세 6단계)

부드러운 도트풍 일러스트 · 진한 갈색 외곽선 · 따뜻하고 차분한 색감 · 살짝 내려다보는 정면 시점 · 투명 배경 · 기존 작물·가구와 통일된 픽셀 밀도 · 과도하게 굵은 도트 금지 · 가로세로 비율 유지 · 글자와 UI를 그림에 넣지 않음.

모든 영문 프롬프트에 들어 있는 공통 문장:

```
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell
```

참고 이미지(화풍 기준)를 꼭 함께 넣어 주세요: 아이템은 `assets/garden-goods.webp`, 세계 그림은 `assets/hen.webp`·`assets/crop-turnip.webp`, 인물은 `assets/walk-<인물>.webp`.

## 목록

| 번호 | 파일 | 내용 | 우선순위 |
|---|---|---|---|
| 1 | `stage-goods.webp` | 새 아이템 16종 | 높음 |
| 2 | `phantom-products.webp` | 팬텀 사 상품 23종 | 높음 |
| 3 | `farm-machines.webp` | 가공 기계 15종 | 높음 |
| 4 | `storage-chests.webp` | 보관 상자 6색 | 보통 |
| 5 | `flower-bed-borders.webp` | 화단 테두리 4종 | 보통 |
| 6 | `garden-flowers.webp` | 꽃 20종 × 5단계 | 보통 |
| 7 | `giant-crops.webp` | 거대 작물 3종 | 보통 |
| 8 | `orchard-blossoms.webp` | 과일나무 봄꽃 7종 | 낮음 |
| 9 | `horse.webp` | 말 | 높음(지금은 코드로 그린 말) |
| 10 | `<동물>-baby.webp` | 아기 동물 8종 | 낮음(선택) |
| 11 | `life-<인물>-<동작>.webp` | 생활 동작 52장 | 보통 |
| 12 | `combat-goods.webp` | 흑철·새 무기 2종 | 보통 |
| 13 | `maze-bosses.webp` | 수도원 폐허 보스 4명 | 보통 |
| 14 | `gear-goods.webp` | 그림자 비단 + 장비 7종 아이콘 | 높음 |
| 15 | `maze-foes.webp` | 수도원 폐허 특수 침입자 4명 | 높음 |
| 16 | `maze-stairs.webp` | 수도원 폐허 돌계단(열림·막힘) | 보통 |

## 1. 새 아이템 아이콘 16종 (2·3·5단계)

| 항목 | 값 |
|---|---|
| 파일명 | `stage-goods.webp` |
| 저장 경로 | `assets/stage-goods.webp` |
| 실제 사용 크기 | 가방·상자 칸 48px, 장부 30px |
| 권장 원본 해상도 | 512 × 512 (칸 128 × 128, 32 × 32 도트를 4배로) |
| 스프라이트 시트 구조 | 4열 × 4행 |
| 애니메이션 프레임 수 | 없음(정지 그림) |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 홍차 찻잎 (`tea_leaf`) — a small burlap pouch of dark loose black-tea leaves, a few leaves spilling out |
| 2 | 카카오 콩 (`cacao`) — three brown cacao beans next to a split yellow-orange cacao pod |
| 3 | 기름진 퇴비 (`rich_compost`) — a wooden bucket heaped with dark rich compost and a sprouting leaf |
| 4 | 성장 촉진 비료 (`grow_fert`) — a small cloth sack tied with green string, a green sprout symbol made of seeds |
| 5 | 품질 향상 비료 (`quality_fert`) — a small cloth sack tied with gold string, glittering golden granules |
| 6 | 수확량 증가 비료 (`yield_fert`) — a small cloth sack tied with orange string, overflowing brown pellets |
| 7 | 장미 꿀 (`rose_honey`) — a glass honey jar with pinkish honey and a rose petal on the lid |
| 8 | 튤립 꿀 (`tulip_honey`) — a glass honey jar with amber honey and a small red tulip tied to the lid |
| 9 | 해바라기 꿀 (`sunflower_honey`) — a glass honey jar with deep golden honey and a tiny sunflower on the lid |
| 10 | 말총 (`horse_hair`) — a neat bundle of long glossy brown horse hair tied with twine |
| 11 | 수정란 (`fertile_egg`) — a warm brown chicken egg resting in a little straw nest |
| 12 | 오리 수정란 (`fertile_duck_egg`) — a pale blue-white duck egg resting in a little straw nest |
| 13 | 우유통 (`milk_pail`) — a tin milk pail with a wooden handle |
| 14 | 털깎이 (`shears`) — a pair of iron sheep shears |
| 15 | 동물 빗 (`animal_brush`) — a wooden grooming brush with stiff bristles |
| 16 | 동물 약 (`animal_medicine`) — a small brown medicine bottle with a cork and a paper label without writing |

지금은 이모지·도트 대체 아이콘으로 나옵니다. 기존 아이템 규칙(`docs/assets-32px-prompts.md`)과 같습니다.

**영문 이미지 생성 프롬프트**

```
32x32 pixel art game item icons on a 32x32 grid, each pixel upscaled to a crisp 4x4 square, sprite sheet of a 4x4 grid of 128x128 cells,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
limited palette of 16-24 colors per item, 2-pixel margin,
items in order left-to-right, top-to-bottom: a small burlap pouch of dark loose black-tea leaves, a few leaves spilling out; three brown cacao beans next to a split yellow-orange cacao pod; a wooden bucket heaped with dark rich compost and a sprouting leaf; a small cloth sack tied with green string, a green sprout symbol made of seeds; a small cloth sack tied with gold string, glittering golden granules; a small cloth sack tied with orange string, overflowing brown pellets; a glass honey jar with pinkish honey and a rose petal on the lid; a glass honey jar with amber honey and a small red tulip tied to the lid; a glass honey jar with deep golden honey and a tiny sunflower on the lid; a neat bundle of long glossy brown horse hair tied with twine; a warm brown chicken egg resting in a little straw nest; a pale blue-white duck egg resting in a little straw nest; a tin milk pail with a wooden handle; a pair of iron sheep shears; a wooden grooming brush with stiff bristles; a small brown medicine bottle with a cork and a paper label without writing
```

## 2. 팬텀 사 상품 아이콘 23종 (5단계)

| 항목 | 값 |
|---|---|
| 파일명 | `phantom-products.webp` |
| 저장 경로 | `assets/phantom-products.webp` |
| 실제 사용 크기 | 사업 장부 30px(표 24px) |
| 권장 원본 해상도 | 640 × 640 (칸 128 × 128) |
| 스프라이트 시트 구조 | 5열 × 5행 (마지막 2칸 비움) |
| 애니메이션 프레임 수 | 없음(정지 그림) |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 팬텀 백딸기 잼 (`wsjam`) — a glass jar of pale cream-pink white-strawberry jam with a black ribbon and a plain gold seal |
| 2 | 팬텀 박하 사탕 (`mintcandy`) — a small round tin of pale green mint candies, lid ajar |
| 3 | 팬텀 애플 파이 (`applepie`) — a whole lattice apple pie in a tin with a black ribbon |
| 4 | 팬텀 포도 주스 (`grapejuice`) — a corked glass bottle of deep purple grape juice |
| 5 | 팬텀 블루베리 잼 (`bluejam`) — a glass jar of dark blueberry jam with a black ribbon |
| 6 | 팬텀 로즈 티 (`rosetea`) — a dark tea caddy tin with dried rose petals peeking out |
| 7 | 팬텀 허니 비스킷 (`honeybiscuit`) — a paper-wrapped stack of round golden honey biscuits |
| 8 | 팬텀 밀크 캐러멜 (`milkcaramel`) — a small box of wrapped cream caramels |
| 9 | 팬텀 장미 젤리 (`rosejelly`) — a glass cup of translucent pink rose jelly with a petal on top |
| 10 | 팬텀 멜론 병조림 (`melonjar`) — a glass jar of pale green melon pieces in syrup |
| 11 | 팬텀 사과 코디얼 (`cordial`) — a slim bottle of golden apple cordial with a mint sprig |
| 12 | 팬텀 버터 쿠키 (`buttercookie`) — a round blue tin of butter cookies, lid open |
| 13 | 팬텀 복숭아 콩포트 (`peachcompote`) — a glass jar of peach halves in syrup |
| 14 | 팬텀 체리 타르트 (`cherrytart`) — a small cherry tart with glossy red cherries |
| 15 | 팬텀 크리스마스 푸딩 (`xmaspudding`) — a dark round Christmas pudding topped with white icing and a holly sprig |
| 16 | 고급 홍차 선물 세트 (`teagift`) — an elegant black gift box holding a tea caddy, a cup and a small sugar jar |
| 17 | 팬텀 크랜베리 스콘 믹스 (`cranscone`) — a paper bag of scone mix with a cranberry scone beside it |
| 18 | 팬텀 호박 파이 (`pumpkinpie`) — a whole orange pumpkin pie with a crimped crust |
| 19 | 계절 한정 과자 세트 (`seasonbox`) — an assorted sweets box with small cakes and fruit tarts, decorated with a ribbon |
| 20 | 팬텀 치즈 선물 바구니 (`cheesebasket`) — a wicker basket with a wheel of aged cheese, goat cheese and figs |
| 21 | 팬텀 하우스 에일 (`houseale`) — a brown glass ale bottle and a filled pewter mug |
| 22 | 왕실 납품용 초콜릿 (`royalchoco`) — a luxurious purple and gold chocolate box with a few chocolates shown |
| 23 | 팬텀 커리 파우더 (`currypowder`) — a small spice tin of orange curry powder with a spoon |

지금은 이모지로 나옵니다. 포장에 글자(상표명)를 넣지 말아 주세요. 상표는 색(검정·크림·금)으로만 나타냅니다.

**영문 이미지 생성 프롬프트**

```
32x32 pixel art product icons on a 32x32 grid, each pixel upscaled to a crisp 4x4 square, sprite sheet of a 5x5 grid of 128x128 cells (last two cells empty),
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
Victorian confectionery packaging in black, cream and gold (the brand color of the Phantom company), labels and seals left blank without any writing,
products in order left-to-right, top-to-bottom: a glass jar of pale cream-pink white-strawberry jam with a black ribbon and a plain gold seal; a small round tin of pale green mint candies, lid ajar; a whole lattice apple pie in a tin with a black ribbon; a corked glass bottle of deep purple grape juice; a glass jar of dark blueberry jam with a black ribbon; a dark tea caddy tin with dried rose petals peeking out; a paper-wrapped stack of round golden honey biscuits; a small box of wrapped cream caramels; a glass cup of translucent pink rose jelly with a petal on top; a glass jar of pale green melon pieces in syrup; a slim bottle of golden apple cordial with a mint sprig; a round blue tin of butter cookies, lid open; a glass jar of peach halves in syrup; a small cherry tart with glossy red cherries; a dark round Christmas pudding topped with white icing and a holly sprig; an elegant black gift box holding a tea caddy, a cup and a small sugar jar; a paper bag of scone mix with a cranberry scone beside it; a whole orange pumpkin pie with a crimped crust; an assorted sweets box with small cakes and fruit tarts, decorated with a ribbon; a wicker basket with a wheel of aged cheese, goat cheese and figs; a brown glass ale bottle and a filled pewter mug; a luxurious purple and gold chocolate box with a few chocolates shown; a small spice tin of orange curry powder with a spoon
```

## 3. 가공 기계 15종 (1-3)

| 항목 | 값 |
|---|---|
| 파일명 | `farm-machines.webp` |
| 저장 경로 | `assets/farm-machines.webp` |
| 실제 사용 크기 | 64 × 64 px (발이 기계 자리 칸 아래 가운데) |
| 권장 원본 해상도 | 384 × 1920 (칸 128 × 128) |
| 스프라이트 시트 구조 | 3열 × 15행. 줄 = 기계, 열 = 쉼 / 작업 1 / 작업 2 |
| 애니메이션 프레임 수 | 작업 중 2프레임(0.4초 간격 반복) |

**칸 내용과 순서**

| 줄 | 기계 |
|---|---|
| 1줄 | 잼 제조기 (`jam`) — copper preserving pot on a small iron stove |
| 2줄 | 절임 항아리 (`pickler`) — glazed stoneware crock with a wooden lid |
| 3줄 | 술통(케그) (`keg`) — upright oak keg with brass tap |
| 4줄 | 숙성통 (`cask`) — oak cask lying on a wooden cradle |
| 5줄 | 치즈 압착기 (`cheese`) — wooden cheese press with a screw |
| 6줄 | 마요네즈 기계 (`mayo`) — enamel bowl with a hand crank whisk |
| 7줄 | 버터 교반기 (`churn`) — tall wooden butter churn with a plunger |
| 8줄 | 건조대 (`dryer`) — wooden drying rack with hanging herbs |
| 9줄 | 제분기 (`mill`) — small stone hand mill on a wooden base |
| 10줄 | 기름 압착기 (`oilpress`) — iron oil press with a spout and a drip pan |
| 11줄 | 베틀 (`loom`) — small upright wooden loom with cream threads |
| 12줄 | 씨앗 추출기 (`seedmaker`) — wooden box machine with a hopper and a small drawer |
| 13줄 | 퇴비통 (`compost`) — slatted wooden compost bin with greens |
| 14줄 | 벌통 (`beehive`) — white wooden beehive box on legs |
| 15줄 | 훈제통 (`smoker`) — iron smokehouse box with a little chimney |

- 1열: 쉬는 모습 · 2·3열: 작업 중(불빛·김·연기·움직이는 부분이 번갈아). 완성 표시(말풍선 ★)는 게임이 그립니다.
- 기계 밑면 가운데를 칸 아래 끝에서 약 4px 위에 둡니다.

**영문 이미지 생성 프롬프트**

```
pixel art farm processing machines sprite sheet, a 3 columns x 15 rows grid of 128x128 cells,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
each row is one machine: column 1 idle, column 2 and column 3 working animation (glow, steam or smoke, moving parts),
the base of each machine sits 4 px above the bottom edge of its cell, about 60% of the cell width,
rows in order: copper preserving pot on a small iron stove; glazed stoneware crock with a wooden lid; upright oak keg with brass tap; oak cask lying on a wooden cradle; wooden cheese press with a screw; enamel bowl with a hand crank whisk; tall wooden butter churn with a plunger; wooden drying rack with hanging herbs; small stone hand mill on a wooden base; iron oil press with a spout and a drip pan; small upright wooden loom with cream threads; wooden box machine with a hopper and a small drawer; slatted wooden compost bin with greens; white wooden beehive box on legs; iron smokehouse box with a little chimney
```

## 4. 보관 상자 6색 (1-4)

| 항목 | 값 |
|---|---|
| 파일명 | `storage-chests.webp` |
| 저장 경로 | `assets/storage-chests.webp` |
| 실제 사용 크기 | 48 × 48 px |
| 권장 원본 해상도 | 576 × 96 (칸 96 × 96) |
| 스프라이트 시트 구조 | 6열 × 1행 |
| 애니메이션 프레임 수 | 없음 |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 참나무 `oak` |
| 2 | 호두나무 `walnut` |
| 3 | 세이지 `sage` |
| 4 | 감청 `navy` |
| 5 | 장미 `rose` |
| 6 | 크림 `cream` |

**영문 이미지 생성 프롬프트**

```
pixel art wooden storage chest, six color variants in a 6x1 row of 96x96 cells,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
same small Victorian wooden chest with iron corner fittings and a latch in every cell, chest bottom touching the bottom edge of the cell,
color variants in order: natural oak, dark walnut, sage green paint, navy blue paint, dusty rose paint, cream paint
```

## 5. 화단 테두리 4종 (1-5)

| 항목 | 값 |
|---|---|
| 파일명 | `flower-bed-borders.webp` |
| 저장 경로 | `assets/flower-bed-borders.webp` |
| 실제 사용 크기 | 조각 하나 24 × 24 px (반 칸). 화단 크기(1×1~4×2칸)에 맞춰 아홉 조각으로 늘여 그림 |
| 권장 원본 해상도 | 576 × 144 (조각 48 × 48) |
| 스프라이트 시트 구조 | 12열 × 3행 = 재료 4종 × (3 × 3 조각). 1~3열 흙, 4~6열 나무, 7~9열 벽돌, 10~12열 돌 |
| 애니메이션 프레임 수 | 없음 |

**칸 내용과 순서**

| 줄 | 조각(재료마다 같은 배치) |
|---|---|
| 1행 | 왼쪽 위 모서리 · 위 테두리 · 오른쪽 위 모서리 |
| 2행 | 왼쪽 테두리 · 가운데 흙 · 오른쪽 테두리 |
| 3행 | 왼쪽 아래 모서리 · 아래 테두리 · 오른쪽 아래 모서리 |

- 가운데 조각과 테두리 조각은 같은 조각이 이어 붙어도 끊기지 않게(타일처럼) 그려 주세요.

**영문 이미지 생성 프롬프트**

```
top-down pixel art garden bed border tileset, 9-slice pieces, a 12 columns x 3 rows grid of 48x48 tiles,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, tiles must connect seamlessly when repeated,
four materials side by side, each a 3x3 block (corners, edges, center of dark tilled soil):
columns 1-3 plain raised soil edge, columns 4-6 wooden plank border, columns 7-9 red brick border, columns 10-12 gray stone border
```

## 6. 꽃 3종 × 색 (1-5)

| 항목 | 값 |
|---|---|
| 파일명 | `garden-flowers.webp` |
| 저장 경로 | `assets/garden-flowers.webp` |
| 실제 사용 크기 | 48 × 48 px (꽃 밑동이 칸 아래 가운데) |
| 권장 원본 해상도 | 320 × 1280 (칸 64 × 64) |
| 스프라이트 시트 구조 | 5열 × 20행. 줄 = 꽃·색, 열 = 새싹 / 잎 / 봉오리 / 개화 / 겨울잠 |
| 애니메이션 프레임 수 | 없음(자라는 단계별 정지 그림) |

**칸 내용과 순서**

| 줄 | 꽃·색 |
|---|---|
| 1줄 | 장미 · 빨강 |
| 2줄 | 장미 · 하양 |
| 3줄 | 장미 · 노랑 |
| 4줄 | 장미 · 분홍 |
| 5줄 | 장미 · 주황 |
| 6줄 | 장미 · 보라 |
| 7줄 | 장미 · 검정 |
| 8줄 | 장미 · 파랑 |
| 9줄 | 튤립 · 빨강 |
| 10줄 | 튤립 · 노랑 |
| 11줄 | 튤립 · 하양 |
| 12줄 | 튤립 · 주황 |
| 13줄 | 튤립 · 분홍 |
| 14줄 | 튤립 · 보라 |
| 15줄 | 튤립 · 검정 |
| 16줄 | 튤립 · 줄무늬(빨강·흰 줄) |
| 17줄 | 해바라기 · 노랑 |
| 18줄 | 해바라기 · 레몬 |
| 19줄 | 해바라기 · 빨강 |
| 20줄 | 해바라기 · 구릿빛 |

- 1·2열(새싹·잎)과 5열(겨울잠)은 같은 꽃이면 색과 상관없이 같아도 됩니다. 3열(봉오리)부터 색이 보이게 해 주세요.

**영문 이미지 생성 프롬프트**

```
pixel art garden flower growth stages sprite sheet, a 5 columns x 20 rows grid of 64x64 cells,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
columns: sprout, leafy stem, colored bud, full bloom, dormant winter stub; stem base at the bottom center of every cell,
rows 1-8 roses (red, white, yellow, pink, orange, purple, black, blue), rows 9-16 tulips (red, yellow, white, orange, pink, purple, black, red-and-white striped),
rows 17-20 sunflowers (yellow, lemon, red, bronze)
```

## 7. 거대 작물 3종 (2-4)

| 항목 | 값 |
|---|---|
| 파일명 | `giant-crops.webp` |
| 저장 경로 | `assets/giant-crops.webp` |
| 실제 사용 크기 | 144 × 144 px (밭 3 × 3칸) |
| 권장 원본 해상도 | 864 × 288 (칸 288 × 288) |
| 스프라이트 시트 구조 | 3열 × 1행 |
| 애니메이션 프레임 수 | 없음 |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 거대 콜리플라워 `cauliflower` |
| 2 | 거대 멜론 `melon` |
| 3 | 거대 호박 `pumpkin` |

지금 게임의 작물 그림(`assets/crop-cauliflower.webp`·`crop-melon.webp`·`crop-pumpkin.webp`)을 참고 이미지로 넣어 주세요.

**영문 이미지 생성 프롬프트**

```
pixel art giant crops for a farming game, a 3x1 row of 288x288 cells,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
each crop fills a 3x3 field area, sitting on the bottom of its cell with a few big leaves around it,
in order: a giant white cauliflower, a giant green striped melon, a giant orange pumpkin
```

## 8. 과일나무 봄꽃 덧그림 7종 (1-6)

| 항목 | 값 |
|---|---|
| 파일명 | `orchard-blossoms.webp` |
| 저장 경로 | `assets/orchard-blossoms.webp` |
| 실제 사용 크기 | 나무 그림과 같은 크기·자리(다 자란 나무 145 × 180 px 기준, 화면 배율에 따라 커짐) |
| 권장 원본 해상도 | 2030 × 360 (칸 290 × 360) |
| 스프라이트 시트 구조 | 7열 × 1행. 나무 그림 위에 겹쳐 그리는 꽃만 있는 그림(줄기·잎 없음) |
| 애니메이션 프레임 수 | 없음 |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 사과나무 `apple` — white blossoms with pink tips |
| 2 | 배나무 `pear` — pure white blossoms |
| 3 | 체리나무 `cherry` — soft pink blossoms |
| 4 | 살구나무 `apricot` — pale pink-white blossoms |
| 5 | 복숭아나무 `peach` — deep pink blossoms |
| 6 | 자두나무 `plum` — white blossoms |
| 7 | 무화과나무 `fig` — small green buds (figs do not bloom visibly) |

참고 이미지: 게임 속 다 자란 과일나무 그림(뒤뜰 과수원 화면 캡처나 `assets/b-garden-atlas.webp`의 나무).

**영문 이미지 생성 프롬프트**

```
pixel art blossom overlay for fruit trees, only clusters of blossoms on a transparent background (no trunk, no leaves), a 7x1 row of 290x360 cells,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
the blossoms must fit exactly over the canopy of the attached tree sprite (same size and position in the cell, trunk base at the bottom center),
in order: white blossoms with pink tips; pure white blossoms; soft pink blossoms; pale pink-white blossoms; deep pink blossoms; white blossoms; small green buds (figs do not bloom visibly)
```

## 9. 말 (3단계)

| 항목 | 값 |
|---|---|
| 파일명 | `horse.webp` |
| 저장 경로 | `assets/horse.webp` |
| 실제 사용 크기 | 목장에서 높이 약 50px |
| 권장 원본 해상도 | 1024 × 768 (칸 256 × 256) |
| 스프라이트 시트 구조 | 4열 × 3행 — 기존 `cow.webp`와 같은 순서 |
| 애니메이션 프레임 수 | 걷기 2프레임(0.18초 간격) |

**칸 내용과 순서**

| 줄 | 내용 |
|---|---|
| 1행 | 앞모습 걷기 2컷 · 뒷모습 걷기 2컷 |
| 2행 | 왼쪽 걷기 2컷 · 오른쪽 걷기 2컷 |
| 3행 | 쉬는 모습: 앞 · 뒤 · 왼쪽 · 오른쪽 |

- 발은 칸 아래 가운데(128, 241)에 둡니다. 털색은 게임이 색을 입히므로 **밝은 밤색 한 가지**로 그려 주세요.

**영문 이미지 생성 프롬프트**

```
pixel art farm animal sprite sheet for a top-down cozy farming game, same style as the attached cow sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet made of a 4 columns x 3 rows grid of 256x256 frames:
row 1 = walking toward the viewer (2 frames), walking away from the viewer (2 frames);
row 2 = walking facing left (2 frames), walking facing right (2 frames);
row 3 = resting: front, back, left, right.
Feet at x=128, y=241 in every frame.
Animal: a gentle chestnut riding horse with a darker mane and tail, plain light coat so it can be recolored
```

## 10. 아기 동물 8종 (3단계, 선택)

| 항목 | 값 |
|---|---|
| 파일명 | `<동물>-baby.webp (예: hen-baby.webp)` |
| 저장 경로 | `assets/<동물>-baby.webp (예: hen-baby.webp)` |
| 실제 사용 크기 | 어른 그림의 약 절반 높이(게임이 크기를 맞춤) |
| 권장 원본 해상도 | 1024 × 768 (칸 256 × 256) |
| 스프라이트 시트 구조 | 4열 × 3행 — 어른 그림과 같은 순서 |
| 애니메이션 프레임 수 | 걷기 2프레임 |

**칸 내용과 순서**

| 파일 | 동물 |
|---|---|
| `hen-baby.webp` | 병아리 |
| `duck-baby.webp` | 새끼 오리 |
| `cow-baby.webp` | 송아지 |
| `sheep-baby.webp` | 새끼 양 |
| `goat-baby.webp` | 새끼 염소 |
| `pig-baby.webp` | 새끼 돼지 |
| `rabbit-baby.webp` | 새끼 토끼 |
| `horse-baby.webp` | 망아지 |

지금은 어른 그림을 작게 줄여서 씁니다(병아리·새끼 오리는 노랗게 칠함). 없어도 되는 선택 항목입니다. 털색은 게임이 입히므로 밝은 기본색으로 그려 주세요(병아리는 노랑 그대로).

**영문 이미지 생성 프롬프트**

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: [a fluffy yellow chick]
```

## 11. 생활 동작 (4단계)

| 항목 | 값 |
|---|---|
| 파일명 | `life-<인물 id>-<동작>.webp (예: life-sebastian-tea.webp)` |
| 저장 경로 | `assets/life-<인물 id>-<동작>.webp (예: life-sebastian-tea.webp)` |
| 실제 사용 크기 | 걷기 그림과 같음(인물 높이 약 76px) |
| 권장 원본 해상도 | 1024 × 1024 (칸 256 × 256) |
| 스프라이트 시트 구조 | 4열 × 4행. 행 = 방향(앞 · 뒤 · 왼쪽 · 오른쪽), 열 = 프레임 |
| 애니메이션 프레임 수 | 2 또는 4 (한 프레임 0.3초, 잠자기·창밖 보기 0.6초) |

**칸 내용과 순서**

| 동작 키 | 동작 | 프레임 |
|---|---|---|
| sit | 의자에 앉기 | 2 |
| tea | 차 마시기 | 4 |
| eat | 음식 먹기 | 4 |
| read | 책 읽기 | 2 |
| clean | 청소하기 | 4 |
| window | 창밖 바라보기 | 2 |
| cook | 요리하기 | 4 |
| carry | 물건 나르기 | 4 |
| pet | 동물 쓰다듬기 | 4 |
| sleep | 잠자기 | 2 |

- 2프레임 동작은 1·2열을 3·4열에 복사합니다. 기준점은 칸 안 (128, 241), 서 있는 키 약 224px. 의자·식탁·동물은 그리지 않습니다(맵에 있음).
- 인물마다 필요한 동작은 `docs/ASSETS_NPC_LIFE.md`의 표를 보세요.

전체 52장의 인물별·동작별 영문 프롬프트는 **`docs/ASSETS_LIFE_PROMPTS.md`**에 따로 적었습니다. 걷기 그림을 참고 이미지로 함께 넣어 주세요.

**영문 이미지 생성 프롬프트**

```
(인물·동작마다 다릅니다. docs/ASSETS_LIFE_PROMPTS.md를 보세요.)
```

## 12. 전투 아이템·새 무기 아이콘 (전투 확장)

| 항목 | 값 |
|---|---|
| 파일명 | `combat-goods.webp` |
| 저장 경로 | `assets/combat-goods.webp` |
| 실제 사용 크기 | 가방·작업대 48px |
| 권장 원본 해상도 | 256 × 256 (칸 128 × 128) |
| 스프라이트 시트 구조 | 2열 × 2행 (마지막 칸 비움) |
| 애니메이션 프레임 수 | 없음(정지 그림) |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 흑철 `dark_iron` — a heavy lump of black iron ore with a dull bluish sheen |
| 2 | 정원 큰 가위 `w_shears` — large iron hedge shears with wooden handles, sharpened like a weapon |
| 3 | 가지치기 큰 낫 `w_scythe` — a long pruning scythe with a curved blade and a wooden shaft |

지금은 도트 대체 아이콘이 나옵니다. 무기는 기존 `assets/weapons.webp`와 같은 화풍으로 맞춰 주세요.

**영문 이미지 생성 프롬프트**

```
32x32 pixel art game item icons on a 32x32 grid, each pixel upscaled to a crisp 4x4 square, a 2x2 grid of 128x128 cells (last cell empty),
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
items in order: a heavy lump of black iron ore with a dull bluish sheen; large iron hedge shears with wooden handles, battle-worn; a long pruning scythe with a curved blade and a wooden shaft
```

## 13. 옛 수도원 폐허 보스 4명 (전투 확장)

| 항목 | 값 |
|---|---|
| 파일명 | `maze-bosses.webp` |
| 저장 경로 | `assets/maze-bosses.webp` |
| 실제 사용 크기 | 화면 높이 약 112px(일반 침입자 78px보다 큼) |
| 권장 원본 해상도 | 1024 × 1024 (칸 256 × 256) |
| 스프라이트 시트 구조 | 4열 × 4행. 줄 = 보스(5·10·15·20층), 열 = 앞 · 뒤 · 왼쪽 · 오른쪽 |
| 애니메이션 프레임 수 | 없음(방향별 정지 그림, 걸을 때는 게임이 살짝 흔듦) |

**칸 내용과 순서**

| 줄 | 보스 |
|---|---|
| 1줄 | 밀수단 두목 외눈 잭 (5층) — a burly Victorian smuggler boss with an eyepatch, long dark coat, heavy boots, a short club |
| 2줄 | 투견사 하운드 (10층) — a lean dog-fighting ringmaster in a battered top hat and fur collar, holding a chain leash |
| 3줄 | 흑림 수도회 집행인 (15층) — a tall hooded executioner in a dark monastic robe with a heavy iron mace |
| 4줄 | 검은 장미단 단장 (20층) — an elegant masked leader of a Victorian criminal society in a black frock coat with a black rose on the lapel, holding a cane sword |

- 발은 칸 안 (128, 241)에 둡니다. 서 있는 모습 한 장씩(걷기 프레임 없음).

참고 이미지: `assets/intruders.webp`·`assets/poachers.webp`. 지금은 일반 침입자 그림을 크게 그려서 씁니다.

**영문 이미지 생성 프롬프트**

```
pixel art enemy character sheet for a cozy Victorian farming game with light action combat, same style and pixel density as the attached intruder sprites,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x1024 sheet, 4 columns x 4 rows of 256x256 cells; columns: facing the viewer, back view, facing left, facing right; feet at x=128, y=241, standing height about 230 px,
rows in order: a burly Victorian smuggler boss with an eyepatch, long dark coat, heavy boots, a short club; a lean dog-fighting ringmaster in a battered top hat and fur collar, holding a chain leash; a tall hooded executioner in a dark monastic robe with a heavy iron mace; an elegant masked leader of a Victorian criminal society in a black frock coat with a black rose on the lapel, holding a cane sword
```

## 14. 그림자 비단과 장비 아이콘 8종 (전투 심화)

| 항목 | 값 |
|---|---|
| 파일명 | `gear-goods.webp` |
| 저장 경로 | `assets/gear-goods.webp` |
| 실제 사용 크기 | 가방·작업대 48px |
| 권장 원본 해상도 | 512 × 256 (칸 128 × 128, 32 × 32 도트를 4배로) |
| 스프라이트 시트 구조 | 4열 × 2행 |
| 애니메이션 프레임 수 | 없음(정지 그림) |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 그림자 비단 `shade_silk` — a folded bolt of thin black-violet silk cloth with a faint sheen, one corner trailing |
| 2 | 두꺼운 가죽 앞치마 `g_apron` — a thick brown leather gardener's apron with a front pocket and stitched straps |
| 3 | 흑철 누빔 조끼 `g_vest` — a dark quilted vest reinforced with small black iron plates and buckles |
| 4 | 그림자 비단 외투 `g_coat` — a short black-violet silk coat with a high collar and dark iron clasps |
| 5 | 새 밀짚모자 끈 `c_straw` — a straw hat with a fresh red ribbon cord, seen slightly from above |
| 6 | 숫돌 주머니 `c_whet` — a small leather pouch with a grey whetstone sticking out |
| 7 | 방울 달린 장화 `c_bell` — a pair of brown leather boots with a small brass bell tied to the laces |
| 8 | 호박 부적 `c_amber` — an amber stone charm on a leather cord with a tiny old silver coin |

지금은 재료 그림이나 빈 칸으로 나옵니다. 참고 이미지: `assets/garden-goods.webp`·`assets/combat-goods.webp`.

**영문 이미지 생성 프롬프트**

```
32x32 pixel art game item icons on a 32x32 grid, each pixel upscaled to a crisp 4x4 square, a 512x256 sheet, 4 columns x 2 rows of 128x128 cells,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
items in order: a folded bolt of thin black-violet silk cloth with a faint sheen; a thick brown leather gardener's apron with a front pocket; a dark quilted vest reinforced with small black iron plates and buckles; a short black-violet silk coat with a high collar and dark iron clasps; a straw hat with a fresh red ribbon cord; a small leather pouch with a grey whetstone sticking out; a pair of brown leather boots with a small brass bell tied to the laces; an amber stone charm on a leather cord with a tiny old silver coin
```

## 15. 옛 수도원 폐허 특수 침입자 4명 (전투 심화)

| 항목 | 값 |
|---|---|
| 파일명 | `maze-foes.webp` |
| 저장 경로 | `assets/maze-foes.webp` |
| 실제 사용 크기 | 화면 높이 약 84px(일반 침입자와 비슷) |
| 권장 원본 해상도 | 1024 × 1024 (칸 256 × 256) |
| 스프라이트 시트 구조 | 4열 × 4행. 줄 = 침입자(돌팔매꾼·방패잡이·화약꾼·독침잡이), 열 = 앞 · 뒤 · 왼쪽 · 오른쪽 |
| 애니메이션 프레임 수 | 없음(방향별 정지 그림, 걸을 때는 게임이 살짝 흔듦) |

**칸 내용과 순서**

| 줄 | 침입자 |
|---|---|
| 1줄 | 돌팔매꾼 `slinger` — a wiry Victorian ruffian in a flat cap and patched vest, holding a leather sling with a stone, a bag of stones at the hip |
| 2줄 | 방패잡이 `shield` — a stocky ruffian in a heavy coat crouching behind a large battered wooden door used as a shield, a short cudgel in the other hand |
| 3줄 | 화약꾼 `bomber` — a nervous thin ruffian with soot on his face carrying a small powder keg with a lit fuse under one arm |
| 4줄 | 독침잡이 `venom` — a hooded ruffian in a dark green scarf holding a long thin needle-like blade, small glass vials on the belt |

- 발은 칸 아래 가운데(128, 250)에 둡니다. 한눈에 서로 구분되도록 실루엣(새총·방패·화약통·바늘)을 크게 그려 주세요.

참고 이미지: `assets/intruders.webp`·`assets/maze-bosses.webp`. 지금은 일반 침입자 그림 위에 기호(●◆✹▲)만 붙습니다.

**영문 이미지 생성 프롬프트**

```
pixel art enemy character sheet for a cozy Victorian farming game with light action combat, same style and pixel density as the attached intruder sprites,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x1024 sheet, 4 columns x 4 rows of 256x256 cells; columns: facing the viewer, back view, facing left, facing right; feet at x=128, y=250, standing height about 220 px, each row must have a clearly different silhouette,
rows in order: a wiry Victorian ruffian in a flat cap and patched vest holding a leather sling with a stone, a bag of stones at the hip; a stocky ruffian in a heavy coat behind a large battered wooden door used as a shield, a short cudgel in the other hand; a nervous thin ruffian with soot on his face carrying a small powder keg with a lit fuse under one arm; a hooded ruffian in a dark green scarf holding a long thin needle-like blade, small glass vials on the belt
```

## 16. 옛 수도원 폐허 돌계단 (전투 심화)

| 항목 | 값 |
|---|---|
| 파일명 | `maze-stairs.webp` |
| 저장 경로 | `assets/maze-stairs.webp` |
| 실제 사용 크기 | 화면 너비 약 110px |
| 권장 원본 해상도 | 512 × 256 (칸 256 × 256) |
| 스프라이트 시트 구조 | 2열 × 1행 |
| 애니메이션 프레임 수 | 없음(정지 그림) |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 열린 돌계단 — a mossy old stone stairwell going down into the ground, ruined monastery stonework, a broken gothic arch stub and a toppled stone cross beside it, dark opening |
| 2 | 막힌 돌계단 — the same stairwell overgrown and blocked by thick thorny brambles |

- 땅에 놓이는 그림입니다. 계단 입구가 칸 아래쪽 가운데에 오게 그려 주세요. 뒷숲과 깊은 숲 두 곳에 같은 그림을 씁니다.

참고 이미지: `assets/b-garden-atlas.webp`(돌·덤불 화풍). 지금은 코드로 그린 회색 돌 테두리가 나옵니다.

**영문 이미지 생성 프롬프트**

```
pixel art ground prop for a cozy Victorian farming game, a 512x256 sheet, 2 columns x 1 row of 256x256 cells,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
cell 1: a mossy old stone stairwell descending into the ground among forest grass, ruined monastery stonework, a broken gothic arch stub and a toppled stone cross beside it, dark opening at the bottom center;
cell 2: the exact same stairwell but overgrown and blocked by thick thorny brambles
```

## 17. 옛 수도원 폐허 바닥 타일 (전투 심화 · 그림이 오면 연결)

| 항목 | 값 |
|---|---|
| 파일명 | `maze-floor.webp` |
| 저장 경로 | `assets/maze-floor.webp` |
| 실제 사용 크기 | 한 칸이 화면 96 × 96px(게임 타일 2 × 2칸) |
| 권장 원본 해상도 | 512 × 512 (칸 256 × 256) |
| 스프라이트 시트 구조 | 2열 × 2행 |
| 애니메이션 프레임 수 | 없음(정지 그림) |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 기본 돌바닥 — worn grey-beige monastery flagstones, large irregular slabs |
| 2 | 이끼 낀 돌바닥 — the same flagstones with moss in the joints and a few small weeds |
| 3 | 깨진 돌바닥 — the same flagstones cracked, with a patch of bare earth and grass breaking through |
| 4 | 무늬 돌바닥 — the same flagstones with a faded circular inlay pattern, half worn away |

- 네 칸 모두 **상하좌우로 이어 붙여도 이음매가 보이지 않게**(seamless) 그려 주세요. 네 칸의 밝기와 색이 같아야 섞어 깔 수 있습니다.
- 바닥이므로 투명 배경이 아니라 칸을 가득 채웁니다. 위에서 똑바로 내려다본 시점입니다.

참고 이미지: `assets/b-garden-atlas.webp`(정원 돌길 화풍). 지금은 숲 바닥이 그대로 나옵니다.

**영문 이미지 생성 프롬프트**

```
seamless tileable pixel art floor textures for a top-down cozy Victorian farming game, a 512x512 sheet, 2 columns x 2 rows of 256x256 cells, each cell fully filled edge to edge and seamlessly tileable on all four sides,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
no text, no letters, no UI, no frame lines, keep the original aspect ratio,
viewed straight from above, flat even lighting with no cast shadows, all four cells share exactly the same base color and brightness so they can be mixed,
cell 1: worn grey-beige monastery flagstones, large irregular slabs;
cell 2: the same flagstones with moss in the joints and a few small weeds;
cell 3: the same flagstones cracked, with a patch of bare earth and grass breaking through;
cell 4: the same flagstones with a faded circular inlay pattern, half worn away
```

## 18. 옛 수도원 폐허 벽·기둥 (전투 심화 · 그림이 오면 연결)

| 항목 | 값 |
|---|---|
| 파일명 | `maze-walls.webp` |
| 저장 경로 | `assets/maze-walls.webp` |
| 실제 사용 크기 | 화면 너비 약 110px, 높이 약 130px(지금 벽으로 쓰는 나무 한 그루 자리) |
| 권장 원본 해상도 | 1024 × 512 (칸 256 × 256) |
| 스프라이트 시트 구조 | 4열 × 2행 |
| 애니메이션 프레임 수 | 없음(정지 그림) |

**칸 내용과 순서**

| 칸 | 내용 |
|---|---|
| 1 | 무너진 돌벽 — a chunk of ruined monastery stone wall, top broken unevenly, ivy on one side |
| 2 | 창틀이 남은 벽 — a ruined wall chunk with half of a pointed gothic window frame, no glass |
| 3 | 부러진 기둥 — a broken round stone column on a square base, top snapped off |
| 4 | 쓰러진 기둥과 돌무더기 — a heap of fallen stone blocks with a toppled column drum |
| 5 | 아치 밑동 — the stub of a collapsed gothic arch, two courses of carved stone |
| 6 | 깨진 석상 — a weathered headless stone saint statue on a plinth, mossy |
| 7 | 덩굴에 덮인 벽 — a ruined wall chunk almost covered in ivy and brambles |
| 8 | 무너진 제단 — a cracked stone altar block with a fallen iron candlestick |

- 길을 막는 물건입니다. 밑동이 칸 아래쪽 가운데에 오고, 바닥에 닿는 폭이 칸 너비의 70~80%가 되게 그려 주세요. 여덟 칸의 키가 비슷해야 벽처럼 이어져 보입니다.

참고 이미지: `assets/b-garden-atlas.webp`. 지금은 숲의 나무가 벽으로 서 있습니다.

**영문 이미지 생성 프롬프트**

```
pixel art ruin props for a top-down cozy Victorian farming game, a 1024x512 sheet, 4 columns x 2 rows of 256x256 cells, each prop standing on the bottom center of its cell with a footprint about 75% of the cell width, all eight about the same height,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
no text, no letters, no UI, no frame lines, keep the original aspect ratio,
fully transparent background, no shadow on the ground, every object centered in its own cell, weathered grey-beige stone matching old English monastery ruins, touches of moss and ivy,
items in order: a chunk of ruined stone wall with an unevenly broken top and ivy on one side; a ruined wall chunk with half of a pointed gothic window frame, no glass; a broken round stone column on a square base; a heap of fallen stone blocks with a toppled column drum; the stub of a collapsed gothic arch with carved stones; a weathered headless stone saint statue on a plinth; a ruined wall chunk almost covered in ivy and brambles; a cracked stone altar block with a fallen iron candlestick
```


## 19. 목장 돌봄 물건 8종 (목장을 직접 돌보기)

| 항목 | 값 |
|---|---|
| 파일명 | `ranch-care.webp` |
| 저장 경로 | `assets/ranch-care.webp` |
| 실제 사용 크기 | 통은 맵에서 가로 약 75px, 달걀·깃털·치울 것은 약 25~35px |
| 권장 원본 해상도 | 512 × 256 (칸 128 × 128) |
| 스프라이트 시트 구조 | 4열 × 2행 |
| 애니메이션 프레임 수 | 없음(정지 그림) |
| 쓰는 곳 | `ranch-care.js` (에셋 슬롯이 아니라 `G.RANCH.img`로 직접 읽는다) |

칸 순서: 1 빈 먹이통 · 2 찬 먹이통 · 3 빈 물통 · 4 찬 물통 · 5 바닥의 달걀 · 6 바닥의 오리알 · 7 바닥의 깃털 · 8 치울 것.
1·2칸과 3·4칸은 같은 통이어야 한다(안쪽만 다르게). 시트를 읽지 못하면 코드로 그린 임시 그림이 나온다.
