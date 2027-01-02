# Gear and pockets

Open Gear with I in play or from the pause map. On a pad press Start then RB. Tap Gear from the map on touch. Up and Down select an item. Left and Right change between Gear and Pockets. X opens an enlarged detail. Up and Down still browse while the detail is open. E or pad A equips or stows the selected fitting. Escape or pad B goes back. On touch, tap a row, then the named action. Double arrows move five items at a time.

The small hand on the portrait dial shows the watch after the bell rings. The purse, health and charge or fitting count read from the current run. Celia and Silvio remember their weapons differently. Each weapon counts its finishing blows outside practice and excludes returned shots. Inspecting an item shows its working effect alongside a personal detail. Moth wax, brass wire and silk thread appear in Pockets with current quantities, Inez's prices and her recipe. Birdy's sail appears in Gear once earned. Its detail view animates the owner's flight sheet while the world stays still.

The old costume experiments stay out of the two journal pages. The register validates old cosmetic selections and discards them on load. Real purchases, upgrades and the stowed list carry over. The two square paintings in `assets/hero/kitPortraits.webp` are cropped under individual bezels. The proportions stay constant across both screen shapes.

## Adding an item

Ownership still lives in flags. New purchases and drops start equipped. Keep shops, map discoveries, one-time loot and story conditions keyed to ownership. For reversible fittings add an entry to wardrobeWear and use worn(id) for the actual power and visible effects. The register rejects duplicates, unknown fittings and fittings absent from the save. Omitted stowed lists preserve the previous behavior. Controls, mobility unlocks and quest objects stay available even with every clasp open.

Sunsteel and Violet salt can work together. Felt liners and cork straps also fit together. Stowing The Unsent removes its charged echo while preserving the upper gallery’s split round. A held wall boost expires when the letter is put away. Changes persist with the next ordinary save. The journal pauses the run and never advances a watch.

Run `node tests/wardrobe.cjs` with or without `--web` against a local build. This exercises both heroes, the map and direct entries, three input paths, weapon history, supplies, save validation, equipment removal and stacked shots. `tests/pearl.cjs` checks old saves and portraits at both widths. `tests/quay.cjs` checks that fitting sunsteel leaves the Red Sash performance intact.
