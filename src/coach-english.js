// Use stable lesson IDs. Conditions, order and read progress stay in TUTOR.
const lessons = {
  read: [
    'Read the file before you judge',
    '“On your left is Nira. She reads the files to you and supports you in battle. She never carries out punishments. Taan, standing by the cauldron, is the only one who can take that shift right now. Remember, you have just two people.”',
    'Hover over or tap the 📜 above Nira to read what the soul before you did.'
  ],
  quiz: [
    'Challenge a contradiction to uncover the truth',
    'The interrogation panel below the scene shows four statements. Challenge the one that contradicts the file Nira just read. Get it right and the soul will reveal something missing from the file without costing you any power.',
    'You get two challenges per case. A wrong guess costs only one attempt. If you get stuck, try the powers at the top.'
  ],
  match: [
    'Match the station to the deed',
    'Every station handles different offenses. The Copper Cauldron takes only fraud and indulgence. Choosing the wrong station immediately lowers your justice score.',
    'Select Where in the hearing room and choose a station that fits the case. Check the Build tab or the table in the handbook for accepted offenses.'
  ],
  inten: [
    'Choose a fitting sentence',
    'Choose an intensity from 1 to 5 that matches the actual offense. Too little and the soul learns nothing. Any excess becomes karma on your own ledger.',
    'Select Intensity, then Issue warrant. Lord Yama will award zero to five stars immediately.'
  ],
  hp: [
    'How to keep your HP up',
    '“Three bad verdicts in a row and you’ll answer to me. Give a sentence two levels too harsh and I’ll send a fireball your way, even if you score well. Five hits and you’re done. Let your HP run out and I’ll come down there myself.” Restore HP with a medkit from your bag or rest at the Tea Pavilion. The merchant sells medkits.'
  ],
  karma: [
    'Your own karma ledger',
    '“See the skull ☠️ at the top? That karma is yours. Excessive punishment, the wrong station, hypnosis... Each adds a little. It never fades on its own.” At 100, Lord Yama intervenes. Lose and you go into the Copper Cauldron with your karma reduced to 70.',
    'Tap ☠️ at any time to see how your karma affects you.'
  ],
  order: [
    'Order affects income',
    'High Order brings more income per case and fuller files. Low Order cuts income, tires reapers faster and floods the queue. At zero, Lord Yama gives you three chances to recover. The fourth time, he comes down himself.',
    'Resolve cases promptly. Keep the queue at eight souls or fewer, using the jail if necessary. Defeat hungry ghosts quickly and protect the Registry from fire. Tap ⚖️ to check your Order tier.'
  ],
  build: [
    'New stations unlock new cases',
    'Only cases your stations can handle will arrive. With just the Copper Cauldron, expect fraud and indulgence. Events and case milestones unlock stations in Zone 1. Start with the Tea Pavilion, then build the Sword Forest and Heaven’s Gate as they unlock.',
    'Open Build or walk to an empty plot. ★ marks a recommended building. 🔒 shows the requirements you still need to meet.'
  ],
  hire: [
    'Hire another reaper',
    'Nira cannot carry out punishments. If Taan is busy, hire another reaper before issuing a new warrant.',
    'Hire help on the Reapers tab. Keep enough food on hand to feed them while they work.'
  ],
  pret: [
    'Hungry ghosts erode Order',
    'A hungry ghost drains Order every turn and can set buildings on fire, putting them out of action. Approach it and start a battle. Victory earns Karma coins, restores Order and gives you an item.',
    'Get close and tap ⚔️ below, press Space or click the ghost. You can only strike or cast fireballs in battle. You can also hire {guard} to hunt ghosts for you.'
  ],
  back: [
    'The consequences of a verdict',
    '“You let that soul off too lightly. They learned nothing, went back and did it again. Now they stand before you with a thicker file. Your verdict helped put more people in harm’s way.”',
    'Look for ↩️ in the queue. The interrogation panel shows the previous sentence.'
  ],
  stuck: [
    'When the right station is busy',
    'You can defer the case for free with the skip icon and hear the next soul. Or use the key icon to move the soul out of the queue and into jail. You start with space for six souls. Food costs 1.2 coins per soul each turn.',
    'The percentage beside Busy shows how much of a sentence has been served. The station opens up when the sentence ends.'
  ],
  trial: [
    'Open the interrogation room',
    'Tap 🔍 above the interrogation panel to open the full room. You can see both faces, review statements one by one and use items to force a confession or reveal the truth.',
    'The room and the panel share the same two challenges per case.'
  ],
  fight: [
    'Some souls will fight back',
    '“A soul weighed down by enough karma bows to no one. Seal the warrant and it will fight. You must defeat it yourself before anyone can take it to the station.”',
    'Choose a command each turn. Attack → Sword Slash is free. Power → 🔥 Fireball costs 8 MP and hits harder. Items restore HP or MP. Buy Holy Water or rest at the Tea Pavilion to replenish MP. If you lose, the soul returns to the queue and you lose 9 HP and 6 Order.'
  ],
  heaven: [
    'Some souls belong in Heaven',
    'The sorting office upstairs makes mistakes. Some souls sent here are truly good. Others are devas in disguise testing your judgment. Punish either and the karma falls squarely on you.',
    'Build Heaven’s Gate 🕊️ when it unlocks and send them through. If in doubt, use the mirror 🔮. A truly empty file means the soul never belonged in this queue.'
  ],
  zone: [
    'This branch can run itself',
    '“You’ve got Suvarnabhumi running on its own. I can stop checking on you every day. There are other branches down below in far worse shape. Off you go.”',
    'Cross the border on foot the first time you enter a new zone. After that, take Lung Chaew’s boat at the pier. Your belongings and crew travel with you. Build each zone’s stations from scratch.'
  ]
};

