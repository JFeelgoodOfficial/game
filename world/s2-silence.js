// The Silence at the Choir: Season 2, chapter 2 (GDD 5.7.10; plans/season-2-arc.md).
//
// The shot did not stop the crown. With what the pilot knows, the collective
// meet the port's fleet at the Pulsar Choir and break it. Three places:
//
//   the bridge   walked as whoever has it (world/basebridge.js guest `avatar`):
//                the doors shut, one way out: to the prow
//   the prow     `silence:prow`, under the pause: the battle, lit only by the
//                pulsar's beam (world/s2-kit.js strobeField). Crowns among the
//                fleet can be fired on only while a sweep has them lit: look,
//                and E. The fleet falls whatever is done; then the Choir.
//                Later, the trigger: FIRE on the crown with him in it, or BOARD.
//   the glass    `silence:glass`: the pilot himself, inside the crown, walking
//                his own memories as the collective holds them, each one KNOWN;
//                then, in the middle, imagining a door that is in none of them
//                (E, again and again, against the glass taking it away).
//
// Stages, forward only: arrived, battle, fell, known, imagined, decided, done.
// The fixed event `choirfalls` is resolved at `fell`: 'ione' if the envoy was
// aboard after Season 1 (she dies on the hall's steps; `ch13.ione` 'lost'),
// 'dockmaster' if not. The decision is the season fact `s2.c2.lux`: 'fire' |
// 'board' ('alone' with nobody aboard to make it). At `done` he is back:
// `s2.taken` and `s2.away` are cleared, and `s2.shard` is set (the cost: a
// shard grown from the freighter's pilot seat).
//
// Science: the strobe's licence is the prototype's (world/proto-strobe.js:
// slowed, widened, clamped to STROBE_MAX_RATE). The rest is the season's fiction.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { chapterHud } from '../src/chapterHud.js';
import { isDialogueOpen } from '../src/dialogue.js';
import { uiSound, chime } from '../src/sfx.js';
import {
  createS2Place, createS2System, guest, guestScenes, sayLine, prowSet, tableau, starSky, glowSprite,
  ease,
} from './s2-kit.js';
import { SILENCE } from './s2-silence-words.js';

export const SILENCE_STAGES = ['arrived', 'battle', 'fell', 'known', 'imagined', 'decided', 'done'];
const KEY = 's2.c2.lux';
const ROOM_R = 38;

export const ioneAboard = (season) => season.get('ch13.ione') === 'aboard' || (season.get('ch13.ione') == null && season.get('ch9.ione') === 'stayed');

