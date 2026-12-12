/* The manor shares the garden's ground projection. Static floor finishes,
 * wall panels and furniture are cached; actors and portals keep model coords. */
(function () {
  'use strict';
  const Base = window.WorldRenderer, T = 48;
  const { project, unproject } = window.GardenProjectionB;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const fill = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const oval = (c, x, y, rx, ry, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  const poly = (c, points, color) => { c.fillStyle = color; c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.fill(); };
  const planPixel = (map,x,y) => { const pos=window.FarmModel.hallAt(x,y,map); return {x:pos.x*T,y:pos.y*T}; };
  const floorThemes = [null, 'foyer','upperLanding','atticLanding'];
  const runners = [null, '#762536','#1f4055','#28514a'];
  // The room id selects both the paper above the dado rail and the floor.
  // Paint these finishes into the static canvases, never over a moving actor.
  function scheme(paper, wall, motif, panel, floor, field, second) {
    return {paper,wall,motif,panel,floor,field,second};
  }
  const finishes = {
    foyer:         scheme('damask','#213e4b','#e1bb6e','#482d28','marble','#ebdfc5','#43525a'),
    crossHall:     scheme('damask','#213e4b','#e1bb6e','#482d28','marble','#ebdfc5','#43525a'),
    kitchen:       scheme('glaze','#eae2cc','#4d8079','#607971','check','#d6d6ba','#859f96'),
    washroom:      scheme('glaze','#c3d8d5','#466977','#527280','octagon','#a8c8bf','#477879'),
    reception:     scheme('damask','#893c52','#f6c37f','#674133','chevron','#a66742','#8b4c37'),
    dining:        scheme('trellis','#285a57','#ebbd7e','#69412f','basket','#96664b','#84553d'),
    musicRoom:     scheme('floret','#534260','#e5b980','#573641','chevron','#a16d56','#895947'),
    servicePassage:scheme('boards','#b29875','#725d44','#775645','stone','#ac9b84','#978875'),
    grandFoyer:    scheme('damask','#173e43','#f6ce7e','#563427','marble','#f5e5bf','#375056'),
    silverPantry: scheme('trellis','#295360','#daa967','#54342d','octagon','#dfd7c3','#497272'),
    packingRoom:  scheme('boards','#947455','#dcc086','#5b3b30','boards','#ab7951','#976844'),
    gardenOffice: scheme('vine','#46674a','#dfbf7c','#61402e','basket','#ab815b','#856141'),
    winterSalon:   scheme('vine','#568080','#fff0bb','#755343','basket','#cb9c70','#b68760'),
    upperLanding:  scheme('trellis','#203653','#e9c486','#563223','octagon','#d5c6a5','#493b37'),
    upperCrossHall:scheme('trellis','#203653','#e9c486','#563223','octagon','#d5c6a5','#493b37'),
    study:         scheme('damask','#285653','#cfaa65','#583d2c','chevron','#845540','#704433'),
    library:       scheme('boards','#896143','#e4b674','#4d3329','basket','#9f7051','#805439'),
    cielBedroom:   scheme('floret','#294669','#deaf63','#493644','chevron','#927363','#7c5947'),
    privateLounge: scheme('vine','#87a596','#f9e7c1','#744e38','basket','#bc986e','#a78869'),
    francesRoom:   scheme('trellis','#43675a','#e5c989','#624733','basket','#a47c57','#8c6247'),
    somaRoom:      scheme('floret','#743e72','#ffcd69','#67384a','octagon','#cca469','#834448'),
    agniRoom:      scheme('stripe','#d09958','#ffedb3','#79452f','boards','#a96c45','#bf8451'),
    phippsRoom:    scheme('stripe','#465e7c','#ebdab7','#543a39','chevron','#a28060','#87644d'),
    greyRoom:      scheme('damask','#a294ac','#f6edcf','#6b5862','marble','#efdfd5','#c0b0bd'),
    ninaRoom:      scheme('trellis','#b96576','#ffd79d','#723a43','basket','#c58a68','#ae7054'),
    lauRoom:       scheme('vine','#265852','#dac473','#633631','boards','#8d4d40','#a15a45'),
    roseGuestRoom: scheme('rose','#f4cabc','#af526b','#b8836a','chevron','#d5aa87','#bf9070'),
    pictureGallery:scheme('stripe','#33435b','#e5be71','#492b26','basket','#976643','#865437'),
    mapVestibule:  scheme('boards','#927050','#e3c899','#5e4939','basket','#a18057','#8c684c'),
    atticLanding:  scheme('stripe','#456254','#f0d29e','#553c2e','boards','#ae805b','#996d4f'),
    atticCrossHall:scheme('stripe','#456254','#f0d29e','#553c2e','boards','#ae805b','#996d4f'),
    bootRoom:      scheme('boards','#8e7153','#efd6a3','#5c4639','stone','#998878','#ae9b82'),
    servantsRoom:  scheme('stripe','#a1b59a','#fff0c7','#866347','boards','#bf996b','#cea878'),
    staffBedroom:  scheme('rose','#e7c4be','#a24c58','#875748','basket','#c59877','#b6876b'),
    snakeRoom:     scheme('vine','#537469','#c5d99d','#4f5036','boards','#9b8261','#aa9272'),
    westVestibule: scheme('stripe','#b4b591','#fff0c7','#806047','boards','#ab835d','#bd956b'),
    eastVestibule: scheme('stripe','#b4b591','#fff0c7','#806047','boards','#ab835d','#bd956b'),
    linenRoom:     scheme('glaze','#d9e3d9','#7999a0','#748786','check','#dee2ce','#bfcfc3'),
    workRoom:      scheme('boards','#ab8d69','#f5da96','#735440','boards','#a5815f','#b2906c'),
    butlerRoom:    scheme('trellis','#424952','#cfb288','#4c3632','chevron','#835a47','#704a3c'),
    stewardRoom:   scheme('lattice','#e2cf9e','#99704a','#614834','mat','#cbbb84','#b7aa76'),
    serviceLanding:scheme('damask','#213e4b','#e1bb6e','#482d28','marble','#ebdfc5','#43525a'),
    mainStairLanding:scheme('trellis','#203653','#e9c486','#563223','octagon','#d5c6a5','#493b37'),
    bathRoom:      scheme('glaze','#83adb1','#345e66','#537072','check','#d9dfcb','#8fa9a6'),
    linenPressRoom:scheme('stripe','#a27e65','#f0dbb4','#6e4932','boards','#be9669','#af8056'),
    staffGallery0: scheme('glaze','#c4ddd7','#417a85','#45696a','octagon','#dcdfcf','#487e86'),
    staffGallery1: scheme('vine','#aab694','#f8e9bd','#805f44','boards','#be9669','#af8056'),
    staffGallery2: scheme('trellis','#ba8690','#ffe9c4','#82574d','basket','#c49a76','#ac8367')
  };
  function roomFloor(c, x, y, w, h, style) {
    const {floor,field,second,panel}=style;
    c.save(); c.translate(x,y); c.beginPath(); c.rect(0,0,w,h); c.clip();
    fill(c,0,0,w,h,panel);
    const board=(x,y,w,h,i)=>{
      const long=w>h;
      fill(c,x,y,w-1,h-1,i%2?field:second);
      fill(c,x,y,long?w-1:2,long?2:h-1,'#ffeac84c');
      fill(c,x+w-3,y+2,2,h-3,'#43242330');
      fill(c,x+3,y+h-3,w-4,2,'#43242333');
      for(let k=1;k<=3;k++){
        const n=Math.abs((i*11+x*3+y*5+k*31)%19),delta=4+k*3+n%3;
        if(long)fill(c,x+5+n,y+delta,w*.29,2,'#47241122');
        else fill(c,x+delta,y+5+n,2,h*.29,'#47241122');
      }
      const t=4+Math.abs(i*7)%11;
      if(long)fill(c,x+t,y+8,w*.42,2,'#643d2b27');
      else fill(c,x+8,y+t,2,h*.42,'#643d2b27');
    };
    if(floor==='chevron'){
      // Interlock perpendicular four-to-one staves, then set the parquet on the diagonal.
      c.save();c.translate(w/2,h/2);c.rotate(Math.PI/4);
      const n=Math.ceil(Math.hypot(w,h)/36)+5;
      for(let j=-n;j<n;j++) for(let i=-(n+8)-((j-n)%8);i<n;i+=8) {
        board(i*18,j*18,72,18,j); board((i+4)*18,j*18,18,72,j+1);
      }
      c.restore();
    }else if(floor==='basket'){
      for(let j=0;j*60<h;j++)for(let i=0;i*60<w;i++)for(let k=0;k<3;k++){
        if((i+j)%2)board(i*60+k*20,j*60,20,60,k+1);
        else board(i*60,j*60+k*20,60,20,k);
      }
    }else if(floor==='boards'||floor==='stone'){
      const stone=floor==='stone', span=stone?68:134, depth=stone?38:26;
      for(let j=0; j*depth<h; j++) for(let i=-1;i*span<w;i++){
        const dx=i*span+(j%2)*span/2,dy=j*depth;
        if(stone){
          fill(c,dx,dy,span-2,depth-2,(i+j)%3?field:second);
          fill(c,dx+2,dy+1,span-6,2,'#fff4e045');
        }else board(dx,dy,span,depth,i+j);
      }
    }else if(floor==='mat'){
      for(let j=0;j*80<h;j++)for(let i=0;i*144<w;i++){
        const x=i*144,y=j*80;
        fill(c,x,y,144,80,'#52583c');fill(c,x+4,y+1,136,78,(i+j)%2?field:second);
        for(let k=4;k<78;k+=4)fill(c,x+4,y+k,136,1,'#71674138');
      }
    }else{
      const marble=floor==='marble',octagon=floor==='octagon',size=marble?64:octagon?46:38;
      for(let j=0;j*size<h;j++)for(let i=0;i*size<w;i++){
        const xx=i*size,yy=j*size;
        fill(c,xx,yy,size-1,size-1,octagon||((i+j)%2===0)?field:second);
        fill(c,xx+2,yy+1,size-4,2,'#fff8e781');fill(c,xx+1,yy+3,2,size-6,'#fff8e753');
        if(marble){
          for(let k=0;k<4;k++)fill(c,xx+9+k*8,yy+13+k*5+(i*3+j*7)%19,11,3,'#fffaf519');
        }
        if(octagon||marble){
          jewel(c,xx,yy,octagon?11:8,octagon?second:panel);
          if(marble){
            for(const k of [8,14,21,35,47]){
              const u=(i*5+j*7+k)%31;
              fill(c,xx+k,yy+u+8,7,2,'#fffaf531');
            }
          }
          jewel(c,xx,yy,octagon?4:2,'#f2d398');
        }
      }
    }
    // Narrow double inlay sits below the rugs and doesn't cross the jambs.
    for(const [offset,color] of [[2,panel],[6,'#f5d79b'],[9,panel+'88']]){
      fill(c,offset,offset,w-2*offset,2,color);fill(c,offset,h-offset-2,w-2*offset,2,color);
      fill(c,offset,offset,2,h-2*offset,color);fill(c,w-offset-2,offset,2,h-2*offset,color);
    }
    c.restore();
  }
  const wallpaperRail = height => height-(height<100?18:47);
  function wallpaper(c,w,h,style) {
    const {paper,wall,motif,panel}=style, soft=motif+'91';
    c.save(); c.beginPath();c.rect(2,0,w-4,h);c.clip();
    fill(c,0,0,w,h,wall);
    if(paper==='glaze'){
      for(let y=0;y<h;y+=18)for(let x=-(y/18%2)*17;x<w;x+=34){
        fill(c,x,y,34,18,motif+'77');fill(c,x+1,y+1,32,16,wall);
        fill(c,x+2,y+2,30,2,'#fffdea8b');fill(c,x+4,y+4,7,2,'#fffdea66');
      }
      fill(c,0,h-14,w,12,motif);for(let x=9;x<w;x+=18)jewel(c,x,h-8,5,wall);
    }else if(paper==='boards'||paper==='lattice'){
      const size=paper==='lattice'?26:62;
      for(let x=0;x<w;x+=size){
        fill(c,x,0,5,h,panel);fill(c,x+5,0,2,h,soft);
        if(paper==='boards'){
          fill(c,x+10,16,size-16,h-23,panel+'88');fill(c,x+13,19,size-22,h-29,wall);
          jewel(c,x+size/2+2,h*.54,6,soft);
        }
      }
      if(paper==='lattice')for(let y=19;y<h;y+=22)fill(c,0,y,w,3,panel);
    }else{
      const step=paper==='stripe'?28:paper==='trellis'?36:44;
      for(let y=0;y<h;y+=4)fill(c,0,y,w,2,y%8?'#240f2215':'#fff3c510');
      for(let x=0;x<w;x+=step){
        if(paper==='stripe'||paper==='rose'){
          fill(c,x,0,9,h,panel+'29');fill(c,x+10,0,2,h,soft);fill(c,x+14,0,1,h,soft);
        }
        for(let y=21+(x/step%2)*step/2;y<h+18;y+=step){
          const cx=x+step/2;
          if(paper==='trellis'||paper==='floret'){
            for(let i=-step/2;i<step/2;i+=2)for(const side of [-1,1])fill(c,cx+i,y+side*i,2,2,motif+'46');
            jewel(c,cx,y,4,motif);
            if(paper==='floret')for(const d of [-1,1]){
              jewel(c,cx+8*d,y,4,soft);jewel(c,cx,y+8*d,4,soft);
            }
          }else if(paper==='damask'){
            jewel(c,cx,y-7,6,soft);jewel(c,cx,y+7,4,soft);
            for(const d of [-1,1]){
              jewel(c,cx+8*d,y-1,4,soft);fill(c,cx+4*d-2,y+1,4,4,soft);
              fill(c,cx+13*d-1,y-4,2,7,soft);jewel(c,cx+13*d,y-7,2,motif);
            }
            fill(c,cx-6,y+4,12,2,motif);
            for(const sign of [-1,1])for(let k=0;k<5;k++){
              fill(c,cx+sign*(15-k*2)-1,y+1+k*3,3,4,soft);
              fill(c,cx+sign*(7-k)-1,y-10-k*2,2,3,motif+'80');
            }
          }else if(paper==='rose'||paper==='vine'){
            for(let i=-22;i<22;i+=2)fill(c,cx+4*Math.sin(i/7),y+i,2,2,paper==='rose'?'#65805c97':soft);
            for(const d of [-1,1]){
              jewel(c,cx+d*8,y+d*7,4,paper==='rose'?'#799066':soft);
              fill(c,cx+4*d-2,y+d*6,5,2,soft);
            }
            jewel(c,cx,y,6,paper==='rose'?motif:soft);jewel(c,cx-1,y-1,3,'#ffdeb9');
          }else jewel(c,cx+6,y,3,soft);
        }
      }
    }
    c.restore();
  }

  const TYPE_FRAME = { bed: 0, sofa: 1, table: 15, chair: 5, shelf: 2, stove: 7, piano: 8, bench: 5, desk:3, banquet:4, tea:15, urn:16, mirror:17, tub:18, candle:19, books:2, counter:9, china:6, linen:10, trunk:12, musicDesk:3, prepIsland:20, sink:21, crockery:22, baking:23, formalTable:24, displayHutch:25, diningChair:26, silverCart:27, giltSofa:28, salonChair:29, marbleTea:30, grandPiano:31, harp:32, scoreStand:33, earlDesk:34, globe:35, libraryCase:36, canopyBed:37, armoire:38, vivarium:39, roseBed:40, dressingTable:41, guestScreen:42, guestLuggage:43,
    ridingBed:44, saddleRack:45, princeBed:46, marigoldChest:47, teakBed:48, spiceChest:49, campaignBed:50, uniformValet:51, silverBed:52, dessertCart:53, quiltBed:54, dressForm:55, lacquerBed:56, celadonCabinet:57, potRack:60, mangle:61, hallClock:62, bust:63, cloche:64, chaise:65, cello:66, mapCabinet:67, bookWheel:68, crestChest:69, gardenRack:70, sewingMachine:71, keyCabinet:72, teaBrazier:73, bootStand:74, cuttingTable:75,
    emeraldSofa:76, divan:77, teakSeat:78, navySeat:79, silverSeat:80, berrySeat:81, jadeSeat:82,
    roseSeat:83, mantel:84, cheval:85, craneScreen:86, oakArmoire:87, fern:14, basin:11 };

  Object.assign(TYPE_FRAME,{
    ridingBed:108,princeBed:109,teakBed:110,campaignBed:111,silverBed:112,
    quiltBed:113,lacquerBed:114,roseBed:115,bed:116,
    linenPress:154,bootStand:142,dressForm:143,uniformValet:144,dessertCart:145,
    linen:146,mangle:147,sewingMachine:148,celadonCabinet:149,tub:150
  });
  const directions={
    diningChair:{up:92,side:96},salonChair:{up:93,side:97},giltSofa:{up:94,side:98},
    chair:{up:95,side:99},books:{side:100},libraryCase:{side:100},desk:{side:101},
    musicDesk:{side:101},displayHutch:{side:103},emeraldSofa:{up:104,side:105},
    sofa:{up:104,side:105},bench:{up:106},tea:{side:107},table:{side:107}
  };

  // All material work is in two-world-unit pixels on the room's static canvas.
  // Even the window reflections therefore follow the floor's perspective.
  function pool(c, x, y, w, h, tint) {
    c.save(); c.translate(x, y); c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    if (g) {
      g.addColorStop(0, tint); g.addColorStop(1, tint.slice(0, 7) + '00');
      c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    }
    c.restore();
  }
  function jewel(c, x, y, r, color) {
    for (let i = 0; i < r; i += 2) {
      fill(c, x - r + i, y + i, 2 * (r - i), 2, color);
      fill(c, x - r + i, y - i - 2, 2 * (r - i), 2, color);
    }
  }
  function rosette(c, x, y, r) {
    const k = r / 40;
    c.save(); c.translate(x, y); c.scale(k, k);
    jewel(c, 0, 0, 40, '#39243648');
    jewel(c, 0, 0, 36, '#ffdd9980');
    jewel(c, 0, 0, 32, '#37283ae0');
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      jewel(c, 0, -20, 8, '#f4d497d0');
      jewel(c, 0, -20, 4, '#885851');
      jewel(c, 16, -16, 8, '#edc47faf');
      jewel(c, 16, -16, 4, '#482b38');
      fill(c, -2, -48, 4, 12, '#f4d497a0');
      fill(c, -6, -42, 12, 4, '#f4d497a0');
    }
    jewel(c, 0, 0, 12, '#efd096'); jewel(c, 0, 0, 8, '#a25644'); jewel(c, 0, 0, 4, '#f8dda4');
    c.restore();
  }
  function frameBorder(c, x, y, w, h, t, color) {
    fill(c, x, y, w, t, color); fill(c, x, y + h - t, w, t, color);
    fill(c, x, y + t, t, h - 2 * t, color); fill(c, x + w - t, y + t, t, h - 2 * t, color);
  }
  function carpet(c, x, y, w, h, color) {
    // Plain felt field, a narrow double selvedge and stitched corners.
    // Leave the centre unpatterned so legs, feet and small objects read.
    fill(c,x,y+3,w,h,'#24141b60');
    fill(c,x,y,w,h,color);
    for(const [d,t,ink] of [[0,3,'#311d27bb'],[4,2,'#edcf986a'],[10,2,'#e7c5857a']])
      frameBorder(c,x+d,y+d,w-2*d,h-2*d,t,ink);
    for(const xx of [x+12,x+w-12])for(const yy of [y+12,y+h-12])
      jewel(c,xx,yy,5,'#e9ca8b99');
  }
  // 창으로 드는 햇빛: 낮에만 또렷하고, 아침·저녁엔 옅게, 비 오는 날엔 흐리게, 밤에는 없다.
  function lightPhase(state) {
    const m = +state?.minutes || 600;
    if (m < 360 || m >= 1080) return 'night';
    if (state?.weather === 'rain') return 'rain';
    return m < 420 || m >= 1020 ? 'dusk' : 'day';
  }
  const LIGHT = { day: 1, dusk: .45, rain: .3, night: 0 };
  function windowLight(c, wall, phase, glow) {
    const {w,windows:n}=wall,y=wall.sillBase??wall.y, k=LIGHT[phase]??1;
    if(!k||!n)return;
    c.save(); c.globalAlpha=k;
    for (let i = 0; i < n; i++) {
      const x = wall.x - w/2 + (i + .5) * w / n;
      pool(c, x + 25, y + 96, 152, 218, '#ffdf8d3d');
      if (glow && phase !== 'rain') {
        c.save();
        c.globalCompositeOperation = 'screen';
        c.translate(x, y);
        c.transform(1, 0, .25, 1, 0, 0);
        pool(c, -12, 95, 76, 92, '#fff0b64d');
        pool(c, -10, 149, 88, 104, '#ffd98822');
        c.restore();
      }
      c.save(); c.translate(x, y); c.transform(1, 0, .25, 1, 0, 0);
      for (const px of [-48, 4]) for (const py of [58, 136]) {
        fill(c, px - 4, py - 4, 52, 74, '#fff1a812');
        fill(c, px, py, 44, 66, py < 100 ? '#fff8bc42' : '#ffefaa2e');
        fill(c, px + 2, py, 40, 4, '#ffffe422');
      }
      c.restore();
    }
    c.restore();
  }

  // Small household objects drawn on surfaces, without adding walk blockers.
  const decoratedRooms = new Set(['hall','hall2','grandHall','upperGallery']);
  const tabletop = {
    desk:['writing',.36], earlDesk:['writing',.37],
    musicDesk:['music',.39], dressingTable:['bottles',.58],
    tea:['tea',.32], marbleTea:['tea',.34],
    cuttingTable:['linen',.30], displayHutch:['vase',.64], mapCabinet:['writing',.28],
    celadonCabinet:['vase',.29], spiceChest:['bottles',.30]
  };
  const roomFloorDetails = {
    hall: [[147,927,'mat'],[262,870,'parcel'],[470,924,'parcel'],[970,898,'papers'],[1286,860,'mat']],
    hall2: [[221,356,'papers'],[998,362,'papers'],[1372,424,'books'],[215,882,'books'],
      [468,919,'papers'],[1143,884,'slippers'],[1288,914,'parcel']],
    grandHall: [[129,367,'mat'],[459,430,'papers'],[985,322,'papers'],[1329,429,'music'],
      [115,906,'mat'],[425,891,'parcel'],[931,691,'books'],[1189,755,'papers'],[1236,910,'books']],
    upperGallery: [[145,307,'slippers'],[288,429,'papers'],[603,292,'slippers'],[491,461,'books'],
      [818,455,'slippers'],[982,232,'parcel'],[1134,322,'slippers'],[1294,278,'papers'],
      [255,818,'slippers'],[110,953,'parcel'],[433,903,'linen'],[549,907,'slippers'],
      [887,865,'slippers'],[1041,873,'papers'],[1286,916,'slippers'],[1171,804,'parcel']]
  };
  function floorDetail(c,x,y,kind){
    c.save();
    c.translate(Math.round(x),Math.round(y));
    if(kind==='mat') {
      fill(c,-16,-5,32,11,'#4b4648');
      fill(c,-14,-4,28,9,'#776952');
      fill(c,-12,-2,24,5,'#ad9164');
      fill(c,-11,-1,22,2,'#75664b');
      for(const dx of [-16,12])for(const dy of [-4,0,4])fill(c,dx,dy,4,1,'#b09b78');
    } else if(kind==='slippers') {
      for(const [dx,dy] of [[-7,0],[3,-3]]) {
        fill(c,dx-1,dy-1,7,12,'#493a44');
        fill(c,dx,dy,5,10,'#835966');
        fill(c,dx,dy,5,3,'#c49092');
        fill(c,dx+1,dy+4,3,4,'#50383e');
      }
    } else if(kind==='parcel') {
      fill(c,-9,-4,17,9,'#593d31');fill(c,-8,-5,15,8,'#c59b60');fill(c,-2,-5,3,8,'#dcc39a');
      fill(c,4,-1,8,8,'#613d2e');fill(c,5,-2,7,6,'#aa7e55');
    } else if(kind==='books'){
      fill(c,-10,-3,17,9,'#463d37');fill(c,-9,-4,15,5,'#6e847c');
      fill(c,-3,0,12,7,'#5f3848');fill(c,-2,0,11,4,'#9b6264');
      fill(c,1,4,7,2,'#cfb88f');
    } else {
      furnishingsDetail(c,0,0,.88,kind==='papers'?'writing':kind,'#936b70');
    }
    c.restore();
  }
  function furnishingsDetail(c, x, y, scale, kind, palette) {
    c.save();
    c.translate(Math.round(x),Math.round(y));
    c.scale(scale,scale);
    // Dark one-pixel edges keep the accessories readable at game zoom.
    if (kind==='writing' || kind==='music') {
      fill(c,-13,-3,16,9,'#513b32');
      fill(c,-12,-4,14,8,'#e4d3a5');
      fill(c,-10,-2,9,1,'#8c8068'); fill(c,-10,0,7,1,'#a29374');
      if(kind==='music') {
        fill(c,-3,-8,12,9,'#f6e7c0');
        for(let row=0;row<3;row++)fill(c,-1,-6+row*2,8,1,'#89755a');
      } else {
        fill(c,5,-4,5,6,'#33454c'); fill(c,6,-5,3,2,'#abbcab');
        fill(c,9,-9,2,5,'#ebd8a4');
        fill(c,-16,1,3,5,palette);
      }
    } else if(kind==='tea') {
      fill(c,-10,1,20,5,'#68524b'); fill(c,-8,0,16,4,'#c6b08a');
      fill(c,-6,-4,6,6,'#fff0d0'); fill(c,-5,-4,4,2,'#845836');
      fill(c,3,-5,5,7,'#f4d99a'); fill(c,7,-3,3,3,'#ead7a4');
      fill(c,-1,2,3,2,palette);
    } else if(kind==='vase') {
      fill(c,-4,0,8,7,'#423730'); fill(c,-3,1,6,5,'#9ab4a4');
      fill(c,-1,-5,2,6,'#45623c'); fill(c,-5,-6,4,4,palette);
      fill(c,1,-8,4,4,'#f0c987'); fill(c,-3,-9,4,3,'#efb4a0');
    } else if(kind==='bottles') {
      fill(c,-10,-4,6,8,'#655050'); fill(c,-9,-3,4,6,palette); fill(c,-8,-6,2,3,'#ddc38f');
      fill(c,0,-2,5,7,'#70634d'); fill(c,1,-1,3,5,'#c3a379');
      fill(c,8,0,5,5,'#784a3d'); fill(c,9,0,3,3,'#daa667');
    } else {
      fill(c,-12,-1,15,7,'#65504a'); fill(c,-11,-2,14,6,'#d6c59e');
      fill(c,-8,-4,10,5,palette); fill(c,5,-3,8,6,'#805b48');
      fill(c,6,-3,6,2,'#dfba88');
    }
    c.restore();
  }

  class ManorRenderer extends Base {
    constructor(target, model) {
      super(target, model);
      this.iGroundCache = new Map(); this.iSceneCache = new Map(); this.iFrames = new Map(); this.iTextureCache = new Map();
      this.iArt = null; this.iActive = false;
      const ready = this.ready;
      const artReady = new Promise(resolve => {
        const image = new Image(); image.onload = () => { this.iArt = image; resolve(true); }; image.onerror = () => resolve(false);
        image.src = 'assets/v8-interior-atlas.webp?v=9';
      });
      const extraArt = new Promise(resolve=>{
        const image=new Image(); image.onload=()=>{this.iExtraArt=image;resolve();}; image.onerror=()=>resolve();
        image.src='assets/manor-fittings.webp';
      });
      const kitchenArt = new Promise(resolve=>{
        const image=new Image(); image.onload=()=>{this.iKitchenArt=image;resolve();}; image.onerror=()=>resolve();
        image.src='assets/manor-kitchen.webp';
      });
      const nobleArt = new Promise(resolve => {
        const image = new Image();
        image.onload = () => { this.iNobleArt = image; resolve(); };
        image.onerror = () => resolve();
        image.src = 'assets/manor-noble.webp';
      });
      const guestArt = new Promise(resolve => {
        const image = new Image();
        image.onload = () => { this.iGuestArt = image; resolve(); };
        image.onerror = () => resolve();
        image.src = 'assets/manor-guest-suite.webp';
      });
      const collections = ['guest-furniture','room-accents','suite-furnishings','manor-directions','manor-beds','manor-trades','estate-fittings'].map(name=>new Promise(resolve=>{
        const image = new Image();
        image.onload=()=>resolve(image); image.onerror=()=>resolve(null);
        image.src='assets/'+name+'.webp?v=14';
      }));
      this.ready = Promise.all([ready,artReady,extraArt,kitchenArt,nobleArt,guestArt,...collections]).then(results=>{
        this.interiorSheets = [
          [0,4,this.iArt],[16,2,this.iExtraArt],[20,2,this.iKitchenArt],[24,4,this.iNobleArt],
          [40,2,this.iGuestArt],[44,4,results[6]],[60,4,results[7]],[76,4,results[8]],[92,4,results[9]],
          [108,3,results[10]], [142,3,results[11]], [151,2,results[12]]
        ];
        if(this.iArt) for(let i=0;i<16;i++) this.iFrame(i);
      });
    }
    banquetFrame() {
      if(this.iFrames.has('formalTable'))return this.iFrames.get('formalTable');
      const img=makeCanvas(248,108),c=img.getContext('2d'),f=this.iFrame(24);
      if(!f)return null;
      c.imageSmoothingEnabled=false;
      for(let i=0;i<4;i++){
        const left=i?25:0,right=i===3?105:80;
        c.drawImage(f.img,left*f.w/105,0,(right-left)*f.w/105,f.h,
          Math.round((i*55+left)*248/270),0,Math.ceil((right-left)*248/270),108);
      }
      const frame={img,w:img.width,h:img.height};
      this.iFrames.set('formalTable',frame);return frame;
    }
    iFrame(index) {
      if(index==='formalTable')return this.banquetFrame();
      if (this.iFrames.has(index)) return this.iFrames.get(index);
      const sheet=this.interiorSheets?.find(([first,cols,,rows=cols])=>index>=first && index<first+cols*rows);
      if (!sheet) return null;
      const [first,cols,atlas,rows=cols]=sheet, cell=index-first;
      if (!atlas) return null;
      const col=cell%cols, row=Math.floor(cell/cols);
      const sw=Math.floor(atlas.naturalWidth/cols),sh=Math.floor(atlas.naturalHeight/rows);
      const top=row*sh;
      const tmp = makeCanvas(sw, sh), c = tmp.getContext('2d', { willReadFrequently: true });
      c.drawImage(atlas, col * sw, top, sw, sh, 0, 0, sw, sh);
      const data = c.getImageData(0, 0, sw, sh).data;
      let x0 = sw, y0 = sh, x1 = 0, y1 = 0;
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (data[(y * sw + x) * 4 + 3] > 64) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
      if (x0 > x1) return null;
      const w = x1 - x0 + 1, h = y1 - y0 + 1, ratio = Math.min(1, (first===151?310:176) / Math.max(w, h));
      const img = makeCanvas(w * ratio, h * ratio), d = img.getContext('2d'); d.imageSmoothingEnabled = first>=108;
      d.drawImage(tmp, x0, y0, w, h, 0, 0, img.width, img.height);
      const frame = { img, w: img.width, h: img.height }; this.iFrames.set(index, frame); return frame;
    }
    background(map) {
      if (map.interior && this.iGroundCache) return this.interiorGround(map);
      return super.background(map);
    }
    interiorGround(map) {
      const at=(x,y)=>planPixel(map,x,y);
      const phase = lightPhase(this.lastState);
      const glow = this.presentation.lighting && this.presentation.quality !== 'low';
      const crestRug = map.id === 'grandHall' && window.ManorDecor?.largeCell(2);
      const key = map.id + ':' + phase + ':' + glow + ':' + !!crestRug;
      if (this.iGroundCache.has(key)) return this.iGroundCache.get(key);
      const out = makeCanvas(map.w*T/2,map.h*T/2), c=out.getContext('2d');
      c.scale(.5, .5); c.imageSmoothingEnabled = false;
      fill(c, 0, 0, map.w * T, map.h * T, '#414c49');
      const base=finishes[floorThemes[map.floor]];
      roomFloor(c,24,50,map.w*T-48,map.h*T-100,base);
      // Small rooms can be nested (the scullery lies inside the kitchen).
      const rooms=[...map.rooms].sort((a,b)=>b.w*b.h-a.w*a.h);
      for(const room of rooms) {
        const style=finishes[room.id];
        if(!style || style===base || /CrossHall$|^crossHall$/.test(room.id)) continue;
        roomFloor(c,room.x*T,room.y*T,room.w*T,room.h*T,style);
      }
      // Draw every connected run as a single contour. All segments of each
      // band are unioned before the next inset, so there is no endcap at a T.
      const runner=(parts,colour=runners[map.floor])=>{
        const runs=parts.map(([x,y,w,h])=>[at(x,y),at(w,h)]);
        for(const [inset,tint] of [[0,'#372031'],[3,'#b79568'],[6,colour],[12,'#ae8c62'],[14,colour]]){
          c.beginPath();
          for(const [p,q] of runs)c.rect(p.x+inset,p.y+inset,q.x-inset*2,q.y-inset*2);
          c.fillStyle=tint;c.fill();
        }
        for(const [p,q] of runs)for(const [a,b] of runs){
          if(q.x>=q.y||b.x<=b.y)continue;
          const x=p.x+q.x/2,y=a.y+b.y/2;
          if(x<a.x||x>a.x+b.x||y<p.y||y>p.y+q.y)continue;
          rosette(c,x,y,Math.min(q.x,b.y)*.16);
        }
      };
      const textile=(index,x,y,w,h)=>{
        const p=at(x,y),q=at(w,h);
        const wool=['#334a62','#82434a','#34544a','#875938','#584562','#a87372'];
        carpet(c,p.x,p.y,q.x,q.y,wool[index]);
      };
      if(map.id==='hall'){
        runner([[677,81,94,906],[522,330,404,70],[161,512,1126,76],[302,520,64,246],[1162,520,64,246]]);
        textile(2,958,788,203,160);
      }else if(map.id==='hall2'){
        runner([[677,81,94,895],[522,330,404,70],[75,507,1298,73]]);
        textile(2,185,240,245,185);textile(3,989,260,274,170);
        textile(5,137,774,336,188);textile(0,1021,763,307,201);
      }else if(map.id==='upperGallery'){
        const tapestry={francesRoom:[0,.43,.49,.50,.37],somaRoom:[1,.08,.36,.60,.40],
          agniRoom:[2,.37,.43,.58,.39],phippsRoom:[3,.08,.48,.80,.36],
          greyRoom:[4,.08,.55,.84,.40],ninaRoom:[5,.07,.32,.54,.42],
          lauRoom:[6,.36,.48,.59,.39],roseGuestRoom:[7,.06,.47,.57,.41]};
        const runs=[[75,533,1298,72],[691,533,66,452]];
        for(const r of map.rooms.filter(r=>r.rug)){
          const [,x,y,w,h]=tapestry[r.id];
          carpet(c,(r.x+r.w*x)*T,(r.y+r.h*y)*T,r.w*w*T,r.h*h*T,r.rug);
          const cx=(r.x+r.w/2)*1448/map.w;
          runs.push([cx-29,r.y<map.h/2?474:533,58,131]);
        }
        runner(runs,'#303753');
      }else if(map.id==='staffGallery'){
        runner([[677,437,94,549],[204,442,1038,65],[230,442,62,205],[1150,442,62,205]]);
        textile(0,547,275,344,141);
        textile(2,517,665,150,214);textile(3,987,725,371,150);
      }else if(map.id==='grandHall'){
        runner([[666,152,116,835],[502,316,444,68],[502,760,444,68]]);
        textile(1,138,199,316,231);textile(4,980,197,351,281);
        textile(2,110,698,342,193);textile(0,943,829,265,150);
        textile(3,1179,694,199,146);
        if(crestRug)window.ManorDecor.drawLarge(c,2,1152,652,276);
      }else{
        runner([[677,81,94,894],[647,340,279,66],[86,516,1274,70],[104,516,58,240],[1256,516,76,258]]);
        textile(2,260,816,275,143);textile(3,874,800,224,144);
        textile(2,218,232,144,108);textile(5,974,232,174,115);textile(4,1192,228,158,115);
      }
      fill(c, 0, 0, map.w * T, map.h * T, '#241c3227');
      pool(c, map.w * T / 2, map.h * T * .76, 300, 780, '#ffcc8836');
      // Every impassable wall footprint has a visible cutaway foundation.
      for (const wall of (map.solids || []).filter(s => s.kind === 'wall')) {
        const x = wall.x * T, y = wall.y * T, w = wall.w * T, h = wall.h * T;
        fill(c, x, y, w, h, '#667267'); fill(c, x + 3, y + 3, Math.max(1, w - 6), Math.max(1, h - 6), '#a8b3a1');
        for(const [d,tint] of [[16,'#3c1e3315'],[8,'#33223225'],[3,'#27142642']])
          fill(c,x-d,y-d,w+2*d,h+2*d,tint);
      }
      // Share each physical window's centre with the floor lighting. The
      // wall segments can be much shorter than the parent collision wall.
      for(const piece of this.interiorScene(map)){
        if(piece.type==='wall'){
          const x=piece.x-piece.w/2;
          fill(c,x,piece.y,piece.w,4,'#301f2f60');
          fill(c,x,piece.y+4,piece.w,2,'#f8cd8d40');
        }
        if(piece.windows)windowLight(c,piece,phase,glow);
      }
      for (const [x,y,kind] of roomFloorDetails[map.id] || []) {
        const p=at(x,y);
        floorDetail(c,p.x,p.y,kind);
      }
      this.iGroundCache.set(key, out); return out;
    }
    // Long structural walls often span two or more rooms. Divide the art at
    // the partition centres, preserving the original wall and doorway geometry.
    wallPanels(scene,map,wall,height) {
      const at=(x,y)=>planPixel(map,x,y);
      const x=wall.x*T, right=x+wall.w*T, y=(wall.y+wall.h)*T;
      const rooms=map.rooms.filter(r=>Math.abs(r.y*T-y)<2 && r.x*T<right-2 && (r.x+r.w)*T>x+2)
        .sort((a,b)=>a.x-b.x);
      if(!rooms.length)rooms.push({id:floorThemes[map.floor]});
      let start=x;
      for(let i=0;i<rooms.length;i++){
        const room=rooms[i], next=rooms[i+1];
        const end=next?(next.x+room.x+room.w)*T/2:right;
        const w=end-start;
        const style=finishes[room.id]||finishes[floorThemes[map.floor]];
        // North wing and main house share the entire seam. All other
        // north-facing room walls open onto an interior hall or another room.
        // The foyer and first four guest rooms use their curtain sprites.
        const feature=map.id==='staffGallery' && Math.abs(y-at(0,154).y)<1 && height>100;
        const img=this.wallTexture(w,height,style,feature);
        const windows=feature&&w>245?Math.max(1,Math.floor(w/260)):0;
        scene.push({type:'wall',x:start+w/2,y,w,h:height,src:wall,img,roomId:room.id,style,windows});
        start=end;
      }
    }
    wallTexture(width, height, theme, feature) {
      const key = [width,height,theme.wall,theme.paper,theme.panel,theme.motif,feature].join(':');
      if (this.iTextureCache.has(key)) return this.iTextureCache.get(key);
      const image=makeCanvas(width/2,height/2), c=image.getContext('2d'); c.scale(.5,.5);
      const rail=wallpaperRail(height);
      fill(c,0,0,width,height,'#38242a');
      wallpaper(c,width,rail,theme);
      fill(c,0,0,width,10,theme.panel);fill(c,0,2,width,3,'#ecd4a2');fill(c,0,9,width,5,'#3c283546');
      fill(c,2,rail-3,width-4,height-rail-1,theme.panel);
      fill(c,0,12,width,4,'#27162390');
      for(let x=10;x<width-6;x+=16)fill(c,x,8,5,6,'#e4ba76');
      if(height>85)for(let x=15;x<width-9;x+=22){
        jewel(c,x,rail-11,4,'#e8b568');
        fill(c,x-8,rail-12,4,2,'#d6b472');
      }
      fill(c,2,rail-4,width-4,3,'#e4bf81');fill(c,2,rail,width-4,3,'#322226bf');
      const panels=Math.max(1,Math.floor(width/62)),pw=(width-12)/panels;
      if(height>=100)for(let i=0;i<panels;i++){
        const x=7+pw*i;
        fill(c,x,height-39,pw-4,28,'#33202a9f');
        fill(c,x+2,height-37,pw-8,24,'#e5bc868f');
        fill(c,x+5,height-34,pw-14,18,theme.panel);
        fill(c,x+6,height-34,pw-16,3,'#31212667');
      }
      fill(c,0,height-7,width,7,'#402e2b');fill(c,1,height-7,width-2,2,'#c6a470');
      for(const edge of [1,width-7]){
        fill(c,edge,0,6,height,theme.panel);fill(c,edge+1,0,2,height,'#f8db9970');
      }
      if (feature && width > 245) {
        const fabric=theme.paper==='glaze'?theme.panel:theme.wall;
        const count = Math.max(1, Math.floor(width / 260));
        for (let i = 0; i < count; i++) {
          const x = Math.round((i + .5) * width / count - 40), y = 22;
          pool(c, x + 40, y + 36, 114, 95, '#fff5bf74');
          fill(c, x - 3, y + 1, 94, 84, '#667c6f40');
          fill(c, x - 5, y - 5, 90, 83, '#737b70'); fill(c, x - 2, y - 2, 84, 79, '#f0e7cc');
          fill(c, x + 2, y + 1, 76, 70, '#62867f');
          fill(c, x + 6, y + 5, 69, 63, '#b7d8d1'); fill(c, x + 8, y + 7, 65, 33, '#d5e9de');
          fill(c, x + 6, y + 42, 68, 25, '#9bbeb2'); fill(c, x + 39, y + 3, 4, 67, '#f7efd7');
          fill(c, x + 73, y + 5, 3, 64, '#789d94'); fill(c, x + 5, y + 66, 70, 3, '#658b82');
          fill(c, x + 8, y + 9, 3, 21, '#eff2df'); fill(c, x + 47, y + 9, 3, 20, '#eff2df');
          for (const xx of [x + 6, x + 44]) {
            // A staggered tree line behind the lower panes.
            for (let j = 0; j < 7; j++) {
              const leaf = [14, 18, 16, 10, 6, 8, 12][(j + i) % 7];
              fill(c, xx + 4 * j, y + 64 - leaf, 5, leaf, '#809e77');
              fill(c, xx + 4 * j, y + 62 - leaf, 5, 4, '#c3cf8c');
            }
            fill(c, xx + 14, y + 5, 2, 61, '#fff5d1e6'); fill(c, xx, y + 18, 30, 2, '#fff7d8da');
          }
          pool(c, x + 34, y + 18, 62, 62, '#fffbdcbc');
          fill(c, x + 3, y + 34, 74, 4, '#f7efd7'); fill(c, x - 6, y + 81, 96, 5, '#71877955');
          fill(c, x - 7, y + 73, 94, 8, '#d3c5a6'); fill(c, x - 9, y + 72, 98, 4, '#f1dfb8');
          fill(c, x - 12, y - 7, 14, 80, '#678e87'); fill(c, x - 9, y - 5, 6, 70, '#91afa0');
          fill(c, x - 3, y - 4, 3, 74, '#4e756f'); fill(c, x - 12, y + 50, 13, 5, '#c1a976');
          fill(c, x + 79, y - 7, 14, 80, '#678e87'); fill(c, x + 82, y - 5, 6, 70, '#91afa0');
          fill(c, x + 89, y - 4, 3, 74, '#4e756f'); fill(c, x + 80, y + 50, 13, 5, '#c1a976');
          fill(c, x - 15, y - 9, 111, 4, '#8b6f53');
          fill(c, x - 19, y - 11, 6, 7, '#bca26f'); fill(c, x + 94, y - 11, 6, 7, '#bca26f');
          for (const side of [-1, 1]) {
            c.save(); c.translate(x + 40 + side * 48, y - 5); c.scale(side, 1);
            // Folded velvet, drawn from the rod to a brass tie-back.
            for (let row = 0; row < 14; row++) {
              const over = Math.round((13 - row) ** 2 / 18) * 2;
              fill(c, -4 - over, row * 4, 18 + over, 4, '#284443');
              fill(c, -2 - over, row * 4, 12 + over, 4, fabric);
              fill(c, -2 - over, row * 4, 4, 4, theme.motif+'b0');
              fill(c, 6 - over / 2, row * 4, 2, 4, theme.panel);
            }
            fill(c, -6, 56, 22, 22, theme.panel); fill(c, -4, 56, 8, 20, fabric);
            fill(c, -8, 54, 24, 6, '#ad7b42'); fill(c, -6, 54, 20, 2, '#f5d897');
            jewel(c, 6, 62, 4, '#edcf8c'); c.restore();
          }
          if (count > 1 && i < Math.min(2, count - 1)) {
            const px = Math.round((i + 1) * width / count - 20);
            fill(c, px + 3, 36, 42, 41, '#6d776650'); fill(c, px, 32, 42, 42, '#8c6d4d');
            fill(c, px + 3, 35, 36, 36, '#d1ba87'); fill(c, px + 6, 38, 30, 30, '#d7dfca');
            fill(c, px + 6, 49, 30, 19, '#8aa494'); fill(c, px + 13, 45, 8, 16, '#577b70');
            fill(c, px + 8, 61, 26, 4, '#b9b999');
          }
        }
        for (const x of [21, width - 21]) {
          pool(c, x, 40, 62, 68, '#ffe390c7');
          jewel(c, x, 55, 10, '#734f37');
          fill(c, x - 3, 39, 6, 26, '#947854'); fill(c, x - 7, 46, 14, 4, '#b79a68');
          fill(c, x - 4, 32, 8, 17, '#eee0b5'); fill(c, x - 2, 34, 4, 12, '#fcf1cf');
          jewel(c, x, 30, 4, '#ffbf69'); fill(c, x - 2, 28, 4, 10, '#ffffe5');
          fill(c, x - 6, 48, 12, 2, '#f0c77b');
        }
      }
      this.iTextureCache.set(key, image); return image;
    }
    interiorScene(map) {
      const at=(x,y)=>planPixel(map,x,y);
      if (this.iSceneCache.has(map.id)) return this.iSceneCache.get(map.id);
      const scene = [];
      for (const o of map.solids || []) {
        // Keep the art's original proportions separate from the now smaller
        // physical rectangle. The shared visual scale is applied once below.
        const base = o.furnitureBase || o;
        const x = base.x * T, y = base.y * T, w = base.w * T, d = base.h * T;
        if (o.kind === 'wall') {
          if (w > d && d > 75 && y < map.h*T*.83) {
            const outer=['grandHall','upperGallery','staffGallery'].includes(map.id)&&Math.abs(y+d-at(0,154).y)<1;
            const height=outer?190:Math.min(map.id==='hall3'?135:155,Math.round(d)+6);
            this.wallPanels(scene,map,o,height);
          } else if(w>d && ((map.id==='upperGallery' && Math.abs(y+d-at(0,636).y)<1)
                        || (map.id==='hall' && Math.abs(y+d-at(0,330).y)<1))) {
            // Low walls beside the cross gallery leave its walkers and doorways visible.
            this.wallPanels(scene,map,o,58);
          } else if (w > d * 2 && y < 140 && w > 1275) {
            // The very back outline is covered by room walls and stair landings.
          } else {
            const count = d > w ? Math.max(1, Math.ceil(d / 48)) : 1;
            const room=map.rooms.find(r=>o.x+o.w+.02>=r.x && o.x<=r.x+r.w+.02 && o.y+o.h+.02>=r.y && o.y<=r.y+r.h+.02);
            const material=finishes[room?.id]||finishes[floorThemes[map.floor]];
            const cap=[material.panel,material.panel,'#473433'];
            for (let i = 0; i < count; i++) scene.push({ type: 'cutWall', x, y: y + (i + 1) * d / count, w, d: d / count, h: d > w ? 38 : 24, src: o, cap });
          }
        } else if (o.kind === 'stairs') {
          const landing=map.portals.find(p=>/Stairs/.test(p.id) &&
            p.x+p.w/2>=o.x && p.x+p.w/2<=o.x+o.w);
          const down=landing && this.model.MAPS[landing.to].floor<map.floor;
          scene.push({type:'stairs',x:x+w/2,y:y+d,w:w+4,h:d,d,src:o,
            flight:this.iFrame(down?152:151),down:!!down});
        } else {
          if(o.kind==='billiards'){
            scene.push({type:'furniture',x:x+w/2,y:y+d,w,h:126,d,frame:15,src:o});
            continue;
          }
          const view=o.facing==='up'?directions[o.kind]?.up:
            (o.facing==='left'||o.facing==='right')?directions[o.kind]?.side:null;
          if(Number.isInteger(view) && this.iFrame(view)){
            const nominal=({chair:51,diningChair:61,salonChair:68,giltSofa:94,books:99,
              displayHutch:106,desk:79,musicDesk:79,canopyBed:149,sofa:82,emeraldSofa:82,table:59,tea:59,bench:53,
              bed:99,armoire:135,linen:106,shelf:104,scoreStand:70,uniformValet:99,cheval:102,harp:101,cello:94,
              keyCabinet:84,bootStand:60,mapCabinet:69,mangle:83})[o.kind] ?? (/Bed$/.test(o.kind)?146:112);
            // Side profiles in the directional sheet face right.
            const mirror=o.facing==='left';
            const span=o.kind==='bed'?Math.min(100,w*1.48):w;
            scene.push({type:'furniture',x:x+w/2,y:y+d,w:span,h:nominal/1.18,d,frame:view,src:o,mirror});
            continue;
          }
          if(o.fitted){
            const frame=o.kind==='formalTable'?o.kind:TYPE_FRAME[o.kind];
            scene.push({type:o.kind==='bench'?'bench':'furniture',x:x+w/2,y:y+d,w,h:150,d,frame,src:o});
            continue;
          }
          let frame = TYPE_FRAME[o.kind] ?? 12;
          if (map.id === 'hall') {
            if (o.kind === 'shelf') frame = 6;
            if (o.kind === 'table') frame = x < at(566,0).x ? 4 : 15;
          } else if (map.id === 'hall2') {
            if (o.kind === 'table' && x < at(566,0).x && y < at(0,503).y) frame = 3;
            if (o.kind === 'shelf' && y > at(0,503).y) frame = 11;
          } else {
            if (o.kind === 'shelf') frame = y < at(0,503).y ? (x < at(440,0).x ? 11 : 6) : 10;
            if (o.kind === 'table') frame = 9;
          }
          const targetW = o.kind === 'bed' ? Math.max(60, w + 5) : o.kind === 'chair' ? Math.max(34, w) : w + 8;
          const nobleHeight = { formalTable:105, displayHutch:130, grandPiano:118, harp:125, libraryCase:132, canopyBed:156, armoire:138, vivarium:92, roseBed:145, dressingTable:98, guestScreen:103, guestLuggage:72 };
          const height = (frame>=44 ? (/Bed$/.test(o.kind)?132:102) : nobleHeight[o.kind]) ?? (o.kind === 'prepIsland' ? 96 : o.kind === 'crockery' ? 115 : o.kind === 'bed' ? d * .64 + 44 : o.kind === 'shelf' ? Math.min(145, Math.max(92, d * .67 + 65)) : o.kind === 'table' ? d * .68 + 37 : o.kind === 'piano' ? d * .6 + 60 : o.kind === 'sofa' ? d * .68 + 40 : o.kind === 'stove' ? 72 : 64);
          scene.push({ type: o.kind === 'sofa' && d > w * 1.3 ? 'sideSofa' : o.kind === 'bench' ? 'bench' : 'furniture', x: x + w / 2, y: y + d, w: targetW, h: height, d, frame, src: o });
        }
      }
      const sconces=[];
      const add = (frame, sx, sy, w, h) => {
        const p=at(sx,sy);
        if(frame===19){sconces.push(p);return;}
        scene.push({type:'furniture',x:p.x,y:p.y,w,h,d:18,frame,wallDecor:true});
      };
      // Wall-side fittings remain inside existing wall solids. They add room
      // identity without introducing invisible collision or narrowing passages.
      if (map.id === 'hall') {
        add(60,344,181,116,107);
        add(19,1075,183,44,84);add(19,1290,183,44,84);
        add(19,222,696,44,78);add(19,448,696,44,78);
        add(19,1005,696,44,78);add(19,1298,696,44,78);
      } else if(map.id==='hall2'){
        add(84,341,196,153,136);add(62,441,195,62,144);
        add(14,958,727,67,84);add(14,1284,727,67,84);
        add(17,1029,724,72,108);
        const p=at(179,734);scene.push({type:'fireplace',x:p.x,y:p.y,w:112,h:90,d:20});
      } else if(map.id==='grandHall'){
        for(const x of [192,414])add(88,x,154,121,118);
        for(const x of [1036,1254])add(90,x,154,121,118);
        add(84,303,606,151,141);add(84,1206,605,138,132);
        for(const x of [303,1145])add(19,x,147,48,82);
      } else if (map.id === 'upperGallery') {
        map.rooms.filter(r=>r.rug && Math.abs(r.y*T-at(0,154).y)<1).forEach((room,i)=>{
          const center=(room.x+room.w/2)*T;
          const y=room.y*T;
          scene.push({type:'furniture', x:center, y, w:126,h:118,d:12,frame:[90,88,89,91][i],wallDecor:true});
        });
      } else if (map.id === 'staffGallery') {
        for (const x of [115,260,404]) add(17,x,612,58,84);
        for (const x of [1060,1300]) add(19,x,604,44,84);
      } else {
        add(17,1125,175,60,90);add(3,492,744,94,74);add(15,1060,752,82,62);
        add(12, 126, 168, 64, 44); add(14, 570, 168, 38, 60);
        add(11, 1053, 168, 62, 75); add(10, 1330, 168, 76, 109);
        add(10, 508, 737, 100, 111); add(10, 922, 737, 94, 106); add(19, 1216, 721, 39, 82);
      }
      for (const item of scene) {
        if ((item.type === 'stairs' && !item.flight) || item.type === 'fireplace') {
          // Rasterize once at native size. The pad includes rail finials and
          // the mantel clock but never enters collision or occlusion bounds.
          item.img = makeCanvas((item.w + 32) / 2, (item.h + 48) / 2);
          const c = item.img.getContext('2d'); c.scale(.5, .5);
          this.interiorNative(c, { ...item, x: item.w / 2 + 16, y: item.h + 40, runner: runners[map.floor] });
        }
        if (item.type === 'furniture') {
          const sprite = this.iFrame(item.frame);
          if (sprite) {
            const fit = Math.min(item.w / sprite.w, item.h * 1.18 / sprite.h);
            item.w = sprite.w * fit;
            item.h = sprite.h * fit;
          }
        }
        if (['furniture', 'sideSofa', 'bench', 'fireplace'].includes(item.type)) {
          const kind=item.src?.kind;
          const target={chair:46,diningChair:54,salonChair:57,bed:106,desk:53,tea:43,marbleTea:45,
            hallClock:103,books:74,libraryCase:92,oakArmoire:106,linen:83,linenPress:121,guestScreen:81,
            gardenRack:76,harp:90,grandPiano:90,cheval:84,dressForm:81,uniformValet:90,cuttingTable:55,
            basin:56,tub:54,bench:43,bootStand:54,sewingMachine:62,spiceChest:54,stove:68,prepIsland:62,
            gildedSofa:67,emeraldSofa:63,giltSofa:63,sofa:63,cloche:48}[kind]||(/Bed$/.test(kind)?116:0);
          const baseline=item.wallDecor?1:item.src?.fitted?1:this.model.MANOR_FURNITURE_SCALE;
          item.visualScale=target?Math.max(baseline,Math.min(kind==='bed'?2:1.45,target/item.h)):baseline;
          item.w *= item.visualScale; item.h *= item.visualScale; item.d *= item.visualScale;
        }
        if (!item.wallDecor && item.type !== 'fireplace') continue;
        if(['grandHall','upperGallery'].includes(map.id)&&item.frame>=88&&item.frame<=91
          &&Math.abs(item.y-at(0,154).y)<1){
          item.windows=1;
          item.sillBase=item.y;
          item.y-=49;
        }
        item.wallDecor = true;
        const wall = (map.solids || []).find(o => o.kind === 'wall' && item.x >= o.x * T && item.x <= (o.x + o.w) * T && (item.sillBase??item.y)>=o.y*T-.1 && (item.sillBase??item.y)<=(o.y+o.h)*T+.1);
        if (wall) {
          item.wall = wall;
          // The fixture is physically inside the wall footprint, but belongs
          // on its visible face. Keep its anchor and collision unchanged.
          item.sortY = (wall.y + wall.h) * T + 1;
        }
      }
      for(const a of window.ManorDecor?.decorate(map.id).art||[]){
        if(a.v<10&&a.v%4===2)sconces.push({x:a.x,y:a.wy-1});
      }
      this.mountSconces(scene,sconces);
      scene.sort((a,b)=>(a.sortY??a.y)-(b.sortY??b.y));
      this.iSceneCache.set(map.id, scene); return scene;
    }
    mountSconces(scene,sconces) {
      const walls=scene.filter(o=>o.type==='wall'&&o.h>=100);
      const fittings=scene.filter(o=>o.wallDecor);
      for(const {x,y} of sconces){
        // Pick from the rendered faces, since low cutaway walls have no
        // wallpaper area tall enough for a fixture.
        const wall=walls.find(o=>x>=o.x-o.w/2+36&&x<=o.x+o.w/2-36&&y>=o.y-o.h&&y<=o.y+4);
        if(!wall)continue;
        const insideWindow=Array.from({length:wall.windows},(_,i)=>wall.x-wall.w/2+(i+.5)*wall.w/wall.windows)
          .some(center=>Math.abs(center-x)<88);
        if(insideWindow||fittings.some(o=>Math.abs((o.sortY??o.y)-wall.y)<5&&Math.abs(o.x-x)<o.w/2+33))continue;
        wall.sconces??=[];
        if(!wall.sconces.some(other=>Math.abs(other-x)<70))wall.sconces.push(x);
      }
    }
    drawSconces(c,wall,p) {
      if(!wall.sconces?.length)return;
      const sprite=window.ManorDecor?.cell('manor-wall-art',2,2);
      if(!sprite)return;
      const paperBottom=wallpaperRail(wall.h)-16, center=(16+paperBottom)/2;
      const scale=p.scale,height=Math.min(58,paperBottom-18),width=height*sprite.width/sprite.height;
      for(const x of wall.sconces){
        const sx=p.x+(x-wall.x)*scale,sy=p.y+(center-wall.h)*scale;
        const pw=Math.max(42,width+14)*scale,ph=(height+8)*scale;
        // A small inset panel replaces the busy pattern directly behind
        // the backplate. Both share the wall's transform and fade.
        fill(c,sx-pw/2,sy-ph/2,pw,ph,wall.style.panel);
        fill(c,sx-pw/2+2*scale,sy-ph/2+2*scale,pw-4*scale,ph-4*scale,wall.style.motif+'88');
        fill(c,sx-pw/2+4*scale,sy-ph/2+4*scale,pw-8*scale,ph-8*scale,wall.style.wall);
        c.drawImage(sprite,Math.round(sx-width*scale/2),Math.round(sy-height*scale/2),
          Math.round(width*scale),Math.round(height*scale));
      }
    }
    interiorView(map, state, visual) {
      const perspective=this.presentation.perspective;
      const zoom=perspective?(this.width<600?.86:1.04):this.topDownZoom();
      const worldW = map.w * T, worldH = map.h * T;
      const desired = { x: 0, y: 0, ox: this.width * .5, oy: this.height * .52, zoom,
        pitch: perspective ? .76 : 1,
        focal: this.presentation.perspective ? 3300 : Infinity };
      // Derive camera limits from what the projected viewport actually sees.
      // A fixed bottom padding left hundreds of pixels of void at the entrance.
      const minY = -unproject(desired, desired.ox, -3).y;
      // The small bottom reserve sits behind the hotbar. This keeps the exit
      // interaction above the HUD without the former large empty foreground.
      const bottomReserve = perspective?Math.min(100,this.height*.12):
        clamp(106-(worldH-state.player.y)*zoom,0,Math.min(92,this.height*.22));
      const maxY = worldH - unproject(desired, desired.ox, this.height - bottomReserve).y;
      const boundY = y => minY <= maxY ? clamp(y, minY, maxY) : (minY + maxY) / 2;
      const edgeX = Math.min(worldW / 2, this.width / zoom * (perspective?.44:.5));
      const targetX = clamp(state.player.x, edgeX, worldW - edgeX);
      const targetY = boundY(state.player.y + (perspective?100:Math.min(66,this.height*.075/zoom)));
      const snap = !this.bView || this.lastMap !== map.id || this.lastSession !== visual.session;
      const ease = snap ? 1 : 1 - Math.exp(-18 * clamp(visual.dt || 1 / 60, 1 / 240, .1));
      desired.x = snap ? targetX : this.bView.x + (targetX - this.bView.x) * ease;
      desired.y = snap ? targetY : boundY(this.bView.y + (targetY - this.bView.y) * ease);
      this.alignGrid(desired);
      this.bView = desired;
      this.camera.x = desired.x - this.width / (2 * zoom); this.camera.y = desired.y - this.height / (2 * zoom);
      this.lastMap = map.id; this.lastSession = visual.session;
    }
    interiorBox(c, x, y, w, d, h, colors, base = 0) {
      const ground = [[x, y - d], [x + w, y - d], [x + w, y], [x, y]].map(([xx, yy]) => project(this.bView, xx, yy));
      const p = ground.map(v => ({ x: v.x, y: v.y - base * v.scale }));
      const top = ground.map(v => ({ x: v.x, y: v.y - (base + h) * v.scale }));
      poly(c, [p[1], p[2], top[2], top[1]], colors[2]);
      // Both ends of the front face share one ground depth and screen scale.
      // Its projected outline is an exact rectangle, so no path is needed.
      c.fillStyle=colors[1];c.fillRect(top[3].x,top[3].y,top[2].x-top[3].x,p[3].y-top[3].y);
      poly(c, top, colors[0]);
      return { p, top };
    }
    interiorSprite(c, item, state) {
      const decor=window.ManorDecor;
      if(item.src?.kind==='globe' && state.mapId==='hall2' && item.x<583 && item.y<548 &&
        decor?.decorate('hall2').props.some(p=>p.kind==='studyGlobe'&&Math.hypot(item.x-p.x,item.y-p.y)<12) &&
        decor.propCell('studyGlobe'))return;
      const anchorX = item.type === 'cutWall' ? item.x + item.w / 2 : item.x;
      const p = project(this.bView, anchorX, item.y), w = item.w * p.scale, h = item.h * p.scale;
      if (p.x + w / 2 < -20 || p.x - w / 2 > this.width + 20 || p.y < -30 || p.y - h > this.height + 30) return;
      const covered = this.coversPlayer(item, p, w, h, state.player);
      const alpha = !covered ? 1 : item.type === 'wall' ? .22 : item.type === 'sideSofa' || item.type === 'bench' ? .16 : .30;
      c.save(); c.globalAlpha = alpha; c.imageSmoothingEnabled = false;
      if(item.src?.kind==='billiards' && decor?.largeCell(3)){
        decor.drawLarge(c,3,p.x,p.y,w);
      } else if (item.type === 'wall') {
        c.drawImage(item.img, Math.round(p.x - w / 2), Math.round(p.y - h), Math.round(w), Math.round(h));
        this.drawSconces(c,item,p);
      } else if (item.type === 'cutWall') {
        const { top } = this.interiorBox(c, item.x, item.y, item.w, item.d, item.h, item.cap);
        const [a, b, e, f] = top;
        // Inlaid walnut caps follow the actual projected wall edges. Leave the
        // seams open on consecutive vertical slices so they form one rail.
        const vertical = item.src.h > item.src.w;
        for (const [d, color] of [[4, '#b78c5b'], [7, '#916d50']]) {
          const dx = vertical ? d * p.scale : 0, dy = vertical ? 0 : d * p.scale;
          poly(c, [{x:a.x+dx,y:a.y+dy},{x:b.x-dx,y:b.y+dy},{x:e.x-dx,y:e.y-dy},{x:f.x+dx,y:f.y-dy}],color);
        }
        c.fillStyle='#dbc290';c.fillRect(f.x,f.y,e.x-f.x,3*p.scale);
        if (!vertical && item.d > 45 && this.presentation.quality !== 'low') {
          const panels = Math.max(1, Math.round(item.w / 135));
          for (let i = 0; i < panels; i++) {
            const center = project(this.bView, item.x + (i + .5) * item.w / panels, item.y - item.d / 2);
            const cy = center.y - item.h * center.scale;
            const dx = item.w / panels * center.scale;
            fill(c, center.x - dx * .42, cy - 1, dx * .84, 3, '#684b3b');
            fill(c, center.x - dx * .42, cy - 2, dx * .84, 1, '#ceab76');
            poly(c, [{x:center.x - 16,y:cy},{x:center.x,y:cy - 10},{x:center.x + 16,y:cy},{x:center.x,y:cy + 10}], '#614236');
            poly(c, [{x:center.x - 10,y:cy},{x:center.x,y:cy - 6},{x:center.x + 10,y:cy},{x:center.x,y:cy + 6}], '#cda570');
          }
        }
      } else if(item.flight){
        if (!item.down) {
          // Close the transparent corners of the up-flight against the side
          // and back walls with the same dark timber as the stair rails.
          const rail=p.scale*3, x=p.x-w/2, y=p.y-h;
          fill(c,x,y,w,h,'#493932');
          fill(c,x+rail,y+rail,w-rail*2,h-rail,'#755a43');
          fill(c,x,y,w,rail,'#a38260');
        }
        this.drawInked(c,item.flight.img,p.x-w/2,p.y-h,w,h,'prop');
      } else if (item.img) {
        const sc = (item.visualScale || 1) * p.scale;
        c.drawImage(item.img, Math.round(p.x - w / 2 - 16 * sc), Math.round(p.y - h - 40 * sc), Math.round(w + 32 * sc), Math.round(h + 48 * sc));
      } else if (item.type === 'sideSofa') {
        const s = item.visualScale || 1, x = item.x - item.w / 2, y = item.y;
        for (const xx of [x + 5 * s, x + item.w - 12 * s]) for (const yy of [y - 3 * s, y - item.d + 12 * s]) this.interiorBox(c, xx, yy, 7 * s, 7 * s, 18 * s, ['#b99975', '#755740', '#51483b']);
        this.interiorBox(c, x + 3 * s, y - 2 * s, item.w - 6 * s, item.d - 6 * s, 13 * s, ['#9bb79f', '#63847b', '#4e6b65'], 15 * s);
        this.interiorBox(c, x + 12 * s, y - 9 * s, item.w - 22 * s, item.d - 21 * s, 7 * s, ['#b5cbb2', '#8aab97', '#6f9786'], 28 * s);
        this.interiorBox(c, x, y, 13 * s, item.d, 44 * s, ['#b8c9af', '#72978b', '#4c7069'], 15 * s);
        this.interiorBox(c, x + item.w - 9 * s, y, 9 * s, 16 * s, 24 * s, ['#c6d0b3', '#8ca999', '#66867c'], 16 * s);
        this.interiorBox(c, x + item.w - 9 * s, y - item.d + 16 * s, 9 * s, 16 * s, 24 * s, ['#c6d0b3', '#8ca999', '#66867c'], 16 * s);
        c.strokeStyle = '#799c88'; c.lineWidth = 2 * s;
        for (const fraction of [1 / 3, 2 / 3]) {
          const yy = y - item.d * fraction, a = project(this.bView, x + 15 * s, yy), b = project(this.bView, x + item.w - 11 * s, yy);
          c.beginPath(); c.moveTo(a.x, a.y - 35 * s * a.scale); c.lineTo(b.x, b.y - 35 * s * b.scale); c.stroke();
        }
      } else if (item.type === 'bench') {
        const s = item.visualScale || 1, x = item.x - item.w / 2;
        for (const yy of [item.y - item.d + 12 * s, item.y - 2 * s]) for (const xx of [x + 6 * s, x + item.w - 13 * s]) this.interiorBox(c, xx, yy, 7 * s, 7 * s, 27 * s, ['#bb9972', '#795b44', '#564835']);
        this.interiorBox(c, x, item.y - 2 * s, item.w, item.d - 3 * s, 7 * s, ['#bd9d73', '#8d6d4e', '#73583f'], 26 * s);
        this.interiorBox(c, x + 4 * s, item.y - 6 * s, item.w - 8 * s, item.d - 11 * s, 6 * s, ['#c1cdb0', '#95ab94', '#738b77'], 33 * s);
      } else {
        const frame = item.type === 'furniture' ? this.iFrame(item.frame) : null;
        if(frame){
          if(item.mirror){c.translate(2*p.x,0);c.scale(-1,1);}
          this.drawInked(c,frame.img,p.x-w/2,p.y-h,w,h,'prop');
          const detail=decoratedRooms.has(this.lastState?.mapId) && tabletop[item.src?.kind];
          if(detail) {
            const palette=['#b87379','#82a18b','#94a8b6','#c79d6b'][Math.floor(item.x/34)%4];
            const offset = item.src.kind==='dressingTable' ? w*.25 : -w*.17;
            furnishingsDetail(c,p.x+offset,p.y-h*detail[1],p.scale*.92,detail[0],palette);
          }
        }
        else this.billboard(c, item.x, item.y, () => {
          const scale = item.visualScale || 1;
          // Native art includes fixed-size legs, trim and fire details. Draw
          // its original geometry under one transform so those shrink too.
          c.save(); c.translate(item.x, item.y); c.scale(scale, scale); c.translate(-item.x, -item.y);
          this.interiorNative(c, scale === 1 ? item : { ...item, w: item.w / scale, h: item.h / scale, d: item.d / scale });
          c.restore();
        });
      }
      c.restore();
    }
    interiorNative(c, item) {
      const { x, y, w, h } = item;
      const left = x - w / 2, top = y - h;
      if (item.type === 'stairs') {
        fill(c, left - 7, top, w + 14, h, '#697a70');
        const count = Math.max(7, Math.round(h / 17)), runner = w * .58;
        for (let i = 0; i < count; i++) {
          const yy = top + i * h / count, hh = h / count;
          fill(c, left + 7, yy, w - 14, hh - 2, i % 2 ? '#d5d5be' : '#e3dfc6');
          fill(c, left + 7, yy, w - 14, 3, '#f2e9cf'); fill(c, left + 7, yy + hh - 5, w - 14, 3, '#a1b09c');
          fill(c, x - runner / 2, yy, runner, hh, item.runner);
          for (const dx of [-runner / 2 + 5, runner / 2 - 9]) fill(c, x + dx, yy, 4, hh, '#e0b575');
          fill(c, x - runner / 2, yy, runner, 3, '#ffc88744');
          fill(c, x - runner / 2, yy + hh - 6, runner, 6, '#29182555');
          fill(c, x - runner / 2 - 4, yy + hh - 3, runner + 8, 2, '#d3aa74');
        }
        for (const xx of [left - 6, left + w - 3]) {
          fill(c, xx, top - 9, 9, h + 12, '#725a49'); fill(c, xx + 2, top - 8, 4, h + 10, '#bd9b76');
          fill(c, xx - 2, y - 27, 13, 29, '#806650'); fill(c, xx - 3, y - 31, 15, 6, '#d3bb8f');
          fill(c, xx + 1, y - 24, 4, 20, '#c68a52');
          jewel(c, xx + 4, y - 36, 8, '#734839'); jewel(c, xx + 4, y - 38, 6, '#efc176');
          fill(c, xx + 2, y - 42, 4, 4, '#fff4c2');
        }
        return;
      }
      if (item.type === 'fireplace') {
        fill(c, left, top + 13, w, h - 13, '#84958b'); fill(c, left + 6, top + 20, w - 12, h - 20, '#ced2b9');
        fill(c, left + 23, top + 37, w - 46, h - 37, '#3d4f4b'); fill(c, left + 28, y - 28, w - 56, 23, '#785641');
        fill(c, left + 34, y - 26, w - 68, 10, '#bc8754'); fill(c, left + 42, y - 35, 12, 20, '#dfb96e');
        fill(c, left - 5, top + 7, w + 10, 11, '#e7dfc3'); fill(c, left - 6, y - 2, w + 12, 7, '#aab9a6');
        for (const dx of [left + 10, left + w - 20]) {
          fill(c, dx, top + 25, 10, h - 30, '#79877e'); fill(c, dx + 2, top + 26, 5, h - 34, '#ece0bc');
          fill(c, dx - 3, top + 19, 16, 6, '#a79972'); fill(c, dx - 3, y - 10, 16, 8, '#a79972');
        }
        for (const [offset, rise] of [[-20, 20], [-10, 32], [5, 22], [14, 28]]) {
          fill(c, x + offset, y - rise, 8, rise - 6, '#f7a548');
          fill(c, x + offset + 2, y - rise - 5, 4, rise - 12, '#ffce61');
        }
        fill(c, left + 25, y - 11, w - 50, 6, '#442e2c'); pool(c, x, y - 22, 60, 50, '#ffb34da6');
        fill(c, x - 20, top - 17, 40, 24, '#664432'); fill(c, x - 24, top + 1, 48, 6, '#916644');
        oval(c, x, top - 12, 18, 18, '#694232'); oval(c, x, top - 12, 14, 14, '#d6a864');
        oval(c, x, top - 12, 11, 11, '#fff4c5'); fill(c, x - 1, top - 20, 3, 10, '#624635');
        fill(c, x, top - 13, 9, 3, '#624635');
        return;
      }
      // Intentional native fallback preserves identifiable furniture when an
      // optional atlas cannot load; it never changes the physical footprint.
      const frame = item.frame;
      if ([2, 6, 10, 13].includes(frame)) {
        fill(c, left, top, w, h, '#594c40'); fill(c, left + 4, top + 5, w - 8, h - 10, '#a48465');
        const rows = frame === 13 ? 2 : 3;
        for (let i = 0; i < rows; i++) {
          const yy = top + 12 + i * (h - 20) / rows;
          fill(c, left + 8, yy, w - 16, (h - 28) / rows, '#665a49');
          for (let j = 0; j < 4; j++) fill(c, left + 11 + j * (w - 24) / 4, yy + 5, Math.max(3, (w - 28) / 5), (h - 44) / rows, ['#9bad94', '#b88875', '#e0cf9e', '#73928c'][j]);
          fill(c, left + 5, yy + (h - 28) / rows, w - 10, 4, '#c5a77a');
        }
      } else if (frame === 0) {
        fill(c, left, top, w, h, '#705e4b'); fill(c, left + 5, top + 10, w - 10, h - 18, '#e1dac2');
        fill(c, left + 8, top + 32, w - 16, h - 43, '#839d8b'); fill(c, left + 10, top + 13, w - 20, 20, '#f2e9d1');
        fill(c, left - 2, top, w + 4, 8, '#b99d75'); fill(c, left - 2, y - 10, w + 4, 10, '#ac8d68');
      } else if (frame === 14) {
        fill(c, x - w * .24, y - 24, w * .48, 24, '#b88c67');
        oval(c, x, y - 35, w * .36, h * .34, '#4e8173'); oval(c, x - w * .2, y - 39, w * .25, h * .22, '#82ad8e'); oval(c, x + w * .2, y - 36, w * .24, h * .24, '#9fc19a');
      } else {
        fill(c, left + 5, top + 20, 7, h - 20, '#5b5044'); fill(c, left + w - 12, top + 20, 7, h - 20, '#5b5044');
        fill(c, left, top + 10, w, h * .55, '#8f7156'); fill(c, left + 3, top + 5, w - 6, h * .52, '#baa17c');
        fill(c, left + 5, top + 7, w - 10, 3, '#d9c397');
        if ([4, 15].includes(frame)) { fill(c, left + w * .25, top + 9, w * .5, h * .45, '#e1dec1'); oval(c, x, top + h * .28, Math.min(12, w * .13), 6, '#f0e7ce'); }
      }
    }
    interiorShadow(c, item) {
      if(item.wallDecor||!['furniture','sideSofa','bench','fireplace','stairs'].includes(item.type))return;
      const p=project(this.bView,item.x,item.y),w=item.w*p.scale,h=item.h*p.scale;
      if(p.x<-w||p.x>this.width+w||p.y<-8||p.y>this.height+h*.3)return;
      if(item.type==='stairs'||item.type==='fireplace'){
        fill(c,p.x-w/2-4,p.y-4,w+8,8,'#31192d63');
        fill(c,p.x-w/2,p.y-1,w,2,'#211326a0');
        return;
      }
      const scale=item.visualScale||1,depth=Math.min(12*scale,item.d*.25+2)*p.scale;
      const light=this.presentation.lighting&&this.presentation.quality!=='low';
      const frame=item.type==='furniture'&&this.iFrame(item.frame);
      c.save();
      if(this.coversPlayer(item,p,w,h,this.lastState.player))c.globalAlpha*=.40;
      const bed=/bed$/i.test(item.src?.kind||'');
      if(bed&&frame){
        c.translate(p.x,p.y);
        oval(c,0,-h*.13,w*.48,depth*1.44,light?'#29132a50':'#29132a36');
        c.restore();
        this.footInk(c,frame,p,w,h,item.mirror);
        return;
      }
      if(light)oval(c,p.x,p.y-depth*.66,w*.48,depth*1.05,'#2d162923');
      oval(c,p.x,p.y-depth*.57,w*.41,depth*.82,'#2615263a');
      if(frame)this.footInk(c,frame,p,w,h,item.mirror);
      c.restore();
    }
    // 실내의 시간: 저녁엔 노을빛으로 살짝, 밤엔 푸르게 어두워지고 피니안 둘레로 촛불빛이 남는다.
    // 비 오는 날 창문: 유리가 흐려지고 빗줄기가 흘러내린다.
    glassCenter(wall,index) {
      const p=project(this.bView,wall.x-wall.w/2+(index+.5)*wall.w/wall.windows,wall.y);
      p.y-=(wall.type==='wall'?wall.h-58:wall.h*.56)*(p.scale||1);
      return p;
    }
    rainWindows(c, map, time) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      for (const wall of this.interiorScene(map)) {
        if(!wall.windows)continue;
        for (let i = 0; i < wall.windows; i++) {
          const p = this.glassCenter(wall,i), s=p.scale||1;
          if (p.x < -80 || p.y < -80 || p.x > this.width + 80 || p.y > this.height + 80) continue;
          const gw = 66 * s, gh = 50 * s;
          c.save(); c.beginPath(); c.roundRect(p.x - gw / 2, p.y - gh / 2, gw, gh, 8 * s); c.clip();
          c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(150,170,190,.55)'; c.fillRect(p.x - gw / 2, p.y - gh / 2, gw, gh);
          c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(235,245,255,.75)'; c.lineWidth = 1.3 * s; c.beginPath();
          for (let k = 0; k < 9; k++) { const x = p.x - gw / 2 + ((k * 37.3 + i * 13) % gw), y = p.y - gh / 2 + ((time * .09 * s + k * 23.7) % (gh + 14 * s)) - 10 * s; c.moveTo(x, y); c.lineTo(x - 1.5 * s, y + 9 * s); }
          c.stroke(); c.restore();
        }
      }
      c.restore();
    }
    interiorNight(c, state, player, map, time = 0) {
      // 저녁: 실내는 촛불로 밝고 창밖만 어두워진다. 밤이 깊으면(21시~) 실내도 조금씩 가라앉는다.
      const m = +state.minutes || 600, ramp = (a, b) => Math.max(0, Math.min(1, (m - a) / (b - a)));
      const out = m < 360 ? 1 - ramp(330, 390) : ramp(1050, 1170);          // 창밖 어둠: 17:30~19:30에 깊어지고 새벽에 걷힌다
      const dim = m < 360 ? 1 - ramp(300, 360) : ramp(1260, 1380);          // 실내 어둠: 21:00~23:00
      const rain = lightPhase(state) === 'rain' ? .1 : 0;
      if (rain && map) this.rainWindows(c, map, time);
      if (out <= 0 && !rain) return;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      if (dim > 0 || rain) {
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = dim > 0 ? `rgb(${Math.round(255 - 95 * dim)},${Math.round(246 - 100 * dim)},${Math.round(232 - 56 * dim)})` : 'rgb(222,226,232)';
        c.fillRect(0, 0, this.width, this.height);
      }
      // 창문 유리: 저녁 하늘에서 밤하늘로
      if (out > 0 && map) {
        for (const wall of this.interiorScene(map)) {
          if(!wall.windows)continue;
          const n=wall.windows;
          for (let i = 0; i < n; i++) {
            const p=this.glassCenter(wall,i),s=p.scale||1;
            if (p.x < -80 || p.y < -80 || p.x > this.width + 80 || p.y > this.height + 80) continue;
            const gw = 74 * s, gh = 58 * s, sky = c.createLinearGradient(0, p.y - gh / 2, 0, p.y + gh / 2);
            const dusk = Math.min(1, out * 1.6), deep = Math.max(0, out * 1.4 - .4);
            sky.addColorStop(0, `rgba(${Math.round(60 - 35 * deep)},${Math.round(70 - 40 * deep)},${Math.round(130 - 50 * deep)},${.75 * dusk})`);
            sky.addColorStop(1, `rgba(${Math.round(200 - 160 * deep)},${Math.round(120 - 80 * deep)},${Math.round(110 - 30 * deep)},${.7 * dusk})`);
            // 가장자리를 부드럽게 흐려 창틀 그림과 자연스럽게 섞는다.
            c.globalCompositeOperation = 'multiply'; c.fillStyle = sky; c.save();
            c.filter = `blur(${Math.max(2, 6 * s)}px)`;
            c.beginPath(); c.roundRect(p.x - gw * .42, p.y - gh * .42, gw * .84, gh * .84, 12 * s); c.fill(); c.restore();
            if (deep > .3) { c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(190,205,255,${.35 * deep})`;
              for (const [sx, sy] of [[-.28, -.22], [.18, -.3], [.3, .05], [-.1, .1]]) { c.beginPath(); c.arc(p.x + sx * gw, p.y + sy * gh, 1.3 * s, 0, Math.PI * 2); c.fill(); } }
          }
        }
      }
      if (dim > .05) {
        const p = project(this.bView, player.x, player.y - 30), s = p.scale || 1, r = 330 * s;
        c.globalCompositeOperation = 'overlay';
        const g = c.createRadialGradient(p.x, p.y, 10 * s, p.x, p.y, r);
        g.addColorStop(0, `rgba(255,196,120,${.6 * dim})`); g.addColorStop(.45, `rgba(230,150,70,${.25 * dim})`); g.addColorStop(1, 'rgba(230,150,70,0)');
        c.fillStyle = g; c.fillRect(0, 0, this.width, this.height);
      }
      // 촛대·벽난로·화덕: 해 질 녘(창밖이 어두워지기 시작하면) 켠다.
      const lit = Math.min(1, out * 1.5);
      if (lit > .05 && map) {
        const lights = (map.solids || []).filter(o => ['candle', 'mantel', 'stove', 'teaBrazier'].includes(o.kind));
        for (const o of lights) {
          const bx = (o.x + o.w / 2) * T, by = (o.y + o.h) * T, p = project(this.bView, bx, by);
          if (p.x < -200 || p.y < -200 || p.x > this.width + 200 || p.y > this.height + 200) continue;
          const s = p.scale || 1, seed = (o.x * 7.1 + o.y * 3.3), flick = 1 + Math.sin(time * .013 + seed) * .06 + Math.sin(time * .031 + seed * 2) * .04;
          const candle = o.kind === 'candle', fy = p.y - (candle ? 66 : o.kind === 'mantel' ? 28 : 22) * s, k = lit * (.55 + .45 * dim);
          // 촛불빛: overlay로 주변 색을 살려 밝히고(뿌옇게 뜨지 않게), 불꽃 근처에만 엷은 스크린 합성.
          const r = (candle ? 190 : 230) * s * flick;
          c.globalCompositeOperation = 'overlay';
          let g = c.createRadialGradient(p.x, fy, 4 * s, p.x, fy, r);
          g.addColorStop(0, `rgba(255,200,110,${.95 * k})`); g.addColorStop(.3, `rgba(255,170,70,${.6 * k})`); g.addColorStop(.65, `rgba(240,140,50,${.22 * k})`); g.addColorStop(1, 'rgba(240,140,50,0)');
          c.fillStyle = g; c.fillRect(p.x - r, fy - r, r * 2, r * 2);
          c.globalCompositeOperation = 'screen';
          const r2 = (candle ? 62 : 80) * s * flick; g = c.createRadialGradient(p.x, fy, 1, p.x, fy, r2);
          g.addColorStop(0, `rgba(255,220,150,${.23 * k})`); g.addColorStop(.4, `rgba(255,190,100,${.07 * k})`); g.addColorStop(1, 'rgba(255,150,60,0)');
          c.fillStyle = g; c.fillRect(p.x - r2, fy - r2, r2 * 2, r2 * 2);
          c.globalCompositeOperation = 'overlay';
          c.fillStyle = `rgba(255,180,90,${.35 * k})`; c.beginPath(); c.ellipse(p.x, p.y + 2 * s, 70 * s * flick, 24 * s, 0, 0, Math.PI * 2); c.fill();
          if (candle) {
            c.globalCompositeOperation = 'source-over';
            for (const dx of [-7, 0, 7]) {
              const fx = p.x + dx * s, h = (7 + Math.sin(time * .02 + seed + dx) * 1.2) * s, top = fy - (dx ? 0 : 3 * s);
              const fl = c.createLinearGradient(fx, top - h, fx, top + 2 * s);
              fl.addColorStop(0, `rgba(255,250,210,${lit})`); fl.addColorStop(.6, `rgba(255,196,90,${lit})`); fl.addColorStop(1, `rgba(230,120,40,${.8 * lit})`);
              c.fillStyle = fl; c.beginPath(); c.ellipse(fx, top - h * .4, 2.2 * s, h * .6, 0, 0, Math.PI * 2); c.fill();
            }
          }
        }
      }
      c.restore();
    }
    draw(state, visual = {}) {
      const map = this.model.MAPS[state.mapId];
      if (!map?.interior) { this.iActive = false; super.draw(state, visual); return; }
      const measuring=this.measurePerformance,frameStart=measuring?performance.now():0;
      this.iActive = true; this.bOutdoor = true; this.lastState = state; this.interactionTarget = visual.interactionTarget || null;
      const time = visual.time || performance.now(); this.time = time; this.bLabels.length = 0;this.focusPlot=null;this.focusMarks.length=0;
      this.worldWidth = map.w * T; this.worldHeight = map.h * T; this.interiorView(map, state, visual);
      let c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
      fill(c, 0, 0, this.width, this.height, '#394c47'); c.save();
      if (visual.shake) c.translate(Math.sin(time * .079) * visual.shake, Math.cos(time * .061) * visual.shake);
      const floorStart=measuring?performance.now():0;
      this.floorImage(c, this.interiorGround(map), map);
      const sceneStart=measuring?performance.now():0;
      const scene = this.interiorScene(map);
      for (const item of scene) this.interiorShadow(c, item);
      if (visual.target && Number.isFinite(visual.target.x)) this.plotTarget(c, visual.target);
      if (this.interactionTarget && !['plot', 'portal'].includes(this.interactionTarget.kind)) {
        const t = this.interactionTarget; this.billboard(c, t.x, t.y, () => this.interactionMarker(c, t), true);
      }
      const layers = [];
      const npcs = visual.entities?.length ? visual.entities : (map.objects || []).filter(o => o.kind === 'npc').map(o => ({ ...o, x: o.x * T, y: o.y * T, type: 'npc' }));
      for (const npc of npcs) if(this.visible(npc.x,npc.y))layers.push({ y: npc.y, draw: () => this.billboard(c, npc.x, npc.y, () => super.person(c, npc, time, state)) });
      const player = { ...state.player, id: 'finnian', type: 'player', moving: visual.moving || state.player.moving, running: !!visual.running, walkTime: visual.walkTime, attackT: visual.attackT || state.player.attackT };
      layers.push({ y: player.y, draw: () => this.billboard(c, player.x, player.y, () => super.person(c, player, time, state)) });
      for (const l of window.GardenContent?.worldLayers?.(state, map) || []) layers.push({ y: l.y, draw: () => this.billboard(c, l.x, l.anchorY??l.y, () => l.draw(c)) });
      this.drawDepthLayers(c,scene,layers,state,map,true);
      this.interiorNight(c, state, player, map, time);
      const focusStart=measuring?performance.now():0;
      this.edgeFocus(c,visual,player,npcs);
      c=this.focusForeground(c);
      const otherStart=measuring?performance.now():0;
      for (const portal of map.portals || []) {
        const x = (portal.x + portal.w / 2) * T, y = (portal.y + portal.h / 2) * T;
        this.billboard(c, x, y, () => super.portal(c, portal, map, time));
        // Static floor numbers make the two 2F staircases unambiguous.
        const p = project(this.bView, x, y), label = portal.sign || (portal.to === 'grandHall' ? '대현관' : map.id==='grandHall' ? '본관' : portal.to === 'garden' ? '뒤뜰' : portal.to === 'hall' ? '1F ↓' : portal.to === 'hall2' ? (map.id === 'hall' ? '2F ↑' : '2F ↓') : '3F ↑');
        if (this.visible(x, y, 35)) {
          c.save(); c.font = '14px "Garden Round", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.beginPath(); c.roundRect(p.x - 26,p.y + 11,52,23,12); c.fillStyle='#397460'; c.fill();
          c.fillStyle = '#f3e6c5'; c.fillText(label, p.x, p.y + 23); c.restore();
        }
      }
      if (this.interactionTarget && !['npc', 'portal', 'plot'].includes(this.interactionTarget.kind)) {
        const t = this.interactionTarget; this.billboard(c, t.x, t.y, () => this.label(c, t.x, t.y - 58, 'X · ' + (t.label || ''), '#fff0c4'));
      }
      for (const e of visual.effects || []) this.billboard(c, e.x || 0, e.y || 0, () => super.effect(c, e, time), e.kind === 'warning');
      c.restore(); this.drawLabels(c, state);
      if(measuring){
        const t=this.frameTimings||(this.frameTimings={});
        t.floor=sceneStart-floorStart;t.scene=focusStart-sceneStart;t.focus=otherStart-focusStart;
        t.total=performance.now()-frameStart;t.other=Math.max(0,t.total-t.floor-t.scene-t.focus);
      }
    }
    drawMini(target, state) {
      const map = this.model.MAPS[state.mapId];
      if (!map?.interior) { super.drawMini(target, state); return; }
      if (!target) return;
      const c = target.getContext('2d'), sc = Math.min(target.width / (map.w * T), target.height / (map.h * T));
      c.clearRect(0, 0, target.width, target.height); c.drawImage(this.interiorGround(map), 0, 0, map.w * T * sc, map.h * T * sc);
      for (const o of map.solids || []) if (o.kind !== 'wall') fill(c, o.x * T * sc, o.y * T * sc, Math.max(1, o.w * T * sc), Math.max(1, o.h * T * sc), o.kind === 'stairs' ? '#f1d8a9' : '#6b6d5b');
      for (const p of map.portals || []) fill(c, (p.x + p.w / 2) * T * sc - 2, (p.y + p.h / 2) * T * sc - 2, 4, 4, '#d3a87a');
      for (const npc of (map.objects || []).filter(o => o.kind === 'npc')) oval(c, npc.x * T * sc, npc.y * T * sc, 2, 2, '#5c8093');
      oval(c, state.player.x * sc, state.player.y * sc, 4, 4, '#3b5751'); oval(c, state.player.x * sc, state.player.y * sc, 2.5, 2.5, '#fff3c4');
    }
  }
  window.WorldRenderer = ManorRenderer;
})();
