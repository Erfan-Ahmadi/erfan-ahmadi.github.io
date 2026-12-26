// ---------- "atomics to communicate data": the two pictures, on the stage (script beats 72b, 72c) ----------
// Erfan, 26 Dec, in turn:
// "this behaviour is of particular interest in scenarios when we use atomic to communicate data (write somewhere
// 'atomics to communicate data', like when traversing a BVH via a ring buffer or spatially hashing and caching the
// radiance for path tracing (both should come in and we could see them next to each other with Ordering and atomics
// to communicate data is written above them) ... (generate 3d animations for both ...)".
// "for the last examples about ordering. make it generic producer consumer ring buffer thing and on the right show
// the bvh traversal". "IDK why the ringbuffer is in 3d, it's confusing make it in 2d".
// "you could see this pattern when traversing a bvh for example (I don't want to ring buffers, when the bvh thing
// appears I want it to be synced and use the same ring buffer on the left, not some 3d thing)".
// So both pictures are flat and drawn here, and there is one ring buffer: the one on the left. At 72b it carries
// pieces of work from two producers to two consumers. At 72c a BVH comes in on the right, as its tree, and the same
// ring carries that tree's nodes: a thread takes a node from the ring, visits it (the node lights in the tree, in
// that thread's colour), and puts the node's two children into the ring, where any thread may take them. Every
// thread is a consumer and a producer then, so the two words over the threads go.
// (The 3D scenes that stood here before, three.js and all, are in the repository's history.)
const A3 = {
  at: [[70, 236, 860, 610], [990, 236, 860, 610]], capY: 892,
  names: ['Producers and consumers on a ring buffer', 'Traversing a BVH'],
};

