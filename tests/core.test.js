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
test('worth: net = wallets + lent - owed; free, saved and card debt apart', () => { A.deepEqual(C.worth(W, C.balances(W, [], null), 200, 50), {wallets: 1200, free: 1000, saved: 500, card: 300, other: 0, net: 1350}); A.equal(C.keepRate({i: 0, e: 5}), null); A.equal(C.keepRate({i: 100, e: 25}), .75); });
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
const amt = s => C.readAmounts(s).map(x => x.v);
test('quick: amounts', () => {
  for (const [s, v] of [['cà phê 35k', 35000], ['35k cà phê', 35000], ['xăng 50 nghìn', 50000], ['cơm 45 ngàn đồng', 45000], ['Cà phê 35.000 đ', 35000], ['Cà phê 35,000', 35000], ['cơm 35.000đ', 35000], ['tv 1tr2', 1200000], ['1tr250', 1250000], ['tủ 1,5tr', 1500000], ['2 triệu rưỡi', 2500000], ['nhà 1.5 tỷ', 1500000000], ['lương 15000000', 15000000], ['ghế 1.250k', 1250000], ['vé 120.5k', 120500], ['lì xì tết 2026 500k', 500000], ['15.000.000', 15000000]]) A.deepEqual(amt(s), [v], s);
  for (const s of ['mua 2 vé', 'tết 2026', 'iphone 15', 'chạy 5km', 'gọi 0901234567', '3 kg cam', 'phòng 1204', 'wifi 4g', '4K8', 'ngày 12/12/2026', '1.2.3', '12.34']) A.deepEqual(amt(s), [], s);
  A.deepEqual(amt('cơm 35k nước 10k'), [35000, 10000]);
});
const QC = [{id: 'an', n: 'Ăn uống', k: 'e'}, {id: 'cho', n: 'Đi chợ', k: 'e'}, {id: 'cf', n: 'Cà phê', k: 'e'}, {id: 'xe', n: 'Đi lại', k: 'e'}, {id: 'khoe', n: 'Sức khỏe', k: 'e'}, {id: 'khac', n: 'Chi khác', k: 'e'}, {id: 'gd', n: 'Gia đình', k: 'e'}, {id: 'u1', n: 'Cây cảnh', k: 'e'}, {id: 'nuoi', n: 'Nhậu', k: 'e', x: true}, {id: 'luong', n: 'Lương', k: 'i'}];
const Q = (s, o = {}) => C.readQuick(s, {cats: QC, wallets: [{id: 'mm', n: 'MoMo', t: 'app'}, {id: 'tm', n: 'Tiền mặt', t: 'cash'}], txs: [], today: '2026-12-15', k: 'e', ...o});
test('quick: category, day, wallet and note', () => {
  A.deepEqual(Q('cà phê 35k'), {many: false, a: 35000, n: 'cà phê', c: 'cf', k: 'e'}); A.deepEqual(Q('ca phe 35k hom qua bang momo'), {many: false, a: 35000, d: '2026-12-14', n: 'ca phe bang momo', w: 'mm', c: 'cf', k: 'e'});
  A.equal(Q('đổ xăng 50k').c, 'xe'); A.equal(Q('thuốc 80k').c, 'khoe'); A.equal(Q('thuốc lá 30k').c, 'khac'); A.equal(Q('đi chợ 200k').c, 'cho'); A.equal(Q('cây cảnh 90k').c, 'u1');
  A.equal(Q('cho mẹ 500k').c, undefined); A.equal(Q('cho me 500k').c, undefined); A.equal(Q('chợ 200k').c, 'cho'); A.equal(Q('nhậu 200k').c, 'an'); A.equal(Q('abc xyz').c, undefined);
  A.deepEqual([Q('lương 15tr').c, Q('lương 15tr').k], ['luong', 'i']); A.equal(Q('lương cho cô giúp việc 5tr').c, undefined);
  A.deepEqual([Q('cơm 35k nước 10k').a, Q('cơm 35k nước 10k').many], [undefined, true]); A.equal(Q('35k').n, ''); A.equal(Q('cà phê'.normalize('NFD') + ' 35k').c, 'cf');
  A.equal(Q('cà phê 35k', {txs: [{k: 'e', c: 'gd', n: 'Cà phê', a: 1}]}).c, 'gd');
});
test('sealed backup: round trip, wrong password, damage, limits', async () => {
  const text = C.makeBackup({cfg: {started: true}, 't2026-12': {tx: {a: {k: 'e', a: 1000, c: 'an', w: 'tm', d: '2026-12-01', n: 'Bí mật ' + 'x'.repeat(200000)}}}}, '2.1.0'), s = await C.sealBackup(text, 'mật khẩu 1'), o = C.sealed(s);
  A.ok(!s.includes('Bí mật') && !s.includes('2026-12')); A.equal(await C.openBackup(o, 'mật khẩu 1'.normalize('NFD')), text); await A.rejects(C.openBackup(o, 'mat khau 1'), /Mật khẩu không đúng/);
  await A.rejects(C.openBackup({...o, data: o.data.slice(0, 40) + (o.data[40] === 'A' ? 'B' : 'A') + o.data.slice(41)}, 'mật khẩu 1'), /không đúng/); await A.rejects(C.openBackup({...o, iter: 1e9}, 'x'), /hỏng/); await A.rejects(C.openBackup({...o, enc: 2}, 'x'), /mới hơn/);
  A.notEqual(C.sealed(await C.sealBackup(text, 'mật khẩu 1')).iv, o.iv); A.equal(C.sealed(text), null); A.equal(C.sealed('xx'), null); A.throws(() => C.readBackup(s), /không phải/);
});
test('calendar: rules, folding, escapes', () => {
  const s = C.makeIcs([{id: 'a', name: 'Tiền nhà, điện; nước', d: '2027-02-28', f: 'm', dd: 31, a: 3500000}, {id: 'b', name: 'Netflix', d: '2027-01-05', f: 'm'}, {id: 'c', name: 'N'.repeat(30) + 'ắ'.repeat(40), d: '2027-01-31'}, {id: 'd', name: 'Y', d: '2028-02-29', f: 'y'}, {id: 'e', name: 'W', d: '2027-01-05', f: 'w'}], {before: 1, now: new Date('2026-12-31T00:00:00Z')});
  A.match(s, /RRULE:FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1\r\n/); A.match(s, /RRULE:FREQ=MONTHLY;BYMONTHDAY=5\r\n/); A.match(s, /BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1/); A.match(s, /SUMMARY:Tiền nhà\\, điện\\; nước: 3\.500\.000 đ/); A.match(s, /TRIGGER:-PT15H/); A.match(s, /DTEND;VALUE=DATE:20270201/);
  A.ok(s.split('\r\n').every(l => Buffer.byteLength(l) <= 75)); A.ok(s.replace(/\r\n /g, '').includes('ắ'.repeat(40))); A.ok(!/[^\r]\n/.test(s)); A.match(C.makeIcs([{id: 'a', name: 'x', d: '2027-01-01'}]), /TRIGGER:PT9H/);
});
test('everyday spending: full weeks, extremes out, recurring left to the forecast', () => {
  const w = [{id: 'nh', t: 'bank'}, {id: 'q', t: 'saving'}], day = i => C.addD('2026-12-15', -i), tx = []; for (let i = 1; i <= 42; i++) tx.push({k: 'e', a: 100000, w: 'nh', c: 'an', d: day(i)});
  A.deepEqual(C.dailySpend(tx, [], w, '2026-12-15'), {a: 100000, weeks: 6}); tx.push({k: 'e', a: 30000000, w: 'nh', c: 'mua', d: day(3)}, {k: 'e', a: 5000000, w: 'nh', c: 'nha', r: 'r1:x', d: day(10)}, {k: 'e', a: 5000000, w: 'nh', c: 'nha', n: 'Tiền nhà', d: day(20)}, {k: 'e', a: 9e6, w: 'q', c: 'an', d: day(20)}, {k: 'e', a: 9e6, w: 'nh', c: 'an', d: '2026-12-15'});
  A.equal(C.dailySpend(tx, [{k: 'e', c: 'nha', n: 'Tiền nhà', a: 5000000}], w, '2026-12-15').a, 100000); A.equal(C.dailySpend(tx.slice(0, 20), [], w, '2026-12-15'), null); A.equal(C.dailySpend([], [], w, '2026-12-15'), null);
  const f = C.forecast({today: '2026-12-15', n: 30, start: 5000000, daily: 100000, wallets: w, txs: [], rec: [], debts: [], cards: []}); A.deepEqual([f.end, f.line[0], f.line[1], f.day, f.low.d], [2000000, 5000000, 4900000, 3000000, '2027-01-14']);
});
test('bank: dates and amounts', () => {
  for (const [s, d] of [['01/12/2026 10:20:30', '2026-12-01'], ['1-12-26', '2026-12-01'], ['2026-12-01T10:00', '2026-12-01'], ['01-DEC-2026', '2026-12-01'], ['46357', '2026-12-01'], ['46357.43', '2026-12-01'], ['32/12/2026', null], ['Tổng', null], ['12345678', null]]) A.equal(C.bankDate(s), d, s);
  for (const [s, v] of [['-50,000', -50000], ['+1.250.000 VND', 1250000], ['(50,000.00)', -50000], ['50,000-', -50000], ['', 0], ['0', 0], ['0.00', 0], ['-', 0], ['1234.57', null], ['abc', null], ['1,250,000.00', 1250000], ['−50.000 đ', -50000]]) A.equal(C.bankMoney(s), v, s);
});
const BC = {today: '2026-12-31', cats: [{id: 'an', n: 'Ăn uống', k: 'e'}, {id: 'xe', n: 'Đi lại', k: 'e'}, {id: 'khac', n: 'Chi khác', k: 'e'}, {id: 'luong', n: 'Lương', k: 'i'}], wallets: [{id: 'nh', n: 'NH', t: 'bank'}, {id: 'tm', n: 'TM', t: 'cash'}], txs: []};
const csv = s => C.readTables(new TextEncoder().encode(s));
test('bank: two columns, title rows, totals, balance check, guesses', async () => {
  const [t] = await csv('NGÂN HÀNG MẪU,,,,\nSố tài khoản,000,,,\n,,,,\nSTT,Ngày giao dịch/ Transaction date,Ghi nợ/ Debit,Ghi có/ Credit,Số dư/ Balance,Nội dung/ Description\n1,01/12/2026 08:00,"50,000",,"950,000",GRAB 123ABC\n2,02/12/2026,,"15,000,000","15,950,000",CTY X TRA LUONG T11\n3,03/12/2026,"2,000,000",0,"13,950,000",RUT TIEN ATM 0099\n4,04/12/2026,"70,000",,"13,880,000",NGUYEN VAN A 77 chuyen tien\n,Tổng cộng,"2,120,000","15,000,000",,\n'), h = C.findCols(t);
  A.deepEqual(h, {head: 3, col: {d: 1, out: 2, in: 3, bal: 4, n: 5}}.head === 3 ? h : 0); A.deepEqual(h.col, {d: 1, out: 2, in: 3, bal: 4, n: 5});
  const p = C.planBank(t, {...h, w: 'nh'}, BC); A.deepEqual(p.rows.map(r => [r.k, r.a, r.to]), [['e', 50000, 'c:xe'], ['i', 15000000, 'c:luong'], ['e', 2000000, 't:tm'], ['e', 70000, '']]); A.deepEqual(p.chain, {bad: 0, last: 13880000, day: '2026-12-04'}); A.equal(p.other, 1);
  A.equal(C.planBank(t, {...h, col: {...h.col, out: 3, in: 2}, w: 'nh'}, BC).chain.bad, 3);
  const c = {...BC, txs: [{k: 'e', a: 70000, w: 'nh', c: 'an', d: '2026-12-05', n: 'nguyen van a 12 chuyen tien'}, {k: 't', a: 2000000, w: 'nh', to: 'tm', d: '2026-12-03'}, {k: 'e', a: 50000, w: 'tm', c: 'an', d: '2026-12-01'}]}, q = C.planBank(t, {...h, w: 'nh', from: '2026-12-02'}, c);
  A.deepEqual(q.rows.map(r => !!r.dup), [false, false, true, true]); A.deepEqual(q.rows.map(r => r.old), [true, false, false, false]); A.equal(q.rows[3].to, 'c:an');
});
test('bank: signed column, newest first, equal rows, unsigned, month first', async () => {
  let [t] = await csv('Date;Description;Amount;Balance\n12/31/2026;A;-30,000;70,000\n12/30/2026;A;-30,000;100,000\n12/30/2026;A;-30,000;130,000\n'), h = C.findCols(t), p = C.planBank(t, {...h, w: 'nh'}, {...BC, txs: [{k: 'e', a: 30000, w: 'nh', d: '2026-12-30'}]});
  A.ok(p.us); A.deepEqual(p.chain, {bad: 0, last: 70000, day: '2026-12-31'}); A.deepEqual(p.rows.map(r => !!r.dup), [false, true, false]);
  [t] = await csv('Ngày,Nội dung,Số tiền\n1/12/2026,A,30000\n'); h = C.findCols(t); A.ok(C.planBank(t, {...h, w: 'nh'}, BC).unsigned); A.equal(C.planBank(t, {...h, sg: 'out', w: 'nh'}, BC).rows[0].v, -30000);
  [t] = await csv('Ngày,Nội dung,Số tiền,Loại\n1/12/2026,A,30000,Ghi nợ\n2/12/2026,A,x,Ghi có\n'); p = C.planBank(t, {...C.findCols(t), w: 'nh'}, BC); A.ok(!p.unsigned); A.equal(p.rows[0].v, -30000); A.match(p.rows[1].err, /không rõ/);
  A.equal(C.findCols([['a', 'b'], ['1', '2']]).head, -1);
});
test('bank: xlsx, html named xls, utf-16, refused files', async () => {
  const f = require('os').tmpdir() + `/b${process.pid}.xlsx`, py = `import sys,openpyxl,datetime\nw=openpyxl.Workbook();s=w.active\ns.append(['Sao kê']);s.append([]);s.append(['Ngày GD','Diễn giải','Nợ','Có','Số dư'])\ns.append([datetime.datetime(2026,12,1,9,30),'Cà phê & <bánh>',50000,None,950000]);s.append(['02/12/2026','LUONG',None,15000000,15950000]);s.append([datetime.date(2026,12,3),'Lẻ',1234.567,None,1])\nw.save(sys.argv[1])`;
  require('child_process').execFileSync('python3', ['-I', '-c', py, f]); const [t] = await C.readTables(new Uint8Array(require('fs').readFileSync(f))), h = C.findCols(t), p = C.planBank(t, {...h, w: 'nh'}, BC); require('fs').unlinkSync(f);
  A.deepEqual(h.col, {d: 0, n: 1, out: 2, in: 3, bal: 4}); A.deepEqual(p.rows.map(r => [r.d, r.v, r.n]), [['2026-12-01', -50000, 'Cà phê & <bánh>'], ['2026-12-02', 15000000, 'LUONG'], ['2026-12-03', 0, 'Lẻ']]); A.match(p.rows[2].err, /không rõ/);
  const [x] = await csv('<html><table><tr><th>Ngày</th><th>Nội dung</th><th>Số tiền</th></tr><tr><td>1/12/2026</td><td>A&amp;B<br>C</td><td>-5,000</td></tr></table>'); A.deepEqual(x[1], ['1/12/2026', 'A&B C', '-5,000']);
  const [y] = await C.readTables(new Uint8Array(Buffer.from('\uFEFFNgày\tSố tiền\n1/12/2026\t-5000', 'utf16le'))); A.deepEqual(y[1], ['1/12/2026', '-5000']);
  await A.rejects(csv('%PDF-1.7'), /PDF/); await A.rejects(C.readTables(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 1])), /xls/); await A.rejects(C.readTables(new Uint8Array([0x50, 0x4b, 3, 4, 0, 0])), /hỏng/);
});
test('assets, quantities, split bills', () => {
  for (const [s, n] of [['2,5', 2.5], ['2.5', 2.5], ['1.000', 1000], ['1.000,5', 1000.5], ['0.125', .125], ['0', null], ['a', null], ['-1', null], ['1,2,3', null], ['1.00.0', null]]) A.equal(C.readQty(s), n, s);
  A.equal(C.assetValue({q: 2.5, p: 8000001}), 20000003); A.equal(C.assetValue({q: null, p: 5}), 5); A.equal(C.worth([{id: 'a', t: 'cash'}], {a: 10}, 3, 2, 100).net, 111); A.equal(C.worth([{id: 'a', t: 'cash'}], {a: 10}, 3, 2).net, 11);
  A.deepEqual(C.splitRest(100, 'x', [{c: 'y', a: 30}, {c: 'z', a: 20}]), {rest: 50, err: ''}); for (const [c, p] of [['', [{c: 'y', a: 1}]], ['x', [{c: 'x', a: 1}]], ['x', [{c: 'y', a: 100}]], ['x', [{c: 'y', a: 0}]]]) A.ok(C.splitRest(100, c, p).err);
  const bk = a => C.makeBackup({cfg: {assets: {g: a}}}, 'x'); A.equal(C.readBackup(bk({n: 'V', t: 'gold', q: 1.5, p: 5})).assets, 1); A.equal(C.readBackup(bk(null)).assets, 0); A.throws(() => C.readBackup(bk({p: 'x'}))); A.throws(() => C.readBackup(bk({p: 1, q: -1})));
});
test('bank: a split bill answers for its one row; labels come in by CSV', async () => {
  const [t] = await csv('Ngày,Nội dung,Số tiền\n10/12/2026,SIEU THI,-500000\n10/12/2026,KHAC,-200000\n'), h = C.findCols(t), c = {...BC, txs: [{k: 'e', a: 300000, c: 'an', w: 'nh', d: '2026-12-10', h: 'b'}, {k: 'e', a: 200000, c: 'khac', w: 'nh', d: '2026-12-10', h: 'b'}]};
  A.deepEqual(C.planBank(t, {...h, w: 'nh'}, c).rows.map(r => !!r.dup), [true, false]); A.equal(c.txs[0].a, 300000);
  A.equal(C.planCsv('Ngày;Loại;Danh mục;Ví;Số tiền;Nhãn\n1/12/2026;Chi;Ăn uống;NH;5000;Đà Lạt', BC)[0].t.l, 'Đà Lạt');
});
test('gold: file checked, units, source list parsed and odd prices refused', async () => {
  const now = Date.parse('2027-01-01T03:00:00Z'), f = {v: 1, src: 'PNJ', at: '2027-01-01T02:00:00Z', upd: '2026-12-31T13:48:00+07:00', buy: {sjc: 12910000, nhan: 12600000}}, g = C.readGold(f, now);
  A.deepEqual(g.buy, f.buy); for (const [u, p] of [['chỉ', 12600000], ['lượng', 126000000], ['phân', 1260000], ['gram', 3360000], ['', null], ['constructor', null]]) A.equal(C.goldPrice({m: 'nhan', u}, g), p, u); A.equal(C.goldPrice({m: 'constructor', u: 'chỉ'}, g), null); A.equal(C.goldPrice({m: 'n18', u: 'chỉ'}, g), null); A.equal(C.goldPrice({m: 'nhan', u: 'chỉ'}, null), null);
  for (const x of [null, {}, {...f, v: 2}, {...f, at: 'x'}, {...f, at: '2028-01-01T00:00:00Z'}, {...f, buy: {}}, {...f, buy: {sjc: 5}}, {...f, buy: {sjc: '12910000'}}]) A.throws(() => C.readGold(x, now));
  const m = await import('../tools/gold.mjs'), o = {updateDate: '31/12/2026 13:48:58', data: [{masp: 'SJC', giamua: 12910, giaban: 13310}, {masp: 'N24K', giamua: 12600, giaban: 13050}, {masp: '75', giamua: 0, giaban: 1}]}, r = m.parse(o, new Date(now));
  A.deepEqual([r.buy, r.upd], [f.buy, f.upd]); C.readGold(r, now); A.throws(() => m.parse({data: []}, new Date(now))); A.throws(() => m.parse(o, new Date(now), {buy: {sjc: 1291000}})); A.ok(m.same(r, {...r, at: '2027-01-01T04:00:00.000Z'})); A.ok(!m.same(r, {...r, at: '2027-01-01T10:00:00.000Z'}));
});
test('exchange rates: source XML, selling rate, odd values refused', async () => {
  const now = new Date('2027-01-01T03:00:00Z'), row = (c, b, t, s) => `<Exrate CurrencyCode="${c}" CurrencyName="X   " Buy="${b}" Transfer="${t}" Sell="${s}" />`, xml = (...r) => `<?xml version="1.0"?><ExrateList><DateTime>1/1/2027 9:00:00 AM</DateTime>${r.join('\n')}<Source>VCB</Source></ExrateList>`, usd = row('USD', '25,790.00', '25,820.00', '26,200.00'), eur = row('EUR', '26,803.97', '27,074.72', '28,217.50'), m = await import('../tools/fx.mjs');
  const o = m.parse(xml(usd, eur, row('KWD', '-', '85,000.00', '89,100.00'), row('DKK', '-', '3,600.00', '-')), now); A.deepEqual(o.sell, {USD: 26200, EUR: 28217.5, KWD: 89100}); A.deepEqual(o.buy, {USD: 25790, EUR: 26803.97, KWD: 85000});
  const r = C.readFx(o, +now); A.equal(C.fxPrice({m: 'vcb', u: 'EUR'}, r), 28217.5); for (const x of [{m: '', u: 'EUR'}, {m: 'vcb', u: 'JPY'}, {m: 'vcb', u: 'toString'}]) A.equal(C.fxPrice(x, r), null); A.equal(C.assetValue({q: 10.5, p: 28217.5}), 296284);
  A.throws(() => m.parse('<html>', now)); A.throws(() => m.parse(xml(usd), now)); A.throws(() => m.parse(xml(usd, eur), now, {sell: {USD: 2620}})); A.throws(() => m.parse(xml(row('USD', '26,300', '-', '26,200'), eur), now)); for (const x of [{}, {...o, v: 2}, {...o, sell: {USD: 5}}, {...o, sell: {...o.sell, EUR: '1'}}]) A.throws(() => C.readFx(x, +now));
});
test('selling an asset: what is left, its cost, rounding', () => {
  const x = {q: 2.5, c: 30000000, p: 1}; A.deepEqual(C.holding(x, []), {...x, sq: 0, sc: 0, bq: 0, bc: 0, gone: false}); const y = C.holding(x, [{q: 1, e: 12000000}]); A.deepEqual([y.q, y.c, y.gone], [1.5, 18000000, false]);
  const z = C.holding({q: .3, c: null}, [{q: .1}, {q: .2}]); A.deepEqual([z.q, z.c, z.gone], [0, null, true]); A.equal(C.holding({q: 1}, [{q: 5}]).q, 0); A.equal(C.holding({q: null, c: 9}, [{e: 9}]).gone, true); A.equal(C.holding({q: 2}, [{q: 'x', e: null}]).q, 2);
  A.equal(C.costOf(30000000, 1, 2.5), 12000000); A.equal(C.costOf(100, 3, 3), 100); A.equal(C.costOf(100, null, 0), 100); A.equal(C.costOf(0, 1, 2), null); let c = 100, h = 3, s = 0; while (h) { const e = C.costOf(c, 1, h); s += e; c -= e; h--; } A.equal(s, 100);
});
test('selling an asset: counts in balances, not as income, not as a broken debt', () => {
  const w = [{id: 'tm', o: 0}], t = {id: 'a', k: 'x', o: 1, v: 'g', a: 500, d: '2026-12-01', w: 'tm', q: 1}; A.equal(C.balances(w, [t]).tm, 500); const c = C.closing(w, [t], '2026-12-01', '2026-12-31'); A.equal(c.i, 0); A.equal(c.bal.tm, 500);
  A.equal(C.health({'t2026-12': {tx: {a: t}}}, {cats: {}, wallets: {tm: {}}, debts: {}, today: '2026-12-15'}).list.length, 0);
});

