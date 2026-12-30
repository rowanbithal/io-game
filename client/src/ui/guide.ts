/**
 * The "How to play" book's words — pure data, no drawing (see
 * HUD.drawGuide). One page-spread per bookmark; to cover a new feature, add
 * a line to the page it belongs on, or a page to GUIDE_PAGES. Numbers come
 * from the shared constants so they can't drift from what the game does.
 *
 * Anything in [square brackets] is drawn as a key.
 */
import {
  BEETLE_KILL_SCORE,
  CAMPFIRE_LIFETIME,
  FISH_SCORE,
  FOX_KILL_SCORE,
  RESOURCE_SCORE,
  SPIDER_KILL_SCORE,
  SURVIVAL_SCORE_PER_SECOND,
  TREASURE_REFILL_SECONDS,
  TREASURE_SCORE,
  WET_GROWTH_MULTIPLIER,
} from '@io-game/shared';
import { REGIONS } from './regions';

export interface GuideSection {
  heading: string;
  lines: string[];
}

export interface GuidePage {
  id: string;
  name: string;
  tagline: string;
  left: GuideSection[];
  right: GuideSection[];
}

const regionSections: GuideSection[] = REGIONS.map((r) => ({
  heading: r.name,
  lines: [`Find: ${r.finds.toLowerCase()}.`, `Beware: ${r.dangers.toLowerCase()}.`, r.advice],
}));

