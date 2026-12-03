// Lumen Lexicon — rules and state: forging, gravity, Resonance chains,
// combo, Fever, the clock, and the four demo states (?demo=howto/play/fever/over).
import { Board, SIZE, key, rowOf, colOf, adjacent, MIN_WORD } from './board.js';
import { mulberry32, seedFromUrl } from './random.js';
import {
  wordPoints, resonancePoints, FEVER_SECONDS, COMBO_WINDOW_MS, MAX_COMBO,
  FEVER_WORDS, TIME_BONUS_SECONDS, formatScore,
} from './scoring.js';
import { Render } from './render.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { paintGarden, startPetals } from './background.js';

const START_SECONDS = 120;
const BEST_KEY = 'lumen-best';

// Demo boards, fixed letter-for-letter so screenshots are reproducible.
// Letters read row by row; [letter, kind] — kind: plain | gold | prism | void.
const DEMO_BOARDS = {
  play: {
    letters: [
      ['R', 'plain'], ['O', 'plain'], ['D', 'plain'], ['N', 'plain'], ['A', 'plain'],
      ['N', 'plain'], ['T', 'plain'], ['R', 'plain'], ['N', 'plain'], ['A', 'plain'],
      ['Q', 'plain'], ['A', 'gold'], ['O', 'plain'], ['E', 'plain'], ['I', 'plain'],
      ['D', 'plain'], ['I', 'plain'], ['P', 'plain'], ['D', 'plain'], ['W', 'plain'],
      ['B', 'plain'], ['A', 'plain'], ['S', 'plain'], ['U', 'plain'], ['A', 'plain'],
    ],
    path: [key(0, 2), key(1, 2), key(2, 2), key(3, 2), key(4, 2)], // DROPS
    score: 0, time: 97, best: 0,
  },
  fever: {
    letters: [
      ['A', 'plain'], ['U', 'plain'], ['I', 'plain'], ['X', 'gold'], ['N', 'plain'],
      ['D', 'plain'], ['O', 'plain'], ['O', 'plain'], ['O', 'plain'], ['G', 'plain'],
      ['E', 'plain'], ['R', 'void'], ['B', 'plain'], ['R', 'plain'], ['I', 'plain'],
      ['E', 'plain'], ['G', 'gold'], ['A', 'plain'], ['P', 'plain'], ['L', 'plain'],
      ['W', 'plain'], ['N', 'plain'], ['E', 'plain'], ['E', 'plain'], ['E', 'plain'],
    ],
    path: [key(3, 3), key(3, 2), key(3, 1), key(3, 0)], // PAGE
    score: 0, time: 119, best: 4820, fever: true,
  },
};

export class Game {
  constructor(doc) {
    this.doc = doc;
    this.render = new Render(doc);
    this.audio = new Audio();
    this.phase = 'howto';
    this.best = 0;
    try { this.best = Number(localStorage.getItem(BEST_KEY)) || 0; } catch { /* ignore */ }
    this.resetStats();
    this.cursorKey = key(2, 2);
    this.selected = [];
    this.timerId = null;

    this.input = new Input(doc.getElementById('board'), {
      onPick: (k) => this.pick(k),
      onRelease: () => this.release(),
      onUndo: () => this.undo(),
      onClear: () => this.clearSelection(),
      onMoveCursor: (dr, dc) => this.moveCursor(dr, dc),
      lastPicked: () => this.selected[this.selected.length - 1],
      isPlaying: () => this.phase === 'play',
    });
    this.input.attachKeyboard(() => this.cursorKey);

    doc.getElementById('playBtn').addEventListener('click', () => this.startGame());
    doc.getElementById('againBtn').addEventListener('click', () => this.startGame());
    doc.getElementById('menuBtn').addEventListener('click', () => this.showHowto());
    const soundBtn = doc.getElementById('soundBtn');
    soundBtn.classList.toggle('off', !this.audio.enabled);
    soundBtn.addEventListener('click', () => {
      soundBtn.classList.toggle('off', !this.audio.toggle());
    });

    const garden = doc.getElementById('garden');
    paintGarden(garden);
    startPetals(garden);
    window.addEventListener('resize', () => paintGarden(garden));

    this.applyDemo();
  }

