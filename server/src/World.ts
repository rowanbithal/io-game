import { MAP_SIZE, GRID_CELL, TREE_SPAN, ROCK_SPAN, WHEAT_SPAN, WILD_CROP_SPAN, GOLD_SPAN, GOLD_TOP_BAND, DARK_FOREST_BAND, DIAMOND_SPAN, DIAMOND_FAR_X, DIAMOND_MAX_Y, OASIS_X, OASIS_Y, OASIS_RADIUS, OASIS_SHORE_WIDTH, OASIS_VERTICAL_STRETCH, ICE_SPAN, CACTUS_SPAN, TUNDRA_BAND, FOX_MOVE_RADIUS, SOLID_COLLISION_RADIUS, BIG_ROCK_SCALE, SMALL_ROCK_SCALE, resourceExtentScale, ResourceType, LakeState, IslandState, LakeHarmonic, darkForestBandAt, seaCoastAt, seaSandStartAt, isInDesert, isInTundra, isInCornerBiome, lakeHarmonics, lobeRadius } from '@io-game/shared';
import { ServerResource } from './entities/Resource';

// ── Lakes ─────────────────────────────────────────────────────────────────────
// Placed before any resource so trees/rocks/berries/mushrooms can be kept
// off the water and its shore.

// Lakes are placed one per cell of a LAKE_GRID_COLS x LAKE_GRID_ROWS grid over
// the whole map (see generateLakes) rather than by dropping LAKE_COUNT points
// at uniformly random positions — pure random placement clumps often enough,
// at this count, to leave entire quadrants dry while another is crowded. A
// grid cell per lake guarantees one is always somewhere in every region of
// the map; each still gets a random size and jitters to a random spot inside
// its cell, so the result reads as scattered rather than a rigid checkerboard.
const LAKE_GRID_COLS = 4;
// 4x4 (was 4x3 at the old 4000 map) — the bottom row is still skipped for
// the sea, so 12 grid lakes instead of 8 now the map is ~1.7x the area.
const LAKE_GRID_ROWS = 4;
const LAKE_COUNT = LAKE_GRID_COLS * LAKE_GRID_ROWS;
const LAKE_MIN_RADIUS = 90;
const LAKE_MAX_RADIUS = 180;
const LAKE_MIN_SHORE = 30;
const LAKE_MAX_SHORE = 50;
const LAKE_SPACING = 150; // Minimum gap left between two lakes' shores
// The client renders each lake's coastline as an irregular blob — lobeRadius
// varying the water's own radius by angle (see lakeHarmonics/lobeRadius,
// shared with the client so both sides derive the identical shape from the
// same seed). Gameplay's own water/shore checks (isBlockedByLake,
// isInLakeWater) walk that exact same lobed radius rather than a plain
// buffered circle — this is just the small leftover slop on top of it, to
// cover the fine per-cell jitter the render adds that isn't worth
// replicating server-side (a few world units, not a shape-changing amount).
const LAKE_EDGE_SLOP = 10;
// The three sine harmonics' own amp ranges (see lakeHarmonics) top out at
// 0.22 + 0.13 + 0.07 = 0.42 combined — so lobeRadius can bulge a coastline up
// to 1.42x its nominal radius in the most extreme (all three waves peaking
// at once) case. Used below to keep an island's worst-case bulge from ever
// reaching back up into the mainland's own coastline.
const LOBE_MAX_BULGE = 1.42;

// ── Frozen lake ──────────────────────────────────────────────────────────────
// The tundra's one lake — fixed in the middle of the corner the same way the
// desert's oasis is (see generateLakes), frozen solid (see isFrozenLake):
// walkable, and the only place to go ice fishing.
const FROZEN_LAKE_X = TUNDRA_BAND / 2;
const FROZEN_LAKE_Y = DARK_FOREST_BAND / 2;
const FROZEN_LAKE_RADIUS = 140;
const FROZEN_LAKE_SHORE = 45;

// ── Islands ──────────────────────────────────────────────────────────────────
// Three fixed landmasses out in the sea (see generateIslands) — deliberate
// landmarks like the desert's one oasis, rather than a randomized grid the
// way ordinary lakes are: the ask was always "three islands," not "however
// many happen to fit."
const ISLAND_RADIUS = 150;
const ISLAND_SHORE_WIDTH = 55;
// Same deal as LAKE_EDGE_SLOP, for isOnIsland's own lobed check.
const ISLAND_EDGE_SLOP = 10;
// World units south of the sea's coastline *at the island's own x* every
// island's center sits — not a single fixed y shared by all three. A y safe
// against the coastline's worst-case wander anywhere on the map (SEA_BAND +
// SEA_EDGE_AMPLITUDE) would leave an island this size no room left before
// running off the map's own southern edge; anchoring to each island's own
// local coastline (see generateIslands) keeps the same gameplay clearance
// (the island's own worst-case bulge, LOBE_MAX_BULGE, plus its shore ring)
// while actually fitting.
const ISLAND_SEA_GAP = LOBE_MAX_BULGE * ISLAND_RADIUS + ISLAND_SHORE_WIDTH + ISLAND_EDGE_SLOP + 40;
// Evenly spread across the map's width, well clear of the edges (and of each
// other — the gap here dwarfs twice an island's own footprint).
const ISLAND_X_FRACTIONS = [0.18, 0.5, 0.82];

// ── Spatial grid ──────────────────────────────────────────────────────────────
// Divides the map into fixed-size cells so we can look up nearby resources in
// O(1) instead of iterating every resource in the world each tick.

const CELL = 120; // Cell size in world units
const COLS = Math.ceil(MAP_SIZE / CELL);
const ROWS = Math.ceil(MAP_SIZE / CELL);

function clampNum(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function cellKey(cx: number, cy: number): number {
  return cy * COLS + cx;
}

// ── Navigation grid ───────────────────────────────────────────────────────────
// A coarse walkability bitmap, used by the fox AI (and bot player steering) to
// route around solid resources instead of walking into them (see findPath).
// Every solid resource stamps out a disc of cells inflated by FOX_MOVE_RADIUS, so a
// path traced through free cells always leaves room to squeeze past without
// clipping the obstacle.
//
// Each cell is reference-counted rather than a plain bit: a resource's
// footprint is stamped in once at generation (see buildNavGrid) and then
// toggled off/on as it dies/respawns (see setResourceNavBlocking), instead of
// rebaking the whole grid. Counting rather than a flat bit matters because
// footprints overlap in dense clusters — a cell can be inside two trees'
// discs at once, and unblocking it the moment just one of them dies would let
// a fox cut through ground the other tree still occupies.
const NAV_CELL = 20;
const NAV_COLS = Math.ceil(MAP_SIZE / NAV_CELL);
const NAV_ROWS = NAV_COLS;

/** Cap on A* expansions per search, so a hopeless query can't stall a tick. */
const NAV_MAX_EXPANSIONS = 4000;
/** How far out to look for a stand-in goal when the target itself sits inside an obstacle. */
const NAV_GOAL_SEARCH_RADIUS = 8;

const SQRT2 = Math.SQRT2;

/** Min-heap over (cell, fScore), so A* always expands the most promising cell next. */
class MinHeap {
  private readonly cells: number[] = [];
  private readonly costs: number[] = [];

  get size(): number {
    return this.cells.length;
  }

  push(cell: number, cost: number): void {
    this.cells.push(cell);
    this.costs.push(cost);
    let i = this.cells.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.costs[parent] <= this.costs[i]) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  pop(): number {
    const top = this.cells[0];
    const lastCell = this.cells.pop()!;
    const lastCost = this.costs.pop()!;
    if (this.cells.length > 0) {
      this.cells[0] = lastCell;
      this.costs[0] = lastCost;
      let i = 0;
      for (;;) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < this.cells.length && this.costs[left] < this.costs[smallest]) smallest = left;
        if (right < this.cells.length && this.costs[right] < this.costs[smallest]) smallest = right;
        if (smallest === i) break;
        this.swap(i, smallest);
        i = smallest;
      }
    }
    return top;
  }

  private swap(a: number, b: number): void {
    [this.cells[a], this.cells[b]] = [this.cells[b], this.cells[a]];
    [this.costs[a], this.costs[b]] = [this.costs[b], this.costs[a]];
  }
}

// ── Spawn config ──────────────────────────────────────────────────────────────
// Berries and mushrooms scatter freely, same as before. Purple berries are a
// dark forest exclusive — same free scatter, just confined to the biome (see
// `darkForestOnly` below and its handling in generate()).

