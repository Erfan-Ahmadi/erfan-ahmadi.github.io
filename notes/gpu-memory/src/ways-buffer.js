// ---------- ways of showing the buffer: an array for every pixel ----------

// ---- the eye, and the screen's arrays in step ----
// Left, the glass in space with the eye and its screen. Right, the same screen from the front, every pixel with its
// own little array. As each sheet is drawn on the left, it goes into the arrays of the pixels it covers on the right,
// each at its own place. Then one pixel is picked out in both, with its ray on the left and its array, large, below.
const SY = { T: 16.4, draw: [1, 0, 3, 2], t0: 0.8, gap: 1.6, probe: [[1, 2], [4, 2], [7, 3], [5, 4]], hold: 1.9, cell: 86, gx: 990, gy: 170 };
SY.tp = SY.t0 + 4 * SY.gap + 0.6;
function drawSynced(ctx, t) {
  const P = fanView(350, 470, 0.95), { cell, gx, gy } = SY, tOf = (q) => SY.t0 + SY.draw.indexOf(q) * SY.gap;
  ctx.save(); ctx.globalAlpha *= wFade(t, SY.T);
  const k = clamp(Math.floor((t - SY.tp) / SY.hold), 0, SY.probe.length - 1), u = t - SY.tp - k * SY.hold, on = seg(t, SY.tp, SY.tp + 0.3);
  const from = SY.probe[Math.max(0, k - 1)], to = SY.probe[k], mv = seg(u, 0, 0.45), pc = lerp(from[0], to[0], mv), pr = lerp(from[1], to[1], mv);
  fanDraw(ctx, P, { sa: [0, 1, 2, 3].map((q) => seg(t, tOf(q), tOf(q) + 0.6)), rays: on > 0 ? [{ c: to[0], r: to[1], p: seg(u, 0.45, 1.0, linear), a: on * (1 - seg(u, SY.hold - 0.25, SY.hold) * (k < SY.probe.length - 1 ? 1 : 0)) }] : [], marks: on > 0 ? [[pc, pr, on]] : [] });
  // the screen from the front
  for (let r = 0; r < FAN.rows; r++) for (let c = 0; c < FAN.cols; c++) {
    const x = gx + c * cell, y = gy + r * cell, hits = fanHits(c, r);
    ctx.fillStyle = C.panel; ctx.fillRect(x, y, cell, cell);
    for (const q of hits) { const f = bump(t, tOf(q) + 0.15, 1.1); if (f > 0) { ctx.fillStyle = hexA(OIT.cols[q], 0.34 * f); ctx.fillRect(x, y, cell, cell); } }
    ctx.lineWidth = 1.5; ctx.strokeStyle = C.line2; ctx.strokeRect(x, y, cell, cell);
    for (let s = 0; s < 4; s++) { ctx.lineWidth = 1; ctx.strokeStyle = C.line2; ctx.strokeRect(x + 7 + s * 18.5, y + 19, 16, 48); }
    const p = (q) => seg(t, tOf(q) + 0.75 + c * 0.03, tOf(q) + 1.2 + c * 0.03);
    hits.forEach((q, i) => {
      const slot = hits.slice(0, i).reduce((n, j) => n + p(j), 0);   // the nearer ones that are in already sit before it
      ctx.fillStyle = hexA(OIT.cols[q], p(q)); ctx.fillRect(x + 8.5 + slot * 18.5, y + 20.5, 13, 45);
    });
  }
  // the pixel picked out, and its array, large
  if (on > 0.003) {
    const x = gx + (pc + 0.5) * cell, y = gy + (pr + 0.5) * cell, ay = 870, cw = 124, ch = 96, ax = gx + (FAN.cols * cell) / 2 - 2 * cw, a = fanHits(...from), b = fanHits(...to);
    ctx.strokeStyle = hexA(C.fg, 0.35 * on); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y + cell / 2); ctx.lineTo(ax + 2 * cw, ay - ch / 2 - 12); ctx.stroke();
    ctx.lineWidth = 4.5; ctx.strokeStyle = hexA(C.fg, on); ctx.strokeRect(x - cell / 2, y - cell / 2, cell, cell);
    for (let i = 0; i < 4; i++) drawCell(ctx, ax + (i + 0.5) * cw, ay, cw, ch, { a: on });
    for (let q = 0; q < 4; q++) {
      const ia = a.indexOf(q), ib = b.indexOf(q), al = lerp(ia < 0 ? 0 : 1, ib < 0 ? 0 : 1, mv); if (al <= 0.003) continue;
      wChip(ctx, ax + (lerp(ia < 0 ? ib : ia, ib < 0 ? ia : ib, mv) + 0.5) * cw, ay, cw * 0.72, ch * 0.66, q, al * on, 14);
    }
    wText(ctx, 'near', ax - 16, ay, { px: 24, color: C.dim, align: 'right', a: on }); wText(ctx, 'far', ax + 4 * cw + 16, ay, { px: 24, color: C.dim, a: on });
  }
  ctx.restore();
}

