// ---------- ways of showing that fragments are threads ----------

// ---- a timeline of the threads ----
// Six threads, time running to the right. Every bar is one run of the pixel's code, in the colour of the sheet it is
// for; the bars start as the sheets are drawn. The four runs for one pixel are picked out: they overlap in time, and
// whenever one of them is running it is joined to that pixel's one array.
const TL = { T: 12, x0: 480, x1: 1800, end: 7.6, y0: 200, lane: 92, bh: 58, s0: 0.7, s1: 8.4, focus: [3, 2], drawn: [[1, 0.3], [0, 1.5], [3, 2.9], [2, 4.3]],
  // lane, colour, from, to, and 1 for the four runs of the pixel picked out
  bars: [[0, 1, 0.3, 2.5], [1, 1, 0.45, 2.9, 1], [2, 1, 0.6, 2.3], [3, 0, 1.5, 3.9, 1], [4, 0, 1.65, 3.6], [5, 0, 1.8, 4.2], [2, 0, 2.55, 4.4], [0, 3, 2.9, 5.3, 1], [1, 3, 3.2, 5.0], [4, 3, 3.9, 6.2], [5, 3, 4.5, 6.8],
    [3, 2, 4.3, 6.4, 1], [2, 2, 4.7, 6.9], [1, 2, 5.3, 7.2], [0, 2, 5.6, 7.3]] };
function drawTimeline(ctx, t) {
  const X = (s) => lerp(TL.x0, TL.x1, s / TL.end), now = TL.end * seg(t, TL.s0, TL.s1, linear), laneY = (i) => TL.y0 + i * TL.lane, ax = 1140, ay = 900, cw = 112, ch = 88;
  ctx.save(); ctx.globalAlpha *= wFade(t, TL.T); ctx.lineCap = 'round';
  // the screen, small: each sheet lights the pixels it covers as it is drawn; one pixel is picked out
  const g = 34, sx = 70, sy = 330;
  for (let r = 0; r < PT.rows; r++) for (let c = 0; c < PT.cols; c++) {
    ctx.fillStyle = C.panel; ctx.fillRect(sx + c * g, sy + r * g, g, g);
    for (const [q, at] of TL.drawn) { const o = PT.objs.find((v) => v.q === q), f = ptCovers(o, c, r) ? bump(now, at - 0.05, 1.0) : 0; if (f > 0) { ctx.fillStyle = hexA(OIT.cols[q], 0.55 * f); ctx.fillRect(sx + c * g, sy + r * g, g, g); } }
    ctx.lineWidth = 1; ctx.strokeStyle = C.line2; ctx.strokeRect(sx + c * g, sy + r * g, g, g);
  }
  const fp = [sx + (TL.focus[0] + 0.5) * g, sy + (TL.focus[1] + 0.5) * g];
  ctx.lineWidth = 3.5; ctx.strokeStyle = C.fg; ctx.strokeRect(fp[0] - g / 2, fp[1] - g / 2, g, g);
  // that pixel's array, joined to it round the outside
  ctx.strokeStyle = hexA(C.fg, 0.35); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(fp[0], fp[1] + g / 2); ctx.lineTo(fp[0], ay); ctx.lineTo(ax - 2 * cw - 22, ay); ctx.stroke();
  const active = TL.bars.filter((b) => b[4] && now >= b[2] && now <= b[3]);
  wArray(ctx, ax, ay, cw, ch, 4, [], { lit: active.length ? 1 : 0, outline: 1, time: t });
  // the threads and their runs, as far as time has got
  for (let i = 0; i < 6; i++) { wThread(ctx, 410, laneY(i), 54, null); ctx.strokeStyle = hexA(C.fg, 0.07); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(TL.x0, laneY(i)); ctx.lineTo(TL.x1, laneY(i)); ctx.stroke(); }
  for (const [lane, q, from, to, pick] of TL.bars) {
    if (now <= from) continue;
    const x = X(from), w = Math.max(6, X(Math.min(to, now)) - x), y = laneY(lane) - TL.bh / 2;
    rr(ctx, x, y, w, TL.bh, 10); ctx.fillStyle = hexA(OIT.cols[q], pick ? 1 : 0.3); ctx.fill();
    if (pick) { ctx.lineWidth = 3; ctx.strokeStyle = C.fg; ctx.stroke(); if (w > 40) { ctx.lineWidth = 3; ctx.strokeStyle = C.bg; ctx.strokeRect(x + 14, laneY(lane) - 9, 18, 18); } }
  }
  for (const [lane, q] of active) { ctx.strokeStyle = hexA(OIT.cols[q], 0.9); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(X(now), laneY(lane) + TL.bh / 2); ctx.lineTo(ax, ay - ch / 2 - 14); ctx.stroke(); }
  // now
  if (now < TL.end) { ctx.strokeStyle = hexA(C.fg, 0.75); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(now), TL.y0 - 62); ctx.lineTo(X(now), laneY(5) + 52); ctx.stroke(); }
  ctx.strokeStyle = hexA(C.muted, 0.8); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(TL.x0, laneY(5) + 70); ctx.lineTo(TL.x1, laneY(5) + 70); ctx.moveTo(TL.x1 - 14, laneY(5) + 60); ctx.lineTo(TL.x1, laneY(5) + 70); ctx.lineTo(TL.x1 - 14, laneY(5) + 80); ctx.stroke();
  wText(ctx, 'time', TL.x1 - 26, laneY(5) + 98, { px: 26, align: 'right' });
  ctx.restore();
}

