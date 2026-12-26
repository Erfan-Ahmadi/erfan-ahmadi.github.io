// ---------- the write that is not in memory yet: ways to show it (Erfan, 26 Dec) ----------
// "[Now I need a better way to say what's below, maybe I need to show where things are going wrong in a better way, I
// don't know what's wrong but feels off and not that understandable. like when the write isn't making it all the way
// back to gpu memory]" and, at "before the write has a chance to make it all the way back to memory": "(I may need to
// show something regarding this)". He did not want the write creeping slowly towards memory.
// Of the first four ways he said: "I like the spinning and the dot thing, we're getting closer. let's do more
// visualizations and remove the other 2, also I don't want to wait to see that, just do the part about the animation
// we're iterating on." So the "not equal" between the two lists and the "stale" tag on memory's went; the spinner
// and the write that waits behind a bar with its three dots stayed (A, B); and there are four more, of that kind
// (exampleRun's `pend`, drawn in thDraw):
// C, the three dots alone, on the line, halfway to memory.
// D, a ring that fills: the cache writes back when it is full, and pink reads long before that.
// E, a spinner on the corner of the list in the cache, as on a file that is still being synced.
// F, a dot on that corner, as on an editor's tab with unsaved changes.
// Each tile is only that moment, at the video's own pace, the picture filling the tile: the mark comes on at once,
// and pink's read from memory follows (press 51e4 and 51f). "Use this way in the video" puts the enlarged one into the video.
const PD = { kinds: ['spin', 'gate', 'dots', 'ring', 'badge', 'dirty'], lead: 0.25, hold: 1.6, view: [276, 122, 1368] };   // view: what a tile shows (left, top, width): the caches picture and nothing round it
PD.T = PD.lead + 5 + PD.hold;   // 5: what presses 51e4 and 51f take in the video (EX.dur[4] + EX.dur[5]; EX itself comes later in the page)
function drawPend(ctx, t, kind) {
  const e = Math.min(6, exAt(EX.at[4] + Math.max(0, t - PD.lead))), k = W / PD.view[2];
  ctx.save(); ctx.scale(k, k); ctx.translate(-PD.view[0] - (TH.card.cx - W / 2), -PD.view[1]);
  thDraw(ctx, { a: wFade(t, PD.T, 0.25, 0.4), in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run: { ...exampleRun(e, 1, kind), lock: 1, icons: 1, a: 1 }, low: 1, side: 1, time: t, rule: false, listA: 1, tier: 1, copies: 0, full: 0, copyA: 0 });
  ctx.restore();
}
[['spin', 'a spinner on the way out (in the video)'], ['gate', 'the write waits behind a bar'], ['dots', 'three dots on the line to memory'],
  ['ring', 'a ring fills until it writes back'], ['badge', 'a sync spinner on the list\u2019s corner'], ['dirty', 'a dot on the list, as on an unsaved tab']]
  .forEach(([kind, name]) => defWay('w-pend', name, PD.T, (ctx, t) => drawPend(ctx, t, kind)));
