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
/* a foreign amount can round to 0 when a small part is split off a bill; a rate cannot */
const okFx = t => (t.ca == null || (Number.isFinite(t.ca) && t.ca >= 0)) && (t.cr == null || (Number.isFinite(t.cr) && t.cr > 0));
/* usable = may be added up. Everything else stays in the ledger, is shown in the data check and counts nowhere. */
const usable = t => isObj(t) && 'eitx'.includes(t.k) && t.k?.length === 1 && okAmount(t.a) && okFx(t) && okDate(t.d) && (t.k !== 'x' || t.o === 1 || t.o === -1);
const eachTx = (docs, f) => { for (const id in docs) if (/^t\d{4}-\d\d$/.test(id)) for (const [k, t] of Object.entries(docs[id]?.tx || {})) if (t) f(t, k, id); };
/* anything worth keeping: wallets, limits, assets and settings count as much as entries */
const hasData = docs => !!docs && (Object.keys(docs.cfg || {}).length > 0 || countTx(docs) > 0);
const countTx = docs => { let n = 0; eachTx(docs, () => n++); return n; };
const live = m => Object.values(m || {}).filter(Boolean).length;

/* What needs a person's eye. Nothing here changes data. c: {cats, wallets, debts, today} */
const badWhy = t => !isObj(t) || !okDate(t.d) ? 'Ngày không hợp lệ, chưa được tính vào sổ' : !okAmount(t.a) ? 'Số tiền không phải số nguyên dương, chưa được tính vào sổ' : !okFx(t) ? 'Số tiền ngoại tệ hoặc tỷ giá không hợp lệ, chưa được tính vào sổ' : 'Loại giao dịch không hợp lệ, chưa được tính vào sổ';
/* whether x is the interest or the difference in the rate that goes with repayment p. A link alone is not enough: the entry may have become something else since */
const interest = (x, p) => x.g === p.id && (x.k === 'e' || x.k === 'i') && !x.to && (!!p.cu || x.k === (p.o > 0 ? 'i' : 'e'));
function health(docs, c) {
  const list = [], seen = new Map(), loans = {}, pays = new Map(), tied = []; let n = 0;
  const add = (kind, text, t, id, doc) => list.push({kind, text, id, doc, t});
  eachTx(docs, (t, id, doc) => {
    n++;
    if (!usable(t)) return add('bad', badWhy(t), t, id, doc);
    if (t.k === 'x') pays.set(id, {...t, id}); if (t.g) tied.push({t, id, doc});
    if (t.k === 'x' && !t.v && c.debts[t.b]) (loans[t.b] ||= []).push({...t, id, doc});
    if (month(t.d) !== doc) add('bad', 'Nằm sai tháng trong bộ nhớ', t, id, doc);
    if ((t.k === 'e' || t.k === 'i') && !t.c) add('cat', 'Chưa có danh mục', t, id, doc);
    else if ((t.k === 'e' || t.k === 'i') && (!c.cats[t.c] || c.cats[t.c].k !== t.k)) add('cat', 'Danh mục không còn hoặc khác loại', t, id, doc);
    if (t.k !== 'x' && !t.w) add('wal', 'Chưa có ví', t, id, doc);
    if (t.w && !c.wallets[t.w]) add('wal', 'Ví không còn', t, id, doc);
    if (t.k === 't' && (!t.to || !c.wallets[t.to] || t.to === t.w)) add('wal', 'Chuyển ví thiếu ví nhận', t, id, doc);
    if (t.k === 'x' && !t.v && !c.debts[t.b]) add('debt', 'Không còn khoản vay nợ gốc', t, id, doc);
    if (t.d > c.today) add('date', 'Ngày ở tương lai, chưa tính vào số dư', t, id, doc);
    const key = [t.d, t.k, t.a, t.c || '', t.w || '', t.to || '', t.b || '', plain(t.n).trim()].join('|');
    if (seen.has(key)) add('dup', 'Giống hệt một khoản khác trong ngày', t, id, doc); else seen.set(key, id);
    if (t.r) { const r = 'r|' + t.r; if (seen.has(r)) add('dup', 'Khoản định kỳ ghi hai lần cho một kỳ', t, id, doc); else seen.set(r, id); }
  });
  /* linked to a repayment but not what the app writes with one: older versions let its kind be changed, and could then write over it */
  for (const {t, id, doc} of tied) if (pays.has(t.g) && !interest(t, pays.get(t.g))) add('link', t.k === 't' ? 'Chuyển ví còn nối với một lần trả nợ. Mở ra và lưu để tách hẳn' : t.to ? 'Từng là chuyển ví, bản cũ đã đổi thành thu chi. Mở ra chọn lại loại cho đúng' : 'Nối với một lần trả nợ nhưng khác loại. Mở ra kiểm tra rồi lưu để tách', t, id, doc);
  /* repaid before it was lent: older versions let that through */
  for (const b in loans) { const d = {...c.debts[b], id: b}, p = principal(d, loans[b]), day = p.days.find(x => p.raw(x) < -.004), t = day && loans[b].find(t => t.d === day && t.o === (d.dir === 'lend' ? 1 : -1)); if (t) add('debt', 'Trả nhiều hơn số đã vay tính đến ngày này', t, t.id, t.doc); }
  return {n, list};
}

/* ---------- backup files ---------- */
const APP = 'so-thu-chi'; /* never change: older versions look for it */
const makeBackup = (docs, ver, when = new Date()) => JSON.stringify({app: APP, name: 'Dư Dả', v: 2, schema: SCHEMA, ver, at: when.toISOString(), n: countTx(docs), docs});
const SECT = ['wallets', 'cats', 'rec', 'debts', 'close', 'assets', 'trips'];
/* Reads a file of any version. Throws an Error whose message can be shown; returns warnings for what is odd but harmless. */
/* own: a copy this device made itself. It may hold an entry that was already faulty, which is shown and not counted; a file from outside with such an amount is refused. */
function readBackup(text, own) {
  const stop = m => { throw new Error(m); };
  let o; try { o = JSON.parse(text); } catch { stop('File bị hỏng hoặc không phải bản sao lưu'); }
  if (!isObj(o) || o.app !== APP || !isObj(o.docs)) stop('File này không phải bản sao lưu của sổ');
  if ((o.schema || 1) > SCHEMA) stop('Bản sao lưu này từ phiên bản app mới hơn. Cập nhật app rồi thử lại');
  let bad = 0; const wrong = [], bads = [], okKey = k => /^[\w-]{1,64}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  for (const [id, d] of Object.entries(o.docs)) {
    if (!isObj(d) || !(id === 'cfg' || /^t\d{4}-(0[1-9]|1[0-2])$/.test(id))) stop('File sao lưu sai cấu trúc, chưa khôi phục gì');
    if (id === 'cfg') {
      for (const s of SECT) if (d[s] != null) { if (!isObj(d[s])) stop('File sao lưu sai cấu trúc, chưa khôi phục gì'); for (const [k, v] of Object.entries(d[s])) if (!okKey(k) || !(v === null || isObj(v))) stop('File sao lưu sai cấu trúc, chưa khôi phục gì'); }
      for (const w of Object.values(d.wallets || {})) if (w && (!Number.isFinite(w.o ?? 0) || !['cash', 'bank', 'app', 'credit', 'saving'].includes(w.t))) stop('Thông tin ví trong file không hợp lệ');
      for (const r of Object.values(d.rec || {})) if (r && (!okDate(r.next) || !Number.isFinite(r.a) || r.a < 0)) stop('Khoản định kỳ trong file không hợp lệ');
      for (const x of Object.values(d.debts || {})) if (x && (!Number.isFinite(x.a) || x.a < 0 || (x.dir !== 'lend' && x.dir !== 'borrow'))) stop('Khoản vay nợ trong file không hợp lệ');
      for (const x of Object.values(d.assets || {})) if (x && (!(Number.isFinite(x.p) && x.p >= 0) || !(x.q == null || (Number.isFinite(x.q) && x.q >= 0)))) stop('Tài sản trong file không hợp lệ');
      if (d.jars != null && (!isObj(d.jars) || ['l', 'v', 'c', 'x', 'm'].some(k => d.jars[k] != null && (!isObj(d.jars[k]) || !Object.keys(d.jars[k]).every(okKey))))) stop('File sao lưu sai cấu trúc, chưa khôi phục gì');
      if (d.bud != null && !isObj(d.bud) || d.set != null && !isObj(d.set)) stop('File sao lưu sai cấu trúc, chưa khôi phục gì');
      const st = d.set?.start; if (st != null && !(Number.isInteger(st) && st > 0 && st < 29)) stop('Cài đặt trong file không hợp lệ');
    } else { if (!isObj(d.tx || {})) stop('File sao lưu sai cấu trúc, chưa khôi phục gì'); for (const [k, t] of Object.entries(d.tx || {})) { if (!okKey(k) || !(t === null || isObj(t))) stop('File sao lưu sai cấu trúc, chưa khôi phục gì'); if (t && !usable(t)) { bad++; bads.push({id: k, a: t.a, d: t.d, k: t.k, n: t.n, why: badWhy(t)}); } if (t && !own && !(okAmount(t.a) && okFx(t))) wrong.push(okDate(t.d) ? t.d : id.slice(1)); } }
  }
  if (wrong.length) stop(`File có ${wrong.length} giao dịch có số tiền không hợp lệ, khoản đầu tiên ở ${wrong[0].split('-').reverse().join('/')}. Chưa khôi phục gì, sổ đang có vẫn nguyên`);
  const n = countTx(o.docs), c = o.docs.cfg || {};
  if (typeof o.n === 'number' && o.n !== n) stop(`File thiếu dữ liệu: ghi là ${o.n} khoản nhưng chỉ có ${n}`);
  if (!n && !o.docs.cfg) stop('File sao lưu không có số liệu');
  return {docs: o.docs, at: isNaN(Date.parse(o.at)) ? null : o.at, v: o.v || 1, n, bad, bads, wallets: live(c.wallets), cats: live(c.cats), rec: live(c.rec), debts: live(c.debts), assets: live(c.assets)};
}

const advance = r => { const dd = r.dd || +r.next.slice(8); return r.f === 'w' ? addD(r.next, 7) : onDay(addM(r.next.slice(0, 7), r.f === 'y' ? 12 : 1), dd); };

/* ---------- balances ---------- */
/* txs: list; upto: last day counted, or null for all */
function balances(wallets, txs, upto) {
  const b = {}; for (const w of wallets) b[w.id] = Number.isFinite(w.o) ? w.o : 0;
  const add = (w, a) => { if (w in b) b[w] += a; };
  for (const t of txs) { if (upto && t.d > upto) continue; if (t.k === 'i') add(t.w, t.a); else if (t.k === 'e') add(t.w, -t.a); else if (t.k === 't') { add(t.w, -t.a); add(t.to, t.a); } else add(t.w, t.a * t.o); }
  return b;
}
/* What has happened by the end of today, and what was entered ahead for later days. Every balance, total, budget and report counts the first only; the second belongs to the forecast. */
function sides(txs, today) { const now = [], later = []; for (const t of txs) (t.d > today ? later : now).push(t); return {now, later}; }
/* income and spending only: moving money, loans, and buying or selling an asset are neither */
const totals = l => { let i = 0, e = 0; for (const t of l) if (t.k === 'i') i += t.a; else if (t.k === 'e') e += t.a; return {i, e, net: i - e}; };
/* money that can be spent: wallets in use, without cards and savings */
const spendable = w => !w.x && w.t !== 'saving' && w.t !== 'credit';
/* what one entry does to a group of wallets taken together */
const flow = (t, has) => t.k === 'i' ? (has(t.w) ? t.a : 0) : t.k === 'e' ? (has(t.w) ? -t.a : 0) : t.k === 't' ? (has(t.to) ? t.a : 0) - (has(t.w) ? t.a : 0) : has(t.w) ? t.a * t.o : 0;
/* spendable money today and after each later day that already has entries */
function ahead(wallets, txs, today) {
  const ids = new Set(wallets.filter(spendable).map(w => w.id)), {now, later} = sides(txs, today), b = balances(wallets, now), l = []; let v = 0; for (const id of ids) v += b[id];
  const start = v; for (const t of [...later].sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0)) { if (l.at(-1)?.d !== t.d) l.push({d: t.d, l: []}); v += flow(t, id => ids.has(id)); l.at(-1).l.push(t); l.at(-1).v = v; }
  return {start, l, end: v};
}
/* assets as the person sees them; hidden wallets (x) are left out everywhere */
function worth(wallets, bal, lent, owed, other = 0) {
  const o = {wallets: 0, free: 0, saved: 0, card: 0};
  for (const w of wallets) { if (w.x) continue; const b = bal[w.id]; o.wallets += b; if (w.t === 'saving') o.saved += b; else if (w.t === 'credit') o.card += Math.max(0, -b); else o.free += b; }
  return {...o, other, net: o.wallets + lent - owed + other};
}
/* gold, shares, a house: p is the price of one unit, or of the whole thing when there is no quantity q */
const assetValue = x => Math.round((x.q == null ? 1 : x.q) * x.p);
/* Buying from a wallet and selling into one are movements (k x; o -1 buys, 1 sells) with v = the asset, q = how much, a = the money, e = the part of the cost that left with a sale.
   The asset itself keeps only what was there from the start (y: nothing, it was bought). What is held now is worked out from both, so changing or deleting a movement puts the asset right by itself.
   sq, sc: sold so far and its cost; bq, bc: bought from wallets. Nothing here counts as income or spending. */
