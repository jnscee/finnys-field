/* World-only focus, composited by CSS without sampling a canvas in JavaScript.
 * Call update before drawing crisp prompts/effects into ctx. The caller clears
 * that transparent foreground once per painted frame and owns its draw order.
 */
(function (global) {
  'use strict';

  const SOFT_RADIAL = 'radial-gradient(ellipse 62% 62% at 50% 51%,transparent 0%,transparent 53%,rgba(0,0,0,.32) 72%,rgba(0,0,0,.87) 91%,#000 100%)';
  const STRONG_RADIAL = 'radial-gradient(ellipse 62% 62% at 50% 51%,transparent 0%,transparent 43%,rgba(0,0,0,.62) 72%,rgba(0,0,0,.98) 91%,#000 100%)';
  const SOFT_ENDS = 'linear-gradient(to bottom,#000e 0%,transparent 28%,transparent 74%,#000d 100%)';
  const STRONG_ENDS = 'linear-gradient(to bottom,#000 0%,#000c 12%,transparent 36%,transparent 66%,#000c 86%,#000 100%)';   // 위아래를 넓게: 젤다 꿈꾸는 섬 같은 틸트시프트

  function create(worldCanvas) {
    const doc = worldCanvas && (worldCanvas.ownerDocument || global.document);
    const css = global.CSS;
    if (!doc || typeof doc.createElement !== 'function' || !worldCanvas.parentNode || !css || typeof css.supports !== 'function') return null;
    const supports = (name, value) => {
      try { return css.supports(name, value); } catch (_) { return false; }
    };
    const backdrop = supports('backdrop-filter', 'blur(1.5px)');
    const webkitBackdrop = supports('-webkit-backdrop-filter', 'blur(1.5px)');
    const standardMask = supports('mask-image', SOFT_RADIAL) && supports('mask-composite', 'intersect, add');
    const webkitMask = supports('-webkit-mask-image', SOFT_RADIAL) && supports('-webkit-mask-composite', 'source-in, source-over');
    if ((!backdrop && !webkitBackdrop) || (!standardMask && !webkitMask)) return null;

    const overlay = doc.createElement('div'), foreground = doc.createElement('canvas');
    let ctx;
    try { ctx = foreground.getContext('2d', { alpha: true }); } catch (_) {
      try { ctx = foreground.getContext('2d'); } catch (_) { return null; }
    }
    if (!ctx || (typeof ctx.getContextAttributes === 'function' && ctx.getContextAttributes()?.alpha === false)) return null;
    overlay.className = 'edge-focus-overlay';
    foreground.className = 'edge-focus-foreground';
    for (const [element, depth] of [[overlay, '1'], [foreground, '2']]) {
      element.setAttribute('aria-hidden', 'true');
      Object.assign(element.style, {
        position: 'absolute', left: '0px', top: '0px', width: '100%', height: '100%',
        margin: '0', padding: '0', border: '0', pointerEvents: 'none',
        zIndex: depth, display: 'none', background: 'transparent'
      });
    }
    // Each inverse hole intersects all lower layers. At the bottom, the radial
    // and vertical masks add their alpha, matching Canvas source-over exactly.
    // Explicit alpha mode avoids black gradients being treated as luminance.
    if (webkitMask) {
      overlay.style.setProperty('-webkit-mask-repeat', 'no-repeat');
      overlay.style.setProperty('-webkit-mask-size', '100% 100%');
    }
    if (standardMask) {
      overlay.style.setProperty('mask-mode', 'alpha');
      overlay.style.setProperty('mask-repeat', 'no-repeat');
      overlay.style.setProperty('mask-size', '100% 100%');
    }
    const parent = worldCanvas.parentNode, next = worldCanvas.nextSibling;
    parent.insertBefore(overlay, next);
    parent.insertBefore(foreground, next);

    let width = 0, height = 0, level = 'off', requested = true, shown = false;
    let sized = false, maskReady = false, dead = false, lastMask = '', lastOps = '', lastBlur = '';

    function applyVisibility() {
      const active = !dead && requested && sized && maskReady && level !== 'off';
      if (active === shown) return;
      shown = active;
      overlay.style.display = foreground.style.display = active ? 'block' : 'none';
    }
    function visible(active) {
      if (dead) return false;
      requested = !!active;
      applyVisibility();
      return shown;
    }
    function resize(nextWidth, nextHeight) {
      if (dead) return false;
      if (!Number.isFinite(nextWidth) || !Number.isFinite(nextHeight) || nextWidth < 1 || nextHeight < 1) {
        sized = false; applyVisibility(); return false;
      }
      const w = Math.round(nextWidth), h = Math.round(nextHeight);
      if (w !== width || h !== height) {
        if (w !== width) foreground.width = w;
        if (h !== height) foreground.height = h;
        width = w; height = h;
        ctx.imageSmoothingEnabled = false;
        ctx.globalCompositeOperation = 'source-over';
        for (const element of [overlay, foreground]) {
          element.style.width = width + 'px'; element.style.height = height + 'px';
        }
      }
      sized = true; applyVisibility(); return true;
    }
    function update(options = {}) {
      if (dead) return false;
      if (!resize(options.width, options.height)) return false;
      level = options.level === 'strong' ? 'strong' : options.level === 'soft' ? 'soft' : 'off';
      if (level === 'off') { applyVisibility(); return false; }
      const masks = [], operations = [], webkitOperations = [];
      const strong = level === 'strong';
      const clearRadius = strong ? .43 : .53;
      for (const hole of options.holes || []) {
        if (!hole || ![hole.x, hole.y, hole.rx, hole.ry].every(Number.isFinite) || hole.rx <= 0 || hole.ry <= 0) continue;
        const x = Math.round(hole.x), y = Math.round(hole.y), rx = Math.max(1, Math.round(hole.rx)), ry = Math.max(1, Math.round(hole.ry));
        if (x + rx <= 0 || y + ry <= 0 || x - rx >= width || y - ry >= height) continue;
        // A hole wholly inside both transparent gradient regions changes no pixels.
        const farX = (Math.abs(x - width * .5) + rx) / (width * .62);
        const farY = (Math.abs(y - height * .51) + ry) / (height * .62);
        if (y - ry >= height * (strong ? .36 : .28) && y + ry <= height * (strong ? .66 : .74)
            && farX * farX + farY * farY < clearRadius * clearRadius) continue;
        masks.push(`radial-gradient(ellipse ${rx}px ${ry}px at ${x}px ${y}px,transparent 0%,transparent 70%,#000 100%)`);
        operations.push('intersect'); webkitOperations.push('source-in');
      }
      masks.push(strong ? STRONG_RADIAL : SOFT_RADIAL, strong ? STRONG_ENDS : SOFT_ENDS);
      operations.push('add', 'add'); webkitOperations.push('source-over', 'source-over');
      const mask = masks.join(','), ops = operations.join(','), blur = strong ? 'blur(9px)' : 'blur(5px)';
      if (mask !== lastMask) {
        if (webkitMask) overlay.style.setProperty('-webkit-mask-image', mask);
        if (standardMask) overlay.style.setProperty('mask-image', mask);
        lastMask = mask;
      }
      if (ops !== lastOps) {
        // Prefer the standard operators when the properties are aliased.
        if (webkitMask) overlay.style.setProperty('-webkit-mask-composite', webkitOperations.join(','));
        if (standardMask) overlay.style.setProperty('mask-composite', ops);
        lastOps = ops;
      }
      if (blur !== lastBlur) {
        if (webkitBackdrop) overlay.style.setProperty('-webkit-backdrop-filter', blur);
        if (backdrop) overlay.style.setProperty('backdrop-filter', blur);
        lastBlur = blur;
      }
      maskReady = true; applyVisibility(); return shown;
    }
    function destroy() {
      if (dead) return;
      dead = true; applyVisibility();
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (foreground.parentNode) foreground.parentNode.removeChild(foreground);
      foreground.width = foreground.height = 1;
    }
    return { ctx, overlay, foreground, canvas: foreground, update, visible, resize, destroy, get isVisible() { return shown; } };
  }
  global.EdgeFocusCompositor = { create };
})(window);
