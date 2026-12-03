// Pointer + keyboard input for the board.
// Pointer: press a tile to start, drag across neighbours, release to forge.
// Keyboard: arrows move the cursor, Enter/Space selects (Enter/Space again
// on the last selected tile forges), Backspace undoes, Esc clears.
import { SIZE, key } from './board.js';

export class Input {
  constructor(boardEl, hooks) {
    this.el = boardEl;
    this.hooks = hooks; // { onPick(k), onRelease(), onUndo(), onClear(), onMoveCursor(dr,dc), onConfirm() }
    this.dragging = false;
    this.attach();
  }

  cellFromEvent(e) {
    const rect = this.el.getBoundingClientRect();
    const gap = 8, pad = 12;
    const x = e.clientX - rect.left - pad;
    const y = e.clientY - rect.top - pad;
    const cell = (rect.width - pad * 2 - gap * (SIZE - 1)) / SIZE;
    const col = Math.floor(x / (cell + gap));
    const row = Math.floor(y / (cell + gap));
    if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) return -1;
    return key(row, col);
  }

  attach() {
    this.el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const k = this.cellFromEvent(e);
      if (k < 0) return;
      this.dragging = true;
      this.el.setPointerCapture(e.pointerId);
      this.hooks.onPick(k);
    });
    this.el.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const k = this.cellFromEvent(e);
      if (k >= 0) this.hooks.onPick(k);
    });
    const finish = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      this.hooks.onRelease();
    };
    this.el.addEventListener('pointerup', finish);
    this.el.addEventListener('pointercancel', finish);
    this.el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  attachKeyboard(cursor) {
    document.addEventListener('keydown', (e) => {
      if (this.hooks.isPlaying() !== true) return;
      const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (arrows[e.key]) {
        e.preventDefault();
        this.hooks.onMoveCursor(...arrows[e.key]);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const k = cursor();
        const last = this.hooks.lastPicked();
        if (last === k) this.hooks.onRelease();
        else this.hooks.onPick(k);
        return;
      }
      if (e.key === 'Backspace') { e.preventDefault(); this.hooks.onUndo(); }
      if (e.key === 'Escape') { e.preventDefault(); this.hooks.onClear(); }
    });
  }
}
