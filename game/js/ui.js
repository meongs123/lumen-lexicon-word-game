// Petal & Words — screen rendering.
//
// One class owns every pixel the player sees: the HUD numbers, the stage
// list, the crossword, the clue list, the portrait panel, and the modals
// (stage complete, gallery, garden complete). It reads from the engine and
// never keeps game truth of its own, apart from the score the current
// stage started with (for the "you earned N points" line).

import { GARDEN, TOTAL_WORDS } from './data.js';
import { gardenComplete, stageOpen } from './engine.js';

function pad2(n) {
  return String(n).padStart(2, '0');
}

export class GardenUI {
  constructor(garden, wheel) {
    this.garden = garden;
    this.wheel = wheel;
    this.stageStartScore = garden.save.score;
    this.modalOpen = false;
    this.el = {};
    for (const id of [
      'backdrop', 'chapterLabel', 'hudScore', 'hudStreak', 'hudStreakLabel', 'hudWords', 'hudStages', 'hudGallery',
      'stageTag', 'stageTitle', 'foundCount', 'progressFill', 'crossword', 'clueList',
      'feedback', 'currentWord', 'stageList', 'portraitPane', 'heroName', 'heroMotto',
      'heroBio', 'modal', 'modalContent',
    ]) {
      this.el[id] = document.getElementById(id);
    }
    document.getElementById('galleryBtn').addEventListener('click', () => this.showGallery());
    document.getElementById('howtoBtn').addEventListener('click', () => this.showHowTo());
    document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
    this.el.modal.addEventListener('click', (e) => {
      if (e.target === this.el.modal) this.closeModal();
    });
    document.getElementById('stageList').addEventListener('click', (e) => {
      const button = e.target.closest('[data-stage]');
      if (button && !button.disabled) {
        this.openStage(Number(button.dataset.stage));
        this.say('Drag or click letters to spell a word — then press Enter.');
      }
    });
    document.getElementById('homeLink').addEventListener('click', (e) => {
      e.preventDefault();
      this.openStage(0);
    });
    document.getElementById('shuffleBtn').addEventListener('click', () => this.wheel.shuffle());
    document.getElementById('hintBtn').addEventListener('click', () => this.onHint());
    document.getElementById('submitBtn').addEventListener('click', () => this.wheel.submit());
    this.el.currentWord.addEventListener('click', () => this.wheel.submit());
  }

  // ---- stage flow -------------------------------------------------------

  openStage(index) {
    if (!this.garden.goToStage(index)) return;
    this.stageStartScore = this.garden.save.score;
    this.wheel.deal(this.garden.stage().letters);
    this.render();
  }

  onWord(word) {
    const result = this.garden.submit(word);
    if (result.status === 'found') {
      const stage = this.garden.stage();
      const found = this.garden.foundWords().length;
      this.render();
      if (found === stage.targets.length) {
        this.say(`Lovely! ${word} found — +${result.points} points.`, 'good');
        setTimeout(() => this.showStageComplete(), 450);
      } else {
        this.say(`Lovely! ${word} found — +${result.points} points.`, 'good');
      }
    } else if (result.status === 'already') {
      this.say(`You already found ${word}.`, 'note');
    } else if (result.status === 'miss') {
      this.say(`Not a garden word — streak reset. Try another.`, 'note');
    }
    this.renderHud();
  }

  onHint() {
    const result = this.garden.useHint();
    if (result.status === 'revealed') {
      this.renderCrossword();
      this.renderHud();
      this.say(`A letter blooms open: ${result.cell.letter} (−15 points).`, 'good');
    } else {
      this.say('Every letter is already open.', 'note');
    }
  }

  // ---- rendering --------------------------------------------------------

