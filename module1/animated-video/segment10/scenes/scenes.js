/* Segment 10, Effort and Tokens: scene animations. Every action is anchored to a subtitle line with h.seg(lineIndex, offset, duration). */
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
    h.el('rect', { x: cx - w / 2 + 16, y: cy - hh / 2 + 14, width: 10, height: hh - 28, rx: 5, fill: o.accent || C.blue }, g);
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
  function iconCalc(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent);
    h.el('rect', { x: cx - 24 * sc, y: cy - 30 * sc, width: 48 * sc, height: 60 * sc, rx: 9 * sc, fill: C.blue }, g);
    h.el('rect', { x: cx - 17 * sc, y: cy - 23 * sc, width: 34 * sc, height: 14 * sc, rx: 4 * sc, fill: C.white }, g);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      h.el('circle', { cx: cx - 12 * sc + c * 12 * sc, cy: cy - 1 * sc + r * 11 * sc, r: 3.6 * sc, fill: C.tint3 }, g);
    return g;
  }
  /* appear: fade + scale + slide, anchored to a line. Returns progress. */
  function ap(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.88 : o.from;
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  /* visible from line a (offset) until line b: fades in, later fades fully out */
  function vis(h, el, a, b, o = {}) {
    const pin = h.seg(a, o.off || 0, o.d || 0.6, 'out');
    const pout = (b === undefined || b === null) ? 0 : h.seg(b, o.offOut || 0, 0.5, 'inOut');
    const f = o.from === undefined ? 0.9 : o.from;
    h.set(el, { o: pin * (1 - pout) * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * pin, x: (o.dx || 0) * (1 - pin), y: (o.dy || 0) * (1 - pin) });
    return pin * (1 - pout);
  }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }
  function glow(rect, on) { rect.setAttribute('stroke', on ? C.blue : C.tint2); rect.setAttribute('stroke-width', on ? 5 : 2); }
  function cardOf(g) { return g.firstChild; }
  function txt(h, s, x, y, size, o = {}) { return h.label(s, x, y, { size, weight: o.weight || 700, color: o.color || C.navy, anchor: o.anchor, parent: o.parent }); }
  function rect(h, x, y, w, hh, fill, o = {}) { return h.el('rect', Object.assign({ x, y, width: w, height: hh, rx: o.rx === undefined ? hh / 2 : o.rx, fill }, o.attrs || {}), o.parent); }
  function lineAt(h, i) { return h.cue(i).start; }

  /* ------------------------------------------------------------------ s01 cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.bot = h.bot(240, 470, 1.3);
      s.botLab = txt(h, 'Shipment agent', 240, 610, 30);
      s.path = h.dotted('M340,440 L490,385', { w: 7 });
      s.ans = h.group();
      s.ansCard = h.card(860, 330, 720, 150, { parent: s.ans });
      rect(h, 520, 295, 560, 18, C.tint3, { parent: s.ans });
      rect(h, 520, 340, 400, 18, C.tint3, { parent: s.ans });
      s.ansLab = txt(h, 'Visible answer', 860, 235, 32);
      s.mFrame = h.el('rect', { x: 1500, y: 280, width: 120, height: 620, rx: 30, fill: C.white, stroke: C.tint3, 'stroke-width': 4 });
      s.mFill = h.el('rect', { x: 1508, y: 892, width: 104, height: 0, rx: 22, fill: C.blue });
      s.mMark = h.el('line', { x1: 1490, x2: 1630, y1: 820, y2: 820, stroke: C.navy, 'stroke-width': 3, 'stroke-dasharray': '8 8' });
      s.mLab = txt(h, 'Token meter', 1560, 945, 28);
      s.hid = h.el('rect', { x: 500, y: 500, width: 720, height: 300, rx: 24, fill: C.tint1, stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '12 10' });
      s.q = h.label('?', 860, 650, { size: 130, weight: 700, color: C.tint3 });
      s.hidLab = txt(h, 'Hidden thinking', 860, 457, 32);
      const W = [560, 480, 600, 420, 540, 500, 580, 360];
      s.bars = W.map((w, i) => rect(h, 540, 530 + i * 32, w, 16, C.tint3));
      s.billed = pill(h, 1020, 800, 300, 54, 'Billed as output', { size: 24 });
      s.price = pill(h, 1560, 235, 330, 54, '5 times the price', { size: 24, fill: C.blue });
      s.pills = [['Invoice surprise', 330, 340], ['Slow call', 700, 260], ['Missed budget', 1060, 330]].map(a => pill(h, a[1], 930, a[2], 60, a[0], { size: 26, fill: C.blue }));
      s.ask = txt(h, 'What are we paying for?', 860, 930, 54);
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7, dy: 20 });
      ap(h, s.botLab, 0, 0.3, 0.5);
      ap(h, s.path, 1, 0, 0.6, { from: 1 });
      const pa = h.seg(2, 0, 0.6, 'out');
      h.set(s.ans, { o: pa * (1 - 0.4 * h.seg(13, 0, 0.6)), s: 0.9 + 0.1 * pa - 0.12 * h.seg(17, 0, 0.6), y: 20 * (1 - pa) });
      ap(h, s.ansLab, 2, 0.1, 0.5);
      glow(s.ansCard, h.seg(3, 0, 0.3) > 0.5 && h.seg(13, 0, 0.3) < 0.5);
      ap(h, s.mFrame, 4, 0, 0.6, { from: 1 });
      ap(h, s.mLab, 4, 0.2, 0.5);
      ap(h, s.mMark, 4, 0.5, 0.5, { from: 1 });
      const fr = 0.45 * h.seg(5, 0, 2.5, 'inOut') + 0.4 * h.seg(8, 0, 4, 'inOut') + 0.06 * h.seg(16, 0, 1.5);
      s.mFill.setAttribute('height', 600 * fr); s.mFill.setAttribute('y', 892 - 600 * fr);
      h.set(s.mFill, { o: fr > 0.004 ? 1 : 0 });
      ap(h, s.hid, 6, 0, 0.7, { from: 1 });
      const q = h.seg(6, 0.3, 0.5) * (1 - h.seg(7, 0, 0.4));
      h.set(s.q, { o: q });
      ap(h, s.hidLab, 7, 0, 0.5);
      s.bars.forEach((b, i) => {
        if (i < 4) ap(h, b, 7, 0.5 + 0.45 * i, 0.5, { dx: -30, from: 1 });
        else ap(h, b, 8, 0.2 + 0.5 * (i - 4), 0.5, { dx: -30, from: 1 });
      });
      ap(h, s.billed, 11, 0, 0.6, { dy: 16 });
      ap(h, s.price, 14, 0, 0.6, { dy: 16 });
      s.pills.forEach((p, i) => { const k = vis(h, p, 20 + i, 23, { dy: 16 }); });
      ap(h, s.ask, 24, 0.2, 0.7, { dy: 16 });
    }
  };

  /* ------------------------------------------------------------------ s02 agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const Y = [331, 500, 640, 780, 920];
      const T = ['Define effort level, thinking tokens, token surface', 'See what effort changes and what thinking costs', 'Why a long thread costs more', 'When to raise or lower effort', 'Does more thinking help?'];
      s.dot = h.dotted('M190,340 L190,920', { w: 6 });
      s.circ = Y.map((y, i) => { const g = h.group(); s['c' + i] = h.circle(190, i === 0 ? 300 : y, 38, { fill: C.tint3, parent: g }); h.label(String(i + 1), 190, i === 0 ? 300 : y, { size: 36, weight: 700, color: C.white, parent: g }); return g; });
      s.tiles = Y.map((y, i) => {
        const g = h.group(); const hh = i === 0 ? 158 : 96;
        s['r' + i] = h.card(990, y, 1460, hh, { fill: C.tint1, parent: g });
        h.label(T[i], 290, i === 0 ? 300 : y, { size: 34, weight: 700, color: C.navy, anchor: 'start', parent: g });
        return g;
      });
      s.pills = [['Effort level', 420, 250], ['Thinking tokens', 720, 300], ['Token surface', 1035, 290]].map(a => pill(h, a[1], 372, a[2], 52, a[0], { size: 26, fill: C.blue }));
      s.Y = Y;
      return s;
    },
    update(h, s) {
      s.circ.forEach((c, i) => ap(h, c, 0, 0.4 * i, 0.5, { from: 0.8 }));
      ap(h, s.dot, 1, 0, 0.8, { from: 1 });
      const first = [2, 5, 6, 8, 10], lit = [4, 5, 7, 9, 11];
      s.tiles.forEach((t, i) => {
        ap(h, t, first[i], 0, 0.6, { dx: -30, from: 0.96 });
        const on = h.seg(lit[i], 0, 0.3) > 0.5;
        glow(s['r' + i], on);
        s['c' + i].setAttribute('fill', on ? C.navy : C.tint3);
      });
      s.pills.forEach((p, i) => ap(h, p, 3, 0.1 + 0.9 * i, 0.5, { dy: 12 }));
    }
  };

  /* ------------------------------------------------------------------ s03 definition */
  SCENES.s03 = {
    build(h) {
      const s = {};
      const X = [340, 960, 1560];
      s.bot = h.bot(780, 290, 0.6);
      s.doc = docCard(h, 1130, 290, 360, 70, 'Daily summary', { size: 26 });
      s.cards = X.map(x => { const g = h.group(); s['k' + x] = h.card(x, 670, 500, 560, { parent: g }); return g; });
      s.rects = X.map(x => s['k' + x]);
      // col 1: dial
      s.dial = h.group();
      h.el('path', { d: 'M230,700 A100,100 0 0 1 430,700', fill: 'none', stroke: C.tint3, 'stroke-width': 16, 'stroke-linecap': 'round' }, s.dial);
      s.ticks = [0, 1, 2, 3, 4].map(k => { const a = (180 - 45 * k) * Math.PI / 180; return h.el('circle', { cx: 330 + 100 * Math.cos(a), cy: 700 - 100 * Math.sin(a), r: 11, fill: C.tint3 }, s.dial); });
      s.needle = h.el('line', { x1: 330, y1: 700, x2: 230, y2: 700, stroke: C.navy, 'stroke-width': 8, 'stroke-linecap': 'round' }, s.dial);
      h.circle(330, 700, 15, { fill: C.navy, parent: s.dial });
      s.dialLab = txt(h, 'Low to max', 330, 790, 30);
      s.v1 = pill(h, 250, 880, 170, 48, 'OpenAI', { size: 24, fill: C.blue });
      s.v2 = pill(h, 420, 880, 170, 48, 'Google', { size: 24, fill: C.blue });
      s.t1 = pill(h, 330, 430, 330, 58, 'Effort level', { size: 28 });
      s.d1 = txt(h, 'How hard to work', 330, 500, 28, { color: C.ink, weight: 600 });
      // col 2: hidden block
      s.blk = h.group();
      h.el('rect', { x: 760, y: 540, width: 400, height: 240, rx: 22, fill: C.tint1, stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '12 10' }, s.blk);
      [330, 270, 350, 240, 310, 200].forEach((w, i) => rect(h, 790, 570 + i * 32, w, 14, C.tint3, { parent: s.blk }));
      s.ans = docCard(h, 960, 890, 300, 60, 'Answer', { size: 24 });
      s.bill = pill(h, 960, 810, 300, 50, 'Billed as output', { size: 24 });
      s.t2 = pill(h, 960, 430, 360, 58, 'Thinking tokens', { size: 28 });
      // col 3: call
      s.call = h.group();
      s.callBox = h.el('rect', { x: 1318, y: 500, width: 484, height: 330, rx: 26, fill: 'none', stroke: C.navy, 'stroke-width': 4, 'stroke-dasharray': '12 10' });
      h.bot(1560, 670, 0.8, { parent: s.call });
      s.links = [[560, 'M1480,560 L1512,650'], [640, 'M1480,640 L1512,665'], [720, 'M1480,720 L1512,685'], [600, 'M1608,650 L1650,610'], [690, 'M1608,685 L1650,700']].map(a => h.dotted(a[1], { w: 6 }));
      s.inC = ['Instructions', 'Files', 'Tool results'].map((t, i) => tile(h, 1405, 560 + 80 * i, 150, 54, t, { size: 22, r: 14, fill: C.tint1 }));
      s.outC = ['Thinking', 'Answer'].map((t, i) => tile(h, 1722, 610 + 90 * i, 150, 54, t, { size: 22, r: 14, fill: C.tint1 }));
      s.t3 = pill(h, 1560, 430, 330, 58, 'Token surface', { size: 28 });
      return s;
    },
    update(h, s) {
      const bo = vis(h, s.bot, 0, 3, { from: 0.7, dy: 14 });
      vis(h, s.doc, 1, 3, { dy: 10 });
      s.cards.forEach((c, i) => ap(h, c, 2, 0.3 + 0.3 * i, 0.6, { dy: 20, from: 0.95 }));
      ap(h, s.dial, 3, 0, 0.7, { from: 0.8 });
      ap(h, s.dialLab, 3, 0.4, 0.5);
      const p = h.seg(4, 0.3, 3.5, 'inOut');
      const th = (180 - 180 * p) * Math.PI / 180;
      s.needle.setAttribute('x2', 330 + 100 * Math.cos(th)); s.needle.setAttribute('y2', 700 - 100 * Math.sin(th));
      s.ticks.forEach((t, k) => { const on = p >= k / 4 - 0.001 && p > 0.01; t.setAttribute('fill', on ? C.navy : C.tint3); t.setAttribute('r', 11 + 4 * Math.max(0, Math.sin(h.seg(5, 0.2 * k, 0.8, 'inOut') * Math.PI))); });
      ap(h, s.v1, 6, 0, 0.5); ap(h, s.v2, 6, 0.5, 0.5);
      ap(h, s.t1, 8, 0, 0.6, { dy: 14 });
      ap(h, s.d1, 9, 0, 0.6);
      ap(h, s.blk, 10, 0, 0.7, { from: 0.9 });
      ap(h, s.t2, 12, 0, 0.6, { dy: 14 });
      const a2 = h.seg(13, 0, 0.6, 'out');
      h.set(s.ans, { o: a2 * (1 - 0.5 * h.seg(15, 0, 0.6)), y: 14 * (1 - a2) });
      ap(h, s.bill, 14, 0, 0.6, { dy: 14 });
      ap(h, s.call, 16, 0, 0.7, { from: 0.8 });
      s.links.forEach((l, i) => ap(h, l, 17, 0.2 * i, 0.5, { from: 1 }));
      s.inC.forEach((c, i) => ap(h, c, 18, 0.4 * i, 0.5, { dx: -40, from: 0.95 }));
      s.outC.forEach((c, i) => ap(h, c, 19, 0.3 * i, 0.5, { dx: 40, from: 0.95 }));
      ap(h, s.callBox, 20, 0, 0.7, { from: 1 });
      ap(h, s.t3, 21, 0, 0.6, { dy: 14 });
      const all = h.seg(23, 0, 0.3) > 0.5;
      glow(s.rects[0], h.seg(8, 0, 0.3) > 0.5); glow(s.rects[1], h.seg(12, 0, 0.3) > 0.5); glow(s.rects[2], h.seg(21, 0, 0.3) > 0.5);
      if (all) s.rects.forEach(r => glow(r, true));
    }
  };

  /* ------------------------------------------------------------------ s04 comparison: what effort changes */
  SCENES.s04 = {
    build(h) {
      const s = {};
      const RY = [440, 530, 620];
      s.cl = h.group(); s.cr = h.group();
      s.rl = h.card(520, 520, 760, 440, { parent: s.cl });
      s.rr = h.card(1400, 520, 760, 440, { parent: s.cr });
      s.hl = pill(h, 520, 345, 320, 56, 'Low effort', { size: 28 });
      s.hr = pill(h, 1400, 345, 320, 56, 'High effort', { size: 28 });
      s.under = [0, 1, 2].map(i => ({
        l: rect(h, 160, RY[i] - 36, 720, 72, C.tint1, { rx: 16 }),
        r: rect(h, 1040, RY[i] - 36, 720, 72, C.tint1, { rx: 16 })
      }));
      ['Files read', 'Tools called', 'Checks'].forEach((t, i) => {
        s['ll' + i] = txt(h, t, 190, RY[i], 28, { anchor: 'start', color: C.ink, weight: 600 });
        s['lr' + i] = txt(h, t, 1070, RY[i], 28, { anchor: 'start', color: C.ink, weight: 600 });
      });
      s.lIcons = [iconDoc(h, 600, RY[0], 0.8), iconCalc(h, 600, RY[1], 0.75), h.badge(600, RY[2], 'ok', 22)];
      s.rFiles = [0, 1, 2, 3, 4, 5].map(i => iconDoc(h, 1360 + i * 62, RY[0], 0.8));
      s.rTools = [0, 1, 2, 3].map(i => iconCalc(h, 1360 + i * 62, RY[1], 0.75));
      s.rChecks = [0, 1, 2].map(i => h.badge(1360 + i * 62, RY[2], 'ok', 22));
      s.join = h.dotted('M905,520 L1015,520', { w: 7 });
      s.bl = rect(h, 140, 822, 100, 36, C.tint3, { rx: 10 });
      s.bll = txt(h, 'Low effort tokens', 270, 895, 26, { anchor: 'middle' });
      s.br = rect(h, 1020, 822, 700, 36, C.blue, { rx: 10 });
      s.brl = txt(h, 'Seven times the tokens', 1370, 895, 30);
      s.pA = pill(h, 520, 770, 330, 48, 'Behavioral signal', { size: 24, fill: C.blue });
      s.pB = pill(h, 900, 770, 330, 48, 'No strict budget', { size: 24, fill: C.blue });
      s.pV = pill(h, 1370, 770, 290, 48, 'Vendor example', { size: 24, fill: C.blue });
      s.pD = pill(h, 700, 770, 200, 48, 'Default', { size: 24 });
      s.mon = h.label('Note: effort names, defaults and the seven-times figure are vendor examples and change by model.', 960, 1000, { size: 22, weight: 500, color: C.blue, italic: true });
      return s;
    },
    update(h, s) {
      ap(h, s.cl, 0, 0, 0.7, { dx: -30, from: 0.96 }); ap(h, s.cr, 0, 0.4, 0.7, { dx: 30, from: 0.96 });
      ap(h, s.hl, 1, 0, 0.6, { dy: 12 }); ap(h, s.hr, 1, 0.6, 0.6, { dy: 12 });
      [0, 1, 2].forEach(i => { ap(h, s['ll' + i], 2 + i, 0, 0.5); ap(h, s['lr' + i], i === 0 ? 7 : 8, i === 2 ? 1.4 : 0, 0.5); });
      s.lIcons.forEach((e, i) => ap(h, e, 2 + i, 0.2, 0.5));
      s.rFiles.forEach((e, i) => ap(h, e, 7, 0.4 + 0.3 * i, 0.4));
      s.rTools.forEach((e, i) => ap(h, e, 8, 0.1 + 0.25 * i, 0.4));
      s.rChecks.forEach((e, i) => ap(h, e, 8, 1.5 + 0.3 * i, 0.4));
      ap(h, s.join, 9, 0, 0.6, { from: 1 });
      [10, 11, 12].forEach((ln, i) => {
        const o = h.seg(ln, 0, 0.4) * (1 - h.seg(ln + 1, 0, 0.4));
        h.set(s.under[i].l, { o: i === 2 ? h.seg(ln, 0, 0.4) * (1 - h.seg(13, 0, 0.4)) : o });
        h.set(s.under[i].r, { o: i === 2 ? h.seg(ln, 0, 0.4) * (1 - h.seg(13, 0, 0.4)) : o });
      });
      ap(h, s.bl, 5, 0, 0.6, { from: 1 }); ap(h, s.bll, 5, 0.3, 0.5);
      glow(s.rl, h.seg(6, 0, 0.3) > 0.5 && h.seg(9, 0, 0.3) < 0.5 || h.seg(9, 0, 0.3) > 0.5);
      glow(s.rr, h.seg(9, 0, 0.3) > 0.5);
      vis(h, s.pA, 13, 15, { dy: 10 }); vis(h, s.pB, 14, 15, { dy: 10 });
      const w = 700 * h.seg(16, 0, 2.2, 'inOut');
      s.br.setAttribute('width', Math.max(0.001, w)); h.set(s.br, { o: w > 1 ? 1 : 0 });
      ap(h, s.brl, 17, 0, 0.6);
      ap(h, s.pV, 18, 0, 0.6, { dy: 10 });
      ap(h, s.pD, 20, 0, 0.6, { dy: 10 });
      s.pD.firstChild.setAttribute('fill', h.seg(21, 0, 0.3) > 0.5 ? C.blue : C.navy);
      h.set(s.mon, { o: 1 });
    }
  };

  /* ------------------------------------------------------------------ s05 comparison: what thinking costs */
  SCENES.s05 = {
    build(h) {
      const s = {};
      s.reqDoc = docCard(h, 330, 330, 340, 70, 'One drawing request', { size: 24 });
      s.person = h.person(700, 340, 0.9);
      s.pName = txt(h, 'Simon Willison', 700, 430, 26);
      s.bot = h.bot(1150, 335, 0.9);
      s.bName = txt(h, 'Local model', 1150, 430, 26);
      s.arr = h.arrow(790, 335, 1040, 335, { w: 10 });
      s.tagHigh = pill(h, 1480, 335, 260, 54, 'High effort', { size: 24 });
      s.q = h.label('?', 960, 330, { size: 120, weight: 700, color: C.tint3 });
      s.eHead = txt(h, 'Epoch AI', 520, 262, 30);
      s.eT1 = h.card(520, 340, 560, 90);
      s.eX1 = txt(h, '8 times more tokens', 520, 340, 34);
      s.oHead = txt(h, 'OpenAI, medium to high', 1300, 262, 30);
      s.eT2 = h.card(1300, 340, 600, 90);
      s.eX2 = txt(h, '1.6 times the output', 1300, 340, 34);
      s.l1 = txt(h, 'Visible output', 400, 580, 28, { anchor: 'end' });
      s.l2 = txt(h, 'Hidden reasoning', 400, 720, 28, { anchor: 'end' });
      s.b1 = rect(h, 420, 545, 188, 70, C.blue, { rx: 14 });
      s.b2 = rect(h, 420, 685, 1300, 70, C.navy, { rx: 14 });
      s.n1 = txt(h, '3,223 tokens', 628, 580, 30, { anchor: 'start' });
      s.n2 = txt(h, '22,276 tokens', 1700, 720, 30, { anchor: 'end', color: C.white });
      s.ratio = pill(h, 1000, 650, 270, 46, 'About 7 times', { size: 24, fill: C.blue });
      s.billed = pill(h, 1420, 810, 300, 54, 'Billed as output', { size: 24 });
      return s;
    },
    update(h, s) {
      ap(h, s.reqDoc, 1, 0, 0.6, { dy: 14 }); const o = (e, a) => vis(h, e, a, 10, { dy: 14 });
      o(s.reqDoc, 1); o(s.person, 2); o(s.pName, 2); o(s.bot, 3); o(s.bName, 3); o(s.arr, 3); o(s.tagHigh, 4);
      vis(h, s.q, 10, 11);
      ap(h, s.eHead, 11, 0, 0.6); ap(h, s.eT1, 11, 0.2, 0.6, { dy: 14 });
      ap(h, s.oHead, 15, 0, 0.6); ap(h, s.eT2, 12, 0, 0.6, { dy: 14 });
      ap(h, s.eX1, 13, 0.3, 0.6); ap(h, s.eX2, 16, 0, 0.6);
      ap(h, s.l1, 5, 0, 0.5); ap(h, s.l2, 7, 0, 0.5);
      const p1 = h.seg(5, 0.3, 2.8, 'inOut'), p2 = h.seg(7, 0.2, 3.4, 'inOut');
      s.b1.setAttribute('width', Math.max(0.001, 188 * p1)); h.set(s.b1, { o: p1 > 0.01 ? 1 : 0 });
      s.b2.setAttribute('width', Math.max(0.001, 1300 * p2)); h.set(s.b2, { o: p2 > 0.01 ? 1 : 0 });
      ap(h, s.n1, 6, 0, 0.5); ap(h, s.n2, 8, 0.5, 0.5);
      ap(h, s.ratio, 9, 0.3, 0.6, { dy: 10 });
      const l1 = h.seg(17, 0, 0.3) > 0.5 && h.seg(18, 0, 0.3) < 0.5, l2 = h.seg(18, 0, 0.3) > 0.5;
      s.b1.setAttribute('stroke', l1 ? C.navy : 'none'); s.b1.setAttribute('stroke-width', 6);
      s.b2.setAttribute('stroke', l2 ? C.blue : 'none'); s.b2.setAttribute('stroke-width', 6);
      ap(h, s.billed, 19, 0, 0.6, { dy: 10 });
    }
  };

  /* ------------------------------------------------------------------ s06 process: the thread is resent */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.A = h.group();
      s.bot = h.bot(1560, 560, 1.4, { parent: s.A });
      s.botLab = txt(h, 'Shipment agent', 1560, 735, 30, { parent: s.A });
      s.slabs = []; for (let i = 0; i < 14; i++) {
        const g = h.group(s.A); const r = h.card(560, 900 - 46 * i, 460, 38, { r: 10, fill: C.tint1, stroke: C.tint3, shadow: false, parent: g });
        s.slabs.push({ g, r });
      }
      s.t1 = txt(h, 'Turn 1', 560, 900, 24, { parent: s.A, color: C.navy });
      s.cnt = txt(h, 'Turn 1', 560, 240, 38, { parent: s.A });
      s.arrow = h.arrow(830, 600, 1430, 600, { w: 14, color: C.blue, parent: s.A });
      s.aLab = txt(h, 'Resent every turn', 1130, 545, 30, { parent: s.A });
      s.docs = [0, 1, 2].map(i => h.doc(850, 650, 90, 64, { parent: s.A }));
      s.brk = h.el('path', { d: 'M310,330 L280,330 L280,900 L310,900', fill: 'none', stroke: C.navy, 'stroke-width': 6, 'stroke-linecap': 'round' }, s.A);
      // phase B
      s.B = h.group();
      s.thread = [...Array(10).keys()].map(i => h.card(600, 790 - 36 * i, 300, 30, { r: 8, fill: C.tint1, stroke: C.tint3, shadow: false, parent: s.B }));
      s.tLab = txt(h, 'One thread', 600, 840, 28, { parent: s.B });
      s.chats = [...Array(10).keys()].map(i => tile(h, 1090 + (i % 5) * 130, 520 + Math.floor(i / 5) * 90, 110, 60, '', { r: 14, fill: C.tint1, shadow: false, parent: s.B }));
      s.cLab = txt(h, 'Ten chats', 1350, 710, 28, { parent: s.B });
      s.barL = rect(h, 240, 880, 715, 40, C.blue, { rx: 10, parent: s.B });
      s.barS = rect(h, 1100, 880, 130, 40, C.tint3, { rx: 10, parent: s.B });
      s.cost = txt(h, '5.5 times the cost', 600, 950, 32, { parent: s.B });
      s.cache = pill(h, 1100, 330, 220, 52, 'Cache', { size: 26, fill: C.blue });
      s.bOk = h.badge(1270, 330, 'ok', 24); s.bWarn = h.badge(1270, 330, 'warn', 24); s.bStop = h.badge(1270, 330, 'stop', 24);
      // phase C
      s.C = h.group();
      s.fresh = [0, 1, 2].map(i => tile(h, 330 + 310 * i, 420, 280, 80, 'New conversation', { size: 24, fill: C.tint1, parent: s.C }));
      s.msg = tile(h, 330, 700, 280, 80, 'New message', { size: 26, fill: C.tint1 });
      s.old = tile(h, 1000, 700, 280, 80, 'Old thread', { size: 26, fill: C.tint1 });
      s.link = h.dotted('M470,700 L860,700', { w: 7 });
      s.keep = pill(h, 1500, 640, 330, 64, 'Keep the thread', { size: 28 });
      s.fr = pill(h, 1500, 770, 330, 64, 'Start fresh', { size: 28 });
      return s;
    },
    update(h, s) {
      vis(h, s.A, 0, 9, { from: 1 });
      // phase A inner
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 });
      const n = 1 + 11 * h.seg(2, 0, 3.5, 'inOut') + 28 * h.seg(7, 0, 4, 'inOut');
      const vc = Math.min(14, Math.max(1, Math.ceil(n / 40 * 14)));
      s.slabs.forEach((sl, i) => { h.set(sl.g, { o: (h.seg(1, 0, 0.5) > 0 && i < vc) ? 1 : 0 }); sl.r.setAttribute('fill', i === vc - 1 ? C.tint3 : C.tint1); });
      h.set(s.t1, { o: h.seg(1, 0.3, 0.5) });
      s.cnt.textContent = 'Turn ' + Math.round(n); h.set(s.cnt, { o: h.seg(2, 0, 0.5) });
      ap(h, s.arrow, 5, 0, 0.8, { from: 1 });
      s.docs.forEach((d, i) => { const p = clamp(h.seg(6, 0, 3.2, 'inOut') * 1.4 - i * 0.2); h.set(d, { x: 530 * p, o: p > 0.01 ? (1 - h.seg(6, 3.0, 0.4)) : 0 }); });
      ap(h, s.brk, 8, 0, 0.7, { from: 1 }); ap(h, s.aLab, 8, 0.2, 0.6);
      // phase B
      vis(h, s.B, 9, 15, { from: 1 });
      s.thread.forEach((c, i) => ap(h, c, 9, 0.15 * i, 0.4, { from: 0.95 }));
      s.chats.forEach((c, i) => ap(h, c, 9, 0.2 * i, 0.4, { from: 0.9 }));
      ap(h, s.tLab, 9, 0.3, 0.5); ap(h, s.cLab, 9, 0.8, 0.5);
      const bl = h.seg(10, 0, 3, 'inOut'); s.barL.setAttribute('width', Math.max(0.001, 715 * bl));
      const bs = h.seg(11, 0, 1.2, 'inOut'); s.barS.setAttribute('width', Math.max(0.001, 130 * bs));
      ap(h, s.cost, 11, 1.5, 0.6);
      vis(h, s.cache, 12, 15, { dy: 10 });
      vis(h, s.bOk, 12, 13); vis(h, s.bWarn, 13, 14); vis(h, s.bStop, 14, 15);
      // phase C
      s.fresh.forEach((f, i) => vis(h, f, i === 0 ? 16 : 17, null, { off: i === 0 ? 0 : 0.8 * (i - 1), dy: 14 }));
      glow(cardOf(s.fresh[0]), h.seg(18, 0, 0.3) > 0.5); glow(cardOf(s.fresh[1]), h.seg(18, 0, 0.3) > 0.5); glow(cardOf(s.fresh[2]), h.seg(18, 0, 0.3) > 0.5);
      ap(h, s.msg, 19, 0, 0.6, { dx: -20 }); ap(h, s.old, 19, 0.5, 0.6, { dx: 20 });
      const lk = h.seg(20, 0, 0.7) * (1 - h.seg(22, 0.2, 0.5));
      h.set(s.link, { o: lk });
      ap(h, s.keep, 21, 0, 0.6, { dy: 12 }); ap(h, s.fr, 22, 0, 0.6, { dy: 12 });
      glow(cardOf(s.msg), h.seg(21, 0, 0.3) > 0.5);
    }
  };

  /* ------------------------------------------------------------------ s07 comparison: raise or lower */
  SCENES.s07 = {
    build(h) {
      const s = {};
      const RY = [470, 540, 610, 680, 750];
      s.bot = h.bot(700, 268, 0.5);
      s.def = pill(h, 1220, 265, 240, 50, 'Default', { size: 24, fill: C.blue });
      s.cl = h.group(); s.cr = h.group();
      s.rl = h.card(520, 610, 760, 560, { parent: s.cl });
      s.rr = h.card(1400, 610, 760, 560, { parent: s.cr });
      s.hl = pill(h, 520, 390, 320, 56, 'Raise effort', { size: 28 });
      s.hr = pill(h, 1400, 390, 320, 56, 'Lower effort', { size: 28, fill: C.blue });
      s.left = ['Planning', 'Multistep problems', 'Document analysis', 'Hard debugging', 'Dense contracts'].map((t, i) => tile(h, 520, RY[i], 640, 56, t, { size: 28, r: 14, fill: C.tint1, shadow: false }));
      s.right = ['Extraction', 'Formatting', 'Classification', 'Short rewrites'].map((t, i) => tile(h, 1400, RY[i], 640, 56, t, { size: 28, r: 14, fill: C.tint1, shadow: false }));
      s.sub = pill(h, 1650, 330, 210, 46, 'Subagents', { size: 22, fill: C.navy });
      s.hard = pill(h, 520, 950, 360, 50, 'Hard prompts gain', { size: 24, fill: C.blue });
      s.easy = pill(h, 1400, 950, 440, 50, 'Easy prompts gain little', { size: 24, fill: C.blue });
      s.chA = docCard(h, 1400, 950, 380, 56, 'Tracking number', { size: 24 });
      s.chB = docCard(h, 1400, 950, 380, 56, 'Support ticket', { size: 24 });
      s.chC = docCard(h, 520, 950, 380, 56, 'Delayed pallets', { size: 24 });
      s.match = pill(h, 960, 950, 340, 56, 'Match dial to job', { size: 26 });
      return s;
    },
    update(h, s) {
      ap(h, s.cl, 0, 0, 0.7, { dx: -30, from: 0.96 }); ap(h, s.cr, 0, 0.4, 0.7, { dx: 30, from: 0.96 });
      ap(h, s.bot, 1, 0, 0.6, { from: 0.7 });
      ap(h, s.hl, 2, 0, 0.6, { dy: 12 }); ap(h, s.hr, 2, 0.6, 0.6, { dy: 12 });
      const L = [[4, 0], [4, 1.2], [5, 0], [5, 1.2], [7, 0]];
      s.left.forEach((t, i) => ap(h, t, L[i][0], L[i][1], 0.5, { dy: 12, from: 0.95 }));
      const R = [[11, 0], [11, 1.1], [12, 0], [12, 0.9]];
      s.right.forEach((t, i) => ap(h, t, R[i][0], R[i][1], 0.5, { dy: 12, from: 0.95 }));
      glow(s.rl.parentNode ? s.rl : s.rl, h.seg(3, 0, 0.3) > 0.5);
      glow(s.rr, h.seg(11, 0, 0.3) > 0.5);
      const gl = h.seg(6, 0, 0.3) > 0.5, gr = h.seg(13, 0, 0.3) > 0.5;
      s.left.forEach(t => glow(cardOf(t), gl)); s.right.forEach(t => glow(cardOf(t), gr));
      vis(h, s.hard, 9, 15, { dy: 10 }); vis(h, s.easy, 10, 15, { dy: 10 });
      ap(h, s.sub, 14, 0, 0.6, { dy: 10 });
      vis(h, s.chA, 16, 17, { dy: 10 }); ap(h, s.chB, 17, 0.6, 0.6, { dy: 10 });
      glow(cardOf(s.right[0]), h.seg(16, 0, 0.3) > 0.5 && h.seg(17, 0, 0.3) < 0.5 || gr && false);
      glow(cardOf(s.right[2]), h.seg(17, 0, 0.3) > 0.5);
      ap(h, s.chC, 19, 0, 0.6, { dy: 10 });
      glow(cardOf(s.left[0]), h.seg(19, 0, 0.3) > 0.5);
      ap(h, s.match, 20, 0, 0.6, { dy: 10 });
      ap(h, s.def, 21, 0, 0.6, { dy: 10 });
    }
  };

  /* ------------------------------------------------------------------ s08 process: run cheap first */
  SCENES.s08 = {
    build(h) {
      const s = {};
      const FAIL = [1, 4];
      s.A = h.group();
      s.docs = [0, 1, 2, 3, 4, 5].map(i => h.doc(560 + i * 160, 320, 110, 80, { parent: s.A }));
      s.clones = FAIL.map(i => h.doc(560 + i * 160, 320, 110, 80, { parent: s.A, accent: C.red }));
      s.n1 = h.group(s.A); h.bot(330, 650, 1.0, { parent: s.n1 }); s.n1l = txt(h, 'Run all low', 330, 750, 32, { parent: s.A });
      s.n2 = h.group(s.A); h.card(960, 650, 300, 180, { parent: s.n2 });
      [0, 1, 2].forEach(k => { rect(h, 850, 600 + k * 40, 26, 26, C.tint3, { rx: 6, parent: s.n2 }); rect(h, 895, 607 + k * 40, 160, 12, C.tint2, { parent: s.n2 }); });
      s.n2l = txt(h, 'Check criteria', 960, 765, 32, { parent: s.A });
      s.n3 = h.group(s.A); h.bot(1590, 650, 1.0, { parent: s.n3, color: C.navy }); s.n3l = txt(h, 'Rerun failures high', 1590, 750, 32, { parent: s.A });
      s.link0 = h.dotted('M560,375 C420,430 330,500 330,565', { w: 6, parent: s.A });
      s.p1 = h.dotted('M425,650 L805,650', { w: 7, parent: s.A });
      s.p2 = h.dotted('M1115,650 L1480,650', { w: 7, parent: s.A });
      s.oks = [0, 2, 3, 5].map(i => h.badge(560 + i * 160 + 52, 285, 'ok', 20));
      s.bads = FAIL.map(i => h.badge(560 + i * 160 + 52, 285, 'stop', 20));
      s.machine = pill(h, 960, 825, 220, 44, 'By machine', { size: 22, fill: C.blue });
      s.warn = h.badge(1090, 570, 'warn', 30);
      s.half = tile(h, 960, 935, 420, 90, 'Half the cost', { size: 40, color: C.navy, fill: C.tint1 });
      s.halfOk = h.badge(1210, 935, 'ok', 26);
      // phase 2
      s.step1 = tile(h, 600, 380, 420, 100, 'Effort first', { size: 38, fill: C.tint1, color: C.navy });
      s.step2 = tile(h, 1320, 380, 420, 100, 'Model tier', { size: 38, fill: C.tint1, color: C.navy });
      s.stepArr = h.arrow(830, 380, 1090, 380, { w: 10 });
      s.take = tile(h, 960, 620, 1400, 110, 'Anthropic advises tuning effort before switching models.', { size: 36, fill: C.white, color: C.navy });
      s.pA = pill(h, 640, 860, 480, 56, 'Frontier, medium effort', { size: 26, fill: C.blue });
      s.pAok = h.badge(930, 860, 'ok', 26);
      s.pB = pill(h, 1280, 860, 420, 56, 'Older, high effort', { size: 26, fill: C.tint3 });
      return s;
    },
    update(h, s) {
      vis(h, s.A, 0, 15, { from: 1 });
      s.docs.forEach((d, i) => ap(h, d, 0, 0.2 * i, 0.5, { dy: 14 }));
      ap(h, s.link0, 1, 0, 0.7, { from: 1 });
      ap(h, s.n1, 2, 0, 0.6, { from: 0.7 }); ap(h, s.n1l, 2, 0.3, 0.5);
      ap(h, s.p1, 3, 0, 0.6, { from: 1 }); ap(h, s.n2, 3, 0.3, 0.6, { from: 0.8 }); ap(h, s.n2l, 3, 0.5, 0.5);
      const dimBadges = 1 - 0.7 * h.seg(14, 0, 0.6);
      s.oks.forEach((b, i) => { const p = h.seg(4, 0.2 * i, 0.4, 'out'); h.set(b, { o: p * dimBadges, s: 0.5 + 0.5 * p }); });
      s.bads.forEach((b, i) => { const p = h.seg(4, 0.9 + 0.2 * i, 0.4, 'out'); h.set(b, { o: p, s: 0.5 + 0.5 * p }); });
      s.clones.forEach((c, i) => {
        const p = h.seg(5, 0.2 * i, 1.8, 'inOut'); const x0 = 560 + [1, 4][i] * 160;
        h.set(c, { x: (1590 - x0) * p, y: 250 * p, o: p > 0.01 ? (1 - h.seg(5, 1.7 + 0.2 * i, 0.4)) : 0 });
      });
      ap(h, s.p2, 5, 0.3, 0.6, { from: 1 });
      ap(h, s.n3, 6, 0, 0.6, { from: 0.7 }); ap(h, s.n3l, 6, 0.3, 0.5);
      glow(cardOf(s.n2), h.seg(8, 0, 0.3) > 0.5);
      vis(h, s.half, 9, 15, { dy: 16, d: 0.7 }); vis(h, s.halfOk, 9, 15, { off: 0.5, from: 0.5 });
      vis(h, s.machine, 12, 15, { dy: 10 });
      vis(h, s.warn, 13, 15, { off: 0.4, from: 0.5 });
      // phase 2
      ap(h, s.step1, 15, 0.5, 0.7, { dy: 16 }); ap(h, s.step2, 15, 1.5, 0.7, { dy: 16 }); ap(h, s.stepArr, 15, 1.0, 0.6, { from: 1 });
      glow(cardOf(s.step1), h.seg(16, 0, 0.3) > 0.5); glow(cardOf(s.step2), h.seg(21, 0, 0.3) > 0.5);
      ap(h, s.take, 17, 0, 0.8, { dy: 16 });
      ap(h, s.pA, 19, 0, 0.6, { dy: 12 }); ap(h, s.pAok, 19, 0.5, 0.5, { from: 0.5 });
      ap(h, s.pB, 20, 0, 0.6, { dy: 12 });
    }
  };

  /* ------------------------------------------------------------------ s09 comparison: length is the cheap lever */
  SCENES.s09 = {
    build(h) {
      const s = {};
      s.P1 = h.group();
      s.cl = h.card(520, 560, 760, 520, { parent: s.P1 }); s.cr = h.card(1400, 560, 760, 520, { parent: s.P1 });
      s.hl = pill(h, 520, 360, 340, 56, 'Halve the output', { size: 28, parent: s.P1 });
      s.hr = pill(h, 1400, 360, 340, 56, 'Halve the prompt', { size: 28, fill: C.blue, parent: s.P1 });
      s.p5 = pill(h, 620, 250, 330, 50, '5 times the price', { size: 24, fill: C.blue });
      s.pT = pill(h, 1300, 250, 360, 50, 'Thinking is output', { size: 24, fill: C.blue });
      s.tl = txt(h, 'Response time', 520, 470, 26, { color: C.ink, weight: 600, parent: s.P1 });
      s.tr = txt(h, 'Response time', 1400, 470, 26, { color: C.ink, weight: 600, parent: s.P1 });
      s.ghl = h.el('rect', { x: 210, y: 520, width: 620, height: 70, rx: 14, fill: 'none', stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '10 8' }, s.P1);
      s.ghr = h.el('rect', { x: 1090, y: 520, width: 620, height: 70, rx: 14, fill: 'none', stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '10 8' }, s.P1);
      s.bl = rect(h, 210, 520, 620, 70, C.blue, { rx: 14, parent: s.P1 });
      s.br = rect(h, 1090, 520, 620, 70, C.blue, { rx: 14, parent: s.P1 });
      s.ll = txt(h, 'About half', 520, 650, 34, { parent: s.P1 });
      s.lr = txt(h, '1 to 5 percent', 1400, 650, 34, { parent: s.P1 });
      // phase 2
      s.prompt = h.card(960, 520, 1100, 140);
      s.promptT = txt(h, 'Name the three worst delays and stop.', 960, 520, 40);
      s.sent = pill(h, 700, 390, 440, 50, 'Sentences or paragraphs', { size: 24, fill: C.blue });
      s.wc = pill(h, 1400, 390, 280, 50, 'Word counts', { size: 24, fill: C.tint3, color: C.navy });
      s.wcw = h.badge(1580, 390, 'warn', 24);
      s.ans = docCard(h, 960, 760, 700, 100, 'Three delays listed', { size: 30 });
      // phase 3
      s.box = h.el('rect', { x: 660, y: 450, width: 600, height: 330, rx: 26, fill: 'none', stroke: C.navy, 'stroke-width': 4, 'stroke-dasharray': '12 10' });
      s.bot = h.bot(960, 620, 1.1);
      s.file = docCard(h, 330, 560, 300, 70, 'File path', { size: 26 });
      s.fileA = h.arrow(490, 570, 650, 600, { w: 10 });
      s.fileOk = h.badge(520, 520, 'ok', 22);
      s.paste = docCard(h, 330, 780, 320, 70, 'Pasted document', { size: 24 });
      s.pasteA = [0, 1, 2].map(i => h.arrow(500, 740 + 28 * i, 650, 680 + 28 * i, { w: 6, color: C.tint3 }));
      s.pasteW = h.badge(560, 840, 'warn', 22);
      s.tools = ['Web search', 'Research', 'Connectors'].map((t, i) => tile(h, 1590, 520 + 100 * i, 300, 66, t, { size: 26, fill: C.tint1 }));
      s.toolsX = [0, 1, 2].map(i => h.badge(1760, 520 + 100 * i, 'stop', 20));
      return s;
    },
    update(h, s) {
      vis(h, s.P1, 0, 9, { from: 1 });
      ap(h, s.hl, 1, 0, 0.6, { dy: 12 }); ap(h, s.hr, 1, 0.6, 0.6, { dy: 12 });
      vis(h, s.p5, 2, 9, { dy: 10 }); vis(h, s.pT, 3, 9, { dy: 10 });
      glow(s.cl, h.seg(4, 0, 0.3) > 0.5);
      ap(h, s.tl, 5, 0, 0.5); ap(h, s.tr, 5, 0.3, 0.5);
      [s.ghl, s.ghr, s.bl, s.br].forEach(e => ap(h, e, 5, 0.2, 0.6, { from: 1 }));
      s.bl.setAttribute('width', 620 * (1 - 0.5 * h.seg(6, 0, 3, 'inOut')));
      s.br.setAttribute('width', 620 * (1 - 0.03 * h.seg(8, 0, 2.5, 'inOut')));
      ap(h, s.ll, 7, 0, 0.6); ap(h, s.lr, 8, 1.5, 0.6);
      // phase 2
      vis(h, s.prompt, 9, 14, { dy: 12, from: 0.96 });
      vis(h, s.promptT, 12, 14); vis(h, s.sent, 10, 14, { dy: 10 });
      vis(h, s.wc, 11, 14, { dy: 10 }); vis(h, s.wcw, 11, 14, { off: 0.4 });
      vis(h, s.ans, 13, 14, { dy: 12 });
      // phase 3
      ap(h, s.bot, 14, 0.4, 0.6, { from: 0.7 });
      const bx = 1 - 0.0; s.box.setAttribute('x', 660 + 50 * h.seg(22, 0, 1.5)); s.box.setAttribute('width', 600 - 100 * h.seg(22, 0, 1.5));
      ap(h, s.box, 14, 0.4, 0.6, { from: 1 });
      ap(h, s.file, 15, 0, 0.6, { dx: -30 }); ap(h, s.fileA, 16, 0, 0.6, { from: 1 }); ap(h, s.fileOk, 16, 0.5, 0.5, { from: 0.5 });
      ap(h, s.paste, 17, 0, 0.6, { dx: -30 });
      s.pasteA.forEach((a, i) => ap(h, a, 17, 0.6 + 0.4 * i, 0.4, { from: 1 })); ap(h, s.pasteW, 17, 1.8, 0.5, { from: 0.5 });
      s.tools.forEach((t, i) => { const p = ap(h, t, 18, 0.5 * i, 0.5, { dx: 40, from: 0.95 }); });
      s.toolsX.forEach((b, i) => ap(h, b, 19, 0.3 * i, 0.4, { from: 0.5 }));
      const sh = h.seg(20, 0.5, 1.5, 'inOut');
      s.tools.forEach(t => { const cur = parseFloat(t.style.opacity || 1); h.set(t, { o: cur * (1 - sh), s: 1 - 0.3 * sh, x: 60 * sh }); });
      s.toolsX.forEach(b => { const cur = parseFloat(b.style.opacity || 1); h.set(b, { o: cur * (1 - sh), x: 60 * sh }); });
    }
  };

  /* ------------------------------------------------------------------ s10 comparison: more thinking, worse answers */
  SCENES.s10 = {
    build(h) {
      const s = {};
      s.L = h.group();
      s.cl = h.card(520, 600, 760, 600, { parent: s.L });
      s.cr = h.card(1400, 600, 760, 600);
      s.hl = pill(h, 520, 360, 300, 56, 'Expected', { size: 28, fill: C.blue });
      s.hr = pill(h, 1400, 360, 300, 56, 'Found', { size: 28 });
      s.axis = h.line('M230,800 L810,500', { w: 10, color: C.blue, parent: s.L });
      s.axisHead = h.el('path', { d: 'M820,495 L775,497 L797,533 Z', fill: C.blue }, s.L);
      s.lx = txt(h, 'More thinking', 520, 860, 30, { parent: s.L });
      s.ly = txt(h, 'Better answer', 520, 440, 30, { parent: s.L });
      s.stop = h.badge(800, 420, 'stop', 36);
      // right, row A
      s.A = h.group();
      h.bot(1150, 560, 0.8, { parent: s.A });
      s.bub = tile(h, 1440, 480, 220, 84, '2 + 3', { size: 42, fill: C.tint1, parent: s.A });
      s.cnt = txt(h, '1,953% more tokens', 1400, 680, 38, { parent: s.A });
      s.slabs = [...Array(13).keys()].map(i => rect(h, 1620, 440 + i * 17, 110, 11, C.tint3, { parent: s.A }));
      // rows
      const RY = [470, 570, 670, 770, 870];
      s.rows = ['Lower agent success', 'Less overthinking, more success', 'Correct answers abandoned', 'Small gains at max', 'Test before extra high'].map((t, i) => tile(h, 1400, RY[i], 660, 76, t, { size: 28, fill: C.tint1, shadow: false }));
      s.rb = [['warn', 0], ['ok', 1], ['stop', 2], ['warn', 3], ['ok', 4]].map(a => h.badge(1710, RY[a[1]], a[0], 24));
      // left, phase 2
      s.M = h.group();
      h.bot(520, 600, 1.3, { parent: s.M });
      s.mx = pill(h, 520, 770, 280, 56, 'Max effort', { size: 28, parent: s.M });
      s.mw = h.badge(650, 500, 'warn', 34);
      return s;
    },
    update(h, s) {
      vis(h, s.L, 0, 23, { from: 1 });
      ap(h, s.cl, 0, 0, 0.6, { from: 0.96 });
      ap(h, s.hl, 0, 0.3, 0.6, { dy: 12 });
      drawIn(h, s.axis, h.seg(1, 0, 1.6, 'inOut')); ap(h, s.axisHead, 1, 1.5, 0.3, { from: 1 });
      ap(h, s.lx, 1, 0.2, 0.5); ap(h, s.ly, 1, 1.4, 0.5);
      vis(h, s.cr, 2, null, { from: 0.96 }); ap(h, s.hr, 2, 0.3, 0.6, { dy: 12 });
      vis(h, s.stop, 22, 23, { from: 0.5 });
      // row A
      vis(h, s.A, 4, 10, { from: 1 });
      const c = h.seg(6, 0, 2.5, 'inOut') * h.seg(6, 0, 0.1) + 0; 
      s.cnt.textContent = (h.seg(7, 0, 0.1) > 0 ? '1,953%' : Math.round(1953 * h.seg(6, 0, 3, 'inOut')).toLocaleString('en-US') + '%') + ' more tokens';
      h.set(s.cnt, { o: h.seg(6, 0, 0.4) });
      ap(h, s.bub, 5, 0, 0.5, { from: 0.8 });
      s.slabs.forEach((r, i) => ap(h, r, 8, 0.12 * i, 0.3, { dx: 20, from: 1 }));
      const on = [[11, 14], [14, 16], [16, 18], [18, 20], [20, null]];
      s.rows.forEach((r, i) => ap(h, r, [11, 14, 16, 18, 20][i], 0, 0.6, { dx: 20, from: 0.95 }));
      s.rb.forEach((b, i) => ap(h, b, [12, 15, 17, 19, 21][i], 0, 0.5, { from: 0.5 }));
      // phase 2 on the left
      vis(h, s.M, 23, null, { from: 0.8 }); vis(h, s.mw, 24, null, { from: 0.5 });
    }
  };

  /* ------------------------------------------------------------------ s11 summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      s.anchor = h.group();
      h.card(300, 520, 360, 190, { parent: s.anchor });
      rect(h, 150, 480, 240, 16, C.tint3, { parent: s.anchor }); rect(h, 150, 520, 170, 16, C.tint3, { parent: s.anchor });
      txt(h, 'Daily summary', 300, 580, 30, { parent: s.anchor });
      s.aRect = s.anchor.firstChild;
      const T = ['Effort level and token surface set every call', 'Higher effort reads, calls, checks more', 'Fresh conversation for each piece of work', 'Run cheap first, rerun failures high', 'Tune effort before switching models'];
      s.tiles = T.map((t, i) => { const g = h.group(); h.card(1170, 320 + 140 * i, 1250, 104, { fill: C.white, parent: g }); h.label(t, 590, 320 + 140 * i, { size: 36, weight: 700, color: C.navy, anchor: 'start', parent: g }); return g; });
      return s;
    },
    update(h, s) {
      ap(h, s.anchor, 0, 0, 0.7, { from: 0.8 });
      const first = [2, 5, 8, 10, 11];
      s.tiles.forEach((t, i) => {
        ap(h, t, first[i], 0, 0.6, { dx: 30, from: 0.96 });
        const all = h.seg(12, 0, 0.3) > 0.5;
        glow(cardOf(t), true);
        cardOf(t).setAttribute('fill', all ? C.tint1 : C.white);
      });
      glow(s.aRect, h.seg(13, 0, 0.3) > 0.5);
    }
  };
})();
