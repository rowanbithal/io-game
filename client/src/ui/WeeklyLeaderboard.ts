import type { LeaderboardPayload } from '@io-game/shared';
import { menuIcon } from './menuIcons';

const REFRESH_MS = 30_000;

/**
 * The weekly score board on the homepage (#menu-leaderboard). Fetches
 * /api/leaderboard on load and every 30s while the menu is up, and counts
 * down to the Monday reset. Names are player-typed, so every bit of text
 * goes in through textContent, never innerHTML.
 */
export class WeeklyLeaderboard {
  private readonly root = document.getElementById('menu-leaderboard')!;
  private readonly list = document.getElementById('leaderboard-list')!;
  private readonly reset = document.getElementById('leaderboard-reset')!;
  private timer: number | null = null;
  private resetsAt = 0;
  private myName = '';

  constructor() {
    void this.refresh();
    this.timer = window.setInterval(() => void this.refresh(), REFRESH_MS);
  }

  /** Highlights this name's row (the one in the name box). */
  setMyName(name: string): void {
    this.myName = name.trim().toLowerCase();
    for (const row of this.list.querySelectorAll<HTMLElement>('li[data-name]')) {
      row.classList.toggle('me', !!this.myName && row.dataset.name === this.myName);
    }
  }

  /** Stops polling once the menu's gone — it never comes back this page load. */
  stop(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  private async refresh(): Promise<void> {
    try {
      const res = await fetch('/api/leaderboard', { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      this.render((await res.json()) as LeaderboardPayload);
    } catch {
      // Keep whatever's showing; if nothing ever loaded, say so quietly.
      if (!this.root.classList.contains('loaded')) this.showEmpty('Leaderboard unavailable');
    }
  }

  private render(data: LeaderboardPayload): void {
    this.root.classList.add('loaded');
    this.resetsAt = data.resetsAt;
    this.updateReset();
    this.list.replaceChildren();
    if (data.entries.length === 0) {
      this.showEmpty('No scores yet this week. Be the first!');
      return;
    }
    data.entries.forEach((entry, i) => {
      const li = document.createElement('li');
      li.dataset.name = entry.name.toLowerCase();
      if (this.myName && li.dataset.name === this.myName) li.classList.add('me');
      const rank = document.createElement('span');
      rank.className = 'lb-rank';
      if (i < 3) {
        rank.append(menuIcon((['gold', 'silver', 'bronze'] as const)[i]));
        rank.setAttribute('role', 'img');
        rank.setAttribute('aria-label', `${i + 1}`);
      } else rank.textContent = `${i + 1}`;
      const name = document.createElement('span');
      name.className = 'lb-name';
      name.textContent = entry.name;
      const score = document.createElement('span');
      score.className = 'lb-score';
      score.textContent = entry.score.toLocaleString();
      li.append(rank, name, score);
      this.list.append(li);
    });
  }

  private showEmpty(text: string): void {
    const li = document.createElement('li');
    li.className = 'lb-empty';
    li.textContent = text;
    this.list.replaceChildren(li);
  }

  private updateReset(): void {
    const ms = Math.max(0, this.resetsAt - Date.now());
    const days = Math.floor(ms / 86_400_000);
    const hours = Math.floor((ms % 86_400_000) / 3_600_000);
    const mins = Math.floor((ms % 3_600_000) / 60_000);
    this.reset.textContent = days > 0 ? `Resets in ${days}d ${hours}h` : hours > 0 ? `Resets in ${hours}h ${mins}m` : `Resets in ${mins}m`;
  }
}
