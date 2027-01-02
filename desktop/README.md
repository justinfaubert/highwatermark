# The desktop program

`high-water-mark` is the game in its own window: no browser menus, no right-click menu, no browser shortcuts. F11 toggles fullscreen and Ctrl+Q quits. It loads `High-Water-Mark.html` from its own folder.

**The Steam Controller.** The program reads it from the Linux kernel itself (`pads.js`), by what each button is (BTN_A, BTN_X, ...), and hands the game a standard gamepad. The browser engine's own Gamepad API numbers the same buttons by position, and that order put A on #2, X and Y on the shoulders and left the D-pad dead. The right grip repeats A and the left grip repeats LB. Other controllers (Xbox, PlayStation, Switch, Steam's virtual pad) go through the engine, which already maps them.

**The 2026 Steam Controller (receiver 28de:1304, Bluetooth 28de:1303)** has no kernel driver in Linux 6.18, so Steam has to run and present it. Add the program to Steam as a non-Steam game (launch option `--no-sandbox`, Gamepad template) and start it from there. Steam's virtual pad (28de:11ff) is one the browser engine leaves unmapped; `preload.js` gives it, and any other Xbox-style pad, the standard layout. The older Steam Controllers are still read straight from the kernel when Steam is closed.

**No on-screen notices.** The program never puts text over the game. Everything it finds goes to `controller-log.txt` beside it.

`controller-log.txt` beside the program records what the kernel reports and each button press, for diagnosis.

## Build and update

Build a new package with `sh desktop/package.sh OUT_DIR`. To refresh an existing Linux playtest, close the program and run these from the repository root.

```sh
python3 build.py
python3 desktop/update.py ../Play/High-Water-Mark --pair
```

The last argument opts into a common build for the desktop shortcut and the neighbouring browser file. The real HTML stays beside the executable. The parent HTML becomes a relative symlink to it. The first migration preserves the two original builds under `previous-builds-*` beside the executable. Future updates remember the pairing. Omit `--pair` for a standalone package with no neighbouring game.

The updater stages the files, checks the page version against `desktop/package.json`, and refuses to replace a newer build. Keep the version tag in `game/frame.html` and this package version in step. The app name, profiles and file URLs stay the same. The desktop and browser keep their respective saves.

Both logs show the selected game version and byte count. If a later manual installation splits the pair, the launcher picks the higher game version, using the file time for ties or older games without a version tag. Updating the package again repairs the browser link.

## Tests

- `node desktop/test/update.js` exercises pairing, version selection, backups and failed updates in a temporary directory.
- `node desktop/test/pads-test.js` reads a simulated controller.
- `desktop/test/e2e.js` drives the whole program under Xvfb with `HWM_FAKE`, `HWM_TEST`, `HWM_OUT` and `HWM_HOME`. Pass a temporary `--user-data-dir` to Electron for isolated saves.
