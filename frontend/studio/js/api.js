/* The studio's only door to the backend: every call goes through here (backend/api/main.py). */
(function () {
  async function call(method, path, body) {
    const opts = { method, headers: {} };
    if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    const r = await fetch('/api' + path, opts);
    if (!r.ok) {
      let detail = r.statusText;
      try { const j = await r.json(); detail = typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail); } catch (_) {}
      throw new Error(`${r.status}: ${detail}`);
    }
    return r.status === 204 ? null : r.json();
  }

  const enc = encodeURIComponent;
  window.API = {
    brand: () => call('GET', '/brand'),
    profiles: () => call('GET', '/profiles'),
    config: () => call('GET', '/config'),
    template: () => call('GET', '/templates/module-inputs'),
    runs: () => call('GET', '/runs'),
    run: id => call('GET', `/runs/${enc(id)}`),
    usage: id => call('GET', `/runs/${enc(id)}/usage`),
    events: (id, since = 0) => call('GET', `/runs/${enc(id)}/events?since=${since}`),
    createRun: body => call('POST', '/runs', body),
    approve: (id, gate) => call('POST', `/runs/${enc(id)}/gates/${gate}/approve`),
    revise: (id, gate, body) => call('POST', `/runs/${enc(id)}/gates/${gate}/revise`, body),
    resume: id => call('POST', `/runs/${enc(id)}/resume`),
    feedback: (id, body) => call('POST', `/runs/${enc(id)}/feedback`, body),
    listFiles: (id, path = '') => call('GET', `/runs/${enc(id)}/files?path=${enc(path)}`),
    fileUrl: (id, path) => `/api/runs/${enc(id)}/files?path=${enc(path)}`,
    async fileText(id, path) {
      const r = await fetch(this.fileUrl(id, path));
      if (!r.ok) throw new Error(`${r.status}: ${path}`);
      return r.text();
    },
    stream: id => new EventSource(`/api/runs/${enc(id)}/stream`),
  };
})();
