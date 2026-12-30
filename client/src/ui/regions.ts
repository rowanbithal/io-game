/**
 * The world's regions, in the words a player needs: what's worth going there
 * for and what will hurt them. Pure data — read by both the notes around the full map
 * (see mapLabels.ts) and the guide's Regions page (see guide.ts), so a region
 * only ever has to be described here.
 */
import { MAP_SIZE, TUNDRA_BAND, DESERT_BAND, DARK_FOREST_BAND, SEA_BAND } from '@io-game/shared';

export interface Region {
  id: string;
  name: string;
  /** What's worth going there for. Kept short: it has to fit beside the map. */
  finds: string;
  /** What will hurt you there. */
  dangers: string;
  /** The guide's one-line advice. */
  advice: string;
  /** Which side of the map its note prefers (see mapLabels.ts). */
  side: 'left' | 'right' | 'top';
  /** World position its note's arrow points at; null points at the nearest island. */
  at: { x: number; y: number } | null;
}

export const REGIONS: Region[] = [
  {
    id: 'plains',
    name: 'Plains',
    finds: 'Wood, wheat, rabbits, deer',
    dangers: 'Spiders at night',
    advice: 'Where you start, and the only place you can farm. Look for wild carrots and pumpkins.',
    side: 'left',
    at: { x: MAP_SIZE * 0.2, y: (DARK_FOREST_BAND + SEA_BAND) / 2 },
  },
  {
    id: 'dark_forest',
    name: 'Dark Forest',
    finds: 'Gold, leather',
    dangers: 'Foxes, the Spider Queen',
    advice: 'Gold lies along its north edge. Bring a stone pickaxe and a sword.',
    side: 'top',
    at: { x: (TUNDRA_BAND + DESERT_BAND) / 2, y: DARK_FOREST_BAND / 2 },
  },
  {
    id: 'tundra',
    name: 'Frozen Tundra',
    finds: 'Ice, fur, rare fish',
    dangers: 'Blizzards, the Frost Wolf',
    advice: 'Cold even by day. Wear a fur coat, and wait out blizzards by a fire or wall.',
    side: 'left',
    at: { x: TUNDRA_BAND / 2, y: DARK_FOREST_BAND / 2 },
  },
  {
    id: 'desert',
    name: 'Desert',
    finds: 'Diamonds, cactus',
    dangers: 'Sandstorms, the Giant Scarab',
    advice: 'Diamonds sit in the far corner and need a gold pickaxe. Beetles hunt here. Drink at the oasis.',
    side: 'right',
    // Below the oasis at the desert's middle.
    at: { x: (DESERT_BAND + MAP_SIZE) / 2, y: DARK_FOREST_BAND * 0.8 },
  },
  {
    id: 'islands',
    name: 'Treasure Islands',
    finds: 'Chests of gold and diamonds',
    dangers: 'Drowning on the way',
    advice: 'Hold a raft in the water to paddle there safely, or wade from the nearest beach with a full breath.',
    side: 'right',
    at: null,
  },
];
