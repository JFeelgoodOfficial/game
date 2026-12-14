#!/usr/bin/env node
// A film of the beginning (GDD 5.7.6, 5.7.1, 5.7.2, 5.8, 5.10), shot from the game itself.
//
//   node scripts/film-beginning.mjs <segment>     shoot one segment's frames
//   node scripts/film-beginning.mjs assemble      cut them together with the song
//   node scripts/film-beginning.mjs all           every segment in turn, then assemble
//
// Needs the dev server on http://localhost:5173 (npm run dev), the pre-installed
// Playwright chromium, and ffmpeg. Under SwiftShader a frame takes about half a
// second at 1280x720, so the whole film (24 fps, 3:31) is most of an hour.
// FILM_FPS=10 is a dry run at the loop's longest step: the beats keep time
// and a segment costs under half as much.
//
// How it works: the page's performance.now and requestAnimationFrame are
// replaced before the game loads, so the game's frame loop runs only when
// __film.tick(dt) is called, one frame at a time. Each film frame is one tick
// and one read of the canvas in the same task. The chapter HUD, the cinematic
// talk and the plain dialogue panel are DOM, so their words are read with each
// frame and put back as subtitles (ASS) at assembly. A free camera
// (window.__filmCam) is set from a wrapper on the camera's updateMatrixWorld,
// so it wins over whatever the game set that frame; a cinematic talk keeps the
// game's own camera (src/cineTalk.js: a two-shot, then a close-up on the
// speaker, cutting every other line).
//
// Segments, in order (film seconds):
//   terra      0–22    Terra from the cockpit and from outside; the landing at Meridian Crown
//   governor  22–50    the elevator, Patron Axilo's welcome, the suite
//   mall      50–72    Wavemall Prime; Maribel's tour, the sofa, the race car
//   saturnia  72–100   the Sky City's capture; the High Cantor; the Rim Circuit
//   neptunia 100–128   the Indigo Reach; Madame Ossva; the riser; the charge
//   wreck    128–140   Neptunia broken; the Reach adrift
//   rustia   140–172   the Emberdeep cage, the ore, the cathedral; Baron Rynva; the secret
//   war      172–192   the three fleets at war; the Last Seam
//   tenretni 192–211   the hold off Terra; the wormhole; Tenretni comes through
//
// Output: film/beginning-move-78.mp4 (film/ is ignored by git).

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FILM = path.join(ROOT, 'film');
const SONG = path.join(ROOT, 'music', 'wave-collector-move-78.mp3');
const FPS = +(process.env.FILM_FPS || 24), W = 1280, H = 720;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function playwright() {
  for (const p of ['playwright', '/opt/node-tools/node_modules/playwright/index.js']) {
    try {
      const m = await import(p);
      return m.chromium || m.default.chromium;
    } catch {}
  }
  throw new Error('playwright is not installed');
}

