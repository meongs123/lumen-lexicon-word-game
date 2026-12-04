// Petal & Words — scoring contract.
//
// A word is worth its letters plus its streak. The streak is the number of
// correct words in a row, garden-wide, with no miss in between; a wrong
// guess resets it to zero. Hints cost points but can never push the total
// below zero.
//
//   word points = 10 x letters + 10 x streak-before-this-word
//   hint cost   = 15 points
//
// Maximum possible score (all 40 words, no misses, no hints):
//   letters: 193 across the 40 words  -> 10 x 193 = 1930
//   streaks: 0 + 1 + ... + 39 = 780   -> 10 x 780 = 7800
//   total max = 9730. The probe suite recomputes this from the data file
//   instead of trusting the comment — see tools/probe-petal.mjs.

export const POINTS_PER_LETTER = 10;
export const POINTS_PER_STREAK = 10;
export const HINT_COST = 15;

/** Points for a word of `letters` letters found with `streak` correct words already in a row. */
export function wordPoints(letters, streak) {
  return POINTS_PER_LETTER * letters + POINTS_PER_STREAK * streak;
}

/** The highest total any playthrough can reach: every word, no miss, no hint. */
export function maxPossibleScore(wordLengths) {
  let base = 0;
  for (const len of wordLengths) base += POINTS_PER_LETTER * len;
  let streakBonus = 0;
  for (let streak = 0; streak < wordLengths.length; streak += 1) {
    streakBonus += POINTS_PER_STREAK * streak;
  }
  return base + streakBonus;
}
