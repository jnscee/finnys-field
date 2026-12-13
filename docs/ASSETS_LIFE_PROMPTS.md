# 생활 동작 애니메이션 생성 프롬프트 (4단계 · 6단계)

모두 52장입니다.
아미가 직접 만들 생활 동작 그림의 영어 프롬프트입니다. 규격은 `docs/ASSETS_NEW.md`의 「11. 생활 동작」과 같습니다.

- **참고 이미지를 꼭 함께 넣어 주세요:** 그 인물의 걷기 그림 `assets/walk-<인물 id>.webp`. 화풍·등신·픽셀 밀도를 맞추는 기준입니다.
- 파일 이름: `assets/life-<인물 id>-<동작>.webp` (예: `life-sebastian-tea.webp`). 넣으면 다음 실행부터 자동으로 쓰입니다.
- 2프레임 동작은 1·2열만 그리고 3·4열에 1·2열을 그대로 복사해 주세요.
- 방향이 의미 없는 동작(잠자기)은 1행을 그려 나머지 행에 복사해 주세요. 창밖 보기는 2행(뒷모습)이 가장 중요합니다.
- 우선순위: 사용인 6명의 sit·tea·clean·cook·carry가 가장 자주 나옵니다.

## 세바스찬 (`sebastian`)

### 세바스찬 · 의자에 앉기 → `assets/life-sebastian-sit.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: sitting upright on an invisible chair seat about 70 px high (do not draw the chair), hands resting on the knees, 2-frame gentle breathing loop,
character: Sebastian Michaelis from Black Butler: a tall, slender butler with black hair and red eyes, black tailcoat, black waistcoat, white shirt, black tie, white gloves, calm faint smile
```

### 세바스찬 · 차 마시기 → `assets/life-sebastian-tea.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: holding a saucer in one hand and a teacup in the other: frame 1 cup on saucer, frame 2 lifting the cup, frame 3 sipping, frame 4 lowering the cup,
character: Sebastian Michaelis from Black Butler: a tall, slender butler with black hair and red eyes, black tailcoat, black waistcoat, white shirt, black tie, white gloves, calm faint smile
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

### 세바스찬 · 책 읽기 → `assets/life-sebastian-read.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and reading an open book held in both hands, frame 2 turns a page,
character: Sebastian Michaelis from Black Butler: a tall, slender butler with black hair and red eyes, black tailcoat, black waistcoat, white shirt, black tie, white gloves, calm faint smile
```

### 세바스찬 · 청소하기 → `assets/life-sebastian-clean.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: cleaning: sweeping with a broom (or wiping with a cloth, or brushing a boot) in a 4-frame back-and-forth loop, prop: a white polishing cloth and a silver tray,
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

### 세바스찬 · 물건 나르기 → `assets/life-sebastian-carry.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: walking while carrying a wooden crate or laundry basket in both arms, 4-frame walk cycle,
character: Sebastian Michaelis from Black Butler: a tall, slender butler with black hair and red eyes, black tailcoat, black waistcoat, white shirt, black tie, white gloves, calm faint smile
```

## 시엘 (`ciel`)

### 시엘 · 의자에 앉기 → `assets/life-ciel-sit.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: sitting upright on an invisible chair seat about 70 px high (do not draw the chair), hands resting on the knees, 2-frame gentle breathing loop,
character: Ciel Phantomhive from Black Butler: a small 13-year-old noble boy with dark blue-gray hair, black eyepatch over his right eye, blue eye, dark blue Victorian frock coat with short trousers, knee socks and boots, aloof expression
```

### 시엘 · 차 마시기 → `assets/life-ciel-tea.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: holding a saucer in one hand and a teacup in the other: frame 1 cup on saucer, frame 2 lifting the cup, frame 3 sipping, frame 4 lowering the cup,
character: Ciel Phantomhive from Black Butler: a small 13-year-old noble boy with dark blue-gray hair, black eyepatch over his right eye, blue eye, dark blue Victorian frock coat with short trousers, knee socks and boots, aloof expression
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

