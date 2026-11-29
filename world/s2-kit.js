// Season 2: what every one of its chapters stands on (GDD 5.7.10;
// plans/season-2-arc.md).
//
// Season 1's chapters each wrote their own place, scene clocks, panel, marks
// and save record by hand (world/futures-city.js is the pattern). Season 2 has
// ten, so the pattern is written once here and each chapter is its words, its
// place and its beats:
//
//   glassKit()          the season's glass (the prototype's shader, world/proto-glass.js,
//                       on its cheap path: no second drawing of the scene): a material,
//                       shards, a crown round a captured star, a figure held in glass
//   strobeField(o)      a battle lit only by a pulsar's sweeping beam (world/proto-strobe.js):
//                       hulls black but for what the beam puts on them, crowns among them
//   createS2Place(ctx, o)   a site for the platform walker (src/capitalWalk.js), in the world
//                       (a dock) or under the pause (a door's): its light, its people, a
//                       queue of lines, scenes with cinema shots (bars, a camera that cuts
//                       between framed shots, E — SKIP), tasks that hold the walker, the
//                       panel and the compass, and walking it as a captain (GDD 5.7.10:
//                       the pilot's model is never changed; while he is taken he is not shown)
//   createS2System(ctx, def)   a chapter as a system (src/systems.js): its stage machine,
//                       its record, its doors, its guests aboard, its debrief and its debug
//
// The rules of 5.7.9 hold: every story beat is a cinematic that can be skipped;
// every timed line is a crewSay line, said by whoever of the captains is
// there; a decision is offered, decided and survived (src/season.js).

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { sun } from '../src/sun.js';
import { cWalk } from '../src/capitalWalk.js';
import { chapterHud } from '../src/chapterHud.js';
import { openDialogue, isDialogueOpen } from '../src/dialogue.js';
import { mulberry32 } from '../src/noise2.js';
import { buildRig, poseRig } from './aliens.js';
import { measureRig, standRig, sitRig } from './rigGround.js';
import { buildCaptain, liveCaptain } from './captainDress.js';
import { createSceneClock } from './sceneClock.js';
import { createCrewFollow } from './crewFollow.js';
import { tint, box, cyl, mergedMesh } from './capital.js';
import { GLASS_VERT, GLASS_FRAG, shardGeo, glowTexture } from './proto-glass.js';
import { HULL_VERT, HULL_FRAG, SHAFT_VERT, SHAFT_FRAG } from './proto-strobe.js';
import { shipClasses } from './warships.js';
import { CAPTAINS } from './chapter-dialogue.js';

export { tint, box, cyl, mergedMesh, mulberry32, buildCaptain, liveCaptain };
export const ZERO = new THREE.Vector3();
export const UP = new THREE.Vector3(0, 1, 0);
export const ease = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const lerp3 = (out, a, b, k) => out.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);

// ---------------------------------------------------------------------------
// The look: glass that holds light
// ---------------------------------------------------------------------------

let _glow = null;
export const glowTex = () => _glow || (_glow = glowTexture());
export function glowSprite(col, size, opacity = 0.9) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: col, map: glowTex(), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(size);
  return s;
}

// One kit per place: the materials share a clock and a star (where the light the
// glass catches comes from, in the world frame; the place moves it each frame).
export function glassKit(o = {}) {
  const time = { value: 0 };
  const star = { value: new THREE.Vector3(0, 400, 0) };
  const starCol = { value: new THREE.Color(o.starCol ?? 0xffdca0).multiplyScalar(C.GLASS_STAR) };
  const shared = {
    uScene: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: time,
    uRefract: { value: C.GLASS_REFRACT }, uDisperse: { value: C.GLASS_DISPERSE }, uAbsorb: { value: C.GLASS_ABSORB },
    uMind: { value: C.GLASS_MIND }, uMindSpeed: { value: C.GLASS_MIND_SPEED }, uRim: { value: C.GLASS_RIM },
    uStarCol: starCol, uStar: star,
  };
  const _inv = new THREE.Matrix4();
  const mats = [];
  const kit = {
    time, star, starCol,
    // keep: how much of its own light and colour it shows; mind: how much colour moves in it
    mat({ seed = 0.3, scale = 1, through = false, keep = 1, mind = 1, fall = 1 } = {}) {
      const m = new THREE.ShaderMaterial({
        uniforms: { ...shared, uMind: { value: C.GLASS_MIND * mind }, uSeed: { value: seed }, uStarFall: { value: fall }, uScale: { value: scale }, uThrough: { value: through ? 1 : 0 }, uKeep: { value: keep }, uCamObj: { value: new THREE.Vector3() } },
        defines: { GLASS_STEPS: 3 }, vertexShader: GLASS_VERT, fragmentShader: GLASS_FRAG,
        transparent: !!through, depthWrite: !through, side: THREE.DoubleSide, fog: false,
      });
      mats.push(m);
      return m;
    },
    // a mesh of this glass: it needs the eye in its own frame, so the colour inside it has depth
    track(mesh) {
      mesh.frustumCulled = false;
      mesh.onBeforeRender = (r, s, cam) => {
        mesh.material.uniforms.uCamObj.value.copy(cam.position).applyMatrix4(_inv.copy(mesh.matrixWorld).invert());
      };
      return mesh;
    },
    shard(len, w, rng, matOpts) {
      return kit.track(new THREE.Mesh(shardGeo(len, w, rng), kit.mat(matOpts)));
    },
    // a crown: shards standing round a captured star, leaning out, turning slowly
    crown({ r = 40, n = 10, len = 34, seed = 1, starCol = 0xffe0a8, beams = true, starR = 3 } = {}) {
      const g = new THREE.Group();
      const rng = mulberry32(0x5eed + seed * 977);
      const turn = new THREE.Group();
      g.add(turn);
      const core = new THREE.Mesh(new THREE.SphereGeometry(starR, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(starCol).multiplyScalar(2.2), fog: false }));
      g.add(core, glowSprite(starCol, starR * 9));
      const beamMat = new THREE.LineBasicMaterial({ color: new THREE.Color(starCol).multiplyScalar(0.7), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const tall = i % 2 === 0;
        const L = len * (tall ? 1 : 0.62) * (0.9 + 0.2 * rng());
        const m = kit.shard(L, L * (0.12 + 0.05 * rng()), rng, { seed: rng(), scale: len / 54 });
        const rad = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        const axis = rad.clone().multiplyScalar(0.3 + 0.12 * rng()).add(UP).normalize();
        m.position.copy(rad).multiplyScalar(r).addScaledVector(UP, tall ? r * 0.12 : -r * 0.1);
        m.quaternion.setFromUnitVectors(UP, axis);
        turn.add(m);
        const foot = m.position.clone().addScaledVector(axis, -L * 0.42);
        pts.push(0, 0, 0, foot.x, foot.y, foot.z);
        const head = m.position.clone().addScaledVector(axis, L * 0.46);
        pts.push(head.x, head.y, head.z, head.x + axis.x * r * 0.9 + rad.x * r * 0.3, head.y + axis.y * r * 0.9, head.z + axis.z * r * 0.9 + rad.z * r * 0.3);
      }
      if (beams) {
        const bg = new THREE.BufferGeometry();
        bg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const lines = new THREE.LineSegments(bg, beamMat);
        lines.frustumCulled = false;
        turn.add(lines);
      }
      g.userData.turn = turn;
      g.userData.core = core;
      return g;
    },
    // someone held in glass: a made figure (world/aliens.js), never the pilot's own model
    encased(seed, city, h = 3.4, rig = null) {
      const g = new THREE.Group();
      const r = rig || measureRig(buildRig(seed, city));
      g.add(r.group);
      standRig(r, 0);
      const rng = mulberry32(seed);
      const m = kit.shard(h * 2.1, h * 0.38, rng, { seed: rng(), scale: 0.12, through: true, keep: 0.45 });
      m.position.y = h * 0.62;
      m.rotation.set(0.04, rng() * 3, -0.05);
      m.renderOrder = 5;
      g.add(m);
      g.userData.rig = r;
      return g;
    },
    tick(t) {
      time.value = t;
    },
    count: () => mats.length,
  };
  return kit;
}

