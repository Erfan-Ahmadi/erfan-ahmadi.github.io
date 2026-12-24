// ---------- the caches: four layouts to choose from (Erfan, 24 Dec) ----------
// "Make the caches wider than the list. See how nvidia sm visualizations are and do a similar layout. Actually do 4
// different ideas of the layout and show it to me in a new tab before deciding. Also the ones sharing the cache should
// have something around them (showing they belong to the same execution unit or sm)."
// NVIDIA draws an SM as a box: its cores in rows on top, and its "Shared Memory / L1 Cache" as a wide bar along the
// bottom of the same box; on the chip the SMs stand side by side over one L2 cache they all share, with memory beyond.
// Here: the three threads' cards as the video has them at that point (the lock's two lines round the three), blue and
// pink on one SM (the SM is not named), yellow on another, an L1 cache for each SM, the L2 cache, GPU memory. In each
// way the list is picked out in memory and then copied up, into the L2 cache and from there into the L1 caches.
// Erfan picked the first, A, "but the grids inside the caches are placed and sized differently. It's ok if they are
// similar length and not representative of gpu": so every cache and memory has the same grid, its name over the left
// end of a strip of CL.n cells, in the middle of its bar; the list is the middle three. The video uses A (clPlanGeo,
// clPlanFrames, clPlanCaches and clCopies, called from thDraw).
const CL = { T: 11, mark: [1.0, 2.4, 5.6], n: 5, cw: 48, ch: 52, bar: 104 };
const clCol = (b) => OIT.cols[TQ.cols[TH.band[b]]];
// A thread's card: its square, the lock's two lines with their icons round the three lines, at scale s.
function clCard(ctx, cx, top, s, b, a) {
  const w = TH.card.w, h = TH.card.h + 68, x0 = -w / 2, line0 = 196, pitch = 56;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, top); ctx.scale(s, s);
  drawCard(ctx, [x0, 0, w, h]);
  rr(ctx, -32, 26, 64, 64, 12); ctx.fillStyle = clCol(b); ctx.fill();
  wText(ctx, 'beginPixelLock()', x0 + 26, line0 - pitch, { px: 22, family: MONO, color: C.accent });
  TH.lines.forEach((line, i) => wText(ctx, line, x0 + 40, line0 + i * pitch, { px: 22, family: MONO, color: C.muted }));
  wText(ctx, 'endPixelLock()', x0 + 26, line0 + 3 * pitch, { px: 22, family: MONO, color: C.accent });
  ctx.strokeStyle = C.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 18, line0 - pitch + 20); ctx.lineTo(x0 + 18, line0 + 3 * pitch - 20); ctx.stroke();
  font(ctx, 22, 500, MONO);
  thPadlock(ctx, x0 + 26 + ctx.measureText('beginPixelLock()').width + 28, line0 - pitch, 26, 0, C.accent, 0.6);
  thPadlock(ctx, x0 + 26 + ctx.measureText('endPixelLock()').width + 28, line0 + 3 * pitch, 26, 1, C.accent, 0.6);
  ctx.restore();
}
// The list, or a copy of it: three cells and the list's frame round them.
function clList(ctx, r, a) {
  if (a <= 0.003) return;
  const c = r[2] / 3;
  for (let i = 0; i < 3; i++) { ctx.fillStyle = hexA(C.bg, a); ctx.fillRect(r[0] + i * c, r[1], c, r[3]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.fg2, 0.9 * a); ctx.strokeRect(r[0] + i * c, r[1], c, r[3]); }
  ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.accent, a); rr(ctx, r[0] - 4, r[1] - 4, r[2] + 8, r[3] + 8, 7); ctx.stroke();
}
// The grid every cache and memory has, the same size and at the same place in each: a name over the left end of a
// strip of cells, wider than the list, which is its middle three (has: how much the list is there). (cx, top) is the
// middle of its top edge. Returns the list's place.
function clGrid(ctx, cx, top, name, has, a) {
  const x = cx - (CL.n * CL.cw) / 2, y = top + 27;
  wText(ctx, name, x, top + 9, { px: 17, family: MONO, color: C.muted, a });
  for (let i = 0; i < CL.n; i++) drawCell(ctx, x + (i + 0.5) * CL.cw, y + CL.ch / 2, CL.cw, CL.ch, { a, wall: C.muted });   // the cells plain to see, the same in every cache
  const r = [x + ((CL.n - 3) / 2) * CL.cw, y, 3 * CL.cw, CL.ch]; clList(ctx, r, has * a); return r;
}
// A cache: a bar with the grid in its middle.
function clBar(ctx, r, name, has, a, fill = C.panel) {
  rr(ctx, r[0], r[1], r[2], r[3], 12); ctx.fillStyle = hexA(fill, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  return clGrid(ctx, r[0] + r[2] / 2, r[1] + (r[3] - 79) / 2, name, has, a);
}
// GPU memory, as the video draws it, a block with pins; the grid in its middle.
function clMem(ctx, r, has, a) {
  ctx.strokeStyle = hexA(C.line2, a); ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
  for (let i = 0; i < 34; i++) { const px = r[0] + 30 + i * ((r[2] - 60) / 33); ctx.moveTo(px, r[1] + r[3]); ctx.lineTo(px, r[1] + r[3] + 16); }
  ctx.stroke(); ctx.lineCap = 'round';
  rr(ctx, r[0], r[1], r[2], r[3], 16); ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  return clGrid(ctx, r[0] + r[2] / 2, r[1] + (r[3] - 79) / 2, 'GPU memory', has, a);
}
// What is on the same SM: a frame round it.
function clFrame(ctx, r, a, fill = 0.3) {
  if (a <= 0.003) return;
  rr(ctx, r[0], r[1], r[2], r[3], 22); ctx.fillStyle = hexA(C.paper, fill * a); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg2, 0.6 * a); ctx.stroke();
}
function clWire(ctx, x0, y0, x1, y1, col, a) { ctx.strokeStyle = hexA(col, a); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
// The copies on their way (cp, 0 to 1): from memory up into the L2 cache, and from there into each L1 cache.
const clHas = (cp) => ({ l2: seg(cp, 0.36, 0.48), l1: [0, 1].map((k) => seg(cp, 0.84 + k * 0.06, 0.94 + k * 0.06)) });
function clCopies(ctx, at, cp, a) {
  if (cp <= 0.003 || cp >= 1) return;
  const u = seg(cp, 0.04, 0.4, linear); if (u > 0 && u < 1) clList(ctx, lerpRect(at.mem, at.l2, smooth(u)), a * seg(u, 0, 0.15));
  at.l1.forEach((r, k) => { const v = seg(cp, 0.5 + k * 0.06, 0.86 + k * 0.06, linear); if (v > 0 && v < 1) clList(ctx, lerpRect(at.l2, r, smooth(v)), a * seg(v, 0, 0.15)); });
}

// A, the floor plan, which the video uses. An SM is a box: its threads on top, its L1 cache a bar along its bottom. The
// SMs stand over the L2 cache, and that over memory. cx: its middle; top: its top edge; s: the cards' scale. cards: the
// middle of each thread's card by band (blue, yellow, pink): blue and pink in the first SM, yellow in the second.
function clPlanGeo(cx, top, s) {
  const cw = TH.card.w * s, chh = (TH.card.h + 68) * s, pad = 16, gap = 28, w1 = 2 * cw + 3 * pad, w2 = cw + 2 * pad, x1 = cx - (w1 + gap + w2) / 2, x2 = x1 + w1 + gap;
  const hh = pad + chh + 14 + CL.bar + pad, yb = top + pad + chh + 14, y2 = top + hh + 22, y3 = y2 + CL.bar + 22;
  return { s, cardTop: top + pad, cards: [x1 + pad + cw / 2, x2 + pad + cw / 2, x1 + 2 * pad + 1.5 * cw], sm: [[x1, top, w1, hh], [x2, top, w2, hh]],
    l1: [[x1 + pad, yb, w1 - 2 * pad, CL.bar], [x2 + pad, yb, w2 - 2 * pad, CL.bar]], l2: [x1, y2, w1 + gap + w2, CL.bar], mem: [x1 - 30, y3, w1 + gap + w2 + 60, CL.bar + 14] };
}
function clPlanFrames(ctx, G, a) { G.sm.forEach((r) => clFrame(ctx, r, a)); }
// the caches and memory (S: how much the list is picked out in memory, in the L2 cache, in each L1 cache); returns the list's places
function clPlanCaches(ctx, G, a, S) {
  if (a <= 0.003) return null;
  G.sm.forEach((r) => clWire(ctx, r[0] + r[2] / 2, r[1] + r[3], r[0] + r[2] / 2, G.l2[1], C.fg2, 0.5 * a));
  clWire(ctx, G.l2[0] + G.l2[2] / 2, G.l2[1] + G.l2[3], G.l2[0] + G.l2[2] / 2, G.mem[1], C.fg2, 0.5 * a);
  const l1 = G.l1.map((r, k) => clBar(ctx, r, 'L1 cache', S.l1[k], a)), l2 = clBar(ctx, G.l2, 'L2 cache', S.l2, a);
  return { l1, l2, mem: clMem(ctx, G.mem, S.list, a) };
}

// The four layouts. Each draws itself and returns where the list is at each level, for the copies that travel between them.
const CL_LAYOUTS = {
  plan(ctx, a, S) {
    const G = clPlanGeo(W / 2, 136, 0.86);
    clPlanFrames(ctx, G, a); [0, 2, 1].forEach((b) => clCard(ctx, G.cards[b], G.cardTop, G.s, b, a));
    return clPlanCaches(ctx, G, a, S);
  },
  // B: the tree the video had, with a frame round the threads that share an L1 cache.
  tree(ctx, a, S) {
    const s = 0.8, xs = [585, 1335, 935.4], top = 84, chh = (TH.card.h + 68) * s, hw = (TH.card.w * s) / 2, yL1 = 440, yL2 = 584, yM = 728, c1 = [(xs[0] + xs[2]) / 2, xs[1]];
    clFrame(ctx, [xs[0] - hw - 14, top - 14, xs[2] - xs[0] + 2 * hw + 28, yL1 + CL.bar + 28 - top], a); clFrame(ctx, [xs[1] - hw - 14, top - 14, 2 * hw + 28, yL1 + CL.bar + 28 - top], a);
    [0, 2, 1].forEach((b) => clCard(ctx, xs[b], top, s, b, a));
    clWire(ctx, xs[0], top + chh, c1[0] - 45, yL1, clCol(0), 0.5 * a); clWire(ctx, xs[2], top + chh, c1[0] + 45, yL1, clCol(2), 0.5 * a); clWire(ctx, xs[1], top + chh, c1[1], yL1, clCol(1), 0.5 * a);
    clWire(ctx, c1[0], yL1 + CL.bar, W / 2 - 110, yL2, C.fg2, 0.5 * a); clWire(ctx, c1[1], yL1 + CL.bar, W / 2 + 110, yL2, C.fg2, 0.5 * a); clWire(ctx, W / 2, yL2 + CL.bar, W / 2, yM, C.fg2, 0.5 * a);
    const l1 = c1.map((c, k) => clBar(ctx, [c - 150, yL1, 300, CL.bar], 'L1 cache', S.l1[k], a));
    const l2 = clBar(ctx, [W / 2 - 220, yL2, 440, CL.bar], 'L2 cache', S.l2, a);
    return { l1, l2, mem: clMem(ctx, [W / 2 - 380, yM, 760, CL.bar + 14], S.list, a) };
  },
  // C: boxes in boxes. What is inside a box shares that box's memory: an SM its L1 cache, the two SMs the L2 cache, everything GPU memory.
  nest(ctx, a, S) {
    const s = 0.62, cw = TH.card.w * s, chh = (TH.card.h + 68) * s, w1 = 2 * cw + 42, w2 = cw + 28, inner = w1 + 24 + w2, x0 = (W - inner) / 2, y0 = 158, hSM = chh + 40 + CL.bar;
    const mem = [x0 - 44, y0 - 44, inner + 88, hSM + 36 + CL.bar + 44 + 79 + 62];
    ctx.strokeStyle = hexA(C.line2, a); ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
    for (let i = 0; i < 34; i++) { const px = mem[0] + 30 + i * ((mem[2] - 60) / 33); ctx.moveTo(px, mem[1] + mem[3]); ctx.lineTo(px, mem[1] + mem[3] + 16); }
    ctx.stroke(); ctx.lineCap = 'round';
    rr(ctx, mem[0], mem[1], mem[2], mem[3], 20); ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
    rr(ctx, x0 - 22, y0 - 22, inner + 44, hSM + 36 + CL.bar + 22, 20); ctx.fillStyle = hexA(C.bg, 0.55 * a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
    clFrame(ctx, [x0, y0, w1, hSM], a, 0.5); clFrame(ctx, [x0 + w1 + 24, y0, w2, hSM], a, 0.5);
    clCard(ctx, x0 + 14 + cw / 2, y0 + 14, s, 0, a); clCard(ctx, x0 + 28 + 1.5 * cw, y0 + 14, s, 2, a); clCard(ctx, x0 + w1 + 24 + 14 + cw / 2, y0 + 14, s, 1, a);
    const by = y0 + chh + 26, l1 = [clBar(ctx, [x0 + 14, by, w1 - 28, CL.bar], 'L1 cache', S.l1[0], a, C.bg), clBar(ctx, [x0 + w1 + 38, by, w2 - 28, CL.bar], 'L1 cache', S.l1[1], a, C.bg)];
    const l2 = clBar(ctx, [x0, y0 + hSM + 14, inner, CL.bar], 'L2 cache', S.l2, a, C.panel);
    return { l1, l2, mem: clGrid(ctx, W / 2, y0 + hSM + 36 + CL.bar + 22, 'GPU memory', S.list, a) };
  },
  // D: the cores in their SM, as NVIDIA's SM diagram has them (a row of cores over the L1 cache); the code each thread runs hangs above its core.
  cores(ctx, a, S) {
    const s = 0.62, cw = TH.card.w * s, chh = (TH.card.h + 68) * s, xs = [640, 1290, 640 + cw + 14], top = 84, ySM = top + chh + 44, hSM = 84 + CL.bar;
    const sm = [[xs[0] - cw / 2, ySM, xs[2] - xs[0] + cw, hSM], [xs[1] - 156, ySM, 312, hSM]], n = [8, 5], mine = [{ 2: 0, 5: 2 }, { 2: 1 }];
    [0, 2, 1].forEach((b) => clCard(ctx, xs[b], top, s, b, a));
    const l1 = sm.map((r, k) => {
      clFrame(ctx, r, a);
      const x0 = r[0] + (r[2] - (n[k] * 40 + (n[k] - 1) * 10)) / 2;
      for (let i = 0; i < n[k]; i++) {   // the SM's cores: ours in their colours, each under its card; the others idle
        const b = mine[k][i], cx = x0 + i * 50 + 20, cy = r[1] + 36;
        rr(ctx, cx - 20, cy - 20, 40, 40, 8);
        if (b != null) { ctx.fillStyle = hexA(clCol(b), a); ctx.fill(); clWire(ctx, xs[b], top + chh, cx, cy - 22, clCol(b), 0.55 * a); }
        else { ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke(); }
      }
      return clBar(ctx, [r[0] + 14, r[1] + 68, r[2] - 28, CL.bar], 'L1 cache', S.l1[k], a);
    });
    const x1 = sm[0][0], W2 = sm[1][0] + sm[1][2] - x1, y2 = ySM + hSM + 22;
    clWire(ctx, sm[0][0] + sm[0][2] / 2, ySM + hSM, sm[0][0] + sm[0][2] / 2, y2, C.fg2, 0.5 * a); clWire(ctx, xs[1], ySM + hSM, xs[1], y2, C.fg2, 0.5 * a); clWire(ctx, x1 + W2 / 2, y2 + CL.bar, x1 + W2 / 2, y2 + CL.bar + 22, C.fg2, 0.5 * a);
    const l2 = clBar(ctx, [x1, y2, W2, CL.bar], 'L2 cache', S.l2, a);
    return { l1, l2, mem: clMem(ctx, [x1 - 30, y2 + CL.bar + 22, W2 + 60, CL.bar + 14], S.list, a) };
  },
};
function drawCacheLayout(ctx, t, kind) {
  const a = wFade(t, CL.T), cp = seg(t, CL.mark[1], CL.mark[2], linear);
  const at = CL_LAYOUTS[kind](ctx, a, { list: seg(t, CL.mark[0], CL.mark[0] + 0.7), ...clHas(cp) });
  clCopies(ctx, at, cp, a);
}
const clMoments = () => CL.mark;
defWay('w-cache', 'NVIDIA\u2019s floor plan: an SM is one box (in the video)', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'plan'), clMoments);
defWay('w-cache', 'the tree, with a frame round each SM', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'tree'), clMoments);
defWay('w-cache', 'boxes in boxes: a box shares its cache', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'nest'), clMoments);
defWay('w-cache', 'cores in their SM, the code above', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'cores'), clMoments);
