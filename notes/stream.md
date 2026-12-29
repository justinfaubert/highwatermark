# On-demand web build

To serve the game over HTTP from the source directory, run these commands.

```sh
python3 build.py --stream
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [stream.html on this computer](http://127.0.0.1:8000/stream.html). A static host needs `stream.html` and the adjacent `assets/` tree with the original capitalization. Use HTTP or HTTPS. For local files, the normal build still makes a self-contained `High-Water-Mark.html`. The existing `--web` option still makes `index.html` with external images and embedded sound.

## What loads

- Startup requests the page and the title image. After a gesture unlocks audio, the mixer requests its two short effects banks and music for active scenes. New tracks fade into the *current* mix even if the player left the room during a download.
- [The room manifest](../game/46-stream.js) combines the room’s scenery and inhabitants with the chosen hero’s sheets and shared equipment. It runs at the frame boundary, including after a file import or Continue. Input and simulation stop while required images arrive. Returning to the previous room can reuse its images. The game releases references to older artwork and lets the browser manage its HTTP cache. Decoded audio stays available for the session.
- A failed image or a request stalled for 20 seconds gives an on-screen retry. Tap or press Enter to try the missing images again. A sound failure leaves the game playable with a separate retry button. If the host is offline and you have yet to visit a room, you need to reconnect before entering it.
- The streamed edition uses the browser's storage for this site. Use [portable saves](portable.md) to move a run between file and HTTP editions or to a new host.

## Checking a build

After building, run `node tests/stream.cjs` with the same Playwright and Chromium setup as the other game tests. Its temporary HTTP server binds to loopback. It verifies cold boot, a blocked request, retry controls, room rendering, loading a local slot and importing an external file. Add any new art dependencies to the room manifest and include alternate entrances and late-game states in the test when they change what gets drawn.
