const test = require('node:test'), A = require('node:assert/strict'), C = require('../js/core.js');
test('dates: real days only, month ends clamp', () => {
  A.ok(C.okDate('2028-02-29')); A.ok(!C.okDate('2027-02-29')); A.ok(!C.okDate('2027-13-01')); A.ok(!C.okDate('1/2/2027'));
  A.equal(C.addM('2026-12', 1), '2027-01'); A.equal(C.onDay('2027-02', 31), '2027-02-28');
});
test('recurring: the 31st comes back after a short month', () => {
  let r = {f: 'm', next: '2027-01-31', dd: 31}; r = {...r, next: C.advance(r)}; A.equal(r.next, '2027-02-28'); A.equal(C.advance(r), '2027-03-31');
  A.equal(C.advance({f: 'w', next: '2026-12-30'}), '2027-01-06'); A.equal(C.advance({f: 'y', next: '2028-02-29', dd: 29}), '2029-02-28');
});
test('diffDocs turns one ledger into another through merge', () => {
  const a = {cfg: {wallets: {x: {n: 'a', o: 1}, y: {n: 'b'}}}, 't2026-01': {tx: {p: {a: 1}}}}, b = {cfg: {wallets: {x: {n: 'a', o: 2}}}, 't2026-02': {tx: {q: {a: 3}}}};
  const o = C.applyOps(a, C.diffDocs(a, b)); A.equal(o.cfg.wallets.x.o, 2); A.equal(o.cfg.wallets.y, null); A.equal(o['t2026-01'].tx, null); A.equal(o['t2026-02'].tx.q.a, 3); A.equal(C.countTx(o), 1);
});
test('clash: same field changed elsewhere, not other fields', () => {
  A.ok(C.clash({a: 5}, {a: 1, n: 'x'}, {a: 2, n: 'x'})); A.ok(!C.clash({a: 5}, {a: 1, n: 'x'}, {a: 1, n: 'y'})); A.ok(!C.clash({a: 2}, {a: 1}, {a: 2}));
  A.ok(C.clash(null, {a: 1}, {a: 2})); A.ok(!C.clash({a: 1}, null, null)); A.ok(C.clash({a: 5}, {a: 1}, null));
});
const V1 = {app: 'so-thu-chi', v: 1, at: '2026-12-31T00:00:00Z', docs: {cfg: {started: true, wallets: {tm: {n: 'Tiền mặt', t: 'cash', o: 5}}}, 't2026-12': {tx: {a1: {k: 'e', a: 1000, c: 'an', w: 'tm', d: '2026-12-01'}, gone: null}}}};
test('backup: version 1 file is read', () => { const b = C.readBackup(JSON.stringify(V1)); A.equal(b.n, 1); A.equal(b.v, 1); A.equal(b.wallets, 1); });
test('backup: round trip keeps every document', () => { const b = C.readBackup(C.makeBackup(V1.docs, 'x')); A.deepEqual(b.docs, V1.docs); A.equal(b.v, 2); });
test('backup: broken files are refused', () => {
  const bad = f => A.throws(() => C.readBackup(typeof f === 'string' ? f : JSON.stringify(f)));
  bad('{'); bad('null'); bad({a: 1}); bad({...V1, app: 'khac'}); bad({...V1, docs: []}); bad({...V1, docs: {'t2026-13': {}}}); bad({...V1, docs: {cfg: {wallets: []}}}); bad({...V1, docs: {cfg: {wallets: {a: {t: 'cash', o: '5'}}}}});
  bad({...V1, n: 9}); bad({...V1, schema: 99}); bad({...V1, docs: {}}); bad('{"app":"so-thu-chi","docs":{"t2026-01":{"tx":{"__proto__":{"a":1}}}}}');
});
test('health: finds problems and changes nothing', () => {
  const docs = {'t2026-12': {tx: {ok: {k: 'e', a: 1, c: 'an', w: 'tm', d: '2026-12-01'}, same: {k: 'e', a: 1, c: 'an', w: 'tm', d: '2026-12-01'}, nocat: {k: 'e', a: 2, w: 'tm', d: '2026-12-02'}, nowal: {k: 'i', a: 3, c: 'luong', w: 'zz', d: '2026-12-02'}, neg: {k: 'e', a: -5, c: 'an', w: 'tm', d: '2026-12-02'}, str: {k: 'e', a: '5', c: 'an', w: 'tm', d: '2026-12-02'}, date: {k: 'e', a: 5, d: '2026-02-31'}, loan: {k: 'x', a: 5, o: 1, w: 'tm', b: 'no', d: '2026-12-02'}, fut: {k: 'e', a: 9, c: 'an', w: 'tm', d: '2026-12-30'}, r1: {k: 'e', a: 7, c: 'an', w: 'tm', d: '2026-12-03', r: 'x:1'}, r2: {k: 'e', a: 8, c: 'an', w: 'tm', d: '2026-12-04', r: 'x:1'}}}}, was = JSON.stringify(docs);
  const h = C.health(docs, {cats: {an: {k: 'e'}, luong: {k: 'i'}}, wallets: {tm: {}}, debts: {}, today: '2026-12-05'}), by = id => h.list.filter(x => x.id === id).map(x => x.kind).join();
  A.equal(h.n, 11); A.equal(by('ok'), ''); A.equal(by('same'), 'dup'); A.equal(by('nocat'), 'cat'); A.equal(by('nowal'), 'wal'); A.equal(by('neg'), 'bad'); A.equal(by('str'), 'bad'); A.equal(by('date'), 'bad'); A.equal(by('loan'), 'debt'); A.equal(by('fut'), 'date'); A.equal(by('r2'), 'dup'); A.equal(JSON.stringify(docs), was);
});
const W = [{id: 'nh', t: 'bank', o: 1000}, {id: 'qt', t: 'saving', o: 500}, {id: 'the', t: 'credit', o: -300, n: 'Thẻ', lim: 1000, st: 10, pd: 25}, {id: 'an', t: 'cash', o: 99, x: true}];
test('worth: net = wallets + lent - owed; free, saved and card debt apart', () => { A.deepEqual(C.worth(W, C.balances(W, [], null), 200, 50), {wallets: 1200, free: 1000, saved: 500, card: 300, net: 1350}); A.equal(C.keepRate({i: 0, e: 5}), null); A.equal(C.keepRate({i: 100, e: 25}), .75); });
test('card: statement, due day, later spending waits for the next one, payments count', () => {
  const tx = [{k: 'e', a: 100, w: 'the', d: '2026-12-05'}, {k: 'e', a: 50, w: 'the', d: '2026-12-12'}, {k: 't', a: 150, w: 'nh', to: 'the', d: '2026-12-13'}], c = C.card(W[2], tx, '2026-12-15');
  A.deepEqual([c.debt, c.left, c.stmt, c.due, c.bill], [300, 700, '2026-12-10', '2026-12-25', 250]);
  A.equal(C.card(W[2], [], '2026-12-05').stmt, '2026-11-10'); A.equal(C.card({...W[2], st: 25, pd: 10}, [], '2026-12-28').due, '2027-01-10'); A.equal(C.card({...W[2], st: 31, pd: 15}, [], '2027-03-01').stmt, '2027-02-28');
  A.equal(C.card(W[2], [{k: 't', a: 900, w: 'nh', to: 'the', d: '2026-12-13'}], '2026-12-15').debt, 0);
});
test('forecast: recurring, debts, card bill, late items today, paused left out', () => {
  const f = C.forecast({today: '2026-12-15', n: 60, start: 1000, wallets: W, txs: [{k: 'e', a: 10, w: 'nh', d: '2026-12-20'}, {k: 'e', a: 7, w: 'the', d: '2026-12-20'}, {k: 't', a: 20, w: 'nh', to: 'qt', d: '2026-12-21'}], rec: [{k: 'i', a: 500, f: 'm', next: '2027-01-05', dd: 5, n: 'L'}, {k: 'e', a: 1200, f: 'm', next: '2026-12-10', dd: 10, n: 'N'}, {k: 'e', a: 9999, f: 'm', next: '2026-12-16', off: true, n: 'x'}], debts: [{dir: 'lend', left: 100, due: '2027-01-01', who: 'a'}, {dir: 'borrow', left: 40, who: 'b'}], cards: [{n: 'T', bill: 30, due: '2026-12-25'}]});
  /* 1000 -1200(late) -10 -20 -30 +100 +500 -1200 +500 -1200 */ A.equal(f.end, 1000 - 1200 - 10 - 20 - 30 + 100 + 500 - 1200 + 500 - 1200); A.equal(f.line.length, 61); A.equal(f.line[0], -200); A.ok(f.ev[0].late); A.equal(f.low.v, Math.min(...f.line)); A.equal(f.cin - f.cout + 1000, f.end);
});
test('closing: drift is seen for totals, balances and hidden edits', () => {
  const tx = [{id: 'a', k: 'e', a: 100, c: 'an', w: 'nh', d: '2026-12-05'}, {id: 'b', k: 'i', a: 300, c: 'l', w: 'nh', d: '2026-12-06'}], c = C.closing(W, tx, '2026-12-01', '2026-12-31'), s = {from: c.from, upto: c.upto, i: c.i, e: c.e, sig: c.sig, w: {nh: {n: 'NH', b: c.bal.nh}}};
  A.deepEqual([c.i, c.e, c.bal.nh], [300, 100, 1200]); A.deepEqual(C.drift(s, W, tx), []); A.deepEqual(C.drift(s, W, [{...tx[0], c: 'cf'}, tx[1]]), ['Nội dung giao dịch']); A.deepEqual(C.drift(s, W, [tx[1]]), ['Tổng chi', 'Số dư NH']); A.deepEqual(C.drift(s, W, [...tx, {id: 'n', k: 'e', a: 1, w: 'nh', d: '2027-01-01'}]), []);
});
test('csv: separators, quotes, BOM, money and dates', () => {
  A.deepEqual(C.readCsv('\uFEFFa;b\r\n"x;1";"y ""z"""\r\n\r\n').map(x => x.r), [['a', 'b'], ['x;1', 'y "z"']]); A.deepEqual(C.readCsv('sep=,\na,b\n1,2').map(x => x.r), [['a', 'b'], ['1', '2']]);
  for (const s of ['1.250.000', '1,250,000', '1250000', '1.250.000,00', '1250000.00', '1.250.000 đ']) A.equal(C.csvMoney(s), 1250000, s); for (const s of ['', '-5', '1.25', '12,5', '1.2.3', 'abc', '0', '1e5']) A.equal(C.csvMoney(s), null, s);
  A.equal(C.csvDate('1/2/2027'), '2027-02-01'); A.equal(C.csvDate('2027-02-01'), '2027-02-01'); A.equal(C.csvDate('31/2/2027'), null); A.equal(C.csvDate('1/2/27'), null);
});
test('csv: checks each row and marks likely repeats', () => {
  const c = {today: '2026-12-15', cats: [{id: 'an', n: 'Ăn uống', k: 'e'}, {id: 'l', n: 'Lương', k: 'i'}], wallets: [{id: 'tm', n: 'Tiền mặt'}, {id: 'nh', n: 'Ngân hàng'}], txs: [{d: '2026-12-01', k: 'e', a: 45000, w: 'tm'}]}, p = C.planCsv(C.TEMPLATE, c);
  A.deepEqual(p.map(x => [x.err, x.dup]), [['', true], ['', false], ['', false]]); A.deepEqual(p[2].t, {k: 't', d: '2026-12-06', a: 2000000, n: 'Rút tiền', w: 'nh', to: 'tm'});
  const q = C.planCsv('Ngày,Loại,Danh mục,Ví,Số tiền\n1/12/2026,Chi,Lạ,Tiền mặt,5000\n32/12/2026,Chi,ăn uống,Ví ma,x\n2/12/2026,Thu,Ăn uống,Tiền mặt,1\n2/12/2026,Cho vay,,Tiền mặt,1\n3/12/2026,chi,an uong,tien mat,9\n3/12/2026,chi,an uong,tien mat,9', c);
  A.match(q[0].err, /danh mục "Lạ"/); A.match(q[1].err, /Ngày sai.*Số tiền sai.*ví "Ví ma"/); A.match(q[2].err, /danh mục/); A.match(q[3].err, /Vay nợ/); A.equal(q[4].err, ''); A.ok(!q[4].dup && q[5].dup); A.throws(() => C.planCsv('a,b\n1,2', c), /Thiếu cột/);
});
test('insights: only what the numbers show', () => {
  const base = {now: [], prev: [], same: 'cùng kỳ tháng trước', name: x => x, limits: {}, dueSoon: 0}; A.deepEqual(C.insights(base), []);
  const e = (c, a) => ({k: 'e', c, a}), l = C.insights({...base, now: [e('an', 560000), e('mua', 850000), {k: 'i', c: 'l', a: 110}], prev: [e('an', 500000), {k: 'i', c: 'l', a: 100}], limits: {mua: 1000000}, dueSoon: 2, last: {i: 100, e: 80}, last2: {i: 100, e: 50}}).map(x => x.text).join('\n');
  A.match(l, /mua đã dùng 85%/); A.match(l, /Chi an tăng 12%/); A.match(l, /Thu nhập tăng 10%/); A.match(l, /2 khoản đến hạn/); A.match(l, /giữ lại 20%.*thấp hơn mức 50%/);
});
