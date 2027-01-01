/* A small static server and a phone-sized browser. BASE is a sub-folder, as on GitHub Pages. */
const http = require('http'), fs = require('fs'), path = require('path');
const {chromium, devices} = require('playwright');
const ROOT = path.join(__dirname, '..');
const T = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.csv': 'text/csv'};
const serve = (mounts, swap = {}) => new Promise(ok => { const s = http.createServer((q, r) => {
  let u = decodeURIComponent(new URL(q.url, 'http://x').pathname), m = Object.keys(mounts).sort((a, b) => b.length - a.length).find(m => u.startsWith(m)); if (!m) { r.writeHead(404); return r.end(); }
  let f = path.join(mounts[m], u.slice(m.length) || 'index.html'); if (f.endsWith('/')) f += 'index.html';
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); for (const k in swap) if (f.endsWith(k)) b = Buffer.from(swap[k](b.toString()));
  r.writeHead(200, {'content-type': T[path.extname(f)] || 'text/plain', 'cache-control': 'no-store'}); r.end(b); }).listen(0, () => ok({s, url: `http://localhost:${s.address().port}`, swap, stop: () => { s.close(); s.closeAllConnections(); }})); });
const phone = devices['iPhone 13']; delete phone.defaultBrowserType;
const pad = async (p, a) => { if (!await p.locator('.pad').count()) await p.click('.amt .a0'); for (const c of String(a)) await p.click(`.pad button[aria-label="${c}"]`); };
const docs = (p, k = 'sotc-may') => p.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}'), k);
const txs = async p => Object.entries(await docs(p)).filter(([k]) => k !== 'cfg').flatMap(([m, v]) => Object.entries(v.tx || {}).filter(([, t]) => t).map(([id, t]) => ({...t, id, m})));
module.exports = {ROOT, serve, chromium, phone, pad, docs, txs};
