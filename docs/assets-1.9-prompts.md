# 1.9 추가 에셋 제작 안내 (물고기 · 목장 산물 · 무기 · 동물 · 축제 장식)

지금은 이 그림들을 제가 그린 임시 도트 그림으로 대신 쓰고 있습니다. 아래 파일을 `assets/` 폴더에 올리면 게임이 알아서 바꿔 씁니다.

| 순서 | 파일 | 내용 | 올리면 |
|---|---|---|---|
| 1 | `fish-2.webp` | 새 물고기 10종 | 자동 적용 |
| 2 | `ranch-goods-2.webp` | 목장 산물·통발 10개 | 자동 적용 |
| 3 | `weapons.webp` | 무기 5종 | 자동 적용 |
| 4 | `kitchen-goods-3.webp` | 생선 요리 12개 | 자동 적용 (프롬프트는 `docs/assets-32px-prompts.md` 1번) |
| 5 | `duck.webp` `rabbit.webp` `goat.webp` `pig.webp` | 목장 동물 4종 걷기 그림 | 같은 이름으로 덮어쓰기. 올린 뒤 알려 주시면 캐시 버전을 올리겠습니다 |
| 6 | `festival-eggs.webp` 외 3장 | 새 축제 장식 4개 | 자동 적용 |

---

## 공통 규칙 A: 아이템 아이콘 (1~3번)