test('buying an asset: quantity, cost, unknown cost, deleted purchases', () => {
  const h = (x, ...l) => { const r = C.holding(x, l); return [r.q, r.c, r.gone]; }, b = (q, a) => ({o: -1, q, a}), s = (q, e) => ({o: 1, q, e});
  A.deepEqual(h({q: 0, y: 1, c: null}, b(2, 24e6)), [2, 24e6, false]); A.deepEqual(h({q: 0, y: 1, c: null}, b(2, 24e6), b(1, 15e6), s(1, 13e6)), [2, 26e6, false]); A.deepEqual(h({q: 0, y: 1, c: null}), [0, 0, true]); A.deepEqual(h({q: 0, y: 1}, b(1, 5), s(1, 5)), [0, 0, true]);
  A.deepEqual(h({q: 1, c: null}, b(1, 9)), [2, null, false]); A.deepEqual(h({q: 1, c: 8}, b(1, 9)), [2, 17, false]); A.deepEqual(h({q: null, y: 1, c: null}, b(null, 9)), [null, 9, false]); A.equal(h({q: null, y: 1})[2], true); A.equal(h({q: null, y: 1}, b(null, 9), s(null, 9))[2], true);
});
test('net worth of past months: balances, debts, purchases, prices by month', () => {
  const w = [{id: 'nh', o: 100, t: 'bank'}], d = [{id: 'd', dir: 'lend', a: 30, d: '2026-10-05'}], tx = [{id: '1', k: 'i', a: 50, w: 'nh', d: '2026-10-02'}, {id: '2', k: 'x', o: -1, b: 'd', a: 20, w: 'nh', d: '2026-10-05'}, {id: '3', k: 'x', o: 1, b: 'd', a: 10, w: 'nh', d: '2026-11-05'}, {id: '4', k: 'x', o: -1, v: 'g', q: 2, a: 40, w: 'nh', d: '2026-11-10'}, {id: '5', k: 'x', o: 1, v: 'g', q: 1, a: 35, w: 'nh', d: '2026-12-10'}];
  const at = (day, p) => C.netAt({wallets: w, txs: tx, debts: d, assets: [{id: 'g', q: 0, y: 1, p: 1}, {id: 'h', q: null, p: 7}], price: x => x.id === 'g' ? p : 7}, day);
  A.equal(at('2026-09-30', 20), 107); A.equal(at('2026-10-31', 20), 130 + 30 + 7); A.equal(at('2026-11-30', 20), 100 + 20 + 40 + 7); A.equal(at('2026-12-31', 30), 135 + 20 + 30 + 7);
  A.equal(C.owedAt(d[0], tx, '2026-10-04'), 0); A.equal(C.owedAt({id: 'z', dir: 'borrow', a: 9, d: '2026-10-05'}, tx, '2026-12-01'), 9); const h = {'2026-10': 5, '2026-12': 8}; A.deepEqual(['2026-09', '2026-10', '2026-11', '2027-01'].map(m => C.priceIn(h, m)), [5, 5, 5, 8]); A.equal(C.priceIn({}, '2026-01'), null);
});
test('price files keep the last prices of each month', async () => {
  const g = await import('../tools/gold.mjs'), n = {v: 1, at: '2026-12-31T16:30:00.000Z', buy: {nhan: 12600000}}, a = g.withHist(n, null), b = g.withHist({...n, at: '2026-12-31T17:30:00.000Z', buy: {nhan: 12700000}}, a); A.deepEqual(b.hist, {'2026-12': {nhan: 12600000}, '2027-01': {nhan: 12700000}}); A.ok(!g.same(a, g.withHist({...n, at: '2026-12-31T17:30:00.000Z'}, a)));
  A.deepEqual(C.readGold({...b, hist: {...b.hist, x: 1, '2026-11': {nhan: 5, zz: 1}}}).hist, {...b.hist, '2026-11': {}}); A.deepEqual(C.readGold({...b, hist: 3}).hist, {});
});
test('rate of a day: that day, the last quote before it, the month it closed, or the nearest later one', () => {
  const r = C.readFx({v: 1, at: '2026-12-15T02:00:00Z', sell: {USD: 26200, THB: 780}, hist: {'2026-08': {THB: 740}, '2026-12': {THB: 780}}, days: {'2026-12-01': {THB: 760}, '2026-12-11': {THB: 770, zz: 1}, '2026-12-15': {THB: 780}, '2026-13-01': {THB: 1}}}, Date.parse('2026-12-15T03:00:00Z')), f = d => { const x = C.rateAt(r, 'THB', d, '2026-12-15'); return [x.p, x.on || x.ym]; };
  A.deepEqual(Object.keys(r.days), ['2026-12-01', '2026-12-11', '2026-12-15']); A.deepEqual(f('2026-12-15'), [780, '2026-12-15']); A.deepEqual(f('2026-12-20'), [780, '2026-12-15']); A.deepEqual(f('2026-12-11'), [770, '2026-12-11']); A.deepEqual(f('2026-12-13'), [770, '2026-12-11']); A.deepEqual(f('2026-12-10'), [770, '2026-12-11']); A.deepEqual(f('2026-12-08'), [760, '2026-12-01']); A.deepEqual(f('2026-08-20'), [740, '2026-08']); A.deepEqual(f('2026-07-20'), [760, '2026-12-01']);
  A.equal(C.rateAt(r, 'EUR', '2026-12-15', '2026-12-15'), null); A.equal(C.rateAt(null, 'THB', '2026-12-15', '2026-12-15'), null); A.deepEqual(C.rateAt(C.readFx({v: 1, at: '2026-12-15T02:00:00Z', sell: {USD: 26200}}, Date.parse('2026-12-15T03:00:00Z')), 'USD', '2026-10-01', '2026-12-15').p, 26200);
});
test('rate file keeps ninety days', async () => {
  const g = await import('../tools/fx.mjs'); let o = null; for (let i = 0; i < 95; i++) o = g.withDays({at: new Date(Date.UTC(2026, 8, 1 + i, 18)).toISOString(), sell: {USD: 26000 + i}}, o); const k = Object.keys(o.days); A.equal(k.length, 90); A.equal(k.at(-1), '2026-12-05'); A.equal(o.days[k.at(-1)].USD, 26094); A.ok(!g.same(o, g.withDays({at: o.at, sell: {USD: 1}}, o)));
});
test('quick note with a foreign currency: the number at the end', () => {
  const q = s => { const r = C.readQuick(s, {cats: [], wallets: [], txs: [], today: '2026-12-15', k: 'e', cu: 'THB'}); return [r.a ?? null, r.n, r.d ?? null]; };
  A.deepEqual(q('cà phê 80'), [80, 'cà phê', null]); A.deepEqual(q('đi BTS 47 THB'), [47, 'đi BTS', null]); A.deepEqual(q('ăn tối 1.250,5'), [null, 'ăn tối 1.250,5', null]); A.deepEqual(q('khách sạn 1.250'), [1250, 'khách sạn', null]); A.deepEqual(q('nước 12,5 hôm qua'), [12.5, 'nước', '2026-12-14']); A.deepEqual(q('xe 16 chỗ'), [null, 'xe 16 chỗ', null]); A.deepEqual(q('cà phê 35k'), [null, 'cà phê 35k', null]);
});
test('jars: every đồng of an income lands in a jar, shares by day, merged jars, moves', () => {
  for (const a of [1, 7, 99, 1000001, 20000000, 33333333]) for (const p of [[['a', 33.3], ['b', 33.3], ['c', 33.4]], [['a', 55], ['b', 10], ['c', 10], ['d', 10], ['e', 10], ['f', 5]]]) { const l = C.splitPct(a, p); A.equal(l.reduce((s, x) => s + x[1], 0), a); for (const [id, v] of l) A.ok(Math.abs(v - a * p.find(x => x[0] === id)[1] / 100) < 1); }
  const J = {l: {a: {n: 'A', s: 1}, b: {n: 'B', s: 2}, c: {n: 'C', s: 3, to: 'b'}, z: null}, v: {'2026-12-01': {a: 50, b: 30, c: 20}, '2026-12-10': {a: 70, b: 30}, '2026-12-11': null}, c: {an: 'a', vui: 'c'}, m: {m1: {f: 'a', t: 'b', a: 100, d: '2026-12-12', s: 1}, m2: null}}, now = {today: '2026-12-15', inMonth: d => d >= '2026-12-01'};
  const tx = [{k: 'i', c: 'luong', a: 1000, d: '2026-11-30'}, {k: 'i', c: 'luong', a: 1000, d: '2026-12-05'}, {k: 'i', c: 'thuong', a: 1000, d: '2026-12-10'}, {k: 'i', c: 'hoan', a: 500, d: '2026-12-10'}, {k: 'e', c: 'an', a: 200, d: '2026-12-06'}, {k: 'e', c: 'an', a: 999, d: '2026-11-06'}, {k: 'e', c: 'vui', a: 60, d: '2026-12-07'}, {k: 'e', c: 'xe', a: 40, d: '2026-12-08'}, {k: 't', a: 5000, d: '2026-12-08'}, {k: 'x', o: 1, a: 5000, d: '2026-12-08'}], r = C.jars(J, tx, now);
  A.deepEqual(r.list.map(j => [j.id, j.p, j.bal, j.in, j.out]), [['a', 70, 500 + 700 - 200 - 100, 1200, 200], ['b', 30, 300 + 200 + 300 - 60 + 100, 800, 60]]); A.equal(r.free, 40); A.equal(r.mIn, 2000); A.equal(r.sum, 2000 - 260); A.equal(C.jars({...J, x: {hoan: 1, thuong: 0}}, tx, now).mIn, 1500); A.equal(C.jars({...J, off: 1}, tx, now), null); A.equal(C.jars(null, tx, now), null); A.equal(C.jars({l: {a: {n: 'A'}}}, tx, now), null);
  A.deepEqual(C.jarPlan(null, '2026-12-01', '2026-12-01', {a: 100}), {'2026-12-01': {a: 100}}); A.deepEqual(C.jarPlan({'2026-12-01': {a: 1}, '2026-12-10': {a: 2}, x: null}, '2026-12-01', '2026-12-15', {a: 3}), {'2026-12-01': {a: 1}, '2026-12-10': {a: 2}, '2026-12-15': {a: 3}}); A.deepEqual(C.jarPlan({'2026-11-01': {a: 1}, '2026-12-10': {a: 2}}, '2026-11-20', '2026-12-01', {a: 3}), {'2026-11-20': {a: 1}, '2026-12-01': {a: 3}});
});
test('since when a wallet is below zero', () => {
  const w = {id: 'a', o: 100}, t = (k, a, d, o = {}) => ({k, a, d, w: 'a', ...o}), f = (l, x = w) => C.negSince(x, l);
  A.equal(f([t('e', 50, '2026-12-01')]), null); A.equal(f([t('e', 50, '2026-12-03'), t('e', 90, '2026-12-02')]), '2026-12-03'); A.equal(f([t('e', 150, '2026-12-01'), t('t', 60, '2026-12-02', {w: 'b', to: 'a'}), t('x', 20, '2026-12-04', {o: -1})]), '2026-12-04'); A.equal(f([t('e', 150, '2026-12-01'), t('i', 60, '2026-12-01')]), null); A.equal(f([], {id: 'a', o: -5}), '');
});
test('jars: a trip takes its spending from the jar it names', () => {
  const J = {l: {a: {n: 'A', s: 1}, b: {n: 'B', s: 2}, c: {n: 'C', s: 3, to: 'b'}}, v: {'2026-12-01': {a: 100}}, c: {an: 'a'}}, tx = [{k: 'i', c: 'luong', a: 1000, d: '2026-12-01'}, {k: 'e', c: 'an', a: 100, d: '2026-12-02', l: 'Đi'}, {k: 'e', c: 'xe', a: 50, d: '2026-12-02', l: 'Đi'}, {k: 'e', c: 'an', a: 7, d: '2026-12-02'}, {k: 'e', c: 'an', a: 999, d: '2026-11-02', l: 'Đi'}], f = trips => { const r = C.jars(J, tx, {today: '2026-12-15', inMonth: () => true, trips}); return [...r.list.map(j => j.bal), r.free]; };
  A.deepEqual(f(), [893, 0, 50]); A.deepEqual(f({'Đi': 'b'}), [993, -150, 0]); A.deepEqual(f({'Đi': 'c'}), [993, -150, 0]); A.deepEqual(f({'Đi': 'mất'}), [893, 0, 50]); A.deepEqual(f({khác: 'b'}), [893, 0, 50]);
});
/* ---------- V2.14: actual and expected, cards over several periods, one scope for the forecast ---------- */
const V = [{id: 'tm', t: 'cash', o: 10e6}, {id: 'nh', t: 'bank', o: 0}, {id: 'an', t: 'bank', o: 7e6, x: true}, {id: 'the', t: 'credit', o: 0, lim: 50e6, st: 10, pd: 25}], FC = (o, today = '2026-12-15') => C.forecast({today, n: 30, start: 10e6, wallets: V, txs: [], rec: [], debts: [], cards: [{...V[3], n: 'T', ...C.card(V[3], (o.txs || []).filter(t => t.d <= today), today)}], ...o});
test('DD-214-01 acceptance: 10 million today, 5 million tomorrow', () => {
  const tx = [{k: 'i', a: 5e6, c: 'luong', w: 'tm', d: '2026-12-16'}], s = C.sides(tx, '2026-12-15'), a = C.ahead(V, tx, '2026-12-15');
  A.equal(C.balances(V, s.now).tm, 10e6); A.equal(a.start, 10e6); A.deepEqual(a.l.map(x => [x.d, x.v]), [['2026-12-16', 15e6]]); A.equal(FC({txs: tx}).line[0], 10e6); A.equal(FC({txs: tx}).line[1], 15e6);
});
test('DD-214-01 edges: today counts, the day after does not; end of month, year and February', () => {
  for (const d of ['2026-12-15', '2026-11-30', '2026-12-31', '2027-02-28', '2028-02-29']) { const n = C.addD(d, 1), tx = [{k: 'e', a: 1, w: 'tm', d}, {k: 'e', a: 10, w: 'tm', d: n}, {k: 'e', a: 100, w: 'tm', d: C.addD(d, -1)}]; A.equal(C.balances(V, C.sides(tx, d).now).tm, 10e6 - 101); A.equal(C.balances(V, C.sides(tx, n).now).tm, 10e6 - 111); }
});
test('DD-214-03 totals: a move, a card payment, loans and assets are neither income nor spending; buying on a card is, once', () => {
  const tx = [{k: 'e', a: 300, w: 'the', d: '2026-12-01'}, {k: 't', a: 300, w: 'nh', to: 'the', d: '2026-12-02'}, {k: 't', a: 50, w: 'nh', to: 'tm', d: '2026-12-02'}, {k: 'x', o: 1, a: 9, w: 'nh', b: 'd', d: '2026-12-02'}, {k: 'x', o: -1, a: 9, w: 'nh', v: 'g', d: '2026-12-02'}];
  A.deepEqual(C.totals(tx), {i: 0, e: 300, net: -300}); const b = C.balances(V, tx); A.equal(b.the, 0); A.equal(b.nh + b.tm, 10e6 - 300);
});
test('DD-214-03 a thousand random ledgers: everything adds up, never NaN', () => {
  let z = 7; const R = n => (z = z * 16807 % 2147483647) % n, T = '2026-12-15', pick = l => l[R(l.length)];
  for (let n = 0; n < 1000; n++) {
    const tx = Array.from({length: R(40)}, () => { const k = pick(['i', 'e', 'e', 't', 'x']), w = pick(V).id; return {k, a: 1 + R(9e6), w, d: C.addD(T, R(140) - 90), ...(k === 't' ? {to: pick(V.filter(x => x.id !== w)).id} : k === 'x' ? {o: pick([1, -1]), b: 'd'} : {c: 'c'})}; });
    const {now, later} = C.sides(tx, T), b = C.balances(V, now), s = C.totals(now), loans = now.reduce((v, t) => v + (t.k === 'x' ? t.a * t.o : 0), 0), sum = o => Object.values(o).reduce((x, y) => x + y, 0);
    A.equal(now.length + later.length, tx.length); A.equal(sum(b), 17e6 + s.net + loans); A.deepEqual(C.balances(V, tx, T), b);
    const w = C.worth(V, b, 0, 0), a = C.ahead(V, tx, T), k = C.card(V[3], now, T), f = C.forecast({today: T, n: 60, start: w.free, wallets: V, txs: tx, rec: [], debts: [], cards: [{...V[3], n: 'T', ...k}]});
    A.equal(w.free, a.start); A.ok(k.debt - k.extra === -b.the); A.ok(k.late <= k.bill && k.bill <= k.debt && k.late >= 0); A.equal(f.end, f.line[0] === undefined ? 0 : w.free + f.cin - f.cout); A.equal(f.end, f.line.at(-1));
    for (const v of [w.net, w.free, a.end, f.end, f.low.v, ...f.line, k.debt, k.bill, k.late]) A.ok(Number.isFinite(v));
  }
});
test('DD-214-04 forecast: wallets in use only; a card purchase leaves on the statement day; a planned payment is not counted twice', () => {
  const rec = (w, a, next = '2026-12-20') => ({id: w, k: 'e', a, c: 'c', w, f: 'm', next, dd: +next.slice(8), n: w});
  let f = FC({rec: [rec('tm', 1e6), rec('an', 2e6), rec('the', 3e5)]}); A.equal(f.end, 9e6); A.deepEqual(f.skip, {hidden: 1, cards: []});
  f = FC({n: 60, rec: [rec('the', 3e5)]}); A.deepEqual(f.ev.map(x => [x.d, x.a]), [['2027-01-25', -3e5]]); A.equal(FC({n: 90, rec: [rec('the', 3e5)]}).ev.length, 2);
  /* 2 million on the December statement, its payment already planned: once */
  const buy = {k: 'e', a: 2e6, c: 'c', w: 'the', d: '2026-12-05'}, pay = {k: 't', a: 2e6, w: 'tm', to: 'the', d: '2026-12-20'}; A.equal(FC({txs: [buy]}).end, 8e6); A.equal(FC({txs: [buy, pay]}).end, 8e6); A.equal(FC({txs: [buy, {...pay, a: 5e5}]}).end, 8e6);
  /* bought after the statement: due a month later, so not within 30 days but within 60 */
  const late = {k: 'e', a: 4e5, c: 'c', w: 'the', d: '2026-12-12'}; A.equal(FC({txs: [late]}).end, 10e6); A.equal(FC({n: 60, txs: [late]}).end, 9.6e6);
  /* moves between two wallets in use change nothing; one from a hidden wallet brings money in */
  A.equal(FC({txs: [{k: 't', a: 5, w: 'tm', to: 'nh', d: '2026-12-20'}]}).end, 10e6); A.equal(FC({txs: [{k: 't', a: 5, w: 'an', to: 'nh', d: '2026-12-20'}]}).end, 10e6 + 5);
  const bare = {...V[3], st: null, pd: null}; A.deepEqual(C.forecast({today: '2026-12-15', n: 30, start: 1, wallets: [V[0], bare], txs: [], rec: [rec('the', 3e5)], debts: [], cards: [{...bare, n: 'T', ...C.card(bare, [], '2026-12-15')}]}).skip.cards, ['T']);
});
test('DD-214-01 a recurring item entered ahead is counted once', () => {
  const rec = [{id: 'r', k: 'i', a: 5e6, c: 'luong', w: 'tm', f: 'm', next: '2026-12-20', dd: 20, n: 'L'}], t = {k: 'i', a: 5e6, c: 'luong', w: 'tm', d: '2026-12-20'};
  A.equal(FC({rec}).end, 15e6); /* typed by hand, no link: both count, and the person is asked (QA-01) */ A.equal(FC({rec, txs: [t]}).end, 20e6); A.equal(FC({rec, txs: [t]}).twins.length, 1); A.equal(FC({rec, txs: [{...t, r: 'r:2026-12-20'}]}).end, 15e6); A.equal(FC({rec, txs: [{...t, a: 1e6}]}).end, 16e6); A.equal(FC({n: 60, rec, txs: [{...t, r: 'r:2026-12-20'}]}).end, 20e6);
});
test('DD-214-06 card: an unpaid statement stays late with its own day through new periods', () => {
  const w = V[3], e = (a, d) => ({k: 'e', a, w: 'the', d}), p = (a, d, k = 't') => k === 't' ? {k, a, w: 'nh', to: 'the', d} : {k, a, w: 'the', d}, K = (l, d) => { const c = C.card(w, l, d); return [c.debt, c.bill, c.late, c.lateDue]; }, two = [e(3e6, '2026-11-05'), e(1e6, '2026-12-05')];
  A.deepEqual(K(two, '2026-11-25'), [3e6, 3e6, 0, null]); A.deepEqual(K(two, '2026-11-26'), [3e6, 3e6, 3e6, '2026-11-25']); A.deepEqual(K(two, '2026-12-15'), [4e6, 4e6, 3e6, '2026-11-25']); A.deepEqual(K(two, '2026-12-26'), [4e6, 4e6, 4e6, '2026-11-25']); A.deepEqual(K(two, '2027-03-01'), [4e6, 4e6, 4e6, '2026-11-25']);
  A.deepEqual(K([...two, p(1e6, '2026-12-12')], '2026-12-15'), [3e6, 3e6, 2e6, '2026-11-25']); A.deepEqual(K([...two, p(3e6, '2026-12-12')], '2026-12-15'), [1e6, 1e6, 0, null]); A.deepEqual(K([...two, p(3e6, '2026-12-12')], '2026-12-26'), [1e6, 1e6, 1e6, '2026-12-25']);
  const c = C.card(w, [...two, p(1e6, '2026-12-12'), p(5e5, '2026-12-13', 'i'), e(2e5, '2026-12-14')], '2026-12-15'); A.deepEqual([c.billed, c.pay, c.back, c.bill, c.late, c.prev, c.debt - c.bill, c.due, c.next, c.nextDue], [4e6, 1e6, 5e5, 2.5e6, 1.5e6, 1.5e6, 2e5, '2026-12-25', '2027-01-10', '2027-01-25']);
  /* a debt typed in when the card was added is never called late for periods before that */
  const n = {...w, o: -5e6, s: Date.parse('2026-12-28T05:00:00Z')}; A.equal(C.card(n, [], '2026-12-28').late, 0); A.equal(C.card(n, [], '2026-12-28').bill, 0); A.equal(C.card(n, [], '2027-01-26').late, 5e6); A.equal(C.card(n, [], '2027-01-26').lateDue, '2027-01-25');
  A.deepEqual([C.card({...w, o: 1e6}, [], '2026-12-15').extra, C.card({...w, o: 1e6}, [], '2026-12-15').debt], [1e6, 0]);
  const f = FC({txs: two}); A.deepEqual(f.ev.map(x => [x.d, x.a, x.late]), [['2026-12-15', -3e6, true], ['2026-12-25', -1e6, false]]);
});
test('restore: a number too large to be one is refused', () => {
  for (const cfg of ['{"wallets":{"a":{"n":"A","t":"cash","o":1e999}}}', '{"rec":{"a":{"a":1e999,"next":"2026-12-01"}}}', '{"debts":{"a":{"dir":"lend","a":1e999}}}', '{"assets":{"a":{"p":1e999}}}']) A.throws(() => C.readBackup(`{"app":"so-thu-chi","schema":2,"docs":{"cfg":${cfg}}}`), /không hợp lệ/);
  A.equal(C.balances([{id: 'a', o: NaN}], []).a, 0);
});

