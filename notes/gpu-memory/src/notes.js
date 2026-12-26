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
//
// Editing in place (Erfan, 26 Dec, on his last pass over the transcript: "make my transcript window better with in
// place editing"). A double click on the words, or E, makes them editable where they stand; Esc, or a click
// elsewhere, ends it. (A single click does nothing, so a stray one during a take cannot take the keys away from the
// video.) The press marks are chips in the text that stay where they are (a chip can be cut and pasted to move its
// press; a mark typed as [27c] counts too). While the caret is in the words no key drives the video. A heading whose
// words differ from script.md is marked "edited", the bar counts them, and it says so when an edit lost or gained a
// press mark. "Copy edits" gives the edited headings as script.md has them (the heading's beats, then its > lines
// with their marks), to paste back to Claude, who puts them into script.md: the page itself cannot write that file.
// "Whole transcript" shows every heading in order, to read through and edit; a click on a heading's beats takes the
// video there. The edits are kept in the browser where it allows that; where it does not (the artifact viewer), they
// last until the page is reloaded, so copy them out first.
const NOTES = { win: null, panel: false, beat: -2, shown: -2, state: '', t0: 0, tb: 0, tick: 0, all: false, jump: false, dirty: false, edits: {}, loaded: false, sure: 0 };
const notesOpen = () => NOTES.panel || !!(NOTES.win && !NOTES.win.closed);
const NOTES_MARK = /\[(\d+[a-z]?\d?)\]/;
const notesNorm = (s) => s.replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').replace(/ *\n+ */g, '\n\n').trim();
// one way of writing a heading's words, so that the same words always compare as the same: a mark has a space on
// each side, none before a comma or a full stop
const notesCanon = (s) => notesNorm(s.replace(/[ \t]*\[(\d+[a-z]?\d?)\][ \t]*/g, ' [$1] ')).replace(/\] ([,.;:!?])/g, ']$1');
const notesOrig = (g) => notesCanon(g.lines.join('\n\n'));
function notesLoad() {   // edits kept from an earlier visit, each only while its heading's words in script.md are what it was made from
  if (NOTES.loaded) return; NOTES.loaded = true;
  try { const j = JSON.parse(localStorage.getItem('gpumem-script-edits') || '{}'); for (const g of SCRIPT_NOTES) { const e = j[g.start]; if (e && e.from === notesOrig(g) && e.to !== e.from) NOTES.edits[g.start] = e.to; } } catch (err) { /* no storage here */ }
}
function notesSave() { try { const j = {}; for (const g of SCRIPT_NOTES) if (NOTES.edits[g.start] != null) j[g.start] = { from: notesOrig(g), to: NOTES.edits[g.start] }; localStorage.setItem('gpumem-script-edits', JSON.stringify(j)); } catch (err) { /* no storage here */ } }
let notesGroups = null;
function notesData() {   // each heading's beats as indices into BEATS, and its narration (as edited, if it is) cut at the press markers
  if (notesGroups) return notesGroups;
  notesLoad();
  const idx = (n) => BEATS.findIndex((b) => b.n === n);
  notesGroups = SCRIPT_NOTES.map((g) => {
    const edited = NOTES.edits[g.start] != null, cut = (edited ? NOTES.edits[g.start] : g.lines.join('\n\n')).split(/\[(\d+[a-z]?\d?)\]/), segs = [{ n: g.start, text: cut[0] }];
    for (let i = 1; i < cut.length; i += 2) segs.push({ n: cut[i], text: cut[i + 1] || '' });
    return { ...g, edited, i0: idx(g.start), i1: idx(g.end), segs: segs.map((s) => ({ ...s, i: idx(s.n) })) };
  });
  return notesGroups;
}
const notesGroupOf = (i) => notesData().find((g) => g.i0 >= 0 && g.i0 <= i && i <= (g.i1 >= 0 ? g.i1 : g.i0));
const notesText = (s) => s.trim().replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\n\n/g, '<br><br>');
const notesShort = (s, n) => { const t = s.trim(); return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + ' …'; };   // a preview, cut at a word
const notesTime = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const notesEdited = () => notesData().filter((g) => g.edited);
const notesMarks = (s) => [...s.matchAll(/\[(\d+[a-z]?\d?)\]/g)].map((m) => m[1]);
function notesMarkProblems() {   // edited headings whose press marks are not the script's any more
  const out = [], list = (a) => a.map((n) => `[${n}]`).join(' ');
  for (const g of notesEdited()) {
    const a = notesMarks(notesOrig(g)), b = notesMarks(NOTES.edits[g.start]), gone = a.filter((n) => !b.includes(n)), added = b.filter((n) => !a.includes(n));
    if (gone.length || added.length) out.push(`${g.start}: ${[gone.length ? 'lost ' + list(gone) : '', added.length ? 'new ' + list(added) : ''].filter(Boolean).join(', ')}`);
  }
  return out;
}
const NOTES_BODY = `<div class="n-top"><header><div class="n-beat"></div><div class="n-count"></div><div class="n-clock"></div></header>
<div class="n-tools"><button type="button" class="n-mode"></button><button type="button" class="n-edit">Edit the words</button><span class="n-edn"></span><button type="button" class="n-copy" hidden>Copy edits</button><button type="button" class="n-drop" hidden>Discard edits</button><span class="n-warn"></span><span class="n-hint">Double-click the words to edit them · Esc when done</span></div>
<textarea class="n-out" readonly hidden></textarea></div>
<main class="n-words"></main><footer class="n-next"></footer>
<div class="n-keys">→ ← step &nbsp;·&nbsp; Space pause &nbsp;·&nbsp; E edit the words &nbsp;·&nbsp; T reset the time &nbsp;·&nbsp; Q full sharpness &nbsp;·&nbsp; Esc leave the video &nbsp;·&nbsp; M close</div>`;
const NOTES_CSS = `html,body{margin:0;background:#1C1B18;color:#EEEAE2;font:400 26px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.n-top{position:sticky;top:0;z-index:2;background:#1C1B18}
header{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:14px 32px;border-bottom:1px solid #2E2C27}
.n-beat b{font-size:42px;color:#6FD3A3;margin-right:14px;font-variant-numeric:tabular-nums}.n-beat span{color:#DCD7CC;font-size:22px}
.n-beat i{display:block;font-style:normal;color:#6F6A60;font-size:15px}
.n-count{color:#948E82;font-size:20px;font-variant-numeric:tabular-nums}.n-count i{margin-left:12px;font-style:normal;color:#6FD3A3}.n-count b{margin-left:12px;padding:4px 12px;border-radius:999px;background:#6FD3A3;color:#1C1B18;font-size:17px;font-weight:600}
.n-clock{text-align:right;font-variant-numeric:tabular-nums}.n-clock b{font-size:30px;font-weight:500}.n-clock span{display:block;color:#948E82;font-size:15px}
.n-tools{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:9px 32px;border-bottom:1px solid #2E2C27;font-size:15px;color:#948E82}
.n-tools button{font:inherit;color:#EEEAE2;background:#26241F;border:1px solid #47443D;border-radius:8px;padding:5px 14px;cursor:pointer}.n-tools button:hover{border-color:#6FD3A3}
.n-tools .n-copy{background:#6FD3A3;border-color:#6FD3A3;color:#1C1B18;font-weight:600}.n-edn{color:#F0B45A}.n-warn{color:#F2646A}.n-hint{margin-left:auto;color:#6F6A60}
.n-out{display:block;box-sizing:border-box;width:calc(100% - 64px);height:170px;margin:10px 32px;padding:10px 12px;background:#141311;color:#DCD7CC;border:1px solid #47443D;border-radius:8px;font:400 14px/1.5 ui-monospace,Menlo,monospace}
.n-out[hidden]{display:none}
main{padding:30px 40px 36px;max-width:1150px}
.n-par{margin:0 0 0 -8px;outline:none;border-radius:8px;padding:6px 8px}.n-par[contenteditable="true"]{background:rgba(255,255,255,.05);box-shadow:0 0 0 2px #6FD3A3;cursor:text}
.past{color:#A59F94}.later{color:#CFC9BD}
.now{color:#FFFDF9;font-size:34px;background:rgba(111,211,163,.13);border-radius:6px;padding:2px 5px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.mark{display:inline-block;font-size:15px;line-height:1;padding:5px 9px;margin:0 6px;border-radius:999px;border:1px solid #47443D;color:#948E82;vertical-align:middle;font-variant-numeric:tabular-nums}
.mark.next{background:#6FD3A3;border-color:#6FD3A3;color:#1C1B18;font-weight:600}
.note{color:#A59F94;font-style:italic;font-size:21px;margin:0 0 18px}
.n-g{margin:0 0 26px;padding-left:14px;border-left:3px solid transparent}.n-g.cur{border-left-color:#6FD3A3}.n-g .n-par{font-size:22px}.n-g .now{font-size:26px}
.n-h{font-size:15px;color:#6F6A60;cursor:pointer;margin-bottom:2px}.n-h b{color:#6FD3A3;font-size:18px;margin-right:10px;font-variant-numeric:tabular-nums}.n-h:hover b{text-decoration:underline}
.n-h u,.n-beat u{text-decoration:none;margin-left:10px;padding:2px 8px;border-radius:999px;background:#F0B45A;color:#1C1B18;font-size:12px;font-weight:600;vertical-align:middle}
footer{margin:0 40px;padding:16px 0 10px;border-top:1px solid #2E2C27;color:#A59F94;font-size:22px;max-width:1150px}footer b{color:#CFC9BD;font-weight:500}
.n-keys{color:#47443D;font-size:14px;padding:6px 40px 18px}`;
// Is this key for the words being edited, not for the video? Esc ends the editing; Enter starts a new line.
function notesTyping(e) {
  const t = e.target, p = t && t.closest ? t.closest('.n-par, textarea, input') : null;
  if (!p || (p.classList.contains('n-par') && !p.isContentEditable)) return false;
  if (e.key === 'Escape') { e.preventDefault(); p.blur(); }
  else if (e.key === 'Enter' && p.classList.contains('n-par')) { e.preventDefault(); p.ownerDocument.execCommand('insertLineBreak'); }
  return true;
}
// A paragraph becomes editable: at the double click that asked for it (the word it chose stays chosen), or with the
// caret before the lit words (E, the button).
function notesEditPar(p, atNow) {
  p.setAttribute('contenteditable', 'true'); p.focus();
  if (!atNow) return;
  const d = p.ownerDocument, r = d.createRange(), s = d.defaultView.getSelection();
  r.selectNodeContents(p.querySelector('.now') || p); r.collapse(true); s.removeAllRanges(); s.addRange(r);
}
function notesEditStart() {
  const root = notesRoot(); if (!root) return;
  if (NOTES.win && !NOTES.win.closed) { try { NOTES.win.focus(); } catch (err) { /* the keys may stay with the page */ } }
  const p = root.querySelector(NOTES.all ? '.n-g.cur .n-par' : '.n-par'); if (p) notesEditPar(p, true);
}
function notesWire(host) {   // the clicks and the typing, once for a window or the panel
  const par = (e) => (e.target && e.target.closest ? e.target.closest('.n-par') : null);
  host.addEventListener('dblclick', (e) => { const p = par(e); if (p && !p.isContentEditable) notesEditPar(p, false); });
  host.addEventListener('input', (e) => { const p = par(e); if (p) notesTyped(p); });
  host.addEventListener('focusout', (e) => { const p = par(e); if (p) { p.removeAttribute('contenteditable'); NOTES.dirty = true; } });   // drawn again, with the words as they are now
  host.addEventListener('focusout', (e) => { if (e.target && e.target.classList && e.target.classList.contains('n-out')) e.target.hidden = true; });   // the copied text goes when it is left (Esc, or a click elsewhere)
  host.addEventListener('paste', (e) => { const p = par(e); if (!p || !p.isContentEditable) return; const text = (e.clipboardData || { getData: () => '' }).getData('text/plain'); if (!text) return; e.preventDefault(); p.ownerDocument.execCommand('insertText', false, text.replace(/\s*\n\s*/g, ' ')); });   // as plain words
  host.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    if (t.closest('.n-mode')) { NOTES.all = !NOTES.all; NOTES.jump = NOTES.dirty = true; notesTick(true); }
    else if (t.closest('.n-edit')) notesEditStart();
    else if (t.closest('.n-copy')) notesCopy();
    else if (t.closest('.n-drop')) {   // asked twice: it cannot be taken back
      if (!NOTES.sure || performance.now() - NOTES.sure > 4000) { NOTES.sure = performance.now(); t.closest('.n-drop').textContent = 'Click again to discard'; return; }
      NOTES.sure = 0; NOTES.edits = {}; notesGroups = null; notesSave(); NOTES.dirty = true; notesTick(true);
    }
    else if (t.closest('.n-h')) { const i = +t.closest('.n-h').dataset.i; if (i >= 0) { if (!PRES.on) setPresent(true, i); else presGo(i, false); } }
  });
}
// An edited paragraph, back as the script has it: the words, with [n] where each press mark stands.
function notesRead(p) {
  let s = '';
  const walk = (node) => node.childNodes.forEach((c) => {
    if (c.nodeType === 3) s += c.nodeValue;
    else if (c.nodeType === 1) { if (c.classList.contains('mark')) { if (c.dataset.n) s += ` [${c.dataset.n}] `; } else if (c.tagName === 'BR') s += '\n'; else { const block = /^(DIV|P)$/.test(c.tagName); if (block) s += '\n'; walk(c); if (block) s += '\n'; } }
  });
  walk(p);
  return notesCanon(s);
}
function notesTyped(p) {
  const g = notesData()[+p.dataset.g]; if (!g) return;
  const src = notesRead(p);
  if (src === notesOrig(g)) delete NOTES.edits[g.start]; else NOTES.edits[g.start] = src;
  notesGroups = null; notesSave(); notesBar(notesRoot());
  const sec = p.closest('.n-g'), tag = sec ? sec.querySelector('.n-h u') : null; if (tag) tag.hidden = NOTES.edits[g.start] == null;
}
// The edited headings as script.md has them, to paste back.
function notesEditsText() {
  const E = notesEdited(); if (!E.length) return '';
  return `Transcript edits, GPU memory video (${E.length} heading${E.length > 1 ? 's' : ''})\n\n` + E.map((g) => `**${g.start}.${g.end !== g.start ? `–${g.end}.` : ''}**\n` + NOTES.edits[g.start].split('\n\n').map((l) => '> ' + l).join('\n')).join('\n\n') + '\n';
}
function notesCopy() {
  const root = notesRoot(), out = root && root.querySelector('.n-out'), text = notesEditsText(); if (!out || !text) return;
  out.value = text; out.hidden = false; out.focus(); out.select();
  const say = (t) => { const n = root.querySelector('.n-edn'); if (n) n.textContent = t; };
  let ok = false; try { ok = out.ownerDocument.execCommand('copy'); } catch (err) { ok = false; }
  if (ok) say('copied: paste it to Claude');
  else { try { navigator.clipboard.writeText(text).then(() => say('copied: paste it to Claude'), () => say('select the text below and copy it')); } catch (err) { say('select the text below and copy it'); } }
}
function notesBar(root) {   // the bar: which view, how many headings are edited, marks lost or gained
  if (!root) return; const q = (c) => root.querySelector(c), n = notesEdited().length, bad = notesMarkProblems();
  if (q('.n-mode')) q('.n-mode').textContent = NOTES.all ? 'Follow the video' : 'Whole transcript';
  if (q('.n-edn')) q('.n-edn').textContent = n ? `${n} heading${n > 1 ? 's' : ''} edited` : '';
  if (q('.n-warn')) q('.n-warn').textContent = bad.length ? 'press marks changed in ' + bad.join('; ') : '';
  if (q('.n-copy')) q('.n-copy').hidden = !n;
  if (q('.n-drop')) { q('.n-drop').hidden = !n; if (!NOTES.sure || performance.now() - NOTES.sure > 4000) q('.n-drop').textContent = 'Discard edits'; }
  if (!n && q('.n-out')) q('.n-out').hidden = true;
}
function notesToggle() {
  if (notesOpen()) { notesClose(); return; }
  let w = null;
  if (!matchMedia('(hover: none)').matches) { try { w = window.open('', 'gpumemnotes', 'popup,width=1040,height=760'); } catch (err) { w = null; } }
  if (w) {
    NOTES.win = w;
    w.document.open(); w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Notes · GPU memory video</title><style>${NOTES_CSS}</style></head><body>${NOTES_BODY}</body></html>`); w.document.close();
    w.document.addEventListener('keydown', (e) => onKey(e));   // its keys drive the page
    notesWire(w.document);
    try { window.focus(); } catch (err) { /* the browser may keep the focus on the new window: its keys work too */ }
  } else {
    const p = $('notesPanel'); p.innerHTML = NOTES_BODY; p.hidden = false; NOTES.panel = true; document.body.classList.add('notes-on'); fitCanvas();
    if (!p.dataset.wired) { p.dataset.wired = '1'; notesWire(p); }
  }
  NOTES.t0 = NOTES.tb = performance.now(); NOTES.beat = NOTES.shown = -2; NOTES.state = ''; notesTick(true);
}
function notesClose() {
  if (NOTES.win && !NOTES.win.closed) NOTES.win.close();
  NOTES.win = null;
  if (NOTES.panel) { const p = $('notesPanel'); p.hidden = true; p.textContent = ''; NOTES.panel = false; document.body.classList.remove('notes-on'); fitCanvas(); }
}
const notesRoot = () => (NOTES.panel ? $('notesPanel') : NOTES.win && !NOTES.win.closed ? NOTES.win.document : null);
function notesResetTimer() { NOTES.t0 = NOTES.tb = performance.now(); notesTick(true); }
// The caret is in the words, in a window that has the keys: they are not drawn again under it.
function notesEditing(root) { const d = root.ownerDocument || root, a = d.activeElement; return !!(a && a.closest && a.closest('.n-par') && a.isContentEditable && d.hasFocus()); }
function notesTick(force = false) {
  if (NOTES.win && NOTES.win.closed) NOTES.win = null;
  const root = notesRoot(); if (!root) return;
  const now = performance.now();
  if ((PRES.beat !== NOTES.beat || NOTES.dirty) && !notesEditing(root)) {
    const moved = PRES.beat !== NOTES.shown; if (moved) NOTES.tb = now;
    NOTES.beat = NOTES.shown = PRES.beat; NOTES.dirty = false; notesRender(root, moved || NOTES.jump); NOTES.jump = false;
  }
  if (`${PRES.on}|${PRES.paused}|${FAST}` !== NOTES.state) notesCount(root);
  if (force || now - NOTES.tick > 250) {
    NOTES.tick = now; const c = root.querySelector('.n-clock');
    if (c) c.innerHTML = `<b>${notesTime(now - NOTES.t0)}</b><span>this beat ${notesTime(now - NOTES.tb)}</span>`;
    if (NOTES.sure && now - NOTES.sure > 4000) { NOTES.sure = 0; notesBar(root); }
  }
}
function notesCount(root) {   // where it is in the video, and a mark while it's paused
  const c = root.querySelector('.n-count'); NOTES.state = `${PRES.on}|${PRES.paused}|${FAST}`;
  if (c) c.innerHTML = `${clamp(PRES.beat, 0, BEATS.length - 1) + 1} / ${BEATS.length}${PRES.paused ? '<b>paused</b>' : ''}${FAST ? '' : '<i>full sharpness</i>'}${PRES.on ? '' : '<i>on the bench: V plays the video</i>'}`;
}
// A heading's words, to read and to edit: the press marks as chips between them. i: the beat the video is at.
function notesPar(G, gi, i, N) {
  const B = BEATS[i], mine = G.i0 >= 0 && G.i0 <= i && i <= (G.i1 >= 0 ? G.i1 : G.i0);
  const marked = G.segs.some((s) => s.n === B.n), now = !mine ? null : G.segs.find((s) => s.n === B.n && s.text.trim()) || (marked ? null : [...G.segs].reverse().find((s) => s.i >= 0 && s.i <= i && s.text.trim()));
  const nextMark = mine ? G.segs.find((s) => s.i > i) : null;
  let html = `<p class="n-par" data-g="${gi}" spellcheck="true" title="Double-click to edit">`;
  G.segs.forEach((s, k) => {
    if (k > 0) html += `<span class="mark${s === nextMark ? ' next' : ''}" data-n="${s.n}" contenteditable="false">${s === nextMark ? '▶ ' : ''}${s.n}</span>`;
    if (s.text.trim()) html += `<span class="${s === now ? 'now' : mine && s.i >= 0 && s.i < i ? 'past' : 'later'}">${notesText(s.text)}</span> `;
  });
  if (mine && !nextMark && N) html += `<span class="mark next" contenteditable="false">▶ ${N.n}</span>`;   // the next press is after the last words here (not one of this heading's marks)
  return { html: html + '</p>', marked, now };
}
// scroll: bring what is being said into view (a beat was pressed, or the view changed); otherwise the page stays where it is
function notesRender(root, scroll = true) {
  const i = clamp(PRES.beat, 0, BEATS.length - 1), B = BEATS[i], G = notesGroupOf(i), N = BEATS[i + 1], el = (c) => root.querySelector(c), data = notesData();
  if (!el('.n-words')) return;
  el('.n-beat').innerHTML = `<i>${notesText(G ? G.part : '')}</i><b>${B.n}</b><span>${notesText(B.name)}</span>${G && G.edited ? '<u>edited</u>' : ''}`;
  notesCount(root); notesBar(root);
  let html = '';
  if (NOTES.all) {   // the whole transcript, heading after heading
    data.forEach((g, gi) => { if (g.i0 < 0) return; html += `<section class="n-g${g === G ? ' cur' : ''}"><div class="n-h" data-i="${g.i0}" title="Go to this beat"><b>${g.start}${g.end !== g.start ? '–' + g.end : ''}</b>${notesText(g.part || '')}<u${g.edited ? '' : ' hidden'}>edited</u></div>${notesPar(g, gi, i, N).html}</section>`; });
  } else if (!G) html = `<p class="note">This beat has no heading in script.md.</p>`;
  else {
    // what to say now: this beat's words; if the script has no marker for it, the words it falls in (the latest before it)
    const P = notesPar(G, data.indexOf(G), i, N);
    if (!P.marked) html += `<p class="note">The script has no marker for this press: it falls somewhere in the lit words.</p>`;
    else if (!P.now) html += `<p class="note">No words for this press: press again when it has played.</p>`;
    html += P.html;
  }
  const sc = NOTES.panel ? $('notesPanel') : root.scrollingElement, y = sc ? sc.scrollTop : 0;
  el('.n-words').innerHTML = html;
  const NG = N && notesGroupOf(i + 1);
  el('.n-next').innerHTML = !N ? '<b>The end, for now.</b>' : NG && NG !== G
    ? `<b>Then ${N.n} · ${notesText(N.name)}:</b> ${notesText(notesShort((NG.segs.find((s) => s.n === N.n) || NG.segs[0]).text, 240))}`
    : `<b>Next press: ${N.n} · ${notesText(N.name)}</b>`;
  const at = NOTES.all ? el('.n-g.cur') : el('.now');
  if (scroll && at) at.scrollIntoView({ block: NOTES.panel && !NOTES.all ? 'nearest' : 'center' });
  else if (!scroll && sc) sc.scrollTop = y;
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
