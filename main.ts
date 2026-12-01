// Sunpetal Garden — hand-in program for the make.fun gardening bounty.
// Node 22, standard library only. It copies game/ and screenshots/ from beside
// this file into /output (or MAKEFUN_OUTPUT_DIR when set) and writes
// /output/dossier.json with the kit's vendored buildDossier, the summary the
// judge reads. Local check:  MAKEFUN_OUTPUT_DIR=out node main.ts
// The program must write the same bytes on both of the grader's runs, so it
// does nothing time- or random-dependent: a plain copy plus the dossier.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: text is capped at 160 KiB in the dossier; the rest refuse
// an entry the scorer would refuse (4 screenshots at most, each at most
// 256 KiB; game/ at most 993 files and 48 MiB; a path under game/ at most
// 1000 bytes). game/ shares /output's own 1000-entry cap with screenshots/
// and dossier.json, so the game is kept small on purpose.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

if (!existsSync(join(here, 'game', 'index.html'))) {
  fail('game/index.html is missing — the page a browser opens, at game/\'s root.');
}
const shots = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'))
  : [];
if (shots.length < 3 || shots.length > 4) {
  fail(`screenshots/ holds ${shots.length} images, the gate wants 3 or 4.`);
}
// A screenshot must be a whole PNG or JPEG: check the magic bytes now,
// so a bad file fails here with a clear message instead of at the gate.
for (const name of shots) {
  const head = readFileSync(join(here, 'screenshots', name)).subarray(0, 8);
  const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const isJpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  if (!isPng && !isJpg) fail(`screenshots/${name} is neither a PNG nor a JPEG.`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const gameBytes = countBytes(join(out, 'game'));

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(
    `Sunpetal Garden handed in: game/ ${gameBytes} bytes, ` +
    `${shots.length} screenshots (${shots.join(', ')}), ` +
    `dossier.json ${Buffer.byteLength(dossier)} bytes.`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    fail(`no dossier.json written: ${err.message}`);
  }
  throw err;
}

// Total bytes of plain files under a directory, walked the way buildDossier
// walks it: every file counts, directories do not.
function countBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) total += countBytes(path);
    else if (entry.isFile()) total += statSync(path).size;
  }
  return total;
}
