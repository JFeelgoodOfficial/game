// The wormhole breaks: Season 2, chapter 8 (GDD 5.7.10; plans/season-2-arc.md).
//
// The offensive into the collective's space is finally working. At the same
// moment the hardliners' envoy reaches the wormhole with glass and seals its
// mouth: those inside go silent, the ring freezes over, and Marrow, who was in
// the choir hall, is killed (with Marrow already gone, the Choir's eldest). The
// pilot chooses beforehand where to be. Marrow dies either way.
//
//   the bridge   a console (world/basebridge.js guest): the forecast, then the
//                choice: AT THE HEAD OF THE OFFENSIVE or AT THE WORMHOLE
//   the front    `breaks:front`, under the pause: the prow in battle, as in
//                chapter 2, and then what happens far away, seen from it
//   the hall     `breaks:hall`: the choir hall's nave, the rose, the ring in it,
//                Marrow; the envoy, the glass, the beam's last sweep
//
// Stages, forward only: arrived, decided, ended, done. `s2.c8.where`:
// 'front' | 'hall'. The fixed event `chonga` is resolved with it (detail `who`:
// 'marrow' | 'eldest'); Marrow is lost for good (chapter.hz.lose). If the pilot
// said seven in chapter 4 (`s2.c4.said`), that is how the envoy found the way.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { openDialogue, isDialogueOpen } from '../src/dialogue.js';
import { chime, uiSound } from '../src/sfx.js';
import {
  createS2Place, createS2System, guest, prowSet, figure, captainRig, person, glowSprite, starSky, shipCrew,
  tint, box, cyl, mergedMesh, litMat, glowMat, mulberry32, ease,
} from './s2-kit.js';
import { BREAKS as B } from './s2-breaks-words.js';

export const BREAKS_STAGES = ['arrived', 'decided', 'ended', 'done'];
const KEY = 's2.c8.where';
const ROSE = [0, 8, -40];

