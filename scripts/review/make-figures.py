"""Design review step 4: the figures for Solar City, Feedback City and Climate Code, from his own files only.

    python scripts/review/make-figures.py D:/Work/solar-city/solar-city D:/Work/feedback-city

Writes, under src/assets/projects/:
  solar-city/fig-census.svg     the 1,053 census cells of 40 m and the 63 PV installations
                                (data/census/grid.csv, data/labels/census_objects.csv, groups_splits.csv)
  solar-city/fig-f1.svg         held-out F1 of the open models against the site-trained classifier
                                (reports/level5/results.csv, reports/level5/seeds_summary.csv)
  solar-city/detect-1..6.jpg    zero-shot detections he checked by hand: three panels, three dark roofs
                                (data/verify/crops, labels in data/labels/verify_items_raghav_2026-11-27.csv)
  feedback-city/fig-peak.svg    the hottest day's grid draw, business as usual and full coordination,
                                against the contract demand (his sim/, run unchanged; same seed). On this
                                day coordination peaks at 107%; the month's worst under it is 109%.
  climate-code/grid-1..4.jpg    his four exported grid screenshots (climate-code/01..04.jpg), resized

The SVGs are inlined into the page (the `inline:` key of a plate), so they take the page's fonts and
colours, and switch with the theme. No number is drawn that is not in his files.
"""
import csv
import json
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src" / "assets" / "projects"

INK = "fill:var(--ink)"
MUTE = "fill:var(--mute)"
MONO = "font-family:var(--hand);font-size:13px"
SANS = "font-family:var(--sans);font-size:14px"


def rows(path):
    return list(csv.DictReader(open(path, encoding="utf-8-sig")))


def svg(w, h, body, label):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{label}" '
            f'class="figsvg" preserveAspectRatio="xMidYMid meet">{body}</svg>\n')


# ---------- Solar City ----------
def census(src):
    cells = rows(src / "data/census/grid.csv")
    objs = [o for o in rows(src / "data/labels/census_objects.csv") if o["object"] == "pv"]
    splits = {r["tile_id"]: r["parts"] for r in rows(src / "data/labels/groups_splits.csv")}
    groups = defaultdict(list)
    for o in objs:
        groups[o["group"] or o["object_id"]].append((float(o["easting"]), float(o["northing"])))
    pts = []
    for g, ms in groups.items():
        if g in splits:   # one roof, two installations: the marks split in his recorded order
            for part in splits[g].split(";"):
                a, b = (int(x) for x in part.split("-"))
                sub = ms[a - 1:b]
                pts.append((sum(p[0] for p in sub) / len(sub), sum(p[1] for p in sub) / len(sub)))
        else:
            pts.append((sum(p[0] for p in ms) / len(ms), sum(p[1] for p in ms) / len(ms)))
    x0 = min(float(c["core_minx"]) for c in cells); x1 = max(float(c["core_maxx"]) for c in cells)
    y0 = min(float(c["core_miny"]) for c in cells); y1 = max(float(c["core_maxy"]) for c in cells)
    W = 680; s = (W - 40) / (x1 - x0); H = round((y1 - y0) * s + 70)
    X = lambda e: 20 + (e - x0) * s
    Y = lambda n: 20 + (y1 - n) * s
    b = []
    # every cell as one path (a square each), so 1,053 cells stay a few kilobytes
    cw = f"{40 * s:.1f}"
    d = "".join(f'M{X(float(c["core_minx"])):.1f} {Y(float(c["core_maxy"])):.1f}h{cw}v{cw}h-{cw}z' for c in cells)
    b.append(f'<path d="{d}" style="fill:none;stroke:var(--line);stroke-width:1"/>')
    for e, n in pts:
        b.append(f'<circle cx="{X(e):.1f}" cy="{Y(n):.1f}" r="3" style="{INK}"/>')
    # a 200 m scale bar, bottom left
    sx, sy = 20, H - 18
    b.append(f'<rect x="{sx}" y="{sy}" width="{200 * s:.1f}" height="2" style="{INK}"/>')
    b.append(f'<text x="{sx}" y="{sy - 8}" style="{MONO};{MUTE}">200 m</text>')
    b.append(f'<circle cx="{sx + 200 * s + 30:.1f}" cy="{sy - 4}" r="3" style="{INK}"/>'
             f'<text x="{sx + 200 * s + 42:.1f}" y="{sy}" style="{MONO};{MUTE}">a PV installation ({len(pts)})</text>')
    assert len(cells) == 1053 and len(pts) == 63, (len(cells), len(pts))
    return svg(W, H, "".join(b), f"Census grid of {len(cells)} cells in Singh Nagar with {len(pts)} PV installations marked")


