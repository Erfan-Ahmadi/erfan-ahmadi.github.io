// ---------- ways of showing the race, and the lock ----------
// Every way plays the same two halves. First with nothing to stop them: two threads (amber, then blue, the nearer one)
// both read the pixel's empty array, each puts itself into what it read, each writes that back; the second write lands
// on the first, and amber is gone. Then with a lock: the second waits until the first has written, reads an array that
// has amber in it, and both end up in it.

// Two threads that read, change and write back. ev: for A (amber) and B (blue), when it reads, when it inserts, and
// when its write lands. Gives, at time t: each one's copy, the shared array, and what the last write wiped out.
function rmwState(t, ev) {
  const th = [{ q: 1, ...ev.A }, { q: 0, ...ev.B }], byWrite = [...th].sort((a, b) => a.write - b.write);
  const sharedAt = (time) => { let arr = []; for (const h of byWrite) if (h.final && h.write <= time) arr = h.final; return arr; };
  for (const h of byWrite) { h.snap = sharedAt(h.read); h.final = [...h.snap, h.q].sort((a, b) => a - b); }
  const last = [...byWrite].reverse().find((h) => h.write <= t), before = last ? sharedAt(last.write - 1e-6) : [];
  return { th, shared: sharedAt(t), lost: last ? before.filter((q) => !last.final.includes(q)).map((q) => ({ q, at: before.indexOf(q), age: t - last.write })) : [], wrote: last ? t - last.write : -1 };
}
// What a thread holds at time t: what it read, and from its insert on, itself among it (the entries behind it moving over).
function rmwCopy(h, t) {
  if (t < h.read) return null;
  const p = seg(t, h.insert, h.insert + 0.45);
  return h.final.map((q, i) => (q === h.q ? { q, at: i, a: p, pop: backOut(p) } : { q, at: lerp(h.snap.indexOf(q), i, p), a: 1 })).filter((e) => e.a > 0.003);
}
const RMW = {
  race: { A: { read: 0.8, insert: 2.4, write: 4.6 }, B: { read: 1.3, insert: 2.9, write: 5.8 }, res: 6.5, T: 8.4 },
  lock: { A: { read: 1.4, insert: 2.6, write: 4.3 }, B: { read: 5.3, insert: 6.5, write: 8.2 }, res: 8.9, T: 10.4, take: [0.9, 4.9], free: [4.6, 8.5], want: 1.2 },
  fly: 0.7,
};
// which half is playing, its own time, and how far it is in (it fades in and out, so one half hands over to the other)
function rmwHalf(t) { const lock = t >= RMW.race.T, H = lock ? RMW.lock : RMW.race, u = lock ? t - RMW.race.T : t; return { lock, H, u, a: seg(u, 0, 0.4) * (1 - seg(u, H.T - 0.55, H.T - 0.05)) }; }
// who holds the lock at time u of the locked half (-1: nobody), and how far it is shut
function rmwHolder(u) { const L = RMW.lock; for (let i = 0; i < 2; i++) if (u >= L.take[i] && u < L.free[i]) return { i, shut: seg(u, L.take[i], L.take[i] + 0.2) }; return { i: -1, shut: 0 }; }

