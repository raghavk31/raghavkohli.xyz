"""
make-resilience-ai.py — media for /work/resilience-ai/ from the Resilience AI archive.

    py -3.13 scripts/make-resilience-ai.py [--photos] [--shots] [--video] [--map] [--cover]   (no flag = all)

Reads   D:/work/ResilienceAI (the archive; never written to)
Writes  src/assets/projects/resilience-ai/
          ph-<key>.jpg   field photographs, long edge 1800, every EXIF tag dropped (the originals carry GPS)
          ph-<key>-s.jpg the same at 900, for strips and the day's timeline
          dmg-N.jpg      the three GPS Map Camera damage photographs sent from Bhadwani and Sangawa (22 Aug 2026);
                         their burnt-in stamp is kept: it is the documentation practice the page is about
          s-<name>.jpg   platform screenshots, cropped to the product and clear of the browser, the taskbar and
                         every plan / upgrade / pricing control (Compare Plan, Upgrade Plan, Act4Impact)
          v-<name>.mp4   short silent clips, h264, metadata stripped; v-<name>.jpg their posters
          map-walk.json  the river and roads around the walk (OpenStreetMap, Geofabrik extract of 2020-08-13,
                         ODbL) and the photographs' own positions, rounded to 4 decimals (about 10 m)
Needs   pillow, pillow-heif, pyshp, ffmpeg on PATH.
Excluded on purpose (see the internal register in D:/work/ResilienceAI/_portfolio/): invoices, contracts, ToR budgets,
the outreach and sales sheets, the CS review deck's renewal pages, any screenshot area showing plans or prices.
"""
import argparse, glob, json, os, subprocess, sys
from pathlib import Path
from PIL import Image, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "projects" / "resilience-ai"
AR = Path("D:/work/ResilienceAI")
FIELD = AR / "UNRCO/OneDrive_2026-08-19/Bahraich field visit_documentation"
MEDIA = AR / "media"
SHP = Path("D:/Work/Academic-CEPT/Sem_07_ Every-Any-All-Some/00_Every_Any_All_Some/Exercise 1/india-latest-free.shp")

# key -> original file stem (UTC clock in the iOS name; IST = +5:30)
PHOTOS = {
    "bhawan": "20260818_050512914", "ground": "20260818_050509070",
    "maize": "20260818_055232233", "path": "20260818_055236464", "walk": "20260818_055239078",
    "huts": "20260818_055807798", "hut": "20260818_055812536", "fieldhouses": "20260818_055818395",
    "lane": "20260818_055822829", "lane-men": "20260818_055830854",
    "waterlogged": "20260818_060036198", "river": "20260818_060818051", "river-flat": "20260818_060821663",
    "boat": "20260818_060823383", "paddy-path": "20260818_062110347", "fallen": "20260818_062447145",
    "walls": "20260818_062604813", "walls-2": "20260818_062608524", "solar": "20260818_062622042",
    "edge": "20260818_062644357", "doorstep": "20260818_062806039", "doorstep-2": "20260818_062808781",
    "pavilion": "20260818_081610917", "bank": "20260818_083146441", "bank-2": "20260818_083149913",
    "stones": "20260818_083408055", "bank-tree": "20260818_083652050", "group": "20260818_083924000",
    "cattle": "20260818_084042589", "tablet": "20260818_095305277", "tablet-2": "20260818_095307881",
    "tablet-3": "20260818_095309750", "tablet-chairs": "20260818_095538254", "tablet-hands": "20260818_095547882",
    "paddy": "20260818_105129868", "paddy-2": "20260818_105131287", "paddy-sun": "20260818_105558125",
    "paddy-water": "20260818_105602264",
}
# (file, crop box) — crops keep clear of the browser bar, the taskbar and every plan / upgrade control
SHOTS = {
    "day": ("Screenshot (985).png", (200, 40, 1505, 625)),          # Ghureharipur dashboard, 18 Aug 13:16
    "dashboard": ("Screenshot (998).png", (200, 40, 1505, 900)),    # Baghaiya dashboard, 21 Sep (Act4Impact cut)
    "ressolv": ("Screenshot (1000).png", (200, 40, 1910, 1010)),    # ResSolv Ghureharipur, structures by risk
    "rescore": ("Screenshot (997).png", (200, 40, 1910, 1010)),
}
# boxes painted out after cropping (crop pixels): the plan-tier name in the dashboard header, and the placeholder
# turnover / profit values in the ResScore form, so they cannot be read as anyone's figures. Fill = the pixel beside it.
PAINT = {
    "day": [(353, 20, 456, 72)],
    "dashboard": [(353, 20, 456, 72)],
    "rescore": [(318, 486, 512, 524), (703, 486, 1110, 524)],
}
# key -> (file stem, start s, length s, crop "w:h:x:y" or None, rotate)
CLIPS = {
    "river": ("20260818_060529000_iOS.MOV", 3, 12, None),
    "tablet": ("20260818_095549000_iOS.MOV", 0.5, 12, None),
}



