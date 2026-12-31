# Combat & Resource Reference

Numbers pulled directly from `shared/src/constants.ts`, `shared/src/crafting.ts`, and
`server/src/entities/Resource.ts`. If those change, this file will drift — it's a
snapshot, not a source of truth.

Two mechanics underpin every table below:

- **Every swing deals a flat 30 damage** (`HARVEST_DAMAGE`), no matter what's held.
  Axes and pickaxes never change how many hits something takes to kill or clear —
  they only change how much a resource *pays out* per point of damage. Only a
  sword changes hit count, and only against spiders/foxes/players, not resources.
- Damage/yield only apply if the tool is both **selected** and **actually owned**
  (a claimed-but-not-owned item is ignored server-side).

## 0. Player kills

Killing another player awards no score. Instead the victim spills half of every
stack they carried (`KILL_DROP_SHARE`, rounded up) onto the ground, where anyone
can pick it up for 60 seconds. Tools, weapons, armor and other worn gear
(`GEAR_IDS`) never drop, and deaths with any other cause drop nothing.

## Loadouts

Picked on the menu (`shared/src/loadouts.ts`). The items come back on every
respawn; the bonus lasts for the whole connection. No loadout means an empty
start and no bonus, which is also what bots get.

| Loadout | Starts with | Bonus |
|---------|-------------|-------|
| Lumberjack | Wooden Axe, 15 wood, 3 berries | ×1.25 wood |
| Miner | Wooden Pickaxe, 10 stone, Torch, 3 berries | ×1.15 stone, ice, gold and diamond |
| Farmer | Wooden Hoe, Watering Can, 6 wheat seeds, 3 carrot seeds, 1 bread | +1 crop from each ripe plot picked |
| Fisherman | Fishing Rod, 2 bread | ×2 rod luck, ×1.5 treasure chance |
| Fighter | Wooden Sword, Wooden Armor (worn), 2 bandages, 2 cooked meat | ×1.15 damage to animals, bosses and players, whatever is held |

The yield bonus multiplies what the held tool already pays (section 3). Leftover
fractions carry over to the next resource, so it comes to the full bonus over time.
It doesn't speed up breaking walls, and pets don't get the damage bonus.

## 1. Enemy health & hits to kill

| Enemy  | Max HP | Fist / Axe / Pickaxe (30 dmg) | Wooden Sword (60 dmg) | Stone Sword (90 dmg) | Gold Sword (120 dmg) |
|--------|-------:|:------------------------------:|:----------------------:|:---------------------:|:----------------------:|
| Spider |    360 |            12 hits             |         6 hits          |         4 hits         |          3 hits          |
| Fox    |    420 |            14 hits             |         7 hits          |         5 hits         |          4 hits          |

Hit counts are rounded up (`⌈Max HP ÷ damage⌉`) — a killing blow only needs to
*reach* 0 HP, not land exactly on it.

Beetles have 150 HP. Rabbits (30 HP) and deer (90 HP) never fight back.

### Animal attacks

Defined in `shared/src/mobs.ts`. Every attack locks its direction, winds up
visibly, then strikes along that line, so stepping sideways dodges it.

| Animal | Bite | Special move | Special damage |
|--------|:----:|--------------|:--------------:|
| Fox    | 11 | Pounce: a fast leap, then a 0.6 s pause | 16 |
| Spider | 15 | Web: slows you to 40% speed for 2.5 s while it rushes in | 0 |
| Beetle | 9  | Charge: a long straight run, then a 0.7 s pause | 14 |

Hits knock animals back slightly, unless they are already winding up or striking.

### Kill rewards

| Animal | Score | Drops |
|--------|------:|-------|
| Fox (and arctic fox) | 150 | 2 raw meat, 2 leather (arctic: also 2 fur) |
| Spider | 120 | 2 string |
| Beetle | 60 | 1 raw meat |
| Deer | 40 | 2 raw meat, 1 leather |
| Rabbit | 15 | 1 raw meat |

## 2. Damage per hit, by weapon/item

| Weapon / Item                              | Damage per hit | Multiplier |
|---------------------------------------------|:--------------:|:----------:|
| Fist (bare hands)                            |       30        |     ×1     |
| Any axe (wooden → diamond)                   |       30        |     ×1     |
| Any pickaxe (wooden → diamond)               |       30        |     ×1     |
| Any fishing rod                              |       30        |     ×1     |
| Wooden Sword                                 |       60        |     ×2     |
| Stone Sword                                  |       90        |     ×3     |
| Gold Sword                                   |      120        |     ×4     |
| Diamond Sword                                |      165        |    ×5.5    |

