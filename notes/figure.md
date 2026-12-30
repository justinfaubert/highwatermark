# In the Round · 0.25

At the start of this pass a movement of the hand could be anatomically reasonable in profile and absurd from the front. In the glass, a single planar elbow solver put the bend wherever the silhouette happened to leave room. Both feet pointed sideways. A change of shirt sent Silvio back to an older face.

![Silvio in the dressing glass](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/In-the-Round-Silvio.png)

## Try it

In First Light take either traveller to the Arsenal with **H / LT**. Open Gear with **I** or pause and use **RB**, then move left to Armour. Wait a few seconds on a three-quarter view. Silvio checks the fastening at his throat. Celia feels for an earring. Turn with **X**, change with **E / A**, walk, run or swim with **Z / LB**. Look at the rear of the lion suit, then swap the boots. Walk down the pier and reverse at speed.

![Celia in the dressing glass](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/In-the-Round-Celia.png)

Gaspar’s hand takes the two short pulls before his back responds. His long reply travels down the rope, over the sheave, through the water and toward the intake. His grip leads his torso by 77 ms. A swimmer disturbs the submerged line. Its displacement is visual and exerts no force. Launch from the western jet and land by him when he has time to look up. The edge used to catch a diver with their feet just beyond the landing. Both travellers can now jump again straight away.

**U / RT** on First Light starts High Windows. Watch the second floor as the cage rises. Nina braces against the frame. She leaves the room when she goes downstairs. After the shoes come back she gets three stitches in before she looks up again.

![Nina at the window](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/In-the-Round-atWindow.png)

## Our animation practice

Start with the point of contact. For a landing, decide where the foot takes the load. For a sword, fix the wrist on the grip and work back to the shoulder. For a man minding a diver, keep one hand on the same piece of rope. Pose the anticipation, the contact and the recovery. Ask a second person where the weight went. Add the intervening motion only once they can see it.

- **Performance reference.** Film a stop, a planted reversal, a vault, a heavy haul and an interrupted gesture from the side and three-quarter view. Keep a fixed camera, a measured patch of floor and a visible object to handle. Use this to mark the order of events. Compare at real speed. [Jordan Mechner’s original reference footage](https://www.youtube.com/watch?v=AbbX_Mq-gdg) illustrates how much timing can be taken from a simple recording. No performance footage or mocap was used in this build.
- **Paint where the shape changes.** New cels for a bent hand, the back of a knee, a closed eye, a twisting shoulder and a compressed silhouette earn their cost. Author deliberate holds and quick changes of shape for a strike. [Thomas Vasseur’s account of Dead Cells](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-) describes testing a few timed poses first and then adding interpolation. We keep the painted faces, clothing and the option of a special drawing for a particular action.
- **Use a rig where it buys freedom.** The leads need adjustable grips, soles, separate shoulder and hip orientation, layered clothes, gaze and hair. A distant worker may need only four articulated pieces and a well observed task. A rope needs a changing curve and a delay. A window needs a hinge, an occupant and a reason to open.
- **Give someone else a clock.** Keep enough stillness to see a change. Let an event start elsewhere, travel through a material and reach a person. Let the person finish what they were doing. Leave the consequences in the room. Gaspar and Nina are two small tests of that principle.

## What the code does

The glass works on menu time. It projects the span across the body and the depth of each relaxed arm separately, leads with the eyes and steps one foot at a time. The field uses the projected span during grounded reversals. A few angles still switch between paintings. These are directional drawings and continuous joint transforms on a plane. Neither the stylised bodies nor the transitions have a fully volumetric anatomy. Watch in particular for overlap between a cuff and breastplate at an oblique angle, and cloth passing across the wrong thigh. The coat has a shared boot vamp at both ends. The archived comparison is still available.

- [Mirror timing and joints](../game/97-glass.js), [directional parts](../game/97-round.js), [Celia](../game/97-pearl.js), [Silvio](../game/97-silvio.js).
- [Gaspar](../game/98-haul.js), [Nina](../game/98-nina.js), [new pose checks](../tests/round.cjs).
- The stream cuts the three shared angle sheets once into reusable small canvases and releases their full-size sheets. The 24-image room limit counts retained room images. It does not include cutouts, transient downloads or GPU memory.

## The Fitting Glass

Download [the offline motion study](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/Fitting-Glass.html). In **Run** step through samples 60–70, then switch leads on the same frame. The run and the three-cut sequence come from live simulation inputs. The other studies use the mirror. The preview is a sample reel. Its 60 Hz sampling is independent of the game’s 120 Hz simulation. The play scale button shows approximate in-game dimensions in browser pixels.

![Hand and foot paths through a reversal](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/In-the-Round-Bones.png)

**Space** plays and pauses. **Arrows** single-step. **C / S** changes lead. **1 / 2 / 3** select quarter, half and full speed. **J** shows joints. **O** shows nearby poses. **L** loops a section. **Z** changes scale. Use the timeline to scrub. The joints come from the same drawing transforms as the arms and boots. These are animation pivots, independent of hitboxes.

```sh
python3 build.py --web
CHROME=/usr/bin/chromium node tools/figure.cjs --godot --html=Fitting-Glass.html
godot --headless --path tools/figure-godot -- --check
godot --path tools/figure-godot
```

## Engine decision

Continue production in the current runtime. Keep the character parts, their pivot definitions, the order of the layers and the contact tests portable. [Godot’s cutout tools](https://docs.godotengine.org/en/4.6/tutorials/animation/cutout_animation.html) can combine articulated parts and hand-drawn replacements. Our [Godot 4.6 viewer](../tools/figure-godot/README.md) uses the exported draw list directly. The [ready-to-run project](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/Figure-Godot.zip) includes the captures. With Godot installed, extract and run `godot --path figure-godot`.

Across 31 seconds, the two players replay 1,860 samples using 215 shared image crops and 96,431 drawing transforms. The crops occupy 10.22 MiB as RGBA8, excluding transforms, engine overhead and the source atlases. Fifteen matched frames across both leads and six actions gave foreground mean absolute RGB differences of 0.449 to 0.585 per channel on a 0–255 scale. These are comparisons of **the same exported draw list** in Chromium and Godot 4.6.2 under Mesa software rendering on Linux. Some vector accents are approximated in export. This measures visual portability. It says little about GPU performance or input response.

The next useful native test is one playable pier. Replay the same input trace in both runtimes. Include turning on the last plank, a saber contact, a jump into the water, a pressure launch and the landing by Gaspar. Verify the contact ticks and restoration of a save. Measure input-to-motion latency, frame times including the slowest one percent, memory, and the time it takes to revise a pose in both tools on the target Arch machine. Move production only if the native build preserves those contacts and the useful gains justify transferring the existing rooms, controls, saves and audio. Keep the playable build available throughout.
