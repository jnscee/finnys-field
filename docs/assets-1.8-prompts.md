# 1.8 추가 에셋 제작 안내 (작물 10종 · 과일나무 5종 · 요리 35종)

게임은 아래 파일이 `assets/` 폴더에 올라오면 자동으로 읽어서 씁니다. 파일이 없는 동안에는 이모지 아이콘과 기본 작물 그림이 대신 나옵니다.

## 공통 규칙

- 배경은 **완전히 투명**하게 둡니다(알파). 칸 하나에 물건 하나를 칸 가운데에 둡니다.
- 칸 테두리에 닿지 않게 여백을 둡니다.
- 기존 시트(`crop-tomato.webp`, `kitchen-goods.webp`, `garden-goods.webp`)와 같은 화풍으로 그립니다.
  - 부드러운 도트풍 일러스트
  - 진한 갈색 외곽선
  - 따뜻하고 차분한 색
  - 정면에서 살짝 내려다본 시점
- 그림자, 글자, 칸 선은 넣지 않습니다.
- 생성기가 칸을 자꾸 어긋나게 그리면 물건을 하나씩 따로 생성해서 보내 주셔도 됩니다. 시트로 묶는 일은 제가 하겠습니다.

---

## 1. 작물 시트 10장: `assets/crop-<id>.webp`

- 크기: 264 × 264 (2 × 2칸, 칸마다 132px). 더 크게 만들어도 됩니다(예: 512 × 512).
- 칸 순서 (왼쪽 위부터):
  1. 수확물 (아이콘으로 씀)
  2. 씨앗 봉투 (끈 묶은 종이봉투에 수확물 그림)
  3. 자라는 중
  4. 수확할 때 모습

| 파일 이름 | 작물 | 수확물 | 자라는 모습 |
|---|---|---|---|
| `crop-parsnip.webp` | 파스닙 | 크림색 뿌리 세 개 | 잎만 무성한 포기 |
| `crop-kale.webp` | 케일 | 주름진 진녹색 잎 다발 | 키 낮은 잎 포기 |
| `crop-green_bean.webp` | 강낭콩 | 초록 꼬투리 한 줌 | 나무 지지대를 감은 덩굴 |
| `crop-asparagus.webp` | 아스파라거스 | 끈으로 묶은 줄기 다발 | 흙에서 솟은 줄기 몇 개 |
| `crop-radish.webp` | 래디시 | 잎 달린 빨간 무 세 개 | 작은 잎 포기 |
| `crop-red_cabbage.webp` | 적양배추 | 보랏빛 양배추 한 통 | 겉잎이 벌어진 포기 |
| `crop-summer_squash.webp` | 주키니 | 초록 애호박 두 개 | 큰 잎 덤불 |
| `crop-cucumber.webp` | 오이 | 오이 두 개 | 지지대를 감은 덩굴 |
| `crop-artichoke.webp` | 아티초크 | 꽃봉오리 두 개 | 은녹색 잎 사이 줄기 |
| `crop-broccoli.webp` | 브로콜리 | 브로콜리 한 송이 | 넓은 잎 포기 |

### 프롬프트 (작물마다 `[ ]` 부분만 바꿉니다)

```
pixel art sprite sheet, 2x2 grid of 4 separate items on a fully transparent background,
each item centered in its own cell with generous padding, cozy farming game style like Stardew Valley,
soft pixel illustration, dark brown outlines, warm muted palette, slight top-down front view,
no shadows, no text, no letters, no grid lines.
Items in order (left to right, top to bottom):
1 harvested [three cream-colored parsnips with leafy tops],
2 small brown paper seed packet tied with green string, printed with a picture of [a parsnip],
3 young growing [parsnip plant, leafy green tops only] in a small mound of soil,
4 fully grown [parsnip plant with the cream root crown showing] ready to harvest in a small mound of soil
```

작물별로 `[ ]` 안에 넣을 문구는 이렇습니다.

