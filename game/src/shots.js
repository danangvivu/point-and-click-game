// The screenshot scenes behind ?shot=start|puzzle|cottage|win. Each one plays
// the real rules forward from a fresh world, calling the same actions a
// player would (walk, take, pour, crank, strike), so the frame is what a
// real game really looks like — and the same seed always gives the same frame.

import { FIELD, STEP } from './config.js';
import { LINES } from './dialogue.js';

/** Run the world forward until Mara stops walking and the pending action ran. */
function settle(world, seconds = 8) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    world.step(STEP);
    if (!world.mara.walking && world.pendingAction === null) break;
  }
}

/** Walk to a hotspot and let its action run, as a click would. */
function visit(world, id) {
  const h = world.hotspots().find((item) => item.id === id);
  if (!h) return;
  world.walkTo(h.standX, h.action);
  settle(world);
}

/**
 * Set `world` to the named scene (start, puzzle, cottage or win; any other
 * name is start) and return the dialogue line the frame should carry.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'cottage') {
    // Mid-game in the cottage: the oil can already taken, Tom mid-story.
    visit(world, 'oil');
    visit(world, 'stairs');
    visit(world, 'tom');
    world.mara.x = 700;
    world.mara.targetX = 700;
    return;
  }
  if (name === 'puzzle' || name === 'win') {
    // The game's fullest frame, played the honest way: oil from the shelf,
    // matches from the cottage drawer, back up, oil poured, wick raised.
    visit(world, 'oil');
    visit(world, 'stairs');
    visit(world, 'drawer');
    visit(world, 'stairs');
    world.selectedItem = 'oil';
    visit(world, 'lamp');
    visit(world, 'crank');
    if (name === 'win') {
      world.selectedItem = 'matches';
      visit(world, 'lamp');
      // Let the lamp catch and the win panel fade in.
      for (let i = 0; i < 3 / STEP; i += 1) world.step(STEP);
      return;
    }
    world.selectedItem = 'matches';
    world.line = LINES.lampOiledWickUp;
    world.mara.x = 640;
    world.mara.targetX = 640;
    return;
  }
  // start: the opening frame, Mara at the door, the lamp dark.
  world.mara.x = 180;
  world.mara.targetX = 180;
  for (let i = 0; i < 1.5 / STEP; i += 1) world.step(STEP);
}

export { FIELD };
