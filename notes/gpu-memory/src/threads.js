// ---------- a thread for every pixel a quad covers (script beats 36b to 37e) ----------
// Drawn over the three quads picture, which by now has the camera view top left and the image's pixels under it:
// plain pixels, no lists in them and no title, since what they show is what the rasterizer gives. Here: each quad in
// turn (blue, yellow, pink) tints the pixels it covers, and from every one of them a dot goes to a thread of its own
// among the GPU's threads on the right, which starts running: 96 of them in the end, all at the same time (the
// bench's 4D, for the three quads). Then one pixel location is picked out with its three threads, one from each quad:
// the pixels go, the camera view comes straight down to the middle of the stage's height and shows that pixel's ray
// and where it meets the quads, each of those points tied to its thread. Then the camera view gets smaller and goes
// to the left, the other threads fade away, and the three grow into three cards with the same three lines, over GPU
// memory: a block like the one of the video's start, with that pixel's list in it. The first of the three is then
// followed, a press a line, once: it reads the list (a small copy of it comes into the thread), inserts itself (the
// copy moves down a line and takes the thread's colour), and stores it back (the copy is written to memory).
const TH = {
  pool: { x: 980, y: 244, cols: 12, s: 56, g: 12 },        // the GPU's threads: a slot for every pixel a quad covers
  band: [2, 1, 0],                                         // the quads in the order they get their threads: blue, yellow, pink
  slot: [0, 2, 1],                                         // where each of the three picked threads' cards stands, from the left: blue, pink, yellow (not the order they belong in: yellow goes into the middle of the list)
  card: { w: 410, h: 335, gap: 28, top: 180, cx: 1217, rule: 527 },   // the three threads' cards, right of the camera view once it is small; a faint upright line between the two, at `rule`
  mem: { x: 837, y: 650, w: 760, h: 190, n: 9, cw: 76, ch: 84, at: 3 },   // GPU memory: a block of cells; the picked pixel's list is three of them, from cell `at`
  mini: { cw: 30, ch: 38 },
  // the fuller picture (beats 48 on) is the floor plan Erfan picked on the bench (clPlanGeo in ways-cache.js): each SM a
  // box with its threads' cards (scale s) over its L1 cache, the boxes over memory; top: its top edge (room over it
  // for a line of words, beat 57b); over: how far memory reaches past the boxes. It stands where the three cards stood,
  // right of the camera view, which stays ("I still want the camera thing on the left just like 44"): hence a little
  // smaller than the cards were, to fit between the line by the camera view and the stage's right edge. lane: the gap
  // between the boxes and memory, taller than it was (84) so that the upright line out of a cache has room for the
  // dots of a write that is not in memory yet ("closer to the cache maybe on the vertical line and more dots")
  tier: { s: 0.95, top: 140, over: 16, lane: 128 },
  lines: ['list = load(x, y)', 'insert(list, me)', 'store(x, y, list)'],   // Erfan's choice, 24 Dec
  ring: '#F2646A',                                         // the red of the dashed circle round what he is talking about (a red that is not the pink thread's)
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
// together once: 0 to 1), focus (one pixel location picked out: the second ray pixel), cards (every other thing gone,
// its three threads moved to the middle, a card for each, the pixel's list under them), run (what the three threads
// are doing on their cards: see there),
// low, side (where the camera view is: the lines to the picked threads start at its ray's points),
// time (what the running threads go by).
// A padlock: shut (open 0) or open (1: its shackle lifted out on one side), or on its way between the two. (x, y) is
// its middle, s its size. It is drawn once, opaque, on a canvas of its own and placed from there, so that when it is
// dim its shackle does not show through its body ("don't have these weird overlap sections").
const TH_LOCKS = new Map();
function thPadlock(ctx, x, y, s, open, col, a) {
  if (a <= 0.003) return;
  const o = Math.round(clamp(+open, 0, 1) * 16) / 16, R = 100, S = 128, key = o + col;
  let im = TH_LOCKS.get(key);
  if (!im) {
    im = document.createElement('canvas'); im.width = im.height = 2 * R; const c = im.getContext('2d');
    const bw = S * 0.84, bh = S * 0.56, top = R - S * 0.06, r = S * 0.25, sy = top - S * 0.14 - o * S * 0.17;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = S * 0.13; c.strokeStyle = col; c.fillStyle = col;
    c.beginPath(); c.moveTo(R - r, top + 4); c.lineTo(R - r, sy); c.arc(R, sy, r, Math.PI, 0); c.lineTo(R + r, lerp(top + 4, sy + S * 0.07, o)); c.stroke();
    c.beginPath(); c.roundRect(R - bw / 2, top, bw, bh, S * 0.12); c.fill();
    c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(R, top + bh * 0.48, S * 0.075, 0, TAU); c.fill();   // the keyhole is a hole
    TH_LOCKS.set(key, im);
  }
  const k = s / S;
  ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - R * k, y - R * k, 2 * R * k, 2 * R * k); ctx.restore();
}
// The order the threads go in, over their cards: for each a large badge with its number, in its colour, and an arrow
// from each badge to the next ("the numbers 1 2 3 need to be larger and more visible and arrows between threads").
// xs: the badges' middles, in the order the threads go; on[i]: it is that thread's turn (its badge stands out);
// pass[i]: the turn has gone along the arrow from i to the next (drawn over brightly); show: how far each is in, when
// they come one after the other (badge, arrow, badge, arrow, badge).
function thOrderMarks(ctx, xs, y, r, on, pass, show = [1, 1, 1, 1, 1], a = 1) {
  if (a <= 0.003) return;
  const s = r / 31;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha *= a;
  [0, 1].forEach((i) => {
    const sh = clamp(show[2 * i + 1], 0, 1); if (sh <= 0.003) return;
    const P0 = [xs[i] + r + 12 * s, y], P2 = [xs[i + 1] - r - 14 * s, y], P1 = [(P0[0] + P2[0]) / 2, y - 30 * s], ps = clamp(pass[i], 0, 1);
    const stroke = (to, col, al, w) => { if (al <= 0.003 || to <= 0) return; ctx.strokeStyle = hexA(col, al); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); for (let n = 1; n <= 24; n++) { const q = quad(P0, P1, P2, (to * n) / 24); ctx.lineTo(q[0], q[1]); } ctx.stroke(); };
    const head = (col, al) => { if (al <= 0.003) return; const e = quad(P0, P1, P2, 1), b = quad(P0, P1, P2, 0.9), ang = Math.atan2(e[1] - b[1], e[0] - b[0]), L = 20 * s; ctx.fillStyle = hexA(col, al); ctx.beginPath(); ctx.moveTo(e[0] + 6 * s * Math.cos(ang), e[1] + 6 * s * Math.sin(ang)); ctx.lineTo(e[0] - L * Math.cos(ang - 0.44), e[1] - L * Math.sin(ang - 0.44)); ctx.lineTo(e[0] - L * Math.cos(ang + 0.44), e[1] - L * Math.sin(ang + 0.44)); ctx.closePath(); ctx.fill(); };
    stroke(smooth(sh), C.fg2, 0.4, 3.5 * s); head(C.fg2, 0.4 * seg(sh, 0.85, 1) * (1 - seg(ps, 0.85, 1)));
    stroke(smooth(ps), C.fg, seg(ps, 0, 0.1), 4.5 * s); head(C.fg, seg(ps, 0.85, 1));
  });
  TH_ORDER.forEach((b, i) => { const sh = clamp(show[2 * i], 0, 1), o = clamp(on[i], 0, 1); if (sh > 0.003) wBadge(ctx, xs[i], y, r, TQ.cols[TH.band[b]], i + 1, lerp(0.62, 1, o) * Math.min(1, sh * 2), (1 + 0.14 * o) * backOut(sh)); });
  ctx.restore();
}
// A key: a ring, a shaft, two teeth. (x, y) is its middle.
function thKey(ctx, x, y, s, col, a) {
  if (a <= 0.003) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.55); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(col, a); ctx.lineWidth = s * 0.12;
  ctx.beginPath(); ctx.arc(-s * 0.27, 0, s * 0.19, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.08, 0); ctx.lineTo(s * 0.46, 0); ctx.moveTo(s * 0.27, 0); ctx.lineTo(s * 0.27, s * 0.15); ctx.moveTo(s * 0.43, 0); ctx.lineTo(s * 0.43, s * 0.2); ctx.stroke();
  ctx.restore();
}
// GPU memory on its way (m, 0 to 1) from the block under the three cards (TH.mem: nine large cells) to the floor
// plan's (G.mem: a row of small cells from end to end). "I want the stuff to morph into their position": the block
// moves down and widens, its nine cells get smaller and become the middle nine of the row, and the rest of the row
// comes out on both sides as there is room for it. At 0 it is the block as thDraw draws it before; at 1 it is clMem's.
function thMemMorph(ctx, G, m, a) {
  if (a <= 0.003) return;
  const M = TH.mem, E = clMemAt(G.mem, CL.rows), r = lerpRect([M.x, M.y, M.w, M.h], G.mem, m), cx = r[0] + r[2] / 2;
  const cw = lerp(M.cw, CL.cw, m), ch = lerp(M.ch, CL.ch, m), cy = r[1] + lerp(M.h / 2 + 16, E.cy - G.mem[1], m), half = lerp(M.n * M.cw, E.n * CL.cw, m) / 2, side = (E.n - 1) / 2;   // half: how far the row reaches from its middle by now
  ctx.save(); ctx.strokeStyle = hexA(C.line2, a); ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
  for (let i = 0; i < 34; i++) { const px = r[0] + 30 + i * ((r[2] - 60) / 33); ctx.moveTo(px, r[1] + r[3]); ctx.lineTo(px, r[1] + r[3] + 16); }
  ctx.stroke(); ctx.restore();
  rr(ctx, r[0], r[1], r[2], r[3], 16); ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
  wText(ctx, 'GPU memory', cx - half, r[1] + lerp(34, E.top + 8 - G.mem[1], m), { px: lerp(22, 20, m), family: MONO, color: C.muted, a });
  for (let i = -side; i <= side; i++) {
    const v = clamp((half - (Math.abs(i) - 0.5) * cw) / cw, 0, 1); if (v <= 0.003) continue;   // a cell is there once the row reaches past it
    drawCell(ctx, cx + i * cw, cy, cw, ch, { a: 0.55 * (1 - m) * v * a }); drawCell(ctx, cx + i * cw, cy, cw, ch, { a: m * v * a, wall: C.dim });
  }
}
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
  wText(ctx, 'GPU threads', TH.pool.x + 2, TH.pool.y - 20, { px: 26, color: C.fg2, a: poolA * others });
  // how many there are: each quad's number goes up as its dots land (28, 40, 28), then the total
  const landed = [0, 0, 0]; for (const f of F) if (goOf(f) >= 0.96) landed[f.b]++;
  const all = clamp(q.all || 0, 0, 1), pulse = Math.sin(Math.PI * all), right = TH.pool.x + cols * (s + g) - g, ty = TH.pool.y - 20;
  const countA = poolA * (1 - 0.6 * foc) * others, num = (text, nx, color, a, weight = 500) => wText(ctx, text, nx, ty, { px: 26, family: MONO, color, a: countA * a, align: 'right', weight });
  [0, 1, 2].forEach((b) => {
    const a = seg(q.frag[b], 0.12, 0.25); if (a <= 0.003) return;
    num(String(landed[b]), right - 213 + b * 71, OIT.cols[TQ.cols[TH.band[b]]], a);
    if (b) num('+', right - 256 + b * 71, C.muted, a);
  });
  num('=', right - 43, C.muted, seg(all, 0, 0.3)); num(String(F.length), right, C.fg, seg(all, 0, 0.3), 650);

  // the three cards, in the middle of the stage, under the threads that have moved to them. What the threads do on
  // them is q.run: how far each is (prog, 0 to 3: read, inserted, stored), what each read (snap: the list as it was
  // then), what memory holds (mem), how present each card is (dim), whether the lock's two lines are there (lock) and
  // their icons (icons), how lit each thread's line to memory is (link), the line each is at where that is given
  // outright (trace), and, for the bench's lock ideas, another way (below). On q itself: tier (the fuller picture,
  // with the caches), copies (the list copied into them; copyA: how much those copies are still there), listA (the
  // list picked out in memory; full: how much it shows its three colours), hi and hiAt (one dashed frame, and where
  // it is: 0 round the threads, 1 round memory), rule (the upright line by the camera view). In the example of beats 51 on, run.ex says what the
  // list is in memory and in each cache, and what is on its way between them (exampleRun in intro.js). For the
  // bench's lock ideas, another way to show the lock (style: 'thread', 'line', 'list' or 'key')
  const K = TH.card, top = K.top, chipY = top + 58, cardX = (b) => K.cx + (TH.slot[b] - 1) * (K.w + K.gap);
  const R = q.run || { prog: [0, 0, 0], snap: [[], [], []], mem: [], dim: [1, 1, 1] }, L = clamp(R.lock || 0, 0, 1), cardH = K.h + 68 * L, runA = R.a ?? 1, hot = R.hot || 0;   // hot: the line a thread is at stands out more (beat 45)
  const held = (b) => R.dim[b], popOf = (b) => backOut(seg(cards, 0.62 + TH.slot[b] * 0.05, 0.86 + TH.slot[b] * 0.05, linear));
  // the fuller picture (q.tier): the cards go to their places in the floor plan, blue into one SM's box, pink and
  // yellow into the other's; the old memory block goes, and the caches and memory of the plan come in
  // ("91->92 is like a fade-in fade-out effect, but I want the stuff to morph into their position and caches
  // appearing"): over the first part of q.tier what is there moves (tier: the cards, and memory by thMemMorph), over
  // the last part what is new appears (planA: the SMs' boxes, the caches, the line to memory)
  const tierRaw = clamp(q.tier || 0, 0, 1), tier = seg(tierRaw, 0, 0.5), G = clPlanGeo(K.cx, TH.tier.top, TH.tier.s, TH.tier.over, TH.tier.lane), cs = lerp(1, G.s, tier), cTop = lerp(top, G.cardTop, tier), memDy = (G.mem[1] - TH.mem.y) * tier;
  const cxNow = (b) => lerp(cardX(b), G.cards[b], tier), cardPt = (b, px, py) => [cxNow(b) + (px - cardX(b)) * cs, cTop + (py - top) * cs];   // where a point of thread b's card is now
  const planA = seg(tierRaw, 0.42, 0.72) * seg(cards, 0.78, 1), planGlow = Math.max(bump(tierRaw, 0.6, 0.4), seg(tierRaw, 0.6, 0.8) * clamp(q.glow || 0, 0, 1) * (0.8 + 0.2 * Math.sin((q.time || 0) * 2.6)));   // q.glow: they stay lit, breathing a little ("keep the l1 caches higlighted until end of 48")   // planGlow: "the caches are briefly highlighted glowing or something that shows they just came into the picture"
  clPlanFrames(ctx, G, planA);   // the SMs' boxes, behind the cards
  const inCard = (b, draw) => { const cx = cardX(b), pop = popOf(b); if (pop <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(pop, 0, 1) * held(b); ctx.translate(cxNow(b), cTop); ctx.scale(cs, cs); ctx.translate(-cx, -top); ctx.translate(cx, top + K.h / 2); ctx.scale(pop, pop); ctx.translate(-cx, -(top + K.h / 2)); draw(cx); ctx.restore(); };
  if (cards > 0.003) for (let b = 0; b < 3; b++) inCard(b, (cx) => drawCard(ctx, [cx - K.w / 2, top, K.w, cardH]));
  // where the picked pixel's ray meets each quad, in the camera view: its threads are tied to those points
  const hitAt = ring > 0.003 ? tqInLayout(tqLayout({ wide: 1, work: 1, low: q.low, side: q.side }), () => { const ray = tqRay(tqGeo(1), tqPixel(TQ.pix[1]).mid); return Object.fromEntries(ray.hits.map((hit) => [hit.i, tqP(...ray.at(hit.s))])); }) : {};
  // the GPU's threads: empty slots, and the ones a pixel has reached, which run (three lines, one of them lit, each at its own pace)
  F.forEach((f, i) => {
    const me = mine(f), a = poolA * (me ? held(f.b) : dim * others); if (a <= 0.003) return;
    const S = thSlot(i), busy = seg(goOf(f), 0.92, 1), col = colOf(f), at0 = me ? [lerp(S[0], cardX(f.b), moved), lerp(S[1], chipY, moved)] : S, at = me && tier > 0 ? cardPt(f.b, at0[0], at0[1]) : at0, size = me ? lerp(s, 64, moved) * cs : s;
    rr(ctx, at[0] - size / 2, at[1] - size / 2, size, size, size * 0.19); ctx.fillStyle = mixHex(C.paper, col, (me ? lerp(0.34 + 0.5 * pulse, 1, moved) : 0.34 + 0.5 * pulse) * busy, a); ctx.fill();
    ctx.lineWidth = 2; ctx.setLineDash(busy > 0.02 ? [] : [6, 6]); ctx.strokeStyle = busy > 0.02 ? hexA(col, a) : hexA(C.muted, 0.6 * a); ctx.stroke(); ctx.setLineDash([]);
    const bars = busy * a * (me ? 1 - seg(moved, 0.5, 1) : 1);
    if (bars > 0.003) {
      const lit = Math.floor(q.time * (0.9 + 0.8 * thRand(i)) + 3 * thRand(i, 1)) % 3;
      for (let n = 0; n < 3; n++) { rr(ctx, at[0] - 15, at[1] + (n - 1) * 12 - 2.5, 30, 5, 2.5); ctx.fillStyle = n === lit ? hexA(C.fg, 0.95 * bars) : hexA(col, 0.6 * bars); ctx.fill(); }
    }
    if (me && ring > 0.003) {   // picked out: a ring, and a line from where the ray meets its quad
      const D = hitAt[f.qi];
      if (D) {   // it leaves its point across the ray (up if its thread is higher, down if lower), bends, and comes to its thread from the left, with an arrowhead; dashed, the dashes moving towards the thread
        const up = at[1] < D[1], x1 = at[0] - size / 2 - 12, y1 = at[1], k1 = clamp(Math.abs(y1 - D[1]) * 0.5, 60, 220) * (up ? -1 : 1), k2 = (x1 - D[0]) * 0.45;
        ctx.save(); ctx.strokeStyle = hexA(col, 0.8 * ring); ctx.lineWidth = 2.5; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -q.time * 26;
        ctx.beginPath(); ctx.moveTo(D[0], D[1] + (up ? -15 : 15)); ctx.bezierCurveTo(D[0], D[1] + k1, x1 - 9 - k2, y1, x1 - 9, y1); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = hexA(col, ring); ctx.beginPath(); ctx.moveTo(x1 + 3, y1); ctx.lineTo(x1 - 11, y1 - 7); ctx.lineTo(x1 - 11, y1 + 7); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      rr(ctx, at[0] - size / 2 - 7, at[1] - size / 2 - 7, size + 14, size + 14, size * 0.19 + 6); ctx.lineWidth = 3.5; ctx.strokeStyle = hexA(C.fg, ring); ctx.stroke();
    }
  });
  // the dots on their way from pixel to thread
  for (const f of F) {
    const go = goOf(f); if (go <= 0 || go >= 1) continue;
    const D = cellAt(f), S = thSlot(f.slot), P = quad(D, [(D[0] + S[0]) / 2, Math.min(D[1], S[1]) - 110], S, smooth(go));
    ctx.beginPath(); ctx.arc(P[0], P[1], 7, 0, TAU); ctx.fillStyle = colOf(f); ctx.fill();
  }

  // one pixel location: its three threads on three cards, the same three lines on each, over GPU memory with that pixel's list in it
  if (cards > 0.003) {
    const M = TH.mem, memA = seg(cards, 0.78, 1), mc = TH.mini, pitch = lerp(70, 56, L), line0 = top + lerp(150, 196, L), lineY = (i) => line0 + i * pitch;
    const My = M.y + memDy, mx0 = M.x + (M.w - M.n * M.cw) / 2, my = My + M.h / 2 + 16, ax = mx0 + (M.at + 1.5) * M.cw;   // memory's top; the cells' left end, their middle height, the middle of the list
    const bandCol = (e) => OIT.cols[TQ.cols[TH.band[e]]], listA = clamp(q.listA ?? 1, 0, 1), ruleA = q.rule === false ? 0 : q.rule ?? 1;   // listA: how much the pixel's list is picked out in memory
    const mini = (b, i) => { const [px, py] = cardPt(b, cardX(b) + K.w / 2 - 30 - 3 * mc.cw, lineY(i) - mc.ch / 2); return [px, py, 3 * mc.cw * cs, mc.ch * cs]; };   // where thread b's own copy of the list is, by its line i
    // the camera view on one side, the threads on the other: a faint line between them
    if (ruleA > 0.003) { ctx.strokeStyle = hexA(C.line2, 0.9 * seg(cards, 0.7, 1) * ruleA); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(K.rule, lerp(top + 10, G.sm[0][1] + 6, tier)); ctx.lineTo(K.rule, lerp(M.y + M.h, G.mem[1] + G.mem[3], tier)); ctx.stroke(); }   // as long as what stands beside it
    // GPU memory, as at the video's start: a block with pins, its name, a row of cells; three of them are this pixel's list
    if (tierRaw > 0.001) thMemMorph(ctx, G, tier, memA);   // on its way to the floor plan's place and shape, or there
    else if (memA > 0.003) {
      ctx.save(); ctx.globalAlpha *= memA; ctx.translate(0, 26 * (1 - memA));
      ctx.strokeStyle = C.line2; ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
      for (let i = 0; i < 34; i++) { const px = M.x + 30 + i * ((M.w - 60) / 33); ctx.moveTo(px, My + M.h); ctx.lineTo(px, My + M.h + 16); }
      ctx.stroke(); ctx.lineCap = 'round';
      rr(ctx, M.x, My, M.w, M.h, 16); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
      wText(ctx, 'GPU memory', mx0, My + 34, { px: 22, family: MONO, color: C.muted });
      for (let i = 0; i < M.n; i++) { const inList = i >= M.at && i < M.at + 3, ca = 0.55 * (inList ? 1 - listA : 1); if (ca > 0.003) drawCell(ctx, mx0 + (i + 0.5) * M.cw, my, M.cw, M.ch, { a: ca }); }   // the list's own cells are plain ones while it is not picked out
      ctx.restore();
    }
    let lit = 0;
    F.filter(mine).forEach((f) => {
      const b = f.b, cx = cardX(b), col = colOf(f), p = R.prog[b]; if (popOf(b) <= 0.01) return;
      const at = R.trace ? R.trace[b] : p > 0.003 && p < 3 ? clamp(Math.ceil(p) - 1, 0, 2) : -1, tx = cx - K.w / 2 + 26 + 14 * L;   // the line it is at
      inCard(b, () => {
        // "show numbers": the order the threads run in, a badge in the card's corner (run.nums: how much each is there)
        const na = R.nums ? R.nums[b] : 0; if (na > 0.003) wBadge(ctx, cx - K.w / 2 + 46, top + 46, 23, TQ.cols[TH.band[b]], TH_ORDER.indexOf(b) + 1, Math.min(1, 2 * na), backOut(na));
        TH.lines.forEach((line, i) => {
          const ly = lineY(i), on = Math.max(i === at ? 1 : 0, R.allOn ? R.allOn[b] : 0);   // allOn: all three lines at once (a quick turn in the standing loops)
          if (on > 0.003 && runA > 0.003) { rr(ctx, cx - K.w / 2 + 12 + 12 * L, ly - pitch * 0.38, K.w - 24 - 12 * L, pitch * 0.76, 8); ctx.fillStyle = hexA(col, lerp(0.3, 0.62, hot) * runA * on); ctx.fill(); }
          wText(ctx, line, tx, ly, { px: 22, family: MONO, color: on > 0.5 && runA > 0.5 ? C.fg : C.muted });
        });
        // the lock: two lines in another colour around the three, and a bar down their side, heavier while this thread is inside it
        if (L > 0.003) {
          const la = L, bx = cx - K.w / 2 + 18, inside = R.inside ? R.inside[b] : 0, lockAt = R.lockLine ? R.lockLine[b] : null;
          if (lockAt && runA > 0.003) { rr(ctx, cx - K.w / 2 + 12, (lockAt === 'b' ? line0 - pitch : line0 + 3 * pitch) - pitch * 0.38, K.w - 24, pitch * 0.76, 8); ctx.fillStyle = hexA(C.accent, lerp(0.24, 0.5, hot) * runA * la); ctx.fill(); }   // the thread is at one of the lock's two lines
          wText(ctx, 'beginPixelLock()', cx - K.w / 2 + 26, line0 - pitch, { px: 22, family: MONO, color: C.accent, a: la });
          wText(ctx, 'endPixelLock()', cx - K.w / 2 + 26, line0 + 3 * pitch, { px: 22, family: MONO, color: C.accent, a: la });
          ctx.strokeStyle = hexA(C.accent, la); ctx.lineWidth = 3 + 2 * inside; ctx.beginPath(); ctx.moveTo(bx, line0 - pitch + 20); ctx.lineTo(bx, line0 + 3 * pitch - 20); ctx.stroke();
          // what the two lines do, as icons (Erfan's pick, over the bench's other ideas): a closed padlock after the first, brighter while this thread holds the lock; an open one after the last, brighter once it has let go
          const ic = (R.icons || 0) * la;
          if (ic > 0.003) {
            font(ctx, 22, 500, MONO); const x0 = cx - K.w / 2 + 26, done = R.released ? R.released[b] : seg(p, 2.88, 3);
            thPadlock(ctx, x0 + ctx.measureText('beginPixelLock()').width + 28, line0 - pitch, 26, 0, C.accent, ic * lerp(0.6, 1, inside));   // both the same size ("make sure the icons are same sized")
            thPadlock(ctx, x0 + ctx.measureText('endPixelLock()').width + 28, line0 + 3 * pitch, 26, 1, C.accent, ic * lerp(0.6, 1, done));
          }
          // (the bench's lock ideas) one padlock for the thread, by its square: shut while it waits, open for the one whose turn it is
          if (R.style === 'thread') thPadlock(ctx, cx + K.w / 2 - 64, chipY, 48 * (1 + 0.12 * inside), inside, C.accent, la * lerp(0.7, 1, inside));
        }
      });
      const lk = (R.link ? R.link[b] : 0) * runA;   // lit: this thread is at memory right now
      ctx.save(); ctx.strokeStyle = hexA(col, lerp(0.35, 1, lk) * memA * held(b) * (1 - seg(tierRaw, 0, 0.24))); ctx.lineWidth = 2.5 + 5.5 * lk;   // the threads' lines to memory go first: the caches come in between
      if (lk > 0.01) shadow(ctx, hexA(col, 0.9 * lk), 22 * lk);
      const foot = cardPt(b, cx, top + cardH); ctx.beginPath(); ctx.moveTo(foot[0], foot[1]); ctx.lineTo(ax + (TH.slot[b] - 1) * 60, my - M.ch / 2 - 14); ctx.stroke(); ctx.restore();
      if (R.style === 'line' && L > 0.003) {   // (the bench's lock ideas) a padlock where the thread's line goes into memory: shut while it waits, open for the one whose turn it is
        const ins = R.inside[b], y0 = top + cardH, y1 = my - M.ch / 2 - 14, u = (M.y - y0) / (y1 - y0);
        thPadlock(ctx, lerp(cx, ax + (TH.slot[b] - 1) * 60, u), M.y - 2, 42 * (1 + 0.12 * ins), ins, C.accent, memA * L * lerp(0.75, 1, ins) * lerp(1, held(b), 0.5));
      }
      lit = Math.max(lit, bump(p, 0.03, 0.5), bump(p, 2.5, 0.5));
    });
    lit = Math.max(lit, 0.6 * (R.flash || 0));
    // "when something is disabled/greyed out, I want it to have a lock picture on it": while the lock is in the
    // picture, a thread's card that is greyed because another thread is in the lock wears a shut padlock (grey, as the
    // card is; the mint ones on the lock's two lines are the thread's that holds it), on a dark disc so that it reads
    // on the faded card
    if (L > 0.003) for (let b = 0; b < 3; b++) {
      const off = clamp((1 - held(b)) / 0.4, 0, 1) * L * runA * clamp(popOf(b), 0, 1); if (off <= 0.003) continue;
      const [px, py] = cardPt(b, cardX(b), top + cardH / 2 + 14);
      ctx.beginPath(); ctx.arc(px, py, 64 * cs, 0, TAU); ctx.fillStyle = hexA(C.bg, 0.72 * off); ctx.fill();
      thPadlock(ctx, px, py - 3 * cs, 74 * cs, 0, C.fg2, 0.95 * off);
    }
    // the order they go in, over the cards (q.marks, from beat 43: "after the pixel interlocks are there I want the
    // numbers and arrows to show up as well"); they go when the caches come
    if (q.marks) { const mk = q.marks, ma = (mk.a ?? 1) * (1 - seg(tierRaw, 0, 0.25)) * seg(cards, 0.8, 1); if (ma > 0.003) thOrderMarks(ctx, TH_ORDER.map((b) => cardX(b)), top - 58, 33, mk.on, mk.pass, mk.show, ma); }
    // the pixel's list, in memory
    wArray(ctx, ax, my, M.cw, M.ch, 3, R.mem.map((e, n) => ({ q: TQ.cols[TH.band[e]], at: n, a: (R.memA ?? 1) * runA })), { a: tierRaw > 0.001 ? 0 : memA * listA, lit: lit * runA, outline: 1, time: q.time });
    // "the whole setup with a bunch of threads (highlight the three threads with a rect around it or something) and the gpu memory (highlight the gpu memory)": a dashed frame round each, its dashes going round
    const frame = (r, a, rad = 26) => { if (a <= 0.003) return; ctx.save(); ctx.setLineDash([16, 11]); ctx.lineDashOffset = -q.time * 30; ctx.lineWidth = 3.5; ctx.strokeStyle = hexA(C.fg, 0.9 * a * memA); rr(ctx, r[0], r[1], r[2], r[3], rad); ctx.stroke(); ctx.restore(); };
    // (one frame, never two: "the dashes rect around the 2 parts only remain briefly when I'm speaking on them and moves to the point I'm talking about next")
    frame(lerpRect([K.cx - 1.5 * K.w - K.gap - 18, top - 18, 3 * K.w + 2 * K.gap + 36, cardH + 36], [M.x - 18, My - 18, M.w + 36, M.h + 16 + 36], smooth(clamp(q.hiAt || 0, 0, 1))), q.hi || 0);
    // the fuller picture: the floor plan's L1 caches (blue has its own, pink and yellow the same one) and memory. The
    // list is picked out in memory (listA) with its three colours (q.full), then "copies of it sit in caches (copies
    // into cache levels)" (q.copies), "with the full colors". In the example (R.ex) what the list is in memory and in
    // each cache is the example's to say, and so is what travels: a read asking its way down, a write going back
    let at = null, planS = null; const post = [];   // post: what is drawn after everything, over the focus's veil too
    if (planA > 0.003) {
      const cp = clamp(q.copies || 0, 0, 1), X = R.ex, ea = q.full ?? 1, cA = q.copyA ?? 1;
      // "have animations for highlighting the two when I point to them", and then, of the glow that did it first: "I
      // don't need glow effect I need a red dashed circle or something when I'm talking about them". So what he talks
      // about is circled in red dashes: the two versions of the list together (q.both), then one (q.hl: the list in
      // blue's cache, the one in memory, the one in the other cache). The circles are drawn further down
      const both = smooth(clamp(q.both || 0, 0, 1)), hl = [0, 1, 2].map((i) => smooth(clamp((q.hl || [])[i] || 0, 0, 1)));
      const S = X
        ? { mem: { a: listA, list: X.mem, lit: X.memLit, ea: X.a }, l1: X.l1.map((list, k) => ({ a: list ? X.l1A[k] * X.a : 0, list: list || [], lit: X.l1Lit[k] })) }
        : { mem: { a: listA, list: CL.all, ea }, l1: clPlanHas(cp).map((v) => ({ a: v * cA, list: CL.all, ea })) };
      planS = S;
      ctx.save(); ctx.translate(0, 14 * (1 - seg(tierRaw, 0.42, 0.72))); at = clPlanCaches(ctx, G, planA, S, 0); ctx.restore();   // the caches come up a little as they appear; memory itself is thMemMorph's
      if (planGlow > 0.003) G.l1.forEach((r) => { ctx.save(); shadow(ctx, hexA(C.accent, 0.95 * planGlow), 34 * planGlow); ctx.lineWidth = 2 + 2 * planGlow; ctx.strokeStyle = hexA(C.accent, planGlow); rr(ctx, r[0], r[1], r[2], r[3], 12); ctx.stroke(); ctx.stroke(); ctx.restore(); });   // new in the picture: each cache glows once
      clList(ctx, at.mem, S.mem.a * planA, S.mem.list, S.mem);
      if (!X) clPlanCopies(ctx, G, at, cp, planA * cA, CL.all, ea);
      else {
        // a read asks its way down: a dot from the thread's first line to its cache and, if the list is not there, on to memory along the line in the lane
        X.req.forEach(({ b, u, mem }) => {
          const k = G.of[b], [px, py] = clAlong([clMid(mini(b, 0)), ...(mem ? clBus(G, at, k).reverse() : [clMid(at.l1[k])])], smooth(u));
          ctx.beginPath(); ctx.arc(px, py, 9, 0, TAU); ctx.fillStyle = hexA(bandCol(b), planA * seg(u, 0, 0.08) * (1 - seg(u, 0.94, 1))); ctx.fill();
        });
        // a write on its way from a cache back to memory, along that line; and (X.up) the list on its way from memory into a cache
        X.wb.forEach(({ k, list, u, a }) => clList(ctx, clOnBus(G, at, k, 1 - u), planA * a * X.a, list));
        // "it shares the same cache as pink": the box of that SM lights up for a moment
        if (X.sm) G.sm.forEach((r, k) => { const g = X.sm[k]; if (g > 0.003) { ctx.save(); shadow(ctx, hexA(C.accent, 0.9 * g), 30 * g); ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.accent, g * planA); rr(ctx, r[0], r[1], r[2], r[3], 22); ctx.stroke(); ctx.restore(); } });
        // the write that is not in memory yet (X.pend): dots from blue's cache down to the lane, lighting one after
        // the other towards memory, in place of that piece of the line. Erfan, of the bench's six ways: "I like the dot
        // dot dot but closer to the cache maybe on the vertical line and more dots". 'dots' (the video's): five, the
        // first right under the cache (inside its SM's box), the SM's edge between it and the next. 'trail' (the
        // bench's other one): they go on round the corner into the lane, smaller and fainter as they go
        const pd = X.pend, pa = pd ? planA * pd.a : 0;
        if (pa > 0.003) {
          const x0 = clMid(at.l1[0])[0], yc = G.l1[0][1] + G.l1[0][3], y0 = G.sm[0][1] + G.sm[0][3], n = 5, step = (G.lane - yc) / n, trail = pd.kind === 'trail';   // yc: the cache's lower edge; y0: its SM's
          const pts = Array.from({ length: n }, (_, i) => [x0, yc + (i + 0.5) * step, 5.2, 1]);
          if (trail) for (let i = 0; i < 5; i++) pts.push([x0 + (i + 0.5) * step, G.lane, 5.2 - 0.55 * (i + 1), 1 - 0.14 * (i + 1)]);
          ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.strokeStyle = hexA(C.bg, pa); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x0, y0 + 2);   // that piece of the line goes: the dots stand for it
          if (trail) { ctx.lineTo(x0, G.lane); ctx.lineTo(x0 + 5 * step + 4, G.lane); } else ctx.lineTo(x0, G.lane - 2);
          ctx.stroke(); ctx.restore();
          // "before the dot dot dot add the loading circle thing as well, it's more visible": where the write waits, at
          // the cache's end of the dots, a ring with a piece of it going round; the first dot makes room for it
          const spin = !trail, sy = y0 + 3;
          pts.forEach(([x, y, r, a], i) => { if (spin && i === 0) return; ctx.beginPath(); ctx.arc(x, spin ? lerp(sy + 26, G.lane - 6, (i - 1) / (n - 2)) : y, r, 0, TAU); ctx.fillStyle = hexA(C.fg, pa * a * (0.26 + 0.74 * Math.max(0, Math.sin(q.time * 4.6 - i * 0.75)) ** 0.8)); ctx.fill(); });
          if (spin) {
            const ang = q.time * 5.2;
            ctx.save(); ctx.beginPath(); ctx.arc(x0, sy, 19, 0, TAU); ctx.fillStyle = hexA(C.bg, pa); ctx.fill();   // on a ground of its own: the box's edge passes behind it
            ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.strokeStyle = hexA(C.fg, 0.24 * pa); ctx.beginPath(); ctx.arc(x0, sy, 13, 0, TAU); ctx.stroke();
            ctx.strokeStyle = hexA(C.fg, pa); ctx.beginPath(); ctx.arc(x0, sy, 13, ang, ang + 1.9); ctx.stroke(); ctx.restore();
          }
        }
        // the red dashed circles: drawn round, then their dashes go round slowly. Round a cache it takes the whole
        // strip of cells with its name (a circle close round the list alone would run through that name); round the
        // list in memory, the same size
        const circle = (cx, cy, p, ry = 70, dim = 1) => { if (p > 0.003) post.push(() => { ctx.save(); ctx.translate(cx, cy); ctx.setLineDash([16, 11]); ctx.lineDashOffset = -q.time * 20; ctx.lineCap = 'round'; ctx.lineWidth = 4 + 3 * (X.sync || 0); ctx.strokeStyle = hexA(TH.ring, p * dim * planA * X.a); ctx.beginPath(); ctx.ellipse(0, 0, 160, ry, 0, -2, -2 + TAU * p); ctx.stroke(); ctx.restore(); }); };   // p: how far round it is drawn; dim: how much it steps back when something else is in focus (the whole circle stays: it had been cut to a quarter)   // X.sync: the moment all the copies take a new value: the circles answer, heavier for that moment
        const strip = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2 - 17];   // the middle of a cache's strip and name, from where its list is (a little higher: clear of the name on one side and of the SM's lower edge on the other)
        // while something is in focus (q.veil), a circle round what is not steps back with the rest ("don't rehighlight
        // but make the highlights focused (others greyed out) when I'm talking on them"); and the two lists of beat 63
        // have their names written by their circles (q.names: the old empty one in pink's cache, the most recent in memory)
        const vl = clamp(q.veil || 0, 0, 1), fo = q.foc || [0, 0, 0], inF = (k) => lerp(1, 0.28 + 0.72 * clamp(fo[k], 0, 1), vl), nm = q.names || [0, 0];
        circle(...strip(at.l1[0]), Math.max(both, hl[0]), 70, inF(0)); circle(...clMid(at.mem), Math.max(both, hl[1]), 62, inF(2)); circle(...strip(at.l1[1]), hl[2], 70, inF(1));   // memory's a little flatter: it must not reach down into the stage's bottom strip
        if (nm[0] > 0.003) post.push(() => { const [cx, cy] = strip(at.l1[1]); ctx.save(); ctx.globalAlpha *= planA * X.a * inF(1); writeText(ctx, 'Old Empty List', cx + 180, cy + 9, nm[0], { px: 26, weight: 600, family: SANS, color: TH.ring }); ctx.restore(); });
        if (nm[1] > 0.003) post.push(() => { const [cx, cy] = clMid(at.mem); ctx.save(); ctx.globalAlpha *= planA * X.a * inF(2); writeText(ctx, 'Most Recent', cx + 24, cy - 82, nm[1], { px: 26, weight: 600, family: SANS, color: TH.ring }); ctx.restore(); });
        // "about yellow, we're talking about 'same unit' so highlight (dashed rect around the unit)": the unit pink and
        // yellow are in, pointed at the way things are in this video, with a red dashed line round its box
        const un = clamp(q.smHi || 0, 0, 1);
        if (un > 0.003) post.push(() => { const r = G.sm[1], m = 10; ctx.save(); ctx.setLineDash([16, 11]); ctx.lineDashOffset = -q.time * 20; ctx.lineCap = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = hexA(TH.ring, un * planA * X.a); rr(ctx, r[0] - m, r[1] - m, r[2] + 2 * m, r[3] + 2 * m, 28); ctx.stroke(); ctx.restore(); });
        (X.up || []).forEach(({ k, list, u, a, straight }) => clList(ctx, straight ? lerpRect(at.mem, at.l1[k], u) : clOnBus(G, at, k, u), planA * a * X.a, list));
      }
    }
    if (R.style === 'list' && L > 0.003) {   // (the bench's lock ideas) one padlock on the list: open and grey while nobody has it, shut in the colour of the thread that holds it
      const hold = Math.max(...R.inside), hb = R.inside.indexOf(hold), lx = ax + 1.5 * M.cw - 4, ly = my - M.ch / 2 - 12;   // it hangs on the list's top edge, at its right end
      thPadlock(ctx, lx, ly, 46, 1 - hold, C.muted, memA * L * (1 - hold));
      thPadlock(ctx, lx, ly, 46 * (1 + 0.1 * hold), 1 - hold, bandCol(hb), memA * L * hold);
    }
    // (the bench's lock ideas) one key: it lies by the square of the thread whose turn it is, and goes from card to card
    if (R.style === 'key' && L > 0.003) { const at = R.keyAt || 0; thKey(ctx, K.cx + (at - 1) * (K.w + K.gap) + K.w / 2 - 70, chipY + 2 - 52 * Math.sin(Math.PI * (at % 1)), 74, C.accent, (R.keyA ?? 1) * L); }   // it hops over to the next card
    // each thread's own copy of the list: read out of memory to its first line (as the list was then), moved down a
    // line where the thread's own colour goes in at its place (pushing along what stands there), and written back to
    // memory from its third
    F.filter(mine).forEach((f) => {
      const b = f.b, p = R.prog[b]; if (p <= 0.003 || p >= 3 || runA <= 0.003) return;
      const X = at && R.ex ? R.ex : null, cx = cxNow(b), chip = cardPt(b, cardX(b), chipY)[1], big = X ? at.mem : [ax - 1.5 * M.cw, my - M.ch / 2, 3 * M.cw, M.ch], small = (i) => mini(b, i);
      const own = X ? at.l1[G.of[b]] : null, to = X ? own : big;   // in the example a read comes by the thread's cache (from memory along the line in the lane, into the cache, and on), or out of it, and a store goes into it
      let rect, a = runA * held(b), away = 0;   // away: how far the copy is from the thread's lines, out where the list has its frame
      if (p <= 1) {
        const u = seg(p, 0.1, 0.9, linear), v = !X ? smooth(u) : X.hit[b] ? smooth(u) : smooth(clamp(2 * u - 1, 0, 1));
        rect = X && !X.hit[b] && u < 0.5 ? clOnBus(G, at, G.of[b], smooth(2 * u)) : lerpRect(X ? own : big, small(0), v); away = 1 - v; a *= seg(p, 0.03, 0.2);
      } else if (p <= 2) rect = lerpRect(small(0), small(1), smooth(seg(p, 1.05, 1.45, linear)));
      else { away = smooth(seg(p, 2.4, 2.9, linear)); rect = lerpRect(lerpRect(small(1), small(2), smooth(seg(p, 2.05, 2.35, linear))), to, away); a *= 1 - seg(p, 2.85, 3); }
      const cell = rect[2] / 3, snap = R.snap[b], after = [...snap, b].sort((u, v) => u - v), mid = rect[1] + rect[3] / 2;
      // the insert, in two moves: the thread's own colour comes from its square to just over its place in the copy; then
      // it goes down into the row, and as it gets there it pushes whatever stands in its place one slot along
      const fly = smooth(seg(p, 1.46, 1.68, linear)), drop = seg(p, 1.68, 1.96, linear), push = backOut(clamp((drop - 0.42) / 0.58, 0, 1));   // the push starts when the two touch
      const entry = (e, cxy, w2, h2, n = null) => { rr(ctx, cxy[0] - w2 / 2, cxy[1] - h2 / 2, w2, h2, Math.min(12, h2 * 0.24)); ctx.fillStyle = hexA(bandCol(e), a); ctx.fill(); if (X && n != null) wText(ctx, String(n), cxy[0], cxy[1] + 1, { px: cell * 0.5, family: MONO, weight: 600, color: C.bg, a: 0.5 * a, align: 'center' }); };   // n: the slot it is at rest in (the lists of the caches picture carry their slots' numbers)
      for (let i = 0; i < 3; i++) { ctx.fillStyle = X ? clSlotFill(0, a) : hexA(C.panel, a); ctx.fillRect(rect[0] + i * cell, rect[1], cell, rect[3]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.fg2, 0.9 * a); ctx.strokeRect(rect[0] + i * cell, rect[1], cell, rect[3]); if (X) wText(ctx, String(i), rect[0] + (i + 0.5) * cell, mid + 1, { px: cell * 0.5, family: MONO, color: C.muted, a: 0.85 * a, align: 'center' }); }
      if (X && away > 0.003) { ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.accent, a * away); rr(ctx, rect[0] - 4, rect[1] - 4, rect[2] + 8, rect[3] + 8, 7); ctx.stroke(); }   // in the example it is the list, frame and all, until it is small by the thread's line
      snap.forEach((e, n) => entry(e, [rect[0] + (lerp(n, after.indexOf(e), push) + 0.5) * cell, mid], cell * 0.72, rect[3] * 0.66, push <= 0.001 ? n : push >= 0.999 ? after.indexOf(e) : null));   // what it read: pushed along where the new one comes in before it
      if (fly > 0.003) {
        const over = mid - rect[3] * 0.98, x = lerp(cx, rect[0] + (after.indexOf(b) + 0.5) * cell, fly), y = drop > 0 ? lerp(over, mid, smooth(drop)) : lerp(chip, over, fly);
        entry(b, [x, y], lerp(30, cell * 0.72, fly), lerp(30, rect[3] * 0.66, fly), drop >= 1 ? after.indexOf(b) : null);
      }
    });
    // the standing loops' quick turns (hub.js): a thread's colour going from its square straight into its place in
    // the list (R.dart: the thread, how far, the slot), and a pulse between a thread and the list (R.pulse: up is its
    // read, down its write). The list is the one in the thread's cache, or, where there are no caches, the one in memory
    const inPlan = !!(at && R.ex), listBox = (b) => (inPlan ? at.l1[G.of[b]] : [ax - 1.5 * M.cw, my - M.ch / 2, 3 * M.cw, M.ch]);
    (R.dart || []).forEach(({ b, u, slot }) => {
      if (u <= 0 || u >= 1) return;
      const from = cardPt(b, cardX(b), chipY), r = listBox(b), c = r[2] / 3, to = [r[0] + (slot + 0.5) * c, r[1] + r[3] / 2], v = u * u * (3 - 2 * u);
      const w2 = lerp(34 * cs, c * 0.72, v), h2 = lerp(34 * cs, r[3] * 0.66, v);
      rr(ctx, lerp(from[0], to[0], v) - w2 / 2, lerp(from[1], to[1], v) - h2 / 2, w2, h2, Math.min(12, h2 * 0.24)); ctx.fillStyle = hexA(bandCol(b), Math.min(1, u * 8) * runA); ctx.fill();
    });
    (R.pulse || []).forEach(({ b, u, down }) => {
      if (u <= 0 || u >= 1) return;
      const r = listBox(b), A = [inPlan ? r[0] + r[2] / 2 : ax + (TH.slot[b] - 1) * 60, r[1] - 10], B = cardPt(b, cardX(b), lineY(2) + 30), p0 = down ? B : A, p1 = down ? A : B, v = smooth(u);
      for (let n = 0; n < 4; n++) { const w = clamp(v - n * 0.08, 0, 1); ctx.beginPath(); ctx.arc(lerp(p0[0], p1[0], w), lerp(p0[1], p1[1], w), (11 - 2.2 * n) * cs, 0, TAU); ctx.fillStyle = hexA(bandCol(b), (1 - n * 0.24) * Math.min(1, 6 * u, 6 * (1 - u)) * runA); ctx.fill(); }
    });
    // "when I say focus on something try to decolor other things as well" (q.veil): everything drawn so far loses its
    // colour and steps back, and what is focused on is drawn again over it, lit: an L1 cache (q.foc[0], q.foc[1]),
    // the list in memory (q.foc[2])
    const veil = clamp(q.veil || 0, 0, 1);
    if (veil > 0.003 && at && planS) {
      const ga = ctx.globalAlpha, foc = q.foc || [0, 0, 0];
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = ga * 0.9 * veil; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = ga * 0.5 * veil; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.restore();
      G.l1.forEach((r, k) => { if (foc[k] > 0.003) clBar(ctx, r, 'L1 cache', { ...planS.l1[k], lit: Math.max(planS.l1[k].lit || 0, 0.75 * foc[k]) }, foc[k] * veil); });
      if (foc[2] > 0.003) clList(ctx, at.mem, planS.mem.a * foc[2] * veil, planS.mem.list, { ...planS.mem, lit: Math.max(planS.mem.lit || 0, 0.75 * foc[2]) });
    }
    post.forEach((draw) => draw());
  }
  ctx.restore();
}