function prowPlace(ctx, S) {
  const { season, fixed } = ctx;
  let prow = null, hall = null, said = 0, forecastOpen = false, asked = false;
  const B = SILENCE;
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE BRIDGE IS BEHIND YOU', skip: B.skip },
    light: { fog: null, dir: [-0.8, 0.25, -0.5], col: 0xbfd8ff, i: 0.5, amb: 0x2a3448, ambI: 0.5 },
    avatar: () => S.lead(),
    build(group, P) {
      prow = prowSet(P, group, { ships: 48, crowns: 9, seed: 0x5c1, R: 1500 });
      // the Choir's world below, and the hall's rose: a light that goes out
      const world = new THREE.Mesh(new THREE.SphereGeometry(1400, 40, 24), new THREE.MeshLambertMaterial({ color: 0x1a2030, emissive: 0x05070c }));
      world.position.set(300, -2100, -1800);
      group.add(world);
      hall = glowSprite(0xc8d8ff, 220, 1);
      hall.position.set(260, -720, -1500);
      group.add(hall);
      return {
        floorYAt: (x, z) => (x * x + z * z < 8.4 * 8.4 || (Math.abs(x) < 1.8 && z > 0 && z < 14.5) ? 0 : -Infinity),
        spawn: [0, 4, Math.PI], exit: [0, 12], star: [0, 0, -900], places: { deck: [0, 2], back: [0, 12] },
      };
    },
    consoles: (P) => [
      { x: 0, y: 0, z: 13, r: 2.2, prompt: B.prompts.back, off: () => !!P.scene || (S.stage() === 'battle'), use: () => (P.portal('base:bridge'), null) },
      {
        get x() { return P.walker ? P.walker.x : 1e6; }, y: 0, get z() { return P.walker ? P.walker.z : 1e6; }, r: 3, prompt: B.prompts.fire,
        off: () => S.stage() !== 'battle' || !!P.scene || prow.aimed() < 0,
        use() {
          const i = prow.aimed();
          if (i < 0 || !prow.shoot(i)) return null;
          uiSound('engage');
          chapterHud.say(B.battle.hit[Math.min(prow.broken() - 1, B.battle.hit.length - 1)], 3);
          return null;
        },
      },
    ],
    enter(P) {
      forecastOpen = false;
      asked = false;
      said = prow.field.sweeps();
      hall.material.opacity = S.reached('fell') ? 0.05 : 1;
      prow.field.onSweep = (n) => {
        if (S.stage() !== 'battle' || P.scene) return;
        if (n % 3 === 1) P.later(B.battle.sweep[((n - 1) / 3) % B.battle.sweep.length | 0]);
      };
    },
    update(P, d, t) {
      prow.update(d, t);
    },
    tick(P) {
      const st = S.stage();
      if (st === 'arrived' && !forecastOpen && !isDialogueOpen()) {
        forecastOpen = true;
        P.open(fixed.forecast('choirfalls'), () => {
          forecastOpen = false;
          S.advance('battle');
          P.play({ id: 'battle', T: C.S2_BATTLE_T, lines: B.battle.open, shots: [{ at: 0, p: [3, 3, 6], l: [0, -40, -900], p2: [0, 2.4, 2] }, { at: 6, p: [0, 30, -60], l: [0, -60, -900], p2: [0, 10, -200] }] });
        });
      }
      if (st === 'battle' && (prow.broken() >= C.S2_BATTLE_HITS || prow.field.sweeps() - said >= C.S2_BATTLE_SWEEPS) && P.quiet()) fall(P);
      if (st === 'imagined' && !asked && P.quiet()) {
        asked = true;
        season.offer(KEY, 'silence:prow', { stage: 'imagined' });
        P.later(B.ask.crew);
        P.open(P.talk(B.ask.speaker, B.ask.lines, P.choice(B.ask.prompt, [[B.ask.fire, 's2c2:fire'], [B.ask.board, 's2c2:board']])), () => {
          if (S.stage() === 'imagined') asked = false; // (closed without an answer: asked again)
        });
      }
    },
    choice(P, tag) {
      const opt = tag === 's2c2:fire' ? 'fire' : tag === 's2c2:board' ? 'board' : null;
      if (!opt || S.stage() !== 'imagined') return null;
      S.decide(KEY, opt, 'silence:prow');
      S.advance('decided');
      P.play({
        id: opt, T: C.S2_RESCUE_T, lines: opt === 'fire' ? B.fired : B.boarded,
        shots: opt === 'fire'
          ? [{ at: 0, p: [2, 3, 3], l: [0, -40, -900] }, { at: 4, p: [0, 20, -500], l: [0, -60, -900], p2: [0, 0, -700] }, { at: 10, p: [0, 6, 30], l: [0, 0, -40] }]
          : [{ at: 0, p: [-2, 2.6, 2], l: [0, -40, -900] }, { at: 5, p: [40, 0, -760], l: [0, -60, -900], p2: [10, -40, -840] }, { at: 11, p: [6, -56, -890], l: [0, -60, -900] }],
        pose(u) {
          if (opt === 'fire') chapterHud.white(u > 3.6 && u < 5 ? 1 - Math.abs(u - 4.3) * 1.4 : 0);
        },
        onEnd: () => freed(P),
      });
      return null;
    },
    mark: () => null,
    panel(P) {
      if (S.stage() !== 'battle') return S.stage() === 'imagined' ? B.hud.trigger : null;
      return `${B.hud.battle}\n${B.hud.broken}${prow.broken()} / ${C.S2_BATTLE_HITS}\n${B.hud.sweeps}${prow.field.sweeps() - said}`;
    },
    info: () => ({ broken: prow.broken(), sweeps: prow.field.sweeps(), lit: +prow.field.lit().toFixed(2), aimed: prow.aimed() }),
  });
  site.P.flags.prow = () => prow;
  function fall(P) {
    const ione = ioneAboard(season);
    const how = ione ? 'ione' : 'dockmaster';
    P.play({
      id: 'fall', T: C.S2_FALL_T, lines: B.fall[how],
      shots: [{ at: 0, p: [0, 3, 4], l: [260, -720, -1500], p2: [0, 2, -2] }, { at: 6, p: [200, -560, -1300], l: [260, -720, -1500], p2: [220, -620, -1380] }],
      pose(u) {
        hall.material.opacity = 1 - ease(2, 9, u) * 0.95;
      },
      onEnd() {
        if (ione) season.set('ch13.ione', 'lost');
        fixed.resolve('choirfalls', how, {});
        S.advance('fell');
        const last = ione ? B.fall.lastIone : B.fall.lastDock;
        P.open({ speaker: last.speaker, cine: { kind: 'comm', from: last.from }, lines: last.lines }, () => P.portal('silence:glass'));
      },
    });
  }
  return site;
}

