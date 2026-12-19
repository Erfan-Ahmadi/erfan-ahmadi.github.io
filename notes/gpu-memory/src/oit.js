// ---------- order-independent transparency: four quads, one ray, four threads, one array ----------
// Drawn in a 980 x 760 box. One cycle: a ray leaves the eye through one pixel and meets the four quads; the four
// points fly to a row of threads; each thread in turn reads the pixel's array, finds its place by depth and inserts
// itself, the entries behind it moving over; the array resolves into the pixel's colour. Every cycle the points land
// on the threads in another order, and the array and the colour come out the same. Everything is a function of the
// time alone, so the loop can be stepped frame by frame and never restarts when a beat is rebuilt.
const OIT = {
  w: 980, h: 760, T: 11.2, alpha: 0.5,
  cols: [C.blue, C.amber, C.green, C.pink],                        // the quads, nearest first
  d: 230, hy: 138, hz: 150, off: [[-12, 30], [18, -34], [-22, -14], [14, 26]],   // their spacing, half sizes, and each one's shift in its own plane
  eyeX: -640, scrX: -430, endX: 880, ox: 440, oy: 330,
  th: { x: 258, y: 580, s: 78, pitch: 108 },                       // the threads: the first one's centre, size, spacing
  ar: { x: 276, y: 704, w: 96, h: 78 },                            // the array: the first cell's centre, cell size
  px: { x: 750, y: 704, s: 78 },                                   // the pixel the array resolves into
  orders: [[2, 0, 3, 1], [3, 1, 0, 2], [1, 3, 2, 0], [0, 3, 1, 2], [3, 2, 1, 0], [1, 0, 3, 2]],   // which quad's point lands on thread j, cycle after cycle
};
// A cycle's clock, in seconds: the ray; the flights to the threads; four inserts (read, move over, put); the resolve.
const OT = { ray0: 0.25, ray1: 0.95, fly0: 1.35, flyD: 0.85, flyGap: 0.13, ins0: 2.65, insD: 1.25, read: 0.42, shift0: 0.42, shift1: 0.78, put0: 0.5, put1: 0.98,
  res0: 7.85, resGap: 0.2, resFly: 0.5, hold1: 10.0, out1: 10.7 };
