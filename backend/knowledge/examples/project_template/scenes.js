/* Scene animations for this video. Rules: see prompts/segment_agent.md ("The scenes.js API") and references/animation-patterns.md.
 *
 * Build objects at their FINAL resting place in build(); in update() move/fade them relative to that
 * using h.set(el, {x, y, s, r, o}). Anchor every action to a subtitle line with h.seg(lineIndex, offset, duration),
 * so the animation follows the subtitles when they are edited or sped up/slowed down.
 * Every animated element must be h.set on EVERY update() call (anything not set stays visible from the start).
 */
(function () {
  const C = GL.C, clamp = GL.clamp;

  /* ------------------------------------------------------------------ helpers */
  function tile(h, cx, cy, w, hh, lines, o = {}) {
    const g = h.group(o.parent);
    h.card(cx, cy, w, hh, { r: o.r === undefined ? 22 : o.r, fill: o.fill, stroke: o.stroke, sw: o.sw, shadow: o.shadow, parent: g });
    const arr = Array.isArray(lines) ? lines : [lines];
    const size = o.size || 30, lh = o.lh || size * 1.35;
    arr.forEach((s, i) => h.label(s, cx + (o.dx || 0), cy + (i - (arr.length - 1) / 2) * lh + (o.dy || 0),
      { size, weight: o.weight || 600, color: o.color || C.ink, parent: g }));
    return g;
  }
  function pill(h, cx, cy, w, hh, s, o = {}) {
    return tile(h, cx, cy, w, hh, s, {
      r: hh / 2, fill: o.fill || C.navy, stroke: o.fill || C.navy, color: o.color || C.white,
      size: o.size || 28, weight: 700, shadow: o.shadow, parent: o.parent, dx: o.dx
    });
  }
  function docCard(h, cx, cy, w, hh, s, o = {}) {
    const g = h.group(o.parent);
    h.card(cx, cy, w, hh, { r: 16, fill: o.fill, stroke: o.stroke, shadow: o.shadow, parent: g });
    h.el('rect', { x: cx - w / 2 + 16, y: cy - hh / 2 + 16, width: 10, height: hh - 32, rx: 5, fill: o.accent || C.blue }, g);
    h.label(s, cx + 14, cy, { size: o.size || 26, weight: 600, color: o.color || C.ink, parent: g });
    return g;
  }
  function iconDoc(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent), w = 40 * sc, hh = 52 * sc;
    h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: 7 * sc, fill: C.white, stroke: C.blue, 'stroke-width': 4 * sc }, g);
    for (let k = 0; k < 3; k++)
      h.el('rect', { x: cx - w / 2 + 9 * sc, y: cy - hh / 2 + 11 * sc + k * 11 * sc, width: (k === 2 ? 14 : 22) * sc, height: 5 * sc, rx: 2.5 * sc, fill: C.tint3 }, g);
    return g;
  }
  function iconSearch(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent);
    h.el('circle', { cx: cx - 6 * sc, cy: cy - 6 * sc, r: 18 * sc, fill: C.tint1, stroke: C.blue, 'stroke-width': 6 * sc }, g);
    h.el('line', { x1: cx + 7 * sc, y1: cy + 7 * sc, x2: cx + 24 * sc, y2: cy + 24 * sc, stroke: C.blue, 'stroke-width': 8 * sc, 'stroke-linecap': 'round' }, g);
    return g;
  }
  function iconServer(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent);
    for (let k = 0; k < 3; k++) {
      const y = cy - 27 * sc + k * 20 * sc;
      h.el('rect', { x: cx - 30 * sc, y, width: 60 * sc, height: 15 * sc, rx: 6 * sc, fill: C.blue }, g);
      h.el('circle', { cx: cx - 20 * sc, cy: y + 7.5 * sc, r: 3.5 * sc, fill: C.white }, g);
    }
    return g;
  }
  function iconCalc(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent);
    h.el('rect', { x: cx - 24 * sc, y: cy - 30 * sc, width: 48 * sc, height: 60 * sc, rx: 9 * sc, fill: C.blue }, g);
    h.el('rect', { x: cx - 17 * sc, y: cy - 23 * sc, width: 34 * sc, height: 14 * sc, rx: 4 * sc, fill: C.white }, g);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      h.el('circle', { cx: cx - 12 * sc + c * 12 * sc, cy: cy - 1 * sc + r * 11 * sc, r: 3.6 * sc, fill: C.tint3 }, g);
    return g;
  }
  function dbIcon(h, cx, cy, w, hh, parent) {
    const g = h.group(parent), ry = w * 0.17;
    h.el('ellipse', { cx, cy: cy + hh / 2 - ry, rx: w / 2, ry, fill: C.blue }, g);
    h.el('rect', { x: cx - w / 2, y: cy - hh / 2 + ry, width: w, height: hh - 2 * ry, fill: C.blue }, g);
    for (const k of [1 / 3, 2 / 3]) {
      const y = cy - hh / 2 + ry + k * (hh - 2 * ry);
      h.el('path', { d: `M${cx - w / 2},${y} A${w / 2},${ry} 0 0 0 ${cx + w / 2},${y}`, fill: 'none', stroke: C.tint3, 'stroke-width': 4 }, g);
    }
    h.el('ellipse', { cx, cy: cy - hh / 2 + ry, rx: w / 2, ry, fill: C.tint3 }, g);
    return g;
  }
  function into(parent, el) { parent.appendChild(el); return el; }
  function head(h, d, x, y, col) {          // arrow head, pointing right, tip at (x, y)
    return h.el('path', { d: `M${x},${y} L${x - 38},${y - 22} L${x - 38},${y + 22} Z`, fill: col || C.blue, stroke: col || C.blue, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  }
  /* appear: fade + scale + slide, anchored to a line. Returns progress. */
  function ap(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.88 : o.from;
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }

  /* ------------------------------------------------------------------ scene1 (example: replace) */
  SCENES.scene1 = {
    build(h) {
      const { AREA } = GL;
      const cx = AREA.x + AREA.w / 2, cy = AREA.y + AREA.h / 2;
      return {
        bot: h.bot(cx, cy, 1.6),
        lab: tile(h, cx, cy + 190, 460, 80, 'Placeholder label', { size: 32, fill: C.tint1 })
      };
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.8, { from: 0.6 });                 // line 1: the robot pops in
      ap(h, s.lab, 1, 0, 0.6, { dy: 20 });                    // line 2: the label slides in under it
    }
  };
})();
