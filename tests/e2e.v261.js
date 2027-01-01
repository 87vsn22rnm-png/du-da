/* V2.6.1: the installed iPhone app reaches the bottom of the screen */
module.exports = ({T, A, seed, NOW, settings}) => {
const open = async (p, h, standalone = true, scr = 956, inner = 0) => { const c = p.context(), q = await c.newPage(); q.setDefaultTimeout(6000); await q.setViewportSize({width: 440, height: h}); const s = await c.newCDPSession(q); await s.send('Emulation.setSafeAreaInsetsOverride', {insets: {top: 62, bottom: 34}});
  await q.addInitScript(([a, b, i]) => { if (i) Object.defineProperty(window, 'innerHeight', {value: i}); Object.defineProperty(navigator, 'standalone', {value: a}); Object.defineProperty(screen, 'height', {value: b}); Object.defineProperty(screen, 'width', {value: 440}); }, [standalone, scr, inner]); await q.clock.setFixedTime(NOW); await q.goto(p.url().split('#')[0]); await q.waitForSelector('.net'); await q.waitForTimeout(600); return q; };
T('HI1', 'Che số: chỉ che tổng tài sản ròng, các số khác vẫn hiện, nhớ sau khi mở lại', async p => {
  await settings(p); await p.click('.sh [role=radio]:has-text("Chỉ tổng tài sản")'); await p.click('.shh button:has-text("Đóng")'); await p.waitForSelector('.sh', {state: 'detached'}); const was = await p.textContent('.io'); A.match(was, /\d/); await p.click('[aria-label="Ẩn tổng tài sản"]'); A.match(await p.textContent('.net .big'), /^•+ đ$/); A.equal(await p.textContent('.io'), was); await p.reload(); A.match(await p.textContent('.net .big'), /^•+ đ$/); A.ok(!(await p.textContent('.page')).replace(await p.textContent('.net'), '').includes('•'));
  await p.click('.net'); A.match(await p.textContent('.sh .zone .n'), /•/); A.match(await p.textContent('.sh'), /Tổng số dư ví6\.000\.000/); await p.click('.sh button:has-text("Đóng")'); for (const t of ['Giao dịch', 'Báo cáo', 'Kế hoạch']) { await p.click(`.nb button:has-text("${t}")`); A.ok(!(await p.textContent('.page')).includes('•')); }
  await p.click('.nb button:has-text("Tổng quan")'); await p.click('[aria-label="Hiện tổng tài sản"]'); A.match(await p.textContent('.net .big'), /6\.000\.000/);
}, {docs: seed});
const end = (q, s) => q.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().bottom), s);
T('FR1', 'iPhone báo thiếu chiều cao: thanh điều hướng và bảng nhập chạm đáy màn hình; máy báo đúng thì không đổi', async p => {
  const q = await open(p, 894); A.equal(await end(q, '.nb'), 956); A.equal(await end(q, 'main'), await q.evaluate(() => Math.round(document.querySelector('.nb').getBoundingClientRect().top))); await q.locator('.net').click(); await q.waitForTimeout(400); A.equal(await end(q, '.sh'), 956);
  const label = await q.evaluate(() => { const r = document.createRange(), b = document.querySelector('.nb button'); r.selectNodeContents(b); return 956 - r.getBoundingClientRect().bottom; }); A.ok(label < 40, `label ${label}`); await q.close();
  /* as seen on a real iPhone: innerHeight is right, the layout is short */
  const r = await open(p, 894, true, 956, 956); A.equal(await end(r, '.nb'), 956); await r.evaluate(() => dispatchEvent(new Event('resize'))); await r.waitForTimeout(500); A.equal(await end(r, '.nb'), 956); await r.click('.add'); await r.waitForTimeout(400); A.equal(await end(r, '.sh'), 956); await r.click('.shh button'); await r.click('[aria-label="Cài đặt"]'); A.match(await r.textContent('#khung'), /440×956, 956, 894, 894, lề 62\/34, bù 62\/62/); await r.close();
  for (const a of [[956], [840], [700], [894, false]]) { const x = await open(p, ...a); A.equal(await end(x, '.nb'), a[0], String(a)); await x.close(); }
}, {docs: seed});
};