interface SpawnConfig {
  type: ResourceType;
  /** Resources per square unit of world area (of the area it's actually confined to — see darkForestOnly). */
  density: number;
  /** Confines placement to y < darkForestBandAt(x), i.e. inside the dark forest, instead of the whole map. */
  darkForestOnly?: boolean;
}

const SCATTER_CONFIG: SpawnConfig[] = [
  { type: 'berry', density: 0.000014 },
  { type: 'mushroom', density: 0.000008 },
  { type: 'purple_berry', density: 0.000011, darkForestOnly: true }, // 0.000018 before the tundra took the forest's west third
];

// Trees, rocks, and wheat spawn as clusters on the fine GRID_CELL grid, but
// each one reserves an NxN block of cells (its "span") rather than a single
// cell — that's what lets one tree cover multiple grid squares. Trees grow
// as a contiguous connected patch (a "forest"), rocks scatter loosely around
// a seed without needing to touch (a "quarry"), and wheat grows as a large
// contiguous patch of small, tightly-packed clumps (a "field").
interface ClusterConfig {
  type: ResourceType;
  /** World-unit footprint (must be a multiple of GRID_CELL). */
  span: number;
  targetCount: number;
  minClusterSize: number;
  maxClusterSize: number;
  /** How many SPANs from the seed a scattered (non-contiguous) member can land. */
  spreadRadius: number;
  /** Members must be orthogonally adjacent (one SPAN away) to an existing cluster member. */
  contiguous: boolean;
  /**
   * Hard cap on the size of the connected patch a placement is allowed to
   * join — checked against every orthogonally-touching resource of the same
   * type, not just this config's own cluster. Needed because footprintFree
   * only rejects overlap: two independently-seeded clusters can still land
   * edge-to-edge and visually merge into one patch bigger than either
   * cluster's own minClusterSize/maxClusterSize would suggest.
   */
  maxGroupSize?: number;
  /**
   * Confines placement to inside the desert (isInDesert) instead of the
   * usual "everywhere outside it" every other config gets by default — see
   * footprintFree, which rejects the opposite side depending on this flag.
   * Desert diamonds are the one config that wants the inside.
   */
  desertOnly?: boolean;
  /** With desertOnly, also requires world x to be at least this far east — the desert's own "far side" (see DIAMOND_FAR_X). */
  desertMinX?: number;
  /** desertOnly's twin for the frozen tundra corner (see isInTundra) — every other config stays out of it. */
  tundraOnly?: boolean;
  /**
   * Rocks only: grow each cluster as a quarry — one or two very big
   * boulders with the rest of the cluster small stones scattered around
   * them (see runQuarry in generateClusters and BIG_ROCK_SCALE/
   * SMALL_ROCK_SCALE), instead of evenly-sized rocks.
   */
  quarry?: boolean;
}

const CLUSTER_CONFIG: ClusterConfig[] = [
  // Wheat fields: a few big, sprawling fields rather than many little
  // patches — contiguous growth from random members gives them ragged,
  // irregular outlines (see Renderer's wheatCells/drawWheatStubble for the
  // messy look on top).
  { type: 'wheat', span: WHEAT_SPAN, targetCount: 476, minClusterSize: 30, maxClusterSize: 60, spreadRadius: 1, contiguous: true }, // 280 before the map grew 30%
];

// Wild carrots and pumpkins: small patches dotted over the plains (and, more
// thinly, the dark forest and tundra below), enough to
// stumble on and take home for seed (see generateClusters).
const CARROT_PATCH: ClusterConfig = {
  type: 'carrot',
  span: WILD_CROP_SPAN,
  targetCount: 80, // about 16 patches
  minClusterSize: 4,
  maxClusterSize: 6,
  spreadRadius: 1,
  contiguous: true,
};
const PUMPKIN_PATCH: ClusterConfig = {
  type: 'pumpkin',
  span: WILD_CROP_SPAN,
  targetCount: 48, // about 12 patches
  minClusterSize: 3,
  maxClusterSize: 5,
  spreadRadius: 1,
  contiguous: true,
};
// The same patches in the dark forest and the tundra, a few of each: those
// biomes are smaller and more dangerous than the plains.
const FOREST_CROP_PATCHES: ClusterConfig[] = [
  { ...CARROT_PATCH, targetCount: 30 }, // about 6 patches
  { ...PUMPKIN_PATCH, targetCount: 24 },
];
const TUNDRA_CROP_PATCHES: ClusterConfig[] = [
  { ...CARROT_PATCH, targetCount: 25, tundraOnly: true }, // about 5 patches
  { ...PUMPKIN_PATCH, targetCount: 20, tundraOnly: true },
];

// Trees and rocks are each seeded as two fully independent, biome-confined
// passes (rather than one map-wide pass) — see generateClusters — so the
// plains and the dark forest's densities (and, for rocks, clustering) can be
// tuned separately without one pass's count change bleeding into the other
// biome.
//
// Confined to the plains (y >= the band, see forestBandRowsAt in
// generateClusters).
//
// targetCount bumped again (180 -> 200 -> 235) for a noticeably fuller
// plains.
//
// maxGroupSize caps the visually-connected patch at 4 trees regardless of
// how many independent clusters end up touching — see ClusterConfig's
// maxGroupSize doc.
const PLAINS_TREE_CONFIG: ClusterConfig = {
  type: 'tree',
  span: TREE_SPAN,
  targetCount: 381, // 235 before the map grew 30% (plains area ~1.6x)
  minClusterSize: 1,
  maxClusterSize: 3,
  spreadRadius: 1,
  contiguous: true,
  maxGroupSize: 4,
};

// Confined to the dark forest band (see forestBandRowsAt in
// generateClusters) — this is what makes the biome read as a noticeably
// denser forest rather than just a darker-colored version of the normal one.
//
// Clusters stay smaller than the plains' (which run up to 3): the forest's
// trees render oversized, so a long contiguous run of them merges into one
// shapeless mass of canopy. Singles and pairs keep the same tree count while
// leaving gaps that read as individual trunks.
//
// targetCount has been walked in both directions to taste (220 -> 185 -> 160
// -> 185 -> 165) — dense enough to read as proper forest, with enough gaps
// left that the oversized canopies don't merge into one shapeless mass.
//
// Cut to 95 when the frozen tundra took over the forest's west third (see
// isInTundra) — the same density over the ~55% of the old area that's left.
const DARK_FOREST_TREE_BOOST: ClusterConfig = {
  type: 'tree',
  span: TREE_SPAN,
  targetCount: 173, // 95 before the map grew 30% (top band area ~1.8x)
  minClusterSize: 1,
  maxClusterSize: 2,
  spreadRadius: 1,
  contiguous: true,
};

// Confined to the plains, same as PLAINS_TREE_CONFIG. Each cluster is a
// quarry: one or two very big boulders with 3-6 small stones scattered
// around them (see `quarry`). Same total rock count as the old evenly-sized
// clusters; the big ones are worth more stone and the small ones less, so a
// quarry pays out about what it used to.
const PLAINS_ROCK_CONFIG: ClusterConfig = {
  type: 'rock',
  span: ROCK_SPAN,
  targetCount: 194, // 120 before the map grew 30% (plains area ~1.6x)
  minClusterSize: 4,
  maxClusterSize: 8,
  spreadRadius: 2,
  contiguous: false,
  quarry: true,
};

// Confined to the dark forest band, same as DARK_FOREST_TREE_BOOST — but
// unlike every other cluster config, minClusterSize/maxClusterSize are both
// 1, so a seed never grows a cluster around itself: forest rocks stand
// alone, sparser than the plains' quarries. They also render larger, and
// with a scatter of small, non-interactive pebbles around each one (see
// Renderer.ts's isForestRock/FOREST_ROCK_SCALE/forestRockPebbles) — all
// purely render-time, keyed off world position, so it applies regardless of
// which pass placed the rock.
//
// targetCount trimmed down again (70 -> 40 -> 20) — the pebble scatter
// added around each one is what keeps the ground from reading too empty at
// this lower a count.
const DARK_FOREST_ROCK_CONFIG: ClusterConfig = {
  type: 'rock',
  span: ROCK_SPAN,
  targetCount: 22, // 20 before the tundra took the forest's west third, 12 before the map grew 30%
  minClusterSize: 1,
  maxClusterSize: 1,
  spreadRadius: 0,
  contiguous: false,
};

