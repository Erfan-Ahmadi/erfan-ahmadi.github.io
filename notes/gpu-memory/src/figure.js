// ---------- the stick figure, its thoughts and its talk ----------
// The figure is Erfan's own drawing (six pencil strokes, traced from his SVG, in its 346 x 848 box), the one the
// volumetrics video uses. (x, y) is where its feet stand; s scales it (1 is 230 px tall).
const FIGURE = [[[86,241],[84,238],[82,236],[81,234],[80,232],[79,230],[76,225],[74,223],[73,220],[71,218],[70,216],[68,214],[67,211],[66,208],[65,206],[64,203],[62,200],[61,197],[61,194],[60,191],[59,188],[58,185],[58,182],[57,178],[56,175],[56,172],[55,169],[54,165],[54,163],[53,158],[53,155],[53,152],[52,149],[52,146],[52,142],[52,138],[52,134],[52,130],[52,126],[52,122],[53,118],[53,114],[53,111],[54,109],[55,106],[56,103],[56,100],[58,97],[59,95],[60,93],[61,90],[62,88],[63,86],[66,82],[67,80],[69,77],[70,76],[72,73],[74,71],[76,69],[80,66],[82,65],[84,63],[87,61],[90,59],[92,57],[94,56],[96,55],[99,54],[102,53],[104,52],[107,51],[110,50],[113,50],[116,49],[119,48],[123,47],[126,46],[130,45],[132,45],[135,44],[139,43],[142,43],[145,42],[148,41],[151,40],[154,40],[157,39],[160,39],[163,39],[166,38],[169,38],[172,38],[175,38],[178,39],[180,40],[182,42],[184,44],[186,46],[188,48],[190,50],[192,52],[194,54],[195,56],[198,59],[199,60],[200,63],[201,66],[203,68],[204,70],[205,72],[207,75],[208,77],[209,79],[210,82],[211,85],[212,88],[213,90],[214,93],[215,95],[216,98],[217,101],[218,104],[218,108],[219,111],[220,114],[221,117],[221,120],[222,123],[222,126],[223,129],[223,133],[223,137],[223,141],[223,144],[223,147],[223,151],[223,154],[223,157],[223,161],[222,163],[221,166],[221,169],[220,171],[219,175],[218,178],[217,180],[216,183],[216,186],[214,188],[214,191],[213,193],[211,195],[210,197],[209,200],[207,202],[206,204],[204,206],[202,207],[200,209],[198,210],[196,212],[194,214],[192,215],[189,216],[187,218],[185,218],[182,219],[179,219],[176,220],[173,221],[170,221],[167,222],[164,222],[161,223],[157,224],[154,224],[151,225],[148,226],[145,227],[142,228],[140,228],[137,229],[134,229],[132,230],[129,230],[127,232],[125,232],[121,233],[118,233],[114,233],[111,233],[107,233],[104,233],[101,233],[98,233],[94,233],[91,233],[88,233],[85,234],[82,234],[80,234]],[[135,220],[135,224],[135,228],[135,232],[135,235],[136,238],[136,242],[137,245],[137,249],[138,252],[138,255],[139,258],[139,262],[139,265],[140,268],[140,272],[141,276],[141,280],[142,284],[142,288],[143,292],[144,295],[144,298],[145,303],[145,308],[146,313],[146,318],[147,324],[147,327],[147,330],[147,333],[148,336],[148,339],[149,342],[149,347],[149,350],[149,354],[150,360],[151,363],[151,366],[152,369],[152,375],[152,379],[153,383],[153,387],[153,391],[153,394],[153,398],[153,402],[154,406],[154,410],[154,414],[154,417],[155,420],[155,424],[155,427],[156,431],[156,435],[156,439],[157,443],[157,446],[157,449],[158,452],[158,456],[158,459],[159,463],[159,467],[159,472],[160,476],[160,479],[161,484],[161,487],[161,491],[162,494],[162,497],[163,499],[163,502],[164,505],[164,509],[165,512],[165,515],[166,520],[166,523],[167,528],[167,531],[168,535],[168,538],[169,541],[169,544],[170,547],[170,550],[170,553],[171,556],[171,559],[172,562],[172,564],[173,568],[173,574],[173,579],[174,582],[174,585],[175,590],[175,593],[175,597],[175,600],[175,603],[176,606],[176,609],[177,612],[178,617],[178,620],[178,623],[179,626],[179,630],[179,634],[180,637],[180,642],[181,647],[181,650],[181,656],[182,660],[182,666],[182,670],[183,674],[183,679],[183,683],[183,686],[184,691],[185,695],[185,698],[185,701],[186,703],[186,706],[187,709],[187,712],[187,708],[187,704],[187,700]],[[136,230],[134,231],[131,232],[128,234],[126,236],[123,239],[121,240],[120,242],[118,244],[116,246],[115,248],[113,252],[112,254],[110,258],[108,260],[106,264],[104,267],[102,269],[101,271],[100,273],[98,275],[96,279],[95,282],[93,284],[92,288],[90,290],[89,293],[87,295],[86,298],[84,301],[81,305],[78,309],[77,312],[76,314],[74,318],[71,321],[68,325],[65,328],[63,331],[62,333],[60,336],[59,338],[57,341],[56,343],[55,346],[54,348],[52,350],[50,353],[48,356],[46,359],[45,361],[43,364],[42,367],[40,369],[39,372],[38,374],[36,376],[35,379],[34,382],[33,384],[32,386],[31,388],[30,391],[30,392]],[[139,244],[143,244],[146,245],[150,247],[152,248],[154,250],[156,252],[158,253],[162,255],[165,257],[168,259],[170,261],[172,263],[174,265],[176,266],[178,268],[181,271],[184,273],[186,274],[188,276],[190,278],[192,281],[194,283],[196,286],[199,289],[202,293],[205,296],[208,299],[210,301],[212,304],[215,306],[217,309],[220,311],[222,314],[225,317],[228,320],[230,323],[232,325],[235,328],[237,330],[240,333],[242,335],[245,338],[248,340],[250,343],[252,345],[253,348],[255,350],[257,352],[259,354],[260,356],[262,358],[265,361],[266,362],[269,365],[272,368],[275,371],[277,374],[279,375],[281,377],[282,379],[285,381],[287,383],[288,384],[290,386]],[[184,715],[182,716],[180,717],[177,719],[175,721],[173,722],[172,724],[170,726],[168,727],[166,729],[164,730],[162,732],[159,734],[157,736],[154,738],[151,740],[149,742],[146,744],[144,746],[141,748],[137,751],[136,752],[134,754],[131,756],[129,759],[126,762],[124,764],[123,766],[121,768],[119,770],[118,772],[116,775],[114,777],[112,779],[111,781],[110,782],[108,784],[106,786],[105,788],[104,790],[102,792],[100,794],[98,796],[97,797]],[[185,710],[187,712],[189,714],[191,716],[193,718],[195,720],[198,722],[200,723],[201,725],[203,726],[205,728],[207,730],[209,731],[211,732],[213,734],[214,736],[217,737],[219,739],[221,740],[224,742],[226,744],[228,746],[231,747],[233,749],[236,751],[239,753],[241,755],[243,757],[245,759],[247,760],[249,762],[251,763],[254,765],[257,768],[260,770],[262,772],[264,775],[267,778],[270,780],[272,782],[274,784],[275,786],[277,788],[279,790],[281,792],[282,792]]];
const FIG_K = 230 / 848;
// how long each stroke is, for a figure that draws itself
const FIG_LEN = FIGURE.map((st) => { let n = 0; for (let i = 1; i < st.length; i++) n += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); return n; });
const FIG_TOTAL = FIG_LEN.reduce((a, b) => a + b, 0);
// the top of its head, for a thought to lead from
const figHead = (x, y, s, flip = false) => [x - (flip ? -1 : 1) * 36 * FIG_K * s, y - 810 * FIG_K * s];
// p draws the strokes in, in the order Erfan drew them; flip mirrors the figure.
function drawFigure(ctx, x, y, s, { a = 1, ink = C.fg, p = 1, flip = false } = {}) {
  if (a <= 0.003 || p <= 0) return;
  const k = FIG_K * s;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(flip ? -k : k, k); ctx.translate(-173, -848);
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.5 / k, 11.2); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let left = clamp(p, 0, 1) * FIG_TOTAL;
  ctx.beginPath();
  for (let j = 0; j < FIGURE.length && left > 0; j++) {
    const st = FIGURE[j]; ctx.moveTo(st[0][0], st[0][1]);
    for (let i = 1; i < st.length && left > 0; i++) {
      const d = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
      if (d <= left) { ctx.lineTo(st[i][0], st[i][1]); left -= d; }
      else { const u = left / d; ctx.lineTo(lerp(st[i - 1][0], st[i][0], u), lerp(st[i - 1][1], st[i][1], u)); left = 0; }
    }
  }
  ctx.stroke(); ctx.restore();
}
// A trail of small circles from a head up to what is on its mind, the way a thought bubble hangs over a head.
function drawTrail(ctx, from, to, p, a = 1) {
  if (a <= 0.003 || p <= 0) return;
  [[0.14, 7], [0.46, 11], [0.8, 16]].forEach(([t, r], i) => {
    const q = backOut(clamp(p * 3 - i, 0, 1)); if (q <= 0) return;
    ctx.beginPath(); ctx.arc(lerp(from[0], to[0], t), lerp(from[1], to[1], t), r * q, 0, TAU);
    ctx.fillStyle = hexA(C.paper, a); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = hexA(C.fg2, a); ctx.stroke();
  });
}
// A thought in a cloud over a head: the trail of small circles, then the cloud, then its words writing themselves in,
// as p goes from 0 to 1 (and the other way round when it leaves). box is the cloud's [centre x, centre y, half width,
// half height]. With `next` ({ lines, px, t }) the words change in the same cloud: as t goes from 0 to 1 the first
// ones fade and the next ones write themselves in.
function drawThought(ctx, head, box, lines, p, px = 38, next = null) {
  if (p <= 0) return;
  const [cx, cy, rx, ry] = box, pop = backOut(seg(p, 0.3, 0.62, linear));
  drawTrail(ctx, head, [cx - rx * 0.28, cy + ry * 1.08], seg(p, 0, 0.42, linear));
  if (pop <= 0.01) return;
  const bumps = [];   // the cloud is circles along an oval: all their outlines first, then all their insides, so that only the outer edge is left
  for (let i = 0; i < 9; i++) { const th = (i / 9) * TAU + 0.35; bumps.push([cx + rx * 0.7 * Math.cos(th), cy + ry * 0.58 * Math.sin(th), ry * (0.5 + 0.08 * Math.sin(i * 2.4 + 1))]); }
  ctx.save(); ctx.translate(cx, cy + ry); ctx.scale(pop, pop); ctx.translate(-cx, -(cy + ry));
  ctx.lineWidth = 6; ctx.strokeStyle = C.fg2; ctx.fillStyle = C.paper;
  bumps.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); });
  bumps.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); });
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.74, ry * 0.62, 0, 0, TAU); ctx.fill();
  const words = (L, size, w, alpha) => L.forEach((line, i) => writeText(ctx, line, cx, cy + (i - (L.length - 1) / 2) * size * 1.22 + size * 0.34, clamp(w * L.length - i, 0, 1), { px: size, weight: 600, family: SERIF, align: 'center', alpha }));
  const t = next ? clamp(next.t, 0, 1) : 0;
  words(lines, px, seg(p, 0.6, 1, linear), 1 - seg(t, 0, 0.3, linear));
  if (t > 0.3) words(next.lines, next.px || px, seg(t, 0.3, 1, linear), 1);
  ctx.restore();
}
// A speech bubble with a scribble that writes itself in, over and over; dir says which side the speaker is on
// (1: to the right). The scribble depends only on t, so two bubbles given the same t say the same thing, line for line.
const SCRIBBLE = { lines: [0.9, 0.62, 0.78], write: 0.7, hold: 1.2, out: 0.4 };
function drawBubble(ctx, cx, cy, w, h, dir, p, a, t) {
  if (a <= 0.003 || p <= 0) return;
  const e = backOut(p), x = cx - w / 2, y = cy - h / 2, ex = cx + dir * w / 2, tip = [ex + dir * 42, cy - 34];
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(tip[0], tip[1]); ctx.scale(e, e); ctx.translate(-tip[0], -tip[1]);
  ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = C.fg2; ctx.fillStyle = C.paper;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 24); ctx.fill(); ctx.stroke();
  // the tail: filled over the bubble's wall, stroked on its two outer sides only
  ctx.beginPath(); ctx.moveTo(ex - dir * 3, cy - 22); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(ex - dir * 3, cy + 10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ex, cy - 22); ctx.lineTo(tip[0], tip[1]); ctx.lineTo(ex, cy + 10); ctx.stroke();
  const n = SCRIBBLE.lines.length, cyc = n * SCRIBBLE.write + SCRIBBLE.hold + SCRIBBLE.out, u = ((t % cyc) + cyc) % cyc;
  ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.strokeStyle = hexA(C.fg, 0.92 * (1 - seg(u, cyc - SCRIBBLE.out, cyc)));
  const lx = x + 28, lw = w - 56, gy = (h - 52) / (n - 1);
  SCRIBBLE.lines.forEach((frac, i) => {
    const q = clamp((u - i * SCRIBBLE.write) / SCRIBBLE.write, 0, 1); if (q <= 0) return;
    const len = lw * frac * q, yy = y + 26 + i * gy;
    ctx.beginPath();
    for (let d = 0; d <= len; d += 3) { const py = yy + 5 * Math.sin(d * 0.22 + i * 1.9); if (d) ctx.lineTo(lx + d, py); else ctx.moveTo(lx + d, py); }
    ctx.stroke();
  });
  ctx.restore();
}
// "?!" by a head: after the first two, its marks pop in one at a time, bob, and start over.
function drawHuh(ctx, x, y, a, t, px = 66) {
  if (a <= 0.003) return;
  const marks = '?!!?', stepT = 0.42, hold = 0.9, cyc = (marks.length - 2) * stepT + stepT + hold, u = ((t % cyc) + cyc) % cyc, pitch = px * 0.44;
  ctx.save(); font(ctx, px, 600, SERIF); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  [...marks].forEach((m, i) => {
    const q = i < 2 ? 1 : backOut(clamp((u - (i - 1) * stepT) / 0.2, 0, 1)); if (q <= 0) return;
    const dy = -5 * Math.sin(TAU * (t * 1.6 - i * 0.18)), rot = 0.1 * Math.sin(TAU * (t * 1.2 + i * 0.27));
    ctx.save(); ctx.translate(x + (i - (marks.length - 1) / 2) * pitch, y + dy); ctx.rotate(rot); ctx.scale(q, q);
    ctx.fillStyle = hexA(C.accent, a * Math.min(1, q)); ctx.fillText(m, 0, 0); ctx.restore();
  });
  ctx.restore();
}
