// What the ground of the first world looks like (GDD 5.7.5): a cavern, lit
// by what lives in it.
//
// world/zeroground.js is the place and its rules: the pool of light, the
// tether, the captains, the three relics and when one is read. This file is
// only what is seen there, after the owner's painting
// (plans/entry-zero/ground-cavern-ref.jpg):
//
//   the cavern   a dome of dark teal with one bright opening, dead ahead of
//                the hatch; pillars, arches and boulders standing in black
//                water from just past the pool to as far as the haze lets
//                anything be seen; a lit ruin under the opening; shafts of
//                light; motes.
//   the growth   coral, reeds and bulbs, each lit at its tips and breathing.
//                What stands on the pool's ground goes when that ground goes
//                (uPool); what stands in the water stays.
//   the relics   carved stone, cut with rings, spokes and writing, set with
//                crystals, on a plinth that goes down past the water so each
//                is an island when the pool has left it. Always there, and
//                dormant: a trace of light in the carving. In the band its
//                matter answers in it wakes (uWake), and once read it stays
//                lit (uFound).
//
// Nothing here is fogged by the scene (the site has no fog): every material
// carries the same haze (HAZE_GLSL). Every repeated thing is an InstancedMesh
// or the one Points, counts are from CH_TIER, and a frame costs the uniforms
// the site already writes.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { C, CH_TIER } from '../src/constants.js';
import { LAMP_U, LAMP_GLSL } from '../src/lamp.js';
import { mulberry32, prep, tube, fang } from './sweepgeo.js';

const WATER_Y = -1.2;

// ---------------------------------------------------------------- GLSL ----
export const CAV_NOISE = /* glsl */ `
  float h31(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float vnoise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
`;
// The air: thick, teal, and brightest toward the opening.
export const HAZE_GLSL = /* glsl */ `
  const vec3 CAV_KEY = vec3(0.0, 0.4104, 0.9119); // toward the opening
  vec3 cavAir(vec3 d) {
    vec3 a = mix(vec3(0.002, 0.01, 0.014), vec3(0.005, 0.04, 0.052), smoothstep(-0.15, 0.5, d.y));
    return a + vec3(0.012, 0.13, 0.15) * pow(max(dot(d, CAV_KEY), 0.0), 4.0);
  }
  vec3 cavHaze(vec3 col, vec3 w) {
    vec3 d = w - cameraPosition;
    float l = length(d);
    return mix(col, cavAir(d / max(l, 1e-3)), 1.0 - exp(-l * ${C.EZ_CAV_HAZE.toFixed(5)}));
  }
`;
// Rock, as everything here is rock: dark, wet, mossed where it faces up, lit
// from the opening and by the lamp in the hand. (needs LAMP, NOISE, uTime)
const ROCK_GLSL = /* glsl */ `
  vec3 cavRock(vec3 w, vec3 n, out vec3 base) {
    float gr = vnoise(w * 0.15) * 0.6 + vnoise(w * 0.9) * 0.4;
    vec3 rock = mix(vec3(0.005, 0.012, 0.018), vec3(0.02, 0.038, 0.046), gr);
    float up = smoothstep(0.35, 0.8, n.y + (gr - 0.5) * 0.5);
    rock = mix(rock, vec3(0.008, 0.055, 0.026) * (0.6 + 0.8 * vnoise(w * 2.1)), up * 0.75);
    base = rock;
    vec3 col = rock * (0.55 + 0.9 * max(n.y, 0.0)) + rock * vec3(0.5, 1.6, 1.8) * max(dot(n, CAV_KEY), 0.0) * 0.7;
    vec3 v = normalize(cameraPosition - w);
    col += vec3(0.01, 0.09, 0.11) * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.4;
    // lichen, in specks, breathing
    float sp = step(0.93, vnoise(w * 1.7)) * step(0.6, vnoise(w * 0.23 + 7.0));
    col += vec3(0.1, 0.9, 0.8) * sp * 0.5 * (0.6 + 0.4 * sin(uTime * 1.3 + w.x));
    // (high up, where the painting has them: seams of something hot)
    float vein = smoothstep(0.035, 0.0, abs(vnoise(w * 0.06 + 11.0) - 0.5)) * smoothstep(0.55, 0.75, vnoise(w * 0.02 + 3.0)) * smoothstep(20.0, 60.0, w.y);
    col += vec3(1.6, 0.35, 0.08) * vein;
    // ...and the water's light on whatever stands in it
    col += vec3(0.03, 0.3, 0.32) * smoothstep(7.0, 0.0, w.y - ${WATER_Y.toFixed(1)}) * 0.2;
    col += rock * uLampTint * lampBeam(w) * uLampOn * uLampLit * 3.0;
    return col;
  }
`;
const VERT = /* glsl */ `
  varying vec3 vW;
  varying vec3 vL;
  varying vec3 vN;
  void main() {
    #ifdef USE_INSTANCING
      mat4 m = modelMatrix * instanceMatrix;
    #else
      mat4 m = modelMatrix;
    #endif
    vec4 w = m * vec4(position, 1.0);
    vW = w.xyz;
    vL = position;
    vN = normalize(mat3(m) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const HEAD = /* glsl */ `
  ${LAMP_GLSL}
  ${CAV_NOISE}
  ${HAZE_GLSL}
  uniform float uTime;
  varying vec3 vW;
  varying vec3 vL;
  varying vec3 vN;
