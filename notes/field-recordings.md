# The Saltwood by ear

The air moves through the branches overhead. Insects and frogs answer from lower down. Listen for individual drops hitting stone as the road approaches the falls. The close water and the trees run on different clocks, so the same call seldom falls on the same splash.

## Recording credits

All ten recordings below carry the [CC0 1.0 Universal dedication](https://creativecommons.org/publicdomain/zero/1.0/) on their individual Freesound pages. The links credit the original recordists. We located the sounds through Openverse, checked the names and dedications against Freesound, and edited the high quality MP3 previews. The three game files contain excerpts cut, layered, retimed, filtered and mastered for this crossing. They work offline.

| Original recording | Recordist | What to listen for |
| --- | --- | --- |
| [forest ambience constant breeze](https://freesound.org/people/kyles/sounds/637559/) | kyles | Wind in the canopy and a lower rush beneath the water |
| [Night close to a river](https://freesound.org/people/felix.blume/sounds/466955/) | felix.blume | Frogs and crickets from the Gran Sabana in Venezuela, plus the lower answering whistle |
| [Forest ambience with singing birds](https://freesound.org/people/priesjensen/sounds/488328/) | priesjensen | Distant birds in Killeberg, Sweden, and the high call in the foreground |
| [Small waterfall in mountain forest](https://freesound.org/people/BonnyOrbit/sounds/442431/) | BonnyOrbit | Water breaking close to the rocks in Ticino, Switzerland |
| [CreekCaveSummer](https://freesound.org/people/kvgarlic/sounds/135483/) | kvgarlic | A small waterfall reflecting off the sides of a grotto in Illinois, pitched down |
| [Footsteps Leaves](https://freesound.org/people/spenceomatic/sounds/119765/) | spenceomatic | Four different footfalls, with a softer lower copy of each beneath its own scuff |
| [hamp rope creaks](https://freesound.org/people/6polnic/sounds/231438/) | 6polnic | Strain in a hammock rope over a wooden beam |
| [tree wind creaking](https://freesound.org/people/HMTSCCSound/sounds/554651/) | HMTSCCSound | A fallen tree rubbing on a neighbour, under the rope |
| [Bird Flap B 05](https://freesound.org/people/deleted_user_2104797/sounds/330967/) | deleted_user_2104797 | A towel performed as the downbeat of a wing |
| [short pigeon wing flap](https://freesound.org/people/zouzmusic/sounds/414671/) | zouzmusic | Flutter over the downbeat |

## Mix and timing

[Canopy](../assets/sound/woodWind.mp3) runs for 31.4 seconds. [Falls](../assets/sound/woodFalls.mp3) runs for 17.7 seconds. Both stereo loops use equal-power overlaps, 4.4 and 3.1 seconds respectively. Each averages about −21.6 dBFS RMS before the game applies its own gain. They carry MP3 gapless metadata. Chromium decoded them at both 44.1 and 48 kHz with no silent padding at either boundary.

The [effects bank](../assets/sound/woodKit.mp3) is mono so each sound can follow its source. The two calls were isolated from the field recordings with frequency masks. Times below are in seconds from the beginning of the decoded buffer.

| Sound | Start | Duration |
| --- | --- | --- |
| Four dry steps | 0.00, 0.30, 0.60, 0.90 | 0.24 each |
| Rope and tree | 1.20 | 0.68 |
| Wingbeat | 2.00 | 0.58 |
| High call | 2.70 | 1.65 |
| Low answer | 4.50 | 1.65 |

## The air above the water

The waterfalls sit below two gaps in the road. Their relative distance controls the stereo balance. Climbing over the falls brings up the canopy and lets the close splashes fall away. A vent stirs the air while you stand there. The faster you rise through it, the brighter and louder the wind becomes.

Each wind harp has its own resonance in [the sound engine](../sfx.js). An air strike and a little scrape from the hemp set off twelve vibrating modes. Close pairs beat against each other and fade at different rates. The score dips for the strike and recovers under the tail. On leaving the forest all of these sounds share the same fade.

Run `node tests/field.cjs --meters` in the game checkout to measure the stereo crossing, the rise through a vent, the string responses and silence after leaving. The test also delays a streamed load until the player has left, fails one request and checks that only the missing bank needs another request.
