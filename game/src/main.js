// Lanterns of the Hollow Deep — game flow: run, map, combat turns, rewards.
// Rendering lives in render.js; card and enemy data in cards.js / enemies.js.
import { CARDS, REWARD_POOL, RELICS, cardView, starterDeck } from './cards.js';
import { generateMap } from './map.js';
import { makeRng, pick, randInt, shuffle } from './rng.js';
import { spawnEncounter, spawnEnemy, chooseIntent, playerHitDamage,
         applyDamageToEnemy, applyDamageToPlayer } from './combat.js';
import * as view from './render.js';
import { sfx, setMuted, isMuted, setVolume, getVolume } from './audio.js';

const app = document.getElementById('app');
const fx = document.getElementById('fx');
let uidCounter = 0;
const inst = (id, up = false) => ({ uid: ++uidCounter, id, up });

const G = { screen: 'title', run: null, combat: null, reward: null,
            event: null, eventResult: '', shop: null, modal: '', seed: 1 };

/* ---------------- run setup ---------------- */
function newRun(seed) {
  const rng = makeRng(seed);
  G.run = {
    seed, rng, hp: 80, maxHp: 80, gold: 40,
    deck: starterDeck().map((id) => inst(id)),
    relics: [], map: generateMap(rng), currentNodeId: null, floor: 0,
    stats: { battles: 0, cardsPlayed: 0, rooms: 0 },
  };
  G.combat = null; G.reward = null; G.shop = null; G.modal = '';
}

function heal(amount) {
  const run = G.run;
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

function grantRelic(id) {
  const run = G.run;
  if (!id || run.relics.includes(id)) return null;
  run.relics.push(id);
  if (id === 'brassHeart') { run.maxHp += 8; heal(8); }
  return id;
}

function randomRelic() {
  const owned = new Set(G.run.relics);
  const pool = Object.keys(RELICS).filter((id) => !owned.has(id));
  return pool.length ? pick(G.run.rng, pool) : null;
}

function randomRewardCard() {
  const rng = G.run.rng;
  const roll = rng();
  const rarity = roll < 0.10 ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
  const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity);
  return pick(rng, pool.length ? pool : REWARD_POOL);
}

/* ---------------- map nodes ---------------- */
function enterNode(node) {
  sfx.step();
  const run = G.run;
  node.done = true;
  run.currentNodeId = node.id;
  run.floor = node.floor;
  run.stats.rooms += 1;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'rest') G.screen = 'rest';
  else if (node.type === 'shop') { makeShop(); G.screen = 'shop'; }
  else if (node.type === 'treasure') { G.treasureRelic = randomRelic(); G.screen = 'treasure'; }
  else { G.event = pick(run.rng, EVENTS); G.screen = 'event'; }
  render();
}

function backToMap() { G.screen = 'map'; G.combat = null; render(); }

