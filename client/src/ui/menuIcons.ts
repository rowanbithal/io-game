/**
 * Hand-drawn pixel icons for the homepage, so it matches the game's own art
 * instead of showing whatever emoji the player's device happens to have.
 *
 * Each icon is a grid of characters: one per pixel, looked up in COLORS, with
 * '.' left clear. index.html marks where they go with <span data-icon="…">.
 */

const COLORS: Record<string, string> = {
  k: '#20140a', // outline
  // Wood
  b: '#6b4a26',
  B: '#a9743f',
  // Stone
  s: '#6f7176',
  S: '#a9acb1',
  W: '#e4e6e8',
  // Gold
  y: '#b07a1c',
  Y: '#f1c40f',
  L: '#ffe98a',
  // Fox and fire
  o: '#b5532a',
  O: '#e8833a',
  c: '#fff1d6',
  // Red
  r: '#96241f',
  R: '#e0483e',
  // Water and sky
  d: '#1f5f8b',
  D: '#56c9ff',
  E: '#bfeaff',
  // Leaves
  g: '#2f6b2d',
  G: '#6fbf4a',
  // Bronze
  n: '#7d4a22',
  N: '#cd8544',
  M: '#eeb27c',
  // Button text and link
  t: '#0d1b2a',
};

const MEDAL = [
  'kRRk....kRRk',
  'kRRRk..kRRRk',
  '.krRRkkRRrk.',
  '..krRRRRrk..',
  '...kkkkkk...',
  '..kLLYYYYk..',
  '.kLYYyyYYYk.',
  '.kLYyYYyYyk.',
  '.kYYyYYyYyk.',
  '.kYYYyyYYyk.',
  '..kYyyyyyk..',
  '...kkkkkk...',
];

/** Redraws a gold medal in another metal. */
const recolor = (rows: string[], swap: Record<string, string>): string[] =>
  rows.map((row) => [...row].map((ch) => swap[ch] ?? ch).join(''));

