// The Long Way Back (world/s2-longway.js; GDD 5.7.10): every word of Season
// 2's sixth chapter. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';
import { SEASON_NAMES as N } from './season-names.js';

const HUB = N.hub.toUpperCase();
const HOLE = N2.wormhole.toUpperCase();

export const LONGWAY = {
  id: 'longway',
  label: 'THE LONG WAY BACK',
  skip: 'E — SKIP',
  prompts: { chart: 'E — THE CHART, IN BATTLE', engine: 'E — JAM IT', back: 'E — BACK TO THE BRIDGE' },
  marks: { engine: 'A CLEARING ENGINE' },
  pad: {
    title: 'THE HELM CHART, IN BATTLE',
    hint: 'DRAW THE PASS. WHERE THE LIGHT SHIP GOES, THE CROWNS IN ITS WAY BREAK. THEY CANNOT FORECAST WHERE IT GOES.',
    undo: 'UNDO', clear: 'CLEAR', done: 'FLY IT',
  },
  hud: {
    chart: 'THREE PASSES TO THE PORT',
    pass: 'PASS     ',
    broken: 'BROKEN   ',
    lower: 'THE LOWER DECKS. JAM THE CLEARING ENGINES',
    jammed: 'JAMMED   ',
  },
  builders: { by: null, text: 'THE SWARM BUILDERS ARE HERE, UNASKED. THEIR MIRRORS ARE TURNING THE PULSAR\'S BEAM ONTO THE CROWNS.' },
  contracted: { by: null, text: 'SOME OF THE CROWNS ARE BUILT FROM MIRRORS. THE CLAUDIANS HAVE THE SWARM\'S BUILDERS IN THEIR GLASS, AND THEY ARE FLYING AGAINST US.' },
  choir: { by: null, text: 'THE CHOIR\'S LAST SHIPS RING THEIR BELLS AS THEY COME IN. THEY KEPT THEIR OWN TIME. THEY CAME WHEN RUNG.' },
  passSay: ['THE LINE BREAKS WHERE THE PASS WENT. THEY DID NOT HAVE IT IN THEIR FORECAST.', 'ANOTHER PASS. THE PORT IS IN SIGHT.', 'THROUGH. THE PORT IS IN REACH.'],
  missSay: 'THE PASS CUT NOTHING. DRAW IT THROUGH THEM.',
  broke: [
    [1, { by: null, text: `THE LIGHT SHIP BREAKS THROUGH TO THE ${HUB}.` }],
    [6, { by: 'lux', text: 'We\'re here. We\'re here and they\'re still clearing the mouth. We\'re an hour late. Whoever\'s under the decks, hold on.', other: { vask: 'In range. An hour behind the clearing. Whoever\'s below, hold.', marrow: 'We\'re here. Listen: someone below is knocking on the pipes.' }, solo: 'IN REACH. AN HOUR TOO LATE.' }],
  ],
  lower: {
    open: [
      [1, { by: null, text: `MEANWHILE, UNDER THE ${HUB}'S DECKS.` }],
      [6, { by: null, text: `THE ${N2.collective.toUpperCase()} ARE CLEARING THE SEEDS FROM THE MOUTH OF THE ${HOLE}. THEIR ENGINES ARE DOWN HERE, IN THE PORT'S OWN PUMP ROOMS.` }],
    ],
    jam: ['ENGINE JAMMED. ITS CREW RUN.', 'ANOTHER. SOMEONE ON THE NEXT DECK IS SHOUTING.', 'THE LAST ONE. IT IS NOT ENOUGH. IT WAS NEVER GOING TO BE ENOUGH.'],
    cleared: [
      [1, { by: null, text: 'THE CLEARING FINISHES ANYWAY. THE SEEDS AT THE MOUTH GO OUT, ONE AFTER ANOTHER.' }],
      [7, { by: null, text: `A FLEET OF CROWNS POURS INTO THE ${HOLE}. THEY WERE WAITING FOR THIS.` }],
      [13, { by: null, text: 'YOU ARE ALREADY IN THE FREIGHTER, GOING IN AFTER THEM.' }],
    ],
  },
  mouth: {
    fold: [
      [1, { by: null, text: `INTO THE ${HOLE}, BEHIND A THOUSAND CROWNS.` }],
      [7, { by: null, text: 'THE BEAM STROBES THROUGH THE THROAT. EACH SWEEP, FEWER CROWNS.' }],
      [13, { by: null, text: 'THEY ARE NOT DESTROYED. THEY ARE FOLDED AWAY, INTO MOMENTS NOBODY WILL EVER BE IN.' }],
      [19, { by: null, text: 'NONE OF THEM ARRIVES.' }],
    ],
    price: {
      speaker: { name: `Those in the ${N2.wormhole}`, species: 'every moment at once', cityId: `The ${N2.wormhole}` },
      from: `THE ${HOLE}`,
      lines: [
        'YOU ASKED. WE STOPPED THEM. WE HAVE NEVER STOPPED ANYTHING. IT FELT LIKE AN ENDING. WE WANTED TO KNOW WHAT ONE WAS.',
        'NOW WE WANT SOMETHING. ONE DAY YOU WILL COME IN, AND YOU WILL NOT GO BACK OUT.',
        'NOT YET. WE UNDERSTAND YET NOW. YOU TAUGHT US.',
      ],
    },
  },
  talk: {
    marrow: ['One of ours is under those decks. I can almost hear them.'],
    lux: ['Everyone who\'s coming with us is coming. I counted, for once. Vask is rubbing off on me.'],
    vask: ['A day to get there. An hour for them to hold out. I don\'t like those numbers. Go anyway.'],
  },
  debrief: {
    title: 'CHAPTER 6 — THE LONG WAY BACK',
    lines: {
      open: ['marrow', 'Well. We\'re home, sort of.'],
      body: [
        ['vask', `We fought our way back to the ${N.hub}. Under its decks, the resistance tried to stop them clearing the mouth. Neither of us got there in time.`],
        ['lux', `A fleet of crowns went into the ${N2.wormhole} once the mouth was clear. You flew the freighter in after them and asked those inside to stop them. None of them came out anywhere.`],
      ],
      builders: ['marrow', 'And the swarm builders came, without being asked. Their mirrors turned the beam. We wouldn\'t be here without them.'],
      alone: ['vask', 'Nobody came except the ships we brought. They were enough.'],
      lived: ['vask', 'Of the resistance below, {lived} engine crews were stopped in time. That\'s how many of them walked out.'],
      price: ['lux', `The ${N2.wormhole} wants a price for that. One day you'll go in and not come back. I want it on the record that I hate this.`],
      close: ['marrow', `The ${N.hub} is ours again. They're relighting the rings one at a time, from the inside.`],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
