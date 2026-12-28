# The High-Water Mark
## Chapter I • The Seventh Floor

A short, standalone action adventure for the browser. You need only the finished HTML file to play. Pick Celia or Silvio on the title screen. They meet the same crisis from different sides of the waterline.

### Controls

| Action | Keyboard | Standard gamepad |
| --- | --- | --- |
| Choose a character | Arrow keys, Enter | D-pad, A |
| Run or swim | Arrow keys or WASD | D-pad or left stick |
| Jump or kick toward the surface | Space or Z | A |
| Saber combo and deflect | X or J, hold to repeat | X |
| Dash | C, K or Shift | B |
| Interact, confirm, set a pin | E or Enter | Y |
| Ring the Bell | V or L | Right bumper |
| Map and pause, skip dialogue | Esc or P | Start |
| Mute | M | Sound option on pause menu |

On touch screens choose a portrait and use the controls around the game. Tap the dialogue box to advance. Gamepad mappings assume a standard browser controller layout. Physical controller hardware has not been verified.

### The first five minutes

- From the Miramar, go right to the raft and press Down to dive. Swim down and left to the lit hatch. Silvio begins on the other side.
- Interact at each diamond. Press Use away from an object for a hint. The pause screen shows a map, your current objective and equipment.
- At the wall safe, set each pin while the moving needle crosses the gold strip. There is no penalty for missing. Double jump with the Tide Spurs, then dash toward the chest. If you fall, kick upward and jump again after breaking the surface.
- Watch for a flash from an enemy’s eye. Dash through a charging pike or strike the bright darts with your blade. A Bell blast uses the full cyan bar. Hits refill it faster. After both watches fall, ring the Bell by the red jewel.
- Cleared the sluice? Follow the upper path in the garden. Listen for the music underneath it.
- The inn counter sells a refill and a saber upgrade. A pike can drop a scale that shortens the dash cooldown. Equipment is applied automatically.

Retry Room restores health and resets the current encounter. No progress is saved between sessions. The final panel lists the rooms you visited. The story is complete for this demo.

### Rebuild or edit

Run `python3 build.py` in this directory using Python 3.9 or later. The script creates a single `High-Water-Mark.html` beside itself. Double-click it to launch. There are no dependencies to install, external audio calls, or required server processes.

| Path | Purpose |
| --- | --- |
| `game/frame.html` | Responsive canvas, touch layout and keyboard help |
| `game/00-init.js` | Input, loading, state |
| `game/01-world.js` | Eight rooms, platforms, dialogue, progression and interaction points |
| `game/02-motion.js` | Movement, the water surface, currents and wakes |
| `game/03-combat.js` | Enemy state machines, saber, Bell, rewards |
| `game/04-game.js` | Fixed 120 Hz simulation, menu state, shop, lockpicking |
| `game/05-paint.js`, `game/06-render.js` | Pixel font, scenery, overlays, menus and effects |
| `hero.js`, `foes.js` | Animation registration and sprite drawing |
| `sfx.js` | Web Audio mixer |
| `assets/` | Pixel artwork, sprite sheets and original MP3s |
| `notes/` | Image prompts, visual references and audio notes |

The game paints at 960 × 720 in a 4∶3 frame. Platform positions are in logical pixels and the hero’s position is the center of the soles. Room backgrounds are individual illustrated plates. Water uses a damped surface wave model, currents and decaying local vortices. It does not simulate fluid in each pixel. The prototype targets modern browsers with a retro Amiga-inspired look.
