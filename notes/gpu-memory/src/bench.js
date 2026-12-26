// ---------- the bench: the animations to try, one scene each ----------
// The page opens here, as the volumetrics page does: separate scenes, each a place to try an animation, not in the
// video's order; what works goes into the video (V plays it). A scene has its settings (st, from defaults), a draw
// function, its loop (period: its length in seconds; onLoop: what changes from one loop to the next), the moments ← and
// → step between, and its buttons and settings under the stage. Its clock, st.t, runs only while it is the one showing,
// at the speed under the stage, and stops while paused (Space).
const scenes = {}, ORDER = [];
const BENCH = { paused: false, speed: 1 };
let cur = null;
function defScene(def) { def.st = def.defaults(); def.st.t = 0; scenes[def.id] = def; ORDER.push(def.id); return def; }
const benchPeriod = (sc) => (sc.period ? sc.period(sc.st) : Infinity);
function benchStep(dt) {
  if (!cur || BENCH.paused) return;
  const st = cur.st, T = benchPeriod(cur);
  st.t += dt * BENCH.speed; st.clock = (st.clock || 0) + dt * BENCH.speed;   // clock never starts over: for what keeps looping inside a scene
  while (st.t >= T) { st.t -= T; if (cur.onLoop) cur.onLoop(st); }
}
// ← and →: to the scene's next or previous moment, paused there
function benchMoment(dir) {
  const m = cur.moments ? cur.moments(cur.st) : null; if (!m || !m.length) return;
  const t = cur.st.t, eps = 0.02;
  let to = dir > 0 ? m.find((v) => v > t + eps) : [...m].reverse().find((v) => v < t - eps);
  if (to == null) to = dir > 0 ? m[0] : m[m.length - 1];
  cur.st.t = to; BENCH.paused = true;
}
// A w x h drawing, as large as fits in the stage's rect r, centred.
function benchFit(ctx, w, h, r, fn) { const f = fitBox(w, h, r); ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.s, f.s); fn(); ctx.restore(); }
const RESTART = { id: 'restart', label: 'Restart', primary: true, run: (st) => { st.t = 0; } };

const ORD = ['first', 'second', 'third', 'fourth'];
const PERMS = (() => { const out = []; const go = (a, rest) => { if (!rest.length) out.push(a); rest.forEach((v, i) => go([...a, v], rest.filter((_, j) => j !== i))); }; go([], [0, 1, 2, 3]); return out; })();
const otherOrder = (order) => { const now = order.join(), pick = PERMS.filter((p) => p.join() !== now); return pick[Math.floor(Math.random() * pick.length)].slice(); };
function setOrder(st, order) { st.order = order; st.sel = -1; st.t = 0; }
const btween = (st, key, to, dur) => tween(st, key, to, dur, { tag: 'bench' });

// ---- the parts of the transparency section, each with its ways of showing it (ways*.js) ----
// A part's scene shows all its ways as tiles, or one of them alone: click a tile, pick it under the stage, or press its letter.
function defWaysScene(id, tab) {
  const ways = WAYS[id], one = (st) => (st.way === 'all' ? null : ways[+st.way]);
  defScene({
    id, tab, ways,
    defaults: () => ({ way: 'all' }),
    period: (st) => (one(st) ? one(st).T : Infinity),
    moments: (st) => (one(st) && one(st).moments ? one(st).moments() : null),
    draw: (ctx, st) => drawWays(ctx, st, id),
    click: (st, x, y) => waysClick(st, id, x, y),
    actions: [RESTART, { id: 'all', label: 'All side by side', run: (st) => { st.way = 'all'; st.t = 0; } },
      { id: 'next', label: 'Next way', run: (st) => { st.way = String(st.way === 'all' ? 0 : (+st.way + 1) % ways.length); st.t = 0; } }],
    params: [{ type: 'select', key: 'way', label: 'Showing · click a tile, or press its letter', options: [['all', 'all of them, side by side'], ...ways.map((w, i) => [String(i), `${wayLetter(i)} · ${w.name}`])], restart: true }],
  });
}
for (const [id, tab] of WAY_PARTS) defWaysScene(id, tab);

