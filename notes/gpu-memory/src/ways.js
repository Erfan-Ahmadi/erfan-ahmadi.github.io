// ---------- ways: several ways of showing one thing, to compare ----------
// A part of the story (a tab on the bench) holds its ways: each a small animation of its own, a function of its time
// alone, drawn on the whole 1920 x 1080 stage. The part's scene shows them all at once as lettered tiles, each looping
// at its own length, or one alone (bench.js). T is a way's length in seconds; moments, the times its ← and → step to.
const WAYS = {};
function defWay(part, name, T, draw, moments) { (WAYS[part] = WAYS[part] || []).push({ name, T, draw, moments }); }
const wayLetter = (i) => String.fromCharCode(65 + i);
// Where the tiles go: two across up to four ways, three across beyond; a short row is centred.
function wayTiles(n) {
  const cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cap = 52, gap = 26;
  const tw = Math.min((W - 80 - (cols - 1) * gap) / cols, (((H - 36 - (rows - 1) * gap) / rows - cap) * 16) / 9), th = (tw * 9) / 16;
  const x0 = (W - (cols * tw + (cols - 1) * gap)) / 2, y0 = (H - (rows * (th + cap) + (rows - 1) * gap)) / 2;
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols);
    return [x0 + ((cols - inRow) * (tw + gap)) / 2 + (i % cols) * (tw + gap), y0 + r * (th + cap + gap) + cap, tw, th];
  });
}
function drawWays(ctx, st, part) {
  const ways = WAYS[part];
  if (st.way !== 'all') { const w = ways[+st.way]; w.draw(ctx, st.t, st.clock || 0); return; }
  wayTiles(ways.length).forEach(([x, y, tw, th], i) => {
    const w = ways[i];
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    font(ctx, 28, 700, MONO); ctx.fillStyle = C.accent; ctx.fillText(wayLetter(i), x + 4, y - 17);
    font(ctx, 27, 500, SANS); ctx.fillStyle = C.fg2; ctx.fillText(w.name, x + 38, y - 17);
    ctx.save(); rr(ctx, x, y, tw, th, 14); ctx.clip();
    ctx.translate(x, y); ctx.scale(tw / W, tw / W);
    try { w.draw(ctx, st.t % w.T, st.t); } catch (err) { console.error(err); }
    ctx.restore();
    rr(ctx, x, y, tw, th, 14); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
  });
}
// A click on the stage: on a tile, that way alone; on a way alone, back to all of them.
function waysClick(st, part, x, y) {
  if (st.way !== 'all') { st.way = 'all'; st.t = 0; return; }
  const i = wayTiles(WAYS[part].length).findIndex(([tx, ty, tw, th]) => x >= tx && x <= tx + tw && y >= ty - 52 && y <= ty + th);
  if (i >= 0) { st.way = String(i); st.t = 0; }
}

