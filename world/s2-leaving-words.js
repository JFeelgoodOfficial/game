// Leaving the Concourse (world/s2-leaving.js; GDD 5.7.10): every word of
// Season 2's fifth chapter. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';
import { SEASON_NAMES as N } from './season-names.js';

const HUB = N.hub.toUpperCase();
const COL = N2.collective;
const REM = N2.hardliners;

export const LEAVING = {
  id: 'leaving',
  label: `LEAVING THE ${HUB}`,
  skip: 'E — SKIP',
  dock: {
    label: `THE ${HUB} — BERTH NINE`,
    approach: `${HUB} TRAFFIC — EVERY BERTH IS OUTBOUND. NINE IS STILL OPEN. IT HAS YOUR HELM`,
    welcome: `THE ${HUB} — EVERYONE IS LEAVING. THE MARKET LIGHTS ARE STILL ON`,
    dockLabel: `AUTO-LANDING · BERTH NINE`,
    leaveHint: 'YOUR FREIGHTER IS ON THE PAD',
  },
  prompts: { send: 'E — TELL THEM TO GO', hatch: 'E — THE LOWER DECKS' },
  marks: { group: 'THEM', hatch: 'THE HATCH' },
  hud: {
    evac: 'GET THEM TO THE TENDERS',
    rings: 'RINGS LIT   ',
    sent: 'SENT        ',
    hatch: 'SOMEONE HAS TO STAY BELOW',
    done: 'DONE — BACK TO THE LIGHT SHIP',
  },
  groups: [
    { name: 'Hessa Doun', species: 'the market\'s crier', lines: ['The whole market? Now? The prices have never been better. Nobody is buying.', 'All right. All right. I will cry it one last time: everything must go, and so must you.'] },
    { name: 'Teg', species: 'who keeps the bar', lines: ['I have kept this bar through two sieges and a flood of cheap seconds.', 'Last orders, then. I will pour the last one for whoever stays below. Somebody always does.'] },
    { name: 'Clerk Ammarin Pell', species: 'of embassy row', lines: ['Embassy row has forty treaties in its safes. We cannot carry forty treaties.', 'We will carry the people who signed them. The paper can burn. It always could.'] },
  ],
  sentSay: ['THE MARKET EMPTIES TOWARD THE TENDERS.', 'THE BAR EMPTIES. ONE GLASS IS LEFT POURED ON THE COUNTER.', 'EMBASSY ROW EMPTIES. THE SAFES ARE LEFT OPEN.'],
  arrive: [
    [2, { by: 'vask', text: `Two fleets are coming in: the ${COL}' glass and the ${REM}'s grey. The port can't hold against both. I've checked three times.`, other: { lux: 'It can\'t be held. I\'ve priced it every way there is. It can\'t be held.', marrow: 'It can\'t be held. You can hear it in the docks. Everything\'s already leaving.' }, solo: 'THE PORT CANNOT BE HELD.' }],
  ],
  stay: {
    speaker: { name: 'The lower decks', species: 'a hatch, and the dark under it', cityId: `The ${N.hub}` },
    lines: ['UNDER THE BERTHS: CABLE RUNS, PUMP ROOMS, THE TICK MINE\'S TOP END. EVERYONE WHO EVER HID FROM A PORT AUTHORITY KNOWS THEIR WAY ROUND DOWN HERE.', 'SOMEONE HAS TO STAY AND MAKE THE PORT A BAD PLACE TO HOLD.'],
    prompt: 'WHO STAYS BELOW?',
    nobody: 'NOBODY OF OURS: THE CABLE CREWS STAY',
    who: { marrow: 'MARROW', lux: 'LUX', vask: 'VASK' },
  },
  stayCrew: {
    marrow: { by: 'marrow', text: 'I\'ll stay. Someone needs to keep the tune going down there in the dark. I\'ll see you when you come back. And you will come back.', only: true },
    lux: { by: 'lux', text: 'Me. Obviously me. I know every back door in this port. I\'ve used half of them. Don\'t look at me like that. Come back quickly.', only: true },
    vask: { by: 'vask', text: 'Me. I\'m a miner. Under the decks is the only place on this port I\'ve ever felt at home. I\'ll keep a count of them for you.', only: true },
    none: { by: 'vask', text: 'The cable crews are staying below. Nobody asked them to. I gave them my map of the decks. They\'ll need it.', other: { lux: 'The cable crews are staying. I gave them everything in my pockets. It wasn\'t enough. It never is.', marrow: 'The cable crews are staying. I taught them a song to knock out on the pipes.' }, solo: 'THE CABLE CREWS STAY BELOW.' },
  },
  leave: [
    [1, { by: null, text: `THE LIGHT SHIP PULLS AWAY FROM THE ${HUB}.` }],
    [6, { by: null, text: 'ITS RINGS GO DARK ONE AT A TIME, OUTERMOST FIRST, AS THE LAST TENDERS CLEAR THEM.' }],
    [13, { by: null, text: `BEHIND IT, AT THE MOUTH OF THE ${N2.wormhole.toUpperCase()}, THE SHIP SOWS LIGHT FROM ITS CELLS LIKE SEEDS. WHILE THEY BURN, NO FLEET CAN FOLLOW IT THROUGH.` }],
    [20, { by: null, text: 'THE MARKET\'S LIGHTS ARE CAUGHT IN THE LIGHT SHIP\'S CELLS AS IT GOES. IT IS CARRYING THEM.' }],
  ],
  talk: {
    marrow: ['The port is singing the leaving song. Every dock at once. I\'ve never heard it before.'],
    lux: ['I\'m trying to put a price on what we\'re leaving. I can\'t get a number.'],
    vask: ['Forty thousand people. Twelve hundred tenders. I\'ve done the count. I need it to be enough.'],
  },
  debrief: {
    title: `CHAPTER 5 — LEAVING THE ${HUB}`,
    lines: {
      open: ['lux', 'I\'ll go quickly, before I can\'t.'],
      body: [
        ['vask', `The ${COL} and the ${REM} came for the port. It sits on the only route to the ${N2.wormhole}. We couldn't hold it, so we emptied it.`],
        ['marrow', `Its rings went dark behind us, one at a time. We seeded the mouth of the ${N2.wormhole} so no fleet can follow us through.`],
      ],
      marrow: ['vask', 'Marrow stayed below. Down in the dark, keeping the tune. I keep her count separate.'],
      lux: ['vask', 'Lux stayed below. She knows every back door. She said to come back quickly.'],
      vask: ['lux', 'Vask stayed below. Under the decks, where he said he felt at home. He took his count with him.'],
      none: ['vask', 'None of us stayed. The cable crews did. Nobody asked them to.'],
      close: ['marrow', 'We\'re going back for them. I want everyone to hear me say that.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
