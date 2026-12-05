# Petal & Words — A Little Garden of Words

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/meongs123/lumen-lexicon-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/meongs123/lumen-lexicon-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

> **The twist in one line:** a letter wheel grows a crossword — every word you spell blooms into a shared grid, and meeting all ten garden friends means finding all forty words.

Submit title (75 characters): *"Petal & Words: 10 Characters, 10 Stages, 40 Words — Grow a Crossword Garden"*.

## Attribution

The concept and artwork for this entry come from the user's own **"Petal & Words"** design, given explicitly for this entry: the ten watercolour portraits, the ten characters and places, and the forty words with their wheel letters. All of the code — engine, crossword placer, scoring, save/migration, UI, probe suite and mission driver — was written fresh for this entry. This is a gentle, single-play collection game: ten fixed stages, forty fixed words, no random mode, no timer — once the garden is complete, the same garden plays the same way again.

## The game

Ten stages, ten garden friends, forty words. Each stage gives you **6 letters** on a wheel and **4 hidden words** in a crossword, each with a clue. Drag across the petals, click them one by one, or type on your keyboard — then press **Enter** to plant the word. A found word blooms into the crossword. Finish all four words to meet the stage's friend and unlock them in the **Gallery**; finish all ten stages to complete the garden.

The hook is visible in the first screenshot: the wheel, the crossword, the clues and the big HUD numbers — including the live streak — are all on screen at once — no hidden mechanics.

## How to run

```sh
cd game
python3 -m http.server 8000
# open http://localhost:8000/
```

No build step, no dependencies, no network. ES modules require serving over HTTP (opening `index.html` directly from disk is blocked by browsers for modules).

Screenshot scenes: `?shot=1` mid-play on stage 1, `?shot=2` stage 3 half-revealed, `?shot=3` gallery with three friends unlocked, `?shot=4` Garden Complete. `?mission=1` plays the whole garden to the end through real keyboard events (see `game/js/shots.js`).

## How to play

- **Spell words.** Drag across the petals, click them, or type letters — Enter plants the word, Backspace undoes a letter, Esc clears.
- **Read the clues.** Every hidden word has a clue; the blanks show its length.
- **Keep your streak.** Correct words in a row earn a growing bonus — a miss resets the streak to zero. The HUD shows your live streak and the bonus your next word will earn.
- **Stuck?** Shuffle re-deals the petals for free; Hint opens one crossword letter for 15 points.
- **Meet friends.** Finishing a stage's four words unlocks its friend in the Gallery (10 friends total).
- **Finish the garden.** All 10 stages, all 40 words — the Garden Complete screen shows your recap.

## Scoring — the contract

```
word points = 10 x letters + 10 x streak-before-this-word
hint cost   = 15 points (total never drops below 0)
streak      = correct words in a row, garden-wide; a miss resets it to 0
```

Worked examples (probe-verified in `tools/probe-petal.mjs`): a 6-letter word with streak 0 pays 60; a 5-letter word with streak 1 pays 60; a 4-letter word with streak 2 pays 60; a 3-letter word pays 30.

**Maximum possible score: 9,730.** The 40 words hold 193 letters (10 x 193 = 1,930 base) and a perfect run collects streak bonuses 0 + 1 + … + 39 = 780 (10 x 780 = 7,800). 1,930 + 7,800 = **9,730** — recomputed from the data file by the probe suite, not hard-coded. The mission driver proves it: a full playthrough scores exactly 9,730.

## The forty words

| Stage | Friend · Place | Wheel | Words |
|---|---|---|---|
| 1 | Aoi · Wisteria Garden | GARDEN | GARDEN, RANGE, NEAR, READ |
| 2 | Hana · Wildflower Field | FLOWER | FLOWER, LOWER, WOLF, ROLE |
| 3 | Rin · Forest Lake | FOREST | FOREST, FROST, ROSE, REST |
| 4 | Yuki · Sunny Meadow | MEADOW | MEADOW, MEAD, DOME, MEOW |
| 5 | Mika · Petal Grove | PETALS | PETALS, PASTEL, STEAL, PETAL |
| 6 | Sora · Bloom Terrace | BLOOMS | BLOOMS, BLOOM, LOOMS, BOOMS |
| 7 | Kaori · Orchid House | ORCHID | ORCHID, CHORD, RICH, CORD |
| 8 | Nanami · Willow Creek | WILLOW | WILLOW, WILL, LOW, OIL |
| 9 | Hotaru · Sunset Hill | SUNSET | SUNSET, TUNES, NESTS, SENT |
| 10 | Yua · Violet Garden | VIOLET | VIOLET, VOILE, TOILE, LOVE |