const holding = (x, txs) => {
  const n = v => typeof v === 'number' && v > 0 ? v : 0, r = v => Math.round(v * 1e6) / 1e6, buys = txs.filter(t => t.o === -1), sales = txs.filter(t => t.o !== -1), sum = (l, k) => l.reduce((s, t) => s + n(t[k]), 0);
  const sq = r(sum(sales, 'q')), sc = sum(sales, 'e'), bq = r(sum(buys, 'q')), bc = sum(buys, 'a'), q = x.q == null ? null : r(x.q + bq - sq), base = x.q == null ? !x.y : x.q > 0;
  return {...x, sq, sc, bq, bc, q: q == null ? x.q : Math.max(0, q), c: x.c || !base ? Math.max(0, (x.c || 0) + bc - sc) : x.c, gone: x.q == null ? sales.length > 0 || (!base && !buys.length) : q <= 0 && (txs.length > 0 || !!x.y)};
};
/* A debt followed day by day. txs: any list, only its own entries count; f: 'a' for dong, 'ca' for the foreign amount.
   bare: the part with no entry of its own (older versions kept none when no wallet was chosen); it counts from the day of the debt.
   raw(day): owed at the end of that day, below 0 when more was repaid than lent by then. low(day): the least of it from that day on, {v, d}: what may still be repaid on that day.
   due(day): the part of raw that the due day is for. What was lent after the due day has no due day of its own, so it is never late; repayments settle the other part first.
   start: the first day anything was lent. */
function principal(d, txs, f = 'a') {
  const o = d.dir === 'lend' ? -1 : 1, own = txs.filter(t => t.k === 'x' && !t.v && t.b === d.id), adv = own.filter(t => t.o === o), pay = own.filter(t => t.o === -o), sum = l => l.reduce((s, t) => s + (t[f] || 0), 0), fix = v => f === 'a' ? v : Math.round(v * 100) / 100;
  const bare = Math.max(0, fix((d[f] || 0) - sum(adv))), from = d.d || '', lent = bare ? [...adv, {d: from, [f]: bare}] : adv, paid = day => sum(pay.filter(t => t.d <= day)), raw = day => fix(sum(lent.filter(t => t.d <= day)) - paid(day));
  return {bare, raw, start: lent.map(t => t.d).sort()[0] || '', last: lent.map(t => t.d).sort().at(-1) || '', days: [...new Set(pay.map(t => t.d))].sort(),
    low: day => [day, ...pay.map(t => t.d).filter(x => x > day)].reduce((m, x) => { const v = raw(x); return !m || v < m.v ? {v, d: x} : m; }, null),
    due: day => d.due ? Math.max(0, fix(sum(lent.filter(t => t.d <= day && t.d <= d.due)) - paid(day))) : 0};
}
/* What each repayment of a debt in another currency takes off it in dong, from a day on: the average rate of what was lent by then and not yet repaid, all of it when nothing is left. Map id -> dong.
   It follows the days, not the order of entry, so a repayment moved to a day comes to the same as one written on that day. Earlier repayments keep what they have. */
function fxCosts(d, txs, from = '') {
  const o = d.dir === 'lend' ? -1 : 1, r2 = v => Math.round(v * 100) / 100, own = txs.filter(t => t.k === 'x' && !t.v && t.b === d.id), P = principal(d, txs), C = principal(d, txs, 'ca'), out = new Map();
  const l = [...(P.bare || C.bare ? [{d: d.d || '', a: P.bare, ca: C.bare, o}] : []), ...own].sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : (x.o !== o) - (y.o !== o) || (x.s || 0) - (y.s || 0) || (x.id < y.id ? -1 : 1));
  let a = 0, ca = 0;
  for (const t of l) { if (t.o === o) { a += t.a; ca = r2(ca + t.ca); continue; } let v = t.a; if (t.d >= from) { if (ca < .005 || t.ca > ca + .004) return null; v = t.ca > ca - .005 ? a : Math.max(1, Math.min(a, Math.round(a * Math.round(t.ca * 100) / Math.round(ca * 100)))); out.set(t.id, v); } a -= v; ca = r2(ca - t.ca); }
  return out;
}
/* The first day on which a change would leave more repaid than lent, or ''. p0: principal() before (null for a new debt), p1: after. What was already so before is not held against the change. */
const overpaid = (p0, p1) => p1.days.find(x => p1.raw(x) < -.004 && p1.raw(x) < (p0 ? p0.raw(x) : 0) - .004) || '';
/* what is still owed on a debt at the end of a day */
const owedAt = (d, txs, upto) => Math.max(0, principal(d, txs).raw(upto));
/* net worth at the end of a past day. c: {wallets, txs, debts, assets as stored, price(asset)}. Opening balances and assets owned from the start count from the beginning. */
function netAt(c, upto) {
  const by = {}; for (const t of c.txs) if (t.v && t.d <= upto) (by[t.v] ||= []).push(t);
  const other = c.assets.reduce((s, x) => { const h = holding(x, by[x.id] || []); return s + (h.gone ? 0 : assetValue({q: h.q, p: c.price(x)})); }, 0), owe = k => c.debts.reduce((s, d) => s + (d.dir === k ? owedAt(d, c.txs, upto) : 0), 0);
  return worth(c.wallets, balances(c.wallets, c.txs, upto), owe('lend'), owe('borrow'), other).net;
}
/* the price known for a month: the last one up to it, else the first one after */
const priceIn = (h, ym) => { const k = Object.keys(h).filter(m => h[m] > 0).sort(), b = k.filter(m => m <= ym).at(-1) || k[0]; return b ? h[b] : null; };
/* {month: {code: price}} from a price file; anything odd is left out */
const readHist = (o, good, day) => { const h = {}; if (isObj(o)) for (const m in o) if ((day ? okDate(m) : /^\d{4}-(0[1-9]|1[0-2])$/.test(m)) && isObj(o[m])) h[m] = Object.fromEntries(Object.entries(o[m]).filter(([k, v]) => good(k, v))); return h; };
/* the cost of q out of have, when all of it cost c */
const costOf = (c, q, have) => !c ? null : q == null || q >= have ? c : Math.round(c * q / have);
/* Gold prices from the file beside the app: dong for one chi, what the shop pays. Checked again here; throws when odd. */
const GOLD = {nhan: 'Nhẫn trơn 9999', sjc: 'Vàng miếng SJC', n24: 'Nữ trang 24K (999.9)', n22: 'Nữ trang 22K', n18: 'Nữ trang 18K', n14: 'Nữ trang 14K'}, GUNIT = {'chỉ': 1, 'lượng': 10, 'phân': .1, 'gram': 1 / 3.75};
function readGold(o, now = Date.now()) {
  const at = Date.parse(o?.at), buy = {}; if (!isObj(o) || o.v !== 1 || !isObj(o.buy) || isNaN(at) || at > now + 864e5) throw new Error('bad price file');
  for (const k in GOLD) if (Object.hasOwn(o.buy, k)) { const p = o.buy[k]; if (!(Number.isInteger(p) && p >= 1e6 && p <= 1e8)) throw new Error('bad price'); buy[k] = p; } if (!Object.keys(buy).length) throw new Error('no price');
  return {at, src: String(o.src || '').slice(0, 20), upd: Date.parse(o.upd) || at, buy, hist: readHist(o.hist, (k, v) => Object.hasOwn(GOLD, k) && Number.isInteger(v) && v >= 1e6 && v <= 1e8)};
}
/* price of one unit for an asset x that follows the file, or null */
const goldPrice = (x, g) => g && x.m && Object.hasOwn(g.buy, x.m) && Object.hasOwn(GUNIT, x.u || '') ? Math.round(g.buy[x.m] * GUNIT[x.u]) : null;
/* Exchange rates from the file beside the app: dong for one unit, at the bank's selling rate. */
const FX = {USD: 'Đô la Mỹ', EUR: 'Euro', JPY: 'Yên Nhật', GBP: 'Bảng Anh', AUD: 'Đô la Úc', CAD: 'Đô la Canada', SGD: 'Đô la Singapore', CHF: 'Franc Thụy Sĩ', CNY: 'Nhân dân tệ', HKD: 'Đô la Hồng Kông', KRW: 'Won Hàn Quốc', THB: 'Baht Thái', MYR: 'Ringgit Malaysia', INR: 'Rupee Ấn Độ', DKK: 'Krone Đan Mạch', NOK: 'Krone Na Uy', SEK: 'Krona Thụy Điển', RUB: 'Rúp Nga', SAR: 'Riyal Ả Rập Xê Út', KWD: 'Dinar Kuwait'};
function readFx(o, now = Date.now()) {
  const at = Date.parse(o?.at), sell = {}; if (!isObj(o) || o.v !== 1 || !isObj(o.sell) || isNaN(at) || at > now + 864e5) throw new Error('bad rate file');
  for (const k in FX) if (Object.hasOwn(o.sell, k)) { const p = o.sell[k]; if (!(typeof p === 'number' && p > 0 && p < 2e5)) throw new Error('bad rate'); sell[k] = p; } if (!(sell.USD >= 1e4 && sell.USD <= 6e4)) throw new Error('no dollar rate');
  const good = (k, v) => Object.hasOwn(FX, k) && typeof v === 'number' && v > 0 && v < 2e5; return {at, sell, hist: readHist(o.hist, good), days: readHist(o.days, good, 1)};
}
/* the rate for one unit of cu on day d: {p, on: the day it is from} or {p, ym: the month it closed}. Banks quote nothing on some days, so the last quote of the week before counts. */
function rateAt(r, cu, d, today) {
  const now = r?.sell[cu], at = r && iso(new Date(r.at)), on = r && (at < today ? at : today); if (!now) return null; if (d >= on) return {p: now, on};
  const l = Object.keys(r.days).filter(k => r.days[k][cu] && k < on).sort(), b = l.filter(k => k <= d).pop(); if (b && days(b, d) <= 7) return {p: r.days[b][cu], on: b};
  const ym = d.slice(0, 7), m = r.hist[ym]?.[cu]; if (m && ym < on.slice(0, 7)) return {p: m, ym};
  const a = l.find(k => k > d); return a ? {p: r.days[a][cu], on: a} : {p: now, on};
}
/* "cà phê 80" while a foreign currency is chosen: the number at the end, before words for the day or the wallet */
function readPlain(text, cu) {
  const m = new RegExp(`(^|\\s)(\\d{1,3}(?:[.,]\\d{3})+|\\d{1,7}(?:[.,]\\d{1,2})?)(?:\\s*${cu.toLowerCase()})?(?=\\s*$|\\s+(?:hom (?:nay|qua|kia)|bang|tu|qua)(?:\\s|$))`).exec(fold(text)); if (!m) return [];
  const s = m[2], v = /^\d{1,3}([.,]\d{3})+$/.test(s) ? +s.replace(/[.,]/g, '') : +s.replace(',', '.'); return v > 0 ? [{i: m.index + m[1].length, j: m.index + m[0].length, v}] : [];
}
const fxPrice = (x, r) => r && x.m === 'vcb' && Object.hasOwn(r.sell, x.u || '') ? r.sell[x.u] : null;
/* "2,5" and "2.5" are two and a half, "1.000" is a thousand; null when unclear */
const readQty = s => { s = String(s).replace(/\s/g, ''); if (/^[1-9]\d{0,2}(\.\d{3})+(,\d{1,4})?$/.test(s)) s = s.replace(/\./g, ''); else if (!/^\d{1,9}([.,]\d{1,4})?$/.test(s)) return null; const n = +s.replace(',', '.'); return n > 0 && n < 1e9 ? n : null; };
/* A bill split over categories is several entries with one h. Checks the parts taken out of total a; c is where the rest goes. */
const splitRest = (a, c, parts) => { const rest = a - parts.reduce((s, x) => s + x.a, 0), ids = [c, ...parts.map(x => x.c)]; return {rest, err: parts.some(x => !x.a) ? 'Nhập số tiền cho từng mục' : ids.some(x => !x) ? 'Chọn danh mục cho từng mục' : new Set(ids).size < ids.length ? 'Mỗi danh mục chỉ dùng một lần' : rest <= 0 ? 'Các mục tách ra phải nhỏ hơn tổng hóa đơn' : ''}; };
const keepRate = s => s.i > 0 ? (s.i - s.e) / s.i : null;

