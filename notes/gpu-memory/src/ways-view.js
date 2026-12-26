// ---------- the CPU's view and the GPU's view: four setups to choose from (Erfan, 26 Dec) ----------
// "it's about the cpu's view of something and gpu view of something (how can I visualize 'view' of cpu and gpu without
// mentioning ram or vram because that's not always the case, it's simply address spaces and not where things are
// resident, make me 4 different setups in a tab to see) stay in agreement, which is important when you're trying to
// communicate data between them."
// The same small story in each: the two views agree; the CPU writes; the GPU's view is still the old one, so they do
// not agree; the write is carried over; they agree again. Nothing says RAM or VRAM, and the thing itself is not put
// inside either of the two. The thing is generic data ("in the cpu gpu data don't do the color array thing it doesn't
// make sense. instead make a generic data"): a run of four bytes, written in hex; the write changes two of them
// (`fresh`), which are then in the accent.
const VW = { T: 13, mark: [1.2, 3.2, 6.8, 8.6], cpu: [200, 400, 350, 290], gpu: [1370, 400, 350, 290], old: ['3A', '7F', '00', 'C4'], now: ['3A', '9E', '41', 'C4'], fresh: [1, 2], cw: 46, ch: 50 };
function vwNow(t) {
  const [, w, c0, c1] = VW.mark, wrote = seg(t, w, w + 0.35), carry = seg(t, c0, c1, linear), got = seg(t, c1 - 0.05, c1 + 0.3);
  return { a: wFade(t, VW.T), wrote, carry, got, cpu: wrote > 0.5 ? VW.now : VW.old, gpu: got > 0.5 ? VW.now : VW.old, agree: clamp(1 - wrote + got, 0, 1),
    cpuLit: flash(t, w, 1.2), gpuLit: flash(t, c1, 1.4) };
}
// one of the two: its box, its name, its cores
function vwUnit(ctx, r, name, a, n = 4) {
  unBox(ctx, r, name, a); const s = 42, g = 14; unCores(ctx, r[0] + (r[2] - (n * s + (n - 1) * g)) / 2, r[1] + 88, n, s, g, {}, a);
}
// generic data in the cells of r: a hex value in each, and round them the frame that says "this piece of memory". lit:
// it is being read or written right now; ea: how much its values show
function vwBytes(ctx, r, bytes, a, lit = 0, ea = 1) {
  if (a <= 0.003) return;
  const n = bytes.length, c = r[2] / n, px = Math.min(c * 0.46, r[3] * 0.44), fresh = bytes === VW.now ? VW.fresh : [];
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = mixHex(C.bg, C.accent, 0.2 * lit, a); ctx.fillRect(r[0] + i * c, r[1], c, r[3]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.fg2, 0.9 * a); ctx.strokeRect(r[0] + i * c, r[1], c, r[3]);
    wText(ctx, bytes[i], r[0] + (i + 0.5) * c, r[1] + r[3] / 2 + 1, { px, family: MONO, weight: fresh.includes(i) ? 700 : 500, color: fresh.includes(i) ? C.accent : C.fg2, a: a * ea, align: 'center' });
  }
  ctx.save(); if (lit > 0.01) { ctx.shadowColor = hexA(C.accent, 0.9 * lit * a); ctx.shadowBlur = 22 * lit; }
  ctx.lineWidth = 3 + 1.5 * lit; ctx.strokeStyle = hexA(C.accent, a); rr(ctx, r[0] - 4, r[1] - 4, r[2] + 8, r[3] + 8, 7); ctx.stroke(); ctx.restore();
}
// the thing, or one side's view of it: the data as it is there, its middle at (cx, cy), k times the usual size
function vwData(ctx, cx, cy, bytes, a, lit = 0, k = 1, ea = 1) { const w = bytes.length * VW.cw * k, h = VW.ch * k, r = [cx - w / 2, cy - h / 2, w, h]; vwBytes(ctx, r, bytes, a, lit, ea); return r; }
// a view: a small panel with whose view it is, and the data as that side sees it; stale: it is the old one
function vwPanel(ctx, cx, cy, title, list, a, lit = 0, stale = 0, ea = 1) {
  const w = 270, h = 150, r = [cx - w / 2, cy - h / 2, w, h];
  rr(ctx, r[0], r[1], r[2], r[3], 16); ctx.fillStyle = hexA(C.panel, a); ctx.fill(); ctx.lineWidth = 2 + stale; ctx.strokeStyle = mixHex(C.line2, C.red, stale, a); ctx.stroke();
  wText(ctx, title, cx, r[1] + 34, { px: 22, family: MONO, color: C.fg2, a, align: 'center' });
  vwData(ctx, cx, r[1] + 96, list, a, lit, 1, ea); return r;
}
// do the two agree: "=" when they do, the other sign when they do not
function vwSign(ctx, x, y, agree, a, px = 60) {
  wText(ctx, '=', x, y, { px, family: MONO, color: C.green, a: a * agree, align: 'center', weight: 700 });
  wText(ctx, '\u2260', x, y, { px, family: MONO, color: C.red, a: a * (1 - agree), align: 'center', weight: 700 });
}
// a dashed line whose dashes run from its first point to its second
function vwSight(ctx, p, q, col, a, time, dir = 1) {
  if (a <= 0.003) return;
  ctx.save(); ctx.strokeStyle = hexA(col, a); ctx.lineWidth = 2.5; ctx.setLineDash([9, 9]); ctx.lineDashOffset = -dir * time * 26; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore();
}
const VW_WAYS = {
  // A: two windows onto one thing. The thing is in the middle, in neither; each has a window over it that shows the thing as it sees it.
  windows(ctx, t, S) {
    const a = S.a, cpu = [VW.cpu[0], 520, VW.cpu[2], 290], gpu = [VW.gpu[0], 520, VW.gpu[2], 290], y = 330, thing = [960, y], wc = [cpu[0] + cpu[2] / 2, y], wg = [gpu[0] + gpu[2] / 2, y], stale = S.wrote * (1 - S.got);
    vwUnit(ctx, cpu, 'CPU', a); vwUnit(ctx, gpu, 'GPU', a); unLink(ctx, cpu[0] + cpu[2], gpu[0], 680, a, t);
    clWire(ctx, wc[0], y + 75, wc[0], cpu[1], C.fg2, 0.5 * a); clWire(ctx, wg[0], y + 75, wg[0], gpu[1], C.fg2, 0.5 * a);
    vwSight(ctx, [wc[0] + 135, y], [thing[0] - 110, y], C.fg2, 0.8 * a, t, -1); vwSight(ctx, [wg[0] - 135, y], [thing[0] + 110, y], C.fg2, 0.8 * a * lerp(1, 0.35, stale), t, -1);
    vwPanel(ctx, wc[0], y, 'CPU\u2019s view', S.cpu, a, S.cpuLit); vwPanel(ctx, wg[0], y, 'GPU\u2019s view', S.gpu, a, S.gpuLit, stale);
    vwData(ctx, thing[0], thing[1], S.carry >= 0.5 ? VW.now : VW.old, a, flash(t, (VW.mark[2] + VW.mark[3]) / 2, 1), 1.25);   // what the CPU wrote gets to the thing, and from there into the GPU's view
    if (S.carry > 0 && S.carry < 1) { const u = S.carry < 0.5 ? S.carry * 2 : S.carry * 2 - 1, from = S.carry < 0.5 ? wc : thing, to = S.carry < 0.5 ? thing : wg; vwData(ctx, lerp(from[0], to[0], smooth(u)), y - 96 * Math.sin(Math.PI * u), VW.now, a * Math.sin(Math.PI * u) ** 0.5, 0, 0.8); }
    vwSign(ctx, 960, y + 130, S.agree, a);
  },
  // B: two address spaces. Each has its own, a long row of addresses; the same thing is in both, at an address of its own in each.
  spaces(ctx, t, S) {
    const a = S.a, n = 17, cw = 42, ch = 50, x0 = 960 - (n * cw) / 2, yc = 330, yg = 760, ic = 2, ig = 11, nb = VW.old.length;
    vwUnit(ctx, VW.cpu, 'CPU', a); vwUnit(ctx, VW.gpu, 'GPU', a);
    const strip = (y, name, at, list, lit, stale, addr, up) => {
      wText(ctx, name, up ? x0 + n * cw : x0, y + (up ? -ch / 2 - 26 : ch / 2 + 26), { px: 22, family: MONO, color: C.fg2, a, align: up ? 'right' : 'left' });   // its name at the end away from the thing's address
      for (let i = 0; i < n; i++) drawCell(ctx, x0 + (i + 0.5) * cw, y, cw, ch, { a: 0.8 * a, wall: C.muted });
      const r = [x0 + at * cw, y - ch / 2, nb * cw, ch]; vwBytes(ctx, r, list, a, lit);
      if (stale > 0.003) { ctx.lineWidth = 3.5; ctx.strokeStyle = hexA(C.red, stale * a); rr(ctx, r[0] - 8, r[1] - 8, r[2] + 16, r[3] + 16, 10); ctx.stroke(); }
      wText(ctx, addr, r[0] + r[2] / 2, y + (up ? -ch / 2 - 26 : ch / 2 + 26), { px: 20, family: MONO, color: C.accent, a, align: 'center' });
      return r;
    };
    const rc = strip(yc, 'CPU address space', ic, S.cpu, S.cpuLit, 0, '0x7f3a\u2026', true), rg = strip(yg, 'GPU address space', ig, S.gpu, S.gpuLit, S.wrote * (1 - S.got), '0x0001\u2026', false);
    clWire(ctx, VW.cpu[0] + VW.cpu[2] / 2, VW.cpu[1], VW.cpu[0] + VW.cpu[2] / 2, yc, C.fg2, 0.5 * a); clWire(ctx, VW.cpu[0] + VW.cpu[2] / 2, yc, x0, yc, C.fg2, 0.5 * a);
    clWire(ctx, VW.gpu[0] + VW.gpu[2] / 2, VW.gpu[1] + VW.gpu[3], VW.gpu[0] + VW.gpu[2] / 2, yg, C.fg2, 0.5 * a); clWire(ctx, VW.gpu[0] + VW.gpu[2] / 2, yg, x0 + n * cw, yg, C.fg2, 0.5 * a);
    // the same thing, at both: a band from the one range to the other
    ctx.beginPath(); ctx.moveTo(rc[0], rc[1] + rc[3] + 8); ctx.lineTo(rc[0] + rc[2], rc[1] + rc[3] + 8); ctx.lineTo(rg[0] + rg[2], rg[1] - 8); ctx.lineTo(rg[0], rg[1] - 8); ctx.closePath();
    ctx.fillStyle = hexA(C.accent, 0.1 * a); ctx.fill(); ctx.save(); ctx.setLineDash([8, 8]); ctx.lineDashOffset = -t * 20; ctx.lineWidth = 2; ctx.strokeStyle = hexA(C.accent, 0.6 * a); ctx.stroke(); ctx.restore();
    const mid = [(rc[0] + rc[2] / 2 + rg[0] + rg[2] / 2) / 2, (yc + yg) / 2];
    wText(ctx, 'the same thing', mid[0] + 150, mid[1], { px: 24, color: C.fg2, a });
    if (S.carry > 0 && S.carry < 1) { const u = smooth(S.carry); vwData(ctx, lerp(rc[0] + rc[2] / 2, rg[0] + rg[2] / 2, u), lerp(yc, yg, u), VW.now, a * Math.sin(Math.PI * S.carry) ** 0.5, 0, 0.84); }
    else vwSign(ctx, mid[0], mid[1], S.agree, a, 54);
  },
  // C: each looks at it. The thing is in the middle; each has an eye on it, and what it sees shows on a screen in its own box: its view.
  looks(ctx, t, S) {
    const a = S.a, thing = [960, 330], cpu = [VW.cpu[0], 330, VW.cpu[2], 420], gpu = [VW.gpu[0], 330, VW.gpu[2], 420], stale = S.wrote * (1 - S.got);
    vwUnit(ctx, cpu, 'CPU', a); vwUnit(ctx, gpu, 'GPU', a); unLink(ctx, cpu[0] + cpu[2], gpu[0], 660, a, t);
    const eye = (x, y, dir, col, k) => {   // an eye on the box's edge, and what it takes in: a cone to the thing
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(thing[0] - dir * 112, thing[1] - 62); ctx.lineTo(thing[0] - dir * 112, thing[1] + 62); ctx.closePath(); ctx.fillStyle = hexA(col, 0.13 * a * k); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = hexA(col, 0.5 * a * k); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 17, 0, TAU); ctx.fillStyle = hexA(C.paper, a); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.fg, a); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + dir * 5, y, 7, 0, TAU); ctx.fillStyle = hexA(C.fg, a); ctx.fill();
    };
    eye(cpu[0] + cpu[2], 470, 1, C.fg2, 1); eye(gpu[0], 470, -1, C.fg2, lerp(1, 0.3, stale));
    vwData(ctx, thing[0], thing[1], S.wrote > 0.5 ? VW.now : VW.old, a, S.cpuLit, 1.3);
    vwPanel(ctx, cpu[0] + cpu[2] / 2, 640, 'CPU\u2019s view', S.cpu, a, S.cpuLit); vwPanel(ctx, gpu[0] + gpu[2] / 2, 640, 'GPU\u2019s view', S.gpu, a, S.gpuLit, stale);
    if (S.carry > 0 && S.carry < 1) { const u = smooth(S.carry); vwData(ctx, lerp(thing[0], gpu[0] + gpu[2] / 2, u), lerp(thing[1], 676, u), VW.now, a * Math.sin(Math.PI * S.carry) ** 0.5, 0, 0.84); }
    vwSign(ctx, 960, 490, S.agree, a);
  },
  // D: only the two views. No third thing anywhere: each has its view in its own box, and they agree or they do not; what one writes has to be carried to the other.
  pair(ctx, t, S) {
    const a = S.a, cpu = [VW.cpu[0], 380, VW.cpu[2], 360], gpu = [VW.gpu[0], 380, VW.gpu[2], 360], y = 620, stale = S.wrote * (1 - S.got);
    vwUnit(ctx, cpu, 'CPU', a); vwUnit(ctx, gpu, 'GPU', a); unLink(ctx, cpu[0] + cpu[2], gpu[0], y, a, t);
    vwPanel(ctx, cpu[0] + cpu[2] / 2, y, 'CPU\u2019s view', S.cpu, a, S.cpuLit); vwPanel(ctx, gpu[0] + gpu[2] / 2, y, 'GPU\u2019s view', S.gpu, a, S.gpuLit, stale);
    if (S.carry > 0 && S.carry < 1) { const u = smooth(S.carry); vwData(ctx, lerp(cpu[0] + cpu[2] / 2, gpu[0] + gpu[2] / 2, u), y + 21 - 120 * Math.sin(Math.PI * u), VW.now, a * Math.sin(Math.PI * S.carry) ** 0.5, 0, 0.84); }
    else vwSign(ctx, 960, y - 150, S.agree, a, 72);
  },
};
function drawViews(ctx, t, kind) { VW_WAYS[kind](ctx, t, vwNow(t)); }
const vwMoments = () => VW.mark;
defWay('w-view', 'two windows onto one thing', VW.T, (ctx, t) => drawViews(ctx, t, 'windows'), vwMoments);
defWay('w-view', 'two address spaces, the same thing in both', VW.T, (ctx, t) => drawViews(ctx, t, 'spaces'), vwMoments);
defWay('w-view', 'each looks at it: what it sees is its view', VW.T, (ctx, t) => drawViews(ctx, t, 'looks'), vwMoments);
defWay('w-view', 'only the two views, and whether they agree (in the video)', VW.T, (ctx, t) => drawViews(ctx, t, 'pair'), vwMoments);
