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
  const at = (x,y) => { const pos=window.FarmModel.hallAt(x,y); return {x:pos.x*T,y:pos.y*T}; };
  const THEMES = {
    hall: { wall: '#c9d0b8', light: '#ece5ce', trim: '#9a735e', dark: '#4c4c43', wood: ['#a48469', '#aa896e', '#a17f65'], rug: '#843d47' },
    hall2: { wall: '#a7bec0', light: '#e1e6d6', trim: '#866751', dark: '#414e50', wood: ['#91745e', '#987b65', '#8b705c'], rug: '#315769' },
    hall3: { wall: '#c8cbb9', light: '#ede5cd', trim: '#9c8062', dark: '#555b4f', wood: ['#b3a083', '#baa58b', '#b09a7e'], rug: '#46685e' }
  };
  const TYPE_FRAME = { bed: 0, sofa: 1, table: 15, chair: 5, shelf: 2, stove: 7, piano: 8, bench: 5, desk:3, banquet:4, tea:15, urn:16, mirror:17, tub:18, candle:19, books:2, counter:9, china:6, linen:10, trunk:12, musicDesk:3, prepIsland:20, sink:21, crockery:22, baking:23, formalTable:24, displayHutch:25, diningChair:26, silverCart:27, giltSofa:28, salonChair:29, marbleTea:30, grandPiano:31, harp:32, scoreStand:33, earlDesk:34, globe:35, libraryCase:36, canopyBed:37, armoire:38, vivarium:39, roseBed:40, dressingTable:41, guestScreen:42, guestLuggage:43,
    ridingBed:44, saddleRack:45, princeBed:46, marigoldChest:47, teakBed:48, spiceChest:49, campaignBed:50, uniformValet:51, silverBed:52, dessertCart:53, quiltBed:54, dressForm:55, lacquerBed:56, celadonCabinet:57, potRack:60, mangle:61, hallClock:62, bust:63, cloche:64, chaise:65, cello:66, mapCabinet:67, bookWheel:68, crestChest:69, gardenRack:70, sewingMachine:71, keyCabinet:72, teaBrazier:73, bootStand:74, cuttingTable:75,
    emeraldSofa:76, divan:77, teakSeat:78, navySeat:79, silverSeat:80, berrySeat:81, jadeSeat:82,
    roseSeat:83, mantel:84, cheval:85, craneScreen:86, oakArmoire:87, fern:14, basin:11 };

  // Back and side views share an atlas. The other side is mirrored at draw time.
  const directions={
    diningChair:{up:92,side:96}, salonChair:{up:93,side:97}, giltSofa:{up:94,side:98},
    chair:{up:95,side:99}, books:{side:100}, libraryCase:{side:100}, desk:{side:101},
    musicDesk:{side:101}, canopyBed:{side:102}, displayHutch:{side:103},
    emeraldSofa:{up:104,side:105},sofa:{up:104,side:105},bench:{up:106},
    tea:{side:107},table:{side:107}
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
    const large = Math.min(w, h) > 130, band = large ? 20 : 10;
    fill(c, x - 5, y + 4, w + 10, h + 4, '#39273348');
    fill(c, x, y, w, h, color);
    for (const [offset, t, tint] of [[0, 4, '#4a353b'], [4, 3, '#f8d994'], [8, band, '#271e354d'],
      [band + 4, 2, '#f7db96ea'], [band + 10, 2, '#e8bd8ca0']]) {
      frameBorder(c, x + offset, y + offset, w - offset * 2, h - offset * 2, t, tint);
    }
    if (large) {
      const nx = Math.floor((w - 32) / 36), ny = Math.floor((h - 32) / 36);
      for (let i = 0; i < nx; i++) for (const py of [y + 16, y + h - 16]) jewel(c, x + 16 + i * (w - 32) / nx, py, 4, '#ffdaa091');
      for (let i = 1; i < ny; i++) for (const px of [x + 16, x + w - 16]) jewel(c, px, y + 16 + i * (h - 32) / ny, 4, '#ffdaa091');
      for (const px of [x + 30, x + w - 30]) for (const py of [y + 30, y + h - 30]) rosette(c, px, py, 14);
      if (h < w * 2) rosette(c, x + w / 2, y + h / 2, Math.min(w, h) * .22);
      else {
        // Space larger motifs down the runner with quiet wool between them.
        const n = Math.max(1, Math.round(h / 228));
        for (let i = 0; i < n; i++) {
          const cy = y + (i + .5) * h / n, cx = x + w / 2;
          jewel(c, cx, cy, 62, '#3219322a'); jewel(c, cx, cy, 56, '#ffdc8718');
          rosette(c, cx, cy, 36);
          for (const dy of [-72, 72]) jewel(c, cx, cy + dy, 6, '#f6cf8488');
        }
      }
    } else {
      const n = Math.floor(w / 118);
      for (let i = 0; i < n; i++) rosette(c, x + (i + .5) * w / n, y + h / 2, 14);
    }
    pool(c, x + w * .32, y + h * .6, w * .65, h * .6, '#ffe3951c');
  }
  function windowLight(c, wall) {
    const w = wall.w * T, d = wall.h * T;
    if (w <= d || d <= 75 || wall.y * T >= 1050 || w <= 245) return;
    const n = Math.max(1, Math.floor(w / 260)), y = (wall.y + wall.h) * T;
    for (let i = 0; i < n; i++) {
      const x = wall.x * T + (i + .5) * w / n;
      pool(c, x + 40, y + 112, 180, 276, '#ffdf8d55');
      c.save(); c.translate(x, y); c.transform(1, 0, .36, 1, 0, 0);
      for (const px of [-48, 4]) for (const py of [58, 136]) {
        fill(c, px - 4, py - 4, 52, 74, '#fff1a812');
        fill(c, px, py, 44, 66, py < 100 ? '#fff8bc42' : '#ffefaa2e');
        fill(c, px + 2, py, 40, 4, '#ffffe422');
      }
      c.restore();
    }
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
      const collections = ['guest-furniture','room-accents','suite-furnishings','manor-directions'].map(name=>new Promise(resolve=>{
        const image = new Image();
        image.onload=()=>resolve(image); image.onerror=()=>resolve(null);
        image.src='assets/'+name+'.webp';
      }));
      this.views=['title-meadow','field-guide-cover','garden-map','ending'].map(name=>{
        const im=new Image(); im.src='assets/'+name+'.webp';return im;
      });
      this.ready = Promise.all([ready,artReady,extraArt,kitchenArt,nobleArt,guestArt,...collections,...this.views.map(im=>im.decode().catch(()=>null))]).then(results=>{
        this.interiorSheets = [
          [0,4,this.iArt],[16,2,this.iExtraArt],[20,2,this.iKitchenArt],[24,4,this.iNobleArt],
          [40,2,this.iGuestArt],[44,4,results[6]],[60,4,results[7]],[76,4,results[8]],[92,4,results[9]]
        ];
        if(this.iArt) for(let i=0;i<16;i++) this.iFrame(i);
      });
    }
    // Build the banquet setting and framed estate views once per session.
    roomFrame(kind) {
      if (this.iFrames.has(kind)) return this.iFrames.get(kind);
      const table=kind==='formalTable', img=makeCanvas(table?248:88,table?108:66);
      const c=img.getContext('2d'); c.imageSmoothingEnabled=false;
      if (table) {
        const f=this.iFrame(24); if(!f)return null;
        // Join matching strips of tablecloth, preserving chairs at both ends.
        for(let i=0;i<4;i++){
          const left=i?25:0, right=i===3?105:80;
          c.drawImage(f.img,left*f.w/105,0,(right-left)*f.w/105,f.h,
            Math.round((i*55+left)*248/270),0,Math.ceil((right-left)*248/270),108);
        }
      } else {
        const i=Number(kind.slice(8)), art=this.views[i%4];
        if(!art?.naturalWidth)return this.iFrame(63);
        for(const [n,color] of ['#351d24','#855331','#e1af52','#ffe1a1','#b0793a','#562d26','#e9c788'].entries())
          fill(c,n,n,88-2*n,61-2*n,color);
        const w=art.naturalWidth*.48,h=Math.min(art.naturalHeight,w*.62);
        c.drawImage(art,(i < 4 ? .02 : .50)*art.naturalWidth,(art.naturalHeight-h)*.44,w,h,7,7,74,47);
        for(const x of [5,82])for(const y of [5,55])jewel(c,x,y,4,'#ffe096');
        fill(c,1,60,86,4,'#613b2b');fill(c,3,60,82,1,'#e3bd6b');
      }
      const frame={img,w:img.width,h:img.height};this.iFrames.set(kind,frame);return frame;
    }
    iFrame(index) {
      if(typeof index==='string')return this.roomFrame(index);
      if (this.iFrames.has(index)) return this.iFrames.get(index);
      const sheet=this.interiorSheets?.find(([first,cols])=>index>=first && index<first+cols*cols);
      if (!sheet) return null;
      const [first,cols,atlas]=sheet, cell=index-first;
      if (!atlas) return null;
      const sw = Math.floor(atlas.naturalWidth / cols), sh = Math.floor(atlas.naturalHeight / cols);
      const tmp = makeCanvas(sw, sh), c = tmp.getContext('2d', { willReadFrequently: true });
      c.drawImage(atlas, (cell % cols) * sw, Math.floor(cell / cols) * sh, sw, sh, 0, 0, sw, sh);
      const data = c.getImageData(0, 0, sw, sh).data;
      let x0 = sw, y0 = sh, x1 = 0, y1 = 0;
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (data[(y * sw + x) * 4 + 3] > 64) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
      if (x0 > x1) return null;
      const w = x1 - x0 + 1, h = y1 - y0 + 1, ratio = Math.min(1, 160 / Math.max(w, h));
      const img = makeCanvas(w * ratio, h * ratio), d = img.getContext('2d'); d.imageSmoothingEnabled = false;
      d.drawImage(tmp, x0, y0, w, h, 0, 0, img.width, img.height);
      const frame = { img, w: img.width, h: img.height }; this.iFrames.set(index, frame); return frame;
    }
    background(map) {
      if (map.interior && this.iGroundCache) return this.interiorGround(map);
      return super.background(map);
    }
    interiorGround(map) {
      if (this.iGroundCache.has(map.id)) return this.iGroundCache.get(map.id);
      const out = makeCanvas(map.w * T / 2, map.h * T / 2), c = out.getContext('2d'), theme = [null, THEMES.hall, THEMES.hall2, THEMES.hall3][map.floor] || THEMES.hall;
      c.scale(.5, .5); c.imageSmoothingEnabled = false;
      fill(c, 0, 0, map.w * T, map.h * T, '#414c49');
      fill(c, 24, 50, map.w * T - 48, map.h * T - 100, '#d1d3bd');
      // Broad marble squares keep the halls legible at normal camera distance.
      for (let y = 60; y < map.h * T - 50; y += 72) for (let x = 28; x < map.w * T - 32; x += 72) {
        const n = ((x / 72 | 0) + (y / 72 | 0)) % 2;
        fill(c, x, y, 72, 72, '#879586');
        fill(c, x + 1, y + 1, 69, 69, n ? '#d9d6be' : '#aebeb1');
        fill(c, x + 3, y + 2, 65, 2, '#ede6d0'); fill(c, x + 2, y + 4, 2, 62, '#fff5dc85');
        fill(c, x + 4, y + 66, 62, 2, '#46584d25');
        jewel(c, x + 6, y + 6, 4, '#4b615974'); jewel(c, x + 6, y + 6, 2, '#f5dca3');
      }
      for (const room of map.rooms || []) {
        const x = room.x * T, y = room.y * T, w = room.w * T, h = room.h * T;
        if (/Hall|Landing|foyer|grandFoyer/.test(room.id)) continue;
        const tile = ['kitchen','washroom','staffGallery0'].includes(room.id);
        fill(c, x, y, w, h, tile ? '#b5beaf' : '#695b4b');
        c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
        if (tile) {
          for (let yy = y; yy < y + h; yy += 44) for (let xx = x; xx < x + w; xx += 44) {
            const n = ((xx - x) / 44 + (yy - y) / 44) % 2;
            fill(c, xx + 1, yy + 1, 42, 42, n ? '#8faaa0' : '#e1dfc6');
            fill(c, xx + 3, yy + 2, 37, 2, n ? '#b7c9b7' : '#f0e9d0');
            if (n) jewel(c, xx + 22, yy + 22, 6, '#42615d4d');
          }
        } else {
          const planks = map.id === 'hall3' ? 44 : 32;
          for (let yy = y; yy < y + h; yy += planks) for (let xx = x - 100; xx < x + w; xx += 152) {
            const off = ((yy - y) / planks | 0) % 2 ? 76 : 0;
            const seed = Math.abs(Math.imul(xx | 0, 307) ^ Math.imul(yy | 0, 349));
            const col = theme.wood[(seed >> 4) % 3];
            fill(c, xx + off, yy, 150, planks - 2, col);
            fill(c, xx + off + 2, yy + 2, 146, 2, '#ffe5b073');
            fill(c, xx + off, yy + planks - 6, 150, 4, '#55302a32');
            for (let j = 0; j < 3; j++) {
              const gx = xx + off + 5 + ((seed >> (j * 4)) % 82);
              const gy = yy + 7 + j * 6;
              fill(c, gx, gy, 24 + (seed + j * 11) % 34, 2, j === 1 ? '#ffd59132' : '#502d2e26');
            }
          }
        }
        c.restore();
        fill(c, x, y, w, 5, '#62594a'); fill(c, x, y + h - 5, w, 5, '#725f4e');
        fill(c, x, y + 5, 5, h - 10, '#6c5c4b'); fill(c, x + w - 5, y + 5, 5, h - 10, '#6c5c4b');
      }
      const placeRug = (sx, sy, sw, sh, color = theme.rug) => { const p = at(sx, sy), q = at(sw, sh); carpet(c, p.x, p.y, q.x, q.y, color); };
      if (map.id === 'hall') {
        placeRug(639, 378, 166, 605); placeRug(90, 528, 1265, 48);
        placeRug(60,625,92,333,'#5b6f5c');placeRug(908,231,452,225,'#773343');
        placeRug(188,763,282,209,'#204a50');placeRug(930,754,410,219,'#5e435c');
      } else if (map.id === 'hall2') {
        placeRug(655,365,139,590);placeRug(90,516,1265,48);
        placeRug(235,240,267,190,'#285357');placeRug(78,287,142,150,'#5b4840');
        placeRug(1018,269,204,170,'#794331');placeRug(240,802,192,134,'#92937f');
        placeRug(1081,759,248,212,'#223b66');placeRug(871,772,160,191,'#49617c');
      } else if (map.id === 'upperGallery') {
        for (const r of map.rooms.filter(r=>r.rug)) {
          carpet(c,(r.x+r.w*.08)*T,(r.y+r.h*.51)*T,r.w*.83*T,r.h*.43*T,r.rug);
        }
        placeRug(86,539,1276,61,'#786477'); placeRug(701,633,48,332,'#786477');
      } else if (map.id === 'staffGallery') {
        placeRug(642,285,160,548); placeRug(89,377,346,52,'#41685f');placeRug(89,823,346,56,'#41685f'); placeRug(1005,440,185,234,map.floor===2?'#a65e70':theme.rug);
      } else if(map.id==='grandHall'){
        placeRug(646,161,155,812,'#904957');
        for(const x of [496,835])placeRug(x,530,103,228,'#375951');
        placeRug(193,189,130,748,'#755149'); placeRug(995,395,224,242,'#537c70');
      } else {
        placeRug(667, 380, 118, 573); placeRug(118, 526, 1210, 48);
        placeRug(264,841,245,82,'#58675d');placeRug(882,851,245,91,'#9a7961');
        placeRug(209, 228, 120, 129, '#8f9a8a'); placeRug(936, 230, 100, 127, '#8a9d91'); placeRug(1182, 230, 100, 127, '#9a9485');
      }
      fill(c, 0, 0, map.w * T, map.h * T, '#241c3227');
      pool(c, map.w * T / 2, map.h * T * .76, 300, 780, '#ffcc8836');
      // Every impassable wall footprint has a visible cutaway foundation.
      for (const wall of (map.solids || []).filter(s => s.kind === 'wall')) {
        const x = wall.x * T, y = wall.y * T, w = wall.w * T, h = wall.h * T;
        fill(c, x, y, w, h, '#667267'); fill(c, x + 3, y + 3, Math.max(1, w - 6), Math.max(1, h - 6), '#a8b3a1');
        for (const d of [36, 18, 8]) fill(c, x - d, y - d, w + 2 * d, h + 2 * d, '#28183119');
        windowLight(c, wall);
      }
      // Furniture footings are on the ground and cannot drift away from solids.
      for (const o of (map.solids || []).filter(s => s.kind !== 'wall' && s.kind !== 'stairs')) {
        const scale = o.furnitureBase ? this.model.MANOR_FURNITURE_SCALE : 1;
        fill(c, o.x * T + 2 * scale, o.y * T + 4 * scale, o.w * T - 4 * scale, o.h * T - 2 * scale, '#403f3730');
      }
      this.iGroundCache.set(map.id, out); return out;
    }
    wallTexture(width, height, theme, feature) {
      const key = [width, height, theme.wall, feature].join(':');
      if (this.iTextureCache.has(key)) return this.iTextureCache.get(key);
      const image = makeCanvas(width / 2, height / 2), c = image.getContext('2d'); c.scale(.5, .5);
      fill(c, 0, 0, width, height, theme.dark); fill(c, 3, 3, width - 6, height - 6, theme.wall);
      // Narrow alternating silk stripes and a low-contrast leaf repeat.
      for (let x = 12; x < width - 14; x += 32) {
        fill(c, x, 12, 12, height - 58, '#53685f1f');
        fill(c, x + 12, 12, 2, height - 58, '#fff5db7b');
        for (let y = 26; y < height - 54; y += 32) {
          jewel(c, x + 6, y - 2, 4, '#48615435');
          fill(c, x, y + 2, 12, 2, '#48615435'); fill(c, x + 4, y + 4, 4, 4, '#48615435');
        }
      }
      fill(c, 3, 3, width - 6, 6, theme.light); fill(c, 3, 9, width - 6, 4, '#89664e');
      fill(c, 3, 13, width - 6, 6, '#422f3940'); fill(c, 3, height - 54, width - 6, 8, '#5a443c38');
      fill(c, 3, height - 47, width - 6, 44, '#624337'); fill(c, 3, height - 48, width - 6, 4, '#d3b582');
      fill(c, 3, height - 43, width - 6, 3, '#452d2c');
      const panels = Math.max(1, Math.floor(width / 64)), pw = (width - 16) / panels;
      for (let i = 0; i < panels; i++) {
        const x = 8 + pw * i;
        fill(c, x, height - 38, pw - 4, 27, '#402d2e');
        fill(c, x + 2, height - 36, pw - 8, 23, '#b08a5e');
        fill(c, x + 4, height - 34, pw - 12, 18, '#694937');
        fill(c, x + 6, height - 31, pw - 16, 15, theme.trim);
        fill(c, x + 7, height - 31, pw - 18, 2, '#f3c28280');
      }
      fill(c, 1, height - 7, width - 2, 7, '#625444'); fill(c, 2, height - 7, width - 4, 2, '#d3ba94');
      if (feature && width > 245) {
        const count = Math.max(1, Math.floor(width / 260));
        for (let i = 0; i < count; i++) {
          const x = Math.round((i + .5) * width / count - 40), y = 22;
          pool(c, x + 40, y + 36, 140, 120, '#fff5bfba');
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
              fill(c, -2 - over, row * 4, 12 + over, 4, '#396257');
              fill(c, -2 - over, row * 4, 4, 4, '#86a681');
              fill(c, 6 - over / 2, row * 4, 2, 4, '#587e68');
            }
            fill(c, -6, 56, 22, 22, '#2d5349'); fill(c, -4, 56, 8, 20, '#517d69');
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
          pool(c, x, 40, 72, 76, '#ffe390ee');
          jewel(c, x, 55, 10, '#734f37');
          fill(c, x - 3, 39, 6, 26, '#947854'); fill(c, x - 7, 46, 14, 4, '#b79a68');
          fill(c, x - 4, 32, 8, 17, '#eee0b5'); fill(c, x - 2, 34, 4, 12, '#fcf1cf');
          jewel(c, x, 30, 4, '#ffbf69'); fill(c, x - 2, 28, 4, 10, '#ffffe5');
          fill(c, x - 6, 48, 12, 2, '#f0c77b');
        }
      } else if (width > 230 && height > 70) {
        for (let x = 110; x < width - 70; x += 265) {
          fill(c, x - 23, 25, 46, 42, '#927452'); fill(c, x - 19, 29, 38, 34, '#e0c79e');
          fill(c, x - 16, 32, 32, 28, '#78948b'); fill(c, x - 11, 45, 22, 12, '#acb9a2');
          fill(c, x - 16, 57, 32, 3, '#6b8179');
        }
      }
      this.iTextureCache.set(key, image); return image;
    }
    interiorScene(map) {
      if (this.iSceneCache.has(map.id)) return this.iSceneCache.get(map.id);
      const scene = [], theme = [null, THEMES.hall, THEMES.hall2, THEMES.hall3][map.floor] || THEMES.hall;
      for (const o of map.solids || []) {
        // Keep the art's original proportions separate from the now smaller
        // physical rectangle. The shared visual scale is applied once below.
        const base = o.furnitureBase || o;
        const x = base.x * T, y = base.y * T, w = base.w * T, d = base.h * T;
        if (o.kind === 'wall') {
          if (w > d && d > 75 && y < 1050) {
            const height = map.id === 'hall3' ? 135 : 155;
            scene.push({ type: 'wall', x: x + w / 2, y: y + d, w, h: height, src: o, img: this.wallTexture(w, height, theme, true) });
          } else if (w > d * 2 && y < 140 && w > 1275) {
            // The very back outline is covered by room walls and stair landings.
          } else {
            const count = d > w ? Math.max(1, Math.ceil(d / 48)) : 1;
            for (let i = 0; i < count; i++) scene.push({ type: 'cutWall', x, y: y + (i + 1) * d / count, w, d: d / count, h: d > w ? 38 : 24, src: o });
          }
        } else if (o.kind === 'stairs') {
          scene.push({ type: 'stairs', x: x + w / 2, y: y + d, w, h: d * .63 + 28, d, src: o });
        } else {
          const view=o.facing==='up'?directions[o.kind]?.up:
            (o.facing==='left'||o.facing==='right')?directions[o.kind]?.side:null;
          if(Number.isInteger(view) && this.iFrame(view)){
            const nominal=({chair:51,diningChair:61,salonChair:68,giltSofa:94,books:99,
              displayHutch:106,desk:79,musicDesk:79,canopyBed:149,sofa:82,emeraldSofa:82,table:59,tea:59,bench:53})[o.kind];
            scene.push({type:'furniture',x:x+w/2,y:y+d,w,h:nominal/1.18,d,frame:view,src:o,mirror:o.facing==='left'});
            continue;
          }
          if(o.fitted){
            const frame=o.kind==='formalTable'||o.kind.startsWith('painting')?o.kind:TYPE_FRAME[o.kind];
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
      const add = (frame, sx, sy, w, h) => { const p = at(sx, sy); scene.push({ type: 'furniture', x: p.x, y: p.y, w, h, d: 18, frame, wallDecor: true }); };
      // Wall-side fittings remain inside existing wall solids. They add room
      // identity without introducing invisible collision or narrowing passages.
      if (map.id === 'hall') {
        add(60,344,175,119,114);
        add(84,1134,206,174,146);
        add(25,233,742,121,139);add(25,345,742,121,139);
        add(88,1005,716,152,174);add(88,1266,716,152,174);
      } else if(map.id==='hall2'){
        add(84,341,196,153,136);add(62,501,195,63,154);
        add(91,958,715,147,162);add(91,1284,715,147,162);
        add(17,1029,724,72,108);
        const p=at(179,734);scene.push({type:'fireplace',x:p.x,y:p.y,w:112,h:90,d:20});
      } else if(map.id==='grandHall'){
        add(88,584,157,128,155);add(88,855,157,128,155);
        add(84,254,164,160,146);add(90,1176,161,126,151);
      } else if (map.id === 'upperGallery') {
        map.rooms.filter(r=>r.rug).forEach((room,i)=>{
          const center=room.x*T + (i<4?room.w*T/2:80);
          const y=room.y*T;
          scene.push({type:'furniture', x:center, y:y-2, w:118,h:139,d:12,frame:[90,88,89,91,91,88,90,89][i],wallDecor:true});
        });
      } else if (map.id === 'staffGallery') {
        add(17,260,167,97,130);
        add(map.floor === 2 ? 36 : 11, 1130, 210, 92, 110);
      } else {
        add(17,1168,175,72,110);add(3,492,744,94,74);add(15,1060,752,82,62);
        add(12, 126, 168, 64, 44); add(14, 580, 168, 38, 60);
        add(11, 1115, 168, 77, 79); add(10, 1330, 168, 76, 109);
        add(10, 508, 737, 100, 111); add(10, 922, 737, 94, 106); add(9, 1160, 737, 134, 77);
      }
      for (const item of scene) {
        if (item.type === 'stairs' || item.type === 'fireplace') {
          // Rasterize once at native size. The pad includes rail finials and
          // the mantel clock but never enters collision or occlusion bounds.
          item.img = makeCanvas((item.w + 32) / 2, (item.h + 48) / 2);
          const c = item.img.getContext('2d'); c.scale(.5, .5);
          this.interiorNative(c, { ...item, x: item.w / 2 + 16, y: item.h + 40, runner: theme.rug });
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
          item.visualScale = item.src?.fitted ? 1 : this.model.MANOR_FURNITURE_SCALE || 1;
          item.w *= item.visualScale; item.h *= item.visualScale; item.d *= item.visualScale;
        }
        if (!item.wallDecor && item.type !== 'fireplace') continue;
        item.wallDecor = true;
        const wall = (map.solids || []).find(o => o.kind === 'wall' && item.x >= o.x * T && item.x <= (o.x + o.w) * T && item.y >= o.y * T && item.y <= (o.y + o.h) * T);
        if (wall) {
          item.wall = wall;
          // The fixture is physically inside the wall footprint, but belongs
          // on its visible face. Keep its anchor and collision unchanged.
          item.sortY = (wall.y + wall.h) * T + 1;
        }
      }
      scene.sort((a,b)=>(a.sortY??a.y)-(b.sortY??b.y));
      this.iSceneCache.set(map.id, scene); return scene;
    }
    interiorView(map, state, visual) {
      // Same forward plane as outdoors, but a slightly steeper angle keeps
      // narrow hall doorways and adjacent stair landings visible.
      const zoom = this.width < 600 ? .86 : 1.04;
      const worldW = map.w * T, worldH = map.h * T;
      const desired = { x: 0, y: 0, ox: this.width * .5, oy: this.height * .52, zoom,
        pitch: this.presentation.perspective ? .76 : .94,
        focal: this.presentation.perspective ? 3300 : Infinity };
      // Derive camera limits from what the projected viewport actually sees.
      // A fixed bottom padding left hundreds of pixels of void at the entrance.
      const minY = -unproject(desired, desired.ox, -3).y;
      // The small bottom reserve sits behind the hotbar. This keeps the exit
      // interaction above the HUD without the former large empty foreground.
      const bottomReserve = Math.min(100, this.height * .12);
      const maxY = worldH - unproject(desired, desired.ox, this.height - bottomReserve).y;
      const boundY = y => minY <= maxY ? clamp(y, minY, maxY) : (minY + maxY) / 2;
      const edgeX = Math.min(worldW / 2, this.width / zoom * .44);
      const targetX = clamp(state.player.x, edgeX, worldW - edgeX);
      const targetY = boundY(state.player.y + 100);
      const snap = !this.bView || this.lastMap !== map.id || this.lastSession !== visual.session;
      const ease = snap ? 1 : 1 - Math.exp(-18 * clamp(visual.dt || 1 / 60, 1 / 240, .1));
      desired.x = snap ? targetX : this.bView.x + (targetX - this.bView.x) * ease;
      desired.y = snap ? targetY : boundY(this.bView.y + (targetY - this.bView.y) * ease);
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
      const anchorX = item.type === 'cutWall' ? item.x + item.w / 2 : item.x;
      const p = project(this.bView, anchorX, item.y), w = item.w * p.scale, h = item.h * p.scale;
      if (p.x + w / 2 < -20 || p.x - w / 2 > this.width + 20 || p.y < -30 || p.y - h > this.height + 30) return;
      const covered = this.coversPlayer(item, p, w, h, state.player);
      const alpha = !covered ? 1 : item.type === 'wall' ? .22 : item.type === 'sideSofa' || item.type === 'bench' ? .16 : .30;
      c.save(); c.globalAlpha = alpha; c.imageSmoothingEnabled = false;
      if (item.type === 'wall') {
        c.drawImage(item.img, Math.round(p.x - w / 2), Math.round(p.y - h), Math.round(w), Math.round(h));
      } else if (item.type === 'cutWall') {
        const { top } = this.interiorBox(c, item.x, item.y, item.w, item.d, item.h, ['#725341', '#594034', '#4d3a36']);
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
          c.drawImage(frame.img,Math.round(p.x-w/2),Math.round(p.y-h),Math.round(w),Math.round(h));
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
      if (!this.presentation.lighting || this.presentation.quality === 'low' || !['furniture', 'sideSofa', 'bench', 'fireplace'].includes(item.type)) return;
      const scale = item.visualScale || 1, p = project(this.bView, item.x + 8 * scale, item.y + 4 * scale);
      if (p.x < -item.w || p.x > this.width + item.w || p.y < -30 || p.y > this.height + 30) return;
      oval(c, p.x, p.y, item.w * p.scale * .47, Math.min(15 * scale, item.d * .22 + 4 * scale) * p.scale, window.FinnyDesktop?'#2e45312b':'#291d3058');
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
      const player = { ...state.player, id: 'finnian', type: 'player', moving: visual.moving || state.player.moving, walkTime: visual.walkTime, attackT: visual.attackT || state.player.attackT };
      layers.push({ y: player.y, draw: () => this.billboard(c, player.x, player.y, () => super.person(c, player, time, state)) });
      for (const l of window.GardenContent?.worldLayers?.(state, map) || []) layers.push({ y: l.y, draw: () => this.billboard(c, l.x, l.y, () => l.draw(c)) });
      this.drawDepthLayers(c,scene,layers,state,map,true);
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
