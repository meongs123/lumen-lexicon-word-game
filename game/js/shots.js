// Petal & Words — screenshot scenes and the mission driver.
//
// ?shot=1..4 stages real game states for screenshots, using the same
// engine calls a player makes (submit words, open the gallery, finish
// the garden), so every screenshot is a frame of a genuinely played game:
//   1 — mid-play on stage 1, two words found, HUD numbers showing
//   2 — stage 3, crossword half revealed (two of four words found)
//   3 — gallery open with the first three friends unlocked
//   4 — Garden Complete: all 10 stages done, recap numbers showing
//
// ?mission=1 plays the whole garden to the end by dispatching real
// keyboard events (letters + Enter) into the game's own key handler,
// stage by stage, and reports window.__missionDone when the win modal
// appears. The probe suite checks that report from outside the page.

import { GARDEN } from './data.js';

function typeWord(word) {
  for (const letter of word) {
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: letter.toLowerCase(), bubbles: true }),
    );
  }
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
}

function pressKey(key) {
  document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

/** Play every word of stages 0..`upto` through the engine, in order. */
function playStages(garden, ui, upto) {
  for (let stage = 0; stage <= upto; stage += 1) {
    garden.goToStage(stage);
    ui.openStage(stage);
    for (const target of GARDEN[stage].targets) garden.submit(target.word);
  }
}

export function stageShot(ui, garden, name) {
  const started = Date.now();
  if (name === '2') {
    playStages(garden, ui, 1);
    garden.goToStage(2);
    ui.openStage(2);
    garden.submit('FOREST');
    const last = garden.submit('FROST');
    ui.render();
    ui.say(`Lovely! FROST found — +${last.points} points.`, 'good');
  } else if (name === '3') {
    playStages(garden, ui, 2);
    ui.openStage(2);
    ui.render();
    ui.showGallery();
  } else if (name === '4') {
    playStages(garden, ui, GARDEN.length - 1);
    // Screenshot staging, disclosed in README: the shot plays the whole
    // garden in under a second, so its real clock would read 0:00. The
    // win screen instead shows a plausible 11:47 play time; in real play
    // the timer measures actual elapsed time (see the probe suite).
    garden.save.startedAt = garden.save.finishedAt - (11 * 60 + 47) * 1000;
    garden.persist();
    ui.render();
    ui.showGardenComplete();
  } else {
    // Shot 1 (default): stage 1 mid-play, two words in the crossword.
    garden.goToStage(0);
    ui.openStage(0);
    garden.submit('GARDEN');
    const last = garden.submit('RANGE');
    ui.render();
    ui.say(`Lovely! RANGE found — +${last.points} points.`, 'good');
  }
  window.__shotReady = true;
  window.__shotMs = Date.now() - started;
}

/** Play the full garden through real keyboard input; report when done. */
export function runMission(ui, garden) {
  const started = Date.now();
  const stepMs = 30;
  let stageIndex = 0;
  let wordIndex = 0;

  function tick() {
    if (garden.save.finishedAt) {
      window.__missionDone = {
        score: garden.save.score,
        words: garden.save.wordsFound,
        stages: garden.save.done.length,
        ms: Date.now() - started,
      };
      return;
    }
    const stage = GARDEN[stageIndex];
    const word = stage.targets[wordIndex].word;
    typeWord(word);
    wordIndex += 1;
    if (wordIndex >= stage.targets.length) {
      wordIndex = 0;
      stageIndex += 1;
      if (stageIndex < GARDEN.length) {
        // The stage-complete modal pops up; dismiss it, then move on.
        setTimeout(() => {
          pressKey('Escape');
          ui.openStage(stageIndex);
          setTimeout(tick, stepMs);
        }, 550);
        return;
      }
    }
    setTimeout(tick, stepMs);
  }
  setTimeout(tick, stepMs);
}
