// The far side of the wormhole: the Tenretni megaworld (GDD 5.7.3).
//
// The ending's last act takes the pilot and what is left of three fleets into
// the wormhole (src/endgame.js). This is where they come out: over a machine
// world so large its surface is flat to the horizon, with captive stars held
// above it in cages. The wormhole closes behind them. There is no way back and
// nothing here resets: src/tenretni.js keeps `end: 'far'` in the save and lays
// this out again on every load and world reset (apply, below).
//
// The world is a plane in the game's absolute frame (originOffset + local,
// src/origin.js). The arrival point is absolute (0, 0, 0), where every world
// reset puts the ship; the surface is absolute y = -FAR_ARRIVE_ALT. Everything
// drawn is placed each frame from where the camera is, so a floating-origin
// rebase and a world reset need no handling of their own:
//
//   lattice space   absolute xz + SHIFT, the space the cage lattice and the
//                   ground patterns are defined in. Kept in doubles here; the
//                   shaders are only ever handed it wrapped to a pattern's
//                   period (see megaGround.frag).
//   SHIFT           chosen once so the first caged star stands ahead and to
//                   port of the arrival point.
//
// Physics is the game's own. The megaworld is one gravity body: a sphere of
// radius FAR_RADIUS whose centre is kept straight under the ship, so "up" is
// always +y, the pull does not fall off with height, and the altitude floor
// (src/gravity.js) holds the ship off the roofs by drag, as it does over any
// planet. Each caged star in view has a floor of its own and no pull.
//
// Built by createFarside() as the wormhole opens, a system away, and shown by
// apply(): nothing here may be visible or weigh anything until apply() says so.

import * as THREE from 'three';
import { C } from './constants.js';
import { ship } from './ship.js';
import { sun } from './sun.js';
import { Q } from './quality.js';
import { originOffset, addShiftable } from './origin.js';
import { addBody } from './gravity.js';
import { setFarFieldExtra } from './isolate.js';
import { setNebulaDim } from './nebula.js';
import { addNavBody, setNavHidden, showNavToast } from './nav.js';
import { buildMegaworld, cageAt, CAGE_PERIOD, PATTERN_PERIOD, CAGE_TOP, LITE_MAX, liteRange } from '../world/megaworld.js';
import { buildFarHole } from '../world/farhole.js';
import { createFarLanding } from '../world/farlanding.js';
import { createLightCity } from '../world/lightcity.js';
import { createLightShip } from '../world/lightship.js';
import { createDiveBridge } from '../world/divebridge.js';
import { createShuttle } from '../world/shuttle.js';
import { createSubmersible } from '../world/submersible.js';
import { createZeroGround } from '../world/zeroground.js';
import { createLaunch } from '../world/launch.js';
import { ERA, RITE, DAY } from './era.js';
import { holeDirection } from '../world/farhole.js';
import { chapterHud } from './chapterHud.js';
import { ERA as ERA_SAY } from '../world/entryzero-dialogue.js';
import commonVert from './shaders/tenretni.vert?raw';
import wormFrag from './shaders/wormhole.frag?raw';

const RESLOT = 0.25; // seconds between looks at which cages are nearest
// What the fleets say on the way out, by second after the white clears.
const ARRIVAL = [
  [3, 'WE ARE THROUGH. EVERY SHIP THAT WENT IN CAME OUT.'],
  [11, 'THERE IS NO PLANET UNDER US. IT DOES NOT CURVE. IT IS ALL MACHINE.'],
  [20, 'THE WORMHOLE HAS CLOSED BEHIND US.'],
  [29, 'THOSE ARE STARS. IT KEEPS THEM IN CAGES.'],
  [38, 'AND THAT IS A BLACK HOLE. THE LINES RUN UP INTO IT.'],
  [47, 'SOMETHING ON THAT LANDING HAS A BEAM ON US. IT WILL LET US LOOK ROUND THE CAGE. NOT LEAVE IT.'],
];
// What the pilot is told on straying past the leash (see leash(), below).
const LEASH_WARN = 'THE BEAM IS TIGHTENING. TURN BACK TOWARD THE CAGE.';

