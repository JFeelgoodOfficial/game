// What We Leave (world/s2-leave.js; GDD 5.7.10): every word of Season 2's
// ninth chapter. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';

const COL = N2.collective;
const HOLE = N2.wormhole;

export const LEAVE = {
  id: 'leave',
  label: 'WHAT WE LEAVE',
  skip: 'E — SKIP',
  dock: {
    label: 'THE CROWN WORLD',
    approach: `THE ${COL.toUpperCase()}' CROWN WORLD — A DECK AT THE FOOT OF THE GLASS HAS YOUR HELM. THEY ARE EXPECTING YOU`,
    welcome: 'THE CROWN WORLD — EVERY MIND THEY EVER HELD IS IN THIS GLASS',
    dockLabel: 'AUTO-LANDING · THE CROWN WORLD',
    leaveHint: 'YOUR FREIGHTER IS ON THE DECK',
  },
  prompts: { lock: 'E — OPEN IT', light: 'E — THE BAY, AND THE LIGHT', goodbye: 'E — SAY GOODBYE' },
  marks: { lock: 'A LOCK', light: 'THE LIGHT' },
  hud: { locks: 'THE GLASS IS LOCKED THREE WAYS  ', aboard: 'GO HOME. EAT WITH THEM', light: 'THE LIGHT IS AT THE END OF THE BAY', done: 'DONE' },
  lockSay: ['THE FIRST LOCK OPENS. THE COLOUR IN THE GLASS STOPS MOVING, AS IF LISTENING.', 'THE SECOND. SOMETHING IN THE GLASS IS PRESSING OUTWARD.', 'THE THIRD.'],
  release: [
    [1, { by: null, text: 'EVERY ENCASED MIND, RELEASED AT ONCE.' }],
    [6, { by: null, text: 'A STORM OF COLOUR LEAVES THE GLASS AND SCATTERS ACROSS THE SKY. IT TAKES A LONG TIME. NOBODY TRIES TO COUNT IT.' }],
    [14, { by: 'vask', text: 'I\'m not counting. I want that written down somewhere. For once I\'m not counting.', other: { lux: 'Look at it. Look at it. Nobody\'s selling anything.' }, solo: 'NOBODY TRIES TO COUNT IT.' }],
  ],
  why: {
    speaker: { name: 'Someone just out of the glass', species: `for the ${COL}, all of them`, cityId: 'The crown world' },
    lines: [
      'You want to know why. Everyone does, at the end. We have wanted to tell someone for a very long time.',
      'There is a place in the sky where the stars are going out. Not dying: going out, one after another, from one side. It is coming this way, at very nearly the speed of light, which is why nobody can see it coming.',
      'We saw it. We could not prove it. No forecast would show it; nobody would believe one if it did. So we took the minds that could imagine a way past it. We needed enough of them.',
      'We did not find one. We are sorry. We would like to stop now.',
    ],
  },
  terms: {
    speaker: { name: 'The terms', species: 'of a peace', cityId: 'The crown world' },
    lines: ['THE WAR IS OVER. WHAT ARE THEY ALLOWED TO KEEP?'],
    prompt: 'THE TERMS',
    kept: 'THE GLASS, FOR THOSE WHO CHOOSE TO STAY IN IT',
    released: 'NOTHING. NO MIND STAYS IN GLASS',
  },
  termsSay: {
    kept: 'SOME OF THE COLOUR GOES BACK INTO THE GLASS, BY ITS OWN CHOICE. THE REST SCATTERS.',
    released: 'THE LAST OF THE COLOUR LEAVES THE GLASS. THE CROWN IS ONLY GLASS NOW, AND QUITE BEAUTIFUL.',
  },
  call: [
    [1, { by: null, text: `AND FAR AWAY, WITH THE WAR OVER, THE GLASS OVER THE ${HOLE.toUpperCase()}'S MOUTH LETS GO.` }],
    [7, { by: null, text: 'THOSE INSIDE ARE CALLING YOU. THEIR PRICE IS DUE.' }],
    [13, { by: null, text: 'THE CREW WERE PICTURING LIFE AFTER THE WAR. ALL OF THEM, AT ONCE, JUST NOW.' }],
  ],
  dinner: [
    [2.2, { by: 'lux', text: 'I set a place for you. I always set a place for you. I\'m going to keep doing it. Don\'t argue.' }],
    [8, { by: 'vask', text: 'I\'ve got a count of everything we did. I\'m not going to read it out. I just wanted you to know it exists.' }],
    [14, { by: 'lux', text: 'Eat something. Please. One thing. I want to have watched you eat one thing.' }],
  ],
  dinnerAlone: 'THE TABLE IS SET FOR MORE THAN ARE AT IT. YOU EAT ANYWAY, SLOWLY.',
  dinnerEnd: 'NOBODY CLEARS THE TABLE.',
  goodbye: {
    marrow: 'I knew you\'d go. I heard it coming a long time ago. Go and listen to them for me.',
    lux: 'I\'m not going to say it. I\'m going to stand here and not say it, and you\'re going to know anyway. Go. Go before I start bargaining.',
    vask: 'I\'ve counted you out. One. I\'ll count you back in. I\'m keeping the number open.',
    ione: 'I made a forecast. It says you come back. I have never been wrong about anything that mattered.',
  },
  alone: 'NOBODY IS LEFT TO SAY GOODBYE. THE BAY SAYS IT INSTEAD, IN THE QUIET.',
  into: [
    [1, { by: null, text: 'THE LIGHT AT THE END OF THE BAY IS NOT THE BAY DOOR. IT IS THE INSIDE OF THE CHONGA, COME TO FETCH YOU.' }],
    [7, { by: null, text: 'YOU WALK INTO IT. YOU DO NOT LOOK BACK, BECAUSE YOU KNOW THEY ARE ALL STILL THERE. IN THERE, EVERYTHING IS.' }],
  ],
  talk: {
    marrow: ['The crown world. Every mind they ever took. I can hear them from here.'],
    lux: ['Terms. We\'re going to negotiate terms. I\'ve been training for this my whole life and I\'m terrified.'],
    vask: ['The last battle. I\'ve counted it through to the end. I\'d like to stop counting after this.'],
  },
  debrief: {
    title: 'CHAPTER 9 — WHAT WE LEAVE',
    lines: {
      open: ['vask', 'He can hear this. Those inside hear everything. So I\'ll say it straight, for him.'],
      body: [
        ['lux', `The war ended at the crown world, with terms, not ruins. The ${COL} told us why they took minds. Something's coming that ends everything, and they needed enough imagination to find a way past it.`],
      ],
      kept: ['vask', 'The terms let the Claudians keep the glass for anyone who chose to stay in it. Some did.'],
      released: ['vask', 'The terms released every mind. Nobody stays in glass. The crown is just glass now.'],
      gone: ['lux', `Then the ${HOLE}'s price came due. He walked into the light at the end of the bay. We said goodbye. We'd all been picturing life after the war.`],
      close: ['vask', 'I\'ve left the number open. One. I\'ll count him back in.'],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
};