/* ---------- V2.14.1: findings of the independent review ---------- */
const Q1 = '2027-01-01', QW = [{id: 'tm', t: 'cash', o: 10e6}, {id: 'nh', t: 'bank', o: 0}, {id: 'an', t: 'bank', o: 5e6, x: true}, {id: 'the', t: 'credit', o: 0, lim: 50e6, st: 10, pd: 25}];
const QF = (txs, o = {}) => C.forecast({today: Q1, n: 30, start: 10e6, wallets: QW, txs, rec: [], debts: [], cards: [{...QW[3], n: 'T', ...C.card(QW[3], txs.filter(t => t.d <= Q1), Q1)}], ...o}), qe = (a, d, w = 'tm', o) => ({id: `${w}${d}${a}`, k: 'e', a, c: 'nha', w, d, ...o}), qi = (a, d) => ({id: 'h' + d, k: 'i', a, c: 'khac', w: 'the', d}), qp = (a, d, w = 'tm') => ({id: 'p' + d, k: 't', a, w, to: 'the', d}), qx = (a, d, o = -1, more) => ({id: 'x' + d, k: 'x', o, b: 'd', a, w: 'tm', d, ...more});
const evs = f => f.ev.map(x => [x.d, x.a]), slip = f => f.slips.map(x => [x.due, x.d, x.a]);
test('QA-01 only a link makes an entry the recurring period; a likeness is asked about', () => {
  const r = (w, o) => ({id: 'r', k: 'e', a: 5e5, c: 'nha', w, f: 'm', next: '2027-01-02', dd: 2, n: 'Nhà', ...o}), d = '2027-01-02', key = 'r:2027-01-02', T = (f, end, twins) => A.deepEqual([f.end, f.twins.length], [end, twins]);
  T(QF([qe(5e5, d, 'an')], {rec: [r('tm')]}), 9.5e6, 0); T(QF([qe(5e5, d, 'tm', {n: 'Sửa xe'})], {rec: [r('tm')]}), 9e6, 1);
  T(QF([qe(5e5, d, 'tm', {r: key})], {rec: [r('tm')]}), 9.5e6, 0); T(QF([qe(5e5, d, 'tm', {nr: key})], {rec: [r('tm')]}), 9e6, 0); T(QF([qe(5e5, d, 'an', {r: key})], {rec: [r('tm')]}), 10e6, 0);
  T(QF([qe(5e5, d, 'nh')], {rec: [r('tm')]}), 9e6, 0); T(QF([qe(5e5, d)], {rec: [r('an')]}), 9.5e6, 0); T(QF([qe(5e5, d, 'the')], {rec: [r('tm')]}), 9e6, 0);
  T(QF([qe(5e5, d, 'the')], {rec: [r('the')]}), 9e6, 1); T(QF([qe(5e5, d, 'the', {r: key})], {rec: [r('the')]}), 9.5e6, 0);
  /* two recurring items alike and one entry: one question; the link of another period does not help */
  T(QF([qe(5e5, d)], {rec: [r('tm'), r('tm', {id: 'r2'})]}), 8.5e6, 1); T(QF([qe(5e5, d, 'tm', {r: 'r:2026-12-02'})], {rec: [r('tm')]}), 9e6, 0);
  /* typed in for a day already past that is still waiting */
  T(QF([qe(5e5, '2026-12-30')], {rec: [r('tm', {next: '2026-12-30', dd: 30})]}), 9e6, 1);
});
test('QA-02 card: nothing after a due day undoes it', () => {
  let f = QF([qe(2e6, '2026-12-05', 'the'), qi(2e6, '2027-01-29')]); A.deepEqual(evs(f), [[Q1, -2e6]]); A.ok(f.ev[0].late); A.equal(f.end, 8e6);
  f = QF([qe(2e6, '2027-01-03', 'the'), qi(2e6, '2027-01-29')]); A.deepEqual(evs(f), [['2027-01-25', -2e6]]);
  /* refund before the day, on it, and for a part */
  A.equal(QF([qe(2e6, '2027-01-03', 'the'), qi(2e6, '2027-01-20')]).end, 10e6); A.equal(QF([qe(2e6, '2027-01-03', 'the'), qi(2e6, '2027-01-25')]).end, 10e6); A.equal(QF([qe(2e6, '2027-01-03', 'the'), qi(5e5, '2027-01-20')]).end, 8.5e6);
  /* a payment entered for after the day: the same money once, said to be late */
  f = QF([qe(2e6, '2027-01-03', 'the'), qp(2e6, '2027-01-29')]); A.deepEqual(evs(f), [['2027-01-25', -2e6]]); A.deepEqual(slip(f), [['2027-01-25', '2027-01-29', 2e6]]);
  f = QF([qe(2e6, '2026-12-05', 'the'), qp(2e6, '2027-01-20')]); A.deepEqual(evs(f), [[Q1, -2e6]]); A.equal(f.slips.length, 1);
  /* in part, and too much */
  A.deepEqual(evs(QF([qe(2e6, '2027-01-03', 'the'), qp(5e5, '2027-01-20')])), [['2027-01-20', -5e5], ['2027-01-25', -15e5]]); A.deepEqual(evs(QF([qe(2e6, '2027-01-03', 'the'), qp(5e5, '2027-01-29')])), [['2027-01-25', -2e6]]); A.deepEqual(evs(QF([qe(2e6, '2027-01-03', 'the'), qp(3e6, '2027-01-29')])), [['2027-01-25', -2e6], ['2027-01-29', -1e6]]);
  f = QF([qe(2e6, '2027-01-03', 'the'), qp(3e6, '2027-01-20'), qe(15e5, '2027-01-26', 'the')], {n: 60}); A.deepEqual(evs(f), [['2027-01-20', -3e6], ['2027-02-25', -5e5]]);
  /* two statements: the later payment belongs to the first, and the second still falls */
  f = QF([qe(2e6, '2027-01-03', 'the'), qe(1e6, '2027-01-15', 'the'), qp(2e6, '2027-02-05')], {n: 60}); A.deepEqual(evs(f), [['2027-01-25', -2e6], ['2027-02-25', -1e6]]);
  /* refund after the day is money left over for the next statement */
  f = QF([qe(2e6, '2027-01-03', 'the'), qi(2e6, '2027-01-29'), qe(25e5, '2027-02-02', 'the')], {n: 60}); A.deepEqual(evs(f), [['2027-01-25', -2e6], ['2027-02-25', -5e5]]);
  /* from a hidden wallet before the day: no money in use leaves */
  A.equal(QF([qe(2e6, '2027-01-03', 'the'), qp(2e6, '2027-01-20', 'an')]).end, 10e6);
});
test('QA-03 debts start from what is owed today; a planned repayment is not a payment made', () => {
  const D = (o) => ({id: 'd', dir: 'borrow', who: 'H', a: 2e6, d: '2026-12-01', due: '2027-01-10', left: 0, ...o}), f = (tx, o = {}, n = 30) => QF(tx, {n, debts: [D(o)]});
  A.deepEqual(evs(f([qx(2e6, '2027-03-01')])), [['2027-01-10', -2e6]]); A.deepEqual(evs(f([qx(2e6, '2027-03-01')], {}, 90)), [['2027-01-10', -2e6]]); A.deepEqual(slip(f([qx(2e6, '2027-03-01')], {}, 90)), [['2027-01-10', '2027-03-01', 2e6]]);
  A.deepEqual(evs(f([qx(2e6, '2027-01-05')])), [['2027-01-05', -2e6]]); A.deepEqual(evs(f([qx(2e6, '2027-01-10')])), [['2027-01-10', -2e6]]); A.deepEqual(evs(f([qx(5e5, '2027-01-05')])), [['2027-01-05', -5e5], ['2027-01-10', -15e5]]); A.deepEqual(evs(f([qx(5e5, '2026-12-20')])), [['2027-01-10', -15e5]]);
  A.deepEqual(evs(f([qx(2e6, '2027-01-20')], {due: '2026-12-25'})), [[Q1, -2e6]]); A.deepEqual(evs(f([qx(2e6, '2027-01-20')], {due: ''})), [['2027-01-20', -2e6]]);
  /* borrowed later, paid back on its day */
  A.deepEqual(evs(f([qx(2e6, '2027-01-05', 1)])), [['2027-01-05', 2e6], ['2027-01-10', -2e6]]);
  /* paid late with a card: counted on the day, and not again on the card's statement */
  A.deepEqual(evs(f([qx(2e6, '2027-01-12', -1, {w: 'the'})], {}, 90)), [['2027-01-10', -2e6]]); A.deepEqual(evs(f([qx(2e6, '2027-01-05', -1, {w: 'the'})], {}, 90)), [['2027-01-25', -2e6]]);
  /* owed to me: money is not counted before the day it was entered for */
  const L = {dir: 'lend'}; A.deepEqual(evs(f([], {...L, left: 2e6})), [['2027-01-10', 2e6]]); A.deepEqual(evs(f([qx(2e6, '2027-03-01', 1)], L)), []); A.deepEqual(evs(f([qx(2e6, '2027-03-01', 1)], L, 90)), [['2027-03-01', 2e6]]); A.deepEqual(evs(f([qx(5e5, '2027-01-20', 1)], L)), [['2027-01-10', 15e5], ['2027-01-20', 5e5]]);
  /* foreign money: amounts in đồng at the rate of the loan */
  A.deepEqual(evs(f([qx(1e6, '2027-03-01', -1, {cu: 'USD', ca: 40, cr: 26000})], {cu: 'USD', ca: 80}, 90)), [['2027-01-10', -2e6]]);
});
test('QA-02, QA-03 a longer forecast never changes the days of a shorter one, and agrees with a plain day-by-day count', () => {
  let z = 11; const R = n => (z = z * 16807 % 2147483647) % n, pick = l => l[R(l.length)];
  for (let n = 0; n < 600; n++) {
    const txs = Array.from({length: R(12)}, (_, i) => { const d = C.addD(Q1, R(150) - 60), a = (1 + R(40)) * 1e5, k = R(4); return {...(k < 2 ? qe(a, d, 'the') : k === 2 ? qi(a, d) : qp(a, d, pick(['tm', 'nh', 'an']))), id: 't' + i}; });
    const [a, b, c] = [30, 60, 90].map(n => QF(txs, {n})); A.deepEqual(b.line.slice(0, 31), a.line); A.deepEqual(c.line.slice(0, 61), b.line);
    /* one list of what is owed by day; on a due day the cash goes */
    const k = C.card(QW[3], txs.filter(t => t.d <= Q1), Q1), open = {}, due = d => C.forecast({today: d, n: 70, start: 0, wallets: QW, txs: [], rec: [], debts: [], cards: [{...QW[3], n: 'T', stmt: null, debt: 1, bill: 0, late: 0}]}).ev[0].d; let cash = 10e6, extra = k.extra, early = 0; const line = [];
    if (k.late) open[k.lateDue] = k.late; if (k.bill > k.late) open[k.due] = (open[k.due] || 0) + k.bill - k.late; if (k.debt > k.bill) open[k.nextDue] = (open[k.nextDue] || 0) + k.debt - k.bill;
    const pay = a => { for (const d of Object.keys(open).sort()) { const v = Math.min(a, open[d]); open[d] -= v; a -= v; } extra += a; };
    for (let i = 0; i <= 90; i++) {
      const d = C.addD(Q1, i), l = i ? txs.filter(t => t.d === d) : [];
      for (const t of l.filter(t => t.k === 'e')) { const v = Math.min(extra, t.a), u = due(d); extra -= v; open[u] = (open[u] || 0) + t.a - v; }
      for (const t of l.filter(t => t.k !== 'e')) if (t.k === 't' && t.w !== 'an') { const v = Math.min(early, t.a); early -= v; cash -= t.a - v; pay(t.a - v); } else pay(t.a);
      for (const u in open) if (u <= d && open[u]) { cash -= open[u]; early += open[u]; open[u] = 0; } line.push(cash);
    }
    A.deepEqual(c.line, line);
  }
});
test('QA-04 a ledger with no entry yet is still worth a copy', () => {
  A.ok(C.hasData({cfg: {wallets: {a: {n: 'A', o: 5}}}})); A.ok(C.hasData({cfg: {assets: {a: {p: 1}}}})); A.ok(C.hasData({'t2026-12': {tx: {a: {a: 1}}}})); A.ok(!C.hasData({})); A.ok(!C.hasData({cfg: {}})); A.ok(!C.hasData(null));
});

