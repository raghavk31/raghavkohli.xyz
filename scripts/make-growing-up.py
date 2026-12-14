"""Images for /work/growing-up-in-cities/.

    py -3.13 scripts/make-growing-up.py [ams|maps|hood|all]

Every picture is a crop or a resize of an original; nothing is redrawn. The sources are read only:

  AMS   the Everyday Streets sheet (CEPT Summer School 2019), one flattened 9933 x 7016 export; no layered file exists
  MAPS  the Udaipur diagram series of 14 Feb 2024, five 7016 px squares on one frame (same extent, same scale bar)
  HOOD  the neighbourhood diagram of the same series

The neighbourhood diagram's surrounding vignettes are assembled from other people's illustrations, so the public
picture is its centre only (a circular crop of the drawing itself). The whole collage is written to
.../growing-up-in-cities/private/, which .gitignore keeps out of the repository: the page shows it only where
that file exists, that is, on this machine.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "projects" / "growing-up-in-cities"
AMS = Path(r"D:\Work\Academic-CEPT\Summer_school-Design for Play Exploring Aldo Van Eycks Amsterdam\everyday streets_streets as playgrounds-upload.jpg")
UDR = Path(r"E:\ICLEI\Data and Analysis\Udaipur-safe play neighbourhood-diagrams\diagram series\diagrams\Safe play spaces_diagram series")

# boxes measured on a 2000 px wide copy of the sheet: (adult, child), each left, top, right, bottom
S = 9933 / 2000
PAIRS = {
    "poles":    ((50, 355, 218, 572), (222, 355, 390, 572)),
    "stoop":    ((52, 630, 220, 780), (224, 630, 390, 780)),
    "bench":    ((55, 822, 228, 935), (230, 822, 402, 935)),
    "steps":    ((55, 938, 228, 1052), (230, 938, 402, 1052)),
    "platform": ((442, 282, 730, 475), (442, 482, 730, 675)),
    "arch":     ((430, 755, 612, 900), (622, 755, 804, 900)),
    "fountain": ((430, 902, 612, 1028), (622, 902, 804, 1028)),
    "racks":    ((765, 362, 1025, 608), (1030, 362, 1292, 608)),
    "fence":    ((826, 645, 1064, 1004), (1068, 645, 1304, 1004)),
    "plaza":    ((1336, 682, 1580, 858), (1336, 862, 1580, 1038)),
    "seat":     ((1785, 672, 1962, 815), (1605, 672, 1782, 815)),
}
PARTS = {"sketches": ((30, 1072, 1970, 1250), 2600)}
MAPS = [
    "01_street+ contours.jpg",
    "02_schools.jpg",
    "03_Circles of Influence (CoI)-500m-1000m-1500m.jpg",
    "04_CoI+actual distances-option 02.jpg",
    "05_potential corridor of safe play school connections-option 02.jpg",
]
HOOD = "06_ Neighbourhood zoom in diagram.jpg"


def save(im, name, w=None, q=86):
    if w and im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / name
    p.parent.mkdir(parents=True, exist_ok=True)
    im.save(p, quality=q, optimize=True, progressive=True)
    print(f"{name}: {im.width}x{im.height} {p.stat().st_size // 1024} KB")


def ams():
    im = Image.open(AMS).convert("RGB")
    box = lambda b: tuple(round(v * S) for v in b)
    for k, (a, c) in PAIRS.items():
        A, C = im.crop(box(a)), im.crop(box(c))
        C = C.resize(A.size, Image.LANCZOS)          # a pixel or two: the pair shares one frame so it can cross-fade
        save(A, f"ams-{k}-a.jpg", 1200, 88)
        save(C, f"ams-{k}-c.jpg", 1200, 88)
    for k, (b, w) in PARTS.items():
        save(im.crop(box(b)), f"ams-{k}.jpg", w, 84)
    save(im, "ams-sheet.jpg", 4200, 82)
    save(im, "ams-sheet-s.jpg", 1600, 82)


def maps():
    for i, f in enumerate(MAPS, 1):
        im = Image.open(UDR / f).convert("RGB")
        if im.size != (7016, 7016):
            raise SystemExit(f"{f}: {im.size}, expected 7016 square; the layers would not register")
        save(im, f"map-{i}.jpg", 2200, 80)
        save(im, f"map-{i}-s.jpg", 1100, 78)


def hood():
    im = Image.open(UDR / HOOD).convert("RGB")
    k = im.width / 1400
    cx, cy, r = 690 * k, 600 * k, 262 * k   # the outer ring; beyond it the collage begins
    sq = im.crop((round(cx - r), round(cy - r), round(cx + r), round(cy + r)))
    mask = Image.new("L", sq.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, sq.width - 1, sq.height - 1), fill=255)
    ground = Image.new("RGB", sq.size, im.getpixel((round(60 * k), round(60 * k))))   # the diagram's own ground colour
    ground.paste(sq, mask=mask)
    save(ground, "hood-centre.jpg", 1800, 86)
    save(im, "private/hood-collage.jpg", 2800, 84)


def covers():
    """The homepage card: 00.jpg and the pictures it turns to on hover (cK.jpg a square for the strip, cK-f.jpg
    the card's 4:3 frame). All three are windows onto files made above, so run `all` first."""
    WIN = (.30, .16, .86, .58)   # the same window of Udaipur on both maps, so the card turns circles into streets
    def win(name, box):
        im = Image.open(OUT / name).convert("RGB"); w, h = im.size
        return im.crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))
    def frame(im, r=4 / 3):
        w, h = im.size
        if w / h > r: nw = round(h * r); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else: nh = round(w / r); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
        return im
    save(frame(win("map-4.jpg", WIN)), "00.jpg", 1200, 82)
    picks = [win("map-5.jpg", WIN), win("ams-racks-c.jpg", (0, .12, 1, 1)), win("hood-centre.jpg", (.04, .12, .96, .88))]
    for k, im in enumerate(picks, 1):
        f = frame(im); save(f, f"c{k}-f.jpg", 1200, 80)
        s = frame(im, 1); s = s.resize((400, 400), Image.LANCZOS); save(s, f"c{k}.jpg", None, 80)


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    for name, fn in (("ams", ams), ("maps", maps), ("hood", hood), ("covers", covers)):
        if what in (name, "all"):
            fn()
