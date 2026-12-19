// 모든 아이템이 등록된 뒤(game.js 바로 앞)에 덮어쓰는 균형 값.
(() => {
  const F = window.FarmModel; if (!F) return;
  /* 음식의 기력 회복량: 고치기 전에는 요리 하나가 기력 100 가운데 30~120을 채워서(중간값 60) 기력이 사실상 무한이었다.
     스타듀밸리의 초중반 음식(최대 기력의 10~45%)에 맞춰 0.45배로 줄인다. 체력 회복량과 값은 그대로. */
  const FOOD_RP = .45;
  for (const it of Object.values(F.ITEMS)) {
    if (!it || !it.rp || it.rpScaled) continue;
    const was = it.rp; it.rp = Math.max(5, Math.round(was * FOOD_RP)); it.rpScaled = true;
    if (typeof it.description === 'string') it.description = it.description.replace(new RegExp('기력 \\+?' + was + '(?!\\d)'), m => m.replace(String(was), String(it.rp)));
  }

  /* 전반 난이도(2026-12-15, 첫 조정): 돈과 전투가 너무 넉넉하다는 플레이 소감에 맞춰 조인다. 되돌리려면 아래 배수만 1로. */
  const QUEST_GOLD = .5;      // 본편 의뢰의 정원 예산 보상
  const FOE_HP = 1.3, FOE_ATK = 1.35;   // 숲·야영지·폐허에 서 있는 침입자(수도원 폐허는 combat.js의 식에서 따로 올렸다)
  for (const q of Object.values(F.QUESTS || {})) {
    const g = q?.rewards?.gold; if (!g || q.goldScaled) continue;
    const now = Math.round(g * QUEST_GOLD / 10) * 10; q.goldScaled = true; q.rewards.gold = now;
    if (typeof q.reward === 'string') q.reward = q.reward.replace(new RegExp('정원 예산 ' + g.toLocaleString('en-US') + '(?=파딩)'), '정원 예산 ' + now.toLocaleString('en-US'));
  }
  for (const [id, m] of Object.entries(F.MAPS || {})) {
    if (id === 'maze') continue;
    for (const e of m.spawns || []) { if (e.foeScaled || !e.hp) continue; e.foeScaled = true; e.hp = Math.round(e.hp * FOE_HP); e.attack = Math.round(e.attack * FOE_ATK); }
  }

  /* 폐허에서 나오는 물건의 값: 닷새 만에 2만 파딩이 모이던 주된 원인이라 크게 낮춘다(재료로 쓰는 값어치는 그대로). */
  const LOOT_SELL = { amber: 120, dark_iron: 20, shade_silk: 25 };
  for (const [k, v] of Object.entries(LOOT_SELL)) if (F.ITEMS[k]) F.ITEMS[k].sell = v;

  if (F.UPGRADES?.fists && !/치우/.test(F.UPGRADES.fists.description || '')) F.UPGRADES.fists.description += ' · 돌·바위·나무를 치우는 횟수가 줄어듭니다';

  /* 니나의 옷값: 사교계 일류 재단사의 맞춤 아동복, 곧 명품 값(10~20파운드, 1파운드 = 960파딩)으로 잡는다.
     고치기 전 600~800파딩(12~17실링)은 기성복 값이었다. */
  const OUTFIT_PRICE = { spring_coat: 12000, summer_sailor: 9600, autumn_tweed: 14400, winter_cape: 19200 };
  for (const [k, v] of Object.entries(OUTFIT_PRICE)) if (window.GardenContent?.OUTFITS?.[k]) window.GardenContent.OUTFITS[k][1] = v;
  /* 니나의 옷 재료(2026-12-19): 옷감 1~2장에 꽃 두 송이로 백작의 맞춤옷이 나오던 것을, 한 벌에 한 계절의 농사가 들어가게.
     옷감 한 장은 털실 3타래(양털 3뭉치)라서 옷감 수가 곧 목장 규모다. */
  const OUTFIT_COST = {
    spring_coat: { cloth: 4, rose: 12, fiber: 30 },
    summer_sailor: { cloth: 4, blueberry: 20, fiber: 40 },
    autumn_tweed: { cloth: 6, chestnut: 20, yarn: 4, amber: 2 },
    winter_cape: { cloth: 6, wool: 8, holly: 15, amber: 3 },
  };
  const OUTFIT_IDEA = {
    spring_coat: '이 장미를 봐! 모자에도 달고, 옷깃에도 단마다 수놓을까? 한 아름은 있어야 해!',
    autumn_tweed: '밤 껍질로 물들인 갈색 체크에 같은 천으로 모자까지! 단추는 호박석으로 달자. 아, 벌써 어울려!',
    winter_cape: '양털을 목깃에 풍성하게 두르고 호랑가시 열매를 본떠 붉은 자수를 놓자! 여밈에는 호박석 단추를 달고!',
  };
  for (const [k, v] of Object.entries(OUTFIT_COST)) if (window.GardenContent?.OUTFITS?.[k]) window.GardenContent.OUTFITS[k][3] = v;
  for (const [k, v] of Object.entries(OUTFIT_IDEA)) if (window.GardenContent?.OUTFITS?.[k]) window.GardenContent.OUTFITS[k][4] = v;
})();
