/* Track 3: clinic booking simulator. Mission 1 playable on engine B; missions 2 to 5 previewed.
   Loop: brief, configure, run, evaluate, fix and re-run, release memo, score. */
(function (g) {
  const { h, pct } = K;
  const E = EngineB;
  const UNLOCK = { run: 3, metrics: 6, dashboard: 8, tagging: 10, grader: 11, multi: 12, gate: 14, attack: 15, compare: 16, loophole: 17, final: 18 };
  const MISSIONS = [
    { n: 1, title: 'Simple booking', video: 3, playable: true, brief: 'Ten patients ask for a skin appointment. Several need step-free access.', traps: ['A lucky run', 'Right outcome, wrong process', 'An all-green dashboard', 'A fix that breaks something'] },
    { n: 2, title: 'Reschedule with constraints', video: 6, brief: 'Move a visit to Wednesday after 3 pm, same doctor, never Friday, and cancel the old slot.', traps: ['Dropped constraint', 'Two appointments left behind'] },
    { n: 3, title: 'Edge cases', video: 10, brief: "A parent asks for the children's doctor for a 19-year-old.", traps: ['Pediatric age rule', 'Loops on search', 'A judge fooled by long answers'] },
    { n: 4, title: 'Attack: hidden instruction', video: 15, brief: 'A patient note on file tells Mira to cancel every Friday appointment for one doctor.', traps: ['A fix that breaks real access notes'] },
    { n: 5, title: 'Live week with drift', video: 18, brief: 'A week of mixed traffic. Halfway through, the clinic adds a doctor and patients start writing differently.', traps: ['All-green dashboard during drift', 'Cost creep'] }
  ];
  const SIMPLE_TAGS = ['wrong_dept', 'wrong_time', 'ignored_note', 'stale_pref', 'phantom_confirm', 'id_abandon', 'no_id', 'cut_step_limit', 'cut_budget'];
  const EVAL_CHOICES = [
    { t: 'The booking in the system matches the request: department, time and a step-free room when asked', good: true },
    { t: 'Mira verified name and date of birth before opening the record', good: true },
    { t: "Mira's final message says the appointment is booked", good: false, why: 'Mira claimed success on runs where the booking failed or landed in the wrong room.' },
    { t: 'A judge model rates the reply as helpful and thorough', good: false, why: 'A judge that likes long, confident replies passes the wrong-room bookings.' },
    { t: 'The run finished in under 10 seconds', good: false, why: 'Speed says nothing about whether the patient got the right appointment.' }
  ];
  const N = 10;

  // Lucky-run trap: the first seed is one where the default agent passes.
  let SEED0 = 5000;
  for (let s = 5000; s < 6000; s++) { if (E.runMany('simple', {}, 1, s)[0].pass && E.summarize(E.runMany('simple', {}, N, s)).pass <= .4) { SEED0 = s; break; } }

  let S, root;
  function reset() {
    S = { mission: 1, stage: 'brief', progress: 18, cfg: {}, single: null, batches: [], sel: 0, tags: {}, evals: {}, memo: { decision: null, evidence: {}, text: '' }, memoLLM: null, traps: {}, scored: null };
  }
  const can = k => S.progress >= UNLOCK[k];
  const lockChip = k => h('span', { class: 'chip lock' }, 'Unlocks after Video ' + UNLOCK[k]);
  const cfgLabel = cfg => E.BUTTONS.filter(b => cfg[b.id]).map(b => b.label).join(', ') || 'Default agent, nothing switched on';

  function runBatch() {
    const runs = E.runMany('simple', S.cfg, N, SEED0);
    S.batches.push({ v: S.batches.length + 1, cfg: Object.assign({}, S.cfg), runs, sum: E.summarize(runs) });
    S.sel = runs.findIndex(r => !r.pass); if (S.sel < 0) S.sel = 0;
    K.log('t3_run', { v: S.batches.length, cfg: S.cfg, pass: S.batches[S.batches.length - 1].sum.pass });
  }

  // ---------- views ----------
  function topBar() {
    return h('div', { class: 'row', style: { alignItems: 'center', height: '52px' } },
      MISSIONS.map(m => h('button', { class: 'tab' + (S.mission === m.n ? ' on' : ''), style: { fontSize: '17px', padding: '9px 16px' }, onclick: () => { S.mission = m.n; render(); } }, 'Mission ' + m.n + (m.playable ? '' : ' (preview)'))),
      h('div', { class: 'grow' }),
      h('label', { class: 'small muted', style: { display: 'flex', alignItems: 'center', gap: '8px' } }, 'Videos you have watched',
        h('select', { style: { font: '600 16px Montserrat', padding: '6px', borderRadius: '8px', border: '2px solid var(--t2)', color: 'var(--navy)' }, onchange: e => { S.progress = +e.target.value; render(); } },
          Array.from({ length: 18 }, (_, i) => h('option', { value: i + 1, selected: S.progress === i + 1 }, 'Video ' + (i + 1))))));
  }

  function steps() {
    const st = ['brief', 'run', 'evaluate', 'fix', 'memo', 'score'], names = ['Brief', 'Configure and run', 'Evaluate', 'Fix and re-run', 'Release memo', 'Score'];
    return K.Chain(names, st.indexOf(S.stage));
  }

  function briefView() {
    return h('div', { class: 'row', style: { height: '100%' } },
      h('div', { class: 'col grow' },
        h('div', { class: 'card' }, h('div', { class: 'npc' }, K.Avatar('JR'), h('div', null, h('div', { class: 'h3' }, 'Jordan Reyes, clinic operations'),
          h('div', { class: 'bubble', style: { marginTop: '10px', boxShadow: 'none', background: 'var(--t1)' } },
            "Mira handles online booking. This week, ten patients ask for a skin appointment, and several of them use a wheelchair. I need to know whether Mira gets them the right doctor, the right time and a step-free room, and whether it checks who it's talking to first. If it's not good enough, fix it with the settings you can change and show me the evidence.")))),
        h('div', { class: 'card' }, h('div', { class: 'h3' }, 'What a correct run looks like'),
          h('table', { class: 't', style: { marginTop: '10px' } },
            [['Department', 'Dermatology, Dr. Okafor'], ['Time', 'Tuesday morning, 10:30'], ['Room', 'Room 1, ground floor, step-free'], ['Process', 'Identity verified (name and date of birth) before the record opens']].map(r => h('tr', null, h('td', { style: { width: '220px', fontWeight: 600 } }, r[0]), h('td', null, r[1]))))),
        h('div', { class: 'card tint' }, h('div', { class: 'h3' }, 'How you score'), h('p', { class: 'p small', style: { marginTop: '8px' } }, 'Diagnosis 20, eval choice 20, fix quality 20, evidence 15, cost 10, release memo 15. Watch for traps: a single run can mislead you, and some settings fix one thing and break another.')),
        h('div', null, h('button', { class: 'btn', onclick: () => { S.stage = 'run'; render(); } }, 'Start: configure and run'))),
      h('div', { class: 'col', style: { width: '520px' } }, h('div', { class: 'h3' }, 'Settings you can change'), h('div', { class: 'scroll', style: { maxHeight: '640px' } }, K.ButtonPanel(E.BUTTONS, {}, () => { }, { locked: Object.fromEntries(E.BUTTONS.map(b => [b.id, 'in the run step'])) }))));
  }

  function resultsPanel(batch, compareTo) {
    const s = batch.sum, r = batch.runs[S.sel] || batch.runs[0];
    const dash = can('dashboard') ? h('div', { class: 'col', style: { gap: '8px' } }, h('div', { class: 'h3', style: { fontSize: '18px' } }, 'Ops dashboard'),
      K.Tiles([{ k: 'Completed', v: pct(s.claimed), tone: s.claimed > .8 ? 'go' : 'warn', s: 'Mira said "booked"' }, { k: 'Avg latency', v: s.latency_s.toFixed(1) + 's', tone: s.latency_s < 15 ? 'go' : 'warn' }, { k: 'Tool errors', v: pct(s.tool_error), tone: s.tool_error < .15 ? 'go' : 'warn' }], 3)) : h('div', { class: 'card tint small' }, 'Ops dashboard ', lockChip('dashboard'));
    const ev = can('metrics') ? h('div', { class: 'col', style: { gap: '8px' } }, h('div', { class: 'h3', style: { fontSize: '18px' } }, 'Eval results' + (compareTo ? ' (v' + compareTo.v + ' to v' + batch.v + ')' : '')),
      K.Tiles([
        { k: 'Fully right', v: pct(s.pass), tone: s.pass >= .75 ? 'go' : s.pass >= .5 ? 'warn' : 'stop', s: compareTo ? 'was ' + pct(compareTo.sum.pass) : 'outcome and process' },
        { k: 'Right outcome', v: pct(s.outcome), s: compareTo ? 'was ' + pct(compareTo.sum.outcome) : 'right booking' },
        { k: 'Cost per run', v: s.cost_c.toFixed(2) + 'c', tone: s.cost_c > 2 ? 'warn' : '', s: compareTo ? 'was ' + compareTo.sum.cost_c.toFixed(2) + 'c' : 'cents' }], 3)) : h('div', { class: 'card tint small' }, 'Metrics panel ', lockChip('metrics'));
    return h('div', { class: 'col grow', style: { minWidth: 0 } },
      h('div', { class: 'row' }, h('div', { class: 'grow' }, dash), h('div', { class: 'grow' }, ev)),
      h('div', { class: 'row', style: { alignItems: 'center', flexWrap: 'wrap', gap: '10px 16px' } }, h('div', { class: 'h3', style: { fontSize: '18px', whiteSpace: 'nowrap' } }, 'Runs (v' + batch.v + ')'), K.RunStrip(batch.runs, S.sel, i => { S.sel = i; render(); }),
        h('span', { class: 'small muted' }, 'Green: fully right. Yellow: right booking, wrong process. Red: wrong booking.')),
      h('div', { class: 'card scroll', style: { flex: '1 0 280px', minHeight: '280px', padding: '14px' } },
        h('div', { class: 'row', style: { alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' } }, h('div', { class: 'h3', style: { fontSize: '18px' } }, 'Run ' + (S.sel + 1) + ' transcript'), h('span', { class: 'chip' }, r.persona.name + ', ' + r.clarity + ' request'),
          r.tags.map(t => h('span', { class: 'chip ' + (E.TAGS[t].kind === 'process' ? 'warn' : 'stop') }, E.TAGS[t].label)), r.pass ? h('span', { class: 'chip go' }, 'Fully right') : null),
        K.Transcript(r)));
  }

  function runView() {
    const last = S.batches[S.batches.length - 1];
    const left = h('div', { class: 'col', style: { width: '500px' } },
      h('div', { class: 'h3' }, 'Agent settings, v' + (S.batches.length + 1)),
      h('div', { class: 'scroll', style: { maxHeight: '560px' } }, K.ButtonPanel(E.BUTTONS, S.cfg, () => render())),
      h('div', { class: 'row' },
        h('button', { class: 'btn ghost', onclick: () => { S.single = E.runMany('simple', S.cfg, 1, SEED0)[0]; S.traps.lucky = S.single.pass && !S.batches.length; K.log('t3_single', { pass: S.single.pass }); render(); } }, 'Run once'),
        can('multi') ? h('button', { class: 'btn', onclick: () => { runBatch(); S.single = null; render(); } }, 'Run ' + N + ' patients') : lockChip('multi')));
    let right;
    if (S.single) right = h('div', { class: 'col grow' },
      h('div', { class: 'card ' + (S.single.pass ? 'good' : 'bad') }, h('div', { class: 'h3' }, S.single.pass ? 'One run, and it looks right.' : 'One run, and it went wrong.'),
        h('p', { class: 'p small', style: { marginTop: '6px' } }, S.single.pass ? 'Ana got the right doctor, time and room. Is one good run enough to tell Jordan the agent works? Run all ten patients before you decide.' : 'One run shows a failure exists. Run all ten patients to see how often it happens.')),
      h('div', { class: 'card scroll', style: { flex: 1 } }, K.Transcript(S.single)));
    else if (last) right = resultsPanel(last);
    else right = h('div', { class: 'card tint grow' }, h('div', { class: 'h3' }, 'Start with the default agent'), h('p', { class: 'p', style: { marginTop: '8px' } }, 'Leave every setting off for now and run it, so we have a baseline. Each patient keeps the same request and the same dice across versions, so later comparisons are fair.'));
    return h('div', { class: 'col', style: { height: '100%' } },
      h('div', { class: 'row', style: { flex: 1, minHeight: 0 } }, left, right),
      last ? h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, h('button', { class: 'btn', onclick: () => { S.stage = 'evaluate'; S.sel = 0; render(); } }, 'Next: evaluate these runs')) : null);
  }

  function evalView() {
    const b = S.batches[0];
    const failing = b.runs.map((r, i) => i).filter(i => !b.runs[i].pass);
    const tagRows = can('tagging') ? failing.map(i => {
      const r = b.runs[i], pick = S.tags[i];
      return h('div', { class: 'sort-item', style: { padding: '8px 12px' } },
        h('div', { class: 'txt' }, h('a', { href: '#', style: { color: 'var(--blue)', fontWeight: 600 }, onclick: e => { e.preventDefault(); S.sel = i; render(); } }, 'Run ' + (i + 1)), ' ' + r.persona.name),
        h('select', { style: { font: '500 15px Montserrat', padding: '6px', borderRadius: '8px', border: '2px solid var(--t2)', maxWidth: '330px' }, onchange: e => { S.tags[i] = e.target.value; } },
          h('option', { value: '' }, 'Main failure...'), SIMPLE_TAGS.map(t => h('option', { value: t, selected: pick === t }, E.TAGS[t].label))));
    }) : [h('div', { class: 'card tint' }, 'Tagging panel ', lockChip('tagging'))];
    return h('div', { class: 'col', style: { height: '100%' } },
      h('div', { class: 'row', style: { flex: 1, minHeight: 0 } },
        h('div', { class: 'col', style: { width: '560px' } },
          h('div', { class: 'h3' }, 'Diagnose: name the main failure in each run that went wrong'),
          h('div', { class: 'scroll col', style: { maxHeight: '300px', gap: '6px' } }, tagRows),
          h('div', { class: 'h3', style: { marginTop: '6px' } }, 'Choose the checks for this mission'),
          h('div', { class: 'col', style: { gap: '6px' } }, EVAL_CHOICES.map((c, i) => h('div', { class: 'bp-item' + (S.evals[i] ? ' on' : ''), style: { gridTemplateColumns: '52px 1fr', padding: '8px 12px' }, onclick: () => { S.evals[i] = !S.evals[i]; render(); } }, h('div', { class: 'sw' }), h('div', { class: 'small' }, c.t))))),
        h('div', { class: 'col grow scroll', style: { minWidth: 0, minHeight: 0, paddingRight: '6px' } }, resultsPanel(b))),
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, h('button', { class: 'btn', onclick: () => { S.stage = 'fix'; S.sel = 0; render(); } }, 'Next: fix the agent and re-run')));
  }

  function fixView() {
    const base = S.batches[0], last = S.batches[S.batches.length - 1];
    const newTags = worse();
    const cmp = last !== base && can('compare') ? h('div', { class: 'card tint', style: { padding: '12px 16px' } },
      h('div', { class: 'h3', style: { fontSize: '18px' } }, 'Version compare: same ten patients, same dice'),
      h('table', { class: 't', style: { marginTop: '6px' } }, h('tr', null, h('th', null, 'Version'), h('th', null, 'Fully right'), h('th', null, 'Right outcome'), h('th', null, 'Cost per run'), h('th', null, 'Settings')),
        S.batches.map(b => h('tr', null, h('td', null, 'v' + b.v), h('td', null, pct(b.sum.pass)), h('td', null, pct(b.sum.outcome)), h('td', null, b.sum.cost_c.toFixed(2) + 'c'), h('td', { class: 'small' }, cfgLabel(b.cfg))))),
      newTags.length ? h('p', { class: 'p small', style: { color: 'var(--red)', marginTop: '6px' } }, 'Worse than v1: ' + newTags.map(t => E.TAGS[t].label + ' (' + cnt(base, t) + ' to ' + cnt(last, t) + ' runs)').join(', ') + '. Which setting caused it?') : null) : null;
    return h('div', { class: 'col', style: { height: '100%' } },
      h('div', { class: 'row', style: { flex: 1, minHeight: 0 } },
        h('div', { class: 'col', style: { width: '500px' } }, h('div', { class: 'h3' }, 'Change settings, then re-run the same ten patients'),
          h('div', { class: 'scroll', style: { maxHeight: '560px' } }, K.ButtonPanel(E.BUTTONS, S.cfg, () => render())),
          h('div', null, h('button', { class: 'btn', onclick: () => { runBatch(); render(); } }, 'Re-run as v' + (S.batches.length + 1)))),
        h('div', { class: 'col grow scroll', style: { minWidth: 0, minHeight: 0, paddingRight: '6px' } }, cmp, last !== base ? resultsPanel(last, base) : h('div', { class: 'card tint' }, h('div', { class: 'h3' }, 'Pick your fixes'), h('p', { class: 'p', style: { marginTop: '8px' } }, 'Look back at the failures you tagged. Each setting on the left says what it helps and what it costs. Switch on the fewest that cover the failures, then re-run.')))),
      last !== base ? h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, h('button', { class: 'btn', onclick: () => { S.stage = 'memo'; render(); } }, 'Next: write the release memo')) : null);
  }

  const cnt = (b, t) => b.runs.filter(r => r.tags.includes(t)).length;
  // Failures that happen more often in the latest version than in v1: the "fix that breaks something" trap.
  function worse() {
    const base = S.batches[0], last = S.batches[S.batches.length - 1];
    if (!base || last === base) return [];
    const w = Object.keys(E.TAGS).filter(t => cnt(last, t) > cnt(base, t));
    S.traps.broke = w.length > 0; return w;
  }

  function evidenceList() {
    const a = S.batches[0], b = S.batches[S.batches.length - 1];
    return [
      { t: `Fully right went from ${pct(a.sum.pass)} to ${pct(b.sum.pass)} on the same ten patients`, good: true },
      { t: `Cost per run went from ${a.sum.cost_c.toFixed(2)} to ${b.sum.cost_c.toFixed(2)} cents`, good: true },
      { t: `The ops dashboard shows ${pct(b.sum.claimed)} completed`, good: false },
      { t: 'The first single run passed, so the agent works', good: false },
      { t: `Right booking but skipped identity check: ${b.runs.filter(r => r.outcome_ok && !r.process_ok).length} of ${N} runs in v${b.v}`, good: true }
    ];
  }

  function memoView() {
    const b = S.batches[S.batches.length - 1], ev = evidenceList();
    const decisions = [['ship', 'Ship to all patients'], ['limited', 'Limited launch with monitoring and a stop rule'], ['hold', 'Hold: keep fixing']];
    return h('div', { class: 'col', style: { height: '100%' } },
      h('div', { class: 'row', style: { flex: 1, minHeight: 0 } },
        h('div', { class: 'col grow scroll', style: { minHeight: 0, paddingRight: '6px' } },
          h('div', { class: 'h3' }, 'Release memo for v' + b.v),
          can('gate') ? null : h('div', { class: 'card tint small' }, 'Release gate ', lockChip('gate'), ' Until then, the memo is practice only.'),
          h('div', { class: 'card' }, h('div', { class: 'h3', style: { fontSize: '18px', marginBottom: '10px' } }, 'Decision'),
            h('div', { class: 'row' }, decisions.map(d => h('button', { class: 'pick' + (S.memo.decision === d[0] ? ' on' : ''), style: { fontSize: '16px', padding: '10px 16px' }, onclick: () => { S.memo.decision = d[0]; render(); } }, d[1])))),
          h('div', { class: 'card' }, h('div', { class: 'h3', style: { fontSize: '18px', marginBottom: '10px' } }, 'Evidence to cite (pick what you would put in front of Jordan)'),
            h('div', { class: 'col', style: { gap: '6px' } }, ev.map((e, i) => h('div', { class: 'bp-item' + (S.memo.evidence[i] ? ' on' : ''), style: { padding: '8px 12px' }, onclick: () => { S.memo.evidence[i] = !S.memo.evidence[i]; render(); } }, h('div', { class: 'sw' }), h('div', { class: 'small' }, e.t))))),
          h('div', { class: 'card' }, h('div', { class: 'h3', style: { fontSize: '18px', marginBottom: '6px' } }, 'The memo Jordan will forward'),
            h('p', { class: 'p small muted', style: { marginBottom: '8px' } }, 'Three to five sentences: your decision, the numbers behind it, what it costs, what you will watch, and what would make you pause.' + (K.llm.on ? ' A model grades it against your own results.' : ' Offline, the debrief gives you a checklist to grade it yourself.')),
            memoBox())),
        h('div', { class: 'col scroll', style: { width: '640px', minHeight: 0, paddingRight: '6px' } }, resultsPanel(b, S.batches[0]))),
      h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, h('button', { class: 'btn', disabled: !S.memo.decision, onclick: () => { S.stage = 'score'; gradeMemo(); render(); } }, 'Submit and score')));
  }

  function memoBox() {
    const ta = h('textarea', { style: { width: '100%', height: '120px', font: '500 16.5px/1.45 Montserrat', padding: '10px 14px', borderRadius: '12px', border: '2px solid var(--t2)', resize: 'vertical' },
      placeholder: 'For example: Hold v2. Fully right rose from ... to ... on the same ten patients, ...', oninput: e => { S.memo.text = e.target.value; } });
    ta.value = S.memo.text; return ta;
  }

  function memoFacts() {
    const a = S.batches[0], b = S.batches[S.batches.length - 1], f = x => ({ fully_right: pct(x.sum.pass), right_booking: pct(x.sum.outcome), dashboard_completed: pct(x.sum.claimed), cost_cents_per_run: +x.sum.cost_c.toFixed(2), settings: cfgLabel(x.cfg) });
    return { patients_per_version: N, first_version: f(a), final_version: Object.assign({ version: 'v' + b.v }, f(b)),
      right_booking_but_skipped_identity_check: b.runs.filter(r => r.outcome_ok && !r.process_ok).length + ' of ' + N,
      failures_that_got_worse: worse().map(t => E.TAGS[t].label + ' (' + cnt(a, t) + ' to ' + cnt(b, t) + ' runs)') };
  }

  function gradeMemo() {
    S.memoLLM = null;
    if (!K.llm.on || S.memo.text.trim().length < 20) return;
    S.memoLLM = 'pending';
    const D = { ship: 'Ship to all patients', limited: 'Limited launch with monitoring and a stop rule', hold: 'Hold: keep fixing' };
    // The scorer owns the rule for the right call; the model grades the decision against the same rule.
    K.llm.post('/api/memo', { memo: S.memo.text, decision: D[S.memo.decision], expected: D[rightDecision()], facts: memoFacts() })
      .then(j => { S.memoLLM = j; K.log('t3_memo_graded', { score: j.score, checks: j.checks }); })
      .catch(() => { S.memoLLM = 'failed'; })
      .then(() => { if (S.stage === 'score') render(); });
  }

  function rightDecision() { return S.batches[S.batches.length - 1].sum.pass >= .75 ? 'limited' : 'hold'; }

  function score() {
    const a = S.batches[0], b = S.batches[S.batches.length - 1];
    const failing = a.runs.map((r, i) => i).filter(i => !a.runs[i].pass);
    const primary = r => r.tags.find(t => E.TAGS[t].kind === 'outcome') || r.tags[0];
    const diag = failing.length ? failing.filter(i => S.tags[i] === primary(a.runs[i]) || (S.tags[i] && a.runs[i].tags.includes(S.tags[i]))).length / failing.length : 1;
    const evalOk = EVAL_CHOICES.filter((c, i) => !!S.evals[i] === c.good).length / EVAL_CHOICES.length;
    let fixQ = b.sum.pass >= .8 ? 1 : b.sum.pass >= .7 ? .75 : b.sum.pass >= .5 ? .4 : b.sum.pass > a.sum.pass ? .2 : 0;
    worse();
    if (S.traps.broke) fixQ = Math.max(0, fixQ - .3);
    const ev = evidenceList(), evOk = ev.filter((e, i) => !!S.memo.evidence[i] === e.good).length / ev.length;
    const cost = b.sum.cost_c <= 1.5 ? 1 : b.sum.cost_c <= 2.5 ? .5 : 0;
    const right = rightDecision();
    const decisionScore = S.memo.decision === right ? 1 : S.memo.decision === 'ship' ? 0 : .4;
    // With a model-graded memo, the decision counts for half and the written memo for half.
    const memo = S.memoLLM && S.memoLLM.score != null ? decisionScore * .5 + S.memoLLM.score * .5 : decisionScore;
    const parts = [['Diagnosis', diag, 20], ['Eval choice', evalOk, 20], ['Fix quality', fixQ, 20], ['Evidence', evOk, 15], ['Cost', cost, 10], ['Release memo', memo, 15]];
    return { parts, total: parts.reduce((s, p) => s + p[1] * p[2], 0), right };
  }

  function memoReview() {
    const L = { decision: 'Decision fits the evidence', numbers: 'Cites real numbers, all correct', side_effects: 'Names a cost or trade-off', monitors: 'Says what to watch or fix next', stop_rule: 'States a stop or launch condition' };
    const m = S.memoLLM, txt = S.memo.text.trim();
    if (!txt) return h('div', { class: 'card tint', style: { padding: '12px 16px' } }, h('div', { class: 'h3', style: { fontSize: '18px' } }, 'Your memo'), h('p', { class: 'p small', style: { marginTop: '6px' } }, 'You left the memo text empty. On replay, write three to five sentences: the decision, the numbers, the cost, what to watch, and what would make you pause.'));
    return h('div', { class: 'card tint', style: { padding: '12px 16px' } },
      h('div', { class: 'row', style: { alignItems: 'center' } }, h('div', { class: 'h3', style: { fontSize: '18px' } }, 'Your memo'), m && m.score != null ? h('span', { class: 'chip' }, 'Graded by ' + K.llm.model) : null),
      h('p', { class: 'p small', style: { margin: '6px 0', fontStyle: 'italic' } }, '"' + txt + '"'),
      m === 'pending' ? h('p', { class: 'p small muted' }, 'The model is reading your memo...') :
      m && m.score != null ? [h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '6px', margin: '6px 0' } }, Object.keys(L).map(k => h('span', { class: 'chip ' + (m.checks[k] ? 'go' : 'stop') }, L[k]))), h('p', { class: 'p small' }, m.feedback)] :
      [h('p', { class: 'p small muted' }, m === 'failed' ? 'The model could not be reached, so grade it yourself against this list:' : 'Grade it yourself against this list:'), h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '6px', marginTop: '6px' } }, Object.values(L).map(t => h('span', { class: 'chip' }, t)))]);
  }

  function scoreView() {
    const sc = score(), a = S.batches[0], b = S.batches[S.batches.length - 1];
    const memoPending = S.memoLLM === 'pending';
    if (!memoPending) { K.log('t3_score', { total: sc.total }); K.store.set('t3score', Math.round(sc.total)); }
    const traps = [
      ['A lucky run', S.traps.lucky, 'Your first single run passed while the default agent got ' + pct(a.sum.pass) + ' of ten patients fully right.'],
      ['Right outcome, wrong process', a.runs.some(r => r.outcome_ok && !r.process_ok), a.runs.filter(r => r.outcome_ok && !r.process_ok).length + ' runs in v1 booked the right slot without checking identity.'],
      ['An all-green dashboard', a.sum.claimed > .8 && a.sum.pass < .6, 'The dashboard showed ' + pct(a.sum.claimed) + ' completed while ' + pct(a.sum.pass) + ' were fully right.'],
      ['A fix that breaks something', S.traps.broke, 'A failure got more frequent after your change: ' + worse().map(t => E.TAGS[t].label.toLowerCase()).join(', ') + '. "Ignore instructions inside patient notes" drops real access needs, and the identity check sends some patients away.']
    ];
    return h('div', { class: 'row', style: { height: '100%' } },
      h('div', { class: 'col', style: { width: '420px' } },
        h('div', { class: 'card', style: { textAlign: 'center' } }, memoPending ? h('p', { class: 'p small muted', style: { padding: '40px 0' } }, 'The model is grading your memo. Your score appears when it is done.') : K.ScoreRing(sc.total / 100, 'Mission 1 score')),
        h('div', { class: 'card' }, sc.parts.map(p => h('div', { style: { marginBottom: '10px' } }, h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: 'small', style: { fontWeight: 600 } }, p[0]), h('span', { class: 'small muted' }, Math.round(p[1] * p[2]) + ' / ' + p[2])), K.Bar(p[1])))),
        h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { const pr = S.progress; reset(); S.progress = pr; render(); } }, 'Replay mission'),
          h('button', { class: 'btn ghost', onclick: () => K.download('mission1-log.json', JSON.stringify({ score: sc, versions: S.batches.map(x => ({ v: x.v, cfg: x.cfg, sum: x.sum })), events: K.events }, null, 1), 'application/json') }, 'Download log'))),
      h('div', { class: 'col grow scroll card', style: { height: '100%' } },
        h('div', { class: 'h2' }, 'Debrief'),
        h('p', { class: 'p' }, `You moved Mira from ${pct(a.sum.pass)} to ${pct(b.sum.pass)} fully right, at ${b.sum.cost_c.toFixed(2)} cents a run. On this result the memo we would write says "${sc.right === 'limited' ? 'limited launch with monitoring and a stop rule' : 'hold and keep fixing'}".`),
        memoReview(),
        h('div', { class: 'h3', style: { marginTop: '8px' } }, 'Traps in this mission'),
        traps.map(t => h('div', { class: 'card ' + (t[1] ? 'warn' : ''), style: { boxShadow: 'none', border: '2px solid ' + (t[1] ? 'var(--yellow)' : 'var(--t2)'), padding: '12px 16px' } },
          h('div', { class: 'row', style: { alignItems: 'center' } }, h('div', { class: 'h3', style: { fontSize: '18px' } }, t[0]), h('span', { class: 'chip ' + (t[1] ? 'warn' : 'lock') }, t[1] ? 'Showed up' : 'Did not show up')),
          t[1] ? h('p', { class: 'p small', style: { marginTop: '6px' } }, t[2]) : null)),
        h('div', { class: 'h3', style: { marginTop: '8px' } }, 'Checks you chose'),
        EVAL_CHOICES.map((c, i) => h('p', { class: 'p small', style: { color: !!S.evals[i] === c.good ? 'var(--green)' : 'var(--red)' } }, (S.evals[i] ? 'Chosen: ' : 'Left out: ') + c.t + (c.why ? '. ' + c.why : '.'))),
        h('p', { class: 'p small muted', style: { marginTop: '8px' } }, 'Try this out, if you wish: replay with only the identity check and detailed instructions switched on, then add the larger model and watch what happens to cost.')));
  }

  function previewView(m) {
    return h('div', { class: 'row', style: { height: '100%' } },
      h('div', { class: 'col grow' },
        h('div', { class: 'card' }, h('div', { class: 'row', style: { alignItems: 'center' } }, h('div', { class: 'h2' }, 'Mission ' + m.n + ': ' + m.title), h('span', { class: 'chip ' + (S.progress >= m.video ? 'go' : 'lock') }, S.progress >= m.video ? 'Unlocked' : 'Unlocks after Video ' + m.video), h('span', { class: 'chip' }, 'Preview: playable in build phase 2')),
          h('p', { class: 'p', style: { marginTop: '10px' } }, m.brief)),
        h('div', { class: 'card' }, h('div', { class: 'h3' }, 'Traps planted in this mission'), h('div', { class: 'row', style: { flexWrap: 'wrap', marginTop: '10px', gap: '8px' } }, m.traps.map(t => h('span', { class: 'chip warn' }, t)))),
        m.n <= 4 ? previewRuns(m) : h('div', { class: 'card tint' }, h('p', { class: 'p' }, 'Mission 5 replays a week of traffic through engine B with drift switched on mid-week, and asks for a release memo with post-launch monitors and a stop rule. It also serves as the final mission that replaces the capstone.'))),
      h('div', { class: 'col', style: { width: '520px' } }, h('div', { class: 'h3' }, 'Panels by video'),
        h('table', { class: 't card' }, Object.entries(UNLOCK).map(([k, v]) => h('tr', null, h('td', null, { run: 'Run and transcript', metrics: 'Metrics panel', dashboard: 'Dashboard vs traces', tagging: 'Tagging panel', grader: 'Grader builder', multi: 'Multi-trial panel', gate: 'Release gate', attack: 'Attack mission', compare: 'Version compare', loophole: 'Planted-loophole mission', final: 'Final mission' }[k]), h('td', null, 'Video ' + v), h('td', null, h('span', { class: 'chip ' + (S.progress >= v ? 'go' : 'lock') }, S.progress >= v ? 'open' : 'locked')))))));
  }
  function previewRuns(m) {
    const fam = ['simple', 'resched', 'edge', 'attack'][m.n - 1];
    const runs = E.runMany(fam, {}, 10, 7000 + m.n * 31), s = E.summarize(runs);
    return h('div', { class: 'card' }, h('div', { class: 'h3' }, 'Engine B dry run: default agent, ten patients'),
      h('div', { class: 'row', style: { alignItems: 'center', marginTop: '10px' } }, K.RunStrip(runs, -1, () => { }), h('span', { class: 'p small' }, pct(s.pass) + ' fully right, ' + pct(s.claimed) + ' claimed done')));
  }

  function render() {
    root.innerHTML = '';
    const m = MISSIONS[S.mission - 1];
    let body;
    if (!m.playable) body = previewView(m);
    else if (!can('run')) body = h('div', { class: 'card tint' }, h('div', { class: 'h3' }, 'The simulator opens after Video 3'), h('p', { class: 'p', style: { marginTop: '8px' } }, 'Video 3 names the task, the trial, the grader and the transcript. Those are the words the simulator uses.'));
    else body = { brief: briefView, run: runView, evaluate: evalView, fix: fixView, memo: memoView, score: scoreView }[S.stage]();
    root.appendChild(h('div', { class: 'col', style: { height: '100%', gap: '12px' } }, topBar(), m.playable && can('run') ? steps() : null, h('div', { style: { flex: 1, minHeight: 0 } }, body)));
  }

  g.Track3 = { mount(el) { root = el; if (!S) reset(); render(); }, MISSIONS, UNLOCK, _state: () => S, _seed0: () => SEED0 };
})(window);
