// ---------- the video's beats (script.md): every press, in the script's order ----------
// Every press marked in script.md is a beat here, in the script's order, so the notes follow. A press whose animation
// the script leaves to be filled in changes nothing yet.
// The scenes as the video shows them, whatever is being tried on the bench, so every take looks the same: the castle
// (MLAB without the interlock while it is the opening's picture, at half resolution so the flicker shows; ordinary
// blending once the video goes into it) and, where there is no WebGPU, the transparency picture with its numbers in
// the castle's place.
// appear: how long the castle's pieces take to come in, in drawing order, on beats 22 and 23: 3 times the artifact's
// speed (Erfan, 24 Dec: first 1.5 times, then twice as fast again, for both).
// leave: how long they take to go, upwards: twice as fast as first built (Erfan, 24 Dec).
const PRES_OIT = OIT_CFG(), PRES_LEGO = { pixel: 2, k: 4, spin: 0, opacity: 20, rate: 0.22, appear: 7.9 / 3, leave: 1.7 };
// The camera's way round the castle. It goes on by itself, beat after beat, so it is kept here and moved every frame.
const CAM = { yaw: LEGO.VIEW0.yaw };
function presStart() { CAM.yaw = LEGO.VIEW0.yaw; }
// Every frame of the video. The camera goes round the castle; and what is out of focus does not move (Erfan, 26 Dec:
// "rule is when something is out of focus or greyed out it's animation will also pause"): each of the two cards'
// pictures has its own clock, which is the loop's time less what it has been held (PS.heldO, PS.heldC): the
// Coherency card's is held while that card is greyed (PS.dimC), and both while the cards stand back behind the code
// (PS.back). A clock slows to a stop and picks up again as its card goes out of focus and comes back.
function presTick(dt) {
  CAM.yaw += PRES_LEGO.rate * dt * PS.orbit;
  const back = clamp(PS.back, 0, 1); PS.heldO += dt * back; PS.heldC += dt * clamp(Math.max(PS.dimC, back), 0, 1);
}
// Where things sit on the 1920 x 1080 stage.
const LAY = {
  // The opening (beats 1 to 8c). Erfan, 26 Dec: "remove chained scan from cold open, instead do the ordering thing on
  // the right and don't make it two cards". oit: the castle, on the left. ord: the Ordering card's picture (hub.js),
  // on the right, neither in a card: how large it is drawn, its left and top, and its numbers' height and size.
  oit: [-40, 110, 1040, 880], ord: { k: 0.7, x: 990, top: 372, by: 320, r: 29 },
  // The opening's aside (3 on): the card the stage goes into; where the figure stands; the bullet points (left, the
  // first line's middle, type size, line height, width); the line of beat 8, over the card (its middle, baseline and
  // type size). into (6b: "zoom into aside"): where the whole stage is drawn so that the
  // threads' picture takes the stage, clear of the strips YouTube covers.
  aside3: [40, 250, 1040, 585], you3: [1500, 930, 1.3], bullets: [1140, 306, 36, 50, 700], say: [960, 186, 50],
  into: [-1560.5, -555, 3360, 1890],
  // The later asides (beat 40 on): the card, where the figure stands (above the strip YouTube covers), its thought;
  // asCastle: the castle's place in the card; asThreads: what the threads shrink towards to make room, and by how much
  aside2: [40, 130, 1420, 799], you: [1690, 900, 1.4], thought: [1690, 340, 185, 95], asCastle: [30, 150, 880, 740], asThreads: [1850, 518, 0.68],
  // captions over the castle (22 to 24): the middle, the baseline, the type size
  cap: [960, 122, 54],
};
// Everything a beat can change, as numbers a tween can move.
const PS_DEFAULTS = () => ({
  // the opening: the figure (drawn in, how present, standing in its place), the aside, its two bullet points and how
  // present they are, the view gone into the card (into) and what is there made generic (gen), the two phrases of
  // beat 8 and the arrow between them, and how present those are
  me: 0, meA: 1, meOut: 0, aside: 0, b1: 0, b2: 0, bulA: 1, into: 0, gen: 0, say1: 0, sayArrow: 0, say2: 0, sayA: 1,
  // captions over the castle (22 to 24): which one (0 none), how far it is written, how present
  cap: 0, capP: 0, capA: 0,
  // the output image pointed at (26d, 27i); three pixels picked out with their rays (33f); "This is what we want!"
  // written (34b); the ray's own line, which at 37 is not there yet
  outHi: 0, pick: 0, want: 0, rayLine: 1,
  // the L1 caches lit from the moment they come until the next press (48); at 63: the two lists' names written by
  // their circles (the old empty one in pink's cache, the most recent one in memory)
  glow: 0, lab2: 0, labM: 0,
  // "a thread reading an outdated version of the list": written (63f), crossed out in red (64), turned into the
  // title "Coherency" (64a)
  idea: 0, ideaX: 0, ideaM: 0,
  // the castle: MLAB or blending, a random order or sorted, how much of it has appeared, the sort frozen (and for
  // which view), the camera going round, gone to the other side, the pieces leaving, how far it is in
  zoom: 0, mlab: 1, random: 0, reveal: 1, frozen: 0, frozenYaw: 0, orbit: 1, swing: 0, lift: 0, castleA: 1,
  // the three quads: in, seen through the camera (view 0) or from outside (1), the image's pixel grid, each quad come
  // down to its place from above, the image's copy
  // on its way, the quads drawn into it (and that playing over and over), the quads into each other (and rocking in and
  // out a little), the two rays
  quadsA: 0, view: 0, grid: 0, fallB: 1, fallY: 1, fallP: 1, morph: 0, d0: 0, d1: 0, d2: 0, drawLoop: 0, cross: 0, rock: 0, rayL: 0, stepL: 0, rayR: 0, stepR: 0,
  // the lists: each quad itself in the 3D view, the blended picture (order2: blended pink first, blue last), a list in
  // every pixel, the lists merged into the final image (blend), each object's pixels into
  // their lists (pink first only showing up, then going in on the left, then on the right), and those two groups picked out
  qaP: 1, qaY: 1, qaB: 1, pic: 1, order2: 0, wide: 0, lists: 0, iB: 0, iYs: 0, iYL: 0, iYR: 0, iPs: 0, iPL: 0, iPR: 0, fL: 0, fR: 0, gL: 0, gR: 0, blend: 0, gif: 0,
  // a thread for every pixel a quad covers: the picture in, in its layout, the GPU's threads in, blue's, yellow's and
  // pink's pixels getting their threads, the total, one pixel location picked out, its three threads turned into cards
  thA: 0, thIn: 0, thPool: 0, thB: 0, thY: 0, thP: 0, thAll: 0, thF: 0, thC: 0,
  // outA: the image beside the camera view (the color arrays), which goes when one pixel location is picked out;
  // thFirst: the first of the three threads followed; thStep: how far it is (1 read, 2 inserted, 3 stored)
  outA: 1, thFirst: 0, thStep: 0,
  // the three threads' cards after the blue one's walk: memFade (what memory holds, fading before a fresh start), raceOn
  // and race (all three at once: 1 read, 2 inserted, 3 stored), raceLoop (that again and again), runA (everything the
  // threads are doing, for a clean hand-over), lockOn and lock (the lock's two lines), lk0 to lk2 (blue, yellow, pink
  // pink, yellow going through it in turn, from the left)
  memFade: 1, raceOn: 0, race: 0, raceLoop: 0, runA: 1, lockOn: 0, lock: 0, lk0: 0, lk1: 0, lk2: 0,
  // lockIcons (the lock's two icons), lockFlick (the list flickering although the lock is there: the second aside),
  // why (the thought is "But why?!"; 2: "What can I do about it?", the third aside)
  lockIcons: 0, lockFlick: 0, why: 0,
  // think2: in the first aside the thought's words change to "This is a classic race condition"
  think2: 0,
  // after the second aside: camA and ruleA (the camera view and the upright line by it, which go), thMid (the threads
  // and memory in the middle of the stage), listA (the list picked out in memory), hi and hiAt (the one dashed
  // frame, and where it is: 0 round the threads, 1 round memory), tier (the fuller picture, with the caches), copies
  // (the list copied into them)
  camA: 1, ruleA: 1, thMid: 0, listA: 1, hi: 0, hiAt: 0, tier: 0, copies: 0,
  // full (the list shows its three colours, in memory and in its copies), copyA (the copies in the caches are there);
  // the example: exOn (it is what the threads do), ex (how far it is, a press a step: 0 to 10), exLoop (it plays
  // again and again)
  full: 1, copyA: 1, exOn: 0, ex: 0, exLoop: 0,
  // exFade (the example's lists and marks, down for a moment where one run hands over to the next), nums (the
  // threads numbered in the order they run), stOn and st (the other scenario: each cache holds the list, and pink
  // reads its own; a press a step, 0 to 3), veil (everything decoloured and stepped back) with what is focused on
  // drawn over it: focL0, focL1 (an L1 cache), focM (the list in memory); incoh (the words "Incoherent reads and
  // writes" written above)
  exFade: 1, nums: 0, stOn: 0, st: 0, veil: 0, focL0: 0, focL1: 0, focM: 0, incoh: 0,
  // in the example, at "two versions of our list": both (the list in blue's cache and the list in memory picked out
  // together), then hlC and hlM (he points at one: the list in blue's cache, the list in memory)
  both: 0, hlC: 0, hlM: 0, smHi: 0,   // smHi: the red dashed line round the unit pink and yellow share (51h)
  // after 51k (Erfan's new directions, 26 Dec; hub.js): hlC2 (he points at the list in the other cache); big (the
  // caches picture in the middle of the stage, large), cohT and cohD (the title "Coherency" above it, and its line
  // under that), hubOn (in it the threads work coherently, again and again); hub (it becomes a card on the right,
  // and the Ordering card comes from the left: 0 to 1); dimC (the Coherency card out of focus), hubLit (it is
  // picked out); part (the cards apart) and hubCastle (the castle between them); chk0 and chk1 (the green checks by
  // the two titles); fixed (the castle's flickering has stopped)
  hlC2: 0, big: 0, cohT: 0, cohD: 0, hubOn: 0, hub: 0, dimC: 0, hubLit: 0, part: 0, hubCastle: 0, chk0: 0, chk1: 0, fixed: 0,
  heldO: 0, heldC: 0,   // how long the Ordering card's picture and the Coherency card's have been held still, out of focus (presTick)
  sync: 0,   // at 64b: the three copies of the list, which are in sync, are circled ("64b highlight all three copies of the list when they are in sync")
  // the fix: back (the picture stepped back behind the cards), code1 and coh (the HLSL card, and globallycoherent
  // come into it), code2 and vmm (the SPIR-V card, and the Vulkan memory model's operands come into it); unit (the
  // whole picture shrunk into one GPU, the CPU and PCIe come from the left: 0 to 1)
  back: 0, code1: 0, coh: 0, code2: 0, vmm: 0, unit: 0, views: 0,   // views: each of the two has its view in its own box
  // back into coherency (beats 70 on): vw (the two views' story: 1 the CPU has written, 2 its write has been flushed
  // over), code3 (the card with Vulkan's flush command)
  vw: 0, code3: 0,
  unOut: 0,   // on the way out of that view (71): the CPU and the GPU get small with the picture, into its card, and give way to it
  // into ordering (beats 71 on): zo (the Ordering card grown to take the stage), ordA (the threads in it), src and
  // srcN (the shader's card, and its memory operations numbered), asm and asmN (the card with what runs, and the
  // numbers crossed over to it in its order) (order.js)
  zo: 0, ordA: 1, src: 0, srcN: 0, asm: 0, asmN: 0,
  // srcMorph (the source's card grows out of a thread's card), opsA (the two code cards, which go for the 3D
  // animations), lineB ("Atomics to communicate data" in place of the Ordering line), g3a and g3b (the two
  // animations: a BVH walked through a ring buffer, the hashed radiance cache)
  srcMorph: 0, opsA: 1, lineB: 0, g3a: 0, g3b: 0,
  // the end (outro.js): outro (everything else gone), thumb (the last video's thumbnail), cm (its comments coming
  // in: 1 the first six, 2 all twelve) and cmA (them, there), thr (the thumbnail small, as a thread), avail (a copy
  // of it out in memory), vis (the crowd that can see it)
  outro: 0, thumb: 0, cm: 0, cmA: 1, thr: 0, avail: 0, vis: 0,
  ordN: 0,   // the numbers and arrows over the three threads' cards, from beat 43 (how far they have come in)
  // the aside of beat 40: you (the figure stands at its own place), think (its thought, in a cloud over its head), asCastle
  // (the camera view turned into the flickering castle)
  you: 0, think: 0, asCastle: 0,
  // ordL, ordR: the numbering of what each ray meets; fly: those dots on their way into their pixels' lists; pre: there
  ordL: 0, ordR: 0, fly: 0, pre: 0,
  // qMul: what the quads in the camera view are multiplied by (down for a moment where the loop hands over)
  // mixLoop: the lists filling again and again with every entry at a time of its own
  qMul: 1, mixLoop: 0,
  // low: the camera view down at the middle of the stage's height (at the focus); side: smaller and to the left (its threads grow)
  low: 0, side: 0,
});
const PS = PS_DEFAULTS();
const tw = (key, to, dur, o) => tween(PS, key, to, dur, o);
// The beats: their number in script.md, a name, and what the press starts. Each returns when its animation is done.
const still = () => {};
const BEATS = [
  // The opening, as Erfan rewrote it on 26 Dec ("I decided the chained scan is redundant here, never comes back";
  // "remove the people or the conversations I had and things like that"). Beats 2b, 2c, 4, 4b, 5, 6c, 8d to 8h and 9b
  // of the first version are gone; their numbers are not used again.
  { n: '1', name: 'cold open', run: still },
  { n: '2', name: 'a flickering bug at work', run: still },
  // "(this is two bullet points in the aside)": the aside opens for them, the way the video's other asides do
  { n: '3', name: 'aside: a great excuse to make a video', run: () => { Object.assign(PS, { you: 0, meOut: 1, me: 0, meA: 1 }); tw('aside', 1, 1.1); return tw('me', 1, 0.44, { ease: linear, delay: 0.5 }); } },
  { n: '3b', name: 'the ideas behind order-independent transparency', run: () => tw('b1', 1, 1.0, { ease: linear }) },
  { n: '3c', name: 'how to think about GPU memory', run: () => tw('b2', 1, 1.4, { ease: linear }) },
  { n: '6', name: 'not only transparency', run: still },
  // "(zoom into aside and make the memory thing the threads are reading writing to a bit more generic)"
  { n: '6b', name: 'any algorithm whose threads communicate through memory', run: () => { tw('meA', 0, 0.4); tw('bulA', 0, 0.4); tw('into', 1, 2.0, { ease: linear }); return tw('gen', 1, 2.1, { ease: linear, delay: 0.45 }); } },   // one motion: on the way in, the three threads become plain ones
  // "(back to aside)", then "(mental model of hardware --> better programs as I speak arrow appears in the same aside)"
  { n: '8', name: 'back to the aside: excited about this one', run: async () => { tw('gen', 0, 1.0, { ease: linear }); await tw('into', 0, 1.7, { ease: linear }); return tw('meA', 1, 0.4); } },
  { n: '8b', name: 'mental model of hardware', run: () => tw('say1', 1, 0.9, { ease: linear }) },
  { n: '8c', name: 'better programs', run: async () => { await tw('sayArrow', 1, 0.55, { ease: linear }); return tw('say2', 1, 0.7, { ease: linear }); } },
  // "Before I show you the bug, let's see what the challenge and problem we're trying to solve is first": the aside
  // closes and the view goes into the castle, which stops flickering (that was the opening's)
  { n: '9', name: 'before the bug: the problem itself', run: () => { PS.mlab = 0; tw('meA', 0, 0.4); tw('sayA', 0, 0.4); tw('aside', 0, 1.3); return tw('zoom', 1, 1.6); } },
  // "The camera is orbiting around the castle. No flickering and no MLAB yet"
  { n: '20', name: 'what transparency means', run: still },
  { n: '21', name: 'a simple ask', run: still },
  // "The random order animation in that artifact": the pieces appear again, in a random order, and stay that way.
  // "played with 1.5x the speed and the orbit needs to freeze until they're done"
  // "I would just add text in some places like: Wrong Order" (his press 26 is this beat): written over the castle
  { n: '22', name: 'in a wrong order', run: async () => { PS.random = 1; PS.reveal = 0; caption(1); tw('orbit', 0, 0.4); await tw('reveal', 1, PRES_LEGO.appear, { ease: linear }); return tw('orbit', 1, 0.9); } },
  // "The sorted back to front animation"
  // "Sort from front to back (btw after sort don't start orbitting)": the camera stays where it is once the pieces are in
  { n: '23', name: 'sorted back to front', run: () => { PS.random = 0; PS.reveal = 0; caption(2); tw('orbit', 0, 0.4); return tw('reveal', 1, PRES_LEGO.appear, { ease: linear }); } },
  // "Freeze, and go look from the other way around": the order stays the one for this view; the camera goes to the far side and waits there
  { n: '24', name: 'the sort frozen', run: () => { PS.reveal = 1; PS.frozen = 1; PS.frozenYaw = CAM.yaw; tw('orbit', 0, 0.8); return tw('swing', 1, 3.0); } },
  // "Move the Lego pieces upwards ... and bring our 3 quads ..., evenly spaced, into the scene". "the lego fade out needs
  // to happen 2x faster, and the quads need to show up first one by one, and not look as if they're part of two
  // different scenes, and once they do a grid shows up fullscreen and we move away seeing the camera (which we were
  // viewing from a moment ago)". So: the pieces go; in the same view, through the camera, blue, yellow and pink come in,
  // the farthest first; the image's pixel grid comes over the whole stage; then the view moves away from the camera.
  { n: '25', name: 'a simpler scenario', run: async () => {
    tw('capA', 0, 0.4);
    tw('lift', 1, PRES_LEGO.leave, { ease: linear }); tw('castleA', 0, 0.5, { delay: PRES_LEGO.leave - 0.5 }); await sleep(PRES_LEGO.leave - 0.35);
    // "coming from top to bottom (because legos faded away to the top)": each comes down into the picture from above it
    PS.quadsA = 1; PS.fallB = 0; PS.fallY = 0; PS.fallP = 0;
    tw('d0', 1, 0.25, { ease: linear }); await tw('fallB', 1, 0.8, { ease: easeOut });
    tw('d1', 1, 0.25, { ease: linear, delay: 0.12 }); await tw('fallY', 1, 0.8, { ease: easeOut, delay: 0.12 });
    tw('d2', 1, 0.25, { ease: linear, delay: 0.12 }); await tw('fallP', 1, 0.8, { ease: easeOut, delay: 0.12 });
    await tw('grid', 1, 0.6, { delay: 0.35 });
    return tw('view', 1, 2.0, { delay: 0.35 });
  } },
  // "the image plane also transitions, duplicates and morphs into that output image on the right"; "drawn one at a time from
  // back to front": the copy goes to the right, and then the three are drawn again and again, the farthest first
  // Then, 26 Dec: "(navigatable) here blue render, then yellow blends on top, the pink blends on top, perfectly fine
  // and the output image (highlight the output image) looks correct". So the three go from both views, the image's
  // copy goes to the right, empty, and blue comes in; yellow and pink on their own presses; then the image is pointed at
  { n: '26', name: 'blue renders', run: async () => { tw('qaP', 0, 0.4); tw('qaY', 0, 0.4); tw('qaB', 0, 0.4); tw('d0', 0, 0.4); tw('d1', 0, 0.4); tw('d2', 0, 0.4); await tw('morph', 1, 1.2); tw('qaB', 1, 0.6); return tw('d0', 1, 0.6, { ease: linear }); } },
  { n: '26b', name: 'yellow blends on top', run: () => { tw('qaY', 1, 0.6); return tw('d1', 1, 0.6, { ease: linear }); } },
  { n: '26c', name: 'pink blends on top', run: () => { tw('qaP', 1, 0.6); return tw('d2', 1, 0.6, { ease: linear }); } },
  { n: '26d', name: 'the output image looks correct', run: () => tw('outHi', 1, 0.5) },
  // "The 3 quads go into each other and form a cross shape thing"
  { n: '27', name: 'no one correct order', run: () => { tw('outHi', 0, 0.3); loopStart('rock'); tw('rock', 1, 0.6, { delay: 2.1 }); return tw('cross', 1, 2.0); } },
  // "The ray moves forward step by step as I name the colors"
  // "39 to 45 should come before 32 and the rays, just to show the audience that no matter the order of blending, this
  // will look wrong": the crossed objects go (27b); then blue, yellow, pink come in, a press each ("I need to navigate
  // as they come in"), blended as they come, in the 3D view and on the screen; then the same with pink first, blue last
  { n: '27b', name: 'blend them as they come in', run: () => { tw('rock', 0, 0.3); tw('qaP', 0, 0.45); tw('qaY', 0, 0.45); tw('qaB', 0, 0.45); tw('d0', 0, 0.45); tw('d1', 0, 0.45); return tw('d2', 0, 0.45); } },
  { n: '27c', name: 'blue', run: () => { tw('qaB', 1, 0.6); return tw('d0', 1, 0.6, { ease: linear }); } },
  { n: '27d', name: 'yellow', run: () => { tw('qaY', 1, 0.6); return tw('d1', 1, 0.6, { ease: linear }); } },
  { n: '27e', name: 'pink', run: () => { tw('qaP', 1, 0.6); return tw('d2', 1, 0.6, { ease: linear }); } },
  { n: '27f', name: 'or pink', run: async () => { tw('qaP', 0, 0.3); tw('qaY', 0, 0.3); tw('qaB', 0, 0.3); tw('d0', 0, 0.3); tw('d1', 0, 0.3); await tw('d2', 0, 0.3); PS.order2 = 1; tw('qaP', 1, 0.6); return tw('d2', 1, 0.6, { ease: linear }); } },
  { n: '27g', name: 'yellow', run: () => { tw('qaY', 1, 0.6); return tw('d1', 1, 0.6, { ease: linear }); } },
  { n: '27h', name: 'blue', run: () => { tw('qaB', 1, 0.6); return tw('d0', 1, 0.6, { ease: linear }); } },
  // "you can see (highlight the output image again) whatever you draw last will appear as if it's on top of everything else"
  { n: '27i', name: 'whatever is drawn last looks on top', run: () => tw('outHi', 1, 0.5) },
  // the rays: a pixel here, and a pixel here, each stepped from one object to the next
  { n: '28', name: 'the reason: a pixel here sees pink first', run: () => { tw('outHi', 0, 0.3); tw('rock', 0, 0.3); tw('rayL', 1, 0.4); return tw('stepL', 1, 0.6, { delay: 0.35 }); } },
  { n: '28b', name: 'then yellow', run: () => tw('stepL', 2, 0.6) },
  { n: '28c', name: 'then blue', run: () => tw('stepL', 3, 0.6) },
  { n: '28d', name: 'a pixel here: blue', run: () => { tw('rayR', 1, 0.4); return tw('stepR', 1, 0.6, { delay: 0.35 }); } },
  { n: '28e', name: 'then yellow', run: () => tw('stepR', 2, 0.6) },
  { n: '28f', name: 'then pink', run: () => tw('stepR', 3, 0.6) },
  // "continue the rays here and show the order": the rays stay, and what each meets is numbered, nearest first
  { n: '29', name: 'so what do we do', run: () => { tw('ordL', 1, 1.0, { ease: linear }); return tw('ordR', 1, 1.0, { ease: linear, delay: 0.8 }); } },
  // "and then move them to their place in the array once the array shows up": the screen grows (a pixel needs room for
  // its list) and the 3D view makes way, an empty list comes into every pixel, and the rays' dots go to their places in
  // their two pixels' lists. The objects and the two rays stay ("in 29->30 the camera setup becomes empty after the
  // colors move to per pixel array. it should remain and be consistent with what's there on the color array"): the
  // lists hold all three colours, for those two pixels
  { n: '30', name: 'a list for each pixel', run: async () => {
    tw('pic', 0, 0.5); tw('wide', 1, 1.1, { delay: 0.2 }); await tw('lists', 1, 0.8, { delay: 1.0 });
    await tw('fly', 1, 1.4, { ease: linear }); PS.pre = 1; } },
  // "Blue pixels show up and insert themselves to the first position in the list"
  // (the two lists filled from the rays are cleared first: left there, they were stale data; and with them the rays,
  // yellow and pink go from the camera view, which keeps what the lists are about to hold: blue)
  { n: '31', name: 'blue goes in', run: async () => {
    tw('rayL', 0, 0.45); tw('rayR', 0, 0.45); tw('qaY', 0, 0.45); tw('qaP', 0, 0.45); await tw('pre', 0, 0.45); Object.assign(PS, { fly: 0, ordL: 0, ordR: 0 });
    tw('qaB', 1, 0.3); return tw('iB', 1, 2.0, { ease: linear }); } },
  // "let's describe yellow like we did for pink and explain it and highlight the ones that insert differently": yellow
  // shows up (where a list is still empty it goes straight in); then the pixels where it is in front of blue are picked
  // out and it goes to the beginning; then those where it is behind blue, and it goes to the end
  { n: '32', name: 'yellow shows up', run: () => { tw('qaY', 1, 0.7); return tw('iYs', 1, 1.4, { ease: linear }); } },
  { n: '32b', name: 'in front of blue: at the beginning', run: () => { tw('fL', 1, 0.5); return tw('iYL', 1, 1.5, { ease: linear, delay: 0.5 }); } },
  { n: '32c', name: 'behind blue: at the end', run: () => { tw('fL', 0, 0.5); tw('fR', 1, 0.5); return tw('iYR', 1, 1.5, { ease: linear, delay: 0.5 }); } },
  // "in 51 the pink one should also say something and show something similar to specializing for yellow" (it had been
  // kept simple): pink shows up; then the pixels where it is in front of the others are picked out and it goes to the
  // beginning; then those where it is behind everything else, and it goes to the end. (33b and 33c are not used again.)
  { n: '33', name: 'pink shows up', run: () => { tw('fL', 0, 0.4); tw('fR', 0, 0.4); tw('qaP', 1, 0.7); return tw('iPs', 1, 1.4, { ease: linear, delay: 0.3 }); } },
  // "32e is a bit unnecessary remove it" was read as 33e (there is no 32e, and pink's second group was that press), so
  // the two groups went one after the other on the one press. Then, 26 Dec: "make the two parts for pink navigatable
  // as well": a press each again. 33e is not used again, so the second is 33d2.
  { n: '33d', name: 'for some pixels: at the beginning', run: () => { tw('gL', 1, 0.5); return tw('iPL', 1, 1.4, { ease: linear, delay: 0.5 }); } },
  { n: '33d2', name: 'for others: at the end', run: () => { tw('gL', 0, 0.4); tw('gR', 1, 0.5); return tw('iPR', 1, 1.4, { ease: linear, delay: 0.45 }); } },
  // "after it I need another beat to show and highlight 3 different pixels with different order. and say: now you end
  // up with a different color order for every pixel". Three pixels are picked out in the lists, the rest stepping
  // back, and in the camera view each has its ray, with what it meets numbered: the two the rays went through before,
  // and a third (PIX3). The scene has only two orders of all three colours, so the third pixel's list has two.
  { n: '33f', name: 'a different order for every pixel', run: () => { Object.assign(PS, { stepL: 3, stepR: 3, fly: 0, pre: 0 }); tw('gL', 0, 0.3); tw('gR', 0, 0.4); tw('rayL', 1, 0.5); tw('rayR', 1, 0.5); tw('ordL', 1, 0.7, { ease: linear }); tw('ordR', 1, 0.7, { ease: linear }); return tw('pick', 1, 0.7); } },
  // "blend and turn the array into final image": every pixel is itself again; then "it should just go together and the
  // final color appear at once ... in the same process becomes higher res"; and "52 should render as highest resolution
  // and the increased grid will fade away, I don't want it to look blocky I want it to look correct"; and not "step by
  // step increasing resolution, I want it to fade to highest resolution quickly"
  // Then, 26 Dec: "'Once we have the sorted list' needs to stay and highlight the whole color list thing, and then
  // navigate to merging": at 34 the lists stay, every pixel itself again, with the red dashed line round the whole of
  // them; the merge is the next press (34a).
  { n: '34', name: 'once we have the sorted list', run: async () => { tw('pick', 0, 0.4); tw('rayL', 0, 0.4); tw('rayR', 0, 0.4); tw('fL', 0, 0.4); tw('gL', 0, 0.4); tw('gR', 0, 0.4); tw('outHi', 1, 0.5, { delay: 0.25 }); await tw('fR', 0, 0.4); Object.assign(PS, { ordL: 0, ordR: 0 }); } },
  { n: '34a', name: 'merged and blended into the final image', run: () => { tw('outHi', 0, 0.3); return tw('blend', 1, 2.0, { ease: linear, delay: 0.2 }); } },
  // "after this: get the final output image. write. this is what we want!": written over the image, on a press of its own
  { n: '34b', name: 'this is what we want', run: () => tw('want', 1, 0.9, { ease: linear }) },
  // "a looped animation of things from 46 up to 52 but playing like a gif": what beats 30 to 34 did, by itself, again and again
  { n: '35', name: 'again and again, like a gif', run: () => { tw('want', 0, 0.3); loopStart('gif'); PS.gif = 1; } },
  // "something in this animation is a lie, I show all of the blue pixels inserting first, then all the yellow and then
  // all the pink" ("again navigatable blue->yellow->pink without the yellow specialization"): the loop's lists go and
  // come back empty, then blue goes in; yellow and pink on their own presses, each a plain insert
  { n: '35b', name: 'the lie: all of blue first', run: async () => {
    tw('qMul', 0, 0.3); await tw('outA', 0, 0.3);
    Object.assign(PS, { gif: 0, iB: 0, iYs: 0, iYL: 0, iYR: 0, iPs: 0, iPL: 0, iPR: 0, fL: 0, fR: 0, gL: 0, gR: 0, blend: 0, qaP: 0, qaY: 0, qaB: 0, lists: 1, pre: 0, qMul: 1 });
    await tw('outA', 1, 0.35);
    tw('qaB', 1, 0.6); return tw('iB', 1, 1.8, { ease: linear }); } },
  { n: '35c', name: 'then all the yellow', run: () => { tw('qaY', 1, 0.6); tw('iYs', 1, 1.8, { ease: linear }); tw('iYL', 1, 1.8, { ease: linear }); return tw('iYR', 1, 1.8, { ease: linear }); } },
  { n: '35d', name: 'then all the pink', run: () => { tw('qaP', 1, 0.6); tw('iPs', 1, 1.8, { ease: linear }); tw('iPL', 1, 1.8, { ease: linear }); return tw('iPR', 1, 1.8, { ease: linear }); } },
  // "this is rarely what happens in the gpu": the three inserts once more, blue, yellow and pink going in mixed, all at
  // the same time (Claude's idea, taken by Erfan); it plays again and again until the next press
  // Then, 26 Dec: "remove the animation (currently 35e) playing on 35e": the press stays for his words and changes nothing
  { n: '35e', name: 'rarely what happens on a GPU', run: still },
  // (beat 36, "but we have missed something important here", went on 24 Dec: the lie in the animation leads in now)
  // "55 needs a beat that shows nothing and is frozen, and then blue things appear": the loop's picture goes and comes
  // back as the camera view with the image's pixels under it and the GPU's threads on the right, nothing in them yet
  // and nothing moving; the pixels are plain ("we shouldn't even have a color array thing, it's showing rasterizer
  // output": no lists in them, no title)
  { n: '36b', name: 'the camera, the pixels, the GPU threads', run: async () => {
    await tw('quadsA', 0, 0.35);
    Object.assign(PS, { gif: 0, mixLoop: 0, iB: 0, iYs: 0, iYL: 0, iYR: 0, iPs: 0, iPL: 0, iPR: 0, fL: 0, fR: 0, gL: 0, gR: 0, blend: 0, qaP: 1, qaY: 1, qaB: 1, lists: 0, thIn: 1, thA: 0.001, thPool: 1 });
    tw('thA', 1, 0.55); return tw('quadsA', 1, 0.55); } },
  // "I need to navigate each quads addition to gpu threads", "synced with animation" (the bench's 4D): "the blue quad
  // covers 28 pixels, so the gpu issues 28 threads for it", then yellow's 40, then pink's 28
  // "blue quad covers 28 pixels, so the GPU issues 28 threads for it: here covers -> issues need to be navigatable
  // individually": first the pixels blue covers are tinted, then, on a press of its own, their threads are issued
  { n: '36c', name: 'the blue quad covers 28 pixels', run: () => { loopStart('threads'); return tw('thB', 0.11, 0.5, { ease: linear }); } },
  { n: '36c2', name: 'so the GPU issues 28 threads for it', run: () => tw('thB', 1, 2.2, { ease: linear }) },
  { n: '36d', name: 'yellow covers 40: 40 threads', run: () => tw('thY', 1, 2.6, { ease: linear }) },
  { n: '36e', name: '28 more for the pink one', run: () => tw('thP', 1, 2.4, { ease: linear }) },
  // "and all 96 of them could potentially run at the same time": the total, and all of them lit together once
  { n: '36f', name: 'all 96 at the same time', run: () => tw('thAll', 1, 1.0, { ease: linear }) },
  // "after 58, the camera gets centered vertically (minimal movement) the ray appears and the stuff gets highlighted and
  // annotated": the pixels under it go (as one thing), it comes straight down, and the pixel's ray, the points where it
  // meets the quads and its three threads show, each point tied to its thread; the quads step back a bit
  // Then, 26 Dec: "Let's focus on the three threads here (the dashed lines and the threads highlighted and the dots, but
  // not the ray)", and "It's because they all want to write to the same list we have for a single pixel (then show the
  // ray as I'm saying it)": the ray itself and its pixel's frame come on a press of their own (37a)
  { n: '37', name: 'the three threads here', run: () => { PS.stepR = 3; PS.rayLine = 0; tw('outA', 0, 0.6); tw('low', 1, 0.9); tw('rayR', 1, 0.6, { delay: 0.5 }); tw('qaP', 0.42, 0.6, { delay: 0.5 }); tw('qaY', 0.42, 0.6, { delay: 0.5 }); tw('qaB', 0.42, 0.6, { delay: 0.5 }); return tw('thF', 1, 0.6, { delay: 0.9 }); } },
  // "then it gets smaller and to the left and the threads will become larger, like they do now. placed properly": every
  // other thread fades away, those three move into place and get their cards, over "GPU Memory ... like one of those
  // gpu memory things at the beginning and the list in it"
  { n: '37a', name: 'the same list, for a single pixel: its ray', run: () => tw('rayLine', 1, 0.7) },
  { n: '37b', name: 'the three threads, and GPU memory', run: () => { tw('side', 1, 1.4); return tw('thC', 1, 2.8, { ease: linear }); } },
  // "Here the blue thread reads the list, inserts and writes it back": the first of the three is followed, a press a
  // line; a mini copy of the pixel's list comes into the thread, moves down a line for the insert, and is written back
  { n: '37c', name: 'blue reads the list', run: () => { tw('thFirst', 1, 0.5); return tw('thStep', 1, 1.4, { ease: linear, delay: 0.3 }); } },
  { n: '37d', name: 'inserts', run: () => tw('thStep', 2, 1.5, { ease: linear }) },
  { n: '37e', name: 'and writes it back', run: () => tw('thStep', 3, 1.7, { ease: linear }) },
  // "there is nothing that stops these threads from reading the empty list, inserting themselves to the first position
  // and storing the result, and what you get left with is a list with a single element inside (animations playing for
  // these)": memory is emptied again; then all three read it, all three insert, all three store, one over the other
  { n: '38', name: 'all three read the empty list', run: async () => { tw('thFirst', 0, 0.4); await tw('memFade', 0, 0.4); Object.assign(PS, { thStep: 0, raceOn: 1, race: 0, memFade: 1 }); return tw('race', 1, 1.5, { ease: linear }); } },
  { n: '38b', name: 'all insert themselves first', run: () => tw('race', 2, 1.5, { ease: linear }) },
  { n: '38c', name: 'all store: one element left', run: () => tw('race', 3, 2.4, { ease: linear }) },
  // "This is a classic race condition...": nothing changes yet
  // (beat 39, "This is a classic race condition ...", went on 26 Dec: "remove this, it's redundant". Its number is not used again.)
  // "Aside -> the sticky with cloud thought appears. 'This is nothing new', here you might say"; "I need the thought to
  // be 'this is nothing new' not the whole card": the stage goes into the card on the left and keeps running; the stick
  // figure stands on the right with those words in a thought cloud over its head
  { n: '40', name: 'aside: this is nothing new', run: () => { Object.assign(PS, { you: 1, meOut: 1, me: 0, meA: 1 }); tw('aside', 1, 1.1); tw('me', 1, 0.44, { ease: linear, delay: 0.5 }); return tw('think', 1, 1.7, { ease: linear, delay: 0.65 }); } },
  // "the camera setup on the left turns into the castle flickering inside the aside". And, his mind changed about the
  // rest: "instead of walking through the code step by step, light the connection to memory in random order and make
  // the list inside the gpu memory flicker. like 1, 2, sometimes 3 objects (the order is going to be always ordered in
  // that flickering but which items are in there is random, make it look genuine)": flickerRun
  // "74->75 the sticky cloud reads 'this is a classic race condition'": the thought's words change at this press
  { n: '40b', name: 'why it flickers: a classic race condition', run: () => { loopStart('race'); PS.raceLoop = 1; tw('think2', 1, 1.3, { ease: linear, delay: 0.2 }); return tw('asCastle', 1, 1.3, { ease: linear }); } },
  // "Yea you're correct, but we fixed that and still had the flickering. how we fixed that?": nothing changes yet
  { n: '41', name: 'we fixed that', run: still },
  // "We basically added a lock around this process ... the pseudo code adds a different color thing around the code
  // beginPixelLock() and endPixelLock()": the aside closes, the race stops, memory is empty, and the two lines come in
  { n: '42', name: 'a lock around it', run: async () => {
    tw('think', 0, 0.3); tw('meA', 0, 0.4); tw('asCastle', 0, 1.0, { ease: linear }); tw('aside', 0, 1.0); await tw('runA', 0, 0.35);   // the card opening and the threads growing back: one motion, the same length
    Object.assign(PS, { raceLoop: 0, raceOn: 0, race: 0, lockOn: 1, lk0: 0, lk1: 0, lk2: 0, runA: 1 });
    return tw('lock', 1, 1.0, { delay: 0.4 }); } },
  // (beats 42b to 42d, the three going through the lock a press each, went on 24 Dec: "why am I seeing repeat of what
  // happens?" The walk is the one of beats 44 to 44i, a press a step. Their numbers are not used again.)
  // "This is where things get interesting and gpu specific...."; "add a lock and unlock icon in 79, and write: in theory
  // this should've fixed our flickering, because access to the list is limited to only 1 thread at a time"
  // "43 after the pixel interlocks are there I want the numbers and arrows to show up as well": once the icons are
  // there, a large 1, 2, 3 over the three cards and an arrow from each to the next, as on the Ordering card later
  // Then, 26 Dec: "the animation for above with the number should appear the same time as the locks": the numbers and
  // arrows come with the icons, not after them
  { n: '43', name: 'in theory, fixed: one thread at a time, in this order', run: () => { tw('lockIcons', 1, 0.8); return tw('ordN', 1, 1.2, { ease: linear }); } },
  // "blue would read ... (continue what we did before but make step navigatable)": through the lock, a press a step.
  // With yellow's card at the far right they go from the left: blue, pink, then yellow, into the middle
  { n: '44', name: 'blue would read', run: () => tw('lk0', 1, 1.4, { ease: linear }) },
  { n: '44b', name: 'insert', run: () => tw('lk0', 2, 1.5, { ease: linear }) },
  { n: '44c', name: 'write', run: () => tw('lk0', 3, 1.7, { ease: linear }) },
  { n: '44d', name: 'pink would read', run: () => tw('lk1', 1, 1.4, { ease: linear }) },
  { n: '44e', name: 'insert', run: () => tw('lk1', 2, 1.5, { ease: linear }) },
  { n: '44f', name: 'write', run: () => tw('lk1', 3, 1.7, { ease: linear }) },
  { n: '44g', name: 'yellow would read', run: () => tw('lk2', 1, 1.4, { ease: linear }) },
  { n: '44h', name: 'insert, in the middle', run: () => tw('lk2', 2, 1.5, { ease: linear }) },
  { n: '44i', name: 'write', run: () => tw('lk2', 3, 1.7, { ease: linear }) },
  // "but we still get the flickering. (aside, the sticky is thinking 'But why?!') and the threads this time are having
  // a lock and the memory is still flickering and the camera setup once again turns into the flickering castle"
  // 26 Dec: the thought is "But why does it still fail?", and the next two sentences ("This is where things start to
  // get interesting ... Earlier I admitted an animation was lying to you") are said here, "on the page with flickering"
  // Then, the same day: "I want to show the flickering and in a next navigation move that to an aside. it's first 'We
  // still get the flickering' (show the stuff) 'But Why?' *the aside, then a pause and then 'This is where things start
  // to get interesting, and more GPU specific'". So 45 shows it on the whole stage: the camera view turns into the
  // flickering castle and the list flickers in memory under the lock, the code traced in order; and 45b puts that
  // into the aside's card, with the sticky's thought
  { n: '45', name: 'but we still get the flickering', run: () => { PS.lockFlick = 1; loopStart('race'); return tw('asCastle', 1, 1.3, { ease: linear }); } },
  { n: '45b', name: 'aside: but why? This is where things get interesting', run: () => {
    Object.assign(PS, { you: 1, meOut: 1, me: 0, meA: 1, think: 0, think2: 0, why: 1 });
    tw('aside', 1, 1.1); tw('me', 1, 0.44, { ease: linear, delay: 0.5 }); return tw('think', 1, 1.5, { ease: linear, delay: 0.65 }); } },
  // "Well, this picture isn't the whole truth either" is said with 46. First (25 Dec) everything but the threads and
  // memory went here and those moved to the middle; then (26 Dec): "when the caches appear and everything I still
  // want the camera thing on the left just like 44. after 45", and "the animation is weird when zooming in on the
  // thread thing, it first zooms in fully and then moves a bit to left. it should be smooth and one motion". So the
  // aside closes onto the picture of 44, in one motion: the card opens and the threads grow back together. The race
  // stops, and the list is no longer picked out in memory until 49
  { n: '46', name: 'this picture is not the whole truth either', run: async () => {
    tw('think', 0, 0.3); tw('meA', 0, 0.4); tw('asCastle', 0, 1.1, { ease: linear }); tw('aside', 0, 1.1); tw('listA', 0, 0.5);
    await tw('runA', 0, 0.35); Object.assign(PS, { lockFlick: 0, lk0: 0, lk1: 0, lk2: 0, runA: 1 }); } },
  // 25 Dec, his own version of this part: "Earlier I admitted an animation was lying to you, well. this picture isn't
  // the whole truth either. when a bunch of threads and only ONE GPU memory is what they all talk to." The frames of
  // his first version stay with the same words: "a bunch of threads (highlight the three threads with a rect around
  // it or something) and the gpu memory (highlight the gpu memory)"
  // 26 Dec: "the dashes rect around the 2 parts only remain briefly when I'm speaking on them and moves to the point
  // I'm talking about next, there is 2 at the same time right now which is wrong": one frame, which goes from the
  // threads to memory at 47b and is gone at 48
  { n: '47', name: 'a bunch of threads', run: () => tw('hi', 1, 0.6) },
  { n: '47b', name: 'and only one GPU memory', run: () => tw('hiAt', 1, 0.9) },
  // "I[t] was never that simple. between the cores and the the memory sit caches": the floor plan he picked on the
  // bench, as he then changed it: "let's remove l2 cache, make pink and yellow have the same l1 cache. also you can
  // expand the grids in memory by a lot". A box round blue and its L1 cache, a box round pink and yellow and theirs,
  // memory under both with a row of cells from end to end ("make gpu memory single row it's ok")
  // 26 Dec: "91->92 is like a fade-in fade-out effect, but I want the stuff to morph into their position and caches
  // appearing": the cards and memory move to their places (memory widening into its long row), then the boxes, the
  // caches and the line to memory appear
  // Then: "show the caches as soon as I say (sit caches) not earlier". So it is two presses: at 48 ("It was never
  // that simple, because between the cores and the memory") the things move to their places and room opens between
  // them; at 48a ("sit caches") the boxes, the caches and the line to memory appear, and each cache glows (26 Dec:
  // "briefly highlighted glowing or something that shows they just came into the picture")
  { n: '48', name: 'it was never that simple: between the cores and the memory', run: () => { tw('hi', 0, 0.4); return tw('tier', 0.42, 1.3, { ease: easeOut, delay: 0.15 }); } },
  { n: '48a', name: 'sit caches', run: () => { PS.glow = 1; return tw('tier', 1, 1.25, { ease: linear }); } },
  // "where our list (highlight in gpu memory) doesn't only exist in gpu memory, but copies of it sit in caches (copies
  // into cache levels)"; "when you're copying to different cache levels make sure it has the full colors"
  { n: '49', name: 'our list, in GPU memory', run: () => { tw('glow', 0, 0.5); return tw('listA', 1, 0.7); } },   // "keep the l1 caches higlighted until end of 48": they stay lit until this press
  { n: '49b', name: 'copies of it sit in the caches', run: () => tw('copies', 1, 1.4, { ease: linear }) },
  // "let's see where things go wrong": the example starts from an empty list and caches with nothing in them, so the
  // colours and the copies go here
  { n: '50', name: 'where things go wrong', run: async () => { tw('copyA', 0, 0.6); await tw('full', 0, 0.6); Object.assign(PS, { exOn: 1, ex: 0 }); } },
  // the example, a press a step (exampleRun), in Erfan's telling of 26 Dec ("Blue goes first. It asks for the list
  // ..."); the two writes back to memory at its end are a press each. At "two versions of our list" he points to
  // them: "The one in blue's cache has blue in it. The one in memory is still empty (have animations for highlighting
  // the two when I point to them)": a press for the two together, then one each (51e2, 51e3), and then the sentence
  // goes on (51e4). What is pointed at gets a red dashed circle (thDraw): "I don't need glow effect I need a red
  // dashed circle or something when I'm talking about them"
  { n: '51', name: 'blue goes first: it asks for the list', run: () => tw('ex', 1, EX.dur[0], { ease: linear }) },
  { n: '51b', name: 'the list comes up from memory into blue\u2019s cache', run: () => tw('ex', 2, EX.dur[1], { ease: linear }) },
  { n: '51c', name: 'blue adds itself', run: () => tw('ex', 3, EX.dur[2], { ease: linear }) },
  { n: '51d', name: 'and writes the list back: it lands in the cache first', run: () => tw('ex', 4, EX.dur[3], { ease: linear }) },
  { n: '51e', name: 'two versions of our list', run: () => tw('both', 1, 0.7) },
  // Then: "instead of making a single highlight (because you go back from two highlight to one again), make the
  // thing I'm talking on in focus and grey the others out. similar to 63d": both circles stay from 51e; at 51e2 the
  // list in blue's cache is in focus and the rest steps back, at 51e3 the one in memory
  { n: '51e2', name: 'the one in blue\u2019s cache has blue in it', run: () => { tw('veil', 1, 0.45); return tw('focL0', 1, 0.45); } },
  { n: '51e3', name: 'the one in memory is still empty', run: () => { tw('focL0', 0, 0.45); return tw('focM', 1, 0.45); } },
  { n: '51e4', name: 'before the cache writes it down to memory, the next thread runs', run: () => { tw('veil', 0, 0.4); tw('focM', 0, 0.4); tw('both', 0, 0.4); return tw('ex', 5, EX.dur[4], { ease: linear }); } },
  { n: '51f', name: 'pink asks for the list: memory hands over the empty one', run: () => tw('ex', 6, EX.dur[5], { ease: linear }) },
  // pink's and yellow's writes are presses of their own, as blue's is (51g2, 51i2)
  { n: '51g', name: 'pink adds itself', run: () => tw('ex', 7, EX.dur[6], { ease: linear }) },
  { n: '51g2', name: 'pink writes the list back, and finishes', run: () => tw('ex', 8, EX.dur[7], { ease: linear }) },
  // "so they share a cache: highlight the shared cache and make it focused briefly": the rest loses its colour for a
  // moment and that cache stands out; then yellow's read
  // Then: "about yellow, we're talking about 'same unit' so highlight (dashed rect around the unit) for that beat": the
  // red dashed line goes round the unit first and stays for the beat; the cache's moment comes after it
  { n: '51h', name: 'yellow, in the same unit as pink: it finds pink\u2019s list in their cache', run: async () => { tw('smHi', 1, 0.5); tw('ex', 8.09, 0.35, { ease: linear });   // "Then yellow": it takes the lock at once, so it is the thread that stands out while its unit is pointed at
    await sleep(0.9); tw('veil', 1, 0.35); tw('focL1', 1, 0.35); await sleep(1.6); tw('veil', 0, 0.45); tw('focL1', 0, 0.45); return tw('ex', 9, EX.dur[8] * 0.91, { ease: linear }); } },
  { n: '51i', name: 'it adds itself', run: () => { tw('smHi', 0, 0.3); return tw('ex', 10, EX.dur[9], { ease: linear }); } },
  { n: '51i2', name: 'yellow writes the list back', run: () => tw('ex', 11, EX.dur[10], { ease: linear }) },
  { n: '51j', name: 'eventually the caches write back', run: () => tw('ex', 12, EX.dur[11], { ease: linear }) },
  { n: '51k', name: 'and the result, no matter what it is, is wrong', run: () => tw('ex', 13, EX.dur[12], { ease: linear }) },
  // (Beats 52 to 62 are gone: the replay in order, the first telling of the second scenario, "Incoherent reads and
  // writes", the fix, the CPU's and the GPU's views, the parked line about the CPU. Erfan, 26 Dec: "I writing new
  // directions after 51k. don't hold onto previous animations or even text". Their numbers are not used again.)
  // The second story (staleRun), a press a step, from where blue has stored into its cache; at "Pink's cache could
  // still hold a copy from earlier" that copy is pointed at. The words are Claude's suggested version as Erfan edited it (26 Dec); his edit has no marker at "Pink
  // gets the old list" or at "The other half is coherency": 63d and 65b stay presses, each being where something
  // changes
  { n: '63', name: 'even a faster write is not enough: back to where blue has stored', run: async () => {
    tw('runA', 0, 0.4); await tw('exFade', 0, 0.45); Object.assign(PS, { stOn: 1, st: 1, runA: 1 }); return tw('exFade', 1, 0.6); } },
  // "I need dashed circle highlights on places where i'm refering to. like pinks empty list in cache or when both blue
  // cache and memory is the same": once blue's write is in memory, the list in its cache and the one in memory are
  // circled; then pink's copy. "Pink gets the old empty list (highlight the empty in cache) instead of the more
  // updated one in memory (highlight the one in memory)": the circle stays on that copy while pink reads it, and
  // then goes to the list in memory
  { n: '63b', name: 'blue\u2019s write makes it all the way: memory has the latest list', run: async () => { await tw('st', 2, ST.dur[0], { ease: linear }); return tw('both', 1, 0.7); } },
  // Then, 26 Dec: "here next to the highlights write 'Most Recent' and the other 'Old Empty List' and don't rehighlight
  // but make the highlights focused (others greyed out) when I'm talking on them". So memory's circle stays from 63b
  // on (only the one round blue's cache goes at 63c), and pink's comes at 63c. At 63d the rest loses its colour and
  // pink's cache, with its circle and its name, is in focus while pink reads from it; at 63e the focus goes over to
  // the list in memory, with its name
  { n: '63c', name: 'pink\u2019s cache could still hold a copy from earlier, where the list is empty', run: () => { PS.hlM = 1; tw('both', 0, 0.4); return tw('hlC2', 1, 0.6); } },
  { n: '63d', name: 'pink gets the old empty list', run: () => { tw('veil', 1, 0.45, { delay: 0.7 }); tw('focL1', 1, 0.45, { delay: 0.7 }); tw('lab2', 1, 0.7, { ease: linear, delay: 0.8 }); return tw('st', 3, ST.dur[1], { ease: linear }); } },
  { n: '63e', name: 'instead of the more updated one in memory', run: () => { tw('focL1', 0, 0.45); tw('focM', 1, 0.45); return tw('labM', 1, 0.7, { ease: linear, delay: 0.15 }); } },
  // "What we want is the opposite of that, and it has a name: coherency. Coherency means every reader gets the latest
  // write. (here a static animation, with coherency written above, the threads inside working coherently and under
  // the title 'Every read gets the latest write')"; "in 64 as soon as coherency comes the camera setup should
  // probably go away"; "it becomes a card only when ordering comes, so the animation playing with coherent accesses
  // should be larger on screen so the viewer can see what coherency means". The wrong result goes, the camera view
  // goes, the picture comes to the middle of the stage, large, with the title written above it, and in it the
  // threads start over, working coherently, again and again (hub.js); then the line under the title
  // Then, 26 Dec: "The idea is the same though, a thread reading an outdated version of the list. (write and the cross
  // over with red cross and then morph into 'Coherency, the title' when I say coherency for the first time". So that
  // phrase is written where the title will stand (63f); a red cross goes over it at "the opposite of that" (64); and
  // at "coherency" (64a) it turns into the title, as the picture comes to the middle of the stage under it
  { n: '63f', name: 'the same idea: a thread reading an outdated version of the list', run: () => { tw('veil', 0, 0.4); tw('focM', 0, 0.4); return tw('idea', 1, 1.5, { ease: linear }); } },
  { n: '64', name: 'what we want is the opposite of that', run: () => tw('ideaX', 1, 0.7, { ease: linear }) },
  { n: '64a', name: 'and it has a name: coherency', run: async () => {
    tw('hlM', 0, 0.3); tw('hlC2', 0, 0.3); tw('veil', 0, 0.4); tw('focM', 0, 0.4); tw('lab2', 0, 0.3); tw('labM', 0, 0.3); tw('camA', 0, 0.5); tw('ruleA', 0, 0.5); tw('runA', 0, 0.4); const there = tw('big', 1, 1.2); PS.cohT = 1; tw('ideaM', 1, 1.1, { ease: linear, delay: 0.35 });
    await tw('exFade', 0, 0.45); loopStart('hub'); Object.assign(PS, { hubOn: 1, runA: 1 }); await tw('exFade', 1, 0.5); return there; } },
  // "64b highlight all three copies of the list when they are in sync": a red dashed circle round each of the three,
  // which answer, heavier for a moment, every time all three take a new value; they go when this becomes a card
  { n: '64b', name: 'every reader gets the latest write', run: () => { tw('sync', 1, 0.8, { delay: 0.5 }); return tw('cohD', 1, 1.3, { ease: linear }); } },
  // "So the lock was only half of the story. It gave us ordering: it decides whose turn it is (maybe some animation
  // here, focus on ordering coherency is out of focus temporarily and arrow from thread to thread, caches are not
  // shown). The other half is coherency.": now the picture, with its title and line, becomes a card, on the right,
  // and loses its colour for the moment; the Ordering card comes in from the left, with its numbers and arrows.
  // Then the Coherency card gets its colour back and is picked out
  { n: '65', name: 'the lock was only half of the story: ordering', run: () => { tw('sync', 0, 0.4); tw('dimC', 1, 0.6, { delay: 1.0 }); return tw('hub', 1, 1.7); } },
  { n: '65b', name: 'the other half is coherency', run: () => { tw('dimC', 0, 0.5); return tw('hubLit', 1, 0.6); } },
  // "So how do we get coherency?" (the aside, with the sticky)
  { n: '66', name: 'aside: so how do we get coherency?', run: () => {
    Object.assign(PS, { you: 1, meOut: 1, me: 0, meA: 1, think: 0, think2: 0, why: 2 });
    tw('aside', 1, 1.1); tw('me', 1, 0.44, { ease: linear, delay: 0.5 }); return tw('think', 1, 1.5, { ease: linear, delay: 0.65 }); } },
  // "It turns out you just have to ask for it ... In HLSL that is one keyword in front of your texture or buffer:
  // globallycoherent. In our case we were working with raw GPU pointers ... a little SPIR-V black magic": the aside
  // closes onto the two cards; then they step back behind the HLSL card, into which the keyword comes, and the
  // SPIR-V card with its operands (code.js)
  { n: '67', name: 'you just have to ask for it', run: () => { tw('think', 0, 0.3); tw('meA', 0, 0.4); return tw('aside', 0, 1.0); } },
  { n: '67b', name: 'in HLSL, one keyword in front of your texture or buffer', run: () => { tw('hubLit', 0, 0.5); tw('back', 1, 0.7); return tw('code1', 1, 0.7, { delay: 0.2 }); } },
  { n: '67c', name: 'globallycoherent', run: () => tw('coh', 1, 1.5, { ease: linear }) },
  { n: '68', name: 'raw GPU pointers: no declaration to put the keyword on', run: () => tw('code2', 1, 0.8) },
  { n: '68b', name: 'a little SPIR-V black magic: every load and store marked', run: () => tw('vmm', 1, 1.5, { ease: linear }) },
  // "Now we have both ordering, and coherency. the flickering is gone, and the castle finally holds still." (green
  // checkmark animation being checked next to the titles): the code goes, the cards step apart and the castle stands
  // between them, flickering; a check is drawn by each title, one after the other; "make the castle not flicker as
  // soon as the second checkmark hits and then start the camera to orbit it" (hub.js). One press: his text has one
  { n: '69', name: 'both ordering and coherency: the checks; the flickering is gone', run: async () => {
    tw('code1', 0, 0.45); tw('code2', 0, 0.45); tw('back', 0, 0.6); loopStart('race');
    tw('part', 1, 1.1, { delay: 0.2 }); tw('hubCastle', 1, 0.7, { delay: 0.8 });
    await tw('chk0', 1, 0.7, { ease: linear, delay: 1.5 }); await tw('chk1', 1, 0.7, { ease: linear }); PS.fixed = 1; loopStart('fixed'); } },
  // Details on both words (Erfan, 26 Dec). "Now coherency (zoom into coherency again) isn't just about caches inside
  // the gpu. it also matter when cpu and gpu are communicating data through PCIe. where cpu sometimes needs to 'flush'
  // data to the 'gpu' that's why apis like vulkan have explicit flush commands."
  // 70: the castle and the checks go, the Ordering card goes off to the left, and the Coherency picture is back in the
  // middle of the stage, large, under its title and line (as at 64b). 70b: it gets small and becomes one GPU, the CPU
  // comes in from the left with PCIe between them (units.js), and each has its view of the same data. 70c: the CPU
  // writes; the GPU's view is the old one. 70d: the write is flushed over. 70e: Vulkan's command for it (code.js).
  // His text has no words for the CPU's write: 70c is where the picture needs it.
  // The moves in and out of the two cards go at an even pace (a linear tween: the cards' layout eases each part of
  // them itself). Eased a second time, most of such a move went by in about half a second: "70e to 71 seems to quick
  // again, something is weird and different, doesn't look like other transitions timing".
  { n: '70', name: 'coherency is not only about the caches inside the GPU: into it again', run: async () => {
    tw('hubCastle', 0, 0.45); tw('chk0', 0, 0.4); tw('chk1', 0, 0.4); await tw('hub', 0, 1.6, { ease: linear }); PS.part = 0; } },
  // "transition to 70b is too fast": it was 1.6 s for all of it, eased, so most of it went by within a second. Now it
  // goes at an even pace, a step after the other: the picture gets small in its box (to 1.7 s), the box's own cores and
  // memory take over while the CPU comes (to 2.6 s), PCIe grows (to 2.8 s), and then the two views come (to 3.6 s)
  { n: '70b', name: 'one level up: the CPU and the GPU pass data to each other over PCIe', run: () => { tw('views', 1, 0.9, { delay: 2.7 }); return tw('unit', 1, 2.8, { ease: linear }); } },
  { n: '70c', name: 'the CPU writes something, and the GPU does not get to see it yet', run: () => tw('vw', 1, 0.9, { ease: linear }) },
  { n: '70d', name: 'not until the CPU flushes it across', run: () => tw('vw', 2, 1.5, { ease: linear }) },
  { n: '70e', name: 'that is why APIs like Vulkan have explicit flush commands', run: () => tw('code3', 1, 0.7) },
  // "71 to 71b felt sudden then i realized you didn't let me navigate going back to full picture and then zooming in
  // ordering myself": two presses. 71: back to the full picture as it was left at 69. The whole view, the CPU and the
  // GPU as they stand, gets small into the Coherency card and gives way there to that card's own picture (PS.unOut),
  // the Ordering card comes back, and between the two the castle stands again, steady, with the checks by the titles.
  // 71b: into the Ordering card: the castle and the checks go, the card grows to take the stage under its title and
  // line, and the Coherency card goes off to the right (hub.js).
  { n: '71', name: 'back to the full picture: the two cards, the castle between them', run: async () => {
    tw('code3', 0, 0.35); Object.assign(PS, { unOut: 1, part: 1 });
    tw('hubCastle', 1, 0.8, { delay: 1.2 }); tw('chk0', 1, 0.5, { ease: linear, delay: 1.3 }); tw('chk1', 1, 0.5, { ease: linear, delay: 1.5 });
    await tw('hub', 1, 1.9, { ease: linear }); Object.assign(PS, { unit: 0, views: 0, vw: 0, unOut: 0 }); } },
  { n: '71b', name: 'ordering is not only about a lock or taking turns: into the Ordering card', run: () => { tw('hubCastle', 0, 0.45); tw('chk0', 0, 0.4); tw('chk1', 0, 0.4); return tw('zo', 1, 1.7, { ease: linear }); } },
  // "sometimes it's about the order in which memory operations happen within a single thread (one thread zooms in and
  // morphs and changes code to this new thing)": the middle thread's card grows while the rest of the picture goes,
  // and its code gives way to his example (order.js). "We tend to think the memory operations happen in the order we
  // wrote them" (71d: they are numbered), "but that's not always the case, your compiler might generate things
  // differently" (71e: what runs, and the numbers crossing over in its order: 2, 4, 1, 3, 5)
  { n: '71c', name: 'within a single thread: one thread comes forward, and its code is the example', run: () => { PS.srcMorph = 1; tw('ordA', 0, 0.75); return tw('src', 1, 1.6, { ease: linear }); } },
  { n: '71d', name: 'we tend to think memory operations happen in the order we wrote them', run: () => tw('srcN', 1, 1.5, { ease: linear }) },
  { n: '71e', name: 'not always: the compiler might generate things differently (2, 4, 1, 3, 5)', run: async () => { await tw('asm', 1, 0.9); return tw('asmN', 1, 2.2, { ease: linear }); } },
  // "this behaviour is of particular interest in scenarios when we use atomic to communicate data (write somewhere
  // 'atomics to communicate data', like when traversing a BVH via a ring buffer or spatially hashing and caching the
  // radiance for path tracing (both should come in and we could see them next to each other with Ordering and atomics
  // to communicate data is written above them)": the words take the place of the line under "Ordering"; then the code
  // goes and the two animations come in side by side, a press each (atomics.js, g3.js)
  { n: '72', name: 'of particular interest when we use atomics to communicate data', run: () => tw('lineB', 1, 1.3, { ease: linear }) },
  // 26 Dec, later: "make it generic producer consumer ring buffer thing and on the right show the bvh traversal", with
  // the words "for example in a producer-consumer setup when some threads produce work for others to consume in a ring
  // buffer managed by atomics". His text has no words for the BVH: 72c is where it comes in
  { n: '72b', name: 'a producer-consumer setup: work for others to consume, in a ring buffer managed by atomics', run: () => { tw('opsA', 0, 0.45); g3Restart('ring'); return tw('g3a', 1, 0.9, { delay: 0.35 }); } },
  { n: '72c', name: 'the BVH traversal, on the right', run: () => { g3Restart('bvh'); return tw('g3b', 1, 0.9); } },
  // "(now aside) I feel like it deserves it's own video so I'll go into it in a later video": the stage goes into a
  // card, where both animations keep running, and the sticky thinks so
  { n: '73', name: 'aside: this deserves its own video', run: () => {
    Object.assign(PS, { you: 1, meOut: 1, me: 0, meA: 1, think: 0, think2: 0, why: 3 });
    tw('aside', 1, 1.1); tw('me', 1, 0.44, { ease: linear, delay: 0.5 }); return tw('think', 1, 1.5, { ease: linear, delay: 0.65 }); } },
  // The end (outro.js). "Before I end this video. I want to say I was surprised by all the lovely comments made on my
  // last video ... I need my prev video thumbnail and snippets of comments appearing while I'm speaking at the start":
  // the aside closes, everything goes, the thumbnail comes up, and comment cards come in round it one after the other,
  // six at each of the two presses. "but the main satisfaction came from unpacking something complex while sharing my
  // story and making it available so it's out there and visible to you all (visualization of my youtube thumbnail as
  // a thread and a lot of sticky figures next to it while I say available and visible)": the comments go and the
  // thumbnail becomes a thread (75); a copy of it goes out into memory at "available" (75b); the crowd comes at
  // "visible" (75c)
  { n: '74', name: 'before I end: the lovely comments on my last video', run: async () => {
    tw('think', 0, 0.3); tw('meA', 0, 0.4); tw('aside', 0, 0.8); await tw('outro', 1, 0.8, { delay: 0.2 }); tw('thumb', 1, 0.8); return tw('cm', 1, 4.2, { ease: linear, delay: 0.5 }); } },
  { n: '74b', name: 'it truly meant a lot: it felt really good', run: () => tw('cm', 2, 4.2, { ease: linear }) },
  { n: '75', name: 'the main satisfaction: unpacking something complex while sharing my story', run: () => { tw('cmA', 0, 0.5); return tw('thr', 1, 2.6, { ease: linear, delay: 0.2 }); } },
  { n: '75b', name: 'making it available for everyone to see', run: () => tw('avail', 1, 2.0, { ease: linear }) },
  { n: '75c', name: 'so it is out there and visible to you all', run: () => tw('vis', 1, 2.2, { ease: linear }) },
];

