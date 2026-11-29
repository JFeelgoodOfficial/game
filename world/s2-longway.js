// The Long Way Back: Season 2, chapter 6 (GDD 5.7.10; plans/season-2-arc.md).
//
// The light ship and every ally it has fight their way back to the port,
// while the resistance under its decks tries to stop the collective clearing
// the wormhole's mouth for a fleet. Neither can count on the other in time.
// The resistance fails, a fleet of crowns pours into the wormhole, and the
// pilot flies in after it and asks those inside to stop it. They do, for a price.
//
//   the helm     `longway:helm`, under the pause: the battle (the strobe field)
//                and the helm chart over it (src/drawPad.js, as Season 1's
//                siege): three passes, drawn; every crown near the line breaks.
//                Who else came is Season 1's doing (`ch8.builders`, `ch7.choir`).
//   the lower    `longway:lower`: the port's pump rooms, walked as whoever
//                stayed in chapter 5 (`s2.away`), three clearing engines to jam
//                before S2_LOWER_T runs out. The clearing finishes either way.
//   the mouth    `longway:mouth`: the set piece, watched from the freighter's
//                open ramp: a thousand crowns entering the wormhole, and none arriving.
//
// Stages, forward only: arrived, forecast, broke, cleared, done. The fixed event
// `retaken` is resolved at the end ('builders' if the swarm came, 'alone' if
// not); `s2.c6.lived` is how many engines were jammed (0..3); `s2.away` is cleared.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { isDialogueOpen } from '../src/dialogue.js';
import { openDrawPad, closeDrawPad, isDrawPadOpen } from '../src/drawPad.js';
import { chime, uiSound } from '../src/sfx.js';
import {
  createS2Place, createS2System, guest, prowSet, glowSprite, starSky,
  tint, box, cyl, mergedMesh, litMat, glowMat, mulberry32, ease,
} from './s2-kit.js';
import { LONGWAY as L } from './s2-longway-words.js';

export const LONGWAY_STAGES = ['arrived', 'forecast', 'broke', 'cleared', 'done'];
const ENGINES = [[-14, -18], [10, -40], [-8, -66]];