// ---- the same code, four times ----
// One pixel with four sheets over it, and the pixel's code once for each of them: four threads, each on its own line
// of the same three, none waiting for another. Every load and every store goes to the pixel's one array.
const SX = { T: 12, order: [1, 0, 3, 2], t0: 0.8, gap: 1.0, lines: ['a = load(pixel)', 'insert(a, me)', 'store(pixel, a)'], dur: [[1.3, 1.5, 1.1], [1.6, 1.0, 1.4], [1.0, 1.7, 1.2], [1.4, 1.2, 1.0]], ax: 1130, ay: 900, cw: 120, ch: 92 };
function drawSameCode(ctx, t) {
  ctx.save(); ctx.globalAlpha *= wFade(t, SX.T); ctx.lineCap = 'round';
  // the pixel, and what is drawn over it
  const pxc = [240, 420];
  ctx.fillStyle = C.panel; ctx.fillRect(pxc[0] - 80, pxc[1] - 80, 160, 160); ctx.lineWidth = 3; ctx.strokeStyle = C.fg; ctx.strokeRect(pxc[0] - 80, pxc[1] - 80, 160, 160);
  SX.order.forEach((q, k) => { const a = seg(t, SX.t0 + k * SX.gap, SX.t0 + k * SX.gap + 0.4); rr(ctx, pxc[0] - 96 + k * 22, pxc[1] - 20 - k * 26, 126, 96, 10); ctx.fillStyle = hexA(OIT.cols[q], 0.5 * a); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(OIT.cols[q], a); ctx.stroke(); });
  let lit = 0;
  SX.order.forEach((q, k) => {
    const cx = 640 + k * 340, top = 190, s0 = SX.t0 + k * SX.gap + 0.7, pop = backOut(clamp((t - s0 + 0.45) / 0.3, 0, 1)); if (pop <= 0.01) return;
    const ends = SX.dur[k].reduce((acc, d) => [...acc, acc[acc.length - 1] + d], [s0]), done = seg(t, ends[3], ends[3] + 0.4), link = [SX.ax + (k - 1.5) * 70, SX.ay - SX.ch / 2 - 14];
    ctx.save(); ctx.translate(cx, top + 210); ctx.scale(pop, pop); ctx.translate(-cx, -(top + 210)); ctx.globalAlpha *= 1 - 0.5 * done;
    drawCard(ctx, [cx - 150, top, 300, 420]); wThread(ctx, cx, top + 70, 72, q);
    SX.lines.forEach((line, i) => {
      const on = t >= ends[i] && t < ends[i + 1] ? 1 : 0, y = top + 190 + i * 78;
      if (on) { rr(ctx, cx - 138, y - 30, 276, 60, 8); ctx.fillStyle = hexA(OIT.cols[q], 0.3); ctx.fill(); }
      wText(ctx, line, cx - 126, y, { px: 27, family: MONO, color: on ? C.fg : C.muted });
    });
    ctx.restore();
    // its line to the array, and what travels on it: up for a load, down for a store
    ctx.strokeStyle = hexA(OIT.cols[q], 0.35 * (1 - 0.6 * done) * clamp(pop, 0, 1)); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, top + 420); ctx.lineTo(link[0], link[1]); ctx.stroke();
    [[0, 1], [2, 0]].forEach(([i, up]) => {
      const u = (t - ends[i]) / 0.7; if (u <= 0 || u >= 1) return;
      const v = up ? smooth(u) : 1 - smooth(u), x = lerp(cx, link[0], 1 - v), y = lerp(top + 420, link[1], 1 - v);
      ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fillStyle = OIT.cols[q]; ctx.fill(); lit = Math.max(lit, bump(u, 0, 1));
    });
  });
  wArray(ctx, SX.ax, SX.ay, SX.cw, SX.ch, 4, [], { lit, outline: 1, time: t });
  wText(ctx, 'pixel', SX.ax - 2 * SX.cw - 24, SX.ay, { px: 27, family: MONO, align: 'right' });
  ctx.restore();
}

