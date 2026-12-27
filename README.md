# lanterns-of-the-hollow-deep

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/saffattestnet/lanterns-of-the-hollow-deep/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/saffattestnet/lanterns-of-the-hollow-deep/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Lanterns of the Hollow Deep** is a complete roguelike deckbuilder that runs
offline in a desktop browser from its own static files. You are the Lantern
Keeper, descending eight branching floors of drowned stone to take the Ninth
Lantern from its Keeper. Build a deck of ember, tide and smoke cards; read
enemy intents and plan your Block; rest, shop, gamble with an eel, collect
relics, upgrade cards — and die, and the run ends.

Features: branching room map (battles, elites, mysteries, rests, shops,
treasure, boss), 25 cards with Burn / Vulnerable / Weak / Strength synergies,
11 hand-drawn SVG enemies with honest intent badges, card rewards, upgrades,
relics, events, a shop, synthesized sound effects, seeded runs, and full
keyboard play (1–9 select a card, Enter ends the turn). No libraries, no
network requests — plain HTML, CSS and ES modules under `game/`.

## Screenshots

| Combat | Map |
|---|---|
| ![Combat: enemy intents, hand and energy orb](screenshots/1-combat.jpg) | ![The branching descent map](screenshots/2-map.jpg) |
| ![Card reward after victory](screenshots/3-reward.jpg) | ![The Keeper of the Ninth Lantern](screenshots/4-boss.jpg) |

## Polish & accessibility

Every interaction answers back: cards deal in staggered, tilt in 3D toward
the pointer with a moving shine, and lift/glow on hover, focus and selection
(rares smoulder gold); enemies idle-bob, flash and shake when hit, and glow
as drag targets; damage, Block, Burn and healing burst into particles with
floating numbers, heavy hits shake the arena, illegal plays shake the card
with a low buzz, and turn banners mark the phase change. You can click **or
drag** a card onto an enemy (or anywhere to cast a non-target card), and map
rooms pop in floor by floor with the reachable path pulsing teal. Sound is
layered WebAudio synthesis (oscillators plus filtered noise, slight detune
so repeats never sound identical) through one master gain: the ♪ slider,
`M`, and `+`/`-` control volume/mute, and both persist between visits.
Keyboard play covers 1–9, Enter (end turn / confirm target), Esc and M;
focus rings, ARIA labels, health/energy progressbars, dialog semantics,
low-HP warning vignette, responsive layouts down to phone widths, and
`prefers-reduced-motion` support (particles, shake and tilt switch off) are
built in. Still zero libraries and zero network requests — every effect is
hand-rolled CSS/JS/WebAudio.

## Run it

On GitHub Pages the repository root plays the game directly: the polished
root `index.html` embeds `game/index.html` full-screen (forwarding any
`?seed=` query), with a direct link as fallback.

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. To build the
make.fun hand-in dossier: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=3kn0y4p4&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
