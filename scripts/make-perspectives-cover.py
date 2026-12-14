"""
make-perspectives-cover.py: the Perspectives card cover, composed from the project's own framework drawings (2026-12-13).

    python scripts/make-perspectives-cover.py

A field of the maps drawn for individual conversations, each one the original drawing isolated from its page
(src/assets/projects/perspectives/exhibit/assets/fwiso/), set on a staggered lattice so that each overlaps its neighbours and the field runs off every edge. Nothing is
redrawn: each map is cut from its page ground, scaled and multiplied onto the site's paper, so its own colours stay and
overlaps darken. The order is fixed below so that neighbouring maps differ in shape. No photographs, no names.

Writes src/assets/projects/perspectives/00.jpg (1200x800 thumb and share image), c1-f.jpg (frame), c1.jpg (400 square chip)
in prep-covers.py's naming, and cover-2400.jpg, the source make-home-images.py resizes for the homepage. Deterministic.
"""
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src/assets/projects/perspectives/exhibit/assets/fwiso"
OUT = ROOT / "src/assets/projects/perspectives"
PAPER = (250, 250, 248)
W, H = 2400, 1600
STEP = 580          # distance between neighbouring maps; each is drawn larger than this, so neighbours overlap

# One map per place on a staggered lattice, row by row. Chosen so that neighbours differ in shape; the numbers are pages of
# the original set. SCALE varies their size a little, in a fixed pattern, so the field has a grain and not a grid.
ORDER = [
    [10, 2, 33, 15, 9],
    [23, 8, 24, 37],
    [19, 30, 12, 32, 28],
    [26, 11, 35, 3],
]
SCALE = [1.18, 0.92, 1.3, 1.0, 1.12, 0.86, 1.24, 0.96, 1.08]


def cut(n):
    """The drawing alone: its page ground (the colour of its corners) becomes white, softly, so it can be multiplied."""
    im = Image.open(SRC / f"p{n:02d}.png").convert("RGBA")
    rgb = Image.alpha_composite(Image.new("RGBA", im.size, (255, 255, 255, 255)), im).convert("RGB")
    g = rgb.getpixel((3, 3))
    d = ImageChops.difference(rgb, Image.new("RGB", rgb.size, g))
    dist = ImageChops.lighter(ImageChops.lighter(d.getchannel(0), d.getchannel(1)), d.getchannel(2))
    keep = dist.point(lambda v: 0 if v < 14 else (255 if v > 34 else int((v - 14) * 255 / 20)))
    out = Image.composite(rgb, Image.new("RGB", rgb.size, (255, 255, 255)), keep)
    box = keep.point(lambda v: 255 if v > 40 else 0).getbbox()
    return out.crop(box) if box else out


def main():
    canvas = Image.new("RGB", (W, H), PAPER)
    k = 0
    for r, row in enumerate(ORDER):
        y = int(-150 + r * STEP * 0.8)
        for c, n in enumerate(row):
            if not (SRC / f"p{n:02d}.png").exists():
                continue
            x = int(-230 + c * STEP + (STEP / 2 if r % 2 else 0))
            t = cut(n); sc = SCALE[k % len(SCALE)]; k += 1
            f = STEP * 1.2 * sc / max(t.width, t.height * 1.25)
            t = t.resize((max(1, round(t.width * f)), max(1, round(t.height * f))), Image.LANCZOS)
            layer = Image.new("RGB", (W, H), (255, 255, 255))
            layer.paste(t, (x - t.width // 2 + STEP // 2, y - t.height // 2 + STEP // 2))
            canvas = ImageChops.multiply(canvas, layer)
    OUT.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT / "cover-2400.jpg", quality=90, optimize=True)
    small = canvas.resize((1200, 800), Image.LANCZOS)
    small.save(OUT / "00.jpg", quality=88, optimize=True)
    small.save(OUT / "c1-f.jpg", quality=88, optimize=True)
    small.crop((200, 0, 1000, 800)).resize((400, 400), Image.LANCZOS).save(OUT / "c1.jpg", quality=88)
    picks()
    print("wrote", OUT)


# The pictures the homepage card steps through after the field above (2026-12-14): chosen framework pages and chosen
# photographs, alternating. Every source is a file already published in the exhibit (framework pages with names painted
# out, photographs in the release register); nothing here is a new picture, only a crop of one. To change the set, edit
# PICKS, run this script and list c2..cN under `covers:` in src/projects/5-perspectives.md.
EX = SRC.parent
PICKS = [
    "frameworks/fw-p10.jpg",        # What Makes You Stay (or Leave) a City?
    "photos/ph-e03-2504-01.jpg",    # a circle on the floor
    "frameworks/fw-p19.jpg",        # Walking the 'Non-Linear' Career Path
    "photos/ph-e15-2506-01.jpg",
    "frameworks/fw-p13.jpg",        # Art, Food & Culture
    "photos/ph-e12-2506-02.jpg",
]


def cover(im, w, h):
    """Cover-crop about the centre to w x h."""
    f = max(w / im.width, h / im.height)
    im = im.resize((max(w, round(im.width * f)), max(h, round(im.height * f))), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def picks():
    for k, rel in enumerate(PICKS, start=2):
        im = Image.open(EX / rel).convert("RGB")
        cover(im, 1200, 800).save(OUT / f"c{k}-f.jpg", quality=84, optimize=True)
        cover(im, 400, 400).save(OUT / f"c{k}.jpg", quality=84, optimize=True)


if __name__ == "__main__":
    main()
