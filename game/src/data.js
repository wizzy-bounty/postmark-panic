// POSTMARK PANIC — card, foe, relic and event tables.
// A card's fx is a plain descriptor the combat engine interprets:
// dmg/hits/aoe, block, draw, energy, stamp (vulnerable), tangle (weak),
// muscle (strength), mend (heal), gold, exhaust, fragile, express, retain.
export const CARDS = {
  // starter deck
  stamp:    { name: 'First-Class Stamp', cost: 1, type: 'Attack', rarity: 'starter', icon: '✉', fx: { dmg: 6 }, text: 'Deal 6.' },
  parcel:   { name: 'Heavy Parcel', cost: 2, type: 'Attack', rarity: 'starter', icon: '▣', fx: { dmg: 11 }, text: 'Deal 11.' },
  satchel:  { name: 'Canvas Satchel', cost: 1, type: 'Skill', rarity: 'starter', icon: '◧', fx: { block: 7 }, text: 'Gain 7 Block.' },
  sort:     { name: 'Quick Sort', cost: 0, type: 'Skill', rarity: 'starter', icon: '≋', fx: { draw: 2, exhaust: true }, text: 'Draw 2. Exhaust.' },
  // common
  express:  { name: 'Express Letter', cost: 1, type: 'Attack', rarity: 'common', icon: '➤', fx: { dmg: 5, express: true }, text: 'Deal 5. EXPRESS: +2 damage for each turn held in hand.' },
  twine:    { name: 'Ball of Twine', cost: 1, type: 'Skill', rarity: 'common', icon: '◎', fx: { block: 5, tangle: 2 }, text: 'Gain 5 Block. Apply 2 Tangled.' },
  postmark: { name: 'Rubber Postmark', cost: 1, type: 'Skill', rarity: 'common', icon: '⬢', fx: { stamp: 2, dmg: 3 }, text: 'Deal 3. Apply 2 Stamped.' },
  bicycle:  { name: 'Bicycle Bell', cost: 0, type: 'Skill', rarity: 'common', icon: '♪', fx: { block: 4 }, text: 'Gain 4 Block.' },
  double:   { name: 'Double Delivery', cost: 1, type: 'Attack', rarity: 'common', icon: '✉✉', fx: { dmg: 4, hits: 2 }, text: 'Deal 4 twice.' },
  fragile:  { name: 'Fragile: Glassware', cost: 1, type: 'Attack', rarity: 'common', icon: '◇', fx: { dmg: 14, fragile: true }, text: 'Deal 14. FRAGILE: breaks (Exhaust) if discarded unplayed.' },
  route:    { name: 'Shortcut Alley', cost: 1, type: 'Skill', rarity: 'common', icon: '↗', fx: { draw: 2, block: 3 }, text: 'Draw 2. Gain 3 Block.' },
  coffee:   { name: 'Thermos Coffee', cost: 0, type: 'Skill', rarity: 'common', icon: '☕', fx: { energy: 1, exhaust: true }, text: 'Gain 1 Energy. Exhaust.' },
  crate:    { name: 'Wooden Crate', cost: 2, type: 'Skill', rarity: 'common', icon: '▦', fx: { block: 14 }, text: 'Gain 14 Block.' },
  dogtreat: { name: 'Dog Treat', cost: 1, type: 'Skill', rarity: 'common', icon: '♥', fx: { mend: 5, exhaust: true }, text: 'Heal 5. Exhaust.' },
  // uncommon
  airmail:  { name: 'Airmail Barrage', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '✈', fx: { dmg: 7, aoe: true }, text: 'Deal 7 to ALL foes.' },
  registered:{ name: 'Registered Mail', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '⚑', fx: { dmg: 9, stamp: 2 }, text: 'Deal 9. Apply 2 Stamped.' },
  waxseal:  { name: 'Wax Seal', cost: 1, type: 'Power', rarity: 'uncommon', icon: '●', fx: { muscle: 2 }, text: 'Gain 2 Muscle (Strength).' },
  nightshift:{ name: 'Night Shift', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '☾', fx: { draw: 3, exhaust: true }, text: 'Draw 3. Exhaust.' },
  sortinghat:{ name: 'Sorting Machine', cost: 2, type: 'Power', rarity: 'uncommon', icon: '⚙', fx: { sortPower: 1 }, text: 'At the start of your turn, draw 1 extra card.' },
  bubblewrap:{ name: 'Bubble Wrap', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '◍', fx: { block: 8, retain: true }, text: 'Gain 8 Block. RETAIN.' },
  cod:      { name: 'Cash on Delivery', cost: 1, type: 'Attack', rarity: 'uncommon', icon: '$', fx: { dmg: 8, gold: 12 }, text: 'Deal 8. Gain 12 gold.' },
  telegram: { name: 'Urgent Telegram', cost: 0, type: 'Attack', rarity: 'uncommon', icon: '⚡', fx: { dmg: 5, express: true }, text: 'Deal 5. EXPRESS: +2 per turn held.' },
  mailbag:  { name: 'Overstuffed Mailbag', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '▤', fx: { dmg: 6, hits: 3 }, text: 'Deal 6 three times.' },
  redtape:  { name: 'Red Tape', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '✂', fx: { tangle: 3, stamp: 1 }, text: 'Apply 3 Tangled and 1 Stamped.' },
  insurance:{ name: 'Postal Insurance', cost: 1, type: 'Power', rarity: 'uncommon', icon: '⛨', fx: { plated: 3 }, text: 'Gain 3 Plated Armor (Block each turn).' },
  // rare
  overnight:{ name: 'Overnight Express', cost: 3, type: 'Attack', rarity: 'rare', icon: '➤➤', fx: { dmg: 16, express: true, draw: 1 }, text: 'Deal 16. EXPRESS: +3 per turn held. Draw 1.' },
  postmaster:{ name: 'Postmaster’s Wrath', cost: 2, type: 'Attack', rarity: 'rare', icon: '✦', fx: { dmg: 10, aoe: true, stamp: 1 }, text: 'Deal 10 to ALL. Apply 1 Stamped to ALL.' },
  goldenstamp:{ name: 'Golden Stamp', cost: 1, type: 'Power', rarity: 'rare', icon: '★', fx: { muscle: 3, energy: 1 }, text: 'Gain 3 Muscle and 1 Energy.' },
  deadletter:{ name: 'Dead Letter Office', cost: 2, type: 'Skill', rarity: 'rare', icon: '☠', fx: { draw: 4, energy: 1, exhaust: true }, text: 'Draw 4. Gain 1 Energy. Exhaust.' },
  fortress: { name: 'Sorting Fortress', cost: 3, type: 'Skill', rarity: 'rare', icon: '♜', fx: { block: 22, plated: 2 }, text: 'Gain 22 Block and 2 Plated Armor.' },
  avalanche:{ name: 'Parcel Avalanche', cost: 3, type: 'Attack', rarity: 'rare', icon: '▣▣', fx: { dmg: 9, hits: 4 }, text: 'Deal 9 four times.' },
  // curse-ish status
  junkmail: { name: 'Junk Mail', cost: 1, type: 'Status', rarity: 'status', icon: '✕', fx: { exhaust: true }, text: 'Unplayable clutter. Exhausts if drawn twice.' },
};
export const STARTER_DECK = ['stamp','stamp','stamp','stamp','stamp','parcel','satchel','satchel','satchel','satchel','sort'];
export const REWARD_POOL = Object.keys(CARDS).filter(id => ['common','uncommon','rare'].includes(CARDS[id].rarity));

