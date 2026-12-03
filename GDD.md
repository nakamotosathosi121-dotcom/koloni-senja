# GDD — KOLONI SENJA (Dusk Colony)

## One sentence
A tiny dusk colony: assign colonists to gather wood and food by day — because
at night the warmth drains, and what you did by day decides who survives.

## Core loop (one day, ~60 s at 1x)
1. DAY: click a colonist → pick a job (Gather Wood / Gather Food / Build).
   The colonist teleports to the job's tile and works with a progress bar
   (scope-cut: no pathfinding). A trip takes ~8 s and pays +2 wood or food.
2. Click a grass tile → BUILD menu → build a Pondok / Ladang / Perapian /
   Gudang (wood/food cost, a builder finishes it in ~6 s).
3. NIGHT (automatic): the hearth burns 2 wood to hold the cold (−4 instead
   of −10), every colonist eats 1 food, huts shelter 2 warmth each (max 2).
   The night report shows the drain: WOOD −2, FOOD −5, WARMTH −4.
4. Next dawn: farms pay +3 food each, a tree and a bush regrow. 5 days total.

## Win / lose
- WIN: survive 5 nights → "COLONY THRIVES" + final score.
- LOSE: all colonists gone. One leaves per night of hunger (food shortfall)
  or cold (warmth 0) — with the reason shown, so the loss is predictable.
- Score: nights survived x100 + colonists alive x50 + wood + food in stock.

## Economy (per day)
- Resources: WOOD and FOOD, cap 20 (40 with a Store). Survival meter:
  WARMTH 0–100, starts at 100.
- Gather: 1 trip ~8 s → +2 wood (tree) / +2 food (bush). Farm: +3 food/dawn.
- Night: warmth −10 (no lit hearth) or −4 (hearth lit, burns 2 wood);
  food −1 per living colonist; hut −2 drain/night each (max 2 counted).
- Buildings (cost): Pondok 6 wood; Ladang 4 wood + 2 food; Perapian 4 wood;
  Gudang 6 wood.
- Balancing: 5 colonists eat 5 food/night, so the player must staff ≥2
  foragers or build a Farm before day 3, or colonists start leaving. The
  hearth saves 6 warmth/night for 2 wood — a real choice (wood for buildings
  vs wood for fire). Cap 20 forces spending or a Store.

## Controls
- Mouse: click colonist → job picker; click tree/bush with a colonist
  selected → that job; click grass → build menu; click a building in the
  menu → build it. Keyboard: Space pause, 1/2/3 speed, B build menu,
  N next day, Esc deselect. All controls are written on the start screen
  and the bottom bar of the main screen.

## Screens (for the judge: every rule is visible in the screenshots)
1. START: big title "KOLONI SENJA", subtitle, 4 numbered rules + controls,
   the dimmed settlement behind, PLAY button.
2. MAIN (day): HUD (DAY 2/5, day bar, WOOD 12, FOOD 9, WARMTH 78, SCORE),
   grid with plots (Pondok, Ladang, Perapian, trees, bushes), 5 named
   colonists with job tags + progress bars, BUILD menu OPEN on the right,
   bottom bar (message + controls + speed).
3. NIGHT / end of day: dark palette + moon, "DAY 3 SURVIVED", night report
   (WOOD −2, FOOD −5, WARMTH −4), running score, NEXT DAY button. End of
   game: total score + "PLAY AGAIN".

## Originality
- Not the starter (Block Dodger: dodge-and-collect, no colony, no resource,
  no build menu) and not a RimWorld / Oxygen Not Included clone (mini scale:
  5 colonists, 3 jobs, 2 resources, 1 meter — one game in ~5 minutes).
- Twist: day = gather/build, night = the meter drains — the day economy is
  the night defence. No guessing grid, no random enemy.

## Scope-cut (applied)
- FIRST cut: colonist pathfinding → teleport to the job tile + progress bar
  (still "visibly working" in screenshots).
- NOT cut: BUILD menu open in the day shot, a visibly different night
  (dark palette + drain report), 5 named colonists, resource + day readout.

## Files (one job per file)
- game/index.html — canvas + status line, loads styles.css + src/main.js
- game/styles.css — page frame only
- game/src/config.js — every number the GDD fixes
- game/src/random.js — seeded RNG (mulberry32)
- game/src/tiles.js — grid gen + procedural tile/building drawing
- game/src/colonists.js — colonist data, jobs, teleport + progress
- game/src/economy.js — resources, warmth, night resolution, score
- game/src/buildings.js — the four buildings: cost, effect, description
- game/src/daynight.js — day timer, night report, dawn
- game/src/game.js — state machine + clicks + keys
- game/src/render.js — every pixel: HUD, grid, colonists, panels, screens
- game/src/input.js — mouse + keyboard → game actions
- game/src/shots.js — ?shot=start|day|night deterministic states
- game/src/selftest.js — ?selftest=1 in-page checks
- game/src/autoplay.js — ?autoplay=1 full game via real pointer events
- game/src/main.js — boot + fixed-step loop
- main.ts — copies game/ + screenshots/ to MAKEFUN_OUTPUT_DIR, dossier.json
- vendor/makefun-game.ts — kit dossier library, NOT modified
