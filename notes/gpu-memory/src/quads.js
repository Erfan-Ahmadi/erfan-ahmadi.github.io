// ---------- three quads: sorting objects is not enough (script beats 25 to 28f) ----------
// A camera, its image plane and three see-through quads, pink the nearest, then yellow, then blue: seen from behind
// the camera and a little to its side. Beside it, the image the camera gets. The quads are drawn into the image one
// at a time, back to front. Then they go into each other and form a cross, and a ray from one pixel, then from
// another, is stepped through them: pink, yellow, blue on one side; blue, yellow, pink on the other.
// Depth runs along X, the image plane stands at X = 0 (Z across it, to the left; Y up), the camera's eye at X = -E.
// While they stand apart the quads are shifted sideways and up or down, so the image shows some of each; as they go
// into each other they all come to the same place, and cross on one upright line through it.
// The image has the stage's shape, 16 to 9: seen through the camera, it is the whole stage. It is cut into pixels, 16
// across and 9 down (large enough, in the image beside the 3D view, for each to hold a list of three), and the two
// pixels the rays go through are two of those.
const TQ = { E: 330, A: 150, B: 84.375, w: 170, h: 100, depth: [300, 480, 660], Xc: 480, theta: 0.62, zoff: [100, 0, -110], yoff: [-28, 0, 40], cols: [3, 1, 0], alpha: 0.6, above: 340,
  ox: 368, oy: 592, s: 1.06, out: [1030, 301, 850, 478], grid: [16, 9], pix: [[5, 4], [10, 4]],
  wide: { ox: 212, oy: 560, s: 0.6, out: [605, 180, 1280, 720] },   // for the lists: the 3D view small on the left, the image large, so a pixel has room for its list
  work: { ox: 330, oy: 285, s: 1, out: [40, 460, 800, 450] },   // for the threads: the 3D view top left, the pixels under it, the right half free for the GPU's threads
  low: { ox: 330, oy: 557, s: 1 },   // with one pixel location picked out: the 3D view straight down to the middle of the stage's height
  side: { ox: 220, oy: 556, s: 0.55 } };   // then smaller and to the left, to make room for that pixel's threads
