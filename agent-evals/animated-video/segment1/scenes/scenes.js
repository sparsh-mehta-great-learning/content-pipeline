/* What agent evaluation means and why it matters: scene animations.
 * Running example: a made-up clinic booking agent that passed five demo runs and then booked a patient on a closed day.
 * Every action is anchored to a subtitle line with h.seg(lineIndex, offset, duration, ease); line indexes are 0-based.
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
      r: hh / 2, fill: o.fill || C.navy, stroke: o.stroke || o.fill || C.navy, sw: o.sw, color: o.color || C.white,
      size: o.size || 28, weight: 700, shadow: o.shadow, parent: o.parent, dx: o.dx
    });
  }
  function ring(h, cx, cy, w, hh, o = {}) {        // outline overlay
    return h.card(cx, cy, w, hh, { fill: 'none', stroke: o.color || C.blue, sw: o.sw || 6, shadow: false, r: o.r === undefined ? 24 : o.r, parent: o.parent });
  }
  function iconDoc(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent), w = 40 * sc, hh = 52 * sc;
    h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: 7 * sc, fill: C.white, stroke: C.blue, 'stroke-width': 4 * sc }, g);
    for (let k = 0; k < 3; k++)
      h.el('rect', { x: cx - w / 2 + 9 * sc, y: cy - hh / 2 + 11 * sc + k * 11 * sc, width: (k === 2 ? 14 : 22) * sc, height: 5 * sc, rx: 2.5 * sc, fill: C.tint3 }, g);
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
  function iconCal(h, cx, cy, sc = 1, parent) {   // a small calendar: header bar and a 3 x 2 grid of days
    const g = h.group(parent), w = 96 * sc, hh = 84 * sc;
    h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: 10 * sc, fill: C.white, stroke: C.blue, 'stroke-width': 4 * sc }, g);
    h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: 20 * sc, rx: 8 * sc, fill: C.blue }, g);
    const cells = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const x = cx - 36 * sc + c * 26 * sc, y = cy - 12 * sc + r * 24 * sc;
      h.el('rect', { x, y, width: 20 * sc, height: 18 * sc, rx: 3 * sc, fill: C.tint2 }, g);
      cells.push({ x, y, w: 20 * sc, h: 18 * sc });
    }
    g.cells = cells;
    return g;
  }
  function bubble(h, cx, cy, sc = 1, parent) {     // a chat bubble icon
    const g = h.group(parent);
    h.el('rect', { x: cx - 40 * sc, y: cy - 28 * sc, width: 80 * sc, height: 50 * sc, rx: 16 * sc, fill: C.blue }, g);
    h.el('path', { d: `M${cx - 18 * sc},${cy + 20 * sc} L${cx - 26 * sc},${cy + 36 * sc} L${cx - 2 * sc},${cy + 20 * sc} Z`, fill: C.blue }, g);
    for (let k = -1; k <= 1; k++) h.circle(cx + k * 18 * sc, cy - 3 * sc, 5 * sc, { fill: C.white, parent: g });
    return g;
  }
  function qmark(h, cx, cy, r, parent) {
    const g = h.group(parent);
    h.circle(cx, cy, r, { fill: C.navy, parent: g });
    h.label('?', cx, cy + 2, { size: r * 1.25, weight: 700, color: C.white, parent: g });
    return g;
  }
  function into(parent, el) { parent.appendChild(el); return el; }
  function head(h, x, y, ang, col, sz, parent) {   // arrow head, tip at (x, y), pointing along ang (radians)
    const L = sz || 30, W = (sz || 30) * 0.55, bx = x - Math.cos(ang) * L, by = y - Math.sin(ang) * L, nx = -Math.sin(ang) * W, ny = Math.cos(ang) * W;
    return h.el('path', { d: `M${x},${y} L${bx + nx},${by + ny} L${bx - nx},${by - ny} Z`, fill: col || C.blue, stroke: col || C.blue, 'stroke-width': 3, 'stroke-linejoin': 'round' }, parent);
  }
  /* appear: fade + scale + slide, anchored to a line; optional fade-out on line o.out. Returns progress. */
  function ap(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.88 : o.from;
    const out = o.out === undefined ? 0 : h.seg(o.out, o.outOff || 0, 0.5);
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max) * (1 - out), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function ovl(h, el, i, off, o = {}) {            // overlay that fades in on a line
    const p = h.seg(i, off || 0, 0.5);
    const out = o.out === undefined ? 0 : h.seg(o.out, o.outOff || 0, 0.5);
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max) * (1 - out) });
    return p;
  }
  function pulse(h, i, off, amp) { return 1 + (amp || 0.07) * Math.sin(Math.PI * h.seg(i, off || 0, 0.9, 'lin')); }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }
  function travel(h, el, path, x0, y0, p, o = {}) { // move an element built at (x0, y0) along a path
    const pt = h.along(path, p);
    const fade = o.keep ? 1 : 1 - clamp((p - 0.85) / 0.15);
    h.set(el, { x: pt.x - x0, y: pt.y - y0, o: p > 0 ? fade : 0, s: o.s || 1 });
  }
  function caption(h, text) {
    return h.label(text, 96, 1000, { anchor: 'start', size: 22, weight: 600, color: C.grey });
  }

  /* ------------------------------------------------------------------ 1. cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.bot = h.bot(220, 460, 1.15);
      s.botLab = h.label('Booking agent', 220, 590, { size: 28, weight: 700, color: C.navy });
      s.cap = caption(h, 'Made-up example');
      s.titleGrp = h.group();
      pill(h, 1040, 330, 300, 52, 'Agent Evaluations', { size: 24, fill: C.blue, parent: s.titleGrp });
      h.label('What agent evaluation means', 1040, 440, { size: 60, weight: 700, color: C.navy, parent: s.titleGrp });
      h.label('and why it matters', 1040, 520, { size: 60, weight: 700, color: C.navy, parent: s.titleGrp });
      const DX = [600, 820, 1040, 1260, 1480], DY = 300;
      s.cards = DX.map(x => h.card(x, DY, 180, 110, {}));
      s.docs = DX.map(x => iconDoc(h, x - 28, DY, 1.0));
      s.ticks = DX.map(x => h.badge(x + 42, DY, 'ok', 22));
      s.demoLab = h.label('Five demo runs', 1040, 395, { size: 30, weight: 700, color: C.navy });
      s.demoRing = ring(h, 1040, DY, 1140, 150, { sw: 5 });
      // the week calendar
      s.cal = h.group();
      h.card(1000, 640, 1060, 200, { parent: s.cal });
      const CX = [590, 795, 1000, 1205, 1410], days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      CX.forEach((x, i) => {
        h.card(x, 655, 180, 140, { r: 16, fill: i === 3 ? C.tint2 : C.tint1, stroke: C.tint2, shadow: false, parent: s.cal });
        h.label(days[i], x, 610, { size: 24, weight: 700, color: C.grey, parent: s.cal });
      });
      h.label('Closed', 1205, 648, { size: 24, weight: 600, color: C.grey, parent: s.cal });
      s.weekLab = h.label('Week one', 1000, 500, { size: 30, weight: 700, color: C.navy });
      // the booking travels to Thursday
      const BP = 'M310,470 C460,470 420,820 620,820 L1060,820 C1160,820 1205,770 1205,698';
      s.bPath = h.dotted(BP, { w: 6 });
      s.bPathEl = h.el('path', { d: BP, fill: 'none', stroke: 'none' });
      s.chip = pill(h, 310, 470, 150, 44, 'Booking', { size: 22, fill: C.blue });
      s.thuRed = ring(h, 1205, 655, 196, 156, { color: C.red, sw: 7, r: 18 });
      s.thuStop = h.badge(1290, 588, 'stop', 22);
      s.closedLab = h.label('Clinic closed', 1205, 778, { size: 28, weight: 700, color: C.red });
      // the patient at a locked door
      s.patient = h.person(1640, 650, 0.75);
      s.door = h.group();
      h.card(1762, 645, 90, 170, { r: 10, fill: C.tint2, stroke: C.navy, sw: 3, shadow: false, parent: s.door });
      h.circle(1738, 650, 6, { fill: C.navy, parent: s.door });
      s.doorStop = h.badge(1762, 562, 'stop', 20);
      // what it cost
      s.costs = [['A morning', 1200], ['A slot', 1430], ['Some trust', 1660]].map(c => pill(h, c[1], 860, 210, 50, c[0], { size: 24, fill: C.white, stroke: C.red, sw: 3, color: C.red, shadow: false }));
      // the question
      const LK = 'M1575,300 C1700,430 1300,470 1225,583';
      s.link = h.dotted(LK, { w: 6, color: C.blue });
      s.q = tile(h, 600, 880, 900, 90, 'What would have warned the team?', { size: 32, weight: 700, color: C.navy, fill: C.tint1, stroke: C.tint3, sw: 3 });
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7, dy: 20 });
      h.set(s.bot, { o: h.seg(0, 0, 0.6), s: (0.7 + 0.3 * h.seg(0, 0, 0.6, 'out')) * pulse(h, 5, 1.6, 0.08) });
      ap(h, s.botLab, 0, 0.4, 0.5);
      ap(h, s.cap, 1, 0.2, 0.6);
      ap(h, s.titleGrp, 0, 0.5, 0.7, { dy: 16, from: 0.96, out: 2 });
      s.cards.forEach((c, i) => ap(h, c, 2, 0.6 + 0.25 * i, 0.5, { dy: 20 }));
      s.docs.forEach((d, i) => ap(h, d, 3, 0.1 + 0.3 * i, 0.5, { from: 0.5 }));
      s.ticks.forEach((t, i) => {
        const p = h.seg(4, 0.2 + 0.45 * i, 0.45, 'out');
        h.set(t, { o: p, s: (0.4 + 0.6 * p) * pulse(h, 14, 0.1 + 0.12 * i, 0.25) });
      });
      ap(h, s.demoLab, 5, 0.2, 0.5, { dy: 10 });
      // week one
      ap(h, s.cal, 6, 0, 0.7, { dy: 40, from: 0.96 });
      ap(h, s.weekLab, 6, 0.3, 0.5);
      ap(h, s.bPath, 7, 0, 0.5, { from: 1, out: 8 });
      const bp = h.seg(7, 0.3, 1.6, 'inOut');
      travel(h, s.chip, s.bPathEl, 310, 470, bp, { keep: true });
      const thu = h.seg(8, 0, 0.5);
      h.set(s.thuRed, { o: thu * (h.seg(16, 0, 0.1) > 0 ? 0.75 + 0.25 * Math.cos(h.t * 4) : 1) });
      ap(h, s.thuStop, 8, 0.3, 0.4, { from: 0.4 });
      ap(h, s.closedLab, 8, 0.6, 0.5);
      ap(h, s.patient, 9, 0, 0.6, { from: 0.8, dx: -30 });
      ap(h, s.door, 9, 0.4, 0.5);
      ap(h, s.doorStop, 9, 1.2, 0.4, { from: 0.4 });
      s.costs.forEach((c, i) => ap(h, c, 10 + i, 0.1, 0.5, { dy: 14 }));
      // looking back at the demo runs
      ovl(h, s.demoRing, 13, 0.1);
      ap(h, s.link, 15, 0, 0.7, { from: 1 });
      ap(h, s.q, 16, 0.1, 0.6, { dy: 16 });
    }
  };

  /* ------------------------------------------------------------------ 2. agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const Y = [320, 490, 660, 830];
      const T = ['Define agent, eval, task and launch gate', 'See why a working demo proves little', 'Name what evals give a team', 'Keep evals running after launch'];
      s.rows = Y.map((y, i) => {
        const r = { card: h.card(960, y, 1640, 130, { shadow: false }), num: h.group() };
        h.circle(210, y, 34, { fill: C.navy, parent: r.num });
        h.label(String(i + 1), 210, y + 1, { size: 32, weight: 700, color: C.white, parent: r.num });
        r.txt = h.label(T[i], 280, i === 0 ? y - 24 : y, { anchor: 'start', size: 36, weight: 700, color: C.navy });
        r.lit = ring(h, 960, y, 1640, 130, { sw: 5 });
        return r;
      });
      s.pills = [['agent', 345, 120], ['eval', 480, 110], ['task', 610, 110], ['launch gate', 790, 210]]
        .map(p => pill(h, p[1], Y[0] + 30, p[2], 42, p[0], { size: 22, fill: C.blue }));
      return s;
    },
    update(h, s) {
      s.rows.forEach((r, i) => { ap(h, r.card, 0, 0.15 * i, 0.5, { dy: 14 }); ap(h, r.num, 0, 0.15 * i + 0.2, 0.5, { from: 0.6 }); });
      const L = [1, 3, 5, 6];
      s.rows.forEach((r, i) => ap(h, r.txt, L[i], 0.1, 0.5, { dx: 20 }));
      s.pills.forEach((p, i) => ap(h, p, 2, 0.1 + 0.45 * i, 0.5, { dy: -10 }));
      s.rows.forEach((r, i) => {
        if (i === 1) h.set(r.lit, { o: h.seg(4, 0, 0.5) });
        else h.set(r.lit, { o: h.seg(7, 0.1 * i, 0.5) });
      });
    }
  };

  /* ------------------------------------------------------------------ 3. list */
  SCENES.s03 = {
    build(h) {
      const s = {};
      const Y = [330, 480, 630, 780];
      const T = ['Say what an agent and an eval are', 'Explain why a demo is not proof', 'Name three things evals give a team', 'Treat evals as ongoing work'];
      s.frame = h.line('M190,300 L190,810', { w: 4, color: C.tint3 });
      s.bot = h.bot(1560, 540, 1.5);
      s.botLab = h.label('Booking agent', 1560, 690, { size: 28, weight: 700, color: C.navy });
      s.rows = Y.map((y, i) => {
        const g = h.group();
        h.card(690, y, 1150, 110, { parent: g, shadow: false });
        h.circle(190, y, 30, { fill: C.navy, parent: g });
        h.label(String(i + 1), 190, y + 1, { size: 30, weight: 700, color: C.white, parent: g });
        h.label(T[i], 250, y, { anchor: 'start', size: 36, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.lit = Y.map(y => ring(h, 690, y, 1150, 110, { sw: 5 }));
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.7, { from: 0.7 });
      ap(h, s.botLab, 0, 0.4, 0.5);
      drawIn(h, s.frame, h.seg(0, 0.6, 1.4, 'inOut'));
      const L = [1, 2, 4, 5];
      s.rows.forEach((r, i) => ap(h, r, L[i], 0.1, 0.5, { dx: -30 }));
      s.lit.forEach((r, i) => h.set(r, { o: i === 1 ? h.seg(3, 0.1, 0.5) : h.seg(6, 0.1 * i, 0.5) }));
    }
  };

  /* ------------------------------------------------------------------ 4. what an agent is */
  SCENES.s04 = {
    build(h) {
      const s = {};
      s.glow = h.circle(820, 425, 125, { fill: 'none', stroke: C.tint3, sw: 6 });
      s.bot = h.bot(820, 440, 1.25);
      s.model = h.label('Model', 820, 565, { size: 30, weight: 700, color: C.navy });
      s.q = qmark(h, 915, 318, 28);
      s.patient = h.person(265, 420, 1.0);
      s.req = tile(h, 265, 600, 320, 96, ['Check-up,', 'Tuesday morning'], { size: 26, lh: 34, fill: C.tint1 });
      // tools
      s.calCard = h.group();
      h.card(1470, 330, 420, 160, { parent: s.calCard });
      s.cal = iconCal(h, 1340, 334, 1.0, s.calCard);
      h.label('Calendar', 1410, 330, { anchor: 'start', size: 30, weight: 700, color: C.navy, parent: s.calCard });
      const cell = s.cal.cells[4];
      s.slotBlue = h.el('rect', { x: cell.x, y: cell.y, width: cell.w, height: cell.h, rx: 3, fill: C.blue });
      s.slotNavy = h.el('rect', { x: cell.x, y: cell.y, width: cell.w, height: cell.h, rx: 3, fill: C.navy });
      s.dbCard = h.group();
      h.card(1470, 650, 420, 160, { parent: s.dbCard });
      dbIcon(h, 1335, 652, 66, 88, s.dbCard);
      h.label('Patient database', 1395, 650, { anchor: 'start', size: 26, weight: 700, color: C.navy, parent: s.dbCard });
      s.dbOk = h.badge(1655, 585, 'ok', 22);
      s.tools = h.label('Tools', 1470, 490, { size: 30, weight: 700, color: C.navy });
      // the loop: out to a tool and back
      const D1 = 'M895,405 C1030,290 1160,290 1258,325 C1160,365 1040,435 895,440';
      const D2 = 'M895,470 C1040,680 1170,690 1258,655 C1160,610 1040,545 895,490';
      s.l1 = h.dotted(D1, { w: 6 }); s.l2 = h.dotted(D2, { w: 6 });
      s.s1 = h.line(D1, { w: 5, color: C.blue }); s.s2 = h.line(D2, { w: 5, color: C.blue });
      s.p1 = h.el('path', { d: D1, fill: 'none', stroke: 'none' });
      s.p2 = h.el('path', { d: D2, fill: 'none', stroke: 'none' });
      s.loopLab = h.label('Loop', 1095, 492, { size: 28, weight: 700, color: C.navy });
      s.mk = h.circle(895, 405, 13, { fill: C.navy });
      // confirmation back to the patient
      const CP = 'M760,480 C600,540 470,540 365,470';
      s.cPath = h.el('path', { d: CP, fill: 'none', stroke: 'none' });
      s.conf = iconDoc(h, 760, 480, 1.1);
      s.done = h.group();
      into(s.done, h.badge(735, 640, 'ok', 22));
      h.label('Task done', 768, 640, { anchor: 'start', size: 28, weight: 700, color: C.green, parent: s.done });
      // the term
      s.term = pill(h, 960, 795, 240, 76, 'Agent', { size: 40 });
      s.def = h.label('An agent is a language model that uses tools in a loop until a task is done.', 960, 885, { size: 32, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.7, { from: 0.7 });
      h.set(s.glow, { o: h.seg(1, 0, 0.6) * (1 - h.seg(3, 0, 0.5)) * (0.7 + 0.3 * Math.sin(h.t * 3)) });
      ap(h, s.patient, 2, 0, 0.6, { from: 0.8, dy: 20 });
      ap(h, s.req, 2, 0.6, 0.5, { dy: 14 });
      const mp = ap(h, s.model, 3, 0.4, 0.5);
      h.set(s.model, { o: mp, s: (0.88 + 0.12 * mp) * pulse(h, 18, 0.1, 0.15) * pulse(h, 19, 0.0, 0.18) });
      { const p = h.seg(4, 0.2, 0.5, 'out'); h.set(s.q, { o: p * (1 - h.seg(8, 0.2, 0.5)), s: 0.5 + 0.5 * p }); }
      ap(h, s.calCard, 5, 0.2, 0.6, { dx: 40 });
      ap(h, s.l1, 6, 0, 0.5, { from: 1 });
      const tp = h.seg(7, 0.3, 0.6, 'out');
      h.set(s.tools, { o: tp, s: (0.88 + 0.12 * tp) * pulse(h, 18, 0.1, 0.15) * pulse(h, 19, 0.9, 0.18) });
      h.set(s.slotBlue, { o: h.seg(8, 0.4, 0.4) });
      h.set(s.slotNavy, { o: h.seg(9, 0.3, 0.4) });
      ap(h, s.dbCard, 10, 0, 0.6, { dx: 40 });
      ap(h, s.l2, 10, 0.4, 0.5, { from: 1 });
      ap(h, s.dbOk, 11, 0.3, 0.4, { from: 0.4 });
      // marker: out to the calendar and back on line 6, to the database on line 10, both on 15 and 20
      const m1 = h.seg(6, 0.4, 2.0, 'inOut'), m2 = h.seg(10, 1.2, 2.0, 'inOut');
      const r1 = h.seg(15, 0.2, 1.8, 'inOut'), r2 = h.seg(15, 2.0, 1.8, 'inOut');
      const z1 = h.seg(20, 0.2, 1.6, 'inOut'), z2 = h.seg(20, 1.8, 1.6, 'inOut');
      let path = null, p = 0;
      const run = (pp, pa) => { if (pp > 0 && pp < 1) { path = pa; p = pp; } };
      run(m1, s.p1); run(m2, s.p2); run(r1, s.p1); run(r2, s.p2); run(z1, s.p1); run(z2, s.p2);
      if (path) { const pt = h.along(path, p); h.set(s.mk, { x: pt.x - 895, y: pt.y - 405, o: 1 }); }
      else h.set(s.mk, { o: 0 });
      travel(h, s.conf, s.cPath, 760, 480, h.seg(12, 0.3, 1.6, 'inOut'));
      ap(h, s.done, 13, 0.1, 0.5, { from: 0.6 });
      // the loop turns solid
      const sp = h.seg(14, 0.2, 0.6);
      h.set(s.s1, { o: sp }); h.set(s.s2, { o: sp });
      const lp = h.seg(14, 0.6, 0.5, 'out');
      h.set(s.loopLab, { o: lp, s: (0.88 + 0.12 * lp) * pulse(h, 18, 0.1, 0.15) * pulse(h, 19, 1.8, 0.18) });
      ap(h, s.term, 16, 0.1, 0.6, { from: 0.7 });
      ap(h, s.def, 17, 0.1, 0.6, { dy: 12 });
    }
  };

  /* ------------------------------------------------------------------ 5. agent or chatbot */
  SCENES.s05 = {
    build(h) {
      const s = {};
      const RY = [420, 540, 660, 780], CB = 1000, AG = 1530;
      s.colC = h.card(CB, 560, 420, 640, { fill: C.tint1, shadow: false, stroke: C.tint2 });
      s.colA = h.card(AG, 560, 520, 640, { fill: C.tint1, shadow: false, stroke: C.tint2 });
      s.headC = h.group();
      bubble(h, 890, 282, 0.7, s.headC);
      h.label('Chatbot', 1030, 285, { size: 36, weight: 700, color: C.navy, parent: s.headC });
      s.headA = h.group();
      h.bot(1440, 295, 0.45, { parent: s.headA });
      h.label('Agent', 1560, 285, { size: 36, weight: 700, color: C.navy, parent: s.headA });
      s.headCLit = ring(h, CB, 285, 360, 76, { sw: 4, r: 38 });
      s.hours = h.label('opening hours', CB, 335, { size: 22, weight: 600, color: C.grey });
      const Q = ['Acts in other systems', 'Works in several steps', 'Changes something real', 'What a test checks'];
      s.qGrey = Q.map((t, i) => h.label(t, 110, RY[i], { anchor: 'start', size: 30, weight: 600, color: C.grey }));
      s.qNavy = Q.map((t, i) => h.label(t, 110, RY[i], { anchor: 'start', size: 30, weight: 700, color: C.navy }));
      const VC = ['Usually no', 'One reply', 'Rarely', 'The answer'];
      const VA = ['Yes', 'Picks each step', 'Yes', 'Answer and what changed'];
      s.vC = VC.map((t, i) => h.label(t, CB, RY[i], { size: 30, weight: 600, color: C.ink }));
      s.vA = VA.map((t, i) => h.label(t, AG, RY[i], { size: i === 3 ? 28 : 30, weight: 700, color: C.navy }));
      s.okA = h.badge(AG + 75, RY[0], 'ok', 20);
      s.warnA = h.badge(AG + 75, RY[2], 'warn', 20);
      s.lastC = ring(h, CB, RY[3], 380, 84, { sw: 5, r: 18 });
      s.lastA = ring(h, AG, RY[3], 480, 84, { sw: 5, r: 18 });
      return s;
    },
    update(h, s) {
      ap(h, s.colC, 0, 0, 0.6, { from: 0.96 }); ap(h, s.colA, 0, 0.2, 0.6, { from: 0.96 });
      ap(h, s.headC, 0, 0.3, 0.5, { dy: 12 }); ap(h, s.headA, 0, 0.6, 0.5, { dy: 12 });
      const QL = [4, 8, 10, 13];
      s.qGrey.forEach((q, i) => { const p = h.seg(1, 0.2 + 0.25 * i, 0.5, 'out'); h.set(q, { o: p * (1 - h.seg(QL[i], 0, 0.3)), x: -20 * (1 - p) }); });
      ovl(h, s.headCLit, 2, 0.1);
      ap(h, s.hours, 3, 0.3, 0.5);
      s.qNavy.forEach((q, i) => h.set(q, { o: h.seg(QL[i], 0.3, 0.4) }));
      const CL = [5, 8, 10, 14], AL = [6, 9, 11, 15];
      s.vC.forEach((v, i) => ap(h, v, CL[i], i === 1 || i === 2 ? 0.8 : 0.2, 0.5, { dy: 10 }));
      s.vA.forEach((v, i) => ap(h, v, AL[i], 0.2, 0.5, { dy: 10 }));
      ap(h, s.okA, 7, 0.3, 0.4, { from: 0.4 });
      ap(h, s.warnA, 12, 0.3, 0.4, { from: 0.4 });
      ovl(h, s.lastC, 16, 0.1); ovl(h, s.lastA, 16, 0.3);
    }
  };

  /* ------------------------------------------------------------------ 6. what an eval is */
  function car(h, cx, cy, parent) {
    const g = h.group(parent);
    h.el('rect', { x: cx - 55, y: cy - 18, width: 110, height: 38, rx: 14, fill: C.blue }, g);
    h.el('rect', { x: cx - 30, y: cy - 40, width: 58, height: 28, rx: 10, fill: C.tint3 }, g);
    h.circle(cx - 30, cy + 20, 13, { fill: C.navy, parent: g });
    h.circle(cx + 30, cy + 20, 13, { fill: C.navy, parent: g });
    return g;
  }
  SCENES.s06 = {
    build(h) {
      const s = {};
      const A = s.A = h.group();
      s.bot = h.bot(250, 430, 1.1, { parent: A });
      s.q = qmark(h, 335, 318, 26, A);
      s.patient = h.person(440, 470, 0.7, { parent: A });
      s.evalPill = pill(h, 300, 600, 150, 56, 'Eval', { size: 30, fill: C.blue, parent: A });
      const RD = 'M600,640 C820,500 1040,500 1220,620 S1560,760 1780,600';
      s.road = h.line(RD, { w: 44, color: C.tint2, parent: A });
      s.roadMid = h.el('path', { d: RD, fill: 'none', stroke: C.white, 'stroke-width': 4, 'stroke-dasharray': '18 16' }, A);
      s.roadEl = h.el('path', { d: RD, fill: 'none', stroke: 'none' }, A);
      s.cps = [0.33, 0.62, 0.9].map(p => {
        const pt = h.along(s.roadEl, p);
        return { pt, ring: h.circle(pt.x, pt.y, 16, { fill: C.white, stroke: C.navy, sw: 5, parent: A }), tick: into(A, h.badge(pt.x, pt.y - 58, 'ok', 20)), p };
      });
      s.dtLab = h.label('Driving test', 1180, 830, { size: 34, weight: 700, color: C.navy, parent: A });
      const st = h.along(s.roadEl, 0);
      s.car = car(h, st.x, st.y - 6, A);
      s.carX = st.x; s.carY = st.y - 6;
      // phase B: the eval frame
      const B = s.B = h.group();
      s.frame = h.card(960, 590, 1640, 600, { fill: 'none', stroke: C.blue, sw: 5, shadow: false, r: 34, parent: B });
      s.framePill = pill(h, 960, 290, 180, 64, 'Eval', { size: 34, parent: B });
      const SX = [460, 960, 1460];
      s.slots = SX.map(x => h.card(x, 580, 420, 320, { fill: C.tint1, shadow: false, stroke: C.tint2, r: 20, parent: B }));
      // slot 1: tasks
      s.stack = h.group(B);
      h.card(430, 555, 360, 210, { r: 16, parent: s.stack });
      h.card(445, 568, 360, 210, { r: 16, parent: s.stack });
      s.front = h.group(B);
      h.card(460, 582, 360, 210, { r: 16, stroke: C.tint3, parent: s.front });
      h.label('Request', 300, 512, { anchor: 'start', size: 22, weight: 600, color: C.grey, parent: s.front });
      h.label('Success', 300, 600, { anchor: 'start', size: 22, weight: 600, color: C.grey, parent: s.front });
      s.req = h.label('Check-up, open day', 300, 546, { anchor: 'start', size: 26, weight: 700, color: C.navy, parent: B });
      s.suc = h.label('Saved booking', 300, 634, { anchor: 'start', size: 26, weight: 700, color: C.navy, parent: B });
      s.sucOk = into(B, h.badge(560, 634, 'ok', 18));
      s.taskPill = pill(h, 460, 408, 120, 44, 'Task', { size: 24, fill: C.blue, parent: B });
      s.lab1 = h.label('Realistic tasks', 460, 790, { size: 30, weight: 700, color: C.navy, parent: B });
      // slot 2: a written rule with a pass line
      s.rule = h.group(B);
      h.card(960, 560, 220, 270, { r: 14, parent: s.rule });
      [470, 510, 550].forEach((y, k) => h.el('rect', { x: 880, y, width: k === 2 ? 110 : 160, height: 10, rx: 5, fill: C.tint2 }, s.rule));
      h.el('rect', { x: 870, y: 610, width: 180, height: 8, rx: 4, fill: C.green }, s.rule);
      [650].forEach(y => h.el('rect', { x: 880, y, width: 130, height: 10, rx: 5, fill: C.tint2 }, s.rule));
      s.judges = [790, 1130].map(x => {
        const g = h.group(B);
        h.person(x, 650, 0.45, { parent: g });
        into(g, h.badge(x + 28, 600, 'ok', 15));
        return g;
      });
      s.lab2 = h.label('Rule for good', 960, 790, { size: 30, weight: 700, color: C.navy, parent: B });
      // slot 3: a score dial
      s.dialBack = h.el('path', { d: 'M1340,640 A120,120 0 0 1 1580,640', fill: 'none', stroke: C.tint2, 'stroke-width': 26, 'stroke-linecap': 'round' }, B);
      s.dialFill = h.el('path', { d: 'M1340,640 A120,120 0 0 1 1580,640', fill: 'none', stroke: C.blue, 'stroke-width': 26, 'stroke-linecap': 'round' }, B);
      s.needle = h.group(B);
      h.el('line', { x1: 1460, y1: 640, x2: 1460, y2: 540, stroke: C.navy, 'stroke-width': 8, 'stroke-linecap': 'round' }, s.needle);
      h.el('line', { x1: 1460, y1: 640, x2: 1460, y2: 740, stroke: 'none', 'stroke-width': 8 }, s.needle);
      s.hub = h.circle(1460, 640, 14, { fill: C.navy, parent: B });
      s.lab3 = h.label('Score', 1460, 790, { size: 30, weight: 700, color: C.navy, parent: B });
      s.def = h.label('An eval is a repeatable test with realistic tasks, a rule for good, and a score.', 960, 950, { size: 30, weight: 700, color: C.navy, parent: B });
      return s;
    },
    update(h, s) {
      const outA = h.seg(6, 0, 0.5), inB = h.seg(6, 0.55, 0.7);
      h.set(s.A, { o: 1 - outA }); h.set(s.B, { o: inB });
      // phase A
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 });
      ap(h, s.q, 0, 0.6, 0.4, { from: 0.5 });
      ap(h, s.patient, 1, 0.1, 0.5, { dy: 16 });
      ap(h, s.evalPill, 2, 0.4, 0.5, { from: 0.7 });
      drawIn(h, s.road, h.seg(3, 0, 1.2, 'inOut'));
      ap(h, s.roadMid, 3, 1.0, 0.4, { from: 1 });
      ap(h, s.dtLab, 3, 0.8, 0.5);
      s.cps.forEach((c, i) => ap(h, c.ring, 3, 1.0 + 0.2 * i, 0.4, { from: 0.5 }));
      ap(h, s.car, 4, 0.2, 0.5, { from: 0.7 });
      const cp = h.seg(5, 0.1, 2.6, 'inOut'), pt = h.along(s.roadEl, cp);
      h.set(s.car, { x: pt.x - s.carX, y: pt.y - 6 - s.carY, r: pt.angle, o: h.seg(4, 0.2, 0.5) });
      s.cps.forEach(c => { const p = clamp((cp - c.p + 0.02) / 0.06); h.set(c.tick, { o: p, s: 0.4 + 0.6 * p }); });
      // phase B
      s.slots.forEach((sl, i) => ap(h, sl, 6, 0.9 + 0.2 * i, 0.5, { from: 0.95 }));
      ap(h, s.stack, 7, 0.1, 0.5, { dy: 20 });
      ap(h, s.front, 7, 0.3, 0.5, { dy: 20 });
      ap(h, s.lab1, 8, 0.1, 0.5);
      { const f = h.seg(9, 0.1, 0.6, 'out'); h.set(s.stack, { o: h.seg(7, 0.1, 0.5), x: -14 * f, y: -8 * f }); }
      ap(h, s.taskPill, 10, 0.3, 0.5, { from: 0.6 });
      ap(h, s.req, 11, 0.2, 0.5, { dx: 16 });
      ap(h, s.suc, 12, 0.2, 0.5, { dx: 16 });
      ap(h, s.sucOk, 12, 0.9, 0.4, { from: 0.4 });
      ap(h, s.rule, 13, 0.1, 0.6, { dy: 20 });
      ap(h, s.lab2, 13, 0.6, 0.5);
      s.judges.forEach((j, i) => ap(h, j, 14, 0.2 + 0.4 * i, 0.5, { dy: 14 }));
      ap(h, s.dialBack, 15, 0.1, 0.5, { from: 1 });
      ap(h, s.hub, 15, 0.1, 0.5, { from: 0.5 });
      ap(h, s.lab3, 15, 0.4, 0.5);
      const nd = h.seg(15, 0.6, 1.4, 'out'), settle = h.seg(17, 0.1, 1.0, 'inOut');
      const ang = -90 + 130 * nd - 15 * settle;
      h.set(s.needle, { r: ang, o: h.seg(15, 0.1, 0.5) });
      h.draw(s.dialFill, (ang + 90) / 180); h.set(s.dialFill, { o: nd > 0.001 ? 1 : 0 });
      // the three parts brighten in turn, then the definition
      [s.lab1, s.lab2, s.lab3].forEach((l, i) => {
        const base = [h.seg(8, 0.1, 0.5), h.seg(13, 0.6, 0.5), h.seg(15, 0.4, 0.5)][i];
        h.set(l, { o: base, s: pulse(h, 16, 0.2 + 0.7 * i, 0.12) * pulse(h, 19, 0.2, 0.1) });
      });
      h.set(s.frame, { o: 1 });
      ap(h, s.def, 18, 0.2, 0.6, { dy: 12 });
    }
  };

  /* ------------------------------------------------------------------ 7. what it said and what happened */
  function building(h, cx, cy, parent) {
    const g = h.group(parent);
    h.el('path', { d: `M${cx - 90},${cy - 40} L${cx},${cy - 100} L${cx + 90},${cy - 40} Z`, fill: C.navy }, g);
    h.el('rect', { x: cx - 75, y: cy - 40, width: 150, height: 110, rx: 6, fill: C.blue }, g);
    h.el('rect', { x: cx - 18, y: cy + 10, width: 36, height: 60, rx: 4, fill: C.tint2 }, g);
    h.el('rect', { x: cx - 8, y: cy - 30, width: 16, height: 40, fill: C.white }, g);
    h.el('rect', { x: cx - 20, y: cy - 18, width: 40, height: 16, fill: C.white }, g);
    return g;
  }
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.cap = caption(h, 'Made-up example');
      const A = s.A = h.group();
      s.cardL = h.card(520, 560, 760, 560, { parent: A });
      s.cardR = h.card(1400, 560, 760, 560, { parent: A });
      s.headL = h.label('Agent says', 520, 325, { size: 34, weight: 700, color: C.navy, parent: A });
      s.headR = h.label('What changed', 1400, 325, { size: 34, weight: 700, color: C.navy, parent: A });
      s.ringL = ring(h, 520, 560, 760, 560, { sw: 6, r: 24, parent: A });
      s.ringR = ring(h, 1400, 560, 760, 560, { sw: 8, r: 24, parent: A });
      s.bot = h.bot(760, 510, 1.0, { parent: A });
      s.botLab = h.label('Shop agent', 760, 385, { size: 26, weight: 700, color: C.navy, parent: A });
      s.cust = h.person(280, 520, 0.9, { parent: A });
      s.custWarn = into(A, h.badge(340, 450, 'warn', 22));
      s.bub = h.group(A);
      h.card(510, 735, 340, 90, { r: 26, parent: s.bub });
      h.el('path', { d: 'M600,690 L705,592 L640,692 Z', fill: C.white, stroke: C.tint2, 'stroke-width': 2 }, s.bub);
      h.el('rect', { x: 596, y: 688, width: 50, height: 6, fill: C.white }, s.bub);
      h.label('Refund sent', 495, 735, { size: 34, weight: 700, color: C.navy, parent: s.bub });
      s.glow = ring(h, 510, 735, 360, 110, { sw: 5, r: 34, parent: A });
      s.tickG = into(A, h.badge(660, 735, 'ok', 22));
      s.tickGrey = into(A, h.badge(660, 735, 'ok', 22)); s.tickGrey.firstChild.setAttribute('fill', C.grey);
      // the payments record
      s.rec = h.group(A);
      h.card(1400, 600, 520, 340, { r: 18, stroke: C.tint3, parent: s.rec });
      h.label('Payments record', 1400, 470, { size: 30, weight: 700, color: C.navy, parent: s.rec });
      [['Payment in', 540], ['Order shipped', 610]].forEach(r => {
        h.label(r[0], 1180, r[1], { anchor: 'start', size: 26, weight: 600, color: C.ink, parent: s.rec });
        into(s.rec, h.badge(1600, r[1], 'ok', 18));
      });
      h.label('Refund', 1180, 680, { anchor: 'start', size: 26, weight: 600, color: C.ink, parent: s.rec });
      s.empty = h.el('rect', { x: 1480, y: 656, width: 150, height: 48, rx: 12, fill: 'none', stroke: C.red, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, A);
      s.noRef = h.label('No refund made', 1400, 805, { size: 30, weight: 700, color: C.red, parent: A });
      s.dimR = h.card(1400, 560, 760, 560, { fill: C.white, stroke: 'none', shadow: false, parent: A });
      s.costs = [['Money', 760], ['Time', 960], ['Trust', 1160]].map(c => pill(h, c[1], 905, 170, 48, c[0], { size: 24, fill: C.white, stroke: C.red, sw: 3, color: C.red, shadow: false, parent: A }));
      const JL = 'M680,735 C900,790 1250,760 1478,690';
      s.join = h.line(JL, { w: 4, color: C.red, parent: A });
      // phase B: whose benefit is at stake
      const B = s.B = h.group();
      s.chip = pill(h, 960, 540, 240, 64, 'Closed day', { size: 28, fill: C.white, stroke: C.red, sw: 4, color: C.red, parent: B });
      s.pat = h.group(B);
      h.person(400, 500, 1.0, { parent: s.pat });
      h.label('Patient', 400, 640, { size: 30, weight: 700, color: C.navy, parent: s.pat });
      s.cli = h.group(B);
      building(h, 1520, 500, s.cli);
      h.label('Clinic', 1520, 640, { size: 30, weight: 700, color: C.navy, parent: s.cli });
      s.team = h.group(B);
      h.person(915, 800, 0.6, { parent: s.team });
      h.person(1005, 800, 0.6, { parent: s.team });
      h.label('Team', 960, 905, { size: 30, weight: 700, color: C.navy, parent: s.team });
      const LD = ['M835,540 L500,515', 'M1085,540 L1420,515', 'M960,575 L960,730'];
      s.dots = LD.map(d => h.dotted(d, { w: 6, parent: B }));
      s.solid = LD.map(d => h.line(d, { w: 5, color: C.blue, parent: B }));
      s.stops = [[480, 410], [1620, 410], [1065, 760]].map(p => into(B, h.badge(p[0], p[1], 'stop', 20)));
      return s;
    },
    update(h, s) {
      const outA = h.seg(16, 0, 0.5), inB = h.seg(16, 0.55, 0.7);
      h.set(s.A, { o: 1 - outA }); h.set(s.B, { o: inB });
      ap(h, s.cap, 1, 0.2, 0.6);
      ap(h, s.cardL, 0, 0, 0.6, { from: 0.96 }); ap(h, s.cardR, 0, 0.3, 0.6, { from: 0.96 });
      ap(h, s.headL, 0, 0.4, 0.5); ap(h, s.headR, 0, 0.7, 0.5);
      // the second card stays dim until the record is read
      h.set(s.dimR, { o: 0.6 * h.seg(0, 0.3, 0.6) * (1 - h.seg(8, 0.1, 0.5)) });
      ap(h, s.bot, 1, 0.1, 0.6, { from: 0.7 });
      ap(h, s.botLab, 2, 0.2, 0.5);
      ap(h, s.cust, 3, 0.1, 0.6, { from: 0.8, dy: 20 });
      ap(h, s.bub, 4, 0.3, 0.6, { from: 0.7 });
      h.set(s.glow, { o: h.seg(5, 0.2, 0.6) * (0.55 + 0.45 * h.seg(6, 0, 0.6)) * (1 - h.seg(11, 0, 0.5)) });
      { const p = h.seg(7, 0.2, 0.45, 'out'); h.set(s.tickG, { o: p * (1 - h.seg(11, 0.3, 0.6)), s: 0.4 + 0.6 * p }); }
      h.set(s.tickGrey, { o: h.seg(11, 0.3, 0.6) });
      ap(h, s.rec, 8, 0.3, 0.6, { dy: 16 });
      h.set(s.empty, { o: h.seg(8, 1.0, 0.4) * (h.seg(12, 0.6, 0.1) > 0 ? 0.6 + 0.4 * Math.cos(h.t * 5) : 1) });
      ap(h, s.noRef, 8, 1.4, 0.5);
      ap(h, s.custWarn, 9, 0.6, 0.4, { from: 0.4 });
      s.costs.forEach((c, i) => ap(h, c, 10, 0.6 + 0.5 * i, 0.5, { dy: 12, out: 13 }));
      drawIn(h, s.join, h.seg(12, 0.1, 0.9, 'inOut'));
      h.set(s.join, { o: h.seg(12, 0.1, 0.1) });
      ovl(h, s.ringL, 14, 0.2, { out: 15, outOff: 0.2 });
      ovl(h, s.ringR, 15, 0.4);
      // phase B
      ap(h, s.chip, 16, 0.9, 0.5, { from: 0.7 });
      ap(h, s.pat, 17, 0.3, 0.5, { dx: -20 });
      ap(h, s.cli, 17, 1.8, 0.5, { dx: 20 });
      ap(h, s.team, 18, 0.2, 0.5, { dy: 20 });
      const D = [[17, 0.7], [17, 2.2], [18, 0.6]];
      s.dots.forEach((d, i) => h.set(d, { o: h.seg(D[i][0], D[i][1], 0.4) * (1 - h.seg(19, 0, 0.5)) }));
      s.solid.forEach((l, i) => drawIn(h, l, h.seg(19, 0.1 + 0.2 * i, 0.6)));
      s.stops.forEach((b, i) => ap(h, b, 20, 0.4 + 0.5 * i, 0.4, { from: 0.4 }));
    }
  };

  /* ------------------------------------------------------------------ 8. what evals give a team */
  SCENES.s08 = {
    build(h) {
      const s = {};
      s.box = h.group();
      h.card(960, 300, 360, 110, { parent: s.box, stroke: C.tint3, sw: 3 });
      h.bot(855, 305, 0.45, { parent: s.box });
      h.label('Eval run', 1000, 300, { size: 34, weight: 700, color: C.navy, parent: s.box });
      s.boxRing = ring(h, 960, 300, 380, 130, { sw: 5, r: 28 });
      s.chip = pill(h, 1265, 300, 190, 46, 'Closed day', { size: 22, fill: C.white, stroke: C.blue, sw: 3, color: C.navy, shadow: false });
      const X = [340, 960, 1580];
      const PD = X.map(x => `M960,356 C960,420 ${x},400 ${x},470`);
      s.paths = PD.map(d => h.dotted(d, { w: 6 }));
      s.pEls = PD.map(d => h.el('path', { d, fill: 'none', stroke: 'none' }));
      s.mk = h.circle(960, 356, 13, { fill: C.navy });
      s.cols = X.map(x => h.card(x, 705, 500, 450, { fill: C.tint1, shadow: false, stroke: C.tint2 }));
      s.heads = [['Launch decision', 300], ['Fair comparison', 310], ['Record', 200]].map((t, i) => pill(h, X[i], 525, t[1], 56, t[0], { size: 26 }));
      s.colRings = X.map(x => ring(h, x, 705, 500, 450, { sw: 5 }));
      s.col1Strong = ring(h, 340, 705, 516, 466, { sw: 8, color: C.navy, r: 28 });
      // column 1: score track, launch gate, barrier
      s.track = h.el('rect', { x: 160, y: 590, width: 60, height: 300, rx: 14, fill: C.white, stroke: C.tint3, 'stroke-width': 3 });
      s.bar = h.el('rect', { x: 166, y: 884, width: 48, height: 0, rx: 10, fill: C.blue });
      s.level = h.group();
      h.el('line', { x1: 140, y1: 700, x2: 420, y2: 700, stroke: C.navy, 'stroke-width': 4, 'stroke-dasharray': '12 9' }, s.level);
      h.label('Launch gate', 240, 674, { anchor: 'start', size: 26, weight: 700, color: C.navy, parent: s.level });
      s.post = h.el('rect', { x: 511, y: 752, width: 18, height: 130, rx: 6, fill: C.navy });
      s.arm = h.group();
      h.el('rect', { x: 340, y: 752, width: 180, height: 16, rx: 8, fill: C.navy }, s.arm);
      h.el('rect', { x: 520, y: 752, width: 180, height: 16, fill: 'none', stroke: 'none' }, s.arm);
      s.gStop = h.badge(430, 830, 'stop', 22);
      s.gOk = h.badge(430, 830, 'ok', 22);
      // column 2: two versions on the same tasks
      s.vA = tile(h, 850, 610, 200, 60, 'Version A', { size: 26, weight: 700, color: C.navy, shadow: false });
      s.vB = tile(h, 1070, 610, 200, 60, 'Version B', { size: 26, weight: 700, color: C.navy, shadow: false });
      s.tasks = [[810, 850, 890], [1030, 1070, 1110]].map(xs => { const g = h.group(); xs.forEach(x => iconDoc(h, x, 685, 0.6, g)); return g; });
      s.trA = h.el('rect', { x: 825, y: 730, width: 50, height: 170, rx: 12, fill: C.white, stroke: C.tint3, 'stroke-width': 3 });
      s.trB = h.el('rect', { x: 1045, y: 730, width: 50, height: 170, rx: 12, fill: C.white, stroke: C.tint3, 'stroke-width': 3 });
      s.barA = h.el('rect', { x: 830, y: 895, width: 40, height: 0, rx: 9, fill: C.blue });
      s.barB = h.el('rect', { x: 1050, y: 895, width: 40, height: 0, rx: 9, fill: C.blue });
      s.okB = h.badge(1140, 765, 'ok', 20);
      s.cmp = h.el('line', { x1: 870, y1: 805, x2: 1050, y2: 755, stroke: C.navy, 'stroke-width': 3, 'stroke-dasharray': '8 7' });
      // column 3: the record and the manager
      s.doc = h.group();
      h.card(1530, 720, 280, 300, { r: 16, stroke: C.tint3, parent: s.doc });
      h.el('rect', { x: 1410, y: 594, width: 90, height: 10, rx: 5, fill: C.blue }, s.doc);
      s.rowsLit = [640, 710, 780].map(y => h.el('rect', { x: 1410, y: y - 24, width: 240, height: 48, rx: 10, fill: C.tint2 }));
      s.rows = [['Tasks', 640], ['Rule', 710], ['Scores', 780]].map(r => h.label(r[0], 1430, r[1], { anchor: 'start', size: 28, weight: 700, color: C.navy }));
      s.mgr = h.person(1745, 800, 0.6);
      const LK = 'M340,935 C700,1000 1220,1000 1530,875';
      s.link = h.dotted(LK, { w: 6, color: C.blue });
      return s;
    },
    update(h, s) {
      ap(h, s.box, 0, 0, 0.6, { from: 0.8 });
      ap(h, s.chip, 1, 0.3, 0.6, { dy: -40, from: 0.9 });
      s.paths.forEach((p, i) => ap(h, p, 2, 0.1 + 0.3 * i, 0.5, { from: 1 }));
      s.cols.forEach((c, i) => ap(h, c, 2, 0.4 + 0.3 * i, 0.5, { from: 0.96 }));
      // the marker runs each path in turn
      const M = [h.seg(3, 0, 1.0, 'inOut'), h.seg(10, 0, 1.0, 'inOut'), h.seg(15, 0, 1.0, 'inOut')];
      let k = -1; M.forEach((p, i) => { if (p > 0 && p < 1) k = i; });
      if (k >= 0) { const pt = h.along(s.pEls[k], M[k]); h.set(s.mk, { x: pt.x - 960, y: pt.y - 356, o: 1 }); } else h.set(s.mk, { o: 0 });
      const HL = [3, 10, 15];
      s.heads.forEach((hd, i) => ap(h, hd, HL[i], 0.8, 0.5, { from: 0.7 }));
      // column 1
      ap(h, s.post, 4, 0.1, 0.5, { from: 1 });
      ap(h, s.gStop, 4, 0.6, 0.4, { from: 0.4, out: 9, outOff: 1.6 });
      ap(h, s.track, 5, 0.1, 0.5, { from: 1 });
      const lev = h.seg(5, 0.5, 0.5), up = h.seg(7, 0.2, 1.0, 'inOut');
      h.set(s.level, { o: lev * (h.seg(6, 0, 0.1) > 0 && up < 0.01 ? 0.65 + 0.35 * Math.cos(h.t * 5) : 1), y: -80 * up });
      const b1 = h.seg(8, 0.2, 1.2, 'out'), b2 = h.seg(9, 0.3, 0.8, 'inOut');
      const bh = 240 * b1 + 40 * b2;
      s.bar.setAttribute('height', bh); s.bar.setAttribute('y', 884 - bh); h.set(s.bar, { o: b1 > 0 ? 1 : 0 });
      const lift = h.seg(9, 1.1, 0.8, 'inOut');
      h.set(s.arm, { r: 75 * lift, o: h.seg(4, 0.1, 0.5) });
      ap(h, s.gOk, 9, 1.8, 0.4, { from: 0.4 });
      // column 2
      ap(h, s.vA, 11, 0.2, 0.5, { dy: 14 }); ap(h, s.vB, 11, 0.6, 0.5, { dy: 14 });
      s.tasks.forEach((t, i) => ap(h, t, 12, 0.3 + 0.4 * i, 0.5, { dy: 10 }));
      ap(h, s.trA, 13, 0, 0.4, { from: 1 }); ap(h, s.trB, 13, 0, 0.4, { from: 1 });
      const ga = h.seg(13, 0.3, 1.0, 'out'), gb = h.seg(13, 0.5, 1.2, 'out');
      s.barA.setAttribute('height', 90 * ga); s.barA.setAttribute('y', 895 - 90 * ga); h.set(s.barA, { o: ga > 0 ? 1 : 0 });
      s.barB.setAttribute('height', 140 * gb); s.barB.setAttribute('y', 895 - 140 * gb); h.set(s.barB, { o: gb > 0 ? 1 : 0 });
      ap(h, s.okB, 13, 1.8, 0.4, { from: 0.4 });
      ap(h, s.cmp, 14, 0.2, 0.5, { from: 1 });
      // column 3
      ap(h, s.doc, 15, 0.9, 0.5, { dy: 16 });
      ap(h, s.mgr, 16, 0.3, 0.5, { dx: 20 });
      s.rows.forEach((r, i) => ap(h, r, 15, 1.1, 0.5));
      s.rowsLit.forEach((r, i) => h.set(r, { o: h.seg(17, 0.3 + 0.6 * i, 0.4) }));
      // who decides
      s.colRings.forEach((r, i) => h.set(r, { o: h.seg(18, 0.1 * i, 0.5) * (i === 0 ? 1 - h.seg(19, 0, 0.4) : 1) }));
      h.set(s.box, { o: h.seg(0, 0, 0.6), s: (0.8 + 0.2 * h.seg(0, 0, 0.6, 'out')) * pulse(h, 18, 0.2, 0.06) });
      ovl(h, s.boxRing, 18, 0.2);
      ovl(h, s.col1Strong, 19, 0.2);
      ap(h, s.link, 19, 0.8, 0.6, { from: 1 });
    }
  };

  /* ------------------------------------------------------------------ 9. evals keep running */
  SCENES.s09 = {
    build(h) {
      const s = {};
      const cx = 760, cy = 600, RX = 470, RY = 290, A = `A${RX},${RY} 0 0 1`;
      const D = [`M${cx},${cy - RY} ${A} ${cx + RX},${cy}`, `M${cx + RX},${cy} ${A} ${cx},${cy + RY}`,
        `M${cx},${cy + RY} ${A} ${cx - RX},${cy}`, `M${cx - RX},${cy} ${A} ${cx},${cy - RY}`];
      s.segs = D.map(d => h.line(d, { w: 6, color: C.tint3 }));
      s.heads = s.segs.map(p => { const e = h.along(p, 0.7); return head(h, e.x, e.y, e.angle * Math.PI / 180, C.blue, 28); });
      s.solid = h.el('path', { d: `M${cx},${cy - RY} ${A} ${cx + RX},${cy} ${A} ${cx},${cy + RY} ${A} ${cx - RX},${cy} ${A} ${cx},${cy - RY}`, fill: 'none', stroke: C.blue, 'stroke-width': 6 });
      s.ringEl = h.el('path', { d: `M${cx},${cy - RY} ${A} ${cx + RX},${cy} ${A} ${cx},${cy + RY} ${A} ${cx - RX},${cy} ${A} ${cx},${cy - RY}`, fill: 'none', stroke: 'none' });
      const N = [['Eval', cx, cy - RY], ['Launch', cx + RX, cy], ['Real use', cx, cy + RY], ['New task', cx - RX, cy]];
      s.nodes = N.map(n => pill(h, n[1], n[2], 220, 70, n[0], { size: 30 }));
      s.mk = h.circle(cx, cy - RY, 14, { fill: C.navy });
      s.q = qmark(h, 1385, 520, 28);
      // cases nobody planned for
      s.cases = [1010, 1120, 1230].map(x => {
        const g = h.group();
        h.el('rect', { x: x - 45, y: 868, width: 90, height: 64, rx: 12, fill: C.white, stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '8 7' }, g);
        return g;
      });
      s.red = pill(h, 1060, 900, 210, 56, 'Closed day', { size: 26, fill: C.white, stroke: C.red, sw: 4, color: C.red });
      // the task set in the middle of the loop
      s.set = h.group();
      h.card(745, 585, 280, 150, { r: 16, parent: s.set });
      h.card(760, 598, 280, 150, { r: 16, stroke: C.tint3, parent: s.set });
      h.label('Task set', 760, 560, { size: 28, weight: 700, color: C.navy, parent: s.set });
      [600, 630].forEach((y, k) => h.el('rect', { x: 660, y, width: k ? 130 : 200, height: 10, rx: 5, fill: C.tint2 }, s.set));
      s.slot = h.el('rect', { x: 630, y: 700, width: 260, height: 60, rx: 14, fill: 'none', stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '9 8' });
      s.inSlot = tile(h, 760, 730, 260, 60, 'Closed day', { size: 24, weight: 700, color: C.navy, fill: C.tint2, stroke: C.blue, sw: 3, shadow: false, r: 14 });
      // the new task card
      s.card = h.group();
      h.card(1580, 600, 420, 230, { r: 18, stroke: C.blue, sw: 3, parent: s.card });
      h.label('Request', 1400, 530, { anchor: 'start', size: 22, weight: 600, color: C.grey, parent: s.card });
      h.label('Success', 1400, 625, { anchor: 'start', size: 22, weight: 600, color: C.grey, parent: s.card });
      s.cReq = h.label('Closed-day request', 1400, 566, { anchor: 'start', size: 26, weight: 700, color: C.navy });
      s.cSuc = h.label('Next open day', 1400, 661, { anchor: 'start', size: 26, weight: 700, color: C.navy });
      s.cOk = h.badge(1700, 661, 'ok', 18);
      return s;
    },
    update(h, s) {
      // line 0: Eval and Launch, first arc
      ap(h, s.nodes[0], 0, 0, 0.5, { from: 0.8 });
      drawIn(h, s.segs[0], h.seg(0, 0.4, 1.0, 'inOut'));
      ap(h, s.heads[0], 0, 1.3, 0.2, { from: 1 });
      ap(h, s.nodes[1], 0, 1.3, 0.5, { from: 0.8 });
      const p0 = h.seg(0, 0.4, 1.0, 'inOut');
      ap(h, s.q, 1, 0.2, 0.4, { from: 0.5, out: 2, outOff: 0.6 });
      drawIn(h, s.segs[1], h.seg(2, 0, 0.9, 'inOut'));
      ap(h, s.heads[1], 2, 0.8, 0.2, { from: 1 });
      ap(h, s.nodes[2], 2, 0.8, 0.5, { from: 0.8 });
      s.cases.forEach((c, i) => {
        const p = h.seg(3, 0.3 + 0.35 * i, 0.5, 'out');
        h.set(c, { o: p * (1 - h.seg(4, 0, 0.4)), s: 0.6 + 0.4 * p });
      });
      { const p = h.seg(4, 0.5, 0.5, 'out'); h.set(s.red, { o: p * (1 - h.seg(8, 0.2, 0.5)), s: 0.7 + 0.3 * p }); }
      ap(h, s.set, 5, 0.2, 0.6, { from: 0.85 });
      h.set(s.slot, { o: h.seg(5, 0.8, 0.5) * (1 - h.seg(11, 0.9, 0.3)) * (h.seg(6, 0, 0.1) > 0 && h.seg(11, 0, 0.1) === 0 ? 0.55 + 0.45 * Math.cos(h.t * 5) : 1) });
      drawIn(h, s.segs[2], h.seg(7, 0, 0.9, 'inOut'));
      ap(h, s.heads[2], 7, 0.8, 0.2, { from: 1 });
      ap(h, s.nodes[3], 7, 0.8, 0.5, { from: 0.8 });
      ap(h, s.card, 8, 0.6, 0.6, { from: 0.85, out: 11, outOff: 0.2 });
      ap(h, s.cReq, 9, 0.3, 0.5, { dx: 16, out: 11, outOff: 0.2 });
      ap(h, s.cSuc, 10, 0.3, 0.5, { dx: 16, out: 11, outOff: 0.2 });
      ap(h, s.cOk, 10, 1.0, 0.4, { from: 0.4, out: 11, outOff: 0.2 });
      ap(h, s.inSlot, 11, 0.9, 0.5, { from: 0.8 });
      drawIn(h, s.segs[3], h.seg(11, 1.4, 0.9, 'inOut'));
      ap(h, s.heads[3], 11, 2.2, 0.2, { from: 1 });
      // the loop turns solid
      h.set(s.solid, { o: h.seg(15, 0.1, 0.6) });
      // marker: first arc on line 0, then circling from line 12
      const t0 = h.cue(12).start + 0.3;
      if (h.t >= t0) {
        const q = ((h.t - t0) / 6) % 1, pt = h.along(s.ringEl, q);
        h.set(s.mk, { x: pt.x - 760, y: pt.y - 310, o: h.seg(12, 0.3, 0.3) });
      } else if (p0 > 0 && p0 < 1) {
        const pt = h.along(s.segs[0], p0); h.set(s.mk, { x: pt.x - 760, y: pt.y - 310, o: 1 });
      } else h.set(s.mk, { o: 0 });
      // stations pulse in turn
      s.nodes.forEach((n, i) => {
        const base = [h.seg(0, 0, 0.5), h.seg(0, 1.3, 0.5), h.seg(2, 0.8, 0.5), h.seg(7, 0.8, 0.5)][i];
        const pl = i < 3 ? pulse(h, 13, 0.1 + 0.8 * i, 0.12) : pulse(h, 14, 0.2, 0.12);
        h.set(n, { o: base, s: (0.8 + 0.2 * base) * pl });
      });
      h.set(s.set, { o: h.seg(5, 0.2, 0.6), s: (0.85 + 0.15 * h.seg(5, 0.2, 0.6, 'out')) * pulse(h, 14, 0.9, 0.06) });
    }
  };

  /* ------------------------------------------------------------------ 10. summary */
  SCENES.s10 = {
    build(h) {
      const s = {};
      const Y = [330, 470, 610, 750];
      const T = ['An agent acts in a loop with tools', 'An eval is a repeatable, scored test', 'A working demo is not evidence', 'Evals decide, compare, explain, and continue'];
      s.rows = Y.map((y, i) => {
        const g = h.group();
        h.card(700, y, 1160, 110, { parent: g, shadow: false });
        h.circle(180, y, 30, { fill: C.navy, parent: g });
        h.label(String(i + 1), 180, y + 1, { size: 30, weight: 700, color: C.white, parent: g });
        h.label(T[i], 240, y, { anchor: 'start', size: 34, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.lit = Y.map(y => ring(h, 700, y, 1160, 110, { sw: 5 }));
      s.bot = h.bot(1580, 400, 1.1);
      s.botLab = h.label('Booking agent', 1580, 525, { size: 28, weight: 700, color: C.navy });
      s.red = pill(h, 1580, 610, 220, 56, 'Closed day', { size: 26, fill: C.white, stroke: C.red, sw: 4, color: C.red });
      s.task = pill(h, 1580, 610, 220, 56, 'A task', { size: 26, fill: C.blue });
      s.cards = [1440, 1580, 1720].map(x => {
        const g = h.group();
        h.card(x, 740, 120, 150, { r: 14, stroke: C.tint3, parent: g });
        h.el('rect', { x: x - 40, y: 690, width: 80, height: 9, rx: 4.5, fill: C.tint2 }, g);
        h.el('rect', { x: x - 40, y: 712, width: 60, height: 9, rx: 4.5, fill: C.tint2 }, g);
        return g;
      });
      s.succ = [1440, 1580, 1720].map(x => {
        const g = h.group();
        h.el('rect', { x: x - 44, y: 760, width: 88, height: 4, rx: 2, fill: C.green }, g);
        h.label('Success', x, 790, { size: 22, weight: 700, color: C.green, parent: g });
        return g;
      });
      s.three = h.label('Three tasks', 1580, 860, { size: 28, weight: 700, color: C.navy });
      s.warn = h.badge(1790, 655, 'warn', 22);
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 });
      ap(h, s.botLab, 0, 0.3, 0.5);
      { const p = h.seg(0, 0.8, 0.5, 'out'); h.set(s.red, { o: p * (1 - h.seg(1, 0.4, 0.4)), s: 0.7 + 0.3 * p }); }
      ap(h, s.task, 1, 0.85, 0.5, { from: 0.8, out: 10, outOff: 0.1 });
      const L = [2, 4, 6, 8];
      s.rows.forEach((r, i) => ap(h, r, L[i], 0.1, 0.5, { dx: -30 }));
      s.lit.forEach((r, i) => h.set(r, { o: h.seg(L[i] + 1, 0.1, 0.5) }));
      s.cards.forEach((c, i) => ap(h, c, 10, 0.7 + 0.3 * i, 0.5, { dy: 16 }));
      ap(h, s.three, 10, 1.4, 0.5);
      s.succ.forEach((c, i) => ap(h, c, 11, 0.4 + 0.7 * i, 0.4, { dy: 6 }));
      ap(h, s.warn, 12, 0.3, 0.4, { from: 0.4 });
    }
  };
})();
