# The High-Water Mark • Audio

Original score, water ambience and effects recorded with Sound. The Web Audio mixer triggers and reshapes samples in response to the characters’ actions. Music and effects are embedded in the game and require no network connection.

* **Miramar** • A 32-second theme for the hotel. A sampled flute, cascading harp and warm strings carry across exploration. Going underwater rolls off the high end as the wash of the reservoir rises.
* **The Cantor** • A 40-second fight cue for the guardian. A driving drum kit, guitar and baroque strings take over when the boss wakes.
* **The Toll** • Layered bronze impact, compressed water surge and ringing overtones. The score ducks as the pressure front expands, then comes back as the water settles.

The game uses four local MP3 assets. The music loops are in `miramar.mp3` and `cantor.mp3`. `wash.mp3` holds the ambient loop and `kit.mp3` is an indexed bank of one-shot samples. The mixer in `sfx.js` controls foreground pitch, envelopes, gain, transition timing and underwater filtering.