export function coachLesson(step, number, language) {
  const copy = language === 'en' && lessons[step.k];
  if (!copy) return step;
  const [title, text, hint] = copy;
  return { ...step, title: `Chapter ${number} · ${title}`, text, hint };
}

export function handbookBasics({guard, tower, relief}) {
  const cards = [
    ['Your team', 'Nira reads files and supports you in battle. Only Taan can carry out punishments at first. Hire more reapers when you need help.'],
    ['Movement', 'Click the ground or use WASD or the arrow keys. You cannot cross lava or the River of Souls on foot.'],
    ['Read both accounts', 'Hover over or tap 📜 above Nira to read the file and 💬 above the soul to hear their defense.'],
    ['Magic mirrors', `Each use consumes one charge. A deva victory restores one. Rank increases replenish charges, with a full refill from rank 5. ${tower} In the tower minigame, position and rotate the mirrors to keep the beam on the magic mirror. Each success restores one charge. Wait five turns between refills.`],
    ['Returning souls', lessons.back[1]],
    ['Your case file', 'At the end of the game, Nira leaves a file bearing your name on the desk. Read it to see the consequences of your mistakes.'],
    ['Stations and cases', lessons.build[1] + ' ' + lessons.build[2] + ' Check the Build tab for the offenses each station accepts.'],
    ['Rank and EXP', `Each verdict earns zero to five stars and EXP based on your score. Battle victories earn EXP too. Reach the threshold to advance. Five stars also reduce your karma by ${relief.star5}.`],
    ['Warnings', 'A score below 50 is a red verdict. Intensity affects the soul’s color and time served. If you run out of HP, Lord Yama sends you to the Copper Cauldron. You return with 1 HP. Buy medkits from the merchant or rest at the Tea Pavilion.'],
    ['Lower your karma', `Earn five stars, give Boon a lotus at Heaven’s Gate, or make a lotus offering at the Tea Pavilion through Build. An offering costs ${relief.lotusCost} coins and removes ${relief.lotusCut} karma. Win lotuses in battle or buy them from the merchant.`],
    ['Hungry ghosts', 'They appear every few cases, more often as your karma rises. They drain Order until defeated. ' + lessons.pret[2].replace('{guard}', guard)],
    ['Station minigames', 'Open a station room to play. Stoke the fire while the Copper Cauldron is occupied to cut remaining time by 20%. Wait 20 seconds to play again. Cooling the frozen hell or testing strength at the Toil Yard increases speed by 12% per level, up to five levels, followed by a cooldown.'],
    ['Inspect a character', 'Select a character or soul on the map and check the Info panel on the right. Closed cases reveal the full truth so you can review your verdict.'],
    ['Mixed evidence', 'Some files tell only one side of the story. Use your powers to uncover the rest before you rule.'],
    ['Feeding your crew', 'Buy supplies from the merchant and feed reapers through Manage Team. Defeat the Zone 1 border boss to unlock the canteen. Hire workers through Nira and assign cooks and servers at the canteen. Cooks prepare rice and buy supplies when stocks run low and you have enough coins. Servers feed the hungriest first or deliver to a chosen reaper. More servers speed up delivery. Manage Team also lets you use prepared meals, send reapers to eat or rest, check HP and hunger, form a battle party and assign duties.']
  ];
  return cards.map(([title, body], i) => `<li${i === 3 ? ' value="5"' : ''}><h3>${title}</h3><p>${body}</p></li>`).join('');
}