// the ring, and the glass that closes over it from the rim inward (k 0..1)
function freezingRing(P, R) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.06, 10, 80), new THREE.MeshBasicMaterial({ color: 0x9fc8ff, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
  const bands = [];
  for (let i = 0; i < 8; i++) {
    const r1 = R * (1 - i / 8), r0 = R * (1 - (i + 1) / 8);
    const m = P.glass.track(new THREE.Mesh(new THREE.RingGeometry(Math.max(0.001, r0), r1, 64), P.glass.mat({ seed: 0.1 * i, scale: R / 20, keep: 0.9, mind: 0.4 })));
    m.visible = false;
    g.add(m);
    bands.push(m);
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.04, R * 0.1, R * 5, 10, 1, true).translate(0, R * 2.5, 0).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  g.add(beam);
  return {
    g,
    set(k, flash) {
      bands.forEach((b, i) => (b.visible = k * 8 > i));
      beam.material.opacity = flash;
    },
  };
}

// who dies here: Marrow, or with her gone, the Choir's eldest
const victim = (ctx) => (shipCrew(ctx).some((c) => c.id === 'marrow') || (!ctx.chapter.lost('marrow') && ctx.voyage.away('marrow')) ? 'marrow' : 'eldest');
function end(ctx, S, P) {
  const who = victim(ctx);
  if (who === 'marrow') ctx.chapter.hz.lose('marrow');
  ctx.fixed.resolve('chonga', ctx.season.get(KEY) || 'front', { who });
  S.advance('ended');
}

function frontPlace(ctx, S) {
  let prow = null, ring = null, said = 0;
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE BRIDGE IS BEHIND YOU', skip: B.skip },
    light: { fog: null, dir: [-0.8, 0.25, -0.5], col: 0xbfd8ff, i: 0.5, amb: 0x2a3448, ambI: 0.5 },
    build(group, P) {
      prow = prowSet(P, group, { ships: 44, crowns: 8, seed: 0x8f1, R: 1500 });
      ring = freezingRing(P, 260);
      ring.g.position.set(1400, 500, -2400);
      ring.g.lookAt(0, 0, 0);
      group.add(ring.g);
      return { floorYAt: (x, z) => (x * x + z * z < 8.4 * 8.4 || (Math.abs(x) < 1.8 && z > 0 && z < 14.5) ? 0 : -Infinity), spawn: [0, 3, Math.PI], exit: [0, 12], star: [0, 0, -900], places: { deck: [0, 3] } };
    },
    consoles: (P) => [{
      get x() { return P.walker ? P.walker.x : 1e6; }, y: 0, get z() { return P.walker ? P.walker.z : 1e6; }, r: 3, prompt: B.prompts.fire,
      off: () => S.stage() !== 'decided' || !!P.scene || prow.aimed() < 0,
      use() {
        const i = prow.aimed();
        if (i >= 0 && prow.shoot(i)) uiSound('engage');
        return null;
      },
    }],
    enter(P) {
      said = prow.field.sweeps();
      ring.set(S.reached('ended') ? 1 : 0, 0);
      if (S.stage() === 'decided') P.play({ id: 'front', T: C.S2_BATTLE_T, lines: B.front.open, shots: [{ at: 0, p: [3, 3, 6], l: [0, -40, -900], p2: [0, 2.4, 2] }] });
    },
    update(P, d, t) {
      prow.update(d, t);
    },
    tick(P) {
      if (S.stage() !== 'decided') return;
      if ((prow.broken() >= C.S2_FRONT_HITS || prow.field.sweeps() - said >= C.S2_BATTLE_SWEEPS) && P.quiet()) {
        const who = victim(ctx);
        P.play({
          id: 'won', T: C.S2_WON_T, lines: B.front.won,
          shots: [{ at: 0, p: [0, 20, 30], l: [0, -60, -900] }, { at: 5, p: [0, 3, 2], l: [1400, 500, -2400], p2: [0, 4, -40] }],
          pose(u) {
            ring.set(ease(8, 16, u), u > 13 && u < 14.5 ? 1 - Math.abs(u - 13.75) * 1.3 : 0);
          },
          onEnd() {
            const L = B.front.last;
            P.open({ speaker: who === 'marrow' ? { name: 'Cantor Ilse Marrow', species: 'Saturnia', cityId: 'The Choir Hall' } : { name: 'The eldest of the Choir', species: 'of the Pulsar Choir', cityId: 'The Choir Hall' }, cine: { kind: 'comm', from: L.from }, lines: who === 'marrow' ? L.lines : L.eldest }, () => {
              end(ctx, S, P);
              S.advance('done');
              P.portal('base:bridge');
            });
          },
        });
      }
    },
    panel: () => (S.stage() === 'decided' ? `${B.hud.front}\n${B.hud.broken}${prow.broken()} / ${C.S2_FRONT_HITS}` : null),
    info: () => ({ broken: prow.broken(), sweeps: prow.field.sweeps() }),
  });
  site.P.flags.prow = () => prow;
  return site;
}

