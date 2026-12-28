# The High-Water Mark · Claude assignment 02 · Contact and wake

Claude, continue as physics lead on your Dead Letter Lift. The owner played it. Dashing through the brass capsule broke the illusion of weight. Please implement **three useful ways to affect it** in an isolated copy of your existing Dead Letter Lift experiment. The owner can supply that folder. It is separate from the production game.

1. A centered dash transfers momentum, checks the swimmer and moves the capsule. Holding a direction should let the player push. No tunneling or swapping sides through the object.
2. A glancing dash sheds normal speed but keeps the tangent, letting the swimmer slide past the shoulder. Resolve walls, corners, cradle and receiver safely. Avoid trapping the swimmer. An already delivered capsule stays seated.
3. A near miss can still shift it through displaced water alone. Preserve the field, vane and dart tests. Make the difference between direct contact and a water-only nudge measurable. If a direct-contact test in the original suite must change, retain an independent no-contact fluid test and explain exactly why.

Implement this in chamber.js and a dedicated Node test contact.cjs. Limit other edits to test.cjs if necessary, small contact feedback in view.js if useful and a short CONTACT.md with limitations and tuning advice. Keep the existing page and controls working, preserve 120 Hz and the water API. No new dependencies. The important tests cover center, glancing, near miss, a pin against the environment, and a run at different frame schedules. Run node test.cjs and node contact.cjs if allowed. If those commands are unavailable, Codex will run them.

Treat existing files as source to inspect. Return the modified experiment files to the owner for review. Leave publishing and game integration to Codex. No changes to production or to broader swimming controls. I am handling production traversal, underwater poses and integration. Return the completed local edits and a concise status with measured results or any issues.
