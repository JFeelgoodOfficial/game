#!/usr/bin/env node
// A film of Entry Zero's end (GDD 5.7.5), shot from the game itself.
//
//   node scripts/film-entry-zero.mjs <segment>     shoot one segment's frames
//   node scripts/film-entry-zero.mjs assemble      cut them together with the song
//   node scripts/film-entry-zero.mjs all           every segment in turn, then assemble
//
// Needs the dev server on http://localhost:5173 (npm run dev), the pre-installed
// Playwright chromium, and ffmpeg. Under SwiftShader a frame takes about half a
// second at 1280x720, so the whole film (24 fps, 3:36) is most of an hour.
//
// How it works: the page's performance.now and requestAnimationFrame are
// replaced before the game loads, so the game's frame loop runs only when
// __film.tick(dt) is called, exactly one frame at a time. Each film frame is
// one tick and one read of the canvas in the same task (the canvas keeps no
// drawing buffer, as src/capture.js says). The chapter HUD is DOM, so the
// line, the clocks, the bars and the white are read with each frame and put
// back as subtitles (ASS) at assembly: the words are the game's own, timed as
// it said them. A free camera (window.__filmCam) is set from a wrapper on the
// camera's updateMatrixWorld, so it wins over whatever the game set that
// frame; on the ground the hologram's close-ups go through the scene's own
// dev hook instead (groundSet({ cam }), in the stage's frame).
//
// Segments, in order (film seconds):
//   arrival   0–24    the ship over the megaworld, and down to the pad
//   city     24–36    out of the door and along the City of Light
//   centre   36–56    the fall to the first world, the lamp band by band, then every band
//   ground   56–138   the cavern, the three relics, the hologram wide and close
//   era     138–160   the City a million years on: the skyline, the terrace, the gallery's show
//   launch  160–214   aboard: the deck of the bridge, the crew, the megaworld astern, the hole
//
// Output: film/entry-zero-jagged-dreamer.mp4 (film/ is ignored by git).

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FILM = path.join(ROOT, 'film');
const SONG = path.join(ROOT, 'music', 'wave-collector-jagged-dreamer.mp3');
const FPS = +(process.env.FILM_FPS || 24), W = 1280, H = 720; // (FILM_FPS=2 for a quick dry run of a route; the loop clamps a step to 0.1 s, so beats run slow)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- the cameras, where the film has its own ---
// In flight: offsets from the ship, in the world's frame (the plane is y-down from the ship).
const FLIGHT = {
  wideFrom: { pos: [0, 160, 400], target: [0, -300, -1200] },
  wideTo: { pos: [60, 90, 220], target: [0, -200, -900] },
  // (from the side and low, so the pad's glow is under the frame and the sky over it)
  landFrom: { pos: [360, 90, 260], target: [0, 40, -200] },
  landTo: { pos: [170, 40, 120], target: [0, 10, -80] },
};
// On the ground: the hologram's close-ups, [holo second, seconds, { off, at }] in the
// stage's frame (x to the watchers' right, y up, z toward them), or null for the scene's own camera.
const HOLO_SHOTS = [
  [0, 4, null], // the beams rise, the three watch
  [4, 5.5, { off: [3.4, 1.5, 4.6], at: [0, 0.6, -0.8] }], // the street, the child crossing
  [9.5, 6.5, { off: [-3.0, 0.8, 2.6], at: [-1.2, 0.4, 0.2] }], // the vehicle, the child down, the parent
  [17, 12, { off: [2.8, 1.7, 3.0], at: [0.3, 0.9, -0.4] }], // the lab, the parts on the bench
  [30, 3, { off: [-2.2, 1.3, 2.4], at: [0.3, 0.8, -0.6] }], // the eyes
  [33, 4, { off: [-2.4, 1.1, 3.2], at: [1.0, 0.7, 1.0] }], // up, and held
  [41, 12, { off: [3.4, 2.0, 3.8], at: [0.2, 0.9, 0] }], // the robot child at the bench, the three it makes, the crowd behind
  [57, 3, null], // the watchers
  [60, 12, { off: [0, 2.6, 8.0], at: [0, 2.4, 0] }], // the change: the dust lifts, the ring forms and turns
];
// On the bridge: a sweep over the command deck, in the site's frame ([x, y, z] from the helm).
const DECK = { from: { pos: [0, 3.0, 9], target: [0, 1.2, 0] }, to: { pos: [-6, 2.2, 5], target: [0, 1.4, -4] } };
// At the gallery's rim before boarding, the four of them looking at the finished ship: the walker's
// own camera (place, yaw, pitch, camDist) in the city's frame.
const RIM = { at: [-118, 0, -77], yaw: -Math.PI / 2, pitch: 0.22, dist: 8, seconds: 5 };
// The launch from outside, in the launch's frame: the bridge's middle is the origin, the bow
// faces -z, the hole is ahead at (0, 0.12, -1), the megaworld off the starboard quarter.
const OUTSIDE = {
  // off the port quarter: the ship and its strands pulling away, the megaworld beyond
  a: { from: { pos: [-170, 35, 80], target: [0, 10, 120] }, to: { pos: [-150, 25, 160], target: [0, 10, 120] } },
  // across the bow at the hole: its ring of light sweeps the frame as it opens, the dark takes the rest
  b: { from: { pos: [-140, 20, 150], target: [600, 150, -900] }, to: { pos: [-140, 20, 150], target: [1100, 200, -750] } },
  // from ahead, looking back: the ship coming on, and behind it everything, closing to a circle and going out
  c: { from: { pos: [30, 25, -220], target: [0, 8, 120] }, to: { pos: [40, 20, -200], target: [0, 8, 120] } },
};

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
    };
  });
  await page.addInitScript((seed) => {
    for (const [k, v] of Object.entries(seed)) localStorage[k] = typeof v === 'string' ? v : JSON.stringify(v);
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
        cam.up.set(0, 1, 0);
        cam.lookAt(c.target[0], c.target[1], c.target[2]);
      }
      return orig(f);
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

// a save on the far side, at a stage of Entry Zero
const seed = (stage, ez, ch = {}) => ({
  'nova7.coach': '6',
  'sf-walk-view': 'tp',
  'fgsf.journal': { codex: [], outcomes: [], quests: { tenretni: 'ship' } },
  'fgsf.inventory': { upgrades: ['patio', 'holodeck'] },
  'fgsf.tenretni': { city: [0.956, 0.174, -0.236], bore: [-0.18, -0.17, -0.97], rotY: 0.046, at: 'terra', end: 'far', eaten: ['wyattmattoe', 'neptunia'], size: 2.25, ch: { stage, epilogue: true, ez, ...ch } },
});
const EZ = { log: 63, frags: 7, stay: 'vask', node: 5, clock: 600 };

// the far side, in flight, from a cold start
async function inFlight(page, until) {
  await page.evaluate(() => {
    __debug.quality.set('medium');
    __debug.hideCockpit = true;
    __debug.launch();
  });
  await until(() => !!(__debug.tenretni.chapter && __debug.tenretni.chapter()), 'the chapter');
  await until(() => __debug.tenretni.far() && __debug.tenretni.far().state().active, 'the far side');
}
// into the City of Light on foot (the verify skill's route)
async function intoCity(page, until) {
  await inFlight(page, until);
  await until(() => __debug.farLanding.dock(), 'the dock');
  await until(() => __debug.farLanding.stepOut(), 'stepping out');
  await until(() => __debug.farLanding.door('city'), 'the city door');
  await until(() => __debug.tenretni.far() && __debug.tenretni.far().state().inCity, 'the city');
}
// through a door of the chapter's, and wait for the place
async function through(page, until, door, there) {
  await until((d) => __debug.farLanding.door(d), `the ${door} door`, door);
  await until(there, `arriving through ${door}`);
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
        return {
          img: __debug.renderer.domElement.toDataURL('image/jpeg', 0.9),
          line: line ? line.textContent : null,
          who: who ? who.textContent : null,
          clocks: q('.clocks.show') ? q('.clocks.show').textContent : null,
          panel: q('.panel.show') ? q('.panel.show').textContent : null,
          white: q('.white') ? +q('.white').style.opacity || 0 : 0,
          cine: !!(hud && hud.classList.contains('on')),
        };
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

const SEGMENTS = {
  // The ship small over the megaworld, towers and cages to the horizon; then
  // down to the pad (src/game.js farLanding.approach: 700 up, falling, and the
  // dock flies it the rest of the way).
  async arrival() {
    const { browser, page, until } = await openGame(seed('ez_relics', { ...EZ, frags: 0 }));
    await inFlight(page, until);
    await page.evaluate((F) => { window.__filmFlight = F; }, FLIGHT);
    await page.evaluate(() => __film.start());
    const s = new Shoot('arrival');
    // the game's own view ahead first (the white hole, the cages, the city), then
    // the plane from high and behind, then the approach at 12 and the pad by 21
    await s.run(page, 24, ({ i, t, fps }) => {
      const F = window.__filmFlight, p = __debug.ship.position;
      if (__film.cue(i, 12, fps)) __debug.farLanding.approach();
      if (t < 6) {
        window.__filmCam = null;
        return;
      }
      const k = t < 12 ? (t - 6) / 6 : (t - 12) / 12;
      const c = t < 12 ? __film.lerp(F.wideFrom, F.wideTo, k * k * (3 - 2 * k)) : __film.lerp(F.landFrom, F.landTo, k * k * (3 - 2 * k));
      window.__filmCam = { pos: [p.x + c.pos[0], p.y + c.pos[1], p.z + c.pos[2]], target: [p.x + c.target[0], p.y + c.target[1], p.z + c.target[2]] };
    });
    s.done();
    await browser.close();
  },
  // Out of the landing's door and along the balcony; then the skyline from it.
  async city() {
    const { browser, page, until } = await openGame(seed('ez_relics', { ...EZ, frags: 0 }));
    await intoCity(page, until);
    await page.evaluate(() => {
      const c = __debug.walkSite().capital;
      // (the door's plane is at z 10 behind: the camera must stay inside it)
      c.place(0, 0, 0);
      c.cWalk.yaw = Math.PI;
      c.cWalk.pitch = 0.1;
      c.cWalk.camDist = 6;
      window.__filmSky = { pos: c.toWorld(0, 2.4, -15), target: c.toWorld(0, 2.0, -70) };
      window.__filmSky2 = { pos: c.toWorld(0, 2.6, -23), target: c.toWorld(0, 2.0, -70) };
    });
    await page.evaluate(() => __film.start());
    const s = new Shoot('city');
    await s.run(page, 12, ({ t }) => {
      __debug.input.forward = t < 6;
      window.__filmCam = t < 8 ? null : __film.lerp(window.__filmSky, window.__filmSky2, (t - 8) / 4);
    });
    s.done();
    await browser.close();
  },
  // The fall to the first world (world/zeroplanet.js): the vessel is pushed down
  // with the lamp on one band after another; then every band at once, and the
  // world is there. The lattice ride (6 s, dark) is skipped.
  async centre() {
    const { browser, page, until } = await openGame(seed('ez_deep', { ...EZ, frags: 0 }));
    await intoCity(page, until);
    await through(page, until, 'well', () => __debug.tenretni.far().state().inSub);
    await page.evaluate(() => __debug.tenretni.far().state().subSet({ at: [0, -720, 0], lamp: { on: true, band: 0, energy: 1, dose: 0 } }));
    await page.evaluate(() => __film.start());
    const s = new Shoot('centre');
    const drive = ({ i, t, fps }) => {
      const st = __debug.tenretni.far().state();
      if (st.sub.zone === 5 && st.sub.ride < 0 && !window.__filmDown) {
        window.__filmDown = true;
        st.subSet({ pitch: -1.3, lamp: { on: true, band: 0, energy: 1 } });
      }
      // (sink: the way down is faster than the fall; level off over the ground)
      if (window.__filmDown && !window.__filmLevel && st.sub.hollow && st.sub.hollow.alt < 320) {
        window.__filmLevel = true;
        st.subSet({ pitch: -0.4 });
      }
      __debug.input.sprint = !!window.__filmDown && !window.__filmLevel;
      if ([2, 4.5, 7, 9.5].some((b) => __film.cue(i, b, fps))) __debug.input.bandPrev = true;
      __debug.input.allBands = t >= 12;
    };
    // (the ride: run, not recorded, and the way down begun)
    await s.run(page, 0, drive);
    for (let i = 0; i < 5 * FPS; i++) await page.evaluate((dt) => { __film.tick(dt); const st = __debug.tenretni.far().state(); if (st.sub.zone === 5 && st.sub.ride < 0 && !window.__filmDown) { window.__filmDown = true; st.subSet({ pitch: -1.3, lamp: { on: true, band: 0, energy: 1 } }); } __debug.input.sprint = !!window.__filmDown; }, 1 / FPS);
    await s.run(page, 16, drive);
    s.done();
    await browser.close();
  },
  // On the ground (world/zeroground.js): the cavern, the three relics read in
  // turn, the hologram wide and in close-ups (HOLO_SHOTS, the clock seeked
  // between them).
  async ground() {
    const { browser, page, until } = await openGame(seed('ez_relics', { ...EZ, frags: 0 }));
    await intoCity(page, until);
    await through(page, until, 'ground', () => __debug.tenretni.far().state().onGround);
    await page.evaluate(() => __film.start());
    const s = new Shoot('ground');
    const relics = (await page.evaluate(() => __debug.tenretni.far().state().ground.relics)).map((r) => ({ id: r.id, x: r.at[0], z: r.at[2] }));
    // arriving: a look round, then toward the first stone
    await page.evaluate(([x, z]) => { window.__filmFirst = Math.atan2(x, z - 2); }, [relics[0].x, relics[0].z]);
    await s.run(page, 4, ({ t }) => {
      const c = __debug.walkSite().capital;
      c.cWalk.camDist = 9;
      c.cWalk.yaw = t < 2 ? -0.4 + 0.5 * Math.sin(t * 0.9) : window.__filmFirst;
      c.cWalk.pitch = 0.08;
      __debug.input.forward = t >= 2;
    });
    // each relic: walked up to with the lamp on its band, and read. Q on the ground
    // steps the band forward: from blue-green, one to UV for the writing, one more
    // to IR for the hearth, two more to X-ray for what is buried
    const BAND = { writing: 1, hearth: 1, buried: 2 };
    for (const r of relics) {
      await page.evaluate(([x, z, steps]) => {
        const c = __debug.walkSite().capital;
        const d = Math.hypot(x, z), k = (d - 14) / d;
        c.place(x * k, 0, z * k);
        c.cWalk.yaw = Math.atan2(x * (1 - k), z * (1 - k));
        c.cWalk.pitch = 0.05;
        c.cWalk.camDist = 7;
        __debug.input.forward = false;
        window.__filmSteps = steps;
      }, [r.x, r.z, BAND[r.id]]);
      await s.run(page, 4, ({ i, fps }) => {
        __debug.input.forward = i < 1.0 * fps;
        if (window.__filmSteps > 0 && i >= 0.5 * fps) {
          window.__filmSteps--;
          __debug.input.bandPrev = true;
        }
        if (i > 1.3 * fps && !__debug.tenretni.far().state().ground.lamp.on) __debug.input.lampToggle = true;
      });
    }
    // the hologram, shot by shot
    for (const [at, seconds, cam] of HOLO_SHOTS) {
      await page.evaluate(([at, cam]) => __debug.tenretni.far().state().groundSet({ holo: at, cam }), [at, cam]);
      await s.run(page, seconds);
    }
    s.done();
    await browser.close();
  },
  // A million years on: the megaworld from the air (src/era.js, world/megaworld.js:
  // the same view as the arrival, so the difference shows), then the City of
  // Light (world/lightcity.js, world/eracity.js) in the rain (laid on at
  // assembly), the four of them at the gallery's rim over the yard, and the
  // ship showing what it made (world/eramade.js).
  async era() {
    const s = new Shoot('era');
    {
      // (no `home`: the ship is in flight, and the far side has the era on)
      const { browser, page, until } = await openGame(seed('ez_era', EZ));
      await inFlight(page, until);
      await page.evaluate((F) => { window.__filmFlight = F; }, FLIGHT);
      await page.evaluate(() => __film.start());
      await s.run(page, 8, ({ t }) => {
        const F = window.__filmFlight, p = __debug.ship.position, k = t / 8;
        const c = __film.lerp(F.wideFrom, F.wideTo, k * k * (3 - 2 * k));
        window.__filmCam = { pos: [p.x + c.pos[0], p.y + c.pos[1], p.z + c.pos[2]], target: [p.x + c.target[0], p.y + c.target[1], p.z + c.target[2]] };
      });
      await browser.close();
    }
    // (home: the ship is back, or the city skips its era set-up and the gallery shows nothing)
    const { browser, page, until } = await openGame(seed('ez_era', EZ, { home: true }));
    await intoCity(page, until);
    const put = (p, yaw, pitch, dist) => page.evaluate(([p, yaw, pitch, dist]) => {
      const c = __debug.walkSite().capital;
      c.place(...p);
      c.cWalk.yaw = yaw;
      c.cWalk.pitch = pitch;
      c.cWalk.camDist = dist;
      __debug.input.forward = false;
    }, [p, yaw, pitch, dist]);
    await put([0, 0, -2], Math.PI, 0.1, 10);
    await page.evaluate(() => __film.start());
    // the rain (RAIN.at .. +RAIN.seconds of this segment): the skyline, then the terrace floor
    await s.run(page, 5, ({ t }) => { __debug.walkSite().capital.cWalk.yaw = Math.PI + 0.12 * Math.sin(t * 0.5); });
    await put([0, 0, -70], Math.PI, -0.45, 10);
    await s.run(page, 5, ({ t }) => { __debug.walkSite().capital.cWalk.pitch = -0.45 + 0.05 * t; });
    // the gallery: the ship shows what it made (the show begins by itself within the gallery's reach)
    await put([-80, 0, -77], -Math.PI / 2, 0.12, 11);
    await s.run(page, 12, ({ t }) => { __debug.input.forward = t < 3; });
    s.done();
    await browser.close();
  },
  // Aboard (world/launch.js): the four of them at the gallery's rim with the
  // finished ship (RIM), the walk to its door, the door's white, a sweep over
  // the bridge's command deck; then the launch from
  // outside (OUTSIDE): the ship pulling away from the megaworld, the hole
  // opening across the bow, and from ahead the crossing, everything astern
  // closing to a circle and going out, the last line.
  async launch() {
    const { browser, page, until } = await openGame(seed('ez_era', { ...EZ, made: true }, { home: true }));
    await intoCity(page, until);
    await page.evaluate((R) => {
      const c = __debug.walkSite().capital;
      c.place(...R.at);
      c.cWalk.yaw = R.yaw;
      c.cWalk.pitch = R.pitch;
      c.cWalk.camDist = R.dist;
      window.__filmRimYaw = R.yaw;
    }, RIM);
    await page.evaluate(() => __film.start());
    const s = new Shoot('launch');
    await s.skip(page, 2.5); // (the captains come to the pilot)
    await s.run(page, RIM.seconds, ({ t }) => { __debug.walkSite().capital.cWalk.yaw = window.__filmRimYaw + 0.06 * Math.sin(t * 0.7); });
    await s.run(page, 1.5, () => { __debug.input.forward = true; });
    await page.evaluate(() => { __debug.input.forward = false; __debug.farLanding.door('launch'); });
    await s.run(page, 6, null, () => __debug.tenretni.far().state().onLaunch);
    // the deck, from the helm's frame
    await page.evaluate((D) => {
      const c = __debug.walkSite().capital, [hx, hz] = __debug.tenretni.far().state().launch.bridge.helm;
      const w = (p) => c.toWorld(hx + p[0], p[1], hz + p[2]);
      window.__filmDeck = { from: { pos: w(D.from.pos), target: w(D.from.target) }, to: { pos: w(D.to.pos), target: w(D.to.target) } };
      window.__filmOut = null;
    }, DECK);
    await s.run(page, 6, ({ t }) => {
      const k = Math.min(1, t / 6);
      window.__filmCam = __film.lerp(window.__filmDeck.from, window.__filmDeck.to, k * k * (3 - 2 * k));
    });
    // outside: each shot a drift between two poses over its seconds, from the launch's clock
    const outside = async (shot, from, to) => {
      await page.evaluate(([shot, from]) => { window.__filmOut = shot; __debug.tenretni.far().state().launchSeek(from); }, [shot, from]);
      await s.run(page, to - from, ({ t }) => {
        const o = window.__filmOut, k = Math.min(1, t / (window.__filmOutSec || 1));
        window.__filmCam = __film.lerp(o.from, o.to, k);
      });
    };
    await page.evaluate((sec) => { window.__filmOutSec = sec; }, 12);
    await outside(OUTSIDE.a, 6, 18);
    await page.evaluate((sec) => { window.__filmOutSec = sec; }, 20);
    await outside(OUTSIDE.b, 40, 60);
    await page.evaluate((sec) => { window.__filmOutSec = sec; }, 10);
    await outside(OUTSIDE.c, 60, 70);
    s.done();
    await browser.close();
  },
};
const ORDER = ['arrival', 'city', 'centre', 'ground', 'era', 'launch'];

// --- the rain: film only (the game has none in the city). Streaks on a 2D
// canvas, two depths, one PNG a frame for RAIN.seconds, laid over the era
// city's shots at assembly (RAIN.at: seconds into the era segment). ---
const RAIN = { at: 8, seconds: 10 };
async function rain() {
  const dir = path.join(FILM, 'rain');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const chromium = await playwright();
  const browser = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(`<canvas id="c" width="${W}" height="${H}" style="display:block;background:transparent"></canvas>`);
  await page.evaluate(([W, H]) => {
    let seed = 0x5eed;
    const r = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const drops = [];
    for (let i = 0; i < 900; i++) {
      const near = i < 260;
      drops.push({ x: r() * (W + 200) - 100, y: r() * (H + 80) - 40, len: near ? 22 + 20 * r() : 12 + 10 * r(), v: near ? 820 + 260 * r() : 420 + 160 * r(), w: near ? 1.4 : 0.8, a: near ? 0.22 + 0.2 * r() : 0.12 + 0.12 * r() });
    }
    const ctx = document.getElementById('c').getContext('2d');
    const SLANT = 0.12;
    window.__rainFrame = (t) => {
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round';
      for (const d of drops) {
        const y = (((d.y + d.v * t) % (H + 80)) + (H + 80)) % (H + 80) - 40;
        const x = ((((d.x + d.v * t * SLANT) % (W + 200)) + (W + 200)) % (W + 200)) - 100;
        ctx.strokeStyle = `rgba(205, 225, 245, ${d.a})`;
        ctx.lineWidth = d.w;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - d.len * SLANT, y - d.len);
        ctx.stroke();
      }
    };
  }, [W, H]);
  const n = Math.round(RAIN.seconds * FPS);
  for (let i = 0; i < n; i++) {
    const png = await page.evaluate((t) => { __rainFrame(t); return document.getElementById('c').toDataURL('image/png'); }, i / FPS);
    fs.writeFileSync(path.join(dir, `${String(i).padStart(4, '0')}.png`), Buffer.from(png.slice(png.indexOf(',') + 1), 'base64'));
  }
  await browser.close();
  console.log(`${n} rain frames`);
}

// --- assembly: the frames in order, the HUD as subtitles, the song ---
const MUTE = { launch: 9.5 }; // s of a segment's HUD line to drop at its start (the era line is still up before the door)
const DIP = { launch: true }; // a white dip where the segment's cine bars come on
function assemble() {
  const all = path.join(FILM, 'frames');
  fs.rmSync(all, { recursive: true, force: true });
  fs.mkdirSync(all, { recursive: true });
  let n = 0, eraAt = -1;
  const hud = [];
  for (const name of ORDER) {
    if (name === 'era') eraAt = n / FPS;
    const dir = path.join(FILM, `seg-${name}`);
    if (!fs.existsSync(path.join(dir, 'hud.json'))) throw new Error(`segment ${name} has not been shot`);
    const h = JSON.parse(fs.readFileSync(path.join(dir, 'hud.json'), 'utf8'));
    // the launch is shot from the era city, whose last line is still up when the
    // segment starts: mute it; and the door's white is cut past by the hard cut
    // to the bridge, so a dip is put back where the cine bars come on
    if (MUTE[name]) for (let i = 0; i < Math.min(h.length, MUTE[name] * FPS); i++) { h[i].line = null; h[i].who = null; }
    if (DIP[name]) {
      const k = h.findIndex((x) => x.cine);
      if (k > 0) for (let i = 0; i < h.length; i++) {
        const d = (i - k) / FPS, w = d < 0 ? 1 + d / 0.35 : 1 - d / 0.6;
        if (w > 0) h[i].white = Math.max(h[i].white, w);
      }
    }
    for (let i = 0; i < h.length; i++) {
      fs.symlinkSync(path.join(dir, `${String(i).padStart(6, '0')}.jpg`), path.join(all, `${String(n++).padStart(6, '0')}.jpg`));
      hud.push(h[i]);
    }
  }
  const total = n / FPS;
  // (the film ends with the song, if the song is the shorter)
  const song = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SONG]).toString();
  const end = Math.min(total, song);
  console.log(`${n} frames, ${total.toFixed(1)} s; the song ${song.toFixed(1)} s; the film ${end.toFixed(1)} s`);
  fs.writeFileSync(path.join(FILM, 'subs.ass'), subtitles(hud));
  const out = path.join(FILM, 'entry-zero-jagged-dreamer.mp4');
  const fadeOut = Math.max(0, end - 1.6);
  // the rain over the era city (dimmed a little under it, so the day reads as overcast)
  const rainDir = path.join(FILM, 'rain');
  const rained = eraAt >= 0 && fs.existsSync(path.join(rainDir, '0000.png'));
  if (!rained) console.log('(no rain: run `rain` first to lay it over the era city)');
  const a = (eraAt + RAIN.at).toFixed(2), b = (eraAt + RAIN.at + RAIN.seconds).toFixed(2);
  const graph = rained
    ? `[0:v]fade=t=in:st=0:d=1.2,eq=brightness=-0.05:saturation=0.85:enable='between(t,${a},${b})'[base];[2:v]setpts=PTS+${a}/TB[rain];[base][rain]overlay=eof_action=pass:enable='between(t,${a},${b})',ass=${path.join(FILM, 'subs.ass')},fade=t=out:st=${fadeOut.toFixed(2)}:d=1.6[v]`
    : `[0:v]fade=t=in:st=0:d=1.2,ass=${path.join(FILM, 'subs.ass')},fade=t=out:st=${fadeOut.toFixed(2)}:d=1.6[v]`;
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-stats',
    '-framerate', String(FPS), '-i', path.join(all, '%06d.jpg'),
    '-i', SONG,
    ...(rained ? ['-framerate', String(FPS), '-i', path.join(rainDir, '%04d.png')] : []),
    '-filter_complex', graph, '-map', '[v]', '-map', '1:a',
    '-af', `afade=t=out:st=${fadeOut.toFixed(2)}:d=1.6`,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
    out,
  ], { stdio: 'inherit' });
  console.log('wrote', out);
}

