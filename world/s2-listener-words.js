// The Listener (world/s2-listener.js; GDD 5.7.10): every word of Season 2's
// third chapter. Rename freely.

import { SEASON2_NAMES as N2 } from './season2-names.js';
import { SEASON_NAMES as N } from './season-names.js';

const HOLE = N2.wormhole.toUpperCase();

export const LISTENER = {
  id: 'listener',
  label: 'THE LISTENER',
  skip: 'E — SKIP',
  dock: {
    label: `THE ${HOLE}'S MOUTH`,
    approach: `THE ${HOLE} — A RING OF BENT STARLIGHT. A LEDGE OF ROCK AT ITS EDGE HAS YOUR HELM`,
    welcome: `THE ${HOLE} — THE PULSAR'S BEAM GOES THROUGH IT, AND DOES NOT COME OUT THE OTHER SIDE`,
    dockLabel: `AUTO-LANDING · THE ${HOLE}`,
    leaveHint: 'YOUR FREIGHTER IS ON THE LEDGE',
  },
  prompts: { in: 'E — INTO THE LIGHT', out: 'E — BACK OUT' },
  marks: { room: 'A ROOM', choir: 'THE CHOIR', edge: 'THE LIGHT' },
  hud: {
    mouth: 'ALONE, AT THE MOUTH. GO IN',
    within: 'EVERY ROOM OF YOUR LIFE, AT ONCE',
    back: 'YOU KEEP WALKING BACK TO THE CHOIR',
    rooms: 'ROOMS      ',
    returns: 'BACK AGAIN ',
    done: 'DONE — BACK TO THE LIGHT SHIP',
  },
  arrive: [
    [2, { by: null, text: 'YOU CAME ALONE, AS THE CHOIR ASKED. THE SHARD IN THE PILOT\'S SEAT RODE BESIDE YOU ALL THE WAY.' }],
  ],
  open: [
    [1, { by: null, text: 'INSIDE, THERE IS NO INSIDE. THERE ARE ROOMS, STANDING IN A LIGHT THAT DOES NOT COME FROM ANYWHERE.' }],
    [7, { by: null, text: 'EVERY ONE OF THEM IS SOMEWHERE YOU HAVE BEEN. TO WHATEVER LIVES HERE, ALL OF THEM ARE HAPPENING NOW.' }],
  ],
  voice: { name: `Those in the ${N2.wormhole}`, species: 'every moment at once', cityId: `The ${N2.wormhole}` },
  rooms: [
    { kind: 'cathedral', name: 'THE CATHEDRAL', lines: ['THIS ONE IS WARM. YOU WERE YOUNG HERE. YOU ARE STILL YOUNG HERE.', 'YOU WALKED IN AND YOU WALKED OUT. WHY DID YOU WALK OUT? IT IS STILL THERE.'] },
    { kind: 'patio', name: 'THE PATIO', lines: ['A RAIL. SOMEONE BESIDE YOU AT IT. SHE IS BESIDE YOU NOW. SHE IS ALWAYS BESIDE YOU, HERE.', 'YOU LOOK AT HER AS IF SHE WILL NOT BE. WE DO NOT UNDERSTAND THE LOOK.'] },
    { kind: 'cottage', name: 'THE COTTAGE', lines: ['A GARDEN. A PERSON IN IT YOU NEVER ASKED ABOUT.', 'YOU COULD ASK NOW. YOU COULD ASK FOREVER. YOU DO NOT. WHY NOT?'] },
    { kind: 'dive', name: 'THE DIVE', lines: ['THREE CLOCKS. YOU HELD THEM APART. WE HAVE NEVER HELD ANYTHING APART.', 'YOU WERE AFRAID OF ONE OF THEM RUNNING OUT. WHAT IS RUNNING OUT?'] },
  ],
  choir: { kind: 'choir', name: 'THE CHOIR' },
  // each time he walks back to the Choir, what they ask
  returns: [
    ['YOU CAME BACK HERE.', 'THIS ROOM IS DARK. IT IS THE ONLY DARK ROOM YOU HAVE. YOU KEEP STANDING IN IT. WHY?'],
    ['AGAIN.', 'THE OTHER ROOMS ARE STILL THERE. THEY ARE NOT GOING ANYWHERE. NOTHING HERE GOES ANYWHERE. WHY THIS ONE?'],
    ['AGAIN. YOU LOOK FOR SOMEONE ON THE STEPS.', 'SHE IS ON THE STEPS. SHE IS ALWAYS ON THE STEPS. WHY DO YOU LOOK AS IF SHE IS NOT?'],
    ['WE THINK WE SEE.', 'YOU ARE NOT IN ALL YOUR MOMENTS AT ONCE. YOU ARE IN ONE, AND IT LEAVES THE OTHERS BEHIND. THIS ONE YOU CANNOT LEAVE.'],
  ],
  returnsDock: [
    'THE DOCKMASTER IS AT THE TENDER. ALWAYS LOADING THE LAST ONE. WHY DO YOU WATCH AS IF THE TENDER LEAVES WITHOUT THEM?',
  ],
  understood: [
    [1, { by: null, text: 'YOU TELL THEM. IT TAKES A LONG TIME, AND NO TIME AT ALL.' }],
    [7, { by: null, text: 'THAT A MOMENT CAN BE OVER. THAT SOMEONE CAN BE IN THE PAST AND NOT IN THE NOW. THAT THIS IS WHAT A DARK ROOM IS.' }],
    [14, { by: null, text: 'THEY HAVE NEVER HAD TO GRIEVE. THEY LISTEN WHILE YOU EXPLAIN IT, AND AS YOU SAY IT, YOU UNDERSTAND IT TOO.' }],
  ],
  ask: {
    lines: ['WE HAVE A WORD FOR ONE WHO EXPLAINS TIME TO US. THE CHOIR HAS A WORD FOR ONE WHO COMES BACK OUT OF US.', 'IT IS THE SAME WORD. LISTENER.', 'IF YOU ANSWER TO IT, YOU ARE OURS A LITTLE. ONE DAY WE WILL ASK FOR THE REST.'],
    prompt: 'THE NAME',
    yes: 'ANSWER TO IT',
    no: 'NOT YET',
  },
  accepted: ['THEN YOU ARE OUR LISTENER. GO BACK OUT, IN ORDER, THE WAY YOUR KIND DOES. WE WILL HEAR YOU.'],
  declined: ['NOT YET. WE UNDERSTAND YET NOW. WE WILL CALL YOU IT ANYWAY. NAMES ARE LIKE THAT, OUT THERE.'],
  named: {
    from: 'THE CHOIR — FROM THE CELLARS',
    speaker: { name: 'Cantor Imre Sol', species: 'of the Pulsar Choir', cityId: 'The cellars of the Choir Hall' },
    lines: [
      'Ship of the light. We saw the freighter go in. We saw it come back out. Nobody has ever come back out.',
      'The bells we saved are ringing on their own. They are ringing one note. The old ones say it is a name.',
      'Listener. That is what the bells say. We will call you that whether you like it or not. Forgive us. We need someone to.',
    ],
  },
  talk: {
    marrow: ['Go in alone if you have to. Tell me what it sounds like.'],
    lux: ['You\'re going in there. By yourself. I\'m not saying anything. I\'m saying nothing very loudly.'],
    vask: ['The beam goes in and doesn\'t come out. I\'ve got no numbers for that. Be careful.'],
  },
  debrief: {
    title: 'CHAPTER 3 — THE LISTENER',
    lines: {
      open: ['marrow', 'I\'ll go gently with this one.'],
      body: [
        ['vask', `You took the freighter alone into the ${N2.wormhole}, the wormhole past the pulsar. What lives in there doesn't live in order. Every moment it has is happening at once.`],
        ['marrow', 'They showed you your own life as rooms. You kept walking back to the Choir, and they didn\'t understand why until you explained grief. They\'d never needed to learn it.'],
      ],
      accepted: ['lux', 'And you answered to their name. Listener. That makes you a little bit theirs. One day they\'ll ask for the rest.'],
      declined: ['lux', 'You told them not yet. The Choir calls you Listener anyway.'],
      close: ['vask', `The war's still out there, and the ${N2.collective} still have their crowns. But you came back out. Nobody ever has.`],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
  dockmaster: N.hub,
};
