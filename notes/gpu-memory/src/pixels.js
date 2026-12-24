// ---------- pixels, their order, and the threads (outline: sections 4 and 5 of the flow in script.md) ----------
// Two rough bench scenes for Erfan to react to, drawn straight on the 1920 x 1080 stage.

// ---- order per pixel: a slice through the scene ----
// The scene cut along one row of pixels and seen from the side: the screen is a row of cells at the bottom, each with
// a ray going straight up from it, and four pieces of coloured glass are lines that cross each other. Under every
// pixel, the pieces its ray meets, nearest first. One pixel after another lights up; where two pieces cross, the order
// under the pixels changes.
const SL = { n: 10, w: 112, x0: 400, yS: 720, step: 1.1,
  glass: [[0, 380, 590, 1540, 280], [1, 380, 250, 1540, 620], [2, 380, 440, 1540, 400], [3, 720, 150, 1260, 690]] };   // colour, then the line's two ends
const slX = (i) => SL.x0 + (i + 0.5) * SL.w;
function slHits(i) {   // what pixel i's ray meets, nearest (lowest on the stage) first
  const x = slX(i), out = [];
  for (const [q, xa, ya, xb, yb] of SL.glass) if (x >= xa && x <= xb) out.push({ q, y: lerp(ya, yb, (x - xa) / (xb - xa)) });
  return out.sort((a, b) => b.y - a.y);
}
const slPeriod = () => SL.n * SL.step;
const slMoments = () => Array.from({ length: SL.n }, (_, i) => i * SL.step + 0.45);
function drawSlice(ctx, t) {
  const cur = Math.floor(t / SL.step) % SL.n, u = (t % SL.step) / SL.step, cw = 86, ch = 50;
  mmLabel(ctx, 'screen', 150, SL.yS + 13, 1, C.muted, 30); mmLabel(ctx, 'each pixel\u2019s array', 150, SL.yS + 150, 1, C.muted, 30);
  mmLabel(ctx, 'near', 1560, SL.yS + 78, 1, C.dim, 24); mmLabel(ctx, 'far', 1560, SL.yS + 78 + 3 * ch, 1, C.dim, 24);
  // the rays, the one being looked at bright
  for (let i = 0; i < SL.n; i++) {
    const on = i === cur, x = slX(i);
    ctx.strokeStyle = hexA(C.fg, on ? 0.9 : 0.1); ctx.lineWidth = on ? 3 : 1.5; ctx.beginPath(); ctx.moveTo(x, SL.yS); ctx.lineTo(x, 110); ctx.stroke();
  }
  // the glass
  for (const [q, xa, ya, xb, yb] of SL.glass) { ctx.strokeStyle = hexA(OIT.cols[q], 0.9); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.stroke(); }
  for (let i = 0; i < SL.n; i++) {
    const on = i === cur, x = slX(i), hits = slHits(i);
    // the screen's pixel, and its array under it
    ctx.fillStyle = C.panel; ctx.fillRect(x - SL.w / 2, SL.yS, SL.w, 26); ctx.lineWidth = on ? 3 : 1.5; ctx.strokeStyle = on ? C.fg : C.line2; ctx.strokeRect(x - SL.w / 2, SL.yS, SL.w, 26);
    for (let k = 0; k < 4; k++) drawCell(ctx, x, SL.yS + 78 + k * ch, cw, ch, { a: on ? 1 : 0.55 });
    hits.forEach((h, k) => {
      const a = on ? clamp(u * 5 - k * 0.6, 0, 1) : 0.45, cy = SL.yS + 78 + k * ch;
      if (on) { ctx.beginPath(); ctx.arc(x, h.y, 11 * backOut(a), 0, TAU); ctx.fillStyle = OIT.cols[h.q]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.fg; ctx.stroke(); }
      rr(ctx, x - cw * 0.36, cy - ch * 0.33, cw * 0.72, ch * 0.66, 8); ctx.fillStyle = hexA(OIT.cols[h.q], a); ctx.fill();
    });
  }
}

