// ---------- the GPU as one unit, the CPU, and what is between them (script beat 61; bench tab 19) ----------
// Erfan, 26 Dec: "the whole gpu setup shrinks and becomes a single unit of GPU with the gpu memory in it, the cpu and
// pcie come from the left side". A unit is a box with its name and a row of cores in it; the GPU also has GPU
// memory in it, a row of cells. Nothing here says RAM or VRAM: for what comes next it is
// "simply address spaces and not where things are resident".
const UN = { gpu: [1020, 330, 600, 390], cpu: [300, 385, 380, 280], y: 525, s: 0.4, mid: 534 };   // s: what the caches picture shrinks to, to sit in the GPU's box; mid: the height of that picture's middle
function unBox(ctx, r, name, a, fill = C.paper) {
  if (a <= 0.003) return;
  rr(ctx, r[0], r[1], r[2], r[3], 26); ctx.fillStyle = hexA(fill, a); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg2, 0.7 * a); ctx.stroke();
  wText(ctx, name, r[0] + 30, r[1] + 40, { px: 30, family: MONO, color: C.fg, a, weight: 600 });
}
// a row of cores: small squares, `mine` of them (by place) in a thread's colour, the rest plain
function unCores(ctx, x, y, n, s, g, mine, a) {
  for (let i = 0; i < n; i++) {
    rr(ctx, x + i * (s + g), y, s, s, s * 0.2);
    if (mine[i] != null) { ctx.fillStyle = hexA(OIT.cols[TQ.cols[TH.band[mine[i]]]], a); ctx.fill(); }
    else { ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke(); }
  }
}
// the CPU: its cores (row2: how much its second row of them is there)
function unCPU(ctx, r, a, row2 = 1) {
  if (a <= 0.003) return;
  unBox(ctx, r, 'CPU', a);
  const n = 4, s = 46, g = 16, x = r[0] + (r[2] - (n * s + (n - 1) * g)) / 2;
  unCores(ctx, x, r[1] + 96, n, s, g, {}, a); unCores(ctx, x, r[1] + 96 + s + g, n, s, g, {}, a * row2);
}
// the GPU: its cores (ours among them), and GPU memory in it, with the list (has: as clGrid takes it; memA: how much
// that block of memory is there). Returns the list's place
function unGPU(ctx, r, a, has = { a: 1, list: CL.all }, memA = 1) {
  if (a <= 0.003) return null;
  unBox(ctx, r, 'GPU', a);
  const n = 9, s = 40, g = 14, x = r[0] + (r[2] - (n * s + (n - 1) * g)) / 2;
  unCores(ctx, x, r[1] + 92, n, s, g, { 2: 0, 4: 2, 5: 1 }, a);
  a *= memA; if (a <= 0.003) return null;
  const m = [r[0] + 26, r[1] + r[3] - 26 - 150, r[2] - 52, 150];   // GPU memory, in it: the block with pins, as everywhere in the video
  ctx.strokeStyle = hexA(C.line2, a); ctx.lineWidth = 4; ctx.lineCap = 'butt'; ctx.beginPath();
  for (let i = 0; i < 22; i++) { const px = m[0] + 22 + i * ((m[2] - 44) / 21); ctx.moveTo(px, m[1] + m[3]); ctx.lineTo(px, m[1] + m[3] + 12); }
  ctx.stroke(); ctx.lineCap = 'round';
  rr(ctx, m[0], m[1], m[2], m[3], 14); ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  return clGrid(ctx, m[0] + m[2] / 2, m[1] + (m[3] - 27 - CL.ch) / 2, 'GPU memory', has, a, clOdd(m[2] - 40));
}
// PCIe: what the two are joined by. Two lines from x0 to x1 at height y, dashes going both ways between them, its name over it
function unLink(ctx, x0, x1, y, a, time, grow = 1) {
  if (a <= 0.003 || grow <= 0.003) return;
  const xe = lerp(x0, x1, grow);
  ctx.save(); ctx.lineCap = 'butt'; ctx.strokeStyle = hexA(C.fg2, 0.75 * a); ctx.lineWidth = 2.5;
  for (const dy of [-13, 13]) { ctx.beginPath(); ctx.moveTo(x0, y + dy); ctx.lineTo(xe, y + dy); ctx.stroke(); }
  ctx.strokeStyle = hexA(C.muted, 0.8 * a); ctx.lineWidth = 3; ctx.setLineDash([10, 14]);
  ctx.lineDashOffset = -time * 34; ctx.beginPath(); ctx.moveTo(x0, y - 5); ctx.lineTo(xe, y - 5); ctx.stroke();
  ctx.lineDashOffset = time * 34; ctx.beginPath(); ctx.moveTo(x0, y + 5); ctx.lineTo(xe, y + 5); ctx.stroke();
  ctx.restore();
  wText(ctx, 'PCIe', (x0 + x1) / 2, y - 40, { px: 24, family: MONO, color: C.fg2, a: a * seg(grow, 0.6, 1), align: 'center', weight: 600 });
}
// The stage of beat 61, by how far it is (u, 0 to 1): the GPU's box comes round the shrinking picture, what is in the
// box takes that picture's place, the CPU comes in from the left, and PCIe grows from it to the GPU. Then beat 61b (v,
// 0 to 1; vt: the seconds since): "use the D version where the view is inside them", the fourth setup of bench tab
// 19. GPU memory in the GPU's box gives way to "GPU's view", the CPU's box grows to hold "CPU's view", and the small
// story of that tab plays over and over: the views agree, the CPU writes, the GPU's view is the old one, the write is
// carried over PCIe, they agree again.
function drawUnits(ctx, u, time, v = 0, vt = 0) {
  if (u <= 0.003) return;
  const g = UN.gpu, c0 = UN.cpu, sv = smooth(clamp(v, 0, 1)), c = lerpRect(c0, [c0[0], g[1], c0[2], g[3]], sv), inA = seg(u, 0.58, 0.92), py = g[1] + 292;
  unGPU(ctx, g, inA, 0, 1 - seg(v, 0, 0.5));   // its memory is plain cells here: at this size it is no longer about the one list
  rr(ctx, g[0], g[1], g[2], g[3], 26); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg2, 0.7 * seg(u, 0.22, 0.5) * (1 - inA)); ctx.stroke();   // first only its outline, round the picture as that gets small; the box itself takes over from it
  const slide = 1 - smooth(seg(u, 0.5, 0.9, linear));
  ctx.save(); ctx.translate(-(c[0] + c[2] + 40) * slide, 0); unCPU(ctx, c, seg(u, 0.5, 0.62), 1 - seg(v, 0, 0.5)); ctx.restore();   // its second row of cores makes room for its view
  unLink(ctx, c[0] + c[2], g[0], UN.y, 1, time, seg(u, 0.84, 1));
  if (v <= 0.003) return;
  const t = vt % VW.T, S = vwNow(t), a = seg(v, 0.45, 1), ea = wFade(t, VW.T, 0.5, 0.6), stale = S.wrote * (1 - S.got) * ea, xc = c[0] + c[2] / 2, xg = g[0] + g[2] / 2;   // ea: the lists empty for a moment where the story starts over
  vwPanel(ctx, xc, py, 'CPU\u2019s view', S.cpu, a, S.cpuLit, 0, ea); vwPanel(ctx, xg, py, 'GPU\u2019s view', S.gpu, a, S.gpuLit, stale, ea);
  if (S.carry > 0 && S.carry < 1) { const k = smooth(S.carry); vwData(ctx, lerp(xc, xg, k), py + 21 - 170 * Math.sin(Math.PI * k), VW.now, a * Math.sin(Math.PI * S.carry) ** 0.5, 0, 0.84); }
  else vwSign(ctx, (c[0] + c[2] + g[0]) / 2, UN.y - 96, S.agree, a * ea, 64);
}
