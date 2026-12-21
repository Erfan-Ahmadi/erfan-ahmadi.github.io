// ---------- memory as it is: threads, their caches, memory ----------
// Three bench scenes for the second half of the outline (outline.md, H to L), drawn straight on the 1920 x 1080 stage:
// "order" beside the question mark; the simple picture of memory opening up into a hierarchy; and coherency, two
// threads taking turns on an array that each sees through a cache of its own. They are a model, not a diagram of any
// one GPU: how many levels there are and what sits where differs from one to the next.

// ---- shared pieces ----
// A strip of four cells with the entries in it: the array, or a copy of it. list: the quads in it, nearest first.
// copy false: no copy here (dashed cells). dim: the entries greyed, for a copy that is out of date.
function mmStrip(ctx, cx, cy, cw, ch, list, { a = 1, copy = true, lit = 0, dim = 1 } = {}) {
  if (a <= 0.003) return;
  const x0 = cx - 2 * cw;
  for (let k = 0; k < 4; k++) {
    const x = x0 + k * cw + cw / 2;
    if (copy) drawCell(ctx, x, cy, cw, ch, { a, lit });
    else { ctx.setLineDash([5, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.muted, 0.4 * a); ctx.strokeRect(x - cw / 2, cy - ch / 2, cw, ch); ctx.setLineDash([]); }
  }
  list.forEach((q, k) => { const x = x0 + k * cw + cw / 2, w = cw * 0.72, h = ch * 0.7; rr(ctx, x - w / 2, cy - h / 2, w, h, h * 0.2); ctx.fillStyle = hexA(OIT.cols[q], a * dim); ctx.fill(); });
}
const mmStripRect = (cx, cy, cw, ch) => [cx - 2 * cw, cy - ch / 2, 4 * cw, ch];
// The box a level's strip sits in.
function mmBox(ctx, cx, cy, cw, ch, a = 1, pad = 20) {
  if (a <= 0.003) return;
  rr(ctx, cx - 2 * cw - pad, cy - ch / 2 - pad, 4 * cw + 2 * pad, ch + 2 * pad, 16); ctx.fillStyle = hexA(C.paper, a); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line, a); ctx.stroke();
}
// A thread: a rounded square in its fragment's colour, with the number of the order it was drawn in.
function mmThread(ctx, x, y, s, q, num, { a = 1, act = 0 } = {}) {
  if (a <= 0.003) return;
  rr(ctx, x - s / 2, y - s / 2, s, s, s * 0.18); ctx.fillStyle = hexA(OIT.cols[q], a); ctx.fill();
  if (num != null) oitNum(ctx, num, x, y, s * 0.4, C.bg, a);
  if (act * a > 0.003) { rr(ctx, x - s / 2 - 8, y - s / 2 - 8, s + 16, s + 16, s * 0.18 + 7); ctx.lineWidth = 3.5; ctx.strokeStyle = hexA(C.fg, act * a); ctx.stroke(); }
}
function mmLabel(ctx, text, x, y, a = 1, color = C.muted, px = 26) {
  if (a <= 0.003) return;
  font(ctx, px, 500, SANS); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(color, a); ctx.fillText(text, x, y);
}
// The point a fraction u of the way along a line through pts.
function alongPath(pts, u) {
  const len = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(d); total += d; }
  let d = clamp(u, 0, 1) * total;
  for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const k = len[i] ? d / len[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= len[i]; }
  return pts[0];
}