// The tractor beam from the landing's pad to the ship while it is brought in.
const BEAM_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const BEAM_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uLen;
  uniform float uOn;
  void main() {
    // brightest along the axis seen from the side: the edges of the tube
    float side = abs(sin(vUv.x * 3.14159265));
    float body = 0.25 + 0.75 * pow(1.0 - side, 2.0);
    // rings of light running down it, toward the pad
    float run = 0.55 + 0.45 * sin(vUv.y * uLen * 0.012 + uTime * 9.0);
    // gone before it reaches the ship (uv.y is 1 there), so it never fills the canopy
    float fromShip = (1.0 - vUv.y) * uLen;
    float near = smoothstep(60.0, 700.0, fromShip);
    vec3 col = vec3(0.56, 1.0, 0.82) * body * run * near * uOn * 0.9;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// What the pilot is told on the terrace of the City of Light (the owner's
// words to change: this is a first draft from the story so far).
const GREETING = {
  speaker: { name: 'The Keeper', species: 'Tenretni', cityId: 'The City of Light' },
  lines: [
    'Pilot. I am the Keeper. This is the City of Light, and you are safe in it. So are the fleets.',
    'First, what you most want to know. Nobody on your worlds is dead. We took every world whole and we keep every one of them: each person, asleep, exactly as they were.',
    'We found those worlds in your navigation log. You did not give it to us. We took that too.',
    'We keep things because we were made to. We have never learned how to give one back. We think you can teach us, and we will ask you to try.',
    'The one who will ask is the Archivist. It is waiting in your suite: cross the bridge to the Pavilion, east of here, and take the lift.',
    'Your captains are in the Pavilion. They are angry. They are right to be.',
  ],
};

const FAR_UP = new THREE.Vector3(0, 1, 0); // the megaworld is flat: up is up
const wrap = (v, p) => ((v % p) + p) % p;

// ctx: { scene, camera, sunWorld — tenretni's live unit vector toward the
//        light, shared by its hull materials and the fleets' decks,
//        fleets() -> src/fleets.js | null, onMet() — the pilot has been greeted,
//        chapter — src/chapter.js, the story after the suite }
export function createFarside(ctx) {
  const { scene, camera, sunWorld } = ctx;
  const S = C.FAR_CAGE_SPACING;
  const K = C.FAR_CAGE_FULL;
  const REACH = C.FAR_CAGE_REACH;

  const mega = buildMegaworld(sunWorld);
  scene.add(mega.root);
  // the black hole it is here to mine, and what it draws up out of it
  const hole = buildFarHole();
  mega.root.add(hole.group);
  // ...the mining: conduits from the disc down to the collectors on each cage's
  // gantry (world/megaworld.js collectorSpots)
  const tubes = []; // (a million years on nothing is drawn up out of the hole: they are put away)
  mega.cage.cages.forEach((c, i) => {
    mega.collectors.forEach((spot, k) => {
      const tube = hole.conduit(i * 2 + k);
      tube.position.copy(spot);
      c.group.add(tube);
      tubes.push(tube);
    });
  });
  // --- a million years on (src/era.js, GDD 5.7.5) ---
  // The yearly rite: every empty cage lit again, and let go dark. One clock
  // (riteT, seconds into it, -1 between), and everything from it.
  let eraOn = false, riteT = -1, riteWait = C.EZ_RITE_FIRST, riteSaid = false;
  const riteLevel = (x) => {
    if (x < 0) return 0;
    const up = Math.min(1, x / 7), down = Math.min(1, Math.max(0, (C.EZ_RITE_TIME - x) / 14));
    const k = Math.min(up, down);
    return k * k * (3 - 2 * k);
  };
  const starHdr = mega.cage.starU.uHdr.value, coreW = mega.cage.frameU.uCore.value.w;
  function stepEra(dt) {
    const now = !!(ctx.chapter && ctx.chapter.reached('ez_era'));
    if (now !== eraOn) {
      eraOn = now;
      for (const t of tubes) t.visible = !now;
      riteT = -1;
      riteWait = C.EZ_RITE_FIRST;
    }
    ERA.value = now ? 1 : 0;
    if (!now) {
      RITE.value = 0;
      return;
    }
    if (riteT >= 0) {
      riteT += dt;
      if (!riteSaid && riteT > 3) {
        riteSaid = true;
        chapterHud.say(ERA_SAY.rite, 9);
      }
      if (riteT >= C.EZ_RITE_TIME) {
        riteT = -1;
        riteWait = C.EZ_RITE_EVERY;
      }
    } else if ((riteWait -= dt) <= 0) {
      riteT = 0;
      riteSaid = false;
    }
    RITE.value = riteLevel(riteT);
    chapterHud.tick(dt);
  }

  // SHIFT: the first present cell out from the lattice's middle holds the
  // star the pilot arrives beside.
  const _c = { x: 0, z: 0 };
  let sx = 0, sz = 0;
  // ...and the landing stands between that star and the arrival point
  let landX = 0, landZ = 0;
  let homeX = 0, homeZ = 0; // the landing's star (lattice space): the leash is held from it
  for (let i = 20; i < CAGE_PERIOD; i++) {
    if (cageAt(i, i, _c)) {
      homeX = _c.x;
      homeZ = _c.z;
      sx = _c.x + C.FAR_ARRIVE_DX;
      sz = _c.z + C.FAR_ARRIVE_DZ;
      const k = C.FAR_LAND_OUT / Math.hypot(C.FAR_ARRIVE_DX, C.FAR_ARRIVE_DZ);
      landX = _c.x + C.FAR_ARRIVE_DX * k;
      landZ = _c.z + C.FAR_ARRIVE_DZ * k;
      break;
    }
  }

  // --- the landing, and the city through its door ---
  // The landing is its own thing in the scene (not under the megaworld's
  // root): game.js docks on it and src/capitalWalk.js walks it, both through
  // its group's position, which is kept placed below and also rides rebases.
  const landing = createFarLanding(sunWorld);
  scene.add(landing.group);
  addShiftable(landing.group);
  const landNav = {
    id: 'farlanding', label: 'THE LANDING', pos: landing.group.position, dot: 6,
    radius: 60, logDist: C.FAR_LAND_CAPTURE * C.ATMO_SHELL + 600, color: '#8fffd0', station: true, kind: 'station',
  };
  let city = null; // world/lightcity.js, built the first time the door is used
  let cityBroken = false;
  function buildCity() {
    if (city || cityBroken) return city;
    try {
      city = createLightCity({
        scene,
        hideFleet: () => ctx.fleets()?.show(false),
        chapter: ctx.chapter,
        camera,
        greet: () => {
          if (ctx.chapter && ctx.chapter.home()) return ctx.chapter.keeperTalk();
          ctx.onMet();
          return GREETING;
        },
      });
    } catch (err) {
      cityBroken = true;
      console.warn('[farside] the City of Light could not be built', err);
    }
    return city;
  }

  // ...and aboard the light ship in its hangar (world/lightship.js), built the
  // first time it is boarded
  let lship = null;
  let lshipBroken = false;
  function buildShip() {
    if (lship || lshipBroken || !ctx.chapter) return lship;
    try {
      lship = createLightShip({ scene, hideFleet: () => ctx.fleets()?.show(false), chapter: ctx.chapter });
    } catch (err) {
      lshipBroken = true;
      console.warn('[farside] the light ship could not be built', err);
    }
    return lship;
  }

  // ...and its bridge (world/divebridge.js)
  let bridge = null;
  let bridgeBroken = false;
  function buildBridge() {
    if (bridge || bridgeBroken || !ctx.chapter) return bridge;
    try {
      bridge = createDiveBridge({ scene, hideFleet: () => ctx.fleets()?.show(false), chapter: ctx.chapter });
    } catch (err) {
      bridgeBroken = true;
      console.warn('[farside] the bridge could not be built', err);
    }
    return bridge;
  }

  // ...and the shuttle that goes down from it on a tether (world/shuttle.js)
  let shuttle = null;
  let shuttleBroken = false;
  function buildShuttle() {
    if (shuttle || shuttleBroken || !ctx.chapter) return shuttle;
    try {
      shuttle = createShuttle({ scene, camera, hideFleet: () => ctx.fleets()?.show(false), chapter: ctx.chapter });
    } catch (err) {
      shuttleBroken = true;
      console.warn('[farside] the shuttle could not be built', err);
    }
    return shuttle;
  }

  // ...and, after all of that, the vessel that goes down the well under the
  // city (world/submersible.js, GDD 5.7.5)
  let sub = null;
  let subBroken = false;
  function buildSub() {
    if (sub || subBroken || !ctx.chapter) return sub;
    try {
      sub = createSubmersible({ scene, camera, hideFleet: () => ctx.fleets()?.show(false), chapter: ctx.chapter });
    } catch (err) {
      subBroken = true;
      console.warn('[farside] the submersible could not be built', err);
    }
    return sub;
  }

  // ...and the ground under it, at the centre (world/zeroground.js)
  let ground = null;
  let groundBroken = false;
  function buildGround() {
    if (ground || groundBroken || !ctx.chapter || !buildSub()) return ground;
    try {
      ground = createZeroGround({ scene, camera, hideFleet: () => ctx.fleets()?.show(false), chapter: ctx.chapter, resume: () => sub.resume(), tier: Q.tier });
    } catch (err) {
      groundBroken = true;
      console.warn('[farside] the ground could not be built', err);
    }
    return ground;
  }

  // ...and the light ship's bridge, for the last time (world/launch.js)
  let launch = null;
  let launchBroken = false;
  function buildLaunch() {
    if (launch || launchBroken || !ctx.chapter) return launch;
    try {
      launch = createLaunch({ scene, camera, hideFleet: () => ctx.fleets()?.show(false), chapter: ctx.chapter });
    } catch (err) {
      launchBroken = true;
      console.warn('[farside] the launch could not be built', err);
    }
    return launch;
  }

  // Take a walked place out of the scene and free what it made. (Geometry
  // marked shared belongs to every planet at once and is kept.)
  function retire(place) {
    if (!place) return null;
    scene.remove(place.group);
    place.group.traverse((o) => {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) {
        if (m.map) m.map.dispose();
        m.dispose();
      }
    });
    return null;
  }

  // --- physics ---
  const body = addBody({
    position: new THREE.Vector3(0, -C.FAR_RADIUS, 0),
    mass: 0,
    radius: 0,
    noHeat: true,
    ceiling: C.FAR_CEIL,
    ceilSoft: C.FAR_CEIL_SOFT,
    groundAt: () => C.FAR_CANOPY,
  });
  addShiftable(body); // a rebase between two updates moves it with the world
  const mass = (C.FAR_SURFACE_G * C.FAR_RADIUS * C.FAR_RADIUS) / C.G;

  // --- the cages in full: slots ---
  // A slot keeps its cage until that cage is no longer one of the nearest, so
  // an autopilot course laid to a slot's star does not swap stars under way.
  const slots = [];
  for (let i = 0; i < K; i++) {
    const slot = {
      on: false, ix: 0, iz: 0, lx: 0, lz: 0, keep: false,
      star: new THREE.Vector3(), // the star's centre, local: nav and physics read it live
      cage: mega.cage.cages[i],
      body: null,
      nav: null,
    };
    slot.body = addBody({ position: slot.star, mass: 0, radius: 0, noHeat: true });
    addShiftable(slot.body);
    slot.nav = {
      id: `cagedstar${i}`, label: 'CAGED STAR', pos: slot.star, dot: 8,
      radius: C.FAR_CAGE_RING_R, logDist: C.FAR_CAGE_RING_R * 3.2, color: '#ffc27a', star: true, kind: 'star',
    };
    slots.push(slot);
  }
  // scratch for the look-round: the nearest K present cages inside the range
  const near = [];
  for (let i = 0; i < K; i++) near.push({ ix: 0, iz: 0, lx: 0, lz: 0, d2: Infinity });

  // --- the leash ---
  // Until the Landing has had the helm once, the pilot is free to look round
  // the caged star it stands beside, and no further: up to half the cage's
  // height again over its top, and out to half its radius again past its
  // plate. Coming in from the wormhole the pilot starts far outside that, so
  // until the zone is reached the bound is how close they have got, plus a
  // little: flying toward the cage is always allowed, turning away is not.
  // Past the bound the beam warns, then (after FAR_LEASH_GRACE) pulls.
  const ZONE_R = C.FAR_CAGE_PAD * C.FAR_LEASH;
  const ZONE_TOP = CAGE_TOP * C.FAR_LEASH;
  let best = Infinity; // nearest the pilot has been to the star, horizontally
  let outT = 0; // seconds past the bound
  let exploreT = 0; // seconds of free flight on the far side this visit
  let warned = false;
  const leashState = { r: 0, h: 0, bound: 0, out: false };

  // --- the tractor beam: pad to ship while the Landing brings it in ---
  const beamU = { uTime: { value: 0 }, uLen: { value: 1 }, uOn: { value: 0 } };
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 0.35, 1, 20, 1, true).translate(0, 0.5, 0),
    new THREE.ShaderMaterial({
      vertexShader: BEAM_VERT,
      fragmentShader: BEAM_FRAG,
      uniforms: beamU,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  beam.frustumCulled = false;
  beam.visible = false;
  scene.add(beam);
  setFarFieldExtra(beam);
  let beamT = -1; // seconds since the Landing took the helm, -1 when it has not
  const _pad = new THREE.Vector3();
  const _bd = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  function stepBeam(dt, t) {
    if (beamT < 0) return;
    beamT += dt;
    _pad.copy(landing.pad).applyQuaternion(landing.group.quaternion).add(landing.group.position);
    _bd.subVectors(ship.position, _pad);
    const len = _bd.length();
    // let go once the skids are down (or it has had far longer than any approach takes)
    if (len < 25 || beamT > C.FAR_AUTOLAND_TIME + 20) {
      beamT = -1;
      beam.visible = false;
      return;
    }
    beam.visible = true;
    beam.position.copy(_pad);
    beam.quaternion.setFromUnitVectors(_up, _bd.multiplyScalar(1 / len));
    const w = THREE.MathUtils.clamp(len * 0.0025, 5, 40); // widest at the ship end
    beam.scale.set(w, len, w);
    beamU.uTime.value = t;
    beamU.uLen.value = len;
    beamU.uOn.value = Math.min(beamT / 0.6, 1);
  }

  // --- the wormhole, closing (this session's arrival only) ---
  const wormU = { uTime: { value: 0 }, uPower: { value: 0 }, uHdr: { value: C.TENRETNI_HDR } };
  const worm = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader: commonVert,
      fragmentShader: wormFrag,
      uniforms: wormU,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  worm.frustumCulled = false;
  worm.visible = false;
  mega.root.add(worm);
  const WORM_R = C.TENRETNI_WORM_RADIUS * C.TENRETNI_WORM_REST;

  let active = false;
  let registered = false;
  let fade = 0;
  let closeT = -1; // seconds since the arrival, -1 when the mouth is long shut
  let sayT = -1, sayLast = 0;
  let slotT = 0;
  let cellX = NaN, cellZ = NaN;
  let pointCount = 0;
  let liteCount = 0;
  let alt = C.FAR_ARRIVE_ALT;
  const light = new THREE.Vector3(-0.35, 0.25, -0.9).normalize();
  const _d = new THREE.Vector3();

  // The plane, in the frame the ship flies in right now.
  const groundY = () => -C.FAR_ARRIVE_ALT - originOffset.y;
  // The fleets' floor (src/fleets.js follow): read live, so a pose taken
  // straight after a rebase is clamped against where the roofs are now.
  const floor = {
    get y() {
      return groundY() + C.FAR_CANOPY;
    },
  };

  function placeBody() {
    body.position.set(ship.position.x, groundY() - C.FAR_RADIUS, ship.position.z);
  }

  // Which cages are nearest: K in full, the rest as points. `lx, lz`: the
  // camera in lattice space.
  function reslot(lx, lz) {
    const cx = Math.floor(lx / S), cz = Math.floor(lz / S);
    cellX = cx;
    cellZ = cz;
    for (let i = 0; i < K; i++) near[i].d2 = Infinity;
    const lod2 = C.FAR_CAGE_LOD * C.FAR_CAGE_LOD;
    // pass one: the nearest K inside the full-detail range
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (!cageAt(cx + dx, cz + dz, _c)) continue;
        const d2 = (_c.x - lx) * (_c.x - lx) + (_c.z - lz) * (_c.z - lz);
        if (d2 > lod2) continue;
        // insertion into the short sorted list
        let at = K;
        while (at > 0 && near[at - 1].d2 > d2) at--;
        if (at >= K) continue;
        const last = near[K - 1];
        for (let j = K - 1; j > at; j--) near[j] = near[j - 1];
        near[at] = last;
        last.ix = cx + dx;
        last.iz = cz + dz;
        last.lx = _c.x;
        last.lz = _c.z;
        last.d2 = d2;
      }
    }
    // slots: keep what is still wanted, free the rest, fill from the list
    for (const s of slots) s.keep = false;
    for (let i = 0; i < K; i++) {
      const n = near[i];
      if (n.d2 === Infinity) continue;
      n.taken = false;
      for (const s of slots) {
        if (s.on && s.ix === n.ix && s.iz === n.iz) {
          s.keep = true;
          n.taken = true;
        }
      }
    }
    for (const s of slots) {
      if (s.on && !s.keep) {
        s.on = false;
        s.cage.group.visible = false;
        s.body.radius = 0;
        setNavHidden(s.star, true);
      }
    }
    for (let i = 0; i < K; i++) {
      const n = near[i];
      if (n.d2 === Infinity || n.taken) continue;
      const s = slots.find((x) => !x.on);
      if (!s) break;
      s.on = true;
      s.ix = n.ix;
      s.iz = n.iz;
      s.lx = n.lx;
      s.lz = n.lz;
      s.cage.group.visible = true;
      s.body.radius = C.FAR_CAGE_STAR_R * 1.12;
      addNavBody(s.nav);
      setNavHidden(s.star, false);
    }
    // pass two: every other cage in reach, as a point, and the nearer of them
    // as lite cages too. Positions are held from the camera's own cell
    // corner, so fp32 has tens of km to carry and not the whole world.
    const arr = mega.stars.attr.array;
    const lite = mega.cage.lite.attr.array;
    const lr2 = liteRange() * liteRange();
    let n = 0, nl = 0;
    for (let dz = -REACH; dz <= REACH && n < C.FAR_CAGE_POINTS; dz++) {
      for (let dx = -REACH; dx <= REACH && n < C.FAR_CAGE_POINTS; dx++) {
        if (!cageAt(cx + dx, cz + dz, _c)) continue;
        let full = false;
        for (const s of slots) if (s.on && s.ix === cx + dx && s.iz === cz + dz) full = true;
        if (full) continue;
        arr[n * 3] = _c.x - cx * S;
        arr[n * 3 + 1] = 0;
        arr[n * 3 + 2] = _c.z - cz * S;
        n++;
        if (nl < LITE_MAX && (_c.x - lx) * (_c.x - lx) + (_c.z - lz) * (_c.z - lz) < lr2) {
          lite[nl * 3] = _c.x - cx * S;
          lite[nl * 3 + 1] = 0;
          lite[nl * 3 + 2] = _c.z - cz * S;
          nl++;
        }
      }
    }
    mega.cage.lite.attr.needsUpdate = true;
    mega.cage.lite.set(nl);
    liteCount = nl;
    pointCount = n;
    mega.stars.attr.needsUpdate = true;
    mega.stars.points.geometry.setDrawRange(0, n);
  }

  // Place everything from where the camera is. Runs after the frame's origin
  // rebase and camera update, so what it writes is what is drawn.
  function place(t) {
    const gy = groundY();
    const cam = camera.position;
    const lx = originOffset.x + cam.x + sx;
    const lz = originOffset.z + cam.z + sz;
    alt = Math.max(cam.y - gy, 1);

    // ground and towers ride under the camera
    const g = mega.ground;
    g.mesh.position.set(cam.x, gy, cam.z);
    const gu = g.uniforms;
    gu.uAged.value = ctx.chapter && ctx.chapter.home() ? 1 : 0; // a thousand years on (GDD 5.7.4)
    gu.uOffPlate.value.set(wrap(lx, C.FAR_PLATE * PATTERN_PERIOD), wrap(lz, C.FAR_PLATE * PATTERN_PERIOD));
    gu.uOffBlock.value.set(wrap(lx, C.FAR_BLOCK * PATTERN_PERIOD), wrap(lz, C.FAR_BLOCK * PATTERN_PERIOD));
    gu.uOffDistrict.value.set(wrap(lx, C.FAR_DISTRICT * PATTERN_PERIOD), wrap(lz, C.FAR_DISTRICT * PATTERN_PERIOD));
    gu.uOffCage.value.set(wrap(lx, S * CAGE_PERIOD), wrap(lz, S * CAGE_PERIOD));
    gu.uHorizon.value = Math.sqrt(2 * C.FAR_RADIUS * alt);
    gu.uTime.value = t;
    gu.uFade.value = fade;
    const tw = mega.towers;
    tw.mesh.position.set(cam.x, gy, cam.z);
    tw.uniforms.uTileOff.value.set(wrap(lx, C.FAR_TILE), wrap(lz, C.FAR_TILE));
    tw.uniforms.uOffCage.value.copy(gu.uOffCage.value);
    tw.uniforms.uTime.value = t;
    tw.uniforms.uFade.value = fade;
    // ...and the megastructures, the same way on their wider tile; none of
    // them stands where it would come up through the landing
    const sp = mega.spires;
    sp.mesh.position.set(cam.x, gy, cam.z);
    sp.uniforms.uTileOff.value.set(wrap(lx, sp.tile), wrap(lz, sp.tile));
    sp.uniforms.uOffCage.value.copy(gu.uOffCage.value);
    sp.uniforms.uTime.value = t;
    sp.uniforms.uFade.value = fade;
    sp.uniforms.uLand.value.set(landX - lx, landZ - lz, 2600);
    // ...and the distant city's blocks on theirs
    const bl = mega.blocks;
    bl.mesh.position.set(cam.x, gy, cam.z);
    bl.uniforms.uTileOff.value.set(wrap(lx, bl.tile), wrap(lz, bl.tile));
    bl.uniforms.uOffCage.value.copy(gu.uOffCage.value);
    bl.uniforms.uTime.value = t;
    bl.uniforms.uFade.value = fade;
    bl.uniforms.uLand.value.set(landX - lx, landZ - lz, 2600);

    // the cages
    if (Math.floor(lx / S) !== cellX || Math.floor(lz / S) !== cellZ || slotT >= RESLOT) {
      slotT = 0;
      reslot(lx, lz);
    }
    let wsum = 0;
    _d.set(0, 0, 0);
    for (const s of slots) {
      if (!s.on) continue;
      const rx = s.lx - lx, rz = s.lz - lz;
      // on the same curve the ground is drawn with
      const y = gy - (rx * rx + rz * rz) / (2 * C.FAR_RADIUS);
      s.cage.group.position.set(cam.x + rx, y, cam.z + rz);
      s.star.set(cam.x + rx, y + C.FAR_CAGE_HEIGHT, cam.z + rz);
      // the ship is lit by the stars it is near, the nearest most
      const dx = s.star.x - ship.position.x, dy = s.star.y - ship.position.y, dz = s.star.z - ship.position.z;
      const w = 1 / Math.max(dx * dx + dy * dy + dz * dz, 1e6);
      _d.x += dx * w;
      _d.y += dy * w;
      _d.z += dz * w;
      wsum += w;
    }
    if (wsum > 0 && _d.lengthSq() > 0) light.copy(_d).normalize();
    // a million years on there are no stars to be lit by: the light is the
    // day's, whatever that is (EZ_LIGHT), and the cages hold nothing but the rite
    const era = ERA.value > 0;
    if (era) light.copy(DAY.dir || holeDirection(_d));
    const rite = RITE.value;
    for (const s of slots) {
      if (!s.on) continue;
      s.cage.star.visible = s.cage.glow.visible = !era || rite > 0.01;
      if (era) s.cage.glow.material.opacity = 0.22 * rite;
    }
    mega.cage.lite.star.visible = !era || rite > 0.01;
    mega.cage.starU.uHdr.value = era ? starHdr * rite : starHdr;
    mega.cage.frameU.uCore.value.w = era ? coreW * rite : coreW;
    const kept = mega.kept;
    kept.points.visible = era && DAY.kind === 'sun';
    if (kept.points.visible) {
      kept.points.position.copy(cam).addScaledVector(light, 600000);
      kept.uniforms.uFade.value = fade;
    }
    sunWorld.copy(light);
    if (sun.light) sun.light.position.copy(light);
    mega.cage.starU.uTime.value = t;
    mega.cage.starU.uFade.value = fade;
    mega.cage.frameU.uTime.value = t;

    // the stars beyond
    const st = mega.stars;
    st.points.position.set(cam.x + (cellX * S - lx), gy, cam.z + (cellZ * S - lz));
    mega.cage.lite.group.position.copy(st.points.position);
    st.uniforms.uLite.value = liteRange();
    st.uniforms.uScale.value = (window.innerHeight * Q.pixelRatio * 0.5) / Math.tan((camera.fov * Math.PI) / 360);
    st.uniforms.uCamAlt.value = alt;
    st.uniforms.uFade.value = era ? fade * rite : fade;

    hole.update(camera, t, fade);

    // the landing: fixed in the world, on the curve the ground is drawn with
    // (but not while the pilot is on or near it: a deck must not move)
    {
      const rx = landX - lx, rz = landZ - lz;
      const far = Math.max(Math.hypot(rx, rz) - 1500, 0);
      landing.group.position.set(cam.x + rx, gy + C.FAR_LAND_ALT - (far * far) / (2 * C.FAR_RADIUS), cam.z + rz);
    }

    // the mouth they came out of, closing
    if (worm.visible) {
      worm.position.set(-originOffset.x, -originOffset.y, C.FAR_WORM_BACK - originOffset.z);
      worm.lookAt(cam);
      wormU.uTime.value = t;
    }
  }

  return {
    floor,
    // The far side as it stands: this session's arrival (`first`), a load, a
    // world reset. Idempotent.
    apply(first) {
      if (!registered) {
        registered = true;
        // on foot in a holodeck program, or in the City of Light, none of
        // this is out there
        setFarFieldExtra(mega.root);
        setFarFieldExtra(landing.group);
        addNavBody(landNav);
      }
      active = true;
      setNebulaDim(0.1); // another sky: almost nothing of the old nebula in it
      mega.root.visible = true;
      landing.group.visible = true;
      landing.portal = null;
      // the fleet is on the pilot again (src/tenretni.js re-issues the follow)
      const F = ctx.fleets();
      if (F) F.station(null);
      body.mass = mass;
      body.radius = C.FAR_RADIUS;
      placeBody();
      cellX = NaN; // look round again from wherever the reset put the ship
      // the leash starts over from wherever that is
      best = Infinity;
      outT = 0;
      exploreT = 0;
      warned = false;
      if (first) {
        // arrived under the white: nothing fades up, the mouth is still open
        fade = 1;
        closeT = 0;
        sayT = 0;
        sayLast = 0;
        worm.visible = true;
      }
      place(performance.now() / 1000);
    },
    // The megaworld is behind the light ship for good (GDD 5.7.8): everything
    // apply() laid out is put away, and stays away through any later pause.
    stow() {
      active = false;
      mega.root.visible = false;
      mega.root.userData.away = true;
      landing.group.visible = false;
      landing.group.userData.away = true;
      worm.visible = false;
      closeT = -1;
      body.mass = 0;
      body.radius = 0;
      if (registered) setNavHidden(landNav.pos, true);
      for (const s of slots) {
        if (!s.on) continue;
        s.on = false;
        s.body.radius = 0;
        setNavHidden(s.star, true);
      }
      ship.levelUp = null;
    },
    update(dt, t, flying) {
      ship.levelUp = active ? FAR_UP : null;
      if (!active) return;
      fade = Math.min(fade + dt / C.FAR_FADE_IN, 1);
      slotT += dt;
      stepEra(dt);
      placeBody();
      if (closeT >= 0) {
        closeT += dt;
        const k = Math.min(closeT / C.FAR_WORM_CLOSE, 1);
        // it holds for a breath, then draws shut
        const open = 1 - k * k * (3 - 2 * k);
        worm.scale.setScalar(Math.max(WORM_R * open, 0.001));
        wormU.uPower.value = 1.25 * Math.min(open * 3, 1);
        if (k >= 1) {
          closeT = -1;
          worm.visible = false;
        }
      }
      // The fleet cannot follow the pilot down: near the landing every ship
      // takes a ring high over it, and forms up again once the pilot is clear.
      const F = ctx.fleets();
      if (F) {
        const d = ship.position.distanceTo(landing.group.position);
        if (!F.stationed() && d < C.FAR_LAND_HOLD) {
          F.station(landing.group.position, C.FAR_LAND_RING_R, C.FAR_LAND_RING_H);
        } else if (F.stationed() && d > C.FAR_LAND_HOLD * 1.3) F.station(null);
      }
      landing.update(dt, t, camera.position);
      stepBeam(dt, t);
      if (sayT >= 0 && flying) {
        sayT += dt;
        for (const [at, text] of ARRIVAL) if (sayLast < at && sayT >= at) showNavToast(text, 7);
        sayLast = sayT;
        if (sayT > ARRIVAL[ARRIVAL.length - 1][0]) sayT = -1;
      }
      place(t);
    },
    // The leash (above): asked every physics tick in free flight until the
    // Landing has had the helm once. True when it is time to pull.
    leash(dt) {
      if (!active) return false;
      const lx = originOffset.x + ship.position.x + sx - homeX;
      const lz = originOffset.z + ship.position.z + sz - homeZ;
      const r = Math.hypot(lx, lz);
      const h = ship.position.y - groundY();
      best = Math.min(best, r);
      const bound = Math.max(ZONE_R, best + C.FAR_LEASH_SLACK);
      const out = r > bound || h > ZONE_TOP;
      Object.assign(leashState, { r: Math.round(r), h: Math.round(h), bound: Math.round(bound), out });
      exploreT += dt;
      if (out) {
        outT += dt;
        if (!warned) showNavToast(LEASH_WARN, 4);
        warned = true;
      } else {
        outT = 0;
        warned = false;
      }
      return outT >= C.FAR_LEASH_GRACE || exploreT >= C.FAR_EXPLORE_TIME;
    },
    // The Landing has taken the helm: the beam, from its pad to the ship.
    beam() {
      beamT = 0;
    },
    // The places that are walked: 'pad' (the landing), 'city' (through its
    // door) and 'ship' (the light ship, boarded from the city's gallery); the
    // last two are built on first asking. Null if there is nothing to walk.
    site(kind) {
      if (!active) return null;
      return kind === 'city' ? buildCity() : kind === 'ship' ? buildShip() : kind === 'bridge' ? buildBridge() : kind === 'shuttle' ? buildShuttle() : kind === 'sub' ? buildSub() : kind === 'ground' ? buildGround() : kind === 'launch' ? buildLaunch() : landing;
    },
    // A door has been walked through since this was last asked: 'city' (into
    // the City of Light), 'pad' (back out of it), 'ship' (aboard the light
    // ship), 'gallery' (off it again), 'bridge' / 'hall' (forward to
    // its bridge and back), 'well' / 'wellup' (down the well in the
    // submersible and back), 'ground' / 'groundup' (through its hatch to the
    // first world, and back up the tether), 'launch' (aboard the light ship,
    // for good), or null. Asking clears it.
    door() {
      // once the light ship has left for good, nothing aboard it can be
      // visited again: let it all go
      if (ctx.chapter && ctx.chapter.epilogue() && city && city.inside() && (lship || bridge || shuttle)) {
        lship = retire(lship);
        bridge = retire(bridge);
        shuttle = retire(shuttle);
      }
      const s = launch && launch.inside() ? launch : ground && ground.inside() ? ground : sub && sub.inside() ? sub : shuttle && shuttle.inside() ? shuttle : bridge && bridge.inside() ? bridge : lship && lship.inside() ? lship : city && city.inside() ? city : landing;
      const to = s.portal;
      s.portal = null;
      return to;
    },
    state: () => ({
      active,
      landing: {
        abs: [landing.group.position.x + originOffset.x, landing.group.position.y + originOffset.y, landing.group.position.z + originOffset.z].map(Math.round),
        dist: Math.round(landing.group.position.distanceTo(ship.position)),
      },
      station: !!ctx.fleets()?.stationed(),
      inCity: !!(city && city.inside()),
      made: city ? city.info().made : null,
      cityTowers: city ? city.info().towers : null,
      demo: city ? city.info().demo : null,
      epi: city ? city.info().epi : null,
      districts: city ? city.info().districts : null,
      race: city ? city.info().race : null,
      taken: city ? city.info().taken : 0,
      life: city ? city.info().life : null,
      raceSet: city ? city.info().raceSet : null,
      raceProbe: city ? city.info().raceProbe : null,
      inShip: !!(lship && lship.inside()),
      ship: lship ? lship.info() : null,
      onBridge: !!(bridge && bridge.inside()),
      dive: bridge ? bridge.info() : null,
      diveSeek: bridge ? bridge.seek : null,
      inShuttle: !!(shuttle && shuttle.inside()),
      shuttle: shuttle ? shuttle.info() : null,
      shuttleSeek: shuttle ? shuttle.seek : null,
      inSub: !!(sub && sub.inside()),
      sub: sub ? sub.info() : null,
      subSet: sub ? sub.set : null,
      onLaunch: !!(launch && launch.inside()),
      launch: launch ? launch.info() : null,
      launchSeek: launch ? launch.seek : null,
      onGround: !!(ground && ground.inside()),
      ground: ground ? ground.info() : null,
      groundSet: ground ? ground.set : null,
      offer: city ? city.info().offer : null,
      fade,
      altitude: alt,
      groundY: groundY(),
      cell: [cellX, cellZ],
      shift: [sx, sz],
      cages: slots.filter((s) => s.on).map((s) => ({
        cell: [s.ix, s.iz],
        // absolute, so it can be compared across a rebase
        abs: [s.star.x + originOffset.x, s.star.y + originOffset.y, s.star.z + originOffset.z].map(Math.round),
        dist: Math.round(s.star.distanceTo(ship.position)),
      })),
      points: pointCount,
      lite: liteCount,
      blocks: mega.blocks.count(),
      towers: mega.towers.count(),
      wormhole: worm.visible,
      light: light.toArray(),
      era: ERA.value, rite: +RITE.value.toFixed(2), riteT: +riteT.toFixed(1), day: DAY.kind,
      // dev: start the rite now
      riteNow: () => {
        riteT = 0;
        riteSaid = false;
      },
      bodyRadius: body.radius,
      leash: { ...leashState, zoneR: ZONE_R, zoneTop: ZONE_TOP, best: Math.round(best), outT: +outT.toFixed(2), exploreT: +exploreT.toFixed(1) },
      beam: beam.visible,
    }),
  };
}
