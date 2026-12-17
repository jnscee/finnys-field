// 맵 편집기(editor.html)에서 고친 바깥 지도(정원·앞마당)와 층별 인물 크기를 게임에 적용한다.
// 저택 안 가구 배치는 manor-polish.js가 적용한다. 배치는 manor-layout.js(모두에게) 위에 브라우저 초안을 덮어 쓴다.
// woods-trees.js 다음, chop.js와 debris.js보다 먼저 불러야 벌목·채집이 고친 배치를 기준으로 잡힌다.
(() => {
  'use strict';
  const F = window.FarmModel; if (!F) return;
  // These IDs identify the same facility even after it changes sides.
  function fixtureId(piece){
    if(piece.kind==='greenhouse')return 'greenhouse';
    if(piece.kind==='shed')return (piece.outdoorBase||piece).w<4?'seedShop':'workbench';
    if(piece.kind==='gardenBench'&&piece.outdoorBase)return 'pondBench';
    return '';
  }
  function shiftFixture(map,piece,dx,dy){
    piece.x+=dx;piece.y+=dy;
    F.invalidateCollision(map);
    if(piece.outdoorBase){piece.outdoorBase.x+=dx;piece.outdoorBase.y+=dy;}
    const id=fixtureId(piece), object=id&&map.objects.find(o=>o.id===id);
    if(object){object.x+=dx;object.y+=dy;}
  }
  window.GardenLayout={fixtureId,shiftFixture};
  const LAYOUT = window.ManorLayoutActive || {};   // manor-polish.js가 저장소 배치와 브라우저 초안을 합쳐 둔다
  for (const [id, saved] of Object.entries(LAYOUT)) {
    const map = F.MAPS[id]; if (!map || !saved) continue;
    if (id === 'garden' && saved.gardenRevision !== F.GARDEN_REVISION) continue;
    if (!map.interior && Array.isArray(saved.solids)) { map.solids = saved.solids.map(o => ({ ...o })); map.edited = true; F.invalidateCollision(map); }
    if (!map.interior && saved.objects) for (const o of map.objects || []) { const p = saved.objects[o.id]; if (p) { o.x = p[0]; o.y = p[1]; } }
    const bed=map.greenhouseBed, position=saved.greenhouseBed;
    if(bed&&Array.isArray(position)&&position.every(Number.isInteger)&&position.length===2){
      const [x,y]=position;
      if(x>=1&&y>=1&&x+bed.w<map.w&&y+bed.h<map.h)Object.assign(bed,{x,y});
    }
    const s = +saved.actorScale; if (s > 0 && s !== 1) map.actorScale = s;
  }
  // 인물(피니안·사용인·손님) 그림 크기: 발 위치를 기준으로 키우거나 줄인다. 부딪힘과 걷는 길은 그대로다.
  // super.person(...)으로 부르므로, person을 실제로 정의한 조상 클래스의 것을 감싼다.
  let P = window.WorldRenderer?.prototype; while (P && !Object.prototype.hasOwnProperty.call(P, 'person')) P = Object.getPrototypeOf(P);
  if (!P || P.person.__scaled) return;
  const person = P.person;
  P.person = function (c, p, time, state) {
    const s = this.model?.MAPS?.[state?.mapId]?.actorScale;
    if (!s || s === 1 || !p) return person.call(this, c, p, time, state);
    c.save(); c.translate(p.x, p.y); c.scale(s, s); c.translate(-p.x, -p.y);
    try { return person.call(this, c, p, time, state); } finally { c.restore(); }
  };
  P.person.__scaled = true;
})();
