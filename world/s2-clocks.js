// Three Clocks: Season 2, chapter 10 (GDD 5.7.10; plans/season-2-arc.md).
//
// Inside the wormhole, outside time, the pilot moves between three times: the
// home system before any of it, with the friend who warned him; the present,
// on the light ship's bridge (the bridge itself: he is in the present while he
// stands on it); and a future aboard the light ship without him in it. In each
// there is a patch of sky where the stars are missing, larger in the past than
// in the present. Those inside put him on trial, with one question asked in
// each time. They are not judging what he has done: they are judging whether
// he can change how he thinks. The trial is passed when his last answer is not
// his first; until then, they ask again.
//
//   the bridge   a guest (world/basebridge.js): THE PAST, THE FUTURE, and THE
//                CHART (the present's question). The three clocks, top left,
//                run only in the time he is in (chapterHud.clocks), as in the dive.
//   the past     `clocks:past`, under the pause: a terrace at night, his friend
//   the future   `clocks:future`: the bridge, later; his seat empty
//
// A move in one time changes the others: what he answers in the future is what
// his friend in the past has heard of; what he answers in the past is what the
// future's crew have lived by.
//
// Stages, forward only: arrived, trial, judged, done. Answers are the season
// facts `s2.c10.past`, `.present`, `.future` (fight | run | make | listen),
// `s2.c10.first` the first given, `s2.c10.pass` true once passed.
//
// Science: the dark patch is false vacuum decay (plans/season-2-arc.md,
// "Toward Season 3"): a bubble whose wall moves at nearly the speed of light,
// so its light arrives almost with it. That it can be seen at all here is the
// wormhole's doing, which is the fiction.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { openDialogue, isDialogueOpen } from '../src/dialogue.js';
import { chime, uiSound } from '../src/sfx.js';
import {
  createS2Place, createS2System, guest, guestScenes, figure, captainRig, person, tableau, skyDome, starSky, shipCrew,
  tint, box, mergedMesh, litMat, ease,
} from './s2-kit.js';
import { CLOCKS as K } from './s2-clocks-words.js';

export const CLOCKS_STAGES = ['arrived', 'trial', 'judged', 'done'];
const TIMES = ['past', 'present', 'future'];
const BASE = { past: 9.3e8, present: 4.1e7, future: 2.2e9 }; // where each clock starts (seconds: years apart)
const HOLE = [0.3, 0.45, -1];

// the trial, shared by the three times
function trial(ctx, S) {
  const { season } = ctx;
  const ans = (t) => season.get(`s2.c10.${t}`);
  const tick = { past: 0, present: 0, future: 0 };
  const api = {
    ans,
    answered: () => TIMES.filter((t) => ans(t)).length,
    tick,
    run(t, d) {
      tick[t] += d;
      chapterHud.clocks(BASE.past + tick.past, BASE.present + tick.present, K.clocks.past, K.clocks.present, BASE.future + tick.future, K.clocks.future);
    },
    // the question, as a dialogue payload; `where`: the time it is asked in
    payload(where, speaker, before = []) {
      return {
        speaker: speaker || K.voice, cine: speaker ? true : { kind: 'comm', from: K.clocks[where] }, lines: [...before, ...K.question.lines],
        offer: { kind: 'choice', prompt: K.question.prompt, options: K.question.options.map(([id, label]) => ({ label, outcomeTag: `s2c10:${where}:${id}` })) },
      };
    },
    // an answer: returns a follow-up payload (asked again) or null
    answer(tag) {
      const m = /^s2c10:(\w+):(\w+)$/.exec(tag || '');
      if (!m || S.reached('judged')) return null;
      const [, where, a] = m;
      S.advance('trial');
      if (!season.get('s2.c10.first')) season.set('s2.c10.first', a);
      season.set(`s2.c10.${where}`, a);
      chime(260 + TIMES.indexOf(where) * 70);
      if (api.answered() < 3) return null;
      if (a !== season.get('s2.c10.first')) {
        season.set('s2.c10.pass', true);
        S.advance('judged');
        uiSound('engage');
        return null;
      }
      // the same mind, the same answer: asked again, here
      return api.payload(where, null, K.again);
    },
  };
  return api;
}

