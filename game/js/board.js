// The 5x5 board: cells, gravity, and the Resonance scan.
// A cell is { letter, kind } — kind is plain | gold | prism | void.
// Prism cells show a star and stand for ANY letter when a word is checked;
// void cells burst their 8 neighbours when forged.
import { drawTile } from './letters.js';
import { WORD_SET } from './wordlist.js';

export const SIZE = 5;
export const MIN_WORD = 3;
export const MAX_WORD = 8;

// All 8 neighbour directions, diagonals included.
export const DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

export function key(row, col) { return row * SIZE + col; }
export function rowOf(k) { return Math.floor(k / SIZE); }
export function colOf(k) { return k % SIZE; }
export function inside(row, col) { return row >= 0 && row < SIZE && col >= 0 && col < SIZE; }
export function adjacent(a, b) {
  return a !== b && Math.abs(rowOf(a) - rowOf(b)) <= 1 && Math.abs(colOf(a) - colOf(b)) <= 1;
}

export class Board {
  constructor(rng) {
    this.rng = rng;
    this.cells = new Array(SIZE * SIZE);
    this.fillAll();
    // Re-roll until the board holds at least one short word, so the first
    // seconds of play are never a dead board.
    let guard = 0;
    while (!this.hasAnyWord() && guard++ < 40) this.fillAll();
  }

  fillAll() {
    for (let i = 0; i < this.cells.length; i++) this.cells[i] = drawTile(this.rng);
  }

  at(row, col) { return this.cells[key(row, col)]; }

  // Letters along a path, with prism cells reported as null (wild).
  pathLetters(path) {
    return path.map((k) => (this.cells[k].kind === 'prism' ? null : this.cells[k].letter));
  }

  // Does some assignment of the wildcards make a dictionary word?
  // At most two prisms can sit in one short path, so the search is tiny.
  static wordFor(letters) {
    const wilds = [];
    letters.forEach((ch, i) => { if (ch === null) wilds.push(i); });
    if (wilds.length === 0) {
      const word = letters.join('').toLowerCase();
      return WORD_SET.has(word) ? word.toUpperCase() : null;
    }
    if (wilds.length > 2) return null;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const trial = letters.slice();
    const fill = (slot) => {
      if (slot === wilds.length) {
        const word = trial.join('').toLowerCase();
        return WORD_SET.has(word) ? word.toUpperCase() : null;
      }
      for (const ch of alphabet) {
        trial[wilds[slot]] = ch;
        const found = fill(slot + 1);
        if (found) return found;
      }
      return null;
    };
    return fill(0);
  }

  // Every straight line (row, column, both diagonals) of length 3-8 that is
  // a dictionary word right now. This is the Resonance detector.
  straightWords() {
    const found = [];
    const lines = [];
    for (let r = 0; r < SIZE; r++) lines.push([0, 1, 2, 3, 4].map((c) => key(r, c)));
    for (let c = 0; c < SIZE; c++) lines.push([0, 1, 2, 3, 4].map((r) => key(r, c)));
    lines.push([0, 1, 2, 3, 4].map((i) => key(i, i)));
    lines.push([0, 1, 2, 3, 4].map((i) => key(i, SIZE - 1 - i)));
    for (const line of lines) {
      for (let start = 0; start <= SIZE - MIN_WORD; start++) {
        for (let len = SIZE - start; len >= MIN_WORD; len--) {
          const path = line.slice(start, start + len);
          const word = Board.wordFor(this.pathLetters(path));
          if (word) { found.push({ word, path }); break; }
        }
      }
    }
    return found;
  }

  // Is there any forged word of length 3-4 anywhere on the board?
  // Bounded path search — cheap on a 5x5.
  hasAnyWord() {
    const walk = (path) => {
      if (path.length >= MIN_WORD) {
        const word = Board.wordFor(this.pathLetters(path));
        if (word) return true;
      }
      if (path.length === 4) return false;
      const last = path[path.length - 1];
      for (const [dr, dc] of DIRS) {
        const r = rowOf(last) + dr, c = colOf(last) + dc;
        if (!inside(r, c)) continue;
        const k = key(r, c);
        if (path.includes(k)) continue;
        if (walk([...path, k])) return true;
      }
      return false;
    };
    for (let i = 0; i < this.cells.length; i++) {
      if (walk([i])) return true;
    }
    return false;
  }

  // Remove cells, let the rest fall, rain new tiles from the top.
  // Returns the set of cells that moved, for the drop-in animation.
  clearAndFall(cleared) {
    const gone = new Set(cleared);
    const moved = new Set();
    for (let c = 0; c < SIZE; c++) {
      let write = SIZE - 1;
      for (let r = SIZE - 1; r >= 0; r--) {
        if (!gone.has(key(r, c))) {
          if (write !== r) { this.cells[key(write, c)] = this.cells[key(r, c)]; moved.add(key(write, c)); }
          write--;
        }
      }
      while (write >= 0) {
        this.cells[key(write, c)] = drawTile(this.rng);
        moved.add(key(write, c));
        write--;
      }
    }
    return moved;
  }

  // A forged void bursts its 8 neighbours as well.
  voidBlast(path) {
    const extra = new Set();
    for (const k of path) {
      if (this.cells[k].kind !== 'void') continue;
      for (const [dr, dc] of DIRS) {
        const r = rowOf(k) + dr, c = colOf(k) + dc;
        if (inside(r, c)) extra.add(key(r, c));
      }
    }
    return extra;
  }
}
