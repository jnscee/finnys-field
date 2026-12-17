/* Phantomhive Garden · original canvas world renderer */
(function () {
  'use strict';
  const T = 48;
  // Standing height, head scale and shoulder line. Match Finnian's cheek
  // width (~15 world pixels) without treating hats or curls as the face.
  const actorFit = {
    finnian:[74,1], sebastian:[82,.94,.34], ciel:[66,1.05,.34],
    meyrin:[75,1,.37], bard:[80,.90,.35], tanaka:[66,.86,.36],
    snake:[80,1.08,.30], grey:[71,1,.36], lizzy:[68,1.26,.31],
    frances:[78,1.12,.30], soma:[78,1.14,.30], agni:[83,1.24,.29],
    phipps:[81,1.13,.29], nina:[76,1.22,.29], lau:[78,1,.32], edward:[78,1,.32]
  };
  // 시트, 첫 번째 칸, 그림 수, 표시 너비(월드 픽셀). 같은 채집물은 타격 후에도 그림을 유지한다.
  const debrisFrames = {
    weed:['debris',0,4,35], stone:['debris',4,4,39], branch:['debris',8,4,39], log:['debris',12,4,62],
    fern:['forestDebris',0,2,37], herbp:['forestDebris',2,2,34], shroom:['forestDebris',4,2,34],
    berry:['forestDebris',6,2,43], rock:['forestDebris',8,4,51], ore:['forestDebris',12,4,51]
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const noise = (x, y, salt = 0) => { let n = Math.imul((x | 0) + 374761393, 668265263) ^ Math.imul((y | 0) + salt * 73, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
  const PAL = {
    grass: ['#729a4a', '#779e4e', '#7da251', '#72994a', '#7a9f4c'],
    darkGrass: ['#425f43', '#456348', '#48664a', '#4a694a'],
    path: '#c3ad78', pathLight: '#d6c18c', pathDark: '#a28c5d',
    outline: '#273a35', gold: '#e8c273', cream: '#fff1cd'
  };
  function rect(c, x, y, w, h, color) { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function ellipse(c, x, y, rx, ry, color) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }
  function poly(c, points, fill, stroke, width = 2) { c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); } }
  function line(c, x1, y1, x2, y2, color, w = 2) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function shadow(c, x, y, rx = 18, ry = 8) { ellipse(c, x, y + 3, rx, ry, window.FinnyDesktop?'#1b302c42':'#1b28325a'); }
  function roundRect(c, x, y, w, h, r, fill, stroke) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } }

  const HELD_ITEMS={"w_rake":[0,0,90,196,45,157],"w_club":[92,0,54,201,26,160],"w_spade":[148,0,60,202,30,162],"w_pestle":[210,0,69,186,34,149],"w_cane":[281,0,39,202,19,161],"w_shears":[322,0,38,202,19,161],"w_scythe":[362,0,95,196,10,157],"hoe":[459,0,74,207,10,166],"water":[535,0,141,104,40,6],"fishing_rod":[678,0,41,210,18,168],"seed":[721,0,99,98,48,5],"milk_pail":[822,0,114,144,56,8],"shears":[938,0,56,146,27,116],"animal_brush":[0,212,137,95,68,5],"animal_medicine":[139,212,80,127,40,7]};
const HELD_SHORT=new Set(['water','seed','milk_pail','animal_brush','animal_medicine']);
const HOLD_FIST=[[[111,141],[109,138],[110,138],[110,137]],[[93,153],[96,151],[93,153],[93,153]],[[91,122],[93,122],[91,122],[87,123]],[[153,129],[154,129],[154,129],[155,129]]];
class WorldRenderer {
    constructor(canvas, model, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.model = model || window.FarmModel;
      this.camera = { x: 0, y: 0 };
      this.scale = 1;
      this.width = 1280;
      this.height = 800;
      this.cache = new Map();
      this.art = {};
      this.spriteBounds = new Map();
      this.inkedSprites = new WeakMap();
      this.soilTiles = new Map();
      this.miniCache = new Map();
      this.labelCache = new Map();
      this.artLoads = {};
      const files = {debris:'garden-debris.webp',kitchenGoods:'kitchen-goods.webp',poachers:'poachers.webp',intruders:'intruders.webp',tools:'tools-items.webp',goods:'estate-goods.webp',props:'props-v6.webp'};
      for(const id of ['finnian','sebastian','meyrin','bard','tanaka','snake','ciel'])files['walk_'+id]='walk-'+id+'.webp';
      // 손님 걷기 그림(약 2.3MB)은 처음 화면에 나타날 때 받는다(모바일 첫 접속 부담 줄이기).
      this.lazyWalk = {};
      for(const id of ['lizzy','frances','soma','agni','phipps','grey','nina','lau','edward'])this.lazyWalk['walk_'+id]='walk-'+id+'.webp';
      for(const id of ['sebastian','meyrin','bard','tanaka','snake'])
        for(const mode of ['attack','effect'])files[mode+'_'+id]=mode+'-'+id+'.webp';
      files.stumps='garden-stumps.webp';
      files.work='finnian-work.webp';
      files.workVertical='finnian-work-vertical.webp';
      // 계절 작물 시트(2×2): 수확물·씨앗 봉투·성장 중·수확 가능
      for(const id of Object.keys(this.model.CROPS||{})){
        const sheet=window.GardenContent?.ART?.[id];
        files['crop_'+id]=(sheet?.sheet&&sheet.file)||(id==='white_strawberry'?'white-strawberry.webp':'crop-'+id+'.webp');
      }
      const loadSheet = ([key,file]) => {
        return this.artLoads[key] ??= new Promise(resolve => {
          const img = new Image();
          img.onload = () => { this.art[key]=img; this.cache.delete(key); resolve(true); };
          img.onerror = () => resolve(false);
          img.src = 'assets/'+file+'?v=10';
        });
      };
      this.loadSheet = loadSheet;
      this.prepareForage = id => Promise.all([
        loadSheet(['forestDebris','forest-debris.webp']),
        id==='deepwoods' && loadSheet(['forestGoods','garden-goods.webp'])
      ]);
      const combat = [['attack_finnian','attack-finnian.webp']];
      for (const entry of Object.entries(files)) {
        if (options.deferMaps && /^(intruders|poachers|attack_|effect_)/.test(entry[0])) combat.push(entry);
        else loadSheet(entry);
      }
      this.prepareCombat = () => this.combatReady ??= Promise.all(combat.map(loadSheet));
      this.ready = Promise.all(Object.values(this.artLoads)).then(() => {
        // Crop and rasterize once at startup, not when a direction is first used.
        for(const key of Object.keys(this.art))if(key.startsWith('crop_'))for(let i=2;i<4;i++)this.atlasFrame(key,2,2,i);
        for(const [key,cols,rows] of [['debris',4,4],['intruders',3,1],['tools',4,3],['goods',3,3],['props',2,2]]){
          if(this.art[key])for(let i=0;i<cols*rows;i++)this.atlasFrame(key,cols,rows,i);
        }
        for(let mask=0;mask<16;mask++)for(let wet=0;wet<2;wet++)for(let variant=0;variant<2;variant++)this.soilTile(mask,wet,variant);
      });
      this.lastMap = null;
      this.lastState = null;
      this.resize();
      this._resize = () => this.resize();
      window.addEventListener('resize', this._resize);
    }
    // Map canvases are much larger than icons. Evict old entries on insert
    // only; never discard the one map currently needed for drawing.
    cachedCanvas(cache,key){
      const image=cache.get(key);
      if(image){cache.delete(key);cache.set(key,image);}
      return image;
    }
    cacheCanvas(cache,key,image,limit,megabytes){
      cache.set(key,image);
      const budget=megabytes*1024*1024/(this.presentation?.quality==='low'?2:1);
      let bytes=0;
      for(const item of cache.values())bytes+=item.width*item.height*4;
      while(cache.size>1 && (cache.size>limit || bytes>budget)){
        const oldest=cache.keys().next().value, item=cache.get(oldest);
        bytes-=item.width*item.height*4;
        cache.delete(oldest);
      }
      return image;
    }
    resize() {
      const box = this.canvas.getBoundingClientRect();
      const w = box.width || window.innerWidth, h = box.height || window.innerHeight;
      // Use the available CSS pixels, which already include OS and browser
      // scaling. Keep one scale for both axes and leave the user's zoom alone.
      const game = this.canvas.closest('#game');
      const scale = game ? clamp(Math.round(16 * Math.min(w / 1920, h / 1080)) / 16, 1, 2) : 1;
      if (game && this.displayScale !== scale) game.style.setProperty('--display-scale', String(scale));
      this.displayScale = scale;
      this.width = Math.max(1, w / scale);
      this.height = Math.max(1, h / scale);
      this.dpr = 1;
      // Resizing a canvas clears it, even when the dimensions did not change.
      const width=Math.round(this.width*this.dpr), height=Math.round(this.height*this.dpr);
      if(this.canvas.width!==width)this.canvas.width=width;
      if(this.canvas.height!==height)this.canvas.height=height;
      this.ctx.imageSmoothingEnabled = false;
      this.ctx.imageSmoothingQuality = 'low';
      this.labelCache.clear();
      // Keep 2px terrain pixels on an integer display grid at normal desktop size.
      this.scale = this.width < 600 ? 0.875 : 1;
    }
    worldToScreen(x, y) { return { x: (x - this.camera.x) * this.scale, y: (y - this.camera.y) * this.scale }; }
    canvasPoint(clientX, clientY) {
      const box = this.canvas.getBoundingClientRect();
      return { x: (clientX - box.left) * this.width / (box.width || 1),
        y: (clientY - box.top) * this.height / (box.height || 1) };
    }
    screenToWorld(clientX, clientY) {
      const p = this.canvasPoint(clientX, clientY);
      return { x: p.x / this.scale + this.camera.x, y: p.y / this.scale + this.camera.y };
    }
    destroy() { window.removeEventListener('resize', this._resize); }

    background(map) {
      if (this.cache.has(map.id)) return this.cache.get(map.id);
      const canvas = document.createElement('canvas');
      canvas.width = map.w * T; canvas.height = map.h * T;
      const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false;
      if (map.interior) this.drawHallFloor(c, map);
      else this.drawGround(c, map);
      if(map.id==='garden')this.farmBed(c);
      this.cache.set(map.id, canvas);
      return canvas;
    }
    drawGround(c, map) {
      const dark = map.id === 'woods' || map.id === 'camp' || !!map.wild;
      const colors = dark ? PAL.darkGrass : PAL.grass;
      for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
        const n = noise(x, y, 8);
        rect(c, x * T, y * T, T, T, colors[Math.floor(n * colors.length)]);
        for (let i = 0; i < 7; i++) {
          const xx = x * T + 3 + noise(x * 19 + i, y, 31) * 41;
          const yy = y * T + 4 + noise(x, y * 11 + i, 7) * 38;
          if (i < 4) {
            rect(c, xx, yy, 2, 4, dark ? '#73826459' : '#a2bc6c80');
            rect(c, xx - 2, yy - 1, 2, 3, dark ? '#263f3e50' : '#52723e50');
          } else rect(c, xx, yy, 4, 2, dark ? '#364f3d90' : '#63864175');
        }
      }
      if (map.id === 'garden') {
        this.path(c, [{x:20,y:6},{x:20,y:9},{x:7,y:9}], 1.7);
        this.path(c, [{x:7,y:9},{x:38,y:9}], 1.6);
        this.path(c, [{x:20,y:9},{x:20,y:18},{x:31,y:18}], 1.6);
        this.path(c, [{x:7,y:9},{x:7,y:18},{x:17.8,y:18}], 1.4);
        this.path(c, [{x:20,y:18},{x:20,y:24},{x:11,y:24}], 1.1);
        // A soft, darker border makes the kitchen garden feel established.
        rect(c, 8.6*T, 10.6*T, 8.8*T, 5.8*T, '#586b3a');
        rect(c, 8.8*T, 10.8*T, 8.4*T, 5.4*T, '#c3b17b');
        rect(c, 8.94*T, 10.94*T, 8.12*T, 5.12*T, '#816a42');
        this.fence(c, 8.45*T, 10.45*T, 9.25*T, false);
        this.fence(c, 8.45*T, 16.55*T, 9.25*T, false);
        this.flowerbed(c, 11*T, 6.4*T, 5*T, 29, '#eec5a1');
        this.flowerbed(c, 23.5*T, 6.4*T, 5*T, 29, '#c5aad2');
        this.flowerbed(c, 4.5*T, 18.9*T, 2.4*T, 40, '#e4c55c');
        this.flowerbed(c, 22*T, 21.6*T, 4.8*T, 35, '#cc8c94');
        for (let i=0;i<20;i++) { const x=(4+noise(i,7)*31)*T,y=(21+noise(i,22)*4.5)*T; this.flower(c,x,y,i%3 ? '#ecd795':'#dfada9',0.8); }
        // Manor courtyard paving.
        for (let y=7; y<9; y++) for(let x=15; x<26; x++) {
          rect(c,x*T+3,y*T+3,T-6,T-6,['#bbbd9c','#c6c5a4','#b8ba97'][(x+y)%3]);
          rect(c,x*T+4,y*T+4,T-8,3,'#d0d2b090');
        }
      } else if (map.id === 'woods') {
        for(const [points,width] of map.trails||[])this.path(c,points.map(([x,y])=>({x,y})),width);
        for(let i=0;i<15;i++){let x=(4+noise(i,3)*31)*T,y=(4+noise(i,2)*20)*T;this.mushrooms(c,x,y,i);}
      } else if (map.id === 'camp') {
        this.path(c,[{x:1,y:12},{x:9,y:12},{x:15,y:13},{x:24,y:12}],2.2);
        this.path(c,[{x:15,y:13},{x:15,y:5}],1.6);
        ellipse(c,17*T,13*T,8.3*T,6.7*T,'#817959');
        for(let i=0;i<125;i++) { const a=noise(i,4)*Math.PI*2,r=Math.sqrt(noise(i,6))*300;rect(c,17*T+Math.cos(a)*r,13*T+Math.sin(a)*r*.7,3,2,'#a99b6d70'); }
        this.logs(c,15*T,16*T);
      }
      // Living ground around the edge, kept away from useful paths.
      for(let x=1;x<map.w-1;x+=2){this.bush(c,x*T,1.3*T,1,dark);this.bush(c,(x+.3)*T,(map.h-1)*T,.9,dark);}
      for(let y=3;y<map.h-2;y+=3){if(Math.abs(y-9)>1 && Math.abs(y-14)>1)this.bush(c,1.5*T,y*T,.8,dark);if(Math.abs(y-9)>1 && Math.abs(y-15)>1)this.bush(c,(map.w-1.4)*T,y*T,.9,dark);}
    }
    path(c, points, width) {
      const path = color => {c.strokeStyle=color;c.lineWidth=width*T;c.lineJoin='round';c.lineCap='round';c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x*T,p.y*T):c.moveTo(p.x*T,p.y*T));c.stroke();};
      path('#526c3e'); c.save(); c.lineWidth=width*T-8;
      c.strokeStyle=PAL.path;c.lineJoin='round';c.lineCap='round';c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x*T,p.y*T):c.moveTo(p.x*T,p.y*T));c.stroke();c.restore();
      for(let k=0;k<points.length-1;k++){
        const a=points[k],b=points[k+1],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
        for(let j=0;j<len*4;j++){const t=j/(len*4),shift=(noise(j,k,9)-.5)*(width-.2)*T;let x=(a.x+dx*t)*T+nx*shift,y=(a.y+dy*t)*T+ny*shift;rect(c,x,y,5+noise(j,k)*7,2,j%3 ? '#d8c59375':'#96805c55');}
      }
    }
    drawHallFloor(c, map) {
      rect(c,0,0,map.w*T,map.h*T,'#584936');
      for(let y=0;y<map.h;y++)for(let x=0;x<map.w;x++){
        const ww=T*2,xx=x*T*2+(y%2?T:0);
        rect(c,xx+1,y*T+1,ww-2,T-2,['#98754f','#a58056','#9f7c51','#9b774e'][(x+y)%4]);
        rect(c,xx+4,y*T+3,ww-8,2,'#bb96607a');
        rect(c,xx+9,y*T+15,ww*.65,1,'#6a50384d');rect(c,xx+32,y*T+31,ww*.42,1,'#6a503848');
      }
      rect(c,0,0,map.w*T,2.4*T,'#455652');rect(c,0,2.4*T,map.w*T,14,'#283b38');
      for(let x=0;x<map.w*T;x+=48){rect(c,x+4,4,40,104,'#53665b');rect(c,x+8,10,32,89,'#66756a');rect(c,x+10,12,28,3,'#7b8976');}
      // Patterned rugs anchor the communal room.
      this.rug(c,9*T,7*T,10*T,6*T,'#7f4b47');
      this.rug(c,17*T,14*T,6*T,3*T,'#62766b');
      for(let x=4;x<map.w-3;x+=7)this.window(c,x*T,45,80,70,true);
      this.fireplace(c,23*T,2.5*T);
      rect(c,T,2*T,T,16*T,'#5e6f5e');rect(c,T,2*T,8,16*T,'#a19c77');rect(c,2*T-8,2*T,8,16*T,'#374d40');
      rect(c,26*T,2*T,T,16*T,'#5e6f5e');rect(c,26*T,2*T,8,16*T,'#a19c77');rect(c,27*T-8,2*T,8,16*T,'#374d40');
      rect(c,2*T,4*T,7*T,3*T,'#4c4f45');
      for(let y=4;y<7;y++)for(let x=2;x<9;x++){rect(c,x*T+1,y*T+1,T-2,T-2,(x+y)%2 ? '#bfc0a2':'#747d6e');}
    }
    rug(c,x,y,w,h,color) { rect(c,x,y,w,h,'#493f36');rect(c,x+5,y+5,w-10,h-10,'#bb9c65');rect(c,x+10,y+10,w-20,h-20,color);rect(c,x+16,y+16,w-32,h-32,'#c1a473');rect(c,x+20,y+20,w-40,h-40,color);for(let i=0;i<w;i+=18){rect(c,x+i,y-3,2,5,'#c1a473');rect(c,x+i,y+h-2,2,5,'#c1a473');}poly(c,[[x+w/2,y+h*.2],[x+w*.8,y+h/2],[x+w/2,y+h*.8],[x+w*.2,y+h/2]],'#a7795a');poly(c,[[x+w/2,y+h*.32],[x+w*.68,y+h/2],[x+w/2,y+h*.68],[x+w*.32,y+h/2]],color);}

    draw(state, visual = {}) {
      const c=this.ctx, map=this.model.MAPS[state.mapId] || this.model.MAPS.garden;
      if(!map)return;
      this.lastState=state;
      this.interactionTarget=visual.interactionTarget||null;
      this.shippingOpen=!!visual.shippingOpen;
      const time=visual.time || performance.now();
      this.time=time;
      this.worldWidth=map.w*T;this.worldHeight=map.h*T;
      const vw=this.width/this.scale,vh=this.height/this.scale;
      let cx=clamp(state.player.x-vw*.48,0,Math.max(0,this.worldWidth-vw));
      let cy=clamp(state.player.y-vh*.52,0,Math.max(0,this.worldHeight-vh));
      if(vw>this.worldWidth)cx=-(vw-this.worldWidth)/2;
      if(vh>this.worldHeight)cy=-(vh-this.worldHeight)/2;
      const follow=1-Math.exp(-18*clamp(visual.dt||1/60,1/240,.1));
      if(this.lastMap!==state.mapId||this.lastSession!==visual.session){this.camera.x=cx;this.camera.y=cy;this.lastMap=state.mapId;this.lastSession=visual.session;}else{this.camera.x+=(cx-this.camera.x)*follow;this.camera.y+=(cy-this.camera.y)*follow;}
      c.setTransform(this.dpr,0,0,this.dpr,0,0);
      c.imageSmoothingEnabled=false;
      rect(c,0,0,this.width,this.height,map.interior?'#263a34':'#344f38');
      c.save();c.scale(this.scale,this.scale);
      const shake=typeof visual.shake==='number' ? visual.shake : 0;
      c.translate(-Math.round(this.camera.x)+(shake?Math.sin(time*.079)*shake:0),-Math.round(this.camera.y)+(shake?Math.cos(time*.061)*shake:0));
      const bg=this.background(map),bx=Math.max(0,Math.floor(this.camera.x-12)),by=Math.max(0,Math.floor(this.camera.y-12));
      const bw=Math.min(this.worldWidth-bx,Math.ceil(vw+24)),bh=Math.min(this.worldHeight-by,Math.ceil(vh+24));
      const sourceScaleX=bg.width/this.worldWidth,sourceScaleY=bg.height/this.worldHeight;
      if(bw>0&&bh>0)c.drawImage(bg,bx*sourceScaleX,by*sourceScaleY,bw*sourceScaleX,bh*sourceScaleY,bx,by,bw,bh);
      // Ground-bound map features.
      (map.solids||[]).filter(o=>o.kind==='pond').forEach(o=>this.pond(c,o.x*T,o.y*T,o.w*T,o.h*T,time));
      if(state.mapId==='garden'){
        if(this.plotSource!==state.plots||this.plotCount!==state.plots.length){this.plotSource=state.plots;this.plotCount=state.plots.length;this.plotLookup=new Map(state.plots.map(p=>[p.x+','+p.y,p]));}
        (state.plots||[]).forEach((p,i)=>this.plot(c,p,i,state));
        (state.plots||[]).forEach(p=>this.plotCrop(c,p,state));
        if(!state.flags?.gardenExpanded){
          for(let y=12;y<=16;y++)for(let x=18;x<=23;x++){const n=noise(x,y);if(n>.55)this.grassTuft(c,(x+.5)*T,(y+.4)*T,1.1);}
        }
      }
      (map.portals||[]).forEach(p=>this.portal(c,p,map,time));
      if(visual.target && Number.isFinite(visual.target.x))this.target(c,visual.target,time);
      if(this.interactionTarget&&!['plot','portal'].includes(this.interactionTarget.kind))this.interactionMarker(c,this.interactionTarget);
      // Telegraphs belong on the floor so actors remain readable inside them.
      for(const e of visual.effects||[])if(e.kind==='warning'&&this.effectVisible(e))this.effect(c,e,time);
      const layers=[];
      (map.solids||[]).forEach((o,i)=>{
        if(o.kind==='pond'||o.kind==='wall')return;
        if(!this.visibleSprite((o.x+o.w/2)*T,(o.y+o.h/2)*T,Math.max(o.w,o.h)*T+240))return;
        layers.push({y:(o.y+o.h)*T,draw:()=>this.solid(c,o,map,state)});
      });
      (map.objects||[]).forEach(o=>{
        if(o.kind==='npc'||!this.visibleSprite(o.x*T,o.y*T,300))return;
        if(o.kind==='gather' && (state.gathered?.[map.id+':'+o.id] || state.gathered?.[o.id] || state.flags?.['gather_'+o.id]===state.day))return;
        layers.push({y:o.y*T+12,draw:()=>this.object(c,o,map,state,time)});
      });
      const npcs=visual.entities || [];
      if(visual.entities){npcs.filter(e=>this.visibleSprite(e.x,e.y,300)).forEach(e=>layers.push({y:e.y,draw:()=>this.person(c,e,time,state)}));}
      else (map.objects||[]).filter(o=>o.kind==='npc').forEach(o=>layers.push({y:o.y*T,draw:()=>this.person(c,{...o,x:o.x*T,y:o.y*T,type:'npc'},time,state)}));
      (visual.enemies||[]).filter(e=>!e.dead&&e.hp>0&&this.visibleSprite(e.x,e.y,300)).forEach(e=>layers.push({y:e.y,draw:()=>this.enemy(c,e,time)}));
      layers.push({y:state.player.y,draw:()=>this.person(c,{...state.player,id:'finnian',type:'player',running:!!visual.running,moving:visual.moving||state.player.moving,walkTime:visual.walkTime,attackT:visual.attackT||state.player.attackT},time,state)});
      layers.sort((a,b)=>a.y-b.y).forEach(x=>x.draw());
      if(map.id==='camp')this.fire(c,18*T,12.5*T,time,state.weather==='rain');
      for(const e of visual.effects||[])if(e.kind!=='warning'&&this.effectVisible(e))this.effect(c,e,time);
      c.restore();
      this.atmosphere(c,state,map,time);
    }
    // Conservative bounds in world pixels. Projected renderers override this
    // so large sprites and combat circles entering the edge remain visible.
    visibleSprite(x,y,pad=140) {return this.visible(x,y,pad);}
    effectVisible(e) {
      const pad=e.kind==='say'?400:Math.max(240,(e.radius||0)+32);
      return this.visibleSprite(e.x||0,e.y||0,pad);
    }
    visible(x,y,pad=140) {return x>this.camera.x-pad&&y>this.camera.y-pad&&x<this.camera.x+this.width/this.scale+pad&&y<this.camera.y+this.height/this.scale+pad;}
    waterGlints(c,map,time) {
      for(const p of map.solids.filter(s=>s.kind==='pond')){
        c.save();c.globalAlpha=.35;
        for(let i=0;i<8;i++){const x=(p.x+p.w*(.18+noise(i,21)*.64))*T,y=(p.y+p.h*(.2+noise(i,9)*.6))*T;line(c,x+Math.sin(time*.001+i)*7,y,x+11+Math.sin(time*.001+i)*7,y,'#d5f3da',1.2);}
        c.restore();
      }
    }
    atlasFrame(key,cols,rows,index) {
      const img=this.art[key];if(!img)return null;
      const cacheKey=key+':'+index;if(this.spriteBounds.has(cacheKey))return this.spriteBounds.get(cacheKey);
      const cw=img.naturalWidth/cols,ch=img.naturalHeight/rows,ox=(index%cols)*cw,oy=Math.floor(index/cols)*ch;
      const tmp=document.createElement('canvas');tmp.width=Math.ceil(cw);tmp.height=Math.ceil(ch);const cx=tmp.getContext('2d',{willReadFrequently:true});cx.drawImage(img,ox,oy,cw,ch,0,0,cw,ch);
      const data=cx.getImageData(0,0,tmp.width,tmp.height).data;let minX=cw,minY=ch,maxX=0,maxY=0;
      for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){if(data[(y*tmp.width+x)*4+3]>48){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}}
      if(minX>maxX){minX=0;minY=0;maxX=cw-1;maxY=ch-1;}
      const rawW=maxX-minX+1,rawH=maxY-minY+1;
      const maxSize=key==='debris'||key==='forestDebris'?64:key==='tools'?56:key==='props'?64:112;
      const factor=Math.min(1,maxSize/Math.max(rawW,rawH));
      const raster=document.createElement('canvas');raster.width=Math.max(1,Math.round(rawW*factor));raster.height=Math.max(1,Math.round(rawH*factor));
      const rc=raster.getContext('2d');rc.imageSmoothingEnabled=key!=='props';rc.imageSmoothingQuality='medium';rc.drawImage(img,ox+minX,oy+minY,rawW,rawH,0,0,raster.width,raster.height);
      const out={img:raster,sx:0,sy:0,sw:raster.width,sh:raster.height};this.spriteBounds.set(cacheKey,out);return out;
    }
    // The Lizzy sheet has a pale matte both outside the silhouette and
    // trapped between ringlets, sleeves and shoes. Key only connected paper
    // regions before fitting a pose, keeping the lace and eye highlights.
    lizzyCell(img,ox,oy,w,h,index){
      const cell=document.createElement('canvas');cell.width=w;cell.height=h;
      const g=cell.getContext('2d');g.drawImage(img,ox,oy,w,h,0,0,w,h);
      const pixels=g.getImageData(0,0,w,h),a=pixels.data;
      const queue=new Uint32Array(w*h),seen=new Uint8Array(w*h);
      let count=0;
      const visit=k=>{
        if(seen[k])return;
        seen[k]=1;
        const offset=k*4,r=a[offset],b=a[offset+2],v=a[offset+1],alpha=a[offset+3];
        const lo=Math.min(r,v,b),hi=Math.max(r,v,b);
        if(alpha<75||(lo>163&&hi-lo<33)){
          a[offset+3]=0;queue[count++]=k;
        }
      };
      for(let i=0;i<seen.length;i++)if(a[4*i+3]<40)visit(i);
      // Inner gaps in the two front and two back views are sealed by outlines.
      if(index<4){
        for(const x of [112,114,115,142,144,146,150,153,155])for(const y of [81,85,88])visit(y*w+x);
        if(index!==1)for(const x of [109,111,147,149])visit(119*w+x);
      }
      for(let i=0;i<count;i++){
        const k=queue[i];
        if(k%w)visit(k-1);if(k%w<w-1)visit(k+1);
        if(k>=w)visit(k-w);if(k+w<seen.length)visit(k+w);
      }
      g.putImageData(pixels,0,0);return cell;
    }
    // Cache all eight poses lazily. The transition below the chin keeps
    // collars continuous, with the same foot anchor on every stride.
    fittedActor(img,index,cw,ch,fit,guest,removeMatte=false) {
      const [,scale,neck]=fit;
      this.fittedActors ||= new WeakMap();
      if(!this.fittedActors.has(img))this.fittedActors.set(img,[]);
      const poses=this.fittedActors.get(img);
      if(poses[index])return poses[index];
      const out=document.createElement('canvas');
      let ox=index%4*cw,oy=Math.floor(index/4)*ch;
      if(removeMatte){img=this.lizzyCell(img,ox,oy,cw,ch,index);ox=oy=0;}
      out.width=Math.ceil(cw*Math.max(1,scale));out.height=ch;
      const ctx=out.getContext('2d'),top=guest?16:0,foot=guest?241:ch;
      const split=Math.round(top+(foot-top)*neck),end=split+Math.round((foot-top)*.10);
      const cut=Math.round(top+(split-top)*scale);
      const strip=(y,h,dy,dh,k)=>ctx.drawImage(img,ox,oy+y,cw,h,(out.width-cw*k)/2,dy,cw*k,dh);
      strip(0,split,0,cut,scale);
      const join=Math.round(cut+(end-split)*(foot-cut)/(foot-split));
      for(let y=cut;y<join;y++){
        const f=(y-cut)/(join-cut);
        strip(split+f*(end-split),(end-split)/(join-cut),y,1,scale+(1-scale)*f);
      }
      strip(end,foot-end,join,foot-join,1);
      if(foot<ch)strip(foot,ch-foot,foot,ch-foot,1);
      return poses[index]=out;
    }
    // Keep the native linework. Add a faint subpixel rim at world scale.
    // Composite on the sprite alpha only, never on the floor or its shadow.
    drawInked(c,img,x,y,w,h,kind='actor') {
      // 좌표가 잘못된 프레임에서 0 크기 캐시가 남지 않도록 건너뛴다.
      if(!(Number.isFinite(x)&&Number.isFinite(y)&&w>0&&h>0&&img?.width>0&&img?.height>0))return;
      let sprite=this.inkedSprites.get(img);
      if(!sprite){
        const plant=kind===true, figure=kind==='actor';
        const thickness=figure ? 1.0 : plant ? .29 : kind==='foliage' ? .24 : .30;   // 인물·도구는 화면 1픽셀 외곽선을 또렷하게
        const pixels=thickness*Math.min(img.width/Math.max(1,w),img.height/Math.max(1,h));
        const radius=Math.max(1,Math.min(9,Math.round(pixels)));
        // Keep the three-pixel gutter on actor poses so the thinner mask
        // does not change rounding at the feet when drawing the scaled cell.
        const pad=Math.max(figure?3:2,radius+1),canvas=document.createElement('canvas');
        canvas.width=img.width+2*pad;canvas.height=img.height+2*pad;
        const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
        // 인물은 위·아래·양옆 네 방향만 번지게 해 모서리가 두꺼워지지 않는 얇은 1픽셀 선으로
        for(const [u,v] of figure?[[0,-1],[0,1],[1,0],[-1,0]]:[[0,-1],[0,1],[1,0],[-1,0],[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7]])
          g.drawImage(img,pad+Math.round(u*radius),pad+Math.round(v*radius));
        g.globalCompositeOperation='source-in';
        // A full source pixel can span several screen pixels on smaller sheets.
        // Fade the mask proportionally without changing the original sprite.
        g.globalAlpha=figure?1:Math.min(1,pixels/radius);
        g.fillStyle=plant?'#1b251990':figure?'#24151cf0':kind==='foliage'?'#11271f76':'#26182786';
        g.fillRect(0,0,canvas.width,canvas.height);
        g.globalAlpha=1;
        g.globalCompositeOperation='source-over';
        if(figure||plant)g.filter='contrast(1.09)';
        g.drawImage(img,pad,pad);
        sprite={canvas,pad};this.inkedSprites.set(img,sprite);
      }
      const dx=sprite.pad*w/img.width,dy=sprite.pad*h/img.height;
      c.drawImage(sprite.canvas,Math.round(x-dx),Math.round(y-dy),Math.round(w+2*dx),Math.round(h+2*dy));
    }
    // Work, combat, fishing and walking all keep their original foot anchors.
    // Isolate the cell before inking so neighbours cannot bleed across a seam.
    anchoredPose(c,key,cols,rows,index,x,y,unit,anchorX,anchorY,mirror=false) {
      const image=typeof key==='string'?this.art[key]:key;
      const w=image.naturalWidth/cols,h=image.naturalHeight/rows;
      this.poseFrames ||= new WeakMap();
      if(!this.poseFrames.has(image))this.poseFrames.set(image,[]);
      const frames=this.poseFrames.get(image);
      if(!frames[index]){
        const pose=document.createElement('canvas');
        pose.width=Math.round(w);pose.height=Math.round(h);
        pose.getContext('2d').drawImage(image,index%cols*w,Math.floor(index/cols)*h,w,h,0,0,pose.width,pose.height);
        frames[index]=pose;
      }
      c.save();c.translate(Math.round(x),Math.round(y));
      if(mirror)c.scale(-1,1);
      c.imageSmoothingEnabled=true;
      c.imageSmoothingQuality='high';
      // 줄여 그릴 때 뿌옇지 않게: 화면에 실제로 그려질 크기로 미리 단계적으로 줄이고 살짝 선명하게 한 그림을 쓴다(크기별로 한 번만 만든다).
      const t=c.getTransform(),px=unit*Math.hypot(t.a,t.b);
      const pose=px>0&&px<.95?this.sharpPose(frames,index,frames[index],px):frames[index];
      if(pose!==frames[index]){   // 거의 1:1로 그리니 보간을 끄고 화면 픽셀에 맞춰 딱딱하게(도트 느낌)
        c.imageSmoothingEnabled=false;const m=c.getTransform();c.setTransform(m.a,m.b,m.c,m.d,Math.round(m.e),Math.round(m.f));
      }
      this.drawInked(c,pose,-anchorX*unit,-anchorY*unit,w*unit,h*unit);
      c.restore();
    }
    sharpPose(frames,index,src,px){
      const q=Math.round(px*50)/50,key=index+'@'+q;   // 2% 단위로 묶는다
      frames.sharp ||= new Map();
      let hit=frames.sharp.get(key);if(hit)return hit;
      if(frames.sharp.size>96)frames.sharp.delete(frames.sharp.keys().next().value);
      const tw=Math.max(1,Math.round(src.width*q)),th=Math.max(1,Math.round(src.height*q));
      let cur=src;
      while(cur.width/2>=tw*1.05){const n=document.createElement('canvas');n.width=Math.ceil(cur.width/2);n.height=Math.ceil(cur.height/2);const g=n.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(cur,0,0,n.width,n.height);cur=n;}
      const out=document.createElement('canvas');out.width=tw;out.height=th;const g=out.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(cur,0,0,tw,th);
      try{
        const im=g.getImageData(0,0,tw,th),d=im.data,o=new Uint8ClampedArray(d),W=tw*4,k=.55;
        for(let y=1;y<th-1;y++)for(let x=1;x<tw-1;x++){const i=y*W+x*4;if(o[i+3]<8)continue;
          for(let ch=0;ch<3;ch++){const v=o[i+ch],b=(o[i+ch-4]+o[i+ch+4]+o[i+ch-W]+o[i+ch+W])/4;d[i+ch]=v+k*(v-b);}}
        g.putImageData(im,0,0);
      }catch(_){}
      frames.sharp.set(key,out);return out;
    }
    drawWork(c,p,ground) {
      const tool={hoe:0,water:1,seed:2,harvest:3}[p.actionKind];
      if(tool==null||!(p.attackT>0))return false;
      const dir=p.actionFace||p.face,vertical=dir==='down'||dir==='up';
      const key=vertical?'workVertical':'work';
      if(!this.art[key])return false;
      const age=.34-p.attackT,beat=age<.055?0:age<.12?1:age<.24?2:3;
      ground(20,7);
      if(vertical){
        const back=dir==='up',low=tool===3?beat===1||beat===2:beat===2;
        const row=(back?2:0)+(low?1:0);
        // Water droplets and scattered seeds can extend past the boots.
        const foot=[298,589,918,1214][row]-row*this.art[key].naturalHeight/4;
        const center=[[156,158,157,159],[153,160,157,159],[155,155,157,159],[151,146,155,153]][row][tool];
        this.anchoredPose(c,key,4,4,row*4+tool,p.x,p.y,74/287,center,foot);
      }else{
        const index=tool*4+beat;
        const foot=[300,613,927,1240][tool]-tool*this.art[key].naturalHeight/4;
        const center=[151,153,151,150,152,145,128,143,151,145,139,138,150,141,151,156][index];
        this.anchoredPose(c,key,4,4,index,p.x,p.y,74/287,center,foot,dir==='left');
      }
      return true;
    }
    // 머리 위 말풍선 표시: "!"는 금색(보고할 수 있음), "?"는 초록(새 의뢰·이벤트). 둥실둥실 뜬다.
    questMark(c,x,y,mark,time){
      const bob=Math.sin(time*.005+x*.01)*3,ready=mark==='!';
      c.save();c.translate(Math.round(x),Math.round(y+bob));
      c.fillStyle='#22382f40';c.beginPath();c.ellipse(1,14,9,3,0,0,Math.PI*2);c.fill();
      c.fillStyle=ready?'#ffd35a':'#e8f5df';c.strokeStyle=ready?'#8a5a12':'#2f6650';c.lineWidth=2.5;
      c.beginPath();c.roundRect(-12,-15,24,24,9);c.fill();c.stroke();
      c.beginPath();c.moveTo(-5,8);c.lineTo(0,15);c.lineTo(5,8);c.closePath();c.fill();c.beginPath();c.moveTo(-5,9);c.lineTo(0,15);c.lineTo(5,9);c.stroke();
      c.fillStyle=ready?'#6b3d06':'#1f5a3a';c.font='18px "Garden Round","Noto Sans KR",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(mark,0,-2);
      c.restore();
    }
    // 주먹 위치(walk-finnian-hold.webp, 256칸 기준)와 물건 도트(held-items.webp)를 맞춰 그린다.
    heldItem(c,id,dir,col,x,y,sc,time,p){
      const m=HELD_ITEMS[id];if(!m)return;
      if(!this.heldImg){this.heldImg=new Image();this.heldImg.src='assets/held-items.webp?v=2';}
      const im=this.heldImg;if(!im.complete||!im.naturalWidth)return;
      const f=HOLD_FIST[dir][col],fx=x+(f[0]-128)*sc,fy=y+(f[1]-241)*sc;
      const short=HELD_SHORT.has(id),k=short?.19:.21;
      const sway=p.moving?Math.sin((p.walkTime||0)/165*Math.PI)*.08:Math.sin(time*.002)*.02;
      let rot=short?sway*.6:[-.28,.22,-.62,.62][dir]+sway,flip=dir===2&&short;   // 옆을 볼 때는 물건 머리가 가는 쪽으로 기운다
      if(dir===3&&!short)flip=true;   // 오른쪽을 볼 때는 좌우를 뒤집어 날이 앞을 보게
      this.heldCuts ||= {};
      let cut=this.heldCuts[id];
      if(!cut){cut=document.createElement('canvas');cut.width=m[2];cut.height=m[3];cut.getContext('2d').drawImage(im,m[0],m[1],m[2],m[3],0,0,m[2],m[3]);this.heldCuts[id]=cut;}
      c.save();c.translate(fx,fy);c.rotate(rot);if(flip)c.scale(-1,1);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
      this.drawInked(c,cut,-m[4]*k,-m[5]*k,m[2]*k,m[3]*k,'actor');c.restore();   // 도구에도 인물과 같은 외곽선
    }
    illustratedActor(c,p,time,state) {
      const id=(p.id||'').toLowerCase(),isPlayer=p.type==='player'||id==='finnian';
      const bases={down:0,up:2,left:4,right:6};
      const cadence=p.following?126:isPlayer?165:id==='tanaka'?240:id==='sebastian'?185:165;
      // The compact two-pose cycle is a fallback while the new sheet loads.
      const calm=this.reducedMotion??(this.reducedMotion=!!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches);
      const key=isPlayer?'finnian':id+'@'+(p.mapId||''),motion=this.motion||(this.motion=new Map());
      let m=motion.get(key);if(!m){m={blend:p.moving?1:0,face:p.face,turn:-1e9,last:time,stop:-1e9,was:!!p.moving};motion.set(key,m);}
      const dt=Math.min(.1,Math.max(0,(time-m.last)/1000));m.last=time;
      if(m.was&&!p.moving)m.stop=time;m.was=!!p.moving;
      m.blend+=((p.moving?1:0)-m.blend)*Math.min(1,dt*(p.moving?16:9));
      if(p.face!==m.face){m.face=p.face;m.turn=time;}
      const cyc=p.moving?(p.walkTime||0)/cadence:0,beat=Math.floor(cyc)%4,phase=cyc%1;
      const step=p.moving?beat%2:0;
      const amp=isPlayer?(p.running?2.4:1.6):['sebastian','ciel','tanaka'].includes(id)?1.3:2.2;
      let hop=p.moving?Math.pow(Math.sin(phase*Math.PI),1.4)*amp*m.blend:0;
      if(isPlayer&&p.attackT>0&&['hoe','water','seed','harvest'].includes(p.actionKind))hop=Math.max(hop,Math.sin(Math.min(1,p.attackT/.26)*Math.PI)*5);
      // 도구를 쓰거나 낚싯대를 던질 때: 스타듀밸리처럼 깡총 뛴다.
      // 행동할 때 통통: 웅크렸다(앞 15%) 튀어 오르고, 내려앉으며 한 번 더 작게 눌린다.
      let jump=0,squash=0;
      if(isPlayer){
        const h=(performance.now()-(window.FinnyHop||-1e9))/340,pw=window.FinnyHopPower||1;
        if(h>=0&&h<1){
          if(h<.15)squash=Math.sin(h/.15*Math.PI)*.6;
          else if(h<.8){jump=Math.sin((h-.15)/.65*Math.PI);hop=Math.max(hop,jump*16*pw);}
          else squash=Math.sin((h-.8)/.2*Math.PI)*.45;
        }
      }
      const side=p.face==='left'?-1:p.face==='right'?1:0;
      // 옆모습은 가는 쪽으로 조금 기울고(달리면 더), 앞뒤 모습은 걸음마다 좌우로 체중이 옮겨 간다.
      let rot=side?side*(p.running?.04:.025)*m.blend+side*Math.sin(phase*Math.PI*2)*.006*m.blend:(beat<2?-1:1)*Math.sin(phase*Math.PI)*.025*m.blend;   // 멀미가 나지 않게 기울기·흔들림을 절반으로
      const land=p.moving?Math.pow(1-Math.sin(phase*Math.PI),4)*m.blend:0;
      const settle=Math.max(0,1-(time-m.stop)/240),settleS=Math.sin(settle*Math.PI)*.045;
      const idle=1-m.blend,breath=Math.sin(time*.0028+(p.x||0)*.013)*.012*idle;
      rot+=Math.sin(time*.0009+(p.x||0)*.007)*.014*idle;   // 서 있을 때 천천히 체중을 옮긴다
      const turnK=Math.max(0,1-(time-m.turn)/150);
      let sx=(1-hop*.005+land*.03+settleS*.5-breath*.5)*(1-Math.sin(turnK*Math.PI)*.12),sy=1+hop*.009-land*.035-settleS+breath;
      if(p.flinch>0){const f=p.flinch/.3;rot+=Math.sin(time*.09)*.09*f;sx*=1+.06*f;sy*=1-.07*f;}   // 맞았을 때 움찔
      if(jump>0){sx*=1-jump*.07;sy*=1+jump*.1;}
      if(squash>0){sx*=1+squash*.14;sy*=1-squash*.13;}
      if(calm){hop=jump>0?jump*6:(p.moving&&step&&!isPlayer?1:0);rot=0;sx=1;sy=1;}
      // In the orthographic view the planted foot stays at the world anchor.
      const topDown=this.presentation?.perspective===false;
      if(topDown)hop=0;
      let ground=(rx,ry)=>{
        if(!topDown){shadow(c,p.x,p.y,rx*(1-hop*.035),ry*(1-hop*.035));return;}
        ellipse(c,p.x,p.y-1,rx*.81,ry*.72,'#211b3257');
        ellipse(c,p.x,p.y,rx*.53,ry*.40,'#19172786');
      };
      // 행동 점프: 피니안의 모든 그림(작업 자세·걷기 시트)을 발밑 기준으로 들어 올리고 눌러 준다. 그림자는 땅에 남아 작아진다.
      const walkLift=isPlayer&&p.moving&&!calm?Math.pow(Math.sin(phase*Math.PI),1.4)*amp*m.blend:0;   // 걸음마다 살짝 뜬다
      const jy=isPlayer?Math.max(walkLift,jump*(calm?6:16)*(window.FinnyHopPower||1)):0,qx=calm?1:1+squash*.14-jump*.07,qy=calm?1:1-squash*.13+jump*.1;
      let lifted=false;
      if(isPlayer&&(jy>.2||Math.abs(qx-1)>.005)){
        const base=c.getTransform(),flat=ground;
        ground=(rx,ry)=>{c.save();c.setTransform(base);flat(rx*(1-jump*.3),ry*(1-jump*.3));c.restore();};
        c.save();lifted=true;c.translate(p.x,p.y-jy);c.scale(qx,qy);c.translate(-p.x,-p.y);
      }
      try{
      const fishing=isPlayer&&window.GardenContent?.fishFrame?.();
      if(fishing?.image){
        // finnian-fishing.webp는 보행 시트와 칸 크기·발밑이 같지만 인물이 작게 그려져 있다(머리~발 236px). 보행과 같은 74px 키로 맞춘다.
        const im=fishing.image,cw=im.naturalWidth/3,ch=im.naturalHeight/2,sc=74/236*(cw/444);
        ground(20,7);c.save();c.imageSmoothingEnabled=true;
        this.anchoredPose(c,im,3,2,fishing.index,p.x,p.y,sc,cw/2,ch*(423/444));c.restore();return true;
      }
      if(isPlayer&&this.drawWork(c,p,ground))return true;
      // 피니안 주먹: assets/attack-finnian.webp(4×4, 행=아래·위·왼쪽·오른쪽, 열=준비·당기기·주먹 뻗기·마무리)가 있으면 그 그림. 전투 맵에 진입하거나 처음 주먹을 낼 때 받는다.
      if(isPlayer&&p.actionKind==='punch'&&p.attackT>0){   // 움직임 줄이기 설정이어도 공격 그림은 보여 준다(안 보이면 무엇을 했는지 알 수 없다)
        if(!this.artLoads.attack_finnian)this.loadSheet(['attack_finnian','attack-finnian.webp']);
        // 무기를 들었으면 무기 전용 그림 assets/attack-finnian-<rake|club|spade|pestle|cane>.webp(같은 4×4)를 먼저 쓴다. 없으면 맨손 그림 + 손에 든 무기 겹쳐 그리기(growth.js).
        const wid=window.GardenContent?.weaponId?.(window.GardenScene?.state?.()),wkey=wid?'attack_finnian_'+wid:'';
        if(wkey&&p.actionSub!=='pull'&&!this.artLoads[wkey])this.loadSheet([wkey,'attack-finnian-'+wid.replace(/^w_/,'')+'.webp']);
        const pull=p.actionSub==='pull';
        if(pull&&!this.artLoads.pull_finnian)this.loadSheet(['pull_finnian','finnian-pull.webp']);
        const akey=pull?(this.art.pull_finnian?'pull_finnian':'attack_finnian'):wkey&&this.art[wkey]?wkey:'attack_finnian';
        if(this.art[akey]){
          const u=1-p.attackT/(p.attackDur||.2),i=u<.18?0:u<.42?1:u<.78?2:3,d={down:[0,1],up:[0,-1],left:[-1,0],right:[1,0]}[p.face]||[0,1];
          const reach=[-2,1,p.attackHeavy?12:8,3][i],fitP=actorFit.finnian||[76,1];
          ground(19,7);
          c.save();if(p.invincible>0&&Math.sin(time*.035)>0)c.globalAlpha=.48;
          this.anchoredPose(c,akey,4,4,({down:0,up:1,left:2,right:3}[p.face]??0)*4+i,p.x+reach*d[0],p.y+reach*d[1],fitP[0]/224,128,241);
          c.restore();return true;
        }
      }
      const fit=actorFit[id]||[76,1];
      const dir={down:0,up:1,left:2,right:3}[p.face]??0;
      if(p.strike&&this.art['attack_'+id]){
        const a=p.strike,i=a.age<.09?0:a.age<a.launch?1:a.age<a.hitAt+.04?2:3;
        const reach=calm?0:[-2,1,8,3][i];
        ground(19,7);
        this.anchoredPose(c,'attack_'+id,4,4,dir*4+i,p.x+reach*a.dx,p.y+reach*a.dy,fit[0]/224,128,241);
        return true;
      }
      const guestArt=!isPlayer&&window.GardenContent?.guestSprite?.(id);
      // 6단계: 생활 동작 그림 assets/life-<인물>-<동작>.webp가 있으면 걷기 그림 대신 쓴다(없으면 아래 걷기 그림과 머리 위 표시)
      const lifeAct=!isPlayer&&(p.lifeAct||window.GardenNpcLife?.actNow?.(id));
      // 경로에서 잠시 멈췄을 때도 도착 전까지는 걷기 시트를 유지한다.
      const acting=lifeAct&&!p.travel&&(!p.moving||lifeAct==='sit');
      const seasonal=id==='ciel' && window.GardenContent?.outfitSheet?.(id,'walk');
      const lifeArt=acting && window.GardenAssets?.img(seasonal ? window.GardenContent.outfitSheet(id,lifeAct) : 'life-'+id+'-'+lifeAct);
      const sheet=lifeArt||(seasonal && window.GardenAssets?.img(seasonal));
      if(sheet){
        const slow=lifeAct==='sleep'||lifeAct==='window';
        const col=lifeArt ? (calm?0:Math.floor(performance.now()/(slow?600:300))%4) : (p.moving?(beat+1)%4:0);
        const h=fit[0];
        ground(17,6);
        const lift=lifeArt&&lifeAct==='sit'?(window.GardenNpcLife?.liftNow?.(id)||0):0;   // 의자 위에 앉힌 그림(npc-life.js)
        this.anchoredPose(c,sheet,4,4,dir*4+col,p.x,p.y-lift,h/224,128,241);
        if(this.interactionTarget?.kind==='npc'&&this.interactionTarget.id===p.id)this.label(c,p.x,p.y-h-20,'X · '+(p.name||p.label||this.model.NPC_NAMES[id]),'#fff0c7');
        if(p.mark)this.questMark(c,p.x,p.y-h-(this.interactionTarget?.id===p.id?52:26),p.mark,time);
        return true;
      }
      const walkKey='walk_'+id;
      if(!this.art[walkKey]&&this.lazyWalk?.[walkKey]){if(!this.artLoads[walkKey])this.loadSheet([walkKey,this.lazyWalk[walkKey]]);if(!(id==='ciel'&&guestArt))return true;}   // 받는 동안(한순간)은 그리지 않는다
      // A gifted seasonal outfit takes priority over Ciel's default uniform.
      if(this.art[walkKey]&&!(id==='ciel'&&guestArt)){
        const col=p.moving?(beat+1)%4:0,h=fit[0];
        ground(isPlayer?19:17,6);
        c.save();
        if(p.invincible>0&&Math.sin(time*.035)>0)c.globalAlpha=.48;
        const thrust=isPlayer&&p.actionKind==='punch'&&p.attackT>0&&!calm?Math.sin(p.attackT*Math.PI/.4)*7:0;
        // 손에 든 물건: 물건 쥐고 걷는 시트(walk-finnian-hold.webp) + 주먹 위치에 물건 도트(held-items.webp)
        const hold=isPlayer&&p.held&&HELD_ITEMS[p.held]&&!(p.actionKind==='punch'&&p.attackT>0);
        if(hold&&!this.artLoads.walk_finnian_hold)this.loadSheet(['walk_finnian_hold','walk-finnian-hold.webp']);
        const useHold=hold&&this.art.walk_finnian_hold;
        const px=p.x+side*thrust,py=p.y+(dir===0?thrust:dir===1?-thrust:0);
        if(useHold&&dir===1)this.heldItem(c,p.held,dir,col,px,py,h/224,time,p);   // 뒷모습: 물건이 몸 뒤에
        this.anchoredPose(c,useHold?'walk_finnian_hold':walkKey,4,4,dir*4+col,px,py,h/224,128,241);
        if(useHold&&dir!==1)this.heldItem(c,p.held,dir,col,px,py,h/224,time,p);
        c.restore();
        if(!isPlayer&&this.interactionTarget?.kind==='npc'&&this.interactionTarget.id===p.id)this.label(c,p.x,p.y-h-20,'X · '+(p.name||p.label||this.model.NPC_NAMES[id]),'#fff0c7');
        if(!isPlayer&&p.mark)this.questMark(c,p.x,p.y-h-(this.interactionTarget?.id===p.id?52:26),p.mark,time);
        return true;
      }
      if(guestArt){
        const im=guestArt.img,cw=im.naturalWidth/4,ch=im.naturalHeight/2,i=(bases[p.face]||0)+step,sc=fit[0]/(ch*225/256);
        const pose=this.fittedActor(im,i,cw,ch,id==='ciel'?[66,1.11,.34]:fit,true,id==='lizzy');
        // The walking sheets have slightly different amounts of blank space
        // below each pose. Measure the actual boots once for each guest frame.
        if(pose.foot===undefined){
          const a=pose.getContext('2d').getImageData(0,0,pose.width,pose.height).data;
          let row=pose.height;
          while(row>0){
            let solid=0;
            for(let x=0;x<pose.width;x++)if(a[((row-1)*pose.width+x)*4+3]>128)solid++;
            if(solid>=3)break;
            row--;
          }
          pose.foot=row||ch*241/256;
        }
        ground(19,7);c.save();c.imageSmoothingEnabled=true;c.translate(p.x,p.y-hop);c.rotate(rot);c.scale(sx,sy);
        this.drawInked(c,pose,-pose.width*sc/2,-pose.foot*sc,pose.width*sc,ch*sc);c.restore();return true;
      }
      return false;
      }finally{if(lifted)c.restore();}
    }

    solid(c,o,map,state) {
      const x=o.x*T,y=o.y*T,w=o.w*T,h=o.h*T;
      if(!this.visible(x+w/2,y+h/2,500))return;
      switch(o.kind){
        case 'mansion':this.mansion(c,x,y,w,h);break;
        case 'tree':{
          const px=x+w/2,py=y+h*.8;
          const alpha=state.player.y<py&&state.player.y>py-140&&Math.abs(state.player.x-px)<65 ? .45 : 1;
          c.save();c.globalAlpha=alpha;this.tree(c,px,py,Math.max(.85,Math.min(1.4,o.w*.48)),map.id!=='garden',noise(o.x,o.y));c.restore();break;
        }
        case 'rock':this.rock(c,x+w/2,y+h*.8,Math.max(.7,w/60));break;
        case 'fence':this.fence(c,x,y+h*.65,w,h>w);break;
        case 'greenhouse':this.greenhouse(c,x,y,w,h,!!(state.flags?.greenhouseRestored||state.flags?.greenhouse));break;
        case 'table':this.table(c,x,y,w,h);break;
        case 'counter':this.counter(c,x,y,w,h);break;
        case 'bed':this.bed(c,x+w/2,y+h/2);break;
        case 'shed':this.shed(c,x,y,w,h);break;
        case 'tent':this.tent(c,x+w/2,y+h,w,h+35,'#8b7654');break;
        case 'crates':for(let xx=0;xx<o.w;xx++)for(let yy=0;yy<o.h;yy++)this.crate(c,x+xx*T+T/2,y+yy*T+T*.7);break;
        case 'shelf':this.shelf(c,x,y,w,h);break;
        default:if(map.interior)this.counter(c,x,y,w,h);break;
      }
    }
    mansion(c,x,y,w,h) {
      const wallY=y+h*.35,baseY=y+h;
      rect(c,x+9,baseY-5,w+20,17,'#2e402e3a');
      rect(c,x,wallY,w,h*.65,'#a99573');rect(c,x+8,wallY+4,w-16,h*.65-4,'#c6b58f');
      for(let yy=wallY+16;yy<baseY;yy+=18){line(c,x+8,yy,x+w-8,yy,'#aa987640',1);for(let xx=x+((Math.round(yy/18)%2)?24:0);xx<x+w;xx+=48)line(c,xx,yy-18,xx,yy,'#aa987640',1);}
      const roof=[[x-16,wallY+12],[x+34,y-36],[x+w-34,y-36],[x+w+16,wallY+12]];
      poly(c,roof,'#58606a','#363f44',4);
      c.save();c.beginPath();roof.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();
      for(let yy=y-30;yy<wallY+9;yy+=14){line(c,x-20,yy,x+w+20,yy,'#3b4754',3);for(let xx=x-10;xx<x+w;xx+=34){line(c,xx+(yy%28?17:0),yy,xx+17+(yy%28?17:0),yy+13,'#6f7880',1);}}
      c.restore();rect(c,x-20,wallY+8,w+40,8,'#e2cda0');rect(c,x-16,wallY+16,w+32,6,'#7d735b');
      // Central gable and clock.
      const mid=x+w/2;
      poly(c,[[mid-86,wallY+14],[mid,y-66],[mid+86,wallY+14]],'#b9ac89','#4c5354',6);
      poly(c,[[mid-62,wallY+2],[mid,y-45],[mid+62,wallY+2]],'#d4c6a3');
      ellipse(c,mid,y+3,23,23,'#564f40');ellipse(c,mid,y+3,18,18,'#e8dcb2');line(c,mid,y+3,mid,y-10,'#5b5b48',2);line(c,mid,y+3,mid+10,y+8,'#5b5b48',2);
      // Tall chimneys and the manor's paired wings.
      for(const xx of [x+72,x+w-105]){rect(c,xx,y-52,32,64,'#a88c72');rect(c,xx-4,y-55,40,8,'#665c51');for(let yy=y-40;yy<y+4;yy+=12)line(c,xx,yy,xx+32,yy,'#7f6e5c',2);}
      const doorX=mid-28,doorY=baseY-77;
      for(let xx=x+42;xx<x+w-24;xx+=88){if(Math.abs(xx-mid)<75)continue;this.window(c,xx,wallY+35,43,63,false);}
      rect(c,doorX-8,doorY-8,72,85,'#8a7c61');rect(c,doorX-4,doorY-4,64,81,'#e3d0aa');
      rect(c,doorX,doorY,56,77,'#344f4b');rect(c,doorX+5,doorY+6,46,27,'#71867b');
      line(c,mid,doorY,mid,baseY,'#243e3b',3);rect(c,mid-5,baseY-30,2,3,'#e5bd6e');rect(c,mid+4,baseY-30,2,3,'#e5bd6e');
      rect(c,doorX-14,baseY,84,8,'#ddd4b2');rect(c,doorX-23,baseY+8,102,10,'#bcb899');
      for(let i=0;i<6;i++){this.bush(c,x+16+i*18,baseY-5,.4);this.bush(c,x+w-16-i*18,baseY-5,.4);}
      // Ivy has deliberate large leaf masses, no visual noise.
      for(let i=0;i<7;i++){const xx=x+18+i*4,yy=baseY-i*17;ellipse(c,xx,yy,12,9,i%2?'#58764d':'#6c8753');}
    }
    window(c,x,y,w,h,indoor) {
      rect(c,x-5,y-5,w+10,h+10,'#736956');rect(c,x-2,y-2,w+4,h+4,'#e5d3a7');rect(c,x+3,y+3,w-6,h-6,indoor?'#94b3aa':'#486b6a');
      poly(c,[[x+3,y+3],[x+w*.6,y+3],[x+3,y+h*.72]],indoor?'#c1d1b2':'#8ca5a0');
      rect(c,x+w/2-2,y,4,h,'#d5c59e');rect(c,x,y+h*.4,w,4,'#d5c59e');rect(c,x-7,y+h+4,w+14,6,'#a99b78');
      if(indoor){poly(c,[[x-4,y-4],[x+15,y-4],[x+9,y+h-5],[x-4,y+h+8]],'#a8b3a4');poly(c,[[x+w+4,y-4],[x+w-15,y-4],[x+w-9,y+h-5],[x+w+4,y+h+8]],'#a8b3a4');}
    }
    pond(c,x,y,w,h,time) {
      ellipse(c,x+w/2+4,y+h/2+7,w/2+12,h/2+10,'#4e754c');
      ellipse(c,x+w/2,y+h/2,w/2+6,h/2+6,'#adc18a');
      ellipse(c,x+w/2,y+h/2,w/2,h/2,'#5f9291');
      ellipse(c,x+w*.51,y+h*.52,w*.42,h*.4,'#679fa0');
      ellipse(c,x+w*.45,y+h*.48,w*.28,h*.28,'#78acab');
      for(let i=0;i<16;i++){const a=noise(i,7)*Math.PI*2,r=Math.sqrt(noise(i,9))*.8;const xx=x+w/2+Math.cos(a)*r*w/2,yy=y+h/2+Math.sin(a)*r*h/2;line(c,xx+Math.sin(time*.001+i)*5,yy,xx+12+(i%3)*8,yy,'#b7d6c05c',2);}
      for(let i=0;i<4;i++){let xx=x+w*(.2+i*.18),yy=y+h*(.3+noise(i,7)*.5);ellipse(c,xx,yy,9,4,'#477e57');line(c,xx,yy,xx+6,yy-2,'#86ab62',1);if(i===2)this.flower(c,xx,yy-4,'#e5b6b8',.7);}
      for(let i=0;i<8;i++){const a=(i+2)*.7,xx=x+w/2+Math.cos(a)*w*.5,yy=y+h/2+Math.sin(a)*h*.5;this.rock(c,xx,yy,.35+noise(i,7)*.2);if(i%2)this.grassTuft(c,xx+12,yy,1.5);}
    }
    farmBed(c) {
      // A light, loose soil foundation separates untouched ground from the dark beds.
      // This is drawn once in the background cache, at two world pixels per source pixel.
      c.save();c.translate(420,522);c.scale(2,2);
      const shape=[[5,0],[198,0],[198,2],[202,2],[202,5],[204,5],[204,120],[201,120],[201,124],[197,124],[197,126],[6,126],[6,124],[2,124],[2,120],[0,120],[0,6],[2,6],[2,2],[5,2]];
      poly(c,shape,'#ac7b4f');
      c.save();c.beginPath();shape.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();
      rect(c,4,3,196,119,'#b88857');
      rect(c,6,3,191,1,'#cf9c65');rect(c,3,6,1,113,'#c29461');
      rect(c,4,122,194,2,'#95623f');rect(c,200,6,2,114,'#9d6b45');
      for(let i=0;i<34;i++){
        const x=7+Math.floor(noise(i,21,4)*189),y=7+Math.floor(noise(i,37,9)*112),w=2+(i%3===0?2:0);
        rect(c,x,y,w,1,i%4===0?'#cd9c6a':'#a9764b');
        if(i%3===0){rect(c,x+1,y+1,w-1,1,'#bf8c59');rect(c,x+1,y-1,2,1,'#c69865');}
      }
      c.restore();c.restore();
    }
    soilTile(mask,watered,variant=0,corners=0,seeded=false) {
      const key=mask+':'+(watered?1:0)+':'+variant+':'+corners+':'+Number(seeded);
      if(this.soilTiles.has(key))return this.soilTiles.get(key);
      // Draw at a true 24px source resolution. Every visible pixel becomes 2x2 world pixels.
      const size=24,tile=document.createElement('canvas');tile.width=size;tile.height=size;
      const d=tile.getContext('2d'),shape=new Uint8Array(size*size);
      const left=mask&1?0:2,right=mask&2?size:size-2,top=mask&4?0:2,bottom=mask&8?size:size-2;
      const fill=watered?'#735039':'#9b613b',shade=watered?'#5d3d2e':'#7c482d';
      const edge=watered?'#4b3328':'#663d29',light=watered?'#896247':'#b77a49';
      const high=watered?'#a27c55':'#d09860',ridge=watered?'#7c573d':'#aa7042';
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
        if(!(mask&1)&&!(mask&4)&&x-left+y-top<3)continue;
        if(!(mask&2)&&!(mask&4)&&right-1-x+y-top<3)continue;
        if(!(mask&1)&&!(mask&8)&&x-left+bottom-1-y<3)continue;
        if(!(mask&2)&&!(mask&8)&&right-1-x+bottom-1-y<3)continue;
        // Concave corners keep L-shaped beds connected without filling the missing square.
        if(corners&1&&x+y<2)continue;
        if(corners&2&&size-1-x+y<2)continue;
        if(corners&4&&x+size-1-y<2)continue;
        if(corners&8&&size*2-2-x-y<2)continue;
        shape[y*size+x]=1;
      }
      const inside=(x,y)=>x>=0&&y>=0&&x<size&&y<size&&shape[y*size+x];
      for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(inside(x,y)){
        // An adjacent tile continues the surface, so its shared border has no outline.
        const above=y===0?!!(mask&4):inside(x,y-1),below=y===size-1?!!(mask&8):inside(x,y+1);
        const before=x===0?!!(mask&1):inside(x-1,y),after=x===size-1?!!(mask&2):inside(x+1,y);
        d.fillStyle=!below||!after?edge:!above?light:!before?shade:fill;d.fillRect(x,y,1,1);
      }
      const pixel=(x,y,color)=>{if(inside(x,y)&&inside(x,y-1)&&inside(x,y+1)&&(x===0?mask&1:inside(x-1,y))&&(x===size-1?mask&2:inside(x+1,y))){d.fillStyle=color;d.fillRect(x,y,1,1);}};
      // Staggered, rounded earth ridges. Broken stepped shadows avoid straight
      // plank-like bands, while their spacing still reads as cultivated soil.
      const mounds=variant?[[2,5,7],[13,6,8],[6,12,9],[0,19,8],[16,19,7]]:[[4,5,8],[17,6,7],[0,12,8],[12,13,9],[5,19,9]];
      for(const [x,y,w]of mounds){
        for(let k=1;k<w-1;k++)pixel(x+k,y,ridge);
        for(let k=2;k<w-2;k++)pixel(x+k,y-1,light);
        for(let k=0;k<w;k++)pixel(x+k,y+1,ridge);
        for(let k=1;k<w-1;k++)pixel(x+k,y+2,shade);
        for(let k=3;k<w-3;k++)pixel(x+k,y+3,shade);
        pixel(x,y,shade);pixel(x+w-1,y+1,fill);
      }
      for(const [x,y]of variant?[[10,3],[20,15]]:[[3,15],[13,9]]){
        pixel(x,y,light);pixel(x+1,y,high);pixel(x+1,y+1,shade);
      }
      if(seeded){
        // Staggered seeds are part of the ground tile so they follow its
        // projection, wet soil and connected edges at every zoom level.
        const seeds=variant?[[6,9],[16,7],[10,16],[18,17]]:[[6,7],[16,9],[6,17],[15,16]];
        for(const [x,y] of seeds){
          for(const [dx,dy] of [[-1,0],[0,-1],[1,-1],[2,0],[1,1],[0,1]])pixel(x+dx,y+dy,'#4d3329');
          pixel(x,y,'#f0d79c');
          pixel(x+1,y,'#cfaa68');
          pixel(x+1,y-1,'#e3bf7b');
        }
      }
      this.soilTiles.set(key,tile);return tile;
    }
    plot(c,p,i,state) {
      const x=p.x*T,y=p.y*T,watered=p.watered||state.weather==='rain';
      if(!this.visible(x+T/2,y+T/2,T))return;
      if(!p.tilled){rect(c,x+1,y+1,T-2,T-2,'#a48b59');for(let k=0;k<4;k++){rect(c,x+8+k*8,y+12+(k%2)*10,3,3,'#867045');}return;}
      const adjacent=(dx,dy)=>this.plotLookup?.get((p.x+dx)+','+(p.y+dy))?.tilled;
      const mask=(adjacent(-1,0)?1:0)|(adjacent(1,0)?2:0)|(adjacent(0,-1)?4:0)|(adjacent(0,1)?8:0);
      const corners=((mask&5)===5&&!adjacent(-1,-1)?1:0)|((mask&6)===6&&!adjacent(1,-1)?2:0)|((mask&9)===9&&!adjacent(-1,1)?4:0)|((mask&10)===10&&!adjacent(1,1)?8:0);
      c.save();c.imageSmoothingEnabled=false;c.drawImage(this.soilTile(mask,watered,(p.x+p.y)%2,corners,!!p.crop&&!(p.growth>0)),x,y,T,T);c.restore();
    }
    cropBaseOffset(p) {
      const days=this.model.CROPS[p.crop]?.days||3;
      return p.growth<days?T/2:32;
    }
    plotCrop(c,p,state) {
      if(!p.tilled||!p.crop||!(p.growth>0))return;
      const x=p.x*T,y=p.y*T;
      if(!this.visible(x+T/2,y+T/2,T))return;
      if(p.crop){
        const def=this.model.CROPS[p.crop]||{}; const days=def.days||def.growDays||def.growthDays||def.grow||3;
        const ratio=clamp((p.growth||0)/days,0,1);
        const xx=x+T/2,yy=y+this.cropBaseOffset(p);
        shadow(c,xx,yy,12+ratio*4,5);
        if(this.art['crop_'+p.crop])this.crop(c,p.crop,xx,yy,ratio);
        else if(ratio<.25&&this.art.kitchenGoods){
          const f=this.atlasFrame('kitchenGoods',5,5,23),h=17+ratio*22,w=h*f.sw/f.sh;
          this.drawInked(c,f.img,xx-w/2,yy-h,w,h,true);
        }else if(ratio<.25){
          rect(c,xx-2,yy-8,4,8,'#548144');
          rect(c,xx-10,yy-12,8,4,'#6e9e48');rect(c,xx-8,yy-8,8,4,'#81b153');
          rect(c,xx+2,yy-14,8,4,'#8bb858');rect(c,xx,yy-10,8,4,'#76a64e');
          rect(c,xx-8,yy-12,4,2,'#aecb73');rect(c,xx+6,yy-14,4,2,'#bdd47d');
        }
        else this.crop(c,p.crop,xx,yy,ratio);
        if(ratio>=1){rect(c,xx+13,yy-34,4,4,'#e7d887');}
      }
    }
    crop(c,id,x,y,ratio=1) {
      const def=this.model.CROPS[id];
      if(def&&this.art['crop_'+id]){
        const f=this.atlasFrame('crop_'+id,2,2,ratio>=1?3:2),h=({tall:46,vine:42,bush:36,ground:34,leafy:30}[def.look]||36)*(ratio<.25?.46+ratio:.62+ratio*.38),w=f.sw/f.sh*h;
        c.save();c.imageSmoothingEnabled=true;this.drawInked(c,f.img,x-w/2,y-h+(ratio>=1?8:0),w,h,true);c.restore();return;
      }
      if(def?.look&&!this.art['crop_'+id]){this.lookCrop(c,def,x,y,ratio);return;}
      if(this.art.tools&&ratio>.45&&id!=='white_strawberry'){
        const index={turnip:5,carrot:6,strawberry:7,potato:8,herb:9,rose:10}[id],frame=this.atlasFrame('tools',4,3,index===undefined?5:index);
        const h=(id==='rose'?42:36)*(.65+ratio*.35),w=frame.sw/frame.sh*h;c.save();c.imageSmoothingEnabled=true;c.drawImage(frame.img,frame.sx,frame.sy,frame.sw,frame.sh,x-w/2,y-h+8,w,h);c.restore();return;
      }
      const s=.6+ratio*.4;c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
      if(id==='rose'){
        rect(c,-2,-24,4,23,'#4f7442');poly(c,[[-1,-12],[-12,-19],[-10,-8]],'#6c983f');poly(c,[[1,-14],[13,-22],[10,-11]],'#7ca74b');
        ellipse(c,-5,-27,8,7,'#b95770');ellipse(c,5,-28,8,7,'#cb6880');ellipse(c,0,-34,8,7,'#e18d9c');ellipse(c,0,-27,6,6,'#ecacb0');
      }else if(id==='strawberry'||id==='white_strawberry'){
        for(let i=0;i<5;i++)poly(c,[[0,-4],[Math.cos(i*1.3)*17,-13+Math.sin(i*1.3)*8],[Math.cos(i*1.3)*7,-1]],i%2?'#4f843e':'#75a547');
        if(ratio>.55){const pale=id==='white_strawberry';poly(c,[[-12,-6],[-3,-8],[-2,-3],[-6,6],[-12,2]],pale?'#f1dec2':'#c94f53');poly(c,[[4,-10],[14,-8],[13,-1],[8,5],[4,-1]],pale?'#fff1d5':'#e06c5e');rect(c,-9,-3,2,2,pale?'#ce7180':'#efd690');rect(c,8,-4,2,2,pale?'#ce7180':'#efd690');}
      }else if(id==='herb'){
        for(let i=0;i<6;i++){let xx=(i-2.5)*5;line(c,0,0,xx,-20-(i%2)*7,'#527e42',2);ellipse(c,xx,-21-(i%2)*7,6,3,i%2?'#a8bc6c':'#85a956');}
      }else if(id==='carrot'){
        if(ratio>.5)poly(c,[[-7,-7],[7,-7],[5,3],[0,8],[-4,1]],'#dd9550');
        for(let i=0;i<5;i++){let xx=(i-2)*5;line(c,0,-5,xx,-23-(i%2)*4,'#437d44',3);line(c,xx*.6,-15,xx+5,-22,'#73a94c',3);}
      }else if(id==='potato'){
        for(let i=0;i<5;i++)ellipse(c,(i-2)*5,-12-(i%2)*8,8,7,i%2?'#76934b':'#5a7e43');
        if(ratio>.6){ellipse(c,-8,0,8,5,'#c4a472');ellipse(c,5,2,9,6,'#d0b17c');rect(c,4,0,2,2,'#a28758');}
      }else{
        if(ratio>.4){ellipse(c,0,-3,12,10,'#e5dfbf');ellipse(c,-2,-6,11,7,'#c5a5bf');ellipse(c,-5,-7,5,3,'#dbc2d2');poly(c,[[-4,3],[4,3],[0,11]],'#e5dfbf');}
        poly(c,[[0,-10],[-13,-23],[-8,-26],[1,-16]],'#6d9b43');poly(c,[[1,-9],[6,-29],[12,-27],[7,-13]],'#8ab04a');poly(c,[[-1,-10],[-3,-30],[3,-31],[5,-14]],'#83a943');
      }
      c.restore();
    }
    // Placeholder pixel crops for the seasonal set until their atlas art arrives.
    lookCrop(c,def,x,y,ratio){
      const s=.6+ratio*.4,ripe=ratio>.55,fruit=def.color,leaf=def.leaf||'#5f8f45',dark='#4a7338';
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
      if(def.look==='vine'){
        rect(c,-1,-30,2,30,'#8b6a43');rect(c,-6,-30,12,2,'#8b6a43');
        for(let i=0;i<4;i++){ellipse(c,(i%2?5:-5),-8-i*6,7,4,i%2?leaf:dark);}
        if(ripe)for(const [fx,fy] of [[-6,-12],[6,-18],[-4,-24]])ellipse(c,fx,fy,4.5,5,fruit);
      }else if(def.look==='bush'){
        for(let i=0;i<6;i++)ellipse(c,Math.cos(i)*8,-10-Math.sin(i*1.7)*6,8,6,i%2?leaf:dark);
        if(ripe)for(const [fx,fy] of [[-7,-9],[0,-15],[7,-10],[3,-5],[-3,-18]])ellipse(c,fx,fy,2.6,2.6,fruit);
      }else if(def.look==='tall'){
        for(let i=0;i<3;i++)rect(c,-5+i*4,-34+i*2,3,34-i*2,i===1?leaf:dark);
        poly(c,[[-2,-20],[-14,-30],[-10,-18]],leaf);poly(c,[[2,-16],[14,-28],[10,-14]],dark);
        if(ripe){if(def.id==='corn'){ellipse(c,6,-18,4,9,fruit);rect(c,5,-28,2,4,'#c9a24a');}else if(def.id==='leek'){rect(c,-6,-6,12,6,fruit);}else for(let i=0;i<4;i++)ellipse(c,(i%2?4:-4),-6-i*6,3.6,3.6,fruit);}
      }else if(def.look==='ground'){
        for(let i=0;i<5;i++){line(c,0,0,(i-2)*7,-14-(i%2)*6,dark,2);ellipse(c,(i-2)*7,-15-(i%2)*6,7,5,i%2?leaf:dark);}
        if(ripe){if(def.id==='pumpkin'){ellipse(c,0,-2,13*ratio,9*ratio,fruit);ellipse(c,-5,-2,5,8,'#c86d24');rect(c,-1,-12,2,4,'#5f6b32');}else{ellipse(c,-6,1,7,4,fruit);ellipse(c,6,2,7,4,fruit);}}
      }else{
        for(let i=0;i<7;i++)ellipse(c,Math.cos(i*.9)*7,-6-Math.sin(i*.9)*5-(i%3)*2,7,5,i%2?leaf:dark);
      }
      c.restore();
    }
    target(c,t,time) {
      const x=Math.floor(t.x/T)*T,y=Math.floor(t.y/T)*T;
      const a=.55+.15*Math.sin(time*.006);c.save();c.globalAlpha=a;
      rect(c,x+2,y+2,T-4,T-4,'#fff0b51a');c.strokeStyle='#fff1b4';c.lineWidth=2;
      for(const [xx,yy,sx,sy]of [[x+3,y+3,1,1],[x+T-3,y+3,-1,1],[x+3,y+T-3,1,-1],[x+T-3,y+T-3,-1,-1]]){line(c,xx,yy,xx+sx*10,yy,'#fff1b4',2);line(c,xx,yy,xx,yy+sy*10,'#fff1b4',2);}c.restore();
    }
    interactionMarker(c,t) {
      const x=Math.round(t.x),y=Math.round(t.y)+5;
      for(const [xx,yy,sx,sy]of [[x-18,y-6,1,1],[x+18,y-6,-1,1],[x-18,y+6,1,-1],[x+18,y+6,-1,-1]]){
        rect(c,xx+(sx<0?-7:0),yy,8,2,'#f8e1a4');rect(c,xx,yy+(sy<0?-4:0),2,5,'#f8e1a4');
      }
    }

    object(c,o,map,state,time) {
      const x=o.x*T,y=o.y*T;if(!this.visible(x,y))return;
      const selected=this.interactionTarget?.id===o.id&&this.interactionTarget?.kind===o.kind;
      switch(o.kind){
        case 'shop':this.shop(c,x,y);break;
        case 'ship':case 'shipping':this.shipping(c,x,y);break;
        case 'bed':if(!(map.solids||[]).some(s=>s.kind==='bed'))this.bed(c,x,y);break;
        case 'stove':this.stove(c,x,y);break;
        case 'workbench':this.workbench(c,x,y);break;
        case 'greenhouse':if(!(map.solids||[]).some(s=>s.kind==='greenhouse'))this.greenhouse(c,x-80,y-90,160,100,!!state.flags?.greenhouseRestored);break;
        case 'gather':this.gather(c,x,y,o,time);break;
        case 'chest':this.chest(c,x,y,!!(state.openedChests?.[map.id+':'+o.id]||state.flags?.chestOpened||state.flags?.[o.id]));break;
        case 'sign':this.sign(c,x,y,o.label||'');break;
        case 'well':this.well(c,x,y);break;
        default:if(o.resource)this.gather(c,x,y,o,time);break;
      }
      if(selected&&['shop','ship','bed','stove','workbench','chest','gather'].includes(o.kind)){
        this.label(c,x,y-65,'X · '+(o.label||({shop:'씨앗 상자',ship:'출하함',bed:'잠들기',stove:'요리',workbench:'작업대',chest:'물자 상자',gather:'채집'}[o.kind])),'#ecdbad');
      }
    }
    tree(c,x,y,scale=1,dark=false,seed=0) {
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
      shadow(c,10,1,48,16);rect(c,-11,-54,22,57,'#4f4633');rect(c,-7,-52,9,55,'#78603f');rect(c,4,-48,5,47,'#574b34');poly(c,[[-10,-2],[-20,8],[-12,9],[-3,1]],'#66543a');
      const cols=dark?['#29483e','#355c46','#46754e','#588456','#71915a']:['#365b3c','#4c773f','#668e46','#83a855','#a0bc64'];
      const chunks=[[-30,-71,32,32,0],[29,-78,31,32,0],[0,-108,40,31,1],[-24,-101,34,27,2],[29,-106,30,26,2],[-10,-132,29,24,3],[12,-118,33,27,3],[-30,-83,29,23,2],[10,-80,35,23,1],[5,-105,30,24,3],[-9,-130,21,14,4]];
      chunks.forEach(([xx,yy,rx,ry,ci])=>{ellipse(c,xx,yy,rx,ry,cols[ci]);});
      for(let i=0;i<17;i++){const xx=-42+noise(i,Math.round(seed*90))*84,yy=-132+noise(i+10,3)*65;rect(c,xx,yy,4+noise(i,7)*7,3,cols[i%2?3:4]+'65');}
      c.restore();
    }
    bush(c,x,y,s=1,dark=false){c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,2,30,10,'#263c2e30');ellipse(c,-12,-8,20,15,dark?'#365b43':'#587f40');ellipse(c,12,-10,20,17,dark?'#466e49':'#739345');ellipse(c,0,-17,22,14,dark?'#50794c':'#89a754');rect(c,-12,-22,8,3,dark?'#6c8a53':'#a9bd62');rect(c,11,-13,7,3,dark?'#698851':'#9fb85e');c.restore();}
    // 고정 채집물과 매일 생기는 채집물의 발 위치를 일치시킨다.
    gardenDebris(c,x,y,kind,variant=0,hits=0,scale=1){
      const spec=debrisFrames[kind];
      if(!spec)return false;
      const [key,first,count,width]=spec;
      const f=this.atlasFrame(key,4,4,first+((variant&3)%count));
      if(!f)return false;
      const w=Math.round(width*scale),h=Math.max(1,Math.round(w*f.sh/f.sw));
      const left=Math.round(x-w/2),base=Math.round(y);
      c.save();c.imageSmoothingEnabled=false;
      ellipse(c,x,base-1,w*.47,Math.max(2,w*.115),'#2e252c50');
      ellipse(c,x,base-1,w*.32,Math.max(1,w*.06),'#21182c60');
      this.drawInked(c,f.img,left,base-h,w,h,'prop');
      // Show damage on the surface without moving the sprite or changing its variant.
      if(hits&&(kind==='stone'||kind==='rock'||kind==='ore')){
        for(const [dx,dy] of [[3,-9],[1,-7],[0,-5],[2,-3],[1,-1],[-1,1],[-2,3]]){
          rect(c,x+dx-1,base-Math.round(h*.46)+dy,4,2,'#392c3b');
          rect(c,x+dx+3,base-Math.round(h*.46)+dy,1,2,'#fcecca');
        }
        if(hits>1)for(const [dx,dy] of [[1,-5],[4,-4],[7,-3],[8,-1],[10,1],[12,2]]){
          rect(c,x+dx,base-Math.round(h*.46)+dy,3,2,'#392c3b');
        }
      }
      if(hits&&kind==='log')for(let i=0;i<hits&&i<2;i++){
        const xx=x-6+i*11, yy=base-Math.round(h*.68);
        for(let j=0;j<5;j++){
          rect(c,xx+j,yy+j*2,6,2,'#4e2b29');
          rect(c,xx+j+1,yy+j*2,4,2,j>2?'#de9955':'#ffe8a1');
        }
      }
      c.restore();return true;
    }
    grassTuft(c,x,y,s=1){if(this.gardenDebris(c,x,y,'weed',0,0,s*.77))return;c.save();c.translate(x,y);c.scale(s,s);for(let i=0;i<5;i++)poly(c,[[0,4],[(i-2)*5,-14-noise(i,4)*10],[(i-2)*7+4,-1]],i%2?'#638b43':'#8ba955');c.restore();}
    rock(c,x,y,s=1){if(this.gardenDebris(c,x,y,'stone',Math.round(x+y),0,s*1.24))return;c.save();c.translate(x,y);c.scale(s,s);shadow(c,3,4,24,9);poly(c,[[-25,2],[-22,-18],[-10,-30],[13,-27],[26,-9],[21,7],[-12,11]],'#79837c','#515e55',2);poly(c,[[-22,-18],[-10,-30],[13,-27],[18,-17],[-3,-13]],'#a1a697');poly(c,[[18,-17],[26,-9],[21,7],[6,7]],'#626f67');line(c,-9,-14,-17,1,'#c1c2ab60',2);c.restore();}
    flower(c,x,y,color,s=1){line(c,x,y,x,y-10*s,'#5c7f3d',2);for(let i=0;i<5;i++)ellipse(c,x+Math.cos(i*1.257)*4*s,y-12*s+Math.sin(i*1.257)*4*s,3.7*s,3.7*s,color);ellipse(c,x,y-12*s,2*s,2*s,'#e7c778');}
    flowerbed(c,x,y,w,h,color){rect(c,x,y,w,h,'#7b6b45');rect(c,x,y+h-5,w,8,'#bcb08b');for(let i=0;i<w/15;i++){this.flower(c,x+8+i*15,y+h-5-noise(i,w)*12,color,.65+noise(i,h)*.3);}}
    fence(c,x,y,w,vertical=false){if(vertical){for(let i=0;i<w;i+=24){rect(c,x-5,y+i-16,10,28,'#8d7850');rect(c,x-3,y+i-17,6,4,'#d0bc83');}rect(c,x-2,y-10,4,w,'#b5a06d');return;}rect(c,x,y-19,w,5,'#c3ad77');rect(c,x,y-8,w,5,'#a18a5a');for(let i=0;i<=w;i+=27){poly(c,[[x+i-5,y+5],[x+i-5,y-25],[x+i,y-30],[x+i+5,y-25],[x+i+5,y+5]],'#c1a875','#756746',1);rect(c,x+i-3,y-24,2,27,'#dfcc91');}}
    greenhouse(c,x,y,w,h,repaired){shadow(c,x+w/2,y+h,w*.55,13);rect(c,x,y+h*.25,w,h*.75,'#52776f');poly(c,[[x-6,y+h*.28],[x+w/2,y-25],[x+w+6,y+h*.28]],repaired?'#9abdb1':'#7b9690','#dde0be',3);rect(c,x+5,y+h*.28,w-10,h*.72,repaired?'#98b5a7':'#718f83');for(let i=0;i<5;i++){const xx=x+i*w/4;line(c,xx,y+h*.26,xx,y+h,'#d4d2ad',4);line(c,xx,y+h*.26,x+w/2,y-25,'#d4d2ad',3);}line(c,x,y+h*.62,x+w,y+h*.62,'#cccbaa',3);for(let i=0;i<4;i++)this.bush(c,x+20+i*(w-40)/3,y+h-5,.55,true);rect(c,x+w/2-15,y+h*.52,30,h*.48,'#d2d0ad');rect(c,x+w/2-12,y+h*.55,24,h*.42,'#507466');if(!repaired){line(c,x+12,y+h*.35,x+w-14,y+h*.8,'#87694c',9);line(c,x+w-12,y+h*.35,x+13,y+h*.8,'#ad8a58',8);}rect(c,x-4,y+h,w+8,8,'#867b60');}
    mushrooms(c,x,y,seed){for(let i=0;i<3;i++){let xx=x+(i-1)*10,yy=y+(i%2)*6;rect(c,xx-2,yy-9,4,10,'#d9cdaa');ellipse(c,xx,yy-10,7,4,seed%2?'#b58162':'#b66d5c');rect(c,xx-3,yy-12,2,2,'#e4d7b3');}}
    tent(c,x,y,w,h,color){shadow(c,x,y+4,w*.55,13);poly(c,[[x-w/2,y],[x,y-h],[x+w/2,y]],color,'#443e35',3);poly(c,[[x,y-h],[x+w/2,y],[x+w*.72,y-h*.12],[x+w*.24,y-h*.95]],'#5c5e49','#3a4035',2);poly(c,[[x-w*.22,y],[x,y-h*.7],[x+w*.2,y]],'#353d35');line(c,x,y-h-6,x,y-h*.4,'#c7b68b',3);line(c,x-w/2,y,x-w*.64,y+11,'#c9b98d',2);}
    logs(c,x,y){for(let i=0;i<3;i++){rect(c,x-35,y+i*7,70,7,'#6c513a');ellipse(c,x-35,y+i*7+3,5,4,'#b29466');ellipse(c,x+35,y+i*7+3,4,4,'#87704c');}}
    // 비 오는 날 모닥불은 꺼져서, 젖은 장작과 가는 연기만 남는다.
    fire(c,x,y,t,out){
      if(out){shadow(c,x,y,28,10);for(let i=0;i<7;i++){const a=i*.9;this.rock(c,x+Math.cos(a)*25,y+Math.sin(a)*10,.22);}
        ellipse(c,x,y-2,17,6,'#2b2621');poly(c,[[x-16,y-2],[x+12,y-9],[x+15,y-5],[x-13,y+2]],'#4a3a2c');poly(c,[[x-12,y-9],[x+16,y-1],[x+13,y+3],[x-15,y-5]],'#3c3026');ellipse(c,x+2,y-4,4,2,'#5c5048');
        c.save();for(let i=0;i<3;i++){const k=((t*.0006+i/3)%1);c.globalAlpha=.35*(1-k);ellipse(c,x+Math.sin(t*.002+i*2)*6+k*10,y-12-k*46,4+k*9,3+k*6,'#c8ccd0');}c.restore();return;}
      shadow(c,x,y,28,10);for(let i=0;i<7;i++){const a=i*.9;this.rock(c,x+Math.cos(a)*25,y+Math.sin(a)*10,.22);}poly(c,[[x-15,y],[x-8,y-18],[x-4,y-8],[x+1,y-31-Math.sin(t*.012)*5],[x+7,y-12],[x+13,y-22],[x+17,y]],'#c88649');poly(c,[[x-8,y],[x-4,y-19],[x+2,y-12],[x+6,y-24],[x+11,y]],'#f1c272');ellipse(c,x,y-3,7,5,'#ffe2a0');}
    table(c,x,y,w,h){shadow(c,x+w/2,y+h,w*.55,12);rect(c,x+7,y+h-12,9,22,'#4d3f30');rect(c,x+w-16,y+h-12,9,22,'#4d3f30');rect(c,x,y-12,w,h,'#5f4d37');rect(c,x+4,y-16,w-8,h-4,'#b19063');rect(c,x+8,y-13,w-16,4,'#cfac76');if(w>80){rect(c,x+w*.24,y-14,w*.52,h-8,'#e8dbb4');ellipse(c,x+w/2,y+h*.3,14,9,'#c9c8a5');ellipse(c,x+w/2,y+h*.3,10,6,'#eee2bd');this.flower(c,x+w/2,y+h*.1,'#c29bc1',.7);}}
    counter(c,x,y,w,h){rect(c,x,y,w,h,'#68543b');rect(c,x+4,y+4,w-8,h-4,'#9a825a');for(let xx=x+5;xx<x+w-20;xx+=44){rect(c,xx,y+8,38,h-17,'#b69b6b');rect(c,xx+28,y+14,4,3,'#5e5842');}rect(c,x-3,y-10,w+6,15,'#c5c1a0');rect(c,x-3,y-10,w+6,3,'#e4ddbb');}
    shed(c,x,y,w,h){rect(c,x,y-45,w,h+45,'#846e49');for(let xx=x+5;xx<x+w;xx+=18){rect(c,xx,y-43,14,h+40,'#9d8255');rect(c,xx,y-42,2,h+39,'#c3a66c');}poly(c,[[x-9,y-43],[x+w/2,y-80],[x+w+9,y-43]],'#48664f','#314b3e',3);rect(c,x+w*.35,y-30,w*.3,h+30,'#574d35');rect(c,x+w*.36,y-27,w*.28,h+27,'#6c5d3e');rect(c,x+w*.57,y+2,3,4,'#d1b87c');}
    crate(c,x,y){shadow(c,x,y,23,8);rect(c,x-22,y-29,44,32,'#896f48');rect(c,x-24,y-33,48,7,'#c09e65');rect(c,x-22,y-28,5,31,'#c2a46c');rect(c,x+17,y-28,5,31,'#c2a46c');line(c,x-16,y-24,x+15,y-2,'#b49761',5);line(c,x-16,y-2,x+15,y-24,'#ad8b58',4);}
    shelf(c,x,y,w,h){rect(c,x,y-25,w,h+25,'#51452f');for(let yy=y-17;yy<y+h;yy+=42){rect(c,x+6,yy,w-12,33,'#786342');for(let i=0;i<5;i++){const xx=x+12+i*(w-24)/5;rect(c,xx,yy+5,10+(i%2)*2,25,['#8b6350','#768573','#b39d67','#576b68','#a4a188'][i]);rect(c,xx+2,yy+8,6,2,'#e1cca270');}rect(c,x+4,yy+34,w-8,6,'#b49864');}rect(c,x,y-30,w,8,'#b49864');}
    shop(c,x,y){shadow(c,x,y,48,12);rect(c,x-35,y-31,70,36,'#8a7149');rect(c,x-39,y-40,78,13,'#c4a26b');rect(c,x-37,y-35,74,5,'#dfbf82');for(let i=0;i<4;i++){rect(c,x-28+i*15,y-55,12,15,['#c2b882','#a9b78a','#c39476','#aaa2a5'][i]);rect(c,x-25+i*15,y-50,6,6,['#74934a','#516d47','#c19b48','#b87b83'][i]);}rect(c,x-43,y-85,5,74,'#695239');rect(c,x+38,y-85,5,74,'#695239');poly(c,[[x-49,y-84],[x-34,y-106],[x+34,y-106],[x+49,y-84]],'#577c62','#365344',2);for(let i=0;i<7;i++)rect(c,x-46+i*14,y-84,13,9,i%2?'#8fa580':'#587e62');rect(c,x-35,y-24,70,4,'#d0aa6d');}
    prop(c,x,y,index,width){const frame=this.atlasFrame('props',2,2,index);if(!frame)return false;const h=Math.round(frame.sh/frame.sw*width);shadow(c,x,y,width*.38,5);c.save();c.imageSmoothingEnabled=false;c.drawImage(frame.img,frame.sx,frame.sy,frame.sw,frame.sh,Math.round(x-width/2),Math.round(y-h+3),width,h);c.restore();return true;}
    shipping(c,x,y){if(this.prop(c,x,y,this.shippingOpen?1:0,64))return;this.crate(c,x,y);}
    bed(c,x,y){shadow(c,x,y+5,35,13);rect(c,x-28,y-69,56,77,'#574b38');rect(c,x-24,y-65,48,71,'#c4b58f');rect(c,x-22,y-43,44,46,'#6d8c79');rect(c,x-19,y-41,38,5,'#a4baa0');rect(c,x-21,y-61,42,20,'#e6d9b4');rect(c,x-17,y-57,34,12,'#f7edc9');rect(c,x-30,y-76,60,9,'#8d7551');rect(c,x-30,y-2,60,12,'#89724d');for(const xx of[x-30,x+25]){rect(c,xx,y-78,5,92,'#6f593e');ellipse(c,xx+2,y-79,5,4,'#b29661');}}
    stove(c,x,y){shadow(c,x,y,31,10);rect(c,x-30,y-42,60,47,'#394743');rect(c,x-27,y-39,54,4,'#a6a48c');rect(c,x-24,y-27,48,25,'#263631');rect(c,x-20,y-23,40,17,'#6c4e36');rect(c,x-14,y-18,28,7,'#bf8b48');rect(c,x-34,y-47,68,8,'#7b8272');ellipse(c,x-15,y-47,11,6,'#283c36');ellipse(c,x+16,y-47,11,6,'#283c36');rect(c,x-24,y-65,20,18,'#9da591');ellipse(c,x-14,y-65,10,4,'#c6cab0');line(c,x-16,y-74,x-11,y-81,'#d9d8b670',2);}
    workbench(c,x,y){this.table(c,x-39,y-35,78,32);rect(c,x-28,y-43,30,7,'#b7b8a0');rect(c,x-24,y-48,8,7,'#59615a');line(c,x+10,y-47,x+25,y-32,'#d3b079',5);rect(c,x+6,y-52,17,8,'#6e7a73');rect(c,x-31,y-20,62,12,'#5d4f39');}
    gather(c,x,y,o,time){const r=o.resource||o.item||'herb';
      const kind={fiber:'weed',timber:'log',stone:'stone',iron:'ore',herb:'herbp',mushroom:'shroom'}[r];
      if(kind&&this.gardenDebris(c,x,y,kind,Math.round(x/T+y/T),0,r==='timber'?.82:1.08))return;
      if(r==='truffle'||r==='amber'){
        const f=this.atlasFrame('forestGoods',6,6,r==='truffle'?33:2);
        if(f){
          const w=34,h=Math.round(w*f.sh/f.sw);
          shadow(c,x,y,w*.45,5);c.save();c.imageSmoothingEnabled=false;
          this.drawInked(c,f.img,Math.round(x-w/2),Math.round(y-h),w,h,'prop');c.restore();return;
        }
      }
      const n={fiber:0,timber:1,stone:2,iron:3}[r];
      if(n!=null&&this.art.goods){
        const frame=this.atlasFrame('goods',3,3,n),size=[34,41,39,35][n];
        const w=Math.round(size*frame.sw/Math.max(frame.sw,frame.sh)),h=Math.round(size*frame.sh/Math.max(frame.sw,frame.sh));
        shadow(c,x,y,w*.48,6);c.save();c.imageSmoothingEnabled=true;
        this.drawInked(c,frame.img,x-w/2,y-h+4,w,h,'prop');c.restore();return;
      }
      if(/wood|timber/.test(r))this.logs(c,x,y);else if(/stone|iron/.test(r))this.rock(c,x,y,/iron/.test(r)?.85:.62);else if(/fiber/.test(r))this.grassTuft(c,x,y,1.4);else this.crop(c,/berry/.test(r)?'strawberry':'herb',x,y,1);}
    chest(c,x,y,open){if(this.prop(c,x,y,open?3:2,64))return;this.crate(c,x,y);}
    sign(c,x,y,label){rect(c,x-3,y-27,6,30,'#79613d');rect(c,x-27,y-52,54,27,'#c3a36d');rect(c,x-24,y-49,48,21,'#d7bd88');c.fillStyle='#655837';c.textAlign='center';c.font='bold 10px sans-serif';c.fillText(label.slice(0,7),x,y-35);}
    well(c,x,y){shadow(c,x,y,31,12);ellipse(c,x,y-10,29,18,'#949780');rect(c,x-29,y-20,58,15,'#929680');ellipse(c,x,y-20,29,15,'#c3c3a1');ellipse(c,x,y-20,20,10,'#3d6464');for(const xx of[x-25,x+21])rect(c,xx,y-70,5,55,'#79613e');poly(c,[[x-37,y-65],[x,y-86],[x+37,y-65]],'#7a7761','#494f42',2);}
    fireplace(c,x,y){rect(c,x-65,y-15,130,79,'#958568');rect(c,x-53,y-10,106,65,'#ad9c7b');rect(c,x-38,y+5,76,49,'#3b3d30');rect(c,x-70,y-20,140,9,'#cbb991');this.fire(c,x,y+49,this.time||0);}

    person(c,p,time,state) {
      const x=p.x,y=p.y;if(!this.visible(x,y))return;
      if(this.illustratedActor(c,p,time,state))return;
      const id=(p.id||'').toLowerCase(),isPlayer=p.type==='player'||id==='finnian',face=p.face||'down';
      const moving=!!p.moving,walk=(p.walkTime||time)*.014,bob=moving?Math.abs(Math.sin(walk))*2:Math.sin(time*.002+x)*.5;
      let style={skin:'#efc69b',hair:'#d5b359',hairLight:'#edd483',coat:'#c8bc99',coatLight:'#eee6c7',pants:'#b58d4e',height:43};
      if(id.includes('sebastian'))style={skin:'#e7c5ac',hair:'#232e30',hairLight:'#465251',coat:'#253237',coatLight:'#465154',pants:'#1d292d',height:51};
      else if(id.includes('ciel'))style={skin:'#edd1b8',hair:'#354754',hairLight:'#596e77',coat:'#385c72',coatLight:'#5c8190',pants:'#293f4b',height:40};
      else if(id.includes('meyrin'))style={skin:'#ebbd9c',hair:'#793d56',hairLight:'#aa6177',coat:'#424b55',coatLight:'#6c7580',pants:'#35434b',height:46};
      else if(id.includes('bard'))style={skin:'#e1b993',hair:'#d2b874',hairLight:'#ead297',coat:'#d6d4b9',coatLight:'#f0e9cf',pants:'#4e5b54',height:48};
      else if(id.includes('tanaka'))style={skin:'#dfbda0',hair:'#aba4a6',hairLight:'#e1d9dc',coat:'#342d32',coatLight:'#645d5f',pants:'#28242a',height:39};
      if(p.style)style={...style,...p.style};
      shadow(c,x,y,isPlayer?17:16,6);
      c.save();c.translate(Math.round(x),Math.round(y-bob));
      if(p.invulnerable>0||p.invincible>0){if(Math.sin(time*.03)>0)c.globalAlpha=.55;}
      const h=style.height,headY=-h+7,bodyY=-h+23;
      if(isPlayer){ellipse(c,1,bodyY+4,21,20,'#8e7950');ellipse(c,1,bodyY+2,19,18,'#d3bf84');ellipse(c,1,bodyY+2,11,11,'#c1a76b');line(c,-15,bodyY-9,-11,bodyY-3,'#a98d58',1);line(c,12,bodyY-9,16,bodyY-3,'#a98d58',1);}
      const leg=moving?Math.sin(walk)*4:0;
      rect(c,-10,-15+leg,8,15,style.pants);rect(c,3,-15-leg,8,15,style.pants);rect(c,-11,-3+leg,10,5,'#3e392c');rect(c,3,-3-leg,10,5,'#3e392c');
      if(isPlayer){rect(c,-10,-11+leg,8,2,'#81603d');rect(c,3,-11-leg,8,2,'#81603d');rect(c,-6,-14+leg,2,12,'#81603d');rect(c,7,-14-leg,2,12,'#81603d');rect(c,-11,-5+leg,10,8,'#303936');rect(c,3,-5-leg,10,8,'#303936');}
      rect(c,-13,bodyY,26,h-35,style.coat);rect(c,-10,bodyY+2,20,h-36,style.coatLight);
      if(id.includes('sebastian')){poly(c,[[-12,bodyY+3],[-15,-4],[-2,-13]],style.coat);poly(c,[[12,bodyY+3],[15,-4],[2,-13]],style.coat);}
      if(id.includes('meyrin')){poly(c,[[-12,bodyY],[-19,-7],[19,-7],[12,bodyY]],style.coat);rect(c,-10,bodyY+4,20,h-31,'#e7e0c4');rect(c,-16,bodyY+1,32,4,'#e5dfc5');}
      if(face!=='up'){
        if(id.includes('sebastian')){poly(c,[[-7,bodyY],[0,bodyY+13],[7,bodyY]],'#e4dfc9');rect(c,-2,bodyY+2,4,11,'#202d31');}
        else if(id.includes('ciel')){rect(c,-6,bodyY,12,6,'#e7dfcd');poly(c,[[0,bodyY+3],[-7,bodyY+8],[-6,bodyY]],'#7c96ac');poly(c,[[0,bodyY+3],[7,bodyY+8],[6,bodyY]],'#7c96ac');}
        else if(isPlayer){line(c,-6,bodyY,0,bodyY+7,'#99524c',2);line(c,6,bodyY,0,bodyY+7,'#99524c',2);line(c,0,bodyY+6,-3,bodyY+11,'#99524c',2);line(c,0,bodyY+6,5,bodyY+10,'#99524c',2);rect(c,-11,-11,22,2,'#96534c');}
        else{rect(c,-2,bodyY+3,3,3,'#e3d7b2');rect(c,-2,bodyY+9,3,3,'#e3d7b2');}
      }
      const arm=Math.sin(walk)*3*(moving?1:0);const attack=p.attackT>0;
      rect(c,-17,bodyY+2+arm,5,14,style.coat);rect(c,12,bodyY+2-arm,5,14,style.coat);
      rect(c,-17,bodyY+14+arm,6,6,id.includes('sebastian')||isPlayer?'#efe5ce':style.skin);rect(c,12,bodyY+14-arm,6,6,id.includes('sebastian')||isPlayer?'#efe5ce':style.skin);
      if(isPlayer){rect(c,-17,bodyY+12+arm,5,2,'#99524c');rect(c,12,bodyY+12-arm,5,2,'#99524c');}
      if(attack){let dx=face==='left'?-1:face==='right'?1:0,dy=face==='up'?-1:face==='down'?1:0;rect(c,dx*26-6,bodyY+dy*18,12,10,style.skin);}
      rect(c,-7,headY+12,14,8,style.skin);rect(c,-12,headY,24,19,style.skin);rect(c,-15,headY+5,4,7,style.skin);rect(c,11,headY+5,4,7,style.skin);
      if(face==='up'){
        rect(c,-13,headY-3,26,19,style.hair);rect(c,-9,headY-6,19,5,style.hairLight);rect(c,-11,headY+14,22,5,style.hair);
      }else{
        rect(c,-13,headY-5,26,10,style.hair);rect(c,-10,headY-8,20,6,style.hairLight);rect(c,-13,headY+2,5,10,style.hair);rect(c,8,headY+1,5,9,style.hair);
        poly(c,[[-8,headY-2],[1,headY],[0,headY+9]],style.hair);poly(c,[[2,headY-2],[10,headY],[6,headY+7]],style.hair);
        const ex=face==='left'?-3:face==='right'?3:0;
        rect(c,-7+ex,headY+9,3,4,id.includes('sebastian')?'#924d49':isPlayer?'#526b69':'#304954');rect(c,4+ex,headY+9,3,4,id.includes('sebastian')?'#924d49':isPlayer?'#526b69':'#304954');
        rect(c,-7+ex,headY+9,1,1,'#ffedcf');rect(c,4+ex,headY+9,1,1,'#ffedcf');rect(c,ex-2,headY+16,4,1,'#ba8972');
        if(id.includes('ciel')){rect(c,-9,headY+7,9,7,'#24323a');line(c,-12,headY+4,10,headY+15,'#253139',1);}
        if(id.includes('meyrin')){c.strokeStyle='#b5ada0';c.lineWidth=2;c.strokeRect(-10,headY+7,9,7);c.strokeRect(1,headY+7,9,7);line(c,-1,headY+10,1,headY+10,'#b5ada0',1);}
        if(id.includes('tanaka'))rect(c,-6,headY+15,12,3,'#e9dfc1');
      }
      if(isPlayer){
        // Blond spikes and four red hairpins; straw hat hangs behind his neck.
        poly(c,[[-13,headY-1],[-19,headY-6],[-9,headY-5],[-12,headY-12],[-2,headY-8],[5,headY-13],[8,headY-7],[16,headY-4],[11,headY+2]],style.hairLight);
        if(face!=='up'){line(c,-13,headY+1,-6,headY+3,'#b65357',2);line(c,-13,headY+5,-6,headY+7,'#b65357',2);line(c,4,headY-2,1,headY+5,'#b65357',2);line(c,9,headY-1,6,headY+6,'#b65357',2);}
        if(face==='up'){ellipse(c,1,bodyY+4,18,16,'#d3bf84');ellipse(c,1,bodyY+4,10,9,'#bca064');line(c,-11,bodyY-6,-7,bodyY-1,'#a98d58',1);}
      }
      if(id.includes('meyrin')){rect(c,-13,headY-7,26,5,'#f0e5c7');for(let i=0;i<5;i++)rect(c,-12+i*5,headY-10,4,4,'#f3ead4');}
      c.restore();
      if(!isPlayer&&this.interactionTarget?.kind==='npc'&&this.interactionTarget.id===p.id)this.label(c,x,y-h-30,'X · '+(p.name||p.label||({sebastian:'세바스찬',ciel:'시엘',bard:'바르도',meyrin:'메이린',tanaka:'타나카'}[id]||'')),'#f3e7c6');
      if(isPlayer){c.fillStyle='#ead39b';c.beginPath();c.moveTo(x-4,y-67);c.lineTo(x+4,y-67);c.lineTo(x,y-62);c.fill();}
    }
    enemy(c,e,time) {
      const x=e.x,y=e.y;if(!this.visible(x,y))return;
      const boss=/captain|boss|leader/.test(e.kind||e.type||''),s=boss?1.25:1;
      const attacking=e.attackT>0,hit=e.hitT>0||e.flash>0;
      // 공격 예고: 내리치기 직전에는 발밑에 붉은 원이 조여 들어온다(피할 타이밍)
      if(e.phase===1&&attacking){const r=(boss?62:42)*(.55+.45*Math.min(1,e.attackT/.55));c.save();c.globalAlpha=.55;c.strokeStyle='#e2483b';c.lineWidth=3;c.beginPath();c.ellipse(x,y,r,r*.42,0,0,Math.PI*2);c.stroke();c.globalAlpha=.18;c.fillStyle='#e2483b';c.fill();c.restore();}
      const flashOn=c=>{c.globalAlpha=.8;if('filter' in c)c.filter='brightness(2.3) saturate(.35)';};
      const bossArt=e.mazeFloor&&window.GardenAssets?.img('maze-bosses');
      if(bossArt){   // 6단계 슬롯: assets/maze-bosses.webp(미궁 보스 4명 × 앞·뒤·왼쪽·오른쪽)
        const row=[5,10,15,20].indexOf(e.mazeFloor),col={down:0,up:1,left:2,right:3}[e.face]||0,cw=bossArt.naturalWidth/4,ch=bossArt.naturalHeight/4,h=112,w=cw/ch*h*(256/241),bob=e.moving?Math.abs(Math.sin(time*.012+x))*2:0;
        shadow(c,x,y,26,8);c.save();if(hit)flashOn(c);c.imageSmoothingEnabled=true;c.drawImage(bossArt,col*cw,Math.max(0,row)*ch,cw,ch,x-w/2,y-h*256/241-bob,w,h*256/241);c.restore();
        const bw=76;roundRect(c,x-bw/2,y-h-14,bw,6,3,'#2a2523');roundRect(c,x-bw/2+1,y-h-13,(bw-2)*clamp(e.hp/e.maxHp,0,1),4,2,'#d99472');
        return;
      }
      const foeArt=e.trait&&window.GardenAssets?.img('maze-foes');
      if(foeArt){   // assets/maze-foes.webp(돌팔매꾼·방패잡이·화약꾼·독침잡이 × 앞·뒤·왼쪽·오른쪽)
        const row=['slinger','shield','bomber','venom'].indexOf(e.trait),col={down:0,up:1,left:2,right:3}[e.face]||0,cw=foeArt.naturalWidth/4,ch=foeArt.naturalHeight/4,h=100,w=cw/ch*h,bob=e.moving?Math.abs(Math.sin(time*.012+x))*2:0;
        shadow(c,x,y,20,6);c.save();if(hit)flashOn(c);c.imageSmoothingEnabled=true;c.drawImage(foeArt,col*cw,Math.max(0,row)*ch,cw,ch,x-w/2,y-h-bob,w,h);c.restore();
        if(e.hp<e.maxHp||e.alert){const bw=50;roundRect(c,x-bw/2,y-h-11,bw,6,3,'#2a2523');roundRect(c,x-bw/2+1,y-h-10,(bw-2)*clamp(e.hp/e.maxHp,0,1),4,2,'#d7b87e');}
        return;
      }
      if(this.art.intruders){
        const index=boss?2:/raider/.test(e.kind||e.type)?1:0,frame=e.poacher && this.art.poachers
          ? this.atlasFrame('poachers',4,6,index*8+({down:0,up:2,left:4,right:6}[e.face]||0)+(e.moving?Math.floor(time/180)%2:0))
          : this.atlasFrame('intruders',3,1,index);
        const h=boss?99:e.elite?88:78,w=frame.sw/frame.sh*h,bob=e.moving?Math.abs(Math.sin(time*.012+x))*2:0;
        shadow(c,x,y,boss?25:20,8);c.save();if(hit)flashOn(c);c.imageSmoothingEnabled=true;this.drawInked(c,frame.img,x-w/2,y-h-bob,w,h);c.restore();
        if(e.trait){const m={slinger:['●','#cfc7b4'],shield:['◆','#9fb6d8'],bomber:['✹','#ff9a5c'],venom:['▲','#9bd86a']}[e.trait];if(m){c.save();c.font='bold 14px sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#2a2523';c.fillStyle=m[1];c.strokeText(m[0],x,y-h-16);c.fillText(m[0],x,y-h-16);c.restore();}}
        if(e.elite){c.save();c.font='bold 15px sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#2a2523';c.fillStyle='#ffd76a';c.strokeText('★',x,y-h-16);c.fillText('★',x,y-h-16);c.restore();}
        if(e.hp<e.maxHp||boss||e.alert||e.elite){const bw=boss?72:50;roundRect(c,x-bw/2,y-h-11,bw,6,3,'#2a2523');roundRect(c,x-bw/2+1,y-h-10,(bw-2)*clamp(e.hp/e.maxHp,0,1),4,2,boss?'#d99472':'#d7b87e');}
        return;
      }
      shadow(c,x,y,18*s,7*s);c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
      if(hit)c.globalAlpha=.65;
      const walk=Math.sin(time*.01+x)*2,coat=boss?'#765557':'#67716a';
      rect(c,-10,-15+walk,8,15,'#343d39');rect(c,3,-15-walk,8,15,'#343d39');rect(c,-11,-3+walk,10,4,'#282f2b');rect(c,3,-3-walk,10,4,'#282f2b');
      rect(c,-14,-34,28,24,coat);rect(c,-12,-32,24,4,boss?'#a17b70':'#899184');rect(c,-14,-13,28,5,'#3e463e');rect(c,-3,-13,6,5,'#b7a174');
      rect(c,-18,-30,6,19,coat);rect(c,12,-30,6,19,coat);rect(c,-18,-14,6,6,'#bdab8e');rect(c,12,-14,6,6,'#bdab8e');
      rect(c,-11,-50,22,18,'#c3b497');rect(c,-13,-55,26,12,boss?'#4b3f3e':'#414d46');rect(c,-14,-44,28,5,'#343f39');
      rect(c,-8,-42,5,2,'#d8ccad');rect(c,3,-42,5,2,'#d8ccad');rect(c,-12,-37,24,6,'#414c42');
      if(boss){rect(c,-15,-55,30,5,'#ab9770');rect(c,-3,-61,6,8,'#a17a5f');}
      if(/ranged|scout|archer/.test(e.kind||'')){line(c,20,-31,20,-9,'#beaa75',3);line(c,20,-31,25,-19,'#826e4f',2);line(c,25,-19,20,-9,'#826e4f',2);}else{line(c,18,-13,25+(attacking?10:0),-34,'#6f5940',5);rect(c,20,-37,9,7,'#a2a598');}
      c.restore();
      if(e.hp<(e.maxHp||e.hp)||boss||e.alert){const w=boss?56:40;rect(c,x-w/2,y-(boss?87:67),w,5,'#253b32');rect(c,x-w/2+1,y-(boss?86:66),(w-2)*clamp(e.hp/(e.maxHp||100),0,1),3,boss?'#c78e72':'#d2b078');}
      if(e.telegraph||e.windup>0){ellipse(c,x,y,28,10,'#da906143');c.strokeStyle='#dfad77';c.lineWidth=2;c.beginPath();c.ellipse(x,y,28,10,0,0,Math.PI*2);c.stroke();}
      if(e.alert && !e.attackT)this.label(c,x,y-79,'!','#edbd84');
    }
    actionText(text) {
      if(!text?.startsWith('X · '))return text;
      const key=window.GardenTutorial?.touch?.()?'사용':this.interactionTarget?.work?'좌클릭':'우클릭';
      return key+text.slice(1);
    }
    label(c,x,y,text,color) {
      text=this.actionText(text);
      if(!text)return;const k=1/this.scale,key=text+':'+color;let img=this.labelCache.get(key);
      if(!img){const tc=document.createElement('canvas'),t=tc.getContext('2d');t.font='14px "Garden Round",sans-serif';tc.width=Math.ceil(t.measureText(text).width)+18;tc.height=25;t.font='14px "Garden Round",sans-serif';roundRect(t,0,0,tc.width,25,4,'#233d35','#8d9a68');t.fillStyle=color;t.textAlign='center';t.textBaseline='middle';t.fillText(text,tc.width/2,13);this.cacheCanvas(this.labelCache,key,tc,192,4);img=tc;}
      const player=this.lastState?.player,halfWidth=img.width*k/2;
      if(player&&x+halfWidth>player.x-24&&x-halfWidth<player.x+24&&y+10*k>player.y-82&&y-15*k<player.y+6)y=player.y-84-10*k;
      c.drawImage(img,Math.round(x-img.width*k/2),Math.round(y-15*k),img.width*k,25*k);
    }
    portal(c,p,map,time) {const x=(p.x+p.w/2)*T,y=(p.y+p.h/2)*T;if(!this.visible(x,y))return;if(p.stairs&&window.GardenAssets?.img('maze-stairs')){const st=this.lastState||this.state,shut=p.requiredFlag&&st?.flags&&!st.flags[p.requiredFlag];window.GardenAssets.draw(c,'maze-stairs',shut?1:0,x,y+p.h*T*.62,p.w*T*2.3);}
      else if(p.stairs){   // 땅으로 내려가는 돌계단(미궁 입구)
        const w=Math.round(p.w*T*.78),h=Math.round(p.h*T*.72),l=Math.round(x-w/2),t=Math.round(y-h/2);c.save();
        c.fillStyle='rgba(30,40,28,.28)';c.fillRect(l-8,t+h+2,w+16,6);
        c.fillStyle='#a39c89';c.fillRect(l-7,t-7,w+14,h+14);c.fillStyle='#c2bba6';c.fillRect(l-7,t-7,w+14,4);c.fillStyle='#7d7667';c.fillRect(l-7,t+h+3,w+14,4);
        c.fillStyle='#17151c';c.fillRect(l,t,w,h);
        ['#8a8474','#6e695c','#524e45','#383630'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(l+i*3,t+i*Math.round(h/5),w-i*6,Math.round(h/5)-2);});
        c.fillStyle='#5f7a4a';c.fillRect(l-7,t-9,10,4);c.fillRect(l+w-6,t+h+1,12,4);c.restore();}const selected=this.interactionTarget?.kind==='portal'&&this.interactionTarget.to===p.to;if(!(map.id==='garden'&&p.to==='hall'))for(let i=0;i<3;i++){const alpha=.12+.13*Math.sin(time*.003-i);c.save();c.globalAlpha=Math.max(.02,alpha);ellipse(c,x,y+i*2,20-i*4,6-i,'#e6d8a5');c.restore();}if(selected)this.label(c,x,y-28,'X · '+(p.label||this.model.MAPS[p.to]?.name||'이동'),'#f6e7c0');}
    sparkle(c,x,y,r,color) {poly(c,[[x,y-r],[x+r*.3,y-r*.3],[x+r,y],[x+r*.3,y+r*.3],[x,y+r],[x-r*.3,y+r*.3],[x-r,y],[x-r*.3,y-r*.3]],color);}
    effect(c,e,time) {
      const age=e.age||0,max=e.maxAge||e.life||.6,t=clamp(age/max,0,1);const x=e.x||0,y=e.y||0;
      c.save();c.globalAlpha=1-t;
      if(e.inner && (e.kind==='warning'||e.kind==='shockwave')){
        const r=e.radius+12;
        c.beginPath();c.rect(x-r,y-r,2*r,2*r);c.moveTo(x+e.inner,y);c.arc(x,y,e.inner,0,Math.PI*2);c.clip('evenodd');
        c.beginPath();c.arc(x,y,e.inner+1,0,Math.PI*2);c.lineWidth=2;c.strokeStyle='#fff2cb';c.stroke();
      }
      if(e.kind==='warning'){
        const r=e.radius||65,color=e.color||'#f1a16e';
        c.globalAlpha=.12+.14*t;ellipse(c,x,y,r,r,color);
        c.globalAlpha=.7+.25*t;c.strokeStyle=color;c.lineWidth=2;c.setLineDash([7,5]);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.setLineDash([]);
        c.globalAlpha=.65+.3*t;c.lineWidth=4;c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*t);c.stroke();
        c.globalAlpha=.14+.24*t;ellipse(c,x,y,r*t,r*t,color);
        c.globalAlpha=.8;for(let i=0;i<4;i++){const a=i*Math.PI/2;line(c,x+Math.cos(a)*(r-8),y+Math.sin(a)*(r-8),x+Math.cos(a)*(r+4),y+Math.sin(a)*(r+4),color,2);}
      }else if(e.kind==='shockwave'){
        const radius=e.radius||160,r=radius*(1-Math.pow(1-t,2)),color=e.color||'#e9d098';
        c.globalAlpha=(1-t)*.12;ellipse(c,x,y,r,r,color);
        c.globalAlpha=1-t;c.strokeStyle=color;c.lineWidth=7*(1-t)+1;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
        c.strokeStyle='#fff0c1';c.lineWidth=2;c.beginPath();c.arc(x,y,Math.max(1,r-9),0,Math.PI*2);c.stroke();
        for(let i=0;i<12;i++){const a=i*Math.PI/6+.15;this.sparkle(c,x+Math.cos(a)*r,y+Math.sin(a)*r,4*(1-t)+1,color);}
      }else if(e.kind==='say'){
        // 말풍선: 처음에 톡 튀어나오고, 끝에 흐려진다.
        const pop=Math.min(1,e.age/.12),fade=Math.min(1,(e.maxAge-e.age)/.35),s=.7+.3*Math.sin(pop*Math.PI/2)+(pop<1?0:0);
        c.font='15px "Garden Round","Noto Sans KR",sans-serif';c.textAlign='center';c.textBaseline='middle';
        // 넉넉한 안쪽 여백, 길면 두 줄 이상으로 접는다.
        const PX=20,PY=12,LH=20,MAXW=260,lines=[];let cur='';
        for(const ch of String(e.text||'')){const t2=cur+ch;if(c.measureText(t2).width>MAXW&&cur){lines.push(cur);cur=ch.trim()?ch:'';}else cur=t2;}if(cur)lines.push(cur);
        const w=Math.max(...lines.map(l=>c.measureText(l).width))+PX*2,h=lines.length*LH+PY*2,bx=x,by=y-Math.min(1,e.age*6)*6-(lines.length-1)*LH/2;
        c.globalAlpha=Math.max(0,fade);c.translate(bx,by);c.scale(s,s);
        c.fillStyle='#22382f33';c.beginPath();c.roundRect(-w/2+2,-h/2+3,w,h,16);c.fill();
        c.fillStyle='#fffaf0';c.strokeStyle='#5b4a35';c.lineWidth=2;c.beginPath();c.roundRect(-w/2,-h/2,w,h,16);c.fill();c.stroke();
        c.beginPath();c.moveTo(-7,h/2-1);c.lineTo(0,h/2+9);c.lineTo(7,h/2-1);c.closePath();c.fill();c.beginPath();c.moveTo(-7,h/2);c.lineTo(0,h/2+9);c.lineTo(7,h/2);c.stroke();
        c.fillStyle='#3d2f22';lines.forEach((l,i)=>c.fillText(l,0,1+(i-(lines.length-1)/2)*LH));
      }else if(e.kind==='text'||e.text){c.font=(e.big?22:16)+'px "Garden Round","Noto Sans KR",sans-serif';c.textAlign='center';c.strokeStyle='#22382fe0';c.lineWidth=4;c.strokeText(e.text||'',x,y-t*35);c.fillStyle=e.color||'#fff0b1';c.fillText(e.text||'',x,y-t*35);}
      else if(e.kind==='slash'||e.kind==='attack'){
        const r=24+t*25,ang=e.angle??({right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[e.face]||0);c.translate(x,y-18);c.rotate(ang);c.strokeStyle=e.color||'#f5e5b8';c.lineWidth=7*(1-t)+1;c.beginPath();c.arc(0,0,r,-1.1,.9);c.stroke();c.strokeStyle='#fffbe3';c.lineWidth=2;c.beginPath();c.arc(0,0,r+5,-.8,.6);c.stroke();
      }else if(e.kind==='sprout'){
        for(let i=0;i<5;i++){
          const a=i*1.257,r=8+t*23;
          c.save();c.translate(x+Math.cos(a)*r,y+Math.sin(a)*r*.6-8-17*Math.sin(t*Math.PI));c.rotate(a+t*2);
          c.fillStyle=i%2?'#bfe873':'#fff1a8';c.beginPath();c.moveTo(-6,0);
          c.quadraticCurveTo(-1,-7,6,0);c.quadraticCurveTo(-1,7,-6,0);c.fill();c.restore();
        }
      }else if(e.kind==='water'){
        c.strokeStyle='#c2f8ff';c.lineWidth=2;c.beginPath();c.ellipse(x,y,6+t*22,3+t*10,0,0,Math.PI*2);c.stroke();
        for(let i=0;i<8;i++){const a=noise(i,9)*Math.PI*2,r=t*25;ellipse(c,x+Math.cos(a)*r,y-10+Math.sin(a)*r*.64-16*Math.sin(t*Math.PI),2,4,i%2?'#e5fcff':'#79deff');}
      }else if(e.kind==='hit'||e.kind==='sparkle'||e.kind==='heal'){
        for(let i=0;i<8;i++){const a=i*Math.PI/4,r=8+t*36;this.sparkle(c,x+Math.cos(a)*r,y-18+Math.sin(a)*r,(1-t)*5,e.color||(e.kind==='heal'?'#c2dd96':'#ffe0a0'));}
      }else{for(let i=0;i<5;i++){const a=i*1.23;ellipse(c,x+Math.cos(a)*t*22,y+Math.sin(a)*t*10,5*(1-t)+2,3*(1-t)+1,e.color||'#d4c18c');}}
      c.restore();
    }
    ambient(c,map,state,time) {
      const forest=map.id==='woods'||map.id==='camp'||!!map.wild;
      if(state.weather!=='rain'){
        for(let i=0;i<18;i++){let x=(noise(i,21)*map.w*T+Math.sin(time*.0002+i)*20),y=(noise(i,14)*map.h*T+Math.sin(time*.00035+i*2)*13);if(!this.visible(x,y,15))continue;c.globalAlpha=.2+.25*Math.abs(Math.sin(time*.001+i));ellipse(c,x,y,forest?2:1.5,forest?2:1.5,forest?'#e2d989':'#fff2b8');}c.globalAlpha=1;
      }
      if(map.id==='garden' && state.weather!=='rain')for(let i=0;i<3;i++){let x=(9+i*5)*T+Math.sin(time*.0006+i)*40,y=(16+i)*T+Math.cos(time*.0009+i)*25;const wing=2+Math.sin(time*.02+i)*2;ellipse(c,x-3,y,wing,3,i%2?'#eed79d':'#e8e6cc');ellipse(c,x+3,y,wing,3,i%2?'#eed79d':'#e8e6cc');}
    }
    // 비: 보조 캔버스나 블러 필터 없이 화면에 바로 그린다(가볍게).
    // 화면 가운데(피니안 주변)는 옅게, 가장자리로 갈수록 진하게. 가장자리 빗줄기는 굵고 옅게 그려 번진 듯 보이게 한다.
    rainFx(c,time){
      // 비: 반투명한 빗줄기(꼬리로 갈수록 투명해지는 가는 줄)가 비스듬히 떨어지고, 화면 전체에 옅은 회청색 막을 씌운다.
      const W=this.width,H=this.height,calm=this.reducedMotion;
      if(W<32||H<32)return;
      c.save();c.setTransform(1,0,0,1,0,0);
      if(this.rainSky?.w!==W||this.rainSky?.h!==H){
        const g=c.createLinearGradient(0,0,0,H);
        g.addColorStop(0,'rgba(64,86,112,.15)');g.addColorStop(.5,'rgba(66,88,114,.07)');g.addColorStop(1,'rgba(56,76,100,.13)');   // 더 투명하게
        this.rainSky={w:W,h:H,g};
      }
      c.fillStyle=this.rainSky.g;c.fillRect(0,0,W,H);
      // 빗줄기 그림은 한 번만 만든다: 위는 투명, 아래로 갈수록 밝아지는 2px 줄
      if(!this.rainDrop){
        const mk=(w,h,a)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const d=cv.getContext('2d'),g=d.createLinearGradient(0,0,0,h);
          g.addColorStop(0,'rgba(220,235,250,0)');g.addColorStop(.7,`rgba(225,238,250,${a*.6})`);g.addColorStop(1,`rgba(240,248,255,${a})`);d.fillStyle=g;d.fillRect(0,0,w,h);return cv;};
        this.rainDrop=[mk(1,30,.42),mk(2,46,.52),mk(2,64,.34)];
      }
      const slant=.22;   // 바람에 비스듬히
      const layer=(n,seed,speed,img,scale)=>{
        const h=img.height*scale,span=H+h+40;
        for(let i=0;i<n;i++){
          const l=.75+noise(i,seed+9)*.5,y=((noise(i,seed+5)*span+time*speed*(.85+noise(i,seed+3)*.3))%span)-h-20;
          const x=((noise(i,seed)*(W+120)-y*slant)%(W+120)+W+120)%(W+120)-60;
          c.setTransform(1,0,-slant,1,x,y);c.drawImage(img,0,0,img.width,h*l);
        }
        c.setTransform(1,0,0,1,0,0);
      };
      if(!calm){
        layer(Math.min(200,Math.floor(W*H/5200)),2,1.05,this.rainDrop[0],1);    // 먼 빗줄기: 가늘고 옅게, 빠르게
        layer(Math.min(80,Math.floor(W*H/12000)),7,1.6,this.rainDrop[1],1.1);  // 가까운 빗줄기: 더 빠르게 내리꽂힌다
        layer(Math.min(16,Math.floor(W*H/60000)),11,2.3,this.rainDrop[2],1.2); // 눈앞을 스치는 굵은 빗줄기 몇 개
        // 땅에 부딪혀 튀는 물방울: 짧게 솟았다 떨어지는 두 점(가볍게, 수가 적다)
        c.fillStyle='rgba(236,246,255,.5)';
        for(let i=0;i<Math.min(36,Math.floor(W*H/26000));i++){
          const t=time*.0032+noise(i,41)*9,cyc=t%1,k=Math.floor(t);if(cyc>.45)continue;
          const u=cyc/.45,x=noise(i,43+k)*W,y=H*.2+noise(i,47+k)*H*.78,hgt=Math.sin(u*Math.PI)*6,spread=2+u*6;
          c.globalAlpha=1-u;c.fillRect(x-spread,y-hgt,1.5,1.5);c.fillRect(x+spread,y-hgt*.8,1.5,1.5);c.fillRect(x-1,y-hgt*1.4,1.5,1.5);
        }
        c.globalAlpha=1;
        // 땅에 퍼지는 작은 물결(옅게)
        c.lineWidth=1;
        for(let i=0;i<Math.min(28,Math.floor(W*H/36000));i++){
          const t=time*.0014+noise(i,31)*7,cyc=t%1,k=Math.floor(t),x=noise(i,33+k)*W,y=H*.25+noise(i,37+k)*H*.72;
          c.strokeStyle=`rgba(230,242,252,${.2*(1-cyc)})`;c.beginPath();c.ellipse(x,y,2+cyc*11,1+cyc*3.4,0,0,Math.PI*2);c.stroke();
        }
      }else layer(Math.min(70,Math.floor(W*H/14000)),2,0,this.rainDrop[1],1);
      c.restore();
    }
    nightTint(c,state) {
      const night=state.minutes>=1080?clamp((state.minutes-1080)/180,0,.58):state.minutes<420?.08:0;
      if(night>0)rect(c,0,0,this.width,this.height,`rgba(23,37,57,${night})`);
    }
    atmosphere(c,state,map,time) {
      if(map.interior)return;
      this.nightTint(c,state);
      if(state.weather==='rain')this.rainFx(c,time);
    }
    drawMini(canvas,state) {
      if(!canvas)return;const c=canvas.getContext('2d'),map=this.model.MAPS[state.mapId];if(!map)return;
      const w=canvas.width,h=canvas.height,sc=Math.min(w/(map.w*T),h/(map.h*T));
      const key=map.id+':'+w+':'+h;let base=this.miniCache.get(key);
      if(!base){base=document.createElement('canvas');base.width=w;base.height=h;const b=base.getContext('2d');b.fillStyle='#233e32';b.fillRect(0,0,w,h);b.drawImage(this.background(map),0,0,map.w*T*sc,map.h*T*sc);this.miniCache.set(key,base);}
      c.clearRect(0,0,w,h);c.drawImage(base,0,0);c.save();c.scale(sc,sc);
      (map.solids||[]).forEach(o=>{c.fillStyle=o.kind==='pond'?'#70a0a0':o.kind==='mansion'?'#c6b48b':o.kind==='tree'?'#315b3e':'#8f9877';c.fillRect(o.x*T,o.y*T,o.w*T,o.h*T);});
      if(state.mapId==='garden')(state.plots||[]).forEach(p=>{c.fillStyle=p.crop?'#b7c16c':p.tilled?'#8e7452':'#b39a61';c.fillRect(p.x*T,p.y*T,T,T);});
      if(this.model?.MAPS?.[state.mapId]?.farm)(state.landPlots||[]).forEach(p=>{if(!p.tilled&&!p.crop)return;c.fillStyle=p.crop?'#b7c16c':'#8e7452';c.fillRect(p.x*T,p.y*T,T,T);});
      c.restore();
      (map.portals||[]).forEach(p=>{rect(c,(p.x+p.w/2)*T*sc-2,(p.y+p.h/2)*T*sc-2,4,4,'#d8c495');});
      ellipse(c,state.player.x*sc,state.player.y*sc,4,4,'#fff0b6');ellipse(c,state.player.x*sc,state.player.y*sc,2,2,'#738e54');
    }
  }
  window.WorldRenderer = WorldRenderer;
})();

