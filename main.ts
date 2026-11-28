// Bargain Beacon — make.fun black-friday-deal-finder-01 entrypoint.
// Node 22, standard library only. The site is plain static files under
// app/ (index.html, CSS, ES modules and the deals data), plus 3–4
// screenshots of the site running. This program hands both in: it
// copies app/ and screenshots/ from beside this file into the output
// directory and writes output/dossier.json with the kit's vendored
// make.fun library, so the scorer can check the site and the judge
// can read it. vendor/makefun-frontend.ts is the kit's copy, unchanged.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root is the directory this file sits in.
const here = fileURLToPath(new URL('.', import.meta.url));
// The grader writes to /output; a local run uses MAKEFUN_OUTPUT_DIR.
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The dossier is the summary the judge reads: the screenshots, the
// first load's files and bytes, and the site's source. It must be byte
// for byte what buildDossier writes from the copied files, so it is
// written here, after the copy, from the output directory itself.
// The caps mirror the scorer's: at most 4 screenshots of 256 KiB,
// at most 993 files and 16 MiB under app/, and a 160 KiB dossier text.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
