// All screens as HTML strings. main.js owns state and binds clicks through
// data-action attributes, so rendering stays a pure view of the game.
import { cardView, RELICS } from './cards.js';
import { enemyArt, heroArt } from './enemies.js';
import { intentLabel } from './combat.js';
import { NODE_INFO, reachableFrom } from './map.js';
import { isMuted, getVolume } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(inst, { action = 'card', playable = true, selected = false, keyHint = '', index = 0 } = {}) {
  const v = cardView(inst);
  const cls = ['card', v.rarity, playable ? '' : 'unplayable', selected ? 'selected' : '', 'dealt'].join(' ');
  const plain = v.html.replace(/<[^>]+>/g, '');
  return `<button type="button" class="${cls}" data-action="${action}" data-arg="${inst.uid ?? inst.id}"
      data-rarity="${v.rarity}" style="--deal:${index * 65}ms"
      ${action === 'card' ? `draggable="${playable}" aria-pressed="${selected}"` : ''}
      aria-disabled="${!playable}"
      aria-label="${esc(v.name)}, ${v.type}, cost ${v.cost} energy. ${esc(plain)}${playable ? '' : ' Not enough energy.'}"
      title="${esc(v.name)} — ${esc(v.type)}">
    <span class="cost">${v.cost}</span>
    <span class="cname">${esc(v.name)}</span>
    <span class="cart">${v.icon}</span>
    <span class="ctype">${v.type}${v.exhaust ? ' · Exhaust' : ''}</span>
    <span class="ctext">${v.html}</span>
    ${keyHint ? `<span class="key" aria-hidden="true">press ${keyHint}</span>` : ''}
  </button>`;
}

export function topBar(run) {
  const pct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) =>
    `<span class="relic" tabindex="0" role="img"
      aria-label="Relic: ${esc(RELICS[id].name)}. ${esc(RELICS[id].text)}"
      title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  return `<div class="topbar">
    <span class="brand">🏮 Lanterns of the Hollow Deep</span>
    <span class="hpwrap${pct <= 25 ? ' low' : ''}"><span class="stat">❤️ <b>${run.hp}/${run.maxHp}</b></span>
      <span class="hpbar" role="progressbar" aria-label="Your health" aria-valuemin="0"
        aria-valuemax="${run.maxHp}" aria-valuenow="${Math.max(0, run.hp)}">
        <span class="hpfill" style="width:${pct}%"></span></span></span>
    <span class="stat">🪙 <b>${run.gold}</b> gold</span>
    <span class="stat">🗺️ Floor <b>${Math.min(run.floor + 1, 9)}/9</b></span>
    <button class="iconbtn" data-action="deck" aria-label="View your deck, ${run.deck.length} cards">🂠 Deck (${run.deck.length})</button>
    <span class="relics">${relics}</span>
    <label class="volume" title="Sound volume">♪
      <input type="range" data-volume min="0" max="100" step="5"
        value="${Math.round(getVolume() * 100)}" aria-label="Sound volume">
    </label>
    <button class="iconbtn" data-action="mute" aria-pressed="${isMuted()}"
      aria-label="${isMuted() ? 'Unmute sound' : 'Mute sound'} (M)" title="Sound on/off (M)">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

export function titleScreen(seed) {
  return `<div class="titlewrap">
    <div class="lanterns" aria-hidden="true">🏮 🕯️ 🏮</div>
    <h1 class="title">Lanterns of<br>the Hollow Deep</h1>
    <p class="subtitle">A roguelike deckbuilder. Carry your light down eight floors of drowned
      stone, build a deck of ember and tide, and take the Ninth Lantern from its Keeper.</p>
    <button class="bigbtn" data-action="start">▶ Begin the descent</button>
    <button class="ghostbtn" data-action="howto">How to play</button>
    <p class="subtitle" style="font-size:14px">Run seed ${seed} · keyboard: 1–9 play a card, Enter ends the turn, M mutes · drag cards onto enemies</p>
  </div>`;
}

export function howtoModal() {
  return `<div class="modal"><div class="panel howto" role="dialog" aria-modal="true" aria-label="How to play">
    <h2 style="color:var(--gold);font-variant:small-caps">How to play</h2>
    <ul>
      <li><b>Map:</b> pick a glowing room each floor. ⚔️ battle, 💀 elite (better loot), ❓ mystery,
        🔥 rest (heal or upgrade a card), 🛒 shop, 💎 treasure. The 🏮 at the top is the boss.</li>
      <li><b>Combat:</b> you have <b>3 Energy</b> and draw <b>5 cards</b> each turn. Click a card to play it;
        attacks then ask you to click an enemy. Keys <b>1–9</b> select cards, <b>Enter</b> ends the turn.</li>
      <li><b>Intents:</b> the badge over each enemy is exactly what it will do next — plan your Block around it.
        Block absorbs damage, then fades at the start of your next turn.</li>
      <li><b>Statuses:</b> 🔥 Burn damages each turn then fades · Vulnerable = +50% damage taken ·
        Weak = −25% damage dealt · Strength adds to every attack hit.</li>
      <li><b>Build:</b> after each victory add 1 of 3 cards (or skip — a lean deck draws its best cards more often).
        Elites and treasure grant relics with permanent powers. Die, and the run ends; win, and the Deep is lit.</li>
    </ul>
    <div class="centerrow"><button class="bigbtn" data-action="close-modal">Back</button></div>
  </div></div>`;
}

