# Living Hours · 0.13

Run up the salt road and a kingfisher shows you where to jump. Walk the same road and it might stay with you.

![Celia on the bank, a kingfisher settled on her glove](kingfisher.png)

## The first minute

Choose a runner with Left or Right. Press **Enter** to begin First Light. Once the runner appears, hold **T** with **D** or the right arrow. On a controller, push the left stick part way. Stop about a body length from the blue bird on the ground by the waterfall. Look towards it. Leave your hands off the controls for two seconds. Listen. Press **J** for the journal or use **X** from the controller map.

If you startled it, look up at the first shelf of moss. Step away and it will eventually come back. You can interrupt the visit at any point, including while the bird is in flight. Try both runners. Each remembers a different detail. It costs nothing, gives no currency and can be missed without closing a route.

## Where to look on a second visit

- **Tile Sea.** Let Tesa run on ahead. Follow the martins with your eyes. The two on the stairhouse leave a fraction apart when you ring. Watch the hems on the western path. That breeze is a visual cue. The glide keeps the same physics.
- **Santa Liria.** Watch the basket go up the fish stair. Someone is waiting for it at the lit window. Look for the fruit box on the cobbler’s wall before and after picking the orange.
- **Lower Bell and Sail Loft.** See what happens to Inez’s thread when Peanut is visiting. Wait for the fish under the bell to clear the water, then look at the carving overhead. Compare the pennant on Baltasar’s model with the one outside when a payment comes due.
- **Mill of Small Hours.** Swim with the shoal, then throw the brake and try again. Look above the line of linen for the worker with the lamp. Take the apron to Inez and come back to the window. Find her blue light across the gulf. In the Fulling Room, look below the trestles just as the chains catch.
- **Outer Sea.** After Vesper rises, count the flashes from the headland. Watch the lamp high on the other shore five seconds later.
- **Long Arcade.** Try a lone footfall under the organ pipes, then a cut. Tide reflections, shed petals, cinders, shoals and fountain spray follow the planes of the earlier paintings.

These are mostly things to witness. The worker, flying fish and distant signals have no dialogue or quest attached. The household routines follow the game clock and existing story flags. The wind, lanterns and reflections leave the collision map alone.

## From one boot to the other

![Twelve consecutive pose changes in a running jump and a hard stop, captured from the game](first-leap.png)

The strip follows Celia through a single jump. She tucks at the apex, reaches down for the landing and catches her weight on one hand. Release the direction in the air to get the full recovery. Keep running and she pushes out of it early. The frames are shown at each change of pose. They have different lengths in play.

[Six source sheets](living-art.md) supply 48 registered poses per lead. [Travel](../game/73-locomotion.js) selects from those poses using distance, vertical speed, time since takeoff, impact and what the runner is doing. The two feet share their contact clock with the sound and surface effects. A walk stays audible to the watch at 55 percent of running earshot. Hold **S** to sneak at Fort Serein. The running speeds, jump arcs, weapon timing and damage stay as before.

Watch, vault, climb, dash, fencing, pistol and swim poses keep their own artwork. Look especially at transitions out of those sets. The travel work does not supply complete new cycles for every resident or enemy.

## Repeatable checks

Build and run the [campaign tests](../README.md#campaign-regression-tests). Four new checks live alongside them.

- [Stride](../tests/stride.cjs) checks both registrations, start, stride, brake, jump, guard hearing, analogue input, both perches, a saved visit, an interruption and an older record.
- [Wind](../tests/wind.cjs) covers the opening sprint, Tesa, the rope, perches on both roads, the return flight and a saved wingbeat.
- [Town](../tests/town-life.cjs) checks eight changes of time and circumstance, including the visit to Inez.
- [Mill](../tests/mill-life.cjs) exercises the wash floor and the bout. Repainting a frozen scene must leave it frozen and the journey untouched.

Both heroes completed the scripted 58-cell expedition to the Regent in both widths. The expedition visits Nelo and declines the bout. Separate tests play the bout. The streaming check painted all 33 rooms. The offline game was also exercised at normal speed with keyboard input. These checks establish that the path still works. Human eyes and hands are the test of weight, character and the readability of a fight against a moving backdrop.