// ---- H. half of the story: "order" on the left, the question mark on the right, then all of it ----
// t is the scene's clock; clock never starts over, so the setup inside keeps looping.
const HS = { T: 14.6, full: [60, 30, 1800, 1020], left: [90, 230, 820, 720], right: [1010, 230, 820, 720], cfg: { ...OIT_CFG(), order: [1, 0, 3, 2] } };
function drawHalf(ctx, t, clock) {
  const a = seg(t, 2.6, 3.9), b = seg(t, 9.0, 10.3), out = 1 - seg(t, 13.7, 14.3), slide = -1050 * b;
  ctx.save(); ctx.globalAlpha *= out;
  // the setup: threads taking turns at the array, going into a card on the left
  const r = lerpRect(HS.full, HS.left, a), keep = 1 - b;
  if (keep > 0.003) {
    ctx.save(); ctx.globalAlpha *= keep; ctx.translate(slide, 0);
    drawCard(ctx, r, a);
    const T = oitPlan(HS.cfg).T, f = fitBox(OIT.w, OIT.h, [r[0] + 20 * a, r[1] + 20 * a, r[2] - 40 * a, r[3] - 40 * a]);
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.s, f.s); drawOit(ctx, ((clock % T) + T) % T, HS.cfg); ctx.restore();
    writeText(ctx, 'order', HS.left[0] + HS.left[2] / 2, HS.left[1] - 44, seg(t, 3.5, 4.3, linear), { px: 84, weight: 600, family: SERIF, align: 'center' });
    ctx.restore();
  }
  // the other half: nobody knows yet
  const qa = seg(t, 4.2, 5.0);
  if (qa > 0.003) {
    const R = lerpRect(HS.right, [40, 40, 1840, 1000], b), cx = R[0] + R[2] / 2, cy = R[1] + R[3] / 2, px = lerp(520, 800, b), bob = 1 + 0.025 * Math.sin((TAU * clock) / 2.6);
    ctx.save(); ctx.globalAlpha *= qa;
    rr(ctx, R[0], R[1], R[2], R[3], 16); ctx.setLineDash([10, 12]); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.line2, 1 - 0.6 * b); ctx.stroke(); ctx.setLineDash([]);
    ctx.translate(cx, cy + px * 0.33); ctx.rotate(0.04 * Math.sin((TAU * clock) / 3.4)); ctx.scale(bob, bob);
    font(ctx, px, 600, SERIF); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.accent; ctx.fillText('?', 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

// ---- I. the memory model opens up ----
// p runs 0 to 4. 0: the picture so far, four threads over the one array. 1: the threads go into two groups. 2: each
// group gets a cache, and memory moves away. 3: a cache they share comes between. 4: the array is in every one of
// them: it doesn't live in one place.
const MG = { hold0: 1.8, morph: 1.3, hold: 1.9, last: 4.2, out: 0.6, order: [1, 0, 3, 2] };
MG.T = MG.hold0 + 4 * MG.morph + 3 * MG.hold + MG.last + MG.out + 0.3;
function mgP(t) {
  let u = t - MG.hold0; if (u <= 0) return 0;
  for (let i = 0; i < 4; i++) { if (u < MG.morph) return i + u / MG.morph; u -= MG.morph; if (u < MG.hold || i === 3) return i + 1; u -= MG.hold; }
  return 4;
}
const mgMoments = () => [0, 1, 2, 3, 4].map((i) => (i ? MG.hold0 + i * MG.morph + (i - 1) * MG.hold + 0.05 : 0));
function drawMemModel(ctx, t) {
  const p = mgP(t), e = [1, 2, 3, 4].map((i) => smooth(clamp(p - (i - 1), 0, 1))), [e1, e2, e3, e4] = e;
  const out = (1 - seg(t, MG.T - MG.out - 0.3, MG.T - 0.3)) * seg(t, 0, 0.4);
  const ts = 96, yT = 160, simple = [0, 1, 2, 3].map((i) => 960 + (i - 1.5) * 140), grouped = [465, 605, 1315, 1455];
  const tx = simple.map((x, i) => lerp(x, grouped[i], e1)), gx = [535, 1385], y1 = 425, y2 = 665, yM = 560 + 130 * e2 + 220 * e3;
  const c1 = [66, 54], c2 = [86, 68], cm = [112, 90], full = [0, 1, 2, 3];
  ctx.save(); ctx.globalAlpha *= out;
  mmLabel(ctx, 'threads', 130, yT, 1, C.muted, 30); mmLabel(ctx, 'memory', 130, yM, 1, C.muted, 30); mmLabel(ctx, 'cache', 130, y1, e2, C.muted, 30); mmLabel(ctx, 'cache', 130, y2, e3, C.muted, 30);
  // the ways from a thread to the array: straight down at first, then through each level that comes in
  const line = (x0, y0, x1, y1_, a) => { if (a <= 0.003) return; ctx.strokeStyle = hexA(C.line2, a); ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1_); ctx.stroke(); };
  const mTop = yM - cm[1] / 2 - 20;
  tx.forEach((x, i) => {
    line(x, yT + ts / 2 + 10, 960 + (i - 1.5) * 84, mTop, 1 - e2);
    line(x, yT + ts / 2 + 10, gx[i >> 1] + ((i & 1) - 0.5) * 70, y1 - c1[1] / 2 - 20, e2);
  });
  gx.forEach((x, g) => {
    line(x, y1 + c1[1] / 2 + 20, 960 + (g - 0.5) * 150, mTop, e2 * (1 - e3));
    line(x, y1 + c1[1] / 2 + 20, 960 + (g - 0.5) * 150, y2 - c2[1] / 2 - 20, e3);
  });
  line(960, y2 + c2[1] / 2 + 20, 960, mTop, e3);
  // the groups
  if (e1 > 0.003) for (let g = 0; g < 2; g++) { rr(ctx, tx[2 * g] - ts / 2 - 22, yT - ts / 2 - 22, tx[2 * g + 1] - tx[2 * g] + ts + 44, ts + 44, 20); ctx.fillStyle = hexA(C.panel, e1); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line, e1); ctx.stroke(); }
  tx.forEach((x, i) => mmThread(ctx, x, yT, ts, MG.order[i], i + 1));
  // each level, and the copy of the array it holds once there is one
  const copyA = (d) => seg(e4, d, d + 0.3);
  gx.forEach((x) => { mmBox(ctx, x, y1, c1[0], c1[1], e2); mmStrip(ctx, x, y1, c1[0], c1[1], [], { a: e2 }); mmStrip(ctx, x, y1, c1[0], c1[1], full, { a: e2 * copyA(0.3), copy: false }); });
  mmBox(ctx, 960, y2, c2[0], c2[1], e3); mmStrip(ctx, 960, y2, c2[0], c2[1], [], { a: e3 }); mmStrip(ctx, 960, y2, c2[0], c2[1], full, { a: e3 * copyA(0.05), copy: false });
  mmBox(ctx, 960, yM, cm[0], cm[1]); mmStrip(ctx, 960, yM, cm[0], cm[1], full);
  // every place the array is in, outlined the same way
  const oa = seg(e4, 0.6, 1);
  if (oa > 0.003) { for (const x of gx) drawMemOutline(ctx, mmStripRect(x, y1, c1[0], c1[1]), oa, t); drawMemOutline(ctx, mmStripRect(960, y2, c2[0], c2[1]), oa, t); drawMemOutline(ctx, mmStripRect(960, yM, cm[0], cm[1]), oa, t); }
  ctx.restore();
}