/* ---------------- combat ---------------- */
function startCombat(nodeType) {
  const run = G.run;
  const enemies = spawnEncounter(run.rng, nodeType, run.floor);
  enemies.forEach(chooseIntent);
  G.combat = {
    nodeType, enemies, turn: 0, busy: false, selected: null,
    drawPile: shuffle(run.rng, run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [], powersInPlay: [],
    energy: 3, maxEnergy: 3, block: 0, strength: 0, weak: 0, vuln: 0,
    powers: { plating: 0, wildfire: 0, emberHeart: false },
    log: [`<b>${enemies.map((e) => e.name).join(' and ')}</b> ${enemies.length > 1 ? 'block' : 'blocks'} the stair.`],
  };
  G.screen = 'combat';
  startPlayerTurn(true);
}

function log(line) { G.combat.log.push(line); }

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(G.run.rng, c.discard);
      c.discard = [];
      log('Discard pile shuffled into the draw pile.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function startPlayerTurn(first = false) {
  const run = G.run, c = G.combat;
  c.turn += 1;
  c.block = 0;
  c.energy = c.maxEnergy;
  if (first && run.relics.includes('stoneSkin')) c.block += 7;
  if (first && run.relics.includes('secondLamp')) c.energy += 1;
  if (c.powers.plating) c.block += c.powers.plating;
  if (c.powers.wildfire) {
    for (const e of c.enemies) e.burn += c.powers.wildfire;
    log('🔆 Wildfire spreads: <b>1 Burn</b> to all enemies.');
  }
  drawCards(5 + (first && run.relics.includes('swiftWick') ? 1 : 0));
  if (!first) log(`— Turn ${c.turn} —`);
  sfx.turn();
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let heroFlash = false;

function burst(x, y, kind = 'gold', count = 14) {
  if (reducedMotion()) return;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = `particle ${kind}`;
    const angle = Math.random() * Math.PI * 2;
    const dist = 32 + Math.random() * 72;
    dot.style.left = `${x}px`; dot.style.top = `${y}px`;
    dot.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    dot.style.setProperty('--dy', `${Math.sin(angle) * dist - 24}px`);
    dot.style.setProperty('--spin', `${(Math.random() - 0.5) * 320}deg`);
    dot.style.animationDelay = `${Math.random() * 70}ms`;
    fx.appendChild(dot);
    setTimeout(() => dot.remove(), 950);
  }
}
function shake(big = false) {
  if (reducedMotion()) return;
  document.body.classList.remove('shake', 'shake-big');
  void document.body.offsetWidth;
  document.body.classList.add(big ? 'shake-big' : 'shake');
  setTimeout(() => document.body.classList.remove('shake', 'shake-big'), 480);
}
function denied(el) {
  sfx.invalid();
  if (el) { el.classList.remove('denied'); void el.offsetWidth; el.classList.add('denied'); }
}

function floatText(text, cls, selector) {
  const el = selector ? document.querySelector(selector) : null;
  const rect = el ? el.getBoundingClientRect()
                  : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 3;
  const div = document.createElement('div');
  div.className = `floatnum ${cls}`;
  div.textContent = text;
  div.style.left = `${cx + randInt(Math.random, -26, 26)}px`;
  div.style.top = `${cy}px`;
  fx.appendChild(div);
  setTimeout(() => div.remove(), 1250);
  const kind = cls === 'heal' ? 'heal' : cls === 'block' ? 'tide' : cls === 'hurt' ? 'ember' : 'gold';
  burst(cx, cy, kind, cls === 'hurt' ? 20 : 13);
  if (cls === 'hurt') shake(text.replace(/[^0-9]/g, '') >= 10);
}

function banner(text) {
  const div = document.createElement('div');
  div.className = 'banner';
  div.textContent = text;
  fx.appendChild(div);
  setTimeout(() => div.remove(), 1500);
}

function enemySelector(e) { return `.foe[data-arg="${e.uid}"], .foe:nth-child(${G.combat.enemies.indexOf(e) + 1})`; }

function hurtEnemy(e, raw, pierce = false) {
  const lost = applyDamageToEnemy(e, raw, pierce);
  floatText(lost > 0 ? `-${lost}` : 'Blocked', lost > 0 ? '' : 'block', enemySelector(e));
  if (lost > 0) sfx.hit(); else sfx.block();
  return lost;
}

function hurtPlayer(raw, sourceName) {
  const c = G.combat, run = G.run;
  const lost = applyDamageToPlayer(c, raw);
  run.hp -= lost;
  floatText(lost > 0 ? `-${lost}` : 'Blocked', lost > 0 ? 'hurt' : 'block', '.hero');
  if (lost > 0) { heroFlash = true; sfx.hit(); log(`${sourceName} hits you for <b>${lost}</b>.`); }
  else { sfx.block(); log(`Your Block absorbs ${sourceName}'s attack.`); }
  return lost;
}

function onEnemyDeath(e) {
  const run = G.run, c = G.combat;
  log(`<b>${e.name}</b> dissolves into the dark.`);
  sfx.death();
  if (run.relics.includes('siphonWick')) { heal(2); floatText('+2', 'heal', '.hero'); }
  if (c.powers.emberHeart) { heal(3); drawCards(1); log('❤️‍🔥 Ember Heart: heal 3, draw 1.'); }
}

function sweepDead() {
  const c = G.combat;
  const dead = c.enemies.filter((e) => e.hp <= 0);
  dead.forEach(onEnemyDeath);
  c.enemies = c.enemies.filter((e) => e.hp > 0);
  return dead.length;
}

function clickCard(uid) {
  const c = G.combat;
  if (!c || c.busy) return;
  const card = c.hand.find((h) => h.uid === uid);
  if (!card) return;
  const v = cardView(card);
  if (v.cost > c.energy) {
    banner('Not enough Energy');
    denied(document.querySelector(`.hand .card[data-arg="${uid}"]`));
    return;
  }
  if (v.target && c.enemies.length > 1) {
    c.selected = c.selected === uid ? null : uid;
    if (c.selected) sfx.select(); else sfx.deselect();
    render();
    return;
  }
  playCard(card, c.enemies[0] || null);
}

function playCard(card, target) {
  const run = G.run, c = G.combat;
  const v = cardView(card);
  c.selected = null;
  c.energy -= v.cost;
  c.hand = c.hand.filter((h) => h.uid !== card.uid);
  run.stats.cardsPlayed += 1;
  sfx.playCard();
  if (v.type === 'Power') setTimeout(() => sfx.power(), 90);
  else if (v.block) setTimeout(() => sfx.shield(), 90);
  log(`You play <b>${v.name}</b>.`);

  if (v.selfDmg) { run.hp -= v.selfDmg; floatText(`-${v.selfDmg}`, 'hurt', '.hero'); }
  if (v.energy) c.energy += v.energy;
  if (v.block) { c.block += v.block; floatText(`+${v.block} 🛡️`, 'block', '.hero'); }
  if (v.heal) { heal(v.heal); floatText(`+${v.heal}`, 'heal', '.hero'); sfx.heal(); }
  if (v.strength) c.strength += v.strength;
  if (v.plating) c.powers.plating += v.plating;
  if (v.wildfire) c.powers.wildfire += v.wildfire;
  if (v.onKillHeal) c.powers.emberHeart = true;
  if (v.draw) drawCards(v.draw);

  const targets = v.aoe ? c.enemies.slice() : (target ? [target] : []);
  let killed = 0;
  if (v.dmg || v.dmgFromBlock) {
    const hits = v.hits || 1;
    for (const e of targets) {
      for (let h = 0; h < hits && e.hp > 0; h++) {
        let base = v.dmgFromBlock ? c.block : v.dmg;
        if (v.vulnBonus && e.vuln > 0) base += v.vulnBonus;
        let dmg = playerHitDamage(base, c.strength, e);
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        hurtEnemy(e, dmg, !!v.pierce);
      }
    }
    killed = sweepDead();
  }
  const burnBonus = run.relics.includes('emberCharm') ? 1 : 0;
  for (const e of targets) {
    if (e.hp <= 0) continue;
    if (v.burn) { e.burn += v.burn + burnBonus; floatText(`🔥${e.burn}`, '', enemySelector(e)); sfx.burn(); }
    if (v.vuln) e.vuln += v.vuln;
    if (v.weak) e.weak += v.weak;
  }
  if (killed && v.killEnergy) { c.energy += v.killEnergy; drawCards(v.killDraw || 0); log('🏮 The Final Lantern flares: +2 Energy, draw 1.'); }

  if (v.type === 'Power') c.powersInPlay.push(card);
  else if (v.exhaust) c.exhaust.push(card);
  else c.discard.push(card);

  if (run.hp <= 0) return gameOver(false);
  if (!c.enemies.length) return combatWon();
  render();
}

function endTurn() {
  const c = G.combat;
  if (!c || c.busy) return;
  c.selected = null;
  c.discard.push(...c.hand);
  c.hand = [];
  for (const e of c.enemies) if (e.vuln > 0) e.vuln -= 1;
  if (c.weak > 0) c.weak -= 1;
  c.busy = true;
  sfx.turn(); banner('Enemy turn');
  render();
  enemyPhase(0);
}

function enemyPhase(index) {
  const c = G.combat, run = G.run;
  if (index >= c.enemies.length) {
    for (const e of c.enemies) { if (e.weak > 0) e.weak -= 1; chooseIntent(e); }
    if (c.vuln > 0) c.vuln -= 1;
    c.busy = false;
    startPlayerTurn();
    banner('Your turn');
    render();
    return;
  }
  const e = c.enemies[index];
  e.block = 0;
  if (e.burn > 0) {
    e.hp -= e.burn;
    floatText(`🔥-${e.burn}`, '', enemySelector(e));
    log(`🔥 Burn sears <b>${e.name}</b> for <b>${e.burn}</b>.`);
    e.burn -= 1;
    sfx.burn();
    if (e.hp <= 0) {
      sweepDead();
      render();
      if (!c.enemies.length) return combatWon();
      return setTimeout(() => enemyPhase(index), 420);
    }
  }
  const move = e.intent;
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      let dmg = move.dmg + e.strength;
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
      hurtPlayer(Math.max(0, dmg), e.name);
      if (run.hp <= 0) return gameOver(false);
    }
  } else if (move.kind === 'defend') {
    e.block += move.block;
    log(`<b>${e.name}</b> raises <b>${move.block} Block</b>.`);
    sfx.block();
  } else if (move.kind === 'buff') {
    e.strength += move.str;
    log(`<b>${e.name}</b> gains <b>${move.str} Strength</b>.`);
  } else {
    if (move.weak) c.weak += move.weak;
    if (move.vuln) c.vuln += move.vuln;
    log(`<b>${e.name}</b> hexes you${move.weak ? ` with ${move.weak} Weak` : ''}${move.vuln ? ` and ${move.vuln} Vulnerable` : ''}.`);
  }
  render();
  setTimeout(() => enemyPhase(index + 1), 520);
}

