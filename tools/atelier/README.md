# Celia in the atelier

Celia’s first three-dimensional movement study uses the profile from [the original walking sheet](../../assets/hero/celiaStep.png). The aim is to recognise her in a single small drawing and then watch the shapes stay together through an entire stride. A good place to look is where her trailing heel leaves the ground. Her weight passes over her toes as the hem of her sash swings through.

This is an offline art experiment. The game and its build have no Blender or compiler dependency.

## Make the study

Run from the game checkout. Use a new output directory or one whose contents you can replace. Tested on Linux with Blender 5.1.1, its bundled Python and NumPy, a C++17 compiler and libpng development files. The ink pass runs on the CPU. The full build took about 28 seconds on the test system.

```sh
out="$PWD/../celia-study"
sh tools/atelier/bake.sh "$out" --preview
sh tools/atelier/bake.sh "$out"
blender --background "$out/Celia.blend" --python-exit-code 2 --python tools/atelier/verify.py
```

The first command after choosing the directory creates a 20-pose proof. Use `--detail` for larger views of the face and armour, or `--rig` to write the Blender scene alone. The full run produces `Celia.blend`, transparent atlases `celia-183.png` and `celia-147.png`, and their respective JSON files. The temporary Linux library `ink.so` stays in the chosen directory and is rebuilt by the script. Leave it out of any distribution.

## Open the character

The scene contains a skinned 43,382-triangle mesh, a 46-bone armature and four named strips in the Nonlinear Animation editor. Use the camera view for the intended profile. The original face is packed into the file. F12 renders a lit studio view in Cycles. The game-scale PNGs use the separate ink pass below.

The timeline is a uniform pose index. Each strip has 128 keys. In a game, sample the walk and run by distance, the stop by elapsed time and the jump by its ascent and descent. Playing every take at the same frame rate in the editor gives different speeds from the game.

| Take | Scene frames | Atlas rows, zero-based | Playback |
| --- | --- | --- | --- |
| Walk | 1–128 | 0–7 | 128 art pixels per two steps, 107 px/s on foot |
| Run | 129–256 | 8–15 | 192 art pixels per two steps, 370 px/s at full speed |
| Stop | 257–384 | 16–23 | 0.52 s from right heel strike, 8.28 px of braking |
| Jump | 385–512 | 24–31 | Phase 0 at takeoff, 0.5 at the apex and 1 at landing |

The camera faces the negative-Y side of the model. Forward is +X. Each cell is 256 × 224 pixels, 16 per row. Draw its origin (128, 206) at the character position. Both continuous cycles start with the right heel forward. Stop and jump use that orientation as their entry pose. The caller supplies world motion and jump height. The smaller figure uses a separate leg solve to travel the same distance per step.

## Revise an action

Save an edited copy of the full-size scene. Keep the object names, timeline, armature hierarchy and mesh topology intact. To export revised poses, select the artist’s copy with `--takes`. This mode leaves the Blender file alone. It writes the 183 px atlas and its metadata into a separate output directory.

```sh
sh tools/atelier/bake.sh "$out/review" --takes "$out/Celia-edited.blend" --preview
sh tools/atelier/bake.sh "$out/review" --takes "$out/Celia-edited.blend"
```

Changes to the generated geometry, palette or stride need to go into the source for both heights. The figure has a side-specific facial projection. Examine it in profile. A turn to the camera would need additional facial painting. The hair and sash use weighted chains with authored follow-through. Cloth collision and interaction with walls or water remain open.

## How to read the output

[celia.py](celia.py) builds the camera, mesh, rig and takes. It supplies Blender’s evaluated vertex positions and normals to [ink.cpp](ink.cpp), which projects the mesh with a depth buffer at four samples along each axis. The normals drive a small set of coloured lighting ramps. Fine outlines mark the silhouette and discontinuities in depth. The output retains antialiased edges and the painted profile.

Each JSON record stores a cell-relative bounding box, hip, head, chest and bilateral positions for the shoulder, elbow, grip, knee, ankle and sole. The third field of a sole is one during the intended flat plant. The heel rolling onto the toe ends this interval. [verify.py](verify.py) checks all 1,024 records for clipping and motion during flat support, then checks the projected landmarks against every full-size pose in the saved Blender file. This tests registration. A separate visual pass in a real scene is still needed to judge the pose, colour stability and silhouette.
