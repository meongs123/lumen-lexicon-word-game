// DOM rendering: the board, the word tray, the HUD and floating shards.
// The game logic never touches the DOM directly — it calls these helpers.
import { SIZE, key, rowOf, colOf } from './board.js';
import { letterValue } from './letters.js';
import { formatScore, formatTime } from './scoring.js';

const KIND_MARK = { gold: '\u2605', prism: '\u2726', void: '\u2715', plain: '' };

export class Render {
  constructor(doc) {
    this.doc = doc;
    this.boardEl = doc.getElementById('board');
    this.tiles = [];
    for (let i = 0; i < SIZE * SIZE; i++) {
      const tile = doc.createElement('div');
      tile.className = 'tile';
      tile.setAttribute('role', 'gridcell');
      tile.dataset.key = String(i);
      this.boardEl.appendChild(tile);
      this.tiles.push(tile);
    }
  }

  drawBoard(board, selected, cursorKey, moved, feverOn) {
    for (let i = 0; i < this.tiles.length; i++) {
      const tile = this.tiles[i];
      const cell = board.cells[i];
      const letter = cell.kind === 'prism' ? '\u2726' : cell.letter;
      tile.textContent = '';
      const span = this.doc.createElement('span');
      span.textContent = letter;
      tile.appendChild(span);
      const mark = KIND_MARK[cell.kind];
      if (mark) {
        const m = this.doc.createElement('span');
        m.className = 'mark';
        m.textContent = mark;
        tile.appendChild(m);
      }
      if (cell.kind !== 'prism') {
        const v = this.doc.createElement('span');
        v.className = 'val';
        v.textContent = String(letterValue(cell.letter));
        tile.appendChild(v);
      }
      tile.className = 'tile' + (cell.kind !== 'plain' ? ` ${cell.kind}` : '');
      if (selected.includes(i)) tile.classList.add('selected');
      if (cursorKey === i) tile.classList.add('cursor');
      if (feverOn) tile.classList.add('fever-tile');
      if (moved && moved.has(i)) {
        tile.classList.add('drop-in');
        tile.addEventListener('animationend', () => tile.classList.remove('drop-in'), { once: true });
      }
    }
    const wrap = this.doc.getElementById('boardWrap');
    wrap.classList.toggle('fever-on', feverOn);
  }

  drawTray(word, kinds, hint, hintKind) {
    const tray = this.doc.getElementById('wordTiles');
    tray.textContent = '';
    for (let i = 0; i < word.length; i++) {
      const t = this.doc.createElement('span');
      t.className = 'mini-tile' + (kinds[i] !== 'plain' ? ` ${kinds[i]}` : '');
      t.textContent = word[i];
      tray.appendChild(t);
    }
    const hintEl = this.doc.getElementById('wordHint');
    hintEl.textContent = hint;
    hintEl.className = hintKind ? hintKind : '';
  }

  drawHud(state) {
    this.doc.getElementById('scoreVal').textContent = formatScore(state.score);
    const timeEl = this.doc.getElementById('timeVal');
    timeEl.textContent = formatTime(state.timeLeft);
    timeEl.classList.toggle('low', state.timeLeft <= 10 && state.phase === 'play');
    this.doc.getElementById('bestVal').textContent = formatScore(state.best);
    this.doc.getElementById('comboLabel').textContent = `Combo \u00D7${state.combo}`;
    this.doc.getElementById('comboFill').style.width = `${((state.combo - 1) / 4) * 100}%`;
    this.doc.getElementById('comboFill').classList.toggle('hot', state.combo >= 3);
    this.doc.getElementById('feverFill').style.width = `${state.feverCharge * 100}%`;
  }

  toast(message, kind) {
    const el = this.doc.getElementById('toast');
    el.textContent = message;
    el.className = kind ? kind : '';
  }

  // A floating "+34" shard over a board cell.
  shard(cellKey, text, green) {
    const layer = this.doc.getElementById('burstLayer');
    const tile = this.tiles[cellKey];
    if (!tile || !layer) return;
    const s = this.doc.createElement('span');
    s.className = 'shard' + (green ? ' green' : '');
    s.textContent = text;
    const wrapRect = layer.getBoundingClientRect();
    const r = tile.getBoundingClientRect();
    s.style.left = `${r.left - wrapRect.left + r.width / 2}px`;
    s.style.top = `${r.top - wrapRect.top + r.height / 2}px`;
    layer.appendChild(s);
    s.addEventListener('animationend', () => s.remove(), { once: true });
  }

  markCells(cellKeys, className, ms) {
    for (const k of cellKeys) {
      const tile = this.tiles[k];
      if (!tile) continue;
      tile.classList.add(className);
      setTimeout(() => tile.classList.remove(className), ms);
    }
  }

  show(idsToShow, idsToHide) {
    for (const id of idsToShow) this.doc.getElementById(id).hidden = false;
    for (const id of idsToHide) this.doc.getElementById(id).hidden = true;
  }
}