/* ---------- credit cards: a wallet with t "credit", lim limit, st statement day, pd payment day ---------- */
/* the statement an entry of day d falls in, and the day that statement is to be paid */
const stmtOf = (w, d) => { const s = onDay(d.slice(0, 7), w.st); return s >= d ? s : onDay(addM(d.slice(0, 7), 1), w.st); };
const dueOf = (w, stmt) => { const d = onDay(stmt.slice(0, 7), w.pd); return d > stmt ? d : onDay(addM(stmt.slice(0, 7), 1), w.pd); };
/* Worked out from the ledger, so an estimate: bank fees and interest are not in it unless they were entered.
   debt, extra: owed now, or paid too much. bill: still to pay of the latest statement and everything before it, due on `due`.
   late: the part of it whose day has passed, lateDue: the first such day, lates: each such period, {d day, a}, oldest first. A payment always settles the oldest statement first, and nothing is taken as paid because a new period began.
   now: the part due today that belongs to the statement before the latest one.
   Periods from before the card was in the ledger are not known, so they are never called late. */
function card(w, txs, today) {
  const own = txs.filter(t => t.d <= today && (t.w === w.id || t.to === w.id)), at0 = balances([w], own)[w.id], debt = Math.max(0, -at0), r = {debt, extra: Math.max(0, at0), left: w.lim ? w.lim - debt : null, bill: null, stmt: null, due: null, late: 0, lateDue: null, now: 0};
  if (!w.st || !w.pd) return r;
  const paidIn = t => (t.k === 't' && t.to === w.id) || (t.k === 'i' && t.w === w.id) || (t.k === 'x' && t.w === w.id && t.o > 0);
  const open = s => { const at = -balances([w], own, s)[w.id]; let pay = 0, back = 0; for (const t of own) if (t.d > s && paidIn(t)) t.k === 'i' ? back += t.a : pay += t.a; return {at: Math.max(0, at), pay, back, a: Math.min(debt, Math.max(0, at - pay - back))}; };
  const ym = today.slice(0, 7), here = onDay(ym, w.st), back = k => onDay(addM(here <= today ? ym : addM(ym, -1), -k), w.st), stmt = back(0), due = dueOf(w, stmt), cur = open(stmt);
  const from = [w.s > 1e12 ? iso(new Date(w.s)) : '', ...own.map(t => t.d)].filter(Boolean).sort()[0]; let prev = 0; const run = [];
  for (let k = 0; from && k < 36; k++) { const s = back(k); if (s < from) break; const a = k ? open(s).a : cur.a; if (!a) break; if (k === 1) prev = a; const d = dueOf(w, s); if (d < today) run.push({d, a}); }
  /* run: owed up to and with each statement, newest first; the step from one to the next is that period's own part */
  const lates = run.map((x, i) => ({d: x.d, a: x.a - (run[i + 1]?.a || 0)})).filter(x => x.a > 0).reverse(), late = run[0]?.a || 0, lateDue = lates[0]?.d || null;
  /* now: due today and of the statement before the latest. In a short month, or with one day for both, a new statement comes on the very day the last one is due: that one is not late yet, and not part of the new one either */
  const s1 = back(1), now = dueOf(w, s1) === today ? Math.max(0, open(s1).a - late) : 0;
  /* money owed since before the ledger knew this card: when it was due is not known, so it waits for the next statement */
  if (due < today && !late) cur.a = 0;
  return {...r, stmt, due, bill: cur.a, late, lateDue, lates, now, prev, billed: cur.at, pay: cur.pay, back: cur.back, next: stmtOf(w, addD(stmt, 1)), nextDue: dueOf(w, stmtOf(w, addD(stmt, 1)))};
}

/* ---------- cash ahead ---------- */
/* What is owed, followed through time. owed: [{d due day, a}] on `today`; moves: [{d, a, due}] adds to it, [{d, a, pay, cash, t}] settles it; extra: paid too much already.
   open: every due day with what it came to, and by: which payment settles how much of it. Payments settle the oldest first; on one day, adds come before payments.
   What no payment covers by its due day is taken to be paid in cash on that day, a day that has passed being today. When a payment from a spendable wallet or from another card is entered for later, it is that same money: `back` says how much of it is already counted, so that it leaves neither the wallet nor the other card once more.
   A refund after the due day is money left over, not a payment. slips: what is paid after its day. */
function settle(today, end, owed, moves, extra = 0) {
  const first = (a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0, open = [], back = new Map(), pays = [], slips = [], owe = (d, a) => { const x = open.find(x => x.d === d); if (x) { x.a += a; x.left += a; } else { open.push({d, a, left: a, by: []}); open.sort(first); } };
  for (const x of owed) if (x.a > 0) owe(x.d, x.a);
  for (const m of [...moves].sort((a, b) => first(a, b) || !!a.pay - !!b.pay)) {
    let a = m.a; if (!m.pay) { const v = Math.min(extra, a); extra -= v; if (a > v) owe(m.due, a - v); continue; }
    for (const x of open) { const late = m.d > x.d, v = late && !m.cash ? 0 : Math.min(a, x.left); if (v > 0) { x.left -= v; a -= v; x.by.push({d: m.d, a: v, late, t: m.t}); if (late) back.set(m.t, (back.get(m.t) || 0) + v); } }
    extra += a;
  }
  for (const x of open) {
    const a = x.left + x.by.reduce((s, p) => s + (p.late ? p.a : 0), 0); if (a > 0 && x.d <= end) pays.push({d: x.d, a});
    for (const p of x.by) if (p.late && p.d <= end) slips.push({due: x.d, d: p.d, a: p.a});
  }
  return {pays, slips, back, extra, open};
}
const byList = (x, y) => { for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1; return 0; };
/* what is owed on a card today, each statement on its own due day */
function cardOwed(k, today) {
  const late = k.late || 0, now = k.now || 0, rest = (k.debt || 0) - (k.bill || 0), l = late ? [...(k.lates || [{d: k.lateDue, a: late}])] : [];
  if (now) l.push({d: today, a: now}); if (k.bill > late + now && k.due) l.push({d: k.due, a: k.bill - late - now}); if (k.st && k.pd && rest > 0) l.push({d: dueOf(k, stmtOf(k, k.stmt ? addD(k.stmt, 1) : today)), a: rest}); return l;
}
/* Each statement due up to the card's next due day that is not settled in time, by the same rule as the forecast: [{d, a, left, by}]. a: not settled by its day; left: what no entry covers yet; by: the payments entered ahead for it.
   cash, cards: has(wallet id) for spendable wallets and for cards in use. */
function cardDue(k, later, cash, today, cards = new Set()) {
  if (!k.due) return []; const l = [];
  for (const t of later) { const v = flow(t, w => w === k.id); if (v < 0) l.push({d: t.d, a: -v, due: dueOf(k, stmtOf(k, t.d))}); else if (v > 0) l.push({d: t.d, a: v, pay: 1, ...paidBy(t, cash, cards), t}); }
  return settle(today, k.due, cardOwed(k, today), l, k.extra || 0).open.filter(x => x.d <= k.due).map(x => ({d: x.d, a: x.left + x.by.reduce((s, p) => s + (p.late ? p.a : 0), 0), left: x.left, by: x.by})).filter(x => x.a > 0);
}
/* {cash: 1} when a payment comes out of a spendable wallet or another card: money that leaves sooner or later */
const paidBy = (t, cash, cards) => t.k !== 't' && t.k !== 'x' || !t.w ? {} : t.k === 'x' && t.o > 0 ? {} : cash.has(t.w) || cards.has(t.w) ? {cash: 1} : {};
/* c: {today, n days, start money, txs (all), wallets, rec, debts, cards [what card() gives, with id, n, st, pd]}
   Only spendable wallets count, for recurring items as for entries. Buying on a card moves no money on that day: it joins the statement it falls in, and the money leaves on that statement's day.
   Debts start from what is owed today. One I owe is paid on its day even when the repayment is entered for later; one owed to me comes in when its collection is entered for, and on its day only for the rest.
   skip: recurring items left out because their wallet is hidden, and cards with spending but no statement days. slips: money due before the payment entered for it.
   twins: entries that look like a recurring period without a link to it. Both are counted until the person says they are one. */
function forecast(c) {
  const end = addD(c.today, c.n), ev = [], add = (d, a, name, kind, t) => { if (a && d <= end) ev.push({d: d < c.today ? c.today : d, late: d < c.today, a, name, kind, ...(t ? {t} : {})}); };
  const cash = new Set(c.wallets.filter(spendable).map(w => w.id)), by = Object.fromEntries(c.wallets.map(w => [w.id, w])), later = c.txs.filter(t => t.d > c.today), skip = {hidden: 0, cards: []}, slips = [], twins = [], back = new Map();
  const bills = Object.fromEntries(c.cards.map(k => [k.id, {k, l: []}])), cards = new Set(Object.keys(bills)), dueDay = (k, d) => dueOf(k, stmtOf(k, d));
  const charge = (id, d, a, t) => { const b = bills[id]; if (!b || a <= 0) return; b.l.push({d, a, t, due: b.k.st && b.k.pd ? dueDay(b.k, d) : ''}); };
  const keep = (r, name, kind, id) => { for (const [t, v] of r.back) back.set(t, (back.get(t) || 0) + v); for (const x of r.slips) slips.push({...x, name, kind, id}); };
  for (const d of c.debts) {
    const mine = d.id == null ? [] : later.filter(t => t.k === 'x' && !t.v && t.b === d.id), pay = d.dir === 'lend' ? 1 : -1, own = d.id == null || d.a == null ? d.left : principal(d, c.txs).due(c.today); if (!d.due) continue;
    /* a loan entered for later with no entry of its own, as when it went into no wallet, starts on its own day */
    const o = -pay, bare = d.id != null && d.a != null && (d.d || '') > c.today ? principal(d, c.txs).bare : 0; if (bare) mine.push({d: d.d, a: bare, o});
    if (d.dir !== 'lend') {
      /* what is borrowed later is due on the same day. What is borrowed after that day has no due day: it is not counted today, nor once it has started */
      const more = mine.filter(t => t.o !== pay && t.d <= d.due).map(t => ({d: t.d, a: t.a, due: d.due})), r = settle(c.today, end, [{d: d.due, a: own}], [...more, ...mine.filter(t => t.o === pay).map(t => ({d: t.d, a: t.a, pay: 1, ...paidBy(t, cash, cards), t}))]);
      for (const x of r.pays) add(x.d, -x.a, d.who, d.dir); keep(r, d.who, d.dir, d.id);
    } else {
      const more = mine.reduce((s, t) => s + (t.o !== pay && t.d <= d.due ? t.a : 0), 0), got = mine.filter(t => t.o === pay), rest = own + more - got.reduce((s, t) => s + t.a, 0);
      if (rest > 0) add(d.due, rest, d.who, d.dir); for (const t of got) if (t.d > d.due && t.d <= end) slips.push({due: d.due, d: t.d, a: t.a, name: d.who, kind: 'lend', id: d.id});
    }
  }
  for (const t of later) for (const id in bills) { const v = flow(t, w => w === id); if (v < 0) charge(id, t.d, -v, t); else if (v > 0) bills[id].l.push({d: t.d, a: v, pay: 1, ...paidBy(t, cash, cards), t}); }
  /* only an entry that carries the recurring item and its period is that period; the same day, amount, category and wallet is no more than a likeness */
  const done = new Set(c.txs.map(t => t.r).filter(Boolean)), has = linked(c.txs), loose = [...unlinked(c.txs, has), ...c.txs.filter(has).map(t => ({l: [t], a: t.a, d: t.d, w: t.w, k: t.k, of: t}))], used = new Set();
  for (const r of c.rec) if (!r.off) {
    const w = by[r.w], onCard = w && w.t === 'credit' && !w.x; if (w && !onCard && !cash.has(w.id)) { skip.hidden++; continue; } if (onCard && !bills[w.id]) continue;
    for (let x = r, i = 0; x.next <= end && i < 400; x = {...x, next: advance(x)}, i++) {
      const key = `${r.id}:${x.next}`; if (done.has(key)) continue;
      const b = loose.find(b => b.d === x.next && b.k === r.k && b.a === r.a && b.w === r.w && b.l.some(t => t.c === r.c) && !b.l.some(t => used.has(t) || (t.nr || '').split(' ').includes(key))), t = b && b.l.find(t => t.c === r.c); if (t) { for (const t of b.l) used.add(t); twins.push({key, rec: r.id, t: t.id, d: x.next, a: r.a, k: r.k, name: r.n, note: t.n, ids: b.l.map(t => t.id)}); }
      const d = x.next < c.today ? c.today : x.next;
      if (!onCard) add(x.next, r.k === 'i' ? r.a : -r.a, r.n, 'rec'); else if (r.k === 'i') bills[w.id].l.push({d, a: r.a, pay: 1}); else charge(w.id, d, r.a);
    }
  }
  /* The cards, day by day and all together. open: statements still to pay. gone: what was taken to be paid in cash on its day though no payment was entered, so a later one is that same money.
     When a card pays for something already counted that way, the debt moves to it and the cash set aside goes along: pre. It pays for that card's statements first when they fall due. As soon as the card owes less than is set aside for it, someone else has paid,
     and the difference comes back: to the wallet or card that paid, or to the wallets when it was a refund or money the card still had. So one debt takes cash once, through any number of cards. */
  const all = Object.values(bills), far = '9999-12-31', out = b => b.open.reduce((s, x) => s + x.a, 0), owe = (b, d, a) => { const x = b.open.find(x => x.d === d); if (x) x.a += a; else if (a > 0) { b.open.push({d, a}); b.open.sort((x, y) => x.d < y.d ? -1 : 1); } };
  const fall = (b, ok) => { for (const x of b.open) if (x.a > 0 && ok(x.d)) { const v = Math.min(b.pre, x.a); b.pre -= v; add(x.d, v - x.a, b.k.n, 'card'); b.gone.push({d: x.d, a: x.a}); x.a = 0; } }, spare = b => { const v = Math.max(0, b.pre - out(b)); b.pre -= v; return v; };
  for (const b of all) { const k = b.k, rest = (k.debt || 0) - (k.bill || 0); Object.assign(b, {open: [], gone: [], pre: 0, extra: k.extra || 0}); for (const x of cardOwed(k, c.today)) owe(b, x.d, x.a); if (!(k.st && k.pd)) owe(b, far, rest); }
  const on = m => [m.a, m.t?.w || '', m.t?.to || '', m.t?.n || ''];
  for (const d of [...new Set(all.flatMap(b => b.l.map(m => m.d)))].sort()) {
    for (const b of all) fall(b, x => x < d || x < c.today);
    for (const b of all) for (const m of b.l) if (m.d === d && !m.pay) { const v = Math.min(b.extra, m.a); b.extra -= v; owe(b, m.due || far, m.a - v); b.pre += back.get(m.t) || 0; }
    for (const {b, m} of all.flatMap(b => b.l.filter(m => m.d === d && m.pay).map(m => ({b, m}))).sort((x, y) => byList(on(x.m), on(y.m)))) {
      let a = m.a, same = 0; if (m.cash) for (const x of b.gone) { const v = Math.min(a, x.a); if (v > 0) { x.a -= v; a -= v; same += v; if (d <= end) slips.push({due: x.d, d, a: v, name: b.k.n, kind: 'card', id: b.k.id}); } }
      for (const x of b.open) { const v = Math.min(a, x.a); x.a -= v; a -= v; } b.extra += a;
      const v = spare(b); if (!m.cash) { add(d, v, `${b.k.n}, phần không phải trả nữa`, 'card'); continue; } back.set(m.t, (back.get(m.t) || 0) + same + v); if (bills[m.t.w]) bills[m.t.w].pre += same + v;
    }
    for (const b of all) add(d, spare(b), `${b.k.n}, phần không phải trả nữa`, 'card');
  }
  for (const b of all) {
    fall(b, x => x <= end); const k = b.k, rest = (k.debt || 0) - (k.bill || 0); if (!(k.st && k.pd) && (rest > 0 || b.l.some(m => !m.pay && m.d <= end && m.a > (back.get(m.t) || 0)))) skip.cards.push(k.n);
  }
  for (const t of later) { const a = flow(t, id => cash.has(id)); add(t.d, a < 0 ? Math.min(0, a + (back.get(t) || 0)) : a, t.n || 'Khoản đã ghi trước', 'tx', t); }
  ev.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : b.a - a.a);
  const line = [], daily = c.daily || 0; let v = c.start, j = 0, low = {d: c.today, v}, cin = 0, cout = 0;
  for (let i = 0; i <= c.n; i++) { const d = addD(c.today, i); if (i) v -= daily; for (; j < ev.length && ev[j].d === d; j++) { v += ev[j].a; ev[j].a > 0 ? cin += ev[j].a : cout -= ev[j].a; } line.push(v); if (v < low.v) low = {d, v}; }
  return {ev, line, end: v, low, cin, cout, day: daily * c.n, skip, slips: slips.sort((a, b) => a.due < b.due ? -1 : 1), twins};
}
/* Dư Dả hôm nay: how much can be spent today. It adds no rule of its own about what is owed or when: every payment and every income is the forecast's.
   c: {today, txs, wallets, rec, debts [as the forecast takes them], cap: what the month's limit leaves from today on, null without one; capDays: the days it is for}
   For each day i from today on, low(i) is what the spendable wallets hold after the payments of that day and before any money that comes in on it, as nobody knows which is first.
   Money not here yet never counts on its own day, never when its day has passed without an entry, and never when it is someone paying me back: see `unpromised`.
   level: the same amount each day, today included, that leaves no low(i) below 0: the least of low(i) / (i + 1). Today's everyday spending is put back first, on a card as well, so that level is the one of this morning; rest = level less that spending.
   most: what could go out today at once, the least of low(i). end: looked ahead to: 30 days, the next income, and the last day within 62 days on which a card or a debt is due or an entry made ahead takes money out, whichever is latest. The day of a debt is its own: a payment entered ahead for it changes nothing. */
