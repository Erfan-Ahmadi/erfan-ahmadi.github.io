// ---------- ways of showing why the order matters ----------

// ---- two sheets, two orders ----
// The same two see-through sheets in both pictures, the blue one nearer. Left, the far one is drawn first; right, the
// near one. Where they overlap the colour comes out different; the two colours are then held side by side.
const SW = { T: 9, a: 0.62, w: 400, h: 300, cy: 400 };
function drawSwap(ctx, t) {
  const far = 1, near = 0, { w, h, cy } = SW;
  ctx.save(); ctx.globalAlpha *= wFade(t, SW.T);
  [[far, near], [near, far]].forEach((order, p) => {
    const cx = p ? 1420 : 500, at = (q) => (q === far ? [cx - 75, cy - 50] : [cx + 75, cy + 50]);
    order.forEach((q, k) => {
      const a = seg(t, 0.6 + k * 1.2, 1.2 + k * 1.2, linear), [x, y] = at(q);
      rr(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.fillStyle = hexA(OIT.cols[q], SW.a * a); ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(OIT.cols[q], 0.9 * a); ctx.stroke();
    });
    order.forEach((q, k) => { const a = seg(t, 0.6 + k * 1.2, 1.0 + k * 1.2), [x, y] = at(q), s = q === far ? -1 : 1; wBadge(ctx, x + s * (w / 2 - 4), y + s * (h / 2 - 4), 25, q, k + 1, a, backOut(a)); });
    wText(ctx, p ? 'drawn front to back' : 'drawn back to front', cx, 640, { px: 30, align: 'center', a: seg(t, 0.3, 0.8) });
    // where they overlap: outlined, then its colour is taken out to the middle
    const ring = seg(t, 3.2, 3.6), fly = seg(t, 3.9, 4.9), rgb = wBlend(order, SW.a);
    if (ring > 0.003) { rr(ctx, cx - 125, cy - 100, 250, 200, 4); ctx.lineWidth = 4; ctx.strokeStyle = hexA(C.fg, ring); ctx.stroke(); }
    if (fly > 0.003) {
      const x = lerp(cx, 960 + (p ? 100 : -100), fly), s = lerp(200, 150, fly);
      rr(ctx, x - s / 2, cy - s / 2, s, s, 10); ctx.fillStyle = rgba(rgb, 1); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.fg; ctx.stroke();
    }
  });
  wText(ctx, '\u2260', 960, SW.cy - 4, { px: 84, color: C.fg, align: 'center', family: SERIF, a: seg(t, 4.9, 5.3) });
  // which one is nearer: the two from the side, with the eye
  const cue = seg(t, 0.2, 0.7);
  ctx.strokeStyle = hexA(C.fg, 0.3 * cue); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(800, 860); ctx.lineTo(1190, 860); ctx.stroke();
  [[near, 960], [far, 1090]].forEach(([q, x]) => { ctx.strokeStyle = hexA(OIT.cols[q], cue); ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x, 805); ctx.lineTo(x, 915); ctx.stroke(); });
  wEye(ctx, 760, 860, 1, cue);
  ctx.restore();
}

// ---- the last coat takes half ----
// One pixel as a bar: every sheet drawn over it takes half of the bar and squeezes what was there into the other half.
// So the sheet drawn last is half of what you see. Two rows: drawn back to front, and in another order (a new one each
// loop); the two pixels end up different.
const SHR = { T: 10.5, t0: 0.8, gap: 1.35, dur: 0.75, other: [[0, 1, 2, 3], [1, 3, 0, 2], [2, 0, 3, 1]] };
function drawShares(ctx, t, clock = 0) {
  const loop = Math.max(0, Math.round((clock - t) / SHR.T));
  ctx.save(); ctx.globalAlpha *= wFade(t, SHR.T);
  [[3, 2, 1, 0], SHR.other[loop % SHR.other.length]].forEach((order, r) => {
    const y = r ? 720 : 330, bx = 600, bw = 880, bh = 124, shares = [];
    let left = 1, moving = 0;
    wText(ctx, r ? 'in another order' : 'drawn back to front', 150, y - 108, { px: 30 });
    order.forEach((q, k) => {
      const tk = SHR.t0 + k * SHR.gap, p = seg(t, tk, tk + SHR.dur), pop = backOut(clamp((t - tk + 0.3) / 0.3, 0, 1));
      moving = Math.max(moving, bump(t, tk, SHR.dur));
      if (pop > 0) { ctx.save(); ctx.translate(190 + k * 98, y); ctx.scale(pop, pop); wChip(ctx, 0, 0, 82, 70, q); oitNum(ctx, k + 1, 0, 0, 34, C.bg, 1); ctx.restore(); }
      if (p > 0) { shares.forEach((e) => { e.s *= 1 - OIT.alpha * p; }); left *= 1 - OIT.alpha * p; shares.unshift({ q, s: OIT.alpha * p }); }
    });
    ctx.fillStyle = C.panel; ctx.fillRect(bx, y - bh / 2, bw, bh);
    let x = bx;
    for (const e of shares) {
      const w = e.s * bw; ctx.fillStyle = OIT.cols[e.q]; ctx.fillRect(x, y - bh / 2, w, bh);
      if (w > 100) wText(ctx, `${+(e.s * 100).toFixed(1)}%`, x + w / 2, y + 2, { px: 30, color: C.bg, align: 'center', weight: 700, family: MONO, a: 1 - moving });
      x += w;
    }
    ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.strokeRect(bx, y - bh / 2, bw, bh);
    ctx.strokeStyle = hexA(C.fg2, 0.7); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1500, y); ctx.lineTo(1540, y); ctx.moveTo(1528, y - 10); ctx.lineTo(1540, y); ctx.lineTo(1528, y + 10); ctx.stroke();
    const rgb = shares.reduce((acc, e) => { const c = hexRgb(OIT.cols[e.q]); return acc.map((v, i) => v + e.s * c[i]); }, hexRgb(C.bg).map((v) => v * left));
    wPixel(ctx, 1630, y, 130, rgb);
  });
  ctx.restore();
}
const shrMoments = () => [0, 1, 2, 3].map((k) => SHR.t0 + k * SHR.gap + SHR.dur + 0.05);

