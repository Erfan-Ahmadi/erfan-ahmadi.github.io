// ---------- the write that is not in memory yet: ways to show it (Erfan, 26 Dec) ----------
// "[Now I need a better way to say what's below, maybe I need to show where things are going wrong in a better way, I
// don't know what's wrong but feels off and not that understandable. like when the write isn't making it all the way
// back to gpu memory]" and, at "before the write has a chance to make it all the way back to memory": "(I may need to
// show something regarding this)". He did not want the write creeping slowly towards memory.
// Round one, four ways: "I like the spinning and the dot thing, we're getting closer. let's do more visualizations and
// remove the other 2, also I don't want to wait to see that, just do the part about the animation we're iterating on."
// Round two, six ways: "I like the dot dot dot but closer to the cache maybe on the vertical line and more dots".
// So now (exampleRun's `pend`, drawn in thDraw):
// A, five dots down the upright line out of blue's cache, in place of that line, lighting one after the other
//    towards memory. The video uses this one.
// B, the same dots going on round the corner into the lane, smaller and fainter as they go.
// The ways that went (a "not equal" between the two lists, a "stale" tag on memory's, a spinner, the write waiting
// behind a bar, a ring that fills, a spinner or a dot on the list's corner) are in the repository's history.
// Each tile is only that moment, at the video's own pace, the picture filling the tile: the dots come on at once, and
// pink's read from memory follows (press 51e4 and 51f). "Use the enlarged way in the video" puts it into the video.
const PD = { kinds: ['dots', 'trail'], lead: 0.25, hold: 1.6, view: [222, 106, 1476] };   // view: what a tile shows (left, top, width): the caches picture and nothing round it
PD.T = PD.lead + 4.8 + PD.hold;   // 4.8: what presses 51e4 and 51f take in the video (EX.dur[4] + EX.dur[5]; EX itself comes later in the page)
function drawPend(ctx, t, kind) {
  const e = Math.min(6, exAt(EX.at[4] + Math.max(0, t - PD.lead))), k = W / PD.view[2];
  ctx.save(); ctx.scale(k, k); ctx.translate(-PD.view[0] - (TH.card.cx - W / 2), -PD.view[1]);
  thDraw(ctx, { a: wFade(t, PD.T, 0.25, 0.4), in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run: { ...exampleRun(e, 1, kind), lock: 1, icons: 1, a: 1 }, low: 1, side: 1, time: t, rule: false, listA: 1, tier: 1, copies: 0, full: 0, copyA: 0 });
  ctx.restore();
}
[['dots', 'five dots down the line out of the cache (in the video)'], ['trail', 'the dots go on round the corner, fading']]
  .forEach(([kind, name]) => defWay('w-pend', name, PD.T, (ctx, t) => drawPend(ctx, t, kind)));
