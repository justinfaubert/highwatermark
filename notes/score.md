# Copper Light and the new score

Justin supplied five finished stereo remixes of four original Sound compositions. The Lido plays his club arrangement of the title tune. To hear **Copper Light**, move the selection on the title and give it a few seconds before starting a journey.

| Recording | Where to listen | Running time | Integrated level of source | Playback gain | Overlap at repeat |
| --- | --- | ---: | ---: | ---: | ---: |
| [Copper Light](../assets/sound/copper.mp3) | Title | 2m 49.96s | −15.1 LUFS | 0.290 | 680 ms |
| [The Wind’s Daughter](../assets/sound/Saltwind.mp3) | Saltwood | 3m 56.56s | −14.7 LUFS | 0.294 | 820 ms |
| [Breakwater](../assets/sound/breakwater.mp3) | Long Arcade, Service Shaft and Arsenal | 2m 51.84s | −14.6 LUFS | 0.300 | 240 ms |
| [The Cantor](../assets/sound/cantor.mp3) | Guardians including the Regent and the Cantor | 3m 20.52s | −14.7 LUFS | 0.304 | 210 ms |
| [The Lido](../assets/sound/Lido.mp3) | Lido interior | 1m 58.52s | −15.4 LUFS | 0.328 | 180 ms |

## Keep the arrangements intact

The five recordings run for 14 minutes and 57.40 seconds in total. They retain the supplied 48 kHz stereo MP3 audio frames and gapless timing information. Only the ID3 tags, including embedded pictures and personal metadata, were removed. Decoding each input and the corresponding game file to floating-point PCM with FFmpeg gave identical samples.

The [Web Audio mixer](../sfx.js) sets the playback levels. Each cue plays from the beginning on a fresh start. In the final decay, the opening of the next pass rises under the last sound. At the repeat the player hears the next sample of that opening. The mixer sets both loop boundaries explicitly. The overlap exists in the playback buffer only. You can hear the five complete endings in the recordings linked above.

**Try ducking into a shop** while Breakwater is playing, or turning back from the Tile Sea to the Saltwood. A return within 90 seconds picks up where the tune left off. A visit to the title clears these short-term bookmarks. They stay out of the save file. The [wind harps](field-recordings.md) still draw the score down momentarily, and the Mill leaves room for the sound of its machinery.

## Loading and verification

The two short effects banks load at the first audio gesture. Music loads on demand. A fast start can skip decoding the title recording. The offline build serializes the five large music decodes and the cache retains one of those masters at a time. A previous voice can still finish fading as the next piece starts. At 48 kHz the longest of these buffers is 86.6 MiB. Keeping all five decoded would occupy about 329 MiB at 48 kHz.

The Lido follows the output clock. The [beat map](../game/98-imp-lock.js) tracks the recording through the drifting bridge and the short last phrase. A silent visit uses the same marks against elapsed time. Check the heel flashes on wired headphones before judging the spacing over Bluetooth.

Run `node tests/score.cjs --meters` with Playwright Core and Chromium, or add `--44100` to test a 44.1 kHz output. The bench plays across every repeat through the game mixer and compares the returned signal with the intended next phrase. Separate timing checks cover fast scene changes, late downloads, eviction, returning after a full loop and starting again. The [field](../tests/field.cjs) and [Mill](../tests/mill-sound.cjs) checks exercise the effects on their own.
