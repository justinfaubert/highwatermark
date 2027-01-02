# The Rigging Loft V · The Measure

The Warden has a fourth lesson. Let him commit to the thrust. Slip towards him and tap Cut as you pass his shield. Celia plants low and sweeps back across him. Leave out that last press and you can take the open floor instead.

![A passing cut in the tablet build](review/measure-tablet.png)

## Play on a tablet

**[Download the tablet ZIP, 35 MB](https://github.com/justinfaubert/highwatermark/raw/refs/heads/main/rigging-loft/Loft-V-Tablet.zip)** and extract **Loft-V-Tablet.html**. Open that one file in a browser that runs local HTML and JavaScript. A file preview may show only a still page. Turn the tablet sideways. Tap **Measure**, then **Watch**. Moving takes over the demonstration. Tap **Measure** again for a fresh bout.

* Use the compass to walk near the centre, run further out, swing across and climb straight up. Hold **Guard** while moving to shorten the step and keep her blade presented.
* **Slip** towards a thrust. Slide to **Cut** as she passes. A low sweep catches her. For a parry, release Guard and press again just as the blade flashes. Answer on the ring.
* Tap **Draw** for the running combination or **Floor** to play it. Tap **Cut** three times in rhythm. Slide **Jump** to **Grip** to catch a line. Slide back to **Jump**, then **Cut**, keeping the thumb down to reach for the next rope.
* **Menu** pauses the hall. The tablet edition keeps the full set of poses and simulation timing, with smaller textures and a softer close lens. The screen controls appear automatically on touch devices. Append <code>?touch=1</code> to force them or <code>?touch=0</code> to hide them.

## Play on a desktop

[Download main](https://github.com/justinfaubert/highwatermark/archive/refs/heads/main.zip), extract it and open **rigging-loft/index.html** in a desktop browser. Keep the **src** and **assets** folders beside it. Both builds run offline and leave campaign saves alone.

**Press N, then G.** Watch how the Warden answers a slip. Try the same exchange with a parry instead. He remembers what he met in the last exchange. Give him room after two strokes and watch his feet. His false attack has no glint.

![Celia returning the point over the buckler](review/measure-answer.png)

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
| Open The Measure | N | LB + R3 |
| Fight the Warden, retry or advance | Enter | R3 |
| See a route or the current bout | G | B on the route, Up + B in a bout |
| See reversal, wall kick, helm rebound | U, I, O | Up, Left, Right respectively with Back |
| Leave the bout for the west gallery | R | Back |
| Change lens | V | L3 |

Use T for slow motion, P to pause, period to step, F for full screen and M for sound. Steam Input should present a standard gamepad. Button positions were tested under emulation.

## Inside the room

The 120 Hz simulation in [trial.js](src/trial.js) and [steel.js](src/steel.js) runs independently of the display. The running draw selects one of six entry phases per facing. The initial step carries horizontal speed, the strikes plant, and the recovery gives the foot back to the running cycle. Direction, jump and grip determine where Celia goes. A held attack gives one stroke. The first two strikes each have a buffer for a fresh press.

The player uses whole painted poses and selected offline in-betweens. The fitted walk remains the visual reference. There are still differences in the hand, hilt and silhouette at the closest lens. The sabre appears at the hip during the draw. The Loft has no permanent scabbard or equipment system yet.

The thirteen scripts in **src** are the runtime. **assets** contains the hall, packed pictures, contact data and replay inputs. Keep the script order in index.html. The timing credit for the rear turn is in its header.

## Verification

From this directory, with Node installed, run the following tests.

```sh
node tests/flow.cjs
node tests/bout.cjs
node tests/plume.cjs
node tests/wits.cjs
node tests/fence.cjs
```

They exercise left and right entry, all three paces, the rising exit, rope transfers, four bouts at all three paces, the voluntary turn, guard steps, escapes, feints and the helm rebound. The optional offline browser test uses Playwright Core and Chromium. Set CHROMIUM_PATH if the executable lives outside /usr/bin/chromium.

```sh
node tests/pass.cjs "$(mktemp -d)" "$PWD/index.html"
node tests/touch.cjs "$(mktemp -d)" "$PWD/index.html"
```
