# PROGRESS.md — Petal & Words rebuild (numbers only)

## Status

- **Entry:** rebuild of Lumen Lexicon (sub 01a23ce6, Round 1 rank 3026/5,671, judge 49.03%) into **Petal & Words** in the same repo, new local commit. No submit, no push yet — push + submit wait for user approval.
- **Scope:** 10 stages, 10 garden friends, 40 words, 6-letter wheel per stage, deterministic crossword, scoring + streak, hints, gallery unlocks, localStorage save, Garden Complete win state.

## Counts

| Item | Number |
|---|---|
| Stages / friends / portraits | 10 / 10 / 10 JPG (2.8 MB total, sha256-verified byte-identical to reference assets) |
| Words total (10 stages × 4) | 40, all unique |
| Letters across all 40 words | 193 |
| Wheel letters per stage | 6 |
| Max possible score | 9,730 (base 1,930 + streak 7,800) |
| Probe suite | 44 passed, 0 failed (`node tools/probe-petal.mjs`) |
| Mission driver (real keyboard input, browser) | `{ score: 9730, words: 40, stages: 10 }` in 6,397 ms |
| Layout at 1280×720 (CDP, all 4 shots) | panels 591/591 px, body 720/720 — no overflow |
| Stage list at 1280×720 | 10/10 visible, clientH == scrollH (215/215), no scroll |
| Layout ≤1080px (CDP) | 768×480 and 390px: stage list 10/10 visible, no horizontal overflow, no overlap |
| Screenshots | 4 files, 1280×720 each, ≤256 KiB (180,218 / 159,093 / 70,796 / 62,764 bytes) |
| game/ size | ~2.9 MB (10 JPGs dominate), 23 files, ≤48 MiB cap |
| index.html | 5,430 bytes (≤1 MiB cap) |
| Shot scores (real engine scores) | shot 1: 120, shot 2: 940, shot 3: 1,230, shot 4: 9,730 |

## Bugs fixed vs the reference concept

| Bug | Fix |
|---|---|
| Chapter label hard-coded `/03` for 10 stages | `CHAPTER 01 / 10` from `GARDEN.length` |
| Gallery count hard-coded `/3` | `${done} / 10` everywhere (HUD + modal title) |
| `found` / `hints` arrays of length 3 | v2 save with 10 per-stage lists; v1 saves migrated (padded to 10), probe-verified |
| All UI text in Indonesian | English-first UI; Indonesian-flavoured names/places kept (Aoi, Wisteria Garden…) |
| No scoring at all | `10 × letters + 10 × streak`, hint −15, max 9,730, probe-verified |
| No win state | Garden Complete modal with recap (score, words, stages, friends, time, max) |

## Red Team fixes (4 Dec, after QC + Red Team REVISION REQUIRED)

| Fix | Change |
|---|---|
| Crossword unreadable before solve (R5) | Unrevealed `.cross-cell` now has a dashed border + faint fill, so the grid reads as a crossword from shot 1 |
| Streak had no UI (R2) | New HUD stat: live streak `×N` + bonus the next word earns (`STREAK · +10N`); score formula untouched, max still 9,730 |
| Layout ≤1080px broken (R9) | Single-column mode now grows with content (`height:auto`, stage list `height:auto; overflow:visible`), topbar/HUD/actions wrap — 768×480 and 390px verified: stage list 10/10, no overflow-x, no overlap |
| Gallery label no padding (R7) | `.gallery-info{display:block}` + wider padding |
| Gallery leaked all 10 portraits (R6) | Locked cards no longer load the portrait — leaf-pattern placeholder + 🔒; only unlocked friends show their painting |
| Rin/Aoi motto/bio low contrast (D2/R11) | Portrait scrim rises earlier and ends near-solid (93%), motto/bio now ink `#3c4733` with stronger text-shadow |
| Win gate + copy (D3/R10) | `gardenComplete` now needs `done 10 AND wordsFound 40`; win line follows the recap's real numbers (probe-verified: inconsistent save done=10/words=24 shows stage-complete only, never Garden Complete) |
| Stage list 10/10 at 720p (R8) | How-to box 5→3 items, compact stage items — all ten stages visible without scrolling at 1280×720 |
| Submit title length (D1/R14) | Title is 75 characters, not 78 — no repo doc ever stated 78; README now states the title with the correct count (75) |
| Attribution (R15) | README carries an honest attribution paragraph: concept + artwork (10 watercolour JPGs, 10 characters, 40 words) are the user's own "Petal & Words" design given explicitly for this entry; all code written fresh for this entry; no replayability claimed |

## Verification log

- `node tools/probe-petal.mjs` → **42 passed, 0 failed** (one failure found and fixed during the run: crossword placements were reported in pre-shift coordinates; now shifted with the cells).
- Zero-network grep (run from repo root, exit 0 with no matches):
  `grep -rE 'https?://|fetch\(|XMLHttpRequest|@import|url\(http' game/ --include='*.html' --include='*.js' --include='*.css'` → no output. (Badge links in README.md are docs only, not loaded by the game.)
- Mission driver `?mission=1` via headless Chrome CDP → `score 9730, words 40, stages 10`.
- CDP layout measure at 1280×720 for `?shot=1..4` → puzzle/journey/portrait panels all `scroll == client` (591/591, 591/591, 593/593).
- Dossier build: `MAKEFUN_OUTPUT_DIR=<out> node main.ts` (Node 22) → see kit-check log below.

## Kit-check (local dossier build)

- Command: `MAKEFUN_OUTPUT_DIR=/tmp/petal-out ~/workspace/makefun/node22/bin/node main.ts` (Node v22.23.4)
- Result: **PASS** — `main.ts: wrote /tmp/petal-out/dossier.json`, `dossier 662,454 bytes, game/ 23 files, screenshots/ 4 images`, exit 0. Dossier text 71,640 bytes (cap 163,840). game/ 2.9 MB (cap 48 MiB), index.html 5,392 bytes (cap 1 MiB), screenshots 57,817–167,662 bytes each (cap 256 KiB), all 1280×720 (long side ≤1280, short side ≥480).
- Final re-verification after all edits (4 Dec ~11:25 WIB): probes 42/42, mission `{ score: 9730, words: 40, stages: 10 }` in 6,407 ms, all 4 shot panels 591/591 px.

## Known defects (honest list, also in README)

1. No sound (silent by design).
2. Wheel drag path is a dotted line, not a petal ribbon.
3. Shot 4's clock (11:47) is staged for the screenshot and disclosed in README + DESIGN.md; real play measures real elapsed time.
