# Poise · 0.15

A foot carries the whole body for a little while. In Footfall, Celia reached the middle of her walk with that knee still deeply bent. She seemed to be waiting to spring at someone, even when she was walking up to a bird.

![A climb, a wall kick and a somersault in the Saltwood](ascent.png)

## Three things to try

1. In First Light, walk up to the kingfisher with **T + D**. Let go. Watch the weight settle over the boot and the sash take a little longer. Sprint past the waterfall and try throwing the brakes on. Keep an eye on the other hand as you turn.
2. Hold towards a low bough on the descent. Let go of the direction as you catch. Hold towards it again to climb or jump away. The palms stay on the bank through the first half of the pull. Look for the near knee to clear the lip before the far boot comes up. Try changing direction in a flip.
3. In a fight on dry ground, press **2**. Back away from a warden, keep the mouse on his face and shoot from the hip with left click. Sight with the right button and fire again. Watch the support hand, recoil and foot that is still moving. Switch to **1** for saber. In practice, **N** at the title takes you to Nelo. Try the three cuts while advancing and compare them to a retreat under guard.

**Enter** starts fresh. **R** on the title continues a saved journey. To transfer a run from another offline file, press **Esc**, then **O** in the old game. In Poise press **I** at the title and open the JSON file. Leave the map with **Esc**. Save with **Esc**, then **R** when ready.

## The comparison

Open [Atelier](https://github.com/justinfaubert/highwatermark/releases/download/v0.15.0/Atelier.html) offline. The left view is 0.14. Shuffle A and B and choose a favourite for each movement before revealing the labels. Try full speed first. Space pauses and the arrows move one sample at a time. Studio removes the forest. The road in this viewer is a still and the camera follows the jump. The actions loop from fixed starting positions.

To judge the same motion under your hand, start as Celia in the Saltwood. **F3** toggles a profile study from the [editable model](https://github.com/justinfaubert/highwatermark/releases/download/v0.15.0/Celia-Atelier.zip). It covers walking, running, braking and a jump on the opening road. The game decodes the sheet on first request. The first switch can take a moment. Backquote turns the study off and toggles the pre-Footfall drawings on today’s movement. Reload to reset both switches.

The painted figure remains my choice for production. Her hair, face and armour belong to the same painting as the wood. The model gives us a useful reference for when the leg leaves the ground and how long the trailing cloth takes to settle. Look for a change of silhouette where a model action hands back to the painted figure. The model has one lead foot on the stop and jump. It has no front face, wall poses, weapon takes or Silvio counterpart yet. Its hair and sash have weighted bones with authored motion. They do not collide with the scenery. See [how to edit and bake it](../tools/atelier/README.md).

## What changed in play

The painted boots roll from heel to ball before lifting. The torso passes over a straighter support leg. The shoulders counter the advancing hip and the free arm returns through a softer landing. Hair and sash trail in room coordinates through changes of direction. Guard keeps a lower stance and allows a backward step. The sprint no longer adds its entire forward tilt to the reach of a cut. Run speed, the 120 Hz simulation, combat windows and the ledge controls remain in place.

Both leads use the moving figure for ledge holds, pull-ups, slides, kicks, aerial turns and dry pistol poses. The release point of a manual shot drives the muzzle. Assisted shots can curve away from a horizontal barrel. Swim combat, stealth, hurt and some special actions still use their own drawings. Watch those joins on the next pass.

## Measurements

The [posture check](../tests/poise.cjs) samples the support leg over the middle fifth of contact. Angles are projected angles in the drawing, with zero at a straight knee or an upright trunk. The table gives peak magnitudes for Celia, rounded to a degree. A lower value by itself is no guarantee of better motion.

| Celia | 0.14 | 0.15 |
| --- | ---: | ---: |
| Standing knee | 40° | 23° |
| Walking knee under load | 52° | 27° |
| Advancing guard knee | 85° | 51° |
| Retreating guard knee | 83° | 50° |
| Trunk during a running cut | 51° | 28° |

The same running cut with Silvio went from 51° to 29°. In the steady walk, run and two guard directions, the worst slip of the projected painted sole was 0.21 art pixels for Celia and 0.64 for Silvio. The test measures the opaque outline before the renderer rounds it to display pixels. It excludes the travelling edge of a rolling sole. The largest single landing displacement at the wrist across the two jump heights fell from 21.71 to 14.19 art pixels. Watch the landing in motion before judging the remaining displacement.

The Chromium checks cover both leads, 96 muzzle positions across two grips, both sides of a hold, save and resume at a ledge, the bird, a toggle without changing the save, four 58-cell expeditions and the Laundry route in each width. Imported real 0.14 offline exports for both leads and resumed walking in 0.15. Verified the editable file against both sheet sizes in Blender. The 60–240 Hz checks use simulated presentation times. Physical gamepad feel, frame pacing on a high-refresh display and the impression of weight need a player.

### Reproduce

Build this checkout and a separate 0.14 checkout with `python3 build.py --web`. With Playwright Core installed, point CHROME at Chromium if needed. Use your own path to the 0.14 web build.

```sh
node tests/poise.cjs ../footfall/index.html --report
node tests/poise.cjs --web
node tests/wall-form.cjs --web
node tests/atelier.cjs --web
node tests/smooth.cjs --web --check
node tests/smooth.cjs --web --wide --scale=2 --jitter --check
node tools/poise-study.cjs ../footfall/index.html Atelier.html
```
