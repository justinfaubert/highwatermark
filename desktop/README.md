# The desktop program

`high-water-mark` is the game in its own window: no browser menus, no right-click menu, no browser shortcuts. F11 toggles fullscreen and Ctrl+Q quits. It loads `High-Water-Mark.html` from its own folder.

**The Steam Controller.** The program reads it from the Linux kernel itself (`pads.js`), by what each button is (BTN_A, BTN_X, ...), and hands the game a standard gamepad. The browser engine's own Gamepad API numbers the same buttons by position, and that order put A on #2, X and Y on the shoulders and left the D-pad dead. The right grip repeats A and the left grip repeats LB. Other controllers (Xbox, PlayStation, Switch, Steam's virtual pad) go through the engine, which already maps them.

**The 2026 Steam Controller (receiver 28de:1304, Bluetooth 28de:1303)** has no kernel driver in Linux 6.18, so Steam has to run and present it. Add the program to Steam as a non-Steam game (launch option `--no-sandbox`, Gamepad template) and start it from there. Steam's virtual pad (28de:11ff) is one the browser engine leaves unmapped; `preload.js` gives it, and any other Xbox-style pad, the standard layout. The older Steam Controllers are still read straight from the kernel when Steam is closed.

**No on-screen notices.** The program never puts text over the game. Everything it finds goes to `controller-log.txt` beside it.

`controller-log.txt` beside the program records what the kernel reports and each button press, for diagnosis.

Package with `sh desktop/package.sh OUT_DIR`. Tests: `node desktop/test/pads-test.js` reads a simulated controller; `desktop/test/e2e.js` drives the whole program under Xvfb (`HWM_FAKE`, `HWM_TEST`, `HWM_OUT`, `HWM_HOME`).
