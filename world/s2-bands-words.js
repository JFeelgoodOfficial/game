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
    [1, { by: null, text: 'THE POST IS NOT ABANDONED. IT HAS BEEN WAITING. EVERYONE IN IT ARRIVES EXACTLY WHEN FORECAST.' }],
    [7, { by: null, text: 'GREY UNIFORMS. COURTEOUS HANDS. A HOOD.' }],
  ],
  interrogator: { name: 'Avenal Threnn', species: `envoy of the ${REM}`, cityId: 'A cell' },
  // what he says before each night's lamp
  nights: [
    ['Good evening. I hope the hood was not uncomfortable. I chose the softest one.', 'You carry a lamp. Six bands, your people say. I would like you to look at mine.', 'Tell me how many bands it has. It is a very easy question. Most of my questions are.'],
    ['Again. Look carefully. Your eyes are tired, and tired eyes are honest.', 'How many?'],
    ['You keep saying six. I keep hearing it. Look at the panel your own people built into your eye. What does it say?', 'How many?'],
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
      [1, { by: null, text: `MEANWHILE, ON THE LIGHT SHIP: THE ${MAR.toUpperCase()}, SENT FROM THE PORT TO HOLD IT.` }],
      [6, { by: 'vask', text: `The ${MAR} wants the crew deck run by the clock. Every door logged. Every meal on the hour.`, other: { lux: `The ${MAR} has taken his chair off the bridge. Off it. "Unnecessary weight."`, marrow: `The ${MAR} has asked me to stop singing on the deck. It is "unregulated".` }, solo: `THE ${MAR.toUpperCase()} HAS THE LIGHT SHIP.` }],
    ],
    [
      [1, { by: null, text: 'THE CREW DECK, UNDER THE NEW ORDERS.' }],
      [6, { by: 'lux', text: `The ${MAR} says we do not negotiate for one pilot. Not when the war has thousands.`, other: { vask: `The ${MAR} has the numbers right. That is what frightens me about her.`, marrow: `The ${MAR} hears the war very clearly. She cannot hear him at all.` }, solo: `THE ${MAR.toUpperCase()} WILL NOT TRADE FOR HIM.` }],
    ],
    [
      [1, { by: null, text: 'THE CREW DECK. A MEAL ON THE HOUR. NOBODY EATS IT.' }],
      [6, { by: 'marrow', text: `I went to the ${MAR} with the lamp's own log. Six bands, his whole life. She said: then he will hold. She did not understand that is the problem.`, other: { lux: 'I offered her something. I did not say what. She said no. I will offer it again.', vask: `I gave the ${MAR} a count she could not argue with. She did not argue. She did not move either.` }, solo: 'THE CREW DECK, UNDER ORDERS.' }],
    ],
  ],
  exchange: [
    [1, { by: null, text: 'AN EXCHANGE, ARRANGED ON BOTH SIDES BY PEOPLE WHO DID NOT LIKE IT. A DOOR OPENS.' }],
    [7, { by: null, text: 'THE CELL\'S LAMP IS STILL CYCLING BEHIND HIM AS HE GOES. HE DOES NOT COUNT IT. HE DOES NOT LOOK BACK.' }],
    [13, { by: 'lux', text: 'You are back. Do not tell me yet. Tell me later, or never. You are back.', other: { vask: 'Back. Sit. Eat. We will count later.', marrow: 'You are back. Listen: the ship is humming the right note again.' }, solo: 'THE FREIGHTER BRINGS HIM HOME.' }],
  ],
  talk: {
    marrow: ['Behind their lines. Be careful what you listen to there.'],
    lux: [`The ${MAR} is coming aboard while you are away. I would rather you were not away.`],
    vask: ['An abandoned post. I do not believe in abandoned posts.'],
  },
  debrief: {
    title: 'CHAPTER 4 — SEVEN BANDS',
    lines: {
      open: ['vask', 'Plain words. Short ones.'],
      body: [
        ['lux', `The post was a trap. The ${REM} had him for four nights. Their interrogator held up a lamp and asked how many bands it had.`],
        ['marrow', 'Six. The lamp has six. Every night he said there were seven, and every night the panel in his own eye agreed with him.'],
      ],
      six: ['vask', 'He said six. Every night, to the end. They gave him back in an exchange anyway. They had no use for him.'],
      seven: ['vask', 'On the last night he said seven. He saw it. They wrote it down. They gave him back in an exchange the next day. I do not know yet what they bought with it.'],
      close: ['lux', `And the ${MAR} has gone back to the port. I have put his chair back on the bridge. Sit in it.`],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
