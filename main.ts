// Petal & Words — hand-in program (Node 22, standard library only).
//
// The game is plain static files in game/ (index.html + ES modules, no
// libraries, no network at play time). This program hands the entry in: it
// copies game/ and screenshots/ next to this file into the output directory
// and writes output/dossier.json with the vendored make.fun library, so the
// judge can read the game from the dossier alone.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program only copies files and writes the dossier. It never runs a
// build step and never writes into the repository.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
} from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps for this bounty (build-a-word-game-people-want-to-1f4a2f01):
// dossier text 160 KiB, at most 4 screenshots of 256 KiB each, game/ at
// most 993 entries / 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const src = join(here, name);
  if (!existsSync(src)) {
    throw new Error(`main.ts: ${name}/ is missing beside main.ts`);
  }
  cpSync(src, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`main.ts: wrote ${join(out, 'dossier.json')}`);
  console.log(`main.ts: ${summarizeOutput(out)}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(listRefusals(out));
  console.error(`(buildDossier stopped at the first refusal: ${err.message})`);
  process.exitCode = 1;
}

// One line of proof after a good hand-in: how big the dossier is and how
// many files the game holds, so a local run can be eyeballed at a glance.
function summarizeOutput(dir: string): string {
  const dossierBytes = statSync(join(dir, 'dossier.json')).size;
  let gameFiles = 0;
  const count = (path: string): void => {
    for (const name of readdirSync(path)) {
      const full = join(path, name);
      if (statSync(full).isDirectory()) count(full);
      else gameFiles += 1;
    }
  };
  count(join(dir, 'game'));
  const shots = readdirSync(join(dir, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  return `dossier ${dossierBytes.toLocaleString('en-US')} bytes, game/ ${gameFiles} files, screenshots/ ${shots} images`;
}

// ---- refusal report -----------------------------------------------------
// When buildDossier refuses, list every rule the entry breaks, so a local
// run shows all of them at once instead of one per retry. This walks the
// same two trees buildDossier walks: game/ and screenshots/.

function listRefusals(dir: string): string {
  const lines: string[] = ['main.ts: no dossier.json written: buildDossier refuses this entry:'];
  const fmt = (n: number): string => n.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) {
    lines.push('  dossier: game/ is missing or not a directory');
  } else {
    let entries = 0;
    let bytes = 0;
    const walk = (path: string, rel: string): void => {
      for (const name of readdirSync(path)) {
        const full = join(path, name);
        const shown = rel ? `${rel}/${name}` : name;
        const st = statSync(full);
        entries += 1;
        if (Buffer.byteLength(shown) > GAME_PATH_MAX_BYTES) {
          lines.push(`  dossier cap: game/${shown} is a path of ${fmt(Buffer.byteLength(shown))} bytes (max ${fmt(GAME_PATH_MAX_BYTES)})`);
        }
        if (st.isDirectory()) walk(full, shown);
        else if (st.isFile()) bytes += st.size;
        else lines.push(`  dossier: game/${shown} is not a plain file`);
      }
    };
    walk(gameDir, '');
    if (entries > caps.game_max_files) {
      lines.push(`  dossier cap: game/ has ${fmt(entries)} files and directories (max ${fmt(caps.game_max_files)})`);
    }
    if (bytes > caps.game_max_bytes) {
      lines.push(`  dossier cap: game/'s files come to ${fmt(bytes)} bytes (max ${fmt(caps.game_max_bytes)})`);
    }
    const index = join(gameDir, 'index.html');
    if (!existsSync(index)) lines.push('  dossier: game/index.html is missing');
    else if (statSync(index).size > INDEX_HTML_MAX_BYTES) {
      lines.push(`  dossier cap: game/index.html is ${fmt(statSync(index).size)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
    lines.push('  dossier: screenshots/ is missing or not a directory');
  } else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    if (shots.length === 0) lines.push('  dossier: screenshots/ holds no image');
    if (shots.length > maxShots) {
      lines.push(`  dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)})`);
    }
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > maxShotBytes) {
        lines.push(`  dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      }
    }
  }
  return lines.join('\n');
}
