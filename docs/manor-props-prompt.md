# 저택 실내 소품 에셋 (도트) 제작 안내

게임은 아래 두 파일이 있으면 자동으로 읽어서 방마다 소품을 놓습니다. 없으면 그 소품들은 그리지 않습니다.

| 파일 | 칸 | 크기(권장) |
|---|---|---|
| `assets/manor-props.webp` | 4 × 4 (16칸) | 1024 × 1024 (칸 256px) |
| `assets/manor-wall-art.webp` | 2 × 2 (4칸) | 512 × 512 (칸 256px) |

공통 규칙
- 배경은 완전히 투명하게 둡니다(알파). 칸 하나에 물건 하나, 칸 가운데에 둡니다.
- 칸 테두리에 닿지 않게 여백을 둡니다(게임이 투명하지 않은 부분만 잘라 씁니다).
- 기존 가구 시트(`manor-fittings.webp`, `manor-kitchen.webp`, `manor-noble.webp`)와 같은 화풍: 위에서 비스듬히 내려다본 정면 시점, 진한 갈색 외곽선, 빅토리아 시대 저택의 따뜻한 갈색·금색 계열.
- 그림자는 넣지 않습니다(게임이 바닥 그림자를 따로 그립니다).

## manor-props.webp — 칸 순서 (왼쪽 위부터 오른쪽으로, 한 줄에 4칸)

| 칸 | 이름 | 내용 | 게임 속 키 |
|---|---|---|---|
| 1 | crate | 채소가 담긴 나무 상자(당근·사과·양배추) | 42px |
| 2 | sack | 끈으로 묶은 밀가루 자루 2개 | 46px |
| 3 | basket | 흰 빨래가 담긴 손잡이 달린 버들 바구니 | 36px |
| 4 | barrel | 쇠테 두른 나무통 | 52px |
| 5 | bucket | 손잡이 달린 함석 양동이 | 30px |
| 6 | books | 바닥에 쌓은 가죽 장정 책 더미 | 28px |
| 7 | stool | 붉은 벨벳 방석의 둥근 발받침 | 28px |
| 8 | hatboxes | 리본 묶은 모자 상자 두세 개 | 42px |
| 9 | towels | 작은 받침대 위에 갠 수건 더미 | 34px |
| 10 | boots | 가죽 장화 한 켤레 | 32px |
| 11 | broom | 벽에 기댄 빗자루와 쓰레받기 | 64px |
| 12 | music | 바닥에 쌓은 악보 더미 | 26px |
| 13 | sideLamp | 갓을 씌운 램프가 놓인 작은 원형 탁자 | 66px |
| 14 | umbrella | 우산과 지팡이가 꽂힌 우산꽂이 | 58px |
| 15 | firewood | 장작이 담긴 쇠 바구니 | 38px |
| 16 | sewing | 실패와 천이 보이는 뚜껑 열린 반짇고리 | 28px |

## manor-wall-art.webp — 칸 순서

| 칸 | 내용 |
|---|---|
| 1 | 금테 액자에 든 풍경화(가로형) |
| 2 | 금테 액자에 든 초상화(세로형) |
| 3 | 초 두 개가 켜진 놋쇠 벽 촛대 |
| 4 | 작은 타원형 벽거울 |

## 이미지 생성용 프롬프트 (예시)

```
pixel art sprite sheet, 4x4 grid of 16 separate items on a fully transparent background,
each item centered in its own cell with padding, Victorian English manor interior props,
3/4 top-down front view, dark brown outlines, warm brown and gold palette, no shadows, no text, no grid lines.
Items in order (left to right, top to bottom):
1 wooden crate of carrots apples and cabbage, 2 two tied flour sacks, 3 wicker laundry basket with white linen,
4 iron-banded wooden barrel, 5 tin bucket with handle, 6 stack of leather-bound books on the floor,
7 round footstool with red velvet cushion, 8 stack of hatboxes with ribbons, 9 folded towels on a small stand,
10 pair of leather boots, 11 broom and dustpan leaning, 12 pile of sheet music,
13 small round side table with a shaded oil lamp, 14 umbrella stand with umbrellas and a cane,
15 iron basket of firewood logs, 16 open sewing box with spools and fabric
```

```
pixel art sprite sheet, 2x2 grid of 4 separate wall decorations on a fully transparent background,
Victorian English manor, front view, dark brown outlines, warm gold frames, no shadows, no text, no grid lines.
1 landscape painting in an ornate gold frame, 2 portrait painting in an ornate gold frame,
3 brass wall sconce with two lit candles, 4 small oval wall mirror in a gold frame
```
