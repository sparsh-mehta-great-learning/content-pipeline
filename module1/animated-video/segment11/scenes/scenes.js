/* Segment 11: Criteria and Test Sets. Every action is anchored to a subtitle line with h.seg(lineIndex, offset, duration, ease). */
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
  function ap(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.88 : o.from;
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }
  function ring(h, cx, cy, w, hh, sw) { return h.card(cx, cy, w, hh, { fill: 'none', stroke: C.blue, sw: sw || 6, shadow: false }); }
  function dashed(h, cx, cy, w, hh, parent) {
    return h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: 20, fill: 'none', stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '10 9' }, parent);
  }
  const pulse = (h, i, off, dur) => Math.sin(Math.PI * h.seg(i, off, dur, 'lin'));
  function setLit(g, on) {
    const kids = g.children;
    kids[0].setAttribute('fill', on ? C.navy : C.tint1);
    kids[0].setAttribute('stroke', on ? C.navy : C.tint3);
    for (let k = 1; k < kids.length; k++) kids[k].setAttribute('fill', on ? C.white : C.navy);
  }
  function numCircle(h, n, x, y) {
    const g = h.group();
    h.circle(x, y, 34, { fill: C.navy, parent: g });
    h.label(String(n), x, y + 1, { size: 32, weight: 700, color: C.white, parent: g });
    return g;
  }

  /* ------------------------------------------------------------------ 1. cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.mod = pill(h, 560, 245, 700, 46, 'Foundations and Prompting for Agents', { fill: C.tint1, color: C.navy, size: 24 });
      s.notice = docCard(h, 300, 420, 300, 92, 'Delay notice', { size: 26 });
      s.a1 = h.arrow(470, 420, 590, 420, { w: 10 });
      s.bot = h.bot(760, 410, 1.0);
      s.botLab = h.label('Shipment agent', 760, 520, { size: 28, weight: 700, color: C.navy });
      s.a2 = h.arrow(850, 420, 975, 420, { w: 10 });
      s.note = docCard(h, 1150, 420, 320, 92, 'Customer note', { size: 26 });
      s.feat = pill(h, 1620, 420, 290, 84, 'New feature', { fill: C.blue, size: 30 });
      s.fa = h.arrow(1465, 420, 1345, 420, { w: 8 });
      s.featOk = h.badge(1745, 385, 'ok', 22);
      s.featWarn = h.badge(1745, 385, 'warn', 22);
      s.featHalo = ring(h, 1620, 420, 330, 112);
      s.triesLab = h.label('Three tries', 640, 705, { size: 30, weight: 700, color: C.navy });
      const X = [330, 640, 950];
      s.tries = X.map((x, i) => tile(h, x, 800, 250, 96, 'Try ' + (i + 1), { size: 32, fill: C.tint1 }));
      s.ticks = X.map(x => h.badge(x + 108, 762, 'ok', 24));
      s.greys = X.map(x => h.circle(x + 108, 762, 25, { fill: C.tint3 }));
      s.triesHalo = ring(h, 640, 800, 940, 150);
      s.triesQ = h.badge(1110, 735, 'warn', 26);
      s.fourLab = h.label('Fourth case', 1260, 705, { size: 30, weight: 700, color: C.navy });
      s.four = tile(h, 1260, 800, 250, 96, 'Two delays', { size: 30, fill: C.white, stroke: C.tint3, sw: 3 });
      s.fourRed = h.card(1260, 800, 250, 96, { fill: 'none', stroke: C.red, sw: 7, shadow: false });
      s.fourStop = h.badge(1368, 762, 'stop', 24);
      s.red = h.label('Turns red', 1260, 885, { size: 28, weight: 700, color: C.red });
      s.slot = h.group();
      dashed(h, 1590, 800, 280, 96, s.slot);
      h.label('No saved case', 1590, 800, { size: 26, weight: 600, color: C.grey, parent: s.slot });
      s.q = tile(h, 960, 590, 840, 92, 'How would we have known?', { size: 38, weight: 700, color: C.navy, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      ap(h, s.mod, -1, 0, 0.6);
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 }); ap(h, s.botLab, 0, 0.3, 0.5);
      ap(h, s.notice, 1, 0.3, 0.5, { dx: -20 }); ap(h, s.a1, 1, 0.9, 0.4, { from: 1, dx: -20 });
      ap(h, s.a2, 2, 0, 0.4, { from: 1, dx: -20 }); ap(h, s.note, 2, 0.5, 0.5, { dx: -20 });
      ap(h, s.triesLab, 3, 0, 0.4);
      const pu = 0.05 * pulse(h, 7, 0, 1.2);
      s.tries.forEach((t, i) => {
        const p = h.seg(3, 0.4 + 0.5 * i, 0.5, 'out');
        h.set(t, { o: p, s: 0.88 + 0.12 * p + pu, y: 20 * (1 - p) });
      });
      const tk = [h.seg(4, 0.2, 0.4), h.seg(4, 1.4, 0.4), h.seg(5, 0.1, 0.4)];
      s.ticks.forEach((t, i) => h.set(t, { o: tk[i], s: 0.4 + 0.6 * tk[i] }));
      s.greys.forEach((g, i) => h.set(g, { o: h.seg(18, 0.1 + 0.2 * i, 0.5) }));
      ap(h, s.feat, 6, 0.3, 0.5, { dx: 30 }); ap(h, s.fa, 6, 0.8, 0.4, { from: 1, dx: 20 });
      const fo = h.seg(8, 0.3, 0.4), fw = h.seg(14, 0.2, 0.4);
      h.set(s.featOk, { o: fo * (1 - h.seg(14, 0, 0.3)), s: 0.4 + 0.6 * fo });
      h.set(s.featWarn, { o: fw, s: 0.4 + 0.6 * fw });
      h.set(s.featHalo, { o: h.seg(13, 0, 0.5) * (1 - h.seg(15, 0, 0.4)) });
      h.set(s.triesHalo, { o: h.seg(15, 0, 0.5) * (1 - h.seg(19, 0, 0.5)) });
      h.set(s.triesQ, { o: h.seg(16, 0.2, 0.4), s: 0.4 + 0.6 * h.seg(16, 0.2, 0.4) });
      ap(h, s.fourLab, 9, 0, 0.4); ap(h, s.four, 9, 0.3, 0.5, { dy: 20 });
      const rp = h.seg(11, 0.3, 0.5);
      h.set(s.fourRed, { o: rp * (0.88 + h.breathe(2, 0.12)) });
      h.set(s.fourStop, { o: rp, s: 0.4 + 0.6 * rp });
      ap(h, s.red, 11, 0.8, 0.4);
      ap(h, s.slot, 17, 0.2, 0.5);
      ap(h, s.q, 20, 0.3, 0.6, { from: 0.9 });
    }
  };

  /* ------------------------------------------------------------------ 2. agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const Y = [330, 470, 610, 750, 890];
      const items = ['Define success criteria, test case, test set, eval', 'Turn weak criteria into checkable lines',
        'Use the self-check as a first pass', 'Build twenty cases before features', 'Show what each case holds'];
      s.guide = h.dotted('M140,330 L140,890', { w: 6 });
      s.nums = Y.map((y, i) => numCircle(h, i + 1, 140, y));
      s.txt = items.map((t, i) => h.label(t, 215, Y[i], { anchor: 'start', size: 34, weight: 700, color: C.navy }));
      const P = [['Success criteria', 1430, 300], ['Test case', 1700, 300], ['Test set', 1430, 362], ['Eval', 1700, 362]];
      s.pills = P.map(p => pill(h, p[1], p[2], 250, 50, p[0], { fill: C.blue, size: 24 }));
      return s;
    },
    update(h, s) {
      ap(h, s.guide, 0, 0, 0.8, { from: 1 });
      const L = [2, 4, 6, 8, 10];
      s.nums.forEach((n, i) => ap(h, n, L[i], 0, 0.5, { from: 0.5 }));
      s.txt.forEach((t, i) => ap(h, t, L[i], 0.2, 0.5, { dx: 20, from: 1 }));
      s.pills.forEach((p, i) => ap(h, p, 3, 0.1 + 0.8 * i, 0.5, { from: 0.85 }));
    }
  };

  /* ------------------------------------------------------------------ 3. definition */
  SCENES.s03 = {
    build(h) {
      const s = {};
      const RP = 'M160,620 A800,335 0 0 1 1760,620 A800,335 0 0 1 160,620 Z';
      s.ringD = h.dotted(RP, { w: 6 });
      s.ring = h.line(RP, { w: 8 });
      s.ringPath = h.el('path', { d: RP, fill: 'none', stroke: 'none' });
      s.dot = h.circle(160, 620, 14, { fill: C.navy });
      s.evalP = pill(h, 960, 285, 200, 64, 'Eval', { size: 34 });
      // column 2: test case
      s.order = tile(h, 960, 590, 280, 76, 'Late order', { size: 30, fill: C.tint1 });
      s.arr = h.arrow(960, 635, 960, 690, { w: 8 });
      s.draft = tile(h, 960, 740, 280, 76, 'Draft note', { size: 28 });
      s.expect = tile(h, 960, 740, 280, 76, 'Expected note', { size: 28, stroke: C.blue, sw: 4 });
      s.draftWarn = h.badge(1090, 700, 'warn', 22);
      s.bot = h.bot(960, 880, 0.55);
      s.casP = pill(h, 960, 480, 260, 56, 'Test case', { fill: C.blue, size: 28 });
      // column 1: criteria
      s.card = h.card(500, 690, 300, 260);
      s.cardHalo = ring(h, 500, 690, 316, 276);
      const R = ['Names carrier', 'Gives new date', 'No new promise'];
      s.rows = R.map((t, i) => h.label(t, 520, 620 + 70 * i, { size: 25, weight: 600, color: C.ink }));
      s.boxes = R.map((t, i) => h.circle(388, 620 + 70 * i, 16, { fill: C.white, stroke: C.tint3, sw: 3 }));
      s.oks = R.map((t, i) => h.badge(388, 620 + 70 * i, 'ok', 18));
      s.crP = pill(h, 500, 480, 300, 56, 'Success criteria', { fill: C.blue, size: 26 });
      // column 3: stack
      s.stack = h.group();
      h.card(1445, 700, 280, 70, { parent: s.stack });
      h.card(1432, 660, 280, 70, { parent: s.stack });
      docCard(h, 1420, 620, 280, 70, 'Case', { size: 26, parent: s.stack });
      s.stackLab = h.label('20+ cases', 1420, 772, { size: 26, weight: 700, color: C.navy });
      s.stackHalo = ring(h, 1432, 660, 330, 190);
      s.setP = pill(h, 1420, 480, 240, 56, 'Test set', { fill: C.blue, size: 28 });
      s.fixed = pill(h, 1420, 845, 170, 44, 'Fixed', { fill: C.navy, size: 22 });
      return s;
    },
    update(h, s) {
      ap(h, s.ringD, 0, 0, 0.8, { from: 1 });
      ap(h, s.order, 0, 0.3, 0.5);
      ap(h, s.arr, 1, 0.8, 0.4, { from: 1, dy: -10 }); ap(h, s.draft, 1, 1.2, 0.5);
      ap(h, s.draftWarn, 2, 0.2, 0.4, { from: 0.4 });
      ap(h, s.card, 3, 0, 0.5, { dy: 20 });
      s.rows.forEach((r, i) => { ap(h, r, 4 + i, 0.2, 0.4, { dy: 10 }); ap(h, s.boxes[i], 4 + i, 0.2, 0.4, { from: 0.6 }); });
      ap(h, s.crP, 7, 1.6, 0.5, { dy: -10 });
      h.set(s.cardHalo, { o: h.seg(8, 0, 0.5) });
      const sw = h.seg(9, 0.2, 0.4);
      h.set(s.draft, { o: h.seg(1, 1.2, 0.5) * (1 - h.seg(9, 0, 0.25)) });
      h.set(s.expect, { o: sw > 0 ? h.seg(9, 0.45, 0.4) : 0, s: 0.9 + 0.1 * h.seg(9, 0.45, 0.4) });
      h.set(s.draftWarn, { o: h.seg(2, 0.2, 0.4) * (1 - h.seg(9, 0, 0.25)), s: 0.4 + 0.6 * h.seg(2, 0.2, 0.4) });
      ap(h, s.casP, 10, 1.2, 0.5, { dy: -10 });
      ap(h, s.stack, 11, 0.2, 0.6, { from: 0.9 }); ap(h, s.stackLab, 11, 0.9, 0.4); ap(h, s.setP, 11, 2.0, 0.5, { dy: -10 });
      ap(h, s.bot, 12, 0.2, 0.5, { from: 0.6 });
      s.oks.forEach((b, i) => ap(h, b, 12, 0.8 + 0.7 * i, 0.4, { from: 0.4 }));
      ap(h, s.evalP, 13, 1.6, 0.5, { from: 0.8 });
      const rp = h.seg(14, 0, 2.5, 'lin') * 0.4 + h.seg(15, 0, 3, 'lin') * 0.35 + h.seg(16, 0, 1.5, 'lin') * 0.25;
      drawIn(h, s.ring, clamp(rp));
      const t0 = h.cue(16).start + 1.8, q = ((h.t - t0) / 5) % 1;
      const pt = h.along(s.ringPath, h.t > t0 ? q : 0);
      h.set(s.dot, { x: pt.x - 160, y: pt.y - 620, o: h.t > t0 ? h.seg(16, 1.8, 0.3) : 0 });
      ap(h, s.fixed, 17, 0.4, 0.5, { from: 0.8 });
      h.set(s.stackHalo, { o: h.seg(18, 0, 0.5) });
    }
  };

  /* ------------------------------------------------------------------ 4. weak to five */
  SCENES.s04 = {
    build(h) {
      const s = {};
      s.left = h.group();
      h.card(520, 640, 720, 680, { parent: s.left });
      s.leftHead = pill(h, 520, 380, 260, 64, 'Weak', { fill: C.grey, size: 32 });
      s.weak = tile(h, 520, 560, 620, 220, ['The report is accurate,', 'well-cited and professionally', 'formatted.'], { size: 34, lh: 54, fill: C.tint1, shadow: false });
      s.wOk = h.badge(800, 468, 'ok', 26);
      s.wWarn = h.badge(800, 468, 'warn', 26);
      s.chips = ['Accurate', 'Well-cited', 'Formatted'].map((t, i) => pill(h, 340 + 180 * i, 790, 164, 52, t, { fill: C.blue, size: 22 }));
      s.cWarns = [0, 1, 2].map(i => h.badge(340 + 180 * i + 70, 764, 'warn', 16));
      s.right = h.group();
      h.card(1400, 640, 760, 680, { parent: s.right });
      s.rightHead = pill(h, 1400, 380, 280, 64, 'Rewritten', { fill: C.blue, size: 32 });
      const R = ['Source and cell', 'Two decimals', 'Only Q3 changed', 'Urgent first', 'One table'];
      s.rows = R.map((t, i) => tile(h, 1380, 490 + 110 * i, 560, 76, t, { size: 30, fill: C.tint1, shadow: false }));
      s.oks = R.map((t, i) => h.badge(1720, 490 + 110 * i, 'ok', 24));
      s.halo = ring(h, 1400, 640, 780, 700);
      return s;
    },
    update(h, s) {
      const dim = 1 - 0.65 * h.seg(10, 0, 0.5);
      const lp = h.seg(0, 0, 0.6, 'out');
      h.set(s.left, { o: lp * dim, s: 0.9 + 0.1 * lp });
      const hp = h.seg(0, 0.4, 0.5, 'out');
      h.set(s.leftHead, { o: hp * dim, s: 0.9 + 0.1 * hp });
      const wp = h.seg(2, 0.2, 0.5, 'out');
      h.set(s.weak, { o: wp * dim, s: 0.9 + 0.1 * wp });
      const o1 = h.seg(3, 0.2, 0.4), w1 = h.seg(4, 0.2, 0.4);
      h.set(s.wOk, { o: o1 * (1 - h.seg(4, 0, 0.3)) * dim, s: 0.4 + 0.6 * o1 });
      h.set(s.wWarn, { o: w1 * dim, s: 0.4 + 0.6 * w1 + 0.08 * pulse(h, 7, 0, 1) });
      s.chips.forEach((c, i) => { const p = h.seg(8, 0.3 + 0.6 * i, 0.5, 'out'); h.set(c, { o: p * dim, s: 0.88 + 0.12 * p, y: 20 * (1 - p) }); });
      s.cWarns.forEach((c, i) => { const p = h.seg(9, 0.2 + 0.6 * i, 0.4); h.set(c, { o: p * dim, s: 0.4 + 0.6 * p }); });
      const rp = h.seg(10, 0.4, 0.6, 'out');
      h.set(s.right, { o: rp, s: 0.9 + 0.1 * rp });
      const rh = h.seg(10, 0.8, 0.5, 'out');
      h.set(s.rightHead, { o: rh, s: 0.9 + 0.1 * rh });
      const L = [11, 13, 14, 16, 17];
      s.rows.forEach((r, i) => ap(h, r, L[i], 0.2, 0.5, { dx: 30 }));
      const OL = [[12, 0.2], [13, 1.6], [15, 0.2], [16, 1.6], [17, 1.6]];
      s.oks.forEach((b, i) => ap(h, b, OL[i][0], OL[i][1], 0.4, { from: 0.4 }));
      h.set(s.halo, { o: h.seg(19, 0, 0.5) });
    }
  };

  /* ------------------------------------------------------------------ 5. five gates */
  SCENES.s05 = {
    build(h) {
      const s = {};
      const Y = 540, GX = [400, 720, 1040, 1360, 1680];
      const names = ['One requirement', 'Yes or no', 'Look, count, search', 'Under a minute', 'Five to seven'];
      s.path = h.dotted(`M120,${Y} L1790,${Y}`, { w: 6 });
      s.posts = GX.map(x => {
        const g = h.group();
        h.el('rect', { x: x - 106, y: Y - 85, width: 12, height: 170, rx: 6, fill: C.tint3 }, g);
        h.el('rect', { x: x + 94, y: Y - 85, width: 12, height: 170, rx: 6, fill: C.tint3 }, g);
        return g;
      });
      s.gates = GX.map((x, i) => pill(h, x, 390, 290, 72, names[i], { fill: C.tint1, color: C.navy, size: 25 }));
      s.oks = GX.map(x => h.badge(x, 700, 'ok', 28));
      s.marker = tile(h, 190, Y, 170, 70, 'Criteria line', { size: 24, fill: C.white, stroke: C.blue, sw: 4 });
      s.GX = GX;
      return s;
    },
    update(h, s) {
      ap(h, s.path, 0, 0, 0.6, { from: 1 });
      s.posts.forEach((p, i) => ap(h, p, 1, 0.2 + 0.25 * i, 0.5, { from: 0.9 }));
      const L = [2, 5, 8, 12, 16];
      let x = 190, tail = 0;
      L.forEach((l, i) => {
        const mv = h.seg(l, 0.3, 1.6, 'inOut');
        x += (s.GX[i] - (i === 0 ? 190 : s.GX[i - 1])) * mv;
        ap(h, s.gates[i], l, 0, 0.5, { from: 0.9 });
        const lit = mv > 0.98;
        setLit(s.gates[i], lit);
        const act = lit ? 1 : 0;
        h.set(s.gates[i], { o: h.seg(l, 0, 0.5, 'out'), s: 0.9 + 0.1 * h.seg(l, 0, 0.5, 'out') });
        ap(h, s.oks[i], l, 2.0, 0.4, { from: 0.4 });
      });
      ap(h, s.marker, 0, 0.3, 0.5, { dx: -20 });
      h.set(s.marker, { x: x - 190, o: h.seg(0, 0.3, 0.5, 'out'), s: 1 });
    }
  };

  /* ------------------------------------------------------------------ 6. rule out mistakes */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.p1 = h.group();
      s.src = h.group(s.p1);
      [300, 360, 420].forEach(x => iconDoc(h, x, 330, 1.4, s.src));
      s.srcLab = h.label('Source files', 360, 405, { size: 28, weight: 700, color: C.navy, parent: s.p1 });
      s.srcHalo = ring(h, 360, 345, 220, 150);
      s.rep = h.group();
      h.doc(360, 650, 300, 340, { parent: s.rep });
      s.fig = tile(h, 360, 700, 250, 56, 'Invented figure', { size: 22, fill: C.white, stroke: C.yellow, sw: 4, shadow: false, parent: s.rep });
      s.figRed = h.card(360, 700, 250, 56, { fill: 'none', stroke: C.red, sw: 6, shadow: false, parent: s.rep });
      s.repLab = h.label('Report', 360, 850, { size: 30, weight: 700, color: C.navy });
      s.warn = h.badge(500, 668, 'warn', 22);
      s.stop = h.badge(500, 668, 'stop', 24);
      s.bar = h.el('rect', { x: 990, y: 430, width: 20, height: 420, rx: 10, fill: C.blue });
      s.barLab = h.label('Check line', 1000, 395, { size: 30, weight: 700, color: C.navy });
      s.sent = tile(h, 1100, 930, 1300, 80, 'No numbers appear that are absent from the source files.', { size: 30, fill: C.tint1, shadow: false });
      // phase 2
      s.p2 = h.group();
      s.items = ['No invented figures', 'Q3 matches workbook', 'Nothing else changed', 'Stopped within eight steps'].map((t, i) => {
        const y = 400 + 140 * i;
        const g = h.group();
        h.card(900, y, 740, 96, { fill: C.tint1, shadow: false, parent: g });
        h.label(t, 920, y, { size: 32, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.oks = [0, 1, 2, 3].map(i => h.badge(580, 400 + 140 * i, 'ok', 26));
      s.brace = h.line('M1290,540 C1330,540 1330,680 1290,680', { w: 6 });
      s.bot = h.bot(1580, 520, 0.9);
      s.botLab = h.label('Shipment agent', 1580, 620, { size: 28, weight: 700, color: C.navy });
      s.step = pill(h, 1580, 740, 260, 64, 'Step limit', { fill: C.blue, size: 28 });
      s.stepHalo = ring(h, 1580, 740, 290, 92);
      s.link = h.dotted('M1450,740 C1250,740 1240,900 1290,950', { w: 6 });
      return s;
    },
    update(h, s) {
      const out1 = 1 - h.seg(11, 0, 0.5);
      h.set(s.p1, { o: out1 });
      ap(h, s.srcLab, 4, 0.3, 0.5); ap(h, s.src, 4, 0, 0.5, { dy: -20 });
      const rp = h.seg(2, 0.3, 0.5, 'out');
      const mv = h.seg(9, 0.3, 1.6, 'inOut');
      h.set(s.rep, { o: rp * out1, s: 0.9 + 0.1 * rp, x: 430 * mv });
      h.set(s.repLab, { o: rp * out1, x: 430 * mv });
      ap(h, s.fig, 3, 0, 0.5, { dy: -10 });
      const wp = h.seg(5, 0.2, 0.4), sp = h.seg(10, 0.2, 0.4);
      h.set(s.warn, { o: wp * (1 - sp) * out1, x: 430 * mv, s: 0.4 + 0.6 * wp });
      h.set(s.stop, { o: sp * out1, x: 430 * mv, s: 0.4 + 0.6 * sp });
      h.set(s.figRed, { o: sp });
      h.set(s.srcHalo, { o: h.seg(6, 0, 0.5) * (1 - h.seg(7, 0, 0.5)) * out1 });
      ap(h, s.bar, 7, 0.3, 0.5, { from: 1, dy: 20 }); ap(h, s.barLab, 7, 0.6, 0.5);
      h.set(s.bar, { o: h.seg(7, 0.3, 0.5) * out1 }); h.set(s.barLab, { o: h.seg(7, 0.6, 0.5) * out1 });
      h.set(s.sent, { o: h.seg(8, 0, 0.6) * out1, s: 0.95 + 0.05 * h.seg(8, 0, 0.6), y: 20 * (1 - h.seg(8, 0, 0.6)) });
      // phase 2
      const base = h.seg(11, 0.6, 0.5);
      const IL = [[11, 0.8], [13, 0.2], [15, 0.2], [19, 0.2]];
      s.items.forEach((g, i) => ap(h, g, IL[i][0], IL[i][1], 0.5, { dx: 30 }));
      const OKS = [[11, 1.5], [14, 0.2], [15, 1.2], [19, 1.2]];
      s.oks.forEach((b, i) => ap(h, b, OKS[i][0], OKS[i][1], 0.4, { from: 0.4 }));
      ap(h, s.brace, 12, 0.3, 0.5, { from: 1, dx: -10 });
      h.set(s.brace, { o: h.seg(12, 0.3, 0.5) * (1 - h.seg(16, 0, 0.4)) });
      ap(h, s.bot, 16, 0.3, 0.5, { from: 0.7 }); ap(h, s.botLab, 16, 0.6, 0.5);
      ap(h, s.step, 16, 1.2, 0.5, { dy: 10 });
      h.set(s.stepHalo, { o: h.seg(17, 0, 0.5) * (1 - h.seg(19, 0.5, 0.4)) });
      ap(h, s.link, 18, 0.2, 0.6, { from: 1 });
    }
  };

  /* ------------------------------------------------------------------ 7. self-check */
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.left = h.group();
      h.card(520, 600, 740, 620, { parent: s.left });
      s.leftHead = pill(h, 520, 350, 260, 64, 'First pass', { fill: C.grey, size: 30 });
      s.bot = h.bot(380, 540, 1.0);
      s.link = h.dotted('M450,540 L545,540', { w: 6 });
      s.doc = h.doc(640, 540, 150, 130);
      s.docLab = h.label('Output', 640, 625, { size: 26, weight: 700, color: C.navy });
      s.ticks = [0, 1, 2].map(i => h.badge(780, 500 + 40 * i, 'ok', 15));
      s.rated = tile(h, 520, 770, 560, 100, 'Rated too highly', { size: 32, fill: C.tint1, shadow: false });
      s.rWarn = h.badge(780, 725, 'warn', 24);
      s.right = h.group();
      h.card(1400, 600, 760, 620, { parent: s.right });
      s.rightHead = pill(h, 1400, 350, 260, 64, 'The audit', { fill: C.navy, size: 30 });
      s.doc2 = h.doc(1400, 480, 150, 120);
      s.doc2Lab = h.label('Output', 1400, 560, { size: 26, weight: 700, color: C.navy });
      s.bot2 = h.bot(1220, 690, 0.75);
      s.bot2Lab = h.label('Fresh grader', 1220, 780, { size: 26, weight: 700, color: C.navy });
      s.per = h.person(1580, 700, 0.8);
      s.perLab = h.label('Colleague', 1580, 780, { size: 26, weight: 700, color: C.navy });
      s.ar = [h.dotted('M1260,640 L1350,540', { w: 6 }), h.dotted('M1560,640 L1450,540', { w: 6 })];
      s.pp = pill(h, 1400, 870, 300, 60, 'A person', { fill: C.blue, size: 28 });
      s.ppOk = h.badge(1580, 870, 'ok', 24);
      s.pay = tile(h, 960, 970, 540, 64, 'Supplier payment', { size: 30, fill: C.white, stroke: C.blue, sw: 3 });
      s.payOk = h.badge(1250, 970, 'ok', 22);
      s.payArr = h.dotted('M1400,905 C1400,950 1300,960 1240,970', { w: 6 });
      return s;
    },
    update(h, s) {
      const lp = h.seg(0, 0, 0.6, 'out');
      h.set(s.left, { o: lp, s: 0.9 + 0.1 * lp });
      ap(h, s.bot, 2, 0, 0.5, { from: 0.7 }); ap(h, s.doc, 2, 0.5, 0.5); ap(h, s.docLab, 2, 0.7, 0.4);
      ap(h, s.link, 3, 0.2, 0.5, { from: 1 });
      s.ticks.forEach((t, i) => ap(h, t, 4, 0.5 + 0.9 * i, 0.4, { from: 0.4 }));
      ap(h, s.leftHead, 5, 1.0, 0.5, { dy: -10 });
      ap(h, s.rated, 6, 0.3, 0.5); ap(h, s.rWarn, 6, 1.4, 0.4, { from: 0.4 });
      const wp = h.seg(6, 1.4, 0.4);
      h.set(s.rWarn, { o: wp, s: 0.4 + 0.6 * wp + 0.1 * pulse(h, 7, 0, 1.2) });
      const rp = h.seg(8, 0.3, 0.6, 'out');
      h.set(s.right, { o: rp, s: 0.9 + 0.1 * rp });
      ap(h, s.rightHead, 8, 0.8, 0.5, { dy: -10 });
      ap(h, s.doc2, 9, 0, 0.5); ap(h, s.doc2Lab, 9, 0.2, 0.4);
      ap(h, s.bot2, 9, 1.0, 0.5, { from: 0.7 }); ap(h, s.bot2Lab, 9, 1.3, 0.4);
      ap(h, s.per, 10, 0.3, 0.5, { from: 0.7 }); ap(h, s.perLab, 10, 0.6, 0.4);
      s.ar.forEach((a, i) => ap(h, a, 11, 0.3 + 0.4 * i, 0.5, { from: 1 }));
      ap(h, s.pp, 12, 0.5, 0.5, { dy: 10 }); ap(h, s.ppOk, 13, 0.5, 0.4, { from: 0.4 });
      ap(h, s.pay, 14, 0.3, 0.5, { dy: 20 });
      ap(h, s.payOk, 15, 0.3, 0.4, { from: 0.4 });
      ap(h, s.payArr, 16, 0.3, 0.5, { from: 1 });
    }
  };

  /* ------------------------------------------------------------------ 8. twenty cases */
  SCENES.s08 = {
    build(h) {
      const s = {};
      s.q = h.label('?', 560, 500, { size: 240, weight: 800, color: C.tint3 });
      s.fig = h.label('0', 560, 500, { size: 240, weight: 800, color: C.navy });
      s.figLab = h.label('Twenty cases', 560, 650, { size: 40, weight: 700, color: C.navy });
      s.before = pill(h, 560, 845, 330, 64, 'Before features', { fill: C.navy, size: 28 });
      s.beforeHalo = ring(h, 560, 845, 370, 96);
      s.real = pill(h, 560, 750, 300, 64, 'Real failures', { fill: C.blue, size: 28 });
      s.quote = tile(h, 1330, 460, 860, 190, ['Anthropic says 20 to 50 simple tasks drawn', 'from real failures is enough to start.'], { size: 32, lh: 52, fill: C.tint1 });
      s.qHalo = ring(h, 1330, 460, 890, 220);
      s.track = h.el('rect', { x: 1000, y: 740, width: 760, height: 40, rx: 20, fill: C.tint2 });
      s.fill = h.el('rect', { x: 1000, y: 740, width: 0, height: 40, rx: 20, fill: C.blue });
      s.tick = h.el('line', { x1: 1633, y1: 715, x2: 1633, y2: 805, stroke: C.navy, 'stroke-width': 4, 'stroke-dasharray': '8 8' });
      s.tickLab = h.label('Past 100', 1633, 680, { size: 28, weight: 700, color: C.navy });
      s.barLab = h.label('Mature suites grow', 1380, 850, { size: 28, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      const qp = h.seg(0, 0.2, 0.5, 'out');
      const cp = h.seg(6, 0, 1.4, 'out');
      h.set(s.q, { o: qp * (1 - h.seg(6, 0, 0.3)), s: 0.9 + 0.1 * qp + 0.04 * pulse(h, 1, 0, 1.4) });
      s.fig.textContent = String(Math.round(20 * cp));
      h.set(s.fig, { o: cp > 0 ? 1 : 0, s: 1 + 0.06 * pulse(h, 13, 0, 1.2) });
      ap(h, s.quote, 2, 0.2, 0.6, { from: 0.92 });
      h.set(s.qHalo, { o: h.seg(4, 0, 0.5) * (1 - h.seg(6, 0, 0.5)) });
      ap(h, s.figLab, 6, 1.2, 0.5); ap(h, s.before, 7, 0.2, 0.5, { dy: 10 });
      ap(h, s.real, 8, 0.3, 0.5, { dy: 10 });
      h.set(s.beforeHalo, { o: h.seg(10, 0, 0.5) * (1 - h.seg(13, 0, 0.5)) });
      ap(h, s.track, 15, 0.2, 0.5, { from: 1 }); ap(h, s.barLab, 15, 0.5, 0.5);
      const fp = h.seg(16, 0.2, 1.0, 'out') * 127 + h.seg(18, 0.2, 1.6, 'inOut') * (760 - 127);
      s.fill.setAttribute('width', fp); h.set(s.fill, { o: h.seg(16, 0.2, 0.2) });
      ap(h, s.tick, 17, 0.2, 0.5, { from: 1 }); ap(h, s.tickLab, 17, 0.4, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 9. one case */
  SCENES.s09 = {
    build(h) {
      const s = {};
      s.p1 = h.group();
      s.t1 = tile(h, 380, 560, 380, 100, '25 SQL questions', { size: 30, parent: s.p1 });
      s.a1 = h.arrow(585, 560, 720, 560, { w: 9, parent: s.p1 });
      s.t2 = tile(h, 900, 560, 330, 100, 'Known answers', { size: 30, parent: s.p1 });
      s.a2 = h.arrow(1075, 560, 1215, 560, { w: 9, parent: s.p1 });
      s.t3 = tile(h, 1380, 560, 300, 100, 'Exact match', { size: 30, parent: s.p1 });
      s.stop = h.badge(1510, 520, 'stop', 24);
      s.okE = h.badge(1510, 520, 'ok', 24);
      s.fixT = tile(h, 1380, 780, 400, 90, 'Missing description', { size: 28, fill: C.tint1, parent: s.p1 });
      s.fixA = h.dotted('M1380,615 L1380,725', { w: 6, parent: s.p1 });
      s.fixOk = h.badge(1560, 745, 'ok', 22);
      // phase 2
      s.panel = h.group();
      h.card(610, 610, 1040, 640, { parent: s.panel });
      s.edges = [h.card(610, 636, 1000, 640, { fill: C.tint1, shadow: false }), h.card(610, 654, 960, 640, { fill: C.tint2, shadow: false })];
      const J = ['{', '"id": "late-order-8812",', '"input": "Where is order 8812?",', '"carrier_data": "customs hold, port closure",',
        '"expected": "Note names both delay causes",', '"check": "Note mentions customs and port",', '"kind": "awkward"', '}'];
      s.hl = [[1, 3], [4, 4], [5, 5], [6, 6]].map(r => h.el('rect', { x: 120, y: 360 + 68 * r[0] - 32, width: 970, height: 68 * (r[1] - r[0] + 1) - 4, rx: 14, fill: C.blue, opacity: 1 }));
      s.lines = J.map((t, i) => h.label(t, (i === 0 || i === 7) ? 150 : 190, 360 + 68 * i, { anchor: 'start', size: 28, weight: 600, color: C.ink }));
      const CY = [450, 560, 670, 780], CT = ['Input', 'Expected result', 'Check', 'Normal and awkward'], GY = [496, 632, 700, 768];
      s.calls = CT.map((t, i) => {
        const g = h.group();
        h.line(`M1100,${GY[i]} C1170,${GY[i]} 1170,${CY[i]} 1240,${CY[i]}`, { w: 5, color: C.tint3, parent: g });
        tile(h, 1500, CY[i], 480, 76, t, { size: 30, weight: 700, color: C.navy, fill: C.tint1, parent: g });
        return g;
      });
      s.exp = h.group();
      s.pill = pill(h, 1490, 880, 260, 58, '20+ cases', { fill: C.blue, size: 28 });
      s.pers = [1390, 1600].map(x => h.person(x, 850, 0.6));
      s.same = pill(h, 1495, 970, 260, 52, 'Same verdict', { fill: C.navy, size: 24 });
      s.perOk = h.badge(1495, 860, 'ok', 22);
      return s;
    },
    update(h, s) {
      const out1 = 1 - h.seg(5, 0, 0.5);
      h.set(s.p1, { o: out1 });
      ap(h, s.t1, 0, 0.2, 0.5, { dx: -20 }); ap(h, s.t2, 0, 1.2, 0.5, { dx: -20 }); ap(h, s.t3, 0, 2.2, 0.5, { dx: -20 });
      h.set(s.a1, { o: h.seg(0, 1.0, 0.4) * out1 }); h.set(s.a2, { o: h.seg(0, 2.0, 0.4) * out1 });
      const sp = h.seg(3, 0.8, 0.4), okp = h.seg(4, 0.4, 0.4);
      h.set(s.stop, { o: sp * (1 - okp) * out1, s: 0.4 + 0.6 * sp });
      h.set(s.okE, { o: okp * out1, s: 0.4 + 0.6 * okp });
      const fp = h.seg(3, 1.8, 0.5);
      h.set(s.fixT, { o: fp * out1, y: 20 * (1 - fp) }); h.set(s.fixA, { o: fp * out1 });
      h.set(s.fixOk, { o: okp * out1, s: 0.4 + 0.6 * okp });
      // phase 2
      const pp = h.seg(5, 0.7, 0.6, 'out');
      h.set(s.panel, { o: pp, s: 0.95 + 0.05 * pp });
      h.set(s.edges[0], { o: h.seg(15, 0, 0.5) }); h.set(s.edges[1], { o: h.seg(15, 0.4, 0.5) });
      s.lines.forEach((l, i) => ap(h, l, 6, 0.3 + 0.4 * i, 0.4, { dx: 10, from: 1 }));
      const G = [[7, 8], [9, 10], [11, 12], [13, 14]];
      s.calls.forEach((c, i) => {
        const on = h.seg(G[i][0], 0.2, 0.5), later = i < 3 ? h.seg(G[i + 1][0], 0, 0.5) : 0;
        h.set(c, { o: on * (1 - 0.65 * later) * (1 - 0.65 * h.seg(17, 0, 0.5)) * (1 - h.seg(19, 0, 0.4)), x: 20 * (1 - on) });
      });
      s.hl.forEach((r, i) => {
        const on = h.seg(G[i][0], 0.2, 0.5), nxt = i < 3 ? h.seg(G[i + 1][0], 0, 0.4) : h.seg(17, 0, 0.4);
        r.setAttribute('opacity', 0.14 * on * (1 - nxt));
      });
      ap(h, s.pill, 17, 0.2, 0.5, { dy: 10 });
      h.set(s.pill, { o: h.seg(17, 0.2, 0.5) * (1 - h.seg(19, 0, 0.4)), y: 10 * (1 - h.seg(17, 0.2, 0.5)) });
      ap(h, s.pers[0], 19, 0.3, 0.5, { from: 0.7 }); ap(h, s.pers[1], 19, 0.6, 0.5, { from: 0.7 });
      ap(h, s.perOk, 19, 1.2, 0.4, { from: 0.4 });
      ap(h, s.same, 20, 0.3, 0.5, { dy: 10 });
    }
  };

  /* ------------------------------------------------------------------ 10. build now */
  SCENES.s10 = {
    build(h) {
      const s = {};
      s.left = h.group();
      h.card(520, 520, 760, 540, { parent: s.left });
      s.lHead = pill(h, 520, 310, 260, 60, 'Build later', { fill: C.grey, size: 30 });
      s.wait = tile(h, 520, 420, 520, 80, 'Wait for hundreds', { size: 30, fill: C.tint1, shadow: false });
      s.hard = tile(h, 520, 540, 520, 80, 'Hard to rebuild', { size: 30, fill: C.tint1, shadow: false });
      s.hWarn = h.badge(790, 505, 'warn', 22);
      s.nobody = tile(h, 520, 660, 520, 80, 'Nobody remembers why', { size: 28, fill: C.tint1, shadow: false });
      s.right = h.group();
      h.card(1400, 520, 760, 540, { parent: s.right });
      s.rHead = pill(h, 1400, 310, 260, 60, 'Build now', { fill: C.blue, size: 30 });
      s.fresh = tile(h, 1400, 410, 520, 76, 'Fresh failures', { size: 30, fill: C.tint1, shadow: false });
      s.freshHalo = ring(h, 1400, 410, 548, 100, 5);
      s.twenty = tile(h, 1400, 515, 520, 76, 'Twenty from failures', { size: 30, fill: C.tint1, shadow: false });
      s.tOk = h.badge(1630, 480, 'ok', 22);
      s.docs = [0, 1, 2, 3, 4].map(i => iconDoc(h, 1200 + 100 * i, 640, 1.3));
      s.docOks = [0, 1, 2, 3, 4].map(i => h.badge(1200 + 100 * i + 22, 612, 'ok', 14));
      s.docLab = h.label('First five cases', 1400, 725, { size: 28, weight: 700, color: C.navy });
      s.halo = ring(h, 1400, 520, 780, 560);
      s.quote = tile(h, 960, 900, 1500, 84, 'Hamel Husain advises, “Start with error analysis, not infrastructure.”', { size: 30, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      const dim = 1 - 0.6 * h.seg(16, 0, 0.5);
      const lp = h.seg(0, 0.2, 0.6, 'out');
      h.set(s.left, { o: lp * dim, s: 0.92 + 0.08 * lp });
      const q1 = h.seg(0, 0.5, 0.5, 'out');
      h.set(s.lHead, { o: q1 * dim, s: 0.9 + 0.1 * q1 });
      const w = h.seg(1, 0.3, 0.5, 'out'); h.set(s.wait, { o: w * dim, x: 30 * (1 - w) });
      const hd = h.seg(3, 0.3, 0.5, 'out'); h.set(s.hard, { o: hd * dim, x: 30 * (1 - hd) });
      const hw = h.seg(3, 1.3, 0.4); h.set(s.hWarn, { o: hw * dim, s: 0.4 + 0.6 * hw });
      const nb = h.seg(5, 0.3, 0.5, 'out'); h.set(s.nobody, { o: nb * dim, x: 30 * (1 - nb) });
      const rp = h.seg(6, 0.2, 0.6, 'out');
      h.set(s.right, { o: rp, s: 0.92 + 0.08 * rp });
      const rh = h.seg(6, 0.6, 0.5, 'out'); h.set(s.rHead, { o: rh, s: 0.9 + 0.1 * rh });
      ap(h, s.fresh, 7, 0.3, 0.5, { dx: -30 });
      h.set(s.freshHalo, { o: h.seg(8, 0, 0.5) * (1 - h.seg(10, 0, 0.4)) });
      ap(h, s.twenty, 10, 0.5, 0.5, { dx: -30 }); ap(h, s.tOk, 11, 0.3, 0.4, { from: 0.4 });
      ap(h, s.quote, 12, 0.3, 0.6, { dy: 20 });
      h.set(s.halo, { o: h.seg(14, 0, 0.5) * (1 - h.seg(18, 0, 0.5)) });
      s.docs.forEach((d, i) => ap(h, d, 18, 0.2 + 0.25 * i, 0.4, { from: 0.7 }));
      ap(h, s.docLab, 18, 0.6, 0.5);
      s.docOks.forEach((b, i) => ap(h, b, 19, 0.2 + 0.4 * i, 0.35, { from: 0.4 }));
    }
  };

  /* ------------------------------------------------------------------ 11. summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      const T = ['Criteria are yes-or-no, checked in a minute', 'One requirement per line, mistakes ruled out',
        'Self-check is a first pass', 'Twenty real cases before features', 'Case holds input, expected, check'];
      s.tiles = T.map((t, i) => {
        const g = h.group(), y = 310 + 130 * i;
        h.card(640, y, 1120, 96, { fill: C.tint1, stroke: C.tint2, shadow: false, parent: g });
        h.label(String(i + 1), 150, y, { size: 32, weight: 700, color: C.grey, parent: g });
        h.label(t, 210, y, { anchor: 'start', size: 32, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.glow = T.map((t, i) => h.card(640, 310 + 130 * i, 1120, 96, { fill: 'none', stroke: C.blue, sw: 5, shadow: false }));
      s.bot = h.bot(1580, 480, 1.1);
      s.botLab = h.label('Shipment agent', 1580, 600, { size: 28, weight: 700, color: C.navy });
      s.stack = h.group();
      h.card(1600, 780, 280, 60, { parent: s.stack });
      h.card(1590, 750, 280, 60, { parent: s.stack });
      docCard(h, 1580, 720, 280, 60, 'Case', { size: 24, parent: s.stack });
      s.stackHalo = ring(h, 1590, 750, 330, 150);
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0.2, 0.6, { from: 0.7 }); ap(h, s.botLab, 0, 0.5, 0.5);
      ap(h, s.stack, 1, 0.2, 0.6, { from: 0.9 });
      const L = [[2, 0.3], [3, 0.4], [5, 0.2], [7, 0.3], [8, 0.3]];
      const all = h.seg(11, 0, 0.6);
      s.tiles.forEach((t, i) => {
        const p = h.seg(L[i][0], L[i][1], 0.5, 'out');
        h.set(t, { o: p, x: -30 * (1 - p) });
        const flash = h.seg(L[i][0], L[i][1] + 0.2, 0.4) * (1 - h.seg(L[i][0], L[i][1] + 2.0, 0.6));
        h.set(s.glow[i], { o: Math.max(flash, all) });
      });
      h.set(s.stackHalo, { o: h.seg(10, 0, 0.5) });
    }
  };
})();
