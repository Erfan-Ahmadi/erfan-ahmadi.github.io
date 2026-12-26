// node castle.cjs <html> <outdir> spec...   spec = name:mode:yaw:pitch:dist:ty:w:h:back[:spin[:opacity]]
const { chromium } = require('playwright'); const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
(async () => {
  const [html, outdir, ...specs] = process.argv.slice(2); fs.mkdirSync(outdir, { recursive: true });
  const browser = await chromium.launch({ args: ['--enable-unsafe-webgpu', '--disable-gpu-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto(pathToFileURL(path.resolve(html)).href + '#present'); await page.waitForFunction(() => typeof cur !== 'undefined' && cur && PRES.on);
  await page.waitForFunction(() => LEGO.state === 'ready' || LEGO.state === 'failed', null, { timeout: 180000 });
  console.log('lego', await page.evaluate(() => LEGO.state + ' ' + (LEGO.why || '')));
  await page.evaluate(() => cancelAnimationFrame(raf));
  for (const spec of specs) {
    const [name, mode, yaw, pitch, dist, ty, w, h, back, spin = '0', opacity = '20'] = spec.split(':'); const t0 = Date.now();
    const url = await page.evaluate(async (o) => {
      for (let i = 0; i < (o.mode === 'racy' ? 3 : 2); i++) { LEGO.render({ ...LEGO.VIEW0, mode: o.mode, yaw: o.yaw, pitch: o.pitch, dist: o.dist, ty: o.ty, w: o.w, h: o.h, pixel: 1, k: 4, spin: o.spin, opacity: o.opacity, reveal: 1, lift: 0, back: legoBack(hexRgb(o.back)) }); await Promise.race([LEGO.settled(), new Promise((r) => setTimeout(r, 120000))]); }
      return LEGO.canvas.toDataURL('image/png');
    }, { mode, yaw: +yaw, pitch: +pitch, dist: +dist, ty: +ty, w: +w, h: +h, back: '#' + back, spin: +spin, opacity: +opacity });
    fs.writeFileSync(path.join(outdir, name + '.png'), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')); console.log(name, Date.now() - t0, 'ms');
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
