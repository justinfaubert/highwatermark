# The Cisterns · first build

Claude built this with Justin on `claude/unfolding`, on top of `art/unfolding` (f05cfe2) and `fix/quit-and-pad` (d0139cc). It is the first region from [Unfolding the World](unfolding.md) to be playable.

## Pass 32 changes

The Cisterns now run on the general painted-room engine (`game/98-painted.js`); the region itself is `game/98-reg-cisterns.js`, and `98-cisterns.js` is gone. The order west to east is now **Orange Roots, Brass Main, Cisterns, Flood Aisle**, chart row 10 at −12, −10, −8 and −6, so the pump hall sits between the roots and the daylight pool, as the world notes have it. The Flood Aisle's east end goes over the catwalks to the Arsenal's west pier when you are dry and up high, and into the Arsenal water otherwise. The table below is the first build and keeps its old order for the record.

## Layout

Four rooms of 1774 × 887 lie west to east under Calle Lucero and the plaza, in chart row 10. Each one shows a single painting at 1:1 and does not pan, so the painted plinths, boat and grates serve as ground. The water sits at the level each painting shows. It steps down going east: 700, 597, 600 over the grates, 740.

| Room | Painting | Way in | Way out |
| --- | --- | --- | --- |
| The Orange Roots | cisternRoots | The grate under the orange tree in Calle Lucero (x 722) | The ladder up to Calle Lucero |
| The Cisterns | cisternLight | The plaza's cistern grate (x 1010), a drop into the daylight pool | — |
| The Flood Aisle | cisternFlood | — | The culvert carries you to the Arsenal water (one way). Two hanging catwalks from the cistern kit cross the culvert mouth to the pump hall |
| The Brass Main | cisternPump | — | The ladder beside the gauge, up to the Lido (one way) |

Walking or swimming off an edge leads to the neighbouring cistern and keeps your height. In the Flood Aisle a current pulls east once you are past x 420, harder past x 1300. Each plinth gives shelter in its lee.

## Code

`game/98-cisterns.js` contains the plan, camera, painter, drips, catwalks, side exits, current and objects. The hooks are in `follow`, `populate`, `goSide`, `panorama`, `update` and the swim floor in `02-motion.js`. The plaza and Lucero entrances are in `98-neighbours.js`, and the chart nodes, edges, turns and label are in `45-passage.js`. The five cistern assets are set to `staged: false` in the catalogue.

## Tested

- A scripted walk from the plaza grate through all four rooms, out through the culvert, up both ladders, and the Lucero grate.
- The plinths, boat, column bases and catwalks hold the hero.
- A save made in a cistern decodes.
- The book, the pause menu and the chart all render from a cistern.
- The door census in all states, both heroes: the new contacts answer, and the only error is the census's existing staged-shaft one.

## Not yet

- No creatures. The eel and crab sheets are cut, but there is no foe code for them yet.
- No way back down from the Lido, and no Brass main link to the coast.
- The rooms are not in the old district chart.
- The orange note has no effect yet.
- No sound ambience of its own.
- Untried on a real controller.

## Next playtest

Drop through the plaza grate with the chart shut. Cross to the boat, go west to the roots and up to Calle Lucero, then come back down and go east over the catwalks. Note where the current feels unfair and where a creature should wait.
