// The world of The Last Light of Gull Rock: three painted scenes, their
// clickable hotspots, the inventory, and the little puzzle chain that relights
// the lamp — brass key, lamp oil, flint, in that order.
import { ITEM_ORDER, PIP_SPOT, SCENE_NAMES } from './config.js';
import { sfx } from './audio.js';

export const SCENES = ['cottage', 'cliff', 'lamproom'];

/**
 * A fresh game state. `flags` is the puzzle memory; `dialogue` is the line the
 * dialogue bar shows; `selected` is the inventory item armed for use.
 */
export function newState() {
  return {
    screen: 'title',
    scene: 'cottage',
    inventory: [],
    selected: null,
    flags: {
      keyTaken: false,
      oilTaken: false,
      flintTaken: false,
      doorUnlocked: false,
      housingOpen: false,
      lampFilled: false,
      lampLit: false,
      sailorMet: false,
      logRead: false,
    },
    dialogue: {
      speaker: 'Pip',
      text: 'The lamp is dark and the storm is coming. I have to relight it before the ships come in.',
    },
    hover: null,
    clicks: 0,
    hintsUsed: 0,
    muted: false,
    startedAt: 0,
    wonAt: 0,
    won: false,
    time: 0,
  };
}

export function sceneName(state) {
  return SCENE_NAMES[state.scene];
}

