// What We Leave: Season 2, chapter 9 (GDD 5.7.10; plans/season-2-arc.md).
//
// The last battle is at the collective's crown world, and it ends in terms,
// not in ruin, once the crew learns why minds were taken: something is coming
// that ends everything, and they needed imagination enough to find a way past.
// Then the wormhole's price comes due. The goodbyes are unhurried.
//
//   the crown world   a dock in the world: a deck at the foot of a crown the size
//                     of a hill, round the star they took first. Three locks;
//                     opened, every encased mind is released at once (a storm of
//                     colour). Then why, and the terms.
//   aboard            the crew deck's table (world/basedeck.js guest dinner): one
//                     last meal with whoever is aboard; then aft, to the bay
//   the light         `leave:light`, under the pause: the bay, the captains standing
//                     along it, each saying goodbye as he passes, and at the end a
//                     light that is not the bay door
//
// Stages, forward only: arrived, forecast, released, terms, dined, done.
// `s2.c9.terms`: 'kept' | 'released'. The fixed event `goes` is resolved as he
// walks into the light, with the terms as `how`.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { isDialogueOpen } from '../src/dialogue.js';
import { chime, uiSound } from '../src/sfx.js';
import {
  createS2Place, createS2System, guest, captainRig, person, glowSprite, starSky, shipCrew, sayLine,
  tint, box, cyl, mergedMesh, padRing, litMat, glowMat, mulberry32, ease,
} from './s2-kit.js';
import { CAPTAINS } from './chapter-dialogue.js';
import { LEAVE as L } from './s2-leave-words.js';
import { ioneAboard } from './s2-silence.js';
import { envoyRig } from './love-places.js';

export const LEAVE_STAGES = ['arrived', 'forecast', 'released', 'terms', 'dined', 'done'];
const KEY = 's2.c9.terms';
const PAD = [0, 52, 16];
const LOCKS = [[-46, -10], [46, -10], [0, -58]];

