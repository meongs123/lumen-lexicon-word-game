// Petal & Words — the game engine (no DOM here).
//
// The engine owns the whole state machine: which stage is open, which
// words are found, the score and streak, hints, stage locks, and the win.
// The UI renders what the engine reports and forwards player input to it,
// so the same engine runs in the browser and in the probe suite.

import { GARDEN, TOTAL_WORDS } from './data.js';
import { buildCrossword } from './crossword.js';
import { HINT_COST, wordPoints } from './scoring.js';
import { blankSave, loadSave, storeSave } from './save.js';

export { HINT_COST };

/** A stage is open when it is the first stage or the previous one is done. */
export function stageOpen(save, index) {
  return index === 0 || save.done.includes(index - 1);
}

/** Words of a stage the player has not found yet. */
export function remainingWords(save, index) {
  const found = new Set(save.found[index]);
  return GARDEN[index].targets.filter((t) => !found.has(t.word));
}

/** Is every stage done and every word found — the garden complete?
 *  Both halves are required: a save with all ten stages done but fewer
 *  than forty words (an inconsistent or migrated save) is not a win. */
export function gardenComplete(save) {
  return save.done.length >= GARDEN.length && save.wordsFound >= TOTAL_WORDS;
}

export class Garden {
  constructor(storage) {
    this.storage = storage;
    this.save = loadSave(storage);
    this.grids = GARDEN.map((stage) =>
      buildCrossword(stage.targets.map((t) => t.word)),
    );
    this.startedAt = this.save.startedAt;
  }

  persist() {
    storeSave(this.storage, this.save);
  }

  stage() {
    return GARDEN[this.save.stage];
  }

  grid() {
    return this.grids[this.save.stage];
  }

  foundWords() {
    return this.save.found[this.save.stage];
  }

  hintCells() {
    return this.save.hints[this.save.stage];
  }

  /** Move to stage `index` when it is open. Returns false when locked. */
  goToStage(index) {
    if (index < 0 || index >= GARDEN.length) return false;
    if (!stageOpen(this.save, index)) return false;
    this.save.stage = index;
    this.persist();
    return true;
  }

  /**
   * Submit a word for the current stage.
   * Returns { status, points } where status is one of:
   *   'found'   — a new target word; points added (streak grows)
   *   'already' — the word was found before; no points, streak kept
   *   'miss'    — not a target word; streak resets to zero
   *   'empty'   — nothing typed; no effect
   */
  submit(word) {
    const guess = String(word || '').toUpperCase();
    if (!guess) return { status: 'empty', points: 0 };
    const stage = this.stage();
    const targets = stage.targets.map((t) => t.word);
    if (!targets.includes(guess)) {
      this.save.streak = 0;
      this.persist();
      return { status: 'miss', points: 0 };
    }
    const found = this.save.found[this.save.stage];
    if (found.includes(guess)) return { status: 'already', points: 0 };
    const points = wordPoints(guess.length, this.save.streak);
    found.push(guess);
    this.save.score += points;
    this.save.streak += 1;
    this.save.wordsFound += 1;
    if (found.length === targets.length) this.finishStage();
    this.persist();
    return { status: 'found', points };
  }

  /** Reveal one unrevealed letter of an unfound word. Costs HINT_COST points. */
  useHint() {
    const grid = this.grid();
    const found = new Set(this.foundWords());
    const revealed = new Set(this.hintCells());
    const cell = grid.cells.find(
      (c) => !c.words.some((w) => found.has(w)) && !revealed.has(`${c.x},${c.y}`),
    );
    if (!cell) return { status: 'none', cell: null };
    this.save.hints[this.save.stage].push(`${cell.x},${cell.y}`);
    this.save.score = Math.max(0, this.save.score - HINT_COST);
    this.persist();
    return { status: 'revealed', cell: { x: cell.x, y: cell.y, letter: cell.letter } };
  }

  /** Mark the current stage done and stamp the finish time when the garden completes. */
  finishStage() {
    const index = this.save.stage;
    if (!this.save.done.includes(index)) this.save.done.push(index);
    if (gardenComplete(this.save) && !this.save.finishedAt) {
      this.save.finishedAt = Date.now();
    }
  }

  /** Reset everything to a fresh garden. */
  reset() {
    this.save = blankSave();
    this.persist();
  }

  /** Recap numbers for the Garden Complete screen. */
  recap() {
    const elapsedMs = (this.save.finishedAt || Date.now()) - this.save.startedAt;
    return {
      score: this.save.score,
      words: this.save.wordsFound,
      stages: this.save.done.length,
      gallery: this.save.done.length,
      minutes: Math.floor(elapsedMs / 60000),
      seconds: Math.floor((elapsedMs % 60000) / 1000),
    };
  }
}