// Gold deposits: a rock-like, non-contiguous "vein" scatter (see
// CLUSTER_CONFIG's rock entry for the same contiguous: false pattern),
// confined to the northernmost stretch of the dark forest — see
// GOLD_TOP_BAND below and its use in generateClusters. Rare and clustered in
// small veins rather than spread thin across the whole biome, so finding one
// feels like reaching the "back" of the forest rather than just another
// resource dotted around.
const GOLD_CLUSTER: ClusterConfig = {
  type: 'gold',
  span: GOLD_SPAN,
  targetCount: 36, // 28 before the tundra took the forest's west third, 20 before the map grew 30%
  minClusterSize: 2,
  maxClusterSize: 4,
  spreadRadius: 2,
  contiguous: false,
};

// Diamond deposits: the same rock-like vein scatter as gold's cluster above,
// confined instead to the desert's own top-right corner (see DIAMOND_FAR_X /
// DIAMOND_MAX_Y — the row cap enforcing the latter is applied at the
// runClusterConfig call site, same as goldBandRowsAt is for gold) — a small
// count of genuinely rare veins tucked in the corner, so reaching them (and
// having the gold pickaxe to actually mine them — see Game.ts's
// DIAMOND_CAPABLE_TOOLS) is a deliberate trip rather than something you trip
// over crossing the desert.
const DIAMOND_CLUSTER: ClusterConfig = {
  type: 'diamond',
  span: DIAMOND_SPAN,
  targetCount: 18, // 10 before the map grew 30% (desert area ~1.8x)
  minClusterSize: 2,
  maxClusterSize: 3,
  spreadRadius: 2,
  contiguous: false,
  desertOnly: true,
  desertMinX: DIAMOND_FAR_X,
};

// Desert cacti: loose little stands scattered across the whole desert. Solid
// and spiny (see CACTUS_CONTACT_DAMAGE) — the desert's own obstacle and its
// own harvest, sold for score at the trading post.
const CACTUS_CLUSTER: ClusterConfig = {
  type: 'cactus',
  span: CACTUS_SPAN,
  targetCount: 109, // 60 before the map grew 30% (desert area ~1.8x)
  minClusterSize: 1,
  maxClusterSize: 3,
  spreadRadius: 2,
  contiguous: false,
  desertOnly: true,
};

// ── Frozen tundra ────────────────────────────────────────────────────────────
// The tundra replaces the dark forest in the map's top-left corner, so every
// other config stays out of it (see footprintFree) and these seed it
// instead: a thin scatter of snow-dusted trees and lone rocks, and the
// biome's own deposit, ice formations, in small loose veins.
const TUNDRA_TREE_CONFIG: ClusterConfig = {
  type: 'tree',
  span: TREE_SPAN,
  targetCount: 82, // 45 before the map grew 30% (tundra area ~1.8x)
  minClusterSize: 1,
  maxClusterSize: 2,
  spreadRadius: 1,
  contiguous: true,
  tundraOnly: true,
};

const TUNDRA_ROCK_CONFIG: ClusterConfig = {
  type: 'rock',
  span: ROCK_SPAN,
  targetCount: 33, // 18 before the map grew 30% (tundra area ~1.8x)
  minClusterSize: 1,
  maxClusterSize: 2,
  spreadRadius: 2,
  contiguous: false,
  tundraOnly: true,
};

const ICE_CLUSTER: ClusterConfig = {
  type: 'ice',
  span: ICE_SPAN,
  targetCount: 58, // 32 before the map grew 30% (tundra area ~1.8x)
  minClusterSize: 2,
  maxClusterSize: 4,
  spreadRadius: 2,
  contiguous: false,
  tundraOnly: true,
};

// ── World class ───────────────────────────────────────────────────────────────

export class World {
  readonly resources = new Map<string, ServerResource>();
  readonly lakes: LakeState[] = [];
  readonly islands: IslandState[] = [];

  /**
   * Each lake/island's own lakeHarmonics(seed), cached by id rather than
   * recomputed on every collision check — cheap either way (three RNG draws),
   * but pointless to redo for something that never changes once generated.
   * Populated as each lake/island is pushed (see generateLakes/
   * generateIslands), so lookups below can assume it's always present.
   */
  private readonly lakeHarmonicsById = new Map<string, LakeHarmonic[]>();
  private readonly islandHarmonicsById = new Map<string, LakeHarmonic[]>();

  /** Spatial grid: cellKey → set of resource IDs in that cell */
  private readonly grid = new Map<number, Set<string>>();

  /** Per-cell count of alive solid resources covering it — cell is blocked while > 0. See NAV_CELL. */
  private readonly navBlockCount = new Uint16Array(NAV_COLS * NAV_ROWS);
  /** Each solid resource's precomputed footprint cells, so death/respawn can toggle navBlockCount without rescanning. */
  private readonly navFootprint = new Map<string, number[]>();
  /**
   * 1 for every nav cell whose centre is lake or sea water (see isInWater).
   * Baked once after generation — water never moves — and only consulted by
   * searches that ask to avoid water (the bots: see Game.botSteer). Foxes
   * ignore it and keep wading straight through, same as before.
   */
  private readonly navWater = new Uint8Array(NAV_COLS * NAV_ROWS);

  // ── Generation ─────────────────────────────────────────────────────────────

  generate(): void {
    const margin = Math.max(TREE_SPAN, GOLD_SPAN, DIAMOND_SPAN); // comfortably fits the largest footprint, a multiple of GRID_CELL

    this.generateLakes(margin);
    this.generateIslands();
    this.generateClusters(margin);
    this.buildNavGrid();
    this.buildWaterMask();

    const area = MAP_SIZE * MAP_SIZE;
    // Dark-forest-confined scatter types are seeded over just the biome's own
    // area (map width x average forest depth) rather than the whole map, so
    // their areal density within the forest matches a map-wide type's —
    // reusing the full `area` here would read as noticeably sparser once
    // confined to a third of the map.
    const darkForestArea = MAP_SIZE * DARK_FOREST_BAND;
    for (const { type, density, darkForestOnly } of SCATTER_CONFIG) {
      const count = Math.round((darkForestOnly ? darkForestArea : area) * density);
      let placed = 0;
      let attempts = 0;
      while (placed < count && attempts < count * 20) {
        attempts++;
        const x = margin + Math.random() * (MAP_SIZE - margin * 2);
        const y = darkForestOnly
          ? margin + Math.random() * Math.max(1, darkForestBandAt(x) - margin)
          : margin + Math.random() * (MAP_SIZE - margin * 2);
        if (isInCornerBiome(x, y)) continue; // the desert and tundra replace every other biome's scatter within their corners
        if (!darkForestOnly && y >= seaSandStartAt(x)) continue; // stay off the beach/sea
        if (this.isBlockedByLake(x, y)) continue;
        this.spawnAt(type, x, y);
        placed++;
      }
    }

    console.log(`[World] Generated ${this.resources.size} resources, ${this.lakes.length} lakes, ${this.islands.length} islands`);
  }

