// Pointer input for The Last Light of Gull Rock: hover highlights a hotspot,
// a click dispatches to the title screen, the win panel, the strip buttons,
// an inventory slot, or a scene hotspot — in that order.
import { VIEW } from './config.js';
import { clickHotspot, clickInventory, hotspotsFor, pressStripButton, stripButtonAt } from './world.js';
import { sfx, toggleMuted } from './audio.js';

/** Canvas pixels to logical 1280x800 stage coordinates. */
export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.width,
    y: ((clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function inventorySlotAt(state, x, y) {
  if (y < 728 || y > 788) return null;
  for (let i = 0; i < 4; i += 1) {
    const sx = 90 + i * 78;
    if (x >= sx && x <= sx + 64) return state.inventory[i] ?? null;
  }
  return null;
}

/** Which hotspot, if any, covers this stage point. */
export function hotspotAt(state, x, y) {
  if (state.screen !== 'play') return null;
  for (const spot of hotspotsFor(state.scene)) {
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spot;
  }
  return null;
}

export function updateHover(canvas, state, clientX, clientY) {
  const { x, y } = toStage(canvas, clientX, clientY);
  const spot = hotspotAt(state, x, y);
  state.hover = spot ? spot.id : null;
  const overSlot = inventorySlotAt(state, x, y) !== null;
  const overButton = stripButtonAt(x, y) !== null;
  canvas.style.cursor = spot || overSlot || overButton || state.screen === 'title' || state.won ? 'pointer' : 'default';
}

/** Handle one click; returns true when the click did something. */
export function handleClick(canvas, state, clientX, clientY) {
  const { x, y } = toStage(canvas, clientX, clientY);

  if (state.screen === 'title') {
    state.screen = 'play';
    state.startedAt = state.time;
    sfx('click');
    return true;
  }

  if (state.won) {
    // The win panel's "Play again" button.
    if (x >= 540 && x <= 740 && y >= 450 && y <= 506) {
      const keep = state.time;
      state.screen = 'play';
      state.won = false;
      state.scene = 'cottage';
      state.inventory = [];
      state.selected = null;
      state.flags = {
        keyTaken: false, oilTaken: false, flintTaken: false, doorUnlocked: false,
        housingOpen: false, lampFilled: false, lampLit: false, sailorMet: false, logRead: false,
      };
      state.dialogue = { speaker: 'Pip', text: 'The lamp is dark and the storm is coming. I have to relight it before the ships come in.' };
      state.clicks = 0;
      state.hintsUsed = 0;
      state.startedAt = keep;
      state.wonAt = 0;
      sfx('click');
      return true;
    }
    return false;
  }

  const button = stripButtonAt(x, y);
  if (button) {
    if (button === 'sound') {
      const muted = toggleMuted();
      state.muted = muted;
      sfx('click');
    } else {
      pressStripButton(state, button);
    }
    return true;
  }

  const slot = inventorySlotAt(state, x, y);
  if (slot) {
    clickInventory(state, slot);
    return true;
  }

  const spot = hotspotAt(state, x, y);
  if (spot) {
    clickHotspot(state, spot.id);
    return true;
  }

  // Clicking empty scene space puts the armed item away.
  if (state.selected) {
    state.selected = null;
    sfx('click');
    return true;
  }
  return false;
}

/** Keyboard: Esc puts an item away, H asks for a hint, M toggles sound. */
export function handleKey(state, key) {
  if (key === 'Escape' && state.selected) {
    state.selected = null;
    sfx('click');
    return true;
  }
  if ((key === 'h' || key === 'H') && state.screen === 'play' && !state.won) {
    pressStripButton(state, 'hint');
    return true;
  }
  if (key === 'm' || key === 'M') {
    state.muted = toggleMuted();
    return true;
  }
  return false;
}
