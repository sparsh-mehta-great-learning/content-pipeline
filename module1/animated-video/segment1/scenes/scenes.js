/* The Agent Loop: scene animations. Every action is anchored to a subtitle line with h.seg(lineIndex, offset, duration, ease). */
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
  function ring(h, cx, cy, w, hh, o = {}) {      // outline overlay
    return h.card(cx, cy, w, hh, { fill: 'none', stroke: o.color || C.blue, sw: o.sw || 6, shadow: false, r: o.r === undefined ? 24 : o.r, parent: o.parent });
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
    const out = o.out === undefined ? 0 : h.seg(o.out, o.outOff || 0, 0.5);
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max) * (1 - out), s: f + (1 - f) * p, x: (o.dx || 0) * (1 - p), y: (o.dy || 0) * (1 - p) });
    return p;
  }
  function ovl(h, el, i, off, o = {}) {           // overlay that fades in on a line
    const p = h.seg(i, off || 0, 0.5);
    h.set(el, { o: p * (o.max === undefined ? 1 : o.max) * (1 - (o.out === undefined ? 0 : h.seg(o.out, 0, 0.5))) });
    return p;
  }
  function pulse(h, i, off, amp) { return 1 + (amp || 0.07) * Math.sin(Math.PI * h.seg(i, off || 0, 0.9, 'lin')); }
  function drawIn(h, path, p) { h.draw(path, p); h.set(path, { o: p > 0.001 ? 1 : 0 }); }
  function head(h, x, y, ang, col, sz) {           // arrow head with tip at (x,y), pointing along ang (radians)
    const L = sz || 30, W = (sz || 30) * 0.55, bx = x - Math.cos(ang) * L, by = y - Math.sin(ang) * L, nx = -Math.sin(ang) * W, ny = Math.cos(ang) * W;
    return h.el('path', { d: `M${x},${y} L${bx + nx},${by + ny} L${bx - nx},${by - ny} Z`, fill: col || C.blue, stroke: col || C.blue, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  }
  const MONO = 'Consolas, "Courier New", monospace';

  /* ------------------------------------------------------------------ 1. cover */
  SCENES.s01 = {
    build(h) {
      const s = {};
      const A = s.A = h.group();
      s.person = h.person(240, 470, 1.3, { parent: A });
      s.personLab = h.label('Finance lead', 240, 640, { size: 28, weight: 700, color: C.navy, parent: A });
      s.q = tile(h, 700, 360, 780, 110, 'What is the limit for a client dinner?', { size: 30, fill: C.tint1, parent: A });
      s.tp = pill(h, 700, 272, 270, 52, 'Travel policy', { size: 26, parent: A });
      s.bot = h.bot(1650, 470, 1.3, { parent: A });
      s.botLab = h.label('Chat assistant', 1650, 640, { size: 28, weight: 700, color: C.navy, parent: A });
      s.reply = h.card(1080, 640, 820, 150, { parent: A });
      s.glow = ring(h, 1080, 640, 820, 150, { parent: A });
      s.l1 = h.label('Up to $150 a head, under', 1080, 600, { size: 30, weight: 700, color: C.navy, parent: A });
      s.chip = tile(h, 1080, 666, 230, 54, 'Clause 4.3', { size: 28, fill: C.tint1, shadow: false, parent: A });
      s.chipLit = tile(h, 1080, 666, 230, 54, 'Clause 4.3', { size: 28, fill: C.tint2, stroke: C.blue, sw: 4, color: C.navy, shadow: false, parent: A });
      s.chipRed = ring(h, 1080, 666, 250, 70, { color: C.red, sw: 6, r: 16, parent: A });
      s.stop = h.badge(1215, 640, 'stop', 26); A.appendChild(s.stop);
      s.clauseLab = h.label('Clause number', 1080, 745, { size: 26, weight: 600, color: C.grey, parent: A });
      s.note = h.doc(260, 860, 200, 130, { parent: A });
      s.noteLab = h.label('Expense note', 260, 960, { size: 26, weight: 600, color: C.navy, parent: A });
      s.warn = h.badge(350, 805, 'warn', 26); A.appendChild(s.warn);
      s.fig = pill(h, 800, 700, 110, 44, '$150', { size: 24, parent: A });
      s.figPath = h.el('path', { d: 'M800,700 C640,770 480,800 360,835', fill: 'none', stroke: 'none' }, A);
      s.pol = h.group(A);
      h.card(1190, 890, 560, 120, { parent: s.pol });
      [[975, '4.1'], [1075, '4.2'], [1305, '4.4'], [1405, '4.5']].forEach(c => tile(h, c[0], 890, 84, 56, c[1], { size: 26, fill: C.tint1, shadow: false, parent: s.pol }));
      s.gap = h.group(A);
      h.el('rect', { x: 1148, y: 862, width: 84, height: 56, rx: 16, fill: 'none', stroke: C.tint3, 'stroke-width': 3, 'stroke-dasharray': '9 8' }, s.gap);
      h.label('4.3', 1190, 890, { size: 26, weight: 600, color: C.grey, parent: s.gap });
      s.nos = h.label('No such clause', 1190, 972, { size: 30, weight: 700, color: C.red, parent: A });
      const B = s.B = h.group();
      s.bot2 = h.bot(620, 640, 1.7, { parent: B });
      s.srv = h.server(1340, 640, 170, { parent: B });
      s.path = h.dotted('M760,620 L1230,620', { w: 7, parent: B });
      s.pathEl = h.el('path', { d: 'M760,620 L1230,620', fill: 'none', stroke: 'none' }, B);
      s.qt = h.label('What changes when the model can look things up?', 960, 310, { size: 42, weight: 700, color: C.navy, parent: B });
      s.cost = pill(h, 995, 780, 320, 60, 'What it costs', { fill: C.blue, size: 28, parent: B });
      s.mk = h.circle(760, 620, 16, { fill: C.navy, parent: B });
      s.res = iconDoc(h, 740, 790, 1.4, B);
      return s;
    },
    update(h, s) {
      const outA = h.seg(13, 0, 0.5), inB = h.seg(13, 0.55, 0.7);
      h.set(s.A, { o: 1 - outA }); h.set(s.B, { o: inB });
      ap(h, s.person, 0, 0, 0.6, { from: 0.7, dy: 20 }); ap(h, s.personLab, 0, 0.3, 0.5);
      ap(h, s.q, 1, 0.3, 0.6, { dy: 14 }); ap(h, s.tp, 1, 1.4, 0.5);
      ap(h, s.bot, 2, 0, 0.6, { from: 0.7, dy: 20 }); ap(h, s.botLab, 2, 0.3, 0.5);
      h.set(s.reply, { o: h.seg(2, 0.8, 0.6) }); h.set(s.glow, { o: h.seg(10, 0, 0.6) * (0.6 + 0.4 * Math.abs(Math.sin(h.t * 2))) * h.seg(10, 0, 0.1) });
      ap(h, s.l1, 3, 0, 0.5);
      { const cp = ap(h, s.chip, 4, 0, 0.5); h.set(s.chip, { o: cp * (1 - h.seg(5, 0, 0.2)), s: 0.88 + 0.12 * cp }); }
      h.set(s.chipLit, { o: h.seg(5, 0.25, 0.4) });
      ap(h, s.clauseLab, 5, 0.4, 0.5);
      ap(h, s.note, 6, 0, 0.5); ap(h, s.noteLab, 6, 0.2, 0.5);
      const pf = h.seg(6, 0.6, 1.4, 'inOut'), pt = h.along(s.figPath, pf);
      h.set(s.fig, { x: pt.x - 800, y: pt.y - 700, o: pf > 0 ? 1 - clamp((pf - 0.85) / 0.15) : 0 });
      ap(h, s.pol, 7, 0.2, 0.6, { dy: 20 });
      ap(h, s.gap, 8, 0.4, 0.5);
      ovl(h, s.chipRed, 9, 0.3); ap(h, s.stop, 9, 0.8, 0.4, { from: 0.4 }); ap(h, s.nos, 9, 1.4, 0.5);
      h.set(s.chipRed, { o: h.seg(9, 0.3, 0.5) * (1 + 0.0) * (h.seg(11, 0, 0.1) > 0 ? pulse(h, 11, 0, 0.2) : 1) });
      ap(h, s.warn, 12, 0.8, 0.4, { from: 0.4 });
      // phase B
      ap(h, s.bot2, 13, 0.55, 0.7, { from: 0.7 });
      h.set(s.bot2, { o: inB });
      ap(h, s.qt, 14, 0.2, 0.7, { dy: -14 });
      ap(h, s.srv, 14, 0.9, 0.6);
      drawIn(h, s.path, h.seg(14, 0.6, 1.0)); h.set(s.path, { o: h.seg(14, 0.6, 0.3) });
      ap(h, s.cost, 15, 0.3, 0.5, { dy: 14 });
      const mp = h.seg(17, 0, 1.8, 'inOut') * (1 - h.seg(18, 0, 1.6, 'inOut')) + 0;
      const q = h.seg(17, 0, 2.2, 'inOut') - h.seg(18, 0, 1.8, 'inOut');
      const pm = h.along(s.pathEl, clamp(q));
      h.set(s.mk, { x: pm.x - 760, y: pm.y - 620, o: h.t > h.cue(17).start ? 1 : 0 });
      ap(h, s.res, 18, 1.2, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 2. agenda */
  SCENES.s02 = {
    build(h) {
      const s = {};
      const Y = [280, 440, 600, 760, 920];
      s.line = h.line('M170,314 L170,886', { w: 5, color: C.tint3 });
      const T = ['Define chat, fixed workflow, agent, memory', 'Why fluent answers fail, and when agents pay', 'Tool call, tool result, messages list', 'Follow one run from reason to stop', 'Read the loop in code, see failures'];
      s.rows = Y.map((y, i) => {
        const hasPills = i === 0 || i === 2;
        const g = { card: h.card(960, y, 1700, 130, { shadow: false }), num: h.group(), txt: null, lit: ring(h, 960, y, 1700, 130, { sw: 5 }) };
        h.circle(170, y, 34, { fill: C.navy, parent: g.num });
        h.label(String(i + 1), 170, y + 1, { size: 32, weight: 700, color: C.white, parent: g.num });
        g.txt = h.label(T[i], 250, hasPills ? y - 22 : y, { anchor: 'start', size: 34, weight: 700, color: C.navy });
        return g;
      });
      s.p1 = [['Chat', 300, 110], ['Fixed workflow', 520, 230], ['Agent', 720, 110]].map(p => pill(h, p[1], Y[0] + 34, p[2], 42, p[0], { size: 22, fill: C.blue }));
      s.mem = pill(h, 905, Y[0] + 34, 140, 42, 'Memory', { size: 22, fill: C.blue });
      s.p3 = [['Tool call', 335, 170], ['Tool result', 545, 200], ['Messages list', 790, 250]].map(p => pill(h, p[1], Y[2] + 34, p[2], 42, p[0], { size: 22, fill: C.blue }));
      return s;
    },
    update(h, s) {
      s.rows.forEach((r, i) => { ap(h, r.card, 0, 0.1 * i, 0.5, { dy: 14 }); ap(h, r.num, 0, 0.1 * i + 0.1, 0.5, { from: 0.6 }); });
      drawIn(h, s.line, h.seg(1, 0, 1.6, 'inOut'));
      const L = [2, 4, 6, 8, 9];
      s.rows.forEach((r, i) => { ap(h, r.txt, L[i], 0, 0.5, { dx: 20 }); ovl(h, r.lit, 10, 0.05 * i); });
      s.p1.forEach((p, i) => ap(h, p, 2, 0.5 + 0.55 * i, 0.5, { dy: -10 }));
      ap(h, s.mem, 3, 0.3, 0.5, { dy: -10 });
      s.p3.forEach((p, i) => ap(h, p, 7, 0.2 + 0.7 * i, 0.5, { dy: -10 }));
    }
  };
  function i2(p, s) { return (s.p1.indexOf(p) >= 0) ? 2 : 3; }

  /* ------------------------------------------------------------------ 3. list */
  SCENES.s03 = {
    build(h) {
      const s = {};
      const Y = [290, 415, 540, 665, 790, 915];
      const T = ['Explain agents and why fluent answers fail', 'Trace one run of the agent loop', 'Specify tools and outputs a script can check',
        'Wrap an agent in a harness with limits', 'Write prompts, choose model settings', 'Test on twenty saved cases, fix failures'];
      s.bot = h.bot(1650, 560, 1.8);
      s.frame = h.line('M150,240 L150,965', { w: 4, color: C.tint3 });
      s.rows = Y.map((y, i) => {
        const g = h.group();
        h.card(650, y, 1100, 100, { parent: g, shadow: false });
        h.circle(150, y, 30, { fill: C.navy, parent: g });
        h.label(String(i + 1), 150, y + 1, { size: 30, weight: 700, color: C.white, parent: g });
        h.label(T[i], 230, y, { anchor: 'start', size: 34, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.lit = Y.map(y => ring(h, 650, y, 1100, 100, { sw: 5 }));
      s.mine = [0, 1].map(i => pill(h, 1360, Y[i], 220, 50, 'This segment', { size: 22, fill: C.blue }));
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.7, { from: 0.7 });
      drawIn(h, s.frame, h.seg(1, 0, 1.6, 'inOut'));
      const L = [2, 3, 4, 5, 6, 8];
      s.rows.forEach((r, i) => ap(h, r, L[i], 0, 0.5, { dx: -30 }));
      h.set(s.lit[4], { o: h.seg(7, 0, 0.5) * (1 - h.seg(9, 0, 0.5) * 0.0) });
      s.lit.forEach((r, i) => { if (i !== 4) h.set(r, { o: h.seg(9, 0.1 * i, 0.5) }); });
      s.mine.forEach((m, i) => ap(h, m, 9, 0.8 + 0.3 * i, 0.5));
    }
  };

  /* ------------------------------------------------------------------ 4. definitions */
  SCENES.s04 = {
    build(h) {
      const s = {};
      const X = [340, 960, 1580];
      s.slots = X.map(x => h.card(x, 480, 500, 300, { fill: C.tint1, shadow: false }));
      s.team = pill(h, 960, 262, 300, 52, 'Support team', { size: 26, fill: C.blue });
      // chat
      s.person = h.person(230, 500, 0.9); s.bot = h.bot(450, 500, 0.9);
      s.prompt = iconDoc(h, 290, 430, 1.2); s.reply = iconDoc(h, 400, 570, 1.2);
      s.tick = h.badge(300, 420, 'ok', 20);
      // workflow
      s.track = h.dotted('M740,500 L1180,500', { w: 7 });
      s.boxes = [[805, 'Read'], [960, 'Label'], [1115, 'Route']].map(b => tile(h, b[0], 500, 130, 90, b[1], { size: 26 }));
      s.mid = tile(h, 960, 500, 130, 90, 'Label', { size: 26, fill: C.blue, stroke: C.blue, color: C.white });
      s.code = pill(h, 960, 392, 130, 44, 'Code', { size: 22, fill: C.navy });
      s.mk = h.circle(740, 500, 14, { fill: C.navy });
      // agent
      s.doc = h.doc(1690, 520, 110, 90);
      s.docLit = ring(h, 1690, 520, 130, 110, { sw: 5, r: 16 });
      s.notes = [0, 1].map(k => h.el('rect', { x: 1655, y: 540 + k * 18, width: 70 - k * 20, height: 7, rx: 3.5, fill: C.blue }));
      s.abot = h.bot(1480, 520, 0.8);
      s.tOrder = tile(h, 1480, 365, 140, 46, 'Order', { size: 22, fill: C.white });
      s.tPol = tile(h, 1690, 365, 140, 46, 'Policy', { size: 22, fill: C.white });
      const LP = 'M1580,400 A210,120 0 0 1 1790,520 A210,120 0 0 1 1580,640 A210,120 0 0 1 1370,520 A210,120 0 0 1 1580,400';
      s.loop = h.line(LP, { w: 6 });
      s.loopEl = h.el('path', { d: LP, fill: 'none', stroke: 'none' });
      s.lmk = h.circle(1580, 400, 13, { fill: C.navy });
      // pills and captions
      s.pChat = pill(h, 340, 700, 240, 66, 'Chat', { size: 32 });
      s.pFix = pill(h, 960, 700, 380, 66, 'Fixed workflow', { size: 32 });
      s.pAgent = pill(h, 1580, 700, 240, 66, 'Agent', { size: 32 });
      s.pMem = pill(h, 1580, 785, 220, 56, 'Memory', { size: 28, fill: C.blue });
      s.cap2 = h.label('Summarise every change', 960, 860, { size: 26, weight: 600, color: C.grey });
      s.cap3 = h.label('Fix a failing test', 1580, 860, { size: 26, weight: 600, color: C.grey });
      s.qc = h.card(960, 955, 1300, 110);
      s.q1 = h.label('Software developer Simon Willison defines an agent as an LLM', 960, 933, { size: 28, weight: 700, color: C.navy });
      s.q2 = h.label('that runs tools in a loop to achieve a goal.', 960, 977, { size: 28, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      s.slots.forEach((c, i) => ap(h, c, 0, 0.3 * i, 0.6, { dy: 14 }));
      ap(h, s.team, 1, 0, 0.5);
      ap(h, s.person, 2, 0, 0.5, { from: 0.7 }); ap(h, s.bot, 2, 0.4, 0.5, { from: 0.7 });
      const pp = h.seg(3, 0.3, 1.2, 'inOut'); h.set(s.prompt, { x: 100 * pp, o: pp > 0 ? 1 - clamp((pp - 0.8) / 0.2) : 0 });
      const rp = h.seg(4, 0.2, 1.2, 'inOut'); h.set(s.reply, { x: -100 * rp, o: rp > 0 ? 1 - clamp((rp - 0.8) / 0.2) : 0 });
      ap(h, s.tick, 5, 0, 0.4, { from: 0.4 });
      ap(h, s.pChat, 6, 0, 0.5, { dy: 14 });
      ap(h, s.track, 7, 0, 0.5, { from: 1 });
      s.boxes.forEach((b, i) => ap(h, b, 7, 0.3 + 0.4 * i, 0.5, { dy: 14 }));
      ap(h, s.code, 7, 1.6, 0.5);
      h.set(s.mid, { o: h.seg(8, 0.25, 0.4) }); h.set(s.boxes[1], { o: h.seg(7, 0.7, 0.5) * (1 - h.seg(8, 0, 0.2)), s: 1 });
      const mp = h.seg(9, 0.2, 1.8, 'inOut'); h.set(s.mk, { x: 440 * mp, o: mp > 0 ? 1 - clamp((mp - 0.9) / 0.1) : 0 });
      h.set(s.code, { o: h.seg(7, 1.6, 0.5), s: pulse(h, 10, 0.1, 0.12) });
      ap(h, s.pFix, 11, 0, 0.5, { dy: 14 });
      ap(h, s.doc, 12, 0, 0.6, { from: 0.7 });
      ap(h, s.abot, 13, 0, 0.6, { from: 0.7 });
      ap(h, s.tOrder, 14, 0, 0.5, { dy: 14 });
      ap(h, s.tPol, 15, 0, 0.5, { dy: 14 });
      drawIn(h, s.loop, h.seg(16, 0, 1.6, 'inOut'));
      const lq = ((h.t - h.cue(16).start - 1.6) / 4) % 1, lp = h.along(s.loopEl, lq < 0 ? 0 : lq);
      h.set(s.lmk, { x: lp.x - 1580, y: lp.y - 400, o: h.t > h.cue(16).start + 1.6 ? h.seg(16, 1.6, 0.3) : 0 });
      ap(h, s.pAgent, 17, 0, 0.5, { dy: 14 });
      ovl(h, s.docLit, 18, 0); ap(h, s.pMem, 18, 0.2, 0.5, { dy: 14 });
      s.notes.forEach((n, k) => ap(h, n, 19, 0.3 + 0.5 * k, 0.4, { from: 1 }));
      ap(h, s.cap2, 20, 0.6, 0.5); ap(h, s.cap3, 21, 1.6, 0.5);
      ap(h, s.qc, 22, 0, 0.5, { from: 0.95 });
      ap(h, s.q1, 23, 0, 0.5); ap(h, s.q2, 24, 0, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 5. why fluent answers go wrong */
  SCENES.s05 = {
    build(h) {
      const s = {};
      const XL = 510, XR = 1410;
      s.cL = h.card(XL, 617, 780, 685); s.cR = h.card(XR, 617, 780, 685);
      s.lL = ring(h, XL, 617, 780, 685, { sw: 6 }); s.lR = ring(h, XR, 617, 780, 685, { sw: 6 });
      s.tag = pill(h, 960, 232, 700, 44, 'Kalai et al., OpenAI and Georgia Tech, 2025', { size: 22, fill: C.blue });
      s.join = h.dotted('M900,617 L1020,617', { w: 6 });
      // left
      s.pL = pill(h, XL, 328, 340, 56, 'Likeliest words', { size: 28 });
      s.bot = h.bot(250, 470, 0.75);
      s.chips = [[430, 'the', 100], [570, 'likeliest', 150], [715, 'words', 120]].map(c => tile(h, c[0], 470, c[2], 60, c[1], { size: 24, fill: C.tint1, shadow: false }));
      s.ticks = [[470, 440], [635, 440], [760, 440]].map(c => h.badge(c[0], c[1], 'ok', 15));
      s.bday = tile(h, 290, 640, 170, 64, 'Birthday', { size: 26, fill: C.tint1 });
      s.once = h.label('Seen once', 290, 700, { size: 26, weight: 700, color: C.navy });
      s.q = h.badge(385, 612, 'warn', 17);
      s.track = h.el('rect', { x: 450, y: 626, width: 320, height: 28, rx: 14, fill: C.tint2 });
      s.fill = h.el('rect', { x: 450, y: 626, width: 0, height: 28, rx: 14, fill: C.blue });
      s.val = h.label('20%', 835, 640, { size: 28, weight: 700, color: C.navy });
      s.t1 = tile(h, 270, 830, 260, 64, "I don't know", { size: 24, fill: C.white });
      s.t2 = tile(h, 640, 830, 260, 64, 'Wrong answer', { size: 24, fill: C.white });
      s.z1 = pill(h, 440, 830, 58, 44, '0', { size: 24, fill: C.grey });
      s.z2 = pill(h, 810, 830, 58, 44, '0', { size: 24, fill: C.grey });
      s.t1lit = ring(h, 270, 830, 270, 74, { sw: 5, r: 20 });
      s.guess = pill(h, 250, 560, 130, 40, 'Guess', { size: 22, fill: C.yellow, color: C.ink });
      s.abs = pill(h, 510, 912, 170, 44, 'Abstain', { size: 24, fill: C.green });
      s.prompt = tile(h, 770, 560, 210, 52, 'Better prompt', { size: 24, fill: C.white });
      s.stop = h.badge(520, 560, 'stop', 24);
      // right
      s.pR = pill(h, XR, 328, 300, 56, 'Ask a tool', { size: 28 });
      s.bot2 = h.bot(1130, 470, 0.75);
      s.srv = h.server(1690, 470, 120);
      s.rq = h.dotted('M1230,440 L1620,440', { w: 6 }); s.rs = h.dotted('M1620,505 L1230,505', { w: 6 });
      s.mk = h.circle(1230, 440, 13, { fill: C.navy });
      s.doc = iconDoc(h, 1620, 505, 1.2);
      s.gt = pill(h, XR, 640, 300, 60, 'Ground truth', { size: 28, fill: C.blue });
      s.ans = tile(h, XR, 790, 520, 80, 'Answer from the result', { size: 28, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      ap(h, s.cL, 0, 0, 0.6, { dx: -30 }); ap(h, s.cR, 0, 0.2, 0.6, { dx: 30 });
      ap(h, s.tag, 1, 0.3, 0.6, { dy: -10 }); h.set(s.tag, { o: h.seg(1, 0.3, 0.6), s: pulse(h, 2, 0, 0.05) * (0.9 + 0.1 * h.seg(1, 0.3, 0.6)) });
      ap(h, s.pL, 3, 0, 0.5); ap(h, s.bot, 3, 0.2, 0.5, { from: 0.7 });
      s.chips.forEach((c, i) => ap(h, c, 3, 0.9 + 0.35 * i, 0.5, { dx: -20 }));
      s.ticks.forEach((t, i) => ap(h, t, 4, 0.5 + 0.4 * i, 0.4, { from: 0.4 }));
      ap(h, s.bday, 5, 0.9, 0.5); ap(h, s.once, 5, 1.7, 0.5);
      ap(h, s.q, 6, 0.8, 0.4, { from: 0.4 });
      h.set(s.tag, { o: h.seg(1, 0.3, 0.6), s: (1 + 0.04 * Math.sin(Math.PI * h.seg(7, 0, 0.9, 'lin'))) });
      h.set(s.track, { o: h.seg(8, 0.8, 0.5) });
      const fp = h.seg(9, 0, 2.0, 'out') * 0.5 + h.seg(10, 0, 1.6, 'out') * 0.5;
      s.fill.setAttribute('width', 64 * fp * 2 * 0.5 * 2 / 2 * (fp > 0 ? 1 : 0)); h.set(s.fill, { o: fp > 0 ? 1 : 0 });
      s.fill.setAttribute('width', 64 * clamp(fp));
      ap(h, s.val, 10, 1.0, 0.5);
      ap(h, s.t1, 11, 0.3, 0.5, { dy: 14 }); ap(h, s.t2, 11, 0.9, 0.5, { dy: 14 });
      ovl(h, s.t1lit, 12, 0.3); h.set(s.t1lit, { o: h.seg(12, 0.3, 0.5) * (1 - h.seg(14, 0, 0.5)) });
      ap(h, s.z1, 13, 0.4, 0.4, { from: 0.4 }); ap(h, s.z2, 13, 1.4, 0.4, { from: 0.4 });
      ap(h, s.guess, 14, 0.6, 0.5); h.set(s.guess, { o: h.seg(14, 0.6, 0.5), s: pulse(h, 15, 0, 0.12) });
      ap(h, s.abs, 16, 0.3, 0.5);
      ap(h, s.prompt, 18, 0.3, 0.5, { dx: 20 });
      const pm = h.seg(19, 0.2, 1.2, 'inOut');
      h.set(s.prompt, { o: h.seg(18, 0.3, 0.5), x: -250 * pm + 0 });
      ap(h, s.stop, 19, 1.5, 0.4, { from: 0.4 });
      ap(h, s.pR, 20, 0, 0.5); ap(h, s.bot2, 20, 0.2, 0.5, { from: 0.7 }); ap(h, s.srv, 20, 0.5, 0.5);
      ap(h, s.rq, 20, 1.2, 0.5, { from: 1 }); ap(h, s.rs, 20, 1.5, 0.5, { from: 1 });
      const m1 = h.seg(21, 0.2, 1.2, 'inOut');
      h.set(s.mk, { x: 390 * m1, o: m1 > 0 ? 1 - clamp((m1 - 0.85) / 0.15) : 0 });
      const m2 = h.seg(21, 1.5, 1.4, 'inOut');
      h.set(s.doc, { x: -390 * m2, o: h.seg(21, 1.5, 0.3) * (1 - clamp((m2 - 0.85) / 0.15)) });
      ap(h, s.gt, 22, 0, 0.5); ap(h, s.ans, 22, 0.6, 0.5, { dy: 14 });
      ovl(h, s.lL, 22, 0.8); ovl(h, s.lR, 22, 0.8); ap(h, s.join, 22, 1.2, 0.5, { from: 1 });
    }
  };

  /* ------------------------------------------------------------------ 6. when an agent is worth it */
  SCENES.s06 = {
    build(h) {
      const s = {};
      const P = [[400, 830, 'Single call'], [700, 660, 'Fixed workflow'], [1000, 490, 'Agent']];
      s.base = P.map(p => h.card(p[0], p[1], 440, 110, { fill: C.tint1, shadow: false }));
      s.lit = P.map(p => tile(h, p[0], p[1], 440, 110, p[2], { size: 34, weight: 700, color: C.navy, fill: C.white, stroke: C.blue, sw: 5 }));
      s.glow = ring(h, 400, 830, 460, 130, { sw: 7 });
      s.person = h.person(160, 560, 0.9);
      s.trackBar = h.card(1560, 620, 70, 560, { fill: C.tint2, shadow: false, r: 30 });
      s.fillBar = h.el('rect', { x: 1525, y: 900, width: 70, height: 0, rx: 30, fill: C.blue });
      s.costLab = h.label('Cost and latency', 1560, 960, { size: 26, weight: 700, color: C.navy });
      s.nolive = pill(h, 820, 830, 210, 44, 'No live data', { size: 22, fill: C.grey });
      s.upkeep = pill(h, 1100, 660, 150, 44, 'Upkeep', { size: 22, fill: C.grey });
      s.warn = h.badge(1235, 455, 'warn', 26);
      s.start = pill(h, 400, 925, 130, 40, 'Start', { size: 22, fill: C.green });
      s.jump = h.circle(330, 925, 15, { fill: C.navy });
      s.stop = h.badge(790, 440, 'stop', 26);
      s.same = pill(h, 1000, 385, 280, 44, 'Same accuracy', { size: 22, fill: C.grey });
      s.foot = h.label('Climb a rung only when the one below fails a test.', 760, 990, { size: 30, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      s.base.forEach((b, i) => ap(h, b, 0, 0.3 * i, 0.5, { dy: 14 }));
      ap(h, s.trackBar, 0, 0.5, 0.6);
      h.set(s.trackBar, { o: h.seg(0, 0.5, 0.6), s: pulse(h, 1, 0, 0.04) });
      ap(h, s.person, 2, 0, 0.6, { from: 0.7 });
      ap(h, s.lit[0], 3, 0, 0.5); ap(h, s.lit[1], 5, 0, 0.5); ap(h, s.lit[2], 8, 0, 0.5);
      const lvl = 0.12 * h.seg(3, 0, 0.8) + 0.33 * h.seg(6, 0, 0.8) + 0.4 * h.seg(8, 0.3, 0.8) + 0.15 * h.seg(10, 0, 0.8);
      s.fillBar.setAttribute('y', 900 - 560 * lvl); s.fillBar.setAttribute('height', 560 * lvl); h.set(s.fillBar, { o: lvl > 0.001 ? 1 : 0, s: 1 });
      ap(h, s.costLab, 9, 0, 0.5);
      ap(h, s.nolive, 4, 1.2, 0.5); ap(h, s.upkeep, 7, 0.8, 0.5);
      ap(h, s.warn, 11, 0.8, 0.4, { from: 0.4 });
      h.set(s.glow, { o: h.seg(12, 0, 0.5) * (1 - h.seg(14, 0, 0.5)) });
      ap(h, s.start, 12, 0.6, 0.5);
      const jp = h.seg(14, 0.2, 1.4, 'inOut'), x = 330 + 600 * jp, y = 925 - 405 * jp;
      h.set(s.jump, { x: x - 330, y: y - 925, o: jp > 0 ? 1 : 0 });
      ap(h, s.stop, 15, 0.8, 0.4, { from: 0.4 });
      ap(h, s.same, 17, 0.3, 0.5, { dy: 10 });
      ap(h, s.foot, 18, 0.4, 0.7, { dy: 14 });
    }
  };

  /* ------------------------------------------------------------------ 7. who does what */
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.bot = h.bot(420, 430, 1.4); s.botLab = h.label('Model', 420, 580, { size: 32, weight: 700, color: C.navy });
      s.srv = h.server(1500, 430, 170); s.srvLab = h.label('Our code', 1500, 580, { size: 32, weight: 700, color: C.navy });
      s.card = h.card(960, 850, 560, 190); s.docLab = h.label('Messages list', 960, 725, { size: 32, weight: 700, color: C.navy });
      s.docLit = ring(h, 960, 850, 580, 210, { sw: 5, r: 24 });
      s.rows = [[800, 'Where is order 8812?'], [850, 'get_order(8812)'], [900, 'SKU-42 backordered']].map(r => h.label(r[1], 720, r[0], { anchor: 'start', size: 24, weight: 600, color: C.ink }));
      s.rowLit = ring(h, 960, 900, 520, 44, { sw: 4, r: 14 });
      s.pUp = h.dotted('M520,400 L1390,400', { w: 6 }); s.pDn = h.dotted('M1390,470 L520,470', { w: 6 });
      s.pUpEl = h.el('path', { d: 'M520,400 L1390,400', fill: 'none', stroke: 'none' }); s.pDnEl = h.el('path', { d: 'M1390,470 L520,470', fill: 'none', stroke: 'none' });
      s.call = pill(h, 600, 400, 150, 44, 'Tool call', { size: 22, fill: C.blue });
      s.cname = tile(h, 960, 335, 260, 46, 'get_order(8812)', { size: 22, fill: C.white });
      s.result = pill(h, 1300, 470, 170, 44, 'Tool result', { size: 22, fill: C.green });
      s.sys = tile(h, 1500, 305, 200, 46, 'Order system', { size: 22, fill: C.tint1 });
      s.mem = pill(h, 1380, 850, 200, 56, 'Memory', { size: 28, fill: C.blue });
      s.keeps = pill(h, 420, 690, 230, 44, 'Keeps nothing', { size: 22, fill: C.grey });
      s.copy = iconDoc(h, 820, 790, 1.4);
      s.c1 = h.label('Remote analyst', 420, 625, { size: 24, weight: 600, color: C.grey });
      s.c2 = h.label('Clerk', 1500, 625, { size: 24, weight: 600, color: C.grey });
      s.c3 = h.label('Paper trail', 960, 975, { size: 24, weight: 600, color: C.grey });
      return s;
    },
    update(h, s) {
      ap(h, s.bot, 0, 0, 0.6, { from: 0.7 }); ap(h, s.botLab, 0, 0.3, 0.5);
      ap(h, s.srv, 0, 0.9, 0.6); ap(h, s.srvLab, 0, 1.2, 0.5);
      ap(h, s.card, 0, 1.8, 0.6, { dy: 14 }); ap(h, s.docLab, 0, 2.1, 0.5);
      h.set(s.srv, { o: h.seg(0, 0.9, 0.6), s: pulse(h, 1, 0, 0.06) });
      ap(h, s.pUp, 2, 0, 0.6, { from: 1 }); ap(h, s.pDn, 2, 0.4, 0.6, { from: 1 });
      ap(h, s.rows[0], 3, 0.5, 0.5, { dx: 20 });
      const a = h.seg(4, 0.2, 1.6, 'inOut'), pa = h.along(s.pUpEl, a);
      h.set(s.call, { x: pa.x - 600 + 0 * 1, o: a > 0 ? 1 - clamp((h.seg(7, 0, 0.5))) : 0 });
      s.call.setAttribute('transform', '');
      h.set(s.call, { x: (pa.x - 520) * 1 - 80, o: a > 0 ? 1 - h.seg(9, 0, 0.5) : 0 });
      ap(h, s.cname, 6, 0.4, 0.5, { dy: 10 }); h.set(s.cname, { o: h.seg(6, 0.4, 0.5) * (1 - h.seg(9, 0, 0.5)), s: 1 });
      ap(h, s.sys, 8, 0.2, 0.5);
      const b = h.seg(10, 0, 1.6, 'inOut'), pb = h.along(s.pDnEl, b);
      h.set(s.result, { x: pb.x - 1300 - 0, o: h.seg(9, 0.6, 0.5) * (1 - clamp((b - 0.9) / 0.1)) });
      h.set(s.docLit, { o: h.seg(11, 0, 0.5) * (1 - h.seg(14, 0, 0.5)) });
      ap(h, s.rows[1], 13, 0, 0.5, { dx: 20 }); ap(h, s.rows[2], 13, 1.2, 0.5, { dx: 20 });
      h.set(s.rowLit, { o: h.seg(14, 0, 0.5) * (1 - h.seg(15, 0, 0.5)) });
      const c = h.seg(15, 0.2, 1.4, 'inOut');
      h.set(s.copy, { x: -300 * c, y: -250 * c, o: h.seg(15, 0.2, 0.2) * (1 - clamp((c - 0.85) / 0.15)) });
      ap(h, s.keeps, 16, 0.3, 0.5);
      ap(h, s.mem, 17, 0, 0.5, { dx: 20 });
      ap(h, s.c1, 18, 0.8, 0.5); ap(h, s.c2, 19, 0.8, 0.5); ap(h, s.c3, 20, 0.8, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 8. one run, traced */
  SCENES.s08 = {
    build(h) {
      const s = {};
      const LP = 'M800,405 A330,215 0 0 1 1130,620 A330,215 0 0 1 800,835 A330,215 0 0 1 470,620 A330,215 0 0 1 800,405';
      s.loop = h.dotted(LP, { w: 6 });
      s.loopEl = h.el('path', { d: LP, fill: 'none', stroke: 'none' });
      s.mk = h.circle(800, 405, 14, { fill: C.navy });
      const st = [['Reason', 800, 405, 220], ['Call a tool', 1130, 620, 250], ['Read the result', 800, 835, 300], ['Decide', 470, 620, 200]];
      s.stops = st.map(p => tile(h, p[1], p[2], p[3], 64, p[0], { r: 32, size: 28, weight: 700, color: C.navy, fill: C.white, stroke: C.blue, sw: 4 }));
      s.glow = st.map(p => ring(h, p[1], p[2], p[3] + 14, 78, { sw: 6, r: 39 }));
      s.stopP = pill(h, 190, 620, 150, 64, 'Stop', { size: 28, fill: C.grey });
      s.stopG = pill(h, 190, 620, 150, 64, 'Stop', { size: 28, fill: C.green });
      s.stopA = h.arrow(365, 620, 270, 620, { w: 8, color: C.tint3 });
      s.order = tile(h, 800, 620, 260, 90, 'Order 8812', { size: 30, weight: 700, color: C.navy, fill: C.tint1 });
      s.turn = [1, 2, 3].map(n => h.label('Turn ' + n, 1590, 300, { size: 36, weight: 700, color: C.navy }));
      s.t1 = [tile(h, 1590, 410, 440, 60, 'get_order(8812)', { size: 24 }), tile(h, 1590, 480, 440, 60, 'SKU-42 backordered', { size: 24, fill: C.tint1 })];
      s.t2 = [tile(h, 1590, 590, 440, 60, 'get_supplier_eta(SKU-42)', { size: 24 }), tile(h, 1590, 660, 440, 60, '48-hour customs delay', { size: 24, fill: C.tint1 })];
      s.note = tile(h, 1590, 810, 440, 80, 'Root-cause note', { size: 30, weight: 700, color: C.white, fill: C.blue, stroke: C.blue });
      s.chips = [[1400, 130, '3 turns'], [1570, 170, '2 tool calls'], [1730, 140, '1 answer']].map(c => pill(h, c[0], 940, c[1], 46, c[2], { size: 22, fill: C.blue }));
      s.foot = h.label('The model stops by answering without asking for a tool.', 800, 990, { size: 28, weight: 700, color: C.navy });
      return s;
    },
    update(h, s) {
      ap(h, s.loop, 0, 0.2, 0.7, { from: 1 });
      s.stops.forEach((p, i) => ap(h, p, 0, 0.3 + 0.35 * i, 0.5));
      ap(h, s.stopP, 0, 1.8, 0.5); ap(h, s.stopA, 0, 2.0, 0.4, { from: 1 });
      ap(h, s.order, 1, 0.3, 0.6);
      // marker: along the ring, then to Stop
      const mv = [[4, 0.1, 0.9, 0.25], [5, 0.1, 0.9, 0.5], [6, 0.1, 0.9, 0.75], [7, 0.1, 0.9, 1.0], [10, 0.1, 0.9, 1.25], [11, 0.1, 0.9, 1.5], [12, 0.1, 0.9, 1.75]];
      let val = 0, prev = 0;
      mv.forEach(m => { val += (m[3] - prev) * h.seg(m[0], m[1], m[2], 'inOut'); prev = m[3]; });
      const q = val - Math.floor(val - 1e-6), pt = h.along(s.loopEl, q);
      const toStop = h.seg(13, 0.2, 1.2, 'inOut');
      const px = pt.x + (190 - 470) * toStop * 0 , mx = toStop > 0 ? 470 + (190 - 470) * toStop : pt.x, my = toStop > 0 ? 620 : pt.y;
      h.set(s.mk, { x: mx - 800, y: my - 405, o: h.seg(2, 0, 0.5) });
      // pulses
      const pu = [[3, 0], [8, 0], [12, 0.5]];
      s.stops.forEach((p, i) => {
        let k = 1;
        if (i === 0) k = Math.max(pulse(h, 3, 0.1), pulse(h, 8, 0.1));
        if (i === 1) k = Math.max(pulse(h, 4, 0.1), pulse(h, 10, 0.1));
        if (i === 2) k = Math.max(pulse(h, 5, 0.1), pulse(h, 11, 0.1));
        if (i === 3) k = Math.max(pulse(h, 6, 0.1), pulse(h, 12, 0.1));
        h.set(p, { o: h.seg(0, 0.3 + 0.35 * i, 0.5), s: (0.88 + 0.12 * h.seg(0, 0.3 + 0.35 * i, 0.5)) * k });
      });
      // five stops light in order
      s.glow.forEach((g, i) => h.set(g, { o: clamp(h.seg(15, 0.3 + 0.9 * i, 0.4) * (1 - h.seg(15, 0.9 + 0.9 * i + 0.6, 0.4)) * 1) * (i === 3 ? 1 : 1) }));
      h.set(s.stopG, { o: h.seg(14, 0.45, 0.4) }); h.set(s.stopP, { o: h.seg(0, 1.8, 0.5) * (1 - h.seg(14, 0.2, 0.2)) });
      // turn label cross-fade
      const t1 = h.seg(3, 0, 0.5) * (1 - h.seg(8, 0, 0.25)), t2 = h.seg(8, 0.3, 0.4) * (1 - h.seg(12, 0, 0.25)), t3 = h.seg(12, 0.3, 0.4);
      h.set(s.turn[0], { o: t1 }); h.set(s.turn[1], { o: t2 }); h.set(s.turn[2], { o: t3 });
      ap(h, s.t1[0], 4, 0.4, 0.5, { dx: 20 }); ap(h, s.t1[1], 5, 0.4, 0.5, { dx: 20 });
      ap(h, s.t2[0], 10, 0.4, 0.5, { dx: 20 }); ap(h, s.t2[1], 11, 0.4, 0.5, { dx: 20 });
      s.t1.forEach(t => h.set(t, { o: h.seg(4, 0.4, 0.5) * (t === s.t1[1] ? h.seg(5, 0.4, 0.5) : 1) * (1 - 0.55 * h.seg(9, 0, 0.5)) * (t === s.t1[1] || 1 ? 1 : 1), s: 1 }));
      ap(h, s.note, 13, 0.6, 0.6, { dy: 14 });
      s.chips.forEach((c, i) => ap(h, c, 17, 0.2 + 0.6 * i, 0.5, { dy: 10 }));
      ap(h, s.foot, 18, 0.4, 0.7, { dy: 14 });
    }
  };

  /* ------------------------------------------------------------------ 9. the loop in code */
  const CODE = [
    'messages = [{"role": "user", "content": question}]',
    'for step in range(10):                      # step limit',
    '    resp = client.messages.create(model="claude-sonnet-5-5",',
    '        max_tokens=2048, tools=TOOLS, messages=messages)',
    '    messages.append({"role": "assistant", "content": resp.content})',
    '    if resp.stop_reason != "tool_use":      # model chose to stop',
    '        break',
    '    results = []',
    '    for block in resp.content:',
    '        if block.type == "tool_use":',
    '            try: out, err = run_tool(block.name, block.input), False',
    '            except Exception as e: out, err = str(e), True',
    '            results.append({"type": "tool_result", "tool_use_id": block.id,',
    '                            "content": out, "is_error": err})',
    '    messages.append({"role": "user", "content": results})'
  ];
  const GROUPS = [[[1], 1, 'Step limit'], [[2, 3, 4], 4, 'Model’s turn'], [[5, 6], 7, 'Stop decision'], [[7, 8, 9, 10, 11, 12, 13], 10, 'Our code runs it'], [[14], 17, 'Result goes back']];
  SCENES.s09 = {
    build(h) {
      const s = {};
      s.panel = h.card(660, 495, 1100, 580, { r: 20 });
      s.hl = CODE.map((_, i) => h.el('rect', { x: 125, y: 227 + 36 * i, width: 1070, height: 36, rx: 8, fill: C.tint2 }));
      s.txt = CODE.map((t, i) => { const e = h.label(t, 150, 245 + 36 * i, { anchor: 'start', size: 22, weight: 500, color: C.grey }); e.setAttribute('font-family', MONO); e.setAttribute('xml:space', 'preserve'); e.style.whiteSpace = 'pre'; return e; });
      s.call = GROUPS.map(g => {
        const ys = g[0], cy = 245 + 36 * (ys[0] + ys[ys.length - 1]) / 2;
        return { cy, lab: pill(h, 1560, cy, 300, 56, g[2], { size: 26 }), ln: h.line(`M1210,${cy} L1400,${cy}`, { w: 4, color: C.tint3 }) };
      });
      s.sql = [[330, 'Missing column error'], [760, 'Ask for table layout'], [1190, 'Query again']].map(t => tile(h, t[0], 870, 360, 64, t[1], { size: 24, fill: C.tint1 }));
      s.sqlA = [h.arrow(515, 870, 575, 870, { w: 7 }), h.arrow(945, 870, 1005, 870, { w: 7 })];
      s.loopA = h.line('M1170,749 C1205,749 1205,281 1175,281', { w: 6 });
      s.loopH = head(h, 1160, 281, Math.PI, C.blue, 26);
      s.o1 = tile(h, 480, 870, 420, 70, 'Write the loop', { size: 30, weight: 700, color: C.navy, fill: C.white });
      s.o2 = tile(h, 1140, 870, 420, 70, 'Use an SDK', { size: 30, weight: 700, color: C.navy, fill: C.white });
      s.o1lit = ring(h, 480, 870, 440, 90, { sw: 6 });
      s.start = pill(h, 480, 950, 180, 40, 'Start here', { size: 22, fill: C.green });
      s.tl = pill(h, 1060, 950, 170, 40, 'Turn limits', { size: 22, fill: C.blue });
      s.tr = pill(h, 1235, 950, 140, 40, 'Tracing', { size: 22, fill: C.blue });
      s.mon = h.label('Note: model ID claude-sonnet-5-5 in the code changes with releases; confirm it is current before publishing.', 960, 1003, { size: 22, weight: 500, color: C.blue, italic: true });
      return s;
    },
    update(h, s) {
      ap(h, s.panel, 0, 0.1, 0.6, { from: 0.96 });
      ap(h, s.mon, 0, 0.1, 0.5);
      // active group
      let act = -1;
      GROUPS.forEach((g, gi) => { if (h.t >= h.cue(g[1]).start) act = gi; });
      CODE.forEach((_, i) => {
        const gi = GROUPS.findIndex(g => g[0].indexOf(i) >= 0);
        const on = gi >= 0 && gi === act;
        h.set(s.hl[i], { o: on ? 0.9 : 0 });
        s.txt[i].setAttribute('fill', on ? C.ink : C.grey);
        h.set(s.txt[i], { o: h.seg(0, 0.2 + 0.03 * i, 0.4) });
      });
      s.call.forEach((c, gi) => {
        const p = h.seg(GROUPS[gi][1], 0, 0.5), dim = act > gi ? 0.45 : 1;
        h.set(c.lab, { o: p * dim, s: 0.9 + 0.1 * p, x: 20 * (1 - p) }); h.set(c.ln, { o: p * dim });
      });
      const sqlOut = h.seg(19, 0, 0.5);
      ap(h, s.sql[0], 14, 0.3, 0.5, { dy: 14, out: 19 }); ap(h, s.sql[1], 15, 0.2, 0.5, { dy: 14, out: 19 }); ap(h, s.sql[2], 16, 0.2, 0.5, { dy: 14, out: 19 });
      ap(h, s.sqlA[0], 15, 0.2, 0.4, { from: 1, out: 19 }); ap(h, s.sqlA[1], 16, 0.2, 0.4, { from: 1, out: 19 });
      drawIn(h, s.loopA, h.seg(18, 0, 1.2, 'inOut')); ap(h, s.loopH, 18, 1.1, 0.3, { from: 1 });
      ap(h, s.o1, 19, 0.6, 0.6, { dy: 14 }); ap(h, s.o2, 19, 0.9, 0.6, { dy: 14 });
      ovl(h, s.o1lit, 20, 0); ap(h, s.start, 20, 0.5, 0.5);
      ap(h, s.tl, 22, 0.8, 0.5); ap(h, s.tr, 22, 1.3, 0.5);
    }
  };

  /* ------------------------------------------------------------------ 10. how loops fail */
  SCENES.s10 = {
    build(h) {
      const s = {};
      const XL = 510, XR = 1410;
      s.cL = h.card(XL, 575, 780, 590); s.cR = h.card(XR, 575, 780, 590);
      s.hL = pill(h, XL, 322, 340, 54, 'Reasoning alone', { size: 28 }); s.hR = pill(h, XR, 322, 340, 54, 'ReAct', { size: 28 });
      s.tag = pill(h, 960, 232, 760, 44, 'Yao et al., ICLR 2023, HotpotQA', { size: 22, fill: C.blue });
      s.bL = h.bot(160 + 40, 405, 0.42); s.bR = h.bot(1060 + 40, 405, 0.42);
      s.sL = h.card(XL, 575, 780, 590, { fill: 'none', shadow: false });
      const rows = [[490, 'Hallucination', 56, 0], [630, 'Reasoning errors', 16, 47], [770, 'Empty results', 0, 23]];
      s.rows = rows.map(r => {
        const o = { lab: [], tr: [], fl: [], val: [] };
        [[160, r[2]], [1060, r[3]]].forEach((c, ci) => {
          o.lab.push(h.label(r[1], c[0], r[0], { anchor: 'start', size: 26, weight: 700, color: C.navy }));
          o.tr.push(h.el('rect', { x: c[0], y: r[0] + 24, width: 540, height: 30, rx: 15, fill: C.tint2 }));
          o.fl.push(h.el('rect', { x: c[0], y: r[0] + 24, width: 0, height: 30, rx: 15, fill: (ci === 1 && r[1] !== 'Hallucination') ? C.yellow : C.blue }));
          o.val.push(h.label(c[1] + '%', c[0] + 565, r[0] + 39, { anchor: 'start', size: 28, weight: 700, color: C.ink }));
        });
        o.v = [r[2], r[3]];
        return o;
      });
      s.ok = h.badge(1735, 529, 'ok', 17); s.warn = h.badge(1735, 669, 'warn', 17);
      s.tileC = tile(h, 640, 950, 1000, 110, ['Grounding removes invented facts and adds', 'loops that repeat or read nothing useful.'], { size: 28, lh: 40, weight: 700, color: C.navy, fill: C.tint1 });
      s.chip1 = pill(h, 1330, 950, 300, 60, 'Cap the turns', { size: 26, fill: C.blue });
      s.chip2 = pill(h, 1660, 950, 320, 60, 'Count the turns', { size: 26, fill: C.blue });
      return s;
    },
    update(h, s) {
      ap(h, s.cL, 0, 0, 0.6, { dx: -30 }); ap(h, s.cR, 0, 0.2, 0.6, { dx: 30 });
      h.set(s.cL, { o: h.seg(0, 0, 0.6), s: pulse(h, 1, 0, 0.02) });
      ap(h, s.hL, 2, 0, 0.5); ap(h, s.hR, 2, 0.3, 0.5);
      ap(h, s.tag, 4, 0.8, 0.6, { dy: -10 });
      h.set(s.tag, { o: h.seg(4, 0.8, 0.6), s: 1 + 0.03 * Math.sin(Math.PI * h.seg(5, 0, 0.9, 'lin')) });
      ap(h, s.bL, 6, 0.3, 0.5, { max: 0.25 }); ap(h, s.bR, 6, 0.6, 0.5, { max: 0.25 });
      h.set(s.bL, { o: 0.25 + 0.75 * h.seg(7, 0, 0.5) }); h.set(s.bR, { o: 0.25 + 0.75 * h.seg(8, 0, 0.5) });
      h.set(s.bL, { o: h.seg(6, 0.3, 0.5) * (0.35 + 0.65 * h.seg(7, 0, 0.5)) }); h.set(s.bR, { o: h.seg(6, 0.6, 0.5) * (0.35 + 0.65 * h.seg(8, 0, 0.5)) });
      const RL = [[9, 10, 11], [13, 14, 15], [16, 16, 17]];
      s.rows.forEach((r, i) => {
        const L = RL[i];
        for (let c = 0; c < 2; c++) {
          const p = h.seg(L[0], 0.1, 0.5), g = h.seg(L[1] + (i === 0 ? 0 : 0), i === 0 ? 0.1 : 0.4, 1.4, 'out');
          h.set(r.lab[c], { o: p }); h.set(r.tr[c], { o: p });
          const gp = i === 0 ? (c === 0 ? h.seg(10, 0.2, 1.6, 'out') : 0) : h.seg(i === 1 ? 15 : 17, 0.1, 1.4, 'out');
          const w = 540 * r.v[c] / 60 * gp;
          r.fl[c].setAttribute('width', Math.max(0, w)); h.set(r.fl[c], { o: w > 1 ? 1 : 0 });
          const vp = c === 0 && i === 0 ? h.seg(10, 1.2, 0.5) : (i === 0 ? h.seg(11, 0.4, 0.5) : h.seg(i === 1 ? 15 : 17, 0.9, 0.5));
          h.set(r.val[c], { o: vp });
        }
      });
      ap(h, s.ok, 11, 0.6, 0.4, { from: 0.4 }); ap(h, s.warn, 15, 1.2, 0.4, { from: 0.4 });
      ap(h, s.tileC, 18, 0, 0.7, { dy: 14 });
      ap(h, s.chip1, 21, 0.3, 0.5, { dy: 10 }); ap(h, s.chip2, 22, 0.3, 0.5, { dy: 10 });
    }
  };

  /* ------------------------------------------------------------------ 11. summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      const Y = [290, 430, 570, 710, 850];
      const T = ['Chat answers once, workflows follow steps, agents choose', 'A fluent answer is a guess until checked', 'Use the simplest design that passes tests',
        'Model asks, our code acts, messages carry on', 'Grounded loops invent less but need a cap'];
      s.pts = Y.map((y, i) => {
        const g = h.group();
        h.card(680, y, 1160, 110, { parent: g });
        h.circle(150, y, 28, { fill: C.navy, parent: g });
        h.label(String(i + 1), 150, y + 1, { size: 28, weight: 700, color: C.white, parent: g });
        h.label(T[i], 205, y, { anchor: 'start', size: 32, weight: 700, color: C.navy, parent: g });
        return g;
      });
      s.lit = Y.map(y => ring(h, 680, y, 1180, 126, { sw: 5 }));
      s.doc = h.doc(1560, 470, 220, 170); s.docLab = h.label('Order 8812', 1560, 600, { size: 28, weight: 700, color: C.navy });
      s.cnt = pill(h, 1560, 690, 240, 50, 'Three turns', { size: 24, fill: C.blue });
      s.arrow = h.dotted('M1560,730 L1560,830', { w: 6 });
      s.tool = tile(h, 1560, 890, 280, 80, 'Tool definition', { size: 28, weight: 700, color: C.navy, fill: C.white });
      s.toolLit = ring(h, 1560, 890, 300, 100, { sw: 6 });
      return s;
    },
    update(h, s) {
      ap(h, s.doc, 0, 0.3, 0.6, { from: 0.7 }); ap(h, s.docLab, 0, 0.8, 0.5);
      const L = [1, 3, 5, 7, 9];
      s.pts.forEach((p, i) => ap(h, p, L[i], 0, 0.6, { dx: -30 }));
      s.lit.forEach((r, i) => h.set(r, { o: i < 5 ? h.seg(10, 0.1 * i, 0.5) : 0 }));
      ap(h, s.cnt, 12, 0.3, 0.5, { dy: 10 });
      drawIn(h, s.arrow, h.seg(13, 0.2, 1.0)); h.set(s.arrow, { o: h.seg(13, 0.2, 0.4) });
      ap(h, s.tool, 13, 1.0, 0.5, { dy: 10 });
      ovl(h, s.toolLit, 14, 0.2);
    }
  };
})();