  /**
   * Places one lake per cell of the LAKE_GRID_COLS x LAKE_GRID_ROWS grid (see
   * the constants above), each with a water body and a surrounding
   * sand/pebble shore. A lake gets a random size and a random jitter to
   * somewhere inside its own cell — never dead-centre, or every lake would
   * line up into an obvious checkerboard — but the grid cell is what
   * actually guarantees the spread: no matter how the random draws land,
   * every region of the map gets its own lake instead of leaving it to
   * chance the way independent random placement would.
   */
  private generateLakes(margin: number): void {
    // The desert's oasis — fixed dead-center in the biome rather than
    // randomized, so there's always exactly one landmark lake out there (see
    // OASIS_X/Y's own doc comment). The client tells it apart from an
    // ordinary lake purely by position (isInDesert(lake.x, lake.y)) to draw
    // its mud/green-growth shore instead of sand — see Renderer.ts's
    // drawLakes. Pushed before the grid loop below (rather than after) so
    // its own tooClose check treats the oasis as an existing lake too — an
    // ordinary lake landing right on top of the desert's one landmark would
    // defeat the point of it being one.
    this.pushLake({
      id: `lake${this.lakes.length}`,
      x: OASIS_X,
      y: OASIS_Y,
      radius: OASIS_RADIUS,
      shoreWidth: OASIS_SHORE_WIDTH,
      seed: Math.floor(Math.random() * 0xffffffff),
    });
    // The tundra's frozen lake — same fixed-landmark deal as the oasis just
    // above, pushed before the grid for the same reason.
    this.pushLake({
      id: `lake${this.lakes.length}`,
      x: FROZEN_LAKE_X,
      y: FROZEN_LAKE_Y,
      radius: FROZEN_LAKE_RADIUS,
      shoreWidth: FROZEN_LAKE_SHORE,
      seed: Math.floor(Math.random() * 0xffffffff),
    });

    const cellW = MAP_SIZE / LAKE_GRID_COLS;
    const cellH = MAP_SIZE / LAKE_GRID_ROWS;

    // Skip the bottom row entirely so no freshwater lake ever gets seeded
    // inside (or jittered up against) the ocean's own coastline — the row
    // above it ends (MAP_SIZE * 3/4) short of the sea's highest possible
    // coastline (SEA_BAND - SEA_EDGE_AMPLITUDE), and a lake's footprint
    // never leaves its own cell.
    for (let row = 0; row < LAKE_GRID_ROWS - 1; row++) {
      for (let col = 0; col < LAKE_GRID_COLS; col++) {
        const cellCx = col * cellW + cellW / 2;
        const cellCy = row * cellH + cellH / 2;

        // A few retries with a fresh size/jitter if this particular draw
        // happens to land too close to a neighbouring cell's lake (or,
        // thanks to the push above, the oasis itself) or inside the
        // desert's own corner — cells are generous enough relative to
        // LAKE_SPACING that a miss on either count essentially always
        // still succeeds on a later attempt.
        for (let attempt = 0; attempt < 20; attempt++) {
          const radius = LAKE_MIN_RADIUS + Math.random() * (LAKE_MAX_RADIUS - LAKE_MIN_RADIUS);
          const shoreWidth = LAKE_MIN_SHORE + Math.random() * (LAKE_MAX_SHORE - LAKE_MIN_SHORE);
          const footprint = margin + radius + shoreWidth;

          // Jitter within the cell, clamped so the full footprint never
          // crosses into a neighbouring cell or off the map edge.
          const jitterX = Math.max(0, cellW / 2 - footprint);
          const jitterY = Math.max(0, cellH / 2 - footprint);
          const x = clampNum(cellCx + (Math.random() * 2 - 1) * jitterX, footprint, MAP_SIZE - footprint);
          const y = clampNum(cellCy + (Math.random() * 2 - 1) * jitterY, footprint, MAP_SIZE - footprint);

          if (isInCornerBiome(x, y)) continue; // the desert's only water is the oasis pushed above, the tundra's the frozen lake

          const tooClose = this.lakes.some((lake) => {
            const minDist = radius + shoreWidth + lake.radius + lake.shoreWidth + LAKE_SPACING;
            return Math.hypot(x - lake.x, y - lake.y) < minDist;
          });
          if (tooClose) continue;

          this.pushLake({
            id: `lake${this.lakes.length}`,
            x,
            y,
            radius,
            shoreWidth,
            seed: Math.floor(Math.random() * 0xffffffff),
          });
          break;
        }
      }
    }
  }

  /** Pushes a lake and caches its lakeHarmonics(seed) alongside it — see lakeHarmonicsById. */
  private pushLake(lake: LakeState): void {
    this.lakes.push(lake);
    this.lakeHarmonicsById.set(lake.id, lakeHarmonics(lake.seed));
  }

  /** Pushes an island and caches its lakeHarmonics(seed) alongside it — see islandHarmonicsById. */
  private pushIsland(island: IslandState): void {
    this.islands.push(island);
    this.islandHarmonicsById.set(island.id, lakeHarmonics(island.seed));
  }

  /**
   * Places the map's three fixed islands out in the sea — see the ISLAND_*
   * constants' own doc comments for why their position is derived the way it
   * is. Unlike generateLakes, there's no grid or retry loop: three fixed
   * landmarks is the whole point, not a randomized scatter that happens to
   * land near three.
   */
  private generateIslands(): void {
    for (const xFraction of ISLAND_X_FRACTIONS) {
      const x = MAP_SIZE * xFraction;
      this.pushIsland({
        id: `island${this.islands.length}`,
        x,
        y: seaCoastAt(x) + ISLAND_SEA_GAP,
        radius: ISLAND_RADIUS,
        shoreWidth: ISLAND_SHORE_WIDTH,
        seed: Math.floor(Math.random() * 0xffffffff),
      });
    }
  }

  /**
   * True if (x, y) falls within any island's land or shore — the sea's
   * mirror of isBlockedByLake, walking each island's own lobed coastline
   * (lobeRadius, from the same harmonics — see islandHarmonicsById — the
   * client renders islandShoreCells from) rather than a flat buffered
   * circle. That's what keeps a cove or headland the harmonics carve out of
   * the nominal radius reading as the correct side of the line, instead of
   * a circle that either swallows a cove that's actually dry or leaves a
   * headland's own bulge unprotected.
   */
  isOnIsland(x: number, y: number, extraMargin = 0): boolean {
    for (const island of this.islands) {
      const dx = x - island.x;
      const dy = y - island.y;
      const harmonics = this.islandHarmonicsById.get(island.id)!;
      const edge = lobeRadius(Math.atan2(dy, dx), island.radius, harmonics) + island.shoreWidth;
      if (Math.hypot(dx, dy) < edge + ISLAND_EDGE_SLOP + extraMargin) return true;
    }
    return false;
  }

  /**
   * How far (x, y) sits outside a lake's own coastline at the matching angle
   * — negative once inside it — rather than a flat radius (see isOnIsland's
   * own doc comment for why). `ringWidth` lets the same helper answer both
   * isBlockedByLake (water + shore) and isInLakeWater (water alone) just by
   * passing the shore's width or 0. The oasis (see OASIS_VERTICAL_STRETCH)
   * is rendered stretched taller than it is wide; unstretching dy before
   * either the distance or the angle is what makes this land on its actual
   * (elliptical, still lobed) edge instead of the circle it would otherwise
   * be — lakeWaterCells/lakeShoreCells apply that exact same stretch after
   * computing their own lobed shape, not before, so undoing it here rather
   * than leaving it in is what keeps the two in step.
   */
  private lakeEdgeGap(lake: LakeState, x: number, y: number, ringWidth: number): number {
    const dx = x - lake.x;
    const dy = isInDesert(lake.x, lake.y) ? (y - lake.y) / OASIS_VERTICAL_STRETCH : y - lake.y;
    const harmonics = this.lakeHarmonicsById.get(lake.id)!;
    const edge = lobeRadius(Math.atan2(dy, dx), lake.radius, harmonics) + ringWidth;
    return Math.hypot(dx, dy) - edge;
  }

  /** True if (x, y) falls within any lake's water or shore. */
  isBlockedByLake(x: number, y: number, extraMargin = 0): boolean {
    for (const lake of this.lakes) {
      if (this.lakeEdgeGap(lake, x, y, lake.shoreWidth) < LAKE_EDGE_SLOP + extraMargin) return true;
    }
    return false;
  }

  /**
   * True if (x, y) falls within any lake's water specifically (not just its
   * shore). Frozen lakes don't count — their surface is solid ice (see
   * isOnFrozenLake), so there's nothing to wade, drink, or drown in.
   */
  isInLakeWater(x: number, y: number): boolean {
    for (const lake of this.lakes) {
      if (this.isFrozenLake(lake)) continue;
      if (this.lakeEdgeGap(lake, x, y, 0) < LAKE_EDGE_SLOP) return true;
    }
    return false;
  }

  /** A lake inside the frozen tundra is frozen solid — told apart purely by position, the same way the oasis is (the client does the same to draw it as ice). */
  isFrozenLake(lake: LakeState): boolean {
    return isInTundra(lake.x, lake.y);
  }

  /** True if (x, y) is on the ice of a frozen lake — walkable, and where ice fishing happens (see Game.handleCast). */
  isOnFrozenLake(x: number, y: number): boolean {
    for (const lake of this.lakes) {
      if (!this.isFrozenLake(lake)) continue;
      if (this.lakeEdgeGap(lake, x, y, 0) < 0) return true;
    }
    return false;
  }

  /**
   * True if (x, y) is out past the sea's coastline — mirrors isInLakeWater's
   * gameplay role for the map's south coast. The sea is the whole map's
   * southern edge, not a biome the desert replaces the way it does the dark
   * forest and the plains — the desert gets its own stretch of the same
   * coastline (and beach — see isBlockedBySea) instead of being landlocked.
   */
  isInSeaWater(x: number, y: number): boolean {
    return seaCoastAt(x) <= y && !this.isOnIsland(x, y);
  }

  /** True if (x, y) falls on the sea's beach or in its water — mirrors isBlockedByLake's shore+water reach, for spawn checks that should stay off the coast entirely. */
  isBlockedBySea(x: number, y: number, extraMargin = 0): boolean {
    return seaSandStartAt(x) - extraMargin <= y && !this.isOnIsland(x, y, extraMargin);
  }

