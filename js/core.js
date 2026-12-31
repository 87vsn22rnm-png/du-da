/* Pure rules of the ledger: no screen, no storage. Used by js/app.js and by the unit tests in Node. */
(function (root, make) { const c = make(); if (typeof module === 'object' && module.exports) module.exports = c; else root.Core = c; })(typeof self === 'undefined' ? this : self, () => {
'use strict';
const SCHEMA = 2, MAX = 999999999999;

/* ---------- dates are local calendar days, written yyyy-mm-dd ---------- */
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const toD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return iso(d); };
const days = (a, b) => Math.round((toD(b) - toD(a)) / 864e5);
const addM = (ym, n) => { const [y, m] = ym.split('-').map(Number), t = y * 12 + m - 1 + n; return `${Math.floor(t / 12)}-${p2(t % 12 + 1)}`; };
const dim = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const okDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && +s.slice(0, 4) > 1899 && +s.slice(5, 7) >= 1 && +s.slice(5, 7) <= 12 && +s.slice(8) >= 1 && +s.slice(8) <= dim(s.slice(0, 7));
const onDay = (ym, d) => `${ym}-${p2(Math.min(d, dim(ym)))}`;
const month = d => 't' + d.slice(0, 7);
const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/* ---------- documents and patches ---------- */
const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { if (b === undefined) return a; if (!isObj(a) || !isObj(b)) return b; const o = {...a}; for (const k in b) o[k] = merge(a[k], b[k]); return o; };
const stable = v => isObj(v) ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join() + '}' : Array.isArray(v) ? '[' + v.map(stable).join() + ']' : JSON.stringify(v ?? null);
/* several [document, patch] pairs applied together */
const applyOps = (docs, ops) => { const o = {...docs}; for (const [id, p] of ops) o[id] = merge(o[id], p); return o; };
/* the patch that turns a into b; what b lacks becomes null */
const diff = (a, b) => { const o = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const x = a?.[k], y = b?.[k]; if (stable(x) === stable(y)) continue; o[k] = isObj(x) && isObj(y) ? diff(x, y) : y ?? null; } return o; };
const diffDocs = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].map(id => [id, diff(a[id] || {}, b[id] || {})]).filter(([, p]) => Object.keys(p).length);

/* ---------- entries: the unit two devices can disagree about, such as one transaction or one wallet ---------- */
const entries = p => Object.keys(p).flatMap(k => isObj(p[k]) && k !== 'set' ? Object.keys(p[k]).map(j => [k, j]) : [[k]]);
const at = (o, path) => path.reduce((v, k) => v?.[k], o);
const nest = (path, v) => path.reduceRight((o, k) => ({[k]: o}), v);
/* mine was written while the entry looked like base; now is what the server holds. True when someone else changed the same fields. */
const clash = (mine, base, now) => {
  if (stable(merge(now, mine)) === stable(now)) return false;
  if (!isObj(mine) || !isObj(now) || !isObj(base)) return stable(now) !== stable(base);
  return Object.keys(mine).some(k => stable(now[k]) !== stable(base[k]));
};

/* ---------- transactions ---------- */
const okAmount = a => typeof a === 'number' && Number.isInteger(a) && a > 0 && a <= MAX;
/* usable = safe to add up */
const usable = t => isObj(t) && 'eitx'.includes(t.k) && t.k?.length === 1 && typeof t.a === 'number' && Number.isFinite(t.a) && okDate(t.d) && (t.k !== 'x' || t.o === 1 || t.o === -1);
const eachTx = (docs, f) => { for (const id in docs) if (/^t\d{4}-\d\d$/.test(id)) for (const [k, t] of Object.entries(docs[id]?.tx || {})) if (t) f(t, k, id); };
const countTx = docs => { let n = 0; eachTx(docs, () => n++); return n; };
const live = m => Object.values(m || {}).filter(Boolean).length;

/* What needs a person's eye. Nothing here changes data. c: {cats, wallets, debts, today} */
function health(docs, c) {
  const list = [], seen = new Map(); let n = 0;
  const add = (kind, text, t, id, doc) => list.push({kind, text, id, doc, t});
  eachTx(docs, (t, id, doc) => {
    n++;
    if (!usable(t)) return add('bad', !isObj(t) || !okDate(t.d) ? 'Ngày không hợp lệ, chưa được tính vào sổ' : 'Số tiền hoặc loại không hợp lệ, chưa được tính vào sổ', t, id, doc);
    if (!okAmount(t.a)) add('bad', 'Số tiền không phải số nguyên dương', t, id, doc);
    if (month(t.d) !== doc) add('bad', 'Nằm sai tháng trong bộ nhớ', t, id, doc);
    if ((t.k === 'e' || t.k === 'i') && !t.c) add('cat', 'Chưa có danh mục', t, id, doc);
    else if ((t.k === 'e' || t.k === 'i') && (!c.cats[t.c] || c.cats[t.c].k !== t.k)) add('cat', 'Danh mục không còn hoặc khác loại', t, id, doc);
    if (t.k !== 'x' && !t.w) add('wal', 'Chưa có ví', t, id, doc);
    if (t.w && !c.wallets[t.w]) add('wal', 'Ví không còn', t, id, doc);
    if (t.k === 't' && (!t.to || !c.wallets[t.to] || t.to === t.w)) add('wal', 'Chuyển ví thiếu ví nhận', t, id, doc);
    if (t.k === 'x' && !c.debts[t.b]) add('debt', 'Không còn khoản vay nợ gốc', t, id, doc);
    if (t.d > c.today) add('date', 'Ngày ở tương lai, đã tính vào số dư', t, id, doc);
    const key = [t.d, t.k, t.a, t.c || '', t.w || '', t.to || '', t.b || '', plain(t.n).trim()].join('|');
    if (seen.has(key)) add('dup', 'Giống hệt một khoản khác trong ngày', t, id, doc); else seen.set(key, id);
    if (t.r) { const r = 'r|' + t.r; if (seen.has(r)) add('dup', 'Khoản định kỳ ghi hai lần cho một kỳ', t, id, doc); else seen.set(r, id); }
  });
  return {n, list};
}

