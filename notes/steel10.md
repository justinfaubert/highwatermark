# The third cut

Try the Viaduct with either sibling. Catch the first guard as his arm comes forward. Match the height of the flame and tap the saber on blue. The leaves close together at the same instant. His shield drops and the next hit is worth five extra damage. The little shield crest while he waits shows which height he is guarding.

Try three separate saber presses on an open guard. Land the first two and watch for a gold crescent inside the second sweep. The third stroke now carries two strands of light. Finish level to drive forward, high to rise from a planted foot, low in the air to dive. Underwater the last thrust follows the swimmer’s spine and pushes water into the current field. On a controller aim with the right stick, or use the movement direction with the saber button. With a mouse right-click above, through or below the opponent’s ribs.

## Reading a shot

A white pearl rides above every shot the blade can turn. This cue and collision use the same check. Returned shots change to blue and lose the pearl. The Bell pulse can still clear hostile shots.

| Source | Shape | What works |
| --- | --- | --- |
| Warden | Red dart | Turn immediately |
| Serein watch | Barbed orange harpoon | Turn immediately |
| Ray or Cantor | Green roe with trailing filaments | Turn immediately |
| Regent | Rotating glass kite | Turn immediately |
| Addressee | Wax-sealed envelope | Turn it to open the seal |
| Moth or the captain’s central round | Violet crescent | Earn Moon catch at the Sounding House |
| Balcony fan centre, extra warden round, falling glass | Black spines with a red eye | Dodge or move out of its path |

Three clean counters against the brass man teach Moon catch. Saves that already have the passage open know it. The captain’s separate Second point lesson still sends a water blade through the line behind a parried fencer. With no prior training the captain’s flanking harpoons can be turned while his centre shot must be avoided.

## Numbers for the next pass

- Holding the saber plays the regular 2, 2, 4 chain. Tapping each stroke within 470 ms of the previous start and dealing damage with the first two earns a 2, 2, 6 chain. The existing 142 ms input buffer counts. Hit-stop pauses the clock. Clipping two foes in one arc counts once. A miss, blocked hit, room change or held repeat breaks the bonus. A fresh third cut has 212 pixels of reach on land, up from 179. Underwater reach increases from 1.12 to 1.27 body lengths.
- A reflected shot deals 2 instead of 6. A learned crescent deals 3. The Pearl heart adds 1 to either. For 210 ms subsequent returns shatter on the same victim, keeping a fan from paying out several full returns. The Addressee keeps its own letter and seal rules. Second point still deals 6.
- Guard, moth, pike and ray liveries alternate by spawn order within a type. Cached enamel colours reuse the same registered painted frames, hitboxes and stats. Salt guards retain their uniform. Distinct attack poses for both heroes come from resequencing the existing sheets by height, chain and timing. A future art pass can add painted transitions between these poses.

## Reproduction

Build with `python3 build.py --web`. Set `CHROME` if needed and run `node tests/steel.cjs --web` for both heroes, including blocked versus learned crescent, all seven families, double returns, finishers, early holds, misses, late presses, shield, captain, decks and save. `node tests/soundings.cjs --web` covers the actual lessons. `node tests/balance.cjs --web` repeats the [0.9 benchmark](balance.md).

Viaduct means from 12 classic-lens trials per tactic on this pass follow. Times include hit-stop. The pilots can read precise positions and timings. A human playtest should check if a first-time player understands the pearl, can tell the second hit landed and can distinguish a low flame from a coin at full speed.

| Pilot | Clears | Seconds | Hearts lost |
| --- | ---: | ---: | ---: |
| Hold saber | 12 | 25.09 | 6.17 |
| Mix weapons and dodge | 12 | 12.33 | 2.83 |
| Return incoming bolts | 12 | 14.56 | 0 |
| Read the blade | 12 | 11.20 | 1.92 |
