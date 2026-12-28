"""Build the game with the Python standard library. Pass --web for a static host."""
from argparse import ArgumentParser
from base64 import b64encode
from json import dumps
from pathlib import Path

base = Path(__file__).resolve().parent
assets = base / "assets"
game = base / "game"


def manifest(files, mime, external=False):
    def encode(path):
        if external:
            return path.relative_to(base).as_posix()
        return "data:" + mime + ";base64," + b64encode(path.read_bytes()).decode("ascii")

    return dumps({name: encode(path) for name, path in sorted(files.items())})


def build(web=False):
    images = {f.stem: f for folder in ("hero", "foes", "bg")
              for f in (assets / folder).glob("*.png")}
    images["title"] = assets / "concept" / "00-High-Water-Mark.png"
    images["hud"] = assets / "concept" / "01-Celia-Miramar.png"
    sounds = {f.stem: f for f in (assets / "sound").glob("*.mp3")}

    html = (game / "frame.html").read_text(encoding="utf-8")
    for name in ["sfx", "hero", "foes"]:
        source = (base / (name + ".js")).read_text(encoding="utf-8")
        html = html.replace("@@" + name.upper() + "@@", source)
    data = ("const PICTURES=" + manifest(images, "image/png", web)
            + ";const SOUNDS=" + manifest(sounds, "audio/mpeg") + ";")
    scripts = "\n".join(f.read_text(encoding="utf-8") for f in sorted(game.glob("*.js")))
    out = base / ("index.html" if web else "High-Water-Mark.html")
    out.write_text(html.replace("@@DATA@@", data).replace("@@GAME@@", scripts), encoding="utf-8")
    return out


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--web", action="store_true",
                        help="Write index.html with image references relative to assets/")
    print("Built", build(parser.parse_args().web))
