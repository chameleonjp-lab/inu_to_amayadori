// A new play is the one confirmed start of the main story. Never block the reader.
(() => {
  'use strict';
  if (location.origin !== 'https://chameleonjp.com' ||
      !/^\/inu_to_amayadori\/(?:index\.html)?$/.test(location.pathname)) return;
  const slug = 'inu_to_amayadori';
  const prefix = slug + ':pending-start:1:';
  const pending = new Map();
  let running = false, retry, attempts = 0, receiver;
  function recover() {
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith(prefix)) continue;
        const id = key.slice(prefix.length);
        const startedAt = Number(localStorage.getItem(key));
        if (/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
            && Number.isSafeInteger(startedAt) && startedAt > 0) pending.set(id, startedAt);
      }
    } catch { /* Private mode may allow only an in-memory queue. */ }
  }
  async function deliver() {
    if (running || !pending.size || navigator.onLine === false) return;
    running = true;
    clearTimeout(retry);
    try {
      if (!receiver) {
        const path = '/chameleonjp_lab/play-start.js?v=amayadori1';
        receiver = (await import(attempts ? path + '&retry=' + attempts : path)).recordPlayStart;
      }
      for (const [id, startedAt] of pending) {
        // V1 batches matching starts and replays the original UUID on a lost reply.
        if (receiver(slug, {id, startedAt}) !== true) continue;
        pending.delete(id);
        try { localStorage.removeItem(prefix + id); } catch {}
      }
    } catch { /* Keep the same receipts for an online event or reload. */ }
    finally {
      running = false;
      if (pending.size) retry = setTimeout(deliver, 5000 * 2 ** Math.min(attempts++, 5));
      else attempts = 0;
    }
  }
  window.addEventListener('amayadori:start', () => {
    const id = globalThis.crypto?.randomUUID?.();
    if (!id) return;
    const time = Date.now();
    pending.set(id, time);
    try { localStorage.setItem(prefix + id, String(time)); } catch {}
    void deliver();
  });
  window.addEventListener('online', deliver);
  window.addEventListener('pageshow', () => { recover(); void deliver(); });
  recover();
  void deliver();
})();
