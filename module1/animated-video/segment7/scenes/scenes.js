/* Segment 7: Instructions and Examples. One SCENES.<id> per scene in script.json.
 * Every action is anchored to a subtitle line with h.seg(lineIndex, offset, duration). Line indexes are 0-based.
 */
(function () {
  const C = GL.C, clamp = GL.clamp, NS = 'http://www.w3.org/2000/svg';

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
  function ap(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.88 : o.from;
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  /* window: 0 before line a, 1 from a until line b, then 0 again (b optional) */
  function win(h, a, b, d) {
    d = d || 0.45;
    return h.seg(a, 0, d) * (b === undefined || b === null ? 1 : 1 - h.seg(b, 0, d));
  }
  function ring(h, cx, cy, w, hh, o = {}) {
    return h.card(cx, cy, w, hh, { fill: 'none', stroke: o.color || C.blue, sw: o.sw || 5, shadow: false, r: o.r === undefined ? 26 : o.r });
  }
  function qmark(h, cx, cy, r = 32) {
    const g = h.group();
    h.circle(cx, cy, r, { fill: C.navy, parent: g });
    h.label('?', cx, cy + 1, { size: r * 1.3, weight: 700, color: C.white, parent: g });
    return g;
  }
  function textBars(h, cx, cy, w, n, parent, col) {
    const g = parent || h.group();
    for (let k = 0; k < n; k++)
      h.el('rect', { x: cx - w / 2, y: cy + k * 26, width: w * (k % 3 === 2 ? 0.6 : 1), height: 12, rx: 6, fill: col || C.tint3 }, g);
    return g;
  }
  function dashed(h, cx, cy, w, hh, col, parent) {
    return h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: 16, fill: 'none', stroke: col || C.tint3, 'stroke-width': 3, 'stroke-dasharray': '10 9' }, parent);
  }
  function tspans(h, x, y, parts, size, parent) {
    const t = h.el('text', { x, y, 'text-anchor': 'start', 'dominant-baseline': 'central', 'font-family': 'Montserrat, Arial, sans-serif',
      'font-size': size, 'font-weight': 600, fill: C.ink }, parent);
    t.style.whiteSpace = 'pre';
    const sp = parts.map(p => { const s = document.createElementNS(NS, 'tspan'); s.textContent = p[0]; s.setAttribute('fill', p[1]); t.appendChild(s); return s; });
    return { t, sp };
  }

  /* ------------------------------------------------------------------ 1. cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.bot = h.bot(300, 330, 1.2);
      s.botLab = h.label('Shipment agent', 300, 470, { size: 28, weight: 700, color: C.navy });
      s.boxPill = pill(h, 900, 250, 300, 50, 'One-line prompt', { size: 24, fill: C.blue });
      s.box = tile(h, 900, 330, 640, 110, 'You are a helpful assistant.', { size: 34, fill: C.white, stroke: C.tint3, sw: 3 });
      s.arr = h.arrow(580, 330, 392, 330, { w: 10 });
      s.warn = h.badge(1215, 285, 'warn', 24);
      s.helpRing = h.el('rect', { x: 780, y: 304, width: 150, height: 52, rx: 26, fill: 'none', stroke: C.red, 'stroke-width': 3, 'stroke-dasharray': '8 7' });
      s.person = h.person(1560, 320, 1.1);
      s.perLab = h.label('Customer', 1560, 440, { size: 26, weight: 700, color: C.navy });
      s.ask = tile(h, 1560, 505, 380, 64, 'Where is my pallet?', { size: 26, fill: C.tint1, shadow: false });
      s.slot = h.group();
      dashed(h, 900, 440, 520, 56, C.tint3, s.slot);
      h.label('Stop line', 900, 441, { size: 24, weight: 600, color: C.grey, parent: s.slot });
      s.slotRing = ring(h, 900, 440, 540, 70, { r: 20, sw: 4 });
      s.links = [380, 960, 1540].map(x => h.dotted(`M900,476 C900,540 ${x},520 ${x},596`, { w: 6 }));
      s.bub = [380, 960, 1540].map(x => h.group());
      h.card(380, 700, 420, 200, { parent: s.bub[0] });
      textBars(h, 380, 640, 340, 5, s.bub[0]);
      h.card(960, 700, 420, 200, { parent: s.bub[1] });
      h.label('In transit.', 960, 700, { size: 38, weight: 700, color: C.navy, parent: s.bub[1] });
      h.card(1540, 700, 420, 200, { parent: s.bub[2] });
      textBars(h, 1540, 640, 340, 3, s.bub[2]);
      h.label('Customs law', 1540, 756, { size: 30, weight: 700, color: C.navy, parent: s.bub[2] });
      s.drift = h.label('Drifting replies', 960, 845, { size: 32, weight: 700, color: C.navy });
      s.q = h.group();
      h.card(960, 940, 1240, 84, { fill: C.tint1, stroke: C.tint3, parent: s.q });
      s.qText = h.label('What do we need to tell an agent, and how?', 960, 941, { size: 36, weight: 700, color: C.navy, parent: s.q });
      s.qRing = ring(h, 1095, 940, 140, 60, { r: 24, sw: 4 });
      s.mark = qmark(h, 372, 262, 30);
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.7, { from: 0.7, dy: 20 }); ap(h, s.botLab, 0, 0.4, 0.5);
      ap(h, s.boxPill, 1, 0.9, 0.5); ap(h, s.box, 1, 0, 0.7, { dx: 40 });
      ap(h, s.arr, 1, 0.6, 0.5, { from: 1, dx: 20 });
      ap(h, s.person, 2, 0, 0.6, { from: 0.7, dy: 20 }); ap(h, s.perLab, 2, 0.3, 0.5); ap(h, s.ask, 2, 0.9, 0.6, { dy: 14 });
      const swayAmt = h.seg(9, 0, 0.6);
      s.bub.forEach((b, i) => {
        const p = h.seg(3 + i, 0, 0.7, 'out');
        const sway = h.breathe(2.6 + 0.5 * i, 7, 0.3 * i) * swayAmt;
        const dim = 1 - 0.55 * h.seg(16, 0, 0.6);
        h.set(b, { o: p * dim, s: 0.8 + 0.2 * p, y: -110 * (1 - p) + sway });
      });
      ap(h, s.drift, 6, 0, 0.5);
      s.links.forEach((l, i) => ap(h, l, 7, 0.2 + 0.3 * i, 0.5, { from: 1 }));
      ap(h, s.mark, 8, 0, 0.5, { from: 0.4 });
      ap(h, s.warn, 10, 0.3, 0.5, { from: 0.4 });
      h.set(s.helpRing, { o: win(h, 11, 12) });
      ap(h, s.slot, 12, 0.6, 0.6);
      h.set(s.slotRing, { o: win(h, 13, 14) });
      ap(h, s.q, 14, 0, 0.7, { dy: 16 });
      h.set(s.qRing, { o: win(h, 15, 16) });
    }
  };

  /* ------------------------------------------------------------------ 2. agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const Y = [310, 460, 610, 760, 910];
      s.line = h.dotted('M150,330 L150,890', { w: 6 });
      s.numOff = Y.map((y, i) => { const g = h.group(); h.circle(150, y, 34, { fill: C.tint2, parent: g }); h.label(String(i + 1), 150, y + 1, { size: 32, weight: 700, color: C.grey, parent: g }); return g; });
      s.numOn = Y.map((y, i) => { const g = h.group(); h.circle(150, y, 34, { fill: C.navy, parent: g }); h.label(String(i + 1), 150, y + 1, { size: 32, weight: 700, color: C.white, parent: g }); return g; });
      const txt = ['Define', 'What a system prompt holds', 'Instructions with the reason behind each', 'Three to five examples for the edges', 'When the prompt is the wrong fix'];
      s.chips = Y.map((y, i) => {
        const g = h.group();
        h.card(880, y, 1300, 110, { parent: g });
        h.label(txt[i], 270, y, { anchor: 'start', size: 34, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.pills = [['System prompt', 640, 270], ['Instructions', 940, 250], ['Examples', 1190, 200]].map(p => pill(h, p[1], Y[0], p[2], 58, p[0], { size: 26, fill: C.blue }));
      s.rings = Y.map(y => ring(h, 880, y, 1316, 124, { r: 28 }));
      s.bot = h.bot(1690, 560, 0.85);
      s.botLab = h.label('Shipment agent', 1690, 665, { size: 24, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      ap(h, s.line, 1, 0, 0.6, { from: 1 });
      const first = [2, 4, 6, 7, 8];
      s.numOff.forEach((n, i) => { const p = ap(h, n, 0, 0.2 + 0.25 * i, 0.5, { from: 0.6 }); h.set(n, { o: p * (1 - h.seg(first[i], 0, 0.3)), s: 0.6 + 0.4 * p }); });
      s.chips.forEach((c, i) => { ap(h, c, first[i], 0, 0.6, { dy: 18 }); ap(h, s.numOn[i], first[i], 0.4, 0.4, { from: 0.7 }); });
      s.pills.forEach((p, i) => ap(h, p, 3, 0.2 + 0.7 * i, 0.5, { dy: 10 }));
      const rw = [[3, 4], [5, 6], null, null, [9, 10]];
      s.rings.forEach((r, i) => {
        const base = rw[i] ? win(h, rw[i][0], rw[i][1]) : 0;
        h.set(r, { o: Math.max(base, h.seg(11, 0, 0.6)) });
      });
      ap(h, s.bot, 10, 0, 0.6, { from: 0.7, dy: 16 }); ap(h, s.botLab, 10, 0.4, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 3. definition */
  SCENES.s03 = {
    build(h) {
      const s = {};
      s.bot = h.bot(260, 400, 1.1);
      s.botLab = h.label('Shipment agent', 260, 505, { size: 24, weight: 700, color: C.navy });
      s.doc = h.doc(480, 400, 150, 110);
      s.loop = h.dotted('M360,400 a120,85 0 1,1 240,0 a120,85 0 1,1 -240,0', { w: 5 });
      s.every = h.label('Every call', 480, 505, { size: 24, weight: 600, color: C.grey });
      s.pill1 = pill(h, 340, 640, 320, 64, 'System prompt', { size: 28 });
      s.def1 = h.label('Standing instructions', 340, 725, { size: 28, weight: 600, color: C.grey });
      s.link2 = h.dotted('M560,400 L738,400', { w: 6 });
      s.link3 = h.dotted('M480,340 C480,230 1580,230 1580,292', { w: 6 });
      s.card = h.group();
      h.card(960, 400, 440, 170, { parent: s.card });
      h.label('Reply in plain prose,', 960, 360, { size: 30, weight: 700, color: C.navy, parent: s.card });
      s.glow = h.card(960, 435, 400, 52, { fill: C.tint2, stroke: C.tint2, shadow: false, r: 14 });
      s.reason = h.label('because it lands in an email', 960, 436, { size: 26, weight: 600, color: C.navy });
      s.pill2 = pill(h, 960, 640, 300, 64, 'Instructions', { size: 28 });
      s.def2 = h.label('Direction with reason', 960, 725, { size: 28, weight: 600, color: C.grey });
      s.qtile = tile(h, 1580, 330, 360, 70, 'Customer question', { size: 26, fill: C.tint1 });
      s.arrow = h.arrow(1580, 372, 1580, 452, { w: 8 });
      s.rtile = tile(h, 1580, 490, 360, 70, 'Careful reply', { size: 26, fill: C.white });
      s.pill3 = pill(h, 1580, 640, 260, 64, 'Examples', { size: 28 });
      s.def3 = h.label('Worked cases', 1580, 725, { size: 28, weight: 600, color: C.grey });
      s.w2 = h.badge(1172, 332, 'warn', 24);
      s.w3 = h.badge(1766, 492, 'warn', 24);
      s.q = qmark(h, 1270, 560, 32);
      s.allRing = ring(h, 960, 640, 1380, 90, { r: 40, sw: 4 });
      s.r1 = ring(h, 340, 640, 350, 84, { r: 38, sw: 4 });
      s.r2 = ring(h, 960, 640, 330, 84, { r: 38, sw: 4 });
      s.r3 = ring(h, 1580, 640, 290, 84, { r: 38, sw: 4 });
      s.colRing = ring(h, 330, 530, 480, 480, { r: 30, sw: 4 });
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7, dy: 20 }); ap(h, s.botLab, 0, 0.4, 0.5);
      ap(h, s.doc, 1, 0, 0.6, { dx: -20 });
      ap(h, s.loop, 2, 0.3, 0.6, { from: 1 }); ap(h, s.every, 2, 0.5, 0.5);
      ap(h, s.pill1, 3, 0.6, 0.5, { dy: 12 });
      ap(h, s.def1, 4, 0.4, 0.5);
      ap(h, s.link2, 5, 0, 0.5, { from: 1 }); ap(h, s.link3, 5, 0.4, 0.5, { from: 1 });
      ap(h, s.card, 6, 0.3, 0.6, { dy: 16 }); ap(h, s.pill2, 6, 0.9, 0.5, { dy: 12 });
      ap(h, s.def2, 7, 0.3, 0.5);
      const g = win(h, 8, null, 0.5);
      const pulse = 1 + 0.05 * (h.seg(9, 0, 0.3) * (1 - h.seg(9, 0.4, 0.3)) + h.seg(10, 0, 0.3) * (1 - h.seg(10, 0.4, 0.3)));
      h.set(s.glow, { o: g, s: pulse }); h.set(s.reason, { o: g, s: pulse });
      ap(h, s.qtile, 11, 0.3, 0.6, { dy: -14 }); ap(h, s.pill3, 11, 1.0, 0.5, { dy: 12 });
      ap(h, s.arrow, 12, 0, 0.5, { from: 1, dy: -10 }); ap(h, s.rtile, 12, 0.5, 0.6, { dy: -14 }); ap(h, s.def3, 12, 1.2, 0.5);
      h.set(s.allRing, { o: win(h, 14, 15) });
      h.set(s.r1, { o: win(h, 15, 16) }); h.set(s.r2, { o: win(h, 16, 17) }); h.set(s.r3, { o: win(h, 17, 18) });
      ap(h, s.q, 18, 0.6, 0.5, { from: 0.4 });
      h.set(s.q, { o: h.seg(18, 0.6, 0.5) * (1 - h.seg(19, 0, 0.4)) });
      ap(h, s.w2, 19, 0.5, 0.4, { from: 0.4 });
      ap(h, s.w3, 20, 0.6, 0.4, { from: 0.4 });
      h.set(s.colRing, { o: win(h, 21) });
    }
  };

  /* ------------------------------------------------------------------ 4. excerpt */
  SCENES.s04 = {
    build(h) {
      const s = {};
      s.panel = h.group();
      h.card(580, 545, 960, 640, { parent: s.panel });
      s.tab = pill(h, 300, 222, 300, 50, 'System prompt', { size: 24 });
      const Y = k => 296 + 56 * k;
      const bands = [[0, 1], [1, 4], [5, 1], [6, 4]];
      s.bands = bands.map(b => { const g = h.group(); h.card(580, Y(b[0]) + (b[1] - 1) * 28, 920, b[1] * 56 - 6, { fill: C.tint1, stroke: C.tint2, shadow: false, r: 14, parent: g }); return g; });
      s.bandRings = bands.map(b => ring(h, 580, Y(b[0]) + (b[1] - 1) * 28, 930, b[1] * 56, { r: 16, sw: 4 }));
      s.outlines = bands.map(b => h.card(580, Y(b[0]) + (b[1] - 1) * 28, 940, b[1] * 56 + 6, { fill: 'none', stroke: C.blue, sw: 3, shadow: false, r: 16 }));
      s.allRing = ring(h, 580, 545, 990, 600, { r: 26, sw: 4 });
      s.tags = []; s.fills = [];
      const mk = (k, parts) => { const g = h.group(); const o = tspans(h, 140, Y(k), parts, 23, g); s.tags.push(o.sp.filter((x, i) => parts[i][2] === 'tag')); return { g, o }; };
      const L = [];
      L[0] = mk(0, [['<role>', C.grey, 'tag'], ['You are the shipment agent for a freight team.', C.ink, 'c'], ['</role>', C.grey, 'tag']]);
      L[1] = mk(1, [['<rules>', C.grey, 'tag']]);
      L[2] = mk(2, [['    Write in plain prose, because replies go in emails.', C.ink, 'c']]);
      L[3] = mk(3, [['    Quote only dates the tracking system returns.', C.ink, 'c']]);
      L[4] = mk(4, [['</rules>', C.grey, 'tag']]);
      L[5] = mk(5, [['<tools>', C.grey, 'tag'], ['Call ', C.ink, 'c'], ['track_shipment', C.ink, 'tool'], [' before any status answer.', C.ink, 'c'], ['</tools>', C.grey, 'tag']]);
      L[6] = mk(6, [['<stop>', C.grey, 'tag']]);
      L[7] = mk(7, [['    Stop once the customer has a date and a next step.', C.ink, 'c']]);
      L[8] = mk(8, [['    Hand back any claim for damaged goods.', C.ink, 'c']]);
      L[9] = mk(9, [['</stop>', C.grey, 'tag']]);
      s.L = L;
      s.toolSpan = L[5].o.sp[2];
      s.tagSpans = []; L.forEach((l, k) => l.o.sp.forEach((sp, i) => { if (/^<\/?\w+>$/.test(sp.textContent)) s.tagSpans.push(sp); }));
      s.handRing = ring(h, 700, Y(8), 700, 46, { r: 14, sw: 3 });
      s.callouts = [['Role', 290], ['Rules', 430], ['Tool guidance', 575], ['Stop rules', 710]].map(c => {
        const g = h.group();
        h.dotted(`M1048,${c[1]} L1250,${c[1]}`, { w: 6, parent: g });
        pill(h, 1430, c[1], 300, 60, c[0], { size: 28, parent: g });
        return g;
      });
      s.callRing = ring(h, 1430, 500, 330, 520, { r: 30, sw: 4 });
      s.userLab = pill(h, 1500, 850, 250, 46, 'User message', { size: 22, fill: C.blue });
      s.userCard = h.group();
      h.card(1500, 925, 520, 90, { parent: s.userCard });
      s.m1 = h.label('Where is my pallet?', 1500, 926, { size: 28, weight: 600, color: C.ink });
      s.m2 = h.label('Can we change the address?', 1500, 926, { size: 28, weight: 600, color: C.ink });
      s.sysPill = pill(h, 800, 222, 270, 50, 'System field', { size: 22, fill: C.blue });
      s.insPill = pill(h, 800, 222, 270, 50, 'Instructions field', { size: 22, fill: C.blue });
      s.sep = h.dotted('M1150,800 L1150,1000', { w: 6 });
      s.panelOutline = h.card(580, 545, 972, 652, { fill: 'none', stroke: C.navy, sw: 6, shadow: false, r: 28 });
      return s;
    },
    update(h, s) {
      ap(h, s.panel, 0, 0, 0.7, { from: 0.94 }); ap(h, s.tab, 0, 0.4, 0.5);
      s.bands.forEach((b, i) => ap(h, b, 1, 0.15 * i, 0.5, { from: 0.96 }));
      const gl = [[0], [1, 2, 3, 4], [5], [6, 7, 8, 9]], gl0 = [2, 3, 4, 7];
      gl.forEach((ks, g) => ks.forEach((k, j) => ap(h, s.L[k].g, gl0[g], 0.2 + 0.15 * j, 0.5, { dx: -14, from: 1 })));
      s.callouts.forEach((c, i) => ap(h, c, gl0[i], 0.5, 0.5, { dx: 20 }));
      const t = [win(h, 2, 3), win(h, 3, 4), win(h, 6, 7), win(h, 8, 9)];
      const all = Math.max(win(h, 9, 11), win(h, 12, 13));
      s.bandRings.forEach((r, i) => h.set(r, { o: i === 3 ? Math.max(t[3] * 0, 0) : t[i] }));
      h.set(s.handRing, { o: win(h, 8, 9) });
      h.set(s.allRing, { o: win(h, 9, 11) });
      s.outlines.forEach(o => h.set(o, { o: win(h, 12, 13) }));
      h.set(s.callRing, { o: win(h, 9, 11) });
      s.toolSpan.setAttribute('fill', h.seg(5, 0, 0.3) > 0.5 ? C.blue : C.ink);
      const tb = h.seg(11, 0, 0.4) > 0.5;
      s.tagSpans.forEach(sp => { sp.setAttribute('fill', tb ? C.blue : C.grey); sp.setAttribute('font-weight', tb ? 800 : 600); });
      ap(h, s.userLab, 13, 0.4, 0.5); ap(h, s.userCard, 13, 0.6, 0.6, { dy: 14 });
      const m1 = 1 - h.seg(18, 0, 0.3), m2 = h.seg(18, 0.4, 0.4);
      h.set(s.m1, { o: h.seg(13, 1.0, 0.5) * m1 }); h.set(s.m2, { o: m2 });
      const a = h.seg(14, 0, 0.5), b = h.seg(15, 0, 0.5);
      h.set(s.sysPill, { o: a * (1 - h.seg(15, 0, 0.3)) });
      h.set(s.insPill, { o: h.seg(15, 0.35, 0.4) });
      ap(h, s.sep, 16, 0.2, 0.6, { from: 1 });
      h.set(s.panelOutline, { o: h.seg(19, 0.3, 0.6) });
    }
  };

  /* ------------------------------------------------------------------ 5. comparison: instructions with reasons */
  SCENES.s05 = {
    build(h) {
      const s = {};
      s.email = h.doc(960, 320, 200, 130);
      s.emLab = h.label('Customer email', 960, 408, { size: 24, weight: 600, color: C.grey });
      s.stars = h.label('* * *', 960, 345, { size: 38, weight: 700, color: C.ink });
      s.emWarn = h.badge(1062, 262, 'warn', 22);
      s.left = h.group();
      h.card(520, 640, 780, 300, { parent: s.left });
      pill(h, 520, 520, 200, 56, 'Weak', { size: 26, fill: C.grey, parent: s.left });
      s.weak = h.label('Do not use markdown.', 520, 640, { size: 40, weight: 700, color: C.ink });
      s.under = h.el('rect', { x: 520, y: 668, width: 238, height: 6, rx: 3, fill: C.red });
      s.redRing = ring(h, 520, 640, 800, 320, { color: C.red, r: 28 });
      s.right = h.group();
      h.card(1400, 640, 780, 300, { parent: s.right });
      pill(h, 1400, 520, 200, 56, 'Strong', { size: 26, parent: s.right });
      s.s1 = h.label('Write in plain prose paragraphs,', 1400, 610, { size: 34, weight: 700, color: C.ink });
      s.glow = h.card(1400, 676, 720, 56, { fill: C.tint2, stroke: C.tint2, shadow: false, r: 14 });
      s.s2 = h.label('because the reply goes into a customer email.', 1400, 677, { size: 26, weight: 600, color: C.navy });
      s.rpill = pill(h, 1400, 752, 240, 44, 'Reason added', { size: 22, fill: C.blue });
      s.join = h.line('M910,640 L1010,640', { w: 6, color: C.tint3 });
      s.q = qmark(h, 1752, 508, 30);
      s.ringR = ring(h, 1400, 640, 800, 320, { r: 28 });
      s.chips = [['Headings', 1250], ['Bullet lists', 1560]].map(c => pill(h, c[1], 880, 250, 56, c[0], { size: 24, fill: C.tint2, color: C.navy }));
      s.ticks = [1250, 1560].map((x, i) => h.badge(x + 118, 856, 'ok', 18));
      s.tag = pill(h, 1400, 965, 340, 48, 'Anthropic guidance', { size: 22, fill: C.tint2, color: C.navy });
      s.bothRing = ring(h, 960, 640, 1640, 336, { r: 34, sw: 4 });
      return s;
    },
    update(h, s) {
      const dim = 1 - 0.4 * h.seg(6, 0, 0.6) - 0.3 * h.seg(15, 0, 0.6);
      const lp = h.seg(0, 0, 0.6, 'out');
      h.set(s.left, { o: lp * dim, s: 0.9 + 0.1 * lp });
      ap(h, s.email, 1, 0, 0.6, { dy: -14 }); ap(h, s.emLab, 1, 0.4, 0.5);
      ap(h, s.stars, 2, 0.3, 0.5); ap(h, s.emWarn, 2, 1.0, 0.4, { from: 0.4 });
      h.set(s.weak, { o: h.seg(3, 0.5, 0.6) * dim });
      h.set(s.under, { o: h.seg(4, 0, 0.5) * dim });
      h.set(s.redRing, { o: h.seg(5, 0.2, 0.5) * (1 - h.seg(7, 0, 0.5)) });
      const rp = h.seg(7, 0.2, 0.6, 'out');
      h.set(s.right, { o: rp, s: 0.9 + 0.1 * rp });
      h.set(s.s1, { o: h.seg(7, 0.9, 0.6) });
      const gl = h.seg(8, 0.1, 0.6);
      h.set(s.s2, { o: gl }); h.set(s.glow, { o: gl });
      h.set(s.join, { o: h.seg(9, 0, 0.5) }); h.draw(s.join, h.seg(9, 0, 0.5));
      h.set(s.bothRing, { o: win(h, 9, 10) });
      ap(h, s.rpill, 10, 0.4, 0.5, { dy: 8 });
      ap(h, s.q, 11, 0.2, 0.5, { from: 0.4 });
      h.set(s.q, { o: h.seg(11, 0.2, 0.5) * (1 - h.seg(12, 0, 0.4)) });
      h.set(s.ringR, { o: win(h, 12, 13) });
      s.chips.forEach((c, i) => ap(h, c, 13, 0.6 + 0.8 * i, 0.5, { dy: 10 }));
      s.ticks.forEach((t, i) => ap(h, t, 14, 0.3 + 0.6 * i, 0.4, { from: 0.4 }));
      ap(h, s.tag, 17, 0.6, 0.5);
      h.set(s.glow, { o: gl * (0.8 + 0.2 * h.seg(18, 0, 0.4)) });
    }
  };

  /* ------------------------------------------------------------------ 6. comparison: literal following */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.lit = pill(h, 960, 300, 340, 56, 'Literal following', { size: 26, fill: C.blue });
      const side = (cx, head, req, resLab, resKind) => {
        const o = {};
        o.g = h.group();
        h.card(cx, 660, 780, 440, { parent: o.g });
        pill(h, cx, 470, 220, 54, head, { size: 26, parent: o.g });
        o.req = tile(h, cx, 550, 600, 66, req, { size: 30, fill: C.tint1, shadow: false });
        o.doc = h.doc(cx - 260, 740, 130, 100);
        o.docLab = h.label('Function', cx - 260, 815, { size: 22, weight: 600, color: C.grey });
        o.bot = h.bot(cx, 735, 0.9);
        o.res = h.group();
        h.doc(cx + 260, 740, 130, 100, { parent: o.res, accent: resKind === 'edit' ? C.green : C.blue });
        h.label(resLab, cx + 260, 815, { size: 22, weight: 600, color: C.grey, parent: o.res });
        return o;
      };
      s.L = side(520, 'Suggest', 'Can you suggest changes?', 'Suggestions', 'list');
      s.R = side(1400, 'Change', 'Change this function.', 'Edited function', 'edit');
      s.uncLab = h.label('Unchanged', 260, 855, { size: 22, weight: 700, color: C.navy });
      s.lWarn = h.badge(840, 700, 'warn', 22);
      s.rOk = h.badge(1720, 700, 'ok', 22);
      s.q = qmark(h, 850, 480, 30);
      s.ringReq = ring(h, 520, 550, 620, 84, { r: 24, sw: 4 });
      s.ringL = ring(h, 520, 660, 800, 460, { r: 30 });
      s.ringR = ring(h, 1400, 660, 800, 460, { r: 30 });
      s.ul1 = h.el('rect', { x: 446, y: 568, width: 124, height: 5, rx: 2.5, fill: C.navy });
      s.ul2 = h.el('rect', { x: 1234, y: 568, width: 120, height: 5, rx: 2.5, fill: C.navy });
      s.botRing = [520, 1400].map(x => ring(h, x, 735, 150, 170, { r: 30, sw: 4 }));
      s.person = h.person(960, 925, 0.55);
      s.perLab = h.label('Reviewer', 960, 995, { size: 22, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      const L = s.L, R = s.R;
      ap(h, L.g, 0, 0, 0.6, { dy: 18 }); ap(h, L.doc, 0, 0.6, 0.5); ap(h, L.docLab, 0, 0.8, 0.4); ap(h, L.bot, 0, 1.0, 0.5, { from: 0.7 });
      ap(h, L.req, 1, 0, 0.6, { dy: -10 });
      const rp = ap(h, L.res, 2, 0, 0.8, { from: 0.8, dx: -120 });
      ap(h, s.uncLab, 3, 0.3, 0.5);
      ap(h, s.lWarn, 4, 0.4, 0.4, { from: 0.4 });
      ap(h, s.q, 5, 0.1, 0.4, { from: 0.4 });
      h.set(s.q, { o: h.seg(5, 0.1, 0.4) * (1 - h.seg(6, 0, 0.4)) });
      h.set(s.ringReq, { o: win(h, 6, 8) });
      h.set(s.ul1, { o: h.seg(7, 0.3, 0.5) });
      ap(h, s.lit, 8, 0.2, 0.6);
      // the verb lights
      // right card
      ap(h, R.g, 10, 0, 0.6, { dy: 18 }); ap(h, R.doc, 10, 0.4, 0.5); ap(h, R.docLab, 10, 0.5, 0.4); ap(h, R.bot, 10, 0.6, 0.5, { from: 0.7 });
      ap(h, R.req, 10, 1.0, 0.6, { dy: -10 });
      ap(h, R.res, 11, 0, 0.8, { from: 0.8, dx: -120 });
      ap(h, s.rOk, 12, 0.3, 0.4, { from: 0.4 });
      h.set(s.ringL, { o: Math.max(win(h, 13, 14), win(h, 19, 20), win(h, 21, 22)) });
      h.set(s.ringR, { o: Math.max(win(h, 13, 14), win(h, 18, 19), win(h, 21, 22)) });
      h.set(s.ul2, { o: h.seg(15, 0.3, 0.5) });
      s.botRing.forEach(r => h.set(r, { o: win(h, 16, 18) }));
      ap(h, s.person, 20, 0.2, 0.5, { from: 0.7 }); ap(h, s.perLab, 20, 0.5, 0.4);
    }
  };

  /* ------------------------------------------------------------------ 7. process: examples */
  SCENES.s07 = {
    build(h) {
      const s = {};
      const Y = [360, 520, 680];
      s.bot = h.bot(960, 520, 1.4);
      s.botLab = h.label('Review agent', 960, 650, { size: 28, weight: 700, color: C.navy });
      s.warn = h.badge(1045, 430, 'warn', 26);
      s.fn = h.group();
      h.doc(960, 800, 220, 110, { parent: s.fn });
      h.label('Ignores failures', 960, 880, { size: 24, weight: 600, color: C.grey, parent: s.fn });
      s.pillEx = pill(h, 330, 250, 300, 52, 'Three examples', { size: 26 });
      s.slots = Y.map(y => { const g = h.group(); dashed(h, 330, y, 300, 130, C.tint3, g); return g; });
      s.docs = Y.map(y => h.doc(330, y, 260, 110));
      s.tags = [['No error handling', 600, 360, 270], ['Clean change', 600, 520, 270], ['Looks wrong, is right', 620, 680, 310]].map(t => pill(h, t[1], t[2], t[3], 46, t[0], { size: 22, fill: C.tint2, color: C.navy }));
      s.pill35 = pill(h, 330, 790, 270, 50, 'Three to five', { size: 24, fill: C.blue });
      s.pillEdge = pill(h, 330, 870, 250, 50, 'Edge cases', { size: 24, fill: C.blue });
      s.q = qmark(h, 520, 230, 28);
      s.ring3 = ring(h, 330, 680, 330, 150, { r: 22, sw: 4 });
      s.ok3 = h.badge(450, 640, 'ok', 20);
      s.paths = Y.map(y => h.dotted(`M${y === 680 ? 795 : 755},${y} C860,${y} 840,500 885,507`, { w: 5 }));
      s.stale = Y.map(y => h.badge(450, y - 44, 'warn', 20));
      s.yellow = Y.map(y => h.card(330, y, 270, 120, { fill: C.yellow, stroke: C.yellow, shadow: false, r: 14 }));
      s.stack = h.group();
      [0, 1, 2].forEach(k => h.doc(1500 + k * 16, 340 + k * 16, 150, 100, { parent: s.stack }));
      s.stackLab = h.label('Test set', 1540, 455, { size: 26, weight: 700, color: C.navy });
      s.mpath = h.el('path', { d: 'M1440,380 C1300,380 1200,480 1030,520', fill: 'none', stroke: 'none' });
      s.dot = h.circle(1440, 380, 14, { fill: C.navy });
      s.prLab = h.label('Pass rate', 1540, 530, { size: 26, weight: 700, color: C.navy });
      s.beforeL = h.label('Before', 1465, 580, { anchor: 'end', size: 22, weight: 600, color: C.grey });
      s.afterL = h.label('After', 1465, 640, { anchor: 'end', size: 22, weight: 600, color: C.grey });
      s.bBefore = h.el('rect', { x: 1485, y: 562, width: 0, height: 36, rx: 10, fill: C.tint3 });
      s.bAfter = h.el('rect', { x: 1485, y: 622, width: 0, height: 36, rx: 10, fill: C.blue });
      s.arrM = h.arrow(1590, 680, 1590, 735, { w: 8 });
      s.merge = pill(h, 1590, 780, 240, 64, 'Merge', { size: 30 });
      s.mergeOk = h.badge(1730, 780, 'ok', 24);
      s.ret = h.dotted('M845,652 C820,745 650,775 490,748', { w: 6, color: C.blue });
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7, dy: 20 }); ap(h, s.botLab, 0, 0.5, 0.5);
      const wb = Math.max(win(h, 1, 3), h.seg(20, 0, 0.5));
      h.set(s.warn, { o: wb, s: 0.5 + 0.5 * wb });
      h.set(s.fn, { o: win(h, 2, 3) * 1 });
      ap(h, s.pillEx, 4, 0.4, 0.5);
      const slotO = h.seg(4, 0.6, 0.5) * (1 - h.seg(5, 0.5, 0.5));
      s.slots.forEach((g, i) => h.set(g, { o: slotO }));
      s.docs.forEach((d, i) => ap(h, d, 5, 0.5 + 0.5 * i, 0.5, { dx: -20 }));
      ap(h, s.pill35, 6, 0.5, 0.5);
      h.set(s.q, { o: h.seg(7, 0, 0.4) * (1 - h.seg(8, 0, 0.4)), s: 0.5 + 0.5 * h.seg(7, 0, 0.4) });
      ap(h, s.pillEdge, 8, 0.3, 0.5);
      ap(h, s.tags[0], 9, 0.3, 0.5, { dx: -14 }); ap(h, s.tags[1], 9, 1.9, 0.5, { dx: -14 });
      ap(h, s.tags[2], 10, 0.4, 0.5, { dx: -14 });
      h.set(s.ring3, { o: win(h, 11, 13) });
      ap(h, s.ok3, 12, 0.6, 0.4, { from: 0.4 });
      s.paths.forEach((p, i) => ap(h, p, 13, 0.2 + 0.3 * i, 0.5, { from: 1 }));
      ap(h, s.stack, 14, 0.4, 0.6, { dx: 30 }); ap(h, s.stackLab, 14, 0.9, 0.5);
      const mp = h.seg(15, 0, 1.6, 'inOut'), pt = h.along(s.mpath, mp);
      h.set(s.dot, { x: pt.x - 1440, y: pt.y - 380, o: mp > 0 ? 1 - clamp((mp - 0.85) / 0.15) : 0 });
      ap(h, s.prLab, 16, 0.2, 0.5);
      ap(h, s.beforeL, 16, 0.5, 0.4); ap(h, s.afterL, 16, 1.0, 0.4);
      const b1 = h.seg(16, 0.5, 0.7), b2 = h.seg(16, 1.2, 0.7);
      s.bBefore.setAttribute('width', 200 * b1); h.set(s.bBefore, { o: b1 > 0 ? 1 : 0 });
      s.bAfter.setAttribute('width', 250 * b2); h.set(s.bAfter, { o: b2 > 0 ? 1 : 0 });
      ap(h, s.arrM, 17, 0, 0.4, { from: 1, dy: -10 }); ap(h, s.merge, 17, 0.3, 0.5); ap(h, s.mergeOk, 17, 0.9, 0.4, { from: 0.4 });
      s.stale.forEach((b, i) => ap(h, b, 18, 0.3 + 0.3 * i, 0.4, { from: 0.4 }));
      s.yellow.forEach(y => h.set(y, { o: 0.25 * h.seg(19, 0, 0.8) }));
      ap(h, s.ret, 21, 0.2, 0.7, { from: 1 });
    }
  };

  /* ------------------------------------------------------------------ 8. comparison: voice is not accuracy */
  SCENES.s08 = {
    build(h) {
      const s = {};
      s.lg = h.group();
      h.card(520, 620, 760, 480, { parent: s.lg });
      pill(h, 520, 410, 240, 54, 'Role set', { size: 26, parent: s.lg });
      s.bot = h.bot(300, 590, 1.1);
      s.badge = pill(h, 300, 715, 290, 46, 'Freight coordinator', { size: 22, fill: C.blue });
      s.speech = tile(h, 300, 470, 240, 56, 'Arrives Friday', { size: 22, fill: C.tint1 });
      s.sWarn = h.badge(432, 452, 'warn', 22);
      s.vTrack = h.el('rect', { x: 585, y: 540, width: 70, height: 250, rx: 14, fill: C.tint1 });
      s.vBar = h.el('rect', { x: 585, y: 790, width: 70, height: 0, rx: 14, fill: C.blue });
      s.aTrack = h.el('rect', { x: 745, y: 540, width: 70, height: 250, rx: 14, fill: C.tint1 });
      s.aBar = h.el('rect', { x: 745, y: 730, width: 70, height: 60, rx: 14, fill: C.tint3 });
      s.vLab = h.label('Voice', 620, 830, { size: 26, weight: 700, color: C.navy });
      s.aLab = h.label('Accuracy', 780, 830, { size: 26, weight: 700, color: C.navy });
      s.flat = h.dotted('M700,730 L880,730', { w: 5, color: C.grey });
      s.vRing = ring(h, 620, 665, 120, 290, { r: 24, sw: 4 });
      s.aq = qmark(h, 835, 540, 26);
      s.aWarn = h.badge(850, 690, 'warn', 20);
      s.rg = h.group();
      h.card(1400, 620, 760, 480, { parent: s.rg });
      pill(h, 1400, 410, 420, 54, 'Check facts separately', { size: 26, parent: s.rg });
      s.srv = h.server(1180, 590, 120);
      s.srvLab = h.label('Tracking tool', 1180, 690, { size: 24, weight: 700, color: C.navy });
      s.t1 = tile(h, 1500, 530, 220, 66, 'Friday', { size: 28 });
      s.t1l = h.label('Tool date', 1500, 485, { size: 22, weight: 600, color: C.grey });
      s.t2 = tile(h, 1500, 680, 220, 66, 'Friday', { size: 28 });
      s.t2l = h.label('Reply date', 1500, 635, { size: 22, weight: 600, color: C.grey });
      s.okB = h.badge(1660, 605, 'ok', 26);
      s.pdoc = h.doc(420, 580, 200, 150);
      s.pLab = h.label('Prompt', 420, 690, { size: 26, weight: 700, color: C.navy });
      s.per = h.person(960, 560, 1.4);
      s.perLab = h.label('Colleague', 960, 690, { size: 28, weight: 700, color: C.navy });
      s.arr = h.arrow(540, 580, 860, 580, { w: 10 });
      s.pTest = pill(h, 960, 330, 380, 58, 'Colleague test', { size: 28 });
      s.pWarn = h.badge(1045, 475, 'warn', 28);
      s.bot2 = h.bot(1520, 560, 1.3);
      s.bot2Lab = h.label('Model', 1520, 690, { size: 28, weight: 700, color: C.navy });
      s.bWarn = h.badge(1600, 470, 'warn', 28);
      s.link = h.dotted('M1060,570 L1400,570', { w: 6 });
      return s;
    },
    update(h, s) {
      const p1 = 1 - h.seg(14, 0, 0.5);
      h.set(s.lg, { o: h.seg(0, 0, 0.6) * p1 });
      const ph1 = h.seg(0, 0.3, 0.6) * p1;
      h.set(s.bot, { o: ph1, s: 0.8 + 0.2 * ph1 });
      ap(h, s.badge, 1, 0.8, 0.5, { dy: -14 }); h.set(s.badge, { o: h.seg(1, 0.8, 0.5) * p1, s: 1 });
      const v = h.seg(2, 0.2, 1.4, 'out');
      s.vBar.setAttribute('y', 790 - 215 * v); s.vBar.setAttribute('height', 215 * v);
      const vo = h.seg(2, 0, 0.4) * p1;
      h.set(s.vTrack, { o: vo }); h.set(s.aTrack, { o: h.seg(6, 0, 0.5) * p1 }); h.set(s.vBar, { o: (v > 0 ? 1 : 0) * p1 });
      h.set(s.vLab, { o: h.seg(3, 0.3, 0.5) * p1 });
      h.set(s.vRing, { o: win(h, 4, 6) * p1 });
      const dip = h.seg(8, 0, 0.8);
      s.aBar.setAttribute('y', 730 + 16 * dip); s.aBar.setAttribute('height', 60 - 16 * dip);
      h.set(s.aBar, { o: h.seg(6, 0.2, 0.5) * p1 });
      h.set(s.aLab, { o: h.seg(6, 0.3, 0.5) * p1 });
      h.set(s.aq, { o: h.seg(6, 0.5, 0.4) * (1 - h.seg(7, 0, 0.4)) * p1 });
      h.set(s.flat, { o: h.seg(7, 0.6, 0.6) * p1 });
      h.set(s.aWarn, { o: h.seg(8, 0.8, 0.4) * p1 });
      h.set(s.speech, { o: h.seg(9, 0.3, 0.5) * p1 });
      h.set(s.sWarn, { o: h.seg(10, 0.4, 0.4) * p1 });
      const rgp = h.seg(11, 0, 0.6, 'out') * p1;
      h.set(s.rg, { o: rgp }); h.set(s.srv, { o: rgp }); h.set(s.srvLab, { o: rgp });
      h.set(s.t1, { o: h.seg(11, 0.9, 0.5) * p1 }); h.set(s.t1l, { o: h.seg(11, 0.9, 0.5) * p1 });
      h.set(s.t2, { o: h.seg(12, 0.2, 0.5) * p1 }); h.set(s.t2l, { o: h.seg(12, 0.2, 0.5) * p1 });
      h.set(s.okB, { o: h.seg(13, 0.8, 0.4) * p1 });
      ap(h, s.pdoc, 14, 0.5, 0.6); ap(h, s.pLab, 14, 0.9, 0.5);
      ap(h, s.per, 15, 0.3, 0.6, { from: 0.7 }); ap(h, s.perLab, 15, 0.7, 0.5);
      ap(h, s.arr, 16, 0.2, 0.6, { from: 1, dx: -20 });
      ap(h, s.pTest, 17, 0.3, 0.6);
      ap(h, s.pWarn, 18, 0.9, 0.4, { from: 0.4 });
      ap(h, s.link, 18, 1.4, 0.4, { from: 1 });
      ap(h, s.bot2, 18, 1.8, 0.6, { from: 0.7 }); ap(h, s.bot2Lab, 18, 2.2, 0.4);
      ap(h, s.bWarn, 18, 2.8, 0.4, { from: 0.4 });
    }
  };

  /* ------------------------------------------------------------------ 9. number: stable front */
  SCENES.s09 = {
    build(h) {
      const s = {};
      s.copies = [0, 1].map(k => h.card(420 + 10 * (k + 1), 740 + 10 * (k + 1), 460, 84, { fill: C.tint1, stroke: C.tint2, shadow: false }));
      s.sp = tile(h, 420, 400, 460, 84, 'System prompt', { size: 30, fill: C.blue, stroke: C.blue, color: C.white, weight: 700 });
      s.tools = tile(h, 420, 500, 460, 84, 'Tools', { size: 30, fill: C.blue, stroke: C.blue, color: C.white, weight: 700 });
      s.ex = tile(h, 420, 600, 460, 84, 'Examples', { size: 30, fill: C.blue, stroke: C.blue, color: C.white, weight: 700 });
      s.msg = tile(h, 420, 740, 460, 84, 'Customer message', { size: 30, fill: C.tint2, stroke: C.tint3, weight: 700, color: C.navy });
      s.newT = tile(h, 420, 262, 460, 70, 'New tool', { size: 28, fill: C.tint2, stroke: C.yellow, sw: 4, weight: 700, color: C.navy });
      s.newW = h.badge(655, 247, 'warn', 22);
      s.spW = h.badge(655, 385, 'warn', 22);
      s.front = h.group();
      dashed(h, 420, 500, 508, 332, C.blue, s.front);
      s.lock = h.badge(690, 360, 'ok', 22);
      s.fLab = h.label('Fresh input', 900, 385, { anchor: 'start', size: 26, weight: 700, color: C.navy });
      s.fBar = h.el('rect', { x: 900, y: 420, width: 0, height: 60, rx: 14, fill: C.blue });
      s.cLab = h.label('Cached reads', 900, 525, { anchor: 'start', size: 26, weight: 700, color: C.navy });
      s.cBar = h.el('rect', { x: 900, y: 560, width: 0, height: 60, rx: 14, fill: C.navy });
      s.cache = pill(h, 1300, 300, 320, 50, 'Prompt caching', { size: 26, fill: C.blue });
      s.fig = h.label('90%', 1300, 800, { size: 170, weight: 700, color: C.navy });
      s.barsRing = ring(h, 1280, 520, 820, 250, { r: 28, sw: 4 });
      s.mon = h.label('Note: cached input pricing, a tenth of fresh input.', 960, 995, { size: 22, weight: 600, color: C.blue, italic: true });
      return s;
    },
    update(h, s) {
      ap(h, s.sp, 0, 0.3, 0.6, { dy: 14 });
      ap(h, s.msg, 1, 0.4, 0.6, { dy: 14 });
      s.copies.forEach((c, i) => h.set(c, { o: 0.9 * h.seg(1, 1.0 + 0.4 * i, 0.5) }));
      ap(h, s.tools, 2, 0.6, 0.6, { dy: 14 });
      ap(h, s.ex, 3, 0.3, 0.6, { dy: 14 });
      const fb = h.seg(4, 0.2, 1.6, 'inOut');
      s.fBar.setAttribute('width', 760 * fb); h.set(s.fBar, { o: fb > 0 ? 1 : 0 });
      ap(h, s.fLab, 5, 0.2, 0.5);
      ap(h, s.cache, 6, 0.3, 0.5, { dy: 8 });
      h.set(s.front, { o: h.seg(7, 0.3, 0.6) });
      ap(h, s.cLab, 8, 0.1, 0.5);
      const cw = h.seg(9, 0, 0.9, 'out');
      const inval = h.seg(18, 0.3, 0.9, 'inOut');
      s.cBar.setAttribute('width', 76 * cw + 684 * inval); h.set(s.cBar, { o: cw > 0 ? 1 : 0 });
      s.cBar.setAttribute('fill', h.seg(18, 0.3, 0.3) > 0.5 ? C.yellow : C.navy);
      const fp = h.seg(10, 0, 1.2, 'out');
      s.fig.textContent = Math.round(90 * fp) + '%';
      h.set(s.fig, { o: (fp > 0 ? Math.min(1, fp * 3) : 0) * (1 - h.seg(19, 0, 0.6)) });
      h.set(s.barsRing, { o: win(h, 12, 13) });
      h.set(s.lock, { o: win(h, 13, 16), s: 0.5 + 0.5 * h.seg(13, 0, 0.4) });
      const pulse = h.seg(14, 0, 0.3) * (1 - h.seg(14, 0.5, 0.3));
      h.set(s.sp, { o: h.seg(0, 0.3, 0.6), s: 1 + 0.03 * pulse });
      h.set(s.spW, { o: h.seg(16, 0.5, 0.4), s: 0.5 + 0.5 * h.seg(16, 0.5, 0.4) });
      ap(h, s.newT, 17, 0.3, 0.6, { dy: 20 }); ap(h, s.newW, 17, 0.9, 0.4, { from: 0.4 });
      ap(h, s.mon, 0, 0.2, 0.6);
    }
  };

  /* ------------------------------------------------------------------ 10. process: whack-a-mole, then the other fixes */
  SCENES.s10 = {
    build(h) {
      const s = {};
      s.p1 = h.group();
      s.prompt = h.group(s.p1);
      h.card(420, 600, 460, 560, { parent: s.prompt });
      h.label('System prompt', 420, 350, { size: 28, weight: 700, color: C.navy, parent: s.prompt });
      s.bars = [];
      for (let k = 0; k < 9; k++) s.bars.push(h.el('rect', { x: 240, y: 405 + k * 52, width: [340, 280, 320, 300, 340, 260, 330, 290, 310][k], height: 14, rx: 7, fill: k >= 3 ? C.blue : C.tint3 }, s.p1));
      s.rows = [['Customs date', 400], ['Late pickup', 510], ['Damaged goods', 620], ['Address change', 730]].map(r => {
        const o = {};
        o.g = h.group(s.p1);
        h.card(1340, r[1], 420, 72, { parent: o.g });
        h.label(r[0], 1340, r[1] + 1, { size: 28, weight: 600, color: C.ink, parent: o.g });
        o.dot = h.circle(1170, r[1], 18, { fill: C.green, parent: o.g });
        return o;
      });
      s.pAdd = pill(h, 900, 450, 260, 52, 'Add edge case', { size: 24, fill: C.blue, parent: s.p1 });
      s.pWhack = pill(h, 900, 640, 280, 52, 'Whack-a-mole', { size: 24, parent: s.p1 });
      s.pBreak = pill(h, 900, 545, 340, 52, 'Another case breaks', { size: 24, fill: C.red, parent: s.p1 });
      s.ret = h.dotted('M1130,820 C1000,930 700,930 660,830', { w: 6, color: C.blue, parent: s.p1 });
      s.retPath = h.el('path', { d: 'M1130,820 C1000,930 700,930 660,830', fill: 'none', stroke: 'none' }, s.p1);
      s.dot = h.circle(1130, 820, 12, { fill: C.navy, parent: s.p1 });
      s.qs = [0, 1, 2, 3, 4, 5].map(k => h.label('?', 610, 412 + 52 * k, { size: 28, weight: 700, color: C.grey, parent: s.p1 }));
      // phase 2
      s.p2 = h.group();
      h.card(960, 400, 1560, 180, { fill: C.tint1, stroke: C.tint3, parent: s.p2 });
      pill(h, 340, 316, 220, 48, 'Anthropic', { size: 24, parent: s.p2 });
      h.label('Anthropic says "Not every success criterion or failing eval is best solved', 960, 385, { size: 30, weight: 600, color: C.navy, parent: s.p2 });
      h.label('by prompt engineering," so some fixes belong elsewhere.', 960, 435, { size: 30, weight: 600, color: C.navy, parent: s.p2 });
      s.o1 = h.group();
      h.card(600, 740, 560, 280, { parent: s.o1 });
      h.bot(600, 710, 0.85, { parent: s.o1 });
      h.label('Different model', 600, 850, { size: 30, weight: 700, color: C.navy, parent: s.o1 });
      s.o2 = h.group();
      h.card(1320, 740, 560, 280, { parent: s.o2 });
      s.o2b = h.badge(1320, 700, 'ok', 52);
      h.label('Outside check', 1320, 850, { size: 30, weight: 700, color: C.navy, parent: s.o2 });
      s.oRing = [600, 1320].map(x => ring(h, x, 740, 590, 310, { r: 34 }));
      return s;
    },
    update(h, s) {
      const keep = 1 - h.seg(11, 0, 0.6);
      h.set(s.p1, { o: 1 });
      // build parts of phase 1 with the fade-out folded in
      const f = keep;
      const fp = h.seg(0, 0, 0.6, 'out');
      h.set(s.prompt, { o: fp * f, s: 0.92 + 0.08 * fp });
      const barAt = [0, 0, 0, 2, 5, 5, 6, 6, 6];
      s.bars.forEach((b, k) => h.set(b, { o: (k < 3 ? fp : h.seg(barAt[k], k > 5 ? 0.2 * (k - 5) : 0.6, 0.5)) * f }));
      s.rows.forEach((r, i) => { h.set(r.g, { o: h.seg(0, 0.5 + 0.2 * i, 0.5) * f }); });
      const col = (i) => {
        const t = h.t;
        if (i === 0) return h.seg(4, 0, 0.3) > 0.5 ? C.green : C.red;
        if (i === 1) return h.seg(4, 0.4, 0.3) > 0.5 ? (h.seg(5, 0.8, 0.3) > 0.5 ? C.green : C.red) : C.green;
        if (i === 2) return h.seg(5, 0.8, 0.3) > 0.5 ? C.red : C.green;
        return C.green;
      };
      s.rows.forEach((r, i) => r.dot.setAttribute('fill', col(i)));
      h.set(s.pAdd, { o: h.seg(2, 0.2, 0.5) * f, s: 1 });
      h.set(s.ret, { o: h.seg(3, 0.5, 0.6) * f });
      h.set(s.pBreak, { o: h.seg(5, 0.2, 0.5) * f });
      h.set(s.pWhack, { o: h.seg(8, 0.3, 0.6) * f, s: 1 + 0.06 * h.seg(10, 0, 0.3) * (1 - h.seg(10, 0.5, 0.3)) });
      s.qs.forEach((q, k) => h.set(q, { o: h.seg(7, 0.2 + 0.2 * k, 0.4) * f }));
      const dp = h.seg(9, 0, 1.6, 'inOut'), pt = h.along(s.retPath, dp);
      h.set(s.dot, { x: pt.x - 1130, y: pt.y - 820, o: (dp > 0 ? 1 - clamp((dp - 0.85) / 0.15) : 0) * f });
      // phase 2
      const q = h.seg(12, 0.2, 0.7, 'out');
      h.set(s.p2, { o: q * h.seg(13, 0, 0.01) * 0 + h.seg(12, 0.2, 0.6) });
      ap(h, s.o1, 14, 0.3, 0.6, { dy: 18 });
      ap(h, s.o2, 16, 0.3, 0.6, { dy: 18 }); ap(h, s.o2b, 16, 0.5, 0.5, { from: 0.5 });
      s.oRing.forEach(r => h.set(r, { o: win(h, 18) }));
    }
  };

  /* ------------------------------------------------------------------ 11. summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      s.anchor = h.group();
      h.card(260, 560, 300, 380, { parent: s.anchor });
      h.label('Shipment prompt', 260, 400, { size: 26, weight: 700, color: C.navy, parent: s.anchor });
      s.bands = [0, 1, 2, 3].map(k => { const g = h.group(); h.card(260, 460 + 70 * k + 40, 240, 52, { fill: [C.tint2, C.tint1, C.tint2, C.tint1][k], stroke: C.tint2, shadow: false, r: 12, parent: g }); return g; });
      s.anchorRing = ring(h, 260, 560, 330, 410, { r: 30 });
      const txt = ['System prompt carries role, rules, tools, stops', 'Say what to do, with the reason', 'Ask for exactly what we want', 'Examples cover edges, role sets voice', 'One fix among several, stable prompts cost less'];
      s.pts = txt.map((t, i) => tile(h, 1100, 290 + 125 * i, 1240, 96, t, { size: 32, weight: 700, color: C.navy, fill: C.white, stroke: C.tint3, sw: 3 }));
      s.rings = txt.map((t, i) => ring(h, 1100, 290 + 125 * i, 1260, 112, { r: 30, sw: 4 }));
      return s;
    },
    update(h, s) {
      ap(h, s.anchor, 0, 0.2, 0.7, { from: 0.9 });
      s.bands.forEach((b, i) => ap(h, b, 1 + (i > 1 ? 1 : 0), 0.4 + 0.4 * (i % 2), 0.5, { from: 0.9 }));
      const at = [3, 5, 6, 7, 9];
      s.pts.forEach((p, i) => ap(h, p, at[i], 0, 0.7, { dx: 40 }));
      const all = h.seg(11, 0, 0.7);
      s.rings.forEach(r => h.set(r, { o: all }));
      h.set(s.anchorRing, { o: win(h, 13, null, 0.6) });
    }
  };
})();