function hallPlace(ctx, S) {
  let her = null, ring = null, envoy = null, talked = false;
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE HALL\'S DOOR', skip: B.skip },
    light: { fog: [0x101420, 0.006], dir: [0, 0.4, -1], col: 0xc8d8ff, i: 0.9, amb: 0x5a6488, ambI: 0.8 },
    build(group, P) {
      const lit = [], glw = [];
      lit.push(tint(box(24, 0.4, 80, 0, -0.2, -10), 0x8a8a96));
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
        lit.push(tint(box(1, 22, 1, s * 11, 11, 20 - i * 9), 0xb8b8c8));
        lit.push(tint(new THREE.TorusGeometry(11, 0.5, 6, 20, Math.PI).translate(0, 22, 20 - i * 9), 0xb8b8c8));
      }
      lit.push(tint(new THREE.TorusGeometry(9, 0.6, 8, 48).translate(ROSE[0], ROSE[1] + 4, ROSE[2] - 4), 0xc8c8d8));
      group.add(mergedMesh(lit, litMat(0x0c0e14)), starSky(2200, 1200, 0x8a1));
      ring = freezingRing(P, 160);
      ring.g.position.set(0, 60, -700);
      group.add(ring.g);
      const who = victim(ctx);
      her = person(who === 'marrow' ? captainRig('marrow') : figure(0xe1de5, 'choir', 1), 2, -6, Math.PI, { captain: who === 'marrow' });
      group.add(her.rig.group);
      envoy = person(figure(0x6e7e1, 'remnant', 1.08), 0, 30, Math.PI, { turn: false });
      envoy.rig.group.visible = false;
      group.add(envoy.rig.group);
      return { floorYAt: (x, z) => (Math.abs(x) < 11 && z > -42 && z < 28 ? 0 : -Infinity), spawn: [0, 18, Math.PI], exit: [0, 26], star: [0, 60, -700], places: { her: [2, -6], rose: [ROSE[0], ROSE[2] + 4] } };
    },
    npcs: (P) => [{ get x() { return her.rig.group.position.x; }, y: 0, get z() { return her.rig.group.position.z; }, h: 2.4, talk() {
      const who = victim(ctx);
      talked = true;
      return P.talk(who === 'marrow' ? { name: 'Cantor Ilse Marrow', species: 'Saturnia', cityId: 'The Choir Hall' } : { name: 'The eldest of the Choir', species: 'of the Pulsar Choir', cityId: 'The Choir Hall' }, who === 'marrow' ? B.hall.her : B.hall.eldest);
    } }],
    enter() {
      talked = false;
      ring.set(S.reached('ended') ? 1 : 0, 0);
      envoy.rig.group.visible = false;
    },
    update(P, d, t) {
      her.tick(d, t, P.walker);
      envoy.tick(d, t, null);
    },
    tickScene(P, d, t) {
      her.tick(d, t, null);
      envoy.tick(d, t, null);
    },
    tick(P) {
      if (S.stage() !== 'decided') return;
      // she walks to the rose once talked to, and he goes with her
      if (talked) {
        const g = her.rig.group.position;
        const dz = ROSE[2] + 5 - g.z;
        if (Math.abs(dz) > 0.3) {
          g.z += Math.sign(dz) * Math.min(Math.abs(dz), 0.06);
          her.mode = 'walk';
        } else her.mode = 'idle';
      }
      if (talked && P.near(ROSE[0], ROSE[2] + 5, 5) && Math.abs(her.rig.group.position.z - (ROSE[2] + 5)) < 0.5 && P.quiet()) {
        const who = victim(ctx);
        const lines = [...B.hall.freeze];
        if (ctx.season.get('s2.c4.said') === 'seven') lines.push([16, B.hall.seven]);
        lines.sort((a, b) => a[0] - b[0]);
        envoy.rig.group.visible = true;
        P.play({
          id: 'freeze', T: C.S2_FREEZE_T, lines,
          shots: [{ at: 0, p: [4, 3, -20], l: [0, 2, 28], p2: [3, 2.6, -26] }, { at: 6, p: [0, 3, -30], l: [0, 60, -700], p2: [0, 4, -34] }, { at: 18, p: [3, 1.8, ROSE[2] + 9], l: [her.rig.group.position.x, 1.2, her.rig.group.position.z] }],
          pose(u) {
            envoy.rig.group.position.z = 28 - ease(0, 7, u) * 30;
            envoy.mode = u < 7 ? 'walk' : 'idle';
            ring.set(ease(7, 14, u), u > 13 && u < 15 ? 1 - Math.abs(u - 14) : 0);
            if (u > 19) her.rig.group.rotation.x = -ease(19, 22, u) * 1.3;
          },
          onEnd() {
            P.open(P.talk(who === 'marrow' ? { name: 'Cantor Ilse Marrow', species: 'Saturnia', cityId: 'The Choir Hall' } : { name: 'The eldest of the Choir', species: 'of the Pulsar Choir', cityId: 'The Choir Hall' }, who === 'marrow' ? B.hall.death : B.hall.eldestDeath), () => {
              end(ctx, S, P);
              S.advance('done');
              P.portal('base:bridge');
            });
          },
        });
      }
    },
    mark: () => (S.stage() !== 'decided' ? null : talked ? { x: ROSE[0], z: ROSE[2] + 5, label: B.marks.rose } : { x: 2, z: -6, label: B.marks.her }),
    panel: () => (S.stage() === 'decided' ? B.hud.hall : null),
  });
  return site;
}

