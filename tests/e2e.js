/* Regression run in Chromium with an iPhone 13 profile. Usage: node tests/e2e.js [first id only] */
const fs = require('fs'), path = require('path'), os = require('os'), A = require('node:assert/strict');
const {ROOT, serve, chromium, phone, pad, docs, txs} = require('./lib');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-')), cases = [], T = (id, name, f, o = {}) => cases.push({id, name, f, o});
const NOW = '2026-12-15T10:00:00';
const seed = () => ({cfg: {started: true, wallets: {tm: {n: 'Tiền mặt', t: 'cash', o: 1000000, s: 1}, nh: {n: 'Ngân hàng', t: 'bank', o: 5000000, s: 2}}}});
const save = p => p.click('.pad .ok, .sh.tx .ft .btn'), cat = (p, n) => p.click(`.cg button:has-text("${n}")`), toast = p => p.textContent('.toast p');
const add = async (p, a, c, k) => { await p.click('.add'); if (k) await p.click(`.shh [role=radio]:has-text("${k}")`); await pad(p, a); if (c) await cat(p, c); await save(p); await p.waitForSelector('.sh', {state: 'detached'}); };
const bal = async (p, w) => { await p.click('.nb button:has-text("Tổng quan")'); return +(await p.locator(`.row:has(b:text-is("${w}")) .am`).last().textContent()).replace(/\./g, '').replace('−', '-'); };
const sums = async p => { await p.click('.nb button:has-text("Báo cáo")'); return (await p.locator('.sum3 b').allTextContents()).map(s => +s.replace(/\./g, '')); };
const undo = p => p.click('.toast button:has-text("Hoàn tác")'), openRow = async (p, n) => { await p.click('.nb button:has-text("Giao dịch")'); await p.locator('.row', {hasText: n}).first().click(); };
const plan = async (p, n) => { await p.click('.nb button:has-text("Kế hoạch")'); await p.click(`.field .seg button:has-text("${n}")`); };
const settings = async p => { await p.click('.nb button:has-text("Tổng quan")'); await p.click('[aria-label="Cài đặt"]'); };
const bk = async p => { await p.click('text=Sao lưu ngay'); const g = p.locator('.sh.bk [role=switch]:has-text("Đặt mật khẩu")'); if (await g.getAttribute('aria-checked') === 'true') await g.click(); return dl(p, '.sh.bk .ft .btn'); };
const dl = async (p, sel) => { const [d] = await Promise.all([p.waitForEvent('download'), p.click(sel)]); const f = path.join(TMP, d.suggestedFilename()); await d.saveAs(f); return f; };

