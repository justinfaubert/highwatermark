# The Low Choir · creatures at the glass

The [bestiary](../game/99-beasts.js) uses the three sheets below. I used the built-in ImageGen tool with transparent backgrounds and kept each sheet at its original resolution in the WebP assets. The game cuts the cels at half gameplay size once, then stamps them at double size. The two returning swimmers, the ray and the pike, use [the original shoal](../assets/foes/shoal.png).

## A swim through the first arches

Float behind a ray and try the same crossing while holding Grab. Release into a kick. Take one of the Psalter’s cords and wait for the red sparks to reach the hand. Try again after teaching Paz an uneven rhythm over supper. Rest among the three bells in the second reach.

A Shroud closes around the last sound it heard. Kick once and turn quietly. A sounding pulse carries over the shrimp, puts out a window and can start a claw drawing back. When the claw opens, the line is already fixed. Slip across it. Try leaving the wall behind you at the Jaw.

Cut along a stroke. Turn sharply across it and compare the recovery. A kick during the last 150 milliseconds before impact turns an incoming bite aside and opens the attacker. Follow the gold thread behind a Weaver. A wound sends it away. Killing it takes the current away for that journey.

Above and below the Choirmaster’s exhale, water comes back toward the shell. Ride in there. Watch the vents in the spiral for the inhale and cut while they are bright. The organ pipes warn of the next exhale. Feel what changes in that channel on a later crossing.

## Checks

Build the static copy with `python3 build.py --web` and run `CHROME=/usr/bin/chromium node tests/choir-beasts.cjs --web`. Build the self-contained game with `python3 build.py` and omit `--web` from the test. The checks stage each animal in the game. They cover both heroes and widths, a mid-hold save, an interrupted lunge, kitchen timing, a noisy and a quiet approach, an aimed snap in either direction, the counter, the lost lane and the boss’s two currents. The last check plays the entire fight using movement and attack inputs.

## Source paintings

### [assets/bg/choirBeastsMaster.webp](../assets/bg/choirBeastsMaster.webp)

```text
Use case: stylized-concept
Original playable sprite atlas for The Low Choir, a submerged cathedral realm in The High-Water Mark, a lavish 1992 European Amiga action exploration game. Genuine TRANSPARENT alpha background everywhere outside each figure. Exceptional authentic Deluxe Paint PIXEL ART. Hand-placed blocks of colour, sculptural high contrast clusters, crisp stepped dark edges, jewel-like dithered highlights, sharply readable on the game's 480 × 360 lattice enlarged exactly twice. Chiaroscuro with a strong cold rim light from above. Small deliberate palette of bone white, rust, ochre, bruised violet, blue-black, silt grey, and luminous oxidised copper verdigris. The strange pathos of flesh and architecture grown together at bottomless ocean dusk. Haunting, ancient and grand rather than cute or gory.
Exactly FOUR separated sprites of ONE magnificent colossal original boss creature in a two-column two-row grid on square canvas, equal square cells. Each swims in strict flat side view facing RIGHT. Body fills about 80% of cell width and almost as much height. FULL body with plenty of transparent margin. The Choirmaster. A huge nautilus with its spiralled pearly shell grown into a towering cathedral pipe organ of pale sculpted vertebrae. A fan of bone-white flute pipes with dark hollow mouths rises up like a mitre from the shell. A perfect ornate spiral in cutaway with luminous verdigris seams and struts of ivory enclosing deep velvety violet hollows. At lower right a massive stern hooded head with just ONE startling large bright turquoise jewel eye, a glowing siphon like a speaking trumpet and a fan of sinuous long tapered rust red tentacles tipped in cold mint, curling and reaching out to the RIGHT below its eye. One memorable sculptural silhouette. Make its face readable.
Animation, keep shape and proportions exactly. TOP LEFT hovering resting with arms coiled tight. TOP RIGHT breathing IN through a round open siphon, all tentacles uncurl and fan forward, pale mint vents open along the shell. BOTTOM LEFT singing EXHALE, powerful pearly mint light burns inside siphon and every pipe, arms wave backwards against body, head tilts up. BOTTOM RIGHT falling silent, eye shut, head drooped, tendrils hanging limp, all lights dim.
Same costume, anatomy and angle through each creature's animation. No extra sprites, no text or labels anywhere, no dividing lines, no grid markings, no background, no shadows beyond sprites, no flames, particles or FX beyond the silhouettes. All fully contained in each cell with broad clear transparent margins all sides, isolated from each other and from outer edge. Leave true transparent gaps to allow precise cropping.
```

### [assets/bg/choirBeastsVeil.webp](../assets/bg/choirBeastsVeil.webp)

