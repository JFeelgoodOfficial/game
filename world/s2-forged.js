// The Forged Forecast: Season 2, chapter 7 (GDD 5.7.10; plans/season-2-arc.md).
// The first chapter told by the pilot's log.
//
// The war is being lost by its own numbers. To bring the rival in, Lux (or,
// with her gone, the port's war commander) forges a forecast showing the
// collective turning on them. Each step makes the next easier. When the
// rival's envoy sees through it, his ship is lost, and the pilot works out
// who arranged it.
//
//   aboard       the crew deck (world/basedeck.js guest): a console at the
//                pilot's desk, E — RECORD A LOG, through to his quarters as the
//                log tells it
//   the log      `forged:log`, under the pause: his quarters (a desk, a bed, a
//                window), and through the far door, the forgery itself, rendered
//                in glass the way the rival shows forecasts: three things to walk
//                through. Each entry at the desk plays what it describes.
//
// Stages, forward only: arrived, forecast, log1, walked, log3, decided, done.
// The decision is `s2.c7.told`: 'told' | 'kept', and resolves the fixed event
// `alliance` with it. How the rival came out of Season 1 (`merger`: blind or
// curious) changes the first entry.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { isDialogueOpen } from '../src/dialogue.js';
import { chime, uiSound } from '../src/sfx.js';
import {
  createS2Place, createS2System, guest, figure, captainRig, person, starSky, glowSprite, shipCrew,
  tint, box, cyl, mergedMesh, litMat, glowMat, mulberry32, ease,
} from './s2-kit.js';
import { FORGED as F } from './s2-forged-words.js';
import { SEASON2_NAMES as N2 } from './season2-names.js';

export const FORGED_STAGES = ['arrived', 'forecast', 'log1', 'walked', 'log3', 'decided', 'done'];
const KEY = 's2.c7.told';
const DESK = [3.2, -2.6];
const WIN = [0, -4.6];
const FUT = [[-10, -24], [8, -34], [-4, -48]];
const DOOR = [-4, -4.4];

