/* Gets PNJ's public gold prices and writes a small file the app reads from its own address.
   Usage: node tools/gold.mjs <data folder>...   Knows nothing about any user: it only copies a public price list.
   A file is rewritten when a price changes, or once it is six hours old, so the site is not rebuilt for nothing. */
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const SRC = 'https://edge-api.pnj.io/ecom-frontend/v1/get-gold-price?zone=00', CODE = {sjc: 'SJC', nhan: 'N24K', n24: '24K', n22: '22K', n18: '75', n14: '58.5'}, MUST = ['sjc', 'nhan'];

/* PNJ gives thousands of dong for one chi; anything odd stops here rather than reaching the app */
export function parse(o, now, old) {
  if (!Array.isArray(o?.data)) throw new Error('Unexpected answer');
  const out = {v: 1, src: 'PNJ', at: now.toISOString(), upd: '', buy: {}, sell: {}}, m = /^(\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d)/.exec(o.updateDate || ''); if (m) out.upd = `${m[3]}-${m[2]}-${m[1]}T${m[4]}:${m[5]}:00+07:00`;
  for (const [k, code] of Object.entries(CODE)) {
    const r = o.data.find(r => r.masp === code), b = Math.round(r?.giamua * 1000), s = Math.round(r?.giaban * 1000);
    if (!(b >= 1e6 && b <= 1e8) && !MUST.includes(k)) continue;
    if (!(b >= 1e6 && b <= 1e8)) throw new Error(`Bad buying price for ${code}: ${r?.giamua}`);
    const was = old?.buy?.[k]; if (was && (b < was * .7 || b > was * 1.4)) throw new Error(`${code} jumped from ${was} to ${b}, not taken`);
    out.buy[k] = b; if (s >= b && s <= b * 1.5) out.sell[k] = s;
  }
  return out;
}
export const same = (a, b) => !!a && JSON.stringify([a.buy, a.sell, a.upd, a.hist]) === JSON.stringify([b.buy, b.sell, b.upd, b.hist]) && Date.parse(b.at) - Date.parse(a.at) < 6 * 36e5;
/* the last prices seen in each month, for the chart of past months; the current month is overwritten until it ends */
export const withHist = (n, old) => { const ym = new Date(Date.parse(n.at) + 7 * 36e5).toISOString().slice(0, 7), h = {...old?.hist, [ym]: n.buy}; return {...n, hist: Object.fromEntries(Object.keys(h).sort().slice(-120).map(k => [k, h[k]]))}; };
async function main(dirs) {
  const r = await fetch(SRC, {headers: {accept: 'application/json', 'user-agent': 'Mozilla/5.0 (compatible; gold-price-file)'}, signal: AbortSignal.timeout(20000)}); if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const o = await r.json(); console.log((o.data || []).map(x => `${x.masp} ${x.tensp} ${x.giamua}/${x.giaban}`).join('\n'), '\n' + o.updateDate);
  for (const d of dirs) { const f = join(d, 'gold.json'); let old = null; try { old = JSON.parse(readFileSync(f, 'utf8')); } catch {} const n = withHist(parse(o, new Date(), old), old); if (same(old, n)) { console.log(f, 'unchanged'); continue; } mkdirSync(d, {recursive: true}); writeFileSync(f, JSON.stringify(n) + '\n'); console.log(f, n); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
