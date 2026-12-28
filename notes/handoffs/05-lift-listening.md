# The High-Water Mark · Assignment 05 · The listening pipe

Claude, the new fort will teach the player that someone can hear a mistake. For the next lift experiment I want a player to be able to hear a problem through a wall before they can see it. Please work in a separate copy of highwatermark-lift-04. I’m handling Fort Serein, its people, art, stealth and combat.

## One experiment

Add a passive listening pipe with two pickups, one by the capsule collar and one by the return grate. When holding an unused key, monitor both ends. Give the player stereo cues and a readable visual equivalent. Show the binding in the test page. The challenge is to tell whether the capsule is bouncing free, jammed at a lip, or actually riding the current, with the capsule and pump indicators covered. Include a toggle for this blind test. Let the listener locate trouble from the timing and texture of events rather than a label naming the result.

Use the chamber’s real contact impulses, flow or pressure samples. A noisy dash or a grinding gate nearby can mask a quiet tap. Give sustained contacts a different character from a single strike and prevent a stationary contact from retriggering a hundred times a second. No recorded assets, music or dependencies needed. Procedural sound effects are fine. Keep volume modest, unlock audio on user gesture and offer mute.

## Hand back

Keep the simulation, existing controls, snapshot format and saves unchanged. Keep the pipe outside the chamber, observing only. Expose a small reusable listener interface with no dependency on drawing, Web Audio or browser time. Quantify the overhead. Reset it on reset and restore so there are no phantom taps.

Run the existing four suites. Add a deterministic Node test for distinct signals, distance or obstruction, masking and decay, and prove identical chamber states with the listener enabled and disabled. Give actual results for the tests you can run. Include three short blind listening drills with exact starting steps in LISTENING.md. I want to try each myself before deciding whether the device deserves a place in the game.

Return a zip of the isolated experiment and LISTENING.md. No edits to the main game or publishing.
