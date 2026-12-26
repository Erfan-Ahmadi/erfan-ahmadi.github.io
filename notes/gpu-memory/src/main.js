// ---------- the stage, its clock, the presentation, the keys ----------
const cv = $('cv'), stageEl = $('stage'), wrapEl = $('stageWrap');
const ctx0 = cv.getContext('2d');
// How many pixels the stage is drawn with. Erfan, 26 Dec: "make sure to optimize viewing ... as I'd be recording and
// playing at the same time. and my video is going to be 1080p so maybe that's helpful to optimize it somehow". So
// the stage is drawn with at most 1920 x 1080 pixels, one to a stage unit, and never with more than the screen
// shows it with: more costs drawing time a take needs, and a 1080p recording cannot hold it. (Before, it was drawn
// with at least twice the pixels of its size on the page: 3840 x 2160 on a full 1080p screen.) Where the screen
// has a whole number of its pixels to one of the stage's (a 4K screen at 200 %), they are shown as they are, not
// smoothed, so a recording scaled to 1080p gets them back exactly. Q, or ?sharp in the address, draws with every
// pixel the screen has instead: for looking closely on a sharper screen, at that cost. (?fast was this file's old
// name for the cheaper drawing; it is what the page does now.)
let FAST = !/[?&]sharp\b/.test(location.search);
let K = 1;   // canvas pixels per stage unit
const RENDER = { on: false, fps: 60, f: 0, k: 0, beats: [] };   // rendering to a file, a frame at a time (further down)
const VIEW = { pw: 0, ph: 0, native: 0, up: 1 };   // the pixels the stage is drawn with, those the screen shows it with (across), and how much it is enlarged
function fitCanvas() {
  const ww = wrapEl.clientWidth, wh = wrapEl.clientHeight;
  const w = Math.max(160, Math.floor(Math.min(ww, (wh * 16) / 9))), h = (w * 9) / 16;
  stageEl.style.width = w + 'px'; stageEl.style.height = h + 'px';
  const native = Math.round(w * (window.devicePixelRatio || 1));
  const pw = RENDER.on ? Math.round(w * 2) : FAST ? Math.min(W, native) : Math.min(2 * W, native), ph = Math.round((pw * 9) / 16);   // for a file, twice the size on the page, as the render tool counts on: its 960 x 540 window gives 1920 x 1080 (and --scale 2, 3840 x 2160)
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  K = pw / W;
  const up = native / pw;
  cv.style.imageRendering = up > 1.5 && Math.abs(up - Math.round(up)) < 0.004 ? 'pixelated' : '';
  Object.assign(VIEW, { pw, ph, native, up });
}
// A second canvas the size of the stage, for a picture that is drawn whole and then placed (the aside).
let layerCv = null;
function stageLayer() {
  if (!layerCv) layerCv = document.createElement('canvas');
  if (layerCv.width !== cv.width || layerCv.height !== cv.height) { layerCv.width = cv.width; layerCv.height = cv.height; }
  return layerCv;
}

