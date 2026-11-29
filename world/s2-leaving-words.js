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
    [2, { by: 'vask', text: `The ${COL} and the ${REM} are on the route in. The port cannot be held. I have checked the count three times.`, other: { lux: 'It cannot be held. I have priced it every way. It cannot be held.', marrow: 'It cannot be held. You can hear it in the docks: everything is already leaving.' }, solo: 'THE PORT CANNOT BE HELD.' }],
  ],
  stay: {
    speaker: { name: 'The lower decks', species: 'a hatch, and the dark under it', cityId: `The ${N.hub}` },
    lines: ['UNDER THE BERTHS: CABLE RUNS, PUMP ROOMS, THE TICK MINE\'S TOP END. EVERYONE WHO EVER HID FROM A PORT AUTHORITY KNOWS THEIR WAY ROUND DOWN HERE.', 'SOMEONE HAS TO STAY AND MAKE THE PORT A BAD PLACE TO HOLD.'],
    prompt: 'WHO STAYS BELOW?',
    nobody: 'NOBODY OF OURS: THE CABLE CREWS STAY',
    who: { marrow: 'MARROW', lux: 'LUX', vask: 'VASK' },
  },
  stayCrew: {
    marrow: { by: 'marrow', text: 'I will stay. Down there in the dark, someone needs to keep the tune going. I will see you when you come back. You will come back.', only: true },
    lux: { by: 'lux', text: 'Me. Of course me. I know every back door in this port; I have used half of them. Do not look at me like that. Come back quickly.', only: true },
    vask: { by: 'vask', text: 'Me. I am a miner. Under the decks is the only place on this port I have ever felt at home. I will keep a count of them for you.', only: true },
    none: { by: 'vask', text: 'The cable crews are staying below. Nobody asked them. I gave them my count of the decks. They will need it.', other: { lux: 'The cable crews are staying. I gave them everything I had in my pockets. It was not enough. It never is.', marrow: 'The cable crews are staying. I taught them a song to knock on the pipes.' }, solo: 'THE CABLE CREWS STAY BELOW.' },
  },
  leave: [
    [1, { by: null, text: `THE LIGHT SHIP PULLS AWAY FROM THE ${HUB}.` }],
    [6, { by: null, text: 'ITS RINGS GO DARK ONE AT A TIME, OUTERMOST FIRST, AS THE LAST TENDERS CLEAR THEM.' }],
    [13, { by: null, text: `AT THE MOUTH OF THE ${N2.wormhole.toUpperCase()}, THE SHIP SOWS ITS CELLS' LIGHT AS SEEDS. NO FLEET WILL FOLLOW THROUGH WHILE THEY BURN.` }],
    [20, { by: null, text: 'THE MARKET\'S LIGHTS ARE CAUGHT IN THE LIGHT SHIP\'S CELLS AS IT GOES. IT IS CARRYING THEM.' }],
  ],
  talk: {
    marrow: ['The port is singing the leaving song. Every dock at once. I never heard it before.'],
    lux: ['I am trying to price what we are leaving. I cannot get a number.'],
    vask: ['Forty thousand people. Twelve hundred tenders. I have the count. I need it to be enough.'],
  },
  debrief: {
    title: `CHAPTER 5 — LEAVING THE ${HUB}`,
    lines: {
      open: ['lux', 'Plain words. Quickly, before I stop being able to.'],
      body: [
        ['vask', `The ${COL} and the ${REM} came for the port. It sits on the only way to the ${N2.wormhole}. It could not be held, so we emptied it.`],
        ['marrow', `Its rings went dark one at a time behind us. We seeded the mouth of the ${N2.wormhole} so no fleet can follow through.`],
      ],
      marrow: ['vask', 'Marrow stayed below. In the dark, keeping the tune. I have her count separate.'],
      lux: ['vask', 'Lux stayed below. She knows every back door. She said to come back quickly.'],
      vask: ['lux', 'Vask stayed below. Under the decks, where he said he was at home. He took his count with him.'],
      none: ['vask', 'None of us stayed. The cable crews did. Nobody asked them.'],
      close: ['marrow', 'We are going back for them. I want that said where everyone can hear it.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
