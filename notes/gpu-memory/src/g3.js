// ---------- the two 3D animations of beats 72b and 72c (three.js, drawn off the stage) ----------
// Erfan, 26 Dec: "generate 3d animations for both, you can use the radiance cache thing from here [his artifact 'GPU
// atomics as messengers', #radiance], but I don't like the ring buffer thing here".
// The kit below (the simulated threads, the clay material, instanced boxes, screen-space lines, the scene with its
// camera and lights) is taken from that artifact, as it is there, with three changes: the colours are this stage's
// (mint for the atomics, as the accent is everywhere in this video; a warm clay; the picture has no ground of its own
// and is laid on the stage), the labels are drawn on the stage, and the page's thread timelines and code heat are left
// out. Both scenes are new. The BVH one is in place of his page's (sixteen pawns round a ring of 64 slots round a
// terrain), which is the one he does not like. The other was first that page's hashed radiance cache; then, the same
// day: "for the last examples about ordering. make it generic producer consumer ring buffer thing and on the right
// show the bvh traversal".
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

  /* ================= producers and consumers on a ring buffer (new) ================= */
  // Erfan, 26 Dec: "make it generic producer consumer ring buffer thing": "a producer-consumer setup when some threads
  // produce work for others to consume in a ring buffer managed by atomics". The ring of slots in the middle, with a
  // write mark and a read mark. Two producers on the left (blue): each makes a piece of work at its bench, takes a
  // ticket at the write mark (an atomic add), carries the piece to that slot and stores it there. Two consumers on the
  // right (amber): each takes a ticket at the read mark (an atomic add), waits at that slot until a piece is stored in
  // it, carries it to its bench and works it off. It never ends: both marks go round and round the ring.
  function makeRing() {
    const SLOTS = 16, RAD = 1.85, HOME = [[-3.65, -1.05], [-3.65, 1.2], [3.65, -1.05], [3.65, 1.2]], sc = new Scene({ w: 4.55, h: 3.0, az: 0.1, elv: 0.74, look: [0, 0.3, 0.2], reach: 9, lines: 300 }), m = sc.m;
    const ang = (s) => PI / 2 + 0.6 - ((s + 0.5) / SLOTS) * TAU, ring = (s, r = RAD, y = 0) => [cos(ang(s)) * r, y, -sin(ang(s)) * r];
    const tiles = new Inst(sc.scene, BOX, SLOTS, { edge: 0.45, foot: 0.2 }), pads = new Inst(sc.scene, BOX, 4, { edge: 0.45, foot: 0.2 }), token = new Inst(sc.scene, CUBE, SLOTS + 12, { edge: 0.5 }), crew = new Inst(sc.scene, CUBE, 4, { edge: 0.35 }), mark = new Inst(sc.scene, WEDGE, 2, { edge: 0 });
    let q, rd, wr, taken, rdv = 0, wrv = 0;
    const home = (i, y = 0.27) => [HOME[i][0], y, HOME[i][1]];
    function start() {
      m.reset(); sc.zaps = []; q = new Map(); rd = 0; wr = 0; taken = 0; rdv = 0; wrv = 0;
      for (let i = 0; i < 2; i++) { const h = m.spawn(producer, i, home(i), 0.2 + 0.45 * i); h.col = Q.th[0]; h.make = 0; }
      for (let i = 2; i < 4; i++) { const h = m.spawn(consumer, i, home(i), 0.9 + 0.5 * (i - 2)); h.col = Q.th[2]; h.work = null; }
    }
    function* producer(h) {
      while (true) {
        while (wr - taken >= 9) yield 0.1;           // enough is waiting in the ring: let the consumers catch up
        h.made = m.t; h.make = 1; yield 0.34;        // a piece of work, made at the bench
        m.op(); const w = wr++; sc.zap(at(h).map((v, i) => v + (i === 1 ? 0.3 : 0)), ring(w + 0.5, RAD - 0.62, 0.2));   // an atomic add on the write count: which slot is its
        h.carry = true; yield go(h, ring(w, RAD + 0.95, 0.27), 0.46, 0.55);
        h.make = 0; h.carry = false; q.set(w, { land: m.t + 0.12, from: at(h), t0: m.t }); yield 0.16;   // the piece, stored in the slot
        yield go(h, home(h.lane), 0.46, 0.5); yield R(0.02, 0.2);
      }
    }
    function* consumer(h) {
      while (true) {
        m.op(); const r = rd++; sc.zap(at(h).map((v, i) => v + (i === 1 ? 0.3 : 0)), ring(r + 0.5, RAD + 0.62, 0.2));   // an atomic add on the read count: its ticket
        yield go(h, ring(r, RAD + 0.95, 0.27), 0.46, 0.55);
        while (!(q.has(r) && m.t >= q.get(r).land)) yield 0.05;   // waits at that slot for a piece to be stored in it
        q.delete(r); taken++; h.hold = true; yield go(h, home(h.lane), 0.46, 0.5);
        h.hold = false; h.work = m.t; yield 0.95; h.work = null; yield R(0.05, 0.3);   // works it off at its bench, which takes a while: work waits in the ring
      }
    }
    sc.reset = start; sc.step = (dt) => m.run(dt);
    sc.draw = (dt) => {
      const L = sc.ln, t = m.t, k = 1 - exp(-dt * 9); L.begin(); [tiles, pads, token, crew, mark].forEach((i) => i.begin());
      for (let s = 0; s < SLOTS; s++) { const p = ring(s); let full = false; q.forEach((it, i) => { if (i % SLOTS === s && t >= it.land) full = true; }); tiles.add(p[0], 0, p[2], 0.6, full ? 0.11 : 0.07, 0.48, mix(Q.clay, Q.atom, full ? 0.55 : 0.12), 0, ang(s)); }
      HOME.forEach(([x, z], i) => pads.add(x, 0, z, 1.25, 0.06, 1.25, mix(Q.clay, i < 2 ? Q.th[0] : Q.th[2], 0.22)));
      q.forEach((it, i) => { const u = ease((t - it.t0) / (it.land - it.t0)), e = ring(i, RAD, 0.27); token.add(lerp(it.from[0], e[0], u), lerp(it.from[1] + 0.4, e[1], u), lerp(it.from[2], e[2], u), 0.3, 0.3, 0.3, Q.ink, 0.3, ang(i)); });
      for (const h of m.th) {
        const p = at(h); crew.add(p[0], p[1], p[2], 0.5, 0.5, 0.5, h.col, 0.25);
        if (h.lane < 2 && h.make) { const g = h.carry ? 1 : ease((t - h.made) / 0.4); token.add(p[0], p[1] + 0.25 + 0.17 * g, p[2], 0.3 * g, 0.3 * g, 0.3 * g, Q.ink, 0.3); }   // the piece it is making, then carrying
        if (h.hold) token.add(p[0], p[1] + 0.42, p[2], 0.3, 0.3, 0.3, Q.ink, 0.3);
        if (h.work !== null && h.work !== undefined) { const g = 1 - ease((t - h.work) / 0.95); token.add(p[0], p[1] + 0.25 + 0.17 * g, p[2], 0.3 * g, 0.3 * g, 0.3 * g, mix(Q.ink, h.col, 1 - g), 0.3); }   // worked off: it takes the consumer's colour and goes
      }
      rdv += (rd - rdv) * k; wrv += (wr - wrv) * k;
      [[rdv - 0.5, RAD + 0.64, -1], [wrv - 0.5, RAD - 0.62, 1]].forEach(([v, r, s]) => { const p = ring(v, r, 0.02), a = ang(v); mark.add(p[0], p[1], p[2], 0.3, 0.12, 0.36, Q.atom, 0.45, Math.atan2(cos(a) * s, -sin(a) * s)); });
      sc.drawZaps(); L.end(); [tiles, pads, token, crew, mark].forEach((i) => i.end());
      sc.tags = []; sc.tag(ring(rdv - 0.5, RAD + 1.3, 0.1), 'read'); sc.tag(ring(wrv - 0.5, RAD - 1.2, 0.1), 'write'); sc.tag([-3.65, 0.2, -2.15], 'producers'); sc.tag([3.65, 0.2, -2.15], 'consumers');
    };
    start(); return sc;
  }

  /* ================= the renderer, and the picture on the stage ================= */
  const make = { ring: makeRing, bvh: makeBvh }, scenes = {}, v3 = new T.Vector3();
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
      sc.sway = reduced ? 0 : (key === 'bvh' ? 0.16 : 0.1) * sin(now * 0.22 + (key === 'bvh' ? 0 : 2)); sc.draw(dt || 0.016);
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