// ---------------------------------------------------------------------------
// The look: a battle lit only by a pulsar's sweeping beam
// ---------------------------------------------------------------------------
//
// Licence, as the prototype's header says: the pulsar is slowed to one sweep
// every few seconds and its beam widened so each flash is a still, and the
// rate is clamped to STROBE_MAX_RATE (photosensitivity). `soft` is never fully dark.

// o: { R (field radius), ships, seed, pulsar: [x, y, z] dir from the field, rate, crowns, glass (a glassKit), soft }
export function strobeField(o) {
  const group = new THREE.Group();
  const R = o.R || 1600;
  const rate = Math.min(o.rate || C.STROBE_RATE, C.STROBE_MAX_RATE);
  const pulsarAt = new THREE.Vector3(...(o.pulsar || [-0.74, 0.3, -0.6])).normalize().multiplyScalar(R * 6);
  const toField = pulsarAt.clone().multiplyScalar(-1).normalize();
  const spinAxis = new THREE.Vector3(0.15, 1, 0.1).projectOnPlane(toField).normalize();
  const sweepDir = new THREE.Vector3().crossVectors(spinAxis, toField).normalize();
  const U = {
    uPulsar: { value: pulsarAt.clone() }, uBeam: { value: toField.clone() }, uWidth: { value: o.soft ? C.STROBE_SOFT_WIDTH : C.STROBE_WIDTH },
    uPeak: { value: o.soft ? C.STROBE_SOFT_PEAK : C.STROBE_PEAK }, uFloor: { value: o.soft ? C.STROBE_SOFT_FLOOR : 0.012 },
  };
  const pulsar = glowSprite(new THREE.Color(0.75, 0.86, 1.0), R * 0.5);
  pulsar.position.copy(pulsarAt);
  group.add(pulsar);
  const shaftK = { value: C.STROBE_SHAFT * 1.4 };
  const shaft = new THREE.Mesh(new THREE.IcosahedronGeometry(1000, 2), new THREE.ShaderMaterial({
    uniforms: { uPulsar: U.uPulsar, uBeam: U.uBeam, uWidth: U.uWidth, uK: shaftK, uReach: { value: R * 6 } },
    vertexShader: SHAFT_VERT, fragmentShader: SHAFT_FRAG, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, side: THREE.BackSide, fog: false,
  }));
  shaft.frustumCulled = false;
  shaft.renderOrder = 20;
  group.add(shaft);

  // the hulls: the game's own classes, instanced, black but for the beam
  const classes = shipClasses();
  const kinds = [];
  for (const f of Object.keys(classes)) for (const k of ['warship', 'freighter']) kinds.push({ cls: classes[f][k], side: 0 });
  const nShips = o.ships || 40;
  const per = Math.ceil(nShips / kinds.length);
  const hullMat = () => new THREE.ShaderMaterial({ uniforms: { ...U, uOwn: { value: 0 } }, vertexShader: HULL_VERT, fragmentShader: HULL_FRAG, vertexColors: true, fog: false });
  for (const k of kinds) {
    k.lit = new THREE.InstancedMesh(k.cls.lit, hullMat(), per);
    k.lit.frustumCulled = false;
    group.add(k.lit);
  }
  const rng = mulberry32(o.seed || 0x57a0e);
  const ships = [];
  for (let i = 0, n = 0; i < per; i++) for (const k of kinds) {
    if (n++ >= nShips) break;
    const s = { kind: k, slot: i, pos: new THREE.Vector3((rng() - 0.5) * R * 1.6, (rng() - 0.5) * R * 0.4, (rng() - 0.2) * R), head: new THREE.Vector3(rng() - 0.5, (rng() - 0.5) * 0.1, -0.6 - rng()).normalize(), speed: C.STROBE_SHIP_SPEED * (0.3 + 0.5 * rng()), alive: true };
    ships.push(s);
  }
  // the enemy: crowns of glass among them, held still in the dark, coloured inside
  const crowns = [];
  if (o.glass && o.crowns) {
    for (let i = 0; i < o.crowns; i++) {
      const c = o.glass.crown({ r: 24 + rng() * 14, n: 8, len: 22, seed: i + 3, beams: false, starR: 2.4 });
      c.position.set((rng() - 0.5) * R * 1.4, (rng() - 0.35) * R * 0.35, -R * (0.35 + rng() * 0.75));
      c.rotation.set((rng() - 0.5) * 0.6, rng() * 3, (rng() - 0.5) * 0.6);
      group.add(c);
      crowns.push({ g: c, alive: true, marked: false, spin: (rng() - 0.5) * 0.3, broke: -1 });
    }
  }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _z = new THREE.Vector3(0, 0, 1);
  const NONE = new THREE.Matrix4().makeScale(0, 0, 0);
  function place() {
    for (const k of kinds) for (let i = 0; i < per; i++) k.lit.setMatrixAt(i, NONE);
    for (const s of ships) {
      if (!s.alive) continue;
      _q.setFromUnitVectors(_z, s.head);
      s.kind.lit.setMatrixAt(s.slot, _m.compose(s.pos, _q, _s));
    }
    for (const k of kinds) k.lit.instanceMatrix.needsUpdate = true;
  }
  let ph = 0, sweeps = 0, lit = 0, wasLit = false;
  const api = {
    group, U, crowns, ships,
    sweeps: () => sweeps,
    lit: () => lit, // 0..1: how lit the field is just now
    // between one sweep and the next, in the dark: what has changed
    onSweep: null,
    loss: o.loss ?? 0.05,
    update(dt, t) {
      ph += rate * dt;
      const a = Math.sin(ph * Math.PI * 2) * 1.1; // the beam swings across the field and back round
      const b = Math.cos(ph * Math.PI * 2);
      // (it crosses the field once a turn: the rest of the turn it is pointed away)
      U.uBeam.value.copy(toField).multiplyScalar(b).addScaledVector(sweepDir, a).normalize();
      const ang = U.uBeam.value.angleTo(toField);
      lit = Math.exp(-(ang * ang) / (U.uWidth.value * U.uWidth.value * 4));
      const on = lit > 0.3;
      if (wasLit && !on) {
        sweeps++;
        for (const s of ships) if (s.alive && rng() < api.loss) s.alive = false;
        if (api.onSweep) api.onSweep(sweeps);
      }
      wasLit = on;
      // (the shaders work in the world frame: where the pulsar is, from wherever the field has been put)
      group.updateWorldMatrix(true, false);
      U.uPulsar.value.copy(pulsarAt).applyMatrix4(group.matrixWorld);
      for (const s of ships) if (s.alive) s.pos.addScaledVector(s.head, s.speed * dt);
      for (const c of crowns) {
        c.g.userData.turn.rotation.y += c.spin * dt;
        if (c.broke >= 0) {
          c.broke += dt;
          c.g.scale.setScalar(Math.max(0.001, 1 - c.broke * 0.8));
          c.g.userData.turn.children.forEach((m, i) => {
            m.position.multiplyScalar(1 + dt * (0.6 + (i % 3) * 0.2));
          });
          if (c.broke > 1.4) c.g.visible = false;
        }
      }
      place();
      void t;
    },
    // a crown in the field broken (the light ship's guns found it)
    breakCrown(i) {
      const c = crowns[i];
      if (!c || !c.alive) return false;
      c.alive = false;
      c.broke = 0;
      return true;
    },
    pulsarAt,
  };
  place();
  return api;
}