function crownPlace(ctx, S) {
  const { season, fixed } = ctx;
  let forecastOpen = false, storm = null, asked = false;
  const seeds = [];
  const site = createS2Place(ctx, {
    paused: false, crew: true, where: L.dock.label, words: { leaveHint: L.dock.leaveHint, skip: L.skip },
    light: { amb: 0xc8d0f0, ambI: 1.0 },
    starCol: 0xfff0c8,
    build(group, P) {
      const lit = [], glw = [];
      lit.push(tint(cyl(78, 84, 6, 0, -3, 0, 48), 0x3a4052));
      padRing(lit, glw, PAD[0], PAD[1], PAD[2], 0, 0xdfe8ff);
      LOCKS.forEach(([x, z]) => {
        lit.push(tint(cyl(2.4, 3, 1.4, x, 0.7, z, 12), 0x5a6070));
        glw.push(tint(new THREE.TorusGeometry(2.6, 0.12, 4, 24).rotateX(Math.PI / 2).translate(x, 1.45, z), 0x9fe8ff, 1.3));
      });
      group.add(mergedMesh(lit, litMat()), mergedMesh(glw, glowMat()));
      const crown = P.glass.crown({ r: 70, n: 16, len: 150, seed: 99, starR: 14, starCol: 0xfff0c8 });
      crown.position.set(0, 50, -10);
      group.add(crown);
      P.flags.crown = crown;
      // the storm: every mind, as a point of colour
      const N = 1400, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      const rng = mulberry32(0x5707);
      const c = new THREE.Color();
      for (let i = 0; i < N; i++) {
        const a = rng() * Math.PI * 2, r = 60 + rng() * 20;
        seeds.push({ x: Math.cos(a) * r, y: 10 + rng() * 120, z: Math.sin(a) * r - 10, vx: Math.cos(a) * (40 + rng() * 120), vy: 20 + rng() * 80, vz: Math.sin(a) * (40 + rng() * 120) });
        c.setHSL(0.45 + rng() * 0.4, 0.8, 0.6);
        col.set([c.r, c.g, c.b], i * 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      storm = new THREE.Points(g, new THREE.PointsMaterial({ size: 4, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      storm.frustumCulled = false;
      group.add(storm);
      return {
        floorYAt: (x, z) => (x * x + z * z < 77 * 77 ? 0 : -Infinity),
        colliders: [{ x: 0, z: -10, r: 8, top: Infinity }],
        spawn: [PAD[0] - 4, PAD[1] - 14, Math.PI], pad: PAD, star: [0, 50, -10],
        places: { pad: [PAD[0] - 4, PAD[1] - 14], locks: LOCKS },
      };
    },
    consoles: (P) => LOCKS.map(([x, z], i) => ({ x, y: 0, z: z + 3, r: 3, prompt: L.prompts.lock, off: () => S.stage() !== 'forecast' || !!S.get(`l${i}`) || !P.quiet(), use() {
      S.set(`l${i}`, true);
      chime(300 + i * 70);
      const n = LOCKS.filter((l, k) => S.get(`l${k}`)).length;
      chapterHud.say(L.lockSay[n - 1], 5);
      if (n === LOCKS.length) release(P);
      return null;
    } })),
    enter() {
      forecastOpen = false;
      asked = false;
      storm.material.opacity = 0;
    },
    update(P, d) {
      P.flags.crown.userData.turn.rotation.y += d * 0.03;
    },
    tick(P) {
      const st = S.stage();
      if (st === 'arrived' && !forecastOpen && !isDialogueOpen()) {
        forecastOpen = true;
        P.open(fixed.forecast('goes'), () => {
          forecastOpen = false;
          S.advance('forecast');
        });
      }
      if (st === 'released' && !asked && P.quiet()) {
        asked = true;
        season.offer(KEY, 'leave:crown', { stage: 'released' });
        P.open({ speaker: L.why.speaker, cine: true, lines: [...L.why.lines, ...L.terms.lines], offer: P.choice(L.terms.prompt, [[L.terms.kept, 's2c9:kept'], [L.terms.released, 's2c9:released']]) }, () => {
          if (S.stage() === 'released') asked = false;
        });
      }
    },
    choice(P, tag) {
      const opt = tag === 's2c9:kept' ? 'kept' : tag === 's2c9:released' ? 'released' : null;
      if (!opt || S.stage() !== 'released') return null;
      S.decide(KEY, opt, 'leave:crown');
      S.advance('terms');
      uiSound('engage');
      P.later(L.termsSay[opt]);
      P.flags.callNext = true;
      return null;
    },
    mark: () => {
      if (S.stage() !== 'forecast') return null;
      const i = LOCKS.findIndex((l, k) => !S.get(`l${k}`));
      return i >= 0 ? { x: LOCKS[i][0], z: LOCKS[i][1] + 3, label: L.marks.lock } : null;
    },
    panel: () => (S.stage() === 'forecast' ? `${L.hud.locks}${LOCKS.filter((l, k) => S.get(`l${k}`)).length} / 3` : S.reached('terms') ? L.hud.aboard : null),
  });
  function release(P) {
    S.advance('released');
    const a = storm.geometry.attributes.position.array;
    P.play({
      id: 'release', T: C.S2_RELEASE_T, lines: L.release,
      shots: [{ at: 0, p: [160, 20, 240], l: [0, 60, -10], p2: [120, 14, 200] }, { at: 7, p: [0, 60, 360], l: [0, 140, -10], p2: [-120, 80, 380] }, { at: 14, p: [0, 3, 60], l: [0, 260, -60] }],
      pose(u) {
        storm.material.opacity = Math.min(1, u * 0.5);
        const k = Math.max(0, u - 1.5);
        seeds.forEach((s, i) => {
          a[i * 3] = s.x + s.vx * k;
          a[i * 3 + 1] = s.y + s.vy * k;
          a[i * 3 + 2] = s.z + s.vz * k;
        });
        storm.geometry.attributes.position.needsUpdate = true;
      },
    });
  }
  const tick0 = site.tick;
  site.tick = (dt, t) => {
    tick0(dt, t);
    const P = site.P;
    if (P.flags.callNext && site.inside() && P.free()) {
      P.flags.callNext = false;
      P.play({ id: 'call', T: C.S2_CALL_T, lines: L.call, shots: [{ at: 0, p: [0, 4, 40], l: [0, 80, -300], p2: [0, 6, 30] }], onEnd: () => P.portal('base:home') });
    }
  };
  return site;
}

function lightPlace(ctx, S) {
  const people = [];
  let lightG = null;
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE LIFT IS BEHIND YOU', skip: L.skip },
    light: { fog: [0xdfe4f0, 0.008], dir: [0, 0.6, -1], col: 0xfff6e0, i: 1.1, amb: 0x8a90a8, ambI: 0.9 },
    build(group, P) {
      const lit = [];
      lit.push(tint(box(24, 0.3, 80, 0, -0.15, -20), 0x2a3038), tint(box(24, 0.3, 80, 0, 12, -20), 0x1a2028));
      for (const s of [-1, 1]) lit.push(tint(box(0.4, 12, 80, s * 12, 6, -20), 0x3a4048));
      group.add(mergedMesh(lit, litMat(0x0a0c10)));
      lightG = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
      lightG.position.set(0, 6, -59.8);
      group.add(lightG, (() => { const s = glowSprite(0xfff8e8, 60, 0.9); s.position.set(0, 6, -58); return s; })());
      return { floorYAt: (x, z) => (Math.abs(x) < 11.5 && z > -59 && z < 19 ? 0 : -Infinity), spawn: [0, 14, Math.PI], exit: [0, 18], places: { light: [0, -54] } };
    },
    enter(P) {
      for (const p of people.splice(0)) P.group.remove(p.rig.group);
      const crew = shipCrew(ctx).map((c) => c.id);
      if (ioneAboard(ctx.season)) crew.push('ione');
      crew.forEach((id, i) => {
        const r = id === 'ione' ? envoyRig() : captainRig(id);
        const s = i % 2 ? 1 : -1;
        const p = person(r, s * 4, -8 - i * 9, s > 0 ? -Math.PI / 2 : Math.PI / 2, { captain: id !== 'ione' });
        p.id = id;
        P.group.add(r.group);
        people.push(p);
      });
      if (!people.length) P.later(L.alone);
    },
    update(P, d, t) {
      for (const p of people) p.tick(d, t, P.walker);
    },
    tickScene(P, d, t) {
      for (const p of people) p.tick(d, t, null);
    },
    tick(P) {
      if (S.stage() !== 'dined') return;
      for (const p of people) {
        if (S.get(`g_${p.id}`) || !P.near(p.x, p.z, 4)) continue;
        S.set(`g_${p.id}`, true);
        p.talking = true;
        const short = p.id === 'ione' ? 'IONE' : CAPTAINS.find((c) => c.id === p.id)?.short;
        chapterHud.say(`${short} — ${L.goodbye[p.id]}`, 7);
        break;
      }
      if (P.near(0, -54, 5) && P.quiet()) {
        const how = ctx.season.get(KEY) || 'released';
        P.play({
          id: 'into', T: C.S2_INTO_T, lines: L.into,
          shots: [{ at: 0, p: [3, 2.2, -40], l: [0, 6, -60], p2: [1.5, 2, -46] }, { at: 7, p: [0, 2, -30], l: [0, 2, -60] }],
          pose: (u) => chapterHud.white(ease(C.S2_INTO_T - 4, C.S2_INTO_T, u)),
          onEnd() {
            chapterHud.white(0);
            ctx.fixed.resolve('goes', how, {});
            S.advance('done');
            P.portal('base:bridge');
          },
        });
      }
    },
    mark: () => (S.stage() === 'dined' ? { x: 0, z: -54, label: L.marks.light } : null),
    panel: () => (S.stage() === 'dined' ? L.hud.light : null),
  });
  return site;
}

function deckGuest(ctx, S) {
  const g = guest({
    active: () => S.reached('terms') && S.before('done'),
    consoles: (site) => [{ x: site.spawn.x + 3.2, y: 0, z: site.spawn.z + 1.5, r: 1.7, prompt: L.prompts.light, off: () => !S.reached('dined'), use: () => ((g.site().portal = 'leave:light'), null) }],
    dinner(here) {
      if (S.stage() !== 'terms') return null;
      const crew = CAPTAINS.filter((c) => here.includes(c.id));
      const lines = [];
      for (const [sec, l] of L.dinner) {
        const by = crew.find((c) => c.id === l.by) || crew[0];
        if (by) lines.push([sec, by.id, by.id !== l.by && l.other && l.other[by.id] ? l.other[by.id] : l.text]);
      }
      if (!crew.length) lines.push([2.2, null, L.dinnerAlone]);
      return {
        rig: { group: new THREE.Group() }, T: C.S2_DINNER_T, lines,
        done() {
          S.advance('dined');
          chapterHud.say(L.dinnerEnd, 6);
          return 'leave:light';
        },
      };
    },
  });
  return g;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createLeaveSystem(ctx) {
  const { season, fixed } = ctx;
  let G = null;
  return createS2System(ctx, {
    id: L.id, stages: LEAVE_STAGES, key: KEY,
    docks: (S) => [{ id: 'crown', label: L.dock.label, pos: [-18000, -4000, -20000], site: crownPlace(ctx, S), radius: 900, hover: 200, approach: L.dock.approach, welcome: L.dock.welcome, dockLabel: L.dock.dockLabel, color: '#dfe8ff' }],
    places: { light: (S) => lightPlace(ctx, S) },
    aboard(S, room) {
      if (room === 'deck') return (G || (G = deckGuest(ctx, S))).active() ? G : null;
      return null;
    },
    talk: (S, id) => (S.reached('done') ? null : L.talk[id] || null),
    debrief(S) {
      const D = L.debrief, X = D.lines;
      return { title: D.title, complete: D.complete, lines: [X.open, ...X.body, X[season.get(KEY) || 'released'], X.gone, X.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = LEAVE_STAGES.indexOf(s);
      if (i >= 1) fixed.forecast('goes');
      if (i >= LEAVE_STAGES.indexOf('released')) for (let k = 0; k < 3; k++) S.set(`l${k}`, true);
      if (i >= LEAVE_STAGES.indexOf('terms')) season.decide(KEY, opt || season.get(KEY) || 'released');
      else season.set(KEY, null);
      if (s === 'done') fixed.resolve('goes', season.get(KEY), {});
    },
    state: () => ({ terms: season.get(KEY), event: fixed.outcome('goes') }),
  });
}