// ---- each thread's own copy (and, dressed up, two people and a whiteboard) ----
// The shared array in the middle, a thread on each side. A read brings a copy of the array down to the thread; the
// thread puts itself into its copy; a write carries the copy back up, in place of whatever is there. With people: the
// array is a whiteboard, the copies are their notebooks, and the lock is the one pen you need in your hand at the board.
function drawCopies(ctx, t, people = false) {
  const { H, u, a, lock } = rmwHalf(t), S = rmwState(u, H), sx = 960, sy = people ? 250 : 260, cw = 130, ch = 104, kw = 84, kh = 68;
  const side = people ? [{ x: 400, cx: 640, cy: 800, hand: [452, 806] }, { x: 1520, cx: 1280, cy: 800, hand: [1468, 806] }] : [{ x: 430, cx: 430, cy: 590 }, { x: 1490, cx: 1490, cy: 590 }];
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  // the shared array (the whiteboard)
  if (people) { rr(ctx, sx - 2 * cw - 46, sy - ch / 2 - 44, 4 * cw + 92, ch + 88, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.fg2; ctx.stroke(); }
  wArray(ctx, sx, sy, cw, ch, 4, [...S.shared, ...S.lost.map((e) => ({ q: e.q, at: e.at, a: 1 - seg(e.age, 0.5, 1.2), lift: 90 * seg(e.age, 0, 0.8, easeOut), lost: true }))], { lit: flash(S.wrote, 0, 0.6), outline: people ? 0 : 1, time: t });
  // what the pixel shows in the end: with an entry missing, the wrong colour
  if (!people) {
    const res = seg(u, H.res, H.res + 0.4), fin = rmwState(99, H).shared, px = sx + 2 * cw + 190;
    ctx.strokeStyle = hexA(C.fg2, 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 110, sy); ctx.lineTo(px - 78, sy); ctx.moveTo(px - 90, sy - 10); ctx.lineTo(px - 78, sy); ctx.lineTo(px - 90, sy + 10); ctx.stroke();
    wPixel(ctx, px, sy, ch, wBlend([...fin].reverse(), 0.6, C.panel), 1, fin.length < 2 ? res : 0, res);
  }
  // the lock (the pen): free, or with whoever holds it
  if (lock) {
    const hold = rmwHolder(u), L = RMW.lock, col = hold.i < 0 ? C.fg2 : OIT.cols[[1, 0][hold.i]];
    if (people) {
      const rest = [sx, sy + ch / 2 + 82], pos = [0, 1].reduce((p, i) => { const m = seg(u, L.take[i], L.take[i] + 0.45) * (1 - seg(u, L.free[i], L.free[i] + 0.45)); return [lerp(p[0], side[i].hand[0], m), lerp(p[1], side[i].hand[1], m)]; }, rest);
      ctx.save(); ctx.translate(pos[0], pos[1]); ctx.rotate(-0.5); rr(ctx, -30, -8, 60, 16, 6); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = C.bg; ctx.fillRect(18, -8, 5, 16); ctx.restore();
    } else wLock(ctx, sx, sy - ch / 2 - 62, 1.25, hold.shut, col);
  }
  S.th.forEach((h, i) => {
    const P = side[i], waiting = lock && i === 1 && u >= RMW.lock.want && u < RMW.lock.take[1], wa = waiting ? 0.55 + 0.25 * Math.sin(t * 5) : 1;
    if (people) drawFigure(ctx, P.x, 1010, 1.5, { ink: OIT.cols[h.q], flip: i === 1, a: wa });
    else wThread(ctx, P.x, 790, 130, h.q, { a: wa });
    // its copy: on its way down after the read, with the thread from then on, on its way back up for the write
    const down = seg(u, h.read, h.read + RMW.fly), up = seg(u, h.write - RMW.fly, h.write), copy = rmwCopy(h, u); if (!copy || up >= 1) return;
    const m = down * (1 - up), x = lerp(sx, P.cx, m), y = lerp(sy, P.cy, m), w = lerp(cw, kw, m), hh = lerp(ch, kh, m);
    if (people && m > 0.5) { rr(ctx, x - 2 * w - 14, y - hh / 2 - 14, 4 * w + 28, hh + 28, 8); ctx.fillStyle = hexA(C.paper, (m - 0.5) * 2); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = hexA(OIT.cols[h.q], (m - 0.5) * 2); ctx.stroke(); }
    wArray(ctx, x, y, w, hh, 4, copy.map((e) => ({ ...e, a: e.a })), { a: 0.35 + 0.65 * Math.min(1, m * 3 + up) });
  });
  ctx.restore();
}
const rmwMoments = () => { const R = RMW.race, L = RMW.lock, o = R.T; return [R.B.read + 0.8, R.B.insert + 0.6, R.A.write + 0.1, R.B.write + 0.9, R.res + 0.5, o + L.A.read + 0.8, o + L.A.write + 0.2, o + L.B.read + 0.8, o + L.B.insert + 0.6, o + L.res + 0.5]; };

// ---- a timeline, without the lock and with it ----
// Time runs to the right, twice: above with no lock, below with one. Each thread is a row of three boxes, read,
// insert, write; under them, what is in the array as time goes. Above, both reads come before either write. Below,
// the second thread waits for the first to finish.
const RT = { T: 13.4, end: 7.2, x0: 440, x1: 1800, s0: 0.7, s1: 9.6, bh: 62,
  rows: [
    { y: 130, lock: false, A: [['read', 0.5, 1.4], ['insert', 1.4, 2.5], ['write', 2.5, 3.3]], B: [['read', 0.9, 1.8], ['insert', 1.8, 3.7], ['write', 3.7, 4.6]], states: [[0, []], [3.3, [1]], [4.6, [0], 1]] },
    { y: 580, lock: true, A: [['read', 0.5, 1.4], ['insert', 1.4, 2.5], ['write', 2.5, 3.3]], B: [['waits', 0.9, 3.3], ['read', 3.3, 4.2], ['insert', 4.2, 5.4], ['write', 5.4, 6.2]], states: [[0, []], [3.3, [1]], [6.2, [0, 1]]] },
  ] };
function drawRaceTimeline(ctx, t) {
  const X = (s) => lerp(RT.x0, RT.x1, s / RT.end), now = RT.end * seg(t, RT.s0, RT.s1, linear);
  ctx.save(); ctx.globalAlpha *= wFade(t, RT.T); ctx.lineCap = 'round';
  for (const row of RT.rows) {
    const yA = row.y + 70, yB = row.y + 162, yS = row.y + 300;
    wText(ctx, row.lock ? 'with a lock' : 'no lock', 110, row.y + 116, { px: 30 });
    wText(ctx, 'the array', RT.x0 - 28, yS, { px: 26, align: 'right' });
    ctx.strokeStyle = hexA(C.fg, 0.12); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(RT.x0, yS); ctx.lineTo(RT.x1, yS); ctx.stroke();
    [[1, yA, row.A], [0, yB, row.B]].forEach(([q, y, boxes]) => {
      wThread(ctx, RT.x0 - 62, y, 60, q);
      // while it holds the lock: a line over its boxes, from the lock
      if (row.lock) { const from = boxes.find((b) => b[0] === 'read')[1], to = boxes[boxes.length - 1][2]; if (now > from) { ctx.strokeStyle = OIT.cols[q]; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(from) + 26, y - RT.bh / 2 - 14); ctx.lineTo(X(Math.min(to, now)), y - RT.bh / 2 - 14); ctx.stroke(); wLock(ctx, X(from) + 8, y - RT.bh / 2 - 10, 0.5, 1, OIT.cols[q]); } }
      for (const [name, from, to] of boxes) {
        if (now <= from) continue;
        const x = X(from) + 3, w = Math.max(6, X(Math.min(to, now)) - X(from) - 6), wait = name === 'waits';
        // a read looks down at the array as it starts; a write lands in it as it ends
        if (name === 'read') { ctx.strokeStyle = hexA(OIT.cols[q], 0.8); ctx.lineWidth = 3; ctx.setLineDash([3, 9]); ctx.beginPath(); ctx.moveTo(X(from) + 16, yS - 30); ctx.lineTo(X(from) + 16, y + RT.bh / 2); ctx.stroke(); ctx.setLineDash([]); }
        if (name === 'write' && now >= to) { ctx.strokeStyle = hexA(OIT.cols[q], 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(to) - 16, y + RT.bh / 2); ctx.lineTo(X(to) - 16, yS - 34); ctx.moveTo(X(to) - 25, yS - 46); ctx.lineTo(X(to) - 16, yS - 34); ctx.lineTo(X(to) - 7, yS - 46); ctx.stroke(); }
        rr(ctx, x, y - RT.bh / 2, w, RT.bh, 10); ctx.fillStyle = wait ? mixHex(C.bg, OIT.cols[q], 0.16) : OIT.cols[q]; ctx.fill();
        if (wait) { ctx.lineWidth = 2; ctx.setLineDash([6, 7]); ctx.strokeStyle = hexA(OIT.cols[q], 0.7); ctx.stroke(); ctx.setLineDash([]); }
        if (w > 120) wText(ctx, name, x + 18, y + 1, { px: 26, family: MONO, weight: 600, color: wait ? OIT.cols[q] : C.bg });
      }
    });
    // what is in the array, each time it changes
    row.states.forEach(([at, arr, lost], k) => {
      const a = k ? seg(now, at, at + 0.15) : seg(t, 0.2, 0.6); if (a <= 0) return;
      const x = X(at) + (k ? 104 : 96), before = k ? row.states[k - 1][1] : [];
      wArray(ctx, x, yS, 44, 40, 4, [...arr, ...(lost ? before.filter((q) => !arr.includes(q)).map((q) => ({ q, at: before.indexOf(q) + 1.2, lift: 40, lost: true })) : [])], { a });
    });
  }
  if (now < RT.end) { ctx.strokeStyle = hexA(C.fg, 0.75); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X(now), 120); ctx.lineTo(X(now), 950); ctx.stroke(); }
  ctx.restore();
}