function logPlace(ctx, S) {
  const { season, fixed } = ctx;
  let forecastOpen = false, forger = null, voiceOpen = false, asked = false;
  const forgerIsLux = () => shipCrew(ctx).some((c) => c.id === 'lux');
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE DOOR TO THE DECK IS BEHIND YOU', skip: F.skip },
    light: { fog: null, dir: [0.2, 0.6, 0.8], col: 0xffd8b0, i: 1.3, amb: 0x8a8aa8, ambI: 1.0 },
    build(group, P) {
      const lit = [], glw = [];
      // the quarters: a floor, three walls, the window wall of glass onto the stars
      lit.push(tint(box(12, 0.2, 10, 0, -0.1, 0), 0x3a3440));
      for (const [x, z, w, d] of [[-6, 0, 0.3, 10], [6, 0, 0.3, 10], [0, 5, 12, 0.3]]) lit.push(tint(box(w, 4, d, x, 2, z), 0x4a4458));
      lit.push(tint(box(2.4, 0.9, 1.2, DESK[0], 0.45, DESK[1] - 0.6), 0x6a5040), tint(box(2.6, 0.6, 4, -3.6, 0.3, 2.6), 0x8a7a9a));
      glw.push(tint(box(1.0, 0.6, 0.06, DESK[0], 1.2, DESK[1] - 1.1), 0x9fe8ff, 1.2));
      lit.push(tint(box(4, 0.1, 0.1, DOOR[0], 3.2, DOOR[1]), 0x8a8aa8));
      group.add(mergedMesh(lit, litMat(0x0c0a10)), mergedMesh(glw, glowMat()));
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), new THREE.MeshBasicMaterial({ color: 0x1a2a40, transparent: true, opacity: 0.25, depthWrite: false, fog: false }));
      pane.position.set(0, 2, -5);
      group.add(pane, starSky(2000, 1200, 0x70a));
      // the forgery, beyond the door: the future, in glass
      const floor = P.glass.track(new THREE.Mesh(new THREE.PlaneGeometry(40, 56).rotateX(-Math.PI / 2), P.glass.mat({ seed: 0.31, scale: 3, keep: 0.5, fall: 0.2 })));
      floor.position.set(0, 0, -34);
      group.add(floor);
      FUT.forEach(([x, z], i) => {
        const c = i === 0 ? P.glass.crown({ r: 5, n: 8, len: 5, seed: 30, beams: false, starR: 0.6 }) : i === 1 ? P.glass.encased(0x7c0 + i, 'futures', 2.6) : P.glass.shard(5, 1.4, mulberry32(77), { seed: 0.9, scale: 0.3 });
        c.position.set(x, i === 0 ? 4 : i === 2 ? 2.4 : 0, z);
        group.add(c);
      });
      forger = person(figure(0x3a3a11, 'concourse', 1.1), WIN[0] - 2, WIN[1] + 1, Math.PI, { turn: true });
      group.add(forger.rig.group);
      P.flags.luxRig = null;
      return {
        floorYAt: (x, z) => ((Math.abs(x) < 5.6 && z > -4.6 && z < 4.6) || (Math.abs(x - DOOR[0]) < 1.6 && z <= -4.4 && z > -6.2) || (Math.abs(x) < 19 && z <= -6 && z > -61) ? 0 : -Infinity),
        spawn: [1.5, 1.6, Math.PI], exit: [0, 4.4], star: [0, 10, -34],
        places: { desk: [DESK[0], DESK[1] + 0.8], future: FUT, door: DOOR },
      };
    },
    enter(P) {
      forecastOpen = false;
      voiceOpen = false;
      asked = false;
      // whoever forged it stands by the window: Lux, or the commander if she is gone
      if (forgerIsLux()) {
        if (!P.flags.luxRig) {
          P.flags.luxRig = person(captainRig('lux'), WIN[0] - 2, WIN[1] + 1, Math.PI, { captain: true });
          P.group.add(P.flags.luxRig.rig.group);
        }
        P.flags.luxRig.rig.group.visible = true;
        forger.rig.group.visible = false;
      } else {
        forger.rig.group.visible = true;
        if (P.flags.luxRig) P.flags.luxRig.rig.group.visible = false;
      }
    },
    update(P, d, t) {
      const f = forgerIsLux() && P.flags.luxRig ? P.flags.luxRig : forger;
      f.tick(d, t, P.walker);
    },
    tickScene(P, d, t) {
      const f = forgerIsLux() && P.flags.luxRig ? P.flags.luxRig : forger;
      f.tick(d, t, P.walker);
    },
    consoles: (P) => [
      { x: DESK[0], y: 0, z: DESK[1] + 0.8, r: 1.6, prompt: F.prompts.log, off: () => !P.quiet() || !['forecast', 'walked', 'log3'].includes(S.stage()) || (S.stage() === 'log3' && asked), use: () => (entry(P), null) },
      { x: 0, y: 0, z: 4.4, r: 1.0, prompt: F.prompts.back, off: () => !P.quiet(), use: () => (P.portal(S.reached('done') ? 'base:bridge' : 'base:deck'), null) },
    ],
    tick(P) {
      const st = S.stage();
      if (st === 'arrived' && !forecastOpen && !isDialogueOpen()) {
        forecastOpen = true;
        P.open(fixed.forecast('alliance'), () => {
          forecastOpen = false;
          S.advance('forecast');
        });
      }
      if (st === 'log1' && !voiceOpen && !isDialogueOpen()) {
        const i = FUT.findIndex(([x, z], k) => !S.get(`f${k}`) && P.near(x, z, 6));
        if (i >= 0) {
          voiceOpen = true;
          chime(240 + i * 50);
          P.open({ speaker: { name: 'The forecast', species: 'forged', cityId: 'A year from now' }, cine: { kind: 'comm', from: F.future[i].name }, lines: F.future[i].lines }, () => {
            voiceOpen = false;
            S.set(`f${i}`, true);
            if (FUT.every((f, k) => S.get(`f${k}`))) S.advance('walked');
          });
        }
      }
    },
    choice(P, tag) {
      const opt = tag === 's2c7:tell' ? 'told' : tag === 's2c7:keep' ? 'kept' : null;
      if (!opt || S.stage() !== 'log3') return null;
      S.decide(KEY, opt, 'forged:log');
      fixed.resolve('alliance', opt, { forger: forgerIsLux() ? 'lux' : 'commander' });
      S.advance('decided');
      uiSound('engage');
      P.flags.endNext = opt;
      return null;
    },
    mark(P) {
      const st = S.stage();
      if (st === 'log1') {
        const i = FUT.findIndex((f, k) => !S.get(`f${k}`));
        return i >= 0 ? { x: FUT[i][0], z: FUT[i][1], label: F.marks.future } : null;
      }
      return ['forecast', 'walked', 'log3'].includes(st) ? { x: DESK[0], z: DESK[1] + 0.6, label: F.marks.desk } : null;
    },
    panel() {
      const st = S.stage();
      if (st === 'log1') return F.hud.walk;
      if (st === 'done') return F.hud.done;
      return ['forecast', 'walked', 'log3'].includes(st) ? F.hud.quarters : null;
    },
  });
  // an entry at the desk: what it tells is played
  const deskShot = [{ at: 0, p: [DESK[0] + 1.6, 1.8, DESK[1] + 2.6], l: [DESK[0], 1.2, DESK[1] - 1], p2: [DESK[0] + 0.8, 1.6, DESK[1] + 1.4] }];
  const winShot = { at: 6, p: [WIN[0] + 1, 1.8, WIN[1] + 3.6], l: [WIN[0] - 2, 1.7, WIN[1] + 1], p2: [WIN[0], 1.8, WIN[1] + 2.6] };
  const futShot = { at: 7, p: [6, 4, -16], l: [-4, 2, -40], p2: [-2, 3, -22] };
  function entry(P) {
    const st = S.stage();
    if (st === 'forecast') {
      const lux = forgerIsLux();
      const blind = fixed.outcome('merger')?.how !== 'curious';
      P.play({ id: 'log1', T: C.S2_LOG_T, lines: lux ? (blind ? F.logs[0].blind : F.logs[0].curious) : F.logs[0].marshal, shots: [...deskShot, winShot], onEnd: () => P.play({ id: 'log2', T: C.S2_LOG_T, lines: F.logs[1], shots: [...deskShot, futShot], onEnd: () => S.advance('log1') }) });
    } else if (st === 'walked') {
      P.play({ id: 'log3', T: C.S2_LOG_T, lines: F.logs[2], shots: [...deskShot, futShot, { at: 15, p: [0, 30, -20], l: [0, 0, -50] }], onEnd: () => S.advance('log3') });
    } else if (st === 'log3') {
      asked = true;
      season.offer(KEY, 'forged:log', { stage: 'log3' });
      const lux = forgerIsLux();
      const speaker = lux ? { name: 'Floor Manager Brandi Lux', species: 'Wavemall Prime', cityId: 'His quarters' } : { name: `The ${N2.commander}`, species: 'war commander of the port', cityId: 'His quarters' };
      P.open({ speaker, cine: true, lines: [F.logs[3][0][1].text, ...(lux ? F.confront.lux : F.confront.marshal)], offer: P.choice(F.confront.prompt, [[F.confront.tell, 's2c7:tell'], [F.confront.keep, 's2c7:keep']]) }, () => {
        if (S.stage() === 'log3') asked = false;
      });
    }
  }
  const tick0 = site.tick;
  site.tick = (dt, t) => {
    tick0(dt, t);
    const P = site.P;
    if (P.flags.endNext && site.inside() && P.quiet()) {
      const opt = P.flags.endNext;
      P.flags.endNext = null;
      P.play({ id: 'end', T: C.S2_LOG_END_T, lines: F.ending[opt], shots: [...deskShot, { at: 9, p: [0, 2, 3.4], l: [0, 2, -10] }], onEnd: () => { S.advance('done'); P.portal('base:bridge'); } });
    }
  };
  return site;
}

