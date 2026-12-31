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

/* ---------- balances ---------- */
/* txs: list; upto: last day counted, or null for all */
function balances(wallets, txs, upto) {
  const b = {}; for (const w of wallets) b[w.id] = w.o || 0;
  const add = (w, a) => { if (w in b) b[w] += a; };
  for (const t of txs) { if (upto && t.d > upto) continue; if (t.k === 'i') add(t.w, t.a); else if (t.k === 'e') add(t.w, -t.a); else if (t.k === 't') { add(t.w, -t.a); add(t.to, t.a); } else add(t.w, t.a * t.o); }
  return b;
}
/* assets as the person sees them; hidden wallets (x) are left out everywhere */
function worth(wallets, bal, lent, owed) {
  const o = {wallets: 0, free: 0, saved: 0, card: 0};
  for (const w of wallets) { if (w.x) continue; const b = bal[w.id]; o.wallets += b; if (w.t === 'saving') o.saved += b; else if (w.t === 'credit') o.card += Math.max(0, -b); else o.free += b; }
  return {...o, net: o.wallets + lent - owed};
}
const keepRate = s => s.i > 0 ? (s.i - s.e) / s.i : null;

/* ---------- credit cards: a wallet with t "credit", lim limit, st statement day, pd payment day ---------- */
function card(w, txs, today) {
  const now = balances([w], txs, today)[w.id], debt = Math.max(0, -now), r = {debt, left: w.lim ? w.lim - debt : null, bill: null, stmt: null, due: null};
  if (!w.st || !w.pd) return r;
  const ym = today.slice(0, 7), here = onDay(ym, w.st), stmt = here <= today ? here : onDay(addM(ym, -1), w.st);
  let due = onDay(stmt.slice(0, 7), w.pd); if (due <= stmt) due = onDay(addM(stmt.slice(0, 7), 1), w.pd);
  const at = balances([w], txs, stmt)[w.id]; let paid = 0;
  for (const t of txs) if (t.d > stmt && t.d <= today) { if (t.k === 't' && t.to === w.id) paid += t.a; else if (t.k === 'i' && t.w === w.id) paid += t.a; else if (t.k === 'x' && t.w === w.id && t.o > 0) paid += t.a; }
  return {...r, stmt, due, bill: Math.min(debt, Math.max(0, -at - paid))};
}

/* ---------- cash ahead ---------- */
/* c: {today, n days, start money, txs already entered for later days, wallets, rec, debts (with left), cards [{w, bill, due}]} */
function forecast(c) {
  const end = addD(c.today, c.n), ev = [], add = (d, a, name, kind) => { if (d <= end) ev.push({d: d < c.today ? c.today : d, late: d < c.today, a, name, kind}); };
  const cash = new Set(c.wallets.filter(w => !w.x && w.t !== 'saving' && w.t !== 'credit').map(w => w.id));
  for (const t of c.txs) if (t.d > c.today && t.d <= end) { const a = t.k === 'i' ? (cash.has(t.w) ? t.a : 0) : t.k === 'e' ? (cash.has(t.w) ? -t.a : 0) : t.k === 't' ? (cash.has(t.to) ? t.a : 0) - (cash.has(t.w) ? t.a : 0) : cash.has(t.w) ? t.a * t.o : 0; if (a) add(t.d, a, t.n || 'Khoản đã ghi trước', 'tx'); }
  for (const r of c.rec) if (!r.off) for (let x = r, i = 0; x.next <= end && i < 400; x = {...x, next: advance(x)}, i++) add(x.next, r.k === 'i' ? r.a : -r.a, r.n, 'rec');
  for (const d of c.debts) if (d.left > 0 && d.due) add(d.due, d.dir === 'lend' ? d.left : -d.left, d.who, d.dir);
  for (const k of c.cards) if (k.bill > 0 && k.due) add(k.due, -k.bill, k.n, 'card');
  ev.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : b.a - a.a);
  const line = []; let v = c.start, j = 0, low = {d: c.today, v}, cin = 0, cout = 0;
  for (let i = 0; i <= c.n; i++) { const d = addD(c.today, i); for (; j < ev.length && ev[j].d === d; j++) { v += ev[j].a; ev[j].a > 0 ? cin += ev[j].a : cout -= ev[j].a; } line.push(v); if (v < low.v) low = {d, v}; }
  return {ev, line, end: v, low, cin, cout};
}

/* ---------- closing a period ---------- */
/* a short fingerprint of everything the closing was worked out from */
const print = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
function closing(wallets, txs, from, upto) {
  const l = txs.filter(t => t.d >= from && t.d <= upto), s = {i: 0, e: 0}; for (const t of l) if (t.k === 'i') s.i += t.a; else if (t.k === 'e') s.e += t.a;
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
const COLS = {d: ['ngay'], k: ['loai'], c: ['danh muc'], n: ['noi dung', 'ghi chu'], w: ['vi', 'tu vi'], to: ['vi nhan', 'sang vi'], a: ['so tien']};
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
    const g = k => col[k] < 0 ? '' : r[col[k]] || '', err = [], t = {k: {chi: 'e', thu: 'i', 'chuyen vi': 't', 'chuyen': 't'}[plain(g('k')).trim()], d: csvDate(g('d')), a: csvMoney(g('a')), n: g('n').slice(0, 80)};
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

return {balances, worth, keepRate, card, forecast, closing, drift, readCsv, csvDate, csvMoney, planCsv, TEMPLATE, insights, SCHEMA, MAX, p2, iso, toD, addD, days, addM, dim, okDate, onDay, month, plain, isObj, merge, stable, applyOps, diff, diffDocs, entries, at, nest, clash, okAmount, usable, eachTx, countTx, health, makeBackup, readBackup, advance};
});
