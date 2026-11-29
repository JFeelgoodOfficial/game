// Seven Bands: Season 2, chapter 4 (GDD 5.7.10; plans/season-2-arc.md).
//
// Behind the hardliners' lines, the pilot is taken at a listening post. His
// interrogator holds up a lamp and asks how many bands it has. There are six.
// The interrogator says there are seven, and each night the panel in the
// corner of the screen (the HUD that lies) agrees with him a little more.
// Meanwhile the port's war commander has the light ship (seen in cutaways).
//
//   the post   a dock in the world: a grey platform, its dishes all turned
//              one way, a door. Through it: taken.
//   the cell   `bands:cell`, under the pause: lit by one band at a time. Four
//              nights. Each: what is happening on the light ship, then the lamp
//              cycles its bands while the panel counts them, then the question,
//              SIX or SEVEN. Seven ends it. On the fourth night, before the
//              question: stare at the red, and see the colour the eye makes.
//
// Stages, forward only: arrived, forecast, taken, nights, answered, done.
// The season fact `s2.c4.said` is 'six' | 'seven'; the fixed event `exchange`
// is resolved with it. Chapter 8 reads it.
//
// Science, real: "impossible colours". Stare at a strongly saturated hue long
// enough to fatigue the cones that see it, then look at white, and the
// afterimage is a colour more saturated than any light can produce ("chimerical"
// colours; Churchland, 2005). It is used here as the seventh band: shown as an
// overlay on the screen, which only approximates it.

import * as THREE from 'three';
import { C } from '../src/constants.js';
import { sun } from '../src/sun.js';
import { chapterHud } from '../src/chapterHud.js';
import { isDialogueOpen } from '../src/dialogue.js';
import { chime, uiSound } from '../src/sfx.js';
import {
  createS2Place, createS2System, figure, captainRig, person, glowSprite, starSky,
  tint, box, cyl, mergedMesh, padRing, litMat, glowMat, mulberry32, ease, shipCrew,
} from './s2-kit.js';
import { BANDS2 as B } from './s2-bands-words.js';

export const BANDS_STAGES = ['arrived', 'forecast', 'taken', 'nights', 'answered', 'done'];
const KEY = 's2.c4.said';
const PAD = [0, 60, 18];
const DOOR = [0, -14];
const DECK = [70, 0]; // where the light ship's crew deck is stood, for the cutaways

// the colour the eye makes: an overlay, as near as a screen can come
let _imp = null;
function impossible(v) {
  if (!_imp) {
    if (v <= 0) return;
    _imp = document.createElement('div');
    _imp.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:58;opacity:0;mix-blend-mode:screen;background:radial-gradient(ellipse at 50% 45%, rgba(0,255,214,0.95) 0%, rgba(0,190,255,0.7) 35%, rgba(0,255,170,0.25) 70%, rgba(0,0,0,0) 100%)';
    document.body.appendChild(_imp);
  }
  _imp.style.opacity = v <= 0.004 ? '0' : v.toFixed(3);
}