  render() {
    const garden = this.garden;
    const stage = garden.stage();
    const n = garden.save.stage;
    this.el.backdrop.style.backgroundImage = `url('${stage.portrait}')`;
    this.el.chapterLabel.textContent = `CHAPTER ${pad2(n + 1)} / ${pad2(GARDEN.length)}`;
    this.el.stageTag.textContent = `CHAPTER ${pad2(n + 1)} · STAGE ${pad2(n + 1)}`;
    this.el.stageTitle.textContent = stage.chapter;
    this.el.portraitPane.style.backgroundImage = `url('${stage.portrait}')`;
    this.el.heroName.textContent = stage.hero;
    this.el.heroMotto.textContent = stage.motto;
    this.el.heroBio.textContent = stage.bio;
    this.renderHud();
    this.renderStageList();
    this.renderCrossword();
    this.renderClues();
    this.renderSelection();
  }

  renderHud() {
    const save = this.garden.save;
    this.el.hudScore.textContent = String(save.score);
    // The streak is the score engine: show the live streak and the bonus
    // the next correct word will earn (10 points per streak step).
    this.el.hudStreak.textContent = `×${save.streak}`;
    this.el.hudStreakLabel.textContent = `STREAK · +${10 * save.streak}`;
    this.el.hudWords.textContent = `${save.wordsFound} / ${TOTAL_WORDS}`;
    this.el.hudStages.textContent = `${save.done.length} / ${GARDEN.length}`;
    this.el.hudGallery.textContent = `${save.done.length} / ${GARDEN.length}`;
    this.el.foundCount.textContent = `${this.garden.foundWords().length} / ${this.garden.stage().targets.length}`;
    const pct = (this.garden.foundWords().length / this.garden.stage().targets.length) * 100;
    this.el.progressFill.style.width = `${pct}%`;
  }

  renderStageList() {
    const save = this.garden.save;
    this.el.stageList.innerHTML = GARDEN.map((stage, i) => {
      const done = save.done.includes(i);
      const open = stageOpen(save, i);
      const mark = done ? '✓' : open ? pad2(i + 1) : '🔒';
      const state = done ? 'DONE' : open ? `STAGE ${i + 1}` : 'LOCKED';
      return `<button class="stage-item ${i === save.stage ? 'active' : ''}" data-stage="${i}" ${open ? '' : 'disabled'}>
        <span class="stage-num">${mark}</span>
        <span><strong>${stage.place}</strong><small>${state} · ${stage.hero}</small></span>
        <span class="stage-arrow">${i === save.stage ? '●' : '›'}</span>
      </button>`;
    }).join('');
  }

  renderCrossword() {
    const grid = this.garden.grid();
    const found = new Set(this.garden.foundWords());
    const hints = new Set(this.garden.hintCells());
    const el = this.el.crossword;
    el.style.setProperty('--cols', grid.width);
    el.style.setProperty('--rows', grid.height);
    // Taller grids get smaller cells so the wheel still fits below.
    el.style.setProperty('--cell', grid.height <= 5 ? '30px' : grid.height === 6 ? '24px' : '22px');
    el.innerHTML = '';
    for (const cell of grid.cells) {
      const visible =
        cell.words.some((w) => found.has(w)) || hints.has(`${cell.x},${cell.y}`);
      const div = document.createElement('div');
      div.className = 'cross-cell' + (visible ? ' revealed' : '');
      div.style.gridColumn = String(cell.x + 1);
      div.style.gridRow = String(cell.y + 1);
      div.textContent = visible ? cell.letter : '';
      el.appendChild(div);
    }
  }

  renderClues() {
    const found = new Set(this.garden.foundWords());
    this.el.clueList.innerHTML = this.garden.stage().targets
      .map((t) => {
        if (found.has(t.word)) {
          return `<li class="clue found"><b>${t.word}</b><span>found ✓</span></li>`;
        }
        return `<li class="clue"><b>${'_'.repeat(t.word.length)}</b><span>${t.clue}</span></li>`;
      })
      .join('');
  }

  renderSelection() {
    const word = this.wheel.word();
    this.el.currentWord.textContent = word || ' ';
  }

