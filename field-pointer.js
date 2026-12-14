/* Mouse facing uses the displayed world transform. Field work is limited to
 * adjacent tiles or the raised flower bed from its rim. */
(function () {
  'use strict';
  const jobs = new Set(['hoe','seed','water']);
  function create({world, model, state, renderer, input, paused, movementHeld=()=>false, faceToward, farmFeedback, toast, updateHUD, start, groundAction}) {
    const T = model.TILE;
    let cursor = null, stroke = null, lastIndex = -1, mouseFacing = false;
    function localPosition(e) {
      // Capture keeps the stroke alive outside the canvas. Always check what
      // lies under the pointer so crossing the inventory or hotbar cannot farm.
      if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return null;
      if (document.elementFromPoint && document.elementFromPoint(e.clientX,e.clientY) !== world) return null;
      const r=renderer(), box=world.getBoundingClientRect();
      if (!r || !box.width || !box.height) return null;
      const x=(e.clientX-box.left)*r.width/box.width, y=(e.clientY-box.top)*r.height/box.height;
      return x>=0 && y>=0 && x<r.width && y<r.height ? {x,y,left:box.left,top:box.top,clientX:e.clientX,clientY:e.clientY} : null;
    }
    function currentCursor() {
      return cursor&&!paused()?cursor:null;
    }
    function reachable(target,s=state()) {
      return !!target && model.canReachPlot(s,target.plot);
    }
    function plotAt(point) {
      if (!point) return null;
      const x=Math.floor(point.x/T), y=Math.floor(point.y/T), s=state();
      const plots=model.activePlots(s), farm=!!model.MAPS[s.mapId]?.farm;
      let index=plots.findIndex(p=>p.x===x && p.y===y);
      // 개간지: 경작 전 칸은 잔디. 괭이를 들고 있으면 갈 수 있는 빈 땅을 가상의 칸으로 가리킨다.
      if (farm && index>=0 && !plots[index].tilled && !plots[index].crop) index=-1;
      if (index<0) {
        if (farm && input().tool==='hoe' && window.GardenLand?.tillable(s,x,y).ok)
          return {index:-1,virtual:true,tx:x,ty:y,plot:{x,y,tilled:false,crop:null,land:true},x:(x+.5)*T,y:(y+.5)*T,kind:'plot',pointer:cursor};
        return null;
      }
      return {index,plot:plots[index],x:(x+.5)*T,y:(y+.5)*T,kind:'plot',pointer:cursor};
    }
    function ground(pos) {
      if (!pos) return null;
      const r=renderer();
      if (!r || (r.lastMap && r.lastMap!==state().mapId)) return null;
      if (state().mapId==='garden' && r.gardenPoint) return r.gardenPoint(pos.x,pos.y);
      const x=pos.x-(r.iActive?0:r.bShiftX||0),y=pos.y-(r.iActive?0:r.bShiftY||0);
      // Reuse the displayed camera each frame without reading DOM layout.
      if (r.bOutdoor&&r.bView&&window.GardenProjectionB?.unproject) return window.GardenProjectionB.unproject(r.bView,x,y);
      if (r.camera) return {x:x/(r.scale||1)+r.camera.x,y:y/(r.scale||1)+r.camera.y};
      return r.screenToWorld?.(pos.left+x,pos.top+y);
    }
    function updateFacing() {
      // Movement owns facing until another mouse move or click occurs after
      // it ends. Keep the cursor separately so the aimed plot does not vanish.
      if (movementHeld()) {mouseFacing=false;return false;}
      if (!mouseFacing) return false;
      const point=ground(currentCursor());
      if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return false;
      const p=state().player,dx=point.x-p.x,dy=point.y-p.y;
      if (Math.abs(dx)+Math.abs(dy)>.000001) {
        // Resolve exact diagonals vertically, including inverse-projection rounding.
        if (Math.abs(dx)>Math.abs(dy)+.000001) faceToward(dx,0);
        else faceToward(0,dy);
      }
      return true;
    }
    function aim() {
      if (!model.activePlots(state()).length && !model.MAPS[state().mapId]?.farm) return null;
      const target=plotAt(ground(currentCursor()));
      if (!reachable(target)) return null;
      return jobs.has(input().tool) || target.plot.crop || stroke ? target : null;
    }
    function cancelStroke() {
      if (!stroke) return;
      const id=stroke.id;
      stroke=null;
      try { if(world.hasPointerCapture?.(id))world.releasePointerCapture(id); } catch (_) {}
    }
    function reset() {
      cancelStroke();cursor=null;lastIndex=-1;mouseFacing=false;
    }
    function refresh() {
      const i=aim()?.index??-1;
      if (i!==lastIndex) {lastIndex=i;updateHUD();}
    }
    function apply(target,first=false) {
      const drag=stroke, s=state();
      let claimed=null;
      if (target?.virtual) {   // 빈 땅을 실제 밭 칸으로 만든 뒤 평소처럼 괭이질한다
        if (!drag || drag.action!=='hoe' || paused() || !reachable(target,s)) return;
        claimed=window.GardenLand?.claim(s,target.tx,target.ty);
        if (!claimed) return;
        target={...target,virtual:false,index:claimed.index,plot:model.activePlots(s)[claimed.index]};
      }
      if (!target || !drag || drag.seen.has(target.index) || s.minutes>=1440 || paused() || !model.activePlots(s).length || !reachable(target,s)) return;
      if (model.activePlots(s)[target.index]!==target.plot) return;
      drag.seen.add(target.index);
      const p=target.plot, act=drag.action;
      // Do not issue repeated errors while passing through already worked
      // ground. A deliberate single click always gets the model explanation.
      if (!first && (
        (act==='hoe' && (p.tilled||p.crop)) ||
        (act==='seed' && (!p.tilled||p.crop)) ||
        (act==='water' && (!p.tilled||p.watered)) ||
        (act==='harvest' && (!p.crop||p.growth<model.CROPS[p.crop].days))
      )) return;
      const result=model.farmAction(s,target.index,act,drag.seed);
      if (!result.ok && claimed) window.GardenLand.unclaim(s,claimed);
      if (!result.ok) {
        if (!drag.warnings.has(result.text)) {
          drag.warnings.add(result.text);
          toast(result.text,act==='harvest'&&(!p.crop||p.growth<model.CROPS[p.crop].days)?'':'error');
        }
        return;
      }
      updateFacing();
      lastIndex=target.index;
      farmFeedback(result,target,act);
    }
    function down(e) {
      if (e.button!==0 && e.button!==2) return false;
      if (paused()) {reset();return false;}
      if (stroke) return true;
      cursor=localPosition(e);
      mouseFacing=!!cursor;
      updateFacing();
      if (!cursor) return true;
      const config=input(), point=ground(cursor), hit=plotAt(point);
      const action=e.button===2, touch=e.pointerType==='touch';
      // 안내가 밭 위에 겹칠 때에도 표시된 대상을 누를 수 있다.
      const label=renderer()?.actionLabel;
      const pressed=cursor && label?.mapId===state().mapId && Math.abs(cursor.x-label.x)<=label.width/2 &&
        Math.abs(cursor.y-label.y)<=15 ? label.target : null;
      if ((pressed || !hit || hit.virtual || action || touch) && groundAction?.(cursor,point,pressed,e.button,touch)) {
        start();return true;
      }
      if (!hit && !model.activePlots(state()).length && !model.MAPS[state().mapId]?.farm) return false;
      // 다 자란 작물은 어떤 도구를 들어도 같은 동작으로 수확한다.
      const ripe=p=>!!(p&&p.crop&&model.CROPS?.[p.crop]&&p.growth>=model.CROPS[p.crop].days);
      const harvest=ripe(hit?.plot);
      if (action && !harvest) return false;
      if (!harvest && !jobs.has(config.tool)) return false;
      if (!hit) {
        // A click on a footpath must never spend supplies on a front tile.
        start();
        if (cursor) toast('밭에서 작업할 칸을 클릭하세요.');
        return true;
      }
      start();
      if (!reachable(hit)) {
        toast(hit.plot.zone==='flowers'?'화단 가장자리에서 같은 줄의 꽃을 돌볼 수 있습니다.':'서 있는 칸을 포함한 주변 9칸에서만 작업할 수 있습니다. 가까이 이동해 주세요.','error');
        refresh();return true;
      }
      stroke={id:e.pointerId,button:e.button,slot:config.selectedSlot,
        action:harvest?'harvest':config.tool,seed:config.seed,seen:new Set(),warnings:new Set()};
      try {world.setPointerCapture(e.pointerId);}catch(_){}
      apply(hit,true); refresh();
      return true;
    }
    function move(e) {
      if (paused()) { reset();return; }
      if (stroke && stroke.id!==e.pointerId) return;
      if (stroke && (!model.activePlots(state()).length || stroke.slot!==input().selectedSlot || (e.buttons!=null && !(e.buttons & (stroke.button===2?2:1))))) cancelStroke();
      const prev=cursor;
      cursor=localPosition(e);
      // Synthetic moves at unchanged screen coordinates must not undo a
      // keyboard turn, even if the camera has moved under the parked cursor.
      if (!cursor) mouseFacing=false;
      else if (!prev || cursor.clientX!==prev.clientX || cursor.clientY!==prev.clientY) mouseFacing=true;
      updateFacing();
      if (stroke && cursor) {
        // Interpolate sparse pointer events in screen space, then invert each
        // sample. Never bridge a gap where a menu or HUD occluded the field.
        if (prev) {
          const dx=cursor.x-prev.x, dy=cursor.y-prev.y;
          const steps=Math.min(96,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/9));
          // Collect all hit tests before updating the HUD to avoid layout
          // thrashing on unusually sparse or coalesced pointer events.
          if (steps>1) {
            const r=renderer(),box=world.getBoundingClientRect(), path=[];
            for(let k=1;k<steps;k++) {
              const pos={x:prev.x+dx*k/steps,y:prev.y+dy*k/steps};
              const hit=plotAt(ground(pos));
              if(!reachable(hit)||stroke.seen.has(hit.index)||path.at(-1)?.index===hit.index)continue;
              if(document.elementFromPoint && document.elementFromPoint(box.left+pos.x*box.width/r.width,box.top+pos.y*box.height/r.height)!==world)continue;
              path.push(hit);
            }
            for(const hit of path)apply(hit);
          }
        }
        apply(plotAt(ground(cursor)));
      }
      refresh();
    }
    function end(e) {
      if (!stroke || e.pointerId!==stroke.id) return;
      cancelStroke();
      if (e.type==='pointercancel' || e.pointerType==='touch') {cursor=null;mouseFacing=false;}
      refresh();
    }
    world.addEventListener('pointermove',move);
    world.addEventListener('pointerleave',()=>{cursor=null;mouseFacing=false;refresh();});
    world.addEventListener('lostpointercapture',end);
    window.addEventListener('pointerup',end);
    window.addEventListener('pointercancel',end);
    window.addEventListener('resize',reset);
    document.addEventListener('keydown',e=>{
      if (e.code==='F8') {reset();refresh();return;}
      if (/^(?:Key[WASD]|Arrow(?:Up|Down|Left|Right))$/.test(e.code)) mouseFacing=false;
      if (/^(?:Key[WASDJK]|Arrow(?:Up|Down|Left|Right)|Space)$/.test(e.code)) {cancelStroke();updateFacing();refresh();}
    });
    return {aim,down,reset,cancelStroke,updateFacing,get pointing(){return !!currentCursor();},get dragging(){return !!stroke;}};
  }
  window.FieldPointer={create};
})();