function combatWon() {
  const run = G.run, c = G.combat;
  run.stats.battles += 1;
  sfx.win(); setTimeout(() => sfx.reward(), 350);
  for (let i = 0; i < 4; i++) setTimeout(() => burst(innerWidth * (0.28 + i * 0.15), innerHeight * 0.34, 'gold', 22), i * 120);
  if (c.nodeType === 'boss') return gameOver(true);
  let gold = c.nodeType === 'elite' ? randInt(run.rng, 30, 45) : randInt(run.rng, 12, 22);
  if (run.relics.includes('coinPurse')) gold = Math.round(gold * 1.4);
  run.gold += gold;
  const relic = c.nodeType === 'elite' ? grantRelic(randomRelic()) : null;
  const choices = [];
  while (choices.length < 3) {
    const id = randomRewardCard();
    if (!choices.some((x) => x.id === id)) choices.push(inst(id));
  }
  G.reward = { gold, relic, cards: choices };
  G.screen = 'reward';
  render();
}

function gameOver(won) {
  G.screen = won ? 'victory' : 'death';
  if (won) {
    sfx.win();
    for (let i = 0; i < 6; i++) setTimeout(() => burst(innerWidth * (0.18 + i * 0.13), innerHeight * (0.28 + (i % 2) * 0.16), 'gold', 26), i * 130);
  } else { sfx.lose(); shake(true); }
  render();
}

