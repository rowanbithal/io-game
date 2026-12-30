// What earns score. Shared so the in-game guide (see the client's ui/guide.ts)
// always quotes the same numbers the server pays out.

/** Score per second just for staying alive. */
export const SURVIVAL_SCORE_PER_SECOND = 2.5;

// Score per unit of a resource actually collected — read both by the wild-
// resource loop and the farm-plot loop in Game.processHarvest, so a wheat/berry
// harvest scores the same per unit whether it was foraged wild or grown on
// a tilled plot (see ServerFarmPlot.harvest's FARMED_WHEAT_YIELD/
// FARMED_BERRY_YIELD, which just change the count handed to this, not
// whether it counts at all). Otherwise ramps up with how hard the resource
// is to reach, gold and diamond needing progressively better pickaxes (see
// Game's GOLD_CAPABLE_TOOLS/DIAMOND_CAPABLE_TOOLS).
export const RESOURCE_SCORE: Record<string, number> = {
  wood: 1,
  stone: 2,
  wheat: 1,
  berry: 1,
  carrot: 1,
  pumpkin: 3,
  gold: 10,
  diamond: 50,
  ice: 2,
  cactus: 3,
};

// Score for killing a mob outright (see the spider/fox/beetle loops in
// Game.processHarvest) — roughly scaled to each mob's HP (BEETLE_MAX_HP <
// SPIDER_MAX_HP < FOX_MAX_HP), so the tougher kill is worth more. Set within
// reach of FISH_SCORE below, since a fight is riskier than a cast. Rabbits
// and deer score far less (see PREY).
export const SPIDER_KILL_SCORE = 120;
export const FOX_KILL_SCORE = 150;
export const BEETLE_KILL_SCORE = 60;

/** Flat score for landing a fish, regardless of species/rarity (see Game.tickFishing). */
export const FISH_SCORE = 200;

/** Score for looting an island treasure chest. */
export const TREASURE_SCORE = 150;