  /**
   * True if (x, y) — with the given clearance margin — would dip into the
   * sea's actual water, but not merely its beach. Structures are placeable
   * on the sand (same as a lake's shore isn't off-limits to build near,
   * just its water), so this is deliberately narrower than isBlockedBySea.
   */
  isBlockedBySeaWater(x: number, y: number, extraMargin = 0): boolean {
    return seaCoastAt(x) - extraMargin <= y && !this.isOnIsland(x, y, extraMargin);
  }

  /** True if (x, y) is water, lake or sea — the single "is this a wading/casting/swimming spot" check the rest of Game.ts wants. */
  isInWater(x: number, y: number): boolean {
    return this.isInLakeWater(x, y) || this.isInSeaWater(x, y);
  }

  // ── Fox navigation ─────────────────────────────────────────────────────────

  /** Fills navWater — see its doc comment. */
  private buildWaterMask(): void {
    for (let cy = 0; cy < NAV_ROWS; cy++) {
      for (let cx = 0; cx < NAV_COLS; cx++) {
        if (this.isInWater((cx + 0.5) * NAV_CELL, (cy + 0.5) * NAV_CELL)) this.navWater[cy * NAV_COLS + cx] = 1;
      }
    }
  }

  /** Stamps every solid resource's footprint into navBlockCount, inflated by FOX_MOVE_RADIUS. */
  private buildNavGrid(): void {
    for (const r of this.resources.values()) {
      const base = SOLID_COLLISION_RADIUS[r.type];
      if (base === undefined) continue;
      const solid = base * resourceExtentScale(r.type, r.sizeScale);

      const clear = solid + FOX_MOVE_RADIUS;
      const minCx = Math.max(0, Math.floor((r.x - clear) / NAV_CELL));
      const maxCx = Math.min(NAV_COLS - 1, Math.floor((r.x + clear) / NAV_CELL));
      const minCy = Math.max(0, Math.floor((r.y - clear) / NAV_CELL));
      const maxCy = Math.min(NAV_ROWS - 1, Math.floor((r.y + clear) / NAV_CELL));

      const footprint: number[] = [];
      for (let cy = minCy; cy <= maxCy; cy++) {
        for (let cx = minCx; cx <= maxCx; cx++) {
          const centerX = (cx + 0.5) * NAV_CELL;
          const centerY = (cy + 0.5) * NAV_CELL;
          if (Math.hypot(centerX - r.x, centerY - r.y) > clear) continue;
          const cell = cy * NAV_COLS + cx;
          footprint.push(cell);
          this.navBlockCount[cell]++;
        }
      }
      // Kept even for an empty footprint (shouldn't happen, but keeps the
      // map's presence the single source of truth for "this id is solid" —
      // see setResourceNavBlocking) so death/respawn can find it again
      // without recomputing bounds from the resource's live x/y/type.
      this.navFootprint.set(r.id, footprint);
    }
  }

  /**
   * Adds or removes a solid resource's footprint from the nav grid — call
   * when a tree/rock/gold deposit dies or respawns, so fox pathfinding (and
   * bot player steering, which shares this grid) notices the ground opening
   * up or sealing shut again instead of treating a harvested stump as still
   * solid until it grows back. No-op for resource types that were never solid
   * (see buildNavGrid/navFootprint).
   */
  setResourceNavBlocking(resourceId: string, blocked: boolean): void {
    const footprint = this.navFootprint.get(resourceId);
    if (!footprint) return;
    const delta = blocked ? 1 : -1;
    for (const cell of footprint) {
      this.navBlockCount[cell] = Math.max(0, this.navBlockCount[cell] + delta);
    }
  }