export function mapScreen(run) {
  const open = new Set(reachableFrom(run.map, run.currentNodeId));
  const byId = new Map(run.map.nodes.map((n) => [n.id, n]));
  const lines = run.map.edges.map(([a, b]) => {
    const n1 = byId.get(a), n2 = byId.get(b);
    const live = open.has(b) && (run.currentNodeId === a || !run.currentNodeId);
    return `<line x1="${n1.x}%" y1="${n1.y}%" x2="${n2.x}%" y2="${n2.y}%"
      stroke="${live ? '#39d0c4' : '#3c4c70'}" stroke-width="${live ? 4 : 2.5}"
      stroke-dasharray="7 6" opacity="${live ? 0.95 : 0.55}"/>`;
  }).join('');
  const nodes = run.map.nodes.map((n) => {
    const info = NODE_INFO[n.type];
    const cls = ['node', n.type, n.done ? 'done' : '', run.currentNodeId === n.id ? 'here' : '',
                 open.has(n.id) && !n.done ? 'open' : ''].join(' ');
    const state = n.done ? 'visited' : open.has(n.id) ? 'available' : 'not yet reachable';
    return `<button type="button" class="${cls}" style="left:${n.x}%;top:${n.y}%;--deal:${n.floor * 55}ms"
      ${open.has(n.id) && !n.done ? `data-action="node" data-arg="${n.id}"` : 'disabled'}
      ${run.currentNodeId === n.id ? 'aria-current="true"' : ''}
      aria-label="Floor ${n.floor + 1}: ${info.label}, ${state}"
      title="${info.label}">${n.done ? '✓' : info.icon}${n.type === 'boss' ? `<small>${info.label}</small>` : ''}</button>`;
  }).join('');
  return `${topBar(run)}
    <div class="mapwrap">
      <div class="maphead">The Descent</div>
      <div class="mapsub">Choose a glowing room. Every path ends at the Keeper of the Ninth Lantern.<br>
      ⚔️ Battle &nbsp; 💀 Elite &nbsp; ❓ Mystery &nbsp; 🔥 Rest &nbsp; 🛒 Shop &nbsp; 💎 Treasure</div>
      <div class="mapboard"><svg class="edges">${lines}</svg>${nodes}</div>
    </div>`;
}

function statusChips(e) {
  const chips = [];
  if (e.block > 0) chips.push(`<span class="chip good">🛡️ ${e.block} Block</span>`);
  if (e.strength > 0) chips.push(`<span class="chip bad">💪 +${e.strength} Strength</span>`);
  if (e.burn > 0) chips.push(`<span class="chip bad">🔥 ${e.burn} Burn</span>`);
  if (e.vuln > 0) chips.push(`<span class="chip bad">🎯 ${e.vuln} Vulnerable</span>`);
  if (e.weak > 0) chips.push(`<span class="chip good">🌀 ${e.weak} Weak</span>`);
  return chips.join('');
}

