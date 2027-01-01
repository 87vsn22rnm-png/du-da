/* Where the ledger is kept on this device.
   localStorage holds the ledger itself under the keys the first version used; IndexedDB holds a second copy and the safety copies made before risky steps.
   All sites of one github.io account share one storage, so a TEST address gets keys of its own. */
(function (root) {
'use strict';
const TEST = /\/[^/]*test[^/]*\//i.test(root.location.pathname), CH = TEST ? 'test-' : '';
const ls = {
  raw(k) { return localStorage.getItem(CH + k); },
  put(k, s) { localStorage.setItem(CH + k, s); if (localStorage.getItem(CH + k) !== s) throw new Error('not kept'); },
  get(k) { try { return JSON.parse(ls.raw(k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(CH + k) : localStorage.setItem(CH + k, JSON.stringify(v)); return true; } catch { return false; } },
  key: k => CH + k,
  used() { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + localStorage.getItem(k).length; } } catch {} return n; },
};
const wait = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let opening = null;
const open = () => opening ||= new Promise((ok, no) => {
  const r = indexedDB.open(CH + 'so-thu-chi', 1), t = setTimeout(() => no(new Error('slow')), 4000);
  r.onupgradeneeded = () => { r.result.createObjectStore('copy'); r.result.createObjectStore('snap', {keyPath: 'at'}); };
  r.onsuccess = () => { clearTimeout(t); r.result.onversionchange = () => { r.result.close(); opening = null; }; ok(r.result); };
  r.onerror = () => { clearTimeout(t); no(r.error); };
}).catch(e => { opening = null; throw e; });
/* resolves only when the browser says the write is complete */
const tx = async (store, mode, f) => { const db = await open(), t = db.transaction(store, mode), done = new Promise((ok, no) => { t.oncomplete = ok; t.onabort = t.onerror = () => no(t.error || new Error('abort')); }); done.catch(() => {}); /* when f fails first, its error is the one passed on */ const v = await f(t.objectStore(store)); await done; return v; };
const KEEP = 12;
const box = {
  copy: (who, docs) => tx('copy', 'readwrite', s => wait(s.put({at: Date.now(), docs}, who))),
  getCopy: who => tx('copy', 'readonly', s => wait(s.get(who))),
  /* a safety copy; why: 'update' | 'day' | 'restore' | 'import' | 'broken' */
  /* resolves with its time only after the copy has been read back and is the same; more: what else to keep beside the ledger */
  async snap(who, docs, why, n, more = {}) {
    /* the time is the key: two copies made in one moment must not replace each other */
    const at = await tx('snap', 'readwrite', async s => { const used = new Set(await wait(s.getAllKeys())); let at = Date.now(); while (used.has(at)) at++; await wait(s.put({...more, at, who, why, n, docs})); return at; });
    const kept = await tx('snap', 'readonly', s => wait(s.get(at))); if (!kept || JSON.stringify(kept.docs) !== JSON.stringify(docs)) throw new Error('not kept');
    /* the newest copy from before an update outlives the daily ones; failing to tidy up is no failure to keep */
    try { const l = await box.snaps(who), up = l.find(x => x.why === 'update'), old = l.slice(KEEP).filter(x => x !== up); if (old.length) await tx('snap', 'readwrite', s => Promise.all(old.map(x => wait(s.delete(x.at))))); } catch {}
    return at;
  },
  snaps: async who => (await tx('snap', 'readonly', s => wait(s.getAll()))).filter(x => x.who === who).sort((a, b) => b.at - a.at),
  async clear(who) { const l = await box.snaps(who); await tx('snap', 'readwrite', s => Promise.all(l.map(x => wait(s.delete(x.at))))); await tx('copy', 'readwrite', s => wait(s.delete(who))); },
};
root.Store = {TEST, ls, box};
})(self);
