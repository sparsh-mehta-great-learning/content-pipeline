/* Agentic RAG: scene animations (Emily's bank-loan question, end to end).
 * Every action is anchored to a subtitle line with h.seg(lineIndex, offset, duration, ease).
 *
 * Copy this file for its motion technique only, never its timings, layouts or narration: it predates the current
 * rules. Some entrances here are faster than 0.5 s, some layouts use icons or four cards, and its script.json speaks
 * numbers as digits. The rules are in references/scene-design.md, scene-kinds.md and animation-patterns.md.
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
  function iconSearch(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent);
    h.el('circle', { cx: cx - 6 * sc, cy: cy - 6 * sc, r: 18 * sc, fill: C.tint1, stroke: C.blue, 'stroke-width': 6 * sc }, g);
    h.el('line', { x1: cx + 7 * sc, y1: cy + 7 * sc, x2: cx + 24 * sc, y2: cy + 24 * sc, stroke: C.blue, 'stroke-width': 8 * sc, 'stroke-linecap': 'round' }, g);
    return g;
  }
  function iconServer(h, cx, cy, sc = 1, parent) {
    const g = h.group(parent);
    for (let k = 0; k < 3; k++) {
      const y = cy - 27 * sc + k * 20 * sc;
      h.el('rect', { x: cx - 30 * sc, y, width: 60 * sc, height: 15 * sc, rx: 6 * sc, fill: C.blue }, g);
      h.el('circle', { cx: cx - 20 * sc, cy: y + 7.5 * sc, r: 3.5 * sc, fill: C.white }, g);
    }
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
  function into(parent, el) { parent.appendChild(el); return el; }
  function head(h, d, x, y, col) {          // arrow head, pointing right, tip at (x, y)
    return h.el('path', { d: `M${x},${y} L${x - 38},${y - 22} L${x - 38},${y + 22} Z`, fill: col || C.blue, stroke: col || C.blue, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  }
  /* appear: fade + scale + slide, anchored to a line. Returns progress. */
  function ap(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, o.ease || 'out');
    const f = o.from === undefined ? 0.88 : o.from;
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }

  /* ------------------------------------------------------------------ 1. question */
  SCENES.question = {
    build(h) {
      const s = {};
      s.priya = h.person(270, 470, 1.4);
      s.priyaLab = h.label('Emily', 270, 640, { size: 32, weight: 700, color: C.navy });
      s.facts = tile(h, 270, 745, 360, 112, ['Earns $8,000 a month', 'Wants a $400,000 loan'], { size: 25, lh: 36, fill: C.tint1, shadow: false });
      s.bot = h.bot(1650, 470, 1.5);
      s.botLab = h.label('Loan assistant', 1650, 640, { size: 30, weight: 700, color: C.navy });
      const b = h.group();
      h.card(960, 310, 900, 150, { fill: C.white, stroke: C.tint3, parent: b });
      h.el('path', { d: 'M540,383 L452,448 L640,383 Z', fill: C.white }, b);
      h.el('path', { d: 'M540,385 L452,448 L640,385', fill: 'none', stroke: C.tint3, 'stroke-width': 2, 'stroke-linejoin': 'round' }, b);
      h.label('Can I get a $400,000 mortgage?', 960, 282, { size: 36, weight: 700, color: C.navy, parent: b });
      h.label('At what rate? Which documents?', 960, 340, { size: 32, weight: 600, color: C.ink, parent: b });
      s.bubble = b;
      s.chips = ['Eligibility', 'Rate', 'Documents'].map((t, i) => pill(h, 660 + 300 * i, 520, 260, 84, t, { fill: C.blue, size: 32 }));
      s.shaft = h.line('M520,760 L1540,760', { w: 10 });
      s.head = head(h, null, 1580, 760);
      s.passLab = h.label('one pass', 1040, 815, { size: 32, weight: 700, color: C.navy });
      s.loop = h.dotted('M1650,700 C1650,1000 470,1000 470,860', { w: 7 });
      s.noLoop = h.label('no loop', 1060, 888, { size: 32, weight: 700, color: C.navy });
      s.badge = h.badge(1060, 946, 'stop', 30);
      return s;
    },
    update(h, s) {
      ap(h, s.priya, 0, 0, 0.6, { from: 0.7, dy: 20 });
      ap(h, s.priyaLab, 0, 0.3, 0.5);
      ap(h, s.facts, 0, 1.0, 0.6, { dy: 14 });
      ap(h, s.bot, 1, 0, 0.6, { from: 0.7, dy: 20 });
      ap(h, s.botLab, 1, 0.3, 0.5);
      ap(h, s.bubble, 1, 0.9, 0.6, { dy: 14 });
      s.chips.forEach((c, i) => ap(h, c, 1, 2.2 + 0.45 * i, 0.6, { dy: -120, from: 0.9 }));
      drawIn(h, s.shaft, h.seg(2, 0, 1.4, 'inOut'));
      ap(h, s.head, 2, 1.3, 0.25, { from: 1 });
      ap(h, s.passLab, 2, 1.4, 0.5);
      ap(h, s.loop, 2, 2.2, 0.7, { from: 1 });
      ap(h, s.noLoop, 2, 3.0, 0.5);
      ap(h, s.badge, 2, 2.9, 0.5, { from: 0.4 });
    }
  };

  /* ------------------------------------------------------------------ 2. vanilla */
  SCENES.vanilla = {
    build(h) {
      const s = {};
      const Y = 420;
      s.q = tile(h, 250, Y, 300, 150, ['Emily’s', 'question'], { size: 34, lh: 46, fill: C.tint1 });
      s.a1 = h.arrow(410, Y, 650, Y, { w: 10 });
      s.db = dbIcon(h, 730, Y - 5, 130, 150);
      s.dbLab = h.label('Retrieve', 730, Y + 125, { size: 38, weight: 700, color: C.navy });
      s.a2 = h.arrow(810, Y, 1110, Y, { w: 10 });
      s.bot = h.bot(1230, Y - 5, 1.2);
      s.botLab = h.label('Generate', 1230, Y + 125, { size: 38, weight: 700, color: C.navy });
      s.a3 = h.arrow(1320, Y, 1450, Y, { w: 10 });
      s.drop = h.dotted(`M730,${Y + 165} L730,660`, { w: 6 });
      s.chunks = ['Mortgage brochure', 'Last year’s rates', 'Loan FAQ'].map((t, i) => docCard(h, 730, 710 + 100 * i, 420, 84, t, { size: 28 }));
      s.flow = h.dotted(`M960,810 C1120,810 1180,660 1225,${Y + 70}`, { w: 6 });
      s.path = h.el('path', { d: `M960,810 C1120,810 1180,660 1225,${Y + 70}`, fill: 'none', stroke: 'none' });
      s.fly = [0, 1, 2].map(() => iconDoc(h, 960, 810, 1.3));
      s.ans = tile(h, 1650, Y, 360, 210, ['Yes, $400,000', 'at 7.5 percent.', 'Bring your ID.'], { size: 30, lh: 42 });
      s.ansRed = h.card(1650, Y, 360, 210, { fill: 'none', stroke: C.red, sw: 6, shadow: false });
      s.stop = h.badge(1782, Y - 100, 'stop', 32);
      return s;
    },
    update(h, s) {
      ap(h, s.q, 0, 0, 0.5);
      ap(h, s.a1, 0, 0.5, 0.4, { from: 1, dx: -20 });
      ap(h, s.db, 0, 0.9, 0.5); ap(h, s.dbLab, 0, 1.1, 0.4);
      ap(h, s.a2, 0, 1.5, 0.4, { from: 1, dx: -20 });
      ap(h, s.bot, 0, 1.9, 0.5); ap(h, s.botLab, 0, 2.1, 0.4);
      ap(h, s.drop, 1, 0, 0.4, { from: 1 });
      s.chunks.forEach((c, i) => ap(h, c, 1, 0.3 + 0.5 * i, 0.5, { dy: -40 }));
      ap(h, s.flow, 2, 0, 0.5, { from: 1 });
      s.fly.forEach((f, i) => {
        const p = h.seg(2, 0.3 + 0.35 * i, 1.3, 'inOut'), pt = h.along(s.path, p);
        h.set(f, { x: pt.x - 960, y: pt.y - 810, o: p > 0 ? 1 - clamp((p - 0.85) / 0.15) : 0, s: 1 - 0.4 * p });
      });
      ap(h, s.a3, 2, 2.4, 0.4, { from: 1, dx: -20 });
      ap(h, s.ans, 2, 2.8, 0.6, { from: 0.8 });
      h.set(s.ansRed, { o: h.seg(3, 0, 0.5) });
      ap(h, s.stop, 3, 0.3, 0.5, { from: 0.4 });
    }
  };

  /* ------------------------------------------------------------------ 3. fails */
  SCENES.fails = {
    build(h) {
      const s = {};
      s.ban = h.group();
      h.line('M680,288 L880,288', { w: 8, parent: s.ban });
      h.el('path', { d: 'M914,288 L876,266 L876,310 Z', fill: C.blue, stroke: C.blue, 'stroke-width': 4, 'stroke-linejoin': 'round' }, s.ban);
      h.dotted('M890,258 C890,205 690,205 690,258', { w: 6, parent: s.ban });
      h.label('No loop', 960, 290, { anchor: 'start', size: 44, weight: 700, color: C.navy, parent: s.ban });
      s.banBadge = h.badge(790, 220, 'stop', 22);

      const wrap = s.wrap = h.group();
      const xs = [380, 960, 1540], titles = ['One search', 'No check', 'No tools'], caps = ['parts get lost', 'stale chunk used', 'no way to act'];
      s.cards = xs.map((x, i) => {
        const g = h.group(wrap);
        h.card(x, 660, 520, 520, { parent: g });
        pill(h, x, 462, 320, 64, titles[i], { size: 34, parent: g });
        h.label(caps[i], x, 868, { size: 28, weight: 600, color: C.grey, parent: g });
        return g;
      });
      // card 1: three questions become one query
      const x1 = xs[0];
      s.c1 = {
        chips: ['Eligibility', 'Rate', 'Documents'].map((t, i) => pill(h, x1 - 120, 580 + 80 * i, 210, 60, t, { fill: C.blue, size: 26, parent: wrap })),
        lines: ['M365,580 L495,650', 'M365,660 L495,658', 'M365,740 L495,666'].map(d => h.line(d, { w: 5, color: C.tint3, parent: wrap })),
        mag: iconSearch(h, x1 + 150, 650, 1.7, wrap),
        lab: h.label('one query', x1 + 150, 735, { size: 26, weight: 700, color: C.navy, parent: wrap }),
        lost: into(wrap, h.badge(x1 - 12, 552, 'stop', 20))
      };
      // card 2: stale rate sheet looks similar
      const x2 = xs[1];
      s.c2 = {
        doc: docCard(h, x2, 600, 440, 96, 'Last year’s rates', { size: 30, parent: wrap }),
        warn: into(wrap, h.badge(x2 + 212, 558, 'warn', 26)),
        sim: h.label('looks similar', x2, 698, { size: 28, weight: 600, color: C.grey, parent: wrap }),
        track: h.el('rect', { x: x2 - 220, y: 738, width: 440, height: 24, rx: 12, fill: C.tint2 }, wrap),
        fill: h.el('rect', { x: x2 - 220, y: 738, width: 0, height: 24, rx: 12, fill: C.blue }, wrap)
      };
      // card 3: no tools
      const x3 = xs[2];
      s.c3 = ['Fetch a live rate', 'Do the math', 'Ask Emily'].map((t, i) => ({
        row: tile(h, x3, 580 + 95 * i, 440, 74, t, { size: 28, dx: -26, fill: C.tint1, shadow: false, parent: wrap }),
        bad: into(wrap, h.badge(x3 + 182, 580 + 95 * i, 'stop', 20))
      }));
      // closing question: the model itself
      s.ask = h.group();
      h.bot(960, 620, 1.8, { parent: s.ask });
      h.circle(1100, 470, 46, { fill: C.navy, parent: s.ask });
      h.label('?', 1100, 472, { size: 56, weight: 700, color: C.white, parent: s.ask });
      return s;
    },
    update(h, s) {
      ap(h, s.ban, 0, 0, 0.7, { from: 0.95 });
      ap(h, s.banBadge, 0, 1.0, 0.5, { from: 0.4 });
      h.set(s.wrap, { o: 1 - h.seg(4, 0, 0.5) });
      s.cards.forEach((c, i) => ap(h, c, i + 1, 0, 0.5, { dy: 24 }));
      // card 1
      s.c1.chips.forEach((c, i) => {
        const p = ap(h, c, 1, 0.5 + 0.3 * i, 0.4, { dx: -30 });
        if (i === 0) h.set(c, { o: p * (1 - 0.7 * h.seg(1, 2.6, 0.5)), s: 0.88 + 0.12 * p, x: -30 * (1 - p) });
      });
      s.c1.lines.forEach((l, i) => ap(h, l, 1, 1.6 + 0.2 * i, 0.4, { from: 1 }));
      ap(h, s.c1.mag, 1, 2.0, 0.5); ap(h, s.c1.lab, 1, 2.2, 0.4);
      ap(h, s.c1.lost, 1, 2.9, 0.4, { from: 0.4 });
      // card 2
      ap(h, s.c2.doc, 2, 0.5, 0.5);
      ap(h, s.c2.sim, 2, 1.3, 0.4);
      h.set(s.c2.track, { o: h.seg(2, 1.3, 0.4) });
      s.c2.fill.setAttribute('width', 440 * 0.92 * h.seg(2, 1.7, 1.0, 'out'));
      h.set(s.c2.fill, { o: h.seg(2, 1.7, 0.2) });
      ap(h, s.c2.warn, 2, 2.9, 0.4, { from: 0.4 });
      // card 3
      s.c3.forEach((r, i) => {
        ap(h, r.row, 3, 0.4 + 0.6 * i, 0.4, { dx: 30 });
        ap(h, r.bad, 3, 0.9 + 0.6 * i, 0.4, { from: 0.4 });
      });
      ap(h, s.ask, 4, 0.7, 0.6, { from: 0.7 });
    }
  };

  /* ------------------------------------------------------------------ 4. selfrag */
  SCENES.selfrag = {
    build(h) {
      const s = {};
      const X = [300, 740, 1180, 1620], CY = 700;
      s.bot = h.bot(960, 335, 0.85);
      s.botLab = h.label('Self-RAG model', 1075, 335, { anchor: 'start', size: 32, weight: 700, color: C.navy });
      s.links = X.map(x => h.dotted(`M960,396 C960,440 ${x},430 ${x},494`, { w: 6 }));
      const heads = ['Retrieve?', 'Relevant?', 'Supported?', 'Useful?'];
      const caps = ['search only when needed', 'drop stale chunks', 'no source, no claim', 'low score, rewrite'];
      s.cards = X.map((x, i) => {
        const g = h.group();
        h.card(x, CY, 380, 470, { parent: g });
        pill(h, x, 525, 280, 60, heads[i], { size: 30, parent: g });
        h.label(caps[i], x, 905, { size: 25, weight: 600, color: C.grey, parent: g });
        return g;
      });
      // 1. Retrieve?  skip a greeting, search for a rate
      const a = X[0];
      s.r1 = [['Say hello', 'skip', C.tint2, C.grey, 640], ['Today’s rate?', 'search', C.blue, C.white, 760]].map(r => ({
        row: tile(h, a, r[4], 340, 80, r[0], { size: 26, dx: -52, fill: C.tint1, shadow: false }),
        tag: pill(h, a + 112, r[4], 104, 46, r[1], { fill: r[2], color: r[3], size: 24 })
      }));
      // 2. Relevant?  drop the 2023 sheet, keep the 2025 sheet
      const b = X[1];
      s.r2 = {
        old: docCard(h, b, 640, 340, 76, 'Last year’s rates', { size: 26 }),
        bad: h.badge(b + 160, 604, 'stop', 22),
        arr: h.arrow(b, 692, b, 746, { w: 8 }),
        neu: docCard(h, b, 800, 340, 76, 'This year’s rates', { size: 26 }),
        good: h.badge(b + 160, 764, 'ok', 22)
      };
      // 3. Supported?  a claim with no source fails
      const c = X[2];
      s.r3 = {
        claim: tile(h, c, 640, 340, 90, ['You qualify', 'for $400,000'], { size: 26, lh: 34, fill: C.white }),
        arr: h.arrow(c, 700, c, 752, { w: 8 }),
        slot: (() => {
          const g = h.group();
          h.el('rect', { x: c - 170, y: 764, width: 340, height: 76, rx: 16, fill: 'none', stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '10 9' }, g);
          h.label('no matching chunk', c, 802, { size: 24, weight: 600, color: C.grey, parent: g });
          return g;
        })(),
        bad: h.badge(c + 165, 598, 'stop', 22)
      };
      // 4. Useful?  a low score triggers a rewrite
      const d = X[3];
      s.r4 = {
        dots: [0, 1, 2, 3, 4].map(k => h.circle(d - 128 + 64 * k, 640, 24, { fill: C.tint2 })),
        txt: h.label('2 of 5', d, 725, { size: 42, weight: 700, color: C.ink }),
        rew: pill(h, d, 810, 230, 60, 'Rewrite', { fill: C.blue, size: 28 })
      };
      // the loop is small
      const LP = 'M136,445 H1780 Q1820,445 1820,485 V915 Q1820,955 1780,955 H136 Q96,955 96,915 V485 Q96,445 136,445 Z';
      s.loop = h.dotted(LP, { w: 7, color: C.blue });
      s.loopPath = h.el('path', { d: LP, fill: 'none', stroke: 'none' });
      s.dot = h.circle(136, 445, 14, { fill: C.navy });
      s.loopLab = pill(h, 960, 990, 440, 46, 'one store, one search', { fill: C.blue, size: 26 });
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 });
      ap(h, s.botLab, 0, 0.4, 0.5);
      s.links.forEach((l, i) => h.set(l, { o: 0.4 * h.seg(0, 0.8 + 0.15 * i, 0.4) + 0.6 * h.seg(i + 1, 0, 0.4) }));
      s.cards.forEach((c, i) => h.set(c, { o: 0.35 * h.seg(0, 0.8 + 0.15 * i, 0.5) + 0.65 * h.seg(i + 1, 0, 0.5) }));
      // 1
      ap(h, s.r1[0].row, 1, 0.5, 0.5, { dx: -20 }); ap(h, s.r1[0].tag, 1, 1.4, 0.4);
      ap(h, s.r1[1].row, 1, 2.6, 0.5, { dx: -20 }); ap(h, s.r1[1].tag, 1, 3.5, 0.4);
      // 2
      const oldP = h.seg(2, 0.5, 0.5, 'out');
      h.set(s.r2.old, { o: oldP * (1 - 0.6 * h.seg(2, 2.3, 0.4)), s: 0.88 + 0.12 * oldP });
      ap(h, s.r2.bad, 2, 1.4, 0.4, { from: 0.4 });
      ap(h, s.r2.arr, 2, 2.5, 0.4, { from: 1, dy: -10 });
      ap(h, s.r2.neu, 2, 3.1, 0.5);
      ap(h, s.r2.good, 2, 4.0, 0.4, { from: 0.4 });
      // 3
      ap(h, s.r3.claim, 3, 0.5, 0.5);
      ap(h, s.r3.arr, 3, 1.9, 0.4, { from: 1, dy: -10 });
      ap(h, s.r3.slot, 3, 2.5, 0.5);
      ap(h, s.r3.bad, 3, 3.6, 0.4, { from: 0.4 });
      // 4
      s.r4.dots.forEach((d, k) => {
        ap(h, d, 4, 0.5 + 0.1 * k, 0.3);
        d.setAttribute('fill', k < 2 && h.seg(4, 1.4 + 0.5 * k, 0.2) > 0.5 ? C.yellow : C.tint2);
      });
      ap(h, s.r4.txt, 4, 2.6, 0.4);
      ap(h, s.r4.rew, 4, 3.6, 0.5);
      // loop
      ap(h, s.loop, 5, 0, 0.7, { from: 1 });
      const c5 = h.cue(5), q = ((h.t - c5.start - 0.4) / 4.5) % 1;
      const pt = h.along(s.loopPath, q < 0 ? 0 : q);
      h.set(s.dot, { x: pt.x - 136, y: pt.y - 445, o: h.t > c5.start + 0.4 ? h.seg(5, 0.4, 0.3) : 0 });
      ap(h, s.loopLab, 5, 1.0, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 5. agentic */
  SCENES.agentic = {
    build(h) {
      const s = {};
      const cx = 520, cy = 615, RX = 300, RY = 215;
      const A = `A${RX},${RY} 0 0 1`;
      const D = [`M${cx},${cy - RY} ${A} ${cx + RX},${cy}`, `M${cx + RX},${cy} ${A} ${cx},${cy + RY}`,
        `M${cx},${cy + RY} ${A} ${cx - RX},${cy}`, `M${cx - RX},${cy} ${A} ${cx},${cy - RY}`];
      s.segs = D.map(d => h.line(d, { w: 7 }));
      s.heads = s.segs.map(path => {
        const e = h.along(path, 0.76), a = e.angle * Math.PI / 180, L = 32, W = 18;
        const bx = e.x - Math.cos(a) * L, by = e.y - Math.sin(a) * L, nx = -Math.sin(a) * W, ny = Math.cos(a) * W;
        return h.el('path', { d: `M${e.x},${e.y} L${bx + nx},${by + ny} L${bx - nx},${by - ny} Z`, fill: C.blue, stroke: C.blue, 'stroke-width': 3, 'stroke-linejoin': 'round' });
      });
      s.ring = h.el('path', { d: `M${cx},${cy - RY} ${A} ${cx + RX},${cy} ${A} ${cx},${cy + RY} ${A} ${cx - RX},${cy} ${A} ${cx},${cy - RY}`, fill: 'none', stroke: 'none' });
      s.bot = h.bot(cx, cy - 5, 1.5);
      s.botLab = h.label('Agent', cx, cy + 132, { size: 32, weight: 700, color: C.navy });
      const N = [['Plan', cx, cy - RY], ['Act', cx + RX, cy], ['Observe', cx, cy + RY], ['Decide', cx - RX, cy]];
      s.nodes = N.map(n => pill(h, n[1], n[2], 210, 72, n[0], { size: 32 }));
      // toolbox
      const TY = [330, 490, 650, 810], tools = ['Policy search', 'Rate API', 'Calculator', 'Ask Emily'];
      s.tools = tools.map((t, i) => {
        const g = h.group(), y = TY[i];
        h.card(1500, y, 480, 120, { parent: g });
        if (i === 0) iconSearch(h, 1296, y - 2, 1.3, g);
        if (i === 1) iconServer(h, 1300, y, 1.3, g);
        if (i === 2) iconCalc(h, 1300, y, 1.2, g);
        if (i === 3) h.person(1300, y - 6, 0.5, { parent: g });
        h.label(t, 1372, y, { anchor: 'start', size: 32, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.links = TY.map(y => h.dotted(`M${cx + RX + 105},${cy} C1080,${cy} 1100,${y} 1256,${y}`, { w: 6 }));
      // Self-RAG sits inside Observe
      s.srag = tile(h, cx, 925, 310, 52, 'Self-RAG check', { r: 26, fill: C.white, stroke: C.blue, sw: 3, size: 24, color: C.blue, weight: 700, dx: 16 });
      s.sragOk = h.badge(cx - 122, 925, 'ok', 16);
      s.dot = h.circle(cx, cy - RY, 12, { fill: C.navy });
      s.pq = tile(h, cx, 285, 340, 64, 'Emily’s question', { size: 28, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 });
      ap(h, s.botLab, 0, 0.4, 0.5);
      s.tools.forEach((t, i) => ap(h, t, 0, 1.2 + 0.55 * i, 0.6, { dx: 60, from: 0.92 }));
      // Plan
      ap(h, s.nodes[0], 1, 0.3, 0.6, { from: 0.8 });
      // Act
      drawIn(h, s.segs[0], h.seg(2, 0, 0.8, 'inOut'));
      ap(h, s.heads[0], 2, 0.7, 0.2, { from: 1 });
      ap(h, s.nodes[1], 2, 0.7, 0.5, { from: 0.8 });
      s.links.forEach((l, i) => ap(h, l, 2, 1.6 + 0.3 * i, 0.4, { from: 1 }));
      // Observe
      drawIn(h, s.segs[1], h.seg(3, 0, 0.8, 'inOut'));
      ap(h, s.heads[1], 3, 0.7, 0.2, { from: 1 });
      ap(h, s.nodes[2], 3, 0.7, 0.5, { from: 0.8 });
      ap(h, s.srag, 3, 1.7, 0.5, { from: 0.9 });
      ap(h, s.sragOk, 3, 2.1, 0.4, { from: 0.4 });
      // Decide, then the loop closes
      drawIn(h, s.segs[2], h.seg(4, 0, 0.8, 'inOut'));
      ap(h, s.heads[2], 4, 0.7, 0.2, { from: 1 });
      ap(h, s.nodes[3], 4, 0.7, 0.5, { from: 0.8 });
      drawIn(h, s.segs[3], h.seg(4, 1.6, 0.9, 'inOut'));
      ap(h, s.heads[3], 4, 2.4, 0.2, { from: 1 });
      // a dot circles the finished loop
      const c4 = h.cue(4), t0 = c4.start + 3.0, q = ((h.t - t0) / 5) % 1;
      const pt = h.along(s.ring, h.t > t0 ? q : 0);
      h.set(s.dot, { x: pt.x - 520, y: pt.y - 400, o: h.t > t0 ? h.seg(4, 3.0, 0.3) : 0 });
      // Emily's question enters the loop
      const e = h.seg(5, 1.6, 0.8, 'inOut');
      h.set(s.pq, { o: h.seg(5, 0.3, 0.5) * (1 - h.seg(5, 2.2, 0.4)), y: 34 * e, s: 0.9 + 0.1 * h.seg(5, 0.3, 0.5) });
    }
  };

  /* ------------------------------------------------------------------ 6. plan */
  const ROWS = [440, 610, 780];
  function chip(h, text, y) { return tile(h, 370, y, 420, 110, text, { size: 40, weight: 700, color: C.navy, fill: C.white, stroke: C.tint3, sw: 3 }); }
  function numCircle(h, n, y) {
    const g = h.group();
    h.circle(118, y, 30, { fill: C.navy, parent: g });
    h.label(String(n), 118, y + 1, { size: 30, weight: 700, color: C.white, parent: g });
    return g;
  }
  function toolCard(h, cx, cy, text, icon) {
    const g = tile(h, cx, cy, 340, 120, text, { size: 30, dx: 40, weight: 700, color: C.navy });
    if (icon === 'search') iconSearch(h, cx - 108, cy - 2, 1.2, g);
    if (icon === 'server') iconServer(h, cx - 105, cy, 1.2, g);
    return g;
  }
  SCENES.plan = {
    build(h) {
      const s = {};
      s.q = tile(h, 370, 290, 420, 80, 'Emily’s question', { size: 32, fill: C.tint1 });
      s.elig = chip(h, 'Eligibility', ROWS[0]);
      s.rate = chip(h, 'Rate', ROWS[1]);
      s.docs = chip(h, 'Documents', ROWS[2]);
      s.nums = ROWS.map((y, i) => numCircle(h, i + 1, y));
      s.warnE = h.badge(584, ROWS[0] - 32, 'warn', 24);
      const lab = (t, y) => h.label(t, 700, y, { anchor: 'start', size: 34, weight: 700, color: C.navy });
      s.l1 = lab('Act', 420); s.l2 = lab('Observe', 620); s.l3 = lab('Decide', 820);
      // Act: Policy search returns the rule
      s.pol = toolCard(h, 1050, 420, 'Policy search', 'search');
      s.a1 = h.arrow(1235, 420, 1335, 420, { w: 10 });
      s.rule = (() => {
        const g = h.group();
        h.card(1585, 420, 470, 150, { fill: C.tint1, parent: g });
        h.label('At most 28 percent of income', 1585, 388, { size: 26, weight: 600, color: C.ink, parent: g });
        h.label('$2,240 a month', 1585, 444, { size: 34, weight: 700, color: C.navy, parent: g });
        return g;
      })();
      // Observe: the rule needs a payment, a payment needs a rate
      s.emi = tile(h, 1050, 620, 340, 96, 'Payment', { size: 38, weight: 700, color: C.navy });
      s.a2 = h.arrow(1235, 620, 1420, 620, { w: 10 });
      s.need = h.label('needs', 1327, 580, { size: 26, weight: 600, color: C.grey });
      s.rt = tile(h, 1585, 620, 300, 96, 'Rate', { size: 38, weight: 700, color: C.navy });
      s.warnR = h.badge(1735, 578, 'warn', 26);
      // Decide: Rate API first
      s.api = toolCard(h, 1050, 820, 'Rate API', 'server');
      s.a3 = h.arrow(1235, 820, 1335, 820, { w: 10 });
      s.first = pill(h, 1585, 820, 300, 80, 'call first', { fill: C.blue, size: 32 });
      return s;
    },
    update(h, s) {
      ap(h, s.q, 0, 0, 0.5);
      const chips = [[s.elig, ROWS[0]], [s.rate, ROWS[1]], [s.docs, ROWS[2]]];
      chips.forEach(([c, y], i) => {
        const p = h.seg(0, 0.8 + 0.7 * i, 0.6, 'out');
        let yy = -40 * (1 - p), o = p;
        if (i < 2) {                        // Eligibility and Rate swap places on the Decide line
          const out = h.seg(3, 2.3, 0.25), inn = h.seg(3, 2.7, 0.4);
          o = p * (inn > 0 ? inn : 1 - out);
          if (inn > 0) yy += i === 0 ? 170 : -170;
        }
        h.set(c, { o, y: yy, s: 0.9 + 0.1 * p });
      });
      s.nums.forEach((n, i) => ap(h, n, 0, 0.9 + 0.7 * i, 0.4, { from: 0.5 }));
      h.set(s.warnE, { o: h.seg(2, 2.6, 0.4) * (1 - h.seg(3, 2.3, 0.25)), s: 0.5 + 0.5 * h.seg(2, 2.6, 0.4) });
      // Act
      ap(h, s.l1, 1, 0, 0.4);
      ap(h, s.pol, 1, 0.3, 0.5);
      ap(h, s.a1, 1, 1.1, 0.4, { from: 1, dx: -20 });
      ap(h, s.rule, 1, 1.6, 0.6, { from: 0.85 });
      // Observe
      ap(h, s.l2, 2, 0, 0.4);
      ap(h, s.emi, 2, 0.3, 0.5);
      ap(h, s.a2, 2, 1.1, 0.4, { from: 1, dx: -20 });
      ap(h, s.need, 2, 1.4, 0.4);
      ap(h, s.rt, 2, 1.8, 0.5);
      ap(h, s.warnR, 2, 2.6, 0.4, { from: 0.4 });
      // Decide
      ap(h, s.l3, 3, 0, 0.4);
      ap(h, s.api, 3, 0.4, 0.5);
      ap(h, s.a3, 3, 1.2, 0.4, { from: 1, dx: -20 });
      ap(h, s.first, 3, 1.7, 0.5, { from: 0.85 });
    }
  };

  /* ------------------------------------------------------------------ 7. numbers */
  SCENES.numbers = {
    build(h) {
      const s = {};
      // Rate API
      s.api = (() => {
        const g = h.group();
        h.card(330, 440, 480, 250, { parent: g });
        iconServer(h, 190, 372, 1.1, g);
        h.label('Rate API', 250, 372, { anchor: 'start', size: 34, weight: 700, color: C.navy, parent: g });
        h.label('score 760', 330, 442, { size: 28, weight: 600, color: C.grey, parent: g });
        return g;
      })();
      s.apiRate = h.label('6.5 percent', 330, 514, { size: 50, weight: 700, color: C.blue });
      s.flow = h.arrow(590, 440, 872, 440, { w: 12 });
      // Calculator
      s.calc = (() => {
        const g = h.group();
        h.card(1240, 440, 700, 360, { parent: g });
        iconCalc(h, 960, 312, 0.8, g);
        h.label('Calculator', 1000, 312, { anchor: 'start', size: 32, weight: 700, color: C.navy, parent: g });
        [['Loan', 385], ['Rate', 440], ['Term', 495]].forEach(r => h.label(r[0], 930, r[1], { anchor: 'start', size: 30, weight: 600, color: C.grey, parent: g }));
        h.el('line', { x1: 930, y1: 536, x2: 1550, y2: 536, stroke: C.tint2, 'stroke-width': 3 }, g);
        h.label('Monthly payment', 930, 584, { anchor: 'start', size: 32, weight: 700, color: C.navy, parent: g });
        return g;
      })();
      const val = (t, y, o = {}) => h.label(t, 1550, y, { anchor: 'end', size: o.size || 32, weight: 700, color: o.color || C.ink });
      s.rateV = val('6.5 percent', 440, { color: C.blue });
      s.loanA = val('$400,000', 385); s.loanB = val('$350,000', 385);
      s.termV = val('30 years', 495);
      s.emiA = val('$2,528', 584, { size: 48, color: C.navy }); s.emiB = val('$2,212', 584, { size: 48, color: C.navy });
      // loop around the calculator (line 4)
      const LP = 'M908,234 H1572 Q1616,234 1616,278 V602 Q1616,646 1572,646 H908 Q864,646 864,602 V278 Q864,234 908,234 Z';
      s.loop = h.line(LP, { w: 6 });
      s.dot = h.circle(908, 234, 13, { fill: C.navy });
      // bars: her limit against the EMI
      const BX = 420;
      s.limLab = h.label('Her limit', 100, 770, { anchor: 'start', size: 32, weight: 700, color: C.navy });
      s.limBar = h.el('rect', { x: BX, y: 742, width: 0, height: 56, rx: 14, fill: C.blue });
      s.limVal = h.label('$2,240', BX + 750 + 26, 770, { anchor: 'start', size: 32, weight: 700, color: C.ink });
      s.limLine = h.el('line', { x1: BX + 750, y1: 722, x2: BX + 750, y2: 928, stroke: C.navy, 'stroke-width': 3, 'stroke-dasharray': '8 8' });
      s.emiLab = h.label('Payment', 100, 870, { anchor: 'start', size: 32, weight: 700, color: C.navy });
      s.redBar = h.el('rect', { x: BX, y: 842, width: 0, height: 56, rx: 14, fill: C.red });
      s.redVal = h.label('$2,528', BX + 846 + 26, 870, { anchor: 'start', size: 32, weight: 700, color: C.ink });
      s.stop = h.badge(BX + 846 + 190, 870, 'stop', 26);
      s.greenBar = h.el('rect', { x: BX, y: 842, width: 0, height: 56, rx: 14, fill: C.green });
      s.greenVal = h.label('$2,212', BX + 741 + 26, 870, { anchor: 'start', size: 32, weight: 700, color: C.ink });
      s.ok = h.badge(BX + 741 + 190, 870, 'ok', 26);
      s.pending = tile(h, 1620, 870, 400, 90, 'Documents: still open', { size: 28, fill: C.tint1, stroke: C.yellow, sw: 4, shadow: false });
      s.pendBadge = h.badge(1800, 836, 'warn', 24);
      return s;
    },
    update(h, s) {
      // 1. Rate API
      ap(h, s.api, 0, 0, 0.6, { dx: -20 });
      ap(h, s.apiRate, 0, 1.2, 0.6, { from: 0.8 });
      ap(h, s.flow, 0, 2.6, 0.5, { from: 1, dx: -30 });
      ap(h, s.calc, 0, 3.2, 0.6);
      ap(h, s.rateV, 0, 4.4, 0.5);
      // 2. 400,000 dollars gives 2,528
      ap(h, s.loanA, 1, 0.4, 0.4); ap(h, s.termV, 1, 1.1, 0.4);
      // (loan A / EMI A are faded out again on line 5; set below)
      // 3. bars
      ap(h, s.limLab, 2, 0, 0.4);
      s.limBar.setAttribute('width', 750 * h.seg(2, 0.2, 0.9, 'out')); h.set(s.limBar, { o: h.seg(2, 0.2, 0.2) });
      ap(h, s.limVal, 2, 1.0, 0.4);
      ap(h, s.limLine, 2, 0.4, 0.5, { from: 1 });
      ap(h, s.emiLab, 2, 1.3, 0.4);
      // 4. loop again around the calculator
      const lp = h.seg(3, 0, 1.6, 'inOut'), lo = lp > 0.001 ? 1 - h.seg(3, 2.7, 0.5) : 0;
      h.draw(s.loop, lp); h.set(s.loop, { o: lo });
      const pt = h.along(s.loop, lp);
      h.set(s.dot, { x: pt.x - 908, y: pt.y - 234, o: lo });
      // 5. 350,000 dollars gives 2,212 (old values fade out fully, then new ones fade in)
      h.set(s.loanA, { o: h.seg(1, 0.4, 0.4) * (1 - h.seg(4, 0.2, 0.25)), s: 0.88 + 0.12 * h.seg(1, 0.4, 0.4) });
      ap(h, s.loanB, 4, 0.55, 0.4);
      const eA = h.seg(1, 2.2, 0.6, 'out');
      h.set(s.emiA, { o: eA * (1 - h.seg(4, 1.0, 0.25)), s: 0.8 + 0.2 * eA });
      ap(h, s.emiB, 4, 1.35, 0.5, { from: 0.8 });
      const rOut = 1 - h.seg(4, 1.0, 0.3);
      s.redBar.setAttribute('width', 846 * h.seg(2, 1.5, 1.0, 'out')); h.set(s.redBar, { o: h.seg(2, 1.5, 0.2) * rOut });
      h.set(s.redVal, { o: h.seg(2, 2.4, 0.4) * rOut });
      h.set(s.stop, { o: h.seg(2, 3.0, 0.5) * rOut, s: 0.4 + 0.6 * h.seg(2, 3.0, 0.5) });
      s.greenBar.setAttribute('width', 741 * h.seg(4, 1.9, 1.0, 'out')); h.set(s.greenBar, { o: h.seg(4, 1.9, 0.2) });
      ap(h, s.greenVal, 4, 2.9, 0.4);
      ap(h, s.ok, 4, 3.5, 0.4, { from: 0.4 });
      // 6. documents still open
      ap(h, s.pending, 5, 0.4, 0.5);
      ap(h, s.pendBadge, 5, 0.9, 0.4, { from: 0.4 });
    }
  };

  /* ------------------------------------------------------------------ 8. answer */
  SCENES.answer = {
    build(h) {
      const s = {};
      const rows = [440, 610, 780];
      s.chips = ['Rate', 'Eligibility', 'Documents'].map((t, i) => chip(h, t, rows[i]));
      s.nums = rows.map((y, i) => numCircle(h, i + 1, y));
      s.ok0 = h.badge(552, rows[0], 'ok', 24);
      s.ok1 = h.badge(552, rows[1], 'ok', 24);
      s.docWarn = h.badge(552, rows[2], 'warn', 24);
      s.docOk = h.badge(552, rows[2], 'ok', 24);
      s.src = ['from Rate API', 'from Policy search and calculator', 'from Policy search']
        .map((t, i) => h.label(t, 370, rows[i] + 77, { size: 24, weight: 600, color: C.grey }));
      // checklist
      s.list = (() => {
        const g = h.group();
        h.card(1270, 400, 800, 340, { parent: g });
        h.label('W-2 employee', 1270, 285, { size: 34, weight: 700, color: C.navy, parent: g });
        return g;
      })();
      s.items = ['ID', 'Pay stubs', 'Bank statements'].map((t, i) => h.label(t, 1010, 360 + 72 * i, { anchor: 'start', size: 36, weight: 600, color: C.ink }));
      s.ticks = [0, 1, 2].map(i => h.badge(950, 360 + 72 * i, 'ok', 20));
      // answer
      s.pill = pill(h, 1270, 650, 220, 58, 'Answer', { size: 30 });
      s.pillOk = h.badge(1420, 650, 'ok', 26);
      const T = [[985, 'Eligibility', 'Up to $350,000'], [1270, 'Rate', '6.5 percent'], [1555, 'Documents', '3 documents']];
      s.tiles = T.map(t => {
        const g = h.group();
        h.card(t[0], 810, 270, 150, { fill: C.tint1, parent: g });
        h.label(t[1], t[0], 772, { size: 24, weight: 600, color: C.grey, parent: g });
        h.label(t[2], t[0], 824, { size: 28, weight: 700, color: C.navy, parent: g });
        return g;
      });
      return s;
    },
    update(h, s) {
      s.chips.forEach((c, i) => ap(h, c, -1, 0.1 * i, 0.5, { from: 0.92 }));
      s.nums.forEach((n, i) => ap(h, n, -1, 0.1 * i, 0.5, { from: 0.6 }));
      ap(h, s.ok0, -1, 0.5, 0.4, { from: 0.4 });
      ap(h, s.ok1, -1, 0.6, 0.4, { from: 0.4 });
      // 1. documents are the open part: checklist appears
      h.set(s.docWarn, { o: h.seg(-1, 0.7, 0.4) * (1 - h.seg(2, 0, 0.25)), s: 0.4 + 0.6 * h.seg(-1, 0.7, 0.4) });
      ap(h, s.list, 0, 0.5, 0.6, { from: 0.9 });
      // 2. salaried applicants: three items tick in
      s.items.forEach((it, i) => ap(h, it, 1, 0.3 + 0.9 * i, 0.4, { dx: 20 }));
      s.ticks.forEach((t, i) => ap(h, t, 1, 0.7 + 0.9 * i, 0.35, { from: 0.4 }));
      // 3. every part answered, each with a source
      ap(h, s.docOk, 2, 0.3, 0.4, { from: 0.4 });
      s.src.forEach((t, i) => ap(h, t, 2, 0.9 + 0.5 * i, 0.4));
      // 4. the answer
      ap(h, s.pill, 3, 0, 0.5);
      s.tiles.forEach((t, i) => ap(h, t, 3, 0.6 + 0.6 * i, 0.5, { dy: 20 }));
      ap(h, s.pillOk, 3, 2.6, 0.4, { from: 0.4 });
    }
  };

  /* ------------------------------------------------------------------ 9. recap */
  SCENES.recap = {
    build(h) {
      const s = {};
      const X = [340, 960, 1580], names = ['Vanilla RAG', 'Self-RAG', 'Agentic RAG'], caps = ['no loop', 'small loop', 'full loop'];
      const arrow = (g, x, y, len) => {
        h.line(`M${x - len},${y} L${x + len - 34},${y}`, { w: 9, parent: g });
        h.el('path', { d: `M${x + len},${y} L${x + len - 38},${y - 22} L${x + len - 38},${y + 22} Z`, fill: C.blue, stroke: C.blue, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      };
      s.cols = X.map((x, i) => {
        const g = h.group();
        h.card(x, 625, 500, 590, { parent: g });
        h.label(names[i], x, 385, { size: 38, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.icons = X.map((x, i) => {
        const g = h.group();
        if (i === 0) arrow(g, x, 490, 100);
        if (i === 1) {
          arrow(g, x, 505, 100);
          h.el('ellipse', { cx: x, cy: 452, rx: 52, ry: 32, fill: 'none', stroke: C.blue, 'stroke-width': 7 }, g);
        }
        if (i === 2) {
          h.el('ellipse', { cx: x, cy: 490, rx: 112, ry: 52, fill: 'none', stroke: C.blue, 'stroke-width': 7 }, g);
          [[112, 0], [-112, 0], [0, 52], [0, -52]].forEach(d => h.circle(x + d[0], 490 + d[1], 14, { fill: C.navy, parent: g }));
        }
        return g;
      });
      s.caps = X.map((x, i) => h.label(caps[i], x, 606, { size: 30, weight: 700, color: C.grey }));
      const R = [
        [['Yes, $400,000', 'at 7.5 percent'], C.red, 'stop'],
        [['Right rate,', 'eligibility unchecked'], C.yellow, 'warn'],
        [['Up to $350,000', 'at 6.5 percent,', 'papers listed'], C.green, 'ok']
      ];
      s.res = R.map((r, i) => tile(h, X[i], 765, 440, 220, r[0], { size: 30, lh: 42, stroke: r[1], sw: 5, fill: C.white }));
      s.bad = R.map((r, i) => h.badge(X[i] + 205, 664, r[2], 28));
      s.glow = h.card(X[2], 625, 500, 590, { fill: 'none', stroke: C.blue, sw: 6, shadow: false });
      return s;
    },
    update(h, s) {
      s.cols.forEach((c, i) => {
        ap(h, c, 0, 0.2 + 0.9 * i, 0.5, { dy: 20 });
        ap(h, s.icons[i], 0, 0.5 + 0.9 * i, 0.5, { from: 0.85 });
        ap(h, s.caps[i], 0, 0.8 + 0.9 * i, 0.4);
      });
      s.res.forEach((r, i) => {
        ap(h, r, i + 1, 0.3, 0.6, { from: 0.85 });
        ap(h, s.bad[i], i + 1, 1.2, 0.4, { from: 0.4 });
      });
      h.set(s.glow, { o: h.seg(3, 1.9, 0.6) });
    }
  };
})();
