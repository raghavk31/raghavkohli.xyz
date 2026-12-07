"""Design review step 3: the homepage index's thumbnails.

Each project's `thumb:` cropped square from its centre and saved at 128px (a 64px box on a 2x screen) as
src/assets/thumbs/<slug>.jpg, where <slug> is the page's url slug (the file name without its number).
Run again after changing a thumb:

    python scripts/review/make-index-thumbs.py
"""
import re
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"
OUT = SRC / "assets" / "thumbs"
SIZE = 128


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for md in sorted((SRC / "projects").glob("*.md")):
        head = md.read_text(encoding="utf-8").split("---")[1]
        m = re.search(r"^thumb:\s*(\S+)", head, re.M)
        if not m:
            continue
        img = SRC / m.group(1).lstrip("/")
        if not img.exists():
            print("missing", img)
            continue
        slug = re.sub(r"^\d+-", "", md.stem)
        im = Image.open(img)
        im = ImageOps.exif_transpose(im).convert("RGB")
        im = ImageOps.fit(im, (SIZE, SIZE), Image.LANCZOS, centering=(0.5, 0.5))
        im.save(OUT / f"{slug}.jpg", quality=82, optimize=True, progressive=True)
        print("thumb", slug)


if __name__ == "__main__":
    main()