// --- the game, with a clock the script owns ---
async function openGame(seed) {
  const chromium = await playwright();
  const browser = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.setDefaultTimeout(300000);
  page.on('pageerror', (e) => console.log('  page error:', e.message));
  await page.addInitScript(() => {
    const realNow = performance.now.bind(performance), realRaf = window.requestAnimationFrame.bind(window);
    let manual = false, now = 0, queue = [];
    performance.now = () => (manual ? now : realNow());
    window.requestAnimationFrame = (cb) => {
      if (!manual) return realRaf((t) => (manual ? queue.push(cb) : cb(t)));
      queue.push(cb);
      return queue.length;
    };
    window.__film = {
      start() { now = realNow(); manual = true; },
      tick(dt) {
        now += dt * 1000;
        const q = queue;
        queue = [];
        for (const cb of q) cb(now);
      },
      // true on the one frame nearest `b` seconds (frame i at fps)
      cue: (i, b, fps) => i === Math.round(b * fps),
      // a lerp between two camera poses, k 0..1
      lerp: (a, b, k) => ({ pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k), target: a.target.map((v, i) => v + (b.target[i] - v) * k) }),
      ease: (k) => (k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k)),
      v: (a) => new __THREE.Vector3(a[0], a[1], a[2]),
    };
  });
  await page.addInitScript((seed) => {
    for (const [k, v] of Object.entries(seed)) {
      if (v === null) localStorage.removeItem(k);
      else localStorage[k] = typeof v === 'string' ? v : JSON.stringify(v);
    }
  }, seed);
  await page.goto('http://localhost:5173/');
  await page.waitForFunction(() => window.__debug && window.__debug.walk !== undefined && window.__debug.walkSite !== undefined);
  // the free camera: set each render, over whatever the game set
  await page.evaluate(() => {
    const cam = __debug.camera, orig = cam.updateMatrixWorld.bind(cam);
    window.__filmCam = null;
    cam.updateMatrixWorld = function (f) {
      const c = window.__filmCam;
      if (c) {
        cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
        if (c.up) cam.up.set(c.up[0], c.up[1], c.up[2]); else cam.up.set(0, 1, 0);
        cam.lookAt(c.target[0], c.target[1], c.target[2]);
      }
      return orig(f);
    };
    // helpers the segments share
    window.__fh = {
      planet: (name) => __debug.planets.find((p) => p.cfg.name === name),
      // the local up on foot (the free camera rolls with the world's up otherwise)
      up: () => ((window.__upFn && window.__upFn()) || (__debug.walk.planet ? __debug.ship.position.clone().sub(__debug.walk.planet.body.position).normalize().toArray() : [0, 1, 0])),
      // a city-local point to the world
      cityW: (x, y, z) => __debug.walkSite().city.group.localToWorld(new __THREE.Vector3(x, y, z)).toArray(),
      // teleport the walker to a city-local point
      put(x, y, z) {
        const p = window.__fh.cityW(x, y, z);
        __debug.ship.position.set(p[0], p[1], p[2]);
        __debug.walk.vel.set(0, 0, 0);
        __debug.walkStep(2);
      },
      // the walker faces a city-local point
      face(x, y, z) {
        const w = window.__fh.cityW(x, y, z), s = __debug.ship.position;
        const up = s.clone().sub(__debug.walk.planet.body.position).normalize();
        const d = new __THREE.Vector3(w[0] - s.x, w[1] - s.y, w[2] - s.z);
        d.addScaledVector(up, -d.dot(up)).normalize();
        __debug.walk.heading.copy(d);
      },
    };
  });
  const t0 = Date.now();
  const until = async (fn, label, arg, tries = 600) => {
    for (let i = 0; i < tries; i++) {
      const v = await page.evaluate(fn, arg);
      if (v) {
        console.log(`  ${label} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
        return v;
      }
      await sleep(500);
    }
    throw new Error('timed out waiting for ' + label);
  };
  return { browser, page, until };
}

// a save at a point of the story: `quests` (fgsf.journal), `inv` (fgsf.inventory)
const seed = (quests = {}, inv = {}) => ({
  'nova7.coach': '6',
  'sf-walk-view': 'tp',
  'fgsf.journal': { codex: [], outcomes: [], quests },
  'fgsf.inventory': inv,
  'fgsf.cineSeen': '[]',
  'fgsf.warloss': null,
  'fgsf.tenretni': null,
});

// free flight, from a cold start. The towns' warzone (world/warzone.js) is switched
// off for the film: it draws a rifle over every frame on foot and forces first person.
async function inFlight(page, until, cockpit = false) {
  await page.evaluate(async () => { const m = await import('/world/warzone.js'); m.WARZONE_WORLDS.clear(); });
  await page.evaluate((cockpit) => {
    __debug.quality.set('medium');
    __debug.hideCockpit = !cockpit;
    __debug.launch();
  }, cockpit);
  await until(() => __debug.phase === 'fly', 'in flight');
}
// on foot at a world's town (the registry pad), without flying it
async function onFoot(page, until, world) {
  await inFlight(page, until);
  await until((world) => {
    const p = __fh.planet(world), c = __debug.cityInfo(world)[0];
    __debug.ship.position.copy(p.body.position).addScaledVector(c.padWorldDir, p.radius + 20);
    __debug.ship.velocity.set(0, 0, 0);
    return !!__debug.walkHere();
  }, `on foot at ${world}`, world);
  await until(() => __debug.phase === 'walk' && __debug.walkSite() && (__debug.walkSite().city || __debug.walkSite().wavemall), 'the town');
}

// A talk: E opens it; each line is held `hold` seconds; a cinematic talk keeps the game's
// camera, a plain one gets the script's two-shot / close-up from the walker's and the
// speaker's positions (world points from `spk()`), cutting every other line.
async function talk(s, page, lines, hold, skip = []) {
  await page.evaluate((skip) => { __debug.input.interact = true; window.__talkLine = 0; window.__talkSkip = skip; __film.tick(0.02); while (skip.includes(window.__talkLine)) { if (__debug.cine.active()) __debug.cine.advance(); else __debug.input.interact = true; window.__talkLine++; __film.tick(0.02); } }, skip);
  await s.run(page, lines * hold, ({ i, t, fps }) => {
    const cine = __debug.cine.active();
    const line = Math.floor(t / (window.__talkHold || 1));
    if (cine) window.__filmCam = null;
    else if (window.__talkSpk) {
      const sp = __film.v(window.__talkSpk()), me = __debug.ship.position.clone();
      const up = __film.v(__fh.up());
      const eye = me.clone().addScaledVector(up, 1.6), mouth = sp.clone().addScaledVector(up, 1.55);
      const d = mouth.clone().sub(eye); d.addScaledVector(up, -d.dot(up)).normalize();
      const right = d.clone().cross(up).normalize();
      if (line % 2 === 0) {
        // the two-shot: over the pilot's shoulder
        const pos = eye.clone().addScaledVector(d, -1.6).addScaledVector(right, 0.9).addScaledVector(up, 0.35);
        window.__filmCam = { pos: pos.toArray(), target: mouth.clone().addScaledVector(up, -0.15).toArray(), up: up.toArray() };
      } else {
        // the close-up
        const pos = mouth.clone().addScaledVector(d, -1.35).addScaledVector(right, -0.45).addScaledVector(up, 0.05);
        window.__filmCam = { pos: pos.toArray(), target: mouth.toArray(), up: up.toArray() };
      }
    }
    // the cues: the next line (and past any line in __talkSkip, 0-based)
    const next = () => {
      if (__debug.cine.active()) { const tx = __debug.cine.text(); if (tx && tx.options && tx.options.length) __debug.cine.pick(0); else __debug.cine.advance(); }
      else if (document.querySelector('#dlgPanel.open .dlg-opt')) document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1' }));
      else __debug.input.interact = true;
      window.__talkLine = (window.__talkLine || 0) + 1;
    };
    for (let k = 1; k < 12; k++) if (__film.cue(i, k * (window.__talkHold || 1), fps)) {
      next();
      while ((window.__talkSkip || []).includes(window.__talkLine)) { __film.tick(0.02); next(); }
    }
  });
  // whatever is left of the talk goes by (a choice takes its first option); the walker's camera back
  await page.evaluate(() => {
    for (let n = 0; n < 24 && (__debug.cine.active() || document.querySelector('#dlgPanel.open')); n++) {
      if (__debug.cine.active()) { const tx = __debug.cine.text(); if (tx && tx.options && tx.options.length) __debug.cine.pick(0); else __debug.cine.advance(); }
      else if (document.querySelector('#dlgPanel.open .dlg-opt')) document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1' }));
      else __debug.input.interact = true;
      __film.tick(0.05);
    }
    window.__talkSpk = null;
  });
}

// wait for a condition while the game runs (the fake clock ticks; nothing is recorded)
async function tickUntil(page, cond, label, maxSeconds = 60) {
  for (let i = 0; i < maxSeconds * FPS; i++) {
    if (await page.evaluate(cond)) return;
    await page.evaluate((dt) => __film.tick(dt), 1 / FPS);
  }
  throw new Error('timed out (game time) waiting for ' + label);
}

// --- shooting ---
class Shoot {
  constructor(name) {
    this.dir = path.join(FILM, `seg-${name}`);
    fs.rmSync(this.dir, { recursive: true, force: true });
    fs.mkdirSync(this.dir, { recursive: true });
    this.n = 0;
    this.hud = [];
    this.t0 = Date.now();
  }
  // record `seconds` of the game; `each({ i, t, fps })` runs in the page before frame i (optional);
  // `done` (optional, in the page) ends the shot early when it returns true
  async run(page, seconds, each, done) {
    const frames = Math.round(seconds * FPS);
    for (let i = 0; i < frames; i++) {
      const t = i / FPS;
      if (each) await page.evaluate(each, { i, t, fps: FPS });
      const r = await page.evaluate((dt) => {
        __film.tick(dt);
        const hud = document.querySelector('#chHud');
        const q = (s) => hud && hud.querySelector(s);
        const line = q('.line.show'), who = line && line.querySelector('.who');
        const ct = document.querySelector('#cineTalk.open'), dlg = document.querySelector('#dlgPanel.open');
        const toast = ['#viewToast', '#navToast'].map((id) => document.querySelector(id)).find((e) => e && e.style.opacity === '1');
        const r = {
          img: __debug.renderer.domElement.toDataURL('image/jpeg', 0.9),
          line: line ? line.textContent : null,
          who: who ? who.textContent : null,
          clocks: q('.clocks.show') ? q('.clocks.show').textContent : null,
          panel: q('.panel.show') ? q('.panel.show').textContent : null,
          white: Math.max(q('.white') ? +q('.white').style.opacity || 0 : 0, window.__filmWhite || 0, __debug.flash || 0),
          cine: !!(hud && hud.classList.contains('on')) || !!ct,
          toast: toast && !/^NEW CONTACT/.test(toast.textContent) ? toast.textContent : null,
        };
        // a talk's words: the speaker, then the line (a choice shows its prompt)
        if (ct) {
          const sp = ct.querySelector('.ct-speaker'), ln = ct.querySelector('.ct-line');
          r.who = sp ? sp.textContent.split(' · ')[0] : null;
          r.line = ln ? ln.textContent : null;
          const from = ct.querySelector('.ct-from');
          if (from && from.textContent && !r.who) r.who = from.textContent;
        } else if (dlg) {
          const sp = dlg.querySelector('.dlg-speaker'), ln = dlg.querySelector('.dlg-line');
          r.who = sp ? sp.textContent.split(' · ')[0] : null;
          r.line = ln ? ln.textContent : null;
        }
        if (r.line && r.who && !r.line.startsWith(r.who)) r.line = r.who + ' — ' + r.line;
        return r;
      }, 1 / FPS);
      fs.writeFileSync(path.join(this.dir, `${String(this.n).padStart(6, '0')}.jpg`), Buffer.from(r.img.slice(r.img.indexOf(',') + 1), 'base64'));
      delete r.img;
      this.hud.push(r);
      this.n++;
      if (this.n % 120 === 0) console.log(`  ${this.n} frames, ${((Date.now() - this.t0) / 1000 / this.n).toFixed(2)} s each`);
      if (done && await page.evaluate(done)) return;
    }
  }
  // let the game run without recording
  async skip(page, seconds) {
    for (let i = 0; i < Math.round(seconds * FPS); i++) await page.evaluate((dt) => __film.tick(dt), 1 / FPS);
  }
  done() {
    fs.writeFileSync(path.join(this.dir, 'hud.json'), JSON.stringify(this.hud));
    console.log(`  ${this.n} frames in ${((Date.now() - this.t0) / 60000).toFixed(1)} min`);
  }
}

// --- the cameras ---
// Terra from outside: a camera drifting beside the ship, the planet and its moon ahead
// (offsets in the ship's frame [right, up, back]; the planet is the target).
const TERRA = {
  outFrom: [-60, 30, 40], outTo: [-20, 12, -40],
  // the approach: the ship falls in from this far out, this fast, this far (rad) from the pad
  fall: { height: 900, speed: 150, off: 0.5 }, // (toward the sun, so the pad is seen lit, not against the glare)
  // on the pad: a low orbit of the parked ship, the town beyond ([around, up, out] from the ship's centre)
  pad: { from: { a: 2.4, up: 34, out: 150 }, to: { a: 1.5, up: 24, out: 115 } },
};

// The governor's tower: the ride seen from outside the glass ([out along the cab's side of the
// shaft, sideways, up] from the cab); the suite ([along the bed's side, sideways, up] from the tower's
// centre at the suite's floor).
const GOV = {
  // the walk in: the walker starts this far out along the tower's bearing; the camera
  // [along the way, sideways, up] from the walker, low and ahead, the tower beyond
  // (ahead of the walker looking back: toward the tower the low sun glares off the plaza)
  walk: { from: 85, cam: { from: { pos: [-6, 3.5, 1.4], target: [40, 0, 6] }, to: { pos: [-5, 2.5, 1.3], target: [40, 0, 5] } } },
  // the suite (11 x 11, glass all round): the pilot at the glass on the bed's side; the camera
  // [along the bed's side, sideways, up] from the tower's centre at the suite's floor, inside
  // the glass, drifting down across the room to the pilot and the city below
  suite: { stand: 4.2, from: { pos: [-2, 4.2, 2.2], target: [5.5, -0.5, 0.4] }, to: { pos: [-4.5, 1.8, 1.9], target: [5.5, 0, 0.6] } },
};

// The mall: the building from the air ([x, y, z] in the ground floor's frame: the pad at
// z 160, 13 below), and the sofa's ring ([x, y, z] from the sofa's spot).
const MALL = {
  air: { from: { pos: [60, 45, 260], target: [0, 40, 0] }, to: { pos: [28, 14, 202], target: [0, 30, 0] } },
  sofa: { from: { pos: [3.2, 1.4, 6.5], target: [0, 0.8, 0] }, to: { pos: [2.2, 1.0, 4.2], target: [0, 0.8, 0] } },
};
// Saturnia: seconds of the run in to skip, of the arc from the seat, of the descent from
// above ([x, y, z] in the Sky City's frame; the pad at z 170); the race's seconds.
const SKY = {
  skipIn: 3, seat: 8, over: 6,
  overCam: { from: { pos: [120, 70, 330], target: [0, 30, 120] }, to: { pos: [60, 40, 290], target: [0, 10, 160] } },
  race: 8,
};

// Neptunia: the Reach from the seat, then from beside her (anchor frame: +z the bow,
// y 0 the sea); the riser cab ([x, y, z] from the cab's centre at its height); the console.
const REACH = {
  skipIn: 2, seat: 4, side: 2.5,
  sideCam: { from: { pos: [70, 30, 90], target: [0, 12, 0] }, to: { pos: [45, 18, 60], target: [0, 10, 10] } },
  ossva: { x: 0, y: 20, z: -26 },
  cab: { y: 10.2, inside: { pos: [1.5, 1.6, 0], target: [40, -2, 10] }, outside: { pos: [16, 3, 8], target: [0, 1, 0] } },
  console: { from: { pos: [3, 1.8, -2.5], target: [0, 1.1, -1.0] }, to: { pos: [2.2, 1.5, -2.2], target: [0, 1.1, -1.0] } },
};
// The wreck: the broken planet (shatterView's frame), the swing of the camera round it
const WRECK = { distR: 3.4, az: { from: -0.2, to: 0.5 }, lift: 0.3, seat: 5 };
// Rustia: the cage ride (first person), the ore, the nave and the chancel ([x, y, z] mine-local)
const MINE = {
  ride: 6, up: 1.2,
  ore: { from: { pos: [-3.2, 1.6, -3.6], target: [0, 0.7, 0] }, to: { pos: [-2.4, 1.2, -2.6], target: [0, 0.6, 0] } },
  chancel: { from: { pos: [0, 2.6, 116], target: [0, 9, 140] }, to: { pos: [4, 2.0, 126], target: [0, 7, 140] } },
};
// The war: the camera round the fleets' centre ([x, y, z] offsets), then a pass along a warship
const WAR = {
  wide: 8, close: 6, loss: 6,
  wideCam: { from: [520, 190, 520], to: [-200, 90, 680] },
};
// Tenretni: the camera at the stern looking aft ([right, up, back] in the ship's frame)
const TEN = { glide: 3, open: 7, through: 9, seek: 17, cam: { from: { pos: [16, 6, 14], target: [0, 2, 6000] }, to: { pos: [10, 4, 22], target: [0, 1, 6000] } } };

const SEGMENTS = {
  // Terra from the pilot's seat, then drifting in; then the landing: the air shell
  // takes the helm (src/game.js checkPlanetCapture) and flies the ship down to
  // Meridian Crown's pad; then the ship on the pad, from outside.
  async terra() {
    const { browser, page, until } = await openGame(seed());
    await inFlight(page, until, true);
    await page.evaluate((T) => {
      window.__T = T;
      __debug.pose('terra', 3.4, 1);
      __debug.ship.velocity.set(0, 0, 0);
    }, TERRA);
    await page.evaluate(() => __film.start());
    const s = new Shoot('terra');
    // 0–4 the cockpit; 4–9 outside, drifting in
    await s.run(page, 9, ({ t }) => {
      const T = window.__T, sh = __debug.ship, p = __fh.planet('terra');
      if (t < 4) { __debug.hideCockpit = false; window.__filmCam = null; return; }
      __debug.hideCockpit = true;
      const k = __film.ease((t - 4) / 5);
      const o = T.outFrom.map((v, i) => v + (T.outTo[i] - v) * k);
      window.__filmCam = { pos: new __THREE.Vector3(o[0], o[1], o[2]).applyQuaternion(sh.quaternion).add(sh.position).toArray(), target: p.body.position.toArray() };
    });
    // the approach, from the seat: the ship falls in, the air takes the helm, the arc to the pad
    await page.evaluate(() => {
      const T = window.__T, p = __fh.planet('terra'), c = __debug.cityInfo('terra')[0];
      const pad = c.padWorldDir.clone(), sun = p.sunDir.clone().normalize();
      const axis = pad.clone().cross(sun).normalize(); // (turning pad toward the sun)
      const dir = pad.clone().applyAxisAngle(axis, -T.fall.off);
      __debug.ship.position.copy(p.body.position).addScaledVector(dir, p.radius + T.fall.height);
      const aim = p.body.position.clone().addScaledVector(pad, p.radius + 100);
      __debug.ship.velocity.copy(aim).sub(__debug.ship.position).normalize().multiplyScalar(T.fall.speed);
      __debug.ship.quaternion.setFromRotationMatrix(new __THREE.Matrix4().lookAt(__debug.ship.position, aim, dir));
      __debug.hideCockpit = false;
      window.__filmCam = null;
    });
    await s.run(page, 14, null, () => __debug.landState === 'landed');
    console.log('  landed:', await page.evaluate(() => __debug.landState));
    await s.run(page, 1.5);
    // out onto the pad: the ship from outside, low, the town behind it
    await page.evaluate(() => { __debug.input.toggleWalk = true; });
    await s.skip(page, 0.2);
    await until(() => __debug.phase === 'walk' && __debug.walkSite() && __debug.walkSite().parked, 'on foot');
    await page.evaluate(() => { __debug.hideCockpit = true; });
    await s.run(page, 5, ({ t }) => {
      const T = window.__T, p = __debug.walk.planet, g = __debug.walkSite().parked.group;
      const centre = p.surface.localToWorld(g.position.clone());
      const up = centre.clone().sub(p.body.position).normalize();
      const e = new __THREE.Vector3(0, 1, 0).cross(up).normalize(), n = up.clone().cross(e).normalize();
      const k = __film.ease(t / 5), a = T.pad.from.a + (T.pad.to.a - T.pad.from.a) * k;
      const upK = T.pad.from.up + (T.pad.to.up - T.pad.from.up) * k, out = T.pad.from.out + (T.pad.to.out - T.pad.from.out) * k;
      const pos = centre.clone().addScaledVector(e, Math.cos(a) * out).addScaledVector(n, Math.sin(a) * out).addScaledVector(up, upK);
      window.__filmCam = { pos: pos.toArray(), target: centre.clone().addScaledVector(up, 6).toArray(), up: up.toArray() };
    });
    s.done();
    await browser.close();
  },
  // The elevator up the governor's tower; Patron Axilo's welcome (the game's
  // own two-shot and close-up, src/cineTalk.js); then the suite at the top of
  // the pilot's tower.
  async governor() {
    const { browser, page, until } = await openGame(seed());
    await onFoot(page, until, 'terra');
    await page.evaluate((G) => {
      window.__G = G;
      const el = __debug.walkSite().city.elevator;
      // the walk in: along the plaza toward the governor's tower, from the pad's side
      const l = Math.hypot(el.x, el.z) || 1, u = [el.x / l, el.z / l];
      __fh.put(u[0] * G.walk.from, el.baseY + 0.3, u[1] * G.walk.from);
      __fh.face(el.x, el.baseY, el.z);
      window.__walkU = u;
    }, GOV);
    await page.evaluate(() => __film.start());
    const s = new Shoot('governor');
    await s.run(page, 6, ({ t }) => {
      const G = window.__G, u = window.__walkU, r = [-u[1], u[0]], el = __debug.walkSite().city.elevator;
      __debug.input.forward = true;
      const d = G.walk.from - t * 5.2; // (about the walker's pace)
      const k = __film.ease(t / 6), c = __film.lerp(G.walk.cam.from, G.walk.cam.to, k);
      window.__filmCam = { pos: __fh.cityW(u[0] * (d + c.pos[0]) + r[0] * c.pos[1], el.baseY + c.pos[2], u[1] * (d + c.pos[0]) + r[1] * c.pos[1]), target: __fh.cityW(u[0] * (d + c.target[0]) + r[0] * c.target[1], el.baseY + c.target[2], u[1] * (d + c.target[0]) + r[1] * c.target[1]), up: __fh.up() };
    });
    await page.evaluate(() => { __debug.input.forward = false; });
    // Axilo: stand in front of him, facing him, and E
    await page.evaluate(() => {
      const h = __debug.walkSite().city.homes.find((x) => x.penthouse), a = h.anchor;
      __fh.put(a.x + Math.sin(a.face) * 2, a.y, a.z + Math.cos(a.face) * 2);
      __fh.face(a.x, a.y, a.z);
      __debug.walkStep(4);
      window.__talkHold = 4;
      window.__talkSpk = () => __fh.cityW(a.x, a.y, a.z);
    });
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await talk(s, page, 4, 4);
    console.log('  errand:', await page.evaluate(() => __debug.errand()), 'cine:', await page.evaluate(() => __debug.cine.active()));
    // the suite: the top of the pilot's tower, the city below the glass
    await page.evaluate(() => {
      const G = window.__G, ht = __debug.walkSite().city.homeTower, b = ht.bedSpot;
      const y = ht.baseY + ht.topY + 0.3;
      const ux = b.x - ht.x, uz = b.z - ht.z, l = Math.hypot(ux, uz) || 1, u = [ux / l, uz / l];
      // the pilot stands at the glass on the bed's side, the camera back across the room
      __fh.put(ht.x + u[0] * G.suite.stand, y, ht.z + u[1] * G.suite.stand);
      __fh.face(ht.x + u[0] * 20, y, ht.z + u[1] * 20);
      window.__suite = { ht, y, u };
    });
    await s.run(page, 7, ({ t }) => {
      const G = window.__G, { ht, y, u } = window.__suite, r = [-u[1], u[0]];
      const k = __film.ease(t / 7), c = __film.lerp(G.suite.from, G.suite.to, k);
      window.__filmCam = { up: __fh.up(), pos: __fh.cityW(ht.x + u[0] * c.pos[0] + r[0] * c.pos[1], y + c.pos[2], ht.z + u[1] * c.pos[0] + r[1] * c.pos[1]), target: __fh.cityW(ht.x + u[0] * c.target[0] + r[0] * c.target[1], y + c.target[2], ht.z + u[1] * c.target[0] + r[1] * c.target[1]) };
    });
    s.done();
    await browser.close();
  },
  // The WaveMall Flagship: the building from the air; Maribel's tour (the
  // game's own cinematic camera); the sofa on its lit ring; the race car.
  async mall() {
    const { browser, page, until } = await openGame(seed({ 'terra-errand': 'mall' }));
    await onFoot(page, until, 'wavemall prime');
    await page.evaluate((M) => {
      window.__M = M;
      const wm = __debug.walkSite().wavemall;
      window.__mallW = (x, y, z) => wm.group.localToWorld(new __THREE.Vector3(x, y, z)).toArray();
      window.__floorW = (level, x, y, z) => wm.floors[level].group.localToWorld(new __THREE.Vector3(x, y, z)).toArray();
      window.__upFn = () => { const a = __floorW(0, 0, 0, 0), b = __floorW(0, 0, 1, 0); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
    }, MALL);
    await page.evaluate(() => __film.start());
    const s = new Shoot('mall');
    // the building from outside, high over the pad, the camera coming down toward the doors
    await s.run(page, 4, ({ t }) => {
      const M = window.__M, k = __film.ease(t / 4), c = __film.lerp(M.air.from, M.air.to, k);
      window.__filmCam = { pos: __floorW(0, c.pos[0], c.pos[1], c.pos[2]), target: __floorW(0, c.target[0], c.target[1], c.target[2]), up: __upFn() };
    });
    // Maribel: on the ground floor; stand in front of her and E (lines 1, 2, 4, 6 of the tour)
    await page.evaluate(() => {
      const m = __debug.walkSite().interiorCrowds[0], c = m.citizens[0];
      const me = __floorW(0, c.pos.x, 0, c.pos.z + 2);
      __debug.ship.position.set(me[0], me[1], me[2]);
      __debug.walk.vel.set(0, 0, 0);
      __debug.walkStep(2);
      const sp = __film.v(__floorW(0, c.pos.x, 0, c.pos.z)), up = __film.v(__upFn());
      const d = sp.clone().sub(__debug.ship.position); d.addScaledVector(up, -d.dot(up)).normalize();
      __debug.walk.heading.copy(d);
      window.__talkHold = 3;
      window.__talkSpk = () => sp.toArray();
    });
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await talk(s, page, 4, 3, [2, 4]);
    console.log('  errand:', await page.evaluate(() => __debug.errand()));
    // the sofa on its lit ring, low and close; the pilot steps up to it
    await page.evaluate(() => {
      const sp = __debug.walkSite().mallPicks.spots.find((x) => x.id === 'sofa');
      const me = __floorW(sp.level, sp.x - 2.5, 0, sp.z + 1.5);
      __debug.ship.position.set(me[0], me[1], me[2]);
      __debug.walk.vel.set(0, 0, 0);
      __debug.walkStep(2);
      const at = __film.v(__floorW(sp.level, sp.x, 0, sp.z)), up = __film.v(__upFn());
      const d = at.clone().sub(__debug.ship.position); d.addScaledVector(up, -d.dot(up)).normalize();
      __debug.walk.heading.copy(d);
      window.__sofa = sp;
    });
    await s.run(page, 2.5, ({ t }) => {
      const M = window.__M, sp = window.__sofa, k = __film.ease(t / 2.5), c = __film.lerp(M.sofa.from, M.sofa.to, k);
      window.__filmCam = { pos: __floorW(sp.level, sp.x + c.pos[0], c.pos[1], sp.z + c.pos[2]), target: __floorW(sp.level, sp.x + c.target[0], c.target[1], sp.z + c.target[2]), up: __upFn() };
    });
    // the piece is taken (the game's own hand-over is a menu); back to Maribel for the car
    await page.evaluate(async () => {
      const inv = await import('/src/inventory.js');
      inv.grantDecor('sofa');
      const m = __debug.walkSite().interiorCrowds[0], c = m.citizens[0];
      const me = __floorW(0, c.pos.x, 0, c.pos.z + 2);
      __debug.ship.position.set(me[0], me[1], me[2]);
      __debug.walk.vel.set(0, 0, 0);
      __debug.walkStep(2);
      const sp = __film.v(__floorW(0, c.pos.x, 0, c.pos.z)), up = __film.v(__upFn());
      const d = sp.clone().sub(__debug.ship.position); d.addScaledVector(up, -d.dot(up)).normalize();
      __debug.walk.heading.copy(d);
      window.__talkHold = 2.75;
      window.__filmCam = null;
    });
    await s.skip(page, 0.3);
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await talk(s, page, 2, 2.75, [0]);
    console.log('  errand:', await page.evaluate(() => __debug.errand()), 'cargo:', await page.evaluate(() => __debug.inventory().cargo));
    s.done();
    await browser.close();
  },
  // Saturnia: the Sky City's approach control takes the helm (the arc round
  // the storm world and the descent, from the seat, then the city from above);
  // the High Cantor takes the car; the Rim Circuit.
  async saturnia() {
    const { browser, page, until } = await openGame(seed({ 'terra-errand': 'car' }, { cargo: ['raceCar'] }));
    await inFlight(page, until, true);
    await page.evaluate((S) => {
      window.__S = S;
      __debug.skyApproach(1, 300);
      const sh = __debug.ship, p = __fh.planet('saturnia'), up = sh.position.clone().sub(p.body.position).normalize();
      sh.quaternion.setFromRotationMatrix(new __THREE.Matrix4().lookAt(sh.position, sh.position.clone().add(sh.velocity), up));
      window.__filmCam = null;
      window.__skyW = (x, y, z) => { const c = __debug.skyCity; return new __THREE.Vector3(x, y, z).applyQuaternion(c.group.quaternion).add(c.group.position).add(c.planet.group.position).toArray(); };
      window.__upFn = () => { const a = __skyW(0, 0, 0), b = __skyW(0, 1, 0); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
    }, SKY);
    await page.evaluate(() => __film.start());
    const s = new Shoot('saturnia');
    // the capture and the arc from the seat (the first seconds are the straight run in)
    await s.skip(page, SKY.skipIn);
    await s.run(page, SKY.seat, null, () => __debug.skyState().landState === 'landed');
    // the descent: the city from above, the camera sweeping round the pad as the ship comes down
    await page.evaluate(() => { __debug.hideCockpit = true; });
    await s.run(page, SKY.over, ({ t }) => {
      const S = window.__S, k = __film.ease(t / S.over), c = __film.lerp(S.overCam.from, S.overCam.to, k);
      window.__filmCam = { pos: __skyW(c.pos[0], c.pos[1], c.pos[2]), target: __skyW(c.target[0], c.target[1], c.target[2]), up: __upFn() };
    }, () => __debug.skyState().landState === 'landed');
    console.log('  landed:', await page.evaluate(() => __debug.skyState().landState));
    // out, and up the pier to the High Cantor (lines 1, 2 and 4)
    await page.evaluate(() => {
      __debug.skyStepOut();
      window.__filmCam = null;
    });
    await s.skip(page, 0.3);
    await page.evaluate(() => {
      const sky = __debug.walkSite().sky, c = sky.cantor.spot;
      sky.place(c.x, c.y, c.z + 2.2);
      sky.sWalk.yaw = Math.PI;
      window.__talkHold = 3;
      window.__talkSpk = () => __skyW(c.x, c.y, c.z);
    });
    await s.skip(page, 0.3);
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await talk(s, page, 3, 3, [2, 4]);
    console.log('  errand:', await page.evaluate(() => __debug.errand()));
    // the race: check in at the booth; the grid, the start, the first bend from the chase camera
    await page.evaluate(() => {
      const sky = __debug.walkSite().sky, b = __debug.skyCity.booth;
      sky.place(b.x + 2, 0, b.z);
      sky.sWalk.yaw = Math.atan2(b.x - (b.x + 2), b.z - b.z);
      window.__filmCam = null;
    });
    await s.skip(page, 0.3);
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await page.evaluate(() => { __debug.input.interact = true; });
    await s.run(page, SKY.race, ({ t }) => {
      const r = __debug.walkSite().sky.race;
      __debug.input.forward = r.phase === 'go';
      if (t >= window.__S.race - 0.6 && r.phase === 'go') { r.cars[0].done = true; r.cars[0].finishT = 1; }
    });
    console.log('  race:', await page.evaluate(() => { const r = __debug.walkSite().sky.race; return [r.phase, r.place, r.message]; }), 'errand:', await page.evaluate(() => __debug.errand()));
    await page.evaluate(() => { __debug.input.forward = false; });
    s.done();
    await browser.close();
  },
  // Neptunia: approach control takes the helm over the storm sea; the Indigo
  // Reach; Madame Ossva's offer (the game's cinematic camera); the riser down
  // to the seabed; the charge, and the white.
  async neptunia() {
    const { browser, page, until } = await openGame(seed({ 'terra-errand': 'sent' }));
    await inFlight(page, until, true);
    await page.evaluate((R) => {
      window.__R = R;
      __debug.reachApproach(0, 300);
      const sh = __debug.ship, p = __fh.planet('neptunia'), up = sh.position.clone().sub(p.body.position).normalize();
      sh.quaternion.setFromRotationMatrix(new __THREE.Matrix4().lookAt(sh.position, sh.position.clone().add(sh.velocity), up));
      window.__reachW = (x, y, z) => { const a = __debug.reachShip.anchor; a.updateWorldMatrix(true, false); return new __THREE.Vector3(x, y, z).applyMatrix4(a.matrixWorld).toArray(); };
      window.__filmCam = null;
    }, REACH);
    await page.evaluate(() => __film.start());
    const s = new Shoot('neptunia');
    await s.skip(page, REACH.skipIn);
    await s.run(page, REACH.seat, null, () => __debug.reachState().landState === 'landed');
    // the Reach on her sea, from beside her, as the ship settles
    await page.evaluate(() => { __debug.hideCockpit = true; });
    await s.run(page, REACH.side, ({ t }) => {
      const R = window.__R, k = __film.ease(t / R.side), c = __film.lerp(R.sideCam.from, R.sideCam.to, k);
      window.__filmCam = { pos: __reachW(c.pos[0], c.pos[1], c.pos[2]), target: __reachW(c.target[0], c.target[1], c.target[2]), up: __fh.up() };
    });
    await tickUntil(page, () => __debug.reachState().landState === 'landed', 'landed on the Reach', 20);
    await page.evaluate(() => { __debug.reachStepOut(); window.__filmCam = null; });
    await s.skip(page, 0.5);
    // Madame Ossva on the bridge: the offer (lines 1 and 2), the choice, the lift unsealed
    await page.evaluate(() => {
      const R = window.__R, o = R.ossva;
      __debug.reachPlace(o.x, o.y, o.z + 2.2);
      const sp = __film.v(__reachW(o.x, o.y, o.z)), up = __film.v(__fh.up());
      const d = sp.clone().sub(__debug.ship.position); d.addScaledVector(up, -d.dot(up)).normalize();
      __debug.walk.heading.copy(d);
      __debug.walkStep(2);
      window.__talkHold = 2.2;
      window.__talkSpk = () => sp.toArray();
    });
    // (the Reach heaves: her prompt can take a moment to come up; closer if it does not)
    await tickUntil(page, () => /OSSVA|TALK/.test(__debug.promptText() || ''), 'Ossva', 2).catch(async () => {
      await page.evaluate(() => { const o = window.__R.ossva; __debug.reachPlace(o.x, o.y, o.z + 1.7); __debug.walkStep(2); });
      await tickUntil(page, () => /OSSVA|TALK/.test(__debug.promptText() || ''), 'Ossva', 3);
    });
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await talk(s, page, 4, 2.2, [2, 3]);
    // (read the journal: __debug.reachCharge() with no stage would CLEAR it)
    console.log('  charge:', await page.evaluate(() => JSON.parse(localStorage.getItem('fgsf.journal') || '{}').quests?.['neptunia-charge']));
    // the riser: into the cab, E, and down through the glass
    await page.evaluate(() => {
      const R = window.__R, c = __debug.reachShip.tube.spots.cab;
      __debug.reachPlace(c.x, R.cab.y, c.z);
      __debug.walkStep(2);
      window.__filmCam = null;
    });
    await s.skip(page, 0.3);
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await page.evaluate(() => { __debug.input.interact = true; });
    await s.skip(page, 1.5);
    await s.run(page, 5.5, ({ t }) => {
      const R = window.__R, tube = __debug.reachShip.tube, c = tube.spots.cab, y = tube.state.cabY;
      const o = t < 2.8 ? R.cab.inside : R.cab.outside;
      window.__filmCam = { pos: __reachW(c.x + o.pos[0], y + o.pos[1], c.z + o.pos[2]), target: __reachW(c.x + o.target[0], y + o.target[1], c.z + o.target[2]), up: __fh.up() };
    });
    console.log('  cab:', await page.evaluate(() => { const t = __debug.reachShip.tube; return [t.state.mode, Math.round(t.state.cabY), t.habY]; }));
    // the habitat at the bottom: the console, the pilot's hand, and the white
    await page.evaluate(() => {
      const R = window.__R, tube = __debug.reachShip.tube, cs = tube.spots.console;
      tube.state.mode = 'down'; tube.state.cabY = tube.habY + 0.3; // (the next step seats the cab)
      __debug.reachPlace(cs.x, tube.habY + 0.2, cs.z);
      __debug.walkStep(2);
    });
    await s.skip(page, 0.3);
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await s.run(page, 2.5, ({ t }) => {
      const R = window.__R, tube = __debug.reachShip.tube, cs = tube.spots.console, y = tube.habY, k = __film.ease(t / 2.5), c = __film.lerp(R.console.from, R.console.to, k);
      window.__filmCam = { pos: __reachW(cs.x + c.pos[0], y + c.pos[1], cs.z + c.pos[2]), target: __reachW(cs.x + c.target[0], y + c.target[1], cs.z + c.target[2]), up: __fh.up() };
    });
    await page.evaluate(() => { __debug.input.interact = true; });
    // the white comes up in 0.45 s and stays up: the cut to the wreck is from white
    await s.run(page, 2.2, () => { if (__debug.flash >= 1 || __debug.phase === 'menu') window.__filmWhite = 1; });
    console.log('  phase:', await page.evaluate(() => [__debug.phase, JSON.parse(localStorage.getItem('fgsf.journal') || '{}').quests?.['neptunia-charge'], __debug.flash]));
    s.done();
    await browser.close();
  },
  // The wreck: Neptunia broken, the camera swinging round the break; the dark
  // hull of the Reach adrift, the ship closing on her deck.
  async wreck() {
    const { browser, page, until } = await openGame(seed({ 'terra-errand': 'sent', 'neptunia-charge': 'blown' }));
    await inFlight(page, until, true);
    await page.evaluate((Wk) => {
      window.__Wk = Wk;
      __debug.shatterView(Wk.distR, Wk.az.from, Wk.lift);
      __debug.paused = false;
      __debug.hideCockpit = true;
    }, WRECK);
    await page.evaluate(() => __film.start());
    const s = new Shoot('wreck');
    await s.run(page, 7, ({ t }) => {
      const Wk = window.__Wk, p = __fh.planet('neptunia'), sh = __debug.shatter, q = p.surface.getWorldQuaternion(new __THREE.Quaternion());
      const az = Wk.az.from + (Wk.az.to - Wk.az.from) * __film.ease(t / 7);
      const d = sh.T1.clone().multiplyScalar(Math.cos(az)).addScaledVector(sh.T2, Math.sin(az)).addScaledVector(sh.N, Wk.lift).normalize().applyQuaternion(q);
      const look = p.group.position.clone().addScaledVector(sh.N.clone().applyQuaternion(q), p.radius * 0.7);
      window.__filmCam = { pos: look.clone().addScaledVector(d, p.radius * Wk.distR).toArray(), target: look.toArray() };
    });
    // the approach to the wreck, from the seat
    await page.evaluate(() => { __debug.wreckApproach(); const sh = __debug.ship; sh.quaternion.setFromRotationMatrix(new __THREE.Matrix4().lookAt(sh.position, sh.position.clone().add(sh.velocity), new __THREE.Vector3(0, 1, 0))); __debug.hideCockpit = false; window.__filmCam = null; });
    await s.run(page, WRECK.seat, null, () => __debug.wreckState().landState === 'landed');
    console.log('  wreck:', await page.evaluate(() => __debug.wreckState().landState));
    s.done();
    await browser.close();
  },
  // Rustia: the Emberdeep cage down; the ore in the stope; the cathedral; up,
  // and the ore to Baron Rynva (the script's two-shot and close-up), and his secret.
  async rustia() {
    const { browser, page, until } = await openGame(seed({ 'terra-errand': 'done', 'neptunia-charge': 'blown' }));
    await onFoot(page, until, 'rustia');
    await page.evaluate((M) => {
      window.__Mn = M;
      const mh = __debug.walkSite().minehead;
      __fh.put(mh.spot.x, mh.spot.y + 0.1, mh.spot.z);
      __debug.walkStep(2);
      window.__mineW = (x, y, z) => __debug.walkSite().mine.mine.group.localToWorld(new __THREE.Vector3(x, y, z)).toArray();
      window.__upFn = () => { if (!__debug.walkSite().mine) return null; const a = __mineW(0, 0, 0), b = __mineW(0, 1, 0); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
    }, MINE);
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    await page.evaluate(() => __film.start());
    const s = new Shoot('rustia');
    await page.evaluate(() => { __debug.input.interact = true; });
    await s.skip(page, 0.3);
    await until(() => !!__debug.walkSite().mine, 'the mine');
    await s.run(page, MINE.ride, ({ t }) => {
      const M = window.__Mn, m = __debug.walkSite().mine;
      m.mWalk.view = 'fp';
      m.mWalk.pitch = t < 3 ? M.up : 0.1;
      window.__filmCam = null;
    });
    await page.evaluate(() => { const m = __debug.walkSite().mine; m.finishRide(); m.mWalk.view = 'tp'; m.mWalk.pitch = 0; });
    await s.skip(page, 1);
    // the stope: the ore in its ring of light; E
    await page.evaluate(() => {
      const m = __debug.walkSite().mine, P = m.places;
      m.place(P.ore.x - 1.8, P.ore.z);
      m.mWalk.yaw = Math.atan2(1.8, 0);
    });
    await s.skip(page, 0.3);
    console.log('  prompt:', await page.evaluate(() => __debug.walkSite().mine.promptText()));
    await s.run(page, 3, ({ i, t, fps }) => {
      const M = window.__Mn, P = __debug.walkSite().mine.places, k = __film.ease(t / 3), c = __film.lerp(M.ore.from, M.ore.to, k);
      window.__filmCam = { pos: __mineW(P.ore.x + c.pos[0], c.pos[1], P.ore.z + c.pos[2]), target: __mineW(P.ore.x + c.target[0], c.target[1], P.ore.z + c.target[2]), up: __fh.up() };
      if (__film.cue(i, 2.2, fps)) __debug.input.interact = true;
    });
    console.log('  cargo:', await page.evaluate(() => __debug.inventory().cargo));
    // the cathedral: down the nave, then the chancel
    await page.evaluate(() => { const m = __debug.walkSite().mine, P = m.places; m.place(P.narthex.x, P.narthex.z); m.mWalk.yaw = 0; m.mWalk.pitch = 0.08; window.__filmCam = null; });
    await s.run(page, 4, () => { __debug.input.forward = true; });
    await page.evaluate(() => { __debug.input.forward = false; const m = __debug.walkSite().mine, P = m.places; m.place(P.naveMid.x, P.naveMid.z); });
    await s.run(page, 4, ({ t }) => {
      const M = window.__Mn, k = __film.ease(t / 4), c = __film.lerp(M.chancel.from, M.chancel.to, k);
      window.__filmCam = { pos: __mineW(c.pos[0], c.pos[1], c.pos[2]), target: __mineW(c.target[0], c.target[1], c.target[2]), up: __fh.up() };
    });
    // up: the cage to the surface, and the Baron in his penthouse
    await page.evaluate(() => { const m = __debug.walkSite().mine, P = m.places; m.place(P.cage.x, P.cage.z); window.__filmCam = null; });
    await s.skip(page, 0.3);
    await page.evaluate(() => { __debug.walkSite().mine.interact(); __film.tick(0.1); __debug.walkSite().mine.finishRide(); });
    await tickUntil(page, () => !__debug.walkSite().mine && __debug.phase === 'walk', 'the surface', 20);
    await page.evaluate(() => {
      const h = __debug.walkSite().city.homes.find((x) => x.penthouse), a = h.anchor;
      __fh.put(a.x + Math.sin(a.face) * 2, a.y, a.z + Math.cos(a.face) * 2);
      __fh.face(a.x, a.y, a.z);
      __debug.walkStep(4);
      window.__talkHold = 3.5;
      window.__talkSpk = () => __fh.cityW(a.x, a.y, a.z);
    });
    await s.skip(page, 0.3);
    console.log('  prompt:', await page.evaluate(() => __debug.promptText()));
    // the hand-over (lines 1 and 3), the secret (yes; lines 2 and 3)
    await talk(s, page, 5, 3.5, [1, 3, 5]);
    console.log('  upgrades:', await page.evaluate(() => __debug.inventory().upgrades), 'tenretni:', await page.evaluate(() => __debug.tenretni.state()));
    s.done();
    await browser.close();
  },
  // The war: the three worlds' fleets over the system, wide; a pass along a
  // Rustian warship in its dogfight; the Last Seam broken, and Vask's word.
  async war() {
    const { browser, page, until } = await openGame(seed());
    await inFlight(page, until);
    await page.evaluate((Wr) => { window.__Wr = Wr; __debug.hideCockpit = true; }, WAR);
    await until(() => { const f = __debug.tenretni.fleets(); return !!(f && f.warState().k > 0.95); }, 'the war');
    await page.evaluate(() => __film.start());
    const s = new Shoot('war');
    await s.run(page, WAR.wide, ({ t }) => {
      const Wr = window.__Wr, f = __debug.tenretni.fleets(), c = __film.v(f.warState().center), k = __film.ease(t / Wr.wide);
      const o = Wr.wideCam.from.map((v, i) => v + (Wr.wideCam.to[i] - v) * k);
      window.__filmCam = { pos: c.clone().add(__film.v(o)).toArray(), target: c.toArray() };
    });
    await page.evaluate(() => {
      const f = __debug.tenretni.fleets(), ws = f.ships.filter((x) => x.alive && x.kind === 'warship');
      window.__warship = ws.find((x) => x.faction === 'rustia' && !x.lead) || ws[0];
    });
    await s.run(page, WAR.close, ({ t }) => {
      const w = window.__warship, R = w.cls.radius, k = t / window.__Wr.close;
      const fwd = new __THREE.Vector3(0, 0, -1).applyQuaternion(w.group.quaternion), right = new __THREE.Vector3(1, 0, 0).applyQuaternion(w.group.quaternion), up = new __THREE.Vector3(0, 1, 0).applyQuaternion(w.group.quaternion);
      const pos = w.group.position.clone().addScaledVector(fwd, R * (2.5 - 5 * k)).addScaledVector(right, R * 1.4).addScaledVector(up, R * 0.5);
      window.__filmCam = { pos: pos.toArray(), target: w.group.position.toArray(), up: up.toArray() };
    });
    // (the pilot up from the seat: a transmission is closed at once on anyone sitting in it)
    await page.evaluate(() => { __debug.interior.stand(); __debug.tenretni.warLoss(0.3); const f = __debug.tenretni.fleets(); window.__seam = f.ships.find((x) => x.id === 'rustia:w1'); });
    await s.run(page, WAR.loss, ({ t }) => {
      const w = window.__seam, R = w.cls.radius;
      const pos = w.group.position.clone().add(new __THREE.Vector3(R * 3, R * 1.2, R * 3).applyQuaternion(w.group.quaternion));
      window.__filmCam = { pos: pos.toArray(), target: w.group.position.toArray() };
    });
    console.log('  loss:', await page.evaluate(() => __debug.tenretni.warLoss()), 'cine:', await page.evaluate(() => [__debug.cine.active(), document.querySelector('#cineTalk') && document.querySelector('#cineTalk').className, !!document.querySelector('#dlgPanel.open'), __debug.phase, __debug.paused]));
    s.done();
    await browser.close();
  },
  // Tenretni: the glide to the hold off Terra; the wormhole opening off the
  // stern; the machine world coming through.
  async tenretni() {
    const { browser, page, until } = await openGame(seed({ tenretni: 'armed' }, { upgrades: ['patio'] }));
    await inFlight(page, until);
    await page.evaluate((T) => { window.__Tn = T; __debug.hideCockpit = true; __debug.pose('terra', 3.0, 1); }, TEN);
    await until(() => __debug.tenretni.loaded || __debug.tenretni.state().loaded, 'the chunk');
    await page.evaluate(() => { __debug.tenretni.arrive(); });
    await page.evaluate(() => __film.start());
    const s = new Shoot('tenretni');
    // the stern's view, the whole way: the glide swings Terra into it, then the wormhole opens there
    const aft = ({ t }) => {
      const T = window.__Tn, sh = __debug.ship, k = __film.ease((window.__aftT + t) / (T.glide + T.open + T.through)), c = __film.lerp(T.cam.from, T.cam.to, k);
      const L = (x, y, z) => new __THREE.Vector3(x, y, z).applyQuaternion(sh.quaternion).add(sh.position).toArray();
      // on the glide the ship still points along her run: look at Terra herself until the hold
      const terra = window.__aftT ? null : __fh.planet('terra').body.position.toArray();
      window.__filmCam = { pos: L(c.pos[0], c.pos[1], c.pos[2]), target: terra || L(c.target[0], c.target[1], c.target[2]) };
    };
    await page.evaluate(() => { window.__aftT = 0; });
    await s.run(page, TEN.glide, aft);
    await tickUntil(page, () => __debug.tenretni.state().state === 'wait', 'the hold', 15);
    await page.evaluate((o) => { __debug.tenretni.start(); __debug.tenretni.seek(1); window.__aftT = o; }, TEN.glide);
    await s.run(page, TEN.open, aft);
    await page.evaluate((o) => { __debug.tenretni.seek(window.__Tn.seek); window.__aftT = o; }, TEN.glide + TEN.open);
    await s.run(page, TEN.through, aft);
    console.log('  story:', await page.evaluate(() => { const st = __debug.tenretni.state(); return [st.state, st.u]; }));
    s.done();
    await browser.close();
  },
};
const ORDER = ['terra', 'governor', 'mall', 'saturnia', 'neptunia', 'wreck', 'rustia', 'war', 'tenretni'];

// --- assembly: the frames in order, the words as subtitles, the song ---
function assemble() {
  const all = path.join(FILM, 'frames');
  fs.rmSync(all, { recursive: true, force: true });
  fs.mkdirSync(all, { recursive: true });
  let n = 0;
  const hud = [];
  for (const name of ORDER) {
    const dir = path.join(FILM, `seg-${name}`);
    if (!fs.existsSync(path.join(dir, 'hud.json'))) throw new Error(`segment ${name} has not been shot`);
    const h = JSON.parse(fs.readFileSync(path.join(dir, 'hud.json'), 'utf8'));
    for (let i = 0; i < h.length; i++) {
      fs.symlinkSync(path.join(dir, `${String(i).padStart(6, '0')}.jpg`), path.join(all, `${String(n++).padStart(6, '0')}.jpg`));
      hud.push(h[i]);
    }
  }
  const total = n / FPS;
  const song = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SONG]).toString();
  const end = Math.min(total, song);
  console.log(`${n} frames, ${total.toFixed(1)} s; the song ${song.toFixed(1)} s; the film ${end.toFixed(1)} s`);
  fs.writeFileSync(path.join(FILM, 'subs.ass'), subtitles(hud));
  const out = path.join(FILM, 'beginning-move-78.mp4');
  const fadeOut = Math.max(0, end - 1.6);
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-stats',
    '-framerate', String(FPS), '-i', path.join(all, '%06d.jpg'),
    '-i', SONG,
    '-filter_complex', `[0:v]fade=t=in:st=0:d=1.2,ass=${path.join(FILM, 'subs.ass')},fade=t=out:st=${fadeOut.toFixed(2)}:d=1.6[v]`, '-map', '[v]', '-map', '1:a',
    '-af', `afade=t=out:st=${fadeOut.toFixed(2)}:d=1.6`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
    out,
  ], { stdio: 'inherit' });
  console.log('wrote', out);
}

// The words, as ASS: the bars of a scene, the line under them with the speaker in
// gold (up top outside a scene), the clocks or panel top left, a toast, the white.
function subtitles(hud) {
  const ts = (f) => {
    const s = f / FPS;
    return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  };
  const esc = (t) => t.replace(/\\/g, '\\\\').replace(/\{/g, '(').replace(/\}/g, ')').replace(/\n/g, '\\N');
  const runs = (key) => {
    const out = [];
    let cur = null;
    hud.forEach((h, i) => {
      const v = key(h);
      if (cur && cur.v === v) cur.end = i + 1;
      else {
        if (cur) out.push(cur);
        cur = { v, start: i, end: i + 1 };
      }
    });
    if (cur) out.push(cur);
    return out;
  };
  const ev = [];
  const BAR = Math.round(H * 0.12);
  for (const r of runs((h) => h.cine)) {
    if (!r.v) continue;
    const a = ts(r.start), b = ts(r.end);
    ev.push(`Dialogue: 0,${a},${b},Bar,,0,0,0,,{\\an7\\pos(0,0)\\move(0,${-BAR},0,0,0,900)\\p1\\c&H000000&}m 0 0 l ${W} 0 ${W} ${BAR} 0 ${BAR}{\\p0}`);
    ev.push(`Dialogue: 0,${a},${b},Bar,,0,0,0,,{\\an7\\move(0,${H},0,${H - BAR},0,900)\\p1\\c&H000000&}m 0 0 l ${W} 0 ${W} ${BAR} 0 ${BAR}{\\p0}`);
  }
  for (const r of runs((h) => (h.line ? `${h.cine ? 1 : 0}|${h.who || ''}|${h.line}` : null))) {
    if (!r.v) continue;
    const [cine, who, line] = r.v.split('|');
    const words = who ? line.slice(who.length).replace(/^\s*—?\s*/, '') : line;
    const text = (who ? `{\\c&H7AD2FF&}${esc(who.toUpperCase())}{\\c&HFFFEF2&}  ` : '') + esc(words.toUpperCase());
    ev.push(`Dialogue: 2,${ts(r.start)},${ts(r.end)},${cine === '1' ? 'Line' : 'LineTop'},,0,0,0,,{\\fad(300,300)}${text}`);
  }
  for (const r of runs((h) => h.clocks || h.panel || h.toast || null)) {
    if (!r.v) continue;
    ev.push(`Dialogue: 2,${ts(r.start)},${ts(r.end)},Panel,,0,0,0,,${esc(r.v.toUpperCase())}`);
  }
  for (const r of runs((h) => Math.round(h.white * 40) / 40)) {
    if (!r.v) continue;
    const alpha = Math.round(255 * (1 - r.v)).toString(16).padStart(2, '0').toUpperCase();
    ev.push(`Dialogue: 3,${ts(r.start)},${ts(r.end)},Bar,,0,0,0,,{\\an7\\pos(0,0)\\p1\\c&HFFFFFF&\\1a&H${alpha}&}m 0 0 l ${W} 0 ${W} ${H} 0 ${H}{\\p0}`);
  }
  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Line,Liberation Mono,22,&H00FFFEF2,&H00FFFFFF,&H2E0E0803,&H2E0E0803,0,0,0,0,100,100,4.5,0,3,10,0,2,80,80,${Math.round(H * 0.145)},1
Style: LineTop,Liberation Mono,22,&H00FFFEF2,&H00FFFFFF,&H2E0E0803,&H2E0E0803,0,0,0,0,100,100,4.5,0,3,10,0,8,80,80,${Math.round(H * 0.17)},1
Style: Panel,Liberation Mono,16,&H00FFF7A9,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,2.5,0,1,1,0,7,28,0,22,1
Style: Bar,Liberation Mono,20,&H00000000,&H00000000,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${ev.join('\n')}`;
}

// --- main ---
const arg = process.argv[2];
if (!arg || (arg !== 'assemble' && arg !== 'all' && arg !== 'probe' && !SEGMENTS[arg])) {
  console.log(`usage: node scripts/film-beginning.mjs <${Object.keys(SEGMENTS).join('|')}|assemble|all>
       node scripts/film-beginning.mjs probe <world|fly> '<js, in the page, after the game is on foot there>' [seed json] [still.jpg]`);
  process.exit(1);
}
fs.mkdirSync(FILM, { recursive: true });
if (arg === 'probe') {
  // a look at the game's state on foot somewhere (or in flight), for setting up a shot
  const [, , , world, js, seedJson, still] = process.argv;
  const { browser, page, until } = await openGame(seed(...(seedJson ? JSON.parse(seedJson) : [])));
  if (world === 'fly') await inFlight(page, until); else await onFoot(page, until, world);
  await page.evaluate(() => __film.start());
  const out = await page.evaluate(`(async () => { ${js} })()`);
  console.log(JSON.stringify(out, null, 1));
  // stills the probe put in window.__stills ({ name: dataURL }) go beside `still`
  const more = await page.evaluate(() => window.__stills || null);
  if (more && still) for (const [k, v] of Object.entries(more)) fs.writeFileSync(still.replace(/\.jpg$/, `-${k}.jpg`), Buffer.from(v.slice(v.indexOf(',') + 1), 'base64'));
  if (still) {
    // (the grab in the same evaluate as the tick: the canvas is cleared between)
    const img = await page.evaluate((dt) => { __film.tick(dt); return __debug.renderer.domElement.toDataURL('image/jpeg', 0.9); }, 1 / FPS);
    fs.writeFileSync(still, Buffer.from(img.slice(img.indexOf(',') + 1), 'base64'));
  }
  await browser.close();
} else if (arg === 'all') {
  for (const name of ORDER) {
    console.log(`\n== ${name}`);
    await SEGMENTS[name]();
  }
  assemble();
} else if (arg === 'assemble') assemble();
else {
  console.log(`\n== ${arg}`);
  await SEGMENTS[arg]();
}
