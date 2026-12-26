// ---------- the write that is not in memory yet: four ways to show it (Erfan, 26 Dec) ----------
// "[Now I need a better way to say what's below, maybe I need to show where things are going wrong in a better way, I
// don't know what's wrong but feels off and not that understandable. like when the write isn't making it all the way
// back to gpu memory]" and, at "before the write has a chance to make it all the way back to memory": "(I may need to
// show something regarding this)". He did not want the write creeping slowly towards memory. Each tile plays the same
// stretch of the example, from blue's store to pink's read, with another way of showing that blue's cache has the
// write and memory does not (exampleRun's `pend`, drawn in thDraw):
// A, "not equal": everything else loses its colour for a moment, the two lists are picked out, and a "not equal"
//    comes on the line between them and stays there until that write lands. The video uses this one for now.
// B, the write sets off and waits in the lane, behind a bar, with three dots over it.
// C, memory's list is marked "stale".
// D, a spinner on the way out of the cache: still being written back.
const PD = { T: 13, from: 2.4, to: 6.7 };
function drawPend(ctx, t, kind) {
  const e = lerp(PD.from, PD.to, clamp((t - 0.6) / (PD.T - 1.8), 0, 1));
  ctx.save(); ctx.translate(-(TH.card.cx - W / 2), 0);
  thDraw(ctx, { a: wFade(t, PD.T), in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run: { ...exampleRun(e, 1, kind), lock: 1, icons: 1, a: 1 }, low: 1, side: 1, time: t, rule: false, listA: 1, tier: 1, copies: 0, full: 0, copyA: 0 });
  ctx.restore();
}
defWay('w-pend', 'not equal: the cache and memory, picked out (in the video)', PD.T, (ctx, t) => drawPend(ctx, t, 'neq'));
defWay('w-pend', 'the write waits in the lane, behind a bar', PD.T, (ctx, t) => drawPend(ctx, t, 'gate'));
defWay('w-pend', 'memory\u2019s list is marked stale', PD.T, (ctx, t) => drawPend(ctx, t, 'tags'));
defWay('w-pend', 'a spinner on the way out: still being written back', PD.T, (ctx, t) => drawPend(ctx, t, 'spin'));