// ---- fragments to threads ----
// Left, the screen: a grid of pixels, each with its own little array. Right, the GPU's threads. The objects are drawn
// one after another. Each covers some pixels; from every pixel it covers, a fragment goes to a thread; the thread puts
// it into its own pixel's array, at its place by depth (the pieces go through each other, so the order differs from
// pixel to pixel). Then everything steps back but one pixel, its array, and the threads that ran for it.
const PT = { cols: 8, rows: 6, cell: 84, x0: 110, y0: 230, tc: 8, tr: 5, ts: 62, tg: 20, tx0: 1110, ty0: 270, D: 3.0, focus: [3, 2],
  objs: [{ q: 1, r: [0, 1, 5, 5], z: (c, r) => 1 + 0.6 * c }, { q: 0, r: [2, 0, 7, 4], z: (c, r) => 4 - 0.5 * c }, { q: 3, r: [1, 2, 8, 6], z: (c, r) => 2.4 + 0.45 * r - 0.1 * c }, { q: 2, r: [3, 1, 6, 6], z: (c, r) => 3.2 - 0.6 * r + 0.25 * c }] };
PT.T = PT.objs.length * PT.D + 5.2;
const ptCell = (c, r) => [PT.x0 + (c + 0.5) * PT.cell, PT.y0 + (r + 0.5) * PT.cell];
const ptThread = (i) => [PT.tx0 + (i % PT.tc) * (PT.ts + PT.tg) + PT.ts / 2, PT.ty0 + Math.floor(i / PT.tc) * (PT.ts + PT.tg) + PT.ts / 2];
const ptCovers = (o, c, r) => c >= o.r[0] && c < o.r[2] && r >= o.r[1] && r < o.r[3];
const ptList = (o) => { const out = []; for (let r = o.r[1]; r < o.r[3]; r++) for (let c = o.r[0]; c < o.r[2]; c++) out.push([c, r]); return out; };   // its fragments, in the order they get a thread
const ptSorted = (c, r, upto) => PT.objs.slice(0, upto).filter((o) => ptCovers(o, c, r)).sort((a, b) => a.z(c, r) - b.z(c, r));   // a pixel's array after the first `upto` objects
const ptSlot = (c, r, k) => { const [x, y] = ptCell(c, r); return [x - 27 + k * 18, y + 22]; };
const ptMoments = () => { const m = [0]; PT.objs.forEach((_, k) => m.push(k * PT.D + 0.5, k * PT.D + 1.6, k * PT.D + 2.7)); m.push(PT.objs.length * PT.D + 2); return m; };
function drawThreads(ctx, t) {
  const N = PT.objs.length, k = Math.min(N - 1, Math.floor(t / PT.D)), u = t - k * PT.D, done = t >= N * PT.D, tf = t - N * PT.D;
  const foc = done ? seg(tf, 0.3, 1.3) : 0, out = (1 - seg(t, PT.T - 0.9, PT.T - 0.3)) * seg(t, 0, 0.4), dimA = 1 - 0.8 * foc, [fc, fr] = PT.focus;
  ctx.save(); ctx.globalAlpha *= out;
  mmLabel(ctx, 'screen', PT.x0, PT.y0 - 44, dimA, C.muted, 30); mmLabel(ctx, 'GPU threads', PT.tx0, PT.ty0 - 44, 1, C.muted, 30);
  // the screen: every pixel with its array; the object being drawn tints the pixels it covers
  const o = PT.objs[k], stamp = done ? 0 : seg(u, 0, 0.4) * (1 - seg(u, 1.4, 2.0)), written = done ? N : k + (u >= 2.6 ? 1 : 0);
  for (let r = 0; r < PT.rows; r++) for (let c = 0; c < PT.cols; c++) {
    const [x, y] = ptCell(c, r), isF = c === fc && r === fr, a = isF ? 1 : dimA;
    ctx.fillStyle = hexA(C.panel, a); ctx.fillRect(x - 40, y - 40, 80, 80);
    if (stamp > 0 && ptCovers(o, c, r)) { ctx.fillStyle = hexA(OIT.cols[o.q], 0.35 * stamp * a); ctx.fillRect(x - 40, y - 40, 80, 80); }
    ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, a); ctx.strokeRect(x - 40, y - 40, 80, 80);
    for (let s = 0; s < 4; s++) { const [sx, sy] = ptSlot(c, r, s); ctx.strokeStyle = hexA(C.line2, 0.9 * a); ctx.lineWidth = 1; ctx.strokeRect(sx - 8, sy - 12, 16, 24); }
    ptSorted(c, r, written).forEach((ob, s) => { const [sx, sy] = ptSlot(c, r, s); ctx.fillStyle = hexA(OIT.cols[ob.q], a); ctx.fillRect(sx - 6.5, sy - 10.5, 13, 21); });
  }
  // the threads
  const list = done ? [] : ptList(o);
  for (let i = 0; i < PT.tc * PT.tr; i++) {
    const [x, y] = ptThread(i), busy = !done && i < list.length ? seg(u, 0.5 + 0.9 + i * 0.012 - 0.1, 0.5 + 0.9 + i * 0.012 + 0.1) * (1 - seg(u, 1.7 + i * 0.012, 2.6)) : 0;
    rr(ctx, x - PT.ts / 2, y - PT.ts / 2, PT.ts, PT.ts, 11); ctx.fillStyle = mixHex(C.paper, done ? C.paper : OIT.cols[o.q], busy, dimA); ctx.fill();
    ctx.lineWidth = 2; ctx.setLineDash(busy > 0.02 ? [] : [6, 6]); ctx.strokeStyle = busy > 0.02 ? hexA(OIT.cols[o.q], dimA) : hexA(C.muted, 0.6 * dimA); ctx.stroke(); ctx.setLineDash([]);
  }
  // the fragments on their way: pixel to thread, then thread back to its pixel's array
  list.forEach(([c, r], i) => {
    const P = ptCell(c, r), Tp = ptThread(i), go = seg(u, 0.5 + i * 0.012, 1.4 + i * 0.012), back = seg(u, 1.7 + i * 0.012, 2.6);
    const s = ptSorted(c, r, k + 1).indexOf(o), S = ptSlot(c, r, s);
    let q = null;
    if (go > 0 && go < 1) q = quad(P, [(P[0] + Tp[0]) / 2, Math.min(P[1], Tp[1]) - 90], Tp, go);
    else if (back > 0 && back < 1) q = quad(Tp, [(S[0] + Tp[0]) / 2, Math.max(S[1], Tp[1]) + 90], S, back);
    if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 7, 0, TAU); ctx.fillStyle = OIT.cols[o.q]; ctx.fill(); }
  });
  // one pixel: its array, large, and the threads that ran for it, one for each object that covers it
  if (foc > 0.003) {
    const [px, py] = ptCell(fc, fr), bx = 1110, by = 840, cw = 110, ch = 88, arr = ptSorted(fc, fr, N);
    ctx.lineWidth = 4; ctx.strokeStyle = hexA(C.fg, foc); ctx.strokeRect(px - 42, py - 42, 84, 84);
    ctx.strokeStyle = hexA(C.fg, 0.4 * foc); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 42, py + 42); ctx.lineTo(bx - 10, by - ch / 2); ctx.stroke();
    arr.forEach((ob, s) => { drawCell(ctx, bx + s * cw + cw / 2, by, cw, ch, { a: foc }); rr(ctx, bx + s * cw + 14, by - ch / 2 + 12, cw - 28, ch - 24, 12); ctx.fillStyle = hexA(OIT.cols[ob.q], foc); ctx.fill(); });
    drawMemOutline(ctx, [bx, by - ch / 2, arr.length * cw, ch], foc, t);
    PT.objs.forEach((ob, j) => {
      const i = ptList(ob).findIndex(([c, r]) => c === fc && r === fr); if (i < 0) return;
      const [x, y] = ptThread(i + j * 0), a = foc * seg(tf, 1.2 + j * 0.35, 1.6 + j * 0.35), s = arr.indexOf(ob);
      rr(ctx, x - PT.ts / 2 + j * 5, y - PT.ts / 2 - j * 5, PT.ts, PT.ts, 11); ctx.fillStyle = hexA(OIT.cols[ob.q], a); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.fg, a); ctx.stroke();
      ctx.strokeStyle = hexA(OIT.cols[ob.q], 0.8 * a); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + j * 5, y + PT.ts / 2 - j * 5); ctx.lineTo(bx + s * cw + cw / 2, by - ch / 2 - 12); ctx.stroke();
    });
  }
  ctx.restore();
}