// ---- the presentation (V): the video's beats, one key press each ----
// The beats live in intro.js. Going to a beat any way but one step forward rebuilds the ones before it instantly, so
// stepping back shows a beat the way it ends. A press is taken at once: if the beat before is still moving, it jumps to
// its end and the next one starts. Beat 1 starts the cold open from its first frame, so every take begins the same way.
// hud: the beat counter in the lower left corner. Off unless asked for (I, or ?hud in the address): "make sure the
// default doesn't show all the overlays (where we are in the page in the lower left corner) and it's ready for
// recording". at: when the beat on stage was pressed
const PRES = { on: false, paused: false, beat: -1, gen: 0, hud: /[?&]hud\b/.test(location.search), at: 0 };
let TIME = 0;   // the presentation's clock, in seconds; it stops while paused and while the tab is hidden
// Loops that start at a press (the scribble in the bubbles, the "?!") remember when, so a rebuild doesn't restart them.
let LOOPS = {}, LOOPS_OLD = {};
function loopStart(key) {
  if (!(key in LOOPS)) LOOPS[key] = key in LOOPS_OLD ? LOOPS_OLD[key] : instant ? TIME - 600 : TIME;
  return LOOPS[key];
}
const loopT = (key) => TIME - (LOOPS[key] ?? TIME);
function runBeat(k) { try { Promise.resolve(BEATS[k].run()).catch((err) => console.error(err)); } catch (err) { console.error(err); } }
async function presGo(k, play) {
  k = clamp(k, 0, BEATS.length - 1); PRES.paused = false;
  if (k === 0 && play) { TIME = 0; LOOPS = {}; presStart(); }
  if (play && k === PRES.beat + 1 && !tweening('pres')) { PRES.beat = k; PRES.at = TIME; LOOPS_OLD = {}; runBeat(k); return; }
  dropTweens('pres'); PRES.gen++;
  Object.assign(PS, PS_DEFAULTS()); LOOPS_OLD = LOOPS; LOOPS = {};
  instant++;
  try { for (let i = 0; i < (play ? k : k + 1); i++) await BEATS[i].run(); } catch (err) { console.error(err); } finally { instant--; }
  PRES.beat = k; PRES.at = TIME; LOOPS_OLD = {};
  if (play) runBeat(k);
}
const presIndex = (n) => Math.max(0, BEATS.findIndex((b) => b.n === String(n).toLowerCase()));
// Into the video (from its first beat, or the one given) with nothing but the stage on the page; out of it, back to the bench.
function setPresent(on, beat = 0) {
  PRES.on = on; PRES.paused = false;
  document.body.classList.toggle('presenting', on);
  $('showBtn').hidden = !(on || document.body.classList.contains('clean'));
  fitCanvas();
  embedShow(on ? null : cur.embed);   // an artifact shown live in a scene steps aside for the video
  if (!on) { dropTweens('pres'); try { history.replaceState(null, '', '#' + cur.id); } catch (err) { /* the viewer may not allow it */ } return Promise.resolve(); }
  Object.assign(PS, PS_DEFAULTS()); LOOPS = {}; LOOPS_OLD = {}; PRES.beat = -1;
  return presGo(beat, true);
}
function presKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (k === ' ') PRES.paused = !PRES.paused;
  else if (['ArrowRight', 'ArrowDown', 'PageDown', 'Enter'].includes(k)) { if (PRES.beat < BEATS.length - 1) presGo(PRES.beat + 1, true); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) presGo(PRES.beat - 1, false);
  else if (k === 'Home') presGo(0, true);
  else if (k === 'End') presGo(BEATS.length - 1, false);
  else if (k === 'r' || k === 'R') presGo(PRES.beat, true);
  else if (k === 'Escape' || k === 'v' || k === 'V') setPresent(false);
  else if (k === 'f' || k === 'F') toggleFull();
  else if (k === 'q' || k === 'Q') { FAST = !FAST; fitCanvas(); }
  else if (k === 'm' || k === 'M' || k === 'n' || k === 'N') notesToggle();   // the presenter view with the transcript (notes.js); M as Erfan knows it, N as the volumetrics page has it
  else if (k === 'i' || k === 'I') PRES.hud = !PRES.hud;
  else if (k === 'c' || k === 'C') accentNext(e.shiftKey ? -1 : 1);   // the accent colour: the next of the ones to choose from (Shift: the one before)
  else if ((k === 't' || k === 'T') && notesOpen()) notesResetTimer();
  else if ((k === 'e' || k === 'E') && notesOpen()) notesEditStart();   // the transcript's words become editable where they stand (notes.js)
  else return;
  e.preventDefault();
}
// Keys go to the video while it plays, to the bench otherwise (from this window or the notes window).
function onKey(e) { if (notesTyping(e)) return; if (PRES.on) presKey(e); else benchKey(e); }   // not while the transcript's words are being edited
function toggleFull() {
  try {
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    const p = document.documentElement.requestFullscreen?.(); if (p) p.then(() => { if (!PRES.on) setClean(true); }).catch(() => {});
  } catch (err) { /* not allowed here */ }
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !PRES.on) setClean(false); });