  say(message, kind = '') {
    this.el.feedback.textContent = message;
    this.el.feedback.className = `feedback ${kind}`;
  }

  // ---- modals -----------------------------------------------------------

  openModal(html) {
    this.el.modalContent.innerHTML = html;
    this.el.modal.classList.remove('hidden');
    this.modalOpen = true;
  }

  closeModal() {
    this.el.modal.classList.add('hidden');
    this.modalOpen = false;
  }

  showHowTo() {
    this.openModal(`<div class="modal-eyebrow">✿ &nbsp; HOW TO PLAY</div>
      <h2 id="modalTitle">Grow words, meet friends</h2>
      <p class="modal-sub">Each stage gives you <b>6 letters</b> on the wheel and <b>4 hidden words</b>
      in the crossword. Drag across the petals, click them one by one, or just type
      on your keyboard — then press <b>Enter</b> to plant the word.</p>
      <ol class="howto-list">
        <li><b>Spell a word</b> from the wheel's letters. Found words bloom into the crossword.</li>
        <li><b>Read the clues.</b> Every hidden word has a clue and a letter count.</li>
        <li><b>Keep your streak.</b> Correct words in a row earn +10 bonus points each — a miss resets it.</li>
        <li><b>Stuck?</b> Shuffle the petals, or spend 15 points on a Hint to open one letter.</li>
        <li><b>Finish all 4 words</b> to meet the garden friend and unlock them in the Gallery.</li>
        <li><b>Complete all 10 stages</b> — 40 words — to finish the garden.</li>
      </ol>
      <p class="modal-sub"><b>Controls:</b> drag / click petals · type letters · Enter to submit ·
      Backspace to undo · Esc to clear · Shuffle ↻ · Hint ✧</p>
      <div class="modal-actions"><button class="primary" id="howtoClose">Start playing →</button></div>`);
    document.getElementById('howtoClose').addEventListener('click', () => this.closeModal());
  }

  showStageComplete() {
    const n = this.garden.save.stage;
    const stage = GARDEN[n];
    const earned = this.garden.save.score - this.stageStartScore;
    const last = n === GARDEN.length - 1;
    this.openModal(`<div class="modal-eyebrow">✿ &nbsp; STAGE ${n + 1} COMPLETE</div>
      <h2 id="modalTitle">A new friend joins the garden</h2>
      <p class="modal-sub">You found all four words and earned <b>+${earned} points</b>.
      ${stage.hero} is now unlocked in your Gallery!</p>
      <div class="unlock-image" style="background-image:url('${stage.portrait}')"></div>
      <h3 class="unlock-name">${stage.hero} — ${stage.place}</h3>
      <p class="modal-sub">${stage.bio}</p>
      <div class="modal-actions">
        ${last
          ? '<button class="primary" id="seeGallery">See the Gallery ✿</button>'
          : '<button class="primary" id="nextStage">Next stage →</button>'}
        <button class="secondary" id="stayHere">Stay here</button>
      </div>`);
    document.getElementById('stayHere').addEventListener('click', () => this.closeModal());
    if (last) {
      document.getElementById('seeGallery').addEventListener('click', () => this.showGallery());
    } else {
      document.getElementById('nextStage').addEventListener('click', () => {
        this.closeModal();
        this.openStage(n + 1);
        this.say('Drag or click letters to spell a word — then press Enter.');
      });
    }
    if (gardenComplete(this.garden.save)) setTimeout(() => this.showGardenComplete(), 600);
  }

