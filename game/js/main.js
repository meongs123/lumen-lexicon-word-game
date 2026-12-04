// Petal & Words — bootstrap.
//
// Wires the engine, wheel and UI together, handles keyboard input, and
// starts the game. Also reads the ?shot= / ?mission= query used for
// screenshots and the end-to-end mission driver (see shots.js).

import { Garden } from './engine.js';
import { Wheel } from './wheel.js';
import { GardenUI } from './ui.js';
import { runMission, stageShot } from './shots.js';

const garden = new Garden(window.localStorage);
const wheel = new Wheel(
  document.getElementById('wheel'),
  document.getElementById('lines'),
  (word) => ui.onWord(word),
  () => ui.renderSelection(),
);
const ui = new GardenUI(garden, wheel);

document.addEventListener('keydown', (event) => {
  if (ui.modalOpen) {
    if (event.key === 'Escape') ui.closeModal();
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    wheel.submit();
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    wheel.undo();
  } else if (event.key === 'Escape') {
    wheel.clear();
  } else if (/^[a-z]$/i.test(event.key)) {
    wheel.pickLetter(event.key.toUpperCase());
    event.preventDefault();
  }
});

ui.openStage(garden.save.stage);
ui.say('Drag or click letters to spell a word — then press Enter.');

const params = new URLSearchParams(window.location.search);
if (params.get('mission') === '1') {
  garden.reset();
  ui.openStage(0);
  runMission(ui, garden);
} else if (params.has('shot')) {
  garden.reset();
  stageShot(ui, garden, params.get('shot'));
}

window.__shotReady = true;
window.__petal = { garden, ui, wheel };

// ?measure=1 reports layout overflow into the title, for screenshot QC.
if (params.get('measure') === '1') {
  setTimeout(() => {
    const probe = (selector) => {
      const el = document.querySelector(selector);
      return el ? { scroll: el.scrollHeight, client: el.clientHeight } : null;
    };
    document.title = JSON.stringify({
      body: probe('body'),
      app: probe('.app'),
      puzzle: probe('.puzzle'),
      journey: probe('.journey'),
      portrait: probe('.portrait'),
      stageList: probe('.stage-list'),
      innerHeight: window.innerHeight,
    });
  }, 600);
}
