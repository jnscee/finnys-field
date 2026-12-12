// The map lives only inside the paused menu. SVG coordinates use model tiles,
// including the gaps between walls and the complete footprint of each building.
(() => {
  'use strict';
  const order = ['garden', 'hall', 'grandHall', 'forecourt', 'hall2', 'upperGallery', 'hall3', 'staffGallery', 'woods', 'camp', 'deepwoods', 'ruins'];
  const names = {forecourt:'앞마당',garden:'뒤뜰 정원', upperGallery:'2층 북관', staffGallery:'3층 북관', grandHall:'대현관 홀', hall:'저택 1층', hall2:'저택 2층', hall3:'저택 3층', woods:'뒷숲', camp:'야영지', deepwoods:'깊은 숲', ruins:'숲속 폐허'};
  const exits = {
    frontDoor:['정문 · 앞마당',0], frontEntry:['정문 · 대현관',180],
    upperGalleryDoor:['2층 북관',0],upperGalleryReturn:['2층 본관',180],staffGalleryDoor:['3층 북관',0],staffGalleryReturn:['3층 본관',180],manorDoor:['중앙 홀 후문',0], woodsPath:['동쪽 오솔길',90], diningGallery:['흉상 회랑',180],musicSalon:['겨울 살롱',180],galleryDining:['연회 식당',0],salonMusic:['연주실',0],grandDoor:['대현관 홀',0],galleryReturn:['본관',180],hallExit:['중앙 홀 후문',180],
    hallStairsUp:['중앙 계단',0], hall2StairsDown:['왼쪽 계단',180],
    hall2StairsUp:['오른쪽 계단',0], hall3StairsDown:['중앙 계단',180],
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
    const d=m.id==='forecourt'?`M0 ${m.coachStop.roadY}H28 M14 ${m.coachStop.roadY}V18 M5 8.8H23`:meadow?'M20.7 7.8V39.25 M0 9.15H39.8 M7.1 9.15V18H33.1V23.7 M7.1 18V22.6H20.7 M13 9V18 M12 29.2V28H27V29.2 M20.7 37H12V35.8 M20.7 36.4H35 M23 33.9V39.25H35V33.9':
      woods?'M-1 14Q8 14 12 15T24 14T41 11.6M19 15Q23 20 29 22':'M-1 12.4Q8 12 13 13T24 12M16 13V8M19 13L24 18';
    let out=rect(-2,-2,m.w+4,m.h+4,meadow?'#b6d990':'#97c88b')+rect(-2,-2,m.w+4,m.h+4,'url(#estate-meadow)')+
      line(d,'#b4b979',2.14)+line(d,'#f3daa0',1.88)+`<path d="${d}" stroke="#fff4c1" stroke-width=".14" stroke-dasharray=".32 .76" fill="none"/>`;
    if (m.coachStop) {
      for (const x of [7,16.6]) for (const y of [4.6,11.5]) {
        out+=rect(x,y,4.4,1,'#709662',.35)+repeat(5,i=>use('flower',x+.42+i*.88,y+.63,.52));
      }
      for (const b of m.solids) {
        if (b.kind==='gardenBench') out+=rect(b.x,b.y,b.w,b.h,'#885f42',.1);
        if (b.kind==='birdbath') out+=circle(b.x+.5,b.y+.3,.56,'#fff4cc')+circle(b.x+.5,b.y+.3,.42,'#74afc4');
      }
    }
    const trees=[];
    for(const b of m.solids) {
      const {x,y,w,h,kind}=b;
      if(['mansion','tent','shed','greenhouse','ranch'].includes(kind)) out+=building(b.outdoorBase||b);
      if(kind==='pond') out+=rect(x,y,w,h,'#7ac3bd',1.8)+rect(x+.19,y+.18,w-.38,h-.33,'#90d9d1',1.5)+
        line(`M${x+w*.5} ${y+h*.6}h1.03m-2 .66h.75`,'#d5fcdf',.18)+circle(x+w*.22,y+h*.44,.4,'#68bc89')+circle(x+w*.22,y+h*.4,.19,'#f7f7d3');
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
      out+=repeat(9,i=>use('flower',9.6+i*1.05,21.8,.84));
      out+=repeat(7,i=>use('tree',32.8+i,3.2+(i%2),1.1));
      out+=rect(31.6,11.45,2.2,.79,'#a77349')+rect(31.66,11.51,2.08,.28,'#efc187');
      out+=circle(14.7,20.2,1.05,'#c99463')+circle(14.7,20,1,'#fff4cf')+use('flower',14.7,20,.96)+use('crate',18.12,12.26,.95);
      out+=rect(23.8,28.8,6.4,4.4,'#e4d9b8')+rect(24,29,6,4,'#c3a186');
      out+=rect(7.8,28.8,8.4,7.4,S.quests?.gardenExtension?'#a67d54':'#89ac705e');
      if(!S.quests?.gardenExtension)out+=icon(circle(0,0,.93,'#937c57')+use('lock',0,0),12,32.4,.95);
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

  function indoors(m,room) {
    let out=rect(-2,-2,m.w+4,m.h+4,'#ffe8b8')+rect(-2,-2,m.w+4,m.h+4,'url(#estate-parquet)')+
      rect(m.w*.46,m.h*.28,m.w*.08,m.h*.69,'#d88171');
    m.rooms.filter(r=>!['foyer','crossHall','upperLanding','upperCrossHall','atticLanding','atticCrossHall'].includes(r.id)).forEach((r,i)=>{
      const c=room===r.name?'#bde1b2':['#f6c88a','#bfdfd8','#f9d0af','#d4c6df'][i%4];
      out+=rect(r.x,r.y,r.w,r.h,c)+rect(r.x,r.y,r.w,r.h,'url(#estate-parquet)');
      out+=rect(r.x+r.w*.22,r.y+r.h*.21,r.w*.56,r.h*.6,'#fff9df82',1.2);
    });
    for (const b of m.solids){
      const {x,y,w,h,kind}=b, cx=x+w/2;
      if(kind==='wall'){
        out+=rect(x,y,w,h,'#96644f',.09)+rect(x+.03,y,w-.06,Math.max(.02,h-.23),'#ba8868',.09);
        if(w>7&&h>3)out+=repeat(2,i=>use('window',x+w*(i?.9:.1),y+h-.69,1.51));
      } else if(kind==='stairs'){
        out+=rect(x,y,w,h,'#875e4c')+repeat(5,i=>rect(x+.19,y+i*h/5,w-.38,h/5-.22,'#e6ae6b'));
      } else if(kind==='bed'){
        out+=rect(cx-1.6,y-1.7,3.2,3.4,'#985d44',.46)+rect(cx-1.35,y-1.55,2.7,2.94,'#fff9e8',.46)+rect(cx-1.35,y-.77,2.7,2.24,'#699a9c',.47);
      } else if(kind==='piano') {
        out+=rect(cx-2,y-1.74,4,2.12,'#645667',.55)+repeat(8,i=>rect(cx-1.78+i*.45,y-.48,.37,.65,'#fffbed'));
      } else {
        const fw=Math.max(w*1.2,kind==='shelf'?2.5:1.63);
        out+=rect(cx-fw/2,y-1.12,fw,1.69,'#9a6a4c',.33)+rect(cx-fw/2,y-1.19,fw,1.24,kind==='sofa'?'#b86764':'#dda16b',.33);
        if(kind==='shelf')out+=repeat(5,i=>rect(cx-.98+i*.4,y-.92,.3,.85,i%2?'#6a9e96':'#b75340'));
      }
    }
    return out;
  }

  function atlas(F,S,npcs,m,quest) {
    const here=S.mapId===m.id, unit=Math.min(40/m.w,30/m.h), margin=(32-m.h*unit)/2, left=(42-m.w*unit)/2, k=1/unit;
    const room=here?F.getRoom(S)?.name:'';
    const base=m.interior?indoors(m,room):outdoors(F,S,m);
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
    const pins=[];
    for(const p of m.portals){
      const x=p.x+p.w/2,y=p.y+p.h/2,locked=p.requiredFlag&&!S.flags[p.requiredFlag];
      const deg=exits[p.id][1],offsets=deg===90?[[-3.23,0],[0,2.15]]:deg===270?[[3.23,0],[0,2.15]]:
        m.id==='hall2'?[[deg===180?-1.15:1.15,-2.25]]:[[0,-2.12],[0,2.12]];
      const label=p.id==='frontEntry'?'정문 · 대현관':p.id==='frontDoor'?'정문 · 앞마당':p.to==='garden'?'뒤뜰':F.MAPS[p.to].floor?F.MAPS[p.to].floor+'층':names[p.to];
      pins.push({x,y,label,c:locked?'#705545':palette.exit,offsets,r:.96,
        symbol:locked?use('lock',0,0):arrow(deg),title:p.label});
    }
    for(const o of m.objects) {
      if(o.kind==='orchard')continue;
      const npc=o.kind==='npc', live=here&&npc&&npcs.find(a=>a.id===o.id);
      const key=m.id+':'+o.id;
      const x=live?live.x/F.TILE:o.x, y=live?live.y/F.TILE:o.y;
      const gather=o.kind==='gather', chest=o.kind==='chest', task=npc&&quest?.giver===o.label;
      if((gather&&S.gathered[key])||(chest&&S.openedChests[key]))continue;
      const c=task?palette.task:npc?palette.person:palette.facility;
      const label=places[o.id]||(npc?o.label:gather&&m.id!=='garden'?F.ITEMS[o.resource].name:'');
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
      pins.push({x,y,label:'마차 승하차장',c:'#77405a',offsets:[[-5.6,0],[5.6,0],[0,2.1]],r:1,
        symbol:rect(-.61,-.54,1.22,.81,'#fff7db',.18)+circle(-.4,.44,.21,'#fff7db')+circle(.4,.44,.21,'#fff7db'),
        title:'마차 승하차장'});
    }
    for(const p of pins){
      const {x,y,r,c,symbol,title}=p;
      reserve(x,y,(r*2+.25)*k,(r*2+.25)*k);
      markers+=icon(`<title>${title}</title>`+circle(0,.11,r+.18,'#64563a44')+circle(0,0,r+.13,'#fff9ea')+circle(0,0,r,c)+symbol,x,y,k);
    }
    if(m.interior) for (const r of m.rooms.filter(r=>!['foyer','crossHall','upperLanding','upperCrossHall','atticLanding','atticCrossHall'].includes(r.id)))caption(r.x+r.w/2,r.y-2.04,r.name,'#5d402b',[[0,0]],Math.max(typeSize,1.44));
    for(const p of pins)if(p.label)caption(p.x,p.y,p.label,p.c,p.offsets);
    if(m.id==='garden'){
      caption(13,13.53,'채소밭','#694328',[[0,0],[0,1.84]]);
      caption(24.5,13.5,'온실 경작지','#5b7050',[[0,0],[0,1.84]],typeSize*.86);
      caption(12,32.4,'채소밭','#694328',[[0,S.quests?.gardenExtension?0:2],[0,-2]],typeSize*.91);
      caption(27,30.9,'화단','#985c73',[[0,0],[0,2.1]]);
      caption(29,36.5,'과수원','#456d48',[[0,0],[0,2.15]]);
    }
    const compass=!m.interior?icon(circle(0,0,1.46,'#fffbe1ed')+
      shape('M0-1.22L.65.52 0 .23-.65.52Z','#be5239')+shape('M0 1.22L.47.44 0 .25-.47.44Z','#5b8b7a'),2.25,2.26):'';
    return `<svg class="em-drawing" viewBox="0 0 42 32" role="img" aria-label="${m.name} 약도 · ${here?'현재 위치 표시':'미리보기'}" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">
      ${definitions}<g transform="translate(${left} ${margin}) scale(${unit})">${base}${callouts}${labels}${markers}${player}</g>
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
    const quest=Object.keys(F.QUESTS).map(id=>F.getQuestStatus(S,id)).find(q=>q.active&&!q.claimed);
    const home=quest&&order.find(id=>F.MAPS[id].objects.some(o=>o.kind==='npc'&&o.label===quest.giver));
    const currentName=names[current]+(room?' · '+room:'');
    const tag=(key,text)=>`<span style="--pin:${palette[key]}">${text}</span>`;
    const button=(id,body,cls='')=>`<button type="button" class="${cls}" data-estate="${id}" aria-label="${names[id]} 지도 보기">${body}</button>`;
    host.innerHTML=`<section class="estate-map">
      <nav aria-label="구역별 지도"><button type="button" class="em-people-tab" data-estate="__people">사람들은 지금</button>${order.map(id=>button(id,names[id],id===current?'em-home':'')).join('')}</nav>
      <div class="em-sheet"></div>
      <div class="em-footer">문이나 계단, 길목 앞에서 <kbd>우클릭</kbd> 또는 <kbd>X</kbd> 로 이동합니다.</div>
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
      const card=r=>`<button type="button" class="em-person" data-estate="${r.map}">${face(r.id)}<span><b>${r.name}${r.guest?' <small class="em-guest">손님</small>':''}</b><small>${[r.room,r.doing].filter(Boolean).join(' · ')||'둘러보는 중'}</small></span></button>`;
      const hereNow=groups.find(g=>g.id===current);
      sheet.innerHTML=`<div class="em-people">
        <div class="em-people-head"><div><b>지금 저택에 있는 사람 ${rows.length+party.length}명</b><small>${F.getSeason?F.getSeason(S).name+' '+F.getSeason(S).day+'일 · ':''}${String(Math.floor(S.minutes/60)).padStart(2,'0')}:${String(Math.floor(S.minutes%60)).padStart(2,'0')} · 이름을 누르면 그 층의 지도가 열립니다</small></div></div>
        ${party.length?`<section class="em-group em-with"><h4>피니안과 함께</h4><div class="em-list">${party.map(id=>`<div class="em-person">${face(id)}<span><b>${names[id]||id}</b><small>동행 중</small></span></div>`).join('')}</div></section>`:''}
        ${groups.map(g=>`<section class="em-group ${g===hereNow?'em-here':''}"><h4>${names[g.id]}${g===hereNow?' <small>지금 여기</small>':''}<span>${g.list.length}명</span></h4><div class="em-list">${g.list.map(card).join('')}</div></section>`).join('')}
      </div>`;
    }
    function show(id){
      if(id==='__people'){people();return;}
      const m=F.MAPS[id], here=id===current;
      root.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.estate===id)));
      const path=route(F.MAPS,current,id);
      const first=F.MAPS[current].portals.find(p=>p.to===path[1]);
      const next=first?`<div class="em-route"><strong>첫 출구 · ${exits[first.id][0]}</strong><div>${path.map(a=>names[a]).join(' → ')}</div></div>`:'';
      const connections=m.portals.map(p=>{
        const locked=p.requiredFlag&&!S.flags[p.requiredFlag];
        return button(p.to,`<span>${exits[p.id][0]}</span><span>${names[p.to]}${locked?' · 잠김':''} 〉</span>`,'em-link');
      }).join('');
      const questInfo=quest?.ready&&home&&home!==id?button(home,`보고 · ${quest.giver} (${names[home]}) 〉`,'em-link'):quest&&home===id?`<div class="em-quest"><b>!</b> ${quest.name} · ${quest.giver}${quest.ready?'에게 보고':''}</div>`:'';
      const ready=S.plots.filter(p=>p.crop&&p.growth>=F.CROPS[p.crop].days).length;
      const water=S.plots.filter(p=>p.crop&&!p.watered&&p.growth<F.CROPS[p.crop].days).length;
      const flowerCount=S.plots.filter(p=>p.zone==='flowers').length,treeCount=(S.orchard||[]).filter(p=>p.tree).length;
      const fruitReady=(S.orchard||[]).filter(p=>F.treeStatus?.(S,p.id).ready).length;
      const detail=id==='camp'&&!S.flags.campUnlocked?'순찰 보고 후 개방 · 침입자 3명을 제압하고 세바스찬에게 보고하세요.':
        id==='camp'&&S.flags.campCleared?'대장 제압 완료'+(S.openedChests['camp:campChest']?' · 보급 상자 회수 완료':' · 천막 앞의 보급 상자를 확인하세요.'):desc[id];
      sheet.innerHTML=`<div class="em-chart">
        ${m.interior || m.coachStop ? `<details open><summary>${m.coachStop?'앞마당 배치도':'층별 전체 평면도'}</summary><img style="width:100%;height:auto" src="assets/manor-plan-${m.floor || 'forecourt'}.${location.protocol==='finny:' ? 'webp' : 'svg'}?v=3" alt="${m.coachStop?'마차 승하차장과 남쪽 정문':m.floor+'층 본관·북관과 문, 계단'}"></details>` : ''}
        ${atlas(F,S,npcs,m,quest)}
        <div class="em-key">${tag('player','현재 위치')}${tag('person','사람')}${tag('task','의뢰인')}${tag('facility','시설·재료')}${tag('exit','출입구')}</div>
      </div>
      <div class="em-notes">
        <div class="em-heading" aria-live="polite">${here?'현재 위치':'미리보기'}<strong>${here?currentName:m.shortName}</strong></div>
        ${next}
        <div class="em-info">${detail}</div>
        ${here?'':m.objects.some(o=>o.kind==='npc')?'<div class="em-note">방문객은 현재 동선에, 상주 인물은 일과표의 위치에 표시됩니다.</div>':''}
        ${id==='garden'?`<div class="em-count">채소밭 ${S.plots.length-flowerCount}칸 · 화단 ${flowerCount}칸<br>과수 ${treeCount} / ${S.orchard?.length||6}그루<br>물 필요 ${water}칸 · 작물 수확 ${ready}칸<br>과수 수확 ${fruitReady}그루</div>`:''}
        ${questInfo}
        <div class="em-links">${connections}</div>
      </div>`;
    }
    root.addEventListener('click',e=>{
      const target=e.target.closest('[data-estate]');
      if(!target)return;
      const id=target.dataset.estate;
      if(!order.includes(id)&&id!=='__people')return;
      sfx?.('tab');show(id);
      host.scrollTop=0;
      root.querySelector(`nav [data-estate="${id}"]`).focus({preventScroll:true});
    });
    host.scrollTop=0;
    show(current);
    window.EstateMap.lastPeople=people;
  }
  window.EstateMap={mount};
})();
