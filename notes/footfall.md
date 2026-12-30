# Footfall · 0.14

Watch the buckle on Silvio’s belt as he walks across the bank. His boot stops. The buckle keeps moving.

![Silvio walking, sampled at 100 millisecond intervals in the Saltwood](footfall-walk.png)

## A minute in the Saltwood

Pick Celia or Silvio. Choose **New Game** with **Enter** or **A**. If this hero has a save for the selected route, **Continue** sits beside it. Use **R** or **Back/View** to resume. With the mouse or a touchscreen, pick a portrait and then an action. Choosing New Game leaves the saved journey alone. Saving from the map replaces the slot for this hero and route.

If two downloaded files see different browser storage, open the older game, continue and press **Esc**, then **O** to export. Press **I** at the new title, select the JSON file and press **Esc** to return to play. Save with **Esc**, then **R** once you are happy.

1. Walk with **T + D** or a shallow tilt of the stick. Stop just before the kingfisher. Hold still and let the bird decide what to do.
2. Walk again. Release **T** with the rear heel just lifting. Turn back without stopping. Jump from the run and let go of jump early. Try a second jump held to the top.
3. Try the backquote key during movement. It toggles the earlier drawings and their registration on the current motor. It leaves your location, speed, combat windows and save alone. The switch lasts until reload.

## Three touches

The first cut drops past the ribs, the second rises from below, the last drives straight through. For a turning finish, find the first guard in the Long Arcade and tap **X** again on each of the first two impacts. A missed cut has a longer recovery. Hold **G** to catch the answer. Try backing up with the blade raised.

![Celia’s downward cut, rising return and unopposed thrust on Sunset Viaduct](footfall-cuts.png)

Press **N** at the title for a separate visit to the Fulling Room. Speak to Nelo with **E** and take the bout. His practice blade is wrapped. Watch for a change of height. The first instant of a properly timed counter still works. Ordinary hits now wait for the corresponding part of the cut. Range, damage and the rules for turning a projectile remain separate from these new timings.

![The exchange with Nelo on the Mill floor](footfall-mill.png)

## What drives the pictures

The movement code still decides where you are at 120 steps per second. Each shoe has a support interval and a return path. The hips pass over the supporting leg, the knee bends to reach the ankle and the shoulder counter-swings. A change in speed blends the stride lengths. Holds, the wind and accelerations reach the hair and the train at different rates. A jump follows launch speed and vertical velocity. A hard landing compresses the body.

Each hero has a small set of painted pieces cut in memory from the original Step, Vault and Reel sheets. The illustrator’s face, breastplate, hair and boots stay with the same body across poses. The shoulder, elbow, grip, blade pitch and torso use continuous curves. A trail records the point and grip in the room through the last ten simulation steps. During an impact pause those samples stop advancing.

The display can sample the time between steps. A doorway or a restore cuts straight to the new place. **F2** cycles Auto, 1×, 2× and 3×. Auto can increase the drawing resolution on larger displays and drop back if it repeatedly falls behind. Try 1× first if a machine struggles. The browser remembers detail separately from saved journeys.

## Compare the builds

[Download Footwork.html](https://github.com/justinfaubert/highwatermark/releases/download/v0.14.0/Footwork.html) and open it offline. Choose either runner, then **Walk**, **Run** or **Saber**. Space pauses and the arrows step through the recorded crops. The two columns come from separate builds and use each build’s own timing. Each saber test uses a stationary practice target with enough health for all three touches. The loops reset. The viewer samples at 60 Hz and cannot show how a monitor handles the interpolated frames.

To rebuild the comparison from a checkout with Chromium and Playwright Core available, build the previous web edition in a separate worktree. Use trusted local game builds for this capture.

```sh
git worktree add --detach ../living-hours aafa1a5
python3 ../living-hours/build.py --web
python3 build.py --web
CHROME=/usr/bin/chromium node tools/motion-study.cjs ../living-hours/index.html /tmp/Footwork.html
```

See [the measurements and their limits](smoothness.md). These are articulated painted parts, with profile, quarter, front and rear views. They have limits when a limb comes towards the camera. There is no baked Blender model in this build. Check the front-facing turn, the guard entering a jump and where the hilt crosses the sleeve on both heroes. The gun, dives, wall catches, rolls, sneaking and other inhabitants still use earlier animation systems. Carry the same contact and transition tests into those actions before moving on.