// ---- blending order: the same scene drawn in other orders, with traditional blending and without ----
defScene({
  id: 'blend', tab: 'Blending order',
  defaults: () => ({ ...BL_CFG() }),
  period: (st) => blPlan(st).T,
  onLoop: (st) => { if (st.every) st.orders = st.orders.map(otherOrder); },
  moments: (st) => blMoments(st),
  draw: (ctx, st) => drawBlend(ctx, st.t, st),
  actions: [
    RESTART,
    { id: 'copy', label: 'Copy down', run: (st) => { st.focus = 0; st.t = 0; btween(st, 'copies', 1, 1.0); } },
    // Erfan's guide for 13: focus on the first one, remove the duplicates, then many different orders fading in
    { id: 'focus', label: 'Focus on the first', run: async (st) => {
      await btween(st, 'focus', 1, 0.6); await btween(st, 'copies', 0, 1.1);
      Object.assign(st, { focus: 0, mode: 'oit', every: true, t: 0 });
    } },
    { id: 'three', label: 'Back to three', run: (st) => { Object.assign(st, { mode: 'traditional', every: false, focus: 0, orders: BL_CFG().orders, t: 0 }); btween(st, 'copies', 1, 0.9); } },
  ],
  params: [
    { type: 'select', key: 'mode', label: 'Blending', options: [['traditional', 'traditional, in the order drawn'], ['oit', 'order-independent']] },
    { type: 'select', key: 'show', label: 'Order-independent screen', options: [['live', 'blends in as they come'], ['end', 'all at once, at the end']] },
    { type: 'check', key: 'every', label: 'New orders every loop' },
    { type: 'range', key: 'fade', label: 'Fade-in (s)', min: 0.1, max: 1.5, step: 0.05, fmt: (v) => v.toFixed(2) },
    { type: 'range', key: 'gap', label: 'Time between quads (s)', min: 0.3, max: 2, step: 0.05, fmt: (v) => v.toFixed(2) },
  ],
});

// ---- 2. order-independent transparency: the pixel's array ----
defScene({
  id: 'oit', tab: 'Transparency',
  // as Part 2 tells it: one object at a time straight into the array, yellow drawn first and then blue, near and far marked
  defaults: () => ({ ...OIT_CFG(), order: [1, 0, 3, 2], via: 'direct', nums: 'quads', nearFar: true, every: false, sel: -1 }),
  period: (st) => oitPlan(st).T,
  onLoop: (st) => {
    st.hist.push(oitOutcome(st)); if (st.hist.length > 5) st.hist.shift();   // what the loop that just ended left in the pixel
    if (st.sync === 'none') st.race++;                                        // every loop its own race
    if (st.every) { st.order = otherOrder(st.order); st.sel = -1; }
  },
  moments: (st) => oitMoments(st),
  draw: (ctx, st) => benchFit(ctx, OIT.w, oitGeo(st).h, [60, 30, 1800, 1020], () => drawOit(ctx, st.t, st)),
  actions: [
    RESTART,
    // the outline's sections, one press each
    { id: 'walk', label: 'Straight into the array', run: (st) => Object.assign(st, { via: 'direct', sync: 'turns', nums: 'quads', nearFar: true, history: false, hist: [], t: 0 }) },
    { id: 'turns', label: 'Threads, one at a time', run: (st) => Object.assign(st, { via: 'threads', emit: 'each', sync: 'turns', nums: 'threads', nearFar: false, hist: [], t: 0 }) },
    { id: 'race', label: 'Threads, all at once', run: (st) => Object.assign(st, { via: 'threads', emit: 'all', sync: 'none', race: 0, nums: 'threads', nearFar: false, history: true, hist: [], t: 0 }) },
    { id: 'shuffle', label: 'Shuffle the order', run: (st) => setOrder(st, otherOrder(st.order)) },
    { id: 'front', label: 'Front to back', run: (st) => setOrder(st, [0, 1, 2, 3]) },
    { id: 'back', label: 'Back to front', run: (st) => setOrder(st, [3, 2, 1, 0]) },
  ],
  params: [
    { type: 'order', label: 'Draw order · click two to swap' },
    { type: 'check', key: 'every', label: 'New order every loop' },
    { type: 'select', key: 'via', label: 'The points go', options: [['direct', 'straight into the array, one object at a time'], ['threads', 'to threads, which insert them']], restart: true },
    { type: 'check', key: 'nearFar', label: 'Near and far along the array' },
    { type: 'select', key: 'sync', label: 'The threads', options: [['turns', 'take turns: one at a time'], ['none', 'no sync: some at the same time']], restart: true },
    { type: 'check', key: 'history', label: 'The pixel over the last loops' },
    { type: 'select', key: 'emit', label: 'With threads, the points leave', options: [['each', 'as each quad is drawn'], ['all', 'once all four are drawn']], restart: true },
    { type: 'select', key: 'nums', label: 'Numbers', options: [['threads', 'on the quads, carried to the threads'], ['array', 'and on into the array'], ['quads', 'on the quads only'], ['off', 'off']] },
    { type: 'range', key: 'fade', label: 'Fade-in (s)', min: 0.1, max: 1.5, step: 0.05, fmt: (v) => v.toFixed(2) },
    { type: 'range', key: 'gap', label: 'Time between quads (s)', min: 0.3, max: 2, step: 0.05, fmt: (v) => v.toFixed(2) },
  ],
});