### 시엘 · 책 읽기 → `assets/life-ciel-read.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and reading an open book held in both hands, frame 2 turns a page, prop: a leather ledger,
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

## 바르도 (`bard`)

### 바르도 · 의자에 앉기 → `assets/life-bard-sit.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: sitting upright on an invisible chair seat about 70 px high (do not draw the chair), hands resting on the knees, 2-frame gentle breathing loop,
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

### 바르도 · 요리하기 → `assets/life-bard-cook.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: cooking at a stove that is not drawn: stirring a pot or shaking a frying pan held in front, 4-frame loop, prop: a frying pan with a small flame,
character: Baldroy (Bard) from Black Butler: a sturdy cook with short spiky blond hair and light stubble, white shirt with rolled-up sleeves, dark trousers, long white cook apron, goggles pushed up on his head
```

### 바르도 · 물건 나르기 → `assets/life-bard-carry.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: walking while carrying a wooden crate or laundry basket in both arms, 4-frame walk cycle,
character: Baldroy (Bard) from Black Butler: a sturdy cook with short spiky blond hair and light stubble, white shirt with rolled-up sleeves, dark trousers, long white cook apron, goggles pushed up on his head
```

### 바르도 · 청소하기 → `assets/life-bard-clean.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: cleaning: sweeping with a broom (or wiping with a cloth, or brushing a boot) in a 4-frame back-and-forth loop, prop: a scrubbing brush,
character: Baldroy (Bard) from Black Butler: a sturdy cook with short spiky blond hair and light stubble, white shirt with rolled-up sleeves, dark trousers, long white cook apron, goggles pushed up on his head
```

## 메이린 (`meyrin`)

### 메이린 · 의자에 앉기 → `assets/life-meyrin-sit.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: sitting upright on an invisible chair seat about 70 px high (do not draw the chair), hands resting on the knees, 2-frame gentle breathing loop,
character: Mey-Rin from Black Butler: a maid with red hair in two low pigtails, large round glasses, white frilled headpiece, dark navy maid dress with a long white apron, clumsy cheerful look
```

### 메이린 · 차 마시기 → `assets/life-meyrin-tea.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: holding a saucer in one hand and a teacup in the other: frame 1 cup on saucer, frame 2 lifting the cup, frame 3 sipping, frame 4 lowering the cup,
character: Mey-Rin from Black Butler: a maid with red hair in two low pigtails, large round glasses, white frilled headpiece, dark navy maid dress with a long white apron, clumsy cheerful look
```

### 메이린 · 음식 먹기 → `assets/life-meyrin-eat.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: seated and eating with a fork (the table is not drawn): frame 1 fork down, frame 2 lifting, frame 3 bite, frame 4 chewing,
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

### 메이린 · 청소하기 → `assets/life-meyrin-clean.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: cleaning: sweeping with a broom (or wiping with a cloth, or brushing a boot) in a 4-frame back-and-forth loop, prop: a broom,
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

### 메이린 · 요리하기 → `assets/life-meyrin-cook.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: cooking at a stove that is not drawn: stirring a pot or shaking a frying pan held in front, 4-frame loop,
character: Mey-Rin from Black Butler: a maid with red hair in two low pigtails, large round glasses, white frilled headpiece, dark navy maid dress with a long white apron, clumsy cheerful look
```

### 메이린 · 물건 나르기 → `assets/life-meyrin-carry.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: walking while carrying a wooden crate or laundry basket in both arms, 4-frame walk cycle, prop: a tall stack of folded towels,
character: Mey-Rin from Black Butler: a maid with red hair in two low pigtails, large round glasses, white frilled headpiece, dark navy maid dress with a long white apron, clumsy cheerful look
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

## 타나카 (`tanaka`)

### 타나카 · 의자에 앉기 → `assets/life-tanaka-sit.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: sitting upright on an invisible chair seat about 70 px high (do not draw the chair), hands resting on the knees, 2-frame gentle breathing loop,
character: Tanaka from Black Butler: a small elderly Japanese house steward with neatly combed gray hair and a gray mustache, black butler suit, gentle closed-eye smile
```

### 타나카 · 차 마시기 → `assets/life-tanaka-tea.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: holding a saucer in one hand and a teacup in the other: frame 1 cup on saucer, frame 2 lifting the cup, frame 3 sipping, frame 4 lowering the cup,
character: Tanaka from Black Butler: a small elderly Japanese house steward with neatly combed gray hair and a gray mustache, black butler suit, gentle closed-eye smile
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

