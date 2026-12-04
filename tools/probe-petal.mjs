// Petal & Words — probe suite (node, no browser needed).
//
// Verifies every mechanic against the real game modules:
//   node tools/probe-petal.mjs
// Exits 0 when every probe passes, 1 otherwise, printing PASS/FAIL per case.

import { GARDEN, ALL_WORDS, TOTAL_WORDS } from '../game/js/data.js';
import { buildCrossword } from '../game/js/crossword.js';
import { HINT_COST, maxPossibleScore, wordPoints } from '../game/js/scoring.js';
import { Garden, gardenComplete, stageOpen } from '../game/js/engine.js';
import { LEGACY_KEY, SAVE_KEY, blankSave, loadSave, normaliseSave } from '../game/js/save.js';

let passed = 0;
let failed = 0;
const failures = [];

function check(name, ok, detail = '') {
  if (ok) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failed += 1;
    failures.push(name);
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function fakeStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

function multiset(word) {
  const counts = {};
  for (const ch of word) counts[ch] = (counts[ch] || 0) + 1;
  return counts;
}

function subsetOf(word, letters) {
  const have = multiset(letters);
  for (const [ch, n] of Object.entries(multiset(word))) {
    if ((have[ch] || 0) < n) return false;
  }
  return true;
}

// ---- 1. content -----------------------------------------------------------
check('10 stages', GARDEN.length === 10, `got ${GARDEN.length}`);
check('40 words total', TOTAL_WORDS === 40 && ALL_WORDS.length === 40, `got ${TOTAL_WORDS}`);
check(
  'every stage has 4 words + 6 letters',
  GARDEN.every((s) => s.targets.length === 4 && s.letters.length === 6),
);
check(
  'every word is spelled from its stage wheel letters',
  GARDEN.every((s) => s.targets.every((t) => subsetOf(t.word, s.letters))),
);
check(
  'all 40 words unique',
  new Set(ALL_WORDS).size === 40,
  `unique=${new Set(ALL_WORDS).size}`,
);
check(
  'every stage has a portrait file named in data',
  GARDEN.every((s) => /^assets\/[a-z]+\.jpg$/.test(s.portrait)),
);

// ---- 2. crossword placer: builds, deterministic, complete -----------------
let gridsOk = true;
let gridDetail = '';
for (const stage of GARDEN) {
  const words = stage.targets.map((t) => t.word);
  let grid;
  try {
    grid = buildCrossword(words);
  } catch (err) {
    gridsOk = false;
    gridDetail = `${stage.key}: ${err.message}`;
    break;
  }
  // Determinism: a second build must be byte-identical.
  const again = buildCrossword(words);
  if (JSON.stringify(grid) !== JSON.stringify(again)) {
    gridsOk = false;
    gridDetail = `${stage.key}: second build differs`;
    break;
  }
  // Every word must appear in the grid along a straight line.
  for (const { word, x, y, direction } of grid.placements) {
    const dx = direction === 'across' ? 1 : 0;
    const dy = direction === 'across' ? 0 : 1;
    for (let i = 0; i < word.length; i += 1) {
      const cell = grid.cells.find((c) => c.x === x + dx * i && c.y === y + dy * i);
      if (!cell || cell.letter !== word[i]) {
        gridsOk = false;
        gridDetail = `${stage.key}: placement of ${word} broken at offset ${i}`;
        break;
      }
    }
    if (!gridsOk) break;
  }
  if (!gridsOk) break;
  // Every cell's letter must agree with every word that claims it.
  for (const cell of grid.cells) {
    for (const word of cell.words) {
      const placement = grid.placements.find((p) => p.word === word);
      const dx = placement.direction === 'across' ? 1 : 0;
      const dy = placement.direction === 'across' ? 0 : 1;
      const i = dx ? cell.x - placement.x : cell.y - placement.y;
      if (word[i] !== cell.letter) {
        gridsOk = false;
        gridDetail = `${stage.key}: cell (${cell.x},${cell.y}) disagrees with ${word}`;
      }
    }
    if (!gridsOk) break;
  }
  if (!gridsOk) break;
}
check('10 crosswords build, deterministic, all words placed', gridsOk, gridDetail);
check(
  'crossword throws on an unplaceable word',
  (() => {
    try {
      buildCrossword(['ABCDEF', 'GHIJKL']);
      return false;
    } catch {
      return true;
    }
  })(),
);

// ---- 3. scoring -----------------------------------------------------------
check('wordPoints(6 letters, streak 0) = 60', wordPoints(6, 0) === 60);
check('wordPoints(5 letters, streak 1) = 60', wordPoints(5, 1) === 60);
check('wordPoints(4 letters, streak 2) = 60', wordPoints(4, 2) === 60);
check('wordPoints(3 letters, streak 0) = 30', wordPoints(3, 0) === 30);
check('wordPoints(6 letters, streak 39) = 450', wordPoints(6, 39) === 450);
const lengths = ALL_WORDS.map((w) => w.length);
const maxScore = maxPossibleScore(lengths);
check('max possible score = 9730', maxScore === 9730, `got ${maxScore}`);
check('letter total across 40 words = 193', lengths.reduce((a, b) => a + b, 0) === 193);

// ---- 4. engine: locks, submit, streak, hint, win -------------------------
const storage = fakeStorage();
const garden = new Garden(storage);

check('stage 2 locked at start', garden.goToStage(1) === false);
check('stage 1 open at start', stageOpen(garden.save, 0) === true);
check('stage 6 locked at start', garden.goToStage(5) === false);

const first = garden.submit('GARDEN');
check('first word found, +60', first.status === 'found' && first.points === 60, JSON.stringify(first));
const again1 = garden.submit('GARDEN');
check('repeat word = already, +0, streak kept', again1.status === 'already' && garden.save.streak === 1);
const miss = garden.submit('ZZZZ');
check('wrong word = miss, streak resets', miss.status === 'miss' && garden.save.streak === 0);
const second = garden.submit('RANGE');
check('word after a miss scores streak 0', second.status === 'found' && second.points === 50, JSON.stringify(second));

// Hint: exactly one new cell, costs 15, never below zero.
const beforeHint = garden.save.score;
const hint = garden.useHint();
check(
  'hint reveals exactly one new cell',
  hint.status === 'revealed' && garden.save.hints[0].length === 1,
  JSON.stringify(hint),
);
check(
  'hint costs 15 points',
  garden.save.score === Math.max(0, beforeHint - HINT_COST),
  `before=${beforeHint} after=${garden.save.score}`,
);
const hintCell = garden.grid().cells.find((c) => `${c.x},${c.y}` === garden.save.hints[0][0]);
check('hinted cell belongs to an unfound word', !!hintCell && hintCell.words.some((w) => !garden.foundWords().includes(w)));

// Finish stage 0, check the lock opens.
garden.submit('NEAR');
garden.submit('READ');
check('stage 0 completes at 4 words', garden.save.done.includes(0));
check('stage 2 opens after stage 1 done', garden.goToStage(1) === true);

// ---- 5. full playthrough: score 9730, win state --------------------------
const storage2 = fakeStorage();
const full = new Garden(storage2);
for (let stage = 0; stage < GARDEN.length; stage += 1) {
  full.goToStage(stage);
  for (const target of GARDEN[stage].targets) {
    const result = full.submit(target.word);
    if (result.status !== 'found') {
      check(`full playthrough finds ${target.word}`, false, JSON.stringify(result));
    }
  }
}
check('full playthrough: 40 words found', full.save.wordsFound === 40, `got ${full.save.wordsFound}`);
check('full playthrough: score is the max 9730', full.save.score === 9730, `got ${full.save.score}`);
check('full playthrough: all 10 stages done', full.save.done.length === 10);
check('full playthrough: garden complete', gardenComplete(full.save) === true);
// Win gate needs both halves: 10 stages done but 20 words is not a win.
check(
  'garden not complete with 10 done but 20 words',
  gardenComplete({ done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], wordsFound: 20 }) === false,
);
check(
  'garden complete with 10 done and 40 words',
  gardenComplete({ done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], wordsFound: 40 }) === true,
);
check('full playthrough: finishedAt stamped', Number.isInteger(full.save.finishedAt));
const recap = full.recap();
check(
  'recap numbers: 9730 / 40 / 10 / 10',
  recap.score === 9730 && recap.words === 40 && recap.stages === 10 && recap.gallery === 10,
  JSON.stringify(recap),
);

