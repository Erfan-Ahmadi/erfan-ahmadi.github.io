// ---------- the parts of the transparency section, in the order of the flow; and, last in each, what was built before ----------
const WAY_PARTS = [['w-order', 'Why order matters'], ['w-pixel', 'Order per pixel'], ['w-buffer', 'An array per pixel'], ['w-threads', 'Fragments are threads'], ['w-race', 'Race and lock']];
defWay('w-order', 'the same scene in three orders (as built)', blPlan(WAY_BLEND).T, (ctx, t) => drawBlend(ctx, t, WAY_BLEND));
defWay('w-pixel', 'a slice through the glass (as built)', slPeriod(), (ctx, t) => drawSlice(ctx, t), slMoments);
defWay('w-buffer', 'one pixel, with the eye (as built)', oitPlan(WAY_OIT_DIRECT).T, (ctx, t) => wayOit(ctx, t, WAY_OIT_DIRECT), () => oitMoments(WAY_OIT_DIRECT));
defWay('w-threads', 'from the pixels to a pool of threads (as built)', PT.T, (ctx, t) => drawThreads(ctx, t), ptMoments);
{
  const Ta = oitPlan(WAY_RACE).T, Tb = oitPlan(WAY_TURNS).T;
  defWay('w-race', 'threads at the array (as built)', Ta + Tb, (ctx, t) => (t < Ta ? wayOit(ctx, t, WAY_RACE) : wayOit(ctx, t - Ta, WAY_TURNS)), () => [...oitMoments(WAY_RACE), ...oitMoments(WAY_TURNS).map((v) => v + Ta)]);
}
