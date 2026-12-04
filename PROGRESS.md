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
| Probe suite | 42 passed, 0 failed (`node tools/probe-petal.mjs`) |
| Mission driver (real keyboard input, browser) | `{ score: 9730, words: 40, stages: 10 }` in 6,368 ms |
| Layout at 1280×720 (CDP, all 4 shots) | panels 591/591 px, body 720/720 — no overflow |
| Screenshots | 4 files, 1280×720 each, ≤256 KiB (167,662 / 145,511 / 69,723 / 57,817 bytes) |
| game/ size | ~2.9 MB (10 JPGs dominate), 23 files, ≤48 MiB cap |
| index.html | 5,392 bytes (≤1 MiB cap) |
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

1. Stage list scrolls after ~5 stages at 720p height.
2. Rin's light portrait needs a text-shadow to hold the motto/bio contrast.
3. No sound (silent by design).
4. Wheel drag path is a dotted line, not a petal ribbon.
5. Shot 4's clock (11:47) is staged for the screenshot and disclosed in README + DESIGN.md; real play measures real elapsed time.
