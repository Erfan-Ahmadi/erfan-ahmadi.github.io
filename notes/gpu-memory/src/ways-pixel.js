// ---------- ways of showing that the order changes from pixel to pixel ----------

// ---- the glass, standing in space ----
// The slice's four pieces as sheets behind a screen of 10 x 6 pixels. Along a row they are the slice's lines, so the
// slice is this scene seen from above; each sheet covers its own rows.
const FAN = { cols: 10, rows: 6, g: 46, rowsOf: [[0, 4], [1, 6], [0, 6], [2, 5]] };   // per colour: the rows it covers, first and one past the last
const fanDepthAt = (q, x) => { const [, xa, ya, xb, yb] = SL.glass[q]; return SL.yS - lerp(ya, yb, (SL.x0 + x * SL.w - xa) / (xb - xa)); };   // how far behind the screen, at column x (a pixel's middle is c + 0.5)
const fanCols = (q) => { const [, xa, , xb] = SL.glass[q]; return [clamp((xa - SL.x0) / SL.w, 0, FAN.cols), clamp((xb - SL.x0) / SL.w, 0, FAN.cols)]; };
const fanHits = (c, r) => slHits(c).map((h) => h.q).filter((q) => r >= FAN.rowsOf[q][0] && r < FAN.rowsOf[q][1]);   // what a pixel has behind it, nearest first
// The view: the screen stands at X = 0 (Z across it, Y up) and depth runs along X. Seen more from the side than from
// the front, so the sheets show how they cross and the eye has room in front of its screen.
const FAN_AX = [0.66, 0.15], fanView = (ox, oy, s) => (X, Y, Z) => [ox + s * (FAN_AX[0] * X - 0.7 * Z), oy - s * (FAN_AX[1] * X + 0.96 * Y + 0.2 * Z)];
const fanZ = (c) => (FAN.cols / 2 - c) * FAN.g, fanY = (r) => (FAN.rows / 2 - r) * FAN.g, fanX = (d) => 70 + d * 0.9, FAN_FAR = fanX(600);
const fanPix = (P, c, r) => P(0, fanY(r + 0.5), fanZ(c + 0.5));
// sa: how far in each sheet is; rays: [{ c, r, p }], a ray from that pixel that has got p of the way; px(c, r): a
// colour for a pixel of the screen; marks: pixels to outline ([c, r, a]).
function fanDraw(ctx, P, { sa = [1, 1, 1, 1], rays = [], px = null, marks = [], eye = 1 } = {}) {
  const poly = (pts) => { ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
  const cell = (c, r) => [P(0, fanY(r), fanZ(c)), P(0, fanY(r), fanZ(c + 1)), P(0, fanY(r + 1), fanZ(c + 1)), P(0, fanY(r + 1), fanZ(c))];
  const corners = [P(0, fanY(0), fanZ(0)), P(0, fanY(0), fanZ(FAN.cols)), P(0, fanY(FAN.rows), fanZ(FAN.cols)), P(0, fanY(FAN.rows), fanZ(0))], E = P(-400, 0, 0);
  // the eye, and the edges of what it looks through
  ctx.lineCap = 'round'; ctx.strokeStyle = hexA(C.fg, 0.16 * eye); ctx.lineWidth = 1.5; ctx.beginPath(); for (const k of corners) { ctx.moveTo(E[0], E[1]); ctx.lineTo(k[0], k[1]); } ctx.stroke();
  wEye(ctx, E[0], E[1], 1.25, eye, Math.atan2(-FAN_AX[1], FAN_AX[0]));
  // the screen
  poly(corners); ctx.fillStyle = hexA(C.panel, 0.94); ctx.fill();
  if (px) for (let r = 0; r < FAN.rows; r++) for (let c = 0; c < FAN.cols; c++) { const v = px(c, r); if (v) { poly(cell(c, r)); ctx.fillStyle = v; ctx.fill(); } }
  ctx.strokeStyle = C.line2; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let c = 0; c <= FAN.cols; c++) { const a = P(0, fanY(0), fanZ(c)), b = P(0, fanY(FAN.rows), fanZ(c)); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  for (let r = 0; r <= FAN.rows; r++) { const a = P(0, fanY(r), fanZ(0)), b = P(0, fanY(r), fanZ(FAN.cols)); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  ctx.stroke();
  // the sheets, the far ones first
  [0, 1, 2, 3].map((q) => { const [c0, c1] = fanCols(q); return { q, c0, c1, d0: fanDepthAt(q, c0), d1: fanDepthAt(q, c1) }; }).sort((a, b) => b.d0 + b.d1 - a.d0 - a.d1).forEach(({ q, c0, c1, d0, d1 }) => {
    if (sa[q] <= 0.003) return;
    const [r0, r1] = FAN.rowsOf[q];
    poly([P(fanX(d0), fanY(r0), fanZ(c0)), P(fanX(d1), fanY(r0), fanZ(c1)), P(fanX(d1), fanY(r1), fanZ(c1)), P(fanX(d0), fanY(r1), fanZ(c0))]);
    ctx.fillStyle = hexA(OIT.cols[q], 0.3 * sa[q]); ctx.fill(); ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(OIT.cols[q], 0.95 * sa[q]); ctx.stroke();
  });
  // rays straight back from their pixels, and what they meet
  for (const ray of rays) {
    const a = ray.a ?? 1; if (a <= 0.003 || ray.p <= 0) continue;
    const Y = fanY(ray.r + 0.5), Z = fanZ(ray.c + 0.5), Xe = (ray.far || FAN_FAR) * ray.p, p0 = P(0, Y, Z), p1 = P(Xe, Y, Z);
    ctx.strokeStyle = hexA(C.fg, 0.16 * a); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    ctx.strokeStyle = hexA(C.fg, 0.9 * a); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    for (const q of fanHits(ray.c, ray.r)) {
      if (sa[q] <= 0.5) continue;
      const Xh = fanX(fanDepthAt(q, ray.c + 0.5)), k = backOut(clamp((Xe - Xh) / 36, 0, 1)); if (k <= 0) continue;
      const h = P(Xh, Y, Z); ctx.beginPath(); ctx.arc(h[0], h[1], 11 * k, 0, TAU); ctx.fillStyle = hexA(OIT.cols[q], a); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg, a); ctx.stroke();
    }
  }
  for (const [c, r, a = 1] of marks) { if (a <= 0.003) continue; poly(cell(c, r)); ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(C.fg, a); ctx.stroke(); }
}
// how many of a ray's hits it has reached, when it has got p of the way
const fanReached = (c, r, p) => fanHits(c, r).filter((q) => fanX(fanDepthAt(q, c + 0.5)) <= FAN_FAR * p - 18).length;

// ---- the eye and two rays ----
// The glass in space, the eye and its screen. A ray from one pixel, then a ray from another: each reads out what it
// met, nearest first, at its far end.
const TR = { T: 11.5, A: [1, 2], B: [7, 3], tA: 1.7, tB: 4.8, len: 1.9, ox: 570, oy: 520, s: 1.5, endX: 1330 };
function drawTwoRays(ctx, t) {
  const P = fanView(TR.ox, TR.oy, TR.s), sa = [0, 1, 2, 3].map((q) => seg(t, 0.3 + q * 0.18, 0.9 + q * 0.18));
  ctx.save(); ctx.globalAlpha *= wFade(t, TR.T);
  // each ray runs on past the glass to the same line on the stage, where it lists what it met
  const rays = [[TR.A, TR.tA], [TR.B, TR.tB]].map(([[c, r], t0]) => ({ c, r, t0, p: seg(t, t0, t0 + TR.len, linear), far: (TR.endX - TR.ox + TR.s * 0.7 * fanZ(c + 0.5)) / (TR.s * FAN_AX[0]) }));
  fanDraw(ctx, P, { sa, rays, marks: rays.map((ray) => [ray.c, ray.r, seg(t, ray.t0 - 0.5, ray.t0 - 0.2)]) });
  rays.forEach((ray) => {
    const end = P(ray.far, fanY(ray.r + 0.5), fanZ(ray.c + 0.5));
    fanHits(ray.c, ray.r).forEach((q, k) => {
      const a = backOut(clamp((ray.far * ray.p - fanX(fanDepthAt(q, ray.c + 0.5))) / 40, 0, 1)); if (a <= 0) return;
      ctx.save(); ctx.translate(end[0] + 64 + k * 90, end[1]); ctx.scale(a, a); wChip(ctx, 0, 0, 76, 62, q); ctx.restore();
    });
  });
  ctx.restore();
}

// ---- two sheets that cross: no order is right ----
// Two sheets from above, crossing; the eye, a column of pixels, a ray from each. The upper rays meet blue first, the
// lower ones amber. Beside it the screen three times: blue drawn last, amber drawn last, and every pixel in its own
// order. Either order gets one half wrong.
const CR = { T: 10.5, n: 8, ph: 52, y0: 330, sx: 330, step: 0.62, a: 0.62 };
function drawCross(ctx, t) {
  const { n, ph, y0 } = CR, yOf = (i) => y0 + (i + 0.5) * ph, top = y0 - 30, len = n * ph + 60;
  const nearOf = (i) => (i < n / 2 ? 0 : 1), sweep = t - 0.9, cur = Math.floor(sweep / CR.step), done = (i) => seg(sweep, i * CR.step, i * CR.step + 0.3), rim = seg(t, 0.9 + n * CR.step + 0.3, 0.9 + n * CR.step + 0.7);
  const X = (q, y) => (q === 0 ? 560 + ((y - top) / len) * 440 : 1000 - ((y - top) / len) * 440);
  ctx.save(); ctx.globalAlpha *= wFade(t, CR.T); ctx.lineCap = 'round';
  wEye(ctx, 170, y0 + (n * ph) / 2, 1.25);
  for (let i = 0; i < n; i++) { const on = i === cur; ctx.strokeStyle = hexA(C.fg, on ? 0.9 : 0.1); ctx.lineWidth = on ? 3 : 1.5; ctx.beginPath(); ctx.moveTo(CR.sx + 22, yOf(i)); ctx.lineTo(1090, yOf(i)); ctx.stroke(); }
  for (const q of [1, 0]) { ctx.strokeStyle = OIT.cols[q]; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(X(q, top), top); ctx.lineTo(X(q, top + len), top + len); ctx.stroke(); }
  if (cur >= 0 && cur < n) for (const q of [0, 1]) { const k = backOut(clamp((sweep - cur * CR.step) / 0.2, 0, 1)); ctx.beginPath(); ctx.arc(X(q, yOf(cur)), yOf(cur), 12 * k, 0, TAU); ctx.fillStyle = OIT.cols[q]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = C.fg; ctx.stroke(); }
  for (let i = 0; i < n; i++) { const on = i === cur; ctx.fillStyle = C.panel; ctx.fillRect(CR.sx - 22, y0 + i * ph, 44, ph); ctx.lineWidth = on ? 3 : 1.5; ctx.strokeStyle = on ? C.fg : C.line2; ctx.strokeRect(CR.sx - 22, y0 + i * ph, 44, ph); }
  // the screen, three times
  [[1, 0], [0, 1], null].forEach((order, s) => {
    const x = 1210 + s * 220, w = 170;
    for (let i = 0; i < n; i++) {
      const ord = order || (nearOf(i) === 0 ? [1, 0] : [0, 1]);   // per pixel: the far one first
      ctx.fillStyle = C.panel; ctx.fillRect(x, y0 + i * ph, w, ph);
      ctx.fillStyle = rgba(wBlend(ord, CR.a), done(i)); ctx.fillRect(x, y0 + i * ph, w, ph);
    }
    ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.strokeRect(x, y0, w, n * ph);
    if (order) {
      order.forEach((q, k) => wBadge(ctx, x + w / 2 - 34 + k * 68, y0 - 62, 25, q, k + 1));
      const up = order[1] === 1;   // drawn last, amber is on top everywhere: wrong where blue is the nearer one, the upper half
      ctx.lineWidth = 5; ctx.strokeStyle = hexA(C.red, rim); ctx.strokeRect(x - 7, y0 + (up ? 0 : (n / 2) * ph) - (up ? 7 : 0), w + 14, (n / 2) * ph + 7);
    } else wText(ctx, 'each pixel its own', x + w / 2, y0 - 62, { px: 26, align: 'center' });
  });
  ctx.restore();
}

// ---- the screen, and two of its pixels ----
// The screen from the front, every pixel the colour it should be. One pixel stays outlined and another moves about;
// beside the screen, what each has behind it, nearest first. From one pixel to the next the order changes.
const MP = { T: 13.5, cell: 118, x0: 90, y0: 186, fixed: [3, 2], path: [[4, 2], [4, 3], [3, 3], [2, 2], [5, 3], [5, 1]], hold: 1.95 };
const mapOrder = (c, r) => ptSorted(c, r, PT.objs.length).map((o) => o.q);
function drawMap(ctx, t) {
  const { cell, x0, y0 } = MP, mid = (c, r) => [x0 + (c + 0.5) * cell, y0 + (r + 0.5) * cell];
  ctx.save(); ctx.globalAlpha *= wFade(t, MP.T);
  for (let r = 0; r < PT.rows; r++) for (let c = 0; c < PT.cols; c++) {
    const ord = mapOrder(c, r); ctx.fillStyle = ord.length ? rgba(wBlend([...ord].reverse(), 0.5, C.panel)) : C.panel;
    ctx.fillRect(x0 + c * cell + 2, y0 + r * cell + 2, cell - 4, cell - 4);
  }
  const k = clamp(Math.floor((t - 0.8) / MP.hold), 0, MP.path.length - 1), mv = seg(t - 0.8 - k * MP.hold, 0, 0.5), from = MP.path[Math.max(0, k - 1)], to = MP.path[k];
  const pos = [lerp(from[0], to[0], mv), lerp(from[1], to[1], mv)];
  // what a pixel has behind it, as a row of cells; between two pixels the entries move to their new places
  const stack = (y, a, b, m) => {
    const sx = 1200, cw = 136, ch = 108;
    for (let i = 0; i < 4; i++) drawCell(ctx, sx + (i + 0.5) * cw, y, cw, ch);
    for (let q = 0; q < 4; q++) {
      const ia = a.indexOf(q), ib = b.indexOf(q), al = lerp(ia < 0 ? 0 : 1, ib < 0 ? 0 : 1, m); if (al <= 0.003) continue;
      wChip(ctx, sx + (lerp(ia < 0 ? ib : ia, ib < 0 ? ia : ib, m) + 0.5) * cw, y, cw * 0.72, ch * 0.66, q, al, 14);
    }
    wText(ctx, 'near', sx + 4, y + ch / 2 + 30, { px: 24, color: C.dim }); wText(ctx, 'far', sx + 4 * cw - 4, y + ch / 2 + 30, { px: 24, color: C.dim, align: 'right' });
    return [sx, y];
  };
  const links = [[mid(...MP.fixed), stack(340, mapOrder(...MP.fixed), mapOrder(...MP.fixed), 1)], [mid(...pos), stack(730, mapOrder(...from), mapOrder(...to), mv)]];
  for (const [p, s] of links) {
    ctx.strokeStyle = hexA(C.fg, 0.4); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p[0] + cell / 2, p[1]); ctx.lineTo(s[0] - 14, s[1]); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = C.fg; ctx.strokeRect(p[0] - cell / 2, p[1] - cell / 2, cell, cell);
  }
  ctx.restore();
}

defWay('w-pixel', 'two sheets that cross: no order is right', CR.T, drawCross, () => [1.5, 3.4, 5.9, 6.9]);
defWay('w-pixel', 'the screen, and two of its pixels', MP.T, drawMap, () => MP.path.map((_, k) => 0.8 + k * MP.hold + 0.6));
defWay('w-pixel', 'the eye and two rays', TR.T, drawTwoRays, () => [1.2, TR.tA + TR.len + 0.1, TR.tB + TR.len + 0.1]);
