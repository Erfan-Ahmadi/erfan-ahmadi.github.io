// ---------- the Lego castle, drawn with WebGPU ----------
// A port of Erfan's artifact "MLAB without an interlock" (its version 1798011780-d70a), cut down to what the video
// shows: the castle, the camera going round it, MLAB with nothing guarding the read-modify-write (the flicker), and
// ordinary blending with the pieces drawn back to front or in a random order. The model code, the camera and the
// passes are the artifact's; its controls, split view, loupe, flicker map and exact sort are left out. Added here:
// the pieces leaving upwards one by one, and a colour behind the model so the picture has no edge on the stage.
// The parts are LDraw's (ldraw.org, CC BY 2.0). The castle was designed for the artifact by the Claude chat that
// made it (a script places its 870 pieces); it is not a copy of a LEGO set.
// LEGO.render starts one frame; its picture is read back from the GPU and lands in LEGO.canvas, an ordinary 2D canvas,
// a frame or two later. The stage draws whatever is there. LEGO.settled() resolves once nothing is on its way.
const LEGO = (() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const BASE = [50, 38], VIEW0 = { yaw: -0.52, pitch: 0.34, dist: 2300, ty: 235 };   // the castle's baseplate in studs, and its opening camera
  const COLORS = [   // name, linear rgb, opacity multiplier (0: opaque)
    ['clear',   .74, .88, .96, .50], ['ice',     .30, .74, .95, .70], ['cyan',   .01, .52, .78, 1], ['blue',  .01, .13, .80, 1.1],
    ['navy',    .02, .04, .45, 1.1], ['violet',  .30, .05, .68, 1],   ['magenta',.80, .03, .40, 1], ['pink',  .98, .22, .48, 1],
    ['red',     .82, .01, .02, 1.1], ['orange',  1.0, .24, .01, 1],   ['amber',  1.0, .47, .02, 1], ['yellow',.98, .78, .06, 1],
    ['lime',    .36, .78, .04, 1],   ['green',   .01, .46, .12, 1],   ['teal',   .00, .38, .36, 1], ['white', .84, .84, .82, 0],
    ['brown',   .30, .12, .04, 0],
  ];
  const colorIndex = Object.fromEntries(COLORS.map((c, i) => [c[0], i])), opaque = name => COLORS[colorIndex[name]][4] === 0;

  // ───────────── model: every piece is written into one vertex stream, see-through pieces first ─────────────
  let library;
  const shapes = new Map(), COS = [1, 0, -1, 0], SIN = [0, 1, 0, -1], sgn = v => v >= 0 ? 1 : -1;
  const oct = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z); let a = x / s, b = y / s; if (z < 0) [a, b] = [(1 - Math.abs(b)) * sgn(a), (1 - Math.abs(a)) * sgn(b)]; return (Math.round(a * 127) & 255) | (Math.round(b * 127) & 255) << 8; };
  function shape(id, r) {                              // a part after r quarter turns, unindexed, shrunk 0.25 LDU per side: real bricks have clearance too, and touching faces must not share a depth
    const key = id + '/' + r; if (shapes.has(key)) return shapes.get(key);
    const { v, t } = library.get(id), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < v.length; i += 4) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], v[i + a] / 100); hi[a] = Math.max(hi[a], v[i + a] / 100); }
    const mid = lo.map((l, a) => (l + hi[a]) / 2), fit = lo.map((l, a) => 1 - .5 / (hi[a] - l)), pos = new Float32Array(t.length * 3), nrm = new Uint32Array(t.length);
    t.forEach((i, o) => {
      const [x, y, z] = mid.map((m, a) => m + (v[i * 4 + a] / 100 - m) * fit[a]); pos.set([x * COS[r] + z * SIN[r], y, z * COS[r] - x * SIN[r]], o * 3);
      const n = v[i * 4 + 3]; let a = (n << 24 >> 24) / 127, b = (n << 16 >> 24) / 127; const c = 1 - Math.abs(a) - Math.abs(b);
      if (c < 0) [a, b] = [(1 - Math.abs(b)) * sgn(a), (1 - Math.abs(a)) * sgn(b)];
      nrm[o] = oct(a * COS[r] + c * SIN[r], b, c * COS[r] - a * SIN[r]);
    });
    const s = { n: t.length, pos, nrm, mid: [mid[0] * COS[r] + mid[2] * SIN[r], mid[1], mid[2] * COS[r] - mid[0] * SIN[r]] }; shapes.set(key, s); return s;
  }
  function buildModel(parts, bricks) {
    library ??= new Map(parts.map(p => [p.id, p]));
    const N = bricks.length, first = new Uint32Array(N), count = new Uint32Array(N), mid = new Float32Array(N * 3), solid = bricks.map(b => +opaque(b[1])), upTo = [new Uint32Array(N + 1), new Uint32Array(N + 1)], start = [0, 0];
    bricks.forEach((b, i) => { count[i] = shape(b[0], b[5]).n; for (const s of [0, 1]) upTo[s][i + 1] = upTo[s][i] + (solid[i] === s ? count[i] : 0); });
    const [W, D] = BASE, SEG = 12, X = W * 10, Z = D * 10; start[1] = upTo[0][N];
    const base = { first: start[1] + upTo[1][N], count: 36 + W * D * SEG * 9 }, data = new ArrayBuffer((base.first + base.count) * 16), f = new Float32Array(data), u = new Uint32Array(data);
    let o = 0; const put = (x, y, z, n) => { f[o] = x; f[o + 1] = y; f[o + 2] = z; u[o + 3] = n | colorIndex.white << 16; o += 4; };
    bricks.forEach(([id, color, bx, by, bz, r], i) => {
      const s = shape(id, r), c = colorIndex[color] << 16; first[i] = start[solid[i]] + upTo[solid[i]][i]; mid.set([bx + s.mid[0], by + s.mid[1], bz + s.mid[2]], i * 3);
      for (let v = 0, p = 0, o = first[i] * 4; v < s.n; v++, o += 4) { f[o] = bx + s.pos[p++]; f[o + 1] = by + s.pos[p++]; f[o + 2] = bz + s.pos[p++]; u[o + 3] = s.nrm[v] | c; }
    });
    o = base.first * 4;                                // opaque baseplate: a slab and its studs
    const quad = (n, ...p) => { for (const i of [0, 1, 2, 0, 2, 3]) put(...p[i], oct(...n)); };
    quad([0, 1, 0], [-X, 0, Z], [X, 0, Z], [X, 0, -Z], [-X, 0, -Z]); quad([0, -1, 0], [-X, -8, -Z], [X, -8, -Z], [X, -8, Z], [-X, -8, Z]);
    quad([0, 0, 1], [-X, -8, Z], [X, -8, Z], [X, 0, Z], [-X, 0, Z]); quad([0, 0, -1], [X, -8, -Z], [-X, -8, -Z], [-X, 0, -Z], [X, 0, -Z]);
    quad([1, 0, 0], [X, -8, Z], [X, -8, -Z], [X, 0, -Z], [X, 0, Z]); quad([-1, 0, 0], [-X, -8, -Z], [-X, -8, Z], [-X, 0, Z], [-X, 0, -Z]);
    const up = oct(0, 1, 0), rim = Array.from({ length: SEG + 1 }, (_, i) => { const a = i / SEG * 2 * Math.PI, x = Math.sin(a), z = Math.cos(a); return [6 * x, 6 * z, oct(x, 0, z)]; });
    for (let i = 0; i < W; i++) for (let k = 0; k < D; k++) for (let s = 0; s < SEG; s++) {
      const cx = (i + .5) * 20 - X, cz = (k + .5) * 20 - Z, [ax, az, an] = rim[s], [bx, bz, bn] = rim[s + 1];
      put(cx + ax, 0, cz + az, an); put(cx + bx, 0, cz + bz, bn); put(cx + bx, 4, cz + bz, bn); put(cx + ax, 0, cz + az, an); put(cx + bx, 4, cz + bz, bn); put(cx + ax, 4, cz + az, an);
      put(cx, 4, cz, up); put(cx + ax, 4, cz + az, up); put(cx + bx, 4, cz + bz, up);
    }
    return { N, first, count, mid, solid, upTo, start, base, data, sorted: Array.from({ length: N }, (_, i) => i), random: Array.from({ length: N }, (_, i) => i), near: new Float32Array(N), sortedFor: null };
  }

  // ───────────── drawing order ─────────────
  let M = null;
  const pace = () => M.N / clamp(M.N / 110, 3.5, 8);   // pieces a second while they appear
  function sortFor(yaw, pitch) {                       // painter's order for a view: the farthest piece first, measured at each piece's centre
    const key = yaw.toFixed(4) + '/' + pitch.toFixed(4); if (M.sortedFor === key) return;
    const cp = Math.cos(pitch), z = [cp * Math.sin(yaw), Math.sin(pitch), cp * Math.cos(yaw)], { near, mid } = M;
    for (let i = 0; i < M.N; i++) near[i] = mid[i * 3] * z[0] + mid[i * 3 + 1] * z[1] + mid[i * 3 + 2] * z[2];
    M.sorted.sort((a, b) => near[a] - near[b]); M.sortedFor = key;
  }
  // instance_index tells the vertex shader a piece's place while it is still dropping in, or its turn to leave
  function drawPieces(pass, order, solid, o) {
    const n = Math.min(M.N, Math.ceil(o.reveal)), settled = o.span > 0 ? Math.max(0, Math.floor(o.reveal - o.span)) : n, leaving = o.liftSpan > 0;
    let from = 0;
    if (!order && !leaving) { const verts = M.upTo[solid][settled]; if (verts) pass.draw(verts, 1, M.start[solid], 0); from = settled; }   // building order is memory order: one draw covers everything settled
    for (let r = from; r < n; r++) { const i = order ? order[r] : r; if (M.solid[i] === solid) pass.draw(M.count[i], 1, M.first[i], leaving ? M.rank[i] + 1 : r < settled ? 0 : r + 1); }
  }

  // ───────────── camera (column-major matrices, reversed depth, no far plane) ─────────────
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const mul = (a, b) => { const o = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  function camera(o, W, H) {                           // the model fitted and centred in a picture of W by H
    const cp = Math.cos(o.pitch), z = [cp * Math.sin(o.yaw), Math.sin(o.pitch), cp * Math.cos(o.yaw)], x = norm(cross([0, 1, 0], z)), y = cross(z, x), eye = [0, o.ty, 0].map((v, i) => v + o.dist * z[i]);
    const near = 20, aspect = W / H, f = 1 / Math.max(0.232, (0.36 * H) / W);
    const view = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
    const proj = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, 0, -1, 0, 0, near, 0];
    const invProj = [aspect / f, 0, 0, 0, 0, 1 / f, 0, 0, 0, 0, 0, 1 / near, 0, 0, -1, 0];
    return { eye, viewProj: mul(proj, view), inv: mul([...x, 0, ...y, 0, ...z, 0, ...eye, 1], invProj) };
  }

  // ───────────── GPU ─────────────
  const api = { state: 'off', why: '', canvas: null, shown: 0, N: 0, VIEW0, pace: () => (M ? pace() : 1) };
  let device, q, g2, want, globals, sceneGroup, vbuf, S = null, pipes, L, seq = 0, pending = 0, inflight = 0, waiting = [];
  const light = norm([-0.42, 1, -0.62]);
  async function init(data) {
    if (api.state !== 'off') return api.state;
    api.state = 'loading';
    try {
      const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
      if (!adapter) throw Error('this browser has no WebGPU');
      want = Math.min(adapter.limits.maxStorageBufferBindingSize, adapter.limits.maxBufferSize, 1 << 30);
      device = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: want, maxBufferSize: want } });
      device.addEventListener('uncapturederror', (e) => console.error('GPU: ' + e.error.message));
      device.lost.then((i) => { if (i.reason !== 'destroyed') { api.state = 'failed'; api.why = 'the GPU stopped responding'; } });
      q = device.queue;
      const U = GPUBufferUsage, V = GPUShaderStage.VERTEX, FS = GPUShaderStage.FRAGMENT;
      api.canvas = document.createElement('canvas'); g2 = api.canvas.getContext('2d');
      const uniform = (size) => device.createBuffer({ size, usage: U.UNIFORM | U.COPY_DST });
      globals = uniform(208); const palette = uniform(512);
      const pal = new Float32Array(128); COLORS.forEach((c, i) => pal.set(c.slice(1), i * 4)); q.writeBuffer(palette, 0, pal);

      // layouts and pipelines
      const layout = (entries) => device.createBindGroupLayout({ entries: entries.map(([visibility, kind], binding) => ({ binding, visibility, ...kind })) });
      const uni = { buffer: { type: 'uniform' } }, rw = { buffer: { type: 'storage' } }, ro = { buffer: { type: 'read-only-storage' } };
      const tex = { texture: { sampleType: 'unfilterable-float' } }, texD = { texture: { sampleType: 'depth' } };
      L = { scene: layout([[V | FS, uni], [V | FS, uni]]), racy: layout([[FS, texD], [FS, rw]]), resolve: layout([[FS, tex], [FS, ro]]), finish: layout([[FS, tex], [FS, tex]]) };
      const mod = (...ids) => device.createShaderModule({ label: ids.join('+'), code: ids.map((i) => LEGO_WGSL[i]).join('\n') });
      const Mod = { stage: mod('common', 'stage'), racy: mod('common', 'mlab', 'racy'), resolve: mod('common', 'mlab', 'output', 'resolve'), blend: mod('common', 'output', 'blend') };
      const mesh = [{ arrayStride: 16, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'snorm8x2' }, { shaderLocation: 2, offset: 14, format: 'uint8x2' }] }];
      const pipe = (module, vs, fs, groups, targets, extra = {}, constants) => device.createRenderPipeline({ label: fs, layout: device.createPipelineLayout({ bindGroupLayouts: groups }),
        vertex: { module, entryPoint: vs, buffers: vs === 'vsFull' ? [] : mesh }, fragment: { module, entryPoint: fs, targets: targets.map((t) => (typeof t === 'string' ? { format: t } : t)), constants }, ...extra });
      const depth = (depthCompare, depthWriteEnabled = false) => ({ depthStencil: { format: 'depth32float', depthWriteEnabled, depthCompare } }), overBlend = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' };
      const cache = new Map(), memo = (key, make) => cache.get(key) ?? cache.set(key, make()).get(key);
      pipes = {
        floor: pipe(Mod.stage, 'vsFull', 'fsFloor', [L.scene], ['rgba16float'], depth('always')),
        opaque: pipe(Mod.stage, 'vsMesh', 'fsOpaque', [L.scene], ['rgba16float'], depth('greater', true)),
        blend: pipe(Mod.blend, 'vsMesh', 'fsBlend', [L.scene], [{ format: 'rgba16float', blend: { color: overBlend, alpha: overBlend } }], depth('greater')),
        finish: pipe(Mod.blend, 'vsFull', 'fsFinish', [L.scene, L.finish], ['rgba8unorm']),
        racy: (K) => memo('racy' + K, () => pipe(Mod.racy, 'vsMesh', 'fsRacy', [L.scene, L.racy], [], depth('always'), { K })),
        resolve: (K) => memo('resolve' + K, () => pipe(Mod.resolve, 'vsFull', 'fsResolve', [L.scene, L.resolve], ['rgba8unorm'], {}, { K })),
      };
      sceneGroup = group(L.scene, globals, palette);

      // the model, and the orders its pieces can be drawn or leave in
      M = buildModel(data.parts, data.castle);
      vbuf = device.createBuffer({ size: M.data.byteLength, usage: U.VERTEX | U.COPY_DST }); q.writeBuffer(vbuf, 0, M.data); M.data = null;
      const rnd = mulberry(7); for (let i = M.N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [M.random[i], M.random[j]] = [M.random[j], M.random[i]]; }
      const height = Array.from({ length: M.N }, (_, i) => M.mid[i * 3 + 1] + 90 * rnd());   // the top of the castle leaves first, give or take
      M.rank = new Uint32Array(M.N); Array.from({ length: M.N }, (_, i) => i).sort((a, b) => height[b] - height[a]).forEach((i, turn) => { M.rank[i] = turn; });
      api.N = M.N; api.state = 'ready';
    } catch (err) { api.state = 'failed'; api.why = String(err.message || err); console.warn('Lego: ' + api.why); }
    return api.state;
  }
  const group = (layout, ...res) => device.createBindGroup({ layout, entries: res.map((r, binding) => ({ binding, resource: r instanceof GPUBuffer ? { buffer: r } : r })) });

  // buffers and textures that depend on the picture's size
  function resize(cw, ch, pixel, k) {
    const px = Math.max(pixel, Math.ceil(Math.sqrt((cw * ch * k * 8) / want))), w = Math.ceil(cw / px), h = Math.ceil(ch / px);   // never ask for more than the adapter can bind
    if (S && S.w === w && S.h === h && S.k === k) return;
    S?.res.forEach((r) => r.destroy());
    const U = GPUBufferUsage, X = GPUTextureUsage, res = [], T = (format, more = 0) => { const t = device.createTexture({ size: [w, h], format, usage: X.RENDER_ATTACHMENT | X.TEXTURE_BINDING | more }); res.push(t); return t; };
    const color = T('rgba16float').createView(), depth = T('depth32float').createView(), blended = T('rgba16float').createView(), outTex = T('rgba8unorm', X.COPY_SRC), out = outTex.createView();
    const layers = device.createBuffer({ size: w * h * k * 8, usage: U.STORAGE | U.COPY_DST }); res.push(layers);
    const row = Math.ceil(w / 64) * 256, back = Array.from({ length: 3 }, () => { const buf = device.createBuffer({ size: row * h, usage: U.COPY_DST | U.MAP_READ }); res.push(buf); return { buf, busy: false }; });   // the picture on its way back, up to three frames of it
    S = { w, h, px, k, res, color, depth, blended, out, outTex, layers, row, back, image: new ImageData(w, h), racy: group(L.racy, depth, layers), resolve: group(L.resolve, color, layers), finish: group(L.finish, color, blended) };
  }
  // The frame just drawn, read back into the 2D canvas. A newer frame that got there first is kept.
  function readBack(enc) {
    const slot = S.back.find((b) => !b.busy), mine = S, n = ++seq; if (!slot) return () => {};
    enc.copyTextureToBuffer({ texture: S.outTex }, { buffer: slot.buf, bytesPerRow: S.row }, [S.w, S.h]);
    return () => {
      slot.busy = true; pending++;
      slot.buf.mapAsync(GPUMapMode.READ).then(() => {
        if (mine === S && n > api.shown) {
          const src = new Uint8Array(slot.buf.getMappedRange()), { w, h, row, image } = mine;
          if (row === w * 4) image.data.set(src.subarray(0, w * h * 4)); else for (let y = 0; y < h; y++) image.data.set(src.subarray(y * row, y * row + w * 4), y * w * 4);
          if (api.canvas.width !== w || api.canvas.height !== h) { api.canvas.width = w; api.canvas.height = h; }
          g2.putImageData(image, 0, 0); api.shown = n;
        }
        slot.buf.unmap();
      }, () => {}).finally(() => { slot.busy = false; pending--; idle(); });
    };
  }
  const idle = () => { if (!pending && !inflight) { waiting.forEach((done) => done()); waiting = []; } };
  const settled = () => (pending || inflight ? new Promise((done) => waiting.push(done)) : Promise.resolve());

  // One frame. o: w, h (the picture's size in pixels, before pixel divides it); mode ('racy': MLAB with no interlock; 'sorted' or 'random':
  // ordinary blending in that order); yaw, pitch, dist, ty (the camera); sortYaw (the view the order is sorted for,
  // when it is not the camera's own: a frozen sort); reveal 0..1 (how much of the model has appeared, in drawing
  // order, the newest pieces still dropping in); lift 0..1 (how much of it has left, upwards); back (the colour
  // behind it, linear rgb); pixel (bigger pixels: 2 halves the picture each way); k (MLAB's layers); spin (its race window);
  // opacity (percent).
  function render(o) {
    if (api.state !== 'ready') return false;
    if (inflight > 1) return true;                     // the GPU is behind: let it catch up, the last picture stays
    const cw = Math.max(8, Math.round(o.w)), ch = Math.max(8, Math.round(o.h)), k = o.k || 4;
    resize(cw, ch, o.pixel || 1, k);
    const racy = o.mode === 'racy', order = racy ? null : o.mode === 'random' ? M.random : M.sorted;
    if (o.mode === 'sorted') sortFor(o.sortYaw ?? o.yaw, o.pitch);
    const shown = clamp(o.reveal ?? 1, 0, 1), appearing = shown < 1, span = appearing ? Math.max(0.6, pace() * 0.3) : 0, liftSpan = (o.lift || 0) > 0 ? Math.round(M.N * 0.3) : 0;
    const P = { reveal: appearing ? shown * (M.N + span) : M.N, span, liftSpan };
    const cam = camera(o, cw, ch), b = new ArrayBuffer(208), f = new Float32Array(b), u = new Uint32Array(b);
    f.set(cam.viewProj, 0); f.set(cam.inv, 16); f.set(cam.eye, 32); f[35] = (o.opacity ?? 20) / 100; f.set(light, 36); f[39] = 1; u.set([S.w, S.h, o.spin || 0, liftSpan, 0, 0], 40);
    f[46] = P.reveal; f[47] = Math.max(span, 0.001); f.set(o.back || [0, 0, 0], 48); f[51] = clamp(o.lift || 0, 0, 1) * (M.N + liftSpan);
    q.writeBuffer(globals, 0, b);
    const enc = device.createCommandEncoder();
    // opaque things first: what is behind, the baseplate, the pieces that are not see-through
    const p = enc.beginRenderPass({ colorAttachments: [{ view: S.color, loadOp: 'clear', storeOp: 'store' }], depthStencilAttachment: { view: S.depth, depthLoadOp: 'clear', depthStoreOp: 'store', depthClearValue: 0 } });
    p.setBindGroup(0, sceneGroup); p.setPipeline(pipes.floor); p.draw(3); p.setPipeline(pipes.opaque); p.setVertexBuffer(0, vbuf); p.draw(M.base.count, 1, M.base.first, 0);
    drawPieces(p, order, 1, P); p.end();
    const readDepth = { view: S.depth, depthReadOnly: true };
    const pieces = (desc, pipeline, bind) => { const pass = enc.beginRenderPass({ colorAttachments: [], depthStencilAttachment: readDepth, ...desc }); pass.setPipeline(pipeline); pass.setBindGroup(0, sceneGroup); if (bind) pass.setBindGroup(1, bind); pass.setVertexBuffer(0, vbuf); drawPieces(pass, order, 0, P); pass.end(); };
    const fullscreen = (view, pipeline, bind) => { const pass = enc.beginRenderPass({ colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] }); pass.setPipeline(pipeline); pass.setBindGroup(0, sceneGroup); pass.setBindGroup(1, bind); pass.draw(3); pass.end(); };
    if (racy) {                                        // MLAB, with nothing guarding the read-modify-write
      enc.clearBuffer(S.layers);
      pieces({}, pipes.racy(k), S.racy);
      fullscreen(S.out, pipes.resolve(k), S.resolve);
    } else {                                           // ordinary blending, in the order the pieces are drawn
      pieces({ colorAttachments: [{ view: S.blended, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }] }, pipes.blend, null);
      fullscreen(S.out, pipes.finish, S.finish);
    }
    const sent = readBack(enc);
    q.submit([enc.finish()]); sent();
    inflight++; q.onSubmittedWorkDone().then(() => {}, () => {}).finally(() => { inflight--; idle(); });
    return true;
  }
  return Object.assign(api, { init, render, settled });
})();

