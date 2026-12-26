// ---------- ordering and coherency: the two cards (beats 64 on) ----------
// Erfan, 26 Dec: "what I want to get to is a view with two vertical cards, on the left ordering, on the right
// coherency. with small description ... but it doesn't show up immediately, I'm going to build up to it, and then
// play with it, go back and forth to other things."
// The build-up, from his text and notes of that day:
// 64, 64b: "(here a static animation, with coherency written above, the threads inside working coherently and under
//   the title 'Every read gets the latest write')"; "before 65, the coherency thing should play and have similar
//   structure, then when 65 ordering comes it's just pushed to the right. so in 64 as soon as coherency comes the
//   camera setup should probably go away"; and, when that was first built as a card already: "in 64 coherency is in
//   a card, it becomes a card only when ordering comes, so the animation playing with coherent accesses should be
//   larger on screen so the viewer can see what coherency means". So at 64 the camera view goes and the caches
//   picture comes to the middle of the stage, large (PS.big), with "Coherency" written above it (PS.cohT) and, at
//   64b, its line under that (PS.cohD): title, line, picture, as on a card, and no card. In it the threads work
//   coherently, again and again (cohLoopRun).
// 65: "So the lock was only half of the story. It gave us ordering: it decides whose turn it is (maybe some
//   animation here, focus on ordering coherency is out of focus temporarily and arrow from thread to thread, caches
//   are not shown)". Now it becomes a card: the picture, with its title and line, gets small and goes to the right
//   (PS.hub), and loses its colour for the moment (PS.dimC); the Ordering card comes in from the left: the three
//   threads over memory, no caches, through the lock one after the other, a large 1, 2, 3 over them and an arrow
//   from each to the next.
// 65b: "The other half is coherency": that card gets its colour back and is picked out (PS.hubLit).
// 70, 71: "Now coherency (zoom into coherency again) ..." and "and ordering (zoom into ordering) ...". Into the
//   Coherency card is the way it came, backwards (PS.hub back to 0): its picture in the middle of the stage, large,
//   under its title, and no card. Into the Ordering card is the same for that one (PS.zo): its card's edge goes, its
//   picture, numbers, title and line grow to the middle of the stage, and the Coherency card goes off to the right.
//   PS.ordA: the threads in it, which give way to the code (order.js).
// 69: "green checkmark animation being checked next to the titles" (PS.chk0, PS.chk1); the cards step apart for the
//   castle (PS.part, PS.hubCastle), and "make the castle not flicker as soon as the second checkmark hits and then
//   start the camera to orbit it" (PS.fixed).
const HUB = {
  card: [700, 780],                                   // a card, at its own size
  at: [[240, 112], [980, 112]],                       // side by side: ordering, coherency (left, top)
  big: [0.945, 200], head: [110, 52, 172, 38],        // before there are cards (64): the caches picture in the middle of the stage, this large and with its top here; above it the title's baseline and size, and the line's ("should read larger here in 64 and more space from title")
  apart: [[40, 255, 0.68], [1404, 255, 0.68]],        // stepped apart (left, top, scale), the castle between them
  castle: [520, 150, 880, 740], opacity: 11, orbit: [0.9, 1.6],   // the castle between them: its pieces' opacity in percent ("use less opacity value so transparency is more visible"); when the camera sets off after the flickering stops, and how long it takes to get up to speed
  titleY: 100, lineY: 158, pic: [28, 200, 644, 552],  // in a card: the title's and the line's baselines, the picture's room
  atomics: 'Atomics to communicate data',             // what is written under "Ordering" in place of its line at 72 ("write somewhere 'atomics to communicate data'")
  names: ['Ordering', 'Coherency'], lines: ['Memory operations in a defined order', 'Every read gets the latest write'],   // the second is Erfan's; the first he picked from Claude's alternatives to his own "memory operations in correct order" (it is "to later include atomic operations as well and acquire release and how they define memory operations")
  ordBox: [574, 180, 1286, 676],                      // what the three cards over the old memory block take of the stage
  ordBig: { k: 0.9, top: 300, by: 248, r: 38 },       // the Ordering picture alone in the middle of the stage (71): this large and with its top here, its numbers' height and size
  // The pictures' loops: a thread's turn in each style, in seconds. 'slow' is the full walk, as in the example (the
  // list comes to the thread's line, it adds itself, it stores), which felt too slow played back to back ("the whole
  // read insert write should be done way quicker for example in 64, in like a single go"). The four quick ones are
  // side by side on the bench (ways-fast.js); fast is the one the video uses.
  turns: { slow: 3.4, ff: 1.5, sweep: 1.2, dart: 1.2, pulse: 1.3 }, fast: 'dart',
};
// what the caches picture takes of the stage
function hubCachesBox() { const G = clPlanGeo(TH.card.cx, TH.tier.top, TH.tier.s, TH.tier.over, TH.tier.lane); return [G.mem[0], G.sm[0][1], G.mem[2], G.mem[1] + G.mem[3] + 16 - G.sm[0][1]]; }
// Where everything is this frame, or null while there are no cards: each card (left, top, scale), how far the
// Ordering card is in and the Coherency card's frame is there, and where a stage picture goes to stand in its card's
// room (a stage point q is drawn at t + k * q); mv: how far the caches picture is on its way there. z: how far the
// Ordering card has grown to take the stage; out: how far the Coherency card has gone off to the right for it.
function hubNow() {
  const h = clamp(PS.hub, 0, 1); if (h <= 0.001) return null;
  const p = smooth(clamp(PS.part, 0, 1)) * (LEGO.state === 'ready' ? 1 : 0);   // no castle to stand between them: they stay side by side
  const cards = [0, 1].map((i) => { const a = HUB.at[i], b = HUB.apart[i]; return [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(1, b[2], p)]; });
  const pic = (i, box) => { const k = Math.min(HUB.pic[2] / box[2], HUB.pic[3] / box[3]), [cx, cy, s] = cards[i]; return { k: s * k, tx: cx + s * (HUB.pic[0] + (HUB.pic[2] - box[2] * k) / 2 - box[0] * k), ty: cy + s * (HUB.pic[1] + (HUB.pic[3] - box[3] * k) / 2 - box[1] * k) }; };
  const in0 = smooth(seg(h, 0.3, 1, linear)), z = smooth(clamp(PS.zo, 0, 1)), oc = pic(0, HUB.ordBox), B = HUB.ordBig, ob = { k: B.k, tx: W / 2 - B.k * (HUB.ordBox[0] + HUB.ordBox[2] / 2), ty: B.top - B.k * HUB.ordBox[1] };
  return { h, z, out: z * 1040, mv: smooth(seg(h, 0, 0.8, linear)), cards, in0, frame: seg(h, 0.5, 0.95), slide: -(1 - in0) * 820, ord: { k: lerp(oc.k, ob.k, z), tx: lerp(oc.tx, ob.tx, z), ty: lerp(oc.ty, ob.ty, z) }, co: pic(1, hubCachesBox()) };
}
// Where the caches picture stands (a stage point q is drawn at t + k * q): on the stage as it is; then in the middle
// of the stage, large, under its title (PS.big); then on its way into its card's room. us: how far it has shrunk
// into the GPU's box (beat 70b), which is worked out from where it stands on the plain stage.
function hubPicture(hb, us = 0) {
  const b = smooth(clamp(PS.big, 0, 1)) * (1 - us), box = hubCachesBox(), kb = HUB.big[0], k = lerp(1, kb, b), st = { k, tx: lerp(0, W / 2 - kb * (box[0] + box[2] / 2), b), ty: lerp(0, HUB.big[1] - kb * box[1], b) };
  return hb ? { k: lerp(st.k, hb.co.k, hb.mv), tx: lerp(st.tx, hb.co.tx, hb.mv) + hb.out, ty: lerp(st.ty, hb.co.ty, hb.mv) } : st;
}
// The pictures' loop in a style: the three threads take their turns, from the left (blue, pink, yellow). T: how long
// one loop is; u(i): how far the i-th to go is in its turn; a: the lists are there (they come at the loop's start and
// go shortly before its end).
const hubLoopLen = (style = HUB.fast) => 0.3 + 3 * HUB.turns[style] + (style === 'slow' ? 2.0 : 1.5);
function hubTurns(t, style = HUB.fast) {
  const T = hubLoopLen(style), turn = HUB.turns[style], tt = ((t % T) + T) % T;
  return { T, u: (i) => clamp((tt - 0.3 - i * turn) / turn, 0, 1), a: seg(tt, 0, 0.3) * (1 - seg(tt, T - 0.6, T - 0.2)) };
}
// How present each thread's card is: the one whose turn it is stands out, and it stays theirs until the next one's
// turn begins, and the last one's until the loop starts over. So the cards never all light up for a moment between
// two turns (Erfan saw that at beat 45: "a slight bug when all of the threads are enabled for a split second").
function hubDims(t, style = HUB.fast) {
  const { u, T } = hubTurns(t, style), s = [0, 1, 2].map((i) => smooth(seg(u(i), 0, 0.06))), on = [s[0] * (1 - s[1]), s[1] * (1 - s[2]), s[2]];
  if (t >= T) on[2] = Math.max(on[2], 1 - s[0]);   // the loop has started over: the last one's, until the first one's begins
  const some = Math.min(1, on[0] + on[1] + on[2]), dim = [1, 1, 1]; TH_ORDER.forEach((b, i) => { dim[b] = 1 - 0.55 * (some - on[i]); });
  return dim;
}
// One moment of the loop, in a style: what the cards show (prog: the full walk's copy of the list by the lines; trace
// and allOn: the lines lit; the lock), what flies (dart, pulse), the list as it stands, and the flash where a store
// lands. In every style the list is the new one at that moment, wherever it is kept.
//   slow   the full walk: the list comes to the load line, the thread adds itself, the copy goes back
//   ff     the same walk, more than twice as fast
//   sweep  no copy travels: the three lines light one after the other, and the new entry is in the list
//   dart   the three lines light together, and the thread's colour goes from its square straight into the list
//   pulse  a pulse comes up from the list (the read) and goes back down (the write)
function hubLoop(t, style = HUB.fast) {
  const { u, a } = hubTurns(t, style), prog = [0, 0, 0], snap = [[], [], []], inside = [0, 0, 0], released = [0, 0, 0], trace = [-1, -1, -1], lockLine = [null, null, null], allOn = [0, 0, 0], dart = [], pulse = [];
  let list = [], flash = 0;
  TH_ORDER.forEach((b, i) => {
    const v = u(i), now = [...list, b].sort((x, y) => x - y); let land = 1;
    snap[b] = list;
    if (style === 'slow' || style === 'ff') {
      const [r0, r1, r2, r3] = style === 'slow' ? [0.16, 0.36, 0.6, 0.8] : [0.08, 0.34, 0.6, 0.84];
      prog[b] = seg(v, r0, r1, linear) + seg(v, r1, r2, linear) + seg(v, r2, r3, linear); land = r2 + (r3 - r2) * 0.9;
      trace[b] = prog[b] > 0.003 && prog[b] < 3 ? clamp(Math.ceil(prog[b]) - 1, 0, 2) : v > 0.07 && v <= r0 ? 0 : -1;
    } else if (style === 'sweep') {
      land = 0.74; if (v >= 0.14 && v < land) trace[b] = Math.min(2, Math.floor((v - 0.14) / 0.2));
    } else if (style === 'dart') {
      land = 0.62; allOn[b] = seg(v, 0.08, 0.16) * (1 - seg(v, 0.68, 0.8)); if (v > 0.2 && v < land) dart.push({ b, u: seg(v, 0.2, land, linear), slot: now.indexOf(b) });
    } else {   // pulse
      land = 0.78; if (v > 0.1 && v < 0.36) pulse.push({ b, u: seg(v, 0.1, 0.36, linear), down: false }); if (v > 0.52 && v < land) pulse.push({ b, u: seg(v, 0.52, land, linear), down: true });
      if (v >= 0.3 && v < 0.82) trace[b] = v < 0.44 ? 0 : v < 0.52 ? 1 : 2;
    }
    inside[b] = seg(v, 0, 0.06) * (1 - seg(v, 0.9, 0.97)); released[b] = seg(v, 0.9, 0.97) * a;
    if (v > 0 && v < 0.97) { if (v < 0.07) lockLine[b] = 'b'; else if (v >= Math.max(land + 0.05, 0.84)) lockLine[b] = 'e'; }
    if (v >= land) list = now;
    flash = Math.max(flash, seg(v, land - 0.01, land) * (1 - seg(v, land, Math.min(1, land + 0.22))));
  });
  return { prog, snap, inside, released, trace, lockLine, allOn, dart, pulse, list, flash, a, dim: hubDims(t, style) };
}
// Ordering: through the lock one at a time, each adding itself to what the ones before it stored, in memory (there
// are no caches in this picture). Their numbers and the arrows between them are hubBehind's.
function ordLoopRun(t, style = HUB.fast) {
  const L = hubLoop(t, style);
  return { prog: L.prog, snap: L.snap, mem: L.list, memA: L.a, dim: L.dim, inside: L.inside, released: L.released, lockLine: L.lockLine, trace: L.trace, allOn: L.allOn, dart: L.dart, pulse: L.pulse, flash: L.flash, lock: 1, icons: 1, a: L.a };
}
// Coherency: "the threads inside working coherently". The same turns in the caches picture, where each cache holds
// the list. When a thread's store lands, the list is the new one in its cache, in memory and in the other cache, all
// at once ("I liked the version where all of them at the same time take on the new value"). So the next thread gets
// the latest write, and the list ends with all three.
function cohLoopRun(t, fade = 1, style = HUB.fast) {
  const L = hubLoop(t, style);
  return { prog: L.prog, snap: L.snap, mem: [], dim: L.dim, inside: L.inside, released: L.released, lockLine: L.lockLine, trace: L.trace, allOn: L.allOn, dart: L.dart, pulse: L.pulse, lock: 1, icons: 1, a: L.a,
    ex: { mem: L.list, memLit: L.flash * fade, l1: [L.list, L.list], l1A: [1, 1], l1Lit: [L.flash * fade, L.flash * fade], hit: [true, true, true], req: [], wb: [], sync: L.flash * fade, a: L.a * fade } };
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
// A card's title with its check (chk: how far the check is drawn; the title makes room for it), and its line under
// it. (cx, ty, ly): the middle, and the two baselines; k: the title's size (1 in a card at its own size).
function hubHeader(ctx, i, cx, ty, ly, k, { title = 1, line = 1, chk = 0, a = 1, linePx = 30 * k, swap = 0, other = '' } = {}) {   // swap: its line gives way to `other`, which is written in
  const px = 58 * k, r = 25 * k, room = (2 * r + 18 * k) * smooth(seg(chk, 0, 0.3));
  ctx.save(); ctx.globalAlpha *= a;
  const w = writeText(ctx, HUB.names[i], cx + room / 2, ty, title, { px, weight: 600, family: SERIF, align: 'center' });
  hubCheck(ctx, cx + room / 2 - w / 2 - 18 * k - r, ty - px * 0.3, r, chk);
  writeText(ctx, HUB.lines[i], cx, ly, line, { px: linePx, family: SANS, color: C.fg2, align: 'center', alpha: 1 - seg(swap, 0, 0.25) });
  if (swap > 0.2) writeText(ctx, other, cx, ly, seg(swap, 0.2, 1, linear), { px: linePx, family: SANS, color: C.fg, align: 'center' });
  ctx.restore();
}
// Behind the caches picture: the two cards' panels, and the Ordering card's picture with its arrows.
function hubBehind(ctx, hb) {
  const t = loopT('hub') - PS.heldO, lit = clamp(PS.hubLit, 0, 1), [cw, ch] = HUB.card;   // the Ordering picture's own clock: held still while that card is out of focus
  hb.cards.forEach(([x, y, s], i) => {
    const a = i === 0 ? hb.in0 * (1 - hb.z) : hb.frame; if (a <= 0.003) return;   // the Ordering card's own edge goes as it takes the stage
    ctx.save(); ctx.translate(x + (i === 0 ? hb.slide : hb.out), y); ctx.scale(s, s);
    rr(ctx, 0, 0, cw, ch, 18); ctx.fillStyle = hexA(C.bg, a); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();   // the stage's own ground inside, so the pictures look as they did on it
    if (i === 1 && lit > 0.003) { ctx.save(); ctx.shadowColor = hexA(C.accent, 0.7 * lit); ctx.shadowBlur = 30 * lit; ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.accent, lit * a); rr(ctx, 0, 0, cw, ch, 18); ctx.stroke(); ctx.restore(); }   // "The other half is coherency": that card is picked out
    ctx.restore();
  });
  const oa = clamp(PS.ordA, 0, 1); if (hb.in0 <= 0.003 || oa <= 0.003) return;
  const o = hb.ord, K = TH.card, at = (qx, qy) => [hb.slide + o.tx + o.k * qx, o.ty + o.k * qy];   // a stage point of the ordering picture, on its card
  ctx.save(); ctx.translate(hb.slide + o.tx, o.ty); ctx.scale(o.k, o.k);
  thDraw(ctx, { a: hb.in0 * oa, in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run: ordLoopRun(t), low: 1, side: 1, time: t, rule: false, listA: 1 });
  ctx.restore();
  // "arrow from thread to thread", and "the numbers 1 2 3 need to be larger and more visible and arrows between
  // threads": over each thread a large badge with its number, in its colour, and an arrow from each badge to the next.
  // The badge of the thread whose turn it is stands out; an arrow is there faintly, and is drawn over brightly as the
  // turn passes along it
  const { u, a } = hubTurns(t), [, cy0, s0] = hb.cards[0], xs = [0, 1, 2].map((n) => at(K.cx + (n - 1) * (K.w + K.gap), 0)[0]), y = lerp(cy0 + s0 * 254, HUB.ordBig.by, hb.z), r = lerp(31 * s0, HUB.ordBig.r, hb.z), s = r / 31;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha *= hb.in0 * oa;
  [0, 1].forEach((i) => {
    const P0 = [xs[i] + r + 12 * s, y], P2 = [xs[i + 1] - r - 14 * s, y], P1 = [(P0[0] + P2[0]) / 2, y - 30 * s], pass = seg(Math.max(u(i) - 0.9, u(i + 1) * 0.4) / 0.14, 0, 1, linear) * a;
    const stroke = (to, col, al, w) => { if (al <= 0.003 || to <= 0) return; ctx.strokeStyle = hexA(col, al); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); for (let n = 1; n <= 24; n++) { const q = quad(P0, P1, P2, (to * n) / 24); ctx.lineTo(q[0], q[1]); } ctx.stroke(); };
    const head = (col, al) => { if (al <= 0.003) return; const e = quad(P0, P1, P2, 1), b = quad(P0, P1, P2, 0.9), ang = Math.atan2(e[1] - b[1], e[0] - b[0]), L = 20 * s; ctx.fillStyle = hexA(col, al); ctx.beginPath(); ctx.moveTo(e[0] + 6 * s * Math.cos(ang), e[1] + 6 * s * Math.sin(ang)); ctx.lineTo(e[0] - L * Math.cos(ang - 0.44), e[1] - L * Math.sin(ang - 0.44)); ctx.lineTo(e[0] - L * Math.cos(ang + 0.44), e[1] - L * Math.sin(ang + 0.44)); ctx.closePath(); ctx.fill(); };
    stroke(1, C.fg2, 0.4, 3.5 * s); head(C.fg2, 0.4 * (1 - seg(pass, 0.85, 1)));
    stroke(smooth(pass), C.fg, seg(pass, 0, 0.1), 4.5 * s); head(C.fg, seg(pass, 0.85, 1));
  });
  TH_ORDER.forEach((b, i) => { const on = seg(u(i), 0, 0.05) * (1 - seg(u(i), 0.95, 1)) * a; wBadge(ctx, xs[i], y, r, TQ.cols[TH.band[b]], i + 1, lerp(0.62, 1, on), 1 + 0.14 * on); });
  ctx.restore();
}
// Over it: the titles, their lines and checks, the castle between the cards, and what is out of focus losing its
// colour. Before there are cards, "Coherency" and its line stand over the caches picture in the middle of the stage;
// as that picture becomes a card they go to their places on it.
function hubFront(ctx, hb) {
  if (PS.cohT > 0.003) {
    const [ty0, px0, ly0, lpx0] = HUB.head, mv = hb ? hb.mv : 0, c = hb ? hb.cards[1] : [0, 0, 1], L = (a, b) => lerp(a, b, mv);
    hubHeader(ctx, 1, L(W / 2, c[0] + (c[2] * HUB.card[0]) / 2) + (hb ? hb.out : 0), L(ty0, c[1] + c[2] * HUB.titleY), L(ly0, c[1] + c[2] * HUB.lineY), L(px0 / 58, c[2]), { title: PS.cohT, line: PS.cohD, chk: PS.chk1, linePx: L(lpx0, 30 * c[2]) });
  }
  if (!hb) return;
  const [x, y, s] = hb.cards[0], Z = (a, b) => lerp(a, b, hb.z);   // alone on the stage (71), "Ordering" and its line stand where "Coherency" and its line stood at 64
  hubHeader(ctx, 0, Z(x + hb.slide + (s * HUB.card[0]) / 2, W / 2), Z(y + s * HUB.titleY, HUB.head[0]), Z(y + s * HUB.lineY, HUB.head[2]), Z(s, HUB.head[1] / 58), { chk: PS.chk0, a: hb.in0, linePx: Z(30 * s, HUB.head[3]), swap: clamp(PS.lineB, 0, 1), other: HUB.atomics });
  // The castle between the cards, as the page's MLAB without an interlock draws it (it flickers on a GPU that runs
  // its fragments together); from the moment the second check is drawn it is steady, and then the camera goes round
  // it. The page has no interlock to draw the real fix with, so the steady castle is ordinary blending, sorted for
  // the view it is seen from.
  const ca = clamp(PS.hubCastle, 0, 1);
  if (ca > 0.003 && LEGO.state === 'ready') {
    const fixed = PS.fixed > 0.5, ft = fixed ? Math.max(0, loopT('fixed') - HUB.orbit[0]) : 0, ramp = HUB.orbit[1], turned = PRES_LEGO.rate * (ft < ramp ? (ft * ft) / (2 * ramp) : ft - ramp / 2);   // the camera gets up to speed gently
    drawLego(ctx, HUB.castle, { mode: fixed ? 'sorted' : 'racy', yaw: LEGO.VIEW0.yaw + turned, reveal: 1, lift: 0, pixel: PRES_LEGO.pixel, k: PRES_LEGO.k, spin: PRES_LEGO.spin, opacity: HUB.opacity, a: ca, behind: C.bg });
    // its picture's ground is not quite the stage's: the edges of its box go over into the stage
    const r = HUB.castle, m = 46, strip = (x0, y0, x1, y1, bx, by, bw, bh) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, hexA(C.bg, ca)); g.addColorStop(1, hexA(C.bg, 0)); ctx.fillStyle = g; ctx.fillRect(bx, by, bw, bh); };
    strip(r[0], 0, r[0] + m, 0, r[0] - 1, r[1] - 1, m + 1, r[3] + 2); strip(r[0] + r[2], 0, r[0] + r[2] - m, 0, r[0] + r[2] - m, r[1] - 1, m + 1, r[3] + 2);
    strip(0, r[1], 0, r[1] + m, r[0] - 1, r[1] - 1, r[2] + 2, m + 1); strip(0, r[1] + r[3], 0, r[1] + r[3] - m, r[0] - 1, r[1] + r[3] - m, r[2] + 2, m + 1);
  }
  // out of focus ("when I say focus on something try to decolor other things as well"): a card loses its colour and steps back
  [[0, 0], [1, clamp(PS.dimC, 0, 1)]].forEach(([i, d]) => {
    if (d <= 0.003) return;
    const [cx, cy, cs] = hb.cards[i], bx = cx + (i === 0 ? hb.slide : hb.out) - 3, by = cy - 3, bw = HUB.card[0] * cs + 6, bh = HUB.card[1] * cs + 6, ga = ctx.globalAlpha;
    ctx.save(); rr(ctx, bx, by, bw, bh, 20 * cs); ctx.clip();
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = ga * 0.92 * d; ctx.fillStyle = '#808080'; ctx.fillRect(bx, by, bw, bh);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = ga * 0.5 * d; ctx.fillStyle = C.bg; ctx.fillRect(bx, by, bw, bh);
    ctx.restore();
  });
}
