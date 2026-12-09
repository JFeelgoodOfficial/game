// Aboard the light ship, between chapters (GDD 5.7.8): everything said on the
// home base that is not part of a chapter's story. Data only.
//
// The three captains are the same people they were (world/chapter-dialogue.js):
// Marrow sees, Lux fears, Vask counts. What they say here is small talk about
// the ship and the trip in hand; a chapter that wants them to say something
// about itself gives its own lines (src/systems.js `talk`).

import { SEASON_NAMES as N } from './season-names.js';

const FIRST = N.envoy.split(' ')[0];

export const BASE = {
  // toasts and prompts
  aboard: 'THE LIGHT SHIP — YOUR FREIGHTER IS IN THE BAY',
  bayApproach: 'THE LIGHT SHIP — THE BAY HAS YOUR HELM',
  bayWelcome: 'THE LIGHT SHIP — BAY DECK. WELCOME BACK',
  bayDebrief: 'WELCOME BACK — THE CAPTAINS ARE WAITING ON THE BRIDGE. TAKE THE LIFT UP',
  bayLabel: 'AUTO-LANDING · THE BAY',
  bayLeave: 'YOUR FREIGHTER IS ON THE PAD, BEHIND YOU',
  toBridge: 'E — LIFT TO THE BRIDGE',
  toArchive: 'E — LIFT TO THE ARCHIVE',
  toBay: 'E — LIFT DOWN TO THE BAY',
  bridgeAft: 'E — AFT TO THE ARCHIVE',
  archiveFore: 'E — FORWARD TO THE BRIDGE',
  holodeck: 'E — THE HOLODECK',
  roster: 'E — WHO COMES ALONG',
  chart: 'E — THE CHART',
  sit: 'E — SIT AT THE HELM',
  seated: 'E — THE CHART · MOVE — STAND UP',
  // the holodeck's panel
  holoTitle: 'THE ARCHIVE',
  holoSub: 'EVERY WORLD IT KEEPS · G ENDS A PROGRAM',
  holoLocked: 'A RECORD NOT YET OPENED',
  // the roster
  rosterTitle: 'THE TRIP',
  rosterSub: 'WHO RIDES IN THE FREIGHTER · PICK TO CHANGE',
  rosterFoot: 'NUMBER — CHANGE · X — CLOSE',
  rosterAlong: 'COMING ALONG',
  rosterStay: 'STAYING ABOARD',
  rosterNone: 'NOBODY IS LEFT TO ASK',
  // the chart
  chartSpeaker: { name: 'The chart', species: 'the light ship', cityId: 'The bridge' },
  chartHere: 'THE SHIP IS HERE: {here}.',
  chartPrompt: 'SET A COURSE?',
  chartStay: 'STAY HERE',
  chartNowhere: 'NOTHING ELSE IS CHARTED YET.',
  chartNeedShuttle: 'THE FREIGHTER IS NOT IN THE BAY. THE SHIP WILL NOT LEAVE WITHOUT IT.',
  travelSay: 'COURSE SET — {to}',
  // a place of the megaworld's, as a holodeck program: whoever is spoken to there
  programGreet: { speaker: { name: 'A record', species: 'the archive', cityId: 'The City of Light' }, lines: ['THIS IS THE CITY AS THE ARCHIVE KEPT IT.', 'NOBODY IN IT CAN SEE YOU. G ENDS THE PROGRAM.'] },
  guestPrompt: 'E — TALK',
  toDeck: 'E — CREW DECK',
  arriveSay: '{to}',
};

