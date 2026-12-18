/* scenes.js for Foundations and Prompting for Agents: Defining a Tool. One SCENES.sNN per scene in script.json. */
(function () {
  const C = GL.C, clamp = GL.clamp;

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
      size: o.size || 28, weight: 700, shadow: o.shadow, parent: o.parent, dx: o.dx });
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
  function outline(h, cx, cy, w, hh, o = {}) {
    return h.el('rect', { x: cx - w / 2, y: cy - hh / 2, width: w, height: hh, rx: o.r === undefined ? 16 : o.r, fill: o.fill || 'none',
      stroke: o.stroke || C.blue, 'stroke-width': o.sw || 5, 'stroke-dasharray': o.dash || null }, o.parent);
  }
  const pul = (h, i, off, d) => Math.sin(h.seg(i, off, d, 'lin') * Math.PI);
  const win = (h, a, b) => h.seg(a, 0, 0.4) * (1 - h.seg(b, 0, 0.4));

  /* ---------------------------------------------------------------- 1 cover */
  SCENES.s01 = {
    build(h) {
      const s = {}; const F = s.F = h.group();
      s.person = h.person(230, 560, 1.3, { parent: F });
      s.pLab = h.label('Customer', 230, 690, { size: 30, weight: 700, color: C.navy, parent: F });
      s.bubble = tile(h, 520, 340, 520, 100, 'Where is my order?', { size: 32, weight: 700, color: C.navy, parent: F });
      s.slot = h.group(F);
      outline(h, 520, 455, 380, 60, { stroke: C.tint3, sw: 3, dash: '10 9', parent: s.slot });
      h.label('?', 520, 457, { size: 36, weight: 700, color: C.grey, parent: s.slot });
      s.bot = h.bot(960, 560, 1.4);
      s.botLab = h.label('Support agent', 960, 705, { size: 30, weight: 700, color: C.navy });
      s.path = h.dotted('M1070,560 L1590,560', { w: 6, parent: F });
      const c = s.chip = h.group(F);
      h.card(1330, 560, 300, 120, { parent: c });
      h.label('get_order', 1330, 530, { size: 30, weight: 700, color: C.navy, parent: c });
      s.num = h.label('ORD-482913', 1330, 585, { size: 28, weight: 600, color: C.ink, parent: c });
      s.numBox = outline(h, 1330, 585, 220, 40, { r: 10, stroke: C.red, sw: 4, parent: c });
      s.invLab = h.label('Invented number', 1330, 650, { size: 28, weight: 700, color: C.navy, parent: F });
      s.server = h.server(1680, 560, 150);
      s.srvLab = h.label('Order server', 1680, 705, { size: 30, weight: 700, color: C.navy });
      s.warn = h.badge(1760, 480, 'warn', 26);
      s.callLab = h.label('Call goes through', 1650, 760, { size: 30, weight: 700, color: C.navy, parent: F });
      s.parcel = tile(h, 1650, 830, 320, 70, 'Someone else’s parcel', { size: 24, parent: F });
      s.date = pill(h, 1650, 910, 240, 50, 'Delivery date', { fill: C.blue, size: 24, parent: F });
      s.q = tile(h, 960, 920, 1000, 90, 'What does the model actually know about a tool?', { size: 32, weight: 700, color: C.navy, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      ap(h, s.person, 0, 0, 0.6, { from: 0.7, dy: 20 }); ap(h, s.pLab, 0, 0.3, 0.5);
      ap(h, s.bubble, 1, 0, 0.6, { dy: 14 });
      ap(h, s.bot, 2, 0, 0.6, { from: 0.7, dy: 20 }); ap(h, s.botLab, 2, 0.3, 0.5);
      ap(h, s.slot, 3, 0, 0.6);
      const p5 = h.seg(5, 0, 0.6, 'out'), tr = h.seg(9, 0, 1.4, 'inOut');
      h.set(s.chip, { o: p5, x: -330 * (1 - tr), y: -230 * (1 - tr) + 14 * (1 - p5), s: 0.9 + 0.1 * p5 });
      h.set(s.num, { o: h.seg(6, 0.3, 0.6) });
      const nb = Math.max(h.seg(7, 0, 0.4) * (1 - h.seg(8, 0, 0.4)), h.seg(13, 0, 0.4) * (1 - h.seg(15, 0, 0.4)));
      h.set(s.numBox, { o: nb });
      h.set(s.invLab, { o: h.seg(6, 1.3, 0.5) * (1 - h.seg(9, 0, 0.4)), y: 10 * (1 - h.seg(6, 1.3, 0.5)) });
      h.set(s.path, { o: h.seg(8, 0, 0.5) });
      ap(h, s.server, 9, 0, 0.6, { from: 0.8 }); ap(h, s.srvLab, 9, 0.3, 0.5);
      const w = h.seg(9, 1.4, 0.4);
      h.set(s.warn, { o: w, s: 0.4 + 0.6 * w + 0.12 * pul(h, 10, 0, 0.8) });
      ap(h, s.callLab, 9, 1.6, 0.5);
      ap(h, s.parcel, 11, 0.8, 0.6, { dy: 14 });
      ap(h, s.date, 12, 0, 0.5, { dy: 10 });
      h.set(s.F, { o: 1 - h.seg(17, 0, 0.7) });
      h.set(s.warn, { o: w * (1 - h.seg(17, 0, 0.7)), s: 0.4 + 0.6 * w + 0.12 * pul(h, 10, 0, 0.8) });
      h.set(s.callLab, { o: h.seg(9, 1.6, 0.5) * (1 - h.seg(17, 0, 0.7)) });
      ap(h, s.q, 19, 0, 0.7, { dy: 20 });
    }
  };

  /* ---------------------------------------------------------------- 2 agenda */
  SCENES.s02 = {
    build(h) {
      const s = {}; const Y = [300, 420, 540, 660, 780];
      const txt = [null, 'What the model receives about every tool', 'Descriptions that say when not to use', 'A schema that rejects invented fields', 'What each tool can read, do, remember'];
      s.rows = Y.map((y, i) => {
        const g = h.group();
        h.card(990, y, 1560, 92, { fill: C.tint1, shadow: false, parent: g });
        h.circle(170, y, 34, { fill: C.navy, parent: g });
        h.label(String(i + 1), 170, y + 1, { size: 34, weight: 700, color: C.white, parent: g });
        if (txt[i]) h.label(txt[i], 250, y, { anchor: 'start', size: 34, weight: 600, color: C.ink, parent: g });
        return g;
      });
      s.def = h.label('Define', 250, 300, { anchor: 'start', size: 34, weight: 600, color: C.ink });
      s.pills = [['Tool definition', 560, 280], ['Input schema', 860, 250], ['Tool call', 1100, 190]].map(([t, x, w]) => pill(h, x, 300, w, 56, t, { size: 26, fill: C.blue }));
      s.lit = Y.map(y => outline(h, 990, y, 1560, 92, { r: 24, sw: 5 }));
      return s;
    },
    update(h, s) {
      [0, 4, 6, 7, 8].forEach((l, i) => ap(h, s.rows[i], l, 0, 0.5, { dy: 16 }));
      ap(h, s.def, 1, 0.2, 0.4);
      ap(h, s.pills[0], 1, 0.9, 0.5, { dy: -10 }); ap(h, s.pills[1], 2, 0, 0.5, { dy: -10 }); ap(h, s.pills[2], 2, 0.9, 0.5, { dy: -10 });
      s.lit.forEach((r, i) => h.set(r, { o: h.seg(9, 0.1 * i, 0.5) }));
    }
  };

  /* ---------------------------------------------------------------- 3 definition */
  SCENES.s03 = {
    build(h) {
      const s = {};
      s.tints = [[480, 418, 440, 150], [480, 650, 440, 290], [480, 880, 420, 84]].map(a => outline(h, a[0], a[1], a[2], a[3], { fill: C.tint2, stroke: 'none', sw: 0 }));
      s.form = h.group();
      h.card(480, 640, 520, 680, { parent: s.form });
      h.label('Laptop request', 480, 360, { size: 32, weight: 700, color: C.navy, parent: s.form });
      [410, 440, 470].forEach((y, k) => h.el('rect', { x: 280, y: y - 6, width: k === 2 ? 260 : 400, height: 12, rx: 6, fill: C.tint2 }, s.form));
      s.dots = [];
      ['Name', 'Team', 'Date needed'].forEach((t, k) => {
        const y = 560 + 90 * k;
        outline(h, 480, y, 400, 56, { r: 12, stroke: C.tint3, sw: 3, parent: s.form });
        h.label(t, 300, y, { anchor: 'start', size: 24, weight: 600, color: C.grey, parent: s.form });
        s.dots.push(h.circle(655, y, 9, { fill: C.blue }));
      });
      h.card(480, 880, 400, 64, { fill: C.tint2, shadow: false, parent: s.form });
      h.label('Receipt', 480, 880, { size: 28, weight: 700, color: C.navy, parent: s.form });
      s.fLab = h.label('Service-desk form', 480, 245, { size: 30, weight: 700, color: C.navy });
      s.oH = outline(h, 480, 418, 450, 160); s.oF = outline(h, 480, 650, 450, 300);
      s.pills = [['Tool definition', 380, 'Name and description'], ['Input schema', 590, 'Fields, written in JSON'], ['Tool call', 800, 'A request the model writes']].map(([t, y, c]) => {
        const g = h.group();
        pill(h, 1250, y, 340, 70, t, { parent: g });
        h.label(c, 1250, y + 58, { size: 26, weight: 600, color: C.grey, parent: g });
        return g;
      });
      s.pOut = [380, 590, 800].map(y => outline(h, 1250, y + 14, 380, 130, { r: 30, sw: 5 }));
      s.bot = h.bot(930, 820, 0.8);
      s.arrow = h.dotted('M865,820 L750,820', { w: 6 });
      s.gate = h.group();
      h.el('rect', { x: 783, y: 755, width: 14, height: 130, rx: 7, fill: C.navy }, s.gate);
      h.label('Our code', 790, 730, { size: 24, weight: 700, color: C.navy, parent: s.gate });
      s.gateOut = outline(h, 790, 820, 60, 170, { r: 20, sw: 4 });
      return s;
    },
    update(h, s) {
      ap(h, s.form, 0, 0, 0.7, { from: 0.9, dy: 20 }); ap(h, s.fLab, 2, 0, 0.5);
      h.set(s.tints[0], { o: win(h, 3, 4) }); h.set(s.tints[1], { o: win(h, 4, 5) }); h.set(s.tints[2], { o: win(h, 5, 6) });
      h.set(s.oH, { o: win(h, 7, 10) });
      h.set(s.oF, { o: win(h, 10, 14) });
      ap(h, s.pills[0], 8, 0.5, 0.6, { dy: 14 }); ap(h, s.pills[1], 12, 0, 0.6, { dy: 14 }); ap(h, s.pills[2], 15, 0, 0.6, { dy: 14 });
      s.dots.forEach((d, k) => { const p = h.seg(13, 0.8 + 0.4 * k, 0.4); h.set(d, { o: p, s: 0.4 + 0.6 * p }); });
      ap(h, s.bot, 14, 0, 0.6, { from: 0.7 });
      h.set(s.arrow, { o: h.seg(14, 1.2, 0.5) });
      ap(h, s.gate, 17, 0, 0.5, { dy: 10 });
      h.set(s.gateOut, { o: h.seg(18, 0, 0.4) * (1 - h.seg(19, 0, 0.4)) });
      [20, 21, 22].forEach((l, k) => h.set(s.pOut[k], { o: h.seg(l, 0, 0.4) }));
    }
  };

  /* ---------------------------------------------------------------- 4 what the model receives */
  SCENES.s04 = {
    build(h) {
      const s = {};
      s.L = h.group(); h.card(500, 590, 800, 690, { parent: s.L });
      pill(h, 500, 320, 340, 64, 'Model sees', { parent: s.L });
      s.instr = tile(h, 410, 420, 480, 64, 'Instructions', { size: 28, fill: C.tint1, shadow: false });
      s.conv = tile(h, 410, 500, 480, 64, 'Conversation', { size: 28, fill: C.tint1, shadow: false });
      s.cont = h.el('rect', { x: 170, y: 560, width: 480, height: 100, rx: 20, fill: C.tint2 });
      s.tools = ['get_order', 'draft_customer_email', 'lookup_policy', 'Many more'].map((t, k) => tile(h, 410, 615 + 62 * k, 420, 52, t, { size: 24, shadow: false, fill: C.white }));
      s.track = h.el('rect', { x: 762, y: 420, width: 36, height: 400, rx: 18, fill: C.tint2 });
      s.fill = h.el('rect', { x: 762, y: 820, width: 36, height: 0, rx: 18, fill: C.blue });
      s.tk = [h.label('Tokens', 780, 862, { size: 24, weight: 700, color: C.navy }), h.label('each turn', 780, 890, { size: 24, weight: 700, color: C.navy })];
      s.sweep = outline(h, 410, 650, 520, 340, { r: 24 });
      s.sweepT = outline(h, 410, 700, 500, 260, { r: 24 });
      s.R = h.group(); h.card(1420, 590, 800, 690, { parent: s.R });
      pill(h, 1420, 320, 340, 64, 'Our code controls', { parent: s.R });
      s.ctl = ['Whether the call runs', 'What the tool can touch', 'What comes back'].map((t, k) => tile(h, 1420, 440 + 110 * k, 640, 80, t, { size: 30, fill: C.tint1, shadow: false }));
      s.ctlOut = outline(h, 1420, 550, 680, 320, { r: 24, sw: 4 });
      s.hire = h.person(1420, 810, 0.65); s.noKey = h.label('No key', 1420, 910, { size: 26, weight: 700, color: C.navy });
      s.stop = h.badge(1510, 790, 'stop', 22);
      s.join = h.dotted('M905,590 L1015,590', { w: 6 });
      s.oL = outline(h, 500, 590, 810, 700, { r: 28, sw: 6 }); s.oR = outline(h, 1420, 590, 810, 700, { r: 28, sw: 6 });
      s.ask = tile(h, 960, 975, 560, 66, 'The model only asks.', { size: 32, weight: 700, color: C.navy, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      ap(h, s.L, 0, 0, 0.6, { dy: 16 });
      ap(h, s.instr, 1, 0, 0.5, { dy: 14 });
      const t0 = ap(h, s.tools[0], 2, 0, 0.5, { dy: 10 });
      const t1 = ap(h, s.tools[1], 8, 0, 0.5, { dy: 10 }), t2 = ap(h, s.tools[2], 8, 0.7, 0.5, { dy: 10 }), t3 = ap(h, s.tools[3], 10, 0, 0.5, { dy: 10 });
      ap(h, s.conv, 3, 0, 0.5, { dy: 14 });
      s.cont.setAttribute('height', 24 + 62 * (t0 + t1 + t2 + t3));
      h.set(s.cont, { o: h.seg(2, 0, 0.5) });
      const m = clamp(0.16 * t0 + 0.2 * (t1 + t2) + 0.3 * t3 + 0.14 * h.seg(10, 0.5, 1.0));
      s.fill.setAttribute('height', 400 * m); s.fill.setAttribute('y', 820 - 400 * m);
      h.set(s.track, { o: h.seg(8, 0.3, 0.5) }); h.set(s.fill, { o: h.seg(8, 0.3, 0.5) });
      s.tk.forEach(l => h.set(l, { o: h.seg(8, 0.8, 0.5) }));
      h.set(s.sweep, { o: Math.max(pul(h, 4, 0, 1.6), pul(h, 7, 0, 1.4)) });
      h.set(s.sweepT, { o: win(h, 5, 7) });
      ap(h, s.R, 12, 0, 0.6, { dy: 16 });
      ap(h, s.ctl[0], 13, 0, 0.5, { dy: 14 }); ap(h, s.ctl[1], 15, 0, 0.5, { dy: 14 }); ap(h, s.ctl[2], 15, 1.0, 0.5, { dy: 14 });
      h.set(s.ctlOut, { o: win(h, 14, 16) });
      ap(h, s.hire, 16, 0, 0.5, { from: 0.8 }); ap(h, s.noKey, 17, 0, 0.5); ap(h, s.stop, 17, 0.2, 0.4, { from: 0.4 });
      h.set(s.join, { o: h.seg(18, 0, 0.5) });
      h.set(s.oL, { o: h.seg(19, 0, 0.5) }); h.set(s.oR, { o: h.seg(19, 0, 0.5) });
      ap(h, s.ask, 19, 0.2, 0.6, { dy: 14 });
    }
  };

  /* ---------------------------------------------------------------- 5 description */
  SCENES.s05 = {
    build(h) {
      const s = {};
      s.panel = h.group(); h.card(630, 575, 1060, 480, { parent: s.panel });
      s.head = pill(h, 270, 340, 240, 52, 'get_order', { size: 26 });
      const G = [[418, 84, ['Fetches the status and delivery date of one order', 'by its exact order number.'], 'What it does'],
        [520, 60, ['Use it when the customer has given an order number.'], 'When to use it'],
        [628, 84, ['Do not use it for name searches; ask the customer', 'for the order number.'], 'When not to'],
        [748, 84, ['Results show the last scan only; a parcel may be', 'newer than the screen.'], 'The caveat']];
      s.slots = G.map(g => outline(h, 630, g[0], 1000, g[1], { r: 14, stroke: C.tint3, sw: 3, dash: '10 9' }));
      s.tint = G.map(g => outline(h, 630, g[0], 1000, g[1], { r: 14, fill: C.tint1, stroke: 'none', sw: 0 }));
      s.txt = G.map(g => { const e = h.group(); g[2].forEach((t, i) => h.label(t, 150, g[0] + (i - (g[2].length - 1) / 2) * 36, { anchor: 'start', size: 26, weight: 600, color: C.ink, parent: e })); return e; });
      s.call = G.map(g => { const e = h.group(); h.line(`M1140,${g[0]} L1295,${g[0]}`, { w: 5, color: C.tint3, parent: e }); pill(h, 1450, g[0], 300, 64, g[3], { size: 26, fill: C.blue, parent: e }); return e; });
      s.out3 = outline(h, 630, 628, 1020, 100, { r: 18, sw: 5 });
      s.quote = tile(h, 960, 910, 1700, 84, 'Anthropic calls detailed descriptions “by far the most important factor in tool performance.”', { size: 26, fill: C.tint1, shadow: false });
      s.qOut = outline(h, 960, 910, 1720, 100, { r: 26, sw: 4 });
      s.tag1 = tile(h, 1290, 280, 300, 52, 'github_list_prs', { size: 24, fill: C.tint1, shadow: false });
      s.tag2 = tile(h, 1640, 280, 360, 52, 'slack_send_message', { size: 24, fill: C.tint1, shadow: false });
      return s;
    },
    update(h, s) {
      ap(h, s.panel, 0, 0, 0.6, { dy: 16 }); ap(h, s.head, 0, 0.4, 0.5);
      const st = [5, 8, 10, 13], nx = [8, 10, 13, 15];
      s.slots.forEach((r, i) => h.set(r, { o: h.seg(1, 0.2 * i, 0.5) * (1 - h.seg(st[i], 0, 0.4)) }));
      ap(h, s.quote, 3, 0, 0.6, { dy: 14 });
      h.set(s.qOut, { o: win(h, 4, 5) });
      const all = h.seg(15, 0, 0.5);
      st.forEach((l, i) => {
        const a = h.seg(l, 0.3, 0.5), act = Math.max(win(h, l, nx[i]), all);
        h.set(s.txt[i], { o: a * (0.5 + 0.5 * act) });
        h.set(s.tint[i], { o: a * act * 0.9 });
        const c = h.seg(l, 0, 0.5);
        h.set(s.call[i], { o: c * (0.45 + 0.55 * act), x: 20 * (1 - c) });
      });
      h.set(s.out3, { o: win(h, 11, 13) });
      ap(h, s.tag1, 17, 0.5, 0.5, { dy: 10 }); ap(h, s.tag2, 18, 0.3, 0.5, { dy: 10 });
    }
  };

  /* ---------------------------------------------------------------- 6 schema */
  SCENES.s06 = {
    build(h) {
      const s = {};
      s.panel = h.group(); h.card(630, 555, 1060, 500, { parent: s.panel });
      const G = [[414, 50, 'Required field', [1]], [549, 104, 'Its format', [3, 4]], [630, 50, 'No invented fields', [5]], [738, 50, 'Strict', [7]]];
      s.G = G;
      s.tint = G.map(g => outline(h, 630, g[0], 1000, g[1], { r: 12, fill: C.tint1, stroke: 'none', sw: 0 }));
      const L = [[360, 150, '"input_schema": {'], [414, 190, '"required": ["order_id"],'], [468, 190, '"properties": { "order_id": {'],
        [522, 230, '"type": "string",'], [576, 230, '"description": "Format ORD- plus 6 digits" } },'], [630, 190, '"additionalProperties": false'],
        [684, 150, '},'], [738, 150, '"strict": true']];
      s.lines = L.map(l => h.label(l[2], l[1], l[0], { anchor: 'start', size: 28, weight: 600, color: C.ink }));
      s.call = G.map(g => { const e = h.group(); h.line(`M1140,${g[0]} L1295,${g[0]}`, { w: 5, color: C.tint3, parent: e }); pill(h, 1450, g[0], 300, 60, g[2], { size: 26, fill: C.blue, parent: e }); return e; });
      s.extra = h.group(); pill(h, 960, 630, 270, 44, 'customer_name', { size: 22, fill: C.grey, parent: s.extra });
      s.extraX = h.badge(1130, 630, 'stop', 20);
      s.warn = h.badge(1650, 690, 'warn', 24);
      s.tile = tile(h, 960, 920, 1500, 84, 'A call can match the schema and still be the wrong call.', { size: 30, weight: 700, color: C.navy, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      ap(h, s.panel, 0, 0, 0.6, { dy: 16 });
      const st = [3, 5, 7, 10], nx = [5, 7, 10, 17];
      const act = st.map((l, k) => win(h, l, nx[k]));
      s.lines.forEach((l, i) => {
        let a = 0; s.G.forEach((g, k) => { if (g[3].includes(i)) a = act[k]; });
        const base = i === 0 ? h.seg(0, 0.3, 0.5) : h.seg(2, 0, 0.6) * 0.45;
        h.set(l, { o: Math.max(base, h.seg(2, 0, 0.6) * (0.45 + 0.55 * a)) });
      });
      s.tint.forEach((r, k) => h.set(r, { o: act[k] * 0.95 }));
      s.call.forEach((e, k) => { const a = h.seg(st[k], 0, 0.5); h.set(e, { o: a * (0.35 + 0.65 * act[k]), x: 20 * (1 - a) }); });
      const e1 = h.seg(9, 0, 0.5) * (1 - h.seg(10, 0.5, 0.4));
      h.set(s.extra, { o: e1, x: -20 * (1 - h.seg(9, 0, 0.5)) }); h.set(s.extraX, { o: h.seg(9, 0.5, 0.4) * (1 - h.seg(10, 0.5, 0.4)) });
      const w = h.seg(13, 0, 0.4);
      h.set(s.warn, { o: w * (1 - h.seg(18, 0, 0.4)), s: 0.4 + 0.6 * w });
      ap(h, s.tile, 18, 0.2, 0.7, { dy: 14 });
    }
  };

  /* ---------------------------------------------------------------- 7 read, do, remember */
  SCENES.s07 = {
    build(h) {
      const s = {};
      s.ch = [pill(h, 1000, 300, 520, 60, 'Can read and do', { size: 28 }), pill(h, 1590, 300, 300, 60, 'Remembers', { size: 28 })];
      const Y = [430, 560, 690], names = ['get_order', 'draft_customer_email', 'lookup_policy'];
      const cells = ['Reads one order, changes nothing', 'Writes a draft, cannot send', 'Reads the policy library only'];
      s.rows = Y.map((y, i) => tile(h, 340, y, 460, 80, names[i], { size: 28, weight: 700, color: C.navy, fill: C.tint1 }));
      s.cells = Y.map((y, i) => tile(h, 1000, y, 520, 80, cells[i], { size: 26 }));
      s.rem = Y.map(y => tile(h, 1590, y, 300, 80, 'Nothing', { size: 28, color: C.grey }));
      s.hl = outline(h, 925, 560, 1680, 104, { r: 26, sw: 4 });
      s.hl1 = outline(h, 925, 430, 1680, 104, { r: 26, sw: 4 });
      s.chOut = [outline(h, 1000, 300, 560, 84, { r: 40, sw: 4 }), outline(h, 1590, 300, 340, 84, { r: 40, sw: 4 })];
      s.tile = tile(h, 960, 900, 1400, 84, 'A read-only tool can be wrong, and it cannot do damage.', { size: 30, weight: 700, color: C.navy, fill: C.tint1 });
      return s;
    },
    update(h, s) {
      s.ch.forEach((c, i) => ap(h, c, 0, 0.3 * i, 0.5, { dy: 14 }));
      s.rows.forEach((r, i) => ap(h, r, 2, 0.5 * i, 0.5, { dx: -20 }));
      h.set(s.chOut[0], { o: pul(h, 3, 0, 1.6) }); h.set(s.chOut[1], { o: pul(h, 4, 0.8, 1.8) });
      ap(h, s.cells[0], 5, 0, 0.5, { dx: 20 }); ap(h, s.rem[0], 6, 0.8, 0.5, { dx: 20 });
      ap(h, s.cells[1], 7, 0, 0.5, { dx: 20 }); ap(h, s.rem[1], 8, 0.8, 0.5, { dx: 20 });
      ap(h, s.cells[2], 9, 0, 0.5, { dx: 20 }); ap(h, s.rem[2], 10, 0.8, 0.5, { dx: 20 });
      h.set(s.hl, { o: win(h, 13, 16) });
      h.set(s.hl1, { o: win(h, 18, 20) });
      ap(h, s.tile, 20, 0, 0.7, { dy: 14 });
    }
  };

  /* ---------------------------------------------------------------- 8 few broad or many narrow */
  SCENES.s08 = {
    build(h) {
      const s = {};
      s.L = h.group(); h.card(500, 600, 800, 700, { parent: s.L });
      pill(h, 500, 320, 380, 64, 'Many narrow tools', { parent: s.L });
      s.cont = h.el('rect', { x: 170, y: 380, width: 460, height: 330, rx: 20, fill: C.tint1 });
      s.tools = ['List requests', 'Read one', 'Comment', 'Label', 'Close'].map((t, k) => tile(h, 400, 420 + 64 * k, 400, 52, t, { size: 24, shadow: false }));
      s.track = h.el('rect', { x: 742, y: 400, width: 36, height: 300, rx: 18, fill: C.tint2 });
      s.fill = h.el('rect', { x: 742, y: 700, width: 36, height: 0, rx: 18, fill: C.blue });
      s.tk = [h.label('Tokens', 760, 748, { size: 22, weight: 700, color: C.navy }), h.label('each turn', 760, 774, { size: 22, weight: 700, color: C.navy })];
      s.bad = h.badge(260, 850, 'warn', 28); s.badLab = h.label('Wrong pick', 440, 850, { size: 30, weight: 700, color: C.navy });
      s.R = h.group(); h.card(1420, 600, 800, 700, { parent: s.R });
      pill(h, 1420, 320, 380, 64, 'Few broad tools', { parent: s.R });
      s.gh = tile(h, 1420, 450, 480, 90, 'github_pr', { size: 34, weight: 700, color: C.navy, fill: C.tint1 });
      s.af = pill(h, 1420, 570, 300, 56, 'Action field', { fill: C.blue, size: 26 });
      s.chips = ['List', 'Read', 'Comment', 'Label', 'Close'].map((t, k) => pill(h, 1420 + (k - 2) * 150, 670, 136, 54, t, { size: 22, fill: C.white, color: C.navy }));
      s.chipOut = [0, 1, 2, 3, 4].map(k => outline(h, 1420 + (k - 2) * 150, 670, 146, 64, { r: 32, sw: 5 }));
      s.ok = h.badge(1250, 830, 'ok', 28); s.okLab = h.label('Wrong pick less likely', 1520, 830, { size: 28, weight: 700, color: C.navy });
      s.join = h.dotted('M905,600 L1015,600', { w: 6 });
      s.oL = outline(h, 500, 600, 810, 710, { r: 28, sw: 6 }); s.oR = outline(h, 1420, 600, 810, 710, { r: 28, sw: 6 });
      s.all5 = outline(h, 400, 548, 440, 346, { r: 22, sw: 4 });
      return s;
    },
    update(h, s) {
      ap(h, s.L, 0, 0, 0.6, { dy: 16 });
      h.set(s.cont, { o: h.seg(2, 0, 0.5) });
      [[4, 0], [4, 0.9], [4, 1.8], [5, 0], [5, 0.9]].forEach((a, k) => ap(h, s.tools[k], a[0], a[1], 0.5, { dx: -20 }));
      h.set(s.all5, { o: win(h, 6, 7) });
      const m = 0.7 * h.seg(7, 0.2, 1.4) + 0.3 * h.seg(10, 0, 0.8);
      s.fill.setAttribute('height', 300 * m); s.fill.setAttribute('y', 700 - 300 * m);
      h.set(s.track, { o: h.seg(7, 0, 0.5) }); h.set(s.fill, { o: h.seg(7, 0, 0.5) });
      s.tk.forEach(l => h.set(l, { o: h.seg(7, 0.3, 0.5) }));
      ap(h, s.badLab, 8, 0.2, 0.5);
      const b = h.seg(8, 0, 0.5);
      h.set(s.bad, { o: b, s: 0.4 + 0.6 * b + 0.12 * pul(h, 9, 0, 0.8) });
      ap(h, s.R, 11, 0, 0.6, { dy: 16 });
      ap(h, s.gh, 12, 0, 0.5, { dy: 12 }); ap(h, s.af, 12, 1.0, 0.5, { dy: 10 });
      s.chips.forEach((c, k) => ap(h, c, 13, 0.4 * k, 0.4, { dy: 10 }));
      s.chipOut.forEach((o, k) => h.set(o, { o: h.seg(14, 0.4 * k, 0.3) * (1 - h.seg(14, 0.4 * k + 0.5, 0.3)) }));
      ap(h, s.ok, 15, 0, 0.5, { from: 0.4 }); ap(h, s.okLab, 15, 0.2, 0.5);
      h.set(s.join, { o: h.seg(16, 0, 0.5) });
      h.set(s.oL, { o: h.seg(18, 0, 0.4) * (1 - h.seg(21, 0, 0.4)) });
      h.set(s.oR, { o: Math.min(1, h.seg(18, 0, 0.4) * (1 - h.seg(20, 0, 0.4)) + h.seg(21, 0, 0.4)) });
    }
  };

  /* ---------------------------------------------------------------- 9 spec */
  SCENES.s09 = {
    build(h) {
      const s = {};
      s.doc = h.group(); h.card(480, 610, 640, 730, { parent: s.doc });
      h.label('get_order spec', 480, 300, { size: 34, weight: 700, color: C.navy, parent: s.doc });
      const names = ['Name and purpose', 'Inputs', 'Output', 'Failure behaviour', 'Read, do, remember'];
      s.empty = []; s.full = [];
      names.forEach((n, k) => {
        const y = 400 + 110 * k;
        const e = h.group(s.doc); outline(h, 480, y, 560, 82, { r: 16, stroke: C.tint3, sw: 3, dash: '10 9', parent: e });
        h.label(n, 235, y, { anchor: 'start', size: 28, weight: 600, color: C.grey, parent: e }); s.empty.push(e);
        const f = h.group(s.doc); h.card(480, y, 560, 82, { r: 16, fill: C.tint1, stroke: C.blue, shadow: false, parent: f });
        h.label(n, 235, y, { anchor: 'start', size: 28, weight: 700, color: C.navy, parent: f });
        f.appendChild(h.badge(725, y, 'ok', 20)); s.full.push(f);
      });
      s.out = outline(h, 480, 610, 660, 750, { r: 28, sw: 6 });
      s.path = h.dotted('M810,610 L1370,610', { w: 6 });
      s.bot = h.bot(1580, 610, 1.5); s.botLab = h.label('Coding agent', 1580, 770, { size: 30, weight: 700, color: C.navy });
      s.okb = h.badge(1690, 510, 'ok', 28);
      s.fly = iconDoc(h, 1370, 610, 2.0);
      return s;
    },
    update(h, s) {
      ap(h, s.doc, 0, 0, 0.7, { from: 0.9, dy: 20 });
      ap(h, s.bot, 1, 0, 0.6, { from: 0.7 }); ap(h, s.botLab, 1, 0.3, 0.5);
      h.set(s.path, { o: h.seg(1, 0.6, 0.6) });
      const at = [3, 5, 7, 9, 13];
      s.full.forEach((f, k) => { const p = h.seg(at[k], 0, 0.6); h.set(f, { o: p }); h.set(s.empty[k], { o: 1 - p }); });
      h.set(s.out, { o: win(h, 15, 16) });
      const tr = h.seg(17, 0, 1.4, 'inOut'), a0 = h.seg(16, 0, 0.5);
      h.set(s.fly, { o: a0 * (1 - h.seg(18, 0, 0.3)), x: -520 * (1 - tr), s: 0.8 + 0.2 * a0 });
      ap(h, s.okb, 18, 0, 0.5, { from: 0.4 });
    }
  };

  /* ---------------------------------------------------------------- 10 tools over prompt */
  SCENES.s10 = {
    build(h) {
      const s = {}; const X = 440, W = 1320; s.W = W;
      s.l1 = h.label('Our time', 250, 420, { size: 32, weight: 700, color: C.navy });
      s.l2 = h.label('Anthropic’s time', 250, 640, { size: 32, weight: 700, color: C.navy });
      const seg = (x, y, w, col) => h.el('rect', { x, y: y - 60, width: w, height: 120, rx: 18, fill: col });
      s.b1p = seg(X, 420, 0, C.navy); s.b1t = seg(X + W * 0.78, 420, 0, C.tint3);
      s.b2p = seg(X, 640, 0, C.navy); s.b2t = seg(X + W * 0.3, 640, 0, C.blue);
      s.t = [h.label('Prompt', X + W * 0.39, 420, { size: 30, weight: 700, color: C.white }), h.label('Tools', X + W * 0.89, 420, { size: 30, weight: 700, color: C.ink }),
        h.label('Prompt', X + W * 0.15, 640, { size: 30, weight: 700, color: C.white }), h.label('Tools', X + W * 0.65, 640, { size: 30, weight: 700, color: C.white })];
      s.o2 = [outline(h, X + W * 0.65, 640, W * 0.7 + 12, 136, { r: 22 }), outline(h, X + W * 0.89, 420, W * 0.22 + 12, 136, { r: 22 })];
      s.o2all = outline(h, X + W / 2, 640, W + 16, 140, { r: 24 });
      s.ex = ['Order format', 'Rejected field', 'Absolute path'].map((t, k) => pill(h, 640 + 320 * k, 790, 280, 52, t, { size: 24, fill: C.blue }));
      s.tile = tile(h, 960, 905, 1560, 84, 'Anthropic says absolute file paths made its model use the tool “flawlessly”.', { size: 28, fill: C.tint1, weight: 700, color: C.navy });
      s.tOut = outline(h, 960, 905, 1580, 100, { r: 26, sw: 4 });
      s.poka = pill(h, 1100, 530, 960, 54, 'Poka-yoke: a design that makes mistakes hard to make', { size: 26, fill: C.blue });
      return s;
    },
    update(h, s) {
      const W = s.W;
      ap(h, s.l1, 0, 0, 0.5);
      s.b1p.setAttribute('width', W * 0.78 * h.seg(0, 0.3, 1.8, 'inOut')); s.b1t.setAttribute('width', W * 0.22 * h.seg(1, 0, 0.7));
      h.set(s.t[0], { o: h.seg(0, 1.4, 0.5) }); h.set(s.t[1], { o: h.seg(1, 0.4, 0.5) });
      ap(h, s.l2, 6, 0, 0.5);
      s.b2p.setAttribute('width', W * 0.3 * h.seg(6, 0.4, 0.8)); s.b2t.setAttribute('width', W * 0.7 * h.seg(7, 0, 2.2, 'inOut'));
      h.set(s.t[2], { o: h.seg(6, 1.0, 0.4) }); h.set(s.t[3], { o: h.seg(7, 1.6, 0.5) });
      [s.b1p, s.b1t, s.b2p, s.b2t].forEach(e => h.set(e, { o: 1 }));
      h.set(s.o2[1], { o: Math.max(pul(h, 3, 0, 1.6), pul(h, 5, 0, 1.6)) });
      h.set(s.o2[0], { o: Math.max(win(h, 12, 13), win(h, 13, 17), pul(h, 8, 0, 1.4)) * 1 });
      ap(h, s.tile, 10, 0, 0.7, { dy: 14 });
      h.set(s.tOut, { o: h.seg(11, 0, 0.5) });
      s.ex.forEach((e, k) => ap(h, e, 17, 0.9 * k + 0.3, 0.5, { dy: 10 }));
      h.set(s.o2all, { o: h.seg(20, 0, 0.5) });
      ap(h, s.poka, 13, 0.3, 0.6, { dy: 10 });
    }
  };

  /* ---------------------------------------------------------------- 11 summary */
  SCENES.s11 = {
    build(h) {
      const s = {};
      const txt = ['A tool is a name, a description and a schema', 'Every definition rides on every call', 'The description says when not to use it', 'Each tool states what it reads, does and remembers', 'Time spent on tools pays back'];
      s.pts = txt.map((t, i) => { const y = 290 + 130 * i, g = h.group();
        h.card(600, y, 1000, 96, { fill: C.tint1, shadow: false, parent: g });
        h.circle(250, y, 30, { fill: C.navy, parent: g }); h.label(String(i + 1), 250, y + 1, { size: 30, weight: 700, color: C.white, parent: g });
        h.label(t, 305, y, { anchor: 'start', size: 30, weight: 600, color: C.ink, parent: g }); return g; });
      s.lit = txt.map((t, i) => outline(h, 600, 290 + 130 * i, 1010, 104, { r: 26, sw: 5 }));
      s.anchor = h.group(); h.doc(1560, 500, 280, 220, { parent: s.anchor });
      h.label('get_order', 1560, 660, { size: 30, weight: 700, color: C.navy, parent: s.anchor });
      s.aOut = outline(h, 1560, 540, 330, 330, { r: 30, sw: 5 });
      return s;
    },
    update(h, s) {
      ap(h, s.anchor, 0, 0, 0.6, { from: 0.8 });
      [1, 3, 5, 7, 10].forEach((l, i) => ap(h, s.pts[i], l, 0, 0.6, { dy: 16 }));
      s.lit.forEach((r, i) => h.set(r, { o: h.seg(11, 0.15 * i, 0.5) }));
      h.set(s.aOut, { o: Math.max(pul(h, 2, 0, 1.5), h.seg(11, 0, 0.5), pul(h, 12, 0, 1.5)) });
    }
  };
})();
