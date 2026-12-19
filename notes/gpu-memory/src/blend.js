// ---------- blending order: the same scene, drawn in different orders ----------
// A row is 1520 x 560: on the left the eye, its little screen and the four quads, each numbered by the order it is
// drawn in, fading in in that order; on the right, the screen as the camera sees it, the four quads from the front
// (FLK.quads' footprints). With traditional blending each quad goes onto the screen as it is drawn, on top of whatever
// is there, so the one drawn last wins and another order gives another picture. With order-independent transparency
// the screen comes out the same for every order: 'live', each quad blended into its right place as it comes in; 'end',
// nothing on the screen until all are in, then all of it at once (the trick, later in the video).
const BL = { w: 1520, h: 560, scr: [1020, 70, 420, 420], alpha: 0.64 };   // a little more opaque than the 3D view, so the one drawn last clearly wins
const BL_CFG = () => ({ orders: [[3, 2, 1, 0], [0, 1, 2, 3], [1, 3, 0, 2]], mode: 'traditional', show: 'live', every: false, fade: 0.5, gap: 0.75, copies: 1, focus: 0 });
// A loop: the k-th drawn quad fades in at q[k] in every row at once; the 'end' screen resolves once all are in; it holds, then fades.
function blPlan(cfg) {
  const P = { q: [0, 1, 2, 3].map((k) => 0.6 + k * cfg.gap) };
  P.allIn = P.q[3] + cfg.fade; P.res0 = P.allIn + 0.35; P.res1 = P.res0 + 0.6; P.out0 = P.res1 + 2.4; P.out1 = P.out0 + 0.6; P.T = P.out1 + 0.3;
  return P;
}
function blMoments(cfg) { const P = blPlan(cfg); return [0, ...P.q.map((v) => v + cfg.fade), P.res1, P.out0 - 0.2]; }
// The screen: the quads from the front, each blended in the order of list, each as far in as alphas says.
function blScreen(ctx, r, list, alphas, a) {
  rr(ctx, r[0] - 12, r[1] - 12, r[2] + 24, r[3] + 24, 14); ctx.fillStyle = hexA(C.bg, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  const g = r[2] / FLK.n;
  for (const i of list) {
    const al = alphas[i] * a; if (al <= 0.003) continue;
    const [x0, y0, x1, y1] = FLK.quads[i];
    ctx.fillStyle = hexA(OIT.cols[i], BL.alpha * al); ctx.fillRect(r[0] + x0 * g, r[1] + y0 * g, (x1 - x0) * g, (y1 - y0) * g);
  }
}
// One row: the scene drawn in this order at time t, a its opacity.
function blRow(ctx, cfg, P, order, t, a) {
  if (a <= 0.003) return;
  const slotOf = [0, 0, 0, 0]; order.forEach((q, k) => { slotOf[q] = k; });
  const out = 1 - seg(t, P.out0, P.out1), qa = [0, 1, 2, 3].map((i) => seg(t, P.q[slotOf[i]], P.q[slotOf[i]] + cfg.fade, linear) * out);
  ctx.save(); ctx.globalAlpha *= a;
  oitDrawScreen(ctx, null);
  oitDrawEye(ctx);
  for (let i = 3; i >= 0; i--) {
    if (qa[i] <= 0.003) continue;
    const Q = oitPaneQuad(i);
    ctx.beginPath(); Q.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
    ctx.fillStyle = hexA(OIT.cols[i], 0.4 * qa[i]); ctx.fill(); ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(OIT.cols[i], 0.95 * qa[i]); ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    if (qa[i] <= 0.003) continue;
    const [bx, by] = oitBadgeAt(i), k = backOut(qa[i]);
    ctx.save(); ctx.translate(bx, by); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, TAU); ctx.fillStyle = hexA(OIT.cols[i], qa[i]); ctx.fill();
    oitNum(ctx, slotOf[i] + 1, 0, 0, 24, C.bg, qa[i]);
    ctx.restore();
  }
  if (cfg.mode === 'traditional') blScreen(ctx, BL.scr, order, qa, 1);
  else if (cfg.show === 'live') blScreen(ctx, BL.scr, [3, 2, 1, 0], qa, 1);
  else { const r = seg(t, P.res0, P.res1) * out; blScreen(ctx, BL.scr, [3, 2, 1, 0], [r, r, r, r], 1); }
  ctx.restore();
}
// Where the rows go: copies 0 is the first row alone, filling the stage; 1 is three rows, one under the other. The two
// copies slide in from below as they come, and dim while the first is in focus.
function blRects(cfg) {
  const rows = [0, 1, 2].map((r) => [70, 8 + r * 358, 1780, 350]), full = [50, 70, 1820, 940];
  return [lerpRect(full, rows[0], smooth(clamp(cfg.copies, 0, 1))), rows[1], rows[2]];
}
function drawBlend(ctx, t, cfg) {
  const P = blPlan(cfg), R = blRects(cfg), c = clamp(cfg.copies, 0, 1);
  for (let r = 2; r >= 0; r--) {
    const a = r === 0 ? 1 : c * (1 - 0.72 * cfg.focus), slide = r === 0 ? 0 : (1 - smooth(c)) * 140;
    if (a <= 0.003) continue;
    const f = fitBox(BL.w, BL.h, R[r]);
    ctx.save(); ctx.translate(f.x, f.y + slide); ctx.scale(f.s, f.s);
    blRow(ctx, cfg, P, cfg.orders[r], t, a);
    ctx.restore();
  }
}
