// Leaving the Concourse: Season 2, chapter 5 (GDD 5.7.10; plans/season-2-arc.md).
//
// The collective and the hardliners gather on the route to the port, which
// sits across the only way to the wormhole. It cannot be held. The port is
// emptied on a clock (three groups told to go before the rings go dark), and
// someone stays in the lower decks to make it a bad place to hold. The light
// ship seeds the wormhole's mouth as it goes, so no fleet can follow through.
//
//   berth nine   a dock in the world: a stretch of the port's ring deck, the
//                market, the bar, embassy row, the hatch to the lower decks.
//                On the horizon, the port's rings, lit; they go dark one at a
//                time as the clock (S2_EVAC_T) runs.
//
// Stages, forward only: arrived, forecast, emptied, decided, done. The season
// fact `s2.c5.stays` is a captain's id or 'none'; while chapter 6 is unplayed
// that captain is `s2.away` (not aboard, src/voyage.js). `s2.c5.out` counts the
// groups sent before the clock ran out. The fixed event `portfalls` is
// resolved by the decision: 'stayed' | 'none'.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { isDialogueOpen } from '../src/dialogue.js';
import { chime, uiSound } from '../src/sfx.js';
import {
  createS2Place, createS2System, figure, person, glowSprite, shipCrew,
  tint, box, cyl, mergedMesh, padRing, litMat, glowMat, mulberry32, ease,
} from './s2-kit.js';
import { LEAVING as L } from './s2-leaving-words.js';

export const LEAVING_STAGES = ['arrived', 'forecast', 'emptied', 'decided', 'done'];
const KEY = 's2.c5.stays';
const PAD = [0, 90, 18];
const GROUPS = [[-34, 10], [30, -6], [-10, -46]];
const HATCH = [22, -40];
const RINGS = 5;