function postPlace(ctx, S) {
  const { fixed } = ctx;
  let forecastOpen = false;
  const greys = [];
  return createS2Place(ctx, {
    paused: false, crew: true, where: B.dock.label, words: { leaveHint: B.dock.leaveHint, skip: B.skip },
    light: { amb: 0x9aa4b4, ambI: 0.9 },
    build(group, P) {
      const lit = [], glw = [];
      lit.push(tint(cyl(46, 50, 4, 0, -2, 20, 8), 0x4a4e56), tint(box(24, 10, 14, 0, 5, DOOR[1] - 8), 0x5a5e66));
      glw.push(tint(box(3, 4.4, 0.2, DOOR[0], 2.2, DOOR[1] - 0.9), 0x9ab0c8, 0.8));
      for (let i = 0; i < 5; i++) {
        const x = -30 + i * 15;
        lit.push(tint(cyl(0.6, 0.9, 16, x, 8, -30, 8), 0x5a5e66));
        lit.push(tint(new THREE.SphereGeometry(5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4).rotateX(-1.1).translate(x, 17, -30), 0x8a8e96));
      }
      padRing(lit, glw, PAD[0], PAD[1], PAD[2], 0, 0xc8d0e0);
      group.add(mergedMesh(lit, litMat()), mergedMesh(glw, glowMat()));
      for (let i = 0; i < 4; i++) {
        const r = figure(0x6e10 + i * 17, 'remnant', 1.05);
        r.group.visible = false;
        group.add(r.group);
        greys.push(r);
      }
      return {
        floorYAt: (x, z) => (Math.hypot(x, z - 20) < 45 ? 0 : -Infinity),
        colliders: [{ x: 0, z: DOOR[1] - 8, r: 9, top: Infinity }],
        spawn: [PAD[0] - 4, PAD[1] - 14, Math.PI], pad: PAD, places: { pad: [PAD[0] - 4, PAD[1] - 14], door: [DOOR[0], DOOR[1] + 2] },
      };
    },
    consoles: (P) => [{ x: DOOR[0], y: 0, z: DOOR[1] + 1.6, r: 3, prompt: B.prompts.door, off: () => S.stage() !== 'forecast' || !P.quiet(), use: () => (taken(P), null) }],
    enter() {
      forecastOpen = false;
      for (const g of greys) g.group.visible = false;
    },
    tick(P) {
      if (S.stage() === 'arrived' && !forecastOpen && !isDialogueOpen()) {
        forecastOpen = true;
        P.open(fixed.forecast('exchange'), () => {
          forecastOpen = false;
          S.advance('forecast');
        });
      }
    },
    mark: () => (S.stage() === 'forecast' ? { x: DOOR[0], z: DOOR[1] + 2, label: B.marks.door } : null),
    panel: () => (S.stage() === 'forecast' ? B.hud.post : S.reached('done') ? B.hud.done : null),
  });
  function taken(P) {
    const w = P.walker ? [P.walker.x, P.walker.z] : [0, 0];
    greys.forEach((g, i) => {
      const a = (i / greys.length) * Math.PI * 2;
      g.group.position.set(w[0] + Math.cos(a) * 3, 0, w[1] + Math.sin(a) * 3);
      g.group.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
      g.group.visible = true;
    });
    P.play({
      id: 'captured', T: C.S2_CAPTURED_T, lines: B.captured,
      shots: [{ at: 0, p: [w[0] + 8, 3, w[1] + 8], l: [w[0], 1.6, w[1]], p2: [w[0] + 5, 2.4, w[1] + 5] }, { at: 7, p: [w[0], 1.7, w[1] + 2.2], l: [w[0], 1.7, w[1] - 4] }],
      pose: (u) => chapterHud.white(ease(C.S2_CAPTURED_T - 2, C.S2_CAPTURED_T, u)),
      onEnd() {
        chapterHud.white(0);
        S.advance('taken');
        P.portal('bands:cell');
      },
    });
  }
}

