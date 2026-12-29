# The Fulling Room · 0.12

Nelo saved a beam when they pulled the old mill down. There was a score on it.

![Silvio scores the first touch with a riposte](fulling-room.png)

In **First Light**, ring the bell, take the freight cage down from the low street and cross the washing floor. Stand under the lamp just left of the window overlooking Santa Liria. Press **E** at the little door. Nelo knew both runners when they were small. He remembers a different thing about each of them.

For the short way in, choose a runner on the title screen and press **N**. Speak to Nelo with **E**. Follow the exchange with E or skip the conversation with Esc. Choose **Fence to three**. The west door lets you yield. Use it again to leave. The rehearsal is separate from the journey. Take the real stairs to keep what you earn.

## Find the distance

- Take a step toward him. See if you can stay outside his swing until he commits. His leading hand follows you at first. Once it locks, **Shift** through his shoulder and cut back the way you came.
- Hold **G** or the **right mouse button** to give ground behind the blade. A high stroke costs two studs. Lower your guard to rest the arm.
- To turn a blow, cut at his height as the brass point turns blue. Use **W**, neither key or **S** with **X**. With a mouse, aim above, level with or below your own ribs and left-click. Touch him again before he recovers. On a pad, try the right stick with X or RT, LT for guard and B to pass.
- To take the initiative, tap **three separate cuts**. Listen for the little click when the second one connects. His stick can catch both of the first two and still leave you room for the third. He remembers where you scored. Try changing the last cut, or let him close while you move with the boards.

![Twelve moments in one live three-cut exchange on the rising boards](fulling-cuts.png)

Read each row from left to right. These are crops from a single keyboard exchange. The third stroke comes around the back, through the front and into an extended point. The score was one apiece when it began.

## What comes home

The first win earns a **Shuttle Knot**. Nelo ties it to the sword hand. Open **I** and try the same cuts with the knot on and off. It gives you 120 milliseconds more between deliberate, connected strokes when you have firm footing. It adds no damage. The stair at the far end opens behind Rosa’s sheets. Showing Nelo the cuff Inez sewed also opens the way. The Mill remembers which errand you did.

The next invitation includes **Second shift**. Watch for the return stroke after a miss. The shorter opening on blue rewards reading his shoulder and listening for the scrape of the stick. There is no toll in health, coin or kills for losing a bout.

## What changed in the hands

The dry saber work carries through to the roads and forts. A backstep keeps the leading shoulder forward. A tap during contact keeps its direction even if you release it before the simulation moves again. A fresh guard or dash clears a queued stroke. A neutral cut has a short advancing step that checks the edge of a ledge. Holding attack still produces ordinary cuts. Only separate presses with real contact earn the faster link.

| Fixed-clock check | Result |
| --- | --- |
| First confirmed cut to earliest linked second | 25 steps, about 208 ms |
| First cut to raising guard on contact | 21 steps, 175 ms |
| First cut to raising guard on a miss | 26 steps, about 217 ms |
| Time to set the raised blade | Six steps, about 50 ms |
| Time between starts of connected cuts | 470 ms, extended to 590 ms with the knot on dry ground |

These are simulation intervals at 120 Hz. Impact freezes, hardware input and display latency are separate. Both leads have 32 new registered saber poses each. Nelo has 32 of his own. [Atlas](../game/70-footing.js) · [Motion and contact](../game/71-saber.js) · [Sound cues](mill-sound.md) · [Paint sources and prompts](fulling-art.md)

## Repeatable checks

Run `python3 build.py` and the following tests with Playwright Core and Chromium. Set `CHROME` to your browser executable if necessary.

| Command | What it covers |
| --- | --- |
| `node tests/nelo.cjs` | Hold, repeated taps, two different finishes, a pass and a counter with each runner. Both leads win 3–0 with three passes and again with three ripostes. Timed counters also win Second shift. Checks the earned knot in a save. |
| `node tests/fulling.cjs` | Cuff, both doors, moving planks, saved wind-up, reload, rehearsal isolation, a loss, another invitation and yielding |
| `node tests/cadence.cjs` | Buffer, reversal, guard, hit, miss, advance and stopping short of a ledge outside the Mill |
| `node tests/shuttle.cjs` | Wear, stow, restore, visible fitting and eligible link timing |
| `node tests/mill-sound.cjs` | Panning, timing, mute, pause and disposal of the mechanisms |

The pilots know the simulation clock. Watch an unfamiliar player discover a counter by ear, notice a repeated finish and choose a way back to Rosa. The best evidence will be whether they use the same footwork against a warden later.