function portPlace(ctx, S) {
  const { season, fixed } = ctx;
  let forecastOpen = false, evacT = -1, asked = false;
  const people = [], rings = [];
  const site = createS2Place(ctx, {
    paused: false, crew: true, where: L.dock.label, words: { leaveHint: L.dock.leaveHint, skip: L.skip },
    light: { amb: 0xc8b8a0, ambI: 1.0 },
    build(group, P) {
      const lit = [], glw = [];
      const rng = mulberry32(0x1ea7);
      // the deck: a broad walk with the berth at one end and the hatch at the other
      lit.push(tint(box(100, 2, 160, 0, -1, 20), 0x3a3630));
      for (let i = 0; i < 6; i++) {
        const x = -40 + (i % 2) * 80, z = -30 + Math.floor(i / 2) * 28;
        lit.push(tint(box(10, 3, 7, x * 0.6, 1.5, z), [0x8a5a3a, 0x5a6a8a, 0x8a7a4a][i % 3]), tint(box(11, 0.3, 8, x * 0.6, 3.2, z), 0xc8b090));
        glw.push(tint(box(9, 0.2, 0.2, x * 0.6, 3.0, z + 4), 0xffd090, 1.2));
      }
      lit.push(tint(box(16, 5, 10, 30, 2.5, -20), 0x4a3a30));
      glw.push(tint(box(8, 1, 0.2, 30, 4, -14.9), 0xff8a5a, 1.3));
      for (let i = 0; i < 5; i++) lit.push(tint(box(6, 7, 6, -36 + i * 0.1, 3.5, -50 + i * 9), 0x6a6a74));
      lit.push(tint(cyl(2.4, 2.4, 0.4, HATCH[0], 0.2, HATCH[1], 16), 0x2a2a2a));
      glw.push(tint(new THREE.TorusGeometry(2.5, 0.12, 4, 24).rotateX(Math.PI / 2).translate(HATCH[0], 0.45, HATCH[1]), 0xffb050, 1.3));
      padRing(lit, glw, PAD[0], PAD[1], PAD[2], 0, 0xffd8a0);
      group.add(mergedMesh(lit, litMat()), mergedMesh(glw, glowMat()));
      // the rings, on the horizon, lit
      for (let i = 0; i < RINGS; i++) {
        const r = 500 + i * 260;
        const m = new THREE.Mesh(new THREE.TorusGeometry(r, 6 + i, 6, 120), new THREE.MeshBasicMaterial({ color: 0xffc070, fog: false }));
        m.rotation.x = Math.PI / 2 - 0.25;
        m.position.set(0, -60 - i * 20, -200);
        group.add(m);
        rings.push(m);
      }
      // the three who must be told
      L.groups.forEach((g, i) => {
        const p = person(figure(0x5e0 + i * 101, 'concourse', 1), GROUPS[i][0], GROUPS[i][1], 0);
        group.add(p.rig.group);
        const crowd = [];
        for (let k = 0; k < 5; k++) {
          const c = figure(0x5f0 + i * 31 + k, 'concourse', 0.9 + rng() * 0.15);
          c.group.position.set(GROUPS[i][0] + (rng() - 0.5) * 7, 0, GROUPS[i][1] - 2 - rng() * 4);
          c.group.rotation.y = rng() * 6;
          group.add(c.group);
          crowd.push(c);
        }
        people.push({ p, crowd, sent: false, k: 0 });
      });
      // the seeds at the mouth, for the scene
      const seeds = new THREE.Group();
      for (let i = 0; i < 24; i++) {
        const s = glowSprite(0x9fe8ff, 30, 0);
        const a = (i / 24) * Math.PI * 2;
        s.position.set(Math.cos(a) * 260, 300 + Math.sin(a) * 260, -1600);
        seeds.add(s);
      }
      group.add(seeds);
      P.flags.seeds = seeds;
      return {
        floorYAt: (x, z) => (Math.abs(x) < 49 && z > -59 && z < 99 ? 0 : -Infinity),
        colliders: [{ x: 30, z: -20, r: 8, top: Infinity }],
        spawn: [PAD[0] - 4, PAD[1] - 16, Math.PI], pad: PAD, star: [0, 300, -1600],
        places: { pad: [PAD[0] - 4, PAD[1] - 16], groups: GROUPS, hatch: HATCH },
      };
    },
    npcs: (P) => people.map((g, i) => ({
      get x() { return g.sent ? 1e6 : g.p.rig.group.position.x; }, y: 0, get z() { return g.sent ? 1e6 : g.p.rig.group.position.z; }, h: 2.6,
      talk() {
        if (S.stage() !== 'forecast' || g.sent) return P.talk({ name: L.groups[i].name, species: L.groups[i].species, cityId: L.dock.label }, [L.groups[i].lines[0]]);
        g.sent = true;
        S.set('out', (S.get('out') || 0) + 1);
        P.later(L.sentSay[i]);
        return P.talk({ name: L.groups[i].name, species: L.groups[i].species, cityId: L.dock.label }, L.groups[i].lines);
      },
    })),
    consoles: (P) => [{ x: HATCH[0], y: 0, z: HATCH[1], r: 3.4, prompt: L.prompts.hatch, off: () => S.stage() !== 'emptied' || !P.quiet(), use: () => (ask(P), null) }],
    enter(P) {
      forecastOpen = false;
      asked = false;
      evacT = S.stage() === 'forecast' ? C.S2_EVAC_T : -1;
      const sent = S.get('out') || 0;
      people.forEach((g, i) => {
        g.sent = S.reached('emptied') || i < sent;
        g.k = g.sent ? 1 : 0;
      });
      P.flags.seeds.children.forEach((s) => (s.material.opacity = S.reached('done') ? 0.8 : 0));
    },
    update(P, d, t) {
      const st = S.stage();
      const lit = st === 'forecast' && evacT >= 0 ? Math.ceil((evacT / C.S2_EVAC_T) * RINGS) : S.reached('emptied') ? (S.reached('done') ? 0 : 1) : RINGS;
      rings.forEach((m, i) => m.material.color.setHex(RINGS - 1 - i < lit ? 0xffc070 : 0x14100c));
      for (const g of people) {
        if (g.sent) g.k = Math.min(1, g.k + d * 0.25);
        const away = g.k > 0.98;
        g.p.rig.group.visible = !away;
        g.p.mode = g.sent ? 'walk' : 'idle';
        if (g.sent) g.p.rig.group.position.z += d * 6;
        g.p.tick(d, t, P.walker);
        for (const c of g.crowd) {
          c.group.visible = !away;
          if (g.sent) c.group.position.z += d * 6;
        }
      }
    },
    tick(P, d) {
      const st = S.stage();
      if (st === 'arrived' && !forecastOpen && !isDialogueOpen()) {
        forecastOpen = true;
        P.open(fixed.forecast('portfalls'), () => {
          forecastOpen = false;
          S.advance('forecast');
          evacT = C.S2_EVAC_T;
          for (const [, l] of L.arrive) P.later(l);
        });
      }
      if (st === 'forecast' && evacT >= 0) {
        evacT -= d;
        if ((S.get('out') || 0) >= people.length || evacT <= 0) {
          evacT = -1;
          S.advance('emptied');
          uiSound('engage');
        }
      }
    },
    mark(P) {
      const st = S.stage();
      if (st === 'forecast') {
        const i = people.findIndex((g) => !g.sent);
        return i >= 0 ? { x: GROUPS[i][0], z: GROUPS[i][1], label: L.marks.group } : null;
      }
      return st === 'emptied' ? { x: HATCH[0], z: HATCH[1], label: L.marks.hatch } : null;
    },
    panel() {
      const st = S.stage();
      if (st === 'forecast') return `${L.hud.evac}  ${Math.max(0, evacT).toFixed(0)}\n${L.hud.sent}${S.get('out') || 0} / ${people.length}\n${L.hud.rings}${Math.ceil((Math.max(0, evacT) / C.S2_EVAC_T) * RINGS)}`;
      if (st === 'emptied') return L.hud.hatch;
      return S.reached('done') ? L.hud.done : null;
    },
    choice(P, tag) {
      const m = /^s2c5:(.+)$/.exec(tag || '');
      if (!m || S.stage() !== 'emptied') return null;
      const who = m[1];
      S.decide(KEY, who, 'leaving:berth');
      P.say(L.stayCrew[who], 9); // (said while they are still here to say it)
      if (who !== 'none') season.set('s2.away', who);
      season.set('s2.c5.out', S.get('out') || 0);
      fixed.resolve('portfalls', who === 'none' ? 'none' : 'stayed', { who, out: S.get('out') || 0 });
      S.advance('decided');
      P.flags.leaveNext = true;
      return null;
    },
    info: () => ({ evacT: +evacT.toFixed(1), sent: people.filter((g) => g.sent).length }),
  });
  function ask(P) {
    if (asked) return;
    asked = true;
    const crew = shipCrew(ctx);
    const opts = crew.map((c) => [L.stay.who[c.id] || c.short, `s2c5:${c.id}`]);
    opts.push([L.stay.nobody, 's2c5:none']);
    season.offer(KEY, 'leaving:berth', { stage: 'emptied' });
    P.open({ speaker: L.stay.speaker, cine: true, lines: L.stay.lines, offer: P.choice(L.stay.prompt, opts) }, () => {
      asked = false;
    });
  }
  const tick0 = site.tick;
  site.tick = (dt, t) => {
    tick0(dt, t);
    const P = site.P;
    if (P.flags.leaveNext && site.inside() && P.free()) {
      P.flags.leaveNext = false;
      P.play({
        id: 'leave', T: C.S2_LEAVE_T, lines: L.leave,
        shots: [{ at: 0, p: [0, 120, 600], l: [0, -80, -200], p2: [0, 200, 1000] }, { at: 12, p: [0, 380, -1200], l: [0, 300, -1600], p2: [0, 330, -1350] }, { at: 19, p: [0, 260, 1400], l: [0, -40, -200] }],
        pose(u) {
          const lit = RINGS - Math.floor(ease(4, 12, u) * RINGS);
          rings.forEach((m, i) => m.material.color.setHex(RINGS - 1 - i < lit ? 0xffc070 : 0x14100c));
          P.flags.seeds.children.forEach((s, i) => (s.material.opacity = ease(12 + i * 0.15, 14 + i * 0.15, u) * 0.85));
        },
        onEnd() {
          S.advance('done');
          P.portal('base:home');
        },
      });
    }
  };
  return site;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createLeavingSystem(ctx) {
  const { season, fixed } = ctx;
  return createS2System(ctx, {
    id: L.id, stages: LEAVING_STAGES, key: KEY, unsaved: { decided: 'emptied' },
    docks: (S) => [{ id: 'berth', label: L.dock.label, pos: [9000, -2000, -24000], site: portPlace(ctx, S), radius: 800, hover: 190, approach: L.dock.approach, welcome: L.dock.welcome, dockLabel: L.dock.dockLabel, color: '#ffd8a0' }],
    talk: (S, id) => (S.reached('done') ? null : L.talk[id] || null),
    debrief(S) {
      const D = L.debrief, X = D.lines;
      return { title: D.title, complete: D.complete, lines: [X.open, ...X.body, X[season.get(KEY) || 'none'], X.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = LEAVING_STAGES.indexOf(s);
      if (i >= 1) fixed.forecast('portfalls');
      if (i >= LEAVING_STAGES.indexOf('decided')) {
        const who = opt || season.get(KEY) || 'vask';
        season.decide(KEY, who);
        season.set('s2.away', who === 'none' ? null : who);
        fixed.resolve('portfalls', who === 'none' ? 'none' : 'stayed', { who });
      } else {
        season.set(KEY, null);
        season.set('s2.away', null);
      }
    },
    state: () => ({ stays: season.get(KEY), away: season.get('s2.away'), event: fixed.outcome('portfalls') }),
  });
}
