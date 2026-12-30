# The High-Water Mark on Arch Linux

**For the Steam Controller, add `play-linux` to Steam and launch it with a Gamepad layout.** The launcher opens the local game fullscreen in a separate Chromium window. The game still runs offline. Input reaches it through the browser’s [Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad/mapping).

## First launch

1. Extract the Linux download. Keep `play-linux` next to `High-Water-Mark.html`. The launcher needs Python 3 and Chromium. Arch’s package names are `python` and `chromium`. If your archive manager dropped the executable bit, run `chmod +x play-linux` inside the extracted directory.
2. In Steam, use **Games → Add a Non-Steam Game to My Library** and browse to `play-linux`. Choose all files in the picker if needed. Keep this a native Linux shortcut. If you already have a native Heroic entry pointing at the launcher, use [Heroic’s Add to Steam action](https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher/wiki/Adding-Games-to-Steam-on-Linux) instead. [Steam’s shortcut guide](https://help.steampowered.com/en/faqs/view/4B8B-9697-2338-40EC) covers the library step.
3. For this shortcut, enable Steam Input and choose **Gamepad**. Leave the controller’s left and right sticks mapped to the corresponding gamepad sticks. Steam can [translate controls into gamepad buttons and axes](https://partner.steamgames.com/doc/features/steam_controller/legacy_mode). Start the shortcut from Steam.
4. At the title press a direction on the D-pad. Look for **PAD** and a number, then watch the selection change. Left and right choose the runner. Up and down choose the journey. **A** starts fresh. **Back / View** continues the selected save.

## Try it on the road

| Action | Gamepad |
| --- | --- |
| Move, ease into a walk, push against a current | Left stick |
| Aim while running in the opposite direction | Right stick |
| Catch a vine, inspect, talk | Y |
| Leap, turn or hold for height on a rebound | A |
| Saber combo or parry | X |
| Dash, heel strike from above | B, Down + B |
| Cycle saber, pistol and paired grip | Press left stick |
| Block | Press right stick, or LT with saber |
| Paired grip | RT fire, LT cut |
| Saber | RT cut, LT block |
| Pistol | RT hip fire, LT sight, hold RT then release for a charged shot |
| Open the map, resume | Start / Menu |
| On the map | X journal in First Light, RB gear, LB width, Back / View save |

A useful Steam layout for the Saltwood mirrors **A** and **Y** on two rear buttons. That leaves the right thumb free for aim and for the moment the saber touches a kite. Try mapping the right trackpad to mouse for fine aim. With the cursor over the picture, moving it refreshes aim while the left stick keeps control of the runner. In paired grip, squeeze RT to fire. A deliberate right-stick movement takes the aim back.

## Display and sound

The game starts in 16:9. Rooms painted as a single 4:3 view keep their proportions. On the map use **LB**, or press **B** on the keyboard, to change the lens. This preference is stored locally.

For the standalone HTML, click the corner button or press **F4** or **Alt+Enter** to toggle fullscreen. **Start** at the title requests fullscreen where permitted. Some browsers require a [direct click or keypress](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen). If the launcher or the browser already owns fullscreen, use the browser’s own fullscreen control, usually **F11**. Use `./play-linux --windowed` to start in a window. If the game is silent, press a key or click inside the game once to activate sound.

## If a device goes away

The last pad with deliberate input takes control. Its number is the browser slot, so a virtual device can appear as **PAD 2** or higher. If the active gamepad disconnects during play, the game cancels held input and pauses. Reconnect, then press Start to resume. If access is blocked, open the game in its own window. If a pad only moves the desktop cursor, check the shortcut’s Steam Input layout. A sandboxed launcher needs access to the files and a compatible browser. The native Steam shortcut is the simplest route on Arch.

## Moving a journey

The launcher uses a separate Chromium profile under `$XDG_DATA_HOME/high-water-mark/chromium` or `~/.local/share/high-water-mark/chromium`. Your regular browser and the launcher may have different saves. Before changing build or browser, press **Esc** then **O** in the old game to export a file. Press **I** on the new title, choose it, then **Esc** to play. Save on the map to keep the imported journey in the new profile.

For source builds, run `python3 build.py` first. The launcher also accepts an explicit file and browser, for example `./play-linux --browser /usr/bin/chromium index.html`.

## Verification

Run `CHROME=/usr/bin/chromium node tests/steam-input.cjs --web` after `python3 build.py --web`. The test exercises the real input polling loop with simulated browser pads, a pointer and keyboard. It covers an idle primary device, competing devices, a charged trigger during takeover, disconnection, reconnection, blocked access, fullscreen controls and the saved lens. A hardware check still needs the Steam Controller and the Steam overlay.
