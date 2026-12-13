// Card pool for Lanterns of the Hollow Deep.
// Effects are declarative; combat.js interprets them. `target: true` cards
// need a chosen enemy, the rest play immediately when clicked.

export const CARDS = {
  // ---- starting deck ----
  emberJab:   { name: 'Ember Jab', cost: 1, type: 'Attack', rarity: 'starter', target: true, icon: '🔥',
                text: 'Deal <b>{dmg}</b> damage.', dmg: 7 },
  tideGuard:  { name: 'Tide Guard', cost: 1, type: 'Skill', rarity: 'starter', icon: '🌊',
                text: 'Gain <b>{block}</b> Block.', block: 6 },
  kindle:     { name: 'Kindle', cost: 1, type: 'Skill', rarity: 'starter', target: true, icon: '🕯️',
                text: 'Apply <b>{burn}</b> Burn. Burn deals damage each turn, then fades by 1.', burn: 3 },

  // ---- attacks ----
  cinderArc:  { name: 'Cinder Arc', cost: 1, type: 'Attack', rarity: 'common', target: true, icon: '☄️',
                text: 'Deal <b>{dmg}</b> damage. Apply <b>{burn}</b> Burn.', dmg: 8, burn: 2 },
  twinSparks: { name: 'Twin Sparks', cost: 1, type: 'Attack', rarity: 'common', target: true, icon: '✨',
                text: 'Deal <b>{dmg}</b> damage <b>2</b> times.', dmg: 4, hits: 2 },
  glassShard: { name: 'Glass Shard', cost: 0, type: 'Attack', rarity: 'common', target: true, icon: '🔪',
                text: 'Deal <b>{dmg}</b> damage. Exhaust.', dmg: 4, exhaust: true },
  bellToll:   { name: 'Bell Toll', cost: 2, type: 'Attack', rarity: 'common', target: true, icon: '🔔',
                text: 'Deal <b>{dmg}</b> damage.', dmg: 15 },
  rimeKnife:  { name: 'Rime Knife', cost: 1, type: 'Attack', rarity: 'common', target: true, icon: '❄️',
                text: 'Deal <b>{dmg}</b> damage. Apply <b>{weak}</b> Weak (attacks deal 25% less).', dmg: 6, weak: 1 },
  pierceWick: { name: 'Piercing Wick', cost: 1, type: 'Attack', rarity: 'uncommon', target: true, icon: '🪡',
                text: 'Deal <b>{dmg}</b> damage, ignoring Block.', dmg: 8, pierce: true },
  backdraft:  { name: 'Backdraft', cost: 1, type: 'Attack', rarity: 'uncommon', target: true, icon: '💨',
                text: 'Deal damage equal to your <b>Block</b>.', dmgFromBlock: true },
  shatter:    { name: 'Shatterpoint', cost: 1, type: 'Attack', rarity: 'uncommon', target: true, icon: '💥',
                text: 'Deal <b>{dmg}</b> damage. If the enemy is Vulnerable, deal <b>7</b> more.', dmg: 9, vulnBonus: 7 },
  sweepFlame: { name: 'Sweeping Flame', cost: 2, type: 'Attack', rarity: 'uncommon', icon: '🌋',
                text: 'Deal <b>{dmg}</b> damage to <b>ALL</b> enemies.', dmg: 8, aoe: true },
  supernova:  { name: 'Supernova', cost: 3, type: 'Attack', rarity: 'rare', icon: '🌟',
                text: 'Deal <b>{dmg}</b> damage to <b>ALL</b> enemies. Apply <b>{burn}</b> Burn to all. Exhaust.',
                dmg: 18, burn: 3, aoe: true, exhaust: true },
  execution:  { name: 'Final Lantern', cost: 2, type: 'Attack', rarity: 'rare', target: true, icon: '🏮',
                text: 'Deal <b>{dmg}</b> damage. If this kills, gain <b>2</b> Energy and draw <b>1</b>.',
                dmg: 16, killEnergy: 2, killDraw: 1 },

  // ---- skills ----
  aegisVeil:  { name: 'Aegis Veil', cost: 1, type: 'Skill', rarity: 'common', icon: '🛡️',
                text: 'Gain <b>{block}</b> Block.', block: 9 },
  secondWind: { name: 'Second Wind', cost: 1, type: 'Skill', rarity: 'common', icon: '🍃',
                text: 'Draw <b>{draw}</b> cards.', draw: 2 },
  deepBreath: { name: 'Deep Breath', cost: 1, type: 'Skill', rarity: 'common', icon: '🫧',
                text: 'Gain <b>{block}</b> Block. Draw <b>{draw}</b> card.', block: 6, draw: 1 },
  oilSlick:   { name: 'Oil Slick', cost: 1, type: 'Skill', rarity: 'common', target: true, icon: '🛢️',
                text: 'Apply <b>{vuln}</b> Vulnerable (takes 50% more damage).', vuln: 2 },
  surge:      { name: 'Surge', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '⚡',
                text: 'Gain <b>1</b> Energy. Exhaust.', energy: 1, exhaust: true },
  bloodWick:  { name: 'Blood Wick', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '🩸',
                text: 'Lose <b>3</b> HP. Gain <b>2</b> Energy. Draw <b>{draw}</b> card.', selfDmg: 3, energy: 2, draw: 1 },
  smokeVeil:  { name: 'Smoke Veil', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '🌫️',
                text: 'Apply <b>{weak}</b> Weak to <b>ALL</b> enemies. Gain <b>{block}</b> Block.',
                weak: 1, aoe: true, block: 4 },
  mendLight:  { name: 'Mend the Light', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '💛',
                text: 'Heal <b>{heal}</b> HP. Exhaust.', heal: 7, exhaust: true },
  perfectGuard:{ name: 'Perfect Guard', cost: 2, type: 'Skill', rarity: 'rare', icon: '🏰',
                text: 'Gain <b>{block}</b> Block. Draw <b>{draw}</b> card.', block: 16, draw: 1 },
  borrowedHour:{ name: 'Borrowed Hour', cost: 2, type: 'Skill', rarity: 'rare', icon: '⏳',
                text: 'Draw <b>{draw}</b> cards. Gain <b>1</b> Energy. Exhaust.', draw: 3, energy: 1, exhaust: true },

  // ---- powers (stay in play for the fight) ----
  innerFurnace:{ name: 'Inner Furnace', cost: 1, type: 'Power', rarity: 'uncommon', icon: '♨️',
                text: 'Gain <b>{strength}</b> Strength. Attacks deal that much more damage.', strength: 2 },
  ironbark:   { name: 'Ironbark', cost: 2, type: 'Power', rarity: 'uncommon', icon: '🌳',
                text: 'At the start of your turn, gain <b>{plating}</b> Block.', plating: 4 },
  emberHeart: { name: 'Ember Heart', cost: 1, type: 'Power', rarity: 'rare', icon: '❤️‍🔥',
                text: 'Whenever an enemy dies, heal <b>3</b> HP and draw <b>1</b> card.', onKillHeal: 3, onKillDraw: 1 },
  wildfire:   { name: 'Wildfire', cost: 2, type: 'Power', rarity: 'rare', icon: '🔆',
                text: 'At the start of your turn, apply <b>1</b> Burn to <b>ALL</b> enemies.', wildfire: 1 },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export function starterDeck() {
  return ['emberJab', 'emberJab', 'emberJab', 'emberJab', 'emberJab',
          'tideGuard', 'tideGuard', 'tideGuard', 'tideGuard', 'kindle'];
}

// A card instance is { id, up } where up marks the upgraded (+) version.
export function cardView(inst) {
  const base = CARDS[inst.id];
  const v = { ...base, id: inst.id, up: !!inst.up };
  if (inst.up) {
    v.name = base.name + '+';
    if (v.dmg) v.dmg += 3;
    if (v.block) v.block += 3;
    if (v.burn) v.burn += 1;
    if (v.vuln) v.vuln += 1;
    if (v.weak) v.weak += 1;
    if (v.heal) v.heal += 3;
    if (v.strength) v.strength += 1;
    if (v.plating) v.plating += 2;
    if (v.cost >= 2 && !v.dmg && !v.block) v.cost -= 1;
  }
  v.html = v.text.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
  return v;
}

export const RELICS = {
  brassHeart:  { name: 'Brass Heart', icon: '💛', text: '+8 max HP, heal 8 now.' },
  swiftWick:   { name: 'Swift Wick', icon: '🪶', text: 'Draw 1 extra card on turn 1.' },
  stoneSkin:   { name: 'Stone Skin', icon: '🪨', text: 'Start each fight with 7 Block.' },
  secondLamp:  { name: 'Second Lantern', icon: '🏮', text: '+1 Energy on turn 1.' },
  emberCharm:  { name: 'Ember Charm', icon: '🔶', text: 'Your Burn applies +1 stack.' },
  coinPurse:   { name: 'Coin Purse', icon: '👛', text: 'Gain 40% more gold.' },
  siphonWick:  { name: 'Siphon Wick', icon: '🧲', text: 'Heal 2 HP whenever an enemy dies.' },
};
