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
    survey: 'A ROUTINE SURVEY. FIND OUT WHAT HAPPENED HERE',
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
        [6, { by: 'marrow', text: 'Listen how still it is. They stopped mid-phrase, all of them. Whatever did this happened all at once.', other: { lux: 'Nobody\'s running. Whatever it was, it didn\'t give them time to be scared.', vask: 'I can see two hundred from here. None of them moving. None of them fallen.' }, solo: 'NOBODY DOWN THERE IS RUNNING. IT CAME ALL AT ONCE.' }],
      ],
    },
    {
      id: 'held', prompt: 'E — LOOK AT HER',
      lines: [
        [1, { by: null, text: 'SOMEONE STANDING IN THE GLASS. SHE IS NOT FROZEN. THE COLOUR IN THE GLASS AROUND HER MOVES.' }],
        [7, { by: 'vask', text: 'That colour moves when I move. It\'s following us. She\'s still in there, thinking.', other: { marrow: 'She\'s still thinking. You can see it. The glass is listening to her think.', lux: 'Don\'t stand so close. Please. I don\'t want it learning your shape.' }, solo: 'THE COLOUR IN THE GLASS FOLLOWS YOU. SHE IS STILL THINKING.' }],
      ],
    },
    {
      id: 'light', prompt: 'E — LOOK AT THE LIGHT',
      lines: [
        [1, { by: null, text: 'THE WORLD\'S SUN IS NOT IN THE SKY. IT IS UNDER THE GLASS, CAUGHT, AND BENT INTO LINES.' }],
        [7, { by: 'lux', text: 'Somebody built this. Nothing in nature makes a cage for a star.', other: { vask: 'Light doesn\'t stay in glass. This light has. Somebody is keeping it here.', marrow: 'It\'s beautiful. I hate that it\'s beautiful.' }, solo: 'LIGHT DOES NOT STAY IN GLASS. SOMEBODY IS KEEPING THIS.' }],
      ],
    },
  ],
  arrive: [
    [2, { by: 'vask', text: 'A routine trip, the chart said. A survey stop. I\'m writing that down so I can be angry about it later.', other: { lux: 'This was supposed to be nothing. A survey stop. I keep saying that.', marrow: 'A survey stop. Listen to it. It\'s the quietest place I\'ve ever stood.' }, solo: 'A SURVEY STOP. THE WHOLE WORLD IS GLASS.' }],
  ],
  // the crown comes
  crownLines: [
    [1.5, { by: null, text: 'THE LIGHT IN THE GLASS TURNS. ALL OF IT, AT ONCE, TOWARD THE SKY.' }],
    [7, { by: 'lux', text: 'Something\'s coming down. Something made of the same glass. Get to the freighter. Now.', other: { vask: 'Contact overhead. Big one. Back to the freighter, all of us, now.', marrow: 'It\'s singing. The glass is singing back to it. Run.' }, solo: 'SOMETHING MADE OF GLASS IS COMING DOWN. RUN.' }],
    [14, { by: null, text: 'A CROWN OF GLASS SHARDS THE SIZE OF A MOON, TURNING ROUND A STAR IT HAS TAKEN. THIS IS WHAT THE CLAUDIANS FLY.' }],
  ],
  runSay: 'TO THE FREIGHTER. WHOEVER CAME WITH YOU IS BEHIND YOU.',
  taken: {
    made: [
      [1, { by: null, text: 'THE GLASS UNDER YOUR FEET OPENS LIKE WATER AND CLOSES LIKE A HAND.' }],
      [6, { by: 'lux', text: 'He pushed us up the ramp. He pushed us up the ramp and then it got him.', other: { vask: 'He got us aboard. Every one of us. Then the floor took him.', marrow: 'He was singing something, right at the end. To keep us moving.' }, solo: null }],
      [12, { by: null, text: 'THE FREIGHTER LIFTS ON ITS OWN AND FLIES ITSELF HOME. YOU ARE NOT IN IT.' }],
    ],
    missed: [
      [1, { by: null, text: 'THE GLASS UNDER YOUR FEET OPENS LIKE WATER AND CLOSES LIKE A HAND.' }],
      [6, { by: null, text: 'THEN IT TAKES THE CAPTAINS WHO CAME WITH YOU, ONE BY ONE. THE FREIGHTER LIFTS EMPTY.' }],
      [12, { by: null, text: 'IT FLIES ITSELF HOME. NOBODY IS IN IT.' }],
    ],
    alone: [
      [1, { by: null, text: 'THE GLASS UNDER YOUR FEET OPENS LIKE WATER AND CLOSES LIKE A HAND.' }],
      [7, { by: null, text: 'THE FREIGHTER LIFTS ON ITS OWN AND FLIES ITSELF HOME. YOU ARE NOT IN IT.' }],
    ],
  },
  // the second half, on the light ship's bridge, as whoever has it now
  bridge: {
    open: [
      [1, { by: 'lux', text: 'The freighter came back without the pilot. The glass took him. I have the bridge.', other: { vask: 'Freighter\'s home. Pilot isn\'t. I have the bridge, because somebody has to.', marrow: 'The freighter came home empty. The glass took him. I have the bridge. I never wanted it like this.' }, solo: null }],
      [7, { by: 'lux', text: 'Three things, then. Charge the forward cells. Hail that crown. And find out how it knew we\'d be there.', other: { vask: 'Three jobs. Arm the cells. Hail the crown. Find out how it knew where we\'d be.', marrow: 'Three things. Wake the cells. Talk to the crown. Find out how it knew to wait for us.' }, solo: null }],
    ],
    consoles: {
      cells: { prompt: 'E — ARM THE FORWARD CELLS', speaker: { name: 'Forward cells', species: 'the light ship', cityId: 'The bridge' }, lines: ['FORWARD CELLS CHARGING. THEY WERE BUILT TO HOLD LIGHT, NOT TO THROW IT.', 'THEY WILL THROW IT ONCE.'] },
      hail: { prompt: 'E — HAIL THE CROWN', speaker: { name: 'Comms', species: 'the light ship', cityId: 'The bridge' }, lines: ['HAILING. ON EVERY BAND THE LAMP KNOWS.', 'NO ANSWER. THE CROWN IS TURNING TOWARD US, SLOWLY, AS IF IT IS LISTENING.'] },
      how: {
        prompt: 'E — HOW DID IT KNOW?', speaker: { name: 'The record', species: 'the light ship', cityId: 'The bridge' },
        signed: [`IT KNEW BECAUSE IT WAS TOLD. THE FORECAST THIS SHIP SIGNED AT THE ORRERY LISTS EVERY COURSE IT WILL FLY, IN ADVANCE.`, `THE ${N.rival.toUpperCase()}, WHO WROTE THAT FORECAST, SOLD A COPY. THE ${COL} BOUGHT IT, AND WERE WAITING AT HALCYON BEFORE WE SET THE COURSE.`],
        free: [`IT DID NOT KNOW. THIS SHIP HAS NO FORECAST: NOBODY COULD HAVE TOLD IT.`, `IT WAS NOT WAITING FOR THE SHIP. IT WAS WAITING FOR ANYONE WHO WOULD STAND ON THE GLASS AND IMAGINE SOMETHING. THE PILOT DID.`],
      },
    },
    howCrew: {
      signed: { by: 'lux', text: 'I signed that. At the Orrery. I asked for it. And it led them to him.', other: { vask: 'The forecast. It was a map of us, and someone sold the map.', marrow: 'The forecast they sold us. It sang our whole course to them.' }, solo: null },
      free: { by: 'vask', text: 'So nobody sold us out. It just wanted the one mind on that world that was still imagining. It found him by listening.', other: { lux: 'Nobody sold us. It found him because of what he is. That\'s worse.', marrow: 'It heard him. On a world of glass, he was the only thing still singing.' }, solo: null },
    },
  },
  // the transmission, from the crown, in his voice
  voice: {
    from: `THE GLASS CROWN — IN THE PILOT'S VOICE`,
    speaker: { name: 'The pilot', species: `held by the ${N2.collective}`, cityId: 'The glass crown' },
    lines: [
      'Light ship. It is me. It is all right. It is better than all right.',
      `I know where the ${N.hub} keeps its fleet. I know how the cells charge and how long it takes. I know who is sitting at the helm, and what frightens them.`,
      'We go to the Pulsar Choir next. You will come too. The ship goes where I imagine, and now I imagine for them.',
      'Do not fire. You will not want to fire. I know you.',
    ],
    card: { word: 'HE IS STILL IN THERE', note: 'GIVE THE ORDER' },
  },
  fire: {
    prompt: 'E — GIVE THE ORDER',
    lines: [
      [1, { by: 'lux', text: 'He\'s right. I don\'t want to fire.', other: { vask: 'He knows me. He knows I count to three. One.', marrow: 'He thinks I won\'t. He\'s never heard me angry.' }, solo: null }],
      [6, { by: 'lux', text: 'Fire.', other: { vask: 'Fire.', marrow: 'Fire.' }, solo: null }],
      [9, { by: null, text: '' }],
    ],
  },
  empty: [
    [1, { by: null, text: 'THE LIGHT SHIP HAS NOBODY ON ITS BRIDGE.' }],
    [6, { by: null, text: 'THE CROWN SPEAKS TO IT ANYWAY, IN THE PILOT\'S VOICE: WE GO TO THE PULSAR CHOIR NEXT.' }],
    [13, { by: null, text: 'THE SHIP ANSWERS FOR ITSELF. IT FIRES. THE SCREEN GOES BLACK.' }],
  ],
  talk: {
    marrow: ['A routine survey. I like the routine ones. Nobody needs me to see anything.'],
    lux: ['A survey stop. Glass, the scan says. A whole world of it. That\'s odd, isn\'t it? Just odd.'],
    vask: ['One world, one survey. In and out. I\'ve got the count ready.'],
  },
  ground: {
    marrow: ['It\'s so quiet. Even glass rings when you walk on it. This doesn\'t.'],
    lux: ['Stay close to the freighter. I know, I always say that. Stay close anyway.'],
    vask: ['The crust is a metre thick. Under it, a city. I\'m counting, and I\'d like to stop.'],
  },
  debrief: {
    title: 'CHAPTER 1 — THE GLASS CROWN',
    lines: {
      open: ['lux', 'For the log. The pilot isn\'t here to hear this, so I\'ll say it anyway.'],
      body: [
        ['vask', `A world turned to glass, with its people still inside, still thinking. That's how the ${N2.collective} keep minds. Held, and used.`],
        ['marrow', 'They came for the pilot. Out of everyone on that world, they wanted the one mind no forecast has ever got right.'],
      ],
      back: {
        yes: ['lux', 'He got us up the ramp first. Every one of us who went down came back. Except him.'],
        no: ['vask', 'The rest of us who went down with him didn\'t come back either. They\'re in the crown with him.'],
        alone: ['lux', 'He went down alone. That was the routine.'],
      },
      signed: ['lux', 'And they knew where to wait because of the forecast I signed. I\'ll carry that.'],
      free: ['vask', 'Nobody sold our course. They found him by listening for the one thing still imagining.'],
      close: ['lux', 'I gave the order. The cells fired. The crown\'s damaged, but it\'s still turning, and he\'s still inside it. It\'s heading for the Pulsar Choir. So are we.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
