# Copper Light and the new score

Justin remixed four of the original Sound compositions in Suno and supplied the finished stereo recordings. Each replaces the earlier recording in the same scene. To hear **Copper Light**, move the selection on the title and give it a few seconds before starting a journey.

| Recording | Where to listen | Running time | Integrated level of source | Playback gain | Overlap at repeat |
| --- | --- | ---: | ---: | ---: | ---: |
| [Copper Light](../assets/sound/copper.mp3) | Title | 2m 49.96s | −15.1 LUFS | 0.290 | 680 ms |
| [The Wind’s Daughter](../assets/sound/Saltwind.mp3) | Saltwood | 3m 56.56s | −14.7 LUFS | 0.294 | 820 ms |
| [Breakwater](../assets/sound/breakwater.mp3) | Long Arcade and Service Shaft | 2m 51.84s | −14.6 LUFS | 0.300 | 240 ms |
| [The Cantor](../assets/sound/cantor.mp3) | Guardians including the Regent and the Cantor | 3m 20.52s | −14.7 LUFS | 0.304 | 210 ms |

## Keep the arrangements intact

The four recordings run for 12 minutes and 58.88 seconds in total. They retain the supplied 48 kHz stereo MP3 audio frames and gapless timing information. Only the ID3 tags, including embedded pictures and personal metadata, were removed. Decoding each input and the corresponding game file to floating-point PCM with FFmpeg gave identical samples.

The [Web Audio mixer](../sfx.js) sets the playback levels. Each cue plays from the beginning on a fresh start. In the final decay, the opening of the next pass rises under the last sound. At the repeat the player hears the next sample of that opening. The mixer sets both loop boundaries explicitly. The overlap exists in the playback buffer only. You can hear the four complete endings in the recordings linked above.

**Try ducking into a shop** while Breakwater is playing, or turning back from the Tile Sea to the Saltwood. A return within 90 seconds picks up where the tune left off. A visit to the title clears these short-term bookmarks. They stay out of the save file. The [wind harps](field-recordings.md) still draw the score down momentarily, and the Mill leaves room for the sound of its machinery.

## Loading and verification

The two short effects banks load at the first audio gesture. Music loads on demand. A fast start can skip decoding the title recording. The offline build serializes the four large music decodes and the cache retains one of those masters at a time. A previous voice can still finish fading as the next piece starts. At 48 kHz the longest of these buffers is 86.6 MiB. Decoding and keeping all four would occupy 285.2 MiB. Those figures cover decoded music samples only. The four compressed files add about 18.5 MiB to an embedded build over the earlier recordings.

Run `node tests/score.cjs --meters` with Playwright Core and Chromium, or add `--44100` to test a 44.1 kHz output. The bench plays across every repeat through the game mixer and compares the returned signal with the intended next phrase. Separate timing checks cover fast scene changes, late downloads, eviction, returning after a full loop and starting again. The [field](../tests/field.cjs) and [Mill](../tests/mill-sound.cjs) checks exercise the effects on their own.