// ---- 3. what he saw: the flickering pixels ----
defScene({
  id: 'flicker', tab: 'Flickering pixels',
  defaults: () => ({ rate: 0.5, hz: 9, beside: false }),
  draw: (ctx, st) => {
    if (!st.beside) { drawFlicker(ctx, [660, 240, 600, 600], 1, st.t, st); return; }
    drawFlicker(ctx, [250, 240, 600, 600], 1, st.t, { rate: 0 });
    drawFlicker(ctx, [1070, 240, 600, 600], 1, st.t, st);
  },
  actions: [],
  params: [
    { type: 'range', key: 'rate', label: 'Chance a pixel loses a layer', min: 0, max: 1, step: 0.02, fmt: (v) => `${Math.round(v * 100)}% a tick` },
    { type: 'range', key: 'hz', label: 'Ticks a second', min: 1, max: 30, step: 1, fmt: (v) => String(v) },
    { type: 'check', key: 'beside', label: 'The right picture beside it' },
  ],
});

// ---- 4. half of the story: "order", and the question mark (outline H) ----
defScene({
  id: 'half', tab: 'Half of the story',
  defaults: () => ({}),
  period: () => HS.T,
  moments: () => [0, 6.5, 11.8],
  draw: (ctx, st) => drawHalf(ctx, st.t, st.clock || 0),
  actions: [RESTART],
  params: [],
});

// ---- 5. the memory model opens up (outline I) ----
defScene({
  id: 'memory', tab: 'Memory model',
  defaults: () => ({}),
  period: () => MG.T,
  moments: () => mgMoments(),
  draw: (ctx, st) => drawMemModel(ctx, st.t),
  actions: [RESTART],
  params: [],
});

// ---- 6. coherency: what each thread sees (outline L) ----
defScene({
  id: 'coherency', tab: 'Coherency',
  defaults: () => ({ ...CO_CFG() }),
  period: (st) => coPlan(st).T,
  onLoop: (st) => { st.n++; },   // with a write that stays in its cache, the other one lands last
  moments: (st) => coMoments(st),
  draw: (ctx, st) => drawCoherency(ctx, st.t, st),
  actions: [RESTART],
  params: [
    { type: 'select', key: 'mode', label: 'What happens', options: [['stays', 'a write stays in its cache'], ['stale', 'a read of an old copy'], ['coherent', 'coherent: writes sent on, reads from memory']], restart: true },
  ],
});

