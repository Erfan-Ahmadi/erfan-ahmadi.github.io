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
  // the fuller picture (beats 48 on): the cards smaller (s) and higher (top), memory lower (mem), and between them the L1
  // caches (l1) and the L2 cache they all share (l2). groups: which threads have the same L1 cache: blue and pink, who
  // are on the same SM (not named in the video), and yellow on its own (Erfan, 24 Dec)
  tier: { s: 0.8, top: 96, mem: 96, groups: [[0, 2], [1]], l1: { y: 476, w: 236, h: 62, cw: 26, ch: 34 }, l2: { y: 596, w: 440, h: 92, cw: 50, ch: 60 } },
  lines: ['list = load(x, y)', 'insert(list, me)', 'store(x, y, list)'],   // Erfan's choice, 24 Dec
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
// A key: a ring, a shaft, two teeth. (x, y) is its middle.
function thKey(ctx, x, y, s, col, a) {
  if (a <= 0.003) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.55); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = hexA(col, a); ctx.lineWidth = s * 0.12;
  ctx.beginPath(); ctx.arc(-s * 0.27, 0, s * 0.19, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.08, 0); ctx.lineTo(s * 0.46, 0); ctx.moveTo(s * 0.27, 0); ctx.lineTo(s * 0.27, s * 0.15); ctx.moveTo(s * 0.43, 0); ctx.lineTo(s * 0.43, s * 0.2); ctx.stroke();
  ctx.restore();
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
  // with the caches), copies (the list copied into them), listA (the list picked out in memory), hiT and hiM (a frame
  // round the threads, round memory), rule (the upright line by the camera view). For the bench's lock ideas, another way
  // to show the lock (style: 'thread', 'line', 'list' or 'key')
  const K = TH.card, top = K.top, chipY = top + 58, cardX = (b) => K.cx + (TH.slot[b] - 1) * (K.w + K.gap);
  const R = q.run || { prog: [0, 0, 0], snap: [[], [], []], mem: [], dim: [1, 1, 1] }, L = clamp(R.lock || 0, 0, 1), cardH = K.h + 68 * L, runA = R.a ?? 1;
  const held = (b) => R.dim[b], popOf = (b) => backOut(seg(cards, 0.62 + TH.slot[b] * 0.05, 0.86 + TH.slot[b] * 0.05, linear));
  // the fuller picture (q.tier): the cards get smaller and go up, memory goes down, and the caches come in between
  const tier = smooth(clamp(q.tier || 0, 0, 1)), TT = TH.tier, cs = lerp(1, TT.s, tier), cTop = lerp(top, TT.top, tier), memDy = TT.mem * tier;
  const cardPt = (px, py) => [K.cx + (px - K.cx) * cs, cTop + (py - top) * cs];   // where a point of the cards is now
  const inCard = (b, draw) => { const cx = cardX(b), pop = popOf(b); if (pop <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(pop, 0, 1) * held(b); ctx.translate(K.cx, cTop); ctx.scale(cs, cs); ctx.translate(-K.cx, -top); ctx.translate(cx, top + K.h / 2); ctx.scale(pop, pop); ctx.translate(-cx, -(top + K.h / 2)); draw(cx); ctx.restore(); };
  if (cards > 0.003) for (let b = 0; b < 3; b++) inCard(b, (cx) => drawCard(ctx, [cx - K.w / 2, top, K.w, cardH]));
  // where the picked pixel's ray meets each quad, in the camera view: its threads are tied to those points
  const hitAt = ring > 0.003 ? tqInLayout(tqLayout({ wide: 1, work: 1, low: q.low, side: q.side }), () => { const ray = tqRay(tqGeo(1), tqPixel(TQ.pix[1]).mid); return Object.fromEntries(ray.hits.map((hit) => [hit.i, tqP(...ray.at(hit.s))])); }) : {};
  // the GPU's threads: empty slots, and the ones a pixel has reached, which run (three lines, one of them lit, each at its own pace)
  F.forEach((f, i) => {
    const me = mine(f), a = poolA * (me ? held(f.b) : dim * others); if (a <= 0.003) return;
    const S = thSlot(i), busy = seg(goOf(f), 0.92, 1), col = colOf(f), at0 = me ? [lerp(S[0], cardX(f.b), moved), lerp(S[1], chipY, moved)] : S, at = me && tier > 0 ? cardPt(at0[0], at0[1]) : at0, size = me ? lerp(s, 64, moved) * cs : s;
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
    // the camera view on one side, the threads on the other: a faint line between them
    if (ruleA > 0.003) { ctx.strokeStyle = hexA(C.line2, 0.9 * seg(cards, 0.7, 1) * ruleA); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(K.rule, top + 10); ctx.lineTo(K.rule, M.y + M.h); ctx.stroke(); }
    // GPU memory, as at the video's start: a block with pins, its name, a row of cells; three of them are this pixel's list
    if (memA > 0.003) {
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
        TH.lines.forEach((line, i) => {
          const on = i === at, ly = lineY(i);
          if (on && runA > 0.003) { rr(ctx, cx - K.w / 2 + 12 + 12 * L, ly - pitch * 0.38, K.w - 24 - 12 * L, pitch * 0.76, 8); ctx.fillStyle = hexA(col, 0.3 * runA); ctx.fill(); }
          wText(ctx, line, tx, ly, { px: 22, family: MONO, color: on && runA > 0.5 ? C.fg : C.muted });
        });
        // the lock: two lines in another colour around the three, and a bar down their side, heavier while this thread is inside it
        if (L > 0.003) {
          const la = L, bx = cx - K.w / 2 + 18, inside = R.inside ? R.inside[b] : 0, lockAt = R.lockLine ? R.lockLine[b] : null;
          if (lockAt && runA > 0.003) { rr(ctx, cx - K.w / 2 + 12, (lockAt === 'b' ? line0 - pitch : line0 + 3 * pitch) - pitch * 0.38, K.w - 24, pitch * 0.76, 8); ctx.fillStyle = hexA(C.accent, 0.24 * runA * la); ctx.fill(); }   // the thread is at one of the lock's two lines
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
      ctx.save(); ctx.strokeStyle = hexA(col, lerp(0.35, 1, lk) * memA * held(b) * (1 - tier)); ctx.lineWidth = 2.5 + 5.5 * lk;
      if (lk > 0.01) { ctx.shadowColor = hexA(col, 0.9 * lk); ctx.shadowBlur = 22 * lk; }
      const foot = cardPt(cx, top + cardH); ctx.beginPath(); ctx.moveTo(foot[0], foot[1]); ctx.lineTo(ax + (TH.slot[b] - 1) * 60, my - M.ch / 2 - 14); ctx.stroke(); ctx.restore();
      if (R.style === 'line' && L > 0.003) {   // (the bench's lock ideas) a padlock where the thread's line goes into memory: shut while it waits, open for the one whose turn it is
        const ins = R.inside[b], y0 = top + cardH, y1 = my - M.ch / 2 - 14, u = (M.y - y0) / (y1 - y0);
        thPadlock(ctx, lerp(cx, ax + (TH.slot[b] - 1) * 60, u), M.y - 2, 42 * (1 + 0.12 * ins), ins, C.accent, memA * L * lerp(0.75, 1, ins) * lerp(1, held(b), 0.5));
      }
      lit = Math.max(lit, bump(p, 0.03, 0.5), bump(p, 2.5, 0.5));
    });
    lit = Math.max(lit, 0.6 * (R.flash || 0));
    // the pixel's list, in memory
    wArray(ctx, ax, my, M.cw, M.ch, 3, R.mem.map((e, n) => ({ q: TQ.cols[TH.band[e]], at: n, a: (R.memA ?? 1) * runA })), { a: memA * listA, lit: lit * runA, outline: 1, time: q.time });
    // "the whole setup with a bunch of threads (highlight the three threads with a rect around it or something) and the gpu memory (highlight the gpu memory)": a dashed frame round each, its dashes going round
    const frame = (r, a) => { if (a <= 0.003) return; ctx.save(); ctx.setLineDash([16, 11]); ctx.lineDashOffset = -q.time * 30; ctx.lineWidth = 3.5; ctx.strokeStyle = hexA(C.fg, 0.9 * a * memA); rr(ctx, r[0], r[1], r[2], r[3], 26); ctx.stroke(); ctx.restore(); };
    frame([K.cx - 1.5 * K.w - K.gap - 18, top - 18, 3 * K.w + 2 * K.gap + 36, cardH + 36], q.hiT || 0);
    frame([M.x - 18, My - 18, M.w + 36, M.h + 16 + 36], q.hiM || 0);
    // the fuller picture: the L1 caches (blue and pink have the same one, yellow its own), the L2 cache they all share,
    // then memory; a line down from each to the next
    if (tier > 0.003) {
      const ca = seg(tier, 0.45, 1) * memA, cp = clamp(q.copies || 0, 0, 1), l2 = [K.cx - TT.l2.w / 2, TT.l2.y, TT.l2.w, TT.l2.h];
      const groups = TT.groups.map((g) => g.reduce((sum, b) => sum + cardPt(cardX(b), 0)[0], 0) / g.length), l1 = (k) => [groups[k] - TT.l1.w / 2, TT.l1.y, TT.l1.w, TT.l1.h];   // each L1 cache stands under the middle of its threads
      const slotsOf = (r, G) => [r[0] + r[2] - 16 - 3 * G.cw, r[1] + (r[3] - G.ch) / 2, 3 * G.cw, G.ch];   // where a copy of the list goes in a cache
      const strip = (r, a, dashed) => {   // three cells: empty room for a copy (dashed), or a copy of the list (its cells, and the list's frame round them)
        const c = r[2] / 3; if (a <= 0.003) return;
        for (let i = 0; i < 3; i++) { if (dashed) { ctx.setLineDash([5, 5]); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.muted, 0.5 * a); ctx.strokeRect(r[0] + i * c, r[1], c, r[3]); ctx.setLineDash([]); } else { ctx.fillStyle = hexA(C.bg, a); ctx.fillRect(r[0] + i * c, r[1], c, r[3]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.fg2, 0.9 * a); ctx.strokeRect(r[0] + i * c, r[1], c, r[3]); } }
        if (!dashed) { ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.accent, a); rr(ctx, r[0] - 4, r[1] - 4, r[2] + 8, r[3] + 8, 7); ctx.stroke(); }
      };
      const cache = (r, G, px, name, has) => { rr(ctx, r[0], r[1], r[2], r[3], 12); ctx.fillStyle = hexA(C.panel, ca); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.line2, ca); ctx.stroke(); wText(ctx, name, r[0] + 16, r[1] + r[3] / 2 + 1, { px, family: MONO, color: C.muted, a: ca }); strip(slotsOf(r, G), ca * (1 - has), true); strip(slotsOf(r, G), ca * has, false); };
      const wire = (x0, y0, x1, y1, col, a) => { ctx.strokeStyle = hexA(col, a); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
      wire(K.cx, l2[1] + l2[3], ax, My, C.fg2, 0.5 * ca);
      cache(l2, TT.l2, 21, 'L2 cache', seg(cp, 0.36, 0.48));
      TT.groups.forEach((g, k) => {
        const r = l1(k), c = r[0] + r[2] / 2;
        g.forEach((b, i) => { const foot = cardPt(cardX(b), top + cardH), f = F.find((fr2) => mine(fr2) && fr2.b === b); wire(foot[0], foot[1], c + (i - (g.length - 1) / 2) * 90, r[1], colOf(f), 0.45 * ca); });   // every thread of the group, down to the one L1 cache
        wire(c, r[1] + r[3], K.cx + (k - (TT.groups.length - 1) / 2) * 200, l2[1], C.fg2, 0.5 * ca);
        cache(r, TT.l1, 17, 'L1 cache', seg(cp, 0.84 + k * 0.06, 0.94 + k * 0.06));
      });
      // "copies of it (copy into caches) could live in each cache level": a copy of the list goes up from memory into the L2 cache, and from there into each L1 cache
      if (cp > 0.003 && cp < 1) {
        const big = [ax - 1.5 * M.cw, my - M.ch / 2, 3 * M.cw, M.ch], mid = slotsOf(l2, TT.l2), u = seg(cp, 0.04, 0.4, linear);
        if (u > 0 && u < 1) strip(lerpRect(big, mid, smooth(u)), ca * seg(u, 0, 0.15), false);
        TT.groups.forEach((g, k) => { const v = seg(cp, 0.5 + k * 0.06, 0.86 + k * 0.06, linear); if (v > 0 && v < 1) strip(lerpRect(mid, slotsOf(l1(k), TT.l1), smooth(v)), ca * seg(v, 0, 0.15), false); });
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
      const cx = cardX(b), big = [ax - 1.5 * M.cw, my - M.ch / 2, 3 * M.cw, M.ch], small = (i) => [cx + K.w / 2 - 30 - 3 * mc.cw, lineY(i) - mc.ch / 2, 3 * mc.cw, mc.ch];
      let rect, a = runA * held(b);
      if (p <= 1) { rect = lerpRect(big, small(0), smooth(seg(p, 0.1, 0.9, linear))); a *= seg(p, 0.03, 0.2); }
      else if (p <= 2) rect = lerpRect(small(0), small(1), smooth(seg(p, 1.05, 1.45, linear)));
      else { rect = lerpRect(lerpRect(small(1), small(2), smooth(seg(p, 2.05, 2.35, linear))), big, smooth(seg(p, 2.4, 2.9, linear))); a *= 1 - seg(p, 2.85, 3); }
      const cell = rect[2] / 3, snap = R.snap[b], after = [...snap, b].sort((u, v) => u - v), mid = rect[1] + rect[3] / 2;
      // the insert, in two moves: the thread's own colour comes from its square to just over its place in the copy; then
      // it goes down into the row, and as it gets there it pushes whatever stands in its place one slot along
      const fly = smooth(seg(p, 1.46, 1.68, linear)), drop = seg(p, 1.68, 1.96, linear), push = backOut(clamp((drop - 0.42) / 0.58, 0, 1));   // the push starts when the two touch
      const entry = (e, cxy, w2, h2) => { rr(ctx, cxy[0] - w2 / 2, cxy[1] - h2 / 2, w2, h2, Math.min(12, h2 * 0.24)); ctx.fillStyle = hexA(bandCol(e), a); ctx.fill(); };
      for (let i = 0; i < 3; i++) { ctx.fillStyle = hexA(C.panel, a); ctx.fillRect(rect[0] + i * cell, rect[1], cell, rect[3]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.fg2, 0.9 * a); ctx.strokeRect(rect[0] + i * cell, rect[1], cell, rect[3]); }
      snap.forEach((e, n) => entry(e, [rect[0] + (lerp(n, after.indexOf(e), push) + 0.5) * cell, mid], cell * 0.72, rect[3] * 0.66));   // what it read: pushed along where the new one comes in before it
      if (fly > 0.003) {
        const over = mid - rect[3] * 0.98, x = lerp(cx, rect[0] + (after.indexOf(b) + 0.5) * cell, fly), y = drop > 0 ? lerp(over, mid, smooth(drop)) : lerp(chipY, over, fly);
        entry(b, [x, y], lerp(30, cell * 0.72, fly), lerp(30, rect[3] * 0.66, fly));
      }
    });
  }
  ctx.restore();
}
