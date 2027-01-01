/* V2.13: a trip paid from one jar */
module.exports = ({T, A, seed, save, cat, toast, undo, plan, settings, pad, docs, txs}) => {
const sh = p => p.textContent('.sh'), gone = (p, s = '.sh') => p.waitForSelector(s, {state: 'detached'}), ok = p => p.click('.ft .btn'), jar = async (p, n) => { await plan(p, 'Hũ'); return p.textContent(`.cr:has(b:has-text("${n}"))`); }, home = p => p.click('.nb button:has-text("Tổng quan")');
const docs0 = jars => () => { const d = seed(); d.cfg.trips = {t: {n: 'Đà Lạt', from: '2026-12-14', to: '2026-12-18', s: 1}}; if (jars) d.cfg.jars = {l: {a: {n: 'Sống', i: 'house', c: 0, s: 1}, b: {n: 'Du lịch', i: 'airplane-tilt', c: 4, s: 2}}, v: {'2026-12-01': {a: 80, b: 20}}, c: {an: 'a', cf: 'a'}}; d['t2026-12'] = {tx: {i: {k: 'i', a: 10000000, c: 'luong', w: 'nh', d: '2026-12-05', s: 1}, x: {k: 'e', a: 1000000, c: 'an', w: 'nh', d: '2026-12-14', l: 'Đà Lạt', n: 'Lẩu', s: 2}, y: {k: 'e', a: 300000, c: 'an', w: 'nh', d: '2026-12-06', s: 3}}}; return d; };
T('TJ1', 'Chuyến đi trừ vào một hũ: khoản đã ghi tính lại, khoản mới, đổi tên, hoàn tác, xóa chuyến', async p => {
  A.match(await jar(p, 'Sống'), /6\.700\.000/); await home(p); const was = JSON.stringify(await txs(p)); await p.click('.zone:has-text("Đà Lạt")'); await p.click('.shh button:has-text("Sửa")'); A.match(await sh(p), /hũ riêng/); await p.selectOption('#p-j', 'b'); await ok(p); await gone(p, '#p-n'); A.match(await sh(p), /Hũ Du lịch còn1\.000\.000/); A.equal(JSON.stringify(await txs(p)), was); await p.click('.shh button:has-text("Đóng")'); await gone(p); A.match(await jar(p, 'Sống'), /7\.700\.000/); A.match(await jar(p, 'Du lịch'), /1\.000\.000/);
  await p.click('.cr:has-text("Du lịch")'); A.match(await sh(p), /Chỉ dùng cho chuyến đi.*Chuyến đi trừ vào hũ này.*Đà Lạt.*Lẩu/); await p.click('.shh button:has-text("Đóng")'); await gone(p);
  await p.click('.add'); await pad(p, 200000); await cat(p, 'Cà phê'); await save(p); await gone(p); A.match(await toast(p), /Hũ Du lịch còn 800\.000/);
  await home(p); await p.click('.zone:has-text("Đà Lạt")'); await p.click('.shh button:has-text("Sửa")'); A.equal(await p.inputValue('#p-j'), 'b'); await p.fill('#p-n', 'Đà Lạt 2026'); await ok(p); await gone(p, '#p-n'); A.match(await sh(p), /Hũ Du lịch còn800\.000/); await p.click('text=Xóa chuyến đi'); await gone(p); A.match(await toast(p), /Đã xóa/); await undo(p); A.match(await jar(p, 'Du lịch'), /800\.000/);
  await p.click('text=Sửa tỷ lệ'); await p.click('[aria-label="Bỏ hũ Du lịch"]'); await p.fill('#j-p0', '100'); await ok(p); await gone(p); A.match(await jar(p, 'Sống'), /8\.500\.000/);
}, {docs: docs0(true)});
T('TJ2', 'Chưa lập hũ thì chuyến đi không có ô chọn hũ', async p => {
  await p.click('.zone:has-text("Đà Lạt")'); await p.click('.shh button:has-text("Sửa")'); A.equal(await p.locator('#p-j').count(), 0); await p.fill('#p-b', '5000000'); await ok(p); await gone(p, '#p-n'); A.match(await sh(p), /Còn 4\.000\.000/);
}, {docs: docs0(false)});
};