function bridgeGuest(ctx, S) {
  const { season, fixed } = ctx;
  const g = guest({
    active: () => S.before('done'),
    consoles: () => [{ x: 0, y: 0, z: 2.4, r: 1.8, prompt: B.prompts.where, use() {
      if (S.reached('decided')) {
        g.site().portal = season.get(KEY) === 'hall' ? 'breaks:hall' : 'breaks:front';
        return null;
      }
      const ask = () => {
        season.offer(KEY, 'base:bridge', { stage: 'arrived' });
        const eldest = victim(ctx) === 'eldest';
        openDialogue({ speaker: B.where.speaker, cine: true, lines: eldest ? B.where.eldestLines : B.where.lines, offer: { kind: 'choice', prompt: B.where.prompt, options: [{ label: B.where.front, outcomeTag: 'front' }, { label: B.where.hall, outcomeTag: 'hall' }] } }, {
          onOffer(o) {
            if (o.kind !== 'choice' || S.stage() !== 'arrived') return null;
            S.decide(KEY, o.outcomeTag, 'base:bridge');
            S.advance('decided');
            uiSound('engage');
            const site = g.site();
            if (site) site.portal = o.outcomeTag === 'hall' ? 'breaks:hall' : 'breaks:front';
            return null;
          },
        });
      };
      if (!fixed.shown('chonga')) openDialogue(fixed.forecast('chonga'), { onClose: () => setTimeout(ask, 60) });
      else ask();
      return null;
    } }],
  });
  return g;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createBreaksSystem(ctx) {
  const { season, fixed } = ctx;
  let G = null;
  return createS2System(ctx, {
    id: B.id, stages: BREAKS_STAGES, key: KEY, unsaved: { decided: 'arrived' },
    places: { front: (S) => frontPlace(ctx, S), hall: (S) => hallPlace(ctx, S) },
    aboard(S, room) {
      if (room === 'bridge') return (G || (G = bridgeGuest(ctx, S))).active() ? G : null;
      return null;
    },
    talk: (S, id) => (S.reached('done') ? null : B.talk[id] || null),
    debrief(S) {
      const D = B.debrief, X = D.lines;
      const ev = fixed.outcome('chonga');
      const rows = [X.open, ...X.body, X[ev?.detail?.who || 'marrow'], X[season.get(KEY) || 'front']];
      if (season.get('s2.c4.said') === 'seven') rows.push(X.seven);
      rows.push(X.close);
      return { title: D.title, complete: D.complete, lines: rows, nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = BREAKS_STAGES.indexOf(s);
      if (i >= 1) {
        fixed.forecast('chonga');
        season.decide(KEY, opt || season.get(KEY) || 'front');
      } else season.set(KEY, null);
      if (i >= BREAKS_STAGES.indexOf('ended')) fixed.resolve('chonga', season.get(KEY), { who: 'marrow' });
    },
    state: () => ({ where: season.get(KEY), event: fixed.outcome('chonga'), marrowLost: ctx.chapter.lost('marrow') }),
  });
}
