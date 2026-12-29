# The Changing Watch · 0.7

The baker’s son has a second job. The player can discover that by listening to two people who think they are alone.

## Three ways to see the handover

- **Listen.** Start with G. Take the ledge above the gate. Wait at its right side and look down towards the blue crate. After about twelve seconds of quiet play the two lower sentries begin to walk towards one another. Let them finish. Each takes the other’s beat. The inner yard has another pair with its own conversation.
- **Take one away.** Subdue the first guard and hide the prisoner. The second guard waits at the meeting place, calls for the missing partner and inspects the missing beat. The search depends on sight. A captive left in the open can be freed. A disturbance can delay the exchange.
- **Bring supper.** Start with T. Take the ferry west of Nico to the Lower Bell. Ask Alma to let you carry the red tin. Speak to her again if she starts by asking for a cup. Return to the quay and take the red pennant to the fort. Leave Lio and Paz on duty. Use the winch just right of the chest or place the tin by hand at the blue crate where they meet. Stay hidden until they finish. The rest of this page contains spoilers.

![Celia listens from the gallery as the Salt Watch find the red tin](changing-watch.png)

## What follows

Lio goes home to the ovens. Paz covers the longer patrol alone. Go west to Santa Liria and speak to Lio at the bread stall beneath the awnings. He gives you a key. Ask at the red pennant about the baker’s stair for a second entrance, directly above the scales. Lio has different things to say when you return depending on what happened to Paz.

The 350 G payroll remains available with nine quiet holds and one voluntary departure, zero sightings and neither alarm. Resetting the watch keeps Lio in town once he has left. If you interrupted the delivery before he left, reset the patrol before claiming the charter to get the tin back. You can still finish the fort by ordinary means if you miss the delivery.

## Traversal

Take a [brass rail](rail.md) with Up. Release to hang, descend with Down, step sideways onto a deck or kick away with Jump. Climbing does not grant concealment. An alerted [pursuer](pursuit.md) can follow a witnessed crossing on a rope ladder. Only one sentry pursues between decks at a time in each yard. Another can provide cover from above. Break sight or interrupt a climb with an aimed shot.

## Simulation and saves

Routines advance in the active yard during live play. Walking out preserves the patrols, their injuries, search progress, positions, changed assignments and the time remaining on temporary effects. An unanswered alarm call can still complete on departure. Time in town does not advance a meeting behind your back. Recover resets surviving patrols to their posts. Reset offers a fresh attempt in both yards with equipment retained. These are distinct from a manual save, which can preserve a grip, climb or conversation between guards mid-action.

The roster is scoped to the two fort yards. These are the first connected work routines. They do not simulate a full 24-hour town. The [project memory](../PROJECT.md) tracks longer-term plans and the deferred Vesper story.

## Verification

- `tests/relief.cjs` plays from town to the stair with both heroes using key events. It tests a save while the tin is moving, a second during the exchange and a third after receiving the key. Separate staged checks cover the payroll, ordinary exchanges, repeat shifts, a hidden prisoner, a disruption, direct delivery and reset.
- `tests/climb.cjs` exercises rail movement, exits and kicks for both heroes. `tests/pursuit.cjs` checks a witnessed ascent, fire across decks, interrupted pursuit and roster persistence.
- The old ghost and assault routes still run from fresh starts. The full campaign test uses the original ten-hold route. The red tin test verifies its own handoff to the inner fort.
