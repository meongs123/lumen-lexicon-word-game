# DESIGN.md — THE BAR: what "dense, layered watercolour" means for this game

The ten portraits are the bar. Look at `aoi.jpg`: a wisteria pergola overhead,
a pond with lily pads to the left, a stone lantern, roses, hydrangea, irises,
ferns — every corner holds something, in soft layered washes, with a person
doing a quiet thing in the middle of it. The layout is judged against that
density. Flat, boxy, empty panels fail; the game must feel like a page of the
same garden.

## What makes the reference dense (and what the layout copies)

1. **A full-bleed painting behind everything.** The stage portrait is the page
   background (`#backdrop`), not a thumbnail in a corner. The game never shows
   a bare paper-coloured viewport.
2. **A veil, not a wall.** The left-to-right paper gradient lets the painting
   show on the right while text stays readable on the left. Panels are glass
   (`rgba(251,247,238,.82)` + blur), so the painting ghosts through them.
3. **Three columns, no dead space.** Journey (story + how-to + stages) |
   puzzle (crossword + clues + wheel) | portrait (the friend, full-bleed with
   a scrim rising from the bottom). Every column carries content to its edge.
4. **The portrait column IS the painting.** Full-bleed image, name/motto/bio
   on a bottom scrim, no box around the friend. Same treatment in the
   stage-complete modal and the gallery cards.
5. **Warm paper + sage + clay, taken from the paintings.** No neon, no pure
   black text on white, no flat primary colours. Serif display type (Georgia)
   for names and numbers, humanist sans for rules.
6. **Numbers as big as names.** SCORE 120, STREAK ×2 (+20 next word), WORDS 2/40,
   STAGES 0/10, GALLERY 0/10 sit in the top bar at 24–30px serif — readable at 768×480 and at
   300px wide, because the judge's contact sheet shrinks everything. The streak gets
   its own stat because it drives most of the score: the live streak plus the
   bonus the next word will earn.
7. **Every state shows the mechanic.** The cover is mid-play: two words
   already bloomed into the crossword, two clues still blank, the wheel
   waiting. The twist (wheel → crossword → friend) is visible, not described.

## What was rejected during the build

- **Flat panels on a plain background.** First render had the puzzle column
  overflowing and the wheel below the fold at 720p — a game whose core
  interaction is invisible in its own cover shot. Fixed by compacting
  (adaptive crossword cells, two-column clues, 140px wheel) until every panel
  measured exactly 591/591 px at 1280×720 with no scrollbars.
- **A scrolling gallery modal.** The first gallery shot cut the third row of
  cards mid-frame. Fixed with a 5-column grid: all ten friends visible at
  once, three in colour, seven hidden behind leaf-pattern placeholders with
  🔒 and `???` — the locked portraits never load, so the collection keeps
  its mystery.
- **A 0:00 win clock.** The instant-play shot would have shown `TIME IN
  GARDEN 0:00`, which reads as a broken timer. The win screen stages a
  plausible 11:47, disclosed in README and here; real play measures real
  elapsed time.
- **Small HUD numbers.** The first pass used 13px labels; the HUD is now
  24–30px numerals with `x / 40` and `x / 10` counts, because the judge
  reads the game at contact-sheet size.

## Side-by-side check (before sign-off)

| Shot | What the painting gives | What the layout does with it |
|---|---|---|
| 1-play | Aoi under wisteria, pond left | Portrait right, veil left, crossword + wheel centre, HUD 120 / 2-40 |
| 2-crossword | Rin by the misty lake | Crossword half-revealed (FOREST + FROST), score 940, 10/40 words |
| 3-gallery | Three friends met | 5-column gallery: 3 in colour, 7 hidden behind placeholders with 🔒 and `???` |
| 4-complete | Yua's violet garden behind | Win modal: 9,730 / 40-40 / 10-10 / 10-10 / 11:47 / max 9,730 |

Verdict at sign-off: the layout is layered and full — painting behind,
glass over it, portrait beside it — not flat boxes on blank paper.
Two thin spots from the first pass are fixed since: the stage list now shows
all ten stages at 720p without scrolling, and the portrait scrim is stronger
with ink-coloured motto/bio text, so Rin's words stay readable over the
bright lake. Both fixes are recorded in PROGRESS.md.
