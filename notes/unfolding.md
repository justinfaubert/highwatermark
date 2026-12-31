# Unfolding the World

An art handoff for the 0.31 branch point, a89970e. The Narrows remains the current local game. These are candidate paintings and production atlases. Justin and Claude can place them one region at a time. The [prompt record](unfolding-art.md) covers every image, including the nine additions. The [catalogue](../assets/unfolding.json) has stable keys, staging status, plate metrics and cut coordinates.

## Read the collection

Open `Unfolding.html` beside the assets directory. The review works offline. In a source checkout, `python3 tools/unfolding.py` builds it. In the handoff archive the page is ready to open after extraction.

- Search by key, title, district or pose. Use **Additions** for the extra paintings. Inside a painting, the left and right arrow keys turn the page within the selection.
- **Game window** samples a 960 × 720 area at source resolution. Drag in either direction. **Celia** adds a scale reference from the current game. Tap to place her feet, or her centre in the water. In the shaft the cage follows the cable. **2× grid** reduces this sample to 480 × 360 and displays it doubled. The browser can fit the result to a smaller screen. This is a scale check without the optional district colour remap, game physics or collision.
- On either breakwater painting choose **Turn the tide** to compare the same crop. **Save PNG** always saves the source asset without overlays.
- Choose a pose or prop name to isolate it. Up and down step between cuts. Play cycles through the pose catalogue in order at a fixed inspection rate. Build moves from the appropriate subsets, for example the thief’s three runs. The poses still need timing and game contacts.

| Wave | Requested | Additions | Contents |
| --- | ---: | ---: | --- |
| I | 19 | 3 | Long Roofs, Covered Stairs, Cisterns, common bearings |
| II | 17 | 3 | Sea Cave, Hadal Nave, Lightship |
| III | 28 | 3 | Coast, Wire Shaft, harbour, props and remaining cast |

## Nine extra paintings

These are environmental proposals. None of the stories or interactions below has been added to a save.

- **roofsSwifts**. A blue dovecote has the wrong tenants. In the last still minute before rain, let the swifts leave all at once. You should hear the change before you see the storm.
- **stairsKeel**. Somebody built a kitchen under an upturned boat. On the way down you could hear a spoon knocking the inside of a pot through a patch in the keel. On the way up you can finally see the stove.
- **cisternRoots**. The orange tree in the square has a second crown under the city. One fruit hangs in it. An orange dropped in the market could tell you where its drain goes.
- **caveMirrors**. Air caught under branches looks like a line of silver coins from below. Test whether their reflections can teach the swimmer to find air without an icon.
- **hadalPort**. The living structures inside a rib cage follow the shape of the harbour. Leave the resemblance unexplained.
- **lightshipRoom**. The keeper lets the optics project the city upside down above the bunk. It should go dark for a moment when someone crosses the gallery. A close view for the cabin, with large furniture that needs a separate scale decision before anyone walks inside.
- **choirKilns**. A school of flat fish leaves a broken kiln full of plates. For one second the pottery appears to be departing.
- **shaftShoes**. The water mark passes below the pairs of shoes the cobbler saved and above a single boot.
- **harbourGraves**. Upturned hulls stand over empty graves. The newest hull still has its paint. The inverted boat over the kitchen has a different meaning after the walk back.

## Import

39 plates live under `assets/bg` beside 11 transparent kits. There are 23 transparent sheets under `assets/foes`. The 35 wide plates are 1774 × 887. The four vertical plates are 1774 × 1774. Kits and sheets are 1536 × 1024 or 1024 × 1024 RGBA. The Wire Shaft list named ten objects under an eight-piece heading. All ten are present in five columns and two rows.

Each item in the JSON has a repo-relative `path`. Each frame has a `cell` and a tight `rect`, both in whole source pixels as [left, top, width, height]. Rows run from top to bottom, columns from left to right. Use the recorded rectangle when the image width or height is indivisible by the grid. A transparent remainder pixel can separate neighbouring cells. The 92 pieces and 131 poses include grouped objects such as lines of clothing and a small shoal. The companion cut archive contains each tight image separately, with its offset within the original cell in `frames.json`.

```js
const [x, y, w, h] = item.frames[i].rect
ctx.drawImage(atlas, x, y, w, h, left, top, w * scale, h * scale)
```

Use a common scale across each actor’s poses. The upright sequences are bottom registered. Swimmers are centred. Body anchors, footsteps, pike reach and collision still need authoring against the drawn figure. Treat decorative kit pieces as individually sized. Leave the beam and drying prints translucent.

The existing builder automatically includes loose PNGs. On the art branch it skips exact paths marked `staged: true` in the catalogue. Set the field to `false` when the matching room consumes that file. When working from the ZIP on an older game checkout, keep the art in a separate directory until the small staging change in `build.py` is merged, or copy only the files being used. The ZIP includes a patch under `integration/` for that purpose.

## Checks and limits

- Each master was produced with ImageGen. The horizontal paintings are at their native dimensions. The vertical originals were 1254 square. For the top plate only, the source cut is [0, 10, 1234, 1234]. All four were point sampled to 1774 square to keep the wire near x 922. Use a lintel or iron threshold at each joint. The masonry courses vary.
- The delivery paintings use indexed PNG palettes. Local masters retain full colour. An audit using the One Grid study’s Hann-windowed 64-pixel spectral measurement across each full plate gave a mean of 8.52 px. 38 of 39 were in 7–9 px. `hadalConstellation` measured 6.71 px. Keep the faint points in the eye. Camera crops and the eventual assembled screen will give other values.
- On all 39 plates the mean luma in the left quarter exceeds the right. Only use this as a sanity check. Reserve `landmarkKit` for shared silhouettes. Watch the embedded bell, mast and beam positions when placing neighbouring viewports. These paintings are separate views, not seamless tiles. Use hard occluders at changes of viewpoint.
- The deep paintings and mid-depth cave have no strong orange or red light. Treat the green entrance and the porcelain kiln as shallow water. Keep the red lamp in code. Bone highlights on several creatures include warm neutral edge pixels. Recheck under the actual depth pass.
- The high-tide painting uses the low-tide painting as a reference. The leaning lamp moves slightly at its base. Anchor any collision to the wall and swap pictures behind spray. The closest drowned doors read large beside a 136 px swimmer. Use them for distance and check the walkable sill before assigning an entrance.
- The sheets were repacked from the visible alpha, including separate staggered cuts for the thief’s leap and the guard’s pike. Minimum measured clearance is 18 px. Zero alpha outside every piece. No shipping character sheets or live map records have changed.

## Suggested first walk

Start above the forest and walk toward the storm. Hear the watchman's steps through the tiles. Get down by the kitchen. Take the wire past supper, hear the winch slow and spot the one boot below the salt line. Find the tree again under the square. Test the route in reverse with the chart shut before expanding east. The player should be able to name the room overhead.