| 작물 | 1 수확물 | 2 봉투 그림 | 3 자라는 중 | 4 수확할 때 |
|---|---|---|---|---|
| 파스닙 | three cream-colored parsnips with leafy tops | a parsnip | parsnip plant, leafy green tops only | parsnip plant with the cream root crown showing |
| 케일 | a bunch of curly dark green kale leaves | kale leaves | small kale seedling | large curly dark green kale plant |
| 강낭콩 | a handful of green bean pods | green beans | bean vine starting to climb a wooden stake | tall bean vine on a wooden stake hanging with green pods |
| 아스파라거스 | a bundle of green asparagus spears tied with twine | asparagus | a few thin asparagus tips poking out of soil | several tall green asparagus spears standing in soil |
| 래디시 | three round red radishes with green leaves | radishes | small radish leaves | radish plant with red round roots peeking out |
| 적양배추 | one round purple red cabbage head | a red cabbage | young purple-green cabbage leaves | large purple red cabbage head with open outer leaves |
| 주키니 | two green zucchini | zucchini | young zucchini plant with big leaves | bushy zucchini plant with yellow flowers and green zucchini |
| 오이 | two green cucumbers | cucumbers | cucumber vine starting to climb a wooden stake | cucumber vine on a wooden stake with hanging cucumbers |
| 아티초크 | two green-purple artichoke buds | an artichoke | silvery green artichoke leaves | tall artichoke plant with one large bud on top |
| 브로콜리 | one head of green broccoli | broccoli | young broccoli plant with broad leaves | broccoli plant with a large green head in the center |

---

## 2. 과일·묘목 시트 1장: `assets/orchard-goods-2.webp`

- 크기: 528 × 528 (4 × 4칸, 칸마다 132px). 16칸 중 앞의 10칸만 씁니다.
- 칸 순서:
  - 1~5칸: 체리, 살구, 복숭아, 자두, 무화과
  - 6~10칸: 체리나무 묘목, 살구나무 묘목, 복숭아나무 묘목, 자두나무 묘목, 무화과나무 묘목

```
pixel art sprite sheet, 4x4 grid on a fully transparent background, only the first 10 cells used and the last 6 cells empty,
each item centered in its own cell with generous padding, cozy farming game style like Stardew Valley,
soft pixel illustration, dark brown outlines, warm muted palette, slight top-down front view,
no shadows, no text, no letters, no grid lines.
Items in order (left to right, top to bottom):
1 a pair of dark red cherries on a stem with a leaf,
2 two orange apricots with a leaf,
3 one soft pink-orange peach with a leaf,
4 two deep purple plums with a leaf,
5 two purple figs, one cut open showing the pink inside,
6 a small cherry tree sapling in burlap with a little soil,
7 a small apricot tree sapling in burlap with a little soil,
8 a small peach tree sapling in burlap with a little soil,
9 a small plum tree sapling in burlap with a little soil,
10 a small fig tree sapling with broad lobed leaves in burlap with a little soil
```

---

## 3. 요리 시트 1장: `assets/kitchen-goods-2.webp`

- 크기: 792 × 792 (6 × 6칸, 칸마다 132px). 36칸 중 앞의 35칸만 쓰고, 마지막 칸은 비웁니다.
- 칸 순서 (왼쪽 위부터 한 줄에 6칸):

| 칸 | 요리 | 칸 | 요리 |
|---|---|---|---|
| 1 | 가지 라타투이 | 19 | 블랙베리 크럼블 |
| 2 | 방울양배추 버터구이 | 20 | 꿀 케이크 |
| 3 | 봄꽃 샐러드 | 21 | 파스닙 꿀구이 |
| 4 | 밀 포리지 | 22 | 케일 감자 수프 |
| 5 | 해바라기씨 볶음 | 23 | 강낭콩 마늘볶음 |
| 6 | 홉 효모빵 | 24 | 래디시와 버터빵 |
| 7 | 크랜베리 소스 | 25 | 적양배추 사과조림 |
| 8 | 포티드 슈림프 | 26 | 주키니 튀김 |
| 9 | 은어 소금구이 | 27 | 아티초크 딥 |
| 10 | 연어 허브 버터구이 | 28 | 브로콜리 치즈 수프 |
| 11 | 빙어 튀김 | 29 | 오이 샌드위치 |
| 12 | 가재 비스크 | 30 | 아스파라거스 크림수프 |
| 13 | 산천어 버터구이 | 31 | 체리 파이 |
| 14 | 제비꽃 설탕절임 | 32 | 살구 잼 |
| 15 | 산딸기 트라이플 | 33 | 피치 멜바 |
| 16 | 박하차 | 34 | 자두 푸딩 |
| 17 | 송로버섯 오믈렛 | 35 | 무화과 푸딩 |
| 18 | 고사리 마늘볶음 | 36 | (비움) |

