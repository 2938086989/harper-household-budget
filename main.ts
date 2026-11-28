// Hand-in program for the Harper Household Budget entry (Node 22+, stdlib only).
//
// What it does, in order:
//   1. Works out where the entry lives (this file's directory) and where the
//      output goes: /output in the grader, or $MAKEFUN_OUTPUT_DIR locally.
//   2. Makes sure the output directory exists, then copies app/ and
//      screenshots/ into it. (It never deletes the output directory:
//      in the grader /output is a mounted volume and deleting a mount
//      point fails, so the program only creates it.)
//   3. Asks the vendored make.fun library to summarise the site into
//      /output/dossier.json. The library is the kit's copy, untouched, so
//      the dossier the scorer rebuilds matches this one byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The caps the scorer enforces (reference/gate.json): the text cap shapes
// how much source the dossier carries; the others refuse an entry that
// would break the gate (more than 4 screenshots, one over 256 KiB, app/
// over 993 files or 16 MiB).
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

const appSource = join(repoRoot, 'app');
const appTarget = join(outputDir, 'app');
cpSync(appSource, appTarget, { recursive: true });

const shotsSource = join(repoRoot, 'screenshots');
if (existsSync(shotsSource)) {
  cpSync(shotsSource, join(outputDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outputDir, DOSSIER_CAPS);
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(`Wrote ${outputDir}/app, ${outputDir}/screenshots and ${outputDir}/dossier.json.`);
