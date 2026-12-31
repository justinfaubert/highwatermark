"""Build the offline art reader next to assets/ using only the Python standard library."""
from base64 import b64encode
from json import loads, dumps
from pathlib import Path

root = Path(__file__).resolve().parents[1]


def build():
    items = loads((root / "assets/unfolding.json").read_text(encoding="utf-8"))["items"]
    assert len({a["key"] for a in items}) == len(items)
    for a in items:
        if not (root / a["path"]).is_file():
            raise FileNotFoundError(a["path"])
    html = Path(__file__).with_suffix(".html").read_text(encoding="utf-8")
    html = html.replace("@@ITEMS@@", dumps(items, separators=(",", ":")).replace("<", r"\u003c"))
    # The separate handoff has no game checkout. Include its two scale references here.
    for key in ("celiaStep", "celiaDive"):
        src = (root / f"assets/hero/{key}.png").read_bytes()
        html = html.replace("@@" + key + "@@", b64encode(src).decode("ascii"))
    target = root / "Unfolding.html"
    target.write_text(html, encoding="utf-8")
    print("Built", target)


if __name__ == "__main__":
    build()
