# 남은 에셋 프롬프트

지금 저장소 `assets/`에 없는 그림만 모았습니다. 모두 34장입니다. 파일 이름 그대로 `assets/`에 넣으면 게임이 알아서 씁니다.

| 순서 | 파일 | 장수 | 우선순위 |
|---|---|---|---|
| 1 | `combat-goods.webp` (흑철·새 무기 2종) | 1 | 보통 |
| 2 | `maze-bosses.webp` (미궁 보스 4명) | 1 | 보통 |
| 3 | `life-<인물>-<동작>.webp` (생활 동작) | 24 | 보통 |
| 4 | `<동물>-baby.webp` (아기 동물) | 8 | 낮음(선택) |

> **추가: 숲의 인물 3명 초상화 + 손님(리지·소마·그레이)과 사용인 스네이크 표정 16장** — [ASSETS_PORTRAITS_EXTRA.md](ASSETS_PORTRAITS_EXTRA.md)
>
> **추가: 대화 표정 스탠딩 24장** — 프롬프트는 [ASSETS_EMOTES.md](ASSETS_EMOTES.md)에 따로 있습니다.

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

## 1·2. 전투 아이콘과 미궁 보스

### 1. 전투 아이템·새 무기 아이콘 (전투 확장)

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

### 2. 검은 숲 미궁 보스 4명 (전투 확장)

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

## 3. 생활 동작 (남은 24장)

- 참고 이미지로 그 인물의 걷기 그림 `assets/walk-<인물 id>.webp`를 꼭 함께 넣어 주세요.
- 2프레임 동작(앉기·책 읽기·창밖 보기)은 1·2열을 3·4열에 복사합니다. 창밖 보기는 2행(뒷모습)이 가장 중요합니다.

