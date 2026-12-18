/* Segment 9, Tiers and Prices. One SCENES.sNN per scene in script.json. */
(function () {
  const C = GL.C, clamp = GL.clamp;

  /* ---------------------------------------------------------------- helpers */
  function tile(h, cx, cy, w, hh, lines, o = {}) {
    const g = h.group(o.parent);
    h.card(cx, cy, w, hh, { r: o.r === undefined ? 22 : o.r, fill: o.fill, stroke: o.stroke, sw: o.sw, shadow: o.shadow, parent: g });
    const arr = Array.isArray(lines) ? lines : [lines];
    const size = o.size || 30, lh = o.lh || size * 1.35;
    arr.forEach((s, i) => h.label(s, cx + (o.dx || 0), cy + (i - (arr.length - 1) / 2) * lh,
      { size, weight: o.weight || 600, color: o.color || C.ink, parent: g }));
    return g;
  }
  function pill(h, cx, cy, w, hh, s, o = {}) {
    return tile(h, cx, cy, w, hh, s, { r: hh / 2, fill: o.fill || C.navy, stroke: o.fill || C.navy, color: o.color || C.white,
      size: o.size || 28, weight: 700, shadow: o.shadow, parent: o.parent });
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
  function dbIcon(h, cx, cy, w, hh, parent) {
    const g = h.group(parent), ry = w * 0.17;
    h.el('ellipse', { cx, cy: cy + hh / 2 - ry, rx: w / 2, ry, fill: C.blue }, g);
    h.el('rect', { x: cx - w / 2, y: cy - hh / 2 + ry, width: w, height: hh - 2 * ry, fill: C.blue }, g);
    h.el('ellipse', { cx, cy: cy - hh / 2 + ry, rx: w / 2, ry, fill: C.tint3 }, g);
    return g;
  }
  function into(parent, el) { parent.appendChild(el); return el; }
  /* appear at line a (+offset); optional leave `out`, pulses `pl`, dim `dim`/`dimTo` */
  function vis(h, el, a, off, o = {}) {
    const p = h.seg(a, off, o.d || 0.55, 'out');
    const q = o.out ? h.seg(o.out[0], o.out[1] || 0, 0.45) : 0;
    const f = o.from === undefined ? 0.9 : o.from;
    let m = 1;
    (o.pl || []).forEach(l => { m += 0.07 * Math.sin(Math.PI * h.seg(l[0], l[1] || 0, 0.9, 'lin')); });
    const dim = o.dim ? 1 - (1 - o.dimTo) * h.seg(o.dim[0], o.dim[1] || 0, 0.5) : 1;
    h.set(el, { o: p * (1 - q) * (o.max === undefined ? 1 : o.max) * dim, s: (f + (1 - f) * p) * m, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p * (1 - q);
  }
  function mon(h, text) { return h.label(text, 960, 1000, { size: 22, weight: 600, color: C.blue, italic: true }); }
  function ghost(h, path, parent) { return h.el('path', { d: path, fill: 'none', stroke: 'none' }, parent); }
  function fly(h, el, path, sx, sy, line, off, dur) {
    const p = h.seg(line, off, dur, 'inOut'), pt = h.along(path, p);
    h.set(el, { x: pt.x - sx, y: pt.y - sy, o: p > 0.001 ? 1 - clamp((p - 0.88) / 0.12) : 0, s: 1 - 0.25 * p });
  }
  const halo = (h, cx, cy, w, hh, col, parent) => h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: 24, fill: 'none', stroke: col || C.blue, 'stroke-width': 6 }, parent);
  function qmark(h, cx, cy, parent) {
    const g = h.group(parent);
    h.circle(cx, cy, 44, { fill: C.navy, parent: g });
    h.label('?', cx, cy + 2, { size: 54, weight: 700, color: C.white, parent: g });
    return g;
  }

  /* ================================================================ s01 cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      const A = s.A = h.group();
      s.prompt = docCard(h, 520, 480, 420, 110, 'Saved prompt', { parent: A });
      s.chip = pill(h, 520, 590, 330, 52, 'Reason for change', { fill: C.blue, size: 24, parent: A });
      s.dA = h.dotted('M740,480 L1110,480', { parent: A });
      s.botA = h.bot(1280, 480, 1.5, { parent: A });
      s.qA = qmark(h, 1390, 370, A);
      const B = s.B = h.group();
      s.stack = h.group(B);
      [0, 1, 2].forEach(i => docCard(h, 250 + 14 * i, 470 + 14 * i, 220, 76, i === 2 ? 'Ticket' : '', { size: 24, parent: s.stack }));
      s.tickLab = h.label('Tickets', 262, 600, { size: 28, weight: 700, color: C.navy, parent: B });
      s.bot = h.bot(800, 470, 1.3, { parent: B });
      s.botLab = h.label('Frontier model', 800, 590, { size: 28, weight: 700, color: C.navy, parent: B });
      s.p1 = ghost(h, 'M400,480 L690,480', B);
      s.d1 = h.dotted('M400,480 L690,480', { parent: B });
      s.p2a = ghost(h, 'M900,450 C1030,450 1060,360 1170,360', B);
      s.p2b = ghost(h, 'M900,490 C1030,490 1060,580 1170,580', B);
      s.d2 = h.group(B);
      h.dotted('M900,450 C1030,450 1060,360 1170,360', { parent: s.d2 });
      h.dotted('M900,490 C1030,490 1060,580 1170,580', { parent: s.d2 });
      s.trays = h.group(B);
      tile(h, 1330, 360, 300, 120, 'Billing', { fill: C.tint1, parent: s.trays });
      tile(h, 1330, 580, 300, 120, 'Shipping', { fill: C.tint1, parent: s.trays });
      s.fa = [0, 1, 2].map(() => iconDoc(h, 400, 480, 1, B));
      s.fb = [0, 1, 2, 3].map(() => iconDoc(h, 900, 470, 1, B));
      s.att = h.person(480, 800, 0.8, { parent: B });
      s.attLab = h.label('Senior trial attorney', 480, 910, { size: 26, weight: 700, color: C.navy, parent: B });
      s.rate = pill(h, 790, 800, 270, 60, '$800 an hour', { fill: C.blue, size: 28, parent: B });
      s.ok1 = into(B, h.badge(1470, 322, 'ok', 24)); s.ok2 = into(B, h.badge(1470, 542, 'ok', 24));
      s.sorted = h.label('Sorted tickets', 1330, 690, { size: 28, weight: 700, color: C.navy, parent: B });
      s.other = h.person(1080, 800, 0.7, { color: C.tint3, parent: B });
      s.otherLab = h.label('Anyone else', 1080, 910, { size: 26, weight: 700, color: C.navy, parent: B });
      s.inv = docCard(h, 1640, 470, 250, 150, 'The bill', { size: 30, parent: B });
      s.invRing = halo(h, 1640, 470, 262, 162, C.red, B);
      s.clock = h.group(B);
      h.el('circle', { cx: 1640, cy: 700, r: 42, fill: C.white, stroke: C.navy, 'stroke-width': 8 }, s.clock);
      s.hand = h.el('line', { x1: 1640, y1: 700, x2: 1640, y2: 672, stroke: C.navy, 'stroke-width': 6, 'stroke-linecap': 'round' }, s.clock);
      s.clockLab = h.label('The wait', 1640, 775, { size: 26, weight: 700, color: C.navy, parent: B });
      s.warn = into(B, h.badge(1760, 396, 'warn', 26));
      s.botC = h.bot(960, 470, 1.9);
      s.whichLab = h.label('Which model?', 960, 690, { size: 48, weight: 700, color: C.navy });
      s.qC = qmark(h, 1120, 330);
      s.team = h.person(500, 520, 1.1);
      s.teamLab = h.label('The team', 500, 650, { size: 28, weight: 700, color: C.navy });
      s.dC = h.dotted('M620,500 L830,490');
      s.okC = h.badge(1070, 570, 'ok', 32);
      s.billC = docCard(h, 1560, 480, 250, 110, 'The bill', { size: 28 });
      s.warnC = h.badge(1690, 430, 'warn', 26);
      return s;
    },
    update(h, s) {
      h.set(s.A, { o: h.seg(0, 0, 0.5) * (1 - h.seg(2, 0, 0.45)) });
      vis(h, s.prompt, 0, 0); vis(h, s.chip, 0, 0.9); vis(h, s.botA, 1, 0); vis(h, s.dA, 1, 0.5, { from: 1 }); vis(h, s.qA, 1, 0.9);
      h.set(s.B, { o: h.seg(2, 0.5, 0.5) * (1 - h.seg(13, 0, 0.45)) });
      vis(h, s.stack, 2, 0.5); vis(h, s.tickLab, 2, 0.9);
      vis(h, s.bot, 3, 0); vis(h, s.botLab, 3, 0.3); vis(h, s.d1, 3, 0.3, { from: 1 });
      s.fa.forEach((f, i) => fly(h, f, s.p1, 400, 480, 3, 0.9 + 0.3 * i, 1.1));
      vis(h, s.d2, 4, 0, { from: 1 }); vis(h, s.trays, 4, 0.2, { pl: [[11, 0]] });
      s.fb.forEach((f, i) => fly(h, f, i % 2 ? s.p2b : s.p2a, 900, 470, 4, 1.0 + 0.3 * i, 1.2));
      vis(h, s.att, 5, 0); vis(h, s.attLab, 5, 0.4); vis(h, s.rate, 6, 0.2);
      vis(h, s.ok1, 7, 0, { from: 0.4 }); vis(h, s.ok2, 7, 0.25, { from: 0.4 }); vis(h, s.sorted, 7, 0.5);
      vis(h, s.other, 8, 0); vis(h, s.otherLab, 8, 0.4);
      const invP = h.seg(9, 0, 0.55, 'out'), grow = h.seg(12, 0, 0.7);
      h.set(s.inv, { o: invP, s: (0.9 + 0.1 * invP) * (1 + 0.12 * grow), x: 60 * (1 - invP) });
      h.set(s.invRing, { o: h.seg(12, 0.2, 0.5), s: 1 + 0.12 * grow });
      vis(h, s.clock, 10, 0); vis(h, s.clockLab, 10, 0.3);
      s.hand.setAttribute('x2', 1640 + 28 * Math.sin(h.t * 2.5)); s.hand.setAttribute('y2', 700 - 28 * Math.cos(h.t * 2.5));
      vis(h, s.warn, 12, 0.4, { from: 0.4 });
      vis(h, s.botC, 13, 0.5, { from: 0.8 }); vis(h, s.whichLab, 13, 0.8); vis(h, s.qC, 13, 1.0);
      vis(h, s.team, 14, 0); vis(h, s.teamLab, 14, 0.3); vis(h, s.dC, 14, 0.5, { from: 1 });
      vis(h, s.okC, 15, 0, { from: 0.4 });
      vis(h, s.billC, 16, 0); vis(h, s.warnC, 16, 0.5, { from: 0.4 });
    }
  };

  /* ================================================================ s02 agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const ys = [310, 450, 590, 730, 870];
      const items = ['Define model tier, list price and latency.', 'Compare four tiers on price and speed.', 'Price one monthly workload on each tier.',
        'Decide whether to start small or start strong.', 'Decide when a smaller model is enough.'];
      s.line = h.dotted('M200,340 L200,840', { w: 6 });
      s.circ = ys.map((y, i) => { const g = h.group(); h.circle(200, y, 36, { fill: C.navy, shadow: true, parent: g }); h.label(String(i + 1), 200, y + 2, { size: 36, weight: 700, color: C.white, parent: g }); return g; });
      s.txt = items.map((t, i) => h.label(t, 290, ys[i], { anchor: 'start', size: 34, weight: 700, color: C.navy }));
      s.glow = ys.map(y => halo(h, 200, y, 90, 90, C.blue));
      s.pills = ['Model tier', 'List price', 'Latency'].map((t, i) => pill(h, 1270 + 210 * i, ys[0], 190, 56, t, { fill: C.blue, size: 24 }));
      return s;
    },
    update(h, s) {
      s.circ.forEach((c, i) => vis(h, c, 0, 0.1 * i, { from: 0.6 }));
      vis(h, s.line, 1, 0, { from: 1 });
      const L = [2, 4, 5, 7, 9];
      s.txt.forEach((t, i) => vis(h, t, L[i], 0, { dx: -20 }));
      s.pills.forEach((p, i) => vis(h, p, 3, 0.3 + 0.5 * i, { dy: -20 }));
      const GL_ = [3, 6, 6, 8, 10];
      s.glow.forEach((g, i) => h.set(g, { o: Math.max(i === 1 ? h.seg(5, 0.5, 0.4) : 0, i === 2 ? h.seg(6, 0, 0.4) : 0, i === 3 ? h.seg(8, 0, 0.4) : 0, i === 4 ? h.seg(10, 0, 0.4) : 0, i === 0 ? h.seg(3, 1.6, 0.4) : 0) * (i === 4 ? 1 : 1 - h.seg(L[i + 1] || 99, 0.3, 0.4)) }));
    }
  };

  /* ================================================================ s03 definition */
  SCENES.s03 = {
    build(h) {
      const s = {};
      const X = [340, 960, 1580];
      s.cards = X.map(x => { const g = h.group(); h.card(x, 520, 500, 580, { parent: g }); return g; });
      s.ticket = iconDoc(h, 340, 330, 1.2);
      const cols = [C.tint2, C.tint3, C.blue, C.navy], hs = [70, 130, 190, 250];
      s.bars = cols.map((c, i) => h.el('rect', { x: 190 + i * 90, y: 600 - hs[i], width: 70, height: hs[i], rx: 12, fill: c }));
      s.l1 = h.label('Small to frontier', 340, 650, { size: 30, weight: 700, color: C.navy });
      s.p1 = pill(h, 340, 750, 320, 70, 'Model tier', { size: 34 });
      s.tag = h.group();
      h.card(960, 440, 330, 210, { parent: s.tag });
      h.circle(830, 350, 28, { fill: C.blue, parent: s.tag }); h.label('$', 830, 352, { size: 34, weight: 700, color: C.white, parent: s.tag });
      h.label('In', 880, 420, { anchor: 'start', size: 28, weight: 700, parent: s.tag });
      h.label('Out', 880, 490, { anchor: 'start', size: 28, weight: 700, parent: s.tag });
      s.inBar = h.el('rect', { x: 960, y: 405, width: 30, height: 30, rx: 8, fill: C.tint3 });
      s.outBar = h.el('rect', { x: 960, y: 475, width: 30, height: 30, rx: 8, fill: C.blue });
      s.chips = [0, 1, 2, 3, 4].map(i => h.el('rect', { x: 835 + i * 62, y: 575, width: 50, height: 26, rx: 10, fill: C.tint3 }));
      s.l2 = h.label('Per million tokens', 960, 650, { size: 30, weight: 700, color: C.navy });
      s.p2 = pill(h, 960, 750, 320, 70, 'List price', { size: 34 });
      s.watch = h.group();
      h.el('rect', { x: 1490, y: 372, width: 24, height: 22, rx: 6, fill: C.navy }, s.watch);
      h.circle(1502, 470, 72, { fill: C.white, stroke: C.navy, sw: 10, shadow: true, parent: s.watch });
      s.hand = h.el('line', { x1: 1502, y1: 470, x2: 1502, y2: 424, stroke: C.blue, 'stroke-width': 8, 'stroke-linecap': 'round' });
      s.fast = h.bot(1690, 480, 0.7);
      s.l3 = h.label('Time to answer', 1580, 650, { size: 30, weight: 700, color: C.navy });
      s.p3 = pill(h, 1580, 750, 320, 70, 'Latency', { size: 34 });
      s.links = h.group();
      h.dotted('M500,750 L800,750', { w: 6, parent: s.links }); h.dotted('M1120,750 L1420,750', { w: 6, parent: s.links });
      return s;
    },
    update(h, s) {
      s.cards.forEach((c, i) => vis(h, c, 0, 0.3 * i, { dy: 20 }));
      vis(h, s.ticket, 1, 0);
      s.bars.forEach((b, i) => {
        const p = h.seg(2, 0.15 + 0.35 * i, 0.55, 'out');
        const pulse = 0.06 * Math.sin(Math.PI * h.seg(5, 0.25 * i, 0.5, 'lin')) + (i === 3 ? 0.06 * Math.sin(Math.PI * h.seg(6, 0, 0.9, 'lin')) : 0);
        h.set(b, { o: p, s: (0.9 + 0.1 * p) * (1 + pulse), y: 20 * (1 - p) });
      });
      vis(h, s.l1, 3, 0.2); vis(h, s.p1, 4, 0.3, { pl: [[18, 0]] });
      vis(h, s.tag, 7, 0.2, { pl: [[15, 0]] }); vis(h, s.p2, 8, 0.2, { pl: [[18, 0.3]] }); vis(h, s.l2, 9, 0.2);
      const o = h.seg(10, 0, 0.6), q = h.seg(10, 0.4, 0.8, 'out');
      s.inBar.setAttribute('width', 30 + 40 * q); s.outBar.setAttribute('width', 30 + 200 * q);
      h.set(s.inBar, { o }); h.set(s.outBar, { o });
      s.chips.forEach((c, i) => vis(h, c, 11, 0.2 * i, { dy: 10 }));
      vis(h, s.watch, 12, 0.1, { pl: [[15, 0]] });
      vis(h, s.hand, 12, 0.1);
      const a = h.t * 3;
      s.hand.setAttribute('x2', 1502 + 46 * Math.sin(a)); s.hand.setAttribute('y2', 470 - 46 * Math.cos(a));
      vis(h, s.p3, 13, 0.4, { pl: [[18, 0.6]] }); vis(h, s.l3, 13, 0.7);
      vis(h, s.fast, 14, 0.2);
      vis(h, s.links, 17, 0.2, { from: 1 });
    }
  };

  /* ================================================================ s04 four tiers */
  SCENES.s04 = {
    build(h) {
      const s = {};
      const ys = [340, 480, 620, 760];
      const tiers = ['Frontier', 'Top', 'Middle', 'Small'];
      const names = ['Claude Fable 5.2', 'Claude Opus 5.5', 'Claude Sonnet 5.5', 'Claude Haiku 5.5'];
      const prices = ['$8 in, $40 out', '$4 in, $20 out', '$2 in, $10 out', '$0.10 in, $0.50 out'];
      const sp = [0.35, 0.45, 0.75, 1];
      s.rows = ys.map((y, i) => {
        const r = {};
        r.card = h.card(900, y, 1560, 110, { shadow: false });
        r.tier = pill(h, 290, y, 220, 60, tiers[i], { size: 30, fill: [C.navy, C.blue, C.blue, C.navy][i] });
        r.name = h.label(names[i], 450, y, { anchor: 'start', size: 34, weight: 700, color: C.ink });
        r.price = h.label(prices[i], 880, y, { anchor: 'start', size: 32, weight: 600, color: C.navy });
        r.track = h.el('rect', { x: 1280, y: y - 14, width: 360, height: 28, rx: 14, fill: C.tint2 });
        r.fill = h.el('rect', { x: 1280, y: y - 14, width: 0, height: 28, rx: 14, fill: C.blue });
        r.glow = halo(h, 900, y, 1580, 124, C.blue);
        r.sp = sp[i];
        return r;
      });
      s.speed = h.label('Speed', 1460, 252, { size: 28, weight: 700, color: C.navy });
      s.arrow = h.arrow(1770, 290, 1770, 830, { w: 10 });
      s.arrLab = h.label('Cheaper, faster', 1690, 880, { size: 26, weight: 700, color: C.navy });
      s.warnT = tile(h, 640, 550, 300, 70, 'Names change', { size: 28, fill: C.tint1 });
      s.warn = h.badge(480, 550, 'warn', 26);
      s.mon = mon(h, 'Note: model names and prices change; check each vendor’s pricing page.');
      return s;
    },
    update(h, s) {
      const L = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]];
      s.rows.forEach((r, i) => {
        const [a, b, c] = L[i];
        h.set(r.card, { o: h.seg(0, 0.2 * i, 0.5) });
        vis(h, r.tier, a, 0, { dx: -20, pl: [[19, 0.1 * i], [20, 0.25 * (3 - i)]] });
        vis(h, r.name, a, 0.3, { out: [15, 0.1 * i] });
        vis(h, r.price, b, 0);
        h.set(r.glow, { o: h.seg(c, 0, 0.4) * (1 - h.seg(c + 1, 0, 0.4)) });
        const fp = i === 3 ? h.seg(12, 0.2, 1.0, 'out') : h.seg(13, 0.3 * (2 - i) + 0.2, 0.9, 'out');
        r.fill.setAttribute('width', 360 * r.sp * fp); h.set(r.fill, { o: fp > 0.01 ? 1 : 0 });
        h.set(r.track, { o: h.seg(i === 3 ? 12 : 13, 0.1, 0.5) });
      });
      vis(h, s.speed, 12, 0.2);
      vis(h, s.arrow, 14, 0.2, { from: 1 }); vis(h, s.arrLab, 14, 0.5);
      vis(h, s.warnT, 16, 0.2, { out: [20, 0] }); vis(h, s.warn, 16, 0.4, { from: 0.4, pl: [[17, 0]], out: [20, 0] });
      vis(h, s.mon, 0, 0);
    }
  };

  /* ================================================================ s05 output costs more */
  SCENES.s05 = {
    build(h) {
      const s = {};
      const P1 = s.P1 = h.group();
      h.card(960, 540, 1200, 400, { parent: P1 });
      h.label('Input tokens', 420, 440, { anchor: 'start', size: 32, weight: 700, parent: P1 });
      h.label('Output tokens', 420, 620, { anchor: 'start', size: 32, weight: 700, parent: P1 });
      s.inB = h.el('rect', { x: 760, y: 415, width: 0, height: 50, rx: 12, fill: C.blue }, P1);
      s.outB = h.el('rect', { x: 760, y: 595, width: 0, height: 50, rx: 12, fill: C.navy }, P1);
      s.glowOut = h.el('rect', { x: 408, y: 575, width: 1000, height: 90, rx: 18, fill: 'none', stroke: C.blue, 'stroke-width': 5 }, P1);
      s.five = pill(h, 1180, 520, 200, 52, '5 times', { fill: C.blue, size: 26, parent: P1 });
      s.think = pill(h, 1060, 696, 250, 52, 'Hidden thinking', { fill: C.tint3, color: C.ink, size: 24, parent: P1 });
      const P2 = s.P2 = h.group();
      s.fig = h.label('0 times', 960, 330, { size: 170, weight: 800, color: C.navy, parent: P2 });
      const mk = (y, lab, w, val, par) => ({
        lab: h.label(lab, 520, y, { anchor: 'end', size: 30, weight: 700, parent: par }),
        bar: h.el('rect', { x: 560, y: y - 28, width: w, height: 56, rx: 14, fill: C.blue }, par),
        val: h.label(val, 560 + w + 20, y, { anchor: 'start', size: 32, weight: 700, color: C.navy, parent: par })
      });
      s.outG = h.group(P2); s.inG = h.group(P2);
      s.o1 = mk(640, 'Frontier output', 1000, '$40', s.outG); s.o2 = mk(760, 'Small output', 12.5, '$0.50', s.outG);
      s.i1 = mk(640, 'Frontier input', 200, '$8', s.inG); s.i2 = mk(760, 'Small input', 2.5, '$0.10', s.inG);
      s.v = [pill(h, 740, 470, 220, 52, 'Anthropic', { fill: C.blue, size: 26, parent: P2 }), pill(h, 1000, 470, 220, 52, 'OpenAI', { fill: C.blue, size: 26, parent: P2 })];
      s.tile = tile(h, 960, 905, 1300, 86, 'The frontier tier costs eighty times the small tier per token.', { size: 32, fill: C.tint1 });
      s.mon = mon(h, 'Note: model prices change; check each vendor’s pricing page.');
      return s;
    },
    update(h, s) {
      h.set(s.P1, { o: h.seg(0, 0, 0.5) * (1 - h.seg(8, 0, 0.45)) });
      h.set(s.glowOut, { o: Math.max(h.seg(1, 0, 0.4) * (1 - h.seg(2, 0, 0.4)), h.seg(7, 0, 0.4)) });
      s.inB.setAttribute('width', 120 * h.seg(2, 0, 0.8, 'out')); s.outB.setAttribute('width', 600 * h.seg(3, 0, 1.0, 'out'));
      vis(h, s.five, 4, 0.3); vis(h, s.think, 5, 0.2, { dy: 20 });
      h.set(s.P2, { o: h.seg(8, 0.5, 0.5) });
      const f = h.seg(10, 0.1, 1.2, 'out');
      s.fig.textContent = Math.round(80 * f) + ' times';
      h.set(s.fig, { o: h.seg(10, 0, 0.3), s: 1 + 0.05 * Math.sin(Math.PI * h.seg(12, 0, 0.9, 'lin')) });
      h.set(s.outG, { o: (1 - h.seg(11, 0.3, 0.5)) * h.seg(8, 0.6, 0.4) });
      s.o1.bar.setAttribute('width', 1000 * h.seg(8, 0.7, 1.0, 'out')); s.o2.bar.setAttribute('width', 12.5 * h.seg(9, 0.2, 0.6, 'out'));
      [s.o1.lab, s.o1.val].forEach(e => h.set(e, { o: h.seg(8, 0.7, 0.5) })); [s.o2.lab, s.o2.val].forEach(e => h.set(e, { o: h.seg(9, 0, 0.5) }));
      h.set(s.inG, { o: h.seg(12, 0.3, 0.5) * (1 - h.seg(14, 0, 0.5)) });
      vis(h, s.v[0], 13, 0.3, { out: [14, 0] }); vis(h, s.v[1], 13, 0.6, { out: [14, 0] });
      vis(h, s.tile, 15, 0.1, { pl: [[16, 0.3]] });
      vis(h, s.mon, 0, 0);
    }
  };

  /* ================================================================ s06 one month, three tiers */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.path = ghost(h, 'M375,540 L1690,540');
      s.dot = h.dotted('M375,540 L1690,540', { w: 5 });
      s.stack = h.group();
      [0, 1, 2, 3].forEach(i => docCard(h, 230 + 12 * i, 520 + 12 * i, 230, 80, i === 3 ? 'Ticket' : '', { size: 24, parent: s.stack }));
      s.stackLab = h.label('10,000 tickets', 250, 650, { size: 30, weight: 700, color: C.navy });
      s.inP = pill(h, 250, 730, 220, 52, '1,500 in', { fill: C.blue, size: 26 });
      s.outP = pill(h, 250, 800, 220, 52, '400 out', { fill: C.blue, size: 26 });
      s.inP2 = pill(h, 250, 730, 220, 52, '15M in', { fill: C.navy, size: 26 });
      s.outP2 = pill(h, 250, 800, 220, 52, '4M out', { fill: C.navy, size: 26 });
      const X = [720, 1120, 1520], names = ['Small tier', 'Top tier', 'Frontier tier'], sc = [0.5, 0.65, 0.85];
      const ins = ['$1.50 in', '$60 in', '$120 in'], outs = ['$2.00 out', '$80 out', '$160 out'], tots = ['$3.50 a month', '$140 a month', '$280 a month'];
      s.st = X.map((x, i) => {
        const o = {};
        o.card = h.group(); h.card(x, 470, 330, 330, { parent: o.card });
        h.bot(x, 420, sc[i], { parent: o.card });
        h.label(names[i], x, 590, { size: 30, weight: 700, color: C.navy, parent: o.card });
        o.in = pill(h, x - 85, 705, 160, 50, ins[i], { fill: C.blue, size: 24 });
        o.out = pill(h, x + 85, 705, 160, 50, outs[i], { fill: C.blue, size: 24 });
        o.tot = pill(h, x, 785, 320, 64, tots[i], { fill: C.navy, size: 30 });
        return o;
      });
      s.marker = h.circle(375, 540, 16, { fill: C.navy });
      s.tile = tile(h, 960, 905, 1400, 80, 'The same month of work costs eighty times more on the frontier tier.', { size: 30, fill: C.tint1 });
      s.warn = h.badge(1775, 785, 'warn', 26);
      s.mon = mon(h, 'Note: model prices change; check each vendor’s pricing page.');
      return s;
    },
    update(h, s) {
      vis(h, s.stack, 0, 0.2, { pl: [[15, 0], [16, 0]] }); vis(h, s.stackLab, 1, 0);
      vis(h, s.inP, 2, 0.2, { out: [6, 0.2], pl: [[3, 0]] }); vis(h, s.outP, 4, 0, { out: [6, 0.2] });
      vis(h, s.inP2, 6, 0.8); vis(h, s.outP2, 6, 0.9);
      vis(h, s.dot, 5, 0, { from: 1 });
      const plan = [[7, 7, 8, 9], [10, 11, 11, 12], [13, 13, 14, 14]];
      s.st.forEach((o, i) => {
        const [a, bi, bo, c] = plan[i];
        vis(h, o.card, a, 0, { dy: 20 });
        vis(h, o.in, bi, 0.5); vis(h, o.out, bo, i === 1 ? 0.5 : 0.2);
        vis(h, o.tot, c, i === 2 ? 0.9 : 0.4, { pl: [[19, 0]] });
      });
      const m1 = h.seg(7, 0, 1.0, 'inOut'), m2 = h.seg(10, 0, 1.0, 'inOut'), m3 = h.seg(13, 0, 1.0, 'inOut');
      h.set(s.marker, { x: 345 * m1 + 400 * m2 + 400 * m3, o: h.seg(7, 0, 0.3) * (1 - h.seg(15, 0, 0.5)) });
      vis(h, s.tile, 17, 0.1, { pl: [[20, 0]] });
      vis(h, s.warn, 18, 0.5, { from: 0.4 });
      vis(h, s.mon, 0, 0);
    }
  };

  /* ================================================================ s07 price per finished task */
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.cardL = h.group(); h.card(520, 560, 780, 460, { parent: s.cardL });
      s.cardR = h.group(); h.card(1400, 560, 780, 460, { parent: s.cardR });
      s.headL = pill(h, 520, 375, 330, 56, 'Cheap model', { fill: C.blue, size: 28 });
      s.headR = pill(h, 1400, 375, 380, 56, 'Expensive model', { fill: C.navy, size: 28 });
      s.tagL = pill(h, 520, 600, 120, 70, '$', { fill: C.tint3, color: C.ink, size: 40 });
      s.tagR = pill(h, 1400, 600, 300, 120, '$$$', { fill: C.navy, size: 56 });
      s.pt = h.label('Per token', 960, 250, { size: 40, weight: 700, color: C.navy });
      s.pc = h.label('Per completed task', 960, 250, { size: 40, weight: 700, color: C.navy });
      s.runs = [710, 636, 562].map((y, i) => tile(h, 520, y, 360, 66, 'Run ' + (i + 1), { size: 28, fill: C.tint2, stroke: C.tint3 }));
      s.fix = tile(h, 520, 467, 360, 104, 'Human fix', { size: 30, fill: C.tint3, stroke: C.blue });
      s.warn1 = h.badge(720, 700, 'warn', 22);
      s.runsLab = h.label('Three runs', 800, 636, { size: 26, weight: 700, color: C.navy });
      s.one = tile(h, 1400, 580, 360, 200, 'One run', { size: 34, fill: C.tint2, stroke: C.blue });
      s.ok1 = h.badge(1598, 482, 'ok', 26);
            s.ringL = h.el('rect', { x: 330, y: 410, width: 380, height: 340, rx: 20, fill: 'none', stroke: C.red, 'stroke-width': 5 });
      s.warn2 = h.badge(700, 420, 'warn', 26);
      s.g1 = docCard(h, 960, 900, 420, 80, 'OpenAI agent guide', { size: 28 });
      s.g2 = docCard(h, 520, 900, 420, 80, 'Anthropic cost guide', { size: 28 });
      s.g3 = docCard(h, 1400, 900, 420, 80, 'OpenAI token help', { size: 28 });
      s.ringR = h.el('rect', { x: 1206, y: 466, width: 388, height: 228, rx: 20, fill: 'none', stroke: C.blue, 'stroke-width': 6 });
      s.ok2 = h.badge(1598, 678, 'ok', 26);
      return s;
    },
    update(h, s) {
      vis(h, s.cardL, 0, 0, { dy: 20 }); vis(h, s.cardR, 0, 0.3, { dy: 20 });
      vis(h, s.headL, 0, 0.5); vis(h, s.headR, 0, 0.8);
      vis(h, s.tagL, 0, 1.0, { out: [2, 0] }); vis(h, s.tagR, 0, 1.3, { out: [6, 0] });
      h.set(s.pt, { o: h.seg(0, 0.5, 0.5) * (1 - h.seg(1, 0, 0.4)) });
      h.set(s.pc, { o: h.seg(1, 0.5, 0.5), s: 1 + 0.05 * Math.sin(Math.PI * h.seg(15, 0, 0.9, 'lin')) });
      s.runs.forEach((r, i) => vis(h, r, i === 0 ? 2 : 3, i === 0 ? 0.3 : 0.4 * (i - 1), { dy: -20, pl: [[5, 0]] }));
      vis(h, s.warn1, 2, 0.9, { from: 0.4 }); vis(h, s.runsLab, 3, 0.8);
      vis(h, s.fix, 4, 0.2, { dy: -20, pl: [[5, 0]] });
      vis(h, s.one, 6, 0.3, { pl: [[12, 0]] }); vis(h, s.ok1, 6, 1.2, { from: 0.4 });
      h.set(s.ringL, { o: h.seg(8, 0, 0.5) * (1 - h.seg(15, 0, 0.5)), s: 1 + 0.03 * Math.sin(Math.PI * h.seg(11, 0, 0.9, 'lin')) });
      vis(h, s.warn2, 9, 0.2, { from: 0.4, out: [15, 0] });
      vis(h, s.g1, 10, 0.2, { out: [13, 0] });
      vis(h, s.g2, 13, 0.5, { pl: [[14, 0]] }); vis(h, s.g3, 13, 0.8, { pl: [[14, 0]] });
      h.set(s.ringR, { o: h.seg(15, 0, 0.5) });
      vis(h, s.ok2, 17, 0, { from: 0.4, pl: [[18, 0]] });
    }
  };

  /* ================================================================ s08 two ways to start */
  SCENES.s08 = {
    build(h) {
      const s = {};
      const cols = [C.tint2, C.tint3, C.blue, C.navy], hs = [80, 150, 220, 290];
      s.bx = (c, i) => c - 210 + 45 + i * 110; s.top = i => 760 - hs[i];
      s.cards = [520, 1400].map(c => { const g = h.group(); h.card(c, 545, 640, 560, { parent: g }); return g; });
      s.stairs = [520, 1400].map(c => hs.map((hh, i) => h.el('rect', { x: c - 210 + i * 110, y: 760 - hh, width: 90, height: hh, rx: 12, fill: cols[i] })));
      s.headL = pill(h, 520, 320, 280, 56, 'Start small', { fill: C.blue, size: 28 });
      s.headR = pill(h, 1400, 320, 300, 56, 'Start strong', { fill: C.navy, size: 28 });
      s.mL = h.bot(s.bx(520, 0), s.top(0) - 60, 0.45); s.mR = h.bot(s.bx(1400, 3), s.top(3) - 60, 0.45);
      s.gap = h.badge(s.bx(520, 0) - 55, s.top(0) - 70, 'warn', 22);
      s.test = h.group(); h.doc(960, 520, 130, 100, { parent: s.test }); h.label('Test set', 960, 600, { size: 28, weight: 700, color: C.navy, parent: s.test });
      s.okL = h.badge(s.bx(520, 1) + 60, s.top(1) - 90, 'ok', 22); s.okR = h.badge(s.bx(1400, 1) + 60, s.top(1) - 90, 'ok', 22);
      s.link = h.dotted('M620,420 C800,380 1120,380 1300,420', { w: 5 });
      s.tagL = pill(h, 520, 400, 260, 50, 'Routine work', { fill: C.tint2, color: C.ink, size: 24 });
      s.tagR = pill(h, 1400, 400, 200, 50, 'Goals', { fill: C.tint2, color: C.ink, size: 24 });
      s.warnR = h.badge(1520, 400, 'warn', 22);
      s.tile = tile(h, 960, 905, 1200, 80, 'Tasks start in the middle tier, goals start at the top.', { size: 32, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      s.cards.forEach((c, i) => vis(h, c, 0, 0.3 * i, { dy: 20, pl: [[18 + i, 0]] }));
      s.stairs.forEach((st, k) => st.forEach((b, i) => h.set(b, { o: h.seg(0, 0.3 * k + 0.1 * i, 0.5) * (0.75 + 0.25 * h.seg(1, 0, 0.5)) })));
      vis(h, s.headL, 2, 0); vis(h, s.headR, 5, 0);
      const l = h.seg(4, 0.4, 0.9);
      h.set(s.mL, { x: (s.bx(520, 1) - s.bx(520, 0)) * l, y: (s.top(1) - s.top(0)) * l, o: h.seg(2, 0.3, 0.5), s: 1 + 0.08 * Math.sin(Math.PI * h.seg(3, 0, 0.9, 'lin')) });
      const r2 = h.seg(6, 0.3, 0.8), r3 = h.seg(7, 0.3, 0.8);
      h.set(s.mR, { x: (s.bx(1400, 2) - s.bx(1400, 3)) * r2 + (s.bx(1400, 1) - s.bx(1400, 2)) * r3, y: (s.top(2) - s.top(3)) * r2 + (s.top(1) - s.top(2)) * r3, o: h.seg(5, 0.3, 0.5) });
      vis(h, s.gap, 4, 0.1, { from: 0.4, out: [4, 1.2] });
      vis(h, s.test, 8, 0.1, { pl: [[9, 0]] });
      vis(h, s.okL, 10, 0, { from: 0.4 }); vis(h, s.okR, 10, 0.2, { from: 0.4 });
      vis(h, s.link, 11, 0, { from: 1 });
      vis(h, s.tagL, 12, 0.2, { pl: [[13, 0]] }); vis(h, s.tagR, 14, 0.2, { pl: [[15, 0]] });
      vis(h, s.warnR, 16, 0.3, { from: 0.4 });
      vis(h, s.tile, 17, 0.2, { pl: [[20, 0]] });
    }
  };

  /* ================================================================ s09 routing by difficulty */
  SCENES.s09 = {
    build(h) {
      const s = {};
      s.stack = h.group();
      [0, 1, 2, 3].forEach(i => docCard(h, 220 + 12 * i, 470 + 12 * i, 210, 70, i === 3 ? 'PDF' : '', { size: 24, accent: i % 2 ? C.tint3 : C.blue, parent: s.stack }));
      s.stackLab = h.label('50,000 PDFs', 240, 590, { size: 30, weight: 700, color: C.navy });
      s.fields = h.group(); [0, 1, 2].forEach(i => h.el('rect', { x: 150 + i * 70, y: 380, width: 56, height: 22, rx: 8, fill: C.tint3 }, s.fields));
      s.night = pill(h, 240, 660, 200, 50, 'Overnight', { fill: C.tint2, color: C.ink, size: 24 });
      s.batch = pill(h, 780, 300, 380, 54, 'Batch halves rates', { fill: C.blue, size: 26 });
      s.small = h.group(); h.bot(660, 470, 0.9, { parent: s.small }); h.label('Small tier', 660, 580, { size: 30, weight: 700, color: C.navy, parent: s.small });
      s.chk = h.group(); h.card(1040, 470, 250, 230, { parent: s.chk });
      [0, 1, 2].forEach(i => { h.el('rect', { x: 975, y: 415 + i * 52, width: 100, height: 14, rx: 7, fill: C.tint2 }, s.chk); h.el('path', { d: `M1100,${422 + i * 52} l10,12 l22,-24`, fill: 'none', stroke: C.green, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s.chk); });
      s.chkLab = h.label('Schema check', 1040, 610, { size: 30, weight: 700, color: C.navy });
      s.chkRing = halo(h, 1040, 470, 270, 250, C.blue);
      s.arch = h.group(); dbIcon(h, 1560, 330, 110, 110, s.arch); h.label('Archive', 1560, 420, { size: 30, weight: 700, color: C.navy, parent: s.arch });
      s.str = h.group(); h.bot(1560, 690, 0.9, { parent: s.str }); h.label('Stronger tier', 1560, 800, { size: 30, weight: 700, color: C.navy, parent: s.str });
      s.d1 = h.dotted('M340,480 L530,480'); s.p1 = ghost(h, 'M340,480 L530,480');
      s.d2 = h.dotted('M770,480 L910,480');
      s.d3 = h.dotted('M1170,440 C1300,440 1320,330 1440,330'); s.p3 = ghost(h, 'M1170,440 C1300,440 1320,330 1440,330');
      s.d4 = h.dotted('M1170,510 C1300,510 1320,690 1440,690', { color: C.blue }); s.p4 = ghost(h, 'M1170,510 C1300,510 1320,690 1440,690');
      s.f1 = [0, 1, 2].map(() => iconDoc(h, 340, 480, 0.9));
      s.f3 = [0, 1, 2, 3].map(() => iconDoc(h, 1170, 440, 0.9));
      s.f4 = [0].map(() => iconDoc(h, 1170, 510, 0.9));
      s.okB = h.badge(1470, 270, 'ok', 22); s.warnB = h.badge(1470, 620, 'warn', 22);
      s.pap = docCard(h, 330, 905, 260, 60, 'FrugalGPT', { size: 26 });
      s.paper = docCard(h, 960, 905, 1400, 90, 'FrugalGPT matched GPT-4 accuracy at up to 98 percent lower cost.', { size: 30 });
      return s;
    },
    update(h, s) {
      vis(h, s.stack, 0, 0.2, { pl: [[1, 0]] }); vis(h, s.stackLab, 2, 0.4);
      vis(h, s.fields, 3, 0.2, { dy: 20 }); vis(h, s.night, 4, 0.2);
      vis(h, s.batch, 5, 0.6, { pl: [[6, 0.3]] });
      vis(h, s.d1, 7, 0, { from: 1 }); vis(h, s.small, 7, 0.1, { pl: [[15, 0], [19, 0]] });
      s.f1.forEach((f, i) => fly(h, f, s.p1, 340, 480, 7, 0.8 + 0.3 * i, 1.0));
      vis(h, s.d2, 8, 0, { from: 1 }); vis(h, s.chk, 8, 0.3, { pl: [[12, 0]] }); vis(h, s.chkLab, 8, 0.6);
      h.set(s.chkRing, { o: h.seg(13, 0, 0.5) });
      vis(h, s.d3, 10, 0, { from: 1 }); vis(h, s.arch, 10, 0.2);
      s.f3.forEach((f, i) => fly(h, f, s.p3, 1170, 440, 10, 0.8 + 0.3 * i, 1.0));
      vis(h, s.okB, 10, 1.8, { from: 0.4 });
      vis(h, s.d4, 11, 0, { from: 1 }); vis(h, s.str, 11, 0.2, { pl: [[16, 0], [20, 0]] });
      s.f4.forEach(f => fly(h, f, s.p4, 1170, 510, 11, 0.9, 1.0));
      vis(h, s.warnB, 11, 1.6, { from: 0.4 });
      vis(h, s.pap, 17, 0.4, { out: [18, 0] }); vis(h, s.paper, 18, 0.5);
    }
  };

  /* ================================================================ s10 where a bigger model stops helping */
  SCENES.s10 = {
    build(h) {
      const s = {};
      const P1 = s.P1 = h.group();
      s.reach = h.el('ellipse', { cx: 840, cy: 580, rx: 300, ry: 210, fill: C.tint1, stroke: C.tint3, 'stroke-width': 5, 'stroke-dasharray': '2 14', 'stroke-linecap': 'round' }, P1);
      s.tasks = [660, 1020].map(x => docCard(h, x, 690, 200, 70, 'Task', { size: 24, parent: P1 }));
      s.ok = [660, 1020].map(x => into(P1, h.badge(x + 90, 655, 'ok', 20)));
      s.bot = h.bot(840, 540, 1.0, { parent: P1 });
      s.people = h.group(P1); h.person(250, 530, 1.1, { parent: s.people }); h.label('758 consultants', 250, 660, { size: 28, weight: 700, color: C.navy, parent: s.people });
      s.paper = docCard(h, 960, 250, 420, 70, 'Field experiment', { size: 28, parent: P1 });
      s.link = h.dotted('M350,540 C450,540 480,560 540,570', { parent: P1 });
      s.out = h.group(P1); docCard(h, 1330, 580, 240, 90, 'New task', { size: 28, parent: s.out });
      h.label('Outside its reach', 1330, 660, { size: 28, weight: 700, color: C.navy, parent: s.out });
      s.stop = into(P1, h.badge(1445, 535, 'stop', 24));
      s.fig = h.label('0%', 1650, 400, { size: 170, weight: 800, color: C.navy, parent: P1 });
      s.figLab = h.label('Less likely correct', 1650, 520, { size: 28, weight: 700, color: C.grey, parent: P1 });
      const P2 = s.P2 = h.group();
      s.set = docCard(h, 960, 460, 360, 110, 'Our test set', { size: 32, parent: P2 });
      s.okSet = into(P2, h.badge(1130, 420, 'ok', 24));
      s.sb = h.group(P2); h.bot(470, 700, 0.8, { parent: s.sb }); h.label('Smaller model', 470, 810, { size: 30, weight: 700, color: C.navy, parent: s.sb });
      s.dl = h.dotted('M840,520 L560,650', { parent: P2 });
      s.bb = h.group(P2); h.bot(1450, 700, 1.1, { parent: s.bb }); h.label('Bigger model', 1450, 830, { size: 30, weight: 700, color: C.navy, parent: s.bb });
      s.dr = h.dotted('M1080,520 L1350,650', { parent: P2 });
      s.okS = into(P2, h.badge(570, 640, 'ok', 26)); s.okB = into(P2, h.badge(1560, 640, 'ok', 26));
      return s;
    },
    update(h, s) {
      h.set(s.P1, { o: h.seg(0, 0, 0.5) * (1 - h.seg(15, 0, 0.45)) });
      vis(h, s.reach, 0, 0.1, { from: 0.95 }); s.tasks.forEach((t, i) => vis(h, t, 0, 0.5 + 0.3 * i));
      s.reach.setAttribute('rx', 300 + 60 * h.seg(13, 0, 0.8));
      vis(h, s.bot, 1, 0.1, { pl: [[2, 0], [11, 0]] });
      vis(h, s.people, 3, 0.3); vis(h, s.paper, 4, 0.2, { pl: [[5, 0]] });
      vis(h, s.link, 5, 0.3, { from: 1, pl: [[6, 0], [12, 0]] });
      s.ok.forEach((b, i) => vis(h, b, 7, 0.3 * i, { from: 0.4 }));
      vis(h, s.out, 8, 0.2, { dx: -80 });
      const f = h.seg(9, 0.2, 1.3, 'out');
      s.fig.textContent = Math.round(19 * f) + '%';
      h.set(s.fig, { o: h.seg(9, 0, 0.3) }); vis(h, s.figLab, 9, 0.5);
      vis(h, s.stop, 10, 0.2, { from: 0.4, pl: [[14, 0]] });
      h.set(s.P2, { o: h.seg(15, 0.5, 0.5) });
      vis(h, s.set, 15, 0.5, { pl: [[20, 0]] }); vis(h, s.sb, 16, 0.2); vis(h, s.dl, 16, 0.3, { from: 1 });
      vis(h, s.okS, 17, 0.2, { from: 0.4 }); vis(h, s.bb, 18, 0.2); vis(h, s.dr, 18, 0.3, { from: 1 });
      vis(h, s.okB, 19, 0.2, { from: 0.4 }); vis(h, s.okSet, 20, 0.2, { from: 0.4 });
    }
  };

  /* ================================================================ s11 summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      const ys = [300, 430, 560, 690, 820];
      const pts = ['Tiers trade capability for price and speed.', 'Frontier output costs eighty times small output.', 'Compare cost per completed task.',
        'Start small or strong, then route down.', 'Smaller is enough when our tests say so.'];
      s.pts = ys.map((y, i) => { const g = h.group(); h.circle(190, y, 32, { fill: C.navy, parent: g }); h.label(String(i + 1), 190, y + 2, { size: 32, weight: 700, color: C.white, parent: g }); docCard(h, 805, y, 1100, 96, pts[i], { size: 34, parent: g }); return g; });
      s.lit = ys.map(y => halo(h, 805, y, 1116, 112, C.blue));
      s.anchor = h.group();
      [0, 1, 2].forEach(i => docCard(h, 1600 + 10 * i, 480 + 10 * i, 190, 66, i === 2 ? 'Ticket' : '', { size: 22, parent: s.anchor }));
      h.label('10,000 tickets', 1610, 590, { size: 26, weight: 700, color: C.navy, parent: s.anchor });
      s.tags = [pill(h, 1560, 680, 150, 46, '$3.50', { fill: C.blue, size: 24 }), pill(h, 1700, 680, 150, 46, '$140', { fill: C.blue, size: 24 })];
      s.q = qmark(h, 1610, 740);
      return s;
    },
    update(h, s) {
      vis(h, s.anchor, 0, 0.3, { pl: [[6, 0]] });
      const L = [1, 2, 4, 7, 9], P = [[], [[3, 0]], [[5, 0]], [[8, 0]], []];
      s.pts.forEach((p, i) => vis(h, p, L[i], 0, { dx: -20, pl: P[i] }));
      s.lit.forEach(g => h.set(g, { o: h.seg(10, 0, 0.5) }));
      s.tags.forEach((t, i) => vis(h, t, 10, 0.4 + 0.3 * i, { out: [11, 0] }));
      vis(h, s.q, 11, 0.3, { pl: [[12, 0]] });
    }
  };
})();
