// Every tile is authored at 24 px. Paint the room at that resolution and
// scale the finished scene once, without filtering. Input stays in world units.
(() => {
  'use strict';
  const F=window.FarmModel, room=F.MAPS.greenhouse, T=F.TILE, cell=24, unit=T/cell;
  const W=room.w*cell, H=room.h*cell, mid=W/2, pad=160;
  const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
  const ink='#352a29', pine='#193b39', teal='#286052', sage='#599477', cream='#ffe5a0';
  function canvas(w,h){
    const el=document.createElement('canvas');
    el.width=w; el.height=h;
    return el;
  }
  function pixels(c){
    const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h);};
    const dot=(x,y,k)=>box(x,y,1,1,k);
    function line(x,y,u,v,k){
      const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
      for(let j=0;j<=n;j++)dot(x+(u-x)*j/n,y+(v-y)*j/n,k);
    }
    function oval(x,y,w,h,k){
      for(let j=-h;j<=h;j++){
        const a=Math.floor(w*Math.sqrt(1-(j/(h+.3))**2));
        box(x-a,y+j,a*2+1,1,k);
      }
    }
    function diamond(x,y,r,k){
      for(let i=-r;i<=r;i++)box(x-r+Math.abs(i),y+i,2*(r-Math.abs(i))+1,1,k);
    }
    return {box,dot,line,oval,diamond};
  }
  function scenery(phase){
    const out=canvas(W+pad*2,H+pad*2), c=out.getContext('2d');
    c.translate(pad,pad);
    const {box,dot,line,oval,diamond}=pixels(c);
    let seed=173;
    const random=n=>Math.floor((seed=seed*16807%2147483647)*n/2147483647);
    const pick=a=>a[random(a.length)];
    const foliage=['#173731','#28553a','#43713c','#6b943e','#9bb649','#d6d667'];
    function leaf(x,y,side,tone){
      const a=foliage[tone], b=foliage[tone+1];
      for(let i=0;i<5;i++){
        const u=x+i*side,v=y-Math.floor(i/2);
        box(u,v-1,1,i===0||i===4?2:4,foliage[0]);
        box(u,v,1,i===0||i===4?1:2,a);
        if(i>0&&i<4)box(u,v-1,1,1,b);
      }
    }
    function bush(x,y,w,h){
      oval(x,y,w+1,h+1,foliage[0]);oval(x,y,w,h,foliage[1]);
      for(let j=0;j<w*h/2;j++){
        const u=random(2*w)-w,v=random(2*h)-h;
        if(u*u/(w*w)+v*v/(h*h)>1)continue;
        leaf(x+u,y+v,random(2)?1:-1,clamp(2+random(2)-Math.round(v/h),1,4));
      }
    }
    function bloom(x,y,violet=false){
      const [shadow,base,hi]=violet?['#604165','#b88cba','#eee0ff']:['#922e47','#e76a67','#ffd0ac'];
      box(x-2,y,5,2,shadow);box(x-1,y-1,3,4,shadow);
      box(x-2,y-1,5,2,base);box(x-1,y-2,3,4,base);
      box(x-1,y-2,2,1,hi);dot(x-2,y-1,hi);dot(x,y,'#ffe78f');
    }
    function ivy(x,y,h,flowers){
      for(let i=0;i<h;i++){
        const u=x+Math.round(1.5*Math.sin(i*.29));
        box(u,y+i,2,1,'#38663a');
        if(i%3===0)leaf(u,y+i,i%2?1:-1,2+random(3));
        if(flowers&&i%13===6)bloom(u,y+i,flowers===2);
      }
    }
    function pot(x,y,w){
      oval(x+1,y,w+1,2,'#47352c77');
      for(let j=0;j<w;j++){
        const a=w-1-Math.floor(j/4);
        box(x-a,y-w+j,2*a+1,1,'#60332a');
        box(x-a+1,y-w+j,2*a-1,1,'#a74c32');
        box(x-a+1,y-w+j,a+1,1,'#d27544');
        if(j<w-1)dot(x-a+2,y-w+j,'#fba75b');
      }
      box(x-w,y-w-2,2*w+1,5,'#5d3224');box(x-w+1,y-w,2*w-1,2,'#d67240');
      box(x-w+1,y-w,2*w-4,1,'#ffc274');box(x-w+3,y-w-2,2*w-5,1,'#382826');
    }
    function roses(x,y,violet){
      pot(x,y,7);bush(x,y-11,7,4);
      for(let j=0;j<4;j++)bloom(x+j*3-5,y-12-random(5),violet);
    }
    function lemon(x,y){
      pot(x,y,11);
      box(x-2,y-41,5,28,'#4f3427');box(x-1,y-38,2,25,'#96613b');
      line(x,y-19,x+10,y-33,'#503525');line(x,y-21,x-10,y-32,'#593627');
      bush(x,y-41,14,17);bush(x-8,y-35,9,9);bush(x+7,y-34,8,9);
      for(const [dx,dy] of [[-12,-37],[-4,-52],[6,-45],[3,-33],[-6,-40],[13,-35],[-6,-29]]){
        oval(x+dx,y+dy,3,3,'#753e26');oval(x+dx,y+dy,2,2,'#f19621');
        box(x+dx-1,y+dy-2,3,3,'#ffcd37');dot(x+dx-1,y+dy-1,'#fff9ae');
      }
      for(let j=-2;j<=2;j++)leaf(x+j*2,y-13,j>0?1:-1,3);
    }
    function brass(x,y){
      diamond(x,y,3,ink);diamond(x,y,2,'#be7539');diamond(x,y-1,1,'#ffda73');dot(x-1,y-1,'#fffbbf');
    }
    function post(x,y,h){
      box(x-4,y,9,h,pine);box(x-3,y,6,h,teal);
      box(x-2,y,1,h,'#98b982');box(x,y,1,h,sage);
      for(const v of [y,y+h-6]){
        box(x-6,v,13,6,pine);box(x-5,v+1,11,2,'#b78242');
        box(x-5,v+1,9,1,cream);box(x-4,v+4,9,1,sage);
      }
    }
    // Recessed border of dark foliage behind the cutaway.
    box(-pad,-pad,W+2*pad,H+2*pad,'#132d2c');
    for(let i=0;i<1900;i++){
      const x=random(W+2*pad)-pad,y=random(H+2*pad)-pad;
      if(x>14&&x<W-14&&y>14&&y<H-14)continue;
      oval(x,y,6+random(16),6+random(11),pick(['#203f36','#2a4e3b','#183a33','#38533a']));
      for(let j=0;j<10;j++)leaf(x+random(26)-13,y+random(20)-10,j%2?1:-1,1+random(2));
    }
    box(-pad,-pad,W+2*pad,H+2*pad,'#10293184');
    // Limestone pavers and an inlaid aisle of green and gold encaustic tiles.
    box(0,0,W,H,pine);box(16,72,W-32,H-96,'#8e7154');
    for(let x=0;x<W;x+=cell)for(let y=72;y<H-cell;y+=cell){
      const stone=pick(['#dbc08c','#d6b683','#dfc596','#e5cb99','#e4c08b']);
      box(x+1,y+1,23,23,'#ae8e69');box(x+1,y+1,22,21,stone);
      box(x+1,y+1,21,1,'#ffdfaa');box(x+1,y+2,1,19,'#f6d89e');
      for(let j=0;j<9;j++)box(x+3+random(17),y+3+random(17),1+random(3),1,pick(['#ffdfa6','#c9a777']));
      diamond(x,y,3,'#7a5f47');diamond(x,y,2,'#56715e');dot(x,y,cream);
      if(x===mid-12){
        box(x,y,24,24,'#214e45');box(x+1,y+1,22,22,'#3f7561');
        for(const u of [x+1,x+22])box(u,y,1,24,'#e6b861');
        diamond(mid,y+12,9,pine);diamond(mid,y+12,8,'#75a176');
        diamond(mid,y+12,7,teal);diamond(mid,y+12,4,'#d49b47');
        box(mid-5,y+12,11,1,cream);box(mid,y+7,1,11,cream);diamond(mid,y+12,1,'#fffabc');
        for(const u of [mid-7,mid+7])for(const v of [y+5,y+19])diamond(u,v,1,'#b3c77c');
      }
    }
    box(18,81,W-36,16,'#5f462f36');box(18,81,W-36,8,'#52383152');
    box(18,84,6,226,'#47462b44');box(W-24,84,6,226,'#47462b44');
    const night=phase==='night';
    const sky={
      night:['#23365e','#364d79','#516591','#7986a1','#536489','#234960','#163e4a'],
      dusk:['#d67f74','#ffac7a','#ffd58e','#ffedbe','#ffe4ab','#a98960','#69704d'],
      rain:['#7598ad','#90b3bf','#a2c3c4','#cce0d9','#d1dfdc','#72958a','#49726c'],
      day:['#67baca','#8fd6d8','#b1e3de','#e0edbd','#fffce0','#a3cb78','#609568']
    }[phase];
    // Nine glazed bays. Build the arched transoms one scanline at a time.
    box(0,0,W,78,pine);
    for(let j=0;j<9;j++){
      const x=36+60*j;
      for(let y=4;y<75;y++){
        const r=y<32?Math.round(Math.sqrt(28*28-(32-y)**2)):28;
        box(x-r-2,y,r*2+5,1,'#bc9051');box(x-r-1,y,r*2+3,1,'#375e50');
        box(x-r,y,r*2+1,1,sky[Math.min(3,Math.floor(y/15))]);
      }
      for(let k=0;k<6;k++){
        const u=x-18+random(34),v=24+random(20);
        if(night){dot(u,v,'#fdf7be');continue;}
        box(u-6,v,14,2,sky[4]);box(u-3,v-2,7,2,sky[4]);box(u+5,v+2,5,1,sky[4]);
      }
      for(let k=-23;k<=23;k+=3){
        const y=54+Math.round(Math.sin((x+k)*.17)*4)+random(5);
        oval(x+k,y,5,6,sky[5]);box(x+k-4,y,9,74-y,sky[5]);
        oval(x+k,y+10,5,6,sky[6]);box(x+k-4,y+10,9,64-y,sky[6]);
      }
      for(let y=20;y<74;y++){
        const u=x+20-Math.floor((y-20)/1.7);
        box(u,y,3,1,'#fffee340');box(u-8,y,7,1,'#fffbe02b');
      }
      for(const dx of [-23,-13,0,13,23])line(x,33,x+dx,32-Math.round(Math.sqrt(27*27-dx*dx)),teal);
      for(const dx of [-14,0,14]){
        box(x+dx-1,32,2,42,teal);box(x+dx+1,32,1,42,'#fff9ce70');
      }
      for(const v of [32,53]){
        box(x-28,v,57,2,teal);box(x-28,v+2,57,1,'#fbe9ab');
      }
      brass(x,32);
    }
    for(let j=0;j<=9;j++)post(6+j*60,1,76);
    for(const y of [0,74]){
      box(0,y,W,8,pine);box(0,y+1,W,2,sage);box(0,y+4,W,1,'#efbd6c');
    }
    for(const x of [0,W-18]){
      box(x,0,18,H,pine);
      for(let y=12;y<H-22;y+=32){
        box(x+3,y,12,26,teal);box(x+4,y+1,10,23,'#7fb59b');
        line(x+4,y+12,x+9,y+2,pine);line(x+9,y+2,x+13,y+12,pine);
        line(x+4,y+12,x+9,y+22,pine);line(x+9,y+22,x+13,y+12,pine);
        brass(x+9,y+12);box(x+1,y+27,16,1,'#dba45b');
      }
      box(x+2,0,1,H,sage);box(x+15,0,1,H,'#9cb179');
    }
    // Oak plant stands with little pots and standards in terracotta.
    function stand(x,y,w){
      box(x-1,y,w+3,13,'#603f30');box(x,y+3,w,7,'#a45e37');
      for(let u=x+3;u<x+w;u+=12)box(u,y+3,1,7,'#744025');
      box(x-2,y-1,w+4,4,'#66381f');box(x-1,y,w+2,2,'#eeaa58');
      for(const u of [x+2,x+w-6])box(u,y+9,5,6,'#573321');
    }
    for(const x of [57,174,306,423]){
      stand(x,75,72);
      for(let j=0;j<4;j++)roses(x+9+18*j,75,j%3===1);
    }
    for(const x of [32,W-32])lemon(x,99);
    for(let j=0;j<8;j++){
      const x=66+j*60,y=j===3||j===4?22:30;
      line(x,2,x-7,y,'#704029');line(x,2,x+7,y,'#704029');
      pot(x,y+9,8);bush(x,y-2,11,5);
      for(let k=-1;k<=1;k++)ivy(x+k*7,y,8+random(11),k===0?2:0);
    }
    for(let x=6;x<W;x+=22){
      bush(x,2,12,4);
      if(random(3)===0)ivy(x,2,9+random(14),1);
    }
    for(const x of [9,W-9]){
      for(const y of [26,112,188,264]){bush(x,y,8,11);ivy(x,y,37,2);ivy(x+3,y+12,21,1);}
    }
    // Timber beds use the model geometry. The raised rim stays outside the
    // clickable soil and has a dark apron on the side facing the player.
    for(const [a,b,cols,rows] of room.beds){
      const x=a*cell,y=b*cell,w=cols*cell,h=rows*cell;
      box(x-4,y,w+12,h+13,'#58322059');
      box(x-5,y-5,w+10,h+15,'#472b20');box(x-4,y-4,w+8,h+13,'#98512d');
      box(x-4,y-4,w+8,h+7,'#c4793b');box(x-4,y-4,w+8,1,'#ffce75');
      box(x-4,y-2,w+8,1,'#a5592e');box(x-4,y+h+1,w+8,1,'#ffd373');
      box(x-4,y+h+4,w+8,1,'#75381d');box(x-3,y-3,1,h+4,'#eeaa55');
      box(x+w+2,y-3,1,h+4,'#eeaa55');
      for(let i=0;i<=cols;i++){
        const u=x+i*cell;
        for(const v of [y-4,y+h+1]){
          box(u-1,v,2,3,'#794128');
          for(let j=0;j<3&&i<cols;j++)box(u+2+random(16),v+random(3),4,1,'#d38648');
        }
        box(u-1,y+h+5,2,4,'#663723');box(u+1,y+h+5,1,4,'#c2713c');
        if(i%2===0)for(const v of [y-3,y+h+2]){
          box(u-3,v-3,7,8,ink);box(u-2,v-2,5,5,'#cc7a3d');box(u-2,v-2,4,1,cream);
          box(u-1,v-1,3,3,'#7a4b28');dot(u,v,'#ffe489');
        }
      }
      box(x-1,y-1,w+2,h+2,'#5e3925');
      for(let u=x;u<x+w;u+=cell)for(let v=y;v<y+h;v+=cell){
        const base=pick(['#ab7244','#ae7647','#b47c4b','#a97045']);
        box(u,v,24,24,'#825031');box(u+1,v+1,23,23,base);
        box(u+2,v+2,20,1,'#c8945c');box(u+1,v+3,1,19,'#c28a54');
        box(u+2,v+23,20,1,'#91603b');box(u+23,v+1,1,21,'#9c6339');
        for(let i=0;i<16;i++){
          const xx=u+3+random(18),yy=v+4+random(17);
          box(xx,yy,2,1,'#875132');dot(xx,yy-1,'#dca061');
        }
      }
    }
    for(const x of [0,mid+24]){
      const width=mid-24;
      box(x,H-28,width,28,pine);
      for(let u=x+4;u<x+width-17;u+=22){
        box(u,H-22,18,18,sage);box(u+1,H-21,16,16,teal);
        diamond(u+9,H-13,7,pine);diamond(u+9,H-13,5,sage);brass(u+9,H-13);
      }
      box(x,H-28,width,2,'#f4c47c');box(x,H-24,width,1,'#a3bb80');box(x,H-3,width,1,'#cc8d41');
      for(let j=0;j<13;j++){
        const u=x+(x?25:7)+17*j;
        bush(u,307,9,5);bloom(u-3,305,j%3===1);bloom(u+4,302,j%3===1);
        if(j%3===0)ivy(u,306,14,0);
      }
      const u=x?W-63:19;
      stand(u,284,44);
      for(let j=0;j<3;j++)roses(u+7+j*15,284,j%2);
    }
    // Velvet runner with a woven brass border, lanterns and an open threshold.
    box(mid-24,308,48,28,'#8e613a');
    for(let i=0;i<4;i++){
      box(mid-24,309+i*7,48,6,'#d5b878');box(mid-24,309+i*7,48,1,'#fff0ac');
    }
    for(let i=0;i<4;i++)box(mid-21+i,284+i,42-2*i,31-2*i,['#603225','#d89a4f','#f5ca73','#9c4133'][i]);
    for(let x=mid-20;x<mid+21;x+=3)box(x,315,1,3,'#ffe2a1');
    for(const x of [mid-28,mid+28]){
      post(x,290,44);
      box(x-5,278,11,13,ink);box(x-4,279,9,10,'#a66c33');box(x-3,280,7,8,'#f5ae46');
      box(x-2,280,4,7,'#fff4a5');box(x,280,1,8,'#926132');box(x-4,283,9,1,'#926132');
      for(let j=0;j<5;j++)box(x-j-2,274+j,5+j*2,1,j===3?'#669165':pine);
      brass(x,273);
    }
    // Discrete shadow bands retain the pixel edges on the mullions and soil.
    if(phase==='day'||phase==='dusk'){
      for(let y=78;y<307;y++){
        const shift=Math.floor((y-78)*(phase==='dusk'?.88:.48));
        for(let x=6-shift;x<W-17;x+=60){
          const l=Math.max(17,x),r=Math.min(W-17,x+6);
          if(r>l)box(l,y,r-l,1,'#54362928');
          if(x+12>17&&x+12<W-17)dot(x+12,y,'#54362928');
        }
      }
    }
    return out;
  }

  function clock(c,minutes){
    const {box,oval,line,dot}=pixels(c), y=55;
    for(const [r,color] of [[17,pine],[16,'#ae6d34'],[15,'#ffcd6b'],[14,'#56372e'],[12,'#ffebba']])oval(mid,y,r,r,color);
    for(let j=0;j<12;j++){
      const a=Math.PI*j/6;
      dot(mid+10*Math.cos(a),y+10*Math.sin(a),'#95522b');
      if(j%3===0)dot(mid+9*Math.cos(a),y+9*Math.sin(a),'#823f2f');
    }
    for(const [period,r] of [[720,6],[60,9]]){
      const a=2*Math.PI*minutes/period;
      line(mid,y,mid+Math.round(Math.sin(a)*r),y-Math.round(Math.cos(a)*r),ink);
    }
    box(mid-1,y-1,3,3,'#994d2b');dot(mid,y,cream);
  }
  function light(c,s,t){
    const night=clamp((s.minutes-1070)/115,0,1),rain=s.weather==='rain',dusk=F.duskLight(s);
    const {box,oval,dot}=pixels(c);
    if(dusk)box(-pad,-pad,W+2*pad,H+2*pad,'rgba(241,111,20,'+dusk*.24+')');
    box(-pad,-pad,W+2*pad,H+2*pad,'rgba(19,30,73,'+(night*.50+(rain?.12:0))+')');
    if(night||rain||dusk){
      c.save();c.globalAlpha=Math.max(night,dusk*.62,rain?.35:0);
      for(const [x,y] of [[mid-28,284],[mid+28,284],[mid,55],[126,34],[W-126,34]]){
        for(const r of [45,35,24,15,9])oval(x,y,r,r,'#ffba4523');
        if(x!==mid)box(x-2,y-3,4,6,'#ffea90');
      }
      c.restore();
    }
    if(!rain)for(let i=0;i<24;i++){
      const a=t*.001+i,x=24+i*71%(W-48)+Math.sin(a)*4,y=84+(i*23+t*.005)%196;
      if(Math.cos(a)>.15)dot(x,y,'#fff8ae');
      if(Math.cos(a)>.91)box(x-1,y,3,1,'#fffde794');
    }
  }
  function marker(c,p,ready){
    const x=(p.x+1)*cell-4,y=p.y*cell+4;
    const {box,diamond,dot}=pixels(c);
    if(ready){
      diamond(x,y,4,'#8e481e');diamond(x,y,3,'#ffcb4e');
      box(x-2,y,5,1,'#fff7b0');box(x,y-2,1,5,'#fff7b0');dot(x,y,'#fff');
    }else{
      box(x-3,y,7,3,'#224665');box(x-2,y-2,5,6,'#224665');box(x-1,y-3,3,1,'#224665');
      box(x-2,y,5,3,'#53b9f6');box(x-1,y-1,3,4,'#80d7f1');dot(x,y-2,'#80d7f1');
      box(x-1,y,1,2,'#fffcea');
    }
  }
  class GreenhouseRenderer extends window.WorldRenderer {
    draw(s,v={}){
      if(s.mapId!==room.id)return super.draw(s,v);
      const hero=s.player,t=v.time||performance.now();
      this.focusCompositor?.visible(false);
      this.iActive=this.bOutdoor=false;this.bView=null;this.bShiftX=this.bShiftY=0;
      this.lastState=s;this.lastMap=s.mapId;this.lastSession=v.session;this.time=t;
      this.interactionTarget=v.interactionTarget;
      this.worldWidth=W*unit;this.worldHeight=H*unit;
      // Use whole screen pixels for the low-resolution buffer. Follow the
      // player on narrow displays using the same transform as FieldPointer.
      const zoom=clamp(Math.floor(Math.min(this.width/(W+12),this.height/(H+6))),2,6);
      this.scale=zoom/unit;
      const vw=this.width/zoom,vh=this.height/zoom;
      const axis=(p,size,view)=>view>=size?(size-view)/2:clamp(p-view/2,-6,size-view+6);
      const dx=Math.round(vw<380?hero.x/unit-vw/2:axis(hero.x/unit,W,vw));
      const dy=Math.round(vh<310?hero.y/unit-vh*.51:axis(hero.y/unit,H,vh-clamp(vh-H,0,35)));
      this.camera.x=dx*unit;this.camera.y=dy*unit;
      const phase=!this.presentation.lighting?'day':s.minutes>=1125?'night':
        s.weather==='rain'?'rain':s.minutes>=975?'dusk':'day';
      if(this.glassPhase!==phase){
        this.glassScene=scenery(phase);
        this.glassPhase=phase;
      }
      this.glassFrame ||= canvas(W+pad*2,H+pad*2);
      const c=this.glassFrame.getContext('2d');
      c.imageSmoothingEnabled=false;
      c.drawImage(this.glassScene,0,0);
      c.save();c.translate(pad,pad);
      clock(c,s.minutes);
      const plots=F.activePlots(s),layers=[];
      c.save();c.scale(1/unit,1/unit);
      for(const p of plots){
        if(p.tilled)c.drawImage(this.soilTile(15,p.watered,(p.x+p.y)%2,0,!!p.crop&&!p.growth),p.x*T,p.y*T,T,T);
        if(p.crop)layers.push({y:p.y*T+this.cropBaseOffset(p),draw:()=>this.plotCrop(c,p,s)});
      }
      for(const l of window.GardenContent?.worldLayers?.(s,room,t)||[])layers.push(l);
      const player={...hero,id:'finnian',type:'player',moving:v.moving,running:v.running,walkTime:v.walkTime};
      for(const actor of [...(v.entities||[]),player])layers.push({y:actor.y,draw:()=>this.person(c,actor,t,s)});
      layers.sort((a,b)=>a.y-b.y).forEach(l=>l.draw(c,this));
      c.restore();
      if(this.presentation.lighting)light(c,s,this.reducedMotion?0:t);
      if(v.cropMarks)for(const p of plots){
        if(!p.crop)continue;
        const ready=p.growth>=F.CROPS[p.crop].days;
        if(ready||!p.watered)marker(c,p,ready);
      }
      const {box,line}=pixels(c);
      if(v.target?.plot){
        const {x,y}=v.target.plot;
        for(const i of [0,1]){
          const u=x*cell+i,w=cell-i*2,k=i?'#ffe690':'#4e381e';
          for(const a of [u,u+w-1])box(a,y*cell+i,1,w,k);
          for(const a of [y*cell+i,(y+1)*cell-1-i])box(u,a,w,1,k);
        }
      }
      for(const y of [294,295,300,301]){
        line(mid-5,y,mid,y+3,cream);line(mid,y+3,mid+5,y,cream);
      }
      c.restore();
      const dest=this.ctx;
      dest.setTransform(1,0,0,1,0,0);dest.imageSmoothingEnabled=false;
      dest.fillStyle='#142f2d';dest.fillRect(0,0,this.width,this.height);
      dest.drawImage(this.glassFrame,-(pad+dx)*zoom,-(pad+dy)*zoom,this.glassFrame.width*zoom,this.glassFrame.height*zoom);
      // Keep text feedback readable at the canvas's real resolution.
      dest.save();dest.scale(this.scale,this.scale);dest.translate(-this.camera.x,-this.camera.y);
      for(const e of v.effects||[])this.effect(dest,e,t);
      dest.restore();
    }
    drawMini(target,s){
      if(s.mapId!==room.id)return super.drawMini(target,s);
      if(!target)return;
      const c=target.getContext('2d'),k=Math.min(target.width/W,target.height/H);
      c.clearRect(0,0,target.width,target.height);
      c.save();c.translate((target.width-W*k)/2,(target.height-H*k)/2);c.scale(k,k);
      c.fillStyle='#448074';c.fillRect(0,0,W,H);
      c.fillStyle='#f4dcac';c.fillRect(18,72,W-36,H-99);c.fillRect(mid-22,H-28,44,28);
      for(const p of F.activePlots(s)){
        c.fillStyle=p.crop?'#628c39':p.watered?'#765243':'#b38758';
        c.fillRect(p.x*cell,p.y*cell,cell-1,cell-1);
      }
      c.beginPath();c.arc(s.player.x/unit,s.player.y/unit,3/k,0,2*Math.PI);
      c.fillStyle='#fff3ae';c.fill();c.strokeStyle='#254846';c.lineWidth=1.5/k;c.stroke();
      c.restore();
    }
  }
  window.WorldRenderer=GreenhouseRenderer;
})();
