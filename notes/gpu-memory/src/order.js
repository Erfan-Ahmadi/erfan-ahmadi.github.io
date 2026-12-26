// ---------- ordering, in detail: the code as it is written, and as it runs (script beats 71b, 71c) ----------
// Erfan, 26 Dec: "sometimes when looking at your code you assume the order your memory operations happen is the order
// in which you wrote them in the code. that's not always true..." and "the visualization is some shader pseudo code
// which viewer don't need to understand, gets numbered based on the memory operation but on the right we bring the
// gcn code or some assembly and the numbers and the orders of those memory operation being changed and swapped, the
// example I'm working on and is incoming".
// The example is his (26 Dec: "use this: five memory operations, all five still there in the assembly, in a different
// order. Nothing is removed."), and so is the right card's listing ("For the right-hand panel, in your mock's style").
// That listing is a readable rendering of the real thing, which he sent with it:
//   What runs (real AMD GPU assembly, setup lines left out)
//     global_load_dword   v0, v[2:3], off offset:4     ; 2  load  job.input
//     global_load_dword   v1, v[2:3], off offset:16    ; 4  load  job.runs
//     s_waitcnt vmcnt(1)
//     v_add_f32_e32       v0, v0, v0                   ;    x * 2
//     s_waitcnt vmcnt(0)
//     v_add_nc_u32_e32    v1, 1, v1                    ;    n + 1
//     global_store_dword  v[2:3], v4, off              ; 1  store job.status
//     global_store_dword  v[2:3], v0, off offset:8     ; 3  store job.result
//     global_store_dword  v[2:3], v1, off offset:16    ; 5  store job.runs
// "So the order goes from 1, 2, 3, 4, 5 to 2, 4, 1, 3, 5."
// A line is a list of tokens ([text, kind]; kind 'mem' is what is marked as the memory operation: the place in the
// source, the instruction in what runs), and `op`, the operation's number in the order it is written. The right
// card's lines stand in the order they run; the numbers cross over in that order.
const OPS = {
  px: 36, pitch: 68, pad: [44, 36], tag: 46, w: 700, gap: 330, top: 300, r: 24,   // a card's type, line pitch, padding, room for its name, width; the room between the two cards, their top, a number's radius
  src: { tag: 'source', lines: [   // his spacing kept: the equals signs stand under each other
    { op: 1, t: [['job.status', 'mem'], [' = ', 'punct'], ['BUSY', 'num'], [';', 'punct']] },
    { op: 2, t: [['float', 'type'], [' x    ', 'id'], ['= ', 'punct'], ['job.input', 'mem'], [';', 'punct']] },
    { op: 3, t: [['job.result', 'mem'], [' = ', 'punct'], ['x', 'id'], [' * ', 'punct'], ['2', 'num'], [';', 'punct']] },
    { op: 4, t: [['int', 'type'], [' n      ', 'id'], ['= ', 'punct'], ['job.runs', 'mem'], [';', 'punct']] },
    { op: 5, t: [['job.runs', 'mem'], ['   = ', 'punct'], ['n', 'id'], [' + ', 'punct'], ['1', 'num'], [';', 'punct']] },
  ] },
  asm: { tag: 'what runs', lines: [
    { op: 2, t: [['load', 'mem'], ['    r0', 'id'], [', [', 'punct'], ['job.input', 'id'], [']', 'punct']] },
    { op: 4, t: [['load', 'mem'], ['    r1', 'id'], [', [', 'punct'], ['job.runs', 'id'], [']', 'punct']] },
    { t: [['add', 'op'], ['     r0', 'id'], [', ', 'punct'], ['r0', 'id'], [', ', 'punct'], ['r0', 'id']] },
    { t: [['add', 'op'], ['     r1', 'id'], [', ', 'punct'], ['r1', 'id'], [', ', 'punct'], ['1', 'num']] },
    { op: 1, t: [['store', 'mem'], ['   [', 'punct'], ['job.status', 'id'], ['], ', 'punct'], ['BUSY', 'num']] },
    { op: 3, t: [['store', 'mem'], ['   [', 'punct'], ['job.result', 'id'], ['], ', 'punct'], ['r0', 'id']] },
    { op: 5, t: [['store', 'mem'], ['   [', 'punct'], ['job.runs', 'id'], ['], ', 'punct'], ['r1', 'id']] },
  ] },
};
const opsH = (n) => 2 * OPS.pad[1] + OPS.tag + (n - 1) * OPS.pitch + OPS.px;
const opsLineY = (i) => OPS.top + OPS.pad[1] + OPS.tag + i * OPS.pitch + OPS.px / 2;
// One card: its name, its lines. r: where the card is ([x, y, w, h]); x0: its left edge at its full size, which is
// where its lines stand (they are cut off at the card's edge while it is still growing out of a thread's card); a:
// how far the card is in; ca: its lines; lit(op): how far that memory operation is marked: its word goes over into
// the accent, on a patch of it.
function opsCard(ctx, r, x0, side, a, ca, lit) {
  if (a <= 0.003) return;
  const { px, pad } = OPS, col = CODE.col(), [x, y, w, h] = r;
  ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 14; rr(ctx, x, y, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, h, 18); ctx.lineWidth = 1.5; ctx.strokeStyle = C.line2; ctx.stroke();
  if (ca > 0.003) {
    ctx.save(); rr(ctx, x, y, w, h, 18); ctx.clip(); ctx.globalAlpha *= clamp(ca, 0, 1);
    wText(ctx, side.tag, x0 + pad[0], OPS.top + pad[1] + 6, { px: 20, family: MONO, color: C.muted, weight: 600 });
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    side.lines.forEach((line, i) => {
      const ty = opsLineY(i), m = line.op ? clamp(lit(line.op), 0, 1) : 0; let tx = x0 + pad[0];
      for (const [text, kind] of line.t) {
        const mem = kind === 'mem'; font(ctx, px, mem && m > 0.5 ? 700 : 500, MONO); const wd = ctx.measureText(text).width;
        if (mem && m > 0.003) { rr(ctx, tx - 7, ty - px * 0.64, wd + 14, px * 1.28, 8); ctx.fillStyle = hexA(C.accent, 0.16 * m); ctx.fill(); }
        ctx.fillStyle = mem ? mixHex(C.fg, C.accent, m) : col[kind]; ctx.fillText(text, tx, ty); tx += wd;
      }
    });
    ctx.restore();
  }
  ctx.restore();
}
// A memory operation's number: on the accent, which is the colour of memory in this video.
function opsBadge(ctx, x, y, n, a = 1, k = 1, glow = 0) {
  if (a <= 0.003) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (glow > 0.01) { ctx.shadowColor = hexA(C.accent, 0.9 * glow); ctx.shadowBlur = 24 * glow; }
  ctx.beginPath(); ctx.arc(0, 0, OPS.r, 0, TAU); ctx.fillStyle = hexA(C.accent, a); ctx.fill(); ctx.restore();
  wText(ctx, String(n), x, y + 1.5, { px: OPS.r * 1.24 * k, family: MONO, color: C.bg, a, align: 'center', weight: 700 });
}
// The two cards, by the beats' numbers: PS.src (the source's card is in, in the middle of the stage), PS.srcN (its
// memory operations are numbered, from the top), PS.asm (it has moved left and the other card is in), PS.asmN (the
// numbers cross over to that card, one by one in the order it runs them; a line stays behind each, so the lines cross
// where two operations have changed places), PS.opsA (both cards, which go when the 3D animations come).
// PS.srcMorph: "(one thread zooms in and morphs and changes code to this new thing)": the source's card does not
// come up out of nothing. It grows out of the middle thread's card of the Ordering picture, which is going at that
// moment: first only its edge, on that card's own, so that the thread's old code is still read through it; then it
// fills and grows, and the new code comes up in it. That thread's square goes along, small, into the card's corner:
// this is one thread's code.
function drawOps(ctx) {
  const p = clamp(PS.src, 0, 1), oa = clamp(PS.opsA, 0, 1); if (p <= 0.003 || oa <= 0.003) return;
  const { w, gap, r } = OPS, pa = clamp(PS.asm, 0, 1), m = smooth(pa), xl = lerp(W / 2 - w / 2, W / 2 - gap / 2 - w, m), xr = W / 2 + gap / 2 + 110 * (1 - m);
  const nS = clamp(PS.srcN, 0, 1), nA = clamp(PS.asmN, 0, 1), ran = OPS.asm.lines.filter((l) => l.op).map((l) => l.op), ops = OPS.src.lines.map((l) => l.op);
  const numbered = (op) => seg(nS, (op - 1) * 0.17, (op - 1) * 0.17 + 0.14, linear), went = (op) => { const j = ran.indexOf(op); return seg(nA, j * 0.16, j * 0.16 + 0.32, linear); };
  const from = (op) => [xl + w + 16 + r, opsLineY(OPS.src.lines.findIndex((l) => l.op === op))], to = (op) => [xr - 16 - r, opsLineY(OPS.asm.lines.findIndex((l) => l.op === op))];
  const curve = (A, B, t) => { const d = (B[0] - A[0]) / 2, q = 1 - t; return [q * q * q * A[0] + 3 * q * q * t * (A[0] + d) + 3 * q * t * t * (B[0] - d) + t * t * t * B[0], q * q * q * A[1] + 3 * q * q * t * A[1] + 3 * q * t * t * B[1] + t * t * t * B[1]]; };
  const full = [xl, OPS.top, w, opsH(OPS.src.lines.length)], hb = PS.srcMorph > 0.5 ? hubNow() : null;
  let rect = full, cardA = p, ca = 1, rise = 22 * (1 - smooth(p)), chip = null;
  if (hb) {
    const o = hb.ord, K = TH.card, g = smooth(seg(p, 0.1, 0.85, linear));
    rect = lerpRect([o.tx + o.k * (K.cx - K.w / 2), o.ty + o.k * K.top, o.k * K.w, o.k * (K.h + 68)], full, g); cardA = seg(p, 0.02, 0.1); ca = seg(p, 0.46, 0.86); rise = 0;
    chip = lerpRect([o.tx + o.k * K.cx, o.ty + o.k * (K.top + 58), o.k * 64, 0], [rect[0] + rect[2] - 54, rect[1] + 50, 30, 0], g);
  }
  ctx.save(); ctx.globalAlpha *= oa; ctx.translate(0, rise);
  if (hb) {   // first the edge alone, then the card's own ground under it
    rr(ctx, rect[0], rect[1], rect[2], rect[3], 18); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, cardA); ctx.stroke();
    opsCard(ctx, rect, xl, OPS.src, seg(p, 0.22, 0.5), ca, (op) => numbered(op));
    const [cx, cy, cs] = chip; rr(ctx, cx - cs / 2, cy - cs / 2, cs, cs, cs * 0.22); ctx.fillStyle = hexA(OIT.cols[TQ.cols[TH.band[2]]], seg(p, 0.1, 0.4)); ctx.fill();
  } else opsCard(ctx, rect, xl, OPS.src, cardA, ca, (op) => numbered(op));
  opsCard(ctx, [xr, OPS.top, w, opsH(OPS.asm.lines.length)], xr, OPS.asm, pa, 1, (op) => seg(went(op), 0.92, 1));
  ctx.lineCap = 'round';
  ops.forEach((op) => {   // the lines behind the numbers that have crossed, or are crossing
    const u = went(op); if (u <= 0) return;
    const A = from(op), B = to(op), e = smooth(u), on = u < 1 ? 1 : 0;
    ctx.strokeStyle = hexA(C.accent, lerp(0.6, 0.95, on)); ctx.lineWidth = lerp(3, 4, on); ctx.beginPath(); ctx.moveTo(A[0], A[1]);
    for (let n = 1; n <= 28; n++) { const q = curve(A, B, (e * n) / 28); ctx.lineTo(q[0], q[1]); }
    ctx.stroke();
  });
  ops.forEach((op) => {
    const a = numbered(op), u = went(op), A = from(op);
    opsBadge(ctx, A[0], A[1], op, a * p, 0.55 + 0.45 * backOut(a), bump(a, 0.02, 0.96) * (1 - a));
    if (u > 0) { const q = u < 1 ? curve(A, to(op), smooth(u)) : to(op); opsBadge(ctx, q[0], q[1], op, 1, 1 + 0.16 * bump(u, 0.86, 0.14), u < 1 ? 0.8 : 0); }
  });
  ctx.restore();
}
