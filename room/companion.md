# The Chart Room, offline edition

Open **Chart-Room.html** in a browser. Press **/** to search by name or phrase, use **↑ ↓** to browse, then **Enter** to read. **Esc** resets the filters. Follow the references at the foot of an entry or select a numbered port on the earlier sea chart. Both the list and article scroll on a desktop. Use **Index** to return from a narrow screen.

The seventeen playable entries describe Blue Hour, version 0.21. Search for **Paz** to find the Night Line in the upper Mill and the walk home through Santa Liria. Field notes include the ten First Light cards and a short list of open decisions. The PR archive preserves earlier drafts against a 0.7 baseline. Tesa’s fate, the divine cast, costs, timetables and future routes remain open. Peanut appears under both names.

## Rebuild

Run from the game checkout with Python 3.9 or later. Point the source argument at the data file from PR #1. This example writes outside the checkout.

```sh
python3 tools/chart-export.py \
  --source ../chart10/tools/chart-room/site/bible.json \
  --output ../../outputs/Chart-Room.html
```

The exporter reads the JSON and the Markdown cards in `room/first-light/`. The short playable guide is editorial copy near the top of the script. Check that copy against the next release before rebuilding. The companion runs locally with JavaScript enabled. It has no network dependencies, editor, account or write access to the board.
