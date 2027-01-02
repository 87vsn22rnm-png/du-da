/* Dư Dả hôm nay (2.15.0). The expected figures are worked out by hand in the table, and in the random books by a plain count written here: its own calendar, its own statements, nothing read from core.js. */
const test = require('node:test'), A = require('node:assert/strict'), C = require('../js/core.js');
const NH = {id: 'nh', n: 'NH', t: 'bank', o: 3e6}, VI = {id: 'vi', n: 'Visa', t: 'credit', o: 0, st: 10, pd: 3}, rec = (k, a, next, o = {}) => ({id: 'r' + k + a + next, k, a, c: k === 'i' ? 'luong' : 'nha', w: 'nh', n: k === 'i' ? 'Lương' : 'Tiền nhà', f: 'm', next, ...o}), ex = (a, d, o = {}) => ({id: 'e' + a + d + (o.w || ''), k: 'e', c: 'an', w: 'nh', a, d, ...o});
const run = (today, o) => C.canSpend({today, txs: [], wallets: [NH], rec: [], debts: [], ...o}), SAL = rec('i', 1e7, '2027-01-04');
/* [name, today, book, expected: {rest, most, free, due, short day or null, ...}] */
const CASES = [
  ['the example of the brief: card 2.000.000 tomorrow, salary the day after', '2027-01-02', {wallets: [NH, VI], txs: [ex(2e6, '2026-12-05', {w: 'vi'})], rec: [SAL]}, {free: 3e6, most: 1e6, rest: 333000, due: 2e6, short: null, next: '2027-01-04'}],
  ['the same, salary 100 times as big: today is no richer', '2027-01-02', {wallets: [NH, VI], txs: [ex(2e6, '2026-12-05', {w: 'vi'})], rec: [{...SAL, a: 1e9}]}, {most: 1e6, rest: 333000}],
  ['a new book with nothing in it', '2027-01-02', {wallets: [{...NH, o: 0}]}, {free: 0, most: 0, rest: 0, due: 0, short: null, next: null}],
  ['no income known: shared out over 31 days', '2027-01-02', {wallets: [{...NH, o: 31e5}]}, {rest: 100000, most: 31e5}],
  ['no income and a bill larger than the money', '2027-01-02', {rec: [rec('e', 5e6, '2027-01-10')]}, {rest: 0, most: 0, short: '2027-01-10', miss: 2e6}],
  ['a loan to someone is not money here, nor on its day', '2027-01-02', {debts: [{id: 'd', dir: 'lend', who: 'An', a: 5e6, left: 5e6, d: '2026-12-01', due: '2027-01-05'}], rec: [rec('e', 4e6, '2027-01-10')]}, {most: 0, rest: 0, short: '2027-01-10', miss: 1e6}],
  ['a loan to pay back before the salary', '2027-01-02', {debts: [{id: 'd', dir: 'borrow', who: 'An', a: 2e6, left: 2e6, d: '2026-12-01', due: '2027-01-03'}], rec: [SAL]}, {most: 1e6, rest: 333000, due: 2e6}],
  ['an overdue loan is set aside today', '2027-01-02', {debts: [{id: 'd', dir: 'borrow', who: 'An', a: 2e6, left: 2e6, d: '2026-12-01', due: '2026-12-20'}], rec: [SAL]}, {most: 1e6, rest: 333000, due: 2e6}],
  ['a card two periods behind: both set aside, each once', '2027-01-12', {wallets: [{...NH, o: 6e6}, VI], txs: [ex(1e6, '2026-11-20', {w: 'vi'}), ex(2e6, '2026-12-20', {w: 'vi'})], rec: [rec('i', 1e7, '2027-02-05')]}, {most: 3e6, due: 3e6, rest: 120000}],
  ['the limit of a card is not money', '2027-01-02', {wallets: [NH, {...VI, lim: 5e7}], rec: [SAL]}, {free: 3e6, most: 3e6, rest: 419000}], /* 13.000.000 over 31 days is less than 3.000.000 over the 3 days to the salary */
  ['several wallets count together; hidden, savings and cards do not', '2027-01-02', {wallets: [NH, {id: 'tm', n: 'TM', t: 'cash', o: 1e6}, {id: 'x', n: 'X', t: 'bank', o: 9e6, x: 1}, {id: 'sv', n: 'S', t: 'saving', o: 8e6}], rec: [SAL]}, {free: 4e6, most: 4e6, rest: 451000}], /* 14.000.000 / 31 */
  ['money below zero', '2027-01-02', {wallets: [{...NH, o: -5e5}], rec: [SAL]}, {free: -5e5, most: 0, rest: 0, short: '2027-01-02', miss: 5e5}],
  ['spending entered ahead', '2027-01-02', {txs: [ex(15e5, '2027-01-03')], rec: [SAL]}, {free: 3e6, most: 15e5, rest: 370000, due: 15e5}], /* 11.500.000 / 31 */
  ['income entered ahead counts after its day only', '2027-01-02', {txs: [{id: 'i', k: 'i', c: 'luong', w: 'nh', a: 1e7, d: '2027-01-04'}, ex(4e6, '2027-01-04')]}, {most: 0, rest: 0, short: '2027-01-04', miss: 1e6, tie: true}],
  ['the same bill one day after the income', '2027-01-02', {txs: [{id: 'i', k: 'i', c: 'luong', w: 'nh', a: 1e7, d: '2027-01-04'}, ex(4e6, '2027-01-05')]}, {most: 3e6, rest: 290000, short: null}],
  ['a salary due today and not recorded is not here yet, a past one never counts', '2027-01-04', {rec: [{...SAL, next: '2026-12-04'}, rec('e', 5e6, '2027-01-06')]}, {free: 3e6, most: 3e6, rest: 250000, waits: 2}], /* 8.000.000 / 32, up to the next salary on 4/2 */
  ['short in the middle of the month, though the end is above zero', '2027-01-02', {rec: [rec('e', 5e6, '2027-01-10'), rec('i', 2e7, '2027-01-20')]}, {rest: 0, most: 0, short: '2027-01-10', miss: 2e6}],
  ['a small income, then a bill it does not cover', '2027-01-02', {txs: [{id: 'i', k: 'i', c: 'them', w: 'nh', a: 1e6, d: '2027-01-03'}], rec: [rec('e', 35e5, '2027-01-10')]}, {most: 5e5, rest: 16000, next: '2027-01-03'}],
  ['a bill recorded today from its recurring item is not today\'s spending and is not taken twice', '2027-01-02', {txs: [ex(2e6, '2027-01-02', {c: 'nha', r: 'rn:2027-01-02'})], rec: [rec('e', 2e6, '2027-02-02', {id: 'rn'}), SAL]}, {free: 1e6, most: 1e6, rest: 333000, spent: 0}],
  ['the same bill before it is recorded', '2027-01-02', {rec: [rec('e', 2e6, '2027-01-02', {id: 'rn'}), SAL]}, {free: 3e6, most: 1e6, rest: 333000}],
  ['spent today: what is left of this morning\'s figure', '2027-01-02', {txs: [ex(4e5, '2027-01-02')], rec: [SAL]}, {free: 26e5, day: 419000, rest: 19000, spent: 4e5}],
  ['spent today with a card: counts as spending, takes no cash yet', '2027-01-02', {wallets: [NH, VI], txs: [ex(4e5, '2027-01-02', {w: 'vi'})], rec: [SAL]}, {free: 3e6, day: 393000, rest: 0, spent: 4e5}], /* looks ahead to the card on 3/2: 13.000.000 / 33 */
  ['more than the figure spent', '2027-01-02', {txs: [ex(15e5, '2027-01-02')], rec: [SAL]}, {day: 419000, rest: 0, spent: 15e5, most: 15e5}],
  ['the month\'s limit is lower: it decides', '2027-01-02', {rec: [SAL], cap: 3e6, capDays: 30}, {level: 419000, cap: 1e5, rest: 1e5}],
  ['the month\'s limit is used up', '2027-01-02', {rec: [SAL], cap: -1e5, capDays: 30}, {rest: 0, most: 3e6}],
  ['a limit higher than the money changes nothing', '2027-01-02', {rec: [SAL], cap: 3e8, capDays: 30}, {rest: 419000}],
  ['last day of a year', '2026-12-31', {rec: [rec('i', 1e7, '2027-01-02'), rec('e', 1e6, '2027-01-01')]}, {most: 2e6, rest: 387000}], /* 12.000.000 / 31 */
  ['February, 28 days: a bill of the 31st falls on the 28th', '2027-02-27', {rec: [rec('e', 1e6, '2027-02-28', {dd: 31}), rec('i', 1e7, '2027-03-01')]}, {most: 2e6, rest: 387000, due: 1e6}], /* 12.000.000 / 31 */
  ['February, 29 days', '2028-02-28', {rec: [rec('e', 1e6, '2028-02-29', {dd: 31}), rec('i', 1e7, '2028-03-01')]}, {most: 2e6, rest: 387000}], /* 12.000.000 / 31 */
  ['a month of 30 days', '2027-04-29', {rec: [rec('e', 1e6, '2027-04-30', {dd: 31}), rec('i', 1e7, '2027-05-01')]}, {most: 2e6, rest: 387000}], /* 12.000.000 / 31 */
  ['a card due later than 30 days is set aside too', '2027-01-11', {wallets: [{...NH, o: 54e5}, {...VI, pd: 5}], txs: [ex(1e6, '2027-01-11', {w: 'vi', r: 'z:1'})]}, {most: 44e5, end: '2027-03-05', rest: 81000}],
  ['a recurring payment on a card leaves on the card\'s day', '2027-01-02', {wallets: [NH, VI], rec: [rec('e', 1e6, '2027-01-05', {w: 'vi'}), SAL]}, {most: 3e6, rest: 344000}], /* 21.000.000 / 61, up to the card's second payment on 3/3 */
  ['money moved ahead between own wallets is no spending', '2027-01-02', {wallets: [NH, {id: 'tm', n: 'TM', t: 'cash', o: 0}], txs: [{id: 't', k: 't', a: 1e6, w: 'nh', to: 'tm', d: '2027-01-03'}], rec: [SAL]}, {most: 3e6, rest: 419000, due: 0}],
  ['a card payment entered ahead is the same money as the statement', '2027-01-02', {wallets: [NH, VI], txs: [ex(2e6, '2026-12-05', {w: 'vi'}), {id: 't', k: 't', a: 2e6, w: 'nh', to: 'vi', d: '2027-01-03'}], rec: [SAL]}, {most: 1e6, rest: 333000, due: 2e6}]
];
for (const [name, today, book, want] of CASES) test('Dư Dả hôm nay: ' + name, () => {
  const r = run(today, book), got = {...r, short: r.short && r.short.d, miss: r.short?.a, tie: r.short?.tie, next: r.next && r.next.d, waits: r.wait.length};
  A.deepEqual(Object.fromEntries(Object.keys(want).map(k => [k, got[k]])), want);
});
/* ---- random books against a plain count ---- */
const DAY = 864e5, ms = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8)), str = m => new Date(m).toISOString().slice(0, 10), plus = (s, n) => str(ms(s) + n * DAY), mon = (y, m, d) => str(Date.UTC(y, m, Math.min(d, new Date(Date.UTC(y, m + 1, 0)).getUTCDate())));
const rnd = seed => () => (seed = Math.imul(seed ^ seed >>> 15, 1 | seed) + 0x6D2B79F5 | 0, ((seed ^ seed >>> 14) >>> 0) / 4294967296);
/* when an entry on a card of day d is to be paid: first the statement on or after it, then the first due day after that */
const cardDay = (w, d) => { let y = +d.slice(0, 4), m = +d.slice(5, 7) - 1, s = mon(y, m, w.st); if (s < d) s = mon(y, ++m, w.st); y = +s.slice(0, 4); m = +s.slice(5, 7) - 1; let p = mon(y, m, w.pd); if (p <= s) p = mon(y, m + 1, w.pd); return p; };
function book(R, T) {
  const pick = l => l[R(l.length)], amt = n => (1 + R(n)) * 10000, near = (a, b) => plus(T, a + R(b - a + 1)), wallets = [{id: 'nh', n: 'NH', t: 'bank', o: amt(3000)}, {id: 'tm', n: 'TM', t: 'cash', o: amt(300)}, {id: 'an', n: 'AN', t: 'bank', o: amt(900), x: 1}], cards = [];
  for (let i = R(3); i--;) { const w = {id: 'v' + i, n: 'V' + i, t: 'credit', o: 0, st: pick([R(28) + 1, 29, 30, 31]), pd: R(31) + 1}; cards.push(w); wallets.push(w); }
  let id = 0; const txs = [], rec = [], debts = [], all = ['nh', 'nh', 'tm', 'an', ...cards.map(w => w.id)], add = t => txs.push({id: 't' + id++, c: t.k === 'i' ? 'them' : 'an', ...t});
  for (let i = R(12); i--;) add({k: 'e', w: pick(all), a: amt(80), d: near(-50, 25)}); for (let i = R(4); i--;) add({k: 'e', w: pick(all), a: amt(40), d: T}); for (let i = R(3); i--;) add({k: 'i', w: pick(['nh', 'tm', 'an']), a: amt(600), d: near(-20, 40)}); if (R(2)) add({k: 't', w: pick(['nh', 'an']), to: 'tm', a: amt(100), d: near(-10, 30)});
  for (const w of cards) if (R(2)) add({k: 't', w: 'nh', to: w.id, a: amt(80), d: near(-25, 0)});
  for (let i = R(5); i--;) { const k = R(3) ? 'e' : 'i'; rec.push({id: 'r' + i, k, a: amt(k === 'e' ? 300 : 1500) + 7, c: k === 'e' ? 'nha' : 'luong', w: k === 'e' ? pick(all) : pick(['nh', 'tm', 'an']), n: 'R' + i, f: pick(['m', 'm', 'w']), next: near(-40, 45)}); for (const r of rec) r.dd = +r.next.slice(8); /* the app keeps the day of the month with each item */ }
  for (let i = R(4); i--;) { const dir = pick(['lend', 'borrow']), d = near(-40, -5), a = amt(300), got = R(2) ? 10000 * R(a / 10000) : 0, key = 'd' + i; add({k: 'x', b: key, p: 'An', o: dir === 'lend' ? -1 : 1, w: pick(['nh', '']), a, d}); if (got) add({k: 'x', b: key, p: 'An', o: dir === 'lend' ? 1 : -1, w: 'nh', a: got, d: near(-4, 0)}); debts.push({id: key, dir, who: 'An', a, left: a - got, got, d, due: R(4) ? near(-3, 55) : ''}); }
  return {today: T, txs, wallets, rec, debts, cards};
}
/* out[i], in[i]: what leaves and what comes, by day; money back from others and money whose day has passed are not in `in` */
function plain(b, skip = () => false, N = 62) {
  /* 2.15.1: a card payment of today that is only there for what was bought with the card today goes with it, or one purchase would count twice */
  if (b.txs.some(skip)) { const T = b.today, txs = b.txs.map(t => ({...t})); for (const w of b.cards) { let today = 0, before = 0, paid = 0; for (const t of txs) { if (t.w === w.id && t.k === 'e' && t.d <= T) skip(t) ? today += t.a : before += t.a; if (t.to === w.id && t.d < T) paid += t.a; } let need = Math.max(0, before - paid); for (const t of txs) if (t.to === w.id && t.d === T) { const own = Math.min(need, t.a), cut = Math.min(today, t.a - own); need -= own; today -= cut; t.a -= cut; } } b = {...b, txs}; }
  const T = b.today, out = Array(N + 1).fill(0), inn = Array(N + 1).fill(0), use = new Set(['nh', 'tm']), at = d => Math.max(0, (ms(d) - ms(T)) / DAY), txs = b.txs.filter(t => !skip(t)), owed = {}; let free = b.wallets[0].o + b.wallets[1].o, lastDebt = 0;
  for (const t of txs) { const d = t.k === 'i' ? [[t.w, t.a]] : t.k === 'e' ? [[t.w, -t.a]] : t.k === 't' ? [[t.w, -t.a], [t.to, t.a]] : [[t.w, t.a * t.o]]; let v = 0; for (const [w, a] of d) if (use.has(w)) v += a; if (t.d <= T) free += v; else if (at(t.d) <= N) v < 0 ? out[at(t.d)] -= v : inn[at(t.d)] += v; }
  for (const w of b.cards) owed[w.id] = {w, l: [], paid: 0}; for (const t of txs) { if (owed[t.w] && t.k === 'e') owed[t.w].l.push([cardDay(owed[t.w].w, t.d), t.a]); if (t.k === 't' && owed[t.to]) owed[t.to].paid += t.a; }
  for (const r of b.rec) { let d = r.next, n = 0; const y = +d.slice(0, 4), m = +d.slice(5, 7) - 1, dd = +d.slice(8); while (d <= plus(T, N)) { if (owed[r.w]) owed[r.w].l.push([cardDay(owed[r.w].w, d < T ? T : d), r.a]); else if (use.has(r.w)) { if (r.k === 'e') out[at(d)] += r.a; else if (d >= T) inn[at(d)] += r.a; } n++; d = r.f === 'w' ? plus(r.next, 7 * n) : mon(y, m + n, dd); } }
  for (const {l, paid} of Object.values(owed)) { let p = paid; for (const [d, a] of l.sort((x, y) => x[0] < y[0] ? -1 : 1)) { const v = Math.min(p, a); p -= v; if (a > v && at(d) <= N) { out[at(d)] += a - v; lastDebt = Math.max(lastDebt, at(d)); } } }
  for (const d of b.debts) if (d.dir === 'borrow' && d.due && d.left && at(d.due) <= N) { out[at(d.due)] += d.left; lastDebt = Math.max(lastDebt, at(d.due)); }
  const low = []; let v = free; for (let i = 0; i <= N; i++) { v -= out[i]; low.push(v); v += inn[i]; } const nextIn = inn.findIndex((a, i) => i > 0 && a > 0);
  return {free, low, h: Math.max(30, nextIn, lastDebt), nextIn, out};
}
const DAYS = ['2027-01-02', '2027-01-31', '2027-02-27', '2027-02-28', '2028-02-29', '2027-04-30', '2026-12-31', '2027-07-15'];
test('Dư Dả hôm nay: 6.000 random books, the same figures as a plain count', () => {
  const r = rnd(20270102), R = n => Math.floor(r() * n); let short = 0, some = 0;
  for (let z = 0; z < 6000; z++) {
    const b = book(R, DAYS[z % DAYS.length]), T = b.today, mine = t => t.k === 'e' && t.d === T && t.w !== 'an', got = C.canSpend(b), a = plain(b), m = plain(b, mine), s0 = b.txs.filter(mine).reduce((s, t) => s + t.a, 0);
    let x = Infinity, most = Infinity; for (let i = 0; i <= a.h; i++) { x = Math.min(x, m.low[i] / (i + 1)); most = Math.min(most, a.low[i]); } const level = Math.max(0, Math.floor(x / 1000) * 1000), first = a.low.slice(0, a.h + 1).findIndex(v => v < 0), to = a.nextIn > 0 ? a.nextIn : 30;
    const want = [a.free, level, Math.max(0, level - s0), Math.max(0, most), first < 0 ? null : plus(T, first), plus(T, a.h), a.out.slice(0, to + 1).reduce((s, v) => s + v, 0)];
    A.deepEqual([got.free, got.level, got.rest, got.most, got.short && got.short.d, got.end, got.due], want, `book ${z}: ${JSON.stringify(b)}`); first < 0 ? some++ : short++;
  }
  A.ok(short > 500 && some > 500);
});
test('Dư Dả hôm nay: what must always hold, in 1.500 random books', () => {
  const r = rnd(4242), R = n => Math.floor(r() * n); let spent = 0;
  for (let z = 0; z < 1500; z++) {
    const b = book(R, DAYS[z % DAYS.length]), T = b.today, g = C.canSpend(b), more = l => C.canSpend({...b, txs: [...b.txs, ...l]}), e = (a, d, w = 'nh') => ({id: 'q' + d, k: 'e', c: 'an', w, a, d}), why = JSON.stringify(b);
    A.ok(g.rest <= g.most && g.rest <= Math.max(0, g.free), why); A.equal(g.why.start + g.why.cin - g.why.cout, g.why.left); A.ok(!g.short || !g.rest, why);
    /* the order of entry never matters */
    A.deepEqual({...C.canSpend({...b, txs: [...b.txs].reverse(), rec: [...b.rec].reverse(), debts: [...b.debts].reverse()}), bills: 0, more: 0, next: 0, wait: 0}, {...g, bills: 0, more: 0, next: 0, wait: 0});
    /* ten times the income later makes today no more than what is here */
    A.ok(C.canSpend({...b, rec: b.rec.map(x => x.k === 'i' ? {...x, a: x.a * 10} : x)}).most <= Math.max(0, g.free));
    if (g.short) continue; spent++;
    /* most can go out and nothing due is missed; one dong more and something is */
    if (g.most) { A.equal(more([e(g.most, T)]).short, null, why); A.ok(more([e(g.most + 1, T)]).short, why); }
    /* rest today and the same level every day after: no day falls below zero */
    if (g.level && g.rest) { const l = [e(g.rest, T)]; for (let i = 1; plus(T, i) <= g.end; i++) l.push(e(g.level, plus(T, i))); A.equal(more(l).short?.d > g.end ? null : more(l).short, null, why); A.equal(more([l[0]]).rest, 0, why); }
  }
  A.ok(spent > 300);
});
/* ---- 2.15.1: audit round 8 ---- */
const LEND = {id: 'd', dir: 'lend', who: 'An', a: 5e6, left: 5e6, d: '2026-12-20', due: '2027-01-05'}, OWE = {...LEND, dir: 'borrow', a: 4e6, left: 4e6, due: '2027-02-10'}, x = (o, a, d, w = 'nh', id = 'x' + d) => ({id, k: 'x', p: 'An', b: 'd', o, a, d, w}), V20 = {...VI, st: 20, pd: 10}, V10 = {...VI, st: 10, pd: 25}, pay = (a, d, w = 'nh') => ({id: 'p' + a + d, k: 't', w, to: 'vi', a, d}), HID = {id: 'an', n: 'AN', t: 'bank', o: 0, x: 1};
const lent = [x(-1, 5e6, '2026-12-20', ''), x(1, 5e6, '2027-01-05'), {id: 'g', k: 'i', c: 'lai', w: 'nh', a: 1e5, d: '2027-01-05', g: 'x2027-01-05'}], bill = ex(305e4, '2027-01-10');
const ROUND8 = [
  ['R8-01 interest entered ahead with a collection is not counted, nor is it the next income', {debts: [LEND], txs: [...lent, bill]}, {most: 0, rest: 0, short: '2027-01-10', miss: 50000, next: null, owed: 51e5}],
  ['R8-01 the interest on a day of its own, after the collection', {debts: [LEND], txs: [...lent.slice(0, 2), {...lent[2], d: '2027-01-08', gd: 1}, bill]}, {most: 0, short: '2027-01-10', miss: 50000, next: null}],
  ['R8-01 collected today: the money is here, principal and interest', {debts: [{...LEND, left: 0}], txs: [lent[0], x(1, 5e6, '2027-01-02'), {...lent[2], d: '2027-01-02', g: 'x2027-01-02'}, bill]}, {free: 81e5, most: 505e4, short: null}],
  ['R8-02 a collection entered ahead into a card pays nothing yet', {wallets: [NH, V20], debts: [{...LEND, a: 4e6, left: 4e6}], txs: [x(-1, 4e6, '2026-12-20', ''), ex(4e6, '2026-12-01', {w: 'vi'}), x(1, 4e6, '2027-01-05', 'vi')]}, {due: 4e6, most: 0, rest: 0, short: '2027-01-10', miss: 1e6}],
  ['into a hidden wallet and on from there: still not here', {wallets: [NH, HID], debts: [LEND], txs: [lent[0], x(1, 5e6, '2027-01-05', 'an'), {id: 't', k: 't', w: 'an', to: 'nh', a: 5e6, d: '2027-01-06'}, bill]}, {most: 0, short: '2027-01-10', miss: 50000, next: null}],
  ['what the hidden wallet had of its own does come', {wallets: [NH, {...HID, o: 1e6}], debts: [LEND], txs: [lent[0], x(1, 5e6, '2027-01-05', 'an'), {id: 't', k: 't', w: 'an', to: 'nh', a: 6e6, d: '2027-01-06'}, bill]}, {most: 95e4, short: null, next: '2027-01-06'}],
  ...[0, 1, 3999999, 4000000].map(a => ['R8-03 a loan due on 10/2, ' + a + ' entered ahead', {debts: [OWE], txs: [x(1, 4e6, '2026-12-20', '', 'x0'), ...(a ? [x(-1, a, '2027-02-10')] : [])]}, {most: 0, rest: 0, short: '2027-02-10', miss: 1e6, end: '2027-02-10'}]),
  ...[0, 1, 3999999, 4000000].map(a => ['R8-03 a card due on 10/2, ' + a + ' entered ahead', {wallets: [NH, V20], txs: [ex(4e6, '2026-12-28', {w: 'vi'}), ...(a ? [pay(a, '2027-02-10')] : [])]}, {most: 0, rest: 0, short: '2027-02-10', miss: 1e6, end: '2027-02-10'}]),
  ['R8-03 entered ahead for the day before it is due', {debts: [OWE], txs: [x(1, 4e6, '2026-12-20', '', 'x0'), x(-1, 4e6, '2027-02-09')]}, {most: 0, short: '2027-02-09', miss: 1e6, end: '2027-02-10'}],
  ['R8-03 entered ahead for a day after it is due: it is due on its own day', {debts: [OWE], txs: [x(1, 4e6, '2026-12-20', '', 'x0'), x(-1, 4e6, '2027-02-20')]}, {most: 0, short: '2027-02-10', miss: 1e6}],
  ['a card paid with another card: the other card is looked at too', {wallets: [NH, V20, {...V20, id: 'v2', n: 'V2', pd: 25}], txs: [ex(4e6, '2026-12-28', {w: 'vi'}), pay(4e6, '2027-02-10', 'v2')]}, {most: 0, short: '2027-02-25', miss: 1e6, end: '2027-02-25'}], /* the cash leaves on the day of the card that paid: its statement of 20/2, due on 25/2 */
  ...[null, '2027-01-02', '2027-01-25', '2027-01-10', '2027-02-25'].map(d => ['R8-04 bought for 93.000 on the card today, paid ' + (d || 'not yet'), {wallets: [{...NH, o: 31e5}, V10], txs: [ex(93000, '2027-01-02', {w: 'vi'}), ...(d ? [pay(93000, d)] : [])]}, {spent: 93000, most: 3007000, short: null, ...(d === '2027-02-25' ? {} : {day: 1e5, rest: 7000})}]),
  ['R8-04 paid more than today\'s purchase: the older debt still counts', {wallets: [{...NH, o: 31e5}, V10], txs: [ex(31e4, '2026-12-20', {w: 'vi'}), ex(93000, '2027-01-02', {w: 'vi'}), pay(403000, '2027-01-02')]}, {day: 9e4, rest: 0, most: 2697000}],
  ['R8-05 a card that starts with a debt', {wallets: [{...NH, o: 0}, {...V10, o: -2e6, s: Date.parse('2027-01-02T08:00:00+07:00')}]}, {most: 0, due: 2e6, short: '2027-01-25', miss: 2e6}]
];
for (const [name, o, want] of ROUND8) test('Dư Dả hôm nay 2.15.1: ' + name, () => {
  const r = run('2027-01-02', o), got = {...r, short: r.short && r.short.d, miss: r.short?.a, next: r.next && r.next.d, owed: r.wait.filter(e => e.owed).reduce((s, e) => s + e.a, 0)}; A.deepEqual(Object.fromEntries(Object.keys(want).map(k => [k, got[k]])), want);
});
/* Random books with payments, repayments and collections entered ahead, interest, hidden wallets: counted day by day here, with statements and debts of its own. */
function ahead(R, T) {
  const b = book(R, T), amt = n => (1 + R(n)) * 10000, near = (p, q) => plus(T, p + R(q - p + 1)); let n = 0; const add = t => (b.txs.push({id: 'z' + n++, c: 'an', ...t}), b.txs.at(-1)); b.txs = b.txs.filter(t => !(t.w === 'an' && t.d > T)); b.rec = b.rec.filter(r => r.w !== 'an');
  for (const w of b.cards) if (R(3)) add({k: 't', w: 'nh', to: w.id, a: R(3) ? amt(90) : Math.max(10000, b.txs.reduce((s, t) => s + (t.w === w.id && t.d <= T ? t.a : t.to === w.id ? -t.a : 0), 0)), d: near(0, 60)});
  for (const d of b.debts) if (d.left && R(4)) { const a = R(2) ? d.left : 10000 * (1 + R(d.left / 10000)), lend = d.dir === 'lend', t = add({k: 'x', b: d.id, p: 'An', o: lend ? 1 : -1, w: lend ? ['nh', 'tm', 'an', '', ...b.cards.map(w => w.id)][R(4 + b.cards.length)] : 'nh', a, d: near(1, 60)}); if (R(2)) add({k: lend ? 'i' : 'e', w: lend ? ['nh', 'tm', t.w][R(3)] : 'nh', a: amt(20), d: R(2) ? t.d : near(1, 60), g: t.id}); if (lend && t.w === 'an' && R(2)) add({k: 't', w: 'an', to: 'tm', a: R(2) ? a : amt(400), d: plus(t.d, R(3))}); }
  return b;
}
function byDay(b, skip, N = 62) {
  const T = b.today, use = new Set(['nh', 'tm']), at = d => Math.max(0, (ms(d) - ms(T)) / DAY), theirs = new Set(b.debts.filter(d => d.dir === 'lend').map(d => d.id)), back = new Set(b.txs.filter(t => t.k === 'x' && theirs.has(t.b) && t.o > 0).map(t => t.id)), when = Object.fromEntries(b.txs.map(t => [t.id, t.d])), promised = t => t.d > T && (back.has(t.id) || (back.has(t.g) && (t.k !== 'e' || when[t.g] > T))), order = (p, q) => p.d < q.d ? -1 : p.d > q.d ? 1 : 0;
  let txs = b.txs.filter(t => !promised(t)).map(t => ({...t}));
  /* 2.15.2: hidden wallets hold notes of 10.000, their own and the ones that are only promised; they hand on their own first. What they hand on of the promised ones never arrives. */
  { const pot = {an: [0, 0], an2: [0, 0]}, U = 1e4, rank = t => promised(t) ? 0 : t.w === 'an' ? 1 : 2; for (const w of b.wallets) if (pot[w.id]) pot[w.id][0] = w.o / U;
    for (const t of txs) if (t.d <= T) { if (pot[t.w]) pot[t.w][0] += (t.k === 'i' ? t.a : t.k === 'x' ? t.a * t.o : -t.a) / U; if (pot[t.to]) pot[t.to][0] += t.a / U; }
    for (const t of [...b.txs.filter(t => promised(t) && pot[t.w]), ...txs.filter(t => t.d > T && (pot[t.w] || pot[t.to]))].sort((p, q) => order(p, q) || rank(p) - rank(q) || ((p.to || '') < (q.to || '') ? -1 : (p.to || '') > (q.to || '') ? 1 : p.a - q.a))) {
      if (promised(t)) { pot[t.w][1] += t.a / U; continue; } let lost = 0; if (pot[t.w]) for (let n = t.a / U; n--;) if (pot[t.w][0] > 0 || !pot[t.w][1]) pot[t.w][0]--; else { pot[t.w][1]--; lost++; } if (pot[t.to]) { pot[t.to][0] += t.a / U - lost; pot[t.to][1] += lost; } t.a -= lost * U; } txs = txs.filter(t => t.a > 0); }
  /* 2.15.2: what is there for today's purchase, note by note: on each card the first note paid is for the first note owed, and a note owed by a card that paid another one is followed on */
  if (skip) { const U = 1e4, book = {}, isCard = id => b.cards.some(w => w.id === id), by = f => (p, q) => order(p, q) || f(p) - f(q) || p.a - q.a || ((p.w || '') < (q.w || '') ? -1 : 1);
    for (const w of b.cards) { let old = 0; const first = [], mine = [], later = [], paid = []; for (const t of txs) { const v = t.to === w.id ? t.a : t.w !== w.id ? 0 : t.k === 'i' || (t.k === 'x' && t.o > 0) ? t.a : -t.a; if (!v) continue; if (skip(t)) mine.push(t); else if (t.to === w.id && t.d >= T) paid.push(t); else if (t.d > T) (v > 0 ? paid : later).push(t); else if (t.k === 't' && t.w === w.id && isCard(t.to) && t.d === T) first.push(t); else old -= v; }
      for (const r of b.rec) if (r.k === 'i' && r.w === w.id) for (let n = 0, d = r.next; d <= plus(T, N); n++, d = mon(+r.next.slice(0, 4), +r.next.slice(5, 7) - 1 + n, +r.next.slice(8))) if (d >= T) paid.push({k: 'i', w: w.id, a: r.a, d: plus(d, 1)});
      let had = Math.max(0, -old) / U; const owed = Array(Math.max(0, old) / U).fill(null); for (const [l, own] of [[first.sort(by(() => 0)), 0], [mine.sort(by(() => 0)), 1], [later.sort(by(t => t.k === 't' ? 1 : 0)), 0]]) for (const t of l) for (let n = 0; n < t.a / U; n++) if (!own && had > 0) had--; else owed.push([t, n]);
      book[w.id] = {owed, paid: paid.map(t => txs.includes(t) && t.k === 'i' ? {...t, d: plus(t.d, 1)} : t).sort(by(t => t.k === 't' ? 1 : 0)).flatMap(t => Array.from({length: t.a / U}, (_, n) => [t, n])), mine}; }
    const cut = new Map(); for (const id in book) for (const m of book[id].mine) for (let n = 0; n < m.a / U; n++) { let c = id, t = m, k = n; for (;;) { const at = book[c].owed.findIndex(x => x && x[0] === t && x[1] === k), p = at < 0 ? null : book[c].paid[at]; if (!p || p[0].k !== 't') break; cut.set(p[0], (cut.get(p[0]) || 0) + 1); if (!isCard(p[0].w)) break; c = p[0].w; [t, k] = p; } }
    for (const [t, n] of cut) t.a -= n * U; txs = txs.filter(t => t.a > 0); }
  if (skip) txs = txs.filter(t => !skip(t));
  const count = (all, only = () => false) => {
    const out = Array(N + 1).fill(0), inn = Array(N + 1).fill(0); let free = b.wallets[0].o + b.wallets[1].o, last = 0; const card = {}, debt = {}; for (const w of b.cards) card[w.id] = {w, open: [], gone: 0, extra: 0}; for (const d of b.debts) if (d.dir === 'borrow' && d.due && d.left) debt[d.id] = {due: at(d.due), left: d.left, gone: 0};
    const buy = (c, d, a) => { const v = Math.min(c.extra, a); c.extra -= v; if (a > v) { c.open.push({due: at(cardDay(c.w, d)), d: cardDay(c.w, d), a: a - v}); c.open.sort(order); } }, settleUp = (c, a) => { for (const o of c.open) { const v = Math.min(o.a, a); o.a -= v; a -= v; } c.extra += a; };
    const past = txs.filter(t => t.d <= T).sort(order), paid = {}; for (const t of past) { if (card[t.w] && t.k === 't') card[t.w].open.push({due: at(cardDay(card[t.w].w, t.d)), d: cardDay(card[t.w].w, t.d), a: t.a}); if (card[t.w] && (t.k === 'i' || (t.k === 'x' && t.o > 0))) paid[t.w] = (paid[t.w] || 0) + t.a; if (use.has(t.w)) free += t.k === 'i' ? t.a : t.k === 'x' ? t.a * t.o : -t.a; if (use.has(t.to)) free += t.a; if (card[t.to]) paid[t.to] = (paid[t.to] || 0) + t.a; if (t.k === 'e' && card[t.w]) card[t.w].open.push({due: at(cardDay(card[t.w].w, t.d)), d: cardDay(card[t.w].w, t.d), a: t.a}); } for (const c of Object.values(card)) { c.open.sort(order); settleUp(c, paid[c.w.id] || 0); }
    const later = txs.filter(t => t.d > T && (all || only(t) || !(card[t.to] || (t.k === 'i' && card[t.w]) || (t.k === 'x' && debt[t.b])))), periods = []; for (const r of b.rec) { let d = r.next, n = 0; const y = +d.slice(0, 4), m = +d.slice(5, 7) - 1, dd = +d.slice(8); while (d <= plus(T, N)) { if (r.k !== 'i' || !card[r.w]) periods.push({r, d, i: at(d), old: d < T}); else if (d >= T && all) periods.push({r, d, i: at(d) + 1, old: false}); n++; d = r.f === 'w' ? plus(r.next, 7 * n) : mon(y, m + n, dd); } }
    for (let i = 0; i <= N; i++) {
      const day = plus(T, i), l = later.filter(t => t.d === day); for (const {r, old} of periods.filter(p => p.i === i)) if (card[r.w]) r.k === 'e' && buy(card[r.w], day, r.a); else if (r.k === 'e') out[i] += r.a; else if (!old) inn[i] += r.a;
      if (!i) for (const c of Object.values(card)) for (const o of c.open) if (o.d < T && o.a) { out[0] += o.a; c.gone += o.a; o.a = 0; }
      for (const t of l) if (t.k === 'e') card[t.w] ? buy(card[t.w], day, t.a) : use.has(t.w) && (out[i] += t.a, last = Math.max(last, i)); else if (t.k === 'i') use.has(t.w) && (inn[i] += t.a); else if (t.k === 't' && !card[t.to]) { if (!use.has(t.w) && use.has(t.to)) inn[i] += t.a; if (use.has(t.w) && !use.has(t.to)) { out[i] += t.a; last = Math.max(last, i); } } else if (t.k === 't' && card[t.w]) buy(card[t.w], day, t.a);
      for (const {r} of periods.filter(p => p.i === i)) if (card[r.w] && r.k === 'i') settleUp(card[r.w], r.a); for (const t of later) if (t.k === 'i' && card[t.w] && plus(t.d, 1) === day) settleUp(card[t.w], t.a);
      for (const t of l.filter(t => card[t.to])) { const c = card[t.to], same = Math.min(c.gone, t.a); c.gone -= same; settleUp(c, t.a - same); if (use.has(t.w)) { out[i] += t.a - same; if (t.a > same) last = Math.max(last, i); } }
      for (const t of l) if (t.k === 'x' && debt[t.b]) { const d = debt[t.b], same = Math.min(d.gone, t.a); d.gone -= same; d.left -= t.a - same; out[i] += t.a - same; if (t.a > same) last = Math.max(last, i); } else if (t.k === 'x' && t.o < 0 && !debt[t.b]) { out[i] += t.a; last = Math.max(last, i); }
      for (const c of Object.values(card)) for (const o of c.open) if (o.a && o.due <= i) { out[i] += o.a; c.gone += o.a; o.a = 0; last = Math.max(last, i); } for (const d of Object.values(debt)) if (d.due <= i && d.left > 0) { out[i] += d.left; d.gone += d.left; d.left = 0; last = Math.max(last, i); }
    }
    const low = []; let v = free; for (let i = 0; i <= N; i++) { v -= out[i]; low.push(v); v += inn[i]; } return {free, low, last, out, inn};
  };
  const a = count(true), nextIn = a.inn.findIndex((v, i) => i && v > 0); return {...a, nextIn, h: Math.max(30, nextIn, a.last, count(false).last, count(false, t => t.k === 't' && b.cards.some(w => w.id === t.w)).last)};
}
test('Dư Dả hôm nay 2.15.1: 6.000 random books with money entered ahead, the same figures as a count day by day', () => {
  const r = rnd(8215), R = n => Math.floor(r() * n), saw = {promised: 0, interest: 0, onCard: 0, hidden: 0, paidAhead: 0, twice: 0, short: 0};
  for (let z = 0; z < 6000; z++) {
    const b = ahead(R, DAYS[z % DAYS.length]), T = b.today, mine = t => t.k === 'e' && t.d === T && t.w !== 'an' && !t.g, got = C.canSpend(b), a = byDay(b), m = byDay(b, mine), s0 = b.txs.filter(mine).reduce((s, t) => s + t.a, 0), why = `book ${z}: ${JSON.stringify(b)}`;
    let x = Infinity, most = Infinity; for (let i = 0; i <= a.h; i++) { x = Math.min(x, m.low[i] / (i + 1)); most = Math.min(most, a.low[i]); } const level = Math.max(0, Math.floor(x / 1000) * 1000), first = a.low.slice(0, a.h + 1).findIndex(v => v < 0);
    const want = {free: a.free, level, most: Math.max(0, most), rest: Math.max(0, Math.min(level - s0, Math.max(0, most))), short: first < 0 ? null : plus(T, first), end: plus(T, a.h), next: a.nextIn > 0 ? plus(T, a.nextIn) : null};
    A.deepEqual({free: got.free, level: got.level, most: got.most, rest: got.rest, short: got.short && got.short.d, end: got.end, next: got.next && got.next.d}, want, why);
    for (const t of b.txs) if (t.d > T) { if (t.k === 'x' && t.o > 0) { saw.promised++; if (t.w === 'an') saw.hidden++; if (b.cards.some(w => w.id === t.w)) saw.onCard++; } if (t.g && t.k === 'i') saw.interest++; if (t.k === 't' && b.cards.some(w => w.id === t.to)) saw.paidAhead++; } if (b.cards.some(w => b.txs.some(t => t.w === w.id && mine(t)) && b.txs.some(t => t.to === w.id && t.d >= T))) saw.twice++; if (got.short) saw.short++;
    /* what others promise, however much, changes nothing but the list of what is not counted */
    const far = C.canSpend({...b, txs: b.txs.filter(t => !(t.d > T && t.k === 'x' && t.o > 0 && t.w !== 'an')).filter(t => !(t.g && t.k === 'i' && t.d > T))}); if (!b.txs.some(t => t.d > T && t.w === 'an')) A.deepEqual([far.most, far.level, far.end], [got.most, got.level, got.end], why);
    /* never more than the days allow: most out today and nothing due is missed, one dong more and something is */
    if (got.most && !got.short) { const e = a => C.canSpend({...b, txs: [...b.txs, {id: 'q', k: 'e', c: 'an', w: 'nh', a, d: T}]}); A.equal(e(got.most).short, null, why); A.ok(e(got.most + 1).short, why); }
  }
  for (const k in saw) A.ok(saw[k] > 300, k + ' ' + saw[k]);
});
test('Dư Dả hôm nay 2.15.1: paying today\'s card purchase never changes the day\'s figure, and one dong more or less entered ahead never lifts a warning', () => {
  const r = rnd(8216), R = n => Math.floor(r() * n); let n = 0, m = 0;
  for (let z = 0; z < 3000; z++) {
    const b = ahead(R, DAYS[z % DAYS.length]), T = b.today; b.txs = b.txs.filter(t => !b.cards.some(w => w.id === t.to));
    for (const w of b.cards) { const s = b.txs.filter(t => t.w === w.id && t.k === 'e' && t.d <= T).reduce((v, t) => v + t.a, 0), today = b.txs.filter(t => t.w === w.id && t.k === 'e' && t.d === T).reduce((v, t) => v + t.a, 0), old = {id: 'o', k: 't', w: 'nh', to: w.id, a: s - today, d: plus(T, -1)}, base = s > today ? [...b.txs, old] : b.txs, now = C.canSpend({...b, txs: base}); if (!today) continue; n++; const p = C.canSpend({...b, txs: [...base, {id: 'p', k: 't', w: 'nh', to: w.id, a: today, d: T}]}); A.ok(p.end !== now.end || p.level === now.level, JSON.stringify(b)); }
    for (const d of b.debts) if (d.dir === 'borrow' && d.due > T && d.left > 1) { const q = a => C.canSpend({...b, txs: [...b.txs.filter(t => !(t.b === d.id && t.d > T)), {id: 'p', k: 'x', b: d.id, o: -1, w: 'nh', a, d: d.due}]}), a = q(d.left), c = q(d.left - 1); m++; A.deepEqual([a.most, a.level, a.end, a.short], [c.most, c.level, c.end, c.short]); }
  }
  A.ok(n > 500 && m > 500);
});
/* ---- 2.15.2: audit round 9, and entries made ahead within 62 days ---- */
const MC = {...V20, id: 'mc', n: 'MC', pd: 25}, Z = {...HID, id: 'an2', n: 'AN2'}, mv = (w, to, a, d, id = w + to + d) => ({id, k: 't', w, to, a, d}), inc = (a, d, w = 'nh') => ({id: 'i' + d + w, k: 'i', c: 'luong', w, a, d}), RF = (a, next, o = {}) => rec('i', a, next, {c: 'hoan', n: 'Hoàn tiền', w: 'vi', dd: +next.slice(8), ...o});
const V4 = ex(4e6, '2026-12-01', {w: 'vi'}), FX = l => ({wallets: [{...NH, o: 4e5}], debts: [{...LEND, a: 26e5, left: 0, ca: 100, cu: 'USD'}], txs: [x(-1, 26e5, '2026-12-20', '', 'x0'), x(1, 26e5, '2027-01-02', 'nh', 'x1'), {...ex(1e5, l), id: 'loss', g: 'x1', gd: 1}, ex(295e4, '2027-01-10')]});
const ROUND9 = [
  ['R9-01 promised money through two hidden wallets, all on one day, listed backwards', {wallets: [NH, Z, HID], debts: [LEND], txs: [mv('an2', 'nh', 5e6, '2027-01-05'), mv('an', 'an2', 5e6, '2027-01-05'), x(1, 5e6, '2027-01-05', 'an'), x(-1, 5e6, '2026-12-20', '', 'x0'), ex(4e6, '2027-01-10')]}, {most: 0, short: '2027-01-10', miss: 1e6, next: null}],
  ['R9-01 from a hidden wallet to a card: the card is still to be paid', {wallets: [NH, V20, HID], debts: [LEND], txs: [x(-1, 5e6, '2026-12-20', '', 'x0'), x(1, 5e6, '2027-01-05', 'an'), mv('an', 'vi', 4e6, '2027-01-06'), V4]}, {due: 4e6, most: 0, short: '2027-01-10', miss: 1e6}],
  ['R9-02 a loss on the exchange rate entered for later, the money is here', FX('2027-01-05'), {free: 3e6, most: 0, short: '2027-01-10', miss: 50000, due: 305e4}],
  ['R9-02 the whole collection is still ahead: neither the money nor its loss', {...FX('2027-01-05'), txs: FX('2027-01-05').txs.map(t => t.id === 'x1' ? {...t, d: '2027-01-05'} : t)}, {free: 4e5, most: 0, miss: 255e4, due: 295e4}],
  ['R9-03 three cards in a row, paid in full ahead: looked at up to the last card\'s own day', {wallets: [{...NH, o: 5e6}, V20, MC, {...MC, id: 'm3', n: 'M3', st: 21, pd: 1}], txs: [ex(4e6, '2026-12-28', {w: 'vi'}), mv('mc', 'vi', 4e6, '2027-01-05'), mv('m3', 'mc', 4e6, '2027-01-22'), mv('nh', 'm3', 4e6, '2027-01-25')]}, {most: 1e6, end: '2027-03-01', short: null}],
  ...[['2027-01-09', 3e6, null], ['2027-01-10', 0, true], ['2027-01-11', 0, false]].map(([d, most, tie]) => ['R9-04 a refund to the card on ' + d, {wallets: [NH, V20], txs: [V4, inc(4e6, d, 'vi')]}, {most, short: most ? null : '2027-01-10', tie: tie ?? undefined}]),
  ['R9-04 a refund each month to the card, its day past and not entered', {wallets: [NH, V20], txs: [V4], rec: [RF(4e6, '2027-01-01', {f: 'y'})]}, {most: 0, short: '2027-01-10', miss: 1e6, waits: 1}],
  ['R9-04 the refund of today, not entered yet: from tomorrow', {wallets: [NH, V20], txs: [V4], rec: [RF(4e6, '2027-01-02', {f: 'y'})]}, {most: 3e6, short: null, waits: 1}],
  ['R9-04 money borrowed ahead onto the card on the day it is due comes after the bill', {wallets: [NH, V20], debts: [{...OWE, due: '2027-02-20', left: 0}], txs: [V4, x(1, 4e6, '2027-01-10', 'vi')]}, {most: 0, short: '2027-01-10', miss: 1e6}],
  ...[[null, 124000], ['2027-01-02', 124000], ['2027-01-10', 124000], ['2027-01-12', 124000], ['2027-01-25', 124000]].map(([d, day]) => ['R9-05 bought today, more bought on 12/1, the first paid ' + d, {wallets: [{...NH, o: 31e5}, V10], txs: [ex(93000, '2027-01-02', {w: 'vi'}), ex(5e5, '2027-01-12', {w: 'vi'}), inc(1e7, '2027-01-26'), ...(d ? [pay(93000, d)] : [])]}, {day, rest: 31000, most: 3007000}]),
  ...[['2027-01-02', '2027-01-02'], ['2027-01-02', '2027-01-25'], ['2027-01-10', '2027-01-25'], ['2027-01-10', '2027-01-05']].map(([p, q]) => ['R9-06 another card pays today\'s purchase on ' + p + ', and is paid on ' + q, {wallets: [{...NH, o: 31e5}, V10, {...MC, st: 10}], txs: [ex(93000, '2027-01-02', {w: 'vi'}), mv('mc', 'vi', 93000, p), mv('nh', 'mc', 93000, q)]}, {day: 1e5, rest: 7000, most: 3007000}]),
  ['R9-06 three cards', {wallets: [{...NH, o: 31e5}, V10, {...MC, st: 10}, {...MC, st: 10, id: 'm3'}], txs: [ex(93000, '2027-01-02', {w: 'vi'}), mv('mc', 'vi', 93000, '2027-01-02'), mv('m3', 'mc', 93000, '2027-01-02'), mv('nh', 'm3', 93000, '2027-01-02')]}, {day: 1e5, rest: 7000, most: 3007000}],
  ['R9-06 the other card had a debt of its own: that one is paid first', {wallets: [{...NH, o: 31e5}, V10, {...MC, st: 10}], txs: [ex(31e4, '2026-12-20', {w: 'mc'}), ex(93000, '2027-01-02', {w: 'vi'}), mv('mc', 'vi', 93000, '2027-01-02'), mv('nh', 'mc', 31e4, '2027-01-02')]}, {day: 9e4, rest: 0, most: 2697000}],
  ...[['2027-02-01', '2027-02-01'], ['2027-02-16', '2027-02-16'], ['2027-03-05', '2027-03-05'], ['2027-03-06', null]].map(([d, end]) => ['an expense entered for ' + d, {txs: [ex(5e6, d)]}, end ? {most: 0, rest: 0, short: d, miss: 2e6, end} : {most: 3e6, rest: 96000, short: null, end: '2027-02-01'}]),
  ['an expense within the 62 days that the money covers lowers each day', {wallets: [{...NH, o: 56e5}], txs: [ex(1e6, '2027-02-16')]}, {most: 46e5, rest: 1e5, end: '2027-02-16'}], /* 4.600.000 / 46 */
  ['entered from its recurring item: once, and its day counts', {rec: [rec('e', 5e6, '2027-02-16', {id: 'rn'})], txs: [ex(5e6, '2027-02-16', {r: 'rn:2027-02-16', c: 'nha'})]}, {most: 0, short: '2027-02-16', miss: 2e6}],
  ['the recurring item alone does not make it look further', {rec: [rec('e', 5e6, '2027-02-16', {id: 'rn'})]}, {most: 3e6, end: '2027-02-01'}],
  ['money that only moves between own wallets does not either', {wallets: [NH, {id: 'tm', n: 'TM', t: 'cash', o: 0}], txs: [mv('nh', 'tm', 1e6, '2027-02-16')]}, {most: 3e6, end: '2027-02-01'}]
];
for (const [name, o, want] of ROUND9) test('Dư Dả hôm nay 2.15.2: ' + name, () => {
  const r = run('2027-01-02', o), got = {...r, short: r.short && r.short.d, miss: r.short?.a, tie: r.short?.tie, next: r.next && r.next.d, waits: r.wait.length}; A.deepEqual(Object.fromEntries(Object.keys(want).map(k => [k, got[k]])), want);
});
/* the books of `ahead`, with a second hidden wallet, cards that pay cards, refunds to a card, and losses on the exchange rate */
function chained(R, T) {
  const b = ahead(R, T), amt = n => (1 + R(n)) * 10000, near = (p, q) => plus(T, p + R(q - p + 1)); let n = 0; const add = t => (b.txs.push({id: 'c' + n++, c: 'an', ...t}), b.txs.at(-1)); b.wallets.push({id: 'an2', n: 'AN2', t: 'bank', o: amt(200), x: 1});
  for (const t of b.txs.filter(t => t.k === 'x' && t.o > 0 && t.d > T && t.w === 'an')) if (R(3)) { const a = R(2) ? t.a : amt(500), u = add({k: 't', w: 'an', to: 'an2', a, d: plus(t.d, R(3))}); if (R(4)) add({k: 't', w: 'an2', to: R(3) ? 'tm' : 'nh', a: R(2) ? a : amt(700), d: plus(u.d, R(3))}); }
  for (const w of b.cards) { if (!R(3)) add({k: 'i', c: 'hoan', w: w.id, a: amt(120), d: near(0, 50)}); if (!R(5)) b.rec.push({id: 'rf' + w.id, k: 'i', a: amt(60), c: 'hoan', w: w.id, n: 'Hoàn', f: 'm', next: near(-20, 40)}); } for (const r of b.rec) r.dd = +r.next.slice(8);
  if (b.cards.length === 2 && R(3)) { const [to, w] = R(2) ? b.cards : [...b.cards].reverse(); if (R(2)) add({k: 'e', w: to.id, a: amt(40), d: T}); const dues = b.txs.filter(t => t.w === to.id && t.k === 'e' && t.d <= T).map(t => cardDay(to, t.d)).concat(cardDay(to, T)), first = dues.some(d => d < T) ? T : dues.sort()[0]; const t = add({k: 't', w: w.id, to: to.id, a: R(2) ? Math.max(1e4, b.txs.filter(t => t.w === to.id && t.k === 'e' && t.d === T).reduce((v, t) => v + t.a, 0)) : amt(80), d: first <= T ? T : near(0, (ms(first) - ms(T)) / DAY - 1)}); if (R(3)) add({k: 't', w: 'nh', to: w.id, a: R(2) ? t.a : amt(90), d: near(0, 50)}); }
  for (const t of b.txs.filter(t => t.k === 'x' && t.o > 0 && t.d >= T && b.debts.some(d => d.id === t.b && d.dir === 'lend'))) if (!b.txs.some(g => g.g === t.id) && R(2)) add({k: 'e', w: 'nh', a: amt(20), d: near(0, 40), g: t.id});
  for (let i = R(3); i--;) add({k: 'e', w: 'nh', a: amt(150), d: near(31, 64)});
  return b;
}
test('Dư Dả hôm nay 2.15.2: 6.000 random books with hidden wallets and cards in a row, the same figures as a count note by note', () => {
  const r = rnd(9215), R = n => Math.floor(r() * n), saw = {twoHidden: 0, cardPaysCard: 0, followed: 0, refund: 0, loss: 0, far: 0, short: 0, fine: 0};
  for (let z = 0; z < 6000; z++) {
    const b = chained(R, DAYS[z % DAYS.length]), T = b.today, mine = t => t.k === 'e' && t.d === T && t.w !== 'an' && !t.g, got = C.canSpend(b), a = byDay(b), m = byDay(b, mine), s0 = b.txs.filter(mine).reduce((s, t) => s + t.a, 0), why = `book ${z}: ${JSON.stringify(b)}`, isCard = id => b.cards.some(w => w.id === id);
    let x = Infinity, most = Infinity; for (let i = 0; i <= a.h; i++) { x = Math.min(x, m.low[i] / (i + 1)); most = Math.min(most, a.low[i]); } const level = Math.max(0, Math.floor(x / 1000) * 1000), first = a.low.slice(0, a.h + 1).findIndex(v => v < 0);
    A.deepEqual({free: got.free, level: got.level, most: got.most, rest: got.rest, short: got.short && got.short.d, end: got.end, next: got.next && got.next.d}, {free: a.free, level, most: Math.max(0, most), rest: Math.max(0, Math.min(level - s0, Math.max(0, most))), short: first < 0 ? null : plus(T, first), end: plus(T, a.h), next: a.nextIn > 0 ? plus(T, a.nextIn) : null}, why);
    const any = f => b.txs.some(f); if (any(t => t.w === 'an2' && t.d > T)) saw.twoHidden++; if (any(t => t.k === 't' && isCard(t.w))) { saw.cardPaysCard++; if (any(t => t.k === 't' && isCard(t.w) && any(e => mine(e) && e.w === t.to))) saw.followed++; } if (any(t => t.k === 'i' && isCard(t.w) && t.d > T)) saw.refund++; if (any(t => t.k === 'e' && t.g && t.d > T)) saw.loss++; if (got.end > plus(T, 31)) saw.far++; got.short ? saw.short++ : saw.fine++;
    /* spending what is suggested, each day up to the last one looked at, never leaves a bill unpaid */
    if (z % 6 === 0 && !got.short && got.rest) { const l = []; for (let i = 0; plus(T, i) <= got.end; i++) l.push({id: 'q' + i, k: 'e', c: 'an', w: 'nh', a: i ? got.level : got.rest, d: plus(T, i)}); const q = C.canSpend({...b, txs: [...b.txs, ...l]}); A.ok(!q.short || q.short.d > got.end, why); }
  }
  for (const k in saw) A.ok(saw[k] > 300, k + ' ' + saw[k]);
});