def f1(src):
    res = {r["model"]: r for r in rows(src / "reports/level5/results.csv") if r["fold"] == "combined"}
    seeds = {r["arm"]: r for r in rows(src / "reports/level5/seeds_summary.csv") if r["range"] == "old range"}
    shelf = [("NREL Panel-Segmentation, 0.57 m", "zero-shot NREL 0.57 m"),
             ("NREL Panel-Segmentation, 0.30 m", "zero-shot NREL 0.30 m"),
             ("Roofpedia, 0.30 m", "zero-shot Roofpedia raw 0.30 m"),
             ("Roofpedia after its clean-up, 0.30 m", "zero-shot Roofpedia clean-up 0.30 m")]
    trained = [("PV01 only", "PV01 only"), ("Vijayawada only", "Vijayawada only"), ("PV01, then Vijayawada", "PV01 then Vijayawada")]
    W, L, R, rowh = 680, 262, 48, 32
    bw = W - L - R
    b, y = [], 28
    for t in (0, .25, .5, .75, 1):
        x = L + t * bw
        b.append(f'<line x1="{x:.1f}" y1="14" x2="{x:.1f}" y2="{14 + rowh * 9 + 30}" style="stroke:var(--line);stroke-width:1"/>')
        b.append(f'<text x="{x:.1f}" y="{14 + rowh * 9 + 48}" text-anchor="middle" style="{MONO};{MUTE}">{t:g}</text>')
    b.append(f'<text x="{L + bw:.1f}" y="{14 + rowh * 9 + 66}" text-anchor="end" style="{MONO};{MUTE}">F1</text>')
    b.append(f'<text x="0" y="{y}" style="{MONO};{MUTE}">(off the shelf, one run each)</text>'); y += 12
    for name, key in shelf:
        v = float(res[key]["f1"])
        b.append(f'<text x="0" y="{y + 17}" style="{SANS};{INK}">{name}</text>')
        b.append(f'<rect x="{L}" y="{y + 5}" width="{v * bw:.1f}" height="16" style="{MUTE}"/>')
        b.append(f'<text x="{L + v * bw + 8:.1f}" y="{y + 18}" style="{MONO};{MUTE}">{v:.2f}</text>')
        y += rowh
    y += 18
    b.append(f'<text x="0" y="{y}" style="{MONO};{MUTE}">(trained on the site, five seeds)</text>'); y += 12
    for name, key in trained:
        s = seeds[key]; v, lo, hi = float(s["f1_mean"]), float(s["f1_min"]), float(s["f1_max"])
        b.append(f'<text x="0" y="{y + 17}" style="{SANS};{INK}">{name}</text>')
        b.append(f'<rect x="{L}" y="{y + 5}" width="{v * bw:.1f}" height="16" style="{INK}"/>')
        b.append(f'<line x1="{L + lo * bw:.1f}" y1="{y + 13}" x2="{L + hi * bw:.1f}" y2="{y + 13}" style="stroke:var(--ink);stroke-width:1.5"/>')
        for e in (lo, hi):
            b.append(f'<line x1="{L + e * bw:.1f}" y1="{y + 7}" x2="{L + e * bw:.1f}" y2="{y + 19}" style="stroke:var(--ink);stroke-width:1.5"/>')
        b.append(f'<text x="{L + hi * bw + 8:.1f}" y="{y + 18}" style="{MONO};{MUTE}">{v:.2f}</text>')
        y += rowh
    return svg(W, 14 + rowh * 9 + 76, "".join(b), "F1 of the open models and of the site-trained classifier")


def detections(src):
    picks = ["v_0165", "v_0209", "v_0213", "v_0002", "v_0005", "v_0006"]
    labels = {r["tile_id"]: r["label"] for r in rows(src / "data/labels/verify_items_raghav_2026-11-27.csv")}
    for i, t in enumerate(picks, 1):
        assert labels[t] == ("pv" if i <= 3 else "dark_surface"), (t, labels[t])
        im = ImageOps.exif_transpose(Image.open(src / f"data/verify/crops/{t}.png")).convert("RGB")
        im.resize((400, 400), Image.LANCZOS).save(OUT / f"solar-city/detect-{i}.jpg", quality=82, optimize=True, progressive=True)


