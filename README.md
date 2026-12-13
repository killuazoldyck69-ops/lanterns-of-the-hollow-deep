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

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. To build the
make.fun hand-in dossier: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=3kn0y4p4&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
