"""Assemble the standalone offline game. Only the Python standard library is used."""
from base64 import b64encode
from pathlib import Path
from json import dumps

base = Path(__file__).resolve().parent
assets = base / "assets"
game = base / "game"
images = {f.stem: f for folder in ("hero", "foes", "bg")
          for f in (assets / folder).glob("*.png")}
images["title"] = assets / "concept" / "00-High-Water-Mark.png"
images["hud"] = assets / "concept" / "01-Celia-Miramar.png"
sounds = {f.stem:f for f in (assets / "sound").glob("*.mp3")}

def inline(files, mime):
    return dumps({name: "data:" + mime + ";base64," + b64encode(file.read_bytes()).decode("ascii")
                  for name, file in sorted(files.items())})

html = (game / "frame.html").read_text(encoding="utf-8")
for name in ["sfx","hero","foes"]:
    html = html.replace("@@" + name.upper() + "@@", (base / (name+".js")).read_text(encoding="utf-8"))
data = "const PICTURES=" + inline(images, "image/png") + ";const SOUNDS=" + inline(sounds, "audio/mpeg") + ";"
scripts = "\n".join(f.read_text(encoding="utf-8") for f in sorted(game.glob("*.js")))
out = base / "High-Water-Mark.html"
out.write_text(html.replace("@@DATA@@", data).replace("@@GAME@@", scripts), encoding="utf-8")
print("Built", out)