/* The book without what others have not paid back yet: collections entered ahead with their interest, into whatever wallet or card. Once the money is here, a loss on its exchange rate stays: that one is a cost.
   What wallets out of use pass on from that money goes too, through any number of them: each gives its own money first. [entries kept, entries left out] */
function unpromised(c) {
  const T = c.today, lent = new Set(c.debts.filter(d => d.dir === 'lend').map(d => d.id)), got = new Map(c.txs.filter(t => t.k === 'x' && !t.v && t.o > 0 && lent.has(t.b)).map(t => [t.id, t.d])), out = c.txs.filter(t => t.d > T && (got.has(t.id) || (t.g && got.has(t.g) && (t.k !== 'e' || got.get(t.g) > T))));
  if (!out.length) return [c.txs, out]; const gone = new Set(out), keep = c.txs.filter(t => !gone.has(t)), w = c.wallets.filter(w => !spendable(w) && (w.t !== 'credit' || w.x)), own = balances(w, keep.filter(t => t.d <= T)), hope = Object.fromEntries(w.map(w => [w.id, 0])), less = new Map(), key = t => [t.d, t.w || '', t.to || '', t.k, t.a];
  if (!out.some(t => t.w in hope)) return [keep, out];
  const left = [...out.filter(t => t.w in hope), ...keep.filter(t => t.d > T && (t.w in hope || t.to in hope))].sort((x, y) => byList(key(x), key(y))), into = (t, id) => t.to === id || (t.w === id && (t.k === 'i' || (t.k === 'x' && t.o > 0)));
  while (left.length) {
    /* on one day, what comes into a wallet is there before anything leaves it */
    const day = left.filter(t => t.d === left[0].d), t = day.find(t => !(t.w in hope) || into(t, t.w) || !day.some(y => y !== t && into(y, t.w))) || day[0], v = t.w in hope ? flow(t, id => id === t.w) : 0; left.splice(left.indexOf(t), 1);
    if (gone.has(t)) { hope[t.w] += v; continue; } let cut = 0;
    if (v > 0) own[t.w] += v; else if (v < 0) { cut = Math.max(0, Math.min(hope[t.w], -v - Math.max(0, own[t.w]))); hope[t.w] -= cut; own[t.w] += v + cut; if (cut) less.set(t, cut); }
    if (t.to in hope) { hope[t.to] += cut; own[t.to] += t.a - cut; }
  }
  return [lessen(keep, less), out];
}
const lessen = (txs, less) => less.size ? txs.map(t => less.has(t) ? {...t, a: t.a - less.get(t)} : t).filter(t => t.a > 0) : txs;
/* Money that comes to a card by itself, as a refund, is income like any other: it lowers what is to be paid from the day after its own, and never once its day has passed without an entry. same: on its own day, to tell whether only that is missing. */
function refunds(c, txs, same) {
  const T = c.today, cards = new Set(c.wallets.filter(w => w.t === 'credit' && !w.x).map(w => w.id)), done = new Set(c.txs.map(t => t.r).filter(Boolean)), plus = same ? 0 : 1, l = [], wait = [], rec = c.rec.filter(r => !(r.k === 'i' && cards.has(r.w)));
  for (const t of txs) if (t.d <= T || !cards.has(t.w) || !(t.k === 'i' || (t.k === 'x' && t.o > 0))) l.push(t); else if (t.k === 'i' || t.v) l.push({...t, d: addD(t.d, plus)}); else l.push({...t, w: ''}, {id: t.id + '+', k: 'i', w: t.w, a: t.a, d: addD(t.d, plus)});
  for (const r of c.rec) if (r.k === 'i' && !r.off && cards.has(r.w)) for (let x = r, i = 0; x.next <= addD(T, 62) && i < 400; x = {...x, next: advance(x)}, i++) {
    if (done.has(`${r.id}:${x.next}`)) continue; if (x.next <= T) wait.push({d: T, late: x.next < T, a: r.a, name: r.n, kind: 'rec'}); if (x.next >= T) l.push({id: `${r.id}:${x.next}`, k: 'i', w: r.w, a: r.a, d: addD(x.next, x.next === T ? 1 : plus)});
  }
  return {txs: l, rec, wait};
}
/* The book of this morning: without today's everyday spending, and without the part of each card payment that is there for it. Otherwise one purchase would lower the day twice, as spending and as the payment for it.
   What is paid to a card goes to its oldest debt first: what was owed before, then what was bought today, then what is bought later. So the first dong paid is for the first dong owed, and so on.
   A card that pays another one owes the same dong itself: what was bought today is followed through any number of cards. */
