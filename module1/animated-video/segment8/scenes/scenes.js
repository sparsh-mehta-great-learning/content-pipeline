/* Prompts as Code: scene animations. Every action is anchored to a subtitle line with h.seg(line, offset, duration, ease). */
(function () {
  const C = GL.C, clamp = GL.clamp;

  /* ---------------------------------------------------------------- helpers */
  function tile(h, cx, cy, w, hh, lines, o = {}) {
    const g = h.group(o.parent);
    h.card(cx, cy, w, hh, { r: o.r === undefined ? 22 : o.r, fill: o.fill, stroke: o.stroke, sw: o.sw, shadow: o.shadow, parent: g });
    const arr = Array.isArray(lines) ? lines : [lines];
    const size = o.size || 30, lh = o.lh || size * 1.35;
    arr.forEach((s, i) => h.label(s, cx + (o.dx || 0), cy + (i - (arr.length - 1) / 2) * lh + (o.dy || 0),
      { size, weight: o.weight || 600, color: o.color || C.ink, parent: g, anchor: o.anchor }));
    return g;
  }
  function pill(h, cx, cy, w, hh, s, o = {}) {
    return tile(h, cx, cy, w, hh, s, {
      r: hh / 2, fill: o.fill || C.navy, stroke: o.fill || C.navy, color: o.color || C.white,
      size: o.size || 28, weight: 700, shadow: o.shadow, parent: o.parent
    });
  }
  function iconDoc(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent), w = 40 * sc, hh = 52 * sc;
    h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: 7 * sc, fill: C.white, stroke: C.blue, 'stroke-width': 4 * sc }, g);
    for (let k = 0; k < 3; k++)
      h.el('rect', { x: cx - w / 2 + 9 * sc, y: cy - hh / 2 + 11 * sc + k * 11 * sc, width: (k === 2 ? 14 : 22) * sc, height: 5 * sc, rx: 2.5 * sc, fill: C.tint3 }, g);
    return g;
  }
  function into(parent, el) { parent.appendChild(el); return el; }
  function ring(h, cx, cy, w, hh, col, r) {           // outline only, used as a glow
    return h.card(cx, cy, w, hh, { fill: 'none', stroke: col || C.blue, sw: 6, shadow: false, r: r === undefined ? 22 : r });
  }
  /* appear on line a (offset off); optional out:[line, off] fades it; pulse:[line, off] bumps scale; dim:[line, off, to] */
  function vis(h, el, a, off, o = {}) {
    const p = h.seg(a, off, o.d === undefined ? 0.5 : o.d, 'out');
    const q = o.out ? h.seg(o.out[0], o.out[1] || 0, 0.5) : 0;
    const f = o.from === undefined ? 0.9 : o.from;
    const mx = o.max === undefined ? 1 : o.max;
    let op = p * (1 - q) * mx;
    if (o.dim) op *= 1 - (1 - o.dim[2]) * h.seg(o.dim[0], o.dim[1] || 0, 0.5);
    let s = f + (1 - f) * p;
    if (o.pulse) s *= 1 + 0.07 * Math.sin(Math.PI * h.seg(o.pulse[0], o.pulse[1] || 0, 0.7, 'lin'));
    h.set(el, { o: op, s, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }
  function lit(h, a, b, floor) {                       // 0..1 highlight: on at line a, dimmed at line b
    return h.seg(a, 0, 0.5) * (1 - (1 - (floor || 0)) * (b === undefined ? 0 : h.seg(b, 0, 0.5)));
  }

  /* ---------------------------------------------------------------- 1 cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.doc = h.group();
      h.card(560, 640, 560, 430, { parent: s.doc });
      h.label('Shipment prompt', 560, 472, { size: 28, weight: 700, color: C.navy, parent: s.doc });
      s.old = h.group();
      [380, 440, 330, 420, 300].forEach((w, k) => h.el('rect', { x: 320, y: 508 + 40 * k, width: w, height: 14, rx: 7, fill: C.tint2 }, s.old));
      s.nl = h.group();
      h.el('rect', { x: 320, y: 718, width: 400, height: 16, rx: 8, fill: C.blue }, s.nl);
      s.susp = h.card(520, 726, 450, 44, { fill: 'none', stroke: C.yellow, sw: 5, shadow: false, r: 14 });
      s.stuff = h.group();
      [770, 806].forEach(y => h.el('rect', { x: 320, y, width: 340, height: 14, rx: 7, fill: C.tint3, stroke: C.blue, 'stroke-width': 2 }, s.stuff));
      s.fri = pill(h, 560, 380, 320, 56, 'Friday’s edit', { size: 28 });
      s.ok = h.badge(810, 460, 'ok', 30);
      s.warn = h.badge(770, 726, 'warn', 22);
      s.mon = pill(h, 1370, 380, 440, 56, 'Monday’s red cases', { size: 26 });
      s.cases = ['Late parcel query', 'Missing item', 'Wrong address'].map((t, i) => {
        const g = h.group();
        const y = 500 + 140 * i;
        tile(h, 1370, y, 460, 100, t, { size: 28, parent: g });
        const out = h.card(1370, y, 460, 100, { fill: 'none', stroke: C.red, sw: 6, shadow: false, parent: g });
        const stop = into(g, h.badge(1590, y - 40, 'stop', 24));
        const fix = into(g, h.badge(1590, y - 40, 'ok', 24));
        return { g, out, stop, fix };
      });
      s.q = h.group();
      h.circle(1000, 640, 46, { fill: C.navy, parent: s.q });
      h.label('?', 1000, 642, { size: 56, weight: 700, color: C.white, parent: s.q });
      s.p1 = h.group();    // everything of the first picture, to fade out together
      s.big = h.label('What changed?', 960, 520, { size: 84, weight: 700, color: C.navy });
      s.why = h.label('and why?', 960, 630, { size: 56, weight: 600, color: C.grey });
      s.rec = h.group();
      h.doc(960, 820, 230, 150, { parent: s.rec });
      s.recLab = h.label('Record of changes', 960, 930, { size: 32, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      const o18 = { out: [18, 0] };
      vis(h, s.doc, 0, 0, { dy: 20, out: [18, 0] });
      const lp = h.seg(1, 0, 1.6);
      h.set(s.old, { o: lp * (1 - 0.85 * h.seg(12, 0.3, 1.2)) * (1 - h.seg(18, 0, 0.5)) });
      vis(h, s.fri, 2, 0, { dy: -16, out: [18, 0] });
      vis(h, s.nl, 3, 0.2, { dx: -40, out: [18, 0] });
      vis(h, s.ok, 4, 0.9, { from: 0.4, out: [18, 0], pulse: [5, 0.2] });
      vis(h, s.mon, 6, 0, { dy: -16, out: [18, 0] });
      s.cases.forEach((c, i) => {
        const gate = h.seg(14, 0, 0.3) * (1 - h.seg(18, 0, 0.3));
        const fixed = h.seg(15, 0, 0.5);
        h.set(c.g, { o: h.seg(7, 0.3 + 0.7 * i, 0.5) * (1 - h.seg(18, 0, 0.5)), s: 0.9 + 0.1 * h.seg(7, 0.3 + 0.7 * i, 0.5), y: 8 * Math.sin(h.t * 4 + i * 2.1) * gate });
        const red = h.seg(8, 0.5 * i, 0.4);
        const isFixed = i === 0 ? fixed : 0;
        h.set(c.out, { o: red * (1 - isFixed) + (i === 0 ? 0 : 0) });
        h.set(c.stop, { o: red * (1 - isFixed) });
        h.set(c.fix, { o: isFixed });
      });
      h.set(s.susp, { o: h.seg(9, 0, 0.5) * (1 - h.seg(18, 0, 0.5)) });
      vis(h, s.warn, 10, 0, { from: 0.4, out: [18, 0] });
      vis(h, s.q, 11, 0, { from: 0.6, out: [18, 0] });
      vis(h, s.stuff, 16, 0, { dy: 10, out: [18, 0], pulse: [17, 0.2] });
      vis(h, s.big, 19, 0, { dy: 20 });
      vis(h, s.why, 20, 0, { dy: 14 });
      vis(h, s.rec, 21, 0, { dy: 20 });
      vis(h, s.recLab, 21, 0.4);
    }
  };

  /* ---------------------------------------------------------------- 2 agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const Y = [320, 460, 600, 740, 880];
      s.spine = h.dotted('M170,320 L170,880', { w: 6 });
      s.circ = Y.map((y, i) => { const g = h.group(); h.circle(170, y, 36, { fill: C.navy, parent: g }); h.label(String(i + 1), 170, y + 2, { size: 34, weight: 700, color: C.white, parent: g }); return g; });
      const T = ['Define task and goal, sort work', 'Build from G/T C S', 'Tell TCR from GCS', 'Versioned file records why', 'Rerun every case'];
      s.txt = T.map((t, i) => h.label(t, 250, Y[i], { anchor: 'start', size: 38, weight: 700, color: C.navy }));
      s.p1 = [['task', 1180], ['goal', 1390]].map(([t, x]) => pill(h, x, 320, 180, 56, t, { fill: C.blue, size: 28 }));
      s.p2 = pill(h, 950, 460, 220, 56, 'G/T C S', { fill: C.blue, size: 28 });
      s.p3 = [['TCR', 900], ['GCS', 1110]].map(([t, x]) => pill(h, x, 600, 180, 56, t, { fill: C.blue, size: 28 }));
      s.doc = h.group(); iconDoc(h, 1100, 740, 1.5, s.doc);
      s.ok = h.badge(820, 880, 'ok', 30);
      return s;
    },
    update(h, s) {
      vis(h, s.spine, 0, 0, { from: 1 });
      s.circ.forEach((c, i) => vis(h, c, 1, 0.3 + 0.35 * i, { from: 0.6 }));
      vis(h, s.txt[0], 2, 0.2, { dx: -20 });
      s.p1.forEach((p, i) => vis(h, p, 3, 0.3 + 0.4 * i, { from: 0.8, pulse: [6, 0] }));
      vis(h, s.txt[1], 4, 0, { dx: -20 }); vis(h, s.p2, 4, 1.3, { from: 0.8, pulse: [6, 0.2] });
      vis(h, s.txt[2], 5, 0, { dx: -20 });
      s.p3.forEach((p, i) => vis(h, p, 5, 1.2 + 0.4 * i, { from: 0.8, pulse: [6, 0.3] }));
      vis(h, s.txt[3], 7, 0, { dx: -20 });
      vis(h, s.doc, 8, 0.3);
      vis(h, s.txt[4], 9, 0, { dx: -20 });
      vis(h, s.ok, 10, 0.6, { from: 0.4 });
    }
  };

  /* ---------------------------------------------------------------- 3 task against goal */
  SCENES.s03 = {
    build(h) {
      const s = {};
      s.cardL = h.card(520, 620, 780, 660); s.cardR = h.card(1400, 620, 780, 660);
      s.L = h.group(); s.R = h.group();
      s.headL = pill(h, 520, 370, 220, 60, 'Task', { size: 32 });
      s.headR = pill(h, 1400, 370, 220, 60, 'Goal', { size: 32 });
      s.l1 = h.label('Convert the expense export', 520, 480, { size: 32, weight: 600 });
      s.l2 = h.label('into one row per cost centre.', 520, 530, { size: 32, weight: 600 });
      s.steps = [400, 520, 640].map((x, i) => { const g = h.group(); h.circle(x, 625, 28, { fill: C.blue, parent: g }); h.label(String(i + 1), x, 627, { size: 28, weight: 700, color: C.white, parent: g }); return g; });
      s.okL = h.badge(850, 400, 'ok', 28);
      s.ko = h.group(); iconDoc(h, 400, 730, 1.3, s.ko); h.label('Known output', 600, 730, { size: 32, weight: 700, color: C.navy, parent: s.ko });
      s.outline = h.card(520, 611, 640, 366, { fill: 'none', stroke: C.blue, sw: 5, shadow: false });
      s.r1 = h.label('Find out why operating costs', 1400, 480, { size: 32, weight: 600 });
      s.r2 = h.label('came in above plan,', 1400, 530, { size: 32, weight: 600 });
      s.r3 = h.label('using only the finance folder.', 1400, 580, { size: 32, weight: 600 });
      s.qs = [1250, 1400, 1550].map(x => { const g = h.group(); h.circle(x, 680, 32, { fill: C.navy, parent: g }); h.label('?', x, 682, { size: 40, weight: 700, color: C.white, parent: g }); return g; });
      s.route = h.dotted('M1180,770 C1270,730 1330,800 1420,765 S1560,740 1630,775', { w: 7 });
      s.routeP = h.el('path', { d: 'M1180,770 C1270,730 1330,800 1420,765 S1560,740 1630,775', fill: 'none', stroke: 'none' });
      s.bot = h.bot(1180, 770, 0.4);
      s.glowR = h.card(1400, 620, 780, 660, { fill: 'none', stroke: C.blue, sw: 6, shadow: false, r: 24 });
      s.slot1 = h.card(1250, 872, 300, 120, { fill: 'none', stroke: C.tint3, sw: 3, shadow: false, r: 18 });
      s.slot2 = h.card(1550, 872, 300, 120, { fill: 'none', stroke: C.tint3, sw: 3, shadow: false, r: 18 });
      s.stop = into(h.group(), h.badge(1250, 850, 'stop', 24));
      s.stopLab = h.label('Needs a stop', 1250, 902, { size: 26, weight: 700, color: C.navy });
      s.hb = h.arrow(1490, 850, 1610, 850, { w: 9, color: C.blue });
      s.hbLab = h.label('Hand back', 1550, 902, { size: 26, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      vis(h, s.cardL, 0, 0, { dy: 20 }); vis(h, s.cardR, 0, 0.4, { dy: 20 });
      vis(h, s.l1, 1, 0.2); vis(h, s.l2, 2, 0.2);
      s.steps.forEach((g, i) => vis(h, g, 3, 0.6 + 0.8 * i, { from: 0.6 }));
      vis(h, s.okL, 4, 0.5, { from: 0.4 });
      vis(h, s.headL, 5, 0.5, { dy: -14 });
      vis(h, s.ko, 6, 0.3, { dy: 14 });
      vis(h, s.outline, 7, 0.2, { from: 1 });
      vis(h, s.r1, 9, 0.2); vis(h, s.r2, 10, 0.2); vis(h, s.r3, 11, 0.2);
      s.qs.forEach((g, i) => vis(h, g, 12 + i, 0.3, { from: 0.5, dim: [15, 0, 0.25] }));
      vis(h, s.route, 15, 0.3, { from: 1 });
      const p = h.seg(16, 0.3, 3.0, 'inOut'), pt = h.along(s.routeP, p);
      h.set(s.bot, { x: pt.x - 1180, y: pt.y - 770, o: h.seg(16, 0, 0.4) * (p > 0 ? 1 : 0) * (1 - 0.0) });
      vis(h, s.headR, 17, 0.4, { dy: -14 });
      h.set(s.glowR, { o: h.seg(18, 0, 0.6) });
      vis(h, s.slot1, 19, 0, { from: 1 }); vis(h, s.slot2, 19, 0.3, { from: 1 });
      vis(h, s.stop, 20, 0.2, { from: 0.4, pulse: [21, 0.5] }); vis(h, s.stopLab, 21, 0);
      vis(h, s.hb, 22, 0.3, { dx: -20, from: 1 }); vis(h, s.hbLab, 22, 0.6);
    }
  };

  /* ---------------------------------------------------------------- 4 one question sorts the work */
  SCENES.s04 = {
    build(h) {
      const s = {};
      s.gate = tile(h, 960, 320, 780, 90, 'Could we write the steps ourselves?', { size: 32, fill: C.tint1, weight: 700, color: C.navy });
      s.glow = ring(h, 960, 320, 800, 110, C.blue, 28);
      s.post = h.dotted('M960,385 L960,820', { w: 6 });
      s.inroute = h.dotted('M400,600 L960,600', { w: 6 });
      s.rT = h.dotted('M960,600 C1100,600 1180,430 1330,430', { w: 6 });
      s.rG = h.dotted('M960,600 C1100,600 1180,790 1330,790', { w: 6 });
      s.zT = h.group(); h.card(1560, 450, 460, 240, { parent: s.zT }); h.label('Task', 1560, 372, { size: 34, weight: 700, color: C.navy, parent: s.zT });
      s.zG = h.group(); h.card(1560, 790, 460, 240, { parent: s.zG }); h.label('Goal', 1560, 712, { size: 34, weight: 700, color: C.navy, parent: s.zG });
      s.subT = h.label('One-off prompt', 1560, 548, { size: 24, weight: 600, color: C.grey });
      s.subG = h.label('Delegated work', 1560, 868, { size: 24, weight: 600, color: C.grey });
      s.capT = h.label('Exact output', 1560, 625, { size: 30, weight: 700, color: C.navy });
      s.capG = h.label('Stop and hand-back', 1560, 950, { size: 30, weight: 700, color: C.navy });
      const mk = (t, d, c) => ({ g: pill(h, 330, 600, 330, 56, t, { fill: c, size: 26 }), p: h.el('path', { d, fill: 'none', stroke: 'none' }) });
      s.i1 = mk('Rewrite email', 'M330,600 L900,600 C1100,600 1200,430 1560,430', C.blue);
      s.i2 = mk('Route tickets', 'M330,600 L900,600 C1100,600 1200,495 1560,495', C.blue);
      s.i3 = mk('Courier performance', 'M330,600 L900,600 C1100,600 1200,790 1560,790', C.navy);
      s.q = h.group(); h.circle(330, 520, 30, { fill: C.navy, parent: s.q }); h.label('?', 330, 522, { size: 36, weight: 700, color: C.white, parent: s.q });
      s.log = h.group(); h.doc(330, 750, 150, 110, { parent: s.log }); h.label('Shipment log', 330, 830, { size: 26, weight: 700, color: C.navy, parent: s.log });
      s.stop = h.badge(1710, 765, 'stop', 26);
      return s;
    },
    update(h, s) {
      vis(h, s.gate, 0, 0, { dy: -16 }); vis(h, s.post, 0, 0.5, { from: 1 });
      h.set(s.glow, { o: Math.max(h.seg(1, 0, 0.4) * (1 - h.seg(3, 0, 0.4)), h.seg(15, 0, 0.4) * (1 - h.seg(16, 0, 0.4))) });
      vis(h, s.inroute, 3, 0, { from: 1 }); vis(h, s.rT, 3, 0.2, { from: 1 }); vis(h, s.zT, 3, 0.3, { dy: 20 });
      const fly = (it, a, off, dur, appear) => {
        const p = h.seg(a, off, dur, 'inOut'), pt = h.along(it.p, p);
        const o = appear === undefined ? clamp(p * 10) : h.seg(appear, 0, 0.5, 'out');
        h.set(it.g, { x: pt.x - 330, y: pt.y - 600, o });
      };
      fly(s.i1, 4, 0.2, 2.2); fly(s.i2, 5, 0.2, 2.2); fly(s.i3, 11, 0.5, 2.2, 6);
      vis(h, s.q, 8, 0, { from: 0.5, out: [11, 0.3], pulse: [10, 0] });
      vis(h, s.log, 9, 0, { dy: 14 });
      vis(h, s.rG, 11, 0, { from: 1 }); vis(h, s.zG, 11, 0, { dy: 20 });
      vis(h, s.stop, 12, 0.2, { from: 0.4 });
      vis(h, s.subT, 13, 0.3); vis(h, s.subG, 14, 0.3);
      vis(h, s.capT, 16, 0.2); vis(h, s.capG, 17, 0.2);
    }
  };

  /* ---------------------------------------------------------------- 5 three blocks */
  SCENES.s05 = {
    build(h) {
      const s = {};
      s.panel = h.card(560, 610, 900, 740, { r: 24 });
      s.band = [[385, 215], [594, 126], [826, 262]].map(([y, hh]) => h.card(560, y, 840, hh, { fill: C.tint1, stroke: C.tint2, sw: 2, shadow: false, r: 16 }));
      const R = [
        ['GOAL', 300, 1], ['Find why courier deliveries ran late last quarter.', 342, 0], ['Stop after the 500 most recent shipments', 384, 0],
        ['and report how many remain.', 426, 0], ['Hand back before emailing any customer.', 468, 0],
        ['CONTEXT', 552, 1], ['Written for the vendor review meeting.', 594, 0], ['Use only the shipment log and the courier contract.', 636, 0],
        ['SUCCESS CRITERIA', 720, 1], ['Every late shipment has a cause.', 762, 0], ['Every figure names its log row.', 804, 0],
        ['The report says how many shipments remain.', 846, 0], ['No customer was emailed.', 888, 0], ['Saved as review.md in the review folder.', 930, 0]
      ];
      s.rows = R.map(([t, y, hd]) => h.label(t, 160, y, { anchor: 'start', size: hd ? 24 : 25, weight: hd ? 700 : 600, color: hd ? C.navy : C.ink }));
      s.ticks = [762, 804, 846, 888, 930].map(y => h.badge(975, y, 'ok', 14));
      s.link = [385, 594, 826].map(y => h.dotted(`M1020,${y} L1215,${y}`, { w: 6 }));
      const heads = ['Goal or task', 'Context', 'Success criteria'], subs = ['One clear instruction', 'The reasons', 'Yes or no checks'];
      s.pills = [385, 594, 826].map((y, i) => pill(h, 1430, y, 400, 64, heads[i], { size: 30 }));
      s.subs = [385, 594, 826].map((y, i) => h.label(subs[i], 1430, y + 52, { size: 26, weight: 600, color: C.grey }));
      s.gtcs = pill(h, 1430, 950, 320, 64, 'G/T C S', { fill: C.blue, size: 32 });
      return s;
    },
    update(h, s) {
      vis(h, s.panel, 0, 0, { dy: 20 });
      const bl = [Math.max(lit(h, 2, 6, 0.35), h.seg(16, 0, 0.5)), Math.max(lit(h, 6, 11, 0.35), h.seg(16, 0, 0.5)), Math.max(lit(h, 11, 99, 1), h.seg(16, 0, 0.5))];
      s.band.forEach((b, i) => h.set(b, { o: bl[i] }));
      const row = (i, a, off) => vis(h, s.rows[i], a, off, { dx: -16 });
      row(0, 2, 0.2); row(1, 2, 1.0);
      row(2, 5, 0.3); row(3, 5, 1.3); row(4, 5, 2.4);
      row(5, 6, 0.3); row(6, 8, 0.3); row(7, 10, 0.3);
      row(8, 11, 0.3); row(9, 12, 0.3); row(10, 12, 1.6); row(11, 12, 2.9);
      row(12, 14, 0.3); row(13, 14, 1.6);
      s.ticks.forEach((t, i) => vis(h, t, 15, 0.2 + 0.7 * i, { from: 0.4 }));
      [2, 6, 11].forEach((a, i) => {
        const dm = i === 2 ? 0 : h.seg([6, 11][i], 0, 0.5) * (1 - h.seg(16, 0, 0.5));
        vis(h, s.pills[i], a, 0.2, { dx: 30 });
        h.set(s.pills[i], { o: h.seg(a, 0.2, 0.5, 'out') * (1 - 0.5 * dm), s: 0.9 + 0.1 * h.seg(a, 0.2, 0.5, 'out') });
        vis(h, s.link[i], a, 0, { from: 1 });
      });
      vis(h, s.subs[0], 4, 0.3); vis(h, s.subs[1], 9, 0.3); vis(h, s.subs[2], 13, 0.3);
      vis(h, s.gtcs, 17, 0.8, { from: 0.8, pulse: [18, 0.2] });
    }
  };

  /* ---------------------------------------------------------------- 6 TCR against GCS */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.cardL = h.card(520, 620, 780, 660); s.cardR = h.card(1400, 620, 780, 660);
      s.glowL = h.card(520, 620, 780, 660, { fill: 'none', stroke: C.blue, sw: 6, shadow: false, r: 24 });
      s.glowR = h.card(1400, 620, 780, 660, { fill: 'none', stroke: C.blue, sw: 6, shadow: false, r: 24 });
      s.capL = h.label('Task form', 520, 330, { size: 28, weight: 600, color: C.grey });
      s.capR = h.label('Goal form', 1400, 330, { size: 28, weight: 600, color: C.grey });
      s.tcr = pill(h, 520, 405, 200, 60, 'TCR', { size: 32 });
      s.gcs = pill(h, 1400, 405, 200, 60, 'GCS', { size: 32 });
      s.out = tile(h, 520, 505, 520, 80, 'Exact output', { size: 30, fill: C.tint1, weight: 700, color: C.navy });
      s.bar = h.line('M310,575 L730,575', { w: 10 });
      s.ex1 = tile(h, 520, 690, 700, 90, '“Can you suggest changes” gets suggestions', { size: 26, shadow: false });
      s.ex2 = tile(h, 520, 800, 700, 90, '“Change this function” gets changes', { size: 26, shadow: false });
      s.slot = h.card(520, 900, 520, 56, { fill: 'none', stroke: C.tint3, sw: 3, shadow: false, r: 16 });
      s.slotLab = h.label('No stop line', 520, 900, { size: 24, weight: 600, color: C.grey });
      s.g = ['Outcome', 'Stop', 'Hand back'].map((t, i) => tile(h, 1400, 495 + 75 * i, 560, 62, t, { size: 28, fill: C.tint1, weight: 700, color: C.navy }));
      s.gi = tile(h, 1400, 735, 560, 76, 'General instruction', { size: 30, weight: 700, color: C.navy });
      s.giGlow = ring(h, 1400, 735, 580, 96, C.blue, 24);
      s.plan = h.group(); h.card(1400, 840, 560, 76, { fill: C.white, stroke: C.tint3, shadow: false, parent: s.plan });
      h.label('Step plan', 1150, 840, { anchor: 'start', size: 28, weight: 600, color: C.grey, parent: s.plan });
      s.steps = h.group(); iconDoc(h, 1450, 840, 0.8, s.steps); iconDoc(h, 1540, 840, 0.8, s.steps);
      s.q = h.group(); h.circle(1700, 495, 30, { fill: C.navy, parent: s.q }); h.label('?', 1700, 497, { size: 36, weight: 700, color: C.white, parent: s.q });
      s.warn = h.badge(1700, 840, 'warn', 22); s.stop = h.badge(1700, 840, 'stop', 22); s.ok = h.badge(1700, 735, 'ok', 22);
      s.join = h.line('M910,620 L1010,620', { w: 8 });
      return s;
    },
    update(h, s) {
      vis(h, s.cardL, 0, 0, { dy: 20 }); vis(h, s.cardR, 0, 0.4, { dy: 20 });
      vis(h, s.capL, 1, 0.2); vis(h, s.capR, 1, 0.8);
      vis(h, s.tcr, 2, 0.5, { dy: -14 });
      vis(h, s.out, 3, 0.3, { dy: 14 });
      const bp = h.seg(4, 0.3, 0.8); h.draw(s.bar, bp); h.set(s.bar, { o: bp > 0.001 ? 1 : 0 });
      vis(h, s.ex1, 5, 0.3, { dx: -20 }); vis(h, s.ex2, 6, 0.8, { dx: -20 });
      vis(h, s.gcs, 7, 0.5, { dy: -14 });
      vis(h, s.g[0], 8, 0.5, { dx: 20, pulse: [20, 0.3] }); vis(h, s.g[1], 8, 1.4, { dx: 20, pulse: [20, 0.3] }); vis(h, s.g[2], 9, 0.2, { dx: 20, pulse: [20, 0.3] });
      vis(h, s.gi, 10, 0.3, { dy: 14 });
      h.set(s.giGlow, { o: h.seg(12, 0, 0.5) });
      vis(h, s.plan, 10, 1.4, { dy: 14, max: 1, dim: [13, 0.3, 0.45] });
      vis(h, s.q, 11, 0, { from: 0.5, out: [12, 0] });
      vis(h, s.warn, 14, 0.5, { from: 0.4, out: [16, 0.3] });
      vis(h, s.steps, 15, 0.5);
      vis(h, s.stop, 16, 0.3, { from: 0.4 });
      vis(h, s.ok, 17, 0.5, { from: 0.4 });
      vis(h, s.slot, 19, 0.2, { from: 1 }); vis(h, s.slotLab, 19, 0.4);
      h.set(s.glowL, { o: h.seg(21, 0.2, 0.6) }); h.set(s.glowR, { o: h.seg(21, 0.2, 0.6) });
      vis(h, s.join, 21, 0.3, { from: 1 });
    }
  };

  /* ---------------------------------------------------------------- 7 the stop and the hand-back */
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.A = h.group();
      h.card(960, 415, 1500, 400, { parent: s.A });
      s.panel = s.A;
      s.tag1 = pill(h, 400, 265, 320, 48, 'Stopping condition', { size: 24 });
      s.r1a = h.label('Process the 500 most recent shipments,', 240, 320, { anchor: 'start', size: 30, weight: 600 });
      s.r1b = h.label('then stop and report how many remain.', 240, 362, { anchor: 'start', size: 30, weight: 600 });
      s.u1 = h.el('rect', { x: 240, y: 380, width: 600, height: 5, rx: 2.5, fill: C.blue });
      s.tag2 = pill(h, 400, 435, 320, 48, 'Hand-back trigger', { size: 24 });
      s.mk = pill(h, 1500, 435, 300, 48, 'Marketing agent', { fill: C.blue, size: 24 });
      s.r2a = h.label('Stop and ask before recommending a cut', 240, 490, { anchor: 'start', size: 30, weight: 600 });
      s.r2b = h.label('of more than 30% to any single campaign.', 240, 532, { anchor: 'start', size: 30, weight: 600 });
      s.u2 = h.el('rect', { x: 240, y: 550, width: 270, height: 5, rx: 2.5, fill: C.blue });
      s.cA = h.group(); h.card(520, 800, 640, 130, { parent: s.cA });
      s.cA2 = h.group(); h.label('Reversible, local', 500, 780, { size: 32, weight: 700, color: C.navy, parent: s.cA2 }); h.label('Runs on', 500, 828, { size: 26, weight: 600, color: C.grey, parent: s.cA2 }); into(s.cA2, h.badge(780, 800, 'ok', 28));
      s.cB = h.group(); h.card(1400, 800, 640, 130, { parent: s.cB });
      s.cB2 = h.group(); h.label('Hard to undo', 1380, 780, { size: 32, weight: 700, color: C.navy, parent: s.cB2 }); into(s.cB2, h.badge(1660, 800, 'stop', 28));
      s.cB3 = h.label('Waits for us', 1380, 828, { size: 26, weight: 600, color: C.grey });
      s.chk = pill(h, 960, 690, 440, 56, 'Restated as checks', { size: 28 });
      s.dot = h.dotted('M960,615 L960,662', { w: 6 });
      s.c1 = h.group(); h.card(960, 790, 1100, 80, { parent: s.c1 }); h.el('rect', { x: 440, y: 770, width: 40, height: 40, rx: 8, fill: C.white, stroke: C.grey, 'stroke-width': 4 }, s.c1); h.label('Stopped at 500 and reported the rest?', 520, 790, { anchor: 'start', size: 28, weight: 600, parent: s.c1 });
      s.c2 = h.group(); h.card(960, 895, 1100, 80, { parent: s.c2 }); h.el('rect', { x: 440, y: 875, width: 40, height: 40, rx: 8, fill: C.white, stroke: C.grey, 'stroke-width': 4 }, s.c2); h.label('Asked before any cut above 30%?', 520, 895, { anchor: 'start', size: 28, weight: 600, parent: s.c2 });
      // phase D
      s.stuffed = h.group(); h.card(960, 520, 460, 300, { parent: s.stuffed });
      ['C0', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6'].forEach((k, i) => h.el('rect', { x: 770 + (i % 2) * 10, y: 410 + 28 * i, width: 300 - (i % 3) * 40, height: 12, rx: 6, fill: i % 2 ? C.tint3 : C.tint2 }, s.stuffed));
      s.stuffLab = h.label('Too many rules', 960, 700, { size: 34, weight: 700, color: C.navy });
      s.split = h.dotted('M960,360 L960,680', { w: 7 });
      s.d1 = h.group(); h.doc(620, 520, 300, 220, { parent: s.d1 }); h.label('Reason in free text', 620, 665, { size: 30, weight: 700, color: C.navy, parent: s.d1 });
      s.d2 = h.group(); h.doc(1300, 520, 300, 220, { parent: s.d2 }); h.label('Apply format, act', 1300, 665, { size: 30, weight: 700, color: C.navy, parent: s.d2 });
      s.arr = h.arrow(790, 520, 1130, 520, { w: 12, color: C.blue });
      return s;
    },
    update(h, s) {
      const OUT = { out: [17, 0] };
      vis(h, s.panel, 0, 0, { dy: 20, out: [17, 0] });
      vis(h, s.tag1, 1, 0.2, { dx: -20, out: [17, 0] });
      vis(h, s.r1a, 2, 0.2, { out: [17, 0] }); vis(h, s.r1b, 3, 0.2, { out: [17, 0] });
      const u = h.seg(4, 0, 0.8); h.set(s.u1, { o: h.seg(3, 1.2, 0.4) * (1 - h.seg(17, 0, 0.5)), s: (0.5 + 0.5 * u) * (1 + 0.03 * Math.sin(Math.PI * h.seg(4, 0.8, 0.8, 'lin'))) });
      vis(h, s.tag2, 5, 0.2, { dx: -20, out: [17, 0] });
      vis(h, s.mk, 6, 0.2, { from: 0.8, out: [17, 0] });
      vis(h, s.r2a, 7, 0.2, { out: [17, 0] }); vis(h, s.r2b, 8, 0.2, { out: [17, 0] });
      h.set(s.u2, { o: h.seg(8, 1.0, 0.5) * (1 - h.seg(17, 0, 0.5)) });
      vis(h, s.cA, 9, 0.2, { dy: 14, out: [13, 0] }); vis(h, s.cB, 9, 0.6, { dy: 14, out: [13, 0] });
      vis(h, s.cA2, 10, 0.2, { out: [13, 0] });
      vis(h, s.cB2, 11, 0.2, { out: [13, 0] }); vis(h, s.cB3, 12, 0.6, { out: [13, 0] });
      vis(h, s.chk, 13, 0.4, { dy: 14, out: [17, 0] });
      vis(h, s.dot, 14, 0, { from: 1, out: [17, 0] });
      vis(h, s.c1, 15, 0.2, { dy: 14, out: [17, 0] }); vis(h, s.c2, 16, 0.2, { dy: 14, out: [17, 0] });
      vis(h, s.stuffed, 17, 0.5, { from: 0.8, out: [19, 0] }); vis(h, s.stuffLab, 17, 0.9, { out: [19, 0] });
      vis(h, s.split, 18, 0.2, { from: 1, out: [19, 0.2] });
      vis(h, s.d1, 19, 0.3, { dx: 30 }); vis(h, s.d2, 20, 0.3, { dx: -30 });
      vis(h, s.arr, 21, 0.3, { dx: -20, from: 1 });
    }
  };

  /* ---------------------------------------------------------------- 8 a versioned prompt file */
  SCENES.s08 = {
    build(h) {
      const s = {};
      s.P = h.group();
      h.card(520, 560, 760, 520, { parent: s.P });
      s.body = h.group();
      [480, 560, 420, 540, 360].forEach((w, k) => h.el('rect', { x: 180, y: 413 + 45 * k, width: w, height: 14, rx: 7, fill: C.tint2 }, s.body));
      s.fname = h.label('prompts/shipment_agent.md', 180, 345, { anchor: 'start', size: 26, weight: 700, color: C.navy });
      s.ver = pill(h, 790, 345, 170, 44, 'Version 3', { size: 24 });
      s.vpf = pill(h, 520, 240, 400, 52, 'Versioned prompt file', { fill: C.blue, size: 28 });
      s.vc = tile(h, 520, 890, 300, 52, 'Version control', { size: 26, fill: C.tint1, shadow: false });
      s.nl = h.label('Hand back any customer legal threat.', 180, 690, { anchor: 'start', size: 26, weight: 700, color: C.blue });
      s.logCard = h.card(1380, 470, 800, 230);
      s.logPill = pill(h, 1380, 320, 240, 44, 'Change log', { size: 24 });
      s.log1 = h.label('v3: hand back any customer legal threat.', 1010, 440, { anchor: 'start', size: 26, weight: 600 });
      s.log2 = h.label('Why: two test cases failed.', 1010, 510, { anchor: 'start', size: 26, weight: 600 });
      s.whyRing = h.card(1380, 510, 780, 56, { fill: 'none', stroke: C.blue, sw: 5, shadow: false, r: 14 });
      s.whyTag = pill(h, 1380, 625, 300, 44, 'Why recorded', { fill: C.blue, size: 24 });
      s.rerun = h.label('Rerun all cases', 1380, 710, { size: 26, weight: 600, color: C.grey });
      s.sq = [0, 1, 2, 3, 4, 5].map(k => {
        const g = h.group(), x = 1130 + 110 * k;
        const failed = k < 2;
        h.card(x, 790, 90, 76, { parent: g, stroke: C.tint3, sw: 3 });
        const bad = into(g, h.badge(x, 790, 'stop', 22)), good = into(g, h.badge(x, 790, 'ok', 22));
        return { g, bad, good, failed };
      });
      s.two = h.label('Two fixed', 1185, 868, { size: 28, weight: 700, color: C.navy });
      s.none = h.label('None broken', 1515, 868, { size: 28, weight: 700, color: C.navy });
      // phase 2
      s.hdoc = h.group(); h.doc(330, 600, 230, 170, { parent: s.hdoc }); h.label('Benefits agent', 330, 725, { size: 30, weight: 700, color: C.navy, parent: s.hdoc });
      s.hwarn = h.group(); h.card(330, 400, 440, 80, { parent: s.hwarn }); h.label('Leave rules mixed', 300, 400, { size: 28, weight: 700, parent: s.hwarn }); into(s.hwarn, h.badge(490, 400, 'warn', 22));
      s.hlog = h.group(); h.card(960, 600, 540, 200, { parent: s.hlog }); h.label('v2.1: leave rule, two examples.', 960, 600, { size: 26, weight: 600, parent: s.hlog });
      s.hpill = pill(h, 960, 475, 240, 44, 'Version 2.1', { size: 24 });
      s.htag = pill(h, 960, 740, 300, 44, 'Ticket logged', { fill: C.blue, size: 24 });
      s.harr = h.arrow(1250, 600, 1390, 600, { w: 10, color: C.blue });
      s.hok = h.group(); h.card(1600, 600, 360, 110, { parent: s.hok }); h.label('US cases pass', 1580, 600, { size: 28, weight: 700, parent: s.hok }); into(s.hok, h.badge(1735, 600, 'ok', 24));
      return s;
    },
    update(h, s) {
      const O = [17, 0];
      vis(h, s.P, 0, 0, { dy: 20, out: O });
      vis(h, s.body, 1, 0.3, { out: O });
      vis(h, s.fname, 2, 0.5, { out: O });
      vis(h, s.vc, 3, 0.2, { dy: 10, out: O });
      vis(h, s.vpf, 4, 0.8, { dy: -14, out: O });
      vis(h, s.ver, 5, 1.0, { from: 0.8, out: O, pulse: [6, 0.3] });
      h.set(s.logCard, { o: h.seg(7, 0.2, 0.5) * (1 - h.seg(17, 0, 0.5)) });
      vis(h, s.logPill, 7, 0.4, { dy: -10, out: O });
      vis(h, s.nl, 8, 0.2, { dx: -30, out: O });
      vis(h, s.log1, 9, 0.2, { out: O });
      vis(h, s.log2, 10, 0.2, { out: O });
      vis(h, s.whyTag, 11, 0.2, { dy: 10, out: O });
      h.set(s.whyRing, { o: h.seg(11, 0.2, 0.5) * (1 - h.seg(17, 0, 0.5)) });
      h.set(s.logCard, { o: h.seg(7, 0.2, 0.5) * (1 - h.seg(17, 0, 0.5)), s: 1 + 0.03 * Math.sin(Math.PI * h.seg(12, 0, 0.8, 'lin')) * 1 });
      s.sq.forEach((q, k) => {
        const a = q.failed ? h.seg(10, 0.8 + 0.4 * k, 0.5) : h.seg(13, 0.3 + 0.3 * (k - 2), 0.5);
        const fixed = q.failed ? h.seg(15, 0.3 * k, 0.5) : 1;
        h.set(q.g, { o: a * (1 - h.seg(17, 0, 0.5)), s: 0.85 + 0.15 * a });
        h.set(q.bad, { o: 1 - fixed }); h.set(q.good, { o: q.failed ? fixed : 1 });
      });
      vis(h, s.rerun, 13, 0.2, { out: O });
      vis(h, s.two, 15, 0.8, { out: O }); vis(h, s.none, 15, 1.6, { out: O });
      // phase 2
      vis(h, s.hdoc, 17, 0.3, { dy: 20 });
      vis(h, s.hwarn, 18, 0.3, { dy: -14 });
      vis(h, s.hlog, 19, 0.3, { dy: 14 }); vis(h, s.hpill, 19, 0.6, { dy: -10 });
      vis(h, s.htag, 20, 0.2, { dy: 10 });
      vis(h, s.harr, 21, 0.2, { dx: -20, from: 1 }); vis(h, s.hok, 21, 0.6, { dx: 20 });
    }
  };

  /* ---------------------------------------------------------------- 9 prompts as application code */
  SCENES.s09 = {
    build(h) {
      const s = {};
      const X = [300, 740, 1180, 1620], T = ['Edit the file', 'Record why', 'Rerun the cases', 'Review and release'];
      s.row = h.dotted('M140,480 L1620,480', { w: 7 });
      s.rowP = h.el('path', { d: 'M300,560 L1620,560', fill: 'none', stroke: 'none' });
      s.ret = h.dotted('M1620,560 C1620,790 300,790 300,560', { w: 7 });
      s.retP = h.el('path', { d: 'M1620,560 C1620,790 300,790 300,560', fill: 'none', stroke: 'none' });
      s.nodes = X.map((x, i) => pill(h, x, 480, 330, 90, T[i], { size: 28 }));
      s.glow3 = ring(h, 1180, 480, 350, 110, C.blue, 55);
      s.glow4 = ring(h, 1620, 480, 350, 110, C.blue, 55);
      s.mark = iconDoc(h, 300, 560, 1.3);
      s.quote = tile(h, 960, 880, 1500, 96, 'OpenAI’s guide says “Treat prompts as application code,” so each edit gets reviewed.', { size: 28, fill: C.tint1, weight: 600 });
      s.person = h.person(1620, 340, 0.8); s.lead = h.label('Lead decides', 1620, 255, { size: 28, weight: 700, color: C.navy });
      s.c1 = tile(h, 1180, 620, 300, 64, 'Pinned snapshot', { size: 26, fill: C.tint1, weight: 700, color: C.navy });
      s.c2 = tile(h, 840, 620, 300, 64, 'Other snapshot', { size: 26, fill: C.tint1, weight: 700, color: C.navy });
      s.warn = h.badge(1010, 620, 'warn', 22);
      s.up = h.dotted('M1180,587 L1180,530', { w: 6 });
      s.hosted = tile(h, 700, 660, 380, 80, 'Hosted prompts', { size: 30, fill: C.tint1, weight: 700, color: C.navy });
      s.hstop = h.badge(900, 625, 'stop', 26);
      s.harr = h.arrow(910, 660, 1130, 660, { w: 10, color: C.blue });
      s.repo = tile(h, 1380, 660, 420, 80, 'In your repository', { size: 30, weight: 700, color: C.navy });
      s.mon = h.label('Note: OpenAI hosted prompt objects shut down 30 November 2026.', 960, 995, { size: 22, weight: 600, color: C.blue, italic: true });
      return s;
    },
    update(h, s) {
      vis(h, s.mark, 0, 0.3, { from: 0.6 });
      vis(h, s.quote, 1, 0.5, { dy: 16, pulse: [4, 0.3] });
      vis(h, s.row, 2, 0.2, { from: 1 });
      vis(h, s.ret, 3, 0.2, { from: 1, out: [16, 0] });
      s.nodes.forEach((n, i) => vis(h, n, 5, 0.3 + 0.5 * i, { dy: 20 }));
      // marker: row path through lines 6-7, return path from line 11
      const q = 0.7 * h.seg(6, 0.2, 3.0, 'inOut') + 0.3 * h.seg(7, 0.3, 1.6, 'inOut');
      const r = h.seg(11, 0, 3.5, 'inOut');
      const pt = r > 0 ? h.along(s.retP, r) : h.along(s.rowP, q);
            h.set(s.mark, { x: pt.x - 300, y: pt.y - 560, o: h.seg(0, 0.3, 0.5, 'out') });
      vis(h, s.person, 8, 0.3, { dy: 14 }); vis(h, s.lead, 9, 0.2);
      h.set(s.glow4, { o: h.seg(10, 0, 0.5) });
      h.set(s.glow3, { o: h.seg(15, 0.5, 0.5) * (1 - h.seg(16, 0, 0.5)) });
      vis(h, s.c1, 12, 0.5, { dy: 14, out: [16, 0] }); vis(h, s.c2, 13, 0.3, { dy: 14, out: [16, 0] });
      vis(h, s.warn, 14, 0.4, { from: 0.4, out: [16, 0] });
      vis(h, s.up, 15, 0, { from: 1, out: [16, 0] });
      vis(h, s.hosted, 16, 0.6, { dy: 14 });
      vis(h, s.hstop, 17, 0.8, { from: 0.4 });
      vis(h, s.harr, 19, 0.3, { dx: -20, from: 1 });
      vis(h, s.repo, 20, 0.3, { dx: 20 });
      vis(h, s.mon, 0, 0.5, { from: 1, pulse: [18, 0.5] });
    }
  };

  /* ---------------------------------------------------------------- 10 when a task becomes a goal */
  SCENES.s10 = {
    build(h) {
      const s = {};
      s.track = h.line('M300,760 L1620,760', { w: 10, color: C.tint3 });
      s.eT = h.label('Task', 300, 830, { size: 36, weight: 700, color: C.navy });
      s.eG = h.label('Goal', 1620, 830, { size: 36, weight: 700, color: C.navy });
      s.docs = [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const g = h.group(); h.doc(260 + 90 * (k % 4), 390 + 80 * Math.floor(k / 4), 76, 58, { parent: g }); return g; });
      s.forty = h.label('Forty files', 440, 300, { size: 34, weight: 700, color: C.navy });
      s.tok = h.group();
      h.card(440, 650, 380, 84, { parent: s.tok });
      h.label('Summarise one report', 440, 650, { size: 28, weight: 600, parent: s.tok });
      s.tOk = into(s.tok, h.badge(620, 610, 'ok', 24));
      s.tStop = into(s.tok, h.badge(620, 610, 'stop', 24));
      s.tLab = h.label('Needs a stop?', 440, 560, { size: 28, weight: 700, color: C.navy, parent: s.tok });
      s.q = h.group(); h.circle(700, 560, 40, { fill: C.navy, parent: s.q }); h.label('?', 700, 562, { size: 46, weight: 700, color: C.white, parent: s.q });
      s.thr = h.dotted('M1000,570 L1000,790', { w: 7 });
      s.thrLab = h.label('Past our checks', 1000, 530, { size: 28, weight: 700, color: C.navy });
      s.out = tile(h, 1300, 930, 380, 70, 'Outside systems', { size: 28, fill: C.tint1, weight: 700, color: C.navy });
      s.warn = h.badge(1520, 930, 'warn', 24);
      s.tok2 = h.group(); h.card(1440, 650, 380, 84, { parent: s.tok2 }); h.label('One obvious route', 1440, 650, { size: 28, weight: 600, parent: s.tok2 });
      s.ask = h.label('Stop and hand-back?', 1000, 880, { size: 30, weight: 700, color: C.navy });
      s.loop = h.el('ellipse', { cx: 1000, cy: 690, rx: 230, ry: 105, fill: 'none', stroke: C.tint3, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '1 14' });
      s.nv = h.group(); h.doc(1500, 480, 170, 120, { parent: s.nv }); h.label('New version', 1500, 575, { size: 28, weight: 700, color: C.navy, parent: s.nv });
      return s;
    },
    update(h, s) {
      vis(h, s.track, 0, 0, { from: 1 }); vis(h, s.eT, 0, 0.4); vis(h, s.eG, 0, 0.8);
      s.docs.forEach((d, k) => { if (k === 0) vis(h, d, 1, 0.5, { from: 0.7 }); else vis(h, d, 3, 0.3 + 0.25 * (k - 1), { from: 0.7 }); });
      vis(h, s.forty, 3, 0.2);
      const dx = 440 * h.seg(6, 0.5, 2.5, 'inOut') + 560 * h.seg(7, 0.3, 2.5, 'inOut');
      h.set(s.tok, { x: dx, o: h.seg(1, 0.2, 0.5, 'out') * (1 - h.seg(12, 0, 0.5)) });
      const tokO = h.seg(1, 0.2, 0.5, 'out') * (1 - h.seg(12, 0, 0.5));
      h.set(s.tOk, { o: h.seg(2, 0.2, 0.4) * (1 - h.seg(7, 1.5, 0.4)) });
      h.set(s.tStop, { o: h.seg(7, 2.0, 0.4) });
      h.set(s.tLab, { o: h.seg(7, 2.0, 0.4) });
      vis(h, s.q, 4, 0.3, { from: 0.5, out: [7, 0] });
      vis(h, s.thr, 5, 0.3, { from: 1, pulse: [10, 0] }); vis(h, s.thrLab, 5, 0.3);
      vis(h, s.out, 8, 0.4, { dy: 14, pulse: [11, 0] }); vis(h, s.warn, 9, 0.8, { from: 0.4 });
      vis(h, s.tok2, 12, 0.3, { from: 0.9, out: [14, 0] });
      h.set(s.tok2, { x: -1000 * h.seg(13, 0.3, 2.5, 'inOut'), o: h.seg(12, 0.3, 0.5, 'out') * (1 - h.seg(14, 0, 0.5)) });
      vis(h, s.ask, 15, 0.3, { dim: [16, 0.5, 0.45] });
      vis(h, s.loop, 17, 0.3, { from: 1 });
      vis(h, s.nv, 18, 0.2, { dy: 14, pulse: [19, 0] });
    }
  };

  /* ---------------------------------------------------------------- 11 summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      const Y = [330, 450, 570, 690, 810];
      const T = ['Task has steps, goal needs stop and hand-back', 'Instruction first, reasons second, checks last', 'TCR names output, GCS adds stop, hand-back', 'Versioned file, reason recorded, every case rerun', 'A task past our checks becomes a goal'];
      s.tiles = Y.map((y, i) => {
        const g = h.group();
        h.card(740, y, 1200, 96, { parent: g });
        h.circle(200, y, 30, { fill: C.navy, parent: g }); h.label(String(i + 1), 200, y + 2, { size: 30, weight: 700, color: C.white, parent: g });
        h.label(T[i], 260, y, { anchor: 'start', size: 30, weight: 600, parent: g });
        return g;
      });
      s.lit = Y.map(y => h.card(740, y, 1200, 96, { fill: 'none', stroke: C.blue, sw: 5, shadow: false }));
      s.doc = h.group(); h.doc(1650, 480, 240, 180, { parent: s.doc }); h.label('shipment_agent.md', 1650, 610, { size: 24, weight: 700, color: C.navy, parent: s.doc });
      s.tick = h.badge(1760, 410, 'ok', 26);
      s.why = tile(h, 1650, 730, 340, 90, ['Reason beside', 'the change'], { size: 26, lh: 34, fill: C.tint1, weight: 700, color: C.navy });
      s.chip = tile(h, 1650, 925, 360, 76, 'Which model reads it?', { size: 26, weight: 700, color: C.navy });
      s.arrow = h.dotted('M1650,790 L1650,885', { w: 7 });
      return s;
    },
    update(h, s) {
      vis(h, s.doc, 0, 0.5, { dy: 20 });
      const A = [1, 3, 5, 6, 9], L = [2, 4, 10, 7, 10];
      s.tiles.forEach((t, i) => vis(h, t, A[i], 0.3, { dy: 16 }));
      s.lit.forEach((l, i) => {
        const own = i === 2 ? h.seg(5, 1.0, 0.5) : h.seg(L[i], 0, 0.5);
        h.set(l, { o: Math.max(own * (i < 4 ? 1 : 1) * (i === 2 || i === 4 ? 1 : 1), h.seg(10, 0, 0.6)) * h.seg(A[i], 0.3, 0.4) * (i < 4 ? (1 - 0.0) : 1) });
      });
      vis(h, s.tick, 8, 0.5, { from: 0.4 });
      vis(h, s.why, 11, 0.5, { dy: 14, pulse: [13, 0.3] });
      vis(h, s.chip, 14, 0.4, { dy: 14 });
      vis(h, s.arrow, 15, 0.3, { from: 1 });
    }
  };
})();
