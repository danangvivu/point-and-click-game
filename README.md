# The Last Light of Gull Rock

A point and click game, built for make.fun's
[best-point-and-click-game-20261206-2000](https://make.fun/c/best-point-and-click-game-20261206-2000)
bounty.

Mara, the keeper of Gull Rock lighthouse, wakes to a dark lamp and a
freighter on the rocks. Relight the great lamp before the *Kestrel*
reaches them: oil from the shelf, matches from the cottage drawer, the
crank to raise the wick — and Old Tom by the fire, who remembers what
you have already done.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and open
http://localhost:8080). Click to walk Mara; click a hotspot to use it;
click an object in the satchel, then click where it goes. Every sound is
synthesised in code — the game loads nothing from the network.

## The game

- Two painted scenes: the lamp room and the keeper's cottage.
- A puzzle chain solved from the story (oil, then wick, then match),
  with wrong combinations answered in character.
- An NPC who remembers: Old Tom's lines change as the lamp's state does.
- A win state: the beam sweeps out, the *Kestrel* turns, and the light
  comes home.

## Layout

- `game/` — the game itself, static files: `index.html` plus `src/`
  (`config`, `world`, `art`, `dialogue`, `input`, `audio`, `render`,
  `shots`, `main`), one job per file.
- `screenshots/` — four renders of the game's own code, staged through
  `?shot=` (`shots.json` lists the queries).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.
