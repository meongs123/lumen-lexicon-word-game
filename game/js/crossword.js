// Petal & Words — deterministic crossword placer.
//
// Given a stage's four words, cross them into one small grid. The first
// word lies across the top; every later word must cross at least one word
// already placed, on a matching letter, at right angles. Among all legal
// crossings the placer keeps the most compact one (smallest bounding box,
// then squarest, then topmost, then leftmost), so the same word list
// always builds the same grid — no random numbers anywhere in here.
// `buildCrossword(words)` throws when a word cannot be crossed in.

const ACROSS = 0;
const DOWN = 1;

function cellKey(x, y) {
  return `${x},${y}`;
}

/**
 * Build a crossword from `words` (array of uppercase strings).
 * Returns { cells, width, height, placements } where each cell is
 * { x, y, letter, words } with coordinates shifted so the grid starts at
 * (0, 0), and placements list { word, x, y, direction } per word.
 */
export function buildCrossword(words) {
  if (!Array.isArray(words) || words.length === 0) {
    throw new Error('buildCrossword: needs at least one word');
  }
  const grid = new Map(); // key -> { x, y, letter, across, down, words }
  const placements = [];

  function layDown(word, x, y, direction) {
    const dx = direction === ACROSS ? 1 : 0;
    const dy = direction === ACROSS ? 0 : 1;
    for (let i = 0; i < word.length; i += 1) {
      const cx = x + dx * i;
      const cy = y + dy * i;
      const key = cellKey(cx, cy);
      let cell = grid.get(key);
      if (!cell) {
        cell = { x: cx, y: cy, letter: word[i], across: false, down: false, words: [] };
        grid.set(key, cell);
      }
      if (direction === ACROSS) cell.across = true;
      else cell.down = true;
      if (!cell.words.includes(word)) cell.words.push(word);
    }
    placements.push({ word, x, y, direction: direction === ACROSS ? 'across' : 'down' });
  }

  // A new word may only sit where it crosses an existing word at a shared
  // letter, never runs parallel touching another word, and never has a
  // letter directly before its start or after its end.
  function fits(word, x, y, direction) {
    const dx = direction === ACROSS ? 1 : 0;
    const dy = direction === ACROSS ? 0 : 1;
    if (grid.has(cellKey(x - dx, y - dy))) return false;
    if (grid.has(cellKey(x + dx * word.length, y + dy * word.length))) return false;
    let crossings = 0;
    for (let i = 0; i < word.length; i += 1) {
      const cx = x + dx * i;
      const cy = y + dy * i;
      const existing = grid.get(cellKey(cx, cy));
      if (existing) {
        if (existing.letter !== word[i]) return false;
        if (direction === ACROSS && existing.across) return false;
        if (direction === DOWN && existing.down) return false;
        crossings += 1;
      } else {
        // Neighbours perpendicular to the word must be empty, or two
        // parallel words would touch and read as one.
        if (grid.has(cellKey(cx + dy, cy + dx))) return false;
        if (grid.has(cellKey(cx - dy, cy - dx))) return false;
      }
    }
    return crossings > 0;
  }

  function boxAreaAfter(word, x, y, direction) {
    const dx = direction === ACROSS ? 1 : 0;
    const dy = direction === ACROSS ? 0 : 1;
    let minX = Math.min(x, x + dx * (word.length - 1));
    let maxX = Math.max(x, x + dx * (word.length - 1));
    let minY = Math.min(y, y + dy * (word.length - 1));
    let maxY = Math.max(y, y + dy * (word.length - 1));
    for (const cell of grid.values()) {
      if (cell.x < minX) minX = cell.x;
      if (cell.x > maxX) maxX = cell.x;
      if (cell.y < minY) minY = cell.y;
      if (cell.y > maxY) maxY = cell.y;
    }
    const width = maxX - minX + 1;
    const height = maxY - minY + 1;
    return { area: width * height, squareness: Math.abs(width - height) };
  }

  layDown(words[0], 0, 0, ACROSS);

  for (const word of words.slice(1)) {
    const options = [];
    for (const cell of grid.values()) {
      for (let i = 0; i < word.length; i += 1) {
        if (cell.letter !== word[i]) continue;
        for (const direction of [ACROSS, DOWN]) {
          const dx = direction === ACROSS ? 1 : 0;
          const dy = direction === ACROSS ? 0 : 1;
          const x = cell.x - dx * i;
          const y = cell.y - dy * i;
          if (!fits(word, x, y, direction)) continue;
          const box = boxAreaAfter(word, x, y, direction);
          options.push({ x, y, direction, area: box.area, squareness: box.squareness });
        }
      }
    }
    // Deterministic order: most compact, then squarest, then topmost,
    // then leftmost, then across before down.
    options.sort(
      (a, b) =>
        a.area - b.area ||
        a.squareness - b.squareness ||
        a.y - b.y ||
        a.x - b.x ||
        a.direction - b.direction,
    );
    if (options.length === 0) throw new Error(`buildCrossword: cannot cross ${word}`);
    const best = options[0];
    layDown(word, best.x, best.y, best.direction);
  }

  const cells = [...grid.values()];
  const minX = Math.min(...cells.map((c) => c.x));
  const minY = Math.min(...cells.map((c) => c.y));
  const maxX = Math.max(...cells.map((c) => c.x));
  const maxY = Math.max(...cells.map((c) => c.y));
  const shifted = cells.map((c) => ({
    x: c.x - minX,
    y: c.y - minY,
    letter: c.letter,
    words: [...c.words],
  }));
  shifted.sort((a, b) => a.y - b.y || a.x - b.x);
  // Placements are reported in the same shifted coordinates as the cells.
  const shiftedPlacements = placements.map((p) => ({
    word: p.word,
    x: p.x - minX,
    y: p.y - minY,
    direction: p.direction,
  }));
  return {
    cells: shifted,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
    placements: shiftedPlacements,
  };
}
