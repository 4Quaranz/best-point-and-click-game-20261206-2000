// Boot and game loop for The Last Light of Gull Rock, plus the ?shot=
// screenshot staging and the ?selftest=1 harness, which plays the whole game
// through the same click handlers a player uses and reports the result.
import { VIEW } from './config.js';
import { handleClick, handleKey, updateHover } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { clickHotspot, clickInventory, hasItem, newState } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const state = newState();

let startTime = performance.now();
let lastFrame = startTime;

function frame(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.1);
  lastFrame = now;
  state.time += dt;
  draw(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointermove', (event) => {
  updateHover(canvas, state, event.clientX, event.clientY);
});
canvas.addEventListener('click', (event) => {
  if (handleClick(canvas, state, event.clientX, event.clientY)) {
    status.textContent = state.dialogue.text;
  }
});
window.addEventListener('keydown', (event) => {
  handleKey(state, event.key);
});

// A staged screenshot scene (?shot=cover|cottage|cliff|win) plays the real
// rules forward and holds the frame; any other value is the title screen.
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  state.time = 12;
} else if (params.get('selftest') === '1') {
  runSelftest();
}

requestAnimationFrame(frame);

/** Play the whole game through the real handlers and check every rule. */
function runSelftest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: Boolean(ok) });

  const fresh = newState();
  fresh.screen = 'play';
  check('starts in the cottage with an empty pack', fresh.scene === 'cottage' && fresh.inventory.length === 0);

  // Locked door first: it must refuse without the key.
  clickHotspot(fresh, 'door');
  clickHotspot(fresh, 'lhdoor');
  check('lighthouse door stays locked without the key', fresh.flags.doorUnlocked === false && fresh.scene === 'cliff');

  // The cottage gives key and oil.
  clickHotspot(fresh, 'back');
  clickHotspot(fresh, 'drawer');
  check('drawer gives the brass key', hasItem(fresh, 'key') && fresh.flags.keyTaken);
  clickHotspot(fresh, 'oilcan');
  check('shelf gives the lamp oil', hasItem(fresh, 'oil') && fresh.flags.oilTaken);
  clickHotspot(fresh, 'portrait');
  check('portrait speaks a hint line', fresh.dialogue.speaker === 'Old Keeper');

  // The cliff gives flint and the sailor talks.
  clickHotspot(fresh, 'door');
  clickHotspot(fresh, 'rocks');
  check('rock pile gives the flint', hasItem(fresh, 'flint') && fresh.flags.flintTaken);
  clickHotspot(fresh, 'sailor');
  check('sailor speaks', fresh.dialogue.speaker === 'Bram');

  // Wrong item on the door is refused, then the key opens it.
  clickInventory(fresh, 'oil');
  clickHotspot(fresh, 'lhdoor');
  check('oil on the door is refused, door still locked', fresh.flags.doorUnlocked === false);
  clickInventory(fresh, 'key');
  clickHotspot(fresh, 'lhdoor');
  check('brass key unlocks the lighthouse door', fresh.flags.doorUnlocked === true);
  clickHotspot(fresh, 'lhdoor');
  check('open door leads to the lamp room', fresh.scene === 'lamproom');

  // The lamp chain: flint too early is refused; key, oil, flint win.
  clickInventory(fresh, 'flint');
  clickHotspot(fresh, 'lamp');
  check('flint on a shut dry lamp is refused', fresh.flags.lampLit === false);
  clickInventory(fresh, 'key');
  clickHotspot(fresh, 'lamp');
  check('key opens the lamp housing', fresh.flags.housingOpen === true);
  clickInventory(fresh, 'oil');
  clickHotspot(fresh, 'lamp');
  check('oil fills the lamp', fresh.flags.lampFilled === true);
  clickInventory(fresh, 'flint');
  clickHotspot(fresh, 'lamp');
  check('flint lights the lamp and wins the game', fresh.flags.lampLit === true && fresh.won === true);

  // The staged shots stage without throwing, and the frame draws non-blank.
  for (const name of ['cover', 'cottage', 'cliff', 'win']) {
    const staged = newState();
    try {
      stageShot(name, staged);
      draw(ctx, staged, 12);
      const pixels = ctx.getImageData(0, 0, VIEW.width, VIEW.height).data;
      let lit = 0;
      for (let i = 0; i < pixels.length; i += 401) if (pixels[i] + pixels[i + 1] + pixels[i + 2] > 24) lit += 1;
      check(`shot ${name} renders a non-blank frame`, lit > 100);
    } catch (err) {
      check(`shot ${name} stages without error`, false);
    }
  }

  const passed = results.filter((r) => r.ok).length;
  const lines = results.map((r) => `${r.ok ? 'PASS' : 'FAIL'} ${r.name}`);
  lines.push(`SELFTEST ${passed}/${results.length}`);
  const text = lines.join('\n');
  const box = document.getElementById('selftest');
  if (box) box.textContent = text;
  document.title = `SELFTEST ${passed}/${results.length}`;
  console.log(text);
  window.__selftest = { passed, total: results.length, results };
}
