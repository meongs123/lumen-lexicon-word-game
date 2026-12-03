// Letter economy: values, the draw bag, and the three special crystals.
// Values follow the familiar Scrabble scale so a player can feel a Q or Z.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// The draw bag: a weighted string, one character per tile in the bag.
// Vowels are plentiful (41 of 98) so fresh boards stay playable.
const BAG =
  'AAAAAAAAA' + 'BB' + 'CC' + 'DDDD' + 'EEEEEEEEEEEE' + 'FF' + 'GGG' + 'HH' +
  'IIIIIIIII' + 'J' + 'K' + 'LLLL' + 'MM' + 'NNNNNN' + 'OOOOOOOO' + 'PP' +
  'Q' + 'RRRRRR' + 'SSSSSS' + 'TTTTTT' + 'UUUU' + 'VV' + 'WW' + 'X' + 'YY' + 'Z';

// Special-crystal odds on every freshly drawn tile.
export const KIND_ODDS = { gold: 0.08, prism: 0.04, void: 0.03 };

// Draw one tile: a letter from the bag plus a kind roll.
export function drawTile(rng) {
  const letter = BAG[Math.floor(rng() * BAG.length)];
  const roll = rng();
  let kind = 'plain';
  if (roll < KIND_ODDS.void) kind = 'void';
  else if (roll < KIND_ODDS.void + KIND_ODDS.prism) kind = 'prism';
  else if (roll < KIND_ODDS.void + KIND_ODDS.prism + KIND_ODDS.gold) kind = 'gold';
  return { letter, kind };
}

export function letterValue(letter) {
  return LETTER_VALUES[letter] ?? 1;
}
