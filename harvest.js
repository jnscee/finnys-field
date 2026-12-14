/* 새 작물의 가공품. 값은 스타듀밸리의 비율을 따른다(절임·잼 = 재료 2배 + 50, 포도주 = 과일 3배, 에일 200, 기름 100 안팎). */
(function () {
  'use strict';
  const F = window.FarmModel, G = window.GardenContent; if (!F || !G || !Array.isArray(G.PROCESS)) return;
  const I = F.ITEMS;
  const GOODS = [
    ['flour', '밀가루', '🌾', '#efe4c4', 50, '밀을 빻은 가루. 빵과 파이의 재료입니다.', '밀 빻기', 1, { wheat: 3 }],
    ['pepper_sauce', '고추 소스', '🌶️', '#c8402c', 130, '고추를 다져 병에 담은 매운 소스.', '고추 소스 담그기', 2, { hot_pepper: 4 }],
    ['sunflower_oil', '해바라기씨유', '🫙', '#f0d060', 110, '해바라기 씨를 눌러 짠 기름.', '기름 짜기', 2, { sunflower: 2 }],
    ['beet_pickle', '비트 절임', '🫙', '#8e2f4e', 250, '식초에 절인 붉은 비트.', '비트 절이기', 2, { beet: 2 }],
    ['cranberry_jam', '크랜베리 잼', '🫙', '#b5263a', 310, '새콤한 가을 잼.', '크랜베리 졸이기', 2, { cranberry: 2 }],
    ['rhubarb_jam', '루바브 잼', '🫙', '#c9475a', 490, '줄기를 오래 졸인 봄 잼.', '루바브 졸이기', 3, { rhubarb: 2 }],
    ['melon_preserve', '멜론 병조림', '🫙', '#b7d98a', 550, '시럽에 담근 멜론.', '멜론 병조림 만들기', 3, { melon: 2 }],
    ['ale', '에일', '🍺', '#c98a2e', 300, '밀과 홉으로 빚은 맥주. 상회에 납품합니다.', '에일 빚기', 4, { wheat: 4, hops: 4 }],
    ['wine', '포도주', '🍷', '#6f2f5a', 240, '포도를 발효시킨 술. 상회에 납품합니다.', '포도주 담그기', 5, { grape: 2 }],
    ['kunlun_jam', '선도 병조림', '🫙', '#f6c3bb', 1150, '곤륜 선도를 통째로 시럽에 담갔습니다.', '선도 병조림 만들기', 3, { kunlun_peach: 2 }],
    ['kunlun_wine', '선도주', '🍶', '#f2b8c6', 1650, '곤륜 선도로 빚은 술. 라우 씨가 한 병만 달라고 조릅니다.', '선도주 빚기', 7, { kunlun_peach: 2 }]
  ];
  for (const [id, name, icon, color, sell, description, job, days, input] of GOODS) {
    if (!I[id]) I[id] = { id, name, icon, color, type: 'goods', sell, description };
    if (!G.PROCESS.some(p => p[0] === 'p_' + id)) G.PROCESS.push(['p_' + id, job, days, input, { [id]: 2 }]);
  }
})();
