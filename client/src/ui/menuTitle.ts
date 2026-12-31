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
  i: ['##', '##', '..', '##', '##', '##', '##', '##', '##', '##'],
  l: ['##', '##', '##', '##', '##', '##', '##', '##', '##', '##'],
  d: ['.....##', '.....##', '.....##', '.######', '##...##', '##...##', '##...##', '##...##', '##...##', '.######'],
  f: ['..###', '.####', '.##..', '#####', '#####', '.##..', '.##..', '.##..', '.##..', '.##..'],
  r: ['##.##', '#####', '###..', '##...', '##...', '##...', '##...'],
  e: ['.#####.', '##...##', '##...##', '#######', '##.....', '##...##', '.#####.'],
  o: ['.#####.', '##...##', '##...##', '##...##', '##...##', '##...##', '.#####.'],
  '.': ['##', '##'],
};

const OUTLINE = '#20140a';
/** One colour per row, top to bottom. */
const PLAIN = ['#ffffff', '#ffffff', '#fff8ea', '#fff8ea', '#fff1d6', '#fff1d6', '#fff1d6', '#f0dcb8', '#e2c99f', '#d3b586'];
const FLAME = ['#ffe98a', '#ffe98a', '#ffd34d', '#ffc02e', '#fba92c', '#f5953a', '#e8833a', '#e56a3a', '#e0483e', '#c4372f'];

/** Swaps the title's text for pixel lettering; the <span> part gets flame colours. */
export function mountMenuTitle(): void {
  const title = document.querySelector<HTMLElement>('.menu-title');
  if (!title) return;

  const letters = [...title.childNodes].flatMap((node) =>
    [...(node.textContent ?? '')].map((ch) => ({
      rows: GLYPHS[ch],
      colors: node instanceof HTMLElement ? FLAME : PLAIN,
    })),
  );
  // A letter with no drawing yet: leave the plain text rather than drop it.
  if (letters.some((l) => !l.rows)) return;

  // Room for the outline all round, and one more row for the drop edge below.
  const canvas = document.createElement('canvas');
  canvas.width = letters.reduce((w, l) => w + l.rows[0].length + LETTER_GAP, -LETTER_GAP) + 2;
  canvas.height = HEIGHT + 3;
  canvas.style.width = `calc(${canvas.width} * var(--px))`;
  canvas.style.height = `calc(${canvas.height} * var(--px))`;
  canvas.className = 'px-icon';
  canvas.setAttribute('aria-hidden', 'true');

  const ctx = canvas.getContext('2d')!;
  const eachPixel = (draw: (x: number, y: number, color: string) => void) => {
    let left = 1;
    for (const { rows, colors } of letters) {
      const top = HEIGHT - rows.length;
      rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          if (ch === '#') draw(left + x, top + y + 1, colors[top + y]);
        });
      });
      left += rows[0].length + LETTER_GAP;
    }
  };
  ctx.fillStyle = OUTLINE;
  eachPixel((x, y) => ctx.fillRect(x - 1, y - 1, 3, 4));
  eachPixel((x, y, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  });

  const label = document.createElement('span');
  label.className = 'menu-title-label';
  label.textContent = title.textContent;
  title.replaceChildren(label, canvas);
}
