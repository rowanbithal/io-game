import {
  PlayerState,
  PlayerInput,
  PLAYER_SPEED,
  PLAYER_RADIUS,
  MAX_HEALTH,
  MAX_HUNGER,
  HUNGER_DECAY_RATE,
  TEMP_DECAY_RATE,
  TUNDRA_DAY_COLD_RATE,
  TUNDRA_NIGHT_COLD_MULTIPLIER,
  TEMP_REGEN_RATE,
  HEALTH_REGEN_RATE,
  HEALTH_REGEN_MIN_HUNGER,
  HEALTH_REGEN_MIN_TEMPERATURE,
  HEALTH_REGEN_MIN_THIRST,
  CAMPFIRE_HEALTH_REGEN_RATE,
  STARVATION_DAMAGE,
  COLD_DAMAGE,
  MAX_THIRST,
  THIRST_DECAY_RATE,
  THIRST_REGEN_RATE_IN_WATER,
  DEHYDRATION_DAMAGE,
  MAX_AIR,
  AIR_DECAY_RATE,
  AIR_REGEN_RATE,
  DROWNING_DAMAGE,
  HARVEST_COOLDOWN,
  CAMPFIRE_WARMTH_RATE,
  TORCH_WARMTH_RATE,
  MAP_SIZE,
  Recipe,
  FishingState,
  Catch,
  WATERING_CAN_MAX_CHARGES,
  PlayerLook,
  sanitizeLook,
  Loadout,
  LoadoutBonus,
  NO_LOADOUT_BONUS,
  SURVIVAL_SCORE_PER_SECOND,
} from '@io-game/shared';

/** What the environment adds to the cold this tick — see ServerPlayer.update. */
export interface PlayerColdEnv {
  /** Standing in the frozen tundra: cold by day too, colder by night. */
  tundra: boolean;
  /** 0..1 fraction of every temperature drop blocked (a worn fur coat). */
  protection: number;
  /** How many times faster the cold bites — a blizzard, see BLIZZARD_COLD_MULTIPLIER. 1 in calm weather. */
  chill: number;
}
const NO_EXTRA_COLD: PlayerColdEnv = { tundra: false, protection: 0, chill: 1 };

export class ServerPlayer {
  readonly id: string;
  readonly name: string;

  x: number;
  y: number;
  angle = 0;
  // Usually MAX_HEALTH — a bot's constructor passes a higher value (see
  // ServerBot and BOT_MAX_HEALTH_MULTIPLIER). Not readonly: respawn() resets
  // health against it, but the pool itself never changes mid-life.
  readonly maxHealth: number;
  health: number;

  // Hair/skin/hat picked on the main menu (see shared/appearance.ts), already
  // clamped to valid indices by sanitizeLook in the constructor. Fixed for
  // the life of the connection — respawning keeps it.
  readonly look: PlayerLook;

  // Starting kit and bonus picked on the main menu (see shared/loadouts.ts),
  // or null for none — always null for bots. Fixed for the life of the
  // connection like the look, so every respawn starts from the same kit.
  readonly loadout: Loadout | null;
  /** Fractions of an item still owed by the loadout's yield bonus, per drop type (see takeYieldBonus). */
  private readonly yieldBonusCarry = new Map<string, number>();

  hunger = MAX_HUNGER;
  temperature = 100;
  thirst = MAX_THIRST;
  air = MAX_AIR;
  score = 0;

  // Armor currently worn, or null — a separate slot from input.held (see
  // PlayerState.armor). Persists across ticks rather than being re-sent with
  // every input, since equipping is a deliberate action (see
  // Game.handleEquip), not something held down like movement.
  armor: string | null = null;

  // Torch worn in the off hand, or null — a third slot alongside input.held
  // and armor above (see PlayerState.torch), crafted and equipped like
  // armor (see Game.handleEquip). Unlike armor it burns down: torchRemaining
  // counts off the seconds left before it's consumed (see Game.tickTorch),
  // reset to TORCH_LIFETIME each time it's newly lit.
  torch: string | null = null;
  torchRemaining = 0;

  // Backpack worn on the back, or null — a fourth slot alongside armor/torch
  // above, toggled the same way (see Game.handleEquip). Unlike armor/torch
  // it has no gameplay effect of its own here; Game.hotbarCapacity reads it
  // to decide whether the hotbar's slot cap is currently raised.
  backpack: string | null = null;

