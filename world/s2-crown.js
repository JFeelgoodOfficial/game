// The Glass Crown: Season 2, chapter 1 (GDD 5.7.10; plans/season-2-arc.md).
//
// A routine survey stop finds a world turned to glass: Halcyon, its cities
// held under a clear crust with their people standing in them, its sun caught
// inside the glass and bent into lines. The collective comes down while the
// pilot is on it, and take him. The second half is the light ship's bridge,
// walked as whoever has it now (Lux; the role moves along if she is lost),
// and it ends on a transmission from the crown in the pilot's own voice, and
// the order to fire.
//
// The stages, forward only:
//   arrived   the ship is here (its hail: a beacon from the glass world)
//   forecast  first step on the glass: the fixed event `taken` is forecast
//   surveyed  the street, the one held in glass, and the light have been looked at
//   run       the crown has come down; back to the freighter, on a clock (S2_RUN_T)
//   taken     he is taken (`s2.c1.back`: 'yes' | 'no' | 'alone'); the freighter goes home
//   lux       on the bridge: whoever has it has said so
//   orders    three orders given (the cells, the hail, how it knew)
//   heard     the crown has spoken on the screen in his voice
//   done      the order to fire is given; the screen goes black
//
// The fixed event `taken` is resolved as the run ends, by how it ended. From
// `taken` the season fact `s2.taken` is true: the bridge is walked as a captain
// (world/basebridge.js guest `avatar`), its doors shut, until chapter 2 brings
// him back. Those taken with him (`s2.away`) are not aboard either.
//
// Science: none of it is physics. Light does not stay in glass; that it does
// here, and that a mind can be held in it, is the season's fiction (the
// prototype's header, world/proto-glass.js, says what of the look is real).

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { isDialogueOpen } from '../src/dialogue.js';
import { uiSound, chime } from '../src/sfx.js';
import {
  createS2Place, createS2System, guest, guestScenes, blackout, sayLine, shipCrew,
  tint, box, cyl, mergedMesh, mulberry32, figure, padRing, litMat, glowMat, glowSprite, ease,
} from './s2-kit.js';
import { poseRig } from './aliens.js';
import { standRig } from './rigGround.js';
import { CROWN } from './s2-crown-words.js';

export const CROWN_STAGES = ['arrived', 'forecast', 'surveyed', 'run', 'taken', 'lux', 'orders', 'heard', 'done'];
const PAD = [0, 150, 20];
const PLAIN_R = 240;
const SPOTS = { street: [-70, 40], held: [76, -10], light: [0, -120] };
const SPOT_IDS = ['street', 'held', 'light'];
// the bridge (world/basebridge.js): where the guest's consoles stand, and the screen
const BR = { cells: [-5.6, -1.6], hail: [5.6, -1.6], how: [0, 2.4], screen: [0, 5.0, -9.8] };

