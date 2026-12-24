// ---------- three quads: sorting objects is not enough (script beats 25 to 28f) ----------
// A camera, its image plane and three see-through quads, pink the nearest, then yellow, then blue: seen from behind
// the camera and a little to its side. Beside it, the image the camera gets. The quads are drawn into the image one
// at a time, back to front. Then they go into each other and form a cross, and a ray from one pixel, then from
// another, is stepped through them: pink, yellow, blue on one side; blue, yellow, pink on the other.
// Depth runs along X, the image plane stands at X = 0 (Z across it, to the left; Y up), the camera's eye at X = -E.
// While they stand apart the quads are shifted sideways and up or down, so the image shows some of each; as they go
// into each other they come onto one upright line.
const TQ = { E: 330, A: 150, B: 105, w: 170, h: 112, depth: [300, 480, 660], Xc: 480, theta: 0.62, zoff: [100, 0, -110], yoff: [-50, 0, 80], cols: [3, 1, 0], alpha: 0.6,
  ox: 440, oy: 640, s: 1.25, out: [1262, 340, 600, 420], pix: [[0.37, 0.5], [0.63, 0.5]] };
// when things happen in the loop; the ray's steps are what a key press will do in the video
const TQT = { morph: [1.5, 2.7], draw: [3.2, 4.4, 5.6], fade: 0.6, cross: [7.3, 9.3], ray: [10.0, 14.9], steps: [[10.4, 11.8, 13.2], [15.3, 16.7, 18.1]], step: 0.6, T: 21.6 };
const tqP = (X, Y, Z) => [TQ.ox + TQ.s * (0.6 * X - 0.78 * Z), TQ.oy - TQ.s * (0.17 * X + 0.97 * Y + 0.15 * Z)];
const tqFar = (p) => 0.78 * p[0] - 0.23 * p[1] + 0.6 * p[2];   // how far a point is from whoever looks at the picture
// The quads when they are k of the way into each other: each one's centre, the direction along it, its slope dX/dZ.
function tqGeo(k) {
  return [0, 1, 2].map((i) => {
    const phi = (i - 1) * TQ.theta * k, c = [lerp(TQ.depth[i], TQ.Xc, k), TQ.yoff[i] * (1 - 0.7 * k), TQ.zoff[i] * (1 - k)], hx = Math.sin(phi), hz = Math.cos(phi), m = hx / hz;
    return { i, c, hx, hz, m, K: c[0] + TQ.E - m * c[2] };
  });
}
const tqCorners = (q, half = 0) => [[half > 0 ? 0 : -1, 1], [half < 0 ? 0 : 1, 1], [half < 0 ? 0 : 1, -1], [half > 0 ? 0 : -1, -1]].map(([a, b]) => [q.c[0] + a * TQ.w * q.hx, q.c[1] + b * TQ.h, q.c[2] + a * TQ.w * q.hz]);
// a point in space, as the camera sees it: across and down its image, each 0 to 1
const tqUV = (p) => { const f = TQ.E / (p[0] + TQ.E); return [0.5 - (p[2] * f) / (2 * TQ.A), 0.5 - (p[1] * f) / (2 * TQ.B)]; };
// The ray through a point of the image: where it is after s (1: on the image plane), and what it meets, nearest first.
function tqRay(G, [u, v]) {
  const z0 = (0.5 - u) * 2 * TQ.A, y0 = (0.5 - v) * 2 * TQ.B, at = (s) => [-TQ.E + s * TQ.E, s * y0, s * z0];
  const hits = G.map((q) => ({ i: q.i, s: q.K / (TQ.E - q.m * z0) })).filter((hit) => { const p = at(hit.s), q = G[hit.i]; return hit.s > 1 && Math.abs((p[0] - q.c[0]) * q.hx + (p[2] - q.c[2]) * q.hz) <= TQ.w && Math.abs(p[1] - q.c[1]) <= TQ.h; });
  return { at, hits: hits.sort((a, b) => a.s - b.s) };
}
// A frame is where the image sits on the stage, corner by corner; a point of the image goes to a point of the frame.
const tqMap = (F, u, v) => { const t = [lerp(F[0][0], F[1][0], u), lerp(F[0][1], F[1][1], u)], b = [lerp(F[3][0], F[2][0], u), lerp(F[3][1], F[2][1], u)]; return [lerp(t[0], b[0], v), lerp(t[1], b[1], v)]; };
const tqPlaneFrame = () => [tqP(0, TQ.B, TQ.A), tqP(0, TQ.B, -TQ.A), tqP(0, -TQ.B, -TQ.A), tqP(0, -TQ.B, TQ.A)];
const tqOutFrame = () => { const [x, y, w, h] = TQ.out; return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; };
function tqClip(poly, axis, lo, hi) {   // the part of a polygon with lo <= p[axis] <= hi
  for (const [bound, sign] of [[lo, 1], [hi, -1]]) {
    const out = [], inside = (p) => sign * (p[axis] - bound) >= 0;
    poly.forEach((p, n) => { const q = poly[(n + 1) % poly.length], a = inside(p), b = inside(q); if (a) out.push(p); if (a !== b) { const t = (bound - p[axis]) / (q[axis] - p[axis]); out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } });
    poly = out; if (poly.length < 3) return [];
  }
  return poly;
}
const tqPath = (ctx, pts) => { ctx.beginPath(); pts.forEach((p, n) => (n ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };
// The image, in a frame: the quads as the camera sees them, each as far in as a[i] says. Drawn object by object, back
// to front (blue, yellow, pink), the way they were sorted while they stood apart; or exact, every pixel in its own order.
function tqImage(ctx, F, G, a, exact, alpha = 1) {
  if (alpha <= 0.003) return;
  tqPath(ctx, F); ctx.fillStyle = hexA(C.panel, alpha); ctx.fill();
  const polys = G.map((q) => tqCorners(q).map(tqUV)), sAt = (q, z0) => q.K / (TQ.E - q.m * z0);
  const cuts = [];
  if (exact) for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const d = G[j].K * G[i].m - G[i].K * G[j].m; if (Math.abs(d) > 1e-9) { const u = 0.5 - (TQ.E * (G[j].K - G[i].K)) / d / (2 * TQ.A); if (u > 0.001 && u < 0.999) cuts.push(u); } }
  const edges = [0, ...cuts.sort((x, y) => x - y), 1];
  for (let n = 0; n + 1 < edges.length; n++) {
    const u0 = edges[n], u1 = edges[n + 1], z0 = (0.5 - (u0 + u1) / 2) * 2 * TQ.A, order = exact ? [0, 1, 2].sort((i, j) => sAt(G[j], z0) - sAt(G[i], z0)) : [2, 1, 0];
    for (const i of order) {
      if (a[i] <= 0.003) continue;
      const p = tqClip(tqClip(polys[i], 0, u0, u1), 1, 0, 1); if (p.length < 3) continue;
      tqPath(ctx, p.map(([u, v]) => tqMap(F, u, v))); ctx.fillStyle = hexA(OIT.cols[TQ.cols[i]], TQ.alpha * a[i] * alpha); ctx.fill();
    }
  }
  tqPath(ctx, F); ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(C.fg2, 0.8 * alpha); ctx.stroke();
}
// The camera, as the picture's viewer sees it: a body and, in front of it, a lens barrel that widens towards the scene.
// Every face is drawn, the far ones first.
function tqCamera(ctx) {
  const box = (x0, x1, a0, b0, a1, b1) => { const P = [[x0, -a0, -b0], [x1, -a1, -b1], [x1, a1, -b1], [x0, a0, -b0], [x0, -a0, b0], [x1, -a1, b1], [x1, a1, b1], [x0, a0, b0]]; return [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].map((f) => f.map((n) => P[n])); };
  const far = (f) => f.reduce((n, p) => n + tqFar(p), 0) / f.length;
  // a narrow body with a viewfinder on top, so the lens shows past it from where the picture is seen
  [...box(-TQ.E - 156, -TQ.E - 66, 30, 23, 30, 23), ...box(-TQ.E - 136, -TQ.E - 100, 9, 11, 9, 11).map((f) => f.map(([x, y, z]) => [x, y + 39, z])), ...box(-TQ.E - 66, -TQ.E - 4, 12, 12, 29, 29)].sort((f, g) => far(g) - far(f)).forEach((f) => {
    tqPath(ctx, f.map((p) => tqP(...p))); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = C.fg; ctx.stroke();
  });
}
// where a ray has got to at time t: on the image plane until its first step, then from one thing it meets to the next
function tqReach(ray, t, steps) {
  let s = 1, met = 0;
  ray.hits.forEach((hit, n) => { if (n < steps.length) { const p = seg(t, steps[n], steps[n] + TQT.step); s = lerp(s, hit.s, p); if (p >= 1) met = n + 1; } });
  return { s, met };
}
function drawQuads(ctx, t, cfg = {}) {
  const k = seg(t, TQT.cross[0], TQT.cross[1]), G = tqGeo(k), fadeAll = wFade(t, TQT.T, 0.6), E = [-TQ.E, 0, 0];
  const drawn = TQT.draw.map((t0) => seg(t, t0, t0 + TQT.fade, linear)), inImage = [drawn[2], drawn[1], drawn[0]];   // blue is drawn first, pink last
  const plane = tqPlaneFrame(), morph = seg(t, TQT.morph[0], TQT.morph[1]), exact = cfg.image === 'exact';
  ctx.save(); ctx.globalAlpha *= fadeAll; ctx.lineCap = 'round';
  // the camera, and the edges of what it sees, to its image plane
  const eye = tqP(...E);
  ctx.strokeStyle = hexA(C.fg, 0.2); ctx.lineWidth = 1.5; ctx.beginPath(); for (const c of plane) { ctx.moveTo(eye[0], eye[1]); ctx.lineTo(c[0], c[1]); } ctx.stroke();
  tqCamera(ctx);
  // the image plane, with the image on it
  tqImage(ctx, plane, G, inImage, exact);
  // the quads: each in two halves, the far halves first, so they show how they go through each other
  const halves = G.flatMap((q) => [-1, 1].map((half) => ({ q, pts: tqCorners(q, half) })));
  halves.sort((f, g) => g.pts.reduce((n, p) => n + tqFar(p), 0) - f.pts.reduce((n, p) => n + tqFar(p), 0)).forEach(({ q, pts }) => { tqPath(ctx, pts.map((p) => tqP(...p))); ctx.fillStyle = hexA(OIT.cols[TQ.cols[q.i]], 0.34); ctx.fill(); });
  G.forEach((q) => {
    const now = bump(t, TQT.draw[2 - q.i], TQT.fade + 0.5);   // lit while it is the one being drawn
    tqPath(ctx, tqCorners(q).map((p) => tqP(...p))); ctx.lineWidth = 2.5 + 3.5 * now; ctx.lineJoin = 'round'; ctx.strokeStyle = mixHex(OIT.cols[TQ.cols[q.i]], C.fg, 0.55 * now, 0.95); ctx.stroke();
  });
  if (k > 0.5) { const top = tqP(TQ.Xc, TQ.h + 40, 0), bot = tqP(TQ.Xc, -TQ.h - 32, 0); ctx.strokeStyle = hexA(C.fg, 0.5 * seg(k, 0.5, 1)); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(bot[0], bot[1]); ctx.stroke(); }
  // the image, beside it: a copy of the image plane that leaves it and straightens out
  const out = tqOutFrame(), F = plane.map((p, n) => [lerp(p[0], out[n][0], morph), lerp(p[1], out[n][1], morph)]);
  if (morph > 0) tqImage(ctx, F, G, inImage, exact);
  // two pixels, a ray through each, stepped from one thing it meets to the next
  TQ.pix.forEach((px, n) => {
    const on = seg(t, TQT.ray[n], TQT.ray[n] + 0.4); if (on <= 0.003) return;
    const ray = tqRay(G, px), { s, met } = tqReach(ray, t, TQT.steps[n]), d = 0.034, cell = [[px[0] - d, px[1] - d * 1.43], [px[0] + d, px[1] - d * 1.43], [px[0] + d, px[1] + d * 1.43], [px[0] - d, px[1] + d * 1.43]];
    const p1 = tqP(...ray.at(1)), ps = tqP(...ray.at(s));
    ctx.strokeStyle = hexA(C.fg, 0.35 * on); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(eye[0], eye[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    if (s > 1) { ctx.strokeStyle = hexA(C.fg, 0.16 * on); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(ps[0], ps[1]); ctx.stroke(); ctx.strokeStyle = hexA(C.fg, 0.95 * on); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(ps[0], ps[1]); ctx.stroke(); }
    ray.hits.forEach((hit, j) => {
      const pop = backOut(clamp((t - TQT.steps[n][j] - TQT.step + 0.08) / 0.25, 0, 1)); if (j >= TQT.steps[n].length || pop <= 0.01) return;
      const h = tqP(...ray.at(hit.s)); ctx.beginPath(); ctx.arc(h[0], h[1], 12 * pop, 0, TAU); ctx.fillStyle = hexA(OIT.cols[TQ.cols[hit.i]], on); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg, on); ctx.stroke();
    });
    for (const frame of [plane, out]) { tqPath(ctx, cell.map(([u, v]) => tqMap(frame, u, v))); ctx.lineWidth = frame === out ? 4 : 3; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(C.fg, on); ctx.stroke(); }
  });
  ctx.restore();
}
const tqMoments = () => [TQT.morph[1] + 0.1, ...TQT.draw.map((v) => v + TQT.fade + 0.1), TQT.cross[1] + 0.1, ...TQT.steps.flat().map((v) => v + TQT.step + 0.3)].sort((a, b) => a - b);
