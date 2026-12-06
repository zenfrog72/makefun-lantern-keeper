// THE LANTERN KEEPER'S LAST SHIFT — hand-in program.
// Copies the static game and its screenshots beside this file into the output
// directory, then asks the vendored library to summarise them as dossier.json.
// Paths resolve from this file's own directory so the grader may launch the
// program from any working directory.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(fromRel, toRel) {
  const from = join(rootDir, fromRel);
  const to = join(outDir, toRel);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) {
    cpSync(from, to, { recursive: true });
  }
}

function handIn() {
  mkdirSync(outDir, { recursive: true });
  copyTree('game', 'game');
  copyTree('screenshots', 'screenshots');
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    const text = buildDossier(outDir, caps);
    writeFileSync(join(outDir, 'dossier.json'), text);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error('dossier refused: ' + err.message);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

handIn();