// ---- from above: the camera goes around ----
// Four sheets seen from above, numbered in the order they are drawn, and the camera on its way round them; beside it,
// what the camera sees. First the order is the one that was right where the camera started: once the camera is on the
// other side, the far sheet is the one drawn last. Then the same walk with the order made again every frame.
const ORB = { T: 15, half: 7.5, cx: 600, cy: 500, rx: 440, ry: 330, xs: [450, 550, 650, 750], scr: [1500, 500] };
function drawOrbit(ctx, t) {
  const every = t >= ORB.half, u = (t % ORB.half) / ORB.half, { cx, cy, rx, ry } = ORB;
  const phi = seg(u, 0.1, 0.46) * (1 - seg(u, 0.58, 0.94)) * Math.PI;   // 0: on the left; PI: gone round to the right
  const cam = [cx - rx * Math.cos(phi), cy + ry * Math.sin(phi)], flip = every ? seg(phi, Math.PI / 2 - 0.07, Math.PI / 2 + 0.07, linear) : 0;
  const order = flip < 0.5 ? [3, 2, 1, 0] : [0, 1, 2, 3], wrong = every ? 0 : seg(phi, Math.PI / 2 + 0.12, Math.PI / 2 + 0.4);
  ctx.save(); ctx.globalAlpha *= wFade(t, ORB.T);
  // the camera's path, the sheets and their numbers
  ctx.setLineDash([4, 14]); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = hexA(C.fg, 0.2); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); ctx.stroke(); ctx.setLineDash([]);
  ORB.xs.forEach((x, i) => {
    ctx.strokeStyle = OIT.cols[i]; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, cy - 125); ctx.lineTo(x, cy + 125); ctx.stroke();
    wBadge(ctx, x, cy - 178, 24, i, order.indexOf(i) + 1, 1, Math.max(0.05, Math.abs(2 * flip - 1)));
  });
  const ang = Math.atan2(cy - cam[1], cx - cam[0]);
  ctx.save(); ctx.translate(cam[0], cam[1]); ctx.rotate(ang);
  ctx.strokeStyle = hexA(C.fg, 0.16); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(40, -8); ctx.lineTo(330, -150); ctx.moveTo(40, 8); ctx.lineTo(330, 150); ctx.stroke();
  rr(ctx, -36, -24, 60, 48, 9); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.fg; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, -10); ctx.lineTo(46, -22); ctx.lineTo(46, 22); ctx.lineTo(24, 10); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
  ctx.restore();
  wText(ctx, every ? 'sorted again every frame' : 'sorted once, for where the camera started', cx, 930, { px: 30, align: 'center', a: 1 - bump(t, ORB.half - 0.4, 0.8) });
  // what the camera sees: the sheets one over the other, each as wide as it looks from there, blended in the order drawn
  const [sx, sy] = ORB.scr;
  rr(ctx, sx - 290, sy - 240, 580, 480, 16); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = mixHex(C.line2, C.red, wrong); ctx.stroke();
  ctx.save(); rr(ctx, sx - 290, sy - 240, 580, 480, 16); ctx.clip();
  for (const i of order) {
    // nearer sheets look bigger; from the side each is as thin as it looks from there
    const k = 760 / (Math.hypot(ORB.xs[i] - cam[0], cy - cam[1]) + 330), w = Math.max(8, 250 * k * Math.abs(Math.cos(phi))), h = 250 * k, x = sx + (ORB.xs[i] - cx) * 1.15 * k * Math.sin(phi);
    rr(ctx, x - w / 2, sy - h / 2, w, h, Math.min(12, w / 2)); ctx.fillStyle = hexA(OIT.cols[i], 0.68); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(OIT.cols[i], 0.9); ctx.stroke();
  }
  ctx.restore();
  wText(ctx, 'what the camera sees', sx, sy - 275, { px: 28, align: 'center' });
  ctx.restore();
}

defWay('w-order', 'two sheets, two orders', SW.T, drawSwap, () => [1.3, 2.5, 3.7, 5.4]);
defWay('w-order', 'the last coat takes half', SHR.T, drawShares, shrMoments);
defWay('w-order', 'from above: the camera goes around', ORB.T, drawOrbit, () => [0.5, 3.4, 8, 10.9]);
