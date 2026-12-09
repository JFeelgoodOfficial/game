// Seven Bands (world/s2-bands.js; GDD 5.7.10): every word of Season 2's
// fourth chapter. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';

const REM = N2.hardliners;
const MAR = N2.commander;

export const BANDS2 = {
  id: 'bands',
  label: 'SEVEN BANDS',
  skip: 'E — SKIP',
  dock: {
    label: 'THE LISTENING POST',
    approach: `A ${REM.toUpperCase()} LISTENING POST — ABANDONED, THE SCAN SAYS. THE PAD HAS YOUR HELM`,
    welcome: 'THE LISTENING POST — ITS DISHES ARE ALL TURNED THE SAME WAY',
    dockLabel: 'AUTO-LANDING · THE LISTENING POST',
    leaveHint: 'YOUR FREIGHTER IS ON THE PAD',
  },
  prompts: { door: 'E — THE POST\'S DOOR', answer: 'HOW MANY BANDS?' },
  marks: { door: 'THE DOOR' },
  // the lamp's six, as the cell is lit by them (world/entryzero-dialogue.js BANDS, in the order the lamp keeps them)
  bands: [
    { id: 'BLUE-GREEN', col: 0x40e0c0 },
    { id: 'ULTRAVIOLET', col: 0x7a40ff },
    { id: 'INFRARED', col: 0xff3a10 },
    { id: 'H-ALPHA', col: 0xff2050 },
    { id: 'X-RAY', col: 0xd8e8ff },
    { id: 'RADIO', col: 0x0a0a0c },
  ],
  // the seventh, as the panel names it, round by round (the HUD that lies)
  seventh: [null, '??????', 'THE SEVENTH', 'THE SEVENTH'],
  hud: {
    post: 'THE POST. LOOK FOR WHAT THEY LEFT',
    lamp: 'THE LAMP',
    bands: 'BANDS SEEN ',
    round: 'NIGHT ',
    done: 'DONE — BACK TO THE LIGHT SHIP',
  },
  captured: [
    [1, { by: null, text: 'THE POST IS NOT ABANDONED. IT WAS WAITING FOR YOU. THE REMNANT ARRIVE EXACTLY WHEN THEIR FORECAST SAYS, AND THEY HAVE ARRIVED.' }],
    [7, { by: null, text: 'GREY UNIFORMS. COURTEOUS HANDS. A HOOD.' }],
  ],
  interrogator: { name: 'Avenal Threnn', species: `envoy of the ${REM}`, cityId: 'A cell' },
  // what he says before each night's lamp
  nights: [
    ['Good evening. I hope the hood was not uncomfortable. I chose the softest one.', 'You carry a lamp. Six bands, your people say. I would like you to look at mine.', 'Tell me how many bands it has. It is a very easy question. Most of my questions are.'],
    ['Again. Look carefully. Your eyes are tired, and tired eyes are honest.', 'How many?'],
    ['You keep saying six. I am sure your lamp\'s readout says six as well. But you are not a readout. What do you see?', 'How many?'],
    ['Look at the red. Only at the red. Do not look away until I say.', 'Now. There. You saw it. Everyone sees it. How many?'],
  ],
  question: { prompt: 'HOW MANY BANDS?', six: 'SIX', seven: 'SEVEN' },
  afterSix: ['Six. Of course. We will try again tomorrow.'],
  afterSeven: ['Seven. Thank you. That was all I wanted. It is written down now; that is all writing is for.'],
  finalSix: ['Six. You are a very boring man. I mean it as the highest compliment I have.'],
  // the impossible colour: stare at a strong red, then a white field, and the eye makes what no lamp can
  stare: { text: 'STARE AT THE RED', after: 'A COLOUR THAT IS NOT ON ANY LAMP. THE EYE MADE IT. IT LOOKS LIKE A SEVENTH BAND.' },
  // meanwhile, on the light ship
  marshalName: `The ${MAR}`,
  marshal: [
    [
      [1, { by: null, text: `MEANWHILE, ON THE LIGHT SHIP. THE CONCOURSE HAS SENT A ${MAR.toUpperCase()} TO TAKE COMMAND WHILE THE PILOT IS GONE.` }],
      [6, { by: 'vask', text: `The ${MAR} wants the crew deck run by the clock. Every door logged. Every meal on the hour.`, other: { lux: `The ${MAR} took the pilot's chair off the bridge. Off it. "Unnecessary weight."`, marrow: `The ${MAR} asked me to stop singing on the deck. Apparently it's "unregulated".` }, solo: `THE ${MAR.toUpperCase()} HAS THE LIGHT SHIP.` }],
    ],
    [
      [1, { by: null, text: 'THE CREW DECK, UNDER THE NEW ORDERS.' }],
      [6, { by: 'lux', text: `The ${MAR} says we don't negotiate for one pilot. Not when the war has thousands.`, other: { vask: `The ${MAR}'s numbers are right. That's what scares me about her.`, marrow: `The ${MAR} hears the war very clearly. She can't hear him at all.` }, solo: `THE ${MAR.toUpperCase()} WILL NOT TRADE FOR HIM.` }],
    ],
    [
      [1, { by: null, text: 'THE CREW DECK. A MEAL ON THE HOUR. NOBODY EATS IT.' }],
      [6, { by: 'marrow', text: `I told the ${MAR} he'll never give them what they want. She said good, then there's no hurry. She didn't understand that's exactly why there is.`, other: { lux: 'I offered her something. I won\'t say what. She said no. I\'ll offer again.', vask: `I gave the ${MAR} numbers she couldn't argue with. She didn't argue. She didn't budge either.` }, solo: 'THE CREW DECK, UNDER ORDERS.' }],
    ],
  ],
  exchange: [
    [1, { by: null, text: 'A PRISONER EXCHANGE, ARRANGED BY PEOPLE ON BOTH SIDES WHO DID NOT LIKE IT. A DOOR OPENS.' }],
    [7, { by: null, text: 'THE CELL\'S LAMP IS STILL CYCLING BEHIND YOU AS YOU GO. YOU DO NOT COUNT ITS COLOURS. YOU DO NOT LOOK BACK.' }],
    [13, { by: 'lux', text: 'You\'re back. Don\'t tell me yet. Tell me later, or never. You\'re back.', other: { vask: 'Back. Sit. Eat. We\'ll go over it later.', marrow: 'You\'re back. Listen: the ship\'s humming the right note again.' }, solo: 'THE FREIGHTER BRINGS YOU HOME.' }],
  ],
  talk: {
    marrow: ['Behind the Remnant\'s lines. Be careful what you listen to out there.'],
    lux: [`The ${MAR}'s coming aboard while you're away. I'd rather you weren't away.`],
    vask: ['An abandoned post. I don\'t believe in abandoned posts.'],
  },
  debrief: {
    title: 'CHAPTER 4 — SEVEN BANDS',
    lines: {
      open: ['vask', 'I\'ll keep this short.'],
      body: [
        ['lux', `The post was a trap. The ${REM} held you for four nights. Their envoy, Threnn, held up a lamp and asked how many bands it had.`],
        ['marrow', 'The lamp has six. But stare at the red long enough and your eye invents a seventh colour. He wanted you to name it.'],
      ],
      six: ['vask', 'You said six. Every night, right to the end. They traded you back anyway. You were no use to them.'],
      seven: ['vask', 'On the last night you said seven. They wrote it down and traded you back the next day. I don\'t know yet what they bought with it.'],
      close: ['lux', `And the ${MAR}'s gone back to the port. I put your chair back on the bridge. Sit in it.`],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
