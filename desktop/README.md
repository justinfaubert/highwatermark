# The desktop program

`high-water-mark` is the game in its own window: no browser menus, no right-click menu, no browser shortcuts. F11 toggles fullscreen and Ctrl+Q quits. It loads `High-Water-Mark.html` from its own folder.

**The Steam Controller.** The program reads it from the Linux kernel itself (`pads.js`), by what each button is (BTN_A, BTN_X, ...), and hands the game a standard gamepad. The browser engine's own Gamepad API numbers the same buttons by position, and that order put A on #2, X and Y on the shoulders and left the D-pad dead. The right grip repeats A and the left grip repeats LB. Other controllers (Xbox, PlayStation, Switch, Steam's virtual pad) go through the engine, which already maps them.

**Steam must be closed.** While Steam runs it takes the Steam Controller and turns it into a mouse and keyboard for every program it did not launch; its overlay can also leave a black window on top. The program says so on screen. With Steam closed, the kernel's hid-steam driver presents the controller, and opening it switches off the mouse-and-keyboard mode until the program quits.

`controller-log.txt` beside the program records what the kernel reports and each button press, for diagnosis.

Package with `sh desktop/package.sh OUT_DIR`. Tests: `node desktop/test/pads-test.js` reads a simulated controller; `desktop/test/e2e.js` drives the whole program under Xvfb (`HWM_FAKE`, `HWM_TEST`, `HWM_OUT`, `HWM_HOME`).
