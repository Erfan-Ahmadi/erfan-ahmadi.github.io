// ---------- a thread for every pixel a quad covers (script beats 36b to 37b) ----------
// Drawn over the three quads picture, which by now has the camera view top left and the image's pixels under it, each
// with its empty list (the color arrays: they are no output image while the threads are working). Here: each quad in
// turn (blue, yellow, pink) tints the pixels it covers, and from every one of them a dot goes to a thread of its own
// among the GPU's threads on the right, which starts running: 96 of them in the end, all at the same time. Then one
// pixel location is picked out with its three threads, one from each quad (the camera view shows that pixel's ray and
// where it meets the quads); every other thread fades away, those three move into place, and each gets a
// card with the same three lines of code, each at its own line, all of them on that one pixel's list. It is the
// bench's 4D (pixels to a pool of threads) and then its 4B (the same code on each thread), for the three quads.
const TH = {
  pool: { x: 980, y: 280, cols: 12, s: 56, g: 12 },        // the GPU's threads: a slot for every pixel a quad covers
  band: [2, 1, 0],                                         // the quads in the order they get their threads: blue, yellow, pink
  card: { w: 252, h: 384, gap: 24 }, arr: { y: 800, cw: 110, ch: 88 },
  lines: ['a = load(pixel)', 'insert(a, me)', 'store(pixel, a)'], dur: [[1.3, 1.5, 1.1], [1.6, 1.0, 1.4], [1.0, 1.7, 1.2]], start: 0.5, lag: 0.45, period: 7.6,
};
// Every pixel every quad covers, in the order they get their threads: blue's row by row, then yellow's, then pink's.
let TH_FRAGS = null;
function thFrags() {
  if (TH_FRAGS) return TH_FRAGS;
  const G = tqGeo(1), [gx, gy] = TQ.grid, out = [], n = [0, 0, 0];
  TH.band.forEach((qi, b) => { for (let r = 0; r < gy; r++) for (let c = 0; c < gx; c++) if (tqRay(G, [(c + 0.5) / gx, (r + 0.5) / gy]).hits.some((hit) => hit.i === qi)) out.push({ b, qi, c, r, slot: out.length, j: n[b]++ }); });
  out.n = n;
  return (TH_FRAGS = out);
}
const thSlot = (i) => { const { x, y, cols, s, g } = TH.pool; return [x + (i % cols) * (s + g) + s / 2, y + Math.floor(i / cols) * (s + g) + s / 2]; };
const thRand = (i, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
// How much each quad's pixels are the ones getting their threads right now (pink, yellow, blue): for the camera view,
// which holds the other two quads back meanwhile.
const thNow = (frag) => { const act = frag.map((p) => seg(p, 0, 0.1) * (1 - seg(p, 0.85, 1))); return [act[2], act[1], act[0]]; };
// q: a (how far it is in), in (the picture moved to the threads' layout), pool (the GPU's threads in), frag (blue's,
// yellow's, pink's pixels getting their threads, each 0 to 1), all (the total written out, and all the threads lit
// together once: 0 to 1), focus (one pixel location picked out: the second ray pixel),
// cards (every other thread gone, its three moved into place, a card for each), time (what the running threads go
// by), code (what the cards' lines go by).
function thDraw(ctx, q) {
  if (q.a <= 0.003) return;
  const F = thFrags(), [gx, gy] = TQ.grid, [x, y, w, h] = lerpRect(TQ.wide.out, TQ.work.out, smooth(clamp(q.in, 0, 1))), cw = w / gx, ch = h / gy;
  const foc = q.focus, cards = q.cards, dim = 1 - 0.78 * foc, [fc, fr] = TQ.pix[1], poolA = clamp(q.pool ?? 1, 0, 1), { s, cols, g } = TH.pool;
  const others = 1 - seg(cards, 0, 0.3), moved = seg(cards, 0.3, 0.66), ring = foc * (1 - seg(cards, 0.28, 0.45));   // 37b: every other thread fades away, then the three move into place
  const colOf = (f) => OIT.cols[TQ.cols[f.qi]], cellAt = (f) => [x + (f.c + 0.5) * cw, y + (f.r + 0.5) * ch], mine = (f) => f.c === fc && f.r === fr;
  // how far a pixel's dot is on its way to its thread: they set off one after another
  const goOf = (f) => { const p = q.frag[f.b], lag = 0.03; return clamp(((p - 0.15) / 0.75) * (1 + lag * (F.n[f.b] - 1)) - f.j * lag, 0, 1); };
  ctx.save(); ctx.globalAlpha *= q.a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // a quad tints the pixels it covers while their dots set off
  for (const f of F) { const p = q.frag[f.b], stamp = 0.42 * seg(p, 0, 0.1) * (1 - seg(p, 0.55, 0.95)); if (stamp > 0.003) { ctx.fillStyle = hexA(colOf(f), stamp); ctx.fillRect(x + f.c * cw + 1, y + f.r * ch + 1, cw - 2, ch - 2); } }
  wText(ctx, 'GPU threads', TH.pool.x + 2, TH.pool.y - 20, { px: 26, color: C.fg2, a: poolA });
  // how many there are: each quad's number goes up as its dots land (28, 40, 28), then the total
  const landed = [0, 0, 0]; for (const f of F) if (goOf(f) >= 0.96) landed[f.b]++;
  const all = clamp(q.all || 0, 0, 1), pulse = Math.sin(Math.PI * all), right = TH.pool.x + cols * (s + g) - g, ty = TH.pool.y - 20;
  const countA = poolA * (1 - 0.6 * foc) * (1 - seg(cards, 0, 0.3)), num = (text, x, color, a, weight = 500) => wText(ctx, text, x, ty, { px: 26, family: MONO, color, a: countA * a, align: 'right', weight });
  [0, 1, 2].forEach((b) => {
    const a = seg(q.frag[b], 0.12, 0.25); if (a <= 0.003) return;
    num(String(landed[b]), right - 213 + b * 71, OIT.cols[TQ.cols[TH.band[b]]], a);
    if (b) num('+', right - 256 + b * 71, C.muted, a);
  });
  num('=', right - 43, C.muted, seg(all, 0, 0.3)); num(String(F.length), right, C.fg, seg(all, 0, 0.3), 650);

  const top = TH.pool.y + 14, chipY = top + 62, cardX = (b) => TH.pool.x + TH.card.w / 2 + b * (TH.card.w + TH.card.gap);
  const popOf = (b) => backOut(seg(cards, 0.62 + b * 0.05, 0.86 + b * 0.05, linear));
  const inCard = (b, draw) => { const cx = cardX(b), pop = popOf(b); if (pop <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(pop, 0, 1); ctx.translate(cx, top + TH.card.h / 2); ctx.scale(pop, pop); ctx.translate(-cx, -(top + TH.card.h / 2)); draw(cx); ctx.restore(); };
  // the three cards, under the threads that have moved to them
  if (cards > 0.003) for (let b = 0; b < 3; b++) inCard(b, (cx) => drawCard(ctx, [cx - TH.card.w / 2, top, TH.card.w, TH.card.h]));
  // the GPU's threads: empty slots, and the ones a pixel has reached, which run (three lines, one of them lit, each at its own pace)
  F.forEach((f, i) => {
    const me = mine(f), a = poolA * (me ? 1 : dim * others); if (a <= 0.003) return;
    const S = thSlot(i), busy = seg(goOf(f), 0.92, 1), col = colOf(f), at = me ? [lerp(S[0], cardX(f.b), moved), lerp(S[1], chipY, moved)] : S, size = me ? lerp(s, 68, moved) : s;
    rr(ctx, at[0] - size / 2, at[1] - size / 2, size, size, size * 0.19); ctx.fillStyle = mixHex(C.paper, col, (me ? lerp(0.34 + 0.5 * pulse, 1, moved) : 0.34 + 0.5 * pulse) * busy, a); ctx.fill();
    ctx.lineWidth = 2; ctx.setLineDash(busy > 0.02 ? [] : [6, 6]); ctx.strokeStyle = busy > 0.02 ? hexA(col, a) : hexA(C.muted, 0.6 * a); ctx.stroke(); ctx.setLineDash([]);
    const bars = busy * a * (me ? 1 - seg(moved, 0.5, 1) : 1);
    if (bars > 0.003) {
      const lit = Math.floor(q.time * (0.9 + 0.8 * thRand(i)) + 3 * thRand(i, 1)) % 3;
      for (let n = 0; n < 3; n++) { rr(ctx, at[0] - 15, at[1] + (n - 1) * 12 - 2.5, 30, 5, 2.5); ctx.fillStyle = n === lit ? hexA(C.fg, 0.95 * bars) : hexA(col, 0.6 * bars); ctx.fill(); }
    }
    if (me && ring > 0.003) {   // picked out: a ring, and a line to its pixel
      const D = cellAt(f);
      ctx.strokeStyle = hexA(col, 0.6 * ring); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(D[0] + cw / 2, D[1]); ctx.lineTo(at[0] - size / 2 - 9, at[1]); ctx.stroke();
      rr(ctx, at[0] - size / 2 - 7, at[1] - size / 2 - 7, size + 14, size + 14, size * 0.19 + 6); ctx.lineWidth = 3.5; ctx.strokeStyle = hexA(C.fg, ring); ctx.stroke();
    }
  });
  // the dots on their way from pixel to thread
  for (const f of F) {
    const go = goOf(f); if (go <= 0 || go >= 1) continue;
    const D = cellAt(f), S = thSlot(f.slot), P = quad(D, [(D[0] + S[0]) / 2, Math.min(D[1], S[1]) - 110], S, smooth(go));
    ctx.beginPath(); ctx.arc(P[0], P[1], 7, 0, TAU); ctx.fillStyle = colOf(f); ctx.fill();
  }

  // one pixel location: its three threads on three cards, the same three lines on each, and the pixel's one list
  if (cards > 0.003) {
    const u = q.code % TH.period, ax = TH.pool.x + (cols * (s + g) - g) / 2, { y: ay, cw: acw, ch: ach } = TH.arr, arrA = seg(cards, 0.82, 1), run = cards >= 1;
    let lit = 0;
    F.filter(mine).forEach((f) => {
      const b = f.b, cx = cardX(b), col = colOf(f), pop = clamp(popOf(b), 0, 1); if (pop <= 0.01) return;
      const s0 = TH.start + b * TH.lag, ends = TH.dur[b].reduce((acc, d) => [...acc, acc[acc.length - 1] + d], [s0]), link = [ax + (b - 1) * 80, ay - ach / 2 - 14];
      inCard(b, () => TH.lines.forEach((line, i) => {
        const on = run && u >= ends[i] && u < ends[i + 1], ly = top + 172 + i * 72;
        if (on) { rr(ctx, cx - 116, ly - 27, 232, 54, 8); ctx.fillStyle = hexA(col, 0.3); ctx.fill(); }
        wText(ctx, line, cx - 104, ly, { px: 23, family: MONO, color: on ? C.fg : C.muted });
      }));
      // its line to the list, and what travels on it: up for a load, down for a store
      ctx.strokeStyle = hexA(col, 0.35 * arrA); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, top + TH.card.h); ctx.lineTo(link[0], link[1]); ctx.stroke();
      if (run) [[0, 1], [2, 0]].forEach(([i, up]) => {
        const v0 = (u - ends[i]) / 0.7; if (v0 <= 0 || v0 >= 1) return;
        const v = up ? smooth(v0) : 1 - smooth(v0);
        ctx.beginPath(); ctx.arc(lerp(cx, link[0], 1 - v), lerp(top + TH.card.h, link[1], 1 - v), 10, 0, TAU); ctx.fillStyle = col; ctx.fill(); lit = Math.max(lit, bump(v0, 0, 1));
      });
    });
    wArray(ctx, ax, ay, acw, ach, 3, [], { a: arrA, lit, outline: 1, time: q.code });
    wText(ctx, 'pixel', ax - 1.5 * acw - 24, ay, { px: 27, family: MONO, align: 'right', a: arrA });
    // the list is that pixel's
    ctx.strokeStyle = hexA(C.fg, 0.4 * arrA); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + (fc + 1) * cw, y + (fr + 0.5) * ch); ctx.lineTo(ax - 1.5 * acw - 118, ay - 4); ctx.stroke();
  }
  ctx.restore();
}