// ---- a tower on every pixel ----
// The screen lying flat, seen from a corner, and on every pixel a tower of bricks: what the pixel has behind it, the
// farthest at the bottom. Each sheet that is drawn puts a brick into the tower of every pixel it covers; where it is
// nearer than what is there it lands on top, where it is farther the bricks above it rise to let it in. At the end one
// tower is picked out, with the same bricks as an array beside it.
const TW = { T: 14, hw: 80, hh: 40, bh: 40, ox: 800, oy: 290, draw: [1, 0, 3, 2], t0: 0.7, gap: 2.0, focus: [3, 2], lift: 210 };
TW.tf = TW.t0 + 4 * TW.gap + 0.5;
function twBrick(ctx, c, r, lvl, thick, q, dim, lift = 0) {
  if (thick <= 0.01) return;
  const x = TW.ox + (c - r) * TW.hw, y = TW.oy + (c + r + 1) * TW.hh - lift, w = TW.hw * 0.84, h = TW.hh * 0.84, yt = y - (lvl + thick) * TW.bh, yb = y - lvl * TW.bh, col = OIT.cols[q];
  const face = (pts, shade) => { ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = mixHex(col, C.bg, 1 - (1 - shade) * dim); ctx.fill(); };
  face([[x - w, yt], [x, yt + h], [x, yb + h], [x - w, yb]], 0.3);
  face([[x, yt + h], [x + w, yt], [x + w, yb], [x, yb + h]], 0.52);
  face([[x, yt - h], [x + w, yt], [x, yt + h], [x - w, yt]], 0);
}
function drawTowers(ctx, t) {
  const tOf = (q) => TW.t0 + TW.draw.indexOf(q) * TW.gap, [fc, fr] = TW.focus, foc = seg(t, TW.tf, TW.tf + 0.7);
  ctx.save(); ctx.globalAlpha *= wFade(t, TW.T);
  // the screen: every pixel a tile, lit as a sheet is drawn over it
  for (let r = 0; r < PT.rows; r++) for (let c = 0; c < PT.cols; c++) {
    const x = TW.ox + (c - r) * TW.hw, y = TW.oy + (c + r + 1) * TW.hh, dim = c === fc && r === fr ? 1 : 1 - 0.7 * foc;
    ctx.beginPath(); ctx.moveTo(x, y - TW.hh); ctx.lineTo(x + TW.hw, y); ctx.lineTo(x, y + TW.hh); ctx.lineTo(x - TW.hw, y); ctx.closePath();
    let tint = null, f = 0; for (const o of PT.objs) if (ptCovers(o, c, r)) { const v = bump(t, tOf(o.q) + 0.05, 1.0); if (v > f) { f = v; tint = o.q; } }
    ctx.fillStyle = tint == null ? hexA(C.panel, dim) : mixHex(C.panel, OIT.cols[tint], 0.5 * f, dim); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, dim); ctx.stroke();
  }
  // the towers, the pixels at the back first; the one picked out rises clear of the rest and is drawn last
  const tower = (c, r, d, dim, lift) => {
    const here = PT.objs.filter((o) => ptCovers(o, c, r)), p = (o) => seg(t, tOf(o.q) + 0.7 + d * 0.035, tOf(o.q) + 1.35 + d * 0.035);
    here.map((o) => ({ o, lvl: here.reduce((n, j) => n + (j.z(c, r) > o.z(c, r) ? p(j) : 0), 0) })).sort((a, b) => a.lvl - b.lvl).forEach(({ o, lvl }) => twBrick(ctx, c, r, lvl, p(o), o.q, dim, lift));
  };
  for (let d = 0; d <= PT.cols + PT.rows - 2; d++) for (let c = Math.max(0, d - PT.rows + 1); c <= Math.min(PT.cols - 1, d); c++) if (!(c === fc && d - c === fr && foc > 0)) tower(c, d - c, d, 1 - 0.72 * foc, 0);
  if (foc > 0) tower(fc, fr, fc + fr, 1, TW.lift * foc);
  // one tower, and its bricks as an array: the top one, the nearest, first
  if (foc > 0.003) {
    const arr = ptSorted(fc, fr, PT.objs.length), cw = 112, ch = 88, ax = 1380, ay = 900, top = [TW.ox + (fc - fr) * TW.hw, TW.oy + (fc + fr + 1) * TW.hh - TW.lift * foc - (arr.length / 2) * TW.bh];
    ctx.strokeStyle = hexA(C.fg, 0.4 * foc); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(top[0] + TW.hw * 0.84 + 8, top[1]); ctx.lineTo(ax + 2 * cw, ay - ch / 2 - 14); ctx.stroke();
    wArray(ctx, ax + 2 * cw, ay, cw, ch, 4, arr.map((o) => o.q), { a: foc });
    wText(ctx, 'near', ax + 4, ay + ch / 2 + 28, { px: 24, color: C.dim, a: foc }); wText(ctx, 'far', ax + 4 * cw - 4, ay + ch / 2 + 28, { px: 24, color: C.dim, align: 'right', a: foc });
  }
  ctx.restore();
}