function helmPlace(ctx, S) {
  const { season, fixed } = ctx;
  let prow = null, pass = 0, crowns = [], forecastOpen = false, padOn = false;
  function makeCrowns() {
    const rng = mulberry32(0x10a6 + pass);
    crowns = [];
    for (let c = 0; c < 4; c++) for (let i = 0; i < 6; i++) {
      crowns.push({ x: -0.75 + c * 0.5 + (rng() - 0.5) * 0.12, y: 0.85 - i * 0.18 - c * 0.04, alive: true, ally: false });
    }
    const b = season.get('ch8.builders');
    if (b === 'freed') for (let i = 0; i < crowns.length; i += 4) crowns[i].ally = true, crowns[i].alive = false;
    if (b === 'contracted') for (let i = 0; i < 4; i++) crowns.push({ x: -0.6 + i * 0.4, y: 0.4, alive: true, mirror: true });
  }
  function paint(g, w, h) {
    const X = (x) => (x * 0.5 + 0.5) * w, Y = (y) => (-y * 0.5 + 0.5) * h;
    g.fillStyle = '#02060c';
    g.fillRect(0, 0, w, h);
    // the port, at the foot of the chart
    g.strokeStyle = 'rgba(255, 200, 120, 0.9)';
    g.lineWidth = Math.max(1, w * 0.004);
    g.beginPath();
    g.arc(X(0), Y(-0.82), w * 0.08, 0, Math.PI * 2);
    g.stroke();
    for (const c of crowns) {
      g.fillStyle = c.ally ? 'rgba(255, 170, 80, 0.5)' : !c.alive ? 'rgba(80, 90, 100, 0.4)' : c.mirror ? 'rgba(255, 200, 140, 0.95)' : 'rgba(170, 230, 255, 0.95)';
      g.beginPath();
      g.arc(X(c.x), Y(c.y), w * (c.alive ? 0.014 : 0.008), 0, Math.PI * 2);
      g.fill();
    }
  }
  function cut(strokes) {
    let n = 0;
    const segD = (px, py, ax, ay, bx, by) => {
      const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
      const k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
      return Math.hypot(px - ax - dx * k, py - ay - dy * k);
    };
    for (const c of crowns) {
      if (!c.alive) continue;
      for (const s of strokes) {
        let hit = false;
        for (let i = 1; i < s.length && !hit; i++) if (segD(c.x, c.y, s[i - 1][0], s[i - 1][1], s[i][0], s[i][1]) < C.S2_CUT) hit = true;
        if (hit) {
          c.alive = false;
          n++;
          break;
        }
      }
    }
    return n;
  }
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE BRIDGE IS BEHIND YOU', skip: L.skip },
    light: { fog: null, dir: [-0.8, 0.25, -0.5], col: 0xbfd8ff, i: 0.5, amb: 0x2a3448, ambI: 0.5 },
    build(group, P) {
      prow = prowSet(P, group, { ships: 40, crowns: 10, seed: 0x6b1, R: 1500 });
      return {
        floorYAt: (x, z) => (x * x + z * z < 8.4 * 8.4 || (Math.abs(x) < 1.8 && z > 0 && z < 14.5) ? 0 : -Infinity),
        spawn: [0, 3, Math.PI], exit: [0, 12], star: [0, 0, -900], places: { deck: [0, 3] },
      };
    },
    enter() {
      forecastOpen = false;
      padOn = false;
      pass = S.get('pass') || 0;
      makeCrowns();
    },
    leave() {
      if (isDrawPadOpen()) closeDrawPad();
    },
    update(P, d, t) {
      prow.update(d, t);
    },
    tick(P) {
      const st = S.stage();
      if (st === 'arrived' && !forecastOpen && !isDialogueOpen()) {
        forecastOpen = true;
        P.open(fixed.forecast('retaken'), () => {
          forecastOpen = false;
          S.advance('forecast');
          const b = season.get('ch8.builders');
          if (b === 'freed') P.later(L.builders);
          if (b === 'contracted') P.later(L.contracted);
          if (season.get('ch7.choir') === 'free') P.later(L.choir);
        });
      }
      if (st === 'forecast' && !padOn && P.free()) {
        padOn = true;
        openDrawPad({ ...L.pad, back: paint, minInk: 0.25 }, (strokes) => {
          padOn = false;
          const n = cut(strokes || []);
          if (!n) {
            chapterHud.say(L.missSay, 4);
            return;
          }
          uiSound('engage');
          for (let i = 0; i < n && prow.field.crowns.some((c) => c.alive); i++) prow.shoot(prow.field.crowns.findIndex((c) => c.alive));
          chapterHud.say(L.passSay[Math.min(pass, L.passSay.length - 1)], 5);
          pass++;
          S.set('pass', pass);
          if (pass >= C.S2_PASSES) {
            S.advance('broke');
            P.play({
              id: 'broke', T: C.S2_BROKE_T, lines: L.broke, shots: [{ at: 0, p: [0, 30, 40], l: [0, -60, -900], p2: [0, 8, -300] }, { at: 6, p: [4, 3, 4], l: [0, -40, -900] }],
              onEnd: () => P.portal('longway:lower'),
            });
          }
        });
      }
    },
    panel: () => (S.stage() === 'forecast' ? `${L.hud.chart}\n${L.hud.pass}${pass} / ${C.S2_PASSES}\n${L.hud.broken}${crowns.filter((c) => !c.alive && !c.ally).length}` : null),
    info: () => ({ pass, pad: isDrawPadOpen(), crowns: crowns.map((c) => [+c.x.toFixed(2), +c.y.toFixed(2), c.alive ? 1 : 0]) }),
  });
  return site;
}

