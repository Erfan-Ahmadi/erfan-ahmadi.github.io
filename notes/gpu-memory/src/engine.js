'use strict';
// GPU memory video: the stage, its clock, tweens and text. The stage is one canvas in 1080p units, drawn in the
// look of the GPU-Driven Anything video (the blog's dark theme): a warm near-black stage, cards, threads as
// rounded squares, memory as cells.

// ---------- basics ----------
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 1920, H = 1080;

const C = {
  bg: '#141311', paper: '#1C1B18', panel: '#191815', fg: '#EEEAE2', fg2: '#C8C2B6', muted: '#948E82', dim: '#6E675F',
  line: '#2E2C27', line2: '#47443D', accent: '#6FD3A3',   // mint: Erfan's pick (26 Dec) of the six on bench tab 20, in place of the orange (#F0784F) the page had
  blue: '#74A6EA', amber: '#EDB24E', green: '#6FC08E', pink: '#D67FCC', teal: '#52C3C1', red: '#EE7F94', lav: '#A396EA',
};
function hexRgb(h) { h = String(h).replace('#', ''); const n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const rgba = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${clamp(a, 0, 1)})`;
const hexA = (h, a = 1) => rgba(hexRgb(h), a);
const mixRgb = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mixHex = (a, b, t, alpha = 1) => rgba(mixRgb(hexRgb(a), hexRgb(b), t), alpha);

// manim's smooth, and a few others
const sigmoid = (x) => 1 / (1 + Math.exp(-x));
const SME = sigmoid(-5);
const smooth = (t) => clamp((sigmoid(10 * (t - 0.5)) - SME) / (1 - 2 * SME), 0, 1);
const linear = (t) => t;
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const backOut = (t) => { t = clamp(t, 0, 1); return 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2); };
// 0 before a, 1 after b, eased in between
const seg = (t, a, b, ease = smooth) => ease(clamp((t - a) / Math.max(1e-6, b - a), 0, 1));
// a bump: 0 outside [a, a + d], up to 1 in the middle
const bump = (t, a, d) => (t <= a || t >= a + d ? 0 : Math.sin((Math.PI * (t - a)) / d));
// a flash: jumps to 1 at a and dies away over d
const flash = (t, a, d) => (t < a || t >= a + d ? 0 : 1 - easeOut((t - a) / d));
// A shadow, or a glow, for what is drawn next. The canvas takes a shadow's blur and offset in its own pixels,
// whatever the scale of the drawing (measured: the same shadow reached 58, 33 and 17 stage units at half, full and
// double size), so they are given here in stage units and scaled: the same picture at every size of window.
function shadow(ctx, color, blur, dy = 0) { const m = ctx.getTransform(), k = Math.hypot(m.a, m.b); ctx.shadowColor = color; ctx.shadowBlur = blur * k; ctx.shadowOffsetY = dy * k; }
// A card with its drop shadow. (Tried, 26 Dec: keeping a still card's shadow as a picture. Drawn without a graphics
// card that halved an aside's frame but made the tilted comment cards slower, and with one a rounded card's shadow is
// cheap to begin with; so it is drawn the plain way.)
function shadowCard(ctx, x, y, w, h, rad, fill, color, blur, dy = 0) { ctx.save(); shadow(ctx, color, blur, dy); rr(ctx, x, y, w, h, rad); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); }
function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const lerpRect = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
// a point on the quadratic curve from p through the pull of c to q
const quad = (p, c, q, t) => [(1 - t) * (1 - t) * p[0] + 2 * (1 - t) * t * c[0] + t * t * q[0], (1 - t) * (1 - t) * p[1] + 2 * (1 - t) * t * c[1] + t * t * q[1]];

// ---------- tweens ----------
// tween(obj, key, to, seconds) animates one number and resolves when it lands. A newer tween on the same number
// replaces the older one and starts from wherever that one got to. `instant` (set while a state is rebuilt) and
// reduced motion make every tween land at once.
let instant = 0;
const tweens = [];
function tween(obj, key, to, dur = 1, { ease = smooth, delay = 0, tag = 'pres' } = {}) {
  for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].obj === obj && tweens[i].key === key) tweens.splice(i, 1)[0].resolve();
  return new Promise((resolve) => {
    if (instant || reduced || (dur <= 0 && delay <= 0)) { obj[key] = to; resolve(); return; }
    tweens.push({ obj, key, from: null, to, t: -delay, dur: Math.max(1e-4, dur), ease, tag, resolve });
  });
}
const sleep = (s, tag = 'pres') => tween({ v: 0 }, 'v', 1, s, { ease: linear, tag });
// Dropped tweens never resolve: whatever was waiting on them (the rest of a beat that was cut short) never runs.
function dropTweens(tag) { for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].tag === tag) tweens.splice(i, 1); }
const tweening = (tag) => tweens.some((w) => w.tag === tag);
function tick(dt) {
  for (let i = 0; i < tweens.length; i++) {
    const w = tweens[i]; w.t += dt; if (w.t < 0) continue;
    if (w.from === null) w.from = w.obj[w.key] ?? 0;
    const k = Math.min(1, w.t / w.dur);
    w.obj[w.key] = lerp(w.from, w.to, w.ease(k));
    if (k >= 1) { tweens.splice(i, 1); i--; w.resolve(); }
  }
}

// ---------- text ----------
const SANS = '"Inter Variable", Inter, system-ui, sans-serif';
const MONO = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, Menlo, monospace';
const SERIF = '"Fraunces Variable", Fraunces, Georgia, serif';
const font = (ctx, px, weight = 500, family = SANS) => { ctx.font = `${weight} ${px}px ${family}`; };
const widths = new Map();
function prefixWidths(ctx, text) {
  const key = ctx.font + '|' + text; let v = widths.get(key);
  if (!v) { v = [0]; for (let i = 1; i <= text.length; i++) v.push(ctx.measureText(text.slice(0, i)).width); widths.set(key, v); }
  return v;
}
// Text that writes itself in from the left as p runs 0..1: each letter fades up, rising a little, as the front
// passes it. Returns the full width.
function writeText(ctx, text, x, y, p, { px = 40, weight = 500, family = SANS, color = C.fg, align = 'left', alpha = 1 } = {}) {
  font(ctx, px, weight, family); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const pw = prefixWidths(ctx, text), full = pw[text.length];
  if (p <= 0 || alpha <= 0.003) return full;
  const x0 = align === 'center' ? x - full / 2 : align === 'right' ? x - full : x;
  if (p >= 1) { ctx.fillStyle = hexA(color, alpha); ctx.fillText(text, x0, y); return full; }
  const front = p * (text.length + 5);
  for (let i = 0; i < text.length; i++) {
    const a = clamp((front - i) / 5, 0, 1); if (a <= 0) break;
    ctx.fillStyle = hexA(color, alpha * a); ctx.fillText(text[i], x0 + pw[i], y + (1 - easeOut(a)) * px * 0.16);
  }
  return full;
}
function wrapText(ctx, text, maxW) {
  const out = []; let line = '';
  for (const word of text.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (line && ctx.measureText(next).width > maxW) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out;
}

// ---------- shapes shared by the scenes ----------
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
// A card: the rounded panel a picture sits in.
function drawCard(ctx, r, a = 1, fill = C.paper) {
  if (a <= 0.003) return;
  rr(ctx, r[0], r[1], r[2], r[3], 16);
  ctx.fillStyle = hexA(fill, a); ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = hexA(C.line, a); ctx.stroke();
}
// A memory cell: square corners and a thin wall, so cells in a row read as one array.
function drawCell(ctx, cx, cy, w, h, { a = 1, lit = 0, wall = C.line2 } = {}) {
  if (a <= 0.003) return;
  ctx.fillStyle = mixHex(C.panel, C.accent, 0.22 * lit, a); ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
  ctx.lineWidth = 2; ctx.strokeStyle = mixHex(wall, C.accent, lit, a); ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
}
// The outline that says "this is memory": the accent, breathing a little.
function drawMemOutline(ctx, r, a, time) {
  if (a <= 0.003) return;
  const g = 0.5 + 0.5 * Math.sin(time * 2.4), pad = 9 + 2 * g;
  ctx.save();
  shadow(ctx, hexA(C.accent, 0.55 * a * (0.5 + 0.5 * g)), 16);
  rr(ctx, r[0] - pad, r[1] - pad, r[2] + 2 * pad, r[3] + 2 * pad, 10);
  ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.accent, a); ctx.stroke();
  ctx.restore();
}
// Fits a w x h design box into rect r, centred: its scale and where its corner goes.
function fitBox(w, h, r) { const s = Math.min(r[2] / w, r[3] / h); return { s, x: r[0] + (r[2] - w * s) / 2, y: r[1] + (r[3] - h * s) / 2 }; }
const boxRect = (f, r) => [f.x + r[0] * f.s, f.y + r[1] * f.s, r[2] * f.s, r[3] * f.s];