// ---- 7. the chained scan ----
defScene({
  id: 'scan', tab: 'Chained scan',
  defaults: () => ({ ...SCAN_CFG() }),
  period: (st) => scanPlan(st).T,
  moments: (st) => scanMoments(st),
  draw: (ctx, st) => benchFit(ctx, SCAN.w, scanGeo(st).h, [160, 40, 1600, 1000], () => drawScan(ctx, st.t, st)),
  actions: [RESTART],
  params: [
    { type: 'select', key: 'mode', label: 'Inside each block', options: [['net', 'a scan network, round by round'], ['serial', 'one running sum after another']], restart: true },
  ],
});

// ---- three quads: sorting objects is not enough (script beats 25 to 28f) ----
defScene({
  id: 'quads', tab: 'Three quads',
  defaults: () => ({ image: 'drawn' }),
  period: () => TQT.T,
  moments: () => tqMoments(),
  draw: (ctx, st) => drawQuads(ctx, st.t, st),
  actions: [RESTART],
  params: [
    { type: 'select', key: 'image', label: 'The image on the right', options: [['drawn', 'as drawn: back to front, object by object'], ['exact', 'as it should look: every pixel in its own order']] },
  ],
});

// ---- the castle, drawn here with WebGPU (lego.js): what the video's castle beats are made of ----
const CASTLE_CFG = () => ({ mode: 'racy', orbit: true, yaw: LEGO.VIEW0.yaw, frozen: null, reveal: 1, lift: 0, pixel: 2, k: 4, spin: 0, opacity: 20 });
defScene({
  id: 'castle', tab: 'Castle',
  defaults: CASTLE_CFG,
  draw: (ctx, st) => {
    const now = st.clock || 0, dt = Math.max(0, now - (st.seen ?? now)); st.seen = now;
    if (st.orbit && !(st.reveal > 0 && st.reveal < 1)) st.yaw += PRES_LEGO.rate * dt;   // the camera holds still while the pieces come in
    const ok = drawLego(ctx, [0, 0, W, H], { mode: st.mode, yaw: st.yaw, sortYaw: st.frozen ?? undefined, reveal: st.reveal, lift: st.lift, pixel: +st.pixel, k: +st.k, spin: st.spin, opacity: st.opacity });
    if (!ok) wText(ctx, LEGO.state === 'failed' ? `The castle can\u2019t be drawn here: ${LEGO.why}.` : 'Loading the castle\u2026', W / 2, H / 2, { px: 34, align: 'center' });
  },
  actions: [
    { id: 'replay', label: 'Pieces appear in drawing order', primary: true, run: (st) => { st.lift = 0; st.reveal = 0.0001; tween(st, 'reveal', 1, PRES_LEGO.appear, { ease: linear, tag: 'bench' }); } },
    { id: 'freeze', label: 'Freeze the sort', run: (st) => { st.frozen = st.frozen == null ? st.yaw : null; } },
    { id: 'other', label: 'Go to the other side', run: (st) => { st.orbit = false; btween(st, 'yaw', st.yaw + Math.PI, 2.6); } },
    { id: 'lift', label: 'Pieces leave upwards', run: (st) => { st.reveal = 1; st.lift = 0; tween(st, 'lift', 1, PRES_LEGO.leave, { ease: linear, tag: 'bench' }); } },
    { id: 'back', label: 'Bring it back', run: (st) => { st.lift = 0; st.reveal = 1; } },
  ],
  params: [
    { type: 'select', key: 'mode', label: 'Drawn with', options: [['racy', 'MLAB, no interlock (the flicker)'], ['sorted', 'ordinary blending, pieces sorted back to front'], ['random', 'ordinary blending, pieces in a random order']] },
    { type: 'check', key: 'orbit', label: 'The camera goes round' },
    { type: 'select', key: 'pixel', label: 'Resolution', options: [['1', 'full'], ['2', '1/2'], ['3', '1/3'], ['4', '1/4']] },
    { type: 'select', key: 'k', label: 'MLAB layers', options: [['2', '2'], ['4', '4'], ['8', '8']] },
    { type: 'range', key: 'spin', label: 'MLAB race window', min: 0, max: 256, step: 8, fmt: (v) => '+' + v },
    { type: 'range', key: 'opacity', label: 'Opacity', min: 5, max: 60, step: 1, fmt: (v) => v + '%' },
  ],
});