function morning(txs, c, mine) {
  const T = c.today, keep = txs.filter(t => !mine(t)), less = new Map(), card = {}, key = t => [t.d, t.k === 't' ? 1 : 0, t.a, t.w || '', t.to || ''], sort = l => l.sort((x, y) => byList(key(x), key(y))), credit = new Set(c.wallets.filter(w => w.t === 'credit' && !w.x).map(w => w.id));
  if (!txs.some(t => mine(t) && credit.has(t.w))) return keep;
  for (const w of c.wallets) if (credit.has(w.id)) {
    const is = id => id === w.id, pays = t => t.k === 't' && t.to === w.id && t.d >= T, moves = t => t.k === 't' && t.w === w.id && credit.has(t.to) && t.d === T, later = keep.filter(t => t.d > T && flow(t, is));
    const old = -balances([w], keep.filter(t => t.d <= T && !pays(t) && !moves(t)))[w.id], owed = [{t: null, a: Math.max(0, old)}, ...sort(keep.filter(moves)).map(t => ({t, a: t.a})), ...sort(txs.filter(t => mine(t) && t.w === w.id)).map(t => ({t, a: t.a, mine: 1})), ...sort(later.filter(t => flow(t, is) < 0)).map(t => ({t, a: -flow(t, is)}))];
    /* money the card had before today goes to the rest first: today's purchase is paid for by what is paid from today on */
    let had = Math.max(0, -old), at = 0; for (const x of owed) { x.skip = x.mine ? 0 : Math.min(had, x.a); had -= x.skip; x.at = at; at += x.a - x.skip; }
    at = 0; const paid = sort([...keep.filter(pays), ...later.filter(t => flow(t, is) > 0 && !pays(t))]).map(t => { const x = {t, at, a: flow(t, is)}; at += x.a; return x; }); card[w.id] = {owed, paid};
  }
  /* from, to: a stretch of one debt, in dong from its start */
  const follow = (id, t, from, to) => { const x = card[id].owed.find(x => x.t === t), lo = x.at + Math.max(0, from - x.skip), hi = x.at + to - x.skip; for (const p of card[id].paid) { const a = Math.max(lo, p.at), b = Math.min(hi, p.at + p.a); if (b <= a || p.t.k !== 't') continue; less.set(p.t, (less.get(p.t) || 0) + b - a); if (credit.has(p.t.w)) follow(p.t.w, p.t, a - p.at, b - p.at); } };
  for (const id in card) for (const x of card[id].owed) if (x.mine) follow(id, x.t, 0, x.a);
  return lessen(keep, less);
}
function canSpend(c) {
  const T = c.today, N = 62, on = new Set(c.wallets.filter(w => !w.x && w.t !== 'saving').map(w => w.id)), cash = new Set(c.wallets.filter(spendable).map(w => w.id)), has = linked(c.txs);
  const mine = t => t.k === 'e' && t.d === T && !t.r && !t.g && !has(t) && on.has(t.w), sum = (l, f = x => x.a) => l.reduce((s, x) => s + f(x), 0), [sure, out] = unpromised(c), {txs, rec, wait: slow} = refunds(c, sure), cards = new Set(c.wallets.filter(w => w.t === 'credit' && !w.x).map(w => w.id)), mineOwed = new Set(c.debts.filter(d => d.dir === 'borrow').map(d => d.id)), pays = t => t.k === 't' ? cards.has(t.to) : t.k === 'i' ? cards.has(t.w) : t.k === 'x' && !t.v && t.o < 0 && mineOwed.has(t.b);
  const look = (txs, r = rec) => {
    const now = txs.filter(t => t.d <= T), b = balances(c.wallets, now), start = sum([...cash], id => b[id]), cards = c.wallets.filter(w => w.t === 'credit' && !w.x).map(w => ({...w, ...card(w, now, T)}));
    const f = forecast({today: T, n: N, start, txs, wallets: c.wallets, rec: r, debts: c.debts, cards}), ok = e => e.a > 0 && !e.late && e.kind !== 'lend', low = [], eve = []; let v = start;
    for (let i = 0; i <= N; i++) { const l = f.ev.filter(e => e.d === addD(T, i)); v += sum(l.filter(e => e.a < 0)); low.push(v); v += sum(l.filter(ok)); eve.push(v); }
    return {start, f, low, eve, ok};
  };
  const a = look(txs), spent = txs.filter(mine), s0 = sum(spent), b = s0 ? look(morning(txs, c, mine)) : a;
  /* When something is due is read from the book without the payments entered ahead, once with and once without what one card pays for another. What is entered ahead and takes money out counts on its day. Recurring items not entered yet do not make it longer. */
  const ahead = f => txs.some(t => t.d > T && pays(t) && f(t)) ? look(txs.filter(t => !(t.d > T && pays(t) && f(t)))).f.ev : [], owes = e => e.a < 0 && (e.kind === 'card' || e.kind === 'borrow' || !!e.t), dueOn = [...a.f.ev, ...ahead(() => true), ...(txs.some(t => t.d > T && pays(t) && cards.has(t.w)) ? ahead(t => !(t.k === 't' && cards.has(t.w))) : [])].filter(owes).map(e => e.d).sort().at(-1);
  const next = a.f.ev.find(e => a.ok(e) && e.kind !== 'card' && e.d > T) || null, h = Math.max(30, next ? days(T, next.d) : 0, dueOn ? days(T, dueOn) : 0);
  let k = 0, m = 0, r = 0; for (let i = 0; i <= h; i++) { if (b.low[i] / (i + 1) < b.low[k] / (k + 1)) k = i; if (a.low[i] < a.low[m]) m = i; } while (r <= h && a.low[r] >= 0) r++;
  const thousand = v => Math.max(0, Math.floor(v / 1000) * 1000), level = thousand(b.low[k] / (k + 1)), most = Math.max(0, a.low[m]), by = addD(T, k), until = e => e.d <= by;
  const cap = c.cap == null ? null : thousand((c.cap + s0) / c.capDays), day = cap == null ? level : Math.min(level, cap), rest = Math.max(0, Math.min(day - s0, most));
  /* what is to be paid up to the next income, that day included, or within 30 days when none is known */
  const to = next ? next.d : addD(T, 30), bills = a.f.ev.filter(e => e.a < 0 && e.d <= to), more = a.f.ev.filter(e => e.a < 0 && e.d > to && e.d <= addD(T, h));
  /* what is not counted: income whose day is here or past, and what others owe, by the day it was entered for or is due */
  const all = out.length ? look(c.txs, c.rec).f.ev : a.f.ev, till = e => e.d <= addD(T, h), wait = [...slow, ...a.f.ev.filter(e => e.a > 0 && till(e) && e.kind !== 'card' && e.kind !== 'lend' && (e.late || e.d === T)), ...all.filter(e => e.kind === 'lend' && till(e)).map(e => ({...e, owed: true})), ...out.filter(till).map(t => ({d: t.d, a: t.k === 'e' ? -t.a : t.a, name: t.n || t.p || '', kind: 'lend', owed: true}))];
  return {free: a.start, rest, day, level, cap, most, spent: s0, next, end: addD(T, h), to, bills, more, due: sum(bills, e => -e.a), wait, low: a.low, noDay: a.f.skip.cards,
    /* the sum behind level, for the day that holds it down: start + cin - cout = left, over `days` days */
    why: {d: by, days: k + 1, start: b.start, cin: sum(b.f.ev.filter(e => b.ok(e) && e.d < by)), cout: sum(b.f.ev.filter(e => e.a < 0 && until(e)), e => -e.a), left: b.low[k]},
    /* short: the first day without enough for what is due, and the most that is missing. tie: only because money comes in on that same day, to a wallet or to the card that is due */
    short: r <= h ? {d: addD(T, r), a: -a.low[r], most: -a.low[m], mostD: addD(T, m), tie: a.eve[r] >= 0 || (txs.some(t => t.k === 'i' && cards.has(t.w) && t.d === addD(T, r + 1)) && look(refunds(c, sure, true).txs).eve[r] >= 0)} : null};
}
/* Everyday spending per day, from up to twelve full weeks ending yesterday, without the dearest and the cheapest week.
   Left out: what is linked to a recurring item or stands for one of its periods, as the forecast already has it. null until four full weeks are on record. */
/* nr: the periods, item:day, that the person said this entry is not; one entry can look like several items */
const notRec = (t, id) => (t.nr || '').split(' ').some(k => k.startsWith(id + ':'));
/* A bill split into categories is several entries with one h. One link r on it stands for the whole bill, one service in several categories, unless the person linked that part alone: then the other parts say in nr that they are not that period,
   and each can be a period of its own. linked: a test for entries without a link that belong to a linked part of their bill. */
function linked(txs) {
  const m = new Map(); for (const t of txs) if (t.r && t.h) m.has(t.h) ? m.get(t.h).push(t.r) : m.set(t.h, [t.r]);
  return t => { const l = !t.r && t.h && m.get(t.h); return !!l && l.some(r => !(t.nr || '').split(' ').includes(r)); };
}
/* What can stand for a period among entries without a link: each bill as a whole, and each part of a split one. [{l: entries, a: total, d, w, k, whole}] */
function unlinked(txs, has = linked(txs)) {
  const m = new Map(), out = [], one = (l, whole) => ({l, a: l.reduce((s, t) => s + t.a, 0), d: l[0].d, w: l[0].w, k: l[0].k, whole});
  for (const t of txs) if (!t.r && !has(t)) { const key = t.h ? [t.h, t.d, t.w, t.k].join('|') : t; m.has(key) ? m.get(key).push(t) : m.set(key, [t]); }
  for (const l of m.values()) { out.push(one(l, true)); if (l.length > 1) for (const t of l) out.push(one([t], false)); } return out;
}
/* The entries that stand for a period of a recurring item in use without a link: same wallet and category, and the item's name near its day, or its very amount within 3 days of it.
   Each period takes one bill at most and none when it has a linked one, so an item never takes a run of everyday entries out. An item on hold takes none.
   The best likeness goes first, over all items and periods: name and amount near the day, then name, then amount; then the nearest day, then the nearest amount. The order of entry never decides. */
function periodsIn(e, rec, txs, first, today) {
  const out = new Set(), done = new Set(txs.map(t => t.r).filter(Boolean)), named = (r, b) => !!r.n && b.l.some(t => plain(r.n) === plain(t.n)), can = unlinked(txs).filter(b => b.l.every(t => e.has(t))), all = [];
  for (const r of rec) if (r.k === 'e' && !r.off) {
    const fit = can.filter(b => b.l.some(t => t.c === r.c) && !b.l.some(t => notRec(t, r.id)) && (r.w == null || b.w === r.w) && (b.a === r.a || (b.whole && named(r, b)))); if (!fit.length) continue;
    if (!okDate(r.next)) { for (const b of fit) for (const t of b.l) out.add(t); continue; } /* no schedule to go by */
    const dd = r.dd || +r.next.slice(8), back = (d, i) => r.f === 'w' ? addD(d, -7 * i) : onDay(addM(d.slice(0, 7), -(r.f === 'y' ? 12 : 1) * i), dd), wide = r.f === 'w' ? 3 : 15, on = [];
    for (let x = r, i = 0; x.next <= today && i < 400; x = {...x, next: advance(x)}, i++) on.push(x.next);
    for (let i = 1, d; i < 400 && (d = back(r.next, i)) >= addD(first, -wide); i++) if (d <= addD(today, wide)) on.push(d);
    for (const d of on) if (!done.has(`${r.id}:${d}`)) for (const b of fit) {
      const far = Math.abs(days(d, b.d)), same = b.a === r.a && far <= 3, n = named(r, b); if (far > wide || (!n && !same)) continue;
      all.push({b, key: `${r.id}:${d}`, by: [n && same ? 0 : n ? 1 : 2, far, Math.abs(b.a - r.a), b.whole ? 0 : 1, d, b.d, b.a, r.a, plain(r.n || ''), b.l.map(t => t.c).sort().join()]});
    }
  }
  for (const x of all.sort((x, y) => byList(x.by, y.by))) if (!done.has(x.key) && !x.b.l.some(t => out.has(t))) { done.add(x.key); for (const t of x.b.l) out.add(t); }
  return out;
}
function dailySpend(txs, rec, wallets, today) {
  const on = new Set(wallets.filter(w => !w.x && w.t !== 'saving').map(w => w.id)), e = txs.filter(t => t.k === 'e' && t.d < today && on.has(t.w)); if (!e.length) return null;
  const first = e.reduce((a, t) => t.d < a ? t.d : a, today), weeks = Math.min(12, Math.floor(days(first, today) / 7)); if (weeks < 4) return null;
  const has = linked(txs), own = periodsIn(new Set(e), rec, txs, first, today), sum = Array(weeks).fill(0);
  for (const t of e) { const k = Math.floor((days(t.d, today) - 1) / 7); if (k < weeks && !t.r && !has(t) && !own.has(t)) sum[k] += t.a; }
  const mid = sum.sort((a, b) => a - b).slice(1, -1); return {a: Math.round(mid.reduce((s, x) => s + x, 0) / mid.length / 7000) * 1000, weeks};
}

/* ---------- closing a period ---------- */
/* a short fingerprint of everything the closing was worked out from */
const print = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
function closing(wallets, txs, from, upto) {
  const l = txs.filter(t => t.d >= from && t.d <= upto), {i, e} = totals(l), s = {i, e};
  const bal = balances(wallets, txs, upto);
  return {from, upto, ...s, bal, sig: print(stable(l.map(t => [t.id, t.k, t.a, t.d, t.c || '', t.w || '', t.to || '']).sort((a, b) => a[0] < b[0] ? -1 : 1)))};
}
/* what differs now from a saved closing: [] when nothing does */
function drift(saved, wallets, txs) {
  const now = closing(wallets, txs, saved.from, saved.upto), out = [];
  if (now.i !== saved.i) out.push('Tổng thu'); if (now.e !== saved.e) out.push('Tổng chi');
  for (const [id, w] of Object.entries(saved.w || {})) if ((now.bal[id] ?? null) !== w.b) out.push(`Số dư ${w.n}`);
  if (!out.length && now.sig !== saved.sig) out.push('Nội dung giao dịch');
  return out;
}

