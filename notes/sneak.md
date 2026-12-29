# Moving quietly

[The renderer](../game/30-sneak.js) uses one transparent four-column, three-row atlas each for [Celia](../assets/hero/sneakCelia.png) and [Silvio](../assets/hero/sneakSilvio.png). The built-in ImageGen tool made the 1448 × 1086 atlases by editing each hero’s existing motion sheet. The game adds Silvio’s glass separately so the bubbles move independently of his stride.

## Registration

`drawSneak(p, state, phase, face)` reads the hero name from `which`. The soles sit at `p.y`, with `p.h` giving the full standing height. Use positive facing to look right. For a wall, face **toward** the wall. Wall contact lies 34 pixels from `p.x`. The two wall poses switch as downward velocity crosses 55 pixels per second.

| State | Frames, numbered from zero | Timing |
| --- | --- | --- |
| sneak | 0 through 3 | One step with each foot per cycle, phase wrapping from 1 to 0 |
| crouch | 4 and 5 | Grounded hand for 3.15 seconds, then look up for 1.25 seconds |
| cling | 6 and 7 | Brace, then slide with lifted hair and sash |
| grab | 8 through 11 | Ready, reach at 16%, close at 42%, pull at 72% |

Chromium checks at a standing height of 147 pixels covered all 24 poses facing both ways. The last opaque row was always one pixel above the floor. At the wall, the rightmost pixel was at +33 when facing right and the leftmost at −34 when facing left. The table includes Silvio’s glass. Reach is measured from the player origin to the forward edge of the glove facing right.

| Hero | Moving height | Crouch height | Reach | Closed grip |
| --- | --- | --- | --- | --- |
| Celia | 92–93 px | 93–101 px | 92 px | 67 px |
| Silvio | 91–94 px | 97–108 px | 88 px | 72 px |

## Celia generation prompt

Input image [celiaMotion.png](../assets/hero/celiaMotion.png)

```text
Edit the supplied game sprite atlas into a second movement atlas of the exact same hero, Celia, the athletic woman with long raven hair, a single white forelock, ivory and gold armor, violet leggings, golden boots and a long crimson sash for a 2D stealth level. Replace every action with the different poses below. Preserve the same elegant adult proportions, face, height relative to tile, clothing, colors and gorgeous hand-pixeled 16-bit Amiga sprite art with crisp dark contours and stepped clusters of bright highlights. Same side view, always facing RIGHT. Genuine transparent RGBA output. New layout is FOUR columns by THREE rows, twelve separate sprites, landscape canvas. One full-length figure centered in every invisible cell. Clean transparent gutters and generous margins. The whole figure visible with all feet and hair in every cell. No drawn grid, text or background. Keep constant anatomical scale across poses. A deep crouch takes up only two-thirds the height of a standing figure. Feet align to the SAME baseline across each row.
TOP ROW, four distinct successive poses of a VERY LOW stealthy crouch walk moving right. Hips ALWAYS near knee level, head held low, leaning well forward, bent knees, hands open for balance and silent feet planting heel to toe. Start with a low stance like the bottom left of the reference. Frame one, long low step with near foot forward and far leg extended back. Frame two, both knees tightly bent under the body as the far boot passes underneath. Frame three, long low step with far boot forward and near boot far behind. Frame four, both knees close together with near knee now advancing and near heel raised. Four different leg and arm positions for one stride. No sprinting or jumping.
MIDDLE ROW, first two are quiet crouch idle sprites. Frame one, deep crouch with one hand touching the ground. Frame two, still crouched low, alert with hand lifted and chin up. Last two are hanging on an INVISIBLE VERTICAL WALL immediately to the RIGHT. Frame three, face turned right, legs tucked, both palms and boot soles pressed against the same invisible vertical line on the right, one hand high, other at shoulder level. Frame four, sliding down the same invisible wall, knees lower, hair and sash billowing upwards. No wall visible.
BOTTOM ROW, a four-frame silent grab and pull. Frame one, knees bent, winding up, hands raised in readiness. Frame two, lunge to the RIGHT with both hands stretched out open at shoulder height, rear leg extended. Frame three, elbows bend and both hands grip an invisible object. Frame four, a powerful backward pull, hips dropped, both elbows pulling down towards the waist. Just the lone hero acting. No opponent, no object, no weapons.
Every sprite faces right. No platforms, shadows, smoke or motion effects. No extra figures, no cropping or overlap. Exactly twelve figures.
```

## Silvio generation prompt

Input image [silvioMotion.png](../assets/hero/silvioMotion.png)

```text
Edit the supplied game sprite atlas into a second movement atlas of the exact same hero, Silvio, the athletic adult man with long raven curls, navy-blue vest edged with gold, white puffed shoulder caps, muscular bare upper arms, silver bracers, indigo trousers, silver boots and a long turquoise sash for a 2D stealth level. Replace every action with the different poses below. Preserve the same elegant adult proportions, face, height relative to tile, clothing, colors and gorgeous hand-pixeled 16-bit Amiga sprite art with crisp dark contours and stepped clusters of bright highlights. Same side view, always facing RIGHT. Genuine transparent RGBA output. New layout is FOUR columns by THREE rows, twelve separate sprites, landscape canvas. One full-length figure centered in every invisible cell. Clean transparent gutters and generous margins. The whole figure visible with all feet and hair in every cell. No drawn grid, text or background. Keep constant anatomical scale across poses. A deep crouch takes up only two-thirds the height of a standing figure. Feet align to the SAME baseline across each row.
TOP ROW, four distinct successive poses of a VERY LOW stealthy crouch walk moving right. Hips ALWAYS near knee level, head held low, leaning well forward, bent knees, hands open for balance and silent feet planting heel to toe. Start with a low stance like the bottom left of the reference. Frame one, long low step with near foot forward and far leg extended back. Frame two, both knees tightly bent under the body as the far boot passes underneath. Frame three, long low step with far boot forward and near boot far behind. Frame four, both knees close together with near knee now advancing and near heel raised. Four different leg and arm positions for one stride. No sprinting or jumping.
MIDDLE ROW, first two are quiet crouch idle sprites. Frame one, deep crouch with one hand touching the ground. Frame two, still crouched low, alert with hand lifted and chin up. Last two are hanging on an INVISIBLE VERTICAL WALL immediately to the RIGHT. Frame three, face turned right, legs tucked, both palms and boot soles pressed against the same invisible vertical line on the right, one hand high, other at shoulder level. Frame four, sliding down the same invisible wall, knees lower, hair and sash billowing upwards. No wall visible.
BOTTOM ROW, a four-frame silent grab and pull. Frame one, knees bent, winding up, hands raised in readiness. Frame two, lunge to the RIGHT with both hands stretched out open at shoulder height, rear leg extended. Frame three, elbows bend and both hands grip an invisible object. Frame four, a powerful backward pull, hips dropped, both elbows pulling down towards the waist. Just the lone hero acting. No opponent, no object, no weapons.
Every sprite faces right. No platforms, shadows, smoke or motion effects. No extra figures, no cropping or overlap. Exactly twelve figures.
```
