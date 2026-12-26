// ---------- "atomics to communicate data": the two animations, on the stage (script beats 72b, 72c) ----------
// Erfan, 26 Dec: "this behaviour is of particular interest in scenarios when we use atomic to communicate data (write
// somewhere 'atomics to communicate data', like when traversing a BVH via a ring buffer or spatially hashing and
// caching the radiance for path tracing (both should come in and we could see them next to each other with Ordering
// and atomics to communicate data is written above them) ... (generate 3d animations for both, you can use the
// radiance cache thing from [his artifact 'GPU atomics as messengers', #radiance], but I don't like the ring buffer
// thing here)".
// Then: "for the last examples about ordering. make it generic producer consumer ring buffer thing and on the right
// show the bvh traversal".
// Then, of the ring buffer in 3D: "IDK why the ringbuffer is in 3d, it's confusing make it in 2d".
// The two stand side by side under the header, each with its name under it. The left one is drawn here, flat, on the
// stage itself. The right one is g3.js (three.js, drawn off the stage and put on it as a picture); where there is no
// WebGL a frame says so.
const A3 = {
  at: [[70, 236, 860, 610], [990, 236, 860, 610]], capY: 892, keys: ['ring', 'bvh'],
  names: ['Producers and consumers on a ring buffer', 'Traversing a BVH via a ring buffer'],
};

