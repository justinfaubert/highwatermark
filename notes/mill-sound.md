# Listening to Nelo

Nelo has a stick and the player’s saber is wrapped. The difference between a block and a good turn should be easy to hear with both fighters moving. The cloth deadens an ordinary catch. Answer his stroke at the right height and the guard rings free. A scoring touch lands with the weight of a gloved hand.

| Before he moves | Listen for |
| --- | --- |
| Thrust | One clipped click at the point |
| Low | Two scuffs against the boards |
| High | A longer scrape up the haft |

The moving planks set the rhythm. Each time a trestle arrives, its ratchet takes the weight before the timber settles. A quiet axle and a brighter rubbing belt fill the gaps. Leave the room and the two sources and their modulators fade and stop. The wash across the water is half its usual gain in here.

## Contact and space

`SFX.scene('mill')` brings up the room. The fight sends individual `SFX.mill(cue, side)` events at wind-up, release and contact. Pan follows the visible position. A single filtered reflection reaches both ears 54 ms later. Repeated events of the same kind have a short cooldown. Pausing, muting or hiding the game suppresses cues.

In this room, the three saber attacks use shorter air sounds. At nominal pitch they peak **43, 43 and 56 ms** after input reaches the sound system. A finishing spin gets a second gust at 139 ms, when the tip comes around. A soft click on the second confirmed contact signals the opportunity to finish the chain. That click also works outside the Mill. All samples come from the existing kit and arms banks.

## Checks

Run `node tests/mill-sound.cjs --meters` with Playwright Core and Chromium. The bench renders the production effects at 48 kHz with the sea and score silent and the pitch variation centred. Peaks in dBFS from one run were −15.0 for the catch, −11.2 for the turn and −15.1 for the touch. The moving belts alone measured −50.2 dBFS RMS over the first 650 ms after the entrance fade.

The test checks the nine cues, relative brightness, stroke timing, second contact, stereo position, overlapping events, pause, mute and room changes. It measures the generated signal. Device latency, speaker balance and a player’s ability to recognise Nelo’s timing by ear still need listening tests.
