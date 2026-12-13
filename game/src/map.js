// The descent: 8 floors of branching rooms, then the Ninth Lantern.
// Three wandering paths guarantee every room shown can actually be reached.
import { pick, randInt } from './rng.js';

export const NODE_INFO = {
  battle:   { icon: '⚔️', label: 'Battle' },
  elite:    { icon: '💀', label: 'Elite' },
  event:    { icon: '❓', label: 'Mystery' },
  rest:     { icon: '🔥', label: 'Rest' },
  shop:     { icon: '🛒', label: 'Shop' },
  treasure: { icon: '💎', label: 'Treasure' },
  boss:     { icon: '🏮', label: 'The Ninth Lantern' },
};

const FLOORS = 8;
const LANES = 4;

function nodeType(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return rng() < 0.65 ? 'rest' : 'battle';
  const roll = rng();
  if (floor >= 2 && roll < 0.14) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.40) return 'rest';
  if (roll < 0.50) return 'shop';
  if (roll < 0.58) return 'treasure';
  return 'battle';
}

export function generateMap(rng) {
  const nodes = new Map(); // "floor,lane" -> node
  const edges = [];        // [fromKey, toKey]
  const key = (f, l) => `${f},${l}`;
  const ensure = (f, l) => {
    if (!nodes.has(key(f, l))) {
      nodes.set(key(f, l), {
        id: key(f, l), floor: f, lane: l, type: nodeType(rng, f),
        x: 14 + l * 24 + randInt(rng, -2, 2), // percent across the board
        y: 89 - f * 9.6,                      // percent down the board
        done: false,
      });
    }
    return nodes.get(key(f, l));
  };
  for (let path = 0; path < 3; path++) {
    let lane = randInt(rng, 0, LANES - 1);
    ensure(0, lane);
    for (let f = 1; f < FLOORS; f++) {
      const next = Math.max(0, Math.min(LANES - 1, lane + randInt(rng, -1, 1)));
      ensure(f, next);
      const edge = [key(f - 1, lane), key(f, next)];
      if (!edges.some((e) => e[0] === edge[0] && e[1] === edge[1])) edges.push(edge);
      lane = next;
    }
  }
  const boss = {
    id: 'boss', floor: FLOORS, lane: 1.5, type: 'boss', x: 50, y: 6, done: false,
  };
  nodes.set('boss', boss);
  for (const n of nodes.values()) {
    if (n.floor === FLOORS - 1) edges.push([n.id, 'boss']);
  }
  return { nodes: [...nodes.values()], edges, floors: FLOORS };
}

export function reachableFrom(map, currentId) {
  if (!currentId) return map.nodes.filter((n) => n.floor === 0).map((n) => n.id);
  return map.edges.filter((e) => e[0] === currentId).map((e) => e[1]);
}

export { pick };
