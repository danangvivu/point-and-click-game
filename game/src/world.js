// The world: two scenes, the keeper, her satchel, and the lamp's puzzle.
// Every hotspot is data (a rect, a label, where Mara stands to use it, and
// what happens when she gets there), so the story is a table, not a tangle
// of conditionals in the renderer. Nothing here draws anything.

import { FIELD, LAMP, MARA } from './config.js';
import {
  INTRO_LINE,
  LINES,
  tomLine,
} from './dialogue.js';
import {
  playClick,
  playCrank,
  playHorn,
  playLampCatch,
  playMatch,
  playPickup,
  playThud,
} from './audio.js';

/** A tiny deterministic RNG, so a screenshot seed always plays the same. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A hotspot the player can click: rect, label, where Mara stands, action. */
function hotspot(id, x, y, w, h, label, standX, action) {
  return { id, x, y, w, h, label, standX, action };
}

export function createWorld(seed = 1) {
  const rng = mulberry32(seed);
  // Rain drops are the only decoration that moves on its own; they are seeded
  // so a screenshot of the same seed shows the same rain.
  const rain = [];
  for (let i = 0; i < 90; i += 1) {
    rain.push({ x: rng() * FIELD.width, y: rng() * FIELD.height, speed: 420 + rng() * 260 });
  }

  const world = {
    scene: 'lamp',
    time: 0,
    rng,
    rain,
    // Mara's walk: she moves toward targetX, then the pending action runs.
    mara: { x: MARA.startX, targetX: MARA.startX, walking: false, facing: 1, bob: 0 },
    pendingAction: null,
    // The lamp's puzzle state, in story order: oil, then wick, then match.
    hasOil: false,
    hasMatches: false,
    lampOiled: false,
    wickRaised: false,
    lampLit: false,
    lightTimer: 0,
    won: false,
    winTimer: 0,
    tomTalks: 0,
    drawerOpened: false,
    // What the dialogue bar is saying, and the inventory item in hand.
    line: INTRO_LINE,
    selectedItem: null,
    // A short-lived glow where the match was struck, for the win beat.
    matchFlash: 0,
  };

  // ---- actions: what happens when Mara arrives at a hotspot ----

  function say(text) {
    world.line = text;
  }

  function takeOil() {
    if (world.hasOil) {
      say(LINES.oilAlready);
      playThud();
      return;
    }
    world.hasOil = true;
    say(LINES.oilTaken);
    playPickup();
  }

  function useLamp() {
    if (world.lampLit) {
      say(LINES.lampLit);
      return;
    }
    if (world.selectedItem === 'oil') {
      if (world.lampOiled) {
        say(LINES.lampOiled);
        playThud();
      } else {
        world.lampOiled = true;
        world.selectedItem = null;
        say(LINES.lampOiled);
        playPickup();
      }
      return;
    }
    if (world.selectedItem === 'matches') {
      if (!world.lampOiled) {
        say(LINES.matchesOnDryLamp);
        playThud();
      } else if (!world.wickRaised) {
        say(LINES.matchesOnOiledLamp);
        playThud();
      } else {
        world.selectedItem = null;
        world.lampLit = true;
        world.lightTimer = LAMP.lightDelay;
        world.matchFlash = 1;
        say(LINES.lampLit);
        playMatch();
        playLampCatch();
      }
      return;
    }
    if (!world.lampOiled) say(LINES.lampDry);
    else if (!world.wickRaised) say(LINES.lampOiled);
    else say(LINES.lampOiledWickUp);
    playClick();
  }

  function useCrank() {
    if (world.lampLit) {
      say(LINES.lampLit);
      return;
    }
    if (world.selectedItem === 'oil') {
      say(LINES.oilOnCrank);
      playThud();
      return;
    }
    if (world.selectedItem === 'matches') {
      say(LINES.matchesOnCrank);
      playThud();
      return;
    }
    if (world.wickRaised) {
      say(LINES.crankAlready);
      playThud();
      return;
    }
    if (!world.lampOiled) {
      say(LINES.crankBeforeOil);
      playThud();
      return;
    }
    world.wickRaised = true;
    say(LINES.crankRaised);
    playCrank();
  }

  function useWindow() {
    if (world.lampLit) say(LINES.windowAfter);
    else say(LINES.windowNear);
    playClick();
  }

  function useDrawer() {
    if (world.selectedItem) {
      say(LINES.useNothing);
      playThud();
      return;
    }
    if (world.drawerOpened) {
      say(LINES.drawerEmpty);
      playThud();
      return;
    }
    world.drawerOpened = true;
    world.hasMatches = true;
    say(LINES.drawerFirst);
    playPickup();
  }

  function talkToTom() {
    if (world.selectedItem) {
      say(LINES.useNothing);
      playThud();
      return;
    }
    say(tomLine(world));
    world.tomTalks += 1;
    playClick();
  }

  function useFireplace() {
    say(LINES.fireplace);
    playClick();
  }

  function useRug() {
    say(LINES.rug);
    playClick();
  }

  function goDown() {
    world.scene = 'cottage';
    world.mara.x = 200;
    world.mara.targetX = 200;
    world.selectedItem = null;
    say(LINES.stairsDown);
    playClick();
  }

  function goUp() {
    world.scene = 'lamp';
    world.mara.x = 180;
    world.mara.targetX = 180;
    world.selectedItem = null;
    say(LINES.stairsUp);
    playClick();
  }

  // ---- hotspots, per scene ----

  const lampHotspots = [
    hotspot('lamp', 512, 168, 256, 268, 'The great lamp', 720, useLamp),
    hotspot('oil', 128, 316, 104, 104, 'Oil can', 180, takeOil),
    hotspot('crank', 836, 430, 120, 120, 'Crank wheel', 896, useCrank),
    hotspot('window', 984, 108, 188, 168, 'Window — the sea', 1078, useWindow),
    hotspot('stairs', 28, 372, 116, 228, 'Down to the cottage', 86, goDown),
  ];

  const cottageHotspots = [
    hotspot('tom', 796, 348, 196, 252, 'Old Tom', 890, talkToTom),
    hotspot('drawer', 1016, 372, 168, 228, 'Drawer', 1100, useDrawer),
    hotspot('fireplace', 210, 220, 150, 260, 'Fireplace', 280, useFireplace),
    hotspot('rug', 470, 560, 220, 40, 'The old rug', 580, useRug),
    hotspot('stairs', 28, 372, 116, 228, 'Up to the lamp room', 86, goUp),
  ];

  world.hotspots = () => (world.scene === 'lamp' ? lampHotspots : cottageHotspots);

  /** The hotspot under a point, or null. */
  world.hotspotAt = (x, y) => {
    for (const h of world.hotspots()) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  };

  /** Walk Mara to a floor position, then run an action when she arrives. */
  world.walkTo = (x, action = null) => {
    world.mara.targetX = Math.max(40, Math.min(FIELD.width - 40, x));
    world.pendingAction = action;
  };

  /** Click handling: a hotspot walks Mara to it; bare floor walks her there. */
  world.click = (x, y) => {
    if (world.won) {
      world.reset();
      return;
    }
    const h = world.hotspotAt(x, y);
    if (h) {
      world.walkTo(h.standX, h.action);
    } else if (y > FIELD.groundY - 130) {
      world.walkTo(x, null);
      world.selectedItem = null;
    } else {
      world.selectedItem = null;
    }
  };

  /** The inventory strip: two slots, oil can and matches, when held. */
  world.inventory = () => {
    const items = [];
    if (world.hasOil) items.push({ id: 'oil', label: 'Oil can' });
    if (world.hasMatches) items.push({ id: 'matches', label: 'Matches' });
    return items;
  };

  /** Back to the opening, in place: the hotspot closures keep pointing here. */
  world.reset = () => {
    world.scene = 'lamp';
    world.time = 0;
    world.mara.x = MARA.startX;
    world.mara.targetX = MARA.startX;
    world.mara.walking = false;
    world.mara.facing = 1;
    world.mara.bob = 0;
    world.pendingAction = null;
    world.hasOil = false;
    world.hasMatches = false;
    world.lampOiled = false;
    world.wickRaised = false;
    world.lampLit = false;
    world.lightTimer = 0;
    world.won = false;
    world.winTimer = 0;
    world.tomTalks = 0;
    world.drawerOpened = false;
    world.line = INTRO_LINE;
    world.selectedItem = null;
    world.matchFlash = 0;
  };

  /** Advance the walk, the rain, and the lamp-lighting beat. */
  world.step = (dt) => {
    world.time += dt;
    for (const drop of world.rain) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.18 * dt;
      if (drop.y > FIELD.height) {
        drop.y = -12;
        drop.x = world.rng() * (FIELD.width + 80);
      }
    }
    const mara = world.mara;
    const dx = mara.targetX - mara.x;
    if (Math.abs(dx) > 4) {
      mara.walking = true;
      mara.facing = dx > 0 ? 1 : -1;
      mara.x += Math.sign(dx) * Math.min(Math.abs(dx), MARA.walkSpeed * dt);
      mara.bob += dt * 10;
    } else {
      // Arrived — or already standing there, as when the player clicks the
      // thing at Mara's feet: the pending action runs either way.
      mara.x = mara.targetX;
      mara.walking = false;
      mara.bob = 0;
      const action = world.pendingAction;
      world.pendingAction = null;
      if (action) action();
    }
    if (world.matchFlash > 0) world.matchFlash = Math.max(0, world.matchFlash - dt * 1.4);
    if (world.lampLit && !world.won) {
      world.lightTimer -= dt;
      if (world.lightTimer <= 0) {
        world.won = true;
        world.winTimer = 0;
        playHorn();
      }
    }
    if (world.won) world.winTimer += dt;
  };

  return world;
}