Axes and pickaxes carry **no combat bonus** — holding one to fight is identical
to fighting bare-handed. Swords carry **no harvest bonus** — they never speed up
gathering. The same numbers apply to PvP (hitting another player uses this same
table).

## 3. Resource yield, by tool

Each resource has its own HP pool (also depleted at 30/hit) and a fixed total
yield once fully harvested. Axes only boost **wood**, pickaxes only boost
**stone** and **gold** — nothing boosts berries, mushrooms, wheat, or purple
berries, and a tree's bonus berry drop is unaffected by axe tier.

| Resource            | HP  | Hits to clear | Base yield (any tool / fist) | Wooden tier | Stone tier | Gold tier | Diamond tier |
|----------------------|----:|:--------------:|-------------------------------|:-----------:|:----------:|:---------:|:------------:|
| Tree                 |  90 |     3 hits      | 3 wood + 1 berry               |  5 wood †    |  6 wood     |  8 wood †  | 11 wood †    |
| Rock                 | 150 |     5 hits      | 3 stone                        |  5 stone †   |  6 stone    |  8 stone † | 11 stone †   |
| Gold Deposit         | 210 |     7 hits      | **0** — wrong tool bounces off ‡ |     —      |  2 gold ⁂   |  4 gold    |  6 gold      |
| Diamond Deposit      | 340 |    12 hits      | **0** — needs a gold pickaxe   |     —       |     —      | 2 diamond  | 4 diamond    |
| Berry Bush           |  30 |     1 hit       | 1 berry                        |      —      |     —      |     —     |
| Mushroom             |  20 |     1 hit       | 1 mushroom                     |      —      |     —      |     —     |
| Wheat                |  15 |     1 hit       | 2 wheat                        |      —      |     —      |     —     |
| Carrot (wild)        |  15 |     1 hit       | 1 carrot                       |      —      |     —      |     —     |
| Pumpkin (wild)       |  60 |     2 hits      | 1 pumpkin                      |      —      |     —      |     —     |
| Purple Berry (forest)|  30 |     1 hit       | 1 purple berry                 |      —      |     —      |     —     |

*"Wooden/Stone/Gold tier" means axe for wood, pickaxe for stone/gold.*

- **†** ×1.5 (wooden) and ×2.5 (gold) tiers land on a half-item — 4.5 and 7.5 —
  which round out to whole items across however many swings it actually takes;
  shown here rounded to the nearest whole number.
- **‡** Gold has a hard tool requirement rather than the usual "bare hands
  still work, a tool just yields more" rule — bare hands *and* a wooden
  pickaxe both do 0 against it. Stone pickaxe or better is mandatory just to
  dent it.
- **⁂** Stone Pickaxe can mine gold (it clears the requirement above) but
  gets no yield bonus for it — only Gold Pickaxe doubles the gold payout
  (Diamond Pickaxe triples it).
- Diamond tier tools are upgraded from the gold ones at a bench, costing
  5 (axe) / 6 (pickaxe) / 8 (sword) diamonds plus 20 wood. ×3.5 on wood
  and stone lands on half-items the same way † describes.

Dark forest trees/rocks spawn oversized (1.32× and 1.5× respectively) and
scale both their HP and yield up accordingly — the rows above are the
plains-sized baseline.

## 4. Armor

Worn rather than held — a separate equip slot (`PlayerState.armor`, toggled by
clicking the item in the hotbar) from whatever's in your hand, so a suit and a
sword are never mutually exclusive. Reduces incoming damage from fox bites,
spider bites, and PvP alike, by a flat fraction:

| Suit          | Damage reduction | Craft cost                          | Bench? |
|---------------|:-----------------:|--------------------------------------|:------:|
| Wooden Armor  |        15%         | 40 wood                              |   No   |
| Stone Armor   |        30%         | 1 Wooden Armor + 35 stone + 20 wood  |  Yes   |
| Gold Armor    |        45%         | 1 Stone Armor + 35 gold + 20 wood    |  Yes   |
| Diamond Armor |        60%         | 1 Gold Armor + 10 diamond + 20 wood  |  Yes   |

Same "authority is the inventory" rule as everything else held/worn: crafting
away the currently-equipped suit (upgrading it to the next tier) silently
strips it rather than leaving a phantom armor value applied to nothing.

## 5. Frozen tundra

The dark forest's west third (`TUNDRA_BAND`, the desert's mirror image in the
top-left corner) is snow. Lakes there are frozen solid.

| Effect | Value |
|---|---|
| Cold by day (in the tundra) | −0.9 temperature/s (`TUNDRA_DAY_COLD_RATE`) |
| Cold by night (in the tundra) | 1.6× the normal night rate (`TUNDRA_NIGHT_COLD_MULTIPLIER`) |
| Fur Coat (worn) | blocks 50% of every temperature drop, anywhere |
| Torch (worn) | still subtracts 1.0/s from the drop |
| Rain | none — it snows instead |