/* ---------- CSV ---------- */
function readCsv(text) {
  text = text.replace(/^\uFEFF/, ''); const sepLine = /^sep=(.)\r?\n/i.exec(text); if (sepLine) text = text.slice(sepLine[0].length);
  const head = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, ''), sep = sepLine?.[1] || [';', '\t', ','].reduce((a, b) => head.split(b).length > head.split(a).length ? b : a);
  const rows = []; let row = [], cell = '', q = false, was = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && cell.trim() === '' && !was) { q = was = true; cell = ''; }
    else if (c === sep) { row.push(cell); cell = ''; was = false; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; was = false; }
    else cell += c; }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.map((r, i) => ({line: i + 1, r: r.map(x => x.trim())})).filter(x => x.r.some(Boolean));
}
const csvDate = s => { let m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s), d; if (m) d = `${m[3]}-${p2(m[2])}-${p2(m[1])}`; else if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) d = `${m[1]}-${p2(m[2])}-${p2(m[3])}`; return d && okDate(d) ? d : null; };
/* 1.250.000 | 1,250,000 | 1250000 | 1.250.000,00 | 1250000.00, with or without đ. Anything unclear is refused. */
const csvMoney = s => { s = s.replace(/[\s\u00a0]|đ|₫|vnd/gi, ''); let m; if (/^\d+$/.test(s)) m = s; else if (/^\d{1,3}(\.\d{3})+(,0{1,2})?$/.test(s)) m = s.split(',')[0].replace(/\./g, ''); else if (/^\d{1,3}(,\d{3})+(\.0{1,2})?$/.test(s)) m = s.split('.')[0].replace(/,/g, ''); else if (/^\d+[.,]0{1,2}$/.test(s)) m = s.split(/[.,]/)[0]; return m && okAmount(+m) ? +m : null; };
const COLS = {d: ['ngay'], k: ['loai'], c: ['danh muc'], n: ['noi dung', 'ghi chu'], w: ['vi', 'tu vi'], to: ['vi nhan', 'sang vi'], a: ['so tien'], l: ['nhan']};
const TEMPLATE = '\uFEFF' + ['Ngày;Loại;Danh mục;Nội dung;Ví;Ví nhận;Số tiền', '01/12/2026;Chi;Ăn uống;Ăn trưa;Tiền mặt;;45000', '05/12/2026;Thu;Lương;Lương tháng 12;Ngân hàng;;15000000', '06/12/2026;Chuyển ví;;Rút tiền;Ngân hàng;Tiền mặt;2000000'].join('\r\n') + '\r\n';
const twin = t => [t.d, t.k, t.a, t.w || '', t.to || ''].join('|');
/* c: {cats, wallets, txs, today, alias}; gives rows {line, t, err, dup} and never touches the ledger */
function planCsv(text, c) {
  const rows = readCsv(text); if (!rows.length) throw new Error('File không có dòng nào');
  const names = rows[0].r.map(x => plain(x).trim()), col = {}; for (const k in COLS) col[k] = names.findIndex(n => COLS[k].includes(n));
  const lack = [['d', 'Ngày'], ['k', 'Loại'], ['w', 'Ví'], ['a', 'Số tiền']].filter(([k]) => col[k] < 0).map(x => x[1]); if (lack.length) throw new Error(`Thiếu cột ${lack.join(', ')}. Tải file mẫu để xem đúng tên cột`);
  if (rows.length > 5001) throw new Error('File quá dài. Mỗi lần nhập tối đa 5.000 dòng');
  const seen = new Set(c.txs.map(twin)), find = (l, s) => { const m = l.filter(x => plain(x.n).trim() === plain(s).trim()); return m.length === 1 ? m[0] : m.length ? 'two' : null; };
  return rows.slice(1).map(({line, r}) => {
    const g = k => col[k] < 0 ? '' : r[col[k]] || '', err = [], t = {k: {chi: 'e', thu: 'i', 'chuyen vi': 't', 'chuyen': 't'}[plain(g('k')).trim()], d: csvDate(g('d')), a: csvMoney(g('a')), n: g('n').slice(0, 80), ...(g('l').trim() ? {l: g('l').trim().slice(0, 30)} : {})};
    if (!t.k) err.push(/vay|no/.test(plain(g('k'))) ? 'Vay nợ phải ghi trong app' : 'Loại phải là Thu, Chi hoặc Chuyển ví'); if (!t.d) err.push('Ngày sai, cần dạng 31/12/2026'); else if (t.d < '2000-01-01' || t.d > addD(c.today, 366)) err.push('Ngày quá xa'); if (!t.a) err.push('Số tiền sai');
    const w = find(c.wallets, g('w')); if (w?.id) t.w = w.id; else err.push(w ? `Có hai ví cùng tên "${g('w')}"` : g('w') ? `Không có ví "${g('w')}"` : 'Thiếu ví');
    if (t.k === 't') { const to = find(c.wallets, g('to')); if (to?.id) t.to = to.id; else err.push(g('to') ? `Không có ví nhận "${g('to')}"` : 'Thiếu ví nhận'); if (t.to && t.to === t.w) err.push('Hai ví giống nhau'); }
    else if (t.k) { const l = c.cats.filter(x => x.k === t.k), name = c.alias?.[plain(g('c')).trim()] || g('c'), x = find(l, name); if (x?.id) t.c = x.id; else err.push(g('c') ? `Không có danh mục "${g('c')}"` : 'Thiếu danh mục'); }
    let dup = false; if (!err.length) { dup = seen.has(twin(t)); seen.add(twin(t)); }
    return {line, t, err: err.join('. '), dup};
  });
}

/* ---------- plain findings, each worked out from the ledger ---------- */
/* c: {now, prev lists of this and the earlier stretch, same: name of the earlier stretch, cats name lookup, limits {id: amount}, spent {id: amount} this period, all limit, dueSoon count, last, last2 sums of the two finished months} */
function insights(c) {
  const out = [], add = (p, tone, text, go) => out.push({p, tone, text, go}), sum = (l, k) => { const m = {}; let s = 0; for (const t of l) if (t.k === k) { m[t.c] = (m[t.c] || 0) + t.a; s += t.a; } return {m, s}; };
  const e = sum(c.now, 'e'), e0 = sum(c.prev, 'e'), i = sum(c.now, 'i'), i0 = sum(c.prev, 'i'), pc = (a, b) => Math.round((a - b) / b * 100);
  for (const [id, max] of Object.entries(c.limits)) { const v = e.m[id] || 0, r = v / max; if (r > 1) add(100 + r, 'bad', `${c.name(id)} đã vượt hạn mức, dùng ${Math.round(r * 100)}%.`, {bud: 1}); else if (r >= .8) add(80 + r, 'warn', `${c.name(id)} đã dùng ${Math.floor(r * 100)}% hạn mức.`, {bud: 1}); }
  if (c.dueSoon) add(70, 'warn', `Có ${c.dueSoon} khoản đến hạn trong 7 ngày tới.`);
  const jump = Object.keys({...e.m, ...e0.m}).map(id => [id, e.m[id] || 0, e0.m[id] || 0]).filter(([, a, b]) => b >= 100000 && Math.abs(a - b) >= 50000 && Math.abs(a - b) / b >= .1).sort((x, y) => Math.abs(y[1] - y[2]) - Math.abs(x[1] - x[2]));
  for (const [id, a, b] of jump.slice(0, 2)) add(a > b ? 50 : 40, a > b ? 'warn' : 'good', `Chi ${c.name(id)} ${a > b ? 'tăng' : 'giảm'} ${Math.abs(pc(a, b))}% so với ${c.same}.`, {cat: id});
  if (i.s && i0.s && Math.abs(pc(i.s, i0.s)) >= 5) add(45, i.s > i0.s ? 'good' : 'warn', `Thu nhập ${i.s > i0.s ? 'tăng' : 'giảm'} ${Math.abs(pc(i.s, i0.s))}% so với ${c.same}.`);
  const k = c.last && keepRate(c.last), k0 = c.last2 && keepRate(c.last2); if (k != null && k0 != null && Math.abs(k - k0) >= .05) add(30, k > k0 ? 'good' : 'warn', `Tháng trước giữ lại ${Math.round(k * 100)}% thu nhập, ${k > k0 ? 'cao' : 'thấp'} hơn mức ${Math.round(k0 * 100)}% của tháng trước nữa.`);
  return out.sort((a, b) => b.p - a.p);
}

/* ---------- quick entry: "cà phê 35k hôm qua" ---------- */
/* One character in, one out, so a place found in the folded text is the same place in the original. */
const fold = s => Array.from(s, c => { const p = plain(c); return p.length === c.length ? p : ' '.repeat(c.length); }).join('');
/* Words that point to a built-in category. "!" = only with its accents, because the bare form means something else ("cho" is not "chợ"). */
const WORDS = {
  an: 'ăn sáng,ăn trưa,ăn tối,ăn vặt,ăn uống,ăn nhà hàng,cơm,phở,bún,bánh mì,mì quảng,hủ tiếu,xôi,pizza,trà chiều,!lẩu,!nhậu,đồ ăn,grabfood,shopeefood',
  cho: '!chợ,đi chợ,siêu thị,rau củ,trái cây,thịt cá,!gạo,winmart,bách hóa xanh,co.opmart,lotte mart',
  cf: 'cà phê,cafe,coffee,trà sữa,trà đá,nước mía,sinh tố,highlands,phúc long,starbucks',
  xe: 'xăng,đổ xăng,grab,taxi,gửi xe,giữ xe,rửa xe,sửa xe,thay nhớt,vé xe,vé tàu,xe buýt,xe ôm,phí cầu đường',
  nha: 'tiền nhà,thuê nhà,tiền phòng,tiền trọ,phí chung cư,phí quản lý,sửa nhà', dien: 'tiền điện,tiền nước,điện nước,hóa đơn điện,hóa đơn nước,bình gas,đổi gas', mang: 'internet,wifi,4g,5g,nạp thẻ,cước điện thoại,tiền mạng,icloud',
  con: 'học phí,tiền học,!bỉm,!tã,sữa bột,đồ chơi,học thêm', khoe: 'thuốc,khám bệnh,đi khám,bệnh viện,nha khoa,xét nghiệm,nhà thuốc,vitamin,phòng gym,tiền gym', mua: 'quần áo,giày,dép,túi xách,mỹ phẩm,shopee,lazada,tiki,tiktok shop',
  hh: 'đám cưới,mừng cưới,đám tang,phúng viếng,đám giỗ,thôi nôi,đầy tháng', gd: 'biếu bố mẹ,biếu mẹ,biếu bố,biếu ba,gửi bố mẹ,gửi mẹ,gửi bố', vui: 'xem phim,vé phim,netflix,spotify,du lịch,khách sạn,karaoke,!bia', gop: 'trả góp', bh: 'bảo hiểm', khac: 'thuốc lá,cắt tóc,!phạt',
  luong: 'lương', thuong: '!thưởng,tiền thưởng', free: 'freelance,dịch thuật,tiền dịch', them: 'thu nhập phụ,làm thêm', lai: '!lãi,tiền lãi,lãi tiết kiệm', tang: 'được tặng,được cho,!lì xì', hoan: 'hoàn tiền,refund'};
const nfc = s => String(s || '').normalize('NFC').toLowerCase(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const word = (text, w) => new RegExp(`(^|[^\\p{L}\\p{N}])${esc(w)}(?=$|[^\\p{L}\\p{N}])`, 'u').test(text);
/* does text name w? Accents count as soon as the text has any */
const names = (text, w) => { const only = w[0] === '!', x = nfc(only ? w.slice(1) : w), t = nfc(text), bare = plain(t) === t; return word(t, x) || (!only && bare && word(t, plain(x))); };
/* Amounts are taken only when they cannot be a count, a year or a size: with a unit, with thousands dots, or five digits and more. */
function readAmounts(text) {
  const s = fold(text), out = [], add = (m, v) => { const i = m.index + m[1].length; v = Math.round(v); if (okAmount(v) && !out.some(o => i < o.j && i + m[0].length - m[1].length > o.i)) out.push({i, j: m.index + m[0].length, v}); };
  const E = '(?:\\s*(?:dong|vnd|d))?(?![\\p{L}\\p{N}]|[.,]\\d)', S = '(^|[^\\p{L}\\p{N}.,])', dec = x => +x.replace(',', '.'), grouped = x => /^\d{1,3}([.,]\d{3})+$/.test(x), val = x => grouped(x) ? +x.replace(/[.,]/g, '') : dec(x);
  const each = (re, f) => { for (const m of s.matchAll(new RegExp(S + re + E, 'gu'))) add(m, f(m)); };
  each('(\\d{1,4})\\s?(?:tr|trieu|m)(\\d{1,3})', m => +m[2] * 1e6 + +m[3].padEnd(3, '0') * 1e3);
  each('(\\d{1,3})\\s?(?:ty)(\\d{1,3})', m => +m[2] * 1e9 + +m[3].padEnd(3, '0') * 1e6);
  each('(\\d+(?:[.,]\\d{1,2})?)\\s?(?:ty)(\\s+ruoi)?', m => dec(m[2]) * 1e9 + (m[3] ? 5e8 : 0));
  each('(\\d+(?:[.,]\\d{1,2})?)\\s?(?:tr|trieu)(\\s+ruoi)?', m => dec(m[2]) * 1e6 + (m[3] ? 5e5 : 0));
  each('(\\d+(?:[.,]\\d{1,3})*)\\s?(?:k|nghin|ngan)', m => val(m[2]) * 1e3);
  if (!out.length) { each('(\\d{1,3}(?:\\.\\d{3})+|\\d{1,3}(?:,\\d{3})+)', m => val(m[2])); each('([1-9]\\d{4,10})', m => +m[2]); }
  return out.sort((a, b) => a.i - b.i);
}
/* c: {cats, wallets, txs newest first, today, k: the kind chosen now}. Gives {a, many, k, c, w, d, n} with only what the text really says; n is the note without the amount and the day. */
function readQuick(text, c) {
  text = String(text || '').normalize('NFC'); const l = c.cu ? readPlain(text, c.cu) : readAmounts(text), o = {many: l.length > 1}, cut = [];
  if (l.length === 1) { o.a = l[0].v; cut.push(l[0]); }
  const day = /(^|\s)(hom qua|hom kia|hom nay)(?=\s|$)/.exec(fold(text)); if (day) { o.d = addD(c.today, {'hom qua': -1, 'hom kia': -2, 'hom nay': 0}[day[2]]); cut.push({i: day.index + day[1].length, j: day.index + day[0].length}); }
  o.n = cut.sort((a, b) => b.i - a.i).reduce((s, x) => s.slice(0, x.i) + s.slice(x.j), text).replace(/\s+/g, ' ').replace(/^[\s,;:-]+|[\s,;:-]+$/g, '');
  if (!o.n) return o;
  const by = new RegExp('(?:^|\\s)(?:bằng|từ|qua|bang|tu)\\s+(.+)$', 'u').exec(nfc(o.n)); if (by) { const m = c.wallets.filter(w => !w.x && w.t !== 'saving' && plain(by[1]).trim() === plain(w.n).trim()); if (m.length === 1) o.w = m[0].id; }
  const open = c.cats.filter(x => !x.x), has = Object.fromEntries(open.map(x => [x.id, x]));
  /* the person's own habit first: the same note, filed under the same category most often */
  const key = nfc(o.n), past = {}; for (const t of c.txs) if (t.n && has[t.c] && t.k === has[t.c].k && nfc(t.n) === key) past[t.c] = (past[t.c] || 0) + (t.k === c.k ? 1.5 : 1);
  let best = Object.entries(past).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!best) { /* then the longest name or word that fits; the kind chosen now wins, and another kind only when nothing here fits */
    const hit = k => { let b = null, n = 0; for (const x of open) if (x.k === k) for (const w of [x.n, ...x.n.split(','), ...(WORDS[x.id] || '').split(',')].map(s => s.trim()).filter(s => s.length > 1)) if (w.length > n && names(o.n, w)) { b = x.id; n = w.length; } return b; };
    best = hit(c.k); if (!best && c.k === 'e' && !/(^| )(cho|tra|dong)( |$)/.test(plain(o.n))) best = hit('i');
  }
  if (best) { o.c = best; o.k = has[best].k; }
  return o;
}