// ---------------------------------------------------------------------------
// The sky of a place under the pause
// ---------------------------------------------------------------------------

export function skyDome(top, low, r = 2600) {
  const g = new THREE.SphereGeometry(r, 24, 14);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const a = new THREE.Color(top), b = new THREE.Color(low), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const k = Math.pow(Math.min(1, Math.max(0, p.getY(i) / r)), 0.55);
    c.copy(b).lerp(a, k);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.frustumCulled = false;
  m.renderOrder = -10;
  return m;
}
// stars; `hole`: [x, y, z] dir and an angle, a patch where there are none (the dark the wormhole shows, Ch 10)
export function starSky(r = 2400, n = 1800, seed = 0x51a2, o = {}) {
  const rng = mulberry32(seed);
  const pos = [], col = [];
  const hole = o.hole ? new THREE.Vector3(...o.hole).normalize() : null;
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(rng() * 2 - 1, rng() * 2 - 1, rng() * 2 - 1);
    if (v.lengthSq() > 1 || v.lengthSq() < 0.01) continue;
    v.normalize();
    if (o.upper && v.y < -0.1) continue;
    if (hole && v.angleTo(hole) < (o.holeA || 0.3)) continue;
    pos.push(v.x * r, v.y * r, v.z * r);
    c.setHSL(0.58 + rng() * 0.1, 0.3, 0.55 + rng() * 0.4);
    col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: o.size || 2.2, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false }));
  p.frustumCulled = false;
  return p;
}

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export function figure(seed, city, k = 1) {
  const r = measureRig(buildRig(seed, city));
  r.group.scale.setScalar(k);
  return r;
}
export function captainRig(id) {
  const r = buildCaptain(id);
  standRig(r, 0);
  return r;
}
// a figure of the place: posed each frame, turning to the walker when near
export function person(rig, x, z, yaw = 0, o = {}) {
  rig.group.position.set(x, o.y || 0, z);
  rig.group.rotation.y = yaw;
  const p = { rig, x, z, yaw, mode: o.mode || 'idle', sit: !!o.sit, captain: !!o.captain, turn: o.turn !== false, talking: false, y: o.y || 0 };
  p.tick = (d, t, walker) => {
    const g = rig.group.position;
    if (p.turn && walker && Math.hypot(walker.x - g.x, walker.z - g.z) < 6) {
      const want = Math.atan2(walker.x - g.x, walker.z - g.z);
      let dy = want - rig.group.rotation.y;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      rig.group.rotation.y += dy * Math.min(1, d * 4);
    }
    poseRig(rig, d, t, p.mode, p.mode === 'walk' ? 0.4 : 0);
    if (p.sit) sitRig(rig, p.y);
    else standRig(rig, p.y);
    if (p.captain) liveCaptain(rig, d, t, p.talking, 0);
  };
  return p;
}

// ---------------------------------------------------------------------------
// Light, borrowed and given back
// ---------------------------------------------------------------------------

export function captureLight(scene) {
  return {
    fog: scene.fog, lightPos: sun.light.position.clone(), lightColor: sun.light.color.clone(), lightI: sun.light.intensity,
    ambColor: sun.ambient.color.clone(), ambI: sun.ambient.intensity,
  };
}
export function restoreLight(scene, prev) {
  if (!prev) return;
  scene.fog = prev.fog;
  sun.light.position.copy(prev.lightPos);
  sun.light.color.copy(prev.lightColor);
  sun.light.intensity = prev.lightI;
  sun.ambient.color.copy(prev.ambColor);
  sun.ambient.intensity = prev.ambI;
}
// L: { fog: [hex, density] | null, dir: [x, y, z], col: hex, i, amb: hex, ambI }
export function applyLight(scene, L, inWorld) {
  if (!inWorld) scene.fog = L.fog ? new THREE.FogExp2(L.fog[0], L.fog[1]) : null;
  if (!inWorld && L.dir) sun.light.position.set(...L.dir).normalize();
  if (L.col != null) sun.light.color.set(L.col);
  if (L.i != null) sun.light.intensity = L.i;
  if (L.amb != null) sun.ambient.color.set(L.amb);
  if (L.ambI != null) sun.ambient.intensity = L.ambI;
}

// ---------------------------------------------------------------------------
// The captains: who is here to say a line, and who leads when the pilot cannot
// ---------------------------------------------------------------------------

