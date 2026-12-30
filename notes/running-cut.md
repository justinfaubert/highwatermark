# Running Cut · 0.18

Four little lamps hang along the crossing east of the hive. From high on the viaduct you can see three more. The nearest one turns to look at you.

[Play offline](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/High-Water-Mark.html) · [Start at the hive as Celia](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/Celia-Hive.json) · [Start there as Silvio](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/Silvio-Hive.json) · [Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/Chart-Room.html)

![Celia takes the first long vine in the Saltwood](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/Running-Cut.png)

## A crossing to try

Open **First Light** and run east beyond the hive. To rehearse immediately, download a hive save, press **I at the title**, select the file and press **Esc**. You can repeat the import. Save with **R** on the map only if you want to replace the matching local slot.

1. Hold **D** and **E** into the first long swing. Feel the weight pass underneath the branch. As the boots begin to rise, release E and press **Space**. Keep D held.
2. Start the first **X** as you close on the red bird. Listen for contact. Tap **X** again after that touch, then once more after the rising cut. The third stroke carries the body through a turn. Keep running as the front foot comes down on the moss.
3. Take a stride and jump. Hold **Space**. When a little star appears over the blue bird, tap **S + Shift** and release S. The knee gathers, the boot drives down and the bird drops away. It costs the bird a single point of health.
4. Release Space and tap it again near the crest to turn. Hold **E** through the turn to take the next vine. Both runners can do this on their first visit, before they have the spurs.

On a standard pad use **Y** for the vine, **A** for jump, **X** for the saber and **Down + B** for the heel. In paired grip, the right mouse button cuts. With the saber drawn on its own, use the left.

## The birds

![Red and blue lantern kites in flight, gathering and diving](lantern-kites.png)

**The star belongs to the runner.** It marks a possible heel strike. A shelf can take the landing first. The bird can still move. Release Jump for a short rebound, hold it for a higher one. Defeat the four lower birds and open Gear with **I** to try the Pilot’s pin. Its little mirror adds height to the held rebound. The three upper birds are optional.

**The light in the throat belongs to the bird.** When it flares, the bird has chosen a line. The blue bird commits sooner and rushes faster. Clear that line, meet it with the steel or dash through the swoop in midair. A clean crossing restores the dash and the turn. There is room to run beneath the first fight.

Two other ways in are **W + X** from the ground to lift a low passing kite or moth and **S + X** from above for a descending stroke. Falling farther increases blade damage and gives more lift on contact. At Fort Serein a heel can spring off an exposed guard. A guard in a rush or strike can deny it. The impact makes a sound guards can investigate. A quiet hold still matters.

## Two ways to let go

![Twelve poses apiece from the same crossing, from the opening hand to the next catch](running-cut.png)

Celia holds her hand open for an instant. Tesa used to call out when to let go, always a little late. Look for the sun on the viaduct in Celia’s gold comb. The high fan of hair, open chest and long split sash give the movement a broad curve.

Silvio’s elbow folds in. His rear knee gathers earlier. The curls sit low, the clasp carries a little red thread and the glass draws a circle against the sky. His mother used to keep a length of that thread in her sleeve.

These poses come from the painted rig in play. The sheet puts the bodies against a dark field for comparison. See [the rising cut in the forest](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/First-Rise.png) and [Silvio above the second bird](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/Silvio-Heel.png) for the effect at game scale. The changes concentrate on dry movement and fighting. Water and crouched movement still have their own older poses.

## What changed under the hands

The [movement study](movement-study.md) measured 484 releases in 0.17. In less than a second the first landing made the old three strokes almost impossible. The [character study](character-in-motion.md) suggested letting the two runners share a rhythm while giving each a gesture the player can recognise with the weapon gone.

| Moment | What the game does |
| --- | --- |
| Reach, rise, turn | The three cuts take about 340, 367 and 478 ms before chaining or hit pause. A successful moving cut gives lift. A miss continues the arc. A light enemy takes its own impulse and can leave the blade. |
| Touch | At 120 Hz the game checks the sweep between the last two wrist and tip positions against the target with a small allowance for cloth and feathers. Both bodies pause together. |
| Landing | With direction and speed, the lead foot plants in a running gait. Speed eases through the first step. Release the direction to settle. A cut already in progress keeps its place in the stroke. |
| Heel | Eight simulation steps gather the knee. A short prediction allows limited lateral correction. Only a crossing of the target on the way down counts. Rebound speeds are 677, 866 and 1,032 units per second, from a short bounce to a held jump with the pin. The same target needs 0.58 s before a second strike. |

## How to check it

Run `node tests/running-cut.cjs` after the offline build. Pass `--web` for the development page. The test drives the crossing from a fresh start with timed inputs, then isolates edge cases. Celia and Silvio both touched the moss at **546 units per second** in classic and wide views. Both caught the following vine with full health. The test also checks a save during the rising hit, a missed attack, a protected target, the pin, a through-dodge, a fort impact and aiming above the old camera ceiling.

I also tried 1,196 combinations from the first catch in wide view. I waited 48 to 123 steps on the vine in increments of three and tried the first cut 8 to 52 steps after the jump in increments of two. Later cuts used the same timing relative to the start of each stroke. With a 78-step swing, both runners could start the combo anywhere from step 14 to 50 in that sample and reach the moss at speed. Staying on too long put the bird behind the blade.

On the reference line, the blue bird offered **24 steps for Celia and 22 for Silvio**. That is 200 and 183 ms. The test now tries each step of that opportunity and checks the next catch. This is a measurement on one route, with scripted inputs. It tells us nothing yet about how quickly a new player will learn to read it.

The next useful test is a first attempt with the directions hidden. Ask where the player looked when the bird rose. Can they see the star in time to choose a bounce? Does the first foot on moss feel like a place to push off? Try the return at a different speed, a physical pad and a high refresh display. If the star comes too late, test an earlier cue before changing the reach of the move.