  showGallery() {
    const save = this.garden.save;
    this.openModal(`<div class="modal-eyebrow">❀ &nbsp; YOUR COLLECTION</div>
      <h2 id="modalTitle">Garden Gallery — ${save.done.length} / ${GARDEN.length} friends</h2>
      <p class="modal-sub">Finish each stage to meet its garden friend and unlock their portrait.</p>
      <div class="gallery-grid">${GARDEN.map((stage, i) => {
        const unlocked = save.done.includes(i);
        // Locked cards never load the real portrait — a placeholder keeps
        // the friend hidden until their stage is finished.
        return `<button class="gallery-card ${unlocked ? 'unlocked' : 'locked'}" data-gallery="${i}" ${unlocked ? '' : 'disabled'}>
          <span class="gallery-image ${unlocked ? '' : 'locked-image'}" ${unlocked ? `style="background-image:url('${stage.portrait}')"` : ''}>${unlocked ? '' : '<span class="lock-symbol">🔒</span>'}</span>
          <span class="gallery-info"><strong>${unlocked ? stage.hero : '???'}</strong>
          <small>${unlocked ? stage.place : `Finish stage ${i + 1}`}</small></span>
        </button>`;
      }).join('')}</div>
      <button id="resetProgress" class="reset">Erase progress and start over</button>`);
    this.el.modalContent.querySelectorAll('[data-gallery]').forEach((button) => {
      button.addEventListener('click', () => this.showFriend(Number(button.dataset.gallery)));
    });
    document.getElementById('resetProgress').addEventListener('click', () => {
      if (window.confirm('Erase all progress and unlocked friends?')) {
        this.garden.reset();
        this.closeModal();
        this.openStage(0);
        this.say('A fresh garden. Drag or click letters to spell a word.');
      }
    });
  }

  showFriend(i) {
    const stage = GARDEN[i];
    this.openModal(`<div class="modal-eyebrow">✿ &nbsp; GARDEN FRIEND ${pad2(i + 1)}</div>
      <h2 id="modalTitle">${stage.hero}</h2>
      <div class="unlock-image full" style="background-image:url('${stage.portrait}')"></div>
      <p class="modal-sub"><b>${stage.place}</b> — ${stage.motto}</p>
      <p class="modal-sub">${stage.bio}</p>
      <div class="modal-actions"><button class="secondary" id="backGallery">← Back to Gallery</button></div>`);
    document.getElementById('backGallery').addEventListener('click', () => this.showGallery());
  }

  showGardenComplete() {
    const recap = this.garden.recap();
    const time = `${recap.minutes}:${String(recap.seconds).padStart(2, '0')}`;
    // The win line follows the recap's real numbers — it never claims
    // forty words when fewer were actually found.
    const winLine = (recap.stages === GARDEN.length && recap.words === TOTAL_WORDS)
      ? 'All ten friends met, all forty words found. Thank you for wandering with us.'
      : `${recap.stages} of ten friends met, ${recap.words} of forty words found. Thank you for wandering with us.`;
    this.openModal(`<div class="modal-eyebrow">✿ &nbsp; GARDEN COMPLETE</div>
      <h2 id="modalTitle">The whole garden is in bloom!</h2>
      <p class="modal-sub">${winLine}</p>
      <div class="recap-grid">
        <div class="recap-cell"><b>${recap.score}</b><span>TOTAL SCORE</span></div>
        <div class="recap-cell"><b>${recap.words} / 40</b><span>WORDS FOUND</span></div>
        <div class="recap-cell"><b>${recap.stages} / 10</b><span>STAGES DONE</span></div>
        <div class="recap-cell"><b>${recap.gallery} / 10</b><span>FRIENDS MET</span></div>
        <div class="recap-cell"><b>${time}</b><span>TIME IN GARDEN</span></div>
        <div class="recap-cell"><b>9,730</b><span>MAX SCORE</span></div>
      </div>
      <div class="modal-actions">
        <button class="primary" id="seeGalleryEnd">See the Gallery ✿</button>
        <button class="secondary" id="playAgain">Play again</button>
      </div>`);
    document.getElementById('seeGalleryEnd').addEventListener('click', () => this.showGallery());
    document.getElementById('playAgain').addEventListener('click', () => {
      this.garden.reset();
      this.closeModal();
      this.openStage(0);
      this.say('A fresh garden. Drag or click letters to spell a word.');
    });
  }
}