  resetStats() {
    this.score = 0;
    this.timeLeft = START_SECONDS;
    this.combo = 1;
    this.topCombo = 1;
    this.lastForgeAt = 0;
    this.feverCharge = 0;
    this.feverUntil = 0;
    this.wordsForged = 0;
    this.bestWord = null;
    this.bestCascade = 0;
  }

  feverOn() { return Date.now() < this.feverUntil; }

  showHowto() {
    this.phase = 'howto';
    this.stopTimer();
    this.render.show(['howto'], ['hud', 'wordTray', 'boardWrap', 'over']);
    this.render.toast('', '');
  }

  startGame(seed) {
    this.resetStats();
    this.selected = [];
    this.cursorKey = key(2, 2);
    this.seed = seed ?? seedFromUrl((Date.now() % 100000) + 1);
    this.rng = mulberry32(this.seed);
    this.board = new Board(this.rng);
    this.phase = 'play';
    this.render.show(['hud', 'wordTray', 'boardWrap'], ['howto', 'over']);
    this.render.drawBoard(this.board, [], this.cursorKey, null, false);
    this.render.drawTray('', [], 'Drag across crystals to forge a word — release to score', '');
    this.render.drawHud(this);
    this.render.toast('', '');
    this.startTimer();
  }

  startTimer() {
    this.stopTimer();
    let last = Date.now();
    this.timerId = setInterval(() => {
      const now = Date.now();
      this.timeLeft -= (now - last) / 1000;
      last = now;
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.gameOver(); return; }
      if (!this.feverOn() && this.feverCharge >= 1) this.feverCharge = 1;
      if (this.combo > 1 && now - this.lastForgeAt > COMBO_WINDOW_MS) this.combo = 1;
      this.render.drawHud(this);
    }, 100);
  }

  stopTimer() {
    if (this.timerId !== null) { clearInterval(this.timerId); this.timerId = null; }
  }

  // ---- selection -------------------------------------------------------
  pick(k) {
    if (this.phase !== 'play') return;
    if (this.selected.length === 0) {
      this.selected = [k];
    } else {
      const last = this.selected[this.selected.length - 1];
      if (k === last) return;
      if (this.selected.includes(k)) return;
      if (!adjacent(last, k)) return;
      this.selected.push(k);
    }
    this.cursorKey = k;
    this.audio.pick();
    this.refreshSelection();
  }

  undo() {
    if (this.phase !== 'play') return;
    this.selected.pop();
    this.refreshSelection();
  }

  clearSelection() {
    if (this.phase !== 'play') return;
    this.selected = [];
    this.refreshSelection();
  }

  moveCursor(dr, dc) {
    const r = Math.min(SIZE - 1, Math.max(0, rowOf(this.cursorKey) + dr));
    const c = Math.min(SIZE - 1, Math.max(0, colOf(this.cursorKey) + dc));
    this.cursorKey = key(r, c);
    this.render.drawBoard(this.board, this.selected, this.cursorKey, null, this.feverOn());
  }

  currentWord() {
    if (this.selected.length === 0) return { word: '', kinds: [] };
    const letters = this.board.pathLetters(this.selected);
    const word = Board.wordFor(letters);
    const kinds = this.selected.map((k) => this.board.cells[k].kind);
    return { word, kinds, letters };
  }

  refreshSelection() {
    const { word, kinds, letters } = this.currentWord();
    if (this.selected.length === 0) {
      this.render.drawBoard(this.board, [], this.cursorKey, null, this.feverOn());
      this.render.drawTray('', [], 'Drag across crystals to forge a word — release to score', '');
      return;
    }
    // Show the letters as picked (prism shows as a star until it resolves).
    const shown = this.selected.map((k, i) => {
      const cell = this.board.cells[k];
      return cell.kind === 'prism' ? '✦' : cell.letter;
    }).join('');
    let hint = shown;
    let hintKind = '';
    if (this.selected.length >= MIN_WORD) {
      if (word) {
        const pts = wordPoints(word.split(''), kinds, this.combo, this.feverOn());
        hint = `\u2726 ${word} — ${pts.total} pts — release to forge`;
        hintKind = 'good';
      } else {
        hint = `${shown} — not a word yet`;
        hintKind = 'bad';
      }
    }
    this.render.drawBoard(this.board, this.selected, this.cursorKey, null, this.feverOn());
    this.render.drawTray(shown, kinds, hint, hintKind);
  }

  // ---- forging ---------------------------------------------------------
  release() {
    if (this.phase !== 'play' || this.selected.length === 0) return;
    const path = this.selected.slice();
    this.selected = [];
    if (path.length < MIN_WORD) {
      this.render.drawTray('', [], 'Too short — words need 3+ letters', 'bad');
      this.render.drawBoard(this.board, [], this.cursorKey, null, this.feverOn());
      return;
    }
    const letters = this.board.pathLetters(path);
    const word = Board.wordFor(letters);
    if (!word) {
      this.audio.error();
      this.render.toast('Not in the lexicon — try another path', 'bad');
      this.render.drawTray('', [], 'Not a word — try another path', 'bad');
      this.render.drawBoard(this.board, [], this.cursorKey, null, this.feverOn());
      return;
    }
    this.forge(word, path);
  }

  forge(word, path) {
    const now = Date.now();
    this.combo = now - this.lastForgeAt <= COMBO_WINDOW_MS ? Math.min(MAX_COMBO, this.combo + 1) : 1;
    this.lastForgeAt = now;
    this.topCombo = Math.max(this.topCombo, this.combo);
    const kinds = path.map((k) => this.board.cells[k].kind);
    const { total } = wordPoints(word.split(''), kinds, this.combo, this.feverOn());
    this.score += total;
    this.wordsForged++;
    if (!this.bestWord || total > this.bestWord.points) this.bestWord = { word, points: total };
    if (word.length >= 6) this.timeLeft += TIME_BONUS_SECONDS;
    this.audio.forge();
    this.render.toast(`\u2726 ${word} forged — +${formatScore(total)} pts${word.length >= 6 ? '  ·  +2s' : ''}`, this.feverOn() ? 'big' : '');
    this.render.shard(path[Math.floor(path.length / 2)], `+${total}`, false);

    // Fever fills one word at a time; a full meter burns for 8 seconds.
    if (!this.feverOn()) {
      this.feverCharge = Math.min(1, this.feverCharge + 1 / FEVER_WORDS);
      if (this.feverCharge >= 1) {
        this.feverUntil = Date.now() + FEVER_SECONDS * 1000;
        this.feverCharge = 0;
        this.audio.fever();
        this.render.toast('FEVER! All points \u00D72 for 8 seconds', 'big');
      }
    }

    // Burst the forged tiles (a void bursts its neighbours too), then let
    // the rest fall and new crystals rain in.
    const cleared = new Set([...path, ...this.board.voidBlast(path)]);
    this.render.markCells([...cleared], 'burst', 380);
    const moved = this.board.clearAndFall([...cleared]);
    this.render.drawBoard(this.board, [], this.cursorKey, moved, this.feverOn());
    this.render.drawTray('', [], 'Drag across crystals to forge a word — release to score', '');
    this.render.drawHud(this);
    this.saveBest();
    // Falling letters may complete words on their own: Resonance chains.
    setTimeout(() => this.resonanceCascade(0), 420);
  }

  resonanceCascade(depth) {
    if (this.phase !== 'play' || depth >= 3) return;
    const hits = this.board.straightWords();
    if (hits.length === 0) return;
    let gained = 0;
    let cascade = depth + 1;
    const cleared = new Set();
    const seenPaths = new Set();
    for (const { word, path } of hits) {
      const id = path.join(',');
      if (seenPaths.has(id)) continue;
      seenPaths.add(id);
      const kinds = path.map((k) => this.board.cells[k].kind);
      const pts = resonancePoints(word.split(''), kinds);
      gained += pts;
      this.score += pts;
      for (const k of path) cleared.add(k);
      this.render.markCells(path, 'resonate', 600);
      this.render.shard(path[Math.floor(path.length / 2)], `Resonance ${word} +${pts}`, true);
    }
    this.bestCascade = Math.max(this.bestCascade, cascade);
    this.audio.resonate();
    this.render.toast(`Resonance! Falling letters forged ${hits.length} word${hits.length > 1 ? 's' : ''} — +${formatScore(gained)} pts`, 'big');
    const moved = this.board.clearAndFall([...cleared]);
    this.render.drawBoard(this.board, [], this.cursorKey, moved, this.feverOn());
    this.render.drawHud(this);
    this.saveBest();
    setTimeout(() => this.resonanceCascade(depth + 1), 650);
  }

  saveBest() {
    if (this.score > this.best) {
      this.best = this.score;
      try { localStorage.setItem(BEST_KEY, String(this.best)); } catch { /* ignore */ }
    }
  }

  gameOver() {
    this.phase = 'over';
    this.stopTimer();
    this.saveBest();
    this.doc.getElementById('finalScore').textContent = formatScore(this.score);
    this.doc.getElementById('overWords').textContent = String(this.wordsForged);
    this.doc.getElementById('overBestWord').textContent = this.bestWord ? this.bestWord.word : '—';
    this.doc.getElementById('overCombo').textContent = `\u00D7${this.topCombo}`;
    this.doc.getElementById('overCascade').textContent = String(this.bestCascade);
    const note = this.score >= this.best && this.score > 0
      ? 'A new best — the garden remembers.'
      : this.wordsForged === 0
        ? 'No words this time — the crystals are patient. Try again.'
        : 'The garden rests — but the words remain.';
    this.doc.getElementById('overNote').textContent = note;
    this.render.show(['over'], ['hud', 'wordTray', 'boardWrap']);
    this.render.toast('', '');
  }

  // ---- demo states for screenshots -------------------------------------
  applyDemo() {
    const params = new URLSearchParams(location.search);
    const demo = params.get('demo') || params.get('shot') || 'howto';
    if (demo === 'howto') { this.showHowto(); return; }
    if (demo === 'over') { this.showDemoOver(); return; }
    const preset = DEMO_BOARDS[demo];
    if (!preset) { this.showHowto(); return; }
    this.resetStats();
    this.score = preset.score;
    this.timeLeft = preset.time;
    this.best = preset.best;
    this.rng = mulberry32(424242);
    this.board = new Board(this.rng);
    preset.letters.forEach(([letter, kind], i) => { this.board.cells[i] = { letter, kind }; });
    this.selected = preset.path.slice();
    this.cursorKey = preset.path[preset.path.length - 1];
    if (preset.fever) {
      this.feverUntil = Date.now() + 3600 * 1000; // held open for the shot
      this.feverCharge = 0.92;
    }
    this.phase = 'play';
    this.render.show(['hud', 'wordTray', 'boardWrap'], ['howto', 'over']);
    this.render.drawBoard(this.board, this.selected, this.cursorKey, null, this.feverOn());
    this.refreshSelection();
    this.render.drawHud(this);
    if (preset.fever) this.render.toast('FEVER! All points \u00D72 — forge while it burns', 'big');
  }

  showDemoOver() {
    this.phase = 'over';
    this.score = 4820;
    this.wordsForged = 23;
    this.bestWord = { word: 'STARDUST', points: 214 };
    this.topCombo = 4;
    this.bestCascade = 2;
    this.best = 4820;
    this.doc.getElementById('finalScore').textContent = formatScore(this.score);
    this.doc.getElementById('overWords').textContent = '23';
    this.doc.getElementById('overBestWord').textContent = 'STARDUST';
    this.doc.getElementById('overCombo').textContent = '\u00D74';
    this.doc.getElementById('overCascade').textContent = '2';
    this.doc.getElementById('overNote').textContent = 'A new best — the garden remembers.';
    this.render.show(['over'], ['howto', 'hud', 'wordTray', 'boardWrap']);
  }
}