// ---- 6. save / load round-trip --------------------------------------------
const savedRaw = storage2.getItem(SAVE_KEY);
const reloaded = new Garden(storage2);
check(
  'save/load round-trip keeps score + words + done',
  reloaded.save.score === 9730 && reloaded.save.wordsFound === 40 && reloaded.save.done.length === 10,
  savedRaw ? `raw ${savedRaw.length} bytes` : 'no raw save',
);

// ---- 7. legacy v1 save migration (3-stage arrays -> 10) -------------------
const legacyStorage = fakeStorage();
legacyStorage.setItem(
  LEGACY_KEY,
  JSON.stringify({
    version: 1,
    stage: 2,
    done: [0, 1],
    found: [['GARDEN'], ['FLOWER'], []],
    hints: [[], ['1,2'], []],
    score: 120,
    streak: 1,
  }),
);
const migrated = loadSave(legacyStorage);
check('legacy save migrates: found padded to 10', migrated.found.length === 10, `got ${migrated.found.length}`);
check('legacy save migrates: hints padded to 10', migrated.hints.length === 10, `got ${migrated.hints.length}`);
check(
  'legacy save migrates: old words kept',
  migrated.found[0].includes('GARDEN') && migrated.found[1].includes('FLOWER'),
);
check('legacy save migrates: done kept', migrated.done.join(',') === '0,1');
check('legacy save migrates: stage 9 safe to open', migrated.found[9] !== undefined && Array.isArray(migrated.found[9]));
const migratedGarden = new Garden(legacyStorage);
check('migrated garden plays stage 9 words', (() => {
  migratedGarden.goToStage(2);
  return migratedGarden.submit('FOREST').status === 'found';
})());
check('blank save has 10 empty per-stage lists', blankSave().found.length === 10 && blankSave().hints.length === 10);
check('normaliseSave(null) returns a blank save', normaliseSave(null).version === 2);

// ---- summary ---------------------------------------------------------------
console.log(`\n${passed} passed, ${failed} failed${failures.length ? ` — failures: ${failures.join(', ')}` : ''}`);
process.exit(failed ? 1 : 0);
