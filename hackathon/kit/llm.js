/* Shared LLM access. Works only when the page is served by hackathon/server.py with a key in hackathon/.env.
   Every feature that uses it has an offline path, so the page never depends on it. */
(function (K) {
  const llm = { on: false, model: null, subs: [] };
  llm.ready = fn => { llm.subs.push(fn); if (llm.on) fn(); };
  llm.post = async (path, body) => {
    const r = await fetch(path.replace(/^\//, ''), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(path + ' ' + r.status);
    return r.json();
  };
  if (/^https?:/.test(location.protocol)) fetch('api/health').then(r => r.json()).then(j => {
    if (j.llm) { llm.on = true; llm.model = j.model; llm.subs.forEach(fn => fn()); }
  }).catch(() => { });
  K.llm = llm;
})(window.K);
