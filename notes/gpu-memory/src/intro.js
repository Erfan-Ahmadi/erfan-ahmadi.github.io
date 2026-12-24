// ---------- the video's beats: the cold open, part 1, and the start of part 2 (script.md, beats 1 to 28f) ----------
// Every press marked in script.md is a beat here, in the script's order, so the notes follow. A press whose animation
// the script leaves to be filled in changes nothing yet.
// The scenes as the video shows them, whatever is being tried on the bench, so every take looks the same: the castle
// (MLAB without the interlock while it is the cold open's picture, at half resolution so the flicker shows; ordinary
// blending once the video goes into it), the scan as a network, and, where there is no WebGPU, the transparency
// picture with its numbers in the castle's place.
const PRES_OIT = OIT_CFG(), PRES_SCAN = SCAN_CFG(), PRES_LEGO = { pixel: 2, k: 4, spin: 0, opacity: 20, rate: 0.22, appear: 8, leave: 3.4 };
// The camera's way round the castle. It goes on by itself, beat after beat, so it is kept here and moved every frame.
const CAM = { yaw: LEGO.VIEW0.yaw };
function presStart() { CAM.yaw = LEGO.VIEW0.yaw; }
function presTick(dt) { CAM.yaw += PRES_LEGO.rate * dt * PS.orbit; }
// Where things sit on the 1920 x 1080 stage.
const LAY = {
  oit: [[70, 96, 1200, 888], [120, 40, 820, 643]],             // the transparency picture: in the cold open, then as a card
  scan: [[1296, 262, 580, 516], [980, 40, 820, 643]],         // the scan card: in the cold open, then beside it
  oitFwd: [80, 20, 918, 720], scanFwd: [922, 20, 918, 720],   // a card brought forward
  feet: 1046, figS: 1.1, me: 960, cw: [330, 1590],              // the figures' feet, size, and where each stands
  bub: [[645, 884], [1275, 884]], bubW: 230, bubH: 124,
  label: [960, 738],
  aside: [40, 259, 1000, 562], meOut: [1520, 1016, 1.5],
  chip: [510, 852, 900, 164], words: [960, 748, 64],
  flick: [20, 44, 200, 200],                                    // what he saw, in the transparency picture's own box
};
// Everything a beat can change, as numbers a tween can move.
const PS_DEFAULTS = () => ({
  lay: 0, me: 0, meA: 1, cw: 0, trail: 0, bub: 0, mem: 0, memLabel: 0, huh: 0, cast: 1,
  oitFwd: 0, scanFwd: 0, oitName: 0, scanName: 0, flick: 0,
  aside: 0, meOut: 0,
  chip: 0, links: 0, w1: 0, w2: 0,
  // the castle: MLAB or blending, a random order or sorted, how much of it has appeared, the sort frozen (and for
  // which view), the camera going round, gone to the other side, the pieces leaving, how far it is in
  zoom: 0, mlab: 1, random: 0, reveal: 1, frozen: 0, frozenYaw: 0, orbit: 1, swing: 0, lift: 0, castleA: 1,
  // the three quads: in, the image's copy on its way, the quads drawn into it (and that playing over and over), the
  // quads into each other (and rocking in and out a little), the two rays
  quadsA: 0, morph: 0, d0: 0, d1: 0, d2: 0, drawLoop: 0, cross: 0, rock: 0, rayL: 0, stepL: 0, rayR: 0, stepR: 0,
});
const PS = PS_DEFAULTS();
const tw = (key, to, dur, o) => tween(PS, key, to, dur, o);
// The beats: their number in script.md, a name, and what the press starts. Each returns when its animation is done.
const still = () => {};
const BEATS = [
  { n: '1', name: 'cold open', run: still },
  { n: '2', name: 'me', run: () => { tw('lay', 1, 1.3); return tw('me', 1, 1.2, { ease: linear, delay: 1.0 }); } },
  { n: '2b', name: 'two people', run: () => tw('cw', 1, 1.6, { ease: linear }) },
  { n: '2c', name: 'two problems', run: () => tw('trail', 1, 0.9, { ease: linear }) },
  { n: '3', name: 'the same conversation', run: () => { loopStart('talk'); return tw('bub', 1, 0.45, { ease: linear }); } },
  { n: '3b', name: 'GPU memory', run: () => { tw('mem', 1, 0.7); return tw('memLabel', 1, 0.9, { ease: linear, delay: 0.25 }); } },
  { n: '3c', name: 'neither saw it coming', run: () => { loopStart('huh'); return tw('huh', 1, 0.35); } },
  { n: '4', name: 'transparency', run: () => { tw('oitFwd', 1, 0.9); return tw('oitName', 1, 1.0, { ease: linear, delay: 0.4 }); } },
  { n: '4b', name: 'the flickering bug', run: () => tw('flick', 1, 0.6, { ease: linear }) },   // the castle flickers already; with no WebGPU, the old picture's flickering pixels come in
  { n: '5', name: 'prefix sum', run: () => { tw('oitFwd', 0, 0.9); tw('scanFwd', 1, 0.9); return tw('scanName', 1, 0.7, { ease: linear, delay: 0.4 }); } },
  { n: '6', name: 'aside', run: () => { tw('scanFwd', 0, 0.9); tw('meOut', 1, 1.3, { delay: 0.3 }); return tw('aside', 1, 1.1); } },
  { n: '6b', name: 'the examples (to fill in)', run: still },
  { n: '6c', name: 'what they share (to fill in)', run: still },
  { n: '8', name: 'back to the two', run: () => { tw('meA', 0, 0.5); tw('cast', 0, 0.6); tw('memLabel', 0, 0.4, { ease: linear }); return tw('aside', 0, 1.1, { delay: 0.2 }); } },
  { n: '8b', name: 'the hardware', run: () => tw('chip', 1, 0.9) },
  { n: '8c', name: 'the programs', run: () => tw('links', 1, 1.1) },
  { n: '8d', name: 'how fast', run: () => tw('w1', 1, 0.8, { ease: linear }) },
  { n: '8e', name: 'whether correct', run: () => tw('w2', 1, 0.8, { ease: linear }) },
  { n: '8f', name: 'the goal (to fill in)', run: still },
  { n: '8g', name: 'order is not enough (to fill in)', run: still },
  { n: '8h', name: 'atomics (to fill in)', run: still },
  { n: '9', name: 'not in detail', run: still },
  // "We enlarge the left card and the other examples fade away, and the castle thing remains"
  { n: '9b', name: 'into the castle', run: () => { PS.mlab = 0; tw('oitName', 0, 0.4, { ease: linear }); return tw('zoom', 1, 1.5); } },
  // "The camera is orbiting around the castle. No flickering and no MLAB yet"
  { n: '20', name: 'what transparency means', run: still },
  { n: '21', name: 'a simple ask', run: still },
  // "The random order animation in that artifact": the pieces appear again, in a random order, and stay that way
  { n: '22', name: 'in a wrong order', run: () => { PS.random = 1; PS.reveal = 0; return tw('reveal', 1, PRES_LEGO.appear, { ease: linear }); } },
  // "The sorted back to front animation"
  { n: '23', name: 'sorted back to front', run: () => { PS.random = 0; PS.reveal = 0; return tw('reveal', 1, PRES_LEGO.appear, { ease: linear }); } },
  // "Freeze, and go look from the other way around": the order stays the one for this view; the camera goes to the far side and waits there
  { n: '24', name: 'the sort frozen', run: () => { PS.reveal = 1; PS.frozen = 1; PS.frozenYaw = CAM.yaw; tw('orbit', 0, 0.8); return tw('swing', 1, 3.0); } },
  // "Move the Lego pieces upwards ... and bring our 3 quads ..., evenly spaced, into the scene: like a 3D fade in, fade out"
  { n: '25', name: 'a simpler scenario', run: () => { tw('lift', 1, PRES_LEGO.leave, { ease: linear }); tw('castleA', 0, 1.0, { delay: PRES_LEGO.leave - 1.0 }); return tw('quadsA', 1, 1.3, { delay: PRES_LEGO.leave - 1.4 }); } },
  // "the image plane also transitions, duplicates and morphs into that output image on the right"; "drawn one at a time from back to front"
  { n: '26', name: 'everything looks fine', run: async () => { await tw('morph', 1, 1.2); await tw('d0', 1, 0.7, { ease: linear }); await tw('d1', 1, 0.7, { ease: linear, delay: 0.45 }); await tw('d2', 1, 0.7, { ease: linear, delay: 0.45 }); await sleep(1.8); loopStart('drawn'); PS.drawLoop = 1; } },
  // "The 3 quads go into each other and form a cross shape thing"
  { n: '27', name: 'no one correct order', run: () => { tw('drawLoop', 0, 0.3); loopStart('rock'); tw('rock', 1, 0.6, { delay: 2.1 }); return tw('cross', 1, 2.0); } },
  // "The ray moves forward step by step as I name the colors"
  { n: '28', name: 'a pixel here: pink', run: () => { tw('rock', 0, 0.3); tw('rayL', 1, 0.4); return tw('stepL', 1, 0.6, { delay: 0.35 }); } },
  { n: '28b', name: 'then yellow', run: () => tw('stepL', 2, 0.6) },
  { n: '28c', name: 'then blue', run: () => tw('stepL', 3, 0.6) },
  { n: '28d', name: 'a pixel here: blue', run: () => { tw('rayR', 1, 0.4); return tw('stepR', 1, 0.6, { delay: 0.35 }); } },
  { n: '28e', name: 'then yellow', run: () => tw('stepR', 2, 0.6) },
  { n: '28f', name: 'then pink', run: () => tw('stepR', 3, 0.6) },
];

