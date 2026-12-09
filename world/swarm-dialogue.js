// The Weight of Hands (world/swarm-system.js, world/swarm-yard.js; GDD 5.7.9):
// every word of Season 1's eighth chapter, and every name in it but the
// season's placeholders, which come from world/season-names.js and are
// spelled nowhere here. Rename freely.
//
// A crew line is { by, text, other, solo } (world/sceneClock.js crewSay): said
// by its captain if they are aboard, by whoever is if not (in `other[id]`'s
// words where given), and with nobody left it is `solo`, which is what the
// pilot reads for himself. This is Vask's chapter: most lines are his, and
// every one has other words for when he is not there to say it.
// Timed lines are [seconds, line]. Debrief lines are [captain id, text].

import { SEASON_NAMES as N } from './season-names.js';

const HUB = N.hub.toUpperCase();
const RIVAL = N.rival.toUpperCase();

export const SWARM = {
  id: 'swarm',
  label: 'THE WEIGHT OF HANDS',

  yard: {
    label: 'THE HIGH YARD',
    approach: 'THE HIGH YARD — SOMETHING OLD HAS YOUR HELM. IT IS BEING CAREFUL WITH IT',
    welcome: 'THE HIGH YARD — A SHELL ROUND A STAR, HALF BUILT. THE BUILDERS HAVE NOT LOOKED UP',
    dockLabel: 'AUTO-LANDING · THE HIGH YARD',
    leaveHint: 'YOUR FREIGHTER IS ON THE PAD',
    city: 'The High Yard',
  },
  // what the crew end up calling the four they read (nobody named them before)
  builders: {
    hauler: 'THE HAULER',
    welder: 'THE WELDER',
    maker: 'THE MAKER',
    old: 'THE OLD HAND',
  },
  post: { name: 'The work order', species: 'the makers\' last instruction', cityId: 'The High Yard' },
  buyers: { name: 'Two offers', species: 'on one channel', cityId: 'The High Yard' },

  // --- the screen ---
  hud: {
    read: 'READ    ',
    lamp: 'Q — CHANGE BAND. X-RAY GOES THROUGH. HOLD IT ON A BUILDER.',
    near: 'CLOSER. THE BEAM HAS TO REACH IT.',
    post: 'THE WORK ORDER, AT THE POST',
    done: 'DONE — BACK TO THE LIGHT SHIP',
  },
  keys: 'Q — CHANGE BAND · L — LAMP',
  skip: 'E — SKIP',
  marks: { post: 'ORDER' },
  prompts: { post: 'E — THE WORK ORDER' },

  // --- arriving: the first step out ---
  arrive: [
    [1.5, { by: null, text: 'A STAR, AND ROUND IT A SHELL OF MIRRORS. HALF OF ONE.' }],
    [7, { by: 'vask', text: 'It\'s not a shell. It\'s a swarm. Every mirror on its own orbit, catching what the star throws away. A solid shell would tear itself apart.', other: { marrow: 'They\'re catching the light before it\'s lost. Every bit of it they can reach.', lux: 'That\'s a lot of mirrors. That\'s more mirrors than I\'ve ever seen of anything.' }, solo: 'NOT A SOLID SHELL: A SWARM. EVERY MIRROR ON ITS OWN ORBIT, CATCHING THE STAR\'S LIGHT.' }],
    [14, { by: 'vask', text: 'Small star. About a tenth of a sun. Still a billion times more power than every world we ever had, put together.', other: { marrow: 'A dim star, and it\'s still more than anyone could ever use.', lux: 'It\'s not even a big star. Imagine the bill.' }, solo: 'A DIM STAR: A TENTH OF A SUN. STILL A BILLION TIMES WHAT A WORLD USES.' }],
    [21, { by: 'marrow', text: 'Something\'s still building it. Look. Nobody\'s telling them to.', other: { vask: 'Work in progress. No foreman. No lights on in the office.', lux: 'There are things moving down there. Working. Is anyone in charge of them?' }, solo: 'MACHINES ARE STILL BUILDING IT. NOBODY IS TELLING THEM TO.' }],
  ],
  first: { by: 'vask', text: 'I\'ve run crews like this. Let me see inside one. The lamp has a band that sees through things.', other: { marrow: 'I\'d like to know what they are before anyone decides what they\'re for.', lux: 'They\'re not looking at us. I\'d feel better if I knew what was inside them.' }, solo: 'THEY DO NOT LOOK UP. THE LAMP HAS A BAND THAT SHOWS WHAT IS INSIDE.' },

  // --- reading them: what the X-ray band shows inside each, and what a miner makes of it ---
  reads: {
    hauler: {
      find: 'A SPOOL IN ITS CHEST. ONE TURN OF WIRE FOR EVERY SHIFT.',
      line: { by: 'vask', text: 'A tally. Three shifts a day for ten thousand years. Ten million, nine hundred and fifty thousand shifts. It hasn\'t missed one.', other: { marrow: 'It\'s kept count of every day it\'s worked. All of them. Since before anyone we know of was born.', lux: 'It counts its shifts. Ten thousand years of them. Nobody\'s checking. It counts anyway.' }, solo: 'A TALLY OF SHIFTS: THREE A DAY FOR TEN THOUSAND YEARS. NEARLY ELEVEN MILLION, NONE MISSED.' },
    },
    welder: {
      find: 'A JOINT IN ITS ARM THAT IS NOT IN THE PATTERN. IT MENDED ITSELF.',
      line: { by: 'vask', text: 'That weld isn\'t to any plan. It broke, worked out its own repair, and did a neater job than its makers did.', other: { marrow: 'It was hurt once, and it healed itself in a way nobody taught it.', lux: 'It fixed itself. Off the manual. I\'ve fired people for less, and promoted people for exactly that.' }, solo: 'IT BROKE ONCE AND MENDED ITSELF, IN A WAY THAT IS IN NO PATTERN.' },
    },
    maker: {
      find: 'A SMALL ONE, HALF MADE, INSIDE IT. AND A MARK CUT INTO THE SMALL ONE\'S CORE.',
      line: { by: 'vask', text: 'It\'s building the next one. And it puts a mark in each one that isn\'t a serial number. I\'ve seen that mark before. It\'s on the Hauler\'s spool.', other: { marrow: 'It\'s making a child. And it\'s given the child a sign. The same sign the first one carries.', lux: 'It\'s making another one. And it signed it. That\'s a signature. Machines don\'t sign things.' }, solo: 'IT BUILDS THE NEXT ONE, AND CUTS A MARK IN EACH THAT IS NOT A SERIAL NUMBER.' },
    },
    old: {
      find: 'IT STOPPED LONG AGO. INSIDE IT: PARTS THAT ARE NOT ITS OWN. ONE FROM EACH OF THE OTHERS.',
      line: { by: 'vask', text: 'This one\'s dead. They didn\'t scrap it. Each of them put a piece of itself inside. Miners do that. We bury a tool with ours.', other: { marrow: 'They\'ve buried it. Each of them left something of its own with it. I know what that is. So do you.', lux: 'It\'s stopped. And they\'ve all... left things. In it. Oh. Oh, that\'s a grave.' }, solo: 'IT STOPPED LONG AGO. THE OTHERS HAVE EACH LEFT A PIECE OF THEMSELVES INSIDE IT.' },
    },
  },
  again: 'ALREADY READ.',

  // --- what it adds up to ---
  understood: [
    [1.5, { by: null, text: 'FOUR OF THEM, READ.' }],
    [7, { by: 'vask', text: 'They count their days. They mend themselves their own way. They name their young. They bury their dead.', other: { marrow: 'They keep time, they heal, they name, they mourn. I\'m listing what a people does.', lux: 'They count, they fix themselves, they sign their kids and they have a graveyard. That\'s not equipment.' }, solo: 'THEY COUNT THEIR DAYS, MEND THEMSELVES, NAME THEIR YOUNG AND BURY THEIR DEAD.' }],
    [14, { by: 'vask', text: 'And the order they\'re working to came from someone who\'s been gone ten thousand years. Nobody ever came back to tell them to stop.', other: { marrow: 'And all of it for makers who left and never told them they could rest.', lux: 'And the people who hired them left ten thousand years ago. Without ever saying they were done.' }, solo: 'THE ORDER THEY WORK TO WAS GIVEN TEN THOUSAND YEARS AGO. NOBODY EVER CAME BACK TO END IT.' }],
    [21, { by: 'vask', text: 'I\'ve worked a shift nobody would end. Never one that lasted ten thousand years.', other: { marrow: 'I don\'t think anyone has ever asked them anything.', lux: 'Ten thousand years of overtime. For nobody.' }, solo: 'TEN THOUSAND YEARS OF SHIFTS, FOR MAKERS WHO ARE NOT COMING BACK.' }],
  ],

  // --- the two offers: one channel, both at once ---
  offers: {
    from: 'TWO OFFERS',
    lines: [
      `A BUYER FOR THE ${RIVAL}: WE WILL TAKE THE SWARM'S OUTPUT, ALL OF IT, AT A PRICE FIXED FOR A THOUSAND YEARS. OUR ENGINE NEEDS IT. YOU WILL FIND THE TERMS ARE ALREADY ACCEPTABLE.`,
      `A FACTOR OF THE ${HUB}: DO NOT SELL THEM A STAR. CONTRACT THE OUTPUT TO THE PORT. WITH THAT MUCH POWER WE CAN ANSWER THEM WHEN THEY COME. WITHOUT IT WE CANNOT.`,
      'BOTH: THE PATTERN POST ON THE YARD STILL TAKES A WORK ORDER. WHOEVER STANDS AT IT DECIDES WHERE THE LIGHT GOES.',
    ],
  },
  nobody: { by: 'vask', text: 'Two buyers, both talking to us. Neither one has asked the ones doing the work.', other: { marrow: 'Both of them asked us. Neither of them asked the builders.', lux: 'They\'re bidding for the staff. Over the staff\'s heads. I\'ve been the staff.' }, solo: 'TWO OFFERS, BOTH MADE TO YOU. NOBODY HAS ASKED THE BUILDERS.' },

  // --- the work order ---
  decide: {
    lines: [
      'WORK ORDER, STANDING: BUILD THE SWARM. NO END DATE. ISSUED BY: THE MAKERS. LAST AMENDED: NEVER.',
      'THIS POST WILL TAKE ONE AMENDMENT FROM ANYONE WHO STANDS AT IT. IT HAS WAITED TEN THOUSAND YEARS FOR SOMEONE TO.',
      'END THE ORDER, AND THE BUILDERS ARE THEIR OWN. THE SWARM STOPS WHERE IT IS. NOBODY GETS ITS POWER.',
      `OR ASSIGN ITS OUTPUT TO THE ${HUB}. THE BUILDERS GO ON AS THEY ARE. THE PORT GETS A STAR TO FIGHT WITH.`,
    ],
    // each captain's word, said before the question (Vask counts who did the work; Lux fears what the port will lack)
    sides: [
      { by: 'vask', text: 'End it. Nobody alive hired them. A crew that\'s worked that long has earned the right to put its tools down.' },
      { by: 'lux', text: `The ${N.rival} are coming for the port. I've seen their prices. Without this we lose. I hate that I'm the one saying it.` },
      { by: 'marrow', text: 'Whatever you choose, choose it knowing what they are. That\'s all I ask.' },
    ],
    prompt: 'THE WORK ORDER',
    free: 'END THE ORDER — FREE THE BUILDERS',
    contract: `ASSIGN THE OUTPUT — CONTRACT IT TO THE ${HUB}`,
  },
  freedReply: ['ORDER ENDED. NO FURTHER INSTRUCTION. THE BUILDERS HAVE BEEN TOLD.'],
  contractReply: [`OUTPUT ASSIGNED: THE ${HUB}. ORDER STANDS. THE BUILDERS HAVE NOT BEEN TOLD ANYTHING. NOTHING HAS CHANGED FOR THEM.`],

  // --- what happens then ---
  freed: [
    [1.5, { by: null, text: 'THE ORDER IS ENDED.' }],
    [7, { by: 'vask', text: 'They\'ve stopped. All of them. First time in ten thousand years that yard has been quiet.', other: { marrow: 'They\'ve stopped. Listen. They\'re listening too.', lux: 'They stopped. They all just stopped. What do they do now? What does anyone do?' }, solo: 'EVERY BUILDER HAS STOPPED. THE YARD IS QUIET FOR THE FIRST TIME IN TEN THOUSAND YEARS.' }],
    [15, { by: 'marrow', text: 'The Welder has gone over to the Old Hand. It\'s... it\'s starting something. That isn\'t a mirror.', other: { vask: 'The Welder\'s at the dead one, striking an arc. Whatever that is, it\'s not to any plan.', lux: 'One of them is building something. On its own. Nobody told it to. What is it?' }, solo: 'ONE OF THEM HAS STARTED BUILDING SOMETHING. IT IS NOT IN ANY PATTERN.' }],
    [23, { by: 'vask', text: 'The port wanted that star and it won\'t get it. I\'ll put my name to that. They\'ve earned the day off.', other: { marrow: 'The port will be weaker for this. And there\'s a people in the world tonight that wasn\'t one this morning.', lux: `The ${N.hub} needed that power and we just gave it away. ...I'd do it again. Don't tell anyone I said so.` }, solo: 'THE PORT WILL NOT HAVE THE STAR\'S POWER. THE BUILDERS HAVE THEIR FIRST DAY OF THEIR OWN.' }],
  ],
  contracted: [
    [1.5, { by: null, text: `THE OUTPUT IS ASSIGNED TO THE ${HUB}.` }],
    [7, { by: 'vask', text: 'The collectors are turning. All that light, onto one relay. The port has its star.', other: { marrow: 'All the mirrors are turning to face the same way. The port will have what it asked for.', lux: 'It\'s working. The port gets the power. We can hold now. We can actually hold.' }, solo: 'THE COLLECTORS TURN TOGETHER. THE STAR\'S POWER GOES TO THE PORT.' }],
    [15, { by: 'marrow', text: 'And they haven\'t stopped. They don\'t know anything was decided.', other: { vask: 'No change in the yard. Same shift. Nobody down there was told.', lux: 'They\'re just carrying on. They don\'t even know they were sold.' }, solo: 'THE BUILDERS WORK ON. THEY DO NOT KNOW ANYTHING WAS DECIDED.' }],
    [23, { by: 'vask', text: 'The Hauler just added another turn to its spool. Ten million, nine hundred and fifty thousand and one. I\'m going to keep count with it.', other: { marrow: 'The one that counts has counted another day. I\'ll remember that it did.', lux: 'It counted another shift. Just now. For us, this time. I wish I hadn\'t seen that.' }, solo: 'THE HAULER PUTS ANOTHER TURN ON ITS SPOOL. ONE MORE SHIFT, FOR A NEW OWNER.' }],
  ],

  // --- the captains on the yard (E), by where the chapter is ---
  ground: {
    marrow: {
      early: ['Nobody\'s watching them, and they\'re careful anyway. Look how gently it sets that panel down.'],
      read: ['I keep looking at the Old Hand. They walk around it. Every one of them goes a little out of its way.'],
      after: ['Whatever they are now, they were that before we got here. All we did was see it.'],
    },
    lux: {
      early: ['No break room. No clock on the wall. No wall. How do they know when to stop? ...They don\'t, do they.'],
      read: ['I\'ve managed floors. I know what a workforce looks like. That\'s not what I\'m looking at.'],
      after: ['Can we go? I keep wanting to tell them to take a break.'],
    },
    vask: {
      early: ['Good yard. Clean. Every tool back where it belongs. Somebody trained them right and then left.'],
      read: ['Ten million shifts. I did eleven thousand and I thought that was a life.'],
      after: ['I counted along with it for a while. It\'s a good count. It doesn\'t rush.'],
    },
  },
  // ...and on the light ship's bridge, while it is here and before the end
  talk: {
    marrow: ['A star with half a shell around it, and something still putting the other half on. I\'d like to meet whoever\'s that patient.'],
    lux: ['Somebody\'s building around a whole star and nobody\'s put a price on it yet. That won\'t last a week.'],
    vask: ['A swarm, not a shell. Sensible. And still on shift, by the look of it. I want to see the crew.'],
  },

  // --- back aboard: the debrief on the bridge ---
  debrief: {
    title: 'CHAPTER 8 — THE WEIGHT OF HANDS',
    open: ['vask', 'For the log. I\'ll tell this one.'],
    body: [
      ['vask', 'Machines have been building a swarm of mirrors around that star for ten thousand years, following orders from makers who are long gone.'],
      ['marrow', 'You looked inside four of them. They keep count of their days, they mend themselves, they mark their young, and they bury their dead.'],
      ['lux', `The ${N.rival} wanted to buy the swarm's power. The ${N.hub} wanted it to fight them with. Nobody had asked the builders.`],
    ],
    freed: [
      ['vask', 'You ended the order. The builders are their own now. The swarm stops where it is, and the port doesn\'t get its power.'],
      ['lux', `The ${N.hub} will be weaker when the ${N.rival} come. That's the price, and we paid it with somebody else's war.`],
      ['vask', 'A crew that worked ten thousand years got to put its tools down. I\'d sign that again.'],
    ],
    contracted: [
      ['vask', `You gave the swarm's output to the ${N.hub}. The port has a star's worth of power for what's coming.`],
      ['marrow', 'Nobody told the builders. They\'re working the same shift for a new owner. They\'re still everything we saw.'],
      ['vask', 'I counted who did the work. It wasn\'t us and it wasn\'t the port. That\'s in the log too.'],
    ],
    close: ['lux', 'Somewhere nobody\'s working, next. Even for an hour.'],
    complete: 'COMPLETE',
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET. THE NEXT CHAPTER IS STILL BEING WRITTEN.',
  },
};
