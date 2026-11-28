// Turkey Run: Thanksgiving Escape, handed in. The program copies the static game
// and the screenshots beside this file into the output folder, then writes the
// dossier the judge reads, built from those files by the vendored make.fun
// library. It runs on Node 22 with the standard library only, no network, and
// both grader runs must write the same bytes.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:      node serve.ts, then open http://localhost:8080
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Pre-flight: the scorer refuses a hand-in whose screenshots are missing or
// over the 256 KiB cap, so check them here and fail with a plain message
// naming the file, instead of letting buildDossier fail further down.
const SHOT_MAX_BYTES = 262144;
const shotList = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
if (!Array.isArray(shotList) || shotList.length === 0) {
  throw new Error('shots.json names no screenshots');
}
for (const shot of shotList) {
  const shotPath = join(here, 'screenshots', shot.name);
  if (!existsSync(shotPath)) throw new Error(`screenshot missing: screenshots/${shot.name}`);
  const shotBytes = statSync(shotPath).size;
  if (shotBytes > SHOT_MAX_BYTES) {
    throw new Error(`screenshot over the cap: screenshots/${shot.name} is ${shotBytes} bytes, at most ${SHOT_MAX_BYTES}`);
  }
}

// Caps the scorer enforces: at most 4 screenshots of 256 KiB each, a game of at
// most 993 files and 48 MiB, and a dossier text of at most 160 KiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
