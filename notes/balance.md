# Can a player clear the bridge without looking?

In First Light 0.8, five seconds of charging and releasing the pistol at the Viaduct entrance killed three wardens. Two of them were entirely outside the camera. In Soundings 0.9 the same inputs killed one visible warden, and the player lost two hearts. That difference matters because it gives the second and third guards a chance to show the player what they can do.

## Running the comparison

Use the same Node.js, `playwright-core` and Chromium setup as the [campaign tests](../README.md). From the project root run

```sh
python3 build.py --web
node tests/balance.cjs --web
```

The [benchmark](../tests/balance.cjs) reads the built `index.html` and its adjacent artwork. Set `CHROME` to your browser executable if needed. To compare an older checkout, build its web edition there, then run the current script with `--build=../older-checkout`. Add `--json` for the individual trials and summary. Chromium requests are served from local files in memory. The game and browser saves stay untouched.

## What changed in 0.9

Each row is the same script run twelve times per build, once for each of two heroes and six seeds. These are measurements of specific encounters and inputs. The times are averages for successful clears. Hearts lost are averaged across all runs, including deaths.

| Encounter and tactic | 0.8 clears | 0.8 seconds | 0.8 hearts lost | Soundings clears | Soundings seconds | Soundings hearts lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Viaduct · tap fire | 12 | 12.07 | 0 | 0 | — | 7 |
| Viaduct · repeat charge | 12 | 7.37 | 0 | 0 | — | 7 |
| Viaduct · hold saber | 12 | 18.00 | 2.67 | 12 | 21.17 | 4.83 |
| Viaduct · mix weapons and dodge | 12 | 7.41 | 1.00 | 12 | 11.83 | 2.50 |
| Viaduct · return incoming bolts | 12 | 7.26 | 0 | 12 | 11.14 | 0 |
| Viaduct · read the blade | 12 | 10.70 | 1.83 | 12 | 9.28 | 0.42 |
| Salt Pans · repeat charge | 12 | 8.03 | 0 | 12 | 22.43 | 4.50 |
| Salt Pans · mix weapons and dodge | 12 | 9.38 | 0 | 12 | 11.25 | 1.00 |
| Salt Pans · read the blade | 12 | 9.89 | 1.00 | 12 | 9.94 | 2.00 |

The Viaduct counter pilot finished seven Soundings runs unhurt. It averaged 1.75 successful melee counters per encounter and beat its own 0.8 time. The bolt return pilot finished all twelve unhurt. In the Salt Pans the same bolt return pilot timed out in all twelve runs. It stays on the ground and has no way to seek a clear shot at a guard above a solid deck. The fort may also send a reserve when the alarm goes off. Read the number of enemies defeated alongside the clock there.

## Reproducing the tactics

The script selects the Long Arcade or Fort Serein at the title. Both start with the stock hero and equipment. At 120 simulation steps per second, the pilot can change keys every 15 steps, or 125 ms. The two rooms each get 30 seconds per trial, ending sooner on death or clearance. The stationary probe stops at five seconds. Time includes the small freezes on impact.

- **Stationary** holds Fire for 750 ms and releases for 125 ms. No movement or manual aim.
- **Tap** and **charge** face the nearest enemy and close to about 510 pixels. Tap presses Fire four times a second. Charge repeats the stationary rhythm.
- **Hold** closes to about 117 pixels with the saber button held.
- **Mix** pursues targets on other decks, charges at range, swings near a threat and attempts to dash through a late windup.
- **Return** charges around 395 pixels away, then faces and cuts at bolts within 204 pixels.
- **Counter** closes in, reads the height of an incoming melee swing, taps a matching cut in the last 184 ms and attempts a follow-up. It can also reflect bolts, jump and shoot.

The output counts **unhurt** clears, **deaths**, and mean **hurt** as observed heart decreases between fixed steps. Healing on later steps cannot erase an earlier hit. **Down** counts enemies defeated. **Outside** counts those whose entire nominal width lay beyond the camera at defeat. **Counters** counts successful melee responses. An unfinished trial without a death is a timeout.

## What to check with a player

The program uses exact positions, remaining attack times and blade heights. It advances the simulation without rendering, and audio never informs its decisions. Seeds vary motion and rewards where the game uses randomness. Some encounters repeat exactly. Treat these as regression checks, never as a forecast of player success or session length.

Watch someone encounter the first warden with sound off. Can they tell the difference between a guarded shot and a miss? Can they explain why they took the first hit? Then restore sound and see whether they can use the next warning to win an exchange. A well-timed return should feel more dependable than standing still firing, and the player should be able to say why.
