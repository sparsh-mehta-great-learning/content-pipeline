/* GL hands-on kit: interactive constructs for the hackathon tracks.
   Scenes in the video player are pure functions of time. These constructs are pure functions of state:
   each one takes data and callbacks and returns a DOM node. No timers, no animation loops. */
(function (g) {
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style' && typeof v === 'object') { for (const s in v) { if (v[s] == null) continue; if (s.startsWith('--')) e.style.setProperty(s, v[s]); else e.style[s] = v[s]; } }
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach(c => { if (c == null || c === false) return; e.appendChild(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  }
  const pct = v => Math.round(v * 100) + '%';

  // ---------- state, score and event log ----------
  const mem = {};
  const store = {
    get(k, d) { if (k in mem) return mem[k]; try { const v = localStorage.getItem('glh:' + k); if (v != null) return (mem[k] = JSON.parse(v)); } catch (e) { } return d; },
    set(k, v) { mem[k] = v; try { localStorage.setItem('glh:' + k, JSON.stringify(v)); } catch (e) { } }
  };
  const events = [];
  let tick = 0;
  function log(type, data) { events.push(Object.assign({ n: ++tick, type }, data || {})); }
  function download(name, text, mime) {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: mime || 'text/plain' })), download: name });
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- constructs ----------
  const Card = (o, ...kids) => h('div', { class: 'card ' + (o.cls || '') + (o.onClick ? ' click' : ''), style: o.style, onclick: o.onClick },
    o.title ? h('div', { class: 'h3' }, o.title) : null, o.body ? h('p', { class: 'p', style: { marginTop: '8px' } }, o.body) : null, kids);

  function Chain(links, k) {
    const e = h('div', { class: 'chain' });
    links.forEach((l, i) => { if (i) e.appendChild(h('i')); e.appendChild(h('span', { class: i === k ? 'on' : '' }, l)); });
    return e;
  }

  // Agent configuration: each button shows what it helps and what it costs.
  function ButtonPanel(buttons, cfg, onChange, opt) {
    opt = opt || {};
    return h('div', { class: 'bp' }, buttons.map(b => {
      const locked = opt.locked && opt.locked[b.id];
      return h('div', {
        class: 'bp-item' + (cfg[b.id] ? ' on' : '') + (locked ? ' locked' : ''), role: 'switch', 'aria-checked': String(!!cfg[b.id]),
        onclick: () => { if (locked) return; cfg[b.id] = !cfg[b.id]; log('toggle', { id: b.id, on: cfg[b.id] }); onChange(cfg); }
      }, h('div', { class: 'sw' }),
        h('div', null, h('div', { class: 'bp-name' }, b.label, locked ? h('span', { class: 'chip lock', style: { marginLeft: '8px' } }, locked) : null),
          opt.compact ? null : h('div', { class: 'bp-hh' }, h('span', { class: 'hp' }, h('b', null, 'Helps: '), b.help), ' ', h('span', { class: 'hm' }, h('b', null, 'Costs: '), b.harm))));
    }));
  }

  function Transcript(run) {
    const roles = { user: 'Patient', agent: 'Mira', tool: 'Tool call', result: 'Result', note: 'System' };
    return h('div', { class: 'tr' }, run.steps.map(s => h('div', { class: 'ln ' + s.r + (s.r === 'result' && /^ERROR/.test(s.t) ? ' err' : '') }, h('b', null, roles[s.r]), h('div', null, s.t))));
  }

  const Tiles = (items, cols) => h('div', { class: 'tiles', style: { gridTemplateColumns: `repeat(${cols || items.length}, 1fr)` } },
    items.map(t => h('div', { class: 'tile' }, h('div', { class: 'k' }, t.k), h('div', { class: 'v ' + (t.tone || '') }, t.v), t.s ? h('div', { class: 's' }, t.s) : null)));

  // One square per run: green = right outcome and process, yellow = right outcome only, red = wrong outcome.
  function RunStrip(runs, sel, onPick) {
    return h('div', { class: 'runs' }, runs.map((r, i) => h('div', {
      class: 'run-dot ' + (r.pass ? 'pass' : r.outcome_ok ? 'proc' : 'fail') + (i === sel ? ' sel' : ''), title: r.tags.map(t => EngineB.TAGS[t].label).join(', ') || 'Right outcome, right process',
      onclick: () => onPick(i)
    }, i + 1)));
  }

  function Avatar(initials) {
    return h('div', { class: 'avatar', html: `<svg width="120" height="120" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="#D5E4F8"/><circle cx="60" cy="48" r="20" fill="#0E39A9"/><rect x="28" y="74" width="64" height="40" rx="20" fill="#0E39A9"/><text x="60" y="54" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="16" fill="#fff">${initials}</text></svg>` });
  }

  function DialogueNode(o) {
    return h('div', { class: 'col', style: { gap: '18px' } },
      h('div', { class: 'npc' }, Avatar(o.initials || 'OL'),
        h('div', { class: 'col', style: { gap: '8px' } },
          h('div', { class: 'row', style: { alignItems: 'center', gap: '14px' } }, h('div', { class: 'h3' }, o.npc), o.mood ? Mood(o.mood) : null, o.step ? h('span', { class: 'chip' }, o.step) : null),
          h('div', { class: 'bubble' }, o.line))),
      h('div', { class: 'col', style: { gap: '10px' } }, o.options.map((op, i) => h('button', { class: 'opt', onclick: () => o.onPick(i) }, op.t))));
  }
  function Mood(state) {
    const f = { strong: 3, mixed: 2, weak: 1 }[state];
    return h('div', { class: 'mood ' + state, title: 'Meeting mood: ' + state }, [0, 1, 2].map(i => h('span', { class: i < f ? 'f' : '' })));
  }

  // Assign each item to one bucket. Check reveals right and wrong with feedback.
  function Sort(o) {
    const pick = o.items.map(() => null);
    let checked = false;
    const wrap = h('div', { class: 'col', style: { gap: '8px' } });
    function draw() {
      wrap.innerHTML = '';
      o.items.forEach((it, i) => {
        const ok = pick[i] === it.a;
        const row = h('div', { class: 'sort-item' + (checked ? (ok ? ' right' : ' wrong') : '') },
          h('div', { class: 'txt' }, it.t, checked && it.fb ? h('div', { class: 'fb' }, it.fb) : null),
          h('div', { class: 'opts' }, o.buckets.map((b, bi) => h('button', {
            class: 'pick' + (checked ? (bi === it.a ? ' right' : (pick[i] === bi ? ' wrong' : '')) : (pick[i] === bi ? ' on' : '')),
            onclick: () => { if (checked) return; pick[i] = bi; draw(); }
          }, b))));
        wrap.appendChild(row);
      });
      const done = pick.every(p => p != null);
      wrap.appendChild(h('div', { class: 'row', style: { alignItems: 'center' } },
        h('button', { class: 'btn', disabled: !done || checked, onclick: () => { checked = true; const s = pick.filter((p, i) => p === o.items[i].a).length / o.items.length; log('check', { id: o.id, score: s }); o.onScore && o.onScore(s); draw(); } }, 'Check my answers'),
        checked ? h('button', { class: 'btn ghost', onclick: () => { checked = false; pick.fill(null); draw(); } }, 'Try again') : null,
        checked ? h('span', { class: 'h3' }, pick.filter((p, i) => p === o.items[i].a).length + ' of ' + o.items.length + ' right') : h('span', { class: 'muted small' }, done ? '' : 'Pick one answer per row.')));
    }
    draw();
    return wrap;
  }

  // Single-answer questions, checked together.
  function Quiz(o) {
    const pick = o.qs.map(() => null);
    let checked = false;
    const wrap = h('div', { class: 'col', style: { gap: '14px' } });
    function draw() {
      wrap.innerHTML = '';
      o.qs.forEach((q, i) => {
        wrap.appendChild(h('div', { class: 'card', style: { padding: '14px 18px' } },
          h('div', { class: 'h3', style: { fontSize: '19px', marginBottom: '8px' } }, q.q),
          h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '8px' } }, q.o.map((t, oi) => h('button', {
            class: 'pick' + (checked ? (oi === q.a ? ' right' : (pick[i] === oi ? ' wrong' : '')) : (pick[i] === oi ? ' on' : '')),
            style: { fontSize: '15.5px', fontWeight: 500, textAlign: 'left', whiteSpace: 'normal' },
            onclick: () => { if (!checked) { pick[i] = oi; draw(); } }
          }, t))),
          checked && q.fb ? h('div', { class: 'fb', style: { marginTop: '8px' } }, q.fb) : null));
      });
      const done = pick.every(p => p != null);
      wrap.appendChild(h('div', { class: 'row', style: { alignItems: 'center' } },
        h('button', { class: 'btn', disabled: !done || checked, onclick: () => { checked = true; const s = pick.filter((p, i) => p === o.qs[i].a).length / o.qs.length; log('check', { id: o.id, score: s }); o.onScore && o.onScore(s); draw(); } }, 'Check'),
        checked ? h('button', { class: 'btn ghost', onclick: () => { checked = false; pick.fill(null); draw(); } }, 'Try again') : null,
        checked ? h('span', { class: 'h3' }, pick.filter((p, i) => p === o.qs[i].a).length + ' of ' + o.qs.length + ' right') : null));
    }
    draw();
    return wrap;
  }

  const ScoreRing = (p, label) => h('div', { class: 'col', style: { alignItems: 'center', gap: '6px' } },
    h('div', { class: 'score-ring', style: { '--p': Math.round(p * 100) } }, h('span', null, Math.round(p * 100))), label ? h('div', { class: 'muted small' }, label) : null);
  const Bar = (p, color) => h('div', { class: 'bar' }, h('div', { style: { width: pct(p), background: color || '' } }));

  g.K = { h, pct, store, log, events, download, Card, Chain, ButtonPanel, Transcript, Tiles, RunStrip, Avatar, DialogueNode, Mood, Sort, Quiz, ScoreRing, Bar };
})(window);