/* ---------- V2.14.2: second independent review ---------- */
test('R02, R04 a loan entered for later starts on its own day, with or without an entry', () => {
  const D = o => ({id: 'd', dir: 'borrow', who: 'H', a: 2e6, left: 2e6, d: '2027-01-05', due: '2027-01-20', ...o}), f = (d, tx = [], n = 30) => QF(tx, {n, debts: [d]});
  A.equal(C.owedAt(D(), [], Q1), 0); A.equal(C.owedAt(D(), [], '2027-01-05'), 2e6);
  A.deepEqual(evs(f(D())), [['2027-01-20', -2e6]]); A.deepEqual(evs(f(D({dir: 'lend'}))), [['2027-01-20', 2e6]]); A.deepEqual(evs(f(D({due: ''}))), []); A.deepEqual(evs(f(D({due: '2027-02-20'}))), []); A.deepEqual(evs(f(D({due: '2027-02-20'}), [], 60)), [['2027-02-20', -2e6]]);
  /* with an entry that has no wallet: the same, once */
  A.deepEqual(evs(f(D(), [qx(2e6, '2027-01-05', 1, {w: ''})])), [['2027-01-20', -2e6]]); A.deepEqual(evs(f(D(), [qx(5e5, '2027-01-05', 1)])), [['2027-01-05', 5e5], ['2027-01-20', -2e6]]);
  /* paid back in part before the day */
  A.deepEqual(evs(f(D(), [qx(5e5, '2027-01-10')])), [['2027-01-10', -5e5], ['2027-01-20', -15e5]]);
  /* more from the same person, later and into no wallet: only the old part is owed today */
  const more = D({a: 3e6, d: '2026-12-01'}), tx = [qx(2e6, '2027-01-05', 1, {w: ''})]; A.equal(C.owedAt(more, tx, Q1), 1e6); A.equal(C.owedAt(more, tx, '2027-01-05'), 3e6); A.deepEqual(evs(f(more, tx)), [['2027-01-20', -3e6]]);
});
test('R03 a file with an amount that cannot be one is refused, a copy of this device still opens', () => {
  const bk = (a, more = '') => `{"app":"so-thu-chi","schema":2,"docs":{"cfg":{},"t2026-12":{"tx":{"x":{"k":"e","a":${a},"w":"tm","d":"2026-12-01"${more}}}}}}`;
  for (const a of ['-5', '0', '1.5', '1e999', '"5"', 'null', '1000000000000']) { A.throws(() => C.readBackup(bk(a)), /1 giao dịch có số tiền không hợp lệ.*01\/12\/2026/); A.ok(C.readBackup(bk(a), true).docs); }
  for (const m of [',"cu":"USD","ca":-4,"cr":26000', ',"cu":"USD","ca":4,"cr":1e999']) A.throws(() => C.readBackup(bk(5, m)), /không hợp lệ/);
  A.equal(C.readBackup(bk(5)).n, 1); A.equal(C.readBackup(bk(999999999999)).n, 1); A.equal(C.readBackup(bk(104000, ',"cu":"USD","ca":4,"cr":26000')).n, 1);
});
test('R07 everyday spending counts what was said to be another entry', () => {
  const rec = [{id: 'r', k: 'e', a: 1e5, c: 'an', n: ''}], tx = f => Array.from({length: 70}, (_, i) => ({k: 'e', a: 1e5, c: 'an', w: 'tm', d: C.addD(Q1, -i - 1), ...f(i)}));
  A.equal(C.dailySpend(tx(() => ({})), rec, QW, Q1).a, 0); A.equal(C.dailySpend(tx(i => ({nr: 'r:' + C.addD(Q1, -i - 1)})), rec, QW, Q1).a, 1e5); A.equal(C.dailySpend(tx(() => ({nr: 'zz:2026-12-01'})), rec, QW, Q1).a, 0); A.equal(C.dailySpend(tx(() => ({nr: 'zz:2026-12-01 r:2026-12-01'})), rec, QW, Q1).a, 1e5); A.equal(C.dailySpend(tx(() => ({r: 'r:2026-12-01'})), rec, QW, Q1).a, 0);
});
test('R08 one entry, two items alike: an answer for one does not undo the other', () => {
  const r = id => ({id, k: 'e', a: 5e5, c: 'nha', w: 'tm', f: 'm', next: '2027-01-02', dd: 2, n: id}), T = nr => QF([qe(5e5, '2027-01-02', 'tm', {nr})], {rec: [r('a'), r('b')]}).twins.map(x => x.rec);
  A.deepEqual(T(null), ['a']); A.deepEqual(T('a:2027-01-02'), ['b']); A.deepEqual(T('b:2027-01-02'), ['a']); A.deepEqual(T('a:2027-01-02 b:2027-01-02'), []);
});
test('R09 each late statement keeps its own day and amount', () => {
  const two = [qe(3e6, '2026-10-05', 'the'), qe(1e6, '2026-11-05', 'the'), qe(5e5, '2026-12-05', 'the')], K = l => C.card(QW[3], l, Q1), L = l => K(l).lates.map(x => [x.d, x.a]);
  A.deepEqual(L(two), [['2026-10-25', 3e6], ['2026-11-25', 1e6], ['2026-12-25', 5e5]]); A.equal(K(two).late, 45e5); A.equal(K(two).lateDue, '2026-10-25');
  A.deepEqual(L([...two, qp(35e5, '2026-12-20')]), [['2026-11-25', 5e5], ['2026-12-25', 5e5]]); A.deepEqual(L([two[0], two[2]]), [['2026-10-25', 3e6], ['2026-12-25', 5e5]]); A.deepEqual(L([...two, qp(45e5, '2026-12-20')]), []);
  const f = QF([...two, qp(4e6, '2027-01-08')]); A.equal(f.end, 55e5); A.deepEqual(slip(f), [['2026-10-25', '2027-01-08', 3e6], ['2026-11-25', '2027-01-08', 1e6]]);
});
/* ---- V2.14.3, findings A to F of the third independent review ---- */
const N2 = '2027-01-02', lx = (o, a, d, e) => ({k: 'x', b: 'd', o, a, w: '', d, ...e}), rng = s => n => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; };
test('A a debt by day does not depend on the order of entry', () => {
  for (const [dir, o] of [['borrow', 1], ['lend', -1]]) for (const d of ['2027-01-05', N2]) {
    const D = {id: 'd', dir, a: 3e6, d, due: '2027-01-08'}, l = [lx(o, 2e6, '2027-01-05'), lx(o, 1e6, N2)];
    for (const t of [l, [...l].reverse()]) { A.equal(C.owedAt(D, t, '2027-01-01'), 0); A.equal(C.owedAt(D, t, N2), 1e6); A.equal(C.owedAt(D, t, '2027-01-05'), 3e6); A.equal(C.principal(D, t).bare, 0); }
  }
  /* an old ledger: the part with no entry counts from the day of the debt, and is told apart */
  const p = C.principal({id: 'd', dir: 'borrow', a: 3e6, d: '2027-01-05'}, [lx(1, 2e6, '2027-01-05')]); A.equal(p.bare, 1e6); A.equal(p.raw(N2), 0); A.equal(p.raw('2027-01-05'), 3e6);
});
test('B never more repaid than lent by any day; what was so before does not block other changes', () => {
  const D = {id: 'd', dir: 'borrow', a: 2e6, d: '2027-01-05'}, L = lx(1, 2e6, '2027-01-05'), P = l => C.principal(D, l), base = P([L]);
  A.equal(C.overpaid(base, P([L, lx(-1, 2e6, '2027-01-03')])), '2027-01-03'); A.equal(C.overpaid(base, P([L, lx(-1, 2e6, '2027-01-05')])), ''); A.equal(C.overpaid(base, P([L, lx(-1, 2e6, '2027-01-06')])), '');
  const old = P([L, lx(-1, 5e5, '2027-01-03')]); A.equal(C.overpaid(old, P([L, lx(-1, 5e5, '2027-01-03'), lx(-1, 5e5, '2027-01-07')])), ''); A.equal(C.overpaid(old, P([L, lx(-1, 6e5, '2027-01-03')])), '2027-01-03');
  const two = P([L, lx(-1, 15e5, '2027-01-06')]); A.deepEqual(two.low('2027-01-05'), {v: 5e5, d: '2027-01-06'});
});
test('F what was lent after the due day has no due day: same end whatever day it is', () => {
  const D = {id: 'd', who: 'An', dir: 'borrow', a: 3e6, d: '2026-12-10', due: '2027-01-08', left: 3e6}, tx = [lx(1, 2e6, '2027-01-12', {w: 'nh'})], W = [{id: 'nh', t: 'bank'}], f = (t, start) => C.forecast({today: t, n: C.days(t, '2027-02-01'), start, wallets: W, txs: tx, rec: [], debts: [D], cards: []}).end;
  A.equal(f(N2, 1e7), 11e6); A.equal(f('2027-01-12', 12e6), 11e6); A.equal(C.principal(D, tx).due('2027-01-12'), 1e6); A.equal(C.owedAt(D, tx, '2027-01-12'), 3e6);
});
test('E an entry that cannot be added up counts nowhere; an opening balance may be below 0', () => {
  for (const x of [{a: -500000}, {a: 0}, {a: 1000.5}, {a: 1e15}, {a: NaN}, {a: Infinity}, {a: '500000'}, {a: null}, {a: 5, cu: 'USD', ca: -1, cr: 1}, {a: 5, cu: 'USD', ca: 1, cr: 0}, {a: 5, cu: 'USD', ca: 1, cr: Infinity}]) {
    const t = {k: 'e', c: 'mua', w: 'nh', d: '2027-01-01', ...x}, docs = {cfg: {}, 't2027-01': {tx: {x: t, ok: {k: 'i', a: 7, c: 'l', w: 'nh', d: '2027-01-01'}}}}; A.ok(!C.usable(t)); A.ok(C.badWhy(t)); if (t.cr === Infinity) continue; /* a file cannot hold it: it arrives as an empty rate */
    const r = C.readBackup(C.makeBackup(docs, 'x'), true); A.equal(r.bad, 1); A.equal(r.n, 2); A.equal(r.bads[0].id, 'x'); A.ok(r.bads[0].why); A.throws(() => C.readBackup(C.makeBackup(docs, 'x')), /số tiền không hợp lệ/);
  }
  A.ok(C.usable({k: 'e', a: 1, d: '2027-01-01', cu: 'USD', ca: 0, cr: 26000})); A.equal(C.balances([{id: 'nh', o: -4e5}], []).nh, -4e5);
});
/* an own count of a card: buckets by due day, oldest first. A payment from a spendable wallet settles what has already fallen due before it touches the next one; a refund does not. */
function rows(k, txs, today, end) {
  const sd = d => { const [y, m, n] = d.split('-').map(Number), s = n <= k.st ? [y, m] : m === 12 ? [y + 1, 1] : [y, m + 1], u = k.pd > k.st ? s : s[1] === 12 ? [s[0] + 1, 1] : [s[0], s[1] + 1]; return `${u[0]}-${String(u[1]).padStart(2, '0')}-${String(k.pd).padStart(2, '0')}`; };
  const b = {}, past = txs.filter(t => t.d <= today); let cr = 0; for (const t of past) if (t.k === 'e') b[sd(t.d)] = (b[sd(t.d)] || 0) + t.a; else cr += t.a;
  const eat = (v, ok) => { for (const d of Object.keys(b).sort()) if (ok(d)) { const x = Math.min(v, b[d]); b[d] -= x; v -= x; } return v; }; cr = eat(cr, () => true);
  const show = {}, fell = {}, fall = ok => { for (const d of Object.keys(b)) if (b[d] && ok(d)) { show[d] = (show[d] || 0) + b[d]; fell[d] = (fell[d] || 0) + b[d]; b[d] = 0; } };
  for (const t of txs.filter(t => t.d > today && t.d <= end).sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : (x.k !== 'e') - (y.k !== 'e'))) {
    fall(d => d < t.d); if (t.k === 'e') { const v = Math.min(cr, t.a); cr -= v; b[sd(t.d)] = (b[sd(t.d)] || 0) + t.a - v; continue; }
    let v = t.a; if (t.k === 't') for (const d of Object.keys(fell).sort()) { const x = Math.min(v, fell[d]); fell[d] -= x; v -= x; } cr += eat(v, () => true);
  }
  fall(d => d <= end); return Object.entries(show).filter(([d, a]) => a && d <= end).sort();
}
test('C 3.000 random cards: each row is that statement alone, and the forecast takes the same', () => {
  let many = 0, late2 = 0;
  for (let z = 0; z < 3000; z++) {
    const R = rng(91 + z * 7919), k = {id: 'the', t: 'credit', o: 0, st: 1 + R(28), pd: 1 + R(28)}; if (k.pd === k.st) k.pd = k.st % 28 + 1;
    const today = C.addD('2026-12-20', R(60)), txs = Array.from({length: 1 + R(9)}, () => { const d = C.addD(today, R(140) - 110), a = (1 + R(40)) * 1e5, c = R(10); return c < 6 ? {k: 'e', a, c: 'mua', w: 'the', d} : c < 9 ? {k: 't', a, w: 'nh', to: 'the', d} : {k: 'i', a, c: 'hoan', w: 'the', d}; });
    const K = {...k, ...C.card(k, txs, today)}, later = txs.filter(t => t.d > today), got = C.cardDue(K, later, new Set(['nh']), today).map(x => [x.d, x.a]), want = rows(k, txs, today, K.due < today ? today : K.due).filter(x => x[0] <= K.due);
    A.deepEqual(got, want, JSON.stringify({z, k, today, txs})); many += got.length > 1; late2 += got.filter(x => x[0] < today).length > 1;
    const f = C.forecast({today, n: 60, start: 0, wallets: [{id: 'nh', t: 'bank'}, k], txs, rec: [], debts: [], cards: [K]}), sum = (l, d) => l.reduce((s, x) => s + (d(x) ? 1 : 0) * (Array.isArray(x) ? x[1] : -x.a), 0); A.equal(sum(f.ev.filter(e => e.kind === 'card'), e => e.d <= (K.due < today ? today : K.due)), sum(got, () => true), 'forecast ' + z);
  }
  A.ok(many > 300 && late2 > 50, `${many} ${late2}`);
});
test('D everyday spending: an item on hold takes nothing out, one in use takes one entry a period at most', () => {
  const W = [{id: 'tm', t: 'cash'}, {id: 'nh', t: 'bank'}], lunch = Array.from({length: 35}, (_, i) => ({k: 'e', a: 1e5, c: 'an', w: 'tm', n: 'Ăn trưa', d: C.addD(N2, -i - 1)})), r = {id: 'r', k: 'e', a: 1e5, c: 'an', w: 'nh', n: 'Đăng ký mua sữa', f: 'm', dd: 7, next: '2027-01-07'}, a = (rec, l = lunch) => C.dailySpend(l, rec, W, N2).a;
  for (const rec of [[], [r], [{...r, off: true}], [{...r, w: 'tm', off: true}]]) A.equal(a(rec), 1e5);
  /* a monthly bill typed by hand is still left out, by its name when the amount moved, and only once a month */
  const bill = [['2026-12-09', 12e5]].map(([d, v]) => ({k: 'e', a: v, c: 'an', w: 'nh', n: 'đăng ký MUA SỮA', d})); A.equal(a([{...r, a: 1e6}], [...lunch, ...bill]), 1e5); A.ok(C.dailySpend([...lunch, ...bill, ...['2026-12-15', '2026-12-20'].map(d => ({...bill[0], d, a: 3e5}))], [{...r, a: 1e6}], W, N2).a > 1e5);
  for (let z = 0; z < 500; z++) {
    const R = rng(7 + z * 104729), l = Array.from({length: 60 + R(60)}, () => ({k: 'e', a: (1 + R(4)) * 1e5, c: ['an', 'mua'][R(2)], w: ['tm', 'nh'][R(2)], n: '', d: C.addD(N2, -1 - R(80))})), it = {id: 'r', k: 'e', a: (1 + R(4)) * 1e5, c: 'an', w: ['tm', 'nh'][R(2)], n: 'x', f: ['w', 'm'][R(2)], dd: 9, next: '2027-01-09'};
    const none = C.dailySpend(l, [], W, N2), off = C.dailySpend(l, [{...it, off: true}], W, N2), on = C.dailySpend(l, [it], W, N2); A.deepEqual(off, none); A.ok(on.a <= none.a); const most = it.f === 'w' ? it.a / 7 : 2 * it.a / (7 * (on.weeks - 2)); A.ok(none.a - on.a <= most + 1001, JSON.stringify([z, none, on, it]));
  }
});