/** The four objective steps, each with whether it is done yet. */
export function objectives(state) {
  const f = state.flags;
  return [
    { label: 'Brass key', done: f.keyTaken },
    { label: 'Lamp oil', done: f.oilTaken },
    { label: 'Flint', done: f.flintTaken },
    { label: 'Light the lamp', done: f.lampLit },
  ];
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
  sfx('pickup');
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** The next hint, from whatever the player still needs to do. */
export function hintFor(state) {
  const f = state.flags;
  if (!f.keyTaken) return 'Something brass must be hiding in the cottage. Old keepers keep keys in drawers.';
  if (!f.oilTaken) return 'The lamp drinks oil. There is a can on the cottage shelf, by the window.';
  if (!f.flintTaken) return 'A spark needs flint. Grey stones on the cliff path strike true.';
  if (!f.doorUnlocked) return 'The lighthouse door wants the brass key. Click the key in your pack, then the door.';
  if (!f.housingOpen) return 'The lamp housing is shut. The brass key opens it too.';
  if (!f.lampFilled) return 'An open lamp still needs oil. Click the oil can in your pack, then the lamp.';
  if (!f.lampLit) return 'Oil is in, the housing is open. One strike of flint on the lamp and she wakes.';
  return 'She burns! Watch her sweep the sea.';
}

/**
 * Every hotspot of a scene: its rectangle on the 1280x800 stage, the label the
 * hover tooltip shows, and what clicking it does (with the armed item, if any).
 * `use` names which inventory item the hotspot accepts, if it takes one.
 */
export function hotspotsFor(scene) {
  if (scene === 'cottage') {
    return [
      {
        id: 'drawer', label: 'Old drawer', use: null,
        rect: { x: 150, y: 428, w: 176, h: 104 },
        act(state) {
          if (!state.flags.keyTaken) {
            state.flags.keyTaken = true;
            giveItem(state, 'key');
            say(state, 'Pip', 'The drawer sticks — then gives. A heavy brass key! This opens the lighthouse door.');
          } else {
            say(state, 'Pip', 'Empty now, except dust and one very old biscuit.');
          }
        },
      },
      {
        id: 'oilcan', label: 'Oil can', use: null,
        rect: { x: 872, y: 296, w: 96, h: 96 },
        act(state) {
          if (!state.flags.oilTaken) {
            state.flags.oilTaken = true;
            giveItem(state, 'oil');
            say(state, 'Pip', 'A full can of lamp oil. Heavy, and it sloshes. The lamp will drink this gladly.');
          } else {
            say(state, 'Pip', 'The shelf holds a chipped mug and a coil of wick. Nothing more to take.');
          }
        },
      },
      {
        id: 'portrait', label: "Keeper's portrait", use: null,
        rect: { x: 576, y: 148, w: 132, h: 164 },
        act(state) {
          sfx('talk');
          say(state, 'Old Keeper', '“The lamp drinks oil, the flint wakes it — and the key, boy, the key opens everything.”');
        },
      },
      {
        id: 'fireplace', label: 'Fireplace', use: null,
        rect: { x: 996, y: 420, w: 150, h: 140 },
        act(state) {
          say(state, 'Pip', 'The fire is banked low. It will keep till morning — the lamp is what needs waking.');
        },
      },
      {
        id: 'door', label: 'Door to the cliff', use: null,
        rect: { x: 1130, y: 252, w: 108, h: 296 },
        act(state) {
          goScene(state, 'cliff');
          say(state, 'Pip', 'Cold wind off the sea. The lighthouse stands at the end of the path.');
        },
      },
    ];
  }
  if (scene === 'cliff') {
    return [
      {
        id: 'rocks', label: 'Rock pile', use: null,
        rect: { x: 210, y: 528, w: 150, h: 84 },
        act(state) {
          if (!state.flags.flintTaken) {
            state.flags.flintTaken = true;
            giveItem(state, 'flint');
            say(state, 'Pip', 'A sharp grey flint, cold as the sea. One good strike and it throws sparks.');
          } else {
            say(state, 'Pip', 'Just wet stones now. The gulls have claimed the rest.');
          }
        },
      },
      {
        id: 'sailor', label: 'Old sailor Bram', use: null,
        rect: { x: 648, y: 316, w: 128, h: 224 },
        act(state) {
          sfx('talk');
          state.flags.sailorMet = true;
          if (state.flags.lampLit) {
            say(state, 'Bram', '“There she burns! The ships will see her ten miles out. Well done, Pip.”');
          } else if (state.flags.flintTaken && state.flags.oilTaken && state.flags.keyTaken) {
            say(state, 'Bram', '“Key, oil and flint — you have the whole of it. Go on, light her up!”');
          } else {
            say(state, 'Bram', '“Storm’s coming, lad. Key in the cottage, oil on the shelf, flint in the rocks. Hurry now.”');
          }
        },
      },
      {
        id: 'lhdoor', label: 'Lighthouse door', use: 'key',
        rect: { x: 1024, y: 214, w: 132, h: 300 },
        act(state, used) {
          if (used === 'key' && !state.flags.doorUnlocked) {
            state.flags.doorUnlocked = true;
            state.selected = null;
            sfx('unlock');
            say(state, 'Pip', 'The brass key turns with a deep clunk. The lighthouse door swings open!');
          } else if (!state.flags.doorUnlocked) {
            sfx('denied');
            say(state, 'Pip', 'Locked tight. The brass key must be somewhere in the cottage.');
          } else {
            goScene(state, 'lamproom');
            say(state, 'Pip', 'Up the winding stair, round and round, to the lamp room.');
          }
        },
      },
      {
        id: 'gull', label: 'A grey gull', use: null,
        rect: { x: 408, y: 168, w: 96, h: 64 },
        act(state) {
          say(state, 'Pip', 'The gull eyes me, unimpressed. It has seen a hundred keepers panic.');
        },
      },
      {
        id: 'back', label: 'Back to the cottage', use: null,
        rect: { x: 28, y: 548, w: 96, h: 96 },
        act(state) {
          goScene(state, 'cottage');
          say(state, 'Pip', 'Back inside, out of the wind. The cottage smells of woodsmoke and oil.');
        },
      },
    ];
  }
  // lamproom
  return [
    {
      id: 'lamp', label: 'The great lamp', use: null,
      rect: { x: 516, y: 148, w: 248, h: 316 },
      act(state, used) {
        const f = state.flags;
        if (f.lampLit) {
          say(state, 'Pip', 'She burns bright and steady, sweeping the sea. Gull Rock is awake again.');
          return;
        }
        if (used === 'key' && !f.housingOpen) {
          f.housingOpen = true;
          state.selected = null;
          sfx('unlock');
          say(state, 'Pip', 'The housing swings open on its hinges. The wick sits dry inside, waiting.');
          return;
        }
        if (used === 'oil' && f.housingOpen && !f.lampFilled) {
          f.lampFilled = true;
          state.selected = null;
          sfx('pickup');
          say(state, 'Pip', 'Oil glugs into the reservoir. The wick darkens as it drinks.');
          return;
        }
        if (used === 'flint' && f.lampFilled) {
          f.lampLit = true;
          state.selected = null;
          state.won = true;
          state.wonAt = state.time;
          sfx('light');
          sfx('win');
          say(state, 'Pip', 'SPARK — the wick catches! Light floods the lamp room, and the beam sweeps out to sea!');
          return;
        }
        if (used) {
          sfx('denied');
          say(state, 'Pip', 'That is not what the lamp needs right now.');
          return;
        }
        if (!f.housingOpen) {
          say(state, 'Pip', 'The great lamp sits dark behind shut brass housing. The key should open it.');
        } else if (!f.lampFilled) {
          say(state, 'Pip', 'The housing is open and the wick is dry. It needs oil first.');
        } else {
          say(state, 'Pip', 'Oil is in and the wick is wet. One strike of flint and she wakes.');
        }
      },
    },
    {
      id: 'window', label: 'Storm window', use: null,
      rect: { x: 88, y: 138, w: 176, h: 190 },
      act(state) {
        say(state, 'Pip', 'The sea is rising and the sky is iron-grey. Ships out there will be looking for our light.');
      },
    },
    {
      id: 'logbook', label: "Keeper's logbook", use: null,
      rect: { x: 1004, y: 478, w: 128, h: 92 },
      act(state) {
        state.flags.logRead = true;
        sfx('talk');
        say(state, 'Old Keeper', '“Day 412: the lamp went dark at dusk. If you read this, boy — key, oil, flint. In that order.”');
      },
    },
    {
      id: 'stairs', label: 'Stairs down', use: null,
      rect: { x: 28, y: 548, w: 96, h: 96 },
      act(state) {
        goScene(state, 'cliff');
        say(state, 'Pip', 'Down the winding stair, back to the wind and the gulls.');
      },
    },
  ];
}

export function goScene(state, scene) {
  state.scene = scene;
  state.hover = null;
  state.selected = null;
  sfx('click');
}

export function pipSpot(state) {
  return PIP_SPOT[state.scene];
}

/** Click a hotspot: armed item goes to it first, else its plain action. */
export function clickHotspot(state, id) {
  const spot = hotspotsFor(state.scene).find((h) => h.id === id);
  if (!spot) return false;
  state.clicks += 1;
  const used = state.selected;
  if (used && spot.use && spot.use !== used) {
    sfx('denied');
    say(state, 'Pip', 'That does not belong here.');
    state.selected = null;
    return true;
  }
  spot.act(state, used);
  return true;
}

/** Click an inventory slot: arm the item (or put it away). */
export function clickInventory(state, id) {
  if (!hasItem(state, id)) return false;
  state.clicks += 1;
  state.selected = state.selected === id ? null : id;
  sfx('click');
  if (state.selected) {
    const item = ITEM_ORDER.includes(id) ? id : null;
    if (item) say(state, 'Pip', `Holding the ${item === 'key' ? 'brass key' : item === 'oil' ? 'oil can' : 'flint'} — now click where it belongs.`);
  }
  return true;
}

/** The strip buttons: hint, sound, restart. */
export function stripButtonAt(x, y) {
  if (y < 724 || y > 792) return null;
  if (x >= 1010 && x <= 1104) return 'hint';
  if (x >= 1112 && x <= 1206) return 'sound';
  if (x >= 1214 && x <= 1256) return 'restart';
  return null;
}

export function pressStripButton(state, which) {
  state.clicks += 1;
  if (which === 'hint') {
    state.hintsUsed += 1;
    sfx('talk');
    say(state, 'Hint', hintFor(state));
  } else if (which === 'sound') {
    return 'sound';
  } else if (which === 'restart') {
    const keep = state.time;
    const fresh = newState();
    fresh.screen = 'play';
    fresh.time = keep;
    Object.assign(state, fresh);
    say(state, 'Pip', 'A fresh start. The lamp is dark and the storm is coming.');
  }
  return which;
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
