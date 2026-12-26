// ---------- a thread's turn in the standing loops, quicker: four ways (Erfan, 26 Dec) ----------
// "In some visualization the whole read insert write should be done way quicker for example in 64, in like a single
// go. but it feels too slow at times, reading, the data moving there, the code tracing inserting and writing back...
// where they feel slow: the animation loops where it's playing it back to back. give me 4 different versions of a
// faster write for these static loopy animations".
// The loops are the one at beat 64 (the threads working coherently) and the two cards' pictures after it. Each tile
// plays the coherent loop in one style (hubLoop in hub.js); in all of them the list is the new one in a cache, in
// memory and in the other cache at the same moment:
// A, dart: the three lines light together, and the thread's colour goes from its square straight into the list.
// B, sweep: no copy travels; the three lines light one after the other, and the new entry is in the list.
// C, pulse: a pulse comes up from the list to the thread (its read) and goes back down (its write).
// D, fast forward: the full walk as it was, more than twice as fast.
// "Use the enlarged way in the video" puts it into the video's loops until the page is loaded again.
const FT = { kinds: ['dart', 'sweep', 'pulse', 'ff'], view: [222, 106, 1476] };
function drawFast(ctx, t, kind) {
  const k = W / FT.view[2];
  ctx.save(); ctx.scale(k, k); ctx.translate(-FT.view[0] - (TH.card.cx - W / 2), -FT.view[1]);
  thDraw(ctx, { a: 1, in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run: cohLoopRun(t, 1, kind), low: 1, side: 1, time: t, rule: false, listA: 1, tier: 1, copies: 0, full: 0, copyA: 0 });
  ctx.restore();
}
[['dart', 'the colour goes straight into the list (in the video)'], ['sweep', 'the three lines light, the entry appears'], ['pulse', 'a pulse up (read) and back down (write)'], ['ff', 'the full walk, fast forward']]
  .forEach(([kind, name]) => defWay('w-fast', name, hubLoopLen(kind), (ctx, t) => drawFast(ctx, t, kind)));
