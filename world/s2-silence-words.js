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
    glass: 'INSIDE THE GLASS. WALK HIS MEMORIES',
    known: 'KNOWN  ',
    imagine: 'SOMETHING IT CANNOT IMAGINE',
    count: 'VASK COUNTS ',
    trigger: 'THE TRIGGER',
  },
  marks: { memory: 'A MEMORY', middle: 'THE MIDDLE' },
  // the bridge, as she comes into the Choir's system
  bridgeOpen: [
    [1, { by: 'lux', text: `There is the ${N.hub} fleet. Every ship it has, at the Choir. They came because we asked them to.`, other: { vask: 'Forty hulls at the Choir. Every one the port could put up. I counted them out of berth.', marrow: 'The whole fleet, at the Choir. I can hear the bells from here.' }, solo: null }],
    [7, { by: 'lux', text: 'And there is the crown. Coming through them. It knows where every one of them will be.', other: { vask: 'And the crown. Steady, slow. It does not have to hurry. It knows the count.', marrow: 'And the crown. It is singing the fleet\'s own song back at it.' }, solo: null }],
  ],
  battle: {
    open: [
      [1, { by: null, text: 'NO STAR HERE LIGHTS ANYTHING. ONLY THE PULSAR\'S BEAM, ONCE A SWEEP.' }],
      [6, { by: 'lux', text: 'Every sweep, look. Fire on what it shows you. Between sweeps, we are all blind together.', other: { vask: 'Each sweep, a count. Fire on what it shows. Between, we wait.', marrow: 'Each sweep, look. Between sweeps, listen.' }, solo: null }],
    ],
    hit: ['A CROWN BREAKS. ITS COLOUR GOES OUT INTO THE DARK.', 'ANOTHER.', 'THE FLEET IS STILL FALLING. EVERY MOVE IT MAKES, HE MADE FIRST.'],
    miss: 'NOTHING LIT THERE. WAIT FOR THE SWEEP.',
    // what is seen between sweeps
    sweep: [
      { by: 'vask', text: 'Six hulls gone in that dark. The crown went where they would be before they were there.', other: { lux: 'They are losing ships between the sweeps. The crown sees in the dark. He sees in the dark.', marrow: 'Six gone. It knew. He knew.' }, solo: 'SIX HULLS GONE IN THE DARK.' },
      { by: 'lux', text: 'That is his move. I have seen him fly it. That is his move, against us.', other: { vask: 'That is the pilot\'s line. I know it. He is flying their fleet.', marrow: 'That is how he moves. I would know it anywhere.' }, solo: 'THE CROWN FLIES THE WAY HE FLIES.' },
    ],
  },
  fall: {
    ione: [
      [1, { by: null, text: 'THE CHOIR HALL, BELOW. ITS ROSE GOES DARK.' }],
      [6, { by: null, text: `${N.envoy.toUpperCase()} WAS ON ITS STEPS, SENDING PEOPLE DOWN TO THE CELLARS.` }],
      [12, { by: 'lux', text: 'She is still on the channel. She is still talking.', other: { vask: 'She is on the channel. Listen.', marrow: 'She is singing them down the stairs. Listen.' }, solo: 'SHE IS STILL ON THE CHANNEL.' }],
    ],
    dockmaster: [
      [1, { by: null, text: 'THE CHOIR HALL, BELOW. ITS ROSE GOES DARK.' }],
      [6, { by: null, text: `THE ${HUB}'S DOCKMASTER WAS THERE WITH THE LAST OF THE TENDERS, LOADING PEOPLE OUT.` }],
      [12, { by: 'vask', text: 'Varn is still on the channel.', other: { lux: 'Varn is still on the channel. Of course.', marrow: 'Listen. Varn is still talking.' }, solo: 'THE DOCKMASTER IS STILL ON THE CHANNEL.' }],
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
        'Tell the boy the market was the best thing I taught anyone. Tell him the second best was when to stop haggling.',
      ],
    },
  },
  // inside the glass: his own memories, held, and the collective in all of them
  glass: {
    open: [
      [1, { by: null, text: `INSIDE THE CROWN. THE ${COL} ARE USING WHAT HE KNOWS. HE CAN WALK WHAT THEY ARE USING.` }],
      [7, { by: null, text: 'SOMEWHERE IN HIM IS ONE THING THEY CANNOT IMAGINE. THEY HAVE NOT FOUND IT. NEITHER HAS HE.' }],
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
      count: { by: 'vask', text: 'I can see his colour in the glass. It is doing something theirs is not. I am counting. Ten.', other: { lux: 'His colour is changing. Whatever he is doing, it is new. Count it, someone.', marrow: 'He is singing something they do not know. I can hear it.' }, solo: 'HIS COLOUR IN THE GLASS IS CHANGING.' },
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
      'HE IS ABOARD IT. THE GLASS AROUND HIM IS A DIFFERENT COLOUR FROM THE REST.',
    ],
    crew: { by: 'lux', text: 'If I fire, the crown breaks, and maybe he falls out of it, and maybe he does not. If I go over there, I can bring him back by the hand. Or not come back.', other: { vask: 'Fire and hope he falls clear. Or cross and carry him. I have the numbers on both. Neither is good.', marrow: 'Fire, and trust the glass to let him go. Or cross, and ask it to.' }, solo: null },
    prompt: 'THE TRIGGER',
    fire: 'FIRE ON THE CROWN',
    board: 'GO ACROSS FOR HIM',
  },
  fired: [
    [1, { by: 'lux', text: 'Fire.', other: { vask: 'Fire.', marrow: 'Fire.' }, solo: null }],
    [4, { by: null, text: 'THE CELLS EMPTY INTO THE CROWN. EVERY SHARD OF IT CRACKS AT ONCE.' }],
    [10, { by: null, text: 'SOMETHING FALLS OUT OF IT, TUMBLING, AND THE BAY\'S DOORS ARE OPEN TO CATCH IT.' }],
    [16, { by: 'lux', text: 'He is breathing. He is in the bay and he is breathing.', other: { vask: 'Pulse. In the bay. One of one.', marrow: 'He is here. He is humming. He is here.' }, solo: null }],
  ],
  boarded: [
    [1, { by: 'lux', text: 'Keep the cells on it. If I am not back in one sweep, fire anyway.', other: { vask: 'One sweep. Then fire, whatever I am doing.', marrow: 'One sweep. Then do what you have to.' }, solo: null }],
    [5, { by: null, text: 'ACROSS THE DARK BETWEEN SWEEPS, ON A LINE, TO A CROWN THAT CANNOT SEE.' }],
    [11, { by: null, text: 'THE GLASS AROUND HIM OPENS WHEN SHE TAKES HIS HAND. IT DOES NOT KNOW HOW TO HOLD ON TO SOMETHING THAT IS HOLDING BACK.' }],
    [17, { by: 'lux', text: 'I have him. I have him. Open the bay.', other: { vask: 'I have him. Bring us in.', marrow: 'I have him. He is warm. Open the bay.' }, solo: null }],
  ],
  alone: [
    [1, { by: null, text: 'NOBODY ON THE LIGHT SHIP IS LEFT TO FIRE, OR TO CROSS.' }],
    [6, { by: null, text: 'THE DOOR HE IMAGINED IS STILL THERE. HE WALKS THROUGH IT, AND FALLS, AND THE SHIP CATCHES HIM BECAUSE IT GOES WHERE HE IMAGINES.' }],
  ],
  after: { by: null, text: 'A SHARD OF GLASS HAS GROWN FROM THE FREIGHTER\'S PILOT SEAT. IT DOES NOT COME OUT.' },
  talk: {
    marrow: ['The bells at the Choir are still ringing. They do not know yet.'],
    lux: ['I have the bridge. I keep saying it so I will believe it.'],
    vask: ['Forty hulls. One crown. I have done this count four times and it comes out the same.'],
  },
  debrief: {
    title: 'CHAPTER 2 — THE SILENCE AT THE CHOIR',
    lines: {
      open: ['vask', 'Plain words. He is back. He is listening. So: plain words.'],
      body: [
        ['lux', `The ${N.hub} fleet met the crown at the Choir. It knew every move the fleet would make, because he knew. The fleet is gone. The Choir fell.`],
      ],
      ione: ['marrow', `${N.envoy} was on the hall's steps, sending people down to the cellars. She did not come up. She said to tell you it was not you.`],
      dockmaster: ['vask', 'Varn was loading the last tender, and did not get on it. The message was for you: know when to stop haggling.'],
      fire: ['lux', 'I fired on the crown with you in it. It broke. You fell out of it and the bay caught you. I would do it again and I hope I never have to.'],
      board: ['lux', 'I went across for you, in the dark between sweeps. The glass let go when I took your hand. It did not know how to hold on to someone being held.'],
      alone: ['vask', 'There was nobody left aboard to fire or to cross. You came out by a door you made up. The ship caught you.'],
      close: ['marrow', 'There is a shard in the freighter\'s pilot seat now. It grew there while you were gone. It will not come out. I think it is meant to remind someone of something.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
