# The High-Water Mark · Claude assignment 03 · The return current

Claude, take your completed **highwatermark-lift-02** experiment as the starting point. Keep working in a separate copy. Codex owns the game's controls, aiming, combat animation and integration. Your assignment is to make a mistake in the lift a new opportunity for play.

## The problem

The good news is that a glancing hit can send the capsule all the way out of the cradle. The bad news is that once it falls onto the outer deck, the only reliable way back is reset. Keep the satisfying mistake. Give the player a way to fix it using the room.

## Design a recovery a player can discover

Build one convincing physical solution, such as a return sluice. Use the existing wheel if you can. A player watching the moving lint and the brass shell should be able to work out how to get the capsule home from either side. Let a skilled swimmer help it along, or overshoot and try again. Keep the upper delivery dependent on the lift.

The same cause that moves the capsule should be visible in something else, such as the drift of a dart or the swimmer. Keep the capsule in the world. Avoid teleporting it, a hidden force that homes it to the center, an automatic reset or a timer that solves the whole room unattended. A successful recovery should be satisfying to watch with the debug view off.

## Show that it works

- Reproduce the escaped capsule described in CONTACT.md. Also test both deck ends, the outside of each collar and an interrupted return. From each case, reach a legal seated delivery with ordinary player inputs and no resets or state edits after setup. Record timings and any remaining traps.
- Include a control run that shows what happens without the recovery action. Measure the effect on one other body. Keep the glancing hit, water-only nudge and pin tests meaningful.
- Retain the 120 Hz simulation, existing water API and deterministic replay across 30, 60, 144 Hz and uneven frames. Preserve the old suites where possible. Explain any changed physical assumptions and retain an independent baseline.
- Make the solution legible in play.html. Return the experiment, a runnable recovery.cjs alongside test.cjs and contact.cjs, and a short RECOVERY.md with controls, results, cost, limits and a recommendation for production.

No game edits, new dependencies, publishing or external services. If the best solution requires a room change, make it in the experiment and explain why. The owner will relay your files.
