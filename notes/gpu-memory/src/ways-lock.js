// ---------- the lock: ways to show it (to choose from; Erfan, 24 Dec) ----------
// "looking for more ideas with the locks, open a new tab. maybe a single icon for a thread and locks unlock as each
// thread reads. something easily understandable". The three threads' cards over GPU memory as the video has them, the
// lock's two lines around the code; blue, pink and yellow go through one at a time, each reading what the ones before
// stored. Each way shows the lock differently; none is in the video until Erfan picks.
const LK = { T: 13.4, start: 1.0, turn: 3.4, gap: 0.5 };
const lkAt = (i) => LK.start + i * (LK.turn + LK.gap);   // when the first, the second, the third starts
function drawLock(ctx, t, style) {
  const steps = [0, 1, 2].map((i) => { const u = t - lkAt(i); return u < 1.1 ? seg(u, 0, 1.0, linear) : u < 2.1 ? 1 + seg(u, 1.1, 2.0, linear) : 2 + seg(u, 2.1, 3.3, linear); });
  const run = lockRun(steps, { style });
  run.link = run.inside;   // the line to memory of the thread that is at the list is lit, in every way
  if (style === 'key') { run.keyAt = seg(t, lkAt(1) - LK.gap, lkAt(1)) + seg(t, lkAt(2) - LK.gap, lkAt(2)); run.keyA = seg(t, 0.4, 0.9); }
  ctx.save(); ctx.translate(W / 2 - TH.card.cx, 22);   // the cards and memory alone, in the middle
  thDraw(ctx, { a: wFade(t, LK.T), in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run, low: 1, side: 1, time: t, rule: false });
  ctx.restore();
}
const lkMoments = () => [lkAt(0), lkAt(1), lkAt(2), lkAt(2) + LK.turn + 0.2];
defWay('w-lock', 'a lock on every thread: it opens for the one whose turn it is', LK.T, (ctx, t) => drawLock(ctx, t, 'thread'), lkMoments);
defWay('w-lock', 'a lock on every way into memory', LK.T, (ctx, t) => drawLock(ctx, t, 'line'), lkMoments);
defWay('w-lock', 'one lock on the list, in the colour of who holds it', LK.T, (ctx, t) => drawLock(ctx, t, 'list'), lkMoments);
defWay('w-lock', 'one key, handed on', LK.T, (ctx, t) => drawLock(ctx, t, 'key'), lkMoments);
