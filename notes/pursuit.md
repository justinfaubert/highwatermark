# Fort Serein · boarding ladders

A sentry who sees you take a brass rail can come up after you. Watch for two cream chevrons at the landing and a rope ladder unrolling from the balcony. A balcony shooter can also descend after firing through a gap. Break sight during the climb to leave them searching the place where they last saw you.

* A quiet crossing leaves the watch on its beats. After discovery, just one pursuer can change decks at a time in each yard. The others can cover the climb. The alarm ledges have no boarding ladder.
* An ascent requires a view of the rising player before the overhead boards obscure them. A descent needs an open firing angle. A dark lantern blocks both sightings. Sightings expire after 2.25 seconds.
* A light hit stalls the climb. A blast, a returned dart or the Bell knocks the guard down. A guard put out of action on the rope lands on the paving. Guards subdued on a deck stay there, even on the far side of a door.
* A guard who loses the trail searches the last sighting, climbs back, and resumes the original patrol. The register keeps the climb, its progress and the assigned beat.

Run `python3 build.py --web` and `node tests/pursuit.cjs --web` with Playwright and Chromium. Omit `--web` to test a freshly built standalone file. The trial stages witnesses, climbs the Weigh House rail with keyboard input, saves and restores in transit, and checks both interruptions and safe return.