# ---------- Feedback City ----------
def peak(fc):
    code = (
        "import sys,json; sys.path.insert(0,'.');"
        "import run, config as C; from society import build_day;"
        "days=[build_day(n) for n in range(C.DAYS_IN_MONTH)];"
        "res={k: run.simulate_month(k, days)[0] for k in ['business_as_usual','full_coordination']};"
        "h=max(range(len(days)), key=lambda i: res['business_as_usual'][i].net.max());"
        "print(json.dumps({'contract':C.CONTRACT_DEMAND_KW,'day':h+1,"
        "'bau':[float(x) for x in res['business_as_usual'][h].net],'fc':[float(x) for x in res['full_coordination'][h].net]}))"
    )
    d = json.loads(subprocess.run([sys.executable, "-c", code], cwd=fc / "sim", capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])
    C, bau, co = d["contract"], d["bau"], d["fc"]
    W, H, L, R, T, B = 680, 400, 52, 74, 56, 44
    top = 1800
    X = lambda i: L + i * (W - L - R) / (len(bau) - 1)
    Y = lambda v: T + (1 - v / top) * (H - T - B)
    b = []
    for v in range(0, top + 1, 250):
        b.append(f'<line x1="{L}" y1="{Y(v):.1f}" x2="{W - R}" y2="{Y(v):.1f}" style="stroke:var(--line);stroke-width:1"/>')
        b.append(f'<text x="{L - 10}" y="{Y(v) + 4:.1f}" text-anchor="end" style="{MONO};{MUTE}">{v:,}</text>')
    for hr in range(0, 25, 6):
        x = L + hr * 4 * (W - L - R) / (len(bau) - 1) if hr < 24 else W - R
        b.append(f'<text x="{x:.1f}" y="{H - B + 22}" text-anchor="middle" style="{MONO};{MUTE}">{hr:02d}:00</text>')
    b.append(f'<text x="{L - 10}" y="{T - 12}" text-anchor="end" style="{MONO};{MUTE}">kW</text>')
    path = lambda s: "M" + " L".join(f"{X(i):.1f},{Y(v):.1f}" for i, v in enumerate(s))
    b.append(f'<line x1="{L}" y1="{Y(C):.1f}" x2="{W - R}" y2="{Y(C):.1f}" style="stroke:var(--accent);stroke-width:1.5;stroke-dasharray:6 5"/>')
    b.append(f'<text x="{W - R + 8}" y="{Y(C) + 4:.1f}" style="{MONO};fill:var(--accent)">contract</text>')
    b.append(f'<path d="{path(bau)}" style="fill:none;stroke:var(--mute);stroke-width:1.5"/>')
    b.append(f'<path d="{path(co)}" style="fill:none;stroke:var(--ink);stroke-width:2.25"/>')
    # the key, over the plot: each line with its peak on this day
    for k, (s, lab, sty, w) in enumerate(((bau, "business as usual", "var(--mute)", 1.5), (co, "full coordination", "var(--ink)", 2.25))):
        i = max(range(len(s)), key=lambda j: s[j])
        b.append(f'<circle cx="{X(i):.1f}" cy="{Y(s[i]):.1f}" r="3.5" style="fill:{sty}"/>')
        ky = 14 + k * 20
        b.append(f'<line x1="{L}" y1="{ky - 4}" x2="{L + 24}" y2="{ky - 4}" style="stroke:{sty};stroke-width:{w}"/>')
        b.append(f'<text x="{L + 32}" y="{ky}" style="{MONO};fill:{sty}">{lab}, peak {round(100 * s[i] / C)}% of the contract</text>')
    # the page's 123% is this day's peak (the hottest day is where business as usual peaks); its 109% is the
    # month's worst peak under coordination, which falls on another day. Each line is labelled with its own
    # peak on this day, and the caption says so.
    assert round(100 * max(bau) / C) == 123, max(bau) / C
    return svg(W, H, "".join(b), "Grid draw over the hottest day, business as usual and full coordination, against the contract demand")


# ---------- Climate Code ----------
def cc_grid():
    for i in range(1, 5):
        im = ImageOps.exif_transpose(Image.open(OUT / f"climate-code/0{i}.jpg")).convert("RGB")
        im.thumbnail((720, 720), Image.LANCZOS)
        im.save(OUT / f"climate-code/grid-{i}.jpg", quality=80, optimize=True, progressive=True)
    return im.size


def main(solar, feedback):
    solar, feedback = Path(solar), Path(feedback)
    (OUT / "solar-city/fig-census.svg").write_text(census(solar), encoding="utf-8")
    (OUT / "solar-city/fig-f1.svg").write_text(f1(solar), encoding="utf-8")
    detections(solar)
    (OUT / "feedback-city/fig-peak.svg").write_text(peak(feedback), encoding="utf-8")
    print("climate code grid", cc_grid())
    print("figures written")


if __name__ == "__main__":
    main(*sys.argv[1:3])
