// The frame loop: a fixed-step simulation, a canvas that always fills the
// window, and one draw call per frame. Nothing here knows the story; it
// steps the world and asks art to draw it.

import { FIELD, STEP } from './config.js';
import { drawGame } from './art.js';

export function createRenderer(canvas, world, ui) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const scale = Math.min(
      window.innerWidth / FIELD.width,
      window.innerHeight / FIELD.height,
    );
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  }

  let last = 0;
  let accumulator = 0;

  function frame(now) {
    if (last === 0) last = now;
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    accumulator += dt;
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawGame(ctx, world, ui);
    requestAnimationFrame(frame);
  }

  function start() {
    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }

  /** One frame on demand, for a screenshot that must not wait on the loop. */
  function drawOnce() {
    resize();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawGame(ctx, world, ui);
  }

  return { start, drawOnce, resize };
}
