# What makes the trip worth taking?

Movement research for First Light. The test below uses [Soundings, 0.9](https://github.com/justinfaubert/highwatermark/tree/e80184f). The mill crossing is a pitch for [the Mill of Small Hours](two-hours.md#the-mill-of-small-hours). It has no bearing on the fate of a god or a relative. Minor mechanical spoilers follow.

**Give the player somewhere to land when they do better than we expected.** In a test with the real jump and collision code, adding a dash to the sail sent both heroes clean over the intended reward and back to the floor. A single extra drying line turned the overshoot into a third route. No movement tuning required.

## What you can play on the Tile Sea

The real 0.9 rooftops had a similar problem. A westward jump from the highest ridge, a second kick, a sail and a dash could carry either hero under the wheel and all the way down to the starting roof. The [Fontes balcony](../game/40-roofs.js) in this pass catches the long return and leaves one ordinary jump to the wheel. The line holds something different for Celia and Silvio. You can inspect it without the sail by dropping from above.

After the web build, run `node tests/first-light.cjs --web --laundry`. Four keyboard journeys from the title carried the current from the fort, reached the washing and powered the roof car. Both heroes passed at 4:3 and 16:9. From a standing start near x 1450 on the ridge, hold Left, jump, kick again after one third of a second, hold Up and dash at 0.625 seconds from takeoff. These are sample inputs. The standard [First Light run](../tests/first-light.cjs) still checks the route across the intermediate roofs.

## The laundry crossing · a possible mill route

A wet sheet rises out of the culvert. It disappears into what looked like a wall. Five seconds later an empty basket comes rattling back down. Now the player knows that somebody works up there, something opens, and the trip goes both ways.

1. **Follow the washing.** Walk to the low gallery. A worker leans on the clutch to lower the empty basket. See the open shutter from underneath. Ride up on the next cycle or work the clutch yourself. A safe public route works without the sail, the cat, a particular watch or a living enemy.
2. **Cut across.** Swim out of the culvert, breach, kick once in the air. Coast under the high shutter with Tesa's sail or dash to the same landing. Reach the clutch on the upper side. Release the service stair for the return. The view through the open shutter shows where the payroll lift goes. Let players see it in motion before anyone explains it.
3. **Go too far.** Keep the sail open and dash. Land on the drying line carrying another house's washing. The frayed blue selvage here matches a patched apron back at the Bell. The owner has a use for the return trip. Offer a paid delivery with a personal consequence, perhaps a worker can finally leave the counter before the watch changes. Keep that a proposal until we know whose shift matters.

First visit earns a way through. A practiced return saves time. The long jump finds out who the mill works for. A miss should cost a few seconds of movement. Let a low release lead back into moving water, with an easy place to turn. Keep the dry stair out of the splash. Players who found the long jump first still need access to the clutch from above.

### The movement experiment

I stepped the built 0.9 game in Chromium, with animation frames suspended, actors cleared and temporary one-way platforms in the Viaduct. Two layouts × 352 input combinations, one **first grounded frame** recorded per trial. These are deterministic coverage counts, with no human players. Each range is the distance in game pixels from the launch to the first footfall in layout B.

| After the air kick | Celia | Silvio | First landing in A | First landing in B |
| --- | ---: | ---: | --- | --- |
| Coast unaided | 428–509 | 453–534 | Low gallery | Low gallery |
| Open sail | 557–675 | 607–732 | High shutter | High shutter |
| Dash | 658–673 | 693–700 | High shutter | High shutter |
| Open sail and dash | 934–975 | 1081–1088 | Floor | Far line |

All 88 launches in each row reached the indicated surface for each layout. In A the last row travelled 1,276–1,317 px for Celia and 1,437–1,444 px for Silvio before hitting the floor. In B the far line caught all 88, leaving the other 264 landings unchanged. The two heroes land close to opposite ends of the high shutter across these tests. Avoid placing a guard at either edge.

**Reproduction.** Use the injection method in [the balance checks](../tests/balance.cjs), a fresh story start for each trial, and the fixed 120 Hz update in [the movement code](../game/02-motion.js). Set the spurs flag, choose the sail flag, enter the Viaduct facing right and replace its platforms in memory.

- A uses the triples (left, right, top) of (0, 2880, 583), (305, 675, 536), (626, 846, 380). B appends (905, 1345, 420).
- Put the feet at (91, 500) in dry air with zero grace and no air jump spent, horizontal speed +210 or +370 and vertical speed −735. This models a swimmer **already clear of the water**. The test excludes the breach, local flow, wall collision, moving scenery and combat.
- Hold Right and Up from the beginning, with no Up press edge. Press and hold Jump at one of ticks 24 through 45 inclusive (0.200–0.375 s). Test each timing with and without a single dash press at tick 75 (0.625 s). Tick zero is the first update. Repeat all cases for each hero with the sail on and off. Stop on first ground contact. Round the horizontal displacement to the nearest pixel.

The dry test gives a blockout, with obvious limits. Try real entries next, in both directions, including an early jump release, a late turn, low speed and the boosted shaft exit. [The Racing Knot](../game/18-liria.js) rewards a second kick upstream, with its push restricted near the surface. Teach the rhythm on the approach. Never require the bonus at the lip. [Mara's cup](../game/25-enamel.js) already lets a swimmer take a current elsewhere. Let a sideways pour carry loose cloth through the shutter ahead of the hero, so even an unsuccessful experiment reveals its destination.

## Six recent metroidvanias, six different lessons

| Observation | What to try in Santa Liria |
| --- | --- |
| **Hollow Knight** (2017). Team Cherry cited Mega Man X when explaining immediate horizontal response, cutting ascent on release and stopping vertical motion on a dash. [Developer interview](https://gameinformer.com/2018/10/16/the-making-of-hollow-knight) | Keep dry starts and releases sharp. Give the coat, hair and rear foot follow-through. Reserve the long deceleration for the swimmer. Measure the first frame of input response separately from the final frame of the pose. |
| **Ori and the Will of the Wisps** (2020). Bash launches Ori using a lantern, enemy or shot and redirects a shot the other way. Light Burst supplies a portable launch target. [Ability breakdown](https://www.pcgamer.com/all-ori-and-the-will-of-the-wisps-abilities-best-skills-map/) | Put a public spillway at the first crossing. A player who understands the flow can bring a current to a second crossing. If enemy fire helps an expert cross, keep that second solution available after the fort is quiet. |
| **Metroid Dread** (2021). A slide off an edge can lead directly to a jump over a gap. The map can highlight matching icons for doors or blocks already identified. [Nintendo's advanced tips](https://metroid.nintendo.com/dread/news/metroid-dread-report-vol-11/) | Let the grace period survive the change from sliding to falling. Give an observant player a way to find a type of mechanism they have already seen. Keep unseen rooms secret. |
| **Prince of Persia · The Lost Crown** (2024). Shadow of the Simurgh preserves a position and movement for a later return. Players can also pin images of puzzling locations to the map. [Ubisoft's guide](https://news.ubisoft.com/en-us/article/e1SD5gR3TWqk5GPAjWHSz) | Try a voluntary field sketch. Rebuild the view from a room, position, watch, observed mechanism and current direction. Persist the observed state so a later tide change does not erase the clue. Compare against a screenshot before investing in storage. |
| **Animal Well** (2024). A disc serves as a moving platform and draws dogs into a game of fetch. [Interview with Billy Basso](https://www.gamesradar.com/games/exploring-all-avenues-metroidvanias-thrive-on-mystery-and-discovery-but-what-does-the-genre-have-left-to-reveal/) and [play account](https://www.gamesradar.com/games/animal-well-review/) | Ask who else wants the tool's effect. Peanut might follow a drifting cork because it bobs, then lose interest when it lodges. Let the drifting object remain legible when he is across town. |
| **Hollow Knight · Silksong** (2025). A jump from a ledge can cut the climb short. Crests change attacks and their reach. [PlayStation's mechanical overview](https://blog.playstation.com/2025/09/09/hollow-knight-silksong-8-ways-it-evolves-the-side-scrolling-formula/) | Test a hand catch within 12 px of a marked lip while descending toward it. Try eight ticks of buffered Jump to vault, Down to pass through. Preserve the wall jump. Compare the same ledge in two pairs of shoes before promising a new equipment class. |

## What a large world can do in two screens

- **Let descent be a skill.** In [Elden Ring](https://en.bandainamcoent.eu/elden-ring/news/elden-ring-starter-guide-tips-know-playing-the-game) a mounted rider can use a spiritspring to get up a cliff and to land safely from above. Let the mill outlet catch a returning diver. Show spray on both sides of the cut so the player can predict the catch.
- **Keep control between verbs.** Guerrilla describes chaining a [grapple launch, Shieldwing glide and aerial strike in Horizon Forbidden West](https://blog.playstation.com/2021/10/25/horizon-forbidden-west-master-aloys-new-abilities/). Test the equivalent while aiming backward with the mouse or right stick. Shooting across the wake should leave the landing under the movement hand's control.
- **Let the player accept help.** [Dragon's Dogma 2](https://game.capcom.com/manual/dd2/en/ps5/page/4/7) lets the player act on a pawn's suggestion with a contextual command. Let Peanut notice a sound, pause and choose whether to investigate. A player who follows can solve the problem early. An ignored cat resumes his day.
- **Give travel an opportunity cost.** [Kingdom Come Deliverance II](https://www.pcgamer.com/games/rpg/kingdom-come-deliverance-2-turns-boring-fast-travel-into-a-thing-of-beauty/) keeps time, needs and possible encounters in fast travel. A boat ride can put the player beside a passenger during a handover. Avoid routinely interrupting a paid trip. Give a reason to walk back after arriving by boat.
- **Make a viewpoint useful to the eye.** [Assassin's Creed Shadows](https://www.ubisoft.com/en-us/game/assassins-creed/news/4GKS1MvpHS3f7ebKWfxHmt/assassins-creed-shadows-deep-dive-into-exploration) lets players observe and mark things from height. Clear the visual noise immediately behind the Tile Sea silhouette. From a still position, show a basket rising, one lit opening and where the cable vanishes. In 4:3 the far line begins close to a full screen away. Give the same clue before commitment via a look-ahead or the moving wash. Widescreen can show more of the destination.

Two adjacent adventure games are useful checks. Nintendo used [triangular landforms in Breath of the Wild](https://www.gamedeveloper.com/design/enjoy-a-bit-of-fresh-insight-into-how-nintendo-built-i-breath-of-the-wild-i-) to give a choice of passing over or around an obstruction while concealing the next view. A sheet can hide a neighbourhood as effectively as a mountain. In Ghost of Tsushima, [birds and steam identify different destinations](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/). [Sucker Punch also added map guidance late](https://gameinformer.com/2021/05/20/more-than-just-dots-on-a-map-the-challenges-behind-open-world-game-creation). Offer a remembered clue on request when the environment alone fails.

## How to tell whether curiosity paid off

A [254-participant experiment by Gómez-Maureira and colleagues](https://doi.org/10.1145/3474698) found that spatial design could encourage investigation, with results sensitive to explicit goals and participant compensation. Some players [expected a response to their detour](https://liacs.leidenuniv.nl/~plaata1/papers/_CHIPlay21__Shinobi_Valley.pdf#page=27). This was a short 3D research game. Payment to study participants tells us little about the right price for a sprat.

Give each strong invitation a specific answer. A pulley changes a journey. An apron identifies a person. A worn pair of soles carries a maker's name and changes how a landing feels. Repeating the same coin bundle behind all three teaches players to value the shortest path. Ordinary scenery can stay ordinary. Reserve the most conspicuous motion, wear and contrast for things that answer back.

For the first six blind visits, split starting heroes and viewport shapes. Keep the first run free of coaching. These are design checks, with a small sample.

1. At the first pause, ask what is moving and where it might go. If most can only name the HUD prompt, remove one competing highlight before adding text.
2. Log the intended landing, actual landing, reason for missing, seconds to retry and whether the player tries again voluntarily. A beautiful accidental crossing needs a chance to become deliberate. Offer a second run with audio muted.
3. Come back a watch later with a different loadout and Peanut elsewhere. Check the route both ways with the patrol present and gone. Confirm the dry solution after a save and reload. No compulsory waiting for the cat or an enemy respawn.
4. Ask the next day how to get back, who worked there and what the player would try with the cup. A correct sketch of the route or a specific experiment is more useful evidence of attachment than the percentage of rooms visited.