function glassPlace(ctx, S) {
  const G = SILENCE.glass;
  let task = null, voiceOpen = false, middleSaid = false, counted = false;
  const rooms = [];
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THERE IS NO WAY OUT OF THE GLASS', skip: SILENCE.skip },
    light: { fog: [0x0a1020, 0.004], dir: [0.3, 0.8, 0.4], col: 0xbfe8ff, i: 0.8, amb: 0x4a5a80, ambI: 0.8 },
    build(group, P) {
      group.add(starSky(2200, 900, 0x91a55));
      const floor = P.glass.track(new THREE.Mesh(new THREE.CircleGeometry(70, 48).rotateX(-Math.PI / 2), P.glass.mat({ seed: 0.77, scale: 4, keep: 0.6, mind: 1.3, fall: 0.2 })));
      group.add(floor);
      G.rooms.forEach((r, i) => {
        const a = (i / G.rooms.length) * Math.PI * 2 + Math.PI / 2;
        const t = tableau(r.kind, P, 'glass', i + 1);
        const x = Math.cos(a) * ROOM_R, z = -Math.sin(a) * ROOM_R;
        t.position.set(x, 0, z);
        t.rotation.y = Math.atan2(-x, -z) + Math.PI;
        group.add(t);
        rooms.push({ x, z });
      });
      // the door, when it is imagined
      const door = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6).translate(0, 2.3, 0), new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0, fog: false, side: THREE.DoubleSide }));
      door.position.set(0, 0, -4);
      const doorGlow = glowSprite(0xfff0d0, 14, 0);
      doorGlow.position.set(0, 2.3, -4);
      group.add(door, doorGlow);
      P.flags.door = door;
      P.flags.doorGlow = doorGlow;
      return {
        floorYAt: (x, z) => (x * x + z * z < 66 * 66 ? 0 : -Infinity),
        spawn: [0, 8, Math.PI], exit: [0, 60], star: [0, 30, 0],
        places: { middle: [0, 0], rooms: rooms.map((r) => [+r.x.toFixed(1), +r.z.toFixed(1)]) },
      };
    },
    enter(P) {
      task = null;
      voiceOpen = false;
      middleSaid = false;
      counted = false;
      P.flags.door.material.opacity = S.reached('imagined') ? 1 : 0;
      P.flags.doorGlow.material.opacity = S.reached('imagined') ? 0.8 : 0;
      if (S.stage() === 'fell') P.play({ id: 'inside', T: C.S2_INSIDE_T, lines: G.open, shots: [{ at: 0, p: [0, 30, 50], l: [0, 0, 0], p2: [0, 12, 24] }, { at: 7, p: [10, 3, 14], l: [0, 2, -30] }] });
    },
    tick(P) {
      const st = S.stage();
      if (st === 'fell' && !voiceOpen && !isDialogueOpen()) {
        const i = rooms.findIndex((r, k) => !S.get(`m${k}`) && P.near(r.x, r.z, 9));
        if (i >= 0) {
          voiceOpen = true;
          S.set(`m${i}`, true);
          chime(220 + i * 40);
          P.open({ speaker: G.voice, cine: { kind: 'comm', from: G.rooms[i].name }, lines: G.rooms[i].lines }, () => {
            voiceOpen = false;
            if (G.rooms.every((r, k) => S.get(`m${k}`))) S.advance('known');
          });
        }
      }
      if (st === 'known' && P.near(0, 0, 4) && !middleSaid && !isDialogueOpen()) {
        middleSaid = true;
        P.open({ speaker: G.voice, cine: { kind: 'comm', from: 'THE MIDDLE' }, lines: G.middle }, () => startImagine(P));
      }
    },
    mark(P) {
      const st = S.stage();
      if (st === 'fell') {
        const i = rooms.findIndex((r, k) => !S.get(`m${k}`));
        return i >= 0 ? { x: rooms[i].x, z: rooms[i].z, label: SILENCE.marks.memory } : null;
      }
      if (st === 'known') return { x: 0, z: 0, label: SILENCE.marks.middle };
      return null;
    },
    panel(P) {
      const st = S.stage();
      if (st === 'fell') return `${SILENCE.hud.glass}\n${SILENCE.hud.known}${G.rooms.filter((r, k) => S.get(`m${k}`)).length} / ${G.rooms.length}`;
      if (st === 'known') return SILENCE.hud.imagine;
      return null;
    },
    info: () => ({ imagine: task ? +task.k.toFixed(2) : null }),
  });
  function startImagine(P) {
    chapterHud.say(G.imagine.start, 6);
    task = {
      id: 'imagine', k: 0, prompt: SILENCE.prompts.imagine,
      act() {
        task.k = Math.min(1, task.k + C.S2_IMAGINE_STEP);
        chime(330 + task.k * 330);
      },
      tick(d) {
        // (made whole by the last E: it is kept, before the glass can take any of it back)
        if (task.k < 1) task.k = Math.max(0, task.k - C.S2_IMAGINE_DRAIN * d);
        P.flags.door.material.opacity = task.k * 0.6;
        chapterHud.panel(`${SILENCE.hud.imagine}\n${'█'.repeat(Math.round(task.k * 20)).padEnd(20, '·')}`);
        if (task.k > 0.5 && !counted) {
          counted = true;
          sayLine(ctx, G.imagine.count, 6);
        }
        if (task.k >= 1) {
          task.done = true;
          P.unhold();
          S.advance('imagined');
          P.play({
            id: 'door', T: C.S2_DOOR_T, lines: G.imagine.done,
            shots: [{ at: 0, p: [3, 2, 4], l: [0, 2.3, -4], p2: [1.5, 2.2, 1] }, { at: 5, p: [0, 14, 22], l: [0, 2, -4] }],
            pose(u) {
              P.flags.door.material.opacity = Math.min(1, 0.6 + u * 0.2);
              P.flags.doorGlow.material.opacity = ease(0, 3, u) * 0.8;
            },
            onEnd() {
              if (S.lead()) P.portal('silence:prow');
              else P.play({ id: 'alone', T: C.S2_RESCUE_T, lines: SILENCE.alone, shots: [{ at: 0, p: [0, 2, 6], l: [0, 2.3, -4], p2: [0, 2.2, -2] }], pose: (u) => chapterHud.white(ease(C.S2_RESCUE_T - 3, C.S2_RESCUE_T, u)), onEnd: () => { chapterHud.white(0); S.decide(KEY, 'alone'); S.advance('decided'); freedShared(ctx, S); P.portal('base:bridge'); } });
            },
          });
        }
      },
      camera(pos, target) {
        pos.set(2.4, 2.2, 3.4);
        target.set(0, 2.2, -4);
        return true;
      },
    };
    P.hold(task);
  }
  return site;
}