// The picture's view: the ray runs along X, the quads stand in the Y (up) and Z planes, seen from behind the eye and a little to its side.
const oitP = (X, Y, Z) => [OIT.ox + 0.530 * X - 0.848 * Z, OIT.oy - (0.191 * X + 0.974 * Y + 0.119 * Z)];
const oitHit = (i) => oitP(i * OIT.d, 0, 0);
const oitThread = (j) => [OIT.th.x + j * OIT.th.pitch, OIT.th.y];
const oitCellX = (k) => OIT.ar.x + k * OIT.ar.w;
const OIT_MEM = [OIT.ar.x - OIT.ar.w / 2, OIT.ar.y - OIT.ar.h / 2, 4 * OIT.ar.w, OIT.ar.h];   // the array, in the box
function oitPaneQuad(i) {
  const X = i * OIT.d, [y0, z0] = OIT.off[i], hy = OIT.hy, hz = OIT.hz;
  return [oitP(X, y0 - hy, z0 - hz), oitP(X, y0 - hy, z0 + hz), oitP(X, y0 + hy, z0 + hz), oitP(X, y0 + hy, z0 - hz)];
}
// What the eye gets: the layers front first, each letting half of what is behind it through. weights[i] says how
// much of layer i is there (0: missing).
function oitBlend(weights, under = C.paper) {
  let rgb = [0, 0, 0], left = 1;
  for (let i = 0; i < 4; i++) { const a = OIT.alpha * weights[i], c = hexRgb(OIT.cols[i]); rgb = rgb.map((v, k) => v + left * a * c[k]); left *= 1 - a; }
  const u = hexRgb(under); return rgb.map((v, k) => v + left * u[k]);
}
function oitState(time) {
  const n = Math.floor(time / OIT.T), t = time - n * OIT.T, N = OIT.orders.length;
  const order = OIT.orders[((n % N) + N) % N];
  const pos = order.map((f, j) => order.slice(0, j).filter((g) => g < f).length);   // where thread j inserts: how many nearer ones are already in
  const thOf = [0, 0, 0, 0]; order.forEach((f, j) => { thOf[f] = j; });
  const S = { t, order, pos, thOf, out: 1 - seg(t, OT.hold1, OT.out1), rd: [0, 0, 0, 0], wr: [0, 0, 0, 0], chips: [], head: null, flying: null };
  S.rayX = lerp(OIT.eyeX, OIT.endX, clamp((t - OT.ray0) / (OT.ray1 - OT.ray0), 0, 1));
  // the points: when the ray reaches each quad, and its flight to its thread
  S.frag = [0, 1, 2, 3].map((i) => {
    const tc = OT.ray0 + ((i * OIT.d - OIT.eyeX) / (OIT.endX - OIT.eyeX)) * (OT.ray1 - OT.ray0), f0 = OT.fly0 + thOf[i] * OT.flyGap;
    return { pop: backOut(clamp((t - tc) / 0.22, 0, 1)), fly: seg(t, f0, f0 + OT.flyD), land: f0 + OT.flyD };
  });
  S.th = order.map((f, j) => {
    const u = t - (OT.ins0 + j * OT.insD), land = S.frag[f].land;
    return { f, u, fill: seg(t, land - 0.06, land + 0.14) * (1 - 0.78 * seg(u, OT.put0, OT.put1)), act: seg(u, 0, 0.12) * (1 - seg(u, OT.put1 - 0.05, OT.put1 + 0.2)) };
  });
  order.forEach((f, j) => {
    const u = S.th[j].u; if (u < 0) return;
    if (u < OT.put0 + 0.3) {
      // reading: the head walks the entries from the front until it finds the place
      const hp = pos[j] * smooth(clamp(u / OT.read, 0, 1)), ha = seg(u, 0, 0.1) * (1 - seg(u, OT.put0, OT.put0 + 0.3));
      S.head = { j, hp, a: ha };
      for (let k = 0; k < Math.max(1, j); k++) S.rd[k] = Math.max(S.rd[k], ha * clamp(1 - Math.abs(hp - k) * 1.5, 0, 1) * (u < OT.read + 0.12 ? 1 : 0.4));
    }
    if (u >= OT.put0 && u < OT.put1) S.flying = { j, f, q: smooth((u - OT.put0) / (OT.put1 - OT.put0)) };
    if (u >= OT.put1) {
      let idx = pos[j];
      for (let k = j + 1; k < 4; k++) if (order[k] < f) idx += seg(S.th[k].u, OT.shift0, OT.shift1);
      S.chips.push({ f, idx });
    }
    S.wr[pos[j]] = Math.max(S.wr[pos[j]], flash(u, OT.put1, 0.5));
    const sh = bump(u, OT.shift0, OT.shift1 - OT.shift0);   // the entries that move over are written again
    if (sh > 0) for (let k = pos[j] + 1; k <= j && k < 4; k++) S.wr[k] = Math.max(S.wr[k], 0.55 * sh);
  });
  // the resolve: a bit of each entry goes to the pixel, front first, and the pixel's colour builds up
  S.res = [0, 1, 2, 3].map((k) => seg(t, OT.res0 + k * OT.resGap, OT.res0 + k * OT.resGap + OT.resFly));
  const inPx = [0, 1, 2, 3].map((k) => { const A = OT.res0 + k * OT.resGap + OT.resFly; return seg(t, A - 0.06, A + 0.2); });
  S.pxRgb = oitBlend(inPx); S.pxA = inPx[0] * S.out;
  return S;
}
function oitDrawPixel(ctx, quadPts, S) {
  ctx.beginPath(); quadPts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
  ctx.fillStyle = C.panel; ctx.fill();
  if (S.pxA > 0.003) { ctx.fillStyle = rgba(S.pxRgb, S.pxA); ctx.fill(); }
  ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = C.fg; ctx.stroke();
}
function oitDrawScene(ctx, S) {
  const o = S.out, D = OIT.d;
  const raySeg = (Xa, Xb) => {
    const xb = Math.min(Xb, S.rayX); if (xb <= Xa || o <= 0.003) return;
    const p = oitP(Xa, 0, 0), q = oitP(xb, 0, 0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = hexA(C.fg, 0.16 * o); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    ctx.strokeStyle = hexA(C.fg, 0.95 * o); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
  };
  // back to front: what is past the last quad, then each quad and the stretch of ray in front of it
  raySeg(3 * D, OIT.endX);
  for (let i = 3; i >= 0; i--) {
    const Q = oitPaneQuad(i);
    ctx.beginPath(); Q.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
    ctx.fillStyle = hexA(OIT.cols[i], 0.4); ctx.fill();
    ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(OIT.cols[i], 0.95); ctx.stroke();
    if (i > 0) raySeg((i - 1) * D, i * D);
  }
  // the screen: a few pixels, the ray through the middle one
  const X = OIT.scrX, g = 26, n = 5, h = (n * g) / 2;
  ctx.beginPath(); [oitP(X, -h, -h), oitP(X, -h, h), oitP(X, h, h), oitP(X, h, -h)].forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
  ctx.fillStyle = hexA(C.panel, 0.9); ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = C.line2; ctx.beginPath();
  for (let k = 0; k <= n; k++) {
    const v = -h + k * g, a = oitP(X, v, -h), b = oitP(X, v, h), c = oitP(X, -h, v), d = oitP(X, h, v);
    ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]);
  }
  ctx.stroke();
  oitDrawPixel(ctx, [oitP(X, -g / 2, -g / 2), oitP(X, -g / 2, g / 2), oitP(X, g / 2, g / 2), oitP(X, g / 2, -g / 2)], S);
  raySeg(OIT.eyeX + 34, 0);
  // the eye, looking along the ray
  const E = oitP(OIT.eyeX, 0, 0);
  ctx.save(); ctx.translate(E[0], E[1]); ctx.rotate(Math.atan2(-0.191, 0.530));
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -27, 30, 0); ctx.quadraticCurveTo(0, 27, -30, 0); ctx.closePath();
  ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = C.fg; ctx.stroke();
  ctx.beginPath(); ctx.arc(7, 0, 9.5, 0, TAU); ctx.fillStyle = C.fg; ctx.fill();
  ctx.restore();
  // where the ray met each quad; a ring stays behind when the point leaves for its thread
  for (let i = 0; i < 4; i++) {
    const fr = S.frag[i], P = oitHit(i), col = OIT.cols[i];
    if (fr.pop <= 0 || o <= 0.003) continue;
    ctx.beginPath(); ctx.arc(P[0], P[1], 10 * fr.pop, 0, TAU);
    ctx.fillStyle = hexA(col, o * (1 - 0.8 * fr.fly)); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg, o * (1 - 0.45 * fr.fly)); ctx.stroke();
    if (fr.fly > 0 && fr.fly < 1) {
      const T_ = oitThread(S.thOf[i]), q = quad(P, [P[0], T_[1] - 60], T_, fr.fly);
      ctx.beginPath(); ctx.arc(q[0], q[1], lerp(10, 15, fr.fly), 0, TAU); ctx.fillStyle = hexA(col, o); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg, o); ctx.stroke();
    }
  }
  // the row of threads
  const th = OIT.th;
  rr(ctx, th.x - th.s / 2 - 26, th.y - th.s / 2 - 18, 3 * th.pitch + th.s + 52, th.s + 36, 18);
  ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = C.line; ctx.stroke();
  S.th.forEach((T_, j) => {
    const [x, y] = oitThread(j), col = OIT.cols[T_.f], f = T_.fill * o;
    rr(ctx, x - th.s / 2, y - th.s / 2, th.s, th.s, 14);
    ctx.fillStyle = mixHex(C.paper, col, f); ctx.fill();
    ctx.lineWidth = 2;
    if (f > 0.02) ctx.strokeStyle = hexA(col, 0.45 + 0.55 * f); else { ctx.setLineDash([7, 7]); ctx.strokeStyle = hexA(C.muted, 0.75); }
    ctx.stroke(); ctx.setLineDash([]);
    if (T_.act * o > 0.003) { rr(ctx, x - th.s / 2 - 7, y - th.s / 2 - 7, th.s + 14, th.s + 14, 19); ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.fg, T_.act * o); ctx.stroke(); }
  });
  // the pixel the array resolves into
  const px = OIT.px, ax0 = OIT_MEM[0] + OIT_MEM[2] + 18, ax1 = px.x - px.s / 2 - 14, s2 = px.s / 2;
  ctx.strokeStyle = hexA(C.muted, 0.85); ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(ax0, px.y); ctx.lineTo(ax1, px.y); ctx.moveTo(ax1 - 11, px.y - 9); ctx.lineTo(ax1, px.y); ctx.lineTo(ax1 - 11, px.y + 9); ctx.stroke();
  oitDrawPixel(ctx, [[px.x - s2, px.y - s2], [px.x + s2, px.y - s2], [px.x + s2, px.y + s2], [px.x - s2, px.y + s2]], S);
  for (let k = 0; k < 4; k++) {
    const r = S.res[k]; if (r <= 0 || r >= 1 || o <= 0.003) continue;
    const a = [oitCellX(k), OIT.ar.y], b = [px.x, px.y], q = quad(a, [(a[0] + b[0]) / 2, a[1] - 70], b, r);
    ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, TAU); ctx.fillStyle = hexA(OIT.cols[k], o); ctx.fill();
  }
}
// The array, the entries in it, the thread that is reading it and the entry on its way in.
function oitDrawArray(ctx, S) {
  const o = S.out, ar = OIT.ar, cw = ar.w - 26, chh = ar.h - 22;
  for (let k = 0; k < 4; k++) drawCell(ctx, oitCellX(k), ar.y, ar.w, ar.h, { lit: S.wr[k] });
  for (let k = 0; k < 4; k++) if (S.rd[k] > 0.003) { ctx.fillStyle = hexA(C.fg, 0.17 * S.rd[k]); ctx.fillRect(oitCellX(k) - ar.w / 2, ar.y - ar.h / 2, ar.w, ar.h); }
  const chip = (x, y, f, a) => { if (a <= 0.003) return; rr(ctx, x - cw / 2, y - chh / 2, cw, chh, 11); ctx.fillStyle = hexA(OIT.cols[f], a); ctx.fill(); };
  for (const c of S.chips) chip(oitCellX(c.idx), ar.y, c.f, o);
  if (S.head && S.head.a * o > 0.003) {
    const [tx, ty] = oitThread(S.head.j), hx = oitCellX(S.head.hp), hy = ar.y - ar.h / 2 - 5, a = S.head.a * o;
    ctx.strokeStyle = hexA(C.fg, 0.5 * a); ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx, ty + OIT.th.s / 2 + 9); ctx.lineTo(hx, hy - 13); ctx.stroke();
    ctx.fillStyle = hexA(C.fg, a); ctx.beginPath(); ctx.moveTo(hx - 10, hy - 14); ctx.lineTo(hx + 10, hy - 14); ctx.lineTo(hx, hy); ctx.closePath(); ctx.fill();
  }
  if (S.flying) {
    const a = oitThread(S.flying.j), b = [oitCellX(S.pos[S.flying.j]), ar.y], q = quad(a, [b[0], a[1] + 20], b, S.flying.q);
    chip(q[0], q[1], S.flying.f, o);
  }
}
// dim: how far everything but the array steps back (beat 3b on).
function drawOit(ctx, time, { dim = 0 } = {}) {
  const S = oitState(time);
  oitDrawScene(ctx, S);
  if (dim > 0.003) { ctx.fillStyle = hexA(C.paper, 0.3 * dim); ctx.fillRect(-40, -40, OIT.w + 80, OIT.h + 80); }
  oitDrawArray(ctx, S);
  return S;
}
// Beat 4b, what he saw: the screen by the eye, large. The four quads from the front, and where two or more overlap,
// pixels that keep losing a layer, another one every tick. r is the picture's square in the box; two dashed lines
// join it to the screen it shows. calm (0..1) makes the losses rare, for when the talk has moved on.
const FLK = { n: 16, quads: [[1, 2, 9, 10], [4, 5, 12, 13], [6, 1, 14, 9], [3, 7, 11, 15]], hz: 9 };
function hash3(a, b, c) { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function drawFlicker(ctx, r, a, time, calm = 0) {
  if (a <= 0.003) return;
  const n = FLK.n, g = r[2] / n, tk = Math.floor(time * (reduced ? 1.5 : FLK.hz)), cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, e = lerp(0.8, 1, backOut(a));
  ctx.save(); ctx.globalAlpha *= clamp(a * 1.6, 0, 1);
  const h = 65, X = OIT.scrX, s0 = oitP(X, h, h), s1 = oitP(X, h, -h);
  ctx.setLineDash([5, 7]); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.beginPath();
  ctx.moveTo(s0[0], s0[1]); ctx.lineTo(r[0] - 12, r[1] + r[3] + 12); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(r[0] + r[2] + 12, r[1] + r[3] + 12); ctx.stroke(); ctx.setLineDash([]);
  ctx.translate(cx, cy); ctx.scale(e, e); ctx.translate(-cx, -cy);
  rr(ctx, r[0] - 12, r[1] - 12, r[2] + 24, r[3] + 24, 12); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const w = [0, 0, 0, 0], on = [];
    FLK.quads.forEach((q, k) => { if (i >= q[0] && i < q[2] && j >= q[1] && j < q[3]) { w[k] = 1; on.push(k); } });
    if (!on.length) continue;
    if (on.length >= 2 && hash3(i, j, tk) < lerp(0.5, 0.1, calm)) w[on[Math.floor(hash3(j, tk, i) * on.length)]] = 0;
    ctx.fillStyle = rgba(oitBlend(w, C.bg)); ctx.fillRect(r[0] + i * g, r[1] + j * g, g + 0.6, g + 0.6);
  }
  ctx.restore();
}