function deckGuest(ctx, S) {
  const g = guest({
    active: () => S.before('done'),
    consoles: (site) => {
      const q = site.places?.quarters?.pilot || [-16.5, 0, -6.4];
      return [{ x: q[0] + 3.2, y: 0, z: q[2] - 1.6, r: 1.6, prompt: F.prompts.quarters, use: () => ((g.site().portal = 'forged:log'), null) }];
    },
  });
  return g;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createForgedSystem(ctx) {
  const { season, fixed } = ctx;
  let G = null;
  return createS2System(ctx, {
    id: F.id, stages: FORGED_STAGES, key: KEY, unsaved: { decided: 'log3' },
    places: { log: (S) => logPlace(ctx, S) },
    aboard(S, room) {
      if (room === 'deck') return (G || (G = deckGuest(ctx, S))).active() ? G : null;
      return null;
    },
    talk: (S, id) => (S.reached('done') ? null : F.talk[id] || null),
    debrief(S) {
      const D = F.debrief, X = D.lines;
      const who = fixed.outcome('alliance')?.detail?.forger === 'commander' ? X.marshal : X.lux;
      return { title: D.title, complete: D.complete, lines: [X.open, who, X[season.get(KEY) || 'kept'], X.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = FORGED_STAGES.indexOf(s);
      if (i >= 1) fixed.forecast('alliance');
      if (i >= FORGED_STAGES.indexOf('walked')) for (let k = 0; k < 3; k++) S.set(`f${k}`, true);
      if (i >= FORGED_STAGES.indexOf('decided')) {
        const o = opt || season.get(KEY) || 'kept';
        season.decide(KEY, o);
        fixed.resolve('alliance', o, { forger: 'lux' });
      } else season.set(KEY, null);
    },
    state: () => ({ told: season.get(KEY), event: fixed.outcome('alliance') }),
  });
}