const ICONS = {
  axe: [
    '..........kkk...',
    '...kk....kBbk...',
    '..kWSkkkkkBbkk..',
    '..kWSSSSSSBbSsk.',
    '.kWSSSSSSSBbSsk.',
    '.kWSSSSSSSBbSsk.',
    '.kWSSSSSssBbssk.',
    '.kWSSSsskkBbkk..',
    '..kWSsk..kBbk...',
    '..kWsk...kBbk...',
    '...kk....kBbk...',
    '.........kBbk...',
    '.........kBbk...',
    '.........kBbk...',
    '.........kbbk...',
    '..........kk....',
  ],
  moon: [
    '.....kkkkk......',
    '...kkLLLYk......',
    '..kLLLYYk....E..',
    '.kLLYYYk....EWE.',
    '.kLLYYk......E..',
    'kLLYYYk.........',
    'kLLYYYk.........',
    'kLYYYYk.........',
    'kLYYYYYk........',
    'kLYYYYYYk.....k.',
    'kYYYyYYYYkkkkkyk',
    '.kYYYYYYYYYYYyk.',
    '.kyYYYYyYYYYyk..',
    '..kyyYYYYYyyk...',
    '...kkyyyyykk....',
    '.....kkkkk......',
  ],
  wheat: [
    '.......kk.......',
    '......kLYk......',
    '......kLYk......',
    '...kk.kYyk.kk...',
    '...kLkkYykkYk...',
    '...kLYkYykLYk...',
    '...kkLYkkLYkk...',
    '...kLkkYykkYk...',
    '...kLYkYykLYk...',
    '...kkLYkkLYkk...',
    '...kLkkYykkYk...',
    '...kLYkYykLYk...',
    '....kLYyyLYk....',
    '.....kkYykk.....',
    '......kYyk......',
    '......kyyk......',
  ],
  fish: [
    '................',
    '.......kkkk.....',
    '......kdDDdk....',
    'kk...kkdDDkkk...',
    'kDk.kDDDDDDDDkk.',
    'kDDkDDEEEEDDDDDk',
    'kdDDDDDDDDDDkWDk',
    '.kdDDDDdDDDDkkDk',
    '.kdDDDDDdDDDDDDk',
    'kdDDDDDdDDDDDkkk',
    'kDDkdDDDDDDDDDk.',
    'kDk.kdEEEEEEkk..',
    'kk...kkkddkkk...',
    '.......kddk.....',
    '........kk......',
    '................',
  ],
  scales: [
    '.......kk.......',
    '......kLYk......',
    '.kkkkkkYykkkkkk.',
    'kLLYYYYYYYYYYYyk',
    '.kSkkkkYykkkkSk.',
    '.kSk..kYyk..kSk.',
    'kSkSk.kYyk.kSkSk',
    'kSkSk.kYyk.kSkSk',
    'kkkkk.kYyk.kkkkk',
    'kLYYk.kYyk.kLYYk',
    '.kyk..kYyk..kyk.',
    '..k...kYyk...k..',
    '......kYyk......',
    '....kkkYykkk....',
    '...kLYYYYYYyk...',
    '...kkkkkkkkkk...',
  ],
  map: [
    '................',
    '.kkk.......kkkk.',
    'kccckkk.kkkccck.',
    'kGGccccckDDDDck.',
    'kGGGccccDDDDDDk.',
    'kGGGGcccDDDDDDk.',
    'kGGGccRcRcDDDDk.',
    'kGGccccRccccDDk.',
    'kGccccRcRccccck.',
    'kccGcccccccGcck.',
    'kcccGccccGGGcck.',
    'kccccGcGcGGGGck.',
    'kGccccccccGGcck.',
    'kGGckkkcccckkkk.',
    '.kkk...kkkk.....',
    '................',
  ],
  fox: [
    '.kk..........kk.',
    'kOOk........kOOk',
    'kOkOk......kOkOk',
    'kOkkOkkkkkkOkkOk',
    'kOOkOOOOOOOOkOOk',
    'kOOOOOOOOOOOOOOk',
    'kOOOOOOOOOOOOOOk',
    'kOOOkkOOOOkkOOOk',
    'kOOOkWOOOOWkOOOk',
    'kccOOOOOOOOOOcck',
    'kccccOOOOOOcccck',
    '.kccccOOOOcccck.',
    '..kcccckkcccck..',
    '...kccckkccck...',
    '....kkcccckk....',
    '......kkkk......',
  ],
  crown: [
    '................',
    '.......kk.......',
    '......kRRk......',
    '.kk...kRrk...kk.',
    'kDEk..kLYk..kDEk',
    'kdDk.kLYYyk.kdDk',
    'kLkk.kLYYyk.kkyk',
    'kLYYkLYYYYykYYyk',
    'kLYYYYYYYYYYYYyk',
    'kLYYYYYYYYYYYYyk',
    'kLYYYYYYYYYYYYyk',
    'kLYDYYYRRYYYDYyk',
    'kLYYYYYRrYYYYYyk',
    'kyyyyyyyyyyyyyyk',
    '.kkkkkkkkkkkkkk.',
    '................',
  ],
  trophy: [
    '...kkkkkkkkkk...',
    '.kkkLLYYYYYykkk.',
    'kYYkLYYYYYYykYyk',
    'kYkkLYYYYYYykkyk',
    'kYkkLYYYYYYykkyk',
    'kYYkLYYYYYYykYyk',
    '.kYYkYYYYYykYyk.',
    '..kkkYYYYYykkk..',
    '.....kYYYyk.....',
    '......kYyk......',
    '......kYyk......',
    '.....kkYykk.....',
    '....kLYYYYyk....',
    '...kkkkkkkkkk...',
    '...kBBBBBBbbk...',
    '...kkkkkkkkkk...',
  ],
  gold: MEDAL,
  silver: recolor(MEDAL, { L: 'W', Y: 'S', y: 's' }),
  bronze: recolor(MEDAL, { L: 'M', Y: 'N', y: 'n' }),
  play: ['t....', 'tt...', 'ttt..', 'tttt.', 'ttttt', 'tttt.', 'ttt..', 'tt...', 't....'],
  arrow: ['..DDDDD', '.....DD', '....D.D', '...D..D', '..D....', '.D.....', 'D......'],
} satisfies Record<string, string[]>;

export type MenuIcon = keyof typeof ICONS;

/** A canvas of the icon with every art pixel `scale` CSS pixels wide. */
export function menuIcon(name: MenuIcon, scale = 1): HTMLCanvasElement {
  const rows = ICONS[name];
  const canvas = document.createElement('canvas');
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  canvas.style.width = `${canvas.width * scale}px`;
  canvas.style.height = `${canvas.height * scale}px`;
  canvas.className = 'px-icon';
  // Decoration only: the words beside it say the same thing.
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      ctx.fillStyle = COLORS[ch];
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}

/** Fills every <span data-icon="name" data-scale="n"> on the page. */
export function mountMenuIcons(): void {
  for (const slot of document.querySelectorAll<HTMLElement>('[data-icon]')) {
    slot.replaceChildren(menuIcon(slot.dataset.icon as MenuIcon, Number(slot.dataset.scale ?? 1)));
  }
}
