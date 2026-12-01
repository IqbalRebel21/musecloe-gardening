# 🌻 Sunpetal Garden

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/IqbalRebel21/musecloe-gardening/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/IqbalRebel21/musecloe-gardening/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete gardening game for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Grow a garden through four seasons — 20 days, 6 crops, one harvest basket.

## How to play

- **🌱 Plant** — click a seed in the pouch, then click a bed. Keys `Q/W/E/R/T/Y` pick seeds.
- **💧 Water** — watered beds grow overnight; a bed watered twice stays moist for two nights. The can holds 10 (20 with the copper can); refill it at the well.
- **🧺 Harvest** — ripe crops sell for coins. Each season rewards one crop: it grows an extra step a night and sells for +50%.
- **🐞 Pests** — aphids appear overnight; click them to squash them before they kill a plant in two nights.
- **✿ Compost** — one bag feeds a plant for +1 growth every night.
- **🛒 Shop** — copper can, compost, a scarecrow (pests half as often), and a sprinkler that waters the four middle beds every night.
- **🌙 End day** — `Space` ends the day; soil and water carry between days, so plan ahead.

Four seasons × five days: Spring rewards Strawberry, Summer Tomato, Autumn Pumpkin, Winter Frostberry. After day 20 you get a grade (S/A/B/C) for coins earned.

## Run it

```sh
node serve.ts
# open http://localhost:8080/game/
```

No build step, no network requests: plain static files under `game/`, ES modules only, sounds are WebAudio bleeps.

## Layout

- `game/index.html` — the page (1280×800 canvas)
- `game/src/config.js` — crops, seasons, shop, layout numbers
- `game/src/world.js` — the rules: planting, watering, growth, pests, seasons, economy
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — mouse + keyboard mapped to actions
- `game/src/audio.js` — WebAudio sound effects
- `game/src/shots.js` — screenshot staging (`?shot=day|plant|harvest|season`)
- `game/src/random.js` — seeded randomness
- `game/src/main.js` — boot + game loop
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