/* ---------------- events, shop ---------------- */
const EVENTS = [
  { icon: '🪞', title: 'The Mirror Pool', text: 'Still black water shows a keeper who is not quite you, holding a card you do not own.',
    choices: [
      { label: 'Reach in', detail: 'Take a random card. Lose 6 HP to the cold.', apply() {
          G.run.hp -= 6; const id = randomRewardCard(); G.run.deck.push(inst(id));
          return `Your fingers close on ${CARDS[id].name}. The cold takes 6 HP.`; } },
      { label: 'Walk away', detail: 'Nothing gained, nothing lost.', apply: () => 'Your reflection watches you go.' },
    ] },
  { icon: '🕯️', title: 'A Shrine of Small Flames', text: 'A hundred stub candles, each lit for someone who did not come back up.',
    choices: [
      { label: 'Light one', detail: 'Heal 14 HP.', apply() { heal(14); return 'Warmth returns to your hands. Heal 14 HP.'; } },
      { label: 'Take the offering coins', detail: 'Gain 45 gold. The flames lean toward you…', apply() {
          G.run.gold += 45; G.run.hp -= 4; return '45 gold, and a burn across your wrist (−4 HP).'; } },
    ] },
  { icon: '📚', title: 'The Sunken Library', text: 'Waterlogged tomes of tide-magic, chained to reading desks of coral.',
    choices: [
      { label: 'Study', detail: 'Upgrade a random card in your deck.', apply() {
          const pool = G.run.deck.filter((c) => !c.up);
          if (!pool.length) return 'You already know every page.';
          const card = pick(G.run.rng, pool); card.up = true;
          return `${CARDS[card.id].name} is now ${CARDS[card.id].name}+.`; } },
      { label: 'Rest among the stacks', detail: 'Heal 10 HP and gain 15 gold.', apply() {
          heal(10); G.run.gold += 15; return 'A quiet hour. Heal 10 HP, +15 gold.'; } },
    ] },
  { icon: '🎲', title: 'The Gambler Eel', text: 'An eel in a waistcoat deals cards with its tail. “Double or nothing, keeper?”',
    choices: [
      { label: 'Bet 30 gold', detail: '50%: win 75 gold. Otherwise lose the stake.', apply() {
          if (G.run.gold < 30) return 'The eel sighs at your empty purse.';
          G.run.gold -= 30;
          if (G.run.rng() < 0.5) { G.run.gold += 75; return 'A royal flush of lanternfish. +75 gold!'; }
          return 'The eel grins with too many teeth. −30 gold.'; } },
      { label: 'Decline', detail: 'Keep your gold.', apply: () => '“Coward,” it bubbles, fondly.' },
    ] },
];