  /**
   * Stamps a circular obstacle's footprint into the nav grid, inflated by
   * FOX_MOVE_RADIUS — the same bookkeeping buildNavGrid uses for a solid
   * resource baked in at generation, but for one placed at runtime instead
   * (currently only wall structures, see Game.handlePlace). Keyed by the
   * caller's own id so removeNavObstacle can find it again later; structure
   * ids (`s...`) and resource ids (`r...`) never collide, so this shares
   * navFootprint's map with setResourceNavBlocking's entries without needing
   * a separate one.
   */
  addNavObstacle(id: string, x: number, y: number, radius: number): void {
    const clear = radius + FOX_MOVE_RADIUS;
    const minCx = Math.max(0, Math.floor((x - clear) / NAV_CELL));
    const maxCx = Math.min(NAV_COLS - 1, Math.floor((x + clear) / NAV_CELL));
    const minCy = Math.max(0, Math.floor((y - clear) / NAV_CELL));
    const maxCy = Math.min(NAV_ROWS - 1, Math.floor((y + clear) / NAV_CELL));

    const footprint: number[] = [];
    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const centerX = (cx + 0.5) * NAV_CELL;
        const centerY = (cy + 0.5) * NAV_CELL;
        if (Math.hypot(centerX - x, centerY - y) > clear) continue;
        const cell = cy * NAV_COLS + cx;
        footprint.push(cell);
        this.navBlockCount[cell]++;
      }
    }
    this.navFootprint.set(id, footprint);
  }

  /** Undoes addNavObstacle — call once the obstacle it was stamped for is torn down. */
  removeNavObstacle(id: string): void {
    const footprint = this.navFootprint.get(id);
    if (!footprint) return;
    for (const cell of footprint) this.navBlockCount[cell] = Math.max(0, this.navBlockCount[cell] - 1);
    this.navFootprint.delete(id);
  }

  /**
   * True if the given flattened nav cell is solid — or, with `avoidWater`,
   * water too (see navWater). A player can wade, but only for MAX_AIR seconds
   * before drowning, so a bot routed straight across a lake dies in it.
   */
  private cellBlocked(cell: number, avoidWater = false): boolean {
    return this.navBlockCount[cell] > 0 || (avoidWater && this.navWater[cell] === 1);
  }

  /** True if (x, y) sits in a blocked nav cell, or off the map entirely. */
  isNavBlocked(x: number, y: number, avoidWater = false): boolean {
    const cx = Math.floor(x / NAV_CELL);
    const cy = Math.floor(y / NAV_CELL);
    if (cx < 0 || cy < 0 || cx >= NAV_COLS || cy >= NAV_ROWS) return true;
    return this.cellBlocked(cy * NAV_COLS + cx, avoidWater);
  }

  /**
   * True if a straight line from (x0, y0) to (x1, y1) stays on walkable
   * ground. Sampled at half-cell steps against the same grid paths are traced
   * through, so "clear" here means exactly what "free cell" means there.
   */
  hasClearPath(x0: number, y0: number, x1: number, y1: number, avoidWater = false): boolean {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.ceil(Math.hypot(dx, dy) / (NAV_CELL / 2));
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      if (this.isNavBlocked(x0 + dx * t, y0 + dy * t, avoidWater)) return false;
    }
    return true;
  }

  /**
   * Nearest standable point to (x, y) — (x, y) itself when it's already on
   * open ground. Null if everything within NAV_GOAL_SEARCH_RADIUS is solid.
   * Used to dig an agent back out when it ends up wedged inside geometry,
   * where a path search would otherwise start from a cell it can't leave.
   */
  nearestOpenPoint(x: number, y: number): { x: number; y: number } | null {
    const cx = Math.floor(x / NAV_CELL);
    const cy = Math.floor(y / NAV_CELL);
    if (cx < 0 || cy < 0 || cx >= NAV_COLS || cy >= NAV_ROWS) return null;
    if (!this.cellBlocked(cy * NAV_COLS + cx)) return { x, y };

    const free = this.nearestFreeCell(cx, cy);
    return free ? { x: (free.cx + 0.5) * NAV_CELL, y: (free.cy + 0.5) * NAV_CELL } : null;
  }

  /**
   * Nearest walkable dry-land point to (x, y), searched ring by ring out to
   * `maxRadius` world units — the way back to shore for a bot that has ended
   * up wading (see Game.botLeaveWater). Null if nothing within reach is dry.
   */
  nearestDryPoint(x: number, y: number, maxRadius = 600): { x: number; y: number } | null {
    const cx = Math.floor(x / NAV_CELL);
    const cy = Math.floor(y / NAV_CELL);
    const maxR = Math.ceil(maxRadius / NAV_CELL);
    let bestCx = -1;
    let bestCy = -1;
    let bestDist = Infinity;
    for (let r = 1; r <= maxR; r++) {
      // Rings are square, so the first hit isn't necessarily the closest —
      // finish the ring and keep the genuinely nearest dry cell on it.
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= NAV_COLS || ny >= NAV_ROWS) continue;
          if (this.cellBlocked(ny * NAV_COLS + nx, true)) continue;
          const d = dx * dx + dy * dy;
          if (d < bestDist) {
            bestDist = d;
            bestCx = nx;
            bestCy = ny;
          }
        }
      }
      if (bestCx >= 0) return { x: (bestCx + 0.5) * NAV_CELL, y: (bestCy + 0.5) * NAV_CELL };
    }
    return null;
  }

  /** Nearest walkable cell to (cx, cy), searched outward ring by ring. */
  private nearestFreeCell(cx: number, cy: number, avoidWater = false): { cx: number; cy: number } | null {
    for (let r = 1; r <= NAV_GOAL_SEARCH_RADIUS; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; // perimeter of this ring only
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= NAV_COLS || ny >= NAV_ROWS) continue;
          if (!this.cellBlocked(ny * NAV_COLS + nx, avoidWater)) return { cx: nx, cy: ny };
        }
      }
    }
    return null;
  }

  /**
   * A* from (fromX, fromY) to (toX, toY) over the nav grid, returned as
   * world-space waypoints. Null when no route turns up within
   * NAV_MAX_EXPANSIONS.
   *
   * A blocked *start* is allowed (a fox shoved inside an obstacle still needs
   * a way out); a blocked *goal* — a player standing tight against a trunk —
   * falls back to the nearest walkable cell so the fox still closes in rather
   * than giving up. The raw cell path is then string-pulled, dropping any
   * waypoint whose neighbours can already see each other, so a fox runs a few
   * long diagonals instead of stair-stepping cell by cell.
   */
  findPath(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    avoidWater = false,
  ): { x: number; y: number }[] | null {
    const startCx = Math.floor(fromX / NAV_CELL);
    const startCy = Math.floor(fromY / NAV_CELL);
    if (startCx < 0 || startCy < 0 || startCx >= NAV_COLS || startCy >= NAV_ROWS) return null;

    let goalCx = Math.floor(toX / NAV_CELL);
    let goalCy = Math.floor(toY / NAV_CELL);
    if (goalCx < 0 || goalCy < 0 || goalCx >= NAV_COLS || goalCy >= NAV_ROWS) return null;

    let goalRelocated = false;
    if (this.cellBlocked(goalCy * NAV_COLS + goalCx, avoidWater)) {
      const free = this.nearestFreeCell(goalCx, goalCy, avoidWater);
      if (!free) return null;
      goalCx = free.cx;
      goalCy = free.cy;
      goalRelocated = true;
    }

    const start = startCy * NAV_COLS + startCx;
    const goal = goalCy * NAV_COLS + goalCx;
    if (start === goal) return [{ x: toX, y: toY }];

    const octile = (cx: number, cy: number): number => {
      const dx = Math.abs(cx - goalCx);
      const dy = Math.abs(cy - goalCy);
      return dx + dy + (SQRT2 - 2) * Math.min(dx, dy);
    };

    const gScore = new Map<number, number>([[start, 0]]);
    const cameFrom = new Map<number, number>();
    const closed = new Set<number>();
    const open = new MinHeap();
    open.push(start, octile(startCx, startCy));

    let expansions = 0;
    let found = false;

    while (open.size > 0 && expansions < NAV_MAX_EXPANSIONS) {
      const current = open.pop();
      if (current === goal) {
        found = true;
        break;
      }
      if (closed.has(current)) continue;
      closed.add(current);
      expansions++;

      const cx = current % NAV_COLS;
      const cy = (current - cx) / NAV_COLS;
      const baseG = gScore.get(current)!;

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= NAV_COLS || ny >= NAV_ROWS) continue;

          const neighbor = ny * NAV_COLS + nx;
          if (this.cellBlocked(neighbor, avoidWater)) continue;

          // Don't cut a diagonal past the corner of an obstacle — that would
          // thread a fox through a gap it can't physically fit through.
          if (dx !== 0 && dy !== 0) {
            if (this.cellBlocked(cy * NAV_COLS + nx, avoidWater)) continue;
            if (this.cellBlocked(ny * NAV_COLS + cx, avoidWater)) continue;
          }

          const tentative = baseG + (dx !== 0 && dy !== 0 ? SQRT2 : 1);
          const known = gScore.get(neighbor);
          if (known !== undefined && tentative >= known) continue;

          gScore.set(neighbor, tentative);
          cameFrom.set(neighbor, current);
          open.push(neighbor, tentative + octile(nx, ny));
        }
      }
    }

    if (!found) return null;

    const cells: number[] = [];
    for (let node = goal; node !== start; node = cameFrom.get(node)!) cells.push(node);
    cells.reverse();

    const points = cells.map((cell) => {
      const cx = cell % NAV_COLS;
      const cy = (cell - cx) / NAV_COLS;
      return { x: (cx + 0.5) * NAV_CELL, y: (cy + 0.5) * NAV_CELL };
    });

    // Aim at the real target for the last leg — but only when the goal cell
    // is genuinely the target's own cell. If it was relocated out of an
    // obstacle, the cell centre is as close as a fox can actually stand.
    if (!goalRelocated && points.length > 0) {
      points[points.length - 1] = { x: toX, y: toY };
    }

    return this.simplifyPath(fromX, fromY, points, avoidWater);
  }

  /** Greedy string-pull: keep a waypoint only when the previous one can't already see past it. */
  private simplifyPath(
    fromX: number,
    fromY: number,
    points: { x: number; y: number }[],
    avoidWater = false,
  ): { x: number; y: number }[] {
    const out: { x: number; y: number }[] = [];
    let anchorX = fromX;
    let anchorY = fromY;

    for (let i = 0; i < points.length; i++) {
      const isLast = i === points.length - 1;
      if (isLast || !this.hasClearPath(anchorX, anchorY, points[i + 1].x, points[i + 1].y, avoidWater)) {
        out.push(points[i]);
        anchorX = points[i].x;
        anchorY = points[i].y;
      }
    }

    return out;
  }

  /**
   * Places trees and rocks as clusters. Occupancy is tracked on the fine
   * GRID_CELL grid, but each resource reserves an NxN block of those cells
   * (its own SPAN) — so a single tree can span multiple grid squares, and
   * two contiguous cluster members (SPAN apart) always sit edge-to-edge.
   */
  private generateClusters(margin: number): void {
    const fineCols = Math.floor((MAP_SIZE - margin * 2) / GRID_CELL);
    const fineRows = fineCols;
    const occupied = new Set<string>();
    const key = (gx: number, gy: number): string => `${gx},${gy}`;
    const inBounds = (gx: number, gy: number): boolean => gx >= 0 && gy >= 0 && gx < fineCols && gy < fineRows;

    const footprintFree = (
      gx: number,
      gy: number,
      spanCells: number,
      desertOnly?: boolean,
      desertMinX?: number,
      tundraOnly = false,
    ): boolean => {
      for (let dy = 0; dy < spanCells; dy++) {
        for (let dx = 0; dx < spanCells; dx++) {
          if (!inBounds(gx + dx, gy + dy) || occupied.has(key(gx + dx, gy + dy))) return false;
        }
      }
      const span = spanCells * GRID_CELL;
      const centerX = margin + gx * GRID_CELL + span / 2;
      const centerY = margin + gy * GRID_CELL + span / 2;
      if (this.isBlockedByLake(centerX, centerY, span / 2)) return false;

      // Every other biome's clusters stay out of the desert's own column
      // entirely (it replaces them there — see isInDesert); the desert's own
      // clusters (diamond) require the opposite, and diamond further
      // requires the biome's far side (desertMinX — see DIAMOND_FAR_X).
      const inDesert = isInDesert(centerX, centerY);
      if (desertOnly) {
        if (!inDesert) return false;
        if (desertMinX !== undefined && centerX < desertMinX) return false;
      } else if (inDesert) {
        return false;
      }
      // Same deal for the tundra corner: its own configs need the inside,
      // everyone else stays out.
      if (tundraOnly !== isInTundra(centerX, centerY)) return false;
      return true;
    };

    // Union-find over every placed tree's footprint anchor, tracking the
    // size of the connected (orthogonally-touching) patch it belongs to —
    // shared across both tree passes (plains + dark forest) so a config
    // whose maxGroupSize caps its patch size sees the true merged size even
    // when the neighbor came from the other pass.
    const treeGroupParent = new Map<string, string>();
    const treeGroupSize = new Map<string, number>();
    const findTreeGroup = (k: string): string => {
      const p = treeGroupParent.get(k)!;
      if (p === k) return k;
      const root = findTreeGroup(p);
      treeGroupParent.set(k, root);
      return root;
    };
    const unionTreeGroups = (a: string, b: string): void => {
      const ra = findTreeGroup(a);
      const rb = findTreeGroup(b);
      if (ra === rb) return;
      const merged = (treeGroupSize.get(ra) ?? 1) + (treeGroupSize.get(rb) ?? 1);
      treeGroupParent.set(ra, rb);
      treeGroupSize.set(rb, merged);
    };
    const treeNeighborAnchors = (gx: number, gy: number, spanCells: number): [number, number][] => [
      [gx + spanCells, gy], [gx - spanCells, gy], [gx, gy + spanCells], [gx, gy - spanCells],
    ];
    /** Size the connected tree patch would grow to if a new tree were placed at (gx, gy). */
    const treeGroupSizeIfPlaced = (gx: number, gy: number, spanCells: number): number => {
      const roots = new Set<string>();
      for (const [nx, ny] of treeNeighborAnchors(gx, gy, spanCells)) {
        const k = key(nx, ny);
        if (treeGroupParent.has(k)) roots.add(findTreeGroup(k));
      }
      let total = 1;
      for (const r of roots) total += treeGroupSize.get(r) ?? 1;
      return total;
    };
    const registerTreeGroup = (gx: number, gy: number, spanCells: number): void => {
      const k = key(gx, gy);
      treeGroupParent.set(k, k);
      treeGroupSize.set(k, 1);
      for (const [nx, ny] of treeNeighborAnchors(gx, gy, spanCells)) {
        const nk = key(nx, ny);
        if (treeGroupParent.has(nk)) unionTreeGroups(k, nk);
      }
    };

    const place = (type: ResourceType, gx: number, gy: number, spanCells: number, span: number, sizeScale?: number): void => {
      const x = margin + gx * GRID_CELL + span / 2;
      const y = margin + gy * GRID_CELL + span / 2;
      const r = new ServerResource(type, x, y, sizeScale);
      this.resources.set(r.id, r);
      this.insertGrid(r);
      for (let dy = 0; dy < spanCells; dy++) {
        for (let dx = 0; dx < spanCells; dx++) {
          occupied.add(key(gx + dx, gy + dy));
        }
      }
    };

    // Seeds and grows one cluster config's worth of members, optionally
    // confining seed placement to fine-grid rows `[seedGYMinForX(seedGX),
    // seedGYMaxForX(seedGX))` — used to keep a pass entirely within one
    // biome (plains-only, forest-only) or to pile extra members into the
    // dark forest band on top of a separate map-wide pass, without touching
    // that other pass's own distribution. Taking a function of the seed's
    // own column (rather than one fixed row cutoff) is what lets a
    // biome-confined pass follow the meandering biome edge instead of
    // stopping at a flat line.
    const pickScale = ([lo, hi]: [number, number]): number => Math.round((lo + Math.random() * (hi - lo)) * 100) / 100;

    // A quarry (see ClusterConfig.quarry): a big boulder at the seed, maybe
    // a second big one leaning against it, then small stones scattered
    // loosely around both. Each rock reserves a footprint sized to what's
    // actually drawn, so big ones get room to themselves and small ones can
    // tuck in close without overlapping.
    const runQuarry = (
      cfg: ClusterConfig,
      seedGYMinForX: (seedGX: number) => number,
      seedGYMaxForX: (seedGX: number) => number,
    ): void => {
      const cellsFor = (scale: number): number => Math.max(3, Math.ceil((cfg.span * scale) / GRID_CELL));
      const bigCells = cellsFor(BIG_ROCK_SCALE[1]);
      let placed = 0;
      let seedAttempts = 0;
      // Places a rock of `scale` centred as near (cx, cy) — fine-grid cells — as its footprint allows.
      const tryPlace = (cx: number, cy: number, scale: number): boolean => {
        const cells = cellsFor(scale);
        const gx = Math.round(cx - cells / 2);
        const gy = Math.round(cy - cells / 2);
        if (!footprintFree(gx, gy, cells, cfg.desertOnly, cfg.desertMinX, !!cfg.tundraOnly)) return false;
        place(cfg.type, gx, gy, cells, cells * GRID_CELL, scale);
        placed++;
        return true;
      };

      while (placed < cfg.targetCount && seedAttempts < cfg.targetCount * 30) {
        seedAttempts++;
        const seedGX = Math.floor(Math.random() * Math.max(1, fineCols - bigCells));
        const seedGYMax = Math.min(seedGYMaxForX(seedGX), fineRows);
        const seedGYMin = Math.max(0, Math.min(seedGYMinForX(seedGX), seedGYMax - bigCells));
        const seedGYRange = Math.max(1, seedGYMax - bigCells - seedGYMin);
        const seedGY = seedGYMin + Math.floor(Math.random() * seedGYRange);
        const cx = seedGX + bigCells / 2;
        const cy = seedGY + bigCells / 2;
        if (!tryPlace(cx, cy, pickScale(BIG_ROCK_SCALE))) continue;

        const clusterSize = cfg.minClusterSize + Math.floor(Math.random() * (cfg.maxClusterSize - cfg.minClusterSize + 1));
        let members = 1;
        // A second big boulder about half the time, right up against the first.
        if (clusterSize >= 5 && Math.random() < 0.55) {
          for (let attempt = 0; attempt < 12; attempt++) {
            const a = Math.random() * Math.PI * 2;
            const scale = pickScale([BIG_ROCK_SCALE[0] - 0.15, BIG_ROCK_SCALE[1] - 0.2]);
            const d = (cellsFor(BIG_ROCK_SCALE[1]) + cellsFor(scale)) / 2 + 0.5;
            if (tryPlace(cx + Math.cos(a) * d, cy + Math.sin(a) * d, scale)) { members++; break; }
          }
        }
        // The rest: small stones, scattered out to spreadRadius spans from the seed.
        const reach = cfg.spreadRadius * (cfg.span / GRID_CELL) + bigCells / 2;
        let attempts = 0;
        while (members < clusterSize && placed < cfg.targetCount && attempts < clusterSize * 12) {
          attempts++;
          const a = Math.random() * Math.PI * 2;
          const d = bigCells / 2 + Math.random() * (reach - bigCells / 2);
          if (tryPlace(cx + Math.cos(a) * d, cy + Math.sin(a) * d, pickScale(SMALL_ROCK_SCALE))) members++;
        }
      }
    };

    const runClusterConfig = (
      cfg: ClusterConfig,
      seedGYMinForX: (seedGX: number) => number,
      seedGYMaxForX: (seedGX: number) => number,
    ): void => {
      if (cfg.quarry) {
        runQuarry(cfg, seedGYMinForX, seedGYMaxForX);
        return;
      }
      const spanCells = Math.round(cfg.span / GRID_CELL);
      let placed = 0;
      let seedAttempts = 0;

      while (placed < cfg.targetCount && seedAttempts < cfg.targetCount * 30) {
        seedAttempts++;
        const seedGX = Math.floor(Math.random() * Math.max(1, fineCols - spanCells));
        const seedGYMax = Math.min(seedGYMaxForX(seedGX), fineRows);
        const seedGYMin = Math.max(0, Math.min(seedGYMinForX(seedGX), seedGYMax - spanCells));
        const seedGYRange = Math.max(1, seedGYMax - spanCells - seedGYMin);
        const seedGY = seedGYMin + Math.floor(Math.random() * seedGYRange);
        if (!footprintFree(seedGX, seedGY, spanCells, cfg.desertOnly, cfg.desertMinX, !!cfg.tundraOnly)) continue;
        if (cfg.type === 'tree' && cfg.maxGroupSize !== undefined
          && treeGroupSizeIfPlaced(seedGX, seedGY, spanCells) > cfg.maxGroupSize) continue;

        place(cfg.type, seedGX, seedGY, spanCells, cfg.span);
        if (cfg.type === 'tree') registerTreeGroup(seedGX, seedGY, spanCells);
        placed++;

        const clusterSize = cfg.minClusterSize + Math.floor(Math.random() * (cfg.maxClusterSize - cfg.minClusterSize + 1));
        const members: [number, number][] = [[seedGX, seedGY]];
        let memberCount = 1;
        let growAttempts = 0;

        while (memberCount < clusterSize && placed < cfg.targetCount && growAttempts < clusterSize * 10) {
          growAttempts++;

          let nx: number, ny: number;
          if (cfg.contiguous) {
            // Grow from a random existing member into an orthogonal neighbor
            // one SPAN away — guarantees every new footprint touches the
            // cluster, so the rendered canopies always share an edge.
            const [cx, cy] = members[Math.floor(Math.random() * members.length)];
            const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
            nx = cx + dx * spanCells;
            ny = cy + dy * spanCells;
          } else {
            // Scatter loosely around the seed — members don't need to touch.
            const jitter = (): number => (Math.floor(Math.random() * (cfg.spreadRadius * 2 + 1)) - cfg.spreadRadius) * spanCells;
            nx = seedGX + jitter();
            ny = seedGY + jitter();
          }

          if (!footprintFree(nx, ny, spanCells, cfg.desertOnly, cfg.desertMinX, !!cfg.tundraOnly)) continue;
          if (cfg.type === 'tree' && cfg.maxGroupSize !== undefined
            && treeGroupSizeIfPlaced(nx, ny, spanCells) > cfg.maxGroupSize) continue;

          place(cfg.type, nx, ny, spanCells, cfg.span);
          if (cfg.type === 'tree') registerTreeGroup(nx, ny, spanCells);
          members.push([nx, ny]);
          memberCount++;
          placed++;
        }
      }
    };

    // Row cutoff following the sea's actual meandering coastline (see
    // seaSandStartAt) — every map-wide/plains pass below caps its max row
    // here instead of at fineRows, so nothing seeds itself onto the beach or
    // out in the water. Same "function of the seed's own column" deal as
    // forestBandRowsAt below, for the same reason: a flat row cutoff
    // wouldn't follow the coastline's wander.
    const seaBandRowsAt = (seedGX: number): number => {
      const worldX = margin + seedGX * GRID_CELL;
      return Math.max(1, Math.floor((seaSandStartAt(worldX) - margin) / GRID_CELL));
    };

    for (const cfg of CLUSTER_CONFIG) runClusterConfig(cfg, () => 0, seaBandRowsAt);

    // Row cutoff following the dark forest's actual meandering edge (see
    // darkForestBandAt) — shared by every biome-confined pass below. Forest
    // passes use it as their max row (seed above the line); the plains pass
    // uses it as its min row (seed below the line). Taking it as a function
    // of the seed's own column, rather than one fixed row, is what lets each
    // pass follow the wandering border instead of stopping at a flat line.
    const forestBandRowsAt = (seedGX: number): number => {
      const worldX = margin + seedGX * GRID_CELL;
      return Math.max(1, Math.floor((darkForestBandAt(worldX) - margin) / GRID_CELL));
    };

    // Wild crops go in before the plains fill up with trees and rocks, so
    // there's still room for a whole patch to grow together.
    runClusterConfig(CARROT_PATCH, forestBandRowsAt, seaBandRowsAt);
    runClusterConfig(PUMPKIN_PATCH, forestBandRowsAt, seaBandRowsAt);
    for (const cfg of [...FOREST_CROP_PATCHES, ...TUNDRA_CROP_PATCHES]) runClusterConfig(cfg, () => 0, forestBandRowsAt);

    // Plains trees/rocks: confined to y >= the band, i.e. everywhere the
    // dark forest passes below aren't (and y <= the sea's own band, so they
    // stop short of the beach) — so the two biomes' densities (and, for
    // rocks, clustering) can be tuned independently without one pass's seed
    // pool eating into the other's.
    runClusterConfig(PLAINS_TREE_CONFIG, forestBandRowsAt, seaBandRowsAt);
    runClusterConfig(PLAINS_ROCK_CONFIG, forestBandRowsAt, seaBandRowsAt);

    // Dark forest trees/rocks, seeds confined to y < the band. A seeded
    // cluster can still grow a member or two past the band edge (growth
    // direction is random) — a nice side effect that keeps density trailing
    // off gradually, echoing the ground gradient rather than stopping dead
    // at a hard line. (Doesn't apply to rocks here — DARK_FOREST_ROCK_CONFIG
    // never grows past its single seed.)
    runClusterConfig(DARK_FOREST_TREE_BOOST, () => 0, forestBandRowsAt);
    runClusterConfig(DARK_FOREST_ROCK_CONFIG, () => 0, forestBandRowsAt);

    // Gold veins, seeded only in the rows nearest the top of the map
    // (constant cutoff, not tied to the meandering forest edge like above —
    // "the top of the dark forest" is a fixed depth, not the border itself).
    const goldBandRowsAt = (): number => Math.max(1, Math.floor((GOLD_TOP_BAND - margin) / GRID_CELL));
    runClusterConfig(GOLD_CLUSTER, () => 0, goldBandRowsAt);

    // Diamond veins, seeded only in the rows nearest the top of the desert
    // (see DIAMOND_MAX_Y) — the same fixed-depth-cutoff idea goldBandRowsAt
    // uses just above, pinning deposits to the desert's own top-right
    // corner alongside footprintFree's desertOnly/desertMinX (the corner's
    // other two bounds).
    const diamondBandRowsAt = (): number => Math.max(1, Math.floor((DIAMOND_MAX_Y - margin) / GRID_CELL));
    runClusterConfig(DIAMOND_CLUSTER, () => 0, diamondBandRowsAt);

    // Cacti across the whole desert — seeded within the forest's rows (the
    // desert's southern edge is that same line), then confined to the desert
    // itself by footprintFree's desertOnly.
    runClusterConfig(CACTUS_CLUSTER, () => 0, forestBandRowsAt);

    // The frozen tundra's own passes — seeded within the forest's rows, then
    // confined to the tundra corner itself by footprintFree's tundraOnly.
    // Seeding x is map-wide, so most seeds miss the corner and are simply
    // retried (runClusterConfig allows 30 attempts per target).
    runClusterConfig(ICE_CLUSTER, () => 0, forestBandRowsAt);
    runClusterConfig(TUNDRA_TREE_CONFIG, () => 0, forestBandRowsAt);
    runClusterConfig(TUNDRA_ROCK_CONFIG, () => 0, forestBandRowsAt);
  }

  private spawnAt(type: ResourceType, x: number, y: number): void {
    const r = new ServerResource(type, x, y);
    this.resources.set(r.id, r);
    this.insertGrid(r);
  }

  // ── Grid helpers ───────────────────────────────────────────────────────────

  private insertGrid(r: ServerResource): void {
    const cx = Math.floor(r.x / CELL);
    const cy = Math.floor(r.y / CELL);
    const key = cellKey(cx, cy);
    if (!this.grid.has(key)) this.grid.set(key, new Set());
    this.grid.get(key)!.add(r.id);
  }

  // ── Public queries ─────────────────────────────────────────────────────────

  /**
   * Returns living resources within `radius` of (x, y) — or every resource
   * there, dead ones included, with `includeDead`.
   *
   * Harvested resources don't move, they just wait out a respawn timer and
   * come back in the same spot, so anything deciding what may permanently
   * occupy a piece of ground (structure placement) has to count them. Moment
   * -to-moment questions — what can I hit, what am I walking into — want the
   * living ones only.
   */
  getNearby(x: number, y: number, radius: number, includeDead = false): ServerResource[] {
    const result: ServerResource[] = [];
    const r2 = radius * radius;

    const minCx = Math.max(0, Math.floor((x - radius) / CELL));
    const maxCx = Math.min(COLS - 1, Math.floor((x + radius) / CELL));
    const minCy = Math.max(0, Math.floor((y - radius) / CELL));
    const maxCy = Math.min(ROWS - 1, Math.floor((y + radius) / CELL));

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const cell = this.grid.get(cellKey(cx, cy));
        if (!cell) continue;
        for (const id of cell) {
          const r = this.resources.get(id);
          if (!r) continue;
          if (r.isDead && !includeDead) continue;
          const dx = r.x - x;
          const dy = r.y - y;
          if (dx * dx + dy * dy <= r2) result.push(r);
        }
      }
    }

    return result;
  }

  // ── Update ─────────────────────────────────────────────────────────────────

  /**
   * `isRespawnBlocked` gates a resource whose timer has run out from
   * actually coming back — see ServerResource.update — so a wall or bench
   * built over a stump keeps it from growing back underneath. Passed in
   * rather than known here because "occupied" means "a structure sits on
   * it," and structures are Game's concern, not World's.
   */
  update(dt: number, isRespawnBlocked: (x: number, y: number, type: ResourceType, sizeScale: number) => boolean): void {
    for (const r of this.resources.values()) {
      if (r.update(dt, () => isRespawnBlocked(r.x, r.y, r.type, r.sizeScale))) this.setResourceNavBlocking(r.id, true); // respawned this frame — solid again
    }
  }
}
