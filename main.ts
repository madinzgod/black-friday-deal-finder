// DealHunt's hand-in program (Node 22, standard library only). The site itself is the
// static files in app/ beside this file — a browser opens app/index.html and needs no
// network, because the deals are data in app/ and every file the page loads lives there
// too. This program hands the entry in: it copies app/ and screenshots/ into the output
// directory and writes dossier.json there with the kit's vendored library
// (vendor/makefun-frontend.ts, copied from the kit unchanged — the scorer rebuilds the
// dossier with its own copy and compares byte for byte, so the caps below are the
// scorer's own, taken from the starter's hand-in program).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'app'), join(outDir, 'app'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  cpSync(join(root, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
