// Season 1's shared words (GDD 5.7.9): the fixed events.
//
// The big events of the season happen whatever the pilot does (plans/
// season-1-arc.md, "How history works"). This file is what each one is called,
// what its forecast says before it happens, and what the captains say about
// how it went, afterwards, wherever the ship is.
//
// One row per event, in the order the season meets them. `chapter` is the
// chapter that plays it. A row with no `forecast` yet belongs to a chapter
// that has not been built; nothing reads it until then.
//
//   forecast   { from, lines, certain, open }   shown before the event, as a
//              transmission (src/cineTalk.js). `certain` is the line that says
//              what will happen whatever is done; `open` the line that says
//              what is still the pilot's.
//   remember   { '<how it went>': { marrow, lux, vask } }   one line each

import { SEASON_NAMES as N } from './season-names.js';

export const FIXED = [
  {
    id: 'flare', chapter: 2, label: 'THE FLARE',
    forecast: {
      from: 'FORECAST',
      speaker: { name: 'The light ship', species: 'her instruments', cityId: 'The Long Dusk' },
      lines: [
        'THE STAR IS A RED DWARF. STARS LIKE IT FLARE. THIS ONE IS ABOUT TO.',
        'THE FIELD OVER ITS FACE IS TWISTED TIGHT AND STILL WINDING. WHEN IT LETS GO, IT LETS GO AT THIS WORLD.',
        'THE LIGHT ARRIVES FIRST AND FALLS ON THE DAY SIDE. THE PARTICLES ARRIVE LATER AND GO WHERE THE WORLD\'S FIELD LEADS THEM: DOWN ONTO THE NIGHT SIDE, IN ONE BAND.',
      ],
      certain: 'CERTAIN: THE FLARE COMES TODAY. NOTHING ABOARD CAN STOP IT.',
      open: 'NOT CERTAIN: WHO IS STANDING UNDER THAT BAND WHEN IT DOES.',
    },
    remember: {
      rerouted: {
        marrow: 'They walked their young around the line and we walked beside them. I keep seeing how small the little ones were.',
        lux: 'I wanted to hand over the torches and leave. I\'m telling you so you know I know.',
        vask: 'Every small shape I counted going in, I counted coming out. That doesn\'t happen to me often.',
      },
      partial: {
        marrow: 'Some of them came through the gap we opened. I\'m trying to see those, not just the others.',
        lux: 'Some got out. I say it to myself like a price I talked down.',
        vask: 'I have two counts from that night. One going in, one coming out. They\'re not the same number.',
      },
      unheeded: {
        marrow: 'We knew, and we said so, and it wasn\'t enough. I keep seeing that.',
        lux: 'We warned them. I keep saying it. It doesn\'t help as much as I thought it would.',
        vask: 'I counted the small shapes at the edge. I haven\'t finished the other count.',
      },
      armed: {
        marrow: 'They were carrying their children out of harm\'s way. We saw it, and we gave the other side fire.',
        lux: 'It was the safe thing. I was sure of it. I\'d like to be sure of it again.',
        vask: 'I counted them before the flare. I haven\'t counted since. I know the number anyway.',
      },
    },
  },
  {
    id: 'contact', chapter: 3, label: 'NOT ALONE',
    forecast: {
      from: 'FORECAST',
      speaker: { name: 'The light ship', species: 'her instruments', cityId: 'Under the Ice' },
      lines: [
        'A PLANET WITH NO STAR. UNDER ITS ICE, AN OCEAN ITS OWN CORE KEEPS WARM.',
        'THERE IS A SIGNAL COMING UP THROUGH THE ICE, ON THE 21 CENTIMETRE BAND. IT REPEATS. IT IS MADE.',
        'IT CAN BE HEARD FROM ORBIT, BY ANY SHIP THAT LISTENS. THIS ONE DID. ANOTHER WILL.',
      ],
      certain: 'CERTAIN: WHOEVER IS CALLING WILL LEARN THEY ARE NOT ALONE.',
      open: 'NOT CERTAIN: WHO THEY LEARN IT FROM, AND WHAT THAT ONE WANTS.',
    },
    remember: {
      shown: {
        marrow: 'They named our sky. I have the recording. Some nights I play it with the lights down.',
        lux: 'I wanted to leave them alone. They looked up and they were fine. I\'m still working out what that says about me.',
        vask: 'One hole, eleven metres deep, open for good. It\'s the smallest thing we\'ve done, and I think the biggest.',
      },
      left: {
        marrow: 'They\'re still calling for the stranger who went home. I can hear it when it\'s quiet.',
        lux: 'They\'re happy. I hold on to that. Whoever finds them next, at least they had this long.',
        vask: 'Nothing in the archive. I check the empty entry anyway. It\'s still empty.',
      },
    },
  },
  {
    id: 'flood', chapter: 6, label: `THE ${N.hub.toUpperCase()} FLOODS`,
    forecast: {
      from: 'FORECAST',
      speaker: { name: 'The light ship', species: 'her instruments', cityId: 'Futures' },
      lines: [
        `THE ${N.rival.toUpperCase()} HAVE OPENED A MINE DEEPER THAN ANY NEUTRON STAR. IT MAKES ${N.currency.toUpperCase()}S FASTER THAN THE ${N.hub.toUpperCase()} CAN SPEND THEM.`,
        'MORE MONEY CHASING THE SAME GOODS. PRICES CLIMB. WHAT WAS SAVED BUYS HALF OF WHAT IT DID.',
        'NOTHING IS FIRED. NOBODY IS BOARDED. IT IS STILL THE FIRST MOVE OF A WAR.',
      ],
      certain: `CERTAIN: THE ${N.hub.toUpperCase()} FLOODS WITH CHEAP ${N.currency.toUpperCase()}S. PRICES THERE DOUBLE.`,
      open: 'NOT CERTAIN: WHETHER THE LIGHT SHIP GOES INTO WHAT FOLLOWS BOUND BY A FORECAST OF ITS OWN.',
    },
    remember: {
      bound: {
        marrow: 'We have a forecast now. I\'ve noticed I listen less. I\'m trying to stop that.',
        lux: 'I signed us onto a schedule. Some nights it\'s the only reason I sleep. Some nights it\'s the reason I don\'t.',
        vask: 'Everything we do is on a page somewhere that we\'re not allowed to read. I count anyway. My number might not match theirs.',
      },
      free: {
        marrow: 'Nobody knows what we\'ll do tomorrow. I hadn\'t realised that was something a ship could own.',
        lux: 'I wanted that forecast. You said no. I\'m frightened every day, and it\'s my own fear.',
        vask: 'Prices doubled and our savings halved, and we still said no to knowing. It was the more expensive choice. I\'d make it again.',
      },
    },
  },
  {
    id: 'defection', chapter: 9, label: 'THE ENVOY CROSSES',
    forecast: {
      from: 'FORECAST',
      speaker: { name: 'The light ship', species: 'her instruments', cityId: 'The free port' },
      lines: [
        `THE ${N.rival.toUpperCase()} ENVOY HAS FILED NO REPORT FOR SIX DAYS. THEIR ENVOYS FILE DAILY.`,
        'SHE HAS ASKED THE BAR THREE TIMES WHEN THE FREIGHTER IS DUE. SHE HAS NEVER HAD TO ASK ANYTHING.',
        'A PEOPLE WHO ARE NEVER SURPRISED DO NOT KEEP AN ENVOY WHO SURPRISES THEM.',
      ],
      certain: 'CERTAIN: SHE LEAVES THEM. SHE DOES NOT GO BACK.',
      open: 'NOT CERTAIN: WHY SHE DOES IT, AND WHETHER SHE TRUSTS YOU WHEN SHE HAS.',
    },
    remember: {
      trusts: {
        marrow: 'She sits out on the patio some nights, not knowing what\'s coming. I\'ve started doing it too.',
        lux: 'You asked her for nothing. I\'d have asked for everything. She\'s still here, so I guess you were right.',
        vask: 'She was offered to us as a source, and we turned that down. She\'s aboard as a person. That\'s harder to write on a manifest.',
      },
      wary: {
        marrow: 'She gave us everything she knew, and stayed. I watch her watching us, and I think she\'s still deciding why she stayed.',
        lux: 'We have what she knows about the engine. It was the sensible thing to do. She\'s very polite to me now.',
        vask: 'Forty pages on the engine, in her handwriting. Worth a great deal. I still haven\'t found the column for what it cost.',
      },
    },
  },
  {
    id: 'siege', chapter: 10, label: 'THE OUTER RING FALLS',
    forecast: {
      from: 'FORECAST',
      speaker: { name: 'The light ship', species: 'her instruments', cityId: `The ${N.hub}` },
      lines: [
        `A ${N.rival.toUpperCase()} FLEET IS INBOUND ON THE ${N.hub.toUpperCase()}. ITS COURSE WAS FILED A YEAR AGO, AS A NOTICE.`,
        'EVERY MOVE OF IT IS ALREADY FORECAST, AND SO IS EVERY MOVE OF THE DEFENCE.',
        'ONE SHIP IS ON NOBODY\'S FORECAST. THIS ONE.',
      ],
      certain: 'CERTAIN: THE SIEGE COMES TODAY, AND THE OUTER RING FALLS.',
      open: 'NOT CERTAIN: WHO FIGHTS BESIDE YOU, AND WHO IS STILL IN THE RING WHEN IT GOES.',
    },
    remember: {
      evacuated: {
        marrow: 'I watched the lifeboats leave the ring. I counted the lights. I don\'t usually count.',
        lux: 'I said run, and you let them run. It\'s the only order I\'ve ever been proud of.',
        vask: 'We gave up the ring to get them out. It cost the fleet. I\'ve never minded a cost less.',
      },
      held: {
        marrow: 'The line held, and the ring went dark with people still in it. I saw which sections. I still see them.',
        lux: 'I said get them out. I keep saying it. It was a long time ago now and I keep saying it.',
        vask: 'We kept the fleet. We lost the people in the ring. Both numbers are in the log, and neither is small.',
      },
    },
  },
  {
    id: 'refugees', chapter: 11, label: 'A HOME IS NEEDED',
    forecast: {
      from: 'FORECAST',
      speaker: { name: 'The light ship', species: 'her instruments', cityId: 'The Vault' },
      lines: [
        `THE OUTER RING OF THE ${N.hub.toUpperCase()} IS GONE. THE PEOPLE WHO LIVED ON IT ARE NOT.`,
        'FOUR THOUSAND, ON A PORT BUILT FOR THE NUMBER IT ALREADY HAD. THE AIR HOLDS. THE BERTHS DO NOT.',
        'THE PORT CANNOT PAY TO HOUSE THEM. THE ONE THING IN THIS SYSTEM WORTH THAT MUCH IS ABOARD THIS SHIP.',
      ],
      certain: 'CERTAIN: THEY WILL BE GIVEN SOMEWHERE TO LIVE.',
      open: 'NOT CERTAIN: WHERE, AND WHAT THE ARCHIVE LOSES TO PAY FOR IT.',
    },
    remember: {
      sold: {
        marrow: 'I went to the holodeck out of habit. The door was there. The world wasn\'t behind it.',
        lux: 'We sold a world and four thousand people have homes. I check the math in my head. It still comes out right. I still check.',
        vask: 'One world, struck from the manifest: sold. I\'ve never liked that word next to a place.',
      },
      recompiled: {
        marrow: 'There\'s a world in that sky that was a memory a month ago. People are being born on it. I think about that when it\'s quiet.',
        lux: 'We made a planet. Out of a recording. And gave it away. I don\'t know what we are anymore, and I think I like it.',
        vask: 'One world, struck from the manifest: made real. First time I\'ve crossed something out because it stopped being a copy.',
      },
      friend: {
        marrow: 'I listen to them at dinner. They laugh in the right places. I\'m still listening.',
        lux: 'They said my name the way they always used to. I cried. I still haven\'t decided what I was crying about.',
        vask: 'One more at the table than the horizon left us. I\'ve added the name to the roll. In pencil.',
      },
      rest: {
        marrow: 'We could have had them back, and we didn\'t. Their room still has the one light on. That\'s how I know it was right.',
        lux: 'I wanted them back so badly. You said no. They would have said no. I know. I know.',
        vask: 'The lower docks are three to a berth. The record is still just a record. Both are true, and I keep them on the same page.',
      },
    },
  },
  {
    id: 'merger', chapter: 13, label: 'THE MERGER',
    forecast: {
      from: 'FORECAST',
      speaker: { name: 'The light ship', species: 'her instruments', cityId: 'Season 1' },
      lines: [
        'TWO BLACK HOLES IN A CLOSING ORBIT. EVERY TURN IS SHORTER THAN THE LAST.',
        'AN ORBIT LIKE THAT ENDS ONE WAY. NOTHING ABOARD CAN SLOW IT.',
      ],
      certain: 'CERTAIN: THE BLACK HOLES MERGE.',
      open: `NOT CERTAIN: WHETHER THE ${N.rival.toUpperCase()} COME OUT OF IT BLIND, OR CURIOUS.`,
    },
    remember: {
      blind: {
        marrow: `The ${N.rival} can't see ahead anymore. I keep wondering what they're looking at instead.`,
        lux: 'They don\'t know what tomorrow brings now. Welcome, I guess. It\'s awful here. You get used to it.',
        vask: 'The war\'s over. I\'ve closed that count and opened another one, for what it cost them.',
      },
      curious: {
        marrow: `The ${N.rival} are curious now. It's the same thing the Tenretni caught. I think it's catching.`,
        lux: 'They stopped forecasting and started looking. I didn\'t know you could just stop.',
        vask: 'No forecast has been issued since. I check every morning. I hope I never have anything to report.',
      },
    },
  },
];

// What the holodeck's panel says of a world the archive has given up for good
// (chapter 11: sold, or made real; src/voyage.js `archiveGone`).
export const ARCHIVE_GONE_NOTE = 'GIVEN UP';
