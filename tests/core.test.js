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