// the captains on the ship (alive, and not left somewhere by a chapter)
export const shipCrew = (ctx) => ctx.chapter.crew().filter((c) => !ctx.voyage.away(c.id));
// the first of `order` who is here: the role moves along (plans/season-2-arc.md, "A captain was lost")
export function lead(ctx, order = ['lux', 'vask', 'marrow']) {
  const crew = shipCrew(ctx);
  for (const id of order) if (crew.some((c) => c.id === id)) return id;
  return null;
}
export const shortOf = (id) => CAPTAINS.find((c) => c.id === id)?.short || '';
export const captainOf = (id) => CAPTAINS.find((c) => c.id === id) || null;
// crewSay (world/sceneClock.js) over the ship's crew as it is in Season 2
export function sayLine(ctx, line, sec = 7) {
  if (!line) return null;
  if (typeof line === 'string') {
    chapterHud.say(line, sec);
    return null;
  }
  const crew = shipCrew(ctx);
  if (line.by == null) {
    if (line.text) chapterHud.say(line.text, sec);
    return null;
  }
  const who = crew.find((c) => c.id === line.by) || (line.only ? null : crew[0]);
  if (who) {
    const text = who.id !== line.by && line.other && line.other[who.id] ? line.other[who.id] : line.text;
    chapterHud.say(`${who.short} — ${text}`, sec);
    return who.id;
  }
  if (line.solo) chapterHud.say(line.solo, sec);
  return null;
}
// a debrief's lines, [captain id, text], given to whoever is here
export function debriefLines(ctx, rows) {
  const crew = shipCrew(ctx);
  return rows.filter(Boolean).map(([id, text]) => [crew.some((c) => c.id === id) ? id : crew[0]?.id || id, text]);
}