| Resource / mob | Notes |
|---|---|
| Ice formation | 120 HP, 3 ice, respawns in 80 s; pickaxes multiply ice like stone |
| Arctic fox | a fox in a white coat; same stats, stays in the tundra, also drops 2 fur |
| Frozen lake | walkable (no wading/drowning/thirst refill); cast a rod onto it to ice fish |
| Frost Pike / Glacier Char | rare / legendary fish caught only through the ice |

## 6. Survival items

| Item | Recipe | Effect |
|---|---|---|
| Flask of Water | 2 ice, at a campfire | +40 thirst |
| Mushroom Stew | 2 mushroom + 2 berry, at a campfire | +10 hunger, +45 warmth |
| Carrot Cake | 2 carrot + 2 wheat, at a campfire | +14 hunger, 20% faster for 60 s |
| Pumpkin Soup | 2 pumpkin, at a campfire | +16 hunger, +20 warmth, no cold for 90 s |
| Bandage | 1 leather + 2 string | +30 health |
| Fur Coat | 6 fur + 2 leather + 2 string, at a bench | worn: blocks 50% of the cold |
| Bedroll | 3 fur + 10 wheat + 10 wood | placeable respawn point; survives death; one per player |

## 7. Farming

Till grass with a hoe, plant a seed, water it (wet soil grows twice as fast) and
pick it with a swing. Every seed recipe turns 3 of the crop into 3 seeds.

| Crop | Grow time, dry / wet | Each harvest | First seeds |
|---|---|---|---|
| Wheat | 50 s / 25 s | 4 | 3 wheat → 3 seeds |
| Berries | 70 s / 35 s, then every 40 s / 20 s | 1, never needs replanting | 3 berries → 3 seeds |
| Carrots | 45 s / 22.5 s | 3 | wild patches, 5 berries → 3 seeds at the trading post, or a treasure chest |
| Pumpkins | 110 s / 55 s, then the same again | 3, never needs replanting | wild patches, 20 wheat → 3 seeds at the trading post, or a treasure chest |

Holding the hoe tills up to 180 away (110 for placing anything else) and picks
ripe crops up to 120 away (65 for any other swing). It hits nothing else further off.

## 8. Walls, campfires and storms

| Thing | Value |
|---|---|
| Wall health | 600 (`BARRIER_MAX_HP`); 20 bare-handed swings, fewer with an axe (its wood bonus applies), swords get no bonus |
| Hitting your own wall | counts 4×, only when the swing hits nothing else; you get the wall back |
| Gap between walls | solid when their centres are under 92 units apart (`BARRIER_LINK_DISTANCE`) |
| Adding wood to a fire | C, up to 5 wood a press, +3 s each, up to 180 s of burning |
| Storm timing | 60% chance in every 200 s, lasts 45 s, 15 s of warning, separately for each biome |
| Sandstorm (desert) | 0.7× speed, 1.5× thirst, short sight |
| Blizzard (tundra) | 0.7× speed, 2× cold, short sight |
| Shelter | by a lit campfire (190 units) or within 70 units of a wall: no slowdown, thirst or extra cold |

## 9. Chat commands

Anyone can use `/help` (lists the commands), `/day` and `/night` (jump the
shared clock to just after sunrise/sunset, announced to everyone), `/rain`,
`/spectate <name>` / `/unspectate` and `/camera`. The testing helpers
`/tp x y`, `/give item n` and `/storm` (skip to the next storm) only work when the server is started with
`DEV_COMMANDS=1`.

## Fishing

Cast with right-click / F. When something bites, click (or right-click / F) to reel
it in before it gets away; reeling early pulls the line in empty. Numbers are in
`shared/src/fish.ts` (`ROD_STATS`, `REEL_WINDOW`, `TREASURE_CATCHES`).

| Rod | Upgrade cost | Wait for a bite | Time to reel (common → legendary) | Treasure chance |
|-----|--------------|:---------------:|:---------------------------------:|:---------------:|
| Fishing Rod | 15 wood, 2 string | 2.5–5 s | 1.1 → 0.7 s | 8% |
| Sturdy Rod | Fishing Rod, 20 stone, 2 string | 15% shorter | +0.1 s | 10% |
| Gold Rod | Sturdy Rod, 15 gold, 3 string | 30% shorter | +0.2 s | 12% |
| Diamond Rod | Gold Rod, 5 diamond, 4 string | 45% shorter | +0.3 s | 14% |

Treasure is stone, string, gold, a diamond or (rarest) a stone, gold or diamond tool
better than what the player owns. Better rods also raise the odds of rare fish,
diamonds and tools.