// ---- L. coherency: two threads taking turns, a cache each, one memory ----
// The same two as in the walk-through: the yellow fragment is drawn first (thread 1), the blue one, in front of it,
// second (thread 2). They take turns, so it is not a race. What goes wrong is what each one sees.
// 'stays': a write stays in its thread's cache. Yellow writes; blue, on its turn, reads memory, finds nothing and
// writes only itself; later both land in memory, the second on top of the first (which one, changes every loop).
// 'stale': blue's cache still has a copy of the array from before. Yellow's write goes all the way to memory; blue
// reads its old copy anyway, and writes only itself over it.
// 'coherent': writes are sent on and reads go to memory, and the array comes out right.
const CO = { ax: 640, bx: 1360, mx: 1000, yT: 150, yC: 470, yM: 850, ts: 116, cc: [84, 70], mc: [124, 100], qa: 1, qb: 0, px: [1450, 850, 100] };
const CO_CFG = () => ({ mode: 'stays', n: 0 });
function coNodes() {
  const { ax, bx, mx, yT, yC, yM, ts, mc } = CO, top = yM - mc[1] / 2 - 20;
  return { A: [ax, yT + ts / 2 + 12], cA: [ax, yC], mA: [mx - 180, top], B: [bx, yT + ts / 2 + 12], cB: [bx, yC], mB: [mx + 180, top] };
}
function coPlan(cfg) {
  const mode = cfg.mode, steps = [], { qa, qb } = CO, both = [qa, qb].sort((x, y) => x - y); let t = 0;
  const add = (d, o = {}) => { steps.push({ t0: t, t1: t + d, ...o }); t += d; };
  const down = (w) => [w, 'c' + w, 'm' + w], up = (w) => ['m' + w, 'c' + w, w];
  const init = { cA: { has: false, list: [], dirty: false }, cB: { has: mode !== 'stays', list: [], dirty: false }, mem: { list: [] } };
  add(0.8);
  // the first thread's turn: it asks for the array, gets it (nothing in it yet), and writes itself into it
  add(1.0, { who: 'A', ask: down('A') });
  add(1.0, { who: 'A', data: [], path: up('A'), end: (s) => { s.cA.has = true; s.cA.list = []; } });
  if (mode === 'stays') {
    add(0.7, { who: 'A', data: [qa], path: ['A', 'cA'], end: (s) => { s.cA.list = [qa]; s.cA.dirty = true; } });
    add(1.1, { who: 'A' });
    add(1.0, { who: 'B', ask: down('B') });
    add(1.0, { who: 'B', data: [], path: up('B'), end: (s) => { s.cB.has = true; s.cB.list = []; } });
    add(0.7, { who: 'B', data: [qb], path: ['B', 'cB'], end: (s) => { s.cB.list = [qb]; s.cB.dirty = true; } });
    add(1.1, { who: 'B' });
    for (const w of (cfg.n | 0) % 2 ? ['B', 'A'] : ['A', 'B']) add(0.9, { data: [w === 'A' ? qa : qb], path: ['c' + w, 'm' + w], end: (s) => { s.mem.list = s['c' + w].list.slice(); s['c' + w].dirty = false; } });
  } else {
    add(1.1, { who: 'A', data: [qa], path: down('A'), end: (s) => { s.cA.list = [qa]; s.mem.list = [qa]; } });
    add(1.0, { who: 'A' });
    if (mode === 'stale') {
      add(0.55, { who: 'B', ask: ['B', 'cB'] });
      add(0.65, { who: 'B', data: [], path: ['cB', 'B'], old: true });
      add(1.1, { who: 'B', data: [qb], path: down('B'), end: (s) => { s.cB.list = [qb]; s.mem.list = [qb]; } });
    } else {
      add(1.0, { who: 'B', ask: down('B') });
      add(1.0, { who: 'B', data: [qa], path: up('B'), end: (s) => { s.cB.list = [qa]; } });
      add(1.1, { who: 'B', data: both, path: down('B'), end: (s) => { s.cB.list = both.slice(); s.mem.list = both.slice(); } });
    }
  }
  add(0.6);
  const res0 = t; add(1.0);
  const out0 = t + 2.6; add(2.6 + 0.6);
  return { steps, init, res0, out0, out1: out0 + 0.6, T: t + 0.3, both };
}
const coMoments = (cfg) => { const P = coPlan(cfg); return [0, ...P.steps.filter((s) => s.end || s.ask).map((s) => s.t1 + 0.02), P.res0 + 1.05]; };
function coState(t, cfg) {
  const P = coPlan(cfg), s = JSON.parse(JSON.stringify(P.init)), at = { cA: -9, cB: -9, mem: -9 }; let act = null, lost = [];
  for (const st of P.steps) {
    if (st.t1 <= t) {
      if (!st.end) continue;
      const was = { cA: s.cA.list.join(), cB: s.cB.list.join(), mem: s.mem.list.slice() };
      st.end(s);
      for (const k of ['cA', 'cB']) if (was[k] !== s[k].list.join()) at[k] = st.t1;
      if (was.mem.join() !== s.mem.list.join()) { at.mem = st.t1; lost = was.mem.map((q, i) => ({ q, i })).filter((x) => !s.mem.list.includes(x.q)); }
    } else if (st.t0 <= t) act = st;
  }
  return { P, s, at, lost, act, u: act ? (t - act.t0) / (act.t1 - act.t0) : 0 };
}
// A copy of the array on its way: four small cells with what is in it. old: it was read from a copy that is out of date.
function coPacket(ctx, x, y, list, old) {
  const cw = 36, ch = 32;
  ctx.save();
  rr(ctx, x - 2 * cw - 5, y - ch / 2 - 5, 4 * cw + 10, ch + 10, 8); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = old ? C.muted : C.fg2; if (old) ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
  mmStrip(ctx, x, y, cw, ch, list, { dim: old ? 0.5 : 1 });
  ctx.restore();
}
function drawCoherency(ctx, t, cfg) {
  const { P, s, at, lost, act, u } = coState(t, cfg), N = coNodes(), { ax, bx, mx, yT, yC, yM, ts, cc, mc, qa, qb } = CO;
  const out = (1 - seg(t, P.out0, P.out1)) * seg(t, 0, 0.4);
  ctx.save(); ctx.globalAlpha *= out;
  mmLabel(ctx, 'threads', 110, yT, 1, C.muted, 30); mmLabel(ctx, 'caches', 110, yC, 1, C.muted, 30); mmLabel(ctx, 'memory', 110, yM, 1, C.muted, 30);
  // the ways down: a thread to its cache, a cache to memory
  ctx.strokeStyle = C.line2; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath();
  for (const w of ['A', 'B']) { const c = N['c' + w]; ctx.moveTo(N[w][0], N[w][1]); ctx.lineTo(c[0], c[1] - cc[1] / 2 - 20); ctx.moveTo(c[0], c[1] + cc[1] / 2 + 20); ctx.lineTo(N['m' + w][0], N['m' + w][1]); }
  ctx.stroke();
  // the caches: what each holds, and how it stands with memory
  for (const w of ['A', 'B']) {
    const c = s['c' + w], x = w === 'A' ? ax : bx, stale = c.has && !c.dirty && c.list.join() !== s.mem.list.join();
    const used = stale && act && act.old && act.who === w;   // someone is being served from the old copy right now
    mmBox(ctx, x, yC, cc[0], cc[1]);
    mmStrip(ctx, x, yC, cc[0], cc[1], c.list, { copy: c.has, dim: stale ? 0.45 : 1, lit: flash(t, at['c' + w], 0.5) });
    if (c.dirty) drawMemOutline(ctx, mmStripRect(x, yC, cc[0], cc[1]), 1, t);
    else if (stale) { const r = mmStripRect(x, yC, cc[0], cc[1]); rr(ctx, r[0] - 9, r[1] - 9, r[2] + 18, r[3] + 18, 10); ctx.setLineDash([8, 8]); ctx.lineWidth = 3; ctx.strokeStyle = used ? C.red : C.dim; ctx.stroke(); ctx.setLineDash([]); }
    // how it stands with memory, said beside it, on the side away from the middle
    const word = !c.has ? 'no copy' : c.dirty ? 'not sent on' : stale ? 'an old copy' : 'a copy', side = w === 'A' ? -1 : 1;
    font(ctx, 26, 500, SANS); ctx.textAlign = side < 0 ? 'right' : 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = c.dirty ? C.accent : used ? C.red : stale ? C.muted : C.dim;
    ctx.fillText(word, x + side * (2 * cc[0] + 44), yC);
  }
  // memory: the array itself, and what a write on top of it knocked out
  mmBox(ctx, mx, yM, mc[0], mc[1]);
  mmStrip(ctx, mx, yM, mc[0], mc[1], s.mem.list, { lit: flash(t, at.mem, 0.5) });
  for (const l of lost) {
    const g = seg(t - at.mem, 0, 0.8, easeOut), a = 1 - g; if (a <= 0.003) continue;
    const x = mx - 2 * mc[0] + l.i * mc[0] + mc[0] / 2, y = yM - 40 * g, w = mc[0] * 0.72, h = mc[1] * 0.7;
    rr(ctx, x - w / 2, y - h / 2, w, h, h * 0.2); ctx.fillStyle = hexA(OIT.cols[l.q], a * 0.85); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.red, a); ctx.stroke();
  }
  // the threads, taking turns
  mmThread(ctx, ax, yT, ts, qa, 1, { act: act && act.who === 'A' ? 1 : 0 });
  mmThread(ctx, bx, yT, ts, qb, 2, { act: act && act.who === 'B' ? 1 : 0 });
  // what is on its way: a question going down, or a copy of the array
  if (act && act.ask) { const q = alongPath(act.ask.map((k) => N[k]), smooth(u)); ctx.beginPath(); ctx.arc(q[0], q[1], 10, 0, TAU); ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.fg; ctx.stroke(); }
  if (act && act.data) { const q = alongPath(act.path.map((k) => N[k]), smooth(u)); coPacket(ctx, q[0], q[1], act.data, act.old); }
  // the pixel the array resolves into: both layers, or the wrong colour
  const [px, py, ps] = CO.px, r = seg(t, P.res0, P.res0 + 1), ok = s.mem.list.length === 2, ax0 = mx + 2 * mc[0] + 36, ax1 = px - ps / 2 - 16;
  ctx.strokeStyle = hexA(C.muted, 0.85); ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(ax0, py); ctx.lineTo(ax1, py); ctx.moveTo(ax1 - 11, py - 9); ctx.lineTo(ax1, py); ctx.lineTo(ax1 - 11, py + 9); ctx.stroke();
  ctx.fillStyle = C.panel; ctx.fillRect(px - ps / 2, py - ps / 2, ps, ps);
  if (r > 0.003) { ctx.fillStyle = rgba(oitBlend([0, 1, 2, 3].map((q) => (s.mem.list.includes(q) ? 1 : 0))), r); ctx.fillRect(px - ps / 2, py - ps / 2, ps, ps); }
  ctx.lineWidth = 2.5 + 2.5 * r; ctx.strokeStyle = mixHex(C.fg, ok ? C.green : C.red, r); ctx.strokeRect(px - ps / 2, py - ps / 2, ps, ps);
  ctx.restore();
}