/* ---------- backup files ---------- */
const APP = 'so-thu-chi'; /* never change: older versions look for it */
const makeBackup = (docs, ver, when = new Date()) => JSON.stringify({app: APP, name: 'Dư Dả', v: 2, schema: SCHEMA, ver, at: when.toISOString(), n: countTx(docs), docs});
const SECT = ['wallets', 'cats', 'rec', 'debts', 'close'];
/* Reads a file of any version. Throws an Error whose message can be shown; returns warnings for what is odd but harmless. */
function readBackup(text) {
  const stop = m => { throw new Error(m); };
  let o; try { o = JSON.parse(text); } catch { stop('File bị hỏng hoặc không phải bản sao lưu'); }
  if (!isObj(o) || o.app !== APP || !isObj(o.docs)) stop('File này không phải bản sao lưu của sổ');
  if ((o.schema || 1) > SCHEMA) stop('Bản sao lưu này từ phiên bản app mới hơn. Cập nhật app rồi thử lại');
  let bad = 0; const okKey = k => /^[\w-]{1,64}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  for (const [id, d] of Object.entries(o.docs)) {
    if (!isObj(d) || !(id === 'cfg' || /^t\d{4}-(0[1-9]|1[0-2])$/.test(id))) stop('File sao lưu sai cấu trúc, chưa khôi phục gì');
    if (id === 'cfg') {
      for (const s of SECT) if (d[s] != null) { if (!isObj(d[s])) stop('File sao lưu sai cấu trúc, chưa khôi phục gì'); for (const [k, v] of Object.entries(d[s])) if (!okKey(k) || !(v === null || isObj(v))) stop('File sao lưu sai cấu trúc, chưa khôi phục gì'); }
      for (const w of Object.values(d.wallets || {})) if (w && (typeof (w.o ?? 0) !== 'number' || !['cash', 'bank', 'app', 'credit', 'saving'].includes(w.t))) stop('Thông tin ví trong file không hợp lệ');
      for (const r of Object.values(d.rec || {})) if (r && (!okDate(r.next) || typeof r.a !== 'number')) stop('Khoản định kỳ trong file không hợp lệ');
      for (const x of Object.values(d.debts || {})) if (x && (typeof x.a !== 'number' || (x.dir !== 'lend' && x.dir !== 'borrow'))) stop('Khoản vay nợ trong file không hợp lệ');
      if (d.bud != null && !isObj(d.bud) || d.set != null && !isObj(d.set)) stop('File sao lưu sai cấu trúc, chưa khôi phục gì');
      const st = d.set?.start; if (st != null && !(Number.isInteger(st) && st > 0 && st < 29)) stop('Cài đặt trong file không hợp lệ');
    } else { if (!isObj(d.tx || {})) stop('File sao lưu sai cấu trúc, chưa khôi phục gì'); for (const [k, t] of Object.entries(d.tx || {})) { if (!okKey(k) || !(t === null || isObj(t))) stop('File sao lưu sai cấu trúc, chưa khôi phục gì'); if (t && !usable(t)) bad++; } }
  }
  const n = countTx(o.docs), c = o.docs.cfg || {};
  if (typeof o.n === 'number' && o.n !== n) stop(`File thiếu dữ liệu: ghi là ${o.n} khoản nhưng chỉ có ${n}`);
  if (!n && !o.docs.cfg) stop('File sao lưu không có số liệu');
  return {docs: o.docs, at: isNaN(Date.parse(o.at)) ? null : o.at, v: o.v || 1, n, bad, wallets: live(c.wallets), cats: live(c.cats), rec: live(c.rec), debts: live(c.debts)};
}

const advance = r => { const dd = r.dd || +r.next.slice(8); return r.f === 'w' ? addD(r.next, 7) : onDay(addM(r.next.slice(0, 7), r.f === 'y' ? 12 : 1), dd); };

return {SCHEMA, MAX, p2, iso, toD, addD, days, addM, dim, okDate, onDay, month, plain, isObj, merge, stable, applyOps, diff, diffDocs, entries, at, nest, clash, okAmount, usable, eachTx, countTx, health, makeBackup, readBackup, advance};
});
