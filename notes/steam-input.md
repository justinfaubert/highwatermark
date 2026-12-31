# The High-Water Mark on Arch Linux

**Without Steam (0.32).** Close Steam, then open `High-Water-Mark.html` in Chromium or Firefox. With Steam closed, the controller's own Linux driver (hid-steam) reports it to the browser with no standard mapping: 21 buttons, the trackpad touches first, the D-pad clicks last, triggers on axes 6 and 7. The game knows that layout. The first **A** on the title keeps it. If the pad wakes with another button, the pad panel asks for A once; pressing a different button twice means A is elsewhere and starts a full setup. Layouts saved by builds before 0.32 are ignored, because every copy of the game opened from disk shares one browser store. If Steam is open it takes the controller over and turns it into a mouse and keyboard. The Steam route below still works.

**For the Steam Controller, add `play-linux` to Steam and launch it with a Gamepad layout.** The launcher opens the local game fullscreen in a separate Chromium window. The game still runs offline. Input reaches it through the browser’s [Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad/mapping).

## First launch

1. Extract the Linux download. Keep `play-linux` next to `High-Water-Mark.html`. The launcher needs Python 3 and Chromium. Arch’s package names are `python` and `chromium`. If your archive manager dropped the executable bit, run `chmod +x play-linux` inside the extracted directory.
2. In Steam, use **Games → Add a Non-Steam Game to My Library** and browse to `play-linux`. Choose all files in the picker if needed. Keep this a native Linux shortcut. If you already have a native Heroic entry pointing at the launcher, use [Heroic’s Add to Steam action](https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/wiki/Adding-Games-to-Steam-on-Linux) instead. [Steam’s shortcut guide](https://help.steampowered.com/en/faqs/view/4B8B-9697-2338-40EC) covers the library step.
3. For this shortcut, enable Steam Input and choose **Gamepad**. Leave the controller’s left and right sticks mapped to the corresponding gamepad sticks. Steam can [translate controls into gamepad buttons and axes](https://partner.steamgames.com/doc/features/steam_controller/legacy_mode). Start the shortcut from Steam.
4. At the title, press a direction on the D-pad. Look for **PAD** and a number. Check the buttons before starting a new game. Left and right choose the runner. **A** starts First Light. **View** continues the selected save. Press **X** to open **Visits**.

## Visits

Choose a hero, then open **Visits** with **X** on a controller, **V** on the keyboard or the button on the title. Move up and down to preview a place. Move left or right to switch between **Places** and **Archive**. Confirm with **A** or **Enter** and go back with **B** or **Esc**. You can also click a destination. The archive includes the older journeys with their own New Game and Continue buttons. Returning to the main title restores First Light.

## The two charts

In First Light, press **Start** or **Tab** to open the local chart. **R3** (right stick click) or **G** opens **World**. Use the D-pad or arrows to trace routes, or click a room. The small view shows where you are standing. The watch bell reveals the city. A shortcut through a locked grille appears after you have opened it. The chart does not move the character. Press **R3** or **G** again to return to the local chart, then **Start** or **Esc** to resume.

## The Low Choir

From First Light, press **X** then **A** on a controller, or **V** then **Enter** on a keyboard. The Low Choir is first on the list. A visit starts a separate prepared journey for the selected hero. To bring your own equipment, walk east off the far pier of the Arsenal or swim out through the flooded opening beneath it.

Swim with the left stick. **A** kicks. **B** near the surface sends you skimming. Turn into a white plume and steer up, then hold right and **LB** for the hawser on a standard pad. Check the label below the picture if you remapped Grab. **RB** sounds the water. Underwater you can also use Fire. **Y** examines the nearest object or speaks to the people under the bell. **Start** opens the chart. **Retry** returns you to your last checkpoint in these waters. **Pier** takes your catch to Gaspar.

For the first return loop, dive between the first two jets. Follow the gold pipe past the kitchen and under the long shelf. Approach the Roses wheel from below. Press **Y / E** and let the water lift you, then swim a little to the left. Pull the ring and use it again to enter the Rose Yard. Above water, use the gate on the left and head east to the plaza. The Arsenal steps are near the middle of the square.

A visit only replaces a journey when you explicitly save into that hero’s slot. Use **Download** on the local chart first to keep another copy. You can **Import** it on the Visits screen.

## The Proof House and supper

Under **Visits → Places**, choose **The Proof House** for Roque’s shop or **Supper at Paz’s** for the kitchen. Both visits start fresh. If you want to bring an earned fitting to supper in the same journey, leave the workshop by its red door, walk east across the plaza and use the blue door. **RB / V** changes the camera distance inside those two rooms.

Walk to Roque under the green lamp. Tap **Y / E** to talk and accept his job. Let go, then hold **Y / E** to reach for the glass. Once he releases it, hold **Up** or **Down** to study it or see both people. Tap **Y / E** to leave the close view. Walk left, use the line and release each pull in the gold. Bring the glass back to him for the fitting and your pay. The east stair leads down to the Arsenal.

## High Windows

Choose **Visits → Places → High Windows** to start at the foot of Calle del Aire. In a regular game jump to the east balcony in Plaza de la Luna and press **Y** by the AIRE sign. In town, **A** jumps and **Y** handles things. In a close view, move with the D-pad, use **A** and back out with **B**. The spyglass lets the day run on.

## Walk home with Paz

Choose **Visits → Places → The Walk Home**. You have ten seconds to the shift bell. Follow Paz to the gate at the right on the same walkway. Use **Y** or **E** to descend. Keep a light forward tilt to walk a pace behind her on the street. Push the stick farther to pass. On a keyboard, hold **T** with a direction to walk. If you lose her, open the map or wait at her blue door in the plaza.

Walk Home leaves your regular slot alone until you choose Save. The **Lucero** files from the Blue Hour release are optional copies of the starting point. Import one from the title with **I** and choose Resume.

## A should jump

At the title or on the map, open **Pad** with a click, **F3**, or **L3**. F3 in play pauses first. Tap a face button. A native pad shows a numbered button and action. Steam desktop layouts may show a keyboard key such as Enter or a mouse click instead. Both can be mapped. The display also shows moving axis values for a native pad.

1. Choose **Learn face buttons** with a click, **Space** or **Menu**. Press and release **A**, **B**, **X**, **Y** in order. For unlettered buttons use bottom, right, left, top. If A sends Enter the next prompt is still B. If B sends Escape, press it as prompted. Finish all four to save.
2. To change one binding, select its tile and press the desired input. Reusing an assigned input swaps the two positions. To set up the entire device choose **Learn all**. Press and release one control at a time, in the order shown. Use **Skip** for a missing control. **F3** cancels an unfinished setup without saving it. During calibration even the usual View button can be assigned.
3. On a native pad the last four prompts ask for movement right, movement down, aim right and aim down. Release each stick to centre before the next prompt. Triggers and a two-axis D-pad can send axis movement instead of button numbers. An axis used as a button no longer steers a stick.
4. A keyboard or click layout has 16 positions. For movement use the Up, Down, Left and Right prompts. To bind a click, keep the cursor away from **Skip** and **Cancel**. On the tester, arrow keys or the D-pad move between settings and Space or Menu selects. **Done**, **View** or **F3** returns to the game. Press A to start a fresh journey or try the practice visit above.

A layout that sends keys also changes what those keys do on your physical keyboard. Turn **Mapped keys** off to suspend the bindings without erasing them. The **Enter key** switch changes just Enter between Jump and Use. **Layout** switches the panel between an attached pad and keys. **Reset** clears the displayed layout and restores the shared LB and Enter preferences. The [browser’s standard layout](https://www.w3.org/TR/gamepad/#remapping) uses physical positions. A native profile follows the controller name, mapping and input counts across changes of slot. Identical virtual pads share it. Saves and input profiles are independent. If storage is blocked the settings last until a reload.

If nothing registers, focus the game, press the D-pad and check the top of the panel. The game can only bind controls that reach the browser. For analog swimming, or if several buttons all emit the same keystroke, launch the native shortcut from Steam with the **Gamepad** template above. Avoid duplicate outputs on one physical control. Steam can reserve system shortcuts before the game sees them. F3 is always reserved for setup.

## Try the hooks with the controller alone

Choose **Visits → Places → The Night Line** and then **Resume**. You are at the west pier. Hold **LB** from the moment you arrive, run right and jump with **A** just before the edge. Release A while keeping LB held. Tap A again when you start to swing up. Repeat on the second hook. Even at the door or in front of a person, holding LB lets you run past. Press Y to interact. From the map, **West pier** lets you try the crossing again.

## Try it on the road

| Action | Gamepad |
| --- | --- |
| Move, ease into a walk, push against a current | Left stick |
| Aim while running in the opposite direction | Right stick |
| Catch a vine or hook | Hold LB or Y |
| Talk, inspect, enter a doorway | Y |
| Leap, turn or hold for height on a rebound | A |
| Saber combo or parry | X |
| Dash, heel strike from above | B, Down + B |
| Cycle saber, pistol and paired grip | Press left stick |
| Block | Press right stick, or LT with saber |
| Paired grip | RT fire, LT cut |
| Saber | RT cut, LT block |
| Pistol | RT hip fire, LT sight, hold RT then release for a charged shot |
| Open the map, resume | Start / Menu |
| Back out of the map or a choice | B |
| Controller settings on the title or map | L3 |
| On the map | X journal in First Light, RB gear, LB width, Back / View save |

At the first vine, run right and hold **LB** to catch. Swing with the left stick and press **A** to launch. Up alone climbs on a vine and no longer jumps on a gamepad. You can keep LB held through the leap. To put Fire back on LB, change **Left bumper** in the panel. Y still grabs and the triggers keep their weapon actions.

The [Steam Controller](https://store.steampowered.com/hardware/steamcontroller) has configurable rear grips. Try mirroring **A** onto one to jump while aiming with your right thumb. Giving a second way to catch and freeing a thumb for aim follows the [Xbox input accessibility guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107). Try mapping the right trackpad to mouse for fine aim. With the cursor over the picture, moving it refreshes aim while the left stick keeps control of the runner. In paired grip, squeeze RT to fire. A deliberate right-stick movement takes the aim back.

## Display and sound

The game starts in 16:9. Rooms painted as a single 4:3 view keep their proportions. On the map use **LB**, or press **B** on the keyboard, to change the lens. This preference is stored locally.

For the standalone HTML, click the corner button or press **F4** or **Alt+Enter** to toggle fullscreen. **Start** at the title requests fullscreen where permitted. Some browsers require a [direct click or keypress](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen). If the launcher or the browser already owns fullscreen, use the browser’s own fullscreen control, usually **F11**. Use `./play-linux --windowed` to start in a window. If the game is silent, press a key or click inside the game once to activate sound.

## If a device goes away

The last pad with deliberate input takes control. Its number is the browser slot, so a virtual device can appear as **PAD 2** or higher. If the active gamepad disconnects during play, the game cancels held input and pauses. Reconnect, then press Start to resume. If access is blocked, open the game in its own window. If a pad only moves the desktop cursor, check the shortcut’s Steam Input layout. A sandboxed launcher needs access to the files and a compatible browser. The native Steam shortcut is the simplest route on Arch.

## Moving a journey

The launcher uses a separate Chromium profile under `$XDG_DATA_HOME/high-water-mark/chromium` or `~/.local/share/high-water-mark/chromium`. Your regular browser and the launcher may have different saves. Before changing build or browser, press **Esc** then **O** in the old game to export a file. Press **I** on the new title, choose it, then **Esc** to play. Save on the map to keep the imported journey in the new profile.

For source builds, run `python3 build.py` first. The launcher also accepts an explicit file and browser, for example `./play-linux --browser /usr/bin/chromium index.html`.

## Verification

Run `CHROME=/usr/bin/chromium node tests/steam-input.cjs --web` after `python3 build.py --web`. The test exercises the real input polling loop with simulated browser pads, a pointer and keyboard. It covers an idle primary device, competing devices, a charged trigger during takeover, disconnection, reconnection, blocked access, fullscreen controls and the saved lens. Run `CHROME=/usr/bin/chromium node tests/pad-fit.cjs --web` to exercise reversed face buttons on both heroes, the first vine, LB and Y grab, a leap while holding LB, the old LB Fire option, reconnection, reset, cancellation and all four desktop face buttons. Run `CHROME=/usr/bin/chromium node tests/pad-profiles.cjs --web` to exercise a keyboard and mouse profile with simultaneous buttons, a practice visit without a right stick, raw axes, duplicate trigger signals, inverted sticks, a two-axis D-pad, individual rebinding and reload. Run `CHROME=/usr/bin/chromium node tests/visits.cjs --web` for the title, all eight places, archive covers, mouse, touch and stray stick movement. These checks use simulated input. A hardware check still needs the Steam Controller and the Steam overlay.
