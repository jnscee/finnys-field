# 32×32 도트 에셋 제작 안내

원래 아이템 그림은 칸 하나(132px)를 약 2px짜리 점으로 그린 **약 64×64 도트**였습니다. 색도 시트마다 7천 가지가 넘었습니다.
그래서 지금은 `tools/pixelate_all.py`로 전부 **32×32 도트로 자동 변환**해 두었습니다. 외곽선은 1도트로 다시 둘렀습니다.

- 원본 고해상도 그림은 git 기록(`46c8191`)에 남아 있습니다.
- 자동 변환은 속까지 32도트용으로 다듬어지지는 않습니다. 가능하면 아래 규칙으로 **처음부터 32×32로 그린 그림**으로 바꾸는 것이 가장 깔끔합니다.

## 공통 규칙 (모든 아이템)

- **32 × 32 도트 격자**로 그립니다. 파일에서는 도트 하나를 **4 × 4 px**로 키워서 칸 하나가 **128 × 128 px**입니다.
- 도트 경계는 칼같이 딱 떨어지게 합니다. 흐림·안티에일리어싱·그라데이션·디더링 노이즈는 쓰지 않습니다.
- **한 아이템에 색 16~24가지**까지만 씁니다.
- 외곽선은 **1도트 두께의 진한 갈색**(#3a2418 근처)으로 둘레 전체에 둡니다.
- 빛은 왼쪽 위에서 옵니다. 밝은 면 1단, 어두운 면 1~2단만 씁니다.
- 정면에서 살짝 내려다본 시점이고, 물건은 칸 가운데에 둡니다. 둘레에 **2도트 이상** 여백을 둡니다.
- 배경은 완전히 투명하게 둡니다. 그림자·글자·칸 선은 넣지 않습니다.
- 화풍은 지금 그림의 따뜻한 색감과 장미 무늬 도자기 그릇 느낌을 유지합니다. 다만 32도트에 맞게 무늬와 디테일을 크게 줄입니다.
  - 그릇의 꽃무늬는 점 2~3개로 줄입니다.
  - 고명은 1~2도트로만 찍습니다.
- 생성기가 정확한 크기를 못 맞춰도 괜찮습니다. 받은 그림은 제가 `tools/pixelate.py`로 32 × 32 격자에 맞춰 정리하겠습니다. 시트가 어긋나면 아이템을 하나씩 따로 보내 주셔도 됩니다.

### 생성기에 넣을 영어 프롬프트 (공통 앞부분)

```
32x32 pixel art game item icon, true low-resolution pixel art on a 32x32 grid,
each pixel upscaled to a crisp 4x4 square (128x128 px per icon), no anti-aliasing, no blur,
no gradients, limited palette of 16-24 colors, 1-pixel dark brown outline (#3a2418) around the
whole silhouette, top-left light source with one highlight tone and one or two shadow tones,
slight top-down three-quarter view, centered with 2px margin, fully transparent background,
no drop shadow, no text, cozy Victorian English country kitchen style like Stardew Valley items,
warm muted colors, cream porcelain dishes with a tiny rose motif
```

시트로 만들 때는 이렇게 덧붙입니다.

```
sprite sheet, {N}x{N} grid of separate icons, each icon in its own 128x128 cell, no grid lines
```

---

## 1. 생선 요리 12개 (우선): `assets/kitchen-goods-3.webp`

- 지금 그림이 없어서 임시 도트 아이콘을 쓰는 요리들입니다.
- 크기: **512 × 512** (4 × 4칸, 칸마다 128px). 12칸만 쓰고 마지막 4칸은 비워 둡니다.
- 파일을 올리면 게임이 알아서 읽어서 임시 아이콘을 바꿉니다. 제가 따로 손볼 것은 없습니다.

| 칸 | 요리 (id) | 그릴 모습 |
|---|---|---|
| 1 | 붕어 당근 수프 (fish_soup) | 맑은 금빛 국물에 흰 생선살 조각과 주황 당근, 장미 무늬 수프 그릇 |
| 2 | 피시 케이크 (fish_cake) | 노릇하게 구운 동그란 생선 완자 3개와 레몬 조각, 흰 접시 |
| 3 | 잉어 조림 (carp_stew) | 진한 갈색 소스에 조린 잉어 토막, 깊은 갈색 도기 냄비 |
| 4 | 미꾸라지 탕 (loach_soup) | 탁한 갈색 국물에 감자와 허브 잎, 투박한 토기 그릇 |
| 5 | 피시 앤 칩스 (fish_and_chips) | 신문지 고깔에 담긴 퍼치 튀김 한 토막과 두툼한 감자튀김 |
| 6 | 생선 차우더 (fish_chowder) | 우유빛 걸쭉한 수프에 감자 깍둑썰기와 파슬리, 수프 그릇 |
| 7 | 케저리 (kedgeree) | 노란 카레 쌀밥 위에 반 가른 삶은 달걀 2개와 송어살, 흰 접시 |
| 8 | 송어 뫼니에르 (trout_meuniere) | 노릇하게 구운 송어 한 마리에 버터 소스와 레몬, 흰 접시 |
| 9 | 훈제 송어 (smoked_trout) | 적갈색으로 훈제한 송어 한 마리, 나무 도마 위 |
| 10 | 메기 튀김 (catfish_fry) | 바삭한 금빛 튀김옷을 입은 메기 토막들, 흰 접시 |
| 11 | 장어 젤리 (jellied_eel) | 반투명한 회녹색 젤리 속 장어 토막, 작은 사발 |
| 12 | 장어 파이 (eel_pie) | 뚜껑을 덮고 김 구멍을 낸 둥근 파이, 파이 접시 |

영어 프롬프트(공통 앞부분 뒤에 붙입니다):

```
sprite sheet, 4x4 grid, fill only the first 12 cells left-to-right, top-to-bottom, last 4 cells empty:
1 clear golden fish and carrot soup in a rose-pattern soup bowl,
2 three round golden fried fish cakes with a lemon wedge on a white plate,
3 carp pieces braised in dark brown glaze in a brown earthenware pot,
4 murky brown loach soup with potato and herbs in a rustic clay bowl,
5 fried perch fillet with thick chips in a newspaper cone,
6 creamy white fish chowder with diced potato and parsley in a soup bowl,
7 yellow curried rice kedgeree with two halved boiled eggs and flaked trout on a white plate,
8 pan-fried whole trout meuniere with butter sauce and lemon on a white plate,
9 reddish-brown whole smoked trout on a wooden board,
10 crispy golden fried catfish pieces on a white plate,
11 translucent grey-green jellied eel pieces in a small bowl,
12 round covered eel pie with steam slits in a pie dish
```

---

## 2. (선택) 지금 있는 아이템을 32×32로 다시 그리기

전체를 32×32로 통일하려면 아래 파일들을 **같은 이름·같은 칸 순서**로 다시 만들면 됩니다. 크기는 칸 수 × 128px로 맞춥니다.
파일만 바꿔 넣으면 코드는 그대로 동작합니다. 많으니 자주 보이는 것부터 하시는 걸 추천합니다.

추천 순서: ① 요리 시트 → ② 작물 시트 → ③ 낱장 아이템 → ④ 나머지 소품

### ① 요리·가공품 시트

**`kitchen-goods-2.webp`** — 6×6, 768 × 768 (35칸)
1. 가지 라타투이 (ratatouille) · 2. 방울양배추 버터구이 (buttered_sprouts) · 3. 봄꽃 샐러드 (spring_salad) · 4. 밀 포리지 (wheat_porridge) · 5. 해바라기씨 볶음 (roasted_seeds) · 6. 홉 효모빵 (hop_bread) · 7. 크랜베리 소스 (cranberry_sauce) · 8. 포티드 슈림프 (potted_shrimp) · 9. 은어 소금구이 (grilled_sweetfish) · 10. 연어 허브 버터구이 (salmon_steak) · 11. 빙어 튀김 (fried_smelt) · 12. 가재 비스크 (crayfish_bisque) · 13. 산천어 버터구이 (char_meuniere) · 14. 제비꽃 설탕절임 (violet_sugar) · 15. 산딸기 트라이플 (raspberry_trifle) · 16. 박하차 (mint_tea) · 17. 송로버섯 오믈렛 (truffle_omelet) · 18. 고사리 마늘볶음 (bracken_saute) · 19. 블랙베리 크럼블 (blackberry_crumble) · 20. 꿀 케이크 (honey_cake) · 21. 파스닙 꿀구이 (roast_parsnip) · 22. 케일 감자 수프 (kale_soup) · 23. 강낭콩 마늘볶음 (green_bean_saute) · 24. 래디시와 버터빵 (radish_butter) · 25. 적양배추 사과조림 (red_cabbage_braise) · 26. 주키니 튀김 (squash_fritters) · 27. 아티초크 딥 (artichoke_dip) · 28. 브로콜리 치즈 수프 (broccoli_soup) · 29. 오이 샌드위치 (cucumber_sandwich) · 30. 아스파라거스 크림수프 (asparagus_soup) · 31. 체리 파이 (cherry_pie) · 32. 살구 잼 (apricot_jam) · 33. 피치 멜바 (peach_melba) · 34. 자두 푸딩 (plum_pudding) · 35. 무화과 푸딩 (fig_pudding)

**`kitchen-goods.webp`** — 5×5, 640 × 640 (23칸)
1. 통밀빵 (wheat_bread) · 2. 마늘빵 (garlic_bread) · 3. 감자튀김 (fried_chips) · 4. 매운 스튜 (pepper_stew) · 5. 비트 수프 (beet_soup) · 6. 콜리플라워 그라탱 (cauliflower_gratin) · 7. 루바브 파이 (rhubarb_pie) · 8. 포도 타르트 (grape_tart) · 9. 크랜베리 스콘 (cranberry_scone) · 10. 멜론 셔벗 (melon_sorbet) · 11. 밀가루 (flour) · 12. 고추 소스 (pepper_sauce) · 13. 해바라기씨 기름 (sunflower_oil) · 14. 비트 피클 (beet_pickle) · 15. 크랜베리 잼 (cranberry_jam) · 16. 루바브 잼 (rhubarb_jam) · 17. 멜론 절임 (melon_preserve) · 18. 에일 (ale) · 19. 와인 (wine) · 20. 가죽 조끼 (guard_vest) · 21. 가죽 장갑 (fine_gloves) · 22. 삼나무 상자의 백딸기 씨앗 (box_seed) · 23. 시식용 백딸기 (box_sample)

**`garden-goods.webp`** — 6×6, 768 × 768 (36칸)
1. 도토리 (acorn) · 2. 숙성 치즈 (aged_cheese) · 3. 호박석 (amber) · 4. 사과 코디얼 (apple_cordial) · 5. 블랙베리 (blackberry) · 6. 고사리 (bracken) · 7. 버터 (butter) · 8. 짜이 (chai) · 9. 산천어 (char) · 10. 가재 (crayfish) · 11. 카레빵 (curry_bun) · 12. 카레 (curry) · 13. 말린 표고 (dried_mushroom) · 14. 퇴비 (fertilizer) · 15. 숲의 주인 (forest_lord) · 16. 펀톰 토끼 인형 (funtom_rabbit) · 17. 금붕어 (goldfish) · 18. 야생 꿀 (honey) · 19. 무쇠 팬 (iron_pan) · 20. 레이스 커튼 (lace_curtain) · 21. 고운 양털 (large_wool) · 22. 겨우살이 (mistletoe) · 23. 낡은 은화 (old_coin) · 24. 연못의 주인 (pond_lord) · 25. 특상품 별 표시 (prime_star) · 26. 연어 (salmon) · 27. 민물새우 (shrimp) · 28. 은 가위 (silver_shears) · 29. 빙어 (smelt) · 30. 훈제 생선 (smoked_fish) · 31. 스프링클러 (sprinkler) · 32. 은어 (sweetfish) · 33. 찻잔 세트 (tea_set) · 34. 송로버섯 (truffle) · 35. 양털 (wool) · 36. 털실 (yarn)

### ② 작물 시트 39장: `crop-<id>.webp`

- 2×2칸, **256 × 256**입니다.
- 칸 순서: 수확물 / 씨앗 봉투 / 자라는 중 / 수확할 때
- 밭에서는 한 칸이 48px로 보입니다. 자라는 모습 두 칸은 32도트 그대로도 괜찮습니다.

순무(crop-turnip.webp) · 당근(crop-carrot.webp) · 감자(crop-potato.webp) · 딸기(crop-strawberry.webp) · 백딸기(white-strawberry.webp) · 허브(crop-herb.webp) · 장미(crop-rose.webp) · 마늘(crop-garlic.webp) · 튤립(crop-tulip.webp) · 콜리플라워(crop-cauliflower.webp) · 루바브(crop-rhubarb.webp) · 밀(crop-wheat.webp) · 고추(crop-hot_pepper.webp) · 해바라기(crop-sunflower.webp) · 홉(crop-hops.webp) · 멜론(crop-melon.webp) · 비트(crop-beet.webp) · 포도(crop-grape.webp) · 크랜베리(crop-cranberry.webp) · 완두콩(crop-pea.webp) · 토마토(crop-tomato.webp) · 블루베리(crop-blueberry.webp) · 옥수수(crop-corn.webp) · 호박(crop-pumpkin.webp) · 가지(crop-eggplant.webp) · 고구마(crop-sweet_potato.webp) · 시금치(crop-spinach.webp) · 대파(crop-leek.webp) · 방울양배추(crop-sprouts.webp) · 파스닙(crop-parsnip.webp) · 케일(crop-kale.webp) · 강낭콩(crop-green_bean.webp) · 아스파라거스(crop-asparagus.webp) · 래디시(crop-radish.webp) · 적양배추(crop-red_cabbage.webp) · 주키니(crop-summer_squash.webp) · 오이(crop-cucumber.webp) · 아티초크(crop-artichoke.webp) · 브로콜리(crop-broccoli.webp)

### ③ 낱장 아이템 42개: `item-<이름>.webp`

- 한 장에 하나, **128 × 128**입니다.

산나물(item-mountain-greens.webp) · 제비꽃(item-violet.webp) · 산딸기(item-raspberry.webp) · 야생 박하(item-wild-mint.webp) · 밤(item-chestnut.webp) · 표고버섯(item-shiitake.webp) · 호랑가시 열매(item-holly-berries.webp) · 솔방울(item-pinecone.webp) · 붕어(item-crucian-carp.webp) · 잉어(item-common-carp.webp) · 비단잉어(item-koi.webp) · 미꾸라지(item-loach.webp) · 송어(item-trout.webp) · 퍼치(item-perch.webp) · 메기(item-catfish.webp) · 뱀장어(item-eel.webp) · 달걀(item-egg.webp) · 큰 달걀(item-large-egg.webp) · 우유(item-milk.webp) · 진한 우유(item-rich-milk.webp) · 말린 허브 다발(item-dried-herbs.webp) · 장미수(item-rosewater.webp) · 순무 피클(item-turnip-pickles.webp) · 장미 꽃잎차(item-rose-tea.webp) · 사과 파이(item-apple-pie.webp) · 배 콩포트(item-pear-compote.webp) · 백딸기 타르트(item-white-strawberry-tart.webp) · 토마토 수프(item-tomato-soup.webp) · 옥수수 차우더(item-corn-chowder.webp) · 호박 수프(item-pumpkin-soup.webp) · 군고구마(item-roasted-sweet-potato.webp) · 블루베리 잼(item-blueberry-jam.webp) · 겨울 스튜(item-winter-stew.webp) · 완두콩 샐러드(item-pea-salad.webp) · 산나물 샌드위치(item-greens-sandwich.webp) · 버섯 꼬치(item-mushroom-skewer.webp) · 군밤(item-roasted-chestnuts.webp) · 생선구이(item-grilled-fish.webp) · 생선 파이(item-fish-pie.webp) · 허브 오믈렛(item-herb-omelette.webp) · 당근 케이크(item-carrot-cake.webp) · 치즈(item-cheese.webp)

### ④ 나머지 작은 시트

**`orchard-goods-2.webp`** — 4×4, 512 × 512 (10칸)
1. 체리 (cherry) · 2. 살구 (apricot) · 3. 복숭아 (peach) · 4. 자두 (plum) · 5. 무화과 (fig) · 6. 체리나무 묘목 (cherry_sapling) · 7. 살구나무 묘목 (apricot_sapling) · 8. 복숭아나무 묘목 (peach_sapling) · 9. 자두나무 묘목 (plum_sapling) · 10. 무화과나무 묘목 (fig_sapling)

**`orchard-items.webp`** — 2×2, 256 × 256
1. 사과 (apple) · 2. 배 (pear) · 3. 사과나무 묘목 (apple_sapling) · 4. 배나무 묘목 (pear_sapling)

**`estate-goods.webp`** — 3×3, 384 × 384
1. 식물 섬유 (fiber) · 2. 목재 (timber) · 3. 돌 (stone) · 4. 철 (iron) · 5. 채소 수프 (soup) · 6. 허브차 (tea) · 7. 정원사의 도시락 (lunch) · 8. 딸기잼 (jam) · 9. 선물 상자 (gift)

**`tools-items.webp`** — 4×3, 512 × 384 (도구 칸에도 쓰이는 시트)
1. 괭이 (hoe) · 2. 물뿌리개 (water) · 3. 씨앗 봉투 (seed) · 4. 손(장갑) (hand) · 5. 빵 (bread) · 6. 순무 (turnip) · 7. 당근 (carrot) · 8. 딸기 (strawberry) · 9. 감자 (potato) · 10. 허브 (herb) · 11. 장미 (rose) · 12. 가방 (bag)

---

## 그림을 받은 뒤 제가 할 일

- `tools/pixelate.py`로 32 × 32 격자에 정확히 맞추고, 색 수와 1도트 외곽선을 정리합니다.
- 1번 생선 요리 시트는 올리시는 즉시 자동으로 적용됩니다.