function makeShop() {
  const run = G.run;
  const price = { common: 45, uncommon: 70, rare: 110 };
  const cards = [];
  while (cards.length < 3) {
    const id = randomRewardCard();
    if (!cards.some((x) => x.inst.id === id)) cards.push({ inst: inst(id), price: price[CARDS[id].rarity] });
  }
  G.shop = { cards, relic: randomRelic(), relicPrice: 130 };
}

function spend(amount) {
  if (G.run.gold < amount) { banner('Not enough gold'); sfx.invalid(); return false; }
  G.run.gold -= amount;
  sfx.coin();
  return true;
}

/* ---------------- rendering + input ---------------- */
function render() {
  const run = G.run;
  let html = '';
  if (G.screen === 'title') html = view.titleScreen(G.seed);
  else if (G.screen === 'map') html = view.mapScreen(run);
  else if (G.screen === 'combat') html = view.combatScreen(run, G.combat);
  else if (G.screen === 'reward') html = view.rewardScreen(run, G.reward);
  else if (G.screen === 'rest') html = view.restScreen(run);
  else if (G.screen === 'upgrade') html = view.upgradeScreen(run);
  else if (G.screen === 'event') html = view.eventScreen(run, G.event);
  else if (G.screen === 'eventResult') html = `${view.topBar(run)}
    <div class="screenhead"><h2>${G.event.icon} ${G.event.title}</h2><p>${G.eventResult}</p></div>
    <div class="centerrow"><button class="bigbtn" data-action="leave">Climb on</button></div>`;
  else if (G.screen === 'shop') html = view.shopScreen(run, G.shop);
  else if (G.screen === 'remove') html = view.removeScreen(run);
  else if (G.screen === 'treasure') html = view.treasureScreen(run, G.treasureRelic || 'brassHeart');
  else if (G.screen === 'victory') html = view.endScreen(run, true);
  else if (G.screen === 'death') html = view.endScreen(run, false);
  const screenChanged = render._screen !== G.screen;
  render._screen = G.screen;
  app.innerHTML = html + G.modal;
  if (screenChanged && !reducedMotion()) {
    app.classList.remove('screen-enter'); void app.offsetWidth; app.classList.add('screen-enter');
  }
  document.body.classList.toggle('danger', !!G.run && G.run.hp > 0 && G.run.hp / G.run.maxHp <= 0.25
    && G.screen !== 'title');
  if (heroFlash) { document.querySelector('.hero')?.classList.add('hit'); heroFlash = false; }
  if (G.modal && render._modal !== G.modal) {
    app.querySelector('.modal .bigbtn, .modal button')?.focus({ preventScroll: true });
  }
  render._modal = G.modal;
  if (G.combat) G.combat.enemies.forEach((e) => { e.justHit = false; });
}

