'use strict';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const unit = 1_000;
const columns = 15;
const rows = 12;
const stride = Math.ceil(columns * rows / 8);
const gap = 1.4;
let timer;

const epoch = Date.UTC(2026, 11, 29);
const frameCount = window.clockFrames.length / stride;

function frameIndex(ms) {
  // Start halfway through the sequence to offset MINUTES.
  const elapsed = Math.floor((ms - epoch) / unit) + frameCount / 2;
  return ((elapsed % frameCount) + frameCount) % frameCount;
}

function paint(ms) {
  const step = canvas.width / columns;
  const start = frameIndex(ms) * stride;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'white';
  ctx.beginPath();

  // One bit per position, left to right, starting with the low bit.
  for (let i = 0; i < columns * rows; i++) {
    const byte = window.clockFrames.charCodeAt(start + (i >> 3));
    if (!(byte & (1 << (i & 7)))) continue;
    const row = Math.floor(i / columns);
    const x = (i % columns + 0.5) * step;
    const y = (row + 0.5 + (row >= rows / 2 ? gap : 0)) * step;
    const radius = 0.42 * step;
    ctx.moveTo(x + radius, y);
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
  }
  ctx.fill();
  canvas.setAttribute('aria-label', 'SECONDS ' + new Date(ms).toISOString().slice(11, 19) + ' UTC');
}

function tick() {
  const now = Date.now();
  paint(now);
  timer = setTimeout(tick, unit - now % unit + 1);
}

function resume() {
  clearTimeout(timer);
  if (document.hidden) return;
  const step = Math.ceil(canvas.clientWidth * devicePixelRatio / columns);
  canvas.width = columns * step;
  canvas.height = Math.round((rows + gap) * step);
  tick();
}

document.addEventListener('visibilitychange', resume);
window.addEventListener('resize', resume);
window.addEventListener('pageshow', resume);
window.addEventListener('pagehide', () => clearTimeout(timer));
resume();
