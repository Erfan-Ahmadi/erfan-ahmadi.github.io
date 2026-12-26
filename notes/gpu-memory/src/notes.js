// ---------- the notes (M, or N): the presenter view, the narration for recording ----------
// As in the volumetrics video: a second window that follows the presentation, for reading the narration while
// recording. It shows the narration of the current beat's heading in script.md: what to say now large and lit, what was
// said dimmed, what comes later in grey, and the press markers where they fall in it, the next one in orange: press
// there. Under it, what the press after that leads to; over it, the beat, where it is in the video, whether it is
// paused (Space), and the time (in all, and on this beat; T resets it). Keys pressed in it go to the page, so either
// window can have the focus. Its words come from script.md (SCRIPT_NOTES, put in by build.mjs), so it always reads the
// script the page was built with. M again (or N), or closing it, closes it. The stage shows none of this.
// Where the page can't open a second window (a sandboxed preview, such as the artifact viewer), and on a phone or a
// tablet, where a second window would be a tab of its own, the same notes open in a panel under the stage instead.
const NOTES = { win: null, panel: false, beat: -2, state: '', t0: 0, tb: 0, tick: 0 };
const notesOpen = () => NOTES.panel || !!(NOTES.win && !NOTES.win.closed);
let notesGroups = null;
function notesData() {   // each heading's beats as indices into BEATS, and its narration cut at the press markers
  if (notesGroups) return notesGroups;
  const idx = (n) => BEATS.findIndex((b) => b.n === n);
  notesGroups = SCRIPT_NOTES.map((g) => {
    const cut = g.lines.join('\n\n').split(/\[(\d+[a-z]?\d?)\]/), segs = [{ n: g.start, text: cut[0] }];
    for (let i = 1; i < cut.length; i += 2) segs.push({ n: cut[i], text: cut[i + 1] || '' });
    return { ...g, i0: idx(g.start), i1: idx(g.end), segs: segs.map((s) => ({ ...s, i: idx(s.n) })) };
  });
  return notesGroups;
}
const notesGroupOf = (i) => notesData().find((g) => g.i0 >= 0 && g.i0 <= i && i <= (g.i1 >= 0 ? g.i1 : g.i0));
const notesText = (s) => s.trim().replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\n\n/g, '<br><br>');
const notesShort = (s, n) => { const t = s.trim(); return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + ' …'; };   // a preview, cut at a word
const notesTime = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const NOTES_BODY = `<header><div class="n-beat"></div><div class="n-count"></div><div class="n-clock"></div></header><main class="n-words"></main><footer class="n-next"></footer>
<div class="n-keys">→ ← step &nbsp;·&nbsp; Space pause &nbsp;·&nbsp; T reset the time &nbsp;·&nbsp; Q fast drawing &nbsp;·&nbsp; Esc leave the video &nbsp;·&nbsp; M close</div>`;
const NOTES_CSS = `html,body{margin:0;background:#1C1B18;color:#EEEAE2;font:400 26px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:14px 32px;background:#1C1B18;border-bottom:1px solid #2E2C27}
.n-beat b{font-size:42px;color:#6FD3A3;margin-right:14px;font-variant-numeric:tabular-nums}.n-beat span{color:#DCD7CC;font-size:22px}
.n-beat i{display:block;font-style:normal;color:#6F6A60;font-size:15px}
.n-count{color:#948E82;font-size:20px;font-variant-numeric:tabular-nums}.n-count i{margin-left:12px;font-style:normal;color:#6FD3A3}.n-count b{margin-left:12px;padding:4px 12px;border-radius:999px;background:#6FD3A3;color:#1C1B18;font-size:17px;font-weight:600}
.n-clock{text-align:right;font-variant-numeric:tabular-nums}.n-clock b{font-size:30px;font-weight:500}.n-clock span{display:block;color:#948E82;font-size:15px}
main{padding:30px 40px 36px;max-width:1150px}
.past{color:#A59F94}.later{color:#CFC9BD}
.now{color:#FFFDF9;font-size:34px;background:rgba(111,211,163,.13);border-radius:6px;padding:2px 5px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.mark{display:inline-block;font-size:15px;line-height:1;padding:5px 9px;margin:0 6px;border-radius:999px;border:1px solid #47443D;color:#948E82;vertical-align:middle;font-variant-numeric:tabular-nums}
.mark.next{background:#6FD3A3;border-color:#6FD3A3;color:#1C1B18;font-weight:600}
.note{color:#A59F94;font-style:italic;font-size:21px;margin:0 0 18px}
footer{margin:0 40px;padding:16px 0 10px;border-top:1px solid #2E2C27;color:#A59F94;font-size:22px;max-width:1150px}footer b{color:#CFC9BD;font-weight:500}
.n-keys{color:#47443D;font-size:14px;padding:6px 40px 18px}`;
function notesToggle() {
  if (notesOpen()) { notesClose(); return; }
  let w = null;
  if (!matchMedia('(hover: none)').matches) { try { w = window.open('', 'gpumemnotes', 'popup,width=1040,height=700'); } catch (err) { w = null; } }
  if (w) {
    NOTES.win = w;
    w.document.open(); w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Notes · GPU memory video</title><style>${NOTES_CSS}</style></head><body>${NOTES_BODY}</body></html>`); w.document.close();
    w.document.addEventListener('keydown', (e) => onKey(e));   // its keys drive the page
    try { window.focus(); } catch (err) { /* the browser may keep the focus on the new window: its keys work too */ }
  } else {
    const p = $('notesPanel'); p.innerHTML = NOTES_BODY; p.hidden = false; NOTES.panel = true; document.body.classList.add('notes-on'); fitCanvas();
  }
  NOTES.t0 = NOTES.tb = performance.now(); NOTES.beat = -2; NOTES.state = ''; notesTick(true);
}
function notesClose() {
  if (NOTES.win && !NOTES.win.closed) NOTES.win.close();
  NOTES.win = null;
  if (NOTES.panel) { const p = $('notesPanel'); p.hidden = true; p.textContent = ''; NOTES.panel = false; document.body.classList.remove('notes-on'); fitCanvas(); }
}
const notesRoot = () => (NOTES.panel ? $('notesPanel') : NOTES.win && !NOTES.win.closed ? NOTES.win.document : null);
function notesResetTimer() { NOTES.t0 = NOTES.tb = performance.now(); notesTick(true); }
function notesTick(force = false) {
  if (NOTES.win && NOTES.win.closed) NOTES.win = null;
  const root = notesRoot(); if (!root) return;
  const now = performance.now();
  if (PRES.beat !== NOTES.beat) { NOTES.beat = PRES.beat; NOTES.tb = now; notesRender(root); }
  if (`${PRES.on}|${PRES.paused}|${FAST}` !== NOTES.state) notesCount(root);
  if (force || now - NOTES.tick > 250) {
    NOTES.tick = now; const c = root.querySelector('.n-clock');
    if (c) c.innerHTML = `<b>${notesTime(now - NOTES.t0)}</b><span>this beat ${notesTime(now - NOTES.tb)}</span>`;
  }
}
function notesCount(root) {   // where it is in the video, and a mark while it's paused
  const c = root.querySelector('.n-count'); NOTES.state = `${PRES.on}|${PRES.paused}|${FAST}`;
  if (c) c.innerHTML = `${clamp(PRES.beat, 0, BEATS.length - 1) + 1} / ${BEATS.length}${PRES.paused ? '<b>paused</b>' : ''}${FAST ? '<i>fast drawing</i>' : ''}${PRES.on ? '' : '<i>on the bench: V plays the video</i>'}`;
}
function notesRender(root) {
  const i = clamp(PRES.beat, 0, BEATS.length - 1), B = BEATS[i], G = notesGroupOf(i), N = BEATS[i + 1], el = (c) => root.querySelector(c);
  if (!el('.n-words')) return;
  el('.n-beat').innerHTML = `<i>${notesText(G ? G.part : '')}</i><b>${B.n}</b><span>${notesText(B.name)}</span>`;
  notesCount(root);
  let html = '';
  if (!G) html = `<p class="note">This beat has no heading in script.md.</p>`;
  else {
    // what to say now: this beat's words; if the script has no marker for it, the words it falls in (the latest before it)
    const marked = G.segs.some((s) => s.n === B.n), now = G.segs.find((s) => s.n === B.n && s.text.trim()) || (marked ? null : [...G.segs].reverse().find((s) => s.i >= 0 && s.i <= i && s.text.trim()));
    if (!marked) html += `<p class="note">The script has no marker for this press: it falls somewhere in the lit words.</p>`;
    else if (!now) html += `<p class="note">No words for this press: press again when it has played.</p>`;
    const nextMark = G.segs.find((s) => s.i > i);
    html += '<p>';
    G.segs.forEach((s, k) => {
      if (k > 0) html += `<span class="mark${s === nextMark ? ' next' : ''}">${s === nextMark ? '▶ ' : ''}${s.n}</span>`;
      if (s.text.trim()) html += `<span class="${s === now ? 'now' : s.i >= 0 && s.i < i ? 'past' : 'later'}">${notesText(s.text)}</span> `;
    });
    if (!nextMark && N) html += `<span class="mark next">▶ ${N.n}</span>`;   // the next press is after the last words here
    html += '</p>';
  }
  el('.n-words').innerHTML = html;
  const NG = N && notesGroupOf(i + 1);
  el('.n-next').innerHTML = !N ? '<b>The end, for now.</b>' : NG && NG !== G
    ? `<b>Then ${N.n} · ${notesText(N.name)}:</b> ${notesText(notesShort((NG.segs.find((s) => s.n === N.n) || NG.segs[0]).text, 240))}`
    : `<b>Next press: ${N.n} · ${notesText(N.name)}</b>`;
  const now = el('.now'); if (now) now.scrollIntoView({ block: NOTES.panel ? 'nearest' : 'center' });
}
// For checking the script against the beats: beats with no words of their own, markers naming no beat, headings whose
// beats aren't in the presentation
function notesProblems() {
  const out = [], seen = new Set();
  for (const g of notesData()) {
    if (g.i0 < 0 || g.i1 < 0) out.push(`heading ${g.start}–${g.end}: not in the presentation`);
    for (const s of g.segs) { if (s.i < 0) out.push(`marker [${s.n}] in ${g.start}: no such beat`); if (s.text.trim()) seen.add(s.n); }
  }
  for (const b of BEATS) if (!seen.has(b.n)) out.push(`beat ${b.n}: no lines of its own`);
  return out;
}
