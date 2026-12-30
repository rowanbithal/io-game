// Player preferences that aren't sound or graphics quality (those two keep
// their own storage — see fx/Sound and fx/quality). All plain on/off
// switches, read live wherever they apply, remembered per browser, and
// changed from the settings menu (see ui/SettingsMenu).

export interface Settings {
  screenShake: boolean;
  damageNumbers: boolean;
  hints: boolean;
  minimap: boolean;
  chatLog: boolean;
  fps: boolean;
}

const STORAGE_KEY = 'io-game.settings';

const DEFAULTS: Readonly<Settings> = {
  screenShake: true,
  damageNumbers: true,
  hints: true,
  minimap: true,
  chatLog: true,
  fps: false,
};

function load(): Settings {
  const loaded = { ...DEFAULTS };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Settings> | null;
    for (const key of Object.keys(DEFAULTS) as (keyof Settings)[]) {
      const value = saved?.[key];
      if (typeof value === 'boolean') loaded[key] = value;
    }
  } catch {
    // Storage blocked or garbled — start from the defaults.
  }
  return loaded;
}

const current = load();

/** The live settings — read these every time rather than keeping a copy. */
export const settings: Readonly<Settings> = current;

export function updateSettings(patch: Partial<Settings>): void {
  Object.assign(current, patch);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage blocked — the change just won't persist.
  }
}

export function resetSettings(): void {
  updateSettings(DEFAULTS);
}
