// The Listener: Season 2, chapter 3 (GDD 5.7.10; plans/season-2-arc.md).
//
// Grief. The pilot takes the freighter alone into the wormhole in the Pulsar
// Choir's system. Those who live in it live in all their moments at once; to
// them he is a strange thing that moves through time one way. They show him
// his life as rooms standing side by side, and he keeps walking back to the
// Choir. Explaining why to them is how he understands it himself.
//
//   the mouth    a dock in the world: a ledge at the edge of a ring of bent
//                starlight, the pulsar's beam sweeping into it. Whoever came
//                along waits at the freighter: he goes in alone.
//   within       `listener:within`, under the pause: five rooms from the saga
//                (world/s2-kit.js tableau) in a light from nowhere. Each other
//                room opens only once he has walked back to the Choir.
//
// Stages, forward only: arrived, forecast, within (four rooms, four returns),
// understood, decided, done. The fixed event `listener` is resolved by the
// decision (season fact `s2.c3.listener`: 'accepted' | 'declined'); the Choir
// names him either way.
//
// Science: a wormhole is a real solution of general relativity, and nothing
// known could hold one open. A pulsar beam through its throat is drawn, not
// claimed. Beings outside time are the saga's.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { isDialogueOpen } from '../src/dialogue.js';
import { chime, uiSound } from '../src/sfx.js';
import {
  createS2Place, createS2System, tableau, starSky, glowSprite, skyDome,
  tint, box, cyl, mergedMesh, padRing, litMat, glowMat, mulberry32, ease,
} from './s2-kit.js';
import { LISTENER as L } from './s2-listener-words.js';

export const LISTENER_STAGES = ['arrived', 'forecast', 'within', 'understood', 'decided', 'done'];
const KEY = 's2.c3.listener';
const PAD = [0, 40, 16];
const EDGE = [0, -26];

// the ring: bent starlight round nothing, and the beam going into it
function ringGroup(R, rng) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.07, 12, 96), new THREE.MeshBasicMaterial({ color: 0x9fc8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  g.add(ring);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(R * 0.96, 64), new THREE.MeshBasicMaterial({ color: 0x02030a, fog: false }));
  g.add(inner);
  const pts = [];
  for (let i = 0; i < 500; i++) {
    const a = rng() * Math.PI * 2, r = R * (1.02 + rng() * 0.25);
    pts.push(Math.cos(a) * r, Math.sin(a) * r, (rng() - 0.5) * R * 0.04);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xdfe8ff, size: 2.2, sizeAttenuation: false, fog: false })));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.05, R * 0.12, R * 6, 10, 1, true).translate(0, R * 3, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  g.add(beam);
  g.userData.beam = beam;
  return g;
}

function mouthPlace(ctx, S) {
  const { fixed } = ctx;
  let forecastOpen = false, ring = null;
  return createS2Place(ctx, {
    paused: false, crew: true, crewOff: true, where: L.dock.label, words: { leaveHint: L.dock.leaveHint, skip: L.skip },
    light: { amb: 0x8a9ab8, ambI: 0.9 },
    build(group, P) {
      const lit = [], glw = [];
      const rng = mulberry32(0x11e7);
      lit.push(tint(cyl(48, 30, 18, 0, -9, 10, 9), 0x3a3a44));
      for (let i = 0; i < 14; i++) lit.push(tint(new THREE.SphereGeometry(3 + rng() * 6, 5, 4).translate((rng() - 0.5) * 80, -2 - rng() * 6, 10 + (rng() - 0.5) * 70), 0x4a4a54));
      padRing(lit, glw, PAD[0], PAD[1], PAD[2], 0, 0x9fc8ff);
      for (let i = 0; i < 6; i++) glw.push(tint(box(0.4, 0.1, 0.4, -6 + i * 2.4, 0.1, EDGE[1] + 2), 0x9fc8ff, 1.5));
      group.add(mergedMesh(lit, litMat()), mergedMesh(glw, glowMat()));
      ring = ringGroup(320, rng);
      ring.position.set(0, 120, -420);
      group.add(ring);
      return {
        floorYAt: (x, z) => (Math.hypot(x, z - 10) < 46 ? 0 : -Infinity),
        spawn: [PAD[0] - 4, PAD[1] - 14, Math.PI], pad: PAD, star: [0, 120, -420],
        places: { pad: [PAD[0] - 4, PAD[1] - 14], edge: EDGE },
      };
    },
    consoles: (P) => [{ x: EDGE[0], y: 0, z: EDGE[1], r: 4, prompt: L.prompts.in, off: () => !S.reached('forecast') || S.reached('done') || !P.quiet(), use: () => (P.portal('listener:within'), null) }],
    enter() {
      forecastOpen = false;
    },
    update(P, d, t) {
      ring.userData.beam.material.opacity = Math.max(0, Math.sin(t * Math.PI * 0.5)) ** 12 * 0.6;
      ring.rotation.z += d * 0.02;
    },
    tick(P) {
      if (S.stage() === 'arrived' && !forecastOpen && !isDialogueOpen()) {
        forecastOpen = true;
        P.open(fixed.forecast('listener'), () => {
          forecastOpen = false;
          S.advance('forecast');
          for (const [, l] of L.arrive) P.later(l);
        });
      }
    },
    mark: () => (S.reached('forecast') && !S.reached('done') ? { x: EDGE[0], z: EDGE[1], label: L.marks.edge } : null),
    panel: () => (S.reached('done') ? L.hud.done : S.reached('forecast') ? L.hud.mouth : null),
  });
}

