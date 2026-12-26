// ---------- ordering, in detail: the code as it is written, and as it runs (script beats 71b, 71c) ----------
// Erfan, 26 Dec: "sometimes when looking at your code you assume the order your memory operations happen is the order
// in which you wrote them in the code. that's not always true..." and "the visualization is some shader pseudo code
// which viewer don't need to understand, gets numbered based on the memory operation but on the right we bring the
// gcn code or some assembly and the numbers and the orders of those memory operation being changed and swapped, the
// example I'm working on and is incoming".
// Until his example is here, both cards hold a STAND-IN of Claude's, there to see the animation with: five loads and
// stores of four pointers, and a made-up assembly (no real instruction set, no real compiler's output) that does them
// in another order with the same result for this thread, as long as the four pointers are different places. To put
// his example in: the lines below, a list of tokens each ([text, kind]; kind 'mem' is the word that is the memory
// operation), and `op`, the operation's number in the order it is written. The right card's lines stand in the order
// they run; the numbers cross over in that order.
const OPS = {
  px: 36, pitch: 68, pad: [44, 36], tag: 46, w: 700, gap: 330, top: 320, r: 24,   // a card's type, line pitch, padding, room for its name, width; the room between the two cards, their top, a number's radius
  src: { tag: 'shader', lines: [
    { op: 1, t: [['uint', 'type'], [' a = ', 'id'], ['load', 'mem'], ['(', 'punct'], ['ptrA', 'id'], [');', 'punct']] },
    { op: 2, t: [['uint', 'type'], [' b = ', 'id'], ['load', 'mem'], ['(', 'punct'], ['ptrB', 'id'], [');', 'punct']] },
    { op: 3, t: [['store', 'mem'], ['(', 'punct'], ['ptrC', 'id'], [', ', 'punct'], ['a + b', 'id'], [');', 'punct']] },
    { op: 4, t: [['uint', 'type'], [' d = ', 'id'], ['load', 'mem'], ['(', 'punct'], ['ptrD', 'id'], [');', 'punct']] },
    { op: 5, t: [['store', 'mem'], ['(', 'punct'], ['ptrA', 'id'], [', ', 'punct'], ['d', 'id'], [');', 'punct']] },
  ] },
  asm: { tag: 'what runs', lines: [
    { op: 1, t: [['load', 'mem'], ['   r0', 'id'], [', [', 'punct'], ['ptrA', 'id'], [']', 'punct']] },
    { op: 4, t: [['load', 'mem'], ['   r3', 'id'], [', [', 'punct'], ['ptrD', 'id'], [']', 'punct']] },
    { op: 2, t: [['load', 'mem'], ['   r1', 'id'], [', [', 'punct'], ['ptrB', 'id'], [']', 'punct']] },
    { op: 5, t: [['store', 'mem'], ['  [', 'punct'], ['ptrA', 'id'], ['], ', 'punct'], ['r3', 'id']] },
    { t: [['add', 'op'], ['    r2', 'id'], [', ', 'punct'], ['r0', 'id'], [', ', 'punct'], ['r1', 'id']] },
    { op: 3, t: [['store', 'mem'], ['  [', 'punct'], ['ptrC', 'id'], ['], ', 'punct'], ['r2', 'id']] },
  ] },
};
const opsH = (n) => 2 * OPS.pad[1] + OPS.tag + (n - 1) * OPS.pitch + OPS.px;
const opsLineY = (i) => OPS.top + OPS.pad[1] + OPS.tag + i * OPS.pitch + OPS.px / 2;
// One card, its left edge at x: its name, its lines. a: how far it is in; lit(op): how far that memory operation is
// marked: its word goes over into the accent, on a patch of it.
function opsCard(ctx, x, side, a, lit) {
  if (a <= 0.003) return;
  const { px, pad, w } = OPS, h = opsH(side.lines.length), y = OPS.top, col = CODE.col();
  ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 14; rr(ctx, x, y, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, h, 18); ctx.lineWidth = 1.5; ctx.strokeStyle = C.line2; ctx.stroke();
  wText(ctx, side.tag, x + pad[0], y + pad[1] + 6, { px: 20, family: MONO, color: C.muted, weight: 600 });
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  side.lines.forEach((line, i) => {
    const ty = opsLineY(i), m = line.op ? clamp(lit(line.op), 0, 1) : 0; let tx = x + pad[0];
    for (const [text, kind] of line.t) {
      const mem = kind === 'mem'; font(ctx, px, mem && m > 0.5 ? 700 : 500, MONO); const wd = ctx.measureText(text).width;
      if (mem && m > 0.003) { rr(ctx, tx - 7, ty - px * 0.64, wd + 14, px * 1.28, 8); ctx.fillStyle = hexA(C.accent, 0.16 * m); ctx.fill(); }
      ctx.fillStyle = mem ? mixHex(C.fg, C.accent, m) : col[kind]; ctx.fillText(text, tx, ty); tx += wd;
    }
  });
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
// The two cards, by the beats' numbers: PS.src (the shader's card is in, in the middle of the stage), PS.srcN (its
// memory operations are numbered, from the top), PS.asm (it has moved left and the other card is in), PS.asmN (the
// numbers cross over to that card, one by one in the order it runs them; a line stays behind each, so the lines cross
// where two operations have changed places).
function drawOps(ctx) {
  const p = clamp(PS.src, 0, 1); if (p <= 0.003) return;
  const { w, gap, r } = OPS, pa = clamp(PS.asm, 0, 1), m = smooth(pa), xl = lerp(W / 2 - w / 2, W / 2 - gap / 2 - w, m), xr = W / 2 + gap / 2 + 110 * (1 - m);
  const nS = clamp(PS.srcN, 0, 1), nA = clamp(PS.asmN, 0, 1), ran = OPS.asm.lines.filter((l) => l.op).map((l) => l.op), ops = OPS.src.lines.map((l) => l.op);
  const numbered = (op) => seg(nS, (op - 1) * 0.17, (op - 1) * 0.17 + 0.14, linear), went = (op) => { const j = ran.indexOf(op); return seg(nA, j * 0.16, j * 0.16 + 0.32, linear); };
  const from = (op) => [xl + w + 16 + r, opsLineY(OPS.src.lines.findIndex((l) => l.op === op))], to = (op) => [xr - 16 - r, opsLineY(OPS.asm.lines.findIndex((l) => l.op === op))];
  const curve = (A, B, t) => { const d = (B[0] - A[0]) / 2, q = 1 - t; return [q * q * q * A[0] + 3 * q * q * t * (A[0] + d) + 3 * q * t * t * (B[0] - d) + t * t * t * B[0], q * q * q * A[1] + 3 * q * q * t * A[1] + 3 * q * t * t * B[1] + t * t * t * B[1]]; };
  ctx.save(); ctx.translate(0, 22 * (1 - smooth(p)));
  opsCard(ctx, xl, OPS.src, p, (op) => numbered(op));
  opsCard(ctx, xr, OPS.asm, pa, (op) => seg(went(op), 0.92, 1));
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
