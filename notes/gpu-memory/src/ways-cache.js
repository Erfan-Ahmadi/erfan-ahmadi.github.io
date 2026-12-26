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
// clPlanFrames, clPlanCaches and clPlanCopies, called from thDraw).
// 25 Dec, for A: "let's remove l2 cache, make pink and yellow have the same l1 cache. also you can expand the grids
// in memory by a lot, why is it only 5 slots here. also when you're copying to different cache levels make sure it
// has the full colors". So in A there is no L2 cache, blue is alone on its SM and pink and yellow share the other,
// memory has a row of cells from end to end ("make gpu memory single row it's ok", after he saw two), and the list
// and its copies carry their three colours. B, C and D stay as they were shown (with an L2 cache, blue and pink
// together), with the colours and a longer strip in memory.
const CL = { T: 11, mark: [1.0, 2.4, 5.6], n: 5, cw: 48, ch: 52, bar: 104, rows: 1, all: [0, 1, 2] };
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
// The list, or a copy of it: three slots, the list's frame round them, and what is in it (entries: the threads' bands,
// in the order they stand). lit: it is being read or written right now; ea: how much its entries show; glow and k:
// it is pointed at (its frame glows, its slots keep their plain ground, and it is k times its size, about its middle).
// "the color arrays in the caches everywhere should have the 0, 1, 2 on them and something that communicates it's an
// empty list vs the memory or cache is empty" (Erfan, 26 Dec): every slot carries its number, faint where it is free
// and dark on an entry (as the lists in the image's pixels do), so a list with nothing in it still reads as a list:
// three numbered slots in its frame. Where there is no list at all there are only the cache's or memory's own cells,
// fainter and with nothing in them (clGrid).
// A slot of a list has a ground of its own, so that even an empty list does not have the ground of the cache's or
// memory's cells round it ("let's make sure even there is subtle color difference between empty list background and
// memory and cache background", Erfan, 26 Dec). It is a plain dark grey, lighter than those cells: a tint of the
// accent read as a glow and made the numbers look blurry ("just make a dark shade of grey or something"). lit: while
// the list is being read or written, some of the accent comes into it for that moment.
const CL_SLOT = '#2B2A27';
const clSlotFill = (lit, a) => mixHex(CL_SLOT, C.accent, 0.2 * lit, a);
function clList(ctx, r, a, entries = [], { lit = 0, ea = 1, glow = 0, k = 1 } = {}) {
  if (a <= 0.003) return;
  if (k !== 1) r = clGrow(r, k);
  const c = r[2] / 3, px = c * 0.5, cy = r[1] + r[3] / 2;
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = clSlotFill(lit, a); ctx.fillRect(r[0] + i * c, r[1], c, r[3]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.fg2, 0.9 * a); ctx.strokeRect(r[0] + i * c, r[1], c, r[3]);
    wText(ctx, String(i), r[0] + (i + 0.5) * c, cy + 1, { px, family: MONO, color: C.muted, a: 0.85 * a, align: 'center' });   // plain to read on the grey
  }
  entries.forEach((e, i) => {
    const w = c * 0.72, h = r[3] * 0.66; rr(ctx, r[0] + (i + 0.5) * c - w / 2, cy - h / 2, w, h, Math.min(12, r[3] * 0.16)); ctx.fillStyle = mixHex(CL_SLOT, clCol(e), ea, a); ctx.fill();
    wText(ctx, String(i), r[0] + (i + 0.5) * c, cy + 1, { px, family: MONO, weight: 600, color: C.bg, a: 0.5 * a * ea, align: 'center' });
  });
  const g = Math.max(lit, glow), fx = r[0] - 4, fy = r[1] - 4, fw = r[2] + 8, fh = r[3] + 8;
  if (glow > 0.01) {   // pointed at: the glow goes outward only, so that the slots keep their plain ground and their numbers stay sharp
    ctx.save(); rr(ctx, fx, fy, fw, fh, 7); ctx.rect(fx - 90, fy - 90, fw + 180, fh + 180); ctx.clip('evenodd');
    ctx.shadowColor = hexA(C.accent, 0.95 * glow * a); ctx.shadowBlur = 34 * glow; ctx.lineWidth = 4.5; ctx.strokeStyle = hexA(C.accent, a); rr(ctx, fx, fy, fw, fh, 7); ctx.stroke(); ctx.stroke(); ctx.restore();
  }
  ctx.save(); if (lit > 0.01) { ctx.shadowColor = hexA(C.accent, 0.9 * lit * a); ctx.shadowBlur = 22 * lit; }
  ctx.lineWidth = 3 + 1.5 * g; ctx.strokeStyle = hexA(C.accent, a); rr(ctx, fx, fy, fw, fh, 7); ctx.stroke(); ctx.restore();
}
const clGrow = (r, k) => [r[0] + (r[2] * (1 - k)) / 2, r[1] + (r[3] * (1 - k)) / 2, r[2] * k, r[3] * k];   // k times its size, about its middle
// What a grid is told about the list in it: how much it is there, or that and what is in it ({ a, list, lit, ea }).
const clHasOf = (has) => (typeof has === 'number' ? { a: has, list: [] } : { list: [], ...has });
// The grid every cache has, the same size and at the same place in each: a name over the left end of a strip of
// cells, wider than the list, which is its middle three (has: the list in it). (cx, top) is the middle of its top
// edge. Memory has the same cells, many more of them (n in a row, an odd number; rows of them if asked): the list is
// the middle three of its first row. Returns the list's place.
function clGrid(ctx, cx, top, name, has, a, n = CL.n, rows = 1) {
  const x = cx - (n * CL.cw) / 2, y = top + 27, h = clHasOf(has);
  wText(ctx, name, x, top + 8, { px: 20, family: MONO, color: C.muted, a });
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) drawCell(ctx, x + (i + 0.5) * CL.cw, y + (j + 0.5) * CL.ch, CL.cw, CL.ch, { a, wall: C.dim });   // its own cells, the same in every cache: there, and with nothing in them
  const r = [x + ((n - 3) / 2) * CL.cw, y, 3 * CL.cw, CL.ch]; clList(ctx, r, h.a * a, h.list, h); return r;
}
// A cache: a bar with the grid in its middle.
function clBar(ctx, r, name, has, a, fill = C.panel) {
  rr(ctx, r[0], r[1], r[2], r[3], 12); ctx.fillStyle = hexA(fill, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  return clGrid(ctx, r[0] + r[2] / 2, r[1] + (r[3] - 79) / 2, name, has, a);
}
// GPU memory, as the video draws it, a block with pins; its cells from end to end.
const clOdd = (w) => { const n = Math.floor(w / CL.cw); return n % 2 ? n : n - 1; };   // how many cells fit in a width (an odd number, so the list is in the middle)
// where its cells are: how many in a row, their left end, the top of its grid (the name's line), the height of the
// middle of its first row, and the list's place
function clMemAt(r, rows = 1) {
  const n = clOdd(r[2] - 80), top = r[1] + (r[3] - 27 - rows * CL.ch) / 2, x = r[0] + r[2] / 2 - (n * CL.cw) / 2;
  return { n, x, top, cy: top + 27 + CL.ch / 2, list: [x + ((n - 3) / 2) * CL.cw, top + 27, 3 * CL.cw, CL.ch] };
}
function clMem(ctx, r, has, a, rows = 1) {
  if (a <= 0.003) return clMemAt(r, rows).list;
  ctx.strokeStyle = hexA(C.line2, a); ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
  for (let i = 0; i < 34; i++) { const px = r[0] + 30 + i * ((r[2] - 60) / 33); ctx.moveTo(px, r[1] + r[3]); ctx.lineTo(px, r[1] + r[3] + 16); }
  ctx.stroke(); ctx.lineCap = 'round';
  rr(ctx, r[0], r[1], r[2], r[3], 16); ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  return clGrid(ctx, r[0] + r[2] / 2, r[1] + (r[3] - 27 - rows * CL.ch) / 2, 'GPU memory', has, a, clOdd(r[2] - 80), rows);
}
// What is on the same SM: a frame round it.
function clFrame(ctx, r, a, fill = 0.3) {
  if (a <= 0.003) return;
  rr(ctx, r[0], r[1], r[2], r[3], 22); ctx.fillStyle = hexA(C.paper, fill * a); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg2, 0.6 * a); ctx.stroke();
}
function clWire(ctx, x0, y0, x1, y1, col, a) { ctx.strokeStyle = hexA(col, a); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
// The copies on their way (cp, 0 to 1), with what is in the list: from memory up into the L2 cache, and from there
// into each L1 cache (B, C and D).
const clHas = (cp) => ({ l2: seg(cp, 0.36, 0.48), l1: [0, 1].map((k) => seg(cp, 0.84 + k * 0.06, 0.94 + k * 0.06)) });
function clCopies(ctx, at, cp, a, list = []) {
  if (cp <= 0.003 || cp >= 1) return;
  const u = seg(cp, 0.04, 0.4, linear); if (u > 0 && u < 1) clList(ctx, lerpRect(at.mem, at.l2, smooth(u)), a * seg(u, 0, 0.15), list);
  at.l1.forEach((r, k) => { const v = seg(cp, 0.5 + k * 0.06, 0.86 + k * 0.06, linear); if (v > 0 && v < 1) clList(ctx, lerpRect(at.l2, r, smooth(v)), a * seg(v, 0, 0.15), list); });
}

// A, the floor plan, which the video uses. An SM is a box: its threads on top, its L1 cache a bar along its bottom. The
// SMs stand over memory (no L2 cache between: Erfan, 25 Dec), with a lane between them and it: what goes between a
// cache and memory goes along a line in that lane. cx: its middle; top: its top edge; s: the cards' scale.
// cards: the middle of each thread's card by band (blue, yellow, pink); of: the SM each is on, which is also its L1
// cache: blue alone on the first, pink and yellow together on the second; lane: the height that line is at.
function clPlanGeo(cx, top, s, over = 30, lane = 84) {   // over: how far memory reaches out past the SMs on each side; lane: the gap between the SMs and memory
  const cw = TH.card.w * s, chh = (TH.card.h + 68) * s, pad = 16, gap = 28, w1 = cw + 2 * pad, w2 = 2 * cw + 3 * pad, x1 = cx - (w1 + gap + w2) / 2, x2 = x1 + w1 + gap;
  const hh = pad + chh + 14 + CL.bar + pad, yb = top + pad + chh + 14, y3 = top + hh + lane;
  return { s, cardTop: top + pad, cards: [x1 + pad + cw / 2, x2 + 2 * pad + 1.5 * cw, x2 + pad + cw / 2], of: [0, 1, 1], sm: [[x1, top, w1, hh], [x2, top, w2, hh]], lane: top + hh + lane / 2,
    l1: [[x1 + pad, yb, w1 - 2 * pad, CL.bar], [x2 + pad, yb, w2 - 2 * pad, CL.bar]], mem: [x1 - over, y3, w1 + gap + w2 + 2 * over, 27 + CL.rows * CL.ch + 32] };
}
function clPlanFrames(ctx, G, a) { G.sm.forEach((r) => clFrame(ctx, r, a)); }
// the caches and memory (S: the list in memory and in each L1 cache, as clHasOf reads it), and the line between
// them; returns the list's places. memA: how much memory itself is drawn here (the video draws it itself, on its
// way from where it was: thMemMorph)
function clPlanCaches(ctx, G, a, S, memA = a) {
  if (a <= 0.003) return null;
  const xs = G.sm.map((r) => r[0] + r[2] / 2), bx = G.mem[0] + G.mem[2] / 2;
  ctx.strokeStyle = hexA(C.fg2, 0.5 * a); ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath();
  G.sm.forEach((r, k) => { ctx.moveTo(xs[k], r[1] + r[3]); ctx.lineTo(xs[k], G.lane); });
  ctx.moveTo(Math.min(...xs), G.lane); ctx.lineTo(Math.max(...xs), G.lane); ctx.moveTo(bx, G.lane); ctx.lineTo(bx, G.mem[1]); ctx.stroke();
  const l1 = G.l1.map((r, k) => clBar(ctx, r, 'L1 cache', S.l1[k], a));
  return { l1, mem: clMem(ctx, G.mem, S.mem, memA, CL.rows) };
}
// A point a fraction u of the way along a line of points, by length.
function clAlong(pts, u) {
  const d = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])); let left = clamp(u, 0, 1) * d.reduce((sum, v) => sum + v, 0);
  for (let i = 0; i < d.length; i++) { if (left <= d[i] || i === d.length - 1) { const t = d[i] ? Math.min(1, left / d[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; } left -= d[i]; }
  return pts[0];
}
// The way between memory and L1 cache k: up out of the list in memory into the lane, along it, and up into the
// cache's list (the middles of where the list is on that way). clOnBus: the list a fraction v of that way (0: in
// memory, 1: in the cache); it is the same size in both.
const clMid = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];
const clBus = (G, at, k) => { const m = clMid(at.mem), c = clMid(at.l1[k]); return [m, [m[0], G.lane], [c[0], G.lane], c]; };
const clOnBus = (G, at, k, v) => { const [x, y] = clAlong(clBus(G, at, k), v); return [x - at.mem[2] / 2, y - at.mem[3] / 2, at.mem[2], at.mem[3]]; };
// "copies of it sit in caches (copies into cache levels)": from memory into each L1 cache, "both done at the same time
// and doesn't have to follow the lines, just move them into place" (Erfan, 26 Dec)
const clPlanHas = (cp) => [0, 1].map(() => seg(cp, 0.8, 0.94));
function clPlanCopies(ctx, G, at, cp, a, list = [], ea = 1) {
  if (cp <= 0.003 || cp >= 1) return;
  const v = seg(cp, 0.05, 0.86, linear); if (v > 0 && v < 1) at.l1.forEach((r) => clList(ctx, lerpRect(at.mem, r, smooth(v)), a * Math.min(seg(v, 0, 0.12), 1), list, { ea }));
}