### 아그니 · 차 마시기 → `assets/life-agni-tea.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: holding a saucer in one hand and a teacup in the other: frame 1 cup on saucer, frame 2 lifting the cup, frame 3 sipping, frame 4 lowering the cup,
character: Agni from Black Butler: a gentle Indian butler with brown skin, short white hair under a white turban, green Indian-style tunic, bandaged right hand
```

### 바르도 · 음식 먹기 → `assets/life-bard-eat.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: seated and eating with a fork (the table is not drawn): frame 1 fork down, frame 2 lifting, frame 3 bite, frame 4 chewing,
character: Baldroy (Bard) from Black Butler: a sturdy cook with short spiky blond hair and light stubble, white shirt with rolled-up sleeves, dark trousers, long white cook apron, goggles pushed up on his head
```

### 바르도 · 차 마시기 → `assets/life-bard-tea.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: holding a saucer in one hand and a teacup in the other: frame 1 cup on saucer, frame 2 lifting the cup, frame 3 sipping, frame 4 lowering the cup,
character: Baldroy (Bard) from Black Butler: a sturdy cook with short spiky blond hair and light stubble, white shirt with rolled-up sleeves, dark trousers, long white cook apron, goggles pushed up on his head
```

### 시엘 · 음식 먹기 → `assets/life-ciel-eat.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: seated and eating with a fork (the table is not drawn): frame 1 fork down, frame 2 lifting, frame 3 bite, frame 4 chewing,
character: Ciel Phantomhive from Black Butler: a small 13-year-old noble boy with dark blue-gray hair, black eyepatch over his right eye, blue eye, dark blue Victorian frock coat with short trousers, knee socks and boots, aloof expression
```

### 시엘 · 창밖 바라보기 → `assets/life-ciel-window.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and gazing out of a window (window not drawn), hands clasped behind the back, slow 2-frame idle,
character: Ciel Phantomhive from Black Butler: a small 13-year-old noble boy with dark blue-gray hair, black eyepatch over his right eye, blue eye, dark blue Victorian frock coat with short trousers, knee socks and boots, aloof expression
```

### 에드워드 · 의자에 앉기 → `assets/life-edward-sit.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: sitting upright on an invisible chair seat about 70 px high (do not draw the chair), hands resting on the knees, 2-frame gentle breathing loop,
character: Edward Midford from Black Butler: a proud young man with short blond hair and green eyes, Victorian boarding-school uniform with a jacket and tie
```

### 프랜시스 · 창밖 바라보기 → `assets/life-frances-window.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and gazing out of a window (window not drawn), hands clasped behind the back, slow 2-frame idle,
character: Frances Midford from Black Butler: a strict marchioness with blonde hair pinned up neatly, sharp eyes, dark green riding-style dress, very straight posture
```

### 그레이 · 음식 먹기 → `assets/life-grey-eat.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: seated and eating with a fork (the table is not drawn): frame 1 fork down, frame 2 lifting, frame 3 bite, frame 4 chewing,
character: Charles Grey from Black Butler: a short, mischievous royal butler with silver-white bob hair, white uniform with a short cape, a sword at his hip
```

### 라우 · 차 마시기 → `assets/life-lau-tea.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: holding a saucer in one hand and a teacup in the other: frame 1 cup on saucer, frame 2 lifting the cup, frame 3 sipping, frame 4 lowering the cup,
character: Lau from Black Butler: a languid Chinese trader with black hair and always-closed eyes, dark green long Chinese robe with wide sleeves, sly smile
```

### 엘리자베스 · 물건 나르기 → `assets/life-lizzy-carry.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: walking while carrying a wooden crate or laundry basket in both arms, 4-frame walk cycle, prop: a pink cake box tied with a ribbon,
character: Elizabeth Midford (Lizzy) from Black Butler: a cheerful girl with blonde drill-curl twin tails, green eyes, pink dress with many ribbons and frills, pink bonnet
```

### 메이린 · 동물 쓰다듬기 → `assets/life-meyrin-pet.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: bending forward with one hand stretched low as if petting a small animal (the animal is not drawn), 4-frame loop,
character: Mey-Rin from Black Butler: a maid with red hair in two low pigtails, large round glasses, white frilled headpiece, dark navy maid dress with a long white apron, clumsy cheerful look
```

### 메이린 · 책 읽기 → `assets/life-meyrin-read.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and reading an open book held in both hands, frame 2 turns a page,
character: Mey-Rin from Black Butler: a maid with red hair in two low pigtails, large round glasses, white frilled headpiece, dark navy maid dress with a long white apron, clumsy cheerful look
```

### 메이린 · 창밖 바라보기 → `assets/life-meyrin-window.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and gazing out of a window (window not drawn), hands clasped behind the back, slow 2-frame idle,
character: Mey-Rin from Black Butler: a maid with red hair in two low pigtails, large round glasses, white frilled headpiece, dark navy maid dress with a long white apron, clumsy cheerful look
```

### 니나 · 물건 나르기 → `assets/life-nina-carry.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: walking while carrying a wooden crate or laundry basket in both arms, 4-frame walk cycle, prop: a bolt of fabric and a measuring tape,
character: Nina Hopkins from Black Butler: an energetic Victorian dressmaker with a short light-brown bob, avant-garde short dress, a measuring tape around her neck
```

### 니나 · 청소하기 → `assets/life-nina-clean.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: cleaning: sweeping with a broom (or wiping with a cloth, or brushing a boot) in a 4-frame back-and-forth loop, prop: a needle and a piece of fabric (sewing instead of cleaning),
character: Nina Hopkins from Black Butler: an energetic Victorian dressmaker with a short light-brown bob, avant-garde short dress, a measuring tape around her neck
```

### 핍스 · 의자에 앉기 → `assets/life-phipps-sit.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: sitting upright on an invisible chair seat about 70 px high (do not draw the chair), hands resting on the knees, 2-frame gentle breathing loop,
character: Charles Phipps from Black Butler: a tall, stoic royal butler with short silver-white hair, white uniform, white gloves, a sword at his hip
```

### 세바스찬 · 음식 먹기 → `assets/life-sebastian-eat.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: seated and eating with a fork (the table is not drawn): frame 1 fork down, frame 2 lifting, frame 3 bite, frame 4 chewing,
character: Sebastian Michaelis from Black Butler: a tall, slender butler with black hair and red eyes, black tailcoat, black waistcoat, white shirt, black tie, white gloves, calm faint smile
```

### 세바스찬 · 창밖 바라보기 → `assets/life-sebastian-window.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and gazing out of a window (window not drawn), hands clasped behind the back, slow 2-frame idle,
character: Sebastian Michaelis from Black Butler: a tall, slender butler with black hair and red eyes, black tailcoat, black waistcoat, white shirt, black tie, white gloves, calm faint smile
```

### 스네이크 · 책 읽기 → `assets/life-snake-read.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and reading an open book held in both hands, frame 2 turns a page,
character: Snake from Black Butler: a pale young footman with short silver-white hair, golden eyes, snake-scale patterns on his cheeks and neck, black footman livery, a small snake draped over his shoulder, shy expressionless face
```

### 스네이크 · 창밖 바라보기 → `assets/life-snake-window.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and gazing out of a window (window not drawn), hands clasped behind the back, slow 2-frame idle,
character: Snake from Black Butler: a pale young footman with short silver-white hair, golden eyes, snake-scale patterns on his cheeks and neck, black footman livery, a small snake draped over his shoulder, shy expressionless face
```

### 소마 · 의자에 앉기 → `assets/life-soma-sit.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: sitting upright on an invisible chair seat about 70 px high (do not draw the chair), hands resting on the knees, 2-frame gentle breathing loop,
character: Prince Soma from Black Butler: a confident Indian prince with brown skin, long purple hair, golden eyes, white and gold Indian royal clothing with jewelry
```

### 소마 · 창밖 바라보기 → `assets/life-soma-window.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and gazing out of a window (window not drawn), hands clasped behind the back, slow 2-frame idle,
character: Prince Soma from Black Butler: a confident Indian prince with brown skin, long purple hair, golden eyes, white and gold Indian royal clothing with jewelry
```

### 타나카 · 음식 먹기 → `assets/life-tanaka-eat.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: seated and eating with a fork (the table is not drawn): frame 1 fork down, frame 2 lifting, frame 3 bite, frame 4 chewing,
character: Tanaka from Black Butler: a small elderly Japanese house steward with neatly combed gray hair and a gray mustache, black butler suit, gentle closed-eye smile
```

### 타나카 · 창밖 바라보기 → `assets/life-tanaka-window.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and gazing out of a window (window not drawn), hands clasped behind the back, slow 2-frame idle,
character: Tanaka from Black Butler: a small elderly Japanese house steward with neatly combed gray hair and a gray mustache, black butler suit, gentle closed-eye smile
```

## 4. 아기 동물 8종 (선택)

###  아기 동물 8종 (3단계, 선택)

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

### 병아리 → `assets/hen-baby.webp`

참고 이미지: `assets/hen.webp`(어른 그림)

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: a fluffy yellow chick
```

