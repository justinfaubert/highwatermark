# The High-Water Mark

**[Download the game](https://github.com/justinfaubert/highwatermark/releases/latest/download/High-Water-Mark.html)** · [Gameplay video](https://github.com/justinfaubert/highwatermark/releases/latest/download/Service-Shaft-preview.mp4) · [Releases](https://github.com/justinfaubert/highwatermark/releases)

Every year the Hotel Miramar sends a list of its drowned to the god upstairs. Every year, someone signs for it.

Open the downloaded HTML in a desktop browser. It includes the game, artwork, sound effects and score. Once downloaded it works offline. The first input unlocks sound. Move up or down on the title screen to hear the intro.

![Celia and a winged letter fight the Addressee in the Dead Letter Office](notes/addressee.jpg)

## Choose a route

- **The Service Shaft** opens by default. Dive for a dead courier’s postbag, breach through a rising jet, wall-kick up the mail shaft and hunt the god of unanswered letters.
- **The Long Arcade** starts directly on the Sunset Viaduct. Eleven rooms span 27 map cells. Clear the bridge, take the high and low paths in either order and find the Regent of Glass. The two forks change how your weapons and dash work.
- **The Seventh Floor** is the original eight-room Miramar story with updated controls and animations. Celia and Silvio start on opposite sides of the waterline. Find the safe, the Tide Spurs and the Bell suit.
- **Night Watch** is an endless practice arena. Each fifth wave brings the Regent. Clear a wave to recover up to two hearts.

Left and right select your hero. Up and down change the route. Press Enter to begin. On a touchscreen, tap the route name to cycle through the choices and tap a hero to start.

## Controls

| Action | Keyboard | Standard gamepad |
| --- | --- | --- |
| Move or swim | Arrow keys or WASD | D-pad or left stick |
| Jump, double jump or swim kick | Space | A |
| Drop through a floating platform | Down + Space | Down + A |
| Fire the pistol | Z, F or U | LB |
| Saber combo and deflect | X or J | X |
| Dash | C, K or Shift | B |
| Interact, confirm or set a lock pin | E or Enter | Y |
| Ring the Bell when equipped | V or L | RB |
| Map, pause, skip dialogue | Esc, P or Tab | Start |
| Mute | M | Sound on pause menu |

Touch controls support multiple fingers. The landscape layout places the two pads beside the game. Gamepad tests used a simulated standard browser mapping.

### First hunt · The Service Shaft

Walk off the landing and swim down. If you get lost, use **E** away from a marker for a hint. **Esc** opens the shaft map and equipment list. The diamond on the right shows your depth. Red points show the remaining watch.

| Find | Use |
| --- | --- |
| The Sounder’s flooded mailroom | Hunt all four aquatic enemies. Cut incoming darts back at their sender. Recover the postbag on the lower right with E. |
| Courier boots and Posthorn | Follow the rising thread of bubbles at the center. Kick upward with Space, steer right as you breach, then land on the right balcony. The Bell suit is now usable with V. |
| Gold walls | Jump into a wall, release the direction, then tap Space on contact. Each kick automatically carries you across. You can steer back after the initial push. Use C to cancel your line. |
| The Postmaster and the upper watch | Defeat all three moths. The winged letter, **The Unsent**, grants a second jump and echoes charged shots. Ring the hanging horn with E. |
| The Addressee | Return a red letter with X to break the wax seal. Follow up while the gauge is blue. Watch the floor during the second movement. Collect the last prayer after the fight. |

Try a wall kick on the outer sides of the final arena. It primes the familiar for 2.6 seconds. Release a charged round before the light fades to strengthen its echo. Returned letters affect the ending.

| Flooded mailroom | Sorting floor |
| --- | --- |
| ![Celia banking between two pikes](notes/mailroom.jpg) | ![Saber strike between two gilded rails](notes/climb.jpg) |

The new hunt has its own equipment and checkpoints. You can retry after falling in battle. Replay in the shaft starts a fresh hunt. Replay in the Office restarts the god fight.

### The Long Arcade · Try this on the first bridge

![Celia catches a wax moth above the Sunset Viaduct while a warden winds up below](notes/viaduct-combat.png)


1. Hold Fire as the first warden approaches. The first shot comes out immediately. Release when the charge turns gold to punch through the shield. Hold Up or Down while charging to bias the aim.
2. Run toward the guard and dash through its lunge. Turn during a saber swing and dash to cancel the swing in the new direction. Jump just after a ground dash to carry speed into the air.
3. Hold Slash for two cuts and a thrust. Catch an incoming red dart with any one of them to return it. Keep connecting hits to earn gold and refill the Bell.
4. Look at the narrow strip above the stage. You are the gold diamond. Red marks show enemies still on watch. The blue line marks the visible part of the room.
5. Press Use away from a door for a hint. Open the map for the current objective. Gold marks your cell, blue records explored cells, and dotted paths show closed connections.

### Beyond the viaduct

The high door in the Orpheum leads to the bells and the Moth House. The low door leads underwater through the Procession. The first fork unlocks the Bell suit. The high fork splits charged shots and the low fork turns the dash into an attack. Look for a second way out of each wing once you have its fork.

The gunsmith west of the starting point sells a saber upgrade, a faster charging spring and toll rights that pay for saber kills. A shortcut connects the shop to the Orpheum once you reach it. Wax moths can drop ammunition that strengthens the pistol. Pikes can leave a scale that shortens dash recovery.

**Retry** restores health and restarts the current encounter with your equipment. **Replay** also repopulates a cleared room or resets Night Watch to wave one. Progress lasts for the current run. Returning to the title or closing the tab ends it.

## Build from source

Use Python 3.9 or newer. The build uses the standard library alone.

```sh
python3 build.py
```

Open the resulting `High-Water-Mark.html`. For a static site, run `python3 build.py --web` and serve the resulting `index.html` alongside `assets/`. The web variant keeps the images external. Both builds embed audio.

### Source guide

| Files | Purpose |
| --- | --- |
| `game/frame.html`, `game/00-*.js` | Canvas, loading, input and gallery props |
| `game/01-world.js`, `game/07-arcade.js` | Rooms, shortcuts, dialogue, loot and encounters |
| `game/02-motion.js` | Movement, platform collision, water surface, currents and wakes |
| `game/03-combat.js`, `game/08-fight.js` | Saber, Bell, pistol, enemies and boss behavior |
| `game/04-game.js` | Fixed 120 Hz simulation, shop, menus and lockpicking |
| `game/05-paint.js`, `game/06-render.js`, `game/09-gallery.js`, `game/10-atlas.js` | Pixel lettering, scrolling stage, effects, HUD and map |
| `game/11-shaft.js`, `game/12-current.js` | Vertical camera, courier gear, checkpoints, local flow, wake and wall kicks |
| `game/13-addressee.js`, `game/14-post-office.js` | Two-phase god, warning marks, vertical map, courier sprites and gear |
| `hero.js`, `foes.js`, `sfx.js` | Sprite animation, equipment placement and Web Audio mixer |
| `assets/`, `notes/` | Source artwork, original music, effects, prompts and production notes |

The game renders to a 960 × 720 canvas. Each gallery uses a scrolling background and separately placed platforms. Hero positions track the soles of the feet. The water model combines a spring surface with currents and local wakes. The Amiga influence is visual and musical. The executable runs in a modern browser.

### Water and movement

The shaft spans 2,880 logical pixels vertically. Its current is an authored velocity field with a central jet, a return flow and decaying local impulses. Darts, bubbles, swimmers and underwater enemies sample the field with different responses. Water entry carries part of the last aerial velocity, and leaving the central plume gives a breach boost. The surface still uses the spring system. The separate Dead Letter Lift experiment has a [contact and wake assignment](notes/handoffs/02-contact-and-wake.md) and remains outside this build.

The art and sprite prompts are in [shaft art](notes/shaft-art.md) and [underwater poses](notes/swimmers.md).

### Campaign regression tests

The optional tests require Node.js, `playwright-core` and Chromium. Build the offline game first. Set `CHROME` to your Chromium executable or use the Playwright browser cache.

```sh
npm install --no-save --package-lock=false playwright-core
export CHROME=/usr/bin/chromium
node tests/campaign.cjs shaft visual
node tests/campaign.cjs shaft silvio visual
node tests/campaign.cjs rich secret visual
node tests/campaign.cjs silvio low secret visual
node tests/campaign.cjs watch visual
```

The tests run keyboard-driven routes in a temporary copy of the game, including both heroes in the shaft, the courier gear, vertical climb, the Addressee, both fork orders, the hidden spring, shop purchases, the Regent and the first five waves of Night Watch.