/* ---------- V2.14.4: fourth independent review ---------- */
const N4 = '2027-01-02', W4 = [{id: 'nh', t: 'bank'}, {id: 'tm', t: 'cash'}], R4 = o => ({id: 'r', k: 'e', a: 5e5, c: 'mang', w: 'nh', n: 'Combo', f: 'w', next: N4, ...o}), e4 = (id, d, a, o) => ({id, k: 'e', a, c: 'mang', w: 'nh', n: 'Combo', d, s: 1, ...o}), own4 = (txs, rec, today = N4) => [...C.periodsIn(new Set(txs), rec, txs, txs.map(t => t.d).sort()[0], today)].map(t => t.id).sort();
const mix = (l, R) => l.map(x => [R(1e6), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
test('R4-01 what a foreign repayment takes off follows the days: each step worked out by hand', () => {
  const X = (id, d, o, ca, a) => ({id, k: 'x', b: 'd', o, d, ca, a, cu: 'USD', s: +id.slice(1)}), D = {id: 'd', dir: 'borrow', cu: 'USD', a: 5e6, ca: 200, d: '2027-01-01'}, a = X('a1', '2027-01-01', 1, 100, 26e5), b = X('b2', '2027-01-05', 1, 100, 24e5), m = (l, from) => Object.fromEntries(C.fxCosts(D, l, from));
  A.deepEqual(m([a, b, X('c3', '2027-01-02', -1, 100, 1)]), {c3: 26e5}); A.deepEqual(m([a, b, X('c3', '2027-01-06', -1, 100, 1)]), {c3: 25e5}); A.deepEqual(m([X('c3', '2027-01-06', -1, 100, 1), b, a]), {c3: 25e5});
  /* 50 on 02/01 at 26.000; then 50 x 26.000 + 100 x 24.000 = 3.700.000 for 150 USD, so 60 USD take 1.480.000 */
  A.deepEqual(m([a, b, X('c3', '2027-01-02', -1, 50, 1), X('d4', '2027-01-06', -1, 60, 1)]), {c3: 13e5, d4: 148e4}); A.deepEqual(m([a, b, X('c3', '2027-01-02', -1, 50, 13e5), X('d4', '2027-01-06', -1, 60, 1)], '2027-01-03'), {d4: 148e4});
  A.equal(C.fxCosts(D, [a, b, X('c3', '2026-12-31', -1, 100, 1)]), null); /* before anything was lent */
});
test('R4-03 a split bill is one period, whichever part carries the link; only that bill is left out', () => {
  const ds = ['2026-11-28', '2026-12-05', '2026-12-12', '2026-12-19', '2026-12-26'], rec = [R4()], bill = (cats, who) => ds.flatMap((d, i) => cats.map(([c, a], j) => e4(`${i}${j}`, d, a, {c, h: 'h' + i, ...(j === who ? {r: 'r:' + d} : {})}))), daily = l => C.dailySpend(l, rec, W4, N4).a;
  A.equal(daily(bill([['mang', 5e5]], 0)), 0); for (const who of [0, 1, 2]) A.equal(daily(bill([['mang', 1e5], ['vui', 3e5], ['an', 1e5]], who)), 0);
  /* other spending on the same day, in the same category, or in another split bill, still counts: 700.000 a week */
  const other = ds.map((d, i) => e4('z' + i, d, 7e5, {n: 'Khác', c: 'vui'})), split = ds.flatMap((d, i) => [e4('y' + i, d, 3e5, {n: '', c: 'vui', h: 'o' + i}), e4('w' + i, d, 4e5, {n: '', c: 'an', h: 'o' + i})]); A.equal(daily([...bill([['mang', 1e5], ['vui', 4e5]], 0), ...other]), 1e5); A.equal(daily([...bill([['mang', 1e5], ['vui', 4e5]], 0), ...split]), 1e5);
  /* written by hand with no link: known by the whole bill or by its part, once */
  const hand = ds.flatMap((d, i) => [e4('a' + i, d, 1e5, {h: 'h' + i}), e4('b' + i, d, 4e5, {c: 'vui', h: 'h' + i})]); A.equal(daily(hand), 0); A.equal(own4(hand, rec).length, 10); A.ok(daily(hand.map(t => ({...t, nr: 'r:' + t.d}))) > 0);
  /* and no double notice for a split bill written by hand on the very day */
  const f = C.forecast({today: '2027-01-02', n: 30, start: 1e7, wallets: W4, rec, debts: [], cards: [], txs: [e4('p', N4, 1e5, {h: 'q'}), e4('q', N4, 4e5, {c: 'vui', h: 'q'})]}); A.deepEqual(f.twins.map(x => [x.key, x.t]), [['r:' + N4, 'p']]);
});
test('R4-04 the right entry stands for a period: which one is checked by id, not only that two orders agree', () => {
  const ds = ['2026-11-28', '2026-12-05', '2026-12-12', '2026-12-19', '2026-12-26'], R = rng(5), ids = (l, rec = [R4()]) => { const first = own4(l, rec); for (let i = 0; i < 12; i++) A.deepEqual(own4(mix(l, R).map((t, i) => ({...t, s: i})), rec), first); return first; };
  const two = ds.flatMap((d, i) => [e4('right' + i, d, 5e5), e4('other' + i, d, 15e5)]); A.deepEqual(ids(two), ds.map((_, i) => 'right' + i)); A.equal(C.dailySpend(two, [R4()], W4, N4).a, 214000);
  A.deepEqual(ids([e4('named', ds[1], 52e4), e4('amount', ds[1], 5e5, {n: 'Khác'})]), ['named']); /* the name counts for more than the amount alone */
  A.deepEqual(ids([e4('near', ds[1], 15e5), e4('exact', '2026-12-07', 5e5)]), ['exact']); /* one bill for the period of 05/12: the right amount two days later, not the other amount on the day, which is a week from any other period */
  A.deepEqual(ids([e4('exact', ds[1], 5e5), e4('wallet', ds[1], 5e5, {w: 'tm'}), e4('cat', ds[1], 5e5, {c: 'an'})]), ['exact']);
  A.deepEqual(ids([e4('no', ds[1], 5e5, {nr: 'r:' + ds[1]}), e4('other', ds[1], 15e5)]), ['other']); A.deepEqual(ids([e4('no', ds[1], 5e5, {nr: 'r:' + ds[1]})]), []); A.deepEqual(ids(two, [R4({off: true})]), []);
  A.deepEqual(ids(ds.flatMap((d, i) => [e4('l' + i, d, 5e5, {r: 'r:' + d}), e4('x' + i, d, 5e5)])), []); /* every period has its linked entry */
  const same = ds.flatMap((d, i) => [e4('a' + i, d, 5e5), e4('b' + i, d, 5e5)]); A.equal(own4(same, [R4()]).length, 5); /* one bill for a period */
  /* two items of one name and two amounts each take their own, over month and year ends */
  const p = [R4(), R4({id: 'q', a: 15e5})]; A.equal(ids(two, p).length, 10); A.equal(C.dailySpend(two, p, W4, N4).a, 0); A.equal(C.dailySpend(two, [...p].reverse(), W4, N4).a, 0);
  for (let z = 0; z < 300; z++) { const R = rng(z * 7919 + 3), l = Array.from({length: 20 + R(30)}, (_, i) => e4('t' + i, C.addD(N4, -1 - R(70)), (1 + R(4)) * 25e4, {n: ['Combo', '', 'Khác'][R(3)], c: ['mang', 'an'][R(2)], ...(R(4) ? {} : {h: 'h' + R(6)})})), rec = [R4({f: ['w', 'm'][R(2)]}), R4({id: 'q', a: 1e6, n: 'Khác'})], a = C.dailySpend(l, rec, W4, N4); for (let i = 0; i < 4; i++) A.deepEqual(C.dailySpend(mix(l, R).map((t, i) => ({...t, s: i})), mix(rec, R), W4, N4), a, 'z' + z); }
});
test('R4-05 cards paying each other, before, on and after the day: the same as a plain count over all cards, in any order', () => {
  const T0 = '2027-01-20', N = ['v', 'm', 'j'], W = [{id: 'nh', t: 'bank'}, {id: 'v', t: 'credit', st: 10, pd: 25}, {id: 'm', t: 'credit', st: 10, pd: 15}, {id: 'j', t: 'credit', st: 20, pd: 5}], run = (txs, n, order = N, today = T0) => C.forecast({today, n, start: 1e7, wallets: W, txs, rec: [], debts: [], cards: order.map(id => { const w = W.find(w => w.id === id); return {...w, n: id, ...C.card(w, txs.filter(t => t.d <= today), today)}; })});
  const buy = e4('b', '2027-01-03', 2e6, {w: 'v'}), to = (d, a, w = 'm') => ({id: 'p' + d, k: 't', a, w, to: 'v', d});
  for (const o of [N, [...N].reverse()]) { for (const d of ['2027-01-22', '2027-01-25', '2027-01-27', '2027-02-12']) for (const a of [2e6, 5e5]) A.equal(run([buy, to(d, a)], 60, o).end, 8e6, d + a); A.deepEqual(evs(run([buy, to('2027-01-27', 2e6)], 60, o)), [['2027-01-25', -2e6]]); A.deepEqual(evs(run([buy, to('2027-01-22', 2e6)], 60, o)), [['2027-02-15', -2e6]]); A.deepEqual(evs(run([buy, to('2027-01-27', 5e5)], 60, o)), [['2027-01-25', -2e6]]); A.deepEqual(evs(run([buy, to('2027-01-27', 3e6)], 60, o)), [['2027-01-25', -2e6], ['2027-02-15', -1e6]]); }
  const late = run([buy, to('2027-01-27', 2e6)], 30).slips; A.deepEqual(late.map(x => [x.due, x.d, x.a]), [['2027-01-25', '2027-01-27', 2e6]]); A.equal(run([buy, to('2027-01-27', 2e6)], 30, N, '2027-01-27').end, 8e6);
  for (let z = 0; z < 700; z++) {
    const R = rng(z * 104729 + 11), txs = Array.from({length: 2 + R(14)}, (_, i) => { const d = C.addD(T0, R(130) - 55), a = (1 + R(40)) * 1e5, w = N[R(3)], k = R(7); return {id: 't' + i, s: i, d, a, c: 'an', n: '', ...(k < 3 ? {k: 'e', w} : k < 4 ? {k: 'i', w} : k < 5 ? {k: 't', w: 'nh', to: w} : {k: 't', w: N[(N.indexOf(w) + 1 + R(2)) % 3], to: w})}; });
    const f = run(txs, 90), g = run(txs, 30); A.deepEqual(f.line.slice(0, 31), g.line); A.deepEqual(run(txs, 90, [...N].reverse()).line, f.line);
    const K = Object.fromEntries(N.map(id => { const w = W.find(w => w.id === id), k = C.card(w, txs.filter(t => t.d <= T0), T0), open = {}; for (const x of k.lates || []) open[x.d] = (open[x.d] || 0) + x.a; if (k.bill > (k.late || 0)) open[k.due] = (open[k.due] || 0) + k.bill - (k.late || 0); return [id, {w, open, rest: k.debt - k.bill, extra: k.extra || 0, early: 0, aside: 0}]; }));
    /* the day a charge falls due, counted day by day: the first statement day on or after it, then the first due day after that */
    const due = (w, d) => { let x = d; while (+x.slice(8) !== w.st) x = C.addD(x, 1); do x = C.addD(x, 1); while (+x.slice(8) !== w.pd); return x; }, put = (k, d, a) => { const v = Math.min(k.extra, a), u = due(k.w, d); k.extra -= v; if (a > v) k.open[u] = (k.open[u] || 0) + a - v; };
    for (const id of N) if (K[id].rest > 0) { const k = C.card(K[id].w, txs.filter(t => t.d <= T0), T0), u = due(K[id].w, k.stmt ? C.addD(k.stmt, 1) : T0); K[id].open[u] = (K[id].open[u] || 0) + K[id].rest; }
    let cash = 1e7; const line = [];
    for (let i = 0; i <= 90; i++) {
      const d = C.addD(T0, i), l = i ? txs.filter(t => t.d === d) : [], left = new Map(); for (const t of l) if (t.k === 't') { const k = K[t.to], v = Math.min(k.early, t.a); k.early -= v; left.set(t, t.a - v); }
      for (const t of l) if (t.k === 'e') put(K[t.w], d, t.a); else if (t.k === 't') { const v = t.a - left.get(t); if (t.w === 'nh') cash -= left.get(t); else { put(K[t.w], d, t.a); K[t.w].aside += v; } }
      /* V2.14.5: money already counted for another card's due day goes along with the debt (aside). What is set aside beyond the debt comes back to who paid. Until then this count made R5-02's mistake too */
      const owes = k => Object.values(k.open).reduce((s, a) => s + a, 0), spare = k => { const v = Math.max(0, k.aside - owes(k)); k.aside -= v; return v; };
      for (const t of l) if (t.k !== 'e') { const k = K[t.k === 'i' ? t.w : t.to]; let a = t.k === 'i' ? t.a : left.get(t); for (const u of Object.keys(k.open).sort()) { const v = Math.min(a, k.open[u]); k.open[u] -= v; a -= v; } k.extra += a; const v = spare(k); if (t.k === 't' && t.w !== 'nh') K[t.w].aside += v; else cash += v; }
      for (const id of N) cash += spare(K[id]);
      for (const id of N) for (const u of Object.keys(K[id].open).sort()) if (u <= d && K[id].open[u]) { const v = Math.min(K[id].aside, K[id].open[u]); K[id].aside -= v; cash -= K[id].open[u] - v; K[id].early += K[id].open[u]; K[id].open[u] = 0; } line.push(cash);
    }
    A.deepEqual(f.line, line, 'z' + z);
  }
});
test('R4-06 each statement knows what is entered ahead for it', () => {
  const T0 = '2027-01-20', w = {id: 'the', t: 'credit', st: 10, pd: 25}, old = e4('a', '2026-12-06', 1e6, {w: 'the'}), now = e4('b', '2027-01-03', 2e6, {w: 'the'}), pay = (a, d = '2027-01-22', from = 'nh') => ({id: 'p' + d + a, k: 't', a, w: from, to: 'the', d}), due = (...l) => { const k = {...w, ...C.card(w, [old, now], T0)}; return C.cardDue(k, l, new Set(['nh']), T0, new Set(['the', 'm'])).map(x => [x.d, x.left, x.by.map(p => [p.d, p.a])]); };
  const O = '2026-12-25', J = '2027-01-25', D = '2027-01-22'; A.deepEqual(due(), [[O, 1e6, []], [J, 2e6, []]]); A.deepEqual(due(pay(1e6)), [[O, 0, [[D, 1e6]]], [J, 2e6, []]]); A.deepEqual(due(pay(4e5)), [[O, 6e5, [[D, 4e5]]], [J, 2e6, []]]);
  A.deepEqual(due(pay(15e5)), [[O, 0, [[D, 1e6]]], [J, 15e5, []]].map((x, i) => i ? [J, 15e5, [[D, 5e5]]] : x)); A.deepEqual(due(pay(3e6)), [[O, 0, [[D, 1e6]]]]); A.deepEqual(due(pay(1e6, '2027-01-22', 'm')), due(pay(1e6))); A.deepEqual(due(pay(4e5), pay(6e5, '2027-01-28')), [[O, 0, [[D, 4e5], ['2027-01-28', 6e5]]], [J, 2e6, []]]); A.deepEqual(due(pay(3e6, '2027-01-29')), [[O, 0, [['2027-01-29', 1e6]]], [J, 0, [['2027-01-29', 2e6]]]]);
});

/* ---------- V2.14.5: fifth independent review ---------- */
test('R5-02 one debt takes cash once through two or three cards: money is conserved, seen from any day', () => {
  const T0 = '2027-01-20', E = '2027-07-20', N = ['v', 'm', 'j'], W = [{id: 'nh', t: 'bank'}, {id: 'v', t: 'credit', st: 10, pd: 25}, {id: 'm', t: 'credit', st: 10, pd: 15}, {id: 'j', t: 'credit', st: 20, pd: 5}];
  const at = (txs, today, end, order = N, debts = []) => C.forecast({today, n: C.days(today, end), start: 1e7 - txs.reduce((s, t) => s + (t.w === 'nh' && t.d <= today ? t.a : 0), 0), wallets: W, txs, rec: [], debts, cards: order.map(id => { const w = W.find(w => w.id === id); return {...w, n: id, ...C.card(w, txs, today)}; })});
  const t = (d, a, w, to) => ({id: d + w + to, k: 't', d, a, w, to, n: ''}), buy = (a, w = 'v', d = '2027-01-03') => e4('b' + w + d, d, a, {w}), days = ['2027-01-20', '2027-01-27', '2027-02-01'];
  const same = (txs, end, want) => { for (const o of [N, [...N].reverse()]) for (const d of days) A.equal(at(txs, d, end, o).end, want, d); }, late = t('2027-01-27', 2e6, 'm', 'v');
  for (const a of [5e5, 1e6, 2e6]) { same([buy(2e6), late, t('2027-02-01', a, 'nh', 'm')], '2027-02-19', 8e6); same([buy(2e6), late, t('2027-02-20', a, 'nh', 'm')], '2027-02-25', 8e6); }
  same([buy(2e6), late, t('2027-02-01', 3e6, 'nh', 'm')], '2027-02-19', 7e6); /* 1.000.000 too much is money on the card */
  same([buy(2e6), late, buy(1e6, 'm', '2027-02-02'), t('2027-02-05', 1e6, 'nh', 'm')], '2027-02-19', 7e6); /* the card's own debt is still paid */
  same([buy(2e6), t('2027-01-26', 2e6, 'nh', 'm'), late], '2027-02-19', 8e6); /* the source card was paid before it paid */
  same([buy(2e6), late, {id: 'r', k: 'i', d: '2027-02-02', a: 5e5, w: 'm', c: 'khac', n: ''}], '2027-02-19', 85e5); /* a refund on the source card */
  same([buy(2e6), late, t('2027-02-18', 2e6, 'j', 'm'), t('2027-02-25', 2e6, 'nh', 'j')], '2027-03-10', 8e6); /* three cards, each after its day */
  same([buy(2e6), late, t('2027-02-18', 2e6, 'v', 'm'), t('2027-02-26', 2e6, 'nh', 'v')], '2027-03-30', 8e6); /* round and back */
  /* the same when a card pays a person late, and the bank pays the card */
  const debt = {id: 'd', dir: 'borrow', who: 'H', a: 2e6, left: 0, d: '2026-12-01', due: '2027-01-25'}, px = {id: 'p', k: 'x', b: 'd', o: -1, a: 2e6, w: 'm', d: '2027-01-27', n: ''}; for (const a of [0, 1e6, 2e6]) A.equal(at([px, ...(a ? [t('2027-02-01', a, 'nh', 'm')] : [])], T0, '2027-02-19', N, [debt]).end, 8e6);
  /* End far after every due day = start, less what the wallet paid, less what is really still owed. No forecast rule is used to work that out */
  for (let z = 0; z < 1200; z++) {
    const R = rng(z * 104729 + 5), txs = Array.from({length: 3 + R(14)}, (_, i) => { const d = C.addD(T0, R(120) - 50), a = (1 + R(40)) * 1e5, w = N[R(3)], k = R(6); return {id: 't' + i, s: i, d, a, c: 'an', n: '', ...(k < 2 ? {k: 'e', w} : k < 4 ? {k: 't', w: 'nh', to: w} : {k: 't', w: N[(N.indexOf(w) + 1 + R(2)) % 3], to: w})}; });
    const want = 1e7 - txs.reduce((s, t) => s + (t.w === 'nh' ? t.a : 0), 0) - N.reduce((s, id) => s + Math.max(0, txs.reduce((s, t) => s + (t.w === id ? t.a : 0) - (t.to === id ? t.a : 0), 0)), 0);
    for (const v of [0, 7, 26, 70]) A.equal(at(txs, C.addD(T0, v), E, v % 2 ? N : [...N].reverse()).end, want, `z${z} ${v}`);
  }
});
test('R5-03 one bill for two services: each part is its own period; one service in several categories stays one', () => {
  const D5 = '2027-01-05', rec = [R4({n: 'Wifi', a: 4e5, f: 'm', next: D5, dd: 5}), R4({id: 'q', n: 'Phim', c: 'vui', a: 6e5, f: 'm', next: D5, dd: 5})], a = e4('a', D5, 4e5, {h: 'h', n: 'Combo'}), b = e4('b', D5, 6e5, {h: 'h', n: 'Combo', c: 'vui'}), F = (txs, rc = rec, n = 30) => C.forecast({today: N4, n, start: 1e7, wallets: W4, rec: rc, debts: [], cards: [], txs}), tw = f => f.twins.map(x => [x.key, x.t, x.ids.join()]), K = 'r:' + D5, Q = 'q:' + D5;
  A.deepEqual(tw(F([a, b])), [[K, 'a', 'a'], [Q, 'b', 'b']]); A.equal(F([a, b]).end, 8e6);
  for (const [l, left] of [[[{...a, r: K}, {...b, nr: K}], [[Q, 'b', 'b']]], [[{...a, nr: Q}, {...b, r: Q}], [[K, 'a', 'a']]], [[{...a, r: K}, b], [[Q, 'b', 'b']]]]) A.deepEqual(tw(F(l)), left); /* the last one: linked by 2.14.4, still asked about */
  const both = [{...a, r: K, nr: Q}, {...b, r: Q, nr: K}]; A.deepEqual([F(both).end, tw(F(both))], [9e6, []]);
  /* everyday spending: what was linked alone takes only itself out; a linked bill takes all its parts */
  const ds = ['2026-11-28', '2026-12-05', '2026-12-12', '2026-12-19', '2026-12-26'], w = [R4()], l = nr => ds.flatMap((d, i) => [e4('a' + i, d, 5e5, {h: 'h' + i, r: 'r:' + d}), e4('b' + i, d, 7e5, {c: 'vui', n: '', h: 'h' + i, ...(nr ? {nr: 'r:' + d} : {})})]); A.equal(C.dailySpend(l(0), w, W4, N4).a, 0); A.equal(C.dailySpend(l(1), w, W4, N4).a, 1e5);
});
test('R5-04 a link alone does not make an entry interest: kinds are checked, and old ledgers are reported', () => {
  const p = {id: 'p', k: 'x', o: -1, b: 'd', a: 1e6, w: 'nh', d: N4}, fx = {...p, cu: 'USD', ca: 40, cr: 25000}, x = o => ({id: 'g', k: 'e', a: 1e5, c: 'laivay', w: 'nh', d: N4, g: 'p', ...o});
  A.ok(C.interest(x(), p)); A.ok(C.interest(x({k: 'i'}), fx)); A.ok(!C.interest(x({k: 'i'}), p)); A.ok(!C.interest(x({k: 't', to: 'tm'}), fx)); A.ok(!C.interest(x({to: 'tm'}), fx)); A.ok(!C.interest(x({g: 'z'}), p)); A.ok(C.interest(x({k: 'i'}), {...p, o: 1})); A.ok(!C.interest(x(), {...p, o: 1}));
  const H = (g, pay = p) => C.health({cfg: {}, 't2027-01': {tx: {p: pay, g}}}, {cats: {laivay: {k: 'e'}}, wallets: {nh: 1, tm: 1}, debts: {d: {id: 'd', dir: 'borrow', a: 2e6, d: '2027-01-01'}}, today: N4}).list.filter(x => x.kind === 'link').map(x => x.id); A.deepEqual(H(x()), []); A.deepEqual(H(x({k: 't', to: 'tm'})), ['g']); A.deepEqual(H(x({to: 'tm'}), fx), ['g']);
});

/* ---------- V2.14.6: sixth independent review ---------- */
/* A calendar of its own, day by day with Date.UTC: the statement a purchase falls in, and the day that one is due */
const utc = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10), isDay = (d, n) => { const [y, m, x] = d.split('-').map(Number); return x === Math.min(n, new Date(Date.UTC(y, m, 0)).getUTCDate()); }, plus = (d, n) => { const [y, m, x] = d.split('-').map(Number); return utc(y, m - 1, x + n); };
const dueDay = (w, d) => { while (!isDay(d, w.st)) d = plus(d, 1); do d = plus(d, 1); while (!isDay(d, w.pd)); return d; };
const NH6 = {id: 'nh', t: 'bank'}, V6 = (st, pd, id = 'v') => ({id, t: 'credit', st, pd}), set6 = (...a) => new Set(a);
const see6 = (w, txs, today, n = 30) => { const k = {...w, n: w.id, ...C.card(w, txs, today)}; return {k, dues: C.cardDue(k, txs.filter(t => t.d > today), set6('nh'), today, set6(w.id)).map(x => [x.d, x.a, x.left]), f: C.forecast({today, n, start: 1e7 - txs.reduce((s, t) => s + (t.w === 'nh' && t.d <= today ? t.a : 0), 0), wallets: [NH6, w], txs, rec: [], debts: [], cards: [k]})}; };
test('R6-01 a statement due on the day of the next one: due today, not late, not moved on', () => {
  const B = (d, a) => ({id: 'b' + d, k: 'e', c: 'an', n: '', w: 'v', d, a}), P = (d, a) => ({id: 'p' + d + a, k: 't', n: '', w: 'nh', to: 'v', d, a}), R = (d, a) => ({id: 'r' + d, k: 'i', c: 'khac', n: '', w: 'v', d, a}), w = V6(30, 29), two = [B('2027-01-22', 2e6), B('2027-02-03', 1e6)], at = (txs, day, n) => { const r = see6(w, txs, day, n); return [r.dues, r.k.late, r.f.line[0], r.f.end]; };
  for (const n of [30, 60, 90]) { A.deepEqual(at(two, '2027-02-27', n), [[['2027-02-28', 2e6, 2e6]], 0, 1e7, 7e6]); A.deepEqual(at(two, '2027-02-28', n), [[['2027-02-28', 2e6, 2e6], ['2027-03-29', 1e6, 1e6]], 0, 8e6, 7e6]); A.deepEqual(at(two, '2027-03-01', n), [[['2027-02-28', 2e6, 2e6], ['2027-03-29', 1e6, 1e6]], 2e6, 8e6, 7e6]); }
  const on = '2027-02-28', rest = ['2027-03-29', 1e6, 1e6];
  A.deepEqual(at([...two, P(on, 2e6)], on), [[rest], 0, 8e6, 7e6]); A.deepEqual(at([...two, P(on, 5e5)], on), [[[on, 15e5, 15e5], rest], 0, 8e6, 7e6]); A.deepEqual(at([...two, P(on, 25e5)], on), [[['2027-03-29', 5e5, 5e5]], 0, 75e5, 7e6]);
  A.deepEqual(at([...two, R(on, 5e5)], on), [[[on, 15e5, 15e5], rest], 0, 85e5, 75e5]); A.deepEqual(at([...two, P('2027-03-03', 1e6)], on), [[[on, 2e6, 1e6], rest], 0, 8e6, 7e6]);
  /* three statements at once: one late, one due today, one to come */
  A.deepEqual(at([B('2026-12-20', 4e5), ...two], on), [[['2027-01-29', 4e5, 4e5], [on, 2e6, 2e6], rest], 4e5, 76e5, 66e5]);
  /* money owed from before the ledger is asked for on its day too, as on any other card, and never called late */
  const k = C.card({...w, o: -2e6, s: Date.parse('2027-02-02T05:00:00Z')}, [], on); A.deepEqual([k.now, k.late, C.cardDue({...w, ...k}, [], set6('nh'), on).map(x => [x.d, x.a])], [2e6, 0, [[on, 2e6]]]); A.equal(C.card({...w, o: -2e6, s: Date.parse('2027-02-02T05:00:00Z')}, [], '2027-03-01').late, 0);
});
test('R6-01 every pair of days over two years, on, before and after the due day', () => {
  let n = 0; for (const y of [2027, 2028]) for (let m = 0; m < 12; m++) for (let st = 1; st <= 31; st++) for (let pd = 1; pd <= 31; pd++) {
    const w = V6(st, pd), buy = utc(y, m, 1), due = dueDay(w, buy), txs = [{id: 'b', k: 'e', c: 'an', n: '', w: 'v', d: buy, a: 2e6}];
    for (const i of [-1, 0, 1]) { const k = C.card(w, txs, plus(due, i)), o = C.cardDue({...w, ...k}, [], set6('nh'), plus(due, i)); n++; if (k.late !== (i > 0 ? 2e6 : 0) || (i >= 0 && !o.some(x => x.d === due && x.left === 2e6))) A.fail(`st ${st} pd ${pd} bought ${buy} due ${due} seen ${i}: ${JSON.stringify([k.late, o])}`); }
  } A.equal(n, 24 * 961 * 3);
});
test('R6-01 random cards with month ends and one day for both, several statements, refunds, part payments and payments ahead: the same as a plain count', () => {
  const D0 = '2027-01-01'; let hit = 0;
  for (let z = 0; z < 2500; z++) {
    const R = rng(z * 7907 + 3), st = R(2) ? 27 + R(5) : 1 + R(31), pd = R(3) ? Math.max(1, st - R(4)) : 1 + R(31), w = V6(st, pd), base = plus(D0, R(700)), txs = Array.from({length: 2 + R(9)}, (_, i) => { const k = R(7), d = plus(base, R(150) - 75), a = (1 + R(30)) * 1e5; return {id: 't' + i, n: '', c: 'an', d, a, ...(k < 4 ? {k: 'e', w: 'v'} : k < 6 ? {k: 't', w: 'nh', to: 'v'} : {k: 'i', w: 'v'})}; });
    /* half of the books are seen on a day something is due */
    const dues = [...new Set(txs.filter(t => t.k === 'e').map(t => dueDay(w, t.d)))], today = R(2) && dues.length ? dues[R(dues.length)] : plus(base, R(60) - 20), {k, dues: got, f} = see6(w, txs, today, 60); if (isDay(today, st) && dues.includes(today)) hit++;
    const open = {}; let extra = 0, cash = 1e7 - txs.reduce((s, t) => s + (t.w === 'nh' && t.d <= today ? t.a : 0), 0); const off = a => { for (const d of Object.keys(open).sort()) { const v = Math.min(a, open[d]); open[d] -= v; a -= v; } extra += a; }, put = t => { const v = Math.min(extra, t.a), d = dueDay(w, t.d); extra -= v; open[d] = (open[d] || 0) + t.a - v; };
    for (const t of txs) if (t.d <= today && t.k === 'e') put(t); for (const t of txs) if (t.d <= today && t.k !== 'e') off(t.a);
    const left = d => Object.entries(open).filter(([x, a]) => a && x < d).sort().map(([d, a]) => ({d, a})); A.deepEqual([k.lates, k.late], [left(today), left(today).reduce((s, x) => s + x.a, 0)], 'late z' + z); if (!txs.some(t => t.d > today)) A.deepEqual(got.map(x => [x[0], x[2]]), left(plus(k.due, 1)).map(x => [x.d, x.a]), 'dues z' + z);
    const line = [], gone = []; for (let i = 0; i <= 60; i++) { const d = plus(today, i), l = i ? txs.filter(t => t.d === d) : []; for (const t of l) if (t.k === 'e') put(t);
      /* what was taken on its day with no payment entered is that same money when the payment comes */
      for (const t of l) if (t.k !== 'e') { let a = t.a; if (t.k === 't') { for (const g of gone) { const v = Math.min(a, g.a); g.a -= v; a -= v; } cash -= a; } off(a); } for (const x of Object.keys(open).sort()) if (x <= d && open[x]) { cash -= open[x]; gone.push({a: open[x]}); open[x] = 0; } line.push(cash); }
    A.deepEqual(f.line, line, `line z${z} st ${st} pd ${pd} today ${today}`);
  } A.ok(hit > 150, 'too few on the day itself: ' + hit);
});
test('R6-01 three cards paying each other, month ends and one day for both: seen later, the days to come are the same', () => {
  const N = ['v', 'm', 'j'], D0 = '2027-01-20'; let plain = 0;
  for (let z = 0; z < 700; z++) {
    const R = rng(z * 3571 + 17), W = [NH6, ...N.map(id => { const st = R(3) ? 28 + R(4) : 1 + R(31); return V6(st, R(3) ? Math.max(1, st - R(3)) : 1 + R(31), id); })], txs = Array.from({length: 3 + R(10)}, (_, i) => { const w = N[R(3)], k = R(z % 2 ? 6 : 5); return {id: 't' + i, s: i, n: '', c: 'an', d: plus(D0, R(100) - 50), a: (1 + R(40)) * 1e5, ...(k < 3 ? {k: 'e', w} : k < 5 ? {k: 't', w: 'nh', to: w} : {k: 't', w: N[(N.indexOf(w) + 1 + R(2)) % 3], to: w})}; });
    const see = (today, order) => C.forecast({today, n: C.days(today, '2027-06-20'), start: 1e7 - txs.reduce((s, t) => s + (t.w === 'nh' && t.d <= today ? t.a : 0), 0), wallets: W, txs, rec: [], debts: [], cards: order.map(id => { const w = W.find(w => w.id === id); return {...w, n: id, ...C.card(w, txs, today)}; })}).line, a = see(D0, N);
    for (const i of [8, 11, 39, 40, 70]) { const b = see(plus(D0, i), i % 2 ? N : [...N].reverse()); A.equal(b.at(-1), a.at(-1), `z${z} day ${i}`);
      /* a card that has paid late for another took nothing from the wallets yet, while ahead of it the money is counted on the day that was missed: so the days between are compared only when no card pays a card */
      if (!txs.some(t => t.k === 't' && t.w !== 'nh')) { A.equal(b[0], a[i], `z${z} that day ${i}`); plain++; }
      /* each card's statements, counted from its own entries */
      for (const w of W.slice(1)) { const own = txs.filter(t => t.d <= plus(D0, i)), k = C.card(w, own, plus(D0, i)), open = {}; let paid = own.reduce((s, t) => s + (t.to === w.id ? t.a : 0), 0); for (const t of own) if (t.w === w.id) { const d = dueDay(w, t.d); open[d] = (open[d] || 0) + t.a; } const left = Object.keys(open).sort().map(d => { const v = Math.min(paid, open[d]); paid -= v; return [d, open[d] - v]; }).filter(x => x[1] && x[0] <= k.due); A.deepEqual(C.cardDue({...w, ...k}, [], set6('nh'), plus(D0, i)).map(x => [x.d, x.left]), left, `z${z} ${w.id} ${i}`); } }
  } A.ok(plain > 1500, String(plain));
});
