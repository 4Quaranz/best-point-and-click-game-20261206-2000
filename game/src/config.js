// Shared constants for The Last Light of Gull Rock: the fixed logical stage,
// the dialogue bar and inventory strip geometry, and the three quest items.
export const VIEW = { width: 1280, height: 800 };

// Scene area is y 0..640; dialogue bar 640..716; inventory strip 716..800.
export const DIALOGUE = { x: 24, y: 648, width: 1232, height: 60 };
export const STRIP = { x: 0, y: 716, width: 1280, height: 84 };
export const OBJECTIVE = { x: 24, y: 20, width: 560, height: 34 };

export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Heavy, warm brass. It turns the lighthouse door and the lamp housing.',
  },
  oil: {
    id: 'oil',
    name: 'Lamp Oil',
    blurb: 'A full can of lamp oil, sloshing gently. The lamp drinks this.',
  },
  flint: {
    id: 'flint',
    name: 'Flint',
    blurb: 'A sharp grey flint, cold as the sea. One good strike wakes a spark.',
  },
};

export const ITEM_ORDER = ['key', 'oil', 'flint'];

// Where Pip, the apprentice keeper, stands in each scene.
export const PIP_SPOT = {
  cottage: { x: 660, y: 520 },
  cliff: { x: 520, y: 500 },
  lamproom: { x: 400, y: 520 },
};

export const SCENE_NAMES = {
  cottage: "The Keeper's Cottage",
  cliff: 'The Cliff Path',
  lamproom: 'The Lamp Room',
};
