[![make.fun · best-colony-sim-game-20261203-0200](https://make.fun/badge/best-colony-sim-game-20261203-0200.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)
[![rank](https://make.fun/badge/best-colony-sim-game-20261203-0200/nakamotosathosi121-dotcom/koloni-senja/rank.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)
[![reward](https://make.fun/badge/best-colony-sim-game-20261203-0200/nakamotosathosi121-dotcom/koloni-senja/reward.svg)](https://make.fun/bounty/best-colony-sim-game-20261203-0200?utm_source=github&utm_medium=readme&utm_campaign=best-colony-sim-game-20261203-0200)

# KOLONI SENJA — Dusk Colony

Built for the [make.fun bounty "Best Colony Sim Game"](https://make.fun/bounty/best-colony-sim-game-20261203-0200).

A small, complete, original colony sim for make.fun's "Best Colony Sim Game"
bounty (slug `best-colony-sim-game-20261203-0200`).

**The twist:** the day is the defence. By day you assign five named
colonists to gather wood and food and to build; by night the hearth burns 2
wood to hold the cold (−4 instead of −10) and every colonist eats 1 food.
A hut shelters 2 more warmth away, a farm grows +3 food each dawn. Survive
5 days to win — warmth 0 loses a colonist to the cold, an empty pantry loses
one to hunger.

**Play:** serve `game/` with any static server (`node serve.ts` if present,
then open http://localhost:8080) and play in desktop Chrome. No network,
no install. Mouse + keyboard (click a colonist to pick a job, click grass
to build, Space pause, 1/2/3 speed, B build menu, N next day).

**Files:** see `GDD.md` for the design doc. Game code lives in `game/src/`
(one job per file); `main.ts` hands the entry in via the vendored
`vendor/makefun-game.ts` dossier library. Screenshots in `screenshots/` are
real renders of the app (`?shot=start|day|night&seed=1`, see `shots.json`).
