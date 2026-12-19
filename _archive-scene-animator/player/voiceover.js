/* Voice-over for the in-page export (an API voice, or a free voice with no key: see 'free engines' below). This is the Colab notebook "HTML to narrated video" ported to the browser:
 *
 *   one TTS call PER SCENE  ->  decode  ->  44.1 kHz  ->  loudness to -16 LUFS  ->  cut into the scene's lines at
 *   the pauses  ->  every line's length = the length of its own voice  ->  one voice-over track  ->  AAC
 *
 * The voice decides the timing: a line lasts exactly as long as its voice, voice is never stretched or compressed.
 * Pure functions (no DOM) except decodeAudio / encodeAudio / sceneVoice's network call, so they can be tested in Node.
 */
(function (root) {
  'use strict';

  const SR = 44100;                                   // working + final sample rate (same as the notebook)
  const TARGET_LUFS = -16, PEAK_CEIL_DB = -2;         // notebook: loudnorm I=-16 TP=-1.5 (sample-peak margin here)

  // Pulse: the segment spec's voice notes and pronunciation map travel in the page (build_scenes.py writes them into
  // window.__VOICE_NOTES__ and window.__PRONOUNCE__). The notes join the OpenAI instructions; the map rewrites the text
  // that is SPOKEN (every engine), never the subtitle.
  const VOICE_NOTES = Array.isArray(root.__VOICE_NOTES__) ? root.__VOICE_NOTES__.filter(Boolean) : [];
  const PRONOUNCE = (root.__PRONOUNCE__ && typeof root.__PRONOUNCE__ === 'object') ? root.__PRONOUNCE__ : {};
  const DEFAULTS = {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini-tts',
    voice: 'cedar',
    // VOICE_INSTRUCTIONS from the notebook, plus the segment's voice notes
    instructions: 'You are a voice-over narrator. Read the user\'s text exactly as written, word for word. ' +
      'Do not add, remove, paraphrase, or answer it, and do not add any greeting or comment. ' +
      'Speak clearly and naturally in a warm, confident presentation style. Use measured pacing.' +
      (VOICE_NOTES.length ? ' Voice notes: ' + VOICE_NOTES.join(' ') : '')
  };
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const SAY = Object.keys(PRONOUNCE).sort((a, b) => b.length - a.length)
    .map(k => [new RegExp('(^|[^\\w])' + escRe(k) + '(?![\\w])', 'g'), String(PRONOUNCE[k])]);
  // The written line as the voice should say it ("SpaceXSI" -> "Space X S I"). Subtitles keep the written form.
  function spoken(t) { let s = String(t); for (const [re, v] of SAY) s = s.replace(re, (m, pre) => pre + v); return s; }
  // Added automatically when a scene has several lines: this is what makes the line boundaries findable.
  const LINE_PAUSE = ' The text is several separate lines, one per paragraph. After each line stop and leave a clear pause ' +
    'of about half a second before starting the next one. Never run two lines together.';
  const MAX_INPUT = 4096;                              // OpenAI /audio/speech input limit (characters)

  /* ------------------------------------------------------------------ text */
  // Each line ends in sentence punctuation so the voice closes it; lines are separate paragraphs.
  function sceneInput(lines) {
    return lines.map(t => {
      t = spoken(String(t)).replace(/\s+/g, ' ').trim();
      return /[.!?…:;]["”’')\]]?$/.test(t) ? t : t + '.';
    }).join('\n\n');
  }

  function hash(s) {                                   // cyrb53, enough to key an in-memory cache
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  /* ------------------------------------------------------------------ the API call */
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  class ApiError extends Error { constructor(m, status) { super(m); this.status = status; } }

  // Accepts the base URL in any of the usual shapes and always ends up at .../v1/audio/speech:
  //   https://api.openai.com          -> https://api.openai.com/v1/audio/speech
  //   https://api.openai.com/v1       -> https://api.openai.com/v1/audio/speech
  //   https://api.openai.com/v1/      -> https://api.openai.com/v1/audio/speech
  //   https://api.openai.com/v1/audio/speech (the full endpoint pasted by mistake) -> unchanged, not doubled
  //   https://gateway.example.com/openai/v1 (a company gateway) -> .../openai/v1/audio/speech
  function speechUrl(base) {
    let u = String(base || '').trim().replace(/\/+$/, '');
    u = u.replace(/\/audio\/speech$/i, '');
    try { const p = new URL(u); if (p.pathname === '/' || p.pathname === '') u = p.origin + '/v1'; } catch (e) { }
    return u + '/audio/speech';
  }
  window.__speechUrl = speechUrl;

  async function requestSpeech(cfg, input, lineCount) {
    const url = speechUrl(cfg.baseUrl);
    const body = { model: cfg.model, voice: cfg.voice, input, response_format: 'wav' };
    if (/^gpt-/i.test(cfg.model)) {                    // tts-1 / tts-1-hd have no `instructions`
      body.instructions = (cfg.instructions || '') + (lineCount > 1 ? LINE_PAUSE : '');
    }
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + cfg.apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } catch (e) {
      // fetch() only throws when no HTTP answer came back at all, so say WHERE the block most likely is.
      let embedded = false;
      try { embedded = window.self !== window.top; } catch (x) { embedded = true; }
      const proto = location.protocol, local = proto === 'file:';
      let why;
      if (embedded || !/^(file|https?):$/.test(proto)) {
        why = 'this page is running inside a preview or sandbox that blocks calls to other websites. Download agentic-rag-preview.html, then open it directly in Chrome or Edge (double-click it, so the address bar starts with file:///).';
      } else if (local || /^https?:$/.test(proto)) {
        why = 'no answer came back, so something between this computer and the server is blocking it: a company network, VPN or firewall, an ad or privacy blocker extension, or a wrong Base URL. Try a private window with extensions off, or another network such as a phone hotspot. If your company uses its own OpenAI gateway, put that address in Base URL.';
      }
      const err = new ApiError('could not reach ' + url + ': ' + why + ' [browser said: ' + ((e && e.name) || 'Error') + (e && e.message ? ': ' + e.message : '') + ']', 0);
      err.fatal = embedded || !/^(file|https?):$/.test(proto);   // a sandbox will not change its mind: do not retry
      throw err;
    }
    if (!res.ok) {
      let msg = ''; try { msg = await res.text(); } catch (e) { }
      try { msg = JSON.parse(msg).error.message || msg; } catch (e) { }
      throw new ApiError(`HTTP ${res.status}${msg ? ': ' + String(msg).slice(0, 300) : ''}`, res.status);
    }
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 1000) throw new ApiError('the API returned almost no audio (' + buf.byteLength + ' bytes)', 200);
    return buf;
  }

  // Up to 3 attempts (notebook behaviour), but only for errors that can go away: network, 429, 5xx.
  async function requestSpeechRetry(cfg, input, lineCount, onRetry) {
    for (let attempt = 1; ; attempt++) {
      try { return await requestSpeech(cfg, input, lineCount); }
      catch (e) {
        const retryable = !e.fatal && (!e.status || e.status === 429 || e.status >= 500);
        if (!retryable || attempt >= 3) throw e;
        if (onRetry) onRetry(attempt, e);
        await sleep(2000 * attempt);
      }
    }
  }

  /* ------------------------------------------------------------------ decode */
  // WAV (what we ask for) is parsed directly; anything else falls back to the browser's decoder.
  function parseWav(buf) {
    const dv = new DataView(buf);
    const tag = (o) => String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3));
    if (buf.byteLength < 44 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null;
    let o = 12, fmt = null, data = null;
    while (o + 8 <= buf.byteLength) {
      const id = tag(o); let size = dv.getUint32(o + 4, true);
      const body = o + 8;
      if (id === 'fmt ') fmt = { format: dv.getUint16(body, true), ch: dv.getUint16(body + 2, true), rate: dv.getUint32(body + 4, true), bits: dv.getUint16(body + 14, true) };
      if (id === 'data') {
        if (size === 0 || size === 0xFFFFFFFF || body + size > buf.byteLength) size = buf.byteLength - body;   // streamed WAV
        data = { at: body, size }; break;
      }
      o = body + size + (size & 1);
    }
    if (!fmt || !data) return null;
    if (fmt.format === 0xFFFE) fmt.format = fmt.bits === 32 ? 3 : 1;     // WAVE_FORMAT_EXTENSIBLE
    const bps = fmt.bits / 8, n = Math.floor(data.size / (bps * fmt.ch));
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let acc = 0;
      for (let c = 0; c < fmt.ch; c++) {
        const p = data.at + (i * fmt.ch + c) * bps;
        if (fmt.format === 1 && fmt.bits === 16) acc += dv.getInt16(p, true) / 32768;
        else if (fmt.format === 1 && fmt.bits === 24) acc += (((dv.getUint8(p + 2) << 24) | (dv.getUint8(p + 1) << 16) | (dv.getUint8(p) << 8)) >> 8) / 8388608;
        else if (fmt.format === 1 && fmt.bits === 32) acc += dv.getInt32(p, true) / 2147483648;
        else if (fmt.format === 3 && fmt.bits === 32) acc += dv.getFloat32(p, true);
        else return null;
      }
      out[i] = acc / fmt.ch;
    }
    return { samples: out, rate: fmt.rate };
  }

  async function decodeAudio(buf) {
    const w = parseWav(buf.slice(0));
    if (w) return w;
    const Ctx = root.OfflineAudioContext || root.webkitOfflineAudioContext;
    if (!Ctx) throw new Error('the API did not return a WAV file and this browser cannot decode other formats');
    const ab = await new Ctx(1, 1, SR).decodeAudioData(buf.slice(0));   // decodes + resamples to SR
    const ch = ab.numberOfChannels, n = ab.length, out = new Float32Array(n);
    for (let c = 0; c < ch; c++) { const d = ab.getChannelData(c); for (let i = 0; i < n; i++) out[i] += d[i] / ch; }
    return { samples: out, rate: ab.sampleRate };
  }

  /* ------------------------------------------------------------------ resample (windowed sinc) */
  function resample(x, from, to) {
    if (from === to) return x;
    const ratio = from / to, n = Math.floor(x.length / ratio), A = 12, PH = 2048;
    const fc = Math.min(1, to / from) * 0.97;                           // low-pass below the new Nyquist when going down
    const table = new Float32Array(PH * 2 * A);
    for (let p = 0; p < PH; p++) {
      const frac = p / PH;
      for (let k = 0; k < 2 * A; k++) {
        const d = (k - A + 1) - frac;                                   // distance from the output position
        const s = d === 0 ? fc : Math.sin(Math.PI * fc * d) / (Math.PI * d);
        const win = 0.42 + 0.5 * Math.cos(Math.PI * d / A) + 0.08 * Math.cos(2 * Math.PI * d / A);   // Blackman
        table[p * 2 * A + k] = Math.abs(d) < A ? s * win : 0;
      }
    }
    const out = new Float32Array(n);
    for (let j = 0; j < n; j++) {
      const t = j * ratio, i0 = Math.floor(t), p = Math.min(PH - 1, Math.round((t - i0) * PH)), base = p * 2 * A;
      let acc = 0;
      for (let k = 0; k < 2 * A; k++) { const idx = i0 - A + 1 + k; if (idx >= 0 && idx < x.length) acc += x[idx] * table[base + k]; }
      out[j] = acc;
    }
    return out;
  }

  /* ------------------------------------------------------------------ loudness (ITU-R BS.1770 / EBU R128) */
  function kWeight(x, fs) {
    // stage 1: high shelf; stage 2: RLB high-pass (coefficients for any fs, per the standard's analog prototypes)
    let K = Math.tan(Math.PI * 1681.974450955533 / fs), Q = 0.7071752369554196;
    const Vh = Math.pow(10, 3.999843853973347 / 20), Vb = Math.pow(Vh, 0.4996667741545416);
    let a0 = 1 + K / Q + K * K;
    const s1 = { b0: (Vh + Vb * K / Q + K * K) / a0, b1: 2 * (K * K - Vh) / a0, b2: (Vh - Vb * K / Q + K * K) / a0, a1: 2 * (K * K - 1) / a0, a2: (1 - K / Q + K * K) / a0 };
    K = Math.tan(Math.PI * 38.13547087602444 / fs); Q = 0.5003270373238773;
    a0 = 1 + K / Q + K * K;
    const s2 = { b0: 1, b1: -2, b2: 1, a1: 2 * (K * K - 1) / a0, a2: (1 - K / Q + K * K) / a0 };
    const y = new Float64Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, u1 = 0, u2 = 0, v1 = 0, v2 = 0;
    for (let i = 0; i < x.length; i++) {
      const xi = x[i];
      const m = s1.b0 * xi + s1.b1 * x1 + s1.b2 * x2 - s1.a1 * y1 - s1.a2 * y2;
      x2 = x1; x1 = xi; y2 = y1; y1 = m;
      const o = s2.b0 * m + s2.b1 * u1 + s2.b2 * u2 - s2.a1 * v1 - s2.a2 * v2;
      u2 = u1; u1 = m; v2 = v1; v1 = o;
      y[i] = o;
    }
    return y;
  }
  // Integrated loudness in LUFS (400 ms blocks, 75% overlap, -70 LUFS absolute gate, -10 LU relative gate).
  function loudness(x, fs) {
    const y = kWeight(x, fs), n = y.length;
    const cs = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) cs[i + 1] = cs[i] + y[i] * y[i];
    const blk = Math.round(0.4 * fs), hop = Math.round(0.1 * fs), z = [];
    if (n < blk) { const m = cs[n] / Math.max(1, n); return m > 0 ? -0.691 + 10 * Math.log10(m) : -Infinity; }
    for (let s = 0; s + blk <= n; s += hop) z.push((cs[s + blk] - cs[s]) / blk);
    const lk = m => -0.691 + 10 * Math.log10(m);
    const above = z.filter(m => m > 0 && lk(m) > -70);
    if (!above.length) return -Infinity;
    const rel = lk(above.reduce((a, b) => a + b, 0) / above.length) - 10;
    const gated = above.filter(m => lk(m) > rel);
    return lk(gated.reduce((a, b) => a + b, 0) / gated.length);
  }
  // Lookahead peak limiter: the gain starts dropping 8 ms before a peak and recovers 8 ms after, so no sample passes
  // the ceiling and the reduction is smooth (no clicks). Returns the largest reduction applied, in dB.
  function limit(y, ceil, fs) {
    const n = y.length, L = Math.max(1, Math.round(fs * 0.008));
    const need = new Float32Array(n);
    let any = false;
    for (let i = 0; i < n; i++) { const a = Math.abs(y[i]); if (a > ceil) { need[i] = ceil / a; any = true; } else need[i] = 1; }
    if (!any) return 0;
    const m = new Float32Array(n), dq = new Int32Array(n);               // sliding minimum over [i, i+L-1]
    let h = 0, t = 0;
    for (let i = n - 1; i >= 0; i--) {
      while (t > h && need[dq[t - 1]] >= need[i]) t--;
      dq[t++] = i;
      while (dq[h] > i + L - 1) h++;
      m[i] = need[dq[h]];
    }
    let acc = 0, worst = 1;
    for (let i = 0; i < n; i++) {                                         // moving average over [i-L+1, i]
      acc += m[i]; if (i >= L) acc -= m[i - L];
      const g = acc / Math.min(L, i + 1);
      y[i] *= g; if (g < worst) worst = g;
    }
    return -20 * Math.log10(worst);
  }
  // Gain the clip to the target loudness, limiting the peaks to the ceiling (what loudnorm's true-peak limit does).
  function normalize(x, fs) {
    const lufs = loudness(x, fs);
    if (!isFinite(lufs)) return { y: x, lufs, gainDb: 0, limitedDb: 0 };
    const ceil = Math.pow(10, PEAK_CEIL_DB / 20);
    let gainDb = TARGET_LUFS - lufs, y = null, limitedDb = 0;
    for (let pass = 0; pass < 2; pass++) {                                // 2nd pass makes up for what the limiter took
      const g = Math.pow(10, gainDb / 20); y = new Float32Array(x.length);
      for (let i = 0; i < x.length; i++) y[i] = x[i] * g;
      limitedDb = limit(y, ceil, fs);
      const got = loudness(y, fs);
      if (!isFinite(got) || Math.abs(got - TARGET_LUFS) < 0.3) break;
      gainDb += Math.min(3, TARGET_LUFS - got);
    }
    return { y, lufs, gainDb, limitedDb };
  }

  /* ------------------------------------------------------------------ cut a scene's audio into its lines */
  /* The lines are separated by pauses (we asked the voice for them). We find the N-1 pauses that best fit:
   * long, and close to where the text length says a boundary should be. Returns one {start,end} (samples) per line,
   * trimmed to the voiced part, plus warnings when something looks off. */
  function splitLines(x, fs, lines) {
    const N = lines.length, F = Math.round(fs * 0.01);                  // 10 ms frames
    const nf = Math.floor(x.length / F), db = new Float32Array(nf);
    for (let f = 0; f < nf; f++) { let s = 0; for (let i = f * F; i < (f + 1) * F; i++) s += x[i] * x[i]; db[f] = 10 * Math.log10(s / F + 1e-12); }
    const sorted = Array.from(db).sort((a, b) => a - b);
    const p5 = sorted[Math.floor(nf * 0.05)], p95 = sorted[Math.floor(nf * 0.95)];
    const thr = Math.min(p95 - 15, Math.max(p5 + 12, p95 - 35));      // between the noise floor and the speech level
    const voiced = f => db[f] > thr;
    let first = 0; while (first < nf && !voiced(first)) first++;
    let last = nf - 1; while (last > first && !voiced(last)) last--;
    const warnings = [];
    if (first >= last) return { segs: [{ start: 0, end: x.length }], method: 'none', warnings: ['the voice came back silent'] };

    const T = (last + 1 - first) / 100;                                 // voiced span in seconds
    const chars = lines.map(t => Math.max(1, String(t).length)), GAPC = 6;
    const totalC = chars.reduce((a, b) => a + b, 0) + (N - 1) * GAPC;
    const expected = [];
    for (let k = 1, c = 0; k < N; k++) { c += chars[k - 1] + GAPC; expected.push(first / 100 + T * (c - GAPC / 2) / totalC); }

    const MINGAP = 10;                                                  // frames (100 ms)
    const cands = [];
    for (let f = first; f <= last;) {
      if (voiced(f)) { f++; continue; }
      let e = f; while (e <= last && !voiced(e)) e++;
      if (e - f >= MINGAP) cands.push({ a: f, b: e, mid: (f + e) / 2 / 100, len: (e - f) / 100 });
      f = e;
    }

    let cuts = [], method = 'pauses', margin = null;                   // cut positions in frames
    if (N === 1) { method = 'single'; }
    else if (cands.length >= N - 1) {
      const W = 3, P = 0.5, M = cands.length, NEG = -1e18;
      const best = [], from = [];
      for (let k = 0; k < N - 1; k++) {
        best.push(new Array(M).fill(NEG)); from.push(new Array(M).fill(-1));
        for (let j = 0; j < M; j++) {
          const s = W * cands[j].len - P * Math.abs(cands[j].mid - expected[k]);
          if (k === 0) best[k][j] = s;
          else for (let i = 0; i < j; i++) if (best[k - 1][i] > NEG && best[k - 1][i] + s > best[k][j]) { best[k][j] = best[k - 1][i] + s; from[k][j] = i; }
        }
      }
      let j = 0; for (let i = 1; i < M; i++) if (best[N - 2][i] > best[N - 2][j]) j = i;
      const idx = [];
      for (let k = N - 2; k >= 0; k--) { idx.unshift(j); j = from[k][j]; }
      cuts = idx.map(i => Math.round((cands[i].a + cands[i].b) / 2));
      const chosen = new Set(idx), other = cands.filter((c, i) => !chosen.has(i)).map(c => c.len);
      margin = Math.min(...idx.map(i => cands[i].len)) - (other.length ? Math.max(...other) : 0);
    } else {                                                            // too few pauses: quietest spot near each expected boundary
      method = 'estimated';
      warnings.push(`found ${cands.length} pause(s) for ${N} lines; line boundaries are estimated from the text`);
      const win = Math.max(30, Math.round(0.15 * T / N * 100)), sm = 8;
      let lo = first;
      for (let k = 0; k < N - 1; k++) {
        const c = Math.round(expected[k] * 100); let bestF = c, bestV = Infinity;
        for (let f = Math.max(lo + 1, c - win); f <= Math.min(last - 1, c + win); f++) {
          let v = 0; for (let q = -sm; q <= sm; q++) v += db[Math.min(nf - 1, Math.max(0, f + q))];
          if (v < bestV) { bestV = v; bestF = f; }
        }
        cuts.push(bestF); lo = bestF;
      }
    }

    // segments between the cuts, each trimmed to its voiced part
    const bounds = [first, ...cuts, last + 1], LEAD = 4, TAIL = 10;      // 40 ms before, 100 ms after
    const segs = [];
    for (let k = 0; k < N; k++) {
      const a = bounds[k], b = bounds[k + 1];
      let fa = a; while (fa < b && !voiced(fa)) fa++;
      let fb = b - 1; while (fb > fa && !voiced(fb)) fb--;
      if (fa >= b) { fa = a; fb = b - 1; }
      segs.push({ start: Math.max(a, fa - LEAD) * F, end: Math.min(b, fb + 1 + TAIL) * F });
    }
    if (margin !== null && margin < 0.05) warnings.push('the pauses between lines are barely longer than pauses inside lines, so line boundaries may be off');
    // sanity: each line's share of the speech should be roughly its share of the text
    const dur = segs.map(s => s.end - s.start), totalD = dur.reduce((a, b) => a + b, 0);
    for (let k = 0; k < N; k++) {
      const share = dur[k] / totalD, want = chars[k] / (totalC - (N - 1) * GAPC);
      if (share < want * 0.4 || share > want * 2.5) warnings.push(`line ${k + 1} looks mis-aligned (${(dur[k] / fs).toFixed(1)} s for ${chars[k]} characters)`);
    }
    return { segs, method, warnings, margin };
  }

  function cutClips(x, segs, fs) {
    const fade = Math.round(fs * 0.005);
    return segs.map(s => {
      const c = Float32Array.from(x.subarray(s.start, s.end)), n = c.length;
      for (let i = 0; i < fade && i < n / 2; i++) { const g = i / fade; c[i] *= g; c[n - 1 - i] *= g; }
      return c;
    });
  }

  /* ------------------------------------------------------------------ one scene = one API call */
  const cache = new Map();   // session cache: re-running does not call (or pay for) the same scene twice

  /* lines: the scene's subtitle texts. Returns { clips: Float32Array[] at 44.1 kHz (one per line), info } */
  async function sceneVoice(cfg, lines, hooks) {
    hooks = hooks || {};
    const input = sceneInput(lines);
    if (input.length > MAX_INPUT) throw new Error(`this scene's text is ${input.length} characters; the API accepts at most ${MAX_INPUT}. Split the scene.`);
    const key = hash(JSON.stringify([cfg.baseUrl, cfg.model, cfg.voice, cfg.instructions, input]));
    let buf = cache.get(key), cached = !!buf;
    if (!buf) {
      buf = await requestSpeechRetry(cfg, input, lines.length, hooks.onRetry);
      cache.set(key, buf);
    }
    const dec = await decodeAudio(buf);
    let x = resample(dec.samples, dec.rate, SR);
    const nrm = normalize(x, SR);
    const sp = splitLines(nrm.y, SR, lines);
    return { clips: cutClips(nrm.y, sp.segs, SR), info: { cached, seconds: x.length / SR, lufs: nrm.lufs, gainDb: nrm.gainDb, limitedDb: nrm.limitedDb, method: sp.method, warnings: sp.warnings } };
  }

  /* ------------------------------------------------------------------ free engines: no API key, no account, no paid service */
  /* Two engines, picked in the page:
   *   kokoro  (default) Kokoro-82M (Apache 2.0) running inside this browser tab through kokoro-js (WebAssembly, CPU). The
   *           code comes from jsDelivr and the model (about 90 MB, 8-bit) from Hugging Face the first time; the browser
   *           caches it afterwards. Nothing is sent anywhere: the text is spoken on this computer.
   *   edge    Microsoft Edge neural voices through the free `edge-tts` package. Microsoft's service refuses connections from
   *           a web page (it needs headers a page may not set), so scripts/edge_tts_helper.py runs edge-tts on this computer
   *           and the page asks it on 127.0.0.1. Needs internet access to Microsoft's speech service.
   * Free engines speak ONE LINE PER REQUEST, so the line boundaries are exact: no pause detection (splitLines) is needed.
   * After that the pipeline is the same as for the API voice: 44.1 kHz, the scene to -16 LUFS, the voice decides the timing. */
  // Pulse: Edge is the default free voice (the spec's edge_voice, else Andrew); Kokoro stays as the no-helper fallback.
  const FREE_DEFAULTS = { engine: 'edge', kokoroVoice: 'af_heart', edgeVoice: (root.__EDGE_VOICE__ || 'en-US-AndrewMultilingualNeural'), speed: 1, helperUrl: 'http://127.0.0.1:8765' };
  const KOKORO = { url: 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js', model: 'onnx-community/Kokoro-82M-v1.0-ONNX', dtype: 'q8', device: 'wasm' };
  const KOKORO_VOICES = [   // [id, label]: the 28 English voices kokoro-js ships, best-graded first within each accent
    ['af_heart', 'Heart (US, female, grade A)'],
    ['af_bella', 'Bella (US, female, grade A-)'],
    ['af_nicole', 'Nicole (US, female, grade B-)'],
    ['af_aoede', 'Aoede (US, female, grade C+)'],
    ['af_kore', 'Kore (US, female, grade C+)'],
    ['af_sarah', 'Sarah (US, female, grade C+)'],
    ['am_fenrir', 'Fenrir (US, male, grade C+)'],
    ['am_michael', 'Michael (US, male, grade C+)'],
    ['am_puck', 'Puck (US, male, grade C+)'],
    ['af_alloy', 'Alloy (US, female, grade C)'],
    ['af_nova', 'Nova (US, female, grade C)'],
    ['af_sky', 'Sky (US, female, grade C-)'],
    ['af_jessica', 'Jessica (US, female, grade D)'],
    ['af_river', 'River (US, female, grade D)'],
    ['am_echo', 'Echo (US, male, grade D)'],
    ['am_eric', 'Eric (US, male, grade D)'],
    ['am_liam', 'Liam (US, male, grade D)'],
    ['am_onyx', 'Onyx (US, male, grade D)'],
    ['am_santa', 'Santa (US, male, grade D-)'],
    ['am_adam', 'Adam (US, male, grade F+)'],
    ['bf_emma', 'Emma (UK, female, grade B-)'],
    ['bf_isabella', 'Isabella (UK, female, grade C)'],
    ['bm_george', 'George (UK, male, grade C)'],
    ['bm_fable', 'Fable (UK, male, grade C)'],
    ['bm_lewis', 'Lewis (UK, male, grade D+)'],
    ['bf_alice', 'Alice (UK, female, grade D)'],
    ['bf_lily', 'Lily (UK, female, grade D)'],
    ['bm_daniel', 'Daniel (UK, male, grade D)']
  ];
  // Shown before the helper has been asked for the full list (en-IN, en-GB, en-AU, en-CA are there for non-US audiences).
  const EDGE_VOICES = [
    ['en-US-AndrewMultilingualNeural', 'Andrew (US, male, conversational)'], ['en-US-BrianMultilingualNeural', 'Brian (US, male, conversational)'],
    ['en-US-AvaMultilingualNeural', 'Ava (US, female, conversational)'], ['en-US-EmmaMultilingualNeural', 'Emma (US, female, conversational)'],
    ['en-US-AriaNeural', 'Aria (US, female)'], ['en-US-GuyNeural', 'Guy (US, male)'], ['en-US-JennyNeural', 'Jenny (US, female)'],
    ['en-GB-SoniaNeural', 'Sonia (UK, female)'], ['en-GB-RyanNeural', 'Ryan (UK, male)'],
    ['en-IN-NeerjaNeural', 'Neerja (India, female)'], ['en-IN-PrabhatNeural', 'Prabhat (India, male)'],
    ['en-AU-NatashaNeural', 'Natasha (Australia, female)'], ['en-CA-ClaraNeural', 'Clara (Canada, female)']
  ];

  function inSandbox() {
    let embedded = false;
    try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
    return embedded || !/^(file|https?):$/.test(location.protocol);
  }
  function freeError(msg, o) { const e = new Error(msg); e.status = (o && o.status) || 0; e.fatal = !!(o && o.fatal); return e; }
  const rateStr = speed => { const n = Math.round((Number(speed) - 1) * 100); return (n >= 0 ? '+' : '') + n + '%'; };
  const helperBase = u => String(u || FREE_DEFAULTS.helperUrl).trim().replace(/\/+$/, '').replace(/\/(tts|voices|ping)$/i, '');

  /* ---- Kokoro, in the tab ---- */
  let kokoroP = null;
  function loadKokoro(hooks) {
    if (kokoroP) return kokoroP;
    const files = {};
    const progress = p => {
      if (!p || !hooks || !hooks.onStatus) return;
      if (p.status === 'progress' && p.total) files[p.file] = { l: p.loaded, t: p.total };
      let l = 0, t = 0; for (const k in files) { l += files[k].l; t += files[k].t; }
      if (t) hooks.onStatus(`Downloading the Kokoro voice model (first time only, the browser keeps it): ${(l / 1e6).toFixed(0)} of ${(t / 1e6).toFixed(0)} MB`);
    };
    kokoroP = (async () => {
      let mod;
      try {
        mod = await import(KOKORO.url);
        return await mod.KokoroTTS.from_pretrained(KOKORO.model, { dtype: KOKORO.dtype, device: KOKORO.device, progress_callback: progress });
      } catch (e) {
        const sandbox = inSandbox();
        throw freeError('could not load the Kokoro voice (' + ((e && e.message) || e) + '). The first load needs internet access to cdn.jsdelivr.net and huggingface.co. ' +
          (sandbox ? 'This page is running inside a preview or sandbox that blocks that: download it and open it directly in Chrome or Edge (the address bar should start with file:///).'
            : 'A company network, VPN, firewall or privacy extension may be blocking it: try a private window, another network such as a phone hotspot, or the Edge engine.'), { fatal: sandbox });
      }
    })().catch(e => { kokoroP = null; throw e; });
    return kokoroP;
  }
  async function kokoroSynth(text, cfg, hooks) {
    const tts = await loadKokoro(hooks);
    if (hooks && hooks.onStatus) hooks.onStatus('');
    const a = await tts.generate(text, { voice: cfg.voice, speed: Number(cfg.speed) || 1 });
    return { samples: a.audio, rate: a.sampling_rate };
  }

  /* ---- Edge, through the local helper ---- */
  async function helperFetch(cfg, path, init) {
    const url = helperBase(cfg.helperUrl) + path;
    try { return await fetch(url, init); }
    catch (e) {
      const sandbox = inSandbox();
      throw freeError('could not reach the Edge voice helper at ' + helperBase(cfg.helperUrl) + '. ' +
        (sandbox ? 'This page is running inside a preview or sandbox that blocks calls to your computer: download it and open it directly in Chrome or Edge. '
          : 'Start it on this computer first: pip install edge-tts, then python edge_tts_helper.py (the panel has a download link for the file). ' +
            'If the browser asks to allow connections to devices on your network, allow it. ') +
        '[browser said: ' + ((e && e.name) || 'Error') + ((e && e.message) ? ': ' + e.message : '') + ']', { fatal: true });
    }
  }
  async function helperError(res) {
    let msg = ''; try { msg = await res.text(); } catch (e) { }
    try { msg = JSON.parse(msg).error || msg; } catch (e) { }
    return freeError(`the Edge voice helper answered HTTP ${res.status}${msg ? ': ' + String(msg).slice(0, 300) : ''}`, { status: res.status });
  }
  async function edgeSynth(text, cfg) {
    const res = await helperFetch(cfg, '/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voice: cfg.voice, rate: rateStr(cfg.speed) }) });
    if (!res.ok) throw await helperError(res);
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 500) throw freeError('the Edge voice helper returned almost no audio (' + buf.byteLength + ' bytes)', { status: 200 });
    return decodeAudio(buf);                      // MP3 from the service; the browser decodes and resamples it
  }
  // The helper's full voice list: [{name, locale, gender, friendly}]
  async function edgeVoices(cfg) {
    const res = await helperFetch(cfg, '/voices', { method: 'GET' });
    if (!res.ok) throw await helperError(res);
    return res.json();
  }
  async function edgePing(cfg) {
    const res = await helperFetch(cfg, '/ping', { method: 'GET' });
    if (!res.ok) throw await helperError(res);
    return res.json();
  }

  const FREE = { kokoro: { label: 'Kokoro', synth: kokoroSynth }, edge: { label: 'Edge', synth: edgeSynth } };

  /* ---- shared by both ---- */
  async function retrying(fn, onRetry) {          // up to 3 attempts, only for errors that can go away
    for (let attempt = 1; ; attempt++) {
      try { return await fn(); }
      catch (e) {
        const retryable = !e.fatal && (!e.status || e.status === 429 || e.status >= 500);
        if (!retryable || attempt >= 3) throw e;
        if (onRetry) onRetry(attempt, e);
        await sleep(2000 * attempt);
      }
    }
  }
  // Cut the silence a voice leaves at both ends of one line (40 ms kept before, 100 ms after).
  function trimSilence(x, fs) {
    const F = Math.round(fs * 0.01), nf = Math.floor(x.length / F);
    if (nf < 3) return x;
    const db = new Float32Array(nf); let peak = -Infinity;
    for (let f = 0; f < nf; f++) {
      let e = 0; for (let i = f * F; i < (f + 1) * F; i++) e += x[i] * x[i];
      db[f] = 10 * Math.log10(e / F + 1e-12); if (db[f] > peak) peak = db[f];
    }
    if (peak < -70) throw freeError('the voice came back silent');
    const thr = Math.max(peak - 45, -75);
    let a = 0; while (a < nf && db[a] <= thr) a++;
    let b = nf - 1; while (b > a && db[b] <= thr) b--;
    return x.subarray(Math.max(0, a - 4) * F, Math.min(nf, b + 1 + 10) * F);
  }
  // Pulse: a subtitle line is often part of a longer sentence ("..., so a file saved on Monday"). A line that ends in a
  // comma, or in no punctuation at all, is a fragment: speak it as it is, so the voice does not drop as if it had ended.
  const lineInput = t => { t = spoken(String(t)).replace(/\s+/g, ' ').trim(); return t; };
  const freeCache = new Map();                    // engine + voice + speed + text -> decoded voice, so re-running does not speak a line twice

  // One line from the engine, decoded, and kept for this tab (so re-running, editing back, or exporting never speaks it twice).
  async function rawLine(cfg, text, hooks) {
    const eng = FREE[cfg.engine];
    if (!eng) throw new Error('unknown voice engine: ' + cfg.engine);
    const input = lineInput(text);
    const key = hash(JSON.stringify([cfg.engine, cfg.voice, Number(cfg.speed) || 1, input]));
    let dec = freeCache.get(key), fresh = false;
    if (!dec) {
      if (hooks.onSpeak) hooks.onSpeak();
      dec = await retrying(() => eng.synth(input, cfg, hooks), hooks.onRetry);
      freeCache.set(key, dec); fresh = true;
    }
    return { dec, fresh };
  }

  /* One scene with a free engine. cfg: { engine, voice, speed, helperUrl }. Returns the same shape as sceneVoice():
   * { clips: Float32Array[] at 44.1 kHz (one per line), info }. */
  async function freeSceneVoice(cfg, lines, hooks) {
    hooks = hooks || {};
    const raws = []; let made = 0;
    for (let k = 0; k < lines.length; k++) {
      const h = Object.assign({}, hooks, { onSpeak: () => { if (hooks.onLine) hooks.onLine(k + 1, lines.length); } });
      const r = await rawLine(cfg, lines[k], h);
      if (r.fresh) made++;
      raws.push(r.dec);
    }
    // each line: 44.1 kHz, silence trimmed; then the scene's lines side by side (0.3 s apart) so ONE loudness gain serves the scene
    const lineClips = raws.map(d => trimSilence(resample(d.samples, d.rate, SR), SR));
    const gap = Math.round(SR * 0.3), offs = []; let at = 0;
    lineClips.forEach((c, i) => { offs.push(at); at += c.length + (i < lineClips.length - 1 ? gap : 0); });
    const joined = new Float32Array(at);
    lineClips.forEach((c, i) => joined.set(c, offs[i]));
    const nrm = normalize(joined, SR);
    const clips = cutClips(nrm.y, lineClips.map((c, i) => ({ start: offs[i], end: offs[i] + c.length })), SR);
    const seconds = lineClips.reduce((a, c) => a + c.length, 0) / SR;
    return { clips, info: { cached: made === 0, made, seconds, lufs: nrm.lufs, gainDb: nrm.gainDb, limitedDb: nrm.limitedDb, method: 'per-line', warnings: [] } };
  }

  /* One line, for the live preview in the page: same trimming, loudness to -16 LUFS on its own. The clip has exactly the
   * length the export will give this line (normalising never changes length), so preview and export timelines agree. */
  async function freeLine(cfg, text, hooks) {
    hooks = hooks || {};
    const { dec, fresh } = await rawLine(cfg, text, hooks);
    const x = trimSilence(resample(dec.samples, dec.rate, SR), SR);
    const nrm = normalize(x, SR);
    const pcm = cutClips(nrm.y, [{ start: 0, end: x.length }], SR)[0];
    return { pcm, seconds: pcm.length / SR, fresh, lufs: nrm.lufs };
  }

  /* ------------------------------------------------------------------ the track */
  // items: [{ at: seconds, pcm: Float32Array }]. Clips are copied to their exact start (sample-exact), nothing is stretched.
  function buildTrack(items, totalSec, fs) {
    const total = Math.round(totalSec * fs), out = new Float32Array(total);
    items.forEach((it, n) => {
      const off = Math.round(it.at * fs);
      if (off + it.pcm.length > total + 1) throw new Error(`voice clip ${n + 1} runs past the end of the video`);
      for (let i = 0; i < it.pcm.length && off + i < total; i++) out[off + i] += it.pcm[i];
    });
    for (let i = 0; i < total; i++) out[i] = out[i] > 1 ? 1 : out[i] < -1 ? -1 : out[i];
    return out;
  }

  function wavBlob(pcm, fs) {
    const n = pcm.length, buf = new ArrayBuffer(44 + n * 2), dv = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, fs, true); dv.setUint32(28, fs * 2, true);
    dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const s = Math.max(-1, Math.min(1, pcm[i])); dv.setInt16(44 + i * 2, s < 0 ? s * 32768 : s * 32767, true); }
    return new Blob([buf], { type: 'audio/wav' });
  }

  /* ------------------------------------------------------------------ encode (WebCodecs) */
  // AAC-LC 192 kbps / 44.1 kHz like the notebook where the browser can encode it (Chrome/Edge on Windows and macOS);
  // otherwise Opus (plays in Chrome, Edge, Firefox, VLC). Returns null when neither is possible.
  async function encodeAudio(pcm, fs) {
    if (!root.AudioEncoder || !root.AudioData) return null;
    const options = [
      { kind: 'aac', rate: fs, cfg: { codec: 'mp4a.40.2', sampleRate: fs, numberOfChannels: 1, bitrate: 192000, aac: { format: 'aac' } } },
      { kind: 'opus', rate: 48000, cfg: { codec: 'opus', sampleRate: 48000, numberOfChannels: 1, bitrate: 128000 } }
    ];
    for (const o of options) {
      let ok = false;
      try { ok = (await AudioEncoder.isConfigSupported(o.cfg)).supported; } catch (e) { }
      if (!ok) continue;
      const data = o.rate === fs ? pcm : resample(pcm, fs, o.rate);
      const frames = []; let description = null, err = null;
      const enc = new AudioEncoder({
        output: (chunk, meta) => {
          const d = new Uint8Array(chunk.byteLength); chunk.copyTo(d);
          const fallback = o.kind === 'aac' ? 1024 : 960;
          const ticks = chunk.duration ? Math.round(chunk.duration * o.rate / 1e6) : fallback;
          frames.push({ data: d, dur: ticks || fallback });
          const dd = meta && meta.decoderConfig && meta.decoderConfig.description;
          if (dd && !description) description = dd instanceof ArrayBuffer ? new Uint8Array(dd.slice(0)) : new Uint8Array(dd.buffer.slice(dd.byteOffset, dd.byteOffset + dd.byteLength));
        },
        error: e => { err = e; }
      });
      enc.configure(o.cfg);
      const block = o.rate;                                              // 1 s per AudioData
      for (let at = 0; at < data.length; at += block) {
        const part = data.subarray(at, Math.min(data.length, at + block));
        const ad = new AudioData({ format: 'f32-planar', sampleRate: o.rate, numberOfFrames: part.length, numberOfChannels: 1, timestamp: Math.round(at * 1e6 / o.rate), data: part });
        enc.encode(ad); ad.close();
        if (err) break;
      }
      if (!err) { try { await enc.flush(); } catch (e) { err = e; } }
      try { enc.close(); } catch (e) { }
      if (err || !frames.length) continue;                               // try the next codec

      if (o.kind === 'aac') {
        if (!description) description = Uint8Array.from([0x12, 0x08]);   // AAC-LC, 44.1 kHz, mono
        return { codec: 'aac', sampleRate: o.rate, channels: 1, description, frames };
      }
      // Opus in MP4 needs the dOps fields: take them from the OpusHead the encoder gives, else use the standard values.
      let preSkip = 312;
      if (description && description.length >= 12 && String.fromCharCode(...description.subarray(0, 8)) === 'OpusHead') preSkip = description[10] | (description[11] << 8);
      return { codec: 'opus', sampleRate: 48000, channels: 1, description, preSkip, inputRate: fs, frames };
    }
    return null;
  }

  root.VO = {
    SR, DEFAULTS, MAX_INPUT, sceneInput, sceneVoice, buildTrack, wavBlob, encodeAudio,
    // free voices (no API key)
    FREE_DEFAULTS, KOKORO_VOICES, EDGE_VOICES, freeEngines: FREE, freeSceneVoice, freeLine, edgeVoices, edgePing, helperBase, rateStr,
    // exposed for tests
    _t: { parseWav, resample, loudness, normalize, limit, splitLines, cutClips, hash, trimSilence, lineInput, freeCache, spoken }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.VO;
})(typeof window !== 'undefined' ? window : globalThis);
