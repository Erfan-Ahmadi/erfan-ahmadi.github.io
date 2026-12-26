// ---------- the fix, as code: two cards (script beats 67b to 68b) ----------
// Erfan, 26 Dec: "a card with properly syntax highlighted hlsl and globally coherent with distinct color fades in and
// pushed the text. (so it's line 1 3 first and then coherent gets added)": lines 1 and 3 of his example
// (godbolt.devsh.eu/z/brzKK1), a read-write texture and a read-write buffer, and then the keyword on both. "Really
// simple pseudo code, doesn't have to represent it exactly": the names are shortened. And: "show spirv code turning
// oploads into vulkan memory model make available visible ones here, don't write valid spirv, just for
// understandability as if you're working with enums" (godbolt.devsh.eu/z/8eGevx, where the load carries
// MakePointerVisible|NonPrivatePointer and the store MakePointerAvailable|NonPrivatePointer; the scope it also
// passes is left out here).
// A line is a list of tokens, [text, kind]. A token whose kind starts with "add" is what comes in: it fades up in the
// accent, and what stands after it on its line is pushed along to make room for it.
const CODE = {
  px: 30, pitch: 58, pad: [46, 38], tag: 44, w: 1336, wHlsl: 960,   // w: a card's width (the SPIR-V lines need it); wHlsl: the HLSL card's, whose lines are short without their bindings
  col: () => ({ attr: C.dim, type: C.blue, id: C.fg, num: C.lav, punct: C.muted, op: C.blue, hot: C.accent }),   // types and opcodes in blue: what comes in is in the accent (mint), and has to stand apart from them
  hlsl: [
    [['globallycoherent ', 'add'], ['RWTexture2D', 'type'], ['<', 'punct'], ['uint', 'type'], ['>', 'punct'], [' tex', 'id'], [';', 'punct']],   // no [[vk::binding(...)]] in front: "remove the vk binding from hlsl code"
    [['globallycoherent ', 'add'], ['RWStructuredBuffer', 'type'], ['<', 'punct'], ['uint', 'type'], ['>', 'punct'], [' buf', 'id'], [';', 'punct']],
  ],
  // "that's why apis like vulkan have explicit flush commands" (beat 70e): the call that carries a mapped range's
  // writes over to the device, its "Flush" picked out
  vk: [[['vk', 'id'], ['Flush', 'hot'], ['MappedMemoryRanges', 'id'], ['(', 'punct'], ['device', 'id'], [', ', 'punct'], ['1', 'num'], [', &', 'punct'], ['range', 'id'], [');', 'punct']]], wVk: 900,
  spirv: [
    [['%list', 'id'], [' = ', 'punct'], ['OpLoad ', 'op'], [' %List %ptr ', 'id'], ['  MakePointerVisible', 'add'], [' | NonPrivatePointer', 'addmore']],
    [['        ', 'punct'], ['OpStore', 'op'], [' %ptr  %list', 'id'], ['  MakePointerAvailable', 'add'], [' | NonPrivatePointer', 'addmore']],
  ],
};
const codeH = (n) => 2 * CODE.pad[1] + CODE.tag + (n - 1) * CODE.pitch + CODE.px;
// One card, its middle at (cx, cy): the language's name, the lines. p: how far the card is in; add: how far what
// is added has come (0 to 1; the second line a little after the first); back: how far it has stepped back, for the
// other card ("when spirv comes in make it more focused than hlsl").
function codeCard(ctx, cx, cy, tag, lines, p, add, back = 0, w = CODE.w) {
  if (p <= 0.003) return;
  const { px, pitch, pad } = CODE, h = codeH(lines.length), x = cx - w / 2, y = cy - h / 2, col = CODE.col();
  ctx.save(); ctx.globalAlpha *= clamp(p, 0, 1); ctx.translate(0, 22 * (1 - smooth(clamp(p, 0, 1))));
  if (back > 0.003) { ctx.translate(cx, cy); ctx.scale(1 - 0.06 * back, 1 - 0.06 * back); ctx.translate(-cx, -cy); }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 44; ctx.shadowOffsetY = 14; rr(ctx, x, y, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, h, 18); ctx.lineWidth = 1.5; ctx.strokeStyle = C.line2; ctx.stroke();
  wText(ctx, tag, x + pad[0], y + pad[1] + 6, { px: 20, family: MONO, color: C.muted, weight: 600 });
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((line, i) => {
    const a = clamp(add * 1.25 - i * 0.25, 0, 1), open = smooth(seg(a, 0, 0.6, linear)), show = seg(a, 0.3, 1), ty = y + pad[1] + CODE.tag + i * pitch + px / 2; let tx = x + pad[0];
    for (const [text, kind] of line) {
      font(ctx, px, 500, MONO); const wd = ctx.measureText(text).width;
      if (kind.startsWith('add')) {
        if (show > 0.003) {
          const main = kind === 'add', lead = ctx.measureText(text.slice(0, text.length - text.trimStart().length)).width, body = ctx.measureText(text.trim()).width;
          if (main) { rr(ctx, tx + lead - 8, ty - px * 0.66, body + 16, px * 1.32, 8); ctx.fillStyle = hexA(C.accent, 0.16 * show); ctx.fill(); }   // a distinct colour, and a patch of it behind
          font(ctx, px, main ? 700 : 500, MONO); ctx.fillStyle = hexA(C.accent, show * (main ? 1 : 0.7)); ctx.fillText(text, tx, ty + 9 * (1 - show));
        }
        tx += wd * open;
      } else { if (kind === 'hot') font(ctx, px, 700, MONO); ctx.fillStyle = col[kind]; ctx.fillText(text, tx, ty); tx += wd; }
    }
  });
  if (back > 0.003) { rr(ctx, x - 1, y - 1, w + 2, h + 2, 18); ctx.fillStyle = hexA(C.bg, 0.62 * back); ctx.fill(); }   // stepped back: darker, and still solid, so nothing shows through it
  ctx.restore();
}
