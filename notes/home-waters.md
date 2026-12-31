# Home Waters · 0.26

[Play offline](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/High-Water-Mark.html) · [Arch Linux and Steam Input](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Linux.zip) · [Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Chart-Room.html)

Celia has come home. Choose her portrait and press **T** or **RB** at the title. Walk left from the net shop. Stop beside the ferry and hold **Up** for a few seconds. Look again after supper at the Lower Bell.

![Celia looks across from the fishing quarter](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Bay.png)

## The short walk

Past the blue steps, the fruit seller has a box of oranges above the lamp. Peanut is usually somewhere below. Read his collar with **E** or **Y**, then speak to him again. Watch his front paws when the tassel passes his nose. Step away at any point.

![Peanut takes the tassel at the cobbler’s door](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Tassel.png)

In Gear, go left to Armour. The new movement belongs to **Mother of pearl**. Select **Shoulders** to pin on the Cormorant. It changes how the silk carries through a turn and trails in a current. If you wear a mixed outfit, fitting the mantle puts the pearl suit on again. The clasp stays with that suit. The White mantle from Serein retains its own powers.

![The Cormorant in the glass](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Armour.png)

## A circuit of the Arsenal

Select First Light and press **H** or **LT**. Move right. Take your thumb off the stick as Celia puts her hand on the brass. Try three exits from that balance. Jump straight from the palm, pull away, or finish the crossing. Hold **T** with a direction to walk the same passage at a slower pace.

![A hand on the brass](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Brass.png)

Stop near Gaspar. His rope has its own rhythm. Watch her earring. Once the line goes quiet, hold **Up** and keep still.

![The visitor in her hair](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Moth.png)

Approach the drop holding **Down**. Hang, release the direction and tap **Down** again. Swim up and left to retake the western edge. Try stopping halfway through the pull, then press up and through to leave running. **Space** or **A** always jumps.

![The western grip](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Waterline.png)

Swim down the bubbles beside the ship. Turn up inside the column and steer right as you breach. From the ship, hold **E** or **LB** to catch a rope, use Up and Down to climb or pay out, then jump on the rising arc toward the quay.

![Through the column](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Shallows.png)

![The western swing](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Rope.png)

Short visits use existing slots. **T** enters the Long Arcade and **H** enters First Light. Before switching from another file or saving over a journey, press **O** on the map to export. Press **I** at the new title to import. An imported journey waits for a manual save.

## Movement catalogue

The character moves on the same side-view plane as the scenery. The artist builds the pose from the approved painted plates at a higher resolution and reduces it to the game grid. Contacts, interruptions and distance come from the 120 Hz game. Fractional display samples must leave the next simulation step and the save unchanged.

| Movement | What to watch | Source |
| --- | --- | --- |
| Standing, walking, running, reversing and stopping | The weight stays on one boot while the free foot finishes its step. Watch both shoulders on a reversal. | [Motion](../game/96-passage.js) and [paint](../game/96-paint.js) |
| Ordinary leap, dash, tuck and landing | Rise, apex and extension follow velocity. The shoulders finish the catch after the boots. | [Flight](../game/96-paint.js) |
| Palm vault, descent, catch and pull | Keep the supporting hand on a fixed point while direction, pressure or the camera changes. Save during a grip. | [Contacts](../game/96-bearing.js) and [drawings](../game/96-lift.js) |
| Hemp and vines | Pendulum angle and load drive the hips. Hand changes follow the length pulled through the fingers. The release samples the airborne pose. | [Pendulum](../game/86-lianas.js) and [hands](../game/96-lift.js) |
| Treading, gliding, surging, reversing and breaching | Stroke, cloth and kick respond to the approach to a jet. Follow the last kick into the dry roll. | [Swimmer](../game/96-swimmer.js) and [cloth](../game/96-cloth.js) |
| Listening and looking out | The lamp, the line, the eye and the insect have independent clocks. The player can leave in the middle of a shot. | [Expressions](../game/96-intimate.js) and [moth](../game/96-visitor.js) |
| Knuckles, fish and tassel | The offer, the cat and the toy share one clock. Lift the hips before the silk. | [Peanut](../game/98-peanut.js) and [kneel](../game/96-lift.js) |

## Scope and next playtest

The ship, pumps and lower part of the basin were already explorable. This pass concentrates on how Celia moves through them. The brass obstruction is present for painted Celia. The clear approach remains for Silvio and older outfits. Fighting, wall slides, stealth, dancing, sitting and certain special moves still call earlier painters. Watch for changes in silhouette there. The first question for the next pass is whether you can carry the same weight through a rope release, a cut and a wet landing.

The independent studies remain in the research branch. The production build needs only the repository. See [project memory](../PROJECT.md) for the test record and [creative continuity](continuity.md) for the longer arc.
