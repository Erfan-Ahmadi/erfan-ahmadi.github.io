// ---------- the Lego castle's shaders ----------
// From Erfan's artifact "MLAB without an interlock" (its version 1798011780-d70a), as they are there, but for the
// lines marked "added" or "changed": the pieces leaving upwards, the colour behind the model, and an opaque picture.
const LEGO_WGSL = {
  common: `struct Globals {
  viewProj    : mat4x4f,
  invViewProj : mat4x4f,
  eye   : vec3f,  opacity : f32,
  light : vec3f,  night   : f32,
  size  : vec2u,  spin    : u32,  liftSpan : u32,   // added: how many pieces are in the air at once while they leave (0: none are leaving)
  probe : vec2u,                                // pixel under the loupe
  reveal : f32,   span    : f32,                // how many pieces have started to appear, and how many are still dropping in
  back  : vec3f,  lift    : f32,                // added: the colour behind the model; how many pieces have started to leave
}
struct Band { top : u32, rows : u32 }

@group(0) @binding(0) var<uniform> G : Globals;
@group(0) @binding(1) var<uniform> palette : array<vec4f, 32>;   // rgb, opacity multiplier

struct V2F {
  @builtin(position) clip : vec4f,
  @location(0) world  : vec3f,
  @location(1) normal : vec3f,
  @location(2) @interpolate(flat) prim  : u32,   // position in the draw: the order an interlock would respect
  @location(3) @interpolate(flat) color : u32,   // palette index, and in the second byte how far the piece has faded in
}

fn octDecode(e : vec2f) -> vec3f {
  var n = vec3f(e, 1.0 - abs(e.x) - abs(e.y));
  let t = max(-n.z, 0.0);
  n.x += select(t, -t, n.x >= 0.0);
  n.y += select(t, -t, n.y >= 0.0);
  return normalize(n);
}

@vertex fn vsMesh(@location(0) pos : vec3f, @location(1) oct : vec2f, @location(2) color : vec2u,
                  @builtin(vertex_index) i : u32, @builtin(instance_index) place : u32) -> V2F {
  // place 0: settled. Otherwise the piece's place in the drawing order, for pieces that are still dropping in.
  let t = select(saturate((G.reveal - f32(place) + 1.0) / max(G.span, 0.001)), 1.0, place == 0u);
  var o : V2F;
  // added: leaving. place is then the piece's turn to go; it rises, faster and faster, and fades
  let up = select(saturate((G.lift - f32(place) + 1.0) / max(f32(G.liftSpan), 1.0)), 0.0, place == 0u || G.liftSpan == 0u);
  o.world = pos + vec3f(0.0, 80.0 * (1.0 - t) * (1.0 - t) + 1200.0 * up * up, 0.0);
  o.clip = G.viewProj * vec4f(o.world, 1.0);
  o.normal = octDecode(oct);
  o.prim = i / 3u;
  o.color = color.x | (u32(t * (1.0 - up * up) * 255.0) << 8u);
  return o;
}

@vertex fn vsFull(@builtin(vertex_index) i : u32) -> @builtin(position) vec4f {
  return vec4f(f32(i & 1u) * 4.0 - 1.0, f32(i >> 1u) * 4.0 - 1.0, 0.0, 1.0);
}

// ── a layer is two u32s: premultiplied colour + opacity (8:8:8:8, colour sqrt-encoded), and reversed depth ──
// zero-filled memory is therefore an empty layer at infinity
fn packLayer(c : vec4f, depth : f32) -> vec2u {
  return vec2u(pack4x8unorm(vec4f(sqrt(saturate(c.rgb)), c.a)), bitcast<u32>(depth));
}
fn unpackColor(p : u32) -> vec4f { let c = unpack4x8unorm(p); return vec4f(c.rgb * c.rgb, c.a); }
fn packColor(c : vec4f) -> u32 { return pack4x8unorm(vec4f(sqrt(saturate(c.rgb)), c.a)); }

// ── glossy transparent plastic under a studio softbox ──
fn studio(r : vec3f) -> vec3f {
  let sky = mix(vec3f(0.30, 0.33, 0.36), vec3f(0.86, 0.90, 0.95), smoothstep(-0.25, 0.75, r.y));
  let key = smoothstep(0.80, 0.86, dot(r, normalize(vec3f(-0.45, 0.80, 0.40))));
  let strip = smoothstep(0.93, 0.96, dot(normalize(vec3f(r.x, 0.0, r.z)), normalize(vec3f(0.85, 0.0, 0.5)))) * smoothstep(-0.1, 0.1, r.y) * smoothstep(0.75, 0.55, r.y);
  return sky * mix(1.0, 0.45, G.night) + vec3f(2.4) * key + vec3f(1.1) * strip;
}
fn shade(in : V2F) -> vec4f {
  let V = normalize(G.eye - in.world);
  var N = normalize(in.normal);
  N = select(-N, N, dot(N, V) >= 0.0);
  let c = palette[in.color & 255u];
  let ndv = max(dot(N, V), 0.0);
  let g = 1.0 - ndv;
  let fresnel = 0.04 + 0.96 * g * g * g * g * g;
  let body = 0.62 + 0.38 * abs(dot(N, G.light)) + 0.18 * N.y;
  let a = saturate(G.opacity * c.a * (1.0 + 2.2 * g * g));
  return vec4f(c.rgb * body * a + studio(reflect(-V, N)) * fresnel * 0.55, a) * (f32(in.color >> 8u) / 255.0);
}
`,
  mlab: `override K : u32 = 4;              // layers kept per pixel
const MAXK = 8;

fn over(front : u32, back : u32) -> u32 {
  let f = unpackColor(front); let b = unpackColor(back);
  return packColor(vec4f(f.rgb + (1.0 - f.a) * b.rgb, f.a + (1.0 - f.a) * b.a));
}

// Multi-layer alpha blending: insert one fragment into K depth-sorted layers; on overflow merge the two farthest.
fn insertLayer(node : ptr<function, array<vec2u, MAXK>>, fragment : vec2u) {
  var f = fragment;
  for (var i = 0u; i < K; i++) {
    if (f.y > (*node)[i].y) { let t = (*node)[i]; (*node)[i] = f; f = t; }
  }
  if (f.y != 0u) { (*node)[K - 1u].x = over((*node)[K - 1u].x, f.x); }
}

fn composite(node : ptr<function, array<vec2u, MAXK>>) -> vec4f {
  var sum = vec4f(0.0);
  for (var i = 0u; i < K; i++) { sum += (1.0 - sum.a) * unpackColor((*node)[i].x); }
  return sum;
}
`,
  racy: `@group(1) @binding(0) var opaqueDepth : texture_depth_2d;
@group(1) @binding(1) var<storage, read_write> layers : array<vec2u>;

fn burn(n : u32, seed : u32) -> u32 {
  var h = seed;
  for (var i = 0u; i < n; i++) { h = (h ^ (h >> 15u)) * 0x2c1b3c6du + i; }
  return h;
}

@fragment fn fsRacy(in : V2F) {
  let px = vec2u(in.clip.xy);
  if (in.clip.z <= textureLoad(opaqueDepth, px, 0)) { discard; }
  let fragment = packLayer(shade(in), in.clip.z);
  let at = (px.y * G.size.x + px.x) * K;

  // beginInvocationInterlock();   ← WGSL has no such call, so nothing makes overlapping fragments take turns

  var node : array<vec2u, MAXK>;
  for (var i = 0u; i < K; i++) { node[i] = layers[at + i]; }      // read
  if (burn(G.spin, node[0].x ^ fragment.y) == 0xdeadbeefu) { node[0].x ^= 1u; }   // "race window" slider: wait here
  insertLayer(&node, fragment);                                   // modify
  for (var i = 0u; i < K; i++) { layers[at + i] = node[i]; }      // write

  // endInvocationInterlock();
}
`,
  output: `// scene-linear → display, shared by every technique so that only the blending differs
fn display(c : vec3f) -> vec3f {
  let x = max(c, vec3f(0.0));
  let shoulder = select(x, 0.8 + 0.2 * (1.0 - exp(-(x - 0.8) / 0.2)), x > vec3f(0.8));
  return select(1.055 * pow(shoulder, vec3f(1.0 / 2.4)) - 0.055, shoulder * 12.92, shoulder <= vec3f(0.0031308));
}
`,
  resolve: `@group(1) @binding(0) var backdrop : texture_2d<f32>;
@group(1) @binding(1) var<storage, read> layers : array<vec2u>;

@fragment fn fsResolve(@builtin(position) p : vec4f) -> @location(0) vec4f {
  let px = vec2u(p.xy);
  let at = (px.y * G.size.x + px.x) * K;
  var node : array<vec2u, MAXK>;
  for (var i = 0u; i < K; i++) { node[i] = layers[at + i]; }
  let c = composite(&node);
  let bg = textureLoad(backdrop, px, 0).rgb;
  return vec4f(display(c.rgb + (1.0 - c.a) * bg), 1.0);   // changed: the picture is opaque (the artifact marks covered pixels here)
}
`,
  blend: `// Ordinary alpha blending: the shader only shades, the fixed-function blender does "over" in the order the pieces are drawn.
@fragment fn fsBlend(in : V2F) -> @location(0) vec4f { return shade(in); }

@group(1) @binding(0) var backdrop : texture_2d<f32>;
@group(1) @binding(1) var blended  : texture_2d<f32>;
@fragment fn fsFinish(@builtin(position) p : vec4f) -> @location(0) vec4f {
  let c = textureLoad(blended, vec2u(p.xy), 0);
  return vec4f(display(c.rgb + (1.0 - c.a) * textureLoad(backdrop, vec2u(p.xy), 0).rgb), 1.0);   // changed: the picture is opaque (the artifact marks covered pixels here)
}
`,
  stage: `// Opaque things: studio floor, baseplate, window frames.
fn backdropColor(y : f32) -> vec3f {
  let day = mix(vec3f(0.80, 0.82, 0.84), vec3f(0.62, 0.66, 0.70), smoothstep(0.0, 0.5, y));
  let night = mix(vec3f(0.035, 0.038, 0.045), vec3f(0.010, 0.011, 0.014), smoothstep(0.0, 0.5, y));
  return G.back;   // changed: the colour of what the picture is put on, so it has no edge there
}
@fragment fn fsFloor(@builtin(position) p : vec4f) -> @location(0) vec4f {
  let ndc = vec2f(p.x / f32(G.size.x), 1.0 - p.y / f32(G.size.y)) * 2.0 - 1.0;
  let far = G.invViewProj * vec4f(ndc, 0.0001, 1.0);
  let dir = normalize(far.xyz / far.w - G.eye);
  let sky = backdropColor(dir.y);
  if (dir.y >= -0.001) { return vec4f(sky, 1.0); }
  let hit = G.eye + dir * ((-8.0 - G.eye.y) / dir.y);
  return vec4f(mix(backdropColor(0.0) * 1.06, sky, smoothstep(900.0, 3200.0, length(hit.xz))), 1.0);
}
@fragment fn fsOpaque(in : V2F) -> @location(0) vec4f {
  let N = normalize(in.normal);
  let V = normalize(G.eye - in.world);
  let base = palette[in.color & 255u].rgb * mix(1.0, 0.07, G.night);
  let lit = saturate(dot(N, G.light)) * 0.62 + 0.40 + 0.06 * N.y;
  let g = 1.0 - max(dot(N, V), 0.0);
  return vec4f(base * lit + studio(reflect(-V, N)) * (0.03 + 0.5 * g * g * g * g * g) * 0.5, 1.0);
}
`,
};
