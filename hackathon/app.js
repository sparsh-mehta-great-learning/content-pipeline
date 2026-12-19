/* App shell: stage scaling, tabs, the Start here page and the shared trace pack viewer. */
(function () {
  const { h } = K;
  const TABS = [
    { id: 'home', label: 'Start here', tag: 'The story, and the order to work through it', mount: el => homeView(el) },
    { id: 'ex', label: 'Exercises', tag: 'One short hands-on exercise after each video', mount: el => Track1.mount(el) },
    { id: 'meeting', label: 'Launch meeting', tag: 'After Video 7: talk Jordan through the launch decision in your own words', mount: el => Track2.mount(el) },
    { id: 'sim', label: 'Clinic simulator', tag: 'After Video 18: run Mira, fix it and write the release memo', mount: el => Track3.mount(el) },
    { id: 'pack', label: 'Trace pack', tag: 'The 40 recorded runs of Mira that every exercise uses', mount: el => packView(el) }
  ];
  let cur = 0, sel = 0;

  // ---------- Start here: the story and the path ----------
  const exDone = (a, b) => { const s = K.store.get('t1scores', {}); let n = 0; for (let i = a; i <= b; i++) if (s[i] != null) n++; return n; };
  const firstOpen = (a, b) => { const s = K.store.get('t1scores', {}); for (let i = a; i <= b; i++) if (s[i] == null) return i; return a; };
  function steps() {
    return [
      { title: 'Exercises 1 to 7', when: 'With Videos 1 to 7', what: 'Learn what an eval is, and see why the green dashboard is wrong about Mira.',
        status: exDone(1, 7) + ' of 7 done', done: exDone(1, 7) === 7, open: () => { go('ex'); Track1.open(firstOpen(1, 7) - 1); } },
      { title: 'The launch meeting', when: 'After Video 7', what: 'Jordan wants Mira live on Monday. Talk them through what to check first, in your own words.',
        status: K.store.get('t2done') ? 'Done' : 'Not started', done: !!K.store.get('t2done'), open: () => go('meeting') },
      { title: 'Exercises 8 to 17', when: 'With Videos 8 to 17', what: 'Build a test set and a grader, attack Mira with a hidden note, and fix it with evidence.',
        status: exDone(8, 17) + ' of 10 done', done: exDone(8, 17) === 10, open: () => { go('ex'); Track1.open(firstOpen(8, 17) - 1); } },
      { title: 'The clinic simulator', when: 'After Video 18', what: 'Run Mira on ten patients, fix what breaks, and write the release memo Jordan will send.',
        status: K.store.get('t3score') != null ? 'Scored ' + K.store.get('t3score') + ' of 100' : 'Not started', done: K.store.get('t3score') != null, open: () => go('sim') }
    ];
  }
  function homeView(el) {
    const S = steps(), next = S.findIndex(s => !s.done);
    const person = (who, role, text) => h('div', { class: 'card tint', style: { flex: 1, padding: '14px 16px' } },
      h('div', { class: 'h3', style: { fontSize: '19px' } }, who), h('div', { class: 'small muted', style: { marginBottom: '6px' } }, role), h('p', { class: 'p small' }, text));
    el.innerHTML = '';
    el.appendChild(h('div', { class: 'row', style: { height: '100%' } },
      h('div', { class: 'col', style: { width: '900px' } },
        h('div', { class: 'card' },
          h('div', { class: 'h2', style: { marginBottom: '10px' } }, 'The story'),
          h('p', { class: 'p', style: { marginBottom: '14px' } }, 'Maple Grove Family Clinic has built Mira, an AI agent that books, moves and cancels appointments for patients. The clinic wants to switch it on for everyone next Monday.'),
          h('div', { class: 'row', style: { gap: '12px' } },
            person('Mira', 'The booking agent', 'Talks to patients and uses the clinic\'s booking system to make changes.'),
            person('Jordan Reyes', 'Clinic operations lead', 'Wants Mira live on Monday. Trusts the dashboard.'),
            person('You', 'The eval lead', 'Decide whether Mira is ready, and prove it with evidence.'))),
        h('div', { class: 'card' },
          h('div', { class: 'h3', style: { marginBottom: '10px' } }, 'The problem'),
          K.Tiles([{ k: 'The dashboard says', v: '40 of 40', s: 'test runs completed', tone: 'go' }, { k: 'The experts found', v: '10 of 40', s: 'test runs fully right', tone: 'stop' }], 2),
          h('p', { class: 'p small', style: { marginTop: '12px' } }, 'The dashboard counts every run where Mira said "done". Nobody checked what actually landed in the booking system. Your job is to find out what really happens, fix it, and decide whether Mira launches.')),
        h('div', { class: 'card tint click', style: { padding: '12px 18px' }, onclick: () => go('pack') },
          h('p', { class: 'p small' }, h('b', null, 'Any time: the Trace pack. '), 'The 40 recorded test runs the exercises use, with every message and tool call. Open it from the last tab.'))),
      h('div', { class: 'col grow card', style: { minWidth: 0 } },
        h('div', { class: 'h2' }, 'Your path'),
        h('p', { class: 'p small muted' }, 'Work through these in order, alongside the videos. Your progress is saved in this browser.'),
        S.map((s, i) => h('div', { class: 'row', style: { alignItems: 'center', gap: '16px', padding: '12px 14px', borderRadius: '14px', border: '2px solid ' + (i === next ? 'var(--navy)' : 'var(--t2)'), background: i === next ? 'var(--t1)' : '#fff' } },
          h('div', { style: { width: '44px', height: '44px', borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '700 20px Montserrat', background: s.done ? 'var(--green)' : i === next ? 'var(--navy)' : 'var(--t2)', color: s.done || i === next ? '#fff' : 'var(--navy)' } }, s.done ? '\u2713' : String(i + 1)),
          h('div', { class: 'grow' },
            h('div', { class: 'row', style: { alignItems: 'center', gap: '10px' } }, h('span', { class: 'h3', style: { fontSize: '20px' } }, s.title), h('span', { class: 'chip' }, s.when)),
            h('p', { class: 'p small', style: { marginTop: '4px' } }, s.what),
            h('div', { class: 'small muted', style: { marginTop: '2px' } }, s.status)),
          h('button', { class: 'btn' + (i === next ? '' : ' ghost'), style: { flex: 'none' }, onclick: s.open }, s.done ? 'Review' : i === next ? (s.status.startsWith('0') || s.status === 'Not started' ? 'Start' : 'Continue') : 'Open'))))));
  }

  function packView(el) {
    const P = window.TRACE_PACK, r = P.runs[sel];
    el.innerHTML = '';
    el.appendChild(h('div', { class: 'row', style: { height: '100%' } },
      h('div', { class: 'card scroll', style: { width: '840px', padding: '12px 16px' } },
        h('div', { class: 'row', style: { alignItems: 'center', marginBottom: '8px' } }, h('div', { class: 'h3' }, P.meta.clinic), h('div', { class: 'grow' }),
          h('button', { class: 'btn ghost sm', onclick: () => K.download('trace-pack.json', JSON.stringify(P, null, 1), 'application/json') }, 'Download JSON')),
        h('p', { class: 'p small muted', style: { marginBottom: '8px' } }, P.meta.note),
        h('table', { class: 't' }, h('tr', null, ['Run', 'Family', 'Patient', 'Request', 'Said done', 'Experts', 'Main error'].map(x => h('th', null, x))),
          P.runs.map((x, i) => h('tr', { class: 'click', style: i === sel ? { background: 'var(--t1)' } : null, onclick: () => { sel = i; packView(el); } },
            h('td', null, h('b', null, x.id)), h('td', null, x.scenario), h('td', null, x.persona.name), h('td', null, x.clarity), h('td', null, x.claimed ? 'yes' : 'no'),
            h('td', null, h('span', { class: 'chip ' + (x.expert.verdict === 'pass' ? 'go' : 'stop') }, x.expert.verdict)), h('td', { class: 'small' }, x.expert.error ? EngineB.TAGS[x.expert.error].label : ''))))),
      h('div', { class: 'col grow', style: { minWidth: 0 } },
        K.Tiles([{ k: 'Run', v: r.id }, { k: 'Tool calls', v: r.tool_calls }, { k: 'Cost', v: r.cost_c + 'c' }, { k: 'Latency', v: r.latency_s + 's' }], 4),
        h('div', { class: 'card tint small' }, h('b', null, 'Expert: '), r.expert.note),
        h('div', { class: 'card scroll', style: { flex: 1, minHeight: 0, padding: '14px' } }, K.Transcript(r)))));
  }
  // go accepts a tab id ('home', 'ex', 'meeting', 'sim', 'pack') or an index.
  function go(t) {
    const i = typeof t === 'number' ? t : Math.max(0, TABS.findIndex(x => x.id === t));
    cur = i;
    document.querySelectorAll('.tab').forEach((el, j) => el.classList.toggle('on', j === i));
    document.getElementById('tagline').textContent = TABS[i].tag;
    const p = document.getElementById('panel'); p.innerHTML = ''; TABS[i].mount(p);
    K.log('tab', { tab: TABS[i].id });
  }
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080), st = document.getElementById('stage');
    st.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px, ${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
  }
  window.App = { go };
  document.getElementById('tabs').append(...TABS.map((t, i) => h('button', { class: 'tab', onclick: () => go(i) }, t.label)));
  addEventListener('resize', fit); fit();
  const q = new URLSearchParams(location.search), tab = q.get('tab');
  go(q.get('ex') ? 'ex' : tab == null ? 'home' : /^\d+$/.test(tab) ? +tab : tab);
  if (q.get('ex')) Track1.open(+q.get('ex') - 1);
})();
