// ---------- a thread for each quad's pixel (script beats 36b to 37b) ----------
// Left: the image's pixel grid, moved over from where the lists were. Each quad in turn (blue, yellow, pink) marks
// the pixels it covers, a dot in each, and every dot gets a thread of its own among the GPU's threads on the right,
// which starts running: 96 of them in the end, all at the same time. Then one pixel location is picked out with its
// three threads, one from each quad, and those three turn into cards with the same three lines of code, each at its
// own line, all of them on that one pixel's list. It is the bench's 4D (pixels to a pool of threads) and then its 4B
// (the same code on each thread), drawn for the three quads and driven by the video's state.
const TH = {
  scr: [40, 290, 960, 540],                                // the pixel grid, once it has moved to the left
  pool: { x: 1064, y: 290, cols: 12, s: 56, g: 12 },       // the GPU's threads: a slot for each quad's pixel
  band: [2, 1, 0],                                         // the quads in the order they get their threads: blue, yellow, pink
  focus: [10, 4],                                          // the pixel location that is picked out (all three quads cover it)
  card: { w: 252, h: 384, gap: 24 }, arr: { y: 800, cw: 110, ch: 88 },
  lines: ['a = load(pixel)', 'insert(a, me)', 'store(pixel, a)'], dur: [[1.3, 1.5, 1.1], [1.6, 1.0, 1.4], [1.0, 1.7, 1.2]], start: 1.4, lag: 0.45, period: 8.6,
};
// Every quad's pixels, in the order they get their threads: blue's row by row, then yellow's, then pink's.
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
// q: a (how far the picture is in), in (the grid moved from the lists' place to the left, and the threads in),
// frag (blue's, yellow's, pink's pixels getting their threads, each 0 to 1), focus (one pixel location picked out),
// cards (its three threads turned into the three cards), time (what the running threads go by), code (what the
// cards' lines go by).
function thDraw(ctx, q) {
  if (q.a <= 0.003) return;
  const F = thFrags(), [gx, gy] = TQ.grid, [x, y, w, h] = lerpRect(TQ.wide.out, TH.scr, smooth(clamp(q.in, 0, 1))), cw = w / gx, ch = h / gy, k = cw / 60;
  const foc = q.focus, cards = q.cards, dim = 1 - 0.78 * foc, [fc, fr] = TH.focus, poolA = seg(q.in, 0.45, 1), others = 1 - seg(cards, 0, 0.35), { s, cols, g } = TH.pool;
  const colOf = (f) => OIT.cols[TQ.cols[f.qi]], dotAt = (f) => [x + (f.c + 0.27 + 0.23 * f.b) * cw, y + (f.r + 0.5) * ch], mine = (f) => f.c === fc && f.r === fr;
  // how far a pixel's dot is on its way to its thread: they set off one after another
  const goOf = (f) => { const p = q.frag[f.b], lag = 0.03; return clamp(((p - 0.15) / 0.75) * (1 + lag * (F.n[f.b] - 1)) - f.j * lag, 0, 1); };
  ctx.save(); ctx.globalAlpha *= q.a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // the image's pixels; a quad tints the ones it covers while their dots set off
  ctx.fillStyle = C.panel; ctx.fillRect(x, y, w, h);
  for (const f of F) { const p = q.frag[f.b], stamp = 0.4 * seg(p, 0, 0.1) * (1 - seg(p, 0.5, 0.95)); if (stamp > 0.003) { ctx.fillStyle = hexA(colOf(f), stamp); ctx.fillRect(x + f.c * cw, y + f.r * ch, cw, ch); } }
  ctx.beginPath();
  for (let i = 1; i < gx; i++) { ctx.moveTo(x + i * cw, y); ctx.lineTo(x + i * cw, y + h); }
  for (let j = 1; j < gy; j++) { ctx.moveTo(x, y + j * ch); ctx.lineTo(x + w, y + j * ch); }
  ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.fg, 0.2); ctx.stroke();
  ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.fg2, 0.8); ctx.strokeRect(x, y, w, h);
  wText(ctx, 'output image', x + 2, y - 20, { px: 26, color: C.fg2, a: seg(q.in, 0.1, 0.5) });
  wText(ctx, 'GPU threads', TH.pool.x + 2, TH.pool.y - 20, { px: 26, color: C.fg2, a: poolA });
  // each quad's pixel: a dot that stays in the pixel
  for (const f of F) {
    const pop = backOut(clamp((q.frag[f.b] - 0.02 - f.j * 0.0015) / 0.08, 0, 1)); if (pop <= 0.01) continue;
    const [dx, dy] = dotAt(f); ctx.beginPath(); ctx.arc(dx, dy, 6.5 * k * pop, 0, TAU); ctx.fillStyle = hexA(colOf(f), mine(f) ? 1 : dim); ctx.fill();
  }
  if (foc > 0.003) { ctx.lineWidth = 4; ctx.strokeStyle = hexA(C.fg, foc); ctx.strokeRect(x + fc * cw, y + fr * ch, cw, ch); }

  // the GPU's threads: empty slots, and the ones a pixel has reached, which run (three lines, one of them lit, each at its own pace)
  const cardX = (b) => TH.pool.x + TH.card.w / 2 + b * (TH.card.w + TH.card.gap), top = TH.pool.y + 14, chipY = top + 62, moved = smooth(seg(cards, 0, 0.7));
  const popOf = (b) => backOut(seg(cards, 0.3 + b * 0.06, 0.72 + b * 0.06, linear));
  const inCard = (b, draw) => { const cx = cardX(b), pop = popOf(b); if (pop <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(pop, 0, 1); ctx.translate(cx, top + TH.card.h / 2); ctx.scale(pop, pop); ctx.translate(-cx, -(top + TH.card.h / 2)); draw(cx); ctx.restore(); };
  // the three cards, under the threads that come over to them from their slots
  if (cards > 0.003) for (let b = 0; b < 3; b++) inCard(b, (cx) => drawCard(ctx, [cx - TH.card.w / 2, top, TH.card.w, TH.card.h]));
  F.forEach((f, i) => {
    const me = mine(f), a = poolA * (me ? 1 : dim * others); if (a <= 0.003) return;
    const S = thSlot(i), busy = seg(goOf(f), 0.92, 1), col = colOf(f), at = me ? [lerp(S[0], cardX(f.b), moved), lerp(S[1], chipY, moved)] : S, size = me ? lerp(s, 68, moved) : s;
    rr(ctx, at[0] - size / 2, at[1] - size / 2, size, size, size * 0.19); ctx.fillStyle = mixHex(C.paper, col, (me ? lerp(0.34, 1, moved) : 0.34) * busy, a); ctx.fill();
    ctx.lineWidth = 2; ctx.setLineDash(busy > 0.02 ? [] : [6, 6]); ctx.strokeStyle = busy > 0.02 ? hexA(col, a) : hexA(C.muted, 0.6 * a); ctx.stroke(); ctx.setLineDash([]);
    const bars = busy * a * (me ? 1 - seg(cards, 0, 0.3) : 1);
    if (bars > 0.003) {
      const lit = Math.floor(q.time * (0.9 + 0.8 * thRand(i)) + 3 * thRand(i, 1)) % 3;
      for (let n = 0; n < 3; n++) { rr(ctx, at[0] - 15, at[1] + (n - 1) * 12 - 2.5, 30, 5, 2.5); ctx.fillStyle = n === lit ? hexA(C.fg, 0.95 * bars) : hexA(col, 0.6 * bars); ctx.fill(); }
    }
    if (me && foc > 0.003) {
      const ring = foc * (1 - seg(cards, 0, 0.3)), D = dotAt(f);   // the ring and the line to its pixel go as the thread leaves its slot
      if (ring > 0.003) {
        ctx.strokeStyle = hexA(col, 0.55 * ring); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(D[0], D[1]); ctx.lineTo(at[0] - size / 2 - 9, at[1]); ctx.stroke();
        rr(ctx, at[0] - size / 2 - 7, at[1] - size / 2 - 7, size + 14, size + 14, size * 0.19 + 6); ctx.lineWidth = 3.5; ctx.strokeStyle = hexA(C.fg, ring); ctx.stroke();
      }
    }
  });
  // the dots on their way from pixel to thread
  for (const f of F) {
    const go = goOf(f); if (go <= 0 || go >= 1) continue;
    const D = dotAt(f), S = thSlot(f.slot), P = quad(D, [(D[0] + S[0]) / 2, Math.min(D[1], S[1]) - 110], S, smooth(go));
    ctx.beginPath(); ctx.arc(P[0], P[1], 7, 0, TAU); ctx.fillStyle = colOf(f); ctx.fill();
  }

  // one pixel location: its three threads on three cards, the same three lines on each, and the pixel's one list
  if (cards > 0.003) {
    const u = q.code % TH.period, ax = TH.pool.x + (cols * (s + g) - g) / 2, { y: ay, cw: acw, ch: ach } = TH.arr;
    let lit = 0;
    F.filter(mine).forEach((f) => {
      const b = f.b, cx = cardX(b), col = colOf(f), pop = clamp(popOf(b), 0, 1); if (pop <= 0.01) return;
      const s0 = TH.start + b * TH.lag, ends = TH.dur[b].reduce((acc, d) => [...acc, acc[acc.length - 1] + d], [s0]), link = [ax + (b - 1) * 80, ay - ach / 2 - 14];
      inCard(b, () => TH.lines.forEach((line, i) => {
        const on = u >= ends[i] && u < ends[i + 1], ly = top + 172 + i * 72;
        if (on) { rr(ctx, cx - 116, ly - 27, 232, 54, 8); ctx.fillStyle = hexA(col, 0.3); ctx.fill(); }
        wText(ctx, line, cx - 104, ly, { px: 23, family: MONO, color: on ? C.fg : C.muted });
      }));
      // its line to the list, and what travels on it: up for a load, down for a store
      ctx.strokeStyle = hexA(col, 0.35 * pop); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, top + TH.card.h); ctx.lineTo(link[0], link[1]); ctx.stroke();
      [[0, 1], [2, 0]].forEach(([i, up]) => {
        const v0 = (u - ends[i]) / 0.7; if (v0 <= 0 || v0 >= 1) return;
        const v = up ? smooth(v0) : 1 - smooth(v0);
        ctx.beginPath(); ctx.arc(lerp(cx, link[0], 1 - v), lerp(top + TH.card.h, link[1], 1 - v), 10, 0, TAU); ctx.fillStyle = hexA(col, pop); ctx.fill(); lit = Math.max(lit, bump(v0, 0, 1));
      });
    });
    const arrA = seg(cards, 0.5, 1);
    wArray(ctx, ax, ay, acw, ach, 3, [], { a: arrA, lit, outline: 1, time: q.code });
    wText(ctx, 'pixel', ax - 1.5 * acw - 24, ay, { px: 27, family: MONO, align: 'right', a: arrA });
    // the list is that pixel's
    ctx.strokeStyle = hexA(C.fg, 0.4 * arrA); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + (fc + 1) * cw, y + (fr + 1) * ch); ctx.lineTo(ax - 1.5 * acw - 120, ay - 6); ctx.stroke();
  }
  ctx.restore();
}
