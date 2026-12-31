# Long Stride · 0.27 playtest

Justin approved the hand contact and control on the pier. Ordinary running still looked like marching with the shoulders forward and chin down. Firing a shot exchanged the entire figure. The test for this pass is whether it feels like the same woman before, during and after an action. Keep the 0.26 release available for comparison.

## First circuit

1. Choose Celia in **Mother of pearl**. Press **T** from First Light. Run west past Nico and the ferry. Watch the free heel on its way up behind her and the point where it starts to come forward. Hold **T** during play to walk. Turn sharply and let the loose foot settle. Come back in felt soles.
2. Start First Light normally. Take the path through the ferns. Fire forwards, then aim behind while still carrying speed. Charge across a jump, release at the apex, then land and sprint. Try the same passage in the Cormorant. Check the wrist as the sight crosses straight up.
3. From First Light, press **Down**, then **Enter** for the viaduct. Guard, retreat, close the gap and link three cuts. Try the third from above. Watch which foot arrives first.
4. Press **H** on First Light for the Arsenal. Come down hard near a brass ring. Get into the water, swim under the ship and fire across the current. Try the saber, the pump, the exit and the mast. The wardens in Serein still use the same listening rules.
5. Take the **G** shortcut. Hold **Down** to approach a guard quietly. Grab a rail, pause halfway, go down one band, then kick away. Review the opposite-facing exit from the top.

## The drawings

| Movement | Where to look | What holds it together |
| --- | --- | --- |
| Walk, run, stop, drum | [Paint](../game/96-paint.js) and [passage](../game/96-passage.js) | Under load the sole stays fixed, then pivots around the toe. The ankle folds high and follows the knee. The head compensates for the angle of the ribs. Vault entry and exit use the same hips and arm angles. |
| Shots | [Sidearm](../game/96-sidearm.js) | Solve the grip from the weapon and keep the travelling legs underneath it. The existing shot timer owns recoil and the projectile. A low return can be interrupted. |
| Guard, turn and cuts | [Saber](../game/96-saber.js) | Keep the painted hand on the live hilt and the edge on the damage trace. The linked turn has front and back views. The boots still use a side projection. |
| Water | [Swimmer](../game/96-swimmer.js) | Preserve stroke phase through aim, recoil, saber, impact and the Bell. Keep the weapon plates off the canvas read back for the dressing glass. |
| Climbing and flight | [Brace](../game/96-brace.js), [Serein](../game/96-serein.js), [high air](../game/96-high.js) | Read the sliding contact, soft soles, rail pitch, wind, heel drop and rebound from play. Keep the grip as the reference while the rest of her moves. |
| The world answers | [Responses](../game/96-response.js) | Nico turns towards the sound and follows the runner. Wet stone catches a reflection and spray. Saltwood fronds bend under a passing boot. Brass rings swing and shake off water. These are transient, local reactions. They change neither NPC knowledge nor save data. |

Use the existing optional version 2 save fields. The town footfalls follow the painted heel strike. Keep the earlier timing for detection in Serein. No movement speeds, collision windows, combat damage or enemy logic changed in this pass.

## Review at the same instant

Run this from the source checkout with two local offline builds and Playwright Core available.

```sh
CHROME=/usr/bin/chromium node tools/stride-review.cjs path/to/0.26.html High-Water-Mark.html review.html
```

The tool captures the real actors against a registration grid. It checks identical horizontal travel at each sample, then writes a standalone HTML viewer. Run, Walk and Running shot use the same buttons in each version. The last take begins again at the end of the recorded sequence. Its loop is a cut. Press **Space** to pause and the arrow keys to step.

## Boundaries

The painted production path currently covers Celia’s pearl outfit with or without the Cormorant. The seated scene, Lido choreography, other and mixed suits, and Silvio still need equivalent work. Watch the fast vertical aim crossover, the bottom of the gun return, the opposed rail exit and the boot depth in the linked spin. Camera placement, transitions after an interrupt and actual input latency deserve another human pass.

The next movement test I want is a hand leaving one support, finding another and taking weight without a visible reset. Start with a palm on the back of a chair, then a rail transfer under pressure. Let the person who owns the chair notice. Keep the existing route playable while we develop that range.