function cellPlace(ctx, S) {
  const { season, fixed } = ctx;
  let lampMesh = null, lampGlow = null, gul = null, night = -1, phase = null, t0 = 0, seen = 0, asked = false;
  const deck = [];
  const site = createS2Place(ctx, {
    paused: true, words: { leaveHint: 'THE DOOR IS LOCKED', skip: B.skip },
    light: { fog: null, dir: [0.3, 1, 0.6], col: 0xffffff, i: 1.2, amb: 0x8a8a90, ambI: 0.8 },
    build(group, P) {
      const lit = [];
      // the cell: four walls, a floor, a ceiling, one door
      lit.push(tint(box(12, 0.2, 12, 0, -0.1, 0), 0x8a8a8a), tint(box(12, 0.2, 12, 0, 5.1, 0), 0x6a6a6a));
      for (const [x, z, w, d] of [[0, -6, 12, 0.3], [0, 6, 12, 0.3], [-6, 0, 0.3, 12], [6, 0, 0.3, 12]]) lit.push(tint(box(w, 5.2, d, x, 2.5, z), 0xa8a8a8));
      lit.push(tint(box(1.6, 3.2, 0.1, 0, 1.6, 5.82), 0x5a5a60));
      // the lamp on its stand, between him and the interrogator
      lit.push(tint(cyl(0.12, 0.2, 1.6, 0, 0.8, -1.6, 8), 0x3a3a40), tint(box(1.2, 0.1, 0.8, 0, 0.05, -3.4), 0x4a4a50));
      group.add(mergedMesh(lit, litMat(0x1a1a1c)));
      lampMesh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
      lampMesh.position.set(0, 1.85, -1.6);
      lampGlow = glowSprite(0xffffff, 5, 0.8);
      lampGlow.position.copy(lampMesh.position);
      group.add(lampMesh, lampGlow);
      gul = person(figure(0x6e7e1, 'remnant', 1.08), 0, -3.6, 0);
      group.add(gul.rig.group);
      // the light ship's crew deck, for the cutaways: a corridor, the captains, and the one who has the ship
      const dl = [];
      dl.push(tint(box(30, 0.2, 8, DECK[0], -0.1, DECK[1]), 0x2a3038), tint(box(30, 3.6, 0.3, DECK[0], 1.8, DECK[1] - 4), 0x3a4048));
      for (let i = 0; i < 5; i++) dl.push(tint(box(0.1, 1.4, 4, DECK[0] - 12 + i * 6, 2.6, DECK[1] - 3.9), 0x9fd0e8));
      group.add(mergedMesh(dl, litMat(0x0a1018)));
      const marshal = person(figure(0x3a3a11, 'concourse', 1.1), DECK[0] + 6, DECK[1], -Math.PI / 2, { turn: false });
      group.add(marshal.rig.group);
      deck.push(marshal);
      return {
        floorYAt: (x, z) => (Math.abs(x) < 5.6 && Math.abs(z) < 5.6 ? 0 : -Infinity),
        colliders: [{ x: 0, z: -1.6, r: 0.6, top: Infinity }, { x: 0, z: -3.6, r: 0.6, top: Infinity }],
        spawn: [0, 2.2, Math.PI], exit: [0, 5.4], places: { cell: [0, 2.2], deck: DECK },
      };
    },
    enter(P) {
      night = -1;
      phase = null;
      asked = false;
      // whoever is aboard stands on the deck in the cutaways
      for (const m of deck.splice(1)) P.group.remove(m.rig.group);
      shipCrew(ctx).forEach((c, i) => {
        const r = captainRig(c.id);
        const p = person(r, DECK[0] - 4 - i * 3, DECK[1] + 1, Math.PI / 2, { captain: true, turn: false });
        P.group.add(r.group);
        deck.push(p);
      });
      if (S.stage() === 'taken') S.advance('nights');
      if (S.stage() === 'nights') startNight(P, S.get('night') || 0);
    },
    leave() {
      impossible(0);
    },
    update(P, d, t) {
      gul.tick(d, t, P.walker);
      for (const m of deck) m.tick(d, t, null);
    },
    tickScene(P, d, t) {
      gul.tick(d, t, P.walker);
      for (const m of deck) m.tick(d, t, null);
    },
    tick(P, d, t) {
      if (S.stage() !== 'nights' || !phase || phase === 'cut') return;
      if (phase === 'talk' && P.quiet() && !asked) {
        asked = true;
        P.open(P.talk(B.interrogator, B.nights[night].slice(0, -1).length ? B.nights[night].slice(0, -1) : ['…']), () => startLamp(P));
      }
      if (phase === 'ask' && P.quiet() && !asked) {
        asked = true;
        season.offer(KEY, 'bands:cell', { stage: 'nights' });
        P.open({ ...P.talk(B.interrogator, [B.nights[night][B.nights[night].length - 1]]), offer: P.choice(B.question.prompt, [[B.question.six, 's2c4:six'], [B.question.seven, 's2c4:seven']]) }, () => {
          if (phase === 'ask') asked = false;
        });
      }
    },
    choice(P, tag) {
      const opt = tag === 's2c4:six' ? 'six' : tag === 's2c4:seven' ? 'seven' : null;
      if (!opt || phase !== 'ask') return null;
      chime(opt === 'six' ? 262 : 370);
      if (opt === 'seven' || night >= B.nights.length - 1) {
        S.decide(KEY, opt, 'bands:cell');
        fixed.resolve('exchange', opt, { nights: night + 1 });
        S.advance('answered');
        phase = null;
        P.flags.endNext = true;
        return P.talk(B.interrogator, opt === 'seven' ? B.afterSeven : B.finalSix);
      }
      phase = null;
      S.set('night', night + 1);
      P.flags.nextNight = night + 1;
      return P.talk(B.interrogator, B.afterSix);
    },
    panel() {
      if (S.stage() !== 'nights' || night < 0) return null;
      const names = B.bands.slice(0, phase === 'lamp' ? seen : phase === 'ask' ? 6 : 0).map((b) => b.id);
      const lie = B.seventh[night];
      if (lie && (phase === 'ask' || (phase === 'lamp' && seen >= 6))) names.push(lie);
      return `${B.hud.round}${night + 1}\n${B.hud.bands}${names.length}\n${names.join(' · ')}`;
    },
    info: () => ({ night, phase, seen }),
  });
  const P = site.P;
  function setLamp(col, k = 1) {
    lampMesh.material.color.set(col).multiplyScalar(1.5 * k);
    lampGlow.material.color.set(col);
    lampGlow.material.opacity = 0.9 * k;
    sun.light.color.set(col);
    sun.light.intensity = 1.6 * k;
    sun.ambient.color.set(col);
    sun.ambient.intensity = 0.45 + 0.45 * k;
  }
  function startNight(P2, n) {
    night = n;
    phase = 'cut';
    asked = false;
    setLamp(0xffffff, 0.4);
    const cut = B.marshal[n];
    if (!cut) {
      phase = 'talk';
      return;
    }
    P2.play({
      id: `cut${n}`, T: C.S2_CUT_T, lines: cut,
      shots: [{ at: 0, p: [DECK[0] - 14, 2.2, DECK[1] + 3], l: [DECK[0] + 4, 1.6, DECK[1]], p2: [DECK[0] - 8, 2, DECK[1] + 2.4] }, { at: 6, p: [DECK[0] + 2, 1.8, DECK[1] + 2.2], l: [DECK[0] + 6, 1.8, DECK[1]] }],
      onEnd: () => {
        phase = 'talk';
      },
    });
  }
  function startLamp(P2) {
    phase = 'lamp';
    seen = 0;
    t0 = 0;
    const per = C.S2_BAND_T;
    const red = night === B.nights.length - 1;
    P2.hold({
      id: 'lamp', prompt: '',
      tick(d) {
        t0 += d;
        if (red && t0 < C.S2_STARE_T) {
          setLamp(0xff1010, 1.2);
          chapterHud.panel(`${B.hud.round}${night + 1}\n${B.stare.text}\n${'█'.repeat(Math.round((t0 / C.S2_STARE_T) * 16)).padEnd(16, '·')}`);
          return;
        }
        const u = red ? t0 - C.S2_STARE_T : t0;
        if (red && u < C.S2_AFTER_T) {
          // white, and the colour that is not on the lamp
          setLamp(0xffffff, 1.2);
          impossible(Math.sin((u / C.S2_AFTER_T) * Math.PI) * 0.9);
          if (u < 0.1) chapterHud.say(B.stare.after, 6);
          return;
        }
        impossible(0);
        const v = red ? u - C.S2_AFTER_T : u;
        const i = Math.floor(v / per);
        if (i < 6) {
          if (i + 1 > seen) {
            seen = i + 1;
            chime(220 + i * 50);
          }
          setLamp(B.bands[i].col, 1);
        } else {
          setLamp(0xffffff, 0.4);
          seen = 6;
          this.done = true;
          phase = 'ask';
          asked = false;
        }
      },
      camera(pos, target) {
        const k = Math.min(1, t0 / 6);
        pos.set(1.6 - k * 0.6, 1.9, 4.2 - k * 1.2);
        target.set(0, 1.7, -2);
        return true;
      },
    });
  }
  const tick0 = site.tick;
  site.tick = (dt, t) => {
    tick0(dt, t);
    if (!site.inside() || !P.quiet()) return;
    if (P.flags.nextNight != null) {
      const n = P.flags.nextNight;
      P.flags.nextNight = null;
      startNight(P, n);
    }
    if (P.flags.endNext && S.stage() === 'answered') {
      P.flags.endNext = false;
      setLamp(0xffffff, 0.6);
      P.play({
        id: 'exchange', T: C.S2_EXCHANGE_T, lines: B.exchange,
        shots: [{ at: 0, p: [2, 1.8, -2], l: [0, 1.7, 5.8], p2: [1, 1.8, 1] }, { at: 7, p: [0, 1.8, -5], l: [0, 1.8, 6] }],
        pose: (u) => chapterHud.white(ease(C.S2_EXCHANGE_T - 4, C.S2_EXCHANGE_T, u)),
        onEnd() {
          chapterHud.white(0);
          S.advance('done');
          P.portal('base:home');
        },
      });
    }
  };
  return site;
}

