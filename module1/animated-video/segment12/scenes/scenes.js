/* Traces and Fixes: scene animations. Every action is anchored to a subtitle line with h.seg(line, offset, duration). */
(function () {
  const C = GL.C;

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
    return tile(h, cx, cy, w, hh, s, { r: hh / 2, fill: o.fill || C.navy, stroke: o.fill || C.navy, color: o.color || C.white,
      size: o.size || 28, weight: 700, shadow: o.shadow, parent: o.parent, lh: o.lh });
  }
  function frame(h, cx, cy, w, hh, col, sw, r) {
    return h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: r === undefined ? 22 : r, fill: 'none', stroke: col, 'stroke-width': sw || 6 });
  }
  function A(h, el, i, off, d, o = {}) {
    const p = h.seg(i, off, d === undefined ? 0.5 : d, 'out');
    const f = o.from === undefined ? 0.9 : o.from;
    h.set(el, { o: p * (o.m === undefined ? 1 : o.m), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function pulse(h, i, off, dur) { return Math.sin(Math.PI * h.seg(i, off, dur, 'lin')); }
  function ring(h, cx, cy, r, w, label, lsize) {
    const g = h.group();
    h.el('circle', { cx, cy, r, fill: 'none', stroke: C.tint2, 'stroke-width': w }, g);
    const arc = h.el('circle', { cx, cy, r, fill: 'none', stroke: C.blue, 'stroke-width': w,
      transform: `rotate(-90 ${cx} ${cy})`, 'stroke-dasharray': '0 9999' }, g);
    const txt = h.label(label, cx, cy, { size: lsize || 56, weight: 700, color: C.navy, parent: g });
    return { g, arc, txt, len: 2 * Math.PI * r };
  }
  function setRing(rg, frac, text, col) {
    rg.arc.setAttribute('stroke-dasharray', `${rg.len * frac} ${rg.len * 2}`);
    if (col) rg.arc.setAttribute('stroke', col);
    rg.txt.textContent = text;
  }
  function numCircle(h, n, cx, cy) {
    const g = h.group();
    h.circle(cx, cy, 34, { fill: C.blue, parent: g });
    h.label(String(n), cx, cy, { size: 34, weight: 700, color: C.white, parent: g });
    return g;
  }
  function toggle(h, cx, cy, text) {
    const g = h.group();
    h.card(cx, cy, 700, 120, { parent: g });
    h.label(text, cx - 320, cy, { anchor: 'start', size: 34, weight: 700, color: C.navy, parent: g });
    h.el('rect', { x: cx + 170, y: cy - 28, width: 120, height: 56, rx: 28, fill: C.blue }, g);
    h.el('circle', { cx: cx + 262, cy, r: 22, fill: C.white }, g);
    h.label('On', cx + 205, cy, { size: 24, weight: 700, color: C.white, parent: g });
    return g;
  }
  function chipStrip(h, cx, cy, n, pitch, size, fs) {
    const arr = [];
    for (let i = 0; i < n; i++)
      arr.push(tile(h, cx + (i - (n - 1) / 2) * pitch, cy, size, size, String(i + 1), { r: size * 0.22, size: fs, fill: C.tint1, stroke: C.tint3, shadow: false, color: C.navy, weight: 700 }));
    return arr;
  }
  function docCardLike(h, cx, cy, w, hh, s, parent) {
    h.card(cx, cy, w, hh, { r: 16, parent });
    h.el('rect', { x: cx - w / 2 + 16, y: cy - hh / 2 + 16, width: 10, height: hh - 32, rx: 5, fill: C.blue }, parent);
    h.label(s, cx + 14, cy, { size: 26, weight: 600, color: C.ink, parent });
  }

  /* ---------------------------------------------------------------- 1. cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      s.lab = h.label('Twenty cases', 960, 262, { size: 38, weight: 700, color: C.navy });
      s.chips = chipStrip(h, 960, 360, 20, 80, 70, 26);
      const x14 = 960 + (13 - 9.5) * 80;
      s.red = tile(h, x14, 360, 70, 70, '14', { r: 15, size: 26, fill: C.red, stroke: C.red, color: C.white, weight: 700, shadow: false });
      s.green = tile(h, x14, 360, 70, 70, '14', { r: 15, size: 26, fill: C.green, stroke: C.green, color: C.white, weight: 700, shadow: false });
      s.tag = pill(h, x14, 455, 190, 52, 'Case 14', { size: 26, fill: C.red });
      s.ring = h.el('circle', { cx: x14, cy: 360, r: 52, fill: 'none', stroke: C.red, 'stroke-width': 5 });
      s.warn = h.badge(x14 + 54, 318, 'warn', 24);
      s.agent = h.group();
      h.bot(230, 730, 0.8, { parent: s.agent });
      h.arrow(330, 730, 440, 730, { w: 9, parent: s.agent });
      docCardLike(h, 580, 730, 240, 84, 'Delay email', s.agent);
      s.panel = h.group();
      h.card(1160, 740, 760, 300, { parent: s.panel });
      s.pLab = h.label('Nothing saved', 1160, 660, { size: 40, weight: 700, color: C.grey });
      s.bars = [710, 770, 830].map(y => h.el('rect', { x: 860, y: y - 14, width: 600, height: 28, rx: 14, fill: 'none', stroke: C.tint3, 'stroke-width': 4, 'stroke-dasharray': '12 9' }));
      s.stop = h.badge(1520, 612, 'stop', 26);
      s.outline = frame(h, 1160, 740, 760, 300, C.yellow, 7);
      s.q = tile(h, 960, 950, 1100, 80, 'What would we need to see to fix it?', { size: 36, fill: C.tint1, stroke: C.navy, sw: 3, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      A(h, s.lab, 0, 0, 0.5);
      s.chips.forEach((c, i) => A(h, c, i < 10 ? 0 : 1, (i % 10) * 0.12, 0.45, { from: 0.8 }));
      const pf = 1 - 0.65 * h.seg(17, 0, 0.6);
      const pa = h.seg(2, 0, 0.6, 'out');
      h.set(s.agent, { o: pa * pf, s: 0.9 + 0.1 * pa, x: -20 * (1 - pa) });
      const pr = h.seg(3, 0, 0.5, 'out');
      h.set(s.red, { o: pr * (1 - h.seg(12, 0, 0.3)), s: 0.8 + 0.2 * pr + 0.12 * pulse(h, 11, 0, 0.8) });
      h.set(s.green, { o: h.seg(12, 0.35, 0.4), s: 0.8 + 0.2 * h.seg(12, 0.35, 0.4) });
      A(h, s.tag, 3, 0.3, 0.5, { dy: 12 });
      h.set(s.ring, { o: Math.min(1, pulse(h, 4, 0, 1.4) + pulse(h, 11, 0, 0.9)) * 0.9, s: 0.8 + 0.3 * h.seg(4, 0, 1.4, 'lin') });
      const pp = h.seg(6, 0, 0.6, 'out');
      h.set(s.panel, { o: pp * pf, s: 0.92 + 0.08 * pp, y: 20 * (1 - pp) });
      h.set(s.pLab, { o: h.seg(7, 0, 0.5) * pf });
      s.bars.forEach((b, i) => h.set(b, { o: (i < 2 ? h.seg(9, i * 0.8, 0.5) : h.seg(10, 0, 0.5)) * pf }));
      h.set(s.stop, { o: h.seg(8, 0, 0.4) * pf, s: 0.4 + 0.6 * h.seg(8, 0, 0.4) });
      h.set(s.warn, { o: h.seg(13, 0, 0.4), s: 0.4 + 0.6 * h.seg(13, 0, 0.4) + 0.08 * h.breathe(1.4) });
      h.set(s.outline, { o: h.seg(15, 0, 0.5) * pf });
      A(h, s.q, 18, 0, 0.6, { dy: 20 });
    }
  };

  /* ---------------------------------------------------------------- 2. agenda */
  SCENES.s02 = {
    build(h) {
      const s = { rows: [] };
      const items = ['Define trace, grader and trial', 'Save every run with prompt version', 'Choose code, model or human graders', 'Allow for runs that vary', 'Match each failure to its fix'];
      items.forEach((t, i) => {
        const y = 320 + i * 140, g = h.group();
        h.card(960, y, 1640, 108, { parent: g });
        h.label(t, 290, y, { anchor: 'start', size: 38, weight: 700, color: C.navy, parent: g });
        s.rows.push({ g, glow: frame(h, 960, y, 1640, 108, C.blue, 5), num: numCircle(h, i + 1, 190, y) });
      });
      s.pills = ['Trace', 'Grader', 'Trial'].map((t, i) => pill(h, 1210 + i * 230, 320, 200, 56, t, { size: 28 }));
      return s;
    },
    update(h, s) {
      const L = [2, 4, 5, 6, 7];
      s.rows.forEach((r, i) => {
        A(h, r.num, 0, i * 0.18, 0.5, { from: 0.6 });
        h.set(r.num, { o: h.seg(0, i * 0.18, 0.5), s: (0.6 + 0.4 * h.seg(0, i * 0.18, 0.5)) * (1 + 0.15 * pulse(h, 1, i * 0.3, 0.8)) });
        A(h, r.g, L[i], 0, 0.6, { dx: -20 });
        h.set(r.glow, { o: h.seg(8, 0, 0.5) * 0.8 });
      });
      s.pills.forEach((p, i) => A(h, p, 3, i * 0.5, 0.5, { from: 0.7 }));
    }
  };

  /* ---------------------------------------------------------------- 3. definition */
  SCENES.s03 = {
    build(h) {
      const s = {};
      const X = [340, 960, 1580];
      s.cards = X.map(x => { const g = h.group(); h.card(x, 590, 500, 560, { parent: g }); return g; });
      s.glow = X.map(x => frame(h, x, 590, 500, 560, C.blue, 6));
      s.tag1 = h.label('Case 14', 340, 385, { size: 28, weight: 700, color: C.grey });
      s.rows = ['Order read', 'Carrier lookup', 'Result back', 'Email drafted'].map((t, i) =>
        tile(h, 340, 465 + i * 80, 420, 62, t, { size: 28, fill: C.tint1, stroke: C.tint3, shadow: false, color: C.navy }));
      s.lit = [0, 1, 2, 3].map(i => frame(h, 340, 465 + i * 80, 420, 62, C.blue, 5, 16));
      s.pill1 = pill(h, 340, 310, 200, 60, 'Trace');
      s.cap1 = h.label('Saved run', 340, 820, { size: 32, weight: 700, color: C.navy });
      s.mini = [0, 1, 2].map(i => h.el('rect', { x: 810, y: 400 + i * 40, width: 300, height: 24, rx: 12, fill: C.tint2 }));
      s.scorer = h.group();
      h.circle(960, 600, 60, { fill: C.tint1, stroke: C.blue, sw: 6, parent: s.scorer });
      s.q = h.label('?', 960, 600, { size: 64, weight: 700, color: C.blue });
      s.ok = h.badge(960, 600, 'ok', 44);
      s.who = ['Code', 'Model', 'Person'].map((t, i) => pill(h, 835 + i * 125, 740, 118, 52, t, { size: 24, fill: C.blue }));
      s.pill2 = pill(h, 960, 310, 200, 60, 'Grader');
      s.tag3 = h.label('Case 14', 1580, 385, { size: 28, weight: 700, color: C.grey });
      s.t1 = tile(h, 1580, 500, 380, 84, 'Attempt 1', { size: 30, fill: C.white, stroke: C.red, sw: 5, color: C.ink });
      s.b1 = h.badge(1710, 500, 'stop', 22);
      s.t2 = tile(h, 1580, 630, 380, 84, 'Attempt 2', { size: 30, fill: C.white, stroke: C.green, sw: 5, color: C.ink });
      s.b2 = h.badge(1710, 630, 'ok', 22);
      s.cap3 = h.label('One attempt', 1580, 820, { size: 32, weight: 700, color: C.navy });
      s.pill3 = pill(h, 1580, 310, 200, 60, 'Trial');
      return s;
    },
    update(h, s) {
      A(h, s.cards[0], 0, 0, 0.6); A(h, s.tag1, 0, 0.3, 0.5);
      A(h, s.rows[0], 1, 0, 0.5, { dy: 14 }); A(h, s.rows[1], 1, 1.4, 0.5, { dy: 14 });
      A(h, s.rows[2], 2, 0, 0.5, { dy: 14 }); A(h, s.rows[3], 2, 1.6, 0.5, { dy: 14 });
      A(h, s.pill1, 4, 0.9, 0.5, { dy: -30 });
      A(h, s.cap1, 5, 0, 0.5);
      for (let i = 0; i < 4; i++) h.set(s.lit[i], { o: pulse(h, 6, i * 0.6, 0.9) });
      h.set(s.glow[0], { o: Math.max(pulse(h, 8, 0, 1.6), h.seg(16, 0, 0.6)) * 0.9 });
      A(h, s.cards[1], 10, 0, 0.6);
      s.mini.forEach((m, i) => A(h, m, 10, 0.3 + i * 0.2, 0.4, { from: 1 }));
      A(h, s.scorer, 10, 0.9, 0.5);
      h.set(s.q, { o: h.seg(10, 1.0, 0.4) * (1 - h.seg(12, 0.3, 0.3)) });
      s.who.forEach((w, i) => A(h, w, 11, 0.6 + i * 0.7, 0.4, { from: 0.7 }));
      A(h, s.pill2, 12, 0.9, 0.5, { dy: -30 });
      h.set(s.ok, { o: h.seg(12, 0.6, 0.4), s: 0.4 + 0.6 * h.seg(12, 0.6, 0.4) });
      A(h, s.cards[2], 13, 0, 0.6); A(h, s.tag3, 13, 0.3, 0.5);
      A(h, s.t1, 14, 0, 0.5, { dy: 14 }); A(h, s.b1, 14, 0.4, 0.4, { from: 0.4 }); A(h, s.cap3, 14, 0.9, 0.5);
      A(h, s.t2, 15, 0, 0.5, { dy: 14 }); A(h, s.b2, 15, 0.4, 0.4, { from: 0.4 });
      A(h, s.pill3, 15, 1.6, 0.5, { dy: -30 });
      h.set(s.glow[1], { o: h.seg(16, 0, 0.6) * 0.9 }); h.set(s.glow[2], { o: h.seg(16, 0, 0.6) * 0.9 });
    }
  };

  /* ---------------------------------------------------------------- 4. excerpt */
  SCENES.s04 = {
    build(h) {
      const s = {};
      const code = [[0, 'cases = load("evals/cases.jsonl")'], [0, 'assert len(cases) >= 20'], [0, 'with open(run_file, "w") as f:'],
        [1, 'for case in cases:'], [2, 'trace, answer = run_agent(case)'], [2, 'ok = grade(answer, case)'],
        [2, 'f.write(json.dumps({'], [3, '"case": case["id"], "ok": ok,'], [3, '"prompt_version": "v3",'], [3, '"trace": trace}) + "\\n")']];
      const Y = i => 330 + i * 58;
      s.phase1 = h.group();
      h.card(580, 590, 960, 650, { r: 26, fill: C.tint1, parent: s.phase1 });
      s.hl = [[0, 1], [3, 4], [5, 5], [6, 9]].map(([a, b]) => h.el('rect', { x: 120, y: Y(a) - 28, width: 920, height: (b - a + 1) * 58, rx: 12, fill: C.tint2 }, s.phase1));
      s.lines = code.map(([ind, t], i) => h.label(t, 150 + ind * 36, Y(i), { anchor: 'start', size: 28, weight: 500, color: C.ink, parent: s.phase1 }));
      s.out6 = h.el('rect', { x: 130, y: Y(6) - 27, width: 900, height: 54, rx: 12, fill: 'none', stroke: C.blue, 'stroke-width': 5 }, s.phase1);
      s.out8 = h.el('rect', { x: 130, y: Y(8) - 27, width: 900, height: 54, rx: 12, fill: 'none', stroke: C.navy, 'stroke-width': 5 }, s.phase1);
      const cy = [Y(0.5), Y(3.5), Y(5), Y(7.5)];
      s.callouts = ['Twenty cases first', 'Run each case', 'Grade against criteria', 'Save the trace'].map((t, i) => {
        const g = h.group();
        h.line(`M1040,${cy[i]} H1130`, { w: 5, color: C.tint3, parent: g });
        tile(h, 1470, cy[i], 640, 92, t, { size: 34, fill: C.white, stroke: C.blue, sw: 3, color: C.navy, weight: 700, parent: g });
        return g;
      });
      s.pf = h.badge(1760, Y(5), 'ok', 24);
      s.tg1 = toggle(h, 560, 400, 'Tracing');
      s.tags = ['Model calls', 'Tool calls', 'Guardrails'].map((t, i) => pill(h, 1200 + i * 240, 400, 220, 56, t, { size: 26, fill: C.blue }));
      s.tg2 = toggle(h, 560, 600, 'Sensitive data');
      s.warn = h.badge(970, 600, 'warn', 30);
      s.tile = tile(h, 960, 820, 1100, 90, 'Decide who may read the traces.', { size: 36, fill: C.tint1, stroke: C.navy, sw: 3, color: C.navy, weight: 700 });
      return s;
    },
    update(h, s) {
      const out = 1 - h.seg(15, 0, 0.5);
      const pa = h.seg(0, 0, 0.6, 'out');
      h.set(s.phase1, { o: pa * out, s: 0.96 + 0.04 * pa });
      s.lines.forEach((l, i) => h.set(l, { o: i < 5 ? h.seg(0, 0.3 + i * 0.25, 0.4) : h.seg(1, (i - 5) * 0.4, 0.4) }));
      const hlLine = [2, 5, 7, 9];
      s.hl.forEach((r, i) => {
        const on = h.seg(hlLine[i], 0, 0.4) * (i < 3 ? 1 - h.seg(hlLine[i + 1], 0, 0.4) : 1);
        h.set(r, { o: on * (0.75 + 0.25 * (i === 0 ? pulse(h, 3, 0, 1.2) : 0)) });
      });
      s.callouts.forEach((c, i) => A(h, c, hlLine[i], 0.2, 0.55, { dx: 20, m: out }));
      h.set(s.pf, { o: h.seg(8, 0, 0.4) * out, s: 0.4 + 0.6 * h.seg(8, 0, 0.4) });
      h.set(s.out6, { o: h.seg(10, 0, 0.4) });
      h.set(s.out8, { o: h.seg(11, 0, 0.4) * (0.7 + 0.3 * pulse(h, 12, 0, 1.2)) });
      A(h, s.tg1, 16, 0, 0.6, { dy: 20 });
      s.tags.forEach((t, i) => A(h, t, 17, i * 0.5, 0.45, { from: 0.7 }));
      A(h, s.tg2, 18, 0, 0.6, { dy: 20 }); A(h, s.warn, 18, 0.7, 0.4, { from: 0.4 });
      A(h, s.tile, 19, 0, 0.6, { dy: 20 });
    }
  };

  /* ---------------------------------------------------------------- 5. graders */
  SCENES.s05 = {
    build(h) {
      const s = { rows: [] };
      const Y = [380, 580, 780];
      ['Code', 'Model', 'Human'].forEach((n, i) => {
        const y = Y[i], r = {};
        r.card = h.group(); h.card(960, y, 1640, 170, { parent: r.card });
        r.name = pill(h, 290, y, 210, 70, n, { size: 34 });
        r.lit = frame(h, 960, y, 1640, 170, C.blue, 6);
        s.rows.push(r);
      });
      const chip = (cx, y, t, w, o) => tile(h, cx, y, w, 70, t, Object.assign({ size: 30, fill: C.tint1, stroke: C.tint3, shadow: false, color: C.navy, weight: 700 }, o || {}));
      s.rows[0].str = chip(700, 380, 'Fast and cheap', 360); s.rows[0].cost = chip(1100, 380, 'Brittle', 300, { stroke: C.yellow, sw: 4 });
      s.rows[1].str = chip(700, 580, 'Flexible', 360); s.rows[1].cost = chip(1100, 580, 'Varies', 300, { stroke: C.yellow, sw: 4 });
      s.rows[2].str = chip(700, 780, 'Gold standard', 360); s.rows[2].cost = chip(1100, 780, 'Expensive and slow', 400, { stroke: C.yellow, sw: 4 });
      s.checks = [h.badge(450, 350, 'ok', 20), h.badge(450, 412, 'ok', 20)];
      s.link = h.arrow(1100, 625, 1100, 735, { w: 9, color: C.tint3 });
      s.use = ['Every run', 'Judgment calls', 'A sample'].map((t, i) => tile(h, 1530, Y[i], 340, 70, t, { size: 30, fill: C.blue, stroke: C.blue, color: C.white, weight: 700, shadow: false }));
      s.tile = tile(h, 960, 940, 1000, 72, 'Who marks what is a cost decision.', { size: 34, fill: C.tint1, stroke: C.navy, sw: 3, color: C.navy, weight: 700 });
      return s;
    },
    update(h, s) {
      const R = s.rows;
      R.forEach((r, i) => { A(h, r.card, 0, i * 0.5, 0.6, { dy: 20 }); A(h, r.name, 1, i * 0.6, 0.5, { from: 0.7 }); });
      const lit = [h.seg(2, 0, 0.4) * (1 - h.seg(8, 0, 0.4)), h.seg(8, 0, 0.4) * (1 - h.seg(11, 0, 0.4)), h.seg(11, 0, 0.4) * (1 - h.seg(12, 0, 0.4))];
      R.forEach((r, i) => h.set(r.lit, { o: lit[i] }));
      A(h, s.checks[0], 3, 0.5, 0.4, { from: 0.4 }); A(h, s.checks[1], 4, 0.5, 0.4, { from: 0.4 });
      A(h, R[0].str, 5, 0, 0.5); A(h, R[0].cost, 6, 0, 0.5);
      A(h, R[1].str, 9, 0, 0.5); A(h, R[1].cost, 10, 0, 0.5); A(h, s.link, 10, 1.2, 0.5, { from: 1 });
      A(h, R[2].str, 11, 0.6, 0.5); A(h, R[2].cost, 11, 1.6, 0.5);
      A(h, s.use[0], 13, 0.3, 0.5, { dx: 20 }); A(h, s.use[1], 14, 0.3, 0.5, { dx: 20 }); A(h, s.use[2], 15, 0.3, 0.5, { dx: 20 });
      A(h, s.tile, 16, 0, 0.6, { dy: 20 });
    }
  };

  /* ---------------------------------------------------------------- 6. number */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.p1 = ring(h, 960, 560, 150, 38, '0%', 64);
      s.l1 = h.label('One trial 75%', 960, 790, { size: 36, weight: 700, color: C.navy });
      s.ok = h.badge(1135, 470, 'ok', 28); s.warn = h.badge(810, 420, 'warn', 28);
      s.sm = [330, 650, 970].map(x => ring(h, x, 560, 80, 24, '75%', 36));
      s.mul = [490, 810].map(x => h.label('×', x, 560, { size: 64, weight: 700, color: C.navy }));
      s.eq = h.label('=', 1140, 560, { size: 64, weight: 700, color: C.navy });
      s.big = ring(h, 1500, 560, 130, 36, '0%', 56);
      s.l2 = h.label('Three in a row', 650, 420, { size: 36, weight: 700, color: C.navy });
      s.l3 = h.label('About 42%', 1500, 780, { size: 36, weight: 700, color: C.navy });
      s.cap = h.label('Anthropic’s guide on evals', 650, 690, { size: 26, weight: 600, color: C.grey });
      s.tile = tile(h, 960, 910, 1500, 90, 'One passing run is a sample, so each case runs more than once.', { size: 34, fill: C.tint1, stroke: C.navy, sw: 3, color: C.navy, weight: 700 });
      return s;
    },
    update(h, s) {
      const out1 = 1 - h.seg(7, 0, 0.5);
      h.set(s.p1.g, { o: h.seg(0, 0, 0.6) * out1, s: (0.9 + 0.1 * h.seg(0, 0, 0.6)) * (1 + 0.04 * (pulse(h, 5, 0, 1.4) + pulse(h, 6, 0, 1.4))) });
      setRing(s.p1, 0.75 * h.seg(1, 0.3, 1.2, 'out'), Math.round(75 * h.seg(2, 0, 1.0, 'out')) + '%');
      h.set(s.l1, { o: h.seg(2, 0.4, 0.5) * out1 });
      h.set(s.ok, { o: h.seg(3, 0, 0.4) * out1, s: 0.4 + 0.6 * h.seg(3, 0, 0.4) });
      h.set(s.warn, { o: h.seg(4, 0, 0.4) * out1, s: 0.4 + 0.6 * h.seg(4, 0, 0.4) });
      s.sm.forEach((r, i) => { A(h, r.g, 7, 0.6 + i * 0.5, 0.5, { from: 0.7 }); setRing(r, 0.75, '75%'); });
      A(h, s.l2, 7, 0.6, 0.5);
      s.mul.forEach((m, i) => A(h, m, 8, i * 0.8, 0.4, { from: 0.5 }));
      A(h, s.eq, 9, 0.5, 0.4, { from: 0.5 });
      const f2 = h.seg(10, 0.2, 1.4, 'out');
      setRing(s.big, 0.4219 * f2, Math.round(42 * f2) + '%', h.seg(12, 0, 0.4) > 0.5 ? C.yellow : C.blue);
      const pb = h.seg(9, 1.5, 0.5, 'out');
      h.set(s.big.g, { o: pb, s: (0.7 + 0.3 * pb) * (1 + 0.04 * pulse(h, 12, 0, 1.2)) });
      A(h, s.l3, 10, 1.4, 0.5);
      A(h, s.cap, 13, 0, 0.5);
      const pt = h.seg(15, 0, 0.6, 'out');
      h.set(s.tile, { o: pt, s: (0.9 + 0.1 * pt) * (1 + 0.02 * (pulse(h, 16, 0, 1.4) + pulse(h, 18, 0, 1.4))), y: 20 * (1 - pt) });
    }
  };

  /* ---------------------------------------------------------------- 7. process */
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.doc = h.group();
      h.doc(260, 600, 220, 170, { parent: s.doc });
      s.stopB = h.badge(350, 520, 'stop', 26);
      s.docLab = h.label('Failed trace', 260, 730, { size: 32, weight: 700, color: C.navy });
      s.saved = pill(h, 260, 800, 200, 52, 'Run saved', { size: 26, fill: C.blue });
      s.path = h.dotted('M370,600 H720', { w: 6 });
      s.dot = h.circle(370, 600, 14, { fill: C.navy });
      s.hub = h.group(); h.circle(760, 600, 40, { fill: C.navy, parent: s.hub }); h.label('?', 760, 600, { size: 44, weight: 700, color: C.white, parent: s.hub });
      s.lede = tile(h, 960, 270, 1500, 84, 'Did it not know enough, or did it not try hard enough?', { size: 36, fill: C.tint1, stroke: C.navy, sw: 3, color: C.navy, weight: 700 });
      const Y = [420, 550, 680, 810], T = ['Add context', 'Raise effort', 'Update prompt or harness', 'New conversation'];
      s.links = Y.map(y => h.dotted(`M800,600 C920,600 920,${y} 1040,${y}`, { w: 5 }));
      s.cards = Y.map((y, i) => tile(h, 1380, y, 640, 96, T[i], { size: 34, fill: C.white, stroke: C.tint3, color: C.navy, weight: 700 }));
      s.lits = Y.map((y, i) => tile(h, 1380, y, 640, 96, T[i], { size: 34, fill: C.blue, stroke: C.blue, color: C.white, weight: 700 }));
      s.again = pill(h, 1380, 935, 360, 66, 'Run the cases', { size: 30 });
      s.loop = h.line('M1200,935 H110 V600 H150', { w: 6 });
      s.dot2 = h.circle(1200, 935, 13, { fill: C.navy });
      return s;
    },
    update(h, s) {
      const pd = h.seg(0, 0, 0.6, 'out');
      h.set(s.doc, { o: pd, s: (0.9 + 0.1 * pd) * (1 + 0.03 * pulse(h, 16, 0, 1.2)), x: -20 * (1 - pd) });
      { const pq = h.seg(0, 0.4, 0.4, 'out'); h.set(s.stopB, { o: pq, s: (0.4 + 0.6 * pq) * (1 + 0.2 * pulse(h, 5, 0, 1.2)) }); }
      A(h, s.docLab, 0, 0.5, 0.5); A(h, s.saved, 1, 0, 0.5, { from: 0.7 });
      const pp = h.seg(2, 0, 1.6, 'inOut');
      h.set(s.path, { o: h.seg(2, 0, 0.5) });
      h.set(s.dot, { x: 350 * pp, o: h.seg(2, 0, 0.3) * (1 - h.seg(3, 0.2, 0.4)) });
      { const ph = h.seg(3, 0.3, 0.5, 'out'); h.set(s.hub, { o: ph, s: (0.6 + 0.4 * ph) * (1 + 0.15 * pulse(h, 4, 0, 1.2)) }); }
      s.cards.forEach((c, i) => { A(h, c, 6, i * 0.4, 0.5, { dx: 20 }); h.set(s.links[i], { o: h.seg(6, i * 0.4, 0.5) }); });
      A(h, s.lede, 7, 0, 0.6, { dy: -20 });
      const on = [8, 10, 12, 14], off = [10, 12, 14, 16];
      s.lits.forEach((l, i) => h.set(l, { o: h.seg(on[i], 0, 0.4) * (i === 3 ? 1 : 1 - h.seg(off[i], 0, 0.4)) }));
      A(h, s.again, 17, 0, 0.5, { from: 0.7 });
      const lp = h.seg(18, 0, 1.8, 'inOut');
      h.draw(s.loop, lp); h.set(s.loop, { o: lp > 0.001 ? 1 : 0 });
      const pt = h.along(s.loop, lp);
      h.set(s.dot2, { x: pt.x - 1200, y: pt.y - 935, o: lp > 0.001 ? 1 - h.seg(18, 2.3, 0.4) : 0 });
    }
  };

  /* ---------------------------------------------------------------- 8. start fresh */
  SCENES.s08 = {
    build(h) {
      const s = {};
      s.base = h.el('line', { x1: 1560, y1: 410, x2: 1560, y2: 720, stroke: C.navy, 'stroke-width': 4, 'stroke-dasharray': '10 9' });
      s.baseLab = h.label('Single turn', 1560, 385, { size: 28, weight: 700, color: C.navy });
      s.l1 = h.label('Dripped over turns', 100, 480, { anchor: 'start', size: 30, weight: 700, color: C.navy });
      s.l2 = h.label('One clean prompt', 100, 640, { anchor: 'start', size: 30, weight: 700, color: C.navy });
      s.b1 = h.el('rect', { x: 560, y: 448, width: 0, height: 64, rx: 14, fill: C.red });
      s.v1 = h.label('39% lower', 1146, 480, { anchor: 'end', size: 30, weight: 700, color: C.white });
      s.b2 = h.el('rect', { x: 560, y: 608, width: 0, height: 64, rx: 14, fill: C.green });
      s.v2 = h.label('95.1% recovered', 1487, 640, { anchor: 'end', size: 30, weight: 700, color: C.white });
      s.dash = h.el('rect', { x: 556, y: 444, width: 618, height: 72, rx: 16, fill: 'none', stroke: C.yellow, 'stroke-width': 5, 'stroke-dasharray': '12 8' });
      s.pill = pill(h, 1500, 270, 230, 56, '15 models', { size: 28, fill: C.blue });
      s.tile = tile(h, 960, 860, 1500, 90, 'After two failed corrections, start a new conversation.', { size: 34, fill: C.tint1, stroke: C.navy, sw: 3, color: C.navy, weight: 700 });
      s.mon = h.label('Note: Controlled simulation in which the user never corrected wrong assumptions.', 960, 995, { size: 22, weight: 500, color: C.blue, italic: true });
      return s;
    },
    update(h, s) {
      h.set(s.mon, { o: 1 });
      { const pb = h.seg(0, 0, 0.5); h.set(s.base, { o: pb * (0.65 + 0.35 * Math.min(1, pulse(h, 11, 0, 1.6) + pulse(h, 12, 0, 1.6) + pulse(h, 14, 0, 1.6))) }); } A(h, s.baseLab, 0, 0.3, 0.5);
      { const pl = h.seg(1, 0, 0.5, 'out'); h.set(s.l1, { o: pl, x: -20 * (1 - pl), s: 1 + 0.05 * pulse(h, 2, 0, 1.4) }); } A(h, s.l2, 8, 0, 0.5, { dx: -20 });
      { const pq = h.seg(3, 0, 0.5, 'out'); h.set(s.pill, { o: pq, s: (0.7 + 0.3 * pq) * (1 + 0.08 * (pulse(h, 4, 0, 1.4) + pulse(h, 15, 0, 1.4))) }); }
      s.b1.setAttribute('width', 610 * h.seg(5, 0.3, 1.4, 'out')); h.set(s.b1, { o: h.seg(5, 0.3, 0.2) });
      s.b2.setAttribute('width', 951 * h.seg(9, 0, 1.2, 'out')); h.set(s.b2, { o: h.seg(9, 0, 0.2) });
      h.set(s.v1, { o: h.seg(6, 0.2, 0.5) }); h.set(s.v2, { o: h.seg(10, 0, 0.5) });
      h.set(s.dash, { o: Math.max(pulse(h, 7, 0, 1.2), pulse(h, 13, 0, 1.6)) });
      { const pt = h.seg(16, 0, 0.6, 'out'); h.set(s.tile, { o: pt, y: 20 * (1 - pt), s: (0.9 + 0.1 * pt) * (1 + 0.02 * pulse(h, 18, 0, 1.4)) }); }
    }
  };

  /* ---------------------------------------------------------------- 9. grader wrong */
  SCENES.s09 = {
    build(h) {
      const s = {};
      s.cl = h.group(); h.card(520, 580, 780, 600, { parent: s.cl });
      s.cr = h.group(); h.card(1400, 580, 780, 600, { parent: s.cr });
      s.hl = h.label('Rigid grader', 520, 335, { size: 36, weight: 700, color: C.navy });
      s.hr = h.label('Grade the output', 1400, 335, { size: 36, weight: 700, color: C.navy });
      s.r1 = h.group(); h.label('Agent answer', 190, 440, { anchor: 'start', size: 28, weight: 600, color: C.grey, parent: s.r1 }); h.label('96.12', 850, 440, { anchor: 'end', size: 54, weight: 700, color: C.navy, parent: s.r1 });
      s.strike = h.line('M720,440 H860', { w: 7, color: C.red });
      s.r2 = h.group(); h.label('Expected answer', 190, 540, { anchor: 'start', size: 28, weight: 600, color: C.grey, parent: s.r2 }); h.label('96.124991', 850, 540, { anchor: 'end', size: 54, weight: 700, color: C.navy, parent: s.r2 });
      s.rej = pill(h, 460, 650, 300, 64, 'Grader rejects', { size: 28, fill: C.red });
      s.stop = h.badge(660, 650, 'stop', 28);
      s.cb = h.label('Opus 4.5 on CORE-Bench', 520, 745, { size: 26, weight: 700, color: C.navy });
      s.s42 = h.label('42%', 400, 815, { size: 56, weight: 700, color: C.red });
      s.arr = h.arrow(460, 815, 570, 815, { w: 8, color: C.tint3 });
      s.s95 = h.label('95%', 650, 815, { size: 56, weight: 700, color: C.green });
      s.doc = h.group(); h.doc(1280, 480, 160, 120, { parent: s.doc }); h.label('Saved run', 1280, 570, { size: 26, weight: 700, color: C.navy, parent: s.doc });
      s.mag = h.group(); h.circle(1500, 470, 46, { fill: C.tint1, stroke: C.blue, sw: 8, parent: s.mag }); h.line('M1534,504 L1566,536', { w: 10, parent: s.mag });
      s.quote = tile(h, 1400, 720, 700, 170, ['Anthropic advises it’s often better to grade', 'what the agent produced, not the path it took.'], { size: 28, fill: C.tint1, stroke: C.navy, sw: 3, color: C.navy, weight: 600 });
      s.ok = h.badge(1730, 330, 'ok', 28);
      s.ok1 = h.badge(885, 398, 'ok', 20);
      s.glow = frame(h, 1400, 580, 780, 600, C.green, 6, 24);
      s.glowL = frame(h, 520, 580, 780, 600, C.blue, 5, 24);
      s.mon = h.label('Note: CORE-Bench scores come from one Anthropic article (modified 18 October 2026).', 960, 995, { size: 22, weight: 500, color: C.blue, italic: true });
      return s;
    },
    update(h, s) {
      h.set(s.mon, { o: 1 });
      A(h, s.cl, 0, 0, 0.6); A(h, s.cr, 0, 0.3, 0.6);
      A(h, s.hl, 1, 0, 0.5);
      h.set(s.glowL, { o: Math.min(1, pulse(h, 2, 0, 1.4) + pulse(h, 3, 0, 1.4) + pulse(h, 13, 0, 1.2)) * 0.9 });
      A(h, s.r1, 4, 0, 0.5, { dy: 14 }); A(h, s.r2, 5, 0, 0.5, { dy: 14 });
      h.set(s.ok1, { o: h.seg(6, 0, 0.4) * (1 - h.seg(7, 0, 0.3)), s: 0.4 + 0.6 * h.seg(6, 0, 0.4) });
      const st = h.seg(7, 0, 0.5); h.draw(s.strike, st); h.set(s.strike, { o: st > 0.001 ? 1 : 0 });
      A(h, s.rej, 7, 0.6, 0.5, { from: 0.7 }); A(h, s.stop, 7, 1.1, 0.4, { from: 0.4 });
      A(h, s.cb, 8, 0.6, 0.5); A(h, s.s42, 9, 0.5, 0.5, { from: 0.7 });
      A(h, s.arr, 11, 0, 0.5, { from: 1, dx: -20 }); A(h, s.s95, 12, 0, 0.5, { from: 0.7 });
      A(h, s.hr, 13, 0.3, 0.5);
      const pd = h.seg(14, 0, 0.5), gone = 1 - h.seg(16, 0, 0.4);
      h.set(s.doc, { o: pd * gone, s: 0.9 + 0.1 * pd });
      const pm = h.seg(14, 0.8, 0.5);
      h.set(s.mag, { o: pm * gone, x: 40 * (1 - pm), s: 1 + 0.12 * pulse(h, 15, 0, 1.4) });
      A(h, s.quote, 16, 0.3, 0.6, { dy: 20 });
      A(h, s.ok, 18, 0, 0.5, { from: 0.4 }); h.set(s.glow, { o: h.seg(18, 0, 0.6) * 0.9 });
    }
  };

  /* ---------------------------------------------------------------- 10. summary */
  SCENES.s10 = {
    build(h) {
      const s = { rows: [] };
      const T = ['Every run saved with its prompt version', 'Code brittle, model flexible, human gold', 'One pass is a sample', 'Context, effort, or fresh start', 'When a case fails, check the grader'];
      T.forEach((t, i) => {
        const y = 300 + i * 130, g = h.group();
        h.card(860, y, 1250, 96, { parent: g });
        h.label(t, 330, y, { anchor: 'start', size: 34, weight: 700, color: C.navy, parent: g });
        s.rows.push({ g, num: numCircle(h, i + 1, 190, y), lit: frame(h, 860, y, 1250, 96, C.blue, 5) });
      });
      s.grid = h.group();
      for (let i = 0; i < 20; i++) h.el('rect', { x: 1530 + (i % 5) * 44, y: 360 + Math.floor(i / 5) * 44, width: 34, height: 34, rx: 8, fill: C.tint2 }, s.grid);
      s.gridLit = h.group();
      for (let i = 0; i < 20; i++) h.el('rect', { x: 1530 + (i % 5) * 44, y: 360 + Math.floor(i / 5) * 44, width: 34, height: 34, rx: 8, fill: C.blue }, s.gridLit);
      s.gl = h.label('Twenty cases', 1640, 600, { size: 28, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      const L = [1, 2, 4, 5, 8];
      A(h, s.grid, 0, 0, 0.6); A(h, s.gl, 0, 0.4, 0.5);
      s.rows.forEach((r, i) => { A(h, r.g, L[i], 0, 0.6, { dx: -20 }); A(h, r.num, L[i], 0, 0.5, { from: 0.6 }); h.set(r.lit, { o: Math.max(h.seg(9, i * 0.25, 0.5), 0.8 * (i === 1 ? pulse(h, 3, 0, 1.4) : i === 3 ? Math.min(1, pulse(h, 6, 0, 1.4) + pulse(h, 7, 0, 1.4)) : 0)) }); });
      h.set(s.gridLit, { o: h.seg(10, 0, 0.8) });
    }
  };

  /* ---------------------------------------------------------------- 11. close */
  SCENES.s11 = {
    build(h) {
      const s = { cols: [] };
      const X = [340, 960, 1580];
      const H = [['Functional', 'professional'], ['Developer, analyst,', 'data scientist'], ['Technical lead or', 'delivery manager']];
      const T = [['Write a goal and a', 'checkable criteria list'], ['Run the loop against', 'twenty saved cases'], ['Decide tier, effort,', 'hand-back from saved runs']];
      X.forEach((x, i) => {
        const g = h.group();
        h.card(x, 480, 500, 400, { parent: g });
        pill(h, x, 340, 440, 92, H[i], { size: 28, parent: g, lh: 36 });
        h.person(x, 460, 0.55, { parent: g });
        tile(h, x, 595, 460, 90, T[i], { size: 28, fill: C.tint1, stroke: C.tint2, shadow: false, color: C.navy, weight: 700, parent: g });
        s.cols.push(g);
      });
      s.band = h.group();
      h.card(960, 850, 1600, 150, { fill: C.navy, stroke: C.navy, parent: s.band });
      s.b1 = h.label('An agent is a model in a loop that our code bounds,', 960, 815, { size: 36, weight: 700, color: C.white });
      s.b2 = h.label('and we trust it as far as its saved test runs show.', 960, 880, { size: 36, weight: 700, color: C.white });
      return s;
    },
    update(h, s) {
      s.cols.forEach((c, i) => A(h, c, i, 0, 0.7, { dy: 24 }));
      A(h, s.band, 3, 0, 0.6, { dy: 20 });
      h.set(s.b1, { o: h.seg(3, 0.3, 0.6) }); h.set(s.b2, { o: h.seg(4, 0, 0.6) });
    }
  };

  /* ---------------------------------------------------------------- 12. landing */
  SCENES.s12 = {
    build(h) {
      const s = {};
      s.chips = chipStrip(h, 960, 850, 20, 70, 54, 22);
      s.a = h.label('Before the next feature,', 960, 340, { size: 58, weight: 700, color: C.navy });
      s.b = h.label('run the twenty cases again.', 960, 440, { size: 58, weight: 700, color: C.navy });
      s.c = h.label('It takes less time than explaining', 960, 590, { size: 46, weight: 600, color: C.ink });
      s.d = h.label('afterwards why nobody did.', 960, 665, { size: 46, weight: 600, color: C.ink });
      return s;
    },
    update(h, s) {
      s.chips.forEach((c, i) => A(h, c, 0, i * 0.08, 0.4, { from: 0.8 }));
      A(h, s.a, 1, 0, 0.7, { dy: 20 }); A(h, s.b, 1, 1.6, 0.7, { dy: 20 });
      A(h, s.c, 2, 0, 0.7, { dy: 20 }); A(h, s.d, 3, 0, 0.7, { dy: 20 });
    }
  };
})();