function pastPlace(ctx, S, T) {
  let buddy = null;
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE WAY BACK IS BEHIND YOU', skip: K.skip },
    light: { fog: [0x05060c, 0.004], dir: [0.3, 0.5, -0.8], col: 0xb8c8ff, i: 0.6, amb: 0x3a4468, ambI: 0.7 },
    build(group, P) {
      group.add(skyDome(0x02030a, 0x101830, 2400), starSky(2300, 2200, 0x9a57, { hole: HOLE, holeA: 0.42, upper: true }));
      const t = tableau('home', P, 'lit', 4);
      group.add(t);
      buddy = person(figure(0xb0dd1, 'terra', 1), 2.5, -1, Math.PI);
      group.add(buddy.rig.group);
      return { floorYAt: (x, z) => (Math.hypot(x, z) < 8.6 ? 0 : -Infinity), spawn: [0, 4, Math.PI], exit: [0, 7.5], places: { buddy: [2.5, -1] } };
    },
    npcs: (P) => [{ x: 2.5, y: 0, z: -1, h: 2.4, talk() {
      const fut = T.ans('future');
      const lines = [...K.past.lines, ...(fut ? [K.past.after[fut]] : [])];
      if (T.ans('past') || S.reached('judged')) return P.talk(K.past.buddy, lines);
      return T.payload('past', K.past.buddy, lines);
    } }],
    consoles: (P) => [{ x: 0, y: 0, z: 7, r: 1.6, prompt: K.prompts.back, off: () => !P.quiet(), use: () => (P.portal('base:bridge'), null) }],
    enter(P) {
      if (!S.get('pastSeen')) {
        S.set('pastSeen', true);
        P.play({ id: 'past', T: C.S2_TIME_T, lines: K.past.open, shots: [{ at: 0, p: [0, 3, 8], l: [0, 6, -20], p2: [0, 2.6, 5] }, { at: 6, p: [0, 2, 3], l: [HOLE[0] * 100, HOLE[1] * 100, HOLE[2] * 100] }] });
      }
    },
    update(P, d, t) {
      buddy.tick(d, t, P.walker);
      T.run('past', d);
    },
    choice: (P, tag) => T.answer(tag),
    mark: () => (T.ans('past') ? { x: 0, z: 7, label: K.prompts.back.replace('E — ', '') } : { x: 2.5, z: -1, label: K.marks.buddy }),
    panel: () => `${K.hud.trial}\n${K.hud.answered}${T.answered()} / 3`,
  });
  return site;
}

function futurePlace(ctx, S, T) {
  const people = [];
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE WAY BACK IS BEHIND YOU', skip: K.skip },
    light: { fog: null, dir: [0.1, 0.7, 0.7], col: 0xc8d8f0, i: 1.0, amb: 0x5a6a88, ambI: 0.85 },
    build(group, P) {
      group.add(starSky(2300, 2000, 0xf07, { hole: [0, 0.2, -1], holeA: 0.6 }));
      const lit = [];
      lit.push(tint(box(18, 0.4, 14, 0, -0.2, -2), 0x10161b));
      group.add(mergedMesh(lit, litMat(0x080a0c)));
      const t = tableau('bridge', P, 'lit', 6);
      t.scale.setScalar(1.3);
      group.add(t);
      return { floorYAt: (x, z) => (Math.abs(x) < 8.6 && z > -8.6 && z < 4.6 ? 0 : -Infinity), spawn: [0, 3, Math.PI], exit: [0, 4], places: { crew: [-3, -1] } };
    },
    enter(P) {
      for (const p of people.splice(0)) P.group.remove(p.rig.group);
      shipCrew(ctx).forEach((c, i) => {
        const p = person(captainRig(c.id), -3.9 + i * 3.9, -0.6, Math.PI, { captain: true });
        p.id = c.id;
        P.group.add(p.rig.group);
        people.push(p);
      });
      if (!S.get('futureSeen')) {
        S.set('futureSeen', true);
        P.play({ id: 'future', T: C.S2_TIME_T, lines: K.future.open, shots: [{ at: 0, p: [0, 3, 4], l: [0, 1, -4], p2: [0, 2.6, 2] }, { at: 6, p: [0, 2.2, 0], l: [0, 2, -40] }] });
      }
    },
    npcs: (P) => [0, 1, 2].map((i) => ({
      get x() { return people[i] ? people[i].x : 1e6; }, y: 0, get z() { return people[i] ? people[i].z : 1e6; }, h: 2.4,
      talk() {
        const id = people[i].id;
        const past = T.ans('past');
        const lines = [...(K.future.lines[id] || K.future.lines.nobody), ...(past ? [K.future.after[past]] : [])];
        const who = { name: id.toUpperCase(), species: 'later', cityId: 'The light ship, later' };
        if (T.ans('future') || S.reached('judged')) return P.talk(who, lines);
        return T.payload('future', who, lines);
      },
    })),
    consoles: (P) => [
      { x: 0, y: 0, z: 3.8, r: 1.4, prompt: K.prompts.back, off: () => !P.quiet(), use: () => (P.portal('base:bridge'), null) },
      // with nobody left aboard, the empty helm asks
      { x: 0, y: 0, z: -3.2, r: 1.8, prompt: 'E — THE EMPTY SEAT', off: () => people.length > 0 || !!T.ans('future'), use: () => T.payload('future', null, K.future.lines.nobody) },
    ],
    update(P, d, t) {
      for (const p of people) p.tick(d, t, P.walker);
      T.run('future', d);
    },
    choice: (P, tag) => T.answer(tag),
    mark: () => (T.ans('future') ? { x: 0, z: 3.8, label: K.prompts.back.replace('E — ', '') } : people.length ? { x: people[0].x, z: people[0].z, label: K.marks.crew } : { x: 0, z: -3.2, label: K.marks.crew }),
    panel: () => `${K.hud.trial}\n${K.hud.answered}${T.answered()} / 3`,
  });
  return site;
}

