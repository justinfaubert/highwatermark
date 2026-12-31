# A Place at Table · 0.28

Paz can remember a rhythm the player invented. Make it uneven enough to recognise the following evening.

## A visit

- Select Celia in **First Light**. **O** or **LB** starts a separate, unsaved Supper visit. **B** still changes the lens. For the long way in, **Q** or **X** starts the walk home from the Mill. The invitation also works in an ongoing journey.
- Use **E** or **Y** at the oranges beyond the stove, then at the grate to the left. Do this while Paz is cooking to hear what the same smell brings back for two people. On an earlier visit you can light the fire before she comes upstairs. Bring Belén’s rose to the blue tumbler for another memory.
- Approach the chair nearest the window from either side. Use it once to sit, again to share supper. The label fades. The table still works. **Up** lifts the tea. Pause with it at your lips or move to stand early. Walk away and the chair stays out. Choosing **Push the chair in** takes longer.
- During supper tap **Down** at least three times, with less than about two thirds of a second between taps. Try two quick taps and a late third. Put the controller down. Paz answers on the bowl, then laughs. Try again once she nods off.
- Return for another supper in **the same journey**. For a quick return, stay until Paz nods off, leave through the balcony at the left, then use the blue door on the plaza and wait until Paz comes home. Sit early and share supper while she's still cooking to wait for her. This time let her start. If closing the game first, save the visit through the register and use Continue. Starting Supper from the title creates a fresh visit.
- For the running change, take the **T** shortcut. Run past Nico, release the stick, immediately reverse, walk and repeat. Keep an eye on the earring and the supporting heel.

## What the next room can reuse

[The kitchen](../game/98-kitchen.js) gives each job a place for the boots and a duration. The runner covers the remaining distance, turns when needed and can abandon a reach. [The figure](../game/96-house.js) samples the live final stride, keeps each boot on its own side and solves the arms against a moving point in room space. [The furniture](../game/98-table.js) uses that same pose. The cloth can hide the body, the hand can come above the cloth and a cup stays in the scene throughout. The chair is cut from the original kitchen. The close-up at the oranges is new artwork with camera movement and light.

At 120 Hz, crossing the pickup, release or impact changes ownership and starts the sound. The simulation owns the cup, chair, rose, peel and conversation. Repainting a paused frame cannot spend the peel again. The fire cools over 45 seconds of street time, including time spent elsewhere. Older journeys acquire a guest record, with the chair already out for saves taken sitting down.

A knock reaches the wood ten ticks after input. After 87 ticks of quiet, the answer starts with the same intervals, up to twelve taps. A new knock can take the turn back. When Paz completes an answer of three or more taps, the latest phrase goes into that journey. On another evening between street seconds 103 and 120 she can initiate it once. The room stores timings only. A save halfway through an answer remembers which note comes next.

[The walk](../game/96-paint.js) uses one painted head, pinned at the earring. The shoulders return to the open drawing over fifteen ticks while the feet finish braking. Movement speed, stopping distance and collision are unchanged. The pearl costume gets the painted kitchen performance. Other clothes and Silvio share the contacts through their earlier figure art. The Lido still needs its own pass.

## Checks and next playtest

Run `python3 build.py --web` and `CHROME=/usr/bin/chromium node tests/at-table.cjs --web`. Repeat for `open-stance`, `blue-hour` and `fish`. Build with `python3 build.py` and omit `--web` for standalone testing. The kitchen check covers real title inputs, held movement on approach, opposite entries, a legacy seated save, interrupted tea, both sides of prop transfers and the timing of a remembered answer. The [water study](little-mouths.md) separates the working yard from the proposed room.

Watch the frame where the last walking step becomes a reach, especially from the right. Does the grip look attached when the chair moves? Does the player discover the game before Paz falls asleep? Can they recognise their own hesitation a night later? The next useful test is a paid task at a working counter where somebody else takes an object out of Celia’s hand. A cancelled handoff should leave both the money and the object on the correct side of the counter.
