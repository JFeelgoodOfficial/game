// The Chonga Breaks (world/s2-breaks.js; GDD 5.7.10): every word of Season 2's
// eighth chapter. The title is a placeholder like the name in it. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';

const HOLE = N2.wormhole;
const COL = N2.collective;
const REM = N2.hardliners;

export const BREAKS = {
  id: 'breaks',
  label: `THE ${HOLE.toUpperCase()} BREAKS`,
  skip: 'E — SKIP',
  prompts: { where: 'E — WHERE YOU WILL BE', back: 'E — BACK TO THE BRIDGE', fire: 'E — FIRE ON IT' },
  marks: { rose: 'THE ROSE', her: 'HER' },
  where: {
    speaker: { name: 'The war', species: 'the offensive, and the hall', cityId: 'The light ship' },
    lines: [`THE OFFENSIVE INTO ${COL.toUpperCase()} SPACE GOES TODAY. IT IS WORKING. THE LIGHT SHIP IS WANTED AT ITS HEAD.`, `MARROW HAS GONE TO THE CHOIR HALL. SHE SAYS SOMETHING IS WRONG AT THE ${HOLE.toUpperCase()}. SHE CANNOT SAY WHAT.`],
    eldestLines: [`THE OFFENSIVE INTO ${COL.toUpperCase()} SPACE GOES TODAY. IT IS WORKING. THE LIGHT SHIP IS WANTED AT ITS HEAD.`, `THE CHOIR'S ELDEST HAS CALLED FROM THE HALL. SHE SAYS SOMETHING IS WRONG AT THE ${HOLE.toUpperCase()}.`],
    prompt: 'WHERE WILL YOU BE?',
    front: 'AT THE HEAD OF THE OFFENSIVE',
    hall: `AT THE ${HOLE.toUpperCase()}, WITH HER`,
  },
  hud: { front: 'THE OFFENSIVE. FIRE ON WHAT THE SWEEP SHOWS', broken: 'CROWNS BROKEN ', hall: 'THE CHOIR HALL. WALK WITH HER TO THE ROSE', done: 'DONE — THE BRIDGE' },
  front: {
    open: [
      [1, { by: null, text: `THE HEAD OF THE OFFENSIVE. ${COL.toUpperCase()} SPACE, LIT BY A PULSAR THEY TOOK.` }],
      [6, { by: 'vask', text: 'It is working. Every count says so. I keep looking over my shoulder anyway.', other: { lux: 'We are winning. I do not trust how it feels.' }, solo: 'IT IS WORKING.' }],
    ],
    won: [
      [1, { by: null, text: 'THE FRONT BREAKS. THE WAR TURNS, HERE, TODAY.' }],
      [6, { by: null, text: `AND FAR AWAY, AT THE ${HOLE.toUpperCase()}, A GREY SHIP ARRIVES EXACTLY WHEN FORECAST.` }],
      [12, { by: null, text: 'THE RING FREEZES OVER IN GLASS FROM THE RIM INWARD. THE BEAM SWEEPS THROUGH IT ONE LAST TIME. THEN ACROSS AN EMPTY RING.' }],
    ],
    last: {
      from: 'THE CHOIR HALL',
      lines: ['It is all right. It is all right. I can hear them going quiet. I wanted to hear the last note, and I am.', 'You won the war today. I heard that too. Good. Go and finish it.', 'Tell Vask to count something for me. Anything. He will know.'],
      eldest: ['Ship of the light. The ring is glass. The bells have stopped. The faith has stopped with them, I think.', 'Do not grieve for me. I am the last one who never learned how. I would like to keep it that way.'],
    },
  },
  hall: {
    her: ['You came. I am glad. I did not want to be here alone and I did not want to say so.', 'Listen. Under the bells. Can you hear them? Those inside. They are humming. They learned it from you.', 'Come to the rose with me. I want to look at it with somebody.'],
    eldest: ['You came. The bells have been wrong all morning.', 'Come to the rose with me. I want to look at it with somebody who can still hear it.'],
    freeze: [
      [1, { by: null, text: `A GREY ENVOY COMES DOWN THE NAVE, EXACTLY WHEN FORECAST. THE ${REM.toUpperCase()}. HE IS CARRYING GLASS.` }],
      [7, { by: null, text: `HE SEALS IT INTO THE MOUTH OF THE ${HOLE.toUpperCase()}. THE RING FREEZES OVER FROM THE RIM INWARD.` }],
      [13, { by: null, text: 'THE PULSAR\'S BEAM SWEEPS THROUGH IT ONE LAST TIME, AND THEN ACROSS AN EMPTY RING.' }],
      [19, { by: null, text: 'THE GLASS COMES IN THROUGH THE ROSE.' }],
    ],
    seven: { by: null, text: 'HE FOUND HIS WAY HERE BY THE SEVENTH BAND. BY WHAT HE LEARNED FROM BREAKING ONE MAN IN A CELL.' },
    death: ['Hold my hand. There. Now it is not quiet.', 'Tell Vask to count something for me. Anything. He will know what.'],
    eldestDeath: ['Hold on to the bells. Someone should. It cannot be me.'],
  },
  talk: {
    marrow: [`Something is wrong at the ${HOLE}. I cannot say what. I can hear it.`],
    lux: ['The offensive is working. I have never said that about anything and been right.'],
    vask: ['The numbers are good. I have checked them twice. Check them again for me.'],
  },
  debrief: {
    title: `CHAPTER 8 — THE ${HOLE.toUpperCase()} BREAKS`,
    lines: {
      open: ['vask', 'Plain words. I will say them. Somebody has to and it is going to be me.'],
      body: [
        ['lux', `The offensive worked. The war turned. And at the same moment the ${REM} reached the ${HOLE} with glass, and sealed its mouth. Those inside went silent. The faith of the Choir broke with it.`],
      ],
      marrow: ['vask', 'Marrow was in the choir hall. She is gone. She asked me to count something for her. I am counting everything. I will not stop.'],
      eldest: ['vask', 'The Choir\'s eldest was in the hall. She is gone. The bells have stopped.'],
      front: ['lux', 'He was at the head of the offensive. It won the war faster. He knows which he would trade.'],
      hall: ['lux', 'He was there, at the end. She was not alone.'],
      seven: ['lux', 'The envoy found the way by the seventh band. By what he learned in that cell.'],
      close: ['vask', 'There is no wormhole now. There is a ring of glass, and a pulsar sweeping across nothing.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