T(1, 'Thêm, sửa, xóa khoản thu', async p => {
  await add(p, 2500000, 'Lương', 'Thu'); A.equal(await bal(p, 'Tiền mặt'), 3500000);
  await openRow(p, 'Lương'); await p.click('[aria-label="Xóa hết số"]'); await pad(p, 3000000); await save(p); A.equal(await bal(p, 'Tiền mặt'), 4000000);
  await openRow(p, 'Lương'); await p.click('[aria-label="Xóa khoản này"]'); A.equal(await bal(p, 'Tiền mặt'), 1000000); A.equal((await txs(p)).length, 0);
});
T(2, 'Thêm, sửa, xóa khoản chi', async p => {
  await add(p, 50000, 'Ăn uống'); A.equal(await bal(p, 'Tiền mặt'), 950000);
  await openRow(p, 'Ăn uống'); await cat(p, 'Cà phê'); await p.click('[aria-label="Xóa hết số"]'); await pad(p, 30000); await save(p); A.equal(await bal(p, 'Tiền mặt'), 970000); A.equal((await txs(p))[0].c, 'cf');
  await openRow(p, 'Cà phê'); await p.click('[aria-label="Xóa khoản này"]'); A.equal(await bal(p, 'Tiền mặt'), 1000000);
});
T(3, 'Chuyển ví: đổi số dư, không tính thu chi', async p => {
  await add(p, 400000, null, 'Chuyển ví'); A.equal(await bal(p, 'Ngân hàng'), 4600000); A.equal(await bal(p, 'Tiền mặt'), 1400000); A.deepEqual(await sums(p), []. concat([0, 0, 0]));
});
T(4, 'Hoàn tác thêm, sửa, xóa', async p => {
  await add(p, 50000, 'Ăn uống'); await undo(p); A.equal((await txs(p)).length, 0);
  await add(p, 60000, 'Ăn uống'); await openRow(p, 'Ăn uống'); await p.click('[aria-label="Xóa hết số"]'); await pad(p, 90000); await save(p); await undo(p); A.equal((await txs(p))[0].a, 60000);
  await openRow(p, 'Ăn uống'); await p.click('[aria-label="Xóa khoản này"]'); await undo(p); A.equal((await txs(p))[0].a, 60000); A.equal(await bal(p, 'Tiền mặt'), 940000);
});
T(5, 'Chuyển giao dịch qua tháng khác, hoàn tác', async p => {
  await add(p, 50000, 'Ăn uống'); await openRow(p, 'Ăn uống'); await p.fill('#tx-d', '2026-11-20'); await save(p);
  let l = await txs(p); A.equal(l.length, 1); A.equal(l[0].m, 't2026-11'); A.equal(await bal(p, 'Tiền mặt'), 950000);
  await undo(p); l = await txs(p); A.equal(l.length, 1); A.equal(l[0].m, 't2026-12');
});
const loan = async (p, kind, who, a) => { await p.click('.add'); await p.click('.shh [role=radio]:has-text("Vay nợ")'); await p.click(`.four button:has-text("${kind}")`); await p.fill('#tx-who', who); await p.press('#tx-who', 'Enter'); await pad(p, a); await save(p); };
const pay = async (p, kind, a) => { await p.click('.add'); await p.click('.shh [role=radio]:has-text("Vay nợ")'); await p.click(`.four button:has-text("${kind}")`); await p.click('[aria-label="Xóa hết số"]'); await pad(p, a); await save(p); await p.waitForSelector('.sh', {state: 'detached'}); };
T(6, 'Cho vay và đi vay, không tính thu chi', async p => {
  await loan(p, 'Cho vay', 'Nam', 1000000); await loan(p, 'Đi vay', 'Hoa', 2000000); A.equal(await bal(p, 'Ngân hàng'), 6000000);
  const d = Object.values((await docs(p)).cfg.debts); A.deepEqual(d.map(x => [x.dir, x.a]), [['lend', 1000000], ['borrow', 2000000]]); A.deepEqual(await sums(p), [0, 0, 0]);
  await undo(p).catch(() => {}); A.equal(Object.values((await docs(p)).cfg.debts).filter(Boolean).length, 1); A.equal((await txs(p)).length, 1);
});
T(7, 'Trả nợ một phần', async p => { await loan(p, 'Đi vay', 'Hoa', 2000000); await pay(p, 'Trả nợ', 500000); A.match(await toast(p), /Còn nợ 1\.500\.000/); A.equal(await bal(p, 'Ngân hàng'), 6500000); A.deepEqual(await sums(p), [0, 0, 0]); });
T(8, 'Trả vượt gốc: tách lãi; xóa lần trả thì lãi đi theo', async p => {
  await loan(p, 'Đi vay', 'Hoa', 2000000); await pay(p, 'Trả nợ', 2300000); A.deepEqual(await sums(p), [0, 300000, 300000]); A.equal(await bal(p, 'Ngân hàng'), 4700000);
  const l = await txs(p), x = l.find(t => t.k === 'e'); A.equal(x.c, 'laivay'); A.equal(x.g, l.find(t => t.o === -1).id);
  await openRow(p, 'Trả nợ Hoa'); await p.click('[aria-label="Xóa khoản này"]'); A.equal((await txs(p)).length, 1); A.equal(await bal(p, 'Ngân hàng'), 7000000); await undo(p); A.equal((await txs(p)).length, 3); A.equal(await bal(p, 'Ngân hàng'), 4700000);
});
const withRec = () => { const d = seed(); d.cfg.rec = {r1: {k: 'e', a: 300000, c: 'mang', w: 'nh', n: 'Internet', f: 'm', next: '2026-12-15', dd: 15, s: 1}}; return d; };
T(9, 'Khoản định kỳ: ghi, sang kỳ sau, hoàn tác, xóa thì mở lại kỳ', async p => {
  await p.click('.btn.q:has-text("Ghi")'); await save(p); let d = await docs(p); A.equal(d.cfg.rec.r1.next, '2027-01-15'); A.equal((await txs(p))[0].r, 'r1:2026-12-15');
  await undo(p); d = await docs(p); A.equal(d.cfg.rec.r1.next, '2026-12-15'); A.equal((await txs(p)).length, 0);
  await p.click('.btn.q:has-text("Ghi")'); await save(p); await openRow(p, 'Internet'); await p.click('[aria-label="Xóa khoản này"]'); A.equal((await docs(p)).cfg.rec.r1.next, '2026-12-15');
}, {docs: withRec});
T(10, 'Chống ghi trùng một kỳ từ hai cửa sổ', async (p, c, url) => {
  const q = await c.newPage(); await q.clock.setFixedTime(NOW); await q.goto(url); for (const x of [p, q]) await x.click('.btn.q:has-text("Ghi")');
  await save(p); await p.waitForSelector('.toast'); await q.waitForTimeout(200); await save(q); A.match(await q.textContent('.err'), /đã được ghi|sửa ở cửa sổ khác/); if (/cửa sổ/.test(await q.textContent('.err'))) { await save(q); A.match(await q.textContent('.err'), /đã được ghi/); } A.equal((await txs(p)).length, 1);
}, {docs: withRec});
T(11, 'Hạn mức: đặt, trừ dần, báo vượt, bỏ', async p => {
  await plan(p, 'Hạn mức'); await p.locator('.row:has-text("Ăn uống")').click(); await p.fill('#b-v', '100000'); await p.click('.ft .btn'); A.equal((await docs(p)).cfg.bud.c.an, 100000);
  await add(p, 30000, 'Ăn uống'); A.match(await toast(p), /còn 70\.000/); await add(p, 90000, 'Ăn uống'); A.match(await toast(p), /vượt hạn mức 20\.000/);
  await p.click('.cr:has-text("Ăn uống")'); await p.click('text=Bỏ hạn mức này'); A.equal((await docs(p)).cfg.bud.c.an, null);
});
T(12, 'Để dành bằng hũ: số tiền cần có, có sẵn, mỗi tháng cần bao nhiêu; không tính là chi, ví không đổi', async p => {
  await plan(p, 'Hũ'); await p.click('.row:has-text("3 hũ")'); await p.click('.ft .btn'); await p.waitForSelector('.sh', {state: 'detached'}); A.equal(await p.locator('.field .seg button:has-text("Để dành")').count(), 0);
  await p.click('.cr:has-text("Để dành")'); await p.click('.shh button:has-text("Sửa")'); await p.fill('#j-n', 'Mua xe'); await p.fill('#j-g', '10000000'); A.equal(await p.locator('.sh .mon button').count(), 0); await p.fill('#j-e', '2027-06-15'); await p.fill('#j-o', '1000000'); await p.click('.ft .btn'); await p.waitForSelector('#j-n', {state: 'detached'});
  A.match(await p.textContent('.sh .zone'), /1\.000\.000.*10% của 10\.000\.000.*Mỗi tháng cần 1\.500\.000.*15\/6/); await p.click('.shh button:has-text("Đóng")'); A.match(await p.textContent('.cr:has-text("Mua xe")'), /10% của/); await p.click('text=Sửa tỷ lệ'); await p.click('.ft .btn'); await p.waitForSelector('.sh', {state: 'detached'}); A.match(await p.textContent('.cr:has-text("Mua xe")'), /10% của/);
  A.deepEqual(await sums(p), [0, 0, 0]); A.equal(await bal(p, 'Ngân hàng'), 5000000);
});
T('12b', 'Ví để dành của bản cũ: hiện như ví thường, đủ tiền, vẫn dùng và sửa được, sổ gốc không tự đổi', async p => {
  const was = JSON.stringify(await docs(p)); A.equal(await bal(p, 'Quỹ xe'), 3000000); A.match(await p.textContent('.page'), /Tổng số dư ví8\.000\.000/); await openRow(p, 'Chuyển ví'); await p.click('.shh button'); A.equal(JSON.stringify(await docs(p)), was);
  await p.click('.add'); await pad(p, 50000); await cat(p, 'Ăn uống'); await p.selectOption('#tx-w', 'q'); await save(p); await p.waitForSelector('.sh', {state: 'detached'}); A.equal(await bal(p, 'Quỹ xe'), 2950000); A.equal((await docs(p)).cfg.wallets.q.t, 'saving');
  await p.locator('.row:has(b:text-is("Quỹ xe"))').last().click(); await p.fill('#w-n', 'Sổ tiết kiệm'); await p.click('.ft .btn'); A.equal(await bal(p, 'Sổ tiết kiệm'), 2950000);
}, {docs: () => { const d = seed(); d.cfg.wallets.q = {n: 'Quỹ xe', t: 'saving', o: 2000000, goal: 50000000, due: '2027-12-31', s: 3}; d['t2026-12'] = {tx: {a: {k: 't', a: 1000000, w: 'nh', to: 'q', d: '2026-12-05', s: 1}}}; return d; }});
T(13, 'Số dư các ví khớp tính tay sau 60 thao tác ngẫu nhiên', async p => {
  const d = seed(), b = {tm: 1000000, nh: 5000000}; let s = 7; const r = n => (s = s * 16807 % 2147483647) % n;
  for (let i = 0; i < 60; i++) { const w = r(2) ? 'tm' : 'nh', o = w === 'tm' ? 'nh' : 'tm', a = 1000 * (1 + r(900)), k = 'eit'[r(3)], m = r(2) ? '11' : '12'; ((d['t2026-' + m] ||= {tx: {}}).tx)['q' + i] = {k, a, w, d: `2026-${m}-0${1 + r(9)}`, s: i, ...(k === 't' ? {to: o} : {c: k === 'e' ? 'an' : 'luong'})}; b[w] += k === 'i' ? a : -a; if (k === 't') b[o] += a; }
  await p.evaluate(d => localStorage.setItem('sotc-may', JSON.stringify(d)), d); await p.reload(); A.equal(await bal(p, 'Tiền mặt'), b.tm); A.equal(await bal(p, 'Ngân hàng'), b.nh);
});
let file;
T(14, 'Sao lưu JSON: đủ giao dịch, ví, danh mục, cài đặt, hạn mức, nợ, định kỳ', async p => {
  await add(p, 50000, 'Ăn uống'); await settings(p); file = await bk(p); const o = JSON.parse(fs.readFileSync(file)); A.equal(o.schema, 2); A.equal(o.n, 1); A.deepEqual(o.docs, await docs(p)); for (const k of ['rec', 'bud', 'cats', 'set', 'debts']) A.ok(o.docs.cfg[k], k);
}, {docs: () => { const d = withRec(); Object.assign(d.cfg, {bud: {all: 5}, cats: {zz: {k: 'e', n: 'Riêng', i: 'pill', c: 1}}, set: {start: 1}, debts: {d1: {dir: 'lend', who: 'A', a: 9}}}); return d; }});
T(15, 'Nhập bản sao lưu phiên bản 1', async p => {
  const f = path.join(TMP, 'v1.json'); fs.writeFileSync(f, JSON.stringify({app: 'so-thu-chi', v: 1, at: '2026-12-01T00:00:00Z', docs: {...seed(), 't2026-10': {tx: {a: {k: 'e', a: 200000, c: 'an', w: 'tm', d: '2026-10-05', n: 'Cũ'}}}}}));
  await p.setInputFiles('#s-file', f); A.match(await p.textContent('.sh'), /Giao dịch\s*1/); await p.click('.ft .btn'); await p.waitForSelector('.sh', {state: 'detached'}); A.equal(await bal(p, 'Tiền mặt'), 800000);
}, {docs: null});
T(16, 'Khôi phục: file lỗi không đụng sổ; tự giữ bản cũ; lấy lại được', async p => {
  await add(p, 50000, 'Ăn uống'); const was = JSON.stringify(await docs(p)); await settings(p);
  for (const [n, s] of [['a', '{"a":1}'], ['b', 'xx'], ['c', JSON.stringify({app: 'so-thu-chi', v: 2, n: 5, docs: seed()})]]) { const f = path.join(TMP, n + '.json'); fs.writeFileSync(f, s); await p.setInputFiles('#s-file', f); await p.waitForTimeout(80); A.equal(await p.locator('.sh.rest').count(), 0); }
  A.equal(JSON.stringify(await docs(p)), was);
  const f = path.join(TMP, 'e.json'); fs.writeFileSync(f, JSON.stringify({app: 'so-thu-chi', v: 2, schema: 2, docs: seed()})); await p.setInputFiles('#s-file', f); A.match(await p.textContent('.ft .btn'), /Thay 1 khoản/); await p.click('.ft .btn'); await p.waitForSelector('.sh', {state: 'detached'}); A.equal((await txs(p)).length, 0);
  await settings(p); await p.click('text=Bản lưu tự động'); await p.click('.row:has-text("Trước khi khôi phục")'); await p.click('.ft .btn'); await p.waitForSelector('.sh', {state: 'detached'}); A.equal((await txs(p)).length, 1);
});
T(17, 'Lỗi lưu trữ: không báo thành công, không đổi sổ, form còn nguyên', async p => {
  await p.evaluate(() => { const f = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'sotc-may' && window.full) throw new DOMException('x', 'QuotaExceededError'); return f.call(this, k, v); }; window.full = 1; });
  await p.click('.add'); await pad(p, 50000); await cat(p, 'Ăn uống'); await save(p); A.match(await p.textContent('.err'), /đầy/); A.equal(await p.locator('.toast').count(), 0); A.equal((await txs(p)).length, 0); A.match(await p.textContent('.amt output'), /50\.000/);
  await p.evaluate(() => { window.full = 0; }); await save(p); A.equal((await txs(p)).length, 1); A.equal(await bal(p, 'Tiền mặt'), 950000);
  await p.evaluate(() => { window.full = 1; }); await loan(p, 'Cho vay', 'Nam', 1000); A.match(await p.textContent('.err'), /đầy/); A.equal((await docs(p)).cfg.debts, undefined);
});
T('17b', 'Sổ hỏng hoặc biến mất: không coi là sổ trống, mở lại từ bản sao', async p => {
  await add(p, 50000, 'Ăn uống'); await p.waitForTimeout(600);
  await p.evaluate(() => localStorage.setItem('sotc-may', '{"cfg":')); await p.reload(); await p.waitForSelector('text=chưa đọc được'); A.equal(await p.evaluate(() => localStorage.getItem('sotc-may')), '{"cfg":'); await p.click('text=Mở lại bản sao này'); await p.waitForSelector('text=Gần đây'); A.equal((await txs(p)).length, 1);
  await p.waitForTimeout(500); await p.evaluate(() => localStorage.removeItem('sotc-may')); await p.reload(); await p.waitForSelector('text=Không thấy sổ'); await p.click('text=Mở lại bản sao này'); await p.waitForSelector('text=Gần đây'); A.equal((await txs(p)).length, 1);
});
T('17c', 'Hai cửa sổ: không ghi đè nhau', async (p, c, url) => {
  const q = await c.newPage(); await q.clock.setFixedTime(NOW); await q.goto(url); await add(p, 50000, 'Ăn uống'); await q.waitForSelector('.row:has-text("Ăn uống")');
  /* a window that missed the news */
  await q.evaluate(() => { const d = JSON.parse(localStorage.getItem('sotc-may')); d['t2026-12'].tx.z9 = {k: 'e', a: 1000, c: 'cf', w: 'tm', d: '2026-12-15'}; localStorage.setItem('sotc-may', JSON.stringify(d)); });
  await q.click('.add'); await pad(q, 7000); await cat(q, 'Đi chợ'); await save(q); A.match(await q.textContent('.err'), /cửa sổ khác/); await save(q); await q.waitForSelector('.toast'); A.deepEqual((await txs(q)).map(t => t.a).sort((a, b) => a - b), [1000, 7000, 50000]);
  await openRow(p, 'Cà phê'); await openRow(q, 'Cà phê'); await p.click('[aria-label="Xóa khoản này"]'); await q.waitForTimeout(150); await pad(q, 0); await save(q); A.match(await q.textContent('.err'), /sửa hoặc xóa/);
});
T(18, 'Mất mạng (chế độ đồng bộ giả lập): giữ hàng chờ, có trong sao lưu, tự gửi lại', async p => {
  A.equal(await p.evaluate(() => !!srv.docs['data/users/u1/cfg']), true); await p.evaluate(() => localStorage.setItem('DOWN', 1)); await add(p, 50000, 'Ăn uống'); await p.waitForSelector('text=chưa đồng bộ được'); A.equal(await bal(p, 'Tiền mặt'), 950000);
  await settings(p); const o = JSON.parse(fs.readFileSync(await bk(p))); A.equal(o.n, 1); A.match(await p.textContent('.sh'), /1 thay đổi đã lưu trên máy này/); await p.click('text=Đóng');
  await p.reload(); await p.waitForSelector('.row:has-text("Ăn uống")'); A.ok(await p.evaluate(() => localStorage.getItem('sotc-cho-data/users/u1'))); await p.evaluate(() => localStorage.removeItem('DOWN'));
  await p.waitForFunction(() => srv.docs['data/users/u1/t2026-12'], null, {timeout: 9000}); await p.waitForFunction(() => !localStorage.getItem('sotc-cho-data/users/u1'));
}, {cloud: 1});
T('18b', 'Đồng bộ: máy chủ từ chối thì khoản vẫn còn; hai thiết bị sửa một khoản thì hỏi', async p => {
  await add(p, 50000, 'Ăn uống'); await p.waitForFunction(() => srv.docs['data/users/u1/t2026-12']); await p.waitForTimeout(100);
  await p.evaluate(() => { srv.deny = 1; }); await add(p, 9000, 'Cà phê'); await p.waitForSelector('text=không nhận thay đổi'); A.ok(await p.evaluate(() => /9000/.test(localStorage.getItem('sotc-cho-data/users/u1')))); await p.evaluate(() => { srv.deny = 0; dispatchEvent(new Event('online')); }); await p.waitForFunction(() => Object.values(srv.docs['data/users/u1/t2026-12'].tx).length === 2);
  await p.evaluate(() => { srv.down = 1; }); await openRow(p, 'Ăn uống'); await p.click('[aria-label="Xóa hết số"]'); await pad(p, 70000); await save(p); await p.waitForTimeout(100);
  await p.evaluate(() => { const t = Object.values(srv.docs['data/users/u1/t2026-12'].tx).find(t => t.a === 50000); t.a = 60000; srv.down = 0; dispatchEvent(new Event('online')); });
  await p.waitForSelector('text=ghi khác nhau'); const amt = () => p.evaluate(() => Object.values(srv.docs['data/users/u1/t2026-12'].tx).map(t => t.a)); A.ok((await amt()).includes(60000)); await p.click('.strip button'); await p.click('text=Dùng bản máy này'); await p.waitForFunction(() => Object.values(srv.docs['data/users/u1/t2026-12'].tx).some(t => t.a === 70000));
}, {cloud: 1});
T('H', 'Kiểm tra dữ liệu: báo khoản nghi ngờ, không sửa', async p => {
  const was = JSON.stringify(await docs(p)); await settings(p); await p.click('text=Kiểm tra dữ liệu'); const s = await p.textContent('.sh'); A.match(s, /4 điểm cần xem lại/); A.match(s, /Có thể bị trùng/); A.match(s, /Thiếu danh mục/); A.match(s, /Không hợp lệ/); A.equal(JSON.stringify(await docs(p)), was);
}, {docs: () => ({...seed(), 't2026-12': {tx: {a: {k: 'e', a: 1000, c: 'an', w: 'tm', d: '2026-12-01'}, b: {k: 'e', a: 1000, c: 'an', w: 'tm', d: '2026-12-01'}, c: {k: 'e', a: 1000, w: 'tm', d: '2026-12-02'}, d: {k: 'e', a: '12', c: 'an', w: 'tm', d: '2026-12-02'}, e: {k: 'e', a: 5, c: 'an', w: 'xx', d: '2026-12-02'}}}})});
T(24, 'Khóa PIN: bật, băm, khóa lại, sai mã, tự khóa, tắt', async p => {
  const key = async s => { for (const c of s) await p.click(`.pinp button[aria-label="${c}"]`); }; await settings(p); await p.click('text=Khóa bằng mã'); await key('135790'); await key('135790'); await p.waitForSelector('.toast:has-text("Đã bật khóa")');
  const st = await p.evaluate(() => JSON.stringify(localStorage)); A.ok(!st.includes('135790')); A.ok(JSON.parse(JSON.parse(st)['sotc-khoa']).n >= 300000);
  await p.reload(); await p.waitForSelector('.lock'); A.equal(await p.locator('.row').count(), 0); A.ok(!(await p.textContent('body')).includes('1.000.000'));
  await key('111111'); await p.waitForSelector('text=Mã không đúng'); await key('135790'); await p.waitForSelector('.nb');
  await p.clock.setFixedTime('2026-12-15T10:02:00'); await p.waitForSelector('.lock', {timeout: 8000}); for (let i = 0; i < 5; i++) { await key('222222'); await p.waitForFunction(() => !/Đang kiểm tra/.test(document.querySelector('.lock p').textContent) && !document.querySelector('.dots i.on')); }
  A.match(await p.textContent('.lock'), /30 giây/); await key('135790'); await p.waitForSelector('text=Thử lại sau'); await p.clock.setFixedTime('2026-12-15T10:03:00'); await key('135790'); await p.waitForSelector('.nb');
  await settings(p); const o = fs.readFileSync(await bk(p), 'utf8'); A.ok(!/khoa|310000/.test(o)); await p.click('text=Khóa bằng mã'); await p.click('text=Tắt khóa'); await key('135790'); await p.waitForSelector('text=Đã tắt khóa'); await p.reload(); await p.waitForSelector('.nb');
});
T(25, 'Xuất Excel mở được, đủ sheet và số', async p => {
  await add(p, 50000, 'Ăn uống'); await settings(p); const f = await dl(p, 'text=Xuất ra Excel'); const r = require('child_process').execFileSync('python3', ['-I', '-c', 'import sys,openpyxl;w=openpyxl.load_workbook(sys.argv[1]);print(w.sheetnames,[c.value for c in w.worksheets[0][2]])', f]).toString(); A.match(r, /Giao dịch.*Theo tháng.*Ví/); A.match(r, /50000/);
});
T(26, 'PWA: manifest, icon, service worker đủ điều kiện cài', async (p, c, url) => {
  const m = await p.evaluate(async () => (await fetch('manifest.webmanifest')).json()); A.equal(m.display, 'standalone'); for (const i of m.icons) A.equal((await p.request.get(url + i.src)).status(), 200); A.ok(m.icons.some(i => i.sizes === '512x512') && m.icons.some(i => i.purpose === 'maskable'));
  await p.evaluate(() => navigator.serviceWorker.ready); const cdp = await c.newCDPSession(p); const e = await cdp.send('Page.getInstallabilityErrors'); A.deepEqual(e.installabilityErrors.filter(x => x.errorId !== 'in-incognito'), []);
});
T(27, 'Dùng khi không có mạng: mở, ghi, font', async (p, c, url, s) => {
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(400); s.stop(); await c.setOffline(true); await p.goto(url); await add(p, 50000, 'Ăn uống'); await p.reload(); A.equal((await txs(p)).length, 1); A.ok(await p.evaluate(async () => (await document.fonts.load('700 16px "Be Vietnam Pro"', 'Đủ')).length > 0));
}, {own: 1});
T(28, 'Có phiên bản mới: chờ người dùng bấm, sổ còn nguyên, cache cũ được dọn', async (p, c, url, s) => {
  await add(p, 50000, 'Ăn uống'); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); s.swap['sw.js'] = t => t.replace(/VERSION = '[^']+'/, "VERSION = '99.0.0'"); await p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update()); await p.waitForSelector('text=Có phiên bản mới'); const was = JSON.stringify(await docs(p));
  await Promise.all([p.waitForNavigation(), p.click('text=Cập nhật')]); await p.waitForSelector('.nb'); A.equal(JSON.stringify(await docs(p)), was); A.equal((await p.evaluate(() => caches.keys())).filter(k => k.includes('99.0.0')).length, 1); A.equal((await p.evaluate(() => caches.keys())).length, 1);
}, {own: 1});
T('28b', 'Mở sổ do chính mã V1.0 ghi ra', async (p, c, url) => {
  const old = path.join(TMP, 'v1'); fs.mkdirSync(old); require('child_process').execSync(`git archive v1.0.0 | tar x -C ${old}`, {cwd: ROOT}); const s = await serve({'/app/': old}); const o = await c.newPage(); await o.clock.setFixedTime(NOW); await o.goto(s.url + '/app/'); await o.fill('#ob-tm', '1000000'); await o.click('text=Bắt đầu ghi sổ'); await add(o, 45000, 'Ăn uống'); await loan(o, 'Cho vay', 'Nam', 100000); const raw = await o.evaluate(() => localStorage.getItem('sotc-may')); s.stop();
  await p.evaluate(r => localStorage.setItem('sotc-may', r), raw); await p.reload(); A.equal(await bal(p, 'Tiền mặt'), 955000); A.equal(await bal(p, 'Ngân hàng'), -100000); A.equal(await p.evaluate(() => localStorage.getItem('sotc-may')), raw); await add(p, 5000, 'Cà phê'); A.equal((await txs(p)).length, 3);
}, {docs: null});
T('CH', 'Bản TEST và bản chính cùng tên miền không dùng chung sổ hay cache', async (p, c, url, s) => {
  const q = await c.newPage(); await q.clock.setFixedTime(NOW); await q.goto(s.url + '/app/test/'); await q.waitForSelector('text=Bắt đầu ghi sổ'); await q.fill('#ob-tm', '7'); await q.click('text=Bắt đầu ghi sổ'); await q.evaluate(() => navigator.serviceWorker.ready); await q.waitForTimeout(400);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); A.equal(await bal(p, 'Tiền mặt'), 1000000); A.equal((await docs(q, 'test-sotc-may')).cfg.wallets.tm.o, 7); A.equal((await p.evaluate(() => caches.keys())).length, 2);
}, {own: 1});
try { require('./e2e.v2')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v21')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v22')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v23')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v23b')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v24')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v26')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v261')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v27')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v28')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v29')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v210')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v212')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v213')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v214')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v2141')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v2142')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v2143')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v2144')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v2145')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v2146')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v2147')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
try { require('./e2e.v2150')({T, A, fs, path, TMP, seed, save, cat, toast, add, bal, sums, undo, openRow, plan, settings, dl, bk, pad, docs, txs, NOW}); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }

/* a stand-in for the Claude database: same calls, kept in localStorage so that it survives a reload */
const CLOUD = seed => { const s = window.srv = {docs: JSON.parse(localStorage.getItem('SRV') || 'null') || {'data/users/u1/cfg': seed.cfg}, l: []}; const fire = () => { localStorage.setItem('SRV', JSON.stringify(s.docs)); s.l.forEach(f => f()); }, gate = () => { if (s.down || localStorage.getItem('DOWN')) throw Object.assign(new Error('net'), {code: 'unavailable'}); if (s.deny) throw Object.assign(new Error('no'), {code: 'permission_denied'}); }, mg = (a, b) => { const o = {...a}; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && o[k] && typeof o[k] === 'object' ? mg(o[k], b[k]) : b[k]; return o; };
  const cp = o => structuredClone(o), db = {doc: k => ({async get() { gate(); return {exists: k in s.docs, data: () => cp(s.docs[k])}; }, async set(o) { gate(); s.docs[k] = cp(o); fire(); }, async update(o) { gate(); if (!(k in s.docs)) throw Object.assign(new Error('x'), {code: 'invalid_argument'}); s.docs[k] = mg(s.docs[k], cp(o)); fire(); }, async delete() { gate(); delete s.docs[k]; fire(); }}), collection: b => ({onSnapshot(f) { const g = () => f({metadata: {fromCache: false}, docs: Object.keys(s.docs).filter(k => k.startsWith(b + '/')).map(k => ({id: k.slice(b.length + 1), data: () => cp(s.docs[k])}))}); s.l.push(g); setTimeout(g, 20); }})};
  window.claude = {use: async n => n === 'db' ? db : n === 'user' ? {id: async () => 'u1'} : null}; };
