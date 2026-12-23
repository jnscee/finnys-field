// 컨텐츠 확장 1.7: 계절 작물·축제·생일, 주방 조리법·가공품, 도감, 친밀도 일화,
// 연못 낚시·숲 채집물, 목장. 모든 진행은 s.content 아래에 저장해 이전 저장과 호환된다.
(function () {
  'use strict';
  const F = window.FarmModel, I = F.ITEMS, C = F.CROPS, R = F.RECIPES;
  const SEASONS = ['봄', '여름', '가을', '겨울'];
  const num = v => Number.isFinite(+v) ? Math.max(0, Math.floor(+v)) : 0;
  const rec = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const ok = (text, extra = {}) => ({ ok: true, text, ...extra });
  const fail = text => ({ ok: false, text });
  const josa = (word, a, b) => { const c = (word || '').charCodeAt(word.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 ? a : b; };

  /* ---------------- 계절 작물 ---------------- */
  const NEW_CROPS = [
    // 스타듀밸리의 값(씨앗값·판매가·재배 일수)을 기준으로 넣은 작물
    ['garlic', '마늘', 0, 4, 0, 40, 60, '#efe6d2', '#6a9a4a', 'ground', '🧄', '나흘이면 캐는 봄 마늘. 요리의 밑재료로 씁니다.'],
    ['tulip', '튤립', 0, 6, 0, 20, 40, '#e86a8a', '#5d9148', 'tall', '🌷', '봄 화단을 채우는 꽃. 값은 낮지만 선물로 좋습니다.'],
    ['cauliflower', '콜리플라워', 0, 12, 0, 80, 175, '#f1ecd9', '#5f8f45', 'ground', '🥦', '열이틀을 기다려야 하는 봄의 큰 수확입니다.'],
    ['rhubarb', '루바브', 0, 13, 0, 100, 220, '#c9475a', '#5a8a42', 'tall', '🌱', '줄기를 먹는 봄 작물. 잼으로 졸이면 값이 오릅니다.'],
    ['wheat', '밀', 1, 4, 0, 10, 25, '#e2c46a', '#b9a04e', 'tall', '🌾', '싸고 빨리 자라는 여름 곡식. 밀가루와 에일의 재료입니다.'],
    ['hot_pepper', '고추', 1, 5, 3, 40, 40, '#d8402f', '#5c8c40', 'bush', '🌶️', '사흘마다 다시 열리는 여름 고추.'],
    ['sunflower', '해바라기', 1, 8, 0, 200, 80, '#f2c230', '#5f8f3e', 'tall', '🌻', '씨앗값이 비싼 여름 꽃. 기름을 짜면 값을 합니다.'],
    ['hops', '홉', 1, 11, 1, 60, 25, '#a8c66a', '#5a8a40', 'vine', '🍃', '한번 자라면 매일 따는 여름 덩굴. 에일의 재료입니다.'],
    ['melon', '멜론', 1, 12, 0, 80, 250, '#b7d98a', '#5c8c44', 'ground', '🍈', '열이틀 걸리는 여름의 큰 열매.'],
    ['beet', '비트', 2, 6, 0, 20, 100, '#8e2f4e', '#5d8a45', 'ground', '🔴', '씨앗이 싸고 값이 좋은 가을 뿌리채소.'],
    ['grape', '포도', 2, 10, 3, 60, 80, '#6f4a9a', '#5a8a42', 'vine', '🍇', '사흘마다 다시 열리는 가을 덩굴. 포도주의 재료입니다.'],
    ['cranberry', '크랜베리', 2, 7, 5, 240, 130, '#b5263a', '#557f42', 'bush', '🍒', '씨앗은 비싸지만 닷새마다 다시 열리는 가을 열매.'],
    ['pea', '완두콩', 0, 5, 3, 30, 48, '#8fc45a', '#5d8f45', 'vine', '🫛', '덩굴을 타고 오르는 봄 콩. 수확한 뒤 사흘마다 다시 열립니다.'],
    ['tomato', '토마토', 1, 6, 3, 45, 60, '#d9483b', '#5f8f40', 'vine', '🍅', '여름 햇볕을 받아 붉게 익는 토마토. 사흘마다 다시 열립니다.'],
    ['blueberry', '블루베리', 1, 7, 2, 70, 52, '#4d5fa8', '#4f7f45', 'bush', '🫐', '한 포기에서 오래 따는 여름 열매. 이틀마다 다시 열립니다.'],
    ['corn', '옥수수', 1, 8, 4, 60, 70, '#e8c447', '#6b9a3e', 'tall', '🌽', '키가 훌쩍 자라는 여름 작물. 나흘마다 다시 수확합니다.'],
    ['pumpkin', '호박', 2, 9, 0, 80, 260, '#e07f2c', '#5f8a3e', 'ground', '🎃', '가을 감사제 식탁의 주인공. 오래 걸리지만 값이 높습니다.'],
    ['eggplant', '가지', 2, 5, 4, 40, 58, '#6b3f79', '#557f42', 'vine', '🍆', '윤기 나는 가을 가지. 나흘마다 다시 열립니다.'],
    ['sweet_potato', '고구마', 2, 5, 0, 35, 96, '#b5546a', '#5b8a44', 'ground', '🍠', '흙 속에서 달게 여무는 가을 고구마입니다.'],
    ['spinach', '시금치', 3, 3, 0, 18, 46, '#3f7f3c', '#3f7f3c', 'leafy', '🥬', '추위에 강한 겨울 잎채소. 사흘이면 자랍니다.'],
    ['leek', '대파', 3, 5, 0, 30, 84, '#e6ecd2', '#5f9448', 'tall', '🧅', '눈 밑에서 단맛이 드는 겨울 대파입니다.'],
    ['sprouts', '방울양배추', 3, 7, 3, 50, 44, '#7fa74b', '#4f7f3d', 'tall', '🥦', '줄기에 줄줄이 달리는 겨울 양배추. 사흘마다 다시 땁니다.'],
    // 1.8: 봄·여름·가을 작물 10종(스타듀밸리 값 기준, 오이·아스파라거스는 빅토리아 시대 정원 작물로 따로 정함)
    ['parsnip', '파스닙', 0, 4, 0, 20, 35, '#efe2b8', '#6b9a48', 'ground', '🥕', '빨리 자라는 봄 뿌리채소. 구우면 단맛이 납니다.'],
    ['kale', '케일', 0, 6, 0, 70, 110, '#4f7f4a', '#4f7f4a', 'leafy', '🥬', '잎이 두툼한 봄 케일. 수프에 넣으면 든든합니다.'],
    ['green_bean', '강낭콩', 0, 10, 3, 60, 40, '#7fb050', '#5b8f45', 'vine', '🫘', '지지대를 타고 오르는 봄 콩. 사흘마다 다시 열립니다.'],
    ['asparagus', '아스파라거스', 0, 9, 0, 80, 160, '#8fb35a', '#6b9a48', 'tall', '🌱', '빅토리아 시대 정원의 귀한 봄 채소. 도련님 식탁에 자주 오릅니다.'],
    ['radish', '래디시', 1, 6, 0, 40, 90, '#d8475a', '#6b9a48', 'ground', '🔴', '아삭하고 매콤한 여름 무입니다.'],
    ['red_cabbage', '적양배추', 1, 9, 0, 100, 260, '#7a3a6a', '#5a6a8a', 'leafy', '🥬', '보랏빛이 도는 여름 양배추. 오래 걸리지만 값이 좋습니다.'],
    ['summer_squash', '주키니', 1, 6, 3, 40, 45, '#5f9a45', '#4f8a3e', 'bush', '🥒', '여름 내내 열리는 애호박. 사흘마다 다시 땁니다.'],
    ['cucumber', '오이', 1, 5, 3, 30, 50, '#5f9a4a', '#4f8a3e', 'vine', '🥒', '오후 차 시간 샌드위치의 주인공. 사흘마다 다시 열립니다.'],
    ['artichoke', '아티초크', 2, 8, 0, 30, 160, '#7f9a6a', '#5f7f55', 'tall', '🌿', '가시 돋친 꽃봉오리를 먹는 가을 채소입니다.'],
    ['broccoli', '브로콜리', 2, 8, 4, 40, 70, '#3f7f3c', '#3f7f3c', 'leafy', '🥦', '가을에 나흘마다 다시 수확하는 브로콜리입니다.']
  ];
  for (const [id, name, season, days, regrow, price, sell, color, leaf, look, icon, description] of NEW_CROPS) {
    C[id] = { id, name, days, ...(regrow ? { regrow } : {}), price, sell, color, leaf, icon, seasons: [season], look, description };
    I[id] = { id, name, icon, color, type: 'crop', sell, description };
    I[id + '_seed'] = { id: id + '_seed', name: name + ' 씨앗', icon: '✦', color, type: 'seed', crop: id, price, sell: Math.floor(price / 3),
      description: `${SEASONS[season]}에 바깥 밭에서 물을 주고 ${days}일 재배합니다.${regrow ? ` 수확 후 ${regrow}일마다 다시 자랍니다.` : ''} 복구한 온실 밭에서는 계절과 상관없이 자랍니다.` };
  }

  /* ---------------- 상급 작물: 곤륜 선도 ----------------
     스타듀밸리의 고대 과일 자리. 봄~가을 바깥 밭(온실은 사철)에서 24일 자라고, 그 뒤 7일마다 다시 열린다.
     씨앗은 라우의 곤륜 상회가 들여온다: 2년 차부터, 또는 라우와 친밀도 30 이상이면 물품 창고에서 산다. */
  C.kunlun_peach = { id: 'kunlun_peach', name: '곤륜 선도', days: 24, regrow: 7, price: 1000, sell: 550, color: '#f6c3bb', leaf: '#5a8a48', icon: '🍑', seasons: [0, 1, 2], look: 'bush',
    description: '라우 씨가 동쪽에서 들여온 신선의 복숭아. 한 번 심으면 7일마다 다시 열립니다.' };
  I.kunlun_peach = { id: 'kunlun_peach', name: '곤륜 선도', icon: '🍑', color: '#f6c3bb', type: 'crop', sell: 550, description: '신선이 먹는다는 동방의 복숭아. 양조통에 담그면 값이 세 배가 됩니다.' };
  I.kunlun_peach_seed = { id: 'kunlun_peach_seed', name: '곤륜 선도 씨앗', icon: '✦', color: '#f6c3bb', type: 'seed', crop: 'kunlun_peach', price: 1000, sell: 333,
    unlock: s => F.getSeason(s).year >= 2 || num(s.content?.guests?.lau?.rel) >= 30,
    description: '라우 씨의 곤륜 상회가 들여온 씨앗. 봄~가을에 바깥 밭에서 24일 재배하고, 그 뒤 7일마다 다시 열립니다. 복구한 온실 밭에서는 계절과 상관없이 자랍니다. (2년 차부터 또는 라우와 친밀도 30 이상)' };

  /* ---------------- 장미 품종: 흑장미 · 파란 장미 ----------------
     장미 품종 개량(variety.js)으로 연다: 장미 품종 Lv.5에 흑장미, Lv.10(최고 품종)에 파란 장미 씨앗을 물품 창고에서 산다. 장미처럼 사철 자란다. */
  const roseLv = s => num(window.GardenVariety?.bk?.(s, 'rose')?.max);
  for (const [id, name, days, price, sell, color, need, description] of [
    ['black_rose', '흑장미', 12, 400, 700, '#3a1e2c', 5, '검붉다 못해 검게 보이는 장미. 도련님 서재의 꽃병에 꽂으면 방이 조용해집니다.'],
    ['blue_rose', '파란 장미', 14, 600, 1200, '#5b86d6', 10, '자연에서는 피지 않는다는 파란 장미. 장미를 끝까지 개량해야 겨우 얻습니다.']
  ]) {
    C[id] = { id, name, days, price, sell, color, leaf: '#5e8955', icon: '🌹', look: 'tall', description };
    I[id] = { id, name, icon: '🌹', color, type: 'crop', sell, description };
    I[id + '_seed'] = { id: id + '_seed', name: name + ' 씨앗', icon: '✦', color, type: 'seed', crop: id, price, sell: Math.floor(price / 3),
      unlock: s => roseLv(s) >= need,
      description: `장미 품종 Lv.${need}에 이르면 물품 창고에서 살 수 있습니다. 물을 주고 ${days}일 재배하며, 사철 자랍니다.` };
  }

  /* ---------------- 과일나무 ---------------- */
  // 1.8: 사과·배에 더해 다섯 종. 모두 과수원 자리에 심고 물 없이 자란다(7일 뒤부터 열매).
  const TR = F.TREES;
  for (const [id, name, fruitName, icon, sell, fruitColors, description] of [
    ['cherry', '체리나무', '체리', '🍒', 80, ['#5e1a24', '#c0263a', '#ff9aa5'], '알알이 붉은 체리. 파이로 구우면 도련님이 좋아하십니다.'],
    ['apricot', '살구나무', '살구', '🍑', 50, ['#8a4f22', '#f0a040', '#ffe0a0'], '볕 잘 드는 담장 아래에서 익는 살구입니다.'],
    ['peach', '복숭아나무', '복숭아', '🍑', 140, ['#9a4f42', '#f4a283', '#ffe2cf'], '온실 담장을 따라 기르는 귀한 복숭아입니다.'],
    ['plum', '자두나무', '자두', '🫐', 70, ['#3e2350', '#7a3f8e', '#c99ad8'], '새콤달콤한 영국 자두. 푸딩에 넣습니다.'],
    ['fig', '무화과나무', '무화과', '🟣', 110, ['#3f2a3a', '#6d4660', '#b48aa6'], '말랑하고 단 무화과. 크리스마스 푸딩의 재료입니다.']
  ]) {
    TR[id] = { id, name, fruit: id, sapling: id + '_sapling', days: 7, regrow: 3, yield: 2, icon, fruitColors };
    I[id] = { id, name: fruitName, icon, color: fruitColors[1], type: 'crop', sell, description: `과수원에서 수확한 ${fruitName}. ${description}` };
    I[id + '_sapling'] = { id: id + '_sapling', name: name + ' 묘목', icon: '🌱', color: fruitColors[1], type: 'sapling', tree: id, price: 100, sell: 0,
      description: `과수원 자리에 심습니다. 7일 후부터 사흘마다 ${fruitName} 두 개를 수확합니다.` };
  }
  /* ---------------- 새 아이템 ---------------- */
  const add = (type, list) => { for (const [id, name, icon, color, sell, extra, description] of list) I[id] = { id, name, icon, color, type, sell, ...(extra || {}), description }; };
  add('forage', [
    ['wild_greens', '산나물', '🌿', '#7fae5a', 30, null, '봄 숲에서 뜯는 연한 나물입니다.'],
    ['violet', '제비꽃', '🪻', '#8a6cc0', 45, null, '봄 숲 그늘에 피는 작은 꽃입니다.'],
    ['raspberry', '산딸기', '🍒', '#c83b4f', 40, null, '여름 숲 가장자리에서 따는 새콤한 열매입니다.'],
    ['mint', '야생 박하', '🍃', '#6fbf8a', 35, null, '여름 숲 개울가에서 자라는 향긋한 박하입니다.'],
    ['chestnut', '밤', '🌰', '#8b5a35', 50, null, '가을 숲에서 주운 밤입니다. 구우면 달아집니다.'],
    ['mushroom', '표고버섯', '🍄', '#a0704a', 70, null, '가을 숲 쓰러진 나무에서 자라는 버섯입니다.'],
    ['holly', '호랑가시 열매', '🔴', '#c23636', 40, null, '겨울 숲을 붉게 물들이는 열매입니다. 장식에 씁니다.'],
    ['pinecone', '솔방울', '🌲', '#7a5a3a', 20, null, '겨울 숲에서 주운 솔방울입니다.']
  ]);
  add('fish', [
    ['crucian', '붕어', '🐟', '#a98d5a', 40, null, '저택 연못에서 흔히 잡히는 붕어입니다.'],
    ['carp', '잉어', '🐟', '#b0874a', 90, null, '저택 연못의 큰 잉어입니다.'],
    ['koi', '비단잉어', '🎏', '#e0703a', 200, null, '선대부터 연못에 살던 비단잉어. 봄과 여름에 가끔 보입니다.'],
    ['loach', '미꾸라지', '🐟', '#7d7356', 30, null, '뒷숲 연못 진흙 속의 미꾸라지입니다.'],
    ['trout', '송어', '🐠', '#9fb0a0', 75, null, '뒷숲 연못의 송어. 여름을 빼면 언제든 잡힙니다.'],
    ['perch', '퍼치', '🐠', '#c6b25a', 60, null, '여름에 뒷숲 연못으로 올라오는 퍼치입니다.'],
    ['catfish', '메기', '🐡', '#6c6a5a', 130, null, '비 오는 날에만 모습을 보이는 메기입니다.'],
    ['eel', '뱀장어', '🐍', '#5a5d48', 160, null, '해가 진 뒤 뒷숲 연못에서 잡히는 뱀장어입니다.']
  ]);
  add('animal', [
    ['egg', '달걀', '🥚', '#f3e6c8', 40, null, '닭장에서 거둔 달걀입니다.'],
    ['large_egg', '큰 달걀', '🥚', '#f6dca8', 70, null, '정성껏 돌본 닭이 낳은 큰 달걀입니다.'],
    ['milk', '우유', '🥛', '#f4f1e6', 90, null, '외양간에서 짠 우유입니다.'],
    ['large_milk', '진한 우유', '🥛', '#f7ecd0', 140, null, '정성껏 돌본 소에게서 짠 진한 우유입니다.']
  ]);
  add('goods', [
    ['dried_herb', '말린 허브 다발', '🌿', '#8aa060', 120, null, '그늘에 거꾸로 매달아 말린 허브. 차에 넣거나 선물합니다.'],
    ['rosewater', '장미수', '🌹', '#e7a0b4', 260, null, '장미 꽃잎을 우려 낸 향수. 린넨에 뿌리면 좋습니다.'],
    ['pickles', '순무 피클', '🫙', '#d8d0a0', 170, null, '허브를 넣어 절인 순무. 오래 두고 먹습니다.']
  ]);
  const food = (id, name, icon, color, sell, hp, rp, description) => [id, name, icon, color, sell, { hp, rp }, `체력 ${hp} · 기력 ${rp} 회복. ${description}`];
  add('food', [
    food('wheat_bread', '통밀빵', '🍞', '#c99a5a', 70, 25, 35, '직접 빻은 밀가루로 구운 빵입니다.'),
    food('garlic_bread', '마늘빵', '🥖', '#d9b46a', 110, 30, 45, '마늘 버터를 발라 구운 빵입니다.'),
    food('fried_chips', '감자튀김', '🍟', '#e8c25a', 230, 40, 50, '해바라기씨유에 튀긴 감자입니다.'),
    food('pepper_stew', '매운 스튜', '🍲', '#c8452f', 300, 70, 60, '고추를 넣어 얼큰하게 끓인 스튜입니다.'),
    food('beet_soup', '비트 수프', '🥣', '#8e2f4e', 380, 60, 80, '붉은 비트를 우유와 함께 끓인 수프입니다.'),
    food('cauliflower_gratin', '콜리플라워 그라탱', '🧀', '#f1e3b0', 480, 80, 90, '치즈를 올려 오븐에 구운 그라탱입니다.'),
    food('rhubarb_pie', '루바브 파이', '🥧', '#c9475a', 420, 50, 100, '새콤한 루바브를 졸여 넣은 파이입니다.'),
    food('grape_tart', '포도 타르트', '🍇', '#6f4a9a', 330, 40, 90, '포도알을 가지런히 올린 타르트입니다.'),
    food('cranberry_scone', '크랜베리 스콘', '🍪', '#b5263a', 480, 40, 110, '크랜베리 잼을 곁들인 오후의 스콘입니다.'),
    food('melon_sorbet', '멜론 셔벗', '🍧', '#b7d98a', 400, 30, 120, '멜론을 갈아 얼린 여름 디저트입니다.'),
    food('rose_tea', '장미 꽃잎차', '☕', '#d9879a', 70, 15, 60, '장미 향이 나는 차입니다.'),
    food('apple_pie', '사과 파이', '🥧', '#c98a4a', 230, 45, 80, '바삭한 껍질 속에 사과를 졸여 넣었습니다.'),
    food('pear_compote', '배 콩포트', '🍮', '#d8c378', 200, 25, 55, '배를 통째로 졸인 후식입니다.'),
    food('white_tart', '백딸기 타르트', '🍰', '#f4e6d4', 360, 40, 90, '생백딸기를 올린 차가운 타르트입니다.'),
    food('tomato_soup', '토마토 수프', '🍲', '#d4553f', 150, 45, 60, '여름 토마토를 끓인 수프입니다.'),
    food('corn_chowder', '옥수수 차우더', '🍲', '#e8cf7a', 190, 60, 60, '옥수수와 감자를 넣은 걸쭉한 수프입니다.'),
    food('pumpkin_soup', '호박 수프', '🎃', '#e59a48', 330, 55, 70, '감사제 날 저녁의 단골 수프입니다.'),
    food('baked_sweet_potato', '군고구마', '🍠', '#b5546a', 120, 35, 45, '껍질째 구운 고구마입니다.'),
    food('blueberry_jam', '블루베리 잼', '🫙', '#4d5fa8', 190, 20, 45, '여름 블루베리를 졸인 잼입니다.'),
    food('winter_stew', '겨울 스튜', '🍲', '#a7764a', 230, 90, 80, '대파와 시금치, 감자를 넣고 오래 끓였습니다.'),
    food('pea_salad', '완두콩 샐러드', '🥗', '#9ccb6a', 110, 30, 50, '봄 완두와 허브를 버무렸습니다.'),
    food('greens_sandwich', '산나물 샌드위치', '🥪', '#a9b974', 100, 40, 50, '숲에서 뜯은 나물을 빵에 끼웠습니다.'),
    food('mushroom_skewer', '버섯 꼬치', '🍢', '#a0704a', 170, 40, 45, '표고버섯을 꼬치에 꿰어 구웠습니다.'),
    food('roasted_chestnut', '군밤', '🌰', '#8b5a35', 160, 25, 35, '껍질에 칼집을 넣어 구운 밤입니다.'),
    food('grilled_fish', '생선구이', '🐟', '#c0905a', 110, 50, 40, '허브를 넣어 구운 붕어입니다.'),
    food('fish_pie', '생선 파이', '🥧', '#d4a86a', 260, 85, 75, '송어와 감자로 속을 채운 파이입니다.'),
    food('herb_omelet', '허브 오믈렛', '🍳', '#f0d070', 120, 45, 55, '달걀 두 개와 허브로 부친 오믈렛입니다.'),
    food('carrot_cake', '당근 케이크', '🍰', '#e49a50', 260, 60, 85, '당근과 달걀, 우유로 구운 케이크입니다.'),
    food('cheese', '치즈', '🧀', '#efcf6a', 230, 30, 30, '우유를 굳혀 숙성한 치즈입니다.'),
    // 생선 요리
    food('fish_soup', '붕어 당근 수프', '🍲', '#d9a35e', 120, 50, 50, '붕어와 당근을 넣고 맑게 끓였습니다.'),
    food('fish_cake', '피시 케이크', '🧆', '#d8b072', 200, 65, 55, '붕어살과 감자를 동그랗게 빚어 구웠습니다.'),
    food('carp_stew', '잉어 조림', '🍛', '#b9773e', 190, 80, 55, '잉어를 약한 불에 오래 조렸습니다.'),
    food('loach_soup', '미꾸라지 탕', '🥘', '#a0864e', 150, 60, 60, '미꾸라지를 감자, 허브와 함께 푹 끓였습니다.'),
    food('fish_and_chips', '피시 앤 칩스', '🍟', '#e8b45a', 230, 85, 60, '퍼치 튀김에 두툼한 감자튀김을 곁들였습니다.'),
    food('fish_chowder', '생선 차우더', '🥣', '#efe0b8', 230, 85, 70, '퍼치와 감자를 우유에 뭉근히 끓였습니다.'),
    food('kedgeree', '케저리', '🍚', '#e8c860', 210, 70, 70, '송어살과 달걀을 넣은 영국식 아침 요리입니다.'),
    food('trout_meuniere', '송어 뫼니에르', '🐟', '#d79a52', 240, 80, 65, '밀가루를 묻혀 노릇하게 구운 송어입니다.'),
    food('smoked_trout', '훈제 송어', '🐟', '#b06a3a', 220, 60, 40, '허브 연기에 하룻밤 걸어 둔 송어입니다.'),
    food('catfish_fry', '메기 튀김', '🍤', '#d6a04a', 320, 110, 70, '소금으로 문질러 손질한 메기를 바삭하게 튀겼습니다.'),
    food('jellied_eel', '장어 젤리', '🍮', '#9aa07a', 260, 70, 50, '이스트엔드 명물. 식으면 저절로 굳습니다.'),
    food('eel_pie', '장어 파이', '🥧', '#c98a4a', 360, 120, 80, '토막 낸 장어를 넣어 구운 든든한 파이입니다.'),
    // 1.8: 남던 재료와 새 작물·과일을 쓰는 요리
    food('ratatouille', '가지 라타투이', '🍆', '#8a4a6a', 260, 60, 70, '가지와 토마토, 주키니를 올리브유 없이 버터로 뭉근히 익혔습니다.'),
    food('buttered_sprouts', '방울양배추 버터구이', '🥦', '#7fa74b', 160, 35, 50, '반으로 갈라 버터에 노릇하게 구웠습니다.'),
    food('spring_salad', '봄꽃 샐러드', '🌷', '#e8869a', 230, 25, 70, '케일 위에 튤립 꽃잎을 얹은 봄 샐러드입니다.'),
    food('wheat_porridge', '밀 포리지', '🥣', '#e2c46a', 110, 40, 45, '밀을 우유에 푹 끓인 아침 죽입니다.'),
    food('roasted_seeds', '해바라기씨 볶음', '🌻', '#a07a3a', 130, 15, 40, '해바라기씨를 소금에 볶은 간식입니다.'),
    food('hop_bread', '홉 효모빵', '🍞', '#c9a060', 160, 40, 45, '홉을 달인 물로 띄운 효모로 구운 빵입니다.'),
    food('cranberry_sauce', '크랜베리 소스', '🫙', '#b5263a', 330, 20, 60, '꿀과 함께 졸인 새콤한 소스. 고기 요리에 곁들입니다.'),
    food('potted_shrimp', '포티드 슈림프', '🦐', '#e8a06a', 200, 45, 55, '민물새우를 버터에 재워 작은 단지에 굳혔습니다.'),
    food('grilled_sweetfish', '은어 소금구이', '🐟', '#a8b8a0', 140, 50, 45, '꼬챙이에 꿰어 소금을 뿌려 구운 은어입니다.'),
    food('salmon_steak', '연어 허브 버터구이', '🍣', '#f08a6a', 330, 95, 70, '연어에 허브 버터를 얹어 구웠습니다.'),
    food('fried_smelt', '빙어 튀김', '🍤', '#d8c890', 160, 50, 45, '밀가루를 살짝 묻혀 통째로 튀겼습니다.'),
    food('crayfish_bisque', '가재 비스크', '🥣', '#d8603a', 360, 80, 85, '가재 껍데기를 우려 우유와 토마토로 끓였습니다.'),
    food('char_meuniere', '산천어 버터구이', '🐟', '#c08a5a', 260, 75, 60, '산천어를 버터에 노릇하게 구웠습니다.'),
    food('violet_sugar', '제비꽃 설탕절임', '🪻', '#8a6cc0', 180, 10, 70, '제비꽃을 꿀에 절여 말린 장식 과자입니다.'),
    food('raspberry_trifle', '산딸기 트라이플', '🍨', '#c83b4f', 220, 35, 80, '빵과 우유 크림, 산딸기를 켜켜이 쌓았습니다.'),
    food('mint_tea', '박하차', '🍵', '#6fbf8a', 110, 10, 55, '숲에서 딴 박하로 우린 상쾌한 차입니다.'),
    food('truffle_omelet', '송로버섯 오믈렛', '🍳', '#6a5a4a', 620, 70, 110, '송로버섯을 얇게 저며 넣은 귀한 오믈렛입니다.'),
    food('bracken_saute', '고사리 마늘볶음', '🌿', '#7a9a52', 140, 40, 45, '데친 고사리를 마늘과 볶았습니다.'),
    food('blackberry_crumble', '블랙베리 크럼블', '🥧', '#3b2f4a', 230, 40, 75, '블랙베리 위에 버터 크럼을 얹어 구웠습니다.'),
    food('honey_cake', '꿀 케이크', '🍯', '#e0a840', 340, 45, 90, '야생 꿀을 듬뿍 넣어 촉촉하게 구운 케이크입니다.'),
    food('roast_parsnip', '파스닙 꿀구이', '🥕', '#e8c27a', 280, 40, 65, '파스닙에 꿀을 발라 오븐에 구웠습니다.'),
    food('kale_soup', '케일 감자 수프', '🥣', '#5f8f4a', 240, 60, 60, '케일과 감자를 넣고 끓인 시골풍 수프입니다.'),
    food('green_bean_saute', '강낭콩 마늘볶음', '🫘', '#7fb050', 150, 35, 45, '강낭콩 꼬투리째 마늘과 볶았습니다.'),
    food('radish_butter', '래디시와 버터빵', '🥖', '#d8475a', 260, 35, 55, '래디시에 버터와 소금만 곁들인 프랑스식 간식입니다.'),
    food('red_cabbage_braise', '적양배추 사과조림', '🥬', '#7a3a6a', 420, 50, 70, '적양배추를 사과와 함께 새콤달콤하게 조렸습니다.'),
    food('squash_fritters', '주키니 튀김', '🥒', '#7fae5a', 190, 40, 55, '채 썬 주키니를 반죽에 버무려 부쳤습니다.'),
    food('artichoke_dip', '아티초크 딥', '🧀', '#a8b87a', 420, 40, 75, '아티초크와 치즈, 마늘을 곱게 으깼습니다.'),
    food('broccoli_soup', '브로콜리 치즈 수프', '🥣', '#5f9a4a', 380, 60, 75, '브로콜리를 치즈와 우유에 녹여 끓였습니다.'),
    food('cucumber_sandwich', '오이 샌드위치', '🥪', '#bfe0a0', 200, 25, 60, '얇게 썬 오이와 버터. 오후 차 시간의 정석입니다.'),
    food('asparagus_soup', '아스파라거스 크림수프', '🥣', '#a8c87a', 420, 55, 80, '아스파라거스를 우유에 갈아 끓인 연둣빛 수프입니다.'),
    food('cherry_pie', '체리 파이', '🥧', '#c0263a', 360, 45, 90, '체리 씨를 하나하나 빼고 구운 파이입니다.'),
    food('apricot_jam', '살구 잼', '🫙', '#f0a040', 200, 20, 50, '여름 살구를 졸인 잼입니다.'),
    food('peach_melba', '피치 멜바', '🍑', '#f4a283', 420, 30, 100, '복숭아에 산딸기 소스와 크림을 곁들인 디저트입니다.'),
    food('plum_pudding', '자두 푸딩', '🍮', '#7a3f8e', 330, 60, 80, '자두를 넣어 쪄낸 영국식 푸딩입니다.'),
    // 인사에서 약속한 한 끼. 조리법이나 상점 판매 목록에는 올리지 않는다.
    food('agni_curry', '아그니의 커리', '🍛', '#d79938', 110, 50, 65, '아그니가 아침부터 향신료를 볶아 만든 커리입니다.'),
    food('curry', '커리', '🍛', '#c98d33', 0, 45, 60, '소마가 저녁 메뉴로 고른 커리입니다.'),
    food('egg_soup', '달걀 수프', '🥣', '#f5cc78', 60, 25, 40, '바르도가 피니 몫으로 따로 담아 놓은 아침 수프입니다.'),
    food('chai', '짜이', '☕', '#bc8056', 0, 15, 35, '향신료와 우유를 넣어 끓인 달콤한 홍차입니다.'),
    food('ginger_tea', '생강차', '🍵', '#d8ab65', 50, 15, 35, '비에 젖은 피니를 위해 아그니가 끓여 준 차입니다.'),
    food('fig_pudding', '무화과 푸딩', '🍮', '#6d4660', 380, 55, 90, '무화과를 우유와 달걀로 부드럽게 굳힌 푸딩입니다.'),
    // 2026-12-19: 조리법 32가지 추가
    food('bubble_squeak', '버블 앤드 스퀵', '🥘', '#b7a05a', 260, 55, 60, '남은 감자와 방울양배추를 눌러 지졌습니다.'),
    food('leek_potato_soup', '리크 감자 수프', '🥣', '#cfd8a0', 230, 50, 60, '리크와 감자를 뭉근하게 끓인 수프입니다.'),
    food('scotch_egg', '스카치 에그', '🥚', '#c98a4a', 240, 60, 50, '삶은 달걀에 허브 반죽을 입혀 튀겼습니다.'),
    food('pease_pudding', '피즈 푸딩', '🫛', '#b8c060', 220, 45, 55, '완두콩을 푹 삶아 버터와 으깼습니다.'),
    food('corn_fritters', '옥수수 튀김', '🌽', '#e8c050', 280, 45, 60, '옥수수 알을 반죽에 섞어 한 숟갈씩 튀겼습니다.'),
    food('stuffed_pumpkin', '속 채운 호박구이', '🎃', '#d8843a', 720, 80, 95, '호박 속에 버섯과 치즈를 채워 통째로 구웠습니다.'),
    food('snail_garlic', '달팽이 마늘버터구이', '🐌', '#8a9a5a', 300, 40, 65, '달팽이를 마늘버터에 구운 프랑스식 요리입니다.'),
    food('mussel_ale', '홍합 에일찜', '🦪', '#5a6a8a', 520, 65, 80, '홍합을 에일과 리크에 쪄 냈습니다.'),
    food('victoria_sponge', '빅토리아 스펀지', '🍰', '#f0c8a0', 620, 45, 110, '잼을 사이에 바른, 여왕 폐하의 이름이 붙은 케이크입니다.'),
    food('bakewell_tart', '베이크웰 타르트', '🥧', '#d89a6a', 420, 40, 90, '산딸기를 깔고 구운 타르트입니다.'),
    food('eton_mess', '이튼 메스', '🍓', '#f2b0b8', 380, 30, 95, '딸기와 머랭과 크림을 마구 섞은 디저트입니다.'),
    food('shortbread', '쇼트브레드', '🍪', '#e8cf90', 340, 30, 75, '밀가루와 버터만으로 구운 스코틀랜드 과자입니다.'),
    food('fig_roll', '무화과 롤', '🥮', '#8a5a70', 400, 40, 80, '졸인 무화과를 반죽에 말아 구웠습니다.'),
    food('apple_charlotte', '애플 샬럿', '🍎', '#d8a050', 360, 45, 85, '버터 바른 빵 틀에 사과를 채워 구웠습니다.'),
    food('pear_tart', '배 타르트', '🍐', '#d8c070', 380, 40, 85, '배를 얇게 저며 부채꼴로 올린 타르트입니다.'),
    food('chestnut_soup', '밤 수프', '🌰', '#b08a5a', 360, 55, 70, '밤을 우유에 곱게 갈아 끓인 수프입니다.'),
    food('pickled_cucumber', '오이 절임', '🥒', '#8ab060', 180, 15, 45, '오이를 허브와 함께 소금물에 절였습니다.'),
    food('spinach_salad', '시금치 무침', '🥬', '#4f8a4a', 150, 30, 40, '데친 시금치를 꼭 짜서 무쳤습니다.'),
    food('grilled_eggplant', '가지 구이', '🍆', '#6a4a8a', 170, 35, 45, '가지를 통째로 구워 껍질을 벗겼습니다.'),
    food('sweet_potato_dumpling', '고구마 경단', '🍡', '#c88a50', 240, 40, 60, '고구마를 으깨 동글게 빚어 쪘습니다.'),
    food('acorn_cookie', '도토리 과자', '🍪', '#9a7a4a', 260, 25, 65, '도토리 가루에 꿀을 넣어 구운 과자입니다.'),
    food('rose_honey_tea', '장미꿀차', '🍵', '#e8a0a8', 420, 15, 90, '장미 꿀을 탄 홍차입니다.'),
    food('duck_egg_custard', '오리알 커스터드', '🍮', '#f0d890', 460, 50, 90, '오리알로 진하게 굳힌 커스터드입니다.'),
    food('pike_quenelle', '강꼬치고기 크넬', '🐟', '#c8d0c0', 680, 75, 85, '강꼬치고기 살을 곱게 갈아 빚어 익혔습니다.'),
    food('gateau_chocolat', '가토 쇼콜라', '🍫', '#4a2a20', 760, 45, 125, '카카오를 아낌없이 넣은 초콜릿 케이크입니다.'),
    food('hot_chocolate', '핫 초콜릿', '☕', '#6a3a28', 320, 20, 80, '카카오를 우유에 녹인 따뜻한 음료입니다.'),
    food('goat_cheese_tart', '염소 치즈 타르트', '🥧', '#e8e0c0', 640, 60, 90, '염소 치즈와 리크를 얹어 구운 타르트입니다.'),
    food('stuffed_tomato', '속 채운 토마토', '🍅', '#d84a3a', 520, 50, 75, '토마토 속을 파내고 치즈와 허브를 채웠습니다.'),
    food('peach_in_wine', '복숭아 와인조림', '🍑', '#c85a6a', 680, 30, 105, '복숭아를 와인에 뭉근하게 조렸습니다.'),
    food('grape_jelly', '포도 젤리', '🍇', '#6a3a8a', 300, 20, 70, '포도즙을 꿀과 함께 굳혔습니다.'),
    food('milk_tea', '밀크티', '🍵', '#c8a080', 260, 15, 70, '찻잎을 진하게 우려 우유를 부었습니다.'),
    food('summer_pudding', '서머 푸딩', '🍮', '#a8305a', 420, 40, 90, '빵 틀에 산딸기와 블랙베리를 채워 하룻밤 눌렀습니다.')
  ]);

  /* ---------------- 조리법 ----------------
     learn.need의 재료를 한 번이라도 얻고 when 조건을 채우면 담당 인물에게서 배운다. */
  const RECIPES = [
    // 새 작물과 가공품을 쓰는 조리법. 가르치는 사람: 세바스찬 5, 타나카 2, 메이린 1, 바르도 2
    ['wheat_bread', { flour: 2 }, 2, 'sebastian', ['flour'], null, '밀가루 만들기',
      '밀가루를 빻아 오셨군요. 반죽은 주무르지 말고 접으세요, 피니. 피니의 힘으로 주무르면 반죽이 아니라 돌이 됩니다.'],
    ['garlic_bread', { bread: 1, garlic: 1 }, 2, 'sebastian', ['garlic'], null, '마늘 수확',
      '마늘은 칼 옆면으로 눌러 으깨세요. ……도마까지 으깨라는 말은 아니었습니다만, 마늘은 잘 으깨졌군요.'],
    ['cauliflower_gratin', { cauliflower: 1, milk: 1, cheese: 1 }, 4, 'sebastian', ['cauliflower', 'cheese'], null, '콜리플라워 수확 · 치즈 만들기',
      '콜리플라워는 먼저 데쳐서 오븐에 넣고, 치즈가 노릇해지면 꺼내세요.'],
    ['grape_tart', { grape: 2, flour: 1, egg: 1 }, 4, 'sebastian', ['grape', 'flour'], null, '포도 수확 · 밀가루 만들기',
      '포도알은 한 알씩 같은 방향으로 올리세요. 도련님께서는 줄이 맞지 않으면 드시기 전에 먼저 세어 보시니까요.'],
    ['cranberry_scone', { cranberry_jam: 1, flour: 1, milk: 1 }, 4, 'sebastian', ['cranberry_jam', 'flour'], s => num(s.relationships.sebastian) >= 20, '크랜베리 잼 만들기 · 세바스찬 친밀도 20',
      '도련님의 오후 차에 올리는 스콘입니다. 반죽은 차갑게, 오븐은 뜨겁게. 잼은 피니가 졸인 것을 쓰죠.'],
    ['beet_soup', { beet: 2, potato: 1, milk: 1 }, 3, 'tanaka', ['beet'], null, '비트 수확',
      '호호호. 비트는 껍질째 삶은 뒤에 벗기십시오. 손이 붉게 물들어도 사흘이면 빠집니다.'],
    ['melon_sorbet', { melon: 1, milk: 1 }, 3, 'tanaka', ['melon'], null, '멜론 수확',
      '호호호. 선대 때에는 여름마다 얼음 창고에서 이것을 만들었지요. 멜론은 잘 익은 것일수록 설탕이 덜 듭니다.'],
    ['rhubarb_pie', { rhubarb: 1, flour: 1, egg: 1 }, 4, 'meyrin', ['rhubarb', 'flour'], s => num(s.relationships.meyrin) >= 15, '루바브 수확 · 밀가루 만들기 · 메이린 친밀도 15',
      '루바브는 잎을 꼭 떼어 내야 합니다요! 줄기만 졸이는 겁니다요. 파이 접시는…… 피니가 들어 주시면 안 깨집니다요.'],
    ['pepper_stew', { hot_pepper: 2, potato: 2, tomato: 1 }, 3, 'bard', ['hot_pepper'], null, '고추 수확',
      '고추는 씨부터 빼 둬. 매운 건 나중에 얼마든지 더 넣으면 되니까.'],
    ['fried_chips', { potato: 2, sunflower_oil: 1 }, 3, 'bard', ['sunflower_oil'], null, '해바라기씨유 만들기',
      '감자는 물기를 닦고 나서 기름에 넣는 거야. 옆에 마른 행주 있지? 그걸 써.'],
    ['rose_tea', { rose: 1, herb: 1 }, 2, 'sebastian', ['rose', 'herb'], s => s.quests.receptionFlowers, '응접실의 꽃 업무 완료',
      '장미 꽃잎은 끓는 물이 아니라 한 김 식힌 물에 넣으세요, 피니. 향이 쓰게 변하지 않습니다.'],
    ['dried_herb', { herb: 3 }, 1, 'tanaka', ['herb'], s => num(s.tasting?.served) >= 1, '시식회 1회 완료',
      '호호호. 허브는 볕이 아니라 그늘에 거꾸로 매달아 말리십시오. 잎이 바스러지지 않습니다.'],
    ['pickles', { turnip: 3, herb: 1 }, 2, 'tanaka', ['turnip', 'herb'], s => num(s.tasting?.served) >= 1, '시식회 1회 완료',
      '호호호. 순무는 얇게 썰어 소금에 한 번 재우고, 허브를 한 줄기 넣어 병에 담으면 겨울까지 갑니다.'],
    ['rosewater', { rose: 2 }, 2, 'meyrin', ['rose'], s => num(s.relationships.meyrin) >= 15, '메이린 친밀도 15',
      '피니, 장미 꽃잎을 물에 담가 두면 장미수가 됩니다요! 린넨에 뿌리면 좋은 냄새가 납니다요. 병은…… 제가 안 깨뜨리게 피니가 들어 주셨으면 합니다요.'],
    ['apple_pie', { apple: 2, bread: 1 }, 4, 'sebastian', ['apple'], null, '사과 수확',
      '사과는 껍질째 졸여야 색이 삽니다. 빵은 잘게 부숴서 바닥에 까세요. 파이 껍질이 눅눅해지지 않습니다.'],
    ['pear_compote', { pear: 2 }, 3, 'sebastian', ['pear'], null, '배 수확',
      '배는 통째로 약한 불에 올리세요. 숟가락이 쑥 들어가면 다 된 겁니다.'],
    ['white_tart', { white_strawberry: 2, bread: 1 }, 4, 'sebastian', ['white_strawberry'], s => num(s.flags.boxStage) >= 5, '‘흰 열매의 쓰임새’ 완료',
      '도련님께서 생과가 낫다고 하셨죠. 그럼 반죽만 굽고 백딸기는 식은 다음에 올립니다. 불 근처에는 가져가지 마세요.'],
    ['tomato_soup', { tomato: 2, herb: 1 }, 3, 'sebastian', ['tomato'], null, '토마토 수확',
      '토마토는 껍질에 칼집을 내서 뜨거운 물에 담갔다 빼세요. 껍질이 저절로 벗겨집니다.'],
    ['corn_chowder', { corn: 1, potato: 1 }, 3, 'sebastian', ['corn'], null, '옥수수 수확',
      '옥수수 알을 긁어낸 뒤에 속대도 같이 끓이세요. 단맛은 거기서 나옵니다.'],
    ['blueberry_jam', { blueberry: 3 }, 3, 'sebastian', ['blueberry'], null, '블루베리 수확',
      '블루베리는 으깨지 말고 그대로 졸이세요. 알이 씹혀야 잼입니다.'],
    ['pumpkin_soup', { pumpkin: 1, carrot: 1 }, 4, 'sebastian', ['pumpkin'], null, '호박 수확',
      '호박은 통째로 오븐에 먼저 굽고 나서 껍질을 벗기세요. 썰기도 쉽고 맛도 진해집니다.'],
    ['baked_sweet_potato', { sweet_potato: 1 }, 1, 'bard', ['sweet_potato'], null, '고구마 수확',
      '고구마는 재 속에 묻어 두면 돼. 꺼낼 때 손 데지 않게 장갑 끼고.'],
    ['winter_stew', { leek: 1, spinach: 1, potato: 1 }, 5, 'bard', ['leek', 'spinach'], null, '대파·시금치 수확',
      '겨울 스튜는 서두르면 안 돼. 대파를 먼저 볶아서 단내가 날 때까지 기다려.'],
    ['pea_salad', { pea: 2, herb: 1 }, 2, 'bard', ['pea'], null, '완두콩 수확',
      '완두는 데친 다음 바로 찬물에 넣어라. 그래야 색이 안 죽거든.'],
    ['greens_sandwich', { wild_greens: 2, bread: 1 }, 2, 'bard', ['wild_greens'], null, '산나물 채집',
      '숲에서 뜯은 나물이야? 흙만 잘 털어서 빵에 끼우자고. 순찰 도시락으로 딱이지.'],
    ['mushroom_skewer', { mushroom: 2 }, 2, 'bard', ['mushroom'], null, '표고버섯 채집',
      '버섯은 씻지 말고 솔로 털어. 물 먹으면 구울 때 질척해져.'],
    ['roasted_chestnut', { chestnut: 3 }, 2, 'bard', ['chestnut'], null, '밤 채집',
      '밤에 칼집을 꼭 내라. 안 그러면 화로에서 터지거든. ……경험담이야.'],
    ['grilled_fish', { crucian: 1, herb: 1 }, 3, 'bard', ['crucian'], null, '붕어 낚시',
      '붕어는 배 속에 허브를 넣고 구워. 비린내가 확 줄어들어.'],
    ['fish_pie', { trout: 1, potato: 1, bread: 1 }, 5, 'bard', ['trout'], null, '송어 낚시',
      '송어 살을 발라서 으깬 감자랑 섞어. 위는 빵가루로 덮고 노릇하게 굽자고.'],
    ['herb_omelet', { egg: 2, herb: 1 }, 2, 'bard', ['egg'], null, '달걀 수확',
      '달걀은 센 불에 올렸다가 바로 내려. 가운데가 촉촉해야 오믈렛이지.'],
    ['cheese', { milk: 2 }, 3, 'bard', ['milk'], null, '우유 수확',
      '우유에 식초를 조금 넣고 저어 봐. 덩어리가 생기면 천에 받쳐서 하룻밤 걸어 두는 거야.'],
    ['carrot_cake', { carrot: 2, egg: 1, milk: 1 }, 4, 'bard', ['egg', 'milk'], null, '달걀·우유 수확',
      '당근은 곱게 갈아. 도련님은 케이크 식감에 아주 까다로우시거든.'],
    // 생선 요리: 낚시로 잡은 물고기를 쓰는 조리법
    ['fish_soup', { crucian: 1, carrot: 1 }, 2, 'bard', ['crucian'], null, '붕어 낚시',
      '붕어 한 마리에 당근 하나. 솥바닥에 눌어붙지 않게 가끔 저어 줘.'],
    ['fish_cake', { crucian: 2, potato: 1, egg: 1 }, 3, 'meyrin', ['crucian', 'egg'], null, '붕어 낚시 · 달걀 수확',
      '남은 생선살을 동그랗게 빚으면 됩니다요! 모양은…… 좀 찌그러져도 맛은 똑같습니다요.'],
    ['carp_stew', { carp: 1, potato: 1, herb: 1 }, 3, 'tanaka', ['carp'], null, '잉어 낚시',
      '호호호. 잉어는 약한 불에 오래 조리면 뼈까지 부드러워집니다. 서두르지 않는 것이 요령이지요.'],
    ['loach_soup', { loach: 2, potato: 1, herb: 1 }, 3, 'tanaka', ['loach'], null, '미꾸라지 낚시',
      '호호호. 미꾸라지는 소금을 한 줌 뿌려 두십시오. 펄떡거려도 놀라서 냄비를 엎지는 마시고요.'],
    ['fish_and_chips', { perch: 1, potato: 2, sunflower_oil: 1 }, 4, 'bard', ['perch', 'sunflower_oil'], null, '퍼치 낚시 · 해바라기씨유 만들기',
      '런던 노점 맛 그대로야. 반죽은 차갑게, 기름은 뜨겁게. 뚜껑 방패는 아까 말했지?'],
    ['fish_chowder', { perch: 1, potato: 1, milk: 1 }, 4, 'sebastian', ['perch', 'milk'], null, '퍼치 낚시 · 우유 수확',
      '우유는 끓이지 말고 데우기만 하세요, 피니. 끓어오르면 생선살이 퍽퍽해집니다.'],
    ['kedgeree', { trout: 1, egg: 1, herb: 1 }, 3, 'sebastian', ['trout', 'egg'], null, '송어 낚시 · 달걀 수확',
      '도련님의 아침 식탁에 오르는 케저리입니다. 가시는 남김없이 바르세요. 하나라도 남으면 제 실수가 됩니다.'],
    ['trout_meuniere', { trout: 1, flour: 1, herb: 1 }, 4, 'sebastian', ['trout', 'flour'], null, '송어 낚시 · 밀가루 만들기',
      '버터가 갈색이 되기 직전에 송어를 올립니다. ……피니, 지금 그건 갈색이 아니라 검은색입니다.'],
    ['smoked_trout', { trout: 2, herb: 1 }, 2, 'tanaka', ['trout'], null, '송어 낚시',
      '호호호. 허브를 태운 연기에 하룻밤 걸어 두면 됩니다. 저택 굴뚝을 빌리는 건 세바스찬 군에게 비밀로 하지요.'],
    ['catfish_fry', { catfish: 1, flour: 1, sunflower_oil: 1 }, 4, 'bard', ['catfish'], null, '메기 낚시',
      '메기는 미끌거리니까 소금으로 박박 문질러. 튀기면 살이 폭신해. 비 오는 날 잡았다며? 고생했네.'],
    ['jellied_eel', { eel: 1, herb: 1 }, 3, 'meyrin', ['eel'], null, '뱀장어 낚시',
      '이스트엔드 명물 장어 젤리입니다요! 식으면 저절로 탱글해집니다요. ……세바스찬 씨 표정이 조금 변하셨습니다요.'],
    ['eel_pie', { eel: 1, flour: 1, egg: 1 }, 5, 'bard', ['eel', 'flour'], null, '뱀장어 낚시 · 밀가루 만들기',
      '장어는 토막 내서 파이에 넣어. 런던에서 일하는 사람들한테는 이게 든든한 한 끼지.'],
    // 1.8: 쓰이지 않던 재료(가지·밀·홉·채집물·물고기)와 새 작물·과일을 쓰는 조리법
    ['ratatouille', { eggplant: 1, tomato: 1, summer_squash: 1 }, 4, 'sebastian', ['eggplant', 'summer_squash'], null, '가지·주키니 수확',
      '채소는 같은 두께로 써세요, 피니. 익는 시간이 같아야 한 접시가 됩니다.'],
    ['buttered_sprouts', { sprouts: 2, butter: 1 }, 2, 'bard', ['sprouts', 'butter'], null, '방울양배추 수확 · 버터 만들기',
      '방울양배추는 반으로 갈라서 자른 면부터 굽는 거야. 겉이 갈색이 되면 그게 맛이지. 까만색은 말고.'],
    ['spring_salad', { kale: 1, tulip: 1 }, 2, 'meyrin', ['kale', 'tulip'], null, '케일·튤립 수확',
      '튤립 꽃잎도 먹을 수 있습니다요! 꽃밥만 떼어 내면 됩니다요. 접시에 올리면 정말 예쁩니다요.'],
    ['wheat_porridge', { wheat: 2, milk: 1 }, 2, 'tanaka', ['wheat', 'milk'], null, '밀 수확 · 우유 수확',
      '호호호. 밀은 하룻밤 물에 불려 두십시오. 아침에 우유를 붓고 약한 불에 두면 저절로 됩니다.'],
    ['roasted_seeds', { sunflower: 1 }, 1, 'bard', ['sunflower'], null, '해바라기 수확',
      '해바라기 씨는 소금물에 한 번 담갔다가 볶아. 순찰 갈 때 주머니에 넣어 가면 딱이야.'],
    ['hop_bread', { hops: 2, flour: 1 }, 3, 'tanaka', ['hops', 'flour'], null, '홉 수확 · 밀가루 만들기',
      '호호호. 옛날에는 홉 달인 물로 효모를 띄웠습니다. 빵이 살짝 쌉쌀해서 어른들 입맛에 맞지요.'],
    ['cranberry_sauce', { cranberry: 2, honey: 1 }, 2, 'sebastian', ['cranberry', 'honey'], null, '크랜베리 수확 · 야생 꿀 채집',
      '크랜베리가 톡톡 터지는 소리가 나면 불을 줄이세요. 그 소리가 다 되었다는 신호입니다.'],
    ['potted_shrimp', { shrimp: 2, butter: 1 }, 3, 'sebastian', ['shrimp', 'butter'], null, '민물새우 낚시 · 버터 만들기',
      '포티드 슈림프는 도련님의 아침 토스트에 올립니다. 버터가 굳을 때까지 단지를 흔들지 마세요.'],
    ['grilled_sweetfish', { sweetfish: 1, herb: 1 }, 2, 'tanaka', ['sweetfish'], null, '은어 낚시',
      '호호호. 은어는 수박 향이 난다고들 하지요. 소금만 뿌려 구워야 그 향이 남습니다.'],
    ['salmon_steak', { salmon: 1, butter: 1, herb: 1 }, 4, 'sebastian', ['salmon', 'butter'], null, '연어 낚시 · 버터 만들기',
      '연어는 껍질 쪽부터 구우세요. 뒤집는 것은 한 번뿐입니다, 피니. 두 번 뒤집으면 부서집니다.'],
    ['fried_smelt', { smelt: 2, flour: 1 }, 2, 'bard', ['smelt', 'flour'], null, '빙어 낚시 · 밀가루 만들기',
      '빙어는 통째로 튀겨. 머리부터 꼬리까지 다 먹는 거야. 겨울 간식으로 이만한 게 없지.'],
    ['crayfish_bisque', { crayfish: 2, milk: 1, tomato: 1 }, 5, 'sebastian', ['crayfish', 'milk'], null, '가재 낚시 · 우유 수확',
      '비스크의 맛은 껍데기에서 나옵니다. 버리지 말고 볶아서 우려내세요.'],
    ['char_meuniere', { char: 1, butter: 1 }, 3, 'tanaka', ['char', 'butter'], null, '산천어 낚시 · 버터 만들기',
      '호호호. 산천어는 계곡물처럼 맑은 맛이 납니다. 버터는 조금만, 생선 맛을 덮지 않게요.'],
    ['violet_sugar', { violet: 2, honey: 1 }, 2, 'meyrin', ['violet', 'honey'], null, '제비꽃 채집 · 야생 꿀 채집',
      '제비꽃에 꿀을 바르고 하룻밤 말리면 반짝반짝해집니다요! 케이크 위에 올리면 귀부인 케이크가 됩니다요.'],
    ['raspberry_trifle', { raspberry: 2, milk: 1, bread: 1 }, 3, 'meyrin', ['raspberry', 'milk'], null, '산딸기 채집 · 우유 수확',
      '빵과 크림과 산딸기를 차례로 쌓습니다요! 피니, 유리그릇을 좀 들어 주시겠습니까요?'],
    ['mint_tea', { mint: 2 }, 1, 'tanaka', ['mint'], null, '야생 박하 채집',
      '호호호. 박하는 손바닥으로 한 번 두드린 다음 우리십시오. 향이 훨씬 잘 나옵니다.'],
    ['truffle_omelet', { truffle: 1, egg: 2 }, 5, 'sebastian', ['truffle', 'egg'], null, '송로버섯 채집 · 달걀 수확',
      '송로버섯을 달걀과 같은 단지에 하룻밤 넣어 두세요. 껍데기를 넘어 향이 배어듭니다. 아무것도 낭비하지 않는 것이 팬텀하이브의 방식입니다.'],
    ['bracken_saute', { bracken: 2, garlic: 1 }, 2, 'bard', ['bracken', 'garlic'], null, '고사리 채집 · 마늘 수확',
      '고사리는 꼭 데쳐서 하룻밤 물에 담가 둬. 그냥 볶으면 써서 못 먹어. 그다음에 마늘이랑 볶으면 끝.'],
    ['blackberry_crumble', { blackberry: 2, flour: 1, butter: 1 }, 3, 'meyrin', ['blackberry', 'butter'], null, '블랙베리 채집 · 버터 만들기',
      '버터를 손가락으로 비벼서 보슬보슬하게 만드는 겁니다요! 피니는…… 살살 비비셔야 합니다요.'],
    ['honey_cake', { honey: 1, flour: 1, egg: 1 }, 4, 'tanaka', ['honey', 'flour'], null, '야생 꿀 채집 · 밀가루 만들기',
      '호호호. 꿀 케이크는 하루 지나야 맛이 듭니다. 굽고 나서 천에 싸 두십시오.'],
    ['roast_parsnip', { parsnip: 2, honey: 1 }, 3, 'bard', ['parsnip', 'honey'], null, '파스닙 수확 · 야생 꿀 채집',
      '파스닙은 길쭉하게 잘라서 꿀을 발라 굽는 거야. 일요일 구이 옆에 꼭 있어야 하는 놈이지.'],
    ['kale_soup', { kale: 1, potato: 1 }, 2, 'tanaka', ['kale'], null, '케일 수확',
      '호호호. 케일은 줄기를 훑어 내고 잎만 쓰십시오. 감자가 부서질 때까지 끓이면 됩니다.'],
    ['green_bean_saute', { green_bean: 2, garlic: 1 }, 2, 'bard', ['green_bean'], null, '강낭콩 수확',
      '강낭콩은 꼭지만 따고 통째로 볶아. 아삭할 때 꺼내는 게 요령이야.'],
    ['radish_butter', { radish: 2, butter: 1, bread: 1 }, 2, 'sebastian', ['radish', 'butter'], null, '래디시 수확 · 버터 만들기',
      '프랑스에서는 래디시에 버터와 소금만 곁들입니다. 단순할수록 재료가 좋아야 하지요.'],
    ['red_cabbage_braise', { red_cabbage: 1, apple: 1 }, 3, 'tanaka', ['red_cabbage', 'apple'], null, '적양배추·사과 수확',
      '호호호. 적양배추는 사과와 함께 조려야 색이 고와집니다. 식초를 한 방울 떨어뜨리면 보랏빛이 선명해지지요.'],
    ['squash_fritters', { summer_squash: 2, flour: 1, egg: 1 }, 3, 'meyrin', ['summer_squash', 'egg'], null, '주키니 수확 · 달걀 수확',
      '주키니는 소금을 뿌려서 물기를 꼭 짜야 합니다요! 안 짜면 질척해집니다요.'],
    ['artichoke_dip', { artichoke: 1, cheese: 1, garlic: 1 }, 3, 'sebastian', ['artichoke', 'cheese'], null, '아티초크 수확 · 치즈 만들기',
      '아티초크는 가시가 있으니 장갑부터 끼세요, 피니.'],
    ['broccoli_soup', { broccoli: 1, cheese: 1, milk: 1 }, 3, 'bard', ['broccoli', 'cheese'], null, '브로콜리 수확 · 치즈 만들기',
      '치즈는 불을 끄고 넣어. 끓이면서 넣으면 실처럼 늘어져서 냄비에 다 붙어.'],
    ['cucumber_sandwich', { cucumber: 1, bread: 1, butter: 1 }, 2, 'sebastian', ['cucumber', 'butter'], null, '오이 수확 · 버터 만들기',
      '오후 차 시간의 오이 샌드위치는 종이처럼 얇게 썰어야 합니다. 빵 가장자리는 잘라 내세요. 그것이 영국 신사의 식탁입니다.'],
    ['asparagus_soup', { asparagus: 2, milk: 1 }, 4, 'sebastian', ['asparagus'], null, '아스파라거스 수확',
      '아스파라거스는 밑동을 구부려 보세요. 저절로 부러지는 곳까지가 먹는 부분입니다.'],
    ['cherry_pie', { cherry: 3, flour: 1, egg: 1 }, 4, 'meyrin', ['cherry', 'flour'], null, '체리 수확 · 밀가루 만들기',
      '체리 씨는 하나하나 빼야 합니다요. 하나라도 남으면 도련님이 깨무십니다요! 그러면…… 세바스찬 씨가 무섭습니다요.'],
    ['apricot_jam', { apricot: 3 }, 3, 'tanaka', ['apricot'], null, '살구 수확',
      '호호호. 살구 씨를 몇 알 깨서 같이 졸이면 아몬드 향이 납니다. 선대 마님께서 좋아하시던 맛이지요.'],
    ['peach_melba', { peach: 1, raspberry: 1, milk: 1 }, 4, 'sebastian', ['peach', 'raspberry'], null, '복숭아 수확 · 산딸기 채집',
      '런던의 한 셰프가 오페라 가수를 위해 만든 디저트입니다. 복숭아는 껍질을 벗기고, 산딸기는 체에 내리세요.'],
    ['plum_pudding', { plum: 2, flour: 1, egg: 1 }, 4, 'bard', ['plum', 'flour'], null, '자두 수확 · 밀가루 만들기',
      '푸딩은 천에 싸서 몇 시간이고 쪄야 해. 네가 밭에 가 있는 동안엔 내가 봐 줄게.'],
    ['fig_pudding', { fig: 2, milk: 1, egg: 1 }, 4, 'tanaka', ['fig', 'milk'], null, '무화과 수확 · 우유 수확',
      '호호호. 크리스마스에는 무화과 푸딩이지요. 노래에도 나오지 않습니까, 무화과 푸딩을 가져오라고요.'],
    // 2026-12-19: 조리법 32가지 추가. 가르치는 사람: 바르도 8, 메이린 7, 타나카 7, 세바스찬 10
    ['bubble_squeak', { potato: 2, sprouts: 1, butter: 1 }, 3, 'bard', ['sprouts', 'butter'], null, '방울양배추 수확 · 버터 만들기',
      '팬에 꾹꾹 눌러서 지져. 지글지글 소리가 나서 이름이 그 모양이지. 넌 누르지 말고 보기만 해.'],
    ['leek_potato_soup', { leek: 2, potato: 1 }, 2, 'bard', ['leek'], null, '리크 수확',
      '리크는 겹 사이에 흙이 끼어 있거든. 반 갈라서 물에 흔들어 씻어. 대충 씻으면 수프가 서걱거려.'],
    ['scotch_egg', { egg: 2, flour: 1, herb: 1 }, 3, 'bard', ['egg', 'flour'], null, '달걀 수확 · 밀가루 만들기',
      '달걀은 반숙으로 삶아서 반죽을 입혀. 소풍 갈 때 이만한 게 없지. 껍데기는 내가 깔게.'],
    ['pease_pudding', { pea: 3, butter: 1 }, 2, 'bard', ['pea', 'butter'], null, '완두콩 수확 · 버터 만들기',
      '완두콩은 천에 싸서 뭉개질 때까지 삶는 거야. 뜨거울 때도 먹고 식혀서도 먹어. 옛날 노래에도 나오잖아.'],
    ['corn_fritters', { corn: 2, flour: 1, egg: 1 }, 3, 'bard', ['corn'], null, '옥수수 수확',
      '미국에서는 옥수수를 이렇게 먹어. 알만 훑어서 반죽에 넣고 한 숟갈씩 떠 넣으면 끝이야.'],
    ['stuffed_pumpkin', { pumpkin: 1, mushroom: 2, aged_cheese: 1 }, 5, 'bard', ['pumpkin', 'aged_cheese'], null, '호박 수확 · 숙성 치즈 만들기',
      '호박 뚜껑을 따고 속을 긁어내. 거기에 버섯이랑 치즈를 채워서 화덕에 통째로 넣는 거지. 화염방사기는 안 쓸게. 아마도.'],
    ['snail_garlic', { snail: 3, garlic: 1, butter: 1 }, 3, 'bard', ['snail'], null, '달팽이 채집',
      '달팽이는 하루 굶겨서 속을 비워야 해. 그다음엔 마늘버터가 다 알아서 하지.'],
    ['mussel_ale', { mussel: 4, ale: 1, leek: 1 }, 4, 'bard', ['mussel', 'ale'], null, '홍합 채집 · 에일 빚기',
      '입 벌린 놈은 버리고 꽉 다문 놈만 넣어. 에일을 붓고 뚜껑 덮으면 금방이야.'],
    ['victoria_sponge', { flour: 2, egg: 2, butter: 1, rhubarb_jam: 1 }, 5, 'meyrin', ['rhubarb_jam', 'butter'], null, '루바브 잼 만들기 · 버터 만들기',
      '여왕 폐하께서 오후 차에 드신다는 케이크입니다요! 두 장을 구워서 사이에 잼을 바르는 겁니다요. 저는 오븐에서 멀리 있겠습니다요.'],
    ['bakewell_tart', { flour: 1, butter: 1, egg: 1, raspberry: 2 }, 4, 'meyrin', ['raspberry', 'butter'], null, '산딸기 채집 · 버터 만들기',
      '바닥에 산딸기를 깔고 위에 반죽을 붓는 겁니다요! 순서가 바뀌면 큰일 납니다요. 제가 해 봐서 압니다요.'],
    ['eton_mess', { strawberry: 3, egg: 1, milk: 1 }, 3, 'meyrin', ['strawberry', 'milk'], null, '딸기 수확 · 우유 수확',
      '이건 부서져도 되는 디저트입니다요! 머랭을 떨어뜨려도 실패가 아닙니다요. 저한테 딱 맞는 요리입니다요!'],
    ['shortbread', { flour: 2, butter: 2 }, 3, 'meyrin', ['butter', 'flour'], null, '버터 만들기 · 밀가루 만들기',
      '밀가루와 버터뿐이라서 속일 수가 없습니다요. 포크로 구멍을 콕콕 내 주시면 됩니다요. 살살입니다요, 피니!'],
    ['fig_roll', { fig: 2, flour: 1, butter: 1 }, 4, 'meyrin', ['fig', 'butter'], null, '무화과 수확 · 버터 만들기',
      '무화과를 졸여서 반죽에 돌돌 마는 겁니다요! 끝을 꼭 눌러 붙이지 않으면 굽다가 풀립니다요.'],
    ['apple_charlotte', { apple: 3, bread: 1, butter: 1 }, 3, 'meyrin', ['apple', 'butter'], null, '사과 수확 · 버터 만들기',
      '빵에 버터를 발라 틀 안쪽에 빙 둘러 붙이는 겁니다요. 그 안에 사과를 꽉꽉 채웁니다요!'],
    ['pear_tart', { pear: 2, flour: 1, butter: 1 }, 4, 'meyrin', ['pear', 'butter'], null, '배 수확 · 버터 만들기',
      '배를 얇게 저며서 부채처럼 펴 올리는 겁니다요. 안경을 올려 쓰면 저도 가지런히 놓을 수 있습니다요!'],
    ['chestnut_soup', { chestnut: 3, milk: 1 }, 3, 'tanaka', ['chestnut', 'milk'], null, '밤 채집 · 우유 수확',
      '호호호. 밤은 속껍질까지 벗겨야 떫지 않습니다. 손이 많이 가지만 가을에 한 번은 끓일 만합니다.'],
    ['pickled_cucumber', { cucumber: 3, herb: 1 }, 2, 'tanaka', ['cucumber'], null, '오이 수확',
      '호호호. 오이는 소금에 굴려서 하룻밤 눌러 두십시오. 누름돌은 피니 군이 들면 너무 무거우니 작은 것으로 하십시오.'],
    ['spinach_salad', { spinach: 2 }, 1, 'tanaka', ['spinach'], null, '시금치 수확',
      '호호호. 시금치는 뿌리 쪽부터 넣어 잠깐만 데치십시오. 찬물에 헹궈 꼭 짜면 됩니다. 살살 짜십시오, 피니 군.'],
    ['grilled_eggplant', { eggplant: 2 }, 1, 'tanaka', ['eggplant'], null, '가지 수확',
      '호호호. 가지는 껍질이 까맣게 될 때까지 굽습니다. 탄 것이 아니라 익은 것이니 놀라지 마십시오.'],
    ['sweet_potato_dumpling', { sweet_potato: 2, flour: 1 }, 2, 'tanaka', ['sweet_potato', 'flour'], null, '고구마 수확 · 밀가루 만들기',
      '호호호. 고구마는 뜨거울 때 으깨야 곱습니다. 동글게 빚는 것은 피니 군이 저보다 잘하겠습니다.'],
    ['acorn_cookie', { acorn: 3, flour: 1, honey: 1 }, 3, 'tanaka', ['acorn', 'honey'], null, '도토리 채집 · 야생 꿀 채집',
      '호호호. 도토리는 며칠 물에 담가 떫은맛을 빼야 합니다. 기다리는 것도 요리의 한 부분이지요.'],
    ['rose_honey_tea', { rose_honey: 1, tea_leaf: 1 }, 3, 'tanaka', ['rose_honey', 'tea_leaf'], null, '장미 꿀 얻기 · 찻잎 얻기',
      '호호호. 꿀은 차가 한 김 식은 뒤에 넣으십시오. 끓는 물에 넣으면 향이 달아납니다.'],
    ['duck_egg_custard', { duck_egg: 2, milk: 1, honey: 1 }, 4, 'sebastian', ['duck_egg', 'milk'], null, '오리알 수확 · 우유 수확',
      '오리알은 노른자가 크고 진해서 커스터드에 제격입니다. 중탕 물이 끓어오르면 안 됩니다. 피니, 불 앞에서는 숨을 죽이세요.'],
    ['pike_quenelle', { pike: 1, egg: 1, butter: 1, flour: 1 }, 5, 'sebastian', ['pike'], null, '강꼬치고기 낚기',
      '강꼬치고기는 잔가시가 많으니 살을 갈아 체에 내립니다. 숟가락 두 개로 빚어 끓는 물에 띄우세요. 리옹의 요리입니다.'],
    ['gateau_chocolat', { cacao: 2, egg: 2, butter: 1, flour: 1 }, 5, 'sebastian', ['cacao', 'butter'], null, '카카오 얻기 · 버터 만들기',
      '도련님이 가장 자주 찾으시는 디저트입니다. 흰자는 뿔이 설 때까지 올리세요. 피니가 저으면 그릇이 깨지니, 거품기는 제가 잡겠습니다.'],
    ['hot_chocolate', { cacao: 1, milk: 1 }, 2, 'sebastian', ['cacao', 'milk'], null, '카카오 얻기 · 우유 수확',
      '우유는 가장자리에 김이 오를 때까지만 데웁니다. 끓이면 막이 생기고, 도련님은 그 막을 싫어하십니다.'],
    ['goat_cheese_tart', { goat_cheese: 1, flour: 1, egg: 1, leek: 1 }, 5, 'sebastian', ['goat_cheese', 'leek'], null, '염소 치즈 만들기 · 리크 수확',
      '반죽은 먼저 한 번 구워 두어야 바닥이 눅눅해지지 않습니다. 누름돌 대신 콩을 올리세요. 피니의 손바닥은 올리지 마시고요.'],
    ['stuffed_tomato', { tomato: 2, aged_cheese: 1, herb: 1 }, 4, 'sebastian', ['tomato', 'aged_cheese'], null, '토마토 수확 · 숙성 치즈 만들기',
      '토마토는 뚜껑을 따고 속을 파낸 뒤 엎어 물기를 빼세요. 파낸 속은 버리지 말고 소스에 씁니다.'],
    ['peach_in_wine', { peach: 2, wine: 1 }, 5, 'sebastian', ['peach', 'wine'], null, '복숭아 수확 · 와인 빚기',
      '와인은 끓여서 알코올을 날립니다. 도련님께 올릴 것이니까요. 복숭아는 뜨거운 물에 잠깐 담그면 껍질이 저절로 벗겨집니다.'],
    ['grape_jelly', { grape: 3, honey: 1 }, 3, 'sebastian', ['grape', 'honey'], null, '포도 수확 · 야생 꿀 채집',
      '포도는 으깨어 천에 걸러 즙만 씁니다. 짜지 말고 떨어지기를 기다리세요. 짜면 젤리가 흐려집니다.'],
    ['milk_tea', { tea_leaf: 1, milk: 1 }, 2, 'sebastian', ['tea_leaf', 'milk'], null, '찻잎 얻기 · 우유 수확',
      '찻잔은 먼저 데워 두세요. 우유를 먼저 붓느냐 차를 먼저 붓느냐로 사람들이 다투지만, 이 저택에서는 차가 먼저입니다.'],
    ['summer_pudding', { raspberry: 2, blackberry: 2, bread: 1 }, 3, 'sebastian', ['raspberry', 'blackberry'], null, '산딸기 채집 · 블랙베리 채집',
      '빵을 틀에 두르고 열매를 채운 뒤 접시로 눌러 하룻밤 둡니다. 누르는 것은 접시가 합니다. 피니가 아니라요.']
  ];
  const FISH_DISHES = new Set(['fish_soup', 'fish_cake', 'carp_stew', 'loach_soup', 'fish_and_chips', 'fish_chowder', 'kedgeree', 'trout_meuniere', 'smoked_trout', 'catfish_fry', 'jellied_eel', 'eel_pie']);
  const TEACHERS = { sebastian: '세바스찬', tanaka: '타나카', meyrin: '메이린', bard: '바르도' };
  // 조리법은 가르치는 사람과 친해질수록 하나씩 열린다(스타듀밸리의 우정 편지처럼): 그 사람의 n번째 조리법은 친밀도 8 + 8n.
  // 원래 있던 조리법을 먼저, 새로 넣은 조리법을 뒤에 둔다. n번째 조리법은 친밀도 5 + 5n(최대 60).
  const LATE = new Set(['wheat_bread', 'garlic_bread', 'cauliflower_gratin', 'grape_tart', 'cranberry_scone', 'beet_soup', 'melon_sorbet', 'rhubarb_pie', 'pepper_stew', 'fried_chips']);
  const TEACH_N = {}, HEART = {};
  // 생선 요리는 기존 조리법의 친밀도 순서를 바꾸지 않도록 맨 뒤에 배운다.
  const NEW18 = new Set(['ratatouille', 'buttered_sprouts', 'spring_salad', 'wheat_porridge', 'roasted_seeds', 'hop_bread', 'cranberry_sauce', 'potted_shrimp', 'grilled_sweetfish', 'salmon_steak',
    'fried_smelt', 'crayfish_bisque', 'char_meuniere', 'violet_sugar', 'raspberry_trifle', 'mint_tea', 'truffle_omelet', 'bracken_saute', 'blackberry_crumble', 'honey_cake', 'roast_parsnip',
    'kale_soup', 'green_bean_saute', 'radish_butter', 'red_cabbage_braise', 'squash_fritters', 'artichoke_dip', 'broccoli_soup', 'cucumber_sandwich', 'asparagus_soup', 'cherry_pie',
    'apricot_jam', 'peach_melba', 'plum_pudding', 'fig_pudding']);
  // 2026-12-19에 더한 조리법: 사람마다 친밀도 20부터 8씩 올라 최대 80.
  const NEW32 = new Set(['bubble_squeak', 'leek_potato_soup', 'scotch_egg', 'pease_pudding', 'corn_fritters', 'stuffed_pumpkin', 'snail_garlic', 'mussel_ale', 'victoria_sponge', 'bakewell_tart', 'eton_mess', 'shortbread', 'fig_roll', 'apple_charlotte', 'pear_tart', 'chestnut_soup', 'pickled_cucumber', 'spinach_salad', 'grilled_eggplant', 'sweet_potato_dumpling', 'acorn_cookie', 'rose_honey_tea', 'duck_egg_custard', 'pike_quenelle', 'gateau_chocolat', 'hot_chocolate', 'goat_cheese_tart', 'stuffed_tomato', 'peach_in_wine', 'grape_jelly', 'milk_tea', 'summer_pudding']);
  const phase = id => NEW32.has(id) ? 4 : NEW18.has(id) ? 3 : FISH_DISHES.has(id) ? 2 : LATE.has(id) ? 1 : 0;
  for (const ph of [0, 1, 2]) for (const [id, , , teacher] of RECIPES) if (phase(id) === ph) { const nth = TEACH_N[teacher] = (TEACH_N[teacher] ?? -1) + 1; HEART[id] = Math.min(60, 5 + nth * 5); }
  // 1.8에 더한 조리법은 기존 순서와 따로 센다: 사람마다 친밀도 10부터 6씩 올라 최대 50. 재료를 한 번 얻는 것이 먼저다.
  { const n = {}; for (const [id, , , teacher] of RECIPES) if (phase(id) === 3) { n[teacher] = (n[teacher] ?? -1) + 1; HEART[id] = Math.min(50, 10 + n[teacher] * 6); } }
  { const n = {}; for (const [id, , , teacher] of RECIPES) if (phase(id) === 4) { n[teacher] = (n[teacher] ?? -1) + 1; HEART[id] = Math.min(80, 20 + n[teacher] * 8); } }
  for (let [id, ingredients, priceWeight, teacher, need, when, hint, line] of RECIPES) {
    const old = /친밀도 (\d+)/.exec(hint || ''), heart = Math.max(HEART[id], old ? +old[1] : 0);
    hint = (hint || '').split(' · ').filter(x => !/친밀도 \d+/.test(x)).join(' · ');
    const out = I[id];
    R[id] = { id, name: out.name, ingredients, output: { [id]: 1 }, rp: F.ACTION_RP, priceWeight,
      description: out.type === 'food' ? `체력 ${out.hp} · 기력 ${out.rp} 회복` : out.type === 'goods' ? '선물하거나 출하하는 가공품입니다.' : out.description,
      learn: { teacher, need, when, hint: `${TEACHERS[teacher]}${josa(TEACHERS[teacher], '과', '와')}의 친밀도 ${heart}${hint ? ' · ' + hint : ''}`, line, heart } };
  }

  // 확장 모듈(life.js)이 등록하는 훅 목록.
  const EXT = [];

  /* ---------------- 그림 ---------------- */
  // 아이콘: 작물 시트(2×2: 수확물·씨앗 봉투·성장 중·수확 가능)와 132px 단일 아이콘.
  const ART = {};
  // One sheet per plant. Inventory and field read the same registration,
  // including the white strawberry, whose file predates the crop-* names.
  for (const id of Object.keys(C)) {
    const file = id === 'white_strawberry' ? 'white-strawberry.webp' : 'crop-' + id + '.webp';
    ART[id] = { file, sheet: true, pos: '0% 0%' };
    ART[id + '_seed'] = { file, sheet: true, pos: '100% 0%' };
  }
  for (const [id, file] of Object.entries({ wild_greens: 'mountain-greens', violet: 'violet', raspberry: 'raspberry', mint: 'wild-mint', chestnut: 'chestnut', mushroom: 'shiitake',
    holly: 'holly-berries', pinecone: 'pinecone', crucian: 'crucian-carp', carp: 'common-carp', koi: 'koi', loach: 'loach', trout: 'trout', perch: 'perch', catfish: 'catfish', eel: 'eel',
    egg: 'egg', large_egg: 'large-egg', milk: 'milk', large_milk: 'rich-milk', dried_herb: 'dried-herbs', rosewater: 'rosewater', pickles: 'turnip-pickles', rose_tea: 'rose-tea',
    apple_pie: 'apple-pie', pear_compote: 'pear-compote', white_tart: 'white-strawberry-tart', tomato_soup: 'tomato-soup', corn_chowder: 'corn-chowder', pumpkin_soup: 'pumpkin-soup',
    baked_sweet_potato: 'roasted-sweet-potato', blueberry_jam: 'blueberry-jam', winter_stew: 'winter-stew', pea_salad: 'pea-salad', greens_sandwich: 'greens-sandwich',
    mushroom_skewer: 'mushroom-skewer', roasted_chestnut: 'roasted-chestnuts', grilled_fish: 'grilled-fish', fish_pie: 'fish-pie', herb_omelet: 'herb-omelette', carrot_cake: 'carrot-cake', cheese: 'cheese' }))
    ART[id] = { file: `item-${file}.webp` };
  function registerSheet(file, n, ids) {
    ids.split(' ').forEach((id, index) => {
      const step = 100 / (n - 1);
      ART[id] = { file, size: n * 100 + '% ' + n * 100 + '%', pos: (index % n * step) + '% ' + (Math.floor(index / n) * step) + '%' };
    });
  }
  // 가로 한 줄에 128px 아이콘 3개(낚싯대·마요네즈·옷감)
  ['fishing_rod', 'mayonnaise', 'cloth'].forEach((id, i) => {
    ART[id] = { file: 'extra-items.webp', size: '300% 100%', pos: (50 * i) + '% 0%' };
  });
  registerSheet('garden-goods.webp', 6, 'acorn aged_cheese amber apple_cordial blackberry bracken butter chai char crayfish curry_bun curry dried_mushroom fertilizer forest_lord funtom_rabbit goldfish honey iron_pan lace_curtain large_wool mistletoe old_coin pond_lord prime_star salmon shrimp silver_shears smelt smoked_fish sprinkler sweetfish tea_set truffle wool yarn');
  registerSheet('kitchen-goods.webp', 5, 'wheat_bread garlic_bread fried_chips pepper_stew beet_soup cauliflower_gratin rhubarb_pie grape_tart cranberry_scone melon_sorbet flour pepper_sauce sunflower_oil beet_pickle cranberry_jam rhubarb_jam melon_preserve ale wine guard_vest fine_gloves box_seed box_sample');
  // 1.8 그림(작물 10장·요리 35개·과일과 묘목 10개)
  for (const id of ['parsnip', 'kale', 'green_bean', 'asparagus', 'radish', 'red_cabbage', 'summer_squash', 'cucumber', 'artichoke', 'broccoli']) {
    const file = 'crop-' + id + '.webp'; ART[id] = { file, sheet: true, pos: '0% 0%' }; ART[id + '_seed'] = { file, sheet: true, pos: '100% 0%' };
  }
  registerSheet('kitchen-goods-2.webp', 6, 'ratatouille buttered_sprouts spring_salad wheat_porridge roasted_seeds hop_bread cranberry_sauce potted_shrimp grilled_sweetfish salmon_steak fried_smelt crayfish_bisque char_meuniere violet_sugar raspberry_trifle mint_tea truffle_omelet bracken_saute blackberry_crumble honey_cake roast_parsnip kale_soup green_bean_saute radish_butter red_cabbage_braise squash_fritters artichoke_dip broccoli_soup cucumber_sandwich asparagus_soup cherry_pie apricot_jam peach_melba plum_pudding fig_pudding');
  registerSheet('orchard-goods-2.webp', 4, 'cherry apricot peach plum fig cherry_sapling apricot_sapling peach_sapling plum_sapling fig_sapling');
  // 받은 음식 3종과 곤륜 선도 가공품 2종(가로 한 줄 5칸)
  ['agni_curry', 'egg_soup', 'ginger_tea', 'kunlun_jam', 'kunlun_wine'].forEach((id, i) => { ART[id] = { file: 'food-extra.webp', size: '500% 100%', pos: (i * 25) + '% 0%' }; });
  // 1.9 그림: 파일이 올라와 있을 때만 쓴다. 그 전에는 도트 대체 아이콘을 쓴다.
  if (typeof Image !== 'undefined') for (const [file, n, ids] of [
    ['fish-2.webp', 4, 'tench bream pike grayling minnow sea_trout sturgeon rainbow_trout burbot chub'],
    ['ranch-goods-2.webp', 4, 'duck_egg duck_feather rabbit_wool rabbit_foot goat_milk large_goat_milk goat_cheese snail mussel fish_trap'],
    ['weapons.webp', 3, 'w_rake w_club w_spade w_pestle w_cane']]) { const im = new Image(); im.onload = () => { if (im.naturalWidth) registerSheet(file, n, ids); }; im.src = 'assets/' + file + '?v=1'; }
  // 생선 요리 12개(32×32 도트 시트). 파일이 올라와 있을 때만 쓰고, 그 전에는 도트 대체 아이콘을 쓴다.
  if (typeof Image !== 'undefined') { const im = new Image(); im.onload = () => { if (im.naturalWidth) registerSheet('kitchen-goods-3.webp', 4, 'fish_soup fish_cake carp_stew loach_soup fish_and_chips fish_chowder kedgeree trout_meuniere smoked_trout catfish_fry jellied_eel eel_pie'); }; im.src = 'assets/kitchen-goods-3.webp?v=1'; }
  // 12월 19일 요리 32종. NEW32의 순서대로 한 줄에 8개씩 배치한다.
  [...NEW32].forEach((id, i) => {
    ART[id] = { file: 'kitchen-goods-4.webp', size: '800% 400%', pos: `${(i % 8) * 100 / 7}% ${Math.floor(i / 8) * 100 / 3}%` };
  });
  // 그림 시트가 아직 없는 아이템과 화면 아이콘은 도트 아이콘 시트(tools/pixel_icons.py로 생성)를 쓴다.
  // 이미 그림이 있는 아이템은 건드리지 않는다(지금은 옛 생선 요리 12개와 화면 아이콘).
  { const n = 10, step = 100 / (n - 1);
    'parsnip kale green_bean asparagus radish red_cabbage summer_squash cucumber artichoke broccoli cherry apricot peach plum fig cherry_sapling apricot_sapling peach_sapling plum_sapling fig_sapling fish_soup fish_cake carp_stew loach_soup fish_and_chips fish_chowder kedgeree trout_meuniere smoked_trout catfish_fry jellied_eel eel_pie grilled_sweetfish salmon_steak fried_smelt crayfish_bisque char_meuniere potted_shrimp ratatouille buttered_sprouts spring_salad wheat_porridge roasted_seeds truffle_omelet bracken_saute roast_parsnip kale_soup green_bean_saute radish_butter red_cabbage_braise squash_fritters artichoke_dip broccoli_soup asparagus_soup cucumber_sandwich hop_bread cranberry_sauce apricot_jam violet_sugar raspberry_trifle mint_tea blackberry_crumble honey_cake cherry_pie peach_melba plum_pudding fig_pudding ui_clock ui_check ui_cross ui_question ui_book ui_cutlery ui_energy ui_heart w_rake w_club w_spade w_pestle w_cane duck_egg duck_feather rabbit_wool rabbit_foot goat_milk large_goat_milk goat_cheese tench bream pike grayling minnow sea_trout sturgeon rainbow_trout burbot chub snail mussel fish_trap'.split(' ').forEach((id, k) => { if (!ART[id]) ART[id] = { file: 'pixel-icons.webp', pixel: true, size: n * 100 + '% ' + n * 100 + '%', pos: (k % n * step) + '% ' + (Math.floor(k / n) * step) + '%' }; }); }
  const IMG = {};
  const img = name => { if (!IMG[name]) { const im = new Image(); im.onload = () => window.GardenScene?.reset?.(''); im.src = `assets/${name}?v=1`; IMG[name] = im; } return IMG[name].complete && IMG[name].naturalWidth ? IMG[name] : null; };
  // Animals, fishing and festival art are loaded through img() on first use.

  /* ---------------- 상태 ---------------- */
  const TRACK = new Set(['crop', 'food', 'goods', 'forage', 'fish', 'animal']);
  const tracked = id => !!I[id] && TRACK.has(I[id].type) && !id.startsWith('box_') && !id.endsWith('_prime') && !id.endsWith('_gold');
  // 낚싯대는 가방에 보이는 별도 아이템(팔거나 선물할 수 없음). 예전 저장은 처음 불러올 때 가방에 넣어 준다.
  I.fishing_rod = { id: 'fishing_rod', name: '낚싯대', icon: '🎣', color: '#8a6a3a', type: 'tool', sell: 0, description: '선대 백작님 시절의 낚싯대. 단축칸에 올려 손에 든 채로 연못·개울 낚시터 앞에서 좌클릭(또는 C)하면 낚시를 합니다. 팔거나 선물할 수 없습니다.' };
  function ensure(s) {
    if (!rec(s)) return {};
    if (!rec(s.content)) s.content = {};
    const c = s.content;
    for (const key of ['collection', 'recipes', 'bonds', 'festivals', 'book', 'fishLog']) if (!rec(c[key])) c[key] = {};
    if (!rec(c.ranch)) c.ranch = {};
    if (!Array.isArray(c.ranch.animals)) c.ranch.animals = [];
    c.ranch.animals = c.ranch.animals.filter(a => rec(a) && ANIMALS[a.kind]);
    syncRanchMap(c.ranch);
    if (c.rod && !c.rodItem && rec(s.inventory)) {
      if (num(s.inventory.fishing_rod) > 0 || num(s.storage?.fishing_rod) > 0 || s.groundItems?.some(d=>d.id==='fishing_rod')) c.rodItem = 1;
      else if (F.addItem(s, 'fishing_rod', 1)) c.rodItem = 1;
      else if (rec(s.storage)) { s.storage.fishing_rod = 1; c.rodItem = 1; }   // 가방이 가득하면 보관함으로
    }
    for (const x of EXT) x.ensure?.(c, s);
    if (!c.backfilled) {
      c.backfilled = true;
      const mark = id => { if (tracked(id) && !c.collection[id]) c.collection[id] = num(s.day) || 1; };
      for (const box of [s.inventory, s.storage, s.shipping]) if (rec(box)) Object.keys(box).forEach(mark);
      if (s.quests?.firstHarvest) mark('turnip');
      if (s.quests?.pantryDelivery) { mark('carrot'); mark('potato'); }
      if (s.quests?.receptionFlowers) mark('rose');
      if (s.quests?.rareTrial) mark('white_strawberry');
      if (num(s.tasting?.served)) mark('lunch');
    }
    return c;
  }
  F.hooks.obtain = (s, id) => { if (!tracked(id)) return; const c = ensure(s); if (!c.collection[id]) { c.collection[id] = num(s.day) || 1; c.lastNew = id; } };
  const seen = (s, id) => !!ensure(s).collection[id];
  const season = s => F.getSeason(s);
  const has = (s, cost) => Object.entries(cost || {}).every(([id, n]) => F.owned(s, id) >= n);
  const spend = (s, cost) => { for (const [id, n] of Object.entries(cost || {})) F.removeItem(s, id, n); };
  const costText = cost => Object.entries(cost || {}).map(([id, n]) => `${I[id]?.name || id} ${n}개`).join(' · ');
  function grant(s, reward) {
    const parts = [];
    if (reward?.gold) { s.gold += reward.gold; parts.push(`${coin(reward.gold)}`); }
    if (reward?.items) { const d = F.receiveItems(s, reward.items); parts.push(F.inventoryText(reward.items)); if (d.text) parts.push(d.text); }
    return parts.join(' · ');
  }
  function remember(s, title, text) { s.journal.unshift({ day: s.day, title, text }); s.journal = s.journal.slice(0, 30); }

  /* ---------------- 조리법 습득 ---------------- */
  const known = (s, id) => { const r = R[id]; return !r?.learn || !!ensure(s).recipes[id]; };
  F.recipeVisible = (s, r) => r.learn ? known(s, r.id) : (!r.tasting || !!s.tasting?.served);
  const learnable = (s, teacher) => Object.values(R).filter(r => r.learn && r.learn.teacher === teacher && !known(s, r.id)
    && (+s.relationships?.[teacher] || 0) >= num(r.learn.heart) && r.learn.need.every(id => seen(s, id)) && (!r.learn.when || r.learn.when(s)));
  const craft = F.craft;
  F.craft = (s, id) => { const r = R[id]; if (r?.learn && !known(s, id)) return fail('아직 모르는 조리법입니다. 재료를 얻은 뒤 저택 사람들에게 배워 보세요.'); return craft(s, id); };

  /* ---------------- 선물 취향 · 생일 ---------------- */
  const TASTES = {
    sebastian: { love: ['rose_tea', 'dried_herb'], like: ['herb', 'tea', 'rose', 'mint'], dislike: ['pinecone'] },
    ciel: { love: ['white_tart', 'apple_pie', 'carrot_cake'], like: ['strawberry', 'jam', 'pear_compote', 'blueberry_jam', 'blueberry', 'white_strawberry'], dislike: ['leek', 'spinach'] },
    bard: { love: ['winter_stew', 'fish_pie', 'corn'], like: ['potato', 'carrot', 'lunch', 'cheese', 'egg', 'mushroom'], dislike: ['violet'] },
    meyrin: { love: ['rosewater', 'carrot_cake', 'violet'], like: ['rose', 'strawberry', 'raspberry', 'jam', 'blueberry_jam'], dislike: ['eel'] },
    tanaka: { love: ['dried_herb', 'rose_tea', 'roasted_chestnut'], like: ['tea', 'herb', 'baked_sweet_potato', 'pickles', 'koi'], dislike: [] },
    snake: { love: ['egg', 'large_egg', 'smoked_fish'], like: ['crucian', 'loach', 'milk', 'baked_sweet_potato'], dislike: [] }
  };
  // 선물 취향 도감: 미리 알려 주지 않는다. 실제로 건넸을 때의 반응만 기록하고, 모으는 재미를 준다.
  const TIER_NAME = { love: '아주 좋아함', like: '좋아함', neutral: '보통', dislike: '싫어함' };
  function tasteBook(s) { const c = ensure(s); if (!rec(c.tastes)) c.tastes = {}; return c.tastes; }
  // 품질은 취향 식별에만 합친다. 실제 ID·수량·품종 장부는 그대로 둔다.
  function tasteItem(item) {
    const base = I[item]?.prime;
    return typeof base === 'string' && I[base] && (item === base + '_prime' || item === base + '_gold') ? base : item;
  }
  function tasteTier(npc, item, liked = false) {
    const t = TASTES[npc] || window.GardenContent?.GUESTS?.[npc] || {};
    const k = tasteItem(item);
    return t.love?.includes(k) ? 'love' : (t.like?.includes(k) || liked) ? 'like' : t.dislike?.includes(k) ? 'dislike' : 'neutral';
  }
  function knownTastes(s, npc) {
    const b = tasteBook(s), k = b[npc];
    if (!rec(k)) return {};
    // 예전 저장의 품질별 기록도 실제 선물했던 종류만 복구한다. 친밀도는 소급하지 않는다.
    for (const item of Object.keys(k)) {
      const base = tasteItem(item);
      if (base === item) continue;
      if (!Object.hasOwn(k, base)) k[base] = tasteTier(npc, base);
      delete k[item];
    }
    return k;
  }
  function learnTaste(s, npc, item, tier) {
    const b = tasteBook(s); if (!rec(b[npc])) b[npc] = {};
    const k = knownTastes(s, npc), base = tasteItem(item);
    const first = !Object.hasOwn(k, base); k[base] = tier; return first;
  }
  function tasteTargets(npc) {   // 도감에 채울 수 있는 칸(아주 좋아함·좋아함·싫어함)
    const t = TASTES[npc] || window.GardenContent?.GUESTS?.[npc] || {};
    return [...new Set([...(t.love || []), ...(t.like || []), ...(t.dislike || [])])].filter(k => I[k]);
  }
  function tasteLine(s, npc) {
    const k = knownTastes(s, npc), group = tier => Object.entries(k).filter(([, v]) => v === tier).map(([id]) => I[id]?.name).filter(Boolean);
    const parts = ['love', 'like', 'dislike'].map(tier => { const g = group(tier); return g.length ? `${TIER_NAME[tier]} · ${g.join(', ')}` : ''; }).filter(Boolean);
    return parts.length ? parts.join(' / ') : '아직 모릅니다. 선물해 보면 반응으로 알 수 있습니다.';
  }
  function tasteBookHtml(s) {
    const icon = window.itemIcon || (() => ''), G2 = window.GardenContent;
    const people = [...Object.keys(TASTES).map(id => [id, F.NPC_NAMES[id]]), ...Object.entries(G2?.GUESTS || {}).filter(([id]) => !TASTES[id] && (G2.ensure(s).guests?.[id]?.met)).map(([id, g]) => [id, g.name])];
    let found = 0, total = 0;
    const rows = people.map(([id, name]) => {
      const targets = tasteTargets(id), k = knownTastes(s, id), hit = targets.filter(x => k[x] && k[x] !== 'neutral');
      found += hit.length; total += targets.length;
      const chip = x => `<span class="tb-chip ${k[x]}" title="${esc(TIER_NAME[k[x]] || '')}">${icon(x)}<b>${esc(I[x].name)}</b></span>`;
      const order = { love: 0, like: 1, dislike: 2 };
      return `<article><header><h4>${esc(name)}</h4><em>${hit.length} / ${targets.length}</em></header><div class="journal-meter"><i style="width:${targets.length ? 100 * hit.length / targets.length : 0}%"></i></div>
        <div class="tb-chips">${hit.sort((a, b) => order[k[a]] - order[k[b]]).map(chip).join('')}${'<span class="tb-chip unknown">？</span>'.repeat(Math.max(0, targets.length - hit.length))}</div></article>`;
    }).join('');
    return `<section class="taste-book"><div class="tb-head"><h3>선물 취향 도감</h3><span>${found} / ${total}</span></div><p>분홍 · 아주 좋아함　초록 · 좋아함　회색 · 싫어함</p><div class="tb-grid">${rows}</div></section>`;
  }
  // 시엘의 생일(12월 14일)만 원작 설정이고, 나머지는 게임 안의 날짜로 정했다.
  const BIRTHDAYS = { tanaka: [0, 20], bard: [1, 5], meyrin: [2, 8], sebastian: [2, 25], ciel: [3, 14] };
  const REACT = {
    sebastian: { love: '제가 좋아하는 걸 기억하고 계셨군요. 고맙습니다, 피니.',
      dislike: '고맙습니다, 피니. 정원 장식에 쓰도록 하지요.',
      birthday: '제 생일을 기억하셨습니까? 고맙습니다, 피니.' },
    ciel: { love: '제법 내 취향을 아는군. 마음에 들어.',
      dislike: '이걸 나한테 주려고 가져온 거야? 다음엔 내 취향부터 알아보고 와.',
      birthday: '내 생일 선물이야? 좋아, 피니가 뭘 골랐는지 어디 한번 볼까.' },
    bard: { love: '오오, 이건 진짜 내 몫이지? 오늘 저녁 메뉴가 방금 정해졌어!',
      dislike: '어이, 꽃은 주방에 두는 게 아니야. 메이린한테 주라고.',
      birthday: '내 생일을 기억했어? 하하, 오늘은 내가 너한테 한 접시 더 얹어 주지!' },
    meyrin: { love: '꺄아, 피니! 이걸 저한테 주시는 겁니까요? 앞치마 주머니에 소중하게 넣어 두겠습니다요!',
      dislike: '히익, 미, 미끌미끌합니다요! ……마음만 받겠습니다요, 피니.',
      birthday: '피니, 제 생일을 기억하셨습니까요? 오늘은 하루 종일 아무것도 안 떨어뜨릴 수 있을 것 같습니다요!' },
    tanaka: { love: '호호호. 이건 오늘 오후 차와 함께 하겠습니다. 고맙습니다, 피니 군.',
      dislike: '호호호. 마음 써 주셔서 고맙습니다.',
      birthday: '호호호. 이 나이에 생일을 챙겨 받으니 쑥스럽군요. 고맙습니다, 피니 군.' },
    snake: { love: '……제일 좋아하는 거야. 오스카가 삼키기 전에 고맙다고 해야 해, 라고 오스카가 말했어.',
      dislike: '……뱀은 이걸 안 먹어. 그래도 마음은 고마워, 라고 에밀리가 말했어.',
      birthday: '……피니, 생일을 기억해 줘서 고마워, 라고 오스카가 말했어.' }
  };
  // 한 주에 세 번째 선물을 건넸을 때: 너무 많이 주는 거 아니냐며 사양한다.
  const GIFT_NO = {
    sebastian: ['피니, 이번 주에는 이미 받았습니다. 다음 주에 주시겠어요?', '저한테 또 주시려고요? 이번 주 몫은 충분히 받았습니다.'],
    bard: ['이번 주 건 벌써 받았잖아. 다음 주에 줘, 피니.', '또 가져왔어? 그건 다음 주까지 좀 맡아 줘.'],
    meyrin: ['피, 피니! 이번 주에만 벌써…… 너무 많이 주시는 거 아닙니까요? 저 둘 데가 없습니다요!', '이러시면 제가 받기만 하는 것 같습니다요……. 다음 주에 받겠습니다요!'],
    tanaka: ['호호호. 이번 주에는 이미 넉넉히 받았습니다. 다음 주를 기다리지요.', '호호호. 이렇게 자꾸 주시면 이 늙은이가 찬장을 하나 더 들여야겠습니다.'],
    ciel: ['이번 주 몫은 이미 받았잖아. 다음 주에 가져와.', '이번 주는 이걸로 충분해. 다음엔 네가 뭘 골라 올지 기대하겠어.'],
    snake: ['……이번 주엔 충분히 받았어. 다음 주에 줘, 라고 에밀리가 말했어.', '피니, 이번 주는 이걸로 충분해, 라고 오스카가 말했어.']
  };
  const birthdayToday = (s, npc) => { const b = BIRTHDAYS[npc], d = season(s); return !!b && b[0] === d.index && b[1] === d.day; };
  const BIRTHDAY_MULTIPLIER = 8;
  function giftStatus(s, id) {
    const week = Math.floor((s.day - 1) / 7), guest = !Object.hasOwn(F.NPC_NAMES, id);
    const st = guest ? s.content?.guests?.[id] : s.content?.giftWeek;
    const count = (guest ? st?.giftWeek : st?.week) === week ? num(guest ? st.giftN : st.n?.[id]) : 0;
    const today = guest ? st?.gift === s.day : !!s.giftsToday?.[id];
    const birthday = birthdayToday(s, id);
    const weekly = count >= 2 && !birthday;
    return { week, count, today, birthday, weekly, allowed: !today && !weekly };
  }
  function nextGiftDay(s, id) {
    // 한도를 채웠어도 다음 주가 되기 전에 생일이 올 수 있다.
    for (let day = s.day + 1; day <= s.day + 7; day++) {
      if (giftStatus({ day, content: s.content }, id).allowed) return season({ day });
    }
  }
  const gift = F.gift;
  F.gift = (s, npc, item) => {
    const before = +s.relationships[npc] || 0;
    const cw = ensure(s), status = giftStatus(s, npc);
    if (status.today) return fail('오늘은 이미 선물을 건넸습니다.');
    if (status.weekly) return { ok: false, text: '이번 주에는 이미 두 번 선물했습니다.', refuse: (GIFT_NO[npc] || GIFT_NO.sebastian)[s.day % 2] };
    // removeItem은 납품용으로 일반품 부족 시 고급품도 꺼낸다. 선물은 선택한 품질만 허용한다.
    if (!I[item] || !num(s.inventory?.[item])) return fail('이 물품을 가지고 있지 않습니다.');
    const r = gift(s, npc, item);
    if (!r.ok) return r;
    const tier = tasteTier(npc, item, r.liked);
    const newTaste = learnTaste(s, npc, item, tier);
    const { week, birthday } = status;
    const amount = ({ love: 2, like: 1.1, dislike: -.5, neutral: .5 })[tier] * (birthday ? BIRTHDAY_MULTIPLIER : 1);   // 스타듀밸리: 80·45·20·-20점, 생일 8배
    if (cw.giftWeek?.week !== week || !rec(cw.giftWeek.n)) cw.giftWeek = { week, n: {} };
    cw.giftWeek.n[npc] = status.count + 1;
    if (amount > 0) window.GardenContent?.relBonus?.(s, npc, amount);
    s.relationships[npc] = Math.max(0, Math.round((before + amount) * 100) / 100); F.save(s);
    const reaction = birthday ? REACT[npc]?.birthday : tier === 'love' || tier === 'dislike' ? REACT[npc]?.[tier] : '';
    return { ...r, amount, liked: tier === 'love' || tier === 'like', loved: tier === 'love', disliked: tier === 'dislike', birthday, reaction,
      text: `${F.NPC_NAMES[npc]}에게 ${I[item].name}${josa(I[item].name, '을', '를')} 건넸습니다.${birthday ? ' 생일 선물!' : ''} ${amount > 0 ? '친밀도가 올랐습니다' : '친밀도가 내려갔습니다'}${newTaste && tier !== 'neutral' ? ` · 취향 발견: ${TIER_NAME[tier]}` : ''}` };
  };

  /* ---------------- 축제 ---------------- */
  // 축제 대사는 해마다 바뀐다: 1 → 2 → 3 → 4년째, 그 뒤로는 2 → 3 → 4년째를 되풀이한다.
  const FEST_YEARS = {
    flowerShow: [
      ['피니, 올해도 꽃 박람회 날입니다요! 작년에 제가 꽃병을 엎은 자리에는 아직 얼룩이 남아 있습니다요…….', '피니안|올해 장미는 작년보다 송이가 커요! 꽃병은 제가 들고 있을게요.', '그럼 안심입니다요! 올해도 응접실 첫 자리는 피니의 장미입니다요. 이번에는 물을 안 엎겠습니다요!'],
      ['피니, 또 박람회가 열렸습니다요! 올해는 세바스찬 씨가 꽃병을 전부 탁자에 붙여 두셨습니다요.', '피니안|그럼 안 넘어지겠네요! 장미 가져왔어요. 올해는 향이 진해요.', '정말입니다요, 문을 열자마자 향이 납니다요! 도련님도 아까 한 번 멈춰 서셨습니다요.'],
      ['피니, 올해도 장미가 인기입니다요! 이제 이날이 되면 손님들이 먼저 "정원사의 장미는 어디 있느냐"고 물으십니다요.', '피니안|제 장미를요? 헤헤, 오늘 것도 아침에 딴 거예요!', '올해도 첫 자리입니다요! 저는 올해 꽃병을 하나도 안 깼습니다요. ……아직 오전입니다요!']],
    summerTasting: [
      ['피니, 올해는 네 눈높이에 커리 배합표를 걸어 뒀어. 잘 보여?', '피니안|고추 두 개 가져왔어요! 그런데 액자가 왜 벽에 붙어 있어요?', '우리 둘 다 손에 양념 묻히고 종이를 뒤적일 순 없잖아.'],
      ['피니, 이번엔 내가 먼저 맛볼게. 고추는 몇 개나 넣었어?', '피니안|아직 안 넣었어요! 두 개 다 여기 있는데요?', '그럼 아까부터 내 혀가 얼얼한 건 대체 이유가 뭐지?'],
      ['피니, 아그니가 향신료를 조금씩 넣으랬어. 이만하면 되겠지?', '피니안|바르도 씨, 그건 국자잖아요! 고추는 두 개만 넣으라고 하셨어요!', '……그래서 찻숟가락을 두고 갔구나. 지금이라도 바꾸자.']],
    harvestThanks: [
      ['호호호. 올해도 수확 감사제입니다. 피니 군, 작년의 호박은 식탁 한가운데에 놓였지요.', '피니안|올해 호박은 더 커요! 문을 지날 때 살짝 걸렸어요.', '호호호. 문틀은 세바스찬 군이 고칠 겁니다. 훌륭한 호박입니다.'],
      ['호호호. 어느덧 감사제군요. 선대 때에는 이날 정원사가 첫 잔을 받았습니다.', '피니안|제가요? 저는 차로 받을게요! 호박 가져왔어요.', '호호호. 그럼 가장 좋은 찻잎을 꺼내지요. 정원사에게 올리는 잔입니다.'],
      ['호호호. 피니 군, 해마다 호박이 커지는군요. 이 늙은이는 해마다 작아지는데요.', '피니안|타나카 씨는 그대로예요! 올해 호박은 두 팔로 겨우 들었어요.', '호호호. 피니 군이 "겨우"라고 하실 정도면 대단한 호박입니다. 올해도 감사히 받겠습니다.']],
    winterFeast: [
      ['피니, 오늘은 크리스마스 이브입니다. 작년의 대파 수프는 도련님께서 한 그릇을 더 청하셨죠.', '피니안|올해 대파도 가져왔어요! 눈 밑에서 캔 거라 달아요.', '올해도 이 대파로 수프를 올려야겠군요.'],
      ['올해 만찬 식탁은 피니의 온실에서 가져온 꽃으로 꾸몄습니다.', '피니안|겨울에 꽃이 있으니까 좋죠? 대파 두 대는 여기 있어요!', '덕분에 손님들이 겨울인 것을 잊으시더군요. 대파는 제가 받겠습니다.'],
      ['피니, 올해 크리스마스 만찬의 차림표입니다. 재료 칸의 절반에 "저택 정원"이라고 적었습니다.', '피니안|우와, 수프에도 파이에도 제 채소가 들어가네요! 대파도 가져왔어요!', '수고하셨습니다, 피니. 올해도 덕분에 식탁이 풍성했군요.']]
  };
  const festLines = (s, f) => { const y = season(s).year, sets = FEST_YEARS[f.id]; if (y <= 1 || !sets) return f.lines; return sets[(y <= 4 ? y - 2 : (y - 5) % 3)] || f.lines; };
  const FESTIVALS = [
    { id: 'flowerShow', name: '응접실 꽃 품평회', season: 0, day: 9, host: 'meyrin', cost: { rose: 1 }, reward: { gold: 200, items: { rose_seed: 4, violet: 1 } },
      lines: ['피니, 오늘은 꽃 품평회 날입니다요! 저택 사람들이 한 송이씩 꽃을 내서 응접실에 올립니다요.',
        '피니안|그럼 제 꽃도 내도 돼요? 오늘 아침에 딴 거예요!',
        '물론입니다요! 와, 꽃잎 끝까지 말짱합니다요. 올해 응접실 첫 자리는 피니의 꽃입니다요!'] },
    { id: 'summerTasting', name: '여름 과일 시식회', season: 1, day: 11, host: 'bard', cost: { blueberry: 2 }, reward: { gold: 250, items: { blueberry_seed: 4 } },
      lines: ['어이 피니, 오늘이 여름 과일 시식회야. 그런데 접시가 비어서 큰일이야.',
        '피니안|블루베리 가져왔어요! 아침 이슬이 맺혔을 때 딴 거라 아직 차가워요.',
        '좋아, 이건 그대로 내자. 설탕 한 톨도 안 뿌릴 거야. 여름 과일은 이게 맞지.'] },
    { id: 'harvestThanks', name: '수확 감사제', season: 2, day: 16, host: 'tanaka', cost: { pumpkin: 1 }, reward: { gold: 300, items: { sweet_potato_seed: 5 } },
      lines: ['호호호. 오늘은 수확 감사제입니다. 올해 정원에서 거둔 것 가운데 가장 큰 것을 식탁 가운데에 올리지요.',
        '피니안|그럼 이 호박이요! 들고 오다가 팔이 빠지는 줄 알았어요.',
        '호호호. 훌륭합니다. 감사제 식탁 가운데는 늘 호박 자리였지요. 올해는 피니 군의 호박입니다.'] },
    { id: 'winterFeast', name: '겨울 성찬', season: 3, day: 24, host: 'sebastian', cost: { leek: 2 }, reward: { gold: 400, items: { winter_stew: 1 } },
      lines: ['피니, 오늘 저녁은 겨울 성찬입니다. 사용인도 같은 식탁에 앉는 날이지요.',
        '피니안|대파 가져왔어요! 눈 밑에서 캤더니 엄청 달아요.',
        '좋습니다. 바르도에게 스튜에 넣으라고 전하겠습니다. 피니, 오늘은 피니의 자리도 있습니다. 늦지 마세요.'] }
  ];
  const DECOR = { flowerShow: 'festival-vase.webp', summerTasting: 'festival-fruit.webp', harvestThanks: 'festival-table.webp', winterFeast: 'festival-candelabrum.webp' };
  // 1.9 축제 장식: 파일이 있을 때만 정원에 놓는다.
  if (typeof Image !== 'undefined') for (const [id, file] of [['eggRoll', 'festival-eggs.webp'], ['pondDerby', 'festival-trophy.webp'], ['grapeStomp', 'festival-cask.webp'], ['snowman', 'festival-snowman.webp']]) {
    const im = new Image(); im.onload = () => { if (im.naturalWidth) DECOR[id] = file; }; im.src = 'assets/' + file + '?v=1'; }
  // 축제 장식을 놓을 자리: 원래 자리(14.7, 20.86)에서 가까운 곳 가운데 밭 칸·시설과 겹치지 않고 설 수 있는 곳.
  // 밭을 넓히면 원래 자리가 밭 한가운데가 되어, 장식이 작물 위에 놓였다.
  let decorAt = null, decorKey = '';
  function decorSpot(s) {
    const plots = F.allPlots(s).filter(p => !p.greenhouse && !p.land), key = plots.length + ':' + (F.MAPS.garden.objects || []).length;
    if (decorAt && decorKey === key) return decorAt;
    const HOME = [14.7, 20.86], objs = F.MAPS.garden.objects || [];
    const free = (x, y) => F.canStand('garden', x * T, y * T, 20) && !plots.some(p => Math.abs(p.x + .5 - x) < 1.3 && Math.abs(p.y + .5 - y) < 1.3) && !objs.some(o => Math.hypot(o.x - x, o.y - y) < 1.5);
    let best = HOME;
    search: for (let d = 0; d < 14; d += .5) for (let k = 0; k < 24; k++) { const x = HOME[0] + Math.cos(k * Math.PI / 12) * d, y = HOME[1] + Math.sin(k * Math.PI / 12) * d; if (free(x, y)) { best = [x, y]; break search; } }
    decorKey = key; return (decorAt = best);
  }
  // 여러 가지 가운데 하나만 내면 되는 축제(f.any): 가진 것 중 앞에 적힌 것부터 낸다.
  const festCost = (s, f) => f.any ? { [f.any.find(k => F.owned(s, k) >= 1) || f.any[0]]: 1 } : f.cost;
  const festLabel = f => f.any ? `${f.any.map(k => I[k]?.name || k).join('·')} 가운데 한 송이` : costText(f.cost);
  const festivalToday = s => { const d = season(s); return FESTIVALS.find(f => f.season === d.index && f.day === d.day) || null; };
  const festivalKey = (s, f) => f.id + ':' + season(s).year;

  /* ---------------- 친밀도 일화 ---------------- */
  const BONDS = {
    sebastian: [
      { level: 40, title: '새벽의 물뿌리개', need: s => num(s.stats.watered) >= 80 && s.minutes < 600, hint: '물 주기 누적 80회 · 오전 10시 전', progress: s => `물 주기 ${Math.min(80, num(s.stats.watered))}/80${s.minutes < 600 ? '' : ' · 오전 10시 전에 다시 말을 걸어 주세요'}`,
        reward: s => { if (num(s.upgrades.water) < F.UPGRADES.water.maxLevel) { s.upgrades.water++; return '물뿌리개 개량 +1'; } return grant(s, { gold: 200 }); },
        lines: ['피니, 이른 시간이군요. 해가 뜨기 전에 물을 주는 습관은 누구에게 배웠습니까?',
          '피니안|아무한테도요! 해가 높으면 물이 금방 말라 버리잖아요. 잎이 축 처지는 걸 몇 번 보고 나서 일찍 나오기로 했어요.',
          '그렇군요. 지난주 장부를 보니 물을 거른 날이 하루도 없었습니다.',
          '물뿌리개 주둥이를 조금 넓혀 뒀습니다. 한번 써 보시죠.'],
        memory: '세바스찬 씨가 내 물뿌리개 주둥이를 넓혀 주셨다. 물을 거른 날이 없다는 걸 알고 계셨다.' },
      { level: 60, title: '손님용 꽃꽂이', cost: { rose: 2 }, hint: '장미 2송이', reward: s => grant(s, { gold: 300, items: { rose_seed: 6 } }),
        lines: ['피니, 오늘 오후에 도련님의 손님이 오십니다. 응접실 꽃을 피니가 직접 꽂아 보시겠습니까?',
          '피니안|제가요? 저번엔 한 아름 가져왔다가 손님 얼굴이 안 보인다고 하셨잖아요.',
          '그래서 이번엔 두 송이만 부탁드리죠. 물에 잠기는 잎은 떼어 내시고요.',
          '피니안|……이렇게요? 와, 두 송이만 꽂았는데 꽃병이 꽉 찬 것 같아요.',
          '좋습니다. 정원사가 누구냐고 물으시면 피니라고 말씀드리죠.'],
        memory: '응접실 꽃병에 장미 두 송이를 직접 꽂았다. 세바스찬 씨가 손님께 내 이름을 말씀드리겠다고 하셨다.' },
      { level: 85, title: '저녁 점검', need: s => !!s.flags.campCleared && num(s.stats.enemiesDefeated) >= 12, hint: '야영지 제압 · 침입자 12명 제압',
        progress: s => `야영지 ${s.flags.campCleared ? '완료' : '미완료'} · 제압 ${Math.min(12, num(s.stats.enemiesDefeated))}/12`,
        reward: s => grant(s, { gold: 500, items: { rose_seed: 4 } }),
        lines: ['피니, 오늘 저녁 점검에 동행해 주시겠습니까? 동쪽 담장부터 돌겠습니다.',
          '피니안|네! ……세바스찬 씨, 여기 울타리 말뚝이 새 거예요. 지난번에 침입자가 넘어온 자리인데.',
          '피니가 야영지를 정리한 뒤에 제가 바꿔 두었습니다. 그날 이후 이쪽에는 발자국이 하나도 없었습니다.',
          '피니안|그럼 이제 여기에 덩굴장미를 올려도 돼요? 가시가 있으니까 넘어오기도 힘들 거예요!',
          '좋습니다. 봄이 되면 같이 심지요.'],
        memory: '세바스찬 씨와 저녁 점검을 돌았다. 동쪽 담장에 덩굴장미를 함께 심기로 했다.' }
    ],
    ciel: [
      { level: 40, title: '장부의 숫자', need: s => num(s.stats.earned) >= 5000, hint: `누적 수입 ${window.coin(5000)}`, progress: s => `누적 수입 ${coin(Math.min(5000, num(s.stats.earned)))} / ${window.coin(5000)}`,
        reward: s => grant(s, { gold: 400 }),
        lines: ['피니안, 잠깐. 이번 달 정원 장부를 봤어.',
          '피니안|혹시 씨앗을 너무 많이 샀나요? 그, 그건 다 심을 거예요!',
          '출하 대금이 벌써 예산을 넘어섰더군. 내 예상보다 한 달 빨라.',
          '다음 분기 예산을 조금 올려 둘게. 뭘 심을지는 네가 정해. 보고서는 세바스찬이 쓸 거고.'],
        memory: '도련님이 정원 장부를 보시고 예산을 올려 주셨다. 무엇을 심을지는 내가 정하라고 하셨다.' },
      { level: 60, title: '정원사의 타르트', cost: { white_tart: 1 }, hint: '백딸기 타르트 1개', reward: s => grant(s, { gold: 600, items: { white_strawberry_seed: 4 } }),
        lines: ['……그건 뭐야?',
          '피니안|바르도 씨한테 배운 백딸기 타르트예요! 생과로 올려야 향이 남는다고 하셔서, 반죽만 구웠어요.',
          '차가운 쪽이 더 맛있네. 딸기 향도 잘 나고.',
          '‘정원사의 타르트’로 하지. 상회 견본 목록에 올릴 건데, 이의는 없겠지?',
          '피니안|아니요! 하나도요!'],
        memory: '도련님이 내 백딸기 타르트를 상회 견본 목록에 올리셨다. 이름은 ‘정원사의 타르트’.' },
      { level: 85, title: '도감의 마지막 장', need: s => count(s) >= 35, hint: '도감 35종', progress: s => `도감 ${Math.min(35, count(s))}/35`,
        reward: s => grant(s, { gold: 1000 }),
        lines: ['피니안. 서고에 네 정원 도감이 꽂혀 있던데, 그건 누가 정리했어?',
          '피니안|제가요! 처음 거둔 건 다 그려 뒀어요. 그림은…… 좀 삐뚤지만요.',
          '삐뚤어도 날짜는 정확하던데. 상회에서 산지 기록을 달라고 하면 그걸로 충분하겠어.',
          '오늘부터 넌 팬텀 사 식품 부문의 정원 기록 담당이야. 그 장부는 앞으로도 네게 맡기지.'],
        memory: '도련님이 내 정원 도감을 상회 산지 기록으로 쓰신다고 하셨다. 직함이 하나 늘었다.' }
    ],
    bard: [
      { level: 40, title: '불 조절', need: s => num(s.stats.cooked) >= 12, hint: '요리 12회', progress: s => `요리 ${Math.min(12, num(s.stats.cooked))}/12`,
        reward: s => grant(s, { items: { soup: 2 } }),
        lines: ['피니, 요즘 주방에 자주 오더라. 냄비 바닥 태운 건 몇 번이었어?',
          '피니안|세 번…… 아니, 네 번이요. 수프는 자꾸 눌어붙어요.',
          '잠깐 귀 기울여 봐. 보글보글하던 게 톡, 톡 하고 들릴 때까지 줄이는 거야.',
          '피니안|톡, 톡…… 진짜 소리가 달라요!',
          '그렇지, 바로 그거야. 이번 시식회에는 네 수프도 한 그릇 올리자고.'],
        memory: '바르도 씨가 수프 끓는 소리를 들려주셨다. 보글보글하던 게 톡, 톡 하고 바뀌었다.' },
      { level: 60, title: '생선 굽는 냄새', cost: { grilled_fish: 1 }, hint: '생선구이 1개', reward: s => grant(s, { gold: 250, items: { herb_seed: 6 } }),
        lines: ['어이, 주방 문 앞까지 냄새가 나더라. 그거 연못에서 잡은 거야?',
          '피니안|네! 허브를 배 속에 넣고 구웠어요. 비린내가 덜 난다고 해서요.',
          '누가 그러던? ……아, 내가 그랬지. 어디 보자.',
          '잘 구웠네. 다음 시식상에 올릴 생선은 네가 맡아 봐.'],
        memory: '내가 구운 생선을 바르도 씨가 맛보셨다. 이제 시식상의 생선은 내 담당이다.' },
      { level: 85, title: '주방의 작은 밭', cost: { herb: 5, potato: 5 }, hint: '허브 5 · 감자 5', reward: s => grant(s, { gold: 500, items: { lunch: 3 } }),
        lines: ['피니, 주방 창밖에 손바닥만 한 땅 있지? 거기에 허브를 좀 심고 싶은데.',
          '피니안|제가 할게요! 감자도 몇 포기 심으면 바르도 씨가 바로 캐서 쓸 수 있잖아요.',
          '네가 가져온 거면 충분해. 허브 다섯 줌, 감자 다섯 알. 이걸로 시작하자고.',
          '네가 뭘 심었는지부터 보게 되더라고. 저녁에 뭘 할까 싶으면 말이야.'],
        memory: '주방 창문 밑에 작은 밭을 냈다. 바르도 씨는 저녁 메뉴를 정하기 전에 밭부터 보신다고 했다.' }
    ],
    meyrin: [
      { level: 40, title: '깨진 화분', cost: { stone: 3 }, hint: '돌 3개', reward: s => grant(s, { items: { rose_seed: 4, bread: 2 } }),
        lines: ['피니이…… 응접실 창가 화분을 또 떨어뜨렸습니다요. 이번엔 받침까지 두 동강입니다요.',
          '피니안|괜찮아요, 메이린 씨! 돌을 가져왔으니까 받침은 돌로 만들어요. 그럼 안 깨질 거예요.',
          '와, 무거워서 넘어지지도 않겠습니다요! ……아, 제가 들다가 떨어뜨리면 이번엔 바닥이 깨지는 겁니까요?',
          '피니안|그럼 그건 제가 들게요!'],
        memory: '메이린 씨가 깨뜨린 화분 받침을 돌로 새로 만들었다. 옮기는 건 내가 했다.' },
      { level: 60, title: '장미수 한 병', cost: { rosewater: 1 }, hint: '장미수 1병', reward: s => grant(s, { gold: 300 }),
        lines: ['피니, 이 병은…… 장미 향이 납니다요!',
          '피니안|장미수예요. 린넨을 개고 나서 뿌리면 좋다고 들었어요. 메이린 씨 빨래 바구니에 넣어 두세요.',
          '도련님 셔츠에서 정원 냄새가 나겠습니다요. 세바스찬 씨가 눈치채시겠습니까요?',
          '피니안|눈치채셔도 괜찮아요. 제가 기른 장미니까요!'],
        memory: '메이린 씨에게 장미수를 건넸다. 이제 저택의 린넨에서 정원 냄새가 난다.' },
      { level: 85, title: '빨래 바구니 소풍', cost: { jam: 1, bread: 2 }, hint: '딸기잼 1 · 빵 2', reward: s => grant(s, { gold: 400, items: { strawberry_seed: 6 } }),
        lines: ['피니, 오늘은 빨래가 일찍 말랐습니다요! 바구니가 비었는데…… 그냥 들고 가기는 아깝지 않습니까요?',
          '피니안|그럼 거기에 빵이랑 잼을 담아서 연못가로 가요!',
          '피니, 저게 저희 방 창문 아닙니까요? 여기선 손톱만 해 보입니다요.',
          '……잠깐, 저 창문에 걸린 게 저희가 걷어 와야 할 시트 아닙니까요?'],
        memory: '메이린 씨와 빨래 바구니에 빵과 잼을 담아 연못가로 소풍을 갔다.' }
    ],
    tanaka: [
      { level: 40, title: '온실의 온도계', need: s => !!s.flags.greenhouseRestored, hint: '온실 복구', progress: s => s.flags.greenhouseRestored ? '온실 복구 완료' : '온실 복구 전',
        reward: s => grant(s, { items: { strawberry_seed: 4 } }),
        lines: ['호호호. 피니 군, 온실 기둥에 걸린 온도계를 보셨습니까?',
          '피니안|네! 바늘이 빨간 선 근처에 있어서 무서웠어요.',
          '호호호. 빨간 선을 넘으면 창을 한 뼘 여시면 됩니다. 그것만 지키면 겨울에도 이 안은 봄과 같지요.',
          '호호호. 바깥 밭이 쉬는 계절에도 온실 밭에서는 무엇이든 기르실 수 있습니다. 철 지난 씨앗도 여기서는 잘 자랍니다.'],
        memory: '타나카 씨에게 온실 온도계 보는 법을 배웠다. 온실 밭에서는 철 지난 씨앗도 자란다.' },
      { level: 60, title: '그늘에서 말린 잎', cost: { dried_herb: 1 }, hint: '말린 허브 다발 1개', reward: s => grant(s, { gold: 250, items: { tea: 2 } }),
        lines: ['호호호. 오오, 허브를 거꾸로 매달아 말리셨군요. 잎이 바스러지지 않았습니다.',
          '피니안|타나카 씨가 가르쳐 주신 대로 그늘에서 말렸어요. 차로 끓이면 좋을 것 같아서요.',
          '호호호. 오늘 오후 차는 이것으로 하지요. 피니 군도 한 잔 하고 가십시오.',
          '호호호. 이 향을 맡으니 예전에 이 정원을 맡았던 분이 생각나는군요. 그분도 차는 늘 직접 말린 잎으로 끓였답니다.'],
        memory: '내가 말린 허브로 타나카 씨와 오후 차를 마셨다. 예전 정원사도 그렇게 차를 끓였다고 한다.' },
      { level: 85, title: '정원 수첩 두 번째 장', need: s => count(s) >= 25 && !!s.household?.tanaka?.scene, hint: '도감 25종 · 타나카의 일화 ‘낡은 정원 수첩’',
        progress: s => `도감 ${Math.min(25, count(s))}/25 · 낡은 정원 수첩 ${s.household?.tanaka?.scene ? '완료' : '미완료'}`,
        reward: s => grant(s, { gold: 500, items: { pumpkin_seed: 3 } }),
        lines: ['호호호. 피니 군, 그 낡은 정원 수첩을 다시 꺼내 보시겠습니까?',
          '피니안|마지막 장에 제 이름을 적었던 수첩이요? 앗, 뒤에 빈 장이 더 생겼어요!',
          '호호호. 제가 한 묶음 덧대 두었습니다. 올해 처음 거둔 것들을 적어 두시면 좋겠지요.',
          '피니안|그럼 붕어 그림도 넣어도 돼요? 연못에서 처음 잡은 거요!',
          '호호호. 물론입니다. 정원은 땅만이 아니니까요.'],
        memory: '타나카 씨가 정원 수첩에 새 장을 덧대 주셨다. 연못에서 잡은 붕어도 거기에 그려 넣기로 했다.' }
    ]
  };
  const count = s => Object.keys(ensure(s).collection).filter(tracked).length;
  function nextBond(s, npc) {
    const list = BONDS[npc] || [], done = num(ensure(s).bonds[npc]);
    const b = list[done];
    return b && num(s.relationships[npc]) >= b.level ? b : null;
  }

  /* ---------------- 인물 대화 선택지 ---------------- */
  const LEARN_INTRO = {
    sebastian: '피니, 차를 한 가지 더 알려 드리지요.',
    tanaka: '호호호. 피니 군, 오래 두고 먹는 법을 알려 드리지요.',
    meyrin: '피니, 저도 알려 드릴 게 있습니다요!',
    bard: '피니, 네가 가져온 재료로 딱 한 접시 나오겠어. 앞치마 두르고 이리 와 봐.'
  };
  function npcScenes(s, npc) {
    const c = ensure(s), out = [];
    const f = festivalToday(s);
    if (f && f.host === npc && !c.festivals[festivalKey(s, f)])
      out.push({ title: `축제 · ${f.name} (${festLabel(f)})`, start: () => {
        const cost = festCost(s, f);
        if (!has(s, cost)) return fail(`${f.name}에는 ${festLabel(f)}${josa(festLabel(f), '이', '가')} 필요합니다.`);
        spend(s, cost); c.festivals[festivalKey(s, f)] = s.day;
        for (const id of Object.keys(F.NPC_NAMES)) { window.GardenContent?.relBonus?.(s, id, 1); s.relationships[id] = (+s.relationships[id] || 0) + 1; }
        const got = grant(s, f.reward);
        remember(s, f.name, `${SEASONS[f.season]} ${f.day}일, ${f.name}에 ${costText(cost)}${josa(costText(cost), '을', '를')} 냈다.`);
        F.save(s);
        return ok(`${f.name} 참가 · 모두의 친밀도가 올랐습니다 · ${got}`, { lines: festLines(s, f), sceneTitle: f.name });
      } });
    const b = nextBond(s, npc);
    if (b) out.push({ title: `일화 · ${b.title}${b.cost ? ` (${costText(b.cost)})` : ''}`, start: () => {
      if (b.need && !b.need(s)) return fail(`${b.title} · ${b.progress ? b.progress(s) : b.hint}`);
      if (b.cost && !has(s, b.cost)) return fail(`${b.title}에는 ${costText(b.cost)}${josa(costText(b.cost), '이', '가')} 필요합니다.`);
      spend(s, b.cost); c.bonds[npc] = num(c.bonds[npc]) + 1;
      const got = b.reward(s);
      remember(s, `${F.NPC_NAMES[npc]} · ${b.title}`, b.memory);
      F.save(s);
      return ok(`일화 · ${b.title}${got ? ' · ' + got : ''}`, { lines: b.lines, sceneTitle: b.title });
    } });
    const teach = TEACHERS[npc] ? learnable(s, npc) : [];
    if (teach.length) out.push({ title: `새 조리법 배우기`, start: () => {
      const now = learnable(s, npc).sort((a, b) => a.learn.heart - b.learn.heart).slice(0, 1); if (!now.length) return fail('지금 배울 조리법이 없습니다.');
      for (const r of now) c.recipes[r.id] = s.day;
      remember(s, `${TEACHERS[npc]} 씨에게 배운 조리법`, now.map(r => r.name).join(', '));
      F.save(s);
      return ok(`조리법 습득 · ${now.map(r => r.name).join(', ')}`, { lines: [LEARN_INTRO[npc], ...now.map(r => r.learn.line)], sceneTitle: '새 조리법' });
    } });
    if (npc === 'tanaka' && !c.rod && F.opened(s) && !(s.tutorial?.enabled === true && !s.tutorial?.seen?.fishing)) out.push({ title: '낚싯대 빌리기', start: () => {
      c.rod = s.day; F.save(s);
      return ok('낚싯대를 받았습니다. 뒤뜰 연못과 뒷숲 연못에서 X로 낚시할 수 있습니다.', { sceneTitle: '연못의 낚싯대', lines: [
        '호호호. 피니 군, 연못을 자주 들여다보시더군요.',
        '피니안|물고기가 엄청 커요! 비단 같은 무늬가 있는 것도 봤어요.',
        '호호호. 그게 비단잉어지요. 창고에 있는 낚싯대를 가져가세요. 바르도 군이 반길 겁니다.',
        '호호호. 뒷숲 연못에도 가 보세요. 비가 오거나 해가 지면 다른 녀석들이 올라온답니다.'] });
    } });
    for (const x of EXT) out.push(...(x.scenes?.(s, npc) || []));
    return out;
  }

  /* ---------------- 채집물 ---------------- */
  const FORAGE = [['wild_greens', 'violet'], ['raspberry', 'mint'], ['chestnut', 'mushroom'], ['holly', 'pinecone']];
  const hash = (...parts) => { let h = 2166136261; for (const ch of parts.join('|')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const gather = F.gather;
  F.gather = (s, objectId, mapId = s.mapId) => {
    const r = gather(s, objectId, mapId);
    if (!r.ok || (mapId !== 'woods' && mapId !== 'camp')) return r;
    const roll = hash(s.day, mapId, objectId);
    if (roll % 100 >= 55) return r;
    const pick = FORAGE[season(s).index][(roll >>> 8) % 2];
    if (!F.addItem(s, pick)) return r;
    F.save(s);
    return { ...r, text: `${r.text} 근처에서 ${I[pick].name}${josa(I[pick].name, '을', '를')} 발견했습니다.`, forage: pick };
  };

  /* ---------------- 낚시 ---------------- */
  // [물고기, 장소, 계절 목록(null=사계절), 조건, 가중치, 난이도 1~3]
  const FISH = [
    ['crucian', 'garden', null, null, 50, 1], ['carp', 'garden', null, null, 25, 2], ['koi', 'garden', [0, 1], null, 6, 3],
    ['loach', 'woods', null, null, 35, 1], ['trout', 'woods', [0, 2, 3], null, 30, 2], ['perch', 'woods', [1], null, 30, 1],
    ['catfish', 'woods', null, s => s.weather === 'rain', 18, 3], ['eel', 'woods', null, s => s.minutes >= 1080, 14, 3]
  ];
  F.MAPS.garden.objects.push({ id: 'pondFishing', kind: 'inspect', fishing: 'garden', x: 28.68, y: 18.85, label: '연못 · 낚시' });
  F.MAPS.woods.objects.push({ id: 'woodsFishing', kind: 'inspect', fishing: 'woods', x: 8.05, y: 8.6, label: '숲 연못 · 낚시' });
  function cast(s, spot) {
    const c = ensure(s);
    if (!c.rod) return fail('낚싯대가 없습니다. 타나카 씨에게 이야기해 보세요.');
    if (s.minutes > 1410) return fail('너무 늦었습니다. 침대로 돌아가 쉬세요.');
    const cost = window.GardenContent?.growth?.fishRp(s) ?? F.FISH_RP;
    const pool = FISH.filter(([, at, seasons, cond]) => at === spot && (!seasons || seasons.includes(season(s).index)) && (!cond || cond(s)));
    const fog = F.hooks.sky?.(s.day, s) === 'fog';
    const w = f => f[4] * (window.GardenContent?.growth?.fishWeight?.(s, f[5]) || 1) * (fog && f[5] >= 3 ? 1.8 : 1);   // 대어 감각: 어려운 물고기 가중치 ×2
    let roll = Math.random() * pool.reduce((n, f) => n + w(f), 0), pick = pool[0];
    for (const f of pool) { roll -= w(f); if (roll <= 0) { pick = f; break; } }
    if (!F.payRP(s, cost)) return fail('낚시할 기력이 부족합니다. 음식을 먹거나 쉬어 주세요.');
    return ok('', { fish: pick[0], difficulty: pick[5] });
  }
  function reel(s, fish, success) {
    if (!success) { F.save(s); return fail('놓쳤습니다! 다시 던져 보세요.'); }
    if (!F.stow(s, fish)) { F.save(s); return fail('가방이 가득 차서 물고기를 놓아주었습니다.'); }
    const extra = EXT.map(x => x.caught?.(s, fish) || '').join('');
    const c = ensure(s); c.fishLog[fish] = num(c.fishLog[fish]) + 1;
    F.save(s);   // 숙련은 growth.js가 낚시로 쌓는다
    return ok(`${I[fish].name}${josa(I[fish].name, '을', '를')} 낚았습니다!${extra}`, { item: fish });
  }
  let fishing = null;
  window.addEventListener?.('finny-pause', ({detail}) => {
    const f = fishing;
    if (!f) return;
    if (detail) { cancelAnimationFrame(f.raf); f.hold = false; f.pausedAt = performance.now(); }
    else if (f.pausedAt != null) {
      const now = performance.now();
      for (const k of ['biteAt','biteEnd','nextDart']) if (Number.isFinite(f[k])) f[k] += now - f.pausedAt;
      f.last = now; f.pausedAt = null; f.raf = requestAnimationFrame(f.step);
    }
  });
  // 낚시: 찌가 물릴 때까지 기다렸다가(!) 낚아채고, 막대를 들어 올려 물고기를 초록 칸 안에 붙잡아 둔다.
  // 스페이스·X·클릭을 누르고 있으면 초록 칸이 올라가고, 떼면 내려간다. 오른쪽 게이지가 차면 낚인다.
  function fishingUI(box, s, spot, onDone) {
    stopFishing();
    const c = cast(s, spot);
    if (!c.ok) { onDone(c); return false; }
    const d = c.difficulty, rod = ensure(s).rodLevel ? 12 : 0;   // 기본 칸을 좁히고 낚싯대 개량의 몫을 키웠다(전: 42·34·28에 +6)
    const barH = [32, 25, 19][d - 1] + rod + (window.GardenContent?.growth?.fishBar?.(s) || 0), dart = [2.1, 1.5, 1.05][d - 1], swim = [20, 32, 46][d - 1];
    box.innerHTML = `<div class="fishing-game fg2">
      <div class="fg-water">
        <div class="fg-scene"><div class="fg-float"></div><div class="fg-ripple"></div><b class="fg-bang">!</b></div>
        <div class="fg-meter" aria-hidden="true"><div class="fg-bar"></div><div class="fg-fish">${window.itemIcon ? window.itemIcon(c.fish) : (I[c.fish]?.icon || '🐟')}</div></div>
        <div class="fg-gauge" aria-hidden="true"><i></i></div><span class="fg-glabel" aria-hidden="true">잡는 힘</span>
      </div>
      <div class="fg-side"><ol class="fg-steps" aria-hidden="true"><li>기다리기</li><li>낚아채기</li><li>버티기</li></ol><p class="fishing-hint fg-say">찌를 던졌습니다. 입질을 기다리세요…</p>
        <div class="fg-keys"><kbd>Space</kbd><kbd>X</kbd><span class="fg-keytext">찌에 <b>!</b>가 뜨면 누르세요</span></div>
        <div class="fishing-row"><button class="primary fg-btn" data-fish-hook="1">낚아채기</button><span class="progress-copy">기력 −${(window.GardenContent?.growth?.fishRp(s) ?? F.FISH_RP)} · 난이도 ${'★'.repeat(d)}</span></div></div></div>`;
    const $ = q => box.querySelector(q), say = $('.fg-say'), barEl = $('.fg-bar'), fishEl = $('.fg-fish'), gauge = $('.fg-gauge i'), root = $('.fg2'), btn = $('.fg-btn');
    barEl.style.height = barH + '%';
    fishing = { phase: 'wait', biteAt: performance.now() + 1200 + Math.random() * 2600, last: performance.now(), done: false, fish: c.fish, s, onDone, raf: 0,
      bar: 10, v: 0, hold: false, fy: 30, ft: 30, nextDart: 0, prog: .38, clean: true, d };
    pose = { face: s.player.face === 'left' ? 'left' : 'right', stage: 0, t0: performance.now(), mapId: s.mapId };
    // 손맛: 물방울·반짝이·흔들림·효과음
    const sfx = t => window.finnySfx?.(t), water = $('.fg-water');
    const burst = (n, cls, x, y, spread = 60) => { for (let i = 0; i < n; i++) { const p = document.createElement('i'); p.className = 'fg-p ' + cls; const a = Math.random() * Math.PI * 2, r = spread * (.4 + Math.random() * .6);
      p.style.cssText = `left:${x}%;top:${y}%;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 20}px;animation-delay:${Math.random() * 60}ms`; water.append(p); setTimeout(() => p.remove(), 800); } };
    const kick = cls => { root.classList.remove(cls); void root.offsetWidth; root.classList.add(cls); };
    const end = success => { const f = fishing; if (!f || f.done) return; f.done = true; cancelAnimationFrame(f.raf); cleanup();
      if (pose) { pose.stage = 2; pose.t0 = performance.now(); pose.caught = success; const p = pose; setTimeout(() => { if (pose === p) pose = null; }, 1100); }
      const finish = () => { const r = reel(f.s, f.fish, success);
        if (success && f.clean && r.ok) { F.gainSkill(f.s, 'fishing', 5); r.text += ' 완벽하게 낚았습니다!'; }
        f.onDone(r); if (fishing === f) fishing = null; };
      if (success) { sfx('catch'); root.classList.add('caught'); burst(26, 'star', 50, 45, 110); burst(14, 'drop', 50, 50, 80); setTimeout(finish, 850); }
      else { sfx('snap'); kick('lost'); setTimeout(finish, 450); } };
    const step = t => {
      const f = fishing; if (!f || f.done) return;
      if (window.finnyPaused) return;
      const dt = Math.min(.05, (t - f.last) / 1000); f.last = t;
      if (f.phase === 'wait') { if (t >= f.biteAt) { f.phase = 'bite'; f.biteEnd = t + 1500; root.classList.add('bite'); say.textContent = '입질! 지금 낚아채세요!'; sfx('bite'); burst(6, 'drop', 50, 48, 36); } }
      else if (f.phase === 'bite') { if (t > f.biteEnd) { say.textContent = '물고기가 미끼만 먹고 달아났습니다.'; return end(false); } }
      else if (f.phase === 'reel') {
        // 초록 칸: 누르면 위로 힘을 받고, 떼면 가라앉는다. 바닥과 천장에서 튕긴다.
        f.v += (f.hold ? 125 : -95) * dt; f.v = Math.max(-75, Math.min(75, f.v)); f.bar += f.v * dt;
        if (f.bar < 0) { f.bar = 0; f.v = -f.v * .35; } if (f.bar > 100 - barH) { f.bar = 100 - barH; f.v = -f.v * .3; }
        // 물고기: 난이도만큼 자주, 멀리 튄다.
        if (t > f.nextDart) { f.ft = Math.max(3, Math.min(92, f.fy + (Math.random() - .5) * swim * 2)); f.nextDart = t + (dart * (.5 + Math.random())) * 1000; }
        f.fy += (f.ft - f.fy) * Math.min(1, dt * (1.5 + d * .6));
        const inside = f.fy >= f.bar - 4 && f.fy <= f.bar + barH + 4;
        f.prog += (inside ? .34 * (window.GardenContent?.growth?.fishFill?.(f.s) || 1) : -.15 - .03 * d) * dt; if (!inside) f.clean = false;
        if (inside) { sfx('reel'); if (Math.random() < dt * 9) { const sp = document.createElement('i'); sp.className = 'fg-p spark'; sp.style.cssText = `left:${40 + Math.random() * 20}%;bottom:${f.fy}%;--dx:${(Math.random() - .5) * 50}px;--dy:${-20 - Math.random() * 30}px`; $('.fg-meter').append(sp); setTimeout(() => sp.remove(), 700); } }
        else sfx('reelbad');
        root.classList.toggle('strain', !inside); root.classList.toggle('good', inside);
        barEl.style.bottom = f.bar + '%'; barEl.classList.toggle('on', inside); fishEl.style.bottom = f.fy + '%'; fishEl.classList.toggle('wiggle', !inside);
        gauge.style.height = Math.max(0, Math.min(1, f.prog)) * 100 + '%'; gauge.style.background = f.prog > .66 ? '#6cc36a' : f.prog > .33 ? '#f2c14e' : '#e2735f';
        if (f.prog >= 1) { say.textContent = '낚았다!'; return end(true); }
        if (f.prog <= 0) { say.textContent = '줄이 풀렸습니다…'; return end(false); }
      }
      f.raf = requestAnimationFrame(step);
    };
    const press = () => { const f = fishing; if (!f || f.done) return;
      kick('tap');
      if (f.phase === 'wait') { sfx('plop'); burst(5, 'drop', 50, 50, 30); say.textContent = '아직이에요! 찌에 「!」가 뜰 때까지 기다리세요.'; f.biteAt += 600; return; }
      if (f.phase === 'bite') { sfx('splash'); burst(22, 'drop', 50, 46, 90); kick('strike'); f.phase = 'reel'; root.classList.remove('bite'); root.classList.add('reeling'); pose.stage = 1; say.textContent = '물고기를 초록 칸 안에 붙잡아 두세요!'; btn.textContent = '누르고 있기'; const kt = $('.fg-keytext'); if (kt) kt.innerHTML = '<b>누르고 있으면</b> 초록 칸이 올라가고, 떼면 내려갑니다'; }
      f.hold = true; };
    const release = () => { if (fishing) fishing.hold = false; };
    const keyUp = e => { if (['Space', 'KeyX', 'KeyC', 'Enter'].includes(e.code)) release(); };
    const cleanup = () => { removeEventListener('keyup', keyUp); removeEventListener('pointerup', release); removeEventListener('blur', release); };
    addEventListener('keyup', keyUp); addEventListener('pointerup', release); addEventListener('blur', release);
    btn.addEventListener('pointerdown', e => { e.preventDefault(); press(); });
    $('.fg-water').addEventListener('pointerdown', e => { e.preventDefault(); press(); });
    fishing.press = press; fishing.cleanup = cleanup; fishing.step = step;
    fishing.raf = requestAnimationFrame(step);
    return true;
  }
  function hook() { fishing?.press?.(); }
  function stopFishing() { if (fishing) { cancelAnimationFrame(fishing.raf); fishing.cleanup?.(); fishing = null; } pose = null; }
  let pose = null;
  // 렌더러가 피니안을 그릴 때 묻는다: 낚시 중이면 finnian-fishing.webp의 칸 번호(0~5)를 돌려준다.
  function fishFrame(now = performance.now()) {
    if (!pose) return null;
    const stage = pose.stage === 2 ? 2 : now - pose.t0 < 450 ? 0 : 1;
    return { index: (pose.face === 'left' ? 3 : 0) + stage, stage, face: pose.face, image: img('finnian-fishing.webp') };
  }

  /* ---------------- 목장 ---------------- */
  const ANIMALS = {
    hen: { name: '닭', home: 'coop', price: 200, max: 4, product: 'egg', large: 'large_egg', names: ['단추', '버터', '콩알', '깃털'] },
    cow: { name: '젖소', home: 'barn', price: 600, max: 2, product: 'milk', large: 'large_milk', names: ['구름', '크림'] }
  };
  const BUILDINGS = {
    coop: { name: '닭장', price: 400, cost: { timber: 12, stone: 8 }, unlock: s => !!s.quests.orchardStart || !!window.GardenTutorial?.lessonSeen?.(s, 'ranch'), goal: '스네이크의 목장 일 듣기 또는 과수원 시작 업무 완료',
      desc: '닭을 최대 4마리 기릅니다. 먹이를 준 다음 날 아침에 달걀을 거둡니다.' },
    barn: { name: '외양간', price: 800, cost: { timber: 20, stone: 12, iron: 4 }, unlock: s => !!ensure(s).ranch.coop && ensure(s).ranch.animals.filter(a => a.kind === 'hen').length >= 2,
      goal: '닭장 완성 · 닭 2마리', desc: '젖소를 최대 2마리 기릅니다. 먹이를 준 다음 날 아침에 우유를 짭니다.' }
  };
  // 닭장과 외양간은 뒤뜰 남동쪽 목장에 놓인다. 건물과 그림자는 정원 렌더러가 같은 충돌 영역을 기준으로 그린다.
  const T = 48;
  const SITES = {
    coop: { solid: [25.1, 30.65, 2.8, 1.3], door: [26.5, 32.6], pen: [24.2, 33.5, 28.9, 36.8], troughs: [25.15, 29.05], straw: 29.35 },
    barn: { solid: [31.9, 30.45, 4.4, 1.6], door: [34.1, 32.6], pen: [31.6, 33.5, 37.0, 37.1], troughs: [31.55, 33.25], straw: 32.4 }
  };
  const garden = F.MAPS.garden;
  const ranchSolids = {}, ranchDoors = {};
  for (const [id, site] of Object.entries(SITES)) {
    const [x, y, w, h] = site.solid;
    ranchSolids[id] = [{ x, y, w, h, kind: 'ranch', ranch: id },
      ...site.troughs.map(cx => ({ x: cx - .62, y: site.pen[1] + .54, w: 1.24, h: .4, kind: 'trough' }))];
    ranchDoors[id] = { id: id + 'Door', kind: 'inspect', live: true, ranchHouse: id, x: site.door[0], y: site.door[1], label: id === 'coop' ? '닭장 · 돌보기' : '외양간 · 돌보기' };
  }
  let animalObjects = [];
  function syncRanchMap(r) {
    let changed=false;
    for (const id of Object.keys(SITES)) {
      const want = !!r[id], doorAt = garden.objects.indexOf(ranchDoors[id]);
      for (const solid of ranchSolids[id]) {
        const i = garden.solids.indexOf(solid);
        if (want === (i >= 0)) continue;
        if (want) garden.solids.push(solid);
        else garden.solids.splice(i, 1);
        changed = true;
      }
      if (want && doorAt < 0) garden.objects.push(ranchDoors[id]);
      if (!want && doorAt >= 0) garden.objects.splice(doorAt, 1);
    }
    if (changed) { F.invalidateCollision(garden); window.GardenScene?.reset?.('garden'); }
    for (const o of animalObjects) { const i = garden.objects.indexOf(o); if (i >= 0) garden.objects.splice(i, 1); }
    animalObjects = r.animals.map((a, i) => animalObject(a, i));
    garden.objects.push(...animalObjects);
  }
  // 동물은 시간에 따라 우리 안을 오가다가 멈춰 앉거나 풀을 뜯는다. 위치는 시간만으로 정해져 저장되지 않는다.
  const rnd = (...k) => (hash(...k) % 10000) / 10000;
  function animalPose(a, i, now = performance.now()) {
    const ext = window.GardenRanch?.pose?.(a, i, now); if (ext) return ext;   // 3단계: 방목·귀가·성격(ranch-plus.js)
    const site = SITES[ANIMALS[a.kind].home], [x0, y0, x1, y1] = site.pen, t = now / 1000 + i * 3.7, seg = Math.floor(t / 8), local = t - seg * 8;
    const at = k => ({ x: x0 + rnd(a.name, k, 'x') * (x1 - x0), y: y0 + rnd(a.name, k, 'y') * (y1 - y0) });
    const A = at(seg), B = at(seg + 1), dx = B.x - A.x, dy = B.y - A.y;
    const face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    const dir = { down: 0, up: 1, left: 2, right: 3 }[face];
    if (local < 5) { const k = local / 5; return { x: A.x + dx * k, y: A.y + dy * k, frame: dir * 2 + (Math.floor(now / 260) % 2), face }; }
    return { x: B.x, y: B.y, frame: 8 + dir, face };
  }
  function animalObject(a, i) {
    const o = { id: 'animal' + i, kind: 'inspect', live: true, animal: i, label: `${ANIMALS[a.kind].name} ‘${a.name}’ · 쓰다듬기` };
    Object.defineProperty(o, 'x', { enumerable: true, get: () => animalPose(a, i).x });
    Object.defineProperty(o, 'y', { enumerable: true, get: () => animalPose(a, i).y });
    return o;
  }
  const atHome = s => s.mapId === 'garden' || !!F.MAPS[s.mapId]?.interior;
  const RANCH_API = { SITES, BUILDINGS, garden, syncRanchMap: r => syncRanchMap(r), animalPose: (a, i, now) => animalPose(a, i, now), cell, img: n => img(n) };   // ranch-plus.js가 쓴다
  function ranchAct(s, key, arg) {
    const c = ensure(s), r = c.ranch;
    if (!atHome(s)) return fail('저택이나 뒤뜰로 돌아오세요.');
    if (key === 'build') {
      const b = BUILDINGS[arg]; if (!b) return fail('알 수 없는 시설입니다.');
      if (r[arg]) return fail('이미 지었습니다.');
      if (!b.unlock(s)) return fail(`${b.name} 조건 · ${b.goal}`);
      if (s.gold < b.price || !has(s, b.cost)) return fail(`${coin(b.price)} · ${costText(b.cost)}${josa(costText(b.cost), '이', '가')} 필요합니다.`);
      s.gold -= b.price; spend(s, b.cost); r[arg] = s.day; syncRanchMap(r);
      if (s.mapId === 'garden' && !F.canStand('garden', s.player.x, s.player.y)) { s.player.x = SITES[arg].door[0] * T; s.player.y = (SITES[arg].door[1] + .6) * T; }
      remember(s, `${b.name} 완성`, `${b.name}${josa(b.name, '을', '를')} 지었다. 뒤뜰 남동쪽 목장에 있다.`); F.save(s);
      return ok(`${b.name}${josa(b.name, '을', '를')} 지었습니다.`);
    }
    if (key === 'buy') {
      const a = ANIMALS[arg]; if (!a) return fail('알 수 없는 동물입니다.');
      if (!r[a.home]) return fail(`${BUILDINGS[a.home].name}${josa(BUILDINGS[a.home].name, '을', '를')} 먼저 지어 주세요.`);
      const mine = r.animals.filter(x => x.kind === arg);
      if (mine.length >= a.max) return fail(`${BUILDINGS[a.home].name}이 가득 찼습니다.`);
      if (s.gold < a.price) return fail(`예산이 부족합니다. ${coinJosa(a.price,'이','가')} 필요해요.`);
      s.gold -= a.price;
      const name = a.names.find(n => !r.animals.some(x => x.name === n)) || a.name + (mine.length + 1);
      r.animals.push({ kind: arg, name, love: 10, fedDay: 0, pettedDay: 0, since: s.day }); syncRanchMap(r); F.save(s);
      return ok(`${a.name} ‘${name}’${josa(name, '이', '가')} 들어왔습니다.`);
    }
    if (key === 'feed') {
      const hungry = r.animals.filter(a => a.fedDay !== s.day);
      if (!hungry.length) return fail('오늘은 모두 먹이를 먹었습니다.');
      const need = hungry.length;
      if (num(s.inventory.fiber) < need) return fail(`먹이로 쓸 식물 섬유가 ${need}개 필요합니다.`);
      F.removeItem(s, 'fiber', need); hungry.forEach(a => { a.fedDay = s.day; a.full = Math.min(100, num(a.full) + 50); }); F.save(s);
      return ok(`${need}마리에게 먹이를 주었습니다. 식물 섬유 −${need}`);
    }
    if (key === 'pet') {
      const a = r.animals[num(arg)]; if (!a) return fail('동물을 찾을 수 없습니다.');
      if (a.pettedDay === s.day) return fail(`오늘은 이미 ‘${a.name}’${josa(a.name, '을', '를')} 쓰다듬었습니다.`);
      a.pettedDay = s.day; a.love = Math.min(100, num(a.love) + 5); F.save(s); hearts.push({ i: num(arg), t: performance.now() });
      return ok(`‘${a.name}’${josa(a.name, '이', '가')} 기분 좋아 보입니다. 애정 +5`);
    }
    return fail('알 수 없는 동작입니다.');
  }
  const hearts = [];
  const sleep = F.sleep;
  F.sleep = s => {
    const c = ensure(s), yesterday = s.day, notes0 = [];
    window.GardenRanch?.beforeSleep?.(s);   // 어제 날씨·방목 시간 기록
    const r = sleep(s);
    const got = {}, hungry = [];
    const ranchExt = window.GardenRanch?.overnight;   // 3단계: 개체별 포만·행복·건강·품질·번식(ranch-plus.js)
    if (ranchExt) ranchExt(s, yesterday, notes0);
    else for (const a of c.ranch.animals) {
      if (a.fedDay === yesterday) {
        const id = num(a.love) >= 60 ? ANIMALS[a.kind].large : ANIMALS[a.kind].product;
        a.fedN = num(a.fedN) + 1; if (a.fedN % (ANIMALS[a.kind].every || 1) === 0) got[id] = num(got[id]) + 1; a.love = Math.min(100, num(a.love) + 1);
      } else { a.love = Math.max(0, num(a.love) - 3); hungry.push(a.name); }
    }
    const notes = notes0;
    if (r.shipBonus) notes.push(`출하 대금에 품종 보너스 ${window.coin(r.shipBonus)}을 포함했습니다.`);
    if (Object.keys(got).length) { const d = F.receiveItems(s, got); notes.push(`목장 산물을 거뒀습니다 · ${F.inventoryText(got)}.${d.text ? ' ' + d.text : ''}`); }
    if (hungry.length) notes.push(`먹이를 받지 못한 ${hungry.join(', ')}의 애정이 줄었습니다.`);
    const f = festivalToday(s); if (f) notes.push(`오늘은 「${f.name}」 날입니다. ${F.NPC_NAMES[f.host]}에게 ${festLabel(f)}${josa(festLabel(f), '을', '를')} 가져가 보세요.`);
    for (const id of Object.keys(BIRTHDAYS)) if (birthdayToday(s, id)) notes.push(`오늘은 ${F.NPC_NAMES[id]}의 생일입니다. 주간 한도와 관계없이 오늘 한 번 선물할 수 있습니다. 친밀도 변화는 평소의 ${BIRTHDAY_MULTIPLIER}배입니다.`);
    for (const x of EXT) x.sleep?.(s, notes, yesterday);
    const d = season(s);
    if (d.day === 1) notes.push(`${d.name}이 시작되었습니다. 씨앗 창고에 ${d.name} 작물이 들어왔습니다.`);
    if (notes.length) { F.save(s); return { ...r, text: r.text + ' ' + notes.join(' '), notes }; }
    return { ...r, notes };
  };

  /* ---------------- 월드 그리기 ---------------- */
  // renderer-b가 깊이 정렬에 섞어 그린다. 좌표는 월드 픽셀, draw(c)는 billboard 안에서 호출된다.
  function cell(c, im, cols, rows, index, x, y, height, footY = 1) {
    const cw = im.naturalWidth / cols, ch = im.naturalHeight / rows, sc = height / ch;
    c.drawImage(im, (index % cols) * cw, Math.floor(index / cols) * ch, cw, ch, x - cw * sc / 2, y - ch * sc * footY, cw * sc, ch * sc);
  }
  // 젖소 그림자는 현재 보행 위치를 따른다.
  function worldShadows(s, map, now = performance.now()) {
    if (map.id !== 'garden') return [];
    const out = [], r = ensure(s).ranch;
    r.animals.forEach((a, i) => { if (a.kind === 'cow') { const p = animalPose(a, i, now); if (p.hidden) return; out.push({ actor: true, id: 'cow', x: p.x * T, y: p.y * T }); } });
    return out;
  }
  function worldLayers(s, map, now = performance.now()) {
    const out = [], c0 = ensure(s);
    if (map.id === 'garden') {
      c0.ranch.animals.forEach((a, i) => {
        const p = animalPose(a, i, now);
        if (p.hidden) return;
        if (window.GardenRanch?.draw) { out.push({ x: p.x * T, y: p.y * T, draw: c => window.GardenRanch.draw(c, a, i, p, now) }); return; }
        if (ANIMALS[a.kind].draw) { out.push({ x: p.x * T, y: p.y * T, draw: c => ANIMALS[a.kind].draw(c, p.x * T, p.y * T, p, now) }); return; }
        const im = img(a.kind + '.webp'); if (!im) return;
        const h = ANIMALS[a.kind].h || (a.kind === 'cow' ? 74 : a.kind === 'sheep' ? 46 : 34), heart = hearts.find(e => e.i === i && now - e.t < 1400);
        out.push({ x: p.x * T, y: p.y * T, draw: c => {
          c.save(); c.globalAlpha = .22; c.fillStyle = '#2d3b22'; c.beginPath(); c.ellipse(p.x * T, p.y * T, h * .38, h * .12, 0, 0, Math.PI * 2); c.fill(); c.restore();
          c.imageSmoothingEnabled = false; cell(c, im, 4, 3, p.frame, p.x * T, p.y * T, h * 256 / (a.kind === 'cow' ? 190 : 213), 241 / 256);
          if (heart) { const k = (now - heart.t) / 1400; c.save(); c.globalAlpha = 1 - k; c.fillStyle = '#e2596e'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText('♥', p.x * T, p.y * T - h - 6 - k * 16); c.restore(); }
        } });
      });
      const f = festivalToday(s), decor = f && DECOR[f.id] && !c0.festivals[festivalKey(s, f)] ? img(DECOR[f.id]) : null;
      if (decor) { const [dx, dy] = decorSpot(s); out.push({ x: dx * T, y: dy * T, draw: c => { c.imageSmoothingEnabled = false; c.drawImage(decor, dx * T - 30, dy * T - 52 - 14, 60, 60); } }); }
    }
    const ff = fishFrame(now);
    if (ff && pose.mapId === map.id && ff.stage !== 0) {
      const dir = pose.face === 'left' ? -1 : 1, bx = s.player.x + dir * 1.36 * T, by = s.player.y - .42 * T, bob = img('bobber.webp'), rip = img('ripple.webp');
      const k = Math.floor(now / 220) % 3, pulling = pose.stage === 2;
      out.push({ x: bx, y: by, draw: c => {
        c.imageSmoothingEnabled = false;
        if (rip) cell(c, rip, 3, 1, pulling ? 2 : k, bx, by + 3, 22, .6);
        if (bob && !pulling) cell(c, bob, 3, 1, k === 2 ? 1 : k, bx, by, 17, .8);
        if (bob && pulling) cell(c, bob, 3, 1, 2, bx, by, 17, .8);
      } });
    }
    for (const x of EXT) out.push(...(x.layers?.(s, map, now) || []));
    return out;
  }

  /* ---------------- 일지 화면 ---------------- */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const BOOK_TIERS = [
    { n: 10, reward: { gold: 200, items: { bread: 3 } } },
    { n: 20, reward: { gold: 400, items: { lunch: 2, strawberry_seed: 5 } } },
    { n: 35, reward: { gold: 800, items: { white_strawberry_seed: 4 } } },
    { n: 50, reward: { gold: 1500, items: { pumpkin_seed: 5, rose_seed: 8 } } },
    { n: 80, reward: { gold: 2400, items: { fertilizer: 6 } } },
    { n: 120, reward: { gold: 3600, items: { sprinkler: 4 } } },
    { n: 160, reward: { gold: 5400, items: { truffle: 3, honey: 3 } } },
    { n: 200, reward: { gold: 8000, items: { fertilizer: 15 } } }
  ];
  // 갈래마다 모두 모으면 받는 보상
  const BOOK_SETS = { crop: [3000, { fertilizer: 10 }], forage: [1500, { honey: 4 }], fish: [3000, { amber: 2 }], animal: [2000, { large_egg: 4 }], food: [4000, { winter_stew: 3 }], goods: [2000, { old_coin: 2 }] };
  const BOOK_GROUPS = [['crop', '작물'], ['forage', '채집물'], ['fish', '물고기'], ['animal', '목장'], ['food', '요리'], ['goods', '가공품']];
  function bookTab(s, icon) {
    const c = ensure(s), total = Object.keys(I).filter(tracked).length, n = count(s);
    const tiers = BOOK_TIERS.map((t, i) => {
      const claimed = !!c.book[t.n], ready = n >= t.n && !claimed;
      return `<div class="list-card ${claimed ? 'completed' : ''}"><div class="row"><h3>${t.n}종 기록</h3><span class="tag ${claimed ? 'complete' : ''}">${claimed ? '받음' : ready ? '받을 수 있음' : `${Math.min(n, t.n)}/${t.n}`}</span></div>
        <p>${window.priceTag(t.reward.gold)} · ${F.inventoryText(t.reward.items)}</p>${ready ? `<button class="small-btn" data-content="book:${t.n}">보상 받기</button>` : ''}</div>`;
    }).join('');
    const pages=[], menu=[];
    const cover={crop:'turnip',forage:'mushroom',fish:'crucian',animal:'egg',food:'bread',goods:'cheese'};
    for(const [type,label] of BOOK_GROUPS){
      const ids=Object.keys(I).filter(id=>tracked(id)&&I[id].type===type);
      const got=ids.filter(id=>c.collection[id]).length, full=ids.length&&got===ids.length;
      const prize=BOOK_SETS[type],done=!!c.book['set_'+type];
      menu.push(`<button data-leaf-tab="${type}" aria-pressed="${!menu.length}">${icon(cover[type])}<b>${label}</b><small>${got}/${ids.length}</small></button>`);
      // Preserve the item order within each group, putting discovered items first.
      ids.sort((a,b)=>Number(!!c.collection[b])-Number(!!c.collection[a]));
      const entries=ids.map(id=>c.collection[id]
        ? `<div title="${esc(I[id].description||'')}">${icon(id)}<b>${esc(I[id].name)}</b><small>${c.collection[id]}일째${EXT.map(x=>x.bookExtra?.(s,id)||'').join('')}</small></div>`
        : `<div class="unknown"><b>?</b><small>${EXT.map(x=>x.bookHint?.(s,id)||'').join('')||'미기록'}</small></div>`).join('');
      pages.push(`<section data-leaf-body="${type}" ${pages.length?'hidden':''}><div class="fp-prize">${prize?(done?'완성 보상 받음':`완성 보상 · ${coin(prize[0])} · ${F.inventoryText(prize[1])}${full?`<button class="fp-btn" data-content="bookset:${type}">받기</button>`:''}`):''}</div><div class="fp-items">${entries}</div></section>`);
    }
    const ready=BOOK_TIERS.filter(t=>n>=t.n&&!c.book[t.n]).length;
    return `<div class="fp fp-index" data-folio><div class="fp-cover"><div><h3>정원 도감</h3><b>${n}</b> / ${total}종<div class="fp-line"><i style="width:${100*n/total}%"></i></div></div>
      <button class="fp-btn warm" data-leaf-tab="prizes" aria-pressed="false">수집 보상${ready?' · '+ready:''}</button></div>
      <div class="fp-catalog"><nav class="fp-shelf">${menu.join('')}</nav><div>${pages.join('')}<section class="fp-rewards" data-leaf-body="prizes" hidden>${tiers}</section></div></div></div>`;
  }
  // 달력: 오늘 카드 → 한 달 격자(점으로 표시) → 다가오는 일정 목록.
  function calendarTab(s,icon=()=> '') {
    const d = season(s), skyName = { rain: '비', storm: '폭풍', snow: '눈', wind: '바람', fog: '안개', clear: '맑음' }, skyNote = { rain: '밭에 물을 주지 않아도 됩니다', storm: '밭에 물을 주지 않아도 됩니다', snow: '물뿌리개를 챙기세요', wind: '채집물이 하나씩 더', fog: '귀한 물고기가 잘 물립니다' }, strip = h => String(h || '').replace(/<[^>]+>/g, '').trim();
    const eventsOn = day => {                      // day: 이번 계절의 1~28일
      const abs = s.day + day - d.day, list = [];
      const f = FESTIVALS.find(x => x.season === d.index && x.day === day);
      if (f) list.push({ kind: 'fest', title: f.name, note: '' });
      for (const [id, b] of Object.entries(BIRTHDAYS)) if (b[0] === d.index && b[1] === day) list.push({ kind: 'bday', title: `${F.NPC_NAMES[id]} 생일`, note: '' });
      if (F.opened(s) && ((d.year - 1) * 112 + d.index * 28 + day) % 7 === 0) list.push({ kind: 'taste', title: '시식회', note: '주방의 바르도' });
      for (const x of EXT) { const t = strip(x.dayMarks?.(s, abs)); if (t) list.push({ kind: 'guest', title: `${t} 방문`, note: '저택에 손님이 옵니다' }); }
      // 날씨는 달력 칸에 표시하지 않는다(오늘 날씨는 머리 부분에 나온다).
      return list;
    };
    const days = Array.from({ length: 28 }, (_, k) => ({ day: k + 1, events: eventsOn(k + 1) }));
    const label = { fest: '축제', bday: '생일', taste: '시식회', guest: '손님' };
    const glyph={fest:'✿',bday:'♥',taste:'◆',guest:'♣',rain:'☂'};
    const sky = F.hooks.sky ? F.hooks.sky(s.day,s) : (s.weather==='rain'?'rain':'clear');
    const events=days.flatMap(({day,events})=>events.map(e=>({...e,day})));
    const list=items=>items.map(e=>`<li class="${e.kind}"><i>${glyph[e.kind]}</i><div><small>${d.name} ${e.day}일 · ${label[e.kind]}</small><b>${esc(e.title)}</b><span>${esc(e.note)}</span></div></li>`).join('');
    const cells=days.map(({day,events})=>`<button class="${day===d.day?'today':day<d.day?'past':''}" data-leaf-tab="${day}" aria-pressed="false" aria-label="${d.name} ${day}일 ${esc(events.map(e=>e.title).join(', '))}"><b>${day}</b>${day===d.day?'<small>오늘</small>':''}<span>${events.map(e=>`<i class="${e.kind}" title="${esc(e.title)}">${glyph[e.kind]}</i>`).join('')}</span></button>`).join('');
    const upcoming=events.filter(e=>e.day>=d.day);
    const crops=Object.values(C).filter(x=>x.seasons?.includes(d.index));
    const note=EXT.map(x=>x.calendarNote?.(s)||'').join('').replace(/^(<br>)+/,'');
    return `<div class="fp fp-calendar season-${d.index}" data-folio>
      <div class="fp-month"><section><header><div><small>${d.year}년째</small><h3>${d.name} ${d.day}일</h3></div><div class="fp-season-art">${icon(['rose','sunflower','pumpkin','holly'][d.index])}</div>
        <aside><b>${skyName[sky]||'맑음'}</b><span>${d.day===28?'계절 마지막 날':'계절 끝까지 '+(28-d.day)+'일'}</span></aside></header>
        <div class="fp-days">${[...'일월화수목금토'].map(w=>`<strong>${w}</strong>`).join('')}${cells}</div>
        <div class="fp-key">${Object.entries(label).map(([k,n])=>`<span><i class="${k}">${glyph[k]}</i>${n}</span>`).join('')}</div></section>
      <aside class="fp-agenda"><button data-leaf-tab="next" aria-pressed="true">${window.msIcon?.('calendar_month')||''}다가오는 일정<span>↩</span></button>
        <ul data-leaf-body="next">${list(upcoming)||'<li>남은 일정이 없습니다.</li>'}</ul>
        ${days.map(({day,events})=>`<ul hidden data-leaf-body="${day}">${list(events.map(e=>({...e,day})))||`<li>${d.name} ${day}일 · 일정 없음</li>`}</ul>`).join('')}
      </aside></div>
      <div class="fp-season"><b>${d.name} 작물</b>${crops.map(x=>`<span>${icon(x.id)}${x.name}</span>`).join('')}</div>
      <details class="fp-year"><summary>한 해 축제와 생일</summary><div class="fp-year-grid">${SEASONS.map((name, si) => {
        // 계절별로 날짜 순서대로: 축제와 생일을 한 줄씩
        const rows = [...FESTIVALS.filter(f => f.season === si).map(f => ({ day: f.day, kind: 'fest', title: f.name })),
          ...Object.entries(BIRTHDAYS).filter(([, b]) => b[0] === si).map(([id, b]) => ({ day: b[1], kind: 'bday', title: `${F.NPC_NAMES[id]} 생일` }))].sort((a, b) => a.day - b.day);
        return `<section class="season-${si}"><h4>${name}</h4>${rows.map(r => `<p><b>${r.day}일</b><i class="${r.kind}">${glyph[r.kind]}</i><span>${esc(r.title)}</span></p>`).join('') || '<p class="none">없음</p>'}</section>`;
      }).join('')}</div></details>
      ${note?`<details class="fp-audit"><summary>올해 정원 감사</summary>${note}</details>`:''}</div>`;
  }
  function ranchTab(s, icon=()=> '') {
    const r=ensure(s).ranch, R=window.GardenRanch, animals=r.animals;
    const fed=animals.filter(a=>a.fedDay===s.day).length, pet=animals.filter(a=>a.pettedDay===s.day).length;
    const image=kind=>`<i aria-hidden="true" class="fp-beast" style="background-image:url('assets/${kind}.webp')"></i>`;
    const buildings=Object.entries(BUILDINGS).map(([id,b])=>{
      const n=animals.filter(a=>ANIMALS[a.kind].home===id).length, built=!!r[id], unlocked=b.unlock(s);
      return `<article class="fp-house ${id}">${image(id==='coop'?'hen':'cow')}<div><h3>${b.name}<small>${built?`${n} / ${R?.CAP[id]||8}마리`:unlocked?'건설 가능':'잠김'}</small></h3>
        ${built?`<div class="fp-meter"><small>청결</small><div class="fp-line${(r.clean?.[id]??80)<35?' low':''}"><i style="width:${r.clean?.[id]??80}%"></i></div><b>${r.clean?.[id]??80}%</b></div>
          <div class="fp-flags"><em class="${r.waterer||r.water?.[id]===s.day?'done':'need'}">${r.waterer||r.water?.[id]===s.day?'✓ 물 충분':'! 급수 필요'}</em><em class="${n&&animals.filter(a=>ANIMALS[a.kind].home===id&&a.fedDay===s.day).length<n?'need':'done'}">${n?`먹이 ${animals.filter(a=>ANIMALS[a.kind].home===id&&a.fedDay===s.day).length}/${n}`:'동물 없음'}</em></div>`
          :unlocked?`<span>${window.priceTag(b.price)} · ${costText(b.cost)}</span><em class="fp-ask">돈과 재료를 스네이크에게 가져다주면 지어 줍니다</em>`:`<span>${b.goal}</span>`}</div></article>`;
    }).join('');
    const shop=Object.entries(ANIMALS).filter(([,a])=>r[a.home]).map(([id,a])=>{
      const n=animals.filter(x=>x.kind===id).length;
      return `<button data-content="ranch:buy:${id}" ${n>=a.max||s.gold<a.price?'disabled':''}>${image(id)}<b>${a.name}</b>${window.priceTag(a.price)} <small>${n}/${a.max}</small></button>`;
    }).join('');
    const cards=animals.map((a,i)=>`<article><header>${image(a.kind)}<div><h3>${esc(R?.label(s,a)||a.name)}</h3><span>${ANIMALS[a.kind].name}</span><div class="fp-flags"><em class="${a.fedDay===s.day?'done':'need'}">${a.fedDay===s.day?'✓ 먹이':'! 먹이'}</em><em class="${a.pettedDay===s.day?'done':'need'}">${a.pettedDay===s.day?'✓ 쓰다듬기':'! 쓰다듬기'}</em></div></div><strong class="fp-hearts" title="애정 ${num(a.love)}">${'♥'.repeat(Math.min(5,Math.floor(num(a.love)/20)))}<i>${'♥'.repeat(5-Math.min(5,Math.floor(num(a.love)/20)))}</i></strong></header>
      <footer><button class="small-btn" data-content="ranch:pet:${i}" ${a.pettedDay===s.day?'disabled':''}>${a.pettedDay===s.day?'쓰다듬음':'쓰다듬기'}</button></footer></article>`).join('');
    return `<div class="fp fp-ranch"><div class="fp-row"><h3>오늘의 돌봄 <small>${animals.length}마리</small></h3><span>${window.priceTag(s.gold)}</span>${R?'<button class="fp-btn" data-open="panel:ranch">목장 관리 ›</button>':''}</div>
      <div class="fp-houses">${buildings}</div>
      ${animals.length?`<div class="fp-feeding"><div class="fp-meter"><small>${icon('fiber')}먹이</small><div class="fp-line"><i style="width:${fed/animals.length*100}%"></i></div><b>${fed}/${animals.length}</b></div><div class="fp-meter"><small>쓰다듬기</small><div class="fp-line pink"><i style="width:${pet/animals.length*100}%"></i></div><b>${pet}/${animals.length}</b></div><button class="fp-btn warm" data-content="ranch:feed" ${fed===animals.length?'disabled':''}>모두 먹이 주기</button></div><div class="fp-pets">${cards}</div>`:''}
      ${shop?`<details ${animals.length?'':'open'}><summary>동물 들이기</summary><div class="fp-shop">${shop}</div></details>`:''}</div>`;
  }
  function tab(s, id, icon) {
    ensure(s);
    if (id === 'book') return bookTab(s, icon);
    if (id === 'calendar') return calendarTab(s,icon);
    if (id === 'ranch') return ranchTab(s, icon);
    for (const x of EXT) if (x.tabs?.[id]) return x.tabs[id](s, icon);
    return '';
  }
  function action(s, key, a, b, d) {
    ensure(s);
    if (key === 'bookset') {
      const set = BOOK_SETS[a], c = s.content; if (!set) return fail('알 수 없는 갈래입니다.');
      if (c.book['set_' + a]) return fail('이미 받은 보상입니다.');
      const ids = Object.keys(I).filter(id => tracked(id) && I[id].type === a);
      if (ids.some(id => !c.collection[id])) return fail('아직 다 모으지 못했습니다.');
      c.book['set_' + a] = s.day; s.gold += set[0]; const d = F.receiveItems(s, set[1]); F.save(s);
      return ok(`${BOOK_GROUPS.find(g => g[0] === a)?.[1] || a} 갈래를 모두 모았습니다! ${coin(set[0])} · ${F.inventoryText(set[1])}${d.text ? ' ' + d.text : ''}`, { tab: 'book' });
    }
    if (key === 'book') {
      const t = BOOK_TIERS.find(x => x.n === num(a)), c = s.content;
      if (!t || c.book[t.n]) return fail('이미 받은 보상입니다.');
      if (count(s) < t.n) return fail(`도감 ${t.n}종이 필요합니다.`);
      c.book[t.n] = s.day; const got = grant(s, t.reward);
      remember(s, `정원 도감 ${t.n}종`, `처음 거둔 것들이 ${t.n}종이 되었다.`); F.save(s);
      return ok(`도감 ${t.n}종 보상 · ${got}`, { tab: 'book' });
    }
    if (key === 'ranch') return { ...ranchAct(s, a, b), tab: 'ranch' };
    for (const x of EXT) if (x.actions?.[key]) return x.actions[key](s, a, b, d);
    return fail('알 수 없는 동작입니다.');
  }

  window.GardenContent = { giftStatus, nextGiftDay, BIRTHDAY_MULTIPLIER, tasteItem, tasteTier, learnTaste, knownTastes, tasteLine, tasteBookHtml, TIER_NAME, BUILDINGS, ensure, tab, action, npcScenes, fishingUI, fishReel: reel, hook, stopFishing, TASTES, REACT, BIRTHDAYS, FESTIVALS, BONDS, ANIMALS,
    fishingActive: () => !!fishing, cast, reel, count, festivalToday, birthdayToday, ranchAct, known, ART, worldLayers, worldShadows, fishFrame, ranchTab: (s, icon) => ranchTab(s, icon), RANCH: RANCH_API,
    extend: x => EXT.push(x), _: { I, C, R, num, rec, ok, fail, josa, add, ensure, grant, remember, has, spend, costText, season, hash, esc, img, cell, count, tracked, SEASONS, T, FORAGE, FISH, SITES, festivalKey, nextBond, animalPose, seen, known } };
})();
