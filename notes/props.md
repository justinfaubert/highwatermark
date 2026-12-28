# Miramar fittings

The single RGBA atlas lives at `assets/bg/props.png`. The built-in image generation tool drew these objects with the viaduct and hotel as references. The canvas renderer draws only the five isolated sprite rectangles. It uses integer coordinates to keep edges stable when the camera scrolls.

Pass `prop(kind, x, y, w)` the horizontal center, floor height and desired width. The ledge is anchored to the top of the playable surface. The other four sprites sit on their bottom edge.

| Kind | Suggested width | Drawn height |
| --- | ---: | ---: |
| ledge | 180 | 60 |
| font | 80 | 135 |
| chest | 85 | 51 |
| door | 89 | 155 |
| relic | 39 | 55 |

The crystal at the top of the checkpoint fountain sits three-quarters of the way up. The shell crest and drapery occupy the top quarter of the archway. A width of 110 makes its clear opening about 140 pixels tall.

## Final art prompt

Use case: stylized-concept. Create ONE production game sprite atlas, horizontal 3:2, real RGBA transparent background. Assets for an original 1990 era Amiga pixel art 2-D side-view platformer. Image 1 and image 2 are visual references ONLY for matching the pearl, rosy shell and golden architectural details, black indigo ribbed shadows, crisp low resolution and the side-on perspective. Output only five new individual objects with dry clean silhouettes and empty transparent margins. NO scene, text, numbers, borders, panels, frames, labels, background, shadows on floor or watermarks. No clouds or glows outside the edges. No characters. No photographic antialiasing. No decorative marks floating outside any sprite.

All five must be on one canvas. Arrange all distinct sprites with ample fully transparent space between (at least 50 pixels) and at edges (at least 40 pixels). Each object is a single sprite, completely visible and isolated with no overlaps. Exact orthographic front elevation for the whole sheet, just like the reference. Consistent horizontal ground. Make the five shapes clean and instantly recognizable from a distance at native Amiga game resolution. Strict low resolution pixel art with confident chunky square pixels like Deluxe Paint magnified at 6x, hard stepped edges, a dark navy outline, gorgeous ivory and rosy nacre highlight pixels, warm gold glints, bands of dramatic blue-black and purple shadows, confident economical clusters with very sparse checker dithering. Hand-crafted, an elegant, stylish, lavish and nearly alien civilization inspired by seashells.

TOP LEFT area across first two thirds of canvas: One long, perfectly level horizontal floating platform, three-and-a-half times as wide as it is tall. A continuation of the exact walkable platform from reference one, with a ruler-straight luminous cream gold top edge running uninterrupted from left to right for a character to stand upon. Absolutely nothing pokes up above the straight lip. The underside is a series of exquisite scalloped, midnight blue shell ribs with luminous mother of pearl and gilt edges, tapering down to a single central gold bud. It is floating entirely independent, no support columns and no legs.

BOTTOM LEFT CORNER: One CLOSED big beautiful sturdy treasure coffer in mother of pearl, gold fittings, ornate rounded lid, broad vermilion red enamel panels, single chunky gold keyhole lock. Horizontal flat bottom and front view.
In the generous clear space BETWEEN this coffer and the overhead ledge: a separate small egg-shaped vivid pink and ruby-red faceted power jewel in an ornate gold teardrop pendant with a little pair of gold shell fins, totally isolated with padding on all sides.
BOTTOM MIDDLE of canvas, to RIGHT of coffer: One elegant and tall checkpoint fountain altar, a bright glowing CYAN faceted crystal like a teardrop emerging in the middle of a pearl scallop shell, thin threads of bright turquoise water falling into a matching brass basin on a carved blue-and-gold marble pedestal. Flat bottom.

RIGHTMOST third, full height: One magnificent tall open archway portal with fluted brass uprights, nacre accents and a scalloped oyster fan crowning the tall arch. Large open area IN the doorway is solid black, opaque near-black midnight blue leading into darkness, with just two slender gold glints on the threshold. The door has straight uprights on both sides of opening and a thin flat threshold. The arch opening is wide and tall enough to walk through. Aspect ratio of this sprite alone is roughly 2 wide by 3 tall. No pedestal or floor beneath any sprites. Crisp, richly shaded, highly readable. Entire image outside the five silhouettes is TRANSPARENT.
