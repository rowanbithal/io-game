/**
 * The homepage title, drawn as pixel art to match the game. index.html holds
 * the name as plain text; this swaps it for a canvas and keeps the text as the
 * heading's label. The `--px` CSS variable sets how big each art pixel is.
 */

const HEIGHT = 10;
const LETTER_GAP = 2;

/** Drawn from the top; shorter letters are padded so they sit on the baseline. */
const GLYPHS: Record<string, string[]> = {
  W: [
    '##......##',
    '##......##',
    '##......##',
    '##......##',
    '##..##..##',
    '##..##..##',
    '##.####.##',
    '##########',
    '.###..###.',
    '.##....##.',
  ],
  a: ['.#####.', '##...##', '.....##', '.######', '##...##', '##...##', '.######'],
  i: ['##', '##', '..', '##', '##', '##', '##', '##', '##', '##'],
  l: ['##', '##', '##', '##', '##', '##', '##', '##', '##', '##'],
  d: ['.....##', '.....##', '.....##', '.######', '##...##', '##...##', '##...##', '##...##', '##...##', '.######'],
  f: ['..###', '.####', '.##..', '#####', '#####', '.##..', '.##..', '.##..', '.##..', '.##..'],
  r: ['##.##', '#####', '###..', '##...', '##...', '##...', '##...'],
  e: ['.#####.', '##...##', '##...##', '#######', '##.....', '##...##', '.#####.'],
  o: ['.#####.', '##...##', '##...##', '##...##', '##...##', '##...##', '.#####.'],
  '.': ['##', '##'],
};

const PLAIN = '#e8f4f8';
const ACCENT = '#56c9ff';
/** The dark edge under each letter. */
const EDGE = '#0a1520';

/** Swaps the title's text for pixel lettering; the <span> part gets the accent colour. */
export function mountMenuTitle(): void {
  const title = document.querySelector<HTMLElement>('.menu-title');
  if (!title) return;

  const letters = [...title.childNodes].flatMap((node) =>
    [...(node.textContent ?? '')].map((ch) => ({
      rows: GLYPHS[ch],
      color: node instanceof HTMLElement ? ACCENT : PLAIN,
    })),
  );
  // A letter with no drawing yet: leave the plain text rather than drop it.
  if (letters.some((l) => !l.rows)) return;

  // One extra row for the dark edge below.
  const canvas = document.createElement('canvas');
  canvas.width = letters.reduce((w, l) => w + l.rows[0].length + LETTER_GAP, -LETTER_GAP);
  canvas.height = HEIGHT + 1;
  canvas.style.width = `calc(${canvas.width} * var(--px))`;
  canvas.style.height = `calc(${canvas.height} * var(--px))`;
  canvas.className = 'px-icon';
  canvas.setAttribute('aria-hidden', 'true');

  const ctx = canvas.getContext('2d')!;
  const eachPixel = (draw: (x: number, y: number, color: string) => void) => {
    let left = 0;
    for (const { rows, color } of letters) {
      const top = HEIGHT - rows.length;
      rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          if (ch === '#') draw(left + x, top + y, color);
        });
      });
      left += rows[0].length + LETTER_GAP;
    }
  };
  ctx.fillStyle = EDGE;
  eachPixel((x, y) => ctx.fillRect(x, y + 1, 1, 1));
  eachPixel((x, y, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  });

  const label = document.createElement('span');
  label.className = 'menu-title-label';
  label.textContent = title.textContent;
  title.replaceChildren(label, canvas);
}
