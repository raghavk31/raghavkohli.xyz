"""The homepage gallery's pictures (homepage refinement, 2026-12-08).

    py -3.13 scripts/make-home-images.py [key ...]

Each project's picture on the homepage is one of its own figures, chosen for the gallery (not always the
card's `thumb`). The pictures are listed where each card lives: `home.pics` in a project's .md, or a set's
`home.pics` in src/_data/sets.js (see lib/home-cards.js), each with its key, its source under
src/assets/projects, an optional box and its alt text. This writes, for each key,
src/assets/home/<key>-640.jpg and, if the source is wide enough, <key>-1280.jpg, and its size and alt in
src/_data/homeImages/<key>.json so the page can reserve each picture's box before it loads. Name keys to
make only those; with none it makes them all (unchanged pictures come out byte for byte the same).

Nothing is drawn or generated: a pick is resized, and at most windowed to a box of its own page
(`box` = left, top, right, bottom as fractions) when the figure sits on half of a two-page spread.
To change a project's picture, change its `home.pics`, run this, and commit the new files.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "assets" / "projects"
OUT = ROOT / "src" / "assets" / "home"
DATA = ROOT / "src" / "_data" / "homeImages"
WIDTHS = (640, 1280)


def picks():
    """Every card's pictures, from lib/home-cards.js: {key: (src, box or None, alt)}."""
    out = subprocess.run(["node", str(ROOT / "lib" / "home-cards.js"), "picks"],
                         capture_output=True, text=True, encoding="utf-8", check=True).stdout
    return {p["key"]: (p["src"], tuple(p["box"]) if p.get("box") else None, p["alt"]) for p in json.loads(out)}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    DATA.mkdir(parents=True, exist_ok=True)
    every = picks()
    want = sys.argv[1:] or list(every)
    for key in want:
        if key not in every:
            sys.exit(f"no card has a picture keyed {key!r}")
        rel, box, alt = every[key]
        im = Image.open(SRC / rel).convert("RGB")
        if box:
            w, h = im.size
            im = im.crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))
        w, h = im.size
        made = []
        for tw in WIDTHS:
            # never upscale; the smallest is always made, a larger one only if it adds a quarter or more
            if made and w < made[-1][1] * 1.25:
                break
            t = im if tw >= w else im.resize((tw, round(h * tw / w)), Image.LANCZOS)
            t.save(OUT / f"{key}-{tw}.jpg", quality=82, optimize=True, progressive=True)
            made.append([tw, min(tw, w)])
        size = {"w": w, "h": h, "src": rel, "widths": [m[0] for m in made], "real": [m[1] for m in made], "alt": alt}
        (DATA / f"{key}.json").write_text(json.dumps(size, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        print(key, w, h, [m[0] for m in made])
    # a size file no card asks for any more
    for f in sorted(DATA.glob("*.json")):
        if f.stem not in every:
            print(f"unused: {f.relative_to(ROOT)} (no card names {f.stem!r}; delete it and its jpgs if it is gone)")


if __name__ == "__main__":
    main()
