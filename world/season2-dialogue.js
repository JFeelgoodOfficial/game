// Season 2's shared words (GDD 5.7.10): its fixed events.
//
// The big events of the season happen whatever the pilot does (plans/
// season-2-arc.md: the pilot is taken, the Choir falls, the port is lost and
// retaken, someone dies at the wormhole, the pilot goes). Each row is what the
// event is called, what its forecast says before it happens, and what the
// captains say about how it went, afterwards, wherever the ship is. The shape
// is Season 1's (world/season-dialogue.js); src/fixedEvents.js reads both.

import { SEASON2_NAMES as N2 } from './season2-names.js';
import { SEASON_NAMES as N } from './season-names.js';

const COL = N2.collective.toUpperCase();
const HOLE = N2.wormhole.toUpperCase();
const REM = N2.hardliners.toUpperCase();
const HUB = N.hub.toUpperCase();
const ship = (where) => ({ name: 'The light ship', species: 'her instruments', cityId: where });

export const FIXED2 = [
  {
    id: 'taken', chapter: 's2.1', label: 'THE PILOT IS TAKEN',
    forecast: {
      from: 'FORECAST',
      speaker: ship('Halcyon'),
      lines: [
        'THE WHOLE OF THIS WORLD IS GLASS. ITS CITIES ARE UNDER THE CRUST. ITS PEOPLE ARE STILL STANDING IN THEM.',
        'THE GLASS IS WARM IN ONE WAY ONLY: WHERE SOMETHING INSIDE IT IS STILL THINKING.',
        'WHATEVER DID THIS IS NOT FINISHED HERE. IT LEFT THE DOOR OPEN.',
      ],
      certain: 'CERTAIN: WHAT MADE THIS GLASS IS COMING BACK FOR SOMEONE WHO WILL STAND ON IT.',
      open: 'NOT CERTAIN: WHO ELSE IS STANDING THERE WHEN IT DOES.',
    },
    remember: {
      yes: { marrow: 'You sang us up the ramp. I keep hearing the tune but not the words.', lux: 'You pushed me up the ramp. When I think about you being taken, I make myself remember that part first.', vask: 'Everyone who went down came back except one. I\'ve never hated a count so much.' },
      no: { marrow: 'We were in the glass with you. I could hear you thinking. You were thinking about us.', lux: 'I was in it. In the glass. It was quiet, and it wasn\'t afraid of anything. I wanted to stay.', vask: 'It held us like a hand around a stone. I counted my own heartbeat to keep it mine.' },
      alone: { marrow: 'You went down alone. A survey stop. I keep saying it.', lux: 'You went alone, because it was routine. I\'ll never call anything routine again.', vask: 'One went down. None came up. A short count.' },
    },
  },
  {
    id: 'choirfalls', chapter: 's2.2', label: 'THE CHOIR FALLS',
    forecast: {
      from: 'FORECAST',
      speaker: ship('The Pulsar Choir'),
      lines: [
        `THE ${HUB} FLEET IS AT THE PULSAR CHOIR. EVERY SHIP IT HAS. THE CROWN IS COMING THROUGH THEM TO THE HALL.`,
        'THE CROWN KNOWS EVERY ONE OF THOSE SHIPS THE WAY THE PILOT KNOWS THEM. IT HAS HIS MIND.',
        'THE PULSAR WILL LIGHT THE BATTLE ONCE A SWEEP. BETWEEN SWEEPS IT WILL BE DARK.',
      ],
      certain: 'CERTAIN: THE FLEET IS BROKEN AND THE CHOIR FALLS. THE CROWN LEADS THE ATTACK, FLYING THE WAY THE PILOT FLIES.',
      open: 'NOT CERTAIN: WHETHER THE PILOT IS BROUGHT BACK, AND HOW.',
    },
    remember: {
      ione: { marrow: `I kept the glass she drank from. I don't know why. I think she'd laugh at me.`, lux: `${N.envoy} knew how every deal would end. She didn't know that one. Nobody told her.`, vask: `She stood on the Choir's steps when the crown came. Nobody counted the people she sent down to the cellars. I did.` },
      dockmaster: { marrow: 'Varn taught you the market, and was teaching someone else when it came.', lux: 'Varn taught us to haggle. Given the chance, Varn would have haggled with the crown.', vask: 'Varn was good with numbers, and would have hated how this one came out.' },
    },
  },
  {
    id: 'listener', chapter: 's2.3', label: 'THE LISTENER',
    forecast: {
      from: 'FORECAST',
      speaker: ship(`The ${N2.wormhole}`),
      lines: [
        `THE ${HOLE} IS A WORMHOLE: TWO MOUTHS OF ONE THROAT. THE PULSAR'S BEAM SWEEPS THROUGH THIS ONE.`,
        'WHAT LIVES INSIDE IT DOES NOT LIVE IN ORDER. EVERY MOMENT IT HAS IS HAPPENING AT ONCE.',
        'THE SURVIVORS OF THE CHOIR HAVE A WORD FOR ANYONE WHO COMES BACK OUT OF IT.',
      ],
      certain: 'CERTAIN: WHEN YOU COME BACK OUT, THE CHOIR WILL CALL YOU THEIR LISTENER.',
      open: 'NOT CERTAIN: WHETHER YOU ANSWER TO IT.',
    },
    remember: {
      accepted: { marrow: 'They call you their Listener. I believe them. I\'m sorry for what it\'s going to cost.', lux: 'You said yes to something outside time. I want you to know it frightens me.', vask: 'You took the name. Names are contracts. I\'d like to know the terms.' },
      declined: { marrow: 'You didn\'t take the name. They use it anyway. That\'s how names work.', lux: 'You said not yet. Good. "Not yet" is my favourite thing anyone\'s said all season.', vask: 'You didn\'t sign. They call you that anyway. I\'m keeping the receipt.' },
    },
  },
  {
    id: 'exchange', chapter: 's2.4', label: 'THE EXCHANGE',
    forecast: {
      from: 'FORECAST',
      speaker: ship('Behind the lines'),
      lines: [
        `THE ${REM} KEEP A LISTENING POST HERE. IT IS ALREADY LISTENING TO US.`,
        `THEY ARRIVE EXACTLY WHEN FORECAST. THEY HAVE A FORECAST FOR THIS VISIT, AND IT ENDS WITH YOU IN A CELL.`,
        'THE CONCOURSE HAS SENT A MARSHAL TO HOLD THE LIGHT SHIP WHILE YOU ARE GONE.',
      ],
      certain: 'CERTAIN: YOU ARE TAKEN, AND YOU ARE GIVEN BACK IN AN EXCHANGE.',
      open: 'NOT CERTAIN: WHAT YOU TELL THEM YOU SEE.',
    },
    remember: {
      six: { marrow: 'Six. You said six right to the end. I\'ve stopped looking at my lamp to count them.', lux: 'Six. I\'d have said seven by the second night. I\'d have said anything.', vask: 'Six bands. You held your number. I\'m proud of very few numbers. That\'s one.' },
      seven: { marrow: 'You said seven. You saw seven. I don\'t blame you. I\'ve seen things that weren\'t there.', lux: 'Seven. It doesn\'t matter. It doesn\'t. Please stop looking at the lamp.', vask: 'You said seven. They wrote it down. Somewhere a number is wrong because of it. I\'m waiting to find out where.' },
    },
  },
  {
    id: 'portfalls', chapter: 's2.5', label: `THE ${HUB} FALLS`,
    forecast: {
      from: 'FORECAST',
      speaker: ship(`The ${N.hub}`),
      lines: [
        `THE ${COL} AND THE ${REM} ARE GATHERING ON THE ROUTE IN. THE ${HUB} SITS ACROSS THE ONLY WAY TO THE ${HOLE}.`,
        'THE PORT CANNOT BE HELD AGAINST WHAT IS COMING. IT CAN BE EMPTIED, AND THE WAY BEHIND IT CLOSED.',
        'SOMEONE WILL HAVE TO STAY IN THE LOWER DECKS. THE PORT HAS ALWAYS HAD SOMEONE DOWN THERE.',
      ],
      certain: `CERTAIN: THE ${HUB} FALLS. ITS RINGS GO DARK ONE BY ONE.`,
      open: 'NOT CERTAIN: WHO GETS OUT, AND WHO STAYS BEHIND TO RESIST.',
    },
    remember: {
      stayed: { marrow: 'One of ours is down in the lower decks, in the dark, waiting. I listen for them every night.', lux: 'We left one of us behind. On purpose. I agreed to it. I keep agreeing to it, every hour.', vask: 'One of us is under the port. I keep their count separate from everyone else\'s.' },
      none: { marrow: 'The dockworkers stayed. Nobody asked them to. They were always going to.', lux: 'None of ours stayed. Somebody always stays. This time it was strangers.', vask: 'The cable crews stayed down there. I gave them my map. They\'ll need it.' },
    },
  },
  {
    id: 'retaken', chapter: 's2.6', label: `THE ${HUB} RETAKEN`,
    forecast: {
      from: 'FORECAST',
      speaker: ship(`The ${N.hub}`),
      lines: [
        `THE ${COL} ARE CLEARING THE SEEDS FROM THE MOUTH OF THE ${HOLE}. A FLEET IS WAITING TO GO THROUGH.`,
        'THE LIGHT SHIP AND EVERYONE WHO WILL COME WITH IT ARE A DAY AWAY. THE RESISTANCE INSIDE THE PORT IS AN HOUR AWAY.',
        'NEITHER CAN COUNT ON THE OTHER IN TIME.',
      ],
      certain: `CERTAIN: THE ${HUB} IS RETAKEN. THE MOUTH IS CLEARED BEFORE IT IS.`,
      open: 'NOT CERTAIN: WHO OF THE RESISTANCE LIVES, AND WHAT THE CHONGA ASKS OF YOU IN RETURN.',
    },
    remember: {
      builders: { marrow: 'The builders came without being asked. Their mirrors turned the beam. I didn\'t know mirrors could be kind.', lux: 'The swarm came. Nobody paid them. I\'ve never been so sure of anything I didn\'t buy.', vask: 'The builders came on their own account. They kept better count than I did.' },
      alone: { marrow: 'We came back with what we had. It was enough. It shouldn\'t have been.', lux: 'Nobody came except the ships we brought. We brought enough. Barely.', vask: 'Our own ships and nobody else\'s. I counted them home. All but a few.' },
    },
  },
  {
    id: 'alliance', chapter: 's2.7', label: `THE ${N.rival.toUpperCase()} JOIN THE WAR`,
    forecast: {
      from: 'FORECAST',
      speaker: ship('The war'),
      lines: [
        `THE WAR IS BEING LOST BY THE FORECAST'S OWN NUMBERS. THE ${N.rival.toUpperCase()} WILL NOT JOIN A SIDE THEIR FORECASTS SAY IS LOSING.`,
        'A FORECAST CAN BE MADE TO SAY SOMETHING ELSE.',
        'EVERY STEP TO MAKE IT CONVINCING WILL MAKE THE NEXT STEP EASIER.',
      ],
      certain: `CERTAIN: THE ${N.rival.toUpperCase()} ENTER THE WAR.`,
      open: 'NOT CERTAIN: WHETHER THEY EVER LEARN WHY.',
    },
    remember: {
      told: { marrow: 'You told them. They\'re colder to us now. I think they\'ll remember it warmly, a long time from now.', lux: 'You told them what I did. They won\'t forgive me. I can live with that. I\'ve decided I can.', vask: 'You paid it back. In full, with interest. Nobody else at that table would have.' },
      kept: { marrow: 'We kept it quiet. I can hear it in every word they say to us. A note that isn\'t quite true.', lux: 'It held. I made it hold. I\'m not sorry, and I wish I were.', vask: 'We kept it off the books. Every set of books I\'ve ever kept has one page like that.' },
    },
  },
  {
    id: 'chonga', chapter: 's2.8', label: `THE ${HOLE} BREAKS`,
    forecast: {
      from: 'FORECAST',
      speaker: ship('The Pulsar Choir'),
      lines: [
        `THE OFFENSIVE INTO ${COL} SPACE IS WORKING. EVERY FORECAST SAYS SO.`,
        `THE ${REM} ARE NOT ON THE FRONT. THEY ARE ON THE ROUTE TO THE ${HOLE}, CARRYING GLASS.`,
        'THE BEAM WILL SWEEP THROUGH THE MOUTH ONCE MORE, AND THEN THERE MAY BE NOTHING FOR IT TO SWEEP THROUGH.',
      ],
      certain: `CERTAIN: THE ${HOLE} IS SEALED IN GLASS, AND SOMEONE IN THE CHOIR HALL DIES WITH IT.`,
      open: 'NOT CERTAIN: WHERE YOU ARE WHEN IT HAPPENS.',
    },
    remember: {
      offensive: { marrow: '…', lux: 'You were winning the war when she died. You won it. I know which you\'d trade.', vask: 'You were at the front. The numbers said that was right. I\'ll never make peace with those numbers.' },
      chonga: { marrow: '…', lux: 'You were with her. You held her hand. The war waited. It can wait.', vask: 'You were there. She wasn\'t alone. That\'s the only number from that day I\'m keeping.' },
    },
  },
  {
    id: 'goes', chapter: 's2.9', label: 'THE PILOT GOES',
    forecast: {
      from: 'FORECAST',
      speaker: ship(`The ${COL} crown world`),
      lines: [
        `THE ${COL}' CROWN WORLD IS A CROWN THE SIZE OF A SYSTEM, ROUND A STAR THEY TOOK FIRST.`,
        'EVERY MIND THEY EVER HELD IS IN ITS GLASS. THE GLASS IS AFRAID OF SOMETHING. YOU CAN SEE IT IN THE COLOUR.',
        `THE ${HOLE} KEPT ITS SIDE OF THE BARGAIN AT THE PORT. IT HAS NOT FORGOTTEN THE PRICE.`,
      ],
      certain: `CERTAIN: THE WAR ENDS. THEN YOU GO INTO THE ${HOLE}, OUTSIDE TIME.`,
      open: 'NOT CERTAIN: THE TERMS, AND WHAT IS SAID BEFORE YOU GO.',
    },
    remember: {
      kept: { marrow: 'They kept the minds that chose the glass. Sometimes I can hear them singing in it.', lux: 'We let them keep the ones who wanted to stay. It was a mercy. I keep checking that it was.', vask: 'Some stayed in the glass, by their own choice. I let them.' },
      released: { marrow: 'Every colour left the glass at once. I\'ve never seen a sky so full.', lux: 'All of them, out. No glass left. Nobody kept. I wasn\'t sure it was kind. It was right.', vask: 'Every mind released. Millions of them. I didn\'t try to finish the count.' },
    },
  },
];
