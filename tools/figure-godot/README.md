# The High-Water Mark · Native figure study

A small standalone Godot 4.6 viewer for the two playable figures. It reuses the game's painted parts and their actual transforms. Each pose is assembled live from the pieces in draw order, so a hand can cross the chest, a boot can mirror, and a plate can turn edge on. Look closely at the elbows during a turn, and at the feet just before contact.

## Run on Linux

From the repository root, use the web build's usual prerequisites, Node with `playwright-core`, a working Chromium executable and Godot 4.6.

```sh
python3 build.py --web
CHROME=/usr/bin/chromium node tools/figure.cjs --godot
godot --headless --path tools/figure-godot -- --check
godot --path tools/figure-godot
```

Opening the editor first is optional. The generated `clip.json` and `textures/` stay local. Rebuild and recapture after changing the art or motion.

| Control | Review |
| --- | --- |
| Space | Play or pause |
| Drag the ruler | Scrub and hold the chosen frame |
| Left / Right | Step one sample |
| Tab | Next named section |
| Home / End | First / last frame |
| 1 / 2 / 3 | Quarter / half / full speed |
| O | Show the poses three samples before and after, within this section |
| Esc | Close |

On a machine with a display, save a frame with the command below. The command counts from zero and the ruler counts from one. For software rendering on a displayless Linux host, use the second command with Xvfb and Mesa.

```sh
godot --path tools/figure-godot -- --frame=0 --png="$PWD/figure.png"
xvfb-run -a env LIBGL_ALWAYS_SOFTWARE=1 godot --display-driver x11 --audio-driver Dummy --path tools/figure-godot -- --frame=0 --png="$PWD/figure.png"
```

## What crosses the boundary

The capture supplies `width`, `height`, `fps`, optional per-frame `labels` and an array of `frames`. A frame lists `[id, a, b, c, d, tx, ty, alpha]` in paint order. Each id picks a transparent PNG in `textures/`. The game has already applied the atlas trims and the pivot offset. Godot caches each crop once and draws it from its top left corner using basis vectors `(a, b)` and `(c, d)` and origin `(tx, ty)` relative to the centred stage. Mirroring and fractional placement survive without decomposing the basis into angles.

The headless check loads the crops, checks the draw lists, visits every frame, tests that at least one part with positive opacity overlaps the stage and verifies pause and playback wrap. It cannot judge the pixels. Inspect a rendered frame as well, particularly the seams around the wrists, knees and collar.

To compare renderers on the same draw list, save the first frame against the same dark field. This test omits the review overlay. Godot uses edge colour bleed and bilinear filtering, so fine lines can differ slightly from Canvas 2D.

```sh
CHROME=/usr/bin/chromium REFERENCE="$PWD/web.png" node tools/figure.cjs --godot
godot --path tools/figure-godot -- --frame=0 --plate --png="$PWD/native.png"
godot --headless --script tools/figure-godot/compare.gd -- "$PWD/web.png" "$PWD/native.png"
```

The comparison reports mean absolute error per red, green or blue channel on the 0–255 scale. It ignores pixels that match the background in both images. This is a single-pose rendering check. To look for foot slip or a misordered layer, scrub the moving clip.

The reference is the exported draw list replayed in Canvas 2D. The export captures the painted crops plus selected vector operations using `../bridges.cjs`. These include the small skin and clothing joins, round joints, strokes and glints. To share a limited set of tiny stamps, the path cache rounds local contour points to half a drawing unit. Body transforms retain subpixel precision. A direct comparison with the live game may also show omitted effects such as eyelid fills and differences in smoothing.

This measures one narrow question. Can the same painted parts and motion samples travel to another renderer? Motion selection, procedural anatomy, timing decisions and equipment choices are still authored by the game. The viewer replays the captured result. It has no playable level, collision, inverse kinematics or save handling. A migration decision needs a second test with live input, a 120 Hz simulation and the same sequence of landings and attacks on both runtimes. Compare contact frames, input latency and frame pacing on the target hardware.

## Reviewing a release

Add `--html=Fitting-Glass.html` to the exporter command for a standalone browser viewer, including the optional per-frame joint overlays. Set `PLATES=/tmp/hwm-plates` to render the 15 Canvas reference poses used for the 0.25 comparison. Each file is named for the zero-based frame to use with `--frame` and `--plate`. Compare to the matching native still as above. Regenerate both the clip and the plates whenever the source poses change.