36칸을 한 번에 그리면 생성기가 칸을 어기기 쉽습니다. 1~18칸과 19~35칸으로 나눠 만들어 주셔도 됩니다. 이 경우 6 × 3칸 시트 두 장(792 × 396)을 보내 주시면 제가 합치겠습니다.

```
pixel art sprite sheet, 6x6 grid of 35 separate dishes on a fully transparent background, the last cell empty,
each dish centered in its own cell with generous padding, cozy farming game style like Stardew Valley,
soft pixel illustration of Victorian English home cooking, dark brown outlines, warm muted palette,
slight top-down front view, served in cream ceramic bowls, plates, glass jars or pie dishes,
no shadows, no text, no letters, no grid lines.
Dishes in order (left to right, top to bottom):
1 ratatouille of eggplant, tomato and zucchini in a small baking dish,
2 halved brussels sprouts roasted golden with butter on a plate,
3 spring salad of kale leaves topped with pink tulip petals in a bowl,
4 creamy wheat porridge in a bowl with a spoon,
5 roasted sunflower seeds in a small wooden bowl,
6 rustic round loaf of bread with a sprig of green hops,
7 glossy red cranberry sauce in a small glass jar,
8 potted shrimp: tiny pink shrimp set in butter in a small ceramic pot,
9 two salt-grilled sweetfish on bamboo skewers,
10 salmon fillet with herb butter on a plate,
11 a pile of small fried smelt fish on paper,
12 orange-red crayfish bisque in a bowl with one crayfish claw,
13 pan-fried char fish in brown butter on a plate,
14 candied purple violet flowers on a small white dish,
15 raspberry trifle in a glass bowl showing layers of sponge, cream and raspberries,
16 a cup of fresh mint tea with mint leaves,
17 truffle omelette with thin black truffle slices on top,
18 sauteed bracken fern shoots with garlic on a plate,
19 blackberry crumble in a baking dish with a crumbly golden top,
20 honey cake loaf with a small honey dipper,
21 honey-glazed roasted parsnips on a plate,
22 kale and potato soup in a bowl,
23 sauteed green beans with garlic on a plate,
24 red radishes with a pat of butter and a slice of bread,
25 braised red cabbage with apple slices in a bowl,
26 three golden zucchini fritters on a plate,
27 creamy artichoke dip in a bowl with a small artichoke beside it,
28 broccoli cheese soup in a bowl,
29 dainty crustless cucumber sandwiches cut into triangles on a plate,
30 pale green cream of asparagus soup in a bowl with asparagus tips,
31 lattice-top cherry pie,
32 orange apricot jam in a glass jar with a cloth lid tied with string,
33 peach melba: a peach half with raspberry sauce and cream in a glass dish,
34 steamed plum pudding on a plate with plum slices,
35 fig pudding on a plate with a halved fig on top
```

---

## 받은 뒤에 할 일

파일을 위 이름 그대로 `assets/` 폴더에 올리면, 게임이 다음에 불러올 때 자동으로 그림을 씁니다. 코드는 고칠 필요가 없습니다.
- 작물 시트: 밭 그림과 가방 아이콘, 씨앗 봉투 아이콘에 쓰입니다.
- 과일·묘목 시트와 요리 시트: 가방과 상점 아이콘에 쓰입니다.