// Foes: hp range, move cycle. Move kinds: hit (dmg x hits), guard (block), buff (muscle),
// debuff (tangle/stamp the courier), junk (shuffle Junk Mail into draw), charge (big hit next).
export const FOES = {
  parcel:   { name: 'Grumpy Parcel', icon: '▣', hue: '#b5722f', hp: [34, 40], moves: [ { k: 'hit', d: 7 }, { k: 'guard', b: 8 }, { k: 'hit', d: 9 } ] },
  ink:      { name: 'Ink Blob', icon: '●', hue: '#2b3a8f', hp: [28, 34], moves: [ { k: 'debuff', tangle: 1 }, { k: 'hit', d: 6, hits: 2 }, { k: 'hit', d: 8 } ] },
  pigeon:   { name: 'Union Pigeon', icon: '🕊', hue: '#7a8ba0', hp: [26, 32], moves: [ { k: 'hit', d: 5, hits: 2 }, { k: 'buff', m: 2 }, { k: 'hit', d: 10 } ] },
  crate:    { name: 'Mimic Crate', icon: '▦', hue: '#8a5a2b', hp: [44, 52], moves: [ { k: 'guard', b: 10 }, { k: 'hit', d: 12 }, { k: 'hit', d: 7, hits: 2 } ] },
  spammer:  { name: 'Junk-Mail Spammer', icon: '✕', hue: '#c23b4e', hp: [38, 46], moves: [ { k: 'junk', n: 2 }, { k: 'hit', d: 8 }, { k: 'junk', n: 1 }, { k: 'hit', d: 11 } ] },
  dog:      { name: 'Territorial Terrier', icon: '🐕', hue: '#a06a35', hp: [40, 48], moves: [ { k: 'hit', d: 9 }, { k: 'hit', d: 6, hits: 2 }, { k: 'buff', m: 1 } ] },
  sorter:   { name: 'Rogue Sorting Machine', icon: '⚙', hue: '#4d6472', hp: [58, 68], moves: [ { k: 'hit', d: 8, hits: 2 }, { k: 'debuff', stamp: 2 }, { k: 'hit', d: 15 } ] },
  stampede: { name: 'Stampede of Stamps', icon: '⬢', hue: '#2e7d6b', hp: [52, 62], moves: [ { k: 'hit', d: 5, hits: 3 }, { k: 'guard', b: 12 }, { k: 'hit', d: 14 } ] },
  customs:  { name: 'Customs Inspector', icon: '⚑', hue: '#5b4a8a', hp: [66, 76], moves: [ { k: 'debuff', tangle: 2 }, { k: 'hit', d: 13 }, { k: 'guard', b: 14 }, { k: 'hit', d: 9, hits: 2 } ] },
  shredder: { name: 'The Shredder', icon: '✂', hue: '#37474f', hp: [72, 84], moves: [ { k: 'charge' }, { k: 'hit', d: 24 }, { k: 'hit', d: 10, hits: 2 } ] },
  // elites
  postbox:  { name: 'ELITE: Possessed Postbox', icon: '✉', hue: '#b03030', hp: [78, 90], moves: [ { k: 'hit', d: 11, hits: 2 }, { k: 'junk', n: 2 }, { k: 'buff', m: 2 }, { k: 'hit', d: 18 } ] },
  conductor:{ name: 'ELITE: Night-Train Conductor', icon: '🚂', hue: '#263238', hp: [84, 96], moves: [ { k: 'hit', d: 16 }, { k: 'debuff', stamp: 2 }, { k: 'hit', d: 8, hits: 3 }, { k: 'guard', b: 16 } ] },
  // bosses per district
  boss1:    { name: 'BOSS: Madame Misaddress', icon: '♛', hue: '#8e24aa', hp: [102, 102], moves: [ { k: 'junk', n: 2 }, { k: 'hit', d: 13, hits: 2 }, { k: 'debuff', tangle: 2 }, { k: 'hit', d: 20 } ] },
  boss2:    { name: 'BOSS: The Undeliverable', icon: '♜', hue: '#4a148c', hp: [132, 132], moves: [ { k: 'charge' }, { k: 'hit', d: 28 }, { k: 'hit', d: 12, hits: 2 }, { k: 'buff', m: 2 } ] },
  boss3:    { name: 'FINAL: Postmaster General', icon: '★', hue: '#b71c1c', hp: [165, 165], moves: [ { k: 'hit', d: 14, hits: 2 }, { k: 'junk', n: 3 }, { k: 'charge' }, { k: 'hit', d: 32 }, { k: 'debuff', stamp: 2 } ] },
};
export const DISTRICTS = [
  { name: 'District 1 · Cobblestone Quarter', foes: ['parcel','ink','pigeon','dog'], elite: 'postbox', boss: 'boss1', sky: '#fdf3d8' },
  { name: 'District 2 · Canal & Customs', foes: ['crate','spammer','sorter','stampede'], elite: 'conductor', boss: 'boss2', sky: '#e3f0fb' },
  { name: 'District 3 · The Central Post Office', foes: ['customs','shredder','sorter','stampede'], elite: 'postbox', boss: 'boss3', sky: '#fde7e7' },
];

