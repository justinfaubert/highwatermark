# Fort Serein · The price of salt

Look up from the salt pans and you can see the same moon that the cooks see through the skylight of the Lower Bell. Two flights up, the tax office keeps its best jewel in an open pan. A little salt in your pocket is worth more here than a sword.

![The scales and the two separate patrol decks](weigh-house.png)

## Playing the watch

The first patrol faces away from you. Close the distance on foot, hold Down before the last noisy steps, then hold Use when the prompt appears. The grip is a commitment. A hit, a dash or letting go early will break it. Pull away from the sentry’s facing while holding to draw both figures back. Look for a blue sash before committing to a struggle in another patrol’s path. A witness can spot the pair even in cover.

| Opening | How it works |
| --- | --- |
| Back turned | Approach within 78 pixels on the same deck in a crouch. The hold takes 0.77 seconds on a regular guard. |
| Falling | Be within 55 pixels horizontally and 32–170 pixels above the guard’s feet on descent. The hold takes 0.88 seconds and the landing carries further. |
| Coins | A guard examining the first coin gives up 0.17 seconds of resistance. A second within eight seconds makes the guard wary. |
| Whistle | The captain needs 1.19 seconds. Start during the 2.5 seconds of surf at the end of the 9.6-second cycle or cut the inner line. If the reserve has already arrived, the whistle no longer matters. |
| Rescue | A guard close enough to a visible prisoner can spend 1.65 seconds untying them. Get behind the rescuer or hide the prisoner first. A freed prisoner counts as active again. |
| Alarm | A warning call lasts 1.04 seconds for a normal witness or 0.78 for the captain. Interrupt with a charged hit. Leaving while the call is underway lets it finish. Each yard can summon one reserve. |

An alerted guard follows the last location they saw or heard. A blue crate hides a crouching player at a distance. The top patrol can fire through a gap during a fight. The warning line stops tracking for the last 0.24 seconds. Frontal light hits against a committed thrust do reduced damage. Dodge through, return a dart, or release a charged shot. If you have the low fork, hold Down while dashing to keep its blade sheathed.

An empty cup can catch the surge on the lower quay of the Salt Pans. Crouch and press the coin button while the surf is up. The same command with a loaded cup throws water along a ballistic arc. Aim along the deck using the mouse, stick or facing. The strength of the stored current sets reach and soak time. A dimmed lamp only reaches 91 pixels. Hearing still works, and a guard may step out of the arc. A current from the submerged galleries works here too.

## Treasure and repercussions

| Find | Consequence |
| --- | --- |
| Locked chest above the entrance | Felt soles, silent landings, a faster crouch and 40 G. |
| Salt parcel or left pan | Replace the Pelican Eye on the right pan. A bare theft can trip the reserve. Cutting the cord also disarms the trap. |
| Pelican Eye | Each returned dart that hits restores 11 Bell charge. Every third return heals one heart. |
| Charter | Secure both yards and choose the fleet or kitchen at the desk. The treasury pays 170 G once. |
| Neither bell rings | Add 80 G and the white mantle. Kick off the outside walls of dry Arcade galleries. |
| Ten quiet captures, no sightings, no bells | Add 100 G from the payroll. A perfect charter totals 350 G before the locked chest or any coin distractions. |

The fleet doubles Nico’s net dividend from 9 to 18 G for each new qualifying route after investment. The kitchen absorbs one point from the first wound on each new hostile room entry. Both choices reopen the salt boat to the Orpheum after you have visited it. Return to Inez on the lower quay, Nico on the platform, and Alma at the scales. They have different reasons for wanting the fort open.

Inez has found a petition for a night when the two seas touch. The signatories have homes on both sides. Alma remembers a contract under which a keeper can take Vesper’s burden for one night, at the price of forgetting a face. These are accounts from the residents. The other city, the contracts themselves and an encounter with Vesper remain future work.

## What the tests prove

- [The ghost run](../tests/ghost.cjs) uses the same timed keyboard inputs for both heroes up to the vote. It clears all ten in about 20.4 seconds, reaches the captain under the surf and verifies both votes, the mantle, the payroll and the trip home. This is an optimized path with precise aerial catches. A first visit will likely take longer.
- [The connected campaign](../tests/campaign.cjs) carries both heroes from the fort through supper, the mailroom, the hidden spring and the Regent. Each hero visits all 40 map cells.
- [The assault](../tests/assault.cjs) starts from the title, attracts both reserves and clears all twelve with charged rounds, deflections and melee. It checks fire from above and returns after the vote to verify the treasury cannot be claimed twice.
- [Staged cases](../tests/serein.cjs) exercise the edge conditions in a temporary browser build. They cover hearing, sight, misdirection, prisoner rescue, extinguishing a lantern, wall kicks, rewards and a mid-grip save. The build players receive contains no test hooks.