// ---------- the ring buffer (beat 72b), and the traversal it carries (72c) ----------
// The way the rest of the video is drawn. The buffer is a ring of twelve memory cells, and it does not move. A thread
// is a square in its colour, as on the threads' cards: two in blue on the left, two in amber on the right. The two
// atomics are the two mint marks: `write` outside the ring and `read` inside it, each pointing at its next slot, and
// both only ever go one way round.
// A producer makes a piece of work beside it and takes the slot the write mark points at (the mark hops on: that is
// the atomic); the slot is outlined in its colour until the piece is in it. A consumer takes the slot the read mark
// points at, once a piece is in it (that mark hops on); the piece comes out to it and it works the piece off.
// Producers wait, paler, while the ring is as full as it may get; consumers while there is nothing to take.
const RB = {
  n: 12, ri: 138, ro: 218,             // the ring: slots, inner and outer radius
  out: 372, dy: 176, s: 72,            // the threads: how far left and right of the ring's middle, how far above and below it (clear of the band where the write mark's word passes); a square's size
  piece: 40, cap: 9, hi: 7, lo: 2,     // a piece of work's size; producers wait once `cap` are in the ring; they go slow once `hi` are in it, until only `lo` are left
  make: 0.42, fly: 0.48, work: 1.15,   // seconds: making a piece; a piece's way into or out of its slot; working one off
  visit: 0.8,                          // and, in the traversal, visiting a node
};
// The BVH, as its tree: fifteen nodes, the root at the top, eight leaves. lv: the levels' heights; x0, x1: how wide
// the leaves stand; box: an inner node's size; leaf: a leaf's
const BV = { lv: [322, 444, 566, 688], x0: 1052, x1: 1788, box: [88, 52], leaf: 46 };
let RBS = null;
const bvhNew = (at) => ({ st: new Array(15).fill(0), by: new Array(15).fill(-1), at: new Array(15).fill(-9), seedAt: at, seeded: false, done: -1 });   // st: 0 not reached, 1 in the ring, 2 being visited, 3 visited
function rbReset() {
  RBS = { t: 0, last: null, rnd: mulberry(23), wr: 0, rd: 0, wrv: 0, rdv: 0, wrAt: -9, rdAt: -9, slow: false, slots: new Map(), mode: 'work', sw: -1, bvhT: -9, bvh: null,
    th: [0, 1, 2, 3].map((i) => ({ i, st: 'rest', t0: 0, until: i < 2 ? 0.2 + 0.45 * i : 0.8 + 0.5 * (i - 2), dim: 0, slot: 0, node: 0, push: 1 })) };
}
function rbToBvh() { if (!RBS) rbReset(); if (RBS.mode === 'work' && RBS.sw < 0) RBS.sw = RBS.t; }   // 72c: the ring is handed over to the BVH's traversal
function rbStep(dt) {
  const S = RBS; S.t += dt; const t = S.t, R = (a, b) => a + (b - a) * S.rnd(), held = S.wr - S.rd, idle = (h) => { h.dim += ((h.st === 'rest' && t >= h.until + 0.25 ? 1 : 0) - h.dim) * (1 - Math.exp(-dt * 7)); };
  if (S.mode === 'work' && S.sw >= 0) {   // handing over: nothing new starts, what is in the ring goes, then the traversal begins from an empty ring
    if (t >= S.sw + 0.4) { S.mode = 'bvh'; S.bvhT = t; S.slots.clear(); S.rd = S.wr; S.th.forEach((h) => Object.assign(h, { st: 'rest', until: t + 0.45 + 0.1 * h.i, dim: 0 })); S.bvh = bvhNew(t + 0.3); }
    return;
  }
  if (S.mode === 'bvh') {
    const Bv = S.bvh, push = (h, node, at) => { S.slots.set(S.wr++, { by: h.i, t0: at, land: at + RB.fly, node }); Bv.st[node] = 1; Bv.at[node] = at; };
    if (!Bv.seeded && t >= Bv.seedAt) { push(S.th[0], 0, t); S.wrAt = t; Bv.seeded = true; Object.assign(S.th[0], { st: 'store', t0: t, push: 1 }); }   // the root goes into the ring
    for (const h of S.th) {   // every thread the same: take a node at the read mark, visit it, put its two children in at the write mark
      if (h.st === 'rest') { const it = S.slots.get(S.rd); if (t >= h.until && it && t >= it.land + 0.1) { h.slot = S.rd++; S.rdAt = t; h.node = it.node; S.slots.delete(h.slot); h.st = 'take'; h.t0 = t; } }
      else if (h.st === 'take') { if (t >= h.t0 + RB.fly) { h.st = 'visit'; h.t0 = t; Bv.st[h.node] = 2; Bv.by[h.node] = h.i; Bv.at[h.node] = t; } }
      else if (h.st === 'visit') {
        if (t >= h.t0 + RB.visit) {
          Bv.st[h.node] = 3; Bv.at[h.node] = t; const kids = h.node < 7 ? [2 * h.node + 1, 2 * h.node + 2] : [];
          kids.forEach((c, n) => push(h, c, t + 0.16 * n)); if (kids.length) S.wrAt = t;
          Object.assign(h, { st: kids.length ? 'store' : 'rest', t0: t, push: Math.max(1, kids.length), until: t + 0.12 });
        }
      } else if (t >= h.t0 + RB.fly + 0.16 * (h.push - 1)) { h.st = 'rest'; h.until = t + 0.1; }
      idle(h);
    }
    if (Bv.seeded && Bv.st.every((s) => s === 3)) { if (Bv.done < 0) Bv.done = t; else if (t >= Bv.done + 2.0) S.bvh = bvhNew(t + 0.3); }   // all of it visited: a moment, and it starts over
    return;
  }
  if (held >= RB.hi) S.slow = true; else if (held <= RB.lo) S.slow = false;   // the producers by turns quick and slow, so that the ring fills and empties
  for (const h of S.th) {
    if (h.i < 2) {   // a producer: makes a piece, takes a slot at the write mark, stores the piece in it
      if (h.st === 'rest') { if (t >= h.until && S.wr - S.rd < RB.cap) { h.st = 'make'; h.t0 = t; } }
      else if (h.st === 'make') { if (t >= h.t0 + RB.make) { S.slots.set(S.wr++, { by: h.i, t0: t, land: t + RB.fly }); S.wrAt = t; h.st = 'store'; h.t0 = t; } }
      else if (t >= h.t0 + RB.fly) { h.st = 'rest'; h.until = t + R(0.08, 0.3) + (S.slow ? R(1.6, 2.4) : 0); }
    } else {         // a consumer: takes the slot at the read mark once its piece is there, fetches it, works it off
      if (h.st === 'rest') { const it = S.slots.get(S.rd); if (t >= h.until && it && t >= it.land + 0.12) { h.slot = S.rd++; S.rdAt = t; S.slots.delete(h.slot); h.st = 'take'; h.t0 = t; } }
      else if (h.st === 'take') { if (t >= h.t0 + RB.fly) { h.st = 'work'; h.t0 = t; } }
      else if (t >= h.t0 + RB.work) { h.st = 'rest'; h.until = t + R(0.05, 0.3); }
    }
    idle(h);
  }
}
const rbCol = (i) => (i < 2 ? C.blue : C.amber);
function drawRingBuffer(ctx, r, a) {
  if (!RBS) rbReset();
  const S = RBS, now = TIME, dt = S.last === null ? 0 : clamp(now - S.last, 0, 0.05); S.last = now; if (dt > 0) rbStep(dt);
  const t = S.t, n = RB.n, step = TAU / n, cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2 + 4, mid = (RB.ri + RB.ro) / 2, bvh = S.mode === 'bvh';
  const ang = (v) => -Math.PI / 2 + (v + 0.5) * step, at = (v, rad) => [cx + Math.cos(ang(v)) * rad, cy + Math.sin(ang(v)) * rad];
  const rot = (v) => { let q = ((v + 0.5) * step) % (Math.PI / 2); if (q > Math.PI / 4) q -= Math.PI / 2; return q; };   // a square has four sides: the least turn that sets it square in its slot
  const home = (i) => [cx + (i < 2 ? -RB.out : RB.out), cy + (i % 2 ? RB.dy : -RB.dy)], side = (i) => { const h = home(i); return [h[0] + (i < 2 ? 1 : -1) * (RB.s / 2 + 32), h[1]]; };
  const k = 1 - Math.exp(-dt * 14); S.wrv += (S.wr - S.wrv) * k; S.rdv += (S.rd - S.rdv) * k;
  const going = !bvh && S.sw >= 0 ? 1 - seg(t, S.sw, S.sw + 0.3) : 1, words = bvh ? 1 - seg(t, S.bvhT, S.bvhT + 0.4) : going;   // handing over to the BVH: the pieces go, and the two words over the threads
  const piece = (p, size, turn, fill) => { if (size <= 0.5) return; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(turn); rr(ctx, -size / 2, -size / 2, size, size, size * 0.19); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); };
  const way = (p, q, u) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [m[0] - cx, m[1] - cy], l = Math.hypot(d[0], d[1]) || 1; return quad(p, [m[0] + (d[0] / l) * 44, m[1] + (d[1] / l) * 44], q, u); };   // a piece's way: a little bowed, away from the ring's middle
  const sector = (v) => { const a0 = -Math.PI / 2 + (((v % n) + n) % n) * step; ctx.beginPath(); ctx.arc(cx, cy, RB.ro, a0, a0 + step); ctx.arc(cx, cy, RB.ri, a0 + step, a0, true); ctx.closePath(); };
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  // the ring: memory cells, bent round
  ctx.beginPath(); ctx.arc(cx, cy, RB.ro, 0, TAU); ctx.arc(cx, cy, RB.ri, 0, TAU, true); ctx.fillStyle = C.panel; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, RB.ro, 0, TAU); ctx.moveTo(cx + RB.ri, cy); ctx.arc(cx, cy, RB.ri, 0, TAU);
  for (let i = 0; i < n; i++) { const th = -Math.PI / 2 + i * step, ux = Math.cos(th), uy = Math.sin(th); ctx.moveTo(cx + ux * RB.ri, cy + uy * RB.ri); ctx.lineTo(cx + ux * RB.ro, cy + uy * RB.ro); }
  ctx.lineWidth = 2; ctx.strokeStyle = mixHex(C.line2, C.muted, 0.4); ctx.stroke();
  // a slot that is taken and not yet written: outlined in its thread's colour; and one a thread has just taken, while the piece leaves
  S.slots.forEach((it, v) => { const o = (1 - seg(t, it.land, it.land + 0.3)) * going; if (o <= 0.003) return; sector(v); ctx.lineWidth = 3; ctx.strokeStyle = hexA(rbCol(it.by), o); ctx.stroke(); });
  for (const h of S.th) if (h.st === 'take') { const o = 1 - seg(t, h.t0, h.t0 + RB.fly); sector(h.slot); ctx.lineWidth = 3; ctx.strokeStyle = hexA(rbCol(h.i), o); ctx.stroke(); }
  // the pieces: in their slots, and on their way in
  S.slots.forEach((it, v) => {
    if (t >= it.land) piece(at(v, mid), RB.piece * (1 + 0.2 * bump(t, it.land, 0.24)), rot(v), hexA(C.fg, going));
    else if (t >= it.t0) { const u = smooth((t - it.t0) / (it.land - it.t0)); piece(way(side(it.by), at(v, mid), u), RB.piece, rot(v) * u, hexA(C.fg, going)); }
  });
  // the threads, and the piece each has in hand
  for (const h of S.th) {
    const p = home(h.i), s = RB.s, q = side(h.i);
    rr(ctx, p[0] - s / 2, p[1] - s / 2, s, s, s * 0.19); ctx.fillStyle = mixHex(rbCol(h.i), C.paper, 0.55 * h.dim); ctx.fill();
    if (h.st === 'take') { const u = smooth((t - h.t0) / RB.fly); piece(way(at(h.slot, mid), q, u), RB.piece, rot(h.slot) * (1 - u), C.fg); }   // fetched from its slot
    else if (h.st === 'make') piece(q, RB.piece * backOut((t - h.t0) / RB.make), 0, hexA(C.fg, going));   // being made
    else if (h.st === 'work') { const g = clamp((t - h.t0) / RB.work, 0, 1), e = smooth(g); piece([lerp(q[0], p[0], e), lerp(q[1], p[1], e)], RB.piece * (1 - 0.55 * e), 0, mixHex(C.fg, C.amber, e, (1 - seg(g, 0.7, 1)) * going)); }   // worked off
    else if (h.st === 'visit') { const g = clamp((t - h.t0) / RB.visit, 0, 1); piece(q, RB.piece * (1 + 0.1 * Math.sin(g * Math.PI * 3)), 0, mixHex(C.fg, rbCol(h.i), smooth(g), 1 - seg(g, 0.85, 1))); }   // the node it is visiting
  }
  // the two atomics: the marks
  const mark = (v, inside, text, last) => {
    const th = ang(v), ux = Math.cos(th), uy = Math.sin(th), d = inside ? -1 : 1, edge = inside ? RB.ri : RB.ro, tip = edge + d * 10, base = edge + d * 44, hw = 17, fl = flash(t, last, 0.5);
    ctx.save(); if (fl > 0.01) { ctx.shadowColor = hexA(C.accent, 0.95 * fl); ctx.shadowBlur = 26 * fl; }
    ctx.beginPath(); ctx.moveTo(cx + ux * tip, cy + uy * tip); ctx.lineTo(cx + ux * base - uy * hw, cy + uy * base + ux * hw); ctx.lineTo(cx + ux * base + uy * hw, cy + uy * base - ux * hw); ctx.closePath(); ctx.fillStyle = C.accent; ctx.fill(); ctx.restore();
    const far = base + d * (22 + (inside ? 22 : 30) * Math.abs(ux)); wText(ctx, text, cx + ux * far, cy + uy * far, { px: 24, family: MONO, color: C.accent, align: 'center', weight: 600 });
  };
  mark(S.wrv, false, 'write', S.wrAt); mark(S.rdv, true, 'read', S.rdAt);
  if (words > 0.003) { wText(ctx, 'producers', cx - RB.out, cy - RB.dy - RB.s / 2 - 40, { px: 26, color: C.fg2, align: 'center', a: words }); wText(ctx, 'consumers', cx + RB.out, cy - RB.dy - RB.s / 2 - 40, { px: 26, color: C.fg2, align: 'center', a: words }); }
  ctx.restore();
}
// The BVH's tree (72c). A node: not reached yet, faint; in the ring, outlined, with a piece on it; being visited, in
// its thread's colour; visited, light. An inner node is a box, a leaf a triangle.
function bvhPos(i) { const L = Math.floor(Math.log2(i + 1)), k = i - ((1 << L) - 1), span = (BV.x1 - BV.x0) / (1 << L); return [BV.x0 + (k + 0.5) * span, BV.lv[L]]; }
function drawBvh(ctx, a) {
  const S = RBS, Bv = S && S.bvh, t = S ? S.t : 0, off = Bv && Bv.done >= 0 ? seg(t, Bv.done + 1.5, Bv.done + 2.0) : 0;   // off: all visited, it goes back to not reached, to start over
  const half = (i) => (i < 7 ? BV.box[1] / 2 : BV.leaf * 0.5);
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) for (const c of [2 * i + 1, 2 * i + 2]) {
    const [x, y] = bvhPos(i), [x2, y2] = bvhPos(c), on = Bv && Bv.st[c] > 0 ? 1 - off : 0;
    ctx.strokeStyle = mixHex(C.line2, C.fg2, 0.7 * on); ctx.lineWidth = 2 + on; ctx.beginPath(); ctx.moveTo(x, y + half(i)); ctx.lineTo(x2, y2 - half(c) + (c >= 7 ? 6 : 0)); ctx.stroke();
  }
  for (let i = 0; i < 15; i++) {
    const [x, y] = bvhPos(i), st = Bv ? Bv.st[i] : 0, since = Bv ? t - Bv.at[i] : 9, leaf = i >= 7, colBy = Bv && Bv.by[i] >= 0 ? rbCol(Bv.by[i]) : C.fg, k = 1 + 0.16 * bump(since, 0, 0.28) * (st > 0 ? 1 : 0);
    const shape = () => { if (leaf) { const s = BV.leaf * k; ctx.beginPath(); ctx.moveTo(x, y - s * 0.5); ctx.lineTo(x + s * 0.56, y + s * 0.46); ctx.lineTo(x - s * 0.56, y + s * 0.46); ctx.closePath(); } else rr(ctx, x - (BV.box[0] * k) / 2, y - (BV.box[1] * k) / 2, BV.box[0] * k, BV.box[1] * k, 12); };
    const live = 1 - off, fill = st === 2 ? mixHex(C.panel, colBy, 0.85 * live) : st === 3 ? mixHex(C.panel, C.fg, 0.3 * live) : C.panel, edge = st === 2 ? mixHex(C.line2, colBy, live) : st === 3 ? mixHex(C.line2, C.fg2, live) : st === 1 ? mixHex(C.line2, C.fg, live) : C.line2;
    ctx.save(); if (st === 2 && live > 0.01) { ctx.shadowColor = hexA(colBy, 0.8 * live); ctx.shadowBlur = 22; }
    shape(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
    shape(); ctx.lineWidth = st === 0 ? 2 : 3; ctx.strokeStyle = edge; ctx.stroke();
    if (st === 1 && since >= 0) { const s = 20 * backOut(clamp(since / 0.25, 0, 1)) * live; rr(ctx, x - s / 2, y + (leaf ? 6 : 0) - s / 2, s, s, s * 0.19); ctx.fillStyle = C.fg; ctx.fill(); }   // in the ring: a piece stands for it there
  }
  ctx.restore();
}

function g3Restart(key) { if (key === 'ring') rbReset(); else rbToBvh(); }
function drawAtomics(ctx) {
  [PS.g3a, PS.g3b].forEach((v, i) => {
    const a = clamp(v, 0, 1); if (a <= 0.003) return;
    const r = A3.at[i];
    if (PS.outro < 0.99) { if (i === 0) drawRingBuffer(ctx, r, a); else drawBvh(ctx, a); }
    wText(ctx, A3.names[i], r[0] + r[2] / 2, A3.capY, { px: 28, family: SANS, color: C.fg2, a, align: 'center' });
  });
}