- **32 × 32 도트 격자**로 그립니다. 도트 하나를 **4 × 4 px**로 키워서 칸 하나가 **128 × 128 px**입니다.
- 도트 경계는 딱 떨어지게 합니다. 흐림, 안티에일리어싱, 그라데이션, 디더링 노이즈는 쓰지 않습니다.
- 한 아이템에 **색 16~24가지**까지만 씁니다.
- 외곽선은 **1도트 두께의 진한 갈색**(#3a2418 근처)으로 둘레 전체에 둡니다.
- 빛은 왼쪽 위에서 옵니다. 밝은 면 1단, 어두운 면 1~2단만 씁니다.
- 정면에서 살짝 내려다본 시점이고, 물건을 칸 가운데에 두며 둘레에 2도트 이상 여백을 둡니다.
- 배경은 완전히 투명하게 둡니다. 그림자, 글자, 칸 선은 넣지 않습니다.
- 칸 순서는 **왼쪽 위부터 오른쪽으로, 다음 줄로** 갑니다. 쓰지 않는 칸은 비워 둡니다.
- 생성기가 크기를 정확히 못 맞춰도 괜찮습니다. 제가 `tools/pixelate.py`로 32 × 32 격자에 맞추겠습니다. 칸이 어긋나면 하나씩 따로 보내 주셔도 됩니다.

공통 앞부분 영어 프롬프트:

```
32x32 pixel art game item icon, true low-resolution pixel art on a 32x32 grid,
each pixel upscaled to a crisp 4x4 square (128x128 px per icon), no anti-aliasing, no blur,
no gradients, limited palette of 16-24 colors, 1-pixel dark brown outline (#3a2418) around the
whole silhouette, top-left light source with one highlight tone and one or two shadow tones,
slight top-down three-quarter view, centered with 2px margin, fully transparent background,
no drop shadow, no text, cozy Victorian English country estate style like Stardew Valley items,
warm muted colors
```

---

## 1. 새 물고기 10종: `assets/fish-2.webp`

- 크기 **512 × 512** (4 × 4칸). 10칸만 쓰고 나머지 6칸은 비웁니다.
- 물고기는 모두 **왼쪽을 보고**, 몸을 옆에서 본 모습으로 그립니다. 기존 물고기(붕어·송어 아이콘)와 같은 방향입니다.

| 칸 | 물고기 (id) | 그릴 모습 |
|---|---|---|
| 1 | 텐치 (tench) | 짙은 올리브초록 몸, 금빛 배, 작고 붉은 눈, 둥근 지느러미 |
| 2 | 브림 (bream) | 납작하고 넓은 몸, 청동빛 비늘, 높은 등 |
| 3 | 강꼬치고기 (pike) | 길고 날렵한 몸, 초록 바탕에 연노랑 점무늬, 긴 주둥이 |
| 4 | 그레일링 (grayling) | 은회색 몸, 크고 화려한 보랏빛 등지느러미, 검은 점 몇 개 |
| 5 | 송사리 (minnow) | 작고 가는 회녹색 물고기, 옆줄이 희미하게 보임 |
| 6 | 바다송어 (sea_trout) | 은빛 몸, 검은 X자 점무늬, 꼬리가 넓음 |
| 7 | 철갑상어 (sturgeon) | 길고 회갈색, 등에 뼈판이 한 줄, 주둥이 아래 수염 |
| 8 | 무지개송어 (rainbow_trout) | 올리브빛 등, 옆구리에 분홍 무지개 띠, 작은 검은 점 |
| 9 | 모캐 (burbot) | 길쭉한 갈색 몸, 얼룩무늬, 턱 아래 수염 하나 |
| 10 | 처브 (chub) | 통통한 은회색 몸, 주황빛 배지느러미와 뒷지느러미 |

영어 프롬프트 (공통 앞부분 뒤에 붙입니다):

```
sprite sheet, 4x4 grid of separate fish icons, every fish in side view facing left,
fill only the first 10 cells left-to-right, top-to-bottom, last 6 cells empty:
1 tench, dark olive-green body, golden belly, small red eye, rounded fins,
2 common bream, flat deep bronze body with a high back,
3 northern pike, long slender green body with pale yellow spots and a long snout,
4 grayling, silver-grey body with a large showy purple dorsal fin and a few black spots,
5 minnow, tiny thin grey-green fish with a faint lateral line,
6 sea trout, silver body with black x-shaped spots and a broad tail,
7 sturgeon, long grey-brown body with a row of bony plates on the back and barbels under the snout,
8 rainbow trout, olive back with a pink rainbow stripe along the side and small black spots,
9 burbot, elongated mottled brown body with a single chin barbel,
10 chub, chunky silver-grey body with orange pelvic and anal fins
```

---

## 2. 목장 산물·통발 10개: `assets/ranch-goods-2.webp`

- 크기 **512 × 512** (4 × 4칸). 10칸만 쓰고 나머지 6칸은 비웁니다.

| 칸 | 아이템 (id) | 그릴 모습 |
|---|---|---|
| 1 | 오리알 (duck_egg) | 푸르스름한 흰 알 하나, 희미한 얼룩 |
| 2 | 오리 깃털 (duck_feather) | 매끈한 흰 깃털 하나, 깃대가 비스듬히 |
| 3 | 토끼털 (rabbit_wool) | 보송보송한 흰 털 뭉치 |
| 4 | 토끼 발 부적 (rabbit_foot) | 갈색 털 부적, 붉은 리본으로 묶음 |
| 5 | 염소젖 (goat_milk) | 갈색 마개의 우유병, 흰 젖 |
| 6 | 진한 염소젖 (large_goat_milk) | 금색 마개의 우유병, 크림빛 젖 |
| 7 | 염소 치즈 (goat_cheese) | 하얀 치즈 한 조각, 작은 구멍 몇 개 |
| 8 | 다슬기 (snail) | 짙은 녹갈색 뾰족한 고둥 껍데기 |
| 9 | 민물조개 (mussel) | 검푸른 길쭉한 조개 하나 |
| 10 | 통발 (fish_trap) | 나무 틀에 그물을 엮은 네모난 통발, 위에 손잡이 끈 |

영어 프롬프트 (공통 앞부분 뒤에 붙입니다):

```
sprite sheet, 4x4 grid of separate item icons, fill only the first 10 cells left-to-right,
top-to-bottom, last 6 cells empty:
1 one pale blue-white duck egg with faint speckles,
2 one smooth white duck feather lying diagonally,
3 a fluffy tuft of white angora rabbit wool,
4 a lucky rabbit's foot charm in brown fur tied with a red ribbon,
5 a glass milk bottle of goat milk with a brown stopper,
6 a glass milk bottle of rich creamy goat milk with a gold stopper,
7 a wedge of white goat cheese with a few small holes,
8 a dark olive-brown pointed freshwater snail shell,
9 one long dark blue-black freshwater mussel,
10 a square wooden fish trap made of a wood frame and woven net with a rope handle on top
```

---

## 3. 무기 5종: `assets/weapons.webp`

- 크기 **384 × 384** (3 × 3칸). 5칸만 쓰고 나머지 4칸은 비웁니다.
- 모두 **왼쪽 아래에서 오른쪽 위로 비스듬히** 놓인 모습입니다. 손잡이가 왼쪽 아래로 오게 그립니다.

| 칸 | 무기 (id) | 그릴 모습 |
|---|---|---|
| 1 | 정원 갈퀴 (w_rake) | 나무 자루에 쇠갈퀴 날, 조금 낡음 |
| 2 | 참나무 몽둥이 (w_club) | 끝이 굵어지는 참나무 몽둥이, 옹이 자국 |
| 3 | 무쇠 삽 (w_spade) | 나무 자루와 T자 손잡이, 회색 무쇠 날 |
| 4 | 돌절구 공이 (w_pestle) | 회색 돌로 된 묵직한 공이, 끝이 둥근 곤봉 모양 |
| 5 | 팬텀하이브 문장 지팡이 (w_cane) | 검은 지팡이, 금빛 손잡이에 붉은 보석, 끝에 금 장식 |

영어 프롬프트 (공통 앞부분 뒤에 붙입니다):

```
sprite sheet, 3x3 grid of separate weapon icons, each lying diagonally from bottom-left (handle)
to top-right, fill only the first 5 cells left-to-right, top-to-bottom, last 4 cells empty:
1 a worn garden rake with a wooden handle and iron tines,
2 a thick oak club widening toward the end with knots in the wood,
3 an iron garden spade with a wooden shaft, T-handle and grey iron blade,
4 a heavy grey stone pestle shaped like a short rounded club,
5 an elegant black Victorian walking cane with a gold knob set with a red gem and a gold tip
```

---

## 공통 규칙 B: 목장 동물 (5번)

- 정원 우리 안을 걸어 다니는 동물입니다. 기존 `hen.webp`·`cow.webp`·`sheep.webp`와 **같은 화풍**으로 맞춥니다.
  - 아이템보다 조금 더 고운 도트이고, 진한 외곽선과 부드러운 명암을 씁니다.
  - 기존 동물 그림을 참고 이미지로 같이 넣으면 가장 잘 맞습니다.
- 크기 **1024 × 768** (가로 4칸 × 세로 3칸, 칸마다 256 × 256). 배경은 투명합니다.
- 칸 순서는 닭 그림과 똑같습니다.
  - 1줄: 앞모습 걷기 2장, 뒷모습 걷기 2장
  - 2줄: 왼쪽 보고 걷기 2장, 오른쪽 보고 걷기 2장
  - 3줄: 멈춰 쉬는 모습(앞, 뒤, 왼쪽, 오른쪽)
- 동물의 발은 칸 아래쪽 가까이 두고, 칸마다 같은 높이에 둡니다.
- 크기 비율(화면 높이)은 오리가 닭과 비슷하게, 토끼는 조금 작게, 염소는 양만큼, 돼지는 양보다 조금 크게 그립니다.

## 5. 목장 동물 4종: `assets/duck.webp` · `rabbit.webp` · `goat.webp` · `pig.webp`

| 파일 | 동물 | 그릴 모습 |
|---|---|---|
| `duck.webp` | 오리 | 흰 집오리, 주황 부리와 물갈퀴, 꽁지가 살짝 올라감 |
| `rabbit.webp` | 토끼 | 크림색 앙고라 토끼, 긴 귀, 솜뭉치 꼬리, 쉬는 모습은 웅크림 |
| `goat.webp` | 염소 | 베이지색 염소, 뒤로 휜 작은 뿔, 턱수염 |
| `pig.webp` | 돼지 | 분홍 돼지, 둥근 코, 꼬불한 꼬리, 쉬는 모습은 엎드림 |

영어 프롬프트 (동물 이름만 바꿔서 네 번 생성합니다):

```
pixel art farm animal sprite sheet for a top-down cozy farming game, same style as the attached
chicken sprite sheet, soft detailed pixel art with dark outlines and gentle shading,
transparent background, 1024x768 sheet made of a 4 columns x 3 rows grid of 256x256 frames:
row 1 = walking toward the viewer (2 frames), walking away from the viewer (2 frames);
row 2 = walking facing left (2 frames), walking facing right (2 frames);
row 3 = resting: front, back, left, right.
Feet near the bottom of each frame at the same height in every frame, no shadow, no text.
Animal: [a white domestic duck with an orange bill and webbed feet]
```

동물 부분은 이렇게 바꿉니다:
- 토끼: `a cream angora rabbit with long ears and a cotton-ball tail, curled up when resting`
- 염소: `a beige goat with small curved horns and a little beard`
- 돼지: `a pink pig with a round snout and a curly tail, lying down when resting`

---

## 6. 새 축제 장식 4장

- 축제 날 아침 정원 분수 근처에 놓이는 장식입니다. 기존 `festival-vase.webp`·`festival-fruit.webp`와 같은 화풍입니다.
- 크기 **132 × 132** 정사각형 한 장에 하나씩입니다. 더 크게 만들어도 됩니다(예: 512 × 512). 배경은 투명합니다.

| 파일 | 축제 | 그릴 모습 |
|---|---|---|
| `festival-eggs.webp` | 봄 달걀 굴리기 | 제비꽃 빛으로 물들인 달걀이 담긴 버들 바구니 |
| `festival-trophy.webp` | 연못 낚시 대회 | 물고기 장식이 달린 작은 은 트로피와 리본 |
| `festival-cask.webp` | 포도 밟기 잔치 | 포도송이가 올려진 나무 포도주 통 |
| `festival-snowman.webp` | 눈사람 대회 | 밀짚모자를 쓴 작은 눈사람, 솔방울 눈 |

영어 프롬프트:

```
single pixel art decoration object for a cozy Victorian estate farming game, same style as the
attached festival vase, soft detailed pixel art with dark outlines, centered, transparent
background, no shadow, no text. Object: [a wicker basket of eggs dyed violet]
```

물건 부분은 이렇게 바꿉니다:
- 트로피: `a small silver trophy cup decorated with a fish, with a ribbon`
- 포도주 통: `a wooden wine cask topped with bunches of purple grapes`
- 눈사람: `a small snowman wearing a straw hat, with pinecone eyes`
