// ---------- the stage, its clock, and the presentation: one key press per beat ----------
const cv = $('cv'), stageEl = $('stage'), wrapEl = $('stageWrap');
const ctx0 = cv.getContext('2d');
let FAST = /[?&]fast\b/.test(location.search);   // draw at the screen's own pixels, for a machine that can't keep up
let K = 1;                                       // canvas pixels per stage unit
function fitCanvas() {
  const ww = wrapEl.clientWidth, wh = wrapEl.clientHeight;
  const w = Math.max(160, Math.floor(Math.min(ww, (wh * 16) / 9))), h = (w * 9) / 16;
  stageEl.style.width = w + 'px'; stageEl.style.height = h + 'px';
  // the page draws at twice its size or more, so a 960 x 540 window gives a 1920 x 1080 picture
  const dpr = FAST ? window.devicePixelRatio || 1 : Math.min(3, Math.max(2, window.devicePixelRatio || 1));
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  K = pw / W;
}
// A second canvas the size of the stage, for a picture that is drawn whole and then placed (the aside).
let layerCv = null;
function stageLayer() {
  if (!layerCv) layerCv = document.createElement('canvas');
  if (layerCv.width !== cv.width || layerCv.height !== cv.height) { layerCv.width = cv.width; layerCv.height = cv.height; }
  return layerCv;
}

// The beats live in intro.js. Going to a beat any way but one step forward rebuilds the ones before it instantly, so
// stepping back shows a beat the way it ends. A press is taken at once: if the beat before is still moving, it
// jumps to its end and the next one starts.
const PRES = { on: false, paused: false, beat: 0, gen: 0 };
let TIME = 0;   // the stage clock, in seconds; it stops while paused and while the tab is hidden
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
  if (k === 0 && play) { TIME = 0; LOOPS = {}; }   // the cold open starts from its first frame, so every take begins the same way
  if (play && k === PRES.beat + 1 && !tweening('pres')) { PRES.beat = k; LOOPS_OLD = {}; runBeat(k); syncDock(); return; }
  dropTweens('pres'); PRES.gen++;
  Object.assign(PS, PS_DEFAULTS()); LOOPS_OLD = LOOPS; LOOPS = {};
  instant++;
  try { for (let i = 0; i < (play ? k : k + 1); i++) await BEATS[i].run(); } catch (err) { console.error(err); } finally { instant--; }
  PRES.beat = k; LOOPS_OLD = {};
  if (play) runBeat(k);
  syncDock();
}
const presIndex = (n) => Math.max(0, BEATS.findIndex((b) => b.n === String(n).toLowerCase()));
function setPresent(on) {
  PRES.on = on; document.body.classList.toggle('presenting', on);
  fitCanvas();
}
function toggleFull() {
  try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (err) { /* not allowed here */ }
}
function presKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key, onButton = e.target && e.target.closest && e.target.closest('button');
  if (onButton && (k === ' ' || k === 'Enter')) return;   // the button takes it
  if (k === ' ') { PRES.paused = !PRES.paused; syncDock(); }
  else if (['ArrowRight', 'ArrowDown', 'PageDown', 'Enter'].includes(k)) { if (PRES.beat < BEATS.length - 1) presGo(PRES.beat + 1, true); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) presGo(PRES.beat - 1, false);
  else if (k === 'Home') presGo(0, true);
  else if (k === 'End') presGo(BEATS.length - 1, false);
  else if (k === 'r' || k === 'R') presGo(PRES.beat, true);
  else if (k === 'v' || k === 'V') setPresent(!PRES.on);
  else if (k === 'Escape') setPresent(false);
  else if (k === 'f' || k === 'F') toggleFull();
  else if (k === 'q' || k === 'Q') { FAST = !FAST; fitCanvas(); }
  else return;
  e.preventDefault();
}

