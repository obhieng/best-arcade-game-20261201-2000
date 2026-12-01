// VOID HARVEST — SALVAGE RUN: entrypoint (Node 22, standard library only).
// The game is the static game/ folder beside this file (index.html + game.js +
// style.css, playable offline in a desktop browser, no network). This program
// hands it in: it copies game/ and the pre-rendered screenshots/ beside this
// file into /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library, byte for byte the
// same on every run — the screenshots are fixed files, so the two grader runs
// write identical bytes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (from the competition's gate): only text_max_bytes
// shapes the dossier bytes; the others refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; game/ past 993 files+dirs or
// 48 MiB, or a path over 1000 bytes; /output itself caps at 1000 entries, and
// game/ counts beside screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}

// One-line summary on stdout, so a local run shows what was handed in.
if (process.exitCode !== 1) {
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(
    `main.ts: wrote ${out}/game + ${shots.length} screenshot(s) (${shots.join(', ')}) + dossier.json (${dossierBytes} bytes)`,
  );
}
