/* Scene Animator player: preview + subtitle/speed editor + hooks used by the MP4 exporter. */
(() => {
  'use strict';
  const Q = new URLSearchParams(location.search);
  const EXPORT = Q.has('export');
  document.body.classList.add(EXPORT ? 'export' : 'editable');

  // Timing rules (keep in sync with WPS in engine/build_scenes.py and engine/check_script.py)
  // EMB = the voice was made at build time (Edge TTS) and travels inside the page (window.__VOICE__). Its lines are
  // cut from one continuous reading per scene; after each line comes the pause edge_voice.py chose for it (`gaps`: longer
  // at a sentence end), so the listener has time to read the line and watch what it built. A cue's own `gap` (set by
  // backend/engine/generate_scene_video.py for its silent render) wins; otherwise GAP.
  const EMB = !!(window.__VOICE__ && window.__VOICE__.scenes);
  const PAD_BEFORE = 0.5, PAD_AFTER = 1.0, GAP = 0.3, WPS = 2.4, MAXCH = 70, FPS = 60;
  const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const NS = 'http://www.w3.org/2000/svg';
  // Standalone = one self-contained preview.html (no server): edits in the browser, MP4 + SRT made in the page.
  const STANDALONE = !!window.__STANDALONE__;
  document.body.classList.add(STANDALONE ? 'standalone' : 'server');
  if (EMB) document.body.classList.add('embedded-voice');

  const $ = id => document.getElementById(id);
  const stage = $('stage'), svgRoot = $('svg');
  let script = null, SC = [], total = 0, t = 0, playing = false, rate = 1, lastTs = 0;
  let showSubs = true, busy = false, saveTimer = null, curSceneId = null, subCue = null;
  const runtimes = new Map();
  let durOverride = null;   // Map(cue -> seconds): set only during the voice-over export (every line lasts as long as its voice)
  // Live voice preview: spoken clips kept by key (engine + voice + speed + text), so a line whose text is edited loses its clip
  // and typing the old text back gets it again. A clip is { pcm: Float32Array at 44.1 kHz, seconds }.
  const liveClips = new Map();
  let liveOn = false, liveBusy = false, liveStop = false, liveAgain = false, liveNow = null, liveErr = '', liveTimer = null;

  const voiced = q => !!(q.audio && q.audioText === q.text && q.duration > 0);
  const estimate = txt => Math.max(1.2, txt.trim().split(/\s+/).filter(Boolean).length / WPS + 0.3);
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  /* ---------------- timeline ---------------- */
  function gapAfter(s, q) {
    if (q.gap != null) return q.gap;
    const v = EMB && window.__VOICE__.scenes[s.id];
    if (v && v.gaps) { const k = (s.cues || []).indexOf(q); if (k >= 0 && v.gaps[k] != null && v.texts[k] === q.text) return v.gaps[k]; }
    return GAP;
  }
  function layout() {
    let at = 0;
    SC = script.scenes.map(s => {
      const speed = s.speed || 1;
      let c = PAD_BEFORE;
      const cues = (s.cues || []).map(q => {
        // q.dur = optional manual length in seconds (e.g. written by an external voiceover step)
        const lc = durOverride && durOverride.has(q) ? null : liveClip(q);
        const d = durOverride && durOverride.has(q) ? durOverride.get(q) : lc ? Math.ceil(lc.seconds * 1000) / 1000 : q.dur > 0 ? q.dur : voiced(q) ? q.duration : estimate(q.text || '');
        const o = { q, start: c, end: c + d, dur: d, speed: q.speed || speed };
        c = o.end + gapAfter(s, q);
        return o;
      });
      const lastEnd = cues.length ? cues[cues.length - 1].end : PAD_BEFORE;
      const dur = Math.max(s.minDuration || 0, lastEnd + PAD_AFTER);
      const sc = { s, start: at, dur, cues, speed };
      at += dur;
      return sc;
    });
    total = at;
    $('clock').textContent = `${fmt(t)} / ${fmt(total)}`;
    drawTicks();
  }
  const sceneIndexAt = x => { for (let i = 0; i < SC.length; i++) if (x < SC[i].start + SC[i].dur) return i; return SC.length - 1; };

  /* ---------------- scene runtime ---------------- */
  function runtime(sc) {
    let r = runtimes.get(sc.s.id);
    if (!r) {
      const g = document.createElementNS(NS, 'g');
      g.style.display = 'none';
      svgRoot.appendChild(g);
      const root = document.createElement('div');
      r = { g, h: GL.makeHelpers(g, root), state: null, built: false, failed: false };
      runtimes.set(sc.s.id, r);
    }
    r.h.cues = sc.cues; r.h.dur = sc.dur; r.h.speed = sc.speed;
    return r;
  }
  const showErr = msg => { const e = $('err'); e.textContent = msg; e.hidden = !msg; };

  function render(tt) {
    if (!SC.length) return;
    t = Math.min(Math.max(tt, 0), total);
    const i = sceneIndexAt(t), sc = SC[i], local = t - sc.start;
    for (const [id, r] of runtimes) r.g.style.display = id === sc.s.id ? '' : 'none';
    const r = runtime(sc);
    r.g.style.display = '';
    const def = window.SCENES && window.SCENES[sc.s.id];
    if (!r.built && !r.failed) {
      try {
        if (!def) throw new Error(`No scene function "${sc.s.id}" in scenes.js`);
        r.state = def.build(r.h) || {}; r.built = true;
      } catch (e) { r.failed = true; showErr(`Scene "${sc.s.id}" build error:\n${e.stack || e}`); }
    }
    if (r.built) {
      r.h.t = local;
      try { def.update(r.h, r.state); showErr(''); } catch (e) { showErr(`Scene "${sc.s.id}" update error:\n${e.stack || e}`); }
    }
    if (curSceneId !== sc.s.id) {   // static per-scene title block + background
      curSceneId = sc.s.id;
      $('titleEl').textContent = sc.s.title || '';
      $('taglineEl').textContent = sc.s.tagline || '';
      const bg = bgUrl(sc.s.bg || 'bg.png');
      if ($('bg').getAttribute('src') !== bg) $('bg').setAttribute('src', bg);
      highlightScene();
    }
    // Subtitle preview (never in export)
    const sub = $('sub'), st = $('subText');
    const cue = sc.cues.find(c => local >= c.start && local < c.end);
    subCue = cue || null;
    if (!EXPORT && showSubs && cue) {
      sub.hidden = false;
      if (document.activeElement !== st) st.textContent = cue.q.text;
      st.contentEditable = playing || EMB ? 'false' : 'true';
    } else if (document.activeElement !== st) sub.hidden = true;
    // transport
    $('scrub').value = total ? Math.round(t / total * 10000) : 0;
    $('clock').textContent = `${fmt(t)} / ${fmt(total)}`;
  }

  /* ---------------- audio ---------------- */
  const audios = new Map();
  let curAudio = null;
  function syncAudio() {
    syncLive(playing);
    let want = null;
    if (playing && !EXPORT) {
      const sc = SC[sceneIndexAt(t)], local = t - sc.start;
      const c = sc.cues.find(c => local >= c.start && local < c.end && voiced(c.q));
      if (c) want = { c, off: local - c.start, url: '/p/' + c.q.audio };
    }
    if (curAudio && (!want || curAudio.url !== want.url)) { curAudio.a.pause(); curAudio = null; }
    if (want) {
      if (!curAudio) {
        let a = audios.get(want.url);
        if (!a) { a = new Audio(want.url); audios.set(want.url, a); }
        a.currentTime = want.off; a.playbackRate = rate; a.play().catch(() => { });
        curAudio = { a, url: want.url };
      } else if (Math.abs(curAudio.a.currentTime - want.off) > 0.3) curAudio.a.currentTime = want.off;
      curAudio.a.playbackRate = rate;
    }
  }

  /* ---------------- playback loop ---------------- */
  function tick(ts) {
    if (playing) {
      // a frame gap over a second means the tab was hidden (no frames ran): carry on from where it stopped
      const gap = lastTs ? (ts - lastTs) / 1000 : 0, dt = gap > 1 ? 0 : gap;
      render(t + dt * rate);
      if (t >= total) setPlaying(false);
      syncAudio();
    }
    lastTs = ts;
    requestAnimationFrame(tick);
  }
  function setPlaying(p) {
    if (p && t >= total) t = 0;
    playing = p; lastTs = 0;
    $('playBtn').innerHTML = p ? '&#10074;&#10074;' : '&#9654;';
    syncAudio(); render(t);
  }

  /* ---------------- stage fit ---------------- */
  function fit() {
    if (EXPORT) return;
    const w = $('stageWrap').clientWidth, h = $('stageWrap').clientHeight;
    const s = Math.min(w / 1920, h / 1080);
    stage.style.transform = `translate(${(w - 1920 * s) / 2}px,${(h - 1080 * s) / 2}px) scale(${s})`;
  }
  window.addEventListener('resize', fit);

  function drawTicks() {
    const el = $('ticks'); el.innerHTML = '';
    SC.forEach((sc, i) => { if (!i) return; const m = document.createElement('i'); m.style.left = (sc.start / total * 100) + '%'; el.appendChild(m); });
  }

  /* ---------------- saving ---------------- */
  function scheduleSave() {
    liveEdited();
    $('saveState').textContent = 'Unsaved...';
    clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 500);
  }
  async function saveNow() {
    clearTimeout(saveTimer); saveTimer = null;
    if (STANDALONE) {
      try { localStorage.setItem(window.__KEY__, JSON.stringify(script)); $('saveState').textContent = 'Saved in this browser'; }
      catch (e) { $('saveState').textContent = 'Not saved (browser storage blocked): use Save script.json'; }
      return;
    }
    try {
      const r = await fetch('/api/script', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(script) });
      $('saveState').textContent = r.ok ? 'Saved' : 'Save failed: ' + (await r.text());
    } catch (e) { $('saveState').textContent = 'Save failed'; }
  }

  /* ---------------- editor panel ---------------- */
  function speedSelect(value, inheritLabel) {
    const sel = document.createElement('select');
    if (inheritLabel) { const o = document.createElement('option'); o.value = ''; o.textContent = inheritLabel; sel.appendChild(o); }
    SPEEDS.forEach(s => { const o = document.createElement('option'); o.value = s; o.textContent = s + 'x'; sel.appendChild(o); });
    sel.value = value ? String(value) : (inheritLabel ? '' : '1');
    return sel;
  }
  function updateStale() {
    let n = 0, over = 0;
    script.scenes.forEach(s => (s.cues || []).forEach(q => { if (!voiced(q)) n++; if ((q.text || '').length > MAXCH) over++; }));
    if (STANDALONE) liveStatus();
    $('stale').innerHTML = (STANDALONE ? '' : n ? `<b>${n}</b> line(s) need voiceover. ` : 'All lines have voiceover. ') +
      (over ? `<b>${over}</b> line(s) exceed ${MAXCH} characters.` : '');
  }
  function refreshCueMeta(card, sc, c, q) {
    const flag = card.querySelector('.flag'), cnt = card.querySelector('.count'), tm = card.querySelector('.time');
    const st = STANDALONE ? (liveNow === q ? 'speaking' : liveClip(q) ? 'voiced' : 'needs voice') : (voiced(q) ? 'voiced' : 'needs voice');
    flag.textContent = st === 'speaking' ? 'speaking...' : st; flag.className = 'flag ' + (st === 'voiced' ? 'ok' : 'stale');
    const len = (q.text || '').length; cnt.textContent = `${len}/${MAXCH}`; cnt.classList.toggle('over', len > MAXCH);
    if (c) tm.textContent = `${fmt(sc.start + c.start)}-${fmt(sc.start + c.end)}`;
  }
  function buildPanel() {
    const host = $('scenes'); host.innerHTML = '';
    script.scenes.forEach((s, si) => {
      const card = document.createElement('div'); card.className = 'scene'; card.dataset.id = s.id;
      const h4 = document.createElement('h4');
      const idSpan = document.createElement('span'); idSpan.textContent = `Scene ${si + 1} \u00b7 ${s.id}`;   // text, never markup
      h4.appendChild(idSpan);
      const lab = document.createElement('label'); lab.append('Scene speed ');
      const ss = speedSelect(s.speed, null); lab.appendChild(ss); h4.appendChild(lab);
      ss.onchange = () => { s.speed = Number(ss.value); if (s.speed === 1) delete s.speed; layout(); render(t); scheduleSave(); };
      card.appendChild(h4);

      const ti = document.createElement('input'); ti.className = 'txt'; ti.value = s.title || ''; ti.placeholder = 'Scene title (static)';
      ti.oninput = () => { s.title = ti.value; if (curSceneId === s.id) $('titleEl').textContent = s.title; scheduleSave(); };
      const tg = document.createElement('input'); tg.className = 'txt tag'; tg.value = s.tagline || ''; tg.placeholder = 'Smaller grey line under the title';
      tg.oninput = () => { s.tagline = tg.value; if (curSceneId === s.id) $('taglineEl').textContent = s.tagline; scheduleSave(); };
      if (EMB) { ti.readOnly = tg.readOnly = true; }
      card.append(ti, tg);

      const list = document.createElement('div'); card.appendChild(list);
      const drawCues = () => {
        list.innerHTML = '';
        (s.cues || []).forEach((q, qi) => {
          const sc = SC[si], c = sc && sc.cues[qi];
          const w = document.createElement('div'); w.className = 'cue';
          w.innerHTML = '<div class="meta"><span class="time" title="Jump here"></span><span class="flag"></span><span class="count"></span></div>';
          const meta = w.firstChild;
          const sp = speedSelect(q.speed, 'speed: scene'); sp.title = 'Animation speed for this line (voice is unchanged)';
          sp.onchange = () => { if (sp.value) q.speed = Number(sp.value); else delete q.speed; layout(); render(t); scheduleSave(); };
          const del = document.createElement('span'); del.className = 'del'; del.textContent = 'delete';
          del.onclick = () => { s.cues.splice(qi, 1); layout(); drawCues(); render(t); updateStale(); scheduleSave(); };
          const ln = document.createElement('input'); ln.type = 'number'; ln.min = '0.5'; ln.step = '0.1';
          ln.placeholder = 'auto'; ln.title = 'Line length in seconds (blank = auto from word count)';
          ln.style.cssText = 'width:62px;padding:2px 4px;font-size:11px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink)';
          ln.value = q.dur > 0 ? q.dur : '';
          ln.oninput = () => { const v = parseFloat(ln.value); if (v > 0) q.dur = v; else delete q.dur; layout(); refreshAllMeta(); render(t); scheduleSave(); };
          const spk = document.createElement('span'); spk.className = 'spk'; spk.textContent = EMB ? '\u25B6 play' : '\u25B6 voice'; spk.title = EMB ? 'Play this line with its voice' : 'Speak this line if it changed, then play only this line';
          spk.onclick = () => liveLine(q);
          if (EMB) meta.append(sp, spk); else meta.append(sp, ln, spk, del);
          const inp = document.createElement('input'); inp.className = 'line'; inp.value = q.text || ''; inp.dataset.cue = q.id;
          inp.oninput = () => { q.text = inp.value; layout(); refreshCueMeta(w, SC[si], SC[si].cues[qi], q); render(t); updateStale(); scheduleSave(); };
          inp.onfocus = () => { if (SC[si] && SC[si].cues[qi]) { setPlaying(false); render(SC[si].start + SC[si].cues[qi].start + 0.05); } };
          meta.querySelector('.time').onclick = () => { setPlaying(false); render(SC[si].start + SC[si].cues[qi].start + 0.05); };
          if (EMB) { inp.readOnly = true; inp.title = 'The words come from the segment spec; change them there and rebuild, so the voice is made again.'; }
          w.appendChild(inp);
          refreshCueMeta(w, sc, c, q);
          list.appendChild(w);
        });
      };
      drawCues();
      const add = document.createElement('button'); add.className = 'add'; add.textContent = '+ Add line';
      add.onclick = () => { (s.cues = s.cues || []).push({ id: 'c' + Date.now().toString(36), text: 'New line' }); layout(); drawCues(); updateStale(); render(t); scheduleSave(); };
      if (!EMB) card.appendChild(add);
      host.appendChild(card);
    });
    updateStale(); highlightScene(); if ($('voHint')) voHint(); if ($('frHint')) frHint();
  }
  function highlightScene() {
    document.querySelectorAll('.scene').forEach(c => c.classList.toggle('active', c.dataset.id === curSceneId));
  }
  function refreshAllMeta() {
    document.querySelectorAll('.scene').forEach((card, si) => {
      card.querySelectorAll('.cue').forEach((w, qi) => { const sc = SC[si]; refreshCueMeta(w, sc, sc && sc.cues[qi], script.scenes[si].cues[qi]); });
    });
    updateStale();
  }

  // Edit the subtitle directly on the stage (while paused)
  $('subText').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
  $('subText').addEventListener('input', e => {
    if (!subCue) return;
    subCue.q.text = e.target.textContent.replace(/\n/g, ' ');
    const inp = document.querySelector(`input[data-cue="${CSS.escape(String(subCue.q.id))}"]`); if (inp) inp.value = subCue.q.text;
    layout(); refreshAllMeta(); scheduleSave();
  });

  // Click the title / grey line on the stage to edit it in place (while paused), like the subtitles.
  [['titleEl', 'title'], ['taglineEl', 'tagline']].forEach(([id, key]) => {
    const el = $(id);
    el.addEventListener('mouseenter', () => { if (!EXPORT && !playing && !EMB) el.contentEditable = 'true'; });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
    el.addEventListener('input', () => {
      const s = SC.find(x => x.s.id === curSceneId); if (!s) return;
      s.s[key] = el.textContent;
      const card = document.querySelector(`.scene[data-id="${CSS.escape(String(curSceneId))}"]`);
      const inp = card && card.querySelectorAll('input.txt')[key === 'title' ? 0 : 1]; if (inp) inp.value = el.textContent;
      scheduleSave();
    });
  });

  /* ---------------- jobs (voiceover / export) ---------------- */
  function setBusy(b) {
    busy = b;
    ['genBtn', 'exportBtn', 'approveBtn', 'genAllBtn', 'mp4Btn', 'srtBtn', 'dlBtn', 'loadBtn', 'resetBtn', 'embBtn'].forEach(id => { const e = $(id); if (e) e.disabled = b; });
    ['voKey', 'voBase', 'voModel', 'voVoice', 'voInstr', 'voShow', 'frEngine', 'frVoice', 'frSpeed', 'frHelper', 'frLoad'].forEach(id => { const e = $(id); if (e) e.disabled = b; });
    voCheck(); frCheck();
    $('scenes').classList.toggle('busy', b);
  }
  async function runJob(url, body) {
    if (busy) return;
    if (saveTimer) await saveNow();
    setPlaying(false); setBusy(true);
    const log = $('log'); log.hidden = false; log.textContent = 'Starting...';
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
      if (!r.ok) throw new Error(await r.text());
      for (; ;) {
        await new Promise(res => setTimeout(res, 800));
        const j = await (await fetch('/api/job')).json();
        log.textContent = j.log.join('\n'); log.scrollTop = log.scrollHeight;
        if (j.state === 'done' || j.state === 'error') {
          await loadScript();
          const links = $('links'); clearLinks();
          (j.result && j.result.files || []).forEach(f => { const a = document.createElement('a'); a.href = '/p/' + f; a.target = '_blank'; a.textContent = 'Open ' + f.split('/').pop(); links.appendChild(a); });
          if (j.state === 'error') log.textContent += '\nFAILED';
          break;
        }
      }
    } catch (e) { log.textContent += '\n' + e.message; }
    setBusy(false);
  }
  $('genBtn').onclick = () => runJob('/api/voiceover', { all: false });
  $('genAllBtn').onclick = () => runJob('/api/voiceover', { all: true });
  $('exportBtn').onclick = () => runJob('/api/export');
  $('approveBtn').onclick = () => runJob('/api/approve');

  /* ---------------- standalone: SRT, script.json, MP4 (video only) ---------------- */
  function bgUrl(name) { return STANDALONE ? ((window.__BG__ || {})[name] || '') : `/assets/backgrounds/${name}`; }
  const slug = () => (script.title || 'video').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'video';
  // The finished video is always offered on the page, not only through an automatic download (browsers can block or hide
  // those, which left people with nothing but the .wav and .srt links). Blue button + a preview that plays picture AND sound.
  // Empty the results box and free the blobs behind its links: an export's MP4 can be hundreds of MB.
  function clearLinks() {
    const box = $('links');
    box.querySelectorAll('a[href^="blob:"], video[src^="blob:"]').forEach(el => URL.revokeObjectURL(el.href || el.src));
    box.innerHTML = '';
  }
  function showResult(main, extras, check) {
    const box = $('links');
    const url = URL.createObjectURL(main.blob);
    const a = document.createElement('a'); a.className = 'big'; a.href = url; a.download = main.name;
    a.textContent = `Download ${main.label} (${(main.blob.size / 1e6).toFixed(1)} MB)`;
    box.appendChild(a);
    if (check) { const c = document.createElement('div'); c.className = 'check'; c.textContent = check; box.appendChild(c); }
    if (main.preview) {
      const v = document.createElement('video');
      v.controls = true; v.preload = 'metadata'; v.src = url; v.className = 'result';
      v.onerror = () => v.remove();           // a browser that cannot play H.264 simply shows no preview
      box.appendChild(v);
    }
    extras.forEach(x => addLink(x.blob, x.name, x.label));
  }
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const srtTime = x => {
    let ms = Math.round(x * 1000); const h = Math.floor(ms / 3600000); ms %= 3600000;
    const m = Math.floor(ms / 60000); ms %= 60000; const s = Math.floor(ms / 1000); ms %= 1000;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
  };
  function buildSrt() {
    const out = []; let n = 0;
    SC.forEach(sc => sc.cues.forEach(c => {
      const txt = (c.q.text || '').trim(); if (!txt) return;
      out.push(String(++n), `${srtTime(sc.start + c.start)} --> ${srtTime(sc.start + c.end)}`, txt, '');
    }));
    return out.join('\r\n');
  }
  $('srtBtn').onclick = () => download(new Blob([buildSrt()], { type: 'text/plain;charset=utf-8' }), slug() + '.srt');
  $('dlBtn').onclick = () => download(new Blob([JSON.stringify(script, null, 2)], { type: 'application/json' }), 'script.json');
  $('loadBtn').onclick = () => $('loadFile').click();
  $('loadFile').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse((await f.text()).replace(/^﻿/, ''));
      if (!Array.isArray(d.scenes)) throw new Error('no "scenes" list');
      script = d; layout(); buildPanel(); curSceneId = null; render(t); scheduleSave();
    } catch (err) { alert('Could not load that file: ' + err.message); }
    e.target.value = '';
  };
  $('resetBtn').onclick = () => {
    if (!confirm('Discard your edits in this browser and go back to the original text?')) return;
    try { localStorage.removeItem(window.__KEY__); } catch (e) { }
    loadScript();
  };

  // Fonts must be embedded into each frame image. Preferred: window.__FONT_CSS__ (the brand font, embedded by build_preview.py, no internet). Fallback: fetch Montserrat (needs internet), then Arial.
  let fontCss;
  async function loadFontCss() {
    if (fontCss !== undefined) return fontCss;
    fontCss = '';
    if (window.__FONT_CSS__) { fontCss = window.__FONT_CSS__; return fontCss; }   // embedded in the page: no internet needed
    try {
      const css = await (await fetch('https://fonts.googleapis.com/css2?family=Montserrat:wght@400..700&display=swap')).text();
      const m = css.match(/\/\* latin \*\/\s*@font-face\s*\{[^}]*?url\((https:[^)]+)\)/);
      if (m) {
        const buf = new Uint8Array(await (await fetch(m[1])).arrayBuffer());
        let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
        fontCss = `@font-face{font-family:'Montserrat';font-style:normal;font-weight:400 700;src:url(data:font/woff2;base64,${btoa(bin)}) format('woff2');}`;
      }
    } catch (e) { }
    return fontCss;
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // Title and tagline style from backend/brand/brand.yaml (window.__BRAND__); the live stage gets the same values through CSS.
  const TT = (window.__BRAND__ || {}).title || {}, TG = (window.__BRAND__ || {}).tagline || {};
  function frameSvg(sc, css) {
    const ser = new XMLSerializer();
    const body = Array.from(svgRoot.childNodes).filter(n => !(n.style && n.style.display === 'none')).map(n => ser.serializeToString(n)).join('');
    const bg = bgUrl(sc.s.bg || 'bg.png');
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="1080" viewBox="0 0 1920 1080">` +
      `<style>${css}text{font-family:${GL.FONT}}#scene *{transform-box:fill-box;transform-origin:center}</style>` +
      `<rect width="1920" height="1080" fill="#fff"/><image href="${bg}" width="1920" height="1080"/>` +
      `<text x="84" y="85" dominant-baseline="central" font-size="${TT.size || 60}" font-weight="${TT.weight || 700}" fill="${TT.color || GL.C.navy}">${esc(sc.s.title || '')}</text>` +
      `<text x="86" y="143" dominant-baseline="central" font-size="${TG.size || 28}" font-weight="${TG.weight || 500}" fill="${TG.color || GL.C.grey}">${esc(sc.s.tagline || '')}</text>` +
      `<g id="scene">${body}</g></svg>`;
  }
  // Remove characters that are illegal in XML (they make the whole frame image fail to load).
  const xmlClean = x => x.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
  function tryLoad(url) {
    return new Promise(res => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = url;
    });
  }
  async function loadImage(svg, frameNo) {
    svg = xmlClean(svg);
    // 1st try: blob URL. 2nd try: data URL (works where blob images are blocked by the browser or an extension).
    const blobUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    let img = await tryLoad(blobUrl);
    URL.revokeObjectURL(blobUrl);
    if (img) return img;
    img = await tryLoad('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    if (img) return img;
    let why = 'the browser refused to decode the frame image';
    try {
      const pe = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror');
      if (pe) why = 'invalid SVG: ' + pe.textContent.replace(/\s+/g, ' ').slice(0, 200);
    } catch (e) { }
    throw new Error(`frame ${frameNo} render failed (${why}; svg ${Math.round(svg.length / 1024)} KB)`);
  }
  // Renders every frame of the current timeline to H.264 samples. say(text) shows progress.
  async function encodeVideo(say) {
    const W = 1920, H = 1080, fps = 60, frames = Math.ceil(total * fps);
    say('Preparing fonts...');
    const css = await loadFontCss();
    const note = css ? '' : '(Could not load the brand font: using a fallback font. Rebuild the video so the font is embedded.)\n';
    let cfg = null;
    for (const codec of ['avc1.64002A', 'avc1.640028', 'avc1.4D402A', 'avc1.42002A']) {
      const c = { codec, width: W, height: H, framerate: fps, bitrate: 14e6, avc: { format: 'avc' }, latencyMode: 'quality' };
      if ((await VideoEncoder.isConfigSupported(c)).supported) { cfg = c; break; }
    }
    if (!cfg) throw new Error('This browser cannot encode 1080p60 H.264.');
    const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const samples = []; let description = null, encErr = null;
    const enc = new VideoEncoder({
      output: (chunk, meta) => {
        const d = new Uint8Array(chunk.byteLength); chunk.copyTo(d);
        samples.push({ data: d, key: chunk.type === 'key' });
        const dd = meta && meta.decoderConfig && meta.decoderConfig.description;
        if (dd) description = dd instanceof ArrayBuffer ? new Uint8Array(dd.slice(0)) : new Uint8Array(dd.buffer.slice(dd.byteOffset, dd.byteOffset + dd.byteLength));
      },
      error: e => { encErr = e; }
    });
    enc.configure(cfg);
    const t0 = performance.now();
    for (let i = 0; i < frames; i++) {
      if (encErr) throw encErr;
      render(i / fps);
      const img = await loadImage(frameSvg(SC[sceneIndexAt(t)], css), i);
      ctx.drawImage(img, 0, 0, W, H);
      const vf = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
      enc.encode(vf, { keyFrame: i % 120 === 0 }); vf.close();
      while (enc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
      if (i % 30 === 0) { say(`${note}Rendering ${Math.round(i / frames * 100)}%  (frame ${i}/${frames})`); await new Promise(r => setTimeout(r, 0)); }
    }
    await enc.flush(); enc.close();
    if (!description) throw new Error('Encoder returned no codec data.');
    return { W, H, fps, description, samples, t0 };
  }
  async function exportMp4() {
    const log = $('log'); log.hidden = false;
    if (!window.VideoEncoder) { log.textContent = 'MP4 export needs Chrome or Edge (WebCodecs).'; return; }
    setPlaying(false); setBusy(true);
    try {
      const v = await encodeVideo(m => { log.textContent = m; });
      const blob = MP4.mux({ width: v.W, height: v.H, fps: v.fps, description: v.description, samples: v.samples });
      download(blob, slug() + '.mp4');
      log.textContent = `Done in ${Math.round((performance.now() - v.t0) / 1000)}s: ${slug()}.mp4 (${(blob.size / 1e6).toFixed(1)} MB, 60 fps, no audio, no subtitles). Use "Download SRT" for the subtitles.\nIf your browser did not save it, use the blue button below.`;
      clearLinks();
      showResult({ blob, name: slug() + '.mp4', label: 'video (silent)', preview: true }, []);
    } catch (e) { log.textContent += '\nFAILED: ' + (e.message || e); }
    setBusy(false); render(0);
  }
  $('mp4Btn').onclick = exportMp4;

  /* ---------------- voice-over export: one OpenAI TTS call per scene (see voiceover.js) ---------------- */
  // base URL, model, voice, instructions. The API key is NEVER stored. Keyed per video: every segment carries its own
  // voice notes in the instructions, and all file:/// pages share one localStorage, so one key for all would leak them.
  const VO_STORE = 'module-animator:voiceover:' + ((window.__SCRIPT__ && window.__SCRIPT__.title) || '');
  // Copying a key often drags along a line break, a space, a zero-width character, quotes or "Bearer ": remove them.
  function cleanKey(v) {
    return String(v || '')
      .replace(/^\s*bearer\s+/i, '')
      .replace(/[\s\u00A0\u200B-\u200F\u2028\u2029\u202A-\u202E\u2060\uFEFF]/g, '')
      .replace(/^["'`\u201C\u201D\u2018\u2019]+|["'`\u201C\u201D\u2018\u2019]+$/g, '');
  }
  function voCfg() {
    const D = VO.DEFAULTS;
    return {
      apiKey: cleanKey($('voKey').value), baseUrl: $('voBase').value.trim() || D.baseUrl,
      model: $('voModel').value.trim() || D.model, voice: $('voVoice').value.trim() || D.voice,
      instructions: $('voInstr').value.trim()
    };
  }
  function voProblem(c) {
    if (!c.apiKey) return 'Paste your OpenAI API key first.';
    const bad = c.apiKey.match(/[^\x21-\x7E]/);
    if (bad) return 'The key contains the character \u201C' + bad[0] + '\u201D (code U+' + bad[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0') + '), which is not allowed in a key. Copy the key again with the copy button in your OpenAI dashboard.';
    let u; try { u = new URL(c.baseUrl); } catch (e) { return 'The base URL is not a valid address (expected something like https://api.openai.com/v1).'; }
    if (!/^https?:$/.test(u.protocol)) return 'The base URL must start with https://';
    return '';
  }
  function voCheck() {
    const b = $('voBtn'); if (!b) return;
    const c = voCfg(), pr = voProblem(c), m = $('voMsg');
    b.disabled = busy || !!pr;
    b.title = pr || 'Makes one API call per scene, then renders the video with the voice-over embedded.';
    if (m) {
      if (busy || !c.apiKey) { m.textContent = c.apiKey || busy ? '' : 'Paste your OpenAI API key to enable this button.'; m.className = ''; }
      else if (pr) { m.textContent = pr; m.className = 'bad'; }
      else { m.textContent = 'Key looks valid (' + c.apiKey.length + ' characters' + (/^sk-/.test(c.apiKey) ? '' : '; it does not start with sk-, which is fine only for a company gateway') + ').'; m.className = 'ok'; }
    }
  }
  function voHint() {
    const n = script ? script.scenes.filter(s => (s.cues || []).length).length : 0;
    $('voHint').textContent = `${n} scene${n === 1 ? '' : 's'} = ${n} API call${n === 1 ? '' : 's'}, one per scene (a scene already voiced in this tab is reused, not billed again). ` +
      'The key stays in this tab, is sent only to the base URL above, and is never saved.';
  }
  function voSave() {
    try { localStorage.setItem(VO_STORE, JSON.stringify({ baseUrl: $('voBase').value, model: $('voModel').value, voice: $('voVoice').value, instructions: $('voInstr').value })); } catch (e) { }
  }
  function voInit() {
    const D = VO.DEFAULTS; let saved = {};
    try { saved = JSON.parse(localStorage.getItem(VO_STORE) || '{}') || {}; } catch (e) { }
    $('voBase').value = saved.baseUrl || D.baseUrl; $('voModel').value = saved.model || D.model;
    $('voVoice').value = saved.voice || D.voice; $('voInstr').value = saved.instructions || D.instructions;
    $('voKey').addEventListener('input', () => { const el = $('voKey'), cl = cleanKey(el.value); if (cl !== el.value) el.value = cl; });
    ['voKey', 'voBase', 'voModel', 'voVoice', 'voInstr'].forEach(id => $(id).addEventListener('input', () => { voCheck(); if (id !== 'voKey') voSave(); }));
    $('voShow').onchange = e => { $('voKey').type = e.target.checked ? 'text' : 'password'; };
    $('voReset').onclick = () => { $('voModel').value = D.model; $('voVoice').value = D.voice; $('voInstr').value = D.instructions; voSave(); };
    $('voBtn').onclick = () => exportWithVoiceover('openai');
    // Warn straight away when the page is shown inside a preview: calls to other websites are blocked there.
    let emb = false; try { emb = window.self !== window.top; } catch (e) { emb = true; }
    if (emb || !/^(file|https?):$/.test(location.protocol)) {
      const w = $('voEmb');
      if (w) { w.hidden = false; w.textContent = 'This page is open inside a preview, which blocks the voice-over call to OpenAI. Download agentic-rag-preview.html, then double-click it so it opens in Chrome or Edge on its own (the address bar should start with file:///).'; }
    }
    voHint(); voCheck();
  }
  function addLink(blob, name, label) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.textContent = label;
    $('links').appendChild(a);
  }

  // mode 'openai': one API call per scene (key in the page). mode 'free': one request per LINE to a free engine, no key.
  // Everything after the voices exist (timing from the voice, track, render, mux, result) is the same for both.
  async function exportWithVoiceover(mode) {
    if (busy) return;
    const free = mode === 'free', emb = mode === 'embedded';
    const log = $('log'); log.hidden = false;
    if (liveBusy) { log.textContent = 'The preview is still speaking lines. Wait for it, or press Stop speaking, then export.'; return; }
    stopLive();
    const cfg = emb ? null : free ? frCfg() : voCfg(), bad = emb ? embProblem() : free ? frProblem(cfg) : voProblem(cfg);
    if (bad) { log.textContent = bad; return; }
    if (!window.VideoEncoder) { log.textContent = 'MP4 export needs Chrome or Edge (WebCodecs).'; return; }
    for (const [si, sc] of script.scenes.entries()) {
      const k = (sc.cues || []).findIndex(q => !String(q.text || '').trim());
      if (k >= 0) { log.textContent = `Scene ${si + 1}, line ${k + 1} is empty. Fill it in or delete it first.`; return; }
    }
    setPlaying(false); setBusy(true);
    clearLinks();
    const head = [], warnings = [];
    let live = '';   // one changing status line under the log (model download, "speaking line 2 of 5")
    const draw = () => { log.textContent = head.join('\n') + (live ? '\n' + live : ''); log.scrollTop = log.scrollHeight; };
    const push = m => { head.push(m); live = ''; draw(); };
    const t0 = performance.now();
    try {
      // 1. API voice: one call per scene, cut into its lines at the pauses. Free voice: one request per line, so no cutting.
      const jobs = script.scenes.map((s, i) => ({ i, s, lines: (s.cues || []).map(q => String(q.text).trim()) })).filter(j => j.lines.length);
      if (!jobs.length) throw new Error('There are no subtitle lines to voice.');
      const clips = []; let billed = 0;
      for (const [n, j] of jobs.entries()) {
        const nl = j.lines.length, plural = nl === 1 ? '' : 's';
        if (emb) {
          clips[j.i] = j.s.cues.map(q => liveClip(q).pcm);
          if (n === 0) push(`Voice: built into this page (${window.__VOICE__.voice || 'Edge'}), ${jobs.length} scenes. Nothing is sent anywhere.`);
          continue;
        }
        push(free ? `Voice ${n + 1}/${jobs.length}: scene ${j.i + 1} "${j.s.title || j.s.id}" (${nl} line${plural}, ${VO.freeEngines[cfg.engine].label}, no API key)...`
          : `Voice ${n + 1}/${jobs.length}: scene ${j.i + 1} "${j.s.title || j.s.id}" (${nl} line${plural}, 1 API call)...`);
        const hooks = {
          onRetry: (a, e) => push(`  attempt ${a} failed (${e.message}); retrying...`),
          onStatus: m => { live = m; draw(); },
          onLine: (k, N) => { live = `  speaking line ${k} of ${N}...`; draw(); }
        };
        const r = free ? await VO.freeSceneVoice(cfg, j.lines, hooks) : await VO.sceneVoice(cfg, j.lines, hooks);
        live = '';
        clips[j.i] = r.clips; if (!r.info.cached) billed++;
        push(`  ${r.info.cached ? 'reused the voice made earlier in this tab' : 'done'}: ${r.info.seconds.toFixed(1)} s of speech, ` +
          `loudness ${r.info.lufs.toFixed(1)} -> -16 LUFS` + (r.info.limitedDb > 0.5 ? `, peaks eased by up to ${r.info.limitedDb.toFixed(1)} dB` : ''));
        r.info.warnings.forEach(w => warnings.push(`Scene ${j.i + 1}: ${w}`));
      }

      // 2. the voice decides the timing: each line lasts exactly as long as its voice clip
      durOverride = new Map();
      script.scenes.forEach((s, i) => (s.cues || []).forEach((q, k) => durOverride.set(q, Math.ceil(clips[i][k].length / VO.SR * 1000) / 1000)));
      layout();
      const items = [];
      SC.forEach((sc, i) => sc.cues.forEach((c, k) => items.push({ at: sc.start + c.start, pcm: clips[i][k] })));
      const track = VO.buildTrack(items, total, VO.SR);
      const srt = buildSrt();
      push(`Timing set from the voice: video length ${fmt(total)} (${total.toFixed(1)} s).`);

      // 3. render the picture at those timings, then encode the audio and mux
      const v = await encodeVideo(m => { live = m; draw(); });
      live = '';
      push(`Picture rendered (${v.samples.length} frames).`);
      push('Encoding the voice-over...');
      const audio = await VO.encodeAudio(track, VO.SR);
      const blob = MP4.mux({ width: v.W, height: v.H, fps: v.fps, description: v.description, samples: v.samples, audio });
      const base = slug() + '_narrated';
      const wav = VO.wavBlob(track, VO.SR);
      const info = await MP4.inspect(blob).catch(() => null);
      const secs = x => x.seconds.toFixed(1) + ' s';
      const check = info && info.video
        ? `File check: video track ${info.video.codec}, ${info.video.samples} frames (${secs(info.video)})` +
          (info.audio ? ` + audio track ${info.audio.codec} (${secs(info.audio)}) in the same file.` : '. No audio track in this file.')
        : '';
      const srtBlob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
      if (audio) {
        download(blob, base + '.mp4');          // automatic save; the blue button below is the fallback
        push(audio.codec === 'aac' ? 'Audio: AAC 192 kbps, 44.1 kHz.'
          : 'Audio: Opus. This browser cannot encode AAC (Chrome or Edge on Windows or macOS can); the video plays in Chrome, Edge, Firefox and VLC, but not in QuickTime, Windows Movies & TV or PowerPoint.');
        if (check) push(check);
        clearLinks();
        showResult({ blob, name: base + '.mp4', label: 'video with voice-over', preview: true },
          [{ blob: srtBlob, name: base + '.srt', label: 'Subtitles (.srt) matching this video' },
           { blob: wav, name: base + '_voiceover.wav', label: 'Voice track only (.wav), not the video' }], check);
      } else {
        download(blob, base + '_NO_AUDIO.mp4');
        push('This browser cannot encode audio, so the picture and the voice are two files. Join them with ffmpeg:\n  ffmpeg -i ' + base + '_NO_AUDIO.mp4 -i ' + base + '_voiceover.wav -c:v copy -c:a aac -shortest ' + base + '.mp4\n' +
          'or open this page in Chrome or Edge on Windows or macOS to get one file.');
        clearLinks();
        showResult({ blob, name: base + '_NO_AUDIO.mp4', label: 'picture (NO sound)', preview: false },
          [{ blob: wav, name: base + '_voiceover.wav', label: 'Voice track (.wav): the sound for the picture' },
           { blob: srtBlob, name: base + '.srt', label: 'Subtitles (.srt) matching this video' }], '');
      }
      push(`\nDone in ${Math.round((performance.now() - t0) / 1000)}s: ${audio ? base + '.mp4' : base + '_NO_AUDIO.mp4'} (${(blob.size / 1e6).toFixed(1)} MB, 60 fps, ${audio ? 'voice-over embedded in the video' : 'no sound'}, no subtitles burned in). ` +
        (emb ? 'Voice built into the page; no network calls.' : free ? `${billed} scene${billed === 1 ? '' : 's'} spoken with ${VO.freeEngines[cfg.engine].label} (no API key, no API calls).`
          : `${billed} API call${billed === 1 ? '' : 's'} made.`) + (audio ? '\nIf your browser did not save the video automatically, click the blue button below.' : ''));
      if (warnings.length) push('\nCheck these before sharing:\n- ' + warnings.join('\n- ') + '\nWatch those scenes: if a line starts or ends in the wrong place, shorten or merge the lines of that scene and run again.');
    } catch (e) { push('FAILED: ' + (e.message || e)); }
    durOverride = null; layout(); setBusy(false); render(0);
  }

  /* ---------------- free voice-over (no API key): Kokoro in this tab, or Edge through the local helper ---------------- */
  const FR_STORE = 'module-animator:freevoice';   // engine, voice per engine, speed, helper address
  let frSaved = {}, edgeList = null;              // edgeList: the helper's full voice list, once asked for
  const edgeLabel = v => [v.name, v.name.split('-').slice(2).join('-').replace(/Neural$/, '') + ' (' + String(v.gender || '').toLowerCase() + ')', v.locale];
  function frCfg() {
    return { engine: $('frEngine').value, voice: $('frVoice').value, speed: Number($('frSpeed').value) || 1, helperUrl: VO.helperBase($('frHelper').value) };
  }
  function frProblem(c) {
    if (!c.voice) return 'Pick a voice.';
    if (c.engine === 'edge') {
      let ok = false; try { ok = /^https?:$/.test(new URL(c.helperUrl).protocol); } catch (e) { }
      if (!ok) return 'The helper address is not valid (expected something like http://127.0.0.1:8765).';
    }
    return '';
  }
  function frSave() {
    const c = frCfg(); frSaved.engine = c.engine; frSaved[c.engine + 'Voice'] = c.voice; frSaved.speed = c.speed; frSaved.helperUrl = $('frHelper').value;
    try { localStorage.setItem(FR_STORE, JSON.stringify(frSaved)); } catch (e) { }
  }
  // list: [id, label] or [id, label, group]; keeps the current choice when it is still there
  function frFillVoices(list, want) {
    const sel = $('frVoice'); sel.innerHTML = '';
    let group = null, groupEl = null;
    list.forEach(([id, label, g]) => {
      let parent = sel;
      if (g) { if (g !== group) { group = g; groupEl = document.createElement('optgroup'); groupEl.label = g; sel.appendChild(groupEl); } parent = groupEl; }
      const o = document.createElement('option'); o.value = id; o.textContent = label; parent.appendChild(o);
    });
    if (want && list.some(x => x[0] === want)) sel.value = want;
  }
  function frHint() {
    const n = script ? script.scenes.reduce((a, s) => a + (s.cues || []).filter(q => String(q.text || '').trim()).length, 0) : 0, c = frCfg();
    $('frHint').textContent = c.engine === 'kokoro'
      ? `${n} line${n === 1 ? '' : 's'}, each spoken on this computer by Kokoro-82M (Apache 2.0). The first run downloads the voice model (about 90 MB) and the browser keeps it. No key, no account; the text is not sent to any speech service.`
      : `${n} line${n === 1 ? '' : 's'} = ${n} request${n === 1 ? '' : 's'} to Microsoft's speech service through the helper on this computer. No key, no account; the text of each line is sent to Microsoft to be spoken.`;
  }
  function frCheck() {
    const b = $('frBtn'); if (!b) return;
    const c = frCfg(), pr = frProblem(c), m = $('frMsg');
    b.disabled = busy || liveBusy || !!pr; $('frTry').disabled = busy || liveBusy || !!pr;
    ['frEngine', 'frVoice', 'frSpeed', 'frHelper', 'frLoad'].forEach(id => { $(id).disabled = busy || liveBusy; });
    $('lvBtn').disabled = busy || !!pr; $('lvBtn').textContent = liveBusy ? 'Stop speaking' : 'Speak all lines';
    b.title = pr || 'Speaks every line with the engine above, then renders the video with the voice-over embedded.';
    if (m) { m.textContent = busy ? '' : pr; m.className = pr && !busy ? 'bad' : ''; }
  }
  function frEngineChanged(initial) {
    const eng = $('frEngine').value;
    $('frEdgeBox').hidden = eng !== 'edge';
    frFillVoices(eng === 'kokoro' ? VO.KOKORO_VOICES : (edgeList || VO.EDGE_VOICES), frSaved[eng + 'Voice'] || VO.FREE_DEFAULTS[eng + 'Voice']);
    frHint(); frCheck(); if (!initial) frSave();
  }
  async function frLoadEdgeVoices() {
    if (busy) return;
    const m = $('frMsg'), c = frCfg(); m.className = ''; m.textContent = 'Asking the helper...';
    try {
      const info = await VO.edgePing(c);
      const list = await VO.edgeVoices(c);
      edgeList = list.filter(v => v.name).map(edgeLabel);
      frFillVoices(edgeList, frSaved.edgeVoice || VO.FREE_DEFAULTS.edgeVoice);
      m.className = 'ok'; m.textContent = `Helper is running (edge-tts ${info.edge_tts || '?'}); ${edgeList.length} voices listed, grouped by language.`;
      frSave();
    } catch (e) { m.className = 'bad'; m.textContent = e.message || String(e); }
  }
  async function frTryVoice() {
    if (busy) return;
    const c = frCfg(), pr = frProblem(c), log = $('log'), m = $('frMsg');
    if (pr) return;
    const cur = SC.find(x => x.s.id === curSceneId) || SC[0];
    const q = ((cur && cur.s.cues) || []).find(x => String(x.text || '').trim()) || script.scenes.flatMap(s => s.cues || []).find(x => String(x.text || '').trim());
    if (!q) { m.className = 'bad'; m.textContent = 'There is no subtitle line to speak.'; return; }
    setPlaying(false); setBusy(true); log.hidden = false; m.className = ''; m.textContent = '';
    log.textContent = `Trying ${VO.freeEngines[c.engine].label}: "${String(q.text).trim()}"`;
    try {
      const r = await VO.freeSceneVoice(c, [String(q.text).trim()], {
        onRetry: (a, e) => { log.textContent += `\n  attempt ${a} failed (${e.message}); retrying...`; },
        onStatus: t => { if (t) log.textContent = t; }
      });
      const clip = r.clips[0], AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC(), buf = ac.createBuffer(1, clip.length, VO.SR);
      buf.copyToChannel(clip, 0);
      const src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start();
      log.textContent = `Playing ${(clip.length / VO.SR).toFixed(1)} s. If you hear nothing, check the volume and that this tab is not muted.`;
      src.onended = () => ac.close();
    } catch (e) { log.textContent = 'FAILED: ' + (e.message || e); }
    setBusy(false);
  }
  function frInit() {
    try { frSaved = JSON.parse(localStorage.getItem(FR_STORE) || '{}') || {}; } catch (e) { frSaved = {}; }
    if (frSaved.engine && VO.freeEngines[frSaved.engine]) $('frEngine').value = frSaved.engine;
    if (frSaved.speed) $('frSpeed').value = String(frSaved.speed);
    $('frHelper').value = frSaved.helperUrl || VO.FREE_DEFAULTS.helperUrl;
    if (!$('frSpeed').value) $('frSpeed').value = '1';
    frEngineChanged(true);
    $('frEngine').onchange = () => frEngineChanged(false);
    ['frVoice', 'frSpeed'].forEach(id => $(id).addEventListener('change', () => { frSave(); frCheck(); }));
    $('frHelper').addEventListener('input', () => { frCheck(); frSave(); });
    $('frLoad').onclick = frLoadEdgeVoices;
    $('frTry').onclick = frTryVoice;
    $('frBtn').onclick = () => exportWithVoiceover('free');
    // the helper script travels inside this page, so the single file is all anyone needs
    const dl = $('frHelperDl');
    if (window.__EDGE_HELPER__) dl.href = URL.createObjectURL(new Blob([window.__EDGE_HELPER__], { type: 'text/x-python' }));
    else dl.hidden = true;
    let emb = false; try { emb = window.self !== window.top; } catch (e) { emb = true; }
    if (emb || !/^(file|https?):$/.test(location.protocol)) {
      const w = $('frEmb');
      w.hidden = false; w.textContent = 'This page is open inside a preview, which blocks downloading the voice model and reaching the helper. Download this page\u2019s file, then double-click it so it opens in Chrome or Edge on its own (the address bar should start with file:///).';
    }
    frHint(); frCheck();
  }

  /* ---------------- live preview with voice: speak line by line, play, edit one line, hear only that line change ---------------- */
  // The timeline already follows the voice (layout() above); this part makes the clips, plays them in step with the animation,
  // and re-speaks only the lines whose text no longer has a clip. The MP4 export reuses the same spoken lines (VO's cache).
  const liveKey = q => {
    if (EMB) return 'emb:' + q.id + '\u0000' + (q.text || '');
    const c = frCfg(); return VO._t.hash(JSON.stringify([c.engine, c.voice, c.speed, VO._t.lineInput(q.text || '')]));
  };
  function liveClip(q) { return liveClips.size && String(q.text || '').trim() ? liveClips.get(liveKey(q)) || null : null; }
  let liveAc = null, curLive = null;
  function liveCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!liveAc && AC) liveAc = new AC();
    if (liveAc && liveAc.state === 'suspended') liveAc.resume().catch(() => { });
    return liveAc;
  }
  function stopLive() { if (curLive) { try { curLive.src.stop(); } catch (e) { } try { curLive.src.disconnect(); } catch (e) { } curLive = null; } }
  function startClip(clip, off, q) {
    const ac = liveCtx(); if (!ac) return null;
    const buf = ac.createBuffer(1, clip.pcm.length, VO.SR); buf.copyToChannel(clip.pcm, 0);
    const src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; src.connect(ac.destination);
    src.start(0, Math.max(0, Math.min(off, clip.seconds)));
    return { src, clip, q, t0: ac.currentTime, off0: off, rate };
  }
  // Called with every tick and seek: play the clip of the line the timeline is in, at the right offset; stop when paused.
  function syncLive(on) {
    let want = null;
    if (on && !EXPORT && liveClips.size && SC.length) {
      const sc = SC[sceneIndexAt(t)], local = t - sc.start;
      const c = sc.cues.find(c => local >= c.start && local < c.end), clip = c && liveClip(c.q);
      if (clip) want = { q: c.q, clip, off: (local - c.start) };
    }
    if (curLive && (!want || curLive.q !== want.q || curLive.clip !== want.clip)) stopLive();
    if (want && curLive) {
      const played = (liveAc.currentTime - curLive.t0) * curLive.rate + curLive.off0;
      if (Math.abs(played - want.off) > 0.35) stopLive();        // a seek, or the clock drifted
    }
    if (want && !curLive && want.off < want.clip.seconds) curLive = startClip(want.clip, want.off, want.q);
  }
  function liveStatus() {
    const m = $('lvMsg'); if (!m || !script) return;
    if (liveErr) { m.className = 'bad'; m.textContent = liveErr; return; }
    const qs = script.scenes.flatMap(s => s.cues || []).filter(q => String(q.text || '').trim());
    const have = qs.filter(q => liveClip(q)).length;
    if (!liveOn && !liveClips.size) { m.className = ''; m.textContent = ''; return; }
    m.className = have === qs.length && !liveBusy ? 'ok' : '';
    m.textContent = liveBusy ? `Speaking... ${have} of ${qs.length} lines have a voice.` :
      have === qs.length ? `All ${qs.length} lines have a voice. Press Play.` :
        `${have} of ${qs.length} lines have a voice; ${qs.length - have} need one (edited or new).`;
  }
  // Timeline changed (a clip arrived): keep the viewer on the same moment of the same scene.
  function relayout() {
    const sc = SC[sceneIndexAt(t)], keep = sc ? { id: sc.s.id, local: t - sc.start } : null;
    layout();
    if (keep) { const n = SC.find(x => x.s.id === keep.id); if (n) t = Math.min(n.start + keep.local, n.start + n.dur - 0.001); }
    refreshAllMeta(); render(t);
  }
  const liveUsed = () => new Set(script.scenes.flatMap(s => s.cues || []).filter(q => String(q.text || '').trim()).map(liveKey));
  // Speak every line that has no clip (or just `only`). Sequential; Stop ends it after the current line.
  async function liveSpeak(only) {
    if (EMB) { embMsg('This line has no recorded voice. Change the words in the segment spec and rebuild.', 'bad'); return; }
    if (liveBusy) { if (!only) liveAgain = true; return; }
    if (busy) return;
    const c = frCfg(), pr = frProblem(c);
    if (pr) { liveErr = pr; liveStatus(); return; }
    liveBusy = true; liveStop = false; liveErr = ''; liveOn = true; frCheck();
    try {
      do {
        liveAgain = false;
        const todo = (only ? [only] : script.scenes.flatMap(s => s.cues || [])).filter(q => String(q.text || '').trim() && !liveClip(q));
        let n = 0;
        for (const q of todo) {
          if (liveStop) break;
          if (liveClip(q)) continue;                                   // the same text twice: one clip serves both
          const key = liveKey(q);
          liveNow = q; refreshAllMeta(); $('lvMsg').className = ''; $('lvMsg').textContent = `Speaking line ${++n} of ${todo.length}...`;
          const r = await VO.freeLine(c, q.text.trim(), {
            onRetry: (a, e) => { $('lvMsg').textContent = `Attempt ${a} failed (${e.message}); retrying...`; },
            onStatus: m => { if (m) $('lvMsg').textContent = m; }
          });
          liveClips.set(key, { pcm: r.pcm, seconds: r.seconds });
          liveNow = null; relayout();
        }
      } while (liveAgain && !liveStop);
    } catch (e) { liveErr = e.message || String(e); }
    liveNow = null; liveBusy = false;
    const used = liveUsed(); for (const k of Array.from(liveClips.keys())) if (!used.has(k)) liveClips.delete(k);   // keep memory bounded
    frCheck(); refreshAllMeta(); liveStatus();
  }
  // One line: speak it if it needs a voice, then play just that line.
  async function liveLine(q) {
    if (busy || !String(q.text || '').trim()) return;
    liveCtx();
    if (!liveClip(q)) { if (liveBusy) return; await liveSpeak(q); }
    const clip = liveClip(q); if (!clip) return;
    setPlaying(false); stopLive(); curLive = startClip(clip, 0, q);
    const sc = SC.find(x => x.s.cues.includes(q)), cu = sc && sc.cues.find(x => x.q === q);
    if (cu) render(sc.start + cu.start + 0.05);
  }
  // Called after any edit: if the live preview is in use, re-speak what changed, a moment after typing stops.
  function liveEdited() {
    if (!liveOn || !$('lvAuto') || !$('lvAuto').checked) { if (liveOn) liveStatus(); return; }
    clearTimeout(liveTimer); liveTimer = setTimeout(() => liveSpeak(), 1200);
  }
  function liveInit() {
    $('lvBtn').onclick = () => { if (liveBusy) { liveStop = true; liveAgain = false; } else { liveCtx(); liveSpeak(); } };
    // another voice, speed or engine: the clips no longer match, so the timeline goes back to estimated lengths until spoken again
    ['frEngine', 'frVoice', 'frSpeed'].forEach(id => $(id).addEventListener('change', () => { stopLive(); liveErr = ''; if (SC.length) relayout(); liveStatus(); }));
  }

  voInit();
  frInit();
  liveInit();

  /* ---------------- the voice built into the page ---------------- */
  function embMsg(text, cls) { const m = $('embMsg'); if (m) { m.textContent = text; m.className = cls || ''; } }
  function embProblem() {
    const qs = script.scenes.flatMap(s => s.cues || []);
    const miss = qs.filter(q => !liveClip(q)).length;
    return miss ? `${miss} of ${qs.length} lines have no voice yet${embReady ? ' (their words changed after the build)' : '; the voice is still loading'}.` : '';
  }
  let embReady = false;
  async function loadEmbedded() {
    const V = window.__VOICE__;
    const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
    embMsg('Loading the voice...');
    let n = 0, lines = 0;
    try {
      for (const s of script.scenes) {
        const v = V.scenes[s.id];
        if (!v || !v.audio) continue;
        const oac = new OfflineAudioContext(1, 1, VO.SR);
        const buf = await oac.decodeAudioData(b64(v.audio));
        const x = buf.getChannelData(0), N = x.length;
        (s.cues || []).forEach((q, k) => {
          if (v.texts[k] !== q.text) return;                       // words changed after the build: no voice for this line
          const a = Math.round(v.starts[k] * VO.SR), e = k + 1 < v.starts.length ? Math.round(v.starts[k + 1] * VO.SR) : N;
          const pcm = x.slice(Math.max(0, a), Math.min(N, e));
          if (pcm.length) { liveClips.set(liveKey(q), { pcm, seconds: pcm.length / VO.SR }); lines++; }
        });
        n++;
      }
      embReady = true; liveOn = true;
      relayout();
      const total_ = script.scenes.reduce((a, s) => a + (s.cues || []).length, 0);
      embMsg(lines === total_ ? `Voice ready: ${V.voice || 'Edge'}, ${lines} lines. Press Play.`
        : `Voice ready for ${lines} of ${total_} lines; the rest changed after the build. Rebuild the page.`, lines === total_ ? 'ok' : 'bad');
      $('embBtn').disabled = lines !== total_;
    } catch (e) { embMsg('Could not load the voice: ' + (e.message || e), 'bad'); }
  }
  if (EMB) {
    $('embBtn').onclick = () => exportWithVoiceover('embedded');
    const vn = $('embVoice'); if (vn) vn.textContent = window.__VOICE__.voice || 'Edge';
  }

  /* ---------------- controls ---------------- */
  $('playBtn').onclick = () => { liveCtx(); setPlaying(!playing); };
  $('scrub').oninput = e => { render(e.target.value / 10000 * total); syncAudio(); };
  $('rate').onchange = e => { rate = Number(e.target.value); stopLive(); syncAudio(); };
  $('subBtn').onclick = () => { showSubs = !showSubs; $('subBtn').textContent = showSubs ? 'Subtitles on' : 'Subtitles off'; render(t); };
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
    if (e.code === 'ArrowRight') render(t + 1);
    if (e.code === 'ArrowLeft') render(t - 1);
  });

  /* ---------------- boot ---------------- */
  async function loadScript() {
    if (STANDALONE) {
      script = JSON.parse(JSON.stringify(window.__SCRIPT__));
      try { const saved = localStorage.getItem(window.__KEY__); if (saved) script = JSON.parse(saved); } catch (e) { }
    } else script = await (await fetch('/api/script', { cache: 'no-store' })).json();
    layout();
    if (!EXPORT) { buildPanel(); $('saveState').textContent = 'Saved'; }
    curSceneId = null; render(t);
  }
  function loadScenesJs() {
    if (STANDALONE) return Promise.resolve();   // scenes are inlined in the page
    return new Promise(res => {
      const s = document.createElement('script');
      s.src = '/p/scenes.js?ts=' + Date.now();
      s.onload = res; s.onerror = () => { showErr('Could not load scenes.js'); res(); };
      document.body.appendChild(s);
    });
  }
  (async () => {
    GL.installDefs(svgRoot);
    await loadScenesJs();
    await loadScript();
    if (EMB) await loadEmbedded();
    fit();
    try { await document.fonts.ready; } catch (e) { }
    render(0);
    requestAnimationFrame(tick);
    window.__ready = true;
  })();

  /* ---------------- hooks for the exporter ---------------- */
  window.renderAt = x => { render(x); };
  window.getTimeline = () => ({
    fps: FPS, total,
    scenes: SC.map(sc => ({
      id: sc.s.id, start: sc.start, dur: sc.dur,
      cues: sc.cues.map(c => ({ id: c.q.id, text: c.q.text, start: sc.start + c.start, end: sc.start + c.end, audio: voiced(c.q) ? c.q.audio : null }))
    }))
  });
})();
