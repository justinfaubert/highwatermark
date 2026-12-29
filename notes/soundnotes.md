# The High-Water Mark • Audio

The six original themes, water ambience and effects were made with Sound. The game includes all nine MP3 assets, so the soundtrack works offline. The browser starts audio after a player gesture.

## Score

| Cue | Location | Loop | Details |
| --- | --- | --- | --- |
| Copper Light | Title screen | 30 s | A cracktro with a bright pulse lead, skipping bass and fast arpeggios. Change the selection to hear it before starting. |
| Miramar | Hotel and reservoir | 32 s | A sampled flute, cascading harp and warm strings. The high notes soften as the character dives. |
| Breakwater | Arcade | 80 s | A rolling bass line and sampled drums give way to a sliding synth melody. A string section picks up the tune on the final pass. |
| [Moon on the Scales](serein-music.md) | Fort Serein | 64 s | A glass call, woodwind reply and plucked bass alternate between the two yards. |
| [The Supper Hour](liria-music.md) | Santa Liria | 60 s | A recorder, nylon strings and a brush on the second beat. The score drops away at the last post. |
| The Cantor | Guardian encounter | 40 s | A driving drum kit, guitar and baroque strings take over when the boss wakes. |

## Effects

The Web Audio mixer in `sfx.js` draws from two indexed sample banks, `kit.mp3` and `arms.mp3`. A separate ambience loop in `wash.mp3` fades in underwater. The mixer varies pitch, onset, envelopes and filtering as the characters move and fight.

* The handcannon layers a mechanical strike, a compressed burst and a delayed metal tick. The charged shot adds a longer pressure wave.
* A glancing projectile whistles away. A successful parry rings out over the score.
* Two different boot samples alternate on footfalls, with quieter splashes when submerged.
* The Toll combines a bronze impact, a surge of water and ringing overtones. The music falls away as the pressure front expands, then comes back as the water settles.