// ---- drawn at once, or kept and drawn at the end ----
// One pixel, twice, and the same four sheets arriving in the same order. Above, each is blended into the pixel as it
// comes. Below, each is put into the pixel's array at its place, nothing is drawn, and only when all are in is the
// array blended, the farthest first. The two pixels end up different.
const KP = { T: 13, order: [1, 0, 3, 2], t0: 0.9, gap: 1.6, yA: 330, yB: 740, px: 1600, ax: 860, cw: 120, ch: 98, a: 0.62 };
KP.tr = KP.t0 + 3 * KP.gap + 1.7;
function drawKeep(ctx, t) {
  const { yA, yB, px, ax, cw, ch } = KP, tOf = (q) => KP.t0 + KP.order.indexOf(q) * KP.gap, slotX = (i) => ax + (i + 0.5) * cw;
  ctx.save(); ctx.globalAlpha *= wFade(t, KP.T);
  wText(ctx, 'blended as they come', 130, yA - 118, { px: 30 }); wText(ctx, 'kept in order, blended at the end', 130, yB - 118, { px: 30 });
  for (let i = 0; i < 4; i++) drawCell(ctx, slotX(i), yB, cw, ch);
  wText(ctx, 'near', ax + 4, yB + ch / 2 + 28, { px: 24, color: C.dim }); wText(ctx, 'far', ax + 4 * cw - 4, yB + ch / 2 + 28, { px: 24, color: C.dim, align: 'right' });
  // the pixel above takes each coat as it lands; the one below, the array's entries at the end, the farthest first
  const tRes = (q) => KP.tr + (3 - q) * 0.5;
  const top = KP.order.reduce((rgb, q) => wOver(rgb, OIT.cols[q], KP.a * seg(t, tOf(q) + 1.15, tOf(q) + 1.35)), hexRgb(C.panel));
  const bot = [3, 2, 1, 0].reduce((rgb, q) => wOver(rgb, OIT.cols[q], KP.a * seg(t, tRes(q) + 0.45, tRes(q) + 0.65)), hexRgb(C.panel));
  wPixel(ctx, px, yA, 170, top, 1, seg(t, tRes(0) + 0.8, tRes(0) + 1.2)); wPixel(ctx, px, yB, 170, bot);
  for (const q of KP.order) {
    const t0 = tOf(q), inn = seg(t, t0, t0 + 0.45), go = seg(t, t0 + 0.6, t0 + 1.2); if (inn <= 0) continue;
    const idx = KP.order.reduce((n, j) => n + (j < q ? seg(t, tOf(j) + 0.7, tOf(j) + 1.15) : 0), 0);   // the nearer ones that came later move it along
    const x0 = lerp(130, 440, inn), w = cw * 0.72, h = ch * 0.66;
    wChip(ctx, lerp(x0, px, go), yA, w, h, q, inn * (1 - seg(go, 0.8, 1)), 14);
    wChip(ctx, go >= 1 ? slotX(idx) : lerp(x0, slotX(idx), go), yB, w, h, q, inn, 14);
    const res = seg(t, tRes(q), tRes(q) + 0.5); if (res > 0 && res < 1) wChip(ctx, lerp(slotX(idx), px, res), yB, w, h, q, 1 - seg(res, 0.8, 1), 14);
  }
  ctx.restore();
}

defWay('w-buffer', 'the eye, and the screen\u2019s arrays in step', SY.T, drawSynced, () => [...SY.draw.map((_, k) => SY.t0 + k * SY.gap + 1.5), ...SY.probe.map((_, k) => SY.tp + k * SY.hold + 1.1)]);
defWay('w-buffer', 'a tower on every pixel', TW.T, drawTowers, () => [...TW.draw.map((_, k) => TW.t0 + k * TW.gap + 1.9), TW.tf + 0.8]);
defWay('w-buffer', 'blended at once, or kept for the end', KP.T, drawKeep, () => [...KP.order.map((_, k) => KP.t0 + k * KP.gap + 1.4), KP.tr + 2.3, KP.tr + 3.3]);
