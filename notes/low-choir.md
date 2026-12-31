# The Low Choir · 0.30

From the first pier you can see the tip of a little brass wheel turning in the foam. Swim underneath. Two people live there, and one of them is hardly ever in.

## Into the water

For the short way in, choose a hero on First Light and press **Y** on the keyboard, pull the **right stick down** or click **Choir**. That starts an independent visit with Roque’s Tideglass fitted. Like the other visits, it leaves the disk slot alone until you save. Keep your own equipment, table rhythm and friendships by taking the long way in your existing journey. Leave the Proof House down the east stair. Dive past the scour wheel in the Arsenal. Take the submerged gate under the far eastern pier.

Pick the sea fennel on the first high landing. Look for rising gold scales in the sea. Go with them, reach right and catch the rope. Try a deep dive back down and listen. At the first bell, wait long enough to see who knocks.

| Action | Keyboard | Standard gamepad |
| --- | --- | --- |
| Stroke or push off stone | Space | A |
| Skim near the surface | Shift and a direction | B and a direction |
| Use an object | E | Y |
| Hold a rope or a creature | Hold E | Hold LB |
| Sound the water | V or underwater fire | RB or underwater fire |
| Chart | Tab | Start |
| Fittings and catch | I | Gear in the pause menu |

**Retry** brings you to your most recent breathing place or entrance. **Pier** returns you to Gaspar with what you have collected. Find the wet drawer a few steps west of Roque at the Proof House. Try taking some of the catch to Paz’s stove instead. The ingredients for broth are sea fennel and a blue mussel.

## How the coast fits together

The water runs 46,080 game pixels east from the Arsenal, 3.56 times the length of Saltwood. It is 5,760 deep. The 48 × 8 survey squares are positions within a single continuous side view. There are twelve reaches with different cuts through the seabed. Each spans four classic screens. The surface is a quick crossing for someone in a hurry. Move vertically to find the stories.

* **Spires.** Twenty-four pump plumes meet ropes above the surface. At low water try the chapel stair. On the tallest spars somebody has been keeping a log. Read the boxes after lighting the lamps.
* **Shallows.** Ray backs and shrimp beds. Work out which noises matter. Watch the pipe boat climb past the stove. Try to find the cook and the keeper on the same watch.
* **Choir.** Let a Weaver finish its work. Then see what happens if you kill one and come back. Listen to the three Psalters near the mouths after making a rhythm with Paz. A current behind the Choirmaster offers a way past. The glass shows where to enter it.
* **Ossuary.** The clock now runs on breath. Follow the hollow returns. If a bone wall answers twice, consider what else can hear you. Be careful of warm windows.
* **The floor.** The Sleeper breathes on a forty-second cycle. Beneath the Houses of Sleep, lay a hand on the stone. There is an answer. Farther east, the glass fry catch the shape of a passing sound.

## Consequences and routes · spoilers

Nuno works in the first kitchen. Galván makes four trips a watch along the same pipe. He has lost his teeth. Nuno can prepare his dinner from the diver’s catch. Carry it to the boat and take the lid back. Keep the 18 G or put it toward his teeth. The blue mark buys one meal each watch across the whole string of kitchens. A new watch renews the edible beds and salt, while purses stay empty. A bell can also serve as a checkpoint, a bed to wait for the ebb or a kitchen to spend your own provisions.

The iron ring opens a way to the Rose Yard and back. The chapel stair gives access to the bell below, and once found it can be reached from the other bells by rope. The far arch opens a way to the Outer Sea. There is a second exit there if all four lamps are lit. The lamps also set a surface current running east. A lee under the arch lets a swimmer recover from an overshoot. In the deep, the touch at the eye increases the current westward.

Bait the Bonewright against the pale partition at the Jaw. Bring the jar from the hidden bed to the wet drawer. Roque pays 24 G and recognises the hand. Fennel, mussels and night salt sell for 2, 4 and 11 G. He can instead pack two measures of salt into a wearable air coil. The spent and fitted states travel with the save. Each of the three eastern shoals rewards a timed stroke through the centre of a fresh echo. All three together return a little breath for a kick on the beat.

## Painting, simulation and test coverage

[Paintings](low-choir-art.md) · [Fitting and hands](choir-costume.md) · [Swimming and listening](choir-motion.md) · [Creatures](choir-beasts.md)

**Alt + P** in the Choir cycles the default shared grid, the 64-colour experiment and native rendering. The first two resolve the completed scene at 480 × 360 or 640 × 360 wide and double it before the lettering. The palette test uses a Canvas lookup table, 48 local colours and 16 shared colours. Compare the cuff against the water in motion. The smaller palette is especially severe in the deepest shadows. The old districts retain their own rendering. This pass uses the reports and palette study Justin supplied. No external recordings, new stems or live services are required.

* [Crossing](../tests/choir-crossing.cjs) drives actual keyboard events from the title through the Outer Sea door for both people at both widths. Two input styles, eight runs. Holding right until the final dive took about two simulated minutes. Alternating timed kicks and skims took just over a minute. All 24 staged overshoots recovered with left alone. These runs skip the secrets.
* [Motion](../tests/choir-motion.cjs) stages 192 plume and rope attempts across the tide and [hydro](../tests/hydro.cjs) measures the water and audio. [Beasts](../tests/choir-beasts.cjs) checks the holds, combat, listening, lost lane and the boss fight.
* [Coast](../tests/low-choir.cjs) stages stops to check the inputs, account, shop, bed, return routes, meal at home, glass during tea, three shoals, grid and rejection of damaged saves. Staging the stops leaves their discoverability and the complete high road for a human playtest. [Proof House](../tests/proof-house.cjs) covers fingertip alpha, mixed outfits, hand contact, the pressure line and the glass in play.
* The existing 66-cell expeditions exercise the original campaign. They skip this optional coast. A direct visit gives no estimate of the length of a first exploration.

The next test is whether a player finds the first kitchen unaided, recognises a safe light by ear and remembers a place to return to. Check where the repeated architectural pieces give away the construction. The eastern storm has its own horizon, but the landings and brass rooms still share paintings. Silvio and the residents still need more painted movement. Keep the old wardrobes, mixed-clothes transitions, actual Steam Controller feel and the soft walking zoom under review. Leave the Sixth Lock and Vesper unresolved.
