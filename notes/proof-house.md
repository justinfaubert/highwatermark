# The Proof House · 0.29

Roque makes an instrument he can no longer set by feel. Work for him once and the next swim should change. Bring the instrument home and see what happens to the water in an ordinary jug.

## Playing the visit

On First Light choose Celia or Silvio. Press **F2**, press controller **Y** or click **Proof**. This begins a visit without replacing a save. To bring the reward into a continuing journey, enter the shop on that journey. In Plaza de la Luna look between Teo and the Arsenal stair. From the Arsenal, look between the plaza exit and Gaspar. The two doors join up.

- **V** or **RB** switches between a view of the room and a camera that follows at 2.51 times the scale. Try walking and stopping beside the bench and the sea arch. The same control works at Paz’s. The view resets when you leave.
- Speak to Roque under the green lamp with **E** or **Y**. Choose the job. Release the button, then hold it to reach. Let go halfway to withdraw. Move to break away. As soon as his fingers meet your palm, you have custody of the glass.
- Once he lets go, hold **Up** for a portrait in the light. Hold **Down** for both figures from head to toe. Let go to bring the prompts back. Tap **E** or **Y** to leave.
- Walk left to the chain. Use it. Hold **E**, **Y** or the primary mouse button to pull. Let go when the needle is inside the gold. Wait for the return stroke. Do it twice, first shallow and then deep. A missed pin costs time. A successful pin survives a trip outside.
- Pass it back at the bench. The first payment is **12 G** plus the Tideglass. Wait to see what he does after he checks it. Look at the hull beyond the bench. Another order becomes available on the next watch. Its two bands are narrower and it pays **6 G**.
- The east stair takes you to the Arsenal. Blue scales travel with the local current. A pair of gold trails marks a live pump. Swim up between them. Stow and refit the instrument in Gear to feel what you now know.
- Back in the plaza, visit the blue door. Wait until Paz sits at the table. Wear the glass and tap **Down** a few times with uneven pauses. Watch the cloth beneath the water jug while she answers. Try the same table another evening.

The **O / LB** Supper shortcut starts a separate visit, so take the walk back through the plaza if you want the glass at table.

## How the scene works

[The job](../game/98-proof.js) advances on the ordinary 120 Hz clock. The only wage event is contact on a proved return. Progress, active work, approach, reach, pins and payment survive the portable save boundary. Old journeys acquire an empty ledger. The existing gear flag and the shop's payment record must agree. Holding the confirm button through a choice cannot take something by accident. Movement during a pull cancels the attempt. A fresh release while in the band sets one pin.

[The exchange](../game/98-proof-art.js) has a single shell and three pivots on each reaching arm. Each actor's arm length determines the point where Roque stands. When the arm is still, the ring belongs at the pinch and the shell rests on the palm. On the first sale the lens is checked and handed back. The ownership event is already settled if the player steps away during that inspection.

[The elbow and wrist](../game/98-proof-joints.js) sample a small strip of the original painting. The two sides of the bend open at different rates while the palm holds its angle. [The old line performance](../game/97-pull.js) uses 62 mapped exposures. Partial pulls retrace the outward take. A full pull unlocks the separate release. Silvio has his own closed grip and articulated return. Refer to the [art record](proof-house-art.md) for the plates.

[The near camera](../game/50-near.js) preserves the town's side view. The pier, arch, worktop and people provide separate depth cues. Inverse projection keeps touch targets under the pointer. Seated framing gives both people room. The guest and host now sit about 46 pixels off the tile. The cup, spoon, shadows, footstool and tabletop share the new height.

[The fitting](../game/98-tideglass.js) samples the existing field, including eddies, the scour and the borrowed cup. The pump window shares the movement code's reach calculation. The same little shapes at supper follow the real knuckle and spoon timings. Stowing the glass silences that reflection without changing the rhythm Paz remembers.

## Verification

Build with `python3 build.py --web` and run `CHROME=/usr/bin/chromium node tests/proof-house.cjs --web`. Repeat with `tideglass` and `at-table`. Run `python3 build.py` and omit `--web` for the self-contained edition. Build `--stream` before running `tests/stream.cjs`.

The workshop test follows both heroes at both widths through the title, the bench, both exits, a failed pull, resumed work, saves on each side of the payment and a later order. It checks the actual painted endpoints, the close camera's pointer transform and the exchange across the kitchen cloth. The fitting test checks the effect of stowing it and changing pump conditions. The kitchen test measures elbow, wrist and cup contacts. The campaign expeditions have separate coverage.

## Where it still shows

The camera can travel continuously, but the figure changes drawings at the bench. The counter uses the pearl suit and Silvio's white shirt across wardrobe choices. Celia uses her earlier white blouse and skirt at the chain. The sleeve, neck turns and idle hand need a human eye in motion. Test the first and last steps from either side. Check if a player discovers the second use of the glass without a hint. The next useful step is to follow an object through a change of hands at walking speed, with a visible place to put it and take it back out.
