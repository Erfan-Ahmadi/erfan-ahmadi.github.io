// ---------- the chained scan: two blocks scan their own numbers, then the next one waits for the one before ----------
// Drawn in a 600-wide box. Top: the numbers, in two blocks, and each block's own scan of them, both blocks at the same
// time (the first is the slower one): as a scan network ('net'), round after round, every number adding the one 1 and
// then 2 places before it, the links of a round coming in together; or as one running sum after another ('serial').
// Below, the second pass: the first block's sums are final, and it writes its total into one cell of memory at the
// bottom; the next block reads that cell again and again until the total is there, then adds it to each of its own
// sums. Like the transparency scene, a function of time and its settings.
const SCAN = { w: 600, cw: 60, ch: 56, x0: 38, gap: 44, sx: 300, sw: 78, sh: 60, vals: [[2, 1, 3, 1], [2, 2, 1, 3]], cols: [C.teal, C.lav] };
const SCAN_GEO = {   // the box's height and its rows: the numbers, the network's middle round, the blocks' own sums, the second pass, the shared cell
  net: { h: 520, yA: 56, y1: 140, yB: 224, yC: 344, sy: 462 },
  serial: { h: 470, yA: 62, yB: 150, yC: 272, sy: 392 },
};
const SCAN_CFG = () => ({ mode: 'net' });
// every round of the network: the numbers, then after adding the one 1 place before, then 2 places before
function netRows(xs) { const rows = [xs.slice()]; let y = xs.slice(); for (let d = 1; d < xs.length; d *= 2) { y = y.map((v, i) => (i >= d ? v + y[i - d] : v)); rows.push(y.slice()); } return rows; }
const SCAN_NET = SCAN.vals.map(netRows);
const SCAN_LOC = SCAN.vals.map((v) => { let s = 0; return v.map((x) => (s += x)); });
const SCAN_TOTAL = SCAN_LOC[0][3];
const scanX = (b, j) => SCAN.x0 + b * (4 * SCAN.cw + SCAN.gap) + j * SCAN.cw + SCAN.cw / 2;
const scanGeo = (cfg) => SCAN_GEO[cfg.mode] || SCAN_GEO.net;
const scanMem = (cfg) => [SCAN.sx - SCAN.sw / 2, scanGeo(cfg).sy - SCAN.sh / 2, SCAN.sw, SCAN.sh];   // the cell both blocks touch, in the box
// The clock of a cycle: when each block has its own sums; the first block's sums drop and its total is written; the
// next block's reads, from when it is done until it finds the total; its additions; the hold and the fade.
function scanPlan(cfg) {
  const P = { net: cfg.mode !== 'serial', s0: 0.5 };
  if (P.net) { P.round = [1.05, 0.55]; P.done = [0, 1].map((b) => P.s0 + 2 * P.round[b]); }
  else { P.step = [0.8, 0.42]; P.done = [0, 1].map((b) => P.s0 + 3 * P.step[b] + 0.3); }
  P.drop0 = P.done[0] + 0.3; P.dropGap = 0.12; P.pub0 = P.drop0 + 0.7; P.pub1 = P.pub0 + 0.5;
  P.pollD = 0.5; P.polls = [];
  for (let p = P.done[1] + 0.25; ; p += 0.7) { P.polls.push(p); if (p + P.pollD / 2 >= P.pub1) break; }   // the last read finds it
  P.add0 = P.polls[P.polls.length - 1] + P.pollD + 0.2; P.addGap = 0.3;
  P.hold1 = P.add0 + 3 * P.addGap + 2.0; P.out1 = P.hold1 + 0.7; P.T = P.out1 + 0.5;
  return P;
}
// The moments ← and → step between on the bench: each round (or sum) landed, the drop, the total written, each read, the adds.
function scanMoments(cfg) {
  const P = scanPlan(cfg), m = [0];
  if (P.net) for (let r = 1; r <= 2; r++) for (let b = 1; b >= 0; b--) m.push(P.s0 + (r - 1) * P.round[b] + 0.55);
  else for (let j = 0; j < 4; j++) for (let b = 0; b < 2; b++) m.push(P.s0 + j * P.step[b] + 0.25);
  m.push(P.drop0 + 3 * P.dropGap + 0.3, P.pub1 + 0.1, ...P.polls.map((p) => p + P.pollD), P.add0 + 3 * P.addGap + 0.4);
  return [...new Set(m.map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b);
}
function scanState(time, cfg) {
  const P = scanPlan(cfg), T = P.T, t = ((time % T) + T) % T, S = { t, time, P, out: 1 - seg(t, P.hold1, P.out1), rd: 0, wr: flash(t, P.pub1, 0.6) };
  if (P.net) S.rnd = [0, 1].map((b) => [1, 2].map((r) => t - (P.s0 + (r - 1) * P.round[b])));   // seconds since each round began
  else S.loc = [0, 1].map((b) => [0, 1, 2, 3].map((j) => t - (P.s0 + j * P.step[b])));          // seconds since each running sum landed
  S.drop = [0, 1, 2, 3].map((j) => t - (P.drop0 + j * P.dropGap));
  S.add = [0, 1, 2, 3].map((j) => t - (P.add0 + j * P.addGap));
  S.pub = clamp((t - P.pub0) / (P.pub1 - P.pub0), 0, 1); S.has = t >= P.pub1 ? 1 : 0;
  for (const p of P.polls) S.rd = Math.max(S.rd, flash(t, p + P.pollD / 2, 0.45));
  S.wait = seg(t, P.done[1], P.done[1] + 0.25) * (1 - seg(t, P.add0 - 0.25, P.add0));   // the next block, waiting
  return S;
}
function scanNum(ctx, x, y, text, { a = 1, k = 1, lit = 0, litCol = C.accent, ghost = false } = {}) {
  if (a <= 0.003 || k <= 0) return;
  const w = (SCAN.cw - 8) * k, h = (SCAN.ch - 8) * k;
  rr(ctx, x - w / 2, y - h / 2, w, h, 9 * k);
  ctx.fillStyle = mixHex(C.paper, litCol, 0.3 * lit, a * (ghost ? 0.85 : 1)); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = mixHex(C.line2, litCol, lit, a); ctx.stroke();
  font(ctx, 26 * k, 600, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(C.fg, a); ctx.fillText(String(text), x, y + 1.5 * k);
}
function scanSlot(ctx, x, y, k = 1) {
  rr(ctx, x - ((SCAN.cw - 8) * k) / 2, y - ((SCAN.ch - 8) * k) / 2, (SCAN.cw - 8) * k, (SCAN.ch - 8) * k, 9 * k);
  ctx.setLineDash([5, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.muted, 0.42); ctx.stroke(); ctx.setLineDash([]);
}
function scanTag(ctx, x, y, text, col, a) {
  if (a <= 0.003) return;
  rr(ctx, x - 17, y - 13, 34, 26, 8); ctx.fillStyle = hexA(col, a); ctx.fill();
  font(ctx, 17, 600, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(C.bg, a); ctx.fillText(text, x, y + 1);
}
// A block's own scan as a network: the links of each round come in together in the block's colour, the round's sums
// land, and the links settle to grey and stay, so the network's shape is left behind.
const NET_K = 0.8;   // the middle round's cells are a little smaller: they are only on the way
function scanDrawNet(ctx, S, G, b) {
  const o = S.out, col = SCAN.cols[b], rows = SCAN_NET[b], ys = [G.yA, G.y1, G.yB], ks = [1, NET_K, 1];
  for (let r = 1; r <= 2; r++) {
    const u = S.rnd[b][r - 1]; if (u <= 0) continue;
    const grow = smooth(clamp(u / 0.25, 0, 1)), settle = clamp((u - 0.5) / 0.3, 0, 1), d = 1 << (r - 1);
    const y0 = ys[r - 1] + ((SCAN.ch - 8) * ks[r - 1]) / 2 + 3, y1 = ys[r] - ((SCAN.ch - 8) * ks[r]) / 2 - 3;
    ctx.lineWidth = lerp(2.6, 1.8, settle); ctx.lineCap = 'round'; ctx.strokeStyle = mixHex(col, C.muted, settle, lerp(0.95, 0.5, settle) * o);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const x = scanX(b, i), ye = lerp(y0, y1, grow);
      ctx.moveTo(x, y0); ctx.lineTo(x, ye);
      if (i >= d) { const xs = scanX(b, i - d); ctx.moveTo(xs, y0); ctx.lineTo(lerp(xs, x, grow), ye); }
    }
    ctx.stroke();
  }
  for (let r = 0; r <= 2; r++) for (let i = 0; i < 4; i++) {
    const x = scanX(b, i), y = ys[r];
    if (r === 0) { scanNum(ctx, x, y, rows[0][i], { lit: flash(S.rnd[b][0], 0, 0.55) * o, litCol: col }); continue; }
    scanSlot(ctx, x, y, ks[r]);
    const u = S.rnd[b][r - 1] - 0.3; if (u < 0) continue;
    const lit = flash(u, 0, 0.6) * o;
    scanNum(ctx, x, y, rows[r][i], { a: o * (r === 1 ? 0.9 : 1), k: ks[r] * backOut(clamp(u / 0.22, 0, 1)), lit, litCol: col, ghost: r === 1 });
  }
}
// The same, as one running sum after another: each sum from the number above it and the sum before it.
function scanDrawSerial(ctx, S, G, b) {
  const o = S.out, { cw, ch } = SCAN, { yA, yB } = G, col = SCAN.cols[b];
  for (let j = 0; j < 4; j++) {
    const x = scanX(b, j), u = S.loc[b][j];
    scanNum(ctx, x, yA, SCAN.vals[b][j], { lit: flash(u, 0, 0.55) * o, litCol: col });
    scanSlot(ctx, x, yB);
    if (u < 0) continue;
    const f = flash(u, 0, 0.6) * o;
    if (f > 0.003) {
      ctx.strokeStyle = hexA(col, f); ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, yA + ch / 2 - 2); ctx.lineTo(x, yB - ch / 2 + 2);
      if (j) { ctx.moveTo(x - cw + 6, yB - ch / 2 + 1); ctx.quadraticCurveTo(x - cw / 2, yB - ch / 2 - 22, x - 6, yB - ch / 2 + 1); }
      ctx.stroke();
    }
    scanNum(ctx, x, yB, SCAN_LOC[b][j], { a: o, k: backOut(clamp(u / 0.22, 0, 1)), lit: f, litCol: col });
  }
}
function scanDrawRows(ctx, S, cfg) {
  const o = S.out, G = scanGeo(cfg), { cw, ch } = SCAN, { yA, yB, yC } = G, t = S.t, P = S.P;
  // the blocks: each one's own numbers and sums, and under them its part of the second pass
  for (let b = 0; b < 2; b++) {
    const x = scanX(b, 0) - cw / 2 - 10, col = SCAN.cols[b];
    for (const [y, h] of [[yA - ch / 2 - 12, yB - yA + ch + 24], [yC - ch / 2 - 10, ch + 20]]) {
      rr(ctx, x, y, 4 * cw + 20, h, 14); ctx.fillStyle = hexA(col, 0.07); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(col, 0.55); ctx.stroke();
    }
  }
  for (let b = 0; b < 2; b++) {
    if (P.net) scanDrawNet(ctx, S, G, b); else scanDrawSerial(ctx, S, G, b);
    // the second pass: the first block's sums come down as they are; the next block's come down with the total added
    for (let j = 0; j < 4; j++) {
      const x = scanX(b, j), v = b ? S.add[j] : S.drop[j];
      scanSlot(ctx, x, yC);
      if (v > -0.3 && v < 0) scanNum(ctx, x, lerp(yB, yC, smooth((v + 0.3) / 0.3)), SCAN_LOC[b][j], { a: 0.75 * o, ghost: true });
      if (v >= 0) scanNum(ctx, x, yC, SCAN_LOC[b][j] + (b ? SCAN_TOTAL : 0), { a: o, k: backOut(clamp(v / 0.22, 0, 1)), lit: (b ? flash(v, 0, 0.8) : flash(v, 0, 0.45)) * o, litCol: b ? C.accent : SCAN.cols[b] });
    }
  }
  // the next block, waiting
  if (S.wait > 0.003) {
    const x = (scanX(1, 1) + scanX(1, 2)) / 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + (i - 1) * 24, yC, 5.5, 0, TAU); ctx.fillStyle = hexA(SCAN.cols[1], S.wait * (0.25 + 0.75 * Math.max(0, Math.sin(TAU * (S.time * 1.3 - i * 0.2))))); ctx.fill(); }
  }
  // the first block writes its total: down from its last sum and into the cell
  const [mx, my] = scanMem(cfg), bx = scanX(0, 3), by = yC + ch / 2 + 10, cy = G.sy;
  ctx.setLineDash([4, 6]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.muted, 0.6); ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, cy); ctx.lineTo(mx, cy); ctx.stroke();
  // the next block reads it: down from its side to the cell, and back
  const tab = [SCAN.sx - 19, yC - 20, 38, 40], tx = SCAN.sx, ty0 = tab[1] + tab[3], ty1 = my;
  ctx.beginPath(); ctx.moveTo(tx, ty0); ctx.lineTo(tx, ty1); ctx.stroke(); ctx.setLineDash([]);
  const reading = P.polls.some((p) => t >= p && t < p + P.pollD) ? 1 : 0;
  rr(ctx, tab[0], tab[1], tab[2], tab[3], 9); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(SCAN.cols[1], 0.55 + 0.45 * reading); ctx.stroke();
  const plus = seg(t, P.add0 - 0.12, P.add0 + 0.1) * o;
  if (plus > 0.003) { font(ctx, 18, 600, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(C.accent, plus); ctx.fillText('+' + SCAN_TOTAL, tx, tab[1] + tab[3] / 2 + 1); }
  if (S.pub > 0 && S.pub < 1) {
    const d1 = cy - by, d2 = mx - bx + 16, d = smooth(S.pub) * (d1 + d2);
    scanTag(ctx, d < d1 ? bx : bx + (d - d1), d < d1 ? by + d : cy, String(SCAN_TOTAL), SCAN.cols[0], 1);
  }
  P.polls.forEach((p, i) => {
    const u = (t - p) / P.pollD; if (u < 0 || u >= 1) return;
    const ok = i === P.polls.length - 1;
    if (u < 0.5) { ctx.beginPath(); ctx.arc(tx, lerp(ty0, ty1, smooth(u / 0.5)), 5.5, 0, TAU); ctx.fillStyle = SCAN.cols[1]; ctx.fill(); }
    else {
      const y = lerp(ty1, ty0, smooth((u - 0.5) / 0.5));
      if (ok) scanTag(ctx, tx, y, String(SCAN_TOTAL), C.accent, 1);
      else { ctx.beginPath(); ctx.arc(tx, y, 6, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = C.muted; ctx.stroke(); }
    }
  });
}
// The one cell of memory the two blocks share.
function scanDrawMem(ctx, S, cfg) {
  const { sw, sh } = SCAN, sx = SCAN.sx, sy = scanGeo(cfg).sy, has = S.has * S.out;
  drawCell(ctx, sx, sy, sw, sh, { lit: S.wr });
  if (S.rd > 0.003) { ctx.fillStyle = hexA(C.fg, 0.17 * S.rd); ctx.fillRect(sx - sw / 2, sy - sh / 2, sw, sh); }
  if (has < 0.997) { ctx.beginPath(); ctx.arc(sx, sy, 4, 0, TAU); ctx.fillStyle = hexA(C.muted, 0.55 * (1 - has)); ctx.fill(); }
  if (has > 0.003) {
    const k = backOut(clamp((S.t - S.P.pub1) / 0.25, 0, 1));
    font(ctx, 28 * k, 600, MONO); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = hexA(C.fg, has); ctx.fillText(String(SCAN_TOTAL), sx, sy + 1.5);
  }
}
// dim: how far everything but the shared cell steps back (the video's beat 3b on).
function drawScan(ctx, time, cfg, { dim = 0 } = {}) {
  const S = scanState(time, cfg);
  scanDrawRows(ctx, S, cfg);
  if (dim > 0.003) { ctx.fillStyle = hexA(C.paper, 0.3 * dim); ctx.fillRect(-40, -40, SCAN.w + 80, scanGeo(cfg).h + 80); }
  scanDrawMem(ctx, S, cfg);
  return S;
}
