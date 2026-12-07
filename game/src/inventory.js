// The inventory: what Sari carries, which item is in her hand, and the strip at the
// bottom of the screen that shows them as drawn icons. Items are used by clicking one
// in the strip, then clicking a hotspot.
import { ITEMS, SCENES } from './story.js';

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at !== -1) state.inventory.splice(at, 1);
  if (state.selected === id) state.selected = null;
}

/** The strip's slot rectangles, in stage coordinates, for hit-testing and drawing. */
export function inventorySlots(state) {
  const slots = [];
  const startX = 470;
  for (let i = 0; i < 6; i += 1) {
    slots.push({
      x: startX + i * 86,
      y: 716,
      w: 74,
      h: 68,
      item: state.inventory[i] ?? null,
    });
  }
  return slots;
}

/** The verb buttons at the strip's left, for hit-testing and drawing. */
export function verbButtons() {
  return [
    { verb: 'look', x: 24, y: 716, w: 86, h: 68 },
    { verb: 'use', x: 118, y: 716, w: 86, h: 68 },
    { verb: 'talk', x: 212, y: 716, w: 86, h: 68 },
  ];
}

/** Which inventory slot (if any) sits under stage point (x, y). */
export function slotAt(state, x, y) {
  for (const slot of inventorySlots(state)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
  }
  return null;
}

/** Which verb button (if any) sits under stage point (x, y). */
export function verbButtonAt(x, y) {
  for (const button of verbButtons()) {
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) return button;
  }
  return null;
}

/** Which hotspot of the current scene sits under stage point (x, y). */
export function hotspotAt(state, x, y) {
  const scene = SCENES[state.scene];
  for (const hotspot of scene.hotspots) {
    const dx = x - hotspot.x;
    const dy = y - hotspot.y;
    if (dx * dx + dy * dy <= hotspot.r * hotspot.r) return hotspot;
  }
  return null;
}

export function itemName(id) {
  return ITEMS[id]?.name ?? id;
}

export function itemBlurb(id) {
  return ITEMS[id]?.blurb ?? '';
}
