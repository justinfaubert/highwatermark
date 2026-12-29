# Saltwood and the roof bell

## What to listen for

Run east, stop on the trail and let the trees move around you. The lower wind stays near the middle. The leaves on each side have different gust lengths. At the gate the trees die away over the first few strides on the roofs. The Liria track keeps its place. Pause, mute and tab visibility affect the whole mix.

Two contacts per running cycle alternate the boots. The soft edge of the sole touches first, then the leather rolls and the ground answers. Soil and moss have separate amounts of leaf litter. Timber has a longer, hollow response. Tile is brighter than dressed stone. Silvio's boots are pitched a little lower. Landing weight depends on fall speed. Try the same drop with Down, felt or cork. Water keeps its own splash.

At the fork in the rope, the first pull sets the bell ringing. The second catches its tail and sends a slower reflection back from across the water. The clapper, bronze and two returns have independent timing. Close pairs of frequencies keep beating while the brighter partials die out. Later changes of watch use the shorter existing cue.

## Implementation

- `game/62-steps.js` takes the actual contact height before landing velocity resets. `pathMaterial` supplies the forest material. The roof heights match `roofPlan`. Update both when the spans change.
- `game/28-footwork.js` hears running on the simulation tick that plants the boot, even with sound muted. An unset step marker used to produce a single alert on entering a sprint and none on the later footfalls. The quiet route now crouches eight ticks earlier on its approach. Existing hearing radii, walk speed and crouch speed are unchanged.
- `sfx.js` combines the existing kit and arms samples with filtered noise, a short surface response and twelve bell resonances. One mono noise buffer is shared. The three wind sources and their modulators stop after the fade. There are no new media downloads or score changes.

## Bench check

Local Chromium Web Audio render at 48 kHz. These are isolated effects with the score silent. The measurements use the left channel, the same random seed, first alternating boot, full contact weight and a 225 ms window. Values are dBFS. A quieter upper band is useful for a long run where repeated sharp transients become tiring.

| Contact | Peak | RMS above 1.6 kHz |
| --- | ---: | ---: |
| Previous step | −24.4 | −45.5 |
| Stone | −27.2 | −54.4 |
| Tile | −28.0 | −55.3 |
| Moss | −31.2 | −57.0 |
| Previous landing | −19.0 | −39.9 |
| Stone landing | −23.7 | −50.9 |
| Cork landing | −34.1 | −65.5 |

Two strikes 1.84 seconds apart peaked at −10.8 and −8.7 dBFS in their first 400 ms. A mute test and a return to the title both silenced the wind. This checks levels and scheduling. The full mix still needs a listening pass on headphones and small speakers, particularly for the second strike over the music.