// ---- the loop ----
let last = 0, raf = 0;
function step(dt) {
  if (PRES.on) { if (!PRES.paused) { TIME += dt; tick(dt); presTick(dt); } }
  else { tick(dt); benchStep(dt); }
  ctx0.setTransform(K, 0, 0, K, 0, 0);
  ctx0.fillStyle = C.bg; ctx0.fillRect(0, 0, W, H);
  try { if (PRES.on) drawPresent(ctx0); else cur.draw(ctx0, cur.st); } catch (err) { console.error(err); }
  if (!PRES.on) benchLive();
  hudTick();
  notesTick();
}
// The beat counter, in the stage's lower left corner while the video plays: the beat's number in the script, where it
// is among them all, its name, the part of the script it is in, and how long ago it was pressed. There to point at
// when something needs fixing, and it says how the page keeps up (frames a second, late frames, the pixels drawn).
// It is off until I is pressed, so the page opens ready for a take. It is not on the canvas, so a rendered video
// never has it.
let hudSig = '';
function hudTick() {
  const el = $('hud'), on = PRES.on && PRES.hud && !RENDER.on && PRES.beat >= 0;
  if (el.hidden === on) el.hidden = !on;
  if (!on) return;
  const b = BEATS[PRES.beat], g = notesGroupOf(PRES.beat), acc = (C.accent === ACCENT0 ? '' : ` · accent: ${accentName()} ${C.accent}`) + (EX.pend === EX.own ? '' : ` · pending write: ${EX.pend}`), sig = `${PRES.beat}|${Math.floor((TIME - PRES.at) * 10)}|${PRES.paused}|${acc}`;
  if (sig === hudSig) return; hudSig = sig;
  // how it keeps up: frames a second, the page's work a frame, late frames (this second, and in all); and the pixels it is drawn with, with how much the screen enlarges them where it does
  const P = PERF, perf = P.fps ? `${P.fps} fps · ${P.ms.toFixed(1)} ms${P.all ? ` · late ${P.lateNow} (${P.all})` : ''} · ${VIEW.pw}×${VIEW.ph}${VIEW.up > 1.01 ? ` ×${VIEW.up.toFixed(2)}` : ''}${FAST ? '' : ' sharp'}` : '';
  el.innerHTML = `<b>${b.n}</b><span>${PRES.beat + 1} / ${BEATS.length}</span><span>${notesText(b.name)}</span><span>${notesText(g ? g.part : '')}</span><span>+${(TIME - PRES.at).toFixed(1)} s${PRES.paused ? ' · paused' : ''}${acc}</span><span>${perf}</span>`;
}
// How the page keeps up, for the counter (hudTick): frames a second, the page's own work on one (the drawing is
// handed to the graphics card and is not in that number), and frames that came later than a 60 fps recording has
// room for (more than a frame and a half of it apart). Counted a second at a time; `all` since the video was opened.
const PERF = { n: 0, js: 0, late: 0, t0: 0, fps: 0, ms: 0, lateNow: 0, all: 0 };
function perfTick(now, gap, js) {
  const P = PERF; P.n++; P.js += js;
  if (gap > 26.7 && gap < 1000) { P.late++; P.all++; }   // a gap of a second and more is the tab coming back, not a slow frame
  if (now - P.t0 >= 1000) { P.fps = Math.round((P.n * 1000) / (now - P.t0)); P.ms = P.js / P.n; P.lateNow = P.late; P.n = 0; P.js = 0; P.late = 0; P.t0 = now; }
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const gap = now - last, dt = Math.min(0.05, Math.max(0, gap / 1000)); last = now;
  const a = performance.now(); step(dt); perfTick(now, gap, performance.now() - a);
}
document.addEventListener('visibilitychange', () => {
  if (RENDER.on) return;
  if (document.hidden) cancelAnimationFrame(raf);
  else { last = performance.now(); raf = requestAnimationFrame(frame); }
});

