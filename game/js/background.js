// The botanical backdrop: soft sage leaves and vines drawn once on a
// canvas behind the game, plus a few petals that drift down forever.
// Everything is procedural — no image files, no network.
import { mulberry32 } from './random.js';

function drawLeaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.45, len * 0.32, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len * 0.92, 0);
  ctx.stroke();
  ctx.restore();
}

function drawVine(ctx, x, height, rng) {
  ctx.strokeStyle = 'rgba(125,155,122,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  let cx = x;
  ctx.moveTo(cx, height);
  const steps = 9;
  for (let i = 1; i <= steps; i++) {
    const y = height - (height * i) / steps;
    cx = x + Math.sin(i * 1.1 + x) * 22;
    ctx.lineTo(cx, y);
  }
  ctx.stroke();
  for (let i = 1; i < steps; i++) {
    const y = height - (height * i) / steps;
    const lx = x + Math.sin(i * 1.1 + x) * 22;
    const side = i % 2 === 0 ? 1 : -1;
    const len = 26 + rng() * 30;
    drawLeaf(ctx, lx, y, len, side * (0.5 + rng() * 0.7) + (side > 0 ? 0.2 : Math.PI - 0.2), `rgba(125,155,122,${0.16 + rng() * 0.14})`);
  }
}

export function paintGarden(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || window.innerWidth;
  const h = canvas.clientHeight || window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  const rng = mulberry32(20261203);
  const vines = [w * 0.1, w * 0.16, w * 0.86, w * 0.93];
  for (const x of vines) drawVine(ctx, x, h * (0.7 + rng() * 0.3), rng);
  // Loose leaves scattered in the margins.
  for (let i = 0; i < 26; i++) {
    const margin = rng() < 0.5 ? rng() * w * 0.2 : w * (0.8 + rng() * 0.2);
    drawLeaf(ctx, margin, rng() * h, 20 + rng() * 34, rng() * Math.PI * 2, `rgba(125,155,122,${0.08 + rng() * 0.1})`);
  }
}

// Drifting petals: a handful of soft ellipses falling slowly, looping.
export function startPetals(canvas) {
  const rng = mulberry32(77);
  const petals = Array.from({ length: 14 }, () => ({
    x: rng() * canvas.clientWidth,
    y: rng() * canvas.clientHeight,
    r: 3 + rng() * 5,
    speed: 0.12 + rng() * 0.25,
    sway: rng() * Math.PI * 2,
    shade: 0.1 + rng() * 0.12,
  }));
  let last = 0;
  function frame(t) {
    if (t - last > 50) {
      last = t;
      // Repaint the static garden, then drift the petals over it.
      paintGarden(canvas);
      const ctx2 = canvas.getContext('2d');
      const w = canvas.clientWidth, h = canvas.clientHeight;
      for (const p of petals) {
        p.y += p.speed;
        p.sway += 0.01;
        p.x += Math.sin(p.sway) * 0.3;
        if (p.y > h + 10) { p.y = -10; p.x = rng() * w; }
        ctx2.fillStyle = `rgba(255,255,255,${p.shade})`;
        ctx2.beginPath();
        ctx2.ellipse(p.x, p.y, p.r, p.r * 0.6, p.sway, 0, Math.PI * 2);
        ctx2.fill();
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
