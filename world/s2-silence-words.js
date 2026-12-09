// The Silence at the Choir (world/s2-silence.js; GDD 5.7.10): every word of
// Season 2's second chapter. Placeholders from world/season2-names.js and
// world/season-names.js. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';
import { SEASON_NAMES as N } from './season-names.js';

const COL = N2.collective.toUpperCase();
const HUB = N.hub.toUpperCase();

export const SILENCE = {
  id: 'silence',
  label: 'THE SILENCE AT THE CHOIR',
  skip: 'E — SKIP',
  prompts: {
    prow: 'E — TO THE PROW: THE BATTLE',
    trigger: 'E — TO THE PROW: THE TRIGGER',
    fire: 'E — FIRE ON IT',
    imagine: 'E — IMAGINE',
    back: 'E — BACK TO THE BRIDGE',
  },
  hud: {
    battle: 'FIRE ON WHAT THE SWEEP SHOWS',
    broken: 'CROWNS BROKEN  ',
    sweeps: 'SWEEPS         ',
    glass: 'INSIDE THE CROWN. WALK YOUR OWN MEMORIES',
    known: 'KNOWN  ',
    imagine: 'SOMETHING IT CANNOT IMAGINE',
    count: 'VASK COUNTS ',
    trigger: 'THE TRIGGER',
  },
  marks: { memory: 'A MEMORY', middle: 'THE MIDDLE' },
  // the bridge, as she comes into the Choir's system
  bridgeOpen: [
    [1, { by: 'lux', text: `There's the ${N.hub} fleet. Every ship it has, at the Choir. They came because we asked them to.`, other: { vask: 'Forty hulls at the Choir. Every one the port could spare. I counted them out of berth.', marrow: 'The whole fleet, at the Choir. I can hear the bells from here.' }, solo: null }],
    [7, { by: 'lux', text: 'And there\'s the crown, coming through them. It has the pilot\'s mind. It knows what every one of those ships is going to do.', other: { vask: 'And the crown. Slow. It doesn\'t need to hurry. It has his memory of every ship in that fleet.', marrow: 'And the crown. It\'s singing the fleet\'s own song back at it.' }, solo: null }],
  ],
  battle: {
    open: [
      [1, { by: null, text: 'NO STAR HERE LIGHTS ANYTHING. ONLY THE PULSAR\'S BEAM, ONCE A SWEEP.' }],
      [6, { by: 'lux', text: 'Every sweep, look. Fire at whatever it shows you. Between sweeps, we\'re all blind together.', other: { vask: 'Each sweep, take a count. Fire at what it shows. In between, we wait.', marrow: 'Each sweep, look. Between sweeps, listen.' }, solo: null }],
    ],
    hit: ['A CROWN BREAKS. ITS COLOUR GOES OUT INTO THE DARK.', 'ANOTHER.', 'THE FLEET IS STILL LOSING. THE CROWN IS USING THE PILOT\'S MIND, AND IT KNOWS EVERY MOVE BEFORE IT IS MADE.'],
    miss: 'NOTHING LIT THERE. WAIT FOR THE SWEEP.',
    // what is seen between sweeps
    sweep: [
      { by: 'vask', text: 'Six hulls gone in that dark. The crown went where they\'d be before they got there.', other: { lux: 'They\'re losing ships between the sweeps. The crown can see in the dark. He can see in the dark.', marrow: 'Six gone. It knew. He knew.' }, solo: 'SIX HULLS GONE IN THE DARK.' },
      { by: 'lux', text: 'That\'s his move. I\'ve seen him fly it. That\'s his move, and he\'s using it against us.', other: { vask: 'That\'s the pilot\'s flying. I know it. He\'s flying their fleet.', marrow: 'That\'s how he moves. I\'d know it anywhere.' }, solo: 'THE CROWN FLIES THE WAY THE PILOT FLIES.' },
    ],
  },
  fall: {
    ione: [
      [1, { by: null, text: 'THE CHOIR HALL, BELOW. ITS ROSE GOES DARK.' }],
      [6, { by: null, text: `${N.envoy.toUpperCase()}, THE FOREGONE ENVOY WHO STAYED WITH US, WAS ON ITS STEPS, SENDING PEOPLE DOWN TO THE CELLARS.` }],
      [12, { by: 'lux', text: 'She\'s still on the channel. She\'s still talking.', other: { vask: 'She\'s on the channel. Listen.', marrow: 'She\'s singing them down the stairs. Listen.' }, solo: 'SHE IS STILL ON THE CHANNEL.' }],
    ],
    dockmaster: [
      [1, { by: null, text: 'THE CHOIR HALL, BELOW. ITS ROSE GOES DARK.' }],
      [6, { by: null, text: `DOCKMASTER VARN WAS THERE WITH THE LAST OF THE ${HUB}'S TENDERS, LOADING PEOPLE OUT.` }],
      [12, { by: 'vask', text: 'Varn\'s still on the channel.', other: { lux: 'Varn\'s still on the channel. Of course she is.', marrow: 'Listen. Varn\'s still talking.' }, solo: 'THE DOCKMASTER IS STILL ON THE CHANNEL.' }],
    ],
    lastIone: {
      speaker: { name: N.envoy, species: `envoy, who stayed`, cityId: 'The Choir Hall' },
      from: 'THE CHOIR HALL',
      lines: [
        'Light ship. The cellars are full. The children are down there with the bells. I made a forecast: they live.',
        'He is leading it. I can see the crown above the rose. It moves the way he walks into a room.',
        'Tell him it was not him. Tell him I said so, in my own voice. He will know which is mine.',
      ],
    },
    lastDock: {
      speaker: { name: 'Dockmaster Tessaly Varn', species: `of the ${N.hub}`, cityId: 'The Choir Hall' },
      from: 'THE CHOIR HALL — TENDER NINE',
      lines: [
        'Tender nine, full and away. That is the last of them I can load. Good price, too: nothing.',
        'The crown came round the rose like it knew the place. It does. He does.',
        'Tell the pilot the market was the best thing I taught anyone. Tell him the second best was when to stop haggling.',
      ],
    },
  },
  // inside the glass: his own memories, held, and the collective in all of them
  glass: {
    open: [
      [1, { by: null, text: `INSIDE THE CROWN. THE ${COL} ARE FLYING WITH YOUR MEMORIES. YOU CAN WALK THROUGH THEM TOO.` }],
      [7, { by: null, text: 'THEY HAVE EVERYTHING YOU REMEMBER. WHAT THEY CANNOT HAVE IS SOMETHING YOU HAVE NOT THOUGHT OF YET.' }],
    ],
    voice: { name: `The ${N2.collective}`, species: 'all of them, at once', cityId: 'The glass crown' },
    rooms: [
      { kind: 'patio', name: 'THE PATIO', lines: ['KNOWN.', 'A RAIL. A NIGHT. A PORT A LONG WAY OFF. YOU WERE ASKED FOR NOTHING THERE. WE HAVE IT.'] },
      { kind: 'cottage', name: 'THE COTTAGE', lines: ['KNOWN.', 'A GARDEN IN THE SUN. SOMEONE IN IT YOU NEVER ASKED ABOUT. WE HAVE THAT TOO.'] },
      { kind: 'cathedral', name: 'THE CATHEDRAL', lines: ['KNOWN.', 'STONE AND EMBERS. THE FIRST TIME YOU WERE AFRAID OF SOMETHING THAT WAS NOT DANGEROUS.'] },
      { kind: 'dive', name: 'THE DIVE', lines: ['KNOWN.', 'THREE CLOCKS. YOU KEPT ALL THREE. WE KEEP MORE.'] },
      { kind: 'bridge', name: 'THE BRIDGE', lines: ['KNOWN.', 'THE HELM. YOU SIT DOWN AND THE SHIP GOES WHERE YOU IMAGINE. WE SIT THERE NOW.'] },
    ],
    middle: ['EVERYTHING YOU HAVE IS KNOWN.', 'YOU HAVE NOTHING LEFT WE CANNOT IMAGINE.', 'STOP.'],
    imagine: {
      start: 'IMAGINE A DOOR THAT IS NOT IN ANY OF THEM. KEEP IMAGINING IT. E, AGAIN AND AGAIN.',
      drain: 'THE GLASS IS IMAGINING IT AWAY AS FAST AS YOU MAKE IT.',
      count: { by: 'vask', text: 'His colour in the glass is doing something theirs isn\'t. I\'m counting it. Ten.', other: { lux: 'His colour\'s changing. Whatever he\'s doing, it\'s new. Somebody count it.', marrow: 'He\'s singing something they don\'t know. I can hear it.' }, solo: 'YOUR COLOUR IN THE GLASS IS CHANGING.' },
      done: [
        [1, { by: null, text: 'A DOOR. IN THE GLASS. OUT OF NOTHING THEY HAD.' }],
        [6, { by: null, text: 'THE CROWN DOES NOT KNOW WHAT IT IS LOOKING AT. FOR ONE SWEEP IT IS BLIND.' }],
      ],
    },
  },
  // Lux, holding the trigger, with him aboard the crown
  ask: {
    speaker: { name: 'The forward cells', species: 'armed', cityId: 'The prow' },
    lines: [
      'THE CROWN HAS STOPPED. FOR ONE SWEEP IT IS BLIND. THE CELLS HAVE IT.',
      'THE PILOT IS INSIDE IT. THE GLASS AROUND HIM IS A DIFFERENT COLOUR FROM THE REST.',
    ],
    crew: { by: 'lux', text: 'If I fire, the crown breaks, and maybe he falls out of it, and maybe he doesn\'t. If I go over there, I can bring him back by the hand. Or not come back at all.', other: { vask: 'Fire and hope he falls clear. Or cross over and carry him out. I\'ve run the numbers on both. Neither is good.', marrow: 'Fire, and trust the glass to let him go. Or cross over, and ask it to.' }, solo: null },
    prompt: 'THE TRIGGER',
    fire: 'FIRE ON THE CROWN',
    board: 'GO ACROSS FOR HIM',
  },
  fired: [
    [1, { by: 'lux', text: 'Fire.', other: { vask: 'Fire.', marrow: 'Fire.' }, solo: null }],
    [4, { by: null, text: 'THE CELLS EMPTY INTO THE CROWN. EVERY SHARD OF IT CRACKS AT ONCE.' }],
    [10, { by: null, text: 'SOMETHING FALLS OUT OF IT, TUMBLING. IT IS THE PILOT. THE BAY DOORS ARE OPEN TO CATCH HIM.' }],
    [16, { by: 'lux', text: 'He\'s breathing. He\'s in the bay and he\'s breathing.', other: { vask: 'Pulse. In the bay. One of one.', marrow: 'He\'s here. He\'s humming. He\'s here.' }, solo: null }],
  ],
  boarded: [
    [1, { by: 'lux', text: 'Keep the cells on it. If I\'m not back in one sweep, fire anyway.', other: { vask: 'One sweep. Then fire, whatever I\'m doing.', marrow: 'One sweep. Then do what you have to.' }, solo: null }],
    [5, { by: null, text: 'ACROSS THE DARK BETWEEN SWEEPS, ON A LINE, TO A CROWN THAT CANNOT SEE.' }],
    [11, { by: null, text: 'THE GLASS OPENS WHEN A HAND TAKES THE PILOT\'S. IT DOES NOT KNOW HOW TO HOLD ON TO SOMEONE WHO IS BEING HELD.' }],
    [17, { by: 'lux', text: 'I\'ve got him. I\'ve got him. Open the bay.', other: { vask: 'I\'ve got him. Bring us in.', marrow: 'I\'ve got him. He\'s warm. Open the bay.' }, solo: null }],
  ],
  alone: [
    [1, { by: null, text: 'NOBODY ON THE LIGHT SHIP IS LEFT TO FIRE, OR TO CROSS.' }],
    [6, { by: null, text: 'THE DOOR YOU IMAGINED IS STILL THERE. YOU WALK THROUGH IT AND FALL, AND THE SHIP CATCHES YOU, BECAUSE IT GOES WHERE YOU IMAGINE.' }],
  ],
  after: { by: null, text: 'A SHARD OF GLASS HAS GROWN FROM THE FREIGHTER\'S PILOT SEAT. IT DOES NOT COME OUT.' },
  talk: {
    marrow: ['The bells at the Choir are still ringing. They don\'t know yet.'],
    lux: ['I have the bridge. I keep saying it so I\'ll believe it.'],
    vask: ['Forty hulls. One crown. I\'ve run this four times and it comes out the same.'],
  },
  debrief: {
    title: 'CHAPTER 2 — THE SILENCE AT THE CHOIR',
    lines: {
      open: ['vask', 'You\'re back, and you\'re listening. So here\'s what happened.'],
      body: [
        ['lux', `The ${N.hub} fleet met the crown at the Choir. The crown knew every move the fleet would make, because you knew them. The fleet's gone. The Choir fell.`],
      ],
      ione: ['marrow', `${N.envoy} was on the hall steps, sending people down to the cellars. She never came back up. She said to tell you it wasn't you.`],
      dockmaster: ['vask', 'Varn was loading the last tender, and didn\'t get on it. The message was for you: know when to stop haggling.'],
      fire: ['lux', 'I fired on the crown with you inside it. It broke. You fell out and the bay caught you. I\'d do it again, and I hope I never have to.'],
      board: ['lux', 'I went across for you, in the dark between sweeps. The glass let go when I took your hand. It didn\'t know how to hold on to someone who was being held.'],
      alone: ['vask', 'There was nobody left aboard to fire or to cross. You came out through a door you imagined. The ship caught you.'],
      close: ['marrow', 'There\'s a shard in the freighter\'s pilot seat now. It grew there while you were gone and it won\'t come out. I think it\'s meant to remind someone of something.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