### 새끼 오리 → `assets/duck-baby.webp`

참고 이미지: `assets/duck.webp`(어른 그림)

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: a fluffy pale-yellow duckling with an orange bill
```

### 송아지 → `assets/cow-baby.webp`

참고 이미지: `assets/cow.webp`(어른 그림)

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: a small cream-and-brown calf with big eyes
```

### 새끼 양 → `assets/sheep-baby.webp`

참고 이미지: `assets/sheep.webp`(어른 그림)

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: a tiny fluffy white lamb
```

### 새끼 염소 → `assets/goat-baby.webp`

참고 이미지: `assets/goat.webp`(어른 그림)

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: a small beige kid goat with tiny horn buds
```

### 새끼 돼지 → `assets/pig-baby.webp`

참고 이미지: `assets/pig.webp`(어른 그림)

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: a small pink piglet with a curly tail
```

### 새끼 토끼 → `assets/rabbit-baby.webp`

참고 이미지: `assets/rabbit.webp`(어른 그림)

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: a tiny cream angora bunny
```

### 망아지 → `assets/horse-baby.webp`

참고 이미지: `assets/horse.webp`(어른 그림)

```
pixel art baby farm animal sprite sheet for a top-down cozy farming game, same style as the attached adult animal sprite sheet,
soft pixel-art illustration for a cozy Victorian farming game, thin dark brown outline (#3a2418),
warm calm muted colors, gentle top-left light, viewed from the front and slightly above,
same pixel density as the attached reference (do not use oversized chunky pixels),
fully transparent background, no shadow on the ground, no text, no letters, no UI, no frame lines,
keep the original aspect ratio, every object centered in its own cell,
1024x768 sheet, 4 columns x 3 rows of 256x256 frames in the same order as the adult sheet (walk front 2, walk back 2 / walk left 2, walk right 2 / rest front, back, left, right),
the baby fills about 60% of the cell height, big head and short legs, feet at x=128, y=241.
Animal: a gangly chestnut foal with long legs
```