// he is back: what that undoes, and what it costs
function freedShared(ctx, S) {
  const { season } = ctx;
  season.set('s2.taken', null);
  season.set('s2.away', null);
  season.set('s2.shard', true);
  S.advance('done');
}
function freed(P) {
  const { ctx } = P;
  const S = P.flags.S;
  freedShared(ctx, S);
  chapterHud.white(0);
  chapterHud.say(SILENCE.after.text, 8);
  P.portal('base:bridge');
}

function bridgeGuest(ctx, S) {
  const sc = guestScenes(ctx);
  const guestSite = () => g.site();
  const g = guest({
    active: () => !S.reached('done'),
    avatar: () => S.lead(),
    locked: () => true,
    consoles: () => [
      { x: 0, y: 0, z: 2.4, r: 1.8, prompt: SILENCE.prompts.prow, off: () => sc.on() || !(S.stage() === 'arrived' || S.stage() === 'battle') || !S.lead(), use: () => ((guestSite().portal = 'silence:prow'), null) },
      { x: 0, y: 0, z: 2.4, r: 1.8, prompt: SILENCE.prompts.trigger, off: () => sc.on() || S.stage() !== 'imagined' || !S.lead(), use: () => ((guestSite().portal = 'silence:prow'), null) },
      { x: 0, y: 0, z: 2.4, r: 1.8, prompt: 'E — INTO THE GLASS', off: () => sc.on() || !(S.stage() === 'fell' || S.stage() === 'known' || (!S.lead() && S.before('fell'))), use: () => ((guestSite().portal = 'silence:glass'), null) },
    ],
    enter() {
      if (S.stage() === 'arrived' && !S.get('opened') && S.lead()) {
        S.set('opened', true);
        sc.play({ id: 'open', T: C.S2_BRIDGE_T, lines: SILENCE.bridgeOpen, shots: [{ at: 0, p: [0, 2.6, 3.6], l: [0, 2.6, -9], p2: [0, 2.4, 1.6] }] });
      }
    },
    leave: () => sc.stop(),
    tick: (site, dt) => sc.tick(Math.min(dt, 0.1)),
    held: () => sc.on(),
    act: () => sc.skip(),
    camera: (pos, target) => sc.camera(pos, target),
  });
  return g;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createSilenceSystem(ctx) {
  const { season, fixed } = ctx;
  let G = null;
  return createS2System(ctx, {
    id: SILENCE.id, stages: SILENCE_STAGES, key: KEY, unsaved: { decided: 'imagined' },
    places: {
      prow: (S) => {
        const s = prowPlace(ctx, S);
        s.P.flags.S = S;
        return s;
      },
      glass: (S) => {
        const s = glassPlace(ctx, S);
        s.P.flags.S = S;
        return s;
      },
    },
    aboard(S, room) {
      if (room === 'bridge') {
        if (!G) G = bridgeGuest(ctx, S);
        return G.active() ? G : null;
      }
      if (room === 'helm' && !S.reached('done')) return { refuse: () => ['THE CROWN IS AT THE CHOIR. THE SHIP IS NOT LEAVING WITHOUT HIM.'], before: () => [] };
      return null;
    },
    talk: (S, id) => (S.reached('done') ? null : SILENCE.talk[id] || null),
    debrief(S) {
      const D = SILENCE.debrief, L = D.lines;
      const how = fixed.outcome('choirfalls')?.how || 'dockmaster';
      const lux = season.get(KEY) || 'alone';
      return { title: D.title, complete: D.complete, lines: [L.open, ...L.body, L[how], L[lux], L.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = SILENCE_STAGES.indexOf(s);
      if (i >= SILENCE_STAGES.indexOf('battle')) fixed.forecast('choirfalls');
      else season.clearEvent('choirfalls');
      if (i >= SILENCE_STAGES.indexOf('fell')) fixed.resolve('choirfalls', ioneAboard(season) ? 'ione' : 'dockmaster', {});
      if (i >= SILENCE_STAGES.indexOf('known')) for (let k = 0; k < SILENCE.glass.rooms.length; k++) S.set(`m${k}`, true);
      if (i >= SILENCE_STAGES.indexOf('decided')) season.decide(KEY, opt || season.get(KEY) || 'fire');
      else season.set(KEY, null);
      if (s === 'done') {
        season.set('s2.taken', null);
        season.set('s2.away', null);
        season.set('s2.shard', true);
      } else season.set('s2.taken', true);
    },
    state: (S) => ({ lux: season.get(KEY), fall: fixed.outcome('choirfalls'), taken: season.get('s2.taken'), shard: season.get('s2.shard') }),
    dbg: {
      // fire on whatever crown the sweep has lit, aiming the walker at it
      hit: (S) => {
        const s = S.built.prow;
        if (!s) return false;
        const prow = s.P.flags.prow();
        const i = prow.field.crowns.findIndex((c) => c.alive);
        return i >= 0 ? prow.shoot(i) : false;
      },
      imagine: (S, k = 1) => {
        const s = S.built.glass;
        if (!s || !s.P.task) return false;
        s.P.task.k = k;
        return true;
      },
    },
  });
}
