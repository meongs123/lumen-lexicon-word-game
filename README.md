# Lumen Lexicon

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/meongs123/lumen-lexicon-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/meongs123/lumen-lexicon-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

> **The twist in one line:** forged letters shatter and fall — and falling letters can spell words on their own, Resonating for bonus chains.

## The game

A 5×5 Boggle-style word game with a soft nature look (sage green, warm cream paper, leaves). Drag neighbouring letters — diagonals included — to form English words of 3+ letters. Used letters shatter and the rest fall; straight words formed by falling letters trigger **Resonance** chains. **Gold** tiles triple a letter's value, **Prism** is a wild letter, **Void** blows up neighbouring tiles. Fast words build combo; **Fever** doubles the score for 8 seconds. Two minutes on the clock; words of 6+ letters add 2 seconds.

Mouse/touch drag to play, full keyboard support (arrows, Enter/Space, Backspace, Esc). Plays offline, no network, no install.

## How to run

```sh
cd game
python3 -m http.server 8000
# open http://localhost:8000/
```

No build step, no dependencies. ES modules require serving over HTTP (opening `index.html` directly from disk is blocked by browsers for modules).

Demo states for screenshots: `?demo=howto`, `?demo=play`, `?demo=resonance`, `?demo=fever`, `?demo=over` (also accepted as `?shot=`). A `?seed=NNN` parameter replays the same board and falling letters — every random draw comes from one seeded stream. The demo states stage example numbers for screenshots (a mid-game score, a final tally); they are illustrative states, not the result of a played game — but every staged number is consistent with the scoring rules in `game/js/scoring.js`.

## How to play

- **Forge words.** Drag (or use arrow keys + Enter) across adjacent crystals — in any of the 8 directions — to spell words of 3+ letters. Release to forge.
- **Gravity twist.** Forged crystals burst and new ones rain down. If falling crystals complete a word, it **Resonates** — auto-forging for bonus points and chain cascades.
- **Special crystals.** Gold triples a letter's value. Prism is wild — any letter you need. Void explodes, bursting its neighbours too.
- **Combo & Fever.** Forge words quickly to raise your combo multiplier (up to ×5). Fill the Fever meter (5 words) to double all points for 8 seconds.
- **Keyboard.** Arrows move the cursor · Enter selects a crystal (Enter again on the last one to forge) · Backspace undoes · Esc clears.
- **Beat the clock.** You have 2:00. Words of 6+ letters add +2 seconds.

Scoring: a word earns (sum of letter values + 4 per letter past the third) × combo × Fever(×2). Resonance auto-forges pay their base value. Letter values follow the familiar Scrabble scale (Q/Z 10, J/X 8, K 5, F/H/V/W/Y 4, B/C/M/P 3, D/G 2, the rest 1; Gold triples).

## Structure

- `game/index.html` — page, HUD, how-to and game-over screens.
- `game/css/base.css` — paper palette, layout, HUD, meters, toast.
- `game/css/board.css` — the crystal board, tile kinds, burst/drop animations.
- `game/css/screens.css` — how-to and game-over screens.
- `game/js/random.js` — seeded RNG (mulberry32); `?seed=` replays a game.
- `game/js/letters.js` — letter values, draw bag, Gold/Prism/Void odds.
- `game/js/wordlist.js` — 13,042 everyday English words (ENABLE, public domain).
- `game/js/board.js` — 5×5 grid, gravity, straight-word Resonance scan.
- `game/js/scoring.js` — points, combo, Fever, clock rules.
- `game/js/input.js` — pointer drag + keyboard controls.
- `game/js/render.js` — board, word tray, HUD, floating score shards.
- `game/js/audio.js` — synthesized WebAudio blips (no audio files).
- `game/js/background.js` — procedural botanical canvas backdrop + petals.
- `game/js/game.js` — rules, state, timer, Fever, Resonance cascade, demos.
- `game/js/main.js` — boot.
- `game/WORD-LIST-LICENSE.txt` — word-list license and filtering notes.
- `tools/filter-words.mjs` — rebuilds `game/js/wordlist.js` from ENABLE (see `game/WORD-LIST-LICENSE.txt`).
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 1-play (cover — mid-Resonance cascade), 2-howto, 3-fever, 4-over.

## Word list

The dictionary is filtered from the **ENABLE WORD.LST** master list, formally released into the public domain ("The ENABLE master word list, WORD.LST, is herewith formally released into the Public Domain."). Source: https://github.com/dolph/dictionary (`enable1.txt`, 172,823 words, sha256 `3f16130220645692ed49c7134e24a18504c2ca55b3c012f7290e3e77c63b1a89`). Filtered to 13,042 everyday words, 3–8 letters, with profanity removed. Full notes in `game/WORD-LIST-LICENSE.txt`.

## License

MIT. See `LICENSE`.