function lowerPlace(ctx, S) {
  let t = -1, jammed = 0;
  const eng = [];
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE WAY UP IS SEALED', skip: L.skip },
    light: { fog: [0x10100c, 0.018], dir: [0.2, 1, 0.1], col: 0xffb060, i: 0.9, amb: 0x4a3a2a, ambI: 0.7 },
    avatar: () => ctx.season.get('s2.away') || null,
    build(group, P) {
      const lit = [], glw = [];
      lit.push(tint(box(40, 0.4, 100, 0, -0.2, -30), 0x3a342a), tint(box(40, 0.4, 100, 0, 6.2, -30), 0x2a2620));
      for (const s of [-1, 1]) lit.push(tint(box(0.6, 6.4, 100, s * 20, 3, -30), 0x4a4034));
      for (let i = 0; i < 12; i++) {
        lit.push(tint(cyl(0.5, 0.5, 40, 0, 5, -72 + i * 8, 10).rotateZ(Math.PI / 2).translate(0, 0, 0), 0x6a5a44));
        glw.push(tint(box(0.4, 0.2, 0.4, (i % 2 ? 1 : -1) * 18, 5.4, -72 + i * 8), 0xffa040, 1.2));
      }
      ENGINES.forEach(([x, z]) => {
        lit.push(tint(cyl(2.2, 2.6, 4.4, x, 2.2, z, 12), 0x5a5a64));
        const core = P.glass.shard(4, 0.9, mulberry32(x * 7 + z), { seed: 0.4, scale: 0.2 });
        core.position.set(x, 3.6, z);
        group.add(core);
        eng.push({ x, z, core });
      });
      group.add(mergedMesh(lit, litMat(0x0c0a08)), mergedMesh(glw, glowMat()));
      return {
        floorYAt: (x, z) => (Math.abs(x) < 19 && z > -79 && z < 19 ? 0 : -Infinity),
        colliders: ENGINES.map(([x, z]) => ({ x, z, r: 2.6, top: Infinity })),
        spawn: [0, 12, Math.PI], exit: [0, 16], star: [0, 5, -30], places: { engines: ENGINES },
      };
    },
    consoles: (P) => eng.map((e, i) => ({ x: e.x + 3.2, y: 0, z: e.z, r: 2.4, prompt: L.prompts.engine, off: () => S.stage() !== 'broke' || !!S.get(`j${i}`) || !!P.scene, use() {
      S.set(`j${i}`, true);
      jammed++;
      e.core.visible = false;
      chime(300 + i * 60);
      chapterHud.say(L.lower.jam[Math.min(jammed - 1, 2)], 4);
      return null;
    } })),
    enter(P) {
      jammed = ENGINES.filter((e, i) => S.get(`j${i}`)).length;
      eng.forEach((e, i) => (e.core.visible = !S.get(`j${i}`)));
      t = -1;
      if (S.stage() === 'broke') P.play({ id: 'below', T: C.S2_BELOW_T, lines: L.lower.open, shots: [{ at: 0, p: [0, 4, 16], l: [0, 2, -40], p2: [0, 3, 6] }], onEnd: () => (t = C.S2_LOWER_T) });
    },
    tick(P, d) {
      if (S.stage() !== 'broke' || t < 0) return;
      t -= d;
      if (jammed >= ENGINES.length || t <= 0) {
        t = -1;
        ctx.season.set('s2.c6.lived', jammed);
        S.advance('cleared');
        P.play({ id: 'cleared', T: C.S2_CLEARED_T, lines: L.lower.cleared, shots: [{ at: 0, p: [4, 3, 0], l: [-8, 3, -66] }, { at: 7, p: [0, 5, 14], l: [0, 3, -80] }], pose: (u) => chapterHud.white(ease(C.S2_CLEARED_T - 2, C.S2_CLEARED_T, u)), onEnd: () => { chapterHud.white(0); P.portal('longway:mouth'); } });
      }
    },
    mark: () => {
      if (S.stage() !== 'broke') return null;
      const i = ENGINES.findIndex((e, k) => !S.get(`j${k}`));
      return i >= 0 ? { x: ENGINES[i][0], z: ENGINES[i][1], label: L.marks.engine } : null;
    },
    panel: () => (S.stage() === 'broke' && t >= 0 ? `${L.hud.lower}  ${t.toFixed(0)}\n${L.hud.jammed}${jammed} / ${ENGINES.length}` : null),
    info: () => ({ t: +t.toFixed(1), jammed }),
  });
  return site;
}