function glassWorld(ctx, S) {
  const { season, fixed } = ctx;
  let forecastOpen = false, runT = -1, rising = null, crownY = 1;
  const crownAt = [0, 900, -140];
  const site = createS2Place(ctx, {
    paused: false, crew: true, where: CROWN.where, words: { leaveHint: CROWN.dock.leaveHint, skip: CROWN.skip },
    starCol: 0xffe6b0,
    light: { amb: 0xb8c8e8, ambI: 1.0 },
    crewTalk: (P, id) => CROWN.ground[id],
    build(group, P) {
      const lit = [], glow = [];
      const rng = mulberry32(0x91a55);
      // the ground under the glass, and the city held in it
      lit.push(tint(cyl(PLAIN_R + 30, PLAIN_R + 40, 6, 0, -44, 0, 48), 0x2a2e36));
      for (let i = 0; i < 70; i++) {
        const a = rng() * Math.PI * 2, r = 20 + rng() * (PLAIN_R - 30);
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (Math.hypot(x - PAD[0], z - PAD[1]) < 30) continue;
        const h = 6 + rng() * 24, w = 6 + rng() * 10;
        lit.push(tint(box(w, h, w * (0.7 + rng() * 0.6), x, -41 + h / 2, z, rng() * 3), [0xc8b8a0, 0xa8b0bc, 0xd8c8b8, 0x8a96a8][i % 4]));
        glow.push(tint(box(w * 0.6, 0.6, 0.2, x, -41 + h * 0.7, z + w * 0.52), 0xffd890, 0.7));
      }
      // the street looked down on: an awning, stalls, a fountain
      lit.push(tint(box(30, 0.4, 6, SPOTS.street[0], -34, SPOTS.street[1], 0.2), 0xc85a3a));
      for (let i = 0; i < 5; i++) lit.push(tint(box(3, 3, 3, SPOTS.street[0] - 10 + i * 5, -39.5, SPOTS.street[1] - 6), 0x8a6a4a));
      lit.push(tint(cyl(4, 4.6, 1.6, SPOTS.street[0] + 6, -40, SPOTS.street[1] + 8, 18), 0x9aa4b0));
      const ground = mergedMesh(lit, litMat(0x0c0e14));
      group.add(ground, mergedMesh(glow, glowMat()));
      // the people of the city, standing where it caught them
      const held = [];
      for (let i = 0; i < 26; i++) {
        const r = figure(0x7100 + i * 131, 'glass', 0.9 + rng() * 0.2);
        const x = SPOTS.street[0] - 18 + rng() * 36, z = SPOTS.street[1] - 10 + rng() * 22;
        r.group.position.set(x, -41, z);
        r.group.rotation.y = rng() * 6.28;
        group.add(r.group);
        held.push(r);
      }
      // the crust itself: a plain of clear glass to walk on
      const crust = new THREE.Mesh(new THREE.CircleGeometry(PLAIN_R, 64).rotateX(-Math.PI / 2), P.glass.mat({ seed: 0.61, scale: 9, through: true, keep: 0.35, mind: 0.6, fall: 0.18 }));
      P.glass.track(crust);
      crust.renderOrder = 4;
      group.add(crust);
      // the sun, caught: a mound of glass with the star under it, bent into lines through the crust
      const mound = P.glass.track(new THREE.Mesh(new THREE.IcosahedronGeometry(18, 1).scale(1, 0.45, 1).translate(SPOTS.light[0], 0, SPOTS.light[1] - 14), P.glass.mat({ seed: 0.2, scale: 2, keep: 0.8 })));
      group.add(mound);
      const sunCore = glowSprite(0xfff0c0, 46, 1);
      sunCore.position.set(SPOTS.light[0], -6, SPOTS.light[1] - 14);
      group.add(sunCore);
      const veins = [];
      for (let i = 0; i < 40; i++) {
        const a = rng() * Math.PI * 2, r = 30 + rng() * (PLAIN_R - 40);
        veins.push(SPOTS.light[0], -2, SPOTS.light[1] - 14, Math.cos(a) * r, -1 - rng() * 3, Math.sin(a) * r);
      }
      const vg = new THREE.BufferGeometry();
      vg.setAttribute('position', new THREE.Float32BufferAttribute(veins, 3));
      group.add(new THREE.LineSegments(vg, new THREE.LineBasicMaterial({ color: 0xffd8a0, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
      // towers of glass where the crust broke upward
      const colliders = [];
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + rng() * 0.2, r = PLAIN_R - 18 - rng() * 30;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (Math.hypot(x - PAD[0], z - PAD[1]) < 40) continue;
        const L = 30 + rng() * 60;
        const m = P.glass.shard(L, L * 0.14, rng, { seed: rng(), scale: 1.2 });
        m.position.set(x, L * 0.3, z);
        m.rotation.set((rng() - 0.5) * 0.4, rng() * 3, (rng() - 0.5) * 0.4);
        group.add(m);
        colliders.push({ x, z, r: L * 0.12, top: Infinity });
      }
      // the one held in glass, standing out of the crust
      const her = P.glass.encased(0x4e11a, 'glass', 3.4);
      her.position.set(SPOTS.held[0], 0, SPOTS.held[1]);
      her.rotation.y = -1.2;
      group.add(her);
      colliders.push({ x: SPOTS.held[0], z: SPOTS.held[1], r: 1.6, top: Infinity });
      // the pad
      const pl = [], pg = [];
      padRing(pl, pg, PAD[0], PAD[1], PAD[2], 0, 0xbfe8ff);
      group.add(mergedMesh(pl, litMat()), mergedMesh(pg, glowMat()));
      // the crown: it comes down in the chapter
      const crown = P.glass.crown({ r: 150, n: 14, len: 130, seed: 7, starR: 9 });
      crown.position.set(...crownAt);
      crown.visible = false;
      group.add(crown);
      // what rises round him when it takes him
      const rise = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const m = P.glass.shard(9 + rng() * 6, 1.3, rng, { seed: rng(), scale: 0.2, keep: 0.9 });
        const a = (i / 9) * Math.PI * 2;
        m.position.set(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2);
        m.rotation.set(Math.sin(a) * -0.35, 0, Math.cos(a) * 0.35);
        rise.add(m);
      }
      rise.visible = false;
      group.add(rise);
      P.flags.crown = crown;
      P.flags.rise = rise;
      P.flags.held = held;
      P.flags.her = her;
      return {
        floorYAt: (x, z) => (x * x + z * z < PLAIN_R * PLAIN_R || Math.hypot(x - PAD[0], z - PAD[1]) < PAD[2] + 1 ? 0 : -Infinity),
        colliders,
        spawn: [PAD[0] - 6, PAD[1] - 16, Math.PI],
        pad: PAD,
        star: [0, 400, 0],
        places: { pad: [PAD[0] - 6, PAD[1] - 16], ...SPOTS },
      };
    },
    enter(P) {
      forecastOpen = false;
      runT = S.stage() === 'run' ? C.S2_RUN_T : -1;
      rising = null;
      P.flags.rise.visible = false;
      const down = S.reached('run');
      P.flags.crown.visible = down;
      crownY = down ? 0 : 1;
      if (S.stage() === 'surveyed') P.play(crownScene(P));
      if (S.stage() === 'forecast' && !P.flags.said) P.flags.said = true;
    },
    consoles(P) {
      return SPOT_IDS.map((id, i) => ({
        x: SPOTS[id][0] + (id === 'held' ? -3 : 0), y: 0, z: SPOTS[id][1] + (id === 'light' ? 6 : 0), r: 6, prompt: CROWN.survey[i].prompt,
        off: () => S.stage() !== 'forecast' || !!S.get(`seen_${id}`) || !P.quiet(),
        use() {
          S.set(`seen_${id}`, true);
          P.play(surveyScene(P, i));
          return null;
        },
      }));
    },
    update(P, d, t) {
      const c = P.flags.crown;
      if (c.visible) {
        c.userData.turn.rotation.y += d * 0.04;
        c.position.set(crownAt[0], 300 + (crownAt[1] - 300) * crownY, crownAt[2]);
      }
      // the light the glass catches: the crown's star once it is here, the caught sun before
      site.P.flags.starAt = c.visible ? [c.position.x, c.position.y, c.position.z] : [SPOTS.light[0], -6, SPOTS.light[1] - 14];
      const st = site.P.flags.starAt;
      site.P.glass.star.value.copy(site.group.localToWorld(new THREE.Vector3(st[0], st[1], st[2])));
      for (const r of P.flags.held) poseRig(r, 0, 0, 'idle', 0);
      if (rising) {
        rising.k = Math.min(1, rising.k + d * 0.45);
        P.flags.rise.scale.set(1, rising.k, 1);
      }
      void t;
    },
    tick(P, d) {
      const st = S.stage();
      if (st === 'arrived' && !forecastOpen && !isDialogueOpen()) {
        forecastOpen = true;
        P.open(fixed.forecast('taken'), () => {
          forecastOpen = false;
          S.advance('forecast');
          for (const [, l] of CROWN.arrive) P.later(l);
        });
      }
      if (st === 'forecast' && SPOT_IDS.every((id) => S.get(`seen_${id}`)) && P.free()) {
        S.advance('surveyed');
        P.play(crownScene(P));
      }
      if (st === 'run' && runT >= 0) {
        runT -= d;
        const home = P.near(PAD[0], PAD[1], PAD[2] - 4);
        if (home || runT <= 0) {
          runT = -1;
          taken(P, home);
        }
      }
    },
    mark(P) {
      const st = S.stage();
      if (st === 'forecast') {
        const id = SPOT_IDS.find((k) => !S.get(`seen_${k}`));
        return id ? { x: SPOTS[id][0], z: SPOTS[id][1], label: CROWN.marks[id] } : null;
      }
      if (st === 'run') return { x: PAD[0], z: PAD[1], label: CROWN.marks.pad };
      return null;
    },
    panel() {
      const st = S.stage();
      if (st === 'forecast') return `${CROWN.hud.survey}\n${CROWN.hud.seen}${SPOT_IDS.filter((k) => S.get(`seen_${k}`)).length} / 3`;
      if (st === 'run') return `${CROWN.hud.run}  ${Math.max(0, runT).toFixed(0).padStart(2, '0')}`;
      if (S.reached('taken')) return CROWN.hud.done;
      return null;
    },
    info: () => ({ runT: +runT.toFixed(1), crownY: +crownY.toFixed(2), rising: !!rising }),
  });
  site.P.flags.setRun = (v) => (runT >= 0 ? ((runT = v), true) : false);

  function surveyScene(P, i) {
    const id = SPOT_IDS[i];
    const [x, z] = SPOTS[id];
    const shots = {
      street: [{ at: 0, p: [x + 8, 2.2, z + 10], l: [x, -36, z], p2: [x + 2, 1.6, z + 4] }, { at: 6, p: [x - 6, -30, z + 14], l: [x, -38, z], p2: [x + 6, -32, z + 12] }],
      held: [{ at: 0, p: [x + 6, 2.4, z + 3], l: [x, 2.4, z], p2: [x + 3.2, 2.0, z + 1.4] }, { at: 6, p: [x - 2.5, 1.2, z + 2.5], l: [x, 2.6, z], p2: [x - 1.6, 1.8, z + 1.8] }],
      light: [{ at: 0, p: [x + 30, 8, z + 24], l: [x, -4, z - 14], p2: [x + 10, 4, z + 16] }, { at: 6, p: [x - 60, 30, z + 60], l: [x, -2, z - 14] }],
    }[id];
    return {
      id: `survey_${id}`, T: C.S2_SURVEY_T, lines: CROWN.survey[i].lines, shots,
      onEnd: () => chime(330 + i * 60),
    };
  }
  function crownScene(P) {
    P.flags.crown.visible = true;
    crownY = 1;
    return {
      id: 'crown', T: C.S2_CROWN_T, lines: CROWN.crownLines,
      pose(u) {
        crownY = 1 - ease(2, C.S2_CROWN_T - 2, u);
      },
      shots: [
        { at: 0, p: [20, 3, 40], l: [0, 2, -60], p2: [14, 2, 30] },
        { at: 5, p: [-40, 4, 60], l: [0, 400, -140], p2: [-30, 2, 40], l2: [0, 320, -140] },
        { at: 12, p: [0, 60, 260], l: [0, 300, -140] },
      ],
      onEnd() {
        S.advance('run');
        runT = C.S2_RUN_T;
        uiSound('engage');
        chapterHud.say(CROWN.runSay, 5);
      },
    };
  }
  function taken(P, home) {
    const along = ctx.voyage.crew();
    const back = !along.length ? 'alone' : home ? 'yes' : 'no';
    season.set('s2.c1.back', back);
    season.set('s2.taken', true);
    if (back === 'no') season.set('s2.away', along.join(','));
    fixed.resolve('taken', back, { along: along.length });
    S.advance('taken');
    const w = P.walker ? [P.walker.x, P.walker.z] : [PAD[0], PAD[1] - 10];
    P.flags.rise.position.set(w[0], 0, w[1]);
    P.flags.rise.visible = true;
    P.flags.rise.scale.set(1, 0.01, 1);
    rising = { k: 0.01 };
    P.play({
      id: 'taken', T: C.S2_TAKEN_T, lines: back === 'yes' ? CROWN.taken.made : back === 'no' ? CROWN.taken.missed : CROWN.taken.alone,
      pose(u) {
        chapterHud.white(ease(C.S2_TAKEN_T - 3, C.S2_TAKEN_T, u));
      },
      shots: [
        { at: 0, p: [w[0] + 6, 2.2, w[1] + 6], l: [w[0], 1.8, w[1]], p2: [w[0] + 3.5, 2.4, w[1] + 3.5] },
        { at: 6, p: [w[0] - 2, 8, w[1] + 14], l: [w[0], 2, w[1]], p2: [w[0] - 4, 30, w[1] + 40] },
        { at: 11, p: [PAD[0] + 30, 20, PAD[1] + 40], l: [PAD[0], 30, PAD[1]], p2: [PAD[0] + 20, 60, PAD[1] + 30], l2: [0, 300, -140] },
      ],
      onEnd() {
        chapterHud.white(0);
        rising = null;
        // nobody on the ship to take the bridge: the crown is answered as it stands
        if (!S.lead()) {
          P.play({
            id: 'empty', T: C.S2_TAKEN_T, lines: CROWN.empty,
            shots: [{ at: 0, p: [0, 80, 320], l: [0, 300, -140], p2: [0, 40, 200] }],
            pose: (u) => blackout(ease(C.S2_TAKEN_T - 2.5, C.S2_TAKEN_T, u)),
            onEnd() {
              S.advance('done');
              P.portal('base:home');
              setTimeout(() => blackout(0), 1500);
            },
          });
          return;
        }
        P.portal('base:home');
      },
    });
  }
  return site;
}

// --- the bridge, walked as whoever has it ---
function bridgeGuest(ctx, S) {
  const { season } = ctx;
  const sc = guestScenes(ctx);
  let bridge = null, heardOpen = false, crewLine = null;
  const avatar = () => S.lead();
  const C1 = CROWN.bridge.consoles;
  const signed = () => !!season.get('ch6.signed');
  function orderDone(k) {
    S.set(`o_${k}`, true);
    if (['cells', 'hail', 'how'].every((x) => S.get(`o_${x}`))) S.advance('orders');
  }
  return guest({
    active: () => S.reached('taken') && !!season.get('s2.taken') && !!avatar(),
    avatar,
    locked: () => true,
    consoles: () => [
      { x: BR.cells[0], y: 0, z: BR.cells[1], r: 1.6, prompt: C1.cells.prompt, off: () => S.stage() !== 'lux' || !!S.get('o_cells') || sc.on(), use: () => (orderDone('cells'), { speaker: C1.cells.speaker, lines: C1.cells.lines, cine: true }) },
      { x: BR.hail[0], y: 0, z: BR.hail[1], r: 1.6, prompt: C1.hail.prompt, off: () => S.stage() !== 'lux' || !!S.get('o_hail') || sc.on(), use: () => (orderDone('hail'), { speaker: C1.hail.speaker, lines: C1.hail.lines, cine: true }) },
      {
        x: BR.how[0], y: 0, z: BR.how[1], r: 1.6, prompt: C1.how.prompt, off: () => S.stage() !== 'lux' || !!S.get('o_how') || sc.on(),
        use() {
          orderDone('how');
          crewLine = CROWN.bridge.howCrew[signed() ? 'signed' : 'free'];
          return { speaker: C1.how.speaker, lines: signed() ? C1.how.signed : C1.how.free, cine: true };
        },
      },
      { x: BR.how[0], y: 0, z: BR.how[1] - 3.2, r: 1.8, prompt: CROWN.fire.prompt, off: () => S.stage() !== 'heard' || sc.on(), use: () => (fire(), null) },
    ],
    enter(site) {
      bridge = site;
      heardOpen = false;
      blackout(0);
      if (S.stage() === 'taken') {
        sc.play({
          id: 'open', T: C.S2_BRIDGE_T, lines: CROWN.bridge.open,
          shots: [{ at: 0, p: [0, 2.7, 4.2], l: [0, 2.2, -8], p2: [0, 2.4, 2.4] }, { at: 7, p: [-2.4, 2.2, -1], l: [0, 4.6, -9.8] }],
          onEnd: () => S.advance('lux'),
        });
      }
    },
    leave() {
      sc.stop();
      blackout(0);
      bridge = null;
    },
    tick(site, dt) {
      const d = Math.min(dt, 0.1);
      sc.tick(d);
      if (sc.on()) return;
      if (crewLine && !isDialogueOpen()) {
        sayLine(ctx, crewLine, 7);
        crewLine = null;
      }
      // the crown, on the screen, in his voice
      if (S.stage() === 'orders' && !heardOpen && !isDialogueOpen() && chapterHud.state().line == null && bridge && bridge.hail) {
        heardOpen = true;
        const V = CROWN.voice;
        bridge.hail({ h: { from: V.from, speaker: V.speaker, face: { kind: 'glyph', col: 0x9fe8ff }, lines: V.lines }, title: CROWN.label, card: V.card, done: () => S.advance('heard') });
      }
    },
    held: () => sc.on(),
    act: () => sc.skip(),
    camera: (pos, target) => sc.camera(pos, target),
  });
  function fire() {
    sc.play({
      id: 'fire', T: C.S2_FIRE_T, lines: CROWN.fire.lines,
      shots: [{ at: 0, p: [1.6, 2.5, -2.4], l: [0, 2.2, -6], p2: [1.0, 2.4, -3.4] }, { at: 5.5, p: [0.4, 2.8, -4.2], l: [0, 5, -9.8], p2: [0.2, 3.6, -6.4] }],
      pose(u) {
        chapterHud.white(u > 6.6 && u < 7.6 ? 1 - Math.abs(u - 7.1) * 2 : 0);
        blackout(ease(7.4, 8.2, u));
      },
      onEnd() {
        chapterHud.white(0);
        S.advance('done');
        uiSound('engage');
        // (back onto the bridge under the white: the captains talk it over there)
        if (bridge) bridge.portal = 'base:bridge';
        setTimeout(() => blackout(0), 1200);
      },
    });
  }
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createCrownSystem(ctx) {
  const { season, fixed } = ctx;
  let world = null, bg = null;
  const sys = createS2System(ctx, {
    id: CROWN.id, stages: CROWN_STAGES, unsaved: { run: 'surveyed' }, key: null,
    docks(S) {
      world = glassWorld(ctx, S);
      return [{ id: 'glass', label: CROWN.dock.label, pos: [14000, -6000, -22000], site: world, radius: 700, hover: 190, approach: CROWN.dock.approach, welcome: CROWN.dock.welcome, dockLabel: CROWN.dock.dockLabel, color: '#bfe8ff' }];
    },
    aboard(S, room) {
      if (room === 'bridge') return (bg || (bg = bridgeGuest(ctx, S))).active() ? bg : null;
      // the chart waits for the order; and no lifepod's beacon on top of a bridge without its pilot
      if (room === 'helm' && S.reached('taken') && season.get('s2.taken')) return { refuse: () => (S.reached('done') ? null : ['THE CROWN IS STILL ON THE SCREEN. GIVE THE ORDERS FIRST.']), before: () => [] };
      return null;
    },
    talk: (S, id) => (S.reached('taken') ? null : CROWN.talk[id] || null),
    debrief(S) {
      const D = CROWN.debrief, L = D.lines;
      const back = season.get('s2.c1.back') || 'alone';
      return { title: D.title, complete: D.complete, lines: [L.open, ...L.body, L.back[back], season.get('ch6.signed') ? L.signed : L.free, L.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = CROWN_STAGES.indexOf(s);
      if (i >= CROWN_STAGES.indexOf('forecast')) fixed.forecast('taken');
      else season.clearEvent('taken');
      if (i >= CROWN_STAGES.indexOf('surveyed')) for (const k of ['street', 'held', 'light']) S.set(`seen_${k}`, true);
      if (i >= CROWN_STAGES.indexOf('taken')) {
        const back = opt || season.get('s2.c1.back') || 'yes';
        season.set('s2.c1.back', back);
        season.set('s2.taken', true);
        fixed.resolve('taken', back, {});
      } else {
        season.set('s2.taken', null);
        season.set('s2.c1.back', null);
      }
      if (i >= CROWN_STAGES.indexOf('orders')) for (const k of ['cells', 'hail', 'how']) S.set(`o_${k}`, true);
    },
    dbg: {
      // the run's clock, to `left` seconds
      run: (S, left = 1) => (world && world.P.flags.setRun ? world.P.flags.setRun(left) : false),
    },
    state: () => ({ back: season.get('s2.c1.back'), taken: season.get('s2.taken'), away: season.get('s2.away'), event: fixed.outcome('taken') }),
  });
  return sys;
}