  // Fur coat worn, or null — a fifth slot, toggled the same way (see
  // Game.handleEquip). Game reads it (through Game.coatOf's ownership check)
  // to scale down the cold — see ServerPlayer.update's `cold` argument.
  coat: string | null = null;
  /** Seconds of ice-pack cooling left — see CONSUMABLE_COOLING_SECONDS and Game.getSpeedMultiplier/getThirstMultiplier. */
  cooling = 0;
  /** Seconds of a carrot cake's speed left — see CONSUMABLE_SPEED_SECONDS and Game.getSpeedMultiplier. */
  speedy = 0;
  /** Seconds of a pumpkin soup's warmth left — see CONSUMABLE_WARM_SECONDS. */
  warmed = 0;
  /** Seconds left slowed by a spider's web — see Game.updateWebs. */
  webbed = 0;

  // Charges left in a held watering can, out of WATERING_CAN_MAX_CHARGES —
  // spent one per Game.handleWater, refilled to full in one tick by wading
  // into water (see Game.refillWateringCan). Server-only, like
  // torchRemaining: the client never needs the exact count, just the toast
  // Game.handleWater sends when it runs out.
  wateringCanCharges = WATERING_CAN_MAX_CHARGES;

  input: PlayerInput = {
    up: false,
    down: false,
    left: false,
    right: false,
    angle: 0,
    harvest: false,
    held: null,
  };

  harvestCooldown = 0;

  // Afloat on a raft this tick — set by Game before update() (in water with
  // a raft held). Keeps the air meter full: a raft is how to cross the sea.
  boating = false;

  // Active craft, if any. Ingredients are consumed up front (in Game), so
  // cancelling/dying mid-craft forfeits them rather than duplicating them.
  crafting: { recipe: Recipe; remaining: number } | null = null;

  // Active fishing cast, if any. `remaining` counts down to the bite, then
  // (once `bite` flips true) to the catch getting away. `hooked` is what's on
  // the line, decided at the bite. Only the FishingState part is broadcast.
  fishing: (FishingState & { rod: string; age: number; remaining: number; hooked: Catch | null }) | null = null;

  // Message currently floating above this player's head, and the seconds left
  // before it clears. The chat log on each client is fed by the separate
  // 'chat' broadcast — this is only the bubble.
  chat: string | null = null;
  chatRemaining = 0;
  // Counts down to zero, blocking further messages until it does (see
  // CHAT_COOLDOWN) — one player can't flood everyone else's log.
  chatCooldown = 0;

  // What last hurt this player (for the death screen — see Game.checkDeath)
  // and when they last spawned, so it can say how long they lasted.
  lastDamageCause = 'unknown causes';
  spawnedAt = Date.now();

  constructor(id: string, name: string, maxHealth: number = MAX_HEALTH, look?: Partial<PlayerLook> | null, loadout: Loadout | null = null) {
    this.id = id;
    this.name = name;
    this.look = sanitizeLook(look);
    this.loadout = loadout;
    this.maxHealth = maxHealth;
    this.health = maxHealth;
    // Spawn in the safe middle band of the map
    this.x = MAP_SIZE * (0.3 + Math.random() * 0.4);
    this.y = MAP_SIZE * (0.3 + Math.random() * 0.4);
  }

  /** Takes `amount` health, remembering `cause` for the death screen. */
  hurt(amount: number, cause: string): void {
    if (amount <= 0) return;
    this.health = Math.max(0, this.health - amount);
    this.lastDamageCause = cause;
  }

  /** The loadout's bonuses — all neutral without one. */
  get bonus(): LoadoutBonus {
    return this.loadout?.bonus ?? NO_LOADOUT_BONUS;
  }

  /**
   * Whole extra items the loadout adds to `count` just harvested. The
   * remainder carries to the next strike, whatever that lands on: a tree pays
   * so few wood that rounding tree by tree would turn "25% more" into 20%.
   */
  takeYieldBonus(dropType: string, count: number): number {
    const multiplier = this.bonus.yield[dropType];
    if (!multiplier) return 0;
    const owed = (this.yieldBonusCarry.get(dropType) ?? 0) + count * (multiplier - 1);
    const extra = Math.floor(owed);
    this.yieldBonusCarry.set(dropType, owed - extra);
    return extra;
  }

  get canHarvest(): boolean {
    return this.harvestCooldown <= 0;
  }

