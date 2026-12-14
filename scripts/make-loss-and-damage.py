"""The pictures of Accounting for Loss and Damage (/work/loss-and-damage/).

    py -3.13 scripts/make-loss-and-damage.py "D:/Work/ICLEI/loss and damage" [groups] [--repo=E:/ICLEI]

--repo is the wider project folder; it is only needed for the "working" group (the working maps and the opening).

Reads the supplied originals (never written to) and writes web copies, details cut from them, and figures taken
from the published report into src/assets/projects/loss-and-damage/. Nothing is redrawn: every file is a resize
or a crop. What each file is, and where it came from, is listed in docs/loss-and-damage-sources.md.

Needs Pillow and PyMuPDF. The two growth-map sheets are 38912 px wide (about 600 megapixels each), so this
takes a few minutes and a few GB of memory.
"""
import shutil
import sys
from pathlib import Path

import pymupdf
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
SRC = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "projects" / "loss-and-damage"
OUT.mkdir(parents=True, exist_ok=True)
ARGS = sys.argv[2:]
REPO = next((Path(a[7:]) for a in ARGS if a.startswith("--repo=")), None)
ONLY = {a for a in ARGS if not a.startswith("--")}   # optional: groups to redo (maps, boards, diagrams, plans, report, working)


def rgb(im):
    if im.mode == "RGB":
        return im
    im = im.convert("RGBA")
    bg = Image.new("RGB", im.size, (255, 255, 255))
    bg.paste(im, mask=im.split()[-1])
    return bg


def save(im, name, width=None, q=84):
    if width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    p = OUT / name
    if name.endswith(".png"):
        im.convert("L").quantize(16).save(p, optimize=True)
    else:
        im.save(p, quality=q, optimize=True, progressive=True)
    print(f"{name:34s} {im.width}x{im.height}  {p.stat().st_size // 1024} KB")


def box(im, x0, y0, x1, y1):
    return im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))


def want(g):
    return not ONLY or g in ONLY


# ---- the growth maps: one sheet per city = the large map + four dated panels
MAPS = {
    # key: (file, large map right edge, panel column split)
    "ahd": ("maps-final-01a.png", 0.6596, 0.829),
    "srt": ("maps-final-02.png", 0.6654, 0.840),
}
if want("maps"):
    for key, (f, edge, split) in MAPS.items():
        im = rgb(Image.open(SRC / f))
        save(im, f"{key}-sheet-zoom.jpg", 9000, 80)
        save(im, f"{key}-sheet.jpg", 2400)
        big = box(im, 0, 0, edge, 1)
        save(big, f"{key}-map.jpg", 2800)
        save(big, f"{key}-map-s.jpg", 1400)
        for yr, (x0, x1, y0, y1) in {
            "1990": (edge + 0.003, split, 0, 0.5), "2000": (split, 1, 0, 0.5),
            "2010": (edge + 0.003, split, 0.5, 1), "2020": (split, 1, 0.5, 1),
        }.items():
            save(box(im, x0, y0, x1, y1), f"{key}-{yr}.jpg", 1000)
        if key == "ahd":
            og = box(im, 0.02, 0.0, 0.62, 1)      # 1200x630 for link previews
            w = og.width; h = round(w * 630 / 1200); t = (og.height - h) // 2
            save(og.crop((0, t, w, t + h)), "og.jpg", 1200)
        del im, big

# ---- the two storyboards, whole. Each has one place on the page; the viewer opens the full file.
BOARDS = {"rajbhoi": "Rajbhoi storyboard-01-01.jpg", "loom": "Surat_Loom Storyboard-01.jpg"}
if want("boards"):
    for key, f in BOARDS.items():
        im = rgb(Image.open(SRC / f))
        save(im, f"{key}-zoom.jpg", None, 86)
        save(im, f"{key}.jpg", 2800, 86)
        save(im, f"{key}-s.jpg", 1400)

# ---- the two institutional diagrams: black line on white, kept as drawn
if want("diagrams"):
    for key, f in {"levels": "stakeholder mapping_loss and damage-01-01.png", "flood": "stakeholder mapping-02.jpg"}.items():
        im = rgb(Image.open(SRC / f))
        save(im, f"{key}-zoom.png", 3200 if key == "levels" else None)
        if key == "levels":                    # the flood drawing is redrawn on the page; only the viewer shows the file
            save(im, f"{key}.png", 1500)

# ---- the planning studies
if want("plans"):
    im = rgb(Image.open(SRC / "Climate resilient masterplan diagrams.jpg"))
    save(im, "axo-zoom.jpg", 6000, 84)
    page = box(im, 0.015, 0.015, 0.985, 0.985)        # the sheet without its white margin; the zoom keeps the file whole
    save(page, "axo.jpg", 2600, 86)
    save(page, "axo-s.jpg", 1300)
    save(box(im, 0.26, 0.02, 0.74, 0.66), "00.jpg", 1200, 88)   # the homepage picture: the stack, building use down to the ground
    im = rgb(Image.open(SRC / "Climate resilient masterplan diagrams2.jpg"))
    save(im, "process-zoom.jpg", 5000, 84)
    page = box(im, 0.015, 0.015, 0.985, 0.985)
    save(page, "process.jpg", 2400, 86)
    save(page, "process-s.jpg", 1200)

# ---- from the published report: its cover and the file itself
if want("report"):
    pdf = SRC / "published research.pdf"
    shutil.copyfile(pdf, OUT / "assessing-and-managing-loss-and-damage-part-1a.pdf")
    doc = pymupdf.open(pdf)

    def page(i, dpi, clip=None):
        pm = doc[i].get_pixmap(dpi=dpi, clip=clip)
        return Image.frombytes("RGB", (pm.width, pm.height), pm.samples)

    save(page(0, 170), "cover.jpg", 1000, 86)

# ---- working maps from the project folder (made in ArcGIS, April to October 2024); they are not in the report
WORKING = {
    "open":      ("Loss and Damage/Ahmedabad/ahmedabad xray.jpg", (0.04, 0.10, 0.96, 0.86)),   # built-up extraction around Ahmedabad
    "ahd-water": ("Loss and Damage/Ahmedabad/Loss and damage_Ahmd_catchments_flood points.jpg", (0.02, 0.0, 0.98, 1.0)),
    "ahd-heat":  ("Loss and Damage/Ahmedabad/Loss and damage_Ahmd_Heat_LST.jpg", (0.02, 0.0, 0.98, 1.0)),
    "srt-water": ("Loss and Damage/Surat/Loss and damage_Surat_waterways.jpg", (0.0, 0.0, 1.0, 1.0)),
    "srt-heat":  ("Loss and Damage/Surat/Loss and damage_Surat_LST.jpg", (0.0, 0.0, 1.0, 1.0)),
}
if want("working") and REPO:
    for key, (f, b) in WORKING.items():
        im = box(rgb(Image.open(REPO / f)), *b)
        save(im, f"{key}-zoom.jpg", 4200 if key == "open" else None, 86)
        save(im, f"{key}.jpg", 2800 if key == "open" else 2000, 86)
        save(im, f"{key}-s.jpg", 1400 if key == "open" else 1000)
    # the framework, as drawn in December 2023 (a vector file): rendered whole for the viewer; the page shows a line redraw
    doc = pymupdf.open(REPO / "Loss and Damage/Diagram- Loss and Damage copy.pdf")
    pm = doc[0].get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5), clip=pymupdf.Rect(530, 430, 1870, 1770))
    save(Image.frombytes("RGB", (pm.width, pm.height), pm.samples), "framework.jpg", None, 86)
elif want("working"):
    print("working: skipped, pass --repo=<project folder>")
