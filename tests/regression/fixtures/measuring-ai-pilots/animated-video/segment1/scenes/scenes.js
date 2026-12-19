/* Segment 1: Does It Pay Back. Scene animations (the claims team, end to end).
 * Every action is anchored to a subtitle line with h.seg(lineIndex, offset, duration, ease).
 */
(function () {
  const C = GL.C;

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
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }
  function ring(h, cx, cy, w, hh, col, parent, r) {
    return h.card(cx, cy, w, hh, { r: r === undefined ? 22 : r, fill: 'none', stroke: col || C.blue, sw: 6, shadow: false, parent: parent });
  }
  function circRing(h, cx, cy, r, col) {
    return h.el('circle', { cx, cy, r, fill: 'none', stroke: col || C.blue, 'stroke-width': 6 });
  }
  function qmark(h, cx, cy, r, parent) {
    const g = h.group(parent);
    h.circle(cx, cy, r, { fill: C.navy, parent: g });
    h.label('?', cx, cy + 2, { size: r * 1.2, weight: 700, color: C.white, parent: g });
    return g;
  }
  function chip(h, cx, cy, n) {
    const g = h.group();
    h.circle(cx, cy, 38, { fill: C.navy, parent: g });
    h.label(String(n), cx, cy + 2, { size: 36, weight: 700, color: C.white, parent: g });
    return g;
  }
  /* appears on line i, optionally gone from line outI */
  function vis(h, el, i, off, d, outI, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.6 : d, 'out');
    const q = outI === undefined ? 0 : h.seg(outI, 0, 0.5);
    const f = o.from === undefined ? 0.9 : o.from;
    h.set(el, { o: p * (1 - q) * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function bar(h, x, y, w, hh, col, parent) {
    return h.el('rect', { x, y, width: w, height: hh, rx: hh / 2, fill: col }, parent);
  }
  function lab(h, s, x, y, size, col) {
    return h.label(s, x, y, { size: size || 30, weight: 700, color: col || C.navy });
  }

  /* ------------------------------------------------------------------ s01 cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.pill = pill(h, 960, 255, 380, 64, 'Pilot review', { size: 30 });
      s.mgr = h.person(300, 490, 1.4);
      s.mgrLab = lab(h, 'Team lead', 300, 660, 30);
      s.hc = h.group();
      h.card(650, 490, 400, 230, { parent: s.hc });
      s.num = h.label('400', 650, 470, { size: 100, weight: 700, color: C.navy, parent: s.hc });
      h.label('Hours saved', 650, 560, { size: 32, weight: 700, color: C.ink, parent: s.hc });
      s.hcRing = ring(h, 650, 490, 400, 230, C.blue);
      s.fin = h.person(1620, 490, 1.4);
      s.finLab = lab(h, 'Finance', 1620, 660, 30);
      s.fc = h.group();
      h.card(1270, 490, 400, 230, { parent: s.fc });
      h.label('?', 1270, 455, { size: 110, weight: 700, color: C.navy, parent: s.fc });
      s.flat = h.line('M1130,550 L1410,550', { w: 8, color: C.blue });
      s.tag = pill(h, 1270, 335, 150, 52, 'P&L', { fill: C.blue, size: 28 });
      s.fcRing = ring(h, 1270, 490, 400, 230, C.navy);
      s.link = h.dotted('M860,490 L1060,490', { w: 7 });
      s.lp = h.el('path', { d: 'M860,490 L1060,490', fill: 'none', stroke: 'none' });
      s.dot = h.circle(860, 490, 14, { fill: C.navy });
      s.q = qmark(h, 960, 490, 36);
      s.team = tile(h, 960, 800, 520, 86, 'Claims team', { size: 36, fill: C.tint1 });
      s.path2 = h.dotted('M560,905 L1360,905', { w: 7 });
      s.first = h.label('First week', 560, 955, { size: 26, weight: 600, color: C.grey });
      s.dec = h.label('Decision', 1360, 955, { size: 26, weight: 600, color: C.grey });
      return s;
    },
    update(h, s) {
      vis(h, s.pill, 0, 0, 0.6, undefined, { dy: -16 });
      vis(h, s.mgr, 1, 0, 0.6, undefined, { from: 0.7, dy: 20 });
      vis(h, s.mgrLab, 1, 0.3, 0.5);
      const hp = h.seg(2, 0.6, 0.6), pu = h.seg(10, 0, 0.9);
      h.set(s.hc, { o: hp, s: 0.9 + 0.1 * hp + 0.05 * Math.sin(Math.PI * pu), y: 14 * (1 - hp) });
      s.num.textContent = String(Math.round(400 * h.seg(2, 1.0, 1.3, 'inOut')));
      vis(h, s.fin, 3, 0, 0.6, undefined, { from: 0.7, dy: 20 });
      vis(h, s.finLab, 3, 0.3, 0.5);
      vis(h, s.fc, 4, 0.4, 0.6, undefined, { dy: 14 });
      vis(h, s.tag, 5, 0.3, 0.5, undefined, { dy: -10 });
      vis(h, s.link, 6, 0.3, 0.6, undefined, { from: 1 });
      drawIn(h, s.flat, h.seg(7, 0.2, 1.2, 'inOut'));
      const pt = h.along(s.lp, h.seg(7, 0.3, 2.4, 'inOut'));
      h.set(s.dot, { o: h.seg(7, 0.2, 0.3), x: pt.x - 860, y: pt.y - 490 });
      vis(h, s.hcRing, 8, 0, 0.5, undefined, { from: 1 });
      vis(h, s.fcRing, 9, 0, 0.5, undefined, { from: 1 });
      vis(h, s.q, 11, 0.2, 0.6, undefined, { from: 0.5 });
      vis(h, s.team, 12, 0, 0.6, undefined, { dy: 20 });
      vis(h, s.path2, 13, 0.2, 0.7, undefined, { from: 1 });
      vis(h, s.first, 13, 0.4, 0.5);
      vis(h, s.dec, 13, 1.0, 0.5);
    }
  };

  /* ------------------------------------------------------------------ s02 agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const Y = [400, 540, 680, 820], T = ['Define terms', 'Measure one task', 'Compare hours with cash', 'Name three numbers'];
      s.pill = pill(h, 500, 265, 380, 60, 'Finance question', { size: 28 });
      s.chips = Y.map((y, i) => chip(h, 170, y, i + 1));
      s.txt = Y.map((y, i) => h.label(T[i], 240, y + 2, { size: 40, weight: 700, color: C.navy, anchor: 'start' }));
      s.p1 = pill(h, 860, 400, 240, 64, 'Baseline', { fill: C.blue, size: 28 });
      s.p2 = pill(h, 1150, 400, 300, 64, 'Cost per task', { fill: C.blue, size: 28 });
      s.ul2 = h.line('M240,584 L800,584', { w: 5, color: C.blue });
      s.ul3 = h.line('M240,724 L860,724', { w: 5, color: C.blue });
      s.rings = Y.map(y => circRing(h, 170, y, 48));
      return s;
    },
    update(h, s) {
      vis(h, s.pill, 0, 0, 0.6, undefined, { dy: -16 });
      const L = [1, 3, 5, 7];
      s.chips.forEach((c, i) => { vis(h, c, L[i], 0, 0.5, undefined, { from: 0.7 }); vis(h, s.txt[i], L[i], 0.2, 0.6, undefined, { dx: -20 }); });
      vis(h, s.p1, 2, 0, 0.5, undefined, { dy: -14 });
      vis(h, s.p2, 2, 0.6, 0.5, undefined, { dy: -14 });
      drawIn(h, s.ul2, h.seg(4, 0, 0.9, 'inOut'));
      drawIn(h, s.ul3, h.seg(6, 0, 0.9, 'inOut'));
      s.rings.forEach(r => vis(h, r, 8, 0, 0.5, undefined, { from: 1 }));
    }
  };

  /* ------------------------------------------------------------------ s03 list */
  SCENES.s03 = {
    build(h) {
      const s = {};
      s.pill = pill(h, 960, 265, 340, 60, 'Two outcomes', { size: 28 });
      s.c1 = chip(h, 170, 420, 1); s.t1 = h.label('Name the three numbers', 240, 422, { size: 40, weight: 700, color: C.navy, anchor: 'start' });
      s.c2 = chip(h, 170, 620, 2); s.t2 = h.label('Explain time versus cash', 240, 622, { size: 40, weight: 700, color: C.navy, anchor: 'start' });
      s.qs = [1200, 1400, 1600].map(x => qmark(h, x, 420, 48));
      s.hours = tile(h, 1190, 620, 300, 84, 'Hours saved', { size: 30, fill: C.tint1 });
      s.path = h.dotted('M1350,620 L1450,620', { w: 6 });
      s.pl = tile(h, 1590, 620, 200, 84, 'P&L', { size: 30, fill: C.tint1 });
      s.warn = h.badge(1400, 568, 'warn', 28);
      s.r1 = circRing(h, 170, 420, 48);
      s.r2 = circRing(h, 170, 620, 48);
      s.f = [700, 960, 1220].map((x, i) => pill(h, x, 850, 220, 70, ['Fund', 'Stop', 'Scale'][i], { fill: i === 0 ? C.navy : C.blue, size: 30 }));
      return s;
    },
    update(h, s) {
      vis(h, s.pill, 0, 0, 0.6, undefined, { dy: -16 });
      vis(h, s.c1, 1, 0, 0.5, undefined, { from: 0.7 }); vis(h, s.t1, 1, 0.2, 0.6, undefined, { dx: -20 });
      s.qs.forEach((q, i) => vis(h, q, 2, 0.3 + 0.4 * i, 0.5, undefined, { from: 0.6 }));
      vis(h, s.c2, 3, 0, 0.5, undefined, { from: 0.7 }); vis(h, s.t2, 3, 0.2, 0.6, undefined, { dx: -20 });
      vis(h, s.hours, 4, 0.2, 0.5, undefined, { dy: 12 });
      vis(h, s.path, 4, 0.9, 0.5, undefined, { from: 1 });
      vis(h, s.pl, 4, 1.2, 0.5, undefined, { dy: 12 });
      vis(h, s.warn, 4, 1.8, 0.4, undefined, { from: 0.4 });
      vis(h, s.r1, 5, 0, 0.5, undefined, { from: 1 }); vis(h, s.r2, 5, 0.3, 0.5, undefined, { from: 1 });
      vis(h, s.f[0], 6, 0.8, 0.5, undefined, { dy: 14 });
      vis(h, s.f[1], 7, 0, 0.5, undefined, { dy: 14 }); vis(h, s.f[2], 7, 0.5, 0.5, undefined, { dy: 14 });
    }
  };

  /* ------------------------------------------------------------------ s04 baseline */
  SCENES.s04 = {
    build(h) {
      const s = {};
      const A = s.A = h.group(), B = s.B = h.group(), Cg = s.Cg = h.group();
      /* phase A: the four weeks */
      s.person = h.person(230, 480, 1.3, { parent: A });
      s.personLab = h.label('Claims team', 230, 650, { size: 28, weight: 700, color: C.navy, parent: A });
      s.bot = h.bot(1650, 480, 1.3, { parent: A });
      s.botLab = h.label('Tool off', 1650, 650, { size: 28, weight: 700, color: C.grey, parent: A });
      s.wk = [560, 730, 900, 1070].map((x, i) => {
        const g = h.group(A);
        tile(h, x, 370, 150, 70, 'Week ' + (i + 1), { size: 28, fill: C.tint1, shadow: false, parent: g });
        return { g, f: h.badge(x + 62, 340, 'ok', 20) };
      });
      h.label('Handling time', 500, 487, { size: 26, weight: 600, color: C.grey, anchor: 'start', parent: A });
      h.label('Cost per claim', 500, 607, { size: 26, weight: 600, color: C.grey, anchor: 'start', parent: A });
      bar(h, 500, 510, 700, 40, C.tint2, A); bar(h, 500, 630, 700, 40, C.tint2, A);
      s.b1 = bar(h, 500, 510, 700, 40, C.blue, A); s.b2 = bar(h, 500, 630, 700, 40, C.navy, A);
      s.br = ring(h, 850, 520, 830, 420, C.blue, A);
      s.fast = pill(h, 1480, 290, 300, 64, '30% faster', { size: 30, parent: A });
      s.arr = h.dotted('M1265,470 C1400,470 1480,420 1480,332', { w: 6, parent: A });
      /* phase B: a guess */
      s.fast2 = pill(h, 960, 380, 320, 64, '30% faster', { size: 30, parent: B });
      s.guessLink = h.dotted('M960,415 L960,545', { w: 6, parent: B });
      s.guess = tile(h, 960, 630, 420, 150, 'Guess', { size: 48, fill: C.white, stroke: C.tint3, parent: B });
      s.warn = h.badge(1190, 630, 'warn', 32);
      /* phase C: the definition */
      s.wk2 = [600, 770, 940, 1110].map((x, i) => tile(h, x, 330, 150, 70, 'Week ' + (i + 1), { size: 28, fill: C.blue, stroke: C.blue, color: C.white, shadow: false, parent: Cg }));
      s.word = h.label('Baseline', 960, 520, { size: 120, weight: 700, color: C.navy, parent: Cg });
      s.def1 = h.label('Cost before the pilot', 960, 640, { size: 40, weight: 600, color: C.ink, parent: Cg });
      s.def2 = pill(h, 960, 730, 340, 60, 'Measured first', { fill: C.blue, size: 28, parent: Cg });
      s.bot2 = h.bot(1620, 520, 1.2);
      s.bot2Lab = h.label('Tool live', 1620, 680, { size: 28, weight: 700, color: C.navy });
      s.gone = h.label('Old way gone', 1620, 760, { size: 30, weight: 700, color: C.ink });
      s.stop = h.badge(1620, 825, 'stop', 30);
      s.q = qmark(h, 1290, 330, 36);
      return s;
    },
    update(h, s) {
      h.set(s.A, { o: 1 - h.seg(7, 0, 0.5) });
      vis(h, s.person, 0, 0, 0.6, undefined, { from: 0.7, dy: 20 }); vis(h, s.personLab, 0, 0.3, 0.5);
      h.set(s.bot, { o: 0.4 * h.seg(1, 0, 0.6) });
      vis(h, s.botLab, 1, 0.3, 0.5);
      s.wk.forEach((w, i) => {
        vis(h, w.g, 2, 0.2 + 0.15 * i, 0.5, undefined, { dy: 14 });
        h.set(w.f, { o: h.seg(2, 0.9 + 0.9 * i, 0.4) * (1 - h.seg(7, 0, 0.5)) });
      });
      s.b1.setAttribute('width', 700 * h.seg(2, 0.8, 3.0, 'inOut')); h.set(s.b1, { o: h.seg(2, 0.8, 0.3) });
      s.b2.setAttribute('width', 700 * h.seg(3, 0, 2.0, 'inOut')); h.set(s.b2, { o: h.seg(3, 0, 0.3) });
      vis(h, s.br, 4, 0, 0.6, undefined, { from: 1 });
      vis(h, s.fast, 5, 0.8, 0.6, undefined, { dy: -14 });
      vis(h, s.arr, 6, 0.2, 0.7, undefined, { from: 1 });
      h.set(s.B, { o: h.seg(7, 0.55, 0.6) * (1 - h.seg(9, 0, 0.5)) });
      vis(h, s.guess, 7, 0.9, 0.5, undefined, { dy: 14 });
      h.set(s.warn, { o: h.seg(8, 0.1, 0.5) * (1 - h.seg(9, 0, 0.5)) });
      h.set(s.Cg, { o: h.seg(9, 0.55, 0.6) });
      s.wk2.forEach(w => h.set(w, { o: 1 - 0.7 * h.seg(14, 0, 0.6) }));
      vis(h, s.word, 9, 0.6, 0.7, undefined, { from: 0.8 });
      vis(h, s.def1, 10, 0, 0.6, undefined, { dy: 14 });
      vis(h, s.def2, 11, 0, 0.6, undefined, { dy: 14 });
      vis(h, s.bot2, 12, 0, 0.6, undefined, { from: 0.7, dy: 20 }); vis(h, s.bot2Lab, 12, 0.3, 0.5);
      vis(h, s.gone, 13, 0, 0.5); vis(h, s.stop, 13, 0.6, 0.4, undefined, { from: 0.4 });
      vis(h, s.q, 14, 0.2, 0.6, undefined, { from: 0.5 });
    }
  };

  /* ------------------------------------------------------------------ s05 cost per task */
  SCENES.s05 = {
    build(h) {
      const s = {};
      const A = s.A = h.group(), B = s.B = h.group();
      s.pill = pill(h, 960, 255, 300, 60, 'Baseline', { size: 28, parent: A });
      s.path = h.dotted('M250,470 L1470,470', { w: 6, parent: A });
      s.bot = h.bot(250, 320, 0.9, { parent: A });
      s.doc = h.group(A);
      h.card(250, 470, 260, 84, { r: 16, parent: s.doc });
      h.el('rect', { x: 250 - 130 + 16, y: 470 - 42 + 16, width: 10, height: 52, rx: 5, fill: C.blue }, s.doc);
      s.docLab = h.label('One task', 264, 470, { size: 26, weight: 600, color: C.ink, parent: s.doc });
      s.fee = tile(h, 700, 470, 260, 100, 'Tool fee', { size: 32, fill: C.tint1, parent: A });
      s.rev = h.group(A);
      tile(h, 1150, 470, 260, 100, 'Review time', { size: 32, fill: C.tint1, parent: s.rev });
      h.person(1150, 372, 0.5, { parent: s.rev });
      s.revRing = ring(h, 1150, 470, 260, 100, C.blue, A);
      s.arr = h.arrow(1290, 470, 1470, 470, { w: 8, parent: A });
      s.doneEmpty = h.card(1620, 470, 300, 110, { fill: C.white, stroke: C.blue, parent: A });
      s.done = tile(h, 1620, 470, 300, 110, 'Cost per task', { size: 34, fill: C.white, stroke: C.blue, weight: 700, color: C.navy, parent: A });
      s.tasks = h.label('Tasks completed', 1380, 545, { size: 26, weight: 600, color: C.grey, parent: A });
      /* phase B: two minutes and six */
      h.label('Drafting', 530, 405, { size: 30, weight: 700, color: C.navy, parent: B });
      h.label('Review', 970, 405, { size: 30, weight: 700, color: C.navy, parent: B });
      h.label('Tool fee', 1365, 405, { size: 30, weight: 700, color: C.navy, parent: B });
      s.d = h.el('rect', { x: 420, y: 430, width: 220, height: 100, rx: 14, fill: C.blue }, B);
      s.r = h.el('rect', { x: 640, y: 430, width: 660, height: 100, rx: 14, fill: C.navy }, B);
      s.f = h.el('rect', { x: 1300, y: 430, width: 130, height: 100, rx: 14, fill: C.tint2, stroke: C.blue, 'stroke-width': 4 }, B);
      s.dLab = h.label('2 min', 530, 482, { size: 34, weight: 700, color: C.white, parent: B });
      s.rLab = h.label('6 min', 970, 482, { size: 34, weight: 700, color: C.white, parent: B });
      s.br1 = h.line('M420,590 L640,590', { w: 6, color: C.blue, parent: B });
      s.br1Lab = h.label('Drafting only', 530, 640, { size: 30, weight: 700, color: C.ink, parent: B });
      s.br2 = h.line('M420,710 L1300,710', { w: 6, color: C.navy, parent: B });
      s.br2Lab = h.label('8 minutes', 860, 765, { size: 38, weight: 700, color: C.navy, parent: B });
      s.rRing = h.el('rect', { x: 632, y: 422, width: 676, height: 116, rx: 18, fill: 'none', stroke: C.blue, 'stroke-width': 6 }, B);
      s.warn = h.badge(700, 590, 'warn', 26);
      s.take = tile(h, 960, 900, 1000, 80, 'Leaving out review time flatters the tool.', { size: 34, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      h.set(s.A, { o: 1 - h.seg(9, 0, 0.5) });
      h.set(s.B, { o: h.seg(9, 0.55, 0.6) });
      vis(h, s.pill, 0, 0, 0.6, undefined, { dy: -16 });
      vis(h, s.path, 1, 0.2, 0.7, undefined, { from: 1 });
      const m1 = h.seg(4, 0.8, 1.2, 'inOut'), m2 = h.seg(5, 0.8, 1.2, 'inOut');
      s.docLab.textContent = h.seg(3, 0, 0.05) > 0.5 ? 'Claim reply' : 'One task';
      const dp = h.seg(2, 0, 0.6);
      h.set(s.doc, { o: dp * (1 - h.seg(7, 0, 0.5)), s: 0.9 + 0.1 * dp, x: 450 * m1 + 450 * m2, y: 130 * m1 });
      vis(h, s.bot, 3, 0, 0.6, undefined, { from: 0.7, dy: -10 });
      vis(h, s.fee, 4, 0, 0.5, undefined, { dy: 12 });
      vis(h, s.rev, 5, 0, 0.5, undefined, { dy: 12 });
      vis(h, s.revRing, 6, 0, 0.5, undefined, { from: 1 });
      vis(h, s.arr, 7, 0.2, 0.5, undefined, { from: 1 });
      vis(h, s.doneEmpty, 7, 0.4, 0.5);
      vis(h, s.tasks, 7, 0.9, 0.5);
      vis(h, s.done, 8, 0, 0.6, undefined, { from: 0.95 });
      s.d.setAttribute('width', 220 * h.seg(9, 0.8, 1.2, 'inOut')); h.set(s.d, { o: h.seg(9, 0.8, 0.3) });
      s.r.setAttribute('width', 660 * h.seg(10, 0, 1.4, 'inOut')); h.set(s.r, { o: h.seg(10, 0, 0.3) });
      h.set(s.dLab, { o: h.seg(9, 1.8, 0.4) }); h.set(s.rLab, { o: h.seg(10, 1.3, 0.4) });
      drawIn(h, s.br1, h.seg(11, 0, 0.9, 'inOut')); vis(h, s.br1Lab, 11, 0.4, 0.5);
      drawIn(h, s.br2, h.seg(12, 0, 1.2, 'inOut')); vis(h, s.br2Lab, 12, 0.6, 0.5);
      vis(h, s.f, 13, 0, 0.6, undefined, { from: 1 });
      vis(h, s.rRing, 14, 0, 0.5, undefined, { from: 1 });
      vis(h, s.warn, 15, 0, 0.4, undefined, { from: 0.4 });
      vis(h, s.take, 15, 0.6, 0.6, undefined, { dy: 16 });
    }
  };

  /* ------------------------------------------------------------------ s06 hours versus cash */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.left = h.group();
      h.card(520, 450, 520, 300, { parent: s.left });
      h.label('Hours saved', 520, 350, { size: 38, weight: 700, color: C.navy, parent: s.left });
      s.num = h.label('400', 520, 465, { size: 120, weight: 700, color: C.navy, parent: s.left });
      s.lring = ring(h, 520, 450, 520, 300, C.blue);
      s.right = h.group();
      h.card(1400, 450, 520, 300, { parent: s.right });
      h.label('Cash saved', 1400, 350, { size: 38, weight: 700, color: C.navy, parent: s.right });
      s.rq = h.label('?', 1400, 470, { size: 130, weight: 700, color: C.navy });
      s.rows = ['Fewer hires', 'Less overtime', 'More output', 'Cancelled contract'].map((t, i) => h.label(t, 1400, 415 + 48 * i, { size: 32, weight: 600, color: C.ink }));
      s.same = pill(h, 1400, 415, 320, 56, 'Same headcount', { fill: C.blue, size: 28 });
      s.flat = h.line('M1250,490 L1550,490', { w: 8, color: C.blue });
      s.flatLab = h.label('Payroll unchanged', 1400, 550, { size: 30, weight: 700, color: C.ink });
      s.bridge = h.dotted('M790,450 L1130,450', { w: 7 });
      s.bridge2 = h.line('M790,450 L1130,450', { w: 7, color: C.blue });
      s.pl = pill(h, 1400, 690, 160, 56, 'P&L', { fill: C.blue, size: 28 });
      s.plLink = h.dotted('M1400,602 L1400,660', { w: 6 });
      s.not = tile(h, 1400, 820, 420, 80, 'Not yet a result', { size: 34, fill: C.tint1 });
      s.warn = h.badge(1640, 820, 'warn', 30);
      s.dArrow = h.dotted('M520,602 L520,770', { w: 6 });
      s.same2 = tile(h, 520, 820, 480, 80, 'Same team, easier pace', { size: 32, fill: C.tint1 });
      s.sRing = ring(h, 520, 820, 480, 80, C.blue);
      s.warn2 = h.badge(960, 395, 'warn', 30);
      return s;
    },
    update(h, s) {
      const l0 = h.seg(0, 0, 0.6);
      h.set(s.left, { o: l0 * (1 - 0.55 * h.seg(9, 0, 0.6) + 0.55 * h.seg(13, 0, 0.6)), s: 0.9 + 0.1 * l0, y: 14 * (1 - l0) });
      s.num.textContent = String(Math.round(400 * h.seg(0, 0.5, 1.3, 'inOut')));
      vis(h, s.lring, 1, 0, 0.5, undefined, { from: 1 });
      vis(h, s.right, 2, 0.3, 0.6, undefined, { dy: 14 });
      const qo = h.seg(2, 0.8, 0.6) * (1 - h.seg(4, 0, 0.5));
      h.set(s.rq, { o: qo, s: 0.9 + 0.1 * h.seg(2, 0.8, 0.6) + 0.08 * Math.sin(Math.PI * h.seg(3, 0, 1.0)) });
      h.set(s.bridge, { o: h.seg(2, 1.2, 0.6) });
      const rowL = [4, 4, 5, 5], rowO = [0.4, 1.4, 0.2, 1.2];
      s.rows.forEach((r, i) => { const p = h.seg(rowL[i], rowO[i], 0.5, 'out'); h.set(r, { o: p * (1 - h.seg(6, 0, 0.5)), y: 16 * (1 - p) }); });
      vis(h, s.same, 6, 0.6, 0.5, undefined, { dy: -10 });
      drawIn(h, s.flat, h.seg(7, 0, 0.9, 'inOut')); vis(h, s.flatLab, 7, 0.6, 0.5);
      vis(h, s.pl, 8, 0.2, 0.5, undefined, { dy: 10 }); vis(h, s.plLink, 8, 0.4, 0.5, undefined, { from: 1 });
      drawIn(h, s.bridge2, h.seg(10, 0, 0.8, 'inOut'));
      vis(h, s.not, 11, 0.3, 0.6, undefined, { dy: 14 });
      vis(h, s.warn, 12, 0, 0.4, undefined, { from: 0.4 });
      vis(h, s.dArrow, 13, 0.6, 0.6, undefined, { from: 1 });
      vis(h, s.same2, 14, 0.4, 0.6, undefined, { dy: 14 });
      vis(h, s.sRing, 15, 0, 0.5, undefined, { from: 1 });
      vis(h, s.warn2, 16, 0.6, 0.4, undefined, { from: 0.4 });
    }
  };

  /* ------------------------------------------------------------------ s07 three numbers */
  SCENES.s07 = {
    build(h) {
      const s = {};
      const X = [340, 960, 1580];
      s.pill = pill(h, 960, 255, 400, 60, 'Finance question', { size: 28 });
      s.cards = X.map((x, i) => {
        const g = h.group();
        h.card(x, 480, 500, 340, { parent: g });
        h.circle(x - 200, 370, 28, { fill: C.navy, parent: g });
        h.label(String(i + 1), x - 200, 372, { size: 30, weight: 700, color: C.white, parent: g });
        return g;
      });
      s.h1 = h.label('Baseline cost', 365, 370, { size: 36, weight: 700, color: C.navy });
      s.c1 = pill(h, 340, 520, 280, 56, 'Four weeks', { fill: C.blue, size: 28 });
      s.h2 = h.label('Pilot cost', 985, 370, { size: 36, weight: 700, color: C.navy });
      s.c2 = pill(h, 960, 520, 320, 56, 'Review counted', { fill: C.blue, size: 28 });
      s.gap = h.line('M340,672 L340,705 L960,705 L960,672', { w: 7, color: C.navy });
      s.gapLab = h.label('The gap', 650, 755, { size: 34, weight: 700, color: C.navy });
      s.h3 = h.label('Decision', 1605, 370, { size: 36, weight: 700, color: C.navy });
      s.rows = ['Hire not made', 'Overtime not paid', 'More claims', 'Contract cancelled'].map((t, i) => h.label(t, 1580, 440 + 50 * i, { size: 28, weight: 600, color: C.ink }));
      s.tag = tile(h, 1580, 760, 420, 72, 'Owner of the decision', { size: 28, fill: C.white, stroke: C.blue });
      s.tagOn = h.group();
      tile(h, 1580, 760, 420, 72, 'Owner of the decision', { size: 28, fill: C.navy, stroke: C.navy, color: C.white, parent: s.tagOn });
      s.tagRed = ring(h, 1580, 760, 420, 72, C.red);
      s.pl = pill(h, 960, 905, 220, 64, 'P&L', { fill: C.blue, size: 30 });
      s.link = h.dotted('M960,712 L960,872', { w: 6 });
      s.stop = h.badge(1050, 800, 'stop', 30);
      return s;
    },
    update(h, s) {
      vis(h, s.pill, 0, 0, 0.6, undefined, { dy: -16 });
      s.cards.forEach((c, i) => vis(h, c, 1, 0.2 + 0.35 * i, 0.6, undefined, { dy: 20 }));
      vis(h, s.h1, 2, 0.2, 0.5); vis(h, s.c1, 3, 0.2, 0.5, undefined, { dy: 10 });
      vis(h, s.h2, 4, 0.2, 0.5); vis(h, s.c2, 4, 1.8, 0.5, undefined, { dy: 10 });
      drawIn(h, s.gap, h.seg(5, 0, 1.0, 'inOut')); vis(h, s.gapLab, 5, 0.7, 0.5);
      vis(h, s.h3, 6, 0.2, 0.5);
      [[7, 0.2], [7, 1.2], [8, 0.2], [8, 1.4]].forEach((a, i) => vis(h, s.rows[i], a[0], a[1], 0.5, undefined, { dy: 10 }));
      const ta = h.seg(9, 0.2, 0.6), hb = h.seg(10, 0, 0.25) * (1 - h.seg(11, 0.4, 0.4));
      h.set(s.tag, { o: ta * (1 - hb), s: 0.9 + 0.1 * ta, y: 14 * (1 - ta) });
      h.set(s.tagOn, { o: h.seg(10, 0.3, 0.4) * (1 - h.seg(11, 0, 0.3)) });
      vis(h, s.tagRed, 11, 0.2, 0.5, undefined, { from: 1 });
      vis(h, s.link, 12, 0.5, 0.7, undefined, { from: 1 }); vis(h, s.pl, 12, 0.2, 0.6, undefined, { dy: 12 });
      vis(h, s.stop, 12, 1.6, 0.4, undefined, { from: 0.4 });
    }
  };

  /* ------------------------------------------------------------------ s08 summary */
  SCENES.s08 = {
    build(h) {
      const s = {};
      const Y = [330, 480, 630, 780], T = ['Baseline first', 'Cost includes review', 'Hours are not cash', 'Three numbers'];
      s.person = h.person(1500, 470, 1.3);
      s.team = tile(h, 1500, 650, 320, 70, 'Claims team', { size: 30, fill: C.tint1 });
      s.tiles = Y.map((y, i) => tile(h, 640, y, 920, 100, T[i], { size: 40, fill: C.white, weight: 700, color: C.navy }));
      s.rings = Y.map(y => ring(h, 640, y, 920, 100, C.blue));
      s.owner = pill(h, 960, 780, 240, 52, 'Named owner', { fill: C.blue, size: 26 });
      s.q = qmark(h, 1500, 790, 44);
      return s;
    },
    update(h, s) {
      vis(h, s.person, 0, 0.2, 0.6, undefined, { from: 0.7, dy: 20 });
      vis(h, s.team, 1, 0, 0.6, undefined, { dy: 12 });
      [2, 4, 6, 8].forEach((l, i) => vis(h, s.tiles[i], l, 0, 0.6, undefined, { dx: -20 }));
      vis(h, s.owner, 10, 0, 0.5, undefined, { dy: 10 });
      const base = [3, 5, 7, 9];
      s.rings.forEach((r, i) => h.set(r, { o: Math.max(h.seg(base[i], 0, 0.5), h.seg(11, i * 0.2, 0.5)) }));
      vis(h, s.q, 12, 0.2, 0.6, undefined, { from: 0.5 });
    }
  };

  /* ------------------------------------------------------------------ s09 close */
  SCENES.s09 = {
    build(h) {
      const s = {};
      const X = [340, 960, 1580], H = ['CEO or unit head', 'Functional leader', 'Technology leader'];
      const TK = [['Fund, stop or scale', 'from three numbers'], ['Set the baseline first,', 'name the owner'], ['Compare pilots on', 'cost per task']];
      s.persons = X.map(x => h.person(x, 470, 1.1));
      s.heads = X.map((x, i) => pill(h, x, 300, 420, 60, H[i], { size: 28 }));
      s.tk = X.map((x, i) => tile(h, x, 660, 480, 130, TK[i], { size: 30, fill: C.tint1 }));
      s.pRing = circRing(h, 960, 470, 92);
      s.tkRing = ring(h, 1580, 660, 480, 130, C.blue);
      s.hours = pill(h, 1580, 780, 300, 52, 'Hours saved', { fill: C.tint2, color: C.grey, size: 26 });
      s.stop = h.badge(1760, 780, 'stop', 28);
      s.line = h.line('M340,850 L1580,850', { w: 7, color: C.navy });
      s.big = tile(h, 960, 940, 1300, 80, 'A pilot pays back only when freed time changes the P&L.', { size: 34, fill: C.white, stroke: C.navy });
      s.bigRing = ring(h, 960, 940, 1300, 80, C.blue);
      return s;
    },
    update(h, s) {
      s.persons.forEach((p, i) => vis(h, p, 0, 0.2 + 0.4 * i, 0.6, undefined, { from: 0.7, dy: 20 }));
      vis(h, s.heads[0], 1, 0, 0.6, undefined, { dy: -14 }); vis(h, s.tk[0], 2, 0.3, 0.6, undefined, { dy: 14 });
      vis(h, s.heads[1], 3, 0, 0.6, undefined, { dy: -14 }); vis(h, s.pRing, 4, 0, 0.5, undefined, { from: 1 });
      vis(h, s.tk[1], 5, 0.5, 0.6, undefined, { dy: 14 });
      vis(h, s.heads[2], 6, 0, 0.6, undefined, { dy: -14 }); vis(h, s.tk[2], 7, 0.3, 0.6, undefined, { dy: 14 });
      vis(h, s.tkRing, 8, 0, 0.5, undefined, { from: 1 });
      vis(h, s.hours, 9, 0.5, 0.5, undefined, { dy: 10 }); vis(h, s.stop, 9, 1.1, 0.4, undefined, { from: 0.4 });
      drawIn(h, s.line, h.seg(10, 0, 1.0, 'inOut'));
      vis(h, s.big, 11, 0, 0.7, undefined, { dy: 16 });
      vis(h, s.bigRing, 12, 0.5, 0.5, undefined, { from: 1 });
    }
  };

  /* ------------------------------------------------------------------ s10 landing */
  SCENES.s10 = {
    build(h) {
      const s = {};
      s.sw = h.group();
      h.card(300, 450, 220, 96, { r: 48, fill: C.tint3, stroke: C.tint3, parent: s.sw });
      h.circle(260, 450, 34, { fill: C.white, parent: s.sw });
      s.swLab = h.label('Tool off', 300, 545, { size: 30, weight: 700, color: C.grey });
      s.wk = [740, 920, 1100, 1280].map((x, i) => {
        const g = h.group();
        tile(h, x, 450, 160, 76, 'Week ' + (i + 1), { size: 28, fill: C.tint1, shadow: false, parent: g });
        return { g, f: h.badge(x + 66, 418, 'ok', 20) };
      });
      s.blk = ring(h, 1010, 450, 860, 150, C.blue);
      s.base = pill(h, 1010, 330, 300, 60, 'Baseline', { size: 30 });
      s.t1 = h.label('Measure four weeks', 960, 740, { size: 60, weight: 700, color: C.navy });
      s.t2 = h.label('before switching anything on.', 960, 830, { size: 60, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      vis(h, s.sw, 0, 0, 0.6, undefined, { dy: 14 }); vis(h, s.swLab, 0, 0.4, 0.5);
      s.wk.forEach((w, i) => { vis(h, w.g, 1, 0.1 + 0.2 * i, 0.5, undefined, { dy: 14 }); h.set(w.f, { o: h.seg(1, 0.6 + 0.6 * i, 0.4) }); });
      vis(h, s.blk, 2, 0, 0.6, undefined, { from: 1 }); vis(h, s.base, 2, 0.3, 0.6, undefined, { dy: -10 });
      vis(h, s.t1, 3, 0, 0.7, undefined, { dy: 16 }); vis(h, s.t2, 3, 1.0, 0.7, undefined, { dy: 16 });
    }
  };
})();