In 0.6 the patrols operate on assigned decks. They investigate and can provide covering fire across decks under alarm. They cannot chase the player up a rail. Entering a yard sets surviving patrols back on their beats. Captures, prisoner locations, alarms, cuts and loot persist. Saving on the plan preserves the active simulation including the position within a hold.

The [0.7 update](changing-watch.md) adds pursuit between decks and persistent rosters across doorways.

## Art and sound

The two backgrounds are original ImageGen plates. The runtime registers them against separately drawn decks, a working alarm line, lanterns and cover. See [the Salt Watch](salt-watch.md), [hero poses](sneak.md) and [Moon on the Scales](serein-music.md).

### [Salt Pans](../assets/bg/saltPans.png)

Make an original lush hand pixelled wide 2:1 panoramic game background for a 1992 European fantasy computer action platform game. Amiga 500, Deluxe Paint, gorgeous bold pixel clusters, cold copper-gradient sky bands, subtle dithering, nocturnal jewel tones. FORT SEREIN, the salt gardens of a vast and slightly surreal 17th century Atlantic island fortress. Sheer monumental faceted pale pink geometric salt cliffs over a sea of lilac evaporation pools at night, enormous salt-encrusted sea fort with round battlements and whitewashed terraces and narrow red standards built on them. Its astonishing giant stone pelican-shaped watchtower in the middle distance: a colossal precisely carved, white, long beaked seabird perched on a round bastion, bearing a brazier of red fire for a crown. Behind it a single large silver moon framed in pale violet torn clouds, sky of petrol and deep ultramarine with scattered stars. On either side blue-black stone walls with glowing narrow vermilion slits and tiled arch openings, rickety tarred salt crane silhouettes, taut ropes, thin masts of moored ships, tiny warm window lights. Unmistakably hand-pixelled, moody, evocative, crisp stepped lighting. This is the BACKDROP with WALKABLE GROUND of a strict side elevation side scroller. Lower 2/3 very dark navy and cool enough that foreground figures can stand out. Very flat, absolutely uninterrupted line of thin blue stone quay runs across 100% of the width at exactly y=84 percent from top. Empty space above quay for player to walk. Below quay is black-blue water, small broken cylindrical pilings, tide marks and iridescent ripples in the bottom 16%. No foreground vertical obstacles, no platforms above quay. NO figures, NO people, NO writing, NO lettering, NO UI or border, environment art only. Grand and strange and beautiful.

### [Weigh House](../assets/bg/weighHouse.png)

Original 1992 European computer Amiga action game art, wide 2:1 panoramic pixel art background. THE WEIGH HOUSE, interior of a gigantic sea fort at night where stolen salt and gold are weighed on an impossibly enormous balance, solemn like an Egyptian temple. Detailed chunky Deluxe Paint pixel clusters, limited rich copper and wine red palette with patches of contrasting deep petrol, midnight blue and turquoise moonlight. Strictly straight-on side elevation 2D side scrolling game environment. In the background center one colossal beautiful verdigris bronze balance scale, two real wide low gleaming scales plates on chains, the central post a giant fantastical bird skull inlaid in glittering ivory and red stone. One pan holds a small glittering mountain of sea salt, the other a tiny glowing blood-red jewel. The pans are at 45 percent height of the canvas. Below and around lie innumerable little dark niches and tiny votives of a treasury, mystifying quantities of small steel-bound coffers and warm glinting heaps of doubloons behind iron grilles. In high arches above the scales there are slender red hanging votive banners with ivory pelican emblems, and a slanting beam of golden light through an enormous stained glass rose window broken into jagged edges. Very dark moody deep shadows in the lower half for foreground figures to read clearly. An entirely unbroken horizontal line of a thin marble tiled floor runs from left edge to right edge at exactly y=84 percent from top. Below is a dark cutaway basement and stone water outlet arches full of dark, blood red sea water reflections. All playable foreground space above the floor is empty. No vertical foreground obstacles or additional platforms. No perspective. Exquisite 16-bit opulent and ominous retro computer side scrolling game art. No human figures. No letters, no UI, no borders.
