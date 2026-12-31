// Records the looping preview clips the menu shows under each loadout, from
// the real game: client/public/loadouts/<id>.mp4, and <id>.jpg, its first
// frame as a poster.
//
//   npm run record-loadouts --workspace=client             # all five
//   npm run record-loadouts --workspace=client -- miner    # just some
//
// Needs playwright's Chromium (or CHROMIUM_PATH pointing at another one) and an
// ffmpeg with libx264; no dev server. Add `--sheet <dir>` for a contact sheet of each clip as well. Nothing is
// captured live: stage.ts steps the game's clock one video frame at a time, so
// a slow machine records the same clip as a fast one. What happens in each
// clip is in scenes.ts. Re-record after changing the art or a loadout's tools.

import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const OUT = path.join(REPO, 'client/public/loadouts');
const SIZE = '640x360';
const FPS = 30;
/** Frames of the end dissolved into the start, for whatever the scene can't put back (a felled tree). */
const FADE = 10;
/** Seconds into each scene the finished clip starts, so its poster shows the job being done. */
const START_AT = { lumberjack: 0.5, miner: 0.5, farmer: 5.2, fisher: 2.4, fighter: 3.2 };

const args = process.argv.slice(2);
const sheetAt = args.indexOf('--sheet');
const sheetDir = sheetAt === -1 ? null : path.resolve(args.splice(sheetAt, 2)[1]);
const ids = args.length ? args : Object.keys(START_AT);

function ffmpeg(argv, frames) {
  const base = ['-v', 'error', '-y'];
  if (!frames) {
    const { status, stderr } = spawnSync('ffmpeg', [...base, ...argv]);
    if (status !== 0) throw new Error(`ffmpeg: ${stderr}`);
    return null;
  }
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', [...base, ...argv], { stdio: ['pipe', 'inherit', 'inherit'] });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with ${code}`))));
    for (const f of frames) p.stdin.write(f);
    p.stdin.end();
  });
}

/** Overlaps the last FADE frames with the first, then turns the loop round to begin at `start`. */
function loop(frames, start) {
  const length = frames.length - FADE;
  const out = frames.slice(0, length);
  for (let i = 0; i < FADE; i++) {
    const keep = (i + 1) / (FADE + 1); // how much of the start shows
    const a = frames[length + i];
    const b = frames[i];
    const mix = Buffer.alloc(a.length);
    for (let j = 0; j < a.length; j++) mix[j] = a[j] + (b[j] - a[j]) * keep;
    out[i] = mix;
  }
  const turn = Math.round(start * FPS) % length;
  return [...out.slice(turn), ...out.slice(0, turn)];
}

const server = await createServer({
  configFile: false,
  root: HERE,
  publicDir: false,
  cacheDir: path.join(os.tmpdir(), 'record-loadouts-vite'),
  logLevel: 'warn',
  // Game.ts reads process.env for its dev commands.
  define: { 'process.env.DEV_COMMANDS': '"0"' },
  resolve: { alias: { '@io-game/shared': path.join(REPO, 'shared/src/index.ts') } },
  // Files may be edited while this runs; a reload would lose the scene.
  server: { port: 5373, hmr: false, watch: null, fs: { allow: [REPO] } },
});
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  mkdirSync(OUT, { recursive: true });
  if (sheetDir) mkdirSync(sheetDir, { recursive: true });
  for (const id of ids) {
    // A fresh page each, so a clip comes out the same recorded alone or with the rest.
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error(`[${id}]`, e));
    await page.goto(server.resolvedUrls.local[0]);
    await page.waitForFunction(() => window.__open);
    await page.evaluate((s) => window.__open(s), id);
    const frames = [];
    for (let f; (f = await page.evaluate(() => window.__frame())); ) frames.push(Buffer.from(f, 'base64'));
    await page.close();

    const mp4 = path.join(OUT, `${id}.mp4`);
    const jpg = path.join(OUT, `${id}.jpg`);
    await ffmpeg([
      '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', SIZE, '-r', String(FPS), '-i', '-',
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-tune', 'animation',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      '-an', '-movflags', '+faststart', mp4,
    ], loop(frames, START_AT[id]));
    // Taken back out of the clip, not from the source, so nothing shifts when the video takes over.
    ffmpeg(['-i', mp4, '-frames:v', '1', '-vf', 'scale=in_color_matrix=bt709:out_color_matrix=bt601:out_range=pc,format=yuvj420p', '-q:v', '3', '-update', '1', jpg]);
    if (sheetDir) ffmpeg(['-i', mp4, '-vf', 'fps=4,scale=400:-1:flags=area,tile=5x6:padding=4', '-frames:v', '1', '-update', '1', path.join(sheetDir, `${id}.png`)]);
    console.log(`${id}: ${((frames.length - FADE) / FPS).toFixed(1)}s, ${Math.round(statSync(mp4).size / 1024)} KB`);
  }
} finally {
  await browser.close();
  await server.close();
}