### 타나카 · 책 읽기 → `assets/life-tanaka-read.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: standing and reading an open book held in both hands, frame 2 turns a page,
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

### 타나카 · 잠자기 → `assets/life-tanaka-sleep.webp` (2프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order (only 2 frames: draw columns 1-2 and copy them into columns 3-4),
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: dozing while sitting, head drooping forward, 2-frame slow breathing loop, prop: a teacup that is about to tip,
character: Tanaka from Black Butler: a small elderly Japanese house steward with neatly combed gray hair and a gray mustache, black butler suit, gentle closed-eye smile
```

## 스네이크 (`snake`)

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

### 스네이크 · 청소하기 → `assets/life-snake-clean.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: cleaning: sweeping with a broom (or wiping with a cloth, or brushing a boot) in a 4-frame back-and-forth loop, prop: a shoe brush and a black boot,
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

### 스네이크 · 물건 나르기 → `assets/life-snake-carry.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: walking while carrying a wooden crate or laundry basket in both arms, 4-frame walk cycle, prop: a silver tray with letters,
character: Snake from Black Butler: a pale young footman with short silver-white hair, golden eyes, snake-scale patterns on his cheeks and neck, black footman livery, a small snake draped over his shoulder, shy expressionless face
```

### 스네이크 · 동물 쓰다듬기 → `assets/life-snake-pet.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: bending forward with one hand stretched low as if petting a small animal (the animal is not drawn), 4-frame loop,
character: Snake from Black Butler: a pale young footman with short silver-white hair, golden eyes, snake-scale patterns on his cheeks and neck, black footman livery, a small snake draped over his shoulder, shy expressionless face
```

## 엘리자베스 (`lizzy`)

### 엘리자베스 · 차 마시기 → `assets/life-lizzy-tea.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: holding a saucer in one hand and a teacup in the other: frame 1 cup on saucer, frame 2 lifting the cup, frame 3 sipping, frame 4 lowering the cup,
character: Elizabeth Midford (Lizzy) from Black Butler: a cheerful girl with blonde drill-curl twin tails, green eyes, pink dress with many ribbons and frills, pink bonnet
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

## 소마 (`soma`)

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

### 소마 · 음식 먹기 → `assets/life-soma-eat.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: seated and eating with a fork (the table is not drawn): frame 1 fork down, frame 2 lifting, frame 3 bite, frame 4 chewing,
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

## 아그니 (`agni`)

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

### 아그니 · 요리하기 → `assets/life-agni-cook.webp` (4프레임)

```
pixel art character sprite sheet for a cozy top-down farming game, same art style, same head-to-body proportion and same pixel density as the attached walking sprite sheet of this character,
soft pixel-art illustration, thin dark brown outline, warm calm colors, viewed from slightly above,
1024x1024 PNG with fully transparent background, a 4 columns x 4 rows grid of 256x256 cells, no grid lines,
row 1 = facing the viewer, row 2 = back view, row 3 = facing left, row 4 = facing right,
columns 1-4 = animation frames in order,
feet bottom-center at x=128, y=241 inside every cell (for seated poses, the feet touching the floor go there), standing height about 224 px,
no shadow on the ground, no furniture, no text, no UI, do not crop the character,
action: cooking at a stove that is not drawn: stirring a pot or shaking a frying pan held in front, 4-frame loop, prop: a large curry pot and ladle,
character: Agni from Black Butler: a gentle Indian butler with brown skin, short white hair under a white turban, green Indian-style tunic, bandaged right hand
```

## 니나 (`nina`)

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

## 그레이 (`grey`)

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

## 핍스 (`phipps`)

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

## 라우 (`lau`)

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

## 에드워드 (`edward`)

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

## 프랜시스 (`frances`)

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
