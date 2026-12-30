# The first stride after the fight

*A movement study for the Saltwood. The measurements below come from [High Air 0.17](https://github.com/justinfaubert/highwatermark/tree/e660e907be4aeb7bc6619f75fa6280be990ab76a). The design experiments are proposals. See also [the character study](character-in-motion.md) and [the earlier exploration research](traversal-research.md).*

**A player who starts a cut in the air should be able to finish it on the road.** The runner can land on the front foot, carry the blade around the outside of the knee and be on the back foot by the time the sash catches up. Give the player that first stride to decide whether to press on, turn, or go up again.

## How much time is there for a fight?

I ran **484 flights** in the previous build, varying just the instant of release from the first long vine east of the hive. Holding the same direction produced three distinct outcomes. Here's how long each runner stayed on the vine before leaping, measured in ticks at 120 Hz.

| First contact after release | Celia | Silvio | Time in free flight across both runners |
| --- | ---: | ---: | ---: |
| Boots hit the low road | 24–72 | 24–71 | 0.69–0.96 s |
| Hands catch the lip of the moss bank | 73–96 | 72–94 | 0.69–0.80 s |
| Boots land on top of the moss | 97–144 | 95–144 | 0.74–0.92 s |

At **0.50 seconds** on the vine both runners landed running on the road. At **0.70** both caught the lip. At **0.90** both cleared it. At **0.60** Silvio caught the lip and Celia passed underneath. Either can get through. That small difference matters if a level designer puts a sentry in the one place they expect every player to land.

Even the longest of these flights is shorter than [the previous grounded three-cut sequence through recovery](high-air.md). If the player misses the bird, let the ground arrive on schedule. If the player hits, that contact can provide a little more time. A heel strike can give back height, a cut can carry a light opponent forward, and a landing can supply the last step of a turn. A player who chooses the low road should still have a good fight.

<details>
<summary>How to reproduce the control run</summary>

Build the linked commit with `python3 build.py --web`. Use Chromium with the frame clock paused, the test hook from [high-air.cjs](https://github.com/justinfaubert/highwatermark/blob/e660e907be4aeb7bc6619f75fa6280be990ab76a/tests/high-air.cjs), and one `update(STEP)` per tick. Begin a fresh First Light run and use `arrive('wood',4750,628)` to fix the approach. Hold Right and Use from the first update. Count the first update that starts with a grip on vine 13 as tick zero. At tick N, release Use, press Jump and keep holding Right and Jump. Stop at first grounded or hanging state. Measure elapsed ticks from the release update to that first contact. Repeat with N from 24 to 144 inclusive, both heroes, both widths. The two widths gave identical contact ranges. The measured contact heights under the boots were 628 and 324 in world coordinates. A hanging state counts separately even when holding Right would complete the climb.

This is a controlled sweep of one approach. A different arrival speed, wind phase, aerial turn, attack or second catch changes the outcome. The counts describe the sampled inputs and say nothing about how often a human player will land on the moss.

</details>

## Eight metroidvanias to study in motion

The middle column describes the referenced games. The right column gives a specific experiment for our game.

| Game | Watch for | Try in the Saltwood |
| --- | --- | --- |
| [Rusted Moss · Happysquared](https://news.xbox.com/en-us/2024/06/20/rusted-moss-mixes-physics-with-creativity/) | Recoil adds momentum alongside a physics-driven grapple. The team left room for players to find unexpected paths. | Give a later pistol a single strong kick. Shoot backwards as you clear a branch. A good shot should extend the leap past the obvious perch. Check what catches the player on the far side. |
| [Bō · Chris Stair](https://blog.playstation.com/?p=394058) | A descending strike can bounce the character and restore a jump. The glow tells you another jump is available. | Give a clean heel strike modest damage and enough lift to choose the next line. Let a second target extend the route. Check whether one stalled enemy can sustain the entire trip. |
| [Metroid Dread · Nintendo](https://metroid.nintendo.com/dread/news/metroid-dread-report-vol-9/) | A running counter becomes a damaging Dash Melee. Some early creatures fall in a single pass. | Put a vulnerable target along a natural arc with open ground beyond. A successful cut should show the next two strides at speed. Save the enemy that demands a pause for the next approach. |
| [Prince of Persia: The Lost Crown · Ubisoft](https://news.ubisoft.com/en-us/article/7jgsjVcfOTfZVKiT5496sG/prince-of-persia-the-lost-crowns-mount-qaf-is-filled-with-surprises) | A slide under a defence, a launch, an airborne juggle and a slam each change position. The team also [varied the rhythm of successive obstacles](https://news.xbox.com/en-us/2024/01/17/prince-of-persia-the-lost-crown-builds-on-raymans-platforming-legacy/). | Try a long swing, two quick touches, then an uninterrupted descent. Leave space for the player to pick a landing while the opponent is still falling. |
| [Hollow Knight: Silksong · Nintendo](https://www.nintendo.com/jp/topics/article/e374d91a-bb5d-4a86-9c91-9361ca3b4cc2) | Hornet spins, dashes and attacks out of a jump. [Opponents can feint, retreat and counter](https://blog.playstation.com/2025/09/09/hollow-knight-silksong-8-ways-it-evolves-the-side-scrolling-formula/). | Give an experienced flier one visible wing fold before it drops below a horizontal cut. Let the player bank the next input, delay it or aim down. A bird that tracks the blade after commitment would make the lesson impossible to read. |
| [Guacamelee! 2 · Drinkbox](https://blog.playstation.com/archive/2018/07/24/luchador-platformer-sequel-guacamelee-2-gets-a-ps4-release-date) | The chicken form has a combat repertoire. Its shot and slide each open particular obstacles. | Let the same heel that strikes a helmet drive a worn wooden peg into its socket at the Mill. Show the head, grain and loose fit of that peg in silhouette. |
| [Laika: Aged Through Blood · Thunderful](https://news.xbox.com/en-us/2024/02/28/february-indie-selects-xbox/) | A motorcycle backflip reloads the gun. The terrain determines when an opening to reload appears. | Try an optional piece of armour that winds a spring on a full turn and releases one stronger thrust on landing. Keep ordinary fighting practical in a low tunnel. |
| [Ultros · developer interview](https://blog.playstation.com/2024/02/12/ultros-dev-interview-karmic-cycles-in-a-demonic-space-labyrinth-out-tomorrow/) | A launched foe can become a projectile. The finishing blow affects the quality of what the creature leaves behind. | Let a clean strike dislodge a feather intact. A violent finish could scatter useful loose fibres. Give each a trade use so one route through the fight never becomes compulsory for every buyer. |

## Nine other lessons in timing

### What the player can see

[Jordan Mechner filmed a real run and jump](https://www.jordanmechner.com/en/games-movies/prince-of-persia/) for the original **Prince of Persia**. [PlatinumGames checked attack responsiveness and interruption timing inside a playable test level](https://www.platinumgames.com/official-blog/article/8997) for **NieR:Automata**. Put the two methods together. Mark the instant the foot touches, the lowest point of the hip and the next push from the toe. Watch at game scale, then try jumping out at each of those instants. Let the cloth finish a gesture the player has already left.

The most useful failure was in [Yacht Club’s **Specter of Torment** tests](https://www.yachtclubgames.com/blog/specter-knight-mobility-design/). Players were watching their destination. A change in Specter Knight's pose went unnoticed. An angled cue on the target helped players see what the slash would do. In our forest, test a brief reflection on a vulnerable crown. Hide it if a branch will intercept the dive. Turn off sound and ask the player to point at what their heel will hit.

### What the player meant

[Maddy Thorson describes **Celeste**](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html) carrying a moving platform's momentum for a few frames after it stops. [Nintendo and HAL describe **Kirby and the Forgotten Land**](https://www.nintendo.com/us/whatsnew/ask-the-developer-vol-4-kirby-and-the-forgotten-land-part-2/) treating an early jump near the ground as a landing and jump to prevent an accidental hover. Both cases depend on which action the player believed had just happened. Test a jump pressed a little early with Down held and with Down released. One promises a spring from the ground, the other can spend the last aerial turn.

[**Dead Cells** update 14.6](https://deadcells.com/patchnotes/14) let a roll during a stomp avoid high-fall stun for the duration of the roll. In [PlatinumGames' interview about **Bayonetta**](https://www.platinumgames.com/official-blog/article/6421), Saurian Dash explains how Dodge Offset lets evasion mingle with a string of attacks. Try preserving the next cut across one well-timed dodge. Keep the dodge's protection short enough that a late second threat still matters.

### What the player earned

[**Rollerdrome** rewards varied skate tricks with ammunition](https://blog.playstation.com/?p=367927). [**Neon White** lets a player jump off the blast that clears an enemy group](https://blog.playstation.com/?p=372564). In our first encounter the resource worth winning is distance. Aim for the point where a player who could have killed the bird from the ground deliberately leaves it alive until the return trip, having seen a higher route they could reach with one good bounce.

## The test that matters

Run the same stretch twice. On the first pass, ask where the runner will land. On the second, ask the player to change that answer halfway through. Keep a way back once the bird is gone. Then reverse the route and let them choose whether to fight again.
