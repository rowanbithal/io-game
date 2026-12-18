import fs from 'fs';
import path from 'path';
import type { LeaderboardEntry, LeaderboardPayload } from '@io-game/shared';

/**
 * The weekly score leaderboard shown on the homepage.
 *
 * Each name keeps its best single-life score for the current week. A week
 * runs from Monday 00:00 UTC to the next Monday 00:00 UTC; the first submit
 * or read after that boundary wipes the board and starts the new week.
 *
 * It's written to a JSON file so a server restart (a deploy, a crash) doesn't
 * wipe the week. Writes are batched — `submit` only marks the board dirty and
 * a timer flushes it every few seconds — and `flush` is called on shutdown so
 * the last few seconds aren't lost either. Each write goes to a temp file and
 * is renamed into place, so a crash mid-write can't leave a half-written file.
 */

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** How many rows the homepage shows. */
const TOP_N = 10;
/** Names kept on file per week; more than TOP_N so a dropped row can climb back with its real best. */
const MAX_STORED = 500;
const SAVE_INTERVAL_MS = 10_000;

interface StoredEntry {
  name: string;
  score: number;
  /** Epoch ms when this best was set. */
  at: number;
}

interface StoredBoard {
  weekStart: number;
  entries: StoredEntry[];
}

/** Monday 00:00 UTC of the week containing `now`. */
export function weekStartOf(now: number): number {
  const d = new Date(now);
  const daysSinceMonday = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - daysSinceMonday);
}

export class Leaderboard {
  private weekStart: number;
  // Keyed by lower-cased name, so "Rowan" and "rowan" share a row.
  private readonly entries = new Map<string, StoredEntry>();
  private dirty = false;
  private timer: NodeJS.Timeout | null = null;

  constructor(private readonly file: string, private readonly now: () => number = Date.now) {
    this.weekStart = weekStartOf(this.now());
    this.load();
  }

  /** Starts the periodic save. */
  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => this.flush(), SAVE_INTERVAL_MS);
    this.timer.unref();
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.flush();
  }

  /** Records `score` for `name` if it beats their best this week. */
  submit(name: string, score: number): void {
    const trimmed = name.trim();
    if (!trimmed || trimmed === 'Anonymous') return;
    if (!Number.isFinite(score) || score <= 0) return;
    this.rollWeek();

    const key = trimmed.toLowerCase();
    const value = Math.floor(score);
    const existing = this.entries.get(key);
    if (existing && existing.score >= value) return;
    this.entries.set(key, { name: trimmed, score: value, at: this.now() });
    this.dirty = true;
    if (this.entries.size > MAX_STORED) this.prune();
  }

  /** The top of this week's board, for the homepage. */
  snapshot(): LeaderboardPayload {
    this.rollWeek();
    const entries: LeaderboardEntry[] = this.sorted()
      .slice(0, TOP_N)
      .map((e) => ({ name: e.name, score: e.score }));
    return { weekStart: this.weekStart, resetsAt: this.weekStart + WEEK_MS, entries };
  }

  /** Writes the board to disk if anything changed since the last write. */
  flush(): void {
    this.rollWeek();
    if (!this.dirty) return;
    const data: StoredBoard = { weekStart: this.weekStart, entries: this.sorted() };
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const tmp = `${this.file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data));
      fs.renameSync(tmp, this.file);
      this.dirty = false;
    } catch (err) {
      console.error('[Leaderboard] Could not save:', err);
    }
  }

  private load(): void {
    let raw: string;
    try {
      raw = fs.readFileSync(this.file, 'utf8');
    } catch {
      return; // No file yet — a fresh board.
    }
    try {
      const data = JSON.parse(raw) as Partial<StoredBoard>;
      // A file from an earlier week is simply stale: start this week empty.
      if (data.weekStart !== this.weekStart || !Array.isArray(data.entries)) {
        this.dirty = true;
        return;
      }
      for (const e of data.entries) {
        if (typeof e?.name !== 'string' || typeof e.score !== 'number') continue;
        this.entries.set(e.name.toLowerCase(), { name: e.name, score: e.score, at: Number(e.at) || 0 });
      }
      console.log(`[Leaderboard] Loaded ${this.entries.size} entries for this week`);
    } catch (err) {
      console.error('[Leaderboard] Could not read saved board, starting fresh:', err);
    }
  }

  private rollWeek(): void {
    const current = weekStartOf(this.now());
    if (current === this.weekStart) return;
    console.log('[Leaderboard] New week — resetting');
    this.weekStart = current;
    this.entries.clear();
    this.dirty = true;
  }

  private sorted(): StoredEntry[] {
    // Ties go to whoever got there first.
    return [...this.entries.values()].sort((a, b) => b.score - a.score || a.at - b.at);
  }

  private prune(): void {
    const keep = this.sorted().slice(0, MAX_STORED);
    this.entries.clear();
    for (const e of keep) this.entries.set(e.name.toLowerCase(), e);
  }
}
