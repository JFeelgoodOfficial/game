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
    within: 'EVERY ROOM OF HIS LIFE, AT ONCE',
    back: 'HE KEEPS WALKING BACK TO THE CHOIR',
    rooms: 'ROOMS      ',
    returns: 'BACK AGAIN ',
    done: 'DONE — BACK TO THE LIGHT SHIP',
  },
  arrive: [
    [2, { by: null, text: 'HE CAME ALONE. THE FREIGHTER\'S SEAT HAS A SHARD OF GLASS IN IT, AND HE SAT NEXT TO IT ALL THE WAY.' }],
  ],
  open: [
    [1, { by: null, text: 'INSIDE, THERE IS NO INSIDE. THERE ARE ROOMS, STANDING IN A LIGHT THAT DOES NOT COME FROM ANYWHERE.' }],
    [7, { by: null, text: 'EVERY ONE OF THEM IS SOMEWHERE HE HAS BEEN. ALL OF THEM ARE NOW.' }],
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
    [1, { by: null, text: 'HE TELLS THEM. IT TAKES A LONG TIME, AND NO TIME AT ALL.' }],
    [7, { by: null, text: 'THAT A MOMENT CAN BE OVER. THAT SOMEONE CAN BE IN THE PAST AND NOT IN THE NOW. THAT THIS IS WHAT A DARK ROOM IS.' }],
    [14, { by: null, text: 'THEY HAVE NEVER HAD TO GRIEVE. THEY LISTEN TO HIM EXPLAIN IT, AND HEARING HIMSELF SAY IT, HE UNDERSTANDS IT TOO.' }],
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
    marrow: ['Go in alone, if you have to. Tell me what it sounds like.'],
    lux: ['You are going in there. By yourself. I am not saying anything. I am saying nothing very loudly.'],
    vask: ['The beam goes in and does not come out. I have no count for that. Be careful.'],
  },
  debrief: {
    title: 'CHAPTER 3 — THE LISTENER',
    lines: {
      open: ['marrow', 'Plain words. Gently, this time.'],
      body: [
        ['vask', `He took the freighter alone into the ${N2.wormhole}. What lives in it does not live in order. Every moment it has is happening at once.`],
        ['marrow', 'They showed him his own life as rooms. He kept walking back to the Choir. They did not understand why, until he explained what grief is. They had never had to learn.'],
      ],
      accepted: ['lux', 'And he answered to their name. Listener. He belongs to them a little now. One day they will ask for the rest.'],
      declined: ['lux', 'And he said not yet to their name. The Choir calls him Listener anyway.'],
      close: ['vask', `The war is still out there. The ${N2.collective} still have a crown. But he came back out. Nobody has ever come back out.`],
    },
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET.',
  },
  dockmaster: N.hub,
};