// when things happen in the loop; the ray's steps are what a key press will do in the video
const TQT = { morph: [1.5, 2.7], draw: [3.2, 4.4, 5.6], fade: 0.6, cross: [7.3, 9.3], ray: [10.0, 14.9], steps: [[10.4, 11.8, 13.2], [15.3, 16.7, 18.1]], step: 0.6, T: 21.6 };
const tqP = (X, Y, Z) => [TQ.ox + TQ.s * (0.6 * X - 0.78 * Z), TQ.oy - TQ.s * (0.17 * X + 0.97 * Y + 0.15 * Z)];
// The same, as the camera itself sees it: its image, filling the stage.
const tqP1 = (X, Y, Z) => { const f = TQ.E / Math.max(X + TQ.E, 70); return [W / 2 - Z * f * (W / (2 * TQ.A)), H / 2 - Y * f * (H / (2 * TQ.B))]; };
// Between the two: view 0 is through the camera, 1 the picture from outside. In between every point is on its way from
// one to the other, which is what moving away from the camera to look at it comes to.
const tqProj = (view) => (view >= 1 ? tqP : (X, Y, Z) => { const a = tqP1(X, Y, Z), b = tqP(X, Y, Z), m = smooth(clamp(view, 0, 1)); return [lerp(a[0], b[0], m), lerp(a[1], b[1], m)]; });
const tqFar = (p) => 0.78 * p[0] - 0.23 * p[1] + 0.6 * p[2];   // how far a point is from whoever looks at the picture
// The quads when they are k of the way into each other: each one's centre, the direction along it, its slope dX/dZ.
// fall: how far each has come down to its place from above (pink, yellow, blue; 1: there), for when they come in.
function tqGeo(k, fall = [1, 1, 1]) {
  return [0, 1, 2].map((i) => {
    const phi = (i - 1) * TQ.theta * k, c = [lerp(TQ.depth[i], TQ.Xc, k), TQ.yoff[i] * (1 - k) + TQ.above * (1 - fall[i]), TQ.zoff[i] * (1 - k)], hx = Math.sin(phi), hz = Math.cos(phi), m = hx / hz;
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
// The patch of a quad that the pixel in column c, row r sees: the pixel's four corners, cast onto the quad and kept
// inside it.
function tqPatch(quad, c, r) {
  const [gx, gy] = TQ.grid;
  return [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]].map(([i, j]) => {
    const z0 = (0.5 - i / gx) * 2 * TQ.A, y0 = (0.5 - j / gy) * 2 * TQ.B, sAt = quad.K / (TQ.E - quad.m * z0), p = [-TQ.E + sAt * TQ.E, sAt * y0, sAt * z0];
    const a = clamp(((p[0] - quad.c[0]) * quad.hx + (p[2] - quad.c[2]) * quad.hz) / TQ.w, -1, 1), b = clamp((p[1] - quad.c[1]) / TQ.h, -1, 1);
    return [quad.c[0] + a * TQ.w * quad.hx, quad.c[1] + b * TQ.h, quad.c[2] + a * TQ.w * quad.hz];
  });
}
// A frame is where the image sits on the stage, corner by corner; a point of the image goes to a point of the frame.
const tqMap = (F, u, v) => { const t = [lerp(F[0][0], F[1][0], u), lerp(F[0][1], F[1][1], u)], b = [lerp(F[3][0], F[2][0], u), lerp(F[3][1], F[2][1], u)]; return [lerp(t[0], b[0], v), lerp(t[1], b[1], v)]; };
const tqPlaneFrame = (P = tqP) => [P(0, TQ.B, TQ.A), P(0, TQ.B, -TQ.A), P(0, -TQ.B, -TQ.A), P(0, -TQ.B, TQ.A)];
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
// to front (blue, yellow, pink), the way they were sorted while they stood apart, or in the order given; or exact,
// every pixel in its own order.
function tqImage(ctx, F, G, a, exact, { alpha = 1, grid = 1, back = 1, edge = 1, order = [2, 1, 0], lw = 1 } = {}) {
  if (alpha <= 0.003) return;
  tqPath(ctx, F); ctx.fillStyle = hexA(C.panel, alpha * back); ctx.fill();
  const polys = G.map((q) => tqCorners(q).map(tqUV)), sAt = (q, z0) => q.K / (TQ.E - q.m * z0);
  const cuts = [];
  if (exact) for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const d = G[j].K * G[i].m - G[i].K * G[j].m; if (Math.abs(d) > 1e-9) { const u = 0.5 - (TQ.E * (G[j].K - G[i].K)) / d / (2 * TQ.A); if (u > 0.001 && u < 0.999) cuts.push(u); } }
  const edges = [0, ...cuts.sort((x, y) => x - y), 1];
  for (let n = 0; n + 1 < edges.length; n++) {
    const u0 = edges[n], u1 = edges[n + 1], z0 = (0.5 - (u0 + u1) / 2) * 2 * TQ.A, drawOrder = exact ? [0, 1, 2].sort((i, j) => sAt(G[j], z0) - sAt(G[i], z0)) : order;
    for (const i of drawOrder) {
      if (a[i] <= 0.003) continue;
      const p = tqClip(tqClip(polys[i], 0, u0, u1), 1, 0, 1); if (p.length < 3) continue;
      tqPath(ctx, p.map(([u, v]) => tqMap(F, u, v))); ctx.fillStyle = hexA(OIT.cols[TQ.cols[i]], TQ.alpha * a[i] * alpha); ctx.fill();
    }
  }
  // its pixels
  const [gx, gy] = TQ.grid; ctx.beginPath();
  for (let i = 1; i < gx; i++) { const a0 = tqMap(F, i / gx, 0), a1 = tqMap(F, i / gx, 1); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); }
  for (let j = 1; j < gy; j++) { const a0 = tqMap(F, 0, j / gy), a1 = tqMap(F, 1, j / gy); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); }
  ctx.lineWidth = 1.5 * lw; ctx.strokeStyle = hexA(C.fg, 0.2 * alpha * grid); ctx.stroke();
  tqPath(ctx, F); ctx.lineWidth = 2.5 * lw; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(C.fg2, 0.8 * alpha * edge); ctx.stroke();
}
// The camera, as the picture's viewer sees it: a body and, in front of it, a lens barrel that widens towards the scene.
// Every face is drawn, the far ones first.
function tqCamera(ctx, lw = 2.5) {
  const box = (x0, x1, a0, b0, a1, b1) => { const P = [[x0, -a0, -b0], [x1, -a1, -b1], [x1, a1, -b1], [x0, a0, -b0], [x0, -a0, b0], [x1, -a1, b1], [x1, a1, b1], [x0, a0, b0]]; return [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].map((f) => f.map((n) => P[n])); };
  const far = (f) => f.reduce((n, p) => n + tqFar(p), 0) / f.length;
  // a narrow body with a viewfinder on top, so the lens shows past it from where the picture is seen
  [...box(-TQ.E - 156, -TQ.E - 66, 30, 23, 30, 23), ...box(-TQ.E - 136, -TQ.E - 100, 9, 11, 9, 11).map((f) => f.map(([x, y, z]) => [x, y + 39, z])), ...box(-TQ.E - 66, -TQ.E - 4, 12, 12, 29, 29)].sort((f, g) => far(g) - far(f)).forEach((f) => {
    tqPath(ctx, f.map((p) => tqP(...p))); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.strokeStyle = C.fg; ctx.stroke();
  });
}
// A pixel of the image, by column and row: its middle, and its corners.
const tqPixel = ([c, r]) => { const [gx, gy] = TQ.grid; return { mid: [(c + 0.5) / gx, (r + 0.5) / gy], cell: [[c / gx, r / gy], [(c + 1) / gx, r / gy], [(c + 1) / gx, (r + 1) / gy], [c / gx, (r + 1) / gy]] }; };
// The scene in a given state. q: a (how far all of it is in); morph (the image's copy on its way to the right, 0 to
// 1); drawn (how far each quad is into the image: blue, yellow, pink, the order they are drawn in); cross (how far
// the quads are into each other); rays ([{ on, step }] for the two pixels: on, the pixel and its ray showing; step,
// how many of the quads the ray has got to, 0 to 3, a part of a step being a ray on its way); exact (the image with
// every pixel in its own order, not as drawn). And for blending as they come and the lists (beats 27b to 33c): quadA (how far each quad itself
// is in, in the 3D view: pink, yellow, blue); pic (how much of the blended picture shows); lists (a list in every pixel
// of the image beside, in place of the picture); ins (how far each object's pixels are into their lists: blue;
// yellow, which where blue is in the list already first only shows up, then goes in for the pixels where it is in
// front of blue, then for those where it is behind it; pink the same way, in front of the others or behind everything;
// or, mixed, every entry at a time of its own); focus and focusP (those two groups of pixels picked out, the rest
// greyed). And for coming to it from the castle
// (beat 25): view (0: seen through the camera, the image filling the stage and nothing else; 1: from outside, the camera
// in the picture); fall (how far each quad has come down to its place from above the picture: pink, yellow, blue);
// order (the order the objects are blended in, as they come: quad indices, the last one on top); blend (the lists
// merged into the pixels' colours, 0 to 1); label (the small writing above the image beside, 0 to 1 in);
// ord (for each ray, how far the numbering of what it meets has gone); fly (those dots on their way to their places
// in their pixel's list); pre (1: the two ray pixels' lists hold them);
// idx (the lists' slots numbered 0 to 2, in one of four designs; the video uses 'both');
// arrays (what the small writing says, if not what the lists say: 1 the color arrays); outA (how much of the image
// beside is there: it can go on its own); low (how far the picture has moved to where it sits with one pixel
// location picked out); side (how far it has made room for that pixel's threads); work (how far the picture has moved to the threads' layout);
// grid (how far the image's pixel grid is in); wide (how far the picture has moved to the lists'
// layout: the 3D view small, the image large).
function tqDraw(ctx, q) {
  if (q.a <= 0.003) return;
  const usual = { ox: TQ.ox, oy: TQ.oy, s: TQ.s, out: TQ.out };
  Object.assign(TQ, tqLayout(q));   // where the 3D view and the image beside it sit, for now
  try { tqDrawNow(ctx, q); } finally { Object.assign(TQ, usual); }
}
// Where the 3D view and the image beside it sit: the usual place; then for the lists (wide), for the threads (work),
// with one pixel location picked out (low), and with room made for its threads (side), each 0 to 1 of the way there.
function tqLayout(q) {
  const to = (A, B, t) => ({ ox: lerp(A.ox, B.ox, t), oy: lerp(A.oy, B.oy, t), s: lerp(A.s, B.s, t), out: lerpRect(A.out, B.out || A.out, t) }), sm = (v) => smooth(clamp(v || 0, 0, 1));
  return to(to(to(to({ ox: TQ.ox, oy: TQ.oy, s: TQ.s, out: TQ.out }, TQ.wide, sm(q.wide)), TQ.work, sm(q.work)), TQ.low, sm(q.low)), TQ.side, sm(q.side));
}
// A clear sheet the size of the stage's canvas: a group of things is drawn on it and put down as one, so that it can
// fade as one.
let TQ_SHEET = null;
function tqSheet(ctx) {
  const cv = ctx.canvas; if (!TQ_SHEET) TQ_SHEET = document.createElement('canvas');
  if (TQ_SHEET.width !== cv.width || TQ_SHEET.height !== cv.height) { TQ_SHEET.width = cv.width; TQ_SHEET.height = cv.height; }
  const c = TQ_SHEET.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.setTransform(ctx.getTransform()); c.lineCap = 'round';
  return c;
}
// Work something out with the picture laid out some other way (L: ox, oy, s, out), and put it back.
function tqInLayout(L, fn) { const usual = { ox: TQ.ox, oy: TQ.oy, s: TQ.s, out: TQ.out }; Object.assign(TQ, { ox: L.ox, oy: L.oy, s: L.s, out: L.out }); try { return fn(); } finally { Object.assign(TQ, usual); } }
function tqDrawNow(ctx, q) {
  const QA = q.quadA || [1, 1, 1], pic = q.pic ?? 1, view = q.view ?? 1, P = tqProj(view), out3 = seg(view, 0.05, 0.6), grid = q.grid ?? 1;   // out3: how far the things in space are in, as we move away
  const G = tqGeo(q.cross, q.fall), E = [-TQ.E, 0, 0], inImage = [q.drawn[2], q.drawn[1], q.drawn[0]].map((v) => v * pic), plane = tqPlaneFrame(P);
  const ls = clamp(TQ.s / 1.06, 0.4, 1.3);   // lines and dots in the 3D view are as thick and as large as the view is: small when it is small
  ctx.save(); ctx.globalAlpha *= q.a; ctx.lineCap = 'round';
  // the camera, and the edges of what it sees, to its image plane
  const eye = P(...E), camA = seg(view, 0.3, 0.95);
  ctx.strokeStyle = hexA(C.fg, 0.2 * camA); ctx.lineWidth = 1.5 * ls; ctx.beginPath(); for (const c of plane) { ctx.moveTo(eye[0], eye[1]); ctx.lineTo(c[0], c[1]); } ctx.stroke();
  if (camA > 0.003) {   // the camera comes into the picture from where we were: large and low on the left, to its place
    const at = tqP(-TQ.E - 80, 0, 0), k = 1 + 1.8 * (1 - smooth(view));
    ctx.save(); ctx.globalAlpha *= camA; ctx.translate(at[0] - 380 * (1 - smooth(view)), at[1] + 300 * (1 - smooth(view))); ctx.scale(k, k); ctx.translate(-at[0], -at[1]); tqCamera(ctx, 2.5 * ls); ctx.restore();
  }
  // the image plane, with the image on it
  tqImage(ctx, plane, G, inImage, q.exact, { grid, back: seg(view, 0, 0.4), edge: seg(view, 0, 0.3), order: q.order, lw: lerp(1, ls, seg(view, 0.3, 1)) });
  // the quads: each in two halves, the far halves first, so they show how they go through each other
  const halves = G.flatMap((quad) => [-1, 1].map((half) => ({ quad, pts: tqCorners(quad, half) })));
  halves.sort((f, g) => g.pts.reduce((n, p) => n + tqFar(p), 0) - f.pts.reduce((n, p) => n + tqFar(p), 0)).forEach(({ quad, pts }) => { tqPath(ctx, pts.map((p) => P(...p))); ctx.fillStyle = hexA(OIT.cols[TQ.cols[quad.i]], 0.34 * QA[quad.i] * out3); ctx.fill(); });
  G.forEach((quad) => {
    const p = q.drawn[2 - quad.i], now = p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0;   // lit while it is the one being drawn
    tqPath(ctx, tqCorners(quad).map((pt) => P(...pt))); ctx.lineWidth = (2.5 + 3.5 * now) * lerp(1, ls, seg(view, 0.3, 1)); ctx.lineJoin = 'round'; ctx.strokeStyle = mixHex(OIT.cols[TQ.cols[quad.i]], C.fg, 0.55 * now, 0.95 * QA[quad.i] * out3); ctx.stroke();
  });
  // "I want the section for the pixels we're highlighting also highlight on the camera setup on the left on the
  // geometry itself": where a group of pixels is picked out in the lists (focus: where yellow is in front of blue, or
  // behind it; focusP: the same for pink), the part of that quad those pixels see is picked out on the quad, a patch
  // a pixel
  const [fcL, fcR] = q.focus || [0, 0], [fpL, fpR] = q.focusP || [0, 0];
  if (Math.max(fcL, fcR, fpL, fpR) > 0.003 && out3 > 0.003) {
    const [gx, gy] = TQ.grid;
    for (let r = 0; r < gy; r++) for (let c = 0; c < gx; c++) {
      const mid = [(c + 0.5) / gx, (r + 0.5) / gy], hits = tqRay(G, mid).hits.map((hit) => hit.i), left = mid[0] < 0.5;
      for (const [i, lit] of [[1, hits.includes(1) && hits.includes(2) ? (left ? fcL : fcR) : 0], [0, hits.includes(0) ? (left ? fpL : fpR) : 0]]) {
        if (lit <= 0.003) continue;
        tqPath(ctx, tqPatch(G[i], c, r).map((pt) => P(...pt))); ctx.fillStyle = hexA(OIT.cols[TQ.cols[i]], 0.8 * lit * out3); ctx.fill();
        ctx.lineWidth = 1.5 * ls; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(C.fg, 0.75 * lit * out3); ctx.stroke();
      }
    }
  }
  if (q.cross > 0.5) { const top = P(TQ.Xc, TQ.h + 30, 0), bot = P(TQ.Xc, -TQ.h - 30, 0); ctx.strokeStyle = hexA(C.fg, 0.5 * seg(q.cross, 0.5, 1) * Math.min(...QA)); ctx.lineWidth = 2 * ls; ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(bot[0], bot[1]); ctx.stroke(); }
  // the image, beside it: a copy of the image plane that leaves it and straightens out
  const out = tqOutFrame(), F = plane.map((p, n) => [lerp(p[0], out[n][0], q.morph), lerp(p[1], out[n][1], q.morph)]);
  // the image beside, with what it holds and the small writing above it: the output image, or, while it holds the
  // lists, the color arrays. It can go on its own (outA), and then it goes as one thing
  const outA = q.outA ?? 1, drawOut = (c) => {
    if (q.morph > 0) tqImage(c, F, G, inImage, q.exact, { grid: grid * (1 - (q.lists || 0) * seg(q.blend || 0, 0.38, 0.5)), order: q.order });   // blended, the lists draw the grid over their colours themselves
    if (q.morph >= 1 && (q.lists || 0) > 0.003) tqLists(c, G, q);
    const lab = (q.label ?? 1) * seg(q.morph, 0.85, 1), arrays = q.arrays ?? (q.lists || 0) * (1 - seg(q.blend || 0, 0.26, 0.48)), [lx, ly] = [TQ.out[0] + 2, TQ.out[1] - 20];
    if (lab > 0.003) { wText(c, 'output image', lx, ly, { px: 26, color: C.fg2, a: lab * (1 - seg(arrays, 0, 0.45)) }); wText(c, 'color arrays', lx, ly, { px: 26, color: C.fg2, a: lab * seg(arrays, 0.55, 1) }); }   // one goes before the other comes
    // "(highlight the output image)": pointed at the way things are in this video, with a red dashed line round it
    const hi = clamp(q.outHi || 0, 0, 1); if (hi > 0.003 && q.morph >= 1) { const [ox, oy, ow, oh] = TQ.out, m = 16; c.save(); c.setLineDash([16, 11]); c.lineDashOffset = -TIME * 20; c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = hexA(TH.ring, hi); rr(c, ox - m, oy - m - 30, ow + 2 * m, oh + 2 * m + 30, 14); c.stroke(); c.restore(); }   // its small writing is inside the line too
  };
  if (outA >= 1) drawOut(ctx);
  else if (outA > 0.003) { const sheet = tqSheet(ctx); drawOut(sheet); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= outA; ctx.drawImage(sheet.canvas, 0, 0); ctx.restore(); }
  // two pixels, a ray through each, stepped from one thing it meets to the next
  (q.pix || TQ.pix).forEach((at, n) => {
    const { on, step, line = 1 } = q.rays[n] || { on: 0, step: 0 }; if (on <= 0.003) return;   // line: how much of the ray itself and its pixel's frame is there (0: only what it meets, beat 37)
    const px = tqPixel(at), ray = tqRay(G, px.mid), stops = [1, ...ray.hits.map((hit) => hit.s)], i = Math.min(Math.floor(step), stops.length - 2), s = lerp(stops[i], stops[i + 1], clamp(step - i, 0, 1));
    const p1 = P(...ray.at(1)), ps = P(...ray.at(s));
    ctx.strokeStyle = hexA(C.fg, 0.35 * on * line); ctx.lineWidth = 2 * ls; ctx.beginPath(); ctx.moveTo(eye[0], eye[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    if (s > 1) { ctx.strokeStyle = hexA(C.fg, 0.16 * on * line); ctx.lineWidth = 10 * ls; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(ps[0], ps[1]); ctx.stroke(); ctx.strokeStyle = hexA(C.fg, 0.95 * on * line); ctx.lineWidth = 3 * ls; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(ps[0], ps[1]); ctx.stroke(); }
    // what the ray meets: a dot each. They can be numbered, nearest first (ord). A copy of each can leave for its
    // place in its pixel's list in the image beside (fly), turning into a list entry on the way; the dots themselves
    // stay on the ray, with their numbers ("in 30 keep the dots on the camera and their numbers")
    const ord = (q.ord || [])[n] || 0, fly = clamp(q.fly || 0, 0, 1), [ox0, oy0, ow, oh] = TQ.out, [gx, gy] = TQ.grid, cw = ow / gx, ch = oh / gy, sw = cw * 0.25, sh = ch * 0.62, gap = cw * 0.035, lx0 = (cw - (3 * sw + 2 * gap)) / 2;
    ray.hits.forEach((hit, j) => {
      const pop = backOut(clamp((step - (j + 0.88)) / 0.12, 0, 1)); if (pop <= 0.01) return;
      const h = P(...ray.at(hit.s)), col = OIT.cols[TQ.cols[hit.i]], num = seg(ord, j * 0.3, j * 0.3 + 0.3), t = fly > 0 ? smooth(clamp((fly - j * 0.1) / 0.8, 0, 1)) : 0, r = (12 + 3 * num) * pop * ls;
      rr(ctx, h[0] - r, h[1] - r, 2 * r, 2 * r, r); ctx.fillStyle = hexA(col, on); ctx.fill(); ctx.lineWidth = 2.5 * ls; ctx.strokeStyle = hexA(C.fg, on); ctx.stroke();
      if (num > 0.03) wText(ctx, String(j), h[0], h[1] + 1, { px: 19 * ls, weight: 700, color: C.bg, a: num * on, align: 'center' });
      if (t > 0 && fly < 1 && n < 2) {   // its copy, on the way
        const E = [ox0 + at[0] * cw + lx0 + j * (sw + gap) + sw / 2, oy0 + (at[1] + 0.5) * ch], p = quad(h, [(h[0] + E[0]) / 2, Math.min(h[1], E[1]) - 90], E, t), w2 = lerp(2 * r, sw - 5, t), h2 = lerp(2 * r, sh - 5, t);
        rr(ctx, p[0] - w2 / 2, p[1] - h2 / 2, w2, h2, lerp(r, 4, t)); ctx.fillStyle = hexA(col, Math.min(1, t * 5)); ctx.fill();
      }
    });
    for (const frame of q.morph > 0 ? [plane, F] : [plane]) { tqPath(ctx, px.cell.map(([u, v]) => tqMap(frame, u, v))); ctx.lineWidth = frame === plane ? 3 * ls : 4; ctx.lineJoin = 'round'; if (frame !== plane && outA < 1) continue; ctx.strokeStyle = hexA(C.fg, on * line); ctx.stroke(); }   // not on an image that is going
  });
  ctx.restore();
}
// What a pixel's list (nearest first) blends to, over the image's own dark: the farthest goes down first.
function tqBlendRgb(hits) { let c = hexRgb(C.panel); for (let n = hits.length - 1; n >= 0; n--) c = mixRgb(c, hexRgb(OIT.cols[TQ.cols[hits[n]]]), TQ.alpha); return c; }
// The lists: one in every pixel of the image beside, three slots each. An object's pixels show up, then go into their
// lists, each at its place: the nearer ones that are in already move along. Blended (q.blend): in every pixel at once
// the entries go together and the pixel's colour appears in one go; then that fades quickly to the picture itself,
// at its full resolution, as it should look, and the grid fades away.
function tqLists(ctx, G, q) {
  const [x, y, w, h] = TQ.out, [gx, gy] = TQ.grid, cw = w / gx, ch = h / gy, sw = cw * 0.25, sh = ch * 0.62, gap = cw * 0.035, x0 = (cw - (3 * sw + 2 * gap)) / 2, y0 = (ch - sh) / 2;
  const lag = 0.0233, wave = (p, c, r) => clamp(p * (1 + lag * (gx + gy - 2)) - (c + r) * lag, 0, 1);   // a pixel starts later the further right and down it is; all are done when p is 1
  const I = q.ins, [fL, fR] = q.focus || [0, 0], [gL, gR] = q.focusP || [0, 0], B = q.blend || 0;
  const pinkShow = I.pinkShow ?? I.pink, pinkL = I.pinkL ?? I.pink, pinkR = I.pinkR ?? I.pink;   // pink in one go where only `pink` is given
  const together = seg(B, 0, 0.3), shown = seg(B, 0.26, 0.38), grown = seg(B, 0.26, 0.48), chips = 1 - seg(B, 0.29, 0.42), over = seg(B, 0.38, 0.5);
  const exact = seg(B, 0.6, 0.86), gridA = 1 - exact;   // the colours, a pixel each, fade to the picture itself; the grid goes with them
  for (let r = 0; r < gy; r++) for (let c = 0; c < gx; c++) {
    const px = x + c * cw, py = y + r * ch, mid = [(c + 0.5) / gx, (r + 0.5) / gy], hits = tqRay(G, mid).hits.map((hit) => hit.i), left = mid[0] < 0.5;
    const both = hits.includes(1) && hits.includes(2);   // yellow comes to a list that blue is in already: it goes before it, or after it
    const hasP = hits.includes(0);                        // pink comes to a list that yellow is in already: it goes before everything, or after everything
    const picked = (q.pix || TQ.pix).some(([pc, pr]) => pc === c && pr === r);   // one of the pixels a ray goes through
    const dim = Math.max(fL * (both && left ? 0 : 1), fR * (both && !left ? 0 : 1), gL * (hasP && left ? 0 : 1), gR * (hasP && !left ? 0 : 1), (q.pick || 0) * (picked ? 0 : 1)), al = q.lists * (1 - 0.8 * dim);   // pick: only those pixels' lists stand out (beat 33f)
    const lit = Math.min(1, (both ? (left ? fL : fR) : 0) + (hasP ? (left ? gL : gR) : 0));
    const ahead = TQ.pix.some(([pc, pr]) => pc === c && pr === r) ? clamp(q.pre || 0, 0, 1) : 0;   // how much of the list that came from this pixel's ray is there (the two ray pixels; it is cleared before the objects go in)
    // mixed (I.mixOn): every entry of every list goes in at a time of its own, whatever its object, I.mix of the way through
    const mixed = (i) => { const v = Math.sin(c * 12.9898 + r * 78.233 + i * 37.719) * 43758.5453; return clamp((I.mix - (v - Math.floor(v)) * 0.7) / 0.3, 0, 1); };
    const prog = hits.map((i) => (I.mixOn ? mixed(i) : i === 2 ? wave(I.blue, c, r) : i === 0 ? 0.45 * wave(pinkShow, c, r) + 0.55 * wave(left ? pinkL : pinkR, c, r) : both ? 0.45 * wave(I.yellowShow, c, r) + 0.55 * wave(left ? I.yellowL : I.yellowR, c, r) : wave(I.yellowShow, c, r))), inList = prog.map((p) => seg(p, 0.45, 1));
    const slots = al * (1 - seg(B, 0, 0.26));   // the three slots
    ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, slots);
    for (let n = 0; n < 3; n++) ctx.strokeRect(px + x0 + n * (sw + gap), py + y0, sw, sh);
    // the slots' numbers, 0 to 2, if asked for (q.idx; four designs to choose from on the bench): 'slot' faint in each
    // slot, where an entry covers it; 'both' also dark on the entries; 'under' small, under the slots; 'filled' as
    // 'both', but only in the lists that hold something
    const held = clamp(inList.reduce((sum, v) => sum + v, 0) + ahead, 0, 1), numA = !q.idx ? 0 : slots * (q.idx === 'filled' ? held : 1), onEntries = q.idx === 'both' || q.idx === 'filled';
    if (numA > 0.003) for (let n = 0; n < 3; n++) {
      const nx = px + x0 + n * (sw + gap) + sw / 2;
      if (q.idx === 'under') wText(ctx, String(n), nx, py + y0 + sh + (ch - y0 - sh) / 2 + 1, { px: sw * 0.52, family: MONO, color: C.muted, a: 0.8 * numA, align: 'center' });
      else wText(ctx, String(n), nx, py + y0 + sh / 2 + 1, { px: sw * 0.6, family: MONO, color: C.muted, a: 0.5 * numA, align: 'center' });
    }
    // how far each of this pixel's objects is: up to 0.45 it shows up, from there it goes into the list
    const meet = [px + x0 + sw + gap + 2.5, py + y0 + 2.5, sw - 5, sh - 5];   // where the entries go together: the middle of the pixel
    for (let n = hits.length - 1; n >= 0 && chips > 0.003; n--) {   // the farthest first, the nearest on top
      if (prog[n] <= 0.003) continue;
      const i = hits[n], at = inList.slice(0, n).reduce((sum, v) => sum + v, 0);   // the nearer ones that are in already sit before it
      const slot = [px + x0 + at * (sw + gap) + 2.5, py + y0 + 2.5, sw - 5, sh - 5];
      const R = together > 0 ? lerpRect(slot, meet, together) : lerpRect([px + 5, py + 5, cw - 10, ch - 10], slot, inList[n]);
      rr(ctx, R[0], R[1], R[2], R[3], 4); ctx.fillStyle = hexA(OIT.cols[TQ.cols[i]], al * seg(prog[n], 0, 0.4) * lerp(0.62, 1, inList[n]) * chips * (1 - ahead)); ctx.fill();
      // at rest in a slot, it can carry the slot's number too, dark and faint on its colour
      if (onEntries && inList[n] >= 1 && Math.abs(at - Math.round(at)) < 0.02) wText(ctx, String(Math.round(at)), R[0] + R[2] / 2, R[1] + R[3] / 2 + 1, { px: sw * 0.6, family: MONO, weight: 600, color: C.bg, a: 0.5 * al * chips * (1 - ahead) * (1 - seg(B, 0, 0.1)), align: 'center' });
    }
    // the list as it came from this pixel's ray, every entry at its place
    if (ahead > 0.003) hits.forEach((i, n) => {
      const R = [px + x0 + n * (sw + gap) + 2.5, py + y0 + 2.5, sw - 5, sh - 5];
      rr(ctx, R[0], R[1], R[2], R[3], 4); ctx.fillStyle = hexA(OIT.cols[TQ.cols[i]], al * ahead * chips); ctx.fill();
      if (onEntries) wText(ctx, String(n), R[0] + R[2] / 2, R[1] + R[3] / 2 + 1, { px: sw * 0.6, family: MONO, weight: 600, color: C.bg, a: 0.5 * al * ahead * chips, align: 'center' });
    });
    // the pixel's colour, all of it at once: it comes out of where they met
    if (hits.length && shown > 0.003 && exact < 1) { const R = lerpRect(meet, [px, py, cw, ch], grown); rr(ctx, R[0], R[1], R[2], R[3], 4 * (1 - grown)); ctx.fillStyle = rgba(tqBlendRgb(hits), al * shown); ctx.fill(); }
    if (lit > 0.003) { ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg, 0.85 * lit * q.lists); ctx.strokeRect(px + 1.5, py + 1.5, cw - 3, ch - 3); }
  }
  // then it fades to the picture itself, at its full resolution: nothing blocky is left, and the grid goes
  if (exact > 0.003) { ctx.save(); ctx.beginPath(); ctx.rect(x + 1.25, y + 1.25, w - 2.5, h - 2.5); ctx.clip(); tqImage(ctx, tqOutFrame(), G, [1, 1, 1], true, { alpha: q.lists * exact, grid: 0, edge: 0 }); ctx.restore(); }
  const lines = q.lists * over * gridA;   // the pixels' lines over the colours, until then
  if (lines > 0.003) {
    ctx.beginPath();
    for (let i = 1; i < gx; i++) { ctx.moveTo(x + i * cw, y); ctx.lineTo(x + i * cw, y + h); }
    for (let j = 1; j < gy; j++) { ctx.moveTo(x, y + j * ch); ctx.lineTo(x + w, y + j * ch); }
    ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.fg, 0.2 * lines); ctx.stroke();
  }
}
// The bench's loop: the scene's state at time t.
function drawQuads(ctx, t, cfg = {}) {
  const stepsOf = (n) => TQT.steps[n].reduce((sum, t0) => sum + seg(t, t0, t0 + TQT.step), 0);
  tqDraw(ctx, { a: wFade(t, TQT.T, 0.6), morph: seg(t, TQT.morph[0], TQT.morph[1]), drawn: TQT.draw.map((t0) => seg(t, t0, t0 + TQT.fade, linear)), cross: seg(t, TQT.cross[0], TQT.cross[1]),
    rays: [0, 1].map((n) => ({ on: seg(t, TQT.ray[n], TQT.ray[n] + 0.4), step: stepsOf(n) })), exact: cfg.image === 'exact' });
}
const tqMoments = () => [TQT.morph[1] + 0.1, ...TQT.draw.map((v) => v + TQT.fade + 0.1), TQT.cross[1] + 0.1, ...TQT.steps.flat().map((v) => v + TQT.step + 0.3)].sort((a, b) => a - b);