// ---- a thread in the pixel for every sheet ----
// The screen from the front. Each sheet that is drawn leaves a thread in every pixel it covers: a pixel under three
// sheets ends up with three. Then one pixel is picked out and its four threads step out of it, over its one array.
const CN = { T: 13.5, cell: 108, x0: 110, y0: 216, draw: [1, 0, 3, 2], t0: 0.7, gap: 1.7, focus: [3, 2], sub: [[-25, -25], [25, -25], [-25, 25], [25, 25]] };
CN.tf = CN.t0 + 4 * CN.gap + 0.3;
function drawCount(ctx, t) {
  const { cell, x0, y0 } = CN, tOf = (q) => CN.t0 + CN.draw.indexOf(q) * CN.gap, [fc, fr] = CN.focus, foc = seg(t, CN.tf, CN.tf + 0.6), out = seg(t, CN.tf + 0.5, CN.tf + 1.5), arr = seg(t, CN.tf + 1.5, CN.tf + 2.0);
  const tx = (j) => 1200 + j * 150, ty = 400, ax = 1425, ay = 700, cw = 124, ch = 96;
  ctx.save(); ctx.globalAlpha *= wFade(t, CN.T); ctx.lineCap = 'round';
  for (let r = 0; r < PT.rows; r++) for (let c = 0; c < PT.cols; c++) {
    const x = x0 + c * cell, y = y0 + r * cell, me = c === fc && r === fr, dim = me ? 1 : 1 - 0.72 * foc, here = CN.draw.filter((q) => ptCovers(PT.objs.find((o) => o.q === q), c, r));
    ctx.fillStyle = hexA(C.panel, dim); ctx.fillRect(x, y, cell, cell);
    for (const q of here) { const f = bump(t, tOf(q) + 0.05, 1.0); if (f > 0) { ctx.fillStyle = hexA(OIT.cols[q], 0.4 * f * dim); ctx.fillRect(x, y, cell, cell); } }
    ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, dim); ctx.strokeRect(x, y, cell, cell);
    here.forEach((q, j) => {
      const k = backOut(clamp((t - tOf(q) - 0.55 - (c + r) * 0.03) / 0.3, 0, 1)); if (k <= 0) return;
      const from = [x + cell / 2 + CN.sub[j][0], y + cell / 2 + CN.sub[j][1]], m = me ? out : 0;
      wThread(ctx, lerp(from[0], tx(j), m), lerp(from[1], ty, m), lerp(40, 116, m) * k, q, { a: dim });
    });
  }
  ctx.lineWidth = 4.5; ctx.strokeStyle = hexA(C.fg, foc); ctx.strokeRect(x0 + fc * cell, y0 + fr * cell, cell, cell);
  if (arr > 0.003) {
    for (let j = 0; j < 4; j++) { ctx.strokeStyle = hexA(OIT.cols[CN.draw[j]], 0.7 * arr); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx(j), ty + 66); ctx.lineTo(ax + (j - 1.5) * 70, ay - ch / 2 - 14); ctx.stroke(); }
    wArray(ctx, ax, ay, cw, ch, 4, [], { a: arr, outline: 1, time: t });
  }
  ctx.restore();
}

defWay('w-threads', 'a timeline of the threads', TL.T, drawTimeline, () => TL.drawn.map(([, at]) => TL.s0 + ((at + 0.9) / TL.end) * (TL.s1 - TL.s0)).concat([TL.s1 + 0.2]));
defWay('w-threads', 'the same code, four times', SX.T, drawSameCode, () => SX.order.map((_, k) => SX.t0 + k * SX.gap + 1.2).concat([8.6]));
defWay('w-threads', 'a thread in the pixel for every sheet', CN.T, drawCount, () => [...CN.draw.map((_, k) => CN.t0 + k * CN.gap + 1.3), CN.tf + 2.2]);
