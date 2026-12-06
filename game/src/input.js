// Input: mouse and keyboard, mapped from the window onto the 1280x720 field.
// A click on a hotspot walks Mara there and uses it; a click on a satchel
// slot picks an object up in hand; a click on the floor just walks. Hovering
// a hotspot changes the cursor and shows what it is, so the player never
// has to guess what answers back.

import { FIELD } from './config.js';
import { inventorySlots } from './art.js';
import { resumeAudio } from './audio.js';

export function createInput(canvas, world) {
  const ui = {
    mouseX: 0,
    mouseY: 0,
    hovered: null,
    using: null,
  };

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function slotAt(x, y) {
    for (const slot of inventorySlots(world)) {
      if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
    }
    return null;
  }

  function refreshHover(x, y) {
    ui.mouseX = x;
    ui.mouseY = y;
    ui.hovered = world.hotspotAt(x, y);
    ui.using = world.selectedItem
      ? world.inventory().find((item) => item.id === world.selectedItem)?.label ?? null
      : null;
    if (slotAt(x, y)) {
      canvas.style.cursor = 'pointer';
    } else if (ui.hovered) {
      canvas.style.cursor = 'pointer';
    } else {
      canvas.style.cursor = 'default';
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toField(event);
    refreshHover(p.x, p.y);
  });

  canvas.addEventListener('click', (event) => {
    resumeAudio();
    const p = toField(event);
    const slot = slotAt(p.x, p.y);
    if (slot) {
      world.selectedItem = world.selectedItem === slot.id ? null : slot.id;
      refreshHover(p.x, p.y);
      return;
    }
    world.click(p.x, p.y);
    refreshHover(p.x, p.y);
  });

  canvas.addEventListener('mouseleave', () => {
    ui.hovered = null;
    canvas.style.cursor = 'default';
  });

  // Keyboard: arrows walk Mara, Escape puts down what she holds, M mutes.
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      world.selectedItem = null;
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const step = event.key === 'ArrowLeft' ? -70 : 70;
      world.walkTo(world.mara.x + step, null);
    }
  });

  return ui;
}
