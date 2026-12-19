/* Projected pixel floor with upright sprites and compositor-only edge focus.
 * The Canvas fallback is retained for browsers without masked backdrop filters. */
(function () {
  'use strict';
  const Base = window.WorldRenderer, T = 48;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const noise = (x, y = 0) => {
    let n = Math.imul((x | 0) + 374761393, 668265263) ^ Math.imul((y | 0) + 2317, 1274126177);
    n = Math.imul(n ^ n >>> 13, 1274126177);
    return ((n ^ n >>> 16) >>> 0) / 4294967295;
  };
  const fill = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const oval = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
  const polygon = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.fill(); };
  const canvas = (w, h) => { const e = document.createElement('canvas'); e.width = w; e.height = h; return e; };

  // Open pockets between trees and buildings, in map tiles.
  const daylightClearings = {
    garden: [[16.9,9.6,158,87],[21.4,14.6,165,82],[9.4,20.6,141,78],
      [27.5,17.5,141,65],[31.7,13.4,118,70],[25.1,30.8,144,87]],
    forecourt: [[14.8,7.3,135,73],[9.5,11.2,100,62],[17.3,13.7,116,67]],
    woods: [[18.5,10.6,143,74],[26,17.6,137,77]],
    deepwoods: [[16,12.3,140,72],[31,14,151,77]],
    camp: [[5.8,12.1,110,58],[16.1,10.9,139,65],[21,13,118,57]],
    ruins: [[10,10.8,145,64],[23,10.2,155,78]]
  };

  // Painted in world pixels so the coach shares the actors' depth and
  // perspective. The wheel and trot phases follow distance, even on pause.
  function drawCoach(c,pose) {
    const x=pose.x*T, y=pose.y*T, ink='#272738', gold='#d8ac61';
    c.save(); c.translate(x,y);
    const path=(d,fillColor,stroke=ink,w=2)=>{
      const p=new Path2D(d);
      if(fillColor){ c.fillStyle=fillColor; c.fill(p); }
      if(stroke){ c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p); }
    };
    c.lineJoin='round'; c.lineCap='round';
    oval(c,4,-2,83,10,'#34273555'); oval(c,125,-2,57,8,'#34273544');
    const stride=pose.open ? 0 : Math.sin(x/10);
    path('M110 -56 Q79 -81 86 -29 Q83 -15 72 -11 Q98 -10 96 -38 L108 -44Z','#372936');
    for (const side of [-1,1]) for (const hip of [105,145]) {
      const back=hip===105, phase=side*(back?1:-1), toe=hip+side*5+stride*phase*12;
      const knee=hip+(back?-6:3)+phase*stride*6, bottom=-4-Math.max(0,stride*phase)*7;
      path(`M${hip} -43 L${knee} -20 L${toe} ${bottom}`,null,side<0?'#53393c':'#915a42',6);
      fill(c,toe-3,bottom-2,9,5,ink);
    }
    path('M96 -43 Q90 -68 116 -62 Q139 -58 148 -74 L157 -85 L158 -96 L164 -88 L170 -94 L169 -84 L184 -66 Q185 -57 176 -58 L160 -67 Q159 -31 134 -32 L112 -35 Q104 -30 96 -43Z','#99573d');
    path('M132 -61 Q151 -91 160 -88 L156 -77 L144 -54Z','#382838');
    path('M102 -53 Q120 -58 139 -51 L139 -41 Q115 -40 102 -48Z','#b9734d',null);
    path('M149 -71 L157 -49 L145 -42 M163 -85 L157 -69 L177 -62 M176 -73 L171 -62 M42 -35 L149 -41',null,ink,4);
    path('M46 -62 Q98 -38 158 -69 M51 -35 L146 -41',null,gold,1.6);
    oval(c,166,-78,2.4,2.4,ink); oval(c,166,-79,1,1,'#fff6ce');
    path('M-68 -33 L76 -33 L76 -51 L50 -51 L50 -40 L-68 -40Z',ink);
    path('M-57 -82 Q-67 -102 -43 -105 L43 -105 Q66 -101 55 -82 L50 -47 Q42 -32 30 -31 L-30 -31 Q-54 -36 -57 -82Z','#294745',ink,4);
    path('M-61 -89 Q-71 -101 -44 -106 L41 -106 Q69 -103 60 -89Z','#25343d');
    path('M-58 -89 H58 M-54 -55 H54 M-42 -40 H42',null,gold,3);
    for (const side of [-1,1]) {
      const left=side<0?-49:22;
      fill(c,left,-84,27,26,'#e7bc78'); fill(c,left+2,-82,23,22,'#a5cad0');
      path(`M${left+2} -82 h22 l-14 11 h-8Z`,'#eff3d8',null);
      path(`M${left+2} -82 h12 l-6 10 3 12 h-9Z`,'#99404e',null);
      fill(c,side*60-4,-78,10,19,ink);fill(c,side*60-2,-74,6,10,'#ffe098');
    }
    fill(c,-18,-85,36,54,gold);fill(c,-16,-83,32,50,pose.open?'#332438':'#233438');
    if (pose.open) {
      path('M-16 -83 L-28 -80 L-28 -29 L-16 -33Z','#73484b',gold);
      fill(c,-13,-31,28,5,'#d3a565');fill(c,-17,-24,35,5,'#84513a');
    } else {
      fill(c,-13,-80,26,23,'#9ebdc5');
      path('M0 -54 L7 -47 L0 -39 L-7 -47Z','#ffdf98',gold);
    }
    for (const [cx,r] of [[-48,25],[49,20]]) {
      c.save();c.translate(cx,-r);c.rotate(x/r);
      for(let i=0;i<6;i++){c.rotate(Math.PI/6);fill(c,-1,-r,3,r*2,'#583e38');}
      for (const [radius,color] of [[r,ink],[r-4,gold]]) {
        c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=color===ink?6:2;c.stroke();
      }
      oval(c,0,0,6,6,ink);oval(c,0,0,4,4,gold);c.restore();
    }
    c.restore();
  }
  // Shared by drawing and mouse inversion. Perspective changes depth along y;
  // collision and tool targeting continue to use the unchanged world plane.
  function project(view, x, y) {
    const dy = y - view.y, k = 1 / (1 - dy / view.focal);
    return { x: view.ox + (x - view.x) * view.zoom * k, y: view.oy + dy * view.zoom * view.pitch * k, scale: view.zoom * k };
  }
  function unproject(view, x, y) {
    const py = (y - view.oy) / (view.zoom * view.pitch);
    const dy = py / (1 + py / view.focal), k = 1 / (1 - dy / view.focal);
    return { x: view.x + (x - view.ox) / (view.zoom * k), y: view.y + dy };
  }

  // Authored sheet rectangles, in source pixels. Decorative finials and the
  // greenhouse cornice extend beyond the nominal quadrant boundaries.
  const estateCells = {
    grounds: [[0,0,580,633], [602,0,652,630], [0,665,600,589], [611,636,643,618]],
    terrace: [[0,0,635,627],[635,0,619,627],[0,627,593,627],[593,627,661,627]],
    court: [[0,0,656,580], [666,0,588,580], [0,593,620,661], [650,582,604,672]]
  };
  class GardenRendererB extends Base {
    constructor(target, model, options) {
      super(target, model, options);
      this.presentation = { edgeBlur:'off', perspective: false, lighting: true, quality: 'standard', atmosphere: 'garden' };
      this.bPonds = new WeakMap(); this.bLamps = [];
      this.bGroundCache = new Map(); this.bSceneCache = new Map(); this.bShadowCache=new Map(); this.bCropCache=new Map(); this.bFrames = new Map();
      this.bArt = {}; this.bView = null; this.bOutdoor = false; this.bLabels = []; this.focusMarks=[];
      this.measurePerformance=false; this.frameTimings=null;
      const files = {
        shelters:'camp-shelters.webp',campGear:'camp-gear.webp',timber:'timber-trees.webp', fittings:'estate-fittings.webp', terrace:'garden-terrace.webp', manor: 'estate-manor.webp', pavilions:'garden-buildings.webp', heraldry:'court-heraldry.webp', annex:'estate-annex.webp', crowns:'forest-crowns.webp', grounds: 'estate-grounds.webp', court: 'estate-court.webp',
        kitchenGarden: 'kitchen-garden.webp', gardenBotany: 'garden-botany.webp', pondProps:'garden-pond.webp', pond:'estate-pond.webp', signs:'garden-signs.webp', garden: 'b-garden-atlas.webp', buildings: 'b-buildings-atlas.webp'
      };
      const loading = Object.entries(files).map(([key, file]) => new Promise(resolve => {
        const img = new Image(); img.onload = () => { this.bArt[key] = img; resolve(true); }; img.onerror = () => resolve(false);
        img.src = 'assets/' + file + '?v=10';
      }));
      const originalReady = this.ready;
      this.ready = Promise.all([originalReady, ...loading]).then(() => {
        this.bFrame('manor');
        for (const key of ['garden', 'kitchenGarden', ...Object.keys(estateCells)]) {
          for (let i=0; i<4; i++) this.bFrame(key, i);
        }
        for (let i=0; i<9; i++) this.bFrame('gardenBotany',i);
        this.bFrame('buildings', 3); // gas lamp
      });
    }
    getPresentation() { return { ...this.presentation }; }
    setPresentation(next = {}) {
      const previous = this.presentation;
      const value = { ...previous };
      if (typeof next.perspective === 'boolean') value.perspective = next.perspective;
      if (typeof next.lighting === 'boolean') value.lighting = next.lighting;
      if (['standard', 'low'].includes(next.quality)) value.quality = next.quality;
      if (['garden', 'frost'].includes(next.atmosphere)) value.atmosphere = next.atmosphere;
      if(['off','soft','strong'].includes(next.edgeBlur))value.edgeBlur=next.edgeBlur;
      if(Number.isFinite(next.zoom))value.zoom=Math.max(.75,Math.min(2,next.zoom));
      this.presentation = value;
      if (value.atmosphere !== previous.atmosphere) { this.bGroundCache.clear(); this.miniCache.clear(); this.bPlotStamp = null; }
      if (value.perspective !== previous.perspective || value.zoom !== previous.zoom) this.bView = null;
      return this.getPresentation();
    }
    resize() {
      const {width,height}=this;
      super.resize();
      if(this.width!==width || this.height!==height)this.bView=null;
    }
    destroy() { this.focusCompositor?.destroy(); super.destroy(); }
    projectGround(x, y) {
      if (!this.bOutdoor || !this.bView) return super.worldToScreen(x, y);
      return project(this.bView, x, y);
    }
    worldToScreen(x, y) { return this.projectGround(x, y); }
    // Pointer sampling and the floor drawing use the exact same *displayed*
    // transform. Do not pick against the player's eventual camera destination.
    gardenPoint(x, y) {
      if (!this.bOutdoor || !this.bView || this.lastMap !== 'garden') return null;
      return unproject(this.bView, x - (this.bShiftX || 0), y - (this.bShiftY || 0));
    }
    screenToWorld(clientX, clientY) {
      if (!this.bOutdoor || !this.bView) return super.screenToWorld(clientX, clientY);
      const p = this.canvasPoint(clientX, clientY);
      return unproject(this.bView, p.x, p.y);
    }
    visible(x, y, pad = 140) {
      if (this.bakingGround) return true;
      if (!this.bOutdoor || !this.bView) return super.visible(x, y, pad);
      const p = project(this.bView, x, y);
      return p.x > -pad && p.x < this.width + pad && p.y > -pad && p.y < this.height + pad;
    }
    visibleSprite(x,y,pad=140) {
      if(this.bakingGround)return true;
      if(!this.bOutdoor||!this.bView)return super.visibleSprite(x,y,pad);
      const p=project(this.bView,x,y), margin=pad*Math.max(1,p.scale)+32;
      return p.x>=-margin&&p.x<=this.width+margin&&p.y>=-margin&&p.y<=this.height+margin;
    }
    bFrame(key, index = 0) {
      const id = key + ':' + index;
      if (this.bFrames.has(id)) return this.bFrames.get(id);
      const src = this.bArt[key]; if (!src) return null;
      const size = key === 'manor' ? 1 : key === 'gardenBotany' ? 3 : 2;
      const w = Math.floor(src.naturalWidth / size), h = Math.floor(src.naturalHeight / (key==='timber'?1:size));
      const [sx,sy,sw,sh] = estateCells[key]?.[index] || [index % size * w, Math.floor(index / size) * h, w, h];
      const tmp = canvas(sw, sh), c = tmp.getContext('2d', { willReadFrequently: true });
      c.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);
      const rgba = c.getImageData(0, 0, sw, sh).data;
      let x0 = sw, y0 = sh, x1 = 0, y1 = 0;
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (rgba[(y * sw + x) * 4 + 3] > 80) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
      // 빈 칸도 기억해 둔다. 기억하지 않으면 그 칸을 찾는 물건이 화면에 있는 동안 매 프레임 그림 전체를 다시 읽는다(폐허에서 심하게 끊기던 원인).
      if (x0 > x1) { if (src.complete !== false && src.naturalWidth > 0) this.bFrames.set(id, null); return null; }
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
      const max = key==='shelters'?510:key === 'manor' ? 1388 : key==='pavilions'?318:key==='annex'?310 : key === 'garden' ? 180 : 222;
      const ratio = Math.min(1, max / Math.max(cw, ch));
      const img = canvas(Math.max(1, Math.round(cw * ratio)), Math.max(1, Math.round(ch * ratio)));
      const d = img.getContext('2d');
      // Sample fine masonry once, then keep the cached pixel edges crisp as the camera moves.
      d.imageSmoothingEnabled = key!=='garden' && key!=='buildings';
      d.imageSmoothingQuality = 'high';
      d.drawImage(tmp, x0, y0, cw, ch, 0, 0, img.width, img.height);
      const silhouette = canvas(img.width, img.height), s = silhouette.getContext('2d');
      s.drawImage(img, 0, 0); s.globalCompositeOperation = 'source-in'; fill(s, 0, 0, img.width, img.height, '#142525');
      const value = { img, shadow: silhouette, w: img.width, h: img.height };
      // Reuse the source alpha already read for trimming. Empty space around
      // a roof, through an arch or below a bench must not hide the whole prop.
      if (estateCells[key] || ['pavilions','annex','heraldry','manor','kitchenGarden','gardenBotany'].includes(key)) {
        const mask = value.mask = new Uint8Array(64*64);
        for (let row=0; row<64; row++) for (let col=0; col<64; col++) {
          const x=x0+Math.floor((col+.5)*cw/64), y=y0+Math.floor((row+.5)*ch/64);
          mask[row*64+col]=rgba[(y*sw+x)*4+3];
        }
      }
      this.bFrames.set(id, value); return value;
    }
    background(map) {
      if (map.interior || !this.bGroundCache) return super.background(map);
      return this.ground(map);
    }
    ground(map) {
      const ruinFloor = map.id === 'maze' ? window.GardenAssets?.img('maze-floor') : null;   // 옛 수도원 폐허: 돌바닥
      const frost = this.presentation.atmosphere === 'frost', key = map.id + ':' + map.w + 'x' + map.h + ':' + frost + (ruinFloor ? ':ruin' : '');
      if (this.bGroundCache.has(key)) return this.cachedCanvas(this.bGroundCache,key);
      const out = canvas(map.w * 24, map.h * 24);
      const c = out.getContext('2d', { alpha: false, willReadFrequently: true });
      c.scale(.5, .5);
      c.imageSmoothingEnabled = false;
      const forest = map.id !== 'garden' && map.id !== 'forecourt' && !map.farm;
      this.turf(c, out.width, out.height, forest, frost);
      if (ruinFloor) { c.save(); c.imageSmoothingEnabled = true; for (let y = 0; y < map.h * T; y += 384) for (let x = 0; x < map.w * T; x += 384) c.drawImage(ruinFloor, x, y, 384, 384); c.restore(); }
      const routes = [], path = (points, width) => routes.push([points, width]);
      const pave = () => this.paths(c, routes, out.width, out.height, forest, frost, map.id === 'garden');
      if (map.id === 'garden') {
        const { routes: gardenRoutes, plaza } = this.model.gardenPaths(map);
        routes.push(...gardenRoutes);
        pave();
        if (plaza) this.gardenCourt(c, plaza.x * T, plaza.y * T, (plaza.right - plaza.x) * T, (plaza.bottom - plaza.y) * T);
        this.gardenCourt(c, 30.34 * T, 21.95 * T, 4.72 * T, 1.52 * T);
        this.gardenCourt(c, 32.65*T, 10.82*T, 5.35*T, 4.36*T);
        this.gardenCourt(c, 23.9*T, 25.86*T, 12.06*T, 1.98*T);
        for (const [x,y,w,h,kind] of this.model.GARDEN_PLANTINGS) this.plantedBorder(c,x*T,y*T,w*T,h*T,kind,frost);
        this.gardenCourt(c, 9.2*T, 28.52*T, 9.62*T, 1.89*T);
        this.inlaidStone(c, 35.36*T, 13.08*T, 35, 29);
        const { starter, extension, flowers } = this.model.GARDEN_BEDS;
        const margin = ([x,y,w,h]) => [(x-.22)*T, (y-.18)*T, (w+.44)*T, (h+.36)*T];
        this.groundBed(c, ...margin(starter));
        this.flowerBedEdge(c, ...margin(flowers));
        // The extension's grass lives in GardenDebris so clearing it is permanent.
        for (const x of [extension[0]-.2, extension[0]+extension[2]]) {
          for (const y of [extension[1]-.2, extension[1]+extension[3]]) {
            fill(c,x*T,y*T,12,10,'#626f52');fill(c,x*T,y*T-2,12,6,'#c0b79a');
          }
        }
        for(const o of map.objects||[])if(o.kind==='orchard'&&!o.custom){   // 직접 심은 나무(custom)의 흙은 farm-orchard.js가 그린다
          oval(c,o.x*T,o.y*T,30,19,'#64835c');
          oval(c,o.x*T,o.y*T-1,25,15,'#ae9068');
          oval(c,o.x*T-2,o.y*T-3,20,11,'#c1a57a');
        }
        for (const o of map.solids) if (o.kind === 'wall') {
          this.retaining(c, o.x * T, o.y * T + 16, o.w * T, 4, frost);
        }
        for (const solid of map.solids) if (['mansion', 'shed', 'greenhouse'].includes(solid.kind)) {
          const o=solid.outdoorBase||solid;
          // Lay stone only under the actual facade, with the stoop centred at the doorway.
          const glass=o.kind==='greenhouse',cx=(o.x+o.w/2)*T;
          const width=glass?281:o.w*T,edge=(o.y+o.h)*T;
          this.gardenCourt(c,cx-width/2,edge-65,width,66);
          const door=map.objects.find(v=>v.id===window.GardenLayout?.fixtureId(solid));
          const entry=door?.x??o.x+o.w/2;
          const xx = entry*T, yy = (o.y + o.h) * T;
          if(o.kind==='mansion')continue;
          for (let j = 0; j < 3; j++) {
            const ww = 56 + j * 8;
            fill(c, xx - ww / 2, yy + j * 7, ww, 8, '#766554');
            fill(c, xx - ww / 2, yy + j * 7, ww, 5, '#bea88b');
            fill(c, xx - ww / 2, yy + j * 7, ww, 2, '#e9d4ac');
          }
        }
      } else if (map.id === 'forecourt') {
        const {x,roadY}=map.coachStop;
        path([[0,roadY],[map.w,roadY]],1.65);
        path([[x,-1],[x,18]],3);
        path([[5,8.8],[23,8.8]],1.65);
        pave();
        // A straight limestone approach, flanked by two quiet fountain terraces.
        this.gardenCourt(c,12.45*T,3*T,3.1*T,14.5*T);
        for(const x of [8.8,19.2]){
          this.gardenCourt(c,(x-1.87)*T,6.85*T,3.74*T,2.84*T);
        }
        for(const bed of map.solids.filter(o=>o.kind==='parterre'))this.formalParterre(c,bed);
        for(const [x,y,w,h,kind] of this.model.FORECOURT_BORDERS)this.flowerBorder(c,x*T,y*T,w*T,h*T,kind);
        for(const side of [-1,1]){
          fill(c,14*T+side*71-2,3*T,4,13.62*T,'#565b55');
          fill(c,14*T+side*64-1,3*T,2,13.62*T,'#a99d84');
        }
        // One small slate-and-stone compass at the crossing.
        const cx=14*T,cy=8.8*T;
        for(const [radius,color] of [[34,'#706b5d'],[31,'#ded1b2'],[27,'#435753'],[24,'#b6ab91']]){
          for(let dy=-radius;dy<radius;dy+=2){
            const half=Math.floor(Math.sqrt(radius*radius-(dy+1)**2)/2)*2;
            fill(c,cx-half,cy+dy,2*half,2,color);
          }
        }
        for(let dy=-22;dy<22;dy+=2){
          const half=dy<0?(22+dy)/3:(22-dy)/3;
          fill(c,cx-half,cy+dy,2*half,2,'#425854');
        }
        for(let dx=-20;dx<20;dx+=2){
          const half=(20-Math.abs(dx+1))/4;
          fill(c,cx+dx,cy-half,2,2*half,'#425854');
        }
        fill(c,cx-3,cy-3,6,6,'#e6dbc0');
      } else if (map.farm) {
        // 남쪽 개간지: 뒤뜰과 같은 잔디, 문에서 내려오는 짧은 돌길, 북쪽 돌 담장.
        for (const t of map.trails || []) path(t[0], t[1]);
        pave();
        for (const o of map.solids) if (o.kind === 'wall') this.retaining(c, o.x * T, o.y * T + 16, o.w * T, 4, frost);
      } else if (map.id==='camp') {
        // Scuffed clearing. Keep the turf visible through compacted lanes.
        for (let i = 0; i < 220; i++) {
          const angle = noise(i, 162) * Math.PI * 2, reach = Math.sqrt(noise(i, 531));
          const x = (17 + Math.cos(angle) * reach * 9) * T, y = (13 + Math.sin(angle) * reach * 7) * T;
          oval(c, x, y, 23 + i % 47, 15 + i % 25, frost ? '#c9c8ad4a' : '#ba955b42');
          fill(c, x, y, 8 + i % 8, 4, '#7d753b4c');
        }
        for(const t of map.trails) path(t[0],t[1]);
        // Worn earth beneath canvas and crates, dark coals around the fire.
        for (const o of map.solids.filter(o=>['crates','tent'].includes(o.kind))){
          const x=(o.x+o.w/2)*T,y=(o.y+o.h*.65)*T;
          oval(c,x,y,o.w*T*.59,o.h*T*.52,'#6c523976');
          for(let j=0;j<42;j++)fill(c,x+(noise(j,15)-.5)*o.w*T*1.17,y+(noise(j,9)-.5)*o.h*T,5+j%10,3,j%3?'#66402d66':'#c5965b92');
        }
        oval(c,18*T,12.5*T,102,75,'#98694a75');oval(c,18*T,12.5*T,61,46,'#6d483d7d');
        const roll=this.bFrame('fittings',2);
        if(roll)for(const [x,y] of [[8.4,7.5],[6.7,7.5],[20.2,18.1],[18.3,18.1]]){
          const h=95, w=Math.round(h*roll.w/roll.h);
          this.drawInked(c,roll.img,x*T-w/2,y*T-h/2,w,h,'prop');
        }
      } else if(map.trails){
        for(const t of map.trails)path(t[0],t[1]);
      }
      if (forest && !ruinFloor) pave();
      const ponds = map.solids.filter(o => o.kind === 'pond');
      if (ponds.length) this.bPonds.set(out, this.pondArt(ponds, frost));

      if(!forest){
        // Thin stone plinths stay on the paving when a lamp fades behind the player.
        for(const o of map.solids){
          const x=(o.x+o.w/2)*T,y=(o.y+o.h)*T;
          if(o.kind==='lamp'){
            for(const [w,h,dy,color] of [[30,18,-6,'#4d4e3c'],[26,14,-6,'#bda780'],[24,9,-9,'#efdbac'],[18,7,-8,'#756348']]){
              fill(c,x-w/2,y+dy-h/2,w,h,color);
            }
          }
          if(o.kind==='birdbath'||o.kind==='teaTable'||o.kind==='gardenBench'){
            const tea=o.kind==='teaTable',bench=o.kind==='gardenBench';
            this.inlaidStone(c,x,y-(tea?12:8),tea?94:bench?61:48,tea?41:bench?22:36);
          }
        }
      }
      this.canopyShade(c, out.width, out.height, forest);
      return this.cacheCanvas(this.bGroundCache,key,out,6,48);
    }
    // A stepped limestone surround with a bottle-green and brass inset.
    // Paint at the same two-world-pixel resolution as the path tiles.
    inlaidStone(c,x,y,rx,ry){
      for(const [inset,color] of [[0,'#766a56'],[2,'#f6e1b3'],[5,'#506d5e'],[9,'#edd09a'],[11,'#bca784'],[13,'#ddcdae']]){
        for(let yy=-ry+inset;yy<ry-inset;yy+=2){
          const span=Math.round((rx-inset)*Math.sqrt(1-((yy+1)/(ry-inset))**2)/2)*2;
          fill(c,x-span,y+yy,span*2,2,color);
        }
      }
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,px=x+Math.round((rx-7)*Math.cos(a)),py=y+Math.round((ry-7)*Math.sin(a));
        fill(c,px-3,py-1,6,2,'#f4cd7a');fill(c,px-1,py-3,2,6,'#f4cd7a');
      }
    }
    gardenCourt(c, x, y, w, h) {
      fill(c, x - 4, y - 4, w + 8, h + 8, '#658a77');
      fill(c, x - 2, y - 2, w + 4, h + 4, '#d2cbb0');
      fill(c, x, y, w, h, '#958871');
      // Large quiet paving blocks, baked once rather than detailed texture.
      for (let yy = y + 3, row = 0; yy < y + h - 3; yy += 29, row++) {
        for (let xx = x + 3; xx < x + w - 3; xx += 43) {
          const ww = Math.min(40, x + w - 3 - xx), hh = Math.min(26, y + h - 3 - yy);
          fill(c, xx, yy, ww, hh, (row + Math.round((xx - x) / 43)) % 2 ? '#e0d3b7' : '#d3c4a5');
          fill(c, xx, yy, ww, 2, '#f8e9c7');
          if(xx>x+3 && yy>y+3) {
            fill(c,xx-5,yy-3,8,4,'#425c58');fill(c,xx-3,yy-5,4,8,'#425c58');
            fill(c,xx-2,yy-2,2,2,'#edc373');
          }
        }
      }
    }
    formalParterre(c,bed){
      const x=Math.round(bed.x*T),y=Math.round(bed.y*T),w=Math.round(bed.w*T),h=Math.round(bed.h*T);
      this.flowerBedEdge(c,x,y,w,h);
      fill(c,x+7,y+7,w-14,h-14,'#756e61');
      fill(c,x+9,y+9,w-18,h-18,'#a99d86');
      // Clip the stippled leaf texture to a chamfered boxwood silhouette.
      const hedge=(cx,cy,rx,ry,chamfer)=>{
        const frost=this.presentation.atmosphere==='frost';
        const leaves=frost?['#55746a','#68877b','#83a095']:['#355744','#4b7052','#6f9061'];
        for(let dy=-ry;dy<ry;dy+=2){
          const half=rx-Math.max(0,Math.abs(dy+1)-ry+chamfer);
          fill(c,cx-half,cy+dy,2*half,2,'#294439');
          if(dy<-ry+2||dy>=ry-4)continue;
          fill(c,cx-half+2,cy+dy,2*half-4,2,leaves[0]);
          for(let dx=-half+4;dx<half-4;dx+=4){
            const n=noise(dx+cx,dy+cy);
            if(n>.34)fill(c,cx+dx,cy+dy,n>.75?4:2,2,leaves[n>.8&&dy<ry*.4?2:1]);
          }
        }
      };
      const cx=Math.round(x+w/2),cy=Math.round(y+h/2);
      for(const side of [-1,1]){
        hedge(cx+side*56,cy,31,12,8);
        fill(c,cx+side*56-18,cy-1,36,2,'#758c63');
      }
      hedge(cx,cy,15,15,15);
      for(const [dx,dy] of [[0,-4],[-4,0],[4,0],[0,4]]){
        fill(c,cx+dx-2,cy+dy-2,4,4,'#d8d0bc');
      }
      fill(c,cx-2,cy-2,4,4,'#c7ac7e');
    }
    flowerBedEdge(c,x,y,w,h){
      fill(c,x-4,y-3,w+8,h+7,'#5f785a');
      fill(c,x-2,y-2,w+4,h+4,'#817f6b');
      fill(c,x,y,w,h,'#cdc6ac');
      fill(c,x+6,y+6,w-12,h-12,'#9f7858');
      fill(c,x+8,y+8,w-16,h-16,'#bb916b');
      // A single light edge and widely spaced joints define low stone coping.
      fill(c,x,y,w,2,'#eee3c5');fill(c,x,y,2,h,'#e4dcc0');
      fill(c,x+2,y+h-2,w-4,2,'#9c977f');
      for(let xx=x+25;xx<x+w-5;xx+=34){
        fill(c,xx,y+2,2,4,'#98947f');fill(c,xx,y+h-6,2,4,'#98947f');
      }
      for(let yy=y+26;yy<y+h-5;yy+=34){
        fill(c,x+2,yy,4,2,'#98947f');fill(c,x+w-6,yy,4,2,'#98947f');
      }
    }
    plantedBorder(c,x,y,w,h,kind,frost) {
      const turf=['fern','pasture'].includes(kind);
      const garden={
        pink:[0,7], white:[1,8], lavender:[2,4], herb:[3,4], nursery:[3,2], fern:[4,8],
        reed:[5,4], orchard:[4,8], pasture:[4,3]
      };
      const [first,second]=garden[kind];
      const frames=[this.bFrame('gardenBotany',first),this.bFrame('gardenBotany',second)];
      const shade=frost?'#9cb2a0':turf?'#627f4c':'#766349', edge=frost?'#b9c7b2':turf?'#819358':'#a49170';
      // 풀밭(목초지)은 바닥을 따로 칠하지 않는다. 짙은 네모가 잔디 위에 떠 보이기 때문이다.
      if(kind==='pasture'){}
      else if(turf||kind==='reed'){
        for(let row=0;row<h;row+=4){
          const inset=Math.min(w*.23,Math.max(0,12-Math.min(row,h-row))*1.4)+noise(x,row+y)*9;
          fill(c,x+inset,y+row,w-inset*2,4,row<5||row>h-7?edge:shade);
        }
      }else{
        this.flowerBedEdge(c,x,y,w,h);
        fill(c,x+5,y+5,w-10,h-10,shade);
      }
      c.save();
      if(frost)c.globalAlpha=.68;
      const step=kind==='orchard'?36:32;
      for(let yy=y+Math.min(h-3,21);yy<y+h+7;yy+=step){
        for(let xx=x+Math.min(w-5,17);xx<x+w-3;xx+=step){
          const n=noise(xx,yy);
          if((kind==='pasture'||kind==='orchard') && n<.56)continue;
          const f=frames[n>.59?1:0];
          const px=xx+(n-.5)*Math.min(12,w*.23),py=yy+(n-.5)*10;
          if(f){
            const sw=kind==='pasture'?30+n*10:Math.min(w+16,46+n*16),sh=Math.min(h+16,sw*f.h/f.w);
            const by=kind==='pasture'?Math.min(py,y+h):py;   // 목초지 풀은 울타리 안쪽에만 둔다
            c.drawImage(f.img,Math.round(px-sw/2),Math.round(by-sh),Math.round(sw),Math.round(sh));
          }else{
            fill(c,px-12,py-10,24,12,'#405b39');
            fill(c,px-10,py-14,19,12,'#6c884a');
            fill(c,px-7,py-14,5,4,kind==='pink'?'#d99b98':kind==='lavender'?'#967ca9':kind==='white'?'#e3d9af':'#a2a866');
          }
        }
      }
      c.restore();
    }
    flowerBorder(c, x, y, w, h, kind = 'rose') {
      const frost = this.presentation.atmosphere === 'frost';
      fill(c, x - 3, y - 3, w + 6, h + 6, '#63806a');
      fill(c, x - 1, y - 1, w + 2, h + 2, '#c8c2a2');
      fill(c, x + 2, y + 2, w - 4, h - 4, frost ? '#829888' : '#6b8b65');
      const colors = kind === 'rose' ? ['#b7415c','#f18389','#ffe4cc'] : kind === 'white' ? ['#d5ad71','#fff4d1','#fffcf4'] : ['#6c9270', '#97b590', '#b3c9a3'];
      for (let yy = y + 7, row = 0; yy < y + h - 3; yy += 15, row++) {
        for (let xx = x + 8 + (row % 2) * 6; xx < x + w - 5; xx += 19) {
          const n = noise(xx, yy), xx2 = 2 * Math.round(xx / 2), yy2 = 2 * Math.round(yy / 2);
          fill(c, xx2 - 9, yy2 - 1, 18, 8, '#365f3c');
          fill(c, xx2 - 6, yy2 - 3, 12, 8, '#6a974c');
          fill(c, xx2 - 8, yy2 - 4, 4, 4, '#9db356');
          fill(c, xx2 + 3, yy2 - 4, 4, 4, '#9db356');
          if (kind !== 'herb' && n > .28) {
            fill(c, xx2 + 2, yy2 - 5, 6, 6, colors[0]);
            fill(c, xx2 + 4, yy2 - 7, 4, 4, colors[2]);
          }
          fill(c, xx2 - 5, yy2, 11, 5, frost ? '#648c7d' : '#4d795d');
          fill(c, xx2 - 3, yy2 - 3, 7, 9, frost ? '#86b1a0' : '#83a878');
          fill(c, xx2 - 1, yy2 - 5, 4, 5, colors[0]);
          fill(c, xx2 - 3, yy2 - 4, 7, 3, colors[1]);
          if (n > .32) fill(c, xx2, yy2 - 4, 3, 2, colors[2]);
          if(kind!=='herb'&&n>.17){
            const mx=xx2+(n>.57?-3:3),my=yy2+Math.floor(5*n)-4;
            fill(c,mx-6,my-2,12,6,'#394733');fill(c,mx-4,my-5,8,10,colors[0]);
            fill(c,mx-6,my-3,12,5,colors[1]);fill(c,mx-2,my-7,5,9,colors[1]);
            fill(c,mx-4,my-4,4,3,colors[2]);fill(c,mx,my-2,3,3,'#e8ae50');
          }
        }
      }
    }
    // Everything in this section is built at two world pixels per texel.
    // Cluster the colour changes so grass reads as patches, even in the distance.
    turf(c, w, h, forest, frost) {
      const shades = frost ? ['#8ab4b2','#99bfbb','#a7cbc5','#b6d6d0','#c5e1da','#d4e9e1','#dfeee6','#eaf3e9','#f2f6e9']
        : forest ? ['#285348','#366251','#417258','#4e805a','#5d8c5d','#71995f','#84a565','#9bb46c','#b6c879']
        : ['#44745a','#52855f','#679960','#79a862','#8ab465','#9bbe6c','#acc876','#bad37e','#cadd8c'];
      const tex = c.createImageData(w, h);
      if (!tex) { fill(c, 0, 0, w * 2, h * 2, shades[4]); return; }
      const rgb = shades.map(s => parseInt(s.slice(1), 16)), data = tex.data;
      // Two scales of interpolated colour with short strokes along the grain.
      const field = new Float32Array(w * h);
      for (const [step, depth] of [[58, 4.3], [16, 2.15], [5, 1.65]]) {
        for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
          const a = (noise(x, y + step * 11) - .5) * depth;
          const b = (noise(x + step, y + step * 11) - .5) * depth;
          const d = ((noise(x, y + step * 12) - .5) * depth - a) / step;
          const e = ((noise(x + step, y + step * 12) - .5) * depth - b) / step;
          const lastX = x + step < w ? x + step : w, lastY = y + step < h ? y + step : h;
          for (let j = y; j < lastY; j++) {
            let v = a + d * (j - y);
            const slope = (b + e * (j - y) - v) / step;
            for (let k = j * w + x, end = j * w + lastX; k < end; k++, v += slope) field[k] += v;
          }
        }
      }
      let seed = 73519;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w;) {
        seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
        let run = 1 + (seed & 3);
        const level = field[i] + 4.55 + ((seed >> 4 & 15) - 7.5) * .09;
        const col = rgb[level < 0 ? 0 : level > 8 ? 8 : level | 0];
        while (x < w && run-- > 0) {
          const k = i++ * 4;
          data[k] = col >> 16; data[k + 1] = col >> 8 & 255; data[k + 2] = col & 255; data[k + 3] = 255; x++;
        }
      }
      // Sparse blades, clover, and a few wildflowers. These are never tall
      // enough to be confused with the collectible herbs.
      const clumps = canvas(16 * 16, 13), g = clumps.getContext('2d');
      const shade = frost ? '#83b3ac' : forest ? '#395e4b' : '#5f8d50';
      const leaf = frost ? '#b8d8c9' : forest ? '#739751' : '#9ec659';
      const tip = frost ? '#fffef0' : forest ? '#b3bd65' : '#d1e27a';
      for (let i = 0; i < 16; i++) {
        const dx = i * 16;
        fill(g, dx + 3, 9, 11, 2, '#25453635');
        for (let j = 0; j < 5; j++) {
          const x = dx + 4 + 2 * j, y = 9 - (j % 2), height = 1 + Math.floor(noise(i, j) * (i < 6 ? 2 : 5));
          const bend = Math.sign(j - 2);
          fill(g, x, y - height + 1, 2, height, shade);
          fill(g, x + bend, y - height, 2, Math.ceil(height / 2), leaf);
          fill(g, x + bend * 2, y - height - 1, 1 + (j % 2), 1, tip);
        }
        if (i >= 12) {
          const col = ['#fffad9','#ffdb62','#ffe1d8','#d3c4f5'][i - 12];
          fill(g, dx + 7, 4, 1, 5, shade);
          fill(g, dx + 5, 4, 5, 2, '#8c824b');
          fill(g, dx + 5, 3, 5, 2, col); fill(g, dx + 6, 2, 3, 4, col);
          fill(g, dx + 7, 3, 1, 2, '#eaa23f'); fill(g, dx + 6, 2, 1, 1, '#ffffed');
        }
      }
      // Stamp from one tiny atlas directly into the pending colour buffer,
      // avoiding thousands of draw calls on first entering the area.
      const blades = g.getImageData(0, 0, clumps.width, clumps.height).data;
      for (let i = 0; i < w * h / 580; i++) {
        const x = noise(i, 43) * w, y = noise(i, 76) * h, size = noise(i, 820);
        for (let j = 0; j < 1 + size * 2.8; j++) {
          const id = size > .9 && j < 2 && !frost ? 12 + (i % 4) : (i * 17 + j) % 12;
          const xx = Math.floor(x + noise(i, j) * 29), yy = Math.floor(y + noise(j + 17, i) * 17);
          for (let row = 0; row < 13 && yy + row < h; row++) {
            let k = ((yy + row) * w + xx) * 4, source = (row * 256 + id * 16) * 4;
            for (let col = 0; col < 16 && xx + col < w; col++, k += 4, source += 4) {
              const opacity = blades[source + 3];
              if (!opacity) continue;
              for (let channel = 0; channel < 3; channel++) {
                data[k + channel] += (blades[source + channel] - data[k + channel]) * (opacity / 255);
              }
            }
          }
        }
      }
      c.putImageData(tex, 0, 0);
    }
    // A single mask gives all the paths a continuous paving pattern. The
    // corners and crossings share grout and trim, without end caps across them.
    paths(c, routes, w, h, forest, frost, warm = false) {
      const mask = canvas(w, h), m = mask.getContext('2d', { willReadFrequently: true });
      m.lineJoin = 'round'; m.lineCap = 'round';
      const stroke = (delta, col) => {
        m.strokeStyle = col;
        for (const [pts, width] of routes) {
          m.lineWidth = width * 24 + delta; m.beginPath();
          pts.forEach(([x, y], i) => i ? m.lineTo(x * 24, y * 24) : m.moveTo(x * 24, y * 24)); m.stroke();
        }
      };
      stroke(8, '#32573d48'); stroke(4, frost ? '#e6efe5' : forest ? '#778454' : warm ? '#837051' : '#897e60');
      stroke(2, forest ? '#948458' : warm ? '#c3a27c' : '#d9c79e'); stroke(-1, forest ? '#a58b63' : warm ? '#795d46' : '#796f60');
      c.drawImage(mask, 0, 0, w * 2, h * 2);
      m.clearRect(0, 0, w, h); stroke(-3, '#fff');
      const tiles = canvas(192, 176), d = tiles.getContext('2d');
      fill(d, 0, 0, 192, 176, forest ? '#ab8e62' : warm ? '#765e4b' : '#716d5e');
      const stones = frost ? ['#9ca5aa','#8c9aa2','#87949b','#80949c','#98a5a6'] : warm ? ['#af9277','#b1987e','#bda082','#a68c73','#a78e78'] : ['#a99b82','#a79c88','#b2a890','#a89f90','#98958a'];
      // Staggered, chipped flagstones in the garden, packed earth in the woods.
      if (!forest) for (let y = 0; y < 176; y += 11) {
        const shift = (y % 2) * 12;
        for (let x = -shift; x < 192; x += 24) {
          const n = noise((x + 192) % 192, y);
          const col = stones[Math.floor(n * stones.length)];
          fill(d, x + 2, y, 20, 10, col); fill(d, x + 1, y + 1, 22, 8, col);
          fill(d, x, y + 2, 1, 6, '#bcb298');
          fill(d, x + 2, y, 19, 1, frost ? '#bcd1d4' : '#d2c6a9');
          fill(d, x + 3, y, 3 + n * 7, 1, '#ffebc49c');
          fill(d, x + 2, y + 9, 20, 1, '#463e373f'); fill(d, x + 21, y + 2, 2, 7, '#554b391b');
          for (let j = 0; j < 5; j++) {
            const p = noise(x + j, y + 9);
            fill(d, x + 2 + Math.floor(p * 12), y + 2 + (j * 3) % 7, 1 + (p * 11) % 6, 1 + j % 2, p < .5 ? '#fff5d11f' : '#463e3714');
          }
          if (n > .84) { fill(d, x + 17, y, 2, 2, '#766f5d'); fill(d, x + 16, y + 2, 1, 1, '#82775c'); }
          if (n < .12 && !frost) { fill(d, x + 4, y + 9, 7, 2, '#7e844b'); fill(d, x + 8, y + 8, 2, 2, '#a3ab5c'); }
        }
      }
      if (forest) for (let i = 0; i < 960; i++) {
        const x = noise(i, 90) * 192, y = noise(i, 54) * 176;
        fill(d, x, y, 2 + i % 6, 1 + i % 3, i % 2 ? '#e5c78d55' : '#7f694436');
        if (i % 13 === 0) { fill(d, x, y, 3, 2, '#826d51'); fill(d, x, y, 2, 1, '#e4c093'); }
      }
      m.globalCompositeOperation = 'source-in';
      m.fillStyle = m.createPattern(tiles, 'repeat'); m.fillRect(0, 0, w, h);
      c.drawImage(mask, 0, 0, w * 2, h * 2);
      // Find only exposed edges of the union. Vegetation never crosses a junction.
      const data = m.getImageData(0, 0, w, h).data;
      for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
        const i = (y * w + x) * 4 + 3;
        if (!data[i] || (data[i - 4] && data[i + 4] && data[i - w * 4] && data[i + w * 4])) continue;
        const n = noise(x >> 2, y >> 2), p = noise(x, y);
        if (n > (forest ? .38 : .66)) {
          const dx = !data[i - 4] ? -1 : !data[i + 4] ? 1 : 0, dy = !data[i - w * 4] ? -1 : !data[i + w * 4] ? 1 : 0;
          const px = x * 2 + dx * 4, py = y * 2 + dy * 4;
          fill(c, px + 2, py, 4 + 2 * (p > .4), 4, '#475f41');
          fill(c, px, py - 2, 4, 4, frost ? '#c9dad1' : forest ? '#758c52' : '#8ea855');
          if (p > .5) fill(c, px, py - 4, 2, 4, frost ? '#eef3ea' : '#b9cc68');
        }
      }
    }
    // Mortared courses sit only on existing collision footprints or below the
    // perimeter. Never span a doorway, opening in a fence or the northern lane.
    retaining(c, x, y, w, rows, frost) {
      const h = rows * 12;
      fill(c, x, y, w, h + 4, '#435440');
      for (let row = 0; row < rows; row++) {
        let left = x;
        while (left < x + w - 2) {
          const n = noise(left, y + row), yy = y + row * 12;
          const width = Math.min(x + w - left, 14 + Math.floor(n * 10) * 2);
          fill(c, left + 2, yy, width - 2, 10, n < .4 ? '#777865' : n > .8 ? '#8b8a70' : '#717764');
          fill(c, left + 2, yy, width - 4, 2, '#aaa585');
          fill(c, left + 2, yy + 2, 2, 4, '#b5ab85');
          fill(c, left + 2, yy + 8, width - 4, 2, '#565f4e');
          fill(c, left + 4, yy + 4, 4 + n * 6, 2, '#bbae834c');
          left += width;
        }
      }
      fill(c, x, y - 6, w, 8, '#636545');
      fill(c, x, y - 8, w, 6, frost ? '#c5dcd5' : '#aaa266');
      for (let i = 0; i < w - 4; i += 4) {
        const n = noise(i >> 4, y), p = noise(i, y + 34);
        if (p * .5 + n < .55) continue;
        const drop = 2 + Math.floor(n * p * (h / 2 + 3)) * 2;
        fill(c, x + i, y - 6, 4, drop + 4, '#3e5936');
        fill(c, x + i, y - 8, 4, drop + 2, '#688443');
        fill(c, x + i, y - 10, 4, 4 + 2 * (p > .5), frost ? '#eef6f0' : '#aabb54');
        if (p < .6) fill(c, x + i, y - 12, 2, 4, frost ? '#fff' : '#d4d97d');
        if (drop > 10) fill(c, x + i, y + drop - 8, 2, 4, '#9ba750');
      }
    }
    // Match the union of the shore collisions. Keep the art at its own
    // resolution instead of baking fine ripples into the half-size grass.
    pondArt(ponds, frost) {
      const x0 = Math.min(...ponds.map(p=>p.x))*T, y0 = Math.min(...ponds.map(p=>p.y))*T;
      const width = Math.max(...ponds.map(p=>p.x+p.w))*T-x0;
      const height = Math.max(...ponds.map(p=>p.y+p.h))*T-y0;
      const x = x0-.022*width, y = y0-.085*height, w = width*1.044, h = height*1.11;
      let image = this.bArt.pond;
      if (!image || frost) {
        const tile = canvas(image?.width || Math.round(w), image?.height || Math.round(h));
        const g = tile.getContext('2d');
        if (image) g.drawImage(image,0,0);
        else {
          g.fillStyle = '#43847b'; g.strokeStyle = '#919578'; g.lineWidth = 9;
          g.beginPath(); g.roundRect(6,6,tile.width-12,tile.height-12,tile.height*.24);
          g.fill(); g.stroke();
        }
        if (frost) {
          g.globalCompositeOperation='source-atop';
          fill(g,0,0,tile.width,tile.height,'rgba(184,221,237,.48)');
        }
        image = tile;
      }
      return {x,y,w,h,image,frost};
    }
    drawPond(c, pond, time, garden) {
      const {x,y,w,h,image,frost}=pond;
      if (!this.visible(x+w/2,y+h/2,w)) return;
      c.save(); c.imageSmoothingEnabled=true;
      // Project the shoreline in contiguous strips just like the ground.
      const step=this.presentation.perspective ? 10 : h;
      for(let i=0; i<h; i+=step){
        const j=Math.min(i+step,h), mid=project(this.bView,x,y+(i+j)/2);
        const top=Math.round(project(this.bView,x,y+i).y), bottom=Math.round(project(this.bView,x,y+j).y);
        if(bottom>top)c.drawImage(image,0,i/h*image.height,image.width,(j-i)/h*image.height,
          mid.x,top,w*mid.scale,bottom-top);
      }
      c.restore();
      if(frost || this.presentation.quality==='low')return;
      if(garden)this.pondFish(c,pond,time);
      for(let i=0;i<4;i++){
        const phase=(time*.00032+i*.37)%1;
        const p=project(this.bView,x+w*(.24+noise(i,73)*.52),y+h*(.32+noise(i,82)*.43));
        const r=(4+phase*14)*p.scale;
        c.save();c.globalAlpha=.23*Math.sin(Math.PI*phase);
        c.strokeStyle='#e0ffea';c.lineWidth=p.scale;
        c.beginPath();c.ellipse(p.x,p.y,r,r*.28,0,.32,2.87);c.stroke();c.restore();
      }
    }
    pondFish(c,{x,y,w,h},time) {
      for(let i=0;i<2;i++){
        const t=time*(i ? .00031 : .00039)+i*3.2, dx=Math.cos(t),dy=Math.sin(t);
        const p=project(this.bView,x+w*(.48+.18*dy),y+h*(.54-.09*dx+i*.065));
        const tail=2*Math.sin(t*13),gold=i?'#ffd889':'#ffe8cb',patch=i?'#f69b4a':'#ef754c';
        c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale*this.bView.pitch);
        c.rotate(Math.atan2(dy*.09*h,dx*.18*w));
        c.globalAlpha=.60+.1*Math.sin(2*t);
        c.fillStyle=gold;c.beginPath();c.moveTo(-6,0);
        c.quadraticCurveTo(-11,tail,-15,tail-3);c.lineTo(-14,tail+3);c.fill();
        oval(c,0,0,9,3.5,gold);oval(c,-3,0,3,3,patch);oval(c,6,0,2.5,2.3,patch);
        oval(c,6,-1.4,.8,.8,'#694c3c');c.restore();
      }
    }
    groundBed(c, x, y, w, h) {
      // A low, irregular earthen berm, feathered into the lawn on both sides.
      fill(c, x - 4, y, w + 8, h + 4, '#677b41');
      fill(c, x, y - 2, w, h + 4, '#916c45');
      fill(c, x + 2, y + 2, w - 4, h - 4, '#bf8852');
      fill(c, x + 4, y + 2, w - 8, 2, '#e0b578');
      for (let side = 0; side < 4; side++) for (let i = 0; i < (side < 2 ? w : h); i += 4) {
        const xx = x + (side < 2 ? i : side === 2 ? 0 : w - 2), yy = y + (side < 2 ? side * h : i);
        const n = noise(xx, yy);
        if (n > .46) {
          fill(c, xx - 2, yy - 2, 6, 6, '#7b8444');
          fill(c, xx - 2, yy - 4, 4, 4, '#a9bd58');
          if (n > .88) fill(c, xx, yy - 6, 2, 4, '#e0df84');
        } else fill(c, xx, yy - 2, 4, 4, '#c89558');
      }
    }
    fallow(c, plot, rain) {
      const x = plot.x * T, y = plot.y * T;
      const salt = x * 37 + y;
      const light = rain ? '#b98a5f' : '#e6b57d', dark = rain ? '#805b45' : '#ac7146';
      const center = rain ? '#a57b56' : ['#cd945e','#ce9862','#d29961','#cd965e'][(noise(x, y) * 4) | 0];
      fill(c, x + 2, y + 2, 44, 44, center);
      fill(c, x + 4, y, 40, 48, center); fill(c, x, y + 4, 48, 40, center);
      fill(c, x + 6, y, 34, 2, light); fill(c, x, y + 4, 2, 24, light);
      fill(c, x + 34, y + 46, 8, 2, dark); fill(c, x + 46, y + 36, 2, 8, dark);
      // Broken bands and small stones make a connected, unworked bed.
      for(let k=0;k<7;k++){
        const dx=x+2+2*Math.floor(noise(k+11,salt)*12),dy=y+4+k*6;
        const w=6+2*Math.floor(noise(salt,k+8)*6);
        fill(c,dx,dy,w,4,'#99472416');
        fill(c,dx+4,dy+4,w-2,2,'#ffe6ab34');
      }
      for (let i = 0; i < 16; i++) {
        const xx = x + 4 + 2 * Math.floor(noise(i, salt) * 17), yy = y + 4 + 2 * Math.floor(noise(salt, i) * 18);
        const n = noise(xx, yy);
        fill(c, xx, yy, 2 + 2 * (i % 3), 2, n > .5 ? '#f5c47d65' : '#89512e35');
        if (n > .78) {
          fill(c, xx, yy + 2, 6, 2, dark);
          fill(c, xx, yy, 4, 2, light);
        }
        if (i === 2 && n > .48 && !rain) {
          fill(c, xx, yy + 2, 6, 2, '#95623a'); fill(c, xx, yy - 2, 2, 4, '#758645');
          fill(c, xx + 2, yy, 2, 2, '#586c35'); fill(c, xx + 4, yy - 2, 2, 2, '#a4b85a');
        }
      }
    }
    // Low-frequency foliage shade is baked once with the terrain. Large
    // strokes fall away from the work area to keep crop states readable.
    canopyShade(c, w, h, forest) {
      const sw = w >> 1, sh = h >> 1, layer = canvas(sw, sh), d = layer.getContext('2d');
      const ink = d.createImageData(sw, sh);
      if (!ink) return;
      const pixels = ink.data;
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
        const i = (y * sw + x) * 4, u = x * .081 - y * .038;
        const edge = Math.max(0, 1 - Math.min(x, y, sw - x, sh - y) / 68);
        const band = Math.sin(u) + Math.sin(u * .4 + y * .063) + .58 * Math.cos(y * .118 + u * .68);
        const leaves = noise(x >> 2, y >> 2) + .7 * noise(x, y) - .85;
        const shade = band * .72 + leaves * 1.1 + edge * 2.7 + (forest ? .7 : .08);
        const lit = shade < 0;
        pixels[i] = lit ? 255 : 14; pixels[i + 1] = lit ? 228 : 47; pixels[i + 2] = lit ? 131 : 47;
        pixels[i + 3] = lit ? -shade * 16 : shade * (20 + edge * 12);
      }
      d.putImageData(ink, 0, 0); c.drawImage(layer, 0, 0, w * 2, h * 2);
    }
    // Tree crowns beyond the playable boundary. Draw one seamless repeated
    // pattern only when the unprojected screen extends past the map.
    woodland(c, map) {
      const v=this.bView, frost=this.presentation.atmosphere==='frost';
      const views=[0,1,2,3].map(i=>this.bFrame('crowns',i));
      if(!this.bHorizon||this.bHorizon.frost!==frost||this.bHorizon.tree!==views[0]){
        // Tile the same crowns past the visible bounds in every direction.
        // The overlap also hides the texture seam at extra wide resolutions.
        const woods=canvas(480,256),d=woods.getContext('2d');
        d.imageSmoothingEnabled=false;
        fill(d,0,0,480,256,frost?'#7ba5a3':'#113c36');
        for(let j=-3;j<10;j++)for(let i=-2;i<=12;i++){
          const n=noise((i+10)%10,(j+8)%8),art=views[Math.floor(n*4)]||views[0];
          if(art)d.drawImage(art.img,i*48+(j&1)*24-42,j*32-43+Math.floor(n*9),84,84);
        }
        fill(d,0,0,480,256,frost?'#d7eee878':'#102f3447');
        this.bHorizon={frost,tree:views[0],pattern:c.createPattern(woods,'repeat')};
      }
      // 3D(원근) 화면에서는 바깥 숲 배경을 화면에 고정한다: 땅과 다른 속도로 미끄러지면 멀미가 난다.
      const z=2*(this.presentation.perspective?(this.width<600?.86:1.04):v.zoom),p=this.presentation.perspective?{x:0,y:0}:project(v,0,0);
      const x=Math.round(p.x)%(480*z),y=Math.round(p.y)%(256*z);
      c.save();c.translate(x,y);c.scale(z,z);
      c.fillStyle=this.bHorizon.pattern||'#2b5442';
      c.fillRect(-x/z,-y/z,this.width/z,this.height/z);c.restore();
    }
    // The road past the north rail is scenery, aligned with the paved drive.
    // Continue the same stone pattern and layer the canopy over its shoulders.
    forecourtEdges(c,map) {
      const north=project(this.bView,map.coachStop.x*T,0);
      const stone=this.ground(map),oak=this.bFrame('crowns',0)?.img;
      if(north.y>0&&oak){
        if(this.avenue?.stone!==stone){
          const strip=canvas(280,360),g=strip.getContext('2d');
          g.imageSmoothingEnabled=false;
          for(let i=0;i<5;i++){
            g.drawImage(stone,12*24,5*24,96,72,92,i*72,96,72);
          }
          for(let j=-2;j<10;j++)for(const side of [-1,1]){
            const n=noise(j+3,side+4,7),y=j*40;
            g.drawImage(oak,side<0?1:166,y-13,111,142);
            g.drawImage(oak,side<0?47:159,y+Math.round(n*14),73,97);
          }
          g.globalCompositeOperation='source-atop';
          const shadow=g.createLinearGradient(0,0,0,360);
          shadow.addColorStop(0,'#122f35b0');shadow.addColorStop(1,'#122f350c');
          fill(g,0,0,280,360,shadow);
          this.avenue={strip,stone};
        }
        const w=Math.round(560*north.scale),h=Math.round(720*north.scale);
        for(let y=Math.ceil(north.y)+1;y>0;y-=h)c.drawImage(this.avenue.strip,Math.round(north.x-w/2),y-h,w,h);
      }
    }
    forecourtRoof(c) {
      const p=project(this.bView,14*T,16.95*T),roof=this.bFrame('manor');
      if(roof&&p.y<this.height+100){
        const w=Math.round(this.model.HOUSE_WIDTH*T*p.scale),h=Math.round(w*roof.h/roof.w);
        // The arched landing continues under the recessed centre of the roof.
        this.billboard(c,14*T,16.95*T,()=>{
          this.gardenCourt(c,14*T-102,16.95*T,204,120);
        });
        this.drawInked(c,roof.img,p.x-w/2,p.y-76*p.scale,w,h,'prop');
        // Foreground planting follows the facade, outside the walkable yard.
        // Keep the central arch, landing and both door lamps in view.
        const crowns=[0,1,2,3].map(i=>this.bFrame('crowns',i));
        const hydrangea=this.bFrame('garden',2);
        if(!crowns.every(Boolean)||!hydrangea)return;
        const base=p.y-76*p.scale+h;
        const leaf=(frame,side,offset,rise,size)=>{
          const d=Math.round(size*w),height=Math.round(d*frame.h/frame.w);
          const x=Math.round(p.x+side*w*offset-d/2),y=Math.round(base-h*rise);
          if(x<this.width&&x+d>0&&y<this.height&&y+height>0)c.drawImage(frame.img,x,y,d,height);
        };
        for(const side of [-1,1]){
          // Taller clumps turn the corners. Low flowering shrubs frame the steps.
          for(let i=0;i<6;i++){
            const offset=.52-i*.019, rise=[.64,.55,.44,.40,.34,.28][i];
            leaf(crowns[(i+1)%4],side,offset,rise,.116+i*.004);
          }
          for(let i=0;i<8;i++){
            const offset=.397-i*.043,n=noise(i,4);
            leaf(crowns[i%4],side,offset,.105+.06*n+.13*offset,.117);
          }
          for(let i=0;i<4;i++){
            leaf(hydrangea,side,.332-i*.076,.12+noise(i,11)*.035,.084);
          }
        }
      }
    }
    // Blend the actual ground edge into the continuous forest. Crowns
    // have no trunks. The inner row is drawn below actors and doorway signs.
    borderCanopy(c,map){
      const v=this.bView,W=map.w*T,H=map.h*T;
      const court=map.id==='forecourt';
      const crowns=[0,1,2,3].map(i=>this.bFrame('crowns',i));
      if(!crowns[0])return;
      const stamp=(x,y,i,j,size)=>{
        const p=project(v,x,y),n=noise(i+55,j+6),d=Math.round((size+n*16)*p.scale);
        if(d<=0||p.x+d/2<0||p.x-d/2>this.width||p.y+d/2<0||p.y-d/2>this.height)return;
        const art=crowns[Math.floor(n*4)]||crowns[0];
        c.drawImage(art.img,Math.round(p.x-d/2),Math.round(p.y-d/2),d,d);
      };
      for(let row=2;row>=0;row--){
        const offset=row*55;
        for(let i=-2;i<=Math.ceil(W/63)+2;i++){
          const x=63*i+row*27;
          if(!court||Math.abs(x-W/2)>136)stamp(x,-32-offset+noise(i,28)*21,i,row,155);
        }
        for(const side of [0,1]){
          for(let i=-3;i<=Math.ceil(H/56)+4;i++){
            const y=56*i+(row%2)*28;
            const road=(court&&Math.abs(y/T-map.coachStop.roadY)<1.55) ||
              map.portals.some(p=>(side?p.x>map.w-3:p.x<3) && y/T>p.y-.65 && y/T<p.y+p.h+.65);
            const inset=(road?-40:-35)+noise(i,side*51)*17-offset;
            stamp(side?W-inset:inset,y,i,side*9+row+4,road?128:155);
          }
        }
      }
    }
    forestApron(c,map){
      const y0=map.h*T+(map.id==='forecourt'?371:map.id==='woods'?-18:map.id==='camp'?0:56);
      const crowns=[0,1,2,3].map(i=>this.bFrame('crowns',i));
      if(!crowns[0])return;
      for(let j=0;j<4;j++){
        const y=y0+j*59;
        for(let i=-3;i<map.w+3;i++){
          const n=noise(i,j+825),p=project(this.bView,i*59+(j%2)*29,y+Math.floor(n*15));
          const d=Math.round((149+n*24)*p.scale);
          if(d<=0||p.x+d/2<0||p.x-d/2>this.width||p.y+d/2<0||p.y-d/2>this.height)continue;
          const art=crowns[Math.floor(n*4)]||crowns[0];
          c.drawImage(art.img,Math.round(p.x-d/2),Math.round(p.y-d/2),d,d);
        }
      }
    }
    // The only screen-space lighting pass. A small cached colour ramp avoids
    // blur and leaves the UI, prompts and markers at their designed contrast.
    // 컬러 밸런스(빛·그림자 효과가 켜져 있을 때): 밝은 영역 블루+, 중간 영역 옐로+, 어두운 영역 블루+.
    // 화면 전체에 색을 세 번 얹는 가벼운 합성이라 느려지지 않는다.
    colorBalance(c) {
      if (!this.presentation.lighting || this.presentation.quality === 'low') return;
      const W = this.width, H = this.height;
      c.save(); c.setTransform(1,0,0,1,0,0);
      c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgb(0,4,16)'; c.fillRect(0,0,W,H);        // 어두운 영역: 블루를 조금 띄운다
      c.globalCompositeOperation = 'overlay'; c.fillStyle = 'rgb(134,132,118)'; c.fillRect(0,0,W,H);  // 중간 영역: 옐로
      c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(244,247,255)'; c.fillRect(0,0,W,H); // 밝은 영역: 빨강·초록을 살짝 눌러 블루 쪽으로
      c.restore();
    }
    sunlight(c, state) {
      if (!this.presentation.lighting || this.presentation.quality === 'low') return;
      const weather = state.weather === 'rain' || this.presentation.atmosphere === 'frost';
      const phase = weather ? 'cool' : state.minutes < 360 || state.minutes >= 1080 ? 'night'
        : state.minutes < 555 ? 'morning' : state.minutes < 960 ? 'noon' : 'evening';
      if (!this.bSun || this.bSun.phase !== phase) {
        const ramp = canvas(192, 128), d = ramp.getContext('2d');
        const warm = phase === 'morning' || phase === 'evening';
        const gradient = d.createRadialGradient(phase === 'evening' ? 119 : 80, 50, 8, 96, 62, 114);
        if (!gradient) return;
        gradient.addColorStop(0, phase === 'morning' ? '#ffdc7c25' : phase === 'evening' ? '#ffad6236' : phase === 'noon' ? '#fff9ce0f' : '#29454700');
        gradient.addColorStop(.45, warm ? '#ffca6610' : '#36432b00');
        gradient.addColorStop(.68,'#14282119');gradient.addColorStop(.86,'#17252049');gradient.addColorStop(1,'#0b152695');
        d.fillStyle = gradient; d.fillRect(0, 0, 192, 128);
        if(warm){
          // A diagonal band of soft light, baked only when the light changes.
          const slant=d.createLinearGradient(9,19,139,91);
          if(slant){
            slant.addColorStop(0,'#ffefb300');slant.addColorStop(.34,'#ffe1a12f');
            slant.addColorStop(.40,'#fff2af18');slant.addColorStop(.44,'#fff8cd27');
            slant.addColorStop(.62,'#f7d69108');slant.addColorStop(1,'#32312f00');
            d.fillStyle=slant;d.fillRect(0,0,192,128);
          }
        }
        this.bSun = { phase, ramp };
      }
      // 피사체가 있는 불투명 월드에 합성한다. 투명한 전경에 그리면 어두운 선까지 희게 뜬다.
      c.save(); c.setTransform(1,0,0,1,0,0); c.imageSmoothingEnabled = true;
      c.globalCompositeOperation = 'overlay';
      c.drawImage(this.bSun.ramp, 0, 0, this.width, this.height); c.restore();
    }
    groundUnderlay(c, map) {
      const forest = map.ground === 'forest';
      const frost = this.presentation.atmosphere === 'frost';
      const key = frost ? 'frost' : forest ? 'forest' : 'grass';
      if (this.groundMatteKey !== key) {
        const tile = canvas(96, 96), g = tile.getContext('2d');
        const color = frost ? '#bdcdc3' : forest ? '#568259' : '#7fa262';
        fill(g, 0, 0, 96, 96, color);
        for (let i = 0; i < 140; i++)
          fill(g, Math.floor(noise(i, 30) * 96), Math.floor(noise(i, 19) * 96), 2 + i % 4, 2,
            i % 2 ? '#eaf7c025' : '#2f553125');
        this.groundMatte = c.createPattern(tile, 'repeat') || color;
        this.groundMatteKey = key;
      }
      const {x,y}=project(this.bView,0,0);
      if (!this.presentation.perspective) {
        fill(c,x,y,map.w*T*this.bView.zoom,map.h*T*this.bView.zoom,this.groundMatte);
      } else {
        const endY = clamp(unproject(this.bView,this.width/2,this.height+2).y, 0, map.h*T);
        const w = map.w*T;
        polygon(c, [project(this.bView,0,0),project(this.bView,w,0),
          project(this.bView,w,endY),project(this.bView,0,endY)],this.groundMatte);
      }
    }
    clearingLight(c, map, state) {
      if (!this.presentation.lighting || this.presentation.quality === 'low' || state.weather === 'rain') return;
      const rise = clamp((state.minutes - 360) / 90, 0, 1);
      const set = clamp((1080 - state.minutes) / 100, 0, 1);
      const strength = rise * set * (this.presentation.atmosphere === 'frost' ? .64 : 1);
      if (!strength) return;
      const pools = daylightClearings[map.id];
      if (!pools) return;
      if (!this.clearingGlow) {
        // Two cached textures keep the extra pass small on a phone.
        const glow = canvas(128, 128), g = glow.getContext('2d');
        const halo = g.createRadialGradient(64,64,0,64,64,64);
        halo.addColorStop(0,'#fff0b849');
        halo.addColorStop(.43,'#ffe39a36');
        halo.addColorStop(.76,'#ffdc8a17');
        halo.addColorStop(1,'#ffdc8a00');
        fill(g,0,0,128,128,halo);

        const beam = canvas(128, 64), b = beam.getContext('2d');
        const cross = b.createLinearGradient(0,0,0,64);
        cross.addColorStop(0,'#ffe8a700');
        cross.addColorStop(.18,'#ffe8a72f');
        cross.addColorStop(.34,'#fff3c846');
        cross.addColorStop(.51,'#ffe8aa1c');
        cross.addColorStop(.71,'#ffeeb745');
        cross.addColorStop(.86,'#ffe9a621');
        cross.addColorStop(1,'#ffe9a600');
        fill(b,0,0,128,64,cross);
        const taper = b.createLinearGradient(0,0,128,0);
        taper.addColorStop(0,'#fff0');
        taper.addColorStop(.22,'#ffff');
        taper.addColorStop(.58,'#fffd');
        taper.addColorStop(1,'#fff0');
        b.globalCompositeOperation = 'destination-in';
        fill(b,0,0,128,64,taper);
        this.clearingGlow = { glow, beam };
      }
      const { dx,dy } = this.sunBearing(state);
      const angle = Math.atan2(dy,dx);
      c.save();
      // 햇빛 웅덩이·빛줄기: screen 합성(overlay·soft-light·lighter와 비교한 뒤 screen으로 정함).
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = strength;
      c.imageSmoothingEnabled = true;
      for (const [x,y,width,height] of pools) {
        const p = project(this.bView,x*T,y*T);
        const pad = Math.max(width,height) * p.scale;
        if (pad<=0 || p.x+pad<0 || p.y+pad<0 || p.x-pad>this.width || p.y-pad>this.height) continue;
        c.save();
        c.translate(p.x,p.y);
        c.scale(p.scale,p.scale*this.bView.pitch);
        c.rotate(angle);
        c.drawImage(this.clearingGlow.glow,-width,-height*.84,width*2,height*1.68);
        c.drawImage(this.clearingGlow.beam,-width*.96,-height*.58,width*1.92,height*1.16);
        c.restore();
      }
      c.restore();
    }
    sunBearing(state) {
      const sun = clamp((state.minutes - 390) / 690, 0, 1);
      const dusk = this.model.duskLight(state) * (window.FinnyDesktop ? 1 : .58);
      const dx = .89 - sun*1.62 - 1.52*dusk;
      return { dx, dy:.28 + Math.abs(dx)*.2 + .40*dusk, dusk };
    }
    updatePlotGround(map, state) {
      if (map.id !== 'garden' && !map.farm) return this.ground(map);
      // 남쪽 개간지(farm-land.js)는 자기 밭 목록을 쓰고, 경작 전 칸은 잔디로 둔다.
      const fieldPlots = map.farm ? (state.landPlots || []) : state.plots;
      const stamp = map.id + ':' + map.w + 'x' + map.h + ':' + this.presentation.atmosphere + ':' + (state.weather === 'rain') + ':' + (state.flags?.gardenExpanded ? 1 : 0) + ':' + (state.quests?.gardenExtension ? 1 : 0);
      // Compare the actual visual fields, including in-place edits by modules.
      // No per-frame string/array allocation; rebuild only on a dirty tile.
      const snapshot=this.bPlotSnapshot;
      const bits=p=>(p.tilled?1:0)|(p.watered?2:0)|(p.crop&&!(p.growth>0)?4:0);
      if(stamp===this.bPlotStamp&&this.bPlotGround&&snapshot?.length===fieldPlots.length*3){
        let dirty=false;
        for(let i=0;i<fieldPlots.length;i++){
          const p=fieldPlots[i],j=i*3;
          if(snapshot[j]!==p.x||snapshot[j+1]!==p.y||snapshot[j+2]!==bits(p)){dirty=true;break;}
        }
        if(!dirty)return this.bPlotGround;
      }
      this.bPlotSnapshot=new Float64Array(fieldPlots.length*3);
      for(let i=0;i<fieldPlots.length;i++){const p=fieldPlots[i],j=i*3;this.bPlotSnapshot[j]=p.x;this.bPlotSnapshot[j+1]=p.y;this.bPlotSnapshot[j+2]=bits(p);}
      const base = this.ground(map), out = this.bPlotGround || canvas(base.width, base.height);
      if(out.width!==base.width||out.height!==base.height){out.width=base.width;out.height=base.height;}
      const c = out.getContext('2d', { willReadFrequently: true });
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, out.width, out.height);
      c.scale(.5, .5);
      const bed=map.greenhouseBed;
      if(bed&&state.flags?.gardenExpanded)this.groundBed(c,(bed.x-.15)*T,(bed.y-.15)*T,(bed.w+.3)*T,(bed.h+.3)*T);
      if (!map.farm && state.quests?.gardenExtension) {
        const [x,y,w,h]=this.model.GARDEN_BEDS.extension;
        this.groundBed(c,(x-.22)*T,(y-.18)*T,(w+.44)*T,(h+.36)*T);
      }
      this.plotLookup = new Map(fieldPlots.map(p => [p.x + ',' + p.y, p])); this.bakingGround = true;
      for (let i = 0; i < fieldPlots.length; i++) {
        const plot = fieldPlots[i];
        if (plot.tilled) super.plot(c, plot, i, state);
        else if (!map.farm) this.fallow(c, plot, state.weather === 'rain');
      }
      this.bakingGround = false; this.bPlotStamp = stamp; this.bPlotGround = out; return out;
    }
    // Draw an unskewed square tile grid at a stable scale, indoors and out.
    // Snap the displayed translation only. Camera easing still uses subpixels.
    topDownZoom() {
      return this.height<480||this.width<820 ? .75 : this.width<1100 ? .875 : 1;
    }
    alignGrid(view) {
      if(view.focal!==Infinity)return;
      view.ox=Math.round(view.ox-view.x*view.zoom)+view.x*view.zoom;
      view.oy=Math.round(view.oy-view.y*view.zoom)+view.y*view.zoom;
    }
    viewFor(map, state, visual) {
      const perspective=this.presentation.perspective;
      const zoom=(perspective?(this.width<600?.86:1.04):this.topDownZoom())*(this.presentation.zoom||1);
      const width = map.w * T, height = map.h * T;
      const cx = clamp(state.player.x, Math.min(width / 2, this.width / zoom * .44), Math.max(width / 2, width - this.width / zoom * .44));
      const pitch = perspective ? .69 : 1, oy = this.height * .52;
      // Follow the player far enough north that the new path behind the roof
      // stays in frame, including on short screens and in the flat view.
      const headroom = Math.min(200, this.height * .42);
      const northLimit = state.player.y + (oy - headroom) / (zoom * pitch);
      const lead=perspective?100:Math.min(78,this.height*.075/zoom);
      const cy = Math.min(clamp(state.player.y + lead, 450, height - 170), northLimit);
      const desired = { x: cx, y: cy, ox: this.width * .5, oy, zoom, pitch, focal: perspective ? 2700 : Infinity };
      const snap = !this.bView || this.lastMap !== map.id || this.lastSession !== visual.session;
      if (snap) this.bView = desired;
      else { const ease = 1 - Math.exp(-18 * clamp(visual.dt || 1 / 60, 1 / 240, .1)); desired.x = this.bView.x + (cx - this.bView.x) * ease; desired.y = this.bView.y + (cy - this.bView.y) * ease; this.bView = desired; }
      this.alignGrid(this.bView);
      this.camera.x = this.bView.x - this.width / (2 * zoom); this.camera.y = this.bView.y - this.height / (2 * zoom);
      this.lastMap = map.id; this.lastSession = visual.session;
    }
    floorImage(c, image, map) {
      const view = this.bView, step = this.presentation.quality === 'low' ? 20 : 10;
      const worldW = map.w * T, worldH = map.h * T;
      if (!this.presentation.perspective) {
        const origin = project(view, 0, 0);
        const x = Math.round(origin.x), y = Math.round(origin.y);
        const scale = view.zoom * 2;
        const left = clamp(Math.floor(-x / scale), 0, image.width);
        const top = clamp(Math.floor(-y / scale), 0, image.height);
        const right = clamp(Math.ceil((this.width - x) / scale), 0, image.width);
        const bottom = clamp(Math.ceil((this.height - y) / scale), 0, image.height);
        if (right > left && bottom > top) {
          const w = right-left, h = bottom-top;
          c.drawImage(image,left,top,w,h,x+left*scale,y+top*scale,w*scale,h*scale);
        }
        return;
      }
      const top = clamp(Math.floor(unproject(view, this.width / 2, -2).y), 0, worldH);
      const bottom = clamp(Math.ceil(unproject(view, this.width / 2, this.height + 2).y), 0, worldH);
      for (let y = Math.floor(top / step) * step; y < bottom; y += step) {
        const y2 = Math.min(worldH, y + step), a = project(view, 0, y), b = project(view, worldW, y2), mid = project(view, 0, (y + y2) / 2);
        const left = mid.x, width = worldW * mid.scale;
        // Clip source columns before submitting the perspective strip.
        const pixelScale=width/image.width;
        if(!(pixelScale>0))continue;
        const sx=clamp(Math.floor((-left-32)/pixelScale),0,image.width);
        const ex=clamp(Math.ceil((this.width-left+32)/pixelScale),0,image.width);
        if(ex>sx)c.drawImage(image,sx,y*.5,ex-sx,(y2-y)*.5,left+sx*pixelScale,a.y,(ex-sx)*pixelScale,Math.max(.5,b.y-a.y)+.7);
      }
    }
    scene(map) {
      if (this.bSceneCache.has(map.id)) return this.bSceneCache.get(map.id);
      const items = [], add = (kind, x, y, w, h, frame = 0, feature = null) => items.push({ kind, x: x * T, y: y * T, w, h, frame, feature });
      // Front edges and walkable footprints are independent of roof overhang.
      // Mirrored views share the same texture and shadow silhouette.
      const estate = (atlas, index, kind, x, y, width, feature, flip = false) => {
        const art = this.bFrame(atlas,index);
        const h = art ? width * art.h / art.w : width;
        items.push({kind,atlas,frame:index,x:x*T,y:y*T,w:width,h,feature,flip});
      };
      const timberTree=(x,y,id)=>{
        if(!this.bArt.timber)return add('tree',x,y,146,184,0);
        const frame=parseInt(id.match(/\d+$/)[0],10)%2;
        estate('timber',frame,'tree',x,y,155,'timber');
        items[items.length-1].chopId=id;
      };
      for (const solid of map.solids || []) {
        const o = solid.outdoorBase || solid;
        const cx = o.x + o.w/2, base = o.y + o.h;
        if(map.id==='camp'&&o.kind==='tent'&&this.bArt.shelters)
          estate(cx<20?'shelters':'annex',cx<20?0:1,'building',cx,base,(cx<20?o.w:5.4)*T,cx<20?'pavilion':'shelter');
        else if(map.id==='camp'&&o.kind==='crates'&&this.bArt.shelters)
          estate('shelters',cx<20?2:3,'ornament',cx,base,o.w*T*1.04,'cargo');
        else if(o.kind==='parterre')continue; // The bed is baked into the forecourt ground.
        else if(o.kind==='griffin')estate('heraldry',1,'ornament',cx,base,62,'griffin');
        else if(o.kind==='pennant')estate('heraldry',3,'ornament',cx,base,43,'pennant');
        else if(o.kind==='guidePost')estate('campGear',1,'ornament',cx,base,59,'sign');
        else if(map.id==='camp'&&o.kind==='lamp'&&this.bArt.campGear)
          estate('campGear',3,'lamp',cx,base,50,'lantern');
        else if(o.kind==='lamp')add('lamp',cx,base,28,106,3);
        else if (o.kind === 'mansion') add('manor', cx, base, o.w * T, 440);
        else if (o.kind === 'greenhouse') {
          estate('pavilions',2,'building',cx,base,281,'greenhouse');
          estate('court',2,'pot',o.x+o.w-.95,base-.18,43);
        } else if (o.kind === 'shed') {
          const west=(window.GardenLayout?.fixtureId(solid)||'seedShop')==='seedShop';
          estate('pavilions',west?0:1,'building',cx,base,o.w*T,west?'seedShop':'workbench');
        } else if (o.kind === 'ranch') {
          const coop=o.ranch==='coop';
          estate(coop?'annex':'pavilions',coop?0:3,'building',cx,base,coop?145:217,o.ranch);
        } else if (o.kind === 'gardenBench') {
          if(this.bArt.terrace)estate('terrace',1,'ornament',cx,base,105,'bench',cx>map.w/2);
          else estate('grounds',2,'ornament',cx,base,112,'bench',cx>map.w/2);
        } else if (o.kind === 'birdbath') {
          if(map.id==='forecourt')estate('heraldry',0,'ornament',cx,base,132,'fountain');
          else if(this.bArt.terrace)estate('terrace',2,'ornament',cx,base,76,'fountain');
          else estate('court',1,'ornament',cx,base,77,'fountain');
        }
        else if (o.kind === 'teaTable') {
          if(this.bArt.terrace)estate('terrace',0,'ornament',cx,base,144,'tea');
          else items.push({kind:'solid',x:cx*T,y:base*T,w:144,h:70,o});
        }
        else if (o.kind === 'orchardTree') {
          if (map.id === 'garden' && this.bArt.kitchenGarden) estate('kitchenGarden', 0, 'tree', cx, base, o.crownWidth || 123, 'gardenPear');
          else add('tree', cx, base, 119, 152, 0);
          if (o.chopId) items[items.length - 1].chopId = o.chopId;
        }
        else if (o.kind === 'archPost'||o.kind==='boundaryTree') continue; // Both posts share one rose walk.
        else if (o.kind === 'tree') {
          if(solid.chopId)timberTree(cx,o.y+o.h*.8,solid.chopId);
          else if (map.id === 'maze' && window.GardenAssets?.img('maze-walls')) { const n = Math.abs(Math.round(o.x * 7 + o.y * 13 + Math.floor(o.x) * Math.floor(o.y))) % 12; add('ruin', o.x + o.w / 2, o.y + o.h + .1, 150, 150, [0, 6, 0, 1, 6, 0, 3, 2, 6, 4, 5, 7][n]); }
          else if (o.w < 2 && o.h < 2) add('tree', o.x + o.w / 2, o.y + o.h * .8, 146, 184, 0);
          else if(!(map.id==='woods'&&o.y>=26)){
            for(let y=o.y+.65;y<o.y+o.h+.35;y+=1.19)
              for(let x=o.x+.58;x<o.x+o.w+.4;x+=1.32){
                const n=noise(x*10,y*10);
                estate('crowns',Math.floor(n*4),'tree',x,y+.34,137+n*18,'canopy');
              }
          }
        } else if (o.kind === 'fence') {
          if (o.h > o.w) {
            // Long north/south rails must interleave with actors. Posts are
            // separate depth layers so every shared endpoint is drawn once.
            const count = Math.max(1, Math.ceil(o.h * T / 28)), length = o.h * T / count;
            for (let i = 0; i < count; i++) items.push({ kind: 'fence', part: 'rail', x: o.x * T, y: o.y * T + (i + .5) * length, w: o.w * T, h: length, o });
            for (let i = 0; i <= count; i++) items.push({ kind: 'fence', part: 'post', x: o.x * T, y: o.y * T + i * length, w: 0, h: 0, o });
          } else items.push({ kind: 'fence', x: o.x * T, y: (o.y + o.h / 2) * T, w: o.w * T, h: o.h * T, o });
        }
        else if (o.kind !== 'pond' && o.kind !== 'wall') items.push({ kind: 'solid', x: (o.x + o.w / 2) * T, y: (o.y + o.h) * T, w: o.w * T, h: o.h * T, o });
      }
      if (map.id === 'forecourt') {
        estate('court',0,'ornament',14,16.95,204,'gate');
        for(const side of [-1,1]){
          estate('court',2,'pot',14+side*3.2,16.61,59);
          for(let j=0;j<4;j++)add('shrub',14+side*(5.2+j*1.82),16.58,90,63,2);
        }
        for(const x of [3.34,24.66])for(const y of [4.75,10.04,14.51])estate('court',2,'pot',x,y,43);
      }
      if (map.id === 'garden') {
        for (const side of [-1,1]) {
          for(const offset of [3.8,5.05,11.8,13.1])add('shrub',20.7+offset*side,8.15,73,49,2);
          const axis=this.model.HOUSE_AXIS;
          estate('heraldry',1,'ornament',axis+side*2.08,8.08,52,'griffin');
          if(this.bArt.terrace)for(const distance of [4.93,8.05,11.85])
            estate('terrace',3,'pot',axis+distance*side,8.29,distance===8.05?115:128,'roses',side>0);
          else for(const offset of [8.3,9.6])add('shrub',20.6+offset*side,8.42,68,46,2);
          for (const offset of [3.22,6.60,10.06,13.67]) estate('court',2,'pot',axis+offset*side,8.31,49);
        }
        for (const [x, y] of [[24.1, 16.5], [28.1, 20.55], [30.35, 23.0], [35.0, 23.0], [18.85, 25.75]]) {
          estate('court', 3, 'pot', x, y, 41);
        }
        for (const [x, y] of [[3.65, 21.55], [7.9, 21.6], [24.2, 38.8], [37.15, 38.6]]) add('shrub', x, y, 84, 61, 2);
        if (this.bArt.kitchenGarden) {
          estate('kitchenGarden', 2, 'ornament', 3.55, 16.84, 70, 'planter');
          estate('kitchenGarden', 3, 'ornament', 7.8, 16.8, 69, 'pottingBench');
        }
        if(this.bArt.gardenBotany){
          for(const [x,y,i,w] of [
            [3.8,22.3,6,66],[6.8,22.3,6,66],[33.55,12.38,6,66],[37.45,12.38,6,64],
            [29.52,17.4,5,59],[36.85,17.55,5,55],[37.4,20.65,5,56],
            [23.38,21.92,7,74],[27.85,21.92,0,76],
            [24.2,25.3,1,74],[28.7,25.36,0,80],[32,25.48,7,83],[35.45,25.62,8,76],
            [5.8,32.6,8,68],[18.2,32.78,8,66],[4.8,39.0,7,74],[18.6,39.02,0,65],
            [24.0,38.23,1,71],[29.85,38.24,0,78],[37.05,38.3,1,72]
          ])estate('gardenBotany',i,'shrub',x,y,w,'gardenGrowing');
        }
        for(const tree of window.GardenChop?.gardenTrees?.()||[])timberTree(...tree.deco,tree.chopId);
        // Follow the actual boundary. The old south arch now leads to the beds.
        for(const wall of map.solids.filter(o=>o.kind==='wall'&&o.y>=map.h-3))
          items.push({kind:'fence',x:wall.x*T,y:(wall.y+.3)*T,w:wall.w*T,h:0});
      }
      for(const prop of items)prop.facing='down';
      items.sort((a,b)=>a.y-b.y);
      this.bSceneCache.set(map.id, items); return items;
    }
    spriteAtlasKey(item) {
      if (item.atlas) return item.atlas;
      return item.kind === 'manor' ? 'manor' : ['tree', 'shrub', 'pot'].includes(item.kind) ? 'garden' : 'buildings';
    }
    sceneShadows(map,scene){
      if(this.bShadowCache.has(map.id))return this.bShadowCache.get(map.id);
      const items=[],fences=new Set();
      for(const item of scene){
        if(item.kind==='fence'&&item.part&&item.o){
          if(fences.has(item.o))continue;
          fences.add(item.o);const o=item.o;
          items.push({kind:'fence',x:o.x*T,y:(o.y+o.h/2)*T,w:o.w*T,h:o.h*T,postCount:Math.max(1,Math.ceil(o.h*T/28))});
        }else items.push(item);
      }
      this.bShadowCache.set(map.id,items);return items;
    }
    drawSceneItem(c,item,state,map){
      if(item.kind==='fence')this.fenceB(c,item);
      else if(item.kind==='solid'){
        if(!this.visible(item.x,item.y,Math.max(item.w,item.h)+45))return;
        this.billboard(c,item.x,item.y,()=>{
          if(item.o.kind==='tent'){
            const p=this.bBillboard.p;
            if(this.coversPlayer(item,p,item.w*p.scale*1.44,(item.h+35)*p.scale,state.player))c.globalAlpha=.18;
          }
          super.solid(c,item.o,map,state);
        });
      }else this.sprite(c,item,state);
    }
    // Static scenery is sorted once. Merge only moving actors, effects and
    // crops into that order without allocating a closure for every fence rail.
    drawDepthLayers(c,scene,dynamic,state,map,interior=false){
      dynamic.sort((a,b)=>a.y-b.y);
      let i=0,j=0;
      while(i<scene.length||j<dynamic.length){
        const item=scene[i],depth=item&&(item.sortY??item.y);
        if(i<scene.length&&(j===dynamic.length||depth<=dynamic[j].y)){
          if(interior)this.interiorSprite(c,item,state);else this.drawSceneItem(c,item,state,map);
          i++;
        }else dynamic[j++].draw();
      }
    }
    lampStrength(minutes) {
      if(!this.presentation.lighting)return 0;
      return clamp(minutes<420 ? (400-minutes)/25 : (minutes-1050)/25,0,1);
    }
    sprite(c, item, state) {
      if (item.feature === 'gardenPear') {
        const season = this.model.getSeason(state).index;
        if (season === 2) item = { ...item, frame: 1 };
        if (season === 1 || season === 3) item = { ...item, atlas: 'garden', h: Math.round(item.w * 1.23) };
      }
      const key = this.spriteAtlasKey(item);
      const frame = item.kind === 'ruin' ? null : this.bFrame(key, item.frame);   // 폐허 벽은 maze-walls 시트에서 직접 그린다
      const p = project(this.bView, item.x, item.y), width = item.w * p.scale, height = (item.kind === 'manor' && frame ? item.w * frame.h / frame.w : item.h) * p.scale;
      const lampPost=item.kind==='lamp', strength=this.lampStrength(state.minutes);
      const pad=lampPost && strength ? 150*p.scale : 10;
      if (p.x + width / 2 < -pad || p.x - width / 2 > this.width + pad || p.y < -Math.max(20,pad) || p.y - height > this.height + pad) return;
      const building = item.kind === 'manor' || item.kind === 'building';
      const covered = item.feature!=='canopy' && this.coversPlayer(item, p, width, height, state.player);
      if (!frame) {
        this.billboard(c, item.x, item.y, () => {
          if (covered) c.globalAlpha = .10;
          this.fallback(c, item, state);
          if(lampPost && strength){
            c.globalAlpha=1;
            this.lampLight(c,item.x,item.y-item.h+12,1,item.y,strength,!covered);
          }
        });
        return;
      }
      const alpha = !covered ? 1 : building ? .25 : .4;
      c.save(); c.globalAlpha = alpha; c.imageSmoothingEnabled = false;
      if (item.flip) { c.translate(2*p.x,0); c.scale(-1,1); }
      this.drawInked(c,frame.img,p.x-width/2,p.y-height,width,height,item.kind==='tree'?'foliage':'prop');
      if (item.feature === 'gardenPear' && item.chopId) {
        const scale = p.scale;
        const y = p.y - 11 * scale;
        fill(c, p.x - 5 * scale, y, 10 * scale, 3 * scale, '#98612c');
        fill(c, p.x - 4 * scale, y, 8 * scale, 2 * scale, '#eac173');
      }
      if (item.feature === 'greenhouse' && !state.flags?.greenhouseRestored) c.drawImage(this.greenhouseDamage(item), Math.round(p.x - width / 2), Math.round(p.y - height), Math.round(width), Math.round(height));
      // The pole fades when Finny passes behind it. Keep its surrounding
      // light steady and suppress only the small highlight over the actor.
      if(strength && (!covered || lampPost)){
        if(covered)c.globalAlpha=1;
        // Positions are fractions of the cropped sprite, measured from its top left.
        const lamp=(u,v,size)=>this.lampLight(c,p.x+(u-.5)*width,p.y+(v-1)*height,p.scale*size,p.y,strength,!covered);
        if(item.feature==='gate'){lamp(.166,.205,.82);lamp(.873,.205,.82);}
        if(item.kind==='manor'){lamp(.453,.774,.72);lamp(.545,.774,.72);}
        if(item.feature==='seedShop'){lamp(.401,.705,.52);lamp(.613,.705,.52);}
        if(item.feature==='workbench')lamp(.318,.545,.55);
        if(item.feature==='pavilion'){lamp(.307,.735,.85);lamp(.703,.735,.85);}
        if(item.feature==='lantern')lamp(.226,.44,.88);
        else if(item.kind==='lamp')lamp(.5,.21,1);
      }
      c.restore();
    }
    // Keep the small highlight in the object's depth layer. Only the diffuse
    // spill passes through the night tint. Capture shake, zoom and mirroring now.
    lampLight(c,x,y,scale,baseY,amount=1,core=true) {
      if(!this.presentation.lighting || c.globalAlpha<.5 || amount<=0)return;
      if(!Number.isFinite(amount) || (baseY!=null && !Number.isFinite(baseY)))return;
      const m=c.getTransform(), s=scale*Math.hypot(m.a,m.b);
      const sx=m.a*x+m.c*y+m.e, sy=m.b*x+m.d*y+m.f;
      if(!Number.isFinite(sx)||!Number.isFinite(sy)||!Number.isFinite(s)||s<=0)return;
      if(sx < -150*s || sx>this.width+150*s || sy < -150*s || sy>this.height+150*s)return;
      this.bLamps.push({x:sx,y:sy,s,amount,core,baseY:baseY==null?null:m.b*x+m.d*baseY+m.f});
      if(core)this.lampHighlight(c,x,y,10*scale,amount);
    }
    lampHighlight(c,x,y,r,amount) {
      if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(r)||r<=0)return;
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=amount;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#fff3b4');g.addColorStop(.34,'#ffcf69ae');g.addColorStop(1,'#ff942100');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
    }
    drawLampGlows(c) {
      if(!this.bLamps.length)return;
      c.save();c.setTransform(1,0,0,1,0,0);
      for(const {x,y,s,baseY,amount,core} of this.bLamps){
        c.globalAlpha=amount;
        // 빛은 좁고 강하게 더한다. 피니가 가린 전구와 여러 촛불의 무게중심은 번짐만 남긴다.
        c.globalCompositeOperation='lighter';
        const r=88*s,g=c.createRadialGradient(x,y,0,x,y,r);
        if(core){
          g.addColorStop(0,'#fff3beed');g.addColorStop(.072,'#ffda7ebf');
          g.addColorStop(.14,'#ffb33862');
        }else g.addColorStop(0,'#ffba532e');
        g.addColorStop(.23,'#ffae322b');g.addColorStop(.52,'#ff9e1c10');g.addColorStop(1,'#ff9e1c00');
        c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
        if(baseY==null)continue;
        // 돌길과 잔디의 명암이 남도록 지면에만 따뜻한 닷지 조명을 투영한다.
        const rx=105*s;
        c.save();c.translate(x,baseY);c.scale(1,.45);
        c.globalCompositeOperation='color-dodge';
        const f=c.createRadialGradient(0,0,0,0,0,rx);
        f.addColorStop(0,'#ac803cce');f.addColorStop(.47,'#a5722d60');f.addColorStop(1,'#9a6a2200');
        c.fillStyle=f;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore();
      }
      c.restore();this.bLamps.length=0;
    }
    coversPlayer(item, anchor, width, height, player) {
      if (item.y <= player.y) return false;
      const p = project(this.bView, player.x, player.y);
      if (Math.abs(p.x-anchor.x) >= width/2+13*p.scale || p.y <= anchor.y-height-3) return false;
      if (!item.atlas && item.kind!=='manor') return true;
      const mask=this.bFrame(this.spriteAtlasKey(item),item.frame)?.mask;
      if (!mask) return true;
      // Check feet, body and head against the same facing used for drawing.
      for (const z of [8,32,56]) {
        const row=Math.floor(64*(1+(p.y-z*p.scale-anchor.y)/height));
        if (row<0 || row>=64) continue;
        for (const offset of [0,-11,11]) {
          const col=Math.floor(64*(.5+(p.x+offset*p.scale-anchor.x)/width));
          if (col>=0 && col<64 && mask[row*64+(item.flip?63-col:col)]>100) return true;
        }
      }
      return false;
    }
    orchardTree(c,spot,state){
      const stored=(state.orchard||[]).find(t=>t.id===spot.id);
      const status=this.model.treeStatus?.(state,spot.id);
      const species=status?.tree||stored?.tree;
      const x=spot.x*T,y=spot.y*T;
      if(!this.visible(x,y,220))return;
      if(!species){
        // A reserved planting site remains visibly empty until a sapling is planted.
        this.billboard(c,x,y,()=>{
          fill(c,x+16,y-29,4,29,'#76563e');fill(c,x+16,y-29,2,27,'#c8ab73');
          fill(c,x+10,y-28,18,12,'#927451');fill(c,x+11,y-27,16,9,'#edddae');
          fill(c,x-10,y-3,20,4,'#8b6c4d');fill(c,x-8,y-4,16,2,'#d2b586');
        });
        return;
      }
      const age=Math.max(0,state.day-(stored?.plantedDay??state.day));
      const maturity=this.model.TREES?.[species]?.days||7;
      const stage=status?.stage||(age>=maturity?'mature':age>=3?'young':'sapling');
      const size=stage==='mature'?1:stage==='young'?.64:.34;
      const item={kind:'tree',x,y,w:145*size,h:180*size,frame:0};
      const p=project(this.bView,x,y),s=p.scale;
      oval(c,p.x,p.y,31*s*size,10*s*size,'#253e314d');
      this.sprite(c,item,state);
      const bloomArt=stage==='mature'&&status?.blossom&&window.GardenAssets?.img('orchard-blossoms');
      if(bloomArt){   // 6단계: assets/orchard-blossoms.webp(나무 7종, 나무 그림과 같은 크기·자리)
        const order=['apple','pear','cherry','apricot','peach','plum','fig'],i=order.indexOf(species);
        if(i>=0)window.GardenAssets.draw(c,'orchard-blossoms',i,p.x,p.y,item.w*s);
      }else if(stage==='mature'&&status?.blossom){   // 1-6: 봄에는 꽃이 핀다
        const unit=Math.max(1,Math.round(s*2)),bc=status.blossom;
        for(const [dx,dy] of [[-.3,-.66],[-.1,-.74],[.14,-.7],[.3,-.6],[-.2,-.52],[.04,-.56],[.24,-.46],[-.34,-.42],[-.06,-.4],[.16,-.34]]){
          const xx=Math.round(p.x+dx*item.w*s),yy=Math.round(p.y+dy*item.h*s);
          fill(c,xx-unit,yy,unit*3,unit,bc);fill(c,xx,yy-unit,unit,unit*3,bc);fill(c,xx,yy,unit,unit,'#f4d36a');
        }
      }
      const ready=status?.ready??(age>=maturity&&state.day-(stored?.lastHarvestDay??-99)>=3);
      if(stage!=='mature'||!ready)return;
      const covered=this.coversPlayer(item,p,item.w*s,item.h*s,state.player);
      c.save();c.globalAlpha=covered?.4:1;
      for(const [dx,dy] of [[-.26,-.62],[.20,-.68],[.02,-.45],[-.26,-.37],[.29,-.37]]){
        const xx=Math.round(p.x+dx*item.w*s),yy=Math.round(p.y+dy*item.h*s),unit=Math.max(1,Math.round(s*2));
        const fc=this.model.TREES?.[species]?.fruitColors;
        if(fc){   // 1.8 과일나무: 나무마다 정한 세 가지 색으로 열매를 찍는다
          fill(c,xx-unit*2,yy-unit,unit*4,unit*4,fc[0]);
          fill(c,xx-unit,yy-unit,unit*3,unit*3,fc[1]);
          fill(c,xx-unit,yy-unit,unit,unit,fc[2]);
        }else if(species==='pear'){
          fill(c,xx-unit,yy-unit*3,unit*2,unit*2,'#93812f');
          fill(c,xx-unit*2,yy-unit,unit*4,unit*4,'#93812f');
          fill(c,xx-unit,yy-unit,unit*3,unit*3,'#dfc65a');
          fill(c,xx-unit,yy-unit,unit,unit*2,'#ffec9a');
        }else{
          fill(c,xx-unit*2,yy-unit,unit*5,unit*3,'#854735');
          fill(c,xx-unit,yy-unit*2,unit*3,unit*5,'#854735');
          fill(c,xx-unit,yy-unit,unit*3,unit*3,'#dc7551');
          fill(c,xx-unit,yy-unit,unit,unit,'#ffd09a');
        }
      }
      c.restore();
    }
    gardenSign(c,x,y,text,kind='vegetables',muted=false){
      x*=T;y*=T;if(!this.visible(x,y,120))return;
      this.billboard(c,x,y,()=>{
        const sheet=this.bArt.signs, i=muted?0:kind==='flowers'?2:kind==='trees'?3:1;
        const scale=(muted?136:kind==='trees'?104:98)/256;
        if(sheet){
          c.imageSmoothingEnabled=true;
          c.drawImage(sheet,(i%2)*256,(i>>1)*160,256,160,
            x-128*scale,y-(i<2?142:132)*scale,256*scale,160*scale);
        }else{
          fill(c,x-3,y-22,6,22,'#805532');
          fill(c,x-100*scale,y-85*scale,220*scale,54*scale,'#ffe9bd');
        }
        c.font='14px "Garden Round",sans-serif';c.textAlign='center';c.textBaseline='middle';
        c.fillStyle='#633f24';c.fillText(text,x+12*scale,y-58*scale+1,154*scale);
      });
    }
    greenhouseDamage(item) {
      if (this.bGreenhouseDamage) return this.bGreenhouseDamage;
      // A small native canvas overlay preserves the generated glasshouse asset.
      // It is omitted immediately when the actual restoration quest completes.
      const image = canvas(Math.round(item.w / 2), Math.round(item.h / 2)), c = image.getContext('2d');
      const w = image.width, h = image.height;
      const shape = (pts, color) => polygon(c, pts.map(([x, y]) => ({ x: Math.round(x * w), y: Math.round(y * h) })), color);
      // Chipped panes on the left and cross-bracing over the actual double door.
      shape([[.13,.52],[.17,.49],[.17,.60],[.153,.57],[.13,.62]],'#224549');
      shape([[.35,.54],[.401,.54],[.40,.62],[.38,.60],[.35,.66]],'#274852');
      for(const [x1,y1,x2,y2] of [[.38,.71,.62,.91],[.38,.91,.62,.71]]){
        for(const [thick,color] of [[.048,'#553728'],[.035,'#b07a48']]){
          c.lineWidth=h*thick;c.strokeStyle=color;c.beginPath();c.moveTo(w*x1,h*y1);c.lineTo(w*x2,h*y2);c.stroke();
        }
        for(const t of [.08,.92])fill(c,(x1+(x2-x1)*t)*w-1,(y1+(y2-y1)*t)*h-1,2,2,'#3a3430');
      }
      this.bGreenhouseDamage = image; return image;
    }
    fallback(c, item, state) {
      const { x, y, w, h } = item;
      if (item.kind === 'manor') this.mansion(c, x - w / 2, y - h, w, h);
      else if (item.kind === 'ruin') { if (!window.GardenAssets?.draw(c, 'maze-walls', item.frame, x, y, w)) this.tree(c, x, y, h / 160, true, 0); }
      else if (item.kind === 'tree') this.tree(c, x, y, h / 160, true, 0);
      else if (item.kind === 'shrub' || item.kind === 'pot') { this.bush(c, x, y, w / 60, true); if (item.kind === 'pot') fill(c, x - 12, y - 6, 24, 16, '#ac6f58'); }
      else if (item.kind === 'lamp') { fill(c, x - 3, y - h, 6, h, '#344e56'); fill(c, x - 10, y - h, 20, 23, '#ead6a7'); }
      else if (item.kind === 'ornament') {
        if (item.feature === 'bench') {
          for (const xx of [-w * .4, w * .4]) fill(c, x + xx, y - 28, 5, 28, '#3c5351');
          fill(c, x - w / 2, y - 50, w, 27, '#cad2b6'); fill(c, x - w / 2 + 3, y - 46, w - 6, 3, '#e9e5cb');
          fill(c, x - w / 2, y - 24, w, 10, '#a6b49a'); fill(c, x - w / 2, y - 24, w, 3, '#dddac0');
        } else if (item.frame === 1) {
          fill(c, x - 10, y - h + 22, 20, h - 25, '#c6c5b0'); fill(c, x - 6, y - h + 23, 8, h - 26, '#e6dfc5');
          oval(c, x, y - 4, 26, 6, '#b3b5a1'); oval(c, x, y - h + 24, w * .48, 12, '#dfd8bd'); oval(c, x, y - h + 21, w * .38, 7, '#7ca1a0');
          oval(c, x, y - h + 5, 15, 5, '#dcd5bc');
        } else if (item.feature === 'gate' || item.feature === 'roseWalk') {
          for (const xx of [-w * .41, w * .41]) { fill(c, x + xx - 5, y - h + 25, 10, h - 25, '#a98b72'); fill(c, x + xx - 3, y - h + 25, 3, h - 25, '#d7bd97'); }
          fill(c, x - w * .44, y - h + 20, w * .88, 12, '#76947b'); fill(c, x - w * .32, y - h + 8, w * .64, 14, '#90ab86');
          for (let i = 0; i < 6; i++) { const xx = x - w * .34 + i * w * .136; fill(c, xx, y - h + 13 + (i % 2) * 8, 8, 6, i % 2 ? '#e3b1b4' : '#c88e9b'); }
        } else {
          for (const xx of [-w * .35, w * .3]) { fill(c, x + xx, y - h + 30, 21, 34, '#8c7765'); fill(c, x + xx + 2, y - h + 31, 17, 22, '#c2c9a4'); }
          fill(c, x - 26, y - 29, 6, 29, '#82705d'); fill(c, x + 20, y - 29, 6, 29, '#82705d');
          oval(c, x, y - 42, w * .31, 23, '#d5cbb2'); oval(c, x, y - 46, w * .31, 20, '#f1e9d2');
          fill(c, x - 6, y - 63, 12, 14, '#d6d9c3'); fill(c, x - 4, y - 67, 8, 4, '#a9b3a4');
          for (const xx of [-22, 18]) { oval(c, x + xx, y - 46, 7, 3, '#a2b3ac'); fill(c, x + xx - 4, y - 52, 8, 6, '#f5ebd2'); }
        }
      }
      else if (item.feature === 'greenhouse') this.greenhouse(c, x - w / 2, y - h, w, h, !!state.flags?.greenhouseRestored);
      else this.shed(c, x - w / 2, y - h + 45, w, h - 45);
    }
    fenceShade(c, item, dx, dy) {
      const vertical = item.h > item.w, length = vertical ? item.h : item.w;
      const x = item.x, y = vertical ? item.y - item.h / 2 : item.y;
      const screenY = project(this.bView, x, y).y,endY=vertical?project(this.bView,x,y+length).y:screenY;
      if (Math.max(screenY,endY) < -75 || Math.min(screenY,endY) > this.height + 14) return;
      const point = (t, z) => project(this.bView, x + dx * z + (vertical ? 0 : t), y + dy * z + (vertical ? t : 0));
      const line = (a, b, width, color) => {
        c.lineWidth = Math.max(1, width * a.scale); c.strokeStyle = color;
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      };
      if (item.part !== 'post') {
        line(point(0, 0), point(length, 0), 7, '#2837244b');
        for (const z of [11, 27]) line(point(0, z), point(length, z), 3, '#16291f58');
      }
      if (item.part === 'rail') return;
      const count = item.postCount??Math.round(length / 28);
      for (let i = 0; i <= count; i++) {
        const t = length * i / (count || 1), base = point(t, 0);
        if(base.x<-65||base.x>this.width+65||base.y<-65||base.y>this.height+10)continue;
        this.fencePostShadow(c,base,point(t,39));
      }
    }
    fencePostShadow(c,base,tip){
      // Nearby posts share a silhouette. Store normalized silhouettes in one
      // bounded atlas and scale each stamp with the ground projection.
      const size=128, center=64, scale=base.scale;
      const dx=2*Math.round((tip.x-base.x)/(2*scale));
      const dy=2*Math.round((tip.y-base.y)/(2*scale));
      if(Math.max(Math.abs(dx),Math.abs(dy))>center-5){
        c.lineWidth=Math.max(1,7*scale);c.strokeStyle='#18291e6c';c.beginPath();
        c.moveTo(base.x,base.y);c.lineTo(tip.x,tip.y);c.stroke();
        oval(c,base.x,base.y,9*scale,4*scale,'#18241c78');
        return;
      }
      if(!this.postShadeAtlas){
        const sheet=canvas(size*8,size*8);
        this.postShadeAtlas={sheet,ctx:sheet.getContext('2d'),slots:new Map()};
      }
      const {sheet,ctx,slots}=this.postShadeAtlas;
      const key=dx+','+dy;
      if(!slots.has(key)){
        if(slots.size===64){slots.clear();ctx.clearRect(0,0,sheet.width,sheet.height);}
        const slot=slots.size;
        slots.set(key,slot);
        const x=(slot%8)*size+center,y=Math.floor(slot/8)*size+center;
        ctx.lineWidth=7;ctx.strokeStyle='#18291e6c';ctx.beginPath();
        ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();
        oval(ctx,x,y,9,4,'#18241c78');
      }
      const slot=slots.get(key);
      const left=Math.min(-10,dx-5),top=Math.min(-5,dy-5);
      const w=Math.max(10,dx+5)-left,h=Math.max(5,dy+5)-top;
      c.drawImage(sheet,(slot%8)*size+center+left,Math.floor(slot/8)*size+center+top,w,h,
        base.x+left*scale,base.y+top*scale,w*scale,h*scale);
    }
    // Cache a narrow band of ink directly below each opaque foot, including
    // gaps between chair legs. Draw with the sprite's own scale and reflection.
    footInk(c,frame,p,w,h,mirror=false) {
      if(!frame||!frame.img||w<1||h<1)return;
      if(!frame.foot){
        const width=frame.img.width,height=frame.img.height;
        const rows=Math.max(1,Math.ceil(height*.23)),ink=canvas(width+4,rows+6);
        const data=frame.img.getContext('2d').getImageData(0,height-rows,width,rows).data;
        const g=ink.getContext('2d');
        for(let x=0;x<width;x++){
          let y=rows-1;
          while(y>=0 && data[4*(y*width+x)+3]<112)y--;
          if(y<0)continue;
          fill(g,x,y,5,5,'#26192d13');
          fill(g,x+2,y,1,3,'#1b142892');
        }
        frame.foot=ink;
      }
      const img=frame.foot,dx=w/frame.img.width,dy=h/frame.img.height;
      c.save();c.translate(Math.round(p.x),Math.round(p.y));if(mirror)c.scale(-1,1);
      c.drawImage(img,-w/2-2*dx,-(img.height-6)*dy,img.width*dx,img.height*dy);
      c.restore();
    }
    gardenFoot(c,item) {
      if(item.kind==='solid'||item.kind==='fence')return;
      const p=project(this.bView,item.x,item.y),w=item.w*p.scale;
      if(p.x+w/2<0||p.x-w/2>this.width||p.y<-10||p.y>this.height+item.h*.35)return;
      const frame=this.bFrame(this.spriteAtlasKey(item),item.frame);
      if(!frame)return;
      const house=item.kind==='manor'||item.kind==='building';
      const arch=item.feature==='gate'||item.feature==='roseWalk';
      const h=item.kind==='manor'?w*frame.h/frame.w:item.h*p.scale;
      c.save();
      if(this.coversPlayer(item,p,w,h,this.lastState.player))c.globalAlpha*=.46;
      if(house){
        fill(c,p.x-w*.48,p.y-3*p.scale,w*.96,6*p.scale,'#38253555');
      }else if(!arch){
        const rx=w*(item.kind==='tree'?.22:item.feature==='fountain'?.29:.44);
        const ry=Math.min(10*p.scale,rx*.23);
        oval(c,p.x,p.y-ry*.67,rx,ry,'#2a233841');
        oval(c,p.x,p.y-ry*.48,rx*.85,ry*.63,'#1e1d2844');
      }
      this.footInk(c,frame,p,w,h,item.flip);
      c.restore();
    }
    actorShade(c, actor, dx, dy) {
      if(!this.visibleSprite(actor.x,actor.y,300))return;
      const p = project(this.bView, actor.x, actor.y), s = p.scale;
      const h = actor.id === 'sebastian' ? 74 : 61;
      c.save();
      c.translate(p.x, p.y); c.scale(s, s);
      oval(c, 0, 0, 14, 5, window.FinnyDesktop?'#121c17b0':'#121a1ccc');   // 탑뷰에서도 발밑 그림자
      c.transform(1, 0, dx, dy * this.bView.pitch, 0, 0);
      c.fillStyle = window.FinnyDesktop?'#121e1bac':'#111a22c8'; c.beginPath();
      c.moveTo(-9, 0); c.lineTo(-15, h * .63); c.lineTo(-9, h * .7);
      c.arc(0, h * .8, 12, Math.PI * 1.25, -Math.PI * .25, true);
      c.lineTo(15, h * .63); c.lineTo(8, 0); c.closePath(); c.fill(); c.restore();
    }
    shadow(c, item, dx, dy) {
      if (item.kind === 'fence') { this.fenceShade(c, item, dx, dy); return; }
      if (item.kind === 'solid') return;
      // In top-down mode only tall scenery and trees cast a sun silhouette.
      // Low props and furniture stay grounded by the footprint pass.
      const key = this.spriteAtlasKey(item);
      const frame = this.bFrame(key, item.frame); if (!frame) return;
      const h = item.kind === 'manor' ? item.w * frame.h / frame.w : item.h;
      const building = item.kind === 'manor' || item.kind === 'building';
      if (building) { dx *= .48; dy *= .48; }
      // A three-quarter building's nearest foot is lower than its far
      // corners. Start the cast shadow *under* the footprint, not below it.
      const inset = !item.atlas ? 0 : building ? .16 : item.feature==='bench' || item.feature==='tea' ? .17 : .035;
      const groundY = item.y - h*inset;
      const a = project(this.bView, item.x - item.w / 2 + h * dx, groundY + h * dy);
      const b = project(this.bView, item.x + item.w / 2 + h * dx, groundY + h * dy);
      const d = project(this.bView, item.x - item.w / 2, groundY);
      if (a.y < -50 || d.y > this.height + 100 || Math.max(a.x, b.x) < -100 || Math.min(a.x, b.x) > this.width + 100) return;
      const pivot = project(this.bView, item.x, item.y);
      c.save();
      const span=item.w*pivot.scale;
      if ((item.atlas || building) && this.coversPlayer(item,pivot,span,h*pivot.scale,this.lastState.player)) c.globalAlpha*=.4;
      if (this.presentation.perspective && building && item.atlas) {
        const left=item.feature==='workbench'||item.feature==='barn';
        c.save();c.translate(pivot.x,pivot.y);c.scale(left?-span:span,h*pivot.scale);
        c.beginPath();c.moveTo(-.49,-.27);c.lineTo(.48,-.24);c.lineTo(.48,-.06);
        c.lineTo(.08,.02);c.lineTo(-.48,-.13);c.closePath();c.fillStyle='#14211f91';c.fill();c.restore();
      } else if (this.presentation.perspective && building) {
        fill(c, pivot.x - span / 2, pivot.y - 3, span, 7 * pivot.scale, '#101c1d50');
      } else if(item.feature==='gate' || item.feature==='roseWalk'){
        for(const side of [-1,1]) oval(c,pivot.x+side*.37*span,pivot.y,span*.11,6*pivot.scale,'#0d1d1877');
      } else {
        oval(c, pivot.x, pivot.y-inset*h*pivot.scale*.42, span*.35, (inset>.1?13:6)*pivot.scale, '#0d1d1877');
      }
      c.globalAlpha *= window.FinnyDesktop ? (item.kind==='manor' ? .5 : .66) : (item.kind==='manor' ? .6 : .8);
      c.transform((b.x - a.x) / frame.w, (b.y - a.y) / frame.w, (d.x - a.x) / frame.h, (d.y - a.y) / frame.h, a.x, a.y);
      if (item.flip) { c.translate(frame.w,0); c.scale(-1,1); }
      c.drawImage(frame.shadow, 0, 0); c.restore();
    }
    fenceB(c, item) {
      if (item.part === 'post') { this.fencePostB(c, item.x, item.y); return; }
      const vertical = item.h > item.w, length = vertical ? item.h : item.w;
      const x0 = item.x, y0 = vertical ? item.y - item.h / 2 : item.y;
      const screenY = project(this.bView, x0, y0).y;
      if (screenY < -65 || screenY > this.height + 75) return;
      const estate=this.lastMap==='garden'||this.lastMap==='forecourt';
      const a=project(this.bView,x0,y0),b=project(this.bView,x0+(vertical?0:length),y0+(vertical?length:0));
      if(Math.max(a.x,b.x)<-16||Math.min(a.x,b.x)>this.width+16)return;
      // A continuous rail has straight projected edges. Its posts retain their
      // own depth layers, so a long horizontal span needs only six polygons.
      for (const z of [10, 27]) {
        const rail = (top, height, color) => polygon(c, [{ x: a.x, y: a.y - top * a.scale }, { x: b.x, y: b.y - top * b.scale }, { x: b.x, y: b.y - (top - height) * b.scale }, { x: a.x, y: a.y - (top - height) * a.scale }], color);
        rail(z, estate?5:7, estate?'#182f2e':'#54392e');
        rail(z, estate?3:5, estate?'#476653':z === 27 ? '#a76d48' : '#875036');
        rail(z + 1, 1.5, estate?(z===27?'#c6b679':'#7f9978'):'#eaba78');
      }
      if (item.part === 'rail') return;
      const count = Math.max(1, Math.round(length / 28));
      for (let i = 0; i <= count; i++) {
        const t = i / count; this.fencePostB(c, x0 + (vertical ? 0 : length * t), y0 + (vertical ? length * t : 0), estate && (i===0||i===count));
      }
    }
    fencePostB(c, x, y, pier=false) {
      const p = project(this.bView, x, y), s = p.scale;
      if (p.x < -16 || p.x > this.width + 16 || p.y < -10 || p.y > this.height + 80) return;
      const frost=this.presentation.atmosphere==='frost';
      const estate=this.lastMap==='garden'||this.lastMap==='forecourt';
      const key=(frost?'frost':'warm')+(estate?(pier?'pier':'iron'):'wood');
      this.bFencePosts??={};
      if(estate && !this.bFencePosts[key]) {
        const img=canvas(18,48),d=img.getContext('2d');
        const stamp=(x,y,w,h,col)=>fill(d,9+x,44+y,w,h,col);
        const ink='#202d2b', brass='#bf8848', bright=frost?'#f2faf5':'#ffe39d';
        if(pier){
          stamp(-7,-34,14,35,'#644c3a');stamp(-6,-33,12,32,'#b18865');
          stamp(-6,-33,8,31,'#e0c095');stamp(-5,-29,2,21,'#ffe2af');
          for(const y of [-35,-5]){stamp(-9,y,18,6,'#684f39');stamp(-8,y,16,4,'#cfa777');stamp(-8,y,15,2,bright);}
          stamp(-5,-39,10,4,ink);stamp(-3,-42,6,4,brass);stamp(-2,-42,3,2,bright);
        }else{
          stamp(-2,-32,5,33,ink);stamp(-1,-31,2,29,'#60816a');stamp(-4,-4,9,5,ink);
          stamp(-3,-5,7,2,'#7b8b6a');stamp(-4,-32,9,4,ink);stamp(-3,-32,7,2,brass);
          stamp(-2,-37,5,5,ink);stamp(-1,-39,3,6,brass);stamp(-1,-38,2,3,bright);
          stamp(-3,-20,7,6,ink);stamp(-5,-18,11,2,ink);stamp(-1,-19,3,4,brass);stamp(-1,-19,2,2,bright);
        }
        this.bFencePosts[key]=img;
      }
      if(estate){
        c.drawImage(this.bFencePosts[key],Math.round(p.x-9*s),Math.round(p.y-44*s),Math.round(18*s),Math.round(48*s));return;
      }
      if(!this.bFencePosts[key]){
        const img=canvas(14,48),d=img.getContext('2d');
        const wood=(dx,dy,w,h,col)=>fill(d,dx+7,dy+42,w,h,col);
        wood(-5,-39,10,42,'#53372b');wood(-4,-35,7,35,'#aa6540');
        wood(-4,-33,2,32,'#d59960');wood(1,-29,2,15,'#864731');
        wood(-6,-40,12,5,'#663e2d');wood(-5,-39,10,3,'#b67b4d');
        wood(-4,-41,8,3,frost?'#e8f0e2':'#f1cc87');
        wood(-1,-26,2,3,'#573824');wood(-2,-26,2,1,'#f2d496');
        wood(-5,-3,10,5,'#5838258f');this.bFencePosts[key]=img;
      }
      c.drawImage(this.bFencePosts[key],Math.round(p.x-7*s),Math.round(p.y-42*s),Math.round(14*s),Math.round(48*s));
    }
    billboard(c, x, y, draw, ground = false) {
      const p = project(this.bView, x, y); c.save(); c.translate(p.x, p.y);
      c.scale(p.scale, p.scale * (ground ? this.bView.pitch / (1 - (y - this.bView.y) / this.bView.focal) : 1));
      c.translate(-x, -y); const previous = this.bBillboard; this.bBillboard = { x, y, p };
      draw(); this.bBillboard = previous; c.restore();
    }
    label(c, x, y, text, color) {
      text=this.actionText(text);
      if (!this.bOutdoor || !this.bBillboard) return super.label(c, x, y, text, color);
      const a = this.bBillboard;
      this.bLabels.push({ x: a.p.x + (x - a.x) * a.p.scale, y: a.p.y + (y - a.y) * a.p.scale, text, color });
    }
    drawLabels(c, state) {
      this.actionLabel=null;
      const pp = project(this.bView, state.player.x, state.player.y);
      c.save(); c.font = '16px "Garden Round", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const label of this.bLabels) {
        const width = c.measureText(label.text).width + 28;
        let x = clamp(label.x, width / 2 + 8, this.width - width / 2 - 8), y = label.y;
        if (Math.abs(x - pp.x) < width / 2 + 25 && y > pp.y - 96 && y < pp.y + 20) y = pp.y - 105;
        // The same action remains available above the toolbar on small screens.
        if (/^(?:좌클릭|우클릭|사용) · /.test(label.text)) {
          if (this.width < 540 && y < 90) continue;
          if (this.interactionTarget) this.actionLabel={x,y,width,mapId:state.mapId,target:this.interactionTarget};
        }
        c.beginPath();c.roundRect(x-width/2,y-15,width,30,15);
        c.fillStyle=label.text==='!'?'#a84932':'#216655';c.fill();
        c.strokeStyle='#fff7db';c.lineWidth=2;c.stroke();
        c.fillStyle='#fffbea';c.fillText(label.text,x,y+1);
      }
      c.restore();
    }
    // Keep world focus on the compositor and crisp prompts on a transparent
    // foreground. The fallback samples the current world on older browsers.
    // Work in projected screen pixels so the release and the hit line up in
    // both cameras. Impact positions freeze once the enemy has been hit.
    campHearth(c,x,y,time,state){
      const pit=this.bFrame('campGear',0);
      if(!pit)return this.fire(c,x,y,time,state.weather==='rain');
      const t=this.reducedMotion?0:time*.004;
      c.save();c.translate(x,y);
      oval(c,0,5,49,25,'#21152363');
      c.drawImage(pit.img,-48,-42,96,75);
      if(state.weather==='rain'){
        oval(c,0,-8,30,13,'#201d1bc9');
        for(let i=0;i<3;i++){
          const k=(t*.15+i/3)%1;
          c.globalAlpha=.32*(1-k);
          oval(c,Math.sin(t*.5+i*2)*6+k*10,-14-k*46,4+k*9,3+k*6,'#c8ccd0');
        }
        c.restore();return;
      }
      if(this.presentation.lighting){
        const glow=c.createRadialGradient(0,-16,2,0,-16,87);
        glow.addColorStop(0,'#ffbe4384');glow.addColorStop(1,'#ff9c1600');
        fill(c,-90,-108,180,180,glow);
        this.lampLight(c,0,-19,1.6,0,this.lampStrength(state.minutes),false);
      }
      for(let i=-2;i<=2;i++){
        const h=Math.round((52-10*Math.abs(i)+6*Math.sin(t*1.8+i*3)));
        for(let j=0;j<h;j+=4){
          const u=j/h,w=2*Math.round((1-u)*5),dx=2*Math.round(i*4+Math.sin(t+i+u*5)*u*3);
          fill(c,dx-w,-j-9,w*2+2,5,u>.55?'#f2762d':'#ffa52b');
          if(w>3)fill(c,dx-w+3,-j-9,w*2-4,4,u>.23?'#ffcf56':'#fff8b2');
        }
      }
      for(let i=0;i<6;i++){
        const q=(t*.28+i*.19)%1;
        fill(c,Math.sin(i*2+q*4)*17+q*13,-20-q*70,3,4,q<.64?'#ffd275':'#de773f');
      }
      c.restore();
    }
    companionEffects(c,actors) {
      for(const p of actors){
        const a=p.strike;
        if(!a||!this.art['effect_'+p.id]||a.age<a.launch||a.age>a.hitAt+.18)continue;
        const target=a.end||a.target,src=project(this.bView,p.x,p.y),dst=project(this.bView,target.x,target.y);
        const scale=src.scale,t=clamp((a.age-a.launch)/(a.hitAt-a.launch),0,1);
        const startX=src.x+Math.sign(a.dx)*Math.min(26*scale,Math.abs(dst.x-src.x)*.35),startY=src.y-41*scale;
        const dx=(dst.x-startX)/scale,dy=(dst.y-22*dst.scale-startY)/scale;
        c.save();c.translate(startX,startY);c.scale(scale,scale);
        c.globalAlpha=1-clamp((a.age-a.hitAt)/.18,0,1);
        const col=t<.36?0:t<1?1:a.age<a.hitAt+.09?2:3;
        const arc=p.id==='bard'&&!this.reducedMotion?30*Math.sin(Math.PI*t):0;
        const size=t<1?{sebastian:46,meyrin:34,bard:29,tanaka:76,snake:68}[p.id]:
          {sebastian:70,meyrin:38,bard:104,tanaka:72,snake:52}[p.id];
        c.translate(dx*t,dy*t-arc);
        if(t<1)c.rotate(Math.atan2(dy,dx));
        this.anchoredPose(c,'effect_'+p.id,4,1,col,0,0,size/256,128,128);
        c.restore();
      }
    }
    edgeFocus(c,visual,player,npcs){
      const level=this.presentation.edgeBlur;
      if(this.presentation.quality==='low'||level==='off'){this.focusCompositor?.visible(false);return;}
      const w=this.canvas.width,h=this.canvas.height,strong=level==='strong';
      if(w<32||h<32){this.focusCompositor?.visible(false);return;}
      if(this.focusCompositor===undefined){
        const touch=window.matchMedia?.('(pointer: coarse)')?.matches;
        this.focusCompositor=touch?null:window.EdgeFocusCompositor?.create(this.canvas)||null;
      }
      if(this.focusCompositor){
        const started=this.measurePerformance?performance.now():0,holes=[],shift=c.getTransform();
        const protect=(x,y,rx,ry)=>{
          x+=shift.e||0;y+=shift.f||0;
          if(x+rx>0&&y+ry>0&&x-rx<w&&y-ry<h)holes.push({x,y,rx,ry});
        };
        const actor=p=>{const q=project(this.bView,p.x,p.y),z=Math.max(.82,q.scale);protect(q.x,q.y-42*z,86*z,105*z);};
        actor(player); // 사용인·손님도 가장자리에서는 함께 흐려진다
        for(const e of visual.enemies||[])if(!e.dead&&e.hp>0)actor(e);
        if(this.interactionTarget&&this.interactionTarget.kind!=='npc'&&this.interactionTarget.type!=='npc')actor(this.interactionTarget);   // 말 걸 사람도 흐림에서 빼지 않는다
        if(this.focusPlot)protect(this.focusPlot.x,this.focusPlot.y,64*this.focusPlot.scale,62*this.focusPlot.scale);
        for(const q of this.focusMarks)protect(q.x,q.y,35,35);
        this.focusCompositor.visible(true);
        this.focusCompositor.update({width:w,height:h,level,holes});
        if(this.measurePerformance){const t=this.focusTimings||(this.focusTimings={});t.capture=0;t.mask=performance.now()-started;t.compose=0;}
        return;
      }
      const key=w+'x'+h+level;
      if(this.focusCache?.key!==key){
        const factor=strong?8:4,small=canvas(Math.ceil(w/factor),Math.ceil(h/factor));
        const mask=canvas(small.width,small.height),hole=canvas(96,96);
        const m=mask.getContext('2d'),a=hole.getContext('2d'),d=small.getContext('2d');
        d.imageSmoothingEnabled=true;d.imageSmoothingQuality='low';
        m.scale(mask.width,mask.height);
        const fade=m.createRadialGradient(.5,.51,0,.5,.51,.62),clear=a.createRadialGradient(48,48,0,48,48,48);
        if(!fade||!clear)return;
        fade.addColorStop(0,'transparent');
        fade.addColorStop(strong?.43:.53,'transparent');
        fade.addColorStop(.72,strong?'rgba(0,0,0,.62)':'rgba(0,0,0,.32)');
        fade.addColorStop(.91,strong?'rgba(0,0,0,.98)':'rgba(0,0,0,.87)');
        fade.addColorStop(1,'black');m.fillStyle=fade;m.fillRect(0,0,1,1);
        const ends=m.createLinearGradient(0,0,0,1);
        ends.addColorStop(0,strong?'#000e':'#000a');ends.addColorStop(strong?.26:.19,'transparent');
        ends.addColorStop(strong?.78:.84,'transparent');ends.addColorStop(1,strong?'#000d':'#0009');
        m.fillStyle=ends;m.fillRect(0,0,1,1);
        clear.addColorStop(0,'#000');clear.addColorStop(.70,'#000');clear.addColorStop(1,'transparent');
        a.fillStyle=clear;a.fillRect(0,0,96,96);
        this.focusCache={key,small,mask,hole,context:d};
      }
      const {small,mask,hole,context:d}=this.focusCache;
      const measure=this.measurePerformance,started=measure?performance.now():0;
      // The alpha:false world fully replaces the old masked frame with ordinary
      // source-over. Reuse the surfaces without retaining previous-frame pixels.
      d.save();d.globalCompositeOperation='source-over';d.drawImage(this.canvas,0,0,small.width,small.height);
      const sampled=measure?performance.now():0;
      d.globalCompositeOperation='destination-in';d.drawImage(mask,0,0);
      d.globalCompositeOperation='destination-out';d.scale(small.width/w,small.height/h);
      const protect=(x,y,rx,ry)=>{
        if(x+rx>0&&y+ry>0&&x-rx<w&&y-ry<h)d.drawImage(hole,x-rx,y-ry,rx*2,ry*2);
      };
      const actor=p=>{
        const q=project(this.bView,p.x,p.y),z=Math.max(.82,q.scale);
        protect(q.x,q.y-42*z,86*z,105*z);
      };
      actor(player); // 사용인·손님도 가장자리에서는 함께 흐려진다
      for(const e of visual.enemies||[])if(!e.dead&&e.hp>0)actor(e);
      if(this.interactionTarget)actor(this.interactionTarget);
      if(this.focusPlot)protect(this.focusPlot.x,this.focusPlot.y,64*this.focusPlot.scale,62*this.focusPlot.scale);
      for(const q of this.focusMarks)protect(q.x,q.y,35,35);
      d.restore();
      const masked=measure?performance.now():0;
      c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.globalAlpha=strong ? .82 : .64;c.drawImage(small,0,0,w,h);c.restore();
      if(measure){const t=this.focusTimings||(this.focusTimings={});t.capture=sampled-started;t.mask=masked-sampled;t.compose=performance.now()-masked;}
    }
    focusForeground(c){
      const fx=this.focusCompositor;
      if(!fx?.isVisible)return c;
      const transform=c.getTransform(),d=fx.ctx;
      c.restore();
      d.setTransform(1,0,0,1,0,0);d.clearRect(0,0,this.width,this.height);
      d.globalAlpha=1;d.globalCompositeOperation='source-over';d.imageSmoothingEnabled=false;
      d.save();d.setTransform(transform);
      return d;
    }
    plotTarget(c, target) {
      // Reproject a stationary cursor after camera easing. WASD/C/X still use
      // the player's front tile and the original neutral brackets.
      if (target.pointer) {
        const cursor = unproject(this.bView, target.pointer.x - (this.iActive ? 0 : this.bShiftX || 0),
          target.pointer.y - (this.iActive ? 0 : this.bShiftY || 0));
        if (!cursor) return;
        const tx = Math.floor(cursor.x / T), ty = Math.floor(cursor.y / T);
        let plot = this.model.activePlots(this.lastState).find(q => q.x === tx && q.y === ty && (q.tilled || q.crop || !q.land));
        if (!plot && this.model.MAPS[this.lastState.mapId]?.farm && window.GardenLand?.tillable(this.lastState, tx, ty).ok) plot = { x: tx, y: ty, land: true };
        if (!plot || !this.model.canReachPlot(this.lastState,plot)) return;
        target = { x: (tx + .5) * T, y: (ty + .5) * T, pointer: target.pointer, plot };
      }
      const x = Math.floor(target.x / T) * T, y = Math.floor(target.y / T) * T;
      this.focusPlot=project(this.bView,x+T/2,y+T/2);
      const pts = [[x + 2, y + 2], [x + T - 2, y + 2], [x + T - 2, y + T - 2], [x + 2, y + T - 2]].map(([xx, yy]) => project(this.bView, xx, yy));
      // Corner brackets keep the crop and the soil visible.
      const ripe = target.plot?.crop && target.plot.growth >= this.model.CROPS[target.plot.crop].days;
      const tint = target.pointer ? ripe ? '#ffea78' : '#9bf7e2' : '#fff8cb';
      c.save();
      const s = this.lastState;
      if (s.player.held === 'hoe' && (s.upgrades.hoe || s.upgrades.wideHoe)) {
        for (const cell of this.model.hoeArea(s, target.plot).slice(1)) {
          const tx = cell.x * T, ty = cell.y * T;
          const corners = [[3,3],[T-3,3],[T-3,T-3],[3,T-3]].map(([dx,dy]) => project(this.bView, tx + dx, ty + dy));
          polygon(c,corners,tint+'38');c.closePath();
          c.strokeStyle='#204a3baa';c.lineWidth=3;c.stroke();
          c.strokeStyle=tint+'dc';c.lineWidth=1.5;c.stroke();
        }
      }
      polygon(c,pts,tint+(target.pointer?'33':'12'));c.lineJoin='round';
      c.beginPath();
      for(let i=0;i<4;i++){
        const a=pts[(i+3)%4],p=pts[i],b=pts[(i+1)%4];
        c.moveTo(p.x+(a.x-p.x)*.27,p.y+(a.y-p.y)*.27);
        c.lineTo(p.x,p.y);c.lineTo(p.x+(b.x-p.x)*.27,p.y+(b.y-p.y)*.27);
      }
      c.strokeStyle=target.pointer&&!ripe?'#165e4dd9':'#785627cc';c.lineWidth=target.pointer?5:4.4;c.stroke();
      c.strokeStyle=tint;c.lineWidth=target.pointer?3:2.4;c.stroke();c.restore();
    }
    cropMark(c, p, state){
      const ripe = p.growth >= this.model.CROPS[p.crop].days;
      if (!ripe && (p.watered || state.weather==='rain')) return;
      if(Math.abs(p.x+.5-state.player.x/T)>3.7||Math.abs(p.y+.5-state.player.y/T)>3.5)return;
      const x=p.x*T+37,y=p.y*T+8;
      this.focusMarks.push(project(this.bView,x,y));
      if(ripe){
        fill(c,x-3,y-1,10,4,'#b77a27');fill(c,x,y-4,4,10,'#b77a27');
        fill(c,x-4,y-2,10,3,'#ffed78');fill(c,x-1,y-5,3,10,'#ffed78');fill(c,x-1,y-2,3,3,'#fffee8');
      }else{
        fill(c,x-2,y-5,4,3,'#f1faff');fill(c,x-4,y-2,8,8,'#f1faff');fill(c,x-5,y,10,5,'#f1faff');
        fill(c,x-1,y-3,2,8,'#3088b0');fill(c,x-3,y,6,5,'#3287ba');fill(c,x-2,y-1,4,4,'#46bef1');fill(c,x-2,y+1,2,2,'#aff7ff');
      }
    }
    drawCrop(c,p,state,marks){
      const days=this.model.CROPS[p.crop]?.days||3,growth=clamp(p.growth||0,0,days);
      const key=p.crop+':'+growth+':'+!!this.art.kitchenGoods+':'+!!this.art['crop_'+p.crop]+':'+!!this.art.tools;
      const base=this.cropBaseOffset(p);
      let img=this.bCropCache.get(key);
      if(!img){
        img=canvas(64,64);const d=img.getContext('2d');d.translate(8,48-base);
        const baking=this.bakingGround;this.bakingGround=true;
        try{super.plotCrop(d,{...p,x:0,y:0,growth},state);}finally{this.bakingGround=baking;}
        this.cacheCanvas(this.bCropCache,key,img,384,8);
      }
      const x=(p.x+.5)*T,y=p.y*T+base,q=project(this.bView,x,y);
      c.drawImage(img,q.x-32*q.scale,q.y-48*q.scale,64*q.scale,64*q.scale);
      if(marks&&Math.abs(p.x+.5-state.player.x/T)<=3.7&&Math.abs(p.y+.5-state.player.y/T)<=3.5)
        this.billboard(c,x,y,()=>this.cropMark(c,p,state));
    }
    draw(state, visual = {}) {
      const map = this.model.MAPS[state.mapId] || this.model.MAPS.garden;
      if (map.interior) { this.bOutdoor = false; this.bView = null; super.draw(state, visual); return; }
      const measuring=this.measurePerformance,frameStart=measuring?performance.now():0;
      this.bLamps.length=0;
      this.bOutdoor = true; this.lastState = state; this.interactionTarget = visual.interactionTarget || null; this.shippingOpen = !!visual.shippingOpen;
      const time = visual.time || performance.now(); this.time = time; this.bLabels.length = 0; this.focusPlot=null;this.focusMarks.length=0;
      window.GardenChop?.sync(state);
      this.worldWidth = map.w * T; this.worldHeight = map.h * T; this.viewFor(map, state, visual);
      let c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
      this.woodland(c, map);
      this.bShiftX = Math.sin(time * .079) * (visual.shake || 0);
      this.bShiftY = Math.cos(time * .061) * (visual.shake || 0);
      c.save(); if (visual.shake) c.translate(this.bShiftX, this.bShiftY);
      const floorStart=measuring?performance.now():0;
      this.groundUnderlay(c, map);
      const ground = this.ground(map), pond = this.bPonds.get(ground);
      this.floorImage(c, ground, map);
      if(pond)this.drawPond(c,pond,time,map.id==='garden');
      if (map.id === 'garden' || map.farm) this.floorImage(c, this.updatePlotGround(map, state), map);
      this.clearingLight(c, map, state);
      if(map.id==='forecourt')this.forecourtEdges(c,map);
      this.borderCanopy(c,map);
      const sceneStart=measuring?performance.now():0;
      const scene = this.scene(map);
      const shadows=this.sceneShadows(map,scene);
      for(const item of shadows)this.gardenFoot(c,item);
      if (this.presentation.quality !== 'low' && this.presentation.lighting) {
        const {dx: horizontal,dy: vertical,dusk} = this.sunBearing(state);
        const length = this.presentation.perspective ? 1 : .62 + .2*dusk;   // 탑뷰에서도 그림자가 또렷하게
        const dx = horizontal*length, dy = vertical*length;
        c.save();
        // Projected shadows end at the retaining wall, even when a low
        // camera sees beyond the map edge.
        const v = this.bView;
        c.beginPath();
        for (const [xx, yy] of [[0, 0], [this.worldWidth, 0], [this.worldWidth, this.worldHeight], [0, this.worldHeight]]) {
          const p = project(v, xx, yy); c.lineTo(p.x, p.y);
        }
        c.closePath(); c.clip();
        if (state.weather === 'rain' || state.minutes >= 1080) c.globalAlpha = .48 + .52*dusk;
        if(!this.presentation.perspective)c.globalAlpha*=.85;
        for (const item of shadows) this.shadow(c, item, dx, dy);
        for (const item of window.GardenContent?.worldShadows?.(state, map) || []) item.actor ? this.actorShade(c, item, dx, dy) : this.shadow(c, item, dx, dy);
        this.actorShade(c, state.player, dx, dy);
        for (const actor of visual.entities || []) this.actorShade(c, actor, dx, dy);
        for (const enemy of visual.enemies || []) if (!enemy.dead && enemy.hp > 0) this.actorShade(c, enemy, dx, dy);
        c.restore();
      }
      // Ground overlays preserve the same cells/radii used by game logic.
      if (visual.target && Number.isFinite(visual.target.x)) this.plotTarget(c, visual.target);
      if (this.interactionTarget && !['plot', 'portal'].includes(this.interactionTarget.kind)) {
        const t = this.interactionTarget; this.billboard(c, t.x, t.y, () => this.interactionMarker(c, t), true);
      }
      const layers = [];
      const cropPlots = map.id === 'garden' ? state.plots : map.farm ? (state.landPlots || []) : null;
      if (cropPlots) for (const p of cropPlots) if (p.crop && p.tilled && this.visible((p.x+.5)*T,(p.y+.5)*T,T)) layers.push({ y: p.y * T + this.cropBaseOffset(p), draw: () => this.drawCrop(c,p,state,visual.cropMarks) });
      for(const o of map.objects||[])if(o.kind==='orchard'&&this.visibleSprite(o.x*T,o.y*T,320))layers.push({y:o.y*T,draw:()=>this.orchardTree(c,o,state)});   // 1-6: 개간지에 심은 나무도
      if(map.id==='garden'){
        const annex=!!state.quests?.gardenExtension;
        for(const [x,y,text,kind,muted] of [
          [18.87,18.25,annex?'확장 밭':'확장 예정지','vegetables',!annex],
          [31.85,14.05,'화단','flowers',false],[17.42,33.4,'과수원','trees',false]
        ])layers.push({y:y*T,draw:()=>this.gardenSign(c,x,y,text,kind,muted)});
      }
      for (const o of map.objects || []) {
        // The workshop sprite includes the counter. Keep the interaction prompt.
        if (map.id==='garden' && o.kind==='workbench' && this.bArt.pavilions) continue;
        if (o.kind === 'npc' || o.kind === 'shop' || o.kind === 'greenhouse' || o.kind === 'inspect' || o.kind === 'orchard') continue;
        if (o.kind === 'gather' && (state.gathered?.[map.id + ':' + o.id] || state.gathered?.[o.id] || state.flags?.['gather_' + o.id] === state.day)) continue;
        if(!this.visible(o.x*T,o.y*T))continue;
        layers.push({ y: o.y * T, draw: () => this.billboard(c, o.x * T, o.y * T, () => super.object(c, o, map, state, time)) });
      }
      if (map.id==='forecourt') {
        const coach=window.GardenContent?.coachAt?.(state,visual.minute);
        if (coach) {
          const x=coach.x*T, y=coach.y*T;
          layers.push({y,draw:()=>this.billboard(c,x,y,()=>drawCoach(c,coach))});
        }
      }
      if(map.id==='camp'){
        const x=18*T,y=12.5*T;
        layers.push({y,draw:()=>this.billboard(c,x,y,()=>this.campHearth(c,x,y,time,state))});
      }
      const npcs = visual.entities ?? (map.objects || []).filter(o => o.kind === 'npc').map(o => ({ ...o, x: o.x * T, y: o.y * T, type: 'npc' }));
      for (const p of npcs) if(this.visibleSprite(p.x,p.y,220))layers.push({ y: p.y, draw: () => this.billboard(c, p.x, p.y, () => super.person(c, p, time, state)) });
      for (const e of visual.enemies || []) if (!e.dead && e.hp > 0&&this.visibleSprite(e.x,e.y,260)) layers.push({ y: e.y, draw: () => this.billboard(c, e.x, e.y, () => super.enemy(c, e, time)) });
      const player = { ...state.player, id: 'finnian', type: 'player', moving: visual.moving || state.player.moving, running: !!visual.running, walkTime: visual.walkTime, attackT: visual.attackT || state.player.attackT };
      layers.push({ y: player.y, draw: () => this.billboard(c, player.x, player.y, () => super.person(c, player, time, state)) });
      for (const l of window.GardenContent?.worldLayers?.(state, map) || []) if (this.visible(l.x, l.y, 260)) layers.push({ y: l.y, draw: () => this.billboard(c, l.x, l.y, () => l.draw(c,this)) });
      this.drawDepthLayers(c,scene,layers,state,map);
      if(map.id==='forecourt')this.forecourtRoof(c);
      this.forestApron(c,map);
      this.companionEffects(c,npcs);
      // 폐허의 돌계단처럼 그림으로 그리는 출입구는 세상의 물건이므로 햇빛·밤빛을 입히기 전에 그린다(전에는 밤에도 혼자 밝았다).
      for (const p of map.portals || []) if (p.stairs) this.billboard(c, (p.x + p.w / 2) * T, (p.y + p.h / 2) * T, () => super.portal(c,p,map,time), false);
      this.sunlight(c, state);
      this.colorBalance(c);
      // 초점 효과에서 전경을 투명 캔버스로 분리하기 전에 배경과 직접 합성한다.
      if (state.minutes >= 420 || state.weather === 'rain' || !this.presentation.lighting || this.presentation.quality === 'low') {
        c.save();c.setTransform(1,0,0,1,0,0);this.nightTint(c,state);c.restore();
      }
      this.drawLampGlows(c);
      const focusStart=measuring?performance.now():0;
      this.edgeFocus(c,visual,player,npcs);
      c=this.focusForeground(c);
      const otherStart=measuring?performance.now():0;
      for (const e of visual.effects || []) if ((e.kind === 'warning' || e.kind === 'shockwave') && this.effectVisible(e)) this.billboard(c, e.x, e.y, () => super.effect(c, e, time), true);
      for (const p of map.portals || []) {
        if (p.stairs) continue;
        const x = (p.x + p.w / 2) * T, y = (p.y + p.h / 2) * T;
        this.billboard(c, x, y, () => {
          super.portal(c,p,map,time);
          if (p.id === 'frontEntry' && this.interactionTarget?.to !== p.to) this.label(c,x,y-26,'대현관 ↓','#f6e7c0');
        }, false);
      }
      for (const e of visual.effects || []) if (e.kind!=='warning'&&e.kind!=='shockwave'&&this.effectVisible(e)) this.billboard(c, e.x || 0, e.y || 0, () => super.effect(c, e, time));
      if (this.interactionTarget && (['shop', 'greenhouse', 'inspect', 'orchard'].includes(this.interactionTarget.kind) || (map.id==='garden' && this.bArt.pavilions && this.interactionTarget.kind==='workbench'))) {
        const t = this.interactionTarget; this.billboard(c, t.x, t.y, () => this.label(c, t.x, t.y - 65, 'X · ' + (t.label || ''), '#fff0c4'));
      }
      c.restore();
      if(state.weather==='rain')this.rainFx(c,time);
      this.drawLabels(c, state);
      if(measuring){
        const t=this.frameTimings||(this.frameTimings={});
        t.floor=sceneStart-floorStart;t.scene=focusStart-sceneStart;t.focus=otherStart-focusStart;
        t.total=performance.now()-frameStart;t.other=Math.max(0,t.total-t.floor-t.scene-t.focus);
      }
    }
    drawMini(target, state) {
      if (!target || this.model.MAPS[state.mapId]?.interior) return super.drawMini(target, state);
      const c = target.getContext('2d'), map = this.model.MAPS[state.mapId], sc = Math.min(target.width / (map.w * T), target.height / (map.h * T));
      c.clearRect(0, 0, target.width, target.height);c.save();
      c.translate((target.width-map.w*T*sc)/2,(target.height-map.h*T*sc)/2);
      const ground=this.ground(map), pond=this.bPonds.get(ground);
      c.drawImage(ground, 0, 0, map.w * T * sc, map.h * T * sc);
      if(pond)c.drawImage(pond.image,pond.x*sc,pond.y*sc,pond.w*sc,pond.h*sc);
      for (const o of map.solids) if (['mansion', 'shed', 'greenhouse', 'tent', 'tree', 'orchardTree', 'gardenBench', 'teaTable', 'birdbath', 'ranch'].includes(o.kind)) fill(c, o.x * T * sc, o.y * T * sc, Math.max(1, o.w * T * sc), Math.max(1, o.h * T * sc), ['tree', 'orchardTree'].includes(o.kind) ? '#598d7c' : '#9c9d89');
      if (map.farm) for (const p of state.landPlots || []) if (p.tilled || p.crop) fill(c, p.x * T * sc, p.y * T * sc, T * sc, T * sc, p.crop ? '#7fa55a' : '#95664c');
      if (map.id === 'garden'){
        for (const p of state.plots) fill(c, p.x * T * sc, p.y * T * sc, T * sc, T * sc, p.crop ? p.zone==='flowers'?'#da9bb1':'#7fa55a' : p.tilled ? '#95664c' : p.zone==='flowers'?'#cdb49d':'#c59c76');
        for(const tree of state.orchard||[]){
          const x=tree.x*T*sc,y=tree.y*T*sc;
          if(tree.tree){oval(c,x,y,2.5,2.8,'#537b51');oval(c,x,y-1.1,1.8,1.5,this.model.TREES?.[tree.tree]?.fruitColors?.[1]||(tree.tree==='pear'?'#dfc766':'#d78867'));}
          else fill(c,x-1,y-1,2,2,'#a98e62');
        }
      }
      for (const p of map.portals) fill(c, (p.x + p.w / 2) * T * sc - 2, (p.y + p.h / 2) * T * sc - 2, 4, 4, '#d29f73');
      oval(c, state.player.x * sc, state.player.y * sc, 4, 4, '#334d4d'); oval(c, state.player.x * sc, state.player.y * sc, 2.5, 2.5, '#fff3c4');
      c.restore();
    }
  }
  // A pure projection contract also makes grid registration testable without a browser.
  window.GardenProjectionB = { project, unproject };
  window.WorldRenderer = GardenRendererB;
})();

