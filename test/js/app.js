const {html, render, useEffect, useLayoutEffect, useRef, useState} = htmPreact;
const VER = '2.15.2', NAME = 'Dư Dả', SLOGAN = 'Hiểu tiền. Sống dư dả.', FILE = 'du-da';
const root = document.getElementById('app');

/* ---------- dates (always local) and money ---------- */
const {MAX, iso, toD, addD, days, addM, p2, dim, month, plain, isObj, merge, applyOps, diffDocs, entries, at, nest, clash, advance} = Core;
const {ls, box, TEST} = Store;
const today = () => iso(new Date());
const WD = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const dm = s => { const [y, m, d] = s.split('-').map(Number); return `${d}/${m}` + (y === new Date().getFullYear() ? '' : `/${y}`); };
const dLabel = s => { const n = days(s, today()); return n === 0 ? 'Hôm nay' : n === 1 ? 'Hôm qua' : n === -1 ? 'Ngày mai' : `${WD[toD(s).getDay()]}, ${dm(s)}`; };
const dueText = s => { const n = days(today(), s); return n < 0 ? `Quá hạn ${-n} ngày` : n === 0 ? 'Đến hạn hôm nay' : n === 1 ? 'Đến hạn ngày mai' : n < 15 ? `Còn ${n} ngày` : `Hạn\u00a0${dm(s)}`; };

/* A "month" may start on any day (cfg.set.start). It is named after the calendar month that holds most of it. */
const range = ym => { const s = D.start, b = s > 15 ? addM(ym, -1) : ym; return [`${b}-${p2(s)}`, addD(`${addM(b, 1)}-${p2(s)}`, -1)]; };
const periodOf = d => { const ym = d.slice(0, 7), day = +d.slice(8), s = D.start; return s > 15 ? (day >= s ? addM(ym, 1) : ym) : (day >= s ? ym : addM(ym, -1)); };
const cur = () => periodOf(today());
const perName = ym => `Tháng ${+ym.slice(5)}/${ym.slice(0, 4)}`;

/* Privacy: with the eye closed every amount on screen is dots (S.eye 'net': only the total of everything owned). What is being typed stays readable, and files are written with the real numbers, inside bare(). Nothing stored changes. */
const DOTS = '•••••';
let open0 = 0;
const hid = () => S.hide && S.eye !== 'net' && !open0, bare = f => { open0++; try { return f(); } finally { open0--; } };
const raw = n => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+$)/g, '.');
const nf = n => hid() ? DOTS : raw(n);
const sg = n => hid() ? DOTS : (n < 0 ? '−' : '') + raw(n);
const num = sg;
const vnd = n => num(n) + '\u00a0đ';
const brief = n => { if (hid()) return DOTS; const f = x => String(Math.round(x * 10) / 10).replace('.', ','), a = Math.abs(n); return a >= 1e9 ? f(n / 1e9) + ' tỷ' : a >= 1e6 ? f(n / 1e6) + ' tr' : a >= 1e3 ? f(n / 1e3) + 'k' : String(n); };
const words = n => { const a = [[1e9, 'tỷ'], [1e6, 'triệu'], [1e3, 'nghìn']], o = []; for (const [v, t] of a) { const q = Math.floor(n / v); if (q) o.push(`${raw(q)} ${t}`); n %= v; } if (n) o.push(n); return o.join(' ') + ' đồng'; };
const fit = (s, rem, gap = 44) => `font-size:min(${rem}rem,calc((100vw - ${gap}px)/${(s.length * .59).toFixed(1)}))`;
const Fig = ({n, two, h}) => html`<p class="n" style=${`font-size:min(${two ? 1.35 : 1.75}rem,calc((${two ? '50vw - 60px' : '100vw - 74px'})/${((num(n).length + (two ? 0 : 2)) * .6).toFixed(1)}))`}>${h ? DOTS + ' đ' : two ? num(n) : vnd(n)}</p>`;
const half = s => `font-size:min(1.22rem,calc((50vw - 54px)/${(s.length * .6).toFixed(1)}))`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- built-in categories and wallet kinds; edits and additions live in cfg.cats ---------- */
const CATS = {
  an: {k: 'e', n: 'Ăn uống', i: 'bowl-steam', c: 1}, cho: {k: 'e', n: 'Đi chợ', i: 'basket', c: 2}, cf: {k: 'e', n: 'Cà phê', i: 'coffee', c: 5}, xe: {k: 'e', n: 'Đi lại', i: 'moped', c: 4},
  nha: {k: 'e', n: 'Nhà cửa', i: 'house', c: 0}, dien: {k: 'e', n: 'Điện nước', i: 'lightning', c: 5}, mang: {k: 'e', n: 'Mạng, ĐT', i: 'wifi-high', c: 4}, con: {k: 'e', n: 'Con cái', i: 'student', c: 3},
  khoe: {k: 'e', n: 'Sức khỏe', i: 'heartbeat', c: 3}, mua: {k: 'e', n: 'Mua sắm', i: 'shopping-bag', c: 0}, hh: {k: 'e', n: 'Hiếu hỉ', i: 'envelope-simple', c: 1}, gd: {k: 'e', n: 'Gia đình', i: 'users-three', c: 2},
  vui: {k: 'e', n: 'Giải trí', i: 'ticket', c: 4}, gop: {k: 'e', n: 'Trả góp', i: 'credit-card', c: 1}, bh: {k: 'e', n: 'Bảo hiểm', i: 'shield-check', c: 2}, khac: {k: 'e', n: 'Chi khác', i: 'dots-three-outline', c: 5},
  laivay: {k: 'e', n: 'Lãi vay', i: 'bank', c: 0, x: true},
  luong: {k: 'i', n: 'Lương', i: 'briefcase', c: 0}, thuong: {k: 'i', n: 'Thưởng', i: 'trophy', c: 5}, free: {k: 'i', n: 'Freelance, dịch thuật', i: 'book-open', c: 3}, them: {k: 'i', n: 'Thu nhập phụ', i: 'clock', c: 4}, ban: {k: 'i', n: 'Bán hàng', i: 'storefront', c: 1},
  lai: {k: 'i', n: 'Tiền lãi', i: 'chart-line-up', c: 2}, tang: {k: 'i', n: 'Được tặng', i: 'gift', c: 3}, hoan: {k: 'i', n: 'Hoàn tiền', i: 'arrow-u-up-left', c: 0}, tkhac: {k: 'i', n: 'Thu khác', i: 'dots-three-outline', c: 5},
};
Object.values(CATS).forEach((c, i) => c.s = i + 1);
const ICONS = 'bowl-steam coffee beer-stein cake basket shopping-bag t-shirt gift envelope-simple moped car gas-pump airplane-tilt house wrench potted-plant lightning drop wifi-high device-mobile student book-open baby users-three hand-heart paw-print heartbeat first-aid-kit pill tooth barbell soccer-ball scissors ticket game-controller music-notes credit-card shield-check bank briefcase trophy clock storefront chart-line-up money-wavy dots-three-outline'.split(' ');
const WT = {cash: ['Tiền mặt', 'money-wavy', 2], bank: ['Tài khoản ngân hàng', 'bank', 4], app: ['Ví điện tử', 'device-mobile', 3], credit: ['Thẻ tín dụng', 'credit-card', 1]};
const DEF_W = {tm: {n: 'Tiền mặt', t: 'cash', o: 0, s: 1}, nh: {n: 'Ngân hàng', t: 'bank', o: 0, s: 2}};
const FREQ = {m: 'Hằng tháng', w: 'Hằng tuần', y: 'Hằng năm'};

/* ---------- ledger storage ----------
   One private collection per person, data/users/<id>: a "cfg" document (wallets, cats, bud, rec, debts, set) and one document per calendar month, "t2026-12" = {tx:{<id>:{…}}}.
   Every edit is a small patch merged by key, so two devices never overwrite each other; null marks something deleted.
   Transaction: k e|i|t|x (chi, thu, chuyển ví, vay nợ), a amount, c category, w wallet, to target wallet, d date, n note, s saved-at, b debt id, o +1|-1 direction for x. */
const L = {mode: 'wait', docs: {}, raw: null, pend: {}, fly: {}, orig: {}, conf: [], busy: {}, db: null, base: '', fail: '', err: '', tries: 0, fresh: false, timer: 0, copied: 0, copyFail: false, guard: null, bare: false};
const over = (...m) => { const o = {}; for (const id of new Set(m.flatMap(Object.keys))) o[id] = m.reduce((a, x) => merge(a, x[id]), undefined); return o; };
const live = () => over(L.docs, L.fly, L.pend);
const who = () => L.base || 'may';
const waiting = () => { const o = over(L.fly, L.pend); return Object.values(o).reduce((n, p) => n + entries(p).length, 0); };
const MSG = {
  full: 'Bộ nhớ máy đã đầy, chưa lưu được. Sao lưu rồi giải phóng bớt bộ nhớ.', disk: 'Máy không cho lưu, thay đổi này chưa được ghi.',
  other: 'Sổ vừa được sửa ở cửa sổ khác. App đã tải bản mới, xem lại rồi bấm lần nữa.', wait: 'Sổ chưa mở xong, đợi một chút rồi bấm lại.', guard: 'App đang giữ lại bản sổ cũ trước khi dùng phiên bản mới. Đợi vài giây rồi bấm lại.',
};
const no = m => { L.err = m; return false; };
const why = e => /quota|exceed/i.test(`${e?.name} ${e?.message}`) || e?.code === 22 ? 'full' : 'disk';

/* Every change to the ledger goes through here: ops is a list of [document, patch] that belong together.
   All of them are kept on the device in one write, or none is: on failure nothing on screen changes, L.err says why, and the result is false. */
function commit(ops) {
  L.err = '';
  if (S.demo) { S.demo = applyOps(S.demo, ops); change(); return true; }
  if (L.mode === 'local') {
    if (L.guard) return no(MSG.guard);
    let raw; try { raw = ls.raw('sotc-may'); } catch { return no(MSG.disk); }
    if (raw !== L.raw) { reload(raw); return no(MSG.other); }
    const docs = applyOps(L.docs, ops), str = JSON.stringify(docs);
    try { ls.put('sotc-may', str); } catch (e) { const w = why(e); try { if (ls.raw('sotc-may') !== L.raw) L.raw === null ? ls.set('sotc-may', null) : ls.put('sotc-may', L.raw); } catch {} return no(MSG[w]); }
    L.docs = docs; L.raw = str; L.fail = ''; change(); mirror(); return true;
  }
  if (L.mode !== 'cloud') return no(MSG.wait);
  /* cloud: first into the queue on this device, then sent; the queue remembers how each entry looked before */
  const seen = over(L.docs, L.fly), orig = {...L.orig}, pend = applyOps(L.pend, ops);
  for (const [id, p] of ops) for (const e of entries(p)) { const k = id + '/' + e.join('/'); if (!(k in orig)) orig[k] = at(seen[id], e) ?? null; }
  const e = saveQueue(pend, orig); if (e) { saveQueue(L.pend, L.orig); return no(MSG[e]); }
  L.pend = pend; L.orig = orig; change(); mirror(); for (const id of new Set(ops.map(o => o[0]))) flush(id); return true;
}
const reload = raw => { let d; try { d = raw == null ? {} : JSON.parse(raw); } catch { return; } L.docs = isObj(d) ? d : {}; L.raw = raw; change(); };
function saveQueue(pend, orig) {
  const o = over(L.fly, pend), some = Object.keys(o).length;
  try { if (some) { ls.put('sotc-goc-' + L.base, JSON.stringify(orig)); ls.put('sotc-cho-' + L.base, JSON.stringify(o)); } else { ls.set('sotc-cho-' + L.base, null); ls.set('sotc-goc-' + L.base, null); } return ''; } catch (e) { return why(e); }
}
/* second copy in IndexedDB, and one safety copy a day */
let mT = 0;
function mirror() {
  clearTimeout(mT);
  mT = setTimeout(async () => {
    const docs = live(), n = Core.countTx(docs);
    try { await box.copy(who(), docs); L.copied = Date.now(); L.copyFail = false; const last = (await box.snaps(who())).find(s => s.why === 'day'); if (Core.hasData(docs) && (!last || iso(new Date(last.at)) !== today())) await box.snap(who(), docs, 'day', n); } catch { L.copyFail = true; }
    if (top()?.t === 'health') paint();
  }, 250);
}

async function send(id, p) {
  const ref = L.db.doc(`${L.base}/${id}`), s = await ref.get(), now = s.exists ? s.data() : {}, put = {}; let go = false;
  /* an entry someone else changed since is not sent: both versions are kept for the person to choose */
  for (const e of entries(p)) {
    const k = id + '/' + e.join('/'), mine = at(p, e);
    if (k in L.orig && clash(mine, L.orig[k], at(now, e) ?? null)) L.conf = [...L.conf.filter(c => c.k !== k), {k, id, e, mine, base: L.orig[k], at: Date.now()}];
    else { Object.assign(put, merge(put, nest(e, mine))); go = true; }
  }
  if (L.conf.length) ls.put('sotc-xd-' + L.base, JSON.stringify(L.conf));
  if (!go) return now;
  if (!s.exists) await ref.set(put); else await ref.update(put);
  return merge(now, put);
}
async function flush(id) {
  if (!L.db || L.busy[id] || !L.pend[id]) return;
  L.busy[id] = true;
  const p = L.fly[id] = L.pend[id]; delete L.pend[id];
  let ok = false;
  try {
    const now = await send(id, p); ok = true; L.docs = {...L.docs, [id]: now}; L.tries = 0; L.fail = '';
    for (const e of entries(p)) { const k = id + '/' + e.join('/'); if (at(L.pend[id], e) === undefined) delete L.orig[k]; else L.orig[k] = at(now, e) ?? null; }
  } catch (e) {
    /* whatever went wrong, the entries go back to the queue and stay on this device */
    L.pend[id] = merge(p, L.pend[id]);
    const c = String(e?.code || '');
    L.fail = c === 'invalid_argument' || /permission|denied|forbidden/.test(c) ? 'perm' : c === 'quota_exceeded' ? 'full' : /revoked|not_granted|capability/.test(c) ? 'lost' : 'net';
    if (L.fail === 'net') { clearTimeout(L.timer); L.timer = setTimeout(flushAll, Math.min(30000, 2000 * 2 ** L.tries++)); }
  }
  delete L.fly[id]; L.busy[id] = false; if (saveQueue(L.pend, L.orig)) L.fail = 'queue'; change();
  if (ok) flush(id);
}
const flushAll = () => Object.keys(L.pend).forEach(flush);
/* keep = 'mine' sends this device's version again, 'theirs' drops it */
function settle(c, keep) {
  const now = at(live()[c.id], c.e) ?? null, rest = L.conf.filter(x => x !== c);
  if (keep === 'mine') { delete L.orig[c.k]; if (!commit([[c.id, nest(c.e, isObj(c.mine) && !isObj(now) ? merge(c.base, c.mine) : c.mine)]])) return say(L.err); }
  L.conf = rest; ls.set('sotc-xd-' + L.base, rest.length ? rest : null); paint();
}
addEventListener('online', flushAll);
addEventListener('storage', e => { if (L.mode === 'local' && (e.key === ls.key('sotc-may') || e.key === null)) { let raw = null; try { raw = ls.raw('sotc-may'); } catch {} if (raw !== L.raw) reload(raw); } });

/* The place a server can be plugged in later. connect() gives null (keep everything on this device) or {db, me}:
   db.doc(path) -> {get(), set(o), update(patch), delete()}, db.collection(path).onSnapshot(ok, fail), me = the person's id. See README. */
async function connect() {
  if (!window.claude?.use) return null;
  try { const [db, u] = await Promise.all([claude.use('db'), claude.use('user')]), me = u ? await u.id() : null; return db && me ? {db, me} : null; } catch { return null; }
}
async function boot() {
  const slow = setTimeout(() => { if (L.mode === 'wait') set({slow: true}); }, 10000);
  const c = await connect();
  if (!c) { clearTimeout(slow); S.slow = false; return openLocal(); }
  L.db = c.db; L.base = 'data/users/' + c.me; L.pend = ls.get('sotc-cho-' + L.base) || {}; L.orig = ls.get('sotc-goc-' + L.base) || {}; L.conf = ls.get('sotc-xd-' + L.base) || [];
  L.db.collection(L.base).onSnapshot(s => {
    const o = {}; for (const x of s.docs) o[x.id] = x.data();
    L.docs = o;
    if (!s.metadata.fromCache || s.docs.length) { clearTimeout(slow); L.mode = 'cloud'; S.slow = false; }
    if (!s.metadata.fromCache && !L.fresh) { L.fresh = true; flushAll(); }
    change(); if (L.fresh) mirror();
  }, () => { clearTimeout(slow); L.fail = 'lost'; if (L.mode === 'wait') L.mode = 'down'; change(); });
}
/* The ledger as it was before this version writes to it for the first time. Nothing is written until the copy is made and read back (commit checks L.guard).
   The version is noted only after that. When no copy can be made the person is told, and the next start tries again. */
async function keepOld(docs) {
  L.bare = false;
  try { if (Core.hasData(docs)) await box.snap('may', docs, 'update', Core.countTx(docs), {pref: ls.get('sotc-xem')}); if (!ls.set('sotc-ver', VER)) throw new Error('not noted'); } catch { L.bare = L.copyFail = true; }
}
/* A ledger that cannot be read is never treated as an empty one. */
async function openLocal() {
  let raw = null, docs = null;
  try { raw = ls.raw('sotc-may'); } catch { L.fail = 'disk'; }
  if (raw !== null) try { docs = JSON.parse(raw); if (!isObj(docs)) docs = null; } catch {}
  if (docs) {
    L.docs = docs; L.raw = raw; L.mode = 'local'; if (ls.get('sotc-ver') !== VER) L.guard = keepOld(docs); change(); await L.guard; L.guard = null; if (L.bare) change();
    return mirror();
  }
  let copy = null; try { copy = await box.getCopy('may'); } catch {}
  if (raw === null && !(copy && Core.hasData(copy.docs))) { L.docs = {}; L.raw = null; L.mode = 'local'; return change(); }
  L.raw = raw; L.copy = copy; L.mode = 'broken'; change();
}
/* One window at a time. What another window has just written to localStorage arrives a few ms late, so wait a moment before trusting what is read. */
const alone = f => navigator.locks?.request ? navigator.locks.request(ls.key('sotc-may'), f) : f();
const calm = () => new Promise(ok => setTimeout(ok, 150));
/* Puts a whole ledger in place of the present one, after a safety copy of the present one. Returns '' or what went wrong. */
async function replaceAll(docs, reason) {
  if (S.demo) S.demo = null;
  await L.guard;
  /* was: the ledger the safety copy is made of. If it is no longer the one there when the copy is done, another window wrote in between, and nothing is replaced */
  const now = live(), was = JSON.stringify(now), seen = L.raw;
  return alone(() => swapIn(docs, reason, now, was, seen));
}
async function swapIn(docs, reason, now, was, seen) {
  const n = Core.countTx(now), moved = () => JSON.stringify(live()) !== was;
  if (L.mode === 'broken') { if (L.raw) try { await box.snap('may', {raw: L.raw}, 'broken', 0); } catch {} }
  else if (Object.keys(now).length) try { await box.snap(who(), now, reason, n); } catch { if (Date.now() - (ls.get('sotc-luu') || 0) > 36e5) return 'Chưa tạo được bản giữ lại của sổ hiện tại nên chưa thay. Bấm Sao lưu ngay trước, rồi thử lại.'; }
  await calm();
  if (moved()) return MSG.other;
  if (L.mode === 'cloud') return commit(diffDocs(live(), docs)) ? '' : L.err;
  let raw = null; try { raw = ls.raw('sotc-may'); } catch {}
  if (raw !== seen) { reload(raw); return MSG.other; }
  const str = JSON.stringify(docs);
  try { ls.put('sotc-may', str); } catch (e) { return MSG[why(e)]; }
  L.docs = docs; L.raw = str; L.mode = 'local'; L.fail = ''; change(); mirror(); return '';
}

/* ---------- screen state ---------- */
const pref = ls.get('sotc-xem') || {};
const S = {tab: 'home', ym: null, yr: null, rep: 'm', plan: 'bud', q: '', fk: '', fw: '', fc: '', fl: '', day: 0, more: 0, sheets: [], ob: {}, toast: null, hide: !!pref.hide, size: pref.size || 0, theme: pref.theme || '', demo: null, slow: false, eye: pref.eye || 'all'};
let D = {start: 1}, rev = 0;
let drawn = false, depth = 0; const from = [];
const paint = () => {
  if (D.day && D.day !== today()) { derive(); rev++; } /* past midnight, what was entered ahead for today counts */
  if (!drawn) { root.textContent = ''; drawn = true; }
  const n = S.sheets.length; if (n > depth) from[n - 1] = document.activeElement;
  render(html`<${App} />`, root);
  if (n > depth) root.querySelector('.sh')?.focus({preventScroll: true}); else if (n < depth && from[n]?.isConnected) from[n].focus({preventScroll: true});
  depth = n;
};
const set = p => { Object.assign(S, p); paint(); };
const change = () => { derive(); rev++; paint(); };
const top = () => S.sheets[S.sheets.length - 1];
const push = (t, f = {}) => { S.sheets = [...S.sheets, {t, f}]; S.toast = null; paint(); };
const pop = () => { S.sheets = S.sheets.slice(0, -1); paint(); };
const setF = p => { const s = top(); if (!s) return; const f = {...s.f, err: '', ...p}; if (f.okd && !okdFor(f)) f.okd = ''; S.sheets = [...S.sheets.slice(0, -1), {...s, f}]; paint(); };
const scr = {};
const go = (tab, p = {}) => { const m = root.querySelector('main'); if (m) scr[S.tab] = m.scrollTop; const same = tab === S.tab; set({tab, day: 0, more: 0, ...(tab !== 'book' && S.ym > cur() ? {ym: null} : {}), ...p}); const n = root.querySelector('main'); if (n) n.scrollTop = same || Object.keys(p).length ? 0 : scr[tab] || 0; };
let tT = 0;
const say = (msg, undo) => { clearTimeout(tT); set({toast: {msg, undo}}); tT = setTimeout(() => set({toast: null}), 6500); };
const savePref = () => ls.set('sotc-xem', {hide: S.hide, eye: S.eye, size: S.size, theme: S.theme});
const applyTheme = () => { const h = document.documentElement; S.theme ? h.dataset.theme = S.theme : delete h.dataset.theme; };
const applySize = () => { document.documentElement.style.fontSize = [17, 19, 21][S.size] + 'px'; };

/* ---------- everything the screens need, worked out from the documents ---------- */
const rows = m => Object.entries(m || {}).filter(([, v]) => v).map(([id, v]) => ({...v, id})).sort((a, b) => (a.s || 0) - (b.s || 0));
/* Gold prices and exchange rates: public files beside the app, rewritten through the day by a job on GitHub (tools/gold.mjs, tools/fx.mjs). Only the files are asked for; nothing about the ledger leaves the device.
   They are used for showing values and never written into the ledger by themselves. The last good ones are kept for offline use. */
const SRC = {gold: {file: 'data/gold.json', key: 'sotc-gv', read: Core.readGold, by: 'PNJ', say: 'PNJ mua vào'}, fx: {file: 'data/fx.json', key: 'sotc-tg', read: Core.readFx, by: 'VCB', say: 'Vietcombank bán ra'}};
for (const s of Object.values(SRC)) { s.v = null; s.last = 0; try { s.v = s.read(ls.get(s.key)); } catch {} }
const liveP = x => x.t === 'gold' ? Core.goldPrice(x, SRC.gold.v) : x.t === 'fx' ? Core.fxPrice(x, SRC.fx.v) : null, liveDay = k => [iso(new Date(SRC[k].v.at)), today()].sort()[0], follows = k => !!D.assets?.some(x => x.t === k && x.m);
async function getPrice(k, force) {
  const s = SRC[k]; if (!force && (Date.now() - s.last < 6e5 || !(follows(k) || (k === 'fx' && (D.debts?.some(d => d.cu && d.left) || D.tx?.slice(0, 50).some(t => t.cu)))))) return true; if (s.busy) return s.busy;
  return s.busy = (async () => {
    let ok = false; try { const r = await fetch(s.file, {cache: 'no-cache', credentials: 'omit', signal: AbortSignal.timeout(15000)}); if (!r.ok) throw 0; const o = await r.json(), v = s.read(o); if (!s.v || v.at >= s.v.at) { s.v = v; ls.set(s.key, o); } s.last = Date.now(); ok = true; } catch {}
    s.busy = null; change(); return ok;
  })();
}
const getPrices = () => Object.keys(SRC).forEach(k => getPrice(k));
function derive() {
  const src = S.demo || live(), c = src.cfg || {}, start = c.set?.start || 1;
  D = {start, cfg: c, started: !!c.started};
  if (c.set?.size != null && c.set.size !== S.size && !S.demo) { S.size = c.set.size; savePref(); }
  /* savings wallets of versions before 2.11 are shown as ordinary accounts; the ledger keeps them as they were */
  D.wal = rows(c.wallets || DEF_W).map(w => w.t === 'saving' ? {...w, t: 'bank'} : w); D.cats = {};
  for (const id of new Set([...Object.keys(CATS), ...Object.keys(c.cats || {})])) { const v = c.cats?.[id]; if (v !== null) D.cats[id] = {...CATS[id], ...v, id}; }
  D.tx = [];
  for (const k in src) if (/^t\d{4}-\d\d$/.test(k)) for (const [id, v] of Object.entries(src[k]?.tx || {})) if (Core.usable(v)) D.tx.push({...v, id});
  D.tx.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.s || 0) - (a.s || 0));
  /* now: up to today. later: entered ahead. Balances, totals, budgets, jars and reports are worked out from `now` alone. */
  const T = D.day = today(); Object.assign(D, Core.sides(D.tx, T));
  D.bal = Core.balances(D.wal, D.now); D.per = {}; D.plan = {}; D.used = {}; D.paid = {}; D.trades = {};
  for (const t of D.tx) {
    ((t.d > T ? D.plan : D.per)[periodOf(t.d)] ||= []).push(t);
    if (t.w) D.used[t.w] = 1; if (t.to) D.used[t.to] = 1; if (t.c) D.used[t.c] = 1;
    if (t.k === 'x' && !(t.v && t.d > T)) ((t.v ? D.trades : D.paid)[t.v || t.b] ||= []).push(t);
  }
  D.cash = D.wal; D.neg = D.wal.filter(w => !w.x && w.t !== 'credit' && !w.ng && D.bal[w.id] < 0);
  D.total = D.wal.reduce((s, w) => s + (w.x ? 0 : D.bal[w.id]), 0);
  D.bud = {all: c.bud?.all || 0, c: Object.fromEntries(Object.entries(c.bud?.c || {}).filter(([, v]) => v))};
  D.rec = rows(c.rec).sort((a, b) => a.next < b.next ? -1 : 1);
  D.debts = rows(c.debts).map(d => { const pay = (D.paid[d.id] || []).filter(t => t.o === (d.dir === 'lend' ? 1 : -1)); const got = pay.reduce((s, t) => s + t.a, 0); const left = Math.max(0, d.a - got), c = d.cu && left ? pay.every(t => t.cu === d.cu && fxOf(t)) ? r2(d.ca - pay.reduce((s, t) => s + t.ca, 0)) : 0 : 0; const was = pay.filter(t => t.d <= T), l = D.paid[d.id] || [], p = Core.principal(d, l), own = Math.max(0, p.raw(T)), fx = isFx(d, l), q = fx && Core.principal(d, l, 'ca'), cn = q ? Math.max(0, q.raw(T)) : 0;
    /* odd: a day when nothing is owed in the currency but some dong is left. Versions before 2.14.4 left that when a repayment was moved to another day */
    const odd = !!q && q.days.some(x => Math.abs(q.raw(x)) < .005 && p.raw(x) !== 0);
    /* own, cn, done: owed today and paid so far. left, cl, got: after everything entered ahead. need: still open on the due day; slip: the first repayment entered for after it */
    /* loose: lent after the due day, so without one. bare: has no day of its own */
    const by = d.due && d.due > T ? d.due : T; return {...d, pay, got, left, own, start: p.start, last: p.last, bare: p.bare, loose: d.due ? Math.max(0, left - p.due('9999-12-31')) : 0, done: was.reduce((s, t) => s + t.a, 0), odd, cn: fx ? cn : d.cu ? r2(own * d.ca / d.a) : 0, need: d.due ? p.due(by) : own, slip: d.due && pay.map(t => t.d).filter(x => x > by).sort()[0] || '', cl: c > 0 ? c : d.cu ? r2(left * d.ca / d.a) : 0}; });
  const held = rows(c.assets).map(x => { const g = liveP(x), y = g ? {...x, p0: x.p, d0: x.d, p: g, d: liveDay(x.t), live: 1} : x, z = Core.holding(y, D.trades[x.id] || []); return {...z, v: Core.assetValue(z)}; }); D.assets = held.filter(x => !x.gone); D.gone = held.filter(x => x.gone); D.worth = Core.worth(D.wal, D.bal, owed('lend'), owed('borrow'), D.assets.reduce((s, x) => s + x.v, 0));
  D.trips = rows(c.trips).sort((a, b) => a.from < b.from ? 1 : -1); D.trip = D.trips.find(onTrip);
  D.jar = Core.jars(c.jars, D.now, {today: today(), inMonth: d => periodOf(d) === cur(), trips: Object.fromEntries(D.trips.filter(t => t.j).map(t => [t.n, t.j]))});
  D.lab = new Map(); for (const t of D.tx) if (t.l) { const o = D.lab.get(t.l) || D.lab.set(t.l, {n: t.l, l: []}).get(t.l); o.l.push(t); }
  D.cards = D.wal.filter(w => w.t === 'credit' && !w.x).map(w => {
    /* plan: payments entered ahead. What they cover by the due day is no longer coming up; what is late stays late until it is paid */
    const k = {...w, ...Core.card(w, D.now, T)}, plan = D.later.filter(t => t.k === 't' && t.to === w.id).sort((a, b) => a.d < b.d ? -1 : 1), sum = f => D.later.reduce((s, t) => s + (f(t) ? Math.max(0, Core.flow(t, id => id === w.id)) : 0), 0), all = sum(t => t.k === 't' || (k.due && t.d <= k.due));
    /* rest: what a payment made now still has to cover, after every payment entered ahead */
    const ids = f => new Set(D.wal.filter(f).map(w => w.id)), dues = Core.cardDue(k, D.later, ids(Core.spendable), T, ids(w => w.t === 'credit' && !w.x));
    /* dues: each statement with what is entered ahead for it, by the forecast's own rule */
    return {...k, plan, all, dues, rest: Math.max(0, (k.bill || k.debt) - all), soon: dues.reduce((s, x) => s + (x.d >= T ? x.a : 0), 0)};
  });
  D.can = null; applySize();
}
const cat = id => D.cats[id] || {n: 'Danh mục đã xóa', i: 'dots-three-outline', c: 5};
const wal = id => D.wal.find(w => w.id === id);
const wName = id => wal(id)?.n || (id ? 'Ví đã xóa' : 'Không tính vào ví');
const wIcon = w => WT[w?.t] || WT.cash;
const total = Core.totals;
const byCat = (l, k) => { const m = {}; for (const t of l) if (t.k === k) m[t.c] = (m[t.c] || 0) + t.a; return Object.entries(m).sort((a, b) => b[1] - a[1]); };
/* listOf: what has happened in a month; planOf: what is entered ahead for it */
const listOf = ym => D.per[ym] || [], planOf = ym => D.plan[ym] || [], past = l => l.filter(t => t.d <= D.day), coming = l => l.filter(t => t.d > D.day);
const catList = k => Object.values(D.cats).filter(c => c.k === k && !c.x).sort((a, b) => (a.s || 99) - (b.s || 99));
const lastW = k => { const t = D.tx.filter(t => t.k === k && wal(t.w) && !wal(t.w).x).sort((a, b) => (b.s || 0) - (a.s || 0))[0]; return t?.w || D.cash.find(w => !w.x)?.id || ''; };
const loanW = d => { const t = d && (D.paid[d.id] || []).find(t => wal(t.w)); return t ? t.w : (D.cash.find(w => w.t === 'bank' && !w.x)?.id || lastW('e')); };
/* what is often recorded, with what is usual around this time of day first (only entries written on their own day tell the hour) */
const near = t => { if (!t.s) return false; const d = new Date(t.s); if (iso(d) !== t.d) return false; const h = Math.abs(d.getHours() * 60 + d.getMinutes() - (n => n.getHours() * 60 + n.getMinutes())(new Date())); return Math.min(h, 1440 - h) <= 90; };
const often = (k, cu = '') => { const m = {}, from = addD(today(), -120); for (const t of D.tx) { if (t.d < from) break; if (t.k !== k || (t.cu || '') !== cu || (cu && !fxOf(t)) || !D.cats[t.c] || D.cats[t.c].x) continue; const x = m[`${t.c}|${t.n}|${cu ? t.ca : t.a}`] ||= {n: 0, v: 0, t}; x.n++; x.v += near(t) ? 3 : 1; } return Object.values(m).filter(x => x.n > 1).sort((a, b) => b.v - a.v).slice(0, 8).map(x => x.t); };
/* The earlier period to compare with: its same first days while the current one is still running. */
const before = ym => { const p = addM(ym, -1), all = listOf(p); if (ym !== cur()) return {all, part: false}; const cut = addD(range(p)[0], days(range(ym)[0], today())); return cut >= range(p)[1] ? {all, part: false} : {all: all.filter(t => t.d <= cut), part: true}; };

/* ---------- transactions ---------- */
/* r = the recurring item and due day it was recorded for; g = the repayment an interest entry came with */
const F = ['k', 'a', 'c', 'w', 'to', 'd', 'n', 's', 'b', 'o', 'p', 'r', 'g', 'l', 'h', 'v', 'q', 'u', 'e', 'j', 'cu', 'ca', 'cr', 'nr', 'gd', 'gw']; /* r = recurring item:period it is the record of, nr = the one it only looks like; cu, ca, cr = paid in a foreign currency: which, how much, the rate used; a is always in đồng. l = label, h = the bill a split entry belongs to; a sold asset: v which, q how much, u unit, e its cost, j the price the app showed for one unit */
/* commit, close the sheet, tell; or keep the sheet open with the reason */
const done = (ops, msg, undo, close = pop) => { if (!commit(ops)) { top() ? setF({err: L.err}) : say(L.err); return false; } close?.(); if (msg) say(msg, undo); return true; };
const stale = old => { const t = at(S.demo || live(), [month(old.d), 'tx', old.id]); return !t || F.some(k => (t[k] ?? null) !== (old[k] ?? null)); };
/* The four loan movements. Teal = others owe me, brick = I owe; hand up = money out, hand down = money in. None of them counts as income or spending. */
const LM = {
  lend: {t: 'Cho vay', dir: 'lend', o: -1, i: 'hand-arrow-up', c: 0},
  collect: {t: 'Thu nợ', dir: 'lend', o: 1, pay: 1, i: 'hand-arrow-down', c: 0},
  borrow: {t: 'Đi vay', dir: 'borrow', o: 1, i: 'hand-arrow-down', c: 1},
  repay: {t: 'Trả nợ', dir: 'borrow', o: -1, pay: 1, i: 'hand-arrow-up', c: 1},
};
const SELL = {t: 'Bán tài sản', o: 1, i: 'money-wavy', c: 5}, BUY = {t: 'Mua tài sản', o: -1, i: 'money-wavy', c: 4}, kindOf = t => t.v ? t.o < 0 ? BUY : SELL : LM[modeOf(t)], gain = t => t.o > 0 && t.e ? t.a - t.e : null, traded = o => D.tx.filter(t => t.v && (!o || t.o === o));
const debt = id => D.debts.find(d => d.id === id);
const modeOf = t => { const d = debt(t.b), lend = d ? d.dir === 'lend' : t.o < 0; return lend ? (t.o < 0 ? 'lend' : 'collect') : (t.o > 0 ? 'borrow' : 'repay'); };
const owed = k => D.debts.reduce((s, d) => s + (d.dir === k ? d.own : 0), 0);
const sameDebt = (dir, who, cu) => who && D.debts.find(d => d.left && d.dir === dir && (d.cu || '') === (cu || '') && plain(d.who).trim() === plain(who).trim());
/* money in another currency: the book stays in đồng, the original amount is kept beside it */
const r2 = v => Math.round(v * 100) / 100, curR = (v, cu) => v.toLocaleString('vi-VN', {maximumFractionDigits: 2}) + '\u00a0' + cu, curF = (v, cu) => hid() ? `${DOTS}\u00a0${cu}` : curR(v, cu), rateOn = (cu, d) => Core.rateAt(SRC.fx.v, cu, d || today(), today()), rateOf = (cu, d) => rateOn(cu, d)?.p || 0, rateSay = (cu, d) => { const r = rateOn(cu, d); return !r ? '' : r.ym ? `VCB cuối tháng ${+r.ym.slice(5)}` : `VCB bán ra ${dm(r.on)}`; };
/* shown only while it still agrees with a, as an older version may have changed a alone */
const fxOf = t => t.cu && t.ca > 0 && t.cr > 0 && Math.abs(t.a - t.ca * t.cr) <= t.cr * .005 + 1 ? curF(t.ca, t.cu) : '';
const leftF = d => d.cu ? curF(d.cl, d.cu) : vnd(d.left), amtF = f => f.cu ? `${curF(f.ca, f.cu)} (${vnd(f.a)})` : vnd(f.a), fxNote = who => `Chênh lệch tỷ giá, ${who}`;
/* the entries of a debt, the field its repayments are checked in, and its course from day to day */
const isFx = (d, l) => d.cu && l.every(t => t.cu === d.cu && t.ca > 0), course = (d, l = D.paid[d.id] || []) => Core.principal(d, l, isFx(d, l) ? 'ca' : 'a');
/* fallback for a debt whose entries do not all carry the currency */
const fxRoom = (d, on) => { const l = D.paid[d.id] || []; if (!isFx(d, l)) return [d.left, d.cl]; const m = Core.principal(d, l, 'ca').low(on); return m.v > 0 && m.v < d.cl ? [Math.max(1, Core.principal(d, l).raw(m.d)), m.v] : [d.left, d.cl]; };
/* why a change to debt d0 is refused, or ''. d1: the debt after it, l: its entries after it, t: the entry being written, if it is a repayment */
function early(d0, d1, l, t) {
  const p = course(d1, l), day = Core.overpaid(d0 ? course(d0) : null, p); if (!day) return '';
  const lend = d1.dir === 'lend', verb = lend ? 'thu' : 'trả'; if (!t) return `Ngày ${dm(day)} đã ghi ${verb} nhiều hơn số vay tính đến lúc đó. Sửa hoặc xóa lần ${verb} trước.`;
  const q = course(d1, l.filter(x => x.id !== t.id)), has = Math.max(0, q.raw(t.d)), next = l.filter(x => x.o !== t.o && x.d > t.d).map(x => x.d).concat(q.bare && d1.d > t.d ? d1.d : []).sort()[0];
  return q.start > t.d ? `Ngày ${dm(t.d)} chưa còn nợ. Khoản vay này bắt đầu từ ngày ${dm(q.start)}, chọn ngày ${verb} từ ${dm(q.start)} trở đi.` : day > t.d ? `Ngày ${dm(day)} đã ghi ${verb} phần này rồi. Xem lại các lần ${verb} sau ngày ${dm(t.d)}.` : `Đến ngày ${dm(t.d)} chỉ còn nợ ${isFx(d1, l) ? curF(has, d1.cu) : vnd(has)}${next ? `. Phần còn lại vay từ ngày ${dm(next)}` : ''}.`;
}
/* the debt a new loan joins, unless it is kept apart */
const joins = f => { const M = LM[f.m]; if (M.pay || f.sep) return null; const d = f.mb && debt(f.mb); return d && d.left && d.dir === M.dir && (d.cu || '') === (f.cu || '') && plain(d.who).trim() === plain(f.who).trim() ? d : sameDebt(M.dir, f.who, f.cu) || null; };
/* A loan that joins an older debt shares its due day. late: it starts after that day; move: the day just chosen would change the older part too. Neither is decided without the person. */
const dueKey = (d, due) => [d.id, d.dir, d.cu || '', plain(d.who).trim(), d.due || '', due].join('|'); /* what a yes to a new due day was said to */
/* gone for good once anything it was about has changed, even if it is changed back */
const okdFor = f => { const d = f.k === 'x' && LM[f.m] && joins(f); return !!d && f.okd === dueKey(d, f.due); };
const dueClash = f => { const d = joins(f), on = f.d || today(); return !d ? null : f.due && f.due !== (d.due || '') ? d.last <= f.due && f.okd === dueKey(d, f.due) ? null : {k: 'move', d, last: d.last > f.due ? d.last : ''} : d.due && d.due < on ? {k: 'late', d} : null; };
/* a repayment f of debt d: a comes off the debt, over is the rest. A foreign debt comes off at the rate it was lent at, so over is the change in the rate and any interest */
const payOf = (f, d) => { const ca = d.cu ? Math.min(f.ca, d.cl) : 0, on = f.d || today(), l = D.paid[d.id] || [], x = d.cu && ca > 0 && isFx(d, l) && Core.fxCosts(d, [...l, {k: 'x', id: '', b: d.id, o: d.dir === 'lend' ? 1 : -1, d: on, a: 0, cu: d.cu, ca, s: Infinity}], on)?.get(''), [A, C] = d.cu && !x ? fxRoom(d, on) : [], a = !d.cu ? Math.min(f.a, d.left) : x || (f.ca >= d.cl ? d.left : Math.max(1, Math.min(d.left, Math.round(A * f.ca / C)))); return {a, ca, over: f.a - a, rate: d.cu && f.ca <= d.cl}; };
/* The gain or loss in the rate that goes with a repayment, p0 before and p1 after a change. The money that moved stays as it was, so what the debt no longer takes is gain or loss. [ops, undo] */
function regain(d, p0, p1) {
  const ops = [], undo = [], lend = d.dir === 'lend', sign = x => (x.k === 'i') === lend ? x.a : -x.a, l = interestOf(p0), over = p0.a + l.reduce((s, x) => s + sign(x), 0) - p1.a - l.slice(1).reduce((s, x) => s + sign(x), 0), up = lend === over > 0, k = up ? 'i' : 'e';
  const x = l[0], base = x?.k === k ? x : {...x, c: up ? 'lai' : lend ? 'khac' : 'laivay', n: x?.n && ![`Lãi từ ${d.who}`, `Lãi trả ${d.who}`].includes(x.n) ? x.n : fxNote(d.who)};
  if (over || x) relink(ops, undo, x, over ? {...base, id: x?.id || uid(), g: p1.id, s: x?.s || Date.now(), k, a: Math.abs(over), ...(x ? along(x, p0, p1) : {d: p1.d, w: p1.w})} : null);
  for (const y of l.slice(1)) relink(ops, undo, y, {...y, ...along(y, p0, p1)}); return [ops, undo];
}
/* After a change to debt d: d1 and l are the debt and its entries as they will be. Repayments from day `from` on are worked out again. but: the one being written, left to the caller. [ops, undo, how many] */
function recost(d1, l, from, but) {
  const ops = [], undo = [], m = d1.cu && isFx(d1, l) && Core.fxCosts(d1, l, from); let n = 0;
  if (m) for (const p of l) if (p.id !== but && m.has(p.id) && m.get(p.id) !== p.a) { const q = {...p, a: m.get(p.id), cr: m.get(p.id) / p.ca}, g = regain(d1, p, q); ops.push(putOp(q), ...g[0]); undo.push(putOp(p), ...g[1]); n++; }
  return [ops, undo, n];
}
const AGAIN = ' Gốc và chênh lệch tỷ giá đã tính lại theo ngày.';
const pack = (t, full) => Object.fromEntries(F.filter(k => full || (t[k] != null && t[k] !== '')).map(k => [k, t[k] ?? null]));
const title = t => {
  if (t.k === 'e' || t.k === 'i') return t.n || cat(t.c).n;
  if (t.k === 't') { const a = wal(t.w), b = wal(t.to); return t.n || 'Chuyển ví'; }
  if (t.v) return `${t.o < 0 ? 'Mua' : 'Bán'} ${t.p || 'tài sản'}`;
  const who = debt(t.b)?.who || t.p || t.n || 'người khác';
  return {lend: `Cho ${who} vay`, collect: `${who} trả nợ`, borrow: `Vay của ${who}`, repay: `Trả nợ ${who}`}[modeOf(t)];
};
const under = t => (fxOf(t) ? fxOf(t) + ' · ' : '') + (t.k === 't' ? `${wName(t.w)} → ${wName(t.to)}` : t.v ? (t.q ? `${qh(t.q)} ${t.u || ''} · ` : '') + (t.n ? t.n + ' · ' : '') + wName(t.w) : t.k === 'x' ? (t.p && t.n ? t.n + ' · ' : '') + wName(t.w) : (t.n && plain(t.n) !== plain(cat(t.c).n) ? cat(t.c).n + ' · ' : '') + wName(t.w)) + (t.l ? ' · ' + t.l : '');
/* a trip: while it is on, new income and spending start with its currency and its label. What belongs to it is what carries the label. */
const onTrip = t => !t.off && t.from <= today() && t.to >= today(), tripF = () => D.trip ? {l: D.trip.n, tp: 1, ...(D.trip.cu ? {cu: D.trip.cu, ca: 0, cr: rateOf(D.trip.cu), crm: 0} : {})} : {};
const openTx = (f = {}) => { const k = f.k || 'e'; push('tx', {...((k === 'e' || k === 'i') && !f.a && !f.rec ? tripF() : {}), k, a: 0, c: '', w: k === 'x' ? loanW(debt(f.b)) : lastW(k), to: '', d: '', n: '', m: 'lend', b: '', who: '', due: '', ...f}); };
/* loan entries saved by the first version keep the person's name in n; newer ones have it in p and a real note in n */
const editTx = t => t.v ? push('trade', {id: t.v, o: t.o, old: t, q: t.q ? qt(t.q) : '', a: t.a, p: Math.round(t.a / (t.q || 1)), by: 'a', w: t.w, d: t.d, n: t.n || ''}) : push('tx', {...t, n: t.k === 'x' && !t.p ? '' : t.n || '', p: t.k === 'x' ? t.p || t.n : null, m: t.k === 'x' ? modeOf(t) : null, ...(fxOf(t) ? {crm: 1} : {cu: '', ca: 0, cr: 0}), old: t});
const delOp = t => [month(t.d), {tx: {[t.id]: null}}], putOp = t => [month(t.d), {tx: {[t.id]: pack(t, true)}}];
const interestOf = t => D.tx.filter(x => Core.interest(x, t)), paidIn = x => x?.g && D.tx.find(t => Core.interest(x, t)); /* the repayment an entry goes with */
/* Whether interest x has a day, or a wallet, of its own. gd and gw are set when the person gives it one, as the two can come to be the same by chance. Older books have neither: there only a difference says so. */
const ownDay = (x, p) => !!x.gd || x.d !== p.d, sameWal = (x, y) => (x.w || '') === (y.w || ''), ownWal = (x, p) => !!x.gw || !sameWal(x, p); /* no wallet is kept as '' or as nothing */
/* Where interest x goes when its repayment p0 becomes p1: along, except for a day or wallet of its own. When the repayment comes to that same day or wallet it is marked, or the next change would take it along. */
const along = (x, p0, p1) => ({...(ownDay(x, p0) ? {d: x.d, gd: x.gd || x.d === p1.d && p0.d !== p1.d ? 1 : null} : {d: p1.d, gd: null}), ...(ownWal(x, p0) ? {w: x.w, gw: x.gw || sameWal(x, p1) && !sameWal(p0, p1) ? 1 : null} : {w: p1.w, gw: null})});
/* x before, y after, either may be missing. Written only if something changed */
const relink = (ops, undo, x, y) => { if (x && y && ['k', 'a', 'c', 'w', 'd', 'n', 'gd', 'gw'].every(q => (x[q] ?? '') === (y[q] ?? ''))) return; const far = x && (!y || month(x.d) !== month(y.d)); ops.push(...(far ? [delOp(x)] : []), ...(y ? [putOp(y)] : [])); undo.push(...(y && (!x || far) ? [delOp(y)] : []), ...(x ? [putOp(x)] : [])); };
/* Interest in dong follows its repayment to another day and wallet, its amount as it is. [ops, undo] */
const carry = (p0, p1) => { const ops = [], undo = []; for (const x of interestOf(p0)) relink(ops, undo, x, {...x, ...along(x, p0, p1)}); return [ops, undo]; };
/* one spelling for a label, however it is typed */
const sameLab = s => { s = (s || '').trim().replace(/\s+/g, ' ').slice(0, 30); return s && ([...D.lab.keys()].find(k => k === s) || [...D.lab.keys()].find(k => nfcl(k) === nfcl(s)) || s); }, nfcl = s => s.normalize('NFC').toLowerCase();
function saveTx() {
  const f = top().f, bad = err => setF({err});
  const wrong = badSum(f); if (wrong) return setF({err: wrong, ...(f.a ? {} : {pad: f.cu && f.ca ? 0 : 1})});
  if (f.k === 'x' && !f.old) return saveLoan(f);
  if ((f.k === 'e' || f.k === 'i') && (!f.c || cat(f.c).k !== f.k)) return bad('Chọn một danh mục bên dưới');
  if (f.k === 't' && (!f.w || !f.to || f.w === f.to)) return bad('Chọn hai ví khác nhau');
  const old = f.old, now = Date.now(), t = {k: f.k, a: f.a, c: f.k === 'e' || f.k === 'i' ? f.c : '', w: f.w, to: f.k === 't' ? f.to : '', d: f.d || today(), n: f.n.trim(), s: old?.s || now, b: f.k === 'x' ? f.b : null, o: f.k === 'x' ? f.o : null, p: f.k === 'x' ? f.p : null, r: old?.r || null, nr: old?.nr || null, g: paidIn(old) ? old.g : null, l: (f.k === 'e' || f.k === 'i') && sameLab(f.l) || null, h: old?.h || null, ...(f.cu ? {cu: f.cu, ca: f.ca, cr: f.cr} : {}), id: old?.id || uid()};
  const parts = (f.k === 'e' || f.k === 'i') && f.parts || [], cut = parts.length && Core.splitRest(f.a, f.c, parts);
  if (cut) { if (cut.err) return bad(cut.err); t.a = cut.rest; t.h ||= uid(); if (f.cu) t.ca = r2(f.ca - parts.reduce((s, x) => s + r2(x.a / f.cr), 0)); }
  if (old && stale(old)) return bad('Khoản này vừa được sửa hoặc xóa ở nơi khác. Đóng lại rồi mở bản mới.');
  const go = paidIn(old); if (go && t.k !== old.k) return bad(`Khoản này đi kèm lần ${title(go)} ngày ${dm(go.d)} nên không đổi loại được`);
  /* a day or wallet given by hand is kept from then on; the repayment's own means going along with it again */
  t.gd = !go ? null : t.d === go.d && (t.d !== old.d || f.gd === 0) ? null : t.d !== old.d ? 1 : old.gd || null;
  t.gw = !go ? null : sameWal(t, go) && (!sameWal(t, old) || f.gw === 0) ? null : !sameWal(t, old) ? 1 : old.gw || null;
  const ops = [], undo = [], d = f.k === 'x' && debt(f.b); let again = 0;
  if (d?.cu && (t.ca !== old.ca || t.a !== old.a)) { if (LM[f.m].pay) return bad('Muốn đổi số tiền thì xóa lần trả này rồi ghi lại'); if (d.got) return bad('Đã có lần trả. Xóa các lần trả trước.'); }
  if (d && LM[f.m].pay && t.a > d.left + old.a) return bad(`Nhiều hơn số còn nợ, ${vnd(d.left + old.a)}`);
  if (d && !LM[f.m].pay && (t.a !== old.a || (d.cu && t.ca !== old.ca))) { /* the loan's total follows the entry it came from */
    const a = d.a + t.a - old.a; if (a < d.got) return bad(`Khoản này đã trả ${vnd(d.got)} rồi`);
    const cf = d.cu ? [{ca: r2(d.ca + t.ca - old.ca)}, {ca: d.ca}] : []; ops.push(['cfg', {debts: {[d.id]: {a, ...cf[0]}}}]); undo.push(['cfg', {debts: {[d.id]: {a: d.a, ...cf[1]}}}]);
  }
  if (d && (t.d !== old.d || t.a !== old.a || t.ca !== old.ca)) {
    if (!LM[f.m].pay && t.d !== old.d && d.due && t.d > d.due) return bad(`Ngày vay ${dm(t.d)} sau hạn trả ${dm(d.due)}. Đổi hạn của khoản này trước, hoặc ghi thành khoản riêng.`);
    const no = early(d, {...d, a: LM[f.m].pay ? d.a : d.a + t.a - old.a, ca: LM[f.m].pay || !d.cu ? d.ca : r2(d.ca + t.ca - old.ca)}, [...(D.paid[d.id] || []).filter(x => x.id !== t.id), t], LM[f.m].pay ? t : null); if (no) return bad(no);
    /* another day, another average: what comes off the debt follows the day, here and in the repayments after it */
    if (d.cu && t.d !== old.d) { const l = [...(D.paid[d.id] || []).filter(x => x.id !== t.id), t], from = t.d < old.d ? t.d : old.d, a = LM[f.m].pay && isFx(d, l) && Core.fxCosts(d, l, from)?.get(t.id); if (a && a !== t.a) { t.a = a; t.cr = a / t.ca; again = 1; } const r = recost(d, l, from, t.id); ops.push(...r[0]); undo.push(...r[1]); again += r[2]; }
  }
  /* what was recorded with a repayment goes along to another day or wallet */
  const apart = d && LM[f.m].pay && interestOf(old).map(x => [x, t.d !== old.d && ownDay(x, old), !sameWal(t, old) && ownWal(x, old)]).find(x => x[1] || x[2]);
  if (d && LM[f.m].pay && (t.w !== old.w || t.d !== old.d)) { const g = d.cu ? regain(d, old, t) : carry(old, t); ops.push(...g[0]); undo.push(...g[1]); }
  if (old && month(old.d) !== month(t.d)) { ops.push([month(old.d), {tx: {[t.id]: null}}]); undo.push([month(t.d), {tx: {[t.id]: null}}]); }
  /* an entry of another kind is not the recurring item any more: no link, and its period is open again */
  const item = f.rec && D.rec.find(r => r.id === f.rec), r = item?.k === f.k && item;
  if (f.rec && !item) return bad('Khoản định kỳ này vừa bị xóa ở nơi khác. Đóng lại rồi ghi như khoản thường.');
  if (old && old.k !== t.k) { t.nr = null; if (t.r) { t.r = null; const o = handOn(old); ops.push(...o[0]); undo.push(...o[1]); } }
  if (r) { const key = `${f.rec}:${f.recDue}`; if (r.next !== f.recDue || D.tx.some(x => x.r === key)) return bad('Kỳ này đã được ghi rồi, không ghi lần nữa.'); t.r = key; }
  ops.push([month(t.d), {tx: {[t.id]: pack(t, !!old)}}]);
  undo.push(old ? [month(old.d), {tx: {[t.id]: pack(old, true)}}] : [month(t.d), {tx: {[t.id]: null}}]);
  parts.forEach((x, i) => { const id = uid() + i; ops.push([month(t.d), {tx: {[id]: pack({...t, a: x.a, c: x.c, ...(f.cu ? {ca: r2(x.a / f.cr)} : {}), r: null, g: null, s: t.s + i + 1})}}]); undo.push([month(t.d), {tx: {[id]: null}}]); });
  if (r) { ops.push(['cfg', {rec: {[r.id]: {next: nextOpen(r)}}}]); undo.push(['cfg', {rec: {[r.id]: {next: r.next}}}]); }
  const more = (again ? AGAIN : '') + (apart ? ` Khoản ${title(apart[0])} đang ghi riêng ${[apart[1] && `ngày ${dm(apart[0].d)}`, apart[2] && `ví ${wName(apart[0].w)}`].filter(Boolean).join(', ')} nên giữ nguyên.` : '');
  if (!done(ops)) return;
  if (t.d > today()) return say(`${old ? 'Đã sửa' : 'Đã ghi trước'} ${amtF(f)}. Tính vào số dư từ ${dm(t.d)}.${more}`, undo);
  if (parts.length) return say(`${old ? 'Đã tách' : 'Đã ghi'} ${amtF(f)} vào ${parts.length + 1} mục.`, undo);
  const lim = t.k === 'e' && periodOf(t.d) === cur() && D.bud.c[t.c];
  let msg = old ? `Đã sửa.${more}` : `Đã ghi ${amtF(f)}${lim ? '' : ', ' + title(t)}.`;
  if (lim) { const left = lim - (byCat(listOf(cur()), 'e').find(x => x[0] === t.c)?.[1] || 0); msg += left >= 0 ? ` ${cat(t.c).n} còn ${vnd(left)} trong hạn mức.` : ` ${cat(t.c).n} đã vượt hạn mức ${vnd(-left)}.`; }
  const dip = !old && (t.k === 'e' || t.k === 't') && D.neg.find(w => w.id === t.w); if (dip && D.bal[dip.id] + t.a >= 0) return say(`${msg} ${dip.n} vừa xuống âm ${vnd(-D.bal[dip.id])}.`, undo);
  if (D.jar && t.k === 'i') { const n = D.jar.split(t).length; if (n) msg += ` Đã chia vào ${n} hũ.`; }
  if (D.jar && t.k === 'e' && !lim && t.d >= D.jar.from) { const j = D.jar.list.find(j => j.id === D.jar.jarOf(t)); if (j) msg += j.bal >= 0 ? ` Hũ ${j.n} còn ${vnd(j.bal)}.` : ` Hũ ${j.n} đã âm ${vnd(-j.bal)}.`; }
  say(msg, undo);
}
/* A new loan or repayment. A loan to someone who still owes joins that debt unless f.sep; anything repaid beyond the debt is interest, which does count as income or spending. */
function saveLoan(f) {
  const M = LM[f.m], lend = M.dir === 'lend', on = f.d || today(), ops = [], undo = [], bad = err => setF({err}), n = f.n.trim();
  const put = t => { const id = uid(); ops.push([month(on), {tx: {[id]: pack({...t, d: on, s: Date.now()})}}]); undo.push([month(on), {tx: {[id]: null}}]); return id; };
  let msg;
  if (M.pay) {
    const d = debt(f.b); if (!d || !d.left || d.dir !== M.dir) return bad(lend ? 'Chọn người trả bên dưới' : 'Chọn người cần trả bên dưới');
    const {a, ca, over, rate} = payOf(f, d), no = early(d, d, [...(D.paid[d.id] || []), {k: 'x', id: '', b: d.id, o: M.o, d: on, a, cu: d.cu, ca}], {id: '', d: on, o: M.o}); if (no) return bad(no);
    const left = d.left - a, gain = lend === over > 0;
    const g = put({k: 'x', a, w: f.w, n, b: d.id, o: M.o, p: d.who, ...(d.cu ? {cu: d.cu, ca, cr: a / ca} : f.cu ? {cu: f.cu, ca: r2(a / f.cr), cr: f.cr} : {})});
    if (over) put({k: gain ? 'i' : 'e', g, a: Math.abs(over), c: gain ? 'lai' : lend ? 'khac' : 'laivay', w: f.w, n: rate || gain !== lend ? fxNote(d.who) : lend ? `Lãi từ ${d.who}` : `Lãi trả ${d.who}`});
    if (d.cu) { const r = recost(d, [...(D.paid[d.id] || []), {k: 'x', id: g, b: d.id, o: M.o, d: on, a, cu: d.cu, ca, s: Date.now()}], on, g); ops.push(...r[0]); undo.push(...r[1]); }
    msg = `${lend ? `Đã ghi ${d.who} trả` : `Đã ghi trả ${d.who}`} ${amtF(f)}. ${left ? `Còn nợ ${d.cu ? curF(r2(d.cl - ca), d.cu) : vnd(left)}.` : 'Đã hết nợ.'}`;
  } else {
    const who = f.who.trim(); if (!who) return bad(lend ? 'Ghi tên người vay' : 'Ghi tên người cho vay');
    if (f.due && f.due < on) return bad(`Ngày hẹn trả ${dm(f.due)} trước ngày vay ${dm(on)}. Chọn lại một trong hai ngày.`);
    const x = dueClash(f); if (x) return setF({pad: 0, err: x.k === 'late' ? `Ngày vay mới sau hạn trả ${dm(x.d.due)} của khoản cũ. Chọn hạn mới hoặc ghi thành khoản riêng.` : x.last ? `Khoản cũ có lần vay ngày ${dm(x.last)}, sau hạn vừa chọn. Chọn hạn khác hoặc ghi thành khoản riêng.` : 'Chọn đổi hạn cả khoản cũ, hoặc ghi thành khoản riêng.'});
    const old = joins(f), id = old ? old.id : uid(), cf = f.cu ? old ? [{ca: r2(old.ca + f.ca)}, {ca: old.ca}] : [{cu: f.cu, ca: f.ca}] : [];
    ops.push(cfgOp({debts: {[id]: old ? {a: old.a + f.a, due: f.due || old.due || null, ...cf[0]} : {dir: M.dir, who, a: f.a, d: on, due: f.due || null, s: Date.now(), ...cf[0]}}}));
    undo.push(['cfg', {debts: {[id]: old ? {a: old.a, due: old.due || null, ...cf[1]} : null}}]);
    /* every loan gets an entry, with no wallet if none was chosen: the debt alone could not say which part is from which day */
    put({k: 'x', a: f.a, w: f.w, n, b: id, o: M.o, p: old ? old.who : who, ...(f.cu ? {cu: f.cu, ca: f.ca, cr: f.cr} : {})});
    if (old?.cu) { const r = recost({...old, a: old.a + f.a, ...cf[0]}, [...(D.paid[id] || []), {k: 'x', id: '', b: id, o: M.o, d: on, a: f.a, cu: f.cu, ca: f.ca, s: Date.now()}], on); ops.push(...r[0]); undo.push(...r[1]); }
    const name = old ? old.who : who;
    msg = `${lend ? `Đã ghi cho ${name} vay` : `Đã ghi vay của ${name}`} ${amtF(f)}.${old ? ` Tổng còn nợ ${f.cu ? curF(r2(old.cl + f.ca), f.cu) : vnd(old.left + f.a)}.` : ''}`;
  }
  done(ops, msg, undo);
}
/* Deleting an entry. A loan's own entry takes its amount off the debt, and the debt goes with it when nothing is left. */
/* the next period with no entry of its own yet */
const nextOpen = r => { const has = new Set(D.tx.map(t => t.r).filter(Boolean)); let n = advance(r); for (let i = 0; i < 400 && has.has(`${r.id}:${n}`); i++) n = advance({...r, next: n}); return n; };
/* [ops, undo] that open the period an entry was the record of, if it is the latest one */
const openAgain = t => { const [rid, on] = (t.r || '').split(':'), r = D.rec.find(r => r.id === rid); return r && r.next > on && r.next === nextOpen({...r, next: on}) ? [[['cfg', {rec: {[r.id]: {next: on}}}]], [['cfg', {rec: {[r.id]: {next: r.next}}}]]] : [[], []]; };
/* the same when the entry was part of a split bill: the rest of the bill still stands for the period, so the link goes to another part */
const handOn = t => { const x = t.r && t.h && D.tx.find(x => x.h === t.h && x.id !== t.id && x.k === t.k && !x.r && !(x.nr || '').split(' ').includes(t.r)); return x ? [[[month(x.d), {tx: {[x.id]: {r: t.r}}}]], [[month(x.d), {tx: {[x.id]: {r: null}}}]]] : openAgain(t); };
/* an entry that looks like a recurring period: one and the same, or two */
function pairRec(x, one) {
  const t = D.tx.find(t => t.id === x.t), r = D.rec.find(r => r.id === x.rec); if (!t || !r) return;
  /* One part of a bill paid for this item alone: the other parts, which x does not hold, are marked as not being this period, and this one as not being theirs. So each can be a period of its own. */
  const not = (t, l) => [...new Set([...(t.nr || '').split(' ').filter(Boolean), ...l])].join(' ') || null, rest = one && t.h ? D.tx.filter(y => y.h === t.h && !x.ids.includes(y.id)) : [];
  const p = one ? {r: x.key, nr: not({nr: (t.nr || '').split(' ').filter(k => k !== x.key).join(' ')}, rest.map(y => y.r).filter(Boolean))} : {nr: not(t, [x.key])}, ops = [[month(t.d), {tx: {[t.id]: p}}]], undo = [[month(t.d), {tx: {[t.id]: {r: t.r || null, nr: t.nr || null}}}]];
  for (const y of rest) { ops.push([month(y.d), {tx: {[y.id]: {nr: not(y, [x.key])}}}]); undo.push([month(y.d), {tx: {[y.id]: {nr: y.nr || null}}}]); }
  if (one && r.next === x.d) { ops.push(['cfg', {rec: {[r.id]: {next: nextOpen(r)}}}]); undo.push(['cfg', {rec: {[r.id]: {next: r.next}}}]); }
  commit(ops) ? say(one ? `Đã gắn với khoản định kỳ ${x.name}, chỉ tính một lần.` : 'Đã giữ thành hai khoản khác nhau.', undo) : say(L.err);
}
function dropTx() {
  const f = top().f, t = f.old, d = t.k === 'x' && !LM[f.m].pay && debt(t.b), name = `${title(t)}, ${vnd(t.a)}`;
  if (stale(t)) return setF({err: 'Khoản này vừa được sửa hoặc xóa ở nơi khác. Đóng lại rồi mở bản mới.'});
  /* interest written with a repayment goes with it */
  const all = [t, ...interestOf(t)], ops = all.map(delOp), undo = all.map(putOp);
  if (d) {
    const a = d.a - t.a; if (d.got && (a < d.got || d.cu)) return setF({err: 'Đã có lần trả. Xóa các lần trả trước.'});
    const no = a > 0 && early(d, {...d, a, ca: d.cu ? r2(d.ca - (t.ca || 0)) : d.ca}, (D.paid[d.id] || []).filter(x => x.id !== t.id)); if (no) return setF({err: no});
    undo.unshift(['cfg', {debts: {[d.id]: a > 0 ? {a: d.a, ...(d.cu ? {ca: d.ca} : {})} : strip(d)}}]); ops.push(['cfg', {debts: {[d.id]: a > 0 ? {a, ...(d.cu ? {ca: r2(d.ca - (t.ca || 0))} : {})} : null}}]);
  }
  /* the period a recurring item was recorded for is open again, if it is the latest one */
  const o = handOn(t); ops.push(...o[0]); undo.push(...o[1]);
  const p = t.k === 'x' && LM[f.m]?.pay && debt(t.b), r = p?.cu ? recost(p, (D.paid[p.id] || []).filter(x => x.id !== t.id), t.d) : [[], [], 0]; ops.push(...r[0]); undo.push(...r[1]);
  if (!done(ops)) return;
  if (top()?.t === 'debt' && !debt(top().f.id)) pop();
  say(`Đã xóa ${name}${all.length > 1 ? ' và tiền lãi đi kèm' : ''}.${r[2] ? AGAIN : ''}`, undo);
}
/* The amount is typed as a sum, f.q, such as "45000+30000*2"; f.a is always its rounded result.
   × and ÷ go before + and −, a sign left at the end is ignored, and null means a division by zero. */
const calc = q => {
  const n = q.replace(/[-+*/.]+$/, '').split(/([-+*/])/); if (!n[0]) return 0;
  const sum = [+n[0]];
  for (let i = 1; i < n.length; i += 2) { const o = n[i], b = +n[i + 1]; if (o === '*') sum.push(sum.pop() * b); else if (o === '/') { if (!b) return null; sum.push(sum.pop() / b); } else sum.push(o === '+' ? b : -b); }
  return sum.reduce((a, b) => a + b, 0);
};
const typed = f => f.q ?? (f.cu ? f.ca ? String(f.ca) : '' : f.a ? String(f.a) : '');
const isSum = q => /\d[-+*/]/.test(q);
const showSum = q => { const t = q.replace(/\d+(\.\d*)?/g, m => { const [i, d] = m.split('.'); return raw(+i) + (d == null ? '' : ',' + d); }).replace(/[-+*/]/g, o => ` ${{'+': '+', '-': '−', '*': '×', '/': '÷'}[o]} `).trim(); return t.length > 34 ? '…' + t.slice(-33) : t; };
const badSum = f => { const r = calc(typed(f)); return r === null ? 'Không chia được cho 0' : r < 0 ? 'Kết quả đang âm, sửa lại phép tính' : f.cu ? r2(r) <= 0 ? 'Nhập số tiền trước' : !f.cr ? `Nhập tỷ giá ${f.cu} trước` : f.a < 1 ? 'Số này nhỏ quá' : f.a > MAX ? 'Số này lớn quá' : '' : Math.round(r) < 1 ? 'Nhập số tiền trước' : Math.round(r) > MAX ? 'Số này lớn quá' : ''; };
const press = k => {
  const f = top()?.f; if (!f) return;
  let q = typed(f), eq = 0; const last = q.split(/[-+*/]/).pop();
  if (k === 'C') q = '';
  else if (k === '<') q = q.slice(0, -1);
  else if (k === '=') { const r = calc(q); if (!isSum(q)) return; if (r === null || r < 0) return setF({err: badSum(f)}); q = String(f.cu ? r2(r) : Math.round(r)); if (q === '0') q = ''; eq = 1; }
  else if (/[-+*/]/.test(k)) { if (!q) return; q = q.replace(/[-+*/.]+$/, '') + k; }
  else if (k === '.') { if (last.includes('.')) return; q += last ? '.' : '0.'; }
  else if ((f.eq || f.auto) && k !== '000') q = k; /* a digit after = starts a new number; 000 still turns 75 into 75.000 */
  else if (last === '' || last === '0') { if (k === '000') return; q = q.slice(0, q.length - last.length) + k; }
  else if (last.includes('.') ? last.split('.')[1].length + k.length > (f.cu && !isSum(q) ? 2 : 4) : last.length + k.length > 12) return;
  else q += k;
  if (q.length > 60) return;
  if (q === '0') q = '';
  const v = calc(q) ?? 0, ca = f.cu ? Math.max(0, r2(v)) : 0; setF({q, eq, auto: 0, a: Math.round(f.cu ? ca * f.cr : v), ...(f.cu ? {ca} : {})});
};
const setCu = cu => { const f = top().f, q = f.auto || f.nq ? '' : typed(f), v = calc(q) ?? 0, ca = cu ? Math.max(0, r2(v)) : 0, cr = cu ? rateOf(cu, f.d) : 0; setF({tp: 0, cu, ca, cr, crm: 0, q, a: Math.round(cu ? ca * cr : v), auto: 0, nq: 0, parts: null, err: ''}); if (cu) newRate(); };
/* the newest rate for the amount being typed, unless a rate was set by hand */
const newRate = async () => { if (Date.now() - SRC.fx.last > 6e5) await getPrice('fx', 1); const s = top(), f = s?.f, cr = s?.t === 'tx' && f.cu && !f.crm && rateOf(f.cu, f.d); if (cr && cr !== f.cr) setF({cr, a: Math.round((f.ca || 0) * cr)}); };
const curs = () => { const l = [...new Set([...D.tx.slice(0, 300).map(t => t.cu).filter(c => c && Core.FX[c]), ...Object.keys(Core.FX)])]; return [['', 'VND · Đồng Việt Nam'], ...l.map(c => [c, `${c} · ${Core.FX[c]}`])]; };
/* cfg edits start from the built-in wallets the first time, so they are saved with the change */
const cfgOp = p => ['cfg', {started: true, ...(p.wallets && !D.cfg.wallets ? merge({wallets: DEF_W}, p) : p)}];

/* ---------- small parts ---------- */
const Ic = ({n, c}) => html`<svg class=${'ic ' + (c || '')} aria-hidden="true"><use href=${'#' + n} /></svg>`;
const Tile = ({i, c}) => html`<span class=${'tile c' + c}><${Ic} n=${'i-' + i} /></span>`;
const Seg = ({opts, v, on, label, cls = ''}) => html`<div class=${'seg ' + cls} role="radiogroup" aria-label=${label}>${opts.map(([k, t]) => html`<button type="button" role="radio" aria-checked=${v === k} onClick=${() => on(k)}>${t}</button>`)}</div>`;
const Meter = ({v, max, cls}) => html`<div class=${'mt ' + (cls || '')} role="img" aria-label=${`${Math.round(v / (max || 1) * 100)}%`}><i style=${`width:${Math.min(100, max ? v / max * 100 : 0)}%`}></i></div>`;
const Hd = ({t, a, on}) => html`<div class="hd"><h2>${t}</h2>${a && html`<button type="button" class="lnk" onClick=${on}>${a}</button>`}</div>`;
const Big = ({n, rem = 2.7, h}) => { const v = h ? DOTS : num(n); return html`<p class="big" style=${fit(v + ' đ', rem)}>${v} <small>đ</small></p>`; };
const Text = ({id, label, v, on, ph, hint, max = 60}) => html`<div class="fld"><label for=${id}>${label}</label><input id=${id} class="inp" type="text" maxlength=${max} autocomplete="off" value=${v || ''} placeholder=${ph || ''} onInput=${e => on(e.target.value)} onKeyDown=${e => e.key === 'Enter' && e.target.blur()} />${hint && html`<p class="hint">${hint}</p>`}</div>`;
const Pick = ({id, label, v, on, opts}) => html`<div class="fld"><label for=${id}>${label}</label><div class="sel"><select id=${id} value=${v} onChange=${e => on(e.target.value)}>${opts.map(([k, t]) => html`<option value=${k} selected=${k === v}>${t}</option>`)}</select><${Ic} n="b-caret-down" /></div></div>`;
const DateF = ({id, label, v, on, none}) => html`<div class="fld"><label for=${id}>${label}</label><div class="dt"><input id=${id} class="inp" type="date" value=${v || ''} onChange=${e => on(e.target.value)} />${none && v ? '' : html`<${Ic} n="r-calendar-blank" />`}</div>${none && html`<p class="hint">${v ? (days(today(), v) > 0 ? `Còn ${days(today(), v)} ngày` : dueText(v)) : none}</p>`}</div>`;
const Tog = ({v, on, t}) => html`<button type="button" class="tog" role="switch" aria-checked=${!!v} onClick=${() => on(!v)}>${t}<i></i></button>`;
const Money = ({id, label, v, on, hint, zero}) => html`<div class="fld"><label for=${id}>${label}</label><div class="mon"><input id=${id} type="text" inputmode="numeric" autocomplete="off" placeholder="0" value=${v || (zero && v === 0) ? nf(v) : ''} onInput=${e => { if (zero && !e.target.value.trim()) return on(null); const el = e.target, tail = el.value.slice(el.selectionEnd).replace(/\D/g, '').length, n = Math.min(MAX, +el.value.replace(/\D/g, '')); el.value = n || (zero && /\d/.test(el.value)) ? raw(n) : ''; let p = el.value.length, c = 0; while (p > 0 && c < tail) if (/\d/.test(el.value[--p])) c++; if (tail && el.value[p - 1] === '.') p--; el.setSelectionRange(p, p); on(n); }} onKeyDown=${e => e.key === 'Enter' && e.target.blur()} /><span>đ</span></div><p class="hint">${v ? words(v) : hint || ''}</p></div>`;
const walOpts = () => D.wal.filter(w => !w.x).map(w => [w.id, `${w.n} (${vnd(D.bal[w.id])})`]);
const Sheet = ({t, left = 'Đóng', right, onRight, children, foot}) => html`<div class="shh"><button type="button" onClick=${pop}>${left}</button><h2>${t}</h2>${right ? html`<button type="button" onClick=${onRight}>${right}</button>` : html`<span></span>`}</div><div class="bd">${children}</div>${(foot || top()?.f.err) && html`<div class="ft">${top()?.f.err && html`<p class="err" role="alert">${top().f.err}</p>`}${foot}</div>`}`;
const Save = ({on, t = 'Lưu', off}) => html`<button type="button" class="btn" disabled=${off} onClick=${on}>${t}</button>`;
const Bar = ({i, c, n, pct, a, ac, v, max, cls, sub, on}) => html`<button type="button" class="cr" disabled=${!on} style="opacity:1" onClick=${on}><${Tile} i=${i} c=${c} /><span class="c"><span class="l"><b>${n}${pct && html` <i>${pct}</i>`}</b><span class=${'a ' + (ac || '')}>${a}</span></span><${Meter} v=${v} max=${max} cls=${cls} />${sub && html`<span class="p">${sub}</span>`}</span></button>`;
const Sums = ({s}) => { const v = [num(s.i), num(s.e), num(Math.abs(s.net))]; return html`<div class="sum3" style=${fit(v.join('') + '    ', 1.12)}>${['Thu', 'Chi', s.net < 0 ? 'Thiếu' : 'Dư'].map((t, i) => html`<p><span>${t}</span><b>${v[i]}</b></p>`)}</div>`; };
const Row = ({t, day}) => {
  const c = t.k === 'e' || t.k === 'i' ? cat(t.c) : t.k === 't' ? {i: 'arrows-left-right', c: 'n'} : kindOf(t);
  const s = t.k === 'i' || (t.k === 'x' && t.o > 0) ? '+' : t.k === 't' ? '' : '−';
  return html`<button type="button" class="row" onClick=${() => editTx(t)}><${Tile} ...${{i: c.i, c: c.c}} /><span class="tx"><b>${title(t)}</b><span>${(day ? (Math.abs(days(t.d, today())) < 2 ? dLabel(t.d) : dm(t.d)) + ' · ' : '') + under(t)}</span></span><span class=${'am ' + (t.k === 'i' ? 'cin' : t.k === 't' ? 'dim' : '')}>${(s + nf(t.a))}</span></button>`;
};

/* ---------- Tổng quan ---------- */
function Home() {
  const wait = L.mode === 'wait' || L.mode === 'down';
  if (!S.demo && wait) return html`<div class="page"><section class="hero field"><div class="w"><div class="bar"><h1>${NAME}</h1></div><p class="lab">${L.mode === 'down' ? 'Không mở được sổ lúc này' : 'Đang mở sổ…'}</p><p class="big">\u00a0</p></div></section>
    ${(S.slow || L.mode === 'down') && html`<section class="sec w"><p>${L.mode === 'down' ? 'Đóng app rồi mở lại giúp. Số liệu đã ghi vẫn còn nguyên.' : 'Mạng đang chậm, app vẫn tiếp tục thử kết nối.'}</p><br /><button type="button" class="btn s" onClick=${openDemo}>Xem thử với dữ liệu mẫu</button></section>`}</div>`;
  if (!S.demo && L.mode === 'broken') { const c = L.copy, n = c ? Core.countTx(c.docs) : 0;
    return html`<div class="page"><section class="hero field"><div class="w"><div class="bar"><h1>${NAME}</h1></div><p class="lab">${L.raw ? 'Sổ trên máy bị lỗi, chưa đọc được' : 'Không thấy sổ ở chỗ lưu chính'}</p></div></section><section class="sec w">
      <p>${c ? `Vẫn còn bản sao trong máy lúc ${when(c.at)}, gồm ${n} khoản.` : 'Không có bản sao nào trong máy. Nếu có file sao lưu thì khôi phục từ file.'} App chưa xóa hay ghi đè gì.</p><br />
      ${c && html`<button type="button" class="btn" onClick=${async () => { const e = await replaceAll(c.docs, 'broken'); say(e || `Đã mở lại ${n} khoản.`); }}>Mở lại bản sao này</button>`}<${FileRow} />
      ${L.raw && html`<button type="button" class="btn s" onClick=${() => DL.save({filename: `${FILE}-bi-loi.txt`, data: new Blob([L.raw], {type: 'text/plain'})}).catch(() => {})}>Tải phần bị lỗi về để nhờ xem</button><br />`}
      <button type="button" class="btn s cout" onClick=${async () => { if (!S.fresh1) { set({fresh1: 1}); return; } S.fresh1 = 0; if (L.raw) try { await box.snap('may', {raw: L.raw}, 'broken', 0); } catch {} const e = await replaceAll({}, 'broken'); if (e) say(e); }}>${S.fresh1 ? 'Bấm lần nữa để bắt đầu sổ trống' : 'Bỏ qua, bắt đầu sổ mới'}</button></section></div>`; }
  if (!S.demo && !D.started && !D.tx.length) return html`<${Start} />`;
  const now = cur(), list = listOf(now), s = total(list), m = +now.slice(5), keep = Core.keepRate(s), w = D.worth, due = dues(7), tips = findings().slice(0, 4), tile = (n, icon, name, v, on) => html`<button type="button" onClick=${on}><span>${icon && html`<${Ic} n=${icon} />`}${name}</span><b style=${half(num(v))}>${num(v)}</b></button>`;
  return html`<div class="page">
  <section class="hero field"><div class="w">
    <div class="bar"><h1>${NAME}${TEST && html`<small class="tt">TEST ${VER}</small>`}</h1>
      <button type="button" class="ib" aria-label=${`${S.hide ? 'Hiện' : 'Ẩn'} ${S.eye === 'net' ? 'tổng tài sản' : 'số tiền'}`} onClick=${() => { set({hide: !S.hide}); savePref(); }}><${Ic} n=${S.hide ? 'r-eye-slash' : 'r-eye'} /></button>
      <button type="button" class="ib" aria-label="Cài đặt" onClick=${() => push('set')}><${Ic} n="r-gear-six" /></button></div>
    <button type="button" class="net" onClick=${() => push('worth')}><span class="lab">Tài sản ròng ước tính</span><${Big} n=${w.net} h=${S.hide} /></button>
    <div class="io">${tile(0, '', 'Tổng số dư ví', w.wallets, () => push('worth'))}${tile(0, '', 'Tiền khả dụng', w.free, () => push('worth'))}
      ${tile(0, 'b-arrow-down-left', `Thu tháng ${m}`, s.i, () => go('book', {fk: 'i', fw: '', fc: '', fl: '', q: '', ym: null}))}${tile(0, 'b-arrow-up-right', `Chi tháng ${m}`, s.e, () => go('book', {fk: 'e', fw: '', fc: '', fl: '', q: '', ym: null}))}</div>
    ${keep != null ? html`<${Meter} v=${Math.max(0, keep)} max=${1} /><p class="sub">${keep >= 0 ? `Giữ lại ${Math.round(keep * 100)}% thu nhập tháng này` : `Chi nhiều hơn thu ${vnd(s.e - s.i)}`}</p>` : ''}
  </div></section>
  <div class="w">
    ${L.bare && !S.demo && html`<section class="sec"><button type="button" class="zone ask" onClick=${() => push('bk')}><${Tile} i="warning-circle" c="1" /><span class="tx"><b>Chưa giữ được bản sổ trước khi cập nhật</b><span>Sổ vẫn nguyên. Sao lưu ra file trước khi ghi tiếp</span></span><${Ic} n="b-caret-right" /></button></section>`}
    <${Today} />
    ${D.neg.length > 0 && html`<section class="sec"><div class="stack">${D.neg.map(w => html`<button type="button" key=${w.id} class="zone ask" onClick=${() => push('neg', {id: w.id})}><${Tile} i="warning-circle" c="1" /><span class="tx"><b>${w.n} đang âm ${vnd(-D.bal[w.id])}</b><span>Xem cách sửa cho khớp tiền thật</span></span><${Ic} n="b-caret-right" /></button>`)}</div></section>`}
    ${D.trip ? html`<section class="sec"><${TripRow} t=${D.trip} /></section>` : D.now.slice(0, 30).filter(t => t.cu && t.k === 'e' && t.d <= today() && days(t.d, today()) < 3).length > 1 && !D.trips.some(t => t.from <= today() && days(t.to, today()) < 4) && html`<section class="sec"><button type="button" class="zone ask" onClick=${() => newTrip()}><${Tile} i="airplane-tilt" c="4" /><span class="tx"><b>Đang đi xa?</b><span>Bật chuyến đi để khỏi chọn lại loại tiền và nhãn</span></span><${Ic} n="b-caret-right" /></button></section>`}
    <section class="sec"><${Left} />${D.jar && html`<div style="margin-top:12px"><${JarRow} /></div>`}</section>
    ${s.e > 0 && html`<section class="sec"><${Hd} t=${`Chi tháng ${m} vào đâu`} a="Báo cáo" on=${() => go('rep', {rep: 'm', ym: null})} /><${CatBars} list=${list} k="e" cap=${5} on=${id => go('book', {fk: '', fw: '', fc: id, fl: '', q: '', ym: null})} /></section>`}
    ${tips.length > 0 && html`<section class="sec"><${Hd} t="Nhận xét" /><div>${tips.map(x => html`<button type="button" class="tip" disabled=${!x.go} onClick=${() => x.go.bud ? go('plan', {plan: 'bud'}) : go('book', {fk: '', fw: '', fc: x.go.cat, fl: '', q: '', ym: null})}><${Ic} n=${{good: 'b-check', bad: 'i-warning-circle', warn: 'i-warning-circle'}[x.tone]} c=${{good: 'cin', bad: 'cout', warn: 'cwarn'}[x.tone]} /><span>${x.text}</span></button>`)}</div></section>`}
    ${due.length > 0 && html`<section class="sec"><${Hd} t="Sắp đến hạn" a="Dự báo" on=${() => push('fore', {n: 30})} /><div>${due.map(x => html`<div class="row"><${Tile} i=${x.i} c=${x.c} /><span class="tx"><b>${x.name}</b><span class=${x.d < today() ? 'cout' : ''}>${dueText(x.d)} · ${vnd(x.a)}</span>${x.note && html`<span>${x.note}</span>`}${x.slip && html`<span>Đã ghi trước lần ${x.name.startsWith('Thu') ? 'thu' : 'trả'} ngày ${dm(x.slip)}</span>`}</span><button type="button" class="btn q" onClick=${x.on}>${x.do || 'Ghi'}</button></div>`)}</div></section>`}
    <${Ahead} />
    <section class="sec"><${Hd} t="Gần đây" a=${D.tx.length > 0 && 'Xem tất cả'} on=${() => go('book', {fk: '', fw: '', fc: '', fl: '', q: '', ym: null})} />
      ${D.tx.length ? html`<${DayList} list=${D.now.slice(0, 6)} />` : html`<div class="empty"><b>Chưa có khoản nào</b>Bấm nút dấu cộng bên dưới để ghi khoản đầu tiên.</div>`}</section>
    <section class="sec"><${Hd} t="Ví tiền" a="Thêm ví" on=${() => push('wal', {t: 'bank', v: 0})} />
      <div>${D.cash.filter(w => !w.x).map(w => html`<${WalRow} w=${w} />`)}</div>
      ${inUse().length > 1 && html`<br /><button type="button" class="btn s" onClick=${moveMoney}><${Ic} n="i-arrows-left-right" />Chuyển tiền giữa các ví</button>`}</section>
    <section class="sec"><${Hd} t="Vay / cho vay" a="Xem chi tiết" on=${() => go('plan', {plan: 'debt'})} /><${Loans} on=${() => go('plan', {plan: 'debt'})} /></section>
  </div></div>`;
}
/* ---------- Dư Dả hôm nay ---------- */
/* the one forecast of the app: Home and the page Dự báo both read this */
const everyday = () => Core.dailySpend(D.tx, D.rec, D.wal, today()), outlook = (n, daily) => Core.forecast({today: today(), n, start: D.worth.free, daily, txs: D.tx.map(t => ({...t, n: title(t)})), wallets: D.wal, rec: recN(), debts: D.debts, cards: D.cards.map(k => ({...k, n: `Trả thẻ ${k.n}`}))});
const recN = () => D.rec.map(r => ({...r, n: r.n || cat(r.c).n})), evName = e => ({lend: 'Thu nợ ', borrow: 'Trả nợ ', card: 'Trả thẻ '}[e.kind] || '') + e.name;
/* what the month's limit still leaves, entries ahead taken off: the same figures as the row of the limit */
const limit = () => { if (!D.bud.all) return null; const left = D.bud.all - total(listOf(cur())).e; return {left, free: left - total(planOf(cur())).e, n: days(today(), range(cur())[1]) + 1}; };
function canToday() {
  if (D.can) return D.can; const l = limit(), to = range(cur())[1], ds = everyday(), c = Core.canSpend({today: today(), txs: D.tx.map(t => ({...t, n: title(t)})), wallets: D.wal, rec: recN(), debts: D.debts, cap: l && l.free, capDays: l?.n});
  /* the end of the month as the page Dự báo shows it for that day; dry: the first day without money when spending goes on as usual */
  const n = days(today(), to), o = outlook(n, ds ? ds.a : 0), i = ds ? c.low.findIndex((v, i) => i <= Math.max(n, days(today(), c.to)) && v - i * ds.a < 0) : -1;
  return D.can = {...c, ds, ym: to, left: o.end, dry: i > 0 && !c.short ? addD(today(), i) : '', none: !D.tx.length && !D.rec.length && !D.debts.length && D.wal.every(w => w.x || !D.bal[w.id])};
}
const addIncome = () => push('rec', {k: 'i', a: 0, c: '', w: lastW('i'), n: '', f: 'm', next: today()});
const shortText = s => s.tie ? `Ngày ${dm(s.d)} vừa có khoản phải trả vừa có tiền vào. Trả trước khi tiền về thì thiếu ${vnd(s.a)}.` : s.d === today() ? `Thiếu ${vnd(s.a)} để trả các khoản đến hạn hôm nay.` : `Thiếu ${vnd(s.a)} để trả các khoản đến hạn ngày ${dm(s.d)}.`;
const Today = () => {
  const c = canToday(), b = c.bills.length, back = c.wait.find(e => !e.owed && e.kind === 'rec'), x = c.bills[0], near = x && ({card: b > 1 ? 'thẻ ' : 'Thẻ ', borrow: b > 1 ? 'nợ ' : 'Nợ '}[x.kind] || '') + x.name;
  if (c.none) return html`<section class="sec tdy"><div class="zone"><h2>Dư Dả hôm nay</h2><p>Nhập số tiền đang có trong ví, app sẽ gợi ý mỗi ngày nên chi bao nhiêu.</p><div class="two ab"><button type="button" class="btn s" onClick=${() => openWal(D.wal.find(w => Core.spendable(w)) || D.wal[0])}>Nhập số dư ví</button><button type="button" class="btn s" onClick=${addIncome}>Thêm lương</button></div></div></section>`;
  return html`<section class="sec tdy"><div class="zone"><h2>Dư Dả hôm nay</h2>
    <p class="dim">${c.spent ? 'Hôm nay còn nên chi' : 'Gợi ý chi hôm nay'}</p><${Fig} n=${c.rest} />
    <p class="sub">${c.free < 0 ? 'Tiền khả dụng đang âm.' : c.short ? 'Nên giữ tiền cho khoản sắp đến hạn.' : c.spent && !c.rest ? `Đã chi ${vnd(c.spent)}, mức gợi ý là ${vnd(c.day)}.` : `${c.spent ? `Đã chi ${vnd(c.spent)}. ` : ''}Cần thì chi tối đa ${vnd(c.most)}.`}</p>
    ${c.short && c.free >= 0 && html`<p class=${'al ' + (c.short.tie ? 'cwarn' : 'cout')} role="status"><${Ic} n="i-warning-circle" /><span>${shortText(c.short)}</span></p>`}
    ${c.dry && html`<p class="al cwarn" role="status"><${Ic} n="i-warning-circle" /><span>Chi như thường ngày, khoảng ${vnd(c.ds.a)}, thì có thể hết tiền vào ngày ${dm(c.dry)}.</span></p>`}
    ${back && html`<p class="al cwarn" role="status"><${Ic} n="i-warning-circle" /><span>${back.name} ${back.late ? 'đã quá ngày hẹn' : 'hẹn hôm nay'}, chưa ghi vào sổ. Tiền về thì bấm Ghi.</span></p>`}
    <dl><div><dt>Tiền khả dụng</dt><dd class=${c.free < 0 ? 'cout' : ''}>${vnd(c.free)}</dd></div>
      <div><dt>${c.next ? `Phải trả đến ngày ${dm(c.to)}` : 'Phải trả trong 30 ngày'}${b > 0 && html`<small>${b > 1 ? `${b} khoản, gần nhất là ` : ''}${near}, ${c.bills[0].late ? 'đã quá hạn' : c.bills[0].d === today() ? 'hôm nay' : dm(c.bills[0].d)}</small>`}</dt><dd>${vnd(c.due)}</dd></div>
      <div><dt>Dự kiến còn ngày ${dm(c.ym)}</dt><dd class=${c.left < 0 ? 'cout' : ''}>${vnd(c.left)}</dd></div></dl>
    ${!c.next && html`<button type="button" class="lnk" onClick=${addIncome}>Thêm lương để gợi ý sát hơn</button>`}
    <button type="button" class="btn s" onClick=${() => push('can')}>Xem cách tính</button></div></section>`;
};
/* what is entered ahead for one statement of a card */
const aheadC = ({left, by}) => !by.length ? '' : left ? `Đã ghi trước ${vnd(by.reduce((s, p) => s + p.a, 0))} ngày ${by.map(p => dm(p.d)).join(', ')}, số trên là phần còn thiếu` : `Đã ghi trước lần trả ngày ${by.map(p => dm(p.d)).join(', ')}`;
/* everything with a due day within n days, late ones included */
const dues = n => [...D.rec.filter(r => !r.off).map(r => ({d: r.next, a: r.a, name: r.n || cat(r.c).n, i: cat(r.c).i, c: cat(r.c).c, on: () => payRec(r)})),
  ...D.debts.filter(x => x.need && x.due).map(x => ({d: x.due, a: x.need, slip: x.slip, name: x.dir === 'lend' ? `Thu nợ ${x.who}` : `Trả nợ ${x.who}`, i: x.dir === 'lend' ? LM.collect.i : LM.repay.i, c: x.dir === 'lend' ? 0 : 1, ...(x.slip ? {do: 'Xem', on: () => push('debt', {id: x.id})} : {on: () => payDebt(x)})})),
  ...D.cards.flatMap(k => k.dues.map(x => ({d: x.d, a: x.left || x.a, note: aheadC(x), name: `Trả thẻ ${k.n}`, i: 'credit-card', c: 1, ...(x.left ? {on: () => payCard(k, {d: x.d, a: x.left})} : {do: 'Xem', on: () => push('card', {id: k.id})})})))].filter(x => days(today(), x.d) <= n).sort((a, b) => a.d < b.d ? -1 : 1);
const findings = () => { const ym = cur(), b = before(ym), had = m => { const l = listOf(m); return l.length ? total(l) : null; }; return Core.insights({now: listOf(ym).filter(t => t.d <= today()), prev: b.all, same: b.part ? 'cùng kỳ tháng trước' : 'tháng trước', name: id => cat(id).n, limits: Object.fromEntries(Object.entries(D.bud.c).filter(([id]) => D.cats[id])), dueSoon: dues(7).length, last: had(addM(ym, -1)), last2: had(addM(ym, -2))}); };
/* what others owe me and what I owe, with the two ways to add to them */
const Loans = ({on}) => html`<div class="two"><button type="button" class="zone" disabled=${!on} style="opacity:1" onClick=${on}><span class="dim">Phải thu</span><${Fig} two n=${owed('lend')} /></button><button type="button" class="zone" disabled=${!on} style="opacity:1" onClick=${on}><span class="dim">Phải trả</span><${Fig} two n=${owed('borrow')} /></button>
  <button type="button" class="btn s" onClick=${() => openTx({k: 'x', m: 'lend'})}><${Ic} n="i-hand-arrow-up" />Cho vay</button><button type="button" class="btn s" onClick=${() => openTx({k: 'x', m: 'borrow'})}><${Ic} n="i-hand-arrow-down" />Đi vay</button></div>`;
const WalRow = ({w}) => { const [, i, c] = wIcon(w), b = D.bal[w.id], k = D.cards.find(k => k.id === w.id); return html`<button type="button" class="row" onClick=${() => openWal(w)}><${Tile} i=${i} c=${c} /><span class="tx"><b>${w.n}</b>${(w.x || k?.left != null || w.n !== WT[w.t][0]) && html`<span>${w.x ? 'Đang ẩn, không tính vào tổng' : k?.left != null ? `Còn dùng được ${vnd(k.left)}` : WT[w.t][0]}</span>`}</span><span class=${'am ' + (b < 0 ? 'cout' : '')}>${num(b)}</span></button>`; };
const openWal = w => w.t === 'credit' && !w.x ? push('card', {id: w.id}) : editWal(w);
const editWal = w => push('wal', {lim: w.lim || 0, st: w.st || '', pd: w.pd || '', id: w.id, n: w.n, t: w.t, v: Math.abs(D.bal[w.id]), neg: D.bal[w.id] < 0 || (w.t === 'credit' && !D.bal[w.id]), ng: !!w.ng, x: !!w.x});
const inUse = () => D.wal.filter(w => !w.x);
/* two different wallets in use to start a move with, or null when there are not two */
const pair = () => { const c = inUse(), a = c.find(w => w.t === 'bank') || c[0], b = c.find(w => w.t === 'cash' && w !== a) || c.find(w => w !== a); return b ? {w: a.id, to: b.id} : null; };
const moveMoney = () => { const p = pair(); p ? openTx({k: 't', ...p}) : say('Cần ít nhất hai ví đang dùng để chuyển tiền. Thêm ví hoặc hiện lại ví đang ẩn.'); };
/* what is entered ahead: kept apart from the balances of today */
const Ahead = () => { if (!D.later.length) return ''; const a = Core.ahead(D.wal, D.tx, today()), x = a.l[a.l.length - 1]; return html`<section class="sec"><button type="button" class="zone ask" onClick=${() => push('ahead')}><${Tile} i="clock" c="4" /><span class="tx"><b>${D.later.length} khoản ghi trước</b><span>Khả dụng dự kiến ngày ${dm(x.d)}: ${vnd(x.v)}</span></span><${Ic} n="b-caret-right" /></button></section>`; };
const payRec = r => openTx({k: r.k, a: r.a, c: r.c, w: wal(r.w) ? r.w : lastW(r.k), n: r.n || '', d: r.next < today() ? r.next : '', rec: r.id, recDue: r.next});
const Left = () => {
  if (!D.bud.all) return html`<button type="button" class="zone ask" onClick=${() => push('bud', {c: 'all', v: 0})}><${Tile} i="target" c="0" /><span class="tx"><b>Đặt hạn mức chi tháng</b><span>Để biết mỗi ngày còn được tiêu bao nhiêu</span></span><${Ic} n="b-caret-right" /></button>`;
  const e = total(listOf(cur())).e, {left, free, n} = limit(), pl = left - free;
  return html`<button type="button" class="zone left" onClick=${() => go('plan', {plan: 'bud'})}><span class="lr"><span><span class="dim">${left >= 0 ? 'Còn được chi' : 'Đã vượt hạn mức'}</span><span class=${left < 0 ? 'cout' : ''}><${Fig} n=${Math.abs(left)} /></span></span>
    <span class="pd">${left >= 0 ? n > 1 ? html`<b>${vnd(Math.floor(Math.max(0, left - pl) / n / 1000) * 1000)}/ngày</b><span class="dim">${pl ? `đã trừ ${vnd(pl)} ghi trước` : `trong ${n} ngày tới`}</span>` : html`<span class="dim">Hôm nay là ngày cuối tháng</span>` : html`<b>${num(e)}</b><span class="dim">đã chi trên ${vnd(D.bud.all)}</span>`}</span></span><${Meter} v=${e} max=${D.bud.all} cls=${lvl(e, D.bud.all)} /></button>`;
};
const lvl = (v, m) => v > m ? 'w3' : v >= m * .8 ? 'w2' : '';
const DayList = ({list}) => { const out = []; let d = ''; for (const t of list) { if (t.d !== d) { d = t.d; const e = listDay(list, d); out.push(html`<div class="day" key=${'d' + d}><span>${dLabel(d)}${d > today() ? ', dự kiến' : ''}</span>${e > 0 && html`<span>${('−' + nf(e))}</span>`}</div>`); } out.push(html`<${Row} t=${t} key=${t.id} />`); } return html`<div>${out}</div>`; };
const listDay = (l, d) => l.reduce((s, t) => s + (t.d === d && t.k === 'e' ? t.a : 0), 0);

/* first visit */
function Start() {
  const o = S.ob, on = k => v => set({ob: {...S.ob, [k]: v}});
  const begin = () => { const w = {tm: {...DEF_W.tm, o: o.tm || 0}, nh: {...DEF_W.nh, o: o.nh || 0}}; if (o.vi) w.vi = {n: 'Ví điện tử', t: 'app', o: o.vi, s: 3}; if (!commit([['cfg', {started: true, wallets: w}]])) return say(L.err); set({ob: {}}); root.querySelector('main').scrollTop = 0; };
  return html`<div class="page"><section class="hero field"><div class="w"><div class="bar"><h1>${`${WD[new Date().getDay()]}, ${dm(today())}`}</h1></div><p class="big" style="margin-top:44px">${NAME}</p><p style="font-weight:600;margin-top:4px;color:var(--mint)">${SLOGAN}</p><p class="sub" style="max-width:22em;margin-top:14px">Nhập số tiền đang có để app tính đúng số dư. Bỏ trống cũng được, sau này sửa lúc nào cũng được.</p></div></section>
  <div class="w sec"><${Money} id="ob-tm" label="Tiền mặt trong ví" v=${o.tm} on=${on('tm')} /><${Money} id="ob-nh" label="Trong tài khoản ngân hàng" v=${o.nh} on=${on('nh')} /><${Money} id="ob-vi" label="Trong ví điện tử, nếu có" v=${o.vi} on=${on('vi')} />
  <button type="button" class="btn" onClick=${begin}>Bắt đầu ghi sổ</button><br /><button type="button" class="btn s" onClick=${openDemo}>Xem thử với dữ liệu mẫu</button><${FileRow} /></div></div>`;
}

/* ---------- Giao dịch ---------- */
/* far: entries made ahead can be looked at in their own month */
function Nav({far}) {
  const now = cur(), last = far && D.later.length ? periodOf(D.later[0].d) : now, ym = S.ym || now, to = n => { if (n > last) n = last; set({ym: n === now ? null : n, day: 0}); const m = root.querySelector('main'); if (m && S.tab === 'book') m.scrollTop = 0; }, [a, b] = range(ym);
  return html`<div class="mnav"><button type="button" class="ib" aria-label="Tháng trước" onClick=${() => to(addM(ym, -1))}><${Ic} n="b-caret-left" /></button>
    <h1 class="mlab">${perName(ym)}<${Ic} n="b-caret-down" /><input id="chon-thang" type="month" aria-label="Chọn tháng" value=${ym} max=${last} onChange=${e => e.target.value && to(e.target.value)} /></h1>
    <button type="button" class="ib" aria-label="Tháng sau" disabled=${ym >= last} onClick=${() => to(addM(ym, 1))}><${Ic} n="b-caret-right" /></button></div>${D.start > 1 && html`<p class="sub" style="text-align:center;margin:-6px 0 8px">${dm(a)} đến ${dm(b)}</p>`}`;
}
const Chip = ({icon, v, opts, on, id, label}) => html`<label class=${'chip ' + (v ? 'on' : '')}><${Ic} n=${icon} /><span>${opts.find(o => o[0] === v)?.[1] || label}</span><${Ic} n="b-caret-down" c="cd" /><select id=${id} aria-label=${label} value=${v} onChange=${e => on(e.target.value)}>${opts.map(([k, t]) => html`<option value=${k} selected=${k === v}>${t}</option>`)}</select></label>`;
function Book() {
  const ym = S.ym || cur(), nx = planOf(ym), all = nx.length ? [...nx, ...listOf(ym)] : listOf(ym), s = total(listOf(ym)), sx = total(nx), q = plain(S.q).trim(), dg = q.replace(/[.\s]/g, ''), amt = /^\d+k?$/.test(dg) ? dg.replace('k', '000') : '';
  const hit = t => (!S.fk || (t.v ? 's' : t.k) === S.fk) && (!S.fw || t.w === S.fw || t.to === S.fw) && (!S.fc || t.c === S.fc) && (!S.fl || t.l === S.fl) && (!q || plain(`${title(t)} ${under(t)}`).includes(q) || (amt && String(t.a).startsWith(amt)));
  const flt = S.fk || S.fw || S.fc || S.fl || q, far = q || S.fl, list = (far ? D.tx : all).filter(hit), cap = 150 + S.more * 150, f = total(past(list)), fx = total(coming(list)), io = o => list.reduce((s, t) => s + (t.k === 'x' && t.o === o ? t.a : 0), 0);
  return html`<div class="page"><header class="top field"><div class="w"><${Nav} far /><${Sums} s=${s} />${nx.length > 0 && html`<p class="sub" style="text-align:center;padding-top:8px">Ghi trước, chưa tính: ${[sx.i && `thu ${vnd(sx.i)}`, sx.e && `chi ${vnd(sx.e)}`].filter(Boolean).join(', ') || `${nx.length} khoản`}</p>`}</div></header>
  <div class="w"><div class="find"><${Ic} n="b-magnifying-glass" /><input id="tim" type="search" enterkeyhint="search" autocomplete="off" placeholder="Tìm ghi chú, danh mục, số tiền" aria-label="Tìm giao dịch" value=${S.q} onInput=${e => set({q: e.target.value, more: 0})} />${S.q && html`<button type="button" aria-label="Xóa ô tìm" onClick=${() => set({q: ''})}><${Ic} n="b-x" /></button>`}</div>
  <div class="chips"><${Chip} id="loc-loai" icon="b-arrows-down-up" label="Loại" v=${S.fk} on=${v => set({fk: v, fc: ''})} opts=${[['', 'Thu và chi'], ['e', 'Khoản chi'], ['i', 'Khoản thu'], ['t', 'Chuyển ví'], ['x', 'Vay / cho vay'], ...(Object.keys(D.trades).length || S.fk === 's' ? [['s', 'Mua, bán tài sản']] : [])]} />
    <${Chip} id="loc-dm" icon="r-tag" label="Danh mục" v=${S.fc} on=${v => set({fc: v})} opts=${[['', 'Danh mục'], ...Object.values(D.cats).filter(c => S.fk ? c.k === S.fk : true).map(c => [c.id, c.n])]} />
    <${Chip} id="loc-vi" icon="r-wallet" label="Ví" v=${S.fw} on=${v => set({fw: v})} opts=${[['', 'Mọi ví'], ...D.wal.map(w => [w.id, w.n])]} />
    ${(D.lab.size > 0 || S.fl) && html`<${Chip} id="loc-nhan" icon="r-tag" label="Nhãn" v=${S.fl} on=${v => set({fl: v})} opts=${[['', 'Nhãn'], ...[...D.lab.keys()].map(k => [k, k])]} />`}
    ${(S.fk || S.fw || S.fc || S.fl) && html`<button type="button" class="chip" onClick=${() => set({fk: '', fw: '', fc: '', fl: ''})}><${Ic} n="b-x" />Bỏ lọc</button>`}</div>
  ${flt && list.length > 0 && html`<p class="dim" style="padding-top:14px">${far ? `${list.length} khoản trong mọi tháng` : `${list.length} khoản`}${f.e > 0 ? `, chi ${vnd(f.e)}` : ''}${f.i > 0 ? `, thu ${vnd(f.i)}` : ''}${fx.e > 0 ? `, chi dự kiến ${vnd(fx.e)}` : ''}${fx.i > 0 ? `, thu dự kiến ${vnd(fx.i)}` : ''}${S.fk === 'x' ? `, tiền ra ${vnd(io(-1))}, tiền vào ${vnd(io(1))}` : ''}</p>`}
  ${list.length ? html`<${DayList} list=${list.slice(0, cap)} />` : html`<div class="empty"><b>${flt ? 'Không có khoản nào khớp' : `${perName(ym)} chưa có khoản nào`}</b>${flt ? 'Thử từ khác hoặc bỏ bớt bộ lọc.' : 'Bấm nút dấu cộng bên dưới để ghi.'}</div>`}
  ${list.length > cap && html`<br /><button type="button" class="btn s" onClick=${() => set({more: S.more + 1})}>Xem thêm</button>`}</div></div>`;
}

/* ---------- Báo cáo ---------- */
const nice = v => { const r = Math.max(v, 1) / 3, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].find(x => x * p >= r) * p, n = Math.max(1, Math.ceil(v / s)); return [n * s, Array.from({length: n + 1}, (_, i) => i * s)]; };
const Cols = ({list, sel, on}) => {
  const [max, ticks] = nice(Math.max(...list.flatMap(x => [x.i, x.e])));
  return html`<div class="leg"><span><i class="bi"></i>Thu</span><span><i class="be"></i>Chi</span></div><div class="chart" style="padding-bottom:32px"><div class="plot">${ticks.map(v => html`<s style=${`bottom:${v / max * 100}%`}><em>${hid() ? '' : v ? (brief(v)) : '0'}</em></s>`)}<div class="colb">${list.map(x => html`<button type="button" aria-pressed=${x.id === sel} aria-label=${`${perName(x.id)}: thu ${vnd(x.i)}, chi ${vnd(x.e)}`} onClick=${() => on(x.id)}><i class="bi" style=${`height:${x.i / max * 100}%`}></i><i class="be" style=${`height:${x.e / max * 100}%`}></i><em>${x.l}</em></button>`)}</div></div></div>`;
};
const Days = ({ym, list}) => {
  const [a, b] = range(ym), n = days(a, b) + 1, v = Array(n).fill(0); for (const t of list) if (t.k === 'e') v[days(a, t.d)] += t.a;
  const run = ym === cur() ? days(a, today()) + 1 : n, max = Math.max(...v, 1), sum = v.reduce((x, y) => x + y, 0), avg = sum / run, i = S.day ? Math.min(n, S.day) - 1 : v.indexOf(max), d = addD(a, i);
  const at = e => { const r = e.currentTarget.getBoundingClientRect(); set({day: Math.max(1, Math.min(n, Math.floor((e.clientX - r.left) / r.width * n) + 1))}); };
  return html`<div class="pick" aria-live="polite"><b>${dLabel(d)}: ${vnd(v[i])}</b><span class="dim">Trung bình ${vnd(Math.round(avg / 1000) * 1000)} mỗi ngày</span></div>
  <div class="days" tabindex="0" role="slider" aria-label="Chi theo ngày" aria-valuemin="1" aria-valuemax=${n} aria-valuenow=${i + 1} aria-valuetext=${`${dLabel(d)}: ${vnd(v[i])}`} onPointerDown=${at} onPointerMove=${e => (e.buttons || e.pointerType === 'mouse') && at(e)} onKeyDown=${e => { const k = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (k) { e.preventDefault(); set({day: Math.max(1, Math.min(n, i + 1 + k))}); } }}>${v.map((x, j) => html`<i class=${j === i ? 'on' : ''} style=${`height:${x / max * 100}%`}></i>`)}<s style=${`bottom:${avg / max * 100}%`}></s></div><div class="dx"><span>${dm(a)}</span><span>${dm(addD(a, Math.floor(n / 2)))}</span><span>${dm(b)}</span></div>`;
};
const CatBars = ({list, k, on, cap = 99}) => { const m = byCat(list, k), sum = m.reduce((s, x) => s + x[1], 0), max = m[0]?.[1] || 1, rest = m.slice(cap).reduce((s, x) => s + x[1], 0); return html`<div>${m.slice(0, cap).map(([id, a]) => html`<${Bar} i=${cat(id).i} c=${cat(id).c} n=${cat(id).n} pct=${(m.length > 1 ? Math.min(99, Math.max(1, Math.round(a / sum * 100))) : 100) + '%'} a=${num(a)} v=${a} max=${max} cls=${k === 'e' ? 'w3' : ''} on=${on && (() => on(id))} />`)}${rest > 0 && html`<p class="dim" style="padding-top:4px">${m.length - cap} mục khác: ${vnd(rest)}, ${Math.round(rest / sum * 100)}%</p>`}</div>`; };
function finding(e, prev, list, name) {
  const pe = total(prev).e; if (!pe || !e) return '';
  const diff = e - pe, up = diff > 0; if (Math.abs(diff) < pe * .02) return `Chi gần bằng ${name}.`;
  const now = Object.fromEntries(byCat(list, 'e')), old = Object.fromEntries(byCat(prev, 'e'));
  const best = [...new Set([...Object.keys(now), ...Object.keys(old)])].map(c => [c, (now[c] || 0) - (old[c] || 0)]).sort((a, b) => up ? b[1] - a[1] : a[1] - b[1])[0];
  return `Chi ${up ? 'nhiều' : 'ít'} hơn ${name} ${vnd(Math.abs(diff))}, ${up ? 'tăng' : 'giảm'} nhiều nhất ở ${cat(best[0]).n} (${vnd(Math.abs(best[1]))}).`;
}
function Report() {
  const now = cur(), y = S.rep === 'y', ym = S.ym || now, yr = S.yr || +now.slice(0, 4), yl = v => Array.from({length: 12}, (_, i) => listOf(`${v}-${p2(i + 1)}`)).flat();
  const list = y ? yl(yr) : listOf(ym), s = total(list), px = total(y ? D.later.filter(t => periodOf(t.d).slice(0, 4) === String(yr)) : planOf(ym)), had = y ? yl(yr - 1) : [], pv = y ? {all: yr === +now.slice(0, 4) ? had.filter(t => t.d.slice(5) <= today().slice(5)) : had, part: yr === +now.slice(0, 4) && today().slice(5) !== '12-31'} : before(ym);
  const say1 = finding(s.e, pv.all, list, (pv.part ? 'cùng kỳ ' : '') + (y ? 'năm trước' : 'tháng trước'));
  let end = now; while (ym < addM(end, -5)) end = addM(end, -1);
  const ms = (y ? Array.from({length: 12}, (_, i) => `${yr}-${p2(i + 1)}`) : Array.from({length: 6}, (_, i) => addM(end, i - 5))).map(id => ({id, l: (y ? '' : 'T') + +id.slice(5), ...total(listOf(id))}));
  const openC = id => go('book', {fk: '', fw: '', fc: id, fl: '', q: ''});
  return html`<div class="page"><header class="top field" style="position:static"><div class="w"><${Seg} label="Xem theo" v=${S.rep} on=${v => set({rep: v})} opts=${[['m', 'Theo tháng'], ['y', 'Theo năm']]} />
    ${y ? html`<div class="mnav"><button type="button" class="ib" aria-label="Năm trước" onClick=${() => set({yr: yr - 1})}><${Ic} n="b-caret-left" /></button><h1>Năm ${yr}</h1><button type="button" class="ib" aria-label="Năm sau" disabled=${yr >= +now.slice(0, 4)} onClick=${() => set({yr: yr + 1})}><${Ic} n="b-caret-right" /></button></div>` : html`<${Nav} />`}
    <${Sums} s=${s} />${px.i || px.e ? html`<p class="sub" style="text-align:center;padding-top:8px">Số thực tế đến hôm nay. Dự kiến thêm: ${[px.i && `thu ${vnd(px.i)}`, px.e && `chi ${vnd(px.e)}`].filter(Boolean).join(', ')}</p>` : ''}</div></header>
  <div class="w">${!s.i && !s.e ? html`<div class="empty"><b>${y ? `Năm ${yr}` : perName(ym)} chưa có số liệu</b>Ghi vài khoản là báo cáo tự hiện ở đây.</div>` : html`
    ${(say1 || s.i > 0) && html`<section class="sec"><p style="font-size:1.12rem;font-weight:600;line-height:1.45">${s.i > 0 && (s.net >= 0 ? `Giữ lại được ${Math.round(s.net / s.i * 100)}% số tiền thu vào. ` : `Chi vượt thu ${vnd(-s.net)}. `)}${say1}</p></section>`}
    ${s.e > 0 && html`<section class="sec"><${Hd} t="Tiền chi vào đâu" /><${CatBars} list=${list} k="e" on=${!y && openC} /></section>`}
    <section class="sec"><${Hd} t=${y ? 'Thu và chi từng tháng' : 'Sáu tháng gần đây'} /><${Cols} list=${ms} sel=${y ? '' : ym} on=${id => { if (id <= now) set({rep: 'm', ym: id === now ? null : id, day: 0}); }} /></section>
    ${!y && s.e > 0 && html`<section class="sec"><${Hd} t="Chi từng ngày" /><${Days} ym=${ym} list=${list} /></section>`}
    ${list.some(t => t.l) && html`<section class="sec"><${Hd} t="Theo nhãn" /><div>${[...D.lab.keys()].map(n => [n, list.filter(t => t.l === n)]).filter(x => x[1].length).map(([n, l]) => html`<button type="button" class="row" onClick=${() => push('label', {n})}><${Tile} i="ticket" c="4" /><span class="tx"><b>${n}</b><span>${l.length} khoản</span></span><span class="am">${num(total(l).e)}</span></button>`)}</div></section>`}
    ${list.some(t => t.v) && html`<section class="sec"><${Hd} t="Mua, bán tài sản" /><p class="dim">Không tính vào thu, chi ở trên, vì chỉ là đổi giữa tiền và tài sản.</p><div>${list.filter(t => t.v).map(t => html`<${Row} t=${t} day />`)}</div></section>`}
    ${list.some(t => t.k === 'x' && !t.v) && html`<section class="sec"><${Hd} t="Vay / cho vay" /><p class="dim">Không tính vào thu, chi ở trên.</p><div>${Object.entries(LM).map(([k, m]) => [m, list.reduce((s, t) => s + (t.k === 'x' && !t.v && modeOf(t) === k ? t.a : 0), 0)]).filter(x => x[1]).map(([m, a]) => html`<div class="row"><${Tile} i=${m.i} c=${m.c} /><span class="tx"><b>${m.t}</b></span><span class="am">${((m.o > 0 ? '+' : '−') + nf(a))}</span></div>`)}</div></section>`}
    ${s.i > 0 && html`<section class="sec"><${Hd} t="Tiền thu từ đâu" /><${CatBars} list=${list} k="i" on=${!y && openC} /></section>`}`}
    ${D.tx.length > 0 && html`<section class="sec"><${Hd} t="Tài sản ròng theo tháng" /><${NetLine} /></section>`}
    ${!y && html`<${Sources} ym=${ym} /><${Closing} ym=${ym} />`}
  </div></div>`;
}

/* each source of income over six months */
function Sources({ym}) {
  const ms = Array.from({length: 6}, (_, i) => addM(ym, i - 5)), by = ms.map(m => Object.fromEntries(byCat(listOf(m), 'i'))), ids = [...new Set(by.flatMap(Object.keys))].sort((a, b) => (by[5][b] || 0) - (by[5][a] || 0)); if (!ids.length) return '';
  return html`<section class="sec"><${Hd} t="So sánh nguồn thu" /><p class="dim">Sáu tháng đến ${perName(ym).toLowerCase()}</p>${ids.map(id => { const v = by.map(b => b[id] || 0), max = Math.max(...v), d = v[5] - v[4]; return html`<div class="src"><div class="l"><b>${cat(id).n}</b><span class="a">${num(v[5])}</span></div><p class="dim">${v[4] || v[5] ? d ? `${d > 0 ? 'Tăng' : 'Giảm'} ${vnd(Math.abs(d))} so với tháng trước` : 'Bằng tháng trước' : 'Hai tháng gần nhất không có'}</p><div class="mini">${v.map((x, i) => html`<span title=${`${perName(ms[i])}: ${vnd(x)}`} aria-label=${`${perName(ms[i])}: ${vnd(x)}`} role="img"><i class="bi" style=${`height:${x ? Math.max(3, x / max * 50) : 0}%`}></i><em>${hid() ? '' : x ? (brief(x)) : '0'}</em><em>T${+ms[i].slice(5)}</em></span>`)}</div></div>`; })}</section>`;
}
function Closing({ym}) {
  const l = closes().filter(c => c.ym === ym), rest = closes().filter(c => c.ym !== ym), row = c => { const ch = drifted(c).length, off = wOf(c).filter(([, w]) => w.r != null && w.r !== w.b).length; return html`<button type="button" class="row" onClick=${() => push('closed', {id: c.id})}><span class="tx"><b>${perName(c.ym)}</b><span class=${ch ? 'cwarn' : ''}>${ch ? 'Sổ đã thay đổi sau khi chốt' : `Chốt lúc ${when(c.s)}${off ? `, ${off} ví lệch` : ''}`}</span></span><span class="am">${num(c.i - c.e)}</span></button>`; };
  return html`<section class="sec"><${Hd} t="Chốt kỳ" />${l.length ? html`<div>${l.map(row)}</div>` : html`<p class="dim" style="padding-bottom:12px">Đối chiếu số trong sổ với tiền thật và lưu lại để so về sau.</p>`}<button type="button" class="btn s" onClick=${() => push('close', {ym})}>${l.length ? 'Chốt lại' : `Chốt ${perName(ym).toLowerCase()}`}</button>${rest.length > 0 && html`<div class="day"><span>Các kỳ khác</span></div>${rest.slice(0, 12).map(row)}`}</section>`;
}

/* ---------- Kế hoạch ---------- */
function Plan() {
  const V = {bud: Budgets, jar: Jars, rec: Recs, debt: Debts}[S.plan];
  return html`<div class="page"><header class="top field"><div class="w"><div class="bar"><h1>Kế hoạch</h1></div><${Seg} cls="free" label="Mục" v=${S.plan} on=${v => go('plan', {plan: v})} opts=${[['bud', 'Hạn mức'], ['jar', 'Hũ'], ['rec', 'Định kỳ'], ['debt', 'Vay nợ']]} /></div></header><div class="w"><${V} /></div></div>`;
}
const LimRow = ({id, v, max}) => { const c = cat(id), left = max - v; return html`<${Bar} i=${c.i} c=${c.c} n=${c.n} a=${left < 0 ? `Vượt ${num(-left)}` : `Còn ${num(left)}`} ac=${left < 0 ? 'cout' : v >= max * .8 ? 'cwarn' : ''} v=${v} max=${max} cls=${lvl(v, max)} sub=${`Đã chi ${num(v)} trên ${num(max)}`} on=${() => push('bud', {c: id, v: max})} />`; };
function Budgets() {
  const m = Object.fromEntries(byCat(listOf(cur()), 'e')), set1 = Object.keys(D.bud.c).filter(id => D.cats[id]).sort((a, b) => (m[b] || 0) / D.bud.c[b] - (m[a] || 0) / D.bud.c[a]), rest = catList('e').filter(c => !D.bud.c[c.id]).sort((a, b) => avg3(b.id) - avg3(a.id));
  return html`<section class="sec"><${Left} />${D.bud.all > 0 && html`<br /><button type="button" class="btn s" onClick=${() => push('bud', {c: 'all', v: D.bud.all})}>Sửa hạn mức cả tháng</button>`}</section>
  ${set1.length > 0 && html`<section class="sec"><${Hd} t=${`Hạn mức từng mục, tháng ${+cur().slice(5)}`} /><div>${set1.map(id => html`<${LimRow} id=${id} v=${m[id] || 0} max=${D.bud.c[id]} />`)}</div></section>`}
  <section class="sec"><${Hd} t=${set1.length ? 'Đặt thêm cho mục khác' : 'Hạn mức từng mục'} /><div>${rest.slice(0, S.more ? 99 : 5).map(c => html`<button type="button" class="row" onClick=${() => push('bud', {c: c.id, v: 0})}><${Tile} i=${c.i} c=${c.c} /><span class="tx"><b>${c.n}</b>${avg3(c.id) > 0 && html`<span>Thường chi ${vnd(avg3(c.id))} mỗi tháng</span>`}</span><span class="lnk">Đặt</span></button>`)}</div>${rest.length > 5 && !S.more && html`<button type="button" class="lnk" onClick=${() => set({more: 1})}>Xem hết danh mục</button>`}</section>`;
}
/* average month over the last three finished ones that have records */
const avg3 = id => { let s = 0, n = 0; for (let i = 1; i < 4; i++) { const l = listOf(addM(cur(), -i)); if (l.length) { n++; s += id === 'all' ? total(l).e : l.reduce((x, t) => x + (t.k === 'e' && t.c === id ? t.a : 0), 0); } } return n ? Math.round(s / n / 10000) * 10000 : 0; };
const PER = {m: 1, w: 52 / 12, y: 1 / 12}, monthly = l => l.filter(r => !r.off).reduce((s, r) => s + r.a * PER[r.f], 0);
const SUBS = [['Netflix', 'vui'], ['Spotify', 'vui'], ['ChatGPT', 'khac'], ['Claude', 'khac'], ['iCloud', 'mang'], ['Internet', 'mang']];
const RecRow = ({r}) => html`<button type="button" class="row" style=${r.off ? 'opacity:.6' : ''} onClick=${() => push('rec', {...r})}><${Tile} i=${cat(r.c).i} c=${cat(r.c).c} /><span class="tx"><b>${r.n || cat(r.c).n}</b><span class=${!r.off && r.next < today() ? 'cout' : ''}>${r.off ? 'Đang tạm dừng' : (r.sub ? `Gia hạn ${dm(r.next)}, ${dueText(r.next).toLowerCase()}` : dueText(r.next)) + (r.f === 'm' ? '' : ' · ' + FREQ[r.f].toLowerCase())}</span></span><span class=${'am ' + (r.k === 'i' ? 'cin' : '')}>${((r.k === 'i' ? '+' : '−') + nf(r.a))}</span></button>`;
function Recs() {
  const subs = D.rec.filter(r => r.sub), rest = D.rec.filter(r => !r.sub), m = monthly(subs), on = subs.filter(r => !r.off).length;
  return html`${D.rec.length > 0 && html`<section class="sec two"><div class="zone"><span class="dim">Chi cố định</span><${Fig} two n=${monthly(D.rec.filter(r => r.k === 'e'))} /><span class="dim">mỗi tháng</span></div><div class="zone"><span class="dim">Thu cố định</span><${Fig} two n=${monthly(D.rec.filter(r => r.k === 'i'))} /><span class="dim">mỗi tháng</span></div></section>`}
  <section class="sec"><button type="button" class="zone ask" onClick=${() => push('fore', {n: 30})}><${Tile} i="chart-line-up" c="0" /><span class="tx"><b>Dự báo dòng tiền</b><span>30, 60, 90 ngày tới</span></span><${Ic} n="b-caret-right" /></button>${D.rec.length > 0 && html`<br /><button type="button" class="btn s" onClick=${() => push('cal')}><${Ic} n="r-calendar-check" />Nhắc bằng lịch điện thoại</button>`}</section>
  <section class="sec"><${Hd} t="Dịch vụ đăng ký" a="Thêm" on=${() => push('rec', {k: 'e', a: 0, c: '', w: lastW('e'), n: '', f: 'm', next: today(), sub: true})} />
    ${subs.length ? html`<p class="dim">${on} đang dùng${subs.length - on ? `, ${subs.length - on} tạm dừng` : ''}. Khoảng ${vnd(m)} mỗi tháng, ${vnd(m * 12)} mỗi năm.</p><div>${subs.map(r => html`<${RecRow} r=${r} />`)}</div>` : html`<p class="dim">Netflix, Spotify, iCloud, Internet… ghi vào đây để biết mỗi năm tốn bao nhiêu.</p>`}</section>
  <section class="sec"><${Hd} t="Thu chi định kỳ" a="Thêm" on=${() => push('rec', {k: 'e', a: 0, c: '', w: lastW('e'), n: '', f: 'm', next: today()})} />${rest.length ? html`<div>${rest.map(r => html`<${RecRow} r=${r} />`)}</div>` : html`<div class="empty"><b>Chưa có khoản định kỳ</b>Thêm lương, tiền nhà, điện nước, học phí. Gần đến hạn, khoản đó hiện ở trang Tổng quan, bấm Ghi là vào sổ.</div>`}</section>`;
}
/* only the part the due day is for can be late */
const dueD = d => { const v = d.loose ? Core.principal(d, D.tx).due(today()) : d.own, t = d.due ? dueText(d.due) : ''; return !v || !t ? '' : v < d.own ? `. ${vnd(v)} ${t[0].toLowerCase()}${t.slice(1)}` : `. ${t}`; };
const aheadD = d => (d.own === d.left ? '' : `. Sau các khoản ghi trước còn ${leftF(d)}`) + (d.need && d.slip ? `. Lần ${d.dir === 'lend' ? 'thu' : 'trả'} ghi ngày ${dm(d.slip)} là sau hạn` : '');
function Debts() {
  const paid = D.debts.filter(d => !d.left && !d.own), due0 = k => D.debts.filter(d => d.dir === k && (d.left || d.own));
  const one = d => html`<${Bar} i="handshake" c=${d.dir === 'lend' ? 0 : 1} n=${d.who} a=${d.left || d.own ? `Còn ${d.cu ? curF(d.cn, d.cu) : num(d.own)}` : 'Đã xong'} v=${d.done} max=${d.a} sub=${`${d.cu ? `${d.own ? `Bằng ${vnd(d.own)} lúc vay` : curF(d.ca, d.cu)}` : `Đã trả ${num(d.done)} trên ${num(d.a)}`}${dueD(d)}${aheadD(d)}`} on=${() => push('debt', {id: d.id})} />`;
  return html`<section class="sec"><${Loans} /></section>
  ${!D.debts.length && html`<section class="sec"><div class="empty"><b>Chưa có khoản vay nào</b>Cho ai mượn tiền hoặc đi vay thì ghi ở đây, trả bớt lần nào ghi lần đó. Tiền vay, trả không tính vào thu, chi.</div></section>`}
  ${['lend', 'borrow'].map(k => due0(k).length > 0 && html`<section class="sec"><${Hd} t=${k === 'lend' ? 'Người ta nợ mình' : 'Mình nợ người ta'} />${due0(k).map(one)}</section>`)}
  ${paid.length > 0 && html`<section class="sec"><${Hd} t="Đã xong" />${paid.map(one)}</section>`}`;
}
/* Jars. A jar is a share of the income, not a wallet: wallets and their balances never change because of it. */
const JT = {
  six: {t: '6 hũ', s: 'Thiết yếu 55%, năm hũ còn lại 5 đến 10%', l: [['Thiết yếu', 55, 'house', 0, '*'], ['Hưởng thụ', 10, 'ticket', 4, 'cf mua vui'], ['Học tập', 10, 'graduation-cap', 5, ''], ['Tiết kiệm dài hạn', 10, 'piggy-bank', 2, ''], ['Đầu tư', 10, 'chart-line-up', 3, ''], ['Cho đi', 5, 'hand-heart', 1, 'hh']]},
  three: {t: '3 hũ', s: 'Cần thiết 50%, mong muốn 30%, để dành 20%', l: [['Cần thiết', 50, 'house', 0, '*'], ['Mong muốn', 30, 'ticket', 4, 'cf mua vui'], ['Để dành', 20, 'piggy-bank', 2, '']]},
  own: {t: 'Tự đặt từ đầu', s: 'Bao nhiêu hũ và tỷ lệ nào cũng được', l: [['', '', 'wallet', 0, '*'], ['', '', 'piggy-bank', 2, '']]},
};
const pc = p => String(p).replace('.', ',') + '%', rdPc = s => { const n = +String(s ?? '').replace(',', '.'); return String(s ?? '').trim() && n >= 0 && n <= 100 ? Core.jarPct(n) / 10 : null; };
const jarRaw = () => D.cfg.jars || null, putJars = (next, msg, close) => { const was = jarRaw(); return done([cfgOp({jars: Core.diff(was, next)})], msg, [['cfg', {jars: was ? Core.diff(next, was) : null}]], close); }, copyJ = () => JSON.parse(JSON.stringify(jarRaw() || {}));
const JarRow = () => { const low = D.jar.list.filter(j => j.bal < 0); return html`<button type="button" class="zone ask" onClick=${() => go('plan', {plan: 'jar'})}><${Tile} i="piggy-bank" c="2" /><span class="tx"><b>${D.jar.list.length} hũ còn ${vnd(D.jar.sum)}</b><span class=${low.length ? 'cout' : ''}>${low.length ? `${low[0].n} đang âm ${vnd(-low[0].bal)}` : D.jar.mIn ? `Tháng này đã chia ${vnd(D.jar.mIn)}` : 'Chưa có thu nhập tháng này'}</span></span><${Ic} n="b-caret-right" /></button>`; };
const newJars = k => { const t = JT[k]; push('jarS', {k, from: range(cur())[0], eff: 'now', x: {}, rows: t.l.map(([n, p, i, c, m], s) => ({id: uid() + s, n, p: String(p), i, c, m}))}); };
const editJars = () => { const J = jarRaw(); push('jarS', {old: 1, from: D.jar.from, from0: D.jar.from, eff: 'now', x: {...J.x}, gone: [], rows: D.jar.list.map(j => ({id: j.id, n: j.n, p: String(j.p).replace('.', ','), i: j.i, c: j.c, old: 1}))}); };
/* a jar with an amount to reach, and by when */
const jarNeed = j => { if (!j.g || !j.e || j.e <= today() || j.bal >= j.g) return ''; const n = Math.max(1, Math.round(days(today(), j.e) / 30.44)); return `Mỗi tháng cần ${vnd(Math.ceil((j.g - j.bal) / n / 10000) * 10000)} để kịp ${dm(j.e)}`; }, jarGot = j => j.bal >= j.g ? 'Đã đủ số tiền cần' : `${Math.floor(Math.max(0, j.bal) / j.g * 100)}% của ${vnd(j.g)}`;
const JarBar = ({j}) => { const had = j.bal + j.mOut; return html`<${Bar} i=${j.i} c=${j.c} n=${j.n} pct=${pc(j.p)} a=${j.bal < 0 ? `Âm ${num(-j.bal)}` : num(j.bal)} ac=${j.bal < 0 ? 'cout' : ''} v=${Math.max(0, j.bal)} max=${j.g || Math.max(had, 1)} sub=${j.g ? jarGot(j) : `Chia ${num(j.mIn)}, đã dùng ${num(j.mOut)}`} on=${() => push('jar', {id: j.id})} />`; };
function Jars() {
  const J = D.jar, old = jarRaw();
  if (!J) return html`<section class="sec"><div class="empty"><b>Chia thu nhập vào từng hũ</b>Ghi một khoản thu là app tự chia theo tỷ lệ của bạn. Ghi khoản chi thì hũ tương ứng tự trừ. Tiền vẫn nằm nguyên trong các ví.</div>${old?.off && Object.values(old.l || {}).some(j => j && !j.to) && html`<br /><button type="button" class="btn" onClick=${() => { const n = copyJ(); delete n.off; putJars(n, 'Đã bật lại chia hũ.', null); }}>Bật lại các hũ cũ</button>`}</section>
    <section class="sec"><${Hd} t="Bắt đầu từ" /><div>${Object.entries(JT).map(([k, t]) => html`<button type="button" class="row" onClick=${() => newJars(k)}><${Tile} i=${{six: 'piggy-bank', three: 'target', own: 'wrench'}[k]} c=${{six: 2, three: 4, own: 5}[k]} /><span class="tx"><b>${t.t}</b><span>${t.s}</span></span><${Ic} n="b-caret-right" /></button>`)}</div><p class="dim" style="padding-top:10px">Mẫu nào cũng đổi được tên, số hũ và tỷ lệ.</p></section>`;
  return html`<section class="sec"><div class="zone"><span class="dim">Còn trong ${J.list.length} hũ</span><${Fig} n=${J.sum} /><div class="jsum" aria-hidden="true">${J.list.filter(j => j.p > 0).map(j => html`<i class=${'c' + j.c} style=${`flex:${j.p}`}></i>`)}</div><p class="dim">${J.mIn ? `Tháng này đã chia ${vnd(J.mIn)}.` : 'Chưa có thu nhập nào để chia tháng này.'} Tính từ ${dm(J.from)}.</p></div></section>
  <section class="sec"><${Hd} t="Các hũ" a="Sửa tỷ lệ" on=${editJars} /><div>${J.list.map(j => html`<${JarBar} j=${j} />`)}</div>${J.free > 0 && html`<button type="button" class="tip" onClick=${() => push('jarC', {c: {...jarRaw().c}})}><${Ic} n="i-warning-circle" c="cwarn" /><span>${vnd(J.free)} đã chi chưa trừ vào hũ nào. Chọn hũ cho danh mục.</span></button>`}</section>
  <section class="sec"><div class="stack">${J.list.length > 1 && html`<button type="button" class="btn s" onClick=${() => push('jarM', {f: '', t: '', a: 0})}><${Ic} n="i-arrows-left-right" />Chuyển giữa các hũ</button>`}<button type="button" class="btn s" onClick=${() => push('jarC', {c: {...jarRaw().c}})}><${Ic} n="r-tag" />Danh mục nào trừ vào hũ nào</button></div></section>`;
}

/* ---------- sheets ---------- */
const X = {};
X.ahead = () => {
  const a = Core.ahead(D.wal, D.tx, today()), s = total(D.later); if (!D.later.length) return html`<${Sheet} t="Ghi trước"><p>Không còn khoản nào ghi trước.</p><//>`;
  return html`<${Sheet} t="Ghi trước"><div class="two"><div class="zone"><span class="dim">Khả dụng hôm nay</span><${Fig} two n=${a.start} /></div><div class="zone"><span class="dim">Dự kiến ${dm(a.l[a.l.length - 1].d)}</span><span class=${a.end < 0 ? 'cout' : ''}><${Fig} two n=${a.end} /></span></div></div>
    <p class="dim" style="padding:12px 0">Các khoản này chưa tính vào số dư, báo cáo, hạn mức và hũ. Đến ngày thì tự tính.${s.i || s.e ? ` Thu dự kiến ${vnd(s.i)}, chi dự kiến ${vnd(s.e)}.` : ''}</p>
    ${a.l.map(x => html`<div class="day" key=${x.d}><span>${dLabel(x.d)}</span><span>còn ${vnd(x.v)}</span></div>${x.l.map(t => html`<${Row} t=${t} key=${t.id} />`)}`)}<br />
    <button type="button" class="btn s" onClick=${() => push('fore', {n: 30})}>Dự báo dòng tiền</button><p class="dim" style="padding-top:12px;font-size:.92rem">Chỉ cộng trừ các khoản đã ghi. Khoản định kỳ, công nợ và thẻ nằm trong Dự báo dòng tiền.</p><//>`;
};
X.jarS = ({f}) => {
  const sum = f.rows.reduce((s, r) => s + Core.jarPct(rdPc(r.p) || 0), 0) / 10, put = (i, p) => setF({rows: f.rows.map((r, j) => j === i ? {...r, ...p} : r)}), J = jarRaw(), now = Object.fromEntries((f.old && D.jar?.list || []).map(j => [j.id, j.p])), changed = f.old && (f.gone.length || f.rows.some(r => (rdPc(r.p) ?? -1) !== (now[r.id] ?? 0)));
  const even = () => { const n = f.rows.length, b = Math.floor(1000 / n); setF({rows: f.rows.map((r, i) => ({...r, p: String((b + (i < 1000 - b * n ? 1 : 0)) / 10).replace('.', ',')}))}); };
  const drop = i => { const r = f.rows[i], rows = f.rows.filter((_, j) => j !== i); setF({rows, gone: (r.old ? [...(f.gone || []), {id: r.id, n: r.n, to: rows[0].id}] : f.gone)?.map(g => rows.some(x => x.id === g.to) ? g : {...g, to: rows[0].id})}); };
  const save = () => {
    const names = f.rows.map(r => r.n.trim()); if (names.some(n => !n)) return setF({err: 'Đặt tên cho từng hũ'}); if (new Set(names.map(n => n.toLowerCase())).size < names.length) return setF({err: 'Hai hũ đang trùng tên'});
    if (f.rows.some(r => rdPc(r.p) == null)) return setF({err: 'Tỷ lệ là số từ 0 đến 100'}); if (sum !== 100) return setF({err: sum < 100 ? `Còn ${pc(Core.jarPct(100 - sum) / 10)} chưa chia vào hũ nào` : `Tổng đang vượt ${pc(Core.jarPct(sum - 100) / 10)}`});
    if (!f.from) return setF({err: 'Chọn ngày bắt đầu'}); if (f.from > today()) return setF({err: 'Ngày bắt đầu không được sau hôm nay'});
    const n = f.old ? copyJ() : {m: {}}, pct = Object.fromEntries(f.rows.map(r => [r.id, rdPc(r.p)]).filter(([, p]) => p > 0)); n.l = {...(f.old ? n.l : {})};
    f.rows.forEach((r, s) => { n.l[r.id] = {...n.l[r.id], n: r.n.trim(), i: r.i, c: r.c, s: s + 1}; }); for (const g of f.gone || []) n.l[g.id] = {...n.l[g.id], to: g.to};
    n.v = Core.jarPlan(f.old ? n.v : null, f.from, !f.old ? f.from : changed ? f.eff === 'month' ? range(cur())[0] : today() : Object.keys(n.v).filter(d => n.v[d]).sort().at(-1), pct); n.x = f.x;
    if (!f.old) { n.c = {}; for (const r of f.rows) for (const c of (r.m || '').split(' ')) if (c && c !== '*') n.c[c] = r.id; const rest = (f.rows.find(r => r.m === '*') || f.rows[0]).id; for (const c of Object.values(D.cats)) if (c.k === 'e') n.c[c.id] ||= rest; }
    putJars(n, f.old ? 'Đã sửa các hũ.' : `Đã lập ${f.rows.length} hũ. Thu nhập từ ${dm(f.from)} được chia tự động.`);
  };
  return html`<${Sheet} t=${f.old ? 'Hũ và tỷ lệ' : 'Lập hũ'} left="Hủy" foot=${html`<p class=${'jt ' + (sum === 100 ? 'cin' : 'cout')} role="status">${sum === 100 ? 'Đã chia đủ 100%' : sum < 100 ? `Đã chia ${pc(sum)}, còn ${pc(Core.jarPct(100 - sum) / 10)}` : `Đã chia ${pc(sum)}, vượt ${pc(Core.jarPct(sum - 100) / 10)}`}</p><${Save} on=${save} />`}>
    <div class="jr h"><span class="lb">Tên hũ</span><span class="lb">Tỷ lệ</span></div>
    ${f.rows.map((r, i) => html`<div class="jr" key=${r.id}><span class=${'dot c' + r.c}></span><input id=${'j-n' + i} class="inp" type="text" maxlength="24" autocomplete="off" aria-label=${`Tên hũ ${i + 1}`} placeholder=${`Hũ ${i + 1}`} value=${r.n} onInput=${e => put(i, {n: e.target.value})} /><span class="pc"><input id=${'j-p' + i} class="inp" type="text" inputmode="decimal" maxlength="4" autocomplete="off" aria-label=${`Tỷ lệ hũ ${i + 1}, phần trăm`} placeholder="0" value=${r.p} onInput=${e => put(i, {p: e.target.value})} /><i>%</i></span><button type="button" aria-label=${`Bỏ hũ ${r.n || i + 1}`} disabled=${f.rows.length < 2} onClick=${() => drop(i)}><${Ic} n="b-x" /></button></div>`)}
    <div class="two">${f.rows.length < 12 ? html`<button type="button" class="btn s" onClick=${() => setF({rows: [...f.rows, {id: uid(), n: '', p: '', i: 'wallet', c: [0, 1, 2, 3, 4, 5].find(c => !f.rows.some(r => r.c === c)) ?? f.rows.length % 6}]})}><${Ic} n="b-plus" />Thêm hũ</button>` : html`<span></span>`}<button type="button" class="btn s" onClick=${even}>Chia đều</button></div><br />
    ${(f.gone || []).map((g, i) => html`<${Pick} id=${'j-g' + i} label=${`Gộp hũ ${g.n} vào`} v=${g.to} on=${to => setF({gone: f.gone.map((x, j) => j === i ? {...x, to} : x)})} opts=${f.rows.map((r, i) => [r.id, r.n || `Hũ ${i + 1}`])} />`)}
    ${changed && html`<span class="lb">Dùng tỷ lệ mới cho thu nhập</span><${Seg} label="Dùng tỷ lệ mới từ" v=${f.eff} on=${eff => setF({eff})} opts=${[['now', 'Từ hôm nay'], ['month', 'Từ đầu tháng']]} /><br />`}
    <${DateF} id="j-d" label="Chia thu nhập từ ngày" v=${f.from} on=${from => setF({from})} /><p class="hint" style="margin-top:-6px">Thu, chi trước ngày này không tính vào hũ. Lương về cuối tháng trước thì lùi ngày lại.</p><br />
    <span class="lb">Khoản thu được chia</span>${catList('i').map(c => html`<${Tog} key=${c.id} t=${c.n} v=${Core.jarTakes({x: f.x}, c.id)} on=${v => setF({x: {...f.x, [c.id]: v ? 1 : 0}})} />`)}
    ${f.old && html`<br /><button type="button" class="btn s cout" onClick=${() => putJars({...copyJ(), off: 1}, 'Đã ngừng chia hũ. Giao dịch và ví không đổi.')}>Ngừng chia hũ</button>`}<//>`;
};
X.jar = ({f}) => {
  const j = D.jar?.list.find(j => j.id === f.id); if (!j) return html`<${Sheet} t="Hũ"><p>Hũ này không còn.</p><//>`;
  const mine = D.now.filter(t => t.k === 'e' && t.d >= D.jar.from && D.jar.jarOf(t) === j.id), got = D.now.map(t => [t, D.jar.split(t).find(x => x[0] === j.id)?.[1]]).filter(x => x[1]), mv = D.jar.moves.filter(m => m.f === j.id || m.t === j.id), nm = id => D.jar.list.find(x => x.id === id)?.n, go2 = D.trips.filter(t => t.j && D.jar.end(t.j) === j.id);
  return html`<${Sheet} t=${j.n} right="Sửa" onRight=${() => push('jarE', {id: j.id, n: j.n, i: j.i, c: j.c, g: j.g || 0, e: j.e || '', o: j.o || 0})}><div class="zone"><span class="dim">${j.bal < 0 ? 'Đã dùng quá' : 'Còn trong hũ'}</span><span class=${j.bal < 0 ? 'cout' : ''}><${Fig} n=${Math.abs(j.bal)} /></span>${j.g > 0 && html`<${Meter} v=${Math.max(0, j.bal)} max=${j.g} /><span>${jarGot(j)}</span>`}<p class="dim">${jarNeed(j) || (j.p ? `Nhận ${pc(j.p)} thu nhập` : 'Không nhận thu nhập, chỉ nhận tiền chuyển từ hũ khác')}</p></div>
    <div><${Fact} t="Tháng này chia vào" v=${vnd(j.mIn)} /><${Fact} t="Tháng này đã dùng" v=${vnd(j.mOut)} /><${Fact} t=${`Tổng đã chia từ ${dm(D.jar.from)}`} v=${vnd(j.in)} />${j.o > 0 && html`<${Fact} t="Có sẵn từ trước" v=${vnd(j.o)} />`}</div><br />
    ${D.jar.list.length > 1 && html`<button type="button" class="btn s" onClick=${() => push('jarM', j.bal < 0 ? {f: '', t: j.id, a: -j.bal} : {f: j.id, t: '', a: 0})}><${Ic} n="i-arrows-left-right" />${j.bal < 0 ? 'Bù từ hũ khác' : 'Chuyển sang hũ khác'}</button>`}
    <br /><${Hd} t="Danh mục trừ vào hũ này" a="Sửa" on=${() => push('jarC', {c: {...jarRaw().c}})} /><p class="dim">${j.cats.filter(c => D.cats[c]).map(c => cat(c).n).join(', ') || (go2.length ? 'Chỉ dùng cho chuyến đi.' : 'Chưa có danh mục nào, nên hũ chỉ cộng dồn.')}</p>${go2.length > 0 && html`<br /><${Hd} t="Chuyến đi trừ vào hũ này" /><div class="stack">${go2.map(t => html`<${TripRow} key=${t.id} t=${t} />`)}</div><br />`}
    ${got.length > 0 && html`<${Hd} t="Đã chia vào" /><div>${got.slice(0, 5).map(([t, a]) => html`<div class="row" key=${t.id}><${Tile} i=${cat(t.c).i} c=${cat(t.c).c} /><span class="tx"><b>${t.n || cat(t.c).n}</b><span>${dm(t.d)}, từ ${vnd(t.a)}</span></span><span class="am cin">+${nf(a)}</span></div>`)}</div>`}
    ${mv.length > 0 && html`<${Hd} t="Chuyển giữa các hũ" /><div>${mv.slice(0, 20).map(m => html`<div class="row" key=${m.id}><span class="tx"><b>${m.f === j.id ? `Sang ${nm(m.t)}` : `Từ ${nm(m.f)}`}</b><span>${dm(m.d)}</span></span><span class="am">${m.f === j.id ? '−' : '+'}${nf(m.a)}</span><button type="button" class="ib" aria-label="Xóa lần chuyển này" onClick=${() => { const n = copyJ(); delete n.m[m.id]; putJars(n, 'Đã xóa lần chuyển.', null); }}><${Ic} n="r-trash" /></button></div>`)}</div>`}
    ${mine.length > 0 && html`<${Hd} t="Đã dùng" /><div>${mine.slice(0, 20).map(t => html`<${Row} t=${t} day key=${t.id} />`)}</div>`}<//>`;
};
X.jarE = ({f}) => {
  const save = () => { const n = copyJ(), m = f.n.trim(); if (!m) return setF({err: 'Đặt tên hũ trước'}); if (D.jar.list.some(j => j.id !== f.id && j.n.toLowerCase() === m.toLowerCase())) return setF({err: 'Đã có hũ tên này'}); n.l[f.id] = {...n.l[f.id], n: m, i: f.i, c: f.c, g: f.g || null, e: f.g && f.e || null, o: f.o || null}; putJars(n, 'Đã sửa hũ.'); };
  return html`<${Sheet} t="Sửa hũ" left="Hủy" foot=${html`<${Save} on=${save} />`}><${Text} id="j-n" label="Tên hũ" v=${f.n} on=${n => setF({n})} max=${24} />
    <${Money} id="j-g" label="Số tiền cần có" v=${f.g} on=${g => setF({g})} hint="Không bắt buộc. Dùng khi để dành cho một việc, ví dụ mua xe." />${f.g > 0 && html`<${DateF} id="j-e" label="Muốn đủ trước ngày" v=${f.e} on=${e => setF({e})} none="Không bắt buộc" />`}
    <${Money} id="j-o" label="Có sẵn từ trước" v=${f.o} on=${o => setF({o})} hint="Tiền đã để dành trước khi lập hũ. Số dư ví không đổi." /><${Look} f=${f} icons=${['piggy-bank', 'graduation-cap', 'wallet', ...ICONS]} /><//>`;
};
X.jarC = ({f}) => {
  const opts = [['', 'Không thuộc hũ nào'], ...D.jar.list.map(j => [j.id, j.n])], now = c => D.jar.list.some(j => j.id === f.c[c]) ? f.c[c] : D.jar.list.find(j => j.cats.includes(c) && f.c[c])?.id || '';
  const save = () => { const n = copyJ(); n.c = Object.fromEntries(Object.entries(f.c).filter(([, v]) => v)); putJars(n, 'Đã sửa danh mục của các hũ.'); };
  return html`<${Sheet} t="Danh mục và hũ" left="Hủy" foot=${html`<${Save} on=${save} />`}><p class="dim" style="padding-bottom:12px">Chi vào danh mục nào thì trừ hũ đó. Đổi ở đây thì các khoản đã ghi từ ${dm(D.jar.from)} cũng tính lại.</p>${Object.values(D.cats).filter(c => c.k === 'e' && (!c.x || D.used[c.id])).sort((a, b) => (a.s || 99) - (b.s || 99)).map(c => html`<${Pick} key=${c.id} id=${'j-c-' + c.id} label=${c.n} v=${now(c.id)} on=${v => setF({c: {...f.c, [c.id]: v}})} opts=${opts} />`)}<//>`;
};
X.jarM = ({f}) => {
  const o = D.jar.list.map(j => [j.id, `${j.n}, còn ${vnd(j.bal)}`]), from = D.jar.list.find(j => j.id === f.f);
  const save = () => { if (!f.f || !f.t || f.f === f.t) return setF({err: 'Chọn hai hũ khác nhau'}); if (!f.a) return setF({err: 'Nhập số tiền'}); if (f.a > from.bal) return setF({err: `Hũ ${from.n} chỉ còn ${vnd(from.bal)}`}); const n = copyJ(); n.m = {...n.m, [uid()]: {f: f.f, t: f.t, a: f.a, d: today(), s: Date.now()}}; putJars(n, `Đã chuyển ${vnd(f.a)} sang ${D.jar.list.find(j => j.id === f.t).n}. Số dư ví không đổi.`); };
  return html`<${Sheet} t="Chuyển giữa các hũ" left="Hủy" foot=${html`<${Save} on=${save} />`}><${Pick} id="j-f" label="Từ hũ" v=${f.f} on=${v => setF({f: v})} opts=${[['', 'Chọn hũ'], ...o]} /><${Pick} id="j-t" label="Sang hũ" v=${f.t} on=${t => setF({t})} opts=${[['', 'Chọn hũ'], ...o]} /><${Money} id="j-a" label="Số tiền" v=${f.a} on=${a => setF({a})} /><//>`;
};
/* ghi / sửa một khoản */
const OPS = {'/': ['b-divide', 'Chia'], '*': ['b-x', 'Nhân'], '-': ['b-minus', 'Trừ'], '+': ['b-plus', 'Cộng'], '=': ['b-equals', 'Bằng'], '<': ['i-backspace', 'Xóa một số'], '.': [null, 'Dấu phẩy']};
const PAD = ['1', '2', '3', '/', '<', '4', '5', '6', '*', '=', '7', '8', '9', '-', 'ok', '000', '0', '.', '+'];
const keyOf = e => /^\d$/.test(e.key) ? e.key : {'+': '+', '-': '-', '*': '*', x: '*', X: '*', '/': '/', ':': '/', ',': '.', '.': '.', '=': '=', Backspace: '<', Delete: 'C'}[e.key];
/* an amount the app filled in (what someone still owes) may be replaced; one typed by hand may not */
const fill = (f, a) => !typed(f) || f.auto ? {a: a || 0, q: undefined, eq: 0, auto: a ? 1 : 0} : {};
/* what choosing debt d (or none) puts in the amount; a foreign debt is repaid in its own currency */
const takes = (f, d) => { const was = f.k === 'x' && debt(f.b)?.cu; if (d?.cu) { if (was === d.cu && typed(f) && !f.auto) return {}; const cr = rateOf(d.cu, f.d); return {cu: d.cu, cr, crm: 0, ca: d.cl, a: Math.round(d.cl * cr), q: undefined, eq: 0, auto: 1}; } return was ? {cu: '', ca: 0, cr: 0, crm: 0, ...fill({auto: 1}, d?.left)} : f.cu ? {} : fill(f, d?.left); };
const owers = dir => D.debts.filter(d => d.left && d.dir === dir);
const pickMode = m => { const f = top().f, l = LM[m].pay ? owers(LM[m].dir) : [], d = l.length === 1 ? l[0] : null; setF({m, b: d?.id || '', sep: 0, ...(d ? {w: loanW(d)} : {}), ...takes(f, d)}); if (d?.cu) newRate(); };
const people = like => { const m = new Map(), q = plain(like).trim(); for (const d of [...D.debts].reverse()) { const k = plain(d.who).trim(); if (!m.has(k) && k !== q && k.includes(q)) m.set(k, d.who); } return [...m.values()].slice(0, 8); };
/* Typing "cà phê 35k" fills the amount, category, day and wallet. What was set by hand is never changed: qc, qd, qw hold what this filled in. */
const quick = n => {
  const f = top().f; if (f.old || f.rec || (f.k !== 'e' && f.k !== 'i')) return setF({n});
  const q = Core.readQuick(n, {cats: Object.values(D.cats), wallets: D.wal, txs: D.tx, today: today(), k: f.k, cu: f.cu}), o = {n, many: !f.cu && q.many && !typed(f)};
  const free0 = !typed(f) || f.auto, put = v => free0 ? {ca: v, a: Math.round(v * f.cr), q: undefined, eq: 0, auto: v ? 1 : 0} : {};
  if (f.cu) { if (q.a) Object.assign(o, put(q.a), {nq: free0 ? 1 : 0}); else if (f.nq) Object.assign(o, put(0), {nq: 0}); }
  else if (q.a) Object.assign(o, fill(f, q.a), {nq: !typed(f) || f.auto ? 1 : 0}); else if (f.nq) Object.assign(o, fill(f, 0), {nq: 0});
  const free = !f.c || f.c === f.qc; if (free) { if (q.c) Object.assign(o, {c: q.c, qc: q.c}, q.k !== f.k ? {k: q.k, w: f.w === lastW(f.k) ? lastW(q.k) : f.w} : {}); else if (f.qc) Object.assign(o, {c: '', qc: ''}); }
  if (q.d && (!f.d || f.d === f.qd)) { const d = q.d === today() ? '' : q.d; Object.assign(o, {d, qd: d}); } else if (!q.d && f.qd && f.d === f.qd) Object.assign(o, {d: '', qd: ''});
  if (q.w && (!f.w0 || f.w === f.w0)) Object.assign(o, {w: q.w, w0: q.w}); setF(o); if (f.cu && 'd' in o) newRate();
};
/* leaving the field: what was read moves out of the note */
const quickEnd = () => { const f = top()?.f; if (!f) return; const o = {kb: 0}; if (!f.old && !f.rec && (f.k === 'e' || f.k === 'i') && (f.nq || f.qd)) { const q = Core.readQuick(f.n, {cats: [], wallets: [], txs: [], today: today(), k: f.k, cu: f.cu}); if (!f.nq === !q.a) Object.assign(o, {n: q.n, nq: 0, qd: ''}); } setF(o); };
X.tx = ({f}) => {
  useEffect(() => { if (f.cu) newRate(); }, []);
  /* at once, not after the next paint: a key typed right after opening the sheet must not be lost */
  useLayoutEffect(() => { const kd = e => { if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.('input,select')) return; const k = keyOf(e); if (k) { e.preventDefault(); press(k); } else if (e.key === 'Enter' && !e.target.matches?.('button')) saveTx(); }; addEventListener('keydown', kd); return () => removeEventListener('keydown', kd); }, []);
  const io = f.k === 'e' || f.k === 'i', M = f.k === 'x' && LM[f.m], q = typed(f), sum = isSum(q), s = f.cu ? q && !sum ? showSum(q) : curR(f.ca || 0, '').trim() : raw(f.a), unit = f.cu || 'đ', fixed = M && (M.pay ? debt(f.b)?.cu : f.old), of = !q && !f.old && io ? often(f.k, f.cu) : [], many = D.wal.filter(w => !w.x).length > 1;
  const kind = k => {
    const clear = f.tp && k === 'x' && f.cu && !typed(f) ? {cu: '', ca: 0, cr: 0} : f.tp && k !== 'x' && k !== 't' && !f.cu && !typed(f) && !f.old ? tripF() : f.cu && (k === 't' || (f.k === 'x' && debt(f.b)?.cu)) ? {cu: '', ca: 0, cr: 0, crm: 0, q: undefined, a: 0, auto: 0} : f.auto && f.k === 'x' ? fill(f, 0) : {};
    if (k === 't') { const p = f.old?.to && wal(f.old.to) && f.old.to !== f.w ? {w: f.w, to: f.old.to} : pair(); setF(p ? {k, ...clear, ...p} : {err: 'Cần ít nhất hai ví đang dùng để chuyển tiền'}); }
    else if (k === 'x') setF({k, ...clear, c: '', m: 'lend', b: '', sep: 0, who: f.who || '', due: f.due || '', w: loanW()});
    else setF({k, ...clear, c: '', parts: null, w: f.w || lastW(k)});
  };
  const go = paidIn(f.old);
  const typing = {onFocus: () => setF({kb: 1}), onBlur: () => setF({kb: 0}), onKeyDown: e => e.key === 'Enter' && e.target.blur()};
  const wc = (key, all, none, lead) => html`<label class="chip">${lead && html`<em>${lead}</em>`}<${Ic} n=${'i-' + (wal(f[key]) ? wIcon(wal(f[key]))[1] : 'wallet')} /><span>${wName(f[key])}</span><${Ic} n="b-caret-down" c="cd" /><select id=${'tx-' + key} aria-label=${lead ? `${lead} ví` : M ? (M.o < 0 ? 'Lấy từ ví' : 'Tiền vào ví') : 'Ví'} value=${f[key]} onChange=${e => setF({[key]: e.target.value})}>${none && html`<option value="" selected=${!f[key]}>Không tính vào ví</option>`}${D.wal.filter(w => !w.x || w.id === f[key]).map(w => html`<option value=${w.id} selected=${w.id === f[key]}>${w.n} (${vnd(D.bal[w.id])})</option>`)}</select></label>`;
  const dc = html`<label class="chip"><${Ic} n="r-calendar-blank" /><span>${f.d ? (Math.abs(days(f.d, today())) < 2 ? dLabel(f.d) : `${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][toD(f.d).getDay()]}, ${dm(f.d)}`) : 'Hôm nay'}</span><${Ic} n="b-caret-down" c="cd" /><input id="tx-d" type="date" aria-label="Ngày" value=${f.d || today()} onChange=${e => { setF({d: e.target.value === today() && !f.old ? '' : e.target.value || f.d}); newRate(); }} /></label>`;
  const note = html`<input id="tx-n" class="note" type="text" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder=${io && !f.old && !f.rec ? f.cu ? 'Gõ nhanh: cà phê 80' : 'Gõ nhanh: cà phê 35k' : 'Ghi chú, không bắt buộc'} aria-label="Ghi chú" value=${f.n} onInput=${e => quick(e.target.value)} ...${typing} onBlur=${quickEnd} />`;
  return html`<div class="shh"><button type="button" onClick=${pop}>Hủy</button>
    ${f.old && M ? html`<h2>${M.t}</h2>` : go ? html`<h2>${f.k === 'e' ? 'Chi' : 'Thu'}</h2>` : html`<${Seg} label="Loại" v=${f.k} on=${kind} opts=${[['e', 'Chi'], ['i', 'Thu'], ...(many || f.k === 't' ? [['t', 'Chuyển ví']] : []), ...(f.old ? [] : [['x', 'Vay nợ']])]} />`}
    ${f.old ? html`<button type="button" class="ib" aria-label="Xóa khoản này" onClick=${dropTx}><${Ic} n="r-trash" /></button>` : html`<span></span>`}</div>
  <div class="amt" onClick=${e => !f.pad && !e.target.closest('.chips,.cur') && setF({pad: 1, err: f.err})}><button type="button" class=${'a0 ' + (f.pad ? 'on' : '')} aria-expanded=${!!f.pad} aria-label=${`Số tiền ${s} ${unit}. Mở bàn phím số`}><output key=${s + unit} class=${q ? '' : 'z'} style=${fit(s + ' ' + unit, 3, f.k === 't' ? 160 : 222)} aria-label="Số tiền">${s} <small>${unit}</small></output></button>
    ${f.k !== 't' && (fixed ? '' : html`<label class="cur"><span>${f.cu || 'VND'}</span><${Ic} n="b-caret-down" /><select id="tx-cu" aria-label="Đơn vị tiền" value=${f.cu || ''} onChange=${e => setCu(e.target.value)}>${curs().map(([k, n]) => html`<option value=${k} selected=${k === (f.cu || '')}>${n}</option>`)}</select></label>`)}
    ${q && html`<button type="button" class="ib clr" aria-label="Xóa hết số" onClick=${() => press('C')}><${Ic} n="b-x" /></button>`}
    <div class="say">${f.err ? html`<span class="err" role="alert">${f.err}</span>` : sum ? html`<span class="calc" aria-label="Phép tính">${showSum(q)}</span>` : f.cu && !of.length ? f.ca && f.cr ? `Bằng ${vnd(f.a)}` : f.cr ? f.pad ? `Nhập số tiền ${f.cu}` : `Chạm vào đây để nhập số ${f.cu}` : 'Chưa có tỷ giá' : f.a ? words(f.a) : f.many ? 'Thấy nhiều số tiền, bấm số cần ghi' : of.length ? html`<div class="chips" aria-label="Hay ghi">${of.map(t => html`<button type="button" class="chip" onClick=${() => setF({...(f.cu ? {ca: t.ca, a: Math.round(t.ca * f.cr)} : {a: t.a}), q: undefined, eq: 0, c: t.c, n: t.n || '', w: wal(t.w) ? t.w : f.w})}><${Ic} n=${'i-' + cat(t.c).i} />${title(t)} ${f.cu ? curF(t.ca, '').trim() : brief(t.a)}</button>`)}</div>` : f.pad ? 'Bấm số bên dưới' : 'Chạm vào đây để nhập số tiền'}</div></div>
  <div class="bd" onClickCapture=${() => top()?.f.pad && setF({pad: 0})}>${f.cu && html`<button type="button" class="chip rt" onClick=${() => push('rate', {cu: f.cu, ca: f.ca, r: f.cr ? qt(f.cr) : '', p: f.cr, a: f.a, d: f.d, old: !!f.old})}><span>${f.cr ? `1 ${f.cu} = ${qt(r2(f.cr))} đ` : `Nhập tỷ giá 1 ${f.cu}`}</span><small>${!f.cr ? '' : f.cr === rateOf(f.cu, f.d) ? rateSay(f.cu, f.d) : f.old ? 'đã lưu' : 'tự nhập'}</small><${Ic} n="b-caret-down" c="cd" /></button>`}${f.k === 't' ? html`<div class="mv">${wc('w', 1, 0, 'Từ')}${wc('to', 1, 0, 'Sang')}<button type="button" class="swap" aria-label="Đổi chiều chuyển" onClick=${() => setF({w: f.to, to: f.w})}><${Ic} n="b-arrows-down-up" /></button></div><div class="det" style="grid-template-columns:1fr">${dc}</div>${note}${f.tip && f.to === f.tipTo && html`<p class="more">${f.tip}</p>`}`
    : M ? html`${f.old ? html`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:6px"><p style="font-weight:600">${title(f.old)}</p>${debt(f.old.b) && html`<button type="button" class="lnk" style="flex:none" onClick=${() => canMove(f.old) ? push('move', {id: f.old.id, who: '', to: ''}) : (pop(), editDebt(debt(f.old.b)))}>Đổi người</button>`}</div>` : html`<${LoanWho} f=${f} typing=${typing} />`}<div class="det">${wc('w', 0, 1)}${dc}</div>${!f.old && !M.pay && html`<${LoanDue} f=${f} />`}${note}`
    : html`${go && html`<div class="zone" style="margin-bottom:10px"><b>Đi kèm lần ${title(go)}, ngày ${dm(go.d)}</b><p>App tự ghi khoản này cùng lần trả, nên không đổi loại được. Cần chuyển tiền giữa hai ví thì ghi một khoản riêng.</p>${f.gd !== 0 && ownDay(f.old, go) && html`<p style="padding-top:8px">Khoản này đang ghi ngày riêng, nên giữ nguyên khi đổi ngày lần trả.</p><button type="button" class="btn s" onClick=${() => setF({d: go.d, gd: 0})}>Ghi cùng ngày lần trả</button>`}${f.gw !== 0 && ownWal(f.old, go) && html`<p style="padding-top:8px">Khoản này đang ghi ở ví riêng, nên giữ nguyên khi đổi ví lần trả.</p>${go.w && html`<button type="button" class="btn s" onClick=${() => setF({w: go.w, gw: 0})}>Ghi cùng ví lần trả</button>`}`}${pair() && html`<button type="button" class="btn s" onClick=${() => { const p = pair(); pop(); openTx({k: 't', ...p}); }}>Ghi chuyển ví</button>`}</div>`}${f.old?.h && html`<${Bill} t=${f.old} />`}<div class="det">${wc('w')}${dc}</div>${note}<div class="det" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button type="button" class="chip" onClick=${() => push('lab', {v: f.l || ''})}><${Ic} n="r-tag" /><span>${f.l || 'Nhãn'}</span></button>${!f.old?.g && html`<button type="button" class="chip" onClick=${() => f.a && !badSum(f) ? push('split', {k: f.k, a: f.a, c: f.c, parts: f.parts?.length ? f.parts : [{c: '', a: 0}]}) : setF({err: 'Nhập tổng số tiền trước khi tách'})}><${Ic} n="r-receipt" /><span>${f.parts?.length ? `Đã tách ${f.parts.length + 1} mục` : 'Tách mục'}</span></button>`}</div><div class="cg" role="radiogroup" aria-label="Danh mục">${catList(f.k).concat(f.c && cat(f.c).x ? [cat(f.c)] : []).map(c => html`<button type="button" role="radio" aria-checked=${f.c === c.id} onClick=${() => setF({c: c.id, qc: ''})}><${Tile} i=${c.i} c=${c.c} />${c.n}</button>`)}<button type="button" onClick=${() => push('cat', {k: f.k, n: '', i: 'dots-three-outline', c: 0, back: 1})}><span class="tile cn"><${Ic} n="b-plus" /></span>Thêm mục</button></div>`}</div>
  ${!f.kb && !f.pad && html`<div class="ft"><${Save} on=${saveTx} /></div>`}${!f.kb && !!f.pad && html`<div class="pad field">${PAD.map(k => k === 'ok' ? html`<button type="button" class="ok" onClick=${saveTx}>Lưu</button>` : html`<button type="button" class=${OPS[k] && k !== '.' ? 'op' : k === '000' ? 'ooo' : ''} aria-label=${OPS[k]?.[1] || k} onClick=${() => press(k)}>${OPS[k]?.[0] ? html`<${Ic} n=${OPS[k][0]} />` : k === '.' ? ',' : k}</button>`)}</div>`}`;
};
/* tỷ giá của một khoản: sửa tỷ giá hoặc số tiền Việt thực trả, số kia chạy theo */
X.rate = ({f}) => {
  const v = rateOf(f.cu, f.d), put = r => { const p = Core.readQty(r); setF({r, p, a: p && f.ca ? Math.min(MAX, Math.round(p * f.ca)) : 0}); };
  const ok = () => { if (!f.p) return setF({err: 'Nhập tỷ giá, ví dụ 26.200'}); const p = f.p, a = f.ca ? f.a : 0; pop(); setF({cr: p, crm: p === v ? 0 : 1, a, parts: null}); };
  return html`<${Sheet} t=${`Tỷ giá ${f.cu}`} left="Hủy" foot=${html`<${Save} t="Xong" on=${ok} />`}>
    <${Text} id="r-p" label=${`1 ${f.cu} bằng bao nhiêu đồng`} v=${f.r} on=${put} ph="26.200" max=${16} hint=${v ? rateOn(f.cu, f.d).on === liveDay('fx') ? `Vietcombank bán ra: ${qt(v)} đ, kiểm tra lúc ${when(SRC.fx.v.at)}.` : `${rateSay(f.cu, f.d)}: ${qt(v)} đ.` : 'Chưa lấy được giá Vietcombank. Có mạng thì app tự lấy.'} />
    ${v > 0 && f.p !== v && html`<button type="button" class="lnk" style="margin:-6px 0 12px" onClick=${() => put(qt(v))}>Dùng giá Vietcombank</button>`}
    ${f.ca > 0 && html`<${Money} id="r-a" label=${`Số tiền Việt thực tế cho ${curF(f.ca, f.cu)}`} v=${f.a} on=${a => setF({a, p: a / f.ca, r: a ? qt(a / f.ca) : ''})} hint="Nếu ngân hàng trừ số khác vì có phí, nhập đúng số đó. Tỷ giá tự tính lại." />`}<//>`;
};
const Bill = ({t}) => { const l = D.tx.filter(x => x.h === t.h); return l.length > 1 ? html`<p class="more" style="padding-bottom:10px">Một phần của hóa đơn ${vnd(l.reduce((s, x) => s + x.a, 0))}, tách thành ${l.length} mục. Sửa hay xóa chỉ đổi phần này.</p>` : ''; };
/* nhãn của một khoản */
X.lab = ({f}) => {
  const ok = v => { pop(); setF({l: sameLab(v)}); }, q = plain(f.v).trim(), l = [...D.lab.keys()].filter(k => k !== f.v && plain(k).includes(q)).slice(0, 12);
  return html`<${Sheet} t="Gắn nhãn" left="Hủy" foot=${html`<${Save} t="Xong" on=${() => ok(f.v)} />`}><${Text} id="l-n" label="Nhãn" v=${f.v} on=${v => setF({v})} ph="Ví dụ: Đà Lạt 2027" max=${30} hint="Gom các khoản của một chuyến đi, một đám cưới, một lần sửa nhà. Danh mục vẫn giữ nguyên." />
    ${l.length > 0 && html`<span class="lb">Đã dùng</span><div class="wrapc">${l.map(k => html`<button type="button" class="chip" onClick=${() => ok(k)}><${Ic} n="r-tag" /><span>${k}</span></button>`)}</div>`}
    ${f.v && html`<br /><button type="button" class="btn s" onClick=${() => ok('')}>Bỏ nhãn</button>`}<//>`;
};
/* chuyến đi */
const tripTx = t => D.lab.get(t.n)?.l || [], tripWhen = t => t.off ? 'Đã kết thúc' : t.to < today() ? `Đã xong ${dm(t.to)}` : t.from > today() ? `Bắt đầu ${dm(t.from)}` : `Ngày ${days(t.from, today()) + 1} trên ${days(t.from, t.to) + 1}`;
const TripRow = ({t}) => { const e = total(past(tripTx(t))).e; return html`<button type="button" class="zone ask" onClick=${() => push('trip', {id: t.id})}><${Tile} i="airplane-tilt" c="4" /><span class="tx"><b>${t.n}</b><span>${tripWhen(t)}. Đã chi ${vnd(e)}${t.b ? ` trên ${vnd(t.b)}` : ''}</span></span><${Ic} n="b-caret-right" /></button>`; };
/* starts from the label and the currency used last */
const newTrip = n => { const near = D.tx.filter(t => t.d <= today() && days(t.d, today()) < 30), fx = near.find(t => t.cu && t.k === 'e'), l = n || fx?.l || '', own = D.lab.get(l)?.l || [], ds = own.filter(t => t.cu).map(t => t.d).sort(); push('tripE', {n: D.trips.some(t => t.n === l) ? '' : l, cu: own.find(t => t.cu)?.cu || fx?.cu || 'USD', from: ds[0] && days(ds[0], today()) < 30 ? ds[0] : today(), to: addD(today(), 4), b: 0}); };
X.trips = () => html`<${Sheet} t="Chuyến đi" foot=${html`<${Save} t="Thêm chuyến đi" on=${() => newTrip()} />`}><p class="dim" style="padding-bottom:14px">Trong những ngày đi, khoản mới tự chọn sẵn loại tiền và nhãn của chuyến.</p>${D.trips.length ? D.trips.map(t => html`<div key=${t.id} style="padding-bottom:10px"><${TripRow} t=${t} /></div>`) : html`<div class="empty"><b>Chưa có chuyến đi nào</b>Thêm một chuyến trước khi đi, hoặc ngay khi đang đi.</div>`}<//>`;
X.trip = ({f}) => {
  const t = D.trips.find(t => t.id === f.id); if (!t) return html`<${Sheet} t="Chuyến đi"><p>Chuyến đi này đã xóa.</p><//>`;
  const all = tripTx(t), l = past(all), nx = total(coming(all)).e, s = total(l), fx = {}, own = l.filter(x => x.k === 'e'), dong = own.filter(x => !fxOf(x)).reduce((n, x) => n + x.a, 0), end = t.to < today() ? t.to : today(), n = days(t.from, end) + 1, here = own.filter(x => x.d >= t.from && x.d <= end).reduce((n, x) => n + x.a, 0), live = !t.off && t.to >= today(), tj = t.j && D.jar?.list.find(j => j.id === D.jar.end(t.j));
  for (const x of own) if (fxOf(x)) fx[x.cu] = r2((fx[x.cu] || 0) + x.ca);
  const set1 = (p, msg) => done([['cfg', {trips: {[t.id]: p}}]], msg, [['cfg', {trips: {[t.id]: Object.fromEntries(Object.keys(p).map(k => [k, t[k] ?? null]))}}]], null);
  return html`<${Sheet} t=${t.n} right="Sửa" onRight=${() => push('tripE', {id: t.id, n: t.n, cu: t.cu || '', from: t.from, to: t.to, b: t.b || 0, j: t.j || ''})}><div class="zone"><span class="dim">Đã chi</span><${Fig} n=${s.e} />${t.b > 0 && html`<${Meter} v=${s.e} max=${t.b} cls=${lvl(s.e, t.b)} /><span class=${s.e > t.b ? 'cout' : ''}>${s.e > t.b ? `Vượt ngân sách ${vnd(s.e - t.b)}` : `Còn ${vnd(t.b - s.e)} trong ngân sách`}</span>`}<p class="dim">${tripWhen(t)}, ${dm(t.from)} đến ${dm(t.to)}</p></div>
    <div>${Object.entries(fx).map(([cu, v]) => html`<${Fact} t=${`Trả bằng ${cu}`} v=${curF(v, cu)} />`)}${dong > 0 && Object.keys(fx).length > 0 && html`<${Fact} t="Trả bằng VND" v=${vnd(dong)} />`}${tj && html`<${Fact} t=${`Hũ ${tj.n} còn`} v=${vnd(tj.bal)} c=${tj.bal < 0 ? 'cout' : ''} />`}${n > 0 && here > 0 && html`<${Fact} t="Trung bình mỗi ngày đi" v=${vnd(Math.round(here / n))} />`}${here > 0 && here < s.e && html`<${Fact} t="Chi trước và sau chuyến" v=${vnd(s.e - here)} />`}${nx > 0 && html`<${Fact} t="Ghi trước, chưa tính" v=${vnd(nx)} />`}${s.i > 0 && html`<${Fact} t="Thu" v=${vnd(s.i)} />`}</div>
    ${s.e > 0 ? html`<${Hd} t="Chi vào đâu" /><${CatBars} list=${l} k="e" />` : html`<p class="dim" style="padding:12px 0">Khoản nào gắn nhãn ${t.n} sẽ được tính vào đây, kể cả vé máy bay đã mua trước.</p>`}<br />
    ${all.length > 0 && html`<button type="button" class="btn s" onClick=${() => { S.sheets = []; go('book', {fk: '', fw: '', fc: '', fl: t.n, q: '', ym: periodOf(all[0].d) === cur() ? null : periodOf(all[0].d)}); }}>Xem các khoản</button><br />`}
    ${live ? html`<button type="button" class="btn s" onClick=${() => set1({off: 1}, `Đã kết thúc ${t.n}. Khoản mới trở lại VND.`)}>Kết thúc chuyến đi</button><br />` : t.off && t.to >= today() ? html`<button type="button" class="btn s" onClick=${() => set1({off: null}, `Đã mở lại ${t.n}.`)}>Mở lại chuyến đi</button><br />` : ''}
    <button type="button" class="btn s cout" onClick=${() => done([['cfg', {trips: {[t.id]: null}}]], `Đã xóa chuyến ${t.n}. Các khoản và nhãn vẫn còn.`, [['cfg', {trips: {[t.id]: D.cfg.trips[t.id]}}]])}>Xóa chuyến đi</button><//>`;
};
X.tripE = ({f}) => {
  const old = f.id && D.trips.find(t => t.id === f.id), save = () => {
    const n = sameLab(f.n); if (!n) return setF({err: 'Đặt tên chuyến đi trước'}); if (!f.from || !f.to) return setF({err: 'Chọn ngày đi và ngày về'}); if (f.to < f.from) return setF({err: 'Ngày về phải từ ngày đi trở đi'}); if (D.trips.some(t => t.id !== f.id && t.n === n)) return setF({err: 'Đã có chuyến đi tên này'});
    const id = f.id || uid(), p = {n, cu: f.cu || null, from: f.from, to: f.to, b: f.b || null, j: f.j || null, s: old?.s || Date.now()}, ops = [cfgOp({trips: {[id]: p}})], undo = [['cfg', {trips: {[id]: old ? Object.fromEntries(Object.keys(p).map(k => [k, old[k] ?? null])) : null}}]];
    if (old && old.n !== n) for (const t of tripTx(old)) { ops.push([month(t.d), {tx: {[t.id]: {l: n}}}]); undo.push([month(t.d), {tx: {[t.id]: {l: old.n}}}]); }
    done(ops, old ? 'Đã sửa chuyến đi.' : onTrip(p) ? `Đã bật ${n}. Khoản mới tự chọn ${f.cu || 'VND'} và gắn nhãn này.` : `Đã thêm ${n}.`, undo); if (f.cu) getPrice('fx', !SRC.fx.v);
  };
  const same = D.lab.get(sameLab(f.n))?.l.length;
  return html`<${Sheet} t=${old ? 'Sửa chuyến đi' : 'Chuyến đi mới'} left="Hủy" foot=${html`<${Save} on=${save} />`}>
    <${Text} id="p-n" label="Tên chuyến đi" v=${f.n} on=${n => setF({n})} ph="Ví dụ: Bangkok 2027" max=${30} hint=${!old && same ? `${same} khoản đang có nhãn này sẽ được tính vào chuyến.` : 'Tên này cũng là nhãn của các khoản.'} />
    <${Pick} id="p-c" label="Loại tiền chọn sẵn" v=${f.cu} on=${cu => setF({cu})} opts=${curs()} />
    <${DateF} id="p-f" label="Ngày đi" v=${f.from} on=${from => setF({from})} /><${DateF} id="p-t" label="Ngày về" v=${f.to} on=${to => setF({to})} />
    <${Money} id="p-b" label="Ngân sách cả chuyến" v=${f.b} on=${b => setF({b})} hint="Không bắt buộc, tính bằng đồng." />
    ${D.jar && html`<${Pick} id="p-j" label="Trừ vào hũ" v=${D.jar.end(f.j) || ''} on=${j => setF({j})} opts=${[['', 'Theo danh mục của từng khoản'], ...D.jar.list.map(j => [j.id, `${j.n}, còn ${vnd(j.bal)}`])]} /><p class="hint" style="margin-top:-6px">${f.j ? 'Mọi khoản chi của chuyến trừ vào hũ này, kể cả khoản đã ghi. Các hũ khác không bị ảnh hưởng.' : 'Chọn một hũ riêng để chuyến đi không làm âm các hũ hằng tháng.'}</p>`}<//>`;
};
/* tách một hóa đơn */
X.split = ({f}) => {
  const cats = [['', 'Chọn danh mục'], ...catList(f.k).map(c => [c.id, c.n])], put = (i, p) => setF({parts: f.parts.map((x, j) => j === i ? {...x, ...p} : x)}), s = Core.splitRest(f.a, f.c, f.parts);
  const ok = () => { if (s.err) return setF({err: s.err}); pop(); setF({parts: f.parts, c: f.c, qc: ''}); };
  return html`<${Sheet} t="Tách mục" left="Hủy" foot=${html`<${Save} t="Xong" on=${ok} />`}><div class="zone"><span class="dim">Tổng hóa đơn</span><${Fig} n=${f.a} /><span class=${s.rest <= 0 ? 'cout' : ''}>${s.rest > 0 ? `Còn lại ${vnd(s.rest)}` : `Vượt tổng ${vnd(-s.rest)}`}</span></div><br />
    <${Pick} id="s-c" label="Phần còn lại vào mục" v=${f.c} on=${c => setF({c})} opts=${cats} />
    ${f.parts.map((x, i) => html`<div key=${i}><${Pick} id=${'s-c' + i} label=${`Mục tách ${i + 1}`} v=${x.c} on=${c => put(i, {c})} opts=${cats} /><${Money} id=${'s-a' + i} label="Số tiền" v=${x.a} on=${a => put(i, {a})} /></div>`)}
    ${f.parts.length < 9 && html`<button type="button" class="btn s" onClick=${() => setF({parts: [...f.parts, {c: '', a: 0}]})}><${Ic} n="b-plus" />Thêm mục</button>`}
    ${f.parts.length > 1 && html`<br /><button type="button" class="btn s" onClick=${() => setF({parts: f.parts.slice(0, -1)})}>Bỏ mục tách ${f.parts.length}</button>`}
    <br /><button type="button" class="btn s" onClick=${() => { pop(); setF({parts: null}); }}>Không tách</button><//>`;
};
/* mọi khoản của một nhãn */
X.label = ({f}) => {
  const o = D.lab.get(f.n); if (!o) return html`<${Sheet} t="Nhãn"><p>Nhãn này không còn khoản nào.</p><//>`;
  const s = total(past(o.l)), sl = total(coming(o.l)), trip = D.trips.find(t => t.n === f.n), all = (to, msg) => { const ops = {}, un = {}; if (to && trip) { ops.cfg = {trips: {[trip.id]: {n: to}}}; un.cfg = {trips: {[trip.id]: {n: f.n}}}; } for (const t of o.l) { const m = month(t.d); (ops[m] ||= {tx: {}}).tx[t.id] = {l: to}; (un[m] ||= {tx: {}}).tx[t.id] = {l: f.n}; } return done(Object.entries(ops), msg, Object.entries(un)); };
  const ren = () => { const to = f.v.trim().replace(/\s+/g, ' ').slice(0, 30); if (!to) return setF({err: 'Nhập tên nhãn mới'}); if (to === f.n) return setF({ed: 0}); all(to, D.lab.has(to) ? `Đã gộp vào nhãn ${to}.` : `Đã đổi tên nhãn thành ${to}.`); };
  return html`<${Sheet} t=${f.n}><div class="zone"><span class="dim">Đã chi</span><${Fig} n=${s.e} /><span>${o.l.length} khoản, từ ${dm(o.l[o.l.length - 1].d)} đến ${dm(o.l[0].d)}${s.i ? `. Thu ${vnd(s.i)}` : ''}${sl.e ? `. Chi dự kiến ${vnd(sl.e)}` : ''}</span></div>
    ${s.e > 0 && html`<${Hd} t="Chi vào đâu" /><${CatBars} list=${past(o.l)} k="e" />`}<br />
    <button type="button" class="btn s" onClick=${() => { S.sheets = []; go('book', {fk: '', fw: '', fc: '', fl: f.n, q: ''}); }}>Xem các khoản</button><br />
    ${!trip && html`<button type="button" class="btn s" onClick=${() => newTrip(f.n)}><${Ic} n="i-airplane-tilt" />Tạo chuyến đi từ nhãn này</button><br />`}
    ${f.ed ? html`<${Text} id="l-r" label="Tên mới" v=${f.v} on=${v => setF({v})} max=${30} hint=${D.lab.has(f.v.trim()) && f.v.trim() !== f.n ? 'Nhãn này đã có, hai nhãn sẽ gộp làm một.' : ''} /><button type="button" class="btn" onClick=${ren}>Đổi tên</button>` : html`<button type="button" class="btn s" onClick=${() => setF({ed: 1, v: f.n})}>Đổi tên</button><br /><button type="button" class="btn s cout" onClick=${() => all(null, `Đã bỏ nhãn ${f.n}. Các khoản vẫn còn.`)}>Bỏ nhãn này</button>`}<//>`;
};
/* vay nợ trong bảng nhập: loại, rồi tên người (vay mới) hoặc người đang nợ (thu, trả) */
const LoanWho = ({f, typing}) => {
  /* a refusal about the due day shows its two ways out, not the number pad over them */
  const way = useRef(null); useEffect(() => { if (f.err && way.current) way.current.scrollIntoView({block: 'center'}); }, [f.err]);
  const M = LM[f.m], lend = M.dir === 'lend', l = M.pay ? owers(M.dir) : [], d = M.pay && debt(f.b), same = !M.pay && joins({...f, sep: 0}), no = dueClash(f), names = M.pay ? [] : people(f.who);
  return html`<div class="cg four" role="radiogroup" aria-label="Loại vay nợ">${Object.entries(LM).map(([k, m]) => html`<button type="button" role="radio" aria-checked=${f.m === k} onClick=${() => pickMode(k)}><${Tile} i=${m.i} c=${m.c} />${m.t}</button>`)}</div>
  ${M.pay ? (l.length ? html`<div class="who" role="radiogroup" aria-label=${lend ? 'Ai trả' : 'Trả cho ai'}>${l.map(x => html`<button type="button" role="radio" aria-checked=${f.b === x.id} class=${'chip ' + (f.b === x.id ? 'on' : '')} onClick=${() => { setF({b: x.id, w: loanW(x), ...takes(f, x)}); if (x.cu) newRate(); }}><span>${x.who}</span><small>còn ${x.cu ? leftF(x) : brief(x.left)}</small></button>`)}</div>${d?.cu && f.ca > 0 && f.cr > 0 && payOf(f, d).over !== 0 && (() => { const v = payOf(f, d).over, up = lend === v > 0; return html`<p class="more">${`${f.ca > d.cl ? `Nhiều hơn số còn nợ ${curF(r2(f.ca - d.cl), d.cu)}. Lãi và chênh lệch tỷ giá` : 'Chênh lệch tỷ giá so với lúc vay'} ${vnd(Math.abs(v))}, ghi vào mục ${up ? 'Tiền lãi' : lend ? cat('khac').n : 'Lãi vay'}.`}</p>`; })()}${d && !d.cu && f.a > d.left && html`<p class="more">${`Nhiều hơn số còn nợ ${vnd(f.a - d.left)}, phần này ghi vào mục ${lend ? 'Tiền lãi' : 'Lãi vay'}.`}</p>`}`
      : html`<p class="more">${lend ? 'Chưa có ai nợ mình. Cho ai vay thì ghi ở mục Cho vay trước.' : 'Mình không nợ ai. Đi vay thì ghi ở mục Đi vay trước.'}</p>`)
    : html`<input id="tx-who" class="note" type="text" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder=${lend ? 'Cho ai vay' : 'Vay của ai'} aria-label=${lend ? 'Cho ai vay' : 'Vay của ai'} value=${f.who} onInput=${e => setF({who: e.target.value})} ...${typing} />
      ${names.length > 0 && html`<div class="chips" style="margin-bottom:8px">${names.map(n => html`<button type="button" class="chip" onClick=${() => setF({who: n})}><${Ic} n="r-user" />${n}</button>`)}</div>`}
      ${same && html`<${Tog} t=${`Cộng vào nợ cũ, ${leftF(same)}`} v=${!f.sep} on=${v => setF({sep: v ? 0 : 1})} />`}
      ${no && html`<div class="zone" role="status" ref=${way} style="margin-bottom:10px"><b>${no.k === 'late' ? `Ngày vay sau hạn trả cũ ${dm(no.d.due)}` : `Khoản cũ ${no.d.due ? `đang hẹn trả ${dm(no.d.due)}` : 'chưa có ngày hẹn'}`}</b><p>${no.k === 'late' ? 'Chọn ngày hẹn mới bên dưới, hoặc ghi thành khoản riêng.' : no.last ? `Khoản cũ có lần vay ngày ${dm(no.last)}, sau hạn vừa chọn.` : 'Hạn mới sẽ áp dụng cho cả khoản cũ.'}</p><div class="two ab">${no.k === 'move' && !no.last && html`<button type="button" class="btn s" onClick=${() => setF({okd: dueKey(no.d, f.due)})}>Đổi hạn cả khoản</button>`}<button type="button" class="btn s" onClick=${() => setF({sep: 1})}>Ghi thành khoản riêng</button></div></div>`}`}`;
};
const LoanDue = ({f}) => html`<div class="det" style=${`grid-template-columns:minmax(0,1fr)${f.due ? ' auto' : ''}`}><label class="chip"><${Ic} n="r-calendar-check" /><span>${f.due ? `Hẹn trả ${dm(f.due)}` : 'Hẹn trả ngày nào, nếu có'}</span><${Ic} n="b-caret-down" c="cd" /><input id="tx-due" type="date" aria-label="Hẹn trả ngày" value=${f.due} onChange=${e => setF({due: e.target.value})} /></label>${f.due && html`<button type="button" class="chip" aria-label="Bỏ ngày hẹn trả" onClick=${() => setF({due: ''})}><${Ic} n="b-x" /></button>`}</div>`;
const DAYS = [['', 'Chưa đặt'], ...Array.from({length: 31}, (_, i) => [String(i + 1), `Ngày ${i + 1}`])];
/* x: one statement, {d due day, a}; without it everything billed. The card is settled oldest statement first, and the form says so when that matters */
const payCard = (k, x) => {
  const open = k.dues.filter(y => y.left), older = x ? open.filter(y => y.d < x.d) : [], plan = x && k.dues.find(y => y.d < x.d && !y.left), tip = older.length ? `Thẻ được trừ vào kỳ cũ nhất trước. Còn kỳ hạn ${dm(older[0].d)} chưa trả ${vnd(older[0].left)}, nên khoản này tính cho kỳ đó trước.` : plan ? `Kỳ hạn ${dm(plan.d)} đã ghi trước lần trả ngày ${dm(plan.by.at(-1).d)}. Trả trước ngày đó thì thẻ vẫn trừ vào kỳ cũ trước, tổng hai lần trả vẫn đủ cho cả hai kỳ.` : !x && open.length > 1 ? `Gồm ${open.length} kỳ đã sao kê, trừ vào kỳ cũ nhất trước. Muốn trả từng kỳ thì bấm Ghi ở mục Sắp đến hạn.` : '';
  const from = D.cash.find(w => w.t === 'bank' && !w.x) || D.cash.find(w => w.t !== 'credit' && !w.x); openTx({k: 't', w: from?.id || '', to: k.id, a: x ? x.a : k.rest, tip, tipTo: k.id, n: `Trả thẻ ${k.n}${x && k.dues.length > 1 ? `, kỳ hạn ${dm(x.d)}` : ''}`.slice(0, 80), ...(x || k.rest || !k.all ? {} : {err: 'Số phải trả đã được ghi trước đủ. Muốn trả sớm thì mở khoản ghi trước và đổi ngày.'})}); };
/* thẻ tín dụng */
X.card = ({f}) => {
  const k = D.cards.find(k => k.id === f.id); if (!k) return html`<${Sheet} t="Thẻ tín dụng"><p>Thẻ này đã ẩn hoặc xóa.</p><//>`;
  return html`<${Sheet} t=${k.n} right="Sửa" onRight=${() => editWal(k)} foot=${k.debt > 0 && html`<${Save} t="Trả thẻ" on=${() => payCard(k)} />`}>
    <div class="zone"><span class="dim">${k.extra ? 'Thẻ đang dư tiền' : 'Dư nợ hiện tại'}</span><${Fig} n=${k.extra || k.debt} />${k.extra > 0 && html`<span>Đã trả nhiều hơn số nợ. Lần mua tới được trừ vào đây trước.</span>`}${k.lim > 0 && html`<${Meter} v=${k.debt} max=${k.lim} cls=${lvl(k.debt, k.lim)} /><span>${k.left >= 0 ? `Còn dùng được ${vnd(k.left)}` : `Vượt hạn mức ${vnd(-k.left)}`}</span>`}</div>
    ${k.late > 0 && html`<div class="zone" style="margin-top:12px"><b class="cout">Quá hạn ${vnd(k.late)}</b>${k.lates.length > 1 ? k.lates.map(x => html`<p key=${x.d}>Hạn ${dm(x.d)}, đã qua ${days(x.d, today())} ngày: ${vnd(x.a)}</p>`) : html`<p>Hạn trả là ${dm(k.lateDue)}, đã qua ${days(k.lateDue, today())} ngày.</p>`}</div>`}
    ${k.plan.length > 0 && html`<div style="padding-top:12px">${k.plan.map(t => html`<${Fact} key=${t.id} t=${`Ghi trước lần trả ngày ${dm(t.d)}`} v=${vnd(t.a)} />`)}</div>`}${k.dues.flatMap(x => x.by.filter(p => p.late).map(p => html`<p class="cwarn" style="padding-top:8px;font-weight:600">Lần trả ngày ${dm(p.d)} là sau hạn ${dm(x.d)}. Ngân hàng có thể tính phí trả chậm.</p>`))}
    ${k.stmt && html`<br /><${Hd} t="Kỳ sao kê, ước tính từ sổ" /><div><${Fact} t=${`Sao kê ngày ${dm(k.stmt)}`} v=${vnd(k.billed)} />${k.prev > 0 && html`<${Fact} t="Trong đó kỳ trước chưa trả" v=${vnd(k.prev)} c="cout" />`}${k.pay > 0 && html`<${Fact} t="Đã trả sau sao kê" v=${vnd(k.pay)} />`}${k.back > 0 && html`<${Fact} t="Hoàn tiền sau sao kê" v=${vnd(k.back)} />`}<${Fact} t=${`Còn phải trả của kỳ ${dm(k.stmt)}`} v=${vnd(k.bill)} />${k.now > 0 && html`<${Fact} t="Phần đến hạn hôm nay" v=${vnd(k.now)} />`}${k.bill > k.late + k.now && html`<${Fact} t=${k.late || k.now ? `Phần đến hạn ${dm(k.due)}` : 'Hạn trả'} v=${k.late || k.now ? vnd(k.bill - k.late - k.now) : `${dm(k.due)}, ${dueText(k.due).toLowerCase()}`} />`}${k.debt > k.bill && html`<${Fact} t=${`Chờ sao kê ngày ${dm(k.next)}`} v=${vnd(k.debt - k.bill)} /><${Fact} t="Hạn trả của kỳ đó" v=${dm(k.nextDue)} />`}</div><p class="dim" style="font-size:.92rem;padding-top:10px">Tính từ các khoản đã ghi, chưa có phí và lãi của ngân hàng. Khi trả, hãy theo số trên sao kê thật.</p><br />`}
    <div><${Fact} t="Hạn mức tín dụng" v=${k.lim ? vnd(k.lim) : 'Chưa đặt'} /><${Fact} t="Ngày sao kê" v=${k.st ? `Ngày ${k.st}` : 'Chưa đặt'} /><${Fact} t="Ngày đến hạn" v=${k.pd ? `Ngày ${k.pd}` : 'Chưa đặt'} /></div>
    <p class="dim" style="padding:14px 0;font-size:.92rem">Mua bằng thẻ được tính là chi vào ngày mua. Trả thẻ là chuyển tiền từ ví sang thẻ, không tính chi lần nữa.</p>
    <button type="button" class="btn s" onClick=${() => { S.sheets = []; go('book', {fw: k.id, fk: '', fc: '', fl: '', q: ''}); }}>Xem giao dịch của thẻ</button><//>`;
};
/* tài sản ròng tính từ đâu */
X.worth = ({f}) => { const w = D.worth, a = owed('lend'), b = owed('borrow'); return html`<${Sheet} t="Tài sản ròng"><div class="zone"><span class="dim">Ước tính</span><${Fig} n=${w.net} h=${S.hide} /><span>Tổng số dư ví + phải thu − phải trả${w.other ? ' + tài sản khác' : ''}</span></div>${D.tx.length > 0 && html`<${NetLine} />`}
  <div><${Fact} t="Tiền khả dụng" v=${num(w.free)} /><${Fact} t="Dư nợ thẻ tín dụng" v=${num(-w.card)} c=${w.card ? 'cout' : ''} />${w.wallets !== w.free - w.card && html`<${Fact} t="Tiền dư trong thẻ" v=${num(w.wallets - w.free + w.card)} />`}<${Fact} t="Tổng số dư ví" v=${num(w.wallets)} /><${Fact} t="Phải thu" v=${num(a)} /><${Fact} t="Phải trả" v=${num(-b)} />${w.other > 0 && html`<${Fact} t="Tài sản khác" v=${num(w.other)} />`}</div>
  <${Hd} t="Tài sản khác" a="Thêm" on=${() => push('asset', {t: 'gold', m: 'nhan', n: '', q: '', u: AT.gold[2], p: 0, c: 0, d: today()})} />
  ${D.assets.length ? html`<div>${D.assets.map(x => { const old = days(x.d, today()), far = x.live ? 3 : AT[x.t]?.[4] || 30, g = x.c ? x.v - x.c : 0; return html`<button type="button" class="row" onClick=${() => push('asset', {...x, q: x.q == null ? '' : qt(x.q), u: x.u || '', c: x.c || 0})}><${Tile} i=${(AT[x.t] || AT.other)[1]} c=${(AT[x.t] || AT.other)[3]} /><span class="tx"><b>${x.n}</b><span class=${old > far ? 'cwarn' : ''}>${x.q == null ? '' : `${qh(x.q)} ${x.u || 'đơn vị'} · `}giá ${x.live ? SRC[x.t].by + ' ' : ''}ngày ${dm(x.d)}${old > far ? x.live ? ', đã cũ' : ', nên cập nhật' : x.m && !x.live ? ', chưa lấy được giá mới' : ''}</span>${x.c > 0 && html`<span>${g < 0 ? 'Tạm lỗ' : 'Tạm lãi'} ${vnd(Math.abs(g))}</span>`}</span><span class="am">${num(x.v)}</span></button>`; })}</div>` : html`<p class="dim">Vàng, ngoại tệ, chứng khoán, nhà, xe. Giá vàng lấy tự động từ PNJ, ngoại tệ từ Vietcombank, loại khác tự nhập giá.</p>`}
  ${(follows('gold') || follows('fx')) && html`<div style="padding-top:12px">${Object.keys(SRC).filter(follows).map(k => html`<p class="dim" style="font-size:.92rem">${SRC[k].v ? `Giá ${SRC[k].say}, kiểm tra lúc ${when(SRC[k].v.at)}.` : `Chưa lấy được giá ${SRC[k].say}.`}</p>`)}<p class="dim" style="font-size:.92rem">Đây là giá tham khảo${follows('gold') ? ', tiệm khác có thể trả khác' : ''}.${follows('fx') ? ' Đổi ngoại tệ ra tiền Việt thường được ít hơn, vì ngân hàng trả theo giá mua vào.' : ''}</p></div><button type="button" class="lnk" disabled=${f.gb} onClick=${async () => { setF({gb: 1, gm: ''}); const g = await Promise.all(Object.keys(SRC).filter(follows).map(k => getPrice(k, 1))); if (top()?.t === 'worth') setF({gb: 0, gm: g.every(Boolean) ? 'Đã lấy giá mới nhất' : 'Không lấy được giá. Kiểm tra mạng rồi thử lại'}); }}>${f.gb ? 'Đang lấy giá…' : 'Lấy lại giá'}</button>${f.gm && html`<p class="dim" role="status" style="font-size:.92rem">${f.gm}</p>`}`}
  ${Object.keys(D.trades).length > 0 && (() => { const l = traded(), n = f.all ? l.length : 5; return html`<${Hd} t="Đã mua, bán" /><div>${l.slice(0, n).map(t => { const g = gain(t); return html`<button type="button" class="row" onClick=${() => editTx(t)}><${Tile} i=${kindOf(t).i} c=${kindOf(t).c} /><span class="tx"><b>${title(t)}</b><span>${dm(t.d)} · ${under(t)}</span>${g != null && html`<span>${g < 0 ? 'Lỗ' : 'Lãi'} ${vnd(Math.abs(g))}</span>`}</span><span class="am">${(t.o < 0 ? '−' : '+') + nf(t.a)}</span></button>`; })}</div>${l.length > n && html`<button type="button" class="lnk" onClick=${() => setF({all: 1})}>Xem tất cả ${l.length} lần mua, bán</button>`}`; })()}
  <p class="dim" style="padding-top:14px;font-size:.92rem">Tiền khả dụng là tiền mặt, ngân hàng và ví điện tử. Ví đang ẩn không được tính. Tài sản khác chỉ cộng vào tài sản ròng, không tính vào tiền khả dụng hay dự báo.</p><//>`; };
/* tài sản khác: tên loại, hình, đơn vị, màu, số ngày thì giá coi là cũ */
const AT = {gold: ['Vàng', 'money-wavy', 'chỉ', 5, 30], fx: ['Ngoại tệ', 'bank', 'USD', 4, 30], stock: ['Cổ phiếu', 'chart-line-up', 'cổ phiếu', 0, 30], fund: ['Chứng chỉ quỹ', 'chart-bar', 'ccq', 4, 30], house: ['Nhà, đất', 'house', '', 2, 365], car: ['Xe', 'car', '', 1, 365], other: ['Khác', 'dots-three-outline', '', 3, 90]};
const rate = p => p.toLocaleString('vi-VN', {maximumFractionDigits: 2});
const qh = q => hid() ? DOTS : qt(q);
const qt = q => q.toLocaleString('vi-VN', {maximumFractionDigits: 4});
X.asset = ({f}) => {
  const auto = !!SRC[f.t] && !!f.m, gp = auto ? liveP(f) : null, fx = f.t === 'fx', dn = fx ? Core.FX[f.u] : auto ? Core.GOLD[f.m] : AT[f.t]?.[0], own = f.n.trim() === dn ? '' : f.n; if (gp) f = {...f, p: gp, d: liveDay(f.t)};
  useEffect(() => { if (auto && !gp) getPrice(f.t, 1); }, [auto, f.t]);
  const old = f.id && D.assets.find(x => x.id === f.id), part = ['gold', 'fx', 'stock', 'fund', 'other'].includes(f.t), q = part && f.q.trim() ? Core.readQty(f.q) : null, v = Core.assetValue({q, p: f.p}), bad = part && f.q.trim() && q == null, one = f.u.trim() || 'đơn vị', r6 = v => Math.round(v * 1e6) / 1e6, has = old && (old.sq || old.sc || old.bq || old.bc), buy = !old && f.pw;
  /* what is typed is what is held now; what is stored leaves out the movements with wallets */
  const save = () => {
    if (bad || ((auto || fx) && q == null)) return setF({err: fx ? 'Nhập số tiền ngoại tệ, ví dụ 1.000' : 'Nhập số lượng, ví dụ 2,5'});
    if (has && (f.t !== old.t || (q == null) !== (old.q == null) || (q != null && f.u.trim() !== (old.u || '')))) return setF({err: q == null && old.q != null ? 'Nhập số lượng còn lại' : 'Đã có lần mua hoặc bán nên không đổi được loại hay đơn vị'});
    if (buy && !f.c) return setF({err: 'Nhập số tiền đã trả'}); if (buy && !wal(f.pw)) return setF({err: 'Chọn ví trả tiền'}); if (buy && (!f.bd || f.bd > today())) return setF({err: 'Ngày mua không được ở tương lai'});
    const p = f.p || (buy ? Math.round(f.c / (q || 1)) : 0), day = f.p ? f.d : f.bd; if (!p) return setF({err: q == null ? 'Nhập giá trị hiện tại' : 'Nhập giá hiện tại'}); if (Core.assetValue({q, p}) > 1e15) return setF({err: 'Giá trị quá lớn, xem lại số lượng và giá'}); if (!day || day > today()) return setF({err: 'Ngày của giá không được ở tương lai'});
    const id = f.id || uid(), n = f.n.trim() || dn, now = Date.now(), q0 = q == null ? null : buy ? 0 : r6(q + (old?.sq || 0) - (old?.bq || 0)), c0 = buy || !f.c ? null : f.c + (old?.sc || 0) - (old?.bc || 0) || null;
    if (q0 < 0) return setF({err: `Đã mua ${qt(old.bq)} ${one} từ ví. Muốn giảm thì ghi lần bán, hoặc sửa lần mua`}); if (c0 < 0) return setF({err: 'Ít hơn số tiền mua đã trả từ ví. Muốn đổi thì sửa lần mua'});
    const doc = {n, t: f.t, q: q0, u: q == null ? null : f.u.trim() || null, p, c: c0, d: day, s: old ? old.s || 0 : now, m: auto ? f.m : null, ...(buy ? {y: 1} : {})}, was = old && D.cfg.assets[id];
    /* the price typed for an earlier month is kept for the chart */
    if (was) { const same = was.t === doc.t && (was.m || null) === doc.m && (was.u || null) === doc.u && (was.q == null) === (q0 == null), om = (was.d || '').slice(0, 7); if (!same) { if (was.h) doc.h = null; } else if (!auto && om && om !== day.slice(0, 7)) doc.h = {[om]: was.p}; }
    const back = was ? {...Object.fromEntries(Object.keys(doc).map(k => [k, null])), ...was, ...(doc.h ? {h: was.h ? {...Object.fromEntries(Object.keys(doc.h).map(k => [k, null])), ...was.h} : null} : {})} : null, tx = buy && {id: uid() + 'b', k: 'x', o: -1, v: id, p: n, q, u: doc.u, a: f.c, j: gp && f.bd === today() ? gp : null, w: f.pw, d: f.bd, s: now};
    done([cfgOp({assets: {[id]: doc}}), ...(tx ? [[month(tx.d), {tx: {[tx.id]: pack(tx)}}]] : [])], old ? `Đã cập nhật ${n}.` : tx ? `Đã mua ${n}, trả ${vnd(tx.a)} từ ${wName(tx.w)}.` : `Đã thêm ${n}.`, [['cfg', {assets: {[id]: back}}], ...(tx ? [delOp(tx)] : [])]);
  };
  const go1 = o => push('trade', {id: old.id, o, q: '', p: 0, a: 0, by: 'p', w: lastTrade(o), d: today(), n: ''});
  return html`<${Sheet} t=${old ? 'Sửa tài sản' : 'Thêm tài sản'} left="Hủy" foot=${html`<${Save} on=${save} />`}>
    ${old && html`<div class=${old.q == null ? '' : 'two'} style="margin-bottom:14px">${old.q != null && html`<button type="button" class="btn s" onClick=${() => go1(-1)}><${Ic} n="i-hand-arrow-up" />Mua thêm</button>`}<button type="button" class="btn s" onClick=${() => go1(1)}><${Ic} n="i-hand-arrow-down" />Bán</button></div>${has ? html`<p class="dim" style="font-size:.92rem;padding-bottom:12px">${[old.bc && `Đã mua ${old.bq ? `${qt(old.bq)} ${old.u || ''}, ` : ''}${vnd(old.bc)} từ ví`, old.sq && `Đã bán ${qt(old.sq)} ${old.u || ''}`].filter(Boolean).join('. ')}. Số dưới đây là phần đang có.</p>` : ''}`}
    <${Pick} id="a-t" label="Loại" v=${f.t} on=${t => setF({t, u: AT[t]?.[2] || '', m: {gold: 'nhan', fx: 'vcb'}[t] || '', p: SRC[t] || SRC[f.t] ? 0 : f.p, d: f.d, n: own})} opts=${Object.entries(AT).map(([k, x]) => [k, x[0]])} />
    ${f.t === 'gold' && html`<${Pick} id="a-m" label="Giá theo" v=${f.m || ''} on=${m => setF({m, n: own, u: m && !Core.GUNIT[f.u] ? 'chỉ' : f.u, p: f.p, d: f.d})} opts=${[...Object.entries(Core.GOLD).map(([k, n]) => [k, `PNJ: ${n}`]), ['', 'Tự nhập giá']]} />`}
    ${fx && html`<${Pick} id="a-k" label="Loại tiền" v=${f.u} on=${u => setF({u, p: 0, n: own})} opts=${Object.entries(Core.FX).map(([k, n]) => [k, `${k}, ${n}`])} /><${Pick} id="a-m" label="Tỷ giá" v=${f.m || ''} on=${m => setF({m, p: Math.round(f.p), d: f.d})} opts=${[['vcb', 'Vietcombank bán ra'], ['', 'Tự nhập giá']]} />`}
    <${Text} id="a-n" label="Tên" v=${f.n} on=${n => setF({n})} ph=${dn} max=${30} />
    ${fx ? html`<${Text} id="a-q" label=${`Số tiền ${f.u}`} v=${f.q} on=${q => setF({q})} ph="1.000" max=${16} />` : part && html`<div class="two"><${Text} id="a-q" label="Số lượng" v=${f.q} on=${q => setF({q})} ph="2,5" max=${16} />${auto ? html`<${Pick} id="a-u" label="Đơn vị" v=${f.u} on=${u => setF({u})} opts=${Object.keys(Core.GUNIT).map(u => [u, u])} />` : html`<${Text} id="a-u" label="Đơn vị" v=${f.u} on=${u => setF({u})} ph="chỉ" max=${12} />`}</div>`}
    ${gp ? html`<${Fact} t=${`${fx ? 'VCB bán ra' : 'PNJ mua vào'}, 1 ${f.u}`} v=${rate(gp)} /><p class="dim" style="font-size:.92rem;padding:8px 0 14px">Kiểm tra lúc ${when(SRC[f.t].v.at)}. Giá tự cập nhật khi mở app có mạng. ${fx ? 'Khi đổi ra tiền Việt, ngân hàng trả theo giá mua vào, thường thấp hơn.' : `Chưa gồm chênh lệch của từng tiệm${f.m[0] === 'n' && f.m !== 'nhan' ? ', tiền công và đá không được tính' : ''}.`}</p>` : html`${auto && html`<p class="cwarn" style="padding-bottom:12px">Chưa lấy được giá ${fx ? 'Vietcombank' : 'PNJ'}${fx && SRC.fx.v ? ` cho ${f.u}` : ''}. Nhập tạm giá ở đây, có mạng app sẽ tự cập nhật.</p>`}<${Money} id="a-p" label=${q == null ? 'Giá trị hiện tại' : `Giá hiện tại của 1 ${one}`} v=${Math.round(f.p)} on=${p => setF({p, d: today()})} /><${DateF} id="a-d" label="Giá của ngày" v=${f.d} on=${d => setF({d})} />`}
    ${bad ? html`<p class="cout" style="padding-bottom:12px">Số lượng chưa đúng, ví dụ 2,5</p>` : q != null && f.p > 0 && html`<p style="font-weight:600;padding-bottom:12px">${qt(q)} ${one} bằng ${vnd(v)}</p>`}
    ${!old && html`<${Pick} id="a-w" label="Tiền mua" v=${f.pw || ''} on=${pw => setF({pw, bd: f.bd || today()})} opts=${[['', 'Đã có từ trước, không trừ ví'], ...D.wal.filter(w => !w.x).map(w => [w.id, `Trả từ ${w.n} (${vnd(D.bal[w.id])})`])]} />`}
    <${Money} id="a-c" label=${buy ? 'Số tiền đã trả' : has ? 'Tiền đã mua phần đang có' : 'Tổng tiền đã mua'} v=${f.c} on=${c => setF({c})} hint=${buy ? 'Trừ vào ví đã chọn, không tính là khoản chi.' : 'Không bắt buộc. Có số này thì app tính được tạm lãi, lỗ.'} />
    ${buy && html`<${DateF} id="a-b" label="Ngày mua" v=${f.bd} on=${bd => setF({bd})} />`}
    ${old && html`<button type="button" class="btn s cout" onClick=${() => done([cfgOp({assets: {[old.id]: null}})], `Đã xóa ${old.n}.`, [['cfg', {assets: {[old.id]: D.cfg.assets[old.id]}}]])}>Xóa tài sản</button>${old.bc > 0 && html`<p class="dim" style="font-size:.92rem;padding-top:8px">Xóa ở đây không trả tiền về ví. Nếu ghi nhầm lần mua, mở lần mua đó rồi xóa.</p>`}`}<//>`;
};
/* mua thêm hoặc bán tài sản: tiền ra hay vào ví như một lần chuyển, không phải khoản chi hay thu */
const tradeW = o => D.wal.filter(w => !w.x && (o < 0 || w.t !== 'credit')), lastTrade = o => { const l = tradeW(o), t = traded(o).sort((a, b) => (b.s || 0) - (a.s || 0))[0]; return (l.find(w => w.id === t?.w) || l.find(w => w.t === 'bank') || l[0])?.id || ''; };
X.trade = ({f}) => {
  const old = f.old, buy = f.o < 0, x = [...D.assets, ...D.gone].find(x => x.id === f.id), act = buy ? 'mua' : 'bán', Act = buy ? 'Mua' : 'Bán'; if (!x && !old) return html`<${Sheet} t=${`${Act} tài sản`}><p>Tài sản này đã xóa.</p><//>`;
  const part = x ? x.q != null : !!old.q, lock = !x, r6 = v => Math.round(v * 1e6) / 1e6, have = part && x ? buy ? x.q : r6(x.q + (old?.q || 0)) : 0, cost = x && !buy ? (x.c || 0) + (old?.e || 0) : 0, u = x?.u || old?.u || '', one = u || 'đơn vị', name = x?.n || old.p;
  const qOf = s => part ? Core.readQty(s) : 1, q = lock && part ? old.q : qOf(f.q), over = !buy && part && x && q > have, least = buy && old && x && part ? r6(Math.max(0, old.q - x.q)) : 0, e = buy ? null : lock ? old.e || null : q && !over ? Core.costOf(cost, part ? q : null, have) : null;
  const ref = old ? old.j : x.p, refV = ref && q && !over ? Math.round(ref * q) : 0, gap = f.a - refV, by = old ? `giá app ghi lúc ${act}` : x.live ? `giá ${SRC[x.t].say}` : 'giá đang ghi trong app';
  /* the unit price and the sum follow each other; the one typed last leads, so the exact sum can always be entered */
  const upd = p => { const g = {...f, ...p}, n = lock && part ? old.q : qOf(g.q); setF({...p, ...(g.by === 'a' ? {p: n ? Math.round(g.a / n) : 0} : {a: n ? Math.min(Core.MAX, Math.round(g.p * n)) : 0})}); };
  const ws = [...tradeW(f.o), ...D.wal.filter(w => w.id === f.w && (w.x || (!buy && w.t === 'credit')))], moved2 = 'Khoản này vừa được sửa hoặc xóa ở nơi khác. Đóng lại rồi mở bản mới.';
  const save = () => {
    if (part && !q) return setF({err: `Nhập số lượng ${act}, ví dụ 2,5`}); if (over) return setF({err: `Chỉ còn ${qt(have)} ${one}`}); if (q < least) return setF({err: `Đã bán bớt rồi, lần mua này ít nhất là ${qt(least)} ${one}`}); if (!f.a) return setF({err: `Nhập giá ${act}`}); if (!wal(f.w)) return setF({err: buy ? 'Chọn ví trả tiền' : 'Chọn ví nhận tiền'}); if (!f.d || f.d > today()) return setF({err: `Ngày ${act} không được ở tương lai`});
    if (old && stale(old)) return setF({err: moved2});
    const t = {id: old?.id || uid(), k: 'x', o: buy ? -1 : 1, v: f.id, p: name, q: part ? q : null, u: part ? u : null, a: f.a, e, j: old ? old.j : f.d === today() ? x.p : null, w: f.w, d: f.d, n: f.n.trim(), s: old?.s || Date.now()}, moved = old && month(old.d) !== month(t.d);
    done([...(moved ? [delOp(old)] : []), [month(t.d), {tx: {[t.id]: pack(t, !!old)}}]], old ? `Đã sửa lần ${act}.` : buy ? `Đã mua ${name}, trả ${vnd(t.a)} từ ${wName(t.w)}.` : `Đã bán ${name}, ${vnd(t.a)} vào ${wName(t.w)}.`, old ? [...(moved ? [delOp(t)] : []), putOp(old)] : [delOp(t)], () => { pop(); if (top()?.t === 'asset') pop(); });
  };
  const drop = () => {
    if (stale(old)) return setF({err: moved2}); const l = (D.trades[f.id] || []).filter(t => t.id !== old.id);
    if (buy && x && (part ? least > 0 : l.some(t => t.o > 0))) return setF({err: 'Tài sản mua lần này đã bán. Xóa lần bán trước.'});
    /* an asset that came only from this purchase goes with it */
    const only = buy && x?.y && !l.length && !x.sq && !(D.cfg.assets[f.id].q > 0), was = only && D.cfg.assets[f.id];
    done([delOp(old), ...(only ? [cfgOp({assets: {[f.id]: null}})] : [])], buy ? `Đã xóa lần mua, tiền trở lại ${wName(old.w)}.` : x ? `Đã xóa lần bán. ${name} trở lại phần tài sản.` : 'Đã xóa lần bán.', [putOp(old), ...(only ? [['cfg', {assets: {[f.id]: was}}]] : [])]);
  };
  return html`<${Sheet} t=${old ? `Sửa lần ${act}` : buy ? 'Mua thêm' : 'Bán tài sản'} left="Hủy" foot=${html`<${Save} t=${old ? 'Lưu' : `Ghi lần ${act}`} on=${save} />`}>
    <p style="font-weight:600;padding-bottom:12px">${name}${part && x ? `, ${old && !buy ? 'có thể bán' : 'đang có'} ${qt(have)} ${one}` : ''}</p>
    ${part && (lock ? html`<${Fact} t=${`Số lượng đã ${act}`} v=${`${qt(old.q)} ${one}`} />` : html`<${Text} id="s-q" label=${`Số lượng ${act} (${one})`} v=${f.q} on=${q => upd({q})} ph=${buy ? '1' : qt(have)} max=${16} />${!buy && q !== have && html`<button type="button" class="lnk" style="margin:-6px 0 12px" onClick=${() => upd({q: qt(have)})}>Bán hết ${qt(have)} ${one}</button>`}`)}
    ${part && html`<${Money} id="s-p" label=${`Giá ${act} thực tế của 1 ${one}`} v=${f.p} on=${p => upd({p, by: 'p'})} />`}
    <${Money} id="s-a" label=${buy ? 'Số tiền đã trả' : part ? 'Tiền thực nhận' : 'Giá bán, tiền thực nhận'} v=${f.a} on=${a => upd({a, by: 'a'})} hint=${part ? `Tự tính từ giá ${act}. Sửa được nếu ${buy ? 'có thêm phí' : 'bị trừ phí'} hoặc làm tròn.` : buy ? '' : 'Số tiền vào ví sau khi trừ phí, thuế.'} />
    ${refV > 0 && html`<p class="dim" style="font-size:.95rem;padding-bottom:12px">Theo ${by}: ${vnd(refV)}.${f.a > 0 ? gap ? ` ${Act} ${gap > 0 ? 'cao' : 'thấp'} hơn ${vnd(Math.abs(gap))} (${(Math.abs(gap) / refV * 100).toLocaleString('vi-VN', {maximumFractionDigits: 1})}%).` : ' Bằng giá này.' : ''}</p>`}
    ${e > 0 && f.a > 0 && html`<p style="font-weight:600;padding-bottom:12px">${f.a < e ? 'Lỗ' : 'Lãi'} ${vnd(Math.abs(f.a - e))} so với ${vnd(e)} đã mua</p>`}
    <${Pick} id="s-w" label=${buy ? 'Trả từ ví' : 'Tiền vào ví'} v=${f.w} on=${w => setF({w})} opts=${ws.map(w => [w.id, `${w.n} (${vnd(D.bal[w.id])})`])} />
    <${DateF} id="s-d" label=${`Ngày ${act}`} v=${f.d} on=${d => setF({d})} /><${Text} id="s-n" label="Ghi chú" v=${f.n} on=${n => setF({n})} ph="Không bắt buộc, ví dụ tên tiệm" max=${80} />
    <p class="dim" style="font-size:.92rem;padding-bottom:12px">${buy ? 'Tiền mua được trừ khỏi ví nhưng không tính là khoản chi, vì chỉ là đổi tiền lấy tài sản.' : 'Tiền bán được cộng vào ví nhưng không tính là khoản thu, vì chỉ là đổi tài sản ra tiền.'}</p>
    ${old && html`<button type="button" class="btn s cout" onClick=${drop}>Xóa lần ${act}</button>`}<//>`;
};
/* tài sản ròng theo tháng: tính lại từ sổ và giá từng tháng, không lưu riêng số nào */
function netMonths() {
  const now = cur(), first = periodOf(D.tx.at(-1).d), from = [addM(first, -1), addM(now, -12)].sort()[1], stored = rows(D.cfg.assets), out = []; if (from >= now) return [];
  const hist = x => { const m = today().slice(0, 7), v = liveP(x); if (!v) return {...x.h, [(x.d || m).slice(0, 7)]: x.p}; const k = x.t === 'gold' ? 'buy' : 'sell', f = x.t === 'gold' ? Core.goldPrice : Core.fxPrice, h = {}; for (const [y, o] of Object.entries(SRC[x.t].v.hist || {})) { const p = f(x, {[k]: o}); if (p) h[y] = p; } return {...h, [m]: v}; }, hs = new Map(stored.map(x => [x.id, hist(x)]));
  for (let ym = from; ym < now; ym = addM(ym, 1)) out.push({ym, start: ym < first, v: Core.netAt({wallets: D.wal, txs: D.tx, debts: D.debts, assets: stored, price: x => Core.priceIn(hs.get(x.id), ym)}, range(ym)[1]), kept: total(listOf(ym)).net});
  return [...out, {ym: now, v: D.worth.net, kept: total(listOf(now)).net}];
}
const NetLine = () => {
  const [sel, pick] = useState(null); if (S.hide) return html`<p class="dim" style="padding-top:10px;font-size:.92rem">Đang ẩn số tiền. Bấm con mắt ở Tổng quan để xem biểu đồ.</p>`;
  const l = netMonths(), n = l.length - 1; if (n < 1) return ''; const i = Math.min(sel ?? n, n), c = l[i], b = l[i - 1], d = b ? c.v - b.v : 0, rest = d - c.kept;
  const max = Math.max(...l.map(x => x.v)), min = Math.min(...l.map(x => x.v)), raw = Math.max((max - min) / 2, Math.abs(max) * .01, 1000), p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].find(x => x * p >= raw) * p, lo = Math.floor(min / step) * step, hi = Math.max(Math.ceil(max / step) * step, lo + step), ticks = Array.from({length: Math.round((hi - lo) / step) + 1}, (_, k) => lo + k * step), H = 130, y = v => (hi - v) / (hi - lo) * H, X1 = k => k / n * 100;
  const short = v => { const a = Math.abs(v), s = a >= 1e9 ? [1e9, ' tỷ'] : a >= 1e6 ? [1e6, ' tr'] : [1e3, 'k']; return v ? (v < 0 ? '−' : '') + (a / s[0]).toLocaleString('vi-VN', {maximumFractionDigits: 2}) + s[1] : '0'; }, name = x => x.start ? 'Lúc bắt đầu' : perName(x.ym), sgn = v => (v < 0 ? '−' : v ? '+' : '') + vnd(Math.abs(v)), at = e => { const r = e.currentTarget.getBoundingClientRect(); pick(Math.max(0, Math.min(n, Math.round((e.clientX - r.left) / r.width * n)))); };
  return html`<div class="line nl"><div class="pick" aria-live="polite"><b>${name(c)}: ${vnd(c.v)}</b>${b && html`<span class=${d < 0 ? 'cout' : 'cin'}>${d ? sgn(d) : 'Không đổi'}</span>`}</div>
    <div class="nlp"><div class="plotl" tabindex="0" role="slider" aria-label="Tài sản ròng theo tháng" aria-valuemin="0" aria-valuemax=${n} aria-valuenow=${i} aria-valuetext=${`${name(c)}: ${vnd(c.v)}`} onPointerDown=${at} onPointerMove=${e => (e.buttons || e.pointerType === 'mouse') && at(e)} onKeyDown=${e => { const k = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (k) { e.preventDefault(); pick(Math.max(0, Math.min(n, i + k))); } }}>${ticks.map(v => html`<em style=${`top:${y(v)}px`}>${short(v)}</em>`)}<svg viewBox=${`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">${ticks.map(v => html`<path class="g" d=${`M0 ${y(v)}H100`} />`)}<path class="v" d=${l.map((x, k) => `${k ? 'L' : 'M'}${X1(k)} ${y(x.v)}`).join('')} /></svg><s style=${`left:${X1(i)}%`}></s><i style=${`left:${X1(i)}%;top:${y(c.v)}px`}></i></div><div class="dx"><span>${l[0].start ? 'Bắt đầu' : `T${+l[0].ym.slice(5)}/${l[0].ym.slice(2, 4)}`}</span><span>T${+l[n].ym.slice(5)}/${l[n].ym.slice(2, 4)}</span></div></div>
    ${b && d !== 0 && html`<p class="dim" style="font-size:.92rem;padding-top:8px">Thu trừ chi ${sgn(c.kept)}${rest ? `, giá tài sản và khoản khác ${sgn(rest)}` : ''}.</p>`}
    <p class="dim" style="font-size:.85rem;padding-top:6px">${D.assets.length ? 'Tháng chưa có giá tài sản thì dùng giá gần nhất. ' : ''}Tài sản có từ trước và số dư ban đầu được tính từ lúc bắt đầu.</p></div>`;
};
/* how the figure of Dư Dả hôm nay came about */
X.can = () => {
  const c = canToday(), w = c.why, st = (t, v, k = '') => html`<div class="row"><span class="tx"><b>${t}</b></span><span class=${'am ' + k}>${v}</span></div>`, owe = c.wait.filter(e => e.owed), late = c.wait.filter(e => !e.owed && e.late), sum = l => l.reduce((s, e) => s + e.a, 0);
  return html`<${Sheet} t="Cách tính"><div class="zone"><span class="dim">${c.spent ? 'Hôm nay còn nên chi' : 'Gợi ý chi hôm nay'}</span><${Fig} n=${c.rest} /><span>Ước tính từ những gì đã nhập, không phải số được bảo đảm.</span></div>
    ${c.short && html`<p class=${c.short.tie ? 'cwarn' : 'cout'} style="padding-top:12px;font-weight:600">${shortText(c.short)}${c.short.most > c.short.a ? ` Đến ngày ${dm(c.short.mostD)} thiếu tổng cộng ${vnd(c.short.most)}.` : ''}</p>`}
    <${Hd} t="Từng bước" /><div>${st(c.spent ? 'Tiền khả dụng trước khi chi hôm nay' : 'Tiền khả dụng hôm nay', vnd(w.start))}${w.cin > 0 && st(`Tiền vào trước ngày ${dm(w.d)}`, '+' + vnd(w.cin), 'cin')}${w.cout > 0 && st(`Phải trả đến hết ngày ${dm(w.d)}`, '−' + vnd(w.cout))}${st(`Còn để chi đến ngày ${dm(w.d)}`, vnd(w.left), w.left < 0 ? 'cout' : '')}${st(`Chia đều ${w.days} ngày, làm tròn xuống`, vnd(c.level))}${c.cap != null && st('Mức theo hạn mức tháng', vnd(c.cap))}${c.cap != null && st('Lấy số nhỏ hơn', vnd(c.day))}${c.spent > 0 && st('Đã chi hôm nay', '−' + vnd(c.spent))}${st('Còn nên chi hôm nay', vnd(c.rest))}</div>
    <p class="dim" style="font-size:.92rem;padding-top:10px">App xét từng ngày đến ${dm(c.end)} và lấy ngày căng nhất, là ngày ${dm(w.d)}. ${c.short ? c.short.tie ? `Dù không chi thêm, vẫn thiếu ${vnd(c.short.a)} vào ngày ${dm(c.short.d)} nếu phải trả trước khi tiền về.` : `Dù không chi thêm, vẫn thiếu ${vnd(c.short.a)} vào ngày ${dm(c.short.d)}.` : `${c.spent > c.day ? 'Hôm nay đã chi nhiều hơn mức này, ngày mai app chia lại.' : 'Giữ mức này thì không ngày nào thiếu tiền trả.'}${c.most > 0 ? ` Chi một lần tối đa ${vnd(c.most)} thì vẫn đủ trả các khoản đã biết, nhưng những ngày sau còn ít tiền để chi.` : ''}`}</p>
    <${Hd} t=${c.next ? `Phải trả đến ngày ${dm(c.to)}` : 'Phải trả trong 30 ngày'} a="Dự báo" on=${() => push('fore', {n: 30})} />${c.bills.length ? html`<div>${c.bills.map(e => html`<div class="row"><span class="tx"><b>${evName(e)}</b><span>${dm(e.d)}${e.late ? ', đã quá hạn' : ''}</span></span><span class="am">${'−' + nf(-e.a)}</span></div>`)}</div>` : html`<div class="empty"><b>Chưa có khoản nào</b>Thêm tiền nhà, điện nước ở trang Kế hoạch để gợi ý sát hơn.</div>`}
    ${c.more.length > 0 && (w.d > c.to || c.short?.d > c.to || c.short?.mostD > c.to) && html`<${Hd} t=${`Sau đó, đến ngày ${dm(c.end)}`} /><div>${c.more.map(e => html`<div class="row"><span class="tx"><b>${evName(e)}</b><span>${dm(e.d)}</span></span><span class="am">${'−' + nf(-e.a)}</span></div>`)}</div>`}
    ${c.next && html`<p class="dim" style="font-size:.92rem;padding-top:8px">Tiền vào gần nhất: ${c.next.name}, ${vnd(c.next.a)} ngày ${dm(c.next.d)}. Chỉ tính từ sau ngày đó.</p>`}
    ${late.length > 0 && html`<p class="cwarn" style="padding-top:8px;font-weight:600">Chưa tính ${vnd(sum(late))} đã quá ngày hẹn mà chưa ghi vào sổ.</p>`}
    ${owe.length > 0 && html`<p class="dim" style="font-size:.92rem;padding-top:8px">Chưa tính ${vnd(sum(owe))} người khác hẹn trả, gồm cả lãi. Khi thu được thì mới tính.</p>`}
    <details class="dim" style="font-size:.92rem;padding-top:8px"><summary style="min-height:44px;display:flex;align-items:center;gap:8px;font-weight:600">Khoản nào được tính<${Ic} n="b-caret-down" /></summary><ul style="padding-left:18px;line-height:1.5"><li>Tiền khả dụng là tiền mặt, ngân hàng, ví điện tử đang dùng. Không gồm ví ẩn, hạn mức thẻ, vàng và tài sản khác.</li><li>Phải trả gồm khoản định kỳ, khoản chi ghi trước, thẻ và khoản vay đến hạn. Khoản đã ghi vào sổ không trừ lần nữa.</li><li>App xét ít nhất 30 ngày. Có thẻ, khoản vay hoặc khoản chi ghi trước ở xa hơn thì xét đến ngày đó, tối đa 62 ngày.</li><li>Tiền hoàn vào thẻ chỉ tính từ sau ngày hẹn.</li><li>Mua bằng thẻ hôm nay cũng tính là đã chi hôm nay, và trừ tiền vào ngày trả thẻ.</li><li>Khoản định kỳ và lãi đã ghi hôm nay không tính vào phần đã chi, vì đã để dành trước.</li><li>Hũ chỉ là cách chia tiền. Tiền trong mọi hũ, kể cả hũ Tiết kiệm, vẫn nằm trong tiền khả dụng và vẫn tính vào mức chi.</li>${c.noDay.length > 0 && html`<li>Thẻ ${c.noDay.join(', ')} chưa đặt ngày sao kê và ngày đến hạn nên chưa trừ khoản phải trả.</li>`}<li>Số dự kiến còn ngày ${dm(c.ym)} lấy từ trang Dự báo${c.ds ? `, có trừ chi hằng ngày khoảng ${vnd(c.ds.a)}` : ', chưa gồm chi hằng ngày vì chưa đủ 4 tuần ghi sổ'}, và có tính tiền người khác hẹn trả.</li></ul></details><//>`;
};
/* dự báo dòng tiền */
X.fore = ({f}) => {
  const n = f.n || 30, start = D.worth.free, ds = everyday(), inc = ds && f.ds !== 0, c = outlook(n, inc ? ds.a : 0), lost = D.debts.filter(d => (d.own || d.left) && (!d.due || d.loose)).length;
  return html`<${Sheet} t="Dự báo"><${Seg} label="Số ngày" v=${n} on=${n => setF({n, day: undefined})} opts=${[[30, '30 ngày'], [60, '60 ngày'], [90, '90 ngày']]} />
    <div class="zone" style="margin-top:14px"><span class="dim">Tiền khả dụng dự kiến ngày ${dm(addD(today(), n))}</span><span class=${c.end < 0 ? 'cout' : ''}><${Fig} n=${c.end} /></span><span>Hiện có ${vnd(start)}, dự kiến vào ${vnd(c.cin)}, ra ${vnd(c.cout)}${inc ? `, chi hằng ngày ${vnd(c.day)}` : ''}</span></div>
    ${ds && html`<${Tog} t=${`Tính chi hằng ngày, khoảng ${vnd(ds.a)}`} v=${inc} on=${v => setF({ds: v ? 1 : 0})} />`}
    ${c.low.v < 0 && html`<p class="cout" style="padding-top:12px;font-weight:600">Có thể thiếu ${vnd(-c.low.v)} vào ngày ${dm(c.low.d)}.</p>`}
    ${c.twins.map(x => html`<div class="zone" key=${x.key} style="margin-top:12px"><b>Có thể trùng: ${x.name}, ${vnd(x.a)} ngày ${dm(x.d)}</b><p>Khoản định kỳ này và khoản${x.note ? ` "${x.note}"` : ''} tự ghi có cùng ngày, ví, danh mục và số tiền. Dự báo đang tính cả hai.</p><div class="two ab"><button type="button" class="btn s" onClick=${() => pairRec(x, 1)}>Là một</button><button type="button" class="btn s" onClick=${() => pairRec(x)}>Khác nhau</button></div></div>`)}
    ${c.slips.map(x => html`<p class="cwarn" style="padding-top:12px;font-weight:600">${{lend: 'Thu nợ ', borrow: 'Trả nợ '}[x.kind] || ''}${x.name}: hạn ${dm(x.due)}, lần ${x.kind === 'lend' ? 'thu' : 'trả'} ${vnd(x.a)} ghi ngày ${dm(x.d)}, trễ ${days(x.due, x.d)} ngày. ${x.kind === 'lend' ? 'Dự báo cộng tiền vào ngày thu.' : 'Dự báo trừ tiền vào ngày đến hạn, không trừ lần nữa.'}</p>`)}
    <${Line} v=${c.line} day=${f.day ?? n} on=${day => setF({day})} />
    <p class="dim" style="font-size:.92rem">Dự báo chỉ dựa trên số dư, khoản định kỳ, công nợ có hẹn ngày và thẻ đến hạn đã nhập trong app. ${inc ? `Chi hằng ngày là mức trung bình ${ds.weeks} tuần gần nhất, bỏ tuần cao nhất và thấp nhất, không gồm khoản định kỳ. Phần ước tính này trừ dần mỗi ngày, kể cả khi hay mua bằng thẻ.` : ds ? 'Chưa gồm chi tiêu hằng ngày.' : 'Chưa gồm chi tiêu hằng ngày: cần ghi sổ đủ 4 tuần để tính mức trung bình.'} Đây không phải số dư được bảo đảm.</p>
    <details class="dim" style="font-size:.92rem;padding-top:8px"><summary style="min-height:44px;display:flex;align-items:center;gap:8px;font-weight:600">Dự báo này giả định gì<${Ic} n="b-caret-down" /></summary><ul style="padding-left:18px;line-height:1.5"><li>Bắt đầu từ tiền mặt, ngân hàng, ví điện tử đang dùng. Không tính hạn mức thẻ, vàng, ngoại tệ, tài sản khác.</li><li>Mua bằng thẻ trừ tiền vào ngày trả thẻ của kỳ đó, không trừ ngày mua. Số thẻ là ước tính từ sổ.</li><li>Khoản định kỳ chỉ được coi là đã ghi khi ghi từ chính khoản định kỳ đó, hoặc khi đã xác nhận là một khoản.</li><li>Nợ phải trả và thẻ trừ vào ngày đến hạn, tính từ số còn nợ hôm nay. Phần quá hạn trừ ngay hôm nay.</li><li>Tiền hoàn hay khoản trả ghi sau ngày đến hạn không làm mất khoản phải trả trước đó.</li><li>Tiền cho vay vào đúng ngày đã ghi thu, phần chưa ghi thì vào ngày hẹn.</li>${c.skip.hidden > 0 && html`<li>${c.skip.hidden} khoản định kỳ ở ví đang ẩn không tính.</li>`}${c.skip.cards.length > 0 && html`<li>Thẻ ${c.skip.cards.join(', ')} chưa đặt ngày sao kê và ngày đến hạn nên chưa tính lúc trả.</li>`}${lost > 0 && html`<li>${lost} khoản vay nợ chưa hẹn ngày nên chưa tính.</li>`}</ul></details>
    <${Hd} t="Các khoản dự kiến" />${c.ev.length ? html`<div>${c.ev.map(x => html`<div class="row"><span class="tx"><b>${{lend: 'Thu nợ ', borrow: 'Trả nợ '}[x.kind] || ''}${x.name}</b><span>${dm(x.d)}${x.late ? ', đã quá hạn' : ''}</span></span><span class=${'am ' + (x.a > 0 ? 'cin' : '')}>${((x.a > 0 ? '+' : '−') + nf(x.a))}</span></div>`)}</div>` : html`<div class="empty"><b>Chưa có khoản nào</b>Thêm khoản định kỳ ở trang Kế hoạch để dự báo có ý nghĩa.</div>`}<//>`;
};
/* one line over the coming days; drag or use the arrow keys to read a day */
const Line = ({v, day, on}) => {
  const n = v.length - 1, hi = Math.max(...v, 0), lo = Math.min(...v, 0), H = 130, y = x => 6 + (hi - x) / (hi - lo || 1) * (H - 12), X1 = i => i / n * 100, d = v.map((x, i) => i ? `H${X1(i)}V${y(x)}` : `M0 ${y(x)}`).join('');
  const at = e => { const b = e.currentTarget.getBoundingClientRect(); on(Math.max(0, Math.min(n, Math.round((e.clientX - b.left) / b.width * n)))); };
  return html`<div class="line"><div class="pick" aria-live="polite"><b>${dLabel(addD(today(), day))}: ${vnd(v[day])}</b></div><div class="plotl" tabindex="0" role="slider" aria-label="Số dư dự kiến theo ngày" aria-valuemin="0" aria-valuemax=${n} aria-valuenow=${day} aria-valuetext=${`${dLabel(addD(today(), day))}: ${vnd(v[day])}`} onPointerDown=${at} onPointerMove=${e => (e.buttons || e.pointerType === 'mouse') && at(e)} onKeyDown=${e => { const k = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (k) { e.preventDefault(); on(Math.max(0, Math.min(n, day + k))); } }}><svg viewBox=${`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true"><path class="z" d=${`M0 ${y(0)}H100`} /><path class="v" d=${d} /></svg><s style=${`left:${X1(day)}%`}></s><i style=${`left:${X1(day)}%;top:${y(v[day])}px`}></i></div><div class="dx"><span>Hôm nay</span><span>${dm(addD(today(), n))}</span></div></div>`;
};
/* chốt kỳ */
const closes = () => rows(D.cfg.close).sort((a, b) => b.s - a.s), drifted = c => Core.drift(c, D.wal, D.tx), wOf = c => Object.entries(c.w || {}).filter(([, w]) => w);
X.close = ({f}) => {
  const ym = f.ym, [a, b] = range(ym), upto = b < today() ? b : today(), c = Core.closing(D.wal, D.tx, a, upto), l = D.wal.filter(w => !w.x), r = f.r || {};
  const real = w => r[w.id] == null ? null : c.bal[w.id] < 0 || (w.t === 'credit' && !c.bal[w.id]) ? -r[w.id] : r[w.id];
  const save = () => { const id = uid(), w = Object.fromEntries(l.map(w => [w.id, {n: w.n, b: c.bal[w.id], r: real(w)}])); done([cfgOp({close: {[id]: {ym, from: a, upto, i: c.i, e: c.e, sig: c.sig, w, s: Date.now()}}})], `Đã chốt ${perName(ym).toLowerCase()}.`, [['cfg', {close: {[id]: null}}]]); };
  return html`<${Sheet} t=${`Chốt ${perName(ym).toLowerCase()}`} left="Hủy" foot=${html`<${Save} t="Chốt kỳ" on=${save} />`}>
    <p class="dim">Từ ${dm(a)} đến hết ${dm(upto)}</p><div><${Fact} t="Tổng thu" v=${num(c.i)} /><${Fact} t="Tổng chi" v=${num(c.e)} /><${Fact} t="Thu trừ chi" v=${num(c.i - c.e)} c=${c.i < c.e ? 'cout' : ''} /></div>
    <${Hd} t="Đối chiếu từng ví" /><p class="dim" style="padding-bottom:12px">Nhập số tiền thật đang có. Bỏ trống ví nào thì chỉ lưu số trong sổ.</p>
    ${l.map(w => { const v = real(w), g = v == null ? 0 : v - c.bal[w.id]; return html`<${Money} id=${'k-' + w.id} label=${`${w.n}: trong sổ ${vnd(c.bal[w.id])}`} v=${r[w.id]} zero on=${v => setF({r: {...r, [w.id]: v}})} hint=${w.t === 'credit' ? c.bal[w.id] > 0 ? 'Nhập số tiền dư trong thẻ' : 'Nhập số đang nợ thẻ' : c.bal[w.id] < 0 ? 'Nhập số đang âm' : ''} />${v != null && html`<p class=${g ? 'cwarn' : 'cin'} style="margin:-10px 0 14px;font-weight:600">${g ? `Thực tế ${g > 0 ? 'nhiều' : 'ít'} hơn sổ ${vnd(Math.abs(g))}` : 'Khớp với sổ'}</p>`}`; })}
    <p class="dim" style="font-size:.92rem">Chốt kỳ chỉ lưu lại để đối chiếu, không tự sửa số dư. Nếu có chênh lệch, tìm khoản ghi thiếu rồi ghi bổ sung.</p><//>`;
};
X.closed = ({f}) => {
  const c = D.cfg.close?.[f.id]; if (!c) return html`<${Sheet} t="Chốt kỳ"><p>Bản chốt này đã xóa.</p><//>`;
  const ch = drifted(c);
  return html`<${Sheet} t=${`Đã chốt ${perName(c.ym).toLowerCase()}`}>${ch.length > 0 && html`<div class="zone" style="margin-bottom:12px"><b class="cwarn">Sổ đã thay đổi sau khi chốt</b><p>${ch.join(', ')} không còn như lúc chốt. Bản chốt vẫn giữ nguyên.</p></div>`}
    <div><${Fact} t="Chốt lúc" v=${when(c.s)} /><${Fact} t="Kỳ" v=${`${dm(c.from)} đến ${dm(c.upto)}`} /><${Fact} t="Tổng thu" v=${num(c.i)} /><${Fact} t="Tổng chi" v=${num(c.e)} /><${Fact} t="Thu trừ chi" v=${num(c.i - c.e)} /></div>
    <${Hd} t="Số dư lúc chốt" /><div>${wOf(c).map(([, w]) => html`<div class="row"><span class="tx"><b>${w.n}</b><span>${w.r == null ? 'Không nhập số thực tế' : `Thực tế ${vnd(w.r)}`}</span></span><span class="am">${num(w.b)}${w.r != null && html`<span class=${w.r === w.b ? '' : 'cwarn'}>${w.r === w.b ? 'Khớp' : `Lệch ${w.r > w.b ? '+' : ''}${num(w.r - w.b)}`}</span>`}</span></div>`)}</div><br />
    <button type="button" class="btn s cout" onClick=${() => done([cfgOp({close: {[f.id]: null}})], 'Đã xóa bản chốt.', [['cfg', {close: {[f.id]: c}}]])}>Xóa bản chốt này</button><//>`;
};
/* Adds many entries at once: a safety copy first, then one write that holds all of them or none, with undo. */
async function takeIn(list) {
  const t0 = top().t, was = JSON.stringify(live()); setF({busy: 1}); if (!S.demo) try { await box.snap(who(), live(), 'import', Core.countTx(live())); } catch { if (Date.now() - (ls.get('sotc-luu') || 0) > 36e5) return setF({busy: 0, err: 'Chưa tạo được bản giữ lại của sổ nên chưa nhập. Sao lưu ra file trước rồi thử lại.'}); }
  if (!S.demo) await calm(); if (top()?.t !== t0) return false; if (!S.demo && JSON.stringify(live()) !== was) { setF({busy: 0, err: MSG.other}); return false; }
  const now = Date.now(), ops = {}, undo = {}; list.forEach((t, i) => { const m = month(t.d), id = uid() + i.toString(36); (ops[m] ||= {tx: {}}).tx[id] = pack({...t, s: now + i}); (undo[m] ||= {tx: {}}).tx[id] = null; });
  setF({busy: 0}); return done(Object.entries(ops), `Đã nhập ${list.length} khoản.`, Object.entries(undo));
}
/* nhập sao kê ngân hàng: chọn file, app đoán cột, người dùng xem lại rồi mới nhập */
const COLN = [['d', 'Ngày'], ['n', 'Nội dung'], ['out', 'Tiền ra (ghi nợ)'], ['in', 'Tiền vào (ghi có)'], ['a', 'Số tiền (một cột)'], ['k', 'Loại nợ / có'], ['bal', 'Số dư sau giao dịch']];
X.bank = ({f}) => {
  const wl = D.wal.filter(w => !w.x), own = id => { const l = D.tx.filter(t => t.w === id || t.to === id), base = ls.get('sotc-dau'), a = base ? iso(new Date(base)) : ''; return l.reduce((m, t) => !m || t.d < m ? t.d : m, a); };
  const sigOf = (b, h) => h.head < 0 ? '' : plain(b[h.head].join('|')).slice(0, 300), keep = () => ls.get('sotc-sk') || {};
  const use = (tabs, i, name) => { const b = tabs[i], h = Core.findCols(b), sig = sigOf(b, h), m = sig && keep()[sig], w = m && wl.some(w => w.id === m.w) ? m.w : (wl.find(w => w.t === 'bank') || wl[0]).id; setF({tabs, tab: i, name, head: h.head, col: m?.col || h.col, sg: m?.sg || '', w, from: own(w), set1: h.head < 0 ? 1 : 0, pick: {}, both: 0, lim: 30}); };
  const pick = async e => { const file = e.target.files[0]; e.target.value = ''; if (!file) return; setF({busy: 1, tabs: null}); try { if (file.size > 1e7) throw new Error('File quá lớn, tối đa 10 MB'); const tabs = await Core.readTables(new Uint8Array(await file.arrayBuffer())); if (top()?.t !== 'bank') return; const i = tabs.findIndex(b => Core.findCols(b).head >= 0); use(tabs, Math.max(0, i), file.name); setF({busy: 0}); } catch (x) { if (top()?.t === 'bank') setF({busy: 0, err: x.name === 'Error' ? x.message : 'Không đọc được file này. Mở bằng Excel, lưu thành .xlsx rồi chọn lại'}); } };
  const b = f.tabs?.[f.tab], ready = b && f.col.d != null && (f.col.a != null || f.col.out != null || f.col.in != null), memo = useRef({});
  let p = null, bad = ''; if (ready) { const k = [JSON.stringify([f.head, f.col, f.sg, f.w, f.from]), rev, b]; if (memo.current.k?.every((x, i) => x === k[i])) p = memo.current.p; else try { p = Core.planBank(b, {head: f.head, col: f.col, sg: f.sg, w: f.w, from: f.from}, {txs: D.tx, cats: Object.values(D.cats), wallets: D.wal, today: today()}); memo.current = {k, p}; } catch (x) { bad = x.message; } }
  const other = k => { const id = k === 'e' ? 'khac' : 'tkhac'; return 'c:' + (D.cats[id] && !D.cats[id].x ? id : catList(k)[0]?.id || ''); };
  const use1 = (p?.rows || []).filter(r => !r.err && !r.old && (f.both || !r.dup)), groups = new Map(); for (const r of use1) { const id = r.k + r.key; (groups.get(id) || groups.set(id, {id, k: r.k, to: r.to, l: []}).get(id)).l.push(r); }
  const pickOf = g => f.pick[g.id] ?? (g.to || other(g.k)), gs = [...groups.values()].sort((a, b) => !!a.to - !!b.to || b.l.length - a.l.length), take = gs.flatMap(g => { const v = pickOf(g); return v === 'no' ? [] : g.l.map(r => { const t = {a: r.a, d: r.d, n: r.n}; return v[0] === 'c' ? {...t, k: r.k, c: v.slice(2), w: f.w} : {...t, k: 't', w: r.k === 'e' ? f.w : v.slice(2), to: r.k === 'e' ? v.slice(2) : f.w}; }); });
  const n = k => (p?.rows || []).filter(k).length, sum = total(take), ch = p?.chain, after = ch && Core.balances(D.wal, [...D.tx, ...take], ch.day)[f.w], ok = p && !p.unsigned && !bad;
  const run = async () => { const sig = sigOf(b, {head: f.head}), m = {col: f.col, sg: f.sg, w: f.w}; if (await takeIn(take) && sig && !S.demo) { const k = keep(); delete k[sig]; ls.set('sotc-sk', Object.fromEntries([...Object.entries(k), [sig, m]].slice(-8))); } };
  const name = j => { const x = f.head >= 0 && b[f.head][j], s = b.slice(f.head + 1).find(r => r[j])?.[j]; return `${String.fromCharCode(65 + j % 26)}: ${(x || s || 'trống').slice(0, 30)}`; }, wide = b ? Math.min(40, b.reduce((m, r) => Math.max(m, r.length), 0)) : 0;
  const opts = g => html`<optgroup label="Danh mục">${catList(g.k).map(c => html`<option value=${'c:' + c.id} selected=${pickOf(g) === 'c:' + c.id}>${c.n}</option>`)}</optgroup><optgroup label=${g.k === 'e' ? 'Chuyển sang ví của mình' : 'Chuyển từ ví của mình'}>${wl.filter(w => w.id !== f.w).map(w => html`<option value=${'t:' + w.id} selected=${pickOf(g) === 't:' + w.id}>${g.k === 'e' ? 'Sang' : 'Từ'} ${w.n}</option>`)}</optgroup><option value="no" selected=${pickOf(g) === 'no'}>Không nhập</option>`;
  return html`<${Sheet} t="Nhập sao kê" left="Hủy" foot=${ok && take.length > 0 && html`<${Save} t=${f.busy ? 'Đang nhập…' : `Nhập ${take.length} khoản`} off=${f.busy} on=${run} />`}>
    ${!b && html`<p style="padding-bottom:12px">Tải sao kê dạng Excel (.xlsx) hoặc CSV từ trang web ngân hàng, rồi chọn file ở đây. File chỉ được đọc trên máy này, không gửi đi đâu.</p>`}
    <label class="btn s" style="position:relative;cursor:pointer"><${Ic} n="i-bank" />${f.busy && !b ? 'Đang đọc…' : b ? 'Chọn file khác' : 'Chọn file sao kê'}<input id="b-file" type="file" accept=".xlsx,.xls,.csv,.txt,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" aria-label="Chọn file sao kê" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:pointer" onChange=${pick} /></label>
    ${b && html`<br />${f.tabs.length > 1 && html`<${Pick} id="b-t" label="Trang trong file" v=${String(f.tab)} on=${v => use(f.tabs, +v, f.name)} opts=${f.tabs.map((x, i) => [String(i), `Trang ${i + 1}, ${x.length} dòng`])} />`}
      <${Pick} id="b-w" label="Sao kê này của ví" v=${f.w} on=${w => setF({w, from: own(w), pick: {}})} opts=${wl.map(w => [w.id, w.n])} />
      <${DateF} id="b-d" label="Chỉ nhập từ ngày" v=${f.from} on=${from => setF({from})} />
      <p class="hint" style="margin-top:-8px;padding-bottom:12px">${n(r => r.old) ? `${n(r => r.old)} khoản trước ngày này được bỏ qua. ` : ''}Số dư ban đầu của ví thường đã gồm các khoản cũ, nhập thêm sẽ bị tính hai lần.</p>
      <button type="button" class="lnk" onClick=${() => setF({set1: f.set1 ? 0 : 1})}>${f.set1 ? 'Ẩn phần chọn cột' : 'Xem hoặc sửa cột'}</button>
      ${f.set1 ? html`${f.head < 0 && html`<p class="cwarn" style="padding-bottom:10px;font-weight:600">Chưa nhận ra cột trong file này. Chọn giúp app.</p>`}${COLN.map(([k, l]) => html`<${Pick} id=${'b-c-' + k} label=${l} v=${f.col[k] == null ? '' : String(f.col[k])} on=${v => { const col = {...f.col}; if (v === '') delete col[k]; else col[k] = +v; if (v !== '' && k === 'a') { delete col.out; delete col.in; } if (v !== '' && (k === 'out' || k === 'in')) delete col.a; setF({col, pick: {}}); }} opts=${[['', 'Không có'], ...Array.from({length: wide}, (_, j) => [String(j), name(j)])]} />`)}` : ''}
      ${f.col.a != null && (p?.unsigned || f.sg || f.set1) ? html`<${Pick} id="b-s" label="Dấu của số tiền" v=${f.sg} on=${sg => setF({sg})} opts=${[['', 'Theo dấu trong file'], ['out', 'Tất cả là tiền ra'], ['in', 'Tất cả là tiền vào'], ['flip', 'Ngược dấu: số dương là tiền ra']]} />` : ''}
      ${bad && html`<p class="cout">${bad}</p>`}${p?.unsigned && html`<p class="cwarn" style="font-weight:600">File không cho biết khoản nào là tiền ra, tiền vào. Chọn ở mục Dấu của số tiền.</p>`}
      ${ok && !p.rows.length && html`<div class="empty"><b>Không thấy giao dịch nào</b>Kiểm tra lại cột ngày và cột số tiền.</div>`}
      ${ok && p.rows.length > 0 && html`<${Hd} t="Xem trước" /><div><${Fact} t="Sẽ nhập" v=${take.length} /><${Fact} t="Đã có trong sổ" v=${n(r => r.dup && !r.old)} c=${n(r => r.dup && !r.old) ? 'cwarn' : ''} />${n(r => r.err) > 0 && html`<${Fact} t="Có lỗi, bỏ qua" v=${n(r => r.err)} c="cout" />`}<${Fact} t="Tổng thu, tổng chi" v=${`${num(sum.i)}, ${num(sum.e)}`} />
        ${ch && html`<${Fact} t="Số dư trong file" v=${ch.bad ? 'Không nối tiếp' : 'Khớp từng dòng'} c=${ch.bad ? 'cout' : 'cin'} />`}</div>
        ${ch?.bad > 0 && html`<p class="cout" style="padding-top:10px">Có ${ch.bad} chỗ số dư không khớp với số tiền. File có thể thiếu dòng, hoặc chọn sai cột tiền ra, tiền vào.</p>`}
        ${ch && !ch.bad && html`<p class=${after === ch.last ? 'cin' : 'cwarn'} style="padding-top:10px">${after === ch.last ? `Sau khi nhập, số dư ví đến ngày ${dm(ch.day)} khớp sao kê: ${vnd(ch.last)}.` : `Đến ngày ${dm(ch.day)}, sổ sẽ ghi ${vnd(after)}, sao kê ghi ${vnd(ch.last)}. Lệch ${vnd(Math.abs(after - ch.last))}. App không tự sửa số dư.`}</p>`}
        ${p.us && html`<p class="cwarn" style="padding-top:10px">Ngày trong file được đọc theo kiểu tháng trước, ngày sau.</p>`}${p.other > 0 && html`<p class="dim" style="padding-top:10px">${p.other} dòng không phải giao dịch, như tiêu đề hoặc tổng cộng.</p>`}
        ${n(r => r.dup && !r.old) > 0 && html`<${Tog} t="Nhập cả khoản đã có trong sổ" v=${f.both} on=${v => setF({both: v ? 1 : 0})} />`}
        ${gs.length > 0 && html`<${Hd} t="Xếp vào mục nào" /><p class="dim" style="padding-bottom:6px">Khoản giống nhau được gom lại. Chưa chắc thì app để ở mục khác và xếp lên đầu.</p>`}
        ${gs.slice(0, f.lim).map(g => html`<div class="bk1"><div class="l"><b>${g.l[0].n || 'Không có nội dung'}</b><span class=${'am ' + (g.k === 'i' ? 'cin' : '')}>${((g.k === 'i' ? '+' : '−') + nf(g.l.reduce((s, r) => s + r.a, 0)))}</span></div><p class=${!g.to && f.pick[g.id] == null ? 'cwarn' : 'dim'}>${g.l.length > 1 ? `${g.l.length} khoản` : dm(g.l[0].d)}${!g.to && f.pick[g.id] == null ? ', chưa rõ mục' : ''}</p><div class="sel"><select aria-label=${`Mục cho ${g.l[0].n || 'khoản này'}`} value=${pickOf(g)} onChange=${e => setF({pick: {...f.pick, [g.id]: e.target.value}})}>${opts(g)}</select><${Ic} n="b-caret-down" /></div></div>`)}
        ${gs.length > f.lim && html`<button type="button" class="lnk" onClick=${() => setF({lim: f.lim + 60})}>Xem thêm ${gs.length - f.lim} nhóm</button>`}
        ${n(r => r.err) > 0 && html`<div class="day"><span>Dòng có lỗi</span></div>${p.rows.filter(r => r.err).slice(0, 50).map(r => html`<div class="row"><span class="tx"><b>${r.n || 'Không có nội dung'}</b><span class="cout">${dm(r.d)}, ${r.err.toLowerCase()}</span></span></div>`)}`}`}`}<//>`;
};
/* nhập CSV */
X.csv = ({f}) => {
  const pick = async e => { const file = e.target.files[0]; e.target.value = ''; if (!file) return; try {
    if (file.size > 5e6) throw new Error('File quá lớn, tối đa 5 MB'); let s; try { s = new TextDecoder('utf-8', {fatal: true}).decode(await file.arrayBuffer()); } catch { throw new Error('File không phải UTF-8. Trong Excel chọn Lưu thành, kiểu CSV UTF-8'); }
    const l = Core.planCsv(s, {cats: Object.values(D.cats), wallets: D.wal, txs: D.tx, today: today(), alias: {'lam them': cat('them').n}}); if (!l.length) throw new Error('File chỉ có dòng tiêu đề'); setF({l, name: file.name, both: 0}); } catch (x) { setF({l: null, err: x.message}); } };
  const l = f.l || [], bad = l.filter(x => x.err), dup = l.filter(x => x.dup), ok = l.filter(x => !x.err && (f.both || !x.dup)), sum = total(ok.map(x => x.t));
  const run = () => takeIn(ok.map(x => x.t));
  return html`<${Sheet} t="Nhập từ file CSV" left="Hủy" foot=${ok.length > 0 && html`<${Save} t=${f.busy ? 'Đang nhập…' : `Nhập ${ok.length} khoản`} off=${f.busy} on=${run} />`}>
    <p class="dim" style="padding-bottom:12px">Tên ví và danh mục trong file phải giống trong app. Khoản đã có trong sổ không bị thay đổi.</p>
    <label class="btn s" style="position:relative;cursor:pointer"><${Ic} n="r-receipt" />${f.name ? 'Chọn file khác' : 'Chọn file CSV'}<input id="c-file" type="file" accept=".csv,text/csv,text/plain" aria-label="Chọn file CSV" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:pointer" onChange=${pick} /></label>
    <button type="button" class="lnk" onClick=${() => DL.save({filename: `${FILE}-mau-nhap.csv`, data: new Blob([Core.TEMPLATE], {type: 'text/csv'})}).catch(() => {})}>Tải file mẫu</button>
    ${l.length > 0 && html`<${Hd} t="Xem trước" /><div><${Fact} t="Nhập được" v=${ok.length} /><${Fact} t="Nghi trùng" v=${dup.length} c=${dup.length ? 'cwarn' : ''} /><${Fact} t="Có lỗi, bỏ qua" v=${bad.length} c=${bad.length ? 'cout' : ''} /><${Fact} t="Tổng thu, tổng chi" v=${`${num(sum.i)}, ${num(sum.e)}`} /></div>
      ${dup.length > 0 && html`<${Tog} t="Nhập cả khoản nghi trùng" v=${f.both} on=${v => setF({both: v ? 1 : 0})} />`}
      ${[...bad, ...dup, ...l.filter(x => !x.err && !x.dup)].slice(0, 100).map(x => html`<div class="row"><span class="tx"><b>Dòng ${x.line}${x.err ? '' : `: ${title(x.t)}`}</b><span class=${x.err ? 'cout' : x.dup ? 'cwarn' : ''}>${x.err || (x.dup ? 'Trùng ngày, số tiền và ví với khoản khác' : `${dm(x.t.d)} · ${under(x.t)}`)}</span></span>${!x.err && html`<span class=${'am ' + (x.t.k === 'i' ? 'cin' : '')}>${num(x.t.a)}</span>`}</div>`)}${l.length > 100 && html`<p class="hint">Chỉ hiện 100 dòng đầu, dòng lỗi được xếp trước.</p>`}`}<//>`;
};
/* ví */
X.wal = ({f}) => {
  const w = f.id && wal(f.id), raw0 = w && D.cfg.wallets?.[w.id], cr = f.t === 'credit', owe = f.neg ?? cr, bal = w ? D.bal[w.id] : 0, save = () => {
    if (cr && !f.st !== !f.pd) return setF({err: 'Chọn cả ngày sao kê và ngày đến hạn, hoặc bỏ trống cả hai'});
    const id = f.id || uid(), v = f.neg ?? cr ? -f.v : f.v, n = f.n.trim() || WT[f.t][0], o = !w ? {o: v} : f.set ? {o: (w.o || 0) + v - D.bal[f.id]} : {}; /* the balance changes only if the person touched it: a new name or colour never does */
    done([cfgOp({wallets: {[id]: {n, t: f.t, ...o, x: !!f.x, ng: f.t === 'bank' && f.ng || null, lim: cr ? f.lim || null : null, st: cr ? +f.st || null : null, pd: cr ? +f.pd || null : null, s: w ? w.s || 0 : Date.now()}}})], w ? 'Đã sửa ví.' : `Đã thêm ví ${n}.`, [['cfg', {wallets: {[id]: w ? {n: w.n, t: raw0?.t || w.t, ...(f.set ? {o: w.o || 0} : {}), x: !!w.x, ng: w.ng || null, lim: w.lim || null, st: w.st || null, pd: w.pd || null} : null}}]]);
  };
  return html`<${Sheet} t=${w ? 'Sửa ví' : 'Thêm ví'} left="Hủy" foot=${html`<${Save} on=${save} />`}>
    <${Pick} id="w-t" label="Loại ví" v=${f.t} on=${t => setF({t, ...(!w || !bal ? {neg: undefined} : {})})} opts=${Object.entries(WT).map(([k, v]) => [k, v[0]])} />
    <${Text} id="w-n" label="Tên ví" v=${f.n} on=${n => setF({n})} ph=${WT[f.t][0]} max=${30} hint="Đặt tên gợi nhớ là đủ, không cần số tài khoản." />
    <${Money} id="w-v" label=${cr ? owe ? 'Đang nợ thẻ' : 'Tiền dư trong thẻ' : owe ? 'Đang âm' : 'Số dư hiện tại'} v=${f.v} on=${v => setF({v, set: 1})} hint=${w ? 'Sửa số này nếu lệch với tiền thật.' : ''} />
    ${w && !cr && bal < 0 && html`<${Tog} t="Số dư đang âm" v=${f.neg} on=${neg => setF({neg, set: 1, v: neg ? -bal : 0})} />`}${cr && html`<${Tog} t="Thẻ đang dư tiền (trả thừa)" v=${!owe} on=${v => setF({neg: !v, set: 1})} />`}${f.t === 'bank' && w && html`<${Tog} t="Được phép âm (thấu chi)" v=${f.ng} on=${ng => setF({ng})} />`}
    ${cr && html`<${Money} id="w-l" label="Hạn mức tín dụng" v=${f.lim} on=${lim => setF({lim})} hint="Không bắt buộc" /><div class="two"><${Pick} id="w-s" label="Ngày sao kê" v=${String(f.st || '')} on=${st => setF({st})} opts=${DAYS} /><${Pick} id="w-p" label="Ngày đến hạn" v=${String(f.pd || '')} on=${pd => setF({pd})} opts=${DAYS} /></div>`}
    ${w && html`<${Tog} t="Ẩn ví, không tính vào tổng" v=${f.x} on=${x => setF({x})} /><br />
      <button type="button" class="btn s" onClick=${() => { S.sheets = []; go('book', {fw: w.id, fk: '', fc: '', fl: '', q: ''}); }}>Xem giao dịch của ví này</button>
      ${D.wal.length > 1 && movable(w.id).length > 0 && html`<br /><button type="button" class="btn s" onClick=${() => push('rew', {id: w.id, to: '', on: {}})}>Đổi ví cho nhiều khoản</button>`}
      ${!D.used[w.id] && D.wal.length > 1 && html`<br /><button type="button" class="btn s cout" onClick=${() => { done([cfgOp({wallets: {[w.id]: null}})], `Đã xóa ví ${w.n}.`, [['cfg', {wallets: {[w.id]: strip(w)}}]]); }}>Xóa ví</button>`}`}<//>`;
};
/* a wallet below zero: three ways to put it right, none of them done by the app itself */
X.neg = ({f}) => {
  const w = wal(f.id), b = w ? D.bal[w.id] : 0; if (!w || b >= 0) return html`<${Sheet} t=${w ? w.n : 'Ví'}><div class="zone"><span class="dim">Số dư hiện tại</span><${Fig} n=${b} /></div><p class="dim" style="padding-top:14px">Ví này không còn âm.</p><//>`;
  const since = Core.negSince(w, D.now), ins = D.now.filter(t => t.k === 't' && t.to === w.id), src = D.wal.filter(x => !x.x && x.id !== w.id && x.t !== 'credit').sort((a, b) => (b.t === 'bank') - (a.t === 'bank'))[0], n = movable(w.id).length;
  const way = (i, c, t, s, on) => html`<button type="button" class="row" onClick=${on}><${Tile} i=${i} c=${c} /><span class="tx"><b>${t}</b><span>${s}</span></span><${Ic} n="b-caret-right" /></button>`;
  return html`<${Sheet} t=${w.n}><div class="zone"><span class="dim">Đang âm</span><span class="cout"><${Fig} n=${-b} /></span><p class="dim">${since ? `Âm từ ${dm(since)}. ` : ''}Tiền thật không thể âm, nên sổ đang thiếu hoặc nhầm một chỗ nào đó.</p></div><br />
    <${Hd} t="Chọn cách sửa" /><div>
    ${src && way('arrows-left-right', 4, w.t === 'cash' ? 'Ghi bù lần rút tiền' : 'Ghi bù lần chuyển tiền vào', ins.length ? `Lần chuyển vào gần nhất đã ghi: ${vnd(ins[0].a)}, ${dm(ins[0].d)}` : 'Sổ chưa có lần chuyển tiền nào vào ví này', () => { pop(); openTx({k: 't', w: src.id, to: w.id}); })}
    ${D.wal.length > 1 && n > 0 && way('wallet', 5, 'Đổi ví cho các khoản chọn nhầm', `${n} khoản đang ghi ở ví này`, () => push('rew', {id: w.id, to: '', on: {}}))}
    ${way('money-wavy', 2, 'Nhập số tiền đang có thật', w.o ? `Số dư ban đầu đang là ${vnd(w.o)}` : 'Ví này chưa có số dư ban đầu', () => push('real', {id: w.id, v: null}))}</div>
    ${w.t === 'bank' && html`<br /><button type="button" class="btn s" onClick=${() => done([cfgOp({wallets: {[w.id]: {ng: true}}})], `Không nhắc ${w.n} âm nữa.`, [['cfg', {wallets: {[w.id]: {ng: null}}}]])}>Tài khoản này được phép âm</button>`}<//>`;
};
X.real = ({f}) => {
  const w = wal(f.id), dif = f.v == null ? 0 : f.v - D.bal[w.id], save = () => { if (f.v == null) return setF({err: 'Nhập số tiền đang có, hết tiền thì nhập 0'}); if (!done([cfgOp({wallets: {[w.id]: {o: (w.o || 0) + dif}}})], `${w.n} giờ là ${vnd(f.v)}.`, [['cfg', {wallets: {[w.id]: {o: w.o || 0}}}]])) return; if (top()?.t === 'neg') pop(); };
  return html`<${Sheet} t="Số tiền đang có" left="Hủy" foot=${html`<${Save} on=${save} />`}><${Money} id="n-v" label=${`${w.n} đang có`} v=${f.v} on=${v => setF({v})} zero hint="Đếm tiền hoặc xem app ngân hàng rồi nhập vào đây." />
    <p class="dim">${f.v == null ? '' : dif ? `Số dư ban đầu của ví đổi từ ${vnd(w.o || 0)} thành ${vnd((w.o || 0) + dif)}. ` : 'Khớp với sổ. '}Các khoản đã ghi giữ nguyên, không tính thêm thu hay chi.</p><//>`;
};
/* entries that can move to another wallet: income and spending, but not what belongs to a loan. Parts of one bill move together. */
const movable = id => D.tx.filter(t => t.w === id && (t.k === 'e' || t.k === 'i') && !t.g);
X.rew = ({f}) => {
  const w = wal(f.id), l = movable(f.id), pick = l.filter(t => f.on[t.id]), max = f.more || 60, sum = past(pick).reduce((s, t) => s + (t.k === 'e' ? t.a : -t.a), 0), to = wal(f.to), flip = t => { const v = !f.on[t.id]; setF({on: {...f.on, ...Object.fromEntries(l.filter(x => x.id === t.id || (t.h && x.h === t.h)).map(x => [x.id, v]))}}); };
  const save = () => { if (!pick.length) return setF({err: 'Chọn khoản cần đổi ví'}); if (!to) return setF({err: 'Chọn ví đúng'}); const put = (v, o = {}) => { for (const t of pick) (o[month(t.d)] ||= {tx: {}}).tx[t.id] = {w: v}; return Object.entries(o); }; if (done(put(f.to), `Đã đổi ${pick.length} khoản sang ${to.n}.`, put(f.id)) && top()?.t === 'neg' && D.bal[f.id] >= 0) pop(); };
  return html`<${Sheet} t="Đổi ví" left="Hủy" foot=${html`${pick.length > 0 && html`<p class="jt">${pick.length} khoản. ${w.n} còn ${vnd(D.bal[w.id] + sum)}${to ? `, ${to.n} còn ${vnd(D.bal[to.id] - sum)}` : ''}</p>`}<${Save} t=${pick.length ? `Đổi ${pick.length} khoản` : 'Đổi ví'} on=${save} />`}>
    <${Pick} id="n-w" label="Ví đúng của các khoản này" v=${f.to} on=${v => setF({to: v})} opts=${[['', 'Chọn ví'], ...walOpts().filter(x => x[0] !== f.id)]} />
    <div class="hd"><h2>Đang ở ${w.n}</h2><button type="button" class="lnk" onClick=${() => setF({on: pick.length === l.length ? {} : Object.fromEntries(l.map(t => [t.id, true]))})}>${pick.length === l.length ? 'Bỏ chọn' : 'Chọn hết'}</button></div>
    <div>${l.slice(0, max).map(t => html`<button type="button" class="row" key=${t.id} role="checkbox" aria-checked=${!!f.on[t.id]} onClick=${() => flip(t)}><span class=${'ck' + (f.on[t.id] ? ' on' : '')}>${f.on[t.id] && html`<${Ic} n="b-check" />`}</span><span class="tx"><b>${title(t)}</b><span>${dm(t.d)} · ${cat(t.c).n}</span></span><span class=${'am ' + (t.k === 'i' ? 'cin' : '')}>${(t.k === 'i' ? '+' : '−') + nf(t.a)}</span></button>`)}</div>${l.length > max && html`<button type="button" class="lnk" onClick=${() => setF({more: max + 100})}>Xem thêm ${l.length - max} khoản</button>`}<//>`;
};
const strip = ({id, pay, got, left, own, cl, done: paid, cn, need, slip, start, last, bare, loose, odd, ...o}) => o;
/* hạn mức */
X.bud = ({f}) => {
  const all = f.c === 'all', old = all ? D.bud.all : D.bud.c[f.c] || 0, a = avg3(f.c), put = v => ({bud: all ? {all: v} : {c: {[f.c]: v}}}), keepB = (v, m) => done([cfgOp(put(v))], m, [['cfg', put(old || null)]]);
  return html`<${Sheet} t=${all ? 'Hạn mức cả tháng' : `Hạn mức ${cat(f.c).n}`} left="Hủy" foot=${html`<${Save} off=${!f.v} on=${() => keepB(f.v, 'Đã đặt hạn mức.')} />`}>
    <${Money} id="b-v" label=${all ? 'Mỗi tháng chi tối đa' : `Mỗi tháng chi cho ${cat(f.c).n} tối đa`} v=${f.v} on=${v => setF({v})} />
    ${a > 0 && html`<button type="button" class="zone ask" onClick=${() => setF({v: a})}><span class="tx"><b>${vnd(a)}</b><span>Mức chi trung bình các tháng trước</span></span><span class="lnk">Dùng số này</span></button>`}
    ${old > 0 && html`<br /><button type="button" class="btn s" onClick=${() => keepB(null, 'Đã bỏ hạn mức.')}>Bỏ hạn mức này</button>`}<//>`;
};
/* khoản định kỳ */
X.rec = ({f}) => {
  const old = f.id && D.rec.find(r => r.id === f.id), save = () => {
    if (!f.a) return setF({err: 'Nhập số tiền trước'}); if (!f.c || cat(f.c).k !== f.k) return setF({err: 'Chọn danh mục'}); if (!f.next) return setF({err: 'Chọn ngày đến hạn'});
    const id = f.id || uid(), r = {k: f.k, a: f.a, c: f.c, w: f.w, n: f.n.trim(), f: f.f, next: f.next, dd: +f.next.slice(8) === dim(f.next.slice(0, 7)) && old?.next === f.next ? old.dd || +f.next.slice(8) : +f.next.slice(8), off: !!f.off, sub: f.k === 'e' && f.sub ? true : null, s: f.s || Date.now()};
    done([cfgOp({rec: {[id]: r}})], old ? 'Đã sửa khoản định kỳ.' : 'Đã thêm khoản định kỳ.', [['cfg', {rec: {[id]: old ? {sub: null, ...strip(old)} : null}}]]);
  };
  return html`<${Sheet} t=${old ? 'Sửa khoản định kỳ' : 'Khoản định kỳ'} left="Hủy" foot=${html`<${Save} on=${save} />`}>
    <div class="fld"><${Seg} label="Loại" v=${f.k} on=${k => setF({k, c: ''})} opts=${[['e', 'Khoản chi'], ['i', 'Khoản thu']]} /></div>
    ${f.sub && !old && html`<div class="chips" style="margin-bottom:12px">${SUBS.map(([n, c]) => html`<button type="button" class=${'chip ' + (f.n === n ? 'on' : '')} onClick=${() => setF({n, c: D.cats[c] ? c : f.c})}>${n}</button>`)}</div>`}
    <${Text} id="r-n" label="Tên khoản" v=${f.n} on=${n => setF({n})} ph=${f.k === 'e' ? 'Tiền điện' : 'Lương'} />
    <${Money} id="r-a" label="Số tiền" v=${f.a} on=${a => setF({a})} hint="Lúc ghi vào sổ vẫn sửa được." />
    <${Pick} id="r-c" label="Danh mục" v=${f.c} on=${c => setF({c})} opts=${[['', 'Chọn danh mục'], ...catList(f.k).map(c => [c.id, c.n])]} />
    <${Pick} id="r-w" label=${f.k === 'e' ? 'Trả từ ví' : 'Nhận vào ví'} v=${f.w} on=${w => setF({w})} opts=${walOpts()} />
    <${Pick} id="r-f" label="Lặp lại" v=${f.f} on=${v => setF({f: v})} opts=${Object.entries(FREQ)} />
    <${DateF} id="r-d" label=${f.sub ? 'Ngày gia hạn tới' : 'Lần tới đến hạn'} v=${f.next} on=${next => setF({next})} />
    ${f.k === 'e' && html`<${Tog} t="Là dịch vụ đăng ký" v=${f.sub} on=${sub => setF({sub})} />`}
    ${old && html`<${Tog} t="Tạm dừng" v=${f.off} on=${off => setF({off})} /><br /><button type="button" class="btn s" onClick=${() => { done([cfgOp({rec: {[old.id]: {next: nextOpen(old)}}})], 'Đã bỏ qua lần này.', [['cfg', {rec: {[old.id]: {next: old.next}}}]]); }}>Bỏ qua lần này</button><br /><button type="button" class="btn s cout" onClick=${() => { done([cfgOp({rec: {[old.id]: null}})], 'Đã xóa khoản định kỳ.', [['cfg', {rec: {[old.id]: strip(old)}}]]); }}>Xóa khoản này</button>`}<//>`;
};
/* vay nợ: sửa tên, số tiền, ngày hẹn */
/* The patches that give a debt's entries another name and, if flip, the other direction; interest recorded with them follows. */
const redebt = (d, who, flip) => {
  const ops = [], undo = [], lend = (d.dir === 'lend') !== !!flip, put = (t, p) => { const q = Object.fromEntries(Object.entries(p).filter(([k, v]) => (t[k] ?? null) !== v)); if (!Object.keys(q).length) return; ops.push([month(t.d), {tx: {[t.id]: q}}]); undo.push([month(t.d), {tx: {[t.id]: Object.fromEntries(Object.keys(q).map(k => [k, t[k] ?? null]))}}]); };
  for (const t of D.paid[d.id] || []) {
    put(t, {p: who, ...(t.p ? {} : {n: null}), ...(flip ? {o: -t.o} : {})});
    for (const x of interestOf(t)) put(x, {...(x.n === fxNote(d.who) ? {n: fxNote(who)} : x.n === `Lãi từ ${d.who}` || x.n === `Lãi trả ${d.who}` ? {n: lend ? `Lãi từ ${who}` : `Lãi trả ${who}`} : {}), ...(flip ? x.k === 'e' ? {k: 'i', c: 'lai'} : {k: 'e', c: lend ? 'khac' : 'laivay'} : {})});
  }
  return {ops, undo};
};
const editDebt = d => push('debtE', {id: d.id, d: d.d || '', who: d.who, a: d.a, due: d.due || '', dir: d.dir});
/* một lần vay hay trả bị ghi nhầm người: chuyển riêng lần đó */
const canMove = t => { const d = debt(t.b); return d && (LM[modeOf(t)].pay ? !d.cu : (!d.cu || !d.got) && (D.paid[d.id] || []).filter(x => !LM[modeOf(x)].pay).length > 1); };
X.move = ({f}) => {
  const t = D.tx.find(t => t.id === f.id), d = t && debt(t.b); if (!d) return html`<${Sheet} t="Đổi người"><p>Khoản này đã đổi hoặc xóa.</p><//>`;
  const M = LM[modeOf(t)], l = M.pay ? D.debts.filter(x => x.id !== d.id && x.dir === d.dir && !x.cu && x.left >= t.a) : [];
  const save = () => {
    const ops = [], undo = []; let to, who;
    if (M.pay) { to = l.find(x => x.id === f.to); if (!to) return setF({err: 'Chọn người bên dưới'}); who = to.who; const no = early(to, to, [...(D.paid[to.id] || []), {...t, b: to.id}], t); if (no) return setF({err: no}); }
    else {
      who = f.who.trim(); if (!who) return setF({err: 'Ghi tên trước'}); if (plain(who) === plain(d.who).trim()) return setF({err: 'Tên này đang là người của khoản'});
      const a = d.a - t.a; if (a < d.got) return setF({err: `Phần còn lại của ${d.who} đã trả ${vnd(d.got)}, nhiều hơn số vay. Chuyển lần trả trước.`});
      const no = early(d, {...d, a, ca: d.cu ? r2(d.ca - t.ca) : d.ca}, (D.paid[d.id] || []).filter(x => x.id !== t.id)); if (no) return setF({err: no});
      to = sameDebt(d.dir, who, d.cu); if (to?.due && to.due < t.d) return setF({err: `Khoản của ${to.who} hẹn trả ${dm(to.due)}, trước ngày vay này. Đổi hạn của khoản đó trước.`}); const cf = (v, o) => d.cu ? {ca: r2(v), ...o} : {}, id = to ? to.id : uid(); if (to) who = to.who;
      ops.push(cfgOp({debts: {[d.id]: {a, ...cf(d.ca - t.ca)}, [id]: to ? {a: to.a + t.a, ...cf(to.ca + t.ca)} : {dir: d.dir, who, a: t.a, d: t.d, due: null, s: Date.now(), ...cf(t.ca, {cu: d.cu})}}})); undo.push(['cfg', {debts: {[d.id]: {a: d.a, ...cf(d.ca)}, [id]: to ? {a: to.a, ...cf(to.ca)} : null}}]);
      if (to?.cu) { const r = recost({...to, a: to.a + t.a, ca: r2(to.ca + t.ca)}, [...(D.paid[to.id] || []), {...t, b: to.id}], t.d, t.id); ops.push(...r[0]); undo.push(...r[1]); } to = {id};
    }
    ops.push([month(t.d), {tx: {[t.id]: {b: to.id, p: who, ...(t.p ? {} : {n: null})}}}]); undo.push([month(t.d), {tx: {[t.id]: {b: t.b, p: t.p ?? null, n: t.n ?? null}}}]);
    for (const x of interestOf(t)) if (x.n === `Lãi từ ${d.who}` || x.n === `Lãi trả ${d.who}`) { ops.push([month(x.d), {tx: {[x.id]: {n: x.n.replace(d.who, () => who)}}}]); undo.push([month(x.d), {tx: {[x.id]: {n: x.n}}}]); }
    done(ops, `Đã chuyển ${vnd(t.a)} từ ${d.who} sang ${who}.`, undo, () => { S.sheets = S.sheets.slice(0, -2); paint(); });
  };
  return html`<${Sheet} t="Đổi người" left="Hủy" foot=${(!M.pay || l.length > 0) && html`<${Save} on=${save} />`}><p style="padding-bottom:14px">${M.t} ${vnd(t.a)} ngày ${dm(t.d)}, đang ghi cho <b>${d.who}</b>. Chỉ lần này được chuyển.</p>
    ${M.pay ? l.length ? html`<div class="wrapc" role="radiogroup" aria-label="Chuyển sang ai">${l.map(x => html`<button type="button" role="radio" aria-checked=${f.to === x.id} class=${'chip ' + (f.to === x.id ? 'on' : '')} onClick=${() => setF({to: x.id})}><span>${x.who}, còn ${brief(x.left)}</span></button>`)}</div>` : html`<p class="dim">Không có ai khác còn nợ từ ${vnd(t.a)} trở lên. Ghi khoản vay của người đó trước, rồi quay lại đây.</p>`
      : html`<${Text} id="m-n" label=${d.dir === 'lend' ? 'Ai vay' : 'Vay của ai'} v=${f.who} on=${who => setF({who})} max=${40} hint=${sameDebt(d.dir, f.who, d.cu) && plain(f.who).trim() !== plain(d.who).trim() ? `Cộng vào nợ đang có, ${leftF(sameDebt(d.dir, f.who, d.cu))}.` : ''} />`}<//>`;
};
X.debtE = ({f}) => {
  const d = debt(f.id), src = d ? (D.paid[d.id] || []).filter(t => !LM[modeOf(t)].pay) : []; if (!d) return html`<${Sheet} t="Khoản vay nợ"><p>Khoản này đã xóa.</p><//>`;
  const save = () => {
    const at = d.bare && f.d && f.d !== d.d, who = f.who.trim(), t = src[0], na = t ? t.a + f.a - d.a : 0, flip = f.dir !== d.dir, re = who === d.who && !flip ? {ops: [], undo: []} : redebt(d, who, flip), undo = [['cfg', {debts: {[d.id]: {who: d.who, a: d.a, due: d.due || null, dir: d.dir, ...(at ? {d: d.d || null} : {})}}}], ...re.undo];
    if (!who) return setF({err: 'Ghi tên trước'}); if (!f.a) return setF({err: 'Nhập số tiền'}); if (f.a < d.got) return setF({err: `Đã trả ${vnd(d.got)} rồi, không ghi thấp hơn được`});
    if (t && f.a !== d.a && na <= 0) return setF({err: 'Muốn ghi thấp hơn nữa thì mở từng lần vay trong danh sách'});
    const l = (D.paid[d.id] || []).map(x => x === t && na > 0 ? {...x, a: na} : x), d1 = {...d, a: f.a, d: at ? f.d : d.d}, last = Core.principal(d1, l).last;
    if (f.due && f.due < last && (f.due !== d.due || at)) return setF({err: `Hẹn trả ${dm(f.due)} trước lần vay ngày ${dm(last)}. Chọn ngày hẹn từ ${dm(last)} trở đi.`});
    const no = early(d, d1, l); if (no) return setF({err: no});
    const ops = [['cfg', {debts: {[d.id]: {who, a: f.a, due: f.due || null, dir: f.dir, ...(at ? {d: f.d} : {})}}}], ...re.ops];
    if (at && d.cu) { const r = recost(d1, l, f.d < (d.d || '') ? f.d : d.d || ''); ops.push(...r[0]); undo.push(...r[1]); }
    if (na > 0 && na !== t.a) { ops.push([month(t.d), {tx: {[t.id]: {a: na}}}]); undo.push([month(t.d), {tx: {[t.id]: {a: t.a}}}]); }
    done(ops, 'Đã sửa.', undo);
  };
  return html`<${Sheet} t="Sửa khoản vay nợ" left="Hủy" foot=${html`<${Save} on=${save} />`}>
    <${Seg} label="Chiều vay" v=${f.dir} on=${dir => setF({dir})} opts=${[['lend', 'Cho vay'], ['borrow', 'Đi vay']]} />
    ${f.dir !== d.dir ? html`<p class="cwarn" style="padding:12px 0 2px;font-weight:600">${f.dir === 'lend' ? `Đổi thành ${f.who.trim() || d.who} nợ mình.` : `Đổi thành mình nợ ${f.who.trim() || d.who}.`}${(D.paid[d.id] || []).some(t => t.w) ? ' Các lần đã ghi đổi chiều theo, số dư ví được tính lại.' : ''}</p>` : ''}<br />
    <${Text} id="d-n" label=${f.dir === 'lend' ? 'Ai vay' : 'Vay của ai'} v=${f.who} on=${who => setF({who})} max=${40} hint=${D.debts.some(x => x.id !== d.id && x.left && x.dir === f.dir && plain(x.who).trim() === plain(f.who).trim()) ? 'Đã có khoản khác cùng tên. Hai khoản vẫn để riêng.' : ''} />
    ${d.cu ? html`<p class="hint" style="margin-bottom:14px">${`Khoản này vay bằng ngoại tệ, ${curF(d.ca, d.cu)}. Muốn sửa số tiền thì ${src.length ? 'mở lần vay trong danh sách' : 'xóa khoản này rồi ghi lại'}.`}</p>` : src.length > 1 ? html`<p class="hint" style="margin-bottom:14px">Khoản này gồm ${src.length} lần vay, tổng ${vnd(d.a)}. Muốn sửa số tiền thì mở từng lần trong danh sách.</p>` : html`<${Money} id="d-a" label="Số tiền vay" v=${f.a} on=${a => setF({a})} />`}
    ${d.bare > 0 && html`<${DateF} id="d-d" label=${src.length ? `Ngày vay của phần ${vnd(d.bare)} chưa có ngày riêng` : 'Ngày vay'} v=${f.d} on=${v => setF({d: v})} />`}
    <${DateF} id="d-u" label="Hẹn trả ngày" v=${f.due} on=${due => setF({due})} none="Không bắt buộc" /><//>`;
};
X.debt = ({f}) => {
  const d = debt(f.id); if (!d) return html`<${Sheet} t="Khoản vay nợ"><p>Khoản này đã xóa.</p><//>`;
  const lend = d.dir === 'lend', all = D.paid[d.id] || [], src = all.filter(t => !LM[modeOf(t)].pay), wipe = () => { const l = all.flatMap(t => [t, ...interestOf(t)]); done([cfgOp({debts: {[d.id]: null}}), ...l.map(delOp)], 'Đã xóa khoản vay nợ và các lần trả.', [['cfg', {debts: {[d.id]: strip(d)}}], ...l.map(putOp)]); };
  return html`<${Sheet} t=${lend ? `${d.who} nợ mình` : `Mình nợ ${d.who}`} right="Sửa" onRight=${() => editDebt(d)} foot=${d.left > 0 && html`<${Save} t=${lend ? 'Ghi tiền thu về' : 'Ghi tiền đã trả'} on=${() => payDebt(d)} />`}>
    <div class="zone"><span class="dim">${d.own || d.left ? 'Còn lại hôm nay' : 'Đã trả xong'}</span><${Fig} n=${d.own} /><${Meter} v=${d.done} max=${d.a} /><span>${d.cu ? `${d.own ? `Còn ${curF(d.cn, d.cu)} trên ${curF(d.ca, d.cu)}` : curF(d.ca, d.cu)}` : `Đã trả ${num(d.done)} trên ${vnd(d.a)}`}${dueD(d)}${aheadD(d)}</span></div>${d.cu && d.left > 0 && html`<p class="dim" style="font-size:.92rem;padding-top:10px">${`Số tiền Việt tính theo tỷ giá lúc vay.${rateOf(d.cu) ? ` Theo giá Vietcombank ${dm(liveDay('fx'))} là ${vnd(Math.round(d.cl * rateOf(d.cu)))}.` : ''} Khi trả, phần chênh lệch tỷ giá được ghi riêng.`}</p>`}${d.odd && html`<p class="cwarn" style="padding-top:10px;font-weight:600">Ngoại tệ đã trả hết nhưng phần tiền Việt chưa khớp. Thường là do một lần trả từng bị đổi ngày ở bản cũ.</p><button type="button" class="btn s" onClick=${() => { const r = recost(d, all, ''); commit(r[0]) ? say('Đã tính lại. Số tiền thực trả giữ nguyên.', r[1]) : say(L.err); }}>Tính lại gốc và chênh lệch tỷ giá</button>`}${d.loose > 0 && html`<p class="cwarn" style="padding-top:10px;font-weight:600">${vnd(d.loose)} vay sau ngày hẹn ${dm(d.due)} nên chưa có hạn trả, và chưa nằm trong dự báo. Đặt lại ngày hẹn nếu cần.</p>`}${d.bare > 0 && src.length > 0 && html`<p class="cwarn" style="padding-top:10px;font-weight:600">${vnd(d.bare)} trong khoản này không có ngày vay riêng, đang tính từ ngày ${d.d ? dm(d.d) : 'đầu sổ'}. Nếu sai thì bấm Sửa.</p>`}<br />
    ${all.length > 0 && html`<${Hd} t="Đã ghi" /><div>${all.map(t => html`<${Row} t=${t} day />`)}</div><br />`}
    <button type="button" class="btn s" onClick=${() => editDebt(d)}><${Ic} n="r-pencil-simple" />Sửa người, số tiền, ngày hẹn</button><br />
    <button type="button" class="btn s" onClick=${() => openTx({k: 'x', m: lend ? 'lend' : 'borrow', who: d.who, mb: d.id, cu: d.cu || '', ...(d.cu ? {ca: 0, cr: rateOf(d.cu), crm: 0} : {}), w: loanW(d)})}><${Ic} n="b-plus" />${lend ? `Cho ${d.who} vay thêm` : `Vay thêm của ${d.who}`}</button><br />
    <button type="button" class="btn s cout" onClick=${wipe}>Xóa khoản này</button><//>`;
};
const payDebt = d => openTx({k: 'x', m: d.dir === 'lend' ? 'collect' : 'repay', b: d.id, ...takes({}, d), w: loanW(d)});
/* danh mục */
X.cats = ({f}) => { const k = f.k || 'e', l = Object.values(D.cats).filter(c => c.k === k).sort((a, b) => (!!a.x - !!b.x) || (a.s || 99) - (b.s || 99)); return html`<${Sheet} t="Danh mục" foot=${html`<button type="button" class="btn s" onClick=${() => push('cat', {k, n: '', i: 'dots-three-outline', c: 0})}><${Ic} n="b-plus" />Thêm danh mục</button>`}><${Seg} label="Loại" v=${k} on=${v => setF({k: v})} opts=${[['e', 'Khoản chi'], ['i', 'Khoản thu']]} /><div>${l.map(c => html`<button type="button" class="row" style=${c.x ? 'opacity:.55' : ''} onClick=${() => push('cat', {id: c.id, k: c.k, n: c.n, i: c.i, c: c.c, x: !!c.x, s: c.s})}><${Tile} i=${c.i} c=${c.c} /><span class="tx"><b>${c.n}</b>${c.x && html`<span>Đang ẩn</span>`}</span><span class="cin">Sửa</span></button>`)}</div><//>`; };
/* colour and picture of a category or a jar */
const Look = ({f, icons}) => html`<span class="lb">Màu</span><div class="cols6" role="radiogroup" aria-label="Màu">${[0, 1, 2, 3, 4, 5].map(c => html`<button type="button" class=${'c' + c} role="radio" aria-checked=${f.c === c} aria-label=${['Xanh lam', 'Đỏ gạch', 'Xanh lá', 'Hồng', 'Xanh dương', 'Vàng đất'][c]} onClick=${() => setF({c})}>${f.c === c && html`<${Ic} n="b-check" />`}</button>`)}</div>
    <span class="lb">Hình</span><div class="icons" role="radiogroup" aria-label="Hình">${icons.map(i => html`<button type="button" role="radio" aria-checked=${f.i === i} aria-label=${i} onClick=${() => setF({i})}><${Ic} n=${'i-' + i} /></button>`)}</div>`;
X.cat = ({f}) => {
  const old = f.id && D.cats[f.id], save = () => {
    if (!f.n.trim()) return setF({err: 'Đặt tên danh mục trước'});
    const id = f.id || uid(), v = {k: f.k, n: f.n.trim(), i: f.i, c: f.c, x: !!f.x, s: f.s || Date.now()}; if (!done([cfgOp({cats: {[id]: v}})])) return; if (f.back) setF({c: id});
    if (!f.back) say(old ? 'Đã sửa danh mục.' : `Đã thêm ${v.n}.`, [['cfg', {cats: {[id]: old ? {k: old.k, n: old.n, i: old.i, c: old.c, x: !!old.x, s: old.s} : null}}]]);
  };
  return html`<${Sheet} t=${old ? 'Sửa danh mục' : f.k === 'e' ? 'Danh mục chi mới' : 'Danh mục thu mới'} left="Hủy" foot=${html`<${Save} on=${save} />`}>
    <${Text} id="c-n" label="Tên" v=${f.n} on=${n => setF({n})} ph="Ví dụ: Cắt tóc" max=${20} />
    <${Look} f=${f} icons=${ICONS} /><br />
    ${old && html`<${Tog} t="Ẩn khỏi bảng chọn" v=${f.x} on=${x => setF({x})} />`}
    ${old && !CATS[f.id] && !D.used[f.id] && html`<br /><button type="button" class="btn s cout" onClick=${() => { done([cfgOp({cats: {[f.id]: null}})], `Đã xóa ${old.n}.`, [['cfg', {cats: {[f.id]: strip(old)}}]]); }}>Xóa danh mục</button>`}<//>`;
};
X.wals = () => html`<${Sheet} t="Ví tiền" foot=${html`<button type="button" class="btn s" onClick=${() => push('wal', {n: '', t: 'bank', v: 0})}><${Ic} n="b-plus" />Thêm ví</button>`}><div>${D.cash.map(w => html`<${WalRow} w=${w} />`)}</div><//>`;
/* cài đặt */
const DL = {async save({filename, data}) {
  const file = new File([data], filename, {type: data.type || (filename.endsWith('.xlsx') ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'application/json')});
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({files: [file]})) {
    try { return await navigator.share({files: [file]}); } catch (e) { if (e.name === 'AbortError') throw {code: 'declined'}; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}};
/* Backup: every document of the ledger, what still waits to be sent included, in one file. With a password the whole file is encrypted.
   The password is never kept; only a salted hash is, so that a slip of the finger is caught before it locks a file. */
const saved = f => { ls.set('sotc-luu', Date.now()); const n = f.n; pop(); if (top()) setF({bk: `Đã sao lưu ${n} khoản`}); say(`Đã sao lưu ${n} khoản.`); };
const later = e => e?.code === 'declined' ? 'Đã hủy, chưa sao lưu' : 'Chưa sao lưu được, thử lại';
const NEW = () => { const last = ls.get('sotc-luu') || 0; return D.tx.filter(t => (t.s || 0) > last).length; };
const EVERY = [['7', 'Mỗi tuần'], ['14', 'Mỗi hai tuần'], ['30', 'Mỗi tháng'], ['0', 'Không nhắc']], every = () => ls.get('sotc-nhac') ?? 14;
X.bk = ({f}) => {
  const old = ls.get('sotc-mk'), sec = f.sec ?? ls.get('sotc-bk') ?? true, first = sec && (!old || f.renew);
  const put = async (name, text) => { const n = f.n0; try { await DL.save({filename: name, data: new Blob([text], {type: 'application/json'})}); saved({n}); } catch (e) { setF({err: later(e)}); } };
  const plainOne = async () => { const docs = live(), n = Core.countTx(docs); try { await DL.save({filename: `${FILE}-sao-luu-${today()}.json`, data: new Blob([Core.makeBackup(docs, VER)], {type: 'application/json'})}); ls.set('sotc-bk', false); saved({n}); } catch (e) { setF({err: later(e)}); } };
  const make = async () => {
    const p = f.p || ''; if (first && p.length < 8) return setF({err: 'Mật khẩu cần ít nhất 8 ký tự'}); if (first && p !== f.p2) return setF({err: 'Hai lần nhập không giống nhau'}); if (!p) return setF({err: 'Nhập mật khẩu trước'});
    setF({busy: 1}); const back = o => top()?.t === 'bk' && setF({busy: 0, ...o});
    try {
      if (!first && await hashPin(p.normalize('NFC'), un64(old.s), old.n) !== old.h) return back({err: 'Khác với mật khẩu lần trước. Nếu muốn dùng mật khẩu mới, bấm Đổi mật khẩu'});
      const docs = live(), text = await Core.sealBackup(Core.makeBackup(docs, VER), p); if (await Core.openBackup(Core.sealed(text), p) == null) throw 0;
      let keep = null; if (first) { const s = crypto.getRandomValues(new Uint8Array(16)), n = 310000; keep = {s: b64(s), n, h: await hashPin(p.normalize('NFC'), s, n)}; }
      back({p: '', p2: '', file: text, keep, n0: Core.countTx(docs)});
    } catch { back({err: 'Trình duyệt này không tạo được file có mật khẩu'}); }
  };
  const out = () => { if (f.keep) ls.set('sotc-mk', f.keep); ls.set('sotc-bk', true); put(`${FILE}-sao-luu-${today()}-co-mat-khau.json`, f.file); };
  return html`<${Sheet} t="Sao lưu" foot=${f.file ? html`<${Save} t="Lưu file" on=${out} />` : sec ? html`<${Save} t=${f.busy ? 'Đang mã hóa…' : 'Tạo file sao lưu'} off=${f.busy} on=${make} />` : html`<${Save} t="Lưu file" on=${plainOne} />`}>
    ${f.file ? html`<div class="zone"><b>File đã sẵn sàng</b><p>${f.n0} khoản, đã mã hóa bằng mật khẩu. Bấm Lưu file rồi chọn nơi cất, ví dụ iCloud Drive hoặc Google Drive.</p></div>` : html`
    <${Tog} t="Đặt mật khẩu cho file" v=${sec} on=${sec => setF({sec, err: ''})} />
    ${sec ? html`<form onSubmit=${e => { e.preventDefault(); if (!f.busy) make(); }}><${Pass} id="k-p" label=${first ? 'Mật khẩu mới, ít nhất 8 ký tự' : 'Mật khẩu sao lưu'} v=${f.p} on=${p => setF({p, err: ''})} show=${f.see} auto=${first ? 'new-password' : 'current-password'} />
      ${first && html`<${Pass} id="k-p2" label="Nhập lại mật khẩu" v=${f.p2} on=${p2 => setF({p2, err: ''})} show=${f.see} auto="new-password" />`}<button type="submit" hidden></button></form>
      <${Tog} t="Hiện mật khẩu" v=${f.see} on=${see => setF({see})} />
      <p style="padding:12px 0"><b>Quên mật khẩu thì không ai mở lại được file</b>, kể cả người làm app. Nên ghi vào ứng dụng quản lý mật khẩu.</p>
      ${old && !f.renew && html`<button type="button" class="lnk" onClick=${() => setF({renew: 1, p: '', p2: '', err: ''})}>Đổi mật khẩu</button>`}${f.renew && html`<p class="dim">Các file cũ vẫn mở bằng mật khẩu cũ.</p>`}`
      : html`<p class="cwarn" style="padding:12px 0;font-weight:600">Ai có file này cũng đọc được toàn bộ sổ.</p>`}`}
    <div style="padding-top:14px"><${Pick} id="k-e" label="Nhắc sao lưu" v=${String(every())} on=${v => { ls.set('sotc-nhac', +v); paint(); }} opts=${EVERY} /></div>
    <p class="dim">${ls.get('sotc-luu') ? `Lần gần nhất ${when(ls.get('sotc-luu'))}, có ${NEW()} khoản ghi sau đó.` : 'Chưa sao lưu lần nào.'}</p><//>`;
};
const Pass = ({id, label, v, on, show, auto}) => html`<div class="fld"><label for=${id}>${label}</label><input id=${id} class="inp" type=${show ? 'text' : 'password'} autocomplete=${auto} autocapitalize="off" autocorrect="off" spellcheck=${false} maxlength="200" value=${v || ''} onInput=${e => on(e.target.value)} /></div>`;
async function pickBackup(e) {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  const bad = m => S.sheets.length ? setF({rs: m}) : say(m);
  try { if (file.size > 3e7) throw new Error('File quá lớn'); const text = await file.text(), o = Core.sealed(text); o ? push('open', {o}) : push('rest', {...Core.readBackup(text)}); } catch (x) { bad(x.message); }
}
X.open = ({f}) => {
  const run = async () => { if (!f.p) return setF({err: 'Nhập mật khẩu của file'}); setF({busy: 1}); let d, err; try { d = Core.readBackup(await Core.openBackup(f.o, f.p)); } catch (x) { err = x.message; }
    if (top()?.f.o !== f.o) return; if (err) return setF({busy: 0, err}); S.sheets = S.sheets.slice(0, -1); push('rest', d); };
  return html`<${Sheet} t="Mở file sao lưu" left="Quay lại" foot=${html`<${Save} t=${f.busy ? 'Đang mở…' : 'Mở file'} off=${f.busy} on=${run} />`}><p style="padding-bottom:14px">File này có mật khẩu. Nhập mật khẩu đã đặt lúc sao lưu.</p><form onSubmit=${e => { e.preventDefault(); if (!f.busy) run(); }}><${Pass} id="k-o" label="Mật khẩu" v=${f.p} on=${p => setF({p, err: ''})} show=${f.see} auto="current-password" /><button type="submit" hidden></button></form><${Tog} t="Hiện mật khẩu" v=${f.see} on=${see => setF({see})} /><//>`;
};
/* calendar file: the phone's own calendar does the reminding, also while the app is closed */
const nextPay = k => { if (!k.pd) return null; const ym = today().slice(0, 7), d = Core.onDay(ym, k.pd); return d >= today() ? d : Core.onDay(addM(ym, 1), k.pd); };
const calList = () => [...D.rec.filter(r => !r.off).map(r => ({id: 'dk-' + r.id, name: r.n || cat(r.c).n, d: r.next, f: r.f, dd: r.dd, a: r.a})), ...D.cards.filter(k => k.pd).map(k => ({id: 'the-' + k.id, name: `Trả thẻ ${k.n}`, d: nextPay(k), f: 'm', dd: k.pd, a: 0})),
  ...D.debts.filter(x => x.need && x.due && x.due >= today()).map(x => ({id: 'no-' + x.id, name: x.dir === 'lend' ? `Thu nợ ${x.who}` : `Trả nợ ${x.who}`, d: x.due, f: '', a: x.need}))].sort((a, b) => a.d < b.d ? -1 : 1);
X.cal = ({f}) => {
  const all = calList(), no = f.no || {}, l = all.filter(x => !no[x.id]), run = async () => { try { await DL.save({filename: `${FILE}-lich-nhac.ics`, data: new Blob([Core.makeIcs(l.map(x => ({...x, a: f.amt ? x.a : 0})), {before: +(f.b || 1)})], {type: 'text/calendar'})}); setF({ok: 1, err: ''}); } catch (e) { setF({err: e?.code === 'declined' ? 'Đã hủy, chưa lưu file' : 'Chưa tạo được file, thử lại'}); } };
  return html`<${Sheet} t="Nhắc bằng lịch" foot=${l.length > 0 && html`<${Save} t=${`Tạo file lịch, ${l.length} khoản`} on=${run} />`}>
    ${!all.length ? html`<div class="empty"><b>Chưa có khoản nào để nhắc</b>Thêm khoản định kỳ, thẻ có ngày đến hạn hoặc khoản nợ có hẹn ngày trước.</div>` : html`
    ${f.ok ? html`<div class="zone" style="margin-bottom:14px"><b>Đã tạo file</b><p>Mở file vừa lưu, chọn thêm tất cả vào Lịch.</p></div>` : html`<p style="padding-bottom:14px">App tạo một file. Mở file đó để thêm các khoản vào Lịch, rồi điện thoại tự nhắc kể cả khi không mở app.</p>`}
    <${Pick} id="l-b" label="Nhắc lúc 9 giờ sáng" v=${f.b || '1'} on=${b => setF({b})} opts=${[['0', 'Đúng ngày'], ['1', 'Trước 1 ngày'], ['3', 'Trước 3 ngày'], ['7', 'Trước 7 ngày']]} />
    <${Tog} t="Ghi cả số tiền" v=${f.amt} on=${amt => setF({amt: amt ? 1 : 0})} /><p class="hint">Lịch thường đồng bộ lên iCloud hoặc Google. Tắt mục này thì chỉ tên khoản được đưa vào lịch.</p>
    <${Hd} t="Các khoản sẽ nhắc" />${all.map(x => html`<${Tog} t=${`${x.name}, ${dm(x.d)}${x.f ? ', ' + FREQ[x.f].toLowerCase() : ''}`} v=${!no[x.id]} on=${v => setF({no: {...no, [x.id]: !v}, ok: 0})} />`)}
    <p class="dim" style="padding-top:14px;font-size:.92rem">Lịch không tự đổi theo app. Khi sửa, tạm dừng hoặc xóa một khoản, cần sửa trong Lịch hoặc xóa lời nhắc cũ rồi tạo file mới.</p>`}<//>`;
};
const FileRow = () => html`<label class="row" style="position:relative;cursor:pointer"><span class="tile cn"><${Ic} n="r-receipt" /></span><span class="tx"><b>Khôi phục từ file sao lưu</b><span>${top()?.f.rs || 'Chọn file .json đã sao lưu'}</span></span><${Ic} n="b-caret-right" /><input id="s-file" type="file" accept=".json,application/json" aria-label="Chọn file sao lưu" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:pointer" onChange=${pickBackup} /></label>`;
const when = ms => { const d = new Date(ms); return `${p2(d.getHours())}:${p2(d.getMinutes())}, ${dm(iso(d))}`; };
const Fact = ({t, v, c}) => html`<div class="row"><span class="tx"><b>${t}</b></span><span class=${'am ' + (c || '')}>${v}</span></div>`;
X.rest = ({f}) => {
  const now = Core.countTx(live()), run = async () => { if (f.bad && !f.res) return setF({err: `Bản lưu có ${f.bad} giao dịch không hợp lệ. Sổ hiện tại vẫn được giữ nguyên. Muốn cứu dữ liệu thì bật mục ở cuối trang này.`}); setF({busy: 1}); const e = await replaceAll(f.docs, 'restore'); if (e) return setF({busy: 0, err: e}); if (isObj(f.pref)) { Object.assign(S, {hide: !!f.pref.hide, eye: f.pref.eye || 'all', theme: f.pref.theme || ''}); savePref(); applyTheme(); } S.sheets = []; S.ym = null; go('home'); say(`Đã khôi phục ${f.n} khoản.`); };
  return html`<${Sheet} t="Khôi phục sổ" left="Quay lại" foot=${html`<button type="button" class="btn" disabled=${f.busy} onClick=${run}>${f.busy ? 'Đang khôi phục…' : now ? `Thay ${now} khoản đang có bằng ${f.n} khoản này` : `Khôi phục ${f.n} khoản`}</button>`}>
    <div><${Fact} t="Ngày sao lưu" v=${f.at ? when(Date.parse(f.at)) : 'Không rõ'} /><${Fact} t="Giao dịch" v=${f.n} /><${Fact} t="Ví" v=${f.wallets} /><${Fact} t="Khoản định kỳ" v=${f.rec} /><${Fact} t="Vay nợ" v=${f.debts} />${f.assets > 0 && html`<${Fact} t="Tài sản khác" v=${f.assets} />`}${f.bad > 0 && html`<${Fact} t="Giao dịch không hợp lệ" v=${f.bad} c="cout" />`}</div>
    ${f.bad > 0 && html`<div class="zone" role="alert" style="margin-top:12px"><b class="cout">Bản lưu có ${f.bad} giao dịch không hợp lệ</b>${f.bads.slice(0, 5).map(x => html`<p key=${x.id}>${x.d && Core.okDate(x.d) ? dm(x.d) : 'Không rõ ngày'}${x.n ? `, ${String(x.n).slice(0, 40)}` : ''}, số tiền ${x.a == null ? 'trống' : String(x.a).slice(0, 24)}: ${x.why.split(',')[0].toLowerCase()}</p>`)}${f.bad > 5 && html`<p>Và ${f.bad - 5} khoản khác.</p>`}</div>
      <p class="hint" style="margin-top:8px">Sổ hiện tại vẫn được giữ nguyên cho tới khi bật mục dưới và bấm thay. Các khoản lỗi được giữ y nguyên trong sổ, không tính vào số dư hay báo cáo, xem và sửa ở Kiểm tra dữ liệu. Nên sửa xong rồi mới sao lưu ra file, vì file có khoản lỗi sẽ không nhập lại được.</p><${Tog} t="Vẫn khôi phục để cứu dữ liệu" v=${!!f.res} on=${v => setF({res: v ? 1 : 0, err: ''})} />`}
    ${now > 0 && html`<p style="padding-top:14px">Sổ đang có được giữ lại một bản trong mục Bản lưu tự động trước khi thay.</p>`}<//>`;
};
/* safety copies kept in IndexedDB */
const WHY = {update: 'Trước khi dùng phiên bản mới', day: 'Bản lưu hằng ngày', restore: 'Trước khi khôi phục', import: 'Trước khi nhập file', broken: 'Sổ bị lỗi, giữ nguyên trạng'};
X.snaps = ({f}) => {
  useEffect(() => { box.snaps(who()).then(l => setF({l}), () => setF({l: [], no: 1})); }, []);
  const pick = s => { try { push('rest', {...Core.readBackup(Core.makeBackup(s.docs, VER, new Date(s.at)), true), pref: s.pref}); } catch (e) { setF({err: e.message}); } };
  return html`<${Sheet} t="Bản lưu tự động">${!f.l ? html`<p class="dim">Đang mở…</p>` : f.l.length ? html`<div>${f.l.map(s => html`<button type="button" class="row" disabled=${s.why === 'broken'} onClick=${() => pick(s)}><span class="tx"><b>${when(s.at)}</b><span>${WHY[s.why]}${s.why === 'broken' ? '' : `, ${s.n} khoản`}</span></span>${s.why !== 'broken' && html`<${Ic} n="b-caret-right" />`}</button>`)}</div>` : html`<div class="empty"><b>Chưa có bản lưu nào</b>${f.no ? 'Trình duyệt này không cho lưu bản sao.' : 'App tự lưu mỗi ngày một bản khi có ghi sổ.'}</div>`}
    <p class="dim" style="padding-top:16px;font-size:.92rem">Các bản này nằm cùng máy với sổ. Mất máy hoặc xóa app thì mất theo, nên vẫn cần sao lưu ra file.</p><//>`;
};
/* data check: shows, never changes */
const KIND = {bad: 'Không hợp lệ', dup: 'Có thể bị trùng', cat: 'Thiếu danh mục', wal: 'Thiếu ví', debt: 'Vay nợ thiếu gốc', link: 'Cần xem lại liên kết', date: 'Ngày ở tương lai'};
const wrongs = () => { const o = l => Object.fromEntries(l.map(x => [x.id, x])); return Core.health(S.demo || live(), {cats: D.cats, wallets: o(D.wal), debts: o(D.debts), today: today()}); };
X.health = ({f}) => {
  useEffect(() => { Promise.all([navigator.storage?.persisted?.().catch(() => null), box.getCopy(who()).catch(() => null)]).then(([keep, copy]) => setF({keep, copy: copy?.at || 0})); }, []);
  const {n, list} = wrongs(), kb = Math.round(ls.used() / 1024), w = waiting(), last = ls.get('sotc-luu'), full = L.mode === 'local' && kb > 4000;
  return html`<${Sheet} t="Kiểm tra dữ liệu">
    <div><${Fact} t="Giao dịch" v=${n} /><${Fact} t="Ví" v=${D.wal.length} />
    <${Fact} t="Nơi lưu sổ" v=${L.mode === 'local' ? 'Trên máy này' : 'Tài khoản Claude'} />
    <${Fact} t="Chờ đồng bộ" v=${L.mode === 'local' ? 'Không dùng đồng bộ' : w || 'Không có'} c=${w ? 'cwarn' : ''} />
    <${Fact} t="Sao lưu ra file" v=${last ? when(last) : 'Chưa lần nào'} c=${last ? '' : 'cwarn'} />
    <${Fact} t="Bản sao trong máy" v=${L.copyFail ? 'Không lưu được' : f.copy ? when(Math.max(f.copy, L.copied)) : 'Chưa có'} c=${L.copyFail ? 'cout' : ''} />
    <${Fact} t="Dung lượng đã dùng" v=${`${raw(kb)} KB${full ? ', sắp đầy' : ''}`} c=${full ? 'cwarn' : ''} />
    <${Fact} t="Tình trạng lưu" v=${L.fail ? 'Đang có lỗi' : 'Bình thường'} c=${L.fail ? 'cout' : ''} />
    ${f.keep != null && html`<${Fact} t="Trình duyệt cam kết giữ sổ" v=${f.keep ? 'Có' : 'Chưa'} />`}</div>
    ${L.fail && html`<p class="hint cout">${FAIL[L.fail]}</p>${L.mode === 'cloud' && html`<button type="button" class="btn s" onClick=${() => { L.tries = 0; flushAll(); }}>Thử đồng bộ lại</button>`}`}
    ${L.conf.length > 0 && html`<${Hd} t="Hai thiết bị ghi khác nhau" />${L.conf.map(c => html`<div class="zone" style="margin-bottom:10px"><b>${c.e[0] === 'tx' ? title({k: 'e', n: '', ...(isObj(c.base) ? c.base : {}), ...(isObj(c.mine) ? c.mine : {})}) : 'Ví, danh mục hoặc kế hoạch'}</b><p class="dim">Máy này: ${sayOne(c.mine)}</p><p class="dim">Đã đồng bộ: ${sayOne(at(L.docs[c.id], c.e))}</p><div class="two" style="margin-top:10px"><button type="button" class="btn s" onClick=${() => settle(c, 'theirs')}>Giữ bản đã đồng bộ</button><button type="button" class="btn s" onClick=${() => settle(c, 'mine')}>Dùng bản máy này</button></div></div>`)}`}
    <${Hd} t=${list.length ? `${list.length} điểm cần xem lại` : 'Không thấy điểm nào cần xem lại'} />
    ${list.length > 0 && html`<p class="dim">App chỉ báo, không tự xóa hay sửa. Bấm vào khoản để xem.</p>`}
    ${Object.entries(KIND).map(([k, name]) => { const l = list.filter(x => x.kind === k); return l.length > 0 && html`<div class="day"><span>${name}</span><span>${l.length}</span></div>${l.slice(0, 50).map(x => { const t = D.tx.find(t => t.id === x.id); return html`<button type="button" class="row" style="opacity:1" disabled=${!t && !isObj(x.t)} onClick=${() => t ? editTx(t) : push('bad', {id: x.id, doc: x.doc, t: x.t, a: 0})}><span class="tx"><b>${t ? title(t) : isObj(x.t) && typeof x.t.n === 'string' && x.t.n || `Khoản ${x.id}`}</b><span>${x.text}</span></span><span class="am">${t ? num(t.a) : '?'}${t && html`<span>${dm(t.d)}</span>`}</span></button>`; })}`; })}<//>`;
};
/* an entry that counts nowhere: shown as it is, put right or taken out only by hand */
X.bad = ({f}) => {
  const t = f.t, fix = t.k !== 'x' && Core.usable({...t, a: 1, ca: null, cr: null}), put = (v, back, msg) => JSON.stringify(at(S.demo || live(), [f.doc, 'tx', f.id]) ?? null) !== JSON.stringify(t) ? setF({err: 'Khoản này vừa được sửa hoặc xóa ở nơi khác. Đóng lại rồi mở bản mới.'}) : done([[f.doc, {tx: {[f.id]: v}}]], msg, [[f.doc, {tx: {[f.id]: back}}]]), keep = {a: t.a ?? null, cu: t.cu ?? null, ca: t.ca ?? null, cr: t.cr ?? null};
  return html`<${Sheet} t="Khoản không hợp lệ" foot=${fix && html`<${Save} t="Lưu số tiền đúng" on=${() => f.a ? put({a: f.a, cu: null, ca: null, cr: null}, keep, 'Đã sửa. Khoản này được tính vào sổ.') : setF({err: 'Nhập số tiền đúng trước'})} />`}>
    <div class="zone"><b>${Core.badWhy(t)}</b></div><br /><div><${Fact} t="Ngày" v=${String(t.d ?? 'Trống').slice(0, 20)} /><${Fact} t="Số tiền đang lưu" v=${String(t.a ?? 'Trống').slice(0, 24)} />${t.cu && html`<${Fact} t="Ngoại tệ, tỷ giá" v=${`${t.ca} ${t.cu}, ${t.cr}`.slice(0, 40)} />`}<${Fact} t="Ví" v=${wName(t.w)} />${t.n && html`<${Fact} t="Ghi chú" v=${String(t.n).slice(0, 60)} />`}</div><br />
    ${fix && html`<${Money} id="x-a" label="Số tiền đúng" v=${f.a} on=${a => setF({a})} />`}<button type="button" class="btn s cout" onClick=${() => put(null, t, 'Đã xóa khoản không hợp lệ.')}>Xóa khoản này</button><//>`;
};
const sayOne = v => !v ? 'đã xóa' : v.a != null ? `${vnd(v.a)}${v.d ? `, ${dm(v.d)}` : ''}${v.n ? `, ${v.n}` : ''}` : v.n || v.who || 'đã sửa';

/* ---------- screen lock ----------
   Only covers the screen: the ledger itself is not encrypted. The code is kept as a salted PBKDF2 hash, on this device only and never in a backup. */
const PIN = {get: () => ls.get('sotc-khoa'), left: 0, seen: Date.now()};
const b64 = u => btoa(String.fromCharCode(...u)), un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function hashPin(pin, salt, n) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']); return b64(new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: n}, k, 256))); }
async function setPin(pin) { const salt = crypto.getRandomValues(new Uint8Array(16)), n = 310000, h = await hashPin(pin, salt, n); return ls.set('sotc-khoa', {h, s: b64(salt), n, after: PIN.get()?.after ?? 60}); }
/* five wrong codes, then a wait that doubles; kept across restarts */
async function tryPin(pin) {
  const p = PIN.get(); if (!p) return ''; if ((p.until || 0) > Date.now()) return `Thử lại sau ${Math.ceil((p.until - Date.now()) / 1000)} giây`;
  if (await hashPin(pin, un64(p.s), p.n) === p.h) { ls.set('sotc-khoa', {...p, miss: 0, until: 0}); return ''; }
  const miss = (p.miss || 0) + 1, w = miss < 5 ? 0 : Math.min(3600, 30 * 2 ** (miss - 5)); ls.set('sotc-khoa', {...p, miss, until: w ? Date.now() + w * 1000 : 0});
  return w ? `Sai nhiều lần. Thử lại sau ${w} giây` : 'Mã không đúng';
}
const lock = () => { if (PIN.get() && !S.lock) { document.activeElement?.blur?.(); set({lock: {v: ''}, toast: null}); } };
const poke = () => { PIN.seen = Date.now(); };
for (const e of ['pointerdown', 'keydown']) addEventListener(e, poke, {capture: true, passive: true});
setInterval(() => { const p = PIN.get(); if (p && !S.lock && !document.hidden && Date.now() - PIN.seen > Math.max(60, p.after) * 1000) lock(); }, 5000);
const PinPad = ({v, on, off}) => html`<div class="dots" aria-label=${`Đã nhập ${v.length} trên 6 số`}>${[0, 1, 2, 3, 4, 5].map(i => html`<i class=${i < v.length ? 'on' : ''}></i>`)}</div><div class="pinp">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map(k => k ? html`<button type="button" disabled=${off} aria-label=${k === '<' ? 'Xóa một số' : k} onClick=${() => on(k === '<' ? v.slice(0, -1) : (v + k).slice(0, 6))}>${k === '<' ? html`<${Ic} n="i-backspace" />` : k}</button>` : html`<span></span>`)}</div>`;
function Lock() {
  const s = S.lock, type = async v => {
    if (s.busy) return; set({lock: {...s, v, err: ''}}); if (v.length < 6) return;
    set({lock: {...s, v, busy: 1}}); let err; try { err = await tryPin(v); } catch { err = 'Trình duyệt này không kiểm tra được mã'; }
    if (err) return set({lock: {v: '', err}}); poke(); set({lock: null}); flushAll();
  };
  useEffect(() => { const kd = e => { const c = S.lock; if (!c || c.forgot) return; if (/^\d$/.test(e.key)) KEY((c.v + e.key).slice(0, 6)); else if (e.key === 'Backspace') KEY(c.v.slice(0, -1)); }; addEventListener('keydown', kd); return () => removeEventListener('keydown', kd); }, []);
  KEY = type;
  return html`<main class="lock field"><div class="w"><h1>${NAME}</h1>${s.forgot ? html`<p>Mã khóa không lấy lại được. Có thể xóa sổ trên máy này để bắt đầu lại, rồi khôi phục từ file sao lưu.</p><p>Không có file sao lưu thì sẽ mất toàn bộ sổ.</p><button type="button" class="btn" onClick=${async () => { if (!s.sure) return set({lock: {...s, sure: 1}}); if (await wipeAll()) { ls.set('sotc-khoa', null); set({lock: null}); } else set({lock: {...s, err: 'Chưa xóa được, thử lại khi có mạng'}}); }}>${s.sure ? 'Bấm lần nữa để xóa sổ trên máy' : 'Xóa sổ và gỡ mã khóa'}</button><button type="button" class="lnk" onClick=${() => set({lock: {v: ''}})}>Quay lại nhập mã</button>${s.err && html`<p role="alert">${s.err}</p>`}`
    : html`<p role="status">${s.err || (s.busy ? 'Đang kiểm tra…' : 'Nhập mã 6 số để mở sổ')}</p><${PinPad} v=${s.v} on=${type} off=${s.busy} /><button type="button" class="lnk" onClick=${() => set({lock: {v: '', forgot: 1}})}>Quên mã</button>`}</div></main>`;
}
let KEY = () => {};
X.pin = ({f}) => {
  const p = PIN.get(), step = f.step || (p ? 'menu' : 'new'), type = async v => {
    setF({v}); if (v.length < 6) return;
    if (step === 'new') return setF({v: '', first: v, step: 'again'});
    if (step === 'again') { if (v !== f.first) return setF({v: '', first: '', step: 'new', err: 'Hai lần nhập không giống nhau, nhập lại từ đầu'}); let ok = false; try { ok = await setPin(v); } catch {} if (!ok) return setF({v: '', step: 'new', err: 'Trình duyệt này không lưu được mã khóa'}); pop(); return say('Đã bật khóa bằng mã.'); }
    const err = await tryPin(v); if (err) return setF({v: '', err});
    if (step === 'off') { ls.set('sotc-khoa', null); pop(); return say('Đã tắt khóa.'); }
    setF({v: '', step: 'new'});
  };
  return html`<${Sheet} t="Khóa bằng mã">${step === 'menu' ? html`<${Pick} id="p-a" label="Khóa lại khi" v=${String(p.after)} on=${v => { ls.set('sotc-khoa', {...PIN.get(), after: +v}); paint(); }} opts=${[['0', 'Vừa rời app'], ['60', 'Rời app hoặc không bấm 1 phút'], ['300', 'Rời app hoặc không bấm 5 phút']]} />
      <button type="button" class="btn s" onClick=${() => setF({step: 'old'})}>Đổi mã</button><br /><button type="button" class="btn s cout" onClick=${() => setF({step: 'off'})}>Tắt khóa</button>`
    : html`<p style="text-align:center;font-weight:600">${{new: 'Nhập mã mới gồm 6 số', again: 'Nhập lại lần nữa', old: 'Nhập mã hiện tại', off: 'Nhập mã hiện tại để tắt'}[step]}</p><${PinPad} v=${f.v || ''} on=${type} />`}
    <p class="dim" style="padding-top:18px;font-size:.92rem">Mã này che màn hình khi người khác cầm máy, không mã hóa sổ. Người rành kỹ thuật mở được máy vẫn đọc được số liệu. Quên mã thì phải xóa sổ trên máy và khôi phục từ file sao lưu, nên hãy sao lưu trước khi bật.</p><//>`;
};
X.inst = () => html`<${Sheet} t="Thêm vào màn hình chính">
  <p><b>iPhone, iPad</b></p><p>Mở trang này bằng Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính rồi bấm Thêm.</p><br />
  <p><b>Android</b></p><p>Mở bằng Chrome, bấm nút ba chấm, chọn Thêm vào màn hình chính hoặc Cài đặt ứng dụng.</p><br />
  <p>Sau đó luôn mở app bằng biểu tượng trên màn hình chính. Trên iPhone, sổ ghi trong Safari và sổ trong app là hai sổ riêng.</p><//>`;
X.set = ({f}) => {
  const item = (icon, t, sub, on) => html`<button type="button" class="row" onClick=${on}><span class="tile cn"><${Ic} n=${icon} /></span><span class="tx"><b>${t}</b>${sub && html`<span>${sub}</span>`}</span><${Ic} n="b-caret-right" /></button>`;
  return html`<${Sheet} t="Cài đặt">
    <span class="lb">Cỡ chữ</span><div class="fld"><${Seg} label="Cỡ chữ" v=${S.size} on=${size => { set({size}); savePref(); applySize(); if (!S.demo && !commit([['cfg', {set: {size}}]])) say(L.err); }} opts=${[[0, 'Vừa'], [1, 'Lớn'], [2, 'Rất lớn']]} /></div>
    <span class="lb">Giao diện</span><div class="fld"><${Seg} label="Giao diện" v=${S.theme} on=${theme => { set({theme}); savePref(); applyTheme(); }} opts=${[['', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Tối']]} /></div>
    <span class="lb">Con mắt ở Tổng quan che</span><div class="fld"><${Seg} label="Con mắt che" v=${S.eye} on=${eye => { set({eye}); savePref(); }} opts=${[['all', 'Mọi số tiền'], ['net', 'Chỉ tổng tài sản']]} /></div>
    <${Pick} id="s-d" label="Tháng của sổ bắt đầu từ ngày" v=${String(D.start)} on=${v => { S.ym = null; if (!commit([['cfg', {set: {start: +v}}]])) say(L.err); }} opts=${Array.from({length: 28}, (_, i) => [String(i + 1), i ? `Ngày ${i + 1}` : 'Ngày 1 (theo lịch)'])} />
    <${Tog} t="Mở app là hiện bảng ghi tiền" v=${ls.get('sotc-nhanh')} on=${v => { ls.set('sotc-nhanh', v || null); paint(); }} />
    <div>${item('r-wallet', 'Ví tiền', 'Thêm, sửa số dư, ẩn ví', () => push('wals'))}${item('i-airplane-tilt', 'Chuyến đi', D.trip ? `${D.trip.n}, đến ${dm(D.trip.to)}` : 'Tự chọn sẵn ngoại tệ và nhãn', () => push('trips'))}${item('i-piggy-bank', 'Chia hũ', D.jar ? `${D.jar.list.length} hũ` : 'Tự chia thu nhập theo tỷ lệ của bạn', () => { S.sheets = []; go('plan', {plan: 'jar'}); })}${item('r-tag', 'Danh mục', 'Đổi tên, đổi hình, thêm mới', () => push('cats'))}
    ${DL ? item('r-download-simple', 'Xuất ra Excel', f.msg || `${D.tx.length} khoản, kèm tổng từng tháng`, exportX) : item('r-copy', 'Sao chép để dán vào Excel', f.msg || `${D.tx.length} khoản`, copyT)}
    ${item('r-receipt', 'Nhập sao kê ngân hàng', 'Từ file Excel hoặc CSV của ngân hàng', () => push('bank'))}
    ${item('r-note-pencil', 'Nhập từ file CSV', 'Đưa giao dịch từ Excel vào sổ', () => push('csv'))}
    ${!S.demo && item('r-copy', 'Sao lưu ngay', f.bk || (ls.get('sotc-luu') ? `Lần gần nhất ${when(ls.get('sotc-luu'))}` : 'Lưu một file vào Tệp hoặc iCloud'), () => push('bk'))}
    <${FileRow} />
    ${item('r-calendar-check', 'Nhắc bằng lịch điện thoại', 'Đưa khoản định kỳ, thẻ, hẹn nợ vào Lịch', () => push('cal'))}
    ${!S.demo && item('r-note-pencil', 'Bản lưu tự động', 'Quay lại sổ của những ngày trước', () => push('snaps'))}
    ${item('r-target', 'Kiểm tra dữ liệu', [wrongs().list.length ? `${wrongs().list.length} điểm cần xem lại` : 'Không thấy điểm nào bất thường', L.conf.length && `${L.conf.length} khoản lệch giữa hai thiết bị`].filter(Boolean).join(', '), () => push('health'))}
    ${!S.demo && item('r-eye-slash', 'Khóa bằng mã', PIN.get() ? 'Đang bật' : 'Đang tắt', () => push('pin'))}
    ${!S.demo && item('r-trash', 'Xóa toàn bộ sổ', '', () => push('wipe'))}</div>
    <p class="dim" style="padding-top:20px;font-size:.92rem">${L.mode === 'local' ? 'Sổ chỉ nằm trên máy này, không gửi đi đâu. Xóa app hoặc mất máy là mất sổ, nên sao lưu đều đặn.' : `${waiting() ? `${waiting()} thay đổi đã lưu trên máy này, đang chờ đồng bộ. ` : 'Mọi thay đổi đã đồng bộ. '}` + 'Sổ lưu riêng trong tài khoản Claude đang đăng nhập, mở trên máy khác vẫn thấy. Chia sẻ app cho ai thì người đó có sổ riêng, không thấy số liệu ở đây.'}</p><p class="dim" style="padding-top:10px;font-size:.92rem">${NAME} ${VER}${TEST ? ', bản TEST' : ''}${fr.t && html`<br /><span id="khung">Khung ${fr.t}</span>`}</p><//>`;
};
async function wipeAll() {
  try {
    if (L.mode === 'cloud') { for (const id of Object.keys(live())) await L.db.doc(`${L.base}/${id}`).delete(); }
    const me = who(); clearTimeout(mT); await box.clear(me).catch(() => {});
    L.docs = {}; L.pend = {}; L.orig = {}; L.conf = []; L.raw = null; L.copied = 0; ls.set('sotc-may', null); ls.set('sotc-mk', null); ls.set('sotc-sk', null); for (const s of Object.values(SRC)) { ls.set(s.key, null); s.v = null; } ls.set('sotc-luu', null); ls.set('sotc-dau', Date.now());
    if (L.mode === 'cloud') { saveQueue({}, {}); ls.set('sotc-xd-' + L.base, null); }
    if (L.mode === 'broken') L.mode = 'local';
    S.demo = null; S.sheets = []; go('home'); change(); return true;
  } catch { return false; }
}
X.wipe = ({f}) => {
  const run = async () => { if (!f.sure) return setF({sure: 1}); setF({busy: 1}); if (!await wipeAll()) setF({busy: 0, sure: 0, err: 'Chưa xóa hết được. Kiểm tra mạng rồi thử lại.'}); };
  return html`<${Sheet} t="Xóa toàn bộ sổ" left="Quay lại" foot=${html`<button type="button" class="btn" disabled=${f.busy} onClick=${run}>${f.busy ? 'Đang xóa…' : f.sure ? 'Bấm lần nữa để xóa hết' : 'Xóa hết'}</button>`}><p>Xóa ${D.tx.length} khoản đã ghi, cùng ví, hạn mức, khoản định kỳ, vay nợ và hũ, kể cả các bản lưu tự động. Xóa rồi không lấy lại được.</p><br /><p>Nên bấm Sao lưu ngay ở trang Cài đặt trước.</p><//>`;
};

/* ---------- Excel: a small .xlsx writer (stored zip, no library) ---------- */
const CRC = Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
function zip(files) {
  const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
  const le = (n, b) => Array.from({length: b}, (_, i) => n >>> 8 * i & 255);
  for (const [name, text] of files) {
    const nm = enc.encode(name), data = enc.encode(text); let c = ~0; for (const x of data) c = CRC[(c ^ x) & 255] ^ c >>> 8; c = ~c >>> 0;
    const head = [...le(20, 2), ...le(0x800, 2), 0, 0, 0, 0, ...le(33, 2), ...le(c, 4), ...le(data.length, 4), ...le(data.length, 4), ...le(nm.length, 2), 0, 0];
    parts.push(new Uint8Array([80, 75, 3, 4, ...head]), nm, data);
    cd.push(new Uint8Array([80, 75, 1, 2, 20, 0, ...head, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...le(off, 4)]), nm); off += 30 + nm.length + data.length;
  }
  const size = cd.reduce((s, x) => s + x.length, 0);
  return new Blob([...parts, ...cd, new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0, ...le(files.length, 2), ...le(files.length, 2), ...le(size, 4), ...le(off, 4), 0, 0])]);
}
function xlsx(sheets) {
  const esc = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[<>&"]/g, c => ({'<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;'}[c]));
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', R = NS + 'officeDocument/2006/relationships', M = NS + 'spreadsheetml/2006/main';
  const cell = (v, r, c) => { const ref = String.fromCharCode(65 + c) + r; if (v == null || v === '') return ''; if (r === 1) return `<c r="${ref}" s="3" t="inlineStr"><is><t>${esc(v)}</t></is></c>`; if (typeof v === 'number') return `<c r="${ref}" s="2"><v>${v}</v></c>`; if (v.d) { const [y, m, d] = v.d.split('-').map(Number); return `<c r="${ref}" s="1"><v>${Date.UTC(y, m - 1, d) / 864e5 + 25569}</v></c>`; } return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`; };
  const files = [
    ['[Content_Types].xml', `${H}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${H}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="${NS}package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${H}<styleSheet xmlns="${M}"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, `${H}<worksheet xmlns="${M}"><sheetViews><sheetView workbookViewId="0"${i ? '' : ' tabSelected="1"'}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${s.w.map((w, c) => `<col min="${c + 1}" max="${c + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r, j) => `<row r="${j + 1}">${r.map((v, c) => cell(v, j + 1, c)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${String.fromCharCode(64 + s.w.length)}${Math.max(2, s.rows.length)}"/></worksheet>`])];
  return zip(files);
}
const KN = {e: 'Chi', i: 'Thu', t: 'Chuyển ví'};
const tableTx = (fx = D.tx.some(fxOf)) => bare(() => [['Ngày', 'Loại', 'Danh mục', 'Nội dung', 'Ví', 'Thu', 'Chi', 'Chuyển, vay nợ', 'Nhãn', ...(fx ? ['Tiền gốc', 'Tỷ giá'] : [])], ...[...D.tx].reverse().map(t => [{d: t.d}, KN[t.k] || kindOf(t).t, t.c ? cat(t.c).n : '', t.k === 'e' || t.k === 'i' ? t.n || '' : title(t), t.k === 't' ? `${wName(t.w)} → ${wName(t.to)}` : wName(t.w), t.k === 'i' ? t.a : '', t.k === 'e' ? t.a : '', t.k === 't' ? t.a : t.k === 'x' ? t.a * t.o : '', t.l || '', ...(fx ? fxOf(t) ? [fxOf(t), qt(r2(t.cr))] : ['', ''] : [])])]);
async function exportX() {
  const fu = D.later.length > 0, ms = [...new Set([...Object.keys(D.per), ...Object.keys(D.plan)])].sort().map(ym => { const s = total(listOf(ym)), p = total(planOf(ym)); return [perName(ym), s.i, s.e, s.net, ...(fu ? [p.i || '', p.e || ''] : [])]; });
  const data = bare(() => xlsx([{name: 'Giao dịch', w: [12, 11, 16, 30, 24, 15, 15, 17, 18, 16, 12], rows: tableTx()}, {name: 'Theo tháng', w: [16, 16, 16, 16, ...(fu ? [18, 18] : [])], rows: [['Tháng', 'Thu', 'Chi', 'Còn lại', ...(fu ? ['Thu ghi trước', 'Chi ghi trước'] : [])], ...ms]}, {name: 'Ví', w: [26, 24, 18], rows: [['Ví', 'Loại', 'Số dư'], ...D.wal.map(w => [w.n, WT[w.t][0], D.bal[w.id]])]}, ...(D.debts.length ? [{name: 'Vay, cho vay', w: [24, 12, 16, 16, 16, 14, 14, 18], rows: [['Người', 'Loại', 'Số tiền', 'Đã trả', 'Còn lại', 'Ngày vay', 'Hẹn trả', ...(D.debts.some(d => d.cu) ? ['Ngoại tệ còn lại'] : [])], ...D.debts.map(d => [d.who, d.dir === 'lend' ? 'Cho vay' : 'Đi vay', d.a, past(d.pay).reduce((s, t) => s + t.a, 0), d.own, d.d ? {d: d.d} : '', d.due ? {d: d.due} : '', ...(D.debts.some(d => d.cu) ? [d.cu ? curF(d.cl, d.cu) : ''] : [])])]}] : []), ...(D.assets.length ? [{name: 'Tài sản khác', w: [26, 16, 12, 12, 16, 18, 14, 18], rows: [['Tên', 'Loại', 'Số lượng', 'Đơn vị', 'Giá', 'Giá trị', 'Giá ngày', 'Tiền đã mua'], ...D.assets.map(x => [x.n, (AT[x.t] || AT.other)[0], x.q == null ? '' : qt(x.q), x.u || '', x.p, x.v, {d: x.d}, x.c || ''])]}] : []), ...(traded(-1).length ? [{name: 'Tài sản đã mua', w: [12, 26, 12, 12, 18, 18, 24], rows: [['Ngày', 'Tên', 'Số lượng', 'Đơn vị', 'Tiền trả', 'Giá app lúc mua', 'Từ ví'], ...traded(-1).reverse().map(t => [{d: t.d}, t.p || '', t.q ? qt(t.q) : '', t.u || '', t.a, t.j || '', wName(t.w)])]}] : []), ...(traded(1).length ? [{name: 'Tài sản đã bán', w: [12, 26, 12, 12, 18, 18, 18, 18, 24], rows: [['Ngày', 'Tên', 'Số lượng', 'Đơn vị', 'Tiền nhận', 'Giá app lúc bán', 'Tiền đã mua', 'Lãi, lỗ', 'Vào ví'], ...traded(1).reverse().map(t => [{d: t.d}, t.p || '', t.q ? qt(t.q) : '', t.u || '', t.a, t.j || '', t.e || '', gain(t) ?? '', wName(t.w)])]}] : [])]));
  try { await DL.save({filename: `${FILE}-${today()}.xlsx`, data}); setF({msg: 'Đã xuất file'}); }
  catch (e) { setF({msg: e?.code === 'declined' ? 'Đã hủy' : e?.code === 'rate_limited' ? 'Đợi một chút rồi bấm lại' : 'Máy này không lưu được file, thử mở trên máy tính'}); }
}
const copyT = () => navigator.clipboard.writeText(tableTx().map(r => r.map(v => v?.d ? v.d.split('-').reverse().join('/') : String(v).replace(/[\t\n]/g, ' ')).join('\t')).join('\n')).then(() => setF({msg: 'Đã sao chép, mở Excel rồi dán'}), () => setF({msg: 'Không sao chép được trên máy này'}));

/* ---------- sample ledger, shown only on request and never saved ---------- */
function openDemo() { S.demo = sample(); S.sheets = []; S.ym = null; change(); go('home'); }
const closeDemo = () => { S.demo = null; S.sheets = []; S.ym = null; S.toast = null; go('home', {fk: '', fw: '', fc: '', fl: '', q: ''}); change(); };
function sample() {
  let seed = 11, n = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, amt = (a, b, st = 1000) => Math.round((a + rnd() * (b - a)) / st) * st, pick = a => a[Math.floor(rnd() * a.length)];
  const T = today(), o = {}, add = (d, k, a, c, w, nt = '', x = {}) => { if (d <= T) (o[month(d)] ||= {tx: {}}).tx['m' + ++n] = {k, a, c, w, d, n: nt, s: n, ...x}; };
  const first = addM(T.slice(0, 7), -5), nx = dd => { const ym = T.slice(0, 7), d = `${ym}-${p2(dd)}`; return d >= T ? d : `${addM(ym, 1)}-${p2(dd)}`; };
  for (let m = 0; m < 6; m++) { const ym = addM(first, m); for (let i = 1; i <= dim(ym); i++) {
    const d = `${ym}-${p2(i)}`, wd = toD(d).getDay(), work = wd > 0 && wd < 6;
    if (i === 5) { add(d, 'i', 28500000, 'luong', 'nh', 'Lương'); add(d, 't', 3000000, '', 'nh', 'Rút tiền mặt', {to: 'tm'}); }
    if (i === 6) { add(d, 'e', 3200000, 'con', 'nh', 'Học phí'); add(d, 't', 3000000, '', 'nh', '', {to: 'quy'}); }
    if (i === 7) add(d, 'e', 2000000, 'gd', 'nh', 'Biếu ba mẹ');
    if (i === 10) add(d, 'e', 6500000, 'gop', 'nh', 'Trả góp nhà');
    if (i === 12) add(d, 'e', amt(780000, 1150000), 'dien', 'nh', 'Tiền điện');
    if (i === 15) { add(d, 'e', 330000, 'mang', 'nh', 'Internet, 4G'); if (m % 2) add(d, 'i', 3500000, 'them', 'nh', 'Làm thêm'); }
    if (i === 18) add(d, 't', 3000000, '', 'nh', 'Rút tiền mặt', {to: 'tm'});
    if (i === 20) add(d, 't', 500000, '', 'nh', 'Nạp ví', {to: 'vi'});
    if (i === 2 && m) add(d, 't', 900000, '', 'nh', 'Trả thẻ', {to: 'the'});
    if (i === 24 && m === 2) add(d, 'i', 8000000, 'thuong', 'nh', 'Thưởng quý');
    if (work) add(d, 'e', pick([45000, 45000, 50000, 55000]), 'an', 'tm', 'Ăn trưa');
    if (work && rnd() < .6) add(d, 'e', pick([25000, 25000, 29000, 35000]), 'cf', rnd() < .5 ? 'vi' : 'tm', 'Cà phê');
    if (wd === 1) add(d, 'e', pick([80000, 90000]), 'xe', 'tm', 'Đổ xăng');
    if (wd === 3 || wd === 0) add(d, 'e', amt(180000, 420000), 'cho', rnd() < .6 ? 'nh' : 'tm', pick(['Đi chợ', 'Siêu thị', 'Đi chợ']));
    if (wd === 6 && rnd() < .7) add(d, 'e', amt(250000, 620000, 10000), 'an', 'nh', pick(['Ăn tối cả nhà', 'Lẩu cuối tuần', 'Nhậu với bạn']));
    if (i === 14 || (i === 27 && m > 3)) add(d, 'e', amt(350000, 950000, 10000), 'mua', 'the', pick(['Giày', 'Đồ gia dụng', 'Quần áo']));
    if (i === 21 || (i === 26 && m > 2)) add(d, 'e', pick([500000, 500000, 1000000]), 'hh', 'tm', pick(['Đám cưới', 'Thôi nôi', 'Tân gia']));
    if (i === 9 && m % 2) add(d, 'e', amt(180000, 420000), 'khoe', 'tm', 'Khám răng');
    if (i === 23) add(d, 'e', m === 1 ? 2400000 : amt(200000, 450000, 10000), 'vui', 'nh', m === 1 ? 'Đi Vũng Tàu' : 'Xem phim');
  } }
  const a = `${addM(first, 3)}-08`, b = `${addM(first, 2)}-16`;
  add(a, 'x', 5000000, '', 'nh', '', {p: 'Anh Nam', b: 'd1', o: -1}); add(`${addM(first, 4)}-28`, 'x', 2000000, '', 'nh', '', {p: 'Anh Nam', b: 'd1', o: 1});
  add(b, 'x', 10000000, '', 'nh', '', {p: 'Chị Hoa', b: 'd2', o: 1}); add(`${addM(first, 4)}-16`, 'x', 4000000, '', 'nh', '', {p: 'Chị Hoa', b: 'd2', o: -1});
  o.cfg = {started: true, wallets: {tm: {n: 'Tiền mặt', t: 'cash', o: 1850000, s: 1}, nh: {n: 'Ngân hàng', t: 'bank', o: 12400000, s: 2}, vi: {n: 'Ví điện tử', t: 'app', o: 640000, s: 3}, the: {n: 'Thẻ mẫu', t: 'credit', o: 0, lim: 30000000, st: 20, pd: 5, s: 5}, quy: {n: 'Quỹ dự phòng', t: 'bank', o: 15000000, s: 4}},
    jars: {l: {h1: {n: 'Cần thiết', i: 'house', c: 0, s: 1}, h2: {n: 'Mong muốn', i: 'ticket', c: 4, s: 2}, h3: {n: 'Quỹ dự phòng', i: 'piggy-bank', c: 2, s: 3, o: 15000000, g: 60000000, e: `${+T.slice(0, 4) + 1}-12-31`}}, v: {[`${first}-01`]: {h1: 75, h2: 15, h3: 10}}, c: {...Object.fromEntries(Object.keys(CATS).filter(k => CATS[k].k === 'e').map(k => [k, 'h1'])), cf: 'h2', mua: 'h2', vui: 'h2'}},
    bud: {all: 24000000, c: {an: 2600000, cho: 3000000, mua: 1500000, cf: 450000, hh: 1500000}},
    rec: {r1: {k: 'i', a: 28500000, c: 'luong', w: 'nh', n: 'Lương', f: 'm', next: nx(5), s: 1}, r2: {k: 'e', a: 3200000, c: 'con', w: 'nh', n: 'Học phí', f: 'm', next: nx(6), s: 2}, r3: {k: 'e', a: 6500000, c: 'gop', w: 'nh', n: 'Trả góp nhà', f: 'm', next: nx(10), s: 3}, r4: {k: 'e', a: 950000, c: 'dien', w: 'nh', n: 'Tiền điện', f: 'm', next: nx(12), s: 4}, r5: {k: 'e', a: 330000, c: 'mang', w: 'nh', n: 'Internet, 4G', f: 'm', next: nx(15), s: 5, sub: true}, r6: {k: 'e', a: 260000, c: 'vui', w: 'the', n: 'Netflix', f: 'm', next: nx(22), s: 6, sub: true}, r7: {k: 'e', a: 59000, c: 'vui', w: 'the', n: 'Spotify', f: 'm', next: nx(26), s: 7, sub: true, off: true}},
    debts: {d1: {dir: 'lend', who: 'Anh Nam', a: 5000000, d: a, due: addD(T, 20), s: 1}, d2: {dir: 'borrow', who: 'Chị Hoa', a: 10000000, d: b, due: addD(T, 45), s: 2}}};
  return o;
}

/* ---------- frame ---------- */
const TABS = [['home', 'Tổng quan', 'wallet'], ['book', 'Giao dịch', 'receipt'], null, ['rep', 'Báo cáo', 'chart-bar'], ['plan', 'Kế hoạch', 'target']];
const FAIL = {disk: 'Trình duyệt không cho app lưu trên máy này. Đừng ghi sổ ở đây.', queue: 'Bộ nhớ máy đầy. Khoản chưa đồng bộ có thể mất nếu đóng app, hãy sao lưu ngay.', net: 'Đã lưu trên máy này, chưa đồng bộ được. App đang thử lại.', lost: 'Mất kết nối với sổ. Khoản chưa lưu được giữ trên máy này, mở lại app là lưu tiếp.', full: 'Sổ đã đầy. Xuất ra Excel rồi xóa bớt tháng cũ.', perm: 'Tài khoản không nhận thay đổi. Các khoản này vẫn được giữ trên máy, vào Kiểm tra dữ liệu để thử lại.'};
const installed = () => navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const note = () => {
  if (S.newer) return ['Có phiên bản mới của app.', renew, 'Cập nhật'];
  if (L.conf.length) return [`${L.conf.length} khoản ghi khác nhau giữa hai thiết bị.`, () => push('health'), 'Xem'];
  if (L.fail) return [FAIL[L.fail]];
  if (L.mode !== 'local') return null;
  if (!installed()) return ['Thêm app vào màn hình chính trước khi ghi sổ.', () => push('inst'), 'Cách làm'];
  const last = Math.max(ls.get('sotc-luu') || 0, ls.get('sotc-dau') || 0), gap = Math.floor((Date.now() - last) / 864e5), n = every() && gap >= every() ? NEW() : 0;
  return D.tx.length > 9 && n ? [`${gap} ngày chưa sao lưu, có ${n} khoản mới.`, () => push('bk'), 'Sao lưu'] : null;
};
/* An app opened from the iPhone home screen can be laid out shorter than the screen, by the height of the status bar, which leaves an empty band under the tabs.
   innerHeight may still be right then, so what was really laid out is measured: the page (--gap) and fixed layers such as sheets (--gapf) each get what they lack. */
const typingNow = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName), iosApp = navigator.standalone === true, fr = {};
let probe = null;
function frame() {
  if (!iosApp || (fr.seen && typingNow())) return; const el = document.documentElement;
  if (!probe) { probe = document.createElement('div'); probe.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;z-index:-1;box-sizing:border-box;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; document.body.append(probe); }
  const cs = getComputedStyle(probe), bar = parseFloat(cs.paddingTop) || 0, full = innerHeight > innerWidth ? Math.max(screen.height, screen.width, innerHeight) : 0, was = parseFloat(el.style.getPropertyValue('--gap')) || 0;
  const lay = Math.round(el.getBoundingClientRect().height - was), fix = Math.round(probe.getBoundingClientRect().height), ok = g => bar > 15 && g >= 10 && g <= bar + 40 ? g : 0, a = ok(full - lay), b = ok(full - fix);
  el.style.setProperty('--gap', a + 'px'); el.style.setProperty('--gapf', b + 'px'); Object.assign(fr, {seen: 1, t: `${screen.width}×${screen.height}, ${innerHeight}, ${lay}, ${fix}, lề ${bar}/${parseFloat(cs.paddingBottom) || 0}, bù ${a}/${b}`});
}
if (iosApp) {
  for (const e of ['resize', 'orientationchange', 'pageshow']) addEventListener(e, () => { frame(); setTimeout(frame, 350); });
  document.addEventListener('visibilitychange', () => document.hidden || setTimeout(frame, 100)); document.addEventListener('focusout', () => setTimeout(() => { if (!typingNow()) { scrollTo(0, 0); frame(); } }, 350));
  frame(); setTimeout(frame, 400); setTimeout(frame, 1500);
}
let pageKey = '', page = null;
function App() {
  /* the page behind a sheet is kept as is while only the sheet changes, so typing stays quick */
  const key = [S.tab, S.ym, S.yr, S.rep, S.plan, S.q, S.fk, S.fw, S.fc, S.fl, S.day, S.more, S.hide, S.eye, S.size, S.slow, S.fresh1, L.mode, JSON.stringify(S.ob), rev, today(), !!top()].join('|'), ready = S.demo || L.mode === 'cloud' || L.mode === 'local';
  if (S.lock) { pageKey = ''; return html`<${Lock} />`; }
  if (key !== pageKey) { pageKey = key; page = html`<main inert=${!!top()}><${(ready && {book: Book, rep: Report, plan: Plan}[S.tab]) || Home} /></main>`; }
  const sh = (ready || L.mode === 'broken') && top(), V = sh && X[sh.t];
  return html`${page}
  ${S.demo ? html`<div class="strip demo"><div class="w" style="display:flex;align-items:center;gap:12px"><p>Đây là dữ liệu mẫu</p><button type="button" onClick=${closeDemo}>Mở sổ của tôi</button></div></div>` : L.mode !== 'down' && L.mode !== 'broken' && note() ? html`<div class="strip bad"><div class="w" style="display:flex;align-items:center;gap:12px"><p>${note()[0]}</p>${note()[1] && html`<button type="button" onClick=${note()[1]}>${note()[2]}</button>`}</div></div>` : ''}
  <div class="nb" inert=${!!sh}><nav aria-label="Trang">${TABS.map(t => t ? html`<button type="button" aria-current=${S.tab === t[0] ? 'page' : null} onClick=${() => go(t[0])}><${Ic} n=${(S.tab === t[0] ? 'i-' : 'r-') + t[2]} />${t[1]}</button>` : html`<button type="button" class="add" disabled=${!ready} aria-label="Ghi khoản mới" onClick=${() => openTx()}><span><${Ic} n="b-plus" /></span></button>`)}</nav></div>
  ${sh && html`<div class="ov" onClick=${e => e.target === e.currentTarget && pop()}><div class=${'sh ' + sh.t} role="dialog" aria-modal="true" tabindex="-1" key=${S.sheets.length + sh.t}><${V} f=${sh.f} /></div></div>`}
  ${S.toast && html`<div class="toast" role="status"><p>${S.toast.msg}</p>${S.toast.undo && html`<button type="button" onClick=${() => { const u = S.toast.undo; S.toast = null; if (!commit(u)) say(L.err); }}>Hoàn tác</button>`}</div>`}`;
}

/* ---------- start; an update of the page keeps the open tab and anything being typed ---------- */
function start(d) {
  applyTheme();
  if (PIN.get()) S.lock = {v: ''};
  if (d && d.S) { Object.assign(S, d.S); S.sheets = S.sheets.map(s => ({...s, f: {...s.f, kb: 0, busy: 0}})); if (S.fk === 'o') S.fk = ''; if (d.demo) S.demo = sample(); }
  if (TEST) document.title = 'TEST ' + document.title;
  setInterval(() => D.day !== today() && !document.hidden && paint(), 20000);
  change(); boot(); setTimeout(getPrices, 1500); setInterval(() => document.hidden || getPrices(), 9e5);
  if (!ls.get('sotc-dau')) ls.set('sotc-dau', Date.now());
  navigator.storage?.persist?.().catch(() => {});
  const k = new URLSearchParams(location.search).get('ghi');
  if (k) history.replaceState(null, '', './');
  setTimeout(() => { if (D.started && !S.lock && !top() && (k || ls.get('sotc-nhanh'))) openTx({k: k === 'thu' ? 'i' : 'e'}); });
}
/* A new version is fetched whole in the background and takes over only when the person says so, so nothing being typed is lost. */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(reg => {
  const ready = () => { if (reg.waiting && navigator.serviceWorker.controller) set({newer: reg.waiting}); };
  ready(); reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => w.state === 'installed' && ready()); });
  addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
}).catch(() => {});
const renew = () => { let once = 0; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!once++) location.reload(); }); S.newer.postMessage('go'); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !S.lock && top()) pop(); });
addEventListener('focusout', () => setTimeout(() => { if (!document.activeElement?.matches('input,select')) window.scrollTo(0, 0); }, 60));
let gone = 0;
addEventListener('visibilitychange', () => {
  const p = PIN.get();
  if (document.hidden) { gone = Date.now(); if (p) p.after ? root.classList.add('cover') : lock(); return; }
  if (p && gone && Date.now() - gone >= p.after * 1000) lock();
  root.classList.remove('cover'); paint(); flushAll(); getPrices();
});
document.addEventListener('touchstart', () => {}, {passive: true});
const hot = window.claude?.hot;
hot?.snapshot?.(() => { const {tab, ym, yr, rep, plan, q, fk, fw, fc, sheets, ob} = S; return {S: {tab, ym, yr, rep, plan, q, fk, fw, fc, sheets, ob}, demo: !!S.demo}; });
hot?.ready ? hot.ready(start) : start(hot?.data);
