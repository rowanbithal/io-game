/**
 * The death screen's advice: one thing that would have helped, by what killed
 * the player. Keys are the server's causes (every `hurt(…, cause)` call);
 * anything not listed is another player's name.
 */
import { CHEST_SLOTS } from '@io-game/shared';

const TIPS: Record<string, string> = {
  starvation: 'Pick berries and mushrooms early, then click them in your hotbar to eat. Cooked meat and bread fill you up far more.',
  'the cold': 'Craft a campfire before dark and stay beside it. A torch or a fur coat slows the cold.',
  thirst: 'Wade into any lake to drink. The desert dries you out much faster.',
  drowning: 'You only have a few seconds of breath in water. Turn back before the bar above your stats runs out.',
  'a spider': 'Spiders only come out at night, and you can outrun them. A sword makes them much easier to kill.',
  'a fox': 'Foxes live in the dark forest and tundra. You can outrun one, or bring a sword and armor.',
  'a beetle': 'Beetles hunt in the desert, where the heat slows you down. Bring a sword, armor and an ice pack.',
  'a cactus': 'Cacti hurt to touch. Cut them from arm’s length instead of walking into them.',
  'unknown causes': 'A bedroll lets you respawn beside it, and it survives your death.',
};

const KILLED_BY_PLAYER = `Killed players drop half of what they carry. A storage chest keeps up to ${CHEST_SLOTS} kinds of item through your death, but anyone can open it.`;

export function deathTip(cause: string): string {
  return Object.prototype.hasOwnProperty.call(TIPS, cause) ? TIPS[cause] : KILLED_BY_PLAYER;
}
