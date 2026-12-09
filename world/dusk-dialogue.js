// The Long Dusk (world/dusk-system.js, world/dusk-ground.js; GDD 5.7.9):
// every word of Season 1's second chapter, and every name in it. Rename
// freely: the code reads these and spells none of them.
//
// A crew line is { by, text, other, solo } (world/sceneClock.js crewSay): said
// by its captain if they are aboard, by whoever is if not (in `other[id]`'s
// words where given), and with nobody left it is `solo`, which is what the
// pilot sees for himself. Timed lines are [seconds, line].

export const DUSK = {
  id: 'dusk',
  label: 'THE LONG DUSK',
  world: 'THE SILL',

  camp: {
    label: 'THE WALKING CAMP',
    approach: 'THE SILL — A PAD OF PACKED ASH ON THE TWILIGHT LINE HAS YOUR HELM',
    welcome: 'THE WALKING CAMP — ONE FACE OF THIS WORLD BURNS AND ONE FREEZES. THEY LIVE BETWEEN',
    dockLabel: 'AUTO-LANDING · THE WALKING CAMP',
    leaveHint: 'YOUR FREIGHTER IS ON THE PAD',
  },
  elder: { name: 'Pace-Keeper Oda Renn', species: 'Sillwalker', cityId: 'The Walking Camp' },
  walker: { species: 'Sillwalker', cityId: 'The Walking Camp' },

  // --- the screen ---
  hud: {
    flareSoon: 'FLARE   TODAY',
    flare: 'FLARE   ',
    heat: 'HEAT    ',
    cold: 'COLD    ',
    seen: 'WARM    ',
    turned: 'TURNED  ',
    held: 'HELD    ',
    // after the flare: what is left to do, so it cannot be missed
    talk: 'TALK TO RENN',
    done: 'DONE — BACK TO THE LIGHT SHIP',
  },
  keys: 'Q — CHANGE BAND · L — LAMP',
  skip: 'E — SKIP',
  shelterPrompt: 'E — GET UNDER THE SLEDGES',
  marks: { elder: 'RENN', edge: 'EDGE', shelter: 'SLEDGES' },

  // --- the ground, before anything is asked ---
  arrive: [
    [3, { by: 'vask', text: 'The star doesn\'t rise here and it doesn\'t set. It leans. About a degree each way.', other: { marrow: 'The star doesn\'t rise. It leans a little, and comes back.', lux: 'It just sits there on the edge. Leaning.' }, solo: 'THE STAR SITS ON THE HORIZON. IT LEANS A LITTLE, AND THE LIGHT MOVES.' }],
    [12, { by: 'marrow', text: 'So the dusk moves, and they move with it. A whole people who are never home and never lost.', other: { lux: 'The good ground moves, so they move. I couldn\'t live like that. Mostly I have.', vask: 'The strip they can live in keeps moving. They walk to stay in it. Every day of their lives.' }, solo: 'THE CAMP IS MOVING. THEY WALK TO STAY IN THE TWILIGHT.' }],
  ],
  // too far either way
  hot: { by: 'lux', text: 'That\'s far enough toward the star. It\'s cooking the ground.', other: { vask: 'Too far sunward. The suit\'s past its rating.', marrow: 'Come back. The light isn\'t kind out there.' }, solo: 'SUIT TEMPERATURE CLIMBING. TURN BACK FROM THE STAR.' },
  cold: { by: 'vask', text: 'The suit\'s losing heat faster than it can make it. Find something warm or come back.', other: { lux: 'It\'s so cold my lights have gone blue. Come back.', marrow: 'The dark is pulling the warmth out of you. Come back to the dusk.' }, solo: 'SUIT TEMPERATURE FALLING. FIND SOMETHING WARM, OR TURN BACK.' },
  vent: 'WARM GROUND. THE SUIT IS RECOVERING.',

  // --- Renn asks ---
  ask: [
    'You came down out of the leaning star. Nobody does that. Walk with me; the camp does not stop.',
    'We keep pace with the dusk. Sunward the ground burns. Nightward it kills slower.',
    'Something comes out of the night at our edge. Tall. It takes our pickets\' fires and scatters the line. Three walkers have not come back.',
    'You have a ship. Ships have weapons. Give us something that burns hotter than a fire.',
    'Go and look at the edge first, if you want. Then tell me yes.',
  ],
  askAgain: ['The edge is nightward of the camp. Follow the picket fires. Then come and tell me yes.'],
  askCrew: { by: 'lux', text: 'We\'ve got cutting torches in the hold. We could just hand them over and leave. I\'m only saying it\'s possible.', other: { vask: 'There are six cutting torches in the hold. That\'s the count. What they\'re for is your call.', marrow: 'She\'s afraid, and she\'s telling the truth about what she\'s seen. Those aren\'t the same thing.' }, solo: null },

  // --- the edge ---
  edge: [
    [1.5, { by: null, text: 'THE EDGE OF THE DUSK. THE PICKET FIRES END HERE.' }],
    [6, { by: 'lux', text: 'There. Something moved. Something tall moved, and I didn\'t like it.', other: { vask: 'Movement, nightward. Tall. More than one.', marrow: 'There. Past the last fire. They\'re standing just outside it.' }, solo: 'SOMETHING TALL MOVES JUST PAST THE LAST FIRE.' }],
    [12, { by: 'vask', text: 'They come up to the fire and stop. Then back off. Then up to the fire again. That\'s not how anything hunts.', other: { marrow: 'They keep coming up to the light and turning away. Like it\'s a wall.', lux: 'They\'re not rushing us. Why aren\'t they rushing us?' }, solo: 'THEY COME UP TO THE FIRELIGHT, STOP, AND TURN BACK. AGAIN AND AGAIN.' }],
    [18, { by: 'marrow', text: 'We can\'t see them. So use the lamp. It sees what an eye can\'t.', other: { vask: 'Eyes are no good out there. The lamp has a band for warm things.', lux: 'The lamp. Please. I want to know what I\'m looking at.' }, solo: 'TOO DARK TO SEE THEM. THE LAMP HAS OTHER BANDS.' }],
  ],
  lampHint: 'Q — CHANGE BAND. INFRARED SHOWS WHAT IS WARM.',
  sawOne: 'WARM, AND TALL. HOLD THE LAMP ON THE OTHERS.',
  sawAll: { by: 'vask', text: 'Three groups. In each one, big shapes on the outside and small ones in the middle. Nine small ones.', other: { marrow: 'Every group has small ones at its centre. They\'re being walked somewhere.', lux: 'There are little ones. In the middle. Oh, I don\'t like where this is going.' }, solo: 'THREE GROUPS. THE BIG SHAPES WALK ON THE OUTSIDE. SMALL ONES IN THE MIDDLE.' },
  skyHint: 'WHAT ARE THEY WALKING AWAY FROM? TRY H-ALPHA ON THE NIGHT SKY.',

  // --- what the lamp shows ---
  seen: [
    [1.5, { by: null, text: 'HYDROGEN, GLOWING, IN A LINE ACROSS THE NIGHT SKY. FAINT. IT IS ALREADY STARTING.' }],
    [7, { by: 'marrow', text: 'That line is where the flare comes down. And every one of them is walking away from it.', other: { vask: 'That\'s the band from the forecast. All three groups are heading out from under it.', lux: 'That\'s the band from the forecast. They\'re getting out from under it.' }, solo: 'THE LINE IS WHERE THE FLARE WILL COME DOWN. ALL THREE GROUPS ARE WALKING AWAY FROM IT.' }],
    [13, { by: 'vask', text: 'The only way around it is along this edge. Past the pickets. Past the fires.', other: { marrow: 'And their way out runs along this edge. Right through the firelight.', lux: 'And the way out is right here. Right where the fires are.' }, solo: 'THEIR ONLY WAY ROUND IT RUNS ALONG THIS EDGE, THROUGH THE PICKET FIRES.' }],
    [19, { by: 'lux', text: 'They\'re not hunting. They\'re leaving. With their children. And we\'re standing in the doorway.', other: { marrow: 'They\'re not hunters tonight. They\'re parents.', vask: 'It\'s not a hunt. It\'s an evacuation. And the pickets are in the road.' }, solo: 'THEY ARE NOT HUNTING. THEY ARE EVACUATING THEIR YOUNG, AND THE CAMP IS IN THE WAY.' }],
  ],

  // --- the decision ---
  decide: {
    lines: [
      'You have looked. Good. Then you know how many there are.',
      'The star is about to throw something at us. My people will be under the sledges, under the water skins. We have done it before.',
      'What we have not done before is hold the edge while it happens. So. Your torches.',
    ],
    prompt: 'RENN IS WAITING',
    arm: 'ARM THEM — GIVE THE CUTTING TORCHES',
    warn: 'WARN BOTH SIDES — OPEN THE EDGE, TURN THE HERDS THROUGH IT',
  },
  armed: {
    lines: [
      'Six. Hotter than anything we have lit. Thank you.',
      'Stand the line with us. When they come at the fire, put your own light on them. They turn from light.',
    ],
    crew: { by: 'marrow', text: 'Pilot. We saw what they\'re carrying.', other: { vask: 'For the log: we knew what was in the middle of those groups.', lux: 'It\'s the safe thing. It is. Isn\'t it?' }, solo: null },
    hint: 'HOLD THE LINE. BLUE-GREEN ON ANYTHING THAT COMES AT THE FIRES.',
  },
  warned: {
    lines: [
      'Evacuating. With young. You saw this with your lamp.',
      '...We walk our own children out of the sun\'s way every day of our lives. I should have known the shape of it.',
      'I will pull the pickets and put the fires out. The edge is open. But they will not come through for me.',
      'They turn from light. Get behind them and put yours on their backs.',
    ],
    crew: { by: 'vask', text: 'Three groups, one lamp and a clock. I\'ll keep the clock.', other: { lux: 'Out there. In the dark. With those. Fine. I\'m coming. I\'m not happy about it.', marrow: 'They won\'t understand us. They\'ll understand a door.' }, solo: null },
    hint: 'GET BEHIND EACH GROUP. BLUE-GREEN ON THEIR BACKS TURNS THEM TO THE EDGE.',
  },
  // out among them
  front: 'FROM THE FRONT THE BEAM ONLY DRIVES THEM BACK. GET BEHIND THEM.',
  turnedOne: 'THEY HAVE TURNED. THEY ARE MAKING FOR THE EDGE.',
  drove: 'THEY HAVE TURNED BACK INTO THE DARK.',
  broke: 'ONE GROUP IS THROUGH THE LINE. THE SMALL ONES ARE WITH IT.',
  minute: { by: 'vask', text: 'One minute. Wherever you are, start heading back.', other: { lux: 'One minute! Sledges! Now!', marrow: 'The line in the sky is getting brighter. Come back.' }, solo: 'ONE MINUTE. GET BACK TO THE SLEDGES.' },
  allDone: 'THAT IS ALL OF THEM. BACK TO THE SLEDGES.',

  // --- the flare (the fixed event) ---
  flare: {
    open: [
      [1.5, { by: null, text: 'THE FLARE.' }],
      [7, { by: 'vask', text: 'Light first. It\'s half a minute old when it lands. The day side takes it.', other: { marrow: 'The light comes first. The whole day side at once.', lux: 'That\'s just the light? That\'s just the light?' }, solo: 'THE LIGHT ARRIVES FIRST, AND FALLS ON THE DAY SIDE.' }],
      [16, { by: null, text: 'THEN THE PARTICLES, DOWN THE FIELD, ONTO THE NIGHT.' }],
    ],
    rerouted: [
      [23, { by: 'marrow', text: 'It\'s coming down where they were. Only where they were.', other: { vask: 'The band is empty. I\'ve counted twice.', lux: 'Nobody\'s under it. Tell me nobody\'s under it.' }, solo: 'THE BAND COMES DOWN ON EMPTY GROUND.' }],
      [31, { by: 'vask', text: 'Small shapes out past the edge, in the lee. All of them moving.', other: { marrow: 'There, in the lee. The little ones. They\'re moving.', lux: 'They\'re out. Look. They all got out.' }, solo: 'IN THE LEE BEYOND THE EDGE, THE SMALL SHAPES ARE MOVING.' }],
    ],
    partial: [
      [23, { by: 'marrow', text: 'Some of them are still under it.', other: { vask: 'Not all of them got clear of the band.', lux: 'There are still some in there. There are still some in there.' }, solo: 'NOT EVERY GROUP IS CLEAR OF THE BAND.' }],
      [31, { by: 'vask', text: 'I can see the ones in the lee. I\'ll count the rest when it stops.', other: { marrow: 'Some made it to the lee. Hold on to that.', lux: 'Some got out. Some got out.' }, solo: 'SOME ARE IN THE LEE. SOME ARE NOT.' }],
    ],
    unheeded: [
      [23, { by: 'marrow', text: 'They\'re all still under it.', other: { vask: 'Not one group got clear of the band.', lux: 'We told them. We told them.' }, solo: 'NO GROUP IS CLEAR OF THE BAND.' }],
      [31, { by: null, text: 'THE EDGE WAS OPEN. NOTHING CAME THROUGH IT.' }],
    ],
    armed: [
      [23, { by: 'marrow', text: 'It\'s coming down on them. We sent them back into it.', other: { vask: 'The band is right on top of the groups we turned back.', lux: 'Don\'t look. I\'m not looking.' }, solo: 'THE BAND COMES DOWN ON THE GROUPS THAT WERE TURNED BACK.' }],
      [31, { by: 'vask', text: 'The line held. Nobody in the camp is hurt.', other: { marrow: 'The camp\'s safe. That\'s true too.', lux: 'Everyone here is fine. Everyone here is fine.' }, solo: 'THE LINE HELD. NOBODY IN THE CAMP IS HURT.' }],
    ],
    close: [38, { by: null, text: 'IT PASSES. IT WAS ALWAYS GOING TO.' }],
  },

  // --- afterwards ---
  done: {
    rerouted: [
      'They went past our fires close enough to touch, and touched nothing.',
      'There is an old word for the tall ones. I had only ever heard it used to frighten children. It means the ones who walk the other way.',
      'We will leave the edge open when the star leans. Go well, sky-walker.',
    ],
    partial: [
      'Some came through. I watched them pass. Not all.',
      'We will leave the edge open when the star leans. It is not much. It is what there is.',
      'Go well, sky-walker.',
    ],
    unheeded: [
      'The edge was open and they would not come through it.',
      'I pulled my pickets for nothing. I would pull them again.',
      'Go well, sky-walker.',
    ],
    armed: [
      'The line held. Not one walker lost. I asked you for that and you gave it.',
      'It is very quiet at the edge now.',
      'Go well, sky-walker.',
    ],
    again: ['The camp does not stop. Go well.'],
  },

  // --- dying, and where it puts the pilot ---
  death: {
    heat: 'TOO FAR INTO THE DAY. BACK TO THE DUSK.',
    cold: 'TOO LONG IN THE NIGHT. BACK TO THE DUSK.',
    trampled: 'THEY WENT THROUGH THE LINE WHERE YOU STOOD. RENN IS STILL WAITING FOR AN ANSWER.',
    flare: 'CAUGHT IN THE OPEN WHEN IT CAME DOWN. RENN IS STILL WAITING FOR AN ANSWER.',
    night: 'THE NIGHT TOOK YOU BEFORE THE FLARE COULD. RENN IS STILL WAITING FOR AN ANSWER.',
    left: 'THE CAMP WAS LEFT BEFORE THE FLARE. RENN IS STILL WAITING FOR AN ANSWER.',
  },

  // --- the captains on the ground (E), by where the chapter is ---
  ground: {
    marrow: {
      early: ['A people who are never in the same place twice and never lost. I\'d like to learn how that\'s done.'],
      edge: ['Everyone here is afraid of the dark side. I\'ve noticed nobody here has actually looked at it.'],
      after: ['The star is leaning back the other way. They\'ve already started walking.'],
    },
    lux: {
      early: ['One side burns you and the other freezes you, and they live in the gap. I respect it. I hate it.'],
      edge: ['I know what I think is out there. I\'d really like to be wrong.'],
      after: ['Can we go? I\'m glad we came. Can we go?'],
    },
    vask: {
      early: ['Forty sledges, every one hauled by hand. Nobody rides who can walk.'],
      edge: ['Three walkers lost, she said. Nobody\'s said how. I want that explained.'],
      after: ['They count their days by how the star leans. It\'s a good clock. It just has one hand.'],
    },
  },
  // --- back aboard: the debrief on the bridge, the first time after Renn's goodbye ---
  // Plain on purpose: what happened, what the choice did, and how they feel
  // about it. One set per way the flare went. [captain id, line]; a line whose
  // captain is gone is said by whoever is left, and with nobody left it is
  // shown as the pilot's own thought.
  debrief: {
    title: 'CHAPTER 2 — THE LONG DUSK',
    open: ['vask', 'Before we go anywhere, let\'s go over what happened down there.'],
    rerouted: [
      ['marrow', 'The tall ones were never attacking the camp. They were parents, walking their young out from under the flare.'],
      ['vask', 'Their only way out ran past Renn\'s fires. You got the fires put out and turned all three groups through. All nine young got out.'],
      ['lux', 'And the camp didn\'t lose anyone. Nobody on either side. I didn\'t think that was possible.'],
      ['marrow', 'Renn knows what they are now. Her people will leave the edge open whenever the star leans.'],
    ],
    partial: [
      ['marrow', 'The tall ones were never attacking the camp. They were parents, walking their young out from under the flare.'],
      ['vask', 'You opened the edge and turned some of the groups through. Not all of them. Some of the young were still under it when it came down.'],
      ['lux', 'We got some of them out. I keep telling myself that. It\'s true, and it isn\'t enough.'],
      ['marrow', 'Renn\'s people will leave the edge open from now on. We changed that much for good.'],
    ],
    unheeded: [
      ['marrow', 'The tall ones were never attacking the camp. They were parents, walking their young out from under the flare.'],
      ['vask', 'You opened the edge, but none of the groups got turned in time. They were all still under it when it came down.'],
      ['lux', 'We did the right thing and it didn\'t work. I hate that both of those are true.'],
      ['marrow', 'Renn says she\'d pull her pickets again. So would I.'],
    ],
    armed: [
      ['vask', 'You gave Renn the cutting torches. The line held, and nobody in the camp got hurt.'],
      ['marrow', 'But the tall ones weren\'t attacking. They were walking their young out from under the flare, and we turned them back into it.'],
      ['lux', 'Everyone in the camp is safe. I keep saying it because it\'s the part I can say.'],
      ['vask', 'It was a real choice and it\'s made. The log has both halves of it.'],
    ],
    close: ['lux', 'Can we go somewhere now? Somewhere new?'],
    complete: 'COMPLETE',
    // what the card says underneath: where the story goes from here
    nextCourse: 'SET A NEW COURSE FROM THE CHART AT THE HELM.',
    nextNone: 'NOTHING NEW IS CHARTED YET. THE NEXT CHAPTER IS STILL BEING WRITTEN.',
  },

  // ...and on the light ship's bridge, while it is here and before the flare
  talk: {
    marrow: ['One face always burning, one always frozen, and a people in between. I want to see who lives in the dark.'],
    lux: ['A star that flares. A world with one safe strip. Somebody down there has learned to run on a schedule.'],
    vask: ['It\'s tidally locked. It turns once for every orbit, so the star never moves. Almost never.'],
  },
};
