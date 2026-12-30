/**
 * Flavor text for the animal compendium — pure data, no drawing. Portraits
 * are dispatched by `id` in HUD.drawAnimalPortrait, which picks the matching
 * sprite out of Renderer.ts (or, for fish, draws a representative species).
 *
 * The wording here is meant to describe actual behavior (see Game.ts's
 * updateFoxes/updateSpiders and Renderer.ts's firefly/fish simulations)
 * rather than invent lore that doesn't match what the game does.
 */
export interface AnimalEntry {
  id: string;
  name: string;
  tagline: string;
  paragraphs: string[];
}

export const ANIMALS: AnimalEntry[] = [
  {
    id: 'fox',
    name: 'Fox',
    tagline: 'Dark forest hunter',
    paragraphs: [
      'Foxes belong to the dark forest — that’s where they spawn, and they know every trunk in it. Given a clear run they’ll sprint straight at you, but the moment something solid is in the way they path around it, so weaving between trees rarely shakes one off the way it does simpler threats.',
      'Their nose goes cold fast outside their own woods, though: chase or be chased too far past the treeline and a fox breaks off outright rather than following you onto the open plains. Stay lost long enough with nobody to hunt and it gives up and disappears entirely.',
      'Once locked onto a scent it stays locked on until you put real distance between you — a closer target can still steal its attention, but a fox won’t drop a chase just because you’re momentarily out of sight. They hunt day and night, just far more of them prowl after dark.',
      'A dead fox drops meat, not string — worth cooking over a campfire before it’s eaten — plus a hide of leather, already tanned and ready to sew into a backpack alongside a spider’s string.',
    ],
  },
  {
    id: 'arctic_fox',
    name: 'Arctic Fox',
    tagline: 'Frozen tundra hunter',
    paragraphs: [
      'The frozen tundra’s own fox — the same hunter as its dark forest cousin, wearing a thick white winter coat that makes it hard to pick out against the snow until it’s already running at you.',
      'It hunts the same way, routing around trees and rocks rather than through them, and it keeps to its own corner of the map: chase one far enough out of the snow and it gives up and turns back.',
      'Besides meat and leather, a dead arctic fox leaves its fur behind — the only source of it. Fur is what a fur coat and a bedroll are sewn from.',
    ],
  },
  {
    id: 'spider',
    name: 'Spider',
    tagline: 'Night-only threat',
    paragraphs: [
      'Spiders are creatures of the dark, full stop — the instant day breaks, every spider on the map vanishes outright. There’s no such thing as a daytime spider; wait out the night in one spot and the threat clears itself.',
      'They spawn map-wide once the sun goes down, but the dark forest breeds them fastest of all — a second, quicker timer rolls just for spots inside the treeline, so the woods get thick with them well before the open plains do.',
      'Eight legs, a wide low body, and a nasty bite. Slower than a player on foot, so a straight sprint always outruns one in the open — but tougher and harder-hitting than a fox if it catches you standing still.',
      'Killing one drops string — useful for a fishing rod, and for a backpack alongside a fox’s leather.',
    ],
  },
  {
    id: 'beetle',
    name: 'Beetle',
    tagline: 'Desert hunter',
    paragraphs: [
      'Beetles belong to the desert the way foxes belong to the dark forest — that quarter of the map, east of the plains, is where they spawn and where they stay. There’s nothing dense enough out there to route around, so a beetle doesn’t pathfind like a fox does — it just scuttles straight at you.',
      'Once locked onto a scent it stays locked on until you put real distance between you, same sticky aggro a fox shows — but stray far enough past the desert’s edge and it breaks off and gives up rather than following you back into the plains.',
      'The heat is the real threat, not just the bite: thirst drains faster out there, and the ground itself is a mild, constant drag on how fast you can move. A beetle catching you already slowed and dehydrating is a worse fight than the same beetle anywhere else.',
      'A dead beetle drops meat, same as a fox — worth cooking over a campfire before it’s eaten.',
    ],
  },
  {
    id: 'pet_fox',
    name: 'Pet Fox',
    tagline: 'Tamed with raw meat',
    paragraphs: [
      'Any wild fox can be tamed. Hold raw meat and swing at it: instead of hurting it, you feed it, and it calms down for a moment. Feed it three times and it is yours, with a red collar and your name over its head.',
      'A pet fox follows you everywhere and bites anything hostile that comes close to you: spiders, wild foxes, beetles, even bosses. Whatever it kills drops straight into your hotbar, along with the score.',
      'It heals over time and catches up if you leave it behind. You can only have one, and it runs back to the wild if you die. Other players can still hurt it, so keep it close.',
    ],
  },
  {
    id: 'frost_wolf',
    name: 'Frost Wolf',
    tagline: 'Boss of the frozen tundra',
    paragraphs: [
      'A huge white wolf that wakes somewhere in the frozen tundra. Everyone on the server is told when it appears, and the map and minimap mark where it is.',
      'Before it slams the ground, a red circle shows where the blow will land: step out of it. Its special move is a charge: a pale lane appears in front of it, and a moment later it lunges straight down that lane. Step sideways.',
      'Whoever lands the killing blow gets a Frost Fang, plus fur and meat. It comes back about ten minutes after it dies.',
    ],
  },
  {
    id: 'giant_scarab',
    name: 'Giant Scarab',
    tagline: 'Boss of the desert',
    paragraphs: [
      'A beetle the size of a cart, living deep in the desert. It slams like the other bosses, with a red circle showing where.',
      'Every so often it digs under the sand and vanishes. An orange circle follows you around: when it stops following, the scarab is about to burst up underneath it. Keep moving and get out of the circle.',
      'Its killer gets a Scarab Shell, meat and a couple of diamonds.',
    ],
  },
  {
    id: 'spider_queen',
    name: 'Spider Queen',
    tagline: 'Boss of the dark forest',
    paragraphs: [
      'A crowned spider that rules the dark forest. Her bite is a slam with a red circle, like the other bosses.',
      'When a purple circle appears around her, she is calling her brood: three spiders crawl out to fight beside her, up to six at a time. Deal with them, or they will wear you down while you fight her.',
      'Her killer gets Queen’s Silk, string and gold. One trophy from each of the three bosses, plus a suit of diamond armor, makes Titan Armor, the strongest armor in the game.',
    ],
  },
  {
    id: 'fish',
    name: 'Fish',
    tagline: 'Lake & sea catch',
    paragraphs: [
      'Cast a fishing rod into any lake, or the sea along the map’s southern coast, and something will eventually bite — what you land is mostly down to chance, not skill.',
      'Most catches are common stuff: Silverfin and Olive Perch turn up constantly. Bluegill is scarcer, Crimson Snapper and Koi rarer still, and right at the bottom of the odds sit two legendary catches — the gold-scaled Golden Carp and the near-mythical Amethyst Eel.',
      'The tundra’s frozen lake is the one place location matters: cast onto the ice and only the commons and two cold-water species bite — the Frost Pike and the rare Glacier Char, neither of which lives anywhere else.',
      'Whatever’s landed goes straight into the inventory like any other item — nothing is auto-eaten, so a prize catch can be kept, cooked, or handed off same as anything else.',
    ],
  },
  {
    id: 'firefly',
    name: 'Firefly',
    tagline: 'Forest ambience',
    paragraphs: [
      'The one creature in the dark forest that will never so much as notice you. Fireflies don’t fight, don’t flee, and can’t be caught or harvested — they’re pure atmosphere, drifting light with nothing behind it but the glow.',
      'Each one loops around a fixed spot in the forest rather than roaming free, which is why the swarm stays spread evenly through the trees instead of slowly drifting together into one clump.',
      'Near invisible by day, they only really come alive at dusk and through the night — and even then, each one blinks on its own private rhythm rather than in unison with the rest of the swarm.',
    ],
  },
];
