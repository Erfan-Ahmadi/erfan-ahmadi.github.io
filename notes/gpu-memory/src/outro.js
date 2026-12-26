// ---------- the end: thanks (script beats 74 to 75c) ----------
// Erfan, 26 Dec: "Before I end this video. I want to say I was surprised by all the lovely comments made on my last
// video. It truly meant a lot and I have to admit, I would wake up every morning and check my comments, because it
// felt so good. but the main satisfaction came from unpacking something complex while sharing my story and making it
// available so it's out there and visible to you all (visualization of my youtube thumbnail as a thread and a lot of
// sticky figures next to it while I say available and visible) also I need my prev video thumbnail and snippets of
// comments appearing while I'm speaking at the start".
// 74, 74b: the last video's thumbnail in the middle, and comment cards coming in round it, six at each press.
// 75 on, as he then asked (26 Dec): "the setup here should have my youtube icon not video thumbnail. and it should be
// similar to the threads setup in the video". So the last picture is laid out like the video's threads: his thread's
// card on the left, with his YouTube icon where a thread has its square and three lines of code under it; where the
// other threads' cards would stand, the crowd of stick figures; under them a block of memory, and a line from each of
// them down to it.
// 75: the comments go, that setup comes in, and the thumbnail gets small and goes to his card: it is the thing his
// thread is working on (his first two lines light in turn: "unpacking something complex while sharing my story").
// 75b, "making it available": his last line, store(video), lights, and the video goes down his line into memory.
// 75c, "visible to you all": the crowd comes, and their lines to memory run. The two words are written the way the
// SPIR-V card's MakePointerAvailable and MakePointerVisible were (beat 68b): they are that card's two words.
// Claude's own in this picture, to check: the three lines of code (his sentence, in the shape of the threads' load,
// insert, store) and the name on the block of memory.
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
  me: { card: [150, 176, 410, 318], icon: 84, lines: ['video = unpack(complex)', 'insert(video, myStory)', 'store(video)'] },   // his thread: its card (as wide as a thread's in the video), the icon's size, its code
  mem: { x: 580, y: 664, w: 760, h: 180, n: 9, cw: 76, ch: 84, name: 'YouTube' },   // the block of memory under them, as the video's GPU memory is drawn
  crowd: { x0: 660, x1: 1790, rows: [330, 508], n: 9, s: 0.6 },             // the figures: from x0 to x1, their feet on these rows, n a row
  words: [[355, 600], [1585, 648]],                                         // where "available" and "visible" are written
};
let OUT_IMG = null;   // the thumbnail: an image once it has loaded, false if the page has none
let OUT_ICON = null;  // his YouTube icon, the same way
// the comments' screenshots, each an image once it has loaded
const OUT_SHOTS = (() => { try { const el = document.getElementById('commentShots'), list = el ? JSON.parse(el.textContent || '[]') : []; return list.map((src) => { const s = { im: null }, im = new Image(); im.onload = () => { s.im = im; }; im.src = src; return s; }); } catch (err) { return []; } })();
function outImage() {
  if (OUT_IMG === null) {
    OUT_IMG = false; const el = document.getElementById('prevThumb'), src = el ? el.textContent.trim() : '';
    if (src.startsWith('data:image')) { const im = new Image(); im.onload = () => { OUT_IMG = im; }; im.src = src; }
    OUT_ICON = false; const el2 = document.getElementById('ytIcon'), src2 = el2 ? el2.textContent.trim() : '';
    if (src2.startsWith('data:image')) { const im = new Image(); im.onload = () => { OUT_ICON = im; }; im.src = src2; }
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
const OUT_CROWD = (() => { const rnd = mulberry(11), { x0, x1, rows, n, s } = OUT.crowd, out = []; rows.forEach((y, r) => { for (let i = 0; i < n; i++) out.push({ x: x0 + ((i + (r % 2 ? 0.6 : 0.2)) * (x1 - x0)) / n + (rnd() - 0.5) * 30, y: y + (rnd() - 0.5) * 12, s: s * (0.92 + 0.16 * rnd()), flip: rnd() < 0.5, at: rnd() }); }); return out; })();
function drawOutro(ctx) {
  const o = clamp(PS.outro, 0, 1); if (o <= 0.003) return;
  ctx.fillStyle = hexA(C.bg, o); ctx.fillRect(0, 0, W, H);
  const th = clamp(PS.thr, 0, 1), av = clamp(PS.avail, 0, 1), vi = clamp(PS.vis, 0, 1), M = OUT.mem, ME = OUT.me, [kx, ky, kw, kh] = ME.card;
  const cy = M.y + 108, mx0 = M.x + (M.w - M.n * M.cw) / 2, spot = [mx0 + 3 * M.cw, cy - M.ch / 2, 3 * M.cw, M.ch], into = [W / 2 - 60, cy - M.ch / 2 - 14], seen = [W / 2 + 60, cy - M.ch / 2 - 14];   // spot: the video's place in memory; into, seen: where his line and the crowd's lines end, over it
  ctx.save(); ctx.globalAlpha *= o; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // the comments, round the thumbnail
  const ca = clamp(PS.cmA, 0, 1); if (ca > 0.003) for (let i = 0; i < OUT.slots.length; i++) outComment(ctx, i, clamp((PS.cm * 6 - i) / 0.5, 0, 1), ca);
  // the setup, like the threads': memory under, his card over it on the left, a line between them
  const setA = seg(th, 0.08, 0.5), lineY = (i) => ky + 150 + i * 70, chipX = kx + kw - 48;
  const lineOn = [seg(th, 0.5, 0.6) * (1 - seg(th, 0.8, 0.88)), seg(th, 0.82, 0.9) * (1 - seg(av, 0.02, 0.12)), seg(av, 0.06, 0.16) * (1 - seg(av, 0.72, 0.88))];
  const stored = seg(av, 0.66, 0.74);
  if (setA > 0.003) {
    ctx.save(); ctx.globalAlpha *= setA; ctx.translate(0, 24 * (1 - smooth(setA)));
    ctx.strokeStyle = C.line2; ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
    for (let i = 0; i < 34; i++) { const px = M.x + 30 + i * ((M.w - 60) / 33); ctx.moveTo(px, M.y + M.h); ctx.lineTo(px, M.y + M.h + 16); }
    ctx.stroke(); ctx.lineCap = 'round';
    rr(ctx, M.x, M.y, M.w, M.h, 16); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
    wText(ctx, M.name, mx0, M.y + 34, { px: 22, family: MONO, color: C.muted });
    for (let i = 0; i < M.n; i++) drawCell(ctx, mx0 + (i + 0.5) * M.cw, cy, M.cw, M.ch, { a: 0.55 });
    drawMemOutline(ctx, spot, 1, TIME);
    ctx.restore();
    // the lines down to memory: his, lit while his store is on its way; the crowd's, running while they read
    const going = seg(av, 0.16, 0.24) * (1 - seg(av, 0.7, 0.8));
    ctx.save(); ctx.strokeStyle = hexA(C.fg2, lerp(0.4, 1, going) * setA); ctx.lineWidth = 2.5 + 4 * going; if (going > 0.01) { ctx.shadowColor = hexA(C.accent, 0.9 * going); ctx.shadowBlur = 20 * going; }
    ctx.beginPath(); ctx.moveTo(kx + kw / 2, ky + kh); ctx.lineTo(into[0], into[1]); ctx.stroke(); ctx.restore();
    // his thread's card: the icon where a thread has its square, the three lines
    ctx.save(); ctx.globalAlpha *= setA;
    drawCard(ctx, [kx, ky, kw, kh]);
    const s = ME.icon, ix = kx + kw / 2 - s / 2, iy = ky + 62 - s / 2, im = OUT_ICON;
    ctx.save(); rr(ctx, ix, iy, s, s, s * 0.22); ctx.clip();
    if (im) { const k = Math.max(s / im.naturalWidth, s / im.naturalHeight); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, ix + (s - im.naturalWidth * k) / 2, iy + (s - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); } else { ctx.fillStyle = C.accent; ctx.fillRect(ix, iy, s, s); }
    ctx.restore(); rr(ctx, ix, iy, s, s, s * 0.22); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
    ME.lines.forEach((line, i) => {
      const y = lineY(i), on = lineOn[i];
      if (on > 0.003) { rr(ctx, kx + 12, y - 27, kw - 24, 54, 8); ctx.fillStyle = hexA(C.accent, 0.3 * on); ctx.fill(); }
      wText(ctx, line, kx + 26, y, { px: 22, family: MONO, color: on > 0.5 ? C.fg : C.muted });
    });
    ctx.restore();
  }
  // "visible": the crowd beside his card, each with its line down to memory, which runs as they read
  if (vi > 0.003) {
    OUT_CROWD.forEach((f) => {
      const q = clamp(vi * 2.4 - f.at * 1.3, 0, 1); if (q <= 0) return;
      const la = seg(q, 0.55, 1);
      if (la > 0.003) { ctx.save(); ctx.strokeStyle = hexA(C.fg2, 0.16 * la); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x, f.y + 8); ctx.lineTo(seen[0], seen[1]); ctx.stroke();
        ctx.strokeStyle = hexA(C.accent, 0.55 * la); ctx.lineWidth = 2; ctx.setLineDash([8, 22]); ctx.lineDashOffset = TIME * 46 + f.at * 60; ctx.beginPath(); ctx.moveTo(f.x, f.y + 8); ctx.lineTo(seen[0], seen[1]); ctx.stroke(); ctx.restore(); }
      drawFigure(ctx, f.x, f.y, f.s, { p: seg(q, 0, 0.7, linear), flip: f.flip });
    });
    outWord(ctx, 'visible', OUT.words[1][0], OUT.words[1][1], seg(vi, 0.45, 1, linear));
  }
  if (av > 0.003) outWord(ctx, 'available', OUT.words[0][0], OUT.words[0][1], seg(av, 0.35, 1, linear));
  // the video: the thumbnail, large in the middle; then small, on his card by the line he is at; then down his line
  // into memory
  const ta = clamp(PS.thumb, 0, 1), g = smooth(seg(th, 0.22, 0.78, linear)), cw0 = 64, ch0 = 36, atLine = lerp(lerp(lineY(0), lineY(1), seg(th, 0.82, 0.9)), lineY(2), seg(av, 0.06, 0.16));
  const chip = [chipX - cw0 / 2, atLine - ch0 / 2, cw0, ch0], fly = seg(av, 0.22, 0.7), home = [spot[0] + (spot[2] - 149) / 2, spot[1], 149, spot[3]];
  let r = lerpRect(OUT.thumb, chip, g), rad = lerp(16, 6, g);
  if (fly > 0) { const e = smooth(fly), mid = quad([chip[0] + cw0 / 2, chip[1] + ch0 / 2], [kx + kw / 2 + 60, ky + kh + 90], [home[0] + home[2] / 2, home[1] + home[3] / 2], e), w2 = lerp(cw0, home[2], e), h2 = lerp(ch0, home[3], e); r = [mid[0] - w2 / 2, mid[1] - h2 / 2, w2, h2]; }
  ctx.save(); ctx.translate(0, 26 * (1 - smooth(ta))); outThumb(ctx, r, rad, ta); ctx.restore();
  if (stored > 0.003) { const fl = seg(av, 0.66, 0.7) * (1 - seg(av, 0.74, 1)); if (fl > 0.003) { ctx.save(); ctx.shadowColor = hexA(C.accent, 0.9 * fl); ctx.shadowBlur = 30 * fl; ctx.lineWidth = 4; ctx.strokeStyle = hexA(C.accent, fl); rr(ctx, spot[0] - 6, spot[1] - 6, spot[2] + 12, spot[3] + 12, 10); ctx.stroke(); ctx.restore(); } }
  ctx.restore();
}