/* ---------- backup with a password: AES-256-GCM, key from PBKDF2-SHA256 ---------- */
const ITER = 600000, to64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, of64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), utf = s => new TextEncoder().encode(s);
const head = o => utf([o.app, o.enc, o.iter, o.salt, o.iv].join('|'));
const keyOf = async (pass, salt, iter) => crypto.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter}, await crypto.subtle.importKey('raw', utf(pass.normalize('NFC')), 'PBKDF2', false, ['deriveKey']), {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
async function sealBackup(text, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), o = {app: APP, name: 'Dư Dả', enc: 1, kdf: 'PBKDF2-SHA256', cipher: 'AES-256-GCM', iter: ITER, salt: to64(salt), iv: to64(iv)};
  o.data = to64(new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv, additionalData: head(o)}, await keyOf(pass, salt, ITER), utf(text)))); return JSON.stringify(o);
}
/* the sealed file as an object, or null when the text is anything else */
function sealed(text) { try { const o = JSON.parse(text); return isObj(o) && o.app === APP && o.enc ? o : null; } catch { return null; } }
async function openBackup(o, pass) {
  if (o.enc !== 1) throw new Error('File này từ phiên bản app mới hơn. Cập nhật app rồi thử lại');
  if (!Number.isInteger(o.iter) || o.iter < 100000 || o.iter > 5000000 || ![o.salt, o.iv, o.data].every(x => typeof x === 'string')) throw new Error('File sao lưu bị hỏng');
  let salt, iv, data; try { salt = of64(o.salt); iv = of64(o.iv); data = of64(o.data); } catch { throw new Error('File sao lưu bị hỏng'); }
  const key = await keyOf(pass, salt, o.iter);
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv, additionalData: head(o)}, key, data)); } catch { throw new Error('Mật khẩu không đúng, hoặc file đã bị hỏng'); }
}

/* ---------- calendar file ---------- */
/* l: {id, name, d first day, f 'm'|'w'|'y'|'' once, dd day of month, a amount or 0}; before: days ahead to remind; at 9:00 */
function makeIcs(l, {before = 0, now = new Date()} = {}) {
  const day = d => d.replace(/-/g, ''), txt = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'), size = s => utf(s).length;
  const line = s => { let out = '', cur = ''; for (const c of s) { if (size(cur + c) > 73) { out += cur + '\r\n '; cur = c; } else cur += c; } return out + cur; };
  /* the 31st means the last day in shorter months, as in the app */
  const last = dd => dd > 28 ? `BYMONTHDAY=${Array.from({length: dd - 27}, (_, i) => 28 + i)};BYSETPOS=-1` : `BYMONTHDAY=${dd}`;
  const rule = x => { const dd = x.dd || +x.d.slice(8); return {w: 'FREQ=WEEKLY', m: `FREQ=MONTHLY;${last(dd)}`, y: `FREQ=YEARLY;BYMONTH=${+x.d.slice(5, 7)};${+x.d.slice(5, 7) === 2 ? last(dd) : `BYMONTHDAY=${dd}`}`}[x.f]; };
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), seq = Math.max(0, Math.floor((now - Date.UTC(2026, 0, 1)) / 60000)), trig = before ? `-PT${before * 24 - 9}H` : 'PT9H';
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Du Da//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Dư Dả',
    ...l.flatMap(x => ['BEGIN:VEVENT', `UID:${x.id}@du-da`, `DTSTAMP:${stamp}`, `SEQUENCE:${seq}`, `DTSTART;VALUE=DATE:${day(x.d)}`, `DTEND;VALUE=DATE:${day(addD(x.d, 1))}`, ...(x.f ? [`RRULE:${rule(x)}`] : []), `SUMMARY:${txt(x.name)}${x.a ? txt(`: ${String(x.a).replace(/\B(?=(\d{3})+$)/g, '.')} đ`) : ''}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${txt(x.name)}`, `TRIGGER:${trig}`, 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].map(line).join('\r\n') + '\r\n';
}

/* ---------- bank statements ---------- */
const MAXOUT = 6e7;
async function inflate(u) {
  const rd = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = []; let n = 0;
  for (;;) { const {done, value} = await rd.read(); if (done) break; n += value.length; if (n > MAXOUT) { rd.cancel(); throw new Error('File quá lớn'); } parts.push(value); }
  const out = new Uint8Array(n); let i = 0; for (const p of parts) { out.set(p, i); i += p.length; } return out;
}
/* the text files inside a zip that want() asks for */
async function unzip(u, want) {
  const v = new DataView(u.buffer, u.byteOffset, u.length), out = {}; let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('File Excel bị hỏng');
  for (let i = 0, p = v.getUint32(e + 16, true); i < v.getUint16(e + 10, true); i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('File Excel bị hỏng');
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)).replace(/^\//, '');
    if (want(name)) { const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), raw = u.subarray(s, s + size); if (how && how !== 8) throw new Error('File Excel bị hỏng'); out[name] = new TextDecoder().decode(how ? await inflate(raw) : raw); }
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
const unxml = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (m, h, d, n) => { if (n) return {lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' '}[n.toLowerCase()] ?? m; const c = h ? parseInt(h, 16) : +d; return c < 0x110000 ? String.fromCodePoint(c) : ''; });
const attr = (s, k) => new RegExp(`(?:^|\\s)${k}\\s*=\\s*["']([^"']*)["']`).exec(s)?.[1];
/* A number cell keeps whole numbers only as digits; anything with a fraction gets two decimals, so that it can never be read as thousands. */
const numCell = s => { const n = Number(s); return s === '' || !isFinite(n) ? s : Number.isInteger(n) ? String(n) : n.toFixed(2); };
function readXml(sheet, shared) {
  const rows = [], text = s => [...s.matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map(m => unxml(m[1])).join('');
  for (const m of sheet.matchAll(/<(?:\w+:)?row(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)) {
    const row = []; for (const c of (m[2] || '').matchAll(/<(?:\w+:)?c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
      const a = c[1] || '', ref = /^[A-Z]{1,3}/.exec(attr(a, 'r') || ''), i = ref ? [...ref[0]].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0) - 1 : row.length, ty = attr(a, 't'), v = /<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/.exec(c[2] || '')?.[1];
      if (i < 200) row[i] = ty === 's' ? shared[+v] ?? '' : ty === 'inlineStr' ? text(c[2] || '') : v == null ? '' : ty === 'str' || ty === 'd' || ty === 'b' || ty === 'e' ? unxml(v) : numCell(v);
    }
    rows[(+attr(m[1] || '', 'r') || rows.length + 1) - 1] = Array.from(row, x => x ?? ''); if (rows.length > 20000) throw new Error('File quá dài');
  }
  return Array.from(rows, r => r || []);
}
/* any statement file as tables of text: .xlsx, .csv, or the HTML table some banks name .xls */
async function readTables(u) {
  const sig = [...u.subarray(0, 4)].map(x => p2(x.toString(16))).join('');
  if (sig === '25504446') throw new Error('Chưa đọc được PDF. Tải sao kê dạng Excel hoặc CSV từ trang ngân hàng');
  if (sig === 'd0cf11e0') throw new Error('File .xls kiểu cũ hoặc có mật khẩu. Mở bằng Excel, lưu thành .xlsx không mật khẩu rồi chọn lại');
  let out;
  if (sig.startsWith('504b')) {
    const f = await unzip(u, n => /^xl\/(sharedStrings\.xml|worksheets\/[^/]+\.xml)$/i.test(n)), k = Object.keys(f), sh = k.find(n => /sharedStrings/i.test(n));
    const shared = sh ? [...f[sh].matchAll(/<(?:\w+:)?si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g)].map(m => [...(m[1] || '').replace(/<(?:\w+:)?rPh[\s\S]*?<\/(?:\w+:)?rPh>/g, '').matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map(x => unxml(x[1])).join('')) : [];
    out = k.filter(n => n !== sh).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).map(n => readXml(f[n], shared));
  } else {
    let s; const le = sig.startsWith('fffe'), be = sig.startsWith('feff'); try { s = new TextDecoder(le ? 'utf-16le' : be ? 'utf-16be' : 'utf-8', {fatal: true}).decode(u); } catch { throw new Error('File không phải UTF-8. Mở bằng Excel, lưu thành .xlsx rồi chọn lại'); }
    if (/<table[\s>]/i.test(s.slice(0, 200000))) out = [[...s.matchAll(/<tr[\s>][\s\S]*?<\/tr>/gi)].map(m => [...m[0].matchAll(/<t[dh](?:\s[^>]*)?>([\s\S]*?)<\/t[dh]>/gi)].map(c => unxml(c[1].replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ''))))];
    else { const head = s.split(/\r?\n/).slice(0, 40).join('\n'), n = c => head.split(c).length, sep = [';', '\t', ','].reduce((a, b) => n(b) > n(a) ? b : a); out = [readCsv(/^\uFEFF?sep=/i.test(s) ? s : `sep=${sep}\n` + s.replace(/^\uFEFF/, '')).map(x => x.r)]; }
  }
  out = out.map(rows => rows.map(r => r.map(x => String(x).replace(/\s+/g, ' ').trim()))).filter(rows => rows.some(r => r.some(Boolean))); if (!out.length) throw new Error('File không có dòng nào'); return out;
}
/* which column is which, by the names banks use; the accents decide for the one-word "Nợ" and "Có" */
const HEAD = {
  d: /ngay (giao dich|gd|hieu luc|hach toan|thuc hien|ghi so|ct|chung tu)|transaction date|trans\.? date|tnx date|posting date|^ngay$|^date$|thoi gian/, n: /noi dung|dien giai|mo ta|description|detail|chi tiet|remark/,
  out: /ghi no|phat sinh no|\bno\b ?[\/(] ?(debit|dr)|debit|tien ra|tien rut|withdraw/, in: /ghi co|phat sinh co|\bco\b ?[\/(] ?(credit|cr)|credit|tien vao|tien gui vao|deposit/, a: /so tien|amount/, bal: /so du|balance/, k: /^(loai|loai gd|loai giao dich|dau|d\/c|dr\/cr|no\/co|type)$/};
function findCols(rows) {
  let best = {head: -1, col: {}, n: 0};
  rows.slice(0, 60).forEach((r, i) => {
    const col = {}; r.forEach((x, j) => { if (!x || x.length > 60) return; const s = plain(x), raw = nfc(x), hit = raw === 'nợ' ? 'out' : raw === 'có' ? 'in' : ['k', 'bal', 'out', 'in', 'd', 'n', 'a'].find(k => HEAD[k].test(s)); if (hit && col[hit] == null) col[hit] = j; });
    if (col.a != null && col.out != null && col.in != null) delete col.a;
    const n = (col.d != null) * 3 + (col.n != null) + (col.a != null || col.out != null || col.in != null) * 3 + (col.bal != null) * .5 + (col.out != null && col.in != null); if (n > best.n) best = {head: i, col, n};
  });
  return best.n >= 6 ? {head: best.head, col: best.col} : {head: -1, col: {}};
}
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/* a day as banks write it, the time after it ignored; us = month first */
function bankDate(s, us) {
  let m, y, a, b; s = s.trim(); if (/^\d{5}(\.\d+)?$/.test(s) && +s > 30000 && +s < 70000) return addD('1899-12-30', Math.floor(+s));
  if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/.exec(s))) [, y, b, a] = m; else if ((m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?![\d])/.exec(s))) { [, a, b, y] = m; if (us) [a, b] = [b, a]; } else if ((m = /^(\d{1,2})[- ]([a-z]{3})[a-z]*[- ,]+(\d{4}|\d{2})(?!\d)/i.exec(s))) { a = m[1]; b = MON.indexOf(m[2].toLowerCase()) + 1; y = m[3]; } else return null;
  const d = `${y.length === 2 ? '20' + y : y}-${p2(b)}-${p2(a)}`; return okDate(d) ? d : null;
}
/* a signed amount; null when unclear, 0 when the cell says nothing */
function bankMoney(s) {
  s = s.replace(/\u2212/g, '-').replace(/\s|vnđ|vnd|đ|₫/gi, ''); if (/^[-+]?(0([.,]0+)?)?$/.test(s)) return 0; let g = 1, m;
  if ((m = /^\((.+)\)$/.exec(s))) { g = -1; s = m[1]; } else if ((m = /^([-+])(.+)$/.exec(s)) || (m = /^(.+)([-+])$/.exec(s) && [0, s.slice(-1), s.slice(0, -1)])) { g = m[1] === '-' ? -1 : 1; s = m[2]; }
  const v = csvMoney(s); return v ? g * v : null;
}
/* what stays the same in a payee's line from month to month: no numbers, codes or marks */
const noteKey = s => plain(s).split(/[^\p{L}\p{N}]+/u).filter(w => w && !/\d/.test(w)).join(' ');
/* m: {head, col, sg: '' by sign | 'out' | 'in' | 'flip', w wallet id, from first day taken}; c: {txs, cats, wallets, today}.
   Gives every row with what it seems to be. Nothing is decided for good here and the ledger is not touched. */