// ---------------------------------------------------------------------------
// A place
// ---------------------------------------------------------------------------
//
// o: {
//   paused       true: walked under the pause (a door's place); false: a dock, in the world
//   build(group, P) -> { floorYAt(x, z), colliders, spawn: [x, z, yaw], pad: [x, z, r],
//                        exit: [x, z], places, star: [x, y, z] (local, the light the glass catches) }
//   light        applyLight's L
//   words        { leaveHint, skip }
//   crew         captains who came along follow on foot (a dock's place)
//   avatar(P)    a captain id: the place is walked as that captain, the pilot not shown
//   enter(P), leave(P), tick(P, d, t) (free: nothing being shown), update(P, d, t) (every frame)
//   npcs(P) -> [{ x, z, h, talk() }], consoles(P) -> [{ x, z, r, prompt, off(), use() }]
//   choice(P, tag) -> payload | null, mark(P) -> { x, z, label } | null, panel(P) -> text | null
// }
export function createS2Place(ctx, o) {
  const group = new THREE.Group();
  const glass = glassKit({ starCol: o.starCol });
  let inside = false, prev = null, walker = null, walkerLive = null;
  let scene = null; // { spec, clock }
  const queue = []; // scenes waiting for nothing else to be showing
  const later = []; // lines waiting for the same
  let task = null; // something that holds the walker: { prompt, act(), tick(d, t), camera(pos, target), done }
  let panelText = null;
  let avatarRig = null, avatarId = null, avatarPrev = null;
  const _p = new THREE.Vector3(), _l = new THREE.Vector3(), _p2 = new THREE.Vector3(), _l2 = new THREE.Vector3(), _w = new THREE.Vector3();
  const P = {
    ctx, group, glass,
    get walker() { return walker; },
    get live() { return walkerLive; },
    get inside() { return inside; },
    get scene() { return scene; },
    get task() { return task; },
    crew: () => shipCrew(ctx),
    lead: (order) => lead(ctx, order),
    // a scene now (or as soon as nothing is being said). spec: { id, T, lines: [[sec, line]],
    //   shots: [{ at, p, l, p2?, l2?, fov? }] (place-local; each runs to the next: a cut), pose(u), onEnd(), stops, onStop(i) }
    play(spec) {
      if (scene && scene.spec.id === spec.id) return;
      if (queue.some((s) => s.id === spec.id)) return;
      queue.push(spec);
    },
    playing: (id) => !!scene && (!id || scene.spec.id === id),
    queued: (id) => queue.some((s) => s.id === id),
    skip: () => (scene ? scene.clock.skip() : false),
    release: () => scene && scene.clock.release(),
    say: (line, sec) => sayLine(ctx, line, sec),
    later(line) {
      later.push(line);
    },
    talk: (speaker, lines, offer) => ({ speaker, lines, cine: true, ...(offer ? { offer } : {}) }),
    choice: (prompt, options) => ({ kind: 'choice', prompt, options: options.map(([label, tag]) => ({ label, outcomeTag: tag })) }),
    // a dialogue opened by the place itself (a forecast, a transmission, a question): a choice in it is the place's
    open(payload, onClose) {
      openDialogue(payload, {
        onOffer: (offer) => (offer.kind === 'choice' ? site.onChoice(offer.outcomeTag) ?? null : null),
        onClose: onClose || (() => {}),
      });
    },
    // nothing is being shown or said: the next beat may begin
    free: () => !scene && !queue.length && !task && !isDialogueOpen() && chapterHud.state().line == null && !later.length,
    quiet: () => !scene && !isDialogueOpen(),
    hold(t) {
      task = t;
    },
    unhold() {
      task = null;
    },
    portal(key) {
      site.portal = key;
    },
    near: (x, z, r) => !!walker && Math.hypot(walker.x - x, walker.z - z) < r,
    // the walker's view, in place-local coordinates (for something looked at)
    viewDir(out) {
      ctx.camera.getWorldDirection(out);
      const q = group.getWorldQuaternion(new THREE.Quaternion()).invert();
      return out.applyQuaternion(q);
    },
    camPos(out) {
      return group.worldToLocal(out.copy(ctx.camera.position));
    },
    card(title, word = '', note = '') {
      chapterHud.card(title, word, note);
    },
    white: (v) => chapterHud.white(v),
    flags: {},
  };

  const built = o.build(group, P);
  const floorYAt = built.floorYAt || (() => 0);
  const npcList = [];
  const consoleList = [];
  const crew = o.crew ? createCrewFollow({ group, floorY: floorYAt, talk: (c) => ({ speaker: { name: c.name, species: c.species, cityId: o.where || '' }, lines: (o.crewTalk && o.crewTalk(P, c.id)) || ['…'], cine: true }) }) : null;

  function beginNext() {
    const spec = queue.shift();
    const clock = createSceneClock({
      T: spec.T, lines: spec.lines || [], stops: spec.stops,
      say: (l) => sayLine(ctx, l, spec.lineSec || 6),
      pose: (u) => spec.pose && spec.pose(u),
      onStop: (i) => spec.onStop && spec.onStop(i),
      onEnd() {
        const was = scene;
        scene = null;
        if (!queue.length) chapterHud.cine(false);
        if (was && was.spec.onEnd) was.spec.onEnd();
      },
    });
    scene = { spec, clock };
    chapterHud.panel((panelText = null));
    chapterHud.cine(true);
    clock.begin();
  }
  function shotOf(spec, u) {
    const shots = spec.shots;
    if (!shots || !shots.length) return null;
    let i = 0;
    while (i + 1 < shots.length && u >= shots[i + 1].at) i++;
    const s = shots[i];
    const end = i + 1 < shots.length ? shots[i + 1].at : spec.T;
    const k = ease(s.at, end, u);
    const pf = typeof s.p === 'function' ? s.p(u) : s.p;
    const lf = typeof s.l === 'function' ? s.l(u) : s.l;
    _p.set(...pf);
    _l.set(...lf);
    if (s.p2) _p.lerp(_p2.set(...s.p2), k);
    if (s.l2) _l.lerp(_l2.set(...s.l2), k);
    return true;
  }

  const site = {
    group,
    planet: { group: { position: ZERO }, sunDir: ctx.sunDir },
    noShip: !!o.paused,
    exit: built.exit ? { x: built.exit[0], z: built.exit[1] } : undefined,
    leaveHint: o.words?.leaveHint || '',
    surfaces: [],
    colliders: built.colliders || [],
    floorYAt,
    snap: 1.2,
    pad: built.pad ? new THREE.Vector3(built.pad[0], floorYAt(built.pad[0], built.pad[1]) + 0.14, built.pad[1]) : new THREE.Vector3(),
    padR: built.pad ? built.pad[2] : 0,
    spawn: new THREE.Vector3(built.spawn[0], floorYAt(built.spawn[0], built.spawn[1]), built.spawn[1]),
    spawnYaw: built.spawn[2] ?? Math.PI,
    npcs: npcList,
    consoles: consoleList,
    portal: null,
    get hidePilot() { return !!avatarId; },
    onChoice: (tag) => (o.choice ? o.choice(P, tag) : null),
    mark() {
      if (scene || task) return null;
      return o.mark ? o.mark(P) : null;
    },
    held: () => !!scene || !!task,
    act() {
      if (scene) return void scene.clock.skip();
      if (task && task.act) return task.act();
      return undefined;
    },
    heldPrompt: () => (scene ? (scene.clock.stopped() >= 0 ? '' : o.words?.skip || 'E — SKIP') : task ? task.prompt || '' : ''),
    camera(pos, target) {
      if (scene) {
        const u = Math.max(0, scene.clock.u() < 0 ? scene.spec.T : scene.clock.u());
        if (scene.spec.camera) return scene.spec.camera(u, pos, target) !== false;
        if (!shotOf(scene.spec, u)) return false;
        pos.copy(_p);
        target.copy(_l);
        return true;
      }
      if (task && task.camera) return task.camera(pos, target) !== false;
      return false;
    },
    setWalker(p, live) {
      walker = p || null;
      walkerLive = p ? live || null : null;
    },
    onEnter() {
      if (inside) return;
      inside = true;
      site.portal = null;
      if (o.paused) {
        group.visible = true;
        if (ctx.voyage.hideFleet) ctx.voyage.hideFleet();
      }
      prev = captureLight(ctx.scene);
      if (o.light) applyLight(ctx.scene, o.light, !o.paused);
      scene = null;
      queue.length = 0;
      later.length = 0;
      task = null;
      panelText = null;
      npcList.length = 0;
      consoleList.length = 0;
      npcList.push(...(o.npcs ? o.npcs(P) : []));
      consoleList.push(...(o.consoles ? o.consoles(P) : []));
      if (crew) {
        crew.set(o.crewOff ? [] : ctx.voyage.crew());
        npcList.push(...crew.npcs);
      }
      avatarId = o.avatar ? o.avatar(P) : null;
      if (avatarId) {
        if (!avatarRig || avatarRig.id !== avatarId) {
          if (avatarRig) group.remove(avatarRig.group);
          avatarRig = captainRig(avatarId);
          avatarRig.id = avatarId;
          group.add(avatarRig.group);
        }
        avatarRig.group.visible = true;
      } else if (avatarRig) avatarRig.group.visible = false;
      avatarPrev = null;
      if (o.enter) o.enter(P);
    },
    onLeave() {
      if (!inside) return;
      inside = false;
      if (scene) scene.clock.stop();
      scene = null;
      queue.length = 0;
      later.length = 0;
      task = null;
      if (crew) crew.set([]);
      if (o.leave) o.leave(P);
      if (o.paused) group.visible = false;
      chapterHud.clear();
      chapterHud.panel(null);
      chapterHud.clocks(null);
      panelText = null;
      restoreLight(ctx.scene, prev);
      prev = null;
      avatarId = null;
      if (avatarRig) avatarRig.group.visible = false;
    },
    inside: () => inside,
    // every frame the place is mounted (a dock's) or walked (a door's)
    update(dt, t) {
      if (o.paused && !inside) return;
      const d = Math.min(dt, 0.1);
      glass.tick(t);
      if (built.star) glass.star.value.copy(group.localToWorld(_w.set(...built.star)));
      if (o.update) o.update(P, d, t);
    },
    tick(dt, t) {
      chapterHud.tick(dt);
      const d = Math.min(dt, 0.1);
      if (o.paused) site.update(dt, t);
      // the captain this place is walked as, where the walker is
      if (avatarRig && avatarId && walker) {
        const g = avatarRig.group.position;
        const moved = avatarPrev ? Math.hypot(walker.x - avatarPrev.x, walker.z - avatarPrev.z) / Math.max(d, 1e-3) : 0;
        g.set(walker.x, walker.y || 0, walker.z);
        avatarPrev = (avatarPrev || new THREE.Vector3()).copy(walker);
        if (walkerLive && Number.isFinite(walkerLive.facingYaw)) avatarRig.group.rotation.y = walkerLive.facingYaw;
        poseRig(avatarRig, d, t, moved > 0.6 ? 'walk' : 'idle', Math.min(1, moved / 6));
        standRig(avatarRig, walker.y || 0);
        liveCaptain(avatarRig, d, t, false, 0);
      }
      if (scene) {
        scene.clock.tick(d);
        if (o.tickScene) o.tickScene(P, d, t);
        return;
      }
      if (task) {
        if (task.tick) task.tick(d, t);
        if (task && task.done) task = null;
        if (task) return;
      }
      // (a scene takes the screen at once: its own lines replace whatever was being said)
      if (queue.length && !isDialogueOpen()) {
        chapterHud.say(null);
        beginNext();
        return;
      }
      if (later.length && !isDialogueOpen() && chapterHud.state().line == null) {
        const l = later.shift();
        sayLine(ctx, l, (l && l.sec) || 7);
      }
      if (crew && walker) crew.tick(dt, t, walkerLive);
      if (walker && o.tick) o.tick(P, d, t);
      const text = o.panel ? o.panel(P) : null;
      if (text !== panelText) chapterHud.panel((panelText = text));
    },
    places: built.places || {},
    info: () => ({
      inside, scene: scene ? { id: scene.spec.id, u: +scene.clock.u().toFixed(2) } : null, queued: queue.map((s) => s.id), task: task ? task.id || true : null,
      panel: panelText, avatar: avatarId, crew: crew ? crew.state() : null, ...(o.info ? o.info(P) : {}),
    }),
    P,
  };
  if (o.paused) {
    group.visible = false;
    ctx.scene.add(group);
  }
  return site;
}