SCRATCH = Path(os.environ.get("RA_SCRATCH", os.environ.get("TEMP", ".")))


import sys
sys.setrecursionlimit(10000)   # simplify() recurses once per kept vertex at worst

def simplify(pts, tol=1e-4):
    """Douglas-Peucker in degrees; 1e-4 (~10 m) is under half a pixel at the walk map's closest view."""
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1; L = (dx * dx + dy * dy) ** .5 or 1e-12
    i, dm = 0, -1
    for k in range(1, len(pts) - 1):
        d = abs(dy * (pts[k][0] - x1) - dx * (pts[k][1] - y1)) / L
        if d > dm: i, dm = k, d
    if dm <= tol: return [pts[0], pts[-1]]
    return simplify(pts[:i + 1], tol)[:-1] + simplify(pts[i:], tol)

def stamp_cut(im):
    """The GPS Map Camera stamp gives the house to the decimetre (lat/long, plus-code, PIN). Keep the village line and
    the time; paint the two lines between them, and the satellite thumbnail with its pin, out in the stamp's own dark grey. Fractions of the 4:3 frame."""
    from PIL import ImageDraw
    w, h = im.size
    box = (round(.325 * w), round(.828 * h), round(.89 * w), round(.902 * h))
    col = im.crop((box[0], box[1], box[0] + 6, box[3])).resize((1, 1), Image.BOX).getpixel((0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((box[0], box[1], round(.885 * w), box[3]), fill=col)
    d.rectangle((round(.115 * w), round(.733 * h), round(.302 * w), round(.98 * h)), fill=col)   # the satellite thumbnail and its pin
    return im

def save(im, path, edge, q=80):
    im = im.copy()
    im.thumbnail((edge, edge), Image.LANCZOS)
    im.save(path, "JPEG", quality=q, optimize=True, progressive=True)   # no exif= : nothing carried over
    return im.size


def photos():
    sizes = {}
    for k, stem in PHOTOS.items():
        src = next(iter(glob.glob(str(FIELD / (stem + "_iOS.*")))))
        im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        sizes[k] = save(im, OUT / f"ph-{k}.jpg", 1800, 80)
        save(im, OUT / f"ph-{k}-s.jpg", 900, 76)
    for i, f in enumerate(["Image.jpg", "Image (1).jpg", "Image (2).jpg"], 1):
        im = ImageOps.exif_transpose(Image.open(AR / "UNRCO" / f)).convert("RGB")
        sizes[f"dmg-{i}"] = save(stamp_cut(im), OUT / f"dmg-{i}.jpg", 1400, 80)
    json.dump(sizes, open(SCRATCH / "_sizes-photos.json", "w"), indent=0)   # build notes stay out of the public folder
    print("photos", len(sizes))


def shots():
    sizes = {}
    for k, (f, box) in SHOTS.items():
        im = Image.open(MEDIA / f).convert("RGB").crop(box)
        from PIL import ImageDraw
        for b in PAINT.get(k, []):
            ImageDraw.Draw(im).rectangle(b, fill=im.getpixel((min(b[2] + 4, im.width - 1), b[1] + 2)))
        sizes[k] = save(im, OUT / f"s-{k}.jpg", 1710, 84)
    json.dump(sizes, open(SCRATCH / "_sizes-shots.json", "w"), indent=0)
    print("shots", len(sizes))


def video():
    for k, (f, ss, t, crop) in CLIPS.items():
        src = FIELD / f
        vf = "scale='if(gt(iw,ih),1280,-2)':'if(gt(iw,ih),-2,1280)'" + (f",crop={crop}" if crop else "")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-i", str(src), "-t", str(t), "-an",
                        "-vf", vf + ",format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "27",
                        "-movflags", "+faststart", "-map_metadata", "-1", "-metadata:s:v", "rotate=",
                        str(OUT / f"v-{k}.mp4")], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / f"v-{k}.mp4"), "-frames:v", "1",
                        "-q:v", "4", str(OUT / f"v-{k}.jpg")], check=True)
    print("clips", len(CLIPS))