const actions = {
  start() { sfx.power(); newRun(G.seed); G.screen = 'map'; render(); },
  restart() { G.seed = Math.floor(Math.random() * 900000) + 1000; newRun(G.seed); G.screen = 'map'; render(); },
  howto() { sfx.click(); G.modal = view.howtoModal(); render(); },
  'close-modal'() { G.modal = ''; render(); },
  mute() { setMuted(!isMuted()); render(); },
  deck() { G.modal = view.deckModal('Your deck', G.run.deck); render(); },
  pile(arg) {
    const c = G.combat;
    const piles = { draw: ['Draw pile', c.drawPile], discard: ['Discard pile', c.discard], exhaust: ['Exhausted', c.exhaust] };
    G.modal = view.deckModal(piles[arg][0], piles[arg][1]);
    render();
  },
  node(arg) {
    const node = G.run.map.nodes.find((n) => n.id === arg);
    if (node && !node.done) enterNode(node);
  },
  card(arg) { clickCard(Number(arg)); },
  enemy(arg) {
    const c = G.combat;
    const card = c.hand.find((h) => h.uid === c.selected);
    const target = c.enemies.find((e) => e.uid === Number(arg));
    if (card && target) playCard(card, target);
  },
  endturn() { endTurn(); },
  'reward-card'(arg) {
    const card = G.reward.cards.find((c) => c.uid === Number(arg));
    if (card) { G.run.deck.push(card); banner(`${CARDS[card.id].name} added`); sfx.reward(); }
    backToMap();
  },
  'skip-reward'() { backToMap(); },
  'rest-heal'() { heal(Math.round(G.run.maxHp * 0.3)); sfx.heal(); backToMap(); },
  'rest-upgrade'() { G.screen = 'upgrade'; render(); },
  'upgrade-card'(arg) {
    const card = G.run.deck.find((c) => c.uid === Number(arg));
    if (card) { card.up = true; banner(`${CARDS[card.id].name}+`); sfx.power(); }
    backToMap();
  },
  'event-choice'(arg) {
    sfx.select();
    G.eventResult = G.event.choices[Number(arg)].apply();
    if (G.run.hp <= 0) return gameOver(false);
    G.screen = 'eventResult';
    render();
  },
  'shop-card'(arg) {
    const item = G.shop.cards.find((x) => x.inst.uid === Number(arg));
    if (item && spend(item.price)) {
      G.run.deck.push(item.inst);
      G.shop.cards = G.shop.cards.filter((x) => x !== item);
      banner(`${CARDS[item.inst.id].name} added`);
    }
    render();
  },
  'shop-relic'() {
    if (G.shop.relic && spend(G.shop.relicPrice)) {
      grantRelic(G.shop.relic);
      banner(RELICS[G.shop.relic].name);
      G.shop.relic = null;
    }
    render();
  },
  'shop-heal'() { if (spend(35)) { heal(18); sfx.heal(); } render(); },
  'shop-remove'() { G.screen = 'remove'; render(); },
  'remove-card'(arg) {
    if (spend(50)) {
      G.run.deck = G.run.deck.filter((c) => c.uid !== Number(arg));
      banner('Card removed');
      G.screen = 'shop';
    }
    render();
  },
  'leave-shop'() { G.screen = 'shop'; render(); },
  'take-treasure'() { grantRelic(G.treasureRelic); sfx.coin(); backToMap(); },
  leave() { backToMap(); },
  noop() {},
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el.dataset.arg);
});

