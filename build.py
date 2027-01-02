"""Build the game with the Python standard library. Pass --stream for on-demand delivery over HTTP."""
from argparse import ArgumentParser
from base64 import b64encode
from json import dumps, loads
from pathlib import Path
import re

base = Path(__file__).resolve().parent
assets = base / "assets"
game = base / "game"


def manifest(bank, files, mime, external=False, inline=()):
    def encode(path):
        # The column atlas is sampled in a canvas compositor. Embed it in
        # file-based previews too, where sibling files have opaque origins.
        if external and path.stem not in inline:
            return path.relative_to(base).as_posix()
        return "data:" + ("image/webp" if path.suffix == ".webp" else mime) + ";base64," + b64encode(path.read_bytes()).decode("ascii")

    # One giant inline script makes the browser parse the entire game and
    # hundreds of MB of media in a single pass. Keep the code separate.
    # The JS bindings persist, but discard each large script's DOM text.
    if external:
        return f"const {bank}=" + dumps({name: encode(path) for name, path in sorted(files.items())}) + ";"
    parts = [f"const {bank}={{}};"]
    for name, path in sorted(files.items()):
        parts.append(f'</script>\n<script>{bank}[{dumps(name)}]={dumps(encode(path))};document.currentScript.remove();')
    parts.append("</script>\n<script>\n'use strict';\n")
    return "".join(parts)


def game_source():
    # These files share one global script. A later function declaration can
    # silently replace a name used on the far side of the game.
    names, parts = {}, []
    for path in sorted(game.glob("*.js")):
        src = path.read_text(encoding="utf-8")
        for name in re.findall(r"^(?:async )?function (\w+)\(", src, re.M):
            if name in names:
                raise ValueError(f"Duplicate function {name} in {names[name]} and {path.name}")
            names[name] = path.name
        parts.append(src)
    return "\n".join(parts)


def build(web=False, stream=False, atelier=False):
    scripts = game_source()
    images = {f.stem: f for folder in ("hero", "foes", "bg")
              for f in (assets / folder).glob("*.png")}
    # Keep the retired tower study available to artists without shipping it.
    images.pop("towers", None)
    images.pop("supperWalk", None)  # superseded by registered stride sheet
    images.pop("supperRoom", None)  # now painted on supperTiles
    if not atelier:
        images.pop("celiaModel", None)
    for group in ("porter*.webp", "lidoGallery.webp", "backPassage.webp", "nightFaces.webp", "ratchetBed.webp", "bathCuts.webp", "offcut*.webp", "choir*.webp", "basinAnswer*.webp", "birdy*.webp", "pearLift*.webp"):
        images.update({f.stem: f for f in (assets / "bg").glob(group)})
    images.update({f.stem: f for f in (assets / "hero").glob("vivo_quay*.webp")})
    images.update({f.stem: f for f in (assets / "hero").glob("kit*.webp")})
    # New artwork is reviewed in Unfolding.html before a room consumes it.
    # Only exclude the exact staged paths so a live replacement can coexist.
    catalogue = assets / "unfolding.json"
    if catalogue.is_file():
        for item in loads(catalogue.read_text(encoding="utf-8"))["items"]:
            if item["staged"] and images.get(item["key"]) == base / item["path"]:
                del images[item["key"]]
    images["title"] = assets / "concept" / "00-High-Water-Mark.png"
    images["hud"] = assets / "concept" / "01-Celia-Miramar.png"
    sounds = {f.stem: f for f in (assets / "sound").glob("*.mp3")}

    html = (game / "frame.html").read_text(encoding="utf-8")
    for name in ["sfx", "hero", "foes"]:
        source = (base / (name + ".js")).read_text(encoding="utf-8")
        html = html.replace("@@" + name.upper() + "@@", source)
    # The optional Saltwood comparison needs only the costume sockets.
    anchors = []
    if atelier:
        model = loads((assets / "hero" / "celiaModel.json").read_text())
        anchors = [frame["shoulderR"] + frame["ankleR"] + frame["soleR"][:2]
                   for clip in ("walk", "run", "stop", "jump") for frame in model["clips"][clip]]
        if len(anchors) != 512:
            raise ValueError("Expected four 128-frame takes")
    # Real journeys exported at the west pier. Decode through the normal
    # import path each time, so a visit cannot mutate the starting point.
    visits = [(assets / "practice" / (hero + "-Line.json")).read_text(encoding="utf-8")
              for hero in ("Celia", "Silvio")]
    data = ("const modelAnchors=" + dumps(anchors) + ";const STREAM=" + dumps(stream)
            + ";const pierVisits=" + dumps(visits).replace("<", r"\u003c")
            + ";const quayWardrobe=" + (assets / "hero" / "quay.json").read_text().strip()
            + ";" + manifest("PICTURES", images, "image/png", web or stream,
                             ("oriel", "assayCelia", "assaySilvio", "assayGrip", "assayBite", "assayWeight", "assayRuns", *(k for k in images if k.startswith("vivo_"))) if web else ())
            + manifest("SOUNDS", sounds, "audio/mpeg", stream))
    out = base / ("stream.html" if stream else "index.html" if web else "High-Water-Mark.html")
    out.write_text(html.replace("@@DATA@@", data).replace("@@GAME@@", scripts), encoding="utf-8")
    return out


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    delivery = parser.add_mutually_exclusive_group()
    delivery.add_argument("--web", action="store_true",
                          help="Write index.html with image references relative to assets/")
    delivery.add_argument("--stream", action="store_true",
                          help="Write stream.html with on-demand art and sound for HTTP(S)")
    parser.add_argument("--atelier", action="store_true",
                        help="Include the archival 0.15 F3 comparison in a development build")
    print("Built", build(**vars(parser.parse_args())))
