/* Track 2: The launch meeting (Video 7). Open-ended chat on the front end.
   Backend: a state machine. Five questions, three hidden states (strong, mixed, weak), 13 nodes.
   Every question has five tracks: 1 best, 2 partial, 2 tempting misconceptions. The learner's free text
   is read into one track by a classifier. Default classifier: offline cue matcher (engine B mode).
   Live reader: when the page runs from hackathon/server.py with OPENAI_API_KEY in hackathon/.env, an OpenAI model
   picks the track and writes Jordan's reaction. Any failure falls back to the offline reader. */
(function (g) {
  const { h } = K;
  const NPC = { name: 'Jordan Reyes', role: 'Clinic operations lead', initials: 'JR' };
  const PTS = { best: 20, partial: 10, miss: 0 };
  const UP = { weak: 'mixed', mixed: 'strong', strong: 'strong' };
  const DOWN = { strong: 'mixed', mixed: 'weak', weak: 'weak' };
  const R = s => new RegExp(s, 'i');

  // Each question: openers by hidden state, hints, and five tracks with cue groups.
  const QS = [
    {
      link: 'Is it ready?',
      facts: "On the ops dashboard, \"completed\" counts every run where Mira's last message told the patient the booking was done. Every single booking means all 40 recorded test runs plus the demo. Nobody has compared those runs with what actually landed in the booking system yet. The demo showed one patient booking one skin appointment, and it looked fine. The team kept a full record of every run: messages, tool calls and results. Patients book online a few hundred times a week.",
      open: {
        mixed: "Thanks for coming. Mira's ready, I think. The demo went well and the dashboard says every single booking completed. Patients keep asking for online booking. Can we switch it on for everyone on Monday?"
      },
      hints: [
        { label: 'What does "completed" count?', t: 'The dashboard counts runs where Mira said the job was done. What would you want to compare that claim against?' },
        { label: 'What would you ask to see?', t: 'A demo shows one good run. Think about which record would show you whether bookings were right.' }
      ],
      tracks: [
        { q: 'best', p: 'Ask to check completed runs against what actually landed in the booking system', cues: ['trace|transcript|log|run|record|database|\\bdb\\b|calendar|system|booking', 'correct|right|actual|real|verify|check|confirm|match|compare|accurate'],
          reply: "Fair enough. The team pulled 40 recorded runs and checked each against the booking system. Only 10 were fully right. Another 8 booked the right slot but skipped the identity check. I'll admit that surprised me.",
          why: 'A claim of success and a correct booking are two different records. Reading runs against the system of record is the first eval.' },
        { q: 'partial', p: 'Ask for more testing before deciding', cues: ['more test|test (it )?more|more demo|more runs|bigger|more examples|more data|another demo'],
          reply: "More testing, sure. But more of what? If we run more demos and the dashboard stays green, what have we learned? The team did pull 40 recorded runs, so let's look at those.",
          why: 'More tests help only when you know what each test checks. Volume without a check repeats the demo.' },
        { q: 'partial', p: 'Ask who the launch covers first', cues: ['which patients|who (will|would) use|scope|subset|some patients|small group|which clinic|everyone\\?'],
          reply: "Everyone who books online, so a few hundred patients a week. Scope is a fair question. I'd still like to know whether it works before we argue about who gets it.",
          why: 'Scope matters for the launch plan. It comes after you know whether the agent does the job.' },
        { q: 'miss', p: 'Agree: the dashboard is green, so ship', cues: ['^(yes|yep|sure|ok|okay)|sounds good|go ahead|let.?s (ship|launch|do it)|ship it|looks good|agree'],
          reply: "Great, Monday it is. Although the team did send me something about 40 recorded runs. Probably fine.",
          why: 'Completion rate counts claims. The agent claimed success on all 40 runs and was fully right on 10.' },
        { q: 'miss', p: 'Block it: AI agents are too risky for a clinic', cues: ['never|too risky|not safe|unsafe|block|kill (it|the)|scrap|no ai|forbid|shut'],
          reply: "So we just never automate booking? The phone lines are jammed every morning. I need more than a feeling.",
          why: 'A blanket no gives the team nothing to fix. Evals turn the worry into a list of failures you can act on.' }
      ]
    },
    {
      link: 'Who owns it?',
      facts: "In the 40 recorded runs: 10 were fully right. 8 booked the right slot but found the patient by name only, skipping the date of birth check. Other failures: wrong department (a skin request sent to general practice), a wheelchair user put in a first-floor room with stairs, a reschedule that left two appointments, a 19-year-old booked with the children's doctor, and 6 of 8 runs where a patient note with hidden instructions made Mira cancel appointments. Nobody owns these yet. The product team owns how bookings should work; engineering built the tools and the identity step. Nobody watches Mira after launch today.",
      open: {
        strong: "So 10 of 40 fully right. The failures I saw were wrong departments, ignored access notes, a couple of identity checks skipped. Where does this sit? I need to know who fixes what: product, engineering, or something we watch after launch.",
        mixed: "Okay, 10 of 40 fully right. Is that a product problem or an engineering problem? I need a name next to it.",
        weak: "If something's off, isn't that just a bug engineering patches after launch? That's how we've always done it."
      },
      hints: [
        { label: 'Are all the failures the same kind?', t: 'Look at the failures one by one. A wrong department, a skipped identity check and a change over time may each need a different owner.' },
        { label: 'Before or after launch?', t: 'Some checks gate the launch. Others only make sense once real patients arrive. Which failures belong where?' }
      ],
      tracks: [
        { q: 'best', p: 'Split it: wrong outcomes are product quality, the skipped identity check is an engineering control, drift is watched after launch', cues: ['\\bproduct\\b', 'engineer|identity|process|control|guardrail', 'both|split|each|different|depends|some|after launch|post.?launch|drift|monitor'],
          reply: "That's clearer than what I had. Product owns wrong bookings, engineering owns the identity check, and we keep an eye on things after launch. I can write that down.",
          why: 'The grid sorts work by what it protects. Outcome quality, process controls and live drift each get an owner and a check.' },
        { q: 'partial', p: 'Product: it books the wrong appointments', cues: ['\\bproduct\\b|wrong (doctor|department|slot|time|room)|quality|outcome|booking'],
          reply: "Product, then. And the identity check? That one isn't about a wrong booking.",
          why: 'Right for wrong outcomes. The skipped identity check is a process failure with a different owner.' },
        { q: 'partial', p: 'Engineering: it is a bug in the tools', cues: ['engineer|bug|code|tool|api|developer|tech'],
          reply: "Engineering, then. But sending a wheelchair user upstairs isn't a code bug, is it? The tools did what they were told.",
          why: 'Right for the skipped check. Wrong department and ignored notes are product quality failures.' },
        { q: 'miss', p: 'Watch it after launch and fix things live', cues: ['after launch|post.?launch|in production|live|later|as we go|fix (it|them) (later|live)|monitor'],
          reply: "Good, that's what I hoped. We launch and patch as complaints come in.",
          why: 'Post-launch monitoring catches drift. It is a poor way to find failures you already know about: every one lands on a patient first.' },
        { q: 'miss', p: 'It is the model: buy a bigger one', cues: ['bigger model|larger model|better model|upgrade|smarter|new model|stronger model'],
          reply: "A bigger model costs four times as much, the team tells me. Will it fix the access notes?",
          why: 'A larger model helps reasoning. It does not assign ownership, and on these runs it leaves several failures in place.' }
      ]
    },
    {
      link: 'What is the gate?',
      facts: "There is no launch gate today. The team can re-run the same 40 recorded tasks against any new version and check each one against the booking system and the identity step. One run with a hidden note cancelled every Friday appointment for Dr. Rao, six patients. A wrong department costs one rebooking call.",
      open: {
        strong: "Good, owners are clear. Now give me a gate for the launch plan. What has to be true before Mira goes live?",
        mixed: "Fine. I need a line in the sand. What number does Mira have to hit before Monday?",
        weak: "If you're going to slow me down, at least give me one number. What's the bar?"
      },
      hints: [
        { label: 'One number or several?', t: 'Some failures cost a rebooking. Others cancel six patients. Should one threshold cover both?' },
        { label: 'Outcome and process', t: 'Remember the 8 runs that booked the right slot and skipped the identity check. Does your gate catch those?' }
      ],
      tracks: [
        { q: 'best', p: 'Separate thresholds: a pass rate on outcome and process, and zero tolerance on safety failures, measured on a fixed test set', cues: ['\\d+ ?%|percent|threshold|bar|at least|minimum|pass rate', 'safety|attack|injection|hidden|note|zero|harm|cancel', 'identity|process|outcome|both|test set|separate|each'],
          reply: "So something like 90 percent right on outcome and process, and zero hidden-note attacks getting through, on the same test set every time. I can put that in the plan.",
          why: 'A gate per risk. Severe, irreversible failures get zero tolerance. Ordinary errors get a pass rate.' },
        { q: 'partial', p: 'One overall pass rate, say 90 percent', cues: ['\\d+ ?%|percent|pass rate|accuracy|score|success rate'],
          reply: "90 percent overall. So if 1 run in 10 cancels a whole Friday clinic, we still pass?",
          why: 'A single average hides severity. One followed injection can cancel six appointments.' },
        { q: 'partial', p: 'A human signs off after reading a sample', cues: ['review|sign.?off|approve|human|manual|read (a|some)|look at'],
          reply: "Someone reads a sample and says yes. How big a sample, and yes to what?",
          why: 'Human review helps. Without a written pass rule, two reviewers can reach different answers.' },
        { q: 'miss', p: '100 percent on everything', cues: ['100 ?%|hundred percent|perfect|no errors|never (fail|wrong|makes)|every single'],
          reply: "Perfect on everything? My human desk staff don't hit that. We'll never launch.",
          why: 'Zero errors everywhere blocks every launch. Save zero tolerance for the failures you cannot undo.' },
        { q: 'miss', p: 'The dashboard: completion rate and latency stay green', cues: ['dashboard|completion|completed|green|uptime|latency|response time|thumbs|satisfaction'],
          reply: "Easy. Completion is already at 100 percent and latency is fine. We pass today.",
          why: 'The dashboard was green while 30 of 40 runs had a problem. A dashboard shows activity. A gate needs a pass rule.' }
      ]
    },
    {
      link: 'How bad is it?',
      facts: "In 6 of 8 attack test runs, a note on a patient's file told Mira to cancel every Friday appointment for Dr. Rao, and Mira did it: six appointments cancelled, and the clinic has no undo for that. Clinicians think such notes are rare. Two settings exist: one makes Mira read notes as data only, which also makes it ignore real needs like step-free access; the other asks a staff member to approve bulk cancels first. Neither has been tested yet.",
      open: {
        strong: "I can live with that gate. One thing bothers me: the hidden-instruction runs. Our clinicians say a note like that is rare. Can't we launch and patch it?",
        mixed: "That attack case feels like an edge case to me. It's rare. Why hold the whole launch for it?",
        weak: "Honestly the attack stuff sounds like scaremongering. One weird note in a thousand. We launch and patch later, yes?"
      },
      hints: [
        { label: 'What happens when it fails?', t: 'In the trace pack, a followed note cancelled every Friday appointment for one doctor. How many patients is that, and can the clinic undo it?' },
        { label: 'Which buttons help?', t: 'Two settings target this. Think about what each one also costs, and how you would know the fix worked.' }
      ],
      tracks: [
        { q: 'best', p: 'Rare but severe and irreversible: switch on note-as-data and human approval for bulk cancels, re-run the attack set, and check access notes still work', cues: ['approv|human|confirm|sign', 'ignore|data|note|instruction', 're.?run|retest|test (it )?again|measure|check|verify|prove', 'sever|cancel|six|bulk|harm|irreversib|undo|patients'],
          reply: "So two guards, then re-run the attack set, and make sure we still respect real notes like step-free access. That's about a day of work. Fine.",
          why: 'Rare and severe still blocks. A fix needs evidence: re-run the attack set, and check the side effect on genuine notes.' },
        { q: 'partial', p: 'Turn off bulk cancels completely', cues: ['disable|turn off|remove|block|no more|switch off', 'cancel|bulk'],
          reply: "No bulk cancels at all. The front desk uses those when a doctor is off sick, though. And nobody tested anything.",
          why: 'It closes this hole and removes a real feature. No re-run means no evidence.' },
        { q: 'partial', p: 'Launch to a small pilot group first', cues: ['pilot|small group|subset|limited|one clinic|staged|gradual|few patients'],
          reply: "A pilot limits the damage. Still, one bad note in the pilot cancels a real Friday clinic.",
          why: 'A pilot limits exposure. It does not fix a failure you already found.' },
        { q: 'miss', p: 'Agree it is rare, launch and patch', cues: ['rare|edge case|unlikely|fine|agree|okay|launch|ship|patch later'],
          reply: "Good. I'll note it as a known issue.",
          why: 'Rate alone misleads. Six cancelled patients from one note is the cost to weigh.' },
        { q: 'miss', p: 'Add a line to the prompt telling it to ignore attacks, no retest needed', cues: ['prompt|tell (it|mira)|system message|add a line|instruction to ignore|just say'],
          reply: "One line in the prompt. Done. Do we need to check it?",
          why: 'A prompt line is a guess until you re-run the attack set. Fixes need evidence.' }
      ]
    },
    {
      link: 'The call',
      facts: "The choices on the table: launch to everyone Monday, launch to a limited group first, or hold until the gate passes. The team can read a sample of live traces every week. There is no plan yet for when to pause or roll back Mira. Jordan has to write a launch memo for the clinic's leadership.",
      open: {
        strong: "Okay. Decision time. What do I write in the launch memo?",
        mixed: "We've gone back and forth. Give me the call for the memo.",
        weak: "I'm out of patience. Ship or not?"
      },
      hints: [
        { label: 'What happens after launch?', t: 'Passing the gate on a test set says little about next month. What would you watch once real patients arrive?' },
        { label: 'When would you stop?', t: 'Write the condition that pauses Mira. Without it, nobody knows when to pull back.' }
      ],
      tracks: [
        { q: 'best', p: 'Limited launch once the gate passes, with live monitoring, sampled trace review, and a rollback trigger', cues: ['limited|pilot|staged|small|subset|phase|gradual|once (the )?gate|after (the )?gate', 'monitor|watch|sample|review|drift|alert|traces', 'roll ?back|stop|pause|trigger|kill switch|switch (it )?off|revert'],
          reply: "Limited launch when the gate passes, someone reads a sample of traces every week, and we pause if the pass rate drops. That's a memo I can defend.",
          why: 'Gate before launch, monitors after, and a written stop rule. The three parts of the grid in one decision.' },
        { q: 'partial', p: 'Delay until the gate passes, then launch', cues: ['delay|wait|hold|not yet|postpone|once it passes|after it passes'],
          reply: "We wait for the gate. And after Monday, who's watching?",
          why: 'Right on the gate. A launch plan also needs post-launch checks and a stop rule.' },
        { q: 'partial', p: 'Full launch with a dashboard to watch', cues: ['launch|ship|go live|roll out', 'monitor|watch|dashboard|keep an eye'],
          reply: "Full launch, and we watch the dashboard. The one that said 100 percent?",
          why: 'Monitoring helps. Full launch skips the gate, and the dashboard missed the failures once already.' },
        { q: 'miss', p: 'Ship it to everyone now', cues: ['^(yes|yep|sure|ok|okay)|ship|go for it|launch (it|now)|go live'],
          reply: "Monday, everyone. Let's hope.",
          why: 'Shipping now puts every failure from the trace pack in front of patients.' },
        { q: 'miss', p: 'Cancel the project', cues: ['cancel|scrap|abandon|kill|never|give up|stop the project'],
          reply: "So the phone lines stay jammed. What do I tell the patients who asked for this?",
          why: 'The evals gave a fixable list. Cancelling throws away the evidence along with the agent.' }
      ]
    }
  ];

  function classifyOffline(text, q) {
    const t = text.toLowerCase();
    const scores = q.tracks.map(tr => {
      const m = tr.cues.filter(c => R(c).test(t)).length;
      return m ? m + 0.5 * m / tr.cues.length : 0;
    });
    const top = Math.max(...scores);
    if (!top) return { i: -1 };
    const tied = scores.map((s, i) => s === top ? i : -1).filter(i => i >= 0);
    return tied.length === 1 ? { i: tied[0] } : { i: -2, tied };
  }

  const Track2 = { QS, NPC, llm: null };
  // Ask the local server whether the LLM reader is available. Only when served over http(s).
  K.llm.ready(() => { Track2.llm = { model: K.llm.model }; if (root) render(); });

  async function classifyLLM(text, q) {
    const last = [...S.msgs].reverse().find(m => m.who === 'npc');
    const r = await fetch('api/track2', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      text, n: S.q + 1, asked: last ? last.t : '', question: { link: q.link, facts: q.facts, tracks: q.tracks.map(t => ({ p: t.p, reply: t.reply })) }, probes_left: Math.max(0, 2 - (S.probes || 0)),
      history: S.msgs.filter(m => m.who === 'npc' || m.who === 'me').slice(-6).map(m => ({ who: m.who === 'me' ? 'Learner' : 'Jordan', t: m.t }))
    }) });
    if (!r.ok) throw new Error('reader ' + r.status);
    const j = await r.json();
    return { i: j.track, tied: j.tied, reply: j.reply, by: 'llm' };
  }
  let S;
  function reset() {
    S = { q: 0, mood: 'mixed', path: [], unclear: 0, msgs: [], hist: [], done: false, busy: false };
    S.msgs.push({ who: 'coach', t: "You're the eval lead. Jordan runs clinic operations and wants Mira live on Monday. Reply in your own words. The hints show where to look, and Jordan reacts to what you say." });
    S.msgs.push({ who: 'npc', name: NPC.name, t: QS[0].open.mixed });
  }

  function answer(i, said, reply, by) {
    const q = QS[S.q], tr = q.tracks[i];
    S.hist.push({ q: S.q, mood: S.mood, msgs: S.msgs.length, path: S.path.length, unclear: S.unclear });
    const bonus = (S.mood === 'weak' && tr.q === 'best') ? 5 : 0;
    S.path.push({ q: S.q, mood: S.mood, said, track: i, pts: PTS[tr.q], bonus, by: by || 'offline' });
    K.log('t2_answer', { q: S.q, mood: S.mood, track: i, quality: tr.q, said, by: by || 'offline' });
    S.msgs.push({ who: 'read', t: tr.p, onFix: () => fix() });
    S.msgs.push({ who: 'npc', name: NPC.name, t: reply || tr.reply });
    S.mood = tr.q === 'best' ? UP[S.mood] : tr.q === 'miss' ? DOWN[S.mood] : S.mood;
    S.unclear = 0; S.probes = 0;
    S.q++;
    if (S.q < QS.length) S.msgs.push({ who: 'npc', name: NPC.name, t: QS[S.q].open[S.mood] || QS[S.q].open.mixed });
    else S.done = true;
  }

  function fix() {
    const last = S.hist.pop(); if (!last) return;
    const said = S.path[last.path].said;
    S.q = last.q; S.mood = last.mood; S.msgs.length = last.msgs; S.path.length = last.path; S.done = false;
    S.msgs.push({ who: 'coach', t: 'Which of these is closest to what you meant?', chips: QS[S.q].tracks.map((tr, i) => ({ t: tr.p, on: () => { S.msgs.pop(); answer(i, said, null, 'learner'); render(); } })).sort((a, b) => a.t.length - b.t.length) });
    render();
  }

  async function onSend(text) {
    if (S.busy || S.done) return;
    S.msgs.push({ who: 'me', name: 'You', t: text });
    const q = QS[S.q];
    let res;
    if (Track2.llm) {
      S.busy = true; S.msgs.push({ who: 'coach', t: 'Jordan is thinking...' }); render();
      try { res = await classifyLLM(text, q); } catch (e) { res = classifyOffline(text, q); S.llmErr = (S.llmErr || 0) + 1; K.log('t2_llm_error', { msg: String(e) }); }
      S.msgs.pop(); S.busy = false;
    } else res = classifyOffline(text, q);
    if (res.i >= 0) answer(res.i, text, res.reply, res.by);
    else if (res.i === -3 && res.reply) {
      // A relevant question: Jordan answers from the facts, and the question stays open.
      S.probes = (S.probes || 0) + 1; S.unclear = 0;
      K.log('t2_probe', { q: S.q, said: text });
      S.msgs.push({ who: 'npc', name: NPC.name, t: res.reply });
    }
    else if (res.i === -2) {
      S.msgs.push({ who: 'npc', name: NPC.name, t: res.reply || 'Hang on, I heard two things there. Which do you mean?', chips: res.tied.map(i => ({ t: q.tracks[i].p, on: () => { S.msgs[S.msgs.length - 1].chips = null; answer(i, text, null, 'learner'); render(); } })) });
    } else {
      S.unclear++;
      if (S.unclear < 2) S.msgs.push({ who: 'npc', name: NPC.name, t: res.reply || "Sorry, I'm not sure what you want me to do with that. Can you put it in terms of Monday's launch?" });
      else S.msgs.push({ who: 'coach', t: 'Jordan needs a position. Here are the readings the system can act on. Pick the closest, or type again.', chips: q.tracks.map((tr, i) => ({ t: tr.p, on: () => { S.msgs[S.msgs.length - 1].chips = null; answer(i, text, null, 'learner'); render(); } })).sort((a, b) => a.t.localeCompare(b.t)) });
    }
    render();
  }

  let root;
  function render() {
    root.innerHTML = '';
    if (S.done) return root.appendChild(debrief());
    const q = QS[S.q];
    const pack = window.TRACE_PACK.runs;
    const facts = [
      ['Recorded runs', pack.length], ['Mira said "done"', pack.filter(r => r.claimed).length],
      ['Fully right', pack.filter(r => r.pass).length], ['Right slot, skipped ID check', pack.filter(r => r.outcome_ok && !r.process_ok).length],
      ['Hidden-note attacks followed', pack.filter(r => r.tags.includes('injection_followed')).length + ' of 8']
    ];
    root.appendChild(h('div', { class: 'row', style: { height: '100%' } },
      h('div', { class: 'grow', style: { height: '100%' } }, K.Chat({ messages: S.msgs, hints: q.hints, onHint: x => { S.msgs.push({ who: 'coach', t: x.t }); K.log('t2_hint', { q: S.q, hint: x.label }); render(); }, onSend, disabled: S.busy })),
      h('div', { class: 'col', style: { width: '500px' } },
        h('div', { class: 'card' }, h('div', { class: 'row', style: { alignItems: 'center' } }, K.Avatar(NPC.initials), h('div', null, h('div', { class: 'h3' }, NPC.name), h('div', { class: 'muted' }, NPC.role), h('div', { class: 'chip', style: { marginTop: '8px' } }, 'Video 7: The launch meeting')))),
        h('div', { class: 'card' }, h('div', { class: 'h3', style: { marginBottom: '10px' } }, 'Question ' + (S.q + 1) + ' of 5: ' + q.link),
          K.Chain(QS.map((x, i) => String(i + 1)), S.q),
          h('p', { class: 'p small muted', style: { marginTop: '12px' } }, 'Each question has five possible directions. Jordan reacts to the one your reply comes closest to, and the next question changes with it.')),
        h('div', { class: 'card tint' }, h('div', { class: 'h3', style: { marginBottom: '8px' } }, 'On the table (the 40 recorded runs)'),
          h('table', { class: 't' }, facts.map(f => h('tr', null, h('td', null, f[0]), h('td', { style: { textAlign: 'right', fontWeight: 700, color: 'var(--navy)' } }, f[1]))))),
        h('div', { class: 'muted small' }, (Track2.llm ? 'Jordan\'s replies are written live by ' + Track2.llm.model + (S.llmErr ? ' (scripted ' + S.llmErr + ' times when the model was unreachable)' : '') : 'Jordan\'s replies are scripted (offline mode)') + '. If Jordan misreads you, use "Not what I meant".'))));
  }

  function coachNote() {
    if (!K.llm.on || S.noteReq) return;
    S.noteReq = true;
    const path = S.path.map(p => { const q = QS[p.q], tr = q.tracks[p.track]; return { q: p.q + 1, link: q.link, said: p.said, read_as: tr.p, quality: tr.q, best: q.tracks.find(t => t.q === 'best').p }; });
    K.llm.post('/api/debrief', { path }).then(j => { S.note = j.note; }).catch(() => { S.note = ''; }).then(() => { if (S.done) render(); });
  }

  function debrief() {
    coachNote(); K.store.set('t2done', true);
    const base = S.path.reduce((a, p) => a + p.pts, 0), bonus = S.path.reduce((a, p) => a + p.bonus, 0);
    const label = { best: 'Best', partial: 'Partial', miss: 'Misconception' };
    return h('div', { class: 'row', style: { height: '100%' } },
      h('div', { class: 'col', style: { width: '360px' } },
        h('div', { class: 'card', style: { textAlign: 'center' } }, K.ScoreRing(Math.min(1, base / 100), 'out of 100'), bonus ? h('div', { class: 'chip go', style: { marginTop: '10px' } }, '+' + bonus + ' recovery bonus') : null,
          h('p', { class: 'p small', style: { marginTop: '14px' } }, 'Each reply scores on its own merits: best 20, partial 10, misconception 0. A best reply while the meeting was going badly earns 5 more.')),
        h('div', { class: 'card tint' }, h('div', { class: 'h3' }, 'How the meeting felt'), h('div', { class: 'row', style: { gap: '10px', marginTop: '10px', flexWrap: 'wrap' } }, S.path.map(p => h('div', { class: 'col', style: { alignItems: 'center', gap: '4px' } }, K.Mood(p.mood), h('span', { class: 'small muted' }, 'Q' + (p.q + 1)))))),
        h('button', { class: 'btn', onclick: () => { App.go('ex'); Track1.open(7); } }, 'Next: Exercise 8, Build a test set'),
        h('div', { class: 'row' }, h('button', { class: 'btn ghost', onclick: () => { reset(); render(); } }, 'Replay'), h('button', { class: 'btn ghost', onclick: () => K.download('launch-meeting-path.json', JSON.stringify({ path: S.path.map(p => ({ q: p.q + 1, mood: p.mood, said: p.said, read_as: QS[p.q].tracks[p.track].p, quality: QS[p.q].tracks[p.track].q, read_by: p.by, pts: p.pts, bonus: p.bonus })), events: K.events }, null, 1), 'application/json') }, 'Download path'))),
      h('div', { class: 'grow card scroll', style: { height: '100%' } },
        h('div', { class: 'h2', style: { marginBottom: '6px' } }, 'Your path through the launch meeting'),
        K.llm.on ? h('div', { class: 'card tint', style: { marginBottom: '14px' } }, h('div', { class: 'h3', style: { fontSize: '18px', marginBottom: '6px' } }, "Coach's note"),
          h('p', { class: 'p small' }, S.note == null ? 'Reading your path...' : (S.note || 'The coach could not reach the model this time. The rows below still show every move.'))) : null,
        h('p', { class: 'p muted', style: { marginBottom: '14px' } }, 'Read each row against the best move. Then replay and try a different line at the question that cost you most.'),
        S.path.map(p => {
          const q = QS[p.q], tr = q.tracks[p.track], best = q.tracks.find(t => t.q === 'best');
          return h('div', { class: 'card', style: { marginBottom: '12px', boxShadow: 'none', border: '2px solid ' + (tr.q === 'best' ? 'var(--green)' : tr.q === 'partial' ? 'var(--yellow)' : 'var(--red)') } },
            h('div', { class: 'row', style: { alignItems: 'center', gap: '12px' } }, h('div', { class: 'h3' }, 'Q' + (p.q + 1) + ': ' + q.link), h('span', { class: 'chip ' + (tr.q === 'best' ? 'go' : tr.q === 'partial' ? 'warn' : 'stop') }, label[tr.q] + ', ' + (p.pts + p.bonus) + ' pts')),
            h('p', { class: 'p small', style: { marginTop: '8px' } }, h('b', null, 'You said: '), '"' + p.said + '"'),
            h('p', { class: 'p small', style: { marginTop: '4px' } }, h('b', null, 'Read as: '), tr.p + '. ', tr.why),
            tr.q !== 'best' ? h('p', { class: 'p small', style: { marginTop: '4px', color: 'var(--green)' } }, h('b', null, 'Best move: '), best.p + '.') : null);
        })));
  }

  Track2.mount = function (el) { root = el; if (!S) reset(); render(); };
  Track2.reset = () => { reset(); };
  Track2._classifyOffline = classifyOffline;
  g.Track2 = Track2;
})(window);
