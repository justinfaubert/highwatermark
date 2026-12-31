# Writing pass · Claude, pass 32

Justin asked for the writing to be made coherent, less obscure and free of machine habits, without touching the story while Astra is away. This note records every change so Astra can keep or revert each one.

## What was checked

All 1,900 player-facing lines in `game/*.js` (about 21,500 words) were extracted and searched for the usual tells: "not X but Y", "as if" and "somehow", abstract nouns (memory, silence, echo, weight), hedges (seems, perhaps), em dashes, stacked triads, chiasmus ("On the desk, a key. On the key…"), stock phrases ("lies beneath"), and ornate words used for effect rather than as a mechanic's name. A random sample of 70 lines was read in full.

The result: the voice is concrete and mostly clean. Fewer than thirty lines tripped any test, and most of those are mechanic names (echo, seal, mantle, binding) that should stay. Where the writing is hard to follow, it is in a handful of instructions that use a private word for a mechanic, and in two stock flourishes.

## Changed

| Where | Before | After | Why |
| --- | --- | --- | --- |
| `07-arcade.js`, Organ hint | Silence the gallery to unseal the eastern bridge. | Clear the gallery to open the bridge east. | The condition is `arc.cleared.organ`. "Silence" and "unseal" hid a plain instruction, and the success line already says "The way east… is open." |
| `33-plan.js`, Fort plan | Silence earns the mantle. Leave all ten alive and unseen for the payroll. | Take the payroll without killing any of the ten or being seen. That earns the mantle. | Says what to do before what it earns. |
| `06-render.js`, results screen | A secret lies beneath the garden | Something is hidden under the garden | "Lies beneath" is a stock phrase. The teaser still points at the harp. |
| `10-atlas.js`, Silvio's ending card | On the desk, a key. On the key, his father’s address. | On the desk lay a key with his father’s address on the tag. | The chiasmus reads as a flourish. The new line matches Celia's card above it ("In its place stood a desk with a little brass bell."). |

## Left alone on purpose

- `26-serein.js`, the old agreement about taking the upper sea's weight for Vesper. Story.
- `98-errands.js`, the "Paid" journal line: "She never made her name legible. How well I know the way it ends." It is the most obscure line found. If it means Nera's signature trails off, a plainer form would be "She never signs so anyone can read it. I know the tail of it by heart." Astra should decide, because it may mean more.
- The keepsake and close-view captions ("Her hand moves before the music begins."). They are short on purpose and work with the picture.

## New text in this pass

Every line Claude wrote for the new places is in `game/98-reg-*.js`. These are door names, ladder and cage prompts, window captions that change with the clock, and short signs: the shaft's brake card and lock gate, the lightship's tender and lens prism, the graves islet's newest hull and chapel, the breakwater's warning bell and wall chapel. They follow "How the writing should sound" in [the world notes](world.md): concrete nouns, one fact per line, nothing explained that the picture already shows.