// The crew deck (world/basedeck.js): quarters, the dining lounge, the medical
// bay. Plain on purpose: nothing here is part of a story.
export const DECK = {
  where: 'The crew deck',
  toBridge: 'E — BACK TO THE BRIDGE',
  platePilot: 'PILOT',
  plateBridge: 'BRIDGE',
  plateLounge: 'DINING',
  plateMed: 'MEDICAL',
  plateGuest: 'GUEST',
  rest: 'E — REST',
  restSay: 'YOU SLEEP FOR A WHILE. THE SHIP KEEPS GOING.',
  eat: 'E — SIT DOWN TO EAT',
  eatWith: 'YOU EAT WITH {who}.',
  eatAlone: 'YOU EAT ALONE, BY THE WINDOW.',
  // said across the table, while eating with them: two of these, from whoever is there
  dinner: {
    marrow: [
      'Every place we stop, I save one thing to tell you at dinner. Today it\'s the light. I\'ll tell you later.',
      'This beats the quiet of the archive. I like hearing forks.',
      'You look tired. The good kind, I think.',
    ],
    lux: [
      'Don\'t tell Vask, but I like it when the ship\'s quiet and we\'re all in one room.',
      'I made dessert. Don\'t ask what\'s in it. It\'s fine. It\'s mostly fine.',
      'After that last one I didn\'t think I\'d ever be hungry again. I\'m starving.',
    ],
    vask: [
      'I\'ve counted every meal since we left the hole. I\'m not telling you the number. It\'s a good number.',
      'Pass the salt. No. The other salt.',
      'Eat. Whatever\'s next, it\'ll go better on a full stomach.',
    ],
  },
  scan: 'E — CHECK-UP',
  scanSay: 'CHECK-UP DONE. NO INJURIES. YOU ARE FIT TO FLY.',
  look: 'E — LOOK AROUND',
  // a captain's quarters, looked round with them out of it
  room: {
    marrow: ["Marrow's quarters. A stand of tuning bells by the window.", 'They ring by themselves when the ship turns. Marrow says that is the point.'],
    lux: ["Lux's quarters. Plants on every surface, and more lamps than anyone needs.", 'Lux does not like the dark. This room never has any.'],
    vask: ["Vask's quarters. A piece of ore from Rustia on a stand, still warm.", 'Scratched into the desk: a tally mark for every trip the ship has made.'],
  },
  // the guest quarters: empty, or hers while she is aboard
  guestRoom: ['The guest quarters. The bed is made and nobody has slept in it.', 'Whoever comes aboard next gets the window.'],
  guestHers: [`${FIRST}'s coat is on the stand. The bed is made very neatly, and she has not slept in it much.`, 'She has turned the chair to face the window. Nobody forecast that view for her.'],
  // what the pilot keeps of her, by the window in the pilot's quarters
  keepPrompt: `E — ${FIRST.toUpperCase()}`,
  keepName: N.envoy,
  keepGone: [`A small figure of ${FIRST}, in her long coat, and the glass from the bar. She ordered that drink for you before you had said a word.`, 'She went her own way. It was not on anyone\'s page.'],
  keepLost: [`A small figure of ${FIRST}, in her long coat, and the glass from the bar. She ordered that drink for you before you had said a word.`, 'She chose where to be, at the end. Somebody keeps a light on beside her.'],
  // ...and kept for one who is not coming back
  lostRoom: ['{NAME} is not coming back. The room is kept as they left it.', 'Someone leaves a small light on in here.'],
};

// What each captain has to say on the bridge, by where the ship is. `any` is
// said anywhere; a system's own `talk` (src/systems.js) is said first there.
export const CREW_TALK = {
  marrow: {
    any: [
      'The archive is quieter when we\'re moving. It\'s as if it\'s listening.',
      'Every place we stop, something looks back at us. I\'d rather know that than not.',
    ],
    trip: ['I\'ll come. You see more through a small window than a big one.'],
    stay: ['I\'ll keep the bridge. Someone should watch the ship while you\'re watching the world.'],
    ride: ['Fly gently. I\'m looking out your windows, not at your instruments.'],
  },
  lux: {
    any: [
      'I\'ve walked this ship end to end. No tills, no doors that lock, no closing time. It\'s unnerving.',
      'Just tell me where we\'re going before we get there. That\'s all I ask. That\'s all I ever ask.',
    ],
    trip: ['Fine. Yes. I\'m coming. Somebody on this crew should be scared on purpose.'],
    stay: ['I\'ll stay with the ship, thanks. The ship has walls.'],
    ride: ['Is this thing supposed to creak? Because it creaks. I\'m just reporting it.'],
  },
  vask: {
    any: [
      'One ship, one freighter, one bay. I keep the list short so I can keep it right.',
      'A million years of archive and nobody ever wrote a manifest. I\'ve started one.',
    ],
    trip: ['I\'ll ride along. Somebody should log what you bring back.'],
    stay: ['I\'ll hold the bay. Call your approach and I\'ll have the deck clear.'],
    ride: ['Fuel, air, hull. All three look good. Carry on.'],
  },
};
