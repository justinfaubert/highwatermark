# Taking a save with you

Open the map with **Esc** or **Start**. **Download** writes the current paused game to a JSON file. On a keyboard, press **O** on the map. Check your browser’s downloads before closing the tab. Download works even when the browser declines local storage. You can keep several copies.

On the title screen, press **I** or choose **Import** and select a copy. The game picks its hero and route, then opens the map paused. Resume to try it. Use **Save** on the map only when you want to replace the local slot for that hero and route. Import by itself leaves the slot alone. Night Watch remains practice only.

For an older release with browser saves, open this release in the same browser profile and at the same address. If you played an offline file, keep the old HTML somewhere safe and put the new one at its original path and filename. Continue with the old route and hero, then download a portable copy before moving the game. An older release cannot read this release’s updated format. A save from a test entrance keeps its original route.

## Engineering notes

- [The register](../game/17-register.js) uses `miramar.register.2.<route>.<hero>` for new writes. In the absence of that slot it reads the matching version 1 key, preserving the older copy. Local saves depend on browser policy. A download goes through the browser’s own file controls.
- [Snapshots](../game/44-snapshot.js) share one format and reader across both paths. They include the water surface and wake, projectile targets by enemy index, the watch, and the journey with its field notes. The reader checks the version, route, room, actor records, array sizes, references and story state before loading. Files over 1 MiB or from unknown versions are declined. The JSON contains gameplay data and is intended for the player's own backups.
- A fresh game takes one random seed. Enemy movement and item drops advance distinct 32-bit streams. Particles and camera shake use their own cosmetic randomness. Older saves resume with a fixed pair of stream states because the previous format had no random state. The next draws after a reload are repeatable. These files do not attempt to record inputs, reproduce a full replay or persist sound and particle effects.
- [The portable save test](../tests/portable.cjs) opens a real download in a fresh browser profile, checks the resident slot before and after a deliberate save, exercises legacy reads and malformed files, and compares rewards across two identical hunts with different amounts of visual noise. Run `node tests/portable.cjs --web` after `python3 build.py --web`. Remove `--web` from both commands to exercise the single-file version.
