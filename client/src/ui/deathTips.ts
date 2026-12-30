/**
 * The death screen's advice: one thing that would have helped, by what killed
 * the player. Keys are the server's causes (every `hurt(…, cause)` call);
 * anything not listed is another player's name.
 */
import { CHEST_SLOTS } from '@io-game/shared';

const TIPS: Record<string, string> = {
  starvation: 'Pick berries and mushrooms early, then click them in your hotbar to eat. Cooked meat and bread fill you up far more.',
  'the cold': 'Craft a campfire before dark and stay beside it. Add wood to keep it burning. A blizzard doubles the cold, so shelter by a fire or a wall.',
  thirst: 'Wade into any lake to drink. The desert dries you out much faster, and sandstorms make it worse.',
  drowning: 'You only have a few seconds of breath in water. Turn back before the bar above your stats runs out, or hold a raft: on one you never run out.',
  'a spider': 'A spider’s web slows you so it can catch you. Sidestep the web, or hide behind something solid. They only come out at night.',
  'a fox': 'A fox marks the ground before it pounces. Step sideways, not back, then hit it while it recovers. Or feed it raw meat to tame it.',
  'a beetle': 'A beetle lowers its head before it charges in a straight line. Step out of the way, then hit it while it catches its breath.',
  'a cactus': 'Cacti hurt to touch. Cut them from arm’s length instead of walking into them.',
  'the Frost Wolf': 'A red circle means a slam and a pale lane means a charge. Step out of either before it lands. Bring your best armor and food.',
  'the Giant Scarab': 'When the scarab digs, an orange circle follows you. Keep moving, and get clear the moment it stops. Bring your best armor and food.',
  'the Spider Queen': 'Step out of the red circle before she slams, and kill the spiders she calls before going back to her. Bring your best armor and food.',
  'unknown causes': 'A bedroll lets you respawn beside it, and it survives your death.',
};

const KILLED_BY_PLAYER = `Killed players drop half of what they carry. A storage chest keeps up to ${CHEST_SLOTS} kinds of item through your death, but anyone can open it.`;

export function deathTip(cause: string): string {
  return Object.prototype.hasOwnProperty.call(TIPS, cause) ? TIPS[cause] : KILLED_BY_PLAYER;
}
