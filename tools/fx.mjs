/* Gets Vietcombank's public exchange rates and writes a small file the app reads from its own address.
   Usage: node tools/fx.mjs <data folder>...   Like tools/gold.mjs it only copies a public list. Vietcombank asks for at most one call in five minutes. */
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const SRC = 'https://portal.vietcombank.com.vn/Usercontrols/TVPortal.TyGia/pXML.aspx';
const num = s => { const n = Number(String(s ?? '').replace(/,/g, '').trim() || NaN); return n > 0 && n < 2e5 ? n : null; };
/* dong for one unit: sell = what the bank asks, buy = what it pays in cash, or by transfer when it takes no cash */
export function parse(xml, now, old) {
  const out = {v: 1, src: 'Vietcombank', at: now.toISOString(), sell: {}, buy: {}};
  for (const [, s] of xml.matchAll(/<Exrate\s([^>]*?)\/?>/g)) {
    const a = Object.fromEntries([...s.matchAll(/(\w+)\s*=\s*"([^"]*)"/g)].map(m => [m[1], m[2].trim()])), k = a.CurrencyCode, v = num(a.Sell), b = num(a.Buy) ?? num(a.Transfer); if (!/^[A-Z]{3}$/.test(k || '') || !v) continue;
    const was = old?.sell?.[k]; if (was && (v < was * .7 || v > was * 1.4)) throw new Error(`${k} jumped from ${was} to ${v}, not taken`);
    if (b && b > v) throw new Error(`${k}: buying ${b} above selling ${v}`); out.sell[k] = v; if (b) out.buy[k] = b;
  }
  if (!(out.sell.USD >= 1e4 && out.sell.USD <= 6e4) || !out.sell.EUR) throw new Error('No usable USD or EUR rate'); return out;
}
export const same = (a, b) => !!a && JSON.stringify([a.sell, a.buy, a.hist, a.days]) === JSON.stringify([b.sell, b.buy, b.hist, b.days]) && Date.parse(b.at) - Date.parse(a.at) < 6 * 36e5;
/* the last prices seen in each month, for the chart of past months; the current month is overwritten until it ends */
export const withHist = (n, old) => { const ym = new Date(Date.parse(n.at) + 7 * 36e5).toISOString().slice(0, 7), h = {...old?.hist, [ym]: n.sell}; return {...n, hist: Object.fromEntries(Object.keys(h).sort().slice(-120).map(k => [k, h[k]]))}; };
/* the last prices of each of the last 90 days in Vietnam, for entries written down later */
export const withDays = (n, old) => { const d = new Date(Date.parse(n.at) + 7 * 36e5).toISOString().slice(0, 10), h = {...old?.days, [d]: n.sell}; return {...n, days: Object.fromEntries(Object.keys(h).sort().slice(-90).map(k => [k, h[k]]))}; };
async function main(dirs) {
  const r = await fetch(SRC, {headers: {accept: 'application/xml,text/xml,*/*', 'user-agent': 'Mozilla/5.0 (compatible; exchange-rate-file)'}, signal: AbortSignal.timeout(20000)}); if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const x = await r.text(); console.log(x.slice(0, 4000));
  for (const d of dirs) { const f = join(d, 'fx.json'); let old = null; try { old = JSON.parse(readFileSync(f, 'utf8')); } catch {} const n = withDays(withHist(parse(x, new Date(), old), old), old); if (same(old, n)) { console.log(f, 'unchanged'); continue; } mkdirSync(d, {recursive: true}); writeFileSync(f, JSON.stringify(n) + '\n'); console.log(f, n); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exit(1); });
