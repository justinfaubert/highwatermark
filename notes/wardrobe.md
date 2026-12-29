# The fitting mirror

Open Gear with I in play or from the pause map. On a pad press Start then RB. Tap Gear from the map on touch. Up and Down select an item. Left and Right change between Gear and Pockets. X reads the reverse. E or pad A opens or closes the selected fitting. Escape or pad B goes back. Tapping the glass turns the hero.

The mirror uses the existing painted hero, fittings and skyline. The fittings visible at rest include the Bell, spurs, Nera’s straps, Inez’s knot, the Pelican Eye and the flying letter. The blade shows its temper in a cut. Internal changes like a spring have their own icons. Silvio and Celia remember their weapons differently. Each weapon counts its own finishing blows from this build onward. The counts exclude practise and returned shots.

## Adding an item

Ownership still lives in flags. New purchases and drops start equipped. Keep shops, map discoveries, one-time loot and story conditions keyed to ownership. For reversible fittings add an entry to wardrobeWear and use worn(id) for the actual power and visible effects. The register rejects duplicates, unknown fittings and fittings absent from the save. Omitted stowed lists preserve the previous behavior. Controls, mobility unlocks and quest objects stay available even with every clasp open.

Sunsteel and Violet salt can work together. Felt liners and cork straps also fit together. Stowing The Unsent removes its charged echo while preserving the upper gallery’s split round. A held wall boost expires when the letter is put away. Changes persist with the next ordinary save. The mirror pauses the run and never advances a watch.

Run node tests/wardrobe.cjs with or without --web against a local build. This exercises both heroes, the map and direct entries, three input paths, weapon history, save validation, equipment removal and stacked shots.