// ---------------------------------------------------------------------------
// A chapter, as a system
// ---------------------------------------------------------------------------
//
// def: {
//   id, stages: [...] (append-only; the first is 'arrived'), unsaved: { stage: written as },
//   key: the decision's season fact (or null),
//   docks(S) -> [{ id, label, pos, site, radius, hover, approach, welcome, dockLabel, color }],
//   places: { name: (S) -> site }   doors `<id>:<name>`, built the first time
//   aboard(S, room) -> a guest for 'bridge' | 'deck' | 'archive', or null
//   talk(S, captainId) -> lines | null, debrief(S) -> { title, lines, ... } | null (once `done`)
//   forecast: fixed event id shown as the chapter is first stepped into (by a place's own beat)
//   go(S, stage, opt)   dev: make the season's record agree with a stage jumped to
// }
export function createS2System(ctx, def) {
  const { season, fixed } = ctx;
  let stage = def.stages[0];
  const at = (s) => def.stages.indexOf(s);
  const extra = {}; // scalars a chapter keeps in its own record
  const S = {
    ctx, season, fixed, def,
    stage: () => stage,
    at,
    reached: (s) => at(stage) >= at(s),
    before: (s) => at(stage) < at(s),
    advance(to) {
      if (at(to) <= at(stage)) return false;
      stage = to;
      ctx.save();
      return true;
    },
    get: (k) => (k in extra ? extra[k] : null),
    set(k, v) {
      if (extra[k] === v) return;
      if (v == null) delete extra[k];
      else extra[k] = v;
      ctx.save();
    },
    lead: (order) => lead(ctx, order),
    crew: () => shipCrew(ctx),
    // a decision: offered, decided, and (nothing here can kill) survived in the same step
    decide(key, option, back) {
      season.offer(key, back || `${def.id}:back`, { stage });
      season.decide(key, option);
      season.survive(key);
      return true;
    },
    built: {},
  };
  const built = S.built;
  let broken = {};
  function place(name) {
    if (built[name]) return built[name];
    if (broken[name] || !def.places || !def.places[name]) return null;
    try {
      built[name] = def.places[name](S);
    } catch (err) {
      broken[name] = true;
      console.warn(`[voyage] ${def.id}: the place ${name} could not be built`, err);
      return null;
    }
    return built[name];
  }
  S.place = place;
  const docks = def.docks ? def.docks(S) : [];
  const inst = {
    docks,
    planets: def.planets ? def.planets(S) : [],
    hop(key) {
      const m = new RegExp(`^${def.id}:(.+)$`).exec(key || '');
      if (!m) return null;
      const name = m[1];
      // a dock's own place, stood back in (a door back to it from a place of the chapter's)
      const dock = docks.find((d) => d.id === name);
      if (dock) {
        ctx.voyage.place();
        return { site: dock.site, spawn: dock.site.spawn, yaw: dock.site.spawnYaw, out: true };
      }
      const s = place(name);
      if (!s) return null;
      return { site: s, spawn: s.spawn, yaw: s.spawnYaw, look: 'dive' };
    },
    door() {
      for (const s of [...docks.map((d) => d.site), ...Object.values(built)]) {
        if (!s || !s.inside() || !s.portal) continue;
        const to = s.portal;
        s.portal = null;
        return to;
      }
      return null;
    },
    update(dt, t, cam) {
      if (def.update) def.update(S, dt, t, cam);
    },
    aboard: (room) => (def.aboard ? def.aboard(S, room) : null),
    talk: (captainId) => (def.talk ? def.talk(S, captainId) : null),
    debrief() {
      if (stage !== 'done' || !def.debrief) return null;
      const d = def.debrief(S);
      return d ? { ...d, lines: debriefLines(ctx, d.lines) } : null;
    },
    serialize() {
      if (stage === def.stages[0] && !Object.keys(extra).length) return undefined;
      const st = def.unsaved && def.unsaved[stage] ? def.unsaved[stage] : stage;
      return Object.keys(extra).length ? { stage: st, ...extra } : { stage: st };
    },
    restore(raw) {
      if (!raw || typeof raw !== 'object') return;
      if (def.stages.includes(raw.stage)) stage = raw.stage;
      for (const k of Object.keys(raw)) if (k !== 'stage' && (typeof raw[k] === 'string' || typeof raw[k] === 'number' || typeof raw[k] === 'boolean')) extra[k] = raw[k];
      // (a decision not lived through is unmade: back at the asking, 5.7.9)
      const cp = season.pending();
      if (def.key && cp && cp.key === def.key) season.die();
      if (def.fix) def.fix(S);
    },
    state: () => ({
      stage, ...extra, decision: def.key ? season.get(def.key) : null, pending: season.pending(),
      places: Object.fromEntries([...docks.map((d) => [d.id, d.site.places]), ...Object.entries(built).map(([k, s]) => [k, s.places])]),
      info: Object.fromEntries([...docks.map((d) => [d.id, d.site.info()]), ...Object.entries(built).map(([k, s]) => [k, s.info()])]),
      ...(def.state ? def.state(S) : {}),
    }),
    // --- dev (through __debug.tenretni.voyage().instance(id)) ---
    go(s, opt) {
      if (!def.stages.includes(s)) return false;
      if (def.go) def.go(S, s, opt);
      if (s !== 'done') season.set(`debrief.${def.id}`, null);
      stage = s;
      ctx.save();
      return true;
    },
    skip() {
      for (const site of [...docks.map((d) => d.site), ...Object.values(built)]) if (site && site.inside() && site.P.skip()) return true;
      return false;
    },
    // the place being walked's own handles
    dbg(name, ...args) {
      const fn = def.dbg && def.dbg[name];
      return fn ? fn(S, ...args) : undefined;
    },
    place,
    S,
  };
  return inst;
}

// A guest on one of the light ship's rooms (src/voyage.js `aboard(room)`):
// consoles a chapter puts there, and on the bridge, the captain it is walked as.
// o: { active(), avatar?(), locked?(), consoles(site) -> [...], enter(site), tick(dt, t, walker), held(), act(), camera(pos, target), heldPrompt() }
export function guest(o) {
  let site = null, cons = [];
  return {
    active: o.active,
    avatar: o.avatar,
    locked: o.locked,
    consoles: () => cons,
    enter(s) {
      site = s;
      cons = o.consoles ? o.consoles(s) : [];
      if (o.enter) o.enter(s);
    },
    leave() {
      if (o.leave) o.leave(site);
      site = null;
      cons = [];
    },
    tick(dt, t, walker) {
      if (site && o.tick) o.tick(site, dt, t, walker);
    },
    held: () => !!(o.held && o.held()),
    act: () => (o.act ? o.act() : undefined),
    camera: (pos, target) => (o.camera ? o.camera(pos, target) : false),
    heldPrompt: () => (o.heldPrompt ? o.heldPrompt() : 'E — SKIP'),
    dinner: o.dinner,
    site: () => site,
  };
}

