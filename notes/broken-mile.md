# The Broken Mile · 0.16

[Download the offline game](https://github.com/justinfaubert/highwatermark/releases/download/v0.16.0/High-Water-Mark.html) · [Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.16.0/Chart-Room.html)

The old road let you walk beneath every climb. Now a tree has come down across it. Past the hive two stretches of the road have washed away. Across the last one you can see where you’re going.

![Celia swings towards the lights of Santa Liria](broken-mile.png)

## Try it from First Light

Choose **New Game** with Enter. Either runner can make this trip before earning the spurs. Starting fresh leaves an existing slot alone until you save over it.

1. Run east. **Hold E** as you reach the first long vine with red ties. Let go of the keys. Your weight will carry you a little way. The ground is still beneath you here.
2. **W/S** moves your hands up and down. **A/D** pumps the swing. Try pushing with the movement, changing sides as the swing turns. A short grip comes around sooner. Tap **E** again to let go without jumping.
3. At the fallen tree, take the short root up onto the bough. Or jump towards the lip. Let the direction go when your hands catch to hang. Press in or Up to climb, Space to kick away, Down to drop. Walk off the edge holding Down to turn and lower yourself.
4. At the first gap, run right holding **E**. Push right and tap **Space** as your feet begin to rise. Keep **E** held through the flight to take the next vine. A short tap back in the air brakes a long jump. Stand on the island to keep that ground if you miss the next transfer.
5. Look up before you leave. Someone has been here before. Tesa remembers more if you find out what they left behind.

On a pad use **Y** to catch, the **left stick** to climb or swing and **A** to leap. The touch controls use **Use** and **Jump**. With a mouse, click in reach to catch and click while swinging to leap.

![Celia climbs onto the trunk, Silvio pumps the swing, Celia lets go and takes the next vine](hand-over-hand.png)

## What changed under the hands

The Saltwood grew from 5,760 to 8,160 art pixels. Its nine map cells hold a practice swing, four climbing roots and four free vines above water. The hero carries the part of their arrival speed that runs along the arc. At 120 steps per second the swing responds to gravity, changing length, steering and drag. Letting go gives the runner the tangent of the swing plus the push from their legs. The released vine swings back towards its wind position. Timing, grip height and direction all affect where the boots land.

The painted rig places both hands along the stem. The legs draw up, open and trail during a transfer. A short root leads into the same hand placement as a jump to the lip. The old model study is separate from the release. Building with `--atelier` restores that comparison for development.

The game derives ledges from walking surfaces. It checks the room on the outside of each edge for a hanging body. Shallow lips curl the knees higher. A brief grace period lets the player stop pressing in just before contact, and a jump or dash near the end of a pull can carry through onto the bank. An ordinary step off an edge remains free. The Saltwood has 16 catches, the Tile Sea 33, Santa Liria four and the Mill two. Water, moving lift parts, room seams and ledges without clearance have separate rules.

## Saves and checks

For a save in a different file, open the old game, resume it, press **Esc** and then **O** to export. In the new title press **I**, choose that file and resume with **Esc**. The importer extends the old forest surface and moves the old eastern road past the new falls.

- The route tests start with both runners, cross with keyboard events, reach the bell, and cover the westward trip and hive. The campaign check reaches the Regent through 61 cells in both widths.
- `tests/banks.cjs` places each runner at each eligible lip, tests the catch, grip save and pull, then tries the tree from both sides. These are contact tests. They do not establish how easily a new player can find every lip.
- `tests/liana-pose.cjs` samples 1,344 poses across two heroes and both views. `tests/broken-mile.cjs` compares passive and pumped swings, replays a saved release, tries jumping and dashing the gap, checks recovery and follows the optional discovery to Tesa.
- In the offline download, both heroes imported a 0.15 save, resumed and exported. A keyboard run from the title caught the practice vine, climbed and leapt with the mouse.

The water here is a short recovery to the last bank at no cost in health or money. Swimming in the falls is still open design work. Physical controller feel, high-refresh play and first-time readability need human playtests.
