/* Segment 4, Answers as Data: scene animations. Every action is anchored to a subtitle line with h.seg(line, offset, duration). */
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
      r: hh / 2, fill: o.fill || C.navy, stroke: o.stroke || o.fill || C.navy, color: o.color || C.white,
      size: o.size || 28, weight: 700, shadow: o.shadow, parent: o.parent, dx: o.dx
    });
  }
  function T(h, s, x, y, o = {}) {
    return h.label(s, x, y, { size: o.size || 26, weight: o.weight || 600, color: o.color || C.ink, italic: o.italic, anchor: o.anchor, parent: o.parent });
  }
  function box(h, x, y, w, hh, o = {}) {
    return h.el('rect', { x: x - w / 2, y: y - hh / 2, width: w, height: hh, rx: o.r === undefined ? 18 : o.r, fill: o.fill || 'none',
      stroke: o.stroke || 'none', 'stroke-width': o.sw || 4, 'stroke-dasharray': o.dash || null }, o.parent);
  }
  function ap(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.9 : o.from;
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  // visible between line a (in) and line b (out); returns opacity
  function win(h, a, offA, b, offB) { return h.seg(a, offA || 0, 0.5) * (b === undefined ? 1 : 1 - h.seg(b, offB || 0, 0.45)); }
  function pulse(h, i, off) { return 1 + 0.07 * Math.sin(Math.PI * h.seg(i, off || 0, 0.6, 'lin')); }
  function into(parent, el) { parent.appendChild(el); return el; }
  function tickOn(h, el, cx, cy, kind, r, parent) { const b = h.badge(cx, cy, kind, r); if (parent) parent.appendChild(b); return b; }
  function iconServerSmall(h, cx, cy, sc, parent) {
    const g = h.group(parent);
    for (let k = 0; k < 3; k++) {
      const y = cy - 27 * sc + k * 20 * sc;
      h.el('rect', { x: cx - 30 * sc, y, width: 60 * sc, height: 15 * sc, rx: 6 * sc, fill: C.blue }, g);
      h.el('circle', { cx: cx - 20 * sc, cy: y + 7.5 * sc, r: 3.5 * sc, fill: C.white }, g);
    }
    return g;
  }
  function crossOut(h, x1, y1, x2, y2, parent) { return h.line(`M${x1},${y1} L${x2},${y2}`, { w: 6, color: C.red, parent }); }
  function head(h, cx, cy, label, parent) { return pill(h, cx, cy, 420, 66, label, { size: 32, parent }); }
  function cardPair(h) {
    const L = h.group(), R = h.group();
    h.card(520, 560, 780, 640, { parent: L });
    h.card(1400, 560, 780, 640, { parent: R });
    return { L, R };
  }

  /* the reply document used by the cover and the summary; local origin at the centre */
  function replyDoc(h, cx, cy, sc, lab) {
    const g = h.group(), n = h.el('g', { transform: `translate(${cx},${cy}) scale(${sc})` }, g), r = { g };
    r.card = h.card(0, 0, 580, 440, { parent: n });
    r.head = h.group(n);
    h.el('rect', { x: -260, y: -186, width: 520, height: 52, rx: 14, fill: C.tint2 }, r.head);
    T(h, 'Sure! Here is the JSON you asked for:', 0, -160, { size: 22, parent: r.head });
    r.headRed = h.el('rect', { x: -260, y: -186, width: 520, height: 52, rx: 14, fill: 'none', stroke: C.red, 'stroke-width': 5 }, n);
    r.data = h.group(n);
    h.el('rect', { x: -260, y: -115, width: 520, height: 190, rx: 16, fill: C.tint1, stroke: C.tint2, 'stroke-width': 3 }, r.data);
    r.dataBlue = h.el('rect', { x: -260, y: -115, width: 520, height: 190, rx: 16, fill: 'none', stroke: C.blue, 'stroke-width': 5 }, n);
    r.hl = []; r.rows = []; r.ticks = [];
    [['category', 'billing'], ['priority', '2'], ['needs_human', 'false']].forEach((kv, k) => {
      const y = -65 + 45 * k;
      r.hl.push(h.el('rect', { x: -250, y: y - 20, width: 500, height: 40, rx: 10, fill: C.tint2 }, n));
      const row = h.group(n);
      T(h, kv[0], -235, y, { anchor: 'start', size: 24, parent: row });
      pill(h, 110, y, 150, 36, kv[1], { fill: C.blue, size: 22, parent: row });
      r.rows.push(row);
      r.ticks.push(tickOn(h, null, 225, y, 'ok', 15, n));
    });
    r.note = h.group(n);
    h.el('rect', { x: -260, y: 119, width: 520, height: 52, rx: 14, fill: C.tint1, stroke: C.tint2, 'stroke-width': 3 }, r.note);
    T(h, 'Happy to adjust anything.', 0, 145, { size: 22, parent: r.note });
    r.noteRed = h.el('rect', { x: -260, y: 119, width: 520, height: 52, rx: 14, fill: 'none', stroke: C.red, 'stroke-width': 5 }, n);
    r.jsonP = pill(h, 205, -118, 100, 38, 'JSON', { size: 22, parent: n });
    if (lab) {
      r.lab = T(h, 'Reply', 0, -250, { size: 30, weight: 700, color: C.navy, parent: n });
      r.noteLab = T(h, 'Trailing note', -300, 145, { anchor: 'end', size: 26, color: C.navy, parent: n });
    }
    return r;
  }

  /* ------------------------------------------------------------------ 1 cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.srv = h.server(1500, 560, 170);
      s.srvLab = T(h, 'Importer', 1500, 725, { size: 32, weight: 700, color: C.navy });
      s.ring = box(h, 1500, 570, 215, 240, { stroke: C.red, sw: 6, r: 26 });
      s.bOk = h.badge(1610, 480, 'ok', 26); s.bWarn = h.badge(1610, 480, 'warn', 26); s.bStop = h.badge(1610, 480, 'stop', 26);
      s.path = h.dotted('M900,560 L1380,560', { w: 6 });
      s.mark = h.circle(900, 560, 14, { fill: C.navy });
      s.r = replyDoc(h, 600, 560, 1, true);
      s.person = h.person(1150, 830, 0.7); s.pOk = h.badge(1215, 800, 'ok', 18);
      s.unr = h.group();
      [0, 1, 2].forEach(k => h.doc(1720 + 14 * k, 640 + 20 * k, 90, 70, { parent: s.unr }));
      s.q = tile(h, 960, 955, 920, 72, 'How does the next step know the answer is usable?', { size: 28, fill: C.tint1 });
      s.use = T(h, 'Usable?', 1500, 830, { size: 54, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      const r = s.r;
      ap(h, s.srv, 0, 0.2, 0.6); ap(h, s.srvLab, 0, 0.5, 0.4);
      const pR = h.seg(1, 0, 0.6, 'out');
      h.set(r.g, { o: pR, s: 0.9 + 0.1 * pR, x: 150 * h.seg(11, 0.2, 1.0) - 30 * (1 - pR) });
      h.set(r.lab, { o: pR });
      h.set(r.data, { o: h.seg(2, 0.2, 0.5) });
      r.rows.forEach((row, k) => h.set(row, { o: h.seg(2, 0.3 + 0.35 * k, 0.4) }));
      h.set(r.head, { o: h.seg(7, 0.6, 0.5) });
      h.set(r.dataBlue, { o: h.seg(8, 0.2, 0.5) });
      h.set(r.note, { o: h.seg(9, 0.6, 0.5) });
      h.set(r.noteLab, { o: h.seg(9, 1.2, 0.5) });
      h.set(r.jsonP, { o: h.seg(13, 0.6, 0.4), s: 0.8 + 0.2 * h.seg(13, 0.6, 0.4) });
      r.hl.forEach((e, k) => h.set(e, { o: 0.9 * h.seg(14, 0.3 + 0.6 * k, 0.4) }));
      r.ticks.forEach((e, k) => ap(h, e, 15, 0.1 + 0.35 * k, 0.4, { from: 0.4 }));
      const red = h.seg(12, 0.4, 0.5);
      h.set(r.headRed, { o: red }); h.set(r.noteRed, { o: red });
      // path, marker, importer state
      h.set(s.path, { o: h.seg(3, 0, 0.5) * (1 - 0.6 * h.seg(5, 0, 0.5)) });
      const pm = h.seg(4, 0.2, 1.6, 'inOut'), pt = h.along(s.path, pm);
      h.set(s.mark, { x: pt.x - 900, y: pt.y - 560, o: pm > 0 ? 1 - clamp((pm - 0.85) / 0.15) : 0 });
      h.set(s.bOk, { o: h.seg(3, 0.6, 0.4) * (1 - h.seg(6, 0, 0.3)) });
      h.set(s.bWarn, { o: h.seg(6, 0.1, 0.4) * (1 - h.seg(11, 0.6, 0.3)) });
      h.set(s.bStop, { o: h.seg(11, 0.9, 0.4) });
      h.set(s.ring, { o: h.seg(11, 0.9, 0.5) });
      ap(h, s.person, 10, 0.2, 0.5); ap(h, s.pOk, 10, 0.8, 0.4, { from: 0.4 });
      h.set(s.person, { o: h.seg(10, 0.2, 0.5) * (1 - h.seg(11, 0, 0.4)) });
      h.set(s.pOk, { o: h.seg(10, 0.8, 0.4) * (1 - h.seg(11, 0, 0.4)) });
      ap(h, s.unr, 18, 0.3, 0.5);
      ap(h, s.q, 19, 0.3, 0.6, { dy: 20 });
      ap(h, s.use, 20, 0.2, 0.6, { from: 0.7 });
    }
  };

  /* ------------------------------------------------------------------ 2 agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const ys = [285, 440, 570, 700, 830], hs = [170, 100, 100, 100, 100];
      const txt = ['Define structured output, schema, malformed output', 'Compare JSON in words with structured output', 'Read a schema the next step can check',
        'Handle refused, cut-off or invalid output', 'What a schema checks, what it cannot'];
      s.spine = h.dotted('M190,285 L190,830', { w: 7, color: C.tint3 });
      s.spineLit = h.line('M190,285 L190,830', { w: 7, color: C.blue });
      s.rows = ys.map((y, i) => {
        const g = h.group();
        h.card(960, y, 1640, hs[i], { parent: g });
        const lit = box(h, 960, y, 1640, hs[i], { stroke: C.blue, sw: 5, r: 24, parent: g });
        h.circle(190, y, 34, { fill: C.navy, parent: g });
        T(h, String(i + 1), 190, y, { size: 34, weight: 700, color: C.white, parent: g });
        T(h, txt[i], 270, y - (i === 0 ? 38 : 0), { anchor: 'start', size: 36, parent: g });
        return { g, lit };
      });
      s.pills = ['Structured output', 'Schema', 'Malformed output'].map((t, k) =>
        pill(h, [415, 675, 935][k], 325, [290, 170, 290][k], 50, t, { fill: C.blue, size: 24 }));
      return s;
    },
    update(h, s) {
      h.set(s.spine, { o: h.seg(0, 0, 0.6) });
      h.set(s.spineLit, { o: h.seg(1, 0, 0.5) });
      s.spineLit.style.strokeDasharray = 600; s.spineLit.style.strokeDashoffset = 600 * (1 - h.seg(1, 0, 1.6));
      const at = [2, 4, 6, 8, 9], pu = [null, 5, 7, null, null];
      s.rows.forEach((r, i) => {
        const p = ap(h, r.g, at[i], 0, 0.5, { dx: -30, from: 1 });
        const lit = i === 0 ? h.seg(3, 1.5, 0.4) : pu[i] ? h.seg(pu[i], 0, 0.4) : 0;
        const all = h.seg(10, 0, 0.6);
        h.set(r.lit, { o: Math.max(Math.min(1, lit) * (1 - h.seg(at[i] + 2, 0, 0.5) * 0.7), all) });
      });
      s.pills.forEach((p, k) => ap(h, p, 3, 0.2 + 0.6 * k, 0.4, { dy: 14 }));
    }
  };

  /* ------------------------------------------------------------------ 3 definition */
  function fdoc(h, cx, cy, rows, o = {}) {
    const g = h.group();
    h.card(cx, cy, 380, 320, { parent: g });
    const r = { g, rows: [] };
    h.el('rect', { x: cx - 160, y: cy - 134, width: 320, height: 22, rx: 11, fill: C.tint2 }, g);
    rows.forEach((kv, k) => {
      const y = cy - 60 + 62 * k, row = h.group(g);
      if (kv) {
        T(h, kv[0], cx - 165, y, { anchor: 'start', size: 24, parent: row });
        if (o.form) {
          pill(h, cx + 90, y, 110, 34, kv[1], { fill: C.tint2, color: C.ink, size: 22, parent: row });
          T(h, '*', cx + 168, y + 8, { size: 44, weight: 700, color: C.navy, parent: row });
        } else pill(h, cx + 100, y, 130, 36, kv[1], { fill: o.bad === k ? C.white : C.blue, color: o.bad === k ? C.red : C.white, stroke: o.bad === k ? C.red : C.blue, size: 22, parent: row });
      } else {
        h.el('rect', { x: cx - 165, y: y - 22, width: 330, height: 44, rx: 12, fill: 'none', stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '8 8' }, row);
      }
      r.rows.push(row);
    });
    return r;
  }
  SCENES.s03 = {
    build(h) {
      const s = {}, X = [340, 960, 1580];
      s.slots = X.map(x => box(h, x, 470, 440, 400, { stroke: C.tint3, sw: 4, dash: '10 12', r: 26 }));
      s.A = fdoc(h, X[0], 470, [['category', 'billing'], ['priority', '2'], ['needs_human', 'false']]);
      s.aTick = h.badge(520, 330, 'ok', 22);
      s.imp = h.group(); iconServerSmall(h, 600, 330, 0.8, s.imp); T(h, 'Importer', 600, 385, { size: 22, parent: s.imp });
      s.impTick = h.badge(640, 312, 'ok', 14);
      s.B = fdoc(h, X[1], 470, [['category', 'text'], ['priority', 'number'], ['needs_human', 'yes/no']], { form: true });
      s.C = fdoc(h, X[2], 470, [['category', 'billing'], ['priority', 'urgent'], null], { bad: 1 });
      s.cBr = h.circle(1745, 590, 14, { fill: 'none', stroke: C.red, sw: 4 });
      s.cRing = h.el('rect', { x: 1603, y: 447, width: 154, height: 50, rx: 25, fill: 'none', stroke: C.red, 'stroke-width': 5 });
      s.cLine = h.dotted('M1390,470 L1230,470', { w: 5, color: C.blue });
      s.pills = ['Structured output', 'Schema', 'Malformed output'].map((t, k) => pill(h, X[k], 740, 400, 66, t, { size: 32 }));
      s.defs = ['Data in a known shape', 'Fields, types, required marks', 'Fails the expected shape'].map((t, k) => T(h, t, X[k], 820, { size: 26, color: C.navy }));
      s.bubble = h.group();
      h.card(180, 350, 130, 56, { r: 28, parent: s.bubble });
      [0, 1, 2].forEach(k => h.circle(150 + 30 * k, 350, 7, { fill: C.tint3, parent: s.bubble }));
      return s;
    },
    update(h, s) {
      const X = [340, 960, 1580];
      s.slots.forEach((e, k) => h.set(e, { o: h.seg(0, 0.1 + 0.25 * k, 0.5) * (1 - 0.7 * h.seg([2, 6, 10][k], 0, 0.4)) }));
      ap(h, s.A.g, 2, 0.2, 0.6);
      s.A.rows.forEach((r, k) => h.set(r, { o: h.seg(2, 0.3 + 0.3 * k, 0.4) }));
      ap(h, s.aTick, 3, 0.2, 0.4, { from: 0.4 });
      ap(h, s.imp, 4, 0.2, 0.5); ap(h, s.impTick, 4, 0.8, 0.4, { from: 0.4 });
      // B
      ap(h, s.B.g, 8, 0.4, 0.6);
      s.B.rows.forEach((r, k) => h.set(r, { o: h.seg(9, 0.5 + 0.5 * k, 0.4) }));
      // C
      ap(h, s.C.g, 12, 0.2, 0.6);
      h.set(s.cBr, { o: h.seg(12, 1.4, 0.4) });
      h.set(s.cRing, { o: h.seg(14, 0.1, 0.4) });
      s.C.rows.forEach((r, k) => h.set(r, { o: k === 2 ? h.seg(13, 0.1, 0.4) : h.seg(12, 0.3 + 0.3 * k, 0.4) }));
      // pills and definitions
      ap(h, s.pills[0], 5, 0.5, 0.5); h.set(s.defs[0], { o: h.seg(7, 0, 0.5) });
      ap(h, s.pills[1], 11, 0.3, 0.5); h.set(s.defs[1], { o: h.seg(11, 1.0, 0.5) });
      ap(h, s.pills[2], 15, 0.3, 0.5); h.set(s.defs[2], { o: h.seg(16, 0, 0.5) });
      h.set(s.cLine, { o: h.seg(16, 0.5, 0.5) * (1 - h.seg(18, 0, 0.4)) });
      // dim B and C at the end
      const d = h.seg(18, 0, 0.6);
      [s.B.g, s.C.g, s.pills[1], s.pills[2]].forEach((e, k) => {
        const base = k === 0 ? ap(h, s.B.g, 8, 0.4, 0.6) : k === 1 ? ap(h, s.C.g, 12, 0.2, 0.6) : k === 2 ? h.seg(11, 0.3, 0.5, 'out') : h.seg(15, 0.3, 0.5, 'out');
        h.set(e, { o: base * (1 - 0.65 * d), s: 0.9 + 0.1 * base });
      });
      h.set(s.defs[1], { o: h.seg(11, 1.0, 0.5) * (1 - 0.65 * d) });
      h.set(s.defs[2], { o: h.seg(16, 0, 0.5) * (1 - 0.65 * d) });
      ap(h, s.bubble, 19, 0.2, 0.5, { from: 0.6 });
    }
  };

  /* ------------------------------------------------------------------ 4 comparison */
  SCENES.s04 = {
    build(h) {
      const s = {}, P = cardPair(h);
      s.L = P.L; s.R = P.R;
      s.lh = head(h, 520, 320, 'Asking in words');
      s.rh = head(h, 1400, 320, 'Structured output');
      s.req = docCard(h, 520, 430, 420, 72, 'Email request', { size: 28 });
      s.arr = h.arrow(520, 475, 520, 545, { w: 8 });
      s.docs = [0, 1, 2, 3].map(k => {
        const g = h.group(), x = 255 + 170 * k;
        h.doc(x, 620, 140, 104, { parent: g });
        if (k === 0) tickOn(h, null, x + 62, 575, 'ok', 20, g);
        if (k === 1) h.el('rect', { x: x - 56, y: 650, width: 112, height: 18, rx: 6, fill: C.yellow }, g);
        if (k === 2) h.el('rect', { x: x - 56, y: 628, width: 112, height: 18, rx: 6, fill: 'none', stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': '6 6' }, g);
        if (k === 3) T(h, 'twenty', x, 650, { size: 22, color: C.red, parent: g });
        if (k > 0) T(h, ['', 'A note', 'No field', 'Words'][k], x, 705, { size: 22, color: C.grey, parent: g });
        return g;
      });
      s.warn = h.badge(827, 575, 'warn', 20);
      s.imp = h.group(); iconServerSmall(h, 440, 810, 0.9, s.imp); T(h, 'Importer', 570, 810, { size: 26, parent: s.imp });
      s.impStop = h.badge(474, 784, 'stop', 18);
      // right card
      s.form = h.group();
      h.card(1400, 495, 460, 250, { fill: C.tint1, parent: s.form });
      T(h, 'Vendor', 1215, 430, { anchor: 'start', size: 24, parent: s.form });
      h.el('rect', { x: 1330, y: 408, width: 255, height: 44, rx: 10, fill: C.white, stroke: C.tint2, 'stroke-width': 2 }, s.form);
      T(h, 'Total', 1215, 510, { anchor: 'start', size: 24, parent: s.form });
      h.el('rect', { x: 1330, y: 488, width: 255, height: 44, rx: 10, fill: C.white, stroke: C.blue, 'stroke-width': 3 }, s.form);
      s.formLab = T(h, 'Locked form', 1405, 585, { size: 26, weight: 700, color: C.navy });
      s.word = T(h, 'twenty', 1457, 510, { size: 24, color: C.red });
      s.wordStrike = crossOut(h, 1407, 510, 1507, 510);
      s.num = T(h, 'number only', 1457, 510, { size: 22, color: C.grey });
      s.stop = h.badge(1585, 510, 'stop', 22);
      s.lock = h.group();
      h.el('rect', { x: 1262, y: 575, width: 40, height: 32, rx: 8, fill: C.navy }, s.lock);
      h.el('path', { d: 'M1271,575 V565 A11,11 0 0 1 1293,565 V575', fill: 'none', stroke: C.navy, 'stroke-width': 6 }, s.lock);
      s.chip = pill(h, 1250, 715, 200, 54, 'Schema', { fill: C.blue, size: 26 });
      s.chipLine = h.dotted('M1300,690 L1370,628', { w: 5, color: C.blue });
      s.bad = h.group(); h.doc(1560, 715, 130, 96, { parent: s.bad }); s.badX = crossOut(h, 1510, 672, 1610, 758, s.bad);
      s.q = h.group(); h.circle(960, 560, 38, { fill: C.navy, parent: s.q }); T(h, '?', 960, 562, { size: 48, weight: 700, color: C.white, parent: s.q });
      s.join = h.line('M910,560 L1010,560', { w: 6 });
      s.tJ = pill(h, 1180, 835, 230, 56, 'JSON mode', { fill: C.tint2, color: C.ink, stroke: C.tint3, size: 26 });
      s.tJw = h.badge(1285, 812, 'warn', 20);
      s.tS = pill(h, 1560, 835, 330, 56, 'Structured Outputs', { size: 26 });
      s.tSok = h.badge(1715, 812, 'ok', 20);
      return s;
    },
    update(h, s) {
      ap(h, s.L, 0, 0, 0.5, { from: 1 }); ap(h, s.lh, 0, 0.2, 0.5);
      ap(h, s.req, 1, 0.3, 0.5); ap(h, s.arr, 2, 0.6, 0.4, { from: 1, dy: -10 });
      ap(h, s.docs[0], 3, 0.3, 0.5, { dy: 14 });
      s.docs.forEach((d, k) => { if (k) ap(h, d, 4, 0.3 + 0.8 * (k - 1), 0.5, { dy: 14 }); });
      ap(h, s.imp, 5, 0.2, 0.5); ap(h, s.impStop, 5, 0.8, 0.4, { from: 0.4 });
      ap(h, s.warn, 6, 0.4, 0.4, { from: 0.4 });
      ap(h, s.R, 7, 0, 0.5, { from: 1 }); ap(h, s.rh, 7, 0.2, 0.5);
      ap(h, s.form, 7, 0.5, 0.6); ap(h, s.formLab, 7, 0.9, 0.4);
      const wp = h.seg(8, 0.2, 0.8, 'lin');
      h.set(s.word, { o: (wp > 0 ? 1 : 0) * (1 - h.seg(9, 0.2, 0.4)) });
      h.set(s.wordStrike, { o: h.seg(9, 0, 0.4) * (1 - h.seg(9, 0.6, 0.3)) });
      h.set(s.stop, { o: h.seg(8, 0.8, 0.3) * (1 - h.seg(9, 0.6, 0.3)) });
      h.set(s.num, { o: h.seg(9, 0.6, 0.5) });
      ap(h, s.lock, 10, 0.3, 0.5, { from: 0.4 });
      ap(h, s.chip, 11, 0.2, 0.5); h.set(s.chipLine, { o: h.seg(11, 0.7, 0.5) });
      ap(h, s.bad, 12, 0.2, 0.5); h.set(s.badX, { o: h.seg(12, 0.9, 0.4) });
      ap(h, s.q, 13, 0.1, 0.4, { from: 0.4 });
      h.set(s.q, { o: h.seg(13, 0.1, 0.4) * (1 - h.seg(14, 0.6, 0.4)) });
      h.set(s.join, { o: h.seg(14, 0.6, 0.5) });
      ap(h, s.tJ, 15, 0.4, 0.5); ap(h, s.tJw, 16, 0.2, 0.4, { from: 0.4 });
      ap(h, s.tS, 17, 0.3, 0.5); ap(h, s.tSok, 18, 0.3, 0.4, { from: 0.4 });
      h.set(s.tSok, { o: h.seg(18, 0.3, 0.4) });
      h.set(s.tJ, { o: h.seg(15, 0.4, 0.5) * (1 - 0.5 * h.seg(18, 0, 0.4)) });
      h.set(s.tJw, { o: h.seg(16, 0.2, 0.4) * (1 - 0.5 * h.seg(18, 0, 0.4)) });
    }
  };
  function docCard(h, cx, cy, w, hh, s, o = {}) {
    const g = h.group(o.parent);
    h.card(cx, cy, w, hh, { r: 16, fill: o.fill, stroke: o.stroke, shadow: o.shadow, parent: g });
    h.el('rect', { x: cx - w / 2 + 16, y: cy - hh / 2 + 16, width: 10, height: hh - 32, rx: 5, fill: o.accent || C.blue }, g);
    h.label(s, cx + 14, cy, { size: o.size || 26, weight: 600, color: o.color || C.ink, parent: g });
    return g;
  }

  /* ------------------------------------------------------------------ 5 excerpt */
  SCENES.s05 = {
    build(h) {
      const s = {};
      const X0 = 150, Y0 = 296, LH = 46;
      const code = [
        [0, 'class Triage(BaseModel):'], [1, 'category: str'], [1, 'priority: int'], [1, 'needs_human: bool'], null,
        [0, 'def triage(ticket):'], [1, 'try:'], [2, 'r = client.messages.parse(model="claude-haiku-5-5",'],
        [4, 'messages=ticket, output_format=Triage)'], [1, 'except Exception:'], [2, 'return None'],
        [1, 'if not 1 <= r.parsed_output.priority <= 4:'], [2, 'return None'], [1, 'return r.parsed_output']];
      s.panel = h.card(620, 600, 1000, 720, { r: 26, fill: C.tint1 });
      const grp = [[0, 3], [5, 8], [9, 10], [11, 12], [13, 13]];
      s.hl = grp.map(g => box(h, 620, Y0 + LH * ((g[0] + g[1]) / 2), 960, LH * (g[1] - g[0] + 1) + 6, { fill: C.tint2, r: 12 }));
      s.lines = [];
      code.forEach((c, i) => { if (c) s.lines.push(T(h, c[1], X0 + 40 * c[0], Y0 + LH * i, { anchor: 'start', size: 25, weight: 500 })); });
      s.co = [['The contract', 330], ['The model fills it', 500], ['Our own check', 690], ['Hand to a person', 850]].map(c => tile(h, 1500, c[1], 560, 96, c[0], { size: 32, fill: C.white }));
      s.pyd = pill(h, 1500, 420, 260, 50, 'Pydantic', { fill: C.blue, size: 26 });
      s.chip = pill(h, 1000, 300, 190, 46, 'Schema', { fill: C.blue, size: 24 });
      s.q = h.badge(1085, 600, 'warn', 26);
      s.lim = T(h, '1 to 4', 760, Y0 + LH * 2, { anchor: 'start', size: 24, color: C.grey });
      s.limX = h.badge(880, Y0 + LH * 2, 'stop', 18);
      s.tags = ['Refusal', 'Cut off', 'Bad value'].map((t, k) => pill(h, 1010 + 0 * k, 0, 190, 38, t, { fill: C.tint3, color: C.ink, size: 22 }));
      s.tick = h.badge(1085, Y0 + LH * 11, 'ok', 22);
      s.person = h.person(1500, 952, 0.5);
      s.mon = T(h, 'Note: Model IDs change; this one comes from a single source.', 960, 992, { size: 22, weight: 500, color: C.blue, italic: true });
      return s;
    },
    update(h, s) {
      const Y0 = 296, LH = 46;
      ap(h, s.panel, 0, 0, 0.6, { from: 0.96 });
      h.set(s.mon, { o: h.seg(0, 0.2, 0.5) });
      s.lines.forEach((l, i) => ap(h, l, 0, 0.4 + 0.04 * i, 0.4, { from: 1, max: 0.9 }));
      // highlight windows: group k visible from its first line until the next group starts
      const first = [1, 6, 12, 9, 14], last = [5, 8, 11, 13, 15];
      const hv = [
        h.seg(1, 0, 0.4) * (1 - h.seg(6, 0, 0.4)),
        h.seg(6, 0, 0.4) * (1 - h.seg(9, 0, 0.4)),
        h.seg(12, 0, 0.4) * (1 - h.seg(15, 0, 0.4)) * 0 + h.seg(14, 0, 0.4) * (1 - h.seg(15, 0, 0.4)),
        h.seg(9, 0, 0.4) * (1 - h.seg(12, 0, 0.4)),
        h.seg(15, 0, 0.4)];
      s.hl.forEach((e, k) => h.set(e, { o: hv[k] }));
      // callouts: contract(1..5), fills (6..8), check (9..11), hand (14..17)
      const co = [[1, 6], [6, 9], [9, 14], [14, 18]];
      s.co.forEach((c, k) => {
        const inP = h.seg(co[k][0], 0.2, 0.5), out = co[k][1] < 18 ? h.seg(co[k][1], 0, 0.5) : 0;
        h.set(c, { o: inP * (1 - 0.6 * out), s: (0.92 + 0.08 * inP) * (k === 3 ? pulse(h, 15, 0.3) : 1), x: 30 * (1 - inP) });
      });
      ap(h, s.pyd, 4, 0.6, 0.4);
      h.set(s.pyd, { o: h.seg(4, 0.6, 0.4) * (1 - h.seg(6, 0, 0.4)) });
      const cp = h.seg(5, 0.4, 1.6, 'inOut');
      h.set(s.chip, { o: h.seg(5, 0.2, 0.4) * (1 - h.seg(7, 1.0, 0.4)), y: 190 * cp, x: -60 * cp });
      h.set(s.q, { o: h.seg(8, 0.2, 0.4) * (1 - h.seg(11, 0, 0.4)), s: 0.8 + 0.2 * h.seg(8, 0.2, 0.4) });
      h.set(s.lim, { o: h.seg(10, 0, 0.5) }); h.set(s.limX, { o: h.seg(10, 0.7, 0.4) });
      h.set(s.tick, { o: h.seg(11, 0.4, 0.4), s: 0.6 + 0.4 * h.seg(11, 0.4, 0.4) });
      s.tags.forEach((t, k) => {
        const p = h.seg(13, 0.2 + 0.6 * k, 0.5);
        h.set(t, { o: p * (1 - h.seg(14, 0.5, 0.4)), y: Y0 + LH * (9 + 1.5 * k), x: 0 });
      });
      ap(h, s.person, 16, 0.2, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 6 comparison */
  SCENES.s06 = {
    build(h) {
      const s = {}, P = cardPair(h);
      s.L = P.L; s.R = P.R;
      s.lh = head(h, 520, 320, 'Removed'); s.rh = head(h, 1400, 320, 'Still ours');
      s.rows = ['Invalid syntax', 'Missing fields', 'Wrong types'].map((t, k) => {
        const g = h.group(); tile(h, 520, 440 + 100 * k, 560, 76, t, { size: 30, parent: g, fill: C.tint1, shadow: false });
        return { g, x: crossOut(h, 300, 440 + 100 * k, 740, 440 + 100 * k, g) };
      });
      s.bd = h.group(); h.doc(420, 800, 130, 100, { parent: s.bd });
      s.marks = [0, 1, 2].map(k => ({ r: h.badge(560 + 70 * k, 800, 'stop', 20), g: h.badge(560 + 70 * k, 800, 'ok', 20) }));
      // right, phase 1
      s.min = tile(h, 1400, 440, 560, 76, 'Minimum value', { size: 30, fill: C.tint1, shadow: false });
      s.chip = pill(h, 1210, 580, 190, 54, 'Schema', { fill: C.blue, size: 26 });
      s.tag = pill(h, 1210, 525, 150, 36, 'minimum', { fill: C.navy, size: 22 });
      s.arrow = h.arrow(1500, 580, 1595, 580, { w: 8 });
      s.bot = h.bot(1660, 585, 0.6);
      s.note = tile(h, 1290, 710, 440, 66, 'Note in description', { size: 26, fill: C.white });
      s.orig = tile(h, 1650, 710, 260, 66, 'Original schema', { size: 24, fill: C.white });
      s.origTick = h.badge(1760, 685, 'ok', 20);
      s.qm = h.badge(1500, 690, 'warn', 22);
      s.code = pill(h, 1250, 850, 250, 56, 'Our code', { size: 28 });
      s.rc = pill(h, 1560, 850, 290, 56, 'Range check', { fill: C.blue, size: 26 });
      s.codeTick = h.badge(1730, 830, 'ok', 20);
      // right, phase 2: lead
      s.lead = h.group(); h.card(1400, 600, 520, 330, { fill: C.tint1, parent: s.lead });
      s.fields = ['company', 'budget band', 'next step'].map((t, k) => {
        const g = h.group(); T(h, t, 1170, 500 + 85 * k, { anchor: 'start', size: 26, parent: g });
        if (k < 2) pill(h, 1560, 500 + 85 * k, 170, 38, k ? 'mid' : 'Acme', { fill: C.blue, size: 22, parent: g });
        else h.el('rect', { x: 1475, y: 500 + 170 - 20, width: 170, height: 40, rx: 10, fill: 'none', stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': '8 8' }, g);
        return g;
      });
      s.leadStop = h.badge(1650, 440, 'stop', 26);
      s.leadLab = T(h, 'Sales lead', 1400, 800, { size: 26, color: C.navy, weight: 700 });
      s.join = h.line('M910,560 L1010,560', { w: 6 });
      return s;
    },
    update(h, s) {
      ap(h, s.L, 0, 0, 0.5, { from: 1 }); ap(h, s.R, 0, 0.1, 0.5, { from: 1 });
      ap(h, s.lh, 0, 0.3, 0.5); ap(h, s.rh, 0, 0.4, 0.5);
      s.rows.forEach((r, k) => {
        const i = k === 0 ? 2 : 3, off = k === 0 ? 0.2 : 0.3 + 1.0 * (k - 1);
        ap(h, r.g, i, off, 0.5, { dx: -20 });
        h.set(r.x, { o: h.seg(i, off + 0.8, 0.4) });
      });
      ap(h, s.bd, 4, 0.2, 0.5);
      s.marks.forEach((m, k) => {
        h.set(m.r, { o: h.seg(4, 0.5 + 0.3 * k, 0.3) * (1 - h.seg(5, 0.2 + 0.3 * k, 0.3)) });
        h.set(m.g, { o: h.seg(5, 0.2 + 0.3 * k, 0.3) });
      });
      // right phase 1 from line 6 to 13, cleared at 14
      const ph1 = 1 - h.seg(14, 0, 0.5);
      ap(h, s.min, 6, 0.3, 0.5); h.set(s.min, { o: h.seg(6, 0.3, 0.5) * ph1 });
      h.set(s.chip, { o: h.seg(7, 0.2, 0.5) * ph1 * (1 - h.seg(9, 0.8, 0.4) * 0.0) });
      h.set(s.tag, { o: h.seg(7, 0.6, 0.4) * (1 - h.seg(8, 0.4, 0.5)) * ph1, y: -40 * h.seg(8, 0.4, 0.5) });
      h.set(s.arrow, { o: h.seg(7, 0.6, 0.4) * ph1 }); h.set(s.bot, { o: h.seg(7, 0.8, 0.4) * ph1 });
      h.set(s.chip, { o: h.seg(7, 0.2, 0.5) * ph1, x: 170 * h.seg(8, 0.2, 0.8) });
      h.set(s.note, { o: h.seg(9, 0.6, 0.5) * ph1 }); h.set(s.orig, { o: h.seg(10, 0.2, 0.5) * ph1 });
      h.set(s.origTick, { o: h.seg(10, 0.8, 0.4) * ph1 });
      h.set(s.qm, { o: h.seg(11, 0.2, 0.4) * (1 - h.seg(12, 0.6, 0.4)) * ph1 });
      h.set(s.code, { o: h.seg(12, 0.6, 0.5) * ph1 }); h.set(s.rc, { o: h.seg(13, 0.1, 0.5) * ph1 });
      h.set(s.codeTick, { o: h.seg(13, 0.6, 0.4) * ph1 });
      // phase 2
      h.set(s.lead, { o: h.seg(15, 0.2, 0.5) });
      s.fields.forEach((f, k) => h.set(f, { o: h.seg(15, 0.6 + 0.4 * k, 0.4) }));
      h.set(s.leadStop, { o: h.seg(17, 0.2, 0.4) }); h.set(s.leadLab, { o: h.seg(16, 0.2, 0.4) });
      h.set(s.join, { o: h.seg(14, 0.4, 0.5) });
      h.set(s.L, { o: 1 - 0.0 * h.seg(14, 0, 0.3) });
    }
  };

  /* ------------------------------------------------------------------ 7 process */
  function mini(h, cx, cy, sc, kind, parent) {
    const g = h.group(parent), n = h.el('g', { transform: `translate(${cx},${cy}) scale(${sc})` }, g);
    h.card(0, 0, 300, 240, { parent: n });
    if (kind === 0) {
      h.el('rect', { x: -130, y: -100, width: 260, height: 40, rx: 12, fill: C.red }, n);
      h.el('rect', { x: -130, y: -30, width: 260, height: 100, rx: 14, fill: 'none', stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '8 8' }, n);
    } else {
      h.el('rect', { x: -130, y: -100, width: 260, height: 190, rx: 14, fill: C.tint1 }, n);
      const keys = ['category', 'priority', 'needs_human'];
      keys.forEach((k, i) => {
        const y = -60 + 52 * i;
        if (kind === 1 && i === 2) { h.el('rect', { x: -110, y: y - 14, width: 90, height: 28, rx: 8, fill: C.tint3, opacity: 0.5 }, n); }
        else T(h, k, -115, y, { anchor: 'start', size: 24, parent: n });
        if (kind === 2 && i === 1) pill(h, 70, y, 70, 38, '7', { fill: C.white, color: C.red, stroke: C.red, size: 26, parent: n });
        else if (!(kind === 1 && i === 2)) pill(h, 70, y, 70, 38, i === 0 ? 'bill' : i === 1 ? '2' : 'no', { fill: C.blue, size: 22, parent: n });
      });
    }
    return g;
  }
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.path = h.dotted('M480,500 L960,500', { w: 6, color: C.tint3 });
      s.path2 = h.dotted('M1250,500 L1440,500', { w: 6, color: C.tint3 });
      s.router = h.server(1100, 500, 170); s.routerLab = T(h, 'Router', 1100, 650, { size: 30, weight: 700, color: C.navy });
      s.ourCode = box(h, 1100, 520, 290, 300, { stroke: C.blue, sw: 4, dash: '10 10', r: 28 });
      s.ourLab = pill(h, 1100, 360, 150, 40, 'Our code', { fill: C.blue, size: 22 });
      s.docs = [0, 1, 2].map(k => mini(h, 300, 480, 1, k));
      s.dl = ['Refused', 'Cut off', 'Invalid'].map(t => T(h, t, 300, 640, { size: 34, weight: 700, color: C.navy }));
      s.sep = pill(h, 300, 330, 190, 40, 'Separate item', { fill: C.tint3, color: C.ink, size: 22 });
      s.gap = h.el('rect', { x: 395, y: 390, width: 28, height: 40, rx: 8, fill: 'none', stroke: C.red, 'stroke-width': 4, 'stroke-dasharray': '6 6' });
      s.scale = h.group();
      h.line('M180,712 L420,712', { w: 6, color: C.tint3, parent: s.scale });
      [1, 2, 3, 4].forEach((n, k) => T(h, String(n), 205 + 60 * k, 745, { size: 22, color: C.grey, parent: s.scale }));
      s.seven = h.circle(470, 712, 16, { fill: 'none', stroke: C.red, sw: 4, parent: s.scale });
      T(h, '7', 470, 745, { size: 22, color: C.red, parent: s.scale });
      s.tick = h.badge(470, 330, 'ok', 20);
      // retry and person
      s.person = pill(h, 1600, 500, 330, 80, 'Hand to a person', { size: 28 });
      s.pTick = h.badge(1750, 455, 'ok', 22);
      s.ring = h.circle(1100, 250, 34, { fill: 'none', stroke: C.blue, sw: 5 });
      s.dot = h.circle(1100, 216, 9, { fill: C.navy });
      s.retry = T(h, 'Retry once', 1100, 310, { size: 26, weight: 700, color: C.navy });
      s.minis = [0, 1, 2].map(k => mini(h, 250 + 210 * k, 880, 0.42, k));
      s.minLab = ['Refused', 'Cut off', 'Invalid'].map((t, k) => T(h, t, 250 + 210 * k, 955, { size: 22, color: C.grey }));
      s.inf = h.group();
      h.el('path', { d: 'M1500,900 C1450,840 1380,840 1380,900 C1380,960 1450,960 1500,900 C1550,840 1620,840 1620,900 C1620,960 1550,960 1500,900 Z', fill: 'none', stroke: C.tint3, 'stroke-width': 8 }, s.inf);
      s.infX = h.badge(1500, 900, 'stop', 24);
      return s;
    },
    update(h, s) {
      ap(h, s.router, 0, 0.2, 0.6); ap(h, s.routerLab, 0, 0.5, 0.4);
      h.set(s.path, { o: h.seg(1, 0, 0.5) * (1 - h.seg(16, 0, 0.4)) });
      h.set(s.ourCode, { o: h.seg(3, 0, 0.5) }); h.set(s.ourLab, { o: h.seg(3, 0.2, 0.5) });
      // three documents in turn
      const win0 = [4, 9, 12], end = [9, 12, 16];
      s.docs.forEach((d, k) => {
        const inP = h.seg(win0[k], k ? 0.5 : 0, 0.7, 'out'), out = h.seg(end[k], 0, 0.3);
        h.set(d, { o: inP * (1 - out), x: -80 * (1 - inP) + 0 });
        h.set(s.dl[k], { o: inP * (1 - out) });
      });
      h.set(s.sep, { o: h.seg(6, 0.2, 0.4) * (1 - h.seg(9, 0, 0.4)) });
      h.set(s.gap, { o: h.seg(10, 0.5, 0.4) * (1 - h.seg(12, 0, 0.4)) });
      h.set(s.scale, { o: h.seg(15, 0, 0.5) * (1 - h.seg(16, 0, 0.5)) });
      h.set(s.tick, { o: h.seg(13, 0.4, 0.4) * (1 - h.seg(16, 0, 0.4)) });
      // minis and retry
      s.minis.forEach((m, k) => ap(h, m, 16, 0.2 + 0.3 * k, 0.4));
      s.minLab.forEach((m, k) => ap(h, m, 16, 0.4 + 0.3 * k, 0.4));
      ap(h, s.person, 17, 0.2, 0.6, { dx: 30 }); h.set(s.path2, { o: h.seg(17, 0.2, 0.5) });
      h.set(s.ring, { o: h.seg(18, 0, 0.4) }); h.set(s.retry, { o: h.seg(18, 0.2, 0.4) });
      const a = 2 * Math.PI * h.seg(18, 0.2, 1.4, 'inOut');
      h.set(s.dot, { o: h.seg(18, 0, 0.4), x: 34 * Math.sin(a), y: 34 - 34 * Math.cos(a) });
      s.minis.forEach((m, k) => {
        const p = h.seg(19, 0.2 + 0.6 * k, 1.4, 'inOut'), o1 = h.seg(16, 0.2 + 0.3 * k, 0.4);
        h.set(m, { o: o1 * (1 - clamp((p - 0.3) / 0.25)), x: (1500 - (250 + 210 * k)) * p * 0.8, y: -380 * p });
      });
      s.minLab.forEach((m, k) => h.set(m, { o: h.seg(16, 0.4 + 0.3 * k, 0.4) * (1 - h.seg(19, 0, 0.4)) }));
      ap(h, s.inf, 20, 0.2, 0.5); h.set(s.infX, { o: h.seg(20, 0.8, 0.4) });
      h.set(s.inf, { o: h.seg(20, 0.2, 0.5) * (1 - h.seg(21, 0.4, 0.4)) });
      h.set(s.infX, { o: h.seg(20, 0.8, 0.4) * (1 - h.seg(21, 0.4, 0.4)) });
      h.set(s.pTick, { o: h.seg(21, 0.2, 0.4) });
    }
  };

  /* ------------------------------------------------------------------ 8 process */
  SCENES.s08 = {
    build(h) {
      const s = {};
      s.pdfs = h.group(); [0, 1, 2].forEach(k => h.doc(230 + 16 * k, 470 + 14 * k, 130, 100, { parent: s.pdfs }));
      s.pdfLab = T(h, 'PDFs', 245, 590, { size: 30, weight: 700, color: C.navy });
      s.logs = h.group(); [0, 1, 2].forEach(k => tile(h, 230, 440 + 56 * k, 190, 44, 'log line', { size: 22, shadow: false, fill: C.tint1, parent: s.logs }));
      s.logLab = T(h, 'Log lines', 230, 620, { size: 30, weight: 700, color: C.navy });
      s.bot = h.bot(560, 510, 0.8); s.botLab = T(h, 'Model', 560, 610, { size: 28, color: C.navy, weight: 700 });
      s.path = h.dotted('M330,520 L512,520 M608,520 L732,520 M1128,520 L1280,520', { w: 6, color: C.tint3 });
      s.rows = h.group();
      ['supplier', 'date', 'total'].forEach((t, k) => tile(h, 800 + 130 * k, 430, 124, 46, t, { size: 22, weight: 700, fill: C.tint2, shadow: false, parent: s.rows }));
      [0, 1, 2].forEach(r => [0, 1, 2].forEach(k => h.el('rect', { x: 800 + 130 * k - 62, y: 470 + 50 * r, width: 124, height: 40, rx: 10, fill: C.tint1 }, s.rows)));
      s.rowsLab = T(h, 'Schema rows', 930, 650, { size: 28, weight: 700, color: C.navy });
      s.bad = [h.el('rect', { x: 800 - 62, y: 520, width: 380, height: 40, rx: 10, fill: 'none', stroke: C.red, 'stroke-width': 5 }),
      h.el('rect', { x: 800 - 62, y: 570, width: 380, height: 40, rx: 10, fill: 'none', stroke: C.red, 'stroke-width': 5 })];
      s.rec = tile(h, 930, 520, 380, 66, 'Incident record', { size: 28, fill: C.tint2 });
      s.val = h.server(1370, 520, 170); s.valLab = T(h, 'Validator', 1370, 665, { size: 30, weight: 700, color: C.navy });
      s.valTick = h.badge(1470, 470, 'ok', 22);
      s.clean = tile(h, 1680, 380, 220, 70, 'Clean rows', { size: 26, stroke: C.green, sw: 4 });
      s.wh = h.group(); h.el('rect', { x: 1630, y: 350, width: 100, height: 90, rx: 20, fill: C.blue }, s.wh); T(h, 'Warehouse', 1680, 470, { size: 24, parent: s.wh });
      s.queue = h.group(); [0, 1].forEach(k => h.doc(1660 + 14 * k, 640 + 14 * k, 110, 80, { parent: s.queue }));
      s.queueLab = T(h, 'Review queue', 1680, 745, { size: 28, weight: 700, color: C.navy });
      s.person = h.person(1790, 650, 0.45);
      s.schemaX = h.group(); pill(h, 1100, 330, 230, 44, 'Schema limit', { fill: C.tint3, color: C.ink, size: 24, parent: s.schemaX }); s.sx = h.badge(1235, 330, 'stop', 20); s.schemaX.appendChild(s.sx);
      s.chips = ['Native structured output', 'Tool call', 'Prompt-only JSON'].map((t, k) => pill(h, [380, 900, 1380][k], 910, [480, 300, 380][k], 60, t, { fill: C.blue, size: 26 }));
      s.cl = [380, 900, 1380].map(x => h.dotted(`M${x},880 L${1370 + (x - 900) / 20},720`, { w: 4, color: C.tint3 }));
      return s;
    },
    update(h, s) {
      const dim = 1 - 0.7 * h.seg(17, 0, 0.5);
      const ph2 = h.seg(12, 0.2, 0.5), ph1out = ph2;
      ap(h, s.pdfs, 0, 0.3, 0.5); h.set(s.pdfs, { o: h.seg(0, 0.3, 0.5) * (1 - ph1out) * dim });
      h.set(s.pdfLab, { o: h.seg(0, 0.5, 0.5) * (1 - ph1out) * dim });
      h.set(s.logs, { o: ph2 * dim }); h.set(s.logLab, { o: ph2 * dim });
      h.set(s.bot, { o: h.seg(2, 0.2, 0.5) * dim }); h.set(s.botLab, { o: h.seg(2, 0.4, 0.4) * dim });
      h.set(s.path, { o: h.seg(2, 0.6, 0.5) * dim });
      h.set(s.rows, { o: h.seg(4, 0.3, 0.5) * (1 - h.seg(13, 0, 0.4)) * dim });
      h.set(s.rowsLab, { o: h.seg(4, 0.5, 0.5) * (1 - h.seg(13, 0, 0.4)) * dim });
      h.set(s.val, { o: h.seg(6, 0.2, 0.5) * dim }); h.set(s.valLab, { o: h.seg(6, 0.4, 0.4) * dim });
      h.set(s.clean, { o: h.seg(7, 0.3, 0.5) * (1 - h.seg(15, 0.2, 0.4)) * dim });
      s.bad.forEach(b => h.set(b, { o: h.seg(8, 0.2, 0.4) * (1 - h.seg(12, 0, 0.4)) * dim }));
      h.set(s.queue, { o: h.seg(9, 0.3, 0.5) * dim }); h.set(s.queueLab, { o: h.seg(9, 0.5, 0.4) * dim }); h.set(s.person, { o: h.seg(9, 0.7, 0.4) * dim });
      h.set(s.schemaX, { o: h.seg(10, 0.2, 0.5) * (1 - h.seg(12, 0, 0.4)) }); h.set(s.sx, { o: h.seg(10, 0.7, 0.4) });
      h.set(s.valTick, { o: Math.max(h.seg(11, 0.2, 0.4) * (1 - h.seg(12, 0, 0.3)), h.seg(14, 0.2, 0.4)) * dim });
      h.set(s.rec, { o: h.seg(13, 0.2, 0.5) * dim });
      h.set(s.wh, { o: h.seg(15, 0.3, 0.5) * dim });
      s.chips.forEach((c, k) => h.set(c, { o: h.seg(17, 0.3 + 0.2 * k, 0.5) * (k === 0 ? 1 : 1) * (k === 0 ? 1 : 1) }));
      s.cl.forEach((c, k) => h.set(c, { o: h.seg(22, 0.2, 0.5) }));
      // chips light in turn
      h.set(s.chips[0], { o: h.seg(17, 0.3, 0.5), s: pulse(h, 18, 0.2) });
      h.set(s.chips[1], { o: h.seg(17, 0.5, 0.5), s: pulse(h, 18, 1.4) });
      h.set(s.chips[2], { o: h.seg(17, 0.7, 0.5), s: pulse(h, 19, 0.2) });
      h.set(s.val, { o: h.seg(6, 0.2, 0.5) * (1 - 0.7 * h.seg(17, 0, 0.5) * (1 - h.seg(20, 0, 0.5))), s: 1 });
      h.set(s.valLab, { o: h.seg(6, 0.4, 0.4) * (1 - 0.7 * h.seg(17, 0, 0.5) * (1 - h.seg(20, 0, 0.5))) });
      h.set(s.queue, { o: h.seg(9, 0.3, 0.5) * (1 - 0.7 * h.seg(17, 0, 0.5) * (1 - h.seg(21, 0, 0.5))) });
      h.set(s.queueLab, { o: h.seg(9, 0.5, 0.4) * (1 - 0.7 * h.seg(17, 0, 0.5) * (1 - h.seg(21, 0, 0.5))) });
      h.set(s.person, { o: h.seg(9, 0.7, 0.4) * (1 - 0.7 * h.seg(17, 0, 0.5) * (1 - h.seg(21, 0, 0.5))) });
    }
  };

  /* ------------------------------------------------------------------ 9 comparison */
  SCENES.s09 = {
    build(h) {
      const s = {}, P = cardPair(h);
      s.L = P.L; s.R = P.R;
      s.lh = head(h, 520, 320, 'Checks'); s.rh = head(h, 1400, 320, 'Cannot check');
      s.q = h.group(); h.circle(960, 560, 38, { fill: C.navy, parent: s.q }); T(h, '?', 960, 562, { size: 48, weight: 700, color: C.white, parent: s.q });
      s.vs = pill(h, 520, 420, 250, 56, 'Valid shape', { fill: C.blue, size: 28 });
      s.r1 = tile(h, 520, 540, 560, 80, 'Total is a number', { size: 30, fill: C.tint1, shadow: false }); s.t1 = h.badge(780, 540, 'ok', 24);
      s.r2 = tile(h, 520, 650, 560, 80, 'Required fields present', { size: 30, fill: C.tint1, shadow: false }); s.t2 = h.badge(780, 650, 'ok', 24);
      // right phase A: invoice
      s.inv = h.group(); h.doc(1200, 520, 190, 140, { parent: s.inv }); T(h, 'Invoice', 1200, 625, { size: 26, parent: s.inv });
      s.tot = tile(h, 1600, 520, 230, 80, 'Total', { size: 30, fill: C.tint1, shadow: false });
      s.neq = h.line('M1320,520 L1470,520', { w: 6, color: C.tint3 }); s.warnA = h.badge(1400, 470, 'warn', 26);
      // right phase B
      s.em = h.group(); h.doc(1200, 520, 190, 140, { parent: s.em }); T(h, 'Candidate email', 1200, 625, { size: 24, parent: s.em });
      s.form = h.group(); h.card(1540, 520, 420, 220, { fill: C.tint1, parent: s.form });
      T(h, 'Start date', 1440, 450, { size: 28, weight: 700, parent: s.form });
      h.el('rect', { x: 1400, y: 500, width: 280, height: 60, rx: 12, fill: C.white, stroke: C.blue, 'stroke-width': 3 }, s.form);
      s.req = pill(h, 1650, 450, 150, 40, 'Required', { fill: C.navy, size: 22 });
      s.opt = pill(h, 1645, 450, 200, 40, 'Optional field', { fill: C.blue, size: 22 });
      s.slot = h.el('rect', { x: 1405, y: 505, width: 270, height: 50, rx: 10, fill: 'none', stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': '8 8' });
      s.inv2 = pill(h, 1540, 530, 250, 44, 'Invented date', { fill: C.white, color: C.red, stroke: C.red, size: 24 });
      s.warnB = h.badge(1700, 520, 'warn', 22);
      s.nul = pill(h, 1540, 530, 150, 44, 'Null', { fill: C.green, size: 26 });
      s.person = h.person(1540, 700, 0.55);
      s.quote = tile(h, 960, 935, 1720, 68, 'Anthropic’s documentation promises only “valid, parseable output for downstream processing.”', { size: 26, fill: C.tint1 });
      s.join = h.line('M910,560 L1010,560', { w: 6 });
      return s;
    },
    update(h, s) {
      ap(h, s.L, 0, 0, 0.5, { from: 1 }); ap(h, s.R, 0, 0.1, 0.5, { from: 1 }); ap(h, s.lh, 0, 0.3, 0.5); ap(h, s.rh, 0, 0.4, 0.5);
      h.set(s.q, { o: h.seg(1, 0, 0.4) * (1 - h.seg(2, 0, 0.4)) });
      ap(h, s.vs, 2, 0.4, 0.5); ap(h, s.r1, 3, 0.2, 0.5, { dx: -20 }); ap(h, s.r2, 4, 0.2, 0.5, { dx: -20 });
      ap(h, s.t1, 3, 0.8, 0.4, { from: 0.4 }); ap(h, s.t2, 4, 0.8, 0.4, { from: 0.4 });
      const A = 1 - h.seg(7, 0.2, 0.5);
      h.set(s.inv, { o: h.seg(5, 0.3, 0.5) * A }); h.set(s.tot, { o: h.seg(5, 0.8, 0.5) * A }); h.set(s.neq, { o: h.seg(5, 1.2, 0.4) * A });
      h.set(s.warnA, { o: h.seg(6, 0.3, 0.4) * A });
      const B = 1 - h.seg(17, 0, 0.5) * 0;
      h.set(s.em, { o: h.seg(8, 0.3, 0.5) }); h.set(s.form, { o: h.seg(9, 0.2, 0.5) });
      h.set(s.req, { o: h.seg(10, 0.2, 0.4) * (1 - h.seg(14, 0.1, 0.4)) });
      h.set(s.slot, { o: h.seg(11, 0.2, 0.4) * (1 - h.seg(12, 0.3, 0.3)) });
      h.set(s.inv2, { o: h.seg(12, 0.4, 0.5) * (1 - h.seg(15, 0.1, 0.4)), y: -20 * (1 - h.seg(12, 0.4, 0.5)) });
      h.set(s.warnB, { o: h.seg(13, 0.4, 0.4) * (1 - h.seg(15, 0.1, 0.4)) });
      h.set(s.opt, { o: h.seg(14, 0.1, 0.5) }); h.set(s.nul, { o: h.seg(15, 0.2, 0.5) });
      h.set(s.person, { o: h.seg(16, 0.2, 0.5), y: -20 * h.seg(16, 0.2, 0.8) });
      h.set(s.join, { o: h.seg(17, 0.2, 0.5) });
      ap(h, s.quote, 19, 0.2, 0.6, { dy: 20 });
    }
  };

  /* ------------------------------------------------------------------ 10 process */
  SCENES.s10 = {
    build(h) {
      const s = {};
      s.box = tile(h, 600, 480, 520, 190, 'Reason and format', { size: 36, fill: C.tint1, dy: -45 });
      s.clauses = [0, 1, 2].map(k => { const g = h.group(); h.doc(200, 400 + 70 * k, 110, 52, { parent: g }); return g; });
      s.clauseLab = T(h, 'Clauses', 200, 580, { size: 24, color: C.grey });
      s.fr1 = box(h, 600, 480, 600, 250, { stroke: C.navy, sw: 6, r: 30 });
      s.fr2 = box(h, 600, 480, 600, 250, { stroke: C.navy, sw: 6, r: 30, dash: '14 8' });
      s.track = box(h, 600, 680, 480, 30, { fill: C.tint2, r: 15 });
      s.fill = box(h, 360, 680, 480, 30, { fill: C.blue, r: 15 });
      s.fill.setAttribute('x', 360);
      s.barLab = T(h, 'Reasoning bar', 600, 735, { size: 26, color: C.navy, weight: 700 });
      s.tag = pill(h, 1500, 330, 340, 60, 'Tam et al. 2024', { size: 30 });
      s.tagSub = T(h, 'Let Me Speak Freely', 1500, 392, { size: 24, color: C.grey });
      s.path = h.dotted('M270,520 L1130,520', { w: 6, color: C.tint3 });
      s.boxes = ['Reason freely', 'Format', 'Check'].map((t, k) => tile(h, [280, 700, 1120][k], 520, 300, 110, t, { size: 30, fill: C.tint1 }));
      s.track2 = box(h, 280, 680, 260, 30, { fill: C.tint2, r: 15 });
      s.fill2 = box(h, 280, 680, 260, 30, { fill: C.blue, r: 15 }); s.fill2.setAttribute('x', 150);
      s.bar2Lab = T(h, 'Reasoning bar', 280, 735, { size: 26, color: C.navy, weight: 700 });
      s.take = tile(h, 960, 840, 1300, 84, 'Strict formats belong at the handover, after the thinking ends.', { size: 30, fill: C.tint1 });
      s.c1 = pill(h, 560, 950, 280, 56, 'Single call', { fill: C.blue, size: 26 }); s.c1t = h.badge(730, 930, 'ok', 20);
      s.c2 = pill(h, 1240, 950, 280, 56, 'Flat schema', { fill: C.blue, size: 26 }); s.c2t = h.badge(1410, 930, 'ok', 20);
      return s;
    },
    update(h, s) {
      const clauseTo = k => [470 + 130 * k - 200, 530 - (400 + 70 * k)];
      const P1 = 1 - h.seg(10, 0, 0.5);
      ap(h, s.box, 0, 0.3, 0.5); h.set(s.box, { o: h.seg(0, 0.3, 0.5) * P1 });
      h.set(s.track, { o: h.seg(1, 0.2, 0.5) * P1 }); h.set(s.barLab, { o: h.seg(1, 0.4, 0.5) * P1 });
      const bw = 480 * (1 - 0.3 * h.seg(5, 0, 0.8) - 0.5 * h.seg(6, 0.2, 1) - 0.12 * h.seg(7, 0.2, 0.8));
      s.fill.setAttribute('width', Math.max(30, bw)); h.set(s.fill, { o: h.seg(1, 0.2, 0.5) * P1 });
      s.clauses.forEach((c, k) => h.set(c, { o: h.seg(3, 0.2 + 0.3 * k, 0.4) * P1, x: clauseTo(k)[0] * h.seg(3, 0.2 + 0.3 * k, 0.8), y: clauseTo(k)[1] * h.seg(3, 0.2 + 0.3 * k, 0.8) }));
      h.set(s.clauseLab, { o: h.seg(3, 0.2, 0.4) * (1 - h.seg(3, 0.9, 0.4)) });
      h.set(s.fr1, { o: h.seg(4, 0.2, 0.5) * P1, s: 1.06 - 0.06 * h.seg(4, 0.2, 0.8) });
      h.set(s.fr2, { o: h.seg(8, 0.2, 0.5) * P1, s: 1.04 - 0.1 * h.seg(8, 0.2, 0.8) });
      ap(h, s.tag, 6, 0.8, 0.5); ap(h, s.tagSub, 6, 1.0, 0.4);
      // phase 2
      h.set(s.path, { o: h.seg(11, 0.2, 0.5) });
      s.boxes.forEach((b, k) => ap(h, b, [12, 14, 15][k], 0.1, 0.5, { dy: 14 }));
      h.set(s.boxes[0], { o: h.seg(11, 0.4, 0.5), s: pulse(h, 13, 0.2) }); h.set(s.boxes[1], { o: h.seg(11, 0.6, 0.5) * (1 - 0.6 * (1 - h.seg(14, 0, 0.4))) });
      h.set(s.boxes[2], { o: h.seg(11, 0.8, 0.5) * (1 - 0.6 * (1 - h.seg(15, 0, 0.4))) });
      h.set(s.boxes[0], { o: h.seg(11, 0.4, 0.5) });
      h.set(s.track2, { o: h.seg(13, 0, 0.5) }); h.set(s.bar2Lab, { o: h.seg(13, 0.1, 0.5) });
      s.fill2.setAttribute('width', 30 + 230 * h.seg(13, 0.4, 1.2)); h.set(s.fill2, { o: h.seg(13, 0, 0.4) });
      ap(h, s.take, 16, 0.3, 0.6, { dy: 20 });
      ap(h, s.c1, 17, 0.3, 0.5); ap(h, s.c1t, 18, 0.3, 0.4, { from: 0.4 });
      h.set(s.c1t, { o: h.seg(18, 0.3, 0.4) });
      ap(h, s.c2, 19, 0.3, 0.5); h.set(s.c2t, { o: h.seg(20, 0.3, 0.4) });
    }
  };

  /* ------------------------------------------------------------------ 11 summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      const txt = ['Structured output gives the next step checkable data', 'Words ask, structured output is a form', 'Our code checks what the schema cannot',
        'Refused or invalid: retry once, then a person', 'A schema checks shape, never truth'];
      s.tiles = txt.map((t, k) => {
        const g = h.group();
        h.card(700, 290 + 135 * k, 1180, 104, { parent: g });
        h.circle(150, 290 + 135 * k, 28, { fill: C.navy, parent: g });
        T(h, String(k + 1), 150, 290 + 135 * k, { size: 30, weight: 700, color: C.white, parent: g });
        T(h, t, 210, 290 + 135 * k, { anchor: 'start', size: 33, parent: g });
        const lit = box(h, 700, 290 + 135 * k, 1180, 104, { stroke: C.blue, sw: 5, r: 24, parent: g });
        return { g, lit };
      });
      s.r = replyDoc(h, 1620, 520, 0.5, false);
      s.mag = h.group(); h.circle(1700, 440, 54, { fill: 'none', stroke: C.navy, sw: 8, parent: s.mag });
      h.line('M1738,478 L1790,530', { w: 10, color: C.navy, parent: s.mag });
      s.frame = box(h, 1620, 520, 420, 380, { stroke: C.blue, sw: 5, dash: '12 10', r: 30 });
      s.t1 = pill(h, 1620, 305, 170, 40, 'may do', { fill: C.blue, size: 22 });
      s.t2 = pill(h, 1620, 735, 190, 40, 'may spend', { fill: C.blue, size: 22 });
      return s;
    },
    update(h, s) {
      const at = [1, 3, 4, 7, 9], all = h.seg(11, 0, 0.6);
      s.tiles.forEach((t, k) => {
        ap(h, t.g, at[k], 0.1, 0.5, { dx: -30, from: 1 });
        const lit = k === 2 ? h.seg(6, 0, 0.5) : h.seg(at[k], 0.3, 0.5);
        h.set(t.lit, { o: Math.max(lit * (1 - h.seg(at[k] + 1, 0.8, 0.5) * 0.0) * (k === 2 ? 1 : 1), all) * 0 + all });
      });
      ap(h, s.r.g, 0, 0.4, 0.6);
      h.set(s.mag, { o: h.seg(10, 0.2, 0.5) * (1 - h.seg(12, 0.2, 0.4)), s: 0.8 + 0.2 * h.seg(10, 0.2, 0.5) });
      h.set(s.frame, { o: h.seg(12, 0.2, 0.6) });
      h.set(s.t1, { o: h.seg(13, 0.2, 0.5) }); h.set(s.t2, { o: h.seg(13, 0.8, 0.5) });
    }
  };
})();
