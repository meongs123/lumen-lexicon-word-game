// Petal & Words — the letter wheel.
//
// Six letter petals arranged in a ring. The player picks letters three
// ways, all through this module:
//   - click petals one by one, then press Submit (or Enter),
//   - drag across petals in one stroke — releasing after a drag submits,
//   - type on the keyboard (handled in main.js, which calls pickLetter).
// Shuffling only reorders the petals; the letters themselves never change.

const RING = 240; // svg / wheel box size in px
const PETAL = 46; // petal button size in px

export class Wheel {
  /**
   * @param {HTMLElement} root - the #wheel element
   * @param {SVGSVGElement} lines - the svg that draws the drag path
   * @param {(word: string) => void} onSubmit - called with the picked word
   * @param {() => void} onChange - called whenever the selection changes
   */
  constructor(root, lines, onSubmit, onChange) {
    this.root = root;
    this.lines = lines;
    this.onSubmit = onSubmit;
    this.onChange = onChange;
    this.order = [];
    this.picked = [];
    this.dragging = false;
    this.dragged = false;
    this.dragStart = null;
    this.bindPointer();
  }

  /** Lay the stage's letters out in a fresh (shuffled or plain) order. */
  deal(letters) {
    this.order = letters.split('').map((letter, id) => ({ letter, id }));
    this.picked = [];
    this.draw();
    this.drawPath();
    this.onChange();
  }

  shuffle() {
    for (let i = this.order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
    }
    this.picked = [];
    this.draw();
    this.drawPath();
    this.onChange();
  }

  /** Pick one petal by its id (click, drag-over, or keyboard). */
  pick(id) {
    if (!this.picked.includes(id)) {
      this.picked.push(id);
      this.draw();
      this.drawPath();
      this.onChange();
    }
  }

  /** Pick the first unpicked petal carrying `letter` (keyboard input). */
  pickLetter(letter) {
    const petal = this.order.find(
      (p) => p.letter === letter && !this.picked.includes(p.id),
    );
    if (petal) this.pick(petal.id);
  }

  undo() {
    this.picked.pop();
    this.draw();
    this.drawPath();
    this.onChange();
  }

  clear() {
    this.picked = [];
    this.draw();
    this.drawPath();
    this.onChange();
  }

  word() {
    return this.picked
      .map((id) => this.order.find((p) => p.id === id)?.letter || '')
      .join('');
  }

  petalAngle(index) {
    return ((-90 + (index * 360) / this.order.length) * Math.PI) / 180;
  }

  petalPoint(index) {
    const radius = 84;
    const angle = this.petalAngle(index);
    return {
      x: RING / 2 + radius * Math.cos(angle),
      y: RING / 2 + radius * Math.sin(angle),
    };
  }

  draw() {
    this.root.innerHTML = '';
    this.order.forEach((petal, index) => {
      const point = this.petalPoint(index);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'petal' + (this.picked.includes(petal.id) ? ' picked' : '');
      button.dataset.id = String(petal.id);
      button.textContent = petal.letter;
      button.setAttribute('aria-label', `Letter ${petal.letter}`);
      button.style.left = `${(point.x / RING) * 100}%`;
      button.style.top = `${(point.y / RING) * 100}%`;
      this.root.appendChild(button);
    });
  }

  drawPath() {
    const points = this.picked.map((id) => {
      const index = this.order.findIndex((p) => p.id === id);
      return this.petalPoint(index);
    });
    this.lines.innerHTML =
      points.length > 1
        ? `<polyline points="${points.map((p) => `${p.x},${p.y}`).join(' ')}" />`
        : '';
  }

  bindPointer() {
    this.root.addEventListener('pointerdown', (event) => {
      const petal = event.target.closest('.petal');
      if (!petal) return;
      event.preventDefault();
      this.dragging = true;
      this.dragged = false;
      this.dragStart = { x: event.clientX, y: event.clientY };
      try {
        this.root.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is a nicety; dragging still works without it.
      }
      this.pick(Number(petal.dataset.id));
    });
    this.root.addEventListener('pointermove', (event) => {
      if (!this.dragging) return;
      if (
        this.dragStart &&
        Math.hypot(event.clientX - this.dragStart.x, event.clientY - this.dragStart.y) > 12
      ) {
        this.dragged = true;
      }
      const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest('.petal');
      if (hit) this.pick(Number(hit.dataset.id));
    });
    const finish = () => {
      if (!this.dragging) return;
      this.dragging = false;
      if (this.dragged) this.submit();
    };
    this.root.addEventListener('pointerup', finish);
    this.root.addEventListener('pointercancel', () => {
      this.dragging = false;
      this.clear();
    });
  }

  submit() {
    const word = this.word();
    this.clear();
    if (word) this.onSubmit(word);
  }
}
