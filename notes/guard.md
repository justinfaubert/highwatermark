# The leading hand

The paired grip keeps the old mouse and controller layout. Both heroes always carry both weapons. The selected weapon determines how the two mouse buttons and the two triggers work together. It stays selected after the weapon is lowered.

| Grip | Input | Left mouse / RT | Right mouse / LT |
| --- | --- | --- | --- |
| Silver saber | 1 | Cut along the chosen line | Hold to brace |
| Tide pistol | 2 | Fire from the hip | Hold to sight. Hold fire while sighted and release for a piercing round |
| Paired | 3 | Fire, hold for a follow-up | Cut |

In Gear, select either weapon and press Z or LB to draw it. Repeat to pair them. The Draw and Pair buttons also work by touch. E or A still turns the piece over to read its inscription. L3 cycles grips in play. X cuts, Z or LB fires and G or R3 braces regardless of the selection. The practice floor keeps the saber accessible in every grip. Towns remain safe.

## What to try on the viaduct

Stand on dry ground. Raise the blade before the first warden lunges. Back up without turning away. Three brass studs show how much pressure the arm can take. A captain takes two. Lower the blade between blows to get those studs back. A broken guard must rest for at least 0.96 seconds and be released before it can rise again. Turning to meet an attack from the opposite side takes another six ticks to set the blade.

A block stops a frontal rush and absorbs the same shot families the saber can currently turn. Iron spines, unlearned crescents, blows from behind, boss charges and columns remain dangerous. Only a timed cut can answer steel, open a shield or send a projectile back. A block gives no invulnerability, damage or Bell charge.

Switch to the pistol. Fire across your stride, then aim over the warden’s shoulder at a high target. A hip shot uses short-range assistance on the chosen side and a lower muzzle. Sighting costs walking speed, gives a precise trajectory and lets the spring wind. The barrel artwork and the inspection pose use the existing combat sheet. The streamed build can show the resting portrait when the sheet is absent in a peaceful room.

## Continuity and verification

A missing weapon selection in a 0.10 save means paired. Switching discards held triggers and pending charge, while the current swing, cooldowns and strain continue. Weapon kill histories, item effects and the two existing sword lessons remain independent of grip.

Run `node tests/guard.cjs --web` after `python3 build.py --web`. The suite checks both heroes, mouse chords, controller trigger changes, quick draws, Gear, save decoding, movement, impact, recovery, frontal and rear shots, crescent training and the boss exception. Use the existing aim, wardrobe, steel, assault and soundings suites alongside it.
