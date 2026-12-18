/* Minimal MP4 muxer (H.264 video + optional AAC or Opus audio, no dependencies). Used by the in-browser export.
 * Video input : AVCC-format samples from a WebCodecs VideoEncoder (avc: { format: 'avc' }) + its avcC description.
 * Audio input : raw (not ADTS) AAC-LC frames or Opus packets from a WebCodecs AudioEncoder + its description.
 * Samples are written in 1-second chunks, video then audio, so players can start playing without seeking.
 */
(function () {
  const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const u16 = n => [(n >> 8) & 255, n & 255];
  const str = s => Array.from(s).map(c => c.charCodeAt(0));
  const bytes = p => (p instanceof Uint8Array ? p : Uint8Array.from(p));

  function box(type, ...payload) {
    const parts = payload.map(bytes);
    let len = 8; parts.forEach(p => { len += p.length; });
    const out = new Uint8Array(len);
    out.set(u32(len), 0); out.set(str(type), 4);
    let o = 8; parts.forEach(p => { out.set(p, o); o += p.length; });
    return out;
  }
  const full = (type, ver, flags, ...payload) => box(type, [ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255], ...payload);
  const zeros = n => new Uint8Array(n);
  const MATRIX = [].concat(u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000));

  // MPEG-4 descriptor: tag, length (1 byte below 128, else 4-byte form), payload
  function desc(tag, payload) {
    const p = Array.from(payload), n = p.length;
    const len = n < 128 ? [n] : [0x80 | ((n >> 21) & 127), 0x80 | ((n >> 14) & 127), 0x80 | ((n >> 7) & 127), n & 127];
    return [tag, ...len, ...p];
  }

  // consecutive equal values -> [[firstIndex1Based, value], ...] (for stsc) or [[count, value], ...] (for stts)
  function runs(values) {
    const out = [];
    values.forEach(v => { const l = out[out.length - 1]; if (l && l[1] === v) l[0]++; else out.push([1, v]); });
    return out;
  }
  function stscFor(counts) {            // counts[i] = samples in chunk i+1
    const entries = []; let prev = null;
    counts.forEach((c, i) => { if (c !== prev) { entries.push([i + 1, c]); prev = c; } });
    return full('stsc', 0, 0, u32(entries.length), ...entries.map(e => [].concat(u32(e[0]), u32(e[1]), u32(1))));
  }
  const stcoFor = offsets => full('stco', 0, 0, u32(offsets.length), ...offsets.map(o => u32(o)));
  const stszFor = sizes => full('stsz', 0, 0, u32(0), u32(sizes.length), ...sizes.map(s => u32(s)));

  function videoTrak(o, offsets, durMovie) {
    const { width, height, fps, description, vSizes, vKeys, vCounts } = o;
    const n = vSizes.length, ts = fps * 100, delta = 100, durTrack = n * delta;
    const tkhd = full('tkhd', 0, 3, u32(0), u32(0), u32(1), zeros(4), u32(durMovie), zeros(8), u16(0), u16(0), u16(0), zeros(2), MATRIX, u32(width << 16), u32(height << 16));
    const mdhd = full('mdhd', 0, 0, u32(0), u32(0), u32(ts), u32(durTrack), u16(0x55c4), zeros(2));
    const hdlr = full('hdlr', 0, 0, zeros(4), str('vide'), zeros(12), [...str('VideoHandler'), 0]);
    const vmhd = full('vmhd', 0, 1, zeros(8));
    const dinf = box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1)));
    const avc1 = box('avc1', zeros(6), u16(1), zeros(16), u16(width), u16(height), u32(0x480000), u32(0x480000), zeros(4), u16(1), zeros(32), u16(0x18), u16(0xffff), box('avcC', description));
    const stsd = full('stsd', 0, 0, u32(1), avc1);
    const stts = full('stts', 0, 0, u32(1), u32(n), u32(delta));
    const stss = full('stss', 0, 0, u32(vKeys.length), ...vKeys.map(k => u32(k)));
    const stbl = box('stbl', stsd, stts, stss, stscFor(vCounts), stszFor(vSizes), stcoFor(offsets));
    const minf = box('minf', vmhd, dinf, stbl);
    return box('trak', tkhd, box('mdia', mdhd, hdlr, minf));
  }

  function audioTrak(a, offsets, durMovie) {
    const { codec, sampleRate, channels, description, sizes, durs, counts } = a;
    const ts = a.timescale, durTrack = durs.reduce((x, y) => x + y, 0);
    const tkhd = full('tkhd', 0, 3, u32(0), u32(0), u32(2), zeros(4), u32(durMovie), zeros(8), u16(0), u16(0), u16(0x0100), zeros(2), MATRIX, u32(0), u32(0));
    const mdhd = full('mdhd', 0, 0, u32(0), u32(0), u32(ts), u32(durTrack), u16(0x55c4), zeros(2));
    const hdlr = full('hdlr', 0, 0, zeros(4), str('soun'), zeros(12), [...str('SoundHandler'), 0]);
    const smhd = full('smhd', 0, 0, zeros(4));
    const dinf = box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1)));
    // AudioSampleEntry: 6 reserved, data ref idx, 8 reserved, channels, 16 bit, 0, 0, sample rate as 16.16
    const head = [zeros(6), u16(1), zeros(8), u16(channels), u16(16), u16(0), u16(0), u32((sampleRate << 16) >>> 0)];
    let entry;
    if (codec === 'aac') {
      const esds = full('esds', 0, 0, desc(0x03, [].concat(u16(2), [0],
        desc(0x04, [].concat([0x40, 0x15], [0, 0, 0], u32(0), u32(0), desc(0x05, description))),
        desc(0x06, [2]))));
      entry = box('mp4a', ...head, esds);
    } else if (codec === 'opus') {
      const dops = box('dOps', [0, channels], u16(a.preSkip || 0), u32(a.inputRate || sampleRate), u16(0), [0]);
      entry = box('Opus', ...head, dops);
    } else throw new Error('Unsupported audio codec: ' + codec);
    const stsd = full('stsd', 0, 0, u32(1), entry);
    const sttsRuns = runs(durs);
    const stts = full('stts', 0, 0, u32(sttsRuns.length), ...sttsRuns.map(r => [].concat(u32(r[0]), u32(r[1]))));
    const stbl = box('stbl', stsd, stts, stscFor(counts), stszFor(sizes), stcoFor(offsets));
    const minf = box('minf', smhd, dinf, stbl);
    return box('trak', tkhd, box('mdia', mdhd, hdlr, minf));
  }

  function moov(o, vOff, aOff) {
    const n = o.vSizes.length, durVideo = Math.round(n / o.fps * 1000);
    const a = o.audio;
    const durAudio = a ? Math.round(a.durs.reduce((x, y) => x + y, 0) / a.timescale * 1000) : 0;
    const durMovie = Math.max(durVideo, durAudio);
    const mvhd = full('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(durMovie), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(a ? 3 : 2));
    return box('moov', mvhd, videoTrak(o, vOff, durVideo), ...(a ? [audioTrak(a, aOff, durAudio)] : []));
  }

  /* video samples: [{ data: Uint8Array, key: bool }] in display order (no B-frames).
   * audio (optional): { codec: 'aac' | 'opus', sampleRate, channels, description, frames: [{ data, dur }] }
   *   dur = ticks of the audio timescale (sampleRate for AAC, 48000 for Opus). Opus also takes preSkip.
   * Returns a Blob. */
  function mux({ width, height, fps, description, samples, audio }) {
    const nV = samples.length, spc = Math.max(1, Math.round(fps));
    const vSizes = samples.map(s => s.data.length);
    const vKeys = []; samples.forEach((s, i) => { if (s.key) vKeys.push(i + 1); });

    let A = null;
    if (audio && audio.frames && audio.frames.length) {
      A = {
        codec: audio.codec, sampleRate: audio.sampleRate, channels: audio.channels || 1, description: audio.description,
        timescale: audio.codec === 'opus' ? 48000 : audio.sampleRate, preSkip: audio.preSkip, inputRate: audio.inputRate,
        sizes: audio.frames.map(f => f.data.length), durs: audio.frames.map(f => f.dur)
      };
    }

    // Plan the chunks: second k = its video samples, then the audio frames that start before the end of that second.
    const plan = []; let vi = 0, ai = 0, aTicks = 0;
    const nChunks = Math.max(1, Math.ceil(nV / spc));
    for (let k = 0; k < nChunks; k++) {
      const vEnd = Math.min(nV, (k + 1) * spc), v = { first: vi, count: vEnd - vi }; vi = vEnd;
      let a = { first: ai, count: 0 };
      if (A) {
        const last = k === nChunks - 1, limit = (k + 1) * A.timescale;
        while (ai < A.sizes.length && (last || aTicks < limit)) { aTicks += A.durs[ai]; ai++; }
        a = { first: a.first, count: ai - a.first };
      }
      plan.push({ v, a });
    }
    const sum = (arr, first, count) => { let s = 0; for (let i = first; i < first + count; i++) s += arr[i]; return s; };

    const layout = dataStart => {   // offsets of every chunk once the media data starts at dataStart
      let off = dataStart; const vOff = [], aOff = [];
      plan.forEach(c => {
        if (c.v.count) { vOff.push(off); off += sum(vSizes, c.v.first, c.v.count); }
        if (A && c.a.count) { aOff.push(off); off += sum(A.sizes, c.a.first, c.a.count); }
      });
      return { vOff, aOff, total: off - dataStart };
    };
    const vCounts = plan.filter(c => c.v.count).map(c => c.v.count);
    if (A) A.counts = plan.filter(c => c.a.count).map(c => c.a.count);
    const o = { width, height, fps, description, vSizes, vKeys, vCounts, audio: A };

    const ftyp = box('ftyp', str('isom'), u32(512), str('isom'), str('iso2'), str('avc1'), str('mp41'));
    const probe = moov(o, layout(0).vOff, layout(0).aOff);
    const dataStart = ftyp.length + probe.length + 8;
    const L = layout(dataStart);
    const real = moov(o, L.vOff, L.aOff);
    const mdatHead = new Uint8Array(8);
    mdatHead.set(u32(L.total + 8), 0); mdatHead.set(str('mdat'), 4);

    const parts = [ftyp, real, mdatHead];
    plan.forEach(c => {
      for (let i = c.v.first; i < c.v.first + c.v.count; i++) parts.push(samples[i].data);
      if (A) for (let i = c.a.first; i < c.a.first + c.a.count; i++) parts.push(audio.frames[i].data);
    });
    return new Blob(parts, { type: 'video/mp4' });
  }

  /* Reads the track list back out of a finished MP4 (moov sits right after ftyp): what is really inside the file?
   * Returns { video: {samples, seconds, codec} | null, audio: {samples, seconds, codec} | null } or null if unreadable. */
  async function inspect(blob) {
    const head = new Uint8Array(await blob.slice(0, Math.min(blob.size, 4 << 20)).arrayBuffer());
    const dv = new DataView(head.buffer);
    const tag = o => String.fromCharCode(head[o], head[o + 1], head[o + 2], head[o + 3]);
    const kids = (s, e) => { const out = []; let o = s; while (o + 8 <= e) { const size = dv.getUint32(o); if (size < 8) break; out.push({ type: tag(o + 4), s: o + 8, e: Math.min(e, o + size) }); o += size; } return out; };
    const find = (l, t) => l.find(b => b.type === t);
    const moov = find(kids(0, head.length), 'moov');
    if (!moov) return null;
    const res = { video: null, audio: null };
    kids(moov.s, moov.e).filter(b => b.type === 'trak').forEach(trak => {
      const mdia = find(kids(trak.s, trak.e), 'mdia'); if (!mdia) return;
      const mk = kids(mdia.s, mdia.e), hdlr = find(mk, 'hdlr'), mdhd = find(mk, 'mdhd'), minf = find(mk, 'minf');
      if (!hdlr || !mdhd || !minf) return;
      const stbl = find(kids(minf.s, minf.e), 'stbl'); if (!stbl) return;
      const sk = kids(stbl.s, stbl.e), stsz = find(sk, 'stsz'), stsd = find(sk, 'stsd');
      if (!stsz || !stsd) return;
      const kind = tag(hdlr.s + 8), info = {
        samples: dv.getUint32(stsz.s + 8), seconds: dv.getUint32(mdhd.s + 16) / dv.getUint32(mdhd.s + 12),
        codec: { avc1: 'H.264', mp4a: 'AAC', Opus: 'Opus' }[tag(stsd.s + 12)] || tag(stsd.s + 12)
      };
      if (kind === 'vide') res.video = info; else if (kind === 'soun') res.audio = info;
    });
    return res;
  }

  window.MP4 = { mux, inspect };
})();