// ---- under the stage: the beats to jump to, and what is said on this one ----
// SCRIPT_NOTES comes from script.md at build time: each heading's first and last beat, and its narration with the
// press markers in it.
const NOTE_OF = [];   // for each beat, its heading in SCRIPT_NOTES and the piece of narration that starts at its press
function buildDock() {
  BEATS.forEach((b, i) => { NOTE_OF[i] = null; });
  SCRIPT_NOTES.forEach((note, ni) => {
    const i0 = BEATS.findIndex((b) => b.n === note.start), i1 = BEATS.findIndex((b) => b.n === note.end); if (i0 < 0) return;
    const text = note.lines.join(' '), parts = text.split(/\[(\d+[a-z]?)\]/), segs = [{ i: i0, text: parts[0] }];
    for (let j = 1; j < parts.length; j += 2) { const bi = BEATS.findIndex((b) => b.n === parts[j]); segs.push({ i: bi < 0 ? i0 : bi, n: parts[j], text: parts[j + 1] }); }
    note.segs = segs;
    for (let i = i0; i <= Math.max(i0, i1); i++) NOTE_OF[i] = ni;
  });
  const box = $('beats'); box.textContent = '';
  BEATS.forEach((b, i) => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'beat' + (/^\d+$/.test(b.n) ? ' first' : ''); el.textContent = b.n; el.title = b.name; el.dataset.i = i;
    el.addEventListener('click', () => presGo(i, true));
    box.appendChild(el);
  });
}
let dockSig = '';
function syncDock() {
  const sig = PRES.beat + '|' + PRES.paused; if (sig === dockSig) return; dockSig = sig;
  for (const el of $('beats').children) el.setAttribute('aria-current', String(+el.dataset.i === PRES.beat));
  const b = BEATS[PRES.beat], ni = NOTE_OF[PRES.beat], say = $('say'); say.textContent = '';
  $('where').textContent = `${b.n} · ${b.name}`;
  $('bPause').textContent = PRES.paused ? 'Resume' : 'Pause';
  if (ni == null) return;
  for (const s of SCRIPT_NOTES[ni].segs) {
    if (s.n) { const m = document.createElement('button'); m.type = 'button'; m.className = 'mark'; m.textContent = s.n; m.title = 'Go to ' + s.n; m.addEventListener('click', () => presGo(s.i, true)); say.appendChild(m); }
    const el = document.createElement('span'); el.className = 'seg ' + (s.i < PRES.beat ? 'past' : s.i === PRES.beat ? 'now' : 'later'); el.textContent = s.text; say.appendChild(el);
  }
}

// ---- the loop ----
let last = 0, raf = 0;
function step(dt) {
  if (!PRES.paused) { TIME += dt; tick(dt); }
  ctx0.setTransform(K, 0, 0, K, 0, 0);
  ctx0.fillStyle = C.bg; ctx0.fillRect(0, 0, W, H);
  try { drawPresent(ctx0); } catch (err) { console.error(err); }
}
function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  step(dt);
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
const RENDER = { on: false, fps: 60, f: 0, k: 0, beats: [] };
async function renderInit(tl) {
  const beats = (tl.beats || []).map((b) => ({ n: String(b.n), i: BEATS.findIndex((q) => q.n === String(b.n)), t: +b.t }));
  const bad = beats.filter((b) => b.i < 0 || !Number.isFinite(b.t));
  if (!beats.length || bad.length) throw new Error('timeline: ' + (beats.length ? 'no such beat or no time: ' + bad.map((b) => b.n).join(', ') : 'no beats'));
  cancelAnimationFrame(raf);
  Object.assign(RENDER, { on: true, fps: tl.fps || 60, f: 0, k: 1, beats });
  setPresent(true); TIME = 0; LOOPS = {}; PRES.beat = -1;
  await presGo(beats[0].i, true);
  await new Promise((r) => setTimeout(r, 0));
  fitCanvas();
  return { width: cv.width, height: cv.height, beats: beats.length, last: beats[beats.length - 1].t };
}
async function renderFrame(grab = true, type = 'image/png', quality) {
  const R = RENDER, t = R.f / R.fps;
  while (R.k < R.beats.length && R.beats[R.k].t <= t + 1e-9) await presGo(R.beats[R.k++].i, true);
  step(R.f ? 1 / R.fps : 0); R.f++;
  await new Promise((r) => setTimeout(r, 0));   // what a beat does next (after a tween lands) goes on before the next frame
  return grab ? cv.toDataURL(type, quality) : null;
}

async function boot() {
  try { await Promise.all(['600 40px "Fraunces Variable"', '500 40px "Inter Variable"', '600 40px "JetBrains Mono Variable"'].map((f) => document.fonts.load(f))); } catch (err) { /* draw with whatever loaded */ }
  widths.clear();
  buildDock();
  $('bBack').addEventListener('click', () => presGo(PRES.beat - 1, false));
  $('bNext').addEventListener('click', () => { if (PRES.beat < BEATS.length - 1) presGo(PRES.beat + 1, true); });
  $('bPause').addEventListener('click', () => { PRES.paused = !PRES.paused; syncDock(); });
  $('bReplay').addEventListener('click', () => presGo(PRES.beat, true));
  $('bPresent').addEventListener('click', () => setPresent(true));
  stageEl.addEventListener('dblclick', () => setPresent(!PRES.on));
  addEventListener('keydown', presKey);
  new ResizeObserver(fitCanvas).observe(wrapEl);
  // #present opens with nothing but the stage, #present-3b at beat 3b; #beat-3b opens at 3b with the dock
  const h = location.hash.slice(1), pm = h.match(/^present(?:-([0-9a-z]+))?$/i), bm = h.match(/^beat-([0-9a-z]+)$/i);
  if (pm) setPresent(true); else fitCanvas();
  PRES.beat = -1; await presGo(pm && pm[1] ? presIndex(pm[1]) : bm ? presIndex(bm[1]) : 0, true);
  last = performance.now(); raf = requestAnimationFrame(frame);
}
if (document.readyState === 'complete') boot(); else addEventListener('load', boot);