```text
Use case: stylized-concept
Original playable sprite atlas for The Low Choir, a submerged cathedral realm in The High-Water Mark, a lavish 1992 European Amiga action exploration game. Genuine TRANSPARENT alpha background everywhere outside each figure. Exceptional authentic Deluxe Paint PIXEL ART. Hand-placed blocks of colour, sculptural high contrast clusters, crisp stepped dark edges, jewel-like dithered highlights, sharply readable on the game's 480 × 360 lattice enlarged exactly twice. Chiaroscuro with a strong cold rim light from above. Small deliberate palette of bone white, rust, ochre, bruised violet, blue-black, silt grey, and luminous oxidised copper verdigris. The strange pathos of flesh and architecture grown together at bottomless ocean dusk. Haunting, ancient and grand rather than cute or gory.
Exactly EIGHT full-length vertical sprites on a 4-column × 2-row grid, four per row in separate tall equal cells on a landscape 1536 × 1024 canvas. All eight are side view floating in deep water. Long tall individual silhouettes. Match proportions in animation.
TOP ROW shows FOUR consecutive animation frames of the SAME creature, the Psalter. A radiant bone WHITE jellyfish resembling a hanging carved chapel bell with orange gold clapper, its white cap crowned with lacy translucent buttresses and scalloped ivory rim. Long grey plaited bell cords like long hair hang down from inside, grouped into a single thick rope twining at bottom with tiny ochre bell-knots. Strong beautiful distinct oval bell shape with a visible dark violet throat. Frame 1 floats still. 2 draws in tight for a pulse, cords bend left. 3 flares wide open ringing with the clapper visible, cords swing right. 4 contracts, cords ripple back down.
BOTTOM ROW shows FOUR consecutive animation frames of the SAME second creature. The Shroud. A terribly tall emaciated faceless phantom monk of drowned kelp wrapped in long torn windblown drapery and tattered mouldering ribbons, green verdigris veined with bruised violet, rim-lit with pearl. No body, no legs, just robes. Cowl has no face, absolutely black inside, and long angular sleeves empty like the folds of a worshipper at silent prayer. Unbearably sad. 1 Suspended upright in prayer front view, hands folded. 2 turning in profile to look RIGHT, cowl lifts, 3 floating forward toward the RIGHT with tattered robes swept back, 4 opens sleeves wide toward the RIGHT in a terrifying enveloping gesture, pointy strips of kelp trailing.
Same costume, anatomy and angle through each creature's animation. No extra sprites, no text or labels anywhere, no dividing lines, no grid markings, no background, no shadows beyond sprites, no flames, particles or FX beyond the silhouettes. All fully contained in each cell with broad clear transparent margins all sides, isolated from each other and from outer edge. Leave true transparent gaps to allow precise cropping.
```

The first sheet had a translucent haze between the figures. I supplied it to the same tool for a second pass with the following prompt.

```text
Use case: background-extraction. Keep the existing 8 sprites exactly in their existing positions, colours and original sizes and aspect ratio. Remove the translucent grey haze in the backdrop completely. Return all eight sprites as cutouts, with clean, fully transparent alpha=0 everywhere around them and in between them. No atmosphere, no fog, no glow, no extra surfaces. Preserve the crisp full figures, white jellyfish bells and tattered green robes, including rope tassels and sleeves. True empty TRANSPARENT backdrop.
```

### [assets/bg/choirBeastsShoal.webp](../assets/bg/choirBeastsShoal.webp)

```text
Use case: stylized-concept
Original playable sprite atlas for The Low Choir, a submerged cathedral realm in The High-Water Mark, a lavish 1992 European Amiga action exploration game. Genuine TRANSPARENT alpha background everywhere outside each figure. Exceptional authentic Deluxe Paint PIXEL ART. Hand-placed blocks of colour, sculptural high contrast clusters, crisp stepped dark edges, jewel-like dithered highlights, sharply readable on the game's 480 × 360 lattice enlarged exactly twice. Chiaroscuro with a strong cold rim light from above. Small deliberate palette of bone white, rust, ochre, bruised violet, blue-black, silt grey, and luminous oxidised copper verdigris. The strange pathos of flesh and architecture grown together at bottomless ocean dusk. Haunting, ancient and grand rather than cute or gory.
Exactly NINE side view sprites on three-column by three-row grid, three per row in equal landscape cells. Wide landscape canvas. All creatures swimming horizontally in strict side profile, facing RIGHT, fully contained with clear gaps. Each row shows THREE animation frames of one creature.
TOP ROW the Lamp-wife. A round dark violet anglerfish like the drowned turret of a house with a single square window lure burning amber with little red curtains hanging from a hooked stalk forward of its nose. A single tiny icy eye and lower jaw of great slender hooked teeth. 1 hanging still, jaws shut, lit window. 2 winding up with sharp toothed jaws parted and light OFF, window dark. 3 biting, gaping huge black mouth open, fins swept back and window dark.
MIDDLE ROW the Bonewright. A beautiful squat pale ivory snapping shrimp with a whole gothic cathedral of rib arches rising from its back and ONE absurdly enormous scarlet rust red pincer pointing forwards RIGHT; bright emerald eye, curling delicate whiskers, segmented pointed lobster legs. 1 claw closed, legs tucked up. 2 raised claw cocked OPEN VERY WIDE, leg tips stretch out, antennae up. 3 claw fully extended ahead and snapped shut. Keep body same size.
BOTTOM ROW the Weaver. A very long sinuous elegant slender ribbon eel in brilliant luminous copper verdigris with gold face, bright dorsal fin like a long comb of parallel bone needles, forked tail like a loose plait of silvery golden thread. Flat horizontal body facing RIGHT. Swims in three successive waves travelling down its spine. 1 tail bends high UP left. 2 stretched horizontally. 3 tail curves far DOWN left.
Same costume, anatomy and angle through each creature's animation. No extra sprites, no text or labels anywhere, no dividing lines, no grid markings, no background, no shadows beyond sprites, no flames, particles or FX beyond the silhouettes. All fully contained in each cell with broad clear transparent margins all sides, isolated from each other and from outer edge. Leave true transparent gaps to allow precise cropping.
```