function withinPlace(ctx, S) {
  const { season, fixed } = ctx;
  const spots = [];
  let choirAt = null, voiceOpen = false, asked = false;
  const R = 34;
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE WAY OUT IS THE WAY YOU CAME', skip: L.skip },
    light: { fog: [0xdfe4f0, 0.004], dir: [0.2, 1, 0.3], col: 0xfff8f0, i: 1.0, amb: 0xdfe8ff, ambI: 1.25 },
    build(group, P) {
      group.add(skyDome(0xf4f0ff, 0xb8c8e8, 2400));
      const glow = new THREE.Mesh(new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf8f4ff, fog: false }));
      glow.position.y = -0.02;
      group.add(glow);
      L.rooms.forEach((r, i) => {
        const a = Math.PI * 0.5 + ((i + 1) / (L.rooms.length + 1)) * Math.PI * 2;
        const x = Math.cos(a) * R, z = -Math.sin(a) * R;
        const t = tableau(r.kind, P, 'lit', i + 1);
        t.position.set(x, 0, z);
        t.rotation.y = Math.atan2(x, z);
        group.add(t);
        spots.push({ x, z });
      });
      const t = tableau('choir', P, 'lit', 9);
      choirAt = { x: 0, z: -R };
      t.position.set(choirAt.x, 0, choirAt.z);
      group.add(t);
      // the dark room: the Choir's light is out
      const dark = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 12, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x1a1e2a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, fog: false }));
      dark.position.set(choirAt.x, 6, choirAt.z);
      group.add(dark);
      return {
        floorYAt: (x, z) => (x * x + z * z < 56 * 56 ? 0 : -Infinity),
        spawn: [0, 10, Math.PI], exit: [0, 50], star: [0, 40, 0],
        places: { choir: [0, -R], rooms: spots.map((s) => [+s.x.toFixed(1), +s.z.toFixed(1)]) },
      };
    },
    enter(P) {
      voiceOpen = false;
      asked = false;
      if (S.stage() === 'forecast') {
        S.advance('within');
        P.play({ id: 'open', T: C.S2_WITHIN_T, lines: L.open, shots: [{ at: 0, p: [0, 3, 16], l: [0, 2, -20], p2: [0, 2.4, 10] }, { at: 7, p: [30, 20, 30], l: [0, 0, 0], p2: [-30, 22, 30] }] });
      }
    },
    consoles: (P) => [{ x: 0, y: 0, z: 14, r: 3, prompt: L.prompts.out, off: () => !S.reached('done'), use: () => (P.portal('listener:mouth'), null) }],
    tick(P) {
      const st = S.stage();
      if (st === 'within' && !voiceOpen && !isDialogueOpen()) {
        const seen = S.get('rooms') || 0, back = S.get('returns') || 0;
        // a room opens once he has come back to the Choir from the last one
        if (seen === back && seen < L.rooms.length && P.near(spots[seen].x, spots[seen].z, 9)) {
          voiceOpen = true;
          chime(260 + seen * 40);
          P.open({ speaker: L.voice, cine: { kind: 'comm', from: L.rooms[seen].name }, lines: L.rooms[seen].lines }, () => {
            voiceOpen = false;
            S.set('rooms', seen + 1);
          });
        } else if (seen > back && P.near(choirAt.x, choirAt.z, 10)) {
          voiceOpen = true;
          const lines = back === 2 && fixed.outcome('choirfalls')?.how === 'dockmaster' ? [L.returns[2][0], L.returnsDock[0]] : L.returns[back];
          P.open({ speaker: L.voice, cine: { kind: 'comm', from: L.choir.name }, lines }, () => {
            voiceOpen = false;
            S.set('returns', back + 1);
            if (back + 1 >= L.rooms.length) {
              S.advance('understood');
              P.play({ id: 'understood', T: C.S2_UNDERSTOOD_T, lines: L.understood, shots: [{ at: 0, p: [6, 2.4, -20], l: [0, 4, -R], p2: [2, 2.2, -24] }, { at: 7, p: [0, 40, 30], l: [0, 0, -10], p2: [0, 26, 20] }] });
            }
          });
        }
      }
      if (st === 'understood' && !asked && P.quiet()) {
        asked = true;
        season.offer(KEY, 'listener:within', { stage: 'understood' });
        P.open({ speaker: L.voice, cine: { kind: 'comm', from: 'THE NAME' }, lines: L.ask.lines, offer: P.choice(L.ask.prompt, [[L.ask.yes, 's2c3:yes'], [L.ask.no, 's2c3:no']]) }, () => {
          if (S.stage() === 'understood') asked = false;
        });
      }
    },
    choice(P, tag) {
      const opt = tag === 's2c3:yes' ? 'accepted' : tag === 's2c3:no' ? 'declined' : null;
      if (!opt || S.stage() !== 'understood') return null;
      S.decide(KEY, opt, 'listener:within');
      fixed.resolve('listener', opt, {});
      S.advance('decided');
      uiSound('engage');
      return { speaker: L.voice, cine: { kind: 'comm', from: 'THE NAME' }, lines: L[opt] };
    },
    mark(P) {
      if (S.stage() !== 'within') return S.reached('done') ? { x: 0, z: 14, label: L.marks.edge } : null;
      const seen = S.get('rooms') || 0, back = S.get('returns') || 0;
      if (seen > back) return { x: choirAt.x, z: choirAt.z, label: L.marks.choir };
      return seen < spots.length ? { x: spots[seen].x, z: spots[seen].z, label: L.marks.room } : null;
    },
    panel() {
      if (S.stage() !== 'within') return S.reached('done') ? L.hud.done : null;
      const seen = S.get('rooms') || 0, back = S.get('returns') || 0;
      return `${seen > back ? L.hud.back : L.hud.within}\n${L.hud.rooms}${seen} / ${L.rooms.length}\n${L.hud.returns}${back}`;
    },
  });
  // the Choir names him: once the name has been answered, out of the light
  site.P.flags.named = () => {
    S.advance('done');
    site.P.open({ speaker: L.named.speaker, cine: { kind: 'comm', from: L.named.from }, lines: L.named.lines });
  };
  const tick0 = site.tick;
  site.tick = (dt, t) => {
    tick0(dt, t);
    if (S.stage() === 'decided' && site.P.quiet()) site.P.flags.named();
  };
  return site;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createListenerSystem(ctx) {
  const { season, fixed } = ctx;
  return createS2System(ctx, {
    id: L.id, stages: LISTENER_STAGES, key: KEY, unsaved: { decided: 'understood' },
    docks: (S) => [{ id: 'mouth', label: L.dock.label, pos: [-16000, 7000, 24000], site: mouthPlace(ctx, S), radius: 900, hover: 160, approach: L.dock.approach, welcome: L.dock.welcome, dockLabel: L.dock.dockLabel, color: '#9fc8ff' }],
    places: { within: (S) => withinPlace(ctx, S) },
    talk: (S, id) => (S.reached('done') ? null : L.talk[id] || null),
    debrief(S) {
      const D = L.debrief, X = D.lines;
      return { title: D.title, complete: D.complete, lines: [X.open, ...X.body, X[season.get(KEY) || 'declined'], X.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = LISTENER_STAGES.indexOf(s);
      if (i >= 1) fixed.forecast('listener');
      if (i >= LISTENER_STAGES.indexOf('understood')) {
        S.set('rooms', L.rooms.length);
        S.set('returns', L.rooms.length);
      }
      if (i >= LISTENER_STAGES.indexOf('decided')) {
        const o = opt || season.get(KEY) || 'accepted';
        season.decide(KEY, o);
        fixed.resolve('listener', o, {});
      } else season.set(KEY, null);
    },
    state: () => ({ listener: season.get(KEY), event: fixed.outcome('listener') }),
  });
}
