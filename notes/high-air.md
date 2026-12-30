# High Air · 0.17

![Celia between the high piers of the Wind Viaduct](high-air.png)

From the top of the viaduct you can make out a whole coast. Someone has aimed the instrument at a kitchen.

## A first run

Choose **First Light → New Game**. Try the wide view with **B**. Check the title for **High Air / 0.17**. Both Celia and Silvio can reach every new landing used in the routes below before earning the double jump.

1. **Look up early.** Hold D and E. When the first vine catches you, hold W all the way to the branch. Let the camera settle. Open Esc to see the forest in profile. Red lines are vines. The map shows the land one step beyond where you have been. Some things appear only once you have found them.
2. **Get a running start.** Down on the road, go east past the hive. Stay on the ground and keep running until you see gold coming off your back heel. Hold Space to jump. Near the top, release Space and press it again. Try changing direction on that second press. Now compare it with a jump from rest.
3. **Go high.** Climb the first long vine east of the hive. Run across its bough. Jump from the far half and keep E down to catch the higher vine. Climb all the way again. Run to the right edge, jump and turn in the air. You should be on the tallest pier. Walk east off the top and look for the brass sight.
4. **Go far.** Try those same vines without climbing. Pump with A/D. Press Space as your boots start to rise. Keep E held across the gap. Let go of Space, then tap it again when the heel lights up. Try three vines in a row without touching the ground.
5. **Come down hard.** On a long drop, press Space when falling fast for a last change of direction. Or hold S and tap Space just before touchdown. Try to hit the green crown instead of the pier and see how high you get.

One more thing to try on the way back. Above the fallen tree, turn west. There is a reason someone used to climb up there every year.

On a pad, use the left stick, Y to catch and A to jump or turn. On the old game’s map press O to export a save. Press I at the new title to bring it over, Esc to resume and R on the map to write a local slot.

## How much room does a jump need?

The old forest had nine horizontal cells and a fixed floor under the camera. Its fastest moves aimed at the next obstacle. We wanted a player to have time to change their mind halfway across.

| Saltwood | 0.16 | 0.17 |
| --- | ---: | ---: |
| Length, in world pixels | 8,160 | 12,960 |
| Horizontal map cells | 9 | 14 |
| Vines and climbing roots | 9 | 21 |
| Edges with room for hands and body | 16 | 87 |

There are 36 new landings. The highest pier rises 2,331 units above the road, a little over three original screen heights. There are two new discoveries with separate writing for each lead. The road, branches and ruined waterway occupy the same continuous space. A miss can turn into a new route on a branch below. The current at the falls still puts you back on the last safe bank.

### Research applied to the build

