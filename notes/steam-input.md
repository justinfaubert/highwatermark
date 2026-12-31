# The High-Water Mark on Arch Linux

**For the Steam Controller, add `play-linux` to Steam and launch it with a Gamepad layout.** The launcher opens the local game fullscreen in a separate Chromium window. The game still runs offline. Input reaches it through the browser’s [Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad/mapping).

## First launch

1. Extract the Linux download. Keep `play-linux` next to `High-Water-Mark.html`. The launcher needs Python 3 and Chromium. Arch’s package names are `python` and `chromium`. If your archive manager dropped the executable bit, run `chmod +x play-linux` inside the extracted directory.
2. In Steam, use **Games → Add a Non-Steam Game to My Library** and browse to `play-linux`. Choose all files in the picker if needed. Keep this a native Linux shortcut. If you already have a native Heroic entry pointing at the launcher, use [Heroic’s Add to Steam action](https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/wiki/Adding-Games-to-Steam-on-Linux) instead. [Steam’s shortcut guide](https://help.steampowered.com/en/faqs/view/4B8B-9697-2338-40EC) covers the library step.
3. For this shortcut, enable Steam Input and choose **Gamepad**. Leave the controller’s left and right sticks mapped to the corresponding gamepad sticks. Steam can [translate controls into gamepad buttons and axes](https://partner.steamgames.com/doc/features/steam_controller/legacy_mode). Start the shortcut from Steam.
4. At the title, press a direction on the D-pad. Look for **PAD** and a number. Check the buttons before starting a new game. Left and right choose the runner. Up and down choose the journey. **A** starts fresh. **Back / View** continues the selected save.

## The Low Choir

On **First Light** push the **right stick down** to visit the west pier. On the keyboard use **Y**. **Y on the pad** still starts the Proof House. A visit starts a separate prepared journey for the selected hero. To bring your own equipment, dive under the far eastern end of the Arsenal and look for the brass wheel beyond the scour.

Swim with the left stick. **A** kicks. **B** near the surface sends you skimming. Turn into a white plume and steer up, then hold right and **LB** for the hawser on a standard pad. Check the label below the picture if you remapped Grab. **RB** sounds the water. Underwater you can also use Fire. **Y** examines the nearest object or speaks to the people under the bell. **Start** opens the chart. **Retry** returns you to your last checkpoint in these waters. **Pier** takes your catch to Gaspar.

## The Proof House and supper

On **First Light**, choose a hero, then **Y / F2** for Roque’s shop or **LB / O** for Paz’s kitchen. Both visits start fresh. If you want to bring an earned fitting to supper in the same journey, leave the workshop by its red door, walk east across the plaza and use the blue door. **RB / V** changes the camera distance inside those two rooms.

Walk to Roque under the green lamp. Tap **Y / E** to talk and accept his job. Let go, then hold **Y / E** to reach for the glass. Once he releases it, hold **Up** or **Down** to study it or see both people. Tap **Y / E** to leave the close view. Walk left, use the line and release each pull in the gold. Bring the glass back to him for the fitting and your pay. The east stair leads down to the Arsenal.

## High Windows

On **First Light**, choose a hero and tap **RT** or **U** to start at the foot of Calle del Aire. In a regular game jump to the east balcony in Plaza de la Luna and press **Y** by the AIRE sign. In town, **A** jumps and **Y** handles things. In a close view, move with the D-pad, use **A** and back out with **B**. The spyglass lets the day run on.

## Walk home with Paz

On **First Light**, choose a hero and press **X** or **Q**. You have ten seconds to the shift bell. Follow Paz to the gate at the right on the same walkway. Use **Y** or **E** to descend. Keep a light forward tilt to walk a pace behind her on the street. Push the stick farther to pass. On a keyboard, hold **T** with a direction to walk. If you lose her, open the map or wait at her blue door in the plaza.

Walk Home leaves your regular slot alone until you choose Save. The **Lucero** files from the Blue Hour release are optional copies of the starting point. Import one from the title with **I** and choose Resume.

## A should jump

On the title or map, click **Pad**, press **F3**, or click the left stick (**L3**). F3 during play pauses and opens the same panel. Test **A**. The panel should light up **A · Jump** even if your browser reports an unexpected button number. You can experiment here without spending ammo or starting a journey.

* **A lights up Use / Grab.** Highlight **Learn face buttons** with the stick or D-pad and press **Menu** (Start). You can also click the row or use the arrow keys and Space. Press and release **A**, **B**, **X**, **Y** in that order. With symbols, use the bottom, right, left, then top buttons. Test A and Y again. Press **View** (Back) or **Esc** to leave. Either cancels an unfinished calibration.
* **A shows Keyboard · Enter.** Steam is sending the Return key. Start **Learn face buttons** using a click or Space, then press A. The game can make Enter jump in play while keeping it as confirm in menus. Set Y to **E** in Steam for grab. You can also toggle **Enter key in play** here. For sticks and triggers, use the Gamepad template in Steam. If the same physical press sends both a key and a gamepad event, remove the extra binding in Steam.
* **No pad appears.** Give the game focus, then press the D-pad. A keyboard or mouse message usually means the shortcut uses a desktop layout. If an unrecognized pad has the wrong sticks or triggers, set those in Steam Input. The game learns the four face buttons.

The [browser’s standard layout](https://www.w3.org/TR/gamepad/#remapping) uses physical positions. Raw devices may supply different numbers. A learned layout follows the browser’s controller name, mapping and input counts, even if the slot changes. Identical virtual pads share it. **Reset** restores the active pad’s default positions and the shared Enter and LB preferences. The settings belong to this browser profile, separate from your journey. If storage is blocked, they last until you close or reload the page.

## Try the hooks with the controller alone

Choose a hero on the First Light title. Click the **right stick** and choose **Resume**. You are at the west pier. Hold **LB** from the moment you arrive, run right and jump with **A** just before the edge. Release A while keeping LB held. Tap A again when you start to swing up. Repeat on the second hook. Even at the door or in front of a person, holding LB lets you run past. Press Y to interact. From the map, **West pier** lets you try the crossing again.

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

At the first vine, run right and hold **LB** to catch. Swing with the left stick and press **A** to launch. Up alone climbs on a vine and no longer jumps on a gamepad. You can keep LB held through the leap. To put Fire back on LB, change **Left bumper in play** in the panel. Y still grabs and the triggers keep their weapon actions.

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

Run `CHROME=/usr/bin/chromium node tests/steam-input.cjs --web` after `python3 build.py --web`. The test exercises the real input polling loop with simulated browser pads, a pointer and keyboard. It covers an idle primary device, competing devices, a charged trigger during takeover, disconnection, reconnection, blocked access, fullscreen controls and the saved lens. Run `CHROME=/usr/bin/chromium node tests/pad-fit.cjs --web` to exercise reversed face buttons on both heroes, the first vine, LB and Y grab, a leap while holding LB, the old LB Fire option, reconnection, reset, cancellation and the Enter fallback. A hardware check still needs the Steam Controller and the Steam overlay.
