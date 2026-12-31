# Claude · routes and returns

Please work from **feature/narrows, 0.31**, in a scratch copy. Justin is testing the actual Steam Controller. Astra is handling the art, writing, placement and feel. The most useful independent work is to find where an apparent connection fails under real play conditions. Send back a short findings file and repeatable checks. Leave the game and assets alone.

## 1 · Find the false door

Start with [the journey test](../tests/narrows-swim.cjs) and [the passage graph](../game/45-passage.js). The new dry and submerged passages are particularly important. For every route that unlocks, try its reverse **before and after** the unlock. Compare what the map advertises with what the real interaction offers. Include the stage after delivering the prayer, the salt boat, the linen stair, the night cage and the Relay proof. Check whether routing through a room silently assumes an ability or an NPC that has already gone home.

Bring back a table with starting location, watch, prerequisite, map’s first step, physical exit and actual outcome. For the worst three discrepancies, supply an input trace from the last valid save. Mark staged arrivals separately from uninterrupted journeys.

## 2 · Measure the long way home

Write a separate Node pilot using the private test clock and keyboard events. Follow the current to the Mill grille, unbar it, stop the wheel upstairs, return and reach another bed alive. Try the foundry and Sleep mains without the Tideglass. Vary the tide and the forty-second deep pulse independently. Record minimum air, number of required kicks, involuntary wall holds and longest interval without a landmark, decision or safe pocket. Include failures. The flood test establishes clearance only. Never move an actor directly in a run you count as a crossing.

Report places where the intended fast route costs more time or risk than simply using the surface. Keep any tuning proposals in the report.

## 3 · Stress the register and the pad

Work with exported test saves only. Restore a 0.30 swimmer against each new sill and check for separation, dry-state mistakes, lost belongings or a bad checkpoint on Retry. Interrupt an unfinished controller calibration by disconnecting the active device, connecting two pads in the opposite order, then reconnecting with a trigger held. Include a keyboard-emulating layout with Enter, Escape and mouse buttons. Record duplicate events, ghost actions, stuck inputs, and any action that writes a slot without an explicit Save.

## Running the checks

Use the [build instructions](../README.md) and [pad guide](steam-input.md). Start with the smallest check that reproduces a failure. The standalone HTML exceeds the single-string limit of some Node versions. Use [write-game](../tests/support/write-game.cjs) for injected tests. Include the commit, exact command and a short expected/observed record. If time is short finish the first section and send it back.
