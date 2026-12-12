// What the three relics show, together (GDD 5.7.5): the hologram.
//
// Read one at a time, each relic gives up a fragment of words. Read all three,
// and they project one picture between them, the way the light ship's rooms
// project a thing (world/holoprops.js), but moving, and the length of a song:
//
//   0–16    a street. A child crosses. A transport vehicle. A parent runs out
//           of a doorway and is not in time.
//   16–38   a lab. The parent builds a child out of parts, turns it on, and
//           holds it.
//   38–54   the robot child at the same bench, making more. They fill the room.
//   54–70   what they become: taller, thinner, lifting off the floor, breaking
//           into points that gather into a ring frame with lit cells. The
//           Tenretni.
//   70–78   the ring turns, and it all goes out, the ring last.
//
// One clock and a pose from it (set(x)), nothing carried frame to frame, so
// the dev hook can seek it and a frame costs the same wherever it is. Every
// mesh is drawn with one shader (HOLO_FRAG): additive light with scanlines, a
// bright rim and a flicker, in cyan for people, something paler for things,
// and the Tenretni's green at the end. Figures are the simplest rig that can
// walk, run, kneel, lie and hold: a head, a trunk, four limbs on pivots. The
// crowd is one InstancedMesh, the breaking-up one Points. No allocation in
// set(): every transform is written into scratch.
//
// Placed by world/zeroground.js a few units in front of the pilot, facing them
// (place()), with a beam from each relic's carving to its edge.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { C } from '../src/constants.js';

const UP = new THREE.Vector3(0, 1, 0);
const ease = (a, b, x) => {
  const f = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return f * f * (3 - 2 * f);
};
const lin = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const mixN = (a, b, k) => a + (b - a) * k;

export const HOLO_VERT = /* glsl */ `
  varying vec3 vW;
  varying vec3 vN;
  void main() {
    #ifdef USE_INSTANCING
      mat4 m = modelMatrix * instanceMatrix;
    #else
      mat4 m = modelMatrix;
    #endif
    vec4 w = m * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(m) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
// Light, not a surface: brightest at the rim, ruled with scanlines that climb,
// one roll band passing through now and then, and a small flicker.
export const HOLO_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uOn;
  uniform float uBase;
  uniform vec3 uColor;
  varying vec3 vW;
  varying vec3 vN;
  void main() {
    vec3 v = normalize(cameraPosition - vW);
    float rim = pow(1.0 - abs(dot(normalize(vN), v)), 1.4);
    float h = vW.y - uBase;
    float scan = 0.72 + 0.28 * sin(h * 38.0 - uTime * 7.0);
    float roll = smoothstep(0.12, 0.0, abs(fract(uTime * 0.17) * 3.6 - 0.4 - h));
    float flick = 0.93 + 0.07 * sin(uTime * 41.0) * sin(uTime * 13.7);
    vec3 col = uColor * (0.3 + 0.7 * rim) * scan * flick + uColor * roll * 0.45;
    gl_FragColor = vec4(col * uOn * 0.55, 1.0);
  }
`;
// The breaking-up: a point goes from where a figure stood to its place on the ring.
const DUST_VERT = /* glsl */ `
  attribute vec3 aTo;
  attribute float aSeed;
  uniform float uMorph;
  uniform float uTime;
  varying float vK;
  varying float vSeed;
  void main() {
    float k = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uMorph);
    vK = k;
    vSeed = aSeed;
    vec3 p = mix(position, aTo, k);
    // (on the way it wanders; on the ring it drifts round)
    p += vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 31.0), sin(uTime * 0.9 + aSeed * 17.0)) * 0.12 * k * (1.0 - k) * 4.0;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.0 + 2.5 * k) * (34.0 / max(-mv.z, 1.0));
    gl_Position = projectionMatrix * mv;
  }
`;
const DUST_FRAG = /* glsl */ `
  uniform float uOn;
  uniform vec3 uFrom;
  uniform vec3 uTo;
  varying float vK;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(mix(uFrom, uTo, vK) * a * uOn * (0.5 + 0.3 * vSeed), 1.0);
  }
`;

const HOLO_SCALE = 1.3;
const CYAN = new THREE.Color(0x4fe9ff), PALE = new THREE.Color(0x9fb8c8), GREEN = new THREE.Color(0x35ff8a), EYE = new THREE.Color(0xffffff);