// The four layouts. Each draws itself and returns where the list is at each level, for the copies that travel between them.
const CL_LAYOUTS = {
  plan(ctx, a, S) {
    const G = clPlanGeo(W / 2, TH.tier.top, TH.tier.s, TH.tier.over, TH.tier.lane);
    clPlanFrames(ctx, G, a); [0, 2, 1].forEach((b) => clCard(ctx, G.cards[b], G.cardTop, G.s, b, a));
    return { G, ...clPlanCaches(ctx, G, a, { mem: S.list, l1: S.l1 }) };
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
    return { l1, l2, mem: clGrid(ctx, W / 2, y0 + hSM + 36 + CL.bar + 22, 'GPU memory', S.list, a, clOdd(inner)) };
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
  const a = wFade(t, CL.T), cp = seg(t, CL.mark[1], CL.mark[2], linear), plan = kind === 'plan', has = plan ? { l1: clPlanHas(cp) } : clHas(cp), full = (v) => ({ a: v, list: CL.all });
  const at = CL_LAYOUTS[kind](ctx, a, { list: full(seg(t, CL.mark[0], CL.mark[0] + 0.7)), l2: full(has.l2 || 0), l1: has.l1.map(full) });
  if (plan) clPlanCopies(ctx, at.G, at, cp, a, CL.all); else clCopies(ctx, at, cp, a, CL.all);
}
const clMoments = () => CL.mark;
defWay('w-cache', 'NVIDIA\u2019s floor plan, as the video has it now', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'plan'), clMoments);
defWay('w-cache', 'the tree, with a frame round each SM', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'tree'), clMoments);
defWay('w-cache', 'boxes in boxes: a box shares its cache', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'nest'), clMoments);
defWay('w-cache', 'cores in their SM, the code above', CL.T, (ctx, t) => drawCacheLayout(ctx, t, 'cores'), clMoments);
