// Petal & Words — garden content.
//
// Ten garden friends, ten stages, forty words. Each stage hands the player
// six letters on the wheel; the four target words are all spelled from
// those six letters, so every word is findable without guessing blind.
// Each target carries a short clue so the crossword is a word game with
// something to think about, not just an anagram hunt.
//
// The words, letters and characters are the game's own content; the file's
// shape (fields, order, clue text) is written for this game.

export const GARDEN = [
  {
    key: 'aoi',
    hero: 'Aoi',
    place: 'Wisteria Garden',
    chapter: 'A Gentle Beginning',
    motto: 'Every word has a place to grow.',
    bio: 'A botanical illustrator who finds beauty in small things, sketchbook always open under the wisteria.',
    portrait: 'assets/aoi.jpg',
    letters: 'GARDEN',
    targets: [
      { word: 'GARDEN', clue: 'A plot where flowers grow' },
      { word: 'RANGE', clue: 'A mountain row; or to roam' },
      { word: 'NEAR', clue: 'Close by, not far at all' },
      { word: 'READ', clue: 'To look at words on a page' },
    ],
  },
  {
    key: 'hana',
    hero: 'Hana',
    place: 'Wildflower Field',
    chapter: 'Among the Flowers',
    motto: 'Joy often arrives like a wildflower.',
    bio: 'A florist who carries the warmth of spring wherever she goes.',
    portrait: 'assets/hana.jpg',
    letters: 'FLOWER',
    targets: [
      { word: 'FLOWER', clue: 'A bloom that opens in spring' },
      { word: 'LOWER', clue: 'To move down, or not so high' },
      { word: 'WOLF', clue: 'A wild dog that howls' },
      { word: 'ROLE', clue: 'A part you play' },
    ],
  },
  {
    key: 'rin',
    hero: 'Rin',
    place: 'Forest Lake',
    chapter: 'Quiet by the Water',
    motto: 'Breathe in, and let the story find you.',
    bio: 'A book lover who enjoys the stillness of the lake and the trees.',
    portrait: 'assets/rin.jpg',
    letters: 'FOREST',
    targets: [
      { word: 'FOREST', clue: 'A thick wood of tall trees' },
      { word: 'FROST', clue: 'Morning ice crystals' },
      { word: 'ROSE', clue: 'A flower — or stood up' },
      { word: 'REST', clue: 'To sleep and recover' },
    ],
  },
  {
    key: 'yuki',
    hero: 'Yuki',
    place: 'Sunny Meadow',
    chapter: 'Joy in the Meadow',
    motto: 'A sunny day is an invitation to play.',
    bio: 'A picnic girl who spreads laughter across the green grass.',
    portrait: 'assets/yuki.jpg',
    letters: 'MEADOW',
    targets: [
      { word: 'MEADOW', clue: 'A grassy wildflower field' },
      { word: 'MEAD', clue: 'Honey wine of old feasts' },
      { word: 'DOME', clue: 'A rounded roof' },
      { word: 'MEOW', clue: 'What a cat says' },
    ],
  },
  {
    key: 'mika',
    hero: 'Mika',
    place: 'Petal Grove',
    chapter: 'Petal Rain',
    motto: 'The wind carries soft messages from the flowers.',
    bio: 'A petal dancer, light as flower dust.',
    portrait: 'assets/mika.jpg',
    letters: 'PETALS',
    targets: [
      { word: 'PETALS', clue: 'Soft coloured flower leaves' },
      { word: 'PASTEL', clue: 'Soft, pale colours' },
      { word: 'STEAL', clue: 'To take without asking' },
      { word: 'PETAL', clue: 'One soft leaf of a flower' },
    ],
  },
  {
    key: 'sora',
    hero: 'Sora',
    place: 'Bloom Terrace',
    chapter: 'Blooming on the Terrace',
    motto: 'Grow slowly, like a flower in no hurry.',
    bio: 'Keeper of a rooftop garden who cherishes every sprout.',
    portrait: 'assets/sora.jpg',
    letters: 'BLOOMS',
    targets: [
      { word: 'BLOOMS', clue: 'Flowers opening up' },
      { word: 'BLOOM', clue: 'A flower in full opening' },
      { word: 'LOOMS', clue: 'A weaver\'s frame' },
      { word: 'BOOMS', clue: 'Loud, deep sounds' },
    ],
  },
  {
    key: 'kaori',
    hero: 'Kaori',
    place: 'Orchid House',
    chapter: 'Orchid Secrets',
    motto: 'Patience is what makes a rare flower bloom.',
    bio: 'An orchid keeper who tends small miracles behind glass.',
    portrait: 'assets/kaori.jpg',
    letters: 'ORCHID',
    targets: [
      { word: 'ORCHID', clue: 'A rare, elegant flower' },
      { word: 'CHORD', clue: 'Notes played together' },
      { word: 'RICH', clue: 'Having great wealth' },
      { word: 'CORD', clue: 'A thin rope' },
    ],
  },
  {
    key: 'nanami',
    hero: 'Nanami',
    place: 'Willow Creek',
    chapter: 'By the Willow Bank',
    motto: 'Still water always has a story to tell.',
    bio: 'A patient angler who loves the song of willow leaves.',
    portrait: 'assets/nanami.jpg',
    letters: 'WILLOW',
    targets: [
      { word: 'WILLOW', clue: 'A tree with drooping branches' },
      { word: 'WILL', clue: 'Resolve; or the future tense' },
      { word: 'LOW', clue: 'Not high' },
      { word: 'OIL', clue: 'It greases and fuels' },
    ],
  },
  {
    key: 'hotaru',
    hero: 'Hotaru',
    place: 'Sunset Hill',
    chapter: 'Sunset Hill',
    motto: 'The warmest light comes just before night.',
    bio: 'A sunset painter who catches the last colours of the day.',
    portrait: 'assets/hotaru.jpg',
    letters: 'SUNSET',
    targets: [
      { word: 'SUNSET', clue: 'The sun going down' },
      { word: 'TUNES', clue: 'Melodies' },
      { word: 'NESTS', clue: 'Birds’ homes' },
      { word: 'SENT', clue: 'Dispatched, as a letter' },
    ],
  },
  {
    key: 'yua',
    hero: 'Yua',
    place: 'Violet Garden',
    chapter: 'The Violet Garden',
    motto: 'Silence has a beautiful colour.',
    bio: 'A garden poet who writes verses for violet petals.',
    portrait: 'assets/yua.jpg',
    letters: 'VIOLET',
    targets: [
      { word: 'VIOLET', clue: 'A purple flower and colour' },
      { word: 'VOILE', clue: 'A light, sheer fabric' },
      { word: 'TOILE', clue: 'A fine printed cloth' },
      { word: 'LOVE', clue: 'Deep affection' },
    ],
  },
];

/** Every target word in the garden, in stage order. */
export const ALL_WORDS = GARDEN.flatMap((stage) => stage.targets.map((t) => t.word));

/** Total word count — the WORDS x/40 figure in the HUD. */
export const TOTAL_WORDS = ALL_WORDS.length;