export const RELICS = {
  brasskey:  { name: 'Brass Postbox Key', icon: '⚿', text: 'Start each combat with 6 Block.', hook: { startBlock: 6 } },
  redribbon: { name: 'Red Ribbon', icon: '🎀', text: '+1 Energy on the first turn of combat.', hook: { firstEnergy: 1 } },
  thermos:   { name: 'Bottomless Thermos', icon: '☕', text: 'Heal 4 after each combat.', hook: { healAfter: 4 } },
  waxring:   { name: 'Wax Seal Ring', icon: '●', text: 'Start each combat with 1 Muscle.', hook: { startMuscle: 1 } },
  mapcase:   { name: 'Leather Map Case', icon: '🗺', text: 'Draw 1 extra card on turn 1.', hook: { firstDraw: 1 } },
  piggy:     { name: 'Ceramic Piggy', icon: '🐷', text: 'Gain 15 extra gold from combats.', hook: { goldBonus: 15 } },
  helmet:    { name: 'Courier Helmet', icon: '⛑', text: '+12 Max HP.', hook: { maxHp: 12 } },
  stampalbum:{ name: 'Stamp Album', icon: '▤', text: 'EXPRESS cards gain +1 extra per turn held.', hook: { expressBonus: 1 } },
  dogwhistle:{ name: 'Dog Whistle', icon: '♪', text: 'Foes start combat with 1 Tangled.', hook: { foeTangle: 1 } },
  expressbag:{ name: 'Express Satchel', icon: '➤', text: '+1 Energy every turn. Start with 10 less Max HP.', hook: { energy: 1, maxHp: -10 } },
  inkpot:    { name: 'Magic Inkpot', icon: '✒', text: 'Stamped lasts 1 extra turn when you apply it.', hook: { stampBonus: 1 } },
  goldenbell:{ name: 'Golden Bicycle Bell', icon: '🔔', text: 'Start each combat with 3 Plated Armor.', hook: { startPlated: 3 } },
};

export const EVENTS = [
  { title: 'A Letter With No Address', body: 'It hums faintly. The envelope is warm, and something inside is ticking in a friendly way.',
    choices: [ { label: 'Open it (+1 random rare card)', fx: 'rare' }, { label: 'Return to sender (heal 12)', fx: 'heal12' } ] },
  { title: 'The Retired Postmaster', body: '“Forty years I carried this route, kid. Take my satchel — or my advice.”',
    choices: [ { label: 'Take the satchel (random relic)', fx: 'relic' }, { label: 'Take the advice (upgrade a card free)', fx: 'upgrade' } ] },
  { title: 'Flooded Underpass', body: 'Knee-deep canal water. The parcels must stay dry, whatever your boots think.',
    choices: [ { label: 'Wade through (lose 8 HP, gain 60 gold)', fx: 'wade' }, { label: 'Long way round (nothing happens)', fx: 'none' } ] },
  { title: 'Pigeon Parliament', body: 'Two hundred pigeons stare. Their leader coos a formal proposal of alliance.',
    choices: [ { label: 'Accept (add 2 Urgent Telegrams)', fx: 'telegrams' }, { label: 'Decline politely (heal 6)', fx: 'heal6' } ] },
];
