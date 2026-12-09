// Three Clocks (world/s2-clocks.js; GDD 5.7.10): every word of Season 2's
// last chapter. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';

const COL = N2.collective;
const HOLE = N2.wormhole;

export const CLOCKS = {
  id: 'clocks',
  label: 'THREE CLOCKS',
  skip: 'E — SKIP',
  prompts: { past: 'E — THE PAST', future: 'E — THE FUTURE', chart: 'E — THE CHART', back: 'E — BACK TO THE PRESENT' },
  clocks: { past: 'PAST', present: 'PRESENT', future: 'FUTURE' },
  marks: { buddy: 'HIM', crew: 'THEM' },
  hud: { trial: 'THE TRIAL: THREE TIMES, ONE QUESTION', answered: 'ANSWERED ', again: 'THEY ASK AGAIN' },
  voice: { name: `Those in the ${HOLE}`, species: 'judging', cityId: 'Outside time' },
  question: {
    lines: ['THERE IS A PLACE IN YOUR SKY WHERE THE STARS ARE GOING OUT.', 'WHAT DO YOU DO, WHEN THERE IS NO FUTURE?'],
    prompt: 'WHEN THERE IS NO FUTURE',
    options: [
      ['fight', 'FIGHT IT'],
      ['run', 'RUN FROM IT'],
      ['make', 'MAKE SOMETHING ANYWAY'],
      ['listen', 'LISTEN TO WHAT IT IS'],
    ],
  },
  again: ['THAT IS WHAT YOU SAID BEFORE. THE SAME MIND, THE SAME ANSWER.', 'WE ARE NOT ASKING WHAT YOU HAVE DONE. WE ARE ASKING WHETHER YOU CAN THINK OTHERWISE. AGAIN.'],
  // the home system, before the Tenretni came: the friend who warned him
  past: {
    open: [
      [1, { by: null, text: 'THE HOME SYSTEM, BEFORE ANY OF IT. A TERRACE AT NIGHT. YOUR FRIEND IS HERE, THE ONE WHO ALWAYS SAID SOMETHING WAS COMING.' }],
      [7, { by: null, text: 'THERE IS A PATCH OF SKY WITH NO STARS IN IT. IT IS LARGER HERE THAN IT WILL BE LATER. NOBODY HAS NOTICED.' }],
    ],
    buddy: { name: 'His friend', species: 'from before', cityId: 'Home, before' },
    lines: ['You always look up. I used to tell you something was coming, and you would look up.', 'There is a hole in the sky tonight. Do you see it? It looks like someone took a bite out of the dark.'],
    after: {
      fight: 'You would fight it. Of course you would. I hope it is the kind of thing that can be hit.',
      run: 'You would run. Good. Somebody should be fast. Take me with you.',
      make: 'You would make something. I like that. I do not know what you would make, and I like that too.',
      listen: 'You would listen to it. I never thought of that. Nobody ever listens to the thing that is coming.',
    },
  },
  // the light ship, later, without him in it
  future: {
    open: [
      [1, { by: null, text: 'THE LIGHT SHIP, LATER. YOUR SEAT AT THE HELM IS EMPTY. SOMEONE KEEPS IT CLEAN.' }],
      [7, { by: null, text: 'THE PATCH OF SKY WITH NO STARS IS IN THE WINDOW. NOBODY ON THE BRIDGE LOOKS AT IT.' }],
    ],
    lines: {
      lux: ['You\'re not here. I talk to the chair anyway. It\'s a good listener. I learned that from you.', 'The dark in the window gets bigger every year. We\'ve stopped measuring it. We haven\'t stopped flying.'],
      vask: ['I kept the number open. One. It\'s still open.', 'The dark in the window. I counted the stars along its edge for a while. Then I stopped. I\'m trying to learn how to stop.'],
      marrow: ['…'],
      nobody: ['NOBODY ON THE BRIDGE. THE SHIP FLIES ITSELF, WHERE NOBODY IMAGINES ANYTHING.'],
    },
    after: {
      fight: 'He said fight. Of course. We have been fighting it for years, the way he would. It does not notice.',
      run: 'He said run. We tried. It is faster than anything. That is the one thing we know about it.',
      make: 'He said make something. So we do. Every year. A song, a room, a meal. It does not stop it. It stops us stopping.',
      listen: 'He said listen. We have been. It is not saying anything yet. We keep listening.',
    },
  },
  present: {
    chart: ['THE HELM CHART, AS IT STANDS NOW. IN ONE REGION OF IT THE STARS ARE GOING OUT.', 'NOT DYING. GOING OUT, ONE AFTER ANOTHER, FROM ONE SIDE. THE REGION IS GROWING.', 'NO TELESCOPE COULD SHOW THIS. THE LIGHT THAT WOULD WARN OF IT ARRIVES ALMOST WITH IT. ONLY SOMETHING OUTSIDE TIME COULD PUT IT ON A CHART.'],
  },
  verdict: [
    [1, { by: null, text: 'THEY CONFER. IT TAKES NO TIME. IT TAKES ALL OF IT.' }],
    [6, { by: null, text: 'YOUR KIND CAN CHANGE HOW IT THINKS. THAT IS WORTH CARRYING INTO WHAT IS COMING. YOU MAY GO BACK.' }],
    [13, { by: null, text: 'YOU ARE ON THE BRIDGE. YOU NEVER LEFT IT. THE CHART IS STILL SHOWING WHAT THEY SHOWED YOU.' }],
    [19, { by: 'vask', text: `That's what the ${COL} were running from. That. They saw it, and nobody would believe a forecast.`, other: { lux: `That's it. That's what the ${COL} saw. That's why they needed minds.` }, solo: `THAT IS WHAT THE ${COL.toUpperCase()} WERE RUNNING FROM.` }],
    [26, { by: 'lux', text: 'It\'s growing. Look at it. It\'s growing.', other: { vask: 'It\'s growing. I can count it growing.' }, solo: 'IT IS GROWING.' }],
  ],
  talk: {
    marrow: ['…'],
    lux: ['You\'re here. You are here, aren\'t you? Tell me you\'re here.'],
    vask: ['One. Counted back in. I won\'t ask where from.'],
  },
  debrief: {
    title: 'CHAPTER 10 — THREE CLOCKS',
    lines: {
      open: ['vask', 'Here\'s where things stand. The last of it, for now.'],
      body: [
        ['lux', `You were inside the ${HOLE}, outside time, and they put you on trial: is your kind of mind worth carrying into what's coming?`],
        ['vask', 'They didn\'t judge what you\'d done. They judged whether you could change how you think. You did, and they let you come back.'],
        ['lux', `And now we know what the ${COL} were running from. A place in the sky where the stars are going out. It's coming at nearly the speed of light, and it's growing.`],
      ],
      close: ['vask', 'I\'ve got a new count to keep. I don\'t know how long it is. I don\'t think anyone does.'],
    },
    complete: 'SEASON 2 — THE GLASS CROWN — COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'THE STARS ARE GOING OUT. SEASON 3 IS STILL BEING WRITTEN.',
  },
};
