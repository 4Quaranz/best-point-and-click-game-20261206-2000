# The Last Light of Gull Rock — a point-and-click adventure

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/4Quaranz/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/4Quaranz/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure that plays offline in a desktop browser from its own files — no network request, mouse (and a little keyboard). Built for make.fun's **best-point-and-click-game-20261206-2000** bounty ($100, top 50 share the prize).

You are Pip, apprentice to the keeper of Gull Rock lighthouse. The great lamp has gone dark on the night a storm is coming, and ships are out on the black sea. Find the brass key, the lamp oil and a flint, climb the tower, and relight the lamp before the ships come in.

## Play it

Serve `game/` with any static server and open it in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

## How to play

- **Click a glowing object** to examine it, talk to someone, or take what you need. Hotspots pulse gold; hovering one shows its name.
- **Use an item:** click it in your pack (the strip at the bottom) to hold it, then click the place it belongs. Click empty space or press Esc to put it away.
- **The chain:** brass key in the cottage drawer → lamp oil on the cottage shelf → flint in the rocks on the cliff path → key opens the lighthouse door → key opens the lamp housing → oil fills the lamp → flint lights it.
- **Talk:** old sailor Bram on the cliff path and the keeper's portrait in the cottage both know the order — key, oil, flint.
- **Hint (H)** tells you the next step. **M** toggles the synthesised sound. The strip also has a restart button.

Win by lighting the lamp: the beam sweeps out to sea and the win panel shows your time, clicks and hints used.

## How it works

A small original canvas game written for this entry, split by job across files — `world.js` (three scenes, hotspots, the puzzle chain), `render.js` (the painted cottage, cliff and lamp room, Pip, the dialogue bar and inventory strip), `input.js` (hover, clicks, keyboard), `audio.js` (synthesised WebAudio effects, no audio files), `shots.js` (staged screenshot scenes that play the real rules forward), `main.js` (boot, loop, `?shot=` staging and the `?selftest=1` harness). The screenshots are real renders of the game's own code in a browser: the lamp room with the housing open, the cottage, the cliff path with Bram, and the lamp lit.

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/` — the playable game as static files (`index.html` + `style.css` + `src/*.js`).
- `screenshots/` — 4 real renders of the game's own code in a browser (cover first).
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `shots.json` — which `?shot=` scene each screenshot was taken from.

## License

MIT — see [LICENSE](LICENSE).