`;
const ROCK_FRAG = /* glsl */ `
  ${HEAD}
  ${ROCK_GLSL}
  void main() {
    vec3 base;
    gl_FragColor = vec4(cavHaze(cavRock(vW, normalize(vN), base), vW), 1.0);
  }
`;
const DOME_FRAG = /* glsl */ `
  ${CAV_NOISE}
  ${HAZE_GLSL}
  varying vec3 vL;
  void main() {
    vec3 d = normalize(vL);
    vec3 col = cavAir(d);
    // the roof and the far walls: darker where the rock is nearer than the air
    float wall = smoothstep(0.42, 0.6, vnoise(d * 3.4) * 0.65 + vnoise(d * 9.0) * 0.35);
    col *= mix(1.0, 0.28, wall * smoothstep(0.75, 0.2, dot(d, CAV_KEY)));
    // the opening itself
    col += vec3(0.2, 0.95, 1.0) * pow(max(dot(d, CAV_KEY), 0.0), 30.0) * 0.6;
    // things in the roof that give light, a long way up
    vec3 c = floor(d * 190.0);
    col += vec3(0.2, 0.95, 0.9) * step(0.9965, h31(c)) * smoothstep(0.05, 0.3, d.y) * 0.55;
    gl_FragColor = vec4(col, 1.0);
  }
`;
const WATER_FRAG = /* glsl */ `
  ${HEAD}
  uniform float uPool;
  void main() {
    vec3 v = normalize(cameraPosition - vW);
    vec3 n = normalize(vec3((vnoise(vec3(vW.xz * 0.25, uTime * 0.3)) - 0.5) * 0.4, 1.0, (vnoise(vec3(vW.zx * 0.25 + 9.0, uTime * 0.27)) - 0.5) * 0.4));
    vec3 r = reflect(-v, n);
    float fr = pow(1.0 - max(dot(n, v), 0.0), 4.0);
    vec3 col = vec3(0.002, 0.014, 0.02) + cavAir(r) * (0.25 + 0.75 * fr) + vec3(0.2, 0.95, 1.0) * pow(max(dot(r, CAV_KEY), 0.0), 40.0) * 0.5;
    // the pool's light, spilling a little way past its edge
    col += vec3(0.02, 0.22, 0.24) * smoothstep(uPool + 22.0, uPool, length(vW.xz)) * 0.5;
    gl_FragColor = vec4(cavHaze(col, vW), 1.0);
  }
`;
const RUIN_FRAG = /* glsl */ `
  ${HEAD}
  void main() {
    vec3 n = normalize(vN);
    // lit from inside, in slots
    vec2 g = vec2(atan(vL.x, vL.z) * 1.6, vL.y * 16.0);
    float win = step(0.62, h31(vec3(floor(g), 2.0))) * step(0.25, fract(g.x)) * step(fract(g.x), 0.6) * step(0.2, fract(g.y));
    vec3 col = vec3(0.01, 0.05, 0.06) * (0.6 + max(n.y, 0.0)) + vec3(0.25, 1.5, 1.6) * win * (0.7 + 0.3 * sin(uTime * 0.7 + vW.x * 0.3));
    col += vec3(0.1, 0.9, 1.0) * smoothstep(0.12, 0.0, vL.y) * 0.8; // (and at its foot, on the water)
    // far, but it is what the eye is led to: the air takes less of it
    vec3 d = vW - cameraPosition;
    float l = length(d);
    gl_FragColor = vec4(mix(col, cavAir(d / l), (1.0 - exp(-l * ${C.EZ_CAV_HAZE.toFixed(5)})) * 0.55), 1.0);
  }