export function combatScreen(run, combat) {
  const targeting = combat.selected != null;
  const foes = combat.enemies.map((e) => {
    const intent = intentLabel(e, combat.vuln);
    const pct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
    return `<div class="foe ${targeting ? 'targetable' : ''} ${e.justHit ? 'hit' : ''}"
        ${targeting ? `data-action="enemy" data-arg="${e.uid}" role="button" tabindex="0"` : ''}
        aria-label="${esc(e.name)}, ${Math.max(0, e.hp)} of ${e.maxHp} health. Intent: ${esc(intent.text)}${targeting ? '. Activate to target with the selected card.' : ''}">
      <div class="intent ${intent.calm ? 'calm' : ''}">${intent.text}</div>
      <div class="art">${enemyArt(e.art, e.hue)}</div>
      <div class="foename">${esc(e.name)}</div>
      <div class="foehp${pct <= 30 ? ' low' : ''}" role="progressbar" aria-label="${esc(e.name)} health"
        aria-valuemin="0" aria-valuemax="${e.maxHp}" aria-valuenow="${Math.max(0, e.hp)}">
        <div class="fill" style="width:${pct}%"></div><span>${Math.max(0, e.hp)} / ${e.maxHp} HP</span></div>
      <div class="chips">${statusChips(e)}</div>
    </div>`;
  }).join('');
  const heroChips = [
    combat.block > 0 ? `<span class="chip good">🛡️ ${combat.block} Block</span>` : '',
    combat.strength > 0 ? `<span class="chip good">💪 +${combat.strength} Strength</span>` : '',
    combat.weak > 0 ? `<span class="chip bad">🌀 ${combat.weak} Weak</span>` : '',
    combat.vuln > 0 ? `<span class="chip bad">🎯 ${combat.vuln} Vulnerable</span>` : '',
    combat.powers.plating ? `<span class="chip good">🌳 Ironbark ${combat.powers.plating}</span>` : '',
    combat.powers.wildfire ? `<span class="chip good">🔆 Wildfire</span>` : '',
    combat.powers.emberHeart ? `<span class="chip good">❤️‍🔥 Ember Heart</span>` : '',
  ].join('');
  const hand = combat.hand.map((inst, i) => {
    const v = cardView(inst);
    return cardHtml(inst, {
      playable: v.cost <= combat.energy,
      selected: combat.selected === inst.uid,
      keyHint: String(i + 1), index: i,
    });
  }).join('');
  const log = combat.log.slice(-7).map((line) => `<div>${line}</div>`).join('');
  return `${topBar(run)}
  <div class="arena">
    <div class="floorline"></div>
    <div class="foes">${foes}</div>
    <div class="hero" aria-label="The Lantern Keeper, ${run.hp} of ${run.maxHp} health, ${combat.block} Block, ${combat.energy} energy">
      <div class="art">${heroArt()}</div>
      <div class="heroname">The Lantern Keeper</div>
      <div class="chips">${heroChips}</div></div>
    <div class="log">${log}</div>
  </div>
  <div class="handbar">
    <div class="energy"><div class="orb${combat.energy === 0 ? ' spent' : ''}" role="img"
      aria-label="${combat.energy} of ${combat.maxEnergy} energy">${combat.energy}/${combat.maxEnergy}</div><small>Energy</small></div>
    <div class="piles">
      <button class="pile" data-action="pile" data-arg="draw" aria-label="View draw pile">🂠 Draw pile <b>${combat.drawPile.length}</b></button>
      <button class="pile" data-action="pile" data-arg="discard" aria-label="View discard pile">♻️ Discard <b>${combat.discard.length}</b></button>
      <button class="pile" data-action="pile" data-arg="exhaust" aria-label="View exhausted cards">🔥 Exhaust <b>${combat.exhaust.length}</b></button>
    </div>
    <div class="hand">${hand || '<p class="subtitle">No cards in hand — end the turn.</p>'}</div>
    <div class="endturn">
      <button class="bigbtn${combat.busy ? ' busy' : ''}" data-action="endturn"
        aria-label="End your turn (Enter)" ${combat.busy ? 'disabled' : ''}>${combat.busy ? 'Enemy turn…' : 'End Turn ▶'}</button>
      <small>Turn ${combat.turn} · Enter</small>
    </div>
  </div>`;
}

export function rewardScreen(run, reward) {
  const cards = reward.cards.map((inst, i) => cardHtml(inst, { action: 'reward-card', index: i })).join('');
  return `${topBar(run)}
  <div class="screenhead"><h2>Victory!</h2>
    <p>You gain <span class="price">🪙 ${reward.gold} gold</span>${reward.relic ? ` and the relic <b>${RELICS[reward.relic].icon} ${esc(RELICS[reward.relic].name)}</b> — ${esc(RELICS[reward.relic].text)}` : ''}.
    Add one card to your deck:</p></div>
  <div class="choices">${cards}</div>
  <div class="centerrow"><button class="ghostbtn" data-action="skip-reward">Skip — keep the deck lean</button></div>`;
}

export function restScreen(run) {
  const heal = Math.round(run.maxHp * 0.3);
  return `${topBar(run)}
  <div class="screenhead"><h2>🔥 A Quiet Landing</h2>
    <p>Your lantern steadies. Rest, or hone a card by its light?</p></div>
  <div class="choices">
    <button class="choicebtn" data-action="rest-heal"><h3>🛌 Rest</h3>Heal <b>${heal} HP</b> (30% of max). You are at ${run.hp}/${run.maxHp}.</button>
    <button class="choicebtn" data-action="rest-upgrade"><h3>⚒️ Upgrade a card</h3>Choose a card to strengthen forever — more damage, more Block, brighter fire.</button>
  </div>`;
}

export function upgradeScreen(run) {
  const cards = run.deck.filter((c) => !c.up)
    .map((inst, i) => cardHtml({ ...inst, up: true }, { action: 'upgrade-card', index: i })).join('');
  return `${topBar(run)}
  <div class="screenhead"><h2>⚒️ Choose a card to upgrade</h2><p>Shown as it will become.</p></div>
  <div class="deckgrid">${cards || '<p class="subtitle">Every card is already upgraded.</p>'}</div>
  <div class="centerrow"><button class="ghostbtn" data-action="leave">Back</button></div>`;
}

