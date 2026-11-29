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
      yes: { marrow: 'He sang us up the ramp. I keep hearing the tune and not the words.', lux: 'He pushed me up the ramp. I would like that to be the last thing I remember of him and it is not going to be.', vask: 'Everyone who went down came back but one. I have never hated a count so much.' },
      no: { marrow: 'We were in the glass with him. I could hear him thinking. He was thinking of us.', lux: 'I was in it. In the glass. It was quiet and it was not afraid of anything. I wanted to stay.', vask: 'It held us like a hand round a stone. I counted my own heartbeat to keep it mine.' },
      alone: { marrow: 'He went down alone. A survey stop. I keep saying it.', lux: 'He went alone, because it was routine. I will never call anything routine again.', vask: 'One went down. None came up. A short count.' },
    },
  },
  {
    id: 'choirfalls', chapter: 's2.2', label: 'THE CHOIR FALLS',
    forecast: {
      from: 'FORECAST',
      speaker: ship('The Pulsar Choir'),
      lines: [
        `THE ${HUB} FLEET IS AT THE PULSAR CHOIR. EVERY SHIP IT HAS. THE CROWN IS COMING THROUGH THEM TO THE HALL.`,
        'THE CROWN KNOWS EVERY ONE OF THOSE SHIPS. IT KNOWS THEM THE WAY HE KNOWS THEM.',
        'THE PULSAR WILL LIGHT THE BATTLE ONCE A SWEEP. BETWEEN SWEEPS IT WILL BE DARK.',
      ],
      certain: 'CERTAIN: THE FLEET IS BROKEN AND THE CHOIR FALLS. HE LEADS THE ATTACK THAT DOES IT.',
      open: 'NOT CERTAIN: WHETHER HE IS BROUGHT BACK, AND HOW.',
    },
    remember: {
      ione: { marrow: `I keep the glass she drank from. I do not know why. I think she would laugh at me.`, lux: `${N.envoy} knew how every deal ended. She did not know that one. Nobody told her.`, vask: `She stood on the Choir's steps when the crown came. Nobody counted the ones she sent down to the cellars. I did.` },
      dockmaster: { marrow: 'Varn taught him the market, and was teaching someone else when it came.', lux: 'Varn taught us to haggle. Varn would have haggled with the crown, given the chance.', vask: 'Varn was a good counter, and would have hated how this count came out.' },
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
      certain: 'CERTAIN: WHEN HE COMES BACK OUT, THE CHOIR WILL CALL HIM THEIR LISTENER.',
      open: 'NOT CERTAIN: WHETHER HE ANSWERS TO IT.',
    },
    remember: {
      accepted: { marrow: 'They call you their Listener. I believe them. I am sorry for what it will cost.', lux: 'You said yes to something outside time. I would like you to know I am frightened of it.', vask: 'You took the name. Names are contracts. I would like to know the terms.' },
      declined: { marrow: 'You did not take the name. They use it anyway. That is how names work.', lux: 'You said not yet. Good. Not yet is my favourite thing anyone has said all season.', vask: 'You did not sign. They called you it anyway. I am keeping the receipt.' },
    },
  },
  {
    id: 'exchange', chapter: 's2.4', label: 'THE EXCHANGE',
    forecast: {
      from: 'FORECAST',
      speaker: ship('Behind the lines'),
      lines: [
        `THE ${REM} KEEP A LISTENING POST HERE. IT IS ALREADY LISTENING TO US.`,
        `THEY ARRIVE EXACTLY WHEN FORECAST. THEY HAVE A FORECAST FOR THIS VISIT, AND IT ENDS WITH HIM IN A CELL.`,
        'THE MARSHAL HAS BEEN SENT FROM THE PORT TO HOLD THE LIGHT SHIP WHILE HE IS GONE.',
      ],
      certain: 'CERTAIN: HE IS TAKEN, AND HE IS GIVEN BACK IN AN EXCHANGE.',
      open: 'NOT CERTAIN: WHAT HE TELLS THEM HE SEES.',
    },
    remember: {
      six: { marrow: 'Six. You said six to the end. I have stopped looking at my lamp to count them.', lux: 'Six. I would have said seven by the second night. I would have said anything.', vask: 'Six bands. You held the count. I am proud of very few numbers. That one.' },
      seven: { marrow: 'You said seven. You saw seven. I do not blame you. I have seen things that were not there.', lux: 'Seven. It does not matter. It does not. Please stop looking at the lamp.', vask: 'You said seven. They wrote it down. Somewhere a number is wrong because of it. I am waiting to find out where.' },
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
      stayed: { marrow: 'Someone of ours is down in the lower decks, in the dark, waiting. I listen for them every night.', lux: 'We left one of us behind. On purpose. I agreed to it. I keep agreeing to it, every hour.', vask: 'One of us is under the port. I keep their count separate from the others.' },
      none: { marrow: 'The dockworkers stayed. Nobody asked them. They were always going to.', lux: 'Nobody of ours stayed. Somebody always stays. This time it was strangers.', vask: 'The cable crews stayed down there. I gave them my count. They will need it.' },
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
      open: 'NOT CERTAIN: WHO OF THE RESISTANCE LIVES, AND WHAT IS ASKED OF HIM IN THE LIGHT.',
    },
    remember: {
      builders: { marrow: 'The builders came, unasked. Their mirrors turned the beam. I did not know mirrors could be kind.', lux: 'The swarm came. Nobody paid them. I have never been so sure of anything I did not buy.', vask: 'The builders came on their own count. They kept it better than I kept mine.' },
      alone: { marrow: 'We came back with what we had. It was enough. It should not have been.', lux: 'Nobody came that we did not bring. We brought enough. Barely.', vask: 'Our own ships and no others. I counted them home. All but some.' },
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
      told: { marrow: 'You told them. They are colder to us now. I think they will remember it warmly, a long time from now.', lux: 'You told them what I did. They will not forgive me. I can live with that. I have decided I can.', vask: 'You paid it back. In full, with interest. Nobody else at that table would have.' },
      kept: { marrow: 'We kept it. I can hear it in every word they say to us, a note that is not quite true.', lux: 'It held. I made it hold. I am not sorry, and I would like to be.', vask: 'We kept it off the books. Every book I have ever kept has one page like that.' },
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
      open: 'NOT CERTAIN: WHERE HE IS WHEN IT HAPPENS.',
    },
    remember: {
      offensive: { marrow: '…', lux: 'You were winning the war when she died. You won it. I know which you would trade.', vask: 'You were at the front. It was the right count. It is not a count I will ever make peace with.' },
      chonga: { marrow: '…', lux: 'You were with her. You held her hand. The war waited. It can wait.', vask: 'You were there. She was not alone. That is the only number from that day I keep.' },
    },
  },
  {
    id: 'goes', chapter: 's2.9', label: 'THE PILOT GOES',
    forecast: {
      from: 'FORECAST',
      speaker: ship(`The ${COL} crown world`),
      lines: [
        `THE ${COL}'S CROWN WORLD IS A CROWN THE SIZE OF A SYSTEM, ROUND A STAR THEY TOOK FIRST.`,
        'EVERY MIND THEY EVER HELD IS IN ITS GLASS. THE GLASS IS AFRAID OF SOMETHING. YOU CAN SEE IT IN THE COLOUR.',
        `THE ${HOLE} KEPT ITS SIDE OF THE BARGAIN AT THE PORT. IT HAS NOT FORGOTTEN THE PRICE.`,
      ],
      certain: `CERTAIN: THE WAR ENDS. THEN HE GOES INTO THE ${HOLE}, OUTSIDE TIME.`,
      open: 'NOT CERTAIN: THE TERMS, AND WHAT IS SAID BEFORE HE GOES.',
    },
    remember: {
      kept: { marrow: 'They kept the minds who chose the glass. I hear them sometimes, singing in it.', lux: 'We let them keep the ones who wanted to stay. It was a mercy. I keep checking that it was.', vask: 'Some stayed in the glass, by their own count. I let them have it.' },
      released: { marrow: 'Every colour left the glass at once. I have never seen a sky so full.', lux: 'All of them, out. No glass left. No one kept. I was not sure it was kind. It was right.', vask: 'Every mind released. A count of millions. I did not try to finish it.' },
    },
  },
];
