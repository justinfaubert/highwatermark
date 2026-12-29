// When the chart room runs from the repo (tools/chart-room/serve.py), the
// server marks the page with <meta name="hwm-local">. This file then gives
// app.js the same small db and sample interface it uses on claude.ai, backed
// by plain files in room/ and whatever model this computer can reach.
(function () {
  'use strict';
  const meta = document.querySelector('meta[name="hwm-local"]');
  if (!meta || !meta.content) return;
  const token = meta.content;
  async function api(path, opt = {}) {
    const r = await fetch('/api/' + path, { ...opt, headers: { 'X-HWM-Token': token, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) } });
    let body = null;
    try { body = await r.json(); } catch (e) { /* empty */ }
    if (!r.ok) { const e = new Error(body?.error || ('The room server answered ' + r.status)); e.status = r.status; throw e; }
    return body;
  }
  const subs = {}, seen = {}, idxSubs = [];
  const snap = items => ({ docs: items.map(it => ({ id: it.id, data: () => it.data })), metadata: { fromCache: false } });
  async function refresh(col) {
    const items = await api('items/' + col);
    (subs[col] || []).forEach(s => s.next(snap(items)));
  }
  function docRef(col, id) {
    const url = `items/${col}/${encodeURIComponent(id)}`;
    return {
      id,
      set: data => api(url, { method: 'PUT', body: JSON.stringify(data) }).then(() => refresh(col)),
      update: async patch => {
        const items = await api('items/' + col);
        const cur = items.find(x => x.id === id);
        await api(url, { method: 'PUT', body: JSON.stringify({ ...(cur ? cur.data : {}), ...patch }) });
        return refresh(col);
      },
      delete: () => api(url, { method: 'DELETE' }).then(() => refresh(col))
    };
  }
  const newId = col => ({ cards: 'c-', notes: 'n-', scenes: 's-' }[col] || 'x-') + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const db = {
    collection(col) {
      return {
        onSnapshot(next, err) {
          (subs[col] ||= []).push({ next, err });
          refresh(col).catch(e => err && err(e));
          return () => { subs[col] = (subs[col] || []).filter(s => s.next !== next); };
        },
        doc(id) { return docRef(col, id || newId(col)); }
      };
    },
    doc(path) { const i = path.indexOf('/'); return docRef(path.slice(0, i), path.slice(i + 1)); }
  };
  async function sample(prompt, { signal, onText } = {}) {
    const { id } = await api('ask', { method: 'POST', body: JSON.stringify({ prompt }) });
    let last = '';
    for (;;) {
      if (signal?.aborted) {
        await api(`ask/${id}/stop`, { method: 'POST', body: '{}' }).catch(() => {});
        const e = new Error('cancelled'); e.code = 'cancelled'; e.text = last; throw e;
      }
      const j = await api('ask/' + id);
      if (j.text !== last) { last = j.text; onText?.({ text: last }); }
      if (j.done) {
        if (j.error && !j.text) { const e = new Error(j.error); e.text = ''; throw e; }
        return { text: j.text, truncated: false };
      }
      await new Promise(r => setTimeout(r, 600));
    }
  }
  const L = {
    token, api, db, sample, status: null,
    onIndex: f => idxSubs.push(f),
    async refreshStatus() { L.status = await api('status'); return L.status; }
  };
  async function poll() {
    try {
      const v = await api('version');
      for (const col of Object.keys(subs)) {
        if (v.room[col] !== seen[col]) { const first = seen[col] === undefined; seen[col] = v.room[col]; if (!first) { await refresh(col); L.refreshStatus().catch(() => {}); } }
      }
      if (seen.__index !== undefined && v.index !== seen.__index) { L.refreshStatus().catch(() => {}); idxSubs.forEach(f => f(v)); }
      seen.__index = v.index;
      L.offline = false;
    } catch (e) { L.offline = true; }
    setTimeout(poll, L.offline ? 5000 : 2000);
  }
  window.HWMLocal = L;
  L.ready = L.refreshStatus().catch(() => null).then(() => { poll(); return L; });
})();
