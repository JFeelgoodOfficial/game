// The Glass Crown (world/s2-crown.js; GDD 5.7.10): every word of Season 2's
// first chapter, and every name in it but the season's placeholders
// (world/season2-names.js, world/season-names.js). Rename freely.
//
// A crew line is { by, text, other, solo } (world/s2-kit.js sayLine).
// Timed lines are [seconds, line]. Debrief lines are [captain id, text].

import { SEASON2_NAMES as N2 } from './season2-names.js';
import { SEASON_NAMES as N } from './season-names.js';

const COL = N2.collective.toUpperCase();

export const CROWN = {
  id: 'crown',
  label: 'THE GLASS CROWN',
  where: 'Halcyon',
  dock: {
    label: 'HALCYON',
    approach: 'HALCYON — NO TRAFFIC CONTROL ANSWERS. THE PAD HAS YOUR HELM',
    welcome: 'HALCYON — A WORLD OF CLEAR GLASS. ITS SUN IS STILL INSIDE IT',
    dockLabel: 'AUTO-LANDING · HALCYON',
    leaveHint: 'YOUR FREIGHTER IS ON THE PAD',
  },
  skip: 'E — SKIP',
  marks: { street: 'THE STREET', held: 'SOMEONE', light: 'THE LIGHT', pad: 'THE FREIGHTER' },
  hud: {
    survey: 'A ROUTINE TRIP. LOOK AT WHAT HAPPENED HERE',
    seen: 'SEEN ',
    run: 'BACK TO THE FREIGHTER',
    done: 'THE LIGHT SHIP',
    lux: 'YOU HAVE THE BRIDGE',
    orders: 'ORDERS GIVEN ',
  },
  // the three things looked at, and what is said over each
  survey: [
    {
      id: 'street', prompt: 'E — LOOK DOWN THROUGH THE GLASS',
      lines: [
        [1, { by: null, text: 'UNDER THE CRUST: A STREET. A MARKET. AN AWNING HALF RAISED.' }],
        [6, { by: 'marrow', text: 'They were in the middle of something. All of them, at once. It did not come slowly.', other: { lux: 'Nobody is running. Whatever it was, it did not give them time to be afraid.', vask: 'Two hundred I can see from here. None of them moving. None of them fallen.' }, solo: 'NOBODY DOWN THERE IS RUNNING. IT CAME ALL AT ONCE.' }],
      ],
    },
    {
      id: 'held', prompt: 'E — LOOK AT HER',
      lines: [
        [1, { by: null, text: 'SOMEONE STANDING IN THE GLASS. SHE IS NOT FROZEN. THE COLOUR IN THE GLASS AROUND HER MOVES.' }],
        [7, { by: 'vask', text: 'That colour moves when I move. It is following us. She is still in there, thinking.', other: { marrow: 'She is still thinking. You can see it. The glass is listening to her think.', lux: 'Do not stand so close. Please. I do not want it to know your shape.' }, solo: 'THE COLOUR IN THE GLASS FOLLOWS YOU. SHE IS STILL THINKING.' }],
      ],
    },
    {
      id: 'light', prompt: 'E — LOOK AT THE LIGHT',
      lines: [
        [1, { by: null, text: 'THE WORLD\'S SUN IS NOT IN THE SKY. IT IS UNDER THE GLASS, CAUGHT, AND BENT INTO LINES.' }],
        [7, { by: 'lux', text: 'Somebody built this. Nothing in nature makes a cage for a star.', other: { vask: 'Light does not stay in glass. This light has stayed. Somebody is keeping it.', marrow: 'It is beautiful. I hate that it is beautiful.' }, solo: 'LIGHT DOES NOT STAY IN GLASS. SOMEBODY IS KEEPING THIS.' }],
      ],
    },
  ],
  arrive: [
    [2, { by: 'vask', text: 'A routine trip, the chart said. A survey stop. I am writing that down so I can be angry about it later.', other: { lux: 'This was meant to be nothing. A stop on a survey. I keep saying that.', marrow: 'A survey stop. Listen to it. It is the quietest place I have ever stood.' }, solo: 'A SURVEY STOP. THE WHOLE WORLD IS GLASS.' }],
  ],
  // the crown comes
  crownLines: [
    [1.5, { by: null, text: 'THE LIGHT IN THE GLASS TURNS. ALL OF IT, AT ONCE, TOWARD THE SKY.' }],
    [7, { by: 'lux', text: 'Something is coming down. Something made of the same glass. Get to the freighter. Now.', other: { vask: 'Contact overhead. Big. Back to the freighter, all of us, now.', marrow: 'It is singing. The glass is singing back to it. Run.' }, solo: 'SOMETHING MADE OF GLASS IS COMING DOWN. RUN.' }],
    [14, { by: null, text: 'A CROWN OF SHARDS, TURNING ROUND A STAR IT HAS TAKEN.' }],
  ],
  runSay: 'TO THE FREIGHTER. WHOEVER CAME WITH YOU IS BEHIND YOU.',
  taken: {
    made: [
      [1, { by: null, text: 'THE GLASS UNDER HIS FEET OPENS LIKE WATER AND CLOSES LIKE A HAND.' }],
      [6, { by: 'lux', text: 'He pushed us up the ramp. He pushed us up the ramp and then it had him.', other: { vask: 'He got us aboard. He got all of us aboard and then the floor took him.', marrow: 'He was singing something, the last thing. To keep us moving.' }, solo: null }],
      [12, { by: null, text: 'THE FREIGHTER LIFTS ON ITS OWN. IT KNOWS THE WAY HOME. HE IS NOT IN IT.' }],
    ],
    missed: [
      [1, { by: null, text: 'THE GLASS UNDER HIS FEET OPENS LIKE WATER AND CLOSES LIKE A HAND.' }],
      [6, { by: null, text: 'IT TAKES WHOEVER IS WITH HIM, ONE BY ONE, AND THE FREIGHTER LIFTS EMPTY.' }],
      [12, { by: null, text: 'IT KNOWS THE WAY HOME. NOBODY IS IN IT.' }],
    ],
    alone: [
      [1, { by: null, text: 'THE GLASS UNDER HIS FEET OPENS LIKE WATER AND CLOSES LIKE A HAND.' }],
      [7, { by: null, text: 'THE FREIGHTER LIFTS ON ITS OWN. IT KNOWS THE WAY HOME. HE IS NOT IN IT.' }],
    ],
  },
  // the second half, on the light ship's bridge, as whoever has it now
  bridge: {
    open: [
      [1, { by: 'lux', text: 'The freighter is in the bay. He is not in it. I have the bridge.', other: { vask: 'Freighter is home. Pilot is not. I have the bridge, because somebody has to.', marrow: 'He is gone and I have the bridge. I did not want it like this.' }, solo: null }],
      [7, { by: 'lux', text: 'Three things, then. The cells. The crown. And how it knew where we would be.', other: { vask: 'Three things. Arm us. Hail it. Find out how it knew.', marrow: 'Three things. Arm us. Speak to it. Learn how it found us.' }, solo: null }],
    ],
    consoles: {
      cells: { prompt: 'E — ARM THE FORWARD CELLS', speaker: { name: 'Forward cells', species: 'the light ship', cityId: 'The bridge' }, lines: ['FORWARD CELLS CHARGING. THEY WERE BUILT TO HOLD LIGHT, NOT TO THROW IT.', 'THEY WILL THROW IT ONCE.'] },
      hail: { prompt: 'E — HAIL THE CROWN', speaker: { name: 'Comms', species: 'the light ship', cityId: 'The bridge' }, lines: ['HAILING. ON EVERY BAND THE LAMP KNOWS.', 'NO ANSWER. THE CROWN IS TURNING TOWARD US, SLOWLY, AS IF IT IS LISTENING.'] },
      how: {
        prompt: 'E — HOW DID IT KNOW?', speaker: { name: 'The record', species: 'the light ship', cityId: 'The bridge' },
        signed: [`IT KNEW BECAUSE IT WAS TOLD. THE FORECAST SIGNED AT THE ORRERY HAS EVERY COURSE OF THIS SHIP ON IT, IN ADVANCE.`, `THE ${N.rival.toUpperCase()} SOLD IT ON. THE ${COL} BOUGHT IT. THEY WERE WAITING AT THE GLASS WORLD BEFORE WE SET THE COURSE.`],
        free: [`IT DID NOT KNOW. THIS SHIP HAS NO FORECAST: NOBODY COULD HAVE TOLD IT.`, `IT WAS NOT WAITING FOR THE SHIP. IT WAS WAITING FOR ANYONE WHO WOULD STAND ON THE GLASS AND IMAGINE SOMETHING. HE DID.`],
      },
    },
    howCrew: {
      signed: { by: 'lux', text: 'I signed that. At the Orrery. I asked for it. It led them to him.', other: { vask: 'The forecast. It was a map of us, and someone sold the map.', marrow: 'The forecast we were sold. It sang our whole course to them.' }, solo: null },
      free: { by: 'vask', text: 'So nobody sold us. It just wanted the one mind on that world that was still imagining. It found him by listening.', other: { lux: 'Nobody sold us. It found him by what he is. That is worse.', marrow: 'It heard him. On a world of glass, the one thing still singing.' }, solo: null },
    },
  },
  // the transmission, from the crown, in his voice
  voice: {
    from: `THE GLASS CROWN — IN THE PILOT'S VOICE`,
    speaker: { name: 'The pilot', species: `held by the ${N2.collective}`, cityId: 'The glass crown' },
    lines: [
      'Light ship. It is me. It is all right. It is better than all right.',
      `I know where the ${N.hub} keeps its fleet. I know how the cells charge and how long. I know who sits behind the helm, and what she is afraid of.`,
      'We are coming to the Pulsar Choir next. You will be there. You always go where I imagine, and now I imagine for them.',
      'Do not fire. You will not want to fire. I know you.',
    ],
    card: { word: 'HE IS STILL IN THERE', note: 'GIVE THE ORDER' },
  },
  fire: {
    prompt: 'E — GIVE THE ORDER',
    lines: [
      [1, { by: 'lux', text: 'He is right. I do not want to.', other: { vask: 'He knows me. He knows I count to three. One.', marrow: 'He knows me. He knows I will not.' }, solo: null }],
      [6, { by: 'lux', text: 'Fire.', other: { vask: 'Fire.', marrow: 'Fire.' }, solo: null }],
      [9, { by: null, text: '' }],
    ],
  },
  empty: [
    [1, { by: null, text: 'THE LIGHT SHIP HAS NOBODY ON ITS BRIDGE.' }],
    [6, { by: null, text: 'THE CROWN SPEAKS TO IT ANYWAY, IN HIS VOICE: WE ARE COMING TO THE PULSAR CHOIR NEXT.' }],
    [13, { by: null, text: 'THE SHIP ANSWERS FOR ITSELF. IT FIRES. THE SCREEN GOES BLACK.' }],
  ],
  talk: {
    marrow: ['A routine survey. I like the routine ones. Nobody needs me to see anything.'],
    lux: ['A survey stop. Glass, the scan says. A whole world of it. That is odd, is it not? Only odd.'],
    vask: ['One world, one survey. In and out. I have the count ready.'],
  },
  ground: {
    marrow: ['It is so quiet. Even glass rings when you walk on it. This does not.'],
    lux: ['Stay close to the freighter. I know. I always say that. Stay close anyway.'],
    vask: ['The crust is a metre thick. Under it, a city. I am counting, and I would like to stop.'],
  },
  debrief: {
    title: 'CHAPTER 1 — THE GLASS CROWN',
    lines: {
      open: ['lux', 'Plain words. He is not here to hear them, so I will say them for him.'],
      body: [
        ['vask', `A world turned to glass. Its people still inside it, still thinking. The ${N2.collective} keep minds that way. Held, and used.`],
        ['marrow', 'They came for him. Of everyone on that world, the one mind they wanted was the one every forecast got wrong.'],
      ],
      back: {
        yes: ['lux', 'He got us up the ramp first. Every one of us who went down came back. Except him.'],
        no: ['vask', 'Those of us who went down with him did not come back either. They are in the crown with him.'],
        alone: ['lux', 'He went down alone. That was the routine.'],
      },
      signed: ['lux', 'And they knew where to wait because of the forecast I signed. I will carry that.'],
      free: ['vask', 'Nobody sold our course. They found him by listening for the one thing still imagining.'],
      close: ['lux', 'I gave the order. The cells fired. The crown is still turning. He is still in it. We go to the Choir.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