// o: { time } (the place's shared clock uniform)
export function createZeroHolo(o) {
  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(HOLO_SCALE); // (a little over life size: it is a picture, and it is watched from a few steps back)
  const base = { value: 0 };
  const owned = [];
  const keep = (x) => (owned.push(x), x);
  const mats = [];
  // one material: its own fade (uOn), its colour, the shared clock
  const mat = (color, k = 1) => {
    const m = keep(new THREE.ShaderMaterial({
      uniforms: { uTime: o.time, uOn: { value: 0 }, uBase: base, uColor: { value: color.clone().multiplyScalar(k) } },
      vertexShader: HOLO_VERT, fragmentShader: HOLO_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    }));
    mats.push(m);
    return m;
  };
  const geo = {
    head: keep(new THREE.SphereGeometry(0.16, 12, 8)),
    trunk: keep(new THREE.CapsuleGeometry(0.17, 0.42, 3, 10)),
    limb: keep(new THREE.CapsuleGeometry(0.065, 0.55, 2, 8).translate(0, -0.33, 0)),
    leg: keep(new THREE.CapsuleGeometry(0.075, 0.68, 2, 8).translate(0, -0.42, 0)),
    rHead: keep(new THREE.BoxGeometry(0.3, 0.28, 0.28)),
    rTrunk: keep(new THREE.BoxGeometry(0.4, 0.62, 0.26)),
    rLimb: keep(new THREE.BoxGeometry(0.11, 0.62, 0.11).translate(0, -0.31, 0)),
    rLeg: keep(new THREE.BoxGeometry(0.13, 0.84, 0.13).translate(0, -0.42, 0)),
    eye: keep(new THREE.SphereGeometry(0.035, 8, 6)),
  };
  const add = (g, m, parent = group, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.frustumCulled = false;
    mesh.renderOrder = 8;
    parent.add(mesh);
    return mesh;
  };

  // --- a figure: root (placed, scaled), body (posed), pivots at hips and shoulders ---
  // parts: one material for all of it, or { head, trunk, arms, legs, eyes } for a thing built in pieces
  function figure(s, robot, parts) {
    const root = new THREE.Group(), body = new THREE.Group();
    root.scale.setScalar(s);
    root.add(body);
    group.add(root);
    const pm = (k) => (parts && parts[k]) || parts.all;
    const head = add(robot ? geo.rHead : geo.head, pm('head'), body, 0, 1.72, 0);
    const trunk = add(robot ? geo.rTrunk : geo.trunk, pm('trunk'), body, 0, 1.22, 0);
    const pivot = (x, y) => {
      const p = new THREE.Group();
      p.position.set(x, y, 0);
      body.add(p);
      return p;
    };
    const armL = pivot(-0.27, 1.46), armR = pivot(0.27, 1.46), legL = pivot(-0.12, 0.86), legR = pivot(0.12, 0.86);
    add(robot ? geo.rLimb : geo.limb, pm('arms'), armL);
    add(robot ? geo.rLimb : geo.limb, pm('arms'), armR);
    add(robot ? geo.rLeg : geo.leg, pm('legs'), legL);
    add(robot ? geo.rLeg : geo.leg, pm('legs'), legR);
    let eyes = null;
    if (robot) {
      eyes = [add(geo.eye, pm('eyes'), head, -0.08, 0.02, 0.15), add(geo.eye, pm('eyes'), head, 0.08, 0.02, 0.15)];
    }
    return { root, body, head, trunk, armL, armR, legL, legR, eyes, s };
  }
  // mode: idle | walk | run | kneel | lie | sit | hug | work | rise(k)
  function pose(f, mode, ph, k = 0) {
    const b = f.body;
    b.position.set(0, 0, 0);
    b.rotation.set(0, 0, 0);
    f.head.rotation.set(0, 0, 0);
    f.armL.rotation.set(0, 0, 0);
    f.armR.rotation.set(0, 0, 0);
    f.legL.rotation.set(0, 0, 0);
    f.legR.rotation.set(0, 0, 0);
    const sw = Math.sin(ph);
    switch (mode) {
      case 'walk':
        f.legL.rotation.x = 0.55 * sw;
        f.legR.rotation.x = -0.55 * sw;
        f.armL.rotation.x = -0.4 * sw;
        f.armR.rotation.x = 0.4 * sw;
        b.position.y = 0.03 * Math.abs(Math.cos(ph));
        break;
      case 'run':
        f.legL.rotation.x = 0.95 * sw;
        f.legR.rotation.x = -0.95 * sw;
        f.armL.rotation.x = -0.9 * sw - 0.3;
        f.armR.rotation.x = 0.9 * sw - 0.3;
        b.rotation.x = 0.22;
        b.position.y = 0.06 * Math.abs(Math.cos(ph));
        break;
      case 'kneel':
        f.legL.rotation.x = f.legR.rotation.x = 1.45;
        b.position.y = -0.74;
        b.rotation.x = 0.3;
        f.head.rotation.x = 0.55;
        f.armL.rotation.x = f.armR.rotation.x = -0.9;
        f.armL.rotation.z = 0.25;
        f.armR.rotation.z = -0.25;
        break;
      case 'lie':
        b.rotation.x = -Math.PI / 2;
        b.position.y = 0.17;
        f.armL.rotation.z = 0.35;
        f.armR.rotation.z = -0.35;
        break;
      case 'sit':
        f.legL.rotation.x = f.legR.rotation.x = -1.5;
        b.position.y = -0.84;
        break;
      case 'hug':
        f.armL.rotation.x = f.armR.rotation.x = -1.25;
        f.armL.rotation.z = 0.5;
        f.armR.rotation.z = -0.5;
        b.rotation.x = 0.18;
        f.head.rotation.x = 0.3;
        break;
      case 'work':
        f.armL.rotation.x = -1.15 + 0.1 * Math.sin(ph * 1.7);
        f.armR.rotation.x = -1.05 + 0.12 * Math.sin(ph * 2.3 + 1.0);
        f.head.rotation.x = 0.4;
        b.rotation.x = 0.12;
        break;
      case 'rise': {
        // from lying to sitting (k 0..1): the trunk comes up, the legs swing down
        b.rotation.x = -Math.PI / 2 * (1 - k);
        b.position.y = mixN(0.17, -0.84, k);
        f.legL.rotation.x = f.legR.rotation.x = -1.5 * k;
        f.armL.rotation.x = f.armR.rotation.x = -0.4 * k;
        break;
      }
      default: // idle
        f.armL.rotation.x = 0.06 * Math.sin(ph * 0.7);
        f.armR.rotation.x = -0.06 * Math.sin(ph * 0.7 + 1.0);
        b.position.y = 0.012 * Math.sin(ph * 1.3);
    }
  }
  // put a figure at a point, facing a yaw (local units)
  const put = (f, x, z, yaw) => {
    f.root.position.set(x, 0, z);
    f.root.rotation.y = yaw;
  };
  const toward = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
  // along a straight walk, the pace and heading come from the two points
  function go(f, x0, z0, x1, z1, k, mode, ph) {
    put(f, mixN(x0, x1, k), mixN(z0, z1, k), toward(x0, z0, x1, z1));
    pose(f, mode, ph);
  }

  // --- the stage: a disc of light, ringed, that everything stands on ---
  const stageMat = mat(PALE, 0.22), ringMat = mat(CYAN, 0.6);
  add(keep(new THREE.CircleGeometry(C.EZ_HOLO_STAGE / 2, 48).rotateX(-Math.PI / 2)), stageMat, group, 0, 0.03, 0);
  add(keep(new THREE.RingGeometry(C.EZ_HOLO_STAGE / 2 - 0.12, C.EZ_HOLO_STAGE / 2, 64).rotateX(-Math.PI / 2)), ringMat, group, 0, 0.04, 0);
  // the beams from the relics: thin at the stone, wide at the stage
  const beamMat = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 0.95, 1.0), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const beamGeo = keep(new THREE.CylinderGeometry(0.55, 0.1, 1, 16, 1, true).translate(0, 0.5, 0));
  const beams = [0, 1, 2].map(() => {
    const m = add(beamGeo, beamMat);
    m.renderOrder = 7;
    return m;
  });

  // --- the people ---
  const people = mat(CYAN);
  const child = figure(0.55, false, { all: people });
  const parent = figure(1.0, false, { all: people });
  // the robot child, in the pieces it is made of
  const rp = { head: mat(CYAN, 0.9), trunk: mat(CYAN, 0.9), arms: mat(CYAN, 0.9), legs: mat(CYAN, 0.9), eyes: mat(EYE, 2.2) };
  const robot = figure(0.55, true, rp);
  // the ones it makes
  const madeMat = mat(CYAN, 0.85), madeEyes = mat(EYE, 1.6);
  const made = [0, 1, 2].map(() => figure(0.62, true, { all: madeMat, eyes: madeEyes }));

  // --- the street ---
  const street = new THREE.Group();
  group.add(street);
  const streetMat = mat(PALE, 0.7);
  add(keep(new THREE.BoxGeometry(9, 0.12, 0.5)), streetMat, street, 0, 0.06, 2.3);
  add(keep(new THREE.BoxGeometry(9, 0.12, 0.5)), streetMat, street, 0, 0.06, -2.3);
  {
    // the dashed line down the middle, and the crossing's stripes
    const dash = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.6, 0.02, 0.08)), streetMat, 12);
    const stripe = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.25, 0.02, 3.6)), streetMat, 5);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 12; i++) dash.setMatrixAt(i, m.makeTranslation(-4.4 + i * 0.8, 0.02, 0));
    for (let i = 0; i < 5; i++) stripe.setMatrixAt(i, m.makeTranslation(-0.9 + i * 0.45, 0.025, 0));
    dash.frustumCulled = stripe.frustumCulled = false;
    dash.renderOrder = stripe.renderOrder = 8;
    street.add(dash, stripe);
  }
  add(keep(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 6).translate(0, 1.3, 0)), streetMat, street, -3.2, 0, 2.6);
  add(keep(new THREE.SphereGeometry(0.12, 8, 6)), streetMat, street, -3.2, 2.7, 2.6);
  // the doorway, on the far kerb
  add(keep(new THREE.BoxGeometry(0.1, 2.1, 0.1).translate(0, 1.05, 0)), streetMat, street, 1.3, 0, -3.3);
  add(keep(new THREE.BoxGeometry(0.1, 2.1, 0.1).translate(0, 1.05, 0)), streetMat, street, 2.3, 0, -3.3);
  add(keep(new THREE.BoxGeometry(1.1, 0.1, 0.1)), streetMat, street, 1.8, 2.15, -3.3);
  // the vehicle: a transport, long, with a cab at its head and lamps on its nose
  const vehicle = new THREE.Group();
  group.add(vehicle);
  const vMat = mat(PALE, 0.9), lampMat = mat(EYE, 1.4);
  add(keep(new THREE.BoxGeometry(2.8, 0.85, 1.3)), vMat, vehicle, 0, 0.78, 0);
  add(keep(new THREE.BoxGeometry(1.0, 0.5, 1.15)), vMat, vehicle, -0.7, 1.45, 0);
  const wheels = [[-0.95, 0.65], [0.95, 0.65], [-0.95, -0.65], [0.95, -0.65]].map(([x, z]) => add(keep(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 12).rotateX(Math.PI / 2)), vMat, vehicle, x, 0.3, z));
  add(geo.eye, lampMat, vehicle, -1.42, 0.7, 0.45).scale.setScalar(2.2);
  add(geo.eye, lampMat, vehicle, -1.42, 0.7, -0.45).scale.setScalar(2.2);

  // --- the lab ---
  const lab = new THREE.Group();
  group.add(lab);
  const labMat = mat(PALE, 0.75);
  add(keep(new THREE.BoxGeometry(2.6, 0.08, 0.9)), labMat, lab, 0, 0.92, 0);
  for (const [x, z] of [[-1.2, 0.38], [1.2, 0.38], [-1.2, -0.38], [1.2, -0.38]]) add(keep(new THREE.BoxGeometry(0.07, 0.9, 0.07)), labMat, lab, x, 0.46, z);
  add(keep(new THREE.BoxGeometry(0.9, 2.0, 0.5)), labMat, lab, -2.5, 1.0, -1.7);
  add(keep(new THREE.BoxGeometry(1.4, 1.0, 0.3)), labMat, lab, 2.4, 1.9, -2.2); // (a screen on the wall, of sorts)
  add(keep(new THREE.ConeGeometry(0.45, 0.35, 12, 1, true)), labMat, lab, 0, 2.5, 0);
  add(keep(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 5)), labMat, lab, 0, 3.05, 0);

  // --- the crowd it makes: one silhouette, many times ---
  const CROWD = 36, COLS = 6;
  const crowdGeo = keep(mergeGeometries([
    new THREE.BoxGeometry(0.3, 0.28, 0.28).translate(0, 1.72, 0),
    new THREE.BoxGeometry(0.4, 0.62, 0.26).translate(0, 1.22, 0),
    new THREE.BoxGeometry(0.11, 0.62, 0.11).translate(-0.27, 1.15, 0),
    new THREE.BoxGeometry(0.11, 0.62, 0.11).translate(0.27, 1.15, 0),
    new THREE.BoxGeometry(0.13, 0.84, 0.13).translate(-0.12, 0.44, 0),
    new THREE.BoxGeometry(0.13, 0.84, 0.13).translate(0.12, 0.44, 0),
  ]));
  const crowdMat = mat(CYAN, 0.8);
  const crowd = new THREE.InstancedMesh(crowdGeo, crowdMat, CROWD);
  crowd.frustumCulled = false;
  crowd.renderOrder = 8;
  group.add(crowd);
  const crowdAt = [];
  for (let i = 0; i < CROWD; i++) {
    const r = Math.floor(i / COLS), c = i % COLS;
    crowdAt.push([-2.75 + c * 1.1 + (r % 2) * 0.3, -2.6 + r * 1.0]);
  }

  // --- what they become: the points, and the ring they gather into ---
  const DUST = 900;
  const dustFrom = new Float32Array(DUST * 3), dustTo = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST);
  {
    let s = 12345;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const RING_R = 2.5, RING_Y = 2.6;
    for (let i = 0; i < DUST; i++) {
      const at = crowdAt[i % CROWD];
      dustFrom[i * 3] = at[0] + (rnd() - 0.5) * 0.5;
      dustFrom[i * 3 + 1] = 0.3 + rnd() * 3.2;
      dustFrom[i * 3 + 2] = at[1] + (rnd() - 0.5) * 0.4;
      const a = rnd() * Math.PI * 2, t = 0.18 + rnd() * 0.22, b = rnd() * Math.PI * 2;
      dustTo[i * 3] = Math.cos(a) * (RING_R + Math.cos(b) * t);
      dustTo[i * 3 + 1] = RING_Y + Math.sin(a) * (RING_R + Math.cos(b) * t);
      dustTo[i * 3 + 2] = Math.sin(b) * t;
      dustSeed[i] = rnd();
    }
  }
  const dustGeo = keep(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustFrom, 3));
  dustGeo.setAttribute('aTo', new THREE.BufferAttribute(dustTo, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeed, 1));
  const dustU = { uMorph: { value: 0 }, uTime: o.time, uOn: { value: 0 }, uFrom: { value: CYAN }, uTo: { value: GREEN } };
  const dust = new THREE.Points(dustGeo, keep(new THREE.ShaderMaterial({ uniforms: dustU, vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  dust.frustumCulled = false;
  dust.renderOrder = 9;
  group.add(dust);
  // the ring frame: the Tenretni's shape, with cells lit round its face
  const ringFrame = new THREE.Group();
  ringFrame.position.y = 2.6;
  group.add(ringFrame);
  const greenMat = mat(GREEN, 0.45);
  add(keep(new THREE.TorusGeometry(2.5, 0.2, 10, 48)), greenMat, ringFrame);
  add(keep(new THREE.TorusGeometry(2.5, 0.05, 6, 48)), greenMat, ringFrame, 0, 0, 0.32);
  add(keep(new THREE.TorusGeometry(2.5, 0.05, 6, 48)), greenMat, ringFrame, 0, 0, -0.32);
  const CELLS = 48;
  const cells = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.16, 0.16, 0.12)), mat(GREEN, 1.0), CELLS);
  cells.frustumCulled = false;
  cells.renderOrder = 9;
  ringFrame.add(cells);

  // --- scratch ---
  const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();
  const _d = new THREE.Vector3();
  const looks = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let yaw = 0;
  const hide = (obj) => (obj.visible = false);
  const allObjs = [street, vehicle, lab, crowd, dust, ringFrame, child.root, parent.root, robot.root, ...made.map((f) => f.root)];

  // Where the stage is (the place's frame), who it faces, and where the three
  // carvings are, for the beams.
  function place(stage, facing, relicLooks) {
    group.position.copy(stage);
    yaw = Math.atan2(facing.x - stage.x, facing.z - stage.z);
    group.rotation.y = yaw;
    base.value = stage.y;
    const cy = Math.cos(-yaw), sy = Math.sin(-yaw);
    for (let i = 0; i < 3; i++) {
      // the carving, in the stage's own frame
      _d.copy(relicLooks[i]).sub(stage).multiplyScalar(1 / HOLO_SCALE);
      looks[i].set(_d.x * cy + _d.z * sy, _d.y, -_d.x * sy + _d.z * cy);
      const b = beams[i];
      b.position.copy(looks[i]);
      _p.set(Math.cos((i / 3) * Math.PI * 2 + 0.7) * C.EZ_HOLO_STAGE * 0.3, 1.4, Math.sin((i / 3) * Math.PI * 2 + 0.7) * C.EZ_HOLO_STAGE * 0.3).sub(looks[i]);
      const len = _p.length();
      b.quaternion.setFromUnitVectors(UP, _p.multiplyScalar(1 / len));
      b.scale.set(1, len, 1);
    }
  }

  // Everything from the clock. x < 0: off.
  function set(x) {
    if (x < 0 || x > C.EZ_HOLO_TIME) {
      group.visible = false;
      for (const m of mats) m.uniforms.uOn.value = 0;
      beamMat.opacity = 0;
      dustU.uOn.value = 0;
      return;
    }
    group.visible = true;
    for (const obj of allObjs) hide(obj);
    const T = C.EZ_HOLO_TIME;
    const out = 1 - ease(T - 4, T - 1, x); // the end, for all but the ring
    const on = ease(0, 3, x) * out;
    beamMat.opacity = 0.04 * on;
    stageMat.uniforms.uOn.value = on;
    ringMat.uniforms.uOn.value = on * (0.8 + 0.2 * Math.sin(x * 2.0));
    const t = o.time.value;

    // --- 3–16: the street ---
    const streetOn = ease(2.5, 4.5, x) * (1 - ease(15.2, 16.4, x));
    if (streetOn > 0) {
      street.visible = vehicle.visible = child.root.visible = parent.root.visible = true;
      streetMat.uniforms.uOn.value = streetOn;
      vMat.uniforms.uOn.value = streetOn;
      lampMat.uniforms.uOn.value = streetOn;
      people.uniforms.uOn.value = streetOn;
      // the child crosses, from the far kerb; it is in the middle of the road at ten
      const ck = lin(3.5, 10.0, x);
      if (x < 10.0) go(child, 0.0, -2.9, 0.0, 0.0, ck, 'walk', x * 7.0);
      else if (x < 10.5) {
        // thrown, and down
        const k = lin(10.0, 10.5, x);
        put(child, -1.4 * k, 0.5 * k, 0.1);
        pose(child, 'lie', 0);
        child.body.rotation.x = -Math.PI / 2 * k;
        child.body.position.y = mixN(0.6, 0.17, k);
      } else {
        put(child, -1.4, 0.5, 0.1);
        pose(child, 'lie', 0);
      }
      // the transport, from the right, braking too late
      const vx = x < 7 ? 7.5 : x < 10 ? 7.5 - 7.5 * lin(7, 10, x) : -1.9 * ease(10, 10.9, x);
      vehicle.position.set(vx, 0, 0);
      vehicle.rotation.set(x > 10 ? -0.05 * Math.sin((x - 10) * 9.0) * (1 - lin(10, 11.2, x)) : 0, 0, x > 9.6 ? -0.04 * lin(9.6, 10.6, x) : 0);
      for (const w of wheels) w.rotation.z = vx * 3.3;
      // the parent, out of the doorway and running, and not in time
      if (x < 8) {
        put(parent, 1.8, -3.0, Math.PI);
        pose(parent, 'idle', x);
      } else if (x < 11.4) go(parent, 1.8, -3.0, -0.9, 1.1, lin(8, 11.4, x), 'run', x * 11.0);
      else {
        put(parent, -0.9, 1.1, toward(-0.9, 1.1, -1.4, 0.5));
        pose(parent, 'kneel', 0);
        parent.body.rotation.x = 0.3 + 0.25 * ease(11.4, 14, x);
        parent.head.rotation.x = 0.55 + 0.4 * ease(11.4, 14, x);
      }
    }

    // --- 16–38: the lab; 38–54 the robot child at the bench ---
    const labOn = ease(16.4, 18.0, x) * (1 - ease(46, 48.5, x));
    if (labOn > 0) {
      lab.visible = true;
      labMat.uniforms.uOn.value = labOn;
    }
    const parentOn = ease(16.6, 18.2, x) * (1 - ease(38, 40, x));
    if (x >= 16.4 && parentOn > 0) {
      parent.root.visible = true;
      people.uniforms.uOn.value = parentOn;
      if (x < 31) {
        put(parent, 0.5, -0.85, 0);
        pose(parent, 'work', x * 1.1);
        if (x >= 29.4 && x < 31) parent.armR.rotation.x = -1.6; // (the one reach, to the head)
      } else if (x < 33) go(parent, 0.5, -0.85, 1.9, -0.6, lin(31, 33, x), 'walk', x * 6.5);
      else if (x < 35) go(parent, 1.9, -0.6, 1.0, 1.3, lin(33, 35, x), 'walk', x * 6.5);
      else {
        put(parent, 1.0, 1.3, toward(1.0, 1.3, -0.1, 1.15));
        pose(parent, 'kneel', 0);
        const hugK = ease(35.2, 36.4, x);
        parent.armL.rotation.x = parent.armR.rotation.x = -0.9 - 0.4 * hugK;
        parent.armL.rotation.z = 0.25 + 0.3 * hugK;
        parent.armR.rotation.z = -0.25 - 0.3 * hugK;
        parent.head.rotation.x = 0.55 - 0.35 * hugK;
      }
    }
    // the robot child: made in pieces on the bench, lit, up, held; then at the bench itself
    const robotOn = ease(17.8, 18.6, x) * (1 - ease(54, 57, x));
    if (robotOn > 0) {
      robot.root.visible = true;
      rp.legs.uniforms.uOn.value = robotOn * ease(18, 19.5, x);
      rp.trunk.uniforms.uOn.value = robotOn * ease(21, 22.5, x);
      rp.arms.uniforms.uOn.value = robotOn * ease(24, 25.5, x);
      rp.head.uniforms.uOn.value = robotOn * ease(27, 28.5, x);
      rp.eyes.uniforms.uOn.value = robotOn * ease(30, 30.6, x) * (0.85 + 0.15 * Math.sin(t * 9.0));
      if (x < 30.5) {
        // on the bench, along it, head to the left
        put(robot, 0.3, -0.05, -Math.PI / 2);
        pose(robot, 'lie', 0);
        robot.root.position.y = 0.96;
      } else if (x < 33) {
        const k = ease(30.5, 33, x);
        put(robot, 0.3, mixN(-0.05, 0.45, k), mixN(-Math.PI / 2, 0, k));
        pose(robot, 'rise', 0, k);
        robot.root.position.y = 0.96;
      } else if (x < 35) {
        // off the bench, onto the floor, and turned to whoever is coming round it
        const k = ease(33, 35, x);
        put(robot, mixN(0.3, -0.1, k), mixN(0.45, 1.15, k), mixN(0, Math.PI / 2, k));
        pose(robot, 'sit', 0);
        robot.legL.rotation.x = robot.legR.rotation.x = -1.5 * (1 - k);
        robot.body.position.y = -0.84 * (1 - k);
        robot.root.position.y = 0.96 * (1 - k);
      } else if (x < 38.5) {
        put(robot, -0.1, 1.15, Math.PI / 2);
        pose(robot, x > 35.6 ? 'hug' : 'idle', x);
        robot.root.position.y = 0;
      } else if (x < 41) {
        if (x < 39.8) go(robot, -0.1, 1.15, -1.9, 0.2, lin(38.5, 39.8, x), 'walk', x * 7.0);
        else go(robot, -1.9, 0.2, 0.3, -0.85, lin(39.8, 41, x), 'walk', x * 7.0);
        robot.root.position.y = 0;
      } else {
        put(robot, 0.3, -0.85, 0);
        pose(robot, 'work', x * 1.3);
        robot.root.position.y = 0;
      }
    }
    // the three it makes at the bench, each lying there and then up and away to its place
    const MADE = [[41.5, 2.3, 1.3], [44.0, -2.3, 1.5], [44.9, 2.7, -0.3]];
    let madeOn = 0;
    for (let i = 0; i < 3; i++) {
      const [t0, mx, mz] = MADE[i], f = made[i];
      const k = ease(t0, t0 + 0.6, x) * (1 - ease(54, 57, x));
      if (k <= 0) continue;
      f.root.visible = true;
      madeOn = Math.max(madeOn, k);
      if (x < t0 + 2.2) {
        put(f, 0.3, 0.45, 0);
        pose(f, 'rise', 0, ease(t0 + 0.6, t0 + 2.2, x));
        f.root.position.y = 0.96;
      } else if (x < t0 + 4.4) {
        const w = lin(t0 + 2.2, t0 + 4.4, x);
        go(f, 0.3, 0.45, mx, mz, w, 'walk', x * 6.5);
        f.root.position.y = 0.96 * (1 - ease(t0 + 2.2, t0 + 2.7, x));
      } else {
        put(f, mx, mz, 0);
        pose(f, 'idle', x + i);
        f.root.position.y = 0;
        // (then they change too: taller, thinner, lifting)
        const ev = ease(54, 62, x);
        f.root.scale.set(0.62 * (1 - 0.45 * ev), 0.62 * (1 + 1.1 * ev), 0.62 * (1 - 0.45 * ev));
        f.root.position.y = 1.4 * ev;
      }
    }
    madeMat.uniforms.uOn.value = madeOn;
    madeEyes.uniforms.uOn.value = madeOn;

    // --- 46–54 the crowd fills; 54–65 it changes and goes to points ---
    const crowdOn = ease(46, 47, x) * (1 - ease(60, 65, x));
    if (crowdOn > 0) {
      crowd.visible = true;
      crowdMat.uniforms.uOn.value = crowdOn;
      const ev = ease(54, 62, x);
      for (let i = 0; i < CROWD; i++) {
        const row = Math.floor(i / COLS);
        const born = ease(46 + row * 1.3, 47.2 + row * 1.3, x);
        const lift = ease(56 + (i % 7) * 0.6, 62 + (i % 7) * 0.4, x);
        const gone = ease(60 + (i % 5) * 0.8, 63 + (i % 5) * 0.6, x);
        const sc = born * (1 - gone);
        _p.set(crowdAt[i][0], 1.6 * lift * ev, crowdAt[i][1]);
        _s.set(sc * (1 - 0.5 * ev), sc * (1 + 1.3 * ev), sc * (1 - 0.5 * ev));
        _q.setFromEuler(_e.set(0, 0.35 * Math.sin(i * 1.7) + ev * (i % 3) * 0.6, 0));
        crowd.setMatrixAt(i, _m.compose(_p, _q, _s));
      }
      crowd.instanceMatrix.needsUpdate = true;
    }
    const dustOn = ease(59, 61, x) * out;
    if (dustOn > 0) {
      dust.visible = true;
      dustU.uOn.value = dustOn;
      dustU.uMorph.value = ease(60, 67, x);
    }
    // --- 64–78 the ring frame: the Tenretni ---
    const ringOn = ease(64, 68, x) * (1 - ease(T - 2.2, T - 0.2, x));
    if (ringOn > 0) {
      ringFrame.visible = true;
      greenMat.uniforms.uOn.value = ringOn;
      cells.material.uniforms.uOn.value = ringOn * (0.85 + 0.15 * Math.sin(t * 5.0));
      const grow = ease(64, 70, x);
      ringFrame.scale.setScalar(0.05 + 0.95 * grow);
      ringFrame.rotation.y = (x - 64) * 0.18;
      ringFrame.rotation.x = 0.15 * Math.sin((x - 64) * 0.3);
      for (let i = 0; i < CELLS; i++) {
        const a = (i / CELLS) * Math.PI * 2;
        const lit = ease(66 + i * 0.09, 66.5 + i * 0.09, x);
        _p.set(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0.26);
        _q.setFromEuler(_e.set(0, 0, a));
        cells.setMatrixAt(i, _m.compose(_p, _q, _s.setScalar(lit)));
      }
      cells.instanceMatrix.needsUpdate = true;
    }
  }

  return {
    group,
    place,
    set,
    dispose() {
      for (const x of owned) x.dispose();
      group.removeFromParent();
    },
  };
}