// The pad, ringed with lights, that a dock's place is landed on
export function padRing(lit, glow, x, z, r, y = 0, col = 0xfff0c8) {
  lit.push(tint(cyl(r, r, 0.14, x, y + 0.07, z, 32), 0x3a3a44));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    glow.push(tint(box(0.7, 0.12, 0.7, x + Math.cos(a) * (r - 0.7), y + 0.16, z + Math.sin(a) * (r - 0.7)), col, 1.4));
  }
}
export const litMat = (em = 0x101014) => new THREE.MeshLambertMaterial({ vertexColors: true, emissive: em });
export const glowMat = () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });

// The screen cut to black (chapterHud.white is white): 0..1, over everything but the words
let _black = null;
export function blackout(v) {
  if (!_black) {
    if (v <= 0) return;
    _black = document.createElement('div');
    _black.id = 's2Black';
    _black.style.cssText = 'position:fixed;inset:0;background:#000;pointer-events:none;z-index:59;opacity:0;transition:opacity 0.15s';
    document.body.appendChild(_black);
  }
  _black.style.opacity = v <= 0.004 ? '0' : v.toFixed(3);
}

// A scene played on one of the light ship's rooms by a guest (the bridge has no
// scene clock of its own for a chapter): the clock, the camera, and the bars.
// spec: { id, T, lines, shots | camera(u, pos, target), pose(u), onEnd() }
export function guestScenes(ctx) {
  let cur = null;
  const _p = new THREE.Vector3(), _l = new THREE.Vector3(), _p2 = new THREE.Vector3(), _l2 = new THREE.Vector3();
  return {
    play(spec) {
      if (cur) cur.clock.stop();
      const clock = createSceneClock({
        T: spec.T, lines: spec.lines || [], say: (l) => sayLine(ctx, l, 6), pose: (u) => spec.pose && spec.pose(u),
        onEnd() {
          const was = cur;
          cur = null;
          chapterHud.cine(false);
          if (was && was.spec.onEnd) was.spec.onEnd();
        },
      });
      cur = { spec, clock };
      chapterHud.cine(true);
      clock.begin();
    },
    tick(d) {
      if (cur) cur.clock.tick(d);
    },
    on: () => !!cur,
    id: () => (cur ? cur.spec.id : null),
    u: () => (cur ? cur.clock.u() : -1),
    skip: () => (cur ? cur.clock.skip() : false),
    stop() {
      if (cur) cur.clock.stop();
      cur = null;
      chapterHud.cine(false);
    },
    camera(pos, target) {
      if (!cur) return false;
      const u = Math.max(0, cur.clock.u());
      if (cur.spec.camera) return cur.spec.camera(u, pos, target) !== false;
      const shots = cur.spec.shots;
      if (!shots) return false;
      let i = 0;
      while (i + 1 < shots.length && u >= shots[i + 1].at) i++;
      const s = shots[i], end = i + 1 < shots.length ? shots[i + 1].at : cur.spec.T, k = ease(s.at, end, u);
      _p.set(...s.p);
      _l.set(...s.l);
      if (s.p2) _p.lerp(_p2.set(...s.p2), k);
      if (s.l2) _l.lerp(_l2.set(...s.l2), k);
      pos.copy(_p);
      target.copy(_l);
      return true;
    },
  };
}

// The light ship's prow, in battle (Ch 2, Ch 8): a deck at the bow with a rail,
// the field ahead lit only by the pulsar, and the forward cells. Crowns in the
// field can be fired on only when a sweep has lit them: look at one while the
// beam is on it, and E.
// o: { ships, crowns, seed, R }
export function prowSet(P, group, o = {}) {
  const lit = [], glw = [];
  lit.push(tint(cyl(9, 11, 1.2, 0, -0.6, 0, 40), 0x1a2230));
  lit.push(tint(box(4, 0.6, 14, 0, -0.3, 8), 0x1a2230));
  for (let i = 0; i < 28; i++) {
    const a = Math.PI + (i / 27 - 0.5) * Math.PI * 1.3;
    lit.push(tint(cyl(0.06, 0.06, 1.1, Math.sin(a) * 8.6, 0.55, Math.cos(a) * 8.6, 5), 0x6a7a8a));
  }
  lit.push(tint(new THREE.TorusGeometry(8.6, 0.07, 4, 64, Math.PI * 1.3).rotateX(Math.PI / 2).rotateY(Math.PI * 0.85).translate(0, 1.1, 0), 0x8a9aaa));
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    glw.push(tint(box(0.3, 0.06, 0.3, Math.sin(a) * 9.4, 0.04, Math.cos(a) * 9.4), 0x6fe3ff, 1.4));
  }
  // the forward cells, either side
  for (const s of [-1, 1]) lit.push(tint(cyl(0.9, 1.3, 3.2, s * 6.4, 1.6, -3.4, 12), 0x2a3646));
  group.add(mergedMesh(lit, litMat(0x0a0e14)), mergedMesh(glw, glowMat()));
  group.add(starSky(2400, 1600, o.seed || 0x7a0));
  const field = strobeField({ R: o.R || 1400, ships: o.ships || 40, crowns: o.crowns || 9, glass: P.glass, seed: o.seed || 0x5a1, pulsar: o.pulsar || [-0.8, 0.25, -0.5], loss: o.loss });
  field.group.position.set(0, -60, -900);
  group.add(field.group);
  // the shot: a line of light from the cell to what it hit, fading
  const shotGeo = new THREE.BufferGeometry();
  shotGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
  const shot = new THREE.Line(shotGeo, new THREE.LineBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  shot.frustumCulled = false;
  group.add(shot);
  const _d = new THREE.Vector3(), _c = new THREE.Vector3(), _e = new THREE.Vector3(), _w = new THREE.Vector3();
  let shotT = 0, side = 1;
  const api = {
    field,
    // the crown looked at just now, if the beam has it lit: its index, or -1
    aimed() {
      if (field.lit() < 0.32) return -1;
      P.viewDir(_d);
      P.camPos(_e);
      let best = -1, ba = 0.09;
      field.crowns.forEach((c, i) => {
        if (!c.alive) return;
        group.worldToLocal(c.g.getWorldPosition(_w));
        const a = _c.copy(_w).sub(_e).normalize().angleTo(_d);
        if (a < ba) {
          ba = a;
          best = i;
        }
      });
      return best;
    },
    shoot(i) {
      const c = field.crowns[i];
      if (!c || !field.breakCrown(i)) return false;
      group.worldToLocal(c.g.getWorldPosition(_w));
      side = -side;
      shotGeo.attributes.position.setXYZ(0, side * 6.4, 3, -3.4);
      shotGeo.attributes.position.setXYZ(1, _w.x, _w.y, _w.z);
      shotGeo.attributes.position.needsUpdate = true;
      shotT = 1;
      return true;
    },
    broken: () => field.crowns.filter((c) => !c.alive).length,
    update(d, t) {
      field.update(d, t);
      shotT = Math.max(0, shotT - d * 1.6);
      shot.material.opacity = shotT;
    },
  };
  return api;
}

