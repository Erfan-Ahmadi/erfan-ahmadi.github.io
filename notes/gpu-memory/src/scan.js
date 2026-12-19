// ---------- the chained scan: two blocks scan their own numbers, then the next one waits for the one before ----------
// Drawn in a 600 x 470 box. Top: the numbers, in two blocks, and under them each block's own running sums, both
// blocks at the same time (the first is the slower one). Below, the second pass: the first block's sums are final,
// and it writes its total into one cell of memory at the bottom; the next block reads that cell again and again
// until the total is there, then adds it to each of its own sums. Like the transparency scene, a function of time.
const SCAN = { w: 600, h: 470, T: 9.8, cw: 60, ch: 56, x0: 38, gap: 44, yA: 62, yB: 150, yC: 272, sx: 300, sy: 392, sw: 78, sh: 60,
  vals: [[2, 1, 3, 1], [2, 2, 1, 3]], cols: [C.teal, C.lav], tab: [278, 252, 38, 40] };
// The clock: when the scans start and how long a step takes in each block; the first block's sums drop and its
// total is written; the second block's reads (the last one finds the total); its additions; the hold and the fade.
const ST = { s0: 0.5, step: [0.8, 0.42], drop0: 3.9, dropGap: 0.12, pub0: 4.6, pub1: 5.1, polls: [2.5, 3.2, 3.9, 4.6, 5.3], pollD: 0.5, add0: 5.8, addGap: 0.3, hold1: 8.6, out1: 9.3 };
const SCAN_LOC = SCAN.vals.map((v) => { let s = 0; return v.map((x) => (s += x)); });
const SCAN_TOTAL = SCAN_LOC[0][3];
const scanX = (b, j) => SCAN.x0 + b * (4 * SCAN.cw + SCAN.gap) + j * SCAN.cw + SCAN.cw / 2;
const SCAN_MEM = [SCAN.sx - SCAN.sw / 2, SCAN.sy - SCAN.sh / 2, SCAN.sw, SCAN.sh];   // the cell both blocks touch, in the box
function scanState(time) {
  const T = SCAN.T, t = ((time % T) + T) % T, S = { t, time, out: 1 - seg(t, ST.hold1, ST.out1), rd: 0, wr: flash(t, ST.pub1, 0.6) };
  S.loc = [0, 1].map((b) => [0, 1, 2, 3].map((j) => t - (ST.s0 + j * ST.step[b])));   // seconds since each running sum landed
  S.drop = [0, 1, 2, 3].map((j) => t - (ST.drop0 + j * ST.dropGap));
  S.add = [0, 1, 2, 3].map((j) => t - (ST.add0 + j * ST.addGap));
  S.pub = clamp((t - ST.pub0) / (ST.pub1 - ST.pub0), 0, 1); S.has = t >= ST.pub1 ? 1 : 0;
  for (const p of ST.polls) S.rd = Math.max(S.rd, flash(t, p + ST.pollD / 2, 0.45));
  const done1 = ST.s0 + 3 * ST.step[1] + 0.3;   // the second block has its own sums: from here it waits
  S.wait = seg(t, done1, done1 + 0.25) * (1 - seg(t, ST.add0 - 0.25, ST.add0));
  return S;
}
function scanNum(ctx, x, y, text, { a = 1, k = 1, lit = 0, litCol = C.accent, ghost = false } = {}) {
  if (a <= 0.003 || k <= 0) return;
  const w = (SCAN.cw - 8) * k, h = (SCAN.ch - 8) * k;
  rr(ctx, x - w / 2, y - h / 2, w, h, 9);
  ctx.fillStyle = mixHex(C.paper, litCol, 0.3 * lit, a * (ghost ? 0.85 : 1)); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = mixHex(C.line2, litCol, lit, a); ctx.stroke();
  font(ctx, 26 * k, 600, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(C.fg, a); ctx.fillText(String(text), x, y + 1.5);
}
function scanSlot(ctx, x, y) {
  rr(ctx, x - (SCAN.cw - 8) / 2, y - (SCAN.ch - 8) / 2, SCAN.cw - 8, SCAN.ch - 8, 9);
  ctx.setLineDash([5, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.muted, 0.42); ctx.stroke(); ctx.setLineDash([]);
}
function scanTag(ctx, x, y, text, col, a) {
  if (a <= 0.003) return;
  rr(ctx, x - 17, y - 13, 34, 26, 8); ctx.fillStyle = hexA(col, a); ctx.fill();
  font(ctx, 17, 600, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(C.bg, a); ctx.fillText(text, x, y + 1);
}
function scanDrawRows(ctx, S) {
  const o = S.out, { cw, ch, yA, yB, yC } = SCAN, t = S.t;
  // the blocks: each one's own numbers and sums, and under them its part of the second pass
  for (let b = 0; b < 2; b++) {
    const x = scanX(b, 0) - cw / 2 - 10, col = SCAN.cols[b];
    for (const [y, h] of [[yA - ch / 2 - 12, yB - yA + ch + 24], [yC - ch / 2 - 10, ch + 20]]) {
      rr(ctx, x, y, 4 * cw + 20, h, 14); ctx.fillStyle = hexA(col, 0.07); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(col, 0.55); ctx.stroke();
    }
  }
  for (let b = 0; b < 2; b++) for (let j = 0; j < 4; j++) {
    const x = scanX(b, j), u = S.loc[b][j], col = SCAN.cols[b];
    scanNum(ctx, x, yA, SCAN.vals[b][j], { lit: flash(u, 0, 0.55) * o, litCol: col });
    scanSlot(ctx, x, yB); scanSlot(ctx, x, yC);
    if (u >= 0) {
      // the running sum: the number above, and the sum before it
      const f = flash(u, 0, 0.6) * o;
      if (f > 0.003) {
        ctx.strokeStyle = hexA(col, f); ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, yA + ch / 2 - 2); ctx.lineTo(x, yB - ch / 2 + 2);
        if (j) { ctx.moveTo(x - cw + 6, yB - ch / 2 + 1); ctx.quadraticCurveTo(x - cw / 2, yB - ch / 2 - 22, x - 6, yB - ch / 2 + 1); }
        ctx.stroke();
      }
      scanNum(ctx, x, yB, SCAN_LOC[b][j], { a: o, k: backOut(clamp(u / 0.22, 0, 1)), lit: f, litCol: col });
    }
    // the second pass: the first block's sums come down as they are; the next block's come down with the total added
    const v = b ? S.add[j] : S.drop[j];
    if (v > -0.3 && v < 0) scanNum(ctx, x, lerp(yB, yC, smooth((v + 0.3) / 0.3)), SCAN_LOC[b][j], { a: 0.75 * o, ghost: true });
    if (v >= 0) scanNum(ctx, x, yC, SCAN_LOC[b][j] + (b ? SCAN_TOTAL : 0), { a: o, k: backOut(clamp(v / 0.22, 0, 1)), lit: (b ? flash(v, 0, 0.8) : flash(v, 0, 0.45)) * o, litCol: b ? C.accent : col });
  }
  // the next block, waiting
  if (S.wait > 0.003) {
    const x = (scanX(1, 1) + scanX(1, 2)) / 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + (i - 1) * 24, yC, 5.5, 0, TAU); ctx.fillStyle = hexA(SCAN.cols[1], S.wait * (0.25 + 0.75 * Math.max(0, Math.sin(TAU * (S.time * 1.3 - i * 0.2))))); ctx.fill(); }
  }
  // the first block writes its total: down from its last sum and into the cell
  const [mx, my, mw] = SCAN_MEM, bx = scanX(0, 3), by = yC + ch / 2 + 10, cy = SCAN.sy;
  ctx.setLineDash([4, 6]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.muted, 0.6); ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, cy); ctx.lineTo(mx, cy); ctx.stroke();
  // the next block reads it: down from its side to the cell, and back
  const tab = SCAN.tab, tx = tab[0] + tab[2] / 2, ty0 = tab[1] + tab[3], ty1 = my;
  ctx.beginPath(); ctx.moveTo(tx, ty0); ctx.lineTo(tx, ty1); ctx.stroke(); ctx.setLineDash([]);
  const reading = ST.polls.some((p) => t >= p && t < p + ST.pollD) ? 1 : 0;
  rr(ctx, tab[0], tab[1], tab[2], tab[3], 9); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(SCAN.cols[1], 0.55 + 0.45 * reading); ctx.stroke();
  const plus = seg(t, ST.add0 - 0.12, ST.add0 + 0.1) * o;
  if (plus > 0.003) { font(ctx, 18, 600, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(C.accent, plus); ctx.fillText('+' + SCAN_TOTAL, tx, tab[1] + tab[3] / 2 + 1); }
  if (S.pub > 0 && S.pub < 1) {
    const d1 = cy - by, d2 = mx - bx + 16, d = smooth(S.pub) * (d1 + d2);
    scanTag(ctx, d < d1 ? bx : bx + (d - d1), d < d1 ? by + d : cy, String(SCAN_TOTAL), SCAN.cols[0], 1);
  }
  ST.polls.forEach((p, i) => {
    const u = (t - p) / ST.pollD; if (u < 0 || u >= 1) return;
    const ok = i === ST.polls.length - 1;
    if (u < 0.5) { ctx.beginPath(); ctx.arc(tx, lerp(ty0, ty1, smooth(u / 0.5)), 5.5, 0, TAU); ctx.fillStyle = SCAN.cols[1]; ctx.fill(); }
    else {
      const y = lerp(ty1, ty0, smooth((u - 0.5) / 0.5));
      if (ok) scanTag(ctx, tx, y, String(SCAN_TOTAL), C.accent, 1);
      else { ctx.beginPath(); ctx.arc(tx, y, 6, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = C.muted; ctx.stroke(); }
    }
  });
}
// The one cell of memory the two blocks share.
function scanDrawMem(ctx, S) {
  const { sx, sy, sw, sh } = SCAN, has = S.has * S.out;
  drawCell(ctx, sx, sy, sw, sh, { lit: S.wr });
  if (S.rd > 0.003) { ctx.fillStyle = hexA(C.fg, 0.17 * S.rd); ctx.fillRect(sx - sw / 2, sy - sh / 2, sw, sh); }
  if (has < 0.997) { ctx.beginPath(); ctx.arc(sx, sy, 4, 0, TAU); ctx.fillStyle = hexA(C.muted, 0.55 * (1 - has)); ctx.fill(); }
  if (has > 0.003) {
    const k = backOut(clamp((S.t - ST.pub1) / 0.25, 0, 1));
    font(ctx, 28 * k, 600, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(C.fg, has); ctx.fillText(String(SCAN_TOTAL), sx, sy + 1.5);
  }
}
// dim: how far everything but the shared cell steps back (beat 3b on).
function drawScan(ctx, time, { dim = 0 } = {}) {
  const S = scanState(time);
  scanDrawRows(ctx, S);
  if (dim > 0.003) { ctx.fillStyle = hexA(C.paper, 0.3 * dim); ctx.fillRect(-40, -40, SCAN.w + 80, SCAN.h + 80); }
  scanDrawMem(ctx, S);
  return S;
}