// ctx: { scene, camera, chapter, voyage, sunDir, save(), crewTalk(captain), season, fixed }
export function createBandsSystem(ctx) {
  const { season, fixed } = ctx;
  return createS2System(ctx, {
    id: B.id, stages: BANDS_STAGES, key: KEY, unsaved: { answered: 'nights' },
    docks: (S) => [{ id: 'post', label: B.dock.label, pos: [18000, 3000, 15000], site: postPlace(ctx, S), radius: 700, hover: 170, approach: B.dock.approach, welcome: B.dock.welcome, dockLabel: B.dock.dockLabel, color: '#c8d0e0' }],
    places: { cell: (S) => cellPlace(ctx, S) },
    talk: (S, id) => (S.reached('done') ? null : B.talk[id] || null),
    debrief(S) {
      const D = B.debrief, X = D.lines;
      return { title: D.title, complete: D.complete, lines: [X.open, ...X.body, X[season.get(KEY) || 'six'], X.close], nextCourse: D.nextCourse, nextNone: D.nextNone };
    },
    go(S, s, opt) {
      const i = BANDS_STAGES.indexOf(s);
      if (i >= 1) fixed.forecast('exchange');
      if (i >= BANDS_STAGES.indexOf('answered')) {
        const o = opt || season.get(KEY) || 'six';
        season.decide(KEY, o);
        fixed.resolve('exchange', o, {});
      } else season.set(KEY, null);
    },
    state: () => ({ said: season.get(KEY), event: fixed.outcome('exchange') }),
  });
}