// ---- Erfan's Lego artifact, live ----
// Not drawn here: the app shows the artifact itself in place of the stage (embedShow). Where that can't run, such as the
// built page opened from disk, a link to it shows instead.
defScene({
  id: 'lego', tab: 'Lego (live)', embed: { link: 'https://claude.ai/artifact/Q9YCBmNM7JR2mPQV1FpUF9', title: 'MLAB without an interlock' },
  defaults: () => ({}),
  draw: () => {},
  actions: [],
  params: [],
});

// ---- numbers in the lists (ways-index.js): designs to choose from, at the end so that the tabs before it keep their numbers ----
defWaysScene('w-index', 'Numbers in the lists');
defWaysScene('w-lock', 'The lock');
defWaysScene('w-cache', 'Cache layout');
defWaysScene('w-view', 'CPU and GPU views');
defWaysScene('w-accent', 'Accent colour');
// on that tab: put the enlarged tile's colour in place of the orange everywhere, to watch the video in it; and back
scenes['w-accent'].actions.push(
  { id: 'use', label: 'Use this colour on the whole page', run: (st) => { if (st.way !== 'all') setAccent(ACCENTS[+st.way][1]); } },
  { id: 'own', label: 'Back to the page\u2019s own (mint)', run: () => setAccent(ACCENT0) });
defWaysScene('w-pend', 'Write not in memory');
// on that tab: put the enlarged tile's way into the video (until the page is loaded again), to see it there at press 51e4
scenes['w-pend'].actions.push({ id: 'use', label: 'Use the enlarged way in the video', run: (st) => { if (st.way !== 'all') EX.pend = PD.kinds[+st.way]; } });
defWaysScene('w-fast', 'Faster turn');
// on that tab: put the enlarged tile's way into the video's standing loops (until the page is loaded again)
scenes['w-fast'].actions.push({ id: 'use', label: 'Use the enlarged way in the video', run: (st) => { if (st.way !== 'all') HUB.fast = FT.kinds[+st.way]; } });

