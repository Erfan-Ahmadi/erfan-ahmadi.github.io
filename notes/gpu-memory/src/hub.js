// ---------- ordering and coherency: the two cards (beats 64 on) ----------
// Erfan, 26 Dec: "what I want to get to is a view with two vertical cards, on the left ordering, on the right
// coherency. with small description, under coherency it writes 'readers get the latest writes'. but it doesn't show
// up immediately, I'm going to build up to it, and then play with it, go back and forth to other things."
// The build-up, from his text: "coherency shows up in the title above" the caches picture (PS.cohT), then its line
// beside it (PS.cohD); then "ordering comes from the left and now you have the two vertical cards" (PS.hub): the
// caches picture, with that title and line, gets small and becomes the card on the right, and the Ordering card
// comes in from the left. A card has its title, a line under it, and a small picture that plays: on the left the
// three threads going through the lock one after the other; on the right the same turns with the list the same in
// memory and in both caches, every write there at once. Later "green checkmark animation being checked next to the
// titles" (PS.chk0, PS.chk1), and the cards step apart for the castle, whose flickering stops (PS.part,
// PS.hubCastle, PS.fixed).
const HUB = {
  card: [700, 780],                                   // a card, at its own size
  at: [[240, 112], [980, 112]],                       // side by side: ordering, coherency (left, top)
  apart: [[40, 255, 0.68], [1404, 255, 0.68]],        // stepped apart (left, top, scale), the castle between them
  castle: [520, 150, 880, 740],
  titleY: 100, lineY: 158, pic: [28, 200, 644, 552],  // in a card: the title's and the line's baselines, the picture's room
  names: ['Ordering', 'Coherency'], lines: ['threads take turns', 'readers get the latest writes'],   // the second line is Erfan's; the first is Claude's, to stand beside it
  ordBox: [574, 180, 1286, 676],                      // what the three cards over the old memory block take of the stage
  T: 9.4, turn: 2.5,                                  // the pictures' loop, and a thread's turn in it
  title: [112, 46, 28],                               // the title above the caches picture: its baseline, its size, the size of the line beside it
};
// what the caches picture takes of the stage
function hubCachesBox() { const G = clPlanGeo(TH.card.cx, TH.tier.top, TH.tier.s, TH.tier.over, TH.tier.lane); return [G.mem[0], G.sm[0][1], G.mem[2], G.mem[1] + G.mem[3] + 16 - G.sm[0][1]]; }
// Where everything is this frame, or null while there are no cards: each card (left, top, scale), how far the
// Ordering card is in and the frames are there, and where a stage picture goes to stand in its card's room (a stage
// point q goes to t + k * q). The caches picture is on its way there from the stage itself (mv).
function hubNow() {
  const h = clamp(PS.hub, 0, 1); if (h <= 0.001) return null;
  const p = smooth(clamp(PS.part, 0, 1)) * (LEGO.state === 'ready' ? 1 : 0);   // no castle to stand between them: they stay side by side
  const cards = [0, 1].map((i) => { const a = HUB.at[i], b = HUB.apart[i]; return [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(1, b[2], p)]; });
  const pic = (i, box) => { const k = Math.min(HUB.pic[2] / box[2], HUB.pic[3] / box[3]), [cx, cy, s] = cards[i]; return { k: s * k, tx: cx + s * (HUB.pic[0] + (HUB.pic[2] - box[2] * k) / 2 - box[0] * k), ty: cy + s * (HUB.pic[1] + (HUB.pic[3] - box[3] * k) / 2 - box[1] * k) }; };
  const mv = smooth(seg(h, 0, 0.8, linear)), co = pic(1, hubCachesBox()), in0 = smooth(seg(h, 0.3, 1, linear));
  return { h, mv, cards, in0, frame: seg(h, 0.5, 0.95), slide: -(1 - in0) * 780, ord: pic(0, HUB.ordBox), co: { k: lerp(1, co.k, mv), tx: lerp(0, co.tx, mv), ty: lerp(0, co.ty, mv) } };
}
// The pictures' loop: the three threads take their turns, from the left (blue, pink, yellow). u(i): how far the i-th
// to go is in its turn; a: the lists are there (they come at the loop's start and go shortly before its end).
function hubTurns(t) {
  const tt = ((t % HUB.T) + HUB.T) % HUB.T;
  return { u: (i) => clamp((tt - 0.3 - i * HUB.turn) / HUB.turn, 0, 1), a: seg(tt, 0, 0.3) * (1 - seg(tt, HUB.T - 0.7, HUB.T - 0.25)) };
}
// Ordering: through the lock one at a time, each reading what the ones before it stored (lockRun), numbered 1, 2, 3.
function ordLoopRun(t) {
  const { u, a } = hubTurns(t);
  return { ...lockRun([0, 1, 2].map((i) => 3 * seg(u(i), 0.06, 0.9, linear)), { memA: a, icons: 1, a }), nums: [1, 1, 1] };
}
// Coherency: the same turns in the caches picture; when a thread stores, the list is the new one in memory and in
// both caches at once.
function cohLoopRun(t, fade = 1) {
  const { u, a } = hubTurns(t), inside = [0, 0, 0], released = [0, 0, 0], trace = [-1, -1, -1], lockLine = [null, null, null]; let list = [], flash = 0;
  TH_ORDER.forEach((b, i) => {
    const v = u(i); if (v >= 0.84) list = [...list, b].sort((x, y) => x - y);   // its store lands at 0.84 of its turn
    inside[b] = seg(v, 0, 0.05) * (1 - seg(v, 0.93, 0.98)); released[b] = seg(v, 0.93, 0.98) * a;
    if (v > 0 && v < 0.98) { if (v < 0.12) lockLine[b] = 'b'; else if (v >= 0.86) lockLine[b] = 'e'; else trace[b] = Math.min(2, Math.floor((v - 0.12) / (0.74 / 3))); }
    flash = Math.max(flash, seg(v, 0.82, 0.84) * (1 - seg(v, 0.84, 1)));
  });
  const any = Math.max(...inside);
  return { prog: [0, 0, 0], snap: [[], [], []], mem: [], dim: inside.map((w) => 1 - 0.55 * (any - w)), inside, released, lockLine, trace, lock: 1, icons: 1, a,
    ex: { mem: list, memLit: flash * fade, l1: [list, list], l1A: [1, 1], l1Lit: [flash * fade, flash * fade], hit: [true, true, true], req: [], wb: [], a: a * fade } };
}
// A green check in a ring, drawn: the ring first, then the tick (p: 0 to 1).
function hubCheck(ctx, cx, cy, r, p, a = 1) {
  if (p <= 0.003 || a <= 0.003) return;
  const fx = PS.fixed > 0.5 ? loopT('fixed') : -1, ring = seg(p, 0, 0.5, linear), tick = seg(p, 0.42, 0.95, linear), pop = 1 + 0.14 * bump(p, 0.9, 0.1) + (fx >= 0 ? 0.22 * bump(fx, 0.18, 0.3) : 0);   // as the flickering stops, both checks answer with a small pop
  ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = hexA(C.green, 0.16 * seg(p, 0.5, 1) * a); ctx.fill();
  ctx.strokeStyle = hexA(C.green, a); ctx.lineWidth = r * 0.17; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * smooth(ring)); ctx.stroke();
  if (tick > 0) {   // down to its corner, then up: two strokes, one after the other
    const A = [-0.42 * r, 0.04 * r], B = [-0.1 * r, 0.36 * r], D = [0.46 * r, -0.32 * r], l1 = Math.hypot(B[0] - A[0], B[1] - A[1]), l2 = Math.hypot(D[0] - B[0], D[1] - B[1]), d = smooth(tick) * (l1 + l2);
    ctx.lineWidth = r * 0.2; ctx.beginPath(); ctx.moveTo(A[0], A[1]);
    if (d <= l1) ctx.lineTo(lerp(A[0], B[0], d / l1), lerp(A[1], B[1], d / l1)); else { ctx.lineTo(B[0], B[1]); ctx.lineTo(lerp(B[0], D[0], (d - l1) / l2), lerp(B[1], D[1], (d - l1) / l2)); }
    ctx.stroke();
  }
  ctx.restore();
}
// A card's title with its check (chk: how far the check is drawn; the title makes room for it), and its line.
// (cx, ty, ly): the middle, and the two baselines; k: the size (1 in a card at its own size).
function hubHeader(ctx, i, cx, ty, ly, k, { title = 1, line = 1, chk = 0, a = 1, lineX = cx, linePx = 30 * k } = {}) {
  const px = 58 * k, r = 25 * k, room = (2 * r + 18 * k) * smooth(seg(chk, 0, 0.3));
  ctx.save(); ctx.globalAlpha *= a;
  const w = writeText(ctx, HUB.names[i], cx + room / 2, ty, title, { px, weight: 600, family: SERIF, align: 'center' });
  hubCheck(ctx, cx + room / 2 - w / 2 - 18 * k - r, ty - px * 0.3, r, chk);
  writeText(ctx, HUB.lines[i], lineX, ly, line, { px: linePx, family: SANS, color: C.fg2, align: 'center' });
  ctx.restore();
}
// Behind the caches picture: the two cards' panels, and the Ordering card's picture.
function hubBehind(ctx, hb) {
  const t = loopT('hub'), lit = clamp(PS.hubLit, 0, 1), [cw, ch] = HUB.card;
  hb.cards.forEach(([x, y, s], i) => {
    const a = i === 0 ? hb.in0 : hb.frame; if (a <= 0.003) return;
    ctx.save(); ctx.translate(x + (i === 0 ? hb.slide : 0), y); ctx.scale(s, s); ctx.globalAlpha *= i === 0 ? 1 - 0.5 * lit : 1;
    rr(ctx, 0, 0, cw, ch, 18); ctx.fillStyle = hexA(C.bg, a); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();   // the stage's own ground inside, so the pictures look as they did on it
    if (i === 1 && lit > 0.003) { ctx.save(); ctx.shadowColor = hexA(C.accent, 0.7 * lit); ctx.shadowBlur = 30 * lit; ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.accent, lit * a); rr(ctx, 0, 0, cw, ch, 18); ctx.stroke(); ctx.restore(); }   // "It's about coherency": that card is picked out
    ctx.restore();
  });
  if (hb.in0 <= 0.003) return;
  ctx.save(); ctx.globalAlpha *= 1 - 0.5 * lit; ctx.translate(hb.slide + hb.ord.tx, hb.ord.ty); ctx.scale(hb.ord.k, hb.ord.k);
  thDraw(ctx, { a: hb.in0, in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run: ordLoopRun(t), low: 1, side: 1, time: t, rule: false, listA: 1 });
  ctx.restore();
}
// Over it: the titles, their lines and checks, and the castle between the cards. Before there are cards, the title
// "Coherency" stands above the caches picture (cx0: that picture's middle) with its line beside it; as the picture
// becomes the card they go to their places on it.
function hubFront(ctx, hb, cx0) {
  const [ty0, px0, lpx0] = HUB.title, mv = hb ? hb.mv : 0;
  if (PS.cohT > 0.003) {
    font(ctx, px0, 600, SERIF); const wT = ctx.measureText(HUB.names[1]).width; font(ctx, lpx0, 500, SANS); const wL = ctx.measureText(HUB.lines[1]).width;
    const gap = 30, on = clamp(PS.cohD, 0, 1) > 0 ? 1 : 0, group = wT + on * smooth(seg(PS.cohD, 0, 0.25)) * (gap + wL), x0 = cx0 - group / 2;   // the title makes room as its line starts to be written
    const from = { cx: x0 + wT / 2, ty: ty0, lx: x0 + wT + gap + wL / 2, ly: ty0 - 3, k: px0 / 58, lpx: lpx0 };
    const c = hb ? hb.cards[1] : [0, 0, 1], to = { cx: c[0] + c[2] * HUB.card[0] / 2, ty: c[1] + c[2] * HUB.titleY, lx: c[0] + c[2] * HUB.card[0] / 2, ly: c[1] + c[2] * HUB.lineY, k: c[2], lpx: 30 * c[2] };
    const L = (key) => lerp(from[key], to[key], mv);
    hubHeader(ctx, 1, L('cx'), L('ty'), 0, L('k'), { title: PS.cohT, line: 0, chk: PS.chk1 });
    // the line does not travel (it would cross the title): it goes where it stood beside the title, and comes under it on the card
    [[from, 1 - seg(mv, 0, 0.3)], [to, seg(mv, 0.62, 1)]].forEach(([at, a]) => writeText(ctx, HUB.lines[1], at.lx, at.ly, PS.cohD, { px: at.lpx, family: SANS, color: C.fg2, align: 'center', alpha: a }));
  }
  if (!hb) return;
  const [x, y, s] = hb.cards[0];
  hubHeader(ctx, 0, x + hb.slide + s * HUB.card[0] / 2, y + s * HUB.titleY, y + s * HUB.lineY, s, { chk: PS.chk0, a: hb.in0 * (1 - 0.5 * clamp(PS.hubLit, 0, 1)) });
  // "we get rid of the flickering": the castle between the cards, as the page's MLAB without an interlock draws it
  // (it flickers on a GPU that runs its fragments together), and then steady. The page has no interlock to draw the
  // real fix with, so the steady castle is ordinary blending, sorted for this view.
  const ca = clamp(PS.hubCastle, 0, 1);
  if (ca > 0.003 && LEGO.state === 'ready') {
    const fixed = PS.fixed > 0.5;
    drawLego(ctx, HUB.castle, { mode: fixed ? 'sorted' : 'racy', reveal: 1, lift: 0, pixel: PRES_LEGO.pixel, k: PRES_LEGO.k, spin: PRES_LEGO.spin, opacity: PRES_LEGO.opacity, a: ca, behind: C.bg });
    // its picture's ground is not quite the stage's: the edges of its box go over into the stage
    const r = HUB.castle, m = 46, strip = (x0, y0, x1, y1, bx, by, bw, bh) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, hexA(C.bg, ca)); g.addColorStop(1, hexA(C.bg, 0)); ctx.fillStyle = g; ctx.fillRect(bx, by, bw, bh); };
    strip(r[0], 0, r[0] + m, 0, r[0] - 1, r[1] - 1, m + 1, r[3] + 2); strip(r[0] + r[2], 0, r[0] + r[2] - m, 0, r[0] + r[2] - m, r[1] - 1, m + 1, r[3] + 2);
    strip(0, r[1], 0, r[1] + m, r[0] - 1, r[1] - 1, r[2] + 2, m + 1); strip(0, r[1] + r[3], 0, r[1] + r[3] - m, r[0] - 1, r[1] + r[3] - m, r[2] + 2, m + 1);
  }
}