function bridgeGuest(ctx, S, T) {
  const sc = guestScenes(ctx);
  const g = guest({
    active: () => S.before('done'),
    consoles: () => [
      { x: -5.6, y: 0, z: -1.6, r: 1.6, prompt: K.prompts.past, off: () => sc.on() || S.reached('judged'), use: () => ((g.site().portal = 'clocks:past'), null) },
      { x: 5.6, y: 0, z: -1.6, r: 1.6, prompt: K.prompts.future, off: () => sc.on() || S.reached('judged'), use: () => ((g.site().portal = 'clocks:future'), null) },
      { x: 0, y: 0, z: 2.4, r: 1.6, prompt: K.prompts.chart, off: () => sc.on() || S.reached('judged'), use() {
        const p = T.ans('present') ? { speaker: K.voice, cine: { kind: 'comm', from: K.clocks.present }, lines: K.present.chart } : T.payload('present', null, K.present.chart);
        openDialogue(p, { onOffer: (o) => (o.kind === 'choice' ? T.answer(o.outcomeTag) : null) });
        return null;
      } },
    ],
    enter() {},
    leave: () => {
      sc.stop();
      chapterHud.clocks(null);
    },
    tick(site, dt) {
      const d = Math.min(dt, 0.1);
      sc.tick(d);
      if (S.stage() !== 'judged') T.run('present', d);
      else chapterHud.clocks(null);
      if (S.stage() === 'judged' && !sc.on() && !isDialogueOpen()) {
        sc.play({
          id: 'verdict', T: C.S2_VERDICT_T, lines: K.verdict,
          shots: [{ at: 0, p: [0, 2.8, 3.6], l: [0, 2.6, -9], p2: [0, 2.6, 1.2] }, { at: 12, p: [0.6, 2.6, -3.6], l: [0, 4.6, -9.8], p2: [0.2, 3.4, -6.4] }, { at: 18, p: [0, 2.6, 2], l: [0, 1.6, -4] }],
          onEnd() {
            S.advance('done');
            const site2 = g.site();
            if (site2) site2.portal = 'base:bridge';
          },
        });
      }
    },
    held: () => sc.on(),
    act: () => sc.skip(),
    camera: (pos, target) => sc.camera(pos, target),
  });
  return g;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createClocksSystem(ctx) {
  const { season } = ctx;
  let G = null, T = null;
  const tr = (S) => T || (T = trial(ctx, S));
  return createS2System(ctx, {
    id: K.id, stages: CLOCKS_STAGES, key: null,
    places: { past: (S) => pastPlace(ctx, S, tr(S)), future: (S) => futurePlace(ctx, S, tr(S)) },
    aboard(S, room) {
      if (room === 'bridge') return (G || (G = bridgeGuest(ctx, S, tr(S)))).active() ? G : null;
      if (room === 'helm' && S.before('done')) return { refuse: () => ['THE CHART SHOWS ONLY ONE THING NOW. ANSWER FOR IT FIRST.'], before: () => [] };
      return null;
    },
    talk: (S, id) => K.talk[id] || null,
    debrief(S) {
      const D = K.debrief, X = D.lines;
      return { title: D.title, complete: D.complete, lines: [X.open, ...X.body, X.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = CLOCKS_STAGES.indexOf(s);
      if (i >= CLOCKS_STAGES.indexOf('judged')) {
        season.set('s2.c10.first', 'fight');
        for (const [t, a] of [['past', 'fight'], ['present', 'run'], ['future', 'make']]) season.set(`s2.c10.${t}`, a);
        season.set('s2.c10.pass', true);
      } else for (const k of ['first', 'past', 'present', 'future', 'pass']) season.set(`s2.c10.${k}`, null);
    },
    state: () => ({ past: season.get('s2.c10.past'), present: season.get('s2.c10.present'), future: season.get('s2.c10.future'), first: season.get('s2.c10.first'), pass: season.get('s2.c10.pass') }),
  });
}