// ---- the controls under the stage ----
const live = [];   // small callbacks that keep the controls in step with the scene, run every frame
const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
function control(sc, p) {
  const st = sc.st, id = `p-${sc.id}-${p.key || p.type}`, set = (v) => { st[p.key] = v; if (p.restart) st.t = 0; };
  const name = () => { const s = mk('span'); s.textContent = p.label; return s; };
  if (p.type === 'range') {
    const lab = mk('label', 'rng'), out = mk('output'), inp = mk('input');
    Object.assign(inp, { type: 'range', id, min: p.min, max: p.max, step: p.step }); inp.value = st[p.key];
    const show = () => { out.textContent = p.fmt ? p.fmt(+inp.value) : inp.value; };
    inp.addEventListener('input', () => { set(+inp.value); show(); });
    show(); lab.append(name(), out, inp);
    live.push(() => { if (document.activeElement !== inp && Math.abs(+inp.value - st[p.key]) > p.step / 2) { inp.value = st[p.key]; show(); } });
    return lab;
  }
  if (p.type === 'select') {
    const lab = mk('label', 'sel'), s = mk('select'); s.id = id;
    for (const [v, t] of p.options) s.add(new Option(t, v));
    s.value = st[p.key]; s.addEventListener('change', () => set(s.value));
    lab.append(name(), s);
    live.push(() => { if (document.activeElement !== s && s.value !== String(st[p.key])) s.value = st[p.key]; });
    return lab;
  }
  if (p.type === 'check') {
    const lab = mk('label', 'chk'), inp = mk('input'); inp.type = 'checkbox'; inp.id = id; inp.checked = !!st[p.key];
    inp.addEventListener('change', () => set(inp.checked));
    lab.append(inp, document.createTextNode(p.label));
    live.push(() => { if (inp.checked !== !!st[p.key]) inp.checked = !!st[p.key]; });
    return lab;
  }
  if (p.type === 'order') {
    // the four quads in the order they are drawn, each in its colour with its number: click one, then another, to swap them
    const box = mk('div', 'order'), row = mk('span', 'ochips');
    let sig = '';
    const chips = [0, 1, 2, 3].map((k) => {
      const b = mk('button', 'ochip'); b.type = 'button'; b.id = `${id}-${k}`;
      b.addEventListener('click', () => {
        if (st.sel < 0) st.sel = k;
        else if (st.sel === k) st.sel = -1;
        else { const o = st.order.slice(); [o[st.sel], o[k]] = [o[k], o[st.sel]]; setOrder(st, o); }
        paint();
      });
      row.appendChild(b); return b;
    });
    const paint = () => {
      sig = st.order.join() + '|' + st.sel;
      chips.forEach((b, k) => {
        const q = st.order[k]; b.style.background = OIT.cols[q]; b.textContent = String(k + 1);
        b.title = `The ${OIT.names[q].toLowerCase()} quad is drawn ${ORD[k]}`; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', String(st.sel === k));
      });
    };
    paint(); live.push(() => { if (st.order.join() + '|' + st.sel !== sig) paint(); });
    box.append(name(), row);
    return box;
  }
  return mk('span');
}
function buildDock() {
  live.length = 0; const anims = $('anims'), params = $('params'); anims.textContent = ''; params.textContent = '';
  for (const a of cur.actions) {
    const b = mk('button', 'btn' + (a.primary ? ' primary' : '')); b.type = 'button'; b.id = `a-${cur.id}-${a.id}`; b.textContent = a.label;
    b.addEventListener('click', () => { BENCH.paused = false; a.run(cur.st); }); anims.appendChild(b);
  }
  for (const p of cur.params) params.appendChild(control(cur, p));
}
function buildTabs() {
  const tabs = $('tabs'); tabs.textContent = ''; $('lastKey').textContent = String(ORDER.length);
  ORDER.forEach((id, i) => {
    const b = mk('button', 'tab'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.scene = id;
    const n = mk('span', 'n'); n.textContent = String(i + 1); b.append(n, document.createTextNode(scenes[id].tab));
    b.addEventListener('click', () => setScene(id)); tabs.appendChild(b);
  });
}
// quiet: leave the address as it is (it may be asking for the video: #present)
function setScene(id, quiet = false) {
  cur = scenes[id] || scenes[ORDER[0]];
  for (const b of $('tabs').children) b.setAttribute('aria-selected', String(b.dataset.scene === cur.id));
  cv.style.cursor = cur.click ? 'pointer' : '';
  buildDock();
  embedShow(PRES.on ? null : cur.embed);
  try { if (!quiet && location.hash !== '#' + cur.id) history.replaceState(null, '', '#' + cur.id); } catch (err) { /* the viewer may not allow it */ }
}
// A scene can be another artifact, shown live in place of the stage: the app's embed draws it into the element. Its
// children, a line and a link, are what shows where embeds don't run. Leaving the scene takes the embed away again.
let embedLive = null, embedEl = null;
async function embedShow(spec) {
  const host = $('embedHost');
  if (embedLive) { try { embedLive.remove(); } catch (err) { /* already gone */ } embedLive = null; }
  host.textContent = ''; host.hidden = !spec; embedEl = null;
  if (!spec) return;
  const el = mk('div', 'embed'), note = mk('p'), a = mk('a'); el.title = spec.title;
  note.textContent = 'This tab shows the artifact itself, live, when the page is open in the Claude app.';
  a.href = spec.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = `Open \u201c${spec.title}\u201d`;
  el.append(note, a); host.appendChild(el); embedEl = el;
  try {
    const embed = await globalThis.claude?.use?.('embed');
    if (!embed?.render || embedEl !== el) return;
    const live = await embed.render(el, { server: 'Artifacts', tool: 'render_artifact', input: { slug: spec.link }, theme: 'dark' });
    if (embedEl !== el) { live?.remove?.(); return; }   // the scene was left while it loaded
    embedLive = live;
  } catch (err) { console.error(err); }
}
let infoSig = '';
function benchLive() {
  for (const f of live) f();
  const T = benchPeriod(cur), sig = `${cur.st.t.toFixed(1)}|${BENCH.paused}`;
  if (sig !== infoSig) {
    infoSig = sig;
    $('stepinfo').textContent = (Number.isFinite(T) ? `${cur.st.t.toFixed(1)} s of ${T.toFixed(1)}` : '') + (BENCH.paused ? ' · paused' : '');
    $('pauseBtn').textContent = BENCH.paused ? 'Play' : 'Pause';
  }
}
// H (or Hide controls): nothing but the stage, to record a scene; H, Esc or the corner button brings the rest back.
function setClean(on) { document.body.classList.toggle('clean', on); $('showBtn').hidden = !(on || PRES.on); fitCanvas(); }
function benchInit() {
  buildTabs();
  $('pauseBtn').addEventListener('click', () => { BENCH.paused = !BENCH.paused; });
  $('speed').addEventListener('input', (e) => { BENCH.speed = +e.target.value; $('speedOut').textContent = `${BENCH.speed.toFixed(2)}×`; });
  $('presentBtn').addEventListener('click', () => setPresent(true));
  $('notesBtn').addEventListener('click', () => notesToggle());
  $('hideBtn').addEventListener('click', () => setClean(true));
  $('fsBtn').addEventListener('click', () => toggleFull());
  cv.addEventListener('click', (e) => {
    if (PRES.on || !cur.click) return;
    const r = cv.getBoundingClientRect(); cur.click(cur.st, ((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
  });
}
let digitT = 0, digitBuf = null;
function benchKey(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target, k = e.key;
  if (t && t.matches && t.matches('input, select, textarea')) { if (k === 'Escape') t.blur(); return; }
  const onButton = t && t.matches && t.matches('button');
  if (/^[0-9]$/.test(k)) {
    // a second digit typed soon after the first picks a two-digit scene: 1 then 2 is scene 12
    const now = performance.now(), two = digitBuf != null && now - digitT < 700 ? digitBuf * 10 + +k : null, n = two != null && two <= ORDER.length ? two : +k;
    digitBuf = two != null && two <= ORDER.length ? null : +k; digitT = now;
    if (n >= 1 && ORDER[n - 1]) setScene(ORDER[n - 1]);
  }
  else if (k === '[' || k === ']') { const i = ORDER.indexOf(cur.id) + (k === ']' ? 1 : -1); setScene(ORDER[(i + ORDER.length) % ORDER.length]); }
  else if (k === ' ' && !onButton) BENCH.paused = !BENCH.paused;
  else if (k === 'r' || k === 'R') { cur.st.t = 0; BENCH.paused = false; }
  else if (k === 'ArrowRight') benchMoment(1);
  else if (k === 'ArrowLeft') benchMoment(-1);
  else if (cur.ways && /^[a-e]$/i.test(k) && cur.ways[k.toLowerCase().charCodeAt(0) - 97]) { const i = String(k.toLowerCase().charCodeAt(0) - 97); cur.st.way = cur.st.way === i ? 'all' : i; cur.st.t = 0; BENCH.paused = false; }
  else if (k === 'v' || k === 'V') setPresent(true);
  else if (k === 'm' || k === 'M' || k === 'n' || k === 'N') notesToggle();
  else if (k === 'h' || k === 'H') setClean(!document.body.classList.contains('clean'));
  else if (k === 'f' || k === 'F') toggleFull();
  else if (k === 'Escape' && document.body.classList.contains('clean') && !document.fullscreenElement) setClean(false);
  else return;
  e.preventDefault();
}
