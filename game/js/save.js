// Petal & Words — save handling.
//
// Saves live in localStorage under SAVE_KEY. The shape is:
//   { version: 2, stage: <current stage index>,
//     done: [<stage indexes completed>],
//     found: [[words found per stage], ... x10],
//     hints: [[revealed "x,y" cells per stage], ... x10],
//     score: <total points>, streak: <current streak>,
//     wordsFound: <total words>, startedAt: <ms epoch>, finishedAt: <ms|null> }
//
// An older save (version 1, written when the garden only tracked three
// stages) is migrated, never thrown away: its per-stage arrays are padded
// out to ten stages with empty lists, so indexes 0-9 are always safe.

import { GARDEN } from './data.js';

export const SAVE_KEY = 'petal-words-v2';
export const LEGACY_KEY = 'petal-words-v1';
export const STAGE_COUNT = GARDEN.length;

export function blankSave() {
  return {
    version: 2,
    stage: 0,
    done: [],
    found: Array.from({ length: STAGE_COUNT }, () => []),
    hints: Array.from({ length: STAGE_COUNT }, () => []),
    score: 0,
    streak: 0,
    wordsFound: 0,
    startedAt: Date.now(),
    finishedAt: null,
  };
}

/** Pad or trim a per-stage list to exactly STAGE_COUNT entries. */
function sizedList(list) {
  const out = Array.from({ length: STAGE_COUNT }, () => []);
  if (Array.isArray(list)) {
    for (let i = 0; i < Math.min(list.length, STAGE_COUNT); i += 1) {
      out[i] = Array.isArray(list[i]) ? [...list[i]] : [];
    }
  }
  return out;
}

/** Normalise any parsed save object (v1 or v2) into a valid v2 save. */
export function normaliseSave(parsed) {
  const save = blankSave();
  if (!parsed || typeof parsed !== 'object') return save;
  if (Array.isArray(parsed.done)) {
    save.done = parsed.done.filter((n) => Number.isInteger(n) && n >= 0 && n < STAGE_COUNT);
  }
  save.found = sizedList(parsed.found);
  save.hints = sizedList(parsed.hints);
  const stage = Number(parsed.stage);
  save.stage = Number.isInteger(stage) ? Math.max(0, Math.min(STAGE_COUNT - 1, stage)) : 0;
  save.score = Math.max(0, Number(parsed.score) || 0);
  save.streak = Math.max(0, Number(parsed.streak) || 0);
  save.wordsFound = save.found.reduce((sum, words) => sum + words.length, 0);
  save.startedAt = Number(parsed.startedAt) || save.startedAt;
  save.finishedAt = Number(parsed.finishedAt) || null;
  return save;
}

/** Load the save from `storage` (localStorage, or a plain object in tests). */
export function loadSave(storage) {
  const read = (key) => {
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const current = read(SAVE_KEY);
  if (current) return normaliseSave(current);
  const legacy = read(LEGACY_KEY);
  if (legacy) return normaliseSave(legacy);
  return blankSave();
}

/** Write the save to `storage`. */
export function storeSave(storage, save) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Storage full or unavailable (private mode): the game still plays,
    // it just does not remember. Never crash on a save.
  }
}