// Pointer polish: 3D tilt + shine on cards, press ring + tick on controls,
// volume slider, and drag-a-card-onto-an-enemy play.
document.addEventListener('pointermove', (e) => {
  const card = e.target.closest?.('.card');
  if (!card || reducedMotion()) return;
  const r = card.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  card.style.setProperty('--ry', `${(px - 0.5) * 14}deg`);
  card.style.setProperty('--rx', `${(0.5 - py) * 11}deg`);
  card.style.setProperty('--mx', `${px * 100}%`);
  card.style.setProperty('--my', `${py * 100}%`);
});
document.addEventListener('pointerout', (e) => {
  const card = e.target.closest?.('.card');
  if (card && !card.contains(e.relatedTarget)) {
    card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
  }
});
document.addEventListener('pointerdown', (e) => {
  const control = e.target.closest?.('button, .foe.targetable');
  if (!control) return;
  if (control.disabled) { denied(control); return; }
  sfx.press();
  if (!reducedMotion()) {
    const ring = document.createElement('span');
    ring.className = 'press-ring';
    ring.style.left = `${e.clientX}px`; ring.style.top = `${e.clientY}px`;
    fx.appendChild(ring);
    setTimeout(() => ring.remove(), 550);
  }
});
document.addEventListener('input', (e) => {
  if (e.target.matches?.('[data-volume]')) setVolume(Number(e.target.value) / 100);
});
document.addEventListener('change', (e) => {
  if (e.target.matches?.('[data-volume]')) { sfx.click(); render(); }
});
let dragUid = null;
document.addEventListener('dragstart', (e) => {
  const el = e.target.closest?.('.hand .card[data-action="card"]');
  const c = G.combat;
  if (!el || !c || c.busy) return;
  const card = c.hand.find((h) => h.uid === Number(el.dataset.arg));
  if (!card) return;
  if (cardView(card).cost > c.energy) { e.preventDefault(); banner('Not enough Energy'); denied(el); return; }
  dragUid = card.uid;
  if (cardView(card).target && c.enemies.length > 1) c.selected = card.uid; // no re-render mid-drag
  document.body.classList.add('dragging');
  document.querySelectorAll('.foe').forEach((f) => f.classList.add('drag-target'));
  e.dataTransfer?.setData('text/plain', String(card.uid));
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  sfx.select();
});
document.addEventListener('dragover', (e) => {
  if (dragUid == null) return;
  const foe = e.target.closest?.('.foe');
  if (foe) { e.preventDefault(); foe.classList.add('drag-over'); }
  else if (e.target.closest?.('.arena, .handbar')) e.preventDefault();
});
document.addEventListener('dragleave', (e) => e.target.closest?.('.drag-over')?.classList.remove('drag-over'));
document.addEventListener('drop', (e) => {
  if (dragUid == null) return;
  e.preventDefault();
  const uid = dragUid; dragUid = null;
  document.body.classList.remove('dragging');
  const foe = e.target.closest?.('.foe');
  const c = G.combat;
  const card = c?.hand.find((h) => h.uid === uid);
  if (!card) { render(); return; }
  if (foe && cardView(card).target) {
    const target = c.enemies.find((en) => en.uid === Number(foe.dataset.arg))
      || c.enemies[[...document.querySelectorAll('.foe')].indexOf(foe)];
    if (target) { playCard(card, target); return; }
  }
  if (!cardView(card).target) { playCard(card, c.enemies[0] || null); return; }
  c.selected = uid; render(); // dropped nowhere useful: leave it selected
});
document.addEventListener('dragend', () => {
  if (dragUid != null) { dragUid = null; document.body.classList.remove('dragging'); render(); }
});

document.addEventListener('keydown', (event) => {
  if (event.target.closest?.('input, textarea, select')) return;
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); render(); return; }
  if (key === '+' || key === '=') { setVolume(getVolume() + 0.1); render(); return; }
  if (key === '-') { setVolume(getVolume() - 0.1); render(); return; }
  if (event.key === 'Escape' && G.modal) { G.modal = ''; render(); return; }
  if ((event.key === 'Enter' || event.key === ' ') && event.target.closest?.('.foe.targetable')) {
    event.preventDefault();
    actions.enemy(event.target.closest('.foe.targetable').dataset.arg);
    return;
  }
  if (G.screen !== 'combat' || !G.combat || G.combat.busy) return;
  if (event.key === 'Enter') endTurn();
  else if (event.key === 'Escape') { G.combat.selected = null; sfx.deselect(); render(); }
  else if (/^[1-9]$/.test(event.key)) {
    const card = G.combat.hand[Number(event.key) - 1];
    if (card) clickCard(card.uid);
  }
});

