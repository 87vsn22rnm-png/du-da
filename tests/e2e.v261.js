/* V2.6.1: the installed iPhone app reaches the bottom of the screen */
module.exports = ({T, A, seed, NOW}) => {
const open = async (p, h, standalone = true, scr = 956) => { const c = p.context(), q = await c.newPage(); q.setDefaultTimeout(6000); await q.setViewportSize({width: 440, height: h}); const s = await c.newCDPSession(q); await s.send('Emulation.setSafeAreaInsetsOverride', {insets: {top: 62, bottom: 34}});
  await q.addInitScript(([a, b]) => { Object.defineProperty(navigator, 'standalone', {value: a}); Object.defineProperty(screen, 'height', {value: b}); Object.defineProperty(screen, 'width', {value: 440}); }, [standalone, scr]); await q.clock.setFixedTime(NOW); await q.goto(p.url().split('#')[0]); await q.waitForSelector('.net'); await q.waitForTimeout(600); return q; };
const end = (q, s) => q.evaluate(s => Math.round(document.querySelector(s).getBoundingClientRect().bottom), s);
T('FR1', 'iPhone báo thiếu chiều cao: thanh điều hướng và bảng nhập chạm đáy màn hình; máy báo đúng thì không đổi', async p => {
  const q = await open(p, 894); A.equal(await end(q, '.nb'), 956); A.equal(await end(q, 'main'), await q.evaluate(() => Math.round(document.querySelector('.nb').getBoundingClientRect().top))); await q.locator('.net').click(); await q.waitForTimeout(400); A.equal(await end(q, '.sh'), 956);
  const label = await q.evaluate(() => { const r = document.createRange(), b = document.querySelector('.nb button'); r.selectNodeContents(b); return 956 - r.getBoundingClientRect().bottom; }); A.ok(label < 40, `label ${label}`); await q.close();
  for (const a of [[956], [860], [700], [894, false]]) { const x = await open(p, ...a); A.equal(await end(x, '.nb'), a[0], String(a)); await x.close(); }
}, {docs: seed});
};
