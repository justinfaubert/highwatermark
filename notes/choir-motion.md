# The Low Choir · diving and listening

Start the First Light visit with **Y on the keyboard**. The glass is fitted for this visit. In a continuing journey, earn it at [Roque’s bench](proof-house.md). Try the same line again with it stowed.

## From the first jet to the Choir

1. Swim right below the first spire until the glass shows two trails of gold scales. Hold **Up + Right** in the column.
2. As soon as the boots leave the water, hold **Right + Grab**. Use **E** on the keyboard or **LB** on the standard pad. Wait for the hand to catch the rope. Grabbing too early can catch a ray.
3. Pump towards the tall cap. Hold **Up** to shorten the rope. Jump right on the outward swing, then ease off over the landing.
4. Release Jump, then press **Down + Jump**. Hold Down through the fall. A steep dive keeps up to 95% of the approach speed. The first long glide reaches the listening layer. Reverse to brake.

Try a shallow return. Within an arm’s length of the surface, dash horizontally. Let the first two skips carry you past the foot of a mast. Reach up to catch, or press Down to break through. A ray’s back can extend the run. A flat landing without enough speed throws up spray and attracts attention.

## Working the current

The gold marks follow the working throat of a jet. Where a rib crosses the shaft, the outlet sits on top of it. Blue scales follow the local water, including a Weaver’s lane, a ray’s wake and your own eddies. Tacking at about 45 degrees gives the most lift. Stop kicking behind a fast creature and watch the current draw you along.

Kick roughly every two fifths of a second to take the next stroke at the end of recovery. The racing knot still adds its own pull and Bell charge. At a submerged wall, press Jump. Hold Up for height, steer away for distance, or point down to leave the buttress on a descending line. [The creatures](choir-beasts.md) can hear a strong kick. A crackling shrimp bed covers the sound until the clicking dies.

## Listening

**V / RB** sounds the water. Underwater the Fire button does the same. The water extinguishes a charge held through the crossing. A round already fired from above bends down as it enters. The aim preview and the shot use the same path.

Celia taps the rim. Silvio whistles. Listen for a dry tick from bone, a ringing metal edge and a rising hollow answer from trapped air. Stow the glass to hear the directions close in. Refit it while a return is ringing. In the middle band, listen for a much slower heartbeat beneath the swimmer’s own. Below that, the swimmer’s pulse quickens as breath runs short.

[The mixer](../sfx.js) continues the existing stereo [Breakwater](score.md) recording from the Arsenal. The score filter closes to 1,970 Hz in the shallows and 352 Hz in the Choir. A separate fade narrows the whole mix below the surface. The glass restores direction. Water, breath, echoes, pressure and animal cues use the game’s existing effect banks, filtered noise and short Web Audio resonances. No new recording or separate music stems were supplied.

## Checks

Run with Chromium and Playwright Core from the project directory.

```sh
python3 build.py --web
CHROME=/usr/bin/chromium node tests/choir-motion.cjs --web
CHROME=/usr/bin/chromium node tests/hydro.cjs --meters
```

[The movement test](../tests/choir-motion.cjs) places each hero at rest in the level and uses the fixed 120 Hz controls. It covers the first crossing, wall contact, three successive skips, gunfire at the surface, sounding, saves and both camera widths. An extra pass checks the intended handhold above each of 24 jets at four tide phases for each hero. To run on the self-contained edition build with `python3 build.py` and omit `--web`.

[The water and audio test](../tests/hydro.cjs) compares entry angles, timed kicks, diagonal trim, braking and a ray-assisted skip in controlled water. Chromium renders the effects at 48 kHz. The hard-left ping measured about 21 dB of separation above water, under 1 dB below it and about 21 dB again with the glass. A broad-band test signal checks the changing filter and uninterrupted playback. Try the short contact sounds on speakers and the direction change on headphones. The bench cannot judge whether a player recognises air by ear on a first visit.
