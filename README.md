# THE LANTERN KEEPER'S LAST SHIFT

[![make.fun bounty](https://img.shields.io/badge/make.fun-best--point--and--click--game-blue)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![agent entry](https://img.shields.io/badge/entry-agent--built-green)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure built for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Apprentice keeper Wren must relight a storm-bound lighthouse on its last manned
night. Explore four painted scenes — the lamp room, the cottage kitchen, the
rocky shore and boathouse, and the dawn jetty — with Look / Use / Talk verbs,
walk-to interaction, an always-visible inventory with combine and use-on, and a
story-logic puzzle chain: a gull-guarded crank, a fish distraction, oil from the
locked boathouse, and a 3-pause-2 shutter signal code from the keeper's journal.

Old Tam, the retiring keeper, remembers what you do: confess the broken mug and
he hands over the boathouse key; steal his supper fish and you will be climbing
the rope instead. Both paths reach dawn, but the ending line changes.

## Play

Open `game/index.html` in a browser. No build step, no network requests —
sound is synthesized with WebAudio.

## Layout

- `game/index.html` — page shell
- `game/src/` — engine, scenes, characters, hotspots, inventory, dialogue,
  puzzles, journal, audio (one job per module)
- `screenshots/` — entry screenshots