  startHarvestCooldown(): void {
    this.harvestCooldown = HARVEST_COOLDOWN;
  }

  respawn(): void {
    this.spawnedAt = Date.now();
    this.lastDamageCause = 'unknown causes';
    this.health = this.maxHealth;
    this.hunger = MAX_HUNGER;
    this.temperature = 100;
    this.thirst = MAX_THIRST;
    this.air = MAX_AIR;
    this.score = 0;
    this.crafting = null;
    this.fishing = null;
    this.chat = null;
    this.armor = null;
    this.torch = null;
    this.torchRemaining = 0;
    this.backpack = null;
    this.coat = null;
    this.cooling = 0;
    this.speedy = 0;
    this.warmed = 0;
    this.webbed = 0;
    this.wateringCanCharges = WATERING_CAN_MAX_CHARGES;
    this.x = MAP_SIZE * (0.3 + Math.random() * 0.4);
    this.y = MAP_SIZE * (0.3 + Math.random() * 0.4);
  }

  update(
    dt: number,
    isDay: boolean,
    speedMultiplier = 1,
    nearFire = false,
    inWater = false,
    thirstMultiplier = 1,
    maxTemperature = 100,
    cold: PlayerColdEnv = NO_EXTRA_COLD,
  ): void {
    // ── Movement ────────────────────────────────────────────────────────────
    let dx = 0;
    let dy = 0;
    if (this.input.up) dy -= 1;
    if (this.input.down) dy += 1;
    if (this.input.left) dx -= 1;
    if (this.input.right) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.sqrt(dx * dx + dy * dy);
      dx /= len;
      dy /= len;
      const R = PLAYER_RADIUS;
      const speed = PLAYER_SPEED * speedMultiplier;
      this.x = Math.max(R, Math.min(MAP_SIZE - R, this.x + dx * speed * dt));
      this.y = Math.max(R, Math.min(MAP_SIZE - R, this.y + dy * speed * dt));
    }

    this.angle = this.input.angle;

    // ── Survival stats ───────────────────────────────────────────────────────
    this.hunger = Math.max(0, this.hunger - HUNGER_DECAY_RATE * dt);

    // Wading — lake or sea alike, see Game.ts's isInWater — refills thirst
    // fast enough to overpower the decay entirely, mirroring how a campfire
    // overrides the temperature swing below.
    if (inWater) {
      this.thirst = Math.min(MAX_THIRST, this.thirst + THIRST_REGEN_RATE_IN_WATER * dt);
      if (this.boating) this.air = Math.min(MAX_AIR, this.air + AIR_REGEN_RATE * dt);
      else this.air = Math.max(0, this.air - AIR_DECAY_RATE * dt);
    } else {
      this.thirst = Math.max(0, this.thirst - THIRST_DECAY_RATE * thirstMultiplier * dt);
      this.air = Math.min(MAX_AIR, this.air + AIR_REGEN_RATE * dt);
    }

    // A campfire warms you faster than the night cools you, so sitting by one
    // overrides the day/night swing entirely. A lit torch only blunts that
    // swing (see TORCH_WARMTH_RATE's own comment) — night still wins, just
    // more slowly, so a torch is no substitute for an actual fire.
    //
    // The frozen tundra (see cold.tundra) makes the day cold too, and the
    // night colder; a worn fur coat (cold.protection) blunts every drop.
    // A pumpkin soup (see CONSUMABLE_WARM_SECONDS) stops them altogether.
    const keepOut = this.warmed > 0 ? 0 : (1 - cold.protection) * cold.chill;
    if (nearFire) {
      this.temperature = Math.min(100, this.temperature + CAMPFIRE_WARMTH_RATE * dt);
    } else if (!isDay) {
      const nightRate = TEMP_DECAY_RATE * (cold.tundra ? TUNDRA_NIGHT_COLD_MULTIPLIER : 1);
      const decay = Math.max(0, nightRate * keepOut - (this.torch ? TORCH_WARMTH_RATE : 0));
      this.temperature = Math.max(0, this.temperature - decay * dt);
    } else if (cold.tundra) {
      const decay = Math.max(0, TUNDRA_DAY_COLD_RATE * keepOut - (this.torch ? TORCH_WARMTH_RATE : 0));
      this.temperature = Math.max(0, this.temperature - decay * dt);
    } else {
      this.temperature = Math.min(100, this.temperature + TEMP_REGEN_RATE * dt);
    }
    // Rain caps how warm you can get (see RAIN_MAX_TEMPERATURE) — Game only
    // lowers maxTemperature when it's raining here and there's no fire to
    // shelter by. Above the cap you cool off at the night rate, not instantly.
    if (!nearFire && this.temperature > maxTemperature) {
      this.temperature = Math.max(maxTemperature, this.temperature - TEMP_DECAY_RATE * keepOut * dt);
    }

