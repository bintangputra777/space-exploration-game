// PARALLAX: The Unwritten Sky — make.fun hand-in program (Node 22, stdlib only).
//
// The game lives in game/: static files a desktop browser plays offline
// (index.html, styles.css, and ES modules under src/; no network request, no
// build step). This program is copy-only: it copies game/ and screenshots/
// to the output directory and writes dossier.json with buildDossier from the
// vendored make.fun library, exactly as the gate rebuilds it. It never
// re-renders anything and never writes into the repo.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Scorer caps: dossier text 160 KiB, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1000 UTF-8 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const text = typeof dossier === 'string' ? dossier : new TextDecoder().decode(dossier as Uint8Array);
  const parsed = JSON.parse(text) as { game?: { files?: unknown[] }; screenshots?: unknown[]; images?: unknown[] };
  const gameFiles = Array.isArray(parsed.game?.files) ? parsed.game.files.length : '?';
  const shots = Array.isArray(parsed.screenshots) ? parsed.screenshots.length : Array.isArray(parsed.images) ? parsed.images.length : '?';
  console.log(`PARALLAX: dossier.json written to ${out} (${text.length} bytes, ${gameFiles} game files, ${shots} screenshots)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('PARALLAX: buildDossier refused this entry: ' + err.message);
  console.error('PARALLAX: check the caps above — screenshots ≤4 × 256 KiB, game/ ≤993 files / 48 MiB.');
  process.exitCode = 1;
}
