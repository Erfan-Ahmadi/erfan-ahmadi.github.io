// ---------- the end: thanks (script beats 74 to 75c) ----------
// Erfan, 26 Dec: "Before I end this video. I want to say I was surprised by all the lovely comments made on my last
// video. It truly meant a lot and I have to admit, I would wake up every morning and check my comments, because it
// felt so good. but the main satisfaction came from unpacking something complex while sharing my story and making it
// available so it's out there and visible to you all (visualization of my youtube thumbnail as a thread and a lot of
// sticky figures next to it while I say available and visible) also I need my prev video thumbnail and snippets of
// comments appearing while I'm speaking at the start".
// 74, 74b: the last video's thumbnail in the middle, and comment cards coming in round it, six at each press.
// 75: the cards go, and the thumbnail gets small and becomes a thread: the rounded square the video's threads are.
// 75b, "available": a copy of it goes out into memory beside it. 75c, "visible": a crowd of stick figures, each with
// a line of sight to that memory. The two words are written the way the SPIR-V card's MakePointerAvailable and
// MakePointerVisible were (beat 68b): they are that card's two words.
// The thumbnail is assets/prev-thumb.jpg (his last video's, from YouTube; the build puts it into the page; without
// the file a frame stands for it).
// The comments: screenshots of his own, put in assets/comments (any pictures; the build puts them into the page in
// the order of their names, and they come in on the cards in that order, each as large as fits its place). YouTube
// answers the machine this page is built on with its "confirm you're not a bot" check, so they cannot be fetched
// from here. Without any, the cards are blank, a circle and three bars. No comment is made up here. (OUT.comments,
// { who, text }, is the other way in: typed comments, set in the card's own type.)
const OUT = {
  thumb: [600, 262, 720, 405], card: [400, 116], ground: '#1A1A1A',   // ground: the thumbnail's own dark, round it where it is a square
  // where the cards come in, in this order: left and right of the thumbnail in turn, then above and below (left, top, tilt in degrees)
  slots: [[130, 252, -1.2], [1390, 246, 1.0], [96, 408, 0.8], [1424, 404, -0.9], [140, 564, -0.6], [1380, 562, 1.3], [330, 100, 0.9], [1190, 96, -1.1], [760, 86, 0.4], [330, 726, -0.8], [1190, 722, 0.7], [760, 742, -0.5]],
  comments: [],
  thread: [390, 530, 220], mem: [880, 530, 220], words: 352,                 // the thread and the memory cell (middle x, middle y, size); the two words' height
  crowd: { x0: 1230, x1: 1800, rows: [436, 614, 792], n: 6, s: 0.6 },       // the figures: from x0 to x1, their feet on these rows, n a row
};
let OUT_IMG = null;   // the thumbnail: an image once it has loaded, false if the page has none
// the comments' screenshots, each an image once it has loaded
const OUT_SHOTS = (() => { try { const el = document.getElementById('commentShots'), list = el ? JSON.parse(el.textContent || '[]') : []; return list.map((src) => { const s = { im: null }, im = new Image(); im.onload = () => { s.im = im; }; im.src = src; return s; }); } catch (err) { return []; } })();
function outImage() {
  if (OUT_IMG === null) {
    OUT_IMG = false; const el = document.getElementById('prevThumb'), src = el ? el.textContent.trim() : '';
    if (src.startsWith('data:image')) { const im = new Image(); im.onload = () => { OUT_IMG = im; }; im.src = src; }
  }
  return OUT_IMG;
}
// The thumbnail in r, its corners rounded by rad: the picture, or the frame that stands for it. whole: 0, the picture
// is cut to fill r; 1, all of it is in r, on its own dark ground (as a thread it is a square, and stays the whole
// thumbnail).
function outThumb(ctx, r, rad, a, whole = 0) {
  if (a <= 0.003) return;
  const im = outImage(), [x, y, w, h] = r;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 12; rr(ctx, x, y, w, h, rad); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  ctx.save(); rr(ctx, x, y, w, h, rad); ctx.clip();
  if (im) { const k = lerp(Math.max(w / im.naturalWidth, h / im.naturalHeight), Math.min(w / im.naturalWidth, h / im.naturalHeight), whole), iw = im.naturalWidth * k, ih = im.naturalHeight * k; ctx.fillStyle = OUT.ground; ctx.fillRect(x, y, w, h); ctx.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
  else {   // no picture yet: a play mark, and what goes here
    ctx.fillStyle = C.panel; ctx.fillRect(x, y, w, h);
    const s = Math.min(w, h) * 0.16, cx = x + w / 2, cy = y + h / 2 - (w > h * 1.3 ? 14 : 0);
    ctx.beginPath(); ctx.moveTo(cx - s * 0.7, cy - s); ctx.lineTo(cx + s, cy); ctx.lineTo(cx - s * 0.7, cy + s); ctx.closePath(); ctx.fillStyle = C.line2; ctx.fill();
    if (w > h * 1.3) wText(ctx, 'the last video\u2019s thumbnail goes here', cx, y + h - 44, { px: 22, family: MONO, color: C.muted, align: 'center' });
  }
  ctx.restore();
  rr(ctx, x, y, w, h, rad); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
  ctx.restore();
}
// One comment's card at its slot: who and what, or blank bars while there is no comment to show.
function outComment(ctx, i, q, a) {
  if (q <= 0 || a <= 0.003) return;
  const [x, y, deg] = OUT.slots[i], [w, h] = OUT.card, c = OUT.comments[i], e = backOut(q), shot = OUT_SHOTS[i];
  if (OUT_SHOTS.length) {   // his screenshots: the picture itself is the card, as large as fits the place (a little larger than a blank card), its corners rounded
    if (!shot || !shot.im) return;
    const im = shot.im, k = Math.min((w + 40) / im.naturalWidth, (h + 54) / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
    ctx.save(); ctx.globalAlpha *= a * Math.min(1, q * 2); ctx.translate(x + w / 2, y + h / 2); ctx.rotate((deg * Math.PI) / 180); ctx.scale(e, e);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8; rr(ctx, -iw / 2, -ih / 2, iw, ih, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, -iw / 2, -ih / 2, iw, ih, 12); ctx.clip(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, -iw / 2, -ih / 2, iw, ih); ctx.restore();
    rr(ctx, -iw / 2, -ih / 2, iw, ih, 12); ctx.lineWidth = 1.5; ctx.strokeStyle = C.line2; ctx.stroke();
    ctx.restore(); return;
  }
  ctx.save(); ctx.globalAlpha *= a * Math.min(1, q * 2); ctx.translate(x + w / 2, y + h / 2); ctx.rotate((deg * Math.PI) / 180); ctx.scale(e, e); ctx.translate(-w / 2, -h / 2);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8; rr(ctx, 0, 0, w, h, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  rr(ctx, 0, 0, w, h, 16); ctx.lineWidth = 1.5; ctx.strokeStyle = C.line2; ctx.stroke();
  ctx.beginPath(); ctx.arc(38, 40, 21, 0, TAU); ctx.fillStyle = C.line2; ctx.fill();
  if (c) {
    wText(ctx, c.who || '', 74, 30, { px: 19, color: C.fg2, weight: 600 });
    font(ctx, 22, 500, SANS); const lines = wrapText(ctx, c.text || '', w - 96); if (lines.length > 2) { lines.length = 2; lines[1] = lines[1].replace(/.{2}$/, '\u2026'); }
    lines.forEach((line, k) => wText(ctx, line, 74, 62 + k * 28, { px: 22, color: C.fg }));
  } else {
    ctx.fillStyle = C.line2; rr(ctx, 74, 24, 118, 12, 6); ctx.fill(); rr(ctx, 74, 52, w - 112, 12, 6); ctx.fill(); rr(ctx, 74, 78, w - 190 + (i % 3) * 34, 12, 6); ctx.fill();
  }
  ctx.restore();
}
// A word of the SPIR-V card's, written as it was there: the accent, heavy, on a patch of it.
function outWord(ctx, text, cx, y, p) {
  if (p <= 0.003) return;
  font(ctx, 40, 700, MONO); const w = ctx.measureText(text).width;
  rr(ctx, cx - w / 2 - 14, y - 30, w + 28, 60, 10); ctx.fillStyle = hexA(C.accent, 0.16 * seg(p, 0, 0.3)); ctx.fill();
  writeText(ctx, text, cx, y + 14, p, { px: 40, weight: 700, family: MONO, color: C.accent, align: 'center' });
}
outImage();   // loaded as the page starts, so that it is there long before the end
const OUT_CROWD = (() => { const rnd = mulberry(11), { x0, x1, rows, n, s } = OUT.crowd, out = []; rows.forEach((y, r) => { for (let i = 0; i < n; i++) out.push({ x: x0 + ((i + (r % 2 ? 0.5 : 0.1)) * (x1 - x0)) / n + (rnd() - 0.5) * 26, y: y + (rnd() - 0.5) * 14, s: s * (0.92 + 0.16 * rnd()), flip: rnd() < 0.5, at: rnd() }); }); return out; })();
function drawOutro(ctx) {
  const o = clamp(PS.outro, 0, 1); if (o <= 0.003) return;
  ctx.fillStyle = hexA(C.bg, o); ctx.fillRect(0, 0, W, H);
  const th = smooth(clamp(PS.thr, 0, 1)), av = clamp(PS.avail, 0, 1), vi = clamp(PS.vis, 0, 1), [tx, ty, ts] = OUT.thread, [mx, my, ms] = OUT.mem;
  ctx.save(); ctx.globalAlpha *= o;
  // the comments, round the thumbnail
  const ca = clamp(PS.cmA, 0, 1); if (ca > 0.003) for (let i = 0; i < OUT.slots.length; i++) outComment(ctx, i, clamp((PS.cm * 6 - i) / 0.5, 0, 1), ca);
  // "available": out of the thread, into memory
  if (av > 0.003) {
    const x0 = tx + ts / 2 + 22, x1 = mx - ms / 2 - 26, grow = seg(av, 0, 0.35), xe = lerp(x0, x1, grow);
    ctx.strokeStyle = hexA(C.fg2, 0.8); ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(xe, ty); ctx.stroke();
    if (grow > 0.5) { ctx.fillStyle = hexA(C.fg2, 0.8 * seg(grow, 0.5, 1)); ctx.beginPath(); ctx.moveTo(xe + 12, ty); ctx.lineTo(xe - 8, ty - 11); ctx.lineTo(xe - 8, ty + 11); ctx.closePath(); ctx.fill(); }
    const cell = [mx - ms / 2, my - ms / 2, ms, ms], ma = seg(av, 0.15, 0.45);
    rr(ctx, cell[0], cell[1], ms, ms, 14); ctx.fillStyle = hexA(C.panel, ma); ctx.fill(); drawMemOutline(ctx, cell, ma, TIME);
    const u = seg(av, 0.35, 0.8), s = lerp(ts, ms - 44, u);   // the copy, on its way over and then in the cell
    if (u > 0.003) outThumb(ctx, [lerp(tx, mx, u) - s / 2, ty - s / 2 - 70 * Math.sin(Math.PI * u), s, s], s * 0.2, seg(u, 0, 0.15), 1);
    outWord(ctx, 'available', (tx + mx) / 2, OUT.words, seg(av, 0.3, 1, linear));
  }
  // "visible": the crowd, each with a line of sight to it
  if (vi > 0.003) {
    const eye = [mx + ms / 2 + 18, my];
    OUT_CROWD.forEach((f, i) => {
      const q = clamp(vi * 2.6 - f.at * 1.5, 0, 1); if (q <= 0) return;
      const head = figHead(f.x, f.y, f.s, f.flip), la = seg(q, 0.6, 1) * 0.3;
      if (la > 0.003) { ctx.save(); ctx.strokeStyle = hexA(C.accent, la); ctx.lineWidth = 1.6; ctx.setLineDash([7, 9]); ctx.lineDashOffset = TIME * 18; ctx.beginPath(); ctx.moveTo(head[0], head[1] + 14 * f.s); ctx.lineTo(eye[0], eye[1]); ctx.stroke(); ctx.restore(); }
      drawFigure(ctx, f.x, f.y, f.s, { p: seg(q, 0, 0.7, linear), flip: f.flip });
    });
    outWord(ctx, 'visible', (mx + OUT.crowd.x0) / 2 + 6, OUT.words, seg(vi, 0.45, 1, linear));
  }
  // the thumbnail: large in the middle, then small, a thread
  const r = lerpRect(OUT.thumb, [tx - ts / 2, ty - ts / 2, ts, ts], th), ta = clamp(PS.thumb, 0, 1);
  ctx.save(); ctx.translate(0, 26 * (1 - smooth(ta))); outThumb(ctx, r, lerp(16, ts * 0.2, th), ta, th); ctx.restore();
  ctx.restore();
}