/* ---------------- screenshot states (real game states, seeded) ---------------- */
function setupShot(name) {
  newRun(G.seed);
  const run = G.run;
  run.gold = 87;
  if (name === 'map') {
    run.relics = ['stoneSkin', 'emberCharm'];
    run.deck.push(inst('cinderArc'), inst('aegisVeil', true), inst('twinSparks'));
    run.hp = 62;
    let current = null;
    for (let floor = 0; floor <= 2; floor++) {
      const node = run.map.nodes.find((n) => n.floor === floor &&
        (!current || run.map.edges.some((e) => e[0] === current.id && e[1] === n.id)));
      if (node) { node.done = true; current = node; }
    }
    if (current) { run.currentNodeId = current.id; run.floor = current.floor; }
    G.screen = 'map';
    return;
  }
  if (name === 'reward') {
    run.hp = 57; run.floor = 2; run.relics = ['stoneSkin'];
    run.deck.push(inst('cinderArc'), inst('secondWind'));
    G.reward = { gold: 24, relic: 'siphonWick',
      cards: [inst('supernova'), inst('innerFurnace'), inst('perfectGuard')] };
    grantRelic('siphonWick');
    G.screen = 'reward';
    return;
  }
  // combat and boss share a rich mid-fight state
  run.hp = name === 'boss' ? 68 : 62;
  run.floor = name === 'boss' ? 8 : 3;
  run.relics = ['stoneSkin', 'emberCharm', 'swiftWick'];
  run.deck.push(inst('cinderArc', true), inst('sweepFlame'), inst('aegisVeil'),
                inst('twinSparks'), inst('borrowedHour'), inst('oilSlick'));
  const foes = name === 'boss'
    ? [spawnEnemy(run.rng, 'ninthKeeper'), spawnEnemy(run.rng, 'cinderImp')]
    : [spawnEnemy(run.rng, 'stoneWarden'), spawnEnemy(run.rng, 'cinderImp'), spawnEnemy(run.rng, 'veilWraith')];
  foes.forEach(chooseIntent);
  if (name !== 'boss') {
    foes[0].hp = 38; foes[0].burn = 4; foes[0].vuln = 2; foes[0].block = 6;
    foes[1].hp = 21; foes[1].strength = 2;
    foes[2].hp = 29; foes[2].weak = 1;
  } else { foes[0].hp = 112; foes[0].burn = 3; foes[1].hp = 18; }
  G.combat = {
    nodeType: name === 'boss' ? 'boss' : 'battle', enemies: foes, turn: 3, busy: false, selected: null,
    drawPile: run.deck.slice(0, 7), discard: run.deck.slice(7, 10), exhaust: [inst('glassShard')],
    hand: [inst('cinderArc', true), inst('sweepFlame'), inst('aegisVeil'), inst('twinSparks'), inst('borrowedHour')],
    powersInPlay: [], energy: 2, maxEnergy: 3, block: 9, strength: 1, weak: 0, vuln: 0,
    powers: { plating: 0, wildfire: 0, emberHeart: false },
    log: ['You play <b>Kindle</b>.', '🔥 Burn sears <b>Stone Warden</b> for <b>4</b>.',
          '<b>Cinder Imp</b> hits you for <b>7</b>.', '— Turn 3 —',
          'You play <b>Oil Slick</b>: Stone Warden is Vulnerable.'],
  };
  if (name === 'boss') G.combat.log = ['The Keeper raises the Ninth Lantern.',
    'You play <b>Kindle</b>.', '🔥 Burn sears the <b>Keeper</b> for <b>3</b>.', '— Turn 3 —'];
  G.screen = 'combat';
}

const params = new URLSearchParams(location.search);
G.seed = Number(params.get('seed')) || Math.floor(Math.random() * 900000) + 1000;
const shot = params.get('shot');
if (shot) setupShot(shot);
render();
