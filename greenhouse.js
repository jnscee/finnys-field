// A single walkable room. Paint the architecture and plants once, then draw
// only changing soil, actors, light and effects in the normal 48px tile space.
(() => {
  'use strict';
  const F = window.FarmModel, T = F.TILE, room = F.MAPS.greenhouse;
  const W = room.w*T, H = room.h*T, mid = W/2, tau = 2*Math.PI;
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  function scenery() {
    const canvas = document.createElement('canvas');
    canvas.width = W+384;
    canvas.height = H+192;
    const c = canvas.getContext('2d');
    c.translate(192,96);
    let n = 20261213;
    const rand = () => (n = n*16807%2147483647)/2147483647;
    const pick = a => a[Math.floor(rand()*a.length)];
    function grad(y, h, ...colors) {
      const g = c.createLinearGradient(0,y,0,y+h);
      colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));
      return g;
    }
    function box(x,y,w,h,k) { c.fillStyle=k; c.fillRect(x,y,w,h); }
    function oval(x,y,w,h,k,a=0) {
      c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill();
    }
    function line(k,w,...pts) {
      c.beginPath();c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
      c.strokeStyle=k;c.lineWidth=w;c.stroke();
    }
    function shape(k,...pts) {
      c.beginPath();c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
      c.closePath();c.fillStyle=k;c.fill();
    }
    const green=['#204c3e','#33613b','#447742','#639142','#90ad4e','#bfce67'];
    const blooms=['#ffeaca','#f6b4a3','#f69180','#ea6872'];
    function leaf(x,y,r,a,color) {
      c.save();c.translate(x,y);c.rotate(a);
      c.fillStyle=color;c.beginPath();c.moveTo(0,0);
      c.quadraticCurveTo(r*.42,-r*.59,r,0);
      c.quadraticCurveTo(r*.48,r*.52,0,0);c.fill();
      line('#ffefac50',.8,0,0,r*.75,0);c.restore();
    }
    function flower(x,y,r,color) {
      oval(x,y+1,r,r*.82,'#742c3a7d');
      for(let j=0;j<5;j++){
        const a=tau*j/5;
        oval(x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.55,.5*r,.49*r,color);
      }
      oval(x,y,r*.35,r*.34,'#ffe279');
    }
    function foliage(x,y,w,h,count,fruit=false) {
      oval(x,y,w*.95,h*.84,'#1f4d39');
      for(let i=0;i<count;i++){
        const a=rand()*tau, d=Math.sqrt(rand()),dx=Math.cos(a)*w*d,dy=Math.sin(a)*h*d;
        const k=clamp(Math.floor(2.4+rand()*2.8-dy/h*1.8-dx/w*.6),0,5);
        leaf(x+dx,y+dy,6+rand()*10,a+.8,green[k]);
      }
      if(fruit)for(let i=0;i<11;i++){
        const a=i*2.4,d=Math.sqrt((i+.4)/11),u=x+Math.cos(a)*w*d,v=y+Math.sin(a)*h*d;
        oval(u+1,v+2,5.8,6,'#71402099');oval(u,v,5,5.5,'#db762a');
        oval(u-1,v-1.5,4,3.7,'#ffbc38');oval(u-2,v-3,1.8,1.2,'#fff596');
      }
    }
    function pot(x,y,r) {
      oval(x+2,y+1,r*1.23,r*.36,'#29352e55');
      shape('#744339',x-r,y-r*1.4,x+r,y-r*1.4,x+.69*r,y,x-.7*r,y);
      shape('#c4764f',x-r+2,y-r*1.2,x+.72*r,y-r*1.2,x+.46*r,y-1,x-.68*r,y-1);
      box(x-r-1,y-r*1.45,2*r+2,.38*r,'#8b493a');
      box(x-r,y-r*1.4,r*1.72,.23*r,'#e29b62');
      line('#ffc588',1.3,x-r*.72,y-r*.94,x-r*.6,y-r*.26);
      oval(x,y-r*1.46,r,.23*r,'#4e382a');
    }
    function tree(x,y) {
      pot(x,y,21);
      line('#5d4836',7,x,y-27,x-3,y-57,x+3,y-81);
      line('#cca166',2,x-2,y-28,x-5,y-58,x+1,y-81);
      foliage(x,y-92,34,33,145,true);
      for(let i=0;i<18;i++)leaf(x,y-30,12+rand()*11,rand()*3.5-3.4,pick(green));
    }
    function flowers(x,y,r) {
      pot(x,y,r);
      foliage(x,y-1.83*r,r,r*.55,22);
      for(let j=0;j<7;j++)flower(x+(rand()-.5)*r*2,y-(1.85+rand()*.85)*r,2+rand()*2.7,pick(blooms));
    }
    function vine(x,y,h) {
      let u=x;
      for(let i=0;i<h;i+=6){
        const v=x+Math.sin(i*.1)*5;
        line('#274b30',2,u,y+i-6,v,y+i);
        leaf(v,y+i,8+rand()*9,i%12?.7:2.6,pick(green));
        if(rand()<.13)flower(v,y+i,4,pick(blooms));
        u=v;
      }
    }
    // Dark garden just beyond the glass, seen through the cutaway edges.
    box(-192,-96,W+384,H+192,'#173533');
    for(let i=0;i<1000;i++){
      const x=-192+rand()*(W+384),y=-96+rand()*(H+192);
      if(x>24&&x<W-24&&y>30&&y<H-16)continue;
      oval(x,y,10+rand()*31,11+rand()*20,pick(['#305647','#3a654c','#274b41','#507550','#193c34']));
      for(let j=0;j<12;j++)leaf(x,y,rand()*36,j*2.4,pick(green));
    }
    box(-192,-96,W+384,H+192,'#102f32ad');
    // Sun-warmed limestone, with darker inlaid stars down the centre aisle.
    box(0,120,W,H-120,'#415144');
    box(28,142,W-56,H-166,'#998966');
    for(let x=0;x<17;x++)for(let y=3;y<=10;y++){
      const u=x*T,v=y*T;
      box(u+1,v+1,47,47,pick(['#dbc193','#ddc89d','#d3be94','#dac49b','#e4cea3']));
      box(u+2,v+1,45,2,'#fff4ca9c');box(u+1,v+2,1,43,'#fff1be');
      box(u+2,v+46,45,2,'#ab916f');
      for(let i=0;i<16;i++)box(u+rand()*41+2,v+rand()*43+2,2+rand()*4,1,pick(['#fff5d740','#84604825']));
      shape('#766345',u-6,v,u,v-6,u+6,v,u,v+6);
      shape('#54776a',u-4,v,u,v-4,u+4,v,u,v+4);
      if(x===8 && y>3 && y<10){
        const cx=u+24,cy=v+24;
        for(const d of [-1,1]){
          shape('#97734e',cx,cy,cx+d*14,cy-4,cx+d*18,cy,cx+d*14,cy+4);
          shape('#708574',cx,cy,cx+4,cy+d*11,cx,cy+d*18,cx-4,cy+d*11);
        }
        oval(cx,cy,5,5,'#a88453');oval(cx,cy,3,3,'#fbe29c');
      }
    }
    box(28,148,W-56,86,grad(148,86,'#2845339c','#27422a00'));
    box(25,146,24,380,'#39463166');box(W-49,146,24,380,'#39463166');
    // Seven arched lights with a fan of brass ribs over each window.
    const iron='#1e4a43',mint='#689783',gold='#d9aa58';
    box(0,0,W,162,iron);
    for(let i=0;i<7;i++){
      const x=72+i*112,y=69;
      c.save();c.beginPath();c.arc(x,y,52,Math.PI,tau);
      c.lineTo(x+52,147);c.lineTo(x-52,147);c.closePath();c.clip();
      box(x-54,12,108,136,grad(14,130,'#62b0c6','#b9e4df','#fff2b8','#96bf74'));
      for(let j=0;j<36;j++){
        const u=x+rand()*124-62,v=105+Math.sin(u*.067)*10+rand()*23;
        oval(u,v,10+rand()*9,10+rand()*25,pick(['#99c688','#b8d795','#d1e6a5','#b0d698']));
      }
      for(let j=0;j<20;j++)oval(x+rand()*120-60,132+rand()*12,11+rand()*9,9+rand()*17,pick(['#528870','#7baa6a','#8abb72']));
      for(const d of [-27,0,27])line('#43726a',3,x+d,y,x+d,148);
      for(const v of [y,105]){box(x-54,v,108,4,'#33665d');box(x-54,v+3,108,1,'#ebd79b');}
      for(let j=1;j<=5;j++){
        const a=Math.PI*j/6;
        line('#40776b',2.5,x,y,x+53*Math.cos(a),y-53*Math.sin(a));
      }
      for(const r of [17,45]){c.beginPath();c.arc(x,y,r,Math.PI,tau);c.strokeStyle='#477d71';c.lineWidth=2;c.stroke();}
      shape('#fffce943',x-42,15,x-10,15,x+46,146,x+14,146);
      shape('#fffce954',x-4,15,x+2,15,x+58,146,x+52,146);
      c.restore();
      c.beginPath();c.arc(x,y,53,Math.PI,tau);c.strokeStyle=gold;c.lineWidth=2;c.stroke();
      oval(x,y,6,6,iron);oval(x,y,3.5,3.5,'#ffdc84');
    }
    function post(x,y,h) {
      box(x-8,y,16,h,'#163a37');box(x-6,y,11,h,'#437667');box(x-4,y,2,h,'#9db989');
      for(const v of [y,y+h-11]){
        box(x-12,v,24,10,iron);box(x-12,v,24,3,gold);box(x-10,v+4,20,2,'#86ab85');
      }
    }
    for(let i=0;i<8;i++)post(16+i*112,6,150);
    for(const y of [0,145]) {
      box(0,y,W,14,'#163834');box(0,y+1,W,5,mint);box(0,y+7,W,2,gold);
    }
    for(const x of [0,W-38]){
      box(x,0,38,H,iron);
      for(let y=28;y<543;y+=56){
        box(x+5,y,28,48,grad(y,48,'#76ab9a','#bdd3ac','#508975'));
        box(x+18,y,3,48,'#276957');box(x+6,y+22,26,3,'#276957');
        box(x+3,y+49,32,2,gold);
      }
      box(x+1,0,3,H,mint);box(x+33,0,2,H,'#c0c688');
    }
    // Potting benches, citrus standards, and trailing hanging baskets.
    for(const x of [120,496]){
      box(x+6,156,188,22,'#623f2c');box(x+9,161,181,12,'#a6693d');
      box(x,151,200,10,'#865031');box(x,150,200,5,'#de9e60');
      for(let j=0;j<6;j++)flowers(x+18+j*33,152,9+rand()*5);
    }
    for(const x of [69,W-69])tree(x,199);
    for(const x of [128,240,352,464,576,688]){
      const y=x===240||x===576?67:45;
      line('#886a43',1.8,x-15,y,x,4,x+15,y);
      pot(x,y+21,15);foliage(x,y-3,21,10,32);
      for(let j=-1;j<=1;j++)vine(x+j*14,y,16+rand()*30);
    }
    for(const x of [14,36,765,794])vine(x,5,72+rand()*99);
    for(const x of [26,W-26])for(const y of [256,412,498]){
      foliage(x,y,16,29,30);
      for(let i=0;i<5;i++)flower(x+rand()*14-7,y+rand()*46-23,4,pick(blooms));
    }
    // Oak frames with recessed soil. All thirty tile centres are walkable.
    for(const [a,b,w,h] of room.beds){
      const x=a*T,y=b*T,width=w*T,height=h*T;
      box(x-10,y-3,width+24,height+27,'#55442c55');
      box(x-10,y-10,width+20,height+28,'#54382b');
      box(x-8,y-8,width+16,height+23,'#995632');
      box(x-8,y-8,width+16,height+15,'#d38c4c');
      box(x-8,y-8,width+16,2,'#ffe399');
      box(x-8,y+height+2,width+16,2,'#ffd27a');
      for(let i=0;i<=w;i++)box(x+i*T-1,y+height+7,2,8,'#78422a');
      for(const u of [x-6,x+width+6])for(const v of [y-5,y+height+4]){
        box(u-6,v-6,12,13,'#563922');box(u-5,v-6,10,10,'#e0a968');
        oval(u,v-1,2.6,2.6,'#735639');oval(u-1,v-2,1.5,1.5,'#fff4b0');
      }
      box(x-1,y-1,width+2,height+2,'#70432e');
      for(let i=0;i<w;i++)for(let j=0;j<h;j++){
        const u=x+i*T,v=y+j*T;
        box(u+1,v+1,T-1,T-1,grad(v,T,'#956745','#b18255','#a0714d'));
        for(let k=0;k<36;k++)oval(u+rand()*41+4,v+rand()*42+3,rand()*2+1,1,pick(['#65381760','#e3b77380','#8d6244']));
      }
    }
    // Lower wall and the inset of the south door.
    for(const x of [0,456]){
      box(x,521,360,55,iron);
      for(let j=0;j<7;j++){
        const u=x+j*51+6;
        box(u,531,42,36,mint);box(u+2,533,38,32,'#305d54');
        shape(gold,u+15,549,u+21,543,u+27,549,u+21,555);
      }
      box(x,521,360,3,'#efcc84');box(x,526,360,2,mint);box(x,570,360,3,gold);
    }
    for(const x of [36,W-36]){
      const d=x===36?1:-1;
      for(let j=0;j<3;j++)flowers(x+d*(18+j*29),482,14+rand()*4);
      for(let j=0;j<8;j++)foliage(x+d*j*37,528,23,14,29);
      for(let j=0;j<26;j++)flower(x+d*rand()*266,516+rand()*20,3+rand()*3,pick(blooms));
    }
    for(const x of [352,464])post(x,488,86);
    box(360,526,96,50,grad(526,50,'#ae946a','#f1d192','#96af6e'));
    box(366,478,84,59,'#6d3731');box(369,480,78,54,'#d5a05a');
    box(371,482,74,50,'#9b4741');box(374,485,68,44,'#c6864c');box(375,486,66,42,'#a14e40');
    for(let i=0;i<14;i++)line('#e7c57b',2,369+i*6,533,369+i*6,540);
    return canvas;
  }

  function glow(c,x,y,r) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#ffe196ab');g.addColorStop(.35,'#ffd77854');g.addColorStop(1,'#ffb44000');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function light(c,s,t) {
    const night=clamp((s.minutes-1070)/115,0,1), rain=s.weather==='rain';
    c.save();
    const dusk=F.duskLight(s);
    if(dusk){c.fillStyle='rgba(244,119,42,'+dusk*.27+')';c.fillRect(-192,-96,W+384,H+192);}
    c.fillStyle='rgba(21,40,70,'+(night*.54+(rain?.14:0))+')';c.fillRect(-192,-96,W+384,H+192);
    if(!rain && night<1) {
      c.save();c.beginPath();c.rect(38,108,W-76,415);c.clip();
      c.transform(1,0,-.46,1,0,0);
      const sun=c.createLinearGradient(0,105,0,545);
      sun.addColorStop(0,'#fffbd444');sun.addColorStop(.6,'#fff5b32b');sun.addColorStop(1,'#ffefad06');
      c.globalAlpha=1-night;c.fillStyle=sun;
      for(const x of [180,292,516,628,852,964])for(const y of [108,215,322,429]){
        c.fillRect(x,y,68,102);c.fillRect(x+73,y,26,102);
      }
      c.restore();
    }
    for(const x of [352,464]){
      if(night || rain || dusk)glow(c,x,488,123);
      c.fillStyle='#173c35';c.fillRect(x-8,475,16,17);
      c.fillStyle='#ffdf86';c.fillRect(x-5,477,10,12);
      c.fillStyle='#fffbd3';c.fillRect(x-3,477,4,11);
      c.fillStyle='#895630';c.fillRect(x-9,472,18,4);
      c.fillStyle='#fac971';c.fillRect(x-3,468,6,4);
    }
    if(night){glow(c,mid,126,163);glow(c,145,145,118);glow(c,W-145,145,118);}
    if(!rain)for(let i=0;i<32;i++){
      c.globalAlpha=.26+.22*Math.cos(t*.0017+i);
      c.fillStyle='#fff9ba';c.fillRect(50+(i*71)%708+8*Math.sin(i+t*.0006),112+(i*59+t*.009)%346,2,2);
    }
    c.restore();
  }
  function clock(c,minutes) {
    c.save();c.translate(mid,90);
    for(const [r,k] of [[29,'#223f38'],[26,'#cc9746'],[24,'#755231'],[22,'#fff2c8']]){
      c.fillStyle=k;c.beginPath();c.arc(0,0,r,0,tau);c.fill();
    }
    for(let i=0;i<12;i++){
      c.rotate(tau/12);c.fillStyle='#794d33';c.fillRect(-1,-20,2,i%3===2?5:3);
    }
    c.fillStyle='#453b2d';
    for(const [d,h] of [[720,12],[60,17]]){
      c.save();c.rotate(tau*minutes/d);c.fillRect(-1,-h,2,h+3);c.restore();
    }
    c.fillStyle='#c3852e';c.fillRect(-2,-2,4,4);
    c.restore();
  }
  function marker(c,p,ready) {
    const x=(p.x+1)*T-8,y=p.y*T+9;
    c.save();c.translate(x,y);
    c.fillStyle=ready?'#fff499':'#9ce7ff';
    c.strokeStyle=ready?'#995525':'#256383';c.lineWidth=1.6;
    c.beginPath();c.moveTo(0,-7);
    if(ready) {
      for(let i=1;i<8;i++){
        const a=i*tau/8,r=i%2?3:7;
        c.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
      }
    }else c.bezierCurveTo(17,10,-17,10,0,-7);
    c.closePath();c.fill();c.stroke();c.restore();
  }
  class GreenhouseRenderer extends window.WorldRenderer {
    draw(s,v={}) {
      if(s.mapId!==room.id)return super.draw(s,v);
      const c=this.ctx, t=v.time||performance.now(), hero=s.player;
      this.focusCompositor?.visible(false);
      this.iActive=this.bOutdoor=false;this.bView=null;this.bShiftX=this.bShiftY=0;
      this.lastState=s;this.lastMap=s.mapId;this.lastSession=v.session;this.time=t;
      this.interactionTarget=v.interactionTarget;
      this.worldWidth=W;this.worldHeight=H;
      const scale=this.scale=clamp(Math.min(this.width/(W+74),this.height/(H+90)),.9,3);
      // Centre the room above the hotbar. On small screens the camera tracks
      // the player and FieldPointer unprojects using this same transform.
      const vw=this.width/scale,vh=this.height/scale;
      const axis=(p,size,view)=>view>=size?(size-view)/2:clamp(p-view/2,-12,size-view+12);
      this.camera.x=vw<710 ? hero.x-vw/2 : axis(hero.x,W,vw);
      this.camera.y=vh<540 ? hero.y-vh*.51 : axis(hero.y,H,vh-70);
      c.setTransform(1,0,0,1,0,0);
      c.fillStyle='#173733';c.fillRect(0,0,this.width,this.height);
      c.save();c.scale(scale,scale);c.translate(-this.camera.x,-this.camera.y);
      c.imageSmoothingEnabled=true;
      this.glassScene ||= scenery();
      c.drawImage(this.glassScene,-192,-96);
      clock(c,s.minutes);
      const plots=F.activePlots(s), layers=[];
      c.imageSmoothingEnabled=false;
      plots.forEach(p=>{
        if(p.tilled)c.drawImage(this.soilTile(15,p.watered,(p.x+p.y)%2,0,!!p.crop&&!p.growth),p.x*T,p.y*T,T,T);
        if(p.crop)layers.push({y:p.y*T+this.cropBaseOffset(p),draw:()=>this.plotCrop(c,p,s)});
      });
      for(const l of window.GardenContent?.worldLayers?.(s,room,t)||[])layers.push(l);
      const player={...hero,id:'finnian',type:'player',moving:v.moving,running:v.running,walkTime:v.walkTime};
      for(const actor of [...(v.entities||[]),player])layers.push({y:actor.y,draw:()=>this.person(c,actor,t,s)});
      layers.sort((a,b)=>a.y-b.y).forEach(l=>l.draw(c,this));
      if(this.presentation.lighting)light(c,s,this.reducedMotion?0:t);
      if(v.cropMarks)for(const p of plots){
        if(!p.crop)continue;
        const ready=p.growth>=F.CROPS[p.crop].days;
        if(ready||!p.watered)marker(c,p,ready);
      }
      if(v.target?.plot){
        const {x,y}=v.target.plot;
        c.strokeStyle='#4e381e';c.lineWidth=4;c.strokeRect(x*T+2,y*T+2,T-4,T-4);
        c.strokeStyle='#ffe690';c.lineWidth=2;c.strokeRect(x*T+2,y*T+2,T-4,T-4);
      }
      c.lineWidth=3;c.strokeStyle='#fff0aa';
      for(const y of [498,507]){
        c.beginPath();c.moveTo(mid-10,y);c.lineTo(mid,y+7);c.lineTo(mid+10,y);c.stroke();
      }
      for(const e of v.effects||[])this.effect(c,e,t);
      c.restore();
    }
    drawMini(canvas,s){
      if(s.mapId!==room.id)return super.drawMini(canvas,s);
      if(!canvas)return;
      const c=canvas.getContext('2d'), k=Math.min(canvas.width/W,canvas.height/H);
      c.clearRect(0,0,canvas.width,canvas.height);
      c.save();c.translate((canvas.width-W*k)/2,(canvas.height-H*k)/2);c.scale(k,k);
      c.fillStyle='#448074';c.fillRect(0,0,W,H);
      c.fillStyle='#f4dcac';c.fillRect(36,145,W-72,H-199);c.fillRect(mid-43,H-56,86,56);
      for(const p of F.activePlots(s)){
        c.fillStyle=p.crop?'#628c39':p.watered?'#765243':'#b38758';
        c.fillRect(p.x*T,p.y*T,T-2,T-2);
      }
      c.beginPath();c.arc(s.player.x,s.player.y,3/k,0,tau);
      c.fillStyle='#fff3ae';c.fill();c.strokeStyle='#254846';c.lineWidth=1.5/k;c.stroke();
      c.restore();
    }
  }
  window.WorldRenderer=GreenhouseRenderer;
})();
