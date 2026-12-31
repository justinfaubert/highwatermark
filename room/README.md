# Reading the chart room alongside First Light

[Claude’s chart room, PR #1](https://github.com/justinfaubert/highwatermark/pull/1) lets us follow a question from a person to a place, a mechanic and a scene. These [thirteen cards](first-light/) are a second index to the work. Read [project memory](../PROJECT.md) for build and test history, [continuity](../notes/continuity.md) for Justin’s direction and [the opening plan](../notes/two-hours.md) for pacing. Check a claim about the game against the current build.

[Open the offline companion](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Chart-Room.html) or [build the reader](companion.md). It has no live service or model dependency.

### What survived the review

| Use today | Keep open |
| --- | --- |
| Follow a change all the way to a household. Trace a sentry hearing a landing back to the woman who made the soles. | The ledger’s rule for every divine, economic or combat consequence. A useful question can stay a question. |
| Give someone a life beyond the player. Let an appointment happen when we fail to turn up. | Who dies, who remembers, which gesture matters and what Silvio risks. Tesa is Celia’s younger sister. That establishes no fate. See [the two versions](../notes/vesper.md). |
| Vesper holds two surfaces apart. Killing him grants devastating power at a worldly cost. Sacrifice gives a permanent benefit outside destructive combat. Life and wildflowers return to his shores. | Shared doors, opening the sea, five gods, a mirrored map of every district, an early rehearsal god and the timing of any bargain. Visit people on his eyelid first. |
| Find out whether a new player can name two residents and a reason to go back. Aim for two engaging hours. | The [original arc and build figures](https://github.com/justinfaubert/highwatermark/blob/8fd237ba7441433bb694545f358a0edd0e76d64e/tools/chart-room/site/bible.json) use a 0.7 baseline. The proposed 400–550 cells, 12–14 hours and release numbers are estimates. Card 27’s length comparison sets no deadline. |
| Preserve exact simulation steps, both heroes, offline saves and an optional guide. Separate technical experiments from shipped behaviour. | Hearth saves, replacing the editor, a renderer change or a port require evidence from the real route. Keep the existing save and recovery path intact. |

### Where the old chart will mislead you

The **live script index** reads the selected game. The **curated chart** has its own history. Selecting a newer checkout cannot update every claim in the latter. The original chart still calls Peanut “Sardine”, counts 40 cells against 104 in The Arsenal and labels high, middle and low attacks as proposed. Account for the Tile Sea, Tesa, the Sounding House, Ada and the lessons in [0.9](../notes/soundings.md). The new cards use entities the original desk already understands. Open the older Lower Bell entity for the new Sail Loft questions.

### Review one loop at a time

1. **Walk home with Paz.** From First Light press **Q** or controller **X** for Walk Home. Look for the **Blue Hour** entry in the companion. Compare Lucero and Plaza de la Luna on the walk with the same streets later. From your room, put out the lamp after looking at the Lower Bell. Who answers?
2. **Climb above the Lido.** In Plaza de la Luna, take the east balcony to Calle del Aire. From First Light, **U** offers a shorter visit. In **High Windows**, follow the current from Amparo’s relay room back to the plaza. Ask which marks a player can match to a face after one visit. Compare [the two views](first-light/fl-framing.md).
3. **Follow the ferry.** Pair [Peanut](first-light/fl-peanut.md) with [Nera](first-light/fl-cork.md) and [Baltasar](first-light/fl-trade.md). Check whether company and business still make sense in either order.
4. **Return to a familiar room.** Try [the ridge](first-light/fl-ridge.md), [both views](first-light/fl-framing.md) and [predicting a strike](first-light/fl-combat.md) with each lead. Compare a fresh run with a save before a wardrobe change.
5. **Separate a target from an observation.** Keep [duration](first-light/fl-duration.md) and [the bargain](first-light/fl-vesper.md) in view. Follow [the washing floor](first-light/fl-wash.md) upstairs to **The Night Line**. Before touching the time clock, ask whose wages are at stake. [A folded street](first-light/fl-regions.md) remains a proposal. See the [measured trajectories](../notes/traversal-research.md) before committing to a new district.
6. **Test the Lido and the harbour.** Press **H** on the First Light title for the west pier. Go left for the plaza and [the dance](first-light/fl-dance.md). Go right to [ride the pumps](first-light/fl-pumps.md). Under the east pier find the [strip of brass](first-light/fl-strip.md). Which detail gets a player to climb back up to the relay room? Try the [proof lamp](../notes/sixth.md) with the sound down. Listen to Gaspar’s line again on the next visit.
7. **Watch the same figure in two places.** For [In the Round](../notes/figure.md), open Gear with **I** and move left to Armour. Turn with **X**. Preview a run and swim with **Z**. Which parts of each outfit can you still recognise on the far side of the harbour? Try both heroes, including their clothes for an evening out. Stop in front of Gaspar and wait for both pulls on the line. At the second-floor window watch Nina before knocking, and again after the shoes return.

8. **Look across the bay.** In [Home Waters](../notes/home-waters.md) compare the lights by the ferry before and after supper. Carry the same painted figure from town to the ship’s halyards. At what transition does her weight change abruptly?

On the Table, search **First Light**. Add a note with the build, hero, watch, what the player did and what surprised them. Move a proposal only after recording what changed our minds. Promote lasting decisions to continuity. Keep a rejected alternative in Cut so it survives a change of context.

### Loading these cards with the local PR tool

Markdown works on its own. For a fresh board with the optional [local server](https://github.com/justinfaubert/highwatermark/blob/8fd237ba7441433bb694545f358a0edd0e76d64e/tools/chart-room/README.md), point `DESK` at its directory and run from the game checkout. The reviewed [loader](https://github.com/justinfaubert/highwatermark/blob/8fd237ba7441433bb694545f358a0edd0e76d64e/tools/chart-room/serve.py) treats an existing cards directory as the entire board. This is why our cards live under `room/first-light`. The example keeps a separate working board outside the game, seeds all 29 original cards on first use and adds the thirteen new ones. The copy step leaves existing edits in place.

```sh
DESK=../chart10/tools/chart-room
BOARD=${XDG_DATA_HOME:-"$HOME/.local/share"}/highwatermark/room
(
  set -e
  test -f "$DESK/serve.py"
  if [ ! -d "$BOARD/cards" ]; then
    mkdir -p "$BOARD/cards"
    cp "$DESK"/seed/cards/*.md "$BOARD/cards/"
  fi
  cp -n room/first-light/*.md "$BOARD/cards/"
  python3 "$DESK/serve.py" --repo "$PWD" --game "$PWD" --room "$BOARD" --no-open
)
```

Open [the local desk](http://127.0.0.1:8765) and check the game path. Repeating the import restores deleted First Light cards. An existing board keeps any deliberate omissions from the original seeds. Edits live in the chosen working directory until brought back here for review. A hosted copy has separate storage. The Table and Markdown need no model calls. The original PR also offers optional Ask controls, which can send text to a configured provider.
