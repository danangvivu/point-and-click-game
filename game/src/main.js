// Boot: build the world, wire input and the frame loop, and stage a
// screenshot scene when the page is opened with ?shot=<name>. The game
// exposes itself as window.__game so an automated playtest can drive it
// and read its state back; nothing in the game depends on that handle.

import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;

const world = createWorld(seed);
const ui = createInput(canvas, world);
const renderer = createRenderer(canvas, world, ui);

if (shot) {
  stageShot(shot, world);
  renderer.drawOnce();
}

window.__game = { world, ui, stageShot };

renderer.start();

// The status line, for screen readers: it names the scene and the last line.
const status = document.getElementById('status');
if (status) {
  setInterval(() => {
    status.textContent = `Gull Rock lighthouse, ${world.scene === 'lamp' ? 'lamp room' : 'cottage'}. ${world.line}`;
  }, 1000);
}
