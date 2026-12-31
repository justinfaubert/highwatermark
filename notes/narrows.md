# The Narrows · 0.31

The most revealing test starts in the trees. It ends on the same quay you walked across on the way out.

## One journey

Choose a hero on **First Light**. **Enter / A** begins in Saltwood. **R / View** continues the selected hero’s First Light register. The visit previews live under **V / X**. Switch between Places and Archive with left and right. Archive holds the old campaigns and the two Long Arcade starting points. Those save histories still belong to their original routes. The hotel and endless arena have no invented door into Santa Liria.

The eight Places are rehearsals or prepared saves. Each location also exists on the main road. Nelo’s rehearsal goes back to the title. For his real room, cross the washing floor and use the Fulling Room door. Visiting never writes a register by itself. **Save** can replace the selected hero’s journey. To carry an existing game across files, use **Download** on the old pause map and **Import** in Visits.

### The first return

1. Run through Saltwood. Find Tesa on the tiles. Go high and ring the watch bell. Look at **World** before and after. The town opens beneath your feet.
2. Take the east stair to the quay. The plaza entrance is just west of the stairs. In the middle of the plaza go down to the Arsenal. There is a workshop above the western jetty. The wet drawer buys the catch. Roque’s fitting helps with sounding, and the dive works without it.
3. Pass Gaspar. Swim down between the jetties and east under the second pier. Use the outfall. Alternatively land on the eastern jetty and keep running past its end. On either side of the boundary a moving swimmer can cross at outfall depth without pressing Use.
4. Follow the gold pipe by the stove. Stop under the first bell. Sound the water. The submarine works a shift here. Go down to the left of the long shelf, then east below it and down again. The Roses wheel is **beneath** the grille. Turn it and release the stick.
5. At the top of the lift swim left and pull the ring. Use it again. Come out by the roses. The gate on the left opens onto Calle Lucero. Walk east across the plaza to the quay. Pause there and trace your way back to the water.
6. Next time, follow the plumbing east and down past the Little Mouths. Watch for blue cloth on a wheel near the bottom under Morrow Chapel. Open the grate from below and use it again. Check the laundry, then try that passage with Rosa’s wheel stopped. The third return to town lies much farther east, beneath the lightship.

**V / RB** sounds the water. **E / Y** operates a wheel, talks or takes a passage. **Space / A** kicks. **Shift / B** skims. **Tab / Start** opens the local map. **G / R3** switches charts. On the world chart use the arrows, a D-pad, a click or a tap. Press **G / R3** again for the local map.

## What the maps mean

First Light has 37 locations in the [world chart](../game/45-passage.js), including the entire bay as one continuous simulation. The surface chart folds long streets around the hills. Blue survey cells track visits. Unvisited public streets appear in outline. Selecting a reachable place traces a way there and names the first crossing. Doors appear or change as the story progresses. The watch stair, linen stair, service cage, post office, freight door and submerged connections have different conditions. The chart accounts for one-way trips. It estimates the cost of crossing the bay from the actual position of the diver and the inlets. It counts doors on land. It cannot predict a fighting retreat, a particular tide or whether taking Galván’s boat will save time.

The [local chart](../game/98-low-chart.js) shows ten screens at a time, with an overview below. The full bay spans 48 by 8 survey cells. These are sampling units. The landscape itself consists of **two sky reaches and 39 underwater chambers** over four courses, sharing one tide and clock. Wall positions, opening widths, tides and locked gates are drawn from the playfield. The deep route is optional. The fast surface crossing is deliberate.

### What we took from the reference games

The cracked bridge above a familiar room and the two heights of the laboratory in [Symphony of the Night](https://www.levelwinner.com/castlevania-symphony-of-the-night-walkthrough-part-1/) are good tests for a drawing of a level. When you fall, can you name the room you land in? [Bloodstained’s Galleon and castle maps](https://www.keengamer.com/articles/guides/bloodstained-100-map-secret-rooms-guide/) show the value of legible local sections inside a much larger itinerary. [Team Cherry’s discussion of building Hallownest](https://www.pcgamer.com/how-to-design-a-great-metroidvania-map/) gives us another test. Try drawing the place from memory after one round trip.

For our coast, a wheel underground can open a street you know by the sound of washing overhead. At the Roses wheel, a locked route becomes a current the player can use. On later dives it also gives the submarine a new stop. The next district should have a similarly specific reason to go the long way once.

## Image and motion record

The new sources for the drowned street and foundry are [Drowned](../assets/bg/choirDrowned.webp) and [Foundry](../assets/bg/choirFoundry.webp). [Karst](../assets/bg/choirKarst.webp) and [Quays](../assets/bg/choirQuays.webp) supply cut stone, broken masonry and asymmetrical landings. Generated for this pass with ImageGen. Keep the revised Sleeper from 0.30. The bay uses the existing native canvas by default. **Alt+P** still offers the two coarser print studies.

The [painting code](../game/98-low-plates.js) clips each vista to an architectural boundary. The camera and swimmer cross in real time. No blended landscape swap. The visible jambs and narrow pipes are behind the swimmer. Wide stone shelves are solid. Low-alpha residue is suppressed at atlas preparation, including the creature crops. The HTTP loader releases the source copies after preparation and clears the sea cutouts on departure. A repeatable seam, stretched edge or platform with a false lip is still a bug. For review, capture the basin name, the local map and the approach direction. The map is a folded section of the town. Some door transfers still cut across space, and scenery repeats along the coast.

## Verification

Use the commands in [README](../README.md). The four regular expeditions prove that the old main route still works. The extra [journey test](../tests/narrows-swim.cjs) drives New Game to the Rose Yard and back to the quay through normal keyboard events. The current sweep starts from the prepared visit. [Geometry checks](../tests/narrows-graph.cjs) use a flood at 20-unit intervals plus staged interactions. [Passages](../tests/passages.cjs) checks the graph, the closed watch stair and the changed routes with staged flags. This cannot establish human pacing, input latency or that someone will think to dive at the first pipe. The [controller test](../tests/pad-profiles.cjs) uses simulated native and emulated signals. Verify the hardware on Arch with [this guide](steam-input.md).
