# The High-Water Mark · Project memory

Read this before resuming work. Update the current build, open questions and evidence after each pass. Technical details belong in the linked production notes. The working director is Astra. Justin owns the project and playtests on Arch Linux. Claude contributes isolated experiments by file handoff when Justin chooses. No paid Claude Code session is needed.

## Where the project stands

The current build is [The Changing Watch, 0.7.0](https://github.com/justinfaubert/highwatermark/releases/tag/v0.7.0). Read [the handover guide](notes/changing-watch.md) for the latest playable work. Both heroes can climb brass rails. Sentries change beats, investigate a missing partner and pursue on ladders. Alma’s red tin connects the watch to Lio’s family and opens a second way into the Weigh House. The yard clock is local and freezes while away. Full town schedules remain a future goal. Keep the setting compact enough for the player to recognize individual people on a return visit. Depth before additional geography. The medium-term goal is a first hour worth settling into. The existing automated runs do not establish that duration.

- The [README](README.md) covers playing and building the native 960 × 720 canvas game, with a fixed 120 Hz simulation. Python 3 builds a portable offline HTML file or a static web version. GitHub main and versioned downloadable releases live at justinfaubert/highwatermark. Keep saves compatible where possible. A clean source archive should reproduce the offline build.
- The Long Arcade links the [town and its family](notes/santa-liria.md), [salt fort](notes/fort-serein.md), galleries, optional hunt, spring and Regent. Both heroes reached all 40 cells and the ending with scripted keyboard inputs at 0.6. The Seventh Floor and Night Watch are separate modes. The Service Shaft is also a direct start. Preserve both the fast starts and long route.
- Combat has directional saber attacks and returns, independent mouse or stick aim, a charged carbine, equipment, directional dashes and the screen-clearing Bell suit. The shaft adds wall kicks, breaching and a familiar. The [water](notes/swimmers.md) uses surface waves, currents, gliding, stroke timing and wakes. Mara’s cup transports a current between places. The fort can use one to douse a lamp.
- The separate lift experiment has passed checks for contact, recovery and exact save restoration. Its pressure solver is outside the production game. [Assignment 05](notes/handoffs/05-lift-listening.md) asks whether a player can diagnose the chamber by ear. Keep the lift work independent until an integration is justified.
- Run both `node tests/campaign.cjs rich secret mail fort visual` and `node tests/campaign.cjs low silvio secret mail fort visual` after building. Preserve a route to the payroll with no harm or detection and a route through both alarm reserves. Check old saves, controller, touch, real-time play and frame pacing as well as scripted runs.

## What should survive a year of development

1. **Control and mastery.** Immediate, expressive movement on land. Inertia, drag, entry angle, buoyancy, braking, momentum and a distinct swimming silhouette under water. A skilled player should be able to surf a wake, perform an intentional glancing blow or displace an object without contact. Prototype one material at a time. Test water, freezing, slipping, shattering, poison, viscous gel, embers, steam or smoke as interactions that matter in combat, traversal and puzzles.
2. **A world with inhabitants.** A small place can sustain extraordinary social complexity. Let people make and miss appointments, trade, cook, disagree, cover for one another, notice a disappearance and change plans. A stealth solution should follow from observation. A conquered fort changes work, routes, money and relationships. Make defeat and mercy distinguishable. Give people lives worth returning to after a quest.
3. **Player authorship.** Distinct Celia and Silvio stories, movement, gestures and voices. Both should look mythic. Plan visible regional armor, weapons, accessories, suits and familiars, surprising combinations and region-specific uses. Enemies can yield distinctive gear worth hunting. Preserve shops, villages, locks, hand-placed secrets and optional route changes. Containers, ingredients and crafting should reward curiosity. Make 20 gold meaningful and 20,000 gold a different kind of agency. Investment, local scarcity and ownership need consequences.
4. **Fidelity and contrast.** Original Amiga pixel painting, careful character silhouettes, authentic lettering, rich cover-art compositions, tracker music, dramatic shifts in palette and scale. Start each region with what its people need, how they live and the physical rules. Preserve recognizability across places without giving them identical architecture. Consider layers, 2.5D and true 3D geometry when they enable an experience. Evaluate a Godot/Linux port when playtesting identifies an actual browser limit.
5. **Consequences.** A hierarchy from ordinary enemies through lesser bosses and lieutenants to region-defining gods. The gods embody forces whose loss remakes everyday life. Characters are allowed to be funny, petty and practical. The distance between a small kitchen and something immense gives both their force. Do not spend that contrast on every errand.

## The Vesper decision is deliberately deferred

See [the story notebook](notes/vesper.md) before writing the character or the choice. Justin expressly wants movement, play and social systems in excellent shape first. The death and the bargain are **not** part of the current playable chapter. Neither the identity of the loved one nor who forgets has been decided. Protect the time it takes to love them.

## Deferred places and experiments

Treat inspirations as questions for original places. A bone-blue city grown around a face, an ochre procession of impossible animals, a comic technological backwater with very literal clerks, an island of nocturnal swamps, a brutal sword-and-sorcery frontier, or a geometric world of folded halls and incompatible gravities. Revisit the supplied visual references if available. A place earns its place on the map through distinctive actions, inhabitants and reasons to return.

## Open tests for the director

- Can a player predict what a sentry will investigate from the animation and sound? Does a mistake offer a recoverable decision? Does success feel like outthinking someone?
- Can one household remember an act of mercy across multiple visits without relying on a dialogue recap?
- Would a player return voluntarily for the company, an investment, a new use for an old tool or a secret visible from a changed angle?
- Continue to test the two protagonists separately. Record what worked, what humans found frustrating, and what remains provisional. Keep release facts distinct from aspirations.