export function eventScreen(run, event) {
  const choices = event.choices.map((c, i) =>
    `<button class="choicebtn" data-action="event-choice" data-arg="${i}"><h3>${esc(c.label)}</h3>${esc(c.detail)}</button>`).join('');
  return `${topBar(run)}
  <div class="screenhead"><h2>${event.icon} ${esc(event.title)}</h2><p style="max-width:720px;margin:8px auto">${esc(event.text)}</p></div>
  <div class="choices">${choices}</div>`;
}

export function shopScreen(run, shop) {
  const cards = shop.cards.map((item) => `
    <div style="text-align:center">${cardHtml(item.inst, { action: 'shop-card', index: shop.cards.indexOf(item) })}
    <div class="price" style="margin-top:8px">🪙 ${item.price}</div></div>`).join('');
  const relic = shop.relic ? `<button class="choicebtn" data-action="shop-relic">
      <h3>${RELICS[shop.relic].icon} ${esc(RELICS[shop.relic].name)}</h3>${esc(RELICS[shop.relic].text)}
      <div class="price">🪙 ${shop.relicPrice}</div></button>` : '';
  return `${topBar(run)}
  <div class="screenhead"><h2>🛒 The Drowned Market</h2>
    <p>“Light for coin, keeper.” You hold <span class="price">🪙 ${run.gold}</span>.</p></div>
  <div class="choices">${cards}</div>
  <div class="choices">${relic}
    <button class="choicebtn" data-action="shop-heal"><h3>💛 Warm meal</h3>Heal 18 HP.<div class="price">🪙 35</div></button>
    <button class="choicebtn" data-action="shop-remove"><h3>✂️ Trim the deck</h3>Remove a card forever.<div class="price">🪙 50</div></button>
  </div>
  <div class="centerrow"><button class="bigbtn" data-action="leave">Leave the market</button></div>`;
}

export function removeScreen(run) {
  const cards = run.deck.map((inst, i) => cardHtml(inst, { action: 'remove-card', index: i })).join('');
  return `${topBar(run)}
  <div class="screenhead"><h2>✂️ Remove a card</h2><p>It burns away to nothing. (🪙 50)</p></div>
  <div class="deckgrid">${cards}</div>
  <div class="centerrow"><button class="ghostbtn" data-action="leave-shop">Back to the market</button></div>`;
}

export function treasureScreen(run, relicId) {
  const relic = RELICS[relicId];
  return `${topBar(run)}
  <div class="screenhead"><h2>💎 A Sunken Cache</h2>
    <p>Inside, dry as a held breath: <b>${relic.icon} ${esc(relic.name)}</b> — ${esc(relic.text)}</p></div>
  <div class="centerrow"><button class="bigbtn" data-action="take-treasure">Take it and climb on</button></div>`;
}

export function endScreen(run, won) {
  const s = run.stats;
  return `<div class="titlewrap">
    <div class="lanterns">${won ? '🏮 ✨ 🏮' : '🕯️'}</div>
    <h1 class="title" style="font-size:52px">${won ? 'The Deep Is Lit' : 'Your Light Goes Out'}</h1>
    <p class="subtitle">${won
      ? 'The Keeper bows, and the Ninth Lantern is yours. Every drowned stair glows behind you.'
      : `The Hollow Deep keeps another lantern. You reached floor ${Math.min(run.floor + 1, 9)} of 9.`}</p>
    <div class="panel" style="min-width:340px">
      <p class="stat">⚔️ Battles won <b>${s.battles}</b></p>
      <p class="stat">🂠 Cards played <b>${s.cardsPlayed}</b></p>
      <p class="stat">🗺️ Rooms visited <b>${s.rooms}</b></p>
      <p class="stat">🂠 Final deck <b>${run.deck.length} cards</b> · ${run.relics.length} relics</p>
      <p class="stat">🌱 Seed <b>${run.seed}</b></p>
    </div>
    <button class="bigbtn" data-action="restart">▶ New descent</button>
  </div>`;
}

export function deckModal(title, cards) {
  const grid = cards.map((inst, i) => cardHtml(inst, { action: 'noop', index: i })).join('');
  return `<div class="modal"><div class="panel" role="dialog" aria-modal="true" aria-label="Card list">
    <h2 style="color:var(--gold);font-variant:small-caps">${esc(title)} (${cards.length})</h2>
    <div class="deckgrid">${grid || '<p class="subtitle">Empty.</p>'}</div>
    <div class="centerrow"><button class="bigbtn" data-action="close-modal">Close</button></div>
  </div></div>`;
}