* **See the landing.** [Itay Keren’s camera study](https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers) discusses camera windows, velocity and choosing where the player needs to see. Here, small changes in height leave the horizon steady. On a committed fall the camera looks below the boots. The lens opens out along the road independently of the jump cycle. Near the middle the wide view covers about 1,928 × 1,084 world units. Sighting a high pier while dropping gives the eye a scale for the fall.
* **Keep the first response.** [PlatinumGames’ animation team](https://www.platinumgames.com/official-blog/article/8997) describes the importance of fine control over when one move can interrupt another. We timed the visible cut, contact and permission to act separately. A grounded three-cut sequence through recovery took about 975 ms in our previous test. It now takes about 1,175 ms with the same inputs and hit stops. Its first contact is still about 75 ms in. The rising third cut waits until the blade comes forward. The low sweep clears the floor. Damage is unchanged.
* **Try the route both ways.** [Moon Studios on designing Ori](https://www.gamedeveloper.com/design/q-a-designing-the-gorgeous-metroidvania-i-ori-and-the-will-of-the-wisps-i-) discusses testing traversal ideas and iterating on levels. Our westbound test caught a loss of speed halfway down a drop. The eastbound test exposed a short run that worked for only one hero. Both failures now inform the tuning. The road remains a way to come home without repeating the ascent.

### Weight and the moment you can break a rule

A long run builds speed for roughly three quarters of a second. A release preserves motion along the arc. Following through carries more speed than letting go, and steering back brakes. Each jump gives you one chance to turn speed into lift. You need 468 units per second sideways and time for the initial push to ease, or a descent faster than 973 units per second. Catching a vine, taking a ledge or landing restores that chance. The double jump is still a separate upgrade.

Down commits the player to a dive and saves a late jump for the landing. At the same approach speed, the test measured 1,255 units per second back up off moss and 980 off stone one tick after impact. Wood and earth sit between them. These are deliberately exaggerated spring responses at 120 Hz. The player's reward for a good landing is another decision while still in motion.

![Profiles of Celia and Silvio at matched moments in the old and new builds](poise-study.png)

Both leads still use the painted rig. Celia carries her head higher with a more open hand, a shorter walk and a lighter outline through the shoulder and boot. Silvio carries a little more weight forward. A full pull over a ledge takes about 492 ms, up from 325. A shallow vault takes about 292 ms. The thinner stems keep the red ties as a distance cue. Look for the little kick in the leaves after you let go.

### Evidence and limits

The route test walks both heroes from the opening to the two lookouts in both aspect ratios, without the spurs. It checks a save during the turn, the short approach above the dome, a three-vine chain, two aerial turns and two landing materials. The silhouette check samples 65 contacts per runner. The bank test covers 126 reachable edges per lead across four areas. An exported 0.16 save made during a swing imported and resumed in the offline release for both heroes.

These measurements catch broken routes, contact errors and lost inputs. They cannot say whether the player can read the next grip at full speed. Try an unprompted first run at normal scale, especially with a physical pad. Watch for places where a repeated pier, a seam between layers or the tiny figure at maximum distance makes a landing hard to judge. The extended acceleration and acrobatics are a Saltwood experiment. The new saber timing addresses the grounded chain. Aerial combat and the transition back into a run deserve their own pass.

## Art production

Built-in imagegen supplied two new paintings. The engine layers the sky behind the existing forest, positions pieces of the transparent sheet at the walkable edges and draws the living stems, light and swifts at run time. The screenshots above come from the game.

### [zenith.png](../assets/bg/zenith.png)

Reference image [wood.png](../assets/bg/wood.png). Opaque generation prompt follows.

```text
Create one new WIDE 2:1 scenic parallax background for the high altitude part of our original Amiga pixel-art platform game. The reference image is the game's existing low view. Paint the same world seen from very high up above the treetops, the sky that was out of view above this. No foreground at all. No buildings or sea. Spectacular and delicate. In the lower quarter, layered distant sawtooth peaks of indigo, cobalt and blue-violet, vanishing into rosy luminous morning fog and a brilliant sea of clouds. The upper 75% is a deep lapis blue high-altitude sky shading to an almost black indigo zenith, sparse tiny stars. A single breathtaking celestial object in the upper-right third: a vast faint translucent blue planet with fine wave patterns in shadow, its right limb caught in very fine warm pink light, encircled by TWO delicate tilted sweeping thin ochre-gold elliptical rings. Below the planet a few long painterly strokes of luminous peach, pink-coral and lilac horizontal clouds rimlit by the invisible sun, gaps of glowing apricot. Lots of quiet deep blue negative space for the eye to rest. Precisely controlled clusters of crisp pixelart like the source, painterly dither ramps, virtuoso 1990s hand pixeled Amiga fantasy panorama, moody, overtly chromatic, no airbrush. NO trees, no platforms, people, UI, text, borders, lettering or watermark. Fill every pixel with the background.
```

### [oriel.png](../assets/bg/oriel.png)

Reference image [grove.png](../assets/bg/grove.png). Transparent generation prompt follows.

```text
A transparent PNG sprite atlas, THREE original separate cutout assets for a 2D side view platformer set in a coastal rainforest above the clouds. Match the reference sheet's rich authentic early-90s Amiga pixel art style, painstakingly hand-dithered jewel tones, indigo dark unlit parts, turquoise iron oxide glaze, yellow-green moss and touches of warm gilded edge-light. New ruined high aqueduct of a Mediterranean magical city. Wide 3:2 image. ENTIRE background alpha transparent. Exactly 3 clearly separated elements aligned in columns WITH CLEAR AIR BETWEEN ASSETS. Nothing clipped or touching. NO shadows outside silhouettes, no clouds, no scenery, absolutely no words.
LEFT 32%: One tall, very slender tilting-with-age but VERTICAL masonry aqueduct pier tower extends from almost top to almost bottom of canvas. WIDE absolutely FLAT horizontal platform at very top edged with glowing moss, like an elegant Corinthian capital on a massive slim column holding up a vanished bridge. Fragile hollow tracery, gilt suns and moons in blue tiles beneath top. Narrow long tapering scaffold of blue and purple weathered granite with a few vines. Thin stone pier base to bottom.
MIDDLE 29%: a DIFFERENT narrow ancient aqueduct tower, broken off with squared capital and flats of grass on the top and a tiny open sided belvedere with turquoise copper tiled dome, finial and 4 slender columns on the top of this pier. Delicate wrought iron filigree and thin vermilion banners. Tower extends all the way down.
RIGHT 31%: organic tall broad sculptural TREE towering all the way from bottom to top almost like a tower. Vast ancient knotted rainforest trunk ending in broad graceful windswept horizontal branches spreading in flattened leafy crowns like a bonsai or coastal umbrella pine. Golden light on teal leaves, flowers, highlights, serpentine roots, vivid purple blue shadows.
Flat orthographic side elevation. Large, beautiful, legible sprites, all silhouettes separated completely with a generous transparent margin around ALL elements.
```
