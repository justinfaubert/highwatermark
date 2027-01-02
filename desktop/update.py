"""Refresh an existing Linux package from a built, self-contained game."""
import argparse
import json
import os
from pathlib import Path
import re
import shutil
import tempfile

HERE = Path(__file__).resolve().parent
HTML = "High-Water-Mark.html"


def inspect(file):
    with file.open("rb") as stream:
        header = stream.read(4096)
        if b"<title>The High-Water Mark" not in header:
            raise ValueError(f"Unrecognized game at {file}")
        stream.seek(max(0, file.stat().st_size - 128))
        if not stream.read().rstrip().endswith(b"</html>"):
            raise ValueError(f"Incomplete build at {file}")
    match = re.search(rb'<meta name="hwm-version" content="(\d+\.\d+\.\d+)">', header)
    return tuple(map(int, match.group(1).split(b"."))) if match else (0,)


def update(folder, pair):
    if not (folder / "high-water-mark").is_file():
        raise ValueError(f"No high-water-mark executable in {folder}")
    app = folder / "resources" / "app"
    source, target, browser = HERE.parent / HTML, folder / HTML, folder.parent / HTML
    version = json.loads((HERE / "package.json").read_text())["version"]
    build = inspect(source)
    if build != tuple(map(int, version.split("."))):
        raise ValueError("Rebuild the offline game and check desktop/package.json")
    pair = pair or (app / "paired").exists()
    linked = browser.is_symlink() and browser.resolve() == target
    if target.is_symlink() or (pair and browser.is_symlink() and not linked):
        raise ValueError("Unexpected link in install location")
    if source == target or (pair and source == browser):
        raise ValueError("Use an install directory separate from the source tree")
    old = [target] + ([browser] if pair and not linked else [])
    for file in old:
        if file.exists() and inspect(file) > build:
            raise ValueError(f"Newer game at {file}, refusing to downgrade")
    app.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=folder) as stage:
        tmp = Path(stage)
        files = ("game-file.js", "preload.js", "pads.js", "package.json", "main.js")
        for name in files:
            shutil.copyfile(HERE / name, tmp / name)
        shutil.copyfile(source, tmp / HTML)
        if pair and not linked:
            # One-time migration. Keep both previously playable versions.
            originals = [f for f in old if f.exists()]
            if originals:
                backup = Path(tempfile.mkdtemp(prefix="previous-builds-", dir=folder))
                for f in originals:
                    os.link(f, backup / (("desktop-" if f == target else "browser-") + HTML))
                print("Archived", backup)
            (tmp / "browser").symlink_to(Path(folder.name) / HTML)
        # Stage first. A failed build or copy must never truncate the live game.
        for name in files:
            (tmp / name).replace(app / name)
        (tmp / HTML).replace(target)
        if pair:
            (app / "paired").touch()
            if not linked:
                (tmp / "browser").replace(browser)
    print("Installed", version, target)
    if pair:
        print("Browser link", browser)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="folder containing high-water-mark")
    parser.add_argument("--pair", action="store_true", help="link the parent browser build to this game")
    args = parser.parse_args()
    try:
        update(args.folder.resolve(), args.pair)
    except (OSError, ValueError) as error:
        parser.error(str(error))
