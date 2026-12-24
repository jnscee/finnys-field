// 저장값 1단위 = 1파딩. 문장과 툴팁에는 단위를 붙이고, 가격표에는 동전과 숫자를 쓴다.
window.farthingNumber = (() => {
  const format = new Intl.NumberFormat('en-US');
  return n => format.format((Math.round(Number(n)) || 0));
})();
window.coin = n => window.farthingNumber(n) + '파딩';
window.coinJosa = (n, withFinal) => window.coin(n) + withFinal;
window.priceTag = n => `<span class="farthing-price"><i class="coin" role="img" aria-label="파딩"></i>${window.farthingNumber(n)}</span>`;
(function () {
  'use strict';
  const TILE = 48;
  const QUICK_COUNT = 4;
  const ACTION_RP = 1;
  // 힘쓰는 일은 기력이 더 든다: 괭이질·바위·통나무·나무 2, 낚시 3. 물 주기·채집·요리는 1.
  const HEAVY_RP = 2, FISH_RP = 3;
  // (17시 출하 수거는 없앴다. 그때 따로 담아 둔 s.content.shipLate는 잠잘 때 상자로 옮겨 정산한다.)
  // 인물에게 건넬 수 있는 물건. 퀵슬롯에 들고 인물에게 X를 누르면 바로 선물한다.
  const GIFT_TYPES = ['food','crop','forage','fish','goods','animal'];
  const STACK_SIZE = 99;   // 한 칸에 같은 물건 99개
  const MATERIAL_STACK = 999;   // 목재·돌·철·식물 섬유 같은 재료는 한 칸에 999개까지
  const stackSize = id => ITEMS[id]?.starter || ITEMS[id]?.type === 'weapon' ? 1 : ITEMS[id]?.type === 'material' ? MATERIAL_STACK : STACK_SIZE;
  // 저택 식구와 방문객이 같은 척도를 쓴다. 개인 부탁 한 건은 이틀치 대화.
  const AFFINITY = Object.freeze({
    talk: .5, favor: 1,
    gain(value, amount) {
      return Math.max(0, Math.min(Math.round(amount * 100), 10000 - Math.round((+value || 0) * 100))) / 100;
    },
    greet(s, id) {
      if (window.GardenContent?.talkGain) return window.GardenContent.talkGain(s, id);
      if (s.talkedToday[id]) return 0;
      s.talkedToday[id] = true;
      const before = +s.relationships[id] || 0;
      const gain = this.gain(before, this.talk);
      s.relationships[id] = Math.round((before + gain) * 100) / 100;
      return gain;
    },
    award(s, id, amount) {
      const before = +s.relationships[id] || 0;
      const delta = this.gain(before, amount);
      if (delta) window.GardenContent?.relBonus?.(s, id, delta);
      s.relationships[id] = Math.round((before + delta) * 100) / 100;
      return delta;
    },
    text(delta) { return delta ? '친밀도 +' + delta : '친밀도 최대'; }
  });
  // The rebuilt garden starts a new set of save slots. Earlier keys remain available to earlier builds.
  const SAVE_VERSION = 2;
  const SAVE_KEY = 'phantomhive-garden-v2';
  const SAVE_SLOT_COUNT = 3;
  const SAVE_SLOT_PREFIX = 'phantomhive-garden-slot-v2-';
  const AUTO_SAVE_KEY = 'phantomhive-garden-autosave-v2';
  const SAVE_MIGRATION_KEY = 'phantomhive-garden-slots-migrated-v2';
  const SAVE_FORMAT = 'phantomhive-garden-slot';
  const CROPS = {
    turnip: { id: 'turnip', name: '순무', days: 2, price: 14, sell: 42, color: '#e7ded2', leaf: '#72a34b', icon: '🥬', description: '나흘이면 자라는 첫 채소. 주방 납품에 필요합니다.' },
    carrot: { id: 'carrot', name: '당근', days: 3, price: 22, sell: 68, color: '#e49039', leaf: '#6b9d4c', icon: '🥕', description: '달고 단단한 당근. 따뜻한 수프의 재료입니다.' },
    potato: { id: 'potato', name: '감자', days: 4, price: 28, sell: 92, color: '#c8a16b', leaf: '#668d4c', icon: '🥔', description: '포슬포슬한 감자. 든든한 도시락을 만들 수 있습니다.' },
    strawberry: { id: 'strawberry', name: '딸기', days: 4, regrow: 2, price: 55, sell: 68, color: '#d95b64', leaf: '#669d51', icon: '🍓', description: '첫 수확 뒤에도 이틀마다 다시 열매를 맺습니다.' },
    white_strawberry: { id: 'white_strawberry', name: '백딸기', days: 4, regrow: 3, price: 72, sell: 126, color: '#f1e5cf', leaf: '#709249', icon: '🍓', fictional: true, unlockQuest: 'pantryDelivery', description: '저택의 시험 재배를 위해 설정한 게임 창작 품종입니다. 흰 열매를 수확한 뒤 사흘마다 다시 열립니다.' },
    herb: { id: 'herb', name: '허브', days: 2, price: 16, sell: 36, color: '#89af6d', leaf: '#679651', icon: '🌿', description: '요리와 차에 쓰이는 향긋한 허브입니다.' },
    rose: { id: 'rose', name: '장미', days: 5, price: 38, sell: 118, color: '#c8627d', leaf: '#5e8955', icon: '🌹', description: '저택에 선물하기 좋은 정원의 장미입니다.' }
  };
  const TREES = {
    apple: { id: 'apple', name: '사과나무', fruit: 'apple', sapling: 'apple_sapling', days: 7, regrow: 3, yield: 2, icon: '🍎' },
    pear: { id: 'pear', name: '배나무', fruit: 'pear', sapling: 'pear_sapling', days: 7, regrow: 3, yield: 2, icon: '🍐' }
  };
  const STARTER_TOOLS = Object.freeze({hoe:1, water:1, hand:1});
  const ITEMS = {
    hoe: { id:'hoe', name:'괭이', type:'tool', starter:true, slot:0, icon:'🌱', color:'#986039', sell:0, description:'빈 땅을 갈아 씨앗을 심을 밭을 만듭니다.' },
    water: { id:'water', name:'물뿌리개', type:'tool', starter:true, slot:1, icon:'💧', color:'#527988', sell:0, description:'밭에 물을 줍니다. 물가에서 물을 채울 수 있습니다.' },
    hand: { id:'hand', name:'목장갑', type:'tool', starter:true, slot:3, icon:'🧤', color:'#b99b76', sell:0, description:'손을 보호하는 작업용 장갑입니다.' },
    timber: { id: 'timber', name: '목재', icon: '🪵', color: '#a78052', type: 'material', sell: 5, description: '시설 보수와 농기구 제작에 사용합니다.' },
    stone: { id: 'stone', name: '돌', icon: '🪨', color: '#a1aba3', type: 'material', sell: 4, description: '단단한 정원 시설을 만드는 재료입니다.' },
    iron: { id: 'iron', name: '철', icon: '⚙', color: '#8d9d9d', type: 'material', sell: 18, description: '숲속에서 회수한 농기구 개량 재료입니다.' },
    fiber: { id: 'fiber', name: '식물 섬유', icon: '🌾', color: '#9ca968', type: 'material', sell: 3, description: '울타리와 손잡이를 묶는 재료입니다.' },
    bread: { id: 'bread', name: '빵', icon: '🍞', color: '#daa765', type: 'food', price: 35, sell: 12, hp: 18, rp: 35, description: '체력 18 · 기력 35 회복. 탐험용 식사입니다.' },
    soup: { id: 'soup', name: '채소 수프', icon: '🥣', color: '#d4a662', type: 'food', price: 95, sell: 38, hp: 40, rp: 65, description: '체력 40 · 기력 65 회복. 순무와 당근으로 만듭니다.' },
    tea: { id: 'tea', name: '허브차', icon: '🍵', color: '#90a66a', type: 'food', price: 60, sell: 24, hp: 10, rp: 48, description: '체력 10 · 기력 48 회복. 잠깐 쉬어 가기 좋은 차입니다.' },
    lunch: { id: 'lunch', name: '정원사의 도시락', icon: '🍱', color: '#b5ae77', type: 'food', price: 145, sell: 65, hp: 80, rp: 85, description: '체력 80 · 기력 85 회복. 긴 순찰에 든든합니다.' },
    jam: { id: 'jam', name: '딸기잼', icon: '🍯', color: '#bd6873', type: 'food', sell: 145, hp: 20, rp: 45, description: '체력 20 · 기력 45 회복. 달콤한 선물로도 좋습니다.' },
    apple: { id: 'apple', name: '사과', icon: '🍎', color: '#c86260', type: 'crop', sell: 78, description: '과수원에서 수확한 사과. 성숙한 나무는 사흘마다 열매 두 개를 맺습니다.' },
    pear: { id: 'pear', name: '배', icon: '🍐', color: '#bdc578', type: 'crop', sell: 90, description: '과수원에서 수확한 배. 성숙한 나무는 사흘마다 열매 두 개를 맺습니다.' },
    apple_sapling: { id: 'apple_sapling', name: '사과나무 묘목', icon: '🌱', color: '#99ad67', type: 'sapling', tree: 'apple', price: 95, sell: 0, description: '과수원 자리에 심습니다. 7일 후부터 사흘마다 사과 두 개를 수확합니다.' },
    pear_sapling: { id: 'pear_sapling', name: '배나무 묘목', icon: '🌱', color: '#b6bf70', type: 'sapling', tree: 'pear', price: 140, sell: 0, description: '과수원 자리에 심습니다. 7일 후부터 사흘마다 배 두 개를 수확합니다.' }
  };
  for (const c of Object.values(CROPS)) {
    ITEMS[c.id] = { id: c.id, name: c.name, icon: c.icon, color: c.color, type: 'crop', sell: c.sell, description: c.description };
    ITEMS[c.id + '_seed'] = { id: c.id + '_seed', name: c.name + ' 씨앗', icon: '✦', color: c.color, type: 'seed', crop: c.id, price: c.price, sell: Math.floor(c.price / 3), ...(c.unlockQuest ? { unlockQuest: c.unlockQuest } : {}), description: `물을 주고 ${c.days}일 재배합니다.${c.regrow ? ` 수확 후 ${c.regrow}일마다 다시 자랍니다.` : ''}` };
  }
  ITEMS.box_seed={id:'box_seed',name:'삼나무 상자의 백딸기 씨앗',type:'seed',crop:'white_strawberry',icon:'✦',get description(){return `표찰을 확인한 시험 종자. 채소밭에 심고 ${CROPS.white_strawberry.days}일간 물을 주세요.`;}};
  ITEMS.box_sample={id:'box_sample',name:'시식용 백딸기',type:'material',icon:'🍓',description:'상자에서 찾은 씨앗으로 기른 첫 열매. 바르도에게 가져가세요.'};
  const RECIPES = {
    patrolLunch: {id:'patrolLunch',name:'순찰용 허브 도시락',ingredients:{potato:1,herb:1},output:{lunch:1},rp: ACTION_RP, priceWeight: 3,tasting:true,description:'감자와 허브로 정원사의 도시락 1개를 만듭니다. 체력 80 · 기력 85 회복'},
    soup: { id: 'soup', name: '채소 수프', ingredients: { turnip: 1, carrot: 1 }, output: { soup: 1 }, rp: ACTION_RP, priceWeight: 3, description: '체력 40 · 기력 65 회복' },
    tea: { id: 'tea', name: '허브차', ingredients: { herb: 2 }, output: { tea: 1 }, rp: ACTION_RP, priceWeight: 2, description: '체력 10 · 기력 48 회복' },
    lunch: { id: 'lunch', name: '정원사의 도시락', ingredients: { potato: 1, carrot: 1, bread: 1 }, output: { lunch: 1 }, rp: ACTION_RP, priceWeight: 5, description: '체력 80 · 기력 85 회복' },
    jam: { id: 'jam', name: '딸기잼', ingredients: { strawberry: 3 }, output: { jam: 1 }, rp: ACTION_RP, priceWeight: 4, description: '판매하거나 선물할 수 있는 잼' }
  };
  const UPGRADES = {
    satchel: { id: 'satchel', name: '가방 확장', cost: 180, materials: { timber: 3, fiber: 5 }, maxLevel: 2, description: '가방을 한 번에 10칸씩, 최대 40칸까지 늘립니다.' },
    hoe: { id: 'hoe', name: '튼튼한 괭이', cost: 180, materials: { timber: 6, iron: 2 }, maxLevel: 2, description: '한 번에 세로로 두 칸, 두 번째 개량부터는 세 칸을 갈 수 있습니다.' },
    water: { id: 'water', name: '가벼운 물뿌리개', cost: 160, materials: { iron: 2, fiber: 5 }, maxLevel: 2, description: '개량할 때마다 물뿌리개 용량이 15칸씩 늘어납니다.' },
    fists: { id: 'fists', name: '튼튼한 작업 장갑', cost: 240, materials: { fiber: 8, iron: 3 }, maxLevel: 2, description: '공격력 +5, 최대 체력 +10' },
    bag: { id: 'bag', name: '정원사의 작업복', cost: 220, materials: { fiber: 10, timber: 4 }, maxLevel: 2, description: '최대 기력 +20' }
  };
  const QUESTS = {
    prepare: { id: 'prepare', name: '밭 준비', title: '밭 준비', giver: '세바스찬', description: '땅 3칸을 갈고, 씨앗 3개를 심고, 물을 3번 주세요.', reward: `정원 예산 ${window.coin(100)} · 순무 씨앗 6 · 장미 씨앗 4 · 빵 1`, rewards: { gold: 100, items: { turnip_seed: 6, rose_seed: 4, bread: 1 } } },
    firstHarvest: { id: 'firstHarvest', name: '순무 납품', title: '순무 납품', giver: '세바스찬', prerequisite: 'prepare', costs: { turnip: 3 }, description: '순무 3개를 수확해 세바스찬에게 가져다주세요.', reward: `정원 예산 ${window.coin(300)} · 새 씨앗 · 납품 이벤트`, rewards: { gold: 300, items: { carrot_seed: 6, potato_seed: 4, herb_seed: 4 } } },
    gardenExtension: { id: 'gardenExtension', from: 5, name: '남쪽 채소밭 정비', title: '남쪽 채소밭 정비', giver: '세바스찬', prerequisite: 'firstHarvest', costs: { timber: 6, stone: 4, fiber: 4 }, description: '목재 6 · 돌 4 · 식물 섬유 4를 모아 남쪽 채소밭을 정비하세요.', reward: `채소밭 56칸 · 정원 예산 ${window.coin(200)} · 당근 씨앗 8 · 감자 씨앗 8`, rewards: { gold: 200, items: { carrot_seed: 8, potato_seed: 8 } } },
    receptionFlowers: { id: 'receptionFlowers', name: '응접실의 꽃', title: '응접실의 꽃', giver: '세바스찬', prerequisite: 'prepare', lesson: 'flowers', costs: { rose: 3 }, description: '저택 오른쪽 화단에서 장미 3송이를 길러 응접실 꽃꽂이에 납품하세요.', reward: `정원 예산 ${window.coin(250)} · 장미 씨앗 6 · 온실 복구 의뢰`, rewards: { gold: 250, items: { rose_seed: 6 } } },
    pantryDelivery: { id: 'pantryDelivery', from: 6, name: '주방 채소 납품', title: '주방 채소 납품', giver: '세바스찬', prerequisite: 'firstHarvest', costs: { carrot: 3, potato: 3 }, description: '주방에서 쓸 당근 3개와 감자 3개를 세바스찬에게 납품하세요.', reward: `정원 예산 ${window.coin(400)} · 허브 씨앗 6 · 딸기 씨앗 4 · 백딸기 씨앗 6`, rewards: { gold: 400, items: { herb_seed: 6, strawberry_seed: 4, white_strawberry_seed: 6 } } },
    rareTrial: { id: 'rareTrial', name: '희귀 품종 시험 재배', title: '희귀 품종 시험 재배', giver: '세바스찬', prerequisite: 'pantryDelivery', costs: { white_strawberry: 3 }, description: '채소밭이나 온실에서 백딸기를 길러 시험 재배용 열매 3개를 세바스찬에게 납품하세요.', reward: `시험 재배 완료 · 정원 예산 ${window.coin(500)} · 백딸기 씨앗 4`, rewards: { gold: 500, items: { white_strawberry_seed: 4 } } },
    orchardStart: { id: 'orchardStart', name: '과수원 시작', title: '과수원 시작', giver: '세바스찬', prerequisite: 'gardenExtension', costs: { timber: 6, stone: 4 }, description: '목재 6 · 돌 4를 모아 남서쪽 과수원의 여섯 자리를 준비하세요.', reward: `과수원 개방 · 정원 예산 ${window.coin(400)} · 사과나무 묘목 2 · 배나무 묘목 2`, rewards: { gold: 400, items: { apple_sapling: 2, pear_sapling: 2 } } },
    patrol: { id: 'patrol', from: 6, name: '외곽 침입자 제압', title: '외곽 침입자 제압', giver: '세바스찬', prerequisite: 'firstHarvest', description: '뒷숲을 순찰하고 침입자 3명을 제압하세요.', reward: `정원 예산 ${window.coin(500)} · 철 3 · 채소 수프 2`, rewards: { gold: 500, items: { iron: 3, soup: 2 } } },
    camp: { id: 'camp', name: '야영지 제압', title: '야영지 제압', giver: '세바스찬', prerequisite: 'patrol', description: '숲 동쪽의 야영지에서 침입조 대장을 제압하세요.', reward: `정원 예산 ${window.coin(1000)} · 철 5 · 딸기 씨앗 6`, rewards: { gold: 1000, items: { iron: 5, strawberry_seed: 6, rose_seed: 4 } } },
    greenhouse: { id: 'greenhouse', name: '온실 복구', title: '온실 복구', giver: '타나카', prerequisite: 'receptionFlowers', costs: { timber: 12, stone: 10, iron: 3 }, description: '응접실의 꽃을 납품한 뒤 목재 12 · 돌 10 · 철 3을 모아 온실을 복구하세요.', reward: `온실 복구 · 정원 예산 ${window.coin(500)} · 딸기 씨앗 6 · 장미 씨앗 6`, rewards: { gold: 500, items: { strawberry_seed: 6, rose_seed: 6 } } }
  };
  const point = (x, y) => ({ x: x * TILE, y: y * TILE });
  const rect = (x, y, w, h, kind) => ({ x, y, w, h, kind });
  const tree = (x, y) => rect(x, y, .9, .9, 'tree');
  const resource = (id, x, y, item, amount = 3) => ({ id, kind: 'gather', x, y, resource: item, amount, label: ITEMS[item].name + ' 모으기' });
  const GARDEN_REVISION = 2;
  const GARDEN_BEDS = {
    starter: [10, 12, 8, 5],
    extension: [10, 18, 8, 7],
    flowers: [25, 11, 6, 4]
  };
  const ORCHARD_SPOTS = [34.8, 38.4].flatMap((y, row) => [8, 12, 16].map((x, column) => ({ id: 'orchard-' + (row * 3 + column), x, y })));
  // The roof/back of a sprite is elevated scenery. Only the lower footprint
  // blocks feet. Keep the visual rectangle and its front centre for sorting.
  const frontFootprint = (base, w, h) => ({
    x: base.x + (base.w - w) / 2, y: base.y + base.h - h, w, h
  });
  const outdoorProp = (x, y, w, h, kind, inset, depth) => {
    const outdoorBase = rect(x, y, w, h, kind);
    return { ...frontFootprint(outdoorBase, w - inset * 2, depth), kind, outdoorBase };
  };
  // The rendered base and the blocking rectangle share their front centre.
  const lamp = (x,y) => rect(x-.23,y-.32,.46,.32,'lamp');
  // Manor positions use one architectural plan; furniture keeps its character-relative size.
  const HALL_W = 36, HALL_H = 27, HALL_LAYOUT_VERSION = 14;
  const MANOR_FURNITURE_SCALE = .92;
  const hallAt = (x,y,map) => ({x:x*(map?.w||HALL_W)/1448, y:y*(map?.h||HALL_H)/1086});
  const HOUSE_WIDTH = 28.9, HOUSE_AXIS = 20.7;
  const hallRect = (x, y, w, h, kind, facing = "down") => {
    const bounds = { ...hallAt(x, y), w: w * HALL_W / 1448, h: h * HALL_H / 1086 };
    if (!kind || kind === 'wall' || kind === 'stairs') return { ...bounds, kind };
    const base = frontFootprint(bounds, w * 48 / 1448, h * 36 / 1086);
    const width = base.w * MANOR_FURNITURE_SCALE * .82;
    const depth = Math.min(.50, base.h * MANOR_FURNITURE_SCALE * .35);
    return { ...frontFootprint(base, width, depth), kind, facing, furnitureBase: base };
  };
  const hallSpawn = (x, y, face = 'down') => { const p = hallAt(x, y); return { ...point(p.x, p.y), face }; };
  // Collision footprints follow the illustrated maps; coordinates are in 48px tiles.
  // Width and floor depth in manor plan units. Finnian stands about 62 units tall.
  // Every copy uses the same dimensions, anchored at its front centre.
  const furnishingSize = {
    fern:[43,23], candle:[29,16], bust:[38,22], hallClock:[40,22], mirror:[54,26], cheval:[41,20],
    chair:[29,22], diningChair:[32,23], salonChair:[47,30], sofa:[93,38], emeraldSofa:[99,39],
    jadeSeat:[100,39], navySeat:[93,38], giltSofa:[106,42], chaise:[98,37], bench:[78,25],
    marbleTea:[66,31], tea:[54,28], table:[54,28], dessertCart:[54,30], cloche:[48,26], silverCart:[56,28],
    books:[70,27], libraryCase:[82,32], armoire:[76,31], displayHutch:[81,31], linen:[74,31],linenPress:[84,37],
    potRack:[69,28], spiceChest:[62,30], sink:[76,35], stove:[83,39], crockery:[75,34], baking:[85,35],
    prepIsland:[93,43], cuttingTable:[90,40], mangle:[62,30], tub:[71,40], basin:[70,32],
    gardenRack:[45,25], keyCabinet:[43,23], bootStand:[44,24], guestScreen:[87,24],
    formalTable:[204,85], grandPiano:[111,50], cello:[43,23], harp:[62,36], scoreStand:[36,21],
    musicDesk:[75,35], desk:[76,36], earlDesk:[102,45], bookWheel:[64,34], globe:[44,24],
    ridingBed:[78,70], princeBed:[84,72], teakBed:[75,68], campaignBed:[78,67],
    silverBed:[79,70], quiltBed:[80,70], lacquerBed:[81,69], roseBed:[86,74],
    saddleRack:[54,30], marigoldChest:[69,34], dressForm:[36,26], celadonCabinet:[78,32],
    dressingTable:[66,36], guestLuggage:[60,29], craneScreen:[81,22], oakArmoire:[70,36],
    mantel:[78,33], urn:[38,24], teaBrazier:[52,25], sewingMachine:[66,35],
    divan:[99,36],teakSeat:[91,39],silverSeat:[94,39],berrySeat:[94,39],roseSeat:[96,38],
    canopyBed:[112,77], crestChest:[69,31], uniformValet:[49,24], mapCabinet:[44,25]
  };
  // Short end toward the aisle. Keep the footprint under the rotated sprite.
  const sideSize={books:[43,47],displayHutch:[47,47],desk:[45,50],musicDesk:[45,50],
    sofa:[65,64],emeraldSofa:[65,64],tea:[38,36],table:[38,36]};
  function furnish(list) {
    return list.map(([kind,cx,front,facing="down",scale=1])=>{
      const side=facing==='left'||facing==='right';
      const [width,depth]=(side && sideSize[kind] || furnishingSize[kind]);
      const w=width*scale, h=depth*scale;
      const base=hallRect(cx-w/2,front-h,w,h);
      return {...frontFootprint(base,base.w*.87,base.h*.84),kind,facing,furnitureBase:base,fitted:true};
    });
  }
  // Stacked stair bays on either side of the through passage. A single
  // footprint defines the flight, threshold and safe landing on both floors.
  const stairs = (cx, wallEdge) => ({
    // Span the stair bay all the way to the side wall. Door and landing
    // coordinates still line up with the floors above and below.
    flight:hallRect(wallEdge,145,168,136,'stairs'),
    door:hallRect(cx-70,281,140,38), landing:hallSpawn(cx,355)
  });
  const westFlight=stairs(588,516),eastFlight=stairs(860,764);
  const landingWalls = () => [
    hallRect(516,70,174,75,'wall'),hallRect(758,70,174,75,'wall'),
    ...[488,932].flatMap(x=>[hallRect(x,66,28,250,'wall'),hallRect(x,414,28,86,'wall')])
  ];
  // The renderer and movement share the raised border footprints.
  const GARDEN_PLANTINGS = [
    [2.0, 10.1, 1.15, 5.7, 'pink'], [3.0, 15.9, 1.65, 1.1, 'white'],
    [7.7, 15.9, .62, .82, 'pink'], [2.9, 18.15, 5.15, .78, 'herb'],
    [2.9, 19.5, 5.15, .78, 'lavender'], [2.9, 22.2, 4.8, 2.65, 'nursery'],
    [8.47, 12, .74, 3.3, 'lavender'], [8.42, 18.15, .81, 2.45, 'white'], [8.42, 22.1, .81, 2.85, 'white'],
    [18.73, 15.5, .72, 1.27, 'white'], [18.59, 18.92, .65, 1.68, 'lavender'], [18.59, 22.1, .65, .9, 'lavender'],
    [9.55, 10.18, 3.04, .38, 'pink'], [15.48, 10.18, 3.05, .38, 'pink'],
    [23.4, 10.95, .87, 1.25, 'lavender'], [23.4, 13.6, .87, 1.51, 'lavender'], [31.7, 10.95, .85, 1.25, 'white'], [31.7, 13.6, .85, 1.73, 'white'],
    [32.98, 11.16, 1.78, 1.29, 'pink'], [36.02, 11.16, 1.68, 1.29, 'white'],
    [32.98, 13.46, 1.78, 1.35, 'white'], [36.02, 13.46, 1.68, 1.35, 'lavender'],
    [24.6, 15.59, 1.35, .53, 'pink'], [28.9, 15.59, 1.3, .48, 'white'],
    [23.35, 21.0, 4.65, .78, 'pink'], [29.3, 15.22, 7.86, 1.1, 'fern'],
    [37.25, 16.0, 1.42, 5.3, 'fern'], [29.05, 21.93, 1.18, 1.5, 'lavender'],
    [35.25, 21.95, 2.15, 2.32, 'pink'], [30.42, 23.48, 1.52, .63, 'reed'], [33.46, 23.48, 1.72, .63, 'reed'],
    [23.65, 24.72, 10.7, 1.01, 'fern'],
    [24.26, 26.2, 4.52, 1.34, 'pink'], [30.28, 26.2, 5.36, 1.36, 'white'],
    [2.2, 26.3, 5.35, 1.3, 'fern'], [3.05, 29.35, 5.56, 1.35, 'pink'],
    [9.35, 30.65, 9.18, .73, 'lavender'], [6.28, 32.2, 11.5, .74, 'white'],
    [6.5, 33.97, 11.05, 1.28, 'orchard'], [6.5, 37.58, 11.05, 1.24, 'orchard'],
    [5.14, 33.67, 1.03, 5.27, 'fern'], [17.73, 33.67, .99, 5.27, 'fern'],
    [6.22, 39.48, 11.5, .89, 'pink'],
    [24.85, 29.25, 3.5, .74, 'white'], [31.88, 28.78, 4.44, .71, 'fern'],
    [24.13, 34.92, 4.59, 2.14, 'pasture'], [31.62, 34.82, 5.33, 2.24, 'pasture'],
    [24.15, 37.49, 6.08, .98, 'lavender'], [30.42, 37.49, 6.5, .98, 'white']
  ];
  const FORECOURT_BORDERS = [3.34,24.66].flatMap(x =>
    [5.35,10.57,15.05].map(y => [x-1.18,y,2.36,.4,'herb']));
  // Fixed beds are baked into the ground, separate from editable props and fences.
  const flowerBeds = {
    garden: [
      // Meadow grass and the orchard lanes remain walkable. The pond's
      // fern and reed borders, like the lavender beds, are planted strips.
      ...GARDEN_PLANTINGS.filter(p=>p[4]!=='pasture' && p[4]!=='orchard'),
      // 장미 화단(GARDEN_BEDS.flowers)은 꽃을 심는 밭이라 들어갈 수 있다.
      ...[-1,1].flatMap(side=>[4.93,8.05,11.85].map(d=>{
        const w=(d===8.05?115:128)/TILE;
        return [HOUSE_AXIS+side*d-w/2,7.82,w,.47];
      }))
    ],
    forecourt: FORECOURT_BORDERS
  };
  // 나중에 플레이어가 만드는 화단 같은 것: 모듈이 맵별 막힘 구역 목록(타일 단위 [x,y,w,h])을 돌려주는 함수를 등록한다.
  const bedProviders = [];
  function registerBeds(fn) { if (typeof fn === 'function') bedProviders.push(fn); }
  function extraBeds(mapId) { const out = []; for (const fn of bedProviders) { try { const r = fn(mapId); if (Array.isArray(r)) out.push(...r); } catch (_) {} } return out; }
  function gardenPaths(map) {
    const axis = HOUSE_AXIS;
    const routes = [
      [[[axis, 7.8], [axis, 33.75]], 2.1],
      [[[axis, 9.15], [38.45, 9.15]], 1.65],
      [[[axis, 11.05], [14, 11.05]], 1.06],
      [[[6.1, 17.43], [axis, 17.43], [25.3, 17.43]], 1.1],
      [[[18, 21.35], [axis, 21.35]], 1.12],
      [[[9.6, 29.5], [axis, 29.5]], 1.26],
      [[[axis, 32.6], [34.1, 32.6]], 1.23],
      // 남쪽 담장 문(남쪽 개간지, farm-land.js)으로 이어지는 길.
      [[[axis, 33.75], [axis, 36.4], [20.05, 37.6], [20.05, 42]], 1.3]
    ];
    const greenhouse = map.objects.find(o => o.id === 'greenhouse');
    if (greenhouse) routes.push([[[greenhouse.x, greenhouse.y], [greenhouse.x, 17.43]], 1.0]);
    const plaza = { x: 23.2, y: 17.25, right: 27.8, bottom: 20.75 };
    return { routes, plaza };
  }
  const MAPS = {
    garden: {
      id: 'garden', name: '팬텀하이브 저택 · 뒤뜰', shortName: '뒤뜰 정원', w: 40, h: 42, ground: 'grass',
      solids: [
        lamp(19, 10), lamp(22.4, 10), lamp(19.82, 20.1), lamp(22.35, 21.5), lamp(22.35, 30.4),
        outdoorProp(HOUSE_AXIS-HOUSE_WIDTH/2,0,HOUSE_WIDTH,7.82,'mansion',0,7.82),
        rect(0,0,HOUSE_AXIS-HOUSE_WIDTH/2,7.82,'tree'),
        rect(HOUSE_AXIS+HOUSE_WIDTH/2,0,40-HOUSE_AXIS-HOUSE_WIDTH/2,7.82,'tree'),
        outdoorProp(3.05, 10.15, 5.7, 5.1, 'greenhouse', .45, 1.25),
        outdoorProp(8.4, 24.75, 3.85, 3.46, 'shed', .28, 1.15),
        outdoorProp(15.25, 24.7, 4.6, 3.5, 'shed', .48, 1.15),
        rect(30.1, 16.0, 6.9, 5.7, 'pond'), rect(29.2, 17.0, 8.4, 3.75, 'pond'),
        outdoorProp(24.0, 18.15, 2.85, 1.3, 'teaTable', .28, .55),
        outdoorProp(26.4, 16.05, 1.05, .75, 'birdbath', .18, .36),
        outdoorProp(31.6, 22.16, 2.2, .55, 'gardenBench', .18, .30),
        // Two kitchen-garden beds open onto the same central crosswalk.
        // 좌우에도 한 칸 반씩 드나들 틈을 둔다(위·아래 가운데 틈과 함께 네 방향으로 오갈 수 있게).
        rect(9.52, 11.68, .15, 3.62, 'fence'), rect(9.52, 16.8, .15, .39, 'fence'),
        rect(9.52, 17.82, .15, 2.78, 'fence'), rect(9.52, 22.1, .15, 3.3, 'fence'),
        rect(18.38, 11.68, .15, 2.32, 'fence'), rect(18.38, 15.5, .15, 1.48, 'fence'),
        rect(18.38, 17.86, .15, 2.74, 'fence'), rect(18.38, 22.1, .15, .9, 'fence'), rect(18.38, 24.5, .15, .86, 'fence'), rect(9.65, 11.68, 3.3, .15, 'fence'), rect(15.05, 11.68, 3.48, .15, 'fence'),
        rect(9.65, 17.04, 3.3, .15, 'fence'), rect(15.05, 17.04, 3.48, .15, 'fence'),
        rect(9.65, 17.82, 3.3, .15, 'fence'), rect(15.05, 17.82, 3.48, .15, 'fence'),
        rect(9.65, 25.25, 3.3, .15, 'fence'), rect(15.05, 25.25, 3.48, .15, 'fence'),
        // A single rail separates the pastures from the path without closing the yards.
        rect(23.8, 33.4, .15, 3.95, 'fence'), rect(30.25, 33.4, .15, 3.95, 'fence'),
        rect(37.23, 33.4, .15, 3.95, 'fence'), rect(23.8, 37.35, 13.58, .15, 'fence'),
        // 위쪽 가로대: 닭장·외양간 문 앞은 두 칸씩 비워 드나들 수 있게 한다.
        rect(23.95, 33.4, 1.55, .15, 'fence'), rect(27.5, 33.4, 2.75, .15, 'fence'),
        rect(30.4, 33.4, 2.7, .15, 'fence'), rect(35.1, 33.4, 2.13, .15, 'fence'),
        outdoorProp(34.81, 12.55, 1.1, .75, 'birdbath', .18, .36),
        // Seasonal specimens are grouped at the greenhouse, pond and orchard.
        ...[['glasshouse-west',1.72,14.5,126],['glasshouse-south',2.8,17.08,99],
          ['pond-east',37.62,15.65,139],['pond-west',28.46,22.08,108],
          ['orchard-west',5.05,34.25,126],['orchard-east',18.04,38.12,112]]
          .map(([seasonalId,x,y,crownWidth])=>({...rect(x-.27,y-.55,.54,.55,'orchardTree'),seasonalId,crownWidth})),
        // The formal east flower bed has a centred opening toward the house.
        // 위·아래·양옆 네 곳에 드나들 틈을 둔다.
        rect(24.57, 10.6, .15, 1.6, 'fence'), rect(24.57, 13.6, .15, 1.72, 'fence'),
        rect(31.35, 10.6, .15, 1.6, 'fence'), rect(31.35, 13.6, .15, 1.72, 'fence'),
        rect(24.72, 10.6, 2.28, .15, 'fence'), rect(29, 10.6, 2.5, .15, 'fence'),
        rect(24.72, 15.17, 2.48, .15, 'fence'), rect(28.8, 15.17, 2.7, .15, 'fence'),
        rect(0, 40.3, 17.4, 1.7, 'wall'), rect(22.7, 40.3, 17.3, 1.7, 'wall')
      ],
      objects: [
        { id: 'sebastian', kind: 'npc', x: 18.9, y: 10.15, label: '세바스찬', portrait: 'sebastian', role: '집사', color: '#28313b' },
        { id: 'seedShop', kind: 'shop', x: 10.32, y: 28.85, label: '씨앗과 물품', color: '#bc9258' },
        { id: 'shipping', kind: 'ship', x: 19.05, y: 13.2, label: '출하 상자' },
        { id: 'workbench', kind: 'workbench', x: 17.55, y: 28.85, label: '농기구 작업대' },
        { id: 'greenhouse', kind: 'greenhouse', x: 5.9, y: 15.9, label: '오래된 온실' },
        { id: 'pondBench', kind: 'inspect', x: 32.7, y: 23.0, rest:true, label: '연못 벤치 · 낮 휴식' },
        ...ORCHARD_SPOTS.map(p => ({ ...p, kind: 'orchard', label: '과수원' })),
        resource('gardenWood', 4.4, 25.35, 'timber', 3), resource('gardenStone', 36.6, 25.1, 'stone', 3), resource('gardenFiber', 27.95, 22.85, 'fiber', 3)
      ],
      portals: [
        { id: 'manorDoor', x: 19.9, y: 8.1, w: 1.6, h: 1.1, to: 'hall', spawn: hallSpawn(724, 919, 'up'), label: '저택 중앙 홀 후문' },
        { id: 'woodsPath', x: 37.3, y: 8.3, w: 1.7, h: 2.0, to: 'woods', spawn: point(3, 14.6), label: '뒷숲으로' }
      ], spawns: []
    },
    hall: {
      id: 'hall', name: '팬텀하이브 저택 · 1층', shortName: '저택 1층', w: HALL_W, h: HALL_H, ground: 'wood', interior: true, floor: 1,
      entry: hallSpawn(724,135,'down'),
      rooms: [
        { id:'washroom', name:'세탁실', ...hallRect(52,330,142,150) },
        { id:'kitchen', name:'주방', ...hallRect(52,194,436,286) },
        { id:'silverPantry', name:'은식기실', ...hallRect(960,194,436,286) },
        { id:'servicePassage', name:'작업용품실', ...hallRect(52,704,132,290) },
        { id:'packingRoom', name:'식료품 포장실', ...hallRect(198,704,376,290) },
        { id:'gardenOffice', name:'정원 관리실', ...hallRect(874,704,522,290) },
        { id:'serviceLanding', name:'1층 계단 홀', ...hallRect(516,145,416,355) },
        { id:'crossHall', name:'1층 복도', ...hallRect(52,500,1344,100) },
        { id:'foyer', name:'후문 홀', ...hallRect(604,600,240,430) }
      ],
      solids: [
        hallRect(18,36,34,1019,'wall'),hallRect(1396,36,34,1019,'wall'),
        hallRect(52,36,638,34,'wall'),hallRect(758,36,638,34,'wall'),
        hallRect(52,70,436,124,'wall'),hallRect(960,70,436,124,'wall'),
        ...landingWalls(),westFlight.flight,
        // Straight north/south door axes between the service rooms.
        ...[52,960].flatMap((x,i)=>{
          const door=i?1154:294;
          return [hallRect(x,480,door-x,20,'wall'),hallRect(door+80,480,x+436-door-80,20,'wall')];
        }),
        hallRect(52,600,242,104,'wall'),hallRect(374,600,200,104,'wall'),
        hallRect(874,600,280,104,'wall'),hallRect(1234,600,162,104,'wall'),
        ...[574,844].flatMap(x=>[hallRect(x,600,30,188,'wall'),hallRect(x,881,30,174,'wall')]),
        hallRect(18,994,663,61,'wall'),hallRect(767,994,663,61,'wall'),
        hallRect(184,704,14,102,'wall'),hallRect(184,900,14,94,'wall'),
        hallRect(52,319,142,11,'wall'),hallRect(184,330,10,48,'wall'),hallRect(184,444,10,36,'wall'),
        ...furnish([
          // Range and sinks along the wall, two clear aisles around the prep table.
          ['potRack',95,226],['spiceChest',165,228],['sink',244,232],['stove',345,235],['baking',440,232],
          ['prepIsland',292,331],['cloche',236,451],['silverCart',441,449],
          ['bench',234,398,'up'],['mangle',94,374],['tub',139,462],
          // Clock and porter seat across from the 2F stairs.
          ['fern',803,205],['hallClock',860,205],['fern',918,205],['bench',860,268,'up'],
          ['candle',544,465],['candle',904,465],
          ['displayHutch',1013,228],['crockery',1096,231],['sink',1178,232],
          ['crockery',1262,231],['displayHutch',1346,228],
          ['silverCart',1022,309],['prepIsland',1178,358],['displayHutch',1352,369,'left'],
          ['cloche',1015,450],['teaBrazier',1104,455],['silverCart',1265,448],['fern',1362,452],
          // Produce comes in through the back door. Side storage opens into the packing room.
          ['gardenRack',87,733],['bootStand',146,733],['keyCabinet',82,859],['bootStand',137,982],
          ['books',249,740],['oakArmoire',423,744],['linen',516,739],
          ['guestLuggage',244,972],['cuttingTable',365,882],['chair',365,909,'up'],['cloche',506,948],
          ['books',931,742,'down',1.23],['mapCabinet',1023,744,'down',1.26],
          ['keyCabinet',1100,740,'down',1.2],['gardenRack',1288,739,'down',1.24],['bootStand',1357,737,'down',1.15],
          ['desk',1070,875,'down',1.37],['chair',1070,906,'up',1.23],['globe',928,947,'down',1.15],
          ['bench',1253,982,'up',1.23],['bootStand',1357,983,'down',1.17],['fern',1365,858,'down',1.12],
          ['fern',636,665],['fern',812,665],['urn',639,958],['urn',809,958]
        ])
      ],
      objects: [
        { id: 'bard', kind: 'npc', ...hallAt(411, 286), label: '바르도', portrait: 'bard', role: '요리사', color: '#d5bb79' },
        { id: 'meyrin', kind: 'npc', ...hallAt(770, 555), label: '메이린', portrait: 'meyrin', role: '하녀', color: '#805c71' },
        { id: 'stove', kind: 'stove', ...hallAt(345, 258), label: '주방 레인지 · 요리' },
        { id: 'pantry', kind: 'inspect', ...hallAt(117, 266), label: '식료품 선반' },
        { id: 'kitchenSeat', kind:'inspect', rest:true, ...hallAt(235,420), label:'주방 긴의자 · 낮 휴식' }
      ],
      portals: [
        { id: 'grandDoor', ...hallRect(690,64,68,33), to: 'grandHall', spawn: hallSpawn(724,920,'up'), label:'북관 · 대현관 홀', sign:'대현관 ↑' },
        { id: 'hallExit', ...hallRect(681, 968, 86, 30), to: 'garden', spawn: { ...point(20.7, 9.6), face: 'down' }, label: '중앙 홀 후문 · 뒤뜰로', sign: '뒤뜰 ↓' },
        { id: 'hallStairsUp', ...westFlight.door, to: 'hall2', spawn: {...westFlight.landing}, label: '2층 · 서재와 침실' }
      ], spawns: []
    },
    hall2: {
      id: 'hall2', name: '팬텀하이브 저택 · 2층', shortName: '저택 2층', w: HALL_W, h: HALL_H, ground: 'wood', interior: true, floor: 2,
      entry: {...westFlight.landing},
      rooms: [
        { id: 'study', name: '시엘의 서재', ...hallRect(56, 195, 432, 263) },
        { id: 'library', name: '서고', ...hallRect(960, 195, 434, 263) },
        { id: 'privateLounge', name: '작은 응접실', ...hallRect(56, 737, 538, 250) },
        { id: 'cielBedroom', name: '시엘의 침실', ...hallRect(851, 737, 543, 250) },
        { id:'mainStairLanding',name:'2층 계단 홀',...hallRect(516,145,416,347) },
        { id: 'upperLanding', name: '2층 계단 홀', ...hallRect(627, 303, 195, 727) },
        { id: 'upperCrossHall', name: '2층 복도', ...hallRect(56, 492, 1338, 103) }
      ],
      solids: [
        hallRect(27, 31, 29, 1026, 'wall'), hallRect(1394, 31, 29, 1026, 'wall'),
        hallRect(56,31,634,35,'wall'), hallRect(758,31,636,35,'wall'), hallRect(56,66,432,129,'wall'),hallRect(960,66,434,129,'wall'),
        ...landingWalls(),westFlight.flight,eastFlight.flight,hallRect(627,987,195,70,'wall'),
        hallRect(56,458,217,34,'wall'),hallRect(384,458,104,34,'wall'),
        hallRect(960,458,105,34,'wall'),hallRect(1175,458,219,34,'wall'),
        hallRect(56, 595, 217, 142, 'wall'), hallRect(384, 595, 210, 142, 'wall'),
        hallRect(851, 595, 214, 142, 'wall'), hallRect(1175, 595, 219, 142, 'wall'),
        hallRect(594, 595, 33, 190, 'wall'), hallRect(594, 840, 33, 217, 'wall'),
        hallRect(822, 595, 29, 190, 'wall'), hallRect(822, 840, 29, 217, 'wall'),
        hallRect(27, 987, 600, 70, 'wall'), hallRect(822, 987, 601, 70, 'wall'),
        ...furnish([
          // Study, business papers and a small fireside reading group.
          ['books',108,242,'right'],['books',184,242],['salonChair',346,293],['earlDesk',346,351],['globe',246,303],
          ['keyCabinet',449,242],['fern',452,446],['emeraldSofa',140,350],['marbleTea',138,416],['chair',208,417,'left'],['crestChest',396,415],
          // Library aisles open to the reference shelves and southern door.
          ...[1008,1090,1172,1254,1336].map(x=>['libraryCase',x,237]),
          ['bookWheel',1001,313],['desk',1121,341],['chair',1049,343,'right'],['chair',1192,343,'left'],['globe',1330,325],
          ['books',980,439,'right'],['books',1372,438,'left'],
          // Blue bedchamber. Separate the dressing area from the writing nook.
          ['navySeat',918,820],['marbleTea',920,887],['fern',885,960],['desk',1019,940],['chair',1019,978,'up'],
          ['canopyBed',1211,877,'right'],['candle',1134,858],['candle',1288,858],['crestChest',1211,952],
          ['armoire',1348,790,'left'],['cheval',1352,883,'left'],['uniformValet',1346,966,'left'],
          ['sofa',149,828,'right'],['tea',208,830],['chair',208,858,'up'],['chair',293,877,'right'],['chair',391,877,'left'],
          ['table',342,877,'right'],['books',554,779]
        ])
      ],
      objects: [
        { id: 'ciel', kind: 'npc', ...hallAt(412, 365), label: '시엘', portrait: 'ciel', role: '팬텀하이브 백작', color: '#537a98' },
        { id: 'studyLedger', kind: 'inspect', ...hallAt(346, 378), label: '업무 장부' },
        { id: 'bookshelf', kind: 'inspect', ...hallAt(1008, 260), label: '농사 참고서' }
      ],
      portals: [
        { id: 'hall2StairsDown', ...westFlight.door, to: 'hall', spawn: {...westFlight.landing}, label: '1층 · 홀과 주방' },
        { id: 'hall2StairsUp', ...eastFlight.door, to: 'hall3', spawn: {...eastFlight.landing}, label: '3층 · 사용인실' }
      ], spawns: []
    },
    hall3: {
      id: 'hall3', name: '팬텀하이브 저택 · 3층', shortName: '저택 3층', w: HALL_W, h: HALL_H, ground: 'wood', interior: true, floor: 3,
      entry: {...eastFlight.landing},
      rooms: [
        { id: 'servantsRoom', name: '피니안과 바르도의 방', ...hallRect(210,170,394,215) },
        { id:'bootRoom', name:'구두 손질방', ...hallRect(55,170,143,302) },
        { id:'westVestibule', name:'서쪽 전실', ...hallRect(210,397,394,75) },
        { id: 'staffBedroom', name: '메이린의 방', ...hallRect(960,170,206,215) },
        { id: 'snakeRoom', name: '스네이크의 방', ...hallRect(1180,170,212,215) },
        { id:'eastVestibule', name:'동쪽 전실', ...hallRect(960,397,432,75) },
        { id: 'linenRoom', name: '린넨실', ...hallRect(55,739,250,248) },
        { id: 'workRoom', name: '사용인 작업실', ...hallRect(1135,739,257,248) },
        { id: 'butlerRoom', name: '상급 사용인실 · 세바스찬', ...hallRect(320,739,284,248) },
        { id: 'stewardRoom', name: '상급 사용인실 · 타나카', ...hallRect(844,739,276,248) },
        { id: 'atticLanding', name: '3층 계단 홀', ...hallRect(636, 300, 180, 729) },
        { id: 'atticCrossHall', name: '3층 복도', ...hallRect(55, 503, 1337, 99) }
      ],
      solids: [
        hallRect(24, 43, 31, 1018, 'wall'), hallRect(1392, 43, 32, 1018, 'wall'),
        hallRect(55,43,635,31,'wall'), hallRect(758,43,634,31,'wall'), hallRect(55, 74, 549, 96, 'wall'), hallRect(960,74,432,96,'wall'),
        hallRect(758,74,174,71,'wall'),eastFlight.flight, hallRect(636,987,180,74,'wall'),
        hallRect(604, 43, 32, 295, 'wall'), hallRect(604, 410, 32, 93, 'wall'),
        hallRect(932,43,28,295,'wall'),hallRect(932,410,28,93,'wall'),
        hallRect(55, 472, 549, 31, 'wall'), hallRect(960,472,254,31,'wall'), hallRect(1300,472,92,31,'wall'), hallRect(1166,170,14,215,'wall'),
        hallRect(198,170,12,241,'wall'), hallRect(198,458,12,14,'wall'),
        hallRect(210,385,280,12,'wall'), hallRect(561,385,43,12,'wall'),
        hallRect(960,385,85,12,'wall'), hallRect(1112,385,103,12,'wall'), hallRect(1300,385,92,12,'wall'),
        hallRect(77,197,83,37,'shelf'), hallRect(82,304,68,38,'bench','up'),
        hallRect(55,602,40,137,'wall'), hallRect(171,602,433,137,'wall'), hallRect(844,602,400,137,'wall'), hallRect(1344,602,48,137,'wall'),
        hallRect(604, 602, 32, 163, 'wall'), hallRect(604, 827, 32, 234, 'wall'),
        hallRect(816, 602, 28, 163, 'wall'), hallRect(816, 827, 28, 234, 'wall'),
        hallRect(24, 987, 612, 74, 'wall'), hallRect(816, 987, 608, 74, 'wall'),
        hallRect(244, 193, 36, 73, 'bed','right'), hallRect(984,185,48,78,'bed'), hallRect(415, 199, 44, 85, 'bed','left'), hallRect(341,748,49,90,'bed','right'), hallRect(915,748,49,90,'bed','right'),
        ...[305,1120].map(x=>hallRect(x,739,15,248,'wall')), hallRect(1201,194,48,84,'bed'), hallRect(1273,208,83,43,'vivarium'),
        hallRect(488, 170, 46, 53, 'shelf'), hallRect(373, 170, 44, 45, 'shelf'),
        hallRect(1035,812,59,45,'tea'), hallRect(342, 869, 64, 47, 'desk','right'),
        hallRect(60, 743, 39, 82, 'shelf','right'), hallRect(1150, 743, 69, 32, 'shelf'),
        hallRect(271, 739, 65, 8, 'shelf'), hallRect(399, 739, 64, 8, 'shelf'),
        hallRect(231,287,62,32,'trunk'),hallRect(410,294,64,32,'trunk'),
        hallRect(308,215,60,42,'desk'),hallRect(325,267,30,26,'chair'),
        hallRect(1092,192,54,42,'linen'),hallRect(1050,194,31,46,'mirror'),hallRect(1100,298,57,35,'desk'),hallRect(1112,349,33,28,'chair'),
        hallRect(416,881,37,29,'chair'),hallRect(544,879,49,42,'books','left'),hallRect(479,930,55,30,'trunk'),
        hallRect(975,823,52,35,'tea'),hallRect(964,877,42,34,'chair'),hallRect(1156,839,88,44,'counter'),
        hallRect(61,863,56,40,'linen'),hallRect(140,867,48,34,'trunk')
      ],
      objects: [
        { id: 'bed', kind: 'bed', ...hallAt(294, 263), label: '피니안의 침대 · 수면' },
        { id: 'wardrobe', kind: 'inspect', ...hallAt(512, 254), label: '작업복 보관함' }
      ],
      portals: [
        { id: 'hall3StairsDown', ...eastFlight.door, to: 'hall2', spawn: {...eastFlight.landing}, label: '2층 · 서재와 침실' }
      ], spawns: []
    },
    woods: {
      id: 'woods', name: '저택 외곽 · 뒷숲', shortName: '뒷숲', w: 40, h: 28, ground: 'forest',
      solids: [
        rect(9.85, 10.45, 1.3, 1.3, 'tree'), rect(22.95, 8.25, 1.3, 1.3, 'tree'), rect(25.05, 8.05, 1.3, 1.3, 'tree'),
        rect(17.05, 20.25, 1.3, 1.3, 'tree'), rect(30.05, 21.15, 1.3, 1.3, 'tree'),
        rect(2.6, 6.8, 4.8, 3.7, 'pond'), rect(3.0, 7.5, 4.8, 3.1, 'pond'),
        rect(0, 0, 40, 2.1, 'tree'), rect(0, 26.2, 40, 1.8, 'tree'),
        rect(0, 2.1, 1.7, 10.1, 'tree'), rect(0, 16.2, 1.7, 10, 'tree'),
        rect(38.3, 2.1, 1.7, 7.2, 'tree'), rect(38.3, 14.3, 1.7, 11.9, 'tree')
      ],
      objects: [resource('woodsWoodA', 9.0, 13.2, 'timber', 5), resource('woodsWoodB', 28, 22.5, 'timber', 5), resource('woodsStone', 24, 22, 'stone', 5), resource('woodsIron', 17.5, 8.2, 'iron', 2), resource('woodsFiber', 13.5, 21.8, 'fiber', 5), resource('woodsHerb', 24, 17, 'herb', 2), { id: 'woodsChest', kind: 'chest', x: 34, y: 8.9, label: '숨겨진 나무 상자', loot: { iron: 2, bread: 1 }, gold: 35 }],
      portals: [
        { id: 'woodsBack', x: .6, y: 13.2, w: 1.6, h: 2.5, to: 'garden', spawn: point(36.3, 9.1), label: '저택으로 돌아가기' },
        { id: 'campPath', x: 37.2, y: 10.2, w: 1.8, h: 3.0, to: 'camp', spawn: point(3, 12.2), label: '침입자의 야영지', requiredFlag: 'campUnlocked', lockedText: '침입자 3명을 제압한 뒤 세바스찬에게 순찰을 보고하세요.' }
      ],
      spawns: [{ id: 'scout1', x: 12, y: 16, type: 'scout', hp: 55, attack: 8, speed: 62, name: '숨어든 정찰꾼' }, { id: 'scout2', x: 23, y: 12, type: 'scout', hp: 60, attack: 8, speed: 66, name: '침입 정찰꾼' }, { id: 'raider1', x: 33, y: 13, type: 'raider', hp: 85, attack: 12, speed: 52, name: '무장 침입자' }]
    },
    camp: {
      id: 'camp', name: '숲 안쪽 · 침입자의 야영지', shortName: '침입자 야영지', w: 32, h: 24, ground: 'forest',
      trails:[
        [[[0,12.25],[6,12.25],[11,11.3],[15.25,11.9],[17,10.8],[20,11],[23,12.4],[25,10.1]],1.65],
        [[[15.25,11.9],[16.7,14.15],[19,14.25],[23,12.4]],1.25],
        [[[16.2,11.4],[16.2,8.5]],1.6],
        [[[16.7,14.15],[14,16.2],[13.6,18.8],[10,18.85]],1.03],
        [[[19,14.25],[21.5,16.1],[21.6,18.9],[27.5,19.2],[27.6,16.5]],1.02]
      ],
      solids: [
        lamp(6.6,10.6),lamp(22.35,15.2),lamp(13.2,15.3),
        rect(3.1,10.04,.46,.36,'guidePost'),
        outdoorProp(10.5, 2.5, 10.8, 6.05, 'tent', .65, 1.45), outdoorProp(22.7, 5.7, 7.1, 5.2, 'tent', .55, 1.25),
        rect(8.6, 15, 4.3, 3.1, 'crates'), rect(23, 15.4, 3.8, 3.0, 'crates'),
        rect(0, 0, 32, 2, 'tree'), rect(0, 21.8, 32, 2.2, 'tree'),
        rect(0, 2, 1.8, 8.2, 'tree'), rect(0, 14.5, 1.8, 7.3, 'tree'), rect(30.5, 2, 1.5, 19.8, 'tree'),
        // Keep the approach, tent openings and the fire clearing in view.
        ...[[2.8,3.7],[5.7,4.4],[8.6,3.2],[3.9,7.2],[24.6,2.5],
          [28.1,3.7],[28.7,12.8],[2.9,16.4],[5.5,17.3],[3.7,19.7],
          [16.3,20],[28.9,20]].map(([x,y])=>rect(x,y,1.3,1.3,'tree'))
      ],
      objects: [resource('campIron', 27.3, 16.5, 'iron', 4), resource('campWood', 10, 18.9, 'timber', 6), { id: 'campChest', kind: 'chest', x: 16.2, y: 9.3, label: '회수할 보급 상자', requiredFlag: 'campCleared', loot: { iron: 4, soup: 2, strawberry_seed: 3 }, gold: 100 }],
      portals: [{ id: 'campBack', x: .6, y: 10.8, w: 1.6, h: 3, to: 'woods', spawn: point(35.7, 12.2), label: '뒷숲으로 돌아가기' }],
      spawns: [{ id: 'guard1', x: 11.5, y: 12, type: 'raider', hp: 90, attack: 11, speed: 58, name: '야영지 경비' }, { id: 'guard2', x: 24.5, y: 13, type: 'scout', hp: 75, attack: 9, speed: 72, name: '침입 정찰꾼' }, { id: 'captain', x: 19.5, y: 12.7, type: 'boss', hp: 260, attack: 18, speed: 45, name: '침입조 대장', boss: true }]
    }
  };
  // Identical outer walls on all three north floors. Only the ground
  // floor has a carriage entrance opposite the connecting passage.
  function northWalls(frontDoor = false) {
    const end = frontDoor
      ? [hallRect(20,54,650,100,'wall'), hallRect(778,54,650,100,'wall'), hallRect(670,54,108,16,'wall')]
      : [hallRect(20,54,1408,100,'wall')];
    return [...end, hallRect(20,154,32,864,'wall'), hallRect(1396,154,32,864,'wall'),
      hallRect(52,986,638,32,'wall'), hallRect(758,986,638,32,'wall')];
  }
  const northPartitions = [470,947].flatMap(x=>[
    hallRect(x,154,16,268,'wall'),hallRect(x,525,16,461,'wall')
  ]);
  MAPS.grandHall = {
    id:'grandHall', name:'팬텀하이브 저택 · 대현관 홀', shortName:'대현관 홀', ground:'marble', interior:true, floor:1,
    w:HALL_W,h:HALL_H,entry:hallSpawn(724,920,'up'),
    // Two pairs of rooms open directly onto the entrance hall. The
    // serving carts come through the southern door, on the kitchen side.
    rooms:[
      {id:'reception',name:'대응접실',...hallRect(52,154,502,348)},
      {id:'musicRoom',name:'연주실',...hallRect(894,154,502,348)},
      {id:'grandFoyer',name:'대현관 홀',...hallRect(570,154,308,832)},
      {id:'dining',name:'연회 식당',...hallRect(52,600,502,386)},
      {id:'winterSalon',name:'겨울 살롱',...hallRect(894,600,502,386)}
    ],
    solids:[...northWalls(true),
      ...[554,878].flatMap(x=>[hallRect(x,154,16,146,'wall'),hallRect(x,400,16,344,'wall'),hallRect(x,844,16,142,'wall')]),
      ...[52,894].map(x=>hallRect(x,502,502,98,'wall')),
      ...furnish([
        ...[616,832].flatMap(x=>[['fern',x,218],['bust',x,275],['candle',x,450],
          ['bench',x,534,'up'],['fern',x,596],['bust',x,695],['candle',x,886],['fern',x,949]]),
        // Rose salon. Guests stop by the east armchair. The vase stays on the marble table.
        ['hallClock',74,242],['displayHutch',118,209],['displayHutch',490,209],['fern',530,213],
        ['giltSofa',294,252],['salonChair',227,321,'right'],['marbleTea',294,318],['salonChair',360,321,'left'],
        ['giltSofa',294,405,'up'],['books',89,326,'right'],['fern',99,470],
        ['tea',170,458],['salonChair',110,419,'right'],['salonChair',227,461,'left'],
        ['dessertCart',433,460],['fern',511,474],
        // Recital stage and seats separated by a central aisle.
        ['fern',934,213],['cello',1002,250],['scoreStand',1058,257],['grandPiano',1145,257],
        ['scoreStand',1232,257],['harp',1302,252],['fern',1360,213],
        ['musicDesk',1353,379,'left'],['books',1354,466,'left'],['urn',938,457],
        ...[370,429,485].flatMap(y=>[1000,1046,1092,1198,1244,1290].map(x=>['diningChair',x,y,'up'])),
        // Banquet room. Pair the long tables on the axis of the hearth.
        ['displayHutch',112,665],['displayHutch',195,665],['crockery',411,665],['displayHutch',494,665],
        ['fern',90,737],['cloche',513,716],['formalTable',219,827],['formalTable',374,827],
        ...[169,218,267,326,375,424].map(x=>['diningChair',x,851,'up']),
        ['candle',102,816],['candle',103,877],['silverCart',489,910],['dessertCart',411,947],
        ['fern',91,958],['bench',225,944,'up'],['fern',516,960],
        // Winter salon. A secluded reading nook and a separate place for tea.
        ['books',962,666],['libraryCase',1042,666],['books',1123,666],['cheval',1233,667],['fern',1361,664],
        ['desk',1024,737],['chair',1024,762,'up'],['globe',1140,743],['jadeSeat',1293,746],
        ['tea',1293,809],['salonChair',1236,813,'right'],['salonChair',1350,813,'left'],
        ['emeraldSofa',1081,893],['marbleTea',1081,953],['salonChair',1011,951,'right'],['salonChair',1151,951,'left'],
        ['fern',929,958],['hallClock',1351,932],['teaBrazier',1274,947]
      ])],
    objects:[
      { id: 'tanaka', kind: 'npc', ...hallAt(453, 868), label: '타나카', portrait: 'tanaka', role: '하우스 스튜어드', color: '#a99e91' },
      {id:'diningTable',kind:'inspect',...hallAt(299,851),label:'식탁 · 식사'},
      {id:'salonSeat',kind:'inspect',rest:true,...hallAt(1081,916),label:'겨울 살롱 소파 · 낮 휴식'}
    ],
    portals:[{id:'galleryReturn',...hallRect(690,952,68,34),to:'hall',spawn:hallSpawn(724,135,'down'),label:'본관 · 중앙 홀',sign:'본관 ↓'}],spawns:[]
  };

  for (const [mainId, wingId, wingName, rooms] of [
    ['hall2','upperGallery','2층 북관',[]],
    ['hall3','staffGallery','3층 북관',['사용인 공용 세면실','사용인 휴게 홀','재봉실']]
  ]) {
    const main = MAPS[mainId], hall = MAPS.grandHall;
    main.portals.push({id:wingId+'Door', ...hallRect(690,64,68,33), to:wingId,
      spawn:hallSpawn(724,920,'up'), label:wingName, sign:'북관 ↑'});
    MAPS[wingId] = {
      id:wingId, name:'팬텀하이브 저택 · '+wingName, shortName:wingName, floor:main.floor,
      w:hall.w, h:hall.h, interior:true, ground:'wood', entry:hallSpawn(724,920,'up'),
      rooms:rooms.map((name,i)=>({id:wingId+i,name,...hallRect([52,486,963][i],154,[418,461,433][i],832)})),
      solids:[...northWalls(), ...(main.floor===3 ? northPartitions : [])],
      objects:[], spawns:[], portals:[{id:wingId+'Return', ...hallRect(690,952,68,34),to:mainId,
        spawn:hallSpawn(724,135,'down'), label:main.shortName+' 본관', sign:'본관 ↓'}]
    };
  }
  // The north wing keeps the same outside walls on all storeys. On the guest
  // floor bedrooms open onto a cross gallery, with a map vestibule at its centre.
  const guestFloor = MAPS.upperGallery;
  // Each suite has its own plan. Feet are local to the top left of the room.
  // Leave a walkable strip from the gallery to the guest's stopping point.
  const guestRooms = [
    ['francesRoom','프랜시스의 객실',52,154,327,'#35594b',[
      ['ridingBed',64,128],['saddleRack',263,70],['bootStand',258,132],['cheval',115,67],
      ['desk',258,240],['chair',258,266,'up'],['emeraldSofa',66,237],['tea',66,284],['fern',25,331],['teaBrazier',206,325],['mapCabinet',208,77]
    ]],
    ['somaRoom','소마의 객실',391,154,327,'#783874',[
      ['princeBed',264,137],['fern',207,89],['marigoldChest',263,191],
      ['craneScreen',64,63],['divan',65,135],['marbleTea',65,186],
      ['salonChair',32,239,'right'],['salonChair',105,239,'left'],['urn',291,321],['teaBrazier',235,283],['teakSeat',76,317],['fern',295,233]
    ]],
    ['agniRoom','아그니의 객실',730,154,327,'#995633',[
      ['spiceChest',49,54],['teaBrazier',114,62],['desk',68,134],['chair',68,160,'up'],
      ['teakBed',65,309],['oakArmoire',268,90],['teakSeat',255,210],['tea',257,261],['fern',295,307],['potRack',221,59],['spiceChest',219,317]
    ]],
    ['phippsRoom','핍스의 객실',1069,154,327,'#344961',[
      ['campaignBed',66,156],['candle',124,104],['uniformValet',224,75],['oakArmoire',280,83],
      ['navySeat',267,182],['marbleTea',260,229],['crestChest',259,310],
      ['desk',67,266],['chair',67,292,'up'],['hallClock',27,70],['mapCabinet',148,60],['globe',132,309]
    ]],
    ['greyRoom','그레이의 객실',1102,636,294,'#87728e',[
      ['mantel',56,68],['dessertCart',59,152],['silverBed',233,142],
      ['silverSeat',147,266],['marbleTea',148,315],
      ['salonChair',62,309,'right'],['salonChair',236,309,'left'],['fern',263,203],['displayHutch',206,64],['teaBrazier',79,218]
    ]],
    ['ninaRoom','니나의 객실',358,636,294,'#98465e',[
      ['dressForm',32,87],['cheval',88,82],['cuttingTable',61,173],['sewingMachine',61,267],
      ['chair',63,304,'up'],['berrySeat',229,95],['tea',225,147],['quiltBed',236,304],
      ['guestLuggage',144,316],['linen',226,71],['fern',277,316]
    ]],
    ['lauRoom','라우의 객실',796,636,294,'#1b5558',[
      ['celadonCabinet',231,74],['craneScreen',63,72],['lacquerBed',58,205],['urn',42,308],
      ['jadeSeat',231,208],['teaBrazier',223,263],['fern',270,318],['crestChest',115,310],['books',56,69],['candle',180,286]
    ]],
    ['roseGuestRoom','리지의 장미 객실',52,636,294,'#b96176',[
      ['dressingTable',238,81],['chair',238,107,'up'],['guestScreen',62,99],
      ['roseSeat',65,209],['marbleTea',69,265],['guestLuggage',65,323],
      ['roseBed',227,279],['candle',280,254],['fern',169,325],['fern',194,66],['crestChest',235,330]
    ]]
  ];
  // 마주 보는 방: 프랜시스(위 왼쪽) ↔ 리지(아래 왼쪽), 핍스(위 오른쪽) ↔ 그레이(아래 오른쪽). 방 안 가구는 그대로 옮겼다.
  for (const [id,name,x,y,w,rug,items] of guestRooms) {
    const doorY=y===154?504:624;
    guestFloor.rooms.push({id,name,rug,...hallRect(x,y,w,350)});
    if (x>52) guestFloor.solids.push(hallRect(x-12,y,12,350,'wall'));
    guestFloor.solids.push(hallRect(x-12,doorY,w/2-27,12,'wall'),
      hallRect(x+w/2+39,doorY,w/2-39,12,'wall'),
      ...furnish(items.map(([kind,dx,dy,face])=>[kind,x+dx,y+dy,face])));
  }
  guestFloor.solids.push(hallRect(652,636,12,350,'wall'),...furnish([
    ['mapCabinet',686,733],['globe',762,800],['mapCabinet',686,913],
    ...[136,410,1032,1318].map(x=>['bench',x,613,'up']),
    ...[69,296,595,855,1134,1370].map(x=>['fern',x,616])
  ]));
  guestFloor.rooms.push({id:'pictureGallery',name:'객실 회랑',...hallRect(52,516,1344,108)},
    {id:'mapVestibule',name:'지도실',...hallRect(664,624,120,362)});
  // The two ends of the staff floor each have a separate wet or work
  // room at the back. Nothing projects into the central access aisles.
  const staffFloor=MAPS.staffGallery;
  staffFloor.rooms[0].h=staffFloor.rooms[2].h=hallAt(0,388).y;
  staffFloor.rooms.push({id:'bathRoom',name:'목욕실',...hallRect(52,604,418,382)},
    {id:'linenPressRoom',name:'다림질실',...hallRect(963,604,433,382)});
  staffFloor.solids.push(
    hallRect(52,542,165,62,'wall'),hallRect(305,542,165,62,'wall'),
    hallRect(963,542,174,62,'wall'),hallRect(1225,542,171,62,'wall'),...furnish([
    // Wash stations, individual basins and a towel counter.
    ['linenPress',104,225],['linenPress',418,225],['bench',261,245],
    ...[110,210,312,412].map(x=>['basin',x,351]),
    ['fern',95,484],['guestLuggage',175,484],['mangle',381,405],
    // Bath stalls each receive a screen, tub and a place to set clothes.
    ...[120,260,401].flatMap(x=>[['guestScreen',x,732],['tub',x,816],['bench',x,885,'up']]),
    ['linenPress',103,672],['linenPress',416,672],['fern',91,956],['bootStand',431,951],
    // Tea room with wall books, hearth and two conversation groups.
    ['emeraldSofa',600,371,'right'],['tea',718,358],['emeraldSofa',838,371,'left'],
    ['fern',533,398],['fern',902,398],['mantel',721,224],
    ['fern',533,245],['books',614,252],['books',824,252],['fern',901,245],
    ['books',517,619,'right'],['emeraldSofa',591,717],['marbleTea',592,785],
    ['salonChair',545,850,'right'],['salonChair',644,850,'left'],
    ['desk',846,725],['chair',846,752,'up'],['books',918,879,'left'],['hallClock',558,929],
    ['teaBrazier',636,940],['fern',863,606],['books',918,621,'left'],['fern',804,944],
    // Tailoring room with a fitting screen, two machines and work seats.
    ['dressForm',1015,241],['cheval',1090,247],['guestScreen',1187,251],['linenPress',1326,253],
    ...[1083,1287].flatMap(x=>[['sewingMachine',x,356],['chair',x,382,'up']]),
    ['dressForm',1361,454],['fern',1303,501],
    // Pressing and folding on opposite sides of the door.
    ...[1023,1101,1270,1340].map(x=>['linenPress',x,690]),
    ['mangle',1048,798],['cuttingTable',1281,800],['bench',1281,830,'up'],
    ['cuttingTable',1095,926],['guestLuggage',995,944],['fern',1356,944],
    ['linen',1284,957],['guestLuggage',1191,953]
  ]));
  // Chairs below the desks face the work surface.
  for(const map of [MAPS.hall3,MAPS.staffGallery]){
    for(const piece of map.solids)if(piece.kind==='chair'){
      const x=piece.furnitureBase.x;
      piece.facing=map===MAPS.hall3&&x>hallAt(408,0).x&&x<hallAt(440,0).x?'left':'up';
    }
  }
  const roomAccents = {
    hall3:[[248,341,66,39,'gardenRack'],[979,309,56,40,'sewingMachine'],[492,768,61,44,'keyCabinet','left'],[875,912,58,39,'teaBrazier'],[75,383,65,40,'bootStand','right']],

  };
  for (const [mapId,items] of Object.entries(roomAccents)) {
    MAPS[mapId].solids.push(...items.map(item=>hallRect(...item)));
  }
  MAPS.grandHall.portals.push({id:'frontDoor', ...hallRect(670,100,108,55), to:'forecourt',
    spawn:{...point(14,14.9),face:'up'}, label:'정문 · 앞마당', sign:'정문 ↑'});
  MAPS.forecourt = {
    id:'forecourt', name:'팬텀하이브 저택 · 앞마당', shortName:'앞마당', ground:'grass',
    coachStop:{x:14,y:3.05,roadY:2.15},
    w:28, h:18, entry:{...point(14,14.9),face:'up'}, spawns:[], objects:[],
    solids:[
      lamp(12,6), lamp(16,6), lamp(12,9.5), lamp(16,9.5),
      ...[0,27].flatMap(x=>[rect(x,0,1,1.3,'boundaryTree'),rect(x,3,1,15,'tree')]),
      rect(1,1,11.5,.3,'fence'), rect(15.5,1,11.5,.3,'fence'),
      rect(1,16.8,11.4,.3,'fence'), rect(15.6,16.8,11.4,.3,'fence'),
      ...[5,23].flatMap(x=>[rect(x-.7,3,1.4,1.4,'tree'),rect(x-.7,12,1.4,1.4,'tree'),
        rect(x-1,8,2,.7,'gardenBench')]),
      ...[8.8,19.2].flatMap(x=>[
        rect(x-1.27,7.25,2.54,1.24,'birdbath'),
        ...[5.68,12.92].map(y=>rect(x-2.12,y-.92,4.24,.92,'parterre')),
      ]),
      ...[11.62,16.38].flatMap(x=>[3.93,14.85].map(y=>rect(x-.33,y-.48,.66,.48,'griffin'))),
      ...[10.95,17.05].flatMap(x=>[6.7,11.3].map(y=>rect(x-.18,y-.22,.36,.22,'pennant')))
    ],
    portals:[{id:'frontEntry', x:12.6,y:16,w:2.8,h:1,to:'grandHall',
      spawn:hallSpawn(724,183,'down'),label:'정문 · 대현관 홀'}]
  };
  // The 3F bench opens the existing tool upgrade menu from its south side.
  MAPS.hall3.objects.push({id:'room_tools',kind:'workbench',...hallAt(1200,900),label:'사용인 작업대 · 도구 개량'});
  // The three north wings share a 48 x 36 footprint. Enlarge the rooms
  // around the furniture, keeping the furnishings and characters at 1:1.
  const northScale = 4/3;
  const northRooms = [MAPS.grandHall, MAPS.upperGallery, MAPS.staffGallery];
  const scalePlan = p => ({...p,x:p.x*northScale,y:p.y*northScale,
    ...(p.w===undefined?{}:{w:p.w*northScale,h:p.h*northScale})});
  function placeNorthFurniture(b) {
    const foot=r=>({...r,x:(r.x+r.w/2)*northScale-r.w/2,y:(r.y+r.h)*northScale-r.h});
    return b.furnitureBase ? {...foot(b),furnitureBase:foot(b.furnitureBase)} : scalePlan(b);
  }
  for(const m of northRooms){
    m.w*=northScale;m.h*=northScale;
    m.rooms=m.rooms.map(scalePlan);
    m.solids=m.solids.map(placeNorthFurniture);
    m.objects=m.objects.map(scalePlan);
    m.portals=m.portals.map(scalePlan);
    m.entry=scalePlan(m.entry);
  }
  for(const m of Object.values(MAPS))for(const p of m.portals){
    if(northRooms.includes(MAPS[p.to]))p.spawn=scalePlan(p.spawn);
  }
  // A silhouette may be wider than its feet. Preserve all doorways and
  // attach the added width to the same front edge used for collision.
  for(const m of Object.values(MAPS).filter(m=>m.interior)){
    for(const o of m.solids){
      if(!o.fitted)continue;
      const width=o.kind==='formalTable'?1:northRooms.includes(m)?1.18:1.06;
      const b=o.furnitureBase;
      b.x-=b.w*(width-1)/2;b.w*=width;
      o.x-=o.w*(width-1)/2;o.w*=width;
    }
  }
  // Group small pieces with their room's main furniture, clear of doors and stairs.
  const roomClusters = {
    hall: [
      ['cloche',117,276], ['spiceChest',428,987],
      ['fern',919,806],
      ['cloche',1058,414], ['teaBrazier',1365,295], ['guestLuggage',478,814],
      ['spiceChest',246,816], ['fern',547,946], ['gardenRack',1362,915], ['linen',1327,795]
    ],
    hall2: [
      ['keyCabinet',121,287], ['fern',200,461], ['urn',1320,281],
      ['teaBrazier',106,910], ['fern',513,959], ['books',1193,779], ['fern',1360,949],
      ['fern',82,266], ['books',264,222], ['linen',1260,798], ['guestLuggage',1103,956],
      ['teaBrazier',1370,381], ['fern',83,967], ['guestLuggage',559,925], ['bench',454,971]
    ],
    hall3: [
      ['keyCabinet',297,214], ['bootStand',463,246], ['linen',1002,217],
      ['keyCabinet',1363,321], ['linen',177,962], ['guestLuggage',266,956], ['gardenRack',1346,814],
      ['bootStand',393,969], ['linen',1040,774]
    ],
    grandHall: [
      ['fern',151,263], ['teaBrazier',368,428], ['keyCabinet',417,246],
      ['books',974,211], ['scoreStand',1306,268], ['cloche',147,730],
      ['fern',980,918], ['teaBrazier',1218,954],
      ['urn',104,265], ['candle',327,266], ['books',80,453,'right'], ['urn',525,273],
      ['fern',963,283], ['candle',1291,331], ['linen',1271,642], ['urn',1248,855],
      ['fern',341,939]
    ],
    upperGallery: [
      ['bootStand',321,469], ['fern',173,434], ['teaBrazier',471,429], ['guestLuggage',679,210],
      ['fern',857,464], ['bootStand',1151,476], ['books',1376,449,'left'],
      ['keyCabinet',84,968], ['teaBrazier',299,899], ['guestLuggage',422,962], ['fern',601,756],
      ['books',816,761,'right'], ['guestLuggage',982,962], ['fern',1164,707], ['linen',1294,753],
      ['guestLuggage',90,412], ['keyCabinet',350,436], ['mapCabinet',435,240], ['guestLuggage',640,481],
      ['fern',778,217], ['guestLuggage',988,433], ['urn',1372,393], ['guestLuggage',1168,210],
      ['cloche',89,844], ['fern',319,939], ['keyCabinet',627,787], ['guestLuggage',617,825],
      ['urn',818,870], ['cloche',1358,812], ['guestLuggage',1146,883]
    ],
    staffGallery: [
      ['linen',118,308], ['fern',425,365], ['bench',171,950], ['linen',368,953],
      ['teaBrazier',851,842], ['fern',527,497],
      ['guestLuggage',989,439], ['linen',1160,447], ['linen',1060,723], ['guestLuggage',1260,735]
    ]
  };
  for (const [id, items] of Object.entries(roomClusters)) {
    const map = MAPS[id];
    const pieces = furnish(items);
    map.solids.push(...(northRooms.includes(map) ? pieces.map(placeNorthFurniture) : pieces));
  }

  // Back panels of these pieces are placed against the wall face. Shift
  // their footprints by the same amount as their art.
  const wallStorage = new Set(['books','libraryCase','displayHutch','keyCabinet',
    'crockery','oakArmoire','armoire','celadonCabinet','mapCabinet','linen','linenPress',
    'uniformValet','potRack','spiceChest','saddleRack','shelf']);
  const sideStorage = new Set(['books','libraryCase','displayHutch']);
  function setAgainstWall(map,piece) {
    const base=piece.furnitureBase;
    if (!base || !wallStorage.has(piece.kind)) return;
    const side=sideStorage.has(piece.kind) && (piece.facing==='left' || piece.facing==='right');
    const walls=map.solids.filter(o=>o.kind==='wall');
    for (const wall of walls) {
      let dx=0, dy=0;
      if (side) {
        if (base.y < wall.y-.015 || base.y+base.h > wall.y+wall.h+.015) continue;
        dx=piece.facing==='right' ? wall.x+wall.w+.02-base.x : wall.x-.02-base.x-base.w;
        if (Math.abs(dx)>1.27) continue;
      } else {
        if (base.x < wall.x-.015 || base.x+base.w > wall.x+wall.w+.015) continue;
        dy=wall.y+wall.h+.02-base.y;
        if (dy>.14 || dy< -1.45) continue;
      }
      const x=piece.x+dx, y=piece.y+dy;
      const overlaps=o=>x+piece.w>o.x+.04 && x<o.x+o.w-.04 &&
        y+piece.h>o.y+.04 && y<o.y+o.h-.04;
      if (map.solids.some(o=>o!==piece && overlaps(o)) || map.portals.some(overlaps)) continue;
      if (map.objects.some(o=>o.kind!=='npc' && o.x>x-.08 && o.x<x+piece.w+.08 &&
          o.y>y-.08 && o.y<y+piece.h+.08)) continue;
      base.x+=dx; base.y+=dy;
      piece.x=x; piece.y=y;
      break;
    }
  }
  for (const map of Object.values(MAPS)) {
    if (map.interior) for (const piece of map.solids) setAgainstWall(map,piece);
  }

  // Non-directional pieces use their straight elevation. Only exact profiles
  // and purpose-drawn rear faces are allowed to select a side or back view.
  for(const m of Object.values(MAPS))for(const o of m.solids){
    if(o.furnitureBase && !['chair','diningChair','salonChair','sofa','emeraldSofa','giltSofa','bench','books','libraryCase','desk','musicDesk','displayHutch','tea','table'].includes(o.kind))o.facing='down';
  }
  const NPC_NAMES = { sebastian: '세바스찬', ciel: '시엘', bard: '바르도', meyrin: '메이린', tanaka: '타나카', snake: '스네이크' };
  const DIALOGUE = {
    sebastian: [
      ['피니, 오늘부터 뒤뜰의 밭을 맡아 주세요.', '우선 땅을 세 칸 갈고 씨앗을 심으세요. 물 주는 것도 잊지 마시고요.', '순무가 자라면 세 개를 주방에 쓰겠습니다. 먼저 작은 밭부터 시작하지요.'],
      ['잘 자라고 있습니까, 피니?', '물을 준 작물은 밤사이에 자랍니다.', '저택 오른쪽 화단에는 장미를 심어 주세요. 채소를 기르는 밭과 구분해 두었습니다.'],
      ['피니, 주방 채소와 응접실 꽃을 따로 준비해 주세요.', '남쪽 채소밭과 과수원 정비도 맡기겠습니다. 필요한 자재부터 알려 주세요.', '숲 순찰 보고는 별도로 받겠습니다. 정원에 쓸 자재는 뒤뜰에서도 모을 수 있습니다.'],
      ['피니, 정원 구역마다 필요한 일을 확인해 주세요.', '수확물은 주방 납품과 출하로 나누고, 다 쓴 자재도 점검해 두세요.']
    ],
    ciel: [
      ['피니, 뒤뜰에 뭘 심을지 정했어?', '첫 수확은 내 식탁에 올리기로 했어. 잘 부탁해, 피니.'],
      ['이게 네가 기른 거야?', '제법인데? 다음에는 딸기도 가져와 봐.'],
      ['밖이 꽤 조용하던데.', '네가 다녀온 거야? 수고했어. 오늘은 일찍 쉬어.'],
      ['그렇게 들여다본다고 빨리 자라진 않을 텐데.', '어디, 나도 좀 보자. 이게 어제 말한 그거야?']
    ],
    bard: [
      ['오, 피니. 오늘은 뭘 심었어?', '순무에 당근이면 수프 한 솥은 거뜬하지. 몇 명이나 먹을 수 있을까?'],
      ['숲에 나갈 거면 빈속으로 가지 마.', '선반에 둔 도시락 챙겨 가. 네 이름 써 놨어.'],
      ['네 밭에서 나온 감자야? 제법인데.', '다음엔 밭에서 바로 구워 먹자. 내가 버터를 챙겨 갈게.']
    ],
    meyrin: [
      ['피니, 밭이 조금씩 초록색이 되고 있습니다요.', '저는 오늘 홍차를 은식기 광택제로 끓였습니다요……. 세바스찬 씨가 다시 끓이셨습니다요.'],
      ['오늘 숲 쪽으로 가신다고 들었습니다요.', '돌아오실 때 불러 주십시오요. 문을 열어 드리겠습니다요. 지난번처럼 문고리를 뽑지는 않겠습니다요!'],
      ['아까 도련님이 창가에서 정원을 보고 계셨습니다요.', '그걸 보다가 저는 계단에서 굴렀습니다요. 접시 열 장과 함께요…….']
    ],
    tanaka: [
      ['호호호. 씨앗을 심으면 기다릴 시간도 필요하지요.', '호호호. 마침 차가 있습니다. 잠시 앉았다 가시겠습니까?'],
      ['호호호. 뒤뜰의 오래된 온실은 한동안 비워 두었습니다.', '호호호. 목재와 돌을 모으면 다시 손볼 수 있겠군요.'],
      ['호호호. 밭이 자라고, 식탁에 이야기가 하나 늘었군요.', '호호호. 좋은 정원이 되어 가고 있습니다.']
    ]
  };
  function result(ok, text, extra) { return Object.assign({ ok, text }, extra || {}); }
  function num(n, fallback = 0) { return Number.isFinite(Number(n)) ? Number(n) : fallback; }
  // The outdoor door can move with the garden layout. Resolve it on each trip.
  const glassDoor = () => MAPS.garden.objects.find(o => o.kind === 'greenhouse');
  MAPS.greenhouse = {
    id: 'greenhouse', name: '뒤뜰 온실', shortName: '온실', ground: 'stone', interior: true,
    w: 23, h: 14, entry: { ...point(11.5, 11.1), face: 'up' },
    beds: [[2, 5, 8, 5], [13, 5, 8, 5]], rooms: [], objects: [],
    solids: [
      rect(0, 0, 23, 3.55, 'wall'), rect(0, 3.55, .8, 10.45, 'wall'), rect(22.2, 3.55, .8, 10.45, 'wall'),
      rect(0, 12.8, 10.5, 1.2, 'wall'), rect(12.5, 12.8, 10.5, 1.2, 'wall'),
      rect(.8, 3.55, 1.25, .72, 'planter'), rect(20.95, 3.55, 1.25, .72, 'planter'),
      rect(.8, 11.35, 2, 1.45, 'planter'), rect(20.2, 11.35, 2, 1.45, 'planter')
    ],
    portals: [{ id: 'greenhouseExit', to: 'garden', label: '뒤뜰로 나가기', x: 10.5, y: 12.75, w: 2, h: .7,
      get spawn() {
        const door = glassDoor();
        return { ...point(door.x, door.y + .35), face: 'down' };
      }
    }]
  };
  function activePlots(s) {
    if (s.mapId === 'garden') return s.plots;
    if (s.mapId === 'greenhouse' && s.flags.greenhouseRestored) return s.greenhousePlots || [];
    if (MAPS[s.mapId]?.farm) return Array.isArray(s.landPlots) ? s.landPlots : (s.landPlots = []);   // 남쪽 개간지(farm-land.js)
    return [];
  }
  function allPlots(s) {
    const base = s.flags.greenhouseRestored && s.greenhousePlots ? s.plots.concat(s.greenhousePlots) : s.plots;
    return Array.isArray(s.landPlots) && s.landPlots.length ? base.concat(s.landPlots) : base;
  }
  function plotWet(s, p) { return p.watered || (!p.greenhouse && s.weather === 'rain'); }
  // Old plots stay beside the centre aisle. Their indices also identify
  // fertilizer and sprinklers, so append new ground after both original beds.
  const originalBeds = [...makePlots(5, 5, 5, 3), ...makePlots(13, 5, 5, 3)];
  const greenhouseLayout = originalBeds.concat(
    MAPS.greenhouse.beds.flatMap(b => makePlots(...b))
      .filter(p => !originalBeds.some(q => q.x === p.x && q.y === p.y))
  );
  function syncGreenhouse(s) {
    if (!s.flags.greenhouseRestored) {
      if (s.mapId === 'greenhouse') {
        s.mapId = 'garden';
        Object.assign(s.player, MAPS.greenhouse.portals[0].spawn);
      }
      s.greenhousePlots = [];
      return;
    }
    const old = Array.isArray(s.greenhousePlots) ? s.greenhousePlots : [];
    if (old.length === originalBeds.length && s.mapId === 'greenhouse') {
      // Align the player with the wider room, including the relocated exit.
      s.player.x += 3 * TILE;
      if (s.player.y >= 8 * TILE) s.player.y += 2 * TILE;
    }
    s.greenhousePlots = greenhouseLayout.map((p, i) => {
      const saved = old[i], crop = Object.hasOwn(CROPS, saved?.crop) ? saved.crop : null;
      const tilled = !!(crop || saved?.tilled);
      return { ...p, greenhouse: true, tilled, crop, watered: tilled && !!saved?.watered,
        growth: crop ? Math.max(0, Math.min(CROPS[crop].days, Math.floor(num(saved.growth)))) : 0,
        quality: crop && saved.quality === 2 ? 2 : 1, boxTrial: crop === 'white_strawberry' && !!saved.boxTrial,
        ...(crop && saved.lv > 1 ? { lv: Math.min(10, Math.floor(saved.lv)) } : {}), ...(saved?.soil && typeof saved.soil === 'object' ? { soil: saved.soil } : {}) };   // 2단계: 품종 레벨·토양
    });
  }
  function makePlots(x0, y0, w, h, zone = 'vegetables') { const out = []; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) out.push({ x, y, zone, tilled: false, crop: null, watered: false, growth: 0, quality: 1 }); return out; }
  function plotZone(p) {
    const [x,y,w,h]=GARDEN_BEDS.flowers;
    return !p.greenhouse && p.x>=x && p.x<x+w && p.y>=y && p.y<y+h ? 'flowers' : 'vegetables';
  }
  function canReachPlot(s,p) {
    const px=s.player.x/TILE, py=s.player.y/TILE;
    const dx=Math.abs(p.x-Math.floor(px)), dy=Math.abs(p.y-Math.floor(py));
    if (Math.max(dx,dy)<=1) return true;
    if (s.mapId!=='garden' || plotZone(p)!=='flowers') return false;
    // Reach down a row from its rim. Leave ordinary fields and the greenhouse at 3x3.
    const [x,y,w,h]=GARDEN_BEDS.flowers;
    return (dx<=1 && ((py<=y && py>=y-1.75) || (py>=y+h && py<=y+h+1.75))) ||
           (dy<=1 && ((px<=x && px>=x-1.75) || (px>=x+w && px<=x+w+1.75)));
  }
  function ensurePlotRegion(s, x, y, width, height, zone = 'vegetables') {
    const present = new Set(s.plots.map(p => p.x + ',' + p.y));
    for (const p of makePlots(x, y, width, height, zone)) if (!present.has(p.x + ',' + p.y)) s.plots.push(p);
  }
  function syncGardenPlots(s) {
    if (s.quests.greenhouse) { s.flags.gardenExpanded = true; s.flags.greenhouseRestored = true; }
    ensurePlotRegion(s, ...GARDEN_BEDS.flowers, 'flowers');
    if (s.quests.gardenExtension) ensurePlotRegion(s, ...GARDEN_BEDS.extension);
    for (const p of s.plots) p.zone = plotZone(p);
    syncGreenhouse(s);
  }
  function makeOrchard() { return ORCHARD_SPOTS.map(p => ({ ...p, tree: null, plantedDay: 0, lastHarvestDay: 0 })); }
  function normalizeOrchard(s) {
    const previous = Array.isArray(s.orchard) ? s.orchard : [];
    const date = (value, fallback) => Math.max(0, Math.min(s.day, Math.floor(num(value, fallback))));
    s.orchard = ORCHARD_SPOTS.map((spot, i) => {
      const old = previous.find(p => p && p.id === spot.id) || (previous[i] && !previous[i].id ? previous[i] : {});
      const treeId = Object.prototype.hasOwnProperty.call(TREES, old.tree) ? old.tree : null;
      return { ...spot, tree: treeId, plantedDay: treeId ? date(old.plantedDay, s.day) : 0, lastHarvestDay: treeId ? date(old.lastHarvestDay, 0) : 0, h: treeId ? Math.max(0, Math.floor(num(old.h))) : 0 };
    });
    // 1-6: 원하는 곳에 심은 나무(tree-N)는 정해진 여섯 자리 뒤에 그대로 둔다.
    for (const old of previous) {
      if (!old || !/^tree-\d+$/.test(old.id) || !Object.prototype.hasOwnProperty.call(TREES, old.tree) || s.orchard.some(p => p.id === old.id)) continue;
      const map = MAPS[old.map] ? old.map : 'garden', x = num(old.x, NaN), y = num(old.y, NaN);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      s.orchard.push({ id: old.id, map, x, y, custom: true, tree: old.tree, plantedDay: date(old.plantedDay, s.day), lastHarvestDay: date(old.lastHarvestDay, 0), h: Math.max(0, Math.floor(num(old.h))) });
    }
    if (s.quests.orchardStart) s.flags.orchardUnlocked = true;
  }
  // 정렬 순서와 별개로 가방 첫 줄과 단축칸이 같은 아홉 자리를 공유한다.
  const defaultHotbarOrder = () => [0,1,3,2,4,5,6,7,8];
  function newGame() {
    return {
      version: SAVE_VERSION, hallLayoutVersion: HALL_LAYOUT_VERSION, saveSlotId: null, day: 1, minutes: 390, weather: 'sunny', mapId: 'garden',
      player: { x: 13.5 * TILE, y: 10.5 * TILE, face: 'down', hp: 120, maxHp: 120, rp: 100, maxRp: 100, level: 1, xp: 0, attack: 25 },
      gold: 180, starterToolsIssued:true, groundItems:[], inventory: { ...STARTER_TOOLS, turnip_seed: 12, carrot_seed: 3, herb_seed: 2, bread: 3 }, storage: {},
      hotbarOrder: defaultHotbarOrder(), quickSlots: ['carrot_seed','herb_seed',null,null], slotOverrides: ['hoe','water',null,'hand',null], activeSlot: 0, selectedSeed: 'turnip_seed', selectedFood: 'bread',
      greenhousePlots: [], landPlots: [], plots: [...makePlots(...GARDEN_BEDS.starter), ...makePlots(...GARDEN_BEDS.flowers, 'flowers')], orchard: makeOrchard(),
      skills: { farming: 1, combat: 1, foraging: 1, cooking: 1 }, skillXP: { farming: 0, combat: 0, foraging: 0, cooking: 0 },
      quests: { prepare: false, firstHarvest: false, gardenExtension: false, receptionFlowers: false, pantryDelivery: false, rareTrial: false, orchardStart: false, patrol: false, camp: false, greenhouse: false },
      flags: { introSeen: false, campUnlocked: false, campCleared: false, gardenExpanded: false, greenhouseRestored: false, orchardUnlocked: false, firstMealSeen: false, benchRestDay: 0 },
      relationships: { sebastian: 0, ciel: 0, bard: 0, meyrin: 0, tanaka: 0, snake: 0 },
      stats: { tilled: 0, planted: 0, watered: 0, harvested: 0, enemiesDefeated: 0, gathered: 0, cooked: 0, earned: 0, daysPlayed: 1 },
      upgrades: { hoe: 0, water: 0, fists: 0, bag: 0, satchel: 0 }, can: 30, shipping: {}, gathered: {}, openedChests: {}, talkedToday: {}, giftsToday: {}, defeated: {}, journal: [], savedAt: null
    };
  }
  function normalize(s) {
    const defaults = newGame();
    if (!s || typeof s !== 'object' || !Array.isArray(s.plots)) return null;
    for (const key of ['player','skills','skillXP','quests','flags','relationships','stats','upgrades','shipping','gathered','openedChests','talkedToday','giftsToday','defeated']) s[key] = Object.assign({}, defaults[key], s[key] || {});
    // 숙련 경험치 표를 스타듀밸리식으로 바꾼 뒤: 예전 세이브는 지금 레벨과 다음 레벨까지의 진행 비율을 그대로 새 표로 옮긴다(레벨이 내려가지 않게).
    if (!s.flags.xpCurve2) {
      for (const k of Object.keys(s.skillXP)) {
        const xp = Math.max(0, num(s.skillXP[k])), l = Math.max(1, Math.min(10, Math.floor(num(s.skills[k], 1)))), a = 90 * (l - 1) ** 2, b = 90 * l ** 2;
        const f = l >= 10 ? 0 : Math.max(0, Math.min(.99, (xp - a) / (b - a)));
        s.skillXP[k] = Math.round(SKILL_XP[l] + (l >= 10 ? 0 : f * (SKILL_XP[l + 1] - SKILL_XP[l]))); s.skills[k] = l;
      }
      s.flags.xpCurve2 = true;
    }
    s.inventory = itemCounts(s.inventory);
    s.storage = itemCounts(s.storage);
    s.shipping = itemCounts(s.shipping);
    s.groundItems = Array.isArray(s.groundItems) ? s.groundItems.filter(validGroundItem) : [];
    if (!['left','right','up','down'].includes(s.player.face)) s.player.face = 'down';
    for (const key of ['level','xp','attack']) {
      const n = s.player[key];
      if (!Number.isSafeInteger(n) || n < (key === 'level' ? 1 : 0)) s.player[key] = defaults.player[key];
    }
    s.player.xp = Math.min(s.player.xp, levelXp(s.player.level) - 1);
    s.upgrades.satchel = bagLevel(s);
    const oldKeys=Array.isArray(s.quickSlots)?s.quickSlots:Object.prototype.hasOwnProperty.call(s,'quickSlots')?[]:defaults.quickSlots;
    const validQuick=id=>stockedHotbarItem(s,id)?id:null;
    s.quickSlots=Array.from({length:QUICK_COUNT},(_,i)=>validQuick(oldKeys[i]));
    const overrides = Array.isArray(s.slotOverrides) ? s.slotOverrides : [];
    s.slotOverrides = Array.from({length:5}, (_,i)=>validQuick(overrides[i]));
    { const n=5+QUICK_COUNT,o=s.hotbarOrder; s.hotbarOrder=Array.isArray(o)&&o.length===n&&[...o].sort((x,y)=>x-y).every((v,i)=>v===i)?o.slice():Array.from({length:n},(_,i)=>i); }   // 단축칸 1~9의 순서(자리 → 칸)
    const active=Math.floor(num(s.activeSlot,0));
    s.activeSlot=active>=0&&active<5+QUICK_COUNT?active:0;
    // Missing fields belong to older saves. Explicitly cleared selections stay empty.
    for (const [key,type] of [['selectedSeed','seed'],['selectedFood','food']]) {
      if (!Object.prototype.hasOwnProperty.call(s,key)) s[key]=defaults[key];
      s[key]=stockedHotbarItem(s,s[key],[type])?s[key]:null;
    }
    // Old key 0 was a reference, not a stack. Keep 6–9 intact and never move inventory.
    const oldZero=validQuick(oldKeys[4]);
    if(oldZero){
      let pos=s.quickSlots.indexOf(oldZero);
      if(pos<0){
        pos=s.quickSlots.lastIndexOf(null);
        if(pos>=0)s.quickSlots[pos]=oldZero;
      }
      if(active===9)s.activeSlot=pos>=0?5+pos:oldZero===s.selectedSeed?2:4;
    }
    if(active===9&&!oldZero){const empty=s.quickSlots.lastIndexOf(null);s.activeSlot=empty>=0?5+empty:4;}
    if (bagUsed(s) > bagCapacity(s)) packLegacyBag(s);
    cleanHotbar(s);
    // 예전 중복 단축키는 첫 위치만 유지한다. 물건 수량은 바꾸지 않는다.
    const seenSlots=new Set();
    for(const i of s.hotbarOrder){
      const id=hotbarItem(s,i);
      if(id&&seenSlots.has(id))clearHotbarSlot(s,i);
      else if(id)seenSlots.add(id);
    }
    s.saveSlotId = validManualSlot(s.saveSlotId) ? s.saveSlotId : null;
    s.version = SAVE_VERSION; s.day = Math.max(1, Math.floor(num(s.day, 1))); s.minutes = Math.min(1440, Math.max(360, num(s.minutes, 390)));
    s.can = Number.isFinite(+s.can) ? Math.max(0, Math.min(canCapacity(s), Math.floor(+s.can))) : canCapacity(s);
    s.gold = Math.max(0, Math.floor(num(s.gold, 0))); s.weather = s.weather === 'rain' ? 'rain' : 'sunny';
    s.mapId = typeof s.mapId === "string" && Object.hasOwn(MAPS,s.mapId) ? s.mapId : 'garden';
    s.player.hp = Math.max(1, Math.min(s.player.maxHp, num(s.player.hp, 120)));
    s.player.rp = Math.max(0, Math.min(s.player.maxRp, num(s.player.rp, 100)));
    s.player.x = num(s.player.x, 13.5 * TILE); s.player.y = num(s.player.y, 10.5 * TILE);
    const savedMap=MAPS[s.mapId];
    if(savedMap.interior && s.hallLayoutVersion!==HALL_LAYOUT_VERSION){
      if([11,12].includes(s.hallLayoutVersion)){
        if(northRooms.includes(savedMap)){
          s.player.x*=northScale;s.player.y*=northScale;
        }
      }else if(s.hallLayoutVersion!==13) Object.assign(s.player,savedMap.entry);
    }
    s.hallLayoutVersion = HALL_LAYOUT_VERSION;
    s.plots = s.plots.filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.y)).map(p => Object.assign({ tilled: false, crop: null, watered: false, growth: 0, quality: 1 }, p, { crop: Object.hasOwn(CROPS,p.crop) ? p.crop : null }));
    if (!s.plots.length) s.plots = defaults.plots;
    syncGardenPlots(s);
    // 구버전에서 상자 씨앗만 사라진 경우에 한해 시험 재배를 다시 시작할 수 있게 한다.
    if (s.flags.trailReported && s.flags.boxStage === 1 &&
        !s.inventory.box_seed && !s.storage.box_seed && !s.inventory.box_sample && !s.storage.box_sample &&
        !s.groundItems.some(d=>d.id==='box_seed'||d.id==='box_sample') &&
        !allPlots(s).some(p => p.boxTrial && p.crop === 'white_strawberry')) {
      receiveItems(s, { box_seed: 1 });
    }
    normalizeOrchard(s);
    // An older save may stand inside a newly solid lamp. Step just outside
    // its base on the same map before trying the general spawn fallback.
    const {x:px,y:py}=s.player;
    for(const o of MAPS[s.mapId].solids) {
      if(o.kind!=='lamp')continue;
      const l=o.x*TILE-11,r=(o.x+o.w)*TILE+11,t=o.y*TILE-11,b=(o.y+o.h)*TILE+11;
      if(px<=l+1||px>=r-1||py<=t+1||py>=b-1)continue;
      const nearby=[[px,b],[px,t],[l,py],[r,py]].sort(([x,y],[u,v])=>Math.hypot(px-x,py-y)-Math.hypot(px-u,py-v));
      const spot=nearby.find(([x,y])=>canStand(s.mapId,x,y));
      if(spot)[s.player.x,s.player.y]=spot;
    }
    // Preserve the room or yard and the rest of the slot when new decor
    // occupies the saved tile. The new northern boundary has no back route.
    if(!canStand(s.mapId,s.player.x,s.player.y)){
      const x=s.player.x,y=s.mapId==='garden'?Math.max(8.8*TILE,s.player.y):s.player.y;
      let closest=Infinity;
      for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
        const d=i*i+j*j,px=x+i*TILE/4,py=y+j*TILE/4;
        if(d<closest && canStand(s.mapId,px,py)){closest=d;s.player.x=px;s.player.y=py;}
      }
    }
    // Imported saves can use old room coordinates now covered by furniture.
    if (!canStand(s.mapId, s.player.x, s.player.y)) {
      if (MAPS[s.mapId].interior) { const entry = MAPS[s.mapId].entry; s.player.x = entry.x; s.player.y = entry.y; s.player.face = entry.face; }
      else { s.mapId = 'garden'; s.player.x = defaults.player.x; s.player.y = defaults.player.y; s.player.face = 'down'; }
    }
    if (!Array.isArray(s.journal)) s.journal = [];
    restoreStarterTools(s);
    window.Household?.acceptFirstFish?.(s);
    return s;
  }
  function validManualSlot(id) { return Number.isInteger(id) && id >= 1 && id <= SAVE_SLOT_COUNT; }
  function slotKey(id) { return id === 'auto' ? AUTO_SAVE_KEY : validManualSlot(id) ? SAVE_SLOT_PREFIX + id : null; }
  function slotLabel(id) { return id === 'auto' ? '자동 저장' : `저장 슬롯 ${id}`; }
  function record(value) { return !!value && typeof value === 'object' && !Array.isArray(value); }
  // 방문객이 저택 식구가 된 날에도 같은 인물과는 한 번만 이야기한다.
  function talkedToday(s, id) {
    return s.household?.[id]?.spoke === s.day || s.content?.guests?.[id]?.talked === s.day;
  }
  // 인물별로 이야기를 한 바퀴씩 섞되, 새 묶음의 첫 이야기도 직전과 겹치지 않게 한다.
  function dailyTopic(s, key, count) {
    if (count < 2) return 0;
    if (!record(s.dailyTopics)) s.dailyTopics = {};
    const prev = s.dailyTopics[key];
    const valid = i => Number.isInteger(i) && i >= 0 && i < count;
    if (prev?.day === s.day && valid(prev.index)) return prev.index;
    let pool = Array.isArray(prev?.remaining) ? prev.remaining.filter(i => valid(i) && i !== prev.index) : [];
    // 화제가 늘어나면(업데이트) 새 화제를 남은 목록에 바로 섞는다. 예전 저장은 본 적 있는 가장 큰 번호 다음부터로 본다.
    if (pool.length) {
      const known = Number.isInteger(prev?.count) ? prev.count : Math.max(valid(prev?.index) ? prev.index : -1, ...pool) + 1;
      for (let i = known; i < count; i++) if (!pool.includes(i) && i !== prev?.index) pool.push(i);
    }
    if (!pool.length) pool = Array.from({length: count}, (_, i) => i);
    const choices = pool.filter(i => i !== prev?.index);
    const index = choices[Math.floor(Math.random() * choices.length)];
    s.dailyTopics[key] = {day: s.day, index, count, remaining: pool.filter(i => i !== index)};
    return index;
  }
  const IMPORT_BYTES = 4 * 1024 * 1024;
  // Keep legacy overflow and quest rewards. A single item may exceed the
  // physical chest capacity, but implausible counts must never enter a slot.
  function validTree(value, depth = 0) {
    if (depth > 48) return false;
    if (typeof value === 'number') return Number.isFinite(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER;
    if (!value || typeof value !== 'object') return true;
    if (Array.isArray(value)) return value.length <= 20000 && value.every(v => validTree(v, depth + 1));
    return Object.keys(value).every(k => k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && validTree(value[k], depth + 1));
  }
  function validCollections(s) {
    for (const key of ['inventory','storage','shipping']) {
      const items = s[key];
      if (items == null && key !== 'inventory') continue;
      if (!record(items) || !Object.values(items).every(n => Number.isSafeInteger(n) && n >= 0 && n <= 99999)) return false;
    }
    for (const key of ['flags','quests','skills','skillXP','relationships','stats','upgrades','content','tutorial']) {
      if (s[key] != null && !record(s[key])) return false;
    }
    if (s.groundItems != null && (!Array.isArray(s.groundItems) || !s.groundItems.every(validGroundItem))) return false;
    if (s.journal != null && (!Array.isArray(s.journal) || !s.journal.every(j => record(j) && Number.isFinite(j.day) && typeof j.title === 'string' && typeof j.text === 'string'))) return false;
    for (const key of ['plots','greenhousePlots','landPlots']) {
      const plots = s[key];
      if (plots == null && key !== 'plots') continue;
      if (!Array.isArray(plots) || plots.length > 4096 || !plots.every(p => record(p) &&
          Number.isFinite(p.x) && Number.isFinite(p.y) && (p.crop == null || typeof p.crop === 'string'))) return false;
    }
    return true;
  }
  function validSaveState(s) {
    // Reject broken/foreign files before normalization can supply defaults.
    return record(s) && s.version === SAVE_VERSION && record(s.player) && record(s.inventory)
      && Number.isFinite(s.day) && s.day >= 1 && Number.isFinite(s.minutes) && Number.isFinite(s.gold)
      && Number.isFinite(s.player.x) && Number.isFinite(s.player.y)
      && Number.isFinite(s.player.hp) && Number.isFinite(s.player.rp)
      && Number.isFinite(s.player.maxHp) && s.player.maxHp > 0
      && Number.isFinite(s.player.maxRp) && s.player.maxRp > 0
      && validCollections(s) && s.plots.length > 0;
  }
  function saveSnapshot(s) {
    if (!record(s) || !validTree(s)) return null;
    const copy = JSON.parse(JSON.stringify(s));
    if (!validSaveState(copy)) return null;
    const normalized = normalize(copy);
    return normalized && validCollections(normalized) ? normalized : null;
  }
  function saveSummary(s) {
    return {
      day: s.day, minutes: s.minutes, mapId: s.mapId, gold: s.gold,
      level: s.player.level, weather: s.weather, saveSlotId: s.saveSlotId,
      questsDone: Object.keys(QUESTS).filter(id => s.quests[id]).length,
      cropCount: allPlots(s).filter(p => !!p.crop).length,
      playMs: Math.max(0, Math.floor(+s.content?.playMs || 0))   // 실제로 플레이한 시간(창이 열려 있고 멈추지 않은 동안)
    };
  }
  function readPrimary(id, backup = false) {
    const base = { id, type: id === 'auto' ? 'auto' : 'manual', status: 'empty', label: slotLabel(id), savedAt: null, summary: null };
    const key = slotKey(id);
    if (!key) return { ...base, status: 'corrupt' };
    let raw;
    try { raw = localStorage.getItem(backup ? key + ".previous" : key); }
    catch (e) { return { ...base, status: 'unavailable' }; }
    if (raw === null) return base;
    try {
      const wrapper = JSON.parse(raw);
      if (!record(wrapper) || wrapper.format !== SAVE_FORMAT || wrapper.version !== 1 || wrapper.slotId !== id
        || typeof wrapper.savedAt !== 'string' || !Number.isFinite(Date.parse(wrapper.savedAt))) return { ...base, status: 'corrupt' };
      const state = saveSnapshot(wrapper.state);
      if (!state) return { ...base, status: 'corrupt' };
      if (validManualSlot(id)) state.saveSlotId = id;
      state.savedAt = wrapper.savedAt;
      return { ...base, status: 'ready', savedAt: wrapper.savedAt, summary: saveSummary(state), state };
    } catch (e) { return { ...base, status: 'corrupt' }; }
  }
  function readSlot(id) {
    const current = readPrimary(id);
    if (id !== 'auto' || !['empty','corrupt'].includes(current.status)) return current;
    const previous = readPrimary(id, true);
    return previous.status === 'ready' ? { ...previous, recovered: true } : current;
  }
  function getSaveSlots() {
    return [...Array.from({ length: SAVE_SLOT_COUNT }, (_, i) => i + 1), 'auto'].map(id => {
      const { state, ...metadata } = readSlot(id);
      return metadata;
    });
  }
  function writeSlot(s, id, preservedTime) {
    const key = slotKey(id);
    if (!key) return result(false, '올바른 저장 슬롯을 선택해 주세요.', { status: 'invalid-slot' });
    let snapshot;
    try { snapshot = saveSnapshot(s); }
    catch (e) { return result(false, '저장할 게임 데이터가 올바르지 않습니다.', { status: 'invalid-state' }); }
    if (!snapshot) return result(false, '저장할 게임 데이터가 올바르지 않습니다.', { status: 'invalid-state' });
    const savedAt = preservedTime && Number.isFinite(Date.parse(preservedTime)) ? new Date(preservedTime).toISOString() : new Date().toISOString();
    if (validManualSlot(id)) snapshot.saveSlotId = id;
    snapshot.savedAt = savedAt;
    try {
      const serialized = JSON.stringify({ format: SAVE_FORMAT, version: 1, slotId: id, savedAt, state: snapshot });
      // Never rotate corrupt data onto the last known good checkpoint.
      if (id === 'auto') {
        const raw = localStorage.getItem(key);
        const previous = key + '.previous';
        if (raw && readPrimary(id).status === 'ready') {
          if (localStorage.getItem(previous) !== raw) localStorage.setItem(previous, raw);
        }
      }
      localStorage.setItem(key, serialized);
    } catch (e) {
      return result(false, '저장하지 못했습니다. 브라우저 저장 공간을 확인하거나 저장 파일을 내보내 주세요.', { status: 'unavailable', slotId: id });
    }
    // Update the caller only after setItem succeeds. A quota/privacy failure must
    // not make the current game or its UI claim a newer saved time or slot.
    if (validManualSlot(id)) s.saveSlotId = id;
    s.savedAt = savedAt;
    return result(true, id === 'auto' ? '자동 저장했습니다.' : `${slotLabel(id)}에 저장했습니다.`, { status: 'saved', slotId: id, savedAt });
  }
  function saveSlot(s, id) {
    if (!validManualSlot(id)) return result(false, '1~3번 저장 슬롯을 선택해 주세요.', { status: 'invalid-slot' });
    return writeSlot(s, id);
  }
  // Gameplay actions and periodic saves write only this separate checkpoint.
  function save(s) { return writeSlot(s, 'auto'); }
  function loadSlot(id) { return slotKey(id) ? readSlot(id).state || null : null; }
  function load() {
    const slots = getSaveSlots();
    const ready = slots.filter(s => s.status === 'ready').sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt) || (a.id === 'auto' ? -1 : b.id === 'auto' ? 1 : a.id - b.id));
    for (const slot of ready) { const state = loadSlot(slot.id); if (state) return state; }
    // Compatibility for callers that still use load() before the one-time migration.
    if (slots.some(s => s.status !== 'empty')) return null;
    try { const raw = localStorage.getItem(SAVE_KEY); return raw === null ? null : saveSnapshot(JSON.parse(raw)); }
    catch (e) { return null; }
  }
  function migrateLegacySave() {
    let marker;
    try { marker = localStorage.getItem(SAVE_MIGRATION_KEY); }
    catch (e) { return result(false, '이 브라우저의 저장 공간에 접근할 수 없습니다.', { status: 'unavailable', migrated: false }); }
    if (marker === '1') return result(true, '', { status: 'already-migrated', migrated: false });
    const slots = getSaveSlots();
    if (slots.some(s => s.status === 'unavailable')) return result(false, '이 브라우저의 저장 공간에 접근할 수 없습니다.', { status: 'unavailable', migrated: false });
    // Any existing v5 entry, including a damaged entry, belongs to the user.
    // Never overwrite it while trying to migrate an older backup.
    if (slots.some(s => s.status !== 'empty')) return result(true, '', { status: 'existing-slots', migrated: false });
    let legacy, legacyRaw;
    try {
      legacyRaw = localStorage.getItem(SAVE_KEY);
    } catch (e) {
      return result(false, '기존 저장 공간에 접근할 수 없습니다. 원본 저장은 그대로 보관되어 있습니다.', { status: 'unavailable', migrated: false });
    }
    if (legacyRaw === null) return result(true, '', { status: 'no-legacy', migrated: false });
    try {
      legacy = saveSnapshot(JSON.parse(legacyRaw));
    } catch (e) {
      return result(false, '기존 저장을 읽지 못했습니다. 원본 저장은 그대로 보관되어 있습니다.', { status: 'invalid-legacy', migrated: false });
    }
    if (!legacy) return result(false, '기존 저장 데이터가 올바르지 않습니다. 원본 저장은 그대로 보관되어 있습니다.', { status: 'invalid-legacy', migrated: false });
    const first = writeSlot(legacy, 1, legacy.savedAt);
    if (!first.ok) return { ...first, migrated: false };
    // A failed autosave or marker write cannot invalidate the successful manual
    // migration; the next attempt sees slot 1 and will leave it untouched.
    let autoSaved = false;
    if (readSlot('auto').status === 'empty') autoSaved = writeSlot(legacy, 'auto', first.savedAt).ok;
    let marked = false;
    try { localStorage.setItem(SAVE_MIGRATION_KEY, '1'); marked = true; } catch (e) { /* Slot 1 is already durable. */ }
    return result(true, '기존 진행을 저장 슬롯 1로 옮겼습니다.', { status: 'migrated', migrated: true, slotId: 1, savedAt: first.savedAt, autoSaved, marked });
  }
  // Inventory keeps total item counts for recipes and hotkeys. Occupied slots
  // and the visible stacks are derived from the same counts, so selling,
  // eating, planting or depositing automatically merges partial stacks.
  function validItem(id) {
    return typeof id === 'string' && Object.prototype.hasOwnProperty.call(ITEMS, id);
  }
  function stockedHotbarItem(s, id, types) {
    if (!validItem(id) || (types && !types.includes(ITEMS[id].type))) return false;
    const count = Math.floor(num(s.inventory?.[id]));
    return Number.isSafeInteger(count) && count > 0;
  }
  // 모든 단축칸은 가방의 물건을 참조한다. 물건을 옮겨도 수량은 그대로다.
  // hotbarOrder는 화면 순서만 바꾼다. 모든 등록 경로는 내부 번호로 변환한 뒤 여기로 들어온다.
  function hotbarItem(s, i) {
    if (i >= 5) return s.quickSlots[i - 5];
    return s.slotOverrides?.[i] || (i === 2 ? s.selectedSeed : i === 4 ? s.selectedFood : null);
  }
  function setHotbarSlot(s, i, id) {
    if (!Number.isInteger(i) || i < 0 || i >= 5 + QUICK_COUNT ||
        !stockedHotbarItem(s, id)) return false;
    if (!Array.isArray(s.slotOverrides)) s.slotOverrides = Array(5).fill(null);
    // 이미 올려 둔 물건을 다른 번호로 끌면 두 칸을 맞바꾼다.
    const displaced = hotbarItem(s,i);
    for(let j=0; j<5+QUICK_COUNT; j++){
      if(j!==i && hotbarItem(s,j)===id){
        clearHotbarSlot(s,j);
        if(displaced!==id && stockedHotbarItem(s,displaced))writeHotbarSlot(s,j,displaced);
        break;
      }
    }
    writeHotbarSlot(s,i,id);
    return true;
  }
  function writeHotbarSlot(s,i,id) {
    const type=ITEMS[id].type;
    if (i >= 5) s.quickSlots[i-5] = id;
    else if (i === 2 && type === 'seed') { s.slotOverrides[i]=null; s.selectedSeed=id; }
    else if (i === 4 && type === 'food') { s.slotOverrides[i]=null; s.selectedFood=id; }
    else {
      if (i===2) s.selectedSeed=null;
      if (i===4) s.selectedFood=null;
      s.slotOverrides[i]=id;
    }
  }
  // 칸 순서를 바꿔도 내부 번호는 같다. 가방 수량이나 현재 선택은 건드리지 않는다.
  function clearHotbarSlot(s, index) {
    if (!Number.isInteger(index)) return false;
    if (index >= 0 && index < 5 && s.slotOverrides?.[index]) s.slotOverrides[index] = null;
    else if (index === 2 && s.selectedSeed) s.selectedSeed = null;
    else if (index === 4 && s.selectedFood) s.selectedFood = null;
    else if (index >= 5 && index < 5 + QUICK_COUNT && s.quickSlots[index - 5]) s.quickSlots[index - 5] = null;
    else return false;
    return true;
  }
  // Clean up inventory references without moving slots or changing the active key.
  function cleanHotbar(s) {
    if (!s || typeof s !== 'object') return false;
    let changed = false;
    for (const [key, type] of [['selectedSeed','seed'],['selectedFood','food']]) {
      if (s[key] != null && !stockedHotbarItem(s, s[key], [type])) { s[key] = null; changed = true; }
    }
    for (const slots of [s.quickSlots,s.slotOverrides]) {
      if (!Array.isArray(slots)) continue;
      for (let i=0; i<slots.length; i++) {
        if (slots[i] != null && !stockedHotbarItem(s, slots[i])) {
          slots[i] = null;
          changed = true;
        }
      }
    }
    return changed;
  }
  function itemCounts(source) {
    const out = {};
    for (const [id, value] of Object.entries(source || {})) {
      const n = Math.floor(num(value));
      if (validItem(id) && Number.isSafeInteger(n) && n > 0) out[id] = n;
    }
    return out;
  }
  // 구버전의 기본 도구를 한 번만 실물로 지급한다. 기존 짐을 밀어내지 않는다.
  function restoreStarterTools(s) {
    const old=s.toolDrop;
    const ids=Object.keys(STARTER_TOOLS);
    const pending=ids.filter(id=>!s.inventory[id]&&!s.storage[id]&&!s.groundItems.some(d=>d.id===id)&&
      (!s.starterToolsIssued || (Array.isArray(old?.items)&&old.items.includes(id))));
    delete s.toolDrop;
    if (!s.starterToolsIssued) {
      while (pending.length && bagUsed(s)<bagCapacity(s)) {
        const id=pending.shift();
        s.inventory[id]=1;
        autoQuick(s,id);
      }
      s.starterToolsIssued=true;
    }
    if(!pending.length)return;
    const m=typeof old?.map==='string' && Object.hasOwn(MAPS,old.map) && MAPS[old.map];
    const valid=m&&Number.isFinite(old.x)&&Number.isFinite(old.y)&&old.x>=0&&old.y>=0&&old.x<m.w*TILE&&old.y<m.h*TILE;
    const pos=valid?old:s.player;
    s.toolDrop={map:valid?old.map:s.mapId,x:pos.x,y:pos.y,items:pending};
  }
  function canReachTools(s) {
    const d=s.toolDrop;
    return !!d && d.map===s.mapId && Math.hypot(d.x-s.player.x,d.y-s.player.y)<=TILE*1.65;
  }
  function pickUpTools(s) {
    if (!canReachTools(s)) return result(false,'도구 꾸러미 가까이로 가세요.');
    const names=[],d=s.toolDrop;
    while(d.items.length) {
      const id=d.items[0];
      if(!Object.hasOwn(STARTER_TOOLS,id)||s.inventory[id]||s.storage?.[id]){d.items.shift();continue;}
      if(!addItem(s,id,1))break;
      names.push(ITEMS[id].name);d.items.shift();
    }
    if(!d.items.length)delete s.toolDrop;
    if(!names.length)return bagFull();
    save(s);
    return result(true,'주운 도구 · '+names.join(', ')+(d.items.length?' · 남은 도구 '+d.items.length+'개':''));
  }
  function bagLevel(s) {
    return Math.max(0, Math.min(UPGRADES.satchel.maxLevel, Math.floor(num(s.upgrades?.satchel))));
  }
  function bagCapacity(s) { return 20 + 10 * bagLevel(s); }
  function bagUsed(s) {
    let used = 0;
    for (const [id, n] of Object.entries(s.inventory)) {
      if (validItem(id) && n > 0) used += Math.ceil(n / stackSize(id));
    }
    return used;
  }
  function bagStacks(s, ids = Object.keys(s.inventory)) {
    const out = [], capacity = bagCapacity(s);
    for (const id of new Set(ids)) {
      if (!validItem(id)) continue;
      for (let n = s.inventory[id], k = stackSize(id); n > 0 && out.length < capacity; n -= k) {
        out.push({ id, qty: Math.min(n, k) });
      }
    }
    return out;
  }
  function roomFor(s, id) {
    if (!validItem(id)) return 0;
    const k = stackSize(id), partial = num(s.inventory[id]) % k;
    return Math.max(0, bagCapacity(s) - bagUsed(s)) * k + (partial ? k - partial : 0);
  }
  // Work only on a scratch bag. A failed preview can be discarded without undoing any changes.
  function previewExchange(inventory, capacity, additions, costs) {
    for (const [id, n] of Object.entries(costs || {})) {
      if (!takeFromInventory(inventory, id, n)) return false;
    }
    for (const [id, n] of Object.entries(additions || {})) {
      if (!validItem(id) || !Number.isSafeInteger(n) || n < 0) return false;
      inventory[id] = num(inventory[id]) + n;
    }
    return bagUsed({ inventory }) <= capacity;
  }
  function canFit(s, additions, costs = {}) {
    return previewExchange({ ...s.inventory }, bagCapacity(s), additions, costs);
  }
  function bagFull() {
    return result(false, '가방에 자리가 부족합니다. 물건을 보관함에 옮겨 주세요.', { status: 'bag-full' });
  }
  // Content modules (collection book) observe every item the player obtains.
  const hooks = {};
  // Korean object/subject particles chosen by the final syllable (받침).
  function josa(word, consonant, vowel) { const t = String(word || ''), c = t.charCodeAt(t.length - 1) - 0xac00; return t + (c >= 0 && c <= 11171 && c % 28 ? consonant : vowel); }
  function obtained(s, id) { try { hooks.obtain?.(s, id); } catch (e) { /* never block an item grant */ } }
  // 화면 왼쪽부터 빈자리를 찾는다. 같은 물건의 수량이 늘어날 때는 순서를 유지한다.
  function autoQuick(s, id) {
    if(!Array.isArray(s.quickSlots)||!stockedHotbarItem(s,id))return;
    const order=s.hotbarOrder||defaultHotbarOrder();
    if(order.some(i=>hotbarItem(s,i)===id))return;
    const slot=order.find(i=>!stockedHotbarItem(s,hotbarItem(s,i)));
    if(slot!=null)setHotbarSlot(s,slot,id);
  }
  function bagLayout(s,ids) {
    const rest=bagStacks(s,ids);
    const row=(s.hotbarOrder||defaultHotbarOrder()).map(i=>{
      const id=hotbarItem(s,i),at=rest.findIndex(stack=>stack.id===id);
      return at<0 ? {id:null,qty:0} : rest.splice(at,1)[0];
    });
    return row.concat(rest);
  }
  function addItem(s, id, n = 1) {
    if (!Number.isSafeInteger(n) || n <= 0 || n > roomFor(s, id)) return false;
    const fresh = !num(s.inventory[id]);
    s.inventory[id] = num(s.inventory[id]) + n;
    if (fresh) autoQuick(s, id);
    obtained(s, id);
    return true;
  }
  // 정원 수레(저택 기여): 가방에 안 들어가는 수확물·채집물은 수레가 보관함으로 실어 나른다.
  let cartLog = null;
  function canStow(s, id, n = 1) { return roomFor(s, id) >= n || (!!s.estate?.cart && validItem(id)); }
  function stow(s, id, n = 1) {
    if (!validItem(id) || !Number.isSafeInteger(n) || n <= 0) return false;
    const k = Math.min(n, roomFor(s, id));
    if (k < n && !s.estate?.cart) return false;
    if (k) addItem(s, id, k);
    if (n > k) {
      if (!record(s.storage)) s.storage = {};
      s.storage[id] = num(s.storage[id]) + (n - k); obtained(s, id);
      cartLog = { id, n: (cartLog?.id === id ? cartLog.n : 0) + n - k };
    }
    return true;
  }
  const takeCartNote = () => { const c = cartLog; cartLog = null; return c; };
  // 특상(_prime)·최상(_gold)도 같은 물건으로 센다. 보통 것을 요구하는 납품·의뢰·재료에 좋은 것도 낼 수 있다.
  // 다음 레벨까지 필요한 경험치. 레벨이 오를수록 가파르게(예전: 레벨×160).
  const levelXp = lv => 120 * Math.max(1, lv) * Math.max(1, lv);
  // 돌·바위·나무를 치우는 데 드는 횟수. 처음에는 여러 번 쳐야 하고, 작업 장갑을 개량하고 채집 숙련이 오를수록 줄어든다
  // (장갑 한 단계마다 −25%, 채집 레벨마다 −4%, 가장 줄어도 처음의 30%).
  function clearHits(s, base) {
    const glove = Math.max(0, Math.floor(num(s?.upgrades?.fists))), lv = Math.max(1, skillLevel(s?.skills?.foraging));
    const k = Math.max(.3, 1 - .25 * glove - .04 * (lv - 1));
    return Math.max(1, Math.ceil(base * k));
  }
  const QUALITY = ['', '_prime', '_gold'];
  const graded = id => typeof id === 'string' && !/_(prime|gold)$/.test(id) && !!ITEMS[id + '_prime'];
  function owned(s, id) { return graded(id) ? QUALITY.reduce((sum, q) => sum + num(s.inventory?.[id + q]), 0) : num(s.inventory?.[id]); }
  function takeFromInventory(inventory, id, n) {
    if (!validItem(id) || !Number.isSafeInteger(n) || n < 0 || owned({ inventory }, id) < n) return false;
    // 보통 것부터 쓰고, 모자란 만큼만 특상·최상에서 꺼낸다.
    let left = n;
    for (const key of graded(id) ? QUALITY.map(q => id + q) : [id]) {
      if (!left) break;
      const take = Math.min(left, num(inventory[key])); if (!take) continue;
      inventory[key] -= take; left -= take;
      if (!inventory[key]) delete inventory[key];
    }
    return true;
  }
  function removeItem(s, id, n = 1) {
    if (n === 0 || !takeFromInventory(s.inventory, id, n)) return false;
    cleanHotbar(s);
    return true;
  }
  // 한 칸을 비우면 해당 묶음만 현재 맵과 층에 남긴다. 줍기는 신규 획득으로 집계하지 않는다.
  function validGroundItem(d) {
    if (!record(d) || !validItem(d.id) || typeof d.map!=='string' || !Object.hasOwn(MAPS,d.map)) return false;
    const m=MAPS[d.map];
    if (!Number.isInteger(d.qty) || d.qty<1 || d.qty>stackSize(d.id) ||
        !Number.isFinite(d.x) || d.x<0 || d.x>=m.w*TILE || !Number.isFinite(d.y) || d.y<0 || d.y>=m.h*TILE ||
        (d.map==='maze' ? !Number.isSafeInteger(d.floor)||d.floor<1 : d.floor!==0)) return false;
    if (d.levels!=null && (!record(d.levels) || !Object.entries(d.levels).every(([k,n])=>
        /^(?:[1-9]|10)$/.test(k)&&Number.isInteger(n)&&n>0) || Object.values(d.levels).reduce((a,b)=>a+b,0)!==d.qty)) return false;
    return true;
  }
  function groundFloor(s) {
    return s.mapId==='maze' ? s.content?.combat?.maze?.floor || MAPS.maze.mazeFloor : 0;
  }
  function sameGround(s,d) {
    return d.map===s.mapId && d.floor===groundFloor(s);
  }
  function groundDistance(s,d) {
    return sameGround(s,d) ? Math.hypot(d.x-s.player.x,d.y-s.player.y) : Infinity;
  }
  const PICKUP_RANGE=TILE*1.65;
  function nearestGroundItem(s) {
    let best=null,range=PICKUP_RANGE;
    for (const d of s.groundItems||[]) {
      const distance=groundDistance(s,d);
      if (distance<=range && roomFor(s,d.id)>0) { best=d;range=distance; }
    }
    return best;
  }
  function dropItem(s,id,qty) {
    if (!validItem(id) || !Number.isSafeInteger(qty) || qty<1 || qty>stackSize(id) || !(s.inventory[id]>=qty))
      return result(false,'가방을 다시 확인해 주세요.');
    const list=s.groundItems??=[];
    if (list.length>=20000) return result(false,'먼저 바닥에 놓은 물건을 주워 주세요.');
    const p=s.player, d={map:s.mapId,floor:groundFloor(s),x:p.x,y:p.y,id,qty};
    // 벽이나 화단은 피하고, 가까운 곳에 빈자리가 없으면 발밑에 둔다.
    const nearby=list.filter(o=>groundDistance(s,o)<TILE*2.5);
    for (const [dx,dy] of [[.74,.64],[-.74,.64],[0,1.32],[1.08,-.2],[-1.08,-.2],[1.35,.85],[-1.35,.85],[.83,-1],[-.83,-1],[0,-1.3]]) {
      const x=p.x+TILE*dx,y=p.y+TILE*dy;
      if (canStand(d.map,x,y) && canStand(d.map,(x+p.x)/2,(y+p.y)/2) &&
          !nearby.some(o=>Math.hypot(o.x-x,o.y-y)<TILE*.62)) { d.x=x;d.y=y;break; }
    }
    if(!validGroundItem(d))return result(false,'여기에는 내려놓을 수 없습니다.');
    window.GardenVariety?.moveGroundLevels(s,d,qty,false);
    removeItem(s,id,qty);
    list.push(d);
    return result(true,`${ITEMS[id].name} ×${qty} 내려놓음`);
  }
  function pickUpItem(s,d) {
    const index=s.groundItems?.indexOf(d)??-1;
    if (index<0 || groundDistance(s,d)>PICKUP_RANGE) return result(false,'물건 가까이로 가세요.');
    const id=d.id, n=Math.min(d.qty,roomFor(s,id));
    if (!n) return bagFull();
    window.GardenVariety?.moveGroundLevels(s,d,n,true);
    const prev=num(s.inventory[id]);
    s.inventory[id]=prev+n;
    if (!prev) autoQuick(s,id);
    d.qty-=n;
    if (!d.qty) s.groundItems.splice(index,1);
    return result(true,`${ITEMS[id].name} ×${n}${d.qty?' · 바닥에 '+d.qty+'개 남음':''}`);
  }
  // Rewards must not prevent quest completion. The caller saves only once
  // after applying all the quest/combat state changes, including this grant.
  function receiveItems(s, items) {
    const packed = {}, stored = {};
    for (const [id, n] of Object.entries(itemCounts(items))) {
      const take = Math.min(n, roomFor(s, id));
      if (take) {
        packed[id] = take;
        const fresh = !num(s.inventory[id]);
        s.inventory[id] = num(s.inventory[id]) + take;
        if (fresh) autoQuick(s, id);
      }
      if (take < n) {
        stored[id] = n - take;
        s.storage[id] = num(s.storage[id]) + stored[id];
      }
      if (n > 0) obtained(s, id);
    }
    return { packed, stored, text: Object.keys(stored).length ? '보관함으로 이동 · ' + inventoryText(stored) : '' };
  }
  function packLegacyBag(s) {
    // Older saves had no capacity. Preserve bound items and variety before
    // assigning surplus stacks, without iterating once per legacy unit.
    const previous = s.inventory;
    const priority = new Set([s.selectedSeed, s.selectedFood, ...s.quickSlots, ...(s.slotOverrides || []), ...Object.keys(previous)]);
    s.inventory = {};
    const first = {}, rest = {};
    for (const id of priority) {
      if (!validItem(id) || !previous[id]) continue;
      first[id] = Math.min(previous[id], stackSize(id));
      if (previous[id] > stackSize(id)) rest[id] = previous[id] - stackSize(id);
    }
    receiveItems(s, first);
    receiveItems(s, rest);
  }
  // 수량과 품종을 함께 옮긴다. 저장은 호출자가 한 동작(일괄 이동 포함)을 끝낸 뒤 한 번만 한다.
  function moveStack(s, id, qty, intoBag, chest) {
    const key = chest?.id ?? 'c0';
    const stored = key === 'c0' ? s.storage : chest.items;
    const from = intoBag ? stored : s.inventory;
    const to = intoBag ? s.inventory : stored;
    if (!validItem(id) || !Number.isSafeInteger(qty) || qty <= 0 || num(from[id]) < qty) {
      return result(false, '옮길 물건의 수량을 확인해 주세요.');
    }
    if (intoBag && qty > roomFor(s, id)) return bagFull();
    if (!Number.isSafeInteger(num(to[id]) + qty)) return result(false, '한 번에 옮길 수 있는 수량을 초과했습니다.');
    const fresh = intoBag && !num(to[id]);
    const move = () => {
      from[id] -= qty;
      if (!from[id]) delete from[id];
      to[id] = num(to[id]) + qty;
    };
    const variety = window.GardenVariety;
    if (variety) variety.transfer(s, intoBag ? key : 'bag', intoBag ? 'bag' : key, id, move);
    else move();
    if (fresh) autoQuick(s, id);
    cleanHotbar(s);
    return result(true, (intoBag ? '가방으로 이동 · ' : '보관함으로 이동 · ') + ITEMS[id].name + ' ' + qty + '개');
  }
  function moveAndSave(s, id, qty, intoBag) {
    const r = moveStack(s, id, qty, intoBag);
    if (r.ok) save(s);
    return r;
  }
  function deposit(s, id, qty = 1) { return moveAndSave(s, id, qty, false); }
  function withdraw(s, id, qty = 1) { return moveAndSave(s, id, qty, true); }
  function hasItems(s, costs) { return Object.entries(costs || {}).every(([id, n]) => owned(s, id) >= n); }
  function spendItems(s, costs) { for (const [id, n] of Object.entries(costs || {})) removeItem(s, id, n); }
  function inventoryText(items) { return Object.entries(items || {}).map(([id, n]) => `${ITEMS[id]?.name || id} ${n}`).join(' · '); }
  // 숙련 경험치: 스타듀밸리와 같은 누적 경험치 표(1레벨 100 · 5레벨 2,150 · 10레벨 15,000).
  // 피니안은 Lv.1에서 시작하므로 Lv.2~9는 스타듀 1~8레벨 문턱, Lv.10은 스타듀 10레벨 문턱.
  const SKILL_XP = [0, 0, 100, 380, 770, 1300, 2150, 3300, 4800, 6900, 15000];
  const skillLevel = xp => { let l = 1; while (l < 10 && num(xp) >= SKILL_XP[l + 1]) l++; return l; };
  function gainSkill(s, key, amount) { s.skillXP[key] = num(s.skillXP[key]) + amount; s.skills[key] = Math.max(num(s.skills[key], 1), skillLevel(s.skillXP[key])); }
  // 작물·요리 경험치: 스타듀밸리 농사 공식(값이 비쌀수록 조금 더)
  const priceXP = price => Math.max(1, Math.round(16 * Math.log(0.018 * num(price) + 1)));
  function advanceMinutes(s, minutes) { s.minutes = Math.min(1440, s.minutes + Math.max(0, num(minutes))); return result(true, '', { exhausted: s.minutes >= 1440, dayEnded: s.minutes >= 1440 }); }
  function benchRestStatus(s) {
    const near = MAPS[s.mapId]?.objects.some(o=>o.rest && Math.hypot(s.player.x-o.x*TILE,s.player.y-o.y*TILE)<=100);
    if (!near) return result(false,'쉴 수 있는 의자 가까이로 와 주세요.');
    if (s.player.rp >= s.player.maxRp) return result(false, '기력이 가득 찼습니다.');
    if (s.minutes >= 1410) return result(false, '시간이 늦었습니다. 3층 침대에서 쉬어 주세요.');
    const recovered = Math.min(15, s.player.maxRp - s.player.rp);
    return result(true, `30분 쉬었습니다. 기력 +${Math.round(recovered)}`, { recovered });
  }
  function restAtBench(s) {
    const status = benchRestStatus(s);
    if (!status.ok) return status;
    s.player.rp += status.recovered;
    advanceMinutes(s, 30);
    save(s);
    return status;
  }
  // Seasonal crops pause outdoors out of season; the restored greenhouse beds grow all year.
  function greenhousePlot(p) {
    return !!p?.greenhouse;   // 온실 안의 밭에는 greenhouse 표시가 붙는다
  }
  function cropInSeason(s, cropId, p) {
    const c = CROPS[cropId];
    if (!c || !Array.isArray(c.seasons)) return true;
    if (p && greenhousePlot(p) && s.flags?.greenhouseRestored) return true;
    return c.seasons.includes(getSeason(s).index);
  }
  function getSeason(s) { const index = Math.floor((s.day - 1) / 28) % 4; return { index, name: ['봄','여름','가을','겨울'][index], day: ((s.day - 1) % 28) + 1, year: Math.floor((s.day - 1) / 112) + 1 }; }
  function duskLight(s){
    const ramp=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
    return ramp((s.minutes-945)/115)*(1-ramp((s.minutes-1125)/100))*(s.weather==='rain'?.16:1);
  }
  function estateCredit(s){
    return Object.values(QUESTS).filter(q=>q.giver==='세바스찬' && s.quests[q.id]).length;
  }
  function patrolSupply(s){
    if(estateCredit(s)<2 || s.flags.supplyDay===s.day)return result(false,'오늘은 받을 순찰 식량이 없습니다.');
    const first=!s.flags.patrolPacked;
    const delivery=receiveItems(s,{bread:1});
    s.flags.supplyDay=s.day;s.flags.patrolPacked=true;save(s);
    return result(true,['순찰용 빵 1개를 받았습니다.',delivery.text].filter(Boolean).join(' '),{first});
  }
  function reportTrail(s){
    if(!s.flags.seedLabel || s.flags.trailReported)return result(false,'보고할 표찰이 없습니다.');
    s.flags.trailReported=true;
    s.journal.unshift({day:s.day,title:'삼나무 상자의 표찰',text:'장작더미에서 시험 종자 상자의 표찰을 찾았다. 다음 운반 때는 숲에서 상자를 확인한 뒤 들이기로 했다.'});
    s.journal=s.journal.slice(0,30);save(s);
    return result(true,'표찰의 출처를 확인했습니다.');
  }
  function boxTrial(s,id){
    const f=s.flags,stage=f.boxStage||0;
    if(!f.trailReported)return result(false,'먼저 표찰을 보고하세요.');
    if(stage===0 && id==='sebastian'){
      if(!addItem(s,'box_seed'))return bagFull();
      f.boxStage=1;
    }else if(stage===2 && id==='bard' && removeItem(s,'box_sample')){
      f.boxStage=3;f.boxDinner=s.day+(7-s.day%7)%7;
    }else if(stage===3 && id==='bard' && s.day>=f.boxDinner){
      f.boxStage=4;
    }else if(stage===4 && id==='ciel'){
      f.boxStage=5;
      s.journal.unshift({day:s.day,title:'흰 열매의 쓰임새',text:'생과와 졸인 백딸기를 비교했다. 도련님께서 향이 살아 있는 생과를 첫 견본으로 정하셨다.'});
      s.journal=s.journal.slice(0,30);
    }else return result(false,'아직 준비되지 않았습니다.');
    save(s);return result(true,'시험 재배 기록을 갱신했습니다.');
  }
  function featuredCrop(s,offset=0) {
    const order=['carrot','potato','strawberry','rose','turnip','herb'];
    return order[(Math.floor((s.day-1)/7)+offset)%order.length];
  }
  function shippingPrice(s,id) {
    const base=ITEMS[id]?.sell||0;
    const price=id===featuredCrop(s)?Math.round(base*1.5):base;
    return hooks.price?Math.round(hooks.price(s,id,price)):price; // 주력 작물 같은 가격 보정
  }
  function shippingQuote(s) {
    const base = Object.entries(s.shipping).reduce((sum, [id, count]) => sum + shippingPrice(s, id) * count, 0);
    const bonus = hooks.shippingBonus?.(s) || 0;
    return { base, bonus, total: base + bonus };
  }
  const TASTINGS = [
    {name:'밭에서 온 첫 수프', costs:{turnip:2,carrot:1}, note:'순무와 당근으로 저택의 첫 시식 수프를 준비합니다.'},
    {name:'응접실의 꽃과 차', costs:{rose:1,tea:1}, note:'저택 오른쪽 화단의 장미로 상을 꾸미고, 허브 두 잎으로 차를 끓이세요.'},
    {name:'정원 딸기 시식', costs:{strawberry:2,bread:1}, note:'갓 거둔 딸기를 빵에 곁들여 팬텀 사의 시식상에 올립니다.'}
  ];
  function tastingStatus(s){
    const record=s.tasting||{}, served=Math.max(0,Math.floor(num(record.served)));
    const menu=TASTINGS[served%TASTINGS.length];
    const entries=Object.entries(menu.costs).map(([id,need])=>({
      id,need,paid:Math.min(need,Math.max(0,Math.floor(num(record.paid?.[id]))))
    }));
    return {menu,entries,served,daysLeft:(7-s.day%7)%7,ready:entries.every(e=>e.paid===e.need)};
  }
  // 저택 생활이 열리는 시점: 순무 납품을 마치지 않아도 4일째가 되거나 작물을 3개 거두면 손님·시식회·후속 의뢰가 열린다.
  function opened(s){
    if(!s?.quests)return false;
    if(s.flags?.opened)return true;
    const yes=!!s.quests.firstHarvest||num(s.day)>=4||num(s.stats?.harvested)>=3;
    if(yes&&s.flags)s.flags.opened=true;
    return yes;
  }
  function deliverTasting(s,id){
    const st=tastingStatus(s), entry=st.entries.find(e=>e.id===id);
    if(!opened(s)||!entry)return result(false,'아직 시식회 준비가 시작되지 않았습니다.');
    const quantity=Math.min(entry.need-entry.paid,owned(s,id));
    if(quantity<1||!removeItem(s,id,quantity))return result(false,'맡길 재료가 없습니다.');
    s.tasting={served:st.served,paid:Object.fromEntries(st.entries.map(e=>[e.id,e.paid+(e===entry?quantity:0)]))};
    save(s);
    return result(true,`${ITEMS[id].name} ${quantity}개를 바르도에게 맡겼습니다.`);
  }
  function serveTasting(s){
    if(!opened(s) || s.day%7!==0)return '';
    const st=tastingStatus(s);
    if(!st.ready)return '시식상에 맡긴 재료는 다음 주까지 주방에 보관합니다.';
    s.tasting={served:st.served+1,paid:{}};
    const gain=AFFINITY.award(s,'bard',5);
    const reward=receiveItems(s,{lunch:1});
    const text=st.menu.name+' 시식을 마쳤습니다. 바르도 '+AFFINITY.text(gain)+' · 순찰용 도시락 1개.'+
      (st.served===0?' 주방에서 감자와 허브로 도시락을 만드는 조리법을 배웠습니다.':'')+
      (reward.text?' '+reward.text:'');
    // 일지는 피니가 쓴 글: 보상 수치 대신 있었던 일만
    s.journal.unshift({day:s.day,title:st.menu.name,text:st.menu.name+' 시식회를 열었다. 바르도 씨가 순찰용 도시락을 싸 주었다.'+(st.served===0?' 감자와 허브로 도시락 만드는 법도 배웠다.':'')});
    s.journal=s.journal.slice(0,30);
    return text;
  }
  function sleep(s) {
    let grew = 0, ready = 0;
    const plots = allPlots(s);
    for (const p of plots) {
      if (p.crop && plotWet(s, p) && cropInSeason(s, p.crop, p)) { const c = CROPS[p.crop]; if (p.growth < c.days) { p.growth++; grew++; } if (p.growth >= c.days) ready++; }
    }
    const shipped = { ...s.shipping };
    const { total: income, bonus: shipBonus } = shippingQuote(s);
    hooks.clearShippingBonus?.(s);
    s.gold += income; s.stats.earned += income; s.shipping = {};
    if (s.content && s.content.shipLate) { s.shipping = itemCounts(s.content.shipLate); delete s.content.shipLate; }
    const tastingReport=serveTasting(s);
    s.day++; s.minutes = 360; s.weather = hooks.weather ? hooks.weather(s) : (getSeason(s).day !== 1 && Math.random() < .24 ? 'rain' : 'sunny');
    for (const p of plots) p.watered = !p.greenhouse && s.weather === 'rain' && p.tilled;
    let irrigated=0;
    if(s.estate?.irrigation && s.weather!=='rain'){
      for(const p of s.plots) {
        if(p.crop && p.growth<CROPS[p.crop].days){p.watered=true;if(++irrigated===8)break;}
      }
    }
    s.player.hp = s.player.maxHp; s.player.rp = s.player.maxRp;
    // 아침에는 3층 피니안과 바르도의 방, 피니의 침대 옆에서 일어난다(침대가 없으면 예전처럼 뒤뜰).
    { const bed = MAPS.hall3?.objects?.find(o => o.id === 'bed'), wake = bed && [[.8, 1.4], [-1.2, .8], [0, 1.2], [1.2, .8]].map(([dx, dy]) => [(bed.x + dx) * TILE, (bed.y + dy) * TILE]).find(([x, y]) => canStand('hall3', x, y));
      if (wake) { s.mapId = 'hall3'; s.player.x = wake[0]; s.player.y = wake[1]; }
      else { s.mapId = 'garden'; s.player.x = 13.5 * TILE; s.player.y = 10.5 * TILE; }
      s.player.face = 'down'; }
    s.talkedToday = {}; s.giftsToday = {}; for (const k of Object.keys(s.gathered || {})) if (!(s.day - (+s.gathered[k] || 0) < 3)) delete s.gathered[k]; s.defeated = {}; s.stats.daysPlayed++;
    save(s);
    return result(true, `${getSeason(s).name} ${getSeason(s).day}일 아침입니다.${s.weather === 'rain' ? ' 비가 밭에 물을 주고 있어요.' : ' 맑은 날입니다.'}${irrigated?` 저장통으로 ${irrigated}칸에 물을 줬습니다.`:''}${ready ? ` 수확할 작물이 ${ready}칸 있습니다.` : ''}${income ? ` 출하 수익 ${coinJosa(income,'을','를')} 받았습니다.` : ''}`, { tastingReport, shipped, income, shipBonus, grew, irrigated, ready, day: s.day, weather: s.weather });
  }
  // 물뿌리개: 한 번 채우면 몇 칸까지 줄 수 있다. 비면 연못·물받이·세면대에서 다시 긷는다. 개량하면 용량이 는다.
  const WATER_SOURCES = ['pond', 'birdbath', 'basin'];
  function canCapacity(s) { return 30 + 15 * Math.max(0, Math.floor(num(s?.upgrades?.water))); }
  function nearWater(s, x, y, reach = 30) {
    return (MAPS[s.mapId]?.solids || []).some(o => WATER_SOURCES.includes(o.kind) && x > o.x * TILE - reach && x < (o.x + o.w) * TILE + reach && y > o.y * TILE - reach && y < (o.y + o.h) * TILE + reach);
  }
  function refillCan(s) {
    const cap = canCapacity(s);
    if (num(s.can) >= cap) return result(false, `물뿌리개가 이미 가득 찼습니다. (${cap}/${cap})`);
    s.can = cap; save(s);
    return result(true, `물뿌리개에 물을 가득 길었습니다. (${cap}/${cap})`, { refill: true });
  }
  function payRP(s, amount = ACTION_RP) { if (s.player.rp < amount) return false; s.player.rp = Math.max(0, s.player.rp - amount); return true; }
  function hoeSize(upgrades) {
    const rows = 1 + Math.max(0, Math.min(UPGRADES.hoe.maxLevel, Math.floor(num(upgrades.hoe))));
    const cols = num(upgrades.wideHoe) > 0 ? 3 : 1;
    return { rows, cols, count: rows * cols };
  }
  const bedKey = (p, i) => p?.greenhouse ? 'gh:' + i : p?.land ? 'ld:' + i : i;
  // 첫 칸은 평소와 같은 거리에서 고른다. 미리보기와 실제 경작이 같은 좌표를 쓴다.
  function hoeArea(s, p) {
    if (!p || p.tilled || p.crop) return [];
    const plots = activePlots(s), land = p.land && window.GardenLand;
    const { rows, cols } = hoeSize(s.upgrades), cells = [];
    const dy = Math.sign(p.y - Math.floor(s.player.y / TILE));
    // 위·아래를 찍으면 그 방향으로, 같은 줄이면 아래쪽부터 뻗는다. 밭 가장자리나 이미 간 칸에 막히면
    // 반대쪽으로 이어 가서, 자리가 있는 한 개량한 줄 수만큼은 늘 갈린다(전에는 가장자리에서 한 줄만 갈렸다).
    const room = land ? land.MAX_TILLED - land.tilledCount(s) : Infinity;
    const free = (x, y) => {
      const i = plots.findIndex(q => q.x === x && q.y === y), q = plots[i];
      if (q && (q.crop || q.tilled || s.content?.sprinklers?.[bedKey(q, i)])) return false;
      return land ? !!land.tillable(s, x, y).ok : !!q && q.zone === p.zone;
    };
    if (!free(p.x, p.y)) return [];
    const first = dy || 1, ys = [0];
    for (const dir of [first, -first]) for (let n = 1; ys.length < rows && n < rows; n++) { if (!free(p.x, p.y + dir * n)) break; ys.push(dir * n); }
    for (const oy of ys) {
      for (const ox of cols === 3 ? [0, -1, 1] : [0]) {
        if (cells.length >= room) return cells;
        if ((ox || oy) && !free(p.x + ox, p.y + oy)) continue;
        cells.push({ x: p.x + ox, y: p.y + oy });
      }
    }
    return cells;
  }
  function farmAction(s, plotIndex, tool, seedId, adjacent = false) {
    const p = activePlots(s)[plotIndex]; if (!p) return result(false, '밭 위에서 농기구를 사용해 주세요.');
    let message;
    if (tool === 'hoe') {
      if (p.crop) return result(false, '작물이 자라고 있어요. 수확할 때까지 기다려 주세요.');
      if (p.tilled) return result(false, '이미 부드럽게 갈아 둔 땅입니다. 씨앗을 심어 주세요.');
      const area = hoeArea(s, p);
      if (!area.length) return result(false, '이 자리는 갈 수 없습니다.');
      if (!payRP(s, HEAVY_RP)) return result(false, '기력이 부족해요. 연못 벤치나 주방 긴의자에서 쉬어 주세요.');
      const plots = activePlots(s), tiles = [];
      // 개간지는 빈 칸 번호를 재사용하므로 첫 칸부터 순서대로 확정한다.
      for (const { x, y } of area) {
        let q = p;
        if (x !== p.x || y !== p.y) {
          q = p.land ? plots[window.GardenLand.claim(s, x, y)?.index] : plots.find(t => t.x === x && t.y === y);
        }
        if (!q) continue;
        q.tilled = true; q.watered = !q.greenhouse && s.weather === 'rain';
        tiles.push({ x, y });
      }
      s.stats.tilled += tiles.length;
      save(s);
      return result(true, tiles.length > 1 ? `밭 ${tiles.length}칸을 갈았습니다.` : '땅을 부드럽게 갈았습니다.', { plotIndex, tool, tiles });
    } else if (tool === 'water') {
      if (!p.tilled) return result(false, '먼저 괭이로 땅을 갈아 주세요.');
      if (p.watered) return result(false, '오늘은 물을 충분히 주었습니다.');
      if (num(s.can) <= 0) return result(false, '물뿌리개가 비었습니다. 연못이나 물받이 앞에서 우클릭 / X를 누르면 물을 길을 수 있어요.', { emptyCan: true });
      if (!adjacent && !payRP(s)) return result(false, '기력이 부족해요. 연못 벤치나 주방 긴의자에서 쉬어 주세요.');
      p.watered = true; s.can = num(s.can) - 1; s.stats.watered++; message = num(s.can) ? `촉촉하게 물을 주었습니다. (물 ${s.can}/${canCapacity(s)})` : '촉촉하게 물을 주었습니다. 물뿌리개가 비었어요.';
    } else if (tool === 'seed') {
      if (!p.tilled) return result(false, '먼저 괭이로 땅을 갈아 주세요.');
      if (p.crop) return result(false, '이미 작물이 자라고 있습니다.');
      const choice = seedId === undefined ? s.selectedSeed : seedId;
      const seed = ITEMS[choice] || ITEMS[choice + '_seed'];
      if (seed?.type !== 'seed' || !Object.hasOwn(CROPS, seed.crop)) return result(false, '심을 씨앗을 선택해 주세요.');
      const crop = CROPS[seed.crop];
      const flower = ['rose', 'tulip', 'sunflower'].includes(seed.crop);   // 꽃(장미·튤립·해바라기)은 화단에만
      if (flower && plotZone(p) !== 'flowers') return result(false, `${CROPS[seed.crop]?.name || '꽃'}${['tulip'].includes(seed.crop) ? '은' : '는'} 꽃 재배 화단에 심어 주세요.`);
      if (!flower && plotZone(p) === 'flowers') return result(false, '이곳은 꽃을 기르는 화단입니다. 장미·튤립·해바라기만 심을 수 있습니다. 채소와 허브, 딸기는 채소밭에 심어 주세요.');
      if (!cropInSeason(s, seed.crop, p)) return result(false, `${josa(crop.name, '은', '는')} ${crop.seasons.map(i => ['봄','여름','가을','겨울'][i]).join('·')}에 바깥 밭에서 자랍니다. 지금은 복구한 온실 밭에 심어 주세요.`);
      // 파종은 기력을 쓰지 않는다. 모든 조건을 통과한 뒤 씨앗 한 알만 사용한다.
      if (!Number.isSafeInteger(num(s.inventory[seed.id])) || !removeItem(s, seed.id, 1)) {
        return result(false, `${seed.name}이 없어요. 씨앗 상점에서 구입할 수 있습니다.`);
      }
      p.boxTrial = seed.id === 'box_seed';
      p.crop = seed.crop;
      p.growth = 0;
      p.quality = s.skills.farming >= 4 ? 2 : 1;
      s.stats.planted++;
      message = `${crop.name} 씨앗을 심었습니다. 물을 주고 ${crop.days}일 기다려 주세요.`;
    } else if (tool === 'harvest' || tool === 'hand' || tool === 'interact') {
      if (!p.crop) return result(false, p.tilled ? '씨앗을 심을 수 있는 땅입니다.' : '괭이로 땅을 갈아 보세요.');
      const c = CROPS[p.crop];
      if (p.growth < c.days) return result(false, `${c.name} · 수확까지 ${c.days - p.growth}일${p.watered ? ' · 오늘 물 주기 완료' : ' · 물이 필요해요'}`);
      const sample=p.boxTrial && s.flags.boxStage===1;
      const item = sample?'box_sample':p.crop;
      const more = sample ? 0 : Math.max(0, (c.yield || 1) - 1);
      // 수확량이 여럿이면 모두 들어갈 자리가 있을 때만 거둔다(첫 개만 들어가고 나머지가 사라지던 문제).
      if (!canStow(s, item, 1 + more) || !stow(s, item)) return bagFull();
      if(sample){s.flags.boxStage=2;p.boxTrial=false;}
      if (more) stow(s, item, more);
      s.stats.harvested++; gainSkill(s, 'farming', priceXP(c.sell));
      if (c.regrow) p.growth = c.days - c.regrow;
      else { p.crop = null; p.growth = 0; }
      p.watered = !p.greenhouse && s.weather === 'rain';
      save(s); return result(true, `${josa(c.name, '을', '를')} 수확했습니다!`, { item, amount: 1 + (sample ? 0 : Math.max(0, (c.yield || 1) - 1)), quality: p.quality, harvested: true });
    } else return result(false, '이 도구는 밭에서 사용할 수 없습니다.');
    save(s); return result(true, message, { plotIndex, tool });
  }
  function treeStatus(s, id) {
    const slot = s.orchard?.find(p => p.id === id);
    const treeId = slot && Object.prototype.hasOwnProperty.call(TREES, slot.tree) ? slot.tree : null;
    if (!treeId) return { id, tree: null, name: '빈 과수 자리', ready: false, daysRemaining: 0, stage: 'empty' };
    const spec = TREES[treeId], day = Math.max(1, Math.floor(num(s.day, 1)));
    const plantedDay = Math.max(0, Math.floor(num(slot.plantedDay, day)));
    const lastHarvestDay = Math.max(0, Math.floor(num(slot.lastHarvestDay)));
    const nextHarvest = Math.max(plantedDay + spec.days, lastHarvestDay ? lastHarvestDay + spec.regrow : 0);
    const age = Math.max(0, day - plantedDay), daysRemaining = Math.max(0, nextHarvest - day);
    return { id, tree: treeId, name: spec.name, fruit: spec.fruit, ready: daysRemaining === 0, daysRemaining,
      stage: age < 3 ? 'sapling' : age < spec.days ? 'young' : 'mature' };
  }
  function plantTree(s, id, treeId) {
    if (!s.flags.orchardUnlocked) return result(false, `세바스찬이 「새 일에 적응하면 과수원도 맡기겠다」고 했습니다. ${Object.entries(QUESTS.orchardStart?.costs || {}).map(([k, n]) => `${ITEMS[k]?.name || k} ${n}`).join(' · ')}${Object.keys(QUESTS.orchardStart?.costs || {}).length ? '을 모아 ' : ''}세바스찬에게 가져가세요.`);
    const slot = s.orchard?.find(p => p.id === id);
    if (!slot || s.mapId !== (slot.map || 'garden')) return result(false, '나무 자리 가까이에서 묘목을 심어 주세요.');
    if (!slot || !Object.prototype.hasOwnProperty.call(TREES, treeId)) return result(false, '과수원 자리와 묘목을 선택해 주세요.');
    if (slot.tree) return result(false, '이 자리에는 이미 과일나무가 자라고 있습니다.');
    const spec = TREES[treeId];
    if (!removeItem(s, spec.sapling, 1)) return result(false, `${ITEMS[spec.sapling].name}이 필요합니다.`);
    slot.tree = treeId; slot.plantedDay = s.day; slot.lastHarvestDay = 0;
    save(s);
    return result(true, `${spec.name}를 심었습니다. ${spec.days}일 뒤부터 열매를 수확할 수 있습니다.`, { tree: treeId, orchardId: id });
  }
  function harvestTree(s, id) {
    const slot = s.orchard?.find(p => p.id === id), status = treeStatus(s, id);
    if (slot && s.mapId !== (slot.map || 'garden')) return result(false, '나무 가까이에서 수확해 주세요.');
    if (!slot || !status.tree) return result(false, '이 자리에는 과일나무가 없습니다.');
    if (!status.ready) return result(false, `${status.name} · 수확까지 ${status.daysRemaining}일`);
    const spec = TREES[status.tree];
    if (!addItem(s, spec.fruit, spec.yield)) return bagFull();
    slot.lastHarvestDay = s.day; s.stats.harvested += spec.yield; gainSkill(s, 'farming', priceXP(ITEMS[spec.fruit]?.sell) * spec.yield);
    save(s);
    return result(true, `${ITEMS[spec.fruit].name} ${spec.yield}개를 수확했습니다. ${spec.regrow}일 뒤에 다시 열립니다.`,
      { item: spec.fruit, amount: spec.yield, harvested: true, orchardId: id });
  }
  function gardenBudget(s) {
    const allocated = 500 + Object.values(QUESTS).reduce((total, q) => total + (s.quests[q.id] ? q.rewards.gold : 0), 0);
    return { allocated, remaining: s.gold };
  }
  function itemUnlocked(s, id) {
    const item = validItem(id) ? ITEMS[id] : null;
    if (!item || (item.unlockQuest && !s.quests[item.unlockQuest])) return false;
    if (item.unlock && !item.unlock(s)) return false;
    if (item.type === 'seed' && item.price && Array.isArray(CROPS[item.crop]?.seasons)) return CROPS[item.crop].seasons.includes(getSeason(s).index);
    return true;
  }
  function buy(s, id, qty = 1) {
    const item = ITEMS[id];
    if (!validItem(id) || !item.price || !Number.isSafeInteger(qty) || qty <= 0) return result(false, '구입할 수 없는 물품입니다.');
    if (!itemUnlocked(s, id)) return result(false, item.unlockQuest && !s.quests[item.unlockQuest] ? `${QUESTS[item.unlockQuest].title} 업무를 마치면 구입할 수 있습니다.` : '지금은 구입할 수 없는 물품입니다.');
    const cost = item.price * qty;
    if (s.gold < cost) return result(false, `예산이 부족합니다. ${coinJosa(cost,'이','가')} 필요해요.`);
    if (!addItem(s, id, qty)) return bagFull();
    s.gold -= cost;
    save(s);
    return result(true, `${item.name} ${qty}개를 구입했습니다.`, { cost });
  }
  function sell(s, id, qty = 1) { const item = ITEMS[id]; qty = Math.max(1, Math.floor(num(qty, 1))); if (!item || !item.sell) return result(false, '판매할 수 없는 물품입니다.'); if (!removeItem(s, id, qty)) return result(false, '판매할 물품이 부족합니다.'); const income = item.sell * qty; s.gold += income; s.stats.earned += income; save(s); return result(true, `${item.name} ${qty}개 판매 · ${coin(income)}`, { income }); }
  function ship(s, id, qty = 1) { const item = ITEMS[id]; qty = Math.max(1, Math.floor(num(qty, 1))); if (!item || !item.sell || !removeItem(s, id, qty)) return result(false, '출하할 물품이 부족합니다.'); s.shipping[id] = num(s.shipping[id]) + qty; save(s); return result(true, `${item.name} ${qty}개를 출하했습니다. 내일 아침 ${coinJosa(shippingPrice(s,id) * qty,'을','를')} 받습니다.`); }
  function consume(s, id) { const item = ITEMS[id]; if (!item || item.type !== 'food') return result(false, '먹을 수 있는 물품을 선택해 주세요.'); if (s.player.hp >= s.player.maxHp && s.player.rp >= s.player.maxRp) return result(false, '체력과 기력이 모두 가득 찼습니다.'); if (!removeItem(s, id, 1)) return result(false, '이 음식이 없습니다.'); s.player.hp = Math.min(s.player.maxHp, s.player.hp + item.hp); s.player.rp = Math.min(s.player.maxRp, s.player.rp + item.rp); save(s); return result(true, `${item.name} · 체력 +${item.hp} / 기력 +${item.rp}`); }
  function craft(s, id) {
    const r = RECIPES[id];
    if (!r || !r.ingredients || (r.tasting && !s.tasting?.served)) return result(false, '아직 모르는 조리법입니다.');
    if (!hasItems(s, r.ingredients)) return result(false, `필요한 재료 · ${inventoryText(r.ingredients)}`);
    if (!canFit(s, r.output, r.ingredients)) return bagFull();
    if (!payRP(s, r.rp)) return result(false, '요리할 기력이 부족합니다.');
    spendItems(s, r.ingredients);
    for (const [item, n] of Object.entries(r.output)) addItem(s, item, n);
    s.stats.cooked++; gainSkill(s, 'cooking', priceXP(ITEMS[Object.keys(r.output)[0]]?.sell));
    save(s);
    return result(true, `${josa(r.name, '을', '를')} 만들었습니다!`, { item: id });
  }
  // 한 번에 같은 재료를 여러 개 써도 한 종류로 센다.
  function cookMinutes(s,recipe){
    const base=Math.min(60,10+10*Object.values(recipe.ingredients||{}).filter(n=>n>0).length);
    return window.GardenContent?.growth?.cookMinutes(s,base)??base;
  }
  // Each serving must fit before the next one can free more slots. Only preview guaranteed output.
  const MAX_SERVINGS = 5;
  function cookCapacity(s, recipe) {
    const inventory = { ...s.inventory }, capacity = bagCapacity(s);
    const pull = window.GardenContent?.chestPull;
    const nearby = pull?.enabled ? Object.fromEntries(Object.keys(recipe.ingredients).map(id => [id, pull.nearCount(s, id)])) : null;
    let count = 0;
    while (count < MAX_SERVINGS) {
      // Match chest-pull's optional, exact-ID loan, without moving items or variety levels.
      if (nearby) for (const [id, n] of Object.entries(recipe.ingredients)) {
        const k = Math.min(nearby[id], Math.max(0, n - num(inventory[id])));
        inventory[id] = num(inventory[id]) + k;
        nearby[id] -= k;
      }
      if (!previewExchange(inventory, capacity, recipe.output, recipe.ingredients)) break;
      count++;
    }
    return count;
  }
  // Each serving goes through the usual inventory, skill, variety and perk hooks.
  function cookBatch(s, id, count) {
    const api = window.FarmModel, recipe = RECIPES[id];
    if (!recipe || !Number.isInteger(count) || count < 1 || count > MAX_SERVINGS) return result(false, '조리법을 다시 확인해 주세요.');
    const minutes=cookMinutes(s,recipe);
    let done = 0, last;
    while (done < count) {
      if (s.minutes + minutes >= 1440) { last = result(false, '오늘은 너무 늦었습니다.'); break; }
      last = api.craft(s, id);
      if (!last.ok) break;
      api.advanceMinutes(s, minutes);
      done++;
    }
    if (!done) return last;
    api.save(s);
    return count === 1 ? last : result(true,
      `${recipe.name} · ${done}회 완성 (${done * minutes}분)${done < count ? ' · ' + last.text : ''}`, { item: id, done });
  }
  function upgrade(s, id) {
    const u = UPGRADES[id];
    if (!u || !u.maxLevel) return result(false, '이 도구는 개량할 수 없습니다.');
    const level = s.upgrades[id] || 0;
    if (level >= u.maxLevel) return result(false, '이미 최대로 개량했습니다.');
    const cost = u.cost * (level + 1);
    const materials = Object.fromEntries(Object.entries(u.materials).map(([k, n]) => [k, n * (level + 1)]));
    if (s.gold < cost || !hasItems(s, materials)) return result(false, `${coin(cost)} · ${inventoryText(materials)}가 필요합니다.`);
    s.gold -= cost; spendItems(s, materials);
    s.upgrades[id] = level + 1;
    if (id === 'water') s.can = canCapacity(s);
    if (id === 'fists') { s.player.attack += 5; s.player.maxHp += 10; s.player.hp += 10; }
    if (id === 'bag') { s.player.maxRp += 20; s.player.rp += 20; }
    save(s);
    if (id === 'satchel') return result(true, `가방이 ${bagCapacity(s)}칸으로 늘어났습니다.`);
    if (id === 'hoe' || id === 'wideHoe') return result(true, `${u.name} +${level + 1} · 한 번에 최대 ${hoeSize(s.upgrades).count}칸을 갑니다.`);
    return result(true, `${u.name} +${level + 1} · ${u.description}`);
  }
  function getQuestStatus(s, id) {
    const q = QUESTS[id]; if (!q) return { id, active: false, complete: false, claimed: false, status: 'unknown', progress: '' };
    const claimed = !!s.quests[id]; const learning = s.tutorial?.enabled === true && !s.quests[id];   // 튜토리얼 중에는 안내를 들은 뒤, 정해 둔 날부터 하나씩 연다
    const taught = !learning || ((!q.lesson || !!s.tutorial?.seen?.[q.lesson]) && (!q.from || num(s.day) >= q.from));
    const active = taught && (!q.prerequisite || (q.prerequisite === 'firstHarvest' ? opened(s) : !!s.quests[q.prerequisite])); let complete = false, progress = '';
    if (q.costs) { complete = hasItems(s, q.costs); progress = Object.entries(q.costs).map(([item, quantity]) => `${ITEMS[item].name} ${Math.min(quantity, owned(s, item))}/${quantity}`).join(' · '); }
    if (id === 'prepare') { const a = Math.min(3,s.stats.tilled), b = Math.min(3,s.stats.planted), c = Math.min(3,s.stats.watered); complete = a >= 3 && b >= 3 && c >= 3; progress = `경작 ${a}/3 · 파종 ${b}/3 · 물 주기 ${c}/3`; }
    if (id === 'patrol') { const n = num(s.stats.enemiesDefeated); complete = n >= 3; progress = `침입자 제압 ${Math.min(3,n)}/3`; }
    if (id === 'camp') { complete = !!s.flags.campCleared; progress = complete ? '대장 제압 완료' : '침입조 대장 0/1'; }
    return { id, active, complete: active && complete, ready: active && complete && !claimed, claimed, status: claimed ? 'claimed' : !active ? 'locked' : complete ? 'ready' : 'active', progress, ...q };
  }
  function claimQuest(s, id) {
    const q = QUESTS[id], status = getQuestStatus(s, id); if (!q || !status.active) return result(false, '앞의 부탁을 먼저 마쳐 주세요.'); if (status.claimed) return result(false, '이미 마친 부탁입니다.'); if (!status.complete) return result(false, status.progress);
    // Validate every cost through getQuestStatus before removing any materials.
    spendItems(s, q.costs);
    if (id === 'firstHarvest') s.flags.firstMealSeen = true;
    if (id === 'patrol') s.flags.campUnlocked = true;
    if (id === 'greenhouse') { s.flags.gardenExpanded = true; s.flags.greenhouseRestored = true; }
    if (id === 'orchardStart') s.flags.orchardUnlocked = true;
    s.quests[id] = true; s.gold += q.rewards.gold;
    if (id === 'gardenExtension' || id === 'greenhouse') syncGardenPlots(s);
    const delivery = receiveItems(s, q.rewards.items);
    const recipient = id === 'greenhouse' ? 'tanaka' : 'sebastian';
    AFFINITY.award(s, recipient, 2);
    const events = {
      prepare: ['세바스찬', '피니, 수고했습니다. 순무가 세 개 자라면 가져와 주세요.', '장미 씨앗도 챙겨 두었습니다. 장미는 하던 대로 저택 오른쪽 화단에 심으시면 됩니다.'],
      firstHarvest: ['세바스찬', '피니, 모양도 단단함도 나쁘지 않군요. 오늘 저녁에 쓰겠습니다.', '앞으로 주방 납품과 남쪽 채소밭 정비도 차례로 부탁드리겠습니다. 의뢰가 들어오면 목록을 확인해 주세요.'],
      gardenExtension: ['세바스찬', '피니, 자재는 확인했습니다. 남쪽 채소밭 쉰여섯 칸을 사용하세요.', '북쪽과 남쪽 출입구를 비워 두었습니다. 작업이 끝나면 과수원도 준비합시다.'],
      receptionFlowers: ['세바스찬', '피니, 장미 여섯 송이는 응접실 꽃꽂이에 쓰겠습니다.', '새 씨앗은 화단에 심으세요. 타나카 씨에게 온실 복구에 필요한 자재도 확인해 두었습니다.'],
      pantryDelivery: ['세바스찬', '피니, 당근과 감자는 주방으로 보내겠습니다.', '허브와 딸기 씨앗에 시험 재배용 백딸기 씨앗 여섯 개도 넣었습니다. 채소밭이나 온실에서 길러 열매 세 개를 가져오세요.'],
      rareTrial: ['세바스찬', '피니, 백딸기 세 개를 받았습니다. 크기와 상태를 확인한 뒤 주방 시식에 쓰겠습니다.', '시험 재배 결과를 장부에 적었습니다. 추가 예산과 씨앗을 받아 두세요. 수확한 포기에서는 사흘마다 다시 열매가 열립니다.'],
      orchardStart: ['세바스찬', '피니, 과수원 여섯 자리를 준비했습니다. 묘목을 한 그루씩 심으세요.', '일주일이면 첫 열매가 열립니다. 그 뒤에는 사흘마다 확인하세요. 나무에는 물을 주지 않아도 됩니다.'],
      patrol: ['세바스찬', '피니, 숲을 이용해 접근한 모양이군요. 수고했습니다.', '동쪽 오솔길에 남은 발자국이 있습니다. 충분히 준비하고 살펴보세요.'],
      camp: ['세바스찬', '피니, 이제 저택 주변도 조용해지겠군요.', '돌아오셨으니 오늘 수확물도 확인해 볼까요?'],
      greenhouse: ['타나카', '호호호. 온실 보수에 쓸 자재가 모두 모였군요.', '호호호. 유리를 모두 갈아 끼웠습니다. 이제 철이 지난 씨앗도 온실에서 기를 수 있겠군요.']
    };
    s.journal.unshift({ day: s.day, title: q.name, author: events[id][0], text: events[id].slice(1).join(' ') }); s.journal = s.journal.slice(0, 30);
    save(s);
    return result(true, [`부탁 완료 · ${q.name}`, q.reward, delivery.text].filter(Boolean).join('\n'),
      { quest: id, event: events[id], dialogue: events[id].slice(1), speaker: events[id][0], stored: delivery.stored });
  }
  function interactNPC(s, id) {
    if (NPC_NAMES[id] && !s.talkedToday[id]) {
      AFFINITY.greet(s, id);
      if (!DIALOGUE[id]) save(s);
    }
    if (!DIALOGUE[id]) return result(false, '지금은 대화할 수 없습니다.');
    let index = (s.day - 1) % DIALOGUE[id].length;
    const gardenDuties = ['gardenExtension', 'receptionFlowers', 'pantryDelivery', 'rareTrial', 'orchardStart'];
    if (id === 'sebastian') index = !s.quests.prepare ? 0 : !s.quests.firstHarvest ? 1 : gardenDuties.some(q => !s.quests[q]) ? 2 : 3;
    if (id === 'ciel' && s.quests.firstHarvest && s.day < 6) index = 1;
    if (id === 'tanaka' && s.quests.receptionFlowers && !s.quests.greenhouse) index = 1;
    const availableQuests = Object.keys(QUESTS).filter(q => QUESTS[q].giver === NPC_NAMES[id] && getQuestStatus(s,q).active && !s.quests[q]);
    const lines = [...DIALOGUE[id][index]];
    if (id === 'sebastian') {
      const pending = availableQuests.filter(q => gardenDuties.includes(q));
      const next = pending.find(q => getQuestStatus(s, q).ready) || pending[0];
      if (next) lines.push(`피니, ${QUESTS[next].title} 업무도 확인하세요. ${getQuestStatus(s, next).progress}`);
    }
    save(s); return result(true, lines.join('\n'), { speaker: NPC_NAMES[id], npc: id, dialogue: lines, lines, quests: availableQuests, relationship: s.relationships[id] });
  }
  function gift(s, npcId, itemId) {
    if (!NPC_NAMES[npcId] || !ITEMS[itemId]) return result(false, '선물할 물품을 선택해 주세요.');
    if (s.giftsToday[npcId]) return result(false, '오늘은 이미 선물을 건넸습니다.');
    if (!removeItem(s, itemId, 1)) return result(false, '이 물품을 가지고 있지 않습니다.');
    const favorites = { ciel: ['strawberry','jam'], sebastian: ['herb','tea'], bard: ['potato','carrot','lunch'], meyrin: ['rose','strawberry'], tanaka: ['tea','herb'] };
    const liked = (favorites[npcId] || []).includes(itemId); const amount = liked ? 1.1 : .5; s.relationships[npcId] = (+s.relationships[npcId] || 0) + amount; s.giftsToday[npcId] = true; save(s);
    return result(true, `${NPC_NAMES[npcId]}에게 ${josa(ITEMS[itemId].name, '을', '를')} 건넸습니다. 친밀도 +${amount}`, { liked, amount });
  }
  function gather(s, objectId, mapId = s.mapId) {
    const obj = MAPS[mapId]?.objects.find(o => o.id === objectId); if (!obj || obj.kind !== 'gather') return result(false, '채집할 수 없습니다.');
    const key = mapId + ':' + objectId; if (s.gathered[key]) return result(false, '최근에 모은 곳입니다. 사흘마다 다시 쌓입니다.');
    if (!canStow(s, obj.resource, obj.amount)) return bagFull();
    // 쌓인 재료를 줍는 일에는 기력이 들지 않는다(스타듀밸리의 채집처럼).
    s.gathered[key] = s.day; stow(s, obj.resource, obj.amount); s.stats.gathered += obj.amount; gainSkill(s,'foraging',7);
    const clue=mapId==='woods' && objectId==='woodsWoodA' && s.flags.patrolPacked && !s.flags.seedLabel;
    if(clue)s.flags.seedLabel=true;
    save(s);
    return result(true, `${ITEMS[obj.resource].name} ${obj.amount}개를 모았습니다.`, { item: obj.resource, amount: obj.amount, clue });
  }
  function openChest(s, objectId, mapId = s.mapId) {
    const obj = MAPS[mapId]?.objects.find(o => o.id === objectId); if (!obj || obj.kind !== 'chest') return result(false,'열 수 없는 상자입니다.');
    const key = mapId + ':' + objectId; if (s.openedChests[key]) return result(false,'이미 비워 둔 상자입니다.');
    if (obj.requiredFlag && !s.flags[obj.requiredFlag]) return result(false,'주변의 침입자 대장을 먼저 제압하세요.');
    const delivery = receiveItems(s, obj.loot);
    s.gold += obj.gold || 0; s.openedChests[key] = true; save(s);
    const loot = `${inventoryText(obj.loot)}${obj.gold ? ` · ${coin(obj.gold)}` : ''}`;
    return result(true, [loot, delivery.text].filter(Boolean).join('\n'), { stored: delivery.stored });
  }
  // One lazy index per map object. Old maze floors can be garbage-collected.
  // Expand each bucket by the common maximum radius so movement/sight lines
  // need just one lookup, even at a cell boundary. Larger or unusual radii
  // use the original exact scan. Keep rectangles and strict edges unchanged.
  const SOLID_CELL = TILE * 4, SOLID_PAD = 24, solidGrids = new WeakMap();
  function invalidateCollision(mapOrId) {
    const map = typeof mapOrId === 'string' ? MAPS[mapOrId] : mapOrId;
    if (map) solidGrids.delete(map);
  }
  function solidGrid(map) {
    const solids = map.solids, old = solidGrids.get(map);
    if (old && old.solids === solids && old.length === solids.length &&
        old.w === map.w && old.h === map.h) return old;
    const cols = Math.ceil(map.w * TILE / SOLID_CELL), rows = Math.ceil(map.h * TILE / SOLID_CELL);
    const grid = { solids, length: solids.length, w: map.w, h: map.h, cols, buckets: null };
    // Preserve the linear predicate for malformed editor rectangles or maps;
    // never allocate unbounded grids from externally supplied layout data.
    if (cols > 0 && rows > 0 && cols * rows <= 65536) {
      const buckets = new Array(cols * rows);
      let valid = true;
      for (const r of solids) {
        const l = r.x * TILE, t = r.y * TILE, right = (r.x + r.w) * TILE, bottom = (r.y + r.h) * TILE;
        if (![l,t,right,bottom].every(Number.isFinite) || right < l || bottom < t) { valid = false; break; }
        const x0 = Math.max(0, Math.floor((l-SOLID_PAD)/SOLID_CELL));
        const x1 = Math.min(cols-1, Math.floor((right+SOLID_PAD)/SOLID_CELL));
        const y0 = Math.max(0, Math.floor((t-SOLID_PAD)/SOLID_CELL));
        const y1 = Math.min(rows-1, Math.floor((bottom+SOLID_PAD)/SOLID_CELL));
        for (let cy=y0; cy<=y1; cy++) for (let cx=x0; cx<=x1; cx++)
          (buckets[cy*cols+cx] ||= []).push(r);
      }
      if (valid) grid.buckets = buckets;
    }
    solidGrids.set(map, grid);
    return grid;
  }
  const NO_SOLIDS = [];
  function collisionCandidates(map, x, y, radius) {
    // On tiny maps a direct scan is cheaper than a cache lookup.
    if (map.solids.length <= 8 || !Number.isFinite(radius) || radius < 0 || radius > SOLID_PAD) return map.solids;
    const g = solidGrid(map);
    return g.buckets ? g.buckets[Math.floor(y/SOLID_CELL)*g.cols+Math.floor(x/SOLID_CELL)] || NO_SOLIDS : map.solids;
  }
  // Save validation must use the same 10px radius as movement, including in
  // narrow rear passages. Interaction sight lines pass an explicit zero.
  function canStand(mapId, x, y, radius = 10) {
    const map = MAPS[mapId]; if (!map || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (x < TILE * .6 || y < TILE * .6 || x > map.w * TILE - TILE * .6 || y > map.h * TILE - TILE * .6) return false;
    const inBed = ([bx,by,w,h]) => x+radius>bx*TILE && x-radius<(bx+w)*TILE && y+radius>by*TILE && y-radius<(by+h)*TILE;
    if (flowerBeds[mapId]?.some(inBed)) return false;
    // Facilities supplied by extensions are live (including edit-mode ignore
    // and save-slot state). Do not cache these transient provider results.
    if (bedProviders.length && extraBeds(mapId).some(inBed)) return false;
    return !collisionCandidates(map, x, y, radius).some(r => x + radius > r.x * TILE && x - radius < (r.x + r.w) * TILE && y + radius > r.y * TILE && y - radius < (r.y + r.h) * TILE);
  }
  // 화단 위처럼 설 수 없는 곳에 있으면 가장 가까운 설 수 있는 지점(없으면 null).
  function nearestStand(mapId, x, y, maxTiles = 6) {
    if (canStand(mapId, x, y)) return { x, y };
    const step = TILE / 4;
    for (let r = 1; r <= maxTiles * 4; r++) {
      let best = null, bd = Infinity;
      for (let a = -r; a <= r; a++) for (const [dx, dy] of [[a, -r], [a, r], [-r, a], [r, a]]) {
        const px = x + dx * step, py = y + dy * step, d = Math.hypot(dx, dy);
        if (d < bd && canStand(mapId, px, py)) { best = { x: px, y: py }; bd = d; }
      }
      if (best) return best;
    }
    return null;
  }
  // Lamp bases can fall between two adjacent tile centres. Sample a finer
  // grid outdoors, including the first and last steps off the grid. The
  // 16px stride is narrower than a walker's 20px collision diameter.
  // A path search is synchronous. Snapshot its blockers once, then query
  // only local cells; regular live movement keeps the authoritative canStand.
  function pathStandQuery(mapId){
    const map=MAPS[mapId],cell=TILE*3,grid=new Map();
    const insert=(x,y,w,h)=>{
      const r={l:x*TILE,t:y*TILE,r:(x+w)*TILE,b:(y+h)*TILE};
      for(let cy=Math.floor(r.t/cell);cy<=Math.floor(r.b/cell);cy++)
        for(let cx=Math.floor(r.l/cell);cx<=Math.floor(r.r/cell);cx++){
          let row=grid.get(cy);if(!row)grid.set(cy,row=new Map());
          let bucket=row.get(cx);if(!bucket)row.set(cx,bucket=[]);bucket.push(r);
        }
    };
    for(const r of map.solids)insert(r.x,r.y,r.w,r.h);
    for(const r of flowerBeds[mapId]||[])insert(...r);
    for(const r of extraBeds(mapId))insert(...r);
    return (x,y,radius=10)=>{
      if(!Number.isFinite(x)||!Number.isFinite(y)||x<TILE*.6||y<TILE*.6||x>map.w*TILE-TILE*.6||y>map.h*TILE-TILE*.6)return false;
      for(let cy=Math.floor((y-radius)/cell);cy<=Math.floor((y+radius)/cell);cy++)
        for(let cx=Math.floor((x-radius)/cell);cx<=Math.floor((x+radius)/cell);cx++){
          const bucket=grid.get(cy)?.get(cx);
          if(bucket)for(const b of bucket)if(x+radius>b.l&&x-radius<b.r&&y+radius>b.t&&y-radius<b.b)return false;
        }
      return true;
    };
  }
  function outdoorPath(mapId,from,to,opts){
    const m=MAPS[mapId],step=TILE/3,W=m.w*3,H=m.h*3,stand=pathStandQuery(mapId);
    const point=k=>({x:k%W*step,y:Math.floor(k/W)*step});
    // 사람(NPC)은 집 벽과 화분 사이 좁은 띠를 지나다니지 않는다(창문에서 나오는 것처럼 보인다). 출발·도착 근처는 예외.
    const avoid=opts?.avoid&&m.npcAvoid||null,nearEnds=(x,y)=>Math.hypot(x-from.x,y-from.y)<TILE*1.6||Math.hypot(x-to.x,y-to.y)<TILE*1.6;
    const block=opts?.block;
    const banned=(x,y)=>(!!block&&!nearEnds(x,y)&&block(x,y))||(!!avoid&&!nearEnds(x,y)&&avoid.some(r=>x>=r.x*TILE&&x<=(r.x+r.w)*TILE&&y>=r.y*TILE&&y<=(r.y+r.h)*TILE));
    const clear=(a,b)=>{
      const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/4);
      for(let i=1;i<=n;i++){const x=a.x+i*dx/n,y=a.y+i*dy/n;if(!stand(x,y,10)||banned(x,y))return false;}
      return true;
    };
    const end={x:to.x,y:to.y};
    if(clear(from,end))return [end];
    const prev=new Int32Array(W*H).fill(-2), queue=[];
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const k=(Math.round(from.y/step)+j)*W+Math.round(from.x/step)+i;
      if(clear(from,point(k))){prev[k]=-1;queue.push(k);}
    }
    let best=-1,dist=Infinity,found=false;
    const cost=opts?.cost;
    if(cost){
      // 사람마다 다른 길: 칸마다 비용(1 + 다른 사람 길·취향)을 더한 가장 싼 길. 칸 묶음 정렬은 간단한 이진 힙.
      const g=new Float64Array(W*H).fill(Infinity),h=[],push=(d,k)=>{h.push([d,k]);let i=h.length-1;while(i){const j=(i-1)>>1;if(h[j][0]<=h[i][0])break;[h[i],h[j]]=[h[j],h[i]];i=j;}},
        pop=()=>{const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===i)break;[h[i],h[m]]=[h[m],h[i]];i=m;}}return top;};
      const hx=k=>{const p=point(k);return (Math.abs(p.x-end.x)+Math.abs(p.y-end.y))/step;};   // A*: 남은 거리로 먼저 볼 칸을 고른다
      for(const k of queue){g[k]=0;push(hx(k),k);}
      while(h.length){
        const [f,k]=pop(),gd=g[k];if(f>gd+hx(k)+1e-9)continue;
        const p=point(k),d=Math.hypot(p.x-end.x,p.y-end.y);
        if(d<dist){dist=d;best=k;}
        if(d<=step*2 && clear(p,end)){found=true;best=k;break;}
        for(const next of [k+1,k-1,k+W,k-W]){
          if(prev[next]===-3)continue;
          const q=point(next);
          if(prev[next]===-2&&(!stand(q.x,q.y,10)||banned(q.x,q.y))){prev[next]=-3;continue;}
          const nd=gd+1+cost(q.x,q.y);
          if(nd>=g[next])continue;
          g[next]=nd;prev[next]=k;push(nd+hx(next),next);
        }
      }
    } else
    for(let i=0;i<queue.length;i++){
      const k=queue[i],p=point(k),d=Math.hypot(p.x-end.x,p.y-end.y);
      if(d<dist){dist=d;best=k;}
      if(d<=step*2 && clear(p,end)){found=true;best=k;break;}
      for(const next of [k+1,k-1,k+W,k-W]){
        if(prev[next]!==-2)continue;
        const q=point(next);
        // The map rim is wider than a step, so no row can wrap around.
        if(!stand(q.x,q.y,10)||banned(q.x,q.y)){prev[next]=-3;continue;}
        prev[next]=k;queue.push(next);
      }
    }
    if(!found&&opts&&(avoid||block))return opts.block&&avoid?outdoorPath(mapId,from,to,{block,cost}):cost?outdoorPath(mapId,from,to,{cost}):outdoorPath(mapId,from,to);   // 띠를 피해서는 갈 수 없는 곳이면 원래 길로
    const path=found?[end]:[];
    for(let k=best;k>=0;k=prev[k]){
      const p=point(k),a=path[0],b=path[1];
      if(b&&((p.x===a.x&&a.x===b.x)||(p.y===a.y&&a.y===b.y)))path.shift();
      path.unshift(p);
    }
    return path.length?path:[{x:from.x,y:from.y}];
  }
  MAPS.garden.npcAvoid=[{x:0,y:7.6,w:18.4,h:2.9},{x:21.6,y:7.6,w:24,h:2.9}];   // 저택 벽 앞 화분 뒤쪽 띠(뒷문 앞 18.4~21.6은 통로)
  function getMap(s) { return MAPS[typeof s === 'string' ? s : s.mapId] || MAPS.garden; }
  function getRoom(s) { const x = s.player.x / TILE, y = s.player.y / TILE; return getMap(s).rooms?.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || null; }
  window.FarmModel = { START_BUDGET: 500, STARTER_TOOLS, dropItem, pickUpItem, sameGround, nearestGroundItem, canReachTools, pickUpTools, AFFINITY, ACTION_RP, HEAVY_RP, FISH_RP, payRP, talkedToday, dailyTopic, IMPORT_BYTES, saveSnapshot, registerBeds, extraBeds, nearestStand, canCapacity, nearWater, refillCan, hallAt, gardenPaths, GARDEN_BEDS, GARDEN_PLANTINGS, FORECOURT_BORDERS, canReachPlot, GARDEN_REVISION, SAVE_VERSION, HOUSE_WIDTH, HOUSE_AXIS, GIFT_TYPES, hooks, cropInSeason, greenhousePlot, boxTrial, duskLight, estateCredit, patrolSupply, reportTrail, tastingStatus, deliverTasting, featuredCrop, shippingPrice, shippingQuote, TILE, QUICK_COUNT, SAVE_KEY, SAVE_SLOT_COUNT, MANOR_FURNITURE_SCALE, CROPS, TREES, ITEMS, MAPS, QUESTS, RECIPES, UPGRADES, NPC_NAMES,
    opened, owned, levelXp, clearHits, cookBatch, cookMinutes, cookCapacity, STACK_SIZE, stackSize, bagCapacity, bagUsed, bagStacks, bagLayout, defaultHotbarOrder, canFit, roomFor, receiveItems, moveStack, deposit, withdraw, cleanHotbar, clearHotbarSlot, hotbarItem, setHotbarSlot,
    newGame, normalize, load, save, getSaveSlots, saveSlot, loadSlot, migrateLegacySave, addItem, removeItem, advanceMinutes, sleep, benchRestStatus, restAtBench,
    autoQuick, stow, canStow, takeCartNote, syncGardenPlots, bedKey, hoeSize, hoeArea, activePlots, allPlots, plotWet, farmAction, treeStatus, plantTree, harvestTree, gardenBudget, itemUnlocked, sell, ship, buy, consume, craft, upgrade, claimQuest, interactNPC, gift, gather, openChest, canStand, invalidateCollision, outdoorPath, getMap, getRoom, getQuestStatus, getSeason, gainSkill, SKILL_XP, skillLevel, inventoryText };
})();
