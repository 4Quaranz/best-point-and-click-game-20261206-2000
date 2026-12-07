// Staged screenshot scenes for The Last Light of Gull Rock. Each one sets the
// real game state to a moment a player actually reaches — the same flags,
// inventory and dialogue the rules produce — so every screenshot is a true
// render of the game's own code, never a mock-up.
import { clickHotspot, clickInventory } from './world.js';

/** Play the opening moves for real: drawer, oil can, out the door. */
function playOpening(state) {
  clickHotspot(state, 'drawer');
  clickHotspot(state, 'oilcan');
  clickHotspot(state, 'door');
}

/** Play through to the cliff with all three items in the pack. */
function playToCliff(state) {
  playOpening(state);
  clickHotspot(state, 'rocks');
  clickHotspot(state, 'sailor');
}

/**
 * Stage `name` on a fresh state and return the hotspot to hover so its label
 * shows. Names: cover (lamp room, two items, lamp ready), cottage, cliff,
 * win (the lamp lit, panel up).
 */
export function stageShot(name, state) {
  state.screen = 'play';
  if (name === 'cottage') {
    clickHotspot(state, 'drawer');
    clickHotspot(state, 'oilcan');
    state.dialogue = {
      speaker: 'Old Keeper',
      text: '“The lamp drinks oil, the flint wakes it — and the key, boy, the key opens everything.”',
    };
    state.hover = 'portrait';
    return;
  }
  if (name === 'cliff') {
    playToCliff(state);
    state.hover = 'sailor';
    return;
  }
  if (name === 'win') {
    playToCliff(state);
    clickInventory(state, 'key');
    clickHotspot(state, 'lhdoor');
    clickHotspot(state, 'lhdoor');
    clickInventory(state, 'key');
    clickHotspot(state, 'lamp');
    clickInventory(state, 'oil');
    clickHotspot(state, 'lamp');
    state.time = 95;
    clickInventory(state, 'flint');
    clickHotspot(state, 'lamp');
    state.hover = 'lamp';
    return;
  }
  // cover: the lamp room, key and oil in the pack, housing open, lamp ready.
  playToCliff(state);
  clickInventory(state, 'key');
  clickHotspot(state, 'lhdoor');
  clickHotspot(state, 'lhdoor');
  clickInventory(state, 'key');
  clickHotspot(state, 'lamp');
  state.dialogue = {
    speaker: 'Pip',
    text: 'The housing is open and the wick is dry. It needs oil first.',
  };
  state.hover = 'lamp';
}
