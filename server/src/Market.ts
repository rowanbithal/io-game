import {
  MARKET_PRICES,
  MARKET_PRICE_FLOOR,
  MARKET_HISTORY_POINTS,
  MARKET_TICK_SECONDS,
  MarketHistoryPayload,
  marketSale,
} from '@io-game/shared';

/** Share of its random drift a price loses each tick, so it never wanders off for good. */
const DRIFT_PULL = 0.06;
/** Size of the random step each tick (standard deviation, as a fraction of the price). */
const DRIFT_STEP = 0.06;
/** The drift alone never takes a price further than this factor from the usual one. */
const DRIFT_MAX = Math.log(1.6);
/** Share of the sold goods the market absorbs each tick — a glut halves in about four minutes. */
const SUPPLY_RECOVERY = 0.045;

interface Quote {
  /** Random part of the price, as a log factor on the usual price. */
  drift: number;
  /** How far recent sales are holding it down, as a log factor (0 = nothing sold lately). */
  glut: number;
  /** The price at each past tick, oldest first. */
  history: number[];
}

/** Roughly normal, mean 0 and standard deviation 1. */
function gauss(): number {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.PI * 2 * Math.random());
}

const round = (price: number): number => Math.round(price * 1000) / 1000;

/** The live prices behind the trading post's Market tab: a random drift, pushed down by what players sell. */
export class Market {
  private readonly quotes = new Map<string, Quote>();
  private sinceTick = 0;

  constructor() {
    for (const id of Object.keys(MARKET_PRICES)) this.quotes.set(id, { drift: 0, glut: 0, history: [] });
    // Trade for a while before anyone arrives, so the graphs start out full.
    for (let i = 0; i < MARKET_HISTORY_POINTS; i++) this.tick();
  }

  price(id: string): number {
    const q = this.quotes.get(id);
    if (!q) return 0;
    return round(MARKET_PRICES[id] * Math.max(MARKET_PRICE_FLOOR, Math.exp(q.drift - q.glut)));
  }

  prices(): Record<string, number> {
    return Object.fromEntries([...this.quotes.keys()].map((id) => [id, this.price(id)]));
  }

  snapshot(): MarketHistoryPayload {
    return {
      history: Object.fromEntries([...this.quotes].map(([id, q]) => [id, q.history])),
      prices: this.prices(),
    };
  }

  /** Advances the clock; true when prices have just moved. */
  update(dt: number): boolean {
    this.sinceTick += dt;
    if (this.sinceTick < MARKET_TICK_SECONDS) return false;
    this.sinceTick -= MARKET_TICK_SECONDS;
    this.tick();
    return true;
  }

  /** Sells `count` of an item at the current price: returns the score earned, and pushes the price down. */
  sell(id: string, count: number): number {
    const q = this.quotes.get(id);
    if (!q) return 0;
    const { earned, priceAfter } = marketSale(id, this.price(id), count);
    q.glut = Math.max(0, q.drift - Math.log(priceAfter / MARKET_PRICES[id]));
    return earned;
  }

  private tick(): void {
    for (const [id, q] of this.quotes) {
      const drift = q.drift * (1 - DRIFT_PULL) + gauss() * DRIFT_STEP;
      q.drift = Math.max(-DRIFT_MAX, Math.min(DRIFT_MAX, drift));
      q.glut *= 1 - SUPPLY_RECOVERY;
      q.history.push(this.price(id));
      if (q.history.length > MARKET_HISTORY_POINTS) q.history.shift();
    }
  }
}
