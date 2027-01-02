# The chart room

A planning room and script desk for the High-Water Mark, built from the game itself. It has seven views:

- **Chart** shows both surfaces in cross-section, with every built cell drawn in its own art.
- **Arc** is a fourteen-hour run in lanes.
- **Cast** shows who owes what to whom.
- **Gods** shows what each god's death or sparing changes.
- **Ledger** places every mechanic by matter, attention and obligation.
- **Table** is a board of open questions and decisions.
- **Script** is a desk for writing scenes against the game's own text.

```sh
python3 tools/chart-room/serve.py
```

This opens <http://127.0.0.1:8765>. It needs Python 3.9 or newer and the standard library alone.

## What it reads, and what it writes

The server reads `game/*.js` from the freshest checkout of this repo. That means `main` or whichever worktree changed most recently. You can pin one with `--game PATH` or from the desk. It reads the game again whenever a file there changes. The page then shows:

- every `say()` box, `askLiria()` menu, `watchLine()` bark, `hint()`, `prize()` and `banner()`, with the function, the conditions and the choice that lead to it
- every `flags.*` and `arc.*` field the code reads or sets, with file and line
- the rooms in `arcRooms`
- the glyph table in `05-paint.js` and the geometry of the dialogue, town and choice boxes in `06-render.js` and `23-town-menu.js`

Nothing under `game/` is ever written. The room's own work goes in `room/` at the top of the repo, as plain files that diff, merge and commit like everything else:

| Path | Contents |
| --- | --- |
| `room/cards/*.md` | The Table. Until someone saves a card, the board shows the starting cards in `tools/chart-room/seed/`. |
| `room/notes/*.md` | Notes pinned to a place, person, god, mechanic, beat, card or scene |
| `room/scenes/*.fountain` | Scenes from the Script desk |
| `room/handoffs/*.md` | A scene handed to Astra: how it plays, the state it touches, the checks and the code |

Editing these files in another editor is fine. The page picks up the change within a couple of seconds.

## Writing a scene

Scenes are [Fountain](https://fountain.io) with a few game directives, so any screenplay tool can open them:

```
Title: Supper at the bakery
Room: liria
Hero: both
Status: draft

.SANTA LIRIA — THE BAKERY

ALMA
(not looking up)
You’re late. The bread isn’t.
[[if redTin]]
You brought the tin back.
[[end]]

ALMA
Then ask me properly.
+ Ask about the tin -> tin
+ Say nothing

== tin
ALMA
It went down the cable full and came back empty.
[[set spokeOfTin]]
```

- **One line is one box.** Each line under a cue is one press of E. `HERO` is whoever is playing. `@The drying rack` keeps an object's casing.
- **Conditions.** Use `[[if …]]`, `[[elif …]]`, `[[else]]` and `[[end]]` with `celia`, `silvio`, any flag, `liria.cup = 4` or `fort.charter`, joined with `and`, `or` and `not`. For anything else, `[[if js: …]]` passes code through.
- **State.** `[[set name]]`, `[[set name = value]]` and `[[unset name]]` change it.
- **Choices.** `+ label -> target` is an option. The line just above the options becomes the question. An option without `->` carries on below the menu. Leave is added for you.
- **Labels and jumps.** `== label` starts a branch, and `-> end` closes the conversation.
- **Effects and notes.** `[[prize …]]`, `[[hint …]]`, `[[sfx …]]` and `[[music …]]` are effects. `[[note: …]]` is for the room.

The desk checks scenes as you type:

- every line against the box it will appear in, with the game's own font and wrap rule
- every speaker against the cast and the game's text
- every flag against the code that sets and reads it
- every jump against its label
- the length of each line against the speaker's longest line in the game

The preview draws the box over the room's art with the game's `pix`, `box` and `prose` routines. Toggle Celia or Silvio and any flags the scene reads, then step through with the arrow keys. **Hand off to Astra** writes `room/handoffs/<scene>.md`. Its code uses the game's own calls: `say([[speaker, text], …], next)` with ternaries and spread lists for conditional lines, `askLiria(title, text, options)` for menus, and `localHero()` for the player.

**As played** turns the game's existing text back into this format, by place, by speaker or as hints. **Start a scene from this** copies it into a new draft to rework.

## Asking a model

Each drawer and the desk can ask a model, using the first one it finds on this computer:

1. Claude Code (`claude -p`), run in an empty temporary folder
2. The Claude API, if `ANTHROPIC_API_KEY` is set (`--model` picks the model, default `claude-sonnet-5-6`)
3. Ollama at `127.0.0.1:11434` (`--ollama NAME` picks the model)

The prompt carries the scene, the voice notes of the people in it, the place's existing lines and the project's rule about Vesper. If none of these is available, the Ask panels stay hidden.

## Options and safety

`--repo PATH`, `--game PATH`, `--room PATH`, `--port N` and `--no-open` do what they say. A `chart-room.json` beside `serve.py` can set `repo`, `room`, `model` and `ollama` for a copy kept outside the repo. Relative paths there resolve from the file's own folder.

The server listens on `127.0.0.1` only. It answers only to that host name, and every API call carries a token minted when the server starts. A page from anywhere else can't read or write the room.

## The pieces

| File | Purpose |
| --- | --- |
| `serve.py` | The local server: static site, room files, live index, ask jobs |
| `gamescan.py` | Reads the game's text, state, rooms, lettering and boxes. `python3 tools/chart-room/gamescan.py . --summary` prints what it found. |
| `bible.py` | The curated bible behind the Chart, Arc, Cast, Gods and Ledger. Run `python3 tools/chart-room/bible.py tools/chart-room/site/bible.json` after editing it. |
| `font.py` | Rebuilds the HWM Tile webfont from `05-paint.js`. Needs `pip install fonttools` and only matters when the game's lettering changes. |
| `site/` | The page. `index.json` is a snapshot of `gamescan.py` for hosted copies; the local server serves the live one. |
| `seed/cards/` | The Table's starting cards |

The same page also runs on claude.ai as a shared artifact. There, the Table, notes and scenes live in that artifact's own store, and the game's text is the snapshot in `site/index.json`. The two rooms don't sync. To bring a scene across, use **Download .fountain** and drop the file in `room/scenes/`.