// ---- drawing ----
// What the last frame worked out, for the things that hang off the cards: where each card's memory is on the stage,
// and what its threads are doing to it.
const GEO = { memO: [0, 0, 0, 0], memS: [0, 0, 0, 0], oit: null, scan: null, chipA: null, chipB: null };
const cardInner = (r, top, pad) => [r[0] + pad, r[1] + top, r[2] - 2 * pad, r[3] - top - pad];
function cardShadow(ctx, r, a) {
  if (a <= 0.003) return;
  ctx.save(); ctx.shadowColor = `rgba(0,0,0,${0.65 * a})`; ctx.shadowBlur = 44; ctx.shadowOffsetY = 14; rr(ctx, r[0], r[1], r[2], r[3], 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
}
function cardVeil(ctx, r, a) {
  if (a <= 0.003) return;
  rr(ctx, r[0] - 2, r[1] - 2, r[2] + 4, r[3] + 4, 18); ctx.fillStyle = hexA(C.bg, 0.62 * a); ctx.fill();
}
// The castle, as the beats have it now: for LEGO.render.
function castleNow() {
  const mlab = PS.mlab > 0.5, yaw = CAM.yaw + Math.PI * PS.swing + 0.3 * Math.sin(TIME * 0.55) * PS.swing * (1 - PS.orbit);   // on the far side it sways, so it is never still
  return { mode: mlab ? 'racy' : PS.random > 0.5 ? 'random' : 'sorted', yaw, sortYaw: PS.frozen > 0.5 ? PS.frozenYaw : undefined, reveal: PS.reveal, lift: PS.lift, pixel: mlab ? PRES_LEGO.pixel : 1, k: PRES_LEGO.k, spin: PRES_LEGO.spin, opacity: PRES_LEGO.opacity };
}
// The left card with the castle in it: the cold open's picture, then a card, then (9b) the whole stage. False if there
// is no castle to draw; the transparency picture is drawn instead then.
function drawCastleCard(ctx) {
  if (LEGO.state !== 'ready') return false;
  const z = PS.zoom, r0 = lerpRect(lerpRect(LAY.oit[0], LAY.oit[1], PS.lay), LAY.oitFwd, PS.oitFwd), r = lerpRect(r0, [0, 0, W, H], z), fr = PS.lay * (1 - z), k = r0[2] / 820;
  cardShadow(ctx, r, PS.oitFwd * (1 - z));
  drawCard(ctx, r, fr);
  const inner = lerpRect(cardInner(r0, 60 * k * PS.lay, 18 * PS.lay), [0, 0, W, H], z), behind = mixRgb(hexRgb(C.bg), hexRgb(C.paper), fr);
  if (!drawLego(ctx, inner, { ...castleNow(), a: PS.castleA, behind })) return LEGO.state === 'ready' ? true : false;
  GEO.memO = [r[0] + r[2] / 2 - 30, r[1] + r[3] - 13, 60, 0];   // what hangs off this card's memory hangs off the middle of its lower edge
  GEO.oit = null;
  writeText(ctx, 'order-independent transparency', r[0] + 28 * k, r[1] + 44 * k, PS.oitName, { px: 30 * k, weight: 600, family: SERIF, alpha: 1 - z });
  cardVeil(ctx, r, PS.scanFwd * (1 - z));
  return true;
}
function drawOitCard(ctx) {
  if (drawCastleCard(ctx)) return;
  if (PS.zoom > 0) {   // no castle to go into: the old picture steps back with the rest, and a line says what is missing
    wText(ctx, LEGO.state === 'failed' ? `The castle can\u2019t be drawn here: ${LEGO.why}.` : 'Loading the castle\u2026', W / 2, H / 2, { px: 34, align: 'center', a: PS.zoom * PS.castleA });
    if (PS.zoom >= 1) return;
    ctx.save(); ctx.globalAlpha *= 1 - PS.zoom; drawOitCardOld(ctx); ctx.restore(); return;
  }
  drawOitCardOld(ctx);
}
function drawOitCardOld(ctx) {
  const r = lerpRect(lerpRect(LAY.oit[0], LAY.oit[1], PS.lay), LAY.oitFwd, PS.oitFwd), fr = PS.lay, k = r[2] / 820;
  cardShadow(ctx, r, PS.oitFwd);
  drawCard(ctx, r, fr);
  const f = fitBox(OIT.w, OIT.h, cardInner(r, 60 * k * fr, 18 * fr));
  ctx.save();
  if (PS.mem > 0.003) { rr(ctx, r[0], r[1], r[2], r[3], 16); ctx.clip(); }
  ctx.translate(f.x, f.y); ctx.scale(f.s, f.s);
  GEO.oit = drawOitLoop(ctx, TIME, PRES_OIT, OIT_ORDERS, { dim: PS.mem * (1 - PS.oitFwd) });
  drawFlicker(ctx, LAY.flick, PS.flick, TIME, { rate: lerp(0.5, 0.1, 1 - PS.oitFwd), link: true });   // calm once the card steps back
  ctx.restore();
  GEO.memO = boxRect(f, OIT_MEM);
  drawMemOutline(ctx, GEO.memO, PS.mem, TIME);
  writeText(ctx, 'order-independent transparency', r[0] + 28 * k, r[1] + 44 * k, PS.oitName, { px: 30 * k, weight: 600, family: SERIF });
  cardVeil(ctx, r, PS.scanFwd);
}
function drawScanCard(ctx) {
  const r = lerpRect(lerpRect(LAY.scan[0], LAY.scan[1], PS.lay), LAY.scanFwd, PS.scanFwd), k = r[2] / 820;
  cardShadow(ctx, r, PS.scanFwd);
  drawCard(ctx, r, 1);
  const f = fitBox(SCAN.w, scanGeo(PRES_SCAN).h, cardInner(r, lerp(18, 60 * k, PS.lay), 18));
  ctx.save();
  if (PS.mem > 0.003) { rr(ctx, r[0], r[1], r[2], r[3], 16); ctx.clip(); }
  ctx.translate(f.x, f.y); ctx.scale(f.s, f.s);
  GEO.scan = drawScan(ctx, TIME, PRES_SCAN, { dim: PS.mem * (1 - PS.scanFwd) });
  ctx.restore();
  GEO.memS = boxRect(f, scanMem(PRES_SCAN));
  drawMemOutline(ctx, GEO.memS, PS.mem, TIME);
  writeText(ctx, 'global prefix sum', r[0] + 28 * k, r[1] + 44 * k, PS.scanName, { px: 30 * k, weight: 600, family: SERIF });
  cardVeil(ctx, r, PS.oitFwd);
}
// The people: the two co-workers, each under their card with it on their mind, and me between them, saying the same
// thing to both. a dims them while a card is forward.
function drawCast(ctx, a) {
  const y = LAY.feet, s = LAY.figS, ca = PS.cast * a;
  if (ca > 0.003) LAY.cw.forEach((x, i) => {
    const head = figHead(x, y, s, i === 1);
    drawFigure(ctx, x, y, s, { a: ca, ink: '#A8A195', p: clamp(PS.cw * 1.3 - i * 0.3, 0, 1), flip: i === 1 });
    drawTrail(ctx, [head[0], head[1] - 18], [x, LAY.oit[1][1] + LAY.oit[1][3] + 4], clamp(PS.trail * 1.25 - i * 0.25, 0, 1), ca);
    drawBubble(ctx, LAY.bub[i][0], LAY.bub[i][1], LAY.bubW, LAY.bubH, i ? -1 : 1, PS.bub, ca, loopT('talk'));
    drawHuh(ctx, x + (i ? 1 : -1) * 128, head[1] + 56, PS.huh * ca, loopT('huh'), 60);
  });
  if (PS.meOut <= 0) drawFigure(ctx, LAY.me, y, s, { a: PS.meA * a, p: PS.me });
}
// Beat 3b: the two arrays are the same thing, and it has a name.
function drawMemLabel(ctx, a) {
  const p = PS.memLabel; if (p <= 0.003 || a <= 0.003) return;
  const [lx, ly] = LAY.label, la = clamp(p * 3, 0, 1) * a;
  const w = writeText(ctx, 'GPU memory', lx, ly, clamp(p * 1.25, 0, 1), { px: 46, weight: 600, family: SERIF, color: C.accent, align: 'center', alpha: a });
  const yL = ly - 15, x0 = lx - w / 2 - 22, x1 = lx + w / 2 + 22;
  const A = [GEO.memO[0] + GEO.memO[2] - 30, GEO.memO[1] + GEO.memO[3] + 13], B = [GEO.memS[0] + GEO.memS[2] / 2, GEO.memS[1] + GEO.memS[3] + 13];
  ctx.strokeStyle = hexA(C.accent, 0.9 * la); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(A[0], A[1]); ctx.arcTo(A[0], yL, x0, yL, 24); ctx.lineTo(x0, yL);
  ctx.moveTo(B[0], B[1]); ctx.arcTo(B[0], yL, x1, yL, 24); ctx.lineTo(x1, yL);
  ctx.stroke();
}
// Beat 8b: the hardware, a strip of memory cells on a module. From 8c its cells blink with the cards' arrays.
function drawChip(ctx) {
  const p = PS.chip; if (p <= 0.003) return;
  const [x, y0, w, h] = LAY.chip, y = y0 + 60 * (1 - p), n = 16, cw = 50, ch = 58, cx0 = x + (w - n * cw) / 2 + cw / 2, cy = y + h / 2 + 16, live = PS.links > 0.6;
  ctx.save(); ctx.globalAlpha *= p;
  ctx.strokeStyle = C.line2; ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
  for (let i = 0; i < 40; i++) { const px = x + 34 + i * ((w - 68) / 39); ctx.moveTo(px, y + h); ctx.lineTo(px, y + h + 16); }
  ctx.stroke();
  rr(ctx, x, y, w, h, 16); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
  font(ctx, 20, 500, MONO); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.muted; ctx.fillText('GPU memory', cx0 - cw / 2, y + 40);
  for (let i = 0; i < n; i++) {
    let lit = 0, rd = 0;
    if (live && GEO.oit && i >= 2 && i <= 5) { lit = GEO.oit.wr[i - 2]; rd = GEO.oit.rd[i - 2]; }
    if (live && !GEO.oit && i >= 2 && i <= 5) { const n = Math.floor(TIME * 11) * 4 + i, h = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1; lit = h > 0.62 ? 1 : 0; rd = h < 0.3 ? 1 : 0; }   // the castle's pixels: read and written all the time
    if (live && GEO.scan && i === 12) { lit = GEO.scan.wr; rd = GEO.scan.rd; }
    drawCell(ctx, cx0 + i * cw, cy, cw, ch, { lit });
    if (rd > 0.003) { ctx.fillStyle = hexA(C.fg, 0.2 * rd); ctx.fillRect(cx0 + i * cw - cw / 2, cy - ch / 2, cw, ch); }
  }
  ctx.restore();
  GEO.chipA = [cx0 + 3.5 * cw, cy - ch / 2 - 7]; GEO.chipB = [cx0 + 12 * cw, cy - ch / 2 - 7];
}
// Beat 8c: each card's array is a piece of that memory.
function drawLinks(ctx) {
  const p = PS.links; if (p <= 0.003 || !GEO.chipA) return;
  const curve = (A, B) => {
    const n = 48, upto = Math.max(1, Math.round(n * p)); ctx.beginPath();
    for (let i = 0; i <= upto; i++) {
      const u = i / n, m = 1 - u, px = (m * m * m + 3 * m * m * u) * A[0] + (3 * m * u * u + u * u * u) * B[0];
      const py = m * m * m * A[1] + 3 * m * m * u * (A[1] + 120) + 3 * m * u * u * (B[1] - 120) + u * u * u * B[1];
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.stroke();
  };
  ctx.strokeStyle = hexA(C.accent, 0.9); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  curve([GEO.memO[0] + GEO.memO[2] / 2, GEO.memO[1] + GEO.memO[3] + 13], GEO.chipA);
  curve([GEO.memS[0] + GEO.memS[2] / 2, GEO.memS[1] + GEO.memS[3] + 13], GEO.chipB);
}
// The three quads, as the beats have them now: for tqDraw.
function quadsNow() {
  // once all three are drawn, that plays again and again until the quads start to cross: they go, then blue, yellow, pink come in, and a wait
  const u = loopT('drawn') % 5.6, again = [0, 1, 2].map((n) => (u < 0.7 ? 1 - seg(u, 0, 0.4) : seg(u, 0.9 + n, 1.5 + n, linear))), L = PS.drawLoop;
  const rock = PS.rock * 0.12 * (0.5 - 0.5 * Math.cos((loopT('rock') - 2.1) * 1.4));   // crossed, they go a little out and in again
  return { a: PS.quadsA, morph: PS.morph, drawn: [PS.d0, PS.d1, PS.d2].map((d, n) => lerp(d, again[n], L)), cross: PS.cross - rock, rays: [{ on: PS.rayL, step: PS.stepL }, { on: PS.rayR, step: PS.stepR }], exact: false };
}
// The stage before any aside: the two cards, the people, and what hangs between them. From 9b the rest steps back and
// the castle takes the whole stage; from 25 the three quads take its place.
function drawBase(ctx) {
  const fwd = clamp(PS.oitFwd + PS.scanFwd, 0, 1), front = PS.scanFwd > PS.oitFwd ? 'scan' : PS.oitFwd > 0.003 ? 'oit' : '', rest = 1 - PS.zoom;
  if (rest > 0.003) {
    if (front !== 'oit' && PS.zoom <= 0) drawOitCard(ctx);
    ctx.save(); ctx.globalAlpha *= rest;
    if (front !== 'scan') drawScanCard(ctx);
    drawCast(ctx, 1 - 0.62 * fwd);
    drawMemLabel(ctx, (1 - fwd) * PS.cast);
    drawChip(ctx); drawLinks(ctx);
    const [wx, wy, wl] = LAY.words;
    writeText(ctx, 'performance', wx, wy, PS.w1, { px: 50, weight: 600, family: SERIF, align: 'center' });
    writeText(ctx, 'correctness', wx, wy + wl, PS.w2, { px: 50, weight: 600, family: SERIF, align: 'center' });
    if (front === 'scan') drawScanCard(ctx);
    ctx.restore();
  }
  if (front === 'oit' || PS.zoom > 0) drawOitCard(ctx);
  tqDraw(ctx, quadsNow());
}
// One frame of the presentation. An aside puts the whole stage, keeping its shape, into a card on the left, where it
// keeps running; my figure steps out of it and walks over to the right.
function drawPresent(ctx) {
  const e = clamp(PS.aside, 0, 1);
  let map = [0, 0, W, H];
  if (e <= 0.001) drawBase(ctx);
  else {
    const L = stageLayer(), o = L.getContext('2d');
    o.setTransform(K, 0, 0, K, 0, 0); o.fillStyle = C.bg; o.fillRect(0, 0, W, H);
    drawBase(o);
    map = lerpRect([0, 0, W, H], LAY.aside, e); const rad = 22 * e;
    ctx.save(); ctx.shadowColor = `rgba(0,0,0,${0.6 * e})`; ctx.shadowBlur = 40 * e; ctx.shadowOffsetY = 12 * e; rr(ctx, map[0], map[1], map[2], map[3], rad); ctx.fillStyle = C.bg; ctx.fill(); ctx.restore();
    ctx.save(); rr(ctx, map[0], map[1], map[2], map[3], rad); ctx.clip(); ctx.drawImage(L, 0, 0, L.width, L.height, map[0], map[1], map[2], map[3]); ctx.restore();
    rr(ctx, map[0], map[1], map[2], map[3], rad); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, e); ctx.stroke();
  }
  if (PS.meOut > 0) {
    const k = map[2] / W, q = PS.meOut, from = [map[0] + LAY.me * k, map[1] + LAY.feet * k, LAY.figS * k], to = LAY.meOut;
    drawFigure(ctx, lerp(from[0], to[0], q), lerp(from[1], to[1], q), lerp(from[2], to[2], q), { a: PS.meA, p: PS.me });
  }
}
