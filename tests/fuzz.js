/* Random loan ledgers, written through the app's own save functions and compared with a day-by-day count kept here on its own.
   node tests/fuzz.js [ledgers] [seed]. Nothing is left out: every attempt is either accepted or refused, and both are checked. */
const {ROOT, serve, chromium} = require('./lib');
const N = +process.argv[2] || 3000, SEED = +process.argv[3] || 20270102, LANES = 4;
const HOOK = '\nwindow.__t = {S, L, saveTx, dropTx, editTx, commit, change, setF, derive, interestOf, dueKey, debt, fore: () => Core.forecast, D: () => D, pop};';
/* runs in the page */
function play({from, to, seed}) {
  const X = window.__t, C = Core, DAY = 864e5, out = {ledgers: 0, tries: 0, ok: 0, refused: 0, compared: 0, same: 0, wrong: [], why: {}, kinds: {}}, J = JSON.stringify;
  const clean = o => { if (!o || typeof o !== 'object') return o; const r = {}; for (const k of Object.keys(o).sort()) { const v = clean(o[k]); if (v !== null && v !== undefined && !(typeof v === 'object' && !Object.keys(v).length)) r[k] = v; } return r; };
  for (let z = from; z < to; z++) {
    let s = seed + z * 7919; const R = n => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; }, pick = l => l[R(l.length)];
    let off = 0; const bad = (what, o) => { off = 1; if (out.wrong.length < 12) out.wrong.push({z, what, ...o}); else out.more = (out.more || 0) + 1; };
    const T = C.addD('2026-12-10', R(50)), at = d => Date.parse(d + 'T05:00:00Z'); let now = at(T);
    const tick = () => { window.__now = ++now; };
    tick(); X.S.sheets = []; X.S.toast = null; X.L.docs = {cfg: {started: true, wallets: {nh: {n: 'NH', t: 'bank', o: 1e9, s: 1}, tm: {n: 'TM', t: 'cash', o: 5e8, s: 2}}}}; X.L.raw = J(X.L.docs); localStorage.setItem('sotc-may', X.L.raw); X.change();
    /* the count kept here: g = debts {dir, who, cu, due, lent, paid}. own, ownW: the day and wallet the interest was given by hand */
    let g = [], seq = 0, next = [], hot = 0;
    /* one ledger in three is about one person's dollars, lent at several rates and paid back in parts: there every date decides what a repayment takes off */
    const usd = z % 3 === 1, way = z % 2 ? 'lend' : 'borrow'; out.ledgers++;
    const sum = (l, d, f) => l.reduce((a, t) => a + (t.d <= d ? t[f] : 0), 0), F = x => x.cu ? 'ca' : 'a', owe = (x, d, f = F(x)) => sum(x.lent, d, f) - sum(x.paid, d, f), END = '2099-01-01', eps = x => x.cu ? .004 : 0;
    const covered = x => x.paid.every(p => owe(x, p.d) >= -eps(x)), sign = x => x.dir === 'borrow' ? 1 : -1;
    const copy = () => g.map(x => ({...x, lent: x.lent.map(t => ({...t})), paid: x.paid.map(t => ({...t}))}));
    const ids = () => new Set(Object.values(X.L.docs).flatMap(d => Object.keys(d.tx || {}).filter(k => d.tx[k])));
    const find = id => X.D().tx.find(t => t.id === id);
    /* What each repayment in a foreign currency takes off the debt in dong, worked out here from what was typed: day, foreign amount, dong lent. In whole cents, walked day by day, never read from the app.
       The rest of the money that moved is gain or loss in the rate. */
    const rework = () => { for (const x of g) if (x.cu) {
      let c = 0, v = 0; const ds = [...new Set([...x.lent, ...x.paid].map(t => t.d))].sort(), cents = t => Math.round(t.ca * 100);
      for (const d of ds) { for (const t of x.lent) if (t.d === d) { c += cents(t); v += t.a; } for (const t of x.paid) if (t.d === d) { const all = cents(t) >= c; t.a = all ? v : Math.max(1, Math.round(v * cents(t) / c)); v -= t.a; c -= cents(t); } }
    } };
    const split = () => { for (const x of g) for (const t of x.paid) { const q = find(t.key), l = X.interestOf(q), got = l.reduce((s, y) => s + ((y.k === 'i') === (x.dir === 'lend') ? y.a : -y.a), 0); if (t.money === t.a) { t.own = ''; t.ownW = null; } /* no difference left, so nothing that could have a day of its own */ if (q.a !== t.a || got !== t.money - t.a || l.length > 1 || l.some(y => y.d !== (t.own || t.d) || (y.w || '') !== (t.ownW ?? (t.w || '')))) bad('principal or difference', {want: [t.a, t.money - t.a], got: [q.a, got], n: l.length, g: J(g)}); } };
    /* one attempt: what the app does must be what is expected, and a refusal must leave everything as it was */
    const attempt = (name, want, go) => {
      tick(); out.tries++; const was = X.L.raw, had = ids(), f0 = X.S.sheets.at(-1)?.f; X.S.toast = null; go(); const ok = !X.S.sheets.length, err = X.S.sheets.at(-1)?.f.err;
      out.kinds[name + (ok ? ' +' : ' -')] = (out.kinds[name + (ok ? ' +' : ' -')] || 0) + 1;
      if (ok !== !!want) { bad(name, {want, err}); return ok ? 'x' : null; }
      if (!ok) { out.refused++; const k = (err || '').replace(/[\d.,/]+/g, '#').slice(0, 60); out.why[k] = (out.why[k] || 0) + 1; const f1 = X.S.sheets.at(-1).f; if (X.L.raw !== was) bad(name + ': refused but written'); if (!err) bad('no reason given'); if (f0 && ['a', 'd', 'who', 'due', 'w', 'n'].some(k => f0[k] !== f1[k])) bad('typed text lost'); return null; }
      out.ok++; return {was, fresh: [...ids()].filter(i => !had.has(i))};
    };
    const close = () => { X.S.sheets = []; };
    const back = (r, keep) => { /* undo, one time in six */
      if (R(6)) return; const u = X.S.toast?.undo; if (!u) return bad('no undo'); tick(); if (!X.commit(u)) return bad('undo refused'); if (J(clean(X.L.docs)) !== J(clean(JSON.parse(r.was)))) bad('undo differs', {name: X.S.toast?.msg || r.name, a: J(clean(JSON.parse(r.was))), b: J(clean(X.L.docs))}); g = keep; out.kinds.undo = (out.kinds.undo || 0) + 1;
    };
    const day = (a, b) => C.addD(T, a + R(b - a + 1)), lend = () => {
      const cu = R(4) && !usd ? '' : 'USD', cr = cu ? 24000 + R(3000) : 0, ca = cu ? (1 + R(40000)) / 100 : 0, a = cu ? Math.round(ca * cr) : (1 + R(5000)) * 1000, d = day(-60, 40), due = R(4) ? day(-20, 60) : '', dir0 = pick(['lend', 'borrow']), who0 = pick(['An', 'Bình']), dir = usd ? way : dir0, who = usd && R(8) ? 'An' : who0, w = pick(['nh', 'nh', 'tm', '']);
      let sep = R(7) ? 0 : 1, due1 = due, okd = '', yes = null; const mk = () => { X.S.sheets = [{t: 'tx', f: {k: 'x', m: dir, who, a, q: undefined, cu, ca, cr, w, d, due: due1, sep, okd, n: '', b: '', c: ''}}]; };
      for (let i = 0; i < 4; i++) {
        const o = sep ? null : g.find(x => x.dir === dir && x.who === who && x.cu === cu && owe(x, END) > eps(x) && owe(x, END, 'a') > 0), wrongDay = due1 && due1 < d, clash = o && (due1 && due1 !== o.due ? !(yes && yes.x === o && yes.was === o.due && yes.to === due1) : o.due && !due1 && o.due < d), want = !wrongDay && !clash, keep = copy(); mk();
        const r = attempt('loan', want, X.saveTx); if (r === 'x') return;
        if (r) { /* a dollar loan written before a repayment changes the average, so a difference entry may come with it */ const own = r.fresh.map(find).filter(t => t.k === 'x'), key = own[0]?.id; if (own.length !== 1 || (!cu && r.fresh.length !== 1)) bad('loan without an entry of its own'); let x = o; if (!x) g.push(x = {dir, who, cu, due: due1, lent: [], paid: []}); if (due1) x.due = due1; x.lent.push({d, a, ca, key, w}); return back(r, keep); }
        close(); if (wrongDay) due1 = R(2) ? '' : C.addD(d, R(30)); else if (due1 && !(yes && yes.x === o) && R(2)) {
          /* a yes given to this debt, or one in four times to another person's or another day's: that one must not count */
          const other = g.find(y => y !== o && owe(y, END) > eps(y)), x = R(4) || !other ? o : other, to = R(6) ? due1 : C.addD(due1, 1), id = find(x.lent[0].key)?.b; if (o.lent.every(t => t.d <= due1)) yes = {x, was: x.due, to}; okd = X.dueKey(X.debt(id), to);
        } else sep = 1;
      }
    };
    const repay = () => {
      const l = X.D().debts.filter(d => d.left), d0 = pick(l); if (!d0) return; const x = g.find(x => x.lent.some(t => X.D().tx.find(y => y.id === t.key)?.b === d0.id)); if (!x) return bad('debt not known here');
      const f = F(x), left = owe(x, END), d = day(-60, 45), w = pick(['nh', 'nh', 'tm', '']), v = Math.max(x.cu ? .01 : 1, left * (R(3) ? R(100) / 100 : 1 + R(30) / 100)), amt = x.cu ? Math.round(v * 100) / 100 : Math.round(v), cr = x.cu ? 24000 + R(3000) : 0, a = x.cu ? Math.round(amt * cr) : amt, p = Math.min(amt, left);
      const want = covered({...x, paid: [...x.paid, {d, [f]: p}]}), keep = copy(); X.S.sheets = [{t: 'tx', f: {k: 'x', m: x.dir === 'lend' ? 'collect' : 'repay', b: d0.id, a, cu: x.cu, ca: x.cu ? amt : 0, cr, w, d, n: '', c: '', who: '', due: ''}}];
      const r = attempt('repay', want, X.saveTx); if (r === 'x') return; if (!r) return close();
      const t = r.fresh.map(find).find(t => t.k === 'x'); x.paid.push({d, a: p, ca: x.cu ? p : 0, key: t.id, w, money: a}); back(r, keep);
    };
    const all = () => g.flatMap(x => [...x.lent.map(t => [x, t, 0]), ...x.paid.map(t => [x, t, 1])]);
    const edit = () => {
      /* what was just given a day of its own is changed again soon: two days that came to be the same are where R6-02 was lost */ const e = (hot || R(3)) && all().find(([, q]) => q.hot) || pick(all()); if (!e) return; const [x, t, pay] = e, d = t.own && t.own !== t.d && R(3) ? t.own : R(4) ? day(-60, 45) : t.d, /* often onto the very day the interest has */ w = t.ownW != null && t.ownW !== (t.w || '') && R(3) ? t.ownW : R(3) ? t.w || '' : pick(['nh', 'tm', '']), a = x.cu || R(2) ? t.a : Math.max(1, Math.round(t.a * (20 + R(160)) / 100)), y = {...x, lent: x.lent.map(q => q === t ? {...q, d, a} : q), paid: x.paid.map(q => q === t ? {...q, d, a} : q)};
      const want = covered(y) && owe(y, END) >= -eps(x) && !(!pay && d !== t.d && x.due && d > x.due), keep = copy(); X.editTx(find(t.key)); X.setF({d, a, w}); const r = attempt(pay ? 'edit repayment' : 'edit loan', want, X.saveTx); if (r === 'x') return; if (!r) return close();
      if (t.own && t.own === t.d && d !== t.d) out.kinds['moved on from the same day'] = (out.kinds['moved on from the same day'] || 0) + 1; if (pay && !x.cu) t.money += a - t.a; if (t.ownW != null && t.ownW === (t.w || '') && w !== (t.w || '')) out.kinds['moved on from the same wallet'] = (out.kinds['moved on from the same wallet'] || 0) + 1; t.d = d; t.a = a; t.w = w; back(r, keep);
    };
    /* the person gives the interest, or the difference in the rate, a day of its own; the repayment's own day means going along again */
    const apart = () => {
      const l = g.flatMap(x => x.paid).filter(t => X.interestOf(find(t.key)).length), t = pick(l); if (!t) return; const y = X.interestOf(find(t.key))[0], k = R(3), d = k === 1 ? y.d : R(5) ? day(-60, 45) : t.d, w = k ? pick(['nh', 'tm']) : y.w || '', keep = copy(); X.editTx(y); X.setF({d, w}); const r = attempt('edit interest', 1, X.saveTx); if (r === 'x') return; if (!r) return close();
      if (w !== (y.w || '')) { t.ownW = w === (t.w || '') ? null : w; for (const [, q] of all()) q.hot = 0; t.hot = 1; next = [edit2, edit2, edit2]; } if (d !== y.d) { t.own = d === t.d ? '' : d; for (const [, q] of all()) q.hot = 0; t.hot = 1; next = [edit2, edit2, edit2]; } back(r, keep);
    };
    const edit2 = () => { hot = 1; edit(); hot = 0; };
    const drop = () => {
      const e = pick(all()); if (!e) return; const [x, t, pay] = e, y = pay ? null : {...x, lent: x.lent.filter(q => q !== t)}, want = pay || (covered(y) && (!x.cu || !x.paid.length) && owe(y, END) >= -eps(x)), keep = copy(); X.editTx(find(t.key)); const r = attempt(pay ? 'delete repayment' : 'delete loan', want, X.dropTx); if (r === 'x') return; if (!r) return close();
      x[pay ? 'paid' : 'lent'] = x[pay ? 'paid' : 'lent'].filter(q => q !== t); g = g.filter(q => q.lent.length); back(r, keep);
    };
    for (let i = 0, n = (usd ? 8 : 4) + R(7); (i < n || next.length) && !off; i++) (next.length ? next.shift() : i < 2 ? lend : pick([lend, lend, repay, repay, repay, edit, edit, drop, apart, apart]))(), off || (rework(), split());
    /* compare on several days, without touching the ledger: what is owed, the wallet, net worth, and the forecast to one fixed day */
    const H = C.addD(T, 75), raw = X.L.raw;
    for (const k of [0, 1, 9, 23, 41]) {
      const t = C.addD(T, k); window.__now = at(t) + 9; X.derive(); const D = X.D(), side = dir => g.filter(x => x.dir === dir).reduce((a, x) => a + Math.max(0, owe(x, t, 'a')), 0), rows = g.flatMap(x => [...x.lent.map(t => [t.d, t.w, t.a * sign(x)]), ...x.paid.flatMap(t => [[t.d, t.w, -t.a * sign(x)], [t.own || t.d, t.ownW ?? t.w, -(t.money - t.a) * sign(x)]])]), purse = (w, d) => (w === 'nh' ? 1e9 : 5e8) + rows.reduce((a, r) => a + (r[1] === w && r[0] <= d ? r[2] : 0), 0), cash = d => purse('nh', d) + purse('tm', d);
      let end = cash(H);
      for (const x of g) if (x.due) { const by = x.due < t ? t : x.due, later = x.paid.filter(p => p.d > by && (x.dir === 'lend' || p.w)).reduce((a, p) => a + p.a, 0), open = Math.max(0, owe(x, by, 'a')), other = x.dir === 'lend' ? later : Math.min(open, later); end -= Math.max(0, open - other) * sign(x); }
      const f = C.forecast({today: t, n: C.days(t, H), start: D.worth.free, wallets: D.wal, txs: D.tx, rec: [], debts: D.debts, cards: []}).end;
      const own = dir => D.debts.reduce((a, d) => a + (d.dir === dir ? d.own : 0), 0), ref = {lend: side('lend'), borrow: side('borrow'), nh: purse('nh', t), tm: purse('tm', t), net: cash(t) + side('lend') - side('borrow'), end}, got = {lend: own('lend'), borrow: own('borrow'), nh: D.bal.nh, tm: D.bal.tm, net: D.worth.net, end: f};
      const left = g.filter(x => x.cu).reduce((a, x) => a + Math.max(0, owe(x, t)), 0), usd1 = D.debts.reduce((a, d) => a + (d.cu ? d.cn : 0), 0);
      out.compared++; if (J(ref) === J(got) && Math.abs(left - usd1) < .006) out.same++; else bad('differs', {t, T, ref, got, left, usd1, g: J(g)});
      if (X.D().debts.some(d => d.loose)) bad('a part with no due day was made', {g: J(g)});
    }
    if (X.L.raw !== raw) bad('looking changed the ledger'); if (J(C.readBackup(C.makeBackup(X.L.docs, 'x')).docs) !== J(X.L.docs)) bad('backup differs');
    if (C.health(X.L.docs, {cats: {}, wallets: {nh: 1, tm: 1}, debts: Object.fromEntries(X.D().debts.map(d => [d.id, d])), today: T}).list.some(x => x.kind === 'debt' || x.kind === 'bad')) bad('data check complains');
    /* the same loans in any order give the same book */
    if (z % 3 === 0) {
      const dir = pick(['lend', 'borrow']), due = C.addD(T, 50), l = Array.from({length: 3 + R(3)}, () => ({a: (1 + R(900)) * 1000, d: day(-60, 49), w: pick(['nh', ''])})), sets = [l, [...l].sort((a, b) => a.d < b.d ? 1 : -1), [...l].sort((a, b) => a.d < b.d ? -1 : 1)].map(l => {
        window.__now = at(T); X.S.sheets = []; X.L.docs = {cfg: {started: true, wallets: {nh: {n: 'NH', t: 'bank', o: 1e9, s: 1}}}}; X.L.raw = J(X.L.docs); localStorage.setItem('sotc-may', X.L.raw); X.change(); now = at(T);
        for (const x of l) { tick(); X.S.sheets = [{t: 'tx', f: {k: 'x', m: dir, who: 'An', a: x.a, cu: '', ca: 0, cr: 0, w: x.w, d: x.d, due, n: '', b: '', c: ''}}]; X.saveTx(); if (X.S.sheets.length) bad('order: refused', {err: X.S.sheets.at(-1).f.err}); }
        return J([0, 5, 20, 49].map(k => { const t = C.addD(T, k); window.__now = at(t); X.derive(); const D = X.D(); return [D.debts.map(d => [d.own, d.left, d.need]), D.worth.net, C.forecast({today: t, n: 60 - k, start: D.worth.free, wallets: D.wal, txs: D.tx, rec: [], debts: D.debts, cards: []}).end]; }));
      });
      out.orders = (out.orders || 0) + 1; if (new Set(sets).size > 1) bad('order matters', {sets});
    }
  }
  return out;
}
(async () => {
  const s = await serve({'/app/': ROOT}, {'app.js': t => t + HOOK}), b = await chromium.launch(), t0 = Date.now();
  const parts = await Promise.all(Array.from({length: LANES}, async (_, i) => {
    const c = await b.newContext({timezoneId: 'Asia/Ho_Chi_Minh', serviceWorkers: 'block'}), p = await c.newPage(); p.on('pageerror', e => { console.log('PAGE', e.message); process.exitCode = 1; });
    await p.addInitScript(() => { const D0 = Date; window.__now = D0.parse('2026-12-15T05:00:00Z'); window.Date = class extends D0 { constructor(...a) { a.length ? super(...a) : super(window.__now); } static now() { return window.__now; } }; localStorage.setItem('sotc-may', JSON.stringify({cfg: {started: true, wallets: {nh: {n: 'NH', t: 'bank', o: 1, s: 1}}}})); });
    await p.goto(s.url + '/app/'); await p.waitForSelector('.nb'); await p.waitForTimeout(500);
    const a = Math.floor(N * i / LANES), z = Math.floor(N * (i + 1) / LANES), r = []; for (let k = a; k < z; k += 50) r.push(await p.evaluate(play, {from: k, to: Math.min(z, k + 50), seed: SEED})); return r;
  }));
  const o = parts.flat().reduce((m, x) => { for (const k of ['ledgers', 'tries', 'ok', 'refused', 'compared', 'same', 'orders']) m[k] = (m[k] || 0) + (x[k] || 0); m.wrong.push(...x.wrong); m.more = (m.more || 0) + (x.more || 0); for (const q of ['why', 'kinds']) for (const k in x[q]) m[q][k] = (m[q][k] || 0) + x[q][k]; return m; }, {wrong: [], why: {}, kinds: {}});
  console.log(JSON.stringify({seed: SEED, ledgers: o.ledgers, tries: o.tries, accepted: o.ok, refused: o.refused, daysCompared: o.compared, daysSame: o.same, orderSets: o.orders, wrong: o.wrong.length + o.more})); console.log('kinds', o.kinds); console.log('reasons', o.why);
  for (const w of o.wrong.slice(0, 5)) console.log('WRONG', JSON.stringify(w).slice(0, 1500)); await b.close(); s.stop(); console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`); if (o.wrong.length || o.ledgers !== N) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(2); });