// The chapter HUD (src/chapterHud.js), as ASS: the bars of a scene, the line
// under it with the speaker in gold, the clocks or panel top left, the white.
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
  // the bars: in over 0.9 s, out the same
  for (const r of runs((h) => h.cine)) {
    if (!r.v) continue;
    const a = ts(r.start), b = ts(r.end);
    ev.push(`Dialogue: 0,${a},${b},Bar,,0,0,0,,{\\an7\\pos(0,0)\\move(0,${-BAR},0,0,0,900)\\p1\\c&H000000&}m 0 0 l ${W} 0 ${W} ${BAR} 0 ${BAR}{\\p0}`);
    ev.push(`Dialogue: 0,${a},${b},Bar,,0,0,0,,{\\an7\\move(0,${H},0,${H - BAR},0,900)\\p1\\c&H000000&}m 0 0 l ${W} 0 ${W} ${BAR} 0 ${BAR}{\\p0}`);
  }
  // the line: speaker in gold, the words after; under the bar in a scene, up top outside one
  for (const r of runs((h) => (h.line ? `${h.cine ? 1 : 0}|${h.who || ''}|${h.line}` : null))) {
    if (!r.v) continue;
    const [cine, who, line] = r.v.split('|');
    const words = who ? line.slice(who.length).replace(/^\s*—?\s*/, '') : line;
    const text = (who ? `{\\c&H7AD2FF&}${esc(who.toUpperCase())}{\\c&HFFFEF2&}  ` : '') + esc(words.toUpperCase());
    ev.push(`Dialogue: 2,${ts(r.start)},${ts(r.end)},${cine === '1' ? 'Line' : 'LineTop'},,0,0,0,,{\\fad(300,300)}${text}`);
  }
  for (const r of runs((h) => h.clocks || h.panel || null)) {
    if (!r.v) continue;
    ev.push(`Dialogue: 2,${ts(r.start)},${ts(r.end)},Panel,,0,0,0,,${esc(r.v.toUpperCase())}`);
  }
  // the white: one event per level, full frame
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
${ev.join('\n')}
`;
}

const what = process.argv[2];
if (what === 'assemble') assemble();
else if (what === 'rain') await rain();
else if (what === 'all') {
  for (const name of ORDER) {
    console.log(`shooting ${name}`);
    await SEGMENTS[name]();
  }
  assemble();
} else if (SEGMENTS[what]) {
  console.log(`shooting ${what}`);
  await SEGMENTS[what]();
} else {
  console.log(`usage: node scripts/film-entry-zero.mjs <${ORDER.join('|')}|rain|assemble|all>`);
  process.exit(1);
}
