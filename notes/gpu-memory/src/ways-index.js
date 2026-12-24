// ---------- numbers in the lists: 0, 1, 2 (designs to choose from; Erfan, 24 Dec) ----------
// The color arrays as the video has them, the two ray pixels filled, while blue, yellow and pink go into the other
// lists; each way writes the slots' numbers differently. Not in the video yet: Erfan picks one, and says how it comes in.
const IX = { T: 11, moments: [0.5, 2.6, 4.8, 7.2] };
function drawIndex(ctx, t, design) {
  const s = (a, b, e) => seg(t, a, b, e), yellow = s(3.0, 4.6, linear);
  tqDraw(ctx, { a: wFade(t, IX.T), morph: 1, drawn: [0, 0, 0], cross: 1, rays: [{ on: 0, step: 0 }, { on: 0, step: 0 }], exact: false, wide: 1, pic: 0, lists: 1, pre: 1, idx: design, focus: [0, 0],
    quadA: [s(5.2, 5.6), s(3.0, 3.4), s(0.8, 1.2)], ins: { blue: s(0.8, 2.4, linear), yellowShow: yellow, yellowL: yellow, yellowR: yellow, pink: s(5.2, 6.8, linear) } });
}
defWay('w-index', 'faint in the slots; an entry covers its number', IX.T, (ctx, t) => drawIndex(ctx, t, 'slot'), () => IX.moments);
defWay('w-index', 'in the slots, and on the entries too', IX.T, (ctx, t) => drawIndex(ctx, t, 'both'), () => IX.moments);
defWay('w-index', 'small, under the slots', IX.T, (ctx, t) => drawIndex(ctx, t, 'under'), () => IX.moments);
defWay('w-index', 'only in the lists that hold something', IX.T, (ctx, t) => drawIndex(ctx, t, 'filled'), () => IX.moments);
