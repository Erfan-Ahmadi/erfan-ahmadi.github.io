// ---------- order-independent transparency: four quads, one ray, four threads, one array ----------
// Drawn in a 980 x 780 box. One cycle: the four quads are drawn one after another, each fading in with its number, the
// order it is drawn in; the ray from the eye through one pixel meets them, and each meeting point flies to a thread
// (the first drawn to the first thread, and so on); each thread in turn reads the pixel's array, finds its place by
// depth and inserts itself, the entries behind it moving over; the array resolves into the pixel's colour, and it all
// fades for the next cycle. Whatever the order the quads are drawn in, the array and the colour come out the same.
// A cycle is a function of its time and its settings alone, so it can be stepped frame by frame.
const OIT = {
  w: 980, h: 780, alpha: 0.5,
  cols: [C.blue, C.amber, C.green, C.pink], names: ['Blue', 'Amber', 'Green', 'Pink'],   // the quads, nearest first
  d: 230, hy: 138, hz: 150, off: [[-12, 30], [18, -34], [-22, -14], [14, 26]],   // their spacing, half sizes, and each one's shift in its own plane
  eyeX: -640, scrX: -430, endX: 880, ox: 440, oy: 350,
  th: { x: 258, y: 600, s: 78, pitch: 108 },                       // the threads: the first one's centre, size, spacing
  ar: { x: 276, y: 724, w: 96, h: 78 },                            // the array: the first cell's centre, cell size
  px: { x: 750, y: 724, s: 78 },                                   // the pixel the array resolves into
};
// How a cycle plays: the order the quads are drawn in (quad indices, the nearest is 0); the way the points go ('threads':
// each to a thread of its own, which then inserts it; 'direct': one object at a time, straight into the array, no
// threads); when the points leave for the threads ('each': as each quad is drawn, 'all': once all four are); how long a
// quad takes to fade in, and the time from one quad to the next; which numbers show ('off'; 'quads'; 'threads': each
// point carries its quad's number to its thread; 'array': and on into the array); an arrow along the array, near at
// one end and far at the other; and how the threads share the array ('turns': one at a time, each reading what the one
// before wrote; 'none': no sync, some of them at the same time, by the clock of race number `race`). history: the
// pixel's colour over the last loops (hist), as a strip beside the pixel.
const OIT_CFG = () => ({ order: [2, 0, 3, 1], via: 'threads', emit: 'each', fade: 0.55, gap: 0.85, nums: 'threads', nearFar: false, sync: 'turns', race: 0, history: false, hist: [] });
// With no sync: when each thread starts, in seconds from when all four are there. Close together is a race.
const OIT_RACES = [[0, 0.14, 1.75, 1.89], [0, 1.6, 1.74, 3.3], [0, 0.14, 0.28, 0.42], [0, 0.14, 0.28, 1.9]];
// A race, played out: every thread reads the array (its own copy of it), puts itself into that copy, and writes the
// copy back. A write lands on top of whatever is there, so an entry the writer never read is gone. The writes in the
// order they land, what each thread read, and what is left at the end.
function oitRace(order, ins) {
  const ev = [];
  order.forEach((q, k) => { ev.push({ t: ins[k] + OI.read, k, q, read: true }, { t: ins[k] + OI.put1, k, q, read: false }); });
  ev.sort((a, b) => a.t - b.t || (a.read ? -1 : 1));
  let arr = []; const snap = [], writes = [];
  for (const e of ev) {
    if (e.read) snap[e.k] = arr.slice();
    else { const next = [...snap[e.k], e.q].sort((a, b) => a - b); writes.push({ t: e.t, k: e.k, q: e.q, before: arr, after: next }); arr = next; }
  }
  return { snap, writes, final: arr };
}
// Where the array and the pixel sit, and how tall the box is: straight into the array, the array takes the threads' place.
function oitGeo(cfg) {
  const direct = cfg.via === 'direct', y = direct ? 640 : OIT.ar.y, arrow = !!cfg.nearFar, bottom = y + OIT.ar.h / 2;
  return { direct, arrow, ar: { ...OIT.ar, y }, px: { ...OIT.px, y }, h: arrow ? bottom + 80 : direct ? bottom + 20 : OIT.h };
}
// The cold open's orders, one cycle after another.
const OIT_ORDERS = [[2, 0, 3, 1], [3, 1, 0, 2], [1, 3, 2, 0], [0, 3, 1, 2], [3, 2, 1, 0], [1, 0, 3, 2]];
// Inside an insert, in seconds from its start: the read, the entries moving over, the put. The flight of a point to its
// thread, and the resolve: a bit of each entry to the pixel, front first.
const OI = { dur: 1.25, read: 0.42, shift0: 0.42, shift1: 0.78, put0: 0.5, put1: 0.98 }, OIT_FLY = 0.85, OIR = { gap: 0.2, fly: 0.5 };
// When everything in a cycle happens, per draw slot k (the k-th quad drawn).
function oitPlan(cfg) {
  const direct = cfg.via === 'direct', each = direct || cfg.emit !== 'all', P = { each, direct, quad: [], pop: [], fly: [], land: [], ins: [] };
  if (direct) {
    // one object at a time: it fades in, its point shows, it reads the array and goes in; only then the next one
    P.ray0 = 0.25; P.ray1 = 0.85;
    let end = 0;
    for (let k = 0; k < 4; k++) {
      P.quad[k] = k ? Math.max(P.quad[k - 1] + cfg.gap, end + 0.35) : P.ray1 + 0.3;
      P.pop[k] = P.quad[k] + cfg.fade * 0.85; P.ins[k] = P.pop[k] + 0.3; end = P.ins[k] + OI.dur;
      P.fly[k] = P.ins[k] + OI.put0; P.land[k] = P.ins[k] + OI.put1;   // the point leaves the quad as its entry goes in
    }
    P.res0 = end + 0.35; P.resEnd = P.res0 + 3 * OIR.gap + OIR.fly; P.hold1 = P.resEnd + 1.5; P.out1 = P.hold1 + 0.7; P.T = P.out1 + 0.35;
    return P;
  }
  if (each) { P.ray0 = 0.25; P.ray1 = 0.85; for (let k = 0; k < 4; k++) P.quad[k] = 1.15 + k * cfg.gap; }
  else { for (let k = 0; k < 4; k++) P.quad[k] = 0.3 + k * cfg.gap; P.ray0 = P.quad[3] + cfg.fade + 0.35; P.ray1 = P.ray0 + 0.6; }
  for (let k = 0; k < 4; k++) {
    P.pop[k] = P.quad[k] + cfg.fade * 0.85;   // 'each': a quad's point shows once the quad is in ('all': when the ray gets there)
    P.fly[k] = each ? P.pop[k] + 0.28 : P.ray1 + 0.35 + k * 0.13;
    P.land[k] = P.fly[k] + OIT_FLY;
  }
  let end = 0;
  if (cfg.sync === 'none') {
    // no sync: once all four are at their threads, each starts by the race's clock, whoever else is at the array
    const N = OIT_RACES.length, off = OIT_RACES[(((cfg.race | 0) % N) + N) % N], L = Math.max(...P.land) + 0.35;
    for (let k = 0; k < 4; k++) { P.ins[k] = L + off[k]; end = Math.max(end, P.ins[k] + OI.dur); }
    P.race = oitRace(cfg.order, P.ins);
  } else for (let k = 0; k < 4; k++) { P.ins[k] = Math.max(P.land[k] + 0.12, end); end = P.ins[k] + OI.dur; }
  P.res0 = end + 0.35; P.resEnd = P.res0 + 3 * OIR.gap + OIR.fly; P.hold1 = P.resEnd + 1.5; P.out1 = P.hold1 + 0.7; P.T = P.out1 + 0.35;
  return P;
}
// What a cycle leaves in the pixel: all four layers, or with no sync, the ones that weren't erased.
function oitOutcome(cfg) { const P = oitPlan(cfg), fin = P.race ? P.race.final : [0, 1, 2, 3]; return oitBlend([0, 1, 2, 3].map((q) => (fin.includes(q) ? 1 : 0))); }
const oitReach = (P, i) => P.ray0 + ((i * OIT.d - OIT.eyeX) / (OIT.endX - OIT.eyeX)) * (P.ray1 - P.ray0);   // when the ray gets to quad i
// The moments ← and → step between on the bench: each quad in, each point landed, each thread having found its place,
// each insert done, the colour resolved.
function oitMoments(cfg) {
  const P = oitPlan(cfg), m = [0, P.ray1 + 0.05];
  for (let k = 0; k < 4; k++) m.push(P.quad[k] + cfg.fade, P.ins[k] + OI.read + 0.05, P.ins[k] + OI.dur);
  if (!P.direct) for (let k = 0; k < 4; k++) m.push(P.land[k] + 0.15);
  m.push(P.resEnd + 0.25);
  return [...new Set(m.map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b);
}
// The picture's view: the ray runs along X, the quads stand in the Y (up) and Z planes, seen from behind the eye and a little to its side.
const oitP = (X, Y, Z) => [OIT.ox + 0.530 * X - 0.848 * Z, OIT.oy - (0.191 * X + 0.974 * Y + 0.119 * Z)];
const oitHit = (i) => oitP(i * OIT.d, 0, 0);
const oitThread = (j) => [OIT.th.x + j * OIT.th.pitch, OIT.th.y];
const oitCellX = (k) => OIT.ar.x + k * OIT.ar.w;
const oitMem = (G) => [OIT.ar.x - OIT.ar.w / 2, G.ar.y - OIT.ar.h / 2, 4 * OIT.ar.w, OIT.ar.h];   // the array, in the box
const OIT_MEM = oitMem(oitGeo(OIT_CFG()));
function oitPaneQuad(i) {
  const X = i * OIT.d, [y0, z0] = OIT.off[i], hy = OIT.hy, hz = OIT.hz;
  return [oitP(X, y0 - hy, z0 - hz), oitP(X, y0 - hy, z0 + hz), oitP(X, y0 + hy, z0 + hz), oitP(X, y0 + hy, z0 - hz)];
}
// Where a quad's number sits: just off its top-left corner.
function oitBadgeAt(i) {
  const X = i * OIT.d, [y0, z0] = OIT.off[i], c = oitP(X, y0, z0), k = oitP(X, y0 + OIT.hy, z0 + OIT.hz), dx = k[0] - c[0], dy = k[1] - c[1], l = Math.hypot(dx, dy);
  return [k[0] + (dx / l) * 26, k[1] + (dy / l) * 26];
}
// What the eye gets: the layers front first, each letting half of what is behind it through. weights[i] says how
// much of layer i is there (0: missing).
function oitBlend(weights, under = C.paper) {
  let rgb = [0, 0, 0], left = 1;
  for (let i = 0; i < 4; i++) { const a = OIT.alpha * weights[i], c = hexRgb(OIT.cols[i]); rgb = rgb.map((v, k) => v + left * a * c[k]); left *= 1 - a; }
  const u = hexRgb(under); return rgb.map((v, k) => v + left * u[k]);
}
function oitState(t, cfg) {
  const P = oitPlan(cfg), order = cfg.order;
  const slotOf = [0, 0, 0, 0]; order.forEach((q, k) => { slotOf[q] = k; });
  const pos = order.map((q, k) => order.slice(0, k).filter((g) => g < q).length);   // where slot k inserts: how many nearer ones are already in
  const S = { t, P, G: oitGeo(cfg), nums: cfg.nums, order, pos, slotOf, out: 1 - seg(t, P.hold1, P.out1), rd: [0, 0, 0, 0], wr: [0, 0, 0, 0], chips: [], heads: [], flyings: [], lost: [], final: [0, 1, 2, 3], hist: cfg.history ? cfg.hist : null };
  S.rayX = lerp(OIT.eyeX, OIT.endX, clamp((t - P.ray0) / (P.ray1 - P.ray0), 0, 1));
  S.quadA = [0, 1, 2, 3].map((i) => seg(t, P.quad[slotOf[i]], P.quad[slotOf[i]] + cfg.fade, linear));
  S.frag = [0, 1, 2, 3].map((i) => {
    const k = slotOf[i], tp = P.each ? P.pop[k] : oitReach(P, i);
    return { pop: backOut(clamp((t - tp) / 0.22, 0, 1)), fly: seg(t, P.fly[k], P.land[k]) };
  });
  S.th = order.map((q, k) => {
    const u = t - P.ins[k], land = P.land[k];
    return { f: q, u, fill: seg(t, land - 0.06, land + 0.14) * (1 - 0.78 * seg(u, OI.put0, OI.put1)), act: seg(u, 0, 0.12) * (1 - seg(u, OI.put1 - 0.05, OI.put1 + 0.2)) };
  });
  if (P.race) {
    const R = P.race; S.final = R.final;
    order.forEach((q, k) => {
      const u = S.th[k].u; if (u < 0) return;
      pos[k] = [...R.snap[k], q].sort((a, b) => a - b).indexOf(q);   // its place in the array as it read it
      if (u < OI.put0 + 0.3) {
        const hp = pos[k] * smooth(clamp(u / OI.read, 0, 1)), ha = seg(u, 0, 0.1) * (1 - seg(u, OI.put0, OI.put0 + 0.3));
        S.heads.push({ j: k, hp, a: ha });
        for (let e = 0; e < Math.max(1, R.snap[k].length); e++) S.rd[e] = Math.max(S.rd[e], ha * clamp(1 - Math.abs(hp - e) * 1.5, 0, 1) * (u < OI.read + 0.12 ? 1 : 0.4));
      }
      if (u >= OI.put0 && u < OI.put1) S.flyings.push({ j: k, f: q, q: smooth((u - OI.put0) / (OI.put1 - OI.put0)) });
    });
    // the array is what the last write left: that thread's copy, with itself in it; what it never read is knocked out
    const w = [...R.writes].reverse().find((x) => x.t <= t);
    if (w) {
      const age = t - w.t, mv = seg(age, 0, 0.3);
      w.after.forEach((q, i) => { const from = w.before.indexOf(q); S.chips.push({ f: q, idx: from < 0 ? i : lerp(from, i, mv) }); });
      w.before.forEach((q, i) => { if (!w.after.includes(q)) S.lost.push({ f: q, idx: i, u: seg(age, 0, 0.75, easeOut) }); });
      for (let e = 0; e < w.after.length; e++) S.wr[e] = Math.max(S.wr[e], flash(age, 0, 0.5));
    }
  } else order.forEach((q, k) => {
    const u = S.th[k].u; if (u < 0) return;
    if (u < OI.put0 + 0.3) {
      // reading: the head walks the entries from the front until it finds the place
      const hp = pos[k] * smooth(clamp(u / OI.read, 0, 1)), ha = seg(u, 0, 0.1) * (1 - seg(u, OI.put0, OI.put0 + 0.3));
      S.heads.push({ j: k, hp, a: ha });
      for (let e = 0; e < Math.max(1, k); e++) S.rd[e] = Math.max(S.rd[e], ha * clamp(1 - Math.abs(hp - e) * 1.5, 0, 1) * (u < OI.read + 0.12 ? 1 : 0.4));
    }
    if (u >= OI.put0 && u < OI.put1) S.flyings.push({ j: k, f: q, q: smooth((u - OI.put0) / (OI.put1 - OI.put0)) });
    if (u >= OI.put1) {
      let idx = pos[k];
      for (let m = k + 1; m < 4; m++) if (order[m] < q) idx += seg(S.th[m].u, OI.shift0, OI.shift1);
      S.chips.push({ f: q, idx });
    }
    S.wr[pos[k]] = Math.max(S.wr[pos[k]], flash(u, OI.put1, 0.5));
    const sh = bump(u, OI.shift0, OI.shift1 - OI.shift0);   // the entries that move over are written again
    if (sh > 0) for (let e = pos[k] + 1; e <= k && e < 4; e++) S.wr[e] = Math.max(S.wr[e], 0.55 * sh);
  });
  // the resolve: a bit of each entry that is there goes to the pixel, front first
  const fin = S.final, inPx = [0, 0, 0, 0];
  S.res = [0, 1, 2, 3].map((e) => (e < fin.length ? seg(t, P.res0 + e * OIR.gap, P.res0 + e * OIR.gap + OIR.fly) : 0));
  fin.forEach((q, e) => { const A = P.res0 + e * OIR.gap + OIR.fly; inPx[q] = seg(t, A - 0.06, A + 0.2); });
  S.pxRgb = oitBlend(inPx); S.pxA = Math.max(0, ...inPx) * S.out;
  S.wrong = fin.length < 4 ? seg(t, P.resEnd, P.resEnd + 0.3) * S.out : 0;   // a layer is missing: the pixel is the wrong colour
  return S;
}
// A number in a quad's colour: on its badge, on a point, on a thread, on an entry. dark: the number is dark on the colour.
function oitNum(ctx, n, x, y, px, color, a) {
  if (a <= 0.003) return;
  font(ctx, px, 700, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = typeof color === 'string' && color[0] === '#' ? hexA(color, a) : color; ctx.fillText(String(n), x, y + px * 0.04);
}
const oitCarries = (S) => S.nums === 'threads' || S.nums === 'array';
function oitDrawPixel(ctx, quadPts, S) {
  ctx.beginPath(); quadPts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
  ctx.fillStyle = C.panel; ctx.fill();
  if (S.pxA > 0.003) { ctx.fillStyle = rgba(S.pxRgb, S.pxA); ctx.fill(); }
  ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = mixHex(C.fg, C.red, S.wrong || 0); ctx.stroke();
}
// The little screen in front of the eye: a few pixels, the ray through the middle one (S colours it; null: empty).
function oitDrawScreen(ctx, S) {
  const X = OIT.scrX, g = 26, n = 5, h = (n * g) / 2;
  ctx.beginPath(); [oitP(X, -h, -h), oitP(X, -h, h), oitP(X, h, h), oitP(X, h, -h)].forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
  ctx.fillStyle = hexA(C.panel, 0.9); ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = C.line2; ctx.beginPath();
  for (let k = 0; k <= n; k++) {
    const v = -h + k * g, a = oitP(X, v, -h), b = oitP(X, v, h), c = oitP(X, -h, v), d = oitP(X, h, v);
    ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]);
  }
  ctx.stroke();
  if (S) oitDrawPixel(ctx, [oitP(X, -g / 2, -g / 2), oitP(X, -g / 2, g / 2), oitP(X, g / 2, g / 2), oitP(X, g / 2, -g / 2)], S);
}
// The eye, looking along the ray.
function oitDrawEye(ctx) {
  const E = oitP(OIT.eyeX, 0, 0);
  ctx.save(); ctx.translate(E[0], E[1]); ctx.rotate(Math.atan2(-0.191, 0.530));
  ctx.beginPath(); ctx.moveTo(-30, 0); ctx.quadraticCurveTo(0, -27, 30, 0); ctx.quadraticCurveTo(0, 27, -30, 0); ctx.closePath();
  ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = C.fg; ctx.stroke();
  ctx.beginPath(); ctx.arc(7, 0, 9.5, 0, TAU); ctx.fillStyle = C.fg; ctx.fill();
  ctx.restore();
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
    const a = S.quadA[i] * o;
    if (a > 0.003) {
      const Q = oitPaneQuad(i);
      ctx.beginPath(); Q.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath();
      ctx.fillStyle = hexA(OIT.cols[i], 0.4 * a); ctx.fill();
      ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(OIT.cols[i], 0.95 * a); ctx.stroke();
    }
    if (i > 0) raySeg((i - 1) * D, i * D);
  }
  // each quad's number: the order it is drawn in
  if (S.nums !== 'off') for (let i = 0; i < 4; i++) {
    const a = S.quadA[i] * o; if (a <= 0.003) continue;
    const [bx, by] = oitBadgeAt(i), k = backOut(a);
    ctx.save(); ctx.translate(bx, by); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, TAU); ctx.fillStyle = hexA(OIT.cols[i], a); ctx.fill();
    oitNum(ctx, S.slotOf[i] + 1, 0, 0, 24, C.bg, a);
    ctx.restore();
  }
  oitDrawScreen(ctx, S);
  raySeg(OIT.eyeX + 34, 0);
  oitDrawEye(ctx);
  // where the ray met each quad; a ring stays behind when the point leaves for its thread, carrying its number
  const carry = oitCarries(S);
  for (let i = 0; i < 4; i++) {
    const fr = S.frag[i], P = oitHit(i), col = OIT.cols[i];
    if (fr.pop <= 0 || o <= 0.003) continue;
    const r0 = carry ? 13 : 10;
    ctx.beginPath(); ctx.arc(P[0], P[1], r0 * fr.pop, 0, TAU);
    ctx.fillStyle = hexA(col, o * (1 - 0.8 * fr.fly)); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg, o * (1 - 0.45 * fr.fly)); ctx.stroke();
    if (carry && fr.fly <= 0) oitNum(ctx, S.slotOf[i] + 1, P[0], P[1], 15 * fr.pop, C.bg, o);
    if (fr.fly > 0 && fr.fly < 1 && !S.P.direct) {
      const T_ = oitThread(S.slotOf[i]), q = quad(P, [P[0], T_[1] - 60], T_, fr.fly), r = lerp(r0, carry ? 19 : 15, fr.fly);
      ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); ctx.fillStyle = hexA(col, o); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg, o); ctx.stroke();
      if (carry) oitNum(ctx, S.slotOf[i] + 1, q[0], q[1], lerp(15, 20, fr.fly), C.bg, o);
    }
  }
  // the row of threads
  const th = OIT.th;
  if (!S.P.direct) { rr(ctx, th.x - th.s / 2 - 26, th.y - th.s / 2 - 18, 3 * th.pitch + th.s + 52, th.s + 36, 18); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = C.line; ctx.stroke(); }
  if (!S.P.direct) S.th.forEach((T_, j) => {
    const [x, y] = oitThread(j), col = OIT.cols[T_.f], f = T_.fill * o;
    rr(ctx, x - th.s / 2, y - th.s / 2, th.s, th.s, 14);
    ctx.fillStyle = mixHex(C.paper, col, f); ctx.fill();
    ctx.lineWidth = 2;
    if (f > 0.02) ctx.strokeStyle = hexA(col, 0.45 + 0.55 * f); else { ctx.setLineDash([7, 7]); ctx.strokeStyle = hexA(C.muted, 0.75); }
    ctx.stroke(); ctx.setLineDash([]);
    // its number: dark on its colour, then its colour on the dimmed thread once it has put its entry in
    if (carry && f > 0.02) oitNum(ctx, j + 1, x, y, 32, mixHex(col, C.bg, smooth(clamp((T_.fill - 0.22) / 0.78, 0, 1)), Math.min(1, f * 2.5)), 1);
    if (T_.act * o > 0.003) { rr(ctx, x - th.s / 2 - 7, y - th.s / 2 - 7, th.s + 14, th.s + 14, 19); ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.fg, T_.act * o); ctx.stroke(); }
  });
  // the pixel the array resolves into
  const px = S.G.px, M = oitMem(S.G), ax0 = M[0] + M[2] + 18, ax1 = px.x - px.s / 2 - 14, s2 = px.s / 2;
  ctx.strokeStyle = hexA(C.muted, 0.85); ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(ax0, px.y); ctx.lineTo(ax1, px.y); ctx.moveTo(ax1 - 11, px.y - 9); ctx.lineTo(ax1, px.y); ctx.lineTo(ax1 - 11, px.y + 9); ctx.stroke();
  oitDrawPixel(ctx, [[px.x - s2, px.y - s2], [px.x + s2, px.y - s2], [px.x + s2, px.y + s2], [px.x - s2, px.y + s2]], S);
  for (let k = 0; k < 4; k++) {
    const r = S.res[k]; if (r <= 0 || r >= 1 || o <= 0.003) continue;
    const a = [oitCellX(k), S.G.ar.y], b = [px.x, px.y], q = quad(a, [(a[0] + b[0]) / 2, a[1] - 70], b, r);
    ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, TAU); ctx.fillStyle = hexA(OIT.cols[S.final[k]], o); ctx.fill();
  }
  // the same pixel over the last loops, the newest next to it: one colour, or flicker
  if (S.hist) S.hist.slice(-5).reverse().forEach((rgb, i) => {
    const hx = px.x + s2 + 30 + i * 32, a = 1 - i * 0.16;
    ctx.fillStyle = rgba(rgb, a); ctx.fillRect(hx, px.y - 13, 26, 26); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.fg2, 0.55 * a); ctx.strokeRect(hx, px.y - 13, 26, 26);
  });
}
// The array, the entries in it, the thread that is reading it and the entry on its way in.
function oitDrawArray(ctx, S) {
  const o = S.out, ar = S.G.ar, cw = ar.w - 26, chh = ar.h - 22, nums = S.nums === 'array';
  for (let k = 0; k < 4; k++) drawCell(ctx, oitCellX(k), ar.y, ar.w, ar.h, { lit: S.wr[k] });
  for (let k = 0; k < 4; k++) if (S.rd[k] > 0.003) { ctx.fillStyle = hexA(C.fg, 0.17 * S.rd[k]); ctx.fillRect(oitCellX(k) - ar.w / 2, ar.y - ar.h / 2, ar.w, ar.h); }
  // an entry; its number shows in the array only with 'array', and with 'threads' it leaves the thread with the entry and fades on the way
  const chip = (x, y, f, a, numA) => {
    if (a <= 0.003) return;
    rr(ctx, x - cw / 2, y - chh / 2, cw, chh, 11); ctx.fillStyle = hexA(OIT.cols[f], a); ctx.fill();
    if (numA > 0.003) oitNum(ctx, S.slotOf[f] + 1, x, y, 26, C.bg, a * numA);
  };
  for (const c of S.chips) chip(oitCellX(c.idx), ar.y, c.f, o, nums ? 1 : 0);
  for (const c of S.lost) {   // an entry a write landed on: it goes, rimmed in red
    const a = (1 - seg(c.u, 0.55, 1)) * o; if (a <= 0.003) continue;
    const x = oitCellX(c.idx) + 26 * c.u, y = ar.y - 74 * c.u;
    chip(x, y, c.f, a, nums ? 1 : 0);
    rr(ctx, x - cw / 2 - 3, y - chh / 2 - 3, cw + 6, chh + 6, 13); ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.red, a); ctx.stroke();
  }
  for (const head of S.heads) {
    if (head.a * o <= 0.003) continue;
    const [tx, ty] = oitThread(head.j), hx = oitCellX(head.hp), hy = ar.y - ar.h / 2 - 5, a = head.a * o;
    if (!S.P.direct) { ctx.strokeStyle = hexA(C.fg, 0.5 * a); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty + OIT.th.s / 2 + 9); ctx.lineTo(hx, hy - 13); ctx.stroke(); }
    ctx.fillStyle = hexA(C.fg, a); ctx.beginPath(); ctx.moveTo(hx - 10, hy - 14); ctx.lineTo(hx + 10, hy - 14); ctx.lineTo(hx, hy); ctx.closePath(); ctx.fill();
  }
  for (const fl of S.flyings) {
    const a = S.P.direct ? oitHit(fl.f) : oitThread(fl.j), b = [oitCellX(S.pos[fl.j]), ar.y];
    const q = S.P.direct ? quad(a, [a[0], b[1] - 60], b, fl.q) : quad(a, [b[0], a[1] + 20], b, fl.q);
    chip(q[0], q[1], fl.f, o, nums ? 1 : oitCarries(S) ? 1 - fl.q : 0);
  }
}
// Under the array, an arrow from its near end to its far end, with the words at the two ends.
function oitDrawNearFar(ctx, S) {
  if (!S.G.arrow) return;
  const ar = S.G.ar, y = ar.y + ar.h / 2 + 40, x0 = oitCellX(0) - ar.w / 2, x1 = oitCellX(3) + ar.w / 2;
  font(ctx, 26, 500, SANS); ctx.textBaseline = 'middle'; ctx.fillStyle = C.muted;
  ctx.textAlign = 'left'; ctx.fillText('near', x0, y); const wn = ctx.measureText('near').width;
  ctx.textAlign = 'right'; ctx.fillText('far', x1, y); const wf = ctx.measureText('far').width;
  const a0 = x0 + wn + 18, a1 = x1 - wf - 18;
  ctx.strokeStyle = C.muted; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(a0, y); ctx.lineTo(a1, y); ctx.moveTo(a1 - 11, y - 9); ctx.lineTo(a1, y); ctx.lineTo(a1 - 11, y + 9); ctx.stroke();
}
// One cycle at time t. dim: how far everything but the array steps back (the video's beat 3b on).
function drawOit(ctx, t, cfg, { dim = 0 } = {}) {
  const S = oitState(t, cfg);
  oitDrawScene(ctx, S);
  oitDrawNearFar(ctx, S);
  if (dim > 0.003) { ctx.fillStyle = hexA(C.paper, 0.3 * dim); ctx.fillRect(-40, -40, OIT.w + 80, S.G.h + 80); }
  oitDrawArray(ctx, S);
  return S;
}
// Cycle after cycle on one clock, each with the next of orders: the video's cold open.
function drawOitLoop(ctx, time, cfg, orders, opts) {
  const T = oitPlan(cfg).T, n = Math.floor(time / T), N = orders.length;
  return drawOit(ctx, time - n * T, { ...cfg, order: orders[((n % N) + N) % N] }, opts);
}
// What he saw: the four quads from the front, and where two or more overlap, pixels that keep losing a layer,
// another one every tick. r is the picture's square; rate is the chance a pixel loses one on a tick, hz the ticks a
// second. link: two dashed lines join it to the screen by the eye, as the screen seen large (the video's beat 4b).
const FLK = { n: 16, quads: [[1, 2, 9, 10], [4, 5, 12, 13], [6, 1, 14, 9], [3, 7, 11, 15]], hz: 9 };
function hash3(a, b, c) { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function drawFlicker(ctx, r, a, time, { rate = 0.5, hz = FLK.hz, link = false } = {}) {
  if (a <= 0.003) return;
  const n = FLK.n, g = r[2] / n, tk = Math.floor(time * (reduced ? Math.min(hz, 1.5) : hz)), cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, e = lerp(0.8, 1, backOut(a));
  ctx.save(); ctx.globalAlpha *= clamp(a * 1.6, 0, 1);
  if (link) {
    const h = 65, X = OIT.scrX, s0 = oitP(X, h, h), s1 = oitP(X, h, -h);
    ctx.setLineDash([5, 7]); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.beginPath();
    ctx.moveTo(s0[0], s0[1]); ctx.lineTo(r[0] - 12, r[1] + r[3] + 12); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(r[0] + r[2] + 12, r[1] + r[3] + 12); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.translate(cx, cy); ctx.scale(e, e); ctx.translate(-cx, -cy);
  rr(ctx, r[0] - 12, r[1] - 12, r[2] + 24, r[3] + 24, 12); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const w = [0, 0, 0, 0], on = [];
    FLK.quads.forEach((q, k) => { if (i >= q[0] && i < q[2] && j >= q[1] && j < q[3]) { w[k] = 1; on.push(k); } });
    if (!on.length) continue;
    if (on.length >= 2 && hash3(i, j, tk) < rate) w[on[Math.floor(hash3(j, tk, i) * on.length)]] = 0;
    ctx.fillStyle = rgba(oitBlend(w, C.bg)); ctx.fillRect(r[0] + i * g, r[1] + j * g, g + 0.6, g + 0.6);
  }
  ctx.restore();
}