def walkmap():
    import shapefile
    B = (81.33, 27.33, 81.52, 27.47)   # the walk and the river around it
    W = (81.15, 27.15, 81.80, 27.70)   # the district view
    out = {"bbox": B, "wide": W, "river": [], "streams": [], "roads": [], "places": [], "photos": []}

    def inb(bb, box): return not (bb[2] < box[0] or bb[0] > box[2] or bb[3] < box[1] or bb[1] > box[3])
    def r4(pts): return simplify([[round(x, 4), round(y, 4)] for x, y in pts])
    r = shapefile.Reader(str(SHP / "gis_osm_water_a_free_1"), encoding="utf-8")
    for i in range(len(r)):
        sh = r.shape(i)
        if not inb(sh.bbox, W) or r.record(i)["fclass"] != "river": continue
        parts = list(sh.parts) + [len(sh.points)]
        for a, b in zip(parts, parts[1:]): out["river"].append(r4(sh.points[a:b]))
    r = shapefile.Reader(str(SHP / "gis_osm_waterways_free_1"), encoding="utf-8")
    for i in range(len(r)):
        sh = r.shape(i)
        if not inb(sh.bbox, W): continue
        rec = r.record(i)
        if rec["fclass"] not in ("river", "stream", "canal"): continue
        out["streams"].append({"c": rec["fclass"], "n": rec["name"], "p": r4(sh.points[::2] + [sh.points[-1]])})
    r = shapefile.Reader(str(SHP / "gis_osm_roads_free_1"), encoding="utf-8")
    for i in range(len(r)):
        sh = r.shape(i)
        if not inb(sh.bbox, W): continue
        rec = r.record(i)
        if rec["fclass"] not in ("trunk", "primary", "secondary"): continue
        out["roads"].append({"c": rec["fclass"], "p": r4(sh.points)})
    out["places"] = [  # OSM places extract + Nominatim (Baundi); Bhadwani / Sangawa near their GPS stamps of 22 Aug, coarsened to ~1 km so no house can be found from them
        {"n": "Bahraich", "p": [81.5954, 27.5752], "k": "town"}, {"n": "Mahsi", "p": [81.3856, 27.6402], "k": "village"},
        {"n": "Kaisarganj", "p": [81.5399, 27.1637], "k": "village"}, {"n": "Baundi", "p": [81.4098, 27.4547], "k": "village"},
        {"n": "Bhadwani", "p": [81.44, 27.38], "k": "stamp"}, {"n": "Sangawa", "p": [81.45, 27.37], "k": "stamp"},
    ]
    gps = json.load(open(Path(os.environ.get("RA_GPS", "")) if os.environ.get("RA_GPS") else OUT / "_gps.json"))
    inv = {v: k for k, v in PHOTOS.items()}
    for stem, lat, lon in gps:
        if stem in inv: out["photos"].append({"k": inv[stem], "t": stem[9:13], "p": [round(lon, 3), round(lat, 3)]})
    json.dump(out, open(OUT / "map-walk.json", "w"), separators=(",", ":"))
    print("map", {k: len(v) for k, v in out.items() if isinstance(v, list)})


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    for f in ("photos", "shots", "video", "map"): ap.add_argument("--" + f, action="store_true")
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    every = not any(vars(a).values())
    if every or a.photos: photos()
    if every or a.shots: shots()
    if every or a.video: video()
    if every or a.map: walkmap()
