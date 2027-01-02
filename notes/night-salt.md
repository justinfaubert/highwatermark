# The salt comb

## Playtest

Start in the Low Choir or swim in through the Arsenal outfall. At the first kitchen on Widows’ Road, ask Nuno about night salt. This puts the three teeth on the local chart. Follow Galván’s pipe down the left side of the first shelf. Curl right just past the underside at Boiler Steps. In sheet coordinates the tips hang at x 928, 1353 and 1778, about y 3893.

Sound with V, RB or Bell under either end. Catch the first falling crystal with your body. Kick after the next two. The nearer end drops first. If every shard breaks you can ring again. One successful catch commits this watch’s crop. The bonewright below the shelf hears the note. Watch its claw and the current before committing. The sounding cuff shows where each crystal will break and when its weight will strike the pin. It also points toward air earlier.

To keep any loose salt, swim back up around the left edge to the Arsenal outfall. Loose salt draws hunters and drains the tank faster in deep water. A death in the Choir saves two sealed pockets, or three with the [salt sleeve](salt-sleeve.md) fitted. A retry or an emergency lift to the pier gives a warning and defaults to staying put. The old beds, harvests and creature drops still work. Roque buys salt at eleven a measure or takes two for the air coil. Read the journal when the second measure lands and compare Amadeo’s offer at the Lido.

With salt in hand, ask Nuno what it does. Tasting is optional and costs one. Ask again while you can hear Galván, then once the sound dies out. Try cutting a winding claw when the rings go gold. Let the effect end near a bell on the first dive. Try it again a long swim from air.

## Implementation

The only inventory is the saved catch bag. `nightSaltCount()` reads it anywhere and `takeNightSalt(n)` rejects a short bag or an invalid request. A watch and three capture bits keep a save in mid-fall honest. The effect follows simulation time for 24 seconds of hearing and 14 seconds of short breath, including time spent outside the Choir. A menu pauses it. The effects themselves are local to the Choir. Extra air cost there is 28% per loose measure, capped at 100%, plus 64% during short breath. The emergency lift, retry and death rule applies inside the Choir. Normal travel keeps the whole bag.

`tests/night-salt.cjs` stages both approaches and swims the sequence in opposite directions with a save after the first catch. It also checks a total miss, regrowth, both ways out, cancellation, a staged death, spending, debt, the cuff draw and malformed saves. Run with `CHROME=/usr/bin/chromium node tests/night-salt.cjs --web`. In a separate web build it passed for both heroes in both widths, as did low-choir, choir-motion, choir-beasts, choir-crossing and narrows-swim. The next useful playtest is a blind run on a real controller. Check whether the stagger reads before Galván’s pipe and the claw compete for attention, and whether a riskier third measure changes the return route.
