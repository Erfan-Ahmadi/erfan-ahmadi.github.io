// node shot.cjs <html file> <out.png> [width] [height] [scale]
const { chromium } = require('playwright'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
(async () => { const [f, out, w = '1280', h = '720', s = '1'] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +s });
  const bad = []; p.on('requestfailed', (r) => bad.push(r.url().slice(0, 90))); p.on('pageerror', (e) => bad.push('pageerror ' + e.message));
  await p.goto(pathToFileURL(path.resolve(f)).href, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: out, fullPage: process.argv[7] === 'full' }); if (bad.length) console.log('failed:', bad.slice(0, 5).join(' | ')); await b.close(); })().catch((e) => { console.error(e); process.exit(1); });
