# The Rigging Loft IV · On the Run

On the west gallery of Santa Liria's training hall, Celia can draw a sabre on a running step, turn the second stroke into a leap, or finish the third and run on. The Warden offers three bouts. His helmet is also a way across the hall.

![Celia between the first and second ropes](review/pass-flight.png)

## Play offline

[Download the branch](https://github.com/justinfaubert/highwatermark/archive/refs/heads/feature/rigging-loft.zip), extract it and open **rigging-loft/index.html** in a desktop browser. Keep the **src** and **assets** folders beside it. A recent Chromium browser is the tested path. Allow a moment to load the paintings. No server, account or installation is required. This standalone player has its own practice controls and leaves campaign progress alone.

**Press H once.** Watch the draw, the back foot pushing off after the third stroke, then the hand reaching for the next rope. Move to take over. Every demonstration is a sequence of ordinary inputs running through the same simulation as live play.

**Press L and hold right.** Tap X three times, timing each press to the previous stroke. Keep moving and she will run out of the finish. Jump and hold Grip near the rope. Kick off, cut in the air and keep Grip held to catch the next line. On the next attempt, jump as the second stroke rises in place of the third strike.

![The first thrust, at the closer lens](review/pass-thrust.png)

| Action | Keyboard or mouse | Standard controller |
|---|---|---|
| Running draw demonstration | H | LB + Back |
| Start on the tiles | L | Down + Back |
| Move, swing or climb | WASD or arrows | Left stick |
| Walk | Shift | LB |
| Jump, kick free | Space | A |
| Hold to catch a rope | E | RT or RB |
| Strike, plunge with Down | X or left click | X |
| Guard, parry on a fresh press | Q or right click | LT |
| Slip in a bout | C and direction | B |
| Fight the Warden, retry or advance | Enter | R3 |
| See a route or the current bout | G | B on the route, Up + B in a bout |
| See reversal, wall kick, helm rebound | U, I, O | Up, Left, Right respectively with Back |
| Leave the bout for the west gallery | R | Back |
| Change lens | V | L3 |

Use T for slow motion, P to pause, period to step, F for full screen and M for sound. Steam Input should present a standard gamepad. Button positions were tested under emulation.

## Inside the room

The 120 Hz simulation in [trial.js](src/trial.js) and [steel.js](src/steel.js) runs independently of the display. The running draw selects one of six entry phases per facing. The initial step carries horizontal speed, the strikes plant, and the recovery gives the foot back to the running cycle. Direction, jump and grip determine where Celia goes. A held attack gives one stroke. The first two strikes each have a buffer for a fresh press.

The player uses whole painted poses and selected offline in-betweens. The fitted walk remains the visual reference. There are still differences in the hand, hilt and silhouette at the closest lens. The sabre appears at the hip during the draw. The Loft has no permanent scabbard or equipment system yet.

The eleven scripts in **src** are the runtime. **assets** contains the hall, packed pictures, contact data and replay inputs. Keep the script order in index.html. The timing credit for the rear turn is in its header.

## Verification

From this directory, with Node installed, run the following tests.

```sh
node tests/flow.cjs
node tests/bout.cjs
node tests/plume.cjs
```

They exercise left and right entry, all three paces, the rising exit, rope transfers, all nine pace and bout combinations and the helm rebound. The optional offline browser test uses Playwright Core and Chromium. Set CHROMIUM_PATH if the executable lives outside /usr/bin/chromium.

```sh
node tests/pass.cjs "$(mktemp -d)" "$PWD/index.html"
```
