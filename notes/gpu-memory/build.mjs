// Builds gpu-memory-video.html, one self-contained page: src/shell.html with the fonts inlined as data URIs, the
// narration read from script.md, and the scripts in src/ put in place, in order and as they are.
// Run: node notes/gpu-memory/build.mjs   (the fonts come from the blog's node_modules, so run `npm install` first)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const mods = path.join(here, '../../node_modules/@fontsource-variable');

// The three faces of the blog and of the GPU-Driven video, Latin only, every weight in one file each.
const fonts = [['Inter Variable', 'inter/files/inter-latin-wght-normal.woff2'], ['JetBrains Mono Variable', 'jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'], ['Fraunces Variable', 'fraunces/files/fraunces-latin-wght-normal.woff2']]
  .map(([family, file]) => `@font-face { font-family: '${family}'; font-style: normal; font-weight: 100 900; font-display: block; src: url(data:font/woff2;base64,${fs.readFileSync(path.join(mods, file)).toString('base64')}) format('woff2-variations'); }`)
  .join('\n');

// The narration, beat by beat, from script.md: each heading's beats (one, or the first and last of a run), the part it
// is in, and its narration (the lines starting with "> "), press markers and all. It stops at "## Not in the script".
const SCRIPT_NOTES = [];
{
  let part = '';
  for (const line of fs.readFileSync(path.join(here, 'script.md'), 'utf8').split('\n')) {
    if (/^## Not in the script/.test(line)) break;   // from here on: ideas and versions to compare, not the script
    if (/^## /.test(line)) { part = line.slice(3).trim(); continue; }
    const h = line.match(/^\*\*(\d+[a-z]?\d?)\.(?:–(\d+[a-z]?\d?)\.)?\*\*/);
    if (h) SCRIPT_NOTES.push({ start: h[1], end: h[2] || h[1], part, lines: [] });
    else if (/^>\s?/.test(line) && SCRIPT_NOTES.length && line.slice(1).trim()) SCRIPT_NOTES[SCRIPT_NOTES.length - 1].lines.push(line.replace(/^>\s?/, '').trim());
  }
  if (!SCRIPT_NOTES.length) throw new Error('script.md: no beats found');
}

const order = ['engine.js', 'figure.js', 'oit.js', 'scan.js', 'blend.js', 'memory.js', 'pixels.js', 'ways.js', 'ways-order.js', 'ways-pixel.js', 'ways-buffer.js', 'ways-threads.js', 'ways-race.js', 'ways-index.js', 'ways-lock.js', 'ways-cache.js', 'units.js', 'ways-view.js', 'ways-accent.js', 'ways-pend.js', 'ways-end.js', 'quads.js', 'threads.js', 'code.js', 'order.js', 'g3.js', 'atomics.js', 'outro.js', 'hub.js', 'ways-fast.js', 'lego-wgsl.js', 'lego.js', 'intro.js', 'bench.js', 'notes.js', 'main.js'];
const app = order.map((f) => fs.readFileSync(path.join(here, 'src', f), 'utf8')).join('\n').replace("'use strict';\n", () => `'use strict';\nconst SCRIPT_NOTES = ${JSON.stringify(SCRIPT_NOTES)};\n`);

// every beat the page plays has to be in the script, and every press the script marks has to be a beat
const beats = [...app.matchAll(/\{ n: '(\d+[a-z]?\d?)', name:/g)].map((m) => m[1]);
const marked = new Set();
for (const n of SCRIPT_NOTES) { marked.add(n.start); for (const m of n.lines.join(' ').matchAll(/\[(\d+[a-z]?\d?)\]/g)) marked.add(m[1]); }
const missing = beats.filter((b) => !marked.has(b)), extra = [...marked].filter((b) => !beats.includes(b));
if (missing.length) console.warn('beats with no press in script.md: ' + missing.join(', '));
if (extra.length) console.warn('presses in script.md with no beat on the page: ' + extra.join(', '));

const shell = fs.readFileSync(path.join(here, 'src/shell.html'), 'utf8');
for (const t of ['/*FONTS*/', '/*APP_JS*/', '/*LEGO_DATA*/', '/*THREE_JS*/', '/*PREV_THUMB*/', '/*YT_ICON*/', '/*COMMENTS*/']) if (!shell.includes(t)) throw new Error(`shell.html is missing ${t}`);
// The castle: Erfan's model and the LDraw parts it is built from, as they are in his artifact. Parsed when the page starts.
const lego = `{"castle":${fs.readFileSync(path.join(here, 'lego/castle.json'), 'utf8').trim()},"parts":${fs.readFileSync(path.join(here, 'lego/parts.json'), 'utf8').trim()}}`;
if (lego.includes('</')) throw new Error('lego data would end its script element');
// three.js, for the two 3D animations of beats 72b and 72c (src/g3.js): the same release Erfan's artifact "GPU atomics
// as messengers" loads from a CDN, put into the page itself so that it works with no network (vendor/three.min.js,
// MIT, its licence beside it).
const three = fs.readFileSync(path.join(here, 'vendor/three.min.js'), 'utf8');
if (three.includes('</script')) throw new Error('three.min.js would end its script element');
// The previous video's thumbnail, for the end (src/outro.js): assets/prev-thumb.jpg or .png, if there is one.
const thumbFile = ['prev-thumb.jpg', 'prev-thumb.png'].map((f) => path.join(here, 'assets', f)).find((f) => fs.existsSync(f));
const thumb = thumbFile ? `data:image/${thumbFile.endsWith('.png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(thumbFile).toString('base64')}` : '';
// His YouTube icon, which is his thread there: assets/yt-icon.jpg or .png, if there is one.
const iconFile = ['yt-icon.jpg', 'yt-icon.png'].map((f) => path.join(here, 'assets', f)).find((f) => fs.existsSync(f));
const icon = iconFile ? `data:image/${iconFile.endsWith('.png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(iconFile).toString('base64')}` : '';
// The comments for the end (src/outro.js): assets/comments/comments.json lists the ones on the cards, each with its
// words and the path of its commenter's picture; that file's note says where they are from. The words and the
// pictures (the avatars and the emoji, cropped from Erfan's screenshots) are put into the page.
const cmDir = path.join(here, 'assets/comments'), cmFile = path.join(cmDir, 'comments.json'), mime = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp' };
const cmPic = (f) => `data:image/${mime[path.extname(f).toLowerCase()]};base64,${fs.readFileSync(path.join(cmDir, f)).toString('base64')}`;
let comments = { emoji: {}, comments: [] };
if (fs.existsSync(cmFile)) {
  const j = JSON.parse(fs.readFileSync(cmFile, 'utf8'));
  comments = { emoji: Object.fromEntries(Object.entries(j.emoji || {}).map(([k, f]) => [k, cmPic(f)])), comments: (j.comments || []).map((c) => ({ who: c.who, text: c.text, where: c.where, avatar: c.avatar ? cmPic(c.avatar) : '' })) };
}
// Function replacements, so a `$&` inside the inlined code is never read as a replacement pattern.
const out = shell.replace('/*FONTS*/', () => fonts).replace('/*LEGO_DATA*/', () => lego).replace('/*PREV_THUMB*/', () => thumb).replace('/*YT_ICON*/', () => icon).replace('/*COMMENTS*/', () => JSON.stringify(comments).replace(/</g, '\\u003c')).replace('/*THREE_JS*/', () => three).replace('/*APP_JS*/', () => app);
fs.writeFileSync(path.join(here, 'gpu-memory-video.html'), out);
console.log(`gpu-memory-video.html: ${Math.round(out.length / 1024)} KB, ${beats.length} beats${comments.comments.length ? `, ${comments.comments.length} comments on cards` : ''}`);
