// The three fleets: every word their captains and crews say on their own
// decks (src/fleetHost.js before Tenretni comes, src/tenretni.js after).
// Nothing here is logic. The first name in each list commands the flagship,
// and the flagships are the only ships a pilot can board.

export const CAPTAINS = {
  rustia: { title: 'Shift-Captain', names: ['Orrin Vask', 'Dela Roon', 'Haim Kett'] },
  saturnia: { title: 'Cantor', names: ['Ilse Marrow', 'Teo Vandry', 'Suvi Aln'] },
  'wavemall prime': { title: 'Floor Manager', names: ['Brandi Lux', 'Chad Meridian', 'Tawny Voss'] },
};

export const VOICE = {
  rustia: {
    truce: ['We\'ve stopped shooting at each other. I buried the Last Seam a week ago and I\'m still angry. But all three fleets saw what came through, and what it did to Terra.', 'Nobody knows what happens next. If it goes after another world, come find me.'],
    // before Tenretni: the three worlds are at war with each other
    war: [
      'You picked a fine day to visit. That\'s Saturnia off the port bow and the mall fleet behind it, and all three of us are shooting.',
      'It started over ore prices and nobody remembers the rest. Rustia doesn\'t start wars. We finish shifts.',
      'Stay off the gun deck, freighter. Come back when one of us has won.',
    ],
    warCrew: ['Forty years of this. My father shot at the same ships.', 'Hold on to something. They are coming round again.'],
    hello: [
      'You\'re the pilot off that freighter. Wipe your boots. This deck was a smelter floor before it was a warship.',
      'A week ago Saturnia broke the Last Seam and killed two hundred and six of my people. My brother was one of them. Now I\'m being asked to fly beside the ship that did it.',
      'I\'ll do it. That thing drank two oceans. Rustia doesn\'t even have an ocean, and it\'s coming for us anyway.',
      'Three fleets, three peoples who don\'t much like each other. Nobody\'s ever got us all in one place.',
    ],
    ask: 'Open a channel to this ship?',
    yes: ['Done. One word from you and every furnace I\'ve got points wherever you say.', 'Get the other two. Then get close to it, and call.'],
    open: ['Channel\'s open. We\'re listening for you. Don\'t waste it.'],
    crew: ['Seam pressure is holding. Mostly.', 'My brother went down the Emberdeep and came up a gunner. Strange days.'],
  },
  saturnia: {
    truce: ['The war has stopped. Not ended. Stopped. We all watched Terra get taken apart, and it silenced every gun.', 'If that thing moves again, come to me. We\'ll need someone who doesn\'t belong to any of us.'],
    war: [
      'You\'re welcome here, though you\'ve caught us at our worst. We\'re at war with Rustia and Wavemall Prime, and they\'re at war with each other.',
      'It\'s an old quarrel. Each of us is sure the other two started it.',
      'We\'d stop if anything gave us a reason. Nothing has, in my lifetime. Go safely.',
    ],
    warCrew: ['We sing before every pass. It does not make it better.', 'I have never met one of the iron people. I have only shot at them.'],
    hello: [
      'You\'re welcome here. You\'ve come a long way through a lot of noise.',
      'It was my lance that broke the Last Seam. I gave the order, and Vask knows it. I\'m not asking him to forgive me. Only to stand beside me until this is over.',
      'We\'ve sung over every world that thing has taken. We\'re tired of that song.',
      'Our lances are true, but there aren\'t many of them. It would take all of us, at once, aimed at its heart.',
    ],
    ask: 'Ask for a channel to this ship?',
    yes: ['Granted. When you call, the halos will answer.', 'Go to the iron people, and to the bright ones. Then stand in front of it and call.'],
    open: ['We\'ll keep the channel open, and we\'ll keep you in our thoughts.'],
    crew: ['The rings ring true today.', 'I have never fired in anger. I am practising the anger.'],
  },
  'wavemall prime': {
    truce: ['Hi! The pricing dispute is on hold until further notice. Something ate a planet, and corporate doesn\'t have a policy for that.', 'If it starts moving, come back. We might need a neutral third party!'],
    war: [
      'Hi! Welcome aboard! Sorry about the noise. We\'re in a hostile pricing dispute with two competitors.',
      'It\'s been going on for three generations. Corporate calls it a promotion.',
      'We can\'t offer you a channel at this time. Please check back after the conflict!',
    ],
    warCrew: ['Incoming on deck nine. It is always deck nine.', 'I applied for the sales floor. They gave me a turret.'],
    hello: [
      'Hi! Welcome aboard the fleet. Are you finding everything okay?',
      'So that planet thing is technically a competitor now. Corporate has approved a response.',
      'We can\'t coordinate with the other fleets without a customer-side point of contact. That could be you!',
    ],
    ask: 'Sign up for a direct channel?',
    yes: ['Amazing. You\'re all signed up. Call us any time and the whole fleet shows up, no purchase necessary.', 'Get the other two on board and we\'ll see you at the event.'],
    open: ['Your channel is active! Is there anything else I can help you with today?'],
    crew: ['Clean up on deck nine. It is always deck nine.', 'These lights were for the sales floor. Now they are targeting. Same lights.'],
  },
};

// The war's one loss, heard by everyone on the open band about a minute into
// a new game (src/fleetHost.js). The truce is made over this ship.
export const WAR_LOSS = {
  from: 'EMBERWRIGHT — ALL RUSTIA SHIPS, OPEN BAND',
  lines: [
    'All ships, this is Vask. The Last Seam is gone. A Saturnian lance hit her amidships and she broke in two.',
    'Two hundred and six hands. My brother was her gunner.',
    'Mark the time. Mark who fired. I\'ll get an answer for every one of them, if it takes me the rest of my life.',
  ],
};
