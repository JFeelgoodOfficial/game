// The Forged Forecast (world/s2-forged.js; GDD 5.7.10): every word of Season
// 2's seventh chapter, the first told by the pilot's log. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';
import { SEASON_NAMES as N } from './season-names.js';

const RIV = N.rival;
const COL = N2.collective;

export const FORGED = {
  id: 'forged',
  label: 'THE FORGED FORECAST',
  skip: 'E — SKIP',
  prompts: { quarters: 'E — RECORD A LOG', log: 'E — RECORD: LOG ENTRY', back: 'E — OUT TO THE CREW DECK' },
  marks: { desk: 'THE DESK', future: 'THE FORECAST' },
  hud: {
    quarters: 'THE LOG. TELL IT AS IT HAPPENED',
    walk: 'WALK THE FORGERY',
    entry: 'LOG ENTRY ',
    done: 'DONE — THE BRIDGE',
  },
  logNames: ['THE FIRST ENTRY', 'THE SECOND ENTRY', 'THE THIRD ENTRY', 'THE LAST ENTRY'],
  // the log, entry by entry: the pilot speaking it (shown as his words), the camera on what he describes
  logs: [
    {
      blind: [
        [1, { by: null, text: 'PERSONAL LOG. THE WAR IS BEING LOST, BY ITS OWN NUMBERS.' }],
        [7, { by: null, text: `SINCE THE BLACK HOLES MERGED, THE ${RIV.toUpperCase()} CANNOT FORECAST ANYTHING. THEY WOULD BELIEVE ANY FORECAST WE SHOWED THEM. THAT IS WHAT MADE IT EASY.` }],
        [14, { by: 'lux', text: 'Show them a future where the glass comes for them next. They\'ll be in the war by morning. I can make one. I know what a forecast looks like. I sold enough of them.', other: {}, solo: null, only: true }],
      ],
      curious: [
        [1, { by: null, text: 'PERSONAL LOG. THE WAR IS BEING LOST, BY ITS OWN NUMBERS.' }],
        [7, { by: null, text: `THE ${RIV.toUpperCase()} ARE CURIOUS NOW, SINCE THE MERGER. THEY WILL NOT JOIN A SIDE ON A FEELING. THEY WANT TO SEE IT.` }],
        [14, { by: 'lux', text: 'So we show them. A future where the glass comes for them next. I can make one. I know what a forecast looks like. I sold enough of them.', other: {}, solo: null, only: true }],
      ],
      marshal: [
        [1, { by: null, text: 'PERSONAL LOG. THE WAR IS BEING LOST, BY ITS OWN NUMBERS.' }],
        [8, { by: null, text: `THE ${N2.commander.toUpperCase()} CAME ABOARD WITH A PLAN: A FORGED FORECAST, SHOWING THE ${COL.toUpperCase()} TURNING ON THE ${RIV.toUpperCase()}. I SAID YES.` }],
      ],
    },
    [
      [1, { by: null, text: 'PERSONAL LOG. A FORGERY NEEDS SOMETHING REAL TO HANG ON. FIRST, A REAL SIGNATURE. WE GAVE ONE.' }],
      [8, { by: null, text: 'THEN A REAL STAR CHART. THEN A REAL DEATH, FROM THE ARCHIVE, TO MAKE THE NUMBERS SIT RIGHT. EACH STEP MADE THE NEXT ONE EASIER.' }],
      [16, { by: null, text: 'IT IS FINISHED. IT IS IN GLASS, THE WAY THEY SHOW FORECASTS. I WALKED THROUGH IT. IT IS VERY GOOD.' }],
    ],
    [
      [1, { by: null, text: `PERSONAL LOG. THE ${RIV.toUpperCase()} SENT AN ENVOY TO EXAMINE IT. HE WALKED IT SLOWLY. HE STOPPED AT THE SIGNATURE.` }],
      [9, { by: null, text: 'HE SAID: THIS IS A FORGERY. HE SAID IT KINDLY. HE WAS GOING HOME TO SAY IT TO EVERYONE.' }],
      [17, { by: null, text: 'HIS SHIP DID NOT GET HOME. THE REPORT BLAMES THE CLAUDIANS. THE REPORT IS VERY CONVINCING.' }],
    ],
    [
      [1, { by: null, text: 'PERSONAL LOG. LAST ENTRY. I KNOW WHO MADE THE REPORT.' }],
    ],
  ],
  // the forecast itself, walked: three things in glass
  future: [
    { name: 'THE GLASS TURNS', lines: [`A FLEET OF CROWNS, TURNING ON A ${RIV.toUpperCase()} WORLD.`, 'IT IS A YEAR FROM NOW, THE FORECAST SAYS. IT IS DETAILED DOWN TO THE WEATHER.'] },
    { name: 'A WORLD IN GLASS', lines: [`A ${RIV.toUpperCase()} CITY UNDER A CRUST, ITS PEOPLE STANDING IN IT.`, 'IT IS HALCYON, WITH ITS NAME FILED OFF. NOBODY WILL CHECK. NOBODY CHECKS A FORECAST.'] },
    { name: 'THE SIGNATURE', lines: [`A ${COL.toUpperCase()} SEAL, REAL, TAKEN FROM A REAL CROWN.`, 'THE ONE TRUE THING IN THE WHOLE OF IT.'] },
  ],
  confront: {
    lux: ['Yes. I did it. Of course I did it. He was about to undo the only thing that might win this.', 'I could live with a forgery. Turns out I can live with this too. That\'s the part you should be afraid of. Not the rest.', 'Now you know. What are you going to do about it?'],
    marshal: ['Yes. A ship was lost. A war was won. That is the trade, and I made it.', 'You are thinking of telling them. Think about what it buys and what it costs. Then do the arithmetic.'],
    prompt: `THE ${RIV.toUpperCase()}`,
    tell: 'TELL THEM THE TRUTH',
    keep: 'KEEP IT',
  },
  ending: {
    told: [
      [1, { by: null, text: `PERSONAL LOG, CONTINUED. I TOLD THEM. ALL OF IT. THE ${RIV.toUpperCase()} ARE IN THE WAR ANYWAY. THEY SAY THEY WERE NEVER GOING TO STAY OUT OF IT; THEY ONLY WANTED TO BE ASKED.` }],
      [10, { by: null, text: 'THEY WILL NOT FORGET IT. THEY ARE COLDER TO US NOW. I THINK THAT IS WHAT THE TRUTH COSTS, AND I THINK IT IS CHEAP.' }],
    ],
    kept: [
      [1, { by: null, text: `PERSONAL LOG, CONTINUED. I KEPT IT. THE ${RIV.toUpperCase()} ARE IN THE WAR. THE WAR MIGHT BE WON NOW.` }],
      [10, { by: null, text: 'I CAN LIVE WITH IT. I SAID THAT OUT LOUD JUST NOW AND HEARD HOW IT SOUNDED. COMPUTER: DELETE THAT LAST SENTENCE. NO. KEEP IT.' }],
    ],
  },
  talk: {
    marrow: ['You\'ve been in your quarters a long time. Whatever it is, sing it to me later.'],
    lux: ['I\'ve got an idea about the war. You\'re not going to like it. Ask me anyway.'],
    vask: ['By its own numbers, we\'re losing this war. I\'ve checked them. I\'d like some new numbers.'],
  },
  debrief: {
    title: 'CHAPTER 7 — THE FORGED FORECAST',
    lines: {
      open: ['vask', 'This one\'s hard to say.'],
      lux: ['lux', `I forged a forecast. It showed the ${COL} turning on the ${RIV}. When their envoy saw through it, his ship was lost. I arranged that. And you found out.`],
      marshal: ['vask', `The ${N2.commander} forged a forecast, then arranged for the envoy who saw through it to be lost. We agreed to the forgery. We never agreed to the rest.`],
      told: ['marrow', `You told the ${RIV} the truth. They joined the war anyway. They're colder to us now, and they will be for a long time.`],
      kept: ['marrow', `You kept it quiet. The ${RIV} are in the war, and they don't know why. There's a note in everything they say to us now that isn't quite true.`],
      close: ['vask', 'The war is turning. I wish that were the only thing on this page. It isn\'t.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
