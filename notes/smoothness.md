# Measuring character motion

On each refresh we ask two questions. Did the renderer see a new position? Did the painted person follow it?

At 60 Hz the 0.13 simulation advanced on every refresh of our steady walk. Yet on 88% of those refreshes the painted hips stayed at the same rounded position in the world. The old plant offset held the whole body still to keep one boot on the ground. When the frame changed, the body caught up in a jump of up to 22 pixels. The new walk lets the body pass over the planted boot.

## Reproduce the comparison

Use [the usual Chromium test environment](../README.md#campaign-regression-tests) and a current web build. Build 0.13 separately from commit `aafa1a5` with its own assets, or pass its standalone HTML directly. Run the same copy of [smooth.cjs](../tests/smooth.cjs) against both HTML files.

```sh
python3 build.py --web
node tests/smooth.cjs ../old-build/index.html
node tests/smooth.cjs --web --check
node tests/smooth.cjs --web --check --wide --jitter --scale=2
node tests/smooth.cjs --web --live=5
```

Pass `--json` for complete machine-readable results, or `--hz=144` for a single clock. The default simulated rates are 60, 120, 144, 165 and 240 Hz. Synthetic runs invoke the actual game loop on controlled timestamps and sample the character while the presentation clock is active. To save time, these runs paint the actor alone. `--full` enables the full scene. The jitter option adds seeded Gaussian timestamp noise with 0.3 ms standard deviation and drops every 300th refresh. `--live` uses the full scene and browser scheduling separately.

## What the eye follows

The scripts walk 1,500 and run 3,000 art pixels in the Saltwood. The reported steady sections start after camera easing and end before the ford changes the stride. The table uses 60 Hz and the original 720-line grid.

| Measurement | Living Hours 0.13 | 0.14 |
| --- | ---: | ---: |
| Walking speed of either runner in art px/s | 127 | 107 |
| Walk refreshes holding the rounded world anchor | 88.19% | 0% |
| Largest horizontal walk displacement in one refresh | 21.94 px | 1.78 px |
| Horizontal walk spread on screen | 23 px | 0 px |
| Largest run displacement, Celia / Silvio | 14.22 / 14.22 px | 6.17 / 6.40 px |
| Horizontal run spread on screen, Celia / Silvio | 15 / 13 px | 1 / 0 px |

The scripts also compare the unrounded game position sampled by the renderer. At 144, 165 and 240 Hz the old walk repeated 16.6%, 27.3% and 50.0% of its positions. The new walk repeated none at these simulated rates. A grid still has finite resolution. A speed of 107 pixels per second takes more than one refresh to cover a pixel at 144 Hz. The new walk still occupies the same rounded world pixel on about 26% of those refreshes at 1×. The pose and unrounded position continue advancing.

The support test measures the shoe anchor against its initial world position during each steady plant. The old sheets do not identify a supporting shoe. The new steady contacts stayed within one art pixel for both leads. This test cannot detect a sole painted above or below its anchor, so inspect both feet at gameplay scale.

## Saber and transitions

Three buffered cuts on the viaduct with no target isolate the motion from hit stop. At 120 Hz we compare adjacent samples **within** each swing. The measurements follow the registered grip and point in world coordinates. Continuous phases are samples from a rig. Their count does not describe a number of new hand-painted frames.

| Dry strokes at 120 Hz | Celia 0.13 | Celia 0.14 | Silvio 0.13 | Silvio 0.14 |
| --- | ---: | ---: | ---: | ---: |
| Pose changes / sampled intervals | 24 / 105 | 105 / 105 | 24 / 102 | 102 / 102 |
| Peak grip travel per interval | 96.1 px | 18.2 px | 97.2 px | 18.2 px |
| Peak point travel per interval | 197.8 px | 37.7 px | 199.7 px | 37.7 px |

The test jumps onto flat ground and down from the high path, catches a bank, pulls up and waits for a kingfisher. In `--check` mode it also tests the first 20 simulation ticks of seven transitions starting at 48 different points in a stride. Both leads change speed, stop and reverse while walking and running. Both also jump from a run.

Two catches during development show why the starting pose matters.

* Releasing T near toe-off could shift the hips by 20 pixels at once. Blending the length of the painted stride brought the largest walk-to-run shift under 4 pixels.
* Reversing direction rotated the shoulders but still mirrored the limbs instantly. In the worst cases an ankle moved 59.4 pixels or the nearer wrist moved 58.5 in one simulation tick. Turning the joints with the shoulders brought those peaks down to 12.5 and 11.7 pixels respectively.

Keep checking the stop, reversal and first step into a cut by eye.

## Limits

A five-second headless Chromium check with SwiftShader after a one-second warm-up gave 99th-percentile frame intervals of 16.8 ms at 1× in the Saltwood, washing floor and Fulling Room. Forcing a 2× grid in this software renderer yielded 33.5, 33.4 and 16.8 ms respectively. These are brief observations from a test browser. They cannot predict performance on a physical high-refresh display, a particular GPU or a laptop. Use `--live=60` for a longer local check in each room, and `--scale=2` to stress the denser grid.

The harness measures movement and attachment positions. Colour stability, anatomy, equipment occlusion, the readability of a combo and the feel of a controller still need visual and hands-on review.
