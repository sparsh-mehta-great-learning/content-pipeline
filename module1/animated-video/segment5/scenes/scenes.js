/* Building the Harness: scene animations. One SCENES.<id> per scene in script.json.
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
      r: hh / 2, fill: o.fill || C.navy, stroke: o.stroke || o.fill || C.navy, color: o.color || C.white,
      size: o.size || 28, weight: 700, shadow: o.shadow, parent: o.parent, dx: o.dx
    });
  }
  function tag(h, cx, cy, w, s, kind) {
    const col = kind === 'low' ? C.green : kind === 'med' ? C.yellow : kind === 'high' ? C.red : C.tint1;
    const txt = kind === 'med' ? C.ink : kind ? C.white : C.navy;
    return pill(h, cx, cy, w, 46, s, { fill: col, stroke: kind ? col : C.tint3, color: txt, size: 24, shadow: false });
  }
  function ring(h, cx, cy, w, hh, o = {}) {      // outline overlay (lit state)
    return h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: o.r === undefined ? 24 : o.r, fill: 'none',
      stroke: o.color || C.blue, 'stroke-width': o.sw || 6, 'stroke-dasharray': o.dash || null });
  }
  function ap(h, el, i, off, d, o = {}) {
    let p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.9 : o.from;
    let op = p * (o.max === undefined ? 1 : o.max);
    if (o.out) op *= 1 - h.seg(o.out[0], o.out[1] || 0, o.out[2] || 0.5);
    h.set(el, { o: op, s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }
  function pulse(h, i, off) { return Math.sin(Math.PI * h.seg(i, off || 0, 1.2, 'lin')); }
  function badgeAt(h, cx, cy, kind, r) { return h.badge(cx, cy, kind, r); }
  function mono(h, s, x, y, size, color, parent) {
    const t = h.el('text', { x, y, 'font-family': 'Consolas, "Courier New", monospace', 'font-size': size, 'font-weight': 600,
      fill: color || C.ink, 'dominant-baseline': 'central', 'xml:space': 'preserve' }, parent);
    t.textContent = s;
    t.setAttribute('style', 'white-space:pre');
    return t;
  }
  function circlePath(cx, cy, r) { return `M${cx + r},${cy} A${r},${r} 0 1 1 ${cx - r},${cy} A${r},${r} 0 1 1 ${cx + r},${cy}`; }

  /* ------------------------------------------------------------------ 1 cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.slots = [760, 1130, 1500].map(x => h.card(x, 430, 250, 300, { fill: C.tint1, stroke: C.tint3, sw: 3, shadow: false }));
      s.slots.forEach(e => e.setAttribute('stroke-dasharray', '10 12'));
      s.person = h.person(300, 440, 1.5);
      s.pLab = h.label('Contractor', 300, 600, { size: 32, weight: 700, color: C.navy });
      s.bot = h.bot(300, 430, 1.4);
      s.bLab = h.label('Agent', 300, 600, { size: 32, weight: 700, color: C.navy });
      // badge
      s.badge = h.group();
      h.card(760, 430, 200, 270, { parent: s.badge });
      h.circle(760, 385, 40, { fill: C.tint2, parent: s.badge });
      h.el('rect', { x: 700, y: 450, width: 120, height: 12, rx: 6, fill: C.blue }, s.badge);
      h.el('rect', { x: 715, y: 480, width: 90, height: 10, rx: 5, fill: C.tint3 }, s.badge);
      s.badgeLab = h.label('Badge', 760, 600, { size: 30, weight: 700, color: C.navy });
      // spending card
      s.sc = h.group();
      h.card(1130, 430, 330, 210, { fill: C.navy, stroke: C.navy, parent: s.sc });
      h.el('rect', { x: 1000, y: 380, width: 64, height: 46, rx: 9, fill: C.tint3 }, s.sc);
      h.label('Daily cap', 1130, 480, { size: 28, weight: 700, color: C.white, parent: s.sc });
      s.scLab = h.label('Spending card', 1130, 600, { size: 30, weight: 700, color: C.navy });
      // approved list
      s.list = h.group();
      h.card(1500, 430, 250, 290, { parent: s.list });
      [0, 1, 2].forEach(k => {
        h.circle(1430, 365 + k * 66, 15, { fill: C.blue, parent: s.list });
        h.el('rect', { x: 1462, y: 359 + k * 66, width: 120, height: 12, rx: 6, fill: C.tint3 }, s.list);
      });
      s.listLab = h.label('Approved list', 1500, 600, { size: 30, weight: 700, color: C.navy });
      s.outline = h.el('rect', { x: 600, y: 270, width: 1060, height: 380, rx: 40, fill: 'none', stroke: C.tint3, 'stroke-width': 5, 'stroke-dasharray': '2 14', 'stroke-linecap': 'round' });
      s.warn = h.badge(1270, 340, 'warn', 22);
      // bot pills
      s.p1 = pill(h, 300, 665, 400, 54, 'Shipment delays', { fill: C.tint1, color: C.navy, stroke: C.tint3, size: 26, shadow: false });
      s.p2 = pill(h, 300, 730, 400, 54, 'Reads carrier system', { fill: C.tint1, color: C.navy, stroke: C.tint3, size: 26, shadow: false });
      s.p3 = pill(h, 300, 795, 400, 54, 'Drafts messages', { fill: C.tint1, color: C.navy, stroke: C.tint3, size: 26, shadow: false });
      s.botWarn = h.badge(380, 340, 'warn', 22);
      s.ringP = h.el('ellipse', { cx: 312, cy: 560, rx: 218, ry: 300, fill: 'none', stroke: C.blue, 'stroke-width': 6, 'stroke-dasharray': '2 14', 'stroke-linecap': 'round' });
      s.q = h.label('What stops an agent, and who decides what it may touch?', 960, 935, { size: 42, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      ap(h, s.person, 0, 0, 0.6, { from: 0.7, dy: 20, out: [12, 0, 0.5] });
      ap(h, s.pLab, 1, 0, 0.5, { out: [12, 0, 0.5] });
      s.slots.forEach((e, k) => ap(h, e, 2, 0.2 + 0.3 * k, 0.5, { max: 0.7, out: [4 + k * 1.5 | 0, 0, 0.4] }));
      const dim = 1 - 0.4 * h.seg(16, 0, 0.5) + 0.4 * h.seg(20, 0, 0.5);
      const it = (el, i, off) => { const p = h.seg(i, off, 0.5, 'out'); h.set(el, { o: p * dim, s: 0.9 + 0.1 * p, y: 16 * (1 - p) }); };
      it(s.badge, 4, 0); it(s.badgeLab, 5, 0.2);
      it(s.sc, 6, 0); it(s.scLab, 6, 1.0);
      it(s.list, 7, 0); it(s.listLab, 7, 0.8);
      ap(h, s.outline, 9, 0, 0.6, { from: 1, max: 1 });
      h.set(s.outline, { o: h.seg(9, 0, 0.6) * (1 - 0.5 * h.seg(12, 0, 0.5)), s: 1 + 0.012 * pulse(h, 10) });
      ap(h, s.warn, 11, 0, 0.4, { from: 0.4 });
      ap(h, s.bot, 12, 0.55, 0.6, { from: 0.7 });
      ap(h, s.bLab, 12, 0.9, 0.5);
      ap(h, s.p1, 13, 0, 0.5, { dy: 14 });
      ap(h, s.p2, 14, 0, 0.5, { dy: 14 });
      ap(h, s.p3, 15, 0, 0.5, { dy: 14 });
      h.set(s.bot, { o: h.seg(12, 0.55, 0.6), s: 0.7 + 0.3 * h.seg(12, 0.55, 0.6), y: 4 * Math.sin(h.t * 3) * h.seg(16, 0, 0.5) });
      ap(h, s.botWarn, 17, 0, 0.4, { from: 0.4 });
      ap(h, s.q, 18, 0.2, 0.7, { dy: 20 });
      ap(h, s.ringP, 19, 0, 0.8, { from: 0.96 });
    }
  };

  /* ------------------------------------------------------------------ 2 agenda */
  SCENES.s02 = {
    build(h) {
      const s = { ys: [270, 470, 610, 750, 890] };
      const items = ['Define harness, allowed tools, limit, checks', 'Choose which tools the agent may use', 'Set limits in code, each with its unit',
        'Check what comes in and goes out', 'Weigh tight limits against loose ones'];
      s.nums = s.ys.map((y, k) => {
        const g = h.group();
        h.circle(150, y, 40, { fill: C.navy, parent: g });
        h.label(String(k + 1), 150, y, { size: 40, weight: 700, color: C.white, parent: g });
        return g;
      });
      s.chips = s.ys.map((y, k) => {
        const g = h.group();
        const tall = k === 0;           // first row also holds the four pills, so its box grows to contain them
        h.card(1010, tall ? y + 35 : y, 1560, tall ? 170 : 100, { parent: g });
        h.label(items[k], 270, tall ? y - 8 : y, { anchor: 'start', size: 38, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.lit = s.ys.map((y, k) => k === 0 ? ring(h, 1010, y + 35, 1560, 170, { sw: 5 }) : ring(h, 1010, y, 1560, 100, { sw: 5 }));
      const P = [['Harness', 190, 365], ['Allowed tools', 270, 625], ['Limit', 140, 860], ['Input and output check', 420, 1170]];
      s.pills = P.map(p => pill(h, p[2], 345, p[1], 50, p[0], { size: 24, fill: C.blue, shadow: false }));
      return s;
    },
    update(h, s) {
      [[0, 0], [0, 0.6], [0, 1.2], [1, 0], [1, 0.6]].forEach((a, k) => ap(h, s.nums[k], a[0], a[1], 0.5, { from: 0.6 }));
      [2, 5, 6, 8, 9].forEach((ln, k) => ap(h, s.chips[k], ln, 0, 0.6, { dx: -40, from: 0.96 }));
      ap(h, s.pills[0], 3, 0, 0.5, { dy: 10 }); ap(h, s.pills[1], 3, 0.8, 0.5, { dy: 10 });
      ap(h, s.pills[2], 3, 1.6, 0.5, { dy: 10 }); ap(h, s.pills[3], 4, 0.3, 0.5, { dy: 10 });
      s.lit.forEach((r, k) => {
        const own = k === 2 ? h.seg(7, 0, 0.4) * (1 - h.seg(8, 0, 0.4)) : 0;
        h.set(r, { o: Math.max(own, h.seg(10, 0, 0.5)) });
      });
    }
  };

  /* ------------------------------------------------------------------ 3 definition */
  SCENES.s03 = {
    build(h) {
      const s = {};
      // phase 1: the runaway agent
      s.bot1 = h.bot(380, 540, 1.3);
      s.bot1L = h.label('Shipment agent', 380, 690, { size: 30, weight: 700, color: C.navy });
      s.srv = h.server(1100, 520, 170);
      s.srvL = h.label('Carrier system', 1100, 650, { size: 30, weight: 700, color: C.navy });
      s.link = h.dotted('M500,530 L1000,530', { w: 6 });
      s.loopP = h.el('path', { d: 'M500,500 C650,300 900,300 1010,490 C900,730 650,730 500,500', fill: 'none', stroke: C.tint3, 'stroke-width': 6, 'stroke-dasharray': '1 14', 'stroke-linecap': 'round' });
      s.loopT = h.el('path', { d: 'M500,500 C650,300 900,300 1010,490 C900,730 650,730 500,500', fill: 'none', stroke: 'none' });
      s.dot = h.circle(500, 500, 14, { fill: C.navy });
      s.cust = h.doc(1600, 340, 170, 110);
      s.custL = h.label('Customers', 1600, 425, { size: 28, weight: 700, color: C.navy });
      s.fly = [0, 1, 2].map(() => h.doc(1100, 520, 70, 52));
      s.costL = h.label('Cost', 250, 840, { size: 28, weight: 700, color: C.navy });
      s.track = h.card(580, 840, 560, 36, { r: 18, fill: C.tint1, stroke: C.tint3, shadow: false });
      s.fill = h.el('rect', { x: 300, y: 822, width: 560, height: 36, rx: 18, fill: C.red });
      s.warn = h.badge(940, 840, 'warn', 26);
      s.ph1 = [s.bot1, s.bot1L, s.srv, s.srvL, s.link, s.loopP, s.cust, s.custL, s.costL, s.track, s.fill, s.warn, s.dot];
      // phase 2: the ring
      const cx = 960, cy = 610, R = 230;
      s.ringP = h.line(circlePath(cx, cy, R), { w: 10, color: C.navy });
      s.bot2 = h.bot(cx, cy - 5, 1.2);
      s.hLab = pill(h, cx, 322, 300, 70, 'Harness', { size: 34 });
      s.gA = pill(h, 761, 495, 300, 66, 'Allowed tools', { size: 28, fill: C.blue });
      s.gB = pill(h, 1159, 495, 200, 66, 'Limits', { size: 28, fill: C.blue });
      s.gC = pill(h, cx, 840, 440, 66, 'Input and output checks', { size: 26, fill: C.blue });
      s.exA = tile(h, 330, 495, 330, 130, ['Read carrier', 'Draft email'], { size: 28, fill: C.tint1, shadow: false });
      s.lkA = h.dotted('M495,495 L611,495', { w: 6 });
      s.exB = h.group();
      h.card(1567, 495, 375, 150, { fill: C.tint1, shadow: false, parent: s.exB });
      h.label('Steps', 1410, 455, { anchor: 'start', size: 24, weight: 700, color: C.navy, parent: s.exB });
      h.label('Dollars', 1410, 535, { anchor: 'start', size: 24, weight: 700, color: C.navy, parent: s.exB });
      h.card(1625, 455, 200, 20, { r: 10, fill: C.white, stroke: C.tint3, shadow: false, parent: s.exB });
      h.card(1625, 535, 200, 20, { r: 10, fill: C.white, stroke: C.tint3, shadow: false, parent: s.exB });
      s.stepsFill = h.el('rect', { x: 1525, y: 445, width: 80, height: 20, rx: 10, fill: C.blue }, s.exB);
      s.dolFill = h.el('rect', { x: 1525, y: 525, width: 200, height: 20, rx: 10, fill: C.blue }, s.exB);
      h.el('line', { x1: 1725, y1: 508, x2: 1725, y2: 562, stroke: C.red, 'stroke-width': 4, 'stroke-dasharray': '6 6' }, s.exB);
      s.lkB = h.dotted('M1259,495 L1380,495', { w: 6 });
      s.stopB = h.badge(1740, 430, 'stop', 22);
      s.exC = h.group();
      h.card(1500, 880, 380, 120, { fill: C.tint1, shadow: false, parent: s.exC });
      s.c1 = h.group(); h.label('Request in', 1430, 852, { size: 26, weight: 700, color: C.navy, parent: s.c1 }); h.badge(1620, 852, 'ok', 15).setAttribute('opacity', 1);
      s.c2 = h.group(); h.label('Answer out', 1430, 908, { size: 26, weight: 700, color: C.navy, parent: s.c2 }); h.badge(1620, 908, 'ok', 15);
      s.lkC = h.dotted('M1180,845 L1310,875', { w: 6 });
      s.cap1 = h.label('Badge', 761, 552, { size: 26, weight: 600, color: C.grey });
      s.cap2 = h.label('Spending card', 1159, 552, { size: 26, weight: 600, color: C.grey });
      s.cap3 = h.label('Sign-off gate', 960, 905, { size: 26, weight: 600, color: C.grey });
      return s;
    },
    update(h, s) {
      // phase 1
      const fo = { out: [6, 0, 0.5] };
      ap(h, s.bot1, 0, 0, 0.6, Object.assign({ from: 0.7 }, fo)); ap(h, s.bot1L, 0, 0.3, 0.5, fo);
      ap(h, s.srv, 1, 0, 0.6, fo); ap(h, s.srvL, 1, 0.3, 0.5, fo); ap(h, s.link, 1, 0.5, 0.5, Object.assign({ from: 1 }, fo));
      ap(h, s.cust, 2, 0, 0.5, fo); ap(h, s.custL, 2, 0.2, 0.5, fo);
      s.fly.forEach((d, k) => {
        const p = h.seg(2, 0.5 + 0.7 * k, 1.8, 'inOut');
        h.set(d, { x: 440 * p, y: -180 * p, o: p > 0.001 ? (1 - h.seg(2, 0.5 + 0.7 * k + 1.5, 0.3)) * (1 - h.seg(6, 0, 0.5)) : 0 });
      });
      ap(h, s.loopP, 3, 0, 0.5, Object.assign({ from: 1 }, fo));
      const c3 = h.cue(3), q = ((h.t - c3.start - 0.3) / 1.8) % 1, pt = h.along(s.loopT, q < 0 ? 0 : q);
      h.set(s.dot, { x: pt.x - 500, y: pt.y - 500, o: h.t > c3.start + 0.3 ? h.seg(3, 0.3, 0.3) * (1 - h.seg(6, 0, 0.5)) : 0 });
      ap(h, s.costL, 4, 0, 0.5, fo); ap(h, s.track, 4, 0, 0.5, fo);
      const fw = 560 * (0.3 * h.seg(4, 0.2, 2.0, 'lin') + 0.7 * h.seg(5, 0, 1.5, 'inOut'));
      s.fill.setAttribute('width', Math.max(0.1, fw));
      h.set(s.fill, { o: fw > 1 ? 1 - h.seg(6, 0, 0.5) : 0 });
      ap(h, s.warn, 5, 1.2, 0.4, Object.assign({ from: 0.4 }, fo));
      // phase 2
      ap(h, s.bot2, 6, 0.55, 0.6, { from: 0.7 });
      drawIn(h, s.ringP, h.seg(7, 0, 1.4, 'inOut'));
      ap(h, s.hLab, 8, 0.2, 0.5);
      const faint = h.seg(9, 0.3, 0.5);
      const gate = (el, ln) => h.set(el, { o: 0.3 * faint + 0.7 * h.seg(ln, 0, 0.5), s: 0.95 + 0.05 * h.seg(ln, 0, 0.5) });
      gate(s.gA, 10); gate(s.gB, 12); gate(s.gC, 15);
      ap(h, s.exA, 11, 0, 0.5, { dx: -20 }); ap(h, s.lkA, 11, 0.2, 0.4, { from: 1 });
      ap(h, s.exB, 13, 0, 0.5, { dx: 20 }); ap(h, s.lkB, 13, 0.2, 0.4, { from: 1 });
      s.stepsFill.setAttribute('width', 20 + 60 * h.seg(13, 0.5, 1.5));
      s.dolFill.setAttribute('width', 20 + 180 * h.seg(14, 0, 1.6));
      ap(h, s.stopB, 14, 1.6, 0.4, { from: 0.4 });
      ap(h, s.exC, 16, 0, 0.5, { dx: 20 }); ap(h, s.lkC, 16, 0.2, 0.4, { from: 1 });
      ap(h, s.c1, 16, 0.5, 0.4); ap(h, s.c2, 17, 0, 0.4);
      ap(h, s.cap1, 18, 0.3, 0.5); ap(h, s.cap2, 19, 0.2, 0.5); ap(h, s.cap3, 19, 1.6, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 4 allowed tools */
  SCENES.s04 = {
    build(h) {
      const s = {};
      const X = [300, 670, 1040, 1410], names = ['Read carrier system', 'Draft customer email', 'Send email', 'Issue credit'];
      s.agent = h.bot(960, 285, 0.6);
      s.agentL = h.label('Shipment agent', 960, 372, { size: 26, weight: 700, color: C.navy });
      s.slots = X.map(x => { const e = h.card(x, 520, 340, 90, { fill: C.tint1, stroke: C.tint3, sw: 3, shadow: false }); e.setAttribute('stroke-dasharray', '10 12'); return e; });
      s.chips = X.map((x, k) => tile(h, x, 520, 340, 90, names[k], { size: 26, color: C.navy, weight: 700 }));
      s.warns = [2, 3].map(k => h.badge(X[k] + 150, 478, 'warn', 20));
      s.riskH = h.label('Risk', 960, 640, { size: 36, weight: 700, color: C.navy });
      s.fac = [['Reads or writes', 400], ['Can be undone', 960], ['Money moves', 1520]].map(f => tag(h, f[1], 720, 330, f[0]));
      s.facLit = [400, 960, 1520].map(x => ring(h, x, 720, 330, 46, { r: 23, sw: 4 }));
      s.tags = [tag(h, X[0], 590, 130, 'Low', 'low'), tag(h, X[1], 590, 160, 'Medium', 'med'), tag(h, X[2], 590, 130, 'High', 'high'), tag(h, X[3], 590, 130, 'High', 'high')];
      s.person = h.person(790, 420, 0.4);
      s.ph12 = [s.agent, s.agentL, ...s.slots, ...s.chips, ...s.warns, s.riskH, ...s.fac, ...s.facLit, ...s.tags, s.person];
      // phase 3
      s.cardA = h.card(520, 520, 640, 440); s.cardB = h.card(1400, 520, 640, 440);
      s.headA = h.label('Allowed', 520, 350, { size: 42, weight: 700, color: C.navy });
      s.headB = h.label('Not allowed', 1400, 350, { size: 42, weight: 700, color: C.navy });
      const row = (cx, y, name, t, kind, w) => {
        const g = h.group();
        h.label(name, cx - 285, y, { anchor: 'start', size: 28, weight: 600, color: C.ink, parent: g });
        const tg = tag(h, cx + 225, y, w, t, kind); g.appendChild(tg);
        return g;
      };
      s.rA = [row(520, 460, 'Read carrier system', 'Low', 'low', 110), row(520, 580, 'Draft customer email', 'Medium', 'med', 140)];
      s.rB = [row(1400, 460, 'Send email', 'High', 'high', 110), row(1400, 580, 'Issue credit', 'High', 'high', 110)];
      s.redB = ring(h, 1400, 520, 640, 440, { color: C.red, sw: 7 });
      s.stopB = h.badge(1700, 310, 'stop', 26);
      s.blueA = ring(h, 520, 520, 640, 440, { sw: 7 });
      s.ghost = [tag(h, 700, 860, 260, 'Web search'), tag(h, 1060, 860, 260, 'File access')];
      s.gWarn = [h.badge(590, 826, 'warn', 18), h.badge(950, 826, 'warn', 18)];
      s.sent = tile(h, 960, 900, 1640, 80, 'Risk follows from access, reversibility and money, so the list follows from risk.', { size: 30, weight: 700, color: C.navy, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      const O = { out: [15, 0, 0.5] };
      ap(h, s.agent, 1, 0.5, 0.5, Object.assign({ from: 0.7 }, O)); ap(h, s.agentL, 1, 0.9, 0.5, O);
      s.slots.forEach((e, k) => ap(h, e, 0, 0.2 + 0.2 * k, 0.5, { max: 0.8, out: [2 + (k < 1 ? 0 : k < 2 ? 1 : 2), 0, 0.3] }));
      ap(h, s.chips[0], 2, 0.3, 0.5, O); ap(h, s.chips[1], 3, 0.1, 0.5, O);
      ap(h, s.chips[2], 4, 0, 0.5, O); ap(h, s.chips[3], 4, 1.2, 0.5, O);
      [2, 3].forEach(k => h.set(s.chips[k], { o: h.seg(4, k === 2 ? 0 : 1.2, 0.5) * (1 - h.seg(15, 0, 0.5)), s: 1 + 0.03 * pulse(h, 5, 0.2) * (h.seg(5, 0, 0.1) > 0 ? 1 : 0) }));
      s.warns.forEach((w, k) => ap(h, w, 6, 0.2 + 0.5 * k, 0.4, Object.assign({ from: 0.4 }, O)));
      ap(h, s.riskH, 7, 0.3, 0.5, O);
      s.fac.forEach((f, k) => ap(h, f, 8, 0.4 + 0.3 * k, 0.5, { max: 0.55, out: [15, 0, 0.5] }));
      s.facLit.forEach((f, k) => h.set(f, { o: h.seg(k === 0 ? 9 : 10, 0, 0.5) * (1 - h.seg(15, 0, 0.5)) }));
      s.fac.forEach((f, k) => h.set(f, { o: (0.55 + 0.45 * h.seg(k === 0 ? 9 : 10, 0, 0.5)) * h.seg(8, 0.4 + 0.3 * k, 0.5, 'out') * (1 - h.seg(15, 0, 0.5)), s: 1 }));
      ap(h, s.tags[0], 11, 0.8, 0.5, O); ap(h, s.tags[1], 12, 0.3, 0.5, O);
      ap(h, s.person, 13, 0.2, 0.5, Object.assign({ from: 0.6 }, O));
      ap(h, s.tags[2], 14, 0, 0.5, O); ap(h, s.tags[3], 14, 0.5, 0.5, O);
      // phase 3
      ap(h, s.cardA, 15, 0.55, 0.6, { from: 0.94 }); ap(h, s.cardB, 15, 0.55, 0.6, { from: 0.94 });
      ap(h, s.headA, 15, 0.9, 0.5); ap(h, s.headB, 15, 0.9, 0.5);
      ap(h, s.rA[0], 16, 0, 0.5, { dy: 12 }); ap(h, s.rA[1], 16, 1.3, 0.5, { dy: 12 });
      ap(h, s.rB[0], 17, 0, 0.5, { dy: 12 }); ap(h, s.rB[1], 17, 1.3, 0.5, { dy: 12 });
      ap(h, s.redB, 18, 0, 0.5, { from: 1 }); ap(h, s.stopB, 18, 0.4, 0.4, { from: 0.4 });
      ap(h, s.ghost[0], 19, 0.5, 0.5, { out: [21, 0, 0.5] }); ap(h, s.gWarn[0], 19, 1.0, 0.4, { from: 0.4, out: [21, 0, 0.5] });
      ap(h, s.ghost[1], 20, 0, 0.5, { out: [21, 0, 0.5] }); ap(h, s.gWarn[1], 20, 0.5, 0.4, { from: 0.4, out: [21, 0, 0.5] });
      ap(h, s.sent, 21, 0.7, 0.7, { dy: 16 });
      ap(h, s.blueA, 22, 0, 0.5, { from: 1 });
    }
  };


  /* ------------------------------------------------------------------ 5 limits in code */
  SCENES.s05 = {
    build(h) {
      const s = {};
      const CODE = ['MAX_STEPS, MAX_COST, MAX_SECONDS = 8, 0.50, 120', 'ALLOWED = {"read_carrier", "draft_email"}', '',
        'for step in range(MAX_STEPS):', '    reply = call_model(messages, tools=ALLOWED)', '    spent += reply.tokens_in * PRICE_IN',
        '    spent += reply.tokens_out * PRICE_OUT', '    if spent > MAX_COST or elapsed() > MAX_SECONDS:', '        return hand_back("limit reached")',
        'return hand_back("step limit reached")'];
      const Y = i => 300 + i * 56;
      s.panel = h.card(630, 570, 1040, 650, { r: 26 });
      const band = i => h.el('rect', { x: 128, y: Y(i) - 26, width: 1004, height: 52, rx: 10, fill: C.tint2 });
      const bandN = (a, b) => h.el('rect', { x: 128, y: Y(a) - 26, width: 1004, height: 52 * (b - a + 1) + 4 * (b - a), rx: 10, fill: C.tint2 });
      s.b0 = band(0); s.b1 = band(1); s.b3 = bandN(3, 4); s.b5a = band(5); s.b5b = band(6); s.b7 = band(7); s.b8 = band(8); s.b9 = band(9);
      s.lines = CODE.map((c, i) => c ? mono(h, c, 150, Y(i), 27) : null).filter(Boolean);
      s.link = h.dotted(`M1080,${Y(3)} C1130,${Y(3)} 1130,${Y(1)} 1080,${Y(1)}`, { w: 6, color: C.blue });
      s.stop7 = h.badge(1080, Y(7), 'stop', 22);
      s.per = h.person(880, Y(8) + 8, 0.28);
      s.rsn = pill(h, 1040, Y(8), 190, 40, 'Limit reached', { size: 20, fill: C.tint1, color: C.navy, stroke: C.tint3, shadow: false });
      s.co = [['The limits', 300, 2], ['The allowed list', 440, 5], ['Cost tally', 580, 8], ['Hand back', 720, 13]].map(a => ({ g: pill(h, 1500, a[1], 340, 70, a[0], { size: 28 }), ln: a[2] }));
      s.card = h.group(); h.card(1290, 300, 64, 42, { r: 8, fill: C.navy, stroke: C.navy, parent: s.card }); h.el('rect', { x: 1266, y: 290, width: 18, height: 12, rx: 3, fill: C.tint3 }, s.card);
      s.rev = pill(h, 1500, 805, 400, 56, 'One number to review', { size: 24, fill: C.tint1, color: C.navy, stroke: C.tint3, shadow: false });
      s.per2 = h.person(1260, 810, 0.3);
      s.res = h.group(); h.card(1500, 905, 400, 90, { fill: C.tint1, parent: s.res });
      h.label('8 steps or $0.50', 1530, 905, { size: 30, weight: 700, color: C.navy, parent: s.res });
      s.resB = h.badge(1340, 905, 'stop', 24);
      return s;
    },
    update(h, s) {
      ap(h, s.panel, 0, 0, 0.6, { from: 0.96 });
      s.lines.forEach((t, k) => ap(h, t, 0, 0.5 + 0.15 * k, 0.4, { from: 1, dx: 10 }));
      const B = (el, on, dim, re) => h.set(el, { o: Math.min(1, 0.9 * h.seg(on, 0, 0.4) * (1 - 0.75 * h.seg(dim, 0, 0.4)) + 0.65 * (re ? h.seg(re, 0, 0.4) : 0)) });
      B(s.b0, 1, 4, 20); B(s.b1, 4, 6); B(s.b3, 6, 8);
      B(s.b5a, 8, 11); B(s.b5b, 10, 11); B(s.b7, 11, 14); B(s.b8, 14, 16); B(s.b9, 16, 17);
      ap(h, s.link, 7, 0, 0.5, { from: 1, out: [9, 0, 0.4] });
      ap(h, s.stop7, 12, 0.8, 0.4, { from: 0.4 });
      ap(h, s.per, 14, 0.6, 0.4, { from: 0.6 }); ap(h, s.rsn, 15, 0, 0.4);
      s.co.forEach(c => ap(h, c.g, c.ln, 0.3, 0.5, { dx: 20 }));
      h.set(s.res, { o: h.seg(17, 0.8, 0.5), s: 1 + 0.03 * pulse(h, 18, 0) });
      ap(h, s.resB, 17, 1.2, 0.4, { from: 0.4 });
      ap(h, s.card, 19, 0.5, 0.5);
      ap(h, s.rev, 21, 0.3, 0.5, { dx: 20 }); ap(h, s.per2, 22, 0.3, 0.5, { from: 0.6 });
    }
  };

  /* ------------------------------------------------------------------ 6 a limit needs its unit */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.cardL = h.card(520, 600, 700, 450); s.cardR = h.card(1400, 600, 700, 450);
      s.hL = h.label('Turn limit', 520, 408, { size: 40, weight: 700, color: C.navy });
      s.hR = h.label('Cost limit', 1400, 408, { size: 40, weight: 700, color: C.navy });
      s.tL = h.card(520, 520, 616, 60, { r: 14, fill: C.tint1, stroke: C.tint3, shadow: false });
      s.seg = [];
      for (let k = 0; k < 8; k++) s.seg.push(h.el('rect', { x: 212 + k * 78, y: 492, width: 70, height: 56, rx: 10, fill: C.blue }));
      s.lblL = h.label('Steps', 520, 595, { size: 30, weight: 700, color: C.navy });
      s.tR = h.card(1400, 520, 616, 60, { r: 14, fill: C.tint1, stroke: C.tint3, shadow: false });
      s.ghost = h.el('rect', { x: 1400, y: 492, width: 308, height: 56, rx: 10, fill: 'none', stroke: C.red, 'stroke-width': 4, 'stroke-dasharray': '10 8' });
      s.fB = h.el('rect', { x: 1092, y: 492, width: 1, height: 56, rx: 10, fill: C.blue });
      s.fR = h.el('rect', { x: 1367, y: 492, width: 1, height: 56, rx: 10, fill: C.red });
      s.cap = h.el('line', { x1: 1367, y1: 478, x2: 1367, y2: 562, stroke: C.ink, 'stroke-width': 4, 'stroke-dasharray': '6 6' });
      s.capT = tag(h, 1367, 458, 150, '$0.50 cap');
      s.lblR = h.label('Dollars', 1400, 595, { size: 30, weight: 700, color: C.navy });
      s.stop4 = h.badge(1400, 655, 'stop', 24);
      s.stopT = tag(h, 520, 665, 280, 'Stops at step 8');
      s.t1 = tag(h, 1250, 665, 270, '60,000 tokens in'); s.t2 = tag(h, 1550, 665, 270, '2,000 tokens out');
      s.price = tag(h, 1400, 725, 420, '$2 in, $10 out per million');
      s.mult = tag(h, 1400, 725, 420, 'Tokens times price');
      s.per = tag(h, 1400, 785, 260, '$0.14 a step');
      s.full = tag(h, 1650, 462, 110, '$1.12', 'high');
      s.bot = h.bot(960, 290, 0.7);
      s.botL = h.label('Shipment agent', 1130, 290, { anchor: 'start', size: 26, weight: 700, color: C.navy });
      s.lp = h.el('path', { d: circlePath(960, 290, 80), fill: 'none', stroke: C.tint3, 'stroke-width': 5, 'stroke-dasharray': '1 12', 'stroke-linecap': 'round' });
      s.lpT = h.el('path', { d: circlePath(960, 290, 80), fill: 'none', stroke: 'none' });
      s.dot = h.circle(1040, 290, 12, { fill: C.navy });
      s.hist = h.doc(760, 290, 110, 80); s.histL = h.label('Carrier history', 760, 350, { size: 22, weight: 600, color: C.grey });
      s.sent = tile(h, 960, 905, 1500, 70, 'A turn limit alone does not cap cost.', { size: 32, weight: 700, color: C.navy, fill: C.tint1 });
      s.mon = h.label('Note: Claude Sonnet 5.5 list price is $2 in and $10 out per million tokens; prices change often.', 960, 992, { size: 22, weight: 500, color: C.blue, italic: true });
      s.litL = ring(h, 520, 600, 700, 450, { sw: 7 }); s.litR = ring(h, 1400, 600, 700, 450, { sw: 7 });
      return s;
    },
    update(h, s) {
      ap(h, s.cardL, 0, 0, 0.6, { from: 0.94 }); ap(h, s.cardR, 0, 0.2, 0.6, { from: 0.94 });
      [s.hL, s.hR, s.tL, s.tR, s.lblL, s.lblR].forEach(e => ap(h, e, 0, 0.7, 0.5));
      ap(h, s.capT, 0, 1.2, 0.5); h.set(s.cap, { o: h.seg(0, 1.2, 0.5) });
      ap(h, s.bot, 1, 0.3, 0.6, { from: 0.7 }); ap(h, s.botL, 1, 0.8, 0.5);
      const c1 = h.cue(1), q = ((h.t - c1.start - 0.5) / 2.4) % 1, pt = h.along(s.lpT, q < 0 ? 0 : q);
      const ringO = h.seg(1, 0.5, 0.4);
      h.set(s.lp, { o: ringO }); h.set(s.dot, { x: pt.x - 1040, y: pt.y - 290, o: h.t > c1.start + 0.5 ? ringO : 0 });
      ap(h, s.hist, 2, 0.2, 0.5, { dx: -20 }); ap(h, s.histL, 2, 0.5, 0.5);
      ap(h, s.t1, 3, 0.2, 0.5, { dy: 10 }); ap(h, s.t2, 3, 1.6, 0.5, { dy: 10 });
      h.set(s.price, { o: h.seg(4, 0.2, 0.5) * (1 - h.seg(12, 0, 0.5)), s: 0.92 + 0.08 * h.seg(4, 0.2, 0.5) });
      h.set(s.mult, { o: h.seg(12, 0.6, 0.5), s: 0.92 + 0.08 * h.seg(12, 0.6, 0.5) });
      ap(h, s.per, 6, 0.3, 0.5);
      const st = [h.seg(6, 0.5, 0.4), h.seg(7, 0.2, 0.4), h.seg(7, 1.0, 0.4), h.seg(7, 1.8, 0.4),
        h.seg(9, 0.3, 0.4), h.seg(9, 0.8, 0.4), h.seg(9, 1.3, 0.4), h.seg(9, 1.8, 0.4)];
      s.seg.forEach((e, k) => h.set(e, { o: st[k] }));
      const v = 0.14 * (st[0] + st[1] + st[2] + st[3]), px = 550 * v;
      s.fB.setAttribute('width', Math.max(1, Math.min(px, 275))); h.set(s.fB, { o: v > 0 ? 1 : 0 });
      s.fR.setAttribute('width', Math.max(1, px - 275)); h.set(s.fR, { o: px > 276 ? 1 : 0 });
      ap(h, s.stopT, 9, 2.4, 0.5);
      h.set(s.ghost, { o: h.seg(10, 0, 0.6) * 0.9 }); ap(h, s.full, 10, 0.3, 0.5);
      h.set(s.litL, { o: 0.9 * pulse(h, 11, 0) }); h.set(s.litR, { o: 0.9 * pulse(h, 11, 0.4) });
      ap(h, s.stop4, 13, 1.0, 0.4, { from: 0.4 });
      h.set(s.lblL, { s: 1 + 0.1 * pulse(h, 14, 0) }); h.set(s.lblR, { s: 1 + 0.1 * pulse(h, 14, 0.5) });
      ap(h, s.sent, 18, 0.3, 0.6, { dy: 16 });
      ap(h, s.mon, 0, 0.2, 0.6, { from: 1 });
    }
  };

  /* ------------------------------------------------------------------ 7 input and output checks */
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.path = h.dotted('M720,520 L1240,520', { w: 6 });
      s.bot = h.bot(940, 500, 1.1); s.botL = h.label('Agent loop', 940, 640, { size: 28, weight: 700, color: C.navy });
      s.ci = h.label('CI triage agent', 940, 690, { size: 28, weight: 600, color: C.grey });
      s.inT = tile(h, 590, 520, 260, 100, 'Input check', { size: 30, weight: 700, color: C.navy });
      s.outT = tile(h, 1370, 520, 260, 100, 'Output check', { size: 30, weight: 700, color: C.navy });
      s.inLit = ring(h, 590, 520, 260, 100, { sw: 6 }); s.outLit = ring(h, 1370, 520, 260, 100, { sw: 6 });
      s.log = h.doc(230, 520, 130, 100); s.logL = h.label('Build log', 230, 600, { size: 24, weight: 600, color: C.grey });
      s.big = tag(h, 240, 400, 310, '20,000 characters');
      s.stop1 = h.badge(450, 470, 'stop', 26);
      s.inTags = [tag(h, 590, 640, 220, 'Length'), tag(h, 590, 700, 220, 'Relevance'), tag(h, 590, 760, 220, 'Injection')];
      s.hid = h.doc(230, 720, 110, 80); s.hidW = h.badge(290, 680, 'warn', 20); s.hidL = h.label('Hidden text', 230, 780, { size: 22, weight: 600, color: C.grey });
      s.tool = tile(h, 1200, 800, 230, 64, 'Tool content', { size: 24, weight: 700, color: C.navy }); s.toolW = h.badge(1320, 770, 'warn', 18);
      s.toolK = h.dotted('M1170,768 L1010,585', { w: 5 });
      s.log2 = h.doc(230, 520, 130, 100); s.ok = h.badge(590, 455, 'ok', 22);
      s.ans = h.doc(1110, 520, 130, 100); s.ansL = h.label('Answer', 1110, 590, { size: 24, weight: 600, color: C.grey });
      s.key = tag(h, 1110, 430, 190, 'Secret key', 'high');
      s.outTags = [tag(h, 1370, 640, 240, 'Secrets'), tag(h, 1370, 700, 240, 'Personal data'), tag(h, 1370, 760, 240, 'Format')];
      s.stop2 = h.badge(1250, 468, 'stop', 26);
      s.plain = pill(h, 960, 890, 280, 60, 'Plain code', { size: 28 });
      return s;
    },
    update(h, s) {
      ap(h, s.path, 0, 0, 0.6, { from: 1 });
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 }); ap(h, s.botL, 0, 0.4, 0.5);
      ap(h, s.inT, 1, 0, 0.5); ap(h, s.outT, 1, 0.8, 0.5);
      ap(h, s.ci, 2, 0.3, 0.5);
      const mv = h.seg(5, 0, 1.2, 'inOut');
      h.set(s.log, { o: h.seg(3, 0, 0.5) * (1 - h.seg(6, 0, 0.5)), x: 130 * mv - 20 * (1 - h.seg(3, 0, 0.5)), s: 0.9 + 0.1 * h.seg(3, 0, 0.5) + 0.3 * h.seg(4, 0, 0.8) });
      h.set(s.logL, { o: h.seg(3, 0.3, 0.5) * (1 - h.seg(4, 0, 0.3)) });
      h.set(s.big, { o: h.seg(4, 0.8, 0.5) * (1 - h.seg(6, 0, 0.5)) });
      ap(h, s.stop1, 5, 1.2, 0.4, { from: 0.4, out: [6, 0.5, 0.5] });
      ap(h, s.inTags[0], 6, 0.6, 0.5, { out: [11, 0, 0.5] });
      ap(h, s.inTags[1], 7, 0.1, 0.5, { out: [11, 0, 0.5] }); ap(h, s.inTags[2], 7, 1.3, 0.5, { out: [11, 0, 0.5] });
      ap(h, s.hidW, 8, 0.6, 0.4, { from: 0.4, out: [11, 0, 0.5] }); ap(h, s.hidL, 8, 0.4, 0.5, { out: [11, 0, 0.5] });
      h.set(s.hid, { o: h.seg(8, 0.2, 0.5) * (1 - h.seg(11, 0, 0.5)), x: 150 * h.seg(9, 0.3, 1.6, 'inOut') });
      ap(h, s.tool, 10, 0.2, 0.5, { out: [13, 0, 0.5] }); ap(h, s.toolW, 10, 0.5, 0.4, { from: 0.4, out: [13, 0, 0.5] });
      ap(h, s.toolK, 10, 0.4, 0.5, { from: 1, out: [13, 0, 0.5] });
      const p2 = h.seg(11, 0.3, 2.2, 'inOut');
      h.set(s.log2, { o: h.seg(11, 0, 0.4) * (1 - h.seg(12, 0, 0.5)), x: 590 * p2 });
      h.set(s.ok, { o: h.seg(11, 0.9, 0.4) * (1 - h.seg(12, 0, 0.5)), s: 0.5 + 0.5 * h.seg(11, 0.9, 0.4) });
      ap(h, s.ansL, 12, 0.8, 0.5);
      h.set(s.ans, { o: h.seg(12, 0.5, 0.5) * (1 - 0.6 * h.seg(16, 1.0, 0.5)), x: 60 * h.seg(14, 0, 1.2, 'inOut') - 20 * (1 - h.seg(12, 0.5, 0.5)) });
      h.set(s.key, { o: h.seg(14, 0.8, 0.5), s: 1 + 0.08 * pulse(h, 17, 0) });
      ap(h, s.outTags[0], 15, 0, 0.5); ap(h, s.outTags[1], 15, 1.2, 0.5); ap(h, s.outTags[2], 16, 0, 0.5);
      h.set(s.stop2, { o: h.seg(16, 1.4, 0.4), s: 1 + 0.15 * pulse(h, 18, 0) });
      ap(h, s.plain, 19, 0.3, 0.5, { dy: 12 });
      h.set(s.inLit, { o: Math.max(h.seg(11, 0, 0.3) * (1 - h.seg(12, 0, 0.5)), h.seg(19, 0, 0.5)) });
      h.set(s.outLit, { o: h.seg(13, 0, 0.5) });
    }
  };

  /* ------------------------------------------------------------------ 8 rules live in code */
  SCENES.s08 = {
    build(h) {
      const s = {};
      s.path = h.dotted('M330,520 L1500,520', { w: 6 });
      s.act = tile(h, 1650, 520, 240, 100, 'Issue credit', { size: 28, weight: 700, color: C.navy });
      s.botA = h.bot(250, 500, 1.1);
      s.note = tile(h, 900, 520, 260, 110, 'Prompt note', { size: 28, weight: 700, color: C.navy, fill: C.tint1 });
      s.noteLit = ring(h, 900, 520, 260, 110, { sw: 6 });
      s.msg = h.card(640, 330, 340, 80, { fill: C.white }); s.msgT = h.label('Manager approved it', 640, 330, { size: 26, weight: 600, color: C.ink });
      s.qW = h.badge(760, 440, 'warn', 24);
      s.around = h.label('Stepped around', 1300, 650, { size: 30, weight: 700, color: C.navy });
      s.botB = h.bot(250, 500, 1.1);
      s.gate = h.group(); h.el('rect', { x: 878, y: 400, width: 44, height: 240, rx: 12, fill: C.navy }, s.gate); h.circle(900, 520, 24, { fill: C.white, parent: s.gate });
      h.el('rect', { x: 888, y: 520, width: 24, height: 18, rx: 4, fill: C.navy }, s.gate); h.el('path', { d: 'M892,520 v-8 a8,8 0 0 1 16,0 v8', fill: 'none', stroke: C.navy, 'stroke-width': 4 }, s.gate);
      s.gateL = h.label('Locked gate', 900, 685, { size: 30, weight: 700, color: C.navy });
      s.stopB = h.badge(840, 430, 'stop', 26); s.blocked = h.label('Blocked', 900, 740, { size: 30, weight: 700, color: C.red });
      s.cc = tag(h, 900, 340, 230, 'Claude Code');
      s.ghost = tile(h, 1250, 520, 200, 80, 'Prompt note', { size: 22, color: C.grey, fill: C.tint1, shadow: false });
      s.qf = h.card(960, 890, 1640, 150, { fill: C.tint1 });
      s.who = h.label('Kevin Welter, who writes about Claude Code hooks, on why rules belong in code.', 960, 935, { size: 26, weight: 600, color: C.grey });
      s.quote = h.label('\u201CMemory is context, not law. A hook is law.\u201D', 960, 872, { size: 40, weight: 700, color: C.navy });
      s.whoLit = ring(h, 960, 935, 1180, 46, { r: 23, sw: 4 });
      s.bots = [h.bot(500, 520, 1.0), h.bot(1400, 520, 1.0)];
      s.botLs = [h.label('First agent', 500, 640, { size: 28, weight: 700, color: C.navy }), h.label('Next agent', 1400, 640, { size: 28, weight: 700, color: C.navy })];
      s.arr = h.arrow(600, 520, 1290, 520, { w: 10 });
      s.dash = h.el('rect', { x: 1160, y: 430, width: 40, height: 180, rx: 12, fill: 'none', stroke: C.tint3, 'stroke-width': 5, 'stroke-dasharray': '8 8' });
      s.dW = h.badge(1180, 415, 'warn', 20);
      const gbar = x => { const g = h.group(); h.el('rect', { x: x - 20, y: 430, width: 40, height: 180, rx: 12, fill: C.navy }, g); h.circle(x, 520, 14, { fill: C.white, parent: g }); return g; };
      s.g1 = gbar(1180); s.g2 = gbar(380);
      s.code = pill(h, 960, 800, 260, 60, 'In code', { size: 28 });
      return s;
    },
    update(h, s) {
      const A = { out: [8, 0, 0.5] }, B = { out: [17, 0, 0.5] };
      ap(h, s.path, 0, 0, 0.5, Object.assign({ from: 1 }, B)); ap(h, s.act, 0, 0.3, 0.5, B);
      const walk = h.seg(2, 0, 1.6, 'inOut'), arc = h.seg(7, 0.3, 2.5, 'inOut');
      h.set(s.botA, { o: h.seg(0, 0, 0.6) * (1 - h.seg(8, 0, 0.5)), x: 390 * walk + 840 * arc, y: -150 * Math.min(1, 3.5 * Math.sin(Math.PI * arc)), s: 1 });
      h.set(s.note, { o: h.seg(1, 0.5, 0.5) * (1 - h.seg(8, 0, 0.5)), s: 1 });
      h.set(s.msg, { o: h.seg(3, 0, 0.5) * (1 - h.seg(7, 0, 0.5)) }); h.set(s.msgT, { o: h.seg(4, 0, 0.5) * (1 - h.seg(7, 0, 0.5)) });
      h.set(s.qW, { o: h.seg(5, 0, 0.4) * (1 - h.seg(7, 0, 0.5)), x: 390 });
      h.set(s.noteLit, { o: h.seg(6, 0, 0.5) * (1 - h.seg(8, 0, 0.5)) });
      ap(h, s.around, 7, 2.5, 0.5, A);
      const mv = h.seg(9, 0, 1.5, 'inOut');
      h.set(s.botB, { o: h.seg(8, 0.6, 0.6) * (1 - h.seg(17, 0, 0.5)), x: 480 * mv, s: 0.7 + 0.3 * h.seg(8, 0.6, 0.6) });
      h.set(s.gate, { o: h.seg(8, 0.6, 0.5) * (1 - h.seg(17, 0, 0.5)), s: 1 + 0.05 * pulse(h, 12, 0) });
      ap(h, s.gateL, 8, 0.9, 0.5, B);
      ap(h, s.stopB, 10, 0.2, 0.4, Object.assign({ from: 0.4 }, B)); ap(h, s.blocked, 10, 0.4, 0.5, B);
      ap(h, s.cc, 11, 0.5, 0.5, B);
      ap(h, s.ghost, 13, 0.3, 0.5, Object.assign({ max: 0.6 }, B));
      ap(h, s.qf, 14, 0.3, 0.6, Object.assign({ from: 0.96 }, B)); ap(h, s.who, 14, 0.9, 0.5, B);
      h.set(s.whoLit, { o: h.seg(15, 0, 0.4) * (1 - h.seg(17, 0, 0.5)) });
      ap(h, s.quote, 16, 0.2, 0.7, Object.assign({ dy: 10 }, B));
      s.bots.forEach((b, k) => ap(h, b, 17, 0.6 + 0.3 * k, 0.5, { from: 0.7 })); s.botLs.forEach((b, k) => ap(h, b, 17, 0.9 + 0.3 * k, 0.5));
      ap(h, s.arr, 17, 1.2, 0.5, { from: 1 });
      h.set(s.dash, { o: h.seg(18, 0, 0.5) * (1 - h.seg(19, 0.2, 0.5)) }); h.set(s.dW, { o: h.seg(18, 0.3, 0.4) * (1 - h.seg(19, 0.2, 0.5)) });
      ap(h, s.g1, 19, 0.3, 0.5, { from: 1 }); ap(h, s.g2, 20, 0, 0.5, { from: 1 });
      ap(h, s.code, 21, 0.3, 0.5, { dy: 12 });
    }
  };

  /* ------------------------------------------------------------------ 9 guardrail depth */
  SCENES.s09 = {
    build(h) {
      const s = {};
      s.cL = h.card(520, 540, 700, 600); s.cR = h.card(1400, 540, 700, 600);
      s.hL = h.label('Rule-based checks', 520, 300, { size: 38, weight: 700, color: C.navy });
      s.hR = h.label('Model-based checks', 1400, 300, { size: 38, weight: 700, color: C.navy });
      const row = (cx, y, t) => tile(h, cx, y, 600, 56, t, { size: 26, weight: 600, color: C.ink, fill: C.tint1, shadow: false, r: 16 });
      s.rL = [row(520, 390, 'Length limit'), row(520, 455, 'Secret pattern'), row(520, 520, 'Allowed list'), row(520, 585, 'Turn cap')];
      s.unl = h.card(520, 650, 600, 52, { r: 16, fill: C.white, stroke: C.tint3, sw: 3, shadow: false }); s.unl.setAttribute('stroke-dasharray', '8 8');
      s.unlT = h.label('Unlisted case', 520, 650, { size: 24, weight: 600, color: C.grey });
      s.cross = h.el('line', { x1: 430, y1: 650, x2: 610, y2: 650, stroke: C.grey, 'stroke-width': 4 });
      s.tL = [tag(h, 390, 740, 270, 'Near-zero cost'), tag(h, 670, 740, 250, 'Same answer')];
      s.rR = [row(1400, 390, 'Relevance check'), row(1400, 455, 'Safety check')];
      s.m1 = h.bot(1260, 590, 0.55); s.m2 = h.bot(1540, 590, 0.55);
      s.mArr = h.arrow(1320, 590, 1470, 590, { w: 8 });
      s.m1L = h.label('Writes answer', 1260, 668, { size: 24, weight: 600, color: C.grey });
      s.bound = h.el('rect', { x: 1485, y: 518, width: 110, height: 130, rx: 20, fill: 'none', stroke: C.blue, 'stroke-width': 4, 'stroke-dasharray': '8 8' });
      s.tR = [tag(h, 1210, 780, 200, 'Flexible'), tag(h, 1540, 780, 300, 'Extra model call')];
      s.join = h.line('M870,540 L1050,540', { w: 8 });
      s.litL = ring(h, 520, 540, 716, 616, { sw: 7 }); s.litR = ring(h, 1400, 540, 716, 616, { sw: 7 });
      s.lead = h.person(900, 915, 0.5); s.leadL = h.label('Lead decides', 960, 915, { anchor: 'start', size: 28, weight: 700, color: C.navy });
      s.hi = tag(h, 1400, 905, 240, 'Highest risk', 'high');
      return s;
    },
    update(h, s) {
      ap(h, s.cL, 0, 0, 0.6, { from: 0.94 }); ap(h, s.cR, 0, 0.2, 0.6, { from: 0.94 });
      ap(h, s.hL, 0, 0.7, 0.5); ap(h, s.hR, 0, 0.9, 0.5);
      h.set(s.litL, { o: Math.min(1, h.seg(1, 0, 0.5) * (1 - h.seg(7, 0, 0.5)) + h.seg(20, 0, 0.5)) });
      h.set(s.litR, { o: Math.min(1, h.seg(7, 0, 0.5) * (1 - h.seg(20, 0, 0.5)) + h.seg(21, 0, 0.5)) });
      ap(h, s.rL[0], 2, 0, 0.5, { dx: -20 }); ap(h, s.rL[1], 2, 1.0, 0.5, { dx: -20 });
      ap(h, s.rL[2], 3, 0, 0.5, { dx: -20 }); ap(h, s.rL[3], 3, 0.9, 0.5, { dx: -20 });
      ap(h, s.tL[0], 4, 0.5, 0.5); ap(h, s.tL[1], 5, 0, 0.5);
      ap(h, s.unl, 6, 0, 0.5, { max: 0.8 }); ap(h, s.unlT, 6, 0.2, 0.5); h.set(s.cross, { o: h.seg(6, 1.3, 0.5) });
      ap(h, s.rR[0], 8, 0.8, 0.5, { dx: 20 }); ap(h, s.rR[1], 9, 0.4, 0.5, { dx: 20 });
      ap(h, s.tR[0], 10, 0.4, 0.5);
      ap(h, s.m1, 11, 0, 0.5, { from: 0.7 }); ap(h, s.mArr, 11, 0.4, 0.5, { from: 1 });
      h.set(s.m2, { o: h.seg(11, 0.8, 0.5), s: 0.7 + 0.3 * h.seg(11, 0.8, 0.5) + 0.1 * pulse(h, 13, 0) });
      ap(h, s.tR[1], 12, 0.6, 0.5);
      ap(h, s.bound, 14, 0, 0.6, { from: 1 }); ap(h, s.m1L, 15, 0.5, 0.5);
      h.set(s.join, { o: h.seg(16, 0, 0.6) * (0.5 + 0.5 * h.seg(17, 0, 0.5)) });
      ap(h, s.lead, 18, 0.3, 0.5, { from: 0.6 }); ap(h, s.leadL, 19, 0.3, 0.5);
      ap(h, s.hi, 21, 0.6, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 10 over-constraint */
  SCENES.s10 = {
    build(h) {
      const s = {};
      s.top = h.label('Opus 4.5 on CORE-Bench', 960, 250, { size: 34, weight: 700, color: C.grey });
      s.num = h.label('0%', 960, 400, { size: 190, weight: 800, color: C.navy });
      s.l1 = h.label('Tight scaffold', 960, 525, { size: 42, weight: 700, color: C.blue });
      s.l2 = h.label('Looser scaffold', 960, 525, { size: 42, weight: 700, color: C.navy });
      s.track = h.card(960, 610, 1200, 40, { r: 20, fill: C.tint1, stroke: C.tint3, shadow: false });
      s.fill = h.el('rect', { x: 360, y: 590, width: 1, height: 40, rx: 20, fill: C.blue });
      s.gap = h.el('rect', { x: 864, y: 580, width: 636, height: 60, rx: 14, fill: 'none', stroke: C.navy, 'stroke-width': 4, 'stroke-dasharray': '10 8' });
      s.tags = [tag(h, 620, 790, 340, 'Too loose'), tag(h, 1300, 790, 340, 'Too tight')];
      s.lit = [ring(h, 620, 790, 340, 46, { r: 23, sw: 4 }), ring(h, 1300, 790, 340, 46, { r: 23, sw: 4 })];
      s.w = h.badge(430, 790, 'warn', 22);
      s.sent = tile(h, 960, 790, 1640, 90, 'Limits protect the budget, and limits set too tight hide what the model can do.', { size: 30, weight: 700, color: C.navy, fill: C.tint1 });
      const P = [['Run real cases', 420], ['Watch where runs stop', 800], ['Move the numbers', 1180], ['Test set checks', 1560]];
      s.pills = P.map(p => pill(h, p[1], 905, 350, 64, p[0], { size: 26, fill: C.blue, shadow: false }));
      s.pl = ring(h, 1180, 905, 350, 64, { r: 32, sw: 5 });
      s.mon = h.label('Note: CORE-Bench 42% to 95% for Opus 4.5 comes from one Anthropic article; scaffold and grading changed together.', 960, 992, { size: 22, weight: 500, color: C.blue, italic: true });
      return s;
    },
    update(h, s) {
      ap(h, s.top, 0, 0.3, 0.6);
      const v = 42 * h.seg(4, 0.2, 2.4, 'out') + 53 * h.seg(7, 0.2, 2.6, 'out');
      s.num.textContent = Math.round(v) + '%';
      h.set(s.num, { o: h.seg(1, 0, 0.6), s: 0.9 + 0.1 * h.seg(1, 0, 0.6) });
      ap(h, s.track, 1, 0.4, 0.6);
      s.fill.setAttribute('width', Math.max(1, 12 * v)); h.set(s.fill, { o: v > 0.2 ? 1 : 0 });
      h.set(s.l1, { o: h.seg(2, 0.3, 0.5) * (1 - h.seg(6, 0, 0.5)) }); h.set(s.l2, { o: h.seg(6, 0.6, 0.5) });
      h.set(s.gap, { o: h.seg(9, 0, 0.6) });
      s.tags.forEach((t, k) => h.set(t, { o: (0.6 + 0.4 * h.seg(11 + k, 0, 0.5)) * h.seg(10, 0.3 + 0.3 * k, 0.5) * (1 - h.seg(15, 0, 0.5)) }));
      s.lit.forEach((r, k) => h.set(r, { o: h.seg(11 + k, 0, 0.5) * (1 - h.seg(15, 0, 0.5)) }));
      ap(h, s.w, 11, 0.5, 0.4, { from: 0.4, out: [15, 0, 0.5] });
      ap(h, s.sent, 16, 0.3, 0.6, { dy: 14 });
      ap(h, s.pills[0], 18, 0, 0.5, { dy: 12 });
      ap(h, s.pills[1], 19, 0, 0.5, { dy: 12 }); ap(h, s.pills[2], 19, 2.0, 0.5, { dy: 12 });
      h.set(s.pl, { o: h.seg(20, 0, 0.5) });
      ap(h, s.pills[3], 21, 0.2, 0.5, { dy: 12 });
      ap(h, s.mon, 0, 0.2, 0.6, { from: 1 });
    }
  };

  /* ------------------------------------------------------------------ 11 summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      s.ringP = h.circle(270, 560, 125, { fill: 'none', stroke: C.tint3, sw: 8 });
      s.ringB = h.circle(270, 560, 125, { fill: 'none', stroke: C.navy, sw: 8 });
      s.bot = h.bot(270, 560, 1.1);
      const T = ['The harness sets tools, steps, time and money', 'The allowed list follows from risk', 'Cost gets its own limit in dollars', 'Checks live in code', 'Set limits by testing'];
      s.tiles = T.map((t, k) => {
        const y = 300 + 140 * k, g = h.group();
        h.card(1090, y, 1300, 100, { parent: g });
        h.circle(520, y, 28, { fill: C.navy, parent: g });
        h.label(String(k + 1), 520, y, { size: 30, weight: 700, color: C.white, parent: g });
        h.label(t, 580, y, { anchor: 'start', size: 36, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.lit = T.map((t, k) => ring(h, 1090, 300 + 140 * k, 1300, 100, { sw: 5 }));
      return s;
    },
    update(h, s) {
      ap(h, s.ringP, 0, 0, 0.7, { from: 0.9 }); ap(h, s.bot, 0, 0.2, 0.6, { from: 0.7 });
      h.set(s.ringB, { o: Math.max(h.seg(10, 0, 0.6), h.seg(12, 0, 0.6)) });
      [0, 2, 4, 6, 8].forEach((ln, k) => ap(h, s.tiles[k], ln, 0.3, 0.6, { dx: -40, from: 0.96 }));
      [1, 3, 5, 7, 9].forEach((ln, k) => h.set(s.lit[k], { o: Math.max(h.seg(ln, 0, 0.5), h.seg(12, 0, 0.5)) }));
      h.set(s.tiles[2], { o: h.seg(4, 0.3, 0.6), s: (0.96 + 0.04 * h.seg(4, 0.3, 0.6)) * (1 + 0.02 * pulse(h, 10, 0.3)), x: -40 * (1 - h.seg(4, 0.3, 0.6)) });
      h.set(s.tiles[0], { o: h.seg(0, 0.3, 0.6), s: (0.96 + 0.04 * h.seg(0, 0.3, 0.6)) * (1 + 0.02 * pulse(h, 11, 0)), x: -40 * (1 - h.seg(0, 0.3, 0.6)) });
    }
  };

})();
