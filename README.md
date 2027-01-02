# The High-Water Mark

**[Play The Late Set · 0.45.0](https://justinfaubert.github.io/highwatermark/?v=0.45.0)**  ·  [Offline game](https://github.com/justinfaubert/highwatermark/releases/tag/v0.45.0)  ·  [Training hall](rigging-loft/README.md)

Every year the Hotel Miramar sends a list of its drowned to Vesper. Every year, someone signs for it.

![Celia answers the copper drums](notes/screens/late-set.jpg)

**The Late Set.** Wait for the kettle round under the orange tree on Calle Lucero. Follow Tomasín to the Lido. Once Lidia rigs the bakery line, try a cold delivery over the harbour. The hot run pays four gold. Ask Berta how much it costs to hire a pair of drums.

**The third pocket.** At the Proof House, bring Roque a measure of night salt. He’ll cut a sleeve from a worn press blanket. Take one moth wax and a silk thread for a better price. The warden’s Sounding cuff fits over it.

[The kettle run and controls](notes/late-set.md) · [Roque’s sleeve](notes/salt-sleeve.md) · [Compare all four fittings](notes/screens/fittings.png)

![Over the harbour](notes/screens/lucero-line.jpg)

**Hot Water Included.** At the Lido in Santa Liria, take the stair between Simón and the dancing floor. Amadeo is back from the funeral. He pays more than Roque for a pair of night salts. Ask Lidia about the wedding ring, listen to the band through the boards, and try the water before you take the job.

**Going below.** Visit the Low Choir and ask Nuno about the comb beneath his stove. The pump warden in the Brass Main has a new piece of equipment for either hero. Ask about his wrists.

[Route, controls and optional spoilers](notes/hot-water.md) · [The Sounding cuff](notes/sounding-cuff.md) · [The Low Choir dive](notes/night-salt.md) · [Birdy fits the offcut](notes/screens/offcut.jpg)

**Start with Celia.** Follow the silver fish. In the other kitchen, knock a rhythm on the middle door before you feed Peanut. Listen for it when you wake. Leave by the blue door, ride the laundry basket and follow Birdy over the roofs.

**A moment at the shutters.** At night in Berta’s room, stop on the left side of the balcony opening, a few steps from the desk. Press Y or E to let Celia’s hair down. Wait for the wind. Hold A, E or the screen to lean out.

**The Offcut.** Birdy has a sail on order. After the bell you can collect her pay under the washing, advance the six pennies or trade materials. Visit Inez at the Lower Bell if you want to work on the sail yourself. Meet Birdy again above the quay. Once she’s fitted the cloth, jump, kick again and hold Up into the fall. Try the high ridge west of the bell.

[Play through the order](notes/offcut.md) · [Gear and Pockets](notes/wardrobe.md) · [The shutter](notes/screens/shutter.jpg) · [The sail pattern](notes/screens/order.jpg) · [The new journal](notes/screens/gear.png)

**The brass flood marks.** Pause beside a mark for half a second. Its inscription goes quietly into the High-water marks entry in your journal while you’re in that district.

**Beyond the first bell.** Go east through the gunsmith’s shop. The first shield on Sunset Viaduct can turn and cut low if you jump too early. Clear his head on the blue beat, land and strike while his back is open.

<details>
<summary>Coming home after a fight</summary>

If Celia takes a hit, you can buy a tonic or walk back while the cut is fresh. Take the tile stair west of the ferry. At the far left of the roofs, jump up to the washing basket. Ride down and go left to the blue door. Try the closer view with RB or V. Approach Birdy with Y or E, then hold A or Space to offer your hand. B or Esc lets you step back. You can change your mind.

![Birdy turns the clean end toward her sister](notes/screens/offer.jpg)

</details>

On a tablet, use the **Play** link above with a browser and an Xbox controller or touch. Allow time for the first swim to load. For offline play download the single HTML release to a computer. Saves belong to the browser and site that made them. On desktop you can export from Pause with **O** and import from the title with **I**.

| Action | Xbox | Keyboard |
| --- | --- | --- |
| Move or swim | Left stick | Arrows or WASD |
| Jump or kick | A | Space |
| Dash | B | Shift |
| Cut | X | X |
| Guard | LT | G |
| Closer view at home | RB | V |
| Use in town | Y | E |
| Confirm a story action | A | Enter or E |
| Open Gear | Menu then RB | I |
| Inspect an item | X | X |
| Fit or stow | A | E |
| Pause or skip the prologue | Menu | Esc |

[Sunset Viaduct](notes/screens/cut.png) · [Home with Peanut](notes/screens/home.png) · [The first swim](notes/screens/narrows.jpg) · [Releases](https://github.com/justinfaubert/highwatermark/releases)

## Build this campaign

Run `python3 build.py` in the repository and open `High-Water-Mark.html` for offline play. For on-demand loading, run `python3 build.py --stream`, then `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local player](http://127.0.0.1:8000/stream.html). The campaign and the training hall have separate players.

## Training hall

**[The Rigging Loft V · The Measure](rigging-loft/README.md)** · [Tablet download, 35 MB](https://github.com/justinfaubert/highwatermark/raw/refs/heads/main/rigging-loft/Loft-V-Tablet.zip) · [Full repository](https://github.com/justinfaubert/highwatermark/archive/refs/heads/main.zip)

On a tablet extract the one HTML file and open it in a browser. Tap **Measure**, then **Watch**. On a desktop open **rigging-loft/index.html** and press **N**, then **G**. The training hall runs offline, separately from the campaign below.

## Earlier builds and development notes

[Home Waters 0.26](https://github.com/justinfaubert/highwatermark/releases/tag/v0.26.0) · [Arch Linux 0.26](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Linux.zip)

## The Narrows · 0.31 local playtest

In 0.31 the game started in Saltwood. Choose **New Game** to walk from Saltwood to Santa Liria. The optional places are accessible in play. **Visits** holds the prepared starts. **Archive** keeps the earlier stories, trials and their saves. The older build notes below describe the controls at the time of each release.

- **V / X** opens Visits. Choose a place with up and down. Left and right change pages. Confirm with **Enter / A**. **Esc / B** goes back. You can click the destination directly.
- **Tab / Start**, then **G / R3**, opens the world chart. Choose a room to see how it connects. The watch bell opens the city. Explore it in one save.
- Walk from the quay into the plaza. Head down to the Arsenal, then east over or under the pier. At sea, follow the gold pipe to the first kitchen. Find the wheel beneath the first grille. Ride the water back to the garden.
- **F3** opens controller setup. Both native pad and desktop profiles can learn the whole layout. Use **Gamepad** in Steam for analog movement.

[Route and design notes](notes/narrows.md) · [Steam Controller](notes/steam-input.md) · [Independent test brief](notes/claude-narrows.md)

## The Low Choir · 0.30

Build this branch. On **First Light**, press **Y on the keyboard**, push the **right stick down** on a pad or click **Choir**. You can also enter through the eastern outfall below the Arsenal. The shortcuts start independent visits. The downloads above remain the public 0.26 edition.

Pick fennel on the first high landing. Dive under the white plume. **V / RB** sounds the water, **Space / A** kicks, **Shift / B** skims, **E / Y** handles objects and **Tab / Start** opens the chart. To bring the catch back to Santa Liria, choose **Pier** on the chart. At the Proof House look in the wet drawer.

[Playtest and discoveries](notes/low-choir.md) · [Swimming](notes/choir-motion.md) · [Bestiary](notes/choir-beasts.md) · [Celia and Silvio](notes/choir-costume.md) · [Art record](notes/low-choir-art.md)

## The Proof House · 0.29

Build this branch, choose a hero and press **F2** or **Y** on First Light. Ask Roque for work. Hold **E** or **Y** to take the glass, then use the chain under the arch to the left. Release in the gold twice and take it back to him. **Up** brings the glass into the light and **Down** frames both figures. **V** or **RB** switches camera distance while walking in the shop or at Paz’s. The downloads above are the public 0.26 release.

[The route, the fitting and the new camera](notes/proof-house.md) · [Paintings and prompts](notes/proof-house-art.md)

## A Place at Table · 0.28

Build this branch and press **O** or **LB** on First Light to visit Paz while she cooks. **E** or **Y** uses the oranges, stove, chair and table. Share supper, lift the cup with **Up**, then tap **Down** in a rhythm she can remember. Come back the next evening in the same journey. **Q** or **X** still starts the walk home. The downloads above are the public 0.26 release.

[Playtest route, animation and checks](notes/at-table.md) · [The Little Mouths](notes/little-mouths.md)

## Long Stride · 0.27

Build this branch to try Celia’s new run, independent aim, land and water combat, wall contact, quiet approach and reactions along the route. Wear **Mother of pearl**, with or without the Cormorant. Start with **T** and run past Nico, then try the same crossing in felt soles. The downloads above are the previous release.

[Playtest route and frame comparison](notes/long-stride.md)

## Home Waters · 0.26

Choose Celia and press **T / RB** to start in Santa Liria. Walk left from the net shop. Stop beside the ferry and hold **Up**. Look again after supper. At the cobbler’s, read Peanut’s collar and visit him a second time.

![Celia looks towards the Lower Bell](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Home-Waters-Bay.png)

From First Light press **H / LT** for the Arsenal. Move right to the brass drum. Stop as the palm touches, then jump from the hand or go on over. Hold **Down** approaching the water, drop and catch the same edge. Ride the bubbles up and steer for the ship’s ropes.

Wear **Mother of pearl** for the new painted movement. **I → Left → Up → E** adds the Cormorant. In 0.26, other outfits, Silvio and specialist actions including combat use the earlier animation. Back up your journey with **O** on the map. Use **I** on the title of a fresh download to import it.

[The movement catalogue and playtest](notes/home-waters.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.26.0/Chart-Room.html)

## In the Round · 0.25

Stand beside Gaspar for nine seconds. Watch his hand, then his back. The second check on the line comes from below. Take the western jet back to his side and see if he notices your landing. Up on Calle del Aire, bring the lift to Nina’s window. Return after the shoes do.

![Silvio in his service coat, in three views of the dressing glass](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/In-the-Round-Silvio.png)

Open the [Fitting Glass](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/Fitting-Glass.html) offline for a closer look. Pick Run, tap **1** for quarter speed, and press **S** or **C** to switch leads mid-stride. **J** shows the joints. **O** overlays the neighbouring poses. This separate study has no access to your saves.

[Animation and engine notes](notes/figure.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.25.0/Chart-Room.html) · [Native Godot study](tools/figure-godot/README.md)

## The Pearl Diver · 0.24 archive

The controls and clothes below describe the original study. The current campaign uses the [gear journal](notes/wardrobe.md).

Choose a hero and press **H or LT** on First Light to start at the diving pier. Stand beside Gaspar. Watch Celia’s hand when the line pulls tight.

![A study in the game’s dressing glass](https://github.com/justinfaubert/highwatermark/releases/download/v0.24.0/Pearl-Diver-After.png)

**I, then Left** opens Armour. On a controller, pause, open Gear with **RB** and go left. **E / A** changes an outfit or a piece. **X** turns the figure. **Z / LB** previews a walk, a run and a swim. Change clothes as you move. Your equipped powers stay with you.

Celia has six outfits with interchangeable pieces. Silvio can change into his linen shirt or an embroidered evening coat. Take either of them to the Lido, out on the ship’s prow or down under the eastern pier. If you find something there, look up the street on its stamp.

[Clothes, controls and screenshots](notes/pearl-diver.md) · [Motion study](https://github.com/justinfaubert/highwatermark/releases/download/v0.24.0/Pearl-Diver-Motion.webp) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.24.0/Chart-Room.html)

## The Arsenal · 0.23

A man on the quay is paying out a line. Every so often it jerks in his hands, twice. He gives it one pull in reply.

![Gaspar’s diving party](https://github.com/justinfaubert/highwatermark/releases/download/v0.23.0/Arsenal.png)

**Choose First Light, pick either hero and press H or LT** for the Arsenal. You can also walk down from Plaza de la Luna. Dive off the end of the pier, swim up through a white column and catch a rope above the hulk. Go deep under the eastern pier if you want to know what the fleet kept there.

**West of the Arsenal** is a shell on the Lido gate. Turn it to switch on the mirrors. Use the gate again and choose **Go inside**. On the floor, tap **E or Y** on the beat. Take a good look at the old man’s coin.

**For Peanut**, start in Santa Liria with **T or RB**. Try the canvas fish by the cobbler. He has a second wind.

[Play guide and screenshots](notes/arsenal.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.23.0/Chart-Room.html)

## High Windows · 0.22

There are two men in white shirts waiting under the awning. On the second floor a woman keeps looking out.

![Nina at the second window in Calle del Aire](notes/high-windows.png)

**Choose First Light and press RT or U** for a visit with either hero. Or jump to the balcony over the red door in Plaza de la Luna and take the stair marked AIRE. Use the chair in the middle or climb on the outside. Hold against a downpipe to slide. Jump again to kick off.

Use **Y / E** to approach. In a close view use the **D-pad / arrows**, **A / E** to handle the object and **B / Esc** to leave. The street keeps moving in the spyglass. Try it when the Lido lights come on.

[Guide and screenshots](notes/high-windows.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.22.0/Chart-Room.html)

## Blue Hour · 0.21

Paz finishes her shift above the bay. You can walk home with her.

![Celia and Paz walking towards Belén’s garden in Santa Liria](notes/blue-hour.png)

**On First Light, choose a hero and press X on a controller or Q on a keyboard.** You can also click **Walk home**. The shortcut starts ten seconds before the shift bell. Use **Y** or **E** at the red gate on the right. Tilt the stick gently or hold **T** with a direction to keep pace with Paz. The walk leaves your existing save alone until you explicitly save.

Visit the garden through the green gate. Turn the shell outside the Lido. When the blue door opens, take the left chair and use it again for supper. Try another evening. At the red door you can get a room of your own. Berta at the oven can help with the price.

[Blue Hour guide and screenshots](notes/blue-hour.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.21.0/Chart-Room.html) · [Celia’s visit](https://github.com/justinfaubert/highwatermark/releases/download/v0.21.0/Celia-Lucero.json) · [Silvio’s visit](https://github.com/justinfaubert/highwatermark/releases/download/v0.21.0/Silvio-Lucero.json)

## Night Shift · 0.20

Someone who died on Tuesday is still drawing wages. Take the red pennant stair on the washing floor above Santa Liria. Follow the lantern.

![Celia on the second freight hook](notes/night-line.png)

**Try the new crossing immediately.** On the First Light title, choose a hero and click the right stick **R3** or press **F1**. Choose Resume. Both visits start at the west pier. Your own journey stays in its slot unless you explicitly save over it.

**Hold LB and run right**. Jump with **A** just before the end of the pier. Let go of A, keep LB down and jump again as each hook swings up. **Y** is for talking and inspecting. Hold Down through landing to keep quiet. The machine covers a heavy landing when the rollers reverse. You can always talk to Paz.

**If A does something else**, click the left stick **L3** at the title or on the map, or press **F3**. Test A. Select Learn face buttons with Menu and press A, B, X, Y in order. The panel also recognizes an Enter key coming from a desktop layout. Set Steam Input to Gamepad for both sticks and the triggers.

The four new masters run from Copper Light at the title into The Wind’s Daughter in the forest, Breakwater on the Arcade and The Cantor in battle. [Listen and read about the mix](notes/score.md).

[The Night Line](notes/night-line.md) · [Controller setup](notes/steam-input.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.20.0/Chart-Room.html) · [Celia’s visit](https://github.com/justinfaubert/highwatermark/releases/download/v0.20.0/Celia-Line.json) · [Silvio’s visit](https://github.com/justinfaubert/highwatermark/releases/download/v0.20.0/Silvio-Line.json)

## Saltwind · 0.19

Above the falls someone has strung three enormous instruments between the sea and the stars. Play them before you meet Birdy. She can hear you all the way from the kitchen.

![Silvio at the Scallop as Saint Elmo opens fire](notes/saltwind.png)

In **First Light**, run east through the Saltwood. Jump over the nautilus before the falls. From the first brass grate hold **W** or **Up**. When the heron’s feet come level with yours, steer right. Press **E** or **Y** at the strings. Jump off the eastern lip, let go of Right and hold Up in the next column of leaves. The lower path is still open.

Play all three to open the east stair and earn the **Storm reed**. Charge a shot, leap and fire down and back. Watch how much farther you go. A charged round resists the wind. A light one will bend.

[Start at the falls as Celia](https://github.com/justinfaubert/highwatermark/releases/download/v0.19.0/Celia-Wind.json) · [Start as Silvio](https://github.com/justinfaubert/highwatermark/releases/download/v0.19.0/Silvio-Wind.json) · [Route and creatures](notes/saltwind.md) · [Recordings and credits](notes/field-recordings.md) · [Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.19.0/Chart-Room.html)

Press **I** at the title, select one of the JSON saves and press **Esc**. To move an existing game between builds, press **Esc** then **O** in the old game first. Only saving on the new map replaces that runner’s local slot.

**Widescreen is the default.** Press **B** for the other lens and **F4** or **Alt+Enter** for fullscreen. A saved lens setting is respected. Rooms painted for a single 4:3 view keep their original framing.

**On Arch Linux**, extract the Linux download and add `play-linux` to Steam as a native non-Steam game. Use Steam Input’s Gamepad layout. The launcher requires Python 3 and Chromium. It uses its own browser profile and includes both practice saves. Read [the setup and control guide](notes/steam-input.md) for Heroic, rear buttons, trackpad aim, reconnecting and saves.

## Running Cut · 0.18

Over the Saltwood road, seven lantern kites wait between the boughs. Run right after the hive. Take the first long vine with **E**, release E and jump with **Space** as the boots start to rise. Tap **X** as you reach the red bird. Tap again after each hit. Keep **D** held through the landing, take one stride, then jump off the moss.

Look for the star above the blue bird. Press **S + Shift** in the air to spring off its head. Hold **Space** through the impact for more height. Release S, tap Space again at the crest and hold **E** for the next vine. Try it before you acquire the spurs.

![Celia and Silvio from vine release through the running cut and the next catch](notes/running-cut.png)

[Practice as Celia](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/Celia-Hive.json) · [Practice as Silvio](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/Silvio-Hive.json) · [Route and screenshots](notes/running-cut.md) · [Movement research](notes/movement-study.md) · [Character design](notes/character-in-motion.md) · [Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.18.0/Chart-Room.html)

For a practice save, press **I on the title**, choose the downloaded JSON file, then press **Esc**. Save with **R** on the map only if you wish to replace the local journey for that runner and route.

## High Air · 0.17

Choose **First Light → New Game**. Run right with **D**, hold **E** at the first vine tied with red wool, then keep **W** held until you pull onto the bough. Open the map with **Esc**. There is a whole road above you.

![Celia over the Wind Viaduct](notes/high-air.png)

Past the hive, keep running until gold comes off your heels. **Jump with Space, release it and tap it again near the top** to turn your speed into a somersault. A fast swing or a long fall can give you the same lift. Or hold **S** on the descent and tap **Space** just before you hit the moss.

[Two routes, animation comparison and R&D](notes/high-air.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.17.0/Chart-Room.html)

## The Broken Mile · 0.16

Choose **First Light → New Game**. Run right with **D** and hold **E** to take the first vine tied with red wool. Try climbing with **W** and sliding back down with **S**. There’s soft ground beneath you here. At the tree, climb the root or jump towards the lip and keep pressing in to pull yourself over.

![Celia over the second channel with Santa Liria and a sail across the water](notes/broken-mile.png)

Beyond the hive the road breaks twice. **Hold E across the gap** to take each vine. Swing with **A/D** and tap **Space** as your boots start to rise. Try releasing early, then late. You can save during a swing. If you miss, the current returns you to the last bank you stood on.

[Controls, pictures and playtest](notes/broken-mile.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.16.0/Chart-Room.html)

## Poise · 0.15

Walk with **T + D**. Watch the heel lift and the weight move over the front boot. Let go of T and run at the first low bough. Jump, hold towards it on the way down and watch the outside hand reach up. Now try jumping away from the same hold. Both runners can do it.

![Celia pulls herself up, Silvio kicks away and Celia turns in the air](notes/ascent.png)

**[Atelier](https://github.com/justinfaubert/highwatermark/releases/download/v0.15.0/Atelier.html)** lets you compare Celia’s last walk, run, stop and jump against two new takes without seeing the labels. The F8 study now requires a development build made with `python3 build.py --atelier`. The playable download uses the painted figures throughout.

[Playtest and measurements](notes/poise.md) · [Editable Celia model](https://github.com/justinfaubert/highwatermark/releases/download/v0.15.0/Celia-Atelier.zip) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.15.0/Chart-Room.html)

## Footfall · 0.14

**Enter** begins a new game, even when you have already saved. **R** continues the selected journey. Starting over leaves the old slot intact until you save on the map with that hero and route.

Walk east with **T + D**, release **T** to run and reverse just as the back heel lifts. Try a running jump. Both runners now carry their weight over a planted foot. Press **N** from the title to visit Nelo for practice. Tap **X** on each touch to link the cuts. The first descends, the second rises and the third carries the shoulder through a turn.

![Celia and Nelo in the Mill](notes/footfall-mill.png)

[Movement, controls and screenshots](notes/footfall.md) · [Compare 0.13 with 0.14 offline](https://github.com/justinfaubert/highwatermark/releases/download/v0.14.0/Footwork.html) · [Measurements](notes/smoothness.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.14.0/Chart-Room.html)

## Living Hours · 0.13

**Press Enter for First Light.** Once the runner appears, hold **T** with **D** or the right arrow to walk. On a controller ease the left stick forward. Stop a body length before the blue bird at the waterfall and face it for two seconds. If it flew, look up on the moss. **J** opens the journal.

![Celia, a quiet hand and a kingfisher](notes/kingfisher.png)

- Try a running jump. Release the direction in the air, then try again with it held all the way through the landing.
- Watch Birdy pass the martins. Take Peanut to the Lower Bell. Visit the Mill window after the apron delivery. Swim past the wheel with the sluice open and closed.
- To bring a save over, press **Esc** then **O** in the earlier game. At the new title press **I** and choose that file. Press **Esc** to play. Save with **R** on the pause map when you are ready.

[Things to look for](notes/living-hours.md) · [Character sheets](notes/living-art.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.13.0/Chart-Room.html)

## The Fulling Room · 0.12

**Press N at the title to try the bout.** Choose your runner first with Left or Right. Press **E** to meet Nelo and choose **Fence to three**. This rehearsal leaves your saved journey alone. To keep the reward, visit him in **First Light** through the door just left of the great window on the washing floor.

![Silvio answers the stick and scores his first touch](notes/fulling-room.png)

- Tap **X** three times in reach. Try a different height on the third. Hold **W** to cut high or **S** to sweep. With the wrapped saber, left-click to cut towards the pointer and right-click to guard.
- Watch for the brass to turn blue. Match its height and cut again while his hand is open. Or dash past with **Shift** and turn. If you need room, hold **G** and back away.
- Win the knot and use **I** to try it on the road. Look for the stair back to Rosa. There is a second way to open it.

[The duel and the new footwork](notes/fulling.md) · [The sounds of the Mill](notes/mill-sound.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.13.0/Chart-Room.html)

## The Saltwood · 0.11

**Press Enter for First Light.** Let the road run for a moment. Try both paths through the cedars. At the first bridge, look for a step close to the water and use E. Keep that thought until you see Birdy.

![The salt road before the first bell](notes/saltwood.png)

- Hold toward a high branch as you descend to catch it. Hold in to climb, press Down to drop or jump to kick off. On the roofs add Up to catch a ledge. Compare the descent down a root before and after taking the comb to Alma.
- After ringing the bell, take Down and Jump to the lowest street. Look for the freight cage halfway along it. Follow the laundry to the **Mill of Small Hours**. Try stopping the wheel. Stand at the window for a few seconds, then open the journal with J.
- Saber and pistol are always both in hand. Left mouse fires, right mouse cuts, **G** guards. On a gamepad **LT** guards, the right stick draws the pistol out of that guard and aims it, **RT** fires and **X** cuts. Let the stick go and the blade comes back up. Read the brass fan of the wardens before the darts fly.

![The washing floor looking back towards Santa Liria](notes/mill-window.png)

[Route and screenshots](notes/saltwood.md) · [Hands and guard](notes/guard.md) · [Writing](notes/writing.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.13.0/Chart-Room.html)

## Tide Table · 0.10

**Press B to switch between classic and wide.** The larger rooms show a third more of the world at the same height. The map also has a camera switch. On a controller use **Start, then LB**.

![Nera’s workshop and the ship beyond the Lower Bell](notes/sail-loft.png)

- **Take a passenger.** Press **T** from the title, find a sprat in the eastern nets and visit Peanut by the cobbler. Head for the ferry and let him jump aboard before you leave. Watch him at Inez’s stall. Take the little sail beside her to meet Nera and Baltasar.
- **Open Gear with I.** On a pad, press **Start, then RB**. Switch to Pockets with Left or Right. Inspect an item with X and use E to fit it or put it away. Try landing near a guard with and without the new soles.
- **Try the third cut.** From First Light, press **Down, then Enter** to go straight to the bridge. Land two distinct saber taps. Try finishing high, level or diving. Watch the enemy’s point and the closing leaves of light.
- **Read the shot.** A white pearl marks a shot you can turn. Violet crescents need a lesson. Black spines pass through a blade. In the image below, seven shots and three wardens are lined up in the game renderer for comparison.

![Seven shots and a three-cut finish on the bridge](notes/third-cut.png)

[Routes and screenshots](notes/tide-table.md) · [Combat](notes/steel10.md) · [Gear](notes/wardrobe.md) · [Traversal research](notes/traversal-research.md) · [Offline Chart Room](https://github.com/justinfaubert/highwatermark/releases/download/v0.10.0/Chart-Room.html) · [Director’s notes](room/README.md)

## Soundings · 0.9

**Enter** begins the story. To try the new fencing immediately, press **Down** once from First Light and start **The Long Arcade**. The first warden on Sunset Viaduct will meet you halfway.

- Look for the guard’s point at head, rib or knee height. **Up + X**, **X** or **Down + X** selects a line. Attack around a guard or tap the matching cut when the point flashes blue. Follow through while the guard is open. Use **Space** to jump near a swordsman.
- Right-click at the intended height or aim the right stick and tap **X**. Moving the mouse leaves a small point. Both heroes lower the gun after firing. A fresh trigger press takes aim straight away.
- A charged shot can spend itself on a shield. The sentry can still return fire. Get behind the shield, duck through a lunge or send a bolt back with the saber.

![Silvio reads the first warden on Sunset Viaduct](notes/steel.png)

**Press T** to start in Santa Liria. Find Peanut by the cobbler on the west quay. Try reading his collar. There’s a silver sprat in the fishing nets at the other end of town. Watch the paving by his paws after you feed him.

![Peanut and Celia outside the cobbler’s](notes/peanut.png)

Beneath the street, a fencing master can teach you the three heights without costing a heart. An old gate leads into the Orpheum. Someone in Fort Serein remembers the way here. In the story, take a moment with the pilot book and look through the glass.

![Celia meets the captain in the Sounding House](notes/soundings.png)

[Routes, lessons and spoilers](notes/soundings.md) · [Balance checks](notes/balance.md) · [Art sources](notes/soundings-art.md) · [Project memory](PROJECT.md)

## First Light · 0.8

**Press Enter and follow the Saltwood road east to the roofs of Santa Liria.** Left and Right choose Celia or Silvio. Press A on a controller. With a pointer, select a hero and choose New Game. The first bell is due. Birdy has Celia’s spurs.

![Celia follows Birdy across the tiled roofs at dawn](notes/first-light.png)

Move with **A/D**, hold **Space** for a full jump and use **E** to take the rope. Watch the six houses across the water when you get the second pull right. If the timing gives you trouble, try twice and then hold Use. You can take your time on the roofs. Birdy waits for you.

- **Follow your curiosity.** The landing beside the bell leads down to the ferry. There's a second entrance under the roofs. Down + Jump drops to a lower walk. Find out who pays for the bell, where Birdy goes between watches and what a sail costs.
- **Keep a journal.** Press **J** while playing, or open it from the map. Left and Right turn pages. **H** toggles extra guidance. On a controller press **Start**, then **X**, and toggle guidance with **RB** in the book. Time stops while you're reading.
- **Make your own route.** In First Light you can slip past patrols in five of the galleries. The tuning forks still have guards. The old districts are connected to this journey, including the fort, the Service Shaft and the route to the Regent. The original Miramar story and Night Watch remain separate.
- **Save by hand.** **Esc**, then **R** saves in this browser. At the title choose the same hero and route and press **R** to resume. **O** on the map downloads a portable copy. **I** on the title imports it and opens the map paused. Save explicitly to replace the local slot. First Light has its own slot for each hero.

For a direct start press **T** for the town, **G** for the fort, or choose **Other starts**. The town and fort entrances share the Long Arcade slot for that hero. From First Light, **Up** selects the Service Shaft and **Down** selects the Long Arcade. To revisit an older save, use its original route.

[Portable saves](notes/portable.md) · [Hosting and streaming](notes/stream.md) · [Art sources](notes/first-light-art.md) · [The first two hours, design and spoilers](notes/two-hours.md)

## The Changing Watch · 0.7

**Press T to start in Santa Liria.** Take the ferry to the Lower Bell and speak to Alma. If she asks about the cup, speak to her again. Choose **Carry the red tin**. Back on the quay, go to the salt boat between the ferry and Nico. At Fort Serein, look for the winch beside the chest. Keep the two ground sentries on duty and wait out of sight until they meet.

**Press G for a fresh start at the fort.** The two sentries exchange posts if left alone. Take one out and hide them to see how the other reacts. Each yard remembers its watch when you leave and come back.

![Celia listens to Lio and Paz at the change of watch](notes/changing-watch.png)

Hold **W or Up** near a brass rail. Release to hang, climb down with **S**, step sideways onto a nearby ledge or press **Space** to kick away. An alerted guard can follow on a rope ladder. Watch the landing arrows. A charged shot can knock the guard off the ladder.

[Guide and spoilers](notes/changing-watch.md) · [Rail movement](notes/rail.md) · [Pursuit](notes/pursuit.md) · [Project memory](PROJECT.md)

## Fort Serein · 0.6

**Choose Celia or Silvio, then press G, press B on a gamepad, or choose Other starts and click Fort Serein.** This starts a fresh Long Arcade run. In First Light you walk there: from the Quay take the blue stair, go up under the last arch and out along the breakwater. Escape opens a plan of both yards. To save, press R on the plan. To continue, select the same hero and The Long Arcade on the title screen, then press R. Keep the file in the same location and use the same browser profile.

![Celia catches a sentry on the quay below a second patrol](notes/fort-serein.png)

The fort collects a toll on every sack of salt that enters Santa Liria. There are five sentries in each yard, one reserve behind each bell, and a way through without confronting anyone.

- **Watch the lantern.** Hold Down to sneak. Get close behind a guard and hold Use until the grip bar fills. Pull back to bring them with you. A guard who sees the struggle can call for help. Anyone who finds a prisoner can try to free them. Hold Down and Use again to drag them behind the blue crates.
- **Take the high road.** Jump against a brass rail and press Jump again while sliding. Down + Jump drops through a deck. Hold Use on the way down, directly over a sentry, to make a louder aerial grab.
- **Spend a coin.** R or Back/View throws 1 G. A second coin can make the same guard suspicious. The blue stretch on the watch bar marks the surf, which masks most movement. A guard who loses you will search your last known position.
- **Watch the captain.** Sever the alarm line above the scales or begin your hold during the surf. If a sentry starts a call, a charged shot can interrupt it. Be ready to dodge a thrust or deflect a bolt with your saber.
- **Bring Mara’s chipped cup.** After setting the table in the Lower Bell, crouch on the lower quay in the Salt Pans during surf and press Toss to fill the empty cup. Crouch and toss again to douse a lantern. A current caught underwater also works. Throwing water costs no gold.

You can steal from the Weigh House before clearing the fort. Once both yards are clear, take the charter at the east desk and decide who controls the scales. Return to the fort and meet the people who moved in. **Reset** on the fort plan offers a fresh watch before the vote. Spent coins stay spent and unique treasure stays yours.

[Fort guide, rewards and production notes](notes/fort-serein.md) · [The watch](notes/salt-watch.md) · [Hero animation](notes/sneak.md) · [Music](notes/serein-music.md)

![Celia meets Nico on the quay at Santa Liria](notes/santa-liria.png)

## Santa Liria · 0.5

**Press T or RB on the title screen to start in town.** You can also choose Other starts and click Santa Liria. Left and Right choose Celia or Silvio first. If you’re already in the Long Arcade, walk west through the Gunsmith. Both entrances share one campaign and save slot per hero.

Walk left to meet Nico, take the little ferry out to the Lower Bell and ask Alma what she needs for supper. Press **E** or **Y** near a person or object. You can also click or tap one within reach. Use Up or Down to choose a response. Open the map to see the town, your provisions and the next step.

![Alma and Inez in the market beneath the Lower Bell](notes/lower-bell.png)

- **Follow Peanut.** A little fish from the drying rack can lead you to an accessory that rewards well-timed swim kicks.
- **Climb above the cobbler.** Jump up both awnings for the fruit in Alma’s recipe. You get one jar per run. Decide whether to keep it or sell it.
- **Put money to sea.** Nico needs 12 G for a net. Talk to him again when a patrol falls. He pays 9 G for each new route you open.
- **Visit the last post.** Bring the chipped cup. Dip it with Use, watch the tide and lift it when the water turns. Take it to the table between Alma and Inez.
- **Come back for supper.** Return after delivering the last prayer from the Dead Letter Office. This also works if you delivered the prayer before meeting Alma.

**To resume a town save**, choose The Long Arcade and the same hero, then press R, Back/View or Continue. T always starts fresh. Saving is manual.

This is a playable chapter in development. Vesper appears at the shore. His fight and the larger crafting system are future work. The [production notes](notes/santa-liria.md) contain story spoilers, asset credits and the rules for the new water mechanics.

## Return Post · 0.4

![Celia and a winged letter fight the Addressee in the Dead Letter Office](notes/addressee.jpg)

**To try the controls immediately**, start The Service Shaft. Move off the landing, swim down and sight along the barrel with the mouse or right stick. Keep moving past a guard while holding Fire. When the sight turns gold, swing it back over your shoulder and release. The recoil can carry you out of reach.

**To jump straight to the viaduct**, select The Long Arcade in Visits → Archive. Follow the low door in the Orpheum into the Procession. After the patrol falls, look for a winged envelope above a hatch near the east end. You can visit the mailroom now and finish the original route later.

| Shooting against the drift | The opened mail hatch |
| --- | --- |
| ![Celia aims behind her as she swims](notes/free-aim.jpg) | ![The hatch to the Service Shaft](notes/mail-hatch.jpg) |

**To save**, open the map with Esc or Start, then select Save with the mouse, tap the button, or press R or Back/View. Each hero has one slot per story route. Saving again replaces that slot. Choose the same route and hero on the title screen and click Continue or press R or Back/View. The game loads paused. Enter starts a fresh run without writing over a save. Night Watch is a practice mode and has no save slot.

Saves use local browser storage. Reopen the same file at the same path in the same browser profile. Private browsing, moving the HTML file, clearing site data or changing profiles can make a save unavailable. If the browser blocks saving, the map says so.

## Choose a route

- **First Light** opens by default. The road and roofs lead to Santa Liria, with a side passage to the washing floor and the Sail Loft. The bell, Birdy’s rounds, the journal, an optional glide and a way back across the roofs belong to this journey.
- **The Service Shaft** starts at the flooded landing. Dive for a dead courier’s postbag, breach through a rising jet, wall-kick up the mail shaft and confront the clerk who signs for the drowned.
- **The Long Arcade** starts directly on the Sunset Viaduct. With Santa Liria, Fort Serein, the optional hunt and the spring, 19 rooms including the Sounding House span 41 map cells. Clear the bridge, take the high and low paths in either order and find the Regent of Glass. The two forks change how your weapons and dash work.
- **The Seventh Floor** is the original eight-room Miramar story with updated controls and animations. Celia and Silvio start on opposite sides of the waterline. Find the safe, the Tide Spurs and the Bell suit.
- **Night Watch** is an endless practice arena. Each fifth wave brings the Regent. Clear a wave to recover up to two hearts.

Left and right select your hero. Enter begins First Light. Press V or choose Visits to browse the other starts, including the Archive. A prepared visit keeps your previous save until you choose Save.

## Controls

| Action | Keyboard | Standard gamepad |
| --- | --- | --- |
| New game on title | Enter | A |
| Fullscreen | F4 or Alt+Enter | Start on title if supported |
| Ride the leaves at the falls | Hold W | Hold Up |
| Play a harp | E | Y |
| Cycle display detail through Auto, 1×, 2× and 3× | F2 | — |
| Link aerial saber cuts | X after each touch | X after each touch |
| Launch a low kite or moth from the ground | W + X | Up + X |
| Drive the saber down in flight | S + X | Down + X |
| Spring off an enemy in flight | S + Shift, hold Space for height | Down + B, hold A for height |
| Turn in flight at speed in the Saltwood | Tap Space again | Tap A again |
| Rebound from a deep dive | Hold S, tap Space just before landing | Down, tap A before landing |
| Catch a vine or hook, hold through a leap | E | LB or Y |
| Climb or swing on a vine | W/S or A/D | Left stick |
| Leap or drop from a vine | Space or tap E again | A or tap Y again |
| Turn and lower onto a ledge | Walk off holding S | Walk off holding Down |
| Compare earlier poses on the same journey | Backquote | — |
| Visits / choose destination | V, arrows, Enter | X, D-pad, A |
| Night Line, Nelo, Paz, Roque and the sea | Visits → Places | Visits → Places |
| Check and learn controls | F3 | L3 on title or map |
| Long Arcade at Fort Serein | Visits → Archive | Visits → Archive |
| Sneak, subdue | Hold S, then hold E | Hold Down, then hold Y |
| Toss a coin or use the cup in the fort | R | Back/View |
| Long Arcade in Santa Liria | Visits → Archive | Visits → Archive |
| Move or swim | Arrow keys or WASD | D-pad or left stick |
| Walk on land | Hold T while moving | Partial tilt of left stick |
| Take a brass rail, climb or descend | W / S | Up / Down |
| Jump, double jump or swim kick | Space | A |
| Drop through a ledge | Down + Space | Down + A |
| Aim independently | Move mouse | Right stick |
| Guard on dry ground | G | LT |
| Draw and aim the pistol, also out of a guard | Move mouse | Right stick |
| Fire, hold to charge, release | Left click, Z, F or U | RT, optional LB |
| Return to assisted shooting | Q or move the mouse off the canvas | Center right stick and release Fire |
| Saber combo and deflect | Right click or X (also J outside First Light) | X |
| Choose saber height | Up, neutral or Down with X, or aim and right-click | Right stick or Up / neutral / Down with X |
| Dash: once on the ground, and once in the air with the Pike scale | C, K or Shift | B |
| Take a painted stair that leaves the street | Up while walking | Up while walking |
| Catch or pour a current with the chipped cup | E underwater, clear of doors | Y |
| Interact, confirm or set a lock pin | E or Enter | Y |
| Ring the Bell when equipped | V or L | RB |
| Map, pause, skip dialogue | Esc, P or Tab | Start |
| Save on map or continue on title | R | Back/View |
| Gear in play, or from map | I | RB on map |
| Gear / Pockets, inspect, equip or stow | Left or Right, X, E | D-pad, X, A |
| Change camera width | B or button on map | LB on map |
| First Light world chart | G on local map | R3 on local map |
| First Light journal | J | X from the map |
| First Light hints | H on map or in journal | RB in journal |
| Download on map or import on title | O or I | Use onscreen controls with a pointer |
| Mute | M | Sound on pause menu |

Touch controls support multiple fingers. The landscape layout places the two pads beside the game. Gamepad tests used a simulated standard browser mapping.

### Learn the water

- **Glide or brake.** Let go to carry speed. Pull back to stop quickly. A partial left-stick tilt makes small corrections against a current. At a right-angle turn the swimmer carries some sideways motion.
- **Kick or breach.** Press Space or A at depth with a direction to kick along that heading. A neutral kick lifts you. Just under the surface, steer left or right while kicking to vault out. Hold Down to dive.
- **Read the shot.** The pearls show the path in the current at the instant you aim. A moving wake can change it. Quick rounds bend more than charged ones. An air-fired round slows as it enters water. The cross flashes when a shot connects.
- **Aim through a turn.** The first shot fires on press. Keep holding and change the aim for the charged follow-up. On a pad you can relax the right stick once you have a charge lined up. Jump, dash and slash follow movement. Without a manual sight, the original assisted shot still works.

- **Take a current with you.** After setting a place in the Lower Bell, press Use underwater while moving away from any doors. The cup samples your motion and the flow around you. Try it in the middle of a dash. Carry the current into another room. The gold arrow shows which way it will go. Use again to pour it under a guard or ride it yourself. The edges curl back on the main flow.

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

The standalone hunt has its own equipment and checkpoints. You can retry after falling in battle. Replay in the standalone shaft starts a fresh hunt. Replay in the Office restarts the duel.

### The Long Arcade · Mailroom detour

The hatch in the Procession opens after all nine guards fall. Inside the mailroom, the left door takes you back. You can also choose Withdraw on the map to leave with your gear. Withdrawing resets an unfinished duel. The standalone hunt retains its own ending.

In the campaign, take the last prayer to return to the Gunsmith. The shop counter changes and the freight passage becomes a two-way shortcut. Each letter you sent back to the Addressee pays 8 G once. Find the High fork and The Unsent in either order and a full charge fires the main round, a split shot and the familiar’s echo.

### The Long Arcade · Try this on the first bridge

![Celia catches a wax moth above the Sunset Viaduct while a warden winds up below](notes/viaduct-combat.png)


1. Hold Fire as the first warden approaches. The first shot comes out immediately. Release when the charge turns gold to break the shield. The next shot can hurt the warden. With keyboard assistance, hold Up or Down while charging to bias the aim.
2. Run toward the guard and dash through its lunge. Turn during a saber swing and dash to cancel the swing in the new direction. Jump just after a ground dash to carry speed into the air.
3. Hold Slash for two cuts and a thrust. A fresh press gives the widest opening to return an incoming dart. Keep connecting hits to earn gold and refill the Bell.
4. Look at the narrow strip above the stage. You are the gold diamond. Red marks show enemies still on watch. The blue line marks the visible part of the room.
5. Press Use on land away from a door for a hint. Open the map for the current objective. Gold marks your cell, blue records explored cells, and dotted paths show closed connections.

### Beyond the viaduct

The high door in the Orpheum leads to the bells and the Moth House. The low door leads underwater through the Procession. The first fork unlocks the Bell suit. The high fork splits charged shots and the low fork turns the dash into an attack. Look for a second way out of each wing once you have its fork.

The gunsmith west of the starting point sells a saber upgrade, a faster charging spring and toll rights that pay for saber kills. A shortcut connects the shop to the Orpheum once you reach it. Wax moths can drop ammunition that strengthens the pistol. Pikes can leave a scale that shortens dash recovery.

**Retry** restores health and restarts the current encounter with your equipment. **Replay** also repopulates a cleared room or resets Night Watch to wave one. Save from the map before closing the tab or returning to the title.

## Build from source

Use Python 3.9 or newer. The build uses the standard library alone.

```sh
python3 build.py
```

Open the resulting `High-Water-Mark.html`. For a static site, run `python3 build.py --web` and serve the resulting `index.html` alongside `assets/`. The web variant keeps the images external. Both builds embed audio. A third option, `python3 build.py --stream`, writes `stream.html`. Serve it and the assets over HTTP to load artwork by room and music by scene. See [the streaming guide](notes/stream.md).

### Source guide

| Files | Purpose |
| --- | --- |
| `game/frame.html`, `game/00-*.js` | Canvas, loading, input and gallery props |
| `game/01-world.js`, `game/07-arcade.js` | Rooms, shortcuts, dialogue, loot and encounters |
| `game/00-sight.js`, `game/16-compass.js` | Mouse and stick input, shot projection and charge feedback |
| `game/02-hydro.js`, `game/02-motion.js` | Movement, platform collision, water surface, currents and wakes |
| `game/03-combat.js`, `game/08-fight.js` | Saber, Bell, pistol, enemies and boss behavior |
| `game/04-game.js` | Fixed 120 Hz simulation, shop, menus and lockpicking |
| `game/05-paint.js`, `game/06-render.js`, `game/09-gallery.js`, `game/10-atlas.js` | Pixel lettering, scrolling stage, effects, HUD and map |
| `game/11-shaft.js`, `game/12-current.js` | Vertical camera, courier gear, checkpoints, local flow, wake and wall kicks |
| `game/13-addressee.js`, `game/14-post-office.js` | Two-phase Addressee, warning marks, vertical map, courier sprites and gear |
| `game/15-mail-run.js`, `game/17-register.js` | Linked campaign, delivery, freight shortcut and save slots |
| `game/18-liria.js`, `game/23-town-menu.js` | Town conversations, provisions, choices, map and receipts |
| `game/19-lirians.js` through `game/22-quay.js`, `game/24-mara.js` | Residents, boat, cat, pier and changing sea |
| `game/25-enamel.js` | Sampling and releasing a current |
| `game/26-serein.js` through `game/28-footwork.js` | Garrison, perception, combat, holds, distractions and traversal |
| `game/29-bastion.js` through `game/34-lantern.js` | Fort scenery, actors, chart, markers and extinguishable lanterns |
| `game/35-relief.js` through `game/39-supper.js` | Watch routines, movement on rails, pursuit, red tin and bakery |
| `game/40-roofs.js` through `game/43-ringer.js` | Journey, watches, Birdy, roof geometry and artwork |
| `game/44-snapshot.js` through `game/46-stream.js` | Versioned saves, gameplay randomness, journal and room loading |
| `game/47-fencing.js` through `game/49-soundings.js` | Blade heights, shield response, light signals, school and whale window |
| `game/50-window.js` through `game/58-wardrobe.js` | Wide camera, passenger behaviour, trade, shot art and gear |
| `game/59-saltwood.js` through `game/66-fan.js` | Forest, climbing, material sounds, washing floor, guard and enemy fan |
| `game/67-fulling.js` through `game/72-fulling-paint.js` | Nelo, dry saber timing, registered poses, moving trestles and scoring |
| `game/73-locomotion.js` through `game/77-gallery-life.js` | Travel, perches, town routines, Mill and gallery motion |
| `game/78-display.js` through `game/82-player.js` | Frame interpolation, display detail, painted joints, weight transfer, blade paths and rendering |
| `tools/motion-study.cjs` and `tools/study.html` | Offline comparison of two real builds |
| `game/83-wall.js` through `game/85-atelier.js` | Climbing, wall kicks, gun poses and the archived Saltwood model preview |
| `game/86-lianas.js` through `game/89-cataract.js` | Swing and release, living roots, painted climbing poses and waterfall banks |
| `game/90-high-air.js` through `game/92-flight.js` | Wind Viaduct, elevation map, moving camera, upper forest, sprint, midair turn and rebound |
| `game/93-running-cut.js` through `game/97-regalia.js` | Airborne blade contact, running landings, heel strikes, lantern kites and the two runners’ crests |
| `game/97-pearl.js`, `97-glass.js`, `97-silvio.js`, `97-swimmer.js` | Painted outfits, dressing glass, movement and swimming |
| `game/00-pad-guide.js`, `98-line.js`, `98-night.js`, `98-softstep.js`, `98-yard.js` | Controller setup, freight movement, Paz, quiet walk and bay |
| `game/98-choir.js`, `98-coast.js`, `98-harps.js`, `98-inlay.js` | Saltwood encounters, atmosphere, wind galleries, title and instruments |
| `play-linux`, `game/00-pad.js` | Chromium launcher, pad selection and reconnection |
| `tools/atelier/`, `tools/poise-study.cjs` | Optional Blender source and side-by-side comparison |
| `room/`, `tools/chart-export.py` | Planning cards and optional offline reader, independent of the game |
| `hero.js`, `foes.js`, `sfx.js` | Sprite animation, equipment placement and Web Audio mixer |
| `assets/`, `notes/` | Source artwork, original music, effects, prompts and production notes |

The art grid is 960 × 720, or 1280 × 720 in wide rooms with the wide lens selected. Display detail can double or triple the canvas dimensions. Each gallery uses a scrolling background and separately placed platforms. Hero positions track the soles of the feet. The water model combines a spring surface with currents and local wakes. The Amiga influence is visual and musical. The executable runs in a modern browser.

### Water and movement

The shaft spans 2,880 logical pixels vertically. Its current is an authored velocity field with a central jet, a return flow and decaying local impulses. Darts, bubbles, swimmers and underwater enemies sample the field with different responses. Water entry carries part of the last aerial velocity, and leaving the central plume gives a breach boost. The surface still uses the spring system. The separate Dead Letter Lift experiment has passed its [contact and wake](notes/handoffs/02-contact-and-wake.md) tests. The [return current](notes/handoffs/03-return-current.md) recovered the escaped capsule in the isolated tests. The [save and restore experiment](notes/handoffs/04-lift-memory.md) passed its snapshot checks. The [next experiment](notes/handoffs/05-lift-listening.md) asks whether a player can hear a jam through a pipe. Its grid solver and capsule remain outside this build.

The art and sprite prompts are in [shaft art](notes/shaft-art.md) and [underwater poses](notes/swimmers.md).

### Campaign regression tests

The optional tests require Node.js, `playwright-core` and Chromium. Set `CHROME` to your Chromium executable or use the Playwright browser cache.

Run these commands from the project root. The campaign and save checks exercise the self-contained file directly. Keep `--web` on the older tests because the offline game exceeds Node’s limit for a single string. Those tests load `index.html` with the local assets instead.

```sh
npm install --no-save --package-lock=false playwright-core
export CHROME=/usr/bin/chromium
python3 build.py
node tests/first-light.cjs
node tests/portable.cjs
node tests/tidemarks.cjs
python3 build.py --stream
node tests/stream.cjs
node tests/swim.cjs
python3 build.py --web
node tests/aim.cjs --web
node tests/steel.cjs --web
node tests/soundings.cjs --web
node tests/first-light.cjs --laundry
node tests/offcut.cjs --web
node tests/cuff.cjs --web
node tests/night-salt.cjs --web
node tests/kettles.cjs --web
node tests/sail-trade.cjs --web
node tests/sail-air.cjs --web
node tests/wardrobe.cjs --web
node tests/pearl.cjs --web
node tests/swimmer.cjs --web
node tests/saltwood.cjs --web
node tests/mill.cjs --web
node tests/guard.cjs --web
node tests/cadence.cjs --web
node tests/fulling.cjs --web
node tests/home-waters.cjs --web
node tests/bearing.cjs --web
node tests/undertow.cjs --web
node tests/nelo.cjs
node tests/shuttle.cjs --web
node tests/mill-sound.cjs
node tests/saltwind.cjs --web
node tests/field.cjs --meters
node tests/blue-hour.cjs --web
node tests/dock.cjs --web
node tests/sixth.cjs --web
node tests/lido.cjs --web
node tests/peanut.cjs --web
node tests/high-windows.cjs --web
node tests/night-line.cjs --web
node tests/night-pact.cjs --web
node tests/score.cjs
node tests/softstep.cjs --web
node tests/pad-fit.cjs --web
node tests/pad-profiles.cjs --web
node tests/visits.cjs --web
node tests/passages.cjs --web
node tests/narrows-graph.cjs --web
node tests/narrows-swim.cjs --web --currents
node tests/narrows-swim.cjs --web --journey
node tests/tailrace.cjs --web
node tests/steam-input.cjs --web
node tests/running-cut.cjs --web
node tests/high-air.cjs --web
node tests/silhouette.cjs --web
node tests/banks.cjs --web
node tests/liana-pose.cjs --web
node tests/broken-mile.cjs --web
node tests/atelier.cjs --web
node tests/at-table.cjs --web
node tests/tideglass.cjs --web
node tests/proof-house.cjs --web
node tests/low-choir.cjs --web
node tests/choir-crossing.cjs --web
node tests/choir-beasts.cjs --web
node tests/choir-motion.cjs --web
node tests/hydro.cjs --meters
node tests/wall-form.cjs --web
node tests/poise.cjs --web
node tests/footfall.cjs --web
node tests/new-game.cjs --web
node tests/display.cjs --web
node tests/smooth.cjs --web --check
node tests/stride.cjs --web
node tests/wind.cjs --web
node tests/town-life.cjs --web
node tests/mill-life.cjs --web
node tests/fan.cjs --web
node tests/sail-loft.cjs --web
node tests/register.cjs --web
node tests/connection.cjs --web
node tests/liria.cjs --web
node tests/serein.cjs --web
node tests/assault.cjs --web --visual
node tests/balance.cjs --web
node tests/first-light.cjs --web
node tests/portable.cjs --web
node tests/ghost.cjs
node tests/relief.cjs --web
node tests/climb.cjs
node tests/pursuit.cjs --web
node tests/campaign.cjs rich expedition visual
node tests/campaign.cjs low silvio expedition visual
node tests/campaign.cjs rich secret mail fort visual
node tests/campaign.cjs low silvio secret mail fort visual
node tests/campaign.cjs rich secret mail town visual
node tests/campaign.cjs low silvio secret mail town visual
node tests/campaign.cjs rich secret mail visual
node tests/campaign.cjs low silvio secret mail visual
node tests/campaign.cjs shaft visual
node tests/campaign.cjs shaft silvio visual
node tests/campaign.cjs rich secret visual
node tests/campaign.cjs silvio low secret visual
node tests/campaign.cjs watch visual
```

The two `expedition` runs start at First Light and cross 66 cells to reach the Regent. The optional town and harbour areas have separate tests. The expeditions run the opening, the washing floor, a visit to Nelo, silent fort capture, Peanut, the Sail Loft, both fencing lessons, town, delivery and both gallery branches in **one uninterrupted save state**. They skip dialogue and advance a fixed clock. Their times measure scripted movement and combat only.

Add `wide` to either expedition command for the wide camera. The `--laundry` First Light test crosses to the drying balcony with each hero at both widths.

The First Light test starts both heroes at the title, rings the bell, visits Vesper and carries surf from the fort to open the roof car. It checks the sail, watch, gliding and journal as well. The portable test covers a real download and import, saves from earlier releases, and the independence of rewards from cosmetic effects. The stream test serves its own HTTP build and checks failure recovery and room changes.

The other tests run keyboard-driven routes in a temporary copy of the game, including both heroes in the shaft, the courier gear, vertical climb, the Addressee, both fork orders, the hidden spring, shop purchases, the Regent and the first five waves of Night Watch.

The `mail` option takes the detour within a full keyboard campaign. With `town` it starts on the quay, lifts the cup at the pier and returns after the duel to take the new passage. The aim, connection, town and register fixtures stage specific situations in a temporary test copy. Append `--web` to those four commands to test the static build. The movement test runs without a browser.

The fort tests cover silent and loud keyboard runs for both heroes. The standalone ghost test reads the web build. The two `fort` campaign tests start with the same quiet capture in the offline build, return by boat, then explore all 40 cells and finish at the Regent. The staged fort cases and assault test also accept `--web`. See [Fort Serein](notes/fort-serein.md) for conditions and limitations.