// The colour of a piece of the stage, as the castle's shader wants what is behind it: linear rgb.
const legoBack = (rgb) => rgb.map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
// The castle in rect r of the stage. The picture is always made for the whole stage (so nothing is made anew while a
// rect grows or moves) and placed so that the castle fits r, on the colour given as behind it. o is LEGO.render's, with:
// a (how far it is in), radius (rounded corners), behind (that colour, as hex or as [r, g, b]), res (the picture's pixels to one stage
// unit, at most; 1 unless said). False while there is no picture to draw: no WebGPU here, or it is still on its way.
const LEGO_FIT = 0.87;   // how much of the picture's width the castle and its baseplate take, at most, as the camera goes round
function drawLego(ctx, r, o) {
  if (LEGO.state !== 'ready') return false;
  if ((o.a ?? 1) <= 0.003) return true;
  const s = Math.min(K, o.res || 1), behind = Array.isArray(o.behind) ? o.behind : hexRgb(o.behind || C.bg);   // (the old fast drawing made it with 0.6 of these: the castle keeps its look now)
  try { if (!LEGO.render({ ...LEGO.VIEW0, ...o, back: legoBack(behind), w: W * s, h: H * s })) return false; } catch (err) { console.error(err); return false; }
  if (!LEGO.shown) return false;
  const k = Math.min(r[3] / H, r[2] / (LEGO_FIT * W)), w = W * k, h = H * k;
  ctx.save(); rr(ctx, r[0], r[1], r[2], r[3], o.radius || 0); ctx.clip(); ctx.globalAlpha *= o.a ?? 1;
  ctx.fillStyle = rgba(behind); ctx.fillRect(r[0], r[1], r[2], r[3]);
  ctx.imageSmoothingEnabled = (w * K) / LEGO.canvas.width < 1.5;   // big pixels stay sharp-edged; a picture made smaller is smoothed
  ctx.drawImage(LEGO.canvas, r[0] + (r[2] - w) / 2, r[1] + (r[3] - h) / 2, w, h); ctx.restore();
  return true;
}