(async () => {
  const b = await chromium.launch(), only = process.argv[2], out = [], shared = await serve({'/app/': ROOT});
  const todo = cases.filter(c => !only || only.split(',').includes(String(c.id))).map((c, i) => ({...c, i})), one = async ({id, name, f, o, i}) => {
    const s = o.own ? await serve({'/app/test/': ROOT, '/app/': ROOT}) : shared, c = await b.newContext({...phone, acceptDownloads: true, locale: 'vi-VN'}), p = await c.newPage(), errs = [], url = s.url + '/app/'; p.setDefaultTimeout(6000);
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_INTERNET|Failed to load/.test(m.text()) && errs.push(m.text()));
    let r = 'PASS', why = '';
    try { await p.clock.setFixedTime(NOW); await p.addInitScript(() => { Navigator.prototype.canShare = undefined; });
      if (o.init) await p.addInitScript(o.init);
      if (o.cloud) await p.addInitScript(CLOUD, seed()); else if (o.docs !== null) await p.addInitScript(d => { if (!localStorage.getItem('made') && !/\/test\//.test(location.pathname)) { localStorage.setItem('made', 1); localStorage.setItem('sotc-may', JSON.stringify(d)); } }, (o.docs || seed)());
      await p.goto(url); await p.waitForSelector('.nb'); await f(p, c, url, s); A.deepEqual(errs, []); } catch (e) { r = 'FAIL'; why = String(e.message).split('\n').slice(0, 6).join(' | '); await p.screenshot({path: path.join(TMP, `fail-${id}.png`)}).catch(() => {}); }
    out[i] = {id, name, r, why}; console.log(r, id, name, why); await c.close(); if (o.own) s.stop(); };
  await Promise.all(Array.from({length: Math.min(4, os.cpus().length)}, async () => { while (todo.length) await one(todo.shift()); }));
  fs.writeFileSync(path.join(TMP, 'result.json'), JSON.stringify(out)); console.log(`${out.filter(x => x.r === 'PASS').length}/${out.length} PASS`, TMP); await b.close(); shared.stop(); process.exit(out.some(x => x.r !== 'PASS') ? 1 : 0);
})();