// ---- drawing ----
// What the last frame worked out, for the things that hang off the cards: where each card's memory is on the stage,
// and what its threads are doing to it.
// The castle, as the beats have it now: for LEGO.render.
function castleNow() {
  const mlab = PS.mlab > 0.5, yaw = CAM.yaw + Math.PI * PS.swing + 0.3 * Math.sin(TIME * 0.55) * PS.swing * (1 - PS.orbit);   // on the far side it sways, so it is never still
  return { mode: mlab ? 'racy' : PS.random > 0.5 ? 'random' : 'sorted', yaw, sortYaw: PS.frozen > 0.5 ? PS.frozenYaw : undefined, reveal: PS.reveal, lift: PS.lift, pixel: mlab ? PRES_LEGO.pixel : 1, k: PRES_LEGO.k, spin: PRES_LEGO.spin, opacity: PRES_LEGO.opacity };
}
// The castle: on the left in the opening, then (beat 9) the whole stage. It goes while the view is gone into the
// threads (PS.into). False if there is no castle to draw; the transparency picture is drawn instead then.
const openCastleA = () => PS.castleA * (1 - seg(PS.into, 0.1, 0.55));
function drawCastleCard(ctx) {
  if (LEGO.state !== 'ready') return false;
  if (!drawLego(ctx, lerpRect(LAY.oit, [0, 0, W, H], PS.zoom), { ...castleNow(), a: openCastleA(), behind: C.bg })) return LEGO.state === 'ready' ? true : false;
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
// Where there is no WebGPU: the transparency picture with its numbers, in the castle's place.
function drawOitCardOld(ctx) {
  const a = openCastleA(); if (a <= 0.003) return;
  const f = fitBox(OIT.w, OIT.h, LAY.oit);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(f.x, f.y); ctx.scale(f.s, f.s);
  drawOitLoop(ctx, TIME, PRES_OIT, OIT_ORDERS, { dim: 0 });
  ctx.restore();
}
// A few words over the castle (beats 22 to 24). Erfan, 26 Dec: "I would just add text in some places like: Wrong
// Order / Sort from front to back / Sort from front to back every frame"; then, for the last, "just 'sort from back
// to front'", which is what the second says, so that one stays through 24.
const CAPS = ['', 'Wrong order', 'Sort from back to front'];   // and at 24 the second stays: "change 'sort from back to front every frame' to just 'sort from back to front'"
function caption(i) { PS.cap = i; PS.capP = 0; tw('capA', 1, 0.3); return tw('capP', 1, 0.3 + CAPS[i].length * 0.03, { ease: linear }); }
function drawCaption(ctx) {
  const i = Math.round(PS.cap), a = clamp(PS.capA, 0, 1); if (!i || a <= 0.003) return;
  const [x, y, px] = LAY.cap;
  font(ctx, px, 600, SERIF); const w = ctx.measureText(CAPS[i]).width;
  rr(ctx, x - w / 2 - 26, y - px * 0.92, w + 52, px * 1.36, 16); ctx.fillStyle = hexA(C.bg, 0.74 * a); ctx.fill();   // a ground of its own: the castle's flags pass behind it
  writeText(ctx, CAPS[i], x, y, PS.capP, { px, weight: 600, family: SERIF, align: 'center', alpha: a });
}

// ---------- the opening's right side, and what stands beside its aside ----------
// Erfan, 26 Dec: "remove chained scan from cold open, instead do the ordering thing on the right and don't make it
// two cards." Read as: the Ordering card's picture (hub.js), the three threads over memory going through the lock one
// after the other, with their numbers and arrows; here on the bare stage beside the castle. To check with him.
// Gone into (6b): "zoom into aside and make the memory thing the threads are reading writing to a bit more generic",
// for "any algorithm on the GPU in which multiple threads are communicating through memory"; and then: "make 6b even
// more generic, no colors, just threads firing up with gpu memory". So the three threads with their code, their
// lock and their colours give way to a row of threads with no colour of their own over the same block of GPU memory.
// Again and again one of them fires up and stores something in a cell of memory; a little later another fires up
// and loads it from there. Which thread, which other and which cell come from the message's number, so it plays the
// same way every time.
const OPEN = {
  bullets: ['The ideas behind order-independent transparency', 'How to think about GPU memory, to write safe, correct GPU programs'],   // his two points, shortened to fit ("this is two bullet points in the aside")
  say: ['mental model of hardware', 'better programs'],   // "(mental model of hardware --> better programs as I speak arrow appears in the same aside)"
  // gone into: how many threads, a thread's size and the gap between two ("pack them closer"), the height of the
  // row's middle (in the threads picture's own coordinates), which of them the three cards' squares become; how
  // often a thread fires, how long a piece is on its way, how long it rests in memory before it is loaded
  n: 8, s: 76, gap: 18, y: 306, mine: [1, 4, 6], every: 0.55, fly: 0.5, wait: 0.5,
};
// g: how far it has come (PS.gen). "6->6b transition is weird": it is one motion now, together with the way in. The
// three cards go, and their three squares go on: they come together into a row, lose their colours and become
// plain threads; the other threads of the row come in round them, the word "Threads" is written beside the row
// ("write next to the threads 'Threads'"), and the pieces start to go between the threads and memory.
function openGeneric(ctx, t, g, a) {
  const M = TH.mem, K = TH.card, G = OPEN, w = G.n * G.s + (G.n - 1) * G.gap, x0 = K.cx - w / 2, X = (i) => x0 + i * (G.s + G.gap) + G.s / 2, foot = G.y + G.s / 2 + 8;
  const g0 = smooth(seg(g, 0, 0.3, linear)), mv = smooth(seg(g, 0.22, 0.72, linear)), come = seg(g, 0.55, 1, linear);   // g0: the cards gone (their squares stay where they are meanwhile, so nothing is seen twice); mv: those squares on their way into the row; come: the rest of the row, its name and the pieces
  const mx0 = M.x + (M.w - M.n * M.cw) / 2, my = M.y + M.h / 2 + 16, cell = (c) => [mx0 + (c + 0.5) * M.cw, my];
  const rnd = (k, s) => { const v = Math.sin(k * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  // the messages that are on their way now: number k starts at k * every. Its thread fires and stores (until t1), the
  // piece rests in its cell (until t2), the other thread loads it (until t3) and fires
  const fire = new Array(G.n).fill(0), lit = new Array(M.n).fill(0), dots = [], t1 = 0.12 + G.fly, t2 = t1 + G.wait, t3 = t2 + G.fly;
  for (let k = Math.max(0, Math.floor((t - t3 - 1.4) / G.every)); k * G.every <= t; k++) {
    const A = Math.floor(rnd(k, 1) * G.n), Bn = (A + 1 + Math.floor(rnd(k, 2) * (G.n - 1))) % G.n, c = Math.floor(rnd(k, 3) * M.n), u = t - k * G.every;
    fire[A] = Math.max(fire[A], seg(u, 0, 0.1) * (1 - seg(u, t1 - 0.15, t1 + 0.1)));
    fire[Bn] = Math.max(fire[Bn], seg(u, t3 - 0.18, t3) * (1 - seg(u, t3 + 0.3, t3 + 0.7)));
    lit[c] = Math.max(lit[c], seg(u, t1 - 0.04, t1) * (1 - 0.75 * seg(u, t3 - 0.1, t3 + 0.5)) * (1 - seg(u, t3 + 0.5, t3 + 1.4)));
    if (u > 0.12 && u < t1) dots.push({ from: [X(A), foot], to: cell(c), v: (u - 0.12) / G.fly });
    if (u > t2 && u < t3) dots.push({ from: cell(c), to: [X(Bn), foot], v: (u - t2) / G.fly });
  }
  ctx.save(); ctx.globalAlpha *= a;
  // GPU memory, as the threads picture draws it (it stays where it was as that picture goes)
  if (g0 > 0.003) {
    ctx.save(); ctx.globalAlpha *= g0;
    ctx.strokeStyle = C.line2; ctx.lineWidth = 5; ctx.lineCap = 'butt'; ctx.beginPath();
    for (let i = 0; i < 34; i++) { const px = M.x + 30 + i * ((M.w - 60) / 33); ctx.moveTo(px, M.y + M.h); ctx.lineTo(px, M.y + M.h + 16); }
    ctx.stroke();
    rr(ctx, M.x, M.y, M.w, M.h, 16); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.line2; ctx.stroke();
    wText(ctx, 'GPU memory', mx0, M.y + 34, { px: 22, family: MONO, color: C.muted });
    for (let c = 0; c < M.n; c++) drawCell(ctx, cell(c)[0], my, M.cw, M.ch, { a: 0.55 });
    ctx.restore();
  }
  ctx.lineCap = 'round';
  for (let c = 0; c < M.n; c++) if (lit[c] * come > 0.003) { const [x, y] = cell(c); rr(ctx, x - M.cw / 2 + 9, y - M.ch / 2 + 11, M.cw - 18, M.ch - 22, 9); ctx.fillStyle = hexA(C.fg, 0.82 * lit[c] * come); ctx.fill(); }   // a cell that holds something: lit, without a colour
  // the threads: a square with its three lines, lit while it fires. Three of them are the cards' squares, come over
  writeText(ctx, 'Threads', x0 - 26, G.y + 8, come, { px: 24, family: MONO, color: C.muted, align: 'right' });
  for (let i = 0; i < G.n; i++) {
    const m = G.mine.indexOf(i), f = fire[i] * come, plain = hexRgb(C.paper).map((v, n) => lerp(v, hexRgb(C.fg)[n], 0.08 + 0.74 * f)), on = Math.floor(t * (1.5 + rnd(i, 7)) + 3 * rnd(i, 8)) % 3;
    let x = X(i), y = G.y, s = G.s * (1 + 0.07 * f), fill = rgba(plain), edge = mixHex(C.muted, C.fg, f), al = 1;
    if (m >= 0) {   // from its card's square: its place, its size, its colour
      const col = hexRgb(OIT.cols[TQ.cols[TH.band[TH_ORDER[m]]]]), tint = 1 - seg(g, 0.3, 0.7);
      x = lerp(K.cx + (m - 1) * (K.w + K.gap), x, mv); y = lerp(K.top + 58, y, mv); s = lerp(64, s, mv); al = seg(g, 0, 0.1);
      fill = rgba(mixRgb(plain, col, tint)); edge = rgba(mixRgb(hexRgb(C.muted).map((v, n) => lerp(v, hexRgb(C.fg)[n], f)), col, tint));
    } else { const pop = backOut(seg(come, 0.04 * i, 0.04 * i + 0.55, linear)); s *= pop; al = clamp(pop, 0, 1); }
    if (al <= 0.003 || s <= 0.5) continue;
    ctx.save(); ctx.globalAlpha *= al;
    rr(ctx, x - s / 2, y - s / 2, s, s, s * 0.19); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = edge; ctx.stroke();
    const k = s / G.s, ba = m >= 0 ? come : 1;
    for (let n = 0; n < 3 && ba > 0.003; n++) { rr(ctx, x - 20 * k, y + (n - 1) * 17 * k - 3.5 * k, 40 * k, 7 * k, 3.5 * k); ctx.fillStyle = mixHex(C.fg2, C.bg, f, (n === on ? 0.9 : 0.4) * ba); ctx.fill(); }
    ctx.restore();
  }
  for (const d of dots) {   // a piece on its way, along a faint line of its own
    const mid = Math.sin(Math.PI * clamp(d.v, 0, 1)) * come;
    ctx.strokeStyle = hexA(C.fg, 0.2 * mid); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d.from[0], d.from[1]); ctx.lineTo(d.to[0], d.to[1]); ctx.stroke();
    for (let n = 0; n < 3; n++) { const w2 = smooth(clamp(d.v - n * 0.07, 0, 1)); ctx.beginPath(); ctx.arc(lerp(d.from[0], d.to[0], w2), lerp(d.from[1], d.to[1], w2), 11 - 3 * n, 0, TAU); ctx.fillStyle = hexA(C.fg, (1 - n * 0.3) * Math.min(1, 8 * d.v, 8 * (1 - d.v)) * come); ctx.fill(); }
  }
  ctx.restore();
}
function drawOpenThreads(ctx, a) {
  if (a <= 0.003) return;
  const O = LAY.ord, K = TH.card, t = TIME, g = clamp(PS.gen, 0, 1), g0 = smooth(seg(g, 0, 0.3, linear));
  const tx = O.x - O.k * HUB.ordBox[0], ty = O.top - O.k * HUB.ordBox[1];
  ctx.save(); ctx.translate(tx, ty); ctx.scale(O.k, O.k);
  if (g0 < 0.997) thDraw(ctx, { a: a * (1 - g0), in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run: ordLoopRun(t), low: 1, side: 1, time: t, rule: false, listA: 1 });
  if (g > 0.003) openGeneric(ctx, t, g, a);
  ctx.restore();
  // the numbers 1, 2, 3 over the threads and the arrows between them, as on the Ordering card
  if (g0 < 0.997) {
    const { u, a: la } = hubTurns(t), xs = [0, 1, 2].map((n) => tx + O.k * (K.cx + (n - 1) * (K.w + K.gap)));
    thOrderMarks(ctx, xs, O.by, O.r, [0, 1, 2].map((n) => seg(u(n), 0, 0.05) * (1 - seg(u(n), 0.95, 1)) * la), [0, 1].map((n) => seg(Math.max(u(n) - 0.9, u(n + 1) * 0.4) / 0.14, 0, 1, linear) * la), [1, 1, 1, 1, 1], a * (1 - g0));
  }
}
// Beside the opening's aside: the two bullet points (3b, 3c). And over its card, on one line: "mental model of
// hardware", an arrow, "better programs" (8b, 8c): "mental model arrow to better programs should be left to right".
function drawOpeningWords(ctx, a) {
  if (a <= 0.003) return;
  const [bx, by, px, lh, bw] = LAY.bullets, ba = clamp(PS.bulA, 0, 1) * a;
  if (ba > 0.003) {
    let y = by;
    [PS.b1, PS.b2].forEach((p, n) => {
      font(ctx, px, 500, SANS); const lines = wrapText(ctx, OPEN.bullets[n], bw - 44), total = lines.join(' ').length; let done = 0;
      if (p > 0.003) { ctx.beginPath(); ctx.arc(bx + 10, y, 7, 0, TAU); ctx.fillStyle = hexA(C.accent, ba * seg(p, 0, 0.12)); ctx.fill(); }
      lines.forEach((line, k) => { writeText(ctx, line, bx + 44, y + k * lh + px * 0.35, clamp((p * total - done) / line.length, 0, 1), { px, family: SANS, color: C.fg, alpha: ba }); done += line.length + 1; });
      y += lines.length * lh + 30;
    });
  }
  const [sx, sy, spx] = LAY.say, sa = clamp(PS.sayA, 0, 1) * a, ar = clamp(PS.sayArrow, 0, 1);
  if (sa <= 0.003) return;
  font(ctx, spx, 600, SERIF);
  const w1 = ctx.measureText(OPEN.say[0]).width, w2 = ctx.measureText(OPEN.say[1]).width, gap = 34, len = 104, x0 = sx - (w1 + w2 + len + 2 * gap) / 2, ax = x0 + w1 + gap, ay = sy - spx * 0.3;
  writeText(ctx, OPEN.say[0], x0, sy, PS.say1, { px: spx, weight: 600, family: SERIF, alpha: sa });
  if (ar > 0.003) {
    const x1 = lerp(ax, ax + len, smooth(ar)), hd = 16 * seg(ar, 0.5, 1);
    ctx.save(); ctx.strokeStyle = hexA(C.accent, sa); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(x1, ay); if (hd > 0.5) { ctx.moveTo(x1 - hd, ay - hd); ctx.lineTo(x1, ay); ctx.lineTo(x1 - hd, ay + hd); } ctx.stroke(); ctx.restore();
  }
  writeText(ctx, OPEN.say[1], ax + len + gap, sy, PS.say2, { px: spx, weight: 600, family: SERIF, alpha: sa });
}
// "A thread reading an outdated version of the list": written where the title "Coherency" will stand, crossed out
// with two red strokes, and then gone, smaller, as that title comes in its place (the title's part of this is
// hubFront's: it is as present as PS.ideaM says).
const IDEA = { text: 'A thread reading an outdated version of the list', px: 42 };
function drawIdea(ctx) {
  const p = clamp(PS.idea, 0, 1), m = clamp(PS.ideaM, 0, 1); if (p <= 0.003 || m >= 0.997) return;
  const { text, px } = IDEA, y = HUB.head[0], k = lerp(1, 0.7, smooth(m)), x = clamp(PS.ideaX, 0, 1);
  font(ctx, px, 600, SERIF); const w = ctx.measureText(text).width;
  ctx.save(); ctx.translate(W / 2, y - px * 0.3); ctx.scale(k, k); ctx.translate(-W / 2, -(y - px * 0.3)); ctx.globalAlpha *= 1 - seg(m, 0, 0.55);
  writeText(ctx, text, W / 2, y, p, { px, weight: 600, family: SERIF, align: 'center' });
  if (x > 0.003) {
    const x0 = W / 2 - w / 2 - 16, x1 = W / 2 + w / 2 + 16, y0 = y - px * 0.84, y1 = y + px * 0.24, a1 = smooth(seg(x, 0, 0.5, linear)), a2 = smooth(seg(x, 0.5, 1, linear));
    ctx.strokeStyle = TH.ring; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, a1), lerp(y0, y1, a1));
    if (a2 > 0) { ctx.moveTo(x0, y1); ctx.lineTo(lerp(x0, x1, a2), lerp(y1, y0, a2)); }
    ctx.stroke();
  }
  ctx.restore();
}
// The three quads, as the beats have them now: for tqDraw.
// Beat 35: what beats 30 to 34 did, by itself and quicker, again and again. A turn starts and ends on the final image:
// it goes and the empty lists come; blue, yellow, pink go in, each the same way (no picking out of groups here); the lists blend into the image; it stays a while.
const GIF_T = 10.0;
function listsGif(t) {
  const u = t % GIF_T, s = (a, b, ease) => seg(u, a, b, ease);
  if (u < 0.5) { const a = 1 - s(0, 0.45); return { lists: a, quadA: [a, a, a], ins: { blue: 1, yellowShow: 1, yellowL: 1, yellowR: 1, pink: 1 }, focus: [0, 0], blend: 1, pre: 0 }; }
  const yellow = s(2.6, 3.8, linear);
  return { lists: s(0.55, 1.1), quadA: [s(3.9, 4.3), s(2.6, 3.0), s(1.3, 1.7)], blend: s(5.5, 7.5, linear), focus: [0, 0], pre: 0,
    ins: { blue: s(1.3, 2.5, linear), yellowShow: yellow, yellowL: yellow, yellowR: yellow, pink: s(3.9, 5.1, linear) } };
}
// A turn of the mixed insert: the lists go, come back empty, and fill. "The loop should go to next iteration much
// faster, doesn't need to wait for pixels to settle in the array locations": the lists go while the last entries are
// still on their way (the fill is MIX_END of the way through then).
const MIX_END = 0.8, MIX_T = 0.55 + MIX_END * 3.55;
// What the three picked threads are doing on their cards. Bands: 0 blue, 1 yellow, 2 pink, which at this pixel is also
// the order they belong in. Their cards stand blue, pink, yellow (TH.slot), and where they go one after another it is in
// that order (TH_ORDER): yellow comes last and goes into the middle of the list. For each: how far it is (0 to 3: read,
// inserted, stored), what it read, what memory holds, how present its card is. A store has landed in memory from 2.9 on.
const TH_ORDER = [0, 2, 1];
// The race as it looks from outside (in the asides): frame after frame the three threads get to the list in a random
// order; each goes through its three lines at its own pace ("the code will also get traced and highlighted for each
// thread in a random fashion"), lights its line to memory when it loads and when its store lands, and the list flickers:
// one entry, two, sometimes all three, always in order. It is a real race played fast: a thread reads at some moment
// before its store, and its store puts what it read, with itself in its place, over whatever is there. With the lock
// (locked) they go strictly one after another, and it still goes wrong: what a thread reads is not always what the
// one before it stored.
const FLICK_STEP = { lock: 0.09, line: 0.11 };   // under the lock: how long a thread is at each of the lock's two lines, and at each of its three
function flickerRun(locked) {
  const rnd = (k, i) => { const v = Math.sin(k * 127.1 + i * 311.7 + (locked ? 91.3 : 5.3)) * 43758.5453; return v - Math.floor(v); };
  const stores = [], runs = [[], [], []], turns = []; let t = 0;   // runs: for each thread, when it reads and when its store lands, frame after frame; turns: under the lock, when each takes it
  for (let k = 0; k < 64; k++) {
    let T = 0.56 + 0.38 * rnd(k, 0); const order = [0, 1, 2].sort((a, b) => rnd(k, 1 + a) - rnd(k, 1 + b));
    if (locked) {   // "code will be traced but in order, first the blue one then the pink then the yellow and then all the way back": from the left, each takes the lock, goes down its three lines, lets go
      const hist = [[]]; let at = 0.06;   // hist: memory at this frame's start, and after each of its stores
      TH_ORDER.forEach((b, i) => {
        const r = rnd(k, 7 + b), read = i === 0 || r < 0.5 ? hist[i] : r < 0.8 ? hist[i - 1] : hist[0], mem = [...read, b].sort((x, y) => x - y);
        const begins = at, reads = begins + FLICK_STEP.lock, lands = reads + 3 * FLICK_STEP.line, ends = lands + FLICK_STEP.lock;
        hist.push(mem); stores.push({ at: t + lands, b, mem }); runs[b].push([t + reads, t + lands, t + begins, t + ends]); turns.push({ at: t + begins, b }); at = ends + 0.02;
      });
      T = at + 0.1;
    } else {
      const cuts = [rnd(k, 4), rnd(k, 5), rnd(k, 6)].sort((a, b) => a - b).map((u, i) => T * (0.1 + 0.6 * u) + i * 0.05), ev = [];
      order.forEach((b, i) => { const reads = cuts[i] * rnd(k, 7 + b); ev.push([reads, b, 0], [cuts[i], b, 1]); runs[b].push([t + reads, t + cuts[i]]); });   // its read, somewhere before its store
      ev.sort((x, y) => x[0] - y[0] || x[2] - y[2]);
      let mem = []; const snap = [[], [], []];
      for (const [when, b, lands] of ev) { if (!lands) snap[b] = mem; else { mem = [...snap[b], b].sort((x, y) => x - y); stores.push({ at: t + when, b, mem }); } }
    }
    t += T;
  }
  return { stores, runs, turns, total: t, decay: locked ? 0.2 : 0.3 };
}
const FLICK = [flickerRun(false), flickerRun(true)];
// what memory holds now, how lit each thread's line to it is, the line of code each thread is at (-1: none), and,
// under the lock, which of the lock's two lines it is at ('b', 'e') and whether it holds the lock; `first` is what
// is there until the first store lands
function flickerNow(F, first) {
  const raw = loopT('race'), tt = raw % F.total, link = [0, 0, 0], trace = [-1, -1, -1], lockLine = [null, null, null], hold = [0, 0, 0]; let cur = null;
  for (const st of F.stores) { if (st.at > tt) break; cur = st; const d = tt - st.at; if (d < F.decay) link[st.b] = Math.max(link[st.b], 1 - d / F.decay); }
  F.runs.forEach((list, b) => {
    for (const [reads, lands, begins, ends] of list) {
      if ((begins ?? reads) > tt) break;
      if (tt >= reads && tt < lands) trace[b] = Math.min(2, Math.floor((3 * (tt - reads)) / Math.max(1e-6, lands - reads)));
      if (begins != null && tt < ends) { hold[b] = clamp(Math.min(tt - begins, ends - tt) / 0.05, 0, 1); if (tt < reads) lockLine[b] = 'b'; else if (tt >= lands) lockLine[b] = 'e'; }   // holding the lock: in and out over a moment, so the cards do not flash
      const d = tt - reads; if (d >= 0 && d < 0.18) link[b] = Math.max(link[b], 0.55 * (1 - d / 0.18));
    }
  });
  // whose turn it is under the lock: theirs until the next one takes it, also where the loop starts over (Erfan, of
  // beat 45: "a slight bug when all of the threads are enabled for a split second when looping back to enabling first
  // thread"; the cards were lit by who held the lock, and between two turns nobody does)
  const turn = [0, 0, 0], last = F.turns[F.turns.length - 1]; let now = null, before = null;
  for (const tn of F.turns) { if (tn.at > tt) break; before = now; now = tn; }
  if (raw >= F.total) { if (!now) now = last; else if (!before) before = last; }
  if (now) { const w = now.at > tt ? 1 : smooth(clamp((tt - now.at) / 0.08, 0, 1)); turn[now.b] = w; if (before && before.b !== now.b) turn[before.b] = Math.max(turn[before.b], 1 - w); }
  return { mem: cur ? cur.mem : raw < F.total ? first : F.stores[F.stores.length - 1].mem, link, trace, lockLine, hold, turn, flash: Math.max(...link) };
}
// Through the lock, one at a time, from the left: each reads what the ones before it stored. steps: how far the first,
// the second and the third to go are (0 to 3). o: what else the cards should know (lock, icons, style, ...).
function lockRun(steps, o = {}) {
  const prog = [0, 0, 0], snap = [[], [], []]; let full = [], mem = [];
  TH_ORDER.forEach((b, i) => { prog[b] = steps[i]; snap[b] = full; full = [...full, b].sort((x, y) => x - y); if (steps[i] >= 2.9) mem = full; });
  const inside = prog.map((p) => seg(p, 0, 0.12) * (1 - seg(p, 2.88, 3))), any = Math.max(...inside);   // while one is inside, the other two step back
  return { prog, snap, mem, dim: inside.map((v) => 1 - 0.55 * (any - v)), inside, lock: 1, ...o };
}
// The example of beats 51 to 51j (Erfan, 25 Dec): in order, through the lock, and still wrong. "blue reads the list,
// the list is brought into cache, it inserts the color blue in the list, and writes it back to the cache, but before
// the write has a chance to make it all the way back to memory, the next thread runs, reads the stale value, inserts
// pink and finishes, here yellow shares the same cache as pink so it reads the list, inserts yellow, and what you end
// up with is a list with only yellow and pink." e: how far it is, a press a step (0 to 11); fade: for the loop, the
// end state going before a fresh start. Bands: 0 blue, 1 yellow, 2 pink; caches: 0 blue's, 1 pink and yellow's.
// Blue's write stays in its cache until the last step: it was first drawn creeping towards memory from the moment
// the next thread ran, and Erfan did not want that ("I don't like the slow movement to the gpu of the blue list").
const EX = { pend: 'dots', dur: [0.9, 2.3, 1.5, 1.7, 2.6, 2.2, 1.5, 1.7, 1.6, 1.5, 1.7, 1.7, 1.8], loop: { speed: 1.2, out: 0.7, hold: 2.6, lead: 1.7, each: 0.5 } };   // loop: again and again; lead: the numbers come on first, `each` seconds a thread
EX.own = EX.pend;   // the page's own way of marking the write that is not in memory yet (the bench can put another into the video: the HUD then names it)
EX.at = EX.dur.reduce((list, d) => [...list, list[list.length - 1] + d], [0]);   // when each step starts, in seconds, played straight through
const exAt = (t) => { const k = EX.dur.findIndex((d, i) => t < EX.at[i + 1]); return k < 0 ? EX.dur.length : k + (t - EX.at[k]) / EX.dur[k]; };
// pend: how the write that is not in memory yet is shown, from where the telling gets to it (51e4: "before the cache
// gets around to writing its version down to memory") until that write sets off. Erfan, 26 Dec: "I don't know what's
// wrong but feels off and not that understandable. like when the write isn't making it all the way back to gpu memory
// ... I may need to show something regarding this". Of four ways on the bench he liked "the spinning and the dot
// thing"; of six, then: "I like the dot dot dot but closer to the cache maybe on the vertical line and more dots".
// So: 'dots' (five dots down the upright line out of blue's cache, lighting one after the other; the video's), and
// 'trail' (they go on round the corner into the lane), side by side on the bench (ways-pend.js). The ways that went
// (a "not equal", a "stale" tag, a spinner, the write waiting behind a bar, a ring, marks on the list's corner) are
// in the repository's history.
// The steps (e: 0 to 13): 0, blue takes the lock and asks for the list; 1, the list comes up from memory into blue's
// cache and on to blue; 2, blue adds itself; 3, blue stores, into its cache; 4, that write is marked as not in memory
// yet, and pink takes the lock; 5, pink reads, out of memory by its cache; 6, pink adds itself; 7, pink stores; 8,
// yellow reads, out of the cache it shares with pink; 9, yellow adds itself; 10, yellow stores; 11, blue's write goes
// to memory; 12, the other cache's lands over it. Each thread is the same three presses, read, insert, store ("51g
// skips a step where pink writes. navigation doesn't feel like the blue one, same for yellow"). No dot runs ahead of
// a read to ask for the list ("51 has a weird request first to memory before it moves to cache, I need that
// removed"): at step 0 the load line and the list in memory light up.
function exampleRun(e, fade = 1, pend = EX.pend) {
  const st = (k) => clamp(e - k, 0, 1), fl = (at, up = 0.05, down = 0.45) => seg(e, at - up, at) * (1 - seg(e, at, at + down));
  const prog = [st(1) + st(2) + st(3), seg(st(8), 0.1, 1, linear) + st(9) + st(10), seg(st(5), 0.05, 1, linear) + st(6) + st(7)];   // how far each is on its card (blue, yellow, pink; 0 to 3: read, inserted, stored)
  const snap = [[], [2], []], hit = [false, true, false];   // what each read (yellow: pink's list, out of the cache they share), and whether its cache had the list
  const inside = [seg(e, 0, 0.15) * (1 - seg(e, 3.88, 4)), seg(e, 8, 8.1) * (1 - seg(e, 10.9, 10.98)), seg(e, 4.62, 4.9) * (1 - seg(e, 7.9, 7.98))];   // pink takes the lock in the later part of its press: first what blue's store left behind is looked at
  const released = [seg(e, 3.88, 4), seg(e, 10.9, 10.98), seg(e, 7.9, 7.98)].map((v) => v * fade);
  // "make sure the threads running is in highlight and others are faded out": the thread that is running, or was the
  // last to, stands out, and it does until the next one runs; at the end, while the caches write back, none does
  const on = [seg(e, 0, 0.15) * (1 - seg(e, 4.62, 4.9)), seg(e, 8, 8.1) * (1 - seg(e, 11, 11.12)), seg(e, 4.62, 4.9) * (1 - seg(e, 8, 8.1))], some = seg(e, 0, 0.15);
  const lineOf = (p) => (p > 0.003 && p < 3 ? clamp(Math.ceil(p) - 1, 0, 2) : -1), asking = [e > 0.1 && e <= 1, e > 8.04 && e < 8.1, e > 5 && e < 5.05];   // at its first line before its read has brought anything
  const trace = prog.map((p, b) => (asking[b] ? 0 : lineOf(p))), lockLine = [null, null, e > 4.62 && e <= 5 ? 'b' : null];   // "the next thread runs": pink is at the lock's first line
  // what each cache holds: nothing, then the list as its thread read it, then what was stored into it
  const l1 = [prog[0] < 0.5 ? null : prog[0] < 2.9 ? [] : [0], prog[2] < 0.5 ? null : prog[2] < 2.9 ? [] : prog[1] < 2.9 ? [2] : [1, 2]];
  const l1A = [seg(prog[0], 0.46, 0.54), seg(prog[2], 0.46, 0.54)];
  // the writes go back to memory only at the end, at the pace of everything else, a press each ("105 has two parts
  // when two l1 caches make [it] to memory, I want them to be navigatable individually"): blue's out of its cache,
  // then the other cache's, over it
  const wb = [];
  if (e > 11.05 && e < 11.75) wb.push({ k: 0, list: [0], u: smooth(seg(e, 11.05, 11.75, linear)), a: seg(e, 11.05, 11.12) });
  if (e > 12.05 && e < 12.75) wb.push({ k: 1, list: [1, 2], u: smooth(seg(e, 12.05, 12.75, linear)), a: seg(e, 12.05, 12.12) });
  const mem = e < 11.75 ? [] : e < 12.75 ? [0] : [1, 2];
  const memLit = Math.max(seg(e, 0.4, 0.7) * (1 - seg(e, 1.1, 1.5)), fl(5.06, 0.04, 0.5), fl(11.75, 0.04, 0.9), fl(12.75, 0.04, 0.9));   // asked for; read again; written to, twice
  const l1Lit = [Math.max(fl(1.5), fl(3.9)), Math.max(fl(5.53), fl(7.9), seg(e, 8.06, 8.1) * (1 - seg(e, 8.25, 8.6)), fl(10.9))];
  // the write that is not in memory yet: its dots are there until that write sets off
  const pd = pend ? { kind: pend, a: seg(e, 4.05, 4.3) * (1 - seg(e, 11, 11.05)) * fade } : null;
  const sm = [0, 0];   // (the box the two are in lit up here; now the shared cache itself is focused on, at the press: beat 51h)
  return { prog, snap, mem: [], dim: on.map((v) => 1 - 0.55 * (some - v)), inside, released, lockLine, trace, lock: PS.lock, icons: PS.lockIcons, a: PS.runA,
    ex: { mem, memLit: memLit * fade, l1, l1A, l1Lit: l1Lit.map((v) => v * fade), hit, req: [], wb, pend: pd, sm, a: fade } };
}
// The second story (beats 63 to 63e), a press a step (e: 1 to 3). It starts where blue has stored: its list is in its
// cache already ("63b should start with the blue list already in cache"), the other cache holds a copy from earlier,
// which is empty, and memory is empty. 1 to 2, blue's write is in memory too, at once ("63b the blue write immediately
// affects memory instead of moving slowly to it"); 2 to 3, pink's read stops at its own cache and takes the old list.
// It ends there: "Pink gets the old empty list ... instead of the more updated one in memory. (remove the rest of the
// explanation it's too much words. about pink)"; what pink went on to do with that list is not shown any more.
const ST = { dur: [1.0, 2.0] };   // 63b, 63d
function staleRun(e, fade = 1) {
  const st = (k) => clamp(e - k, 0, 1), v = st(2);
  const prog = [0, 0, seg(v, 0.12, 1, linear)], snap = [[], [], []], hit = [true, false, true];
  const inside = [0, 0, seg(v, 0, 0.1)], released = [fade, 0, 0];   // blue has been through the lock already
  const on = [1 - seg(v, 0, 0.1), 0, seg(v, 0, 0.1)];   // blue, whose write this is about, stands out until pink runs
  const trace = prog.map((p, b) => (b === 2 && v > 0.06 && v <= 0.12 ? 0 : p > 0.003 && p < 3 ? clamp(Math.ceil(p) - 1, 0, 2) : -1));
  const tB = 1.35, mem = e >= tB ? [0] : [];   // when blue's write is in memory
  const memLit = seg(e, tB - 0.02, tB) * (1 - 0.55 * seg(e, tB + 0.1, tB + 0.5));   // memory has it: valid and updated
  const l1Lit = [seg(e, tB - 0.02, tB) * (1 - seg(e, tB, tB + 0.45)), seg(e, 2.1, 2.12) * (1 - 0.5 * seg(e, 2.4, 3))];   // blue's cache, as its write goes through; pink's cache, what it reads from
  return { prog, snap, mem: [], dim: on.map((x) => 1 - 0.55 * (1 - x)), inside, released, lockLine: [null, null, null], trace, lock: PS.lock, icons: PS.lockIcons, a: PS.runA,
    ex: { mem, memLit: memLit * fade, l1: [[0], []], l1A: [1, 1], l1Lit: l1Lit.map((x) => x * fade), hit, req: [], wb: [], a: fade } };
}
function exampleNow() {
  const order = (b) => TH_ORDER.indexOf(b); let R;
  if (PS.hubOn > 0.5) R = cohLoopRun(loopT('hub') - PS.heldC, PS.exFade);   // the threads working coherently, again and again; held still while out of focus
  else if (PS.stOn > 0.5) R = staleRun(PS.st, PS.exFade);
  else if (PS.exLoop > 0.5) {
    const { speed, out, hold, lead, each } = EX.loop, D = EX.at[EX.dur.length] / speed, tt = loopT('ex');
    if (tt < lead) {   // "when I say run in order, show numbers and highlight the threads one at a time"
      R = exampleRun(0, PS.exFade); const w = [0, 1, 2].map((b) => seg(tt, order(b) * each - 0.08, order(b) * each + 0.08) * (1 - seg(tt, (order(b) + 1) * each - 0.08, (order(b) + 1) * each + 0.08))), any = Math.max(...w);
      R.dim = w.map((x) => 1 - 0.55 * (any - x));
    } else { const t = (tt - lead) % (D + hold + out); R = t < D + hold ? exampleRun(exAt(t * speed), PS.exFade) : exampleRun(EX.dur.length, PS.exFade * (1 - seg(t - D - hold, 0, out * 0.8))); }
    R.nums = [0, 1, 2].map((b) => seg(tt, order(b) * each, order(b) * each + 0.3, linear));
  } else R = exampleRun(PS.ex, PS.exFade);
  if (!R.nums && PS.nums > 0.5) R.nums = [1, 1, 1];
  return R;
}
// The numbers and arrows over the three cards, from beat 43: how far they have come in (PS.ordN: badge, arrow, badge,
// arrow, badge), whose turn it is, and which arrows the turn has gone along: by the walk of beats 44 to 44i, a press a
// step, or by the lock's loop in the aside of beat 45.
function threadMarks() {
  const v = clamp(PS.ordN, 0, 1); if (v <= 0.003) return null;
  const show = [seg(v, 0, 0.2), seg(v, 0.16, 0.45), seg(v, 0.4, 0.6), seg(v, 0.56, 0.85), seg(v, 0.8, 1)];
  if (PS.lockFlick > 0.5) { const f = flickerNow(FLICK[1], [0, 1, 2]), on = TH_ORDER.map((b) => f.turn[b]); return { show, on, pass: [clamp(on[1] + on[2], 0, 1), on[2]] }; }
  const lk = [PS.lk0, PS.lk1, PS.lk2];
  return { show, on: lk.map((x) => seg(x, 0, 0.12) * (1 - seg(x, 2.88, 3))), pass: [clamp(lk[1] / 0.4, 0, 1), clamp(lk[2] / 0.4, 0, 1)] };
}
function threadsRun() {
  if (PS.exOn > 0.5) return exampleNow();
  const store = (v, rank) => (v <= 2 ? v : 2 + clamp((v - 2 - 0.18 * rank) / 0.64, 0, 1)), landed = (p) => p >= 2.9, sorted = (list) => [...list].sort((x, y) => x - y);
  if (PS.lockOn > 0.5 && PS.lockFlick > 0.5) {   // the second aside: the lock is there, one at a time, and the list still flickers
    const f = flickerNow(FLICK[1], [0, 1, 2]);
    const some = Math.min(1, f.turn[0] + f.turn[1] + f.turn[2]);   // "in 45 make sure the code [that] is running is highlighted and in focus": the thread whose turn it is stands out, its line marked more strongly, and the other two step back
    return { prog: [0, 0, 0], snap: [[], [], []], mem: f.mem, dim: f.turn.map((v) => 1 - 0.6 * (some - v)), hot: 1, inside: f.hold, released: f.lockLine.map((v) => (v === 'e' ? 1 : 0)), lockLine: f.lockLine, link: f.link, trace: f.trace, flash: f.flash, lock: PS.lock, icons: PS.lockIcons, a: PS.runA };
  }
  if (PS.lockOn > 0.5) return lockRun([PS.lk0, PS.lk1, PS.lk2], { memA: PS.memFade, lock: PS.lock, icons: PS.lockIcons, a: PS.runA });
  if (PS.raceLoop > 0.5) { const f = flickerNow(FLICK[0], [1]); return { prog: [0, 0, 0], snap: [[], [], []], mem: f.mem, dim: [1, 1, 1], link: f.link, trace: f.trace, flash: f.flash, a: PS.runA }; }   // the first aside: no lock
  if (PS.raceOn > 0.5) {   // all three at once, a press a step; they store from the left, one over the other, so yellow's is what is left
    const prog = [0, 1, 2].map((b) => store(PS.race, TH.slot[b])); let mem = [];
    TH_ORDER.forEach((b) => { if (landed(prog[b])) mem = [b]; });
    return { prog, snap: [[], [], []], mem, dim: [1, 1, 1], a: PS.runA };
  }
  const d = 1 - 0.62 * PS.thFirst;   // the blue one alone, a press a line
  return { prog: [PS.thStep, 0, 0], snap: [[], [], []], mem: landed(PS.thStep) ? [0] : [], memA: PS.memFade, dim: [1, d, d], a: PS.runA };
}
const PIX3 = [5, 6];   // the third pixel picked out at 33f: one that sees pink and yellow only
function quadsNow() {
  // once all three are drawn, that plays again and again until the quads start to cross: they go, then blue, yellow, pink
  // come in, and a wait. They go and come in the camera view as well, not only in the image (Erfan, 24 Dec)
  const u = loopT('drawn') % 5.6, again = [0, 1, 2].map((n) => (u < 0.7 ? 1 - seg(u, 0, 0.4) : seg(u, 0.9 + n, 1.5 + n, linear))), L = PS.drawLoop;
  const rock = PS.rock * 0.12 * (0.5 - 0.5 * Math.cos((loopT('rock') - 2.1) * 1.4));   // crossed, they go a little out and in again
  const S = { a: PS.quadsA, morph: PS.morph, drawn: [PS.d0, PS.d1, PS.d2].map((d, n) => lerp(d, again[n], L)), cross: PS.cross - rock, rays: [{ on: PS.rayL, step: PS.stepL, line: PS.rayLine }, { on: PS.rayR, step: PS.stepR, line: PS.rayLine }, { on: PS.pick, step: 3 }], pix: [...TQ.pix, PIX3], pick: PS.pick, outHi: PS.outHi, exact: false,
    view: PS.view, grid: PS.grid, fall: [PS.fallP, PS.fallY, PS.fallB], wide: PS.wide, work: PS.thIn, order: PS.order2 > 0.5 ? [0, 1, 2] : [2, 1, 0], blend: PS.blend, quadA: [PS.qaP, PS.qaY, PS.qaB].map((v, i) => lerp(v, again[2 - i], L)), pic: PS.pic, lists: PS.lists, ins: { blue: PS.iB, yellowShow: PS.iYs, yellowL: PS.iYL, yellowR: PS.iYR, pinkShow: PS.iPs, pinkL: PS.iPL, pinkR: PS.iPR }, focus: [PS.fL, PS.fR], focusP: [PS.gL, PS.gR], outA: PS.outA, low: PS.low, side: PS.side, ord: [PS.ordL, PS.ordR, PS.pick], fly: PS.fly, pre: PS.pre, idx: 'both',   // the lists' slots are numbered 0, 1, 2: Erfan's pick of the bench's four designs (B)
    ...(PS.gif > 0.5 ? listsGif(loopT('gif')) : {}) };
  // the mixed insert, again and again: the full lists go, come back empty, and fill with every entry at its own time
  if (PS.mixLoop > 0.5) {   // the first turn starts from the full lists of the press before; the later ones from a fill that is still going
    const tm = loopT('mix'), m = tm % MIX_T, out = m < 0.3;
    S.ins = { ...S.ins, mixOn: true, mix: out ? (tm < MIX_T ? 1 : MIX_END + 0.08 * (m / 0.3)) : MIX_END * seg(m, 0.55, MIX_T, linear) };
    S.lists *= out ? 1 - seg(m, 0, 0.3) : seg(m, 0.3, 0.55); S.arrays = 1;
  }
  // while the threads work, the pixels under the camera view are what the rasterizer gives: no lists, no title
  const threads = PS.thA > 0, now = threads ? thNow([PS.thB, PS.thY, PS.thP]) : [0, 0, 0];
  if (threads) S.label = 0;
  S.quadA = S.quadA.map((v, i) => v * PS.qMul * (1 - 0.6 * Math.max(...now.filter((_, k) => k !== i))));   // while one quad's pixels get their threads, the other two step back
  return S;
}
// The stage before any aside: the two cards, the people, and what hangs between them. From 9b the rest steps back and
// the castle takes the whole stage; from 25 the three quads take its place.
function drawBase(ctx) {
  const rest = 1 - PS.zoom;
  drawOitCard(ctx);                               // the castle: on the left in the opening, then (beat 9) the whole stage
  drawCaption(ctx);                               // a few words over it (22 to 24)
  if (rest > 0.003) drawOpenThreads(ctx, rest);   // the opening's right side: the threads over memory
  // inside the asides (beats 40b and 45) the camera view turns into the flickering castle, where there is a castle to
  // draw. It stands still, in its opening view: "the camera shouldn't move or orbit". The
  // camera view goes, the threads get smaller and move right to make room, and the castle comes in, large enough to see
  const cas = PS.asCastle > 0.003 && LEGO.state === 'ready' ? PS.asCastle : 0, Q = quadsNow();
  tqDraw(ctx, { ...Q, a: Q.a * (1 - seg(cas, 0, 0.45)) * PS.camA });   // camA: after the second aside the camera view does not come back
  if (PS.want > 0.003) { const o = TQ.wide.out; writeText(ctx, 'This is what we want!', o[0] + o[2] / 2, o[1] - 50, PS.want, { px: 50, weight: 600, family: SERIF, color: C.accent, align: 'center' }); }   // 34b
  if (cas > 0.6) drawLego(ctx, LAY.asCastle, { mode: 'racy', reveal: 1, lift: 0, pixel: PRES_LEGO.pixel, k: PRES_LEGO.k, spin: PRES_LEGO.spin, opacity: PRES_LEGO.opacity, a: seg(cas, 0.6, 1), behind: C.bg });
  const [tx, ty, tk] = LAY.asThreads, ts = lerp(1, tk, smooth(cas));
  // beat 70b (first built for beat 61: "the whole gpu setup shrinks and becomes a single unit of GPU"): the picture
  // gets small, towards where the GPU's box is, and goes as what is in that box comes
  const un = clamp(PS.unit, 0, 1), us = smooth(seg(un, 0, 0.6, linear)), ug = UN.gpu, cx0 = lerp(TH.card.cx, W / 2, smooth(PS.thMid));   // cx0: where the threads' picture has its middle
  // beat 71, on the way out (PS.unOut): the CPU and the GPU are not taken apart again. As the picture's place gets
  // small, into its card (uo, with hb.mv), they get small with it and fade, and the caches picture comes up in that
  // place as it is on the card
  const hb = hubNow(), uo = PS.unOut > 0.5 && hb ? hb.mv : 0, pp = hubPicture(hb, uo > 0 ? 0 : us); if (hb) hubBehind(ctx, hb);
  ctx.save();
  if (pp.k !== 1 || pp.tx || pp.ty) { ctx.translate(pp.tx, pp.ty); ctx.scale(pp.k, pp.k); }   // the caches picture: in the middle of the stage under its title, then small on its card
  if (un > 0 && uo <= 0) { const k = lerp(1, UN.s * UN.k, us), [gx, gy] = unAt(ug[0] + ug[2] / 2, ug[1] + ug[3] / 2 + 22); ctx.translate(lerp(cx0, gx, us), lerp(UN.mid, gy, us)); ctx.scale(k, k); ctx.translate(-cx0, -UN.mid); }
  if (PS.thMid > 0) ctx.translate(-(TH.card.cx - W / 2) * smooth(PS.thMid), 0);   // alone on the stage, the threads and memory stand in its middle
  if (cas > 0) { ctx.translate(tx, ty); ctx.scale(ts, ts); ctx.translate(-tx, -ty); }
  thDraw(ctx, { a: PS.thA * (uo > 0 ? seg(uo, 0.3, 0.8) : 1 - seg(un, 0.5, 0.82)), in: PS.thIn, pool: PS.thPool, frag: [PS.thB, PS.thY, PS.thP], all: PS.thAll, focus: PS.thF, cards: PS.thC, run: threadsRun(), low: PS.low, side: PS.side, time: loopT('threads'), rule: PS.ruleA, listA: PS.listA, hi: PS.hi, hiAt: PS.hiAt, tier: PS.tier, copies: PS.copies, full: PS.full, copyA: PS.copyA, veil: PS.veil, foc: [PS.focL0, PS.focL1, PS.focM], marks: threadMarks(), both: PS.both, hl: [Math.max(PS.hlC, PS.sync), Math.max(PS.hlM, PS.sync), Math.max(PS.hlC2, PS.sync)], glow: PS.glow, names: [PS.lab2, PS.labM], smHi: PS.smHi });
  ctx.restore();
  ctx.save();
  if (uo > 0) { const A = hubPicture(null, 0), k = pp.k / A.k; ctx.translate(pp.tx - k * A.tx, pp.ty - k * A.ty); ctx.scale(k, k); ctx.globalAlpha *= 1 - seg(uo, 0.15, 0.6); }   // what stood where the large picture stood, taken along with it
  drawUnits(ctx, un, loopT('threads'), PS.views, 0, vwAt(PS.vw));
  ctx.restore();
  hubFront(ctx, hb);   // the cards' titles, lines and checks; the castle between them
  drawIdea(ctx);      // the phrase that is crossed out and becomes the title "Coherency" (63f to 64a)
  // the fix, as code: the picture steps back behind the cards
  if (PS.back > 0.003) { ctx.fillStyle = hexA(C.bg, 0.62 * PS.back); ctx.fillRect(0, 0, W, H); }
  const up = smooth(clamp(PS.code2, 0, 1)), gap = 70, h1 = codeH(CODE.hlsl.length), h2 = codeH(CODE.spirv.length), mid = 548;
  codeCard(ctx, W / 2, lerp(mid, mid - (h2 + gap) / 2, up), 'HLSL', CODE.hlsl, PS.code1, PS.coh, up, CODE.wHlsl);   // it steps back as the SPIR-V card comes in
  codeCard(ctx, W / 2, mid + (h1 + gap) / 2, 'SPIR-V', CODE.spirv, PS.code2, PS.vmm);
  codeCard(ctx, W / 2, 862, 'Vulkan', CODE.vk, PS.code3, 0, 0, CODE.wVk);   // under the CPU and the GPU: the flush, as an API has it
  drawOps(ctx);   // ordering in detail: the code as written, and as it runs
  drawAtomics(ctx);   // the two animations under "Atomics to communicate data"
}
// One frame of the presentation. An aside puts the whole stage, keeping its shape, into a card on the left, where it
// keeps running, and my figure stands on the right. The opening's aside (PS.you 0) has its own card and place for the
// figure, and can be gone into (PS.into, beat 6b: "zoom into aside"): the card grows past the stage until the
// threads' picture in it takes the stage. While the stage is drawn larger than it is, it is drawn straight onto the
// canvas, so that it stays sharp; smaller, it is drawn to a layer first and that is put into the card.
function drawPresent(ctx) {
  const e = clamp(PS.aside, 0, 1), opening = PS.you < 0.5, inn = opening ? smooth(clamp(PS.into, 0, 1)) : 0;
  let map = [0, 0, W, H];
  if (e <= 0.001) drawBase(ctx);
  else {
    map = lerpRect(lerpRect([0, 0, W, H], opening ? LAY.aside3 : LAY.aside2, e), LAY.into, inn);
    const rad = 22 * e, s = map[2] / W, edge = e * (1 - seg(inn, 0.25, 0.7));   // edge: the card's own edge and shadow, which go as the view goes into it (the stage's ground is the page's)
    shadowCard(ctx, map[0], map[1], map[2], map[3], rad, C.bg, `rgba(0,0,0,${(0.6 * edge).toFixed(3)})`, 40 * e, 12 * e);
    ctx.save(); rr(ctx, map[0], map[1], map[2], map[3], rad); ctx.clip();
    if (s > 1) { ctx.translate(map[0], map[1]); ctx.scale(s, s); drawBase(ctx); }
    else {
      const L = stageLayer(), o = L.getContext('2d');
      o.setTransform(K, 0, 0, K, 0, 0); o.fillStyle = C.bg; o.fillRect(0, 0, W, H);
      drawBase(o);
      ctx.drawImage(L, 0, 0, L.width, L.height, map[0], map[1], map[2], map[3]);
    }
    ctx.restore();
    if (edge > 0.003) { rr(ctx, map[0], map[1], map[2], map[3], rad); ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line2, edge); ctx.stroke(); }
    if (opening) drawOpeningWords(ctx, e * (1 - seg(inn, 0, 0.35)));
  }
  if (PS.meOut > 0) {
    const [fx, fy, fs] = opening ? LAY.you3 : LAY.you;
    drawFigure(ctx, fx, fy, fs, { a: PS.meA * (1 - seg(inn, 0, 0.35)), p: PS.me });
    // in the asides it thinks: "this is nothing new" (beat 40), "but why does it still fail?" (beat 45), "so how do we get coherency?" (beat 66), "this deserves its own video" (beat 73), in a cloud over its head
    if (PS.think > 0.003) { const why = PS.why > 0.5, what = PS.why > 1.5, own = PS.why > 2.5; drawThought(ctx, figHead(fx, fy, fs), LAY.thought, own ? ['This deserves', 'its own video'] : what ? ['So how do we', 'get coherency?'] : why ? ['But why does', 'it still fail?'] : ['This is', 'nothing new'], PS.think, own ? 34 : what ? 33 : why ? 36 : 38, why || PS.think2 <= 0 ? null : { lines: ['This is a', 'classic race', 'condition'], px: 35, t: PS.think2 }); }
  }
  drawOutro(ctx);   // the end: over everything, once the rest has gone
}