function mouthPlace(ctx, S) {
  const { season, fixed } = ctx;
  const N = 400;
  let pts = null, ring = null, said = false;
  const seeds = [];
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE FREIGHTER\'S RAMP', skip: L.skip },
    light: { fog: null, dir: [-0.6, 0.3, -0.7], col: 0xdfe8ff, i: 0.8, amb: 0x5a6a88, ambI: 0.7 },
    build(group, P) {
      const lit = [];
      lit.push(tint(box(6, 0.3, 10, 0, -0.15, 0), 0x6a6a74), tint(box(6, 3, 0.3, 0, 1.5, 5), 0x4a4a54));
      group.add(mergedMesh(lit, litMat()), starSky(2400, 1400, 0x60e));
      ring = new THREE.Mesh(new THREE.TorusGeometry(500, 30, 12, 96), new THREE.MeshBasicMaterial({ color: 0x9fc8ff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      ring.position.set(0, 40, -1800);
      group.add(ring);
      const pos = new Float32Array(N * 3);
      const rng = mulberry32(0x1000);
      for (let i = 0; i < N; i++) {
        seeds.push({ x: (rng() - 0.5) * 1600, y: (rng() - 0.5) * 600 + 40, z: -200 - rng() * 600, k: rng() });
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfe8ff, size: 5, sizeAttenuation: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      pts.frustumCulled = false;
      group.add(pts);
      const lead = P.glass.crown({ r: 40, n: 10, len: 32, seed: 21, starR: 3 });
      lead.position.set(0, 40, -600);
      group.add(lead);
      P.flags.lead = lead;
      return { floorYAt: (x, z) => (Math.abs(x) < 2.8 && Math.abs(z) < 4.8 ? 0 : -Infinity), spawn: [0, 2, Math.PI], exit: [0, 4], star: [0, 40, -1800], places: { ramp: [0, 2] } };
    },
    enter(P) {
      said = false;
      if (S.stage() === 'cleared') {
        P.play({
          id: 'fold', T: C.S2_FOLD_T, lines: L.mouth.fold,
          shots: [{ at: 0, p: [0, 2.2, 3], l: [0, 40, -1800], p2: [0, 2.6, 0] }, { at: 8, p: [300, 120, -900], l: [0, 40, -1800], p2: [120, 80, -1300] }, { at: 16, p: [0, 3, 2], l: [0, 40, -1800] }],
          pose(u) {
            const a = pts.geometry.attributes.position.array;
            const flash = Math.max(0, Math.sin(u * Math.PI * 1.0)) ** 16;
            pts.material.opacity = 0.35 + flash * 0.65;
            ring.material.opacity = 0.4 + flash * 0.6;
            seeds.forEach((s, i) => {
              const k = Math.min(1, Math.max(0, (u - s.k * 6) / 10));
              const gone = u > 4 + s.k * 14;
              a[i * 3] = gone ? 0 : s.x * (1 - k);
              a[i * 3 + 1] = gone ? -1e5 : s.y + (40 - s.y) * k;
              a[i * 3 + 2] = gone ? 0 : s.z + (-1800 - s.z) * k;
            });
            pts.geometry.attributes.position.needsUpdate = true;
            const l = P.flags.lead;
            l.position.z = -600 - ease(0, 10, u) * 1200;
            l.scale.setScalar(Math.max(0.001, 1 - ease(8, 12, u)));
          },
          onEnd() {
            P.open({ speaker: L.mouth.price.speaker, cine: { kind: 'comm', from: L.mouth.price.from }, lines: L.mouth.price.lines }, () => {
              const how = season.get('ch8.builders') === 'freed' ? 'builders' : 'alone';
              fixed.resolve('retaken', how, { lived: season.get('s2.c6.lived') || 0 });
              season.set('s2.away', null);
              season.set('s2.c6.price', true);
              S.advance('done');
              P.portal('base:bridge');
            });
          },
        });
      }
    },
  });
  return site;
}

function bridgeGuest(ctx, S) {
  const g = guest({
    active: () => S.before('done'),
    consoles: () => [{ x: 0, y: 0, z: 2.4, r: 1.8, prompt: L.prompts.chart, off: () => S.reached('broke'), use: () => ((g.site().portal = 'longway:helm'), null) }],
  });
  return g;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createLongwaySystem(ctx) {
  const { season, fixed } = ctx;
  let G = null;
  return createS2System(ctx, {
    id: L.id, stages: LONGWAY_STAGES, key: null,
    places: { helm: (S) => helmPlace(ctx, S), lower: (S) => lowerPlace(ctx, S), mouth: (S) => mouthPlace(ctx, S) },
    aboard(S, room) {
      if (room === 'bridge') return (G || (G = bridgeGuest(ctx, S))).active() ? G : null;
      return null;
    },
    talk: (S, id) => (S.reached('done') ? null : L.talk[id] || null),
    debrief(S) {
      const D = L.debrief, X = D.lines;
      const how = fixed.outcome('retaken')?.how || 'alone';
      const lived = [X.lived[0], X.lived[1].replace('{lived}', String(season.get('s2.c6.lived') ?? 0))];
      return { title: D.title, complete: D.complete, lines: [X.open, ...X.body, X[how], lived, X.price, X.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = LONGWAY_STAGES.indexOf(s);
      if (i >= 1) fixed.forecast('retaken');
      if (i >= LONGWAY_STAGES.indexOf('cleared')) season.set('s2.c6.lived', season.get('s2.c6.lived') ?? 2);
      if (s === 'done') {
        fixed.resolve('retaken', opt || 'alone', {});
        season.set('s2.away', null);
      }
    },
    state: () => ({ lived: season.get('s2.c6.lived'), away: season.get('s2.away'), event: fixed.outcome('retaken') }),
  });
}