// ---------- producers and consumers on a ring buffer, flat (beat 72b) ----------
// The way the rest of the video is drawn. The buffer is a ring of twelve memory cells, and it does not move. A thread
// is a square in its colour, as on the threads' cards: two producers in blue on the left, two consumers in amber on
// the right. The two atomics are the two mint marks: `write` outside the ring and `read` inside it, each pointing at
// its next slot, and both only ever go one way round.
// A producer makes a piece of work beside it and takes the slot the write mark points at (the mark hops on: that is
// the atomic); the slot is outlined in its colour until the piece is in it. A consumer takes the slot the read mark
// points at, once a piece is in it (that mark hops on); the piece comes out to it and it works the piece off.
// Producers wait, paler, while the ring is as full as it may get; consumers while there is nothing to take.
const RB = {
  n: 12, ri: 138, ro: 218,             // the ring: slots, inner and outer radius
  out: 372, dy: 176, s: 72,            // the threads: how far left and right of the ring's middle, how far above and below it (clear of the band where the write mark's word passes); a square's size
  piece: 40, cap: 9, hi: 7, lo: 2,     // a piece of work's size; producers wait once `cap` are in the ring; they go slow once `hi` are in it, until only `lo` are left
  make: 0.42, fly: 0.48, work: 1.15,   // seconds: making a piece; a piece's way into or out of its slot; working one off
};
let RBS = null;
function rbReset() {
  RBS = { t: 0, last: null, rnd: mulberry(23), wr: 0, rd: 0, wrv: 0, rdv: 0, wrAt: -9, rdAt: -9, slow: false, slots: new Map(),
    th: [0, 1, 2, 3].map((i) => ({ i, st: 'rest', t0: 0, until: i < 2 ? 0.2 + 0.45 * i : 0.8 + 0.5 * (i - 2), dim: 0, slot: 0 })) };
}
function rbStep(dt) {
  const S = RBS; S.t += dt; const t = S.t, R = (a, b) => a + (b - a) * S.rnd(), held = S.wr - S.rd;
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
    h.dim += ((h.st === 'rest' && t >= h.until + 0.25 ? 1 : 0) - h.dim) * (1 - Math.exp(-dt * 7));
  }
}
function drawRingBuffer(ctx, r, a) {
  if (!RBS) rbReset();
  const S = RBS, now = TIME, dt = S.last === null ? 0 : clamp(now - S.last, 0, 0.05); S.last = now; if (dt > 0) rbStep(dt);
  const t = S.t, n = RB.n, step = TAU / n, cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2 + 4, mid = (RB.ri + RB.ro) / 2;
  const ang = (v) => -Math.PI / 2 + (v + 0.5) * step, at = (v, rad) => [cx + Math.cos(ang(v)) * rad, cy + Math.sin(ang(v)) * rad];
  const rot = (v) => { let q = ((v + 0.5) * step) % (Math.PI / 2); if (q > Math.PI / 4) q -= Math.PI / 2; return q; };   // a square has four sides: the least turn that sets it square in its slot
  const home = (i) => [cx + (i < 2 ? -RB.out : RB.out), cy + (i % 2 ? RB.dy : -RB.dy)], side = (i) => { const h = home(i); return [h[0] + (i < 2 ? 1 : -1) * (RB.s / 2 + 32), h[1]]; };
  const col = (i) => (i < 2 ? C.blue : C.amber), k = 1 - Math.exp(-dt * 14); S.wrv += (S.wr - S.wrv) * k; S.rdv += (S.rd - S.rdv) * k;
  const piece = (p, size, turn, fill) => { if (size <= 0.5) return; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(turn); rr(ctx, -size / 2, -size / 2, size, size, size * 0.19); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); };
  const way = (p, q, u) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [m[0] - cx, m[1] - cy], l = Math.hypot(d[0], d[1]) || 1; return quad(p, [m[0] + (d[0] / l) * 44, m[1] + (d[1] / l) * 44], q, u); };   // a piece's way: a little bowed, away from the ring's middle
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  // the ring: memory cells, bent round
  ctx.beginPath(); ctx.arc(cx, cy, RB.ro, 0, TAU); ctx.arc(cx, cy, RB.ri, 0, TAU, true); ctx.fillStyle = C.panel; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, RB.ro, 0, TAU); ctx.moveTo(cx + RB.ri, cy); ctx.arc(cx, cy, RB.ri, 0, TAU);
  for (let i = 0; i < n; i++) { const th = -Math.PI / 2 + i * step, ux = Math.cos(th), uy = Math.sin(th); ctx.moveTo(cx + ux * RB.ri, cy + uy * RB.ri); ctx.lineTo(cx + ux * RB.ro, cy + uy * RB.ro); }
  ctx.lineWidth = 2; ctx.strokeStyle = mixHex(C.line2, C.muted, 0.4); ctx.stroke();
  // a slot that is taken and not yet written: outlined in its producer's colour
  S.slots.forEach((it, v) => {
    const o = 1 - seg(t, it.land, it.land + 0.3); if (o <= 0.003) return;
    const a0 = -Math.PI / 2 + (v % n) * step; ctx.beginPath(); ctx.arc(cx, cy, RB.ro, a0, a0 + step); ctx.arc(cx, cy, RB.ri, a0 + step, a0, true); ctx.closePath(); ctx.lineWidth = 3; ctx.strokeStyle = hexA(col(it.by), o); ctx.stroke();
  });
  for (const h of S.th) if (h.i >= 2 && h.st === 'take') {   // and a slot a consumer has just taken: in that one's colour, while the piece leaves
    const o = 1 - seg(t, h.t0, h.t0 + RB.fly), a0 = -Math.PI / 2 + (h.slot % n) * step; ctx.beginPath(); ctx.arc(cx, cy, RB.ro, a0, a0 + step); ctx.arc(cx, cy, RB.ri, a0 + step, a0, true); ctx.closePath(); ctx.lineWidth = 3; ctx.strokeStyle = hexA(col(h.i), o); ctx.stroke();
  }
  // the pieces: in their slots, and on their way in
  S.slots.forEach((it, v) => {
    if (t >= it.land) piece(at(v, mid), RB.piece * (1 + 0.2 * bump(t, it.land, 0.24)), rot(v), C.fg);
    else { const u = smooth((t - it.t0) / (it.land - it.t0)); piece(way(side(it.by), at(v, mid), u), RB.piece, rot(v) * u, C.fg); }
  });
  // the threads, the piece a producer is making, the piece a consumer has fetched
  for (const h of S.th) {
    const p = home(h.i), s = RB.s;
    rr(ctx, p[0] - s / 2, p[1] - s / 2, s, s, s * 0.19); ctx.fillStyle = mixHex(col(h.i), C.paper, 0.55 * h.dim); ctx.fill();
    if (h.i < 2 && h.st === 'make') piece(side(h.i), RB.piece * backOut((t - h.t0) / RB.make), 0, C.fg);
    if (h.i >= 2 && h.st === 'take') { const u = smooth((t - h.t0) / RB.fly); piece(way(at(h.slot, mid), side(h.i), u), RB.piece, rot(h.slot) * (1 - u), C.fg); }
    if (h.i >= 2 && h.st === 'work') { const g = clamp((t - h.t0) / RB.work, 0, 1), e = smooth(g), q = side(h.i); piece([lerp(q[0], p[0], e), lerp(q[1], p[1], e)], RB.piece * (1 - 0.55 * e), 0, mixHex(C.fg, C.amber, e, 1 - seg(g, 0.7, 1))); }
  }
  // the two atomics: the marks
  const mark = (v, inside, text, last) => {
    const th = ang(v), ux = Math.cos(th), uy = Math.sin(th), d = inside ? -1 : 1, edge = inside ? RB.ri : RB.ro, tip = edge + d * 10, base = edge + d * 44, hw = 17, fl = flash(t, last, 0.5);
    ctx.save(); if (fl > 0.01) { ctx.shadowColor = hexA(C.accent, 0.95 * fl); ctx.shadowBlur = 26 * fl; }
    ctx.beginPath(); ctx.moveTo(cx + ux * tip, cy + uy * tip); ctx.lineTo(cx + ux * base - uy * hw, cy + uy * base + ux * hw); ctx.lineTo(cx + ux * base + uy * hw, cy + uy * base - ux * hw); ctx.closePath(); ctx.fillStyle = C.accent; ctx.fill(); ctx.restore();
    const far = base + d * (22 + (inside ? 22 : 30) * Math.abs(ux)); wText(ctx, text, cx + ux * far, cy + uy * far, { px: 24, family: MONO, color: C.accent, align: 'center', weight: 600 });
  };
  mark(S.wrv, false, 'write', S.wrAt); mark(S.rdv, true, 'read', S.rdAt);
  wText(ctx, 'producers', cx - RB.out, cy - RB.dy - RB.s / 2 - 40, { px: 26, color: C.fg2, align: 'center' });
  wText(ctx, 'consumers', cx + RB.out, cy - RB.dy - RB.s / 2 - 40, { px: 26, color: C.fg2, align: 'center' });
  ctx.restore();
}

function g3Restart(key) { if (key === 'ring') rbReset(); else if (typeof G3 !== 'undefined' && G3.restart) G3.restart(key); }
function drawAtomics(ctx) {
  [PS.g3a, PS.g3b].forEach((v, i) => {
    const a = clamp(v, 0, 1); if (a <= 0.003) return;
    const r = A3.at[i];
    if (PS.outro < 0.99) {
      if (i === 0) drawRingBuffer(ctx, r, a);
      else if (!(typeof G3 !== 'undefined' && G3.draw(ctx, A3.keys[i], r, a))) {
        rr(ctx, r[0] + 40, r[1] + 40, r[2] - 80, r[3] - 80, 18); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
        wText(ctx, 'this animation needs WebGL', r[0] + r[2] / 2, r[1] + r[3] / 2, { px: 22, family: MONO, color: C.muted, a, align: 'center' });
      }
    }
    wText(ctx, A3.names[i], r[0] + r[2] / 2, A3.capY, { px: 28, family: SANS, color: C.fg2, a, align: 'center' });
  });
}