// ---------- rendering the presentation to a file (the volumetrics video's tools/render.mjs, with --html) ----------
// The live loop stops and the presentation is stepped a frame at a time, each exactly 1/fps long: renderInit takes the
// beats and when each is pressed ({ fps, beats: [{ n: '2', t: 3.4 }, ...] }, the first shown from 0), and each
// renderFrame fires the presses that are due, draws one frame and gives its picture back.
async function renderInit(tl) {
  const beats = (tl.beats || []).map((b) => ({ n: String(b.n), i: BEATS.findIndex((q) => q.n === String(b.n)), t: +b.t }));
  const bad = beats.filter((b) => b.i < 0 || !Number.isFinite(b.t));
  if (!beats.length || bad.length) throw new Error('timeline: ' + (beats.length ? 'no such beat or no time: ' + bad.map((b) => b.n).join(', ') : 'no beats'));
  cancelAnimationFrame(raf);
  Object.assign(RENDER, { on: true, fps: tl.fps || 60, f: 0, k: 1, beats });
  TIME = 0; await setPresent(true, beats[0].i);
  await new Promise((r) => setTimeout(r, 0));
  fitCanvas();
  return { width: cv.width, height: cv.height, beats: beats.length, last: beats[beats.length - 1].t };
}
async function renderFrame(grab = true, type = 'image/png', quality) {
  const R = RENDER, t = R.f / R.fps;
  while (R.k < R.beats.length && R.beats[R.k].t <= t + 1e-9) await presGo(R.beats[R.k++].i, true);
  step(R.f ? 1 / R.fps : 0); R.f++;
  await new Promise((r) => setTimeout(r, 0));   // what a beat does next (after a tween lands) goes on before the next frame
  // the castle's picture comes back from the GPU a moment after it is asked for: wait for this frame's, and draw the frame with it
  if (LEGO.state === 'ready') { await LEGO.settled(); step(0); }
  return grab ? cv.toDataURL(type, quality) : null;
}

// #present opens the video, #present-3b at beat 3b; #oit, #scan, #flicker open that scene on the bench.
function fromHash() {
  const h = location.hash.slice(1), pm = h.match(/^present(?:-([0-9a-z]+))?$/i);
  if (pm) return setPresent(true, pm[1] ? presIndex(pm[1]) : 0);
  if (scenes[h]) { if (PRES.on) setPresent(false); if (cur !== scenes[h]) setScene(h); }
  return Promise.resolve();
}
async function boot() {
  try { await Promise.all(['600 40px "Fraunces Variable"', '500 40px "Inter Variable"', '600 40px "JetBrains Mono Variable"', '700 40px "JetBrains Mono Variable"'].map((f) => document.fonts.load(f))); } catch (err) { /* draw with whatever loaded */ }
  widths.clear();
  // the castle: its device and model are made ready while the page goes on; until then, and where there is no WebGPU, what would show it says so
  try { LEGO.init(JSON.parse($('legoData').textContent)); } catch (err) { console.error(err); }
  benchInit();
  accentInit();
  const h0 = location.hash.slice(1);
  setScene(h0, /^present(-|$)/i.test(h0));   // an address that asks for the video keeps its hash until fromHash has read it
  addEventListener('keydown', onKey);
  addEventListener('hashchange', fromHash);
  $('showBtn').addEventListener('click', () => { if (PRES.on) setPresent(false); else setClean(false); });
  $('touchNotesBtn').addEventListener('click', () => notesToggle());
  // On a phone or a tablet the video is stepped by touch: a tap on the right half of the screen is the next press, on
  // the left half the one before (the keys' -> and <-). A tap, not a drag: scrolling the notes steps nothing. The mouse
  // does not step, so a click into the window while recording changes nothing.
  let tap = null;
  addEventListener('pointerdown', (e) => { tap = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, t: performance.now() }; });
  // ready for recording: while the video plays, a pointer that has rested for two seconds goes from the stage, and comes back when it is moved
  let rest = 0; const awake = () => { document.body.classList.remove('rested'); clearTimeout(rest); rest = setTimeout(() => document.body.classList.add('rested'), 2000); };
  addEventListener('pointermove', awake); awake();
  addEventListener('pointerup', (e) => {
    const from = tap; tap = null;
    if (!from || !PRES.on || e.pointerType === 'mouse' || (e.target.closest && e.target.closest('button, a, input, select'))) return;
    if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 14 || performance.now() - from.t > 600) return;
    if (e.clientX < innerWidth / 2) presGo(PRES.beat - 1, false); else if (PRES.beat < BEATS.length - 1) presGo(PRES.beat + 1, true);
  });
  new ResizeObserver(fitCanvas).observe(wrapEl);
  fitCanvas();
  await fromHash();
  last = performance.now(); raf = requestAnimationFrame(frame);
}
if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
