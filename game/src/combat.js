// Combat maths and enemy spawning. main.js owns the turn flow; everything
// here is a pure function of the combat state so intents never lie.
import { ENEMIES, NORMAL_POOL, ELITE_POOL } from './enemies.js';
import { pick, randInt } from './rng.js';

let enemyUid = 0;

export function spawnEnemy(rng, defId, floorScale = 0) {
  const def = ENEMIES[defId];
  const hp = randInt(rng, def.hp[0], def.hp[1]) + floorScale * 2;
  return {
    uid: ++enemyUid, defId, name: def.name, art: def.art, hue: def.hue,
    hp, maxHp: hp, block: 0, strength: 0, burn: 0, vuln: 0, weak: 0,
    moveIdx: randInt(rng, 0, def.moves.length - 1), intent: null, justHit: false,
  };
}

export function spawnEncounter(rng, nodeType, floor) {
  if (nodeType === 'boss') return [spawnEnemy(rng, 'ninthKeeper')];
  if (nodeType === 'elite') {
    const elite = spawnEnemy(rng, pick(rng, ELITE_POOL), floor);
    return rng() < 0.5 ? [elite] : [elite, spawnEnemy(rng, pick(rng, NORMAL_POOL), floor)];
  }
  const count = floor === 0 ? 1 : (rng() < 0.38 ? 2 : (floor >= 4 && rng() < 0.14 ? 3 : 1));
  const foes = [];
  for (let i = 0; i < count; i++) foes.push(spawnEnemy(rng, floor === 0 ? pick(rng, ['gloomMoth', 'thornSprite', 'cinderImp']) : pick(rng, NORMAL_POOL), Math.floor(floor / 2)));
  return foes;
}

export function chooseIntent(enemy) {
  const def = ENEMIES[enemy.defId];
  enemy.intent = def.moves[enemy.moveIdx % def.moves.length];
  enemy.moveIdx += 1;
  return enemy.intent;
}

// Damage the player would take from one hit of this intent, after Weak.
export function intentHitDamage(enemy, playerVuln) {
  const move = enemy.intent;
  if (!move || move.kind !== 'attack') return 0;
  let dmg = move.dmg + enemy.strength;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (playerVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function intentLabel(enemy, playerVuln) {
  const move = enemy.intent;
  if (!move) return { text: '…', calm: true };
  if (move.kind === 'attack') {
    const dmg = intentHitDamage(enemy, playerVuln);
    const hits = move.hits || 1;
    return { text: `⚔️ Attack ${dmg}${hits > 1 ? ` × ${hits}` : ''}`, calm: false };
  }
  if (move.kind === 'defend') return { text: `🛡️ Defend ${move.block}`, calm: true };
  if (move.kind === 'buff') return { text: `💪 Gain ${move.str} Strength`, calm: true };
  const bits = [];
  if (move.weak) bits.push(`${move.weak} Weak`);
  if (move.vuln) bits.push(`${move.vuln} Vulnerable`);
  return { text: `🌀 Hex: ${bits.join(' + ')}`, calm: true };
}

// One player hit on an enemy: Strength adds, Vulnerable multiplies, Block soaks.
export function playerHitDamage(base, strength, enemy) {
  let dmg = base + strength;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function applyDamageToEnemy(enemy, raw, pierce = false) {
  let dmg = raw;
  if (!pierce && enemy.block > 0) {
    const soaked = Math.min(enemy.block, dmg);
    enemy.block -= soaked;
    dmg -= soaked;
  }
  enemy.hp -= dmg;
  enemy.justHit = true;
  return dmg; // HP actually lost
}

export function applyDamageToPlayer(combat, raw, pierce = false) {
  let dmg = raw;
  if (!pierce && combat.block > 0) {
    const soaked = Math.min(combat.block, dmg);
    combat.block -= soaked;
    dmg -= soaked;
  }
  return dmg; // caller subtracts from run.hp so death is handled in one place
}