`;
const FLORA_VERT = /* glsl */ `
  uniform float uTime;
  varying vec3 vW;
  varying vec3 vL;
  varying vec3 vN;
  varying vec3 vBase;
  varying vec3 vTint;
  varying float vPh;
  void main() {
    mat4 m = modelMatrix * instanceMatrix;
    vBase = (m * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vPh = fract(sin(dot(vBase.xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
    vec3 p = position;
    float s = p.y * p.y;
    p.x += sin(uTime * 0.8 + vPh) * 0.06 * s;
    p.z += cos(uTime * 0.65 + vPh * 1.7) * 0.05 * s;
    vec4 w = m * vec4(p, 1.0);
    vW = w.xyz;
    vL = position;
    vN = normalize(mat3(m) * normal);
    #ifdef USE_INSTANCING_COLOR
      vTint = instanceColor;
    #else
      vTint = vec3(0.1, 1.0, 0.9);
    #endif
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const FLORA_FRAG = /* glsl */ `
  ${HEAD}
  uniform float uPool;
  varying vec3 vBase;
  varying vec3 vTint;
  varying float vPh;
  void main() {
    // what grows on the pool's ground goes with it
    if (vBase.y > -0.5 && length(vBase.xz) > uPool) discard;
    vec3 n = normalize(vN);
    float tip = smoothstep(0.15, 1.0, vL.y);
    float pulse = 0.7 + 0.3 * sin(uTime * 1.1 + vPh);
    vec3 body = vTint * 0.05 + vec3(0.01, 0.03, 0.035);
    vec3 col = body * (0.6 + 0.6 * max(n.y, 0.0)) + vTint * tip * tip * pulse * 1.5;
    col += (body + vTint * 0.1) * uLampTint * lampBeam(vW) * uLampOn * uLampLit * 3.0;
    gl_FragColor = vec4(cavHaze(col, vW), 1.0);
  }
`;
const SHAFT_FRAG = /* glsl */ `
  ${CAV_NOISE}
  uniform float uTime;
  varying vec3 vW;
  varying vec3 vL;
  varying vec3 vN;
  void main() {
    vec3 v = normalize(cameraPosition - vW);
    float a = pow(abs(dot(normalize(vN), v)), 2.0) * smoothstep(0.0, 0.2, vL.y) * smoothstep(1.0, 0.55, vL.y);
    a *= 0.6 + 0.4 * vnoise(vec3(vW.xz * 0.05, vW.y * 0.02 - uTime * 0.05));
    gl_FragColor = vec4(vec3(0.1, 0.62, 0.7) * a * 0.06, 1.0);
  }
`;
const MOTE_H = 46;
const MOTE_VERT = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vFade;
  varying float vSeed;
  void main() {
    vSeed = aSeed;
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.25 + aSeed * 0.5), ${MOTE_H.toFixed(1)});
    p.x += sin(uTime * 0.2 + aSeed * 40.0) * 2.0;
    p.z += cos(uTime * 0.17 + aSeed * 57.0) * 2.0;
    float y01 = p.y / ${MOTE_H.toFixed(1)};
    vFade = smoothstep(0.0, 0.1, y01) * (1.0 - smoothstep(0.8, 1.0, y01)) * (0.55 + 0.45 * sin(uTime * (0.6 + aSeed) + aSeed * 90.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((70.0 + aSeed * 130.0) / -mv.z, 1.0, 9.0);
    gl_Position = projectionMatrix * mv;
  }
`;
const MOTE_FRAG = /* glsl */ `
  varying float vFade;
  varying float vSeed;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    vec3 col = mix(vec3(0.15, 1.0, 0.9), vec3(1.0, 0.55, 0.2), step(0.93, vSeed));
    gl_FragColor = vec4(col * smoothstep(0.5, 0.05, r) * vFade * 1.5, 1.0);
  }
`;
// A relic's stone: rock, cut, and the cuts filled with something that keeps a
// little light and can be given a great deal more.
const STONE_FRAG = /* glsl */ `
  ${HEAD}
  ${ROCK_GLSL}
  uniform int uKind;
  uniform float uWake;
  uniform float uFound;
  uniform vec3 uTint;
  float cut(float d, float w) { return smoothstep(w, w * 0.35, abs(d)); }
  // one sign of the makers' writing, in a cell
  float glyph(vec2 g, float s) {
    vec2 gi = floor(g), gf = fract(g);
    float w = 0.3 + 0.5 * h31(vec3(gi, s + 4.0));
    float bar = step(0.14, gf.x) * step(gf.x, w) * step(0.36, gf.y) * step(gf.y, 0.6);
    float stem = step(0.5, h31(vec3(gi, s + 9.0))) * step(abs(gf.x - 0.5 * w - 0.07), 0.07) * step(0.14, gf.y) * step(gf.y, 0.86);
    return step(0.28, h31(vec3(gi, s))) * max(bar, stem);
  }
  void main() {
    float carve = 0.0, core = 0.0;
    if (uKind == 0) {
      // the standing stone: a core, three rings, a cross that parts it into four, and writing between
      vec2 q = vec2(vL.x, (vL.y - 3.2) * 0.78);
      float r = length(q), a = atan(q.y, q.x);
      float face = smoothstep(0.25, 0.7, abs(vL.z) / 1.6);
      float rings = cut(r - 0.72, 0.07) + cut(r - 1.42, 0.06) + cut(r - 2.02, 0.05);
      float cross = (cut(q.x, 0.06) + cut(q.y, 0.06)) * step(0.72, r);
      float off = step(0.16, abs(q.x)) * step(0.16, abs(q.y));
      float g1 = glyph(vec2(a / 6.2832 * 14.0, (r - 0.82) * 1.9), 3.0) * step(0.82, r) * step(r, 1.34);
      float g2 = glyph(vec2(a / 6.2832 * 22.0, (r - 1.5) * 2.2), 5.0) * step(1.5, r) * step(r, 1.95);
      carve = clamp(rings + cross + (g1 + g2) * off, 0.0, 1.0) * face;
      core = smoothstep(0.5, 0.3, r) * face;
    } else if (uKind == 1) {
      // the hearth: a ring of stones, each written on, round a bowl that is not cold
      float r = length(vL.xz), a = atan(vL.z, vL.x);
      float g = glyph(vec2(a / 6.2832 * 42.0, vL.y * 3.4), 7.0) * step(0.25, vL.y) * step(vL.y, 2.3) * step(2.2, r);
      float low = step(vL.y, 0.5);
      float rim = (cut(r - 1.72, 0.07) + cut(fract(a / 6.2832 * 28.0) - 0.5, 0.12) * step(1.2, r) * step(r, 1.62)) * low;
      carve = clamp(g + rim, 0.0, 1.0);
      core = smoothstep(1.1, 0.2, r) * low;
    } else {
      // what is buried: a wheel, most of it under the ground
      vec2 q = vL.xy;
      float r = length(q), a = atan(q.y, q.x);
      float face = step(0.3, abs(vL.z));
      float rings = cut(r - 4.6, 0.09) + cut(r - 3.4, 0.08) + cut(r - 1.9, 0.08);
      float spokes = cut((fract(a / 6.2832 * 7.0) - 0.5) * 0.8976 * r, 0.07) * step(1.9, r) * step(r, 3.4);
      float g = glyph(vec2(a / 6.2832 * 36.0, (r - 3.55) * 1.1), 11.0) * step(3.55, r) * step(r, 4.45);
      float ticks = cut(fract(a / 6.2832 * 60.0) - 0.5, 0.16) * (1.0 - face);
      carve = clamp((rings + spokes + g) * face + ticks, 0.0, 1.0);
      core = smoothstep(1.2, 0.8, r) * face;
    }
    vec3 base;
    vec3 col = cavRock(vW, normalize(vN), base) * (1.0 - 0.55 * carve);
    float lvl = max(uWake, uFound * ${C.EZ_RELIC_KEPT.toFixed(2)});
    float pulse = 0.85 + 0.15 * sin(uTime * 1.7);
    vec3 dorm = vec3(0.02, 0.15, 0.14);
    col += mix(dorm, uTint * 2.4 * pulse, lvl) * carve;
    col += mix(dorm * 2.6, mix(uTint, vec3(1.0), 0.55) * 4.0 * pulse, lvl) * core;
    col += base * uTint * lvl * 1.2; // (its own light, on itself)
    gl_FragColor = vec4(cavHaze(col, vW), 1.0);
  }
`;
const CRYSTAL_FRAG = /* glsl */ `
  ${HEAD}
  uniform float uWake;
  uniform float uFound;
  uniform vec3 uTint;
  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(cameraPosition - vW);
    float fr = pow(1.0 - abs(dot(n, v)), 2.0);
    float facet = 0.5 + 0.5 * dot(n, normalize(vec3(0.3, 0.8, 0.5)));
    float lvl = max(uWake, uFound * ${C.EZ_RELIC_KEPT.toFixed(2)});
    vec3 dorm = mix(vec3(0.04, 0.22, 0.22), uTint, 0.25) * (0.25 + 0.5 * facet);
    vec3 lit = uTint * (1.6 + 1.8 * facet + vnoise(vL * 2.0 + uTime * 0.3)) * (0.85 + 0.15 * sin(uTime * 2.1 + vL.y));
    vec3 col = mix(dorm, lit, lvl) + fr * mix(vec3(0.1, 0.5, 0.5), vec3(1.0), lvl) * 0.6;
    col += uLampTint * lampBeam(vW) * uLampOn * uLampLit * (0.25 + 0.5 * fr);
    gl_FragColor = vec4(cavHaze(col, vW), 1.0);
  }
`;

// What a relic gives off, whether or not anything blooms: a round of light, facing the eye.
const HALO_VERT = /* glsl */ `
  uniform float uSize;
  varying vec2 vP;
  void main() {
    vP = position.xy;
    vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    mv.xy += position.xy * uSize;
    gl_Position = projectionMatrix * mv;
  }
`;
const HALO_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vP;
  void main() {
    float r = length(vP) * 2.0;
    float a = pow(max(1.0 - r, 0.0), 2.2);
    gl_FragColor = vec4(uColor * a, 1.0);
  }
`;

// ------------------------------------------------------------ geometry ----
const hash3 = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let fx = x - xi, fy = y - yi, fz = z - zi;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  fz = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), fx), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), fx), fy),
    l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), fx), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), fx), fy),
    fz,
  );
}
// Roughen by where a vertex is and nothing else, so that no seam opens.
// ball: out from the origin; otherwise out from the y axis (a post keeps its flat top).
function rough(g, amp, freq, seed, ball) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = noise3(x * freq + seed, y * freq + seed * 1.7, z * freq - seed) * 2 - 1;
    const m = noise3(x * freq * 2.7 - seed, y * freq * 2.7, z * freq * 2.7 + seed) * 2 - 1;
    const k = 1 + amp * (n + 0.45 * m);
    p.setXYZ(i, x * k, ball ? y * k : y, z * k);
  }
  return g;
}
// (position and normal only, every face flat: cut rock)
function facet(g) {
  const o = prep(g);
  o.computeVertexNormals();
  return o;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const place = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
function merge(parts) {
  const g = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return g;
}

function pillarGeo(seed) {
  const g = new THREE.CylinderGeometry(0.42, 1, 1.08, 10, 7).translate(0, 0.46, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) + 0.22 * y * y * Math.sin(seed));
    p.setZ(i, p.getZ(i) + 0.22 * y * y * Math.cos(seed * 1.3));
  }
  return facet(rough(g, 0.3, 3.1, seed, false));
}
function archGeo(seed) {
  const parts = [tube(
    [[-1, -0.15, 0], [-0.92, 0.45, 0.05], [-0.5, 0.92, 0], [0, 1.05, -0.04], [0.55, 0.9, 0], [0.95, 0.4, 0.04], [1, -0.15, 0]],
    [0.26, 0.2, 0.16, 0.14, 0.17, 0.21, 0.27], { seg: 22, rad: 8, lump: 0.5 },
  )];
  // what hangs from it
  const rnd = mulberry32(seed * 977 + 5);
  for (let i = 0; i < 5; i++) {
    const x = -0.6 + 1.2 * rnd();
    parts.push(fang(x, 1.0 - 0.42 * x * x, (rnd() - 0.5) * 0.1, 0, -1, 0, 0.18 + 0.3 * rnd(), 0.05 + 0.04 * rnd()));
  }
  return facet(rough(merge(parts), 0.1, 2.6, seed, true));
}
function boulderGeo(seed) {
  return facet(rough(new THREE.IcosahedronGeometry(1, 2).scale(1, 0.62, 1), 0.3, 1.4, seed, true).translate(0, 0.2, 0));
}
function coralGeo(seed) {
  const rnd = mulberry32(seed);
  const parts = [];
  for (let b = 0; b < 6; b++) {
    const a = rnd() * Math.PI * 2, lean = 0.25 + rnd() * 0.5, h = 0.6 + rnd() * 0.5;
    const cx = Math.cos(a) * lean, cz = Math.sin(a) * lean;
    parts.push(tube([[0, 0, 0], [cx * 0.3, h * 0.45, cz * 0.3], [cx * 0.8, h * 0.8, cz * 0.8], [cx, h, cz]], [0.09, 0.07, 0.05, 0.03], { seg: 6, rad: 5 }));
    // (and a fork)
    const a2 = a + 1.2 + rnd(), fx = cx * 0.5 + Math.cos(a2) * 0.22, fz = cz * 0.5 + Math.sin(a2) * 0.22;
    parts.push(tube([[cx * 0.35, h * 0.5, cz * 0.35], [fx, h * 0.72, fz], [fx * 1.15, h * 0.92, fz * 1.15]], [0.05, 0.04, 0.025], { seg: 4, rad: 4 }));
  }
  return merge(parts);
}
function reedGeo(seed) {
  const rnd = mulberry32(seed);
  const parts = [];
  for (let b = 0; b < 5; b++) {
    const x = (rnd() - 0.5) * 0.5, z = (rnd() - 0.5) * 0.5, h = 0.7 + rnd() * 0.6, bx = (rnd() - 0.5) * 0.3, bz = (rnd() - 0.5) * 0.3;
    parts.push(tube([[x, 0, z], [x + bx * 0.4, h * 0.5, z + bz * 0.4], [x + bx, h, z + bz]], [0.03, 0.022, 0.016], { seg: 5, rad: 4 }));
    parts.push(prep(new THREE.IcosahedronGeometry(0.07, 0)).translate(x + bx, h + 0.04, z + bz));
  }
  return merge(parts);
}
function bulbGeo(seed) {
  const rnd = mulberry32(seed);
  const parts = [];
  for (let b = 0; b < 3; b++) {
    const x = (rnd() - 0.5) * 0.7, z = (rnd() - 0.5) * 0.7, h = 0.45 + rnd() * 0.5, r = 0.16 + rnd() * 0.14;
    parts.push(tube([[x, 0, z], [x * 1.05, h * 0.5, z * 1.05], [x, h, z]], [0.06, 0.045, 0.05], { seg: 4, rad: 5 }));
    parts.push(prep(new THREE.SphereGeometry(r, 8, 6).scale(1, 0.8, 1)).translate(x, h + r * 0.5, z));
  }
  return merge(parts);
}
// a crystal, from a point, along a direction
function shard(x, y, z, dx, dy, dz, len, w) {
  const g = prep(new THREE.OctahedronGeometry(1, 0)).scale(w, len, w);
  _q.setFromUnitVectors(UP, _p.set(dx, dy, dz).normalize());
  return g.applyMatrix4(_m.compose(_p.set(x, y, z), _q, _s.set(1, 1, 1)));
}
// a plinth: flat on top at `top`, and down past the water
function plinthGeo(rTop, rBot, top, seed) {
  return facet(rough(new THREE.CylinderGeometry(rTop, rBot, top + 8, 14, 3).translate(0, (top - 8) / 2, 0), 0.12, 0.35, seed, false));
}

