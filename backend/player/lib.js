/* Scene helper library. Scenes in a project's scenes.js use this API (see knowledge/references/animation-patterns.md and scene-design.md).
 *
 * Contract: each scene is { build(h) { ...create elements at their FINAL resting place...; return state },
 *                           update(h, state) { ...position things for the current moment... } }
 * update() is a pure function of time: it is called with h.t (scene-local seconds) and must set every
 * animated property from scratch, so scrubbing, speed changes and MP4 export all work.
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';

  // Colours and font come from backend/brand/brand.yaml (build_preview.py puts them in window.__BRAND__).
  // The values below are only fallbacks for a page built without it.
  const BRAND = window.__BRAND__ || {};
  const C = Object.assign({
    navy: '#0E39A9', blue: '#1974D2', black: '#000000', ink: '#222222', grey: '#7A8499',
    tint1: '#EEF4FD', tint2: '#D5E4F8', tint3: '#A9C6EE', white: '#FFFFFF',
    // Semantic only: use where the colour carries meaning (stop / go / warning).
    red: '#D93025', green: '#1E9E5A', yellow: '#F5B800'
  }, BRAND.colors || {});
  const FONT = `${BRAND.font || 'Montserrat'}, Arial, sans-serif`;
  // The brand font travels inside the page (window.__FONT_CSS__): use it for the live stage too, so the preview
  // needs no internet and shows exactly the font the exported MP4 frames use.
  if (window.__FONT_CSS__) {
    const st = document.createElement('style'); st.textContent = window.__FONT_CSS__; document.head.appendChild(st);
  }
  // Fixed content area: below the title block, above the copyright line.
  const AREA = { x: 84, y: 190, w: 1752, h: 830 };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const ease = {
    lin: p => p,
    in: p => p * p * p,
    out: p => 1 - Math.pow(1 - p, 3),
    inOut: p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    back: p => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); },
    soft: p => p * p * (3 - 2 * p)
  };

  function makeHelpers(g, root) {
    const h = {
      C, FONT, AREA, clamp, lerp, ease, g, root,
      t: 0, dur: 0, cues: [], speed: 1,

      cue(i) {
        if (i < 0) return { start: 0, end: 0, speed: h.speed };
        return h.cues[Math.min(i, h.cues.length - 1)] || { start: 0.5, end: 2.5, speed: h.speed };
      },

      /* Progress 0..1 of an action anchored to subtitle line i.
       * `off` = nominal seconds after the line starts, `dur` = nominal length. Both are scaled by that
       * line's speed setting, so the user can slow down / speed up the animation for just that line.
       * Always clamped: after the action ends it holds its final value until the scene ends. */
      seg(i, off, dur, e = 'inOut') {
        const c = h.cue(i), sp = c.speed || 1;
        const p = clamp((h.t - (c.start + off / sp)) / (dur / sp));
        return (typeof e === 'function' ? e : ease[e] || ease.inOut)(p);
      },

      // Gentle looping motion for "alive" feel while a scene holds. Does not depend on speed.
      breathe(period = 3, amp = 1, phase = 0) { return Math.sin((h.t / period + phase) * Math.PI * 2) * amp; },

      // Position/scale/rotate/fade any svg or html element RELATIVE to where it was built.
      set(el, o = {}) {
        const { x = 0, y = 0, s = 1, r = 0, o: op = 1 } = o;
        el.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
        el.style.opacity = op;
        return el;
      },

      el(tag, attrs = {}, parent = g) {
        const e = document.createElementNS(NS, tag);
        for (const k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
        parent.appendChild(e);
        return e;
      },
      group(parent = g) { return h.el('g', {}, parent); },

      // Reveal a path/line progressively (p 0..1).
      draw(pathEl, p) {
        const L = pathEl.getTotalLength();
        pathEl.style.strokeDasharray = L;
        pathEl.style.strokeDashoffset = L * (1 - p);
      },
      // Point (and angle) along a path at progress p.
      along(pathEl, p) {
        const L = pathEl.getTotalLength(), pt = pathEl.getPointAtLength(L * clamp(p));
        const q = pathEl.getPointAtLength(Math.min(L, L * clamp(p) + 1));
        return { x: pt.x, y: pt.y, angle: Math.atan2(q.y - pt.y, q.x - pt.x) * 180 / Math.PI };
      },

      /* ---------- Style kit: flat, rounded, soft-shadow. Everything is centred on (cx, cy). ---------- */
      label(text, cx, cy, o = {}) {
        const t = h.el('text', {
          x: cx, y: cy, 'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'central',
          'font-family': FONT, 'font-size': o.size || 30,
          'font-weight': o.weight || 600, 'font-style': o.italic ? 'italic' : null, fill: o.color || C.ink
        }, o.parent || g);
        t.textContent = text;
        return t;
      },
      card(cx, cy, w, hh, o = {}) {
        return h.el('rect', {
          x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: o.r ?? 24,
          fill: o.fill || C.white, stroke: o.stroke || C.tint2, 'stroke-width': o.sw ?? 2,
          filter: o.shadow === false ? null : 'url(#gl-soft)'
        }, o.parent || g);
      },
      circle(cx, cy, r, o = {}) {
        return h.el('circle', { cx, cy, r, fill: o.fill || C.blue, stroke: o.stroke || 'none', 'stroke-width': o.sw || 0,
          filter: o.shadow ? 'url(#gl-soft)' : null }, o.parent || g);
      },
      dotted(d, o = {}) {
        return h.el('path', { d, fill: 'none', stroke: o.color || C.tint3, 'stroke-width': o.w || 5,
          'stroke-linecap': 'round', 'stroke-dasharray': '1 14' }, o.parent || g);
      },
      line(d, o = {}) {
        return h.el('path', { d, fill: 'none', stroke: o.color || C.blue, 'stroke-width': o.w || 8,
          'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, o.parent || g);
      },
      arrow(x1, y1, x2, y2, o = {}) {
        const gr = h.group(o.parent || g), col = o.color || C.tint3, w = o.w || 14;
        const a = Math.atan2(y2 - y1, x2 - x1), hl = w * 2.2;
        const bx = x2 - Math.cos(a) * hl, by = y2 - Math.sin(a) * hl;
        h.el('line', { x1, y1, x2: bx, y2: by, stroke: col, 'stroke-width': w, 'stroke-linecap': 'butt' }, gr);
        const nx = -Math.sin(a) * hl * .8, ny = Math.cos(a) * hl * .8;
        h.el('path', { d: `M${x2},${y2} L${bx + nx},${by + ny} L${bx - nx},${by - ny} Z`, fill: col, 'stroke-linejoin': 'round', stroke: col, 'stroke-width': 4 }, gr);
        return gr;
      },
      doc(cx, cy, w = 120, hh = 90, o = {}) {
        const gr = h.group(o.parent || g);
        h.card(cx, cy, w, hh, { r: 14, parent: gr });
        h.el('rect', { x: cx - w / 2 + 14, y: cy - hh / 2 + 14, width: w * .32, height: 9, rx: 4.5, fill: o.accent || C.blue }, gr);
        for (let k = 0; k < 3; k++)
          h.el('rect', { x: cx - w / 2 + 14, y: cy - hh / 2 + 34 + k * 17, width: w * (k === 2 ? .45 : .72), height: 8, rx: 4, fill: C.tint2 }, gr);
        return gr;
      },
      person(cx, cy, sc = 1, o = {}) {
        const gr = h.group(o.parent || g), col = o.color || C.blue;
        h.el('rect', { x: cx - 52 * sc, y: cy + 4 * sc, width: 104 * sc, height: 84 * sc, rx: 40 * sc, fill: col, filter: 'url(#gl-soft)' }, gr);
        h.el('circle', { cx, cy: cy - 34 * sc, r: 34 * sc, fill: o.skin || C.tint2, stroke: col, 'stroke-width': 6 * sc }, gr);
        return gr;
      },
      bot(cx, cy, sc = 1, o = {}) {
        const gr = h.group(o.parent || g), body = o.color || C.blue;
        h.el('rect', { x: cx - 3 * sc, y: cy - 82 * sc, width: 6 * sc, height: 26 * sc, fill: C.tint2 }, gr);
        h.el('circle', { cx, cy: cy - 86 * sc, r: 9 * sc, fill: o.accent || C.navy }, gr);
        h.el('rect', { x: cx - 58 * sc, y: cy - 56 * sc, width: 116 * sc, height: 116 * sc, rx: 28 * sc, fill: body, filter: 'url(#gl-soft)' }, gr);
        h.el('rect', { x: cx - 58 * sc, y: cy - 56 * sc, width: 116 * sc, height: 30 * sc, rx: 28 * sc, fill: C.tint3, opacity: .7 }, gr);
        h.el('rect', { x: cx - 38 * sc, y: cy - 22 * sc, width: 76 * sc, height: 50 * sc, rx: 14 * sc, fill: C.navy }, gr);
        h.el('circle', { cx, cy: cy + 3 * sc, r: 16 * sc, fill: C.white }, gr);
        h.el('circle', { cx, cy: cy + 3 * sc, r: 7 * sc, fill: body }, gr);
        for (let k = -1; k <= 1; k++) h.el('rect', { x: cx + k * 26 * sc - 9 * sc, y: cy + 42 * sc, width: 18 * sc, height: 6 * sc, rx: 3 * sc, fill: C.tint2 }, gr);
        return gr;
      },
      server(cx, cy, w = 150, o = {}) {
        const gr = h.group(o.parent || g);
        for (let k = 0; k < 3; k++) {
          const y = cy - 58 + k * 42;
          h.el('rect', { x: cx - w / 2, y, width: w, height: 34, rx: 12, fill: C.blue, filter: 'url(#gl-soft)' }, gr);
          h.el('circle', { cx: cx - w / 2 + 20, cy: y + 17, r: 6, fill: C.white }, gr);
          h.el('rect', { x: cx + w / 2 - 62, y: y + 12, width: 44, height: 10, rx: 5, fill: C.tint3 }, gr);
        }
        return gr;
      },
      // Meaningful status marker. kind: 'ok' (green) | 'stop' (red) | 'warn' (yellow)
      badge(cx, cy, kind = 'ok', r = 28) {
        const gr = h.group(), col = kind === 'ok' ? C.green : kind === 'stop' ? C.red : C.yellow;
        h.el('circle', { cx, cy, r, fill: col, filter: 'url(#gl-soft)' }, gr);
        const d = kind === 'ok' ? `M${cx - r * .4},${cy} L${cx - r * .1},${cy + r * .3} L${cx + r * .42},${cy - r * .3}`
          : kind === 'stop' ? `M${cx - r * .32},${cy - r * .32} L${cx + r * .32},${cy + r * .32} M${cx + r * .32},${cy - r * .32} L${cx - r * .32},${cy + r * .32}`
            : `M${cx},${cy - r * .42} L${cx},${cy + r * .08} M${cx},${cy + r * .36} L${cx},${cy + r * .37}`;
        h.el('path', { d, fill: 'none', stroke: kind === 'warn' ? C.ink : C.white, 'stroke-width': r * .2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gr);
        return gr;
      }
    };
    return h;
  }

  function installDefs(svg) {
    if (svg.querySelector('#gl-soft')) return;
    const defs = document.createElementNS(NS, 'defs');
    defs.innerHTML = '<filter id="gl-soft" x="-50%" y="-50%" width="200%" height="230%">' +
      '<feDropShadow dx="0" dy="7" stdDeviation="9" flood-color="' + C.navy + '" flood-opacity="0.18"/></filter>';
    svg.insertBefore(defs, svg.firstChild);
  }

  window.GL = { C, FONT, AREA, ease, clamp, lerp, makeHelpers, installDefs };
  window.SCENES = window.SCENES || {};
})();
