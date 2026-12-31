# The Chart Room, offline edition

Open **Chart-Room.html** in a browser. Press **/** to search by name or phrase, use **↑ ↓** to browse, then **Enter** to read. **Esc** resets the filters. Follow the references at the foot of an entry or select a numbered port on the earlier sea chart. Both the list and article scroll on a desktop. Use **Index** to return from a narrow screen.

The twenty-four playable entries cover **Home Waters**, version 0.26. Open `#home-waters` for the quay and the swim, `#round` for Gaspar and Nina, `#pearl` for the dressing glass, `#arsenal` for the pumps or `#lido` for the dance. Follow `#sixth` from the service door under the east pier to the proof lamp high above the plaza.

Search for **Amparo** or append `#high-windows` to the reader’s address for the climb from Plaza de la Luna to Calle del Aire. Search for **Paz** to find the Night Line, the walk home in **Blue Hour** and the relay room above the plaza.

Field notes include the thirteen First Light cards and a short list of open decisions. The PR archive preserves earlier drafts against a 0.7 baseline. Tesa’s fate, the divine cast, costs, timetables and future routes remain open. Peanut appears under both names.

## Rebuild

Run from the game checkout with Python 3.9 or later. Point the source argument at the data file from PR #1. This example writes outside the checkout.

```sh
python3 tools/chart-export.py \
  --source ../chart10/tools/chart-room/site/bible.json \
  --output ../../outputs/Chart-Room.html
```

The exporter reads the JSON and the Markdown cards in `room/first-light/`. The short playable guide is editorial copy near the top of the script. Check that copy against the next release before rebuilding. The companion runs locally with JavaScript enabled. It has no network dependencies, editor, account or write access to the board.

### Check the reader

Disconnect from the network and open the new file. **Playable 0.26** should show 24 entries. Open **Home Waters**, visit **In the Round**, visit **The Pearl Diver** and follow **The Arsenal** to **Sixth Lock**. Find the instructions for the proof lamp and follow the link to **High Windows**. Search for **Amparo**. Open **High Windows**, entry 018. Follow its **Blue Hour** link, then **The Night Line**. Return to **Blue Hour** and take the link back to **High Windows**. Repeat with a narrow window. Check that the heading, article and links fit without scrolling sideways.