// ---- what the ways share ----
const wOver = (under, hex, a) => { const c = hexRgb(hex); return under.map((v, k) => v * (1 - a) + c[k] * a); };   // one more coat on top
const wBlend = (order, a = 0.5, under = C.bg) => order.reduce((rgb, q) => wOver(rgb, OIT.cols[q], a), hexRgb(under));   // drawn in this order: the last one on top
const wFade = (t, T, i = 0.4, o = 0.5) => seg(t, 0, i) * (1 - seg(t, T - o - 0.05, T - 0.05));   // a loop's way in and out
function wText(ctx, text, x, y, { px = 28, color = C.muted, a = 1, align = 'left', weight = 500, family = SANS } = {}) {
  if (a <= 0.003) return;
  font(ctx, px, weight, family); ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(color, a); ctx.fillText(text, x, y);
}
function wChip(ctx, x, y, w, h, q, a = 1, r = 10) { if (a <= 0.003) return; rr(ctx, x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = hexA(OIT.cols[q], a); ctx.fill(); }
// A number on its colour, the way the quads are numbered in the order they are drawn.
function wBadge(ctx, x, y, r, q, n, a = 1, k = 1) {
  if (a <= 0.003) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = hexA(OIT.cols[q], a); ctx.fill();
  oitNum(ctx, n, 0, 0, r * 1.15, C.bg, a); ctx.restore();
}
// An eye seen from the side, looking along `ang`.
function wEye(ctx, x, y, s = 1, a = 1, ang = 0) {
  if (a <= 0.003) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -27, 30, 0); ctx.quadraticCurveTo(0, 27, -30, 0); ctx.closePath();
  ctx.fillStyle = hexA(C.paper, a); ctx.fill(); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(C.fg, a); ctx.stroke();
  ctx.beginPath(); ctx.arc(7, 0, 9.5, 0, TAU); ctx.fillStyle = hexA(C.fg, a); ctx.fill();
  ctx.restore();
}
// A padlock: open (shut 0) or shut (1), in the colour of whoever holds it.
function wLock(ctx, x, y, s, shut, color = C.fg2, a = 1) {
  if (a <= 0.003) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.strokeStyle = hexA(color, a);
  const lift = (1 - shut) * 10;
  ctx.beginPath(); ctx.moveTo(-13, -4 - lift + (1 - shut) * 2); ctx.lineTo(-13, -16 - lift); ctx.arc(0, -16 - lift, 13, Math.PI, 0); ctx.lineTo(13, shut > 0.5 ? -4 : -14 - lift); ctx.stroke();
  rr(ctx, -21, -5, 42, 34, 7); ctx.fillStyle = hexA(color, a); ctx.fill();
  ctx.restore();
}
// A row of memory cells with what is in them: list holds colours (quad indices), or { q, at, a, lost } for an entry on the move.
function wArray(ctx, cx, cy, cw, ch, n, list, { a = 1, lit = 0, outline = 0, time = 0 } = {}) {
  if (a <= 0.003) return;
  const x0 = cx - (n * cw) / 2;
  for (let i = 0; i < n; i++) drawCell(ctx, x0 + (i + 0.5) * cw, cy, cw, ch, { a, lit });
  if (outline > 0.003) drawMemOutline(ctx, [x0, cy - ch / 2, n * cw, ch], outline * a, time);
  list.forEach((e, i) => {
    const o = typeof e === 'number' ? { q: e, at: i, a: 1 } : e;
    wChip(ctx, x0 + (o.at + 0.5) * cw, cy - (o.lift || 0), cw * 0.72, ch * 0.66, o.q, a * (o.a ?? 1), Math.min(12, ch * 0.16));
    if (o.lost) { rr(ctx, x0 + (o.at + 0.5) * cw - cw * 0.36 - 5, cy - (o.lift || 0) - ch * 0.33 - 5, cw * 0.72 + 10, ch * 0.66 + 10, 14); ctx.lineWidth = 4; ctx.strokeStyle = hexA(C.red, a * (o.a ?? 1)); ctx.stroke(); }
  });
}
// A thread: a rounded square, in its fragment's colour once it has one.
function wThread(ctx, x, y, s, q, { a = 1, busy = 1, ring = 0 } = {}) {
  if (a <= 0.003) return;
  rr(ctx, x - s / 2, y - s / 2, s, s, s * 0.18);
  ctx.fillStyle = q == null ? hexA(C.paper, a) : mixHex(C.paper, OIT.cols[q], busy, a); ctx.fill();
  ctx.lineWidth = Math.max(2, s * 0.03); ctx.strokeStyle = q == null ? hexA(C.muted, 0.7 * a) : hexA(OIT.cols[q], a); ctx.stroke();
  if (ring * a > 0.003) { rr(ctx, x - s / 2 - 8, y - s / 2 - 8, s + 16, s + 16, s * 0.18 + 7); ctx.lineWidth = 3.5; ctx.strokeStyle = hexA(C.fg, ring * a); ctx.stroke(); }
}
// A pixel that shows a colour; wrong rims it in red.
function wPixel(ctx, cx, cy, s, rgb, a = 1, wrong = 0, fillA = 1) {
  if (a <= 0.003) return;
  ctx.fillStyle = hexA(C.panel, a); ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
  if (rgb && fillA > 0.003) { ctx.fillStyle = rgba(rgb, a * fillA); ctx.fillRect(cx - s / 2, cy - s / 2, s, s); }
  ctx.lineWidth = 3; ctx.strokeStyle = mixHex(C.fg, C.red, wrong, a); ctx.strokeRect(cx - s / 2, cy - s / 2, s, s);
}

// ---- built before, shown here as ways (their own scenes are further along the tabs) ----
const WAY_BLEND = BL_CFG(), WAY_OIT_DIRECT = { ...OIT_CFG(), order: [1, 0, 3, 2], via: 'direct', nums: 'quads', nearFar: true };
const WAY_RACE = { ...OIT_CFG(), order: [1, 0, 3, 2], via: 'threads', emit: 'all', sync: 'none', race: 0, nums: 'threads' }, WAY_TURNS = { ...OIT_CFG(), order: [1, 0, 3, 2], via: 'threads', emit: 'each', sync: 'turns', nums: 'threads' };
const wayOit = (ctx, t, cfg) => benchFit(ctx, OIT.w, oitGeo(cfg).h, [60, 30, 1800, 1020], () => drawOit(ctx, t, cfg));
