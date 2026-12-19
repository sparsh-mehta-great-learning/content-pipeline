/* Video Pipeline Studio: runs list, new run, run page (progress, gate 1 plan review, gate 2 video review, files).
   Routes: #/  #/new  #/run/<id>  #/run/<id>/files/<path> */
(function () {
  const app = document.getElementById('app');
  const STAGES = ['sources', 'research', 'reconcile', 'plan', 'gate_1', 'segments', 'review', 'gate_2', 'export', 'done'];
  const STAGE_LABEL = { sources: 'Sources', research: 'Research', reconcile: 'Reconcile', plan: 'Plan', gate_1: 'Gate 1',
    segments: 'Segments', review: 'Review', gate_2: 'Gate 2', export: 'Export', done: 'Done' };
  const drafts = {};          // unsent notes per run, so a refresh from the live stream never wipes what was typed
  let live = null;            // the open EventSource
  let page = 0;               // bumped on every route change; a slow load from an older page checks it and stops
  // Generated videos run LLM-written code: show them sandboxed (no access to the studio or its API).
  const SANDBOX = 'allow-scripts allow-downloads allow-popups allow-modals allow-forms';

  // ------------------------------------------------------------------ DOM helpers
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;            // only ever given Markdown.render output (escaped)
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false)
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    return el;
  }
  const md = text => h('div', { class: 'md', html: Markdown.render(text) });
  const when = t => t ? new Date(t).toLocaleString() : '';
  function toast(msg, bad) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.className = bad ? 'error' : ''; t.hidden = false;
    clearTimeout(toast.timer); toast.timer = setTimeout(() => { t.hidden = true; }, bad ? 7000 : 3000);
  }
  function statusPill(status) {
    const cls = (status || '').startsWith('waiting') ? 'waiting' : status;
    const text = { waiting_for_gate_1: 'Plan to approve', waiting_for_gate_2: 'Videos to review' }[status] || status;
    return h('span', { class: `pill ${cls}` }, text);
  }
  async function guarded(button, fn) {
    button.disabled = true;
    try { await fn(); } catch (e) { toast(e.message, true); } finally { button.disabled = false; }
  }

  // ------------------------------------------------------------------ router
  function route() {
    if (live) { live.close(); live = null; }
    page++;
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    if (parts[0] === 'new') return newRun();
    if (parts[0] === 'run' && parts[1] && parts[2] === 'files') return files(decodeURIComponent(parts[1]), decodeURIComponent(parts.slice(3).join('/')));
    if (parts[0] === 'run' && parts[1]) return runPage(decodeURIComponent(parts[1]));
    return runsList();
  }
  window.addEventListener('hashchange', route);

  // ------------------------------------------------------------------ runs list
  async function runsList() {
    app.replaceChildren(h('div', { class: 'empty' }, 'Loading runs…'));
    let list;
    try { list = await API.runs(); } catch (e) { return app.replaceChildren(h('div', { class: 'callout error' }, e.message)); }
    const body = list.length ? h('table', { class: 'list' },
      h('thead', {}, h('tr', {}, ['Unit', 'Profile', 'Stage', 'Status', 'Voice', 'Updated'].map(x => h('th', {}, x)))),
      h('tbody', {}, list.map(r => h('tr', { class: 'click', onclick: () => { location.hash = `#/run/${r.id}`; } },
        h('td', {}, h('strong', {}, r.unit_name), h('div', { class: 'muted small' }, r.id)),
        h('td', {}, r.profile), h('td', {}, STAGE_LABEL[r.stage] || r.stage), h('td', {}, statusPill(r.status)),
        h('td', {}, (r.voice || {}).engine || 'edge'), h('td', { class: 'small' }, when(r.updated_at))))))
      : h('div', { class: 'empty' }, 'No runs yet. ', h('a', { href: '#/new' }, 'Start the first one.'));
    app.replaceChildren(h('div', { class: 'spread' }, h('h1', {}, 'Runs'), h('a', { class: 'button primary', href: '#/new' }, 'New run')),
      h('div', { class: 'panel' }, body));
  }

  // ------------------------------------------------------------------ new run
  async function newRun() {
    let profiles = [], cfg = {};
    try { [profiles, cfg] = await Promise.all([API.profiles(), API.config()]); } catch (e) { toast(e.message, true); }
    const voices = (cfg.voice || {}).engines || {};
    const f = {
      profile: h('select', { id: 'profile' }, profiles.map(p => h('option', { value: p.name }, `${p.program} (${p.name})`))),
      unit: h('input', { type: 'text', id: 'unit', placeholder: 'e.g. Module 1, Measuring AI Pilots', maxlength: 120 }),
      inputs: h('textarea', { class: 'code', id: 'inputs', placeholder: '# Module inputs: ...' }),
      links: h('textarea', { id: 'links', placeholder: 'https://example.com/paper.pdf\nhttps://example.com/article' }),
      voiceName: h('input', { type: 'text', id: 'voice-name', placeholder: 'leave empty for the default' }),
      rate: h('input', { type: 'text', id: 'voice-rate', placeholder: '+0% (Edge only)' }),
    };
    const engine = name => h('label', {}, h('input', { type: 'radio', name: 'engine', value: name, checked: name === ((cfg.voice || {}).default_engine || 'edge') }),
      name === 'edge' ? h('span', {}, h('strong', {}, 'Edge'), ' — free, no key. ', h('span', { class: 'muted small' }, (voices.edge || {}).voice || ''))
                      : h('span', {}, h('strong', {}, 'OpenAI'), ' — paid, needs OPENAI_API_KEY. ', h('span', { class: 'muted small' }, (voices.openai || {}).voice || '')));
    const submit = h('button', { class: 'primary', type: 'submit' }, 'Start run');
    const form = h('form', { class: 'panel', onsubmit: e => {
      e.preventDefault();
      guarded(submit, async () => {
        const voice = { engine: form.querySelector('input[name=engine]:checked').value };
        if (f.voiceName.value.trim()) voice.voice = f.voiceName.value.trim();
        if (f.rate.value.trim()) voice.rate = f.rate.value.trim();
        const run = await API.createRun({
          profile: f.profile.value, unit_name: f.unit.value.trim(), module_inputs: f.inputs.value,
          links: f.links.value.split('\n').map(x => x.trim()).filter(Boolean), voice,
        });
        toast('Run started');
        location.hash = `#/run/${run.id}`;
      });
    } },
      h('label', { for: 'profile' }, 'Programme profile'), f.profile,
      h('label', { for: 'unit' }, 'Unit name'), f.unit,
      h('div', { class: 'spread' }, h('label', { for: 'inputs' }, 'Module inputs (module-inputs.md)'),
        h('button', { type: 'button', class: 'small', onclick: e => guarded(e.currentTarget, async () => {
          if (f.inputs.value.trim() && !f.armed) { f.armed = true; return toast('Click again to replace what you typed with the template'); }
          f.armed = false; f.inputs.value = (await API.template()).text;
        }) }, 'Start from template')),
      f.inputs,
      h('div', { class: 'hint' }, 'Learning outcomes and conceptual topics decide what is taught: one video per topic, in this order.'),
      h('label', { for: 'links' }, 'Research links (optional, one per line)'), f.links,
      h('div', { class: 'hint' }, 'Web pages and PDFs. Three models research the topics from these sources and from the web.'),
      h('label', {}, 'Voice'), h('div', { class: 'choice' }, engine('edge'), engine('openai')),
      h('div', { class: 'row' }, h('div', { style: 'flex:2' }, h('label', { for: 'voice-name' }, 'Voice name (optional)'), f.voiceName),
        h('div', { style: 'flex:1' }, h('label', { for: 'voice-rate' }, 'Rate (optional)'), f.rate)),
      h('div', { class: 'row', style: 'margin-top:18px' }, submit, h('a', { href: '#/' }, 'Cancel')));
    app.replaceChildren(h('h1', {}, 'New run'), h('p', { class: 'muted' }, 'The run researches, plans and stops for your approval before anything is built.'), form);
  }

  // ------------------------------------------------------------------ run page
  async function runPage(id) {
    const mine = page;
    app.replaceChildren(h('div', { class: 'empty' }, 'Loading run…'));
    let m;
    try { m = await API.run(id); } catch (e) { return mine === page && app.replaceChildren(h('div', { class: 'callout error' }, e.message)); }
    if (mine !== page) return;               // the user went elsewhere while this loaded

    const head = h('div'), main = h('div'), activity = h('ul', { class: 'events' }), usageBox = h('div', { class: 'kv' });
    app.replaceChildren(head, h('div', { class: 'grid' }, main,
      h('aside', {},
        h('div', { class: 'panel' }, h('h2', {}, 'Activity'), activity),
        h('div', { class: 'panel' }, h('h2', {}, 'Model use'), usageBox),
        h('div', { class: 'panel' }, h('h2', {}, 'Files'), h('a', { href: `#/run/${id}/files/` }, 'Browse the run folder')),
        feedbackPanel(id))));

    let shownKey = null;
    const refresh = async manifest => {
      m = manifest || await API.run(id);
      renderHead(head, m);
      const key = `${m.stage}|${m.status}|${JSON.stringify(m.segment_status || {})}`;
      if (key !== shownKey) { shownKey = key; renderMain(main, m, refresh); }
      renderUsage(usageBox, await API.usage(id).catch(() => null));
    };
    await refresh(m);
    if (mine !== page) return;

    live = API.stream(id);
    live.addEventListener('run_event', e => addEvent(activity, JSON.parse(e.data)));
    live.addEventListener('manifest', e => refresh(JSON.parse(e.data)));
    live.onerror = () => {};   // the browser reconnects by itself
  }

  function renderHead(el, m) {
    const at = STAGES.indexOf(m.stage);
    el.replaceChildren(
      h('div', { class: 'spread' },
        h('div', {}, h('h1', {}, m.unit_name), h('div', { class: 'muted small' },
          `${m.profile} · voice ${(m.voice || {}).engine || 'edge'} · created ${when(m.created_at)} · ${m.id}`)),
        statusPill(m.status)),
      h('div', { class: 'stepper' }, STAGES.map((s, i) => h('div', {
        class: ['step', s.startsWith('gate') && 'gate', i < at && 'done', i === at && (m.status === 'failed' ? 'failed' : 'current'),
          m.stage === 'done' && 'done'].filter(Boolean).join(' '),
      }, STAGE_LABEL[s]))));
  }

  function renderMain(el, m, refresh) {
    const id = m.id;
    if (m.status === 'failed') {
      const err = (m.errors || []).slice(-1)[0] || {};
      const b = h('button', { class: 'primary', onclick: () => guarded(b, async () => { await API.resume(id); toast('Retrying'); refresh(); }) }, `Retry ${STAGE_LABEL[err.stage] || 'stage'}`);
      return el.replaceChildren(h('div', { class: 'panel' }, h('div', { class: 'callout error' },
        h('strong', {}, `The ${STAGE_LABEL[err.stage] || ''} stage failed.`), h('pre', { style: 'white-space:pre-wrap;margin:8px 0 0' }, err.error || '')),
        h('p', { class: 'muted' }, 'Fix the cause (inputs, keys, model settings), then retry. Full traceback: logs/errors.jsonl.'), b));
    }
    if (m.status === 'waiting_for_gate_1') return gate1(el, m, refresh);
    if (m.status === 'waiting_for_gate_2') return gate2(el, m, refresh);
    if (m.status === 'done') return doneView(el, m);
    const stalled = (m.status === 'running' || m.status === 'queued') && m.active === false;
    const research = m.research ? h('p', { class: 'small muted' }, `Briefs: ${(m.research.briefs || []).join(', ') || 'none yet'}` +
      ((m.research.skipped || []).length ? ` · skipped: ${m.research.skipped.map(s => s.reason).join('; ')}` : '')) : null;
    const resume = stalled ? h('button', { class: 'primary', onclick: () => guarded(resume, async () => { await API.resume(id); toast('Resumed'); refresh(); }) }, `Resume ${STAGE_LABEL[m.stage] || ''}`) : null;
    el.replaceChildren(h('div', { class: 'panel' }, h('h2', {}, stalled ? 'Stopped' : m.status === 'queued' ? 'Queued' : `Working: ${STAGE_LABEL[m.stage]}`),
      stalled ? h('div', { class: 'callout' }, 'Nothing is working on this run (the server was probably restarted). Resume carries on from this stage.', h('div', { style: 'margin-top:8px' }, resume)) : null,
      h('p', { class: 'muted' }, {
        sources: 'Checking the inputs and fetching the research links.',
        research: 'Three models are writing research briefs in parallel. This takes a few minutes.',
        reconcile: 'Comparing the briefs claim by claim.',
        plan: 'Planning one video per topic, scene by scene.',
        segments: 'Each video is being written, animated, built and checked by its own agent. This is the longest step.',
        review: 'Re-running every check and writing the review sheet.',
        export: 'Rendering MP4 and subtitles for each video.',
      }[m.stage] || ''), research,
      segmentStatusTable(m)));
  }

  function segmentStatusTable(m) {
    const st = m.segment_status || {};
    const titles = Object.fromEntries(((m.plan || {}).segments || []).map(s => [s.number, s.title]));
    const nums = (m.segments || []).length ? m.segments : Object.keys(titles).map(Number);
    if (!nums.length) return null;
    return h('table', { class: 'list' }, h('thead', {}, h('tr', {}, ['#', 'Video', 'Status'].map(x => h('th', {}, x)))),
      h('tbody', {}, nums.map(n => h('tr', {}, h('td', {}, n), h('td', {}, titles[n] || ''),
        h('td', {}, st[n] ? statusPill(st[n].status) : h('span', { class: 'muted small' }, 'not built yet'))))));
  }

  // ---- gate 1: read the plan, approve or send notes
  async function gate1(el, m, refresh) {
    const id = m.id, d = drafts[id] = drafts[id] || {};
    const tabs = [['Module plan', 'animated-video/plan/segment-plan.md']];
    for (const s of ((m.plan || {}).segments || [])) tabs.push([`${s.number}. ${s.title}`, `animated-video/plan/segment_plans/segment${s.number}.md`]);
    tabs.push(['Reconciliation', 'animated-video/plan/reconciliation.md']);
    for (const b of ((m.research || {}).briefs || [])) tabs.push([`Brief: ${b}`, `research/research-brief-${b}.md`]);
    tabs.push(['Inputs', 'input/module-inputs.md']);

    const view = h('div'), bar = h('div', { class: 'tabs' });
    let shown = -1;
    const show = async (i) => {
      shown = i;
      [...bar.children].forEach((b, j) => b.classList.toggle('active', i === j));
      view.replaceChildren(h('div', { class: 'muted' }, 'Loading…'));
      let node;
      try { node = md(await API.fileText(id, tabs[i][1])); } catch (e) { node = h('div', { class: 'callout error' }, e.message); }
      if (shown === i) view.replaceChildren(node);    // a slower, older click must not overwrite the current tab
    };
    tabs.forEach(([label], i) => bar.append(h('button', { onclick: () => show(i) }, label)));

    const notes = h('textarea', { placeholder: 'What should change in the plan? The plan is rewritten to answer every note.', oninput: e => { d.g1 = e.target.value; } });
    notes.value = d.g1 || '';
    const approve = h('button', { class: 'primary', onclick: () => guarded(approve, async () => { await API.approve(id, 1); toast('Plan approved: building the videos'); refresh(); }) }, 'Approve plan and build');
    const revise = h('button', { onclick: () => guarded(revise, async () => {
      if (!notes.value.trim()) throw new Error('Write the notes first');
      await API.revise(id, 1, { notes: notes.value }); d.g1 = ''; toast('Notes sent: re-planning'); refresh();
    }) }, 'Send notes and re-plan');
    const prev = (m.gate_notes || {})['1'];
    el.replaceChildren(
      h('div', { class: 'callout gate' }, h('strong', {}, 'Gate 1: approve the plan. '),
        `${((m.plan || {}).segments || []).length} video(s) planned. Nothing is built until you approve.`),
      h('div', { class: 'panel' }, bar, view),
      h('div', { class: 'panel' }, h('h2', {}, 'Your decision'),
        prev ? h('p', { class: 'small muted' }, 'Previous notes: ', prev) : null,
        notes, h('div', { class: 'row', style: 'margin-top:12px' }, approve, revise)));
    show(0);
  }

  // ---- gate 2: watch each video, approve or send notes per video
  function gate2(el, m, refresh) {
    const id = m.id, d = drafts[id] = drafts[id] || {};
    d.g2 = d.g2 || {};
    const titles = Object.fromEntries(((m.plan || {}).segments || []).map(s => [s.number, s.title]));
    const st = m.segment_status || {};
    const cards = (m.segments || []).map(n => {
      const s = st[n] || {}, info = s.info || {}, base = `animated-video/segment${n}`;
      const playerBox = h('div');
      const notes = h('textarea', { placeholder: 'Notes for this video (leave empty if it is fine)', oninput: e => { d.g2[n] = e.target.value; } });
      notes.value = d.g2[n] || '';
      return h('div', { class: 'segment' },
        h('div', { class: 'spread' }, h('h3', {}, `${n}. ${titles[n] || ''}`), statusPill(s.status || 'not built')),
        h('div', { class: 'metrics' },
          h('span', {}, h('b', {}, info.scenes ?? '–'), ' scenes'), h('span', {}, h('b', {}, info.narration_words ?? '–'), ' words'),
          h('span', {}, h('b', {}, info.runtime_minutes_at_170wpm ?? '–'), ' min'), h('span', {}, h('b', {}, (s.errors || []).length), ' errors'),
          h('span', {}, h('b', {}, s.warnings ?? '–'), ' warnings'), h('span', {}, 'verify: ', h('b', {}, s.verify === 'clean' ? 'clean' : 'see log'))),
        (s.errors || []).length ? h('ul', { class: 'errors' }, s.errors.slice(0, 6).map(e => h('li', {}, e))) : null,
        h('div', { class: 'row small' },
          h('button', { class: 'small primary', onclick: e => {
            playerBox.replaceChildren(h('iframe', { class: 'player', src: API.fileUrl(id, `${base}/Segment${n}_video.html`), title: `Segment ${n} video`, allow: 'autoplay', sandbox: SANDBOX }));
            e.target.remove();
          } }, 'Watch here'),
          h('a', { href: API.fileUrl(id, `${base}/Segment${n}_video.html`), target: '_blank' }, 'Open in new tab'),
          h('a', { href: `#/run/${id}/files/${base}/Segment${n}_video_provenance.md` }, 'Provenance'),
          h('a', { href: `#/run/${id}/files/${base}/Segment${n}_video_script.md` }, 'Script'),
          h('a', { href: `#/run/${id}/files/${base}/_agent_report.md` }, 'Agent report')),
        playerBox, notes);
    });
    const approve = h('button', { class: 'primary', onclick: () => guarded(approve, async () => {
      if (Object.values(d.g2).some(v => v && v.trim())) throw new Error('You have unsent notes. Send them, or clear them to approve.');
      await API.approve(id, 2); toast('Approved: exporting MP4 and subtitles'); refresh();
    }) }, 'Approve all and export');
    const revise = h('button', { onclick: () => guarded(revise, async () => {
      const segments = Object.fromEntries(Object.entries(d.g2).filter(([, v]) => v && v.trim()));
      if (!Object.keys(segments).length) throw new Error('Write notes on at least one video first');
      await API.revise(id, 2, { segments }); d.g2 = {}; toast('Notes sent: rebuilding those videos'); refresh();
    }) }, 'Send notes and rebuild those videos');
    el.replaceChildren(
      h('div', { class: 'callout gate' }, h('strong', {}, 'Gate 2: watch every video. '),
        'Press Play in each one; the voice is built in. Read the provenance, then approve or send notes per video.'),
      h('div', { class: 'panel' }, h('div', { class: 'spread' }, h('h2', {}, 'Videos'),
        h('a', { href: `#/run/${id}/files/animated-video/plan/review-sheet.md` }, 'Review sheet')), cards),
      h('div', { class: 'panel row' }, approve, revise));
  }

  async function doneView(el, m) {
    let outs = [];
    try { outs = (await API.listFiles(m.id, 'output')).filter(f => !f.dir); } catch (_) {}
    el.replaceChildren(h('div', { class: 'panel' },
      h('div', { class: 'callout ok' }, h('strong', {}, 'Done. '), 'Watch every MP4 before it goes to the content team.'),
      outs.length ? h('table', { class: 'list' }, h('tbody', {}, outs.map(f => h('tr', {},
        h('td', {}, h('a', { href: API.fileUrl(m.id, `output/${f.name}`), download: f.name }, f.name)),
        h('td', { class: 'muted small' }, `${(f.size / 1048576).toFixed(1)} MB`)))))
        : h('p', { class: 'muted' }, 'No files in output/.')));
  }

  // ---- side panels
  const EVENT_TEXT = {
    created: e => `Run created (${e.links} link${e.links === 1 ? '' : 's'})`,
    stage_started: e => `${STAGE_LABEL[e.stage] || e.stage} started`, stage_done: e => `${STAGE_LABEL[e.stage] || e.stage} done`,
    stage_failed: e => `${STAGE_LABEL[e.stage] || e.stage} failed: ${e.error}`, source: e => `Source ${e.id} ${e.ok ? 'fetched' : 'failed'}: ${e.url}`,
    research_skipped: e => `Skipped ${e.provider}: ${e.reason}`, brief_written: e => `Brief written by ${e.provider}`,
    brief_failed: e => `Brief from ${e.provider} failed: ${e.error}`, plan_written: e => `Plan written: ${e.segments} video(s)`,
    waiting: e => `Waiting for you at gate ${e.gate}`, gate_approved: e => `Gate ${e.gate} approved`,
    gate_revised: e => `Notes sent at gate ${e.gate}`, segment_started: e => `Video ${e.segment}: agent started`,
    segment_done: e => `Video ${e.segment}: ${e.status}`, segment_failed: e => `A video failed: ${e.error}`,
    exported: e => `Video ${e.segment} exported: ${(e.files || []).join(', ') || 'no files'}`, retry: e => `Retrying ${e.stage}`,
    feedback: () => 'Feedback saved', done: () => 'Run finished',
  };
  function addEvent(list, e) {
    const text = (EVENT_TEXT[e.kind] || (x => x.kind))(e);
    list.prepend(h('li', { class: /fail/.test(e.kind) ? 'bad' : '' }, h('time', {}, when(e.t)), text));
  }
  function renderUsage(el, u) {
    if (!u || !Object.keys(u.stages || {}).length) return el.replaceChildren(h('span', { class: 'muted' }, 'No model calls yet.'));
    const rows = Object.entries(u.stages).flatMap(([s, v]) => [h('span', {}, `${s} (${v.calls})`), h('span', {}, `$${v.cost_usd.toFixed(2)}`)]);
    el.replaceChildren(...rows, h('span', { class: 'total' }, 'Total'), h('span', { class: 'total' }, `$${u.total.cost_usd.toFixed(2)}`),
      h('span', { class: 'muted small', style: 'grid-column:1/-1' }, `${(u.total.input_tokens / 1000).toFixed(0)}k in · ${(u.total.output_tokens / 1000).toFixed(0)}k out. Claude estimates only.`));
  }
  function feedbackPanel(id) {
    const seg = h('input', { type: 'text', placeholder: 'Video number (optional)' });
    const notes = h('textarea', { placeholder: 'What worked, what did not. Saved with the run for evals.' });
    const send = h('button', { class: 'small', onclick: () => guarded(send, async () => {
      if (!notes.value.trim()) throw new Error('Write some feedback first');
      const n = seg.value.trim();
      if (n && !/^\d+$/.test(n)) throw new Error('The video number must be a whole number, like 2');
      await API.feedback(id, { segment: n ? Number(n) : null, notes: notes.value });
      notes.value = ''; seg.value = ''; toast('Feedback saved');
    }) }, 'Save feedback');
    return h('div', { class: 'panel' }, h('h2', {}, 'Feedback'), seg, h('div', { style: 'height:8px' }), notes, h('div', { style: 'margin-top:8px' }, send));
  }

  // ------------------------------------------------------------------ files
  async function files(id, path) {
    const crumbs = [h('a', { href: `#/run/${id}` }, '← Run'), ' / ', h('a', { href: `#/run/${id}/files/` }, 'files')];
    let acc = '';
    for (const p of path.split('/').filter(Boolean)) { acc += (acc ? '/' : '') + p; crumbs.push(' / ', h('a', { href: `#/run/${id}/files/${acc}` }, p)); }
    const body = h('div', { class: 'panel' }, 'Loading…');
    app.replaceChildren(h('div', { class: 'small', style: 'margin-bottom:12px' }, crumbs), body);
    const isFile = /\.[a-z0-9]+$/i.test(path);
    try {
      if (!isFile) {
        const list = await API.listFiles(id, path);
        return body.replaceChildren(list.length ? h('table', { class: 'list' }, h('tbody', {}, list.map(f => h('tr', {},
          h('td', {}, h('a', { href: `#/run/${id}/files/${path ? path + '/' : ''}${f.name}` }, f.name + (f.dir ? '/' : ''))),
          h('td', { class: 'muted small' }, f.dir ? 'folder' : `${(f.size / 1024).toFixed(1)} KB`))))) : h('p', { class: 'muted' }, 'Empty folder.'));
      }
      const url = API.fileUrl(id, path);
      if (/\.html?$/i.test(path)) return body.replaceChildren(h('iframe', { class: 'player', src: url, sandbox: SANDBOX }), h('a', { href: url, target: '_blank' }, 'Open in new tab'));
      if (/\.(png|jpe?g|gif|webp)$/i.test(path)) return body.replaceChildren(h('img', { src: url, style: 'max-width:100%' }));
      if (/\.(mp4|webm)$/i.test(path)) return body.replaceChildren(h('video', { src: url, controls: true, style: 'width:100%' }));
      if (/\.(md|txt|yaml|yml|json|jsonl|js|srt)$/i.test(path)) {
        const text = await API.fileText(id, path);
        return body.replaceChildren(/\.md$/i.test(path) ? md(text) : h('pre', { style: 'white-space:pre-wrap;font-size:13px' }, text));
      }
      body.replaceChildren(h('a', { href: url, download: path.split('/').pop() }, 'Download ' + path.split('/').pop()));
    } catch (e) { body.replaceChildren(h('div', { class: 'callout error' }, e.message)); }
  }

  // Colours from backend/brand/brand.yaml, so the studio matches the videos. The values in studio.css are the fallback.
  API.brand().then(b => {
    const c = (b && b.colors) || {}, root = document.documentElement.style;
    for (const k of ['navy', 'blue', 'ink', 'grey', 'red', 'green']) if (c[k]) root.setProperty(`--${k}`, c[k]);
  }).catch(() => {});

  route();
})();
