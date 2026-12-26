// ---------- the two 3D animations of beats 72b and 72c (three.js, drawn off the stage) ----------
// Erfan, 26 Dec: "generate 3d animations for both, you can use the radiance cache thing from here [his artifact 'GPU
// atomics as messengers', #radiance], but I don't like the ring buffer thing here".
// The kit below (the simulated threads, the clay material, instanced boxes, screen-space lines, the scene with its
// camera and lights) and the radiance scene are taken from that artifact, as they are there, with three changes: the
// colours are this stage's (mint for the atomics, as the accent is everywhere in this video; a warm clay; the picture
// has no ground of its own and is laid on the stage), the labels are drawn on the stage (atomics.js asks for them),
// and the page's thread timelines and code heat are left out. The BVH scene is new: his page's one (sixteen pawns
// round a ring of 64 slots round a terrain) is the one he does not like.
// G3.draw(ctx, key, rect, alpha) steps a scene by the video's clock, renders it, and puts the picture on the stage
// in rect; false if there is no WebGL to do it with. G3.restart(key) starts a scene over.
const G3 = (() => {
  const T = window.THREE, PAL = C; if (!T) return { ok: false, draw: () => false, restart() {} };
  const { PI, sin, cos, min, max, abs, floor, hypot, exp, round } = Math, TAU = PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  // colours, as linear rgb: read from the page's palette whenever the accent has changed
  const Q = { night: true }, U = { ink: { value: new T.Color() }, res: { value: new T.Vector2(1, 1) }, dpr: { value: 1 } };
  const lin = (hex) => { const c = new T.Color(hex); return [c.r, c.g, c.b]; };
  let themed = '';
  function theme() {
    if (themed === PAL.accent) return; themed = PAL.accent;
    Object.assign(Q, { ink: lin(PAL.fg), soft: lin(PAL.muted), line: lin(PAL.line2), clay: lin('#6A645A'), data: lin(PAL.blue), atom: lin(PAL.accent), bad: lin(PAL.red), th: [lin(PAL.blue), lin(PAL.pink), lin(PAL.amber)] });
    U.ink.value.setRGB(0.004, 0.004, 0.012, T.LinearSRGBColorSpace);
  }

  /* ================= virtual GPU ================= */
  /* Threads are generators. Each yield is a wait in seconds; whatever runs between two yields is atomic.
     Waits are random, so threads interleave differently on every run. */
  class Machine {
    constructor(scene) { this.sc = scene; this.reset(); }
    reset() { this.t = 0; this.th = []; }
    spawn(fn, lane, p, delay = 0) {
      const h = { lane, p0: p, p1: p, a: 0, b: 0, lift: 0, at: this.t + delay, live: true, s: '', died: 1e9, m: this };
      h.it = fn(h); this.th.push(h); return h;
    }
    say(h, s) { h.s = s; }
    op() { this.sc.ops++; }
    run(dt) {
      const end = this.t + dt;
      for (let guard = 0; guard < 4000; guard++) {
        let n = null;
        for (const h of this.th) if (h.live && h.at <= end && (!n || h.at < n.at)) n = h;
        if (!n) break;
        this.t = max(this.t, n.at);
        const r = n.it.next();
        if (r.done) { n.live = false; n.died = this.t; this.say(n, ''); } else n.at = this.t + max(r.value, 0.001);
      }
      this.t = end;
    }
  }
  const at = (h, t = h.m.t) => { const s = h.b > h.a ? ease((t - h.a) / (h.b - h.a)) : 1; return [lerp(h.p0[0], h.p1[0], s), lerp(h.p0[1], h.p1[1], s) + h.lift * 4 * s * (1 - s), lerp(h.p0[2], h.p1[2], s)]; };
  const go = (h, p, dur, lift = 0) => { h.p0 = at(h); h.p1 = p; h.a = h.m.t; h.b = h.m.t + dur; h.lift = lift; return dur; };

  /* ================= drawing kit ================= */
  /* Clay look: Lambert, thin ink edges from the face uv, a little darkening toward the foot of each side. */
  function clay({ edge = 0.5, flat = false, alpha = 1, foot = 0, side = T.FrontSide } = {}) {
    const m = new T.MeshLambertMaterial({ color: 0xffffff, flatShading: flat, transparent: alpha < 1, opacity: alpha, depthWrite: alpha >= 1, side });
    const e = { value: edge }, f = { value: foot };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uInk: U.ink, uEdge: e, uFoot: f });
      s.vertexShader = 'attribute float glow; varying float vG; varying vec2 vE; varying float vN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vG=glow; vE=uv; vN=abs(normal.y);\n');
      s.fragmentShader = 'uniform vec3 uInk; uniform float uEdge,uFoot; varying float vG; varying vec2 vE; varying float vN;\n' + s.fragmentShader
        .replace('#include <opaque_fragment>', `
          outgoingLight*=1.-uFoot*(1.-step(.5,vN))*(1.-smoothstep(0.,.55,vE.y));
          outgoingLight=mix(outgoingLight,diffuseColor.rgb,vG);
          vec2 fw=max(fwidth(vE),vec2(1e-5)), dd=min(vE,1.-vE)/fw;
          float ed=(1.-smoothstep(.4,1.5,min(dd.x,dd.y)))*smoothstep(3.,16.,1./max(fw.x,fw.y));
          outgoingLight=mix(outgoingLight,uInk,ed*uEdge);
          #include <opaque_fragment>`);
    };
    return m;
  }
  const BOX = new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), CUBE = new T.BoxGeometry(1, 1, 1);
  const BALL = new T.IcosahedronGeometry(1, 2), WEDGE = new T.CylinderGeometry(1, 1, 1, 3).translate(0, 0.5, 0);

  class Inst {
    constructor(parent, geo, n, o = {}) {
      geo = geo.clone(); geo.setAttribute('glow', (this.g = new T.InstancedBufferAttribute(new Float32Array(n), 1)));
      const q = (this.mesh = new T.InstancedMesh(geo, o.mat || clay(o), n));
      q.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      q.frustumCulled = false; q.castShadow = o.cast !== false; q.receiveShadow = o.recv !== false; if (o.order) q.renderOrder = o.order;
      this.M = q.instanceMatrix.array; this.K = q.instanceColor.array; this.n = n; this.k = 0; parent.add(q);
    }
    begin() { this.k = 0; }
    add(x, y, z, sx, sy, sz, c, glow = 0, yaw = 0) {
      if (this.k >= this.n) return; const i = this.k++, M = this.M, o = i * 16, a = cos(yaw), b = sin(yaw);
      M[o] = a * sx; M[o + 1] = 0; M[o + 2] = -b * sx; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = sy; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = b * sz; M[o + 9] = 0; M[o + 10] = a * sz; M[o + 11] = 0; M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1;
      this.K[i * 3] = c[0]; this.K[i * 3 + 1] = c[1]; this.K[i * 3 + 2] = c[2]; this.g.array[i] = glow;
    }
    end() { this.mesh.count = this.k; this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor.needsUpdate = this.g.needsUpdate = true; }
  }

  /* screen-space ribbons, width in stage pixels */
  class Lines {
    constructor(parent, n, { over = false } = {}) {
      const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      this.at = {}; for (const [k, s] of [['a', 3], ['b', 3], ['ca', 4], ['cb', 4], ['w', 1]]) g.setAttribute(k, (this.at[k] = new T.InstancedBufferAttribute(new Float32Array(n * s), s)));
      this.m = new T.Mesh(g, new T.ShaderMaterial({
        transparent: true, depthWrite: false, depthTest: !over, side: T.DoubleSide, uniforms: { uRes: U.res, uDpr: U.dpr },
        vertexShader: `attribute vec3 a,b; attribute vec4 ca,cb; attribute float w; uniform vec2 uRes; uniform float uDpr; varying vec4 vC;
        void main(){ mat4 P=projectionMatrix*modelViewMatrix; vec4 A=P*vec4(a,1.),B=P*vec4(b,1.); vec2 d=(B.xy/B.w-A.xy/A.w)*uRes; float L=length(d); d=L>1e-4?d/L:vec2(1.,0.);
          vec4 p=mix(A,B,position.x); p.xy+=(vec2(-d.y,d.x)*position.y+d*(position.x*2.-1.)*.5)*w*uDpr/uRes*p.w; p.z-=.0006*p.w; vC=mix(ca,cb,position.x); gl_Position=p; }`,
        fragmentShader: `varying vec4 vC; void main(){ gl_FragColor=vC;
#include <colorspace_fragment>
}`,
      }));
      this.m.frustumCulled = false; this.m.renderOrder = over ? 9 : 3; this.n = n; this.k = 0; this.g = g; parent.add(this.m);
    }
    begin() { this.k = 0; }
    seg(p, q, c, al = 1, w = 1.5, al2 = al) {
      if (this.k >= this.n || (al <= 0.004 && al2 <= 0.004)) return; const i = this.k++, t = this.at;
      t.a.array.set(p, i * 3); t.b.array.set(q, i * 3); const A = t.ca.array, B = t.cb.array, o = i * 4;
      A[o] = B[o] = c[0]; A[o + 1] = B[o + 1] = c[1]; A[o + 2] = B[o + 2] = c[2]; A[o + 3] = al; B[o + 3] = al2; t.w.array[i] = w;
    }
    wire(b, c, al, w) {
      const [x0, y0, z0, x1, y1, z1] = b;
      for (const y of [y0, y1]) { this.seg([x0, y, z0], [x1, y, z0], c, al, w); this.seg([x1, y, z0], [x1, y, z1], c, al, w); this.seg([x1, y, z1], [x0, y, z1], c, al, w); this.seg([x0, y, z1], [x0, y, z0], c, al, w); }
      if (y1 - y0 > 0.06) for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) this.seg([x, y0, z], [x, y1, z], c, al, w);
    }
    end() { this.g.instanceCount = this.k; for (const k in this.at) this.at[k].needsUpdate = true; }
  }

  /* ================= base scene ================= */
  class Scene {
    constructor({ w, h, az = 0.5, elv = 0.5, look = [0, 1.5, 0], reach = 11, lines = 1600 }) {
      this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(22, 1, 2, 160);
      this.fit = { w, h }; this.az = az; this.elv = elv; this.look = look; this.zoom = 1; this.sway = 0;
      this.scene.add(new T.HemisphereLight(0xffffff, 0xcfcdd6, 1.75));
      const s = (this.sun = new T.DirectionalLight(0xffffff, 2.05)); s.position.set(-7, 15, 9); s.castShadow = true; s.shadow.mapSize.set(1536, 1536); s.shadow.radius = 3.2; s.shadow.bias = -0.0012; s.shadow.normalBias = 0.05;
      Object.assign(s.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 50 }); this.scene.add(s);
      this.ground = new T.Mesh(new T.PlaneGeometry(90, 90).rotateX(-PI / 2), new T.ShadowMaterial({ opacity: 0.5 })); this.ground.receiveShadow = true; this.ground.position.y = -0.01; this.scene.add(this.ground);
      this.ln = new Lines(this.scene, lines); this.ops = 0; this.tags = []; this.m = new Machine(this); this.zaps = [];
    }
    camera(aspect) {
      const c = this.cam, f = Math.tan((c.fov * PI) / 360), e = this.elv, a = this.az + this.sway;
      const d = max(this.fit.h / f, this.fit.w / (f * aspect)) * this.zoom + 5;
      c.aspect = aspect; c.position.set(this.look[0] + d * sin(a) * cos(e), this.look[1] + d * sin(e), this.look[2] + d * cos(a) * cos(e)); c.lookAt(...this.look); c.updateProjectionMatrix(); c.updateMatrixWorld();
    }
    /* a flash in the atomics' colour, from a thread to the word it touched */
    zap(p, q) { this.zaps.push([p, q, this.m.t]); }
    drawZaps(life = 0.3) { this.zaps = this.zaps.filter((z) => this.m.t - z[2] < life && this.m.t >= z[2]); for (const [p, q, t] of this.zaps) { const k = 1 - (this.m.t - t) / life; this.ln.seg(p, q, Q.atom, k, 1 + 2.4 * k); } }
    tag(p, text) { this.tags.push({ p, text }); }
  }

  /* ================= a BVH walked through a ring buffer (new) ================= */
  // Sixteen blocks, a binary BVH over them (31 nodes), and in front of them the ring buffer: a ring of 20 slots with a
  // read mark and a write mark. Three threads, in the video's three colours. Each takes a ticket at the read mark
  // (an atomic add), waits at that slot for a node to be in it, takes the node to its box, which lights up in the
  // thread's colour, and puts the node's two children into the ring at the write mark (another atomic add, then two
  // plain stores: the data the atomic hands over). At a leaf the block itself takes the colour. A count of nodes on
  // their way tells everyone when there is nothing left; then it all starts over. The tree has more nodes than the
  // ring has slots, so both marks go round the ring more than once: that is what makes it a ring.
  function makeBvh() {
    const NT = 3, SLOTS = 20, RAD = 1.85, RC = [0, 0, 3.6], sc = new Scene({ w: 4.5, h: 3.3, az: 0.42, elv: 0.52, look: [0, 0.45, 0.95], reach: 10, lines: 1200 }), m = sc.m, rnd = mulberry(23);   // the scene's w and h: half of what the camera takes in
    const leaves = [];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const w = 0.55 + 0.4 * rnd(), d = 0.55 + 0.35 * rnd(), h = 0.45 + 1.5 * rnd(), x = (i - 1.5) * 1.55 + (rnd() - 0.5) * 0.45, z = (j - 1.5) * 1.2 + (rnd() - 0.5) * 0.35 - 1.75;
      leaves.push({ b: [x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2], c: [x, z] });
    }
    const nodes = [];
    const build = (ids, depth) => {
      const b = [9, 9, 9, -9, -9, -9]; ids.forEach((i) => { const l = leaves[i].b; for (let k = 0; k < 3; k++) { b[k] = min(b[k], l[k]); b[k + 3] = max(b[k + 3], l[k + 3]); } });
      const pad = ids.length === 1 ? 0.03 : 0.07 * (5 - depth), n = { b: [b[0] - pad, 0, b[2] - pad, b[3] + pad, b[4] + pad, b[5] + pad], depth, leaf: ids.length === 1 ? ids[0] : -1, kids: [] }; nodes.push(n);
      if (ids.length > 1) { const ax = b[3] - b[0] > b[5] - b[2] ? 0 : 1, s = [...ids].sort((p, q) => leaves[p].c[ax] - leaves[q].c[ax]), half = s.length >> 1; n.kids = [build(s.slice(0, half), depth + 1), build(s.slice(half), depth + 1)]; }
      return n;
    };
    const root = build([...Array(16).keys()], 0);
    const ang = (s) => PI / 2 + 0.5 - ((s + 0.5) / SLOTS) * TAU, ring = (s, r = RAD, y = 0) => [RC[0] + cos(ang(s)) * r, y, RC[2] - sin(ang(s)) * r];
    const over = (n) => [(n.b[0] + n.b[3]) / 2, n.b[4] + 0.28, (n.b[2] + n.b[5]) / 2];
    const block = new Inst(sc.scene, BOX, 16, { edge: 0.5, foot: 0.25 }), tiles = new Inst(sc.scene, BOX, SLOTS, { edge: 0.45, foot: 0.2 }), token = new Inst(sc.scene, CUBE, SLOTS + NT + 4, { edge: 0.5 }), crew = new Inst(sc.scene, CUBE, NT, { edge: 0.35 }), mark = new Inst(sc.scene, WEDGE, 2, { edge: 0 });
    let q, rd, wr, fly, lit, done, rdv = 0, wrv = 0;
    function start() {
      m.reset(); sc.zaps = []; q = []; rd = 0; wr = 1; fly = 1; done = 0; lit = new Array(16).fill(null); rdv = 0; wrv = 1;
      nodes.forEach((n) => { n.t = -9; n.by = null; });
      q[0] = { n: root, from: ring(0, RAD, 3), t0: 0, land: 0.5 };
      for (let i = 0; i < NT; i++) { const h = m.spawn(worker, i, ring(i * 2 - 2, RAD + 1.3, 0.24), 0.25 + 0.3 * i); h.col = Q.th[i]; }
    }
    function* worker(h) {
      while (true) {
        m.op(); const t = rd++; sc.zap(at(h).map((v, i) => v + (i === 1 ? 0.3 : 0)), ring(t, RAD + 0.62, 0.2));   // an atomic add on the read count: its ticket
        yield go(h, ring(t, RAD + 1.0, 0.26), 0.34, 0.45);
        while (!(q[t] && m.t >= q[t].land)) {   // waits at that slot for a node to be stored in it
          if (fly === 0) { const p = at(h), r = hypot(p[0] - RC[0], p[2] - RC[2]) || 1; yield go(h, [RC[0] + ((p[0] - RC[0]) / r) * (RAD + 1.3), 0.24, RC[2] + ((p[2] - RC[2]) / r) * (RAD + 1.3)], 0.5, 0.3); return; }
          yield 0.05;
        }
        const it = q[t], n = it.n; it.held = h;
        yield go(h, over(n), 0.42, 0.9); n.t = m.t; n.by = h.col; yield R(0.2, 0.32);
        if (n.leaf >= 0) lit[n.leaf] = { t: m.t, by: h.col };
        else {
          m.op(); fly += 2; m.op(); const w = wr; wr += 2; sc.zap(over(n), ring(w + 0.5, RAD, 0.2));   // an atomic add on the write count; then the two children, stored
          n.kids.forEach((k, i) => { q[w + i] = { n: k, from: over(n), t0: m.t + 0.05 * i, land: m.t + 0.4 + 0.05 * i }; });
          yield 0.1;
        }
        m.op(); fly--; it.gone = true;
      }
    }
    sc.reset = start;
    sc.step = (dt) => { m.run(dt); if (!m.th.some((h) => h.live)) { done = done || m.t; if (m.t - done > 1.7) start(); } };
    sc.draw = (dt) => {
      const L = sc.ln, t = m.t, k = 1 - exp(-dt * 9); L.begin(); [block, tiles, token, crew, mark].forEach((i) => i.begin());
      leaves.forEach((l, i) => { const b = l.b, on = lit[i], f = on ? clamp((t - on.t) / 0.3) : 0; block.add((b[0] + b[3]) / 2, 0, (b[2] + b[5]) / 2, b[3] - b[0], b[4], b[5] - b[2], on ? mix(Q.clay, on.by, 0.9 * f) : Q.clay, 0.35 * f); });
      nodes.forEach((n) => {   // the boxes: faint, then bright in the colour of the thread that is at it, then calmer
        const age = t - n.t, c = n.by || Q.ink, al = n.by ? lerp(1, 0.42, clamp(age / 1.1)) : 0.2, w = n.by ? lerp(2.6, 1.4, clamp(age / 1.1)) : 1;
        if (n.leaf < 0) L.wire(n.b, c, al, w); else if (n.by && age < 0.9) L.wire(n.b, c, 1 - age / 0.9, 2);
      });
      for (let s = 0; s < SLOTS; s++) { const p = ring(s), full = q.some((it, i) => i % SLOTS === s && !it.gone && !it.held && t >= it.land); tiles.add(p[0], 0, p[2], 0.56, full ? 0.11 : 0.07, 0.42, mix(Q.clay, Q.atom, full ? 0.55 : 0.12), 0, ang(s)); }
      q.forEach((it, s) => {   // the nodes on their way: flying to their slot, sitting in it, or carried off
        if (it.gone || t < it.t0) return; let p;
        if (it.held) { const hp = at(it.held); p = [hp[0], hp[1] + 0.42, hp[2]]; } else { const u = ease((t - it.t0) / (it.land - it.t0)), e = ring(s, RAD, 0.27); p = [lerp(it.from[0], e[0], u), lerp(it.from[1], e[1], u) + 3.2 * u * (1 - u), lerp(it.from[2], e[2], u)]; }
        token.add(p[0], p[1], p[2], 0.28, 0.28, 0.28, Q.ink, 0.3, ang(s));
      });
      for (const h of m.th) { const p = at(h), f = h.live ? 1 : clamp(1 - (t - h.died) / 0.3); if (f > 0) crew.add(p[0], p[1], p[2], 0.46 * f, 0.46 * f, 0.46 * f, h.col, 0.25); }
      rdv += (rd - rdv) * k; wrv += (wr - wrv) * k;
      [[rdv - 0.5, RAD + 0.62, -1], [wrv - 0.5, RAD - 0.6, 1]].forEach(([v, r, s]) => { const p = ring(v, r, 0.02), a = ang(v); mark.add(p[0], p[1], p[2], 0.3, 0.12, 0.36, Q.atom, 0.45, Math.atan2(cos(a) * s, -sin(a) * s)); });
      sc.drawZaps(); L.end(); [block, tiles, token, crew, mark].forEach((i) => i.end());
      sc.tags = []; sc.tag(ring(rdv - 0.5, RAD + 1.25, 0.1), 'read'); sc.tag(ring(wrv - 0.5, RAD - 1.15, 0.1), 'write');
    };
    start(); return sc;
  }

  /* ================= spatial hash radiance cache (from his artifact) ================= */
  function makeRadiance() {
    const NT = 256, SHOWN = 96, CE = 0.5, FY = 2.35, HX = 4, HZ = 3, HT = 5.5, SLOTS = 2048, sc = new Scene({ w: 5.7, h: 5.95, az: 0.2, elv: 0.3, look: [0, 3.2, 2.2], reach: 10, lines: 1100 }), m = sc.m;
    const WHITE = [0.78, 0.76, 0.72], RED = [0.74, 0.1, 0.06], GREEN = [0.13, 0.5, 0.13];
    /* room and two boxes as axis-aligned rectangles: axis, position, u and v ranges, normal sign, albedo */
    const F = []; const face = (ax, at, u0, u1, v0, v1, s, al) => F.push({ ax, at, u0, u1, v0, v1, s, al, nu: round((u1 - u0) / CE), nv: round((v1 - v0) / CE), first: 0 });
    const Y1 = FY + HT; /* u,v axes: x-face (y,z), y-face (x,z), z-face (x,y) */
    face(1, FY, -HX, HX, -HZ, HZ, 1, WHITE); face(1, Y1, -HX, HX, -HZ, HZ, -1, WHITE); face(2, -HZ, -HX, HX, FY, Y1, 1, WHITE); face(0, -HX, FY, Y1, -HZ, HZ, 1, RED); face(0, HX, FY, Y1, -HZ, HZ, -1, GREEN);
    const block = (x0, x1, z0, z1, h) => { const y = FY + h; face(0, x0, FY, y, z0, z1, -1, WHITE); face(0, x1, FY, y, z0, z1, 1, WHITE); face(2, z0, x0, x1, FY, y, -1, WHITE); face(2, z1, x0, x1, FY, y, 1, WHITE); face(1, y, x0, x1, z0, z1, 1, WHITE); };
    block(-2.5, -1, -2, -0.5, 3); block(1, 2.5, -0.5, 1, 1.5);
    const UV = [[1, 2], [0, 2], [0, 1]], cells = [];
    for (const f of F) { f.first = cells.length; for (let j = 0; j < f.nv; j++) for (let i = 0; i < f.nu; i++) { const c = [0, 0, 0], [a, b] = UV[f.ax]; c[f.ax] = f.at; c[a] = f.u0 + (i + 0.5) * CE; c[b] = f.v0 + (j + 0.5) * CE; cells.push({ c, f }); } }
    const hit = (o, d) => { let t = 1e9, F0 = null; for (const f of F) { const k = d[f.ax]; if (k * f.s >= 0) continue; const s = (f.at - o[f.ax]) / k; if (s < 1e-4 || s >= t) continue; const [a, b] = UV[f.ax], u = o[a] + d[a] * s, v = o[b] + d[b] * s; if (u >= f.u0 && u <= f.u1 && v >= f.v0 && v <= f.v1) { t = s; F0 = f; } } if (!F0) return null; const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], [a, b] = UV[F0.ax]; const i = min(F0.nu - 1, floor((p[a] - F0.u0) / CE)), j = min(F0.nv - 1, floor((p[b] - F0.v0) / CE)); p[F0.ax] += F0.s * 1e-3; return { p, f: F0, cell: F0.first + j * F0.nu + i, t }; };
    const mixh = (k) => { k = Math.imul(k ^ (k >>> 9) ^ 0x5bd1e995, 0x9e3779b1); k = Math.imul(k ^ (k >>> 13), 0x85ebca6b); return (k ^ (k >>> 16)) >>> 0; };
    const shell = new Inst(sc.scene, BOX, 8, { edge: 0.55, foot: 0.1 }), tile = new Inst(sc.scene, CUBE, cells.length, { edge: 0.1, recv: false, cast: false }), mem = new Inst(sc.scene, CUBE, SLOTS, { edge: 0.16, recv: false, cast: false }), spark = new Inst(sc.scene, BALL, SHOWN, { edge: 0, cast: false }), lamp = new Inst(sc.scene, CUBE, 1, { edge: 0.4, cast: false });
    /* the table, drawn as a sloped board in front of the room */
    const TW = 64, TS = 0.152, A = 0.5, B0 = [0, 0.3, 8.9], slotAt = (s) => { const x = ((s % TW) - TW / 2 + 0.5) * TS, v = (floor(s / TW) + 0.5) * TS; return [x, B0[1] + v * sin(A), B0[2] - v * cos(A)]; };
    const slab = new T.Mesh(new T.BoxGeometry(TW * TS + 0.3, 0.16, 32 * TS + 0.3), clay({ edge: 0.6 })); slab.geometry.setAttribute('glow', new T.Float32BufferAttribute(new Float32Array(24), 1)); slab.rotation.x = A; { const c = slotAt(16 * TW - TW / 2); slab.position.set(0, c[1] - 0.13, c[2] - 0.06); } slab.castShadow = slab.receiveShadow = true; sc.scene.add(slab);
    const board = new T.Group(); board.rotation.x = A; board.position.set(0, B0[1], B0[2]); sc.scene.add(board); board.add(mem.mesh);
    const EYE = [-3.1, 6.9, 10.6]; let keys, sum, slot, shown, pop, light, claimed, turn = 0, links;
    function start() { m.reset(); keys = new Int32Array(SLOTS).fill(-1); sum = new Float32Array(SLOTS * 4); slot = new Int32Array(cells.length).fill(-1); shown = new Float32Array(cells.length * 3); pop = new Float32Array(cells.length); links = []; claimed = 0; const k = turn++ % 3; light = { x: [0, -1.9, 1.9][k], z: [0, 0.4, -0.6][k], w: 1.15, d: 0.95, e: [[21, 19, 15.5], [23, 17, 11], [15, 18.5, 24]][k] }; for (let i = 0; i < NT; i++) m.spawn(path, i, EYE, R(0, 1.6)); }
    const direct = (p, f) => { const out = [0, 0, 0]; for (let q = 0; q < 3; q++) { const l = [light.x + R(-1, 1) * light.w, Y1 - 0.02, light.z + R(-1, 1) * light.d], d = [l[0] - p[0], l[1] - p[1], l[2] - p[2]], D = hypot(...d); if (D < 0.05) continue; const w = d.map((v) => v / D), cs = w[f.ax] * f.s, cl = w[1]; if (cs <= 0 || cl <= 0) continue; const h = hit(p, w); if (h && h.t < D - 0.06) continue; const g = (cs * cl * 4 * light.w * light.d) / (D * D * PI) / 3; for (let c = 0; c < 3; c++) out[c] += f.al[c] * light.e[c] * g; } return out; };
    function* path(h) {
      while (true) {
        let o = EYE, d, q;
        do { const e = [R(-HX, HX), R(FY, Y1), R(-HZ, HZ)]; d = e.map((v, i) => v - EYE[i]); const l = hypot(...d); d = d.map((v) => v / l); q = hit(o, d); } while (!q);
        h.path = [{ a: EYE, b: q.p, t0: m.t, t1: m.t + 0.36 }]; yield 0.36;
        for (let b = 0; b < 3; b++) {
          /* find or claim the slot */
          const c = q.cell; let s = mixh(c) % SLOTS; m.op();
          while (keys[s] !== -1 && keys[s] !== c) { s = (s + 1) % SLOTS; m.op(); }
          if (slot[c] < 0) { keys[s] = c; claimed++; slot[c] = s; if (h.lane < SHOWN) links.push([q.p, s, m.t]); }
          h.mark = [q.p, m.t];
          /* bounce, and read what strangers left there */
          const L = direct(q.p, q.f); let z; do { z = [R(-1, 1), R(-1, 1), R(-1, 1)]; } while (hypot(...z) > 1 || hypot(...z) < 0.1); const zl = hypot(...z); z = z.map((v) => v / zl); z[q.f.ax] += q.f.s; const n = hypot(...z); z = z.map((v) => v / n);
          const r = hit(q.p, z), end = r ? r.p : q.p.map((v, i) => v + z[i] * 4), T1 = 0.26; h.path.push({ a: q.p, b: end, t0: m.t, t1: m.t + T1 }); yield T1;
          if (r && slot[r.cell] >= 0) { const k = slot[r.cell] * 4, w = sum[k + 3]; if (w) for (let i = 0; i < 3; i++) L[i] += (q.f.al[i] * sum[k + i]) / w; }
          const k = s * 4; m.op(); sum[k] += L[0]; sum[k + 1] += L[1]; sum[k + 2] += L[2]; sum[k + 3]++; yield 0.05;
          if (!r) break; q = r;
        }
        yield R(0.02, 0.14);
      }
    }
    const film = (v) => 1 - exp(-1.35 * v), dark = [0.012, 0.013, 0.02];
    sc.reset = start; sc.step = (dt) => { m.run(dt); if (m.t > 34) start(); };
    sc.draw = (dt) => {
      const L = sc.ln, t = m.t, k = 1 - exp(-dt * 6); L.begin(); [shell, tile, mem, spark, lamp].forEach((i) => i.begin()); slab.material.color.setRGB(...Q.clay, T.LinearSRGBColorSpace);
      const w = 0.16, sh = mix(Q.clay, [0, 0, 0], 0.25); shell.add(0, FY - 0.2, 0, 2 * HX + 2 * w, 0.19, 2 * HZ + 0.1, sh); shell.add(0, Y1 + 0.01, 0, 2 * HX + 2 * w, w, 2 * HZ + 0.1, sh); shell.add(0, FY - 0.2, -HZ - w / 2 - 0.02, 2 * HX + 2 * w, HT + 0.2, w, sh); shell.add(-HX - w / 2 - 0.01, FY - 0.2, 0, w, HT + 0.2, 2 * HZ + 0.1, sh); shell.add(HX + w / 2 + 0.01, FY - 0.2, 0, w, HT + 0.2, 2 * HZ + 0.1, sh);
      shell.add(-1.75, FY, -1.25, 1.46, 2.96, 1.46, sh); shell.add(1.75, FY, 0.25, 1.46, 1.46, 1.46, sh); shell.add(0, 0, -0.6, 6.4, FY - 0.2, 3.4, sh);
      cells.forEach((c, i) => {
        const s = slot[i]; if (s < 0) return; pop[i] += (1 - pop[i]) * k * 1.3; const o = s * 4, n = sum[o + 3], a = i * 3; for (let q = 0; q < 3; q++) shown[a + q] += ((n ? film(sum[o + q] / n) : dark[q]) - shown[a + q]) * k;
        const z = CE * 0.96 * pop[i], e = 0.05, p = [...c.c]; p[c.f.ax] += c.f.s * 0.015; tile.add(p[0], p[1], p[2], c.f.ax === 0 ? e : z, c.f.ax === 1 ? e : z, c.f.ax === 2 ? e : z, [shown[a], shown[a + 1], shown[a + 2]], 1);
      });
      for (let s = 0; s < SLOTS; s++) { const c = keys[s], on = c >= 0, a = c * 3, x = ((s % TW) - TW / 2 + 0.5) * TS, v = (floor(s / TW) + 0.5) * TS; mem.add(x, on ? 0.03 : -0.01, -v, TS * 0.9, 0.06, TS * 0.9, on ? [shown[a], shown[a + 1], shown[a + 2]] : mix(Q.clay, Q.ink, 0.13), on ? 1 : 0.15); }
      lamp.add(light.x, Y1 - 0.02, light.z, light.w * 2, 0.06, light.d * 2, light.e.map((v) => film(v / 9)), 1);
      /* eye, rays, hits */
      const ray = [0.85, 0.86, 1]; for (const s of [[-0.55, -0.36], [0.55, -0.36], [0.55, 0.36], [-0.55, 0.36]].map((q, i, r) => [q, r[(i + 1) % 4]])) { const f = (q) => [EYE[0] + q[0], EYE[1] + q[1] - 0.25, EYE[2] - 1]; L.seg(f(s[0]), f(s[1]), Q.ink, 0.9, 1.8); L.seg(EYE, f(s[0]), Q.ink, 0.9, 1.8); }
      for (const h of m.th) { if (!h.path || h.lane >= SHOWN) continue; for (const g of h.path) { const u = (t - g.t0) / (g.t1 - g.t0); if (u < 0 || u > 2.1) continue; const f = u > 1 ? clamp(2.1 - u) / 1.1 : 1, e = clamp(u), tail = u > 1 ? clamp((u - 1) / 1.1) : 0, P0 = g.a.map((v, i) => lerp(v, g.b[i], max(tail, e - 0.75))), P1 = g.a.map((v, i) => lerp(v, g.b[i], e)); L.seg(P0, P1, ray, 0.03 * f, 1.3, 0.42 * f); } if (h.mark) { const f = 1 - (t - h.mark[1]) / 0.35; if (f > 0) { const r = 0.035 + 0.075 * f; spark.add(...h.mark[0], r, r, r, Q.atom, 0.7); } } }
      links = links.filter((q) => t - q[2] < 0.75); for (const [p, s, a] of links) L.seg(p, slotAt(s), Q.atom, 0.5 * (1 - (t - a) / 0.75), 1.2);
      L.end(); [shell, tile, mem, spark, lamp].forEach((i) => i.end());
      sc.tags = []; const c = slotAt(5); sc.tag([0, -0.2, B0[2] + 0.75], `hash table: ${claimed} of ${SLOTS} slots`);
    };
    start(); return sc;
  }

  /* ================= the renderer, and the picture on the stage ================= */
  const make = { bvh: makeBvh, radiance: makeRadiance }, scenes = {}, v3 = new T.Vector3();
  let gl = null, dead = false, sized = '';
  function ensure() {
    if (gl || dead) return gl;
    try {
      gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.setClearColor(0x000000, 0);
    } catch (err) { gl = null; dead = true; }
    return gl;
  }
  function scene(key) { if (!scenes[key]) { theme(); scenes[key] = make[key](); scenes[key].last = null; } return scenes[key]; }
  function restart(key) { if (dead || !ensure()) return; try { const sc = scene(key); sc.reset(); sc.last = null; } catch (err) { console.error(err); dead = true; } }
  function draw(ctx, key, r, a = 1) {
    if (!ensure()) return false;
    try {
      theme(); const sc = scene(key), now = TIME, dt = sc.last === null ? 0 : clamp(now - sc.last, 0, 0.05); sc.last = now;
      if (dt > 0) sc.step(dt);
      sc.sway = reduced ? 0 : 0.16 * sin(now * 0.22 + (key === 'bvh' ? 0 : 2)); sc.draw(dt || 0.016);
      const k = clamp(K, 0.5, 2), w = round(r[2]), h = round(r[3]);
      if (sized !== `${w}x${h}@${k}`) { sized = `${w}x${h}@${k}`; gl.setPixelRatio(k); gl.setSize(w, h, false); }
      U.res.value.set(w * k, h * k); U.dpr.value = k * clamp(w / 520, 0.5, 1);
      sc.camera(w / h); gl.shadowMap.needsUpdate = true; gl.render(sc.scene, sc.cam);
      ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(gl.domElement, r[0], r[1], r[2], r[3]);
      for (const g of sc.tags) { v3.set(...g.p).project(sc.cam); if (v3.z > 1) continue; wText(ctx, g.text, r[0] + ((v3.x + 1) / 2) * r[2], r[1] + ((1 - v3.y) / 2) * r[3], { px: 19, family: MONO, color: PAL.accent, align: 'center', weight: 600 }); }
      ctx.restore();
      return true;
    } catch (err) { console.error(err); dead = true; return false; }
  }
  return { ok: true, draw, restart };
})();