Every word is spelled from its stage's six wheel letters (probe-verified: each word's letter multiset is a subset of the wheel's). All 40 words are unique.

## The crossword placer — deterministic

`game/js/crossword.js` crosses each stage's four words into one grid with no randomness: the first word lies across the top, every later word must cross an existing word on a matching letter at right angles, never touching a parallel word, and among all legal crossings the placer keeps the most compact (smallest bounding box, then squarest, then topmost, then leftmost, then across before down). The same word list always builds the same grid — the probe suite builds every stage's grid twice and compares them byte for byte, and checks every word's letters sit on a straight line in the grid. It throws on a word that cannot be crossed in.

## Structure

```
game/
  index.html          page shell (English-first UI, big-number HUD)
  css/
    theme.css         palette + page base (paper, sage, clay)
    layout.css        top bar / HUD, three columns, portrait panel
    components.css    stage list, crossword, clues, wheel, modal, gallery
  js/
    data.js           10 stages: friend, place, motto, bio, letters, 4 words + clues
    crossword.js      deterministic crossword placer (no RNG)
    scoring.js        scoring contract (10/letter + 10/streak, hint −15)
    save.js           localStorage save + v1 migration (3-stage arrays -> 10)
    engine.js         pure state machine: stages, locks, streak, hints, win
    wheel.js          letter wheel: drag / click / keyboard input
    ui.js             all rendering: HUD, lists, crossword, modals, gallery
    shots.js          ?shot=1..4 scenes + ?mission=1 full-play driver
    main.js           bootstrap + keyboard handling
  assets/             10 watercolour portraits (aoi, hana, rin, yuki, mika,
                      sora, kaori, nanami, hotaru, yua)
tools/
  probe-petal.mjs     44 probes (node): content, placer, scoring, engine,
                      full playthrough, save round-trip, v1 migration
```

## Verification

```sh
node tools/probe-petal.mjs   # 44 passed, 0 failed
```

- **Probe suite:** 44/44 pass — 10 crosswords build + deterministic, all 40 words findable from their wheels, scoring cases incl. max 9,730, streak reset, hint reveals exactly one cell for 15 points, stage locks, full playthrough to Garden Complete with score 9,730, win gate needs both 10 stages done *and* 40 words found, save/load round-trip, legacy v1 save migration (3-stage arrays padded to 10).
- **Mission driver:** `?mission=1` plays the whole garden through real keyboard events in the browser — reported `{ score: 9730, words: 40, stages: 10 }`.
- **Layout:** all four shot scenes measure exactly 591/591 px panel height at 1280×720 (no scrollbars) via CDP.
- **Zero network:** `grep -rE 'https?://|fetch\(|XMLHttpRequest|@import|url\(http' game/ --include='*.html' --include='*.js' --include='*.css'` returns nothing (see PROGRESS.md). System font stack only, no CDN, no external fonts.

## Screenshot notes (disclosed staging)

The four screenshots are real renders of the game's own code in headless Chrome at 1280×720, driven by `?shot=N`, which plays the states through the real engine (submit words, open the gallery, finish the garden). Two numbers are staged for legibility, and both are disclosed here:

- **Shot 4's clock reads 11:47.** The shot plays the whole garden in under a second, so its real clock would read 0:00. The win screen instead shows a plausible 11:47 play time; in real play the timer measures actual elapsed time (`recap()` in `engine.js`, probe-verified).
- **Shot 1–3 scores are real engine scores** for the words played in those scenes (120, 940, 1,230), computed by the same scoring contract above.

## Known defects

- No sound. The game is silent by design (no audio assets shipped).
- The wheel's drag path is a dotted line, not a petal-to-petal ribbon; readable, but plainer than the paintings around it.