function planBank(table, m, c) {
  const col = m.col, g = (r, k) => col[k] == null ? '' : r[col[k]] || '', body = table.slice(m.head + 1), us = (() => { let a = 0, b = 0; for (const r of body) { const x = /^(\d{1,2})[-/.](\d{1,2})[-/.]\d/.exec(g(r, 'd')); if (x) { a += x[1] > 12; b += x[2] > 12; } } return b > 0 && !a; })();
  if (body.length > 5000) throw new Error('File quá dài. Chia nhỏ theo tháng, mỗi file tối đa 5.000 dòng');
  const rows = []; let other = 0, signs = 0, sums = 0;
  body.forEach((r, i) => {
    const d = bankDate(g(r, 'd'), us), note = g(r, 'n').slice(0, 80).trim(); let v, err = '';
    if (col.out != null || col.in != null) { const o = bankMoney(g(r, 'out')), n = bankMoney(g(r, 'in')); v = o === null || n === null ? null : o && n ? null : o ? -Math.abs(o) : Math.abs(n); }
    else { v = bankMoney(g(r, 'a')); const k = plain(g(r, 'k')); if (v) { sums++; if (k && /^(-|d|dr|debit|no|ghi no|chi|tien ra)$/.test(k)) { v = -Math.abs(v); signs++; } else if (k && /^(\+|c|cr|credit|co|ghi co|thu|tien vao)$/.test(k)) { v = Math.abs(v); signs++; } else { if (/^[-+(\u2212]|[-+]$/.test(g(r, 'a').trim())) signs++; if (m.sg === 'out') v = -Math.abs(v); if (m.sg === 'in') v = Math.abs(v); if (m.sg === 'flip') v = -v; } } }
    if (!d) { if (r.some(Boolean)) other++; return; }
    if (v === null) err = 'Số tiền không rõ'; else if (!v) { other++; return; } else if (d > c.today) err = 'Ngày ở tương lai'; else if (d < '2000-01-01') err = 'Ngày quá xa';
    rows.push({line: m.head + i + 2, d, v: v || 0, a: Math.abs(v || 0), k: v < 0 ? 'e' : 'i', n: note, key: noteKey(note), bal: col.bal == null ? null : bankSum(g(r, 'bal')), err});
  });
  /* do the balances run on from row to row? shows a wrong column, a missing line or swapped in and out */
  let chain = null; const b = rows.filter(r => !r.err && r.bal != null);
  if (b.length > 1 && b.length === rows.length) { let up = 0, down = 0; for (let i = 1; i < b.length; i++) { if (b[i].bal !== b[i - 1].bal + b[i].v) up++; if (b[i - 1].bal !== b[i].bal + b[i - 1].v) down++; } const asc = up === down ? b[0].d <= b[b.length - 1].d : up < down, z = asc ? b[b.length - 1] : b[0]; chain = {bad: Math.min(up, down), last: z.bal, day: z.d}; }
  /* one entry already in the ledger answers for one row: same wallet, same amount and direction, nearest day within three */
  const have = [], bill = new Map(); for (const t of c.txs) { if (!t.h) { bill.set(t, t); continue; } const k = [t.h, t.k, t.w, t.d].join('|'), b = bill.get(k); if (b) b.a += t.a; else bill.set(k, {...t}); }
  for (const t of bill.values()) { const v = t.k === 't' ? (t.to === m.w ? t.a : t.w === m.w ? -t.a : 0) : t.w === m.w ? (t.k === 'i' ? t.a : t.k === 'e' ? -t.a : t.a * t.o) : 0; if (v) have.push({v, d: t.d}); }
  const by = {}; for (const h of have) (by[h.v] ||= []).push(h);
  for (let gap = 0; gap <= 3; gap++) for (const r of rows) if (!r.err && !r.dup) { const h = (by[r.v] || []).find(h => !h.used && Math.abs(days(h.d, r.d)) === gap); if (h) { h.used = true; r.dup = true; } }
  for (const r of rows) r.old = !r.err && !!m.from && r.d < m.from;
  /* a first guess: what the same line was filed as before, a cash withdrawal, then the words in it */
  const open = c.cats.filter(x => !x.x), past = {}; for (const t of c.txs) { const k = noteKey(t.n || ''); if (!k || t.h) continue; let v, s; if (t.k === 'e' || t.k === 'i') { if (!open.some(x => x.id === t.c)) continue; v = 'c:' + t.c; s = t.k; } else if (t.k === 't' && (t.w === m.w || t.to === m.w)) { v = 't:' + (t.w === m.w ? t.to : t.w); s = t.w === m.w ? 'e' : 'i'; } else continue; const o = past[s + k] ||= {}; o[v] = (o[v] || 0) + 1; }
  const cash = c.wallets.filter(w => w.t === 'cash' && !w.x && w.id !== m.w), memo = {};
  for (const r of rows) { const id = r.k + r.key; r.to = memo[id] ??= (r.key && Object.entries(past[id] || {}).sort((a, b) => b[1] - a[1])[0]?.[0]) || (r.k === 'e' && cash.length === 1 && /\b(atm|rut tien|withdrawal)\b/.test(r.key) ? 't:' + cash[0].id : '') || (() => { const q = readQuick(r.key, {cats: c.cats.filter(x => x.k === r.k), wallets: [], txs: [], today: c.today, k: r.k}); return q.c ? 'c:' + q.c : ''; })(); }
  return {rows, other, chain, unsigned: sums > 0 && !signs && !m.sg, us};
}
/* a balance may be zero or below */
const bankSum = s => s.trim() === '' ? null : bankMoney(s);

/* ---------- jars: how income is set aside. Nothing is stored per entry; balances always follow the ledger ----------
   cfg.jars = {l: {jar: {n, i, c, s, to, g: amount to reach, e: by when, o: what it held before}}, v: {'YYYY-MM-DD': {jar: percent}}, c: {category: jar}, x: {income category: 1|0}, m: {move: {f, t, a, d, s}}, off}
   v: the shares in force from that day on. to: the jar a removed one was merged into. */
const jarPct = p => Math.round(Number(p) * 10);
const splitPct = (a, parts) => { const l = parts.map(([id, p], i) => { const x = a * jarPct(p); return {id, i, a: Math.floor(x / 1000), r: x % 1000}; }); let rest = a - l.reduce((s, x) => s + x.a, 0); for (const x of [...l].sort((x, y) => y.r - x.r || x.i - y.i)) if (rest-- > 0) x.a++; return l.map(x => [x.id, x.a]); };
const jarDays = J => Object.keys(J?.v || {}).filter(d => okDate(d) && isObj(J.v[d])).sort();
const jarTakes = (J, c) => J?.x?.[c] != null ? !!J.x[c] : c !== 'hoan';
function jars(J, txs, now) {
  const all = Object.entries(J?.l || {}).filter(([, j]) => isObj(j)).map(([id, j]) => ({...j, id})).sort((a, b) => (a.s || 0) - (b.s || 0) || (a.id < b.id ? -1 : 1)), list = all.filter(j => !j.to), ds = jarDays(J); if (!list.length || !ds.length || J.off) return null;
  const by = Object.fromEntries(all.map(j => [j.id, j])), end = id => { for (let i = 0; i < 30 && by[id]?.to; i++) id = by[id].to; return by[id] && !by[id].to ? id : by[id] ? list[0].id : null; };
  const cut = {}, at = d => { let k = null; for (const x of ds) if (x <= d) k = x; return k && (cut[k] ||= all.filter(j => jarPct(J.v[k][j.id]) > 0).map(j => [j.id, J.v[k][j.id]])); };
  const o = Object.fromEntries(list.map(j => [j.id, {...j, p: 0, bal: 0, in: 0, out: 0, mIn: 0, mOut: 0, cats: []}])), last = J.v[ds.filter(d => d <= now.today).at(-1) || ds[0]];
  for (const j of list) o[j.id].p = jarPct(last[j.id]) / 10 || 0;
  for (const c in J.c || {}) { const id = J.c[c] && end(J.c[c]); if (id) o[id].cats.push(c); }
  /* a trip that names a jar takes all its spending from there; anything else goes by category */
  const jarOf = t => (t.l && Object.hasOwn(now.trips || {}, t.l) && end(now.trips[t.l])) || (J.c?.[t.c] ? end(J.c[t.c]) : null);
  const split = t => { if (t.k !== 'i' || !jarTakes(J, t.c)) return []; const p = at(t.d), m = {}; if (!p) return []; for (const [id, a] of splitPct(t.a, p)) { const e = end(id); if (e) m[e] = (m[e] || 0) + a; } return Object.entries(m); };
  let free = 0, mIn = 0; for (const j of all) if (okAmount(j.o)) o[end(j.id)].bal += j.o;
  for (const t of txs) {
    const m = now.inMonth(t.d); for (const [id, a] of split(t)) { o[id].bal += a; o[id].in += a; if (m) { o[id].mIn += a; mIn += a; } }
    if (t.k === 'e' && t.d >= ds[0]) { const id = jarOf(t); if (!id) { free += t.a; continue; } o[id].bal -= t.a; o[id].out += t.a; if (m) o[id].mOut += t.a; }
  }
  const moves = Object.entries(J.m || {}).filter(([, x]) => isObj(x) && okAmount(x.a)).map(([id, x]) => ({...x, id, f: end(x.f), t: end(x.t)})).filter(x => x.f && x.t && x.f !== x.t).sort((a, b) => (b.s || 0) - (a.s || 0));
  for (const x of moves) { o[x.f].bal -= x.a; o[x.t].bal += x.a; }
  const l = list.map(j => o[j.id]); return {list: l, from: ds[0], free, mIn, moves, split, jarOf, end, sum: l.reduce((s, j) => s + j.bal, 0)};
}
/* the shares after a change: counted from `from`, the new ones in force from `eff` */
function jarPlan(v, from, eff, pct) {
  const o = {}, ds = Object.keys(v || {}).filter(d => isObj(v[d])).sort(), base = ds.filter(d => d <= from).at(-1) || ds[0]; if (eff < from) eff = from;
  if (base) o[from] = v[base]; for (const d of ds) if (d > from && d < eff) o[d] = v[d]; o[eff] = pct; return o;
}

/* the day a wallet went below zero for the last time and stayed there; '' when it started that way, null when it is not below zero */
function negSince(w, txs) {
  const day = {}; for (const t of txs) { const a = flow(t, id => id === w.id); if (a) day[t.d] = (day[t.d] || 0) + a; }
  let b = w.o || 0, from = b < 0 ? '' : null; for (const d of Object.keys(day).sort()) { const was = b; b += day[d]; if (b >= 0) from = null; else if (was >= 0) from = d; } return from;
}

return {canSpend, hasData, interest, fxCosts, periodsIn, principal, overpaid, cardDue, badWhy, settle, sides, totals, spendable, flow, ahead, negSince, jars, jarPlan, jarTakes, splitPct, jarPct, rateAt, holding, owedAt, netAt, priceIn, costOf, FX, readFx, fxPrice, GOLD, GUNIT, readGold, goldPrice, assetValue, readQty, splitRest, dailySpend, readTables, findCols, bankDate, bankMoney, noteKey, planBank, readAmounts, readQuick, sealBackup, sealed, openBackup, makeIcs, balances, worth, keepRate, card, forecast, closing, drift, readCsv, csvDate, csvMoney, planCsv, TEMPLATE, insights, SCHEMA, MAX, p2, iso, toD, addD, days, addM, dim, okDate, onDay, month, plain, isObj, merge, stable, applyOps, diff, diffDocs, entries, at, nest, clash, okAmount, usable, eachTx, countTx, health, makeBackup, readBackup, advance};
});
