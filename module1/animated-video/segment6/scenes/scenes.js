/* Segment 6: Knowing When to Stop. Running example: the shipment agent. */
(function () {
  const C = GL.C, clamp = GL.clamp;

  /* ---------------------------------------------------------------- helpers */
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
  function ap(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.88 : o.from;
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }
  /* a gentle pulse that happens once on a line */
  function bump(h, i, off) { return Math.sin(Math.PI * h.seg(i, off || 0, 0.9, 'lin')); }
  function outline(h, cx, cy, w, hh, col, r) {
    return h.card(cx, cy, w, hh, { fill: 'none', stroke: col || C.blue, sw: 6, shadow: false, r: r === undefined ? 24 : r });
  }
  function mono(t) { t.setAttribute('font-family', 'Consolas, "Courier New", monospace'); return t; }
  function docIcon(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent), w = 56 * sc, hh = 72 * sc;
    h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: 9 * sc, fill: C.white, stroke: C.blue, 'stroke-width': 5 * sc }, g);
    for (let k = 0; k < 3; k++)
      h.el('rect', { x: cx - w / 2 + 12 * sc, y: cy - hh / 2 + 15 * sc + k * 15 * sc, width: (k === 2 ? 20 : 32) * sc, height: 7 * sc, rx: 3.5 * sc, fill: C.tint3 }, g);
    return g;
  }
  function pauseIcon(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent);
    h.circle(cx, cy, 34 * sc, { fill: C.yellow, parent: g, shadow: true });
    h.el('rect', { x: cx - 13 * sc, y: cy - 15 * sc, width: 9 * sc, height: 30 * sc, rx: 3 * sc, fill: C.ink }, g);
    h.el('rect', { x: cx + 4 * sc, y: cy - 15 * sc, width: 9 * sc, height: 30 * sc, rx: 3 * sc, fill: C.ink }, g);
    return g;
  }
  function numCircle(h, n, cx, cy) {
    const g = h.group();
    h.circle(cx, cy, 30, { fill: C.navy, parent: g });
    h.label(String(n), cx, cy + 1, { size: 30, weight: 700, color: C.white, parent: g });
    return g;
  }

  /* ---------------------------------------------------------------- 1. cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      const RY = [500, 640, 780];
      s.us = h.person(260, 520, 1.3); s.usL = h.label('Us', 260, 700, { size: 32, weight: 700, color: C.navy });
      s.an = h.person(1660, 520, 1.3); s.anL = h.label('Junior analyst', 1660, 700, { size: 32, weight: 700, color: C.navy });
      s.bot = h.bot(1660, 520, 1.2); s.botL = h.label('Agent', 1660, 700, { size: 32, weight: 700, color: C.navy });
      s.fly = h.doc(260, 520, 110, 84);
      s.note = h.group();
      h.card(960, 600, 820, 540, { parent: s.note });
      s.head = pill(h, 960, 390, 380, 70, 'Delegation note', { size: 32, parent: s.note });
      s.arr = h.arrow(1385, 600, 1520, 600, { w: 10 });
      s.qs = RY.map(y => { const g = h.group(); h.circle(700, y, 30, { fill: C.tint3, parent: g }); h.label('?', 700, y + 1, { size: 34, weight: 700, color: C.white, parent: g }); return g; });
      s.oks = RY.map(y => h.badge(700, y, 'ok', 28));
      s.labs = ['Finished', 'Giving up', 'Red lines'].map((t, i) => h.label(t, 770, RY[i], { anchor: 'start', size: 42, weight: 700, color: C.navy }));
      s.warn = [h.badge(1290, RY[0], 'warn', 26), h.badge(1290, RY[1], 'warn', 26), h.badge(1290, RY[2], 'stop', 26)];
      s.track = h.el('rect', { x: 770, y: RY[0] + 36, width: 440, height: 14, rx: 7, fill: C.tint2 });
      s.fill = h.el('rect', { x: 770, y: RY[0] + 36, width: 0, height: 14, rx: 7, fill: C.blue });
      s.back = h.dotted('M1620,780 C1450,960 560,960 330,780', { w: 6 });
      s.glow = outline(h, 960, 600, 820, 540, C.blue);
      s.ringV = h.el('path', { d: 'M1520,520 a140,140 0 1,0 280,0 a140,140 0 1,0 -280,0', fill: 'none', stroke: 'none' });
      s.ring = h.dotted('M1520,520 a140,140 0 1,0 280,0 a140,140 0 1,0 -280,0', { w: 6 });
      s.dot = h.circle(1520, 520, 12, { fill: C.navy });
      return s;
    },
    update(h, s) {
      ap(h, s.us, 0, 0, 0.6, { from: 0.7, dy: 20 }); ap(h, s.usL, 0, 0.3, 0.5);
      const swap = h.seg(15, 0, 0.5);
      const pa = h.seg(0, 0.5, 0.6, 'out');
      h.set(s.an, { o: pa * (1 - swap), s: 0.7 + 0.3 * pa, y: 20 * (1 - pa) });
      h.set(s.anL, { o: h.seg(0, 0.8, 0.5) * (1 - swap) });
      const fl = h.seg(1, 0.2, 1.4, 'inOut');
      h.set(s.fly, { x: 700 * fl, y: 80 * fl, o: h.seg(1, 0, 0.4) * (1 - h.seg(1, 1.3, 0.3)) });
      ap(h, s.note, 2, 0, 0.6, { from: 0.9 });
      ap(h, s.arr, 3, 0.2, 0.5, { from: 1, dx: -20 });
      s.qs.forEach((q, i) => {
        const tk = h.seg(14, 0.2 + 0.25 * i, 0.4);
        h.set(q, { o: h.seg(4, 0.6 + 0.4 * i, 0.5) * (1 - tk) });
      });
      s.oks.forEach((b, i) => ap(h, b, 14, 0.2 + 0.25 * i, 0.4, { from: 0.4 }));
      ap(h, s.labs[0], 6, 0, 0.5, { dx: -20 });
      ap(h, s.labs[1], 9, 0, 0.5, { dx: -20 });
      ap(h, s.labs[2], 11, 0, 0.5, { dx: -20 });
      ap(h, s.warn[0], 7, 0.3, 0.4, { from: 0.4 });
      ap(h, s.warn[1], 10, 0.3, 0.4, { from: 0.4 });
      ap(h, s.warn[2], 12, 0.2, 0.4, { from: 0.4 });
      h.set(s.track, { o: h.seg(8, 0, 0.4) });
      s.fill.setAttribute('width', 440 * h.seg(8, 0.2, 2.2, 'out')); h.set(s.fill, { o: h.seg(8, 0.2, 0.3) });
      drawIn(h, s.back, 1); h.set(s.back, { o: h.seg(13, 0, 0.6) });
      ap(h, s.bot, 15, 0.3, 0.6, { from: 0.7 }); ap(h, s.botL, 15, 0.6, 0.5);
      h.set(s.ring, { o: h.seg(16, 0, 0.6) });
      const t0 = h.cue(16).start + 0.6, q = ((h.t - t0) / 5) % 1, pt = h.along(s.ringV, h.t > t0 ? q : 0);
      h.set(s.dot, { x: pt.x - 1520, y: pt.y - 520, o: h.t > t0 ? h.seg(16, 0.6, 0.3) : 0 });
      h.set(s.glow, { o: h.seg(17, 0, 0.5) * (0.6 + 0.4 * bump(h, 18)) });
    }
  };

  /* ---------------------------------------------------------------- 2. agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const Y = [320, 470, 620, 770, 920];
      const T = ['Define done, give up and hand back', 'Show what signals each exit', 'Decide where the hand-back line sits',
        'Balance too many approvals against too few', 'Check a done against what happened'];
      s.spine = h.dotted(Y.slice(0, -1).map((y, i) => `M140,${y + 42} L140,${Y[i + 1] - 42}`).join(' '), { w: 6 });   // only between the circles, never across a number
      s.nums = Y.map((y, i) => numCircle(h, i + 1, 140, y));
      s.rows = Y.map((y, i) => {
        const g = h.group();
        h.card(690, y, 1000, 100, { parent: g });
        h.label(T[i], 230, y, { anchor: 'start', size: 32, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.hi = Y.map(y => outline(h, 690, y, 1000, 100, C.blue, 22));
      s.pills = ['Done', 'Give up', 'Hand back'].map((t, i) => pill(h, 1330 + 180 * i, Y[0], 160, 60, t, { fill: C.blue, size: 26 }));
      return s;
    },
    update(h, s) {
      s.nums.forEach((n, i) => ap(h, n, 0, 0.3 + 0.35 * i, 0.4, { from: 0.5 }));
      drawIn(h, s.spine, h.seg(1, 0, 1.6)); h.set(s.spine, { o: h.seg(1, 0, 0.3) });
      const at = [2, 4, 6, 7, 9];
      s.rows.forEach((r, i) => ap(h, r, at[i], 0, 0.5, { dx: -30 }));
      s.pills.forEach((p, i) => ap(h, p, 3, 0.1 + 0.5 * i, 0.4, { dy: 20 }));
      h.set(s.hi[0], { o: 0 });
      h.set(s.hi[1], { o: h.seg(5, 0, 0.4) * (1 - h.seg(6, 0, 0.3)) });
      h.set(s.hi[2], { o: 0 });
      h.set(s.hi[3], { o: h.seg(8, 0, 0.4) * (1 - h.seg(9, 0, 0.3)) });
      h.set(s.hi[4], { o: 0 });
    }
  };

  /* ---------------------------------------------------------------- 3. three exits */
  SCENES.s03 = {
    build(h) {
      const s = {};
      const Y = [380, 600, 820];
      s.bot = h.bot(380, 600, 1.6); s.botL = h.label('Shipment agent', 380, 790, { size: 32, weight: 700, color: C.navy });
      s.paths = Y.map(y => h.dotted(`M520,600 C700,600 700,${y} 900,${y}`, { w: 6 }));
      s.doc = docIcon(h, 1000, Y[0], 1.5); s.docOk = h.badge(1050, Y[0] - 40, 'ok', 22);
      s.srv = h.server(1000, Y[1], 90); s.srvStop = h.badge(1060, Y[1] - 50, 'stop', 24);
      s.note = docIcon(h, 1110, Y[1] + 10, 0.8);
      s.credit = docIcon(h, 960, Y[2], 1.5); s.creditWarn = h.badge(1010, Y[2] - 40, 'warn', 22);
      s.per = h.person(1090, Y[2] + 10, 0.7); s.pause = pauseIcon(h, 1160, Y[2] - 25, 0.7);
      s.terms = ['Done', 'Give up', 'Hand back'].map((t, i) => pill(h, 1340, Y[i], 210, 66, t, { size: 30 }));
      s.defs = ['Every criterion met', 'Limit hit, reason given', 'A person decides'].map((t, i) => h.label(t, 1655, Y[i], { size: 27, weight: 600, color: C.grey }));
      s.hi = Y.map(y => outline(h, 1130, y, 860, 150, C.blue, 26));
      s.botWarn = h.badge(450, 540, 'warn', 26);
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 }); ap(h, s.botL, 0, 0.4, 0.5);
      s.paths.forEach((p, i) => ap(h, p, 1, 0.3 + 0.3 * i, 0.5, { from: 1 }));
      ap(h, s.doc, 2, 0.2, 0.5); ap(h, s.docOk, 3, 0.8, 0.4, { from: 0.4 });
      ap(h, s.terms[0], 4, 0.9, 0.5, { dx: 20 });
      ap(h, s.srv, 5, 0.9, 0.5); ap(h, s.srvStop, 6, 0.8, 0.4, { from: 0.4 });
      ap(h, s.note, 7, 0.2, 0.5); ap(h, s.terms[1], 8, 0.6, 0.5, { dx: 20 });
      ap(h, s.credit, 9, 0.9, 0.5); ap(h, s.creditWarn, 10, 0.4, 0.4, { from: 0.4 });
      ap(h, s.per, 11, 0.2, 0.5); ap(h, s.pause, 11, 0.8, 0.4, { from: 0.4 });
      ap(h, s.terms[2], 12, 0.6, 0.5, { dx: 20 });
      ap(h, s.defs[0], 13, 0.2, 0.5);
      ap(h, s.defs[1], 14, 0.2, 0.5);
      ap(h, s.defs[2], 16, 0.2, 0.5);
      h.set(s.hi[0], { o: h.seg(13, 0, 0.4) * (1 - h.seg(14, 0, 0.4)) });
      h.set(s.hi[1], { o: h.seg(14, 0, 0.4) * (1 - h.seg(16, 0, 0.4)) });
      h.set(s.hi[2], { o: h.seg(16, 0, 0.4) * (1 - h.seg(17, 0, 0.4)) });
      const wb = h.seg(18, 0.2, 0.4);
      h.set(s.botWarn, { o: wb * (1 - h.seg(19, 0.6, 0.4)), s: 0.5 + 0.5 * wb });
    }
  };

  /* ---------------------------------------------------------------- 4. how done is decided (code excerpt) */
  SCENES.s04 = {
    build(h) {
      const s = {};
      const code = ['def finish(resp, case):', '    if resp.stop_reason != "tool_use":', '        answer = final_text(resp)',
        '        if meets_criteria(answer, case):', '            return "done", answer', '        return "handback", answer'];
      const Y0 = 480, LH = 70;
      s.panel = h.group();
      h.card(640, 610, 1080, 470, { fill: C.tint1, parent: s.panel });
      s.bars = [[1, 2], [3, 3], [4, 5]].map(([a, b]) => h.el('rect', { x: 120, y: Y0 + a * LH - 33, width: 1040, height: (b - a + 1) * LH - 4, rx: 14, fill: C.tint2 }));
      s.lines = code.map((t, i) => mono(h.label(t, 150, Y0 + i * LH, { anchor: 'start', size: 30, weight: 600, color: C.ink })));
      const CY = [Y0 + 105, Y0 + 3 * LH, Y0 + 4.5 * LH];
      s.call = ['The model’s signal', 'Our check', 'Done or hand back'].map((t, i) => pill(h, 1570, CY[i], 430, 74, t, { fill: C.blue, size: 30 }));
      s.links = CY.map(y => h.dotted(`M1190,${y} L1350,${y}`, { w: 6 }));
      s.warn = h.badge(1620, CY[0] - 70, 'warn', 22);
      s.ok = h.badge(1620, CY[2] + 70, 'ok', 22);
      return s;
    },
    update(h, s) {
      ap(h, s.panel, 0, 0, 0.6, { from: 0.94 });
      const at = [0, 1, 3, 9, 12, 13];
      s.lines.forEach((l, i) => ap(h, l, at[i], i === 0 ? 0.3 : 0, 0.5, { dx: -20, from: 1 }));
      h.set(s.bars[0], { o: h.seg(4, 0, 0.5) * (1 - 0.55 * h.seg(9, 0, 0.4)) });
      h.set(s.bars[1], { o: h.seg(9, 0, 0.5) * (1 - 0.55 * h.seg(12, 0, 0.4)) * (0.85 + 0.15 * bump(h, 10) + 0.15 * bump(h, 11)) });
      h.set(s.bars[2], { o: h.seg(12, 0, 0.5) });
      s.call.forEach((c, i) => ap(h, c, [4, 9, 12][i], 0.2, 0.5, { dx: 30 }));
      s.links.forEach((l, i) => ap(h, l, [4, 9, 12][i], 0.2, 0.5, { from: 1 }));
      const w = h.seg(6, 0.2, 0.4);
      h.set(s.warn, { o: w * (1 - h.seg(9, 0, 0.4)), s: 0.5 + 0.5 * w });
      const k = h.seg(14, 0, 0.4);
      h.set(s.ok, { o: k, s: 0.5 + 0.5 * k });
    }
  };

  /* ---------------------------------------------------------------- 5. how a run gives up */
  SCENES.s05 = {
    build(h) {
      const s = {};
      const GX = [600, 860, 1120, 1380], GLB = ['Step limit', 'Failed lookups', 'Length cut-off', 'Refusal'];
      s.path = h.dotted('M200,560 L1700,560', { w: 7 });
      s.run = h.group(); h.circle(200, 560, 26, { fill: C.navy, parent: s.run, shadow: true });
      s.runL = h.label('Run', 200, 625, { size: 30, weight: 700, color: C.navy });
      s.order = tile(h, 440, 350, 560, 90, 'Process 500 shipments', { size: 32, fill: C.tint1, color: C.navy, weight: 700 });
      s.orderStop = h.badge(740, 310, 'stop', 24);
      s.gates = GX.map((x, i) => {
        const g = h.group();
        h.el('rect', { x: x - 9, y: 480, width: 18, height: 160, rx: 9, fill: C.red }, g);
        h.label(GLB[i], x, 680, { size: 28, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.limitTag = pill(h, 600, 450, 190, 56, 'Limit hit', { fill: C.red, size: 26 });
      s.stopB = h.badge(600, 560, 'stop', 34);
      s.noteG = h.group();
      h.card(900, 870, 920, 190, { parent: s.noteG });
      h.label('Reason and state', 900, 815, { size: 28, weight: 700, color: C.grey, parent: s.noteG });
      s.n1 = h.label('Processed 500 shipments', 900, 868, { size: 36, weight: 700, color: C.navy });
      s.n2 = h.label('212 remain', 900, 925, { size: 36, weight: 700, color: C.blue });
      s.link = h.arrow(1370, 870, 1500, 870, { w: 10 });
      s.per = h.person(1620, 850, 0.9); s.perL = h.label('Person', 1620, 975, { size: 28, weight: 700, color: C.navy });
      s.prompt = tile(h, 1500, 330, 300, 80, 'Prompt', { size: 32, fill: C.tint1, color: C.navy, weight: 700 });
      s.ph = ['Give up', 'Hand back'].map((t, i) => pill(h, 1400 + 220 * i, 440, 200, 60, t, { fill: C.blue, size: 26 }));
      return s;
    },
    update(h, s) {
      const mv = h.seg(14, 0, 1.2, 'inOut');
      h.set(s.run, { x: 400 * mv, o: h.seg(0, 0, 0.6), s: 0.6 + 0.4 * h.seg(0, 0, 0.6, 'out') });
      h.set(s.runL, { x: 400 * mv, o: h.seg(0, 0.4, 0.5) * (1 - h.seg(14, 0, 0.3)) });   // fades before it reaches the red gate
      ap(h, s.path, 1, 0.2, 0.6, { from: 1 });
      ap(h, s.order, 3, 0, 0.6, { dy: -20 });
      ap(h, s.orderStop, 5, 0.1, 0.4, { from: 0.4 });
      s.gates.forEach((g, i) => ap(h, g, [7, 8, 10, 12][i], 0.2, 0.5, { dy: 20 }));
      ap(h, s.limitTag, 13, 0.3, 0.5, { dy: -20 });
      ap(h, s.stopB, 14, 0.9, 0.4, { from: 0.4 });
      ap(h, s.noteG, 15, 0.2, 0.6, { dy: 20 });
      ap(h, s.n1, 17, 0, 0.5); ap(h, s.n2, 18, 0, 0.5);
      ap(h, s.link, 19, 0.3, 0.5, { from: 1, dx: -20 }); ap(h, s.per, 19, 0.6, 0.5); ap(h, s.perL, 19, 0.9, 0.4);
      ap(h, s.prompt, 20, 0.2, 0.5, { dy: -20 });
      const a = h.seg(20, 1.6, 0.5), b = h.seg(21, 0.3, 0.5);
      h.set(s.ph[0], { o: a, y: 20 * (1 - a), s: 1 + 0.06 * bump(h, 22) });
      h.set(s.ph[1], { o: b, y: 20 * (1 - b), s: 1 + 0.06 * bump(h, 22, 0.3) });
    }
  };

  /* ---------------------------------------------------------------- 6. how a run hands back */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.bot = h.bot(200, 560, 1.2); s.botL = h.label('Shipment agent', 200, 690, { size: 28, weight: 700, color: C.navy });
      s.p1 = h.dotted('M300,560 L440,560', { w: 6 });
      s.act = tile(h, 600, 560, 300, 100, 'Flagged action', { size: 30, weight: 700, color: C.navy });
      s.actWarn = h.badge(740, 520, 'warn', 24);
      s.rule = tile(h, 400, 340, 420, 90, 'Rule in the prompt', { size: 30, fill: C.tint1, color: C.navy, weight: 700 });
      s.rl = h.dotted('M480,385 C540,440 560,470 590,505', { w: 6 });
      s.gate = h.group();
      h.el('rect', { x: 991, y: 440, width: 18, height: 240, rx: 9, fill: C.yellow }, s.gate);
      s.p2 = h.dotted('M760,560 L960,560', { w: 6 });
      s.code = pill(h, 1000, 740, 280, 66, 'Code pauses', { size: 30 });
      s.saved = tile(h, 1000, 340, 300, 80, 'Saved state', { size: 30, fill: C.tint1, color: C.navy, weight: 700 });
      s.sl = h.dotted('M1000,385 L1000,430', { w: 6 });
      s.per = h.person(1400, 560, 1.2); s.perL = h.label('Person decides', 1400, 690, { size: 30, weight: 700, color: C.navy });
      s.p3 = h.dotted('M1040,560 L1310,560', { w: 6 });
      s.ok = h.badge(1540, 500, 'ok', 30); s.no = h.badge(1540, 600, 'stop', 30);
      s.res = h.dotted('M1400,730 C1400,1080 200,1080 200,740', { w: 7 });
      s.resV = h.el('path', { d: 'M1400,730 C1400,1080 200,1080 200,740', fill: 'none', stroke: 'none' });
      s.resL = pill(h, 800, 960, 190, 56, 'Resume', { fill: C.blue, size: 28 });
      s.dot = h.circle(1400, 730, 12, { fill: C.navy });
      s.t1 = tile(h, 1560, 300, 340, 76, 'Tests pass', { size: 28, fill: C.tint1, color: C.navy, weight: 700 });
      s.t1b = h.badge(1760, 300, 'ok', 22);
      s.t2 = tile(h, 1560, 400, 340, 76, 'Production schema', { size: 26, fill: C.tint1, color: C.navy, weight: 700 });
      s.t2b = h.badge(1760, 400, 'warn', 22);
      s.hiG = outline(h, 1000, 560, 160, 300, C.blue, 30);
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 }); ap(h, s.botL, 0, 0.4, 0.5);
      ap(h, s.act, 1, 0.2, 0.6, { dx: -30 }); ap(h, s.p1, 3, 0, 0.5, { from: 1 });
      ap(h, s.actWarn, 4, 0.3, 0.4, { from: 0.4 });
      ap(h, s.rule, 5, 0.2, 0.6, { dy: -20 }); ap(h, s.rl, 6, 0.3, 0.5, { from: 1 });
      ap(h, s.p2, 7, 0, 0.4, { from: 1 }); ap(h, s.gate, 7, 0.3, 0.5, { from: 0.6 });
      ap(h, s.code, 8, 0.2, 0.5, { dy: 20 });
      ap(h, s.saved, 9, 0.9, 0.5, { dy: -20 }); ap(h, s.sl, 9, 1.4, 0.4, { from: 1 });
      ap(h, s.p3, 10, 0, 0.4, { from: 1 }); ap(h, s.per, 10, 0.3, 0.6, { from: 0.7 }); ap(h, s.perL, 10, 0.7, 0.5);
      ap(h, s.ok, 11, 0.6, 0.4, { from: 0.4 }); ap(h, s.no, 11, 1.4, 0.4, { from: 0.4 });
      h.set(s.res, { o: h.seg(12, 0.2, 0.6) });
      ap(h, s.resL, 12, 1.0, 0.5, { dy: 20 });
      const t0 = h.cue(13).start, q = h.seg(13, 0, 3.2, 'inOut'), pt = h.along(s.resV, q);
      h.set(s.dot, { x: pt.x - 1400, y: pt.y - 730, o: h.t > t0 ? h.seg(13, 0, 0.3) * (1 - clamp((q - 0.9) / 0.1)) : 0 });
      ap(h, s.t1, 15, 0.2, 0.5, { dx: 30 }); ap(h, s.t1b, 15, 0.8, 0.4, { from: 0.4 });
      ap(h, s.t2, 16, 0.4, 0.5, { dx: 30 }); ap(h, s.t2b, 16, 1.0, 0.4, { from: 0.4 });
      h.set(s.hiG, { o: h.seg(17, 0, 0.5) * (0.7 + 0.3 * bump(h, 18)) });
    }
  };

  /* ---------------------------------------------------------------- 7. who signals each exit */
  SCENES.s07 = {
    build(h) {
      const s = {};
      const RD = 'M360,560 a260,180 0 1,0 520,0 a260,180 0 1,0 -520,0';
      s.ringV = h.el('path', { d: RD, fill: 'none', stroke: 'none' });
      s.ring = h.dotted(RD, { w: 7 });
      s.bot = h.bot(620, 560, 1.1);
      s.dot = h.circle(360, 560, 13, { fill: C.navy });
      const Y = [360, 560, 760];
      s.paths = Y.map(y => h.dotted(`M880,560 C960,560 980,${y} 1060,${y}`, { w: 6 }));
      s.pills = ['Done', 'Give up', 'Hand back'].map((t, i) => pill(h, 1190, Y[i], 220, 66, t, { size: 30 }));
      s.sig = ['Model and our check', 'Harness', 'Rule in code'].map((t, i) => tile(h, 1590, Y[i], 380, 80, t, { size: 28, fill: C.tint1, color: C.navy, weight: 700 }));
      s.hi = Y.map(y => outline(h, 1590, y, 390, 90, C.blue, 24));
      s.ok = h.badge(1340, Y[0], 'ok', 24); s.stop2 = h.badge(1340, Y[1], 'stop', 24); s.stop3 = h.badge(1340, Y[2], 'warn', 24);
      s.ringHi = outline(h, 620, 560, 580, 400, C.blue, 200);
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 });
      h.set(s.ring, { o: h.seg(1, 0, 0.8) });
      const t0 = h.cue(2).start + 0.5, q = ((h.t - t0) / 6) % 1, pt = h.along(s.ringV, h.t > t0 ? q : 0);
      h.set(s.dot, { x: pt.x - 360, y: pt.y - 560, o: h.t > t0 ? h.seg(2, 0.5, 0.3) : 0 });
      const P = [5, 9, 12], SG = [6, 11, 14];
      s.paths.forEach((p, i) => ap(h, p, P[i], 0, 0.5, { from: 1 }));
      s.pills.forEach((p, i) => ap(h, p, P[i], 0.3, 0.5, { dx: -20 }));
      s.sig.forEach((p, i) => ap(h, p, SG[i], 0, 0.5, { dx: 30 }));
      ap(h, s.ok, 8, 0.2, 0.4, { from: 0.4 }); ap(h, s.stop2, 11, 0.6, 0.4, { from: 0.4 }); ap(h, s.stop3, 15, 0.2, 0.4, { from: 0.4 });
      const L = [16, 17, 18];
      s.hi.forEach((e, i) => h.set(e, { o: h.seg(L[i], 0, 0.4) * (1 - h.seg(L[i] + 1, 0, 0.4)) }));
      h.set(s.ringHi, { o: h.seg(19, 0, 0.5) * (0.6 + 0.4 * bump(h, 20)) });
    }
  };

  /* ---------------------------------------------------------------- 8. where the hand-back line sits */
  SCENES.s08 = {
    build(h) {
      const s = {};
      const R = [510, 620, 730];
      s.L = h.group(); h.card(520, 620, 740, 560, { parent: s.L });
      s.Lh = pill(h, 520, 390, 320, 70, 'Runs on', { fill: C.green, size: 34 });
      s.Ls = h.label('Reversible, local', 520, 460, { size: 30, weight: 700, color: C.navy });
      s.Lr = ['Read shipment log', 'Draft vendor summary', 'Sort late shipments'].map((t, i) => tile(h, 520, R[i] + 20, 600, 80, t, { size: 30, fill: C.tint1, shadow: false, dx: -30 }));
      s.Lb = R.map(y => h.badge(790, y + 20, 'ok', 22));
      s.Rg = h.group(); h.card(1400, 620, 740, 560, { parent: s.Rg });
      s.Rh = pill(h, 1400, 390, 420, 70, 'Waits for a person', { fill: C.yellow, color: C.ink, size: 32 });
      s.Rs = h.label('Hard to reverse', 1400, 460, { size: 30, weight: 700, color: C.navy });
      s.Rr = ['Send to courier', 'Post a claim', 'Change production schema'].map((t, i) => tile(h, 1400, R[i] + 20, 600, 80, t, { size: 30, fill: C.tint1, shadow: false, dx: -30 }));
      s.gate = h.group(); h.el('rect', { x: 1752, y: 440, width: 16, height: 360, rx: 8, fill: C.yellow }, s.gate);
      s.Rb = R.map(y => h.badge(1690, y + 20, 'warn', 22));
      s.join = h.dotted('M900,620 L1020,620', { w: 7 });
      s.lowT = tile(h, 520, 975, 460, 60, 'More review time', { size: 28, fill: C.tint1, color: C.navy, weight: 700 });
      s.highT = tile(h, 1400, 975, 460, 60, 'More exposure', { size: 28, fill: C.tint1, color: C.navy, weight: 700 });
      s.own = pill(h, 960, 250, 380, 60, 'Workflow owner', { fill: C.blue, size: 28 });
      s.ownL = h.dotted('M960,280 L960,330', { w: 6 });
      s.hiL = outline(h, 520, 620, 760, 580, C.blue);
      return s;
    },
    update(h, s) {
      ap(h, s.L, 0, 0, 0.6, { from: 0.92 }); ap(h, s.Lh, 0, 0.3, 0.5);
      ap(h, s.Rg, 1, 0, 0.6, { from: 0.92 }); ap(h, s.Rh, 1, 0.3, 0.5);
      ap(h, s.Ls, 2, 0.2, 0.5);
      ap(h, s.Lr[0], 4, 0.1, 0.5, { dy: 20 }); ap(h, s.Lr[1], 4, 1.1, 0.5, { dy: 20 }); ap(h, s.Lr[2], 5, 0.4, 0.5, { dy: 20 });
      s.Lb.forEach((b, i) => ap(h, b, 6, 0.2 + 0.4 * i, 0.4, { from: 0.4 }));
      ap(h, s.Rr[0], 9, 0.1, 0.5, { dy: 20 }); ap(h, s.Rr[1], 10, 0.1, 0.5, { dy: 20 }); ap(h, s.Rr[2], 11, 0.1, 0.5, { dy: 20 });
      ap(h, s.Rs, 12, 0.2, 0.5); ap(h, s.gate, 12, 0.6, 0.5, { from: 0.6 });
      s.Rb.forEach((b, i) => ap(h, b, 13, 0.2 + 0.4 * i, 0.4, { from: 0.4 }));
      h.set(s.hiL, { o: h.seg(7, 0, 0.4) * (1 - h.seg(8, 0, 0.4)) });
      ap(h, s.join, 14, 0.2, 0.5, { from: 1 });
      ap(h, s.lowT, 15, 0.3, 0.5, { dy: 20 }); ap(h, s.highT, 16, 0.3, 0.5, { dy: 20 });
      ap(h, s.own, 18, 0.2, 0.5, { dy: -20 }); ap(h, s.ownL, 19, 0.2, 0.5, { from: 1 });
    }
  };

  /* ---------------------------------------------------------------- 9. too many approvals, too few */
  SCENES.s09 = {
    build(h) {
      const s = {};
      const X = [380, 960, 1540], PY = 640;
      s.path = h.dotted(`M300,${PY} L1620,${PY}`, { w: 7 });
      s.stops = X.map(x => h.circle(x, PY, 20, { fill: C.tint3 }));
      s.labs = ['Too many approvals', 'Sign-off on risky writes', 'Too few'].map((t, i) => h.label(t, X[i], PY + 70, { size: 30, weight: 700, color: C.navy }));
      s.dial = h.group(); h.circle(X[0], PY, 36, { fill: C.navy, parent: s.dial, shadow: true }); h.circle(X[0], PY, 14, { fill: C.white, parent: s.dial });
      s.stack = [0, 1, 2].map(k => docIcon(h, X[0] - 40 + 40 * k, 470 + 10 * k, 1.2));
      s.stampB = [0, 1, 2].map(k => h.badge(X[0] - 40 + 40 * k + 26, 470 + 10 * k + 36, 'ok', 14));
      s.tag = pill(h, X[0], 360, 190, 56, 'ASI09', { fill: C.blue, size: 28 });
      s.rub = h.label('Rubber stamp', X[0], PY + 120, { size: 28, weight: 600, color: C.grey });
      s.per = h.person(X[1], 490, 0.9); s.perOk = h.badge(X[1] + 80, 450, 'ok', 22);
      s.w = docIcon(h, X[2], 480, 1.3); s.wStop = h.badge(X[2] + 40, 440, 'stop', 22);
      s.loop = h.dotted(`M${X[2] - 110},${PY - 30} a110,60 0 1,1 220,0`, { w: 6 });
      s.silent = h.label('Silent retries', X[2], PY + 120, { size: 28, weight: 600, color: C.grey });
      s.conf = tile(h, X[1], 330, 420, 70, 'Model’s confidence', { size: 28, fill: C.tint1, color: C.navy, weight: 700 });
      s.confNo = h.badge(X[1] + 240, 330, 'stop', 24);
      s.mid = outline(h, X[1], 575, 420, 350, C.blue, 30);   // wraps person, badge, dial and label, centred on them
      return s;
    },
    update(h, s) {
      ap(h, s.path, 0, 0.2, 0.6, { from: 1 });
      s.stops.forEach((p, i) => ap(h, p, 0, 0.5 + 0.2 * i, 0.4, { from: 0.4 }));
      const mv1 = h.seg(7, 0, 1.4, 'inOut'), mv2 = h.seg(10, 0, 1.4, 'inOut');
      h.set(s.dial, { x: 1160 * mv1 - 580 * mv2, o: h.seg(1, 0, 0.5) });
      ap(h, s.labs[0], 1, 0.3, 0.5); ap(h, s.labs[2], 7, 0.3, 0.5); ap(h, s.labs[1], 10, 0.3, 0.5);
      s.stack.forEach((d, i) => ap(h, d, 2, 0.2 + 0.4 * i, 0.5, { dy: -20 }));
      ap(h, s.tag, 4, 0.8, 0.5, { dy: -20 });
      s.stampB.forEach((b, i) => ap(h, b, 5, 0.1 + 0.4 * i, 0.4, { from: 0.4 }));
      ap(h, s.rub, 6, 0.2, 0.5);
      ap(h, s.w, 8, 0.2, 0.5); ap(h, s.wStop, 8, 0.9, 0.4, { from: 0.4 });
      ap(h, s.loop, 9, 0.2, 0.5, { from: 1 }); ap(h, s.silent, 9, 0.6, 0.5);
      ap(h, s.per, 11, 0.2, 0.5); ap(h, s.perOk, 12, 0.3, 0.4, { from: 0.4 });
      h.set(s.mid, { o: h.seg(13, 0, 0.5) * (0.7 + 0.3 * bump(h, 14)) });
      ap(h, s.conf, 15, 0.2, 0.5, { dy: -20 }); ap(h, s.confNo, 17, 0.4, 0.4, { from: 0.4 });
    }
  };

  /* ---------------------------------------------------------------- 10. done is a claim */
  SCENES.s10 = {
    build(h) {
      const s = {};
      s.L = h.group(); h.card(520, 520, 740, 440, { parent: s.L });
      s.Lh = pill(h, 520, 340, 300, 64, 'Transcript', { size: 32 });
      s.bubble = h.group(); h.card(520, 520, 600, 110, { fill: C.tint1, stroke: C.tint3, parent: s.bubble });
      s.b1 = h.label('Your flight has been booked.', 520, 520, { size: 32, weight: 700, color: C.navy });
      s.b2 = h.label('All shipments processed.', 520, 520, { size: 32, weight: 700, color: C.navy });
      s.claim = pill(h, 520, 640, 200, 56, 'Claim', { fill: C.blue, size: 28 });
      s.R = h.group(); h.card(1400, 520, 740, 440, { parent: s.R });
      s.Rh = pill(h, 1400, 340, 300, 64, 'Database', { size: 32 });
      s.db = (function () { const g = h.group(); const ry = 120 * 0.17; h.el('ellipse', { cx: 1260, cy: 570 - ry, rx: 60, ry, fill: C.blue }, g); h.el('rect', { x: 1200, y: 430 + ry, width: 120, height: 140 - 2 * ry, fill: C.blue }, g); h.el('ellipse', { cx: 1260, cy: 430 + ry, rx: 60, ry, fill: C.tint3 }, g); return g; })();
      s.r1 = h.label('No reservation', 1480, 500, { size: 32, weight: 700, color: C.navy });
      s.r2 = h.label('A dozen lack status', 1480, 500, { size: 30, weight: 700, color: C.navy });
      s.rb = h.badge(1650, 440, 'stop', 24); s.rb2 = h.badge(1650, 440, 'warn', 24);
      s.out = pill(h, 1400, 640, 200, 56, 'Outcome', { fill: C.blue, size: 28 });
      s.join = h.dotted('M900,520 L1020,520', { w: 7 });
      s.chk = pill(h, 1400, 800, 260, 60, 'Our check', { size: 28 });
      s.chkA = h.arrow(1400, 770, 1400, 700, { w: 10 });
      s.quote = tile(h, 960, 925, 1560, 120, ['Anthropic’s guidance says to treat a text-only end of turn as a report', 'rather than as proof the task is done.'], { size: 28, fill: C.tint1, color: C.navy, weight: 700 });
      s.hiL = outline(h, 520, 520, 760, 460, C.blue); s.hiR = outline(h, 1400, 520, 760, 460, C.blue);
      return s;
    },
    update(h, s) {
      ap(h, s.L, 0, 0, 0.6, { from: 0.92 }); ap(h, s.Lh, 0, 0.3, 0.5);
      ap(h, s.bubble, 2, 0.2, 0.5, { dy: 20 });
      const sw = h.seg(9, 0, 0.35), sw2 = h.seg(9, 0.5, 0.45);
      h.set(s.b1, { o: h.seg(3, 0, 0.5) * (1 - sw) });
      h.set(s.b2, { o: sw2 });
      ap(h, s.R, 4, 0, 0.6, { from: 0.92 }); ap(h, s.Rh, 4, 0.3, 0.5); ap(h, s.db, 4, 0.7, 0.5);
      const rs = h.seg(10, 0, 0.35), rs2 = h.seg(10, 0.5, 0.45);
      h.set(s.r1, { o: h.seg(5, 0, 0.5) * (1 - rs) });
      h.set(s.rb, { o: h.seg(5, 0.4, 0.4) * (1 - rs), s: 0.5 + 0.5 * h.seg(5, 0.4, 0.4) });
      h.set(s.r2, { o: rs2 }); h.set(s.rb2, { o: rs2, s: 0.5 + 0.5 * rs2 });
      ap(h, s.claim, 6, 0.1, 0.5, { dy: 20 }); ap(h, s.out, 6, 0.6, 0.5, { dy: 20 });
      ap(h, s.join, 7, 0.2, 0.5, { from: 1 });
      h.set(s.hiL, { o: h.seg(7, 0.2, 0.4) * (1 - h.seg(8, 0, 0.4)) });
      ap(h, s.chk, 11, 0.2, 0.5, { dy: 20 }); ap(h, s.chkA, 12, 0.2, 0.5, { from: 1, dy: 20 });
      ap(h, s.quote, 14, 0.2, 0.7, { dy: 20 });
      h.set(s.hiR, { o: Math.max(h.seg(7, 0.5, 0.4) * (1 - h.seg(8, 0, 0.4)), h.seg(18, 0, 0.5) * (0.7 + 0.3 * bump(h, 19))) });
    }
  };

  /* ---------------------------------------------------------------- 11. summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      const Y = [290, 430, 570, 710, 850];
      const T = ['Every run ends in one of three exits', 'Done is the model’s signal, checked by code', 'A hand-back pauses the run for a person',
        'Reversible work runs on, hard-to-reverse work waits', 'Done is a claim until confirmed'];
      s.bot = h.bot(270, 560, 1.2); s.botL = h.label('Shipment agent', 270, 690, { size: 28, weight: 700, color: C.navy });
      s.fan = [-90, 0, 90].map(dy => h.dotted(`M360,560 C430,560 430,${560 + dy} 500,${560 + dy}`, { w: 5 }));
      s.dots = [-90, 0, 90].map(dy => h.circle(520, 560 + dy, 14, { fill: C.blue }));
      s.rows = Y.map((y, i) => tile(h, 1160, y, 1200, 100, T[i], { size: 32, weight: 700, color: C.navy }));
      s.hi = Y.map(y => outline(h, 1160, y, 1210, 108, C.blue, 24));
            return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 }); ap(h, s.botL, 0, 0.4, 0.5);
      s.fan.forEach((f, i) => ap(h, f, 1, 0.3 + 0.2 * i, 0.4, { from: 1 }));
      s.dots.forEach((f, i) => ap(h, f, 1, 0.6 + 0.2 * i, 0.4, { from: 0.4 }));
      const at = [1, 3, 5, 7, 9];
      s.rows.forEach((r, i) => ap(h, r, at[i], 0.1, 0.6, { dx: 30 }));
      const lit = h.seg(11, 0, 0.6);
      s.hi.forEach((e, i) => h.set(e, { o: lit * (0.7 + 0.3 * bump(h, 12 + (i % 3), 0)) }));
    }
  };
})();
