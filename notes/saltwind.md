# Saltwind · The galleries above the falls

There are three things you can hear from the kitchen on the first roof. The shipping bell. The wheel at the laundry. And once in a very long while, someone trying to play the sky.

![Silvio at the Scallop. Saint Elmo has just fired the pearl.](saltwind.png)

## Walk there

Start **First Light**. Run east, jump at the fallen tree and keep right to climb. The canopy, the kites and the road run together for a while. A nautilus guards the last stretch of flat ground. Take a long running jump before it closes its shell. At the falls you can cross on the vines, just as before. Stop on the brass grate under the rising leaves to try the other road.

To begin on that very grate, download [Celia’s crossing](https://github.com/justinfaubert/highwatermark/releases/download/v0.19.0/Celia-Wind.json) or [Silvio’s crossing](https://github.com/justinfaubert/highwatermark/releases/download/v0.19.0/Silvio-Wind.json). Press **I** at the title, choose the file and press **Esc**. Both runners arrive with seven hearts and no spurs. Importing opens a separate session. **R** on the map writes to the selected local slot.

1. Hold **W** or **Up**. Keep the runner in the middle of the leaves. When the bronze ledge is about level with your feet, lean right. The wind stops pulling as you clear the edge. The speed you built up carries you onto the gallery.
2. Press **E** or **Y** at the strings. Their sound lasts several seconds. Try the journal here, then return with the other runner.
3. Run to the far edge and jump right. Look for the rising leaves. Release Right and hold Up in that column, even if you are already falling. If you miss, there is an entire traversable road below you. **E** or **Y** catches a vine.
4. Sound **Heron, Scallop and Sun** in any order. The stair at the east end of Sun opens both ways. Look for the little red pennant on the ledge one floor under the first roof. Step down through the roof with **Down + Jump**. Tesa has something to say if you played all three before you met her.

## Three ways to use the air

* A light round bends upward. The sight shows the curve. A charged slug cuts through straight. Loose enemy projectiles lift more sharply, so there is a safer side to a column.
* The **Storm reed** at your belt catches the report of a charged shot. Hold Fire, leap and shoot down and behind you. It spends its kick once per flight. A landing, handhold or vine gives it back. Stow the reed on the gear page and repeat the jump for comparison.
* The wind will catch you on the way down. Let go of Up to drop out below an attack, then hold Up again. The three galleries, like the trees, can be reached before the double jump.

## Animals at the crossing

The **ferryman** draws in his arms and fixes the line of his charge. A shot glances off the closed shell. Come down heel first with **Down + Dash**, or step off his line and turn on him as he opens.

**Saint Elmo** sends one green pearl and a pair of red spines. A blade can send the first shot home. Watch where the gaps will be when the other two reach you.

![The lantern kites and the wax moth, in several stages of their wingbeat](field-guide.png)

The two lantern kites keep their different attacks. The hooked mask, hanging limbs, dark veins and hot light under the wing bring them into the same family as the moth. Compare them at play size along the bottom of this sheet. The silhouettes and wing phases are drawn in [the kite renderer](../game/96-lantern.js).

## Production notes

The world above the water shares one camera, one collision space and one save with the path below. The wind field drives the body, rising pose, shot prediction and projectile flight. The hills sit behind cooler layers of sea mist. Moving light, leaves, water and birds give clues to the scale. The stairs and strings stay in place when the player looks away.

* The new harp and creature atlases were generated for this game with ImageGen. The game animates the wires, eyes, fins and shells in [the galleries](../game/98-harps.js) and [the encounters](../game/98-choir.js). The brasswork, red gem and enamel recur on the title and instruments.
* **The Wind’s Daughter** is a new 96-second instrumental for the Saltwood, generated with Sound. Listen for the handoff between the high flute and the electric lead. The [ten field recordings and harp responses](field-recordings.md) have separate levels. The nearest waterfall changes sides as you cross it.
* [Steam Input on Arch Linux](steam-input.md) covers the launcher, controller layouts, trackpad, display and moving saves. The gamepad tests simulate browser devices. The physical controller and Steam overlay are still due a playtest.

## Repeat the crossing

Run the [build and browser checks](../README.md). `tests/saltwind.cjs` drives the whole route from the opening with both runners in both camera widths, restores each ascent, tests shot paths, crosses the stair in both directions and compares a charged shot with the reed fitted and stowed. `tests/field.cjs --meters` isolates the recorded and synthesized sound layers. `tests/steam-input.cjs` exercises the normal input loop, including a second device, disconnection, mixed pointer aim and the display preference.
