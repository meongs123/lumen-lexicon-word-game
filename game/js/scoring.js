// Scoring: letter values, length bonus, combo and Fever multipliers.
// A forged word earns (sum of letter values + 4 per letter past the third)
// times the combo multiplier, doubled while Fever burns.
import { letterValue } from './letters.js';

export const FEVER_SECONDS = 8;
export const COMBO_WINDOW_MS = 6000;
export const MAX_COMBO = 5;
export const FEVER_WORDS = 5; // forged words that fill the Fever meter
export const TIME_BONUS_SECONDS = 2; // added for words of 6+ letters

export function wordPoints(letters, kinds, combo, feverOn) {
  let base = 0;
  letters.forEach((ch, i) => {
    let v = letterValue(ch);
    if (kinds[i] === 'gold') v *= 3;
    base += v;
  });
  base += Math.max(0, letters.length - 3) * 4;
  const total = base * combo * (feverOn ? 2 : 1);
  return { base, total };
}

// Resonance auto-forges pay their base value only — no combo, no Fever —
// because the player did not forge them by hand.
export function resonancePoints(letters, kinds) {
  let base = 0;
  letters.forEach((ch, i) => {
    let v = letterValue(ch);
    if (kinds[i] === 'gold') v *= 3;
    base += v;
  });
  return base + Math.max(0, letters.length - 3) * 4;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function formatScore(n) {
  return n.toLocaleString('en-US');
}