export const GUIDE_PAGES: GuidePage[] = [
  {
    id: 'controls',
    name: 'Controls',
    tagline: 'Every key in the game',
    left: [
      {
        heading: 'Moving and doing',
        lines: [
          '[WASD] or arrow keys: move',
          '[Left-click] or [E]: gather and attack. Hold to keep swinging.',
          '[Right-click] or [F]: use what you’re holding. Place, fish, till, plant or water.',
          '[1]–[9] or mouse wheel: pick a hotbar slot',
          '[C]: open a chest beside you',
        ],
      },
      {
        heading: 'Your hotbar',
        lines: [
          'Click food to eat it, and armor to wear it.',
          'Drag an item out to drop it. Hold [Shift] to drop one.',
        ],
      },
    ],
    right: [
      {
        heading: 'Menus',
        lines: [
          '[H]: this guide',
          '[R]: recipes',
          '[B]: animals',
          '[V]: trading post and market',
          '[M]: full map',
          '[O]: settings',
          '[Esc]: close',
        ],
      },
      {
        heading: 'Everything else',
        lines: ['[T] or [Enter]: chat', '[N]: sound on or off', '[G]: graphics quality'],
      },
    ],
  },
  {
    id: 'survival',
    name: 'Survival',
    tagline: 'Keep all four bars up',
    left: [
      {
        heading: 'Health',
        lines: ['Heals by itself while you’re fed, warm and not thirsty. Much faster beside a campfire.'],
      },
      { heading: 'Food', lines: ['Berries and mushrooms are a snack. Cooked meat and bread are a meal.'] },
      { heading: 'Temperature', lines: ['Falls at night and in the tundra. Rain chills you too.'] },
      { heading: 'Thirst', lines: ['Wade into water to drink. You only have a few seconds of breath, so don’t linger.'] },
    ],
    right: [
      {
        heading: 'Your first day',
        lines: [
          'Gather wood, then craft an axe and a pickaxe.',
          `Have a campfire ready before dark. It burns for ${CAMPFIRE_LIFETIME} seconds, so carry spares.`,
          'A crafting bench unlocks stone tools and better.',
        ],
      },
      {
        heading: 'When you die',
        lines: [
          'You lose what you carry, most of what you built, and your score.',
          'Storage chests and your bedroll stay. You wake up beside the bedroll.',
        ],
      },
    ],
  },
  {
    id: 'farming',
    name: 'Farming',
    tagline: 'Grow your own food instead of searching for it',
    left: [
      {
        heading: 'Planting',
        lines: [
          '1. Craft a wooden hoe. [Right-click] open grass on the plains to till it.',
          '2. Craft seeds from berries or wheat.',
          '3. Hold the seeds and [Right-click] the tilled soil.',
        ],
      },
      {
        heading: 'Watering',
        lines: [
          `Hold a watering can and [Right-click]. Wet crops grow ${WET_GROWTH_MULTIPLIER}× faster.`,
          'Refill the can by wading into water. Rain waters crops for free.',
        ],
      },
    ],
    right: [
      {
        heading: 'Harvesting',
        lines: ['Hit a grown crop to harvest it.', 'Wheat is picked once. A berry bush keeps fruiting.'],
      },
      {
        heading: 'What it’s for',
        lines: [
          'Bake wheat into bread at a campfire.',
          'Trade berries and wheat for wood, stone, gold and diamonds at the trading post [V].',
        ],
      },
    ],
  },
  {
    id: 'fishing',
    name: 'Fishing',
    tagline: 'One of the quickest ways to score',
    left: [
      {
        heading: 'Getting a rod',
        lines: ['Craft it from wood and string. Spiders drop string, and they come out at night.'],
      },
      {
        heading: 'Catching fish',
        lines: ['Hold the rod and [Right-click] a lake or the sea.', 'Wait for a bite. The fish goes into your hotbar.'],
      },
    ],
    right: [
      {
        heading: 'Why bother',
        lines: [
          `Every catch is worth ${FISH_SCORE} score.`,
          'Fish also trade for wood, stone, gold and diamonds [V].',
        ],
      },
      {
        heading: 'Rare fish',
        lines: ['Cast onto the tundra’s frozen lake for fish found nowhere else.', 'See them all in the animals book [B].'],
      },
    ],
  },
  {
    id: 'trading',
    name: 'Trading',
    tagline: 'Press V anywhere. You don’t need to visit a shop',
    left: [
      {
        heading: 'Trading post',
        lines: [
          'The Crops and Fish tabs swap berries, wheat and fish for wood, stone, gold and diamonds.',
          'Set the quantity at the bottom to trade in bulk.',
        ],
      },
    ],
    right: [
      {
        heading: 'Market',
        lines: [
          'The Market tab sells almost anything you carry for score.',
          'Prices move up and down. Click an item to see its graph, and sell when it’s high.',
          'Crafted items sell for more than their materials.',
        ],
      },
    ],
  },
  {
    id: 'regions',
    name: 'Regions',
    tagline: 'Press M to see where they are',
    left: regionSections.slice(0, 3),
    right: regionSections.slice(3),
  },
  {
    id: 'score',
    name: 'Score',
    tagline: 'Your best life each week goes on the homepage board',
    left: [
      {
        heading: 'What earns score',
        lines: [
          `Staying alive: ${SURVIVAL_SCORE_PER_SECOND * 60} a minute`,
          `Catching a fish: ${FISH_SCORE}`,
          `Looting island treasure: ${TREASURE_SCORE}`,
          `Mining a diamond: ${RESOURCE_SCORE.diamond}, or gold: ${RESOURCE_SCORE.gold}`,
          `Killing a fox: ${FOX_KILL_SCORE}, spider: ${SPIDER_KILL_SCORE}, beetle: ${BEETLE_KILL_SCORE}`,
          `Gathering wood: ${RESOURCE_SCORE.wood}, stone: ${RESOURCE_SCORE.stone}`,
          'Selling at the market: whatever the price is',
        ],
      },
    ],
    right: [
      {
        heading: 'Keeping it',
        lines: [
          'Your score goes back to zero when you die, but your best one this week still counts.',
          'Killing other players earns no score. They drop half of what they carry instead.',
        ],
      },
      {
        heading: 'Treasure',
        lines: [
          `Each island’s chest refills ${TREASURE_REFILL_SECONDS / 60} minutes after it’s looted.`,
          'A ready chest near you shows gold on the small map.',
        ],
      },
    ],
  },
];
