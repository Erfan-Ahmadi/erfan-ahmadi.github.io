// ---------- another colour in place of the orange: six to choose from (Erfan, 26 Dec) ----------
// "you're using a lot of claude orange colors, use other colors for that, highlights and the pixel interlock stuff and
// anything else. give me 6 different colors to choose from"
// The orange is the page's accent (C.accent): the frame round a list, what lights up, the lock's two lines and its
// icons, the word that comes into the code card. Each tile draws the same stretch of the caches example (blue stores,
// pink takes the lock, reads, inserts, stores) with another colour in its place. The six keep clear of the three
// threads' colours (blue, yellow, pink). On this tab, "Use this colour on the whole page" puts the enlarged tile's
// colour everywhere, so the video can be watched in it.
// Erfan picked mint ("let's go with mint", 26 Dec): it is the page's accent now (C.accent in engine.js, --accent in
// shell.html). The tab stays as the record of the choice, and the picker as a way to look at another colour.
const ACCENTS = [['mint', '#6FD3A3'], ['teal', '#45C4C0'], ['lime', '#C5E063'], ['violet', '#A78BFA'], ['red', '#F2646A'], ['ivory', '#F3EFE6']];
const ACCENT0 = C.accent, ACCENT_WAS = '#F0784F', AC = { T: 11, from: 3.0, to: 7.0, key: 'gpu-memory-accent' };   // ACCENT0: the page's accent (mint); ACCENT_WAS: the orange it had
// "or maybe also add a color theme picker or something to choose from": the picker in the controls row (the page's
// own accent first, the other five, the orange it had, and any colour at all), and in the video the C key, which
// goes through them. The colour takes the accent's place on the stage and in the page round it, and is kept for the
// next visit where the browser allows; choosing the page's own again forgets it.
const accentAll = () => [ACCENTS.find(([, col]) => col.toLowerCase() === ACCENT0.toLowerCase()) || ['default', ACCENT0], ...ACCENTS.filter(([, col]) => col.toLowerCase() !== ACCENT0.toLowerCase()), ['orange', ACCENT_WAS]];
const accentName = () => (accentAll().find(([, col]) => col.toLowerCase() === C.accent.toLowerCase()) || ['custom'])[0];
function setAccent(col) {
  C.accent = col;
  try { document.documentElement.style.setProperty('--accent', col); } catch (err) { /* no page round the stage */ }
  try { if (col === ACCENT0) localStorage.removeItem(AC.key); else localStorage.setItem(AC.key, col); } catch (err) { /* nowhere to keep it: it lasts until the page is loaded again */ }
  const box = document.getElementById('accentPick'); if (!box) return;
  box.querySelectorAll('.sw').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.col.toLowerCase() === col.toLowerCase())));
  const any = document.getElementById('accentAny'); if (any) any.value = col;
}
function accentNext(step = 1) { const all = accentAll(), i = all.findIndex(([, col]) => col.toLowerCase() === C.accent.toLowerCase()); setAccent(all[(Math.max(i, 0) + step + all.length) % all.length][1]); }
function accentInit() {
  const box = document.getElementById('accentPick'); if (!box) return;
  for (const [name, col] of accentAll()) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.dataset.col = col; b.style.background = col; b.title = `${name} ${col}`; b.setAttribute('aria-label', `Accent colour: ${name}`);
    b.addEventListener('click', () => setAccent(col)); box.appendChild(b);
  }
  const any = document.createElement('input'); any.type = 'color'; any.id = 'accentAny'; any.title = 'Any other colour'; any.setAttribute('aria-label', 'Accent colour: any other'); any.addEventListener('input', () => setAccent(any.value)); box.appendChild(any);
  let kept = null; try { kept = localStorage.getItem(AC.key); } catch (err) { /* nothing kept */ }
  setAccent(/^#[0-9a-f]{6}$/i.test(kept || '') ? kept : ACCENT0);
}
function drawAccent(ctx, t, i) {
  const was = C.accent; C.accent = ACCENTS[i][1];
  try {
    const e = lerp(AC.from, AC.to, clamp((t - 0.6) / (AC.T - 1.6), 0, 1));
    ctx.save(); ctx.translate(-(TH.card.cx - W / 2), 0);
    thDraw(ctx, { a: wFade(t, AC.T), in: 1, pool: 1, frag: [1, 1, 1], all: 1, focus: 1, cards: 1, run: { ...exampleRun(e), lock: 1, icons: 1, a: 1 }, low: 1, side: 1, time: t, rule: false, listA: 1, tier: 1, copies: 0, full: 0, copyA: 0 });
    ctx.restore();
  } finally { C.accent = was; }
}
ACCENTS.forEach(([name, col], i) => defWay('w-accent', `${name}  ${col}${col.toLowerCase() === ACCENT0.toLowerCase() ? '  (in the video)' : ''}`, AC.T, (ctx, t) => drawAccent(ctx, t, i)));