// ---- the code, with two threads in it ----
// The pixel's three lines once, and two threads each with its place in them and its own `a`. First they go through
// the lines a step apart; then two more lines are there, lock and unlock, and the second thread stands at lock until
// the first has passed unlock.
const RC = { T: RMW.race.T + RMW.lock.T + 0.2, lines: ['lock(pixel)', 'a = load(pixel)', 'insert(a, me)', 'store(pixel, a)', 'unlock(pixel)'],
  // per half: for A and B, when each of its lines starts (the lock half has five), and when it is done
  race: { A: [0.7, 2.4, 3.9, 5.0], B: [1.2, 2.9, 5.1, 6.2] }, lock: { A: [0.5, 1.3, 2.6, 3.6, 4.5, 5.0], B: [1.1, 5.2, 6.5, 7.5, 8.4, 8.9] } };
function drawRaceCode(ctx, t) {
  const { H, u, a, lock } = rmwHalf(t), S = rmwState(u, H), m = lock ? 1 : 0, px = 960, py = 850, cw = 124, ch = 96, lineY = (i) => (lock ? 232 + i * 76 : 308 + (i - 1) * 88);
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  drawCard(ctx, [650, 150, 620, 470]);
  const at = (lock ? RC.lock : RC.race), lineOf = (k) => { const s = at[k ? 'B' : 'A'], n = s.length - 1; for (let i = n - 1; i >= 0; i--) if (u >= s[i]) return u < s[n] ? i + (lock ? 0 : 1) : -1; return -1; };
  const cur = [lineOf(0), lineOf(1)];
  RC.lines.forEach((line, i) => {
    if (!lock && (i === 0 || i === 4)) return;
    const y = lineY(i);
    cur.forEach((c, k) => { if (c !== i) return; const q = k ? 0 : 1, waits = lock && k === 1 && i === 0 && u < RMW.lock.take[1], al = waits ? 0.5 + 0.3 * Math.sin(t * 5) : 1; rr(ctx, k ? 960 : 664, y - 32, 296, 64, 8); ctx.fillStyle = hexA(OIT.cols[q], 0.26 * al); ctx.fill();
      ctx.beginPath(); const tx = k ? 1246 : 674, d = k ? -1 : 1; ctx.moveTo(tx, y - 15); ctx.lineTo(tx + d * 22, y); ctx.lineTo(tx, y + 15); ctx.closePath(); ctx.fillStyle = hexA(OIT.cols[q], al); ctx.fill(); });
    wText(ctx, line, 960, y + 1, { px: 31, family: MONO, align: 'center', color: cur.includes(i) ? C.fg : C.muted });
  });
  // each thread and its own a
  S.th.forEach((h, k) => {
    const x = k ? 1560 : 360, copy = rmwCopy(h, u) || [];
    wThread(ctx, x, 250, 116, h.q);
    wText(ctx, 'a', x - 2 * 78 - 22, 470, { px: 30, family: MONO, align: 'right' });
    wArray(ctx, x, 470, 78, 64, 4, copy, { lit: Math.max(flash(u, h.read, 0.6), flash(u, h.insert, 0.5)) });
    // what goes between its a and the pixel's array: up to it at a load, down from it at a store
    [[h.read, 1], [h.write - RMW.fly, 0]].forEach(([s0, load]) => {
      const v = (u - s0) / RMW.fly; if (v <= 0 || v >= 1) return;
      const e = load ? smooth(v) : 1 - smooth(v), fx = lerp(px, x, e), fy = lerp(py, 470, e), w = lerp(cw, 78, e), hh = lerp(ch, 64, e);
      wArray(ctx, fx, fy, w, hh, 4, load ? h.snap : h.final, { a: 0.85 });
    });
  });
  // the pixel's array, and the lock beside it
  wText(ctx, 'pixel', px - 2 * cw - 26, py, { px: 30, family: MONO, align: 'right' });
  wArray(ctx, px, py, cw, ch, 4, [...S.shared, ...S.lost.map((e) => ({ q: e.q, at: e.at, a: 1 - seg(e.age, 0.5, 1.2), lift: 84 * seg(e.age, 0, 0.8, easeOut), lost: true }))], { lit: flash(S.wrote, 0, 0.6), outline: 1, time: t });
  if (lock) { const hold = rmwHolder(u); wLock(ctx, px + 2 * cw + 70, py + 6, 1.2, hold.shut, hold.i < 0 ? C.fg2 : OIT.cols[[1, 0][hold.i]]); }
  ctx.restore();
}

defWay('w-race', 'each thread\u2019s own copy', RMW.race.T + RMW.lock.T, (ctx, t) => drawCopies(ctx, t, false), rmwMoments);
defWay('w-race', 'a timeline, without the lock and with it', RT.T, drawRaceTimeline, () => [1.9, 3.3, 5.2, 5.9, 9.0, 9.8]);
defWay('w-race', 'the code, with two threads in it', RMW.race.T + RMW.lock.T, drawRaceCode, rmwMoments);
defWay('w-race', 'two people and a whiteboard', RMW.race.T + RMW.lock.T, (ctx, t) => drawCopies(ctx, t, true), rmwMoments);