// ------------------------------------------------------------- the place ----
// o: { tier, time: {value}, pool: {value} } — the site's own clock and pool, by reference
export function createZeroCavern(o) {
  const N = CH_TIER[o.tier] || CH_TIER.medium;
  const group = new THREE.Group();
  const owned = [];
  const keep = (x) => (owned.push(x), x);
  const base = { ...LAMP_U, uTime: o.time };
  const shader = (fragmentShader, uniforms, extra) => keep(new THREE.ShaderMaterial({ uniforms: { ...base, ...uniforms }, vertexShader: VERT, fragmentShader, fog: false, ...extra }));
  const add = (mesh, order) => {
    mesh.frustumCulled = false;
    if (order !== undefined) mesh.renderOrder = order;
    group.add(mesh);
    return mesh;
  };
  const rnd = mulberry32(0xe0c4);

  // --- the dome, and the water under everything ---
  add(new THREE.Mesh(keep(new THREE.SphereGeometry(900, 32, 20)), shader(DOME_FRAG, {}, { side: THREE.BackSide, depthWrite: false })), -10);
  const water = add(new THREE.Mesh(keep(new THREE.CircleGeometry(900, 48).rotateX(-Math.PI / 2)), shader(WATER_FRAG, { uPool: o.pool })));
  water.position.y = WATER_Y;

  // --- rock: pillars, arches, boulders, from just past the pool outward ---
  const rockMat = shader(ROCK_FRAG);
  const AHEAD = Math.PI / 2; // (+z: the way the hatch faces, and where the opening is)
  // keep the line to the opening clear of anything near
  const bearing = (far) => {
    for (;;) {
      const a = rnd() * Math.PI * 2;
      let d = Math.abs(a - AHEAD);
      if (d > Math.PI) d = Math.PI * 2 - d;
      if (far || d > 0.24) return a;
    }
  };
  const nP = Math.round(N.cavRocks * 0.45), nA = Math.round(N.cavRocks * 0.2), nB = N.cavRocks - nP - nA;
  const pillars = add(new THREE.InstancedMesh(keep(pillarGeo(1.7)), rockMat, nP));
  for (let i = 0; i < nP; i++) {
    const r = 112 + Math.pow(rnd(), 1.3) * 320, a = bearing(r > 300);
    const w = 7 + rnd() * 18 + r * 0.02, h = 40 + rnd() * 130;
    pillars.setMatrixAt(i, _m.compose(_p.set(Math.cos(a) * r, WATER_Y - 2, Math.sin(a) * r), _q.setFromEuler(_e.set(0, rnd() * 6.28, 0)), _s.set(w, h, w)));
  }
  const arches = add(new THREE.InstancedMesh(keep(archGeo(3.1)), rockMat, nA));
  for (let i = 0; i < nA; i++) {
    // (the first few stand close and wide: they are what frames the place)
    const near = i < 6;
    const a = near ? AHEAD + 0.55 + (i * (Math.PI * 2 - 1.1)) / 5 + (rnd() - 0.5) * 0.2 : bearing(false);
    const r = near ? 122 + rnd() * 26 : 150 + rnd() * 240;
    const span = near ? 46 + rnd() * 26 : 30 + rnd() * 60, h = near ? 44 + rnd() * 26 : 25 + rnd() * 55;
    arches.setMatrixAt(i, _m.compose(_p.set(Math.cos(a) * r, WATER_Y, Math.sin(a) * r), _q.setFromEuler(_e.set(0, near ? -a + Math.PI / 2 + (rnd() - 0.5) * 0.5 : rnd() * 6.28, 0)), _s.set(span, h, 16 + rnd() * 18)));
  }
  const boulders = add(new THREE.InstancedMesh(keep(boulderGeo(5.3)), rockMat, nB));
  const stands = []; // (where growth can stand in the water: beside a boulder)
  for (let i = 0; i < nB; i++) {
    const r = 100 + Math.pow(rnd(), 1.6) * 260, a = rnd() * Math.PI * 2;
    const s = 5 + rnd() * 16;
    boulders.setMatrixAt(i, _m.compose(_p.set(Math.cos(a) * r, WATER_Y - 1, Math.sin(a) * r), _q.setFromEuler(_e.set(0, rnd() * 6.28, 0)), _s.set(s, s * (0.6 + rnd() * 0.7), s)));
    stands.push([Math.cos(a) * r, Math.sin(a) * r, s]);
  }

  // --- the ruin under the opening ---
  const RUIN = 16;
  const ruin = add(new THREE.InstancedMesh(keep(prep(new THREE.CylinderGeometry(0.3, 1, 1, 5, 1).translate(0, 0.5, 0))), shader(RUIN_FRAG), RUIN));
  for (let i = 0; i < RUIN; i++) {
    const x = (rnd() - 0.5) * 150, w = 5 + rnd() * 9;
    ruin.setMatrixAt(i, _m.compose(_p.set(x, WATER_Y, C.EZ_CAV_RUIN + (rnd() - 0.5) * 60), _q.setFromEuler(_e.set(0, rnd() * 6.28, 0)), _s.set(w, (35 + rnd() * 85) * (1 - Math.abs(x) / 130), w)));
  }

  // --- shafts of light ---
  const SHAFTS = 5;
  const shafts = add(new THREE.InstancedMesh(
    keep(new THREE.CylinderGeometry(0.3, 1, 1, 24, 1, true).translate(0, 0.5, 0)),
    shader(SHAFT_FRAG, {}, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), SHAFTS,
  ), 3);
  for (let i = 0; i < SHAFTS; i++) {
    const a = AHEAD + (i - 2) * 0.5 + (rnd() - 0.5) * 0.2, r = 150 + rnd() * 130;
    shafts.setMatrixAt(i, _m.compose(_p.set(Math.cos(a) * r, WATER_Y, Math.sin(a) * r), _q.setFromEuler(_e.set((rnd() - 0.5) * 0.3, 0, (rnd() - 0.5) * 0.3)), _s.set(14 + rnd() * 16, 230, 14 + rnd() * 16)));
  }

  // --- what grows ---
  const TINTS = [[0.1, 1.0, 0.9], [0.1, 1.0, 0.9], [0.15, 0.6, 1.0], [0.2, 1.0, 0.45], [1.0, 0.25, 0.6], [1.0, 0.5, 0.15]].map((c) => new THREE.Color(c[0], c[1], c[2]));
  const floraMat = keep(new THREE.ShaderMaterial({ uniforms: { ...base, uPool: o.pool }, vertexShader: FLORA_VERT, fragmentShader: FLORA_FRAG, fog: false }));
  const clear = []; // [x, z, r]: where nothing grows (the hatch, and each relic as it is made)
  clear.push([0, 0, 5]);
  const floraQueue = [];
  [coralGeo(11), reedGeo(23), bulbGeo(37)].forEach((geo, k) => {
    const n = Math.round(N.cavFlora * [0.42, 0.33, 0.25][k]);
    floraQueue.push({ mesh: add(new THREE.InstancedMesh(keep(geo), floraMat, n)), n, k });
  });
  // (placed once the relics are, so nothing grows through one)
  function grow() {
    for (const f of floraQueue) {
      for (let i = 0; i < f.n; i++) {
        let x, z, y, s;
        if (rnd() < 0.58) {
          // on the pool's ground: thicker toward its edge
          for (let t = 0; t < 8; t++) {
            const r = Math.sqrt(0.02 + 0.98 * rnd()) * (C.EZ_POOL_R - 1), a = rnd() * Math.PI * 2;
            x = Math.cos(a) * r;
            z = Math.sin(a) * r;
            if (!clear.some((c) => Math.hypot(x - c[0], z - c[1]) < c[2])) break;
          }
          y = 0;
          s = 0.6 + rnd() * rnd() * 2.4;
        } else {
          // in the water, at the foot of a boulder
          const b = stands[Math.floor(rnd() * stands.length)], a = rnd() * Math.PI * 2, r = b[2] * (0.9 + rnd() * 0.8);
          x = b[0] + Math.cos(a) * r;
          z = b[1] + Math.sin(a) * r;
          y = WATER_Y - 0.2;
          s = 2 + rnd() * 5;
        }
        f.mesh.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, rnd() * 6.28, 0)), _s.set(s, s * (0.8 + rnd() * 0.6), s)));
        f.mesh.setColorAt(i, TINTS[Math.floor(rnd() * rnd() * TINTS.length)]);
      }
      f.mesh.instanceMatrix.needsUpdate = true;
      f.mesh.instanceColor.needsUpdate = true;
    }
  }

  // --- motes ---
  {
    const n = N.cavMotes, pos = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 140;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = rnd() * MOTE_H;
      pos[i * 3 + 2] = Math.sin(a) * r;
      seed[i] = rnd();
    }
    const geo = keep(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    add(new THREE.Points(geo, keep(new THREE.ShaderMaterial({ uniforms: { uTime: o.time }, vertexShader: MOTE_VERT, fragmentShader: MOTE_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))), 6);
  }

  // --- the relics ---
  const haloGeo = keep(new THREE.PlaneGeometry(1, 1));
  const DORM = new THREE.Color(0.05, 0.3, 0.28);

  // id: 'writing' | 'hearth' | 'buried'; at: where; tint: the colour of the band it answers in.
  // → { uniforms: { uWake, uFound }, lookY, colliders: [{x, z, r, top}], setWake(w) }
  function relic(id, at, tint) {
    const g = new THREE.Group();
    g.position.copy(at);
    g.rotation.y = Math.atan2(-at.x, -at.z); // its face toward the hatch
    group.add(g);
    const kind = id === 'writing' ? 0 : id === 'hearth' ? 1 : 2;
    // (a band that is nearly white would burn the carving out: every tint is brought to the same weight)
    const lum = 0.2126 * tint.r + 0.7152 * tint.g + 0.0722 * tint.b;
    tint.multiplyScalar(Math.min(1, 0.42 / Math.max(lum, 1e-3)));
    const uniforms = { uWake: { value: 0 }, uFound: { value: 0 }, uTint: { value: tint }, uKind: { value: kind } };
    const stoneMat = shader(STONE_FRAG, uniforms), crystalMat = shader(CRYSTAL_FRAG, uniforms);
    const part = (geo, mat, parent = g) => {
      const m = new THREE.Mesh(keep(geo), mat);
      m.frustumCulled = false;
      parent.add(m);
      return m;
    };
    let lookY, haloY, haloS, hits;
    if (kind === 0) {
      // the standing stone of the painting
      const egg = new THREE.SphereGeometry(1, 48, 32);
      const p = egg.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), k = 1 - 0.16 * Math.pow(Math.max(y, 0), 1.5);
        p.setXYZ(i, p.getX(i) * 2.3 * k, 3.2 + 3.3 * y, p.getZ(i) * 1.6 * k);
      }
      egg.computeVertexNormals();
      egg.deleteAttribute('uv');
      part(egg, stoneMat);
      part(merge([
        shard(0.1, 6.3, 0, 0.12, 1, 0, 1.7, 0.55), shard(-0.55, 6.1, 0.1, -0.5, 1, 0.1, 0.9, 0.3), shard(-1.5, 5.2, 0.45, -0.7, 0.75, 0.25, 1.35, 0.46),
        shard(-2.15, 3.0, 0.35, -1, 0.15, 0.25, 1.15, 0.42), shard(2.0, 1.8, 0.5, 1, -0.25, 0.3, 1.2, 0.42), shard(1.6, 5.0, 0.45, 0.75, 0.7, 0.2, 1.1, 0.4),
        shard(2.2, 3.6, 0.3, 1, 0.3, 0.2, 0.7, 0.28), shard(-1.7, 1.2, 0.5, -0.9, -0.4, 0.3, 0.8, 0.3),
        shard(-2.9, 0.6, 1.5, -0.25, 1, 0.2, 1.0, 0.34), shard(-3.4, 0.5, 0.9, -0.5, 1, 0, 0.6, 0.22), shard(3.0, 0.5, 1.1, 0.3, 1, 0.1, 0.85, 0.3), shard(-0.6, 0.6, -2.5, 0, 1, -0.3, 0.9, 0.3),
      ]), crystalMat);
      part(merge([plinthGeo(4.4, 5.2, 0.12, 2.0), facet(rough(new THREE.CylinderGeometry(3.1, 3.5, 0.6, 12, 1).translate(0, 0.4, 0), 0.08, 0.5, 4.0, false))]), rockMat);
      lookY = 2.8;
      haloY = 3.2;
      haloS = 15;
      hits = [[0, 0, 3.5]];
    } else if (kind === 1) {
      // the hearth: seven stones round a bowl
      const parts = [new THREE.CylinderGeometry(1.9, 2.1, 0.45, 20, 1).translate(0, 0.22, 0)];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.2, st = new THREE.BoxGeometry(0.95, 1.35, 0.6, 2, 3, 2).translate(0, 0.66, 0);
        const p = st.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const k = 1 - 0.18 * Math.max(0, p.getY(j) - 0.4);
          p.setX(j, p.getX(j) * k);
          p.setZ(j, p.getZ(j) * k);
        }
        st.scale(1 + 0.12 * (i % 3), 1 + 0.55 * ((i * 3) % 4) / 3, 1);
        rough(st, 0.07, 2.3, i * 3.1, true);
        parts.push(place(st, Math.cos(a) * 2.9, 0, Math.sin(a) * 2.9, 0, -a + Math.PI / 2, 0));
      }
      part(facet(merge(parts.map((x) => prep(x)))), stoneMat);
      part(merge([shard(0, 0.9, 0, 0.05, 1, 0, 1.3, 0.42), shard(0.5, 0.7, 0.2, 0.5, 1, 0.2, 0.8, 0.28), shard(-0.45, 0.65, -0.25, -0.5, 1, -0.2, 0.75, 0.26), shard(0.05, 0.6, -0.55, 0, 1, -0.6, 0.6, 0.22), shard(-0.1, 0.6, 0.55, -0.1, 1, 0.6, 0.55, 0.2)]), crystalMat);
      part(plinthGeo(4.7, 5.6, 0.1, 6.0), rockMat);
      lookY = 0.8;
      haloY = 1.0;
      haloS = 11;
      hits = [[0, 0, 3.7]];
    } else {
      // what is buried: a wheel on its edge, leaning, with its hub just clear of the ground
      const wheel = part(new THREE.CylinderGeometry(5.2, 5.2, 1.0, 72, 1).rotateX(Math.PI / 2), stoneMat);
      wheel.geometry.deleteAttribute('uv');
      wheel.position.y = 0.6;
      wheel.rotation.set(-0.28, 0, 0.22);
      const cr = [shard(0, 0, 0.6, 0, 0.1, 1, 0.55, 0.3)];
      for (const a of [0.5, 1.15, 1.75, 2.45]) cr.push(shard(Math.cos(a) * 5.1, Math.sin(a) * 5.1, 0, Math.cos(a), Math.sin(a), 0.15, 1.6, 0.5));
      part(merge(cr), crystalMat, wheel);
      part(plinthGeo(7.0, 8.0, 0.1, 9.0), rockMat);
      lookY = 1.6;
      haloY = 2.2;
      haloS = 16;
      hits = [[0, 0, 2.1], [3.3, 0, 1.8], [-3.3, 0, 1.8]];
    }
    const haloCol = new THREE.Color(0, 0, 0);
    const halo = new THREE.Mesh(haloGeo, keep(new THREE.ShaderMaterial({ uniforms: { uSize: { value: haloS }, uColor: { value: haloCol } }, vertexShader: HALO_VERT, fragmentShader: HALO_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
    halo.position.set(0, haloY, 0);
    halo.frustumCulled = false;
    halo.renderOrder = 5;
    g.add(halo);
    clear.push([at.x, at.z, kind === 2 ? 9 : 6.5]);
    const cy = Math.cos(g.rotation.y), sy = Math.sin(g.rotation.y);
    return {
      uniforms,
      lookY,
      colliders: hits.map(([lx, lz, r]) => ({ x: at.x + lx * cy + lz * sy, z: at.z - lx * sy + lz * cy, r, top: Infinity })),
      setWake(w) {
        uniforms.uWake.value = w;
        const lvl = Math.max(w, uniforms.uFound.value * C.EZ_RELIC_KEPT);
        haloCol.copy(DORM).lerp(tint, lvl).multiplyScalar(0.12 + 0.6 * lvl);
      },
    };
  }

  return {
    group,
    relic,
    grow,
    counts: () => ({ rocks: N.cavRocks, flora: N.cavFlora, motes: N.cavMotes }),
    dispose() {
      for (const x of owned) x.dispose();
      group.removeFromParent();
    },
  };
}
