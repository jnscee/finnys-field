// The map lives only inside the paused menu. SVG coordinates use model tiles,
// including the gaps between walls and the complete footprint of each building.
(() => {
  'use strict';
  const order = ['garden', 'farmland', 'hall', 'grandHall', 'forecourt', 'hall2', 'upperGallery', 'hall3', 'staffGallery', 'woods', 'camp', 'deepwoods', 'ruins'];
  const areaNames = {maze:'옛 수도원 폐허',farmland:'남쪽 개간지',greenhouse:'온실',forecourt:'앞마당',garden:'뒤뜰 정원', upperGallery:'2층 북관', staffGallery:'3층 북관', grandHall:'1층 북관', hall:'1층 본관', hall2:'2층 본관', hall3:'3층 본관', woods:'뒷숲', camp:'야영지', deepwoods:'깊은 숲', ruins:'숲속 폐허'};
  const exits = {
    greenhouseDoor:['온실 입구',0], greenhouseExit:['뒤뜰 정원',180],
    frontDoor:['정문 · 앞마당',0], frontEntry:['정문 · 대현관',180],
    upperGalleryDoor:['2층 북관',0],upperGalleryReturn:['2층 본관',180],staffGalleryDoor:['3층 북관',0],staffGalleryReturn:['3층 본관',180],manorDoor:['중앙 홀 후문',0], woodsPath:['동쪽 오솔길',90], diningGallery:['흉상 회랑',180],musicSalon:['겨울 살롱',180],galleryDining:['연회 식당',0],salonMusic:['연주실',0],grandDoor:['북관 연결문',0],galleryReturn:['본관',180],hallExit:['중앙 홀 후문',180],
    hallStairsUp:['서쪽 계단 ↑',0], hall2StairsDown:['왼쪽 계단',180],
    hall2StairsUp:['오른쪽 계단',0], hall3StairsDown:['동쪽 계단 ↓',180],
    woodsBack:['서쪽 길',270], campPath:['동쪽 숲길',90], campBack:['서쪽 길',270],
    deepPath:['북동쪽 오솔길',45], deepBack:['서쪽 길',270], ruinsPath:['동쪽 덩굴길',90], ruinsBack:['서쪽 길',270]
  };
  const places = {
    seedShop:'상점',shipping:'출하함',workbench:'작업대',greenhouse:'온실',pondBench:'휴식 벤치',kitchenSeat:'주방 긴의자',salonSeat:'살롱 소파',
    stove:'레인지',pantry:'식료품',diningTable:'식탁',studyLedger:'장부',bookshelf:'농사 참고서',
    bed:'침대',wardrobe:'작업복',woodsChest:'상자',campChest:'보급 상자'
  };
  const palette = {player:'#df5042', person:'#895ca2', task:'#bd651a', exit:'#286fa1', facility:'#237660'};
  const rect = (x,y,w,h,c,r=.12) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const circle = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const use = (id,x,y,s=1) => `<use href="#estate-${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const icon = (content,x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})">${content}</g>`;
  const line = (d,c,w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
  const shape = (d,c) => `<path d="${d}" fill="${c}"/>`;
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const arrow = deg => `<g transform="rotate(${deg})">${line('M0 .46V-.45M-.42-.04L0-.48 .42-.04','#fff',.24)}</g>`;
  const definitions = `<defs>
    <pattern id="estate-meadow" width="6.8" height="5.3" patternUnits="userSpaceOnUse">
      <path d="M.7 1.2l.1.3m.3-.1l.17-.27M4 3.9l.1.2m.32-.1l.2-.3" stroke="#72ae74" stroke-width=".16" opacity=".58"/>
      <circle cx="4.8" cy=".8" r=".13" fill="#ffffce"/><circle cx="5.2" cy="1" r=".09" fill="#ffffce"/>
    </pattern>
    <pattern id="estate-parquet" width="2.2" height="1" patternUnits="userSpaceOnUse">
      <path d="M0 0H2.2M0 .5H2.2M.3 0V.5M1.4 .5V1" stroke="#915c30" stroke-width=".05" opacity=".19"/>
    </pattern>
    <g id="estate-tree">
      <ellipse cx=".13" cy=".38" rx="1.18" ry=".59" fill="#447d5350"/>
      ${rect(-.18,-.52,.36,1.03,'#845a41')}
      ${circle(0,-.97,1.16,'#448665')}${circle(-.48,-.9,.72,'#559967')}${circle(.49,-.97,.72,'#559967')}
      ${circle(-.06,-1.57,.91,'#75b669')}${circle(-.51,-1.76,.42,'#a3d477')}${circle(.13,-1.97,.19,'#cde783')}
    </g>
    <g id="estate-pine">
      <ellipse cy=".26" rx="1.1" ry=".49" fill="#28605442"/>${rect(-.16,-.8,.32,1.16,'#83573e')}
      ${shape('M0-2.8L-1.15-.45Q0 .21 1.15-.45Z','#367758')}${shape('M0-3L-.95-1Q0-.5 .95-1Z','#4a9367')}${shape('M0-3L-.65-1.75Q0-1.4 .65-1.75Z','#80b979')}
    </g>
    <g id="estate-flower">
      ${circle(-.31,0,.34,'#63a259')}${circle(.19,-.06,.38,'#61a361')}${circle(0,-.24,.24,'#fff5dc')}${circle(.32,-.11,.18,'#f79080')}${circle(-.39,-.13,.19,'#ffbd66')}
    </g>
    <g id="estate-crate">
      ${rect(-.85,-.85,1.7,1.7,'#96623f')}${rect(-.65,-.65,1.3,1.3,'#de9d56')}${line('M-.53-.54L.53.54M-.53.54L.53-.54','#fff1ad',.17)}
    </g>
    <g id="estate-window">
      ${rect(-.62,-1.3,1.24,1.52,'#c28959')}${rect(-.46,-1.12,.92,1.15,'#64998f')}${line('M0-.99V.03M-.44-.56H.44','#fff6c7',.12)}
    </g>
    <g id="estate-lock">
      ${line('M-.31 0V-.18a.31.31 0 0 1 .62 0V0','#fff9dc',.18)}${rect(-.49,-.08,.98,.66,'#fff9dc')}
    </g>
    <g id="estate-bud">
      ${shape('M0 .5 Q-.8 .4-.73-.41 Q.03-.32 0 .5 M-.04 .48 Q-.06-.68.77-.65 Q.78 .29-.04 .48','#fffde5')}
    </g>
  </defs>`;

  function building(b) {
    const {x,y,w,h,kind}=b;
    if(kind==='tent' && w>9)return icon(shape(`M0 ${h}L1 1.5L${w/2} 0L${w-1} 1.5L${w} ${h}Z`,'#974f46')+rect(.8,1.61,w-1.6,.5,'#efd4a6')+rect(w/2-1.38,h-2.9,2.76,2.9,'#523537',.4),x,y);
    if(kind==='tent') return icon(
      shape(`M0 ${h}L${w*.31} 0H${w*.83}L${w} ${h}Z`,'#9e643e')+
      shape(`M.3 ${h-.3}L${w*.32} .2H${w*.8}L${w-.3} ${h-.3}Z`,'#e6a366')+
      shape(`M0 ${h}L${w*.31} 0L${w*.62} ${h}Z`,'#ffda93')+
      shape(`M${w*.13} ${h}L${w*.31} ${h*.27}L${w*.49} ${h}Z`,'#6b4b3b'),x,y);
    const manor=kind==='mansion', glass=kind==='greenhouse', roof=manor?'#657c94':glass?'#82cbb8':'#d27554';
    let out=rect(.26,.46,w,h,'#57714547',.39)+rect(0,.05,w,h,'#956846',.37)+rect(.18,.23,w-.36,h-.45,glass?'#bceed8':'#fff0be');
    out+=rect(-.23,.08,w+.46,h*.54,'#805d49',.28)+rect(-.23,0,w+.46,h*.54-.18,roof,.28);
    out+=rect(.03,.18,w-.06,.15,'#ffffff7a')+rect(.02,h*.47,w-.04,.1,'#00000029');
    if (manor) {
      out+=repeat(8,i=>use('window',1.18+i*2.44+(i>=4?3.33:0),h-1.02,1.28));
      out+=repeat(8,i=>use('window',1.18+i*2.44+(i>=4?3.33:0),3.34,.88));
      out+=icon(rect(-2.33,2.9,4.66,5.2,'#d19861')+rect(-2.05,2.9,4.1,5.2,'#fff2c8')+
        shape('M-3.15 3.24L0 .24 3.15 3.24Z','#4d617b')+shape('M-2.17 3.22L0 1.1 2.17 3.22Z','#faf0d3')+
        circle(0,2.43,.6,'#b08052')+circle(0,2.43,.41,'#fff2bb')+line('M0 2.14V2.43L.24 2.5','#704535',.13),w/2,0);
    } else if (glass) {
      out+=repeat(5,i=>rect(.65+i*1.32,.18,.13,h-.5,'#fffdd8'))+rect(.07,2.54,w-.14,.18,'#fff9c1');
    } else {
      out+=use('window',.79,h-.61,.73)+use('window',w-.79,h-.61,.73);
    }
    const door=manor?1.28:.55;
    return icon(out+rect(w/2-door,h-door*2.56,door*2,door*2.56,'#875438',.23)+rect(w/2-door*.8,h-door*2.4,door*1.6,door*2.32,'#4d8777')+
      circle(w/2+door*.47,h-door,.1,'#ffe19b'),x,y);
  }

  function outdoors(F,S,m) {
    const meadow=m.id==='garden',woods=m.id==='woods';
    const garden=meadow ? F.gardenPaths(m) : null;
    const d=m.id==='forecourt'?`M0 ${m.coachStop.roadY}H28 M14 -1V18 M5 8.8H23`:meadow?'':
      m.trails?m.trails.map(([pts])=>'M'+pts.map(([x,y])=>x+' '+y).join('L')).join(' '):
      woods?'M-1 14Q8 14 12 15T24 14T41 11.6M19 15Q23 20 29 22':'M-1 12.4Q8 12 13 13T24 12M16 13V8M19 13L24 18';
    let out=rect(-2,-2,m.w+4,m.h+4,meadow?'#b6d990':'#97c88b')+rect(-2,-2,m.w+4,m.h+4,'url(#estate-meadow)')+
      (garden ? garden.routes.map(([points,width]) => {
        const lane='M'+points.map(([x,y]) => x+' '+y).join('L');
        return line(lane,'#a38c70',width+.25)+line(lane,'#d6b893',width);
      }).join('') : line(d,'#b4b979',2.14)+line(d,'#f3daa0',1.88)+`<path d="${d}" stroke="#fff4c1" stroke-width=".14" stroke-dasharray=".32 .76" fill="none"/>`);
    if(garden){
      out+=rect(32.65,10.82,5.35,4.36,'#d4caac',.15)+rect(23.9,25.86,12.06,1.98,'#d4caac',.15);
      const palette={pink:'#97a96e',white:'#b2bb80',lavender:'#a69bab',herb:'#87a673',nursery:'#8fa878',fern:'#739966',orchard:'#9da86c',pasture:'#aac172',reed:'#7f9f72'};
      for(const [x,y,w,h,kind] of F.GARDEN_PLANTINGS)out+=rect(x,y,w,h,palette[kind],.13);
      out+=circle(35.36,13.08,.52,'#89a9ac');
    }
    if(garden?.plaza){
      const {x,y,right,bottom}=garden.plaza;
      out+=rect(x,y,right-x,bottom-y,'#d4caac',.14);
    }
    if(m.id==='camp')out+=circle(18,12.5,1.17,'#694434')+circle(18,12.5,.84,'#e48339')+circle(18,12.5,.41,'#ffe098');
    if (m.coachStop) {
      for(const x of [.5,15.65]){
        out+=rect(x,16.65,11.85,1.52,'#514f65',.18)+rect(x,17.7,11.85,.45,'#ba9469');
        for(let i=0;i<5;i++)out+=rect(x+.7+i*2.35,16.87,.53,.58,'#f7d58f');
      }
      for (const b of m.solids) {
        if(b.kind==='parterre')out+=rect(b.x,b.y,b.w,b.h,'#d7c8a9',.12)+rect(b.x+.1,b.y+.1,b.w-.2,b.h-.2,'#a99d86',.08)+
          rect(b.x+.24,b.y+.22,1.34,b.h-.44,'#42624e',.09)+rect(b.x+b.w-1.58,b.y+.22,1.34,b.h-.44,'#42624e',.09)+
          `<path d="M${b.x+b.w/2} ${b.y+.15}l.28 .31-.28 .31-.28-.31z" fill="#42624e"/>`;
        if(b.kind==='griffin')out+=circle(b.x+.33,b.y+.15,.44,'#f4d492');
        if (b.kind==='gardenBench') out+=rect(b.x,b.y,b.w,b.h,'#885f42',.1);
        if (b.kind==='birdbath') out+=circle(b.x+b.w/2,b.y+.65,1.23,'#fff4cc')+circle(b.x+b.w/2,b.y+.65,.99,'#74afc4');
      }
    }
    const trees=[];
    const markedTree=(x,y)=>trees.push({y,art:'<g><title>금색 띠 · 벨 수 있는 나무</title>'+
      circle(x,y-.27,.76,'#31513e')+circle(x,y-.35,.64,'#94bf4b')+
      rect(x-.14,y+.07,.28,.74,'#704832')+rect(x-.42,y+.22,.84,.35,'#f5ae34',.08)+'</g>'});
    if(meadow)for(const t of window.GardenChop?.gardenTrees?.()||[])markedTree(...t.deco);
    for(const b of m.solids) {
      const {x,y,w,h,kind}=b;
      if(['mansion','tent','shed','greenhouse','ranch'].includes(kind)) out+=building(b.outdoorBase||b);
      if(kind==='pond') out+=rect(x,y,w,h,'#7ac3bd',1.8)+rect(x+.19,y+.18,w-.38,h-.33,'#90d9d1',1.5)+
        line(`M${x+w*.5} ${y+h*.6}h1.03m-2 .66h.75`,'#d5fcdf',.18)+circle(x+w*.22,y+h*.44,.4,'#68bc89')+circle(x+w*.22,y+h*.4,.19,'#f7f7d3');
      if(b.chopId){markedTree(x+w/2,y+h*.8);continue;}
      if(kind==='tree'||kind==='orchardTree'){
        const nx=Math.max(1,Math.round(w/1.83)),ny=Math.max(1,Math.round(h/1.75));
        for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){
          const u=x+w*(i+.5)/nx,v=y+h*(j+.5)/ny, s=.84+.33*Math.abs(Math.cos(u*7+v*5));
          trees.push({y:v,art:use(meadow||(i+2*j)%3===1?'tree':'pine',u,v+(h>1.5?.83:0),s)});
        }
      }
      if(kind==='fence'||kind==='wall')out+=rect(x,y,w,h,'#976743')+repeat(Math.ceil(Math.max(w,h)/1.1),i=>rect(x+(w>h?i*1.1:0)-.07,y+(w>h?0:i*1.1)-.19,.35,.5,'#d8a568'));
      if(kind==='crates')out+=repeat(4,i=>use('crate',x+.8+(i%2)*1.7,y+.71+Math.floor(i/2)*1.45,.89));
    }
    if(meadow) {
      out+=repeat(12,i=>use('flower',9.6+i*1.98+(i>=6?.76:0),8.25,.99));
      const { extension, flowers }=F.GARDEN_BEDS;
      const [x,y,w,h]=extension;
      out+=rect(x-.2,y-.2,w+.4,h+.4,S.quests?.gardenExtension?'#a67d54':'#89ac705e');
      out+=rect(...flowers,'#d7b198');
      if(!S.quests?.gardenExtension)out+=icon(circle(0,0,.93,'#937c57')+use('lock',0,0),x+w/2,y+h/2,.95);
      for(const spot of m.objects.filter(o=>o.kind==='orchard')){
        const tree=(S.orchard||[]).find(t=>t.id===spot.id),status=F.treeStatus?.(S,spot.id);
        const age=tree?.tree?Math.max(0,S.day-tree.plantedDay):0;
        const stage=status?.stage||(age>=7?'mature':age>=3?'young':'sapling');
        const scale=stage==='mature'?1:stage==='young'?.69:.4;
        out+=icon(`<title>${tree?.tree?status?.name||F.TREES?.[tree.tree]?.name||'과수':'묘목 심는 자리'}</title>`+circle(0,0,.45,'#b59c6b'),spot.x,spot.y);
        if(tree?.tree){
          let art=use('tree',spot.x,spot.y,scale);
          if(status?.ready)art+=circle(spot.x-.35,spot.y-.9,.21,tree.tree==='pear'?'#f1d376':'#e58b71')+circle(spot.x+.3,spot.y-1.4,.19,tree.tree==='pear'?'#f1d376':'#e58b71');
          trees.push({y:spot.y,art});
        }else out+=rect(spot.x+.35,spot.y-.45,.12,.52,'#a37f4e');
      }
      out+=S.plots.map(p=>{
        const c=F.CROPS[p.crop], ready=c&&p.growth>=c.days,flower=p.zone==='flowers';
        return rect(p.x,p.y,.94,.94,p.watered?'#8d5b46':p.tilled?'#b87b4d':'#d69a69',.21)+
          (c?circle(p.x+.48,p.y+.47,.37,flower?ready?c.color:'#c08fa8':ready?c.color:'#69963c')+use(flower?'flower':'bud',p.x+.46,p.y+.45,flower?.43:.33):'');
      }).join('');
    }
    return out+trees.sort((a,b)=>a.y-b.y).map(t=>t.art).join('');
  }

  const floors=[null,['hall','grandHall'],['hall2','upperGallery'],['hall3','staffGallery']];
  const wings=['grandHall','upperGallery','staffGallery'];
  const trail=['woods','camp','deepwoods','ruins'];
  const area=id=>wings.includes(id)?'북관':FLOOR(id)?'본관':areaNames[id];
  const FLOOR=id=>floors.findIndex(pair=>pair?.includes(id))>0;
  const shortRoom=r=>({servantsRoom:'피니안·바르도',butlerRoom:'세바스찬',stewardRoom:'타나카',staffBedroom:'메이린',snakeRoom:'스네이크',workRoom:'작업실',roseGuestRoom:'리지',servicePassage:'용품실',staffGallery0:'공용 세면실',staffGallery1:'휴게 홀'}[r.id]||r.name.replace('의 객실','').replace('의 방',''));
  const landmark=r=>!(/Landing$|CrossHall$|^(foyer|crossHall|eastVestibule|westVestibule|pictureGallery)$/.test(r.id));
  const centre=o=>({x:o.x+(o.w||0)/2,y:o.y+(o.h||0)/2});
  const doorName=p=>({hallStairsUp:'2층 ↑',hall2StairsDown:'1층 ↓',hall2StairsUp:'3층 ↑',hall3StairsDown:'2층 ↓',frontDoor:'앞마당',hallExit:'뒤뜰'}[p.id]||area(p.to));
  const roomName=r=>r.id==='workRoom'?'사용인 작업실 · 작업대':r.name;
  // Only run this when opening a destination in the paused map. A quarter
  // tile is narrow enough to resolve doors and the gaps between chairs.
  function walkingLine(F,m,from,goal) {
    if(!from||!goal)return [];
    const n=4,w=m.w*n,h=m.h*n;
    const point=i=>({x:(i%w+.5)/n,y:(Math.floor(i/w)+.5)/n});
    const metric=(p,q)=>(p.x-q.x)**2+(p.y-q.y)**2;
    const prev=new Int32Array(w*h).fill(-1),q=[];
    let first=-1,dist=Infinity;
    const open=i=>{const a=point(i);return F.canStand(m.id,a.x*F.TILE,a.y*F.TILE,10)};
    for(let y=Math.floor(from.y*n)-2;y<=Math.floor(from.y*n)+2;y++)
      for(let x=Math.floor(from.x*n)-2;x<=Math.floor(from.x*n)+2;x++){
        const i=y*w+x,d=metric(from,point(i));
        if(d<dist&&open(i)){first=i;dist=d;}
      }
    if(first<0)return [];
    q.push(first);prev[first]=first;
    let best=first;dist=Infinity;
    for(const i of q){
      const d=metric(goal,point(i));
      if(d<dist){dist=d;best=i;if(d<.032)break;}
      for(const j of [i-1,i+1,i-w,i+w]){
        if(prev[j]!==-1)continue;
        if(!open(j)){prev[j]=-2;continue;}
        prev[j]=i;q.push(j);
      }
    }
    if(dist>2.25)return [];
    const nodes=[point(best)];
    for(let i=best;i!==first;i=prev[i]){
      const j=prev[i];
      if(j!==first&&i-j!==j-prev[j])nodes.push(point(j));
    }
    return [from,point(first),...nodes.reverse()];
  }
  function guidance(path){
    if(!path.length)return '';
    const d='M'+path.map(p=>p.x+' '+p.y).join('L'),end=path.at(-1);
    return line(d,'#fffdf2',.56)+`<path d="${d}" fill="none" stroke="#007e64" stroke-width=".29" stroke-dasharray=".42 .43"/>`+
      circle(end.x,end.y,.63,'#fffdf2')+circle(end.x,end.y,.44,'#007e64');
  }
  function indoors(m,room,chosen) {
    let out=rect(-2,-2,m.w+4,m.h+4,'#f4e8ce');
    const rooms=m.rooms.filter(landmark).sort((a,b)=>b.w*b.h-a.w*a.h);
    for(const r of rooms){
      const tone=r.id===chosen?'#a7dac2':room===r.name?'#ffe0b5':r.rug?'#e9ded5':m.floor===3?'#dbe8df':'#e0e6e8';
      out+=rect(r.x,r.y,r.w,r.h,tone,.06);
      if(r.rug)out+=rect(r.x+.22,r.y+r.h-.44,r.w-.44,.22,r.rug);
    }
    for(const b of m.solids){
      const {x,y,w,h,kind}=b;
      if(kind==='wall')out+=rect(x,y,w,h,'#665747',.045)+rect(x+.04,y+.035,Math.max(.04,w-.08),Math.max(.03,h-.16),'#9d896b',.04);
      else if(kind==='stairs')out+=rect(x,y,w,h,'#5f7d8b')+repeat(7,i=>rect(x+.12,y+.06+i*h/7,w-.24,h/7-.11,'#f2f1d8',.04));
      else out+=rect(x,y,w,h,'#76624d44',.08);
    }
    return out;
  }
  function roomText(m,chosen){
    let text='';
    const sign=(x,y,t,size,color)=>`<text text-anchor="middle" x="${x}" y="${y}" font-size="${size}" fill="${color}" stroke="#fff9ed" stroke-width=".23" paint-order="stroke">${t}</text>`;
    for(const r of m.rooms.filter(landmark)){
      const p=centre(r),small=r.w<4.4;
      if(r.id==='kitchen')p.x+=1.2;
      if(!small&&r.h>4)p.y=r.y+1.21;
      if(r.id==='mapVestibule')p.y-=1.5;
      const selected=r.id===chosen;
      const name=shortRoom(r),size=Math.min(1.16,Math.max(.91,(r.w-.35)/name.length));
      const label=small?[...name].map((t,i)=>sign(p.x,p.y+(i-(name.length-1)*.5)*1.02+.31,t,.91,'#453b33')).join(''):sign(p.x,p.y+.35,name,size,selected?'#005e45':'#423728');
      text+=`<g class="em-room" data-room="${r.id}" data-zone="${m.id}"><title>${roomName(r)}</title>${rect(r.x,r.y,r.w,r.h,'transparent')}${label}</g>`;
    }
    return text;
  }
  const exitName=(p,names)=>p.id==='mazeDown'?`수도원 폐허 ${p.spawn.mazeFloor}층`:names[p.to]||p.label;
  function atlas(F,S,npcs,m,quest,target,points,names) {
    const here=S.mapId===m.id, unit=Math.min(40/m.w,30/m.h), margin=(32-m.h*unit)/2, left=(42-m.w*unit)/2, k=1/unit;
    const room=here?F.getRoom(S)?.name:'';
    let base=m.interior?indoors(m,room,target?.id):outdoors(F,S,m);
    if(m.id==='greenhouse'){
      for(const [x,y,w,h] of m.beds)base+=rect(x-.15,y-.15,w+.3,h+.3,'#956d49');
      for(const p of S.greenhousePlots||[])base+=rect(p.x+.04,p.y+.04,.92,.92,p.crop?'#72a45f':p.watered?'#84624f':'#cdab79');
    }
    let markers='', labels='', callouts='', player='';
    const blocks=[];
    const typeSize=window.matchMedia?.('(max-width:500px)').matches?1.54:1.31;
    function reserve(x,y,w,h){blocks.push({x,y,w,h})}
    // Displace label text only. Moving characters and exits keep their actual coordinates.
    function caption(x,y,text,c,offsets,font=typeSize){
      const w=(text.length*font*.93+.86)*k, h=(font+.58)*k;
      let best, least=Infinity;
      for(const [dx,dy] of offsets) {
        const a=Math.max(w/2,Math.min(m.w-w/2,x+dx*k)), b=Math.max(h/2,Math.min(m.h-h/2,y+dy*k));
        let overlap=0;
        for(const t of blocks) overlap+=Math.max(0,(w+t.w)/2-Math.abs(a-t.x))*Math.max(0,(h+t.h)/2-Math.abs(b-t.y));
        if(overlap<least){least=overlap;best=[a,b]}
        if(!overlap)break;
      }
      const [a,b]=best;
      reserve(a,b,w,h);
      if(Math.hypot(x-a,y-b)>2.48*k) callouts+=line(`M${x} ${y}L${a} ${b}`,'#fff9e4',.28*k)+line(`M${x} ${y}L${a} ${b}`,c,.11*k);
      labels+=`<text x="${a}" y="${b+font*k*.35}" fill="${c}" stroke="#fff9e4" stroke-width="${k*.42}" paint-order="stroke" font-size="${font*k}" text-anchor="middle">${text}</text>`;
    }
    if(here){
      const x=S.player.x/F.TILE, y=S.player.y/F.TILE;
      reserve(x,y-.9*k,2.2*k,3.2*k);
      player=icon(circle(0,0,.64,'#ffffffaa')+shape('M0 .2L-.92-1Q-1.35-2.68 0-2.68Q1.35-2.68 .92-1Z','#fffef5')+
        shape('M0 0L-.81-1.08Q-1.15-2.47 0-2.47Q1.15-2.47 .81-1.08Z',palette.player)+
        circle(0,-1.63,.4,'#fff8d5')+circle(0,0,.26,'#ad3428'),x,y,k);
    }
    const pins=[],party=window.GardenContent?.partyOf?.(S)||[];
    for(const p of m.portals){
      const x=p.x+p.w/2,y=p.y+p.h/2,locked=p.requiredFlag&&!S.flags[p.requiredFlag];
      const deg=exits[p.id]?.[1]||0,offsets=deg===90?[[-3.23,0],[0,2.15]]:deg===270?[[3.23,0],[0,2.15]]:
        m.id==='hall2'?[[deg===180?-1.15:1.15,-2.25]]:[[0,-2.12],[0,2.12]];
      const label=m.interior?doorName(p):p.id==='frontEntry'?'정문 · 대현관':p.to==='hall'?'1층 본관':exitName(p,names);
      pins.push({x,y,label,c:locked?'#705545':palette.exit,offsets,r:.96,
        symbol:locked?use('lock',0,0):arrow(deg),title:p.label,to:p.to});
    }
    for(const o of m.objects) {
      if(o.kind==='orchard'||(o.kind==='npc'&&party.includes(o.id)))continue;
      if(m.interior&&o.kind!=='npc'&&!['bed','stove'].includes(o.kind))continue;
      const npc=o.kind==='npc', live=here&&npc&&npcs.find(a=>a.id===o.id);
      const key=m.id+':'+o.id;
      const x=live?live.x/F.TILE:o.x, y=live?live.y/F.TILE:o.y;
      const gather=o.kind==='gather', chest=o.kind==='chest', task=npc&&quest?.giver===o.label;
      if((gather&&S.gathered[key])||(chest&&S.openedChests[key]))continue;
      const c=task?palette.task:npc?palette.person:palette.facility;
      const label=m.interior?'':places[o.id]||(npc?o.label:gather&&m.id!=='garden'?F.ITEMS[o.resource].name:'');
      const offsets=o.id==='sebastian'?[[4.59,0],[0,2.25],[0,-2.25],[-4.59,0],[0,3.65]]:
        npc?[[0,2.25],[0,-2.25],[3.9,0],[-3.9,0],[0,3.65]]:
        o.id==='shipping'?[[0,2.04],[0,3.9],[-3.56,0]]:
        o.id==='pondBench'?[[0,2.19],[0,-2.05]]:[[0,1.92],[0,-1.96],[-3,0],[3,0]];
      // 인물은 얼굴 그림으로 표시한다(그림이 없는 손님은 기존 사람 모양).
      const face=npc&&window.GardenContent?.mapFace?.(o.id), fr=1.12;
      const faceSymbol=face?`<clipPath id="emf-${m.id}-${o.id}"><circle r="${fr}"/></clipPath>`+circle(0,0,fr,'#fffaf0')+
        `<g clip-path="url(#emf-${m.id}-${o.id})"><svg x="${-fr}" y="${-fr}" width="${fr*2}" height="${fr*2}" viewBox="${face[3]-face[5]/2} ${face[4]-face[5]/2} ${face[5]} ${face[5]}" preserveAspectRatio="xMidYMid slice"><image href="${face[0]}" width="${face[1]}" height="${face[2]}"/></svg></g>`+
        `<circle r="${fr}" fill="none" stroke="${task?palette.task:'#fffaf0'}" stroke-width=".16"/>`+(task?icon(circle(0,0,.42,palette.task)+line('M0-.2V.04M0 .2V.21','#fff9df',.16),fr*.74,-fr*.74):''):'';
      const symbol=faceSymbol?faceSymbol:task?line('M0-.43V.07M0 .43V.44','#fff9df',.3):npc?
        circle(0,-.24,.31,'#fff')+rect(-.51,.15,1.02,.43,'#fff',.27):
        gather?use('bud',0,0,.86):chest?use('crate',0,0,.66):shape('M0-.46L.46 0 0 .46-.46 0Z','#fff');
      pins.push({x,y,label,c,offsets,symbol,r:faceSymbol?fr:npc?.93:gather?.62:.7,title:o.label});
    }
    if(m.coachStop) {
      const {x,y}=m.coachStop;
      caption(x,-.65,'↑ 바깥길','#394e48',[[0,0]]);

      pins.push({x,y,label:'마차 승하차장',c:'#77405a',offsets:[[-5.6,0],[5.6,0],[0,2.1]],r:1,
        symbol:rect(-.61,-.54,1.22,.81,'#fff7db',.18)+circle(-.4,.44,.21,'#fff7db')+circle(.4,.44,.21,'#fff7db'),
        title:'마차 승하차장'});
    }
    for(const p of pins){
      const {x,y,r,c,symbol,title}=p;
      reserve(x,y,(r*2+.25)*k,(r*2+.25)*k);
      if(p.to)markers+='<g class="em-portal" data-estate="'+p.to+'">';
      markers+=icon(`<title>${title}</title>`+circle(0,.11,r+.18,'#64563a44')+circle(0,0,r+.13,'#fff9ea')+circle(0,0,r,c)+symbol,x,y,k);
      if(p.to)markers+='</g>';
    }
    if(m.interior)labels+=roomText(m,target?.id);
    for(const p of pins)if(p.label)caption(p.x,p.y,p.label,p.c,p.offsets);
    if(m.id==='garden'){
      const { starter, extension, flowers }=F.GARDEN_BEDS;
      for(const [[x,y,w,h],label,color] of [
        [starter,'채소밭','#694328'], [extension,'확장 밭','#694328'], [flowers,'화단','#985c73']
      ])caption(x+w/2,y+h/2,label,color,[[0,0],[0,1.84]],typeSize*.88);
      caption(12,36.6,'과수원','#456d48',[[0,0],[0,2.15]]);
    }
    const compass=!m.interior?icon(circle(0,0,1.46,'#fffbe1ed')+
      shape('M0-1.22L.65.52 0 .23-.65.52Z','#be5239')+shape('M0 1.22L.47.44 0 .25-.47.44Z','#5b8b7a'),2.25,2.26):'';
    return `<svg class="em-drawing" viewBox="0 0 42 32" role="img" aria-label="${m.name} 약도 · ${here?'현재 위치 표시':'미리보기'}" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">
      ${definitions}<g transform="translate(${left} ${margin}) scale(${unit})">${base}${callouts}${guidance(points)}${labels}${markers}${player}</g>
      ${compass}<rect x=".31" y=".31" width="41.38" height="31.38" rx="1.48" stroke="#fff6d799" stroke-width=".13" fill="none"/>
    </svg>`;
  }

  function route(maps,from,to) {
    const queue=[[from]], seen=new Set([from]);
    for (const path of queue){
      const last=path[path.length-1];
      if(last===to)return path;
      for(const p of maps[last].portals)if(!seen.has(p.to)){
        seen.add(p.to);
        queue.push([...path,p.to]);
      }
    }
    return [];
  }
  function mount(host,F,S,npcs,desc,sfx){
    if(!host.querySelector)return;
    const current=S.mapId, room=F.getRoom(S)?.name;
    // The garden door also handles the repair quest. Route to that interaction
    // without adding a second, automatic travel trigger on top of it.
    const garden=F.MAPS.garden, door=garden.objects.find(o=>o.kind==='greenhouse');
    const entry={id:'greenhouseDoor',to:'greenhouse',x:door.x-.5,y:door.y-.25,w:1,h:.5,spawn:F.MAPS.greenhouse.entry};
    const maps={...F.MAPS},combat=window.GardenCombat;
    if(S.flags.greenhouseRestored)maps.garden={...garden,portals:[...garden.portals,entry]};
    if(current!=='maze'&&maps.maze&&combat){
      const floor=combat.gateFloor(S.content?.combat?.maze?.best||0);
      if(maps.maze.mazeFloor!==floor)maps.maze=combat.buildFloor(floor);
    }
    const names={...areaNames,maze:maps.maze?.name||areaNames.maze};
    const quest=Object.keys(F.QUESTS).map(id=>F.getQuestStatus(S,id)).find(q=>q.active&&!q.claimed);
    const home=quest&&order.find(id=>F.MAPS[id].objects.some(o=>o.kind==='npc'&&o.label===quest.giver));
    const currentName=names[current]+(room?' · '+room:'');
    const tag=(key,text)=>`<span style="--pin:${palette[key]}">${text}</span>`;
    host.innerHTML=`<section class="estate-map">
      <div class="em-location"><button type="button" data-home>내 위치</button><span>${currentName}</span></div>
      <nav aria-label="지도 구역"></nav>
      <div class="em-sheet"></div>
      <div class="em-footer">${window.GardenTutorial?.touch?.() ? '문이나 계단, 길목 앞에서 <kbd>사용</kbd>을 누르면 이동합니다.' : '문이나 계단, 길목 앞에서 <kbd>우클릭</kbd> 또는 <kbd>X</kbd>로 이동합니다.'}</div>
    </section>`;
    const root=host.querySelector('.estate-map');
    if(!root)return;
    const sheet=root.querySelector('.em-sheet');
    // 사람들은 지금: 저택 사람과 손님이 어디서 무엇을 하는지 한눈에.
    function face(id,D=46){
      const f=window.GardenContent?.mapFace?.(id); if(!f)return `<i class="em-face em-face-blank">${(names[id]||'?').slice(0,1)}</i>`;
      const [src,w,h,cx,cy,size]=f,k=D/size;
      return `<i class="em-face" style="width:${D}px;height:${D}px;background-image:url('${src}');background-size:${(w*k).toFixed(1)}px ${(h*k).toFixed(1)}px;background-position:${(D/2-cx*k).toFixed(1)}px ${(D/2-cy*k).toFixed(1)}px"></i>`;
    }
    function people(){
      root.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.estate==='__people')));
      const G=window.GardenContent, party=(S.content?.social?.party||[]).filter(p=>p.day===S.day).map(p=>p.id), rows=[];
      for(const id of order)for(const o of F.MAPS[id].objects||[]){
        if(o.kind!=='npc'||party.includes(o.id))continue;
        const doing=(G?.whereNow?.(S,o.id)||'').split(' · ').slice(1).join(' · ');
        const room=F.MAPS[id].rooms?.find(r=>o.x>=r.x&&o.x<r.x+r.w&&o.y>=r.y&&o.y<r.y+r.h)?.name;
        rows.push({id:o.id,name:o.label||names[o.id]||o.id,map:id,room,doing,guest:!!G?.GUESTS?.[o.id]&&o.id!=='snake'});
      }
      const groups=order.map(id=>({id,list:rows.filter(r=>r.map===id)})).filter(g=>g.list.length);
      const card=r=>`<button type="button" class="em-person" data-estate="${r.map}" data-who="${r.id}">${face(r.id)}<span><b>${r.name}${r.guest?' <small class="em-guest">손님</small>':''}</b><small>${[r.room,r.doing].filter(Boolean).join(' · ')||'둘러보는 중'}</small></span></button>`;
      const hereNow=groups.find(g=>g.id===current);
      sheet.innerHTML=`<div class="em-people">
        <div class="em-people-head"><div><b>지금 저택에 있는 사람 ${rows.length+party.length}명</b><small>${F.getSeason?F.getSeason(S).name+' '+F.getSeason(S).day+'일 · ':''}${String(Math.floor(S.minutes/60)).padStart(2,'0')}:${String(Math.floor(S.minutes%60)).padStart(2,'0')} · 이름을 누르면 그 층의 지도가 열립니다</small></div></div>
        ${party.length?`<section class="em-group em-with"><h4>피니안과 함께</h4><div class="em-list">${party.map(id=>`<div class="em-person">${face(id)}<span><b>${F.NPC_NAMES[id]||G?.GUESTS?.[id]?.name||id}</b><small>동행 중</small></span></div>`).join('')}</div></section>`:''}
        ${groups.map(g=>`<section class="em-group ${g===hereNow?'em-here':''}"><h4>${names[g.id]}${g===hereNow?' <small>지금 여기</small>':''}<span>${g.list.length}명</span></h4><div class="em-list">${g.list.map(card).join('')}</div></section>`).join('')}
      </div>`;
    }
    let selected=current,target=null,overview=false;
    function show(id){
      selected=id;
      const m=maps[id],floor=m?.floor;
      const tabs=[['__people','사람 찾기'],['forecourt','앞마당'],...floors.slice(1).map((pair,i)=>[pair.includes(current)?current:pair[0],(i+1)+'층']),['garden','뒤뜰'],['woods','외곽']];
      root.querySelector('nav').innerHTML=tabs.map(([zone,t])=>{
        const matches=k=>k===zone||(zone==='garden'&&(k==='greenhouse'||k==='farmland'))||(FLOOR(zone)&&F.MAPS[k]?.floor===F.MAPS[zone].floor)||(zone==='woods'&&(trail.includes(k)||k==='maze'));
        return `<button type="button" data-estate="${zone}" class="${matches(current)?'em-home':''}" aria-pressed="${matches(id)}">${t}</button>`;
      }).join('');
      if(id==='__people'){people();return;}
      const dest=target?.map||id,path=route(maps,current,dest),edges=path.slice(1).map((to,i)=>maps[path[i]].portals.find(p=>p.to===to));
      const blocked=edges.find(p=>p.requiredFlag&&!S.flags[p.requiredFlag]);
      const first=edges[0];
      const buttonTo=(zone,t,cls='')=>`<button type="button" class="${cls}" data-estate="${zone}">${t}</button>`;
      const sub=floor?floors[floor]:(trail.includes(id)||id==='maze')?trail:S.flags.greenhouseRestored&&['garden','greenhouse'].includes(id)?['garden','greenhouse']:[id];
      const bar=sub.map(zone=>buttonTo(zone,area(zone),zone===id&&!overview?'em-on':'')).join('')+(floor?'<button type="button" class="'+(overview?'em-on':'')+'" data-full>층 전체</button>':'');
      const action=first?exits[first.id]?.[0]||first.label:'';
      const routeRow=path.map((zone,i)=>`<button type="button" class="em-step ${zone===id?'em-at':''}" data-stage="${zone}"><i>${i+1}</i><span>${names[zone]}</span><small>${edges[i]?(exits[edges[i].id]?.[0]||edges[i].label):target?.label||'도착'}</small></button>`).join('');
      function panel(zone){
        const map=maps[zone],pos=path.indexOf(zone),prev=edges[pos-1];
        const start=zone===current?{x:S.player.x/F.TILE,y:S.player.y/F.TILE}:prev?{x:prev.spawn.x/F.TILE,y:prev.spawn.y/F.TILE}:null;
        const goal=edges[pos]?centre(edges[pos]):zone===target?.map?target.point:null;
        const points=zone==='maze'&&zone!==current?[]:walkingLine(F,map,start,goal);
        const size=overview?` style="width:${100*map.w/F.MAPS[sub[1]].w}%;margin-inline:auto"`:'';
        return `<div class="em-panel"${size}>${overview?`<h4>${names[zone]}</h4>`:''}${atlas(F,S,npcs,map,quest,target,points,names)}</div>`;
      }
      const rooms=(m.rooms||[]).filter(landmark);
      const links=m.portals.map(p=>buttonTo(p.to,`<span>${exits[p.id]?.[0]||p.label}</span><b>${exitName(p,names)}${p.requiredFlag&&!S.flags[p.requiredFlag]?' · 잠김':'  ›'}</b>`,'em-link')).join('');
      const here=dest===current;
      const detail=id==='garden'?`물 필요 ${S.plots.filter(p=>p.crop&&!p.watered&&p.growth<F.CROPS[p.crop].days).length}칸 · 수확 가능 ${S.plots.filter(p=>p.crop&&p.growth>=F.CROPS[p.crop].days).length}칸<br>과수 ${(S.orchard||[]).filter(p=>p.tree).length}그루 · 수확 가능 ${(S.orchard||[]).filter(p=>F.treeStatus?.(S,p.id).ready).length}그루`:desc[id]||'';
      sheet.innerHTML=`<div class="em-chart">
        <div class="em-toolbar"><b>${overview?floor+'층 통합 평면도':names[id]}</b><div>${sub.length>1?bar:''}</div><span>↑ 북쪽</span></div>
        ${overview?panel(sub[1])+'<div class="em-bridge">↕ 연결문</div>'+panel(sub[0]):panel(id)}
        <div class="em-key">${tag('player','내 위치')}${tag('exit','출입구·계단')}${tag('person','인물')}${tag('facility',target||!here?'이동 경로':'시설')}${tag('task','의뢰인')}</div>
      </div>
      <div class="em-notes">
        <div class="em-heading" aria-live="polite">${here&&!target?'지금 있는 곳':'목적지'}<strong>${target?.label||(here?currentName:names[dest])}</strong></div>
        ${!here?`<div class="em-route"><strong>${blocked?'아직 갈 수 없습니다':'첫 이동 · '+action}</strong>${blocked?'<small>아직은 갈 수 없는 곳입니다.</small>':''}${routeRow}</div>`:target?'<div class="em-route">초록 점선을 따라가세요.</div>':''}
        ${target?buttonTo(id,'경로 지우기','em-clear'):''}
        ${rooms.length?`<div class="em-index"><b>방 찾기</b><div>${rooms.map(r=>`<button type="button" data-room="${r.id}" data-zone="${id}" class="${target?.id===r.id?'em-on':''}">${roomName(r)}</button>`).join('')}</div></div>`:`<div class="em-info">${detail}</div>`}
        ${quest?.ready&&home?buttonTo(home,'보고 · '+quest.giver+'  ›','em-quest'):''}
        <div class="em-links"><b>연결된 구역</b>${links}</div>
      </div>`;
    }
    root.addEventListener('click',e=>{
      const el=e.target.closest('[data-estate],[data-stage],[data-room],[data-full],[data-home],[data-who]');
      if(!el)return;
      const d=el.dataset;
      let zone=d.estate||d.stage||d.zone||selected;
      if('home'in d)zone=current;
      if(zone!=='__people'&&!Object.hasOwn(maps,zone))return;
      if(zone==='greenhouse'&&!S.flags.greenhouseRestored)return;
      if('full'in d){overview=!overview;}
      else{
        overview=false;
        if(d.room){
          const map=F.MAPS[zone],r=map.rooms.find(o=>o.id===d.room);
          const facility={workRoom:'room_tools',reception:'reception_vase',dining:'diningTable',winterSalon:'salonSeat'}[d.room];
          const obj=facility?map.objects.find(o=>o.id===facility):null;
          target={map:zone,id:r.id,label:roomName(r),point:centre(obj||r)};
        }else if(d.who){
          const obj=F.MAPS[zone].objects.find(o=>o.id===d.who&&o.kind==='npc');
          const live=current===zone&&npcs.find(o=>o.id===d.who);
          target=obj?{map:zone,id:d.who,label:obj.label,point:live?{x:live.x/F.TILE,y:live.y/F.TILE}:centre(obj)}:null;
        }else if(zone==='maze'&&selected==='maze'&&el.matches('.em-link,.em-portal')){
          // 같은 구역으로 이어지는 계단은 현재 층에서 찾는다.
          const stair=maps.maze.portals.find(p=>p.id==='mazeDown');
          if(!stair)return;
          const locked=stair.requiredFlag&&!S.flags[stair.requiredFlag];
          target={map:zone,label:stair.label+(locked?' · 잠김':''),point:centre(stair)};
        }else if(d.stage){
          target=target||{map:selected,label:names[selected]};
        }else target=null;
      }
      sfx?.('tab');show(zone);host.scrollTop=0;
    });
    host.scrollTop=0;show(current);
    window.EstateMap.lastPeople=()=>show('__people');
  }
  window.EstateMap={mount};
})();
