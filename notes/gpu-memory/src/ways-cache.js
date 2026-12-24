// ---------- the caches: four layouts to choose from (Erfan, 24 Dec) ----------
// "Make the caches wider than the list. See how nvidia sm visualizations are and do a similar layout. Actually do 4
// different ideas of the layout and show it to me in a new tab before deciding. Also the ones sharing the cache should
// have something around them (showing they belong to the same execution unit or sm)."
// NVIDIA draws an SM as a box: its cores in rows on top, and its "Shared Memory / L1 Cache" as a wide bar along the
// bottom of the same box; on the chip the SMs stand side by side over one L2 cache they all share, with memory beyond.
// Here: the three threads' cards as the video has them at that point (the lock's two lines round the three), blue and
// pink on one SM (the SM is not named), yellow on another, an L1 cache for each SM, the L2 cache, GPU memory. Every
// cache is a strip of cells wider than the list; the list is three of them. In each way the list is picked out in
// memory and then copied up, into the L2 cache and from there into the L1 caches. None is in the video until Erfan picks.
const CL = { T: 11, mark: [1.0, 2.4, 5.6] };
const clCol = (b) => OIT.cols[TQ.cols[TH.band[b]]];
// A thread's card: its square (chip false leaves it out), the lock's two lines with their icons round the three lines, at scale s.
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
  return [cx - (w * s) / 2, top, w * s, h * s];
}
// The list, or a copy of it: three cells and the list's frame round them.
function clList(ctx, r, a) {
  if (a <= 0.003) return;
  const c = r[2] / 3;
  for (let i = 0; i < 3; i++) { ctx.fillStyle = hexA(C.bg, a); ctx.fillRect(r[0] + i * c, r[1], c, r[3]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.fg2, 0.9 * a); ctx.strokeRect(r[0] + i * c, r[1], c, r[3]); }
  ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.accent, a); rr(ctx, r[0] - 4, r[1] - 4, r[2] + 8, r[3] + 8, 7); ctx.stroke();
}
// A strip of n cells, wider than the list; the list is the three from cell i0 (has: how much it is there). Returns the list's place.
function clStrip(ctx, x, y, n, cw, ch, i0, has, a) {
  for (let i = 0; i < n; i++) drawCell(ctx, x + (i + 0.5) * cw, y + ch / 2, cw, ch, { a: 0.6 * a });
  const r = [x + i0 * cw, y, 3 * cw, ch]; clList(ctx, r, has * a); return r;
}
// A cache: a bar with its name on the left and its strip of cells on the right.
function clBar(ctx, r, name, px, n, cw, ch, i0, has, a, fill = C.panel) {
  rr(ctx, r[0], r[1], r[2], r[3], 12); ctx.fillStyle = hexA(fill, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  wText(ctx, name, r[0] + 16, r[1] + r[3] / 2 + 1, { px, family: MONO, color: C.muted, a });
  return clStrip(ctx, r[0] + r[2] - 16 - n * cw, r[1] + (r[3] - ch) / 2, n, cw, ch, i0, has, a);
}
// GPU memory, as the video draws it: a block with pins, its name, a row of cells.
function clMem(ctx, r, n, cw, ch, i0, has, a) {
  ctx.strokeStyle = hexA(C.line2, a); ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
  for (let i = 0; i < 34; i++) { const px = r[0] + 30 + i * ((r[2] - 60) / 33); ctx.moveTo(px, r[1] + r[3]); ctx.lineTo(px, r[1] + r[3] + 16); }
  ctx.stroke(); ctx.lineCap = 'round';
  rr(ctx, r[0], r[1], r[2], r[3], 16); ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  const sx = r[0] + (r[2] - n * cw) / 2;
  wText(ctx, 'GPU memory', sx, r[1] + 32, { px: 22, family: MONO, color: C.muted, a });
  return clStrip(ctx, sx, r[1] + r[3] - ch - 22, n, cw, ch, i0, has, a);
}
// What is on the same SM: a frame round it.
function clFrame(ctx, r, a, fill = 0.3) {
  rr(ctx, r[0], r[1], r[2], r[3], 22); ctx.fillStyle = hexA(C.paper, fill * a); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg2, 0.6 * a); ctx.stroke();
}
function clWire(ctx, x0, y0, x1, y1, col, a) { ctx.strokeStyle = hexA(col, a); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }

// The four layouts. Each draws itself (S: how much the list is picked out in memory, in the L2 cache, in each L1
// cache) and returns where the list is at each level, for the copies that travel between them.
const CL_LAYOUTS = {
  // A: NVIDIA's floor plan. An SM is a box: its threads on top, its L1 cache a bar along its bottom. The SMs stand over the L2 cache, and that over memory.
  plan(ctx, a, S) {
    const s = 0.72, cw = TH.card.w * s, chh = (TH.card.h + 68) * s, y0 = 150, x1 = 463, w1 = 2 * cw + 48, x2 = x1 + w1 + 28, w2 = cw + 32, hh = chh + 114;
    clFrame(ctx, [x1, y0, w1, hh], a); clFrame(ctx, [x2, y0, w2, hh], a);
    clCard(ctx, x1 + 16 + cw / 2, y0 + 16, s, 0, a); clCard(ctx, x1 + 32 + 1.5 * cw, y0 + 16, s, 2, a); clCard(ctx, x2 + 16 + cw / 2, y0 + 16, s, 1, a);
    const by = y0 + chh + 30, l1 = [clBar(ctx, [x1 + 16, by, w1 - 32, 68], 'L1 cache', 17, 5, 28, 38, 1, S.l1[0], a), clBar(ctx, [x2 + 16, by, w2 - 32, 68], 'L1 cache', 15, 5, 28, 38, 1, S.l1[1], a)];
    const y2 = y0 + hh + 24, W2 = x2 + w2 - x1;
    clWire(ctx, x1 + w1 / 2, y0 + hh, x1 + w1 / 2, y2, C.fg2, 0.5 * a); clWire(ctx, x2 + w2 / 2, y0 + hh, x2 + w2 / 2, y2, C.fg2, 0.5 * a); clWire(ctx, W / 2, y2 + 86, W / 2, y2 + 110, C.fg2, 0.5 * a);
    const l2 = clBar(ctx, [x1, y2, W2, 86], 'L2 cache', 21, 9, 46, 54, 3, S.l2, a);
    return { l1, l2, mem: clMem(ctx, [x1 - 30, y2 + 110, W2 + 60, 170], 13, 64, 72, 5, S.list, a) };
  },
  // B: the tree the video has now, with a frame round the threads that share an L1 cache, and wider caches.
  tree(ctx, a, S) {
    const s = 0.8, xs = [585, 1335, 935.4], top = 96, chh = (TH.card.h + 68) * s, hw = (TH.card.w * s) / 2, yL1 = 476, yL2 = 596, c1 = [(xs[0] + xs[2]) / 2, xs[1]];
    clFrame(ctx, [xs[0] - hw - 14, top - 14, xs[2] - xs[0] + 2 * hw + 28, yL1 + 62 + 28 - top], a); clFrame(ctx, [xs[1] - hw - 14, top - 14, 2 * hw + 28, yL1 + 62 + 28 - top], a);
    [0, 2, 1].forEach((b) => clCard(ctx, xs[b], top, s, b, a));
    clWire(ctx, xs[0], top + chh, c1[0] - 45, yL1, clCol(0), 0.5 * a); clWire(ctx, xs[2], top + chh, c1[0] + 45, yL1, clCol(2), 0.5 * a); clWire(ctx, xs[1], top + chh, c1[1], yL1, clCol(1), 0.5 * a);
    clWire(ctx, c1[0], yL1 + 62, W / 2 - 110, yL2, C.fg2, 0.5 * a); clWire(ctx, c1[1], yL1 + 62, W / 2 + 110, yL2, C.fg2, 0.5 * a); clWire(ctx, W / 2, yL2 + 92, W / 2, 746, C.fg2, 0.5 * a);
    const l1 = c1.map((c, k) => clBar(ctx, [c - 135, yL1, 270, 62], 'L1 cache', 17, 5, 26, 34, 1, S.l1[k], a));
    const l2 = clBar(ctx, [W / 2 - 280, yL2, 560, 92], 'L2 cache', 21, 7, 50, 60, 2, S.l2, a);
    return { l1, l2, mem: clMem(ctx, [W / 2 - 380, 746, 760, 190], 9, 76, 84, 3, S.list, a) };
  },
  // C: boxes in boxes. What is inside a box shares that box's memory: an SM its L1 cache, the two SMs the L2 cache, everything GPU memory.
  nest(ctx, a, S) {
    const s = 0.68, cw = TH.card.w * s, chh = (TH.card.h + 68) * s, w1 = 2 * cw + 42, w2 = cw + 28, inner = w1 + 24 + w2, x0 = (W - inner) / 2, y0 = 214;
    const mem = [x0 - 44, y0 - 44, inner + 88, chh + 364];
    ctx.strokeStyle = hexA(C.line2, a); ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
    for (let i = 0; i < 34; i++) { const px = mem[0] + 30 + i * ((mem[2] - 60) / 33); ctx.moveTo(px, mem[1] + mem[3]); ctx.lineTo(px, mem[1] + mem[3] + 16); }
    ctx.stroke(); ctx.lineCap = 'round';
    rr(ctx, mem[0], mem[1], mem[2], mem[3], 20); ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
    rr(ctx, x0 - 22, y0 - 22, inner + 44, chh + 230, 20); ctx.fillStyle = hexA(C.bg, 0.55 * a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
    clFrame(ctx, [x0, y0, w1, chh + 106], a, 0.5); clFrame(ctx, [x0 + w1 + 24, y0, w2, chh + 106], a, 0.5);
    clCard(ctx, x0 + 14 + cw / 2, y0 + 14, s, 0, a); clCard(ctx, x0 + 28 + 1.5 * cw, y0 + 14, s, 2, a); clCard(ctx, x0 + w1 + 24 + 14 + cw / 2, y0 + 14, s, 1, a);
    const by = y0 + chh + 28, l1 = [clBar(ctx, [x0 + 14, by, w1 - 28, 64], 'L1 cache', 17, 5, 28, 38, 1, S.l1[0], a, C.bg), clBar(ctx, [x0 + w1 + 38, by, w2 - 28, 64], 'L1 cache', 15, 5, 28, 38, 1, S.l1[1], a, C.bg)];
    const l2 = clBar(ctx, [x0, y0 + chh + 122, inner, 72], 'L2 cache', 21, 9, 44, 50, 3, S.l2, a, C.panel);
    wText(ctx, 'GPU memory', mem[0] + 38, mem[1] + mem[3] - 55, { px: 22, family: MONO, color: C.muted, a });
    return { l1, l2, mem: clStrip(ctx, mem[0] + mem[2] - 38 - 13 * 58, mem[1] + mem[3] - 88, 13, 58, 66, 5, S.list, a) };
  },
  // D: the cores in their SM, as NVIDIA's SM diagram has them (a row of cores over the L1 cache); the code each thread runs hangs above its core.
  cores(ctx, a, S) {
    const s = 0.66, cw = TH.card.w * s, chh = (TH.card.h + 68) * s, xs = [620, 1300, 620 + cw + 14], top = 96, ySM = top + chh + 46, hSM = 152;
    const sm = [[xs[0] - cw / 2, ySM, xs[2] - xs[0] + cw, hSM], [xs[1] - 156, ySM, 312, hSM]], n = [8, 5], mine = [{ 2: 0, 5: 2 }, { 2: 1 }];   // the second SM a little wider than its one card, so its L1 cache has room for its name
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
      return clBar(ctx, [r[0] + 14, r[1] + 70, r[2] - 28, 66], 'L1 cache', 17, 5, 28, 38, 1, S.l1[k], a);
    });
    const x1 = sm[0][0], W2 = sm[1][0] + sm[1][2] - x1, y2 = ySM + hSM + 26;
    clWire(ctx, sm[0][0] + sm[0][2] / 2, ySM + hSM, sm[0][0] + sm[0][2] / 2, y2, C.fg2, 0.5 * a); clWire(ctx, xs[1], ySM + hSM, xs[1], y2, C.fg2, 0.5 * a); clWire(ctx, x1 + W2 / 2, y2 + 84, x1 + W2 / 2, y2 + 108, C.fg2, 0.5 * a);
    const l2 = clBar(ctx, [x1, y2, W2, 84], 'L2 cache', 21, 9, 46, 54, 3, S.l2, a);
    return { l1, l2, mem: clMem(ctx, [x1 - 30, y2 + 108, W2 + 60, 166], 13, 64, 72, 5, S.list, a) };
  },
};
function drawCacheLayout(ctx, t, kind) {
  const a = wFade(t, CL.T), cp = seg(t, CL.mark[1], CL.mark[2], linear);
  const S = { list: seg(t, CL.mark[0], CL.mark[0] + 0.7), l2: seg(cp, 0.36, 0.48), l1: [0, 1].map((k) => seg(cp, 0.84 + k * 0.06, 0.94 + k * 0.06)) };
  const at = CL_LAYOUTS[kind](ctx, a, S);
  // the copies on their way: from memory up into the L2 cache, and from there into each L1 cache
  if (cp > 0.003 && cp < 1) {
    const u = seg(cp, 0.04, 0.4, linear); if (u > 0 && u < 1) clList(ctx, lerpRect(at.mem, at.l2, smooth(u)), a * seg(u, 0, 0.15));
    at.l1.forEach((r, k) => { const v = seg(cp, 0.5 + k * 0.06, 0.86 + k * 0.06, linear); if (v > 0 && v < 1) clList(ctx, lerpRect(at.l2, r, smooth(v)), a * seg(v, 0, 0.15)); });
  }
}
const clMoments = () => CL.mark;
defWay('w-cache', 'NVIDIA\u2019s floor plan: an SM is one box', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'plan'), clMoments);
defWay('w-cache', 'the tree, with a frame round each SM', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'tree'), clMoments);
defWay('w-cache', 'boxes in boxes: a box shares its cache', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'nest'), clMoments);
defWay('w-cache', 'cores in their SM, the code above', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'cores'), clMoments);
