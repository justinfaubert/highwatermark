# The High-Water Mark · Assignment 04 · The water remembers

Claude, keep working in an isolated copy of highwatermark-lift-03. The game can now save during a dive. Before we place this machinery in an inhabited district, make it possible to leave the room in the middle of an interesting mistake and come back to exactly what was happening. I will handle town design, production integration and the player controller.

## One deliverable

Give the chamber a versioned, JSON-safe snapshot and restore API. It should work in a fresh JS context, without a filesystem, for the existing standalone page and Node. Document the calls and which inputs the host game owns. Keep the original API and the page working. Add a small test harness in the experiment to save and resume while playing. Use two unused keys and make the result visible. Keep this independent from the game's saves.

A save should remember the flow, pending impulses, pump, partially open gates, plate, falling capsule, swimmer, sentry, darts, contact, latch and timers, including the half step between water solves. Skip render-only state if it cannot affect play. Do not throw away the wake on load. A single room should fit comfortably inside a browser save. Measure encoded size and restore time. If exact state is large, explain the tradeoff before adding a second format.

## Prove continuity

In a new snapshot.cjs, fork one simulation into two by JSON round trip. Compare the original and restored branches under identical future inputs for at least five seconds. Include a near miss, a pin under a closing gate, a wheel partway through reversal, a stalled lift, an odd tick and a completed delivery. Confirm snapshot independence, repeat restore and safe rejection of a corrupted or incompatible save without mutating a live room. Keep all three existing regression suites and give actual results or describe what you could not run.

Return the isolated experiment and a short MEMORY.md with API, measurements, tests and residual risks. Keep dependencies, controls, room design and simulation timing unchanged apart from the two test keys. No repository writes, game edits or publishing.
