// node matte.cjs: cut the castle out of its black and white renders (true transparency), all versions of one camera on one crop, and make the flickering version
const { chromium } = require('playwright'); const fs = require('node:fs');
const A = 'assets/'; const data = (f) => 'data:image/png;base64,' + fs.readFileSync(A + f).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.evaluate(() => {
    window.load = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = src; });
    window.px = async (src) => { const im = await load(src), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
    window.matte = async (k, w) => { const K = await px(k), Wd = await px(w), n = K.width * K.height, o = new ImageData(K.width, K.height);
      for (let i = 0; i < n; i++) { const j = i * 4; let a = 1 - ((Wd.data[j] - K.data[j]) + (Wd.data[j + 1] - K.data[j + 1]) + (Wd.data[j + 2] - K.data[j + 2])) / 765; a = Math.min(1, Math.max(0, a)); if (a < 0.012) { o.data[j + 3] = 0; continue; }
        o.data[j] = Math.min(255, K.data[j] / a); o.data[j + 1] = Math.min(255, K.data[j + 1] / a); o.data[j + 2] = Math.min(255, K.data[j + 2] / a); o.data[j + 3] = Math.round(a * 255); }
      return o; };
    window.bbox = (im) => { let x0 = im.width, y0 = im.height, x1 = 0, y1 = 0; for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (im.data[(y * im.width + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; };
    window.png = (im, bb, scale = 1) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').putImageData(im, 0, 0); const d = document.createElement('canvas'); d.width = Math.round(bb[2] * scale); d.height = Math.round(bb[3] * scale); const g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, bb[0], bb[1], bb[2], bb[3], 0, 0, d.width, d.height); return d.toDataURL('image/png'); };
    window.M = {};
  });
  const put = async (name, k, w) => p.evaluate(async ([name, k, w]) => { M[name] = await matte(k, w); return [M[name].width, M[name].height]; }, [name, data(k), data(w)]);
  await put('a', 'a_k.png', 'a_w.png'); await put('r', 'r_k.png', 'r_w.png'); await put('o', 'o_k.png', 'o_w.png'); await put('b', 'b_k.png', 'b_w.png'); await put('bo', 'bo_k.png', 'bo_w.png');
  const out = await p.evaluate(() => {
    const pad = (bb, m, im) => { const x0 = Math.max(0, bb[0] - m), y0 = Math.max(0, bb[1] - m), x1 = Math.min(im.width, bb[0] + bb[2] + m), y1 = Math.min(im.height, bb[1] + bb[3] + m); return [x0, y0, x1 - x0, y1 - y0]; };
    const bbA = pad(bbox(M.a), 6, M.a), bbB = pad(bbox(M.b), 6, M.b), sc = 0.62;
    let s = 4242; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const mix = (B, pWrong) => { const a = M.a, r = M.r, g = new ImageData(new Uint8ClampedArray(a.data), a.width, a.height);
      for (let by = 0; by < a.height; by += B) for (let bx = 0; bx < a.width; bx += B) { if (rnd() > pWrong) continue; for (let y = by; y < Math.min(a.height, by + B); y++) for (let x = bx; x < Math.min(a.width, bx + B); x++) { const j = (y * a.width + x) * 4; g.data[j] = r.data[j]; g.data[j + 1] = r.data[j + 1]; g.data[j + 2] = r.data[j + 2]; g.data[j + 3] = r.data[j + 3]; } }
      return g; };
    return { bbA, bbB, sc, files: { 'castle-clean': png(M.a, bbA, sc), 'castle-wrong': png(M.r, bbA, sc), 'castle-solid': png(M.o, bbA, sc), 'castle-flicker': png(mix(16, 0.5), bbA, sc), 'castle-flicker-fine': png(mix(9, 0.5), bbA, sc), 'castle-flicker-big': png(mix(26, 0.55), bbA, sc), 'castle-side': png(M.b, bbB, sc), 'castle-side-solid': png(M.bo, bbB, sc) } };
  });
  for (const [k, v] of Object.entries(out.files)) fs.writeFileSync(A + k + '.png', Buffer.from(v.split(',')[1], 'base64'));
  const dims = {}; for (const k of Object.keys(out.files)) { const buf = fs.readFileSync(A + k + '.png'); dims[k] = [buf.readUInt32BE(16), buf.readUInt32BE(20), Math.round(buf.length / 1024) + 'K']; }
  fs.writeFileSync(A + 'dims.json', JSON.stringify(dims)); console.log(JSON.stringify({ bbA: out.bbA, bbB: out.bbB, dims })); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