// Places from the saga, made small: the rooms of the pilot's life, as the
// collective holds them (in glass, Ch 2) and as the wormhole's people stand
// them side by side (in their light, Ch 3). Each about 16 across, on a disc.
// kind: 'patio' | 'cottage' | 'cathedral' | 'dive' | 'choir' | 'bridge' | 'home'
// how: 'glass' (everything of the glass) or 'lit' (its own colours)
export function tableau(kind, P, how = 'lit', seed = 1) {
  const g = new THREE.Group();
  const lit = [], glw = [];
  const rng = mulberry32(0x7ab + seed * 31);
  const floor = { patio: 0x6a4a34, cottage: 0x5a7a3a, cathedral: 0x5a3a2a, dive: 0x14324a, choir: 0x8a8a9a, bridge: 0x1a222a, home: 0x3a4a3a }[kind] || 0x444444;
  lit.push(tint(cyl(9, 9.6, 0.8, 0, -0.4, 0, 32), floor));
  if (kind === 'patio') {
    lit.push(tint(box(12, 0.3, 8, 0, 0.15, 0), 0x8a6a4a));
    for (let i = 0; i < 9; i++) lit.push(tint(cyl(0.06, 0.06, 1.1, -5.8 + i * 1.45, 0.85, -3.8, 5), 0xd0c8b0));
    lit.push(tint(box(12, 0.08, 0.08, 0, 1.4, -3.8), 0xd0c8b0));
    lit.push(tint(cyl(0.8, 0.8, 0.08, 1.5, 1.0, 0.5, 16), 0xe0d8c8), tint(cyl(0.08, 0.1, 1.0, 1.5, 0.5, 0.5, 6), 0x5a5048));
    glw.push(tint(new THREE.SphereGeometry(0.22, 8, 6).translate(1.5, 1.35, 0.5), 0xffc070, 1.6));
  } else if (kind === 'cottage') {
    lit.push(tint(box(6, 3.4, 5, 0, 1.7, -2), 0xe8dcc0), tint(new THREE.ConeGeometry(4.6, 2.6, 4).rotateY(Math.PI / 4).translate(0, 4.7, -2), 0xa85a3a));
    glw.push(tint(box(1.2, 1.2, 0.1, -1.6, 1.8, 0.52), 0xffe0a0, 1.2), tint(box(1.2, 1.2, 0.1, 1.6, 1.8, 0.52), 0xffe0a0, 1.2));
    for (let i = 0; i < 26; i++) {
      const a = rng() * Math.PI * 2, r = 3.6 + rng() * 4;
      glw.push(tint(new THREE.SphereGeometry(0.16, 6, 4).translate(Math.cos(a) * r, 0.35, Math.sin(a) * r + 1.5), [0xff6a8a, 0xffd04a, 0xb07aff, 0xffffff][i % 4], 1.0));
    }
  } else if (kind === 'cathedral') {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) lit.push(tint(cyl(0.45, 0.6, 8, s * 3.4, 4, -5 + i * 3.2, 8), 0x8a5a3a));
    for (let i = 0; i < 4; i++) lit.push(tint(new THREE.TorusGeometry(3.4, 0.35, 6, 16, Math.PI).translate(0, 8, -5 + i * 3.2), 0x9a6a44));
    glw.push(tint(new THREE.SphereGeometry(0.9, 10, 8).translate(0, 4.5, -6), 0xff8a3a, 1.6));
  } else if (kind === 'dive') {
    lit.push(tint(new THREE.SphereGeometry(7, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0x0a3a5a));
    lit.push(tint(new THREE.CapsuleGeometry(1.2, 3.6, 4, 10).rotateZ(Math.PI / 2).translate(0, 2.4, 0), 0xd8c050));
    for (let i = 0; i < 18; i++) glw.push(tint(new THREE.SphereGeometry(0.1, 5, 4).translate((rng() - 0.5) * 10, 1 + rng() * 5, (rng() - 0.5) * 10), 0x7ff4ff, 1.4));
  } else if (kind === 'choir') {
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) lit.push(tint(box(0.6, 9, 0.6, s * 3.6, 4.5, -5 + i * 2.4), 0xb8b8c8));
    lit.push(tint(new THREE.TorusGeometry(3, 0.25, 6, 32).translate(0, 7, -6.4), 0xc8c8d8));
    glw.push(tint(new THREE.CircleGeometry(2.7, 24).translate(0, 7, -6.5), 0xc8d8ff, 1.2));
    lit.push(tint(cyl(0.9, 0.5, 1.4, 0, 2.4, -1, 12), 0xc8a040));
  } else if (kind === 'bridge') {
    lit.push(tint(box(1.6, 1.1, 0.9, 0, 0.55, -3), 0x1c262d));
    for (const [x, z] of [[-3, -0.5], [0, 0.5], [3, -0.5]]) lit.push(tint(box(0.9, 1.2, 0.9, x, 0.6, z), 0x2a3a46));
    glw.push(tint(box(6, 3.4, 0.1, 0, 4.4, -6), 0x3c6f80, 0.6));
  } else if (kind === 'home') {
    lit.push(tint(box(10, 0.3, 6, 0, 0.15, 0), 0x6a6a72), tint(box(4, 2.4, 0.3, -3, 1.2, -2.8), 0x9a9aa8));
    lit.push(tint(cyl(0.06, 0.06, 2.6, 3, 1.3, -1, 5), 0x6a6a72));
    glw.push(tint(new THREE.SphereGeometry(0.3, 8, 6).translate(3, 2.7, -1), 0xfff0c0, 1.5));
  }
  if (how === 'glass') {
    const geo = mergeAll(lit.concat(glw));
    g.add(P.glass.track(new THREE.Mesh(geo, P.glass.mat({ seed: seed * 0.13, scale: 0.8, keep: 0.8, mind: 1.2 }))));
  } else {
    g.add(mergedMesh(lit, litMat(0x101010)));
    if (glw.length) g.add(mergedMesh(glw, glowMat()));
  }
  return g;
}
function mergeAll(list) {
  const m = mergedMesh(list, new THREE.MeshBasicMaterial());
  return m.geometry;
}
