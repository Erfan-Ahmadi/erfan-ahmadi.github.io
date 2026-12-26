// ---------- "atomics to communicate data": the two animations, on the stage (script beats 72b, 72c) ----------
// Erfan, 26 Dec: "this behaviour is of particular interest in scenarios when we use atomic to communicate data (write
// somewhere 'atomics to communicate data', like when traversing a BVH via a ring buffer or spatially hashing and
// caching the radiance for path tracing (both should come in and we could see them next to each other with Ordering
// and atomics to communicate data is written above them) ... (generate 3d animations for both, you can use the
// radiance cache thing from [his artifact 'GPU atomics as messengers', #radiance], but I don't like the ring buffer
// thing here)".
// Then: "for the last examples about ordering. make it generic producer consumer ring buffer thing and on the right
// show the bvh traversal".
// The two stand side by side under the header, each with its name under it. The 3D itself is g3.js (three.js, drawn
// off the stage and put on it here as a picture); where there is no WebGL a frame says so.
const A3 = {
  at: [[70, 236, 860, 610], [990, 236, 860, 610]], capY: 892, keys: ['ring', 'bvh'],
  names: ['Producers and consumers on a ring buffer', 'Traversing a BVH via a ring buffer'],
};
function g3Restart(key) { if (typeof G3 !== 'undefined' && G3.restart) G3.restart(key); }
function drawAtomics(ctx) {
  [PS.g3a, PS.g3b].forEach((v, i) => {
    const a = clamp(v, 0, 1); if (a <= 0.003) return;
    const r = A3.at[i], shown = PS.outro < 0.99 && typeof G3 !== 'undefined' && G3.draw(ctx, A3.keys[i], r, a);
    if (!shown && PS.outro < 0.99) {
      rr(ctx, r[0] + 40, r[1] + 40, r[2] - 80, r[3] - 80, 18); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, a); ctx.stroke();
      wText(ctx, 'this animation needs WebGL', r[0] + r[2] / 2, r[1] + r[3] / 2, { px: 22, family: MONO, color: C.muted, a, align: 'center' });
    }
    wText(ctx, A3.names[i], r[0] + r[2] / 2, A3.capY, { px: 28, family: SANS, color: C.fg2, a, align: 'center' });
  });
}