    // Health regen when comfortable — but only for the living. Damage lands
    // after the death check each tick (mobs and PvP both resolve later in the
    // frame), so without this guard a player brought to exactly 0 would tick
    // straight back up to a fraction of a hit point here on the next frame and
    // never be seen as dead at all.
    if (
      this.health > 0 &&
      this.hunger > HEALTH_REGEN_MIN_HUNGER &&
      this.temperature > HEALTH_REGEN_MIN_TEMPERATURE &&
      this.thirst > HEALTH_REGEN_MIN_THIRST
    ) {
      const rate = nearFire ? CAMPFIRE_HEALTH_REGEN_RATE : HEALTH_REGEN_RATE;
      this.health = Math.min(this.maxHealth, this.health + rate * dt);
    }

    // Damage from starvation / cold / dehydration
    if (this.hunger <= 0) this.hurt(STARVATION_DAMAGE * dt, 'starvation');
    if (this.temperature <= 0) this.hurt(COLD_DAMAGE * dt, 'the cold');
    if (this.thirst <= 0) this.hurt(DEHYDRATION_DAMAGE * dt, 'thirst');
    if (this.air <= 0) this.hurt(DROWNING_DAMAGE * dt, 'drowning');

    // ── Cooldowns ────────────────────────────────────────────────────────────
    if (this.webbed > 0) this.webbed = Math.max(0, this.webbed - dt);
    if (this.cooling > 0) this.cooling = Math.max(0, this.cooling - dt);
    if (this.speedy > 0) this.speedy = Math.max(0, this.speedy - dt);
    if (this.warmed > 0) this.warmed = Math.max(0, this.warmed - dt);
    if (this.harvestCooldown > 0) {
      this.harvestCooldown = Math.max(0, this.harvestCooldown - dt);
    }

    if (this.chatCooldown > 0) this.chatCooldown = Math.max(0, this.chatCooldown - dt);

    if (this.chat !== null) {
      this.chatRemaining -= dt;
      if (this.chatRemaining <= 0) this.chat = null;
    }

    // Score for surviving
    this.score += dt * SURVIVAL_SCORE_PER_SECOND;
  }

  /**
   * `held`, `armor`, `torch`, and `backpack` are passed in rather than read
   * straight off this entity: the inventory is the authority on what a
   * player actually owns, and this entity doesn't own it. See
   * Game.heldItemOf / Game.armorOf / Game.torchOf / Game.backpackOf.
   */
  toState(
    isMe = false,
    held: string | null = null,
    armor: string | null = null,
    torch: string | null = null,
    backpack: string | null = null,
    coat: string | null = null,
  ): PlayerState {
    return {
      id: this.id,
      name: this.name,
      x: this.x,
      y: this.y,
      angle: this.angle,
      health: this.health,
      maxHealth: this.maxHealth,
      hunger: this.hunger,
      temperature: this.temperature,
      thirst: this.thirst,
      air: this.air,
      score: Math.floor(this.score),
      harvestCooldown: this.harvestCooldown,
      craftingId: this.crafting?.recipe.id ?? null,
      craftingProgress: this.crafting
        ? 1 - this.crafting.remaining / this.crafting.recipe.craftTime
        : 0,
      fishing: this.fishing ? { x: this.fishing.x, y: this.fishing.y, bite: this.fishing.bite } : null,
      held,
      armor,
      torch,
      backpack,
      coat,
      ...(this.cooling > 0 ? { cooling: Math.ceil(this.cooling) } : {}),
      ...(this.speedy > 0 ? { speedy: Math.ceil(this.speedy) } : {}),
      ...(this.warmed > 0 ? { warmed: Math.ceil(this.warmed) } : {}),
      ...(this.webbed > 0 ? { webbed: true as const } : {}),
      chat: this.chat,
      look: this.look,
      ...(this.boating ? { boat: true as const } : {}),
      isMe,
    };
  }
}
