"""
make-research-covers.py: card covers for Solar City and Feedback City, drawn from their own published
numbers rather than photographed (2026-12-07). Stand-ins until Raghav picks images of his own.

    python scripts/make-research-covers.py [path-to-solar-city-public] [path-to-feedback-city]

Defaults: D:/Work/solar-city/solar-city-public and D:/Work/feedback-city.

  solar-city      the 1,053-cell census grid over Singh Nagar, 40 m cells, from the public
                  data/public_labels/census_cells.csv (cell level only, so no household is placed).
                  Ink = cells with rooftop PV, accent = solar water heaters, line = cells counted empty.
  feedback-city   the worst 15-minute peak of the simulated summer month, as a share of the society's
                  contract demand, for the four scenarios in outputs/summary.csv. Simulated, assumed data.

Writes 00.jpg (thumb), c1-f.jpg (frame, 1200x800) and c1.jpg (400 square chip) per slug, in
prep-covers.py's naming. Deterministic.
"""
import csv
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SOLAR = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("D:/Work/solar-city/solar-city-public")
FEEDBACK = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("D:/Work/feedback-city")

PAPER, INK, LINE, ACCENT, FAINT = "#FAFAF8", "#1C1B18", "#C2C0B7", "#2E3A57", "#757467"
W, H = 1200, 800


def font(size):
    for f in ("scripts/_fonts/GeistMono.ttf", "C:/Windows/Fonts/consola.ttf"):
        p = ROOT / f if not f.startswith("C:") else Path(f)
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def save(img, slug):
    out = ROOT / "src" / "assets" / "projects" / slug
    out.mkdir(parents=True, exist_ok=True)
    img.save(out / "00.jpg", quality=88)
    img.save(out / "c1-f.jpg", quality=88)
    s = min(img.size)
    x = (img.size[0] - s) // 2
    img.crop((x, 0, x + s, s)).resize((400, 400), Image.LANCZOS).save(out / "c1.jpg", quality=88)
    print("wrote", out)


def solar_city():
    rows = list(csv.DictReader(open(SOLAR / "data" / "public_labels" / "census_cells.csv", encoding="utf-8")))
    rs = [int(r["row"]) for r in rows]
    cs = [int(r["col"]) for r in rows]
    nr, nc = max(rs) - min(rs) + 1, max(cs) - min(cs) + 1
    pad = 70
    cell = min((W - 2 * pad) / nc, (H - 2 * pad - 40) / nr)
    ox = (W - cell * nc) / 2
    oy = (H - 40 - cell * nr) / 2
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for r in rows:
        x = ox + (int(r["col"]) - min(cs)) * cell
        y = oy + (int(r["row"]) - min(rs)) * cell
        box = (x + 1, y + 1, x + cell - 1, y + cell - 1)
        pv, wh = int(r["pv_installations"]), int(r["water_heaters"])
        if pv:
            d.rectangle(box, fill=INK)
        elif wh:
            d.rectangle(box, fill=ACCENT)
        else:
            d.rectangle(box, outline=LINE)
    pv_cells = sum(1 for r in rows if int(r["pv_installations"]))
    d.text((pad, H - 52), f"singh nagar, vijayawada · {len(rows):,} cells of 40 m · {pv_cells} with rooftop pv",
           font=font(17), fill=FAINT)
    save(img, "solar-city")


def feedback_city():
    rows = list(csv.reader(open(FEEDBACK / "outputs" / "summary.csv", encoding="utf-8")))
    names = [n.split(". ", 1)[-1].lower() for n in rows[0][1:]]
    peak = next(r for r in rows if r[0].startswith("Highest peak"))
    vals = [float(v) for v in peak[1:]]
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    # only the part of each peak above the contract line is drawn, hanging up from the line
    left, right, line_y, top = 110, W - 110, 560, 150
    over = [v - 100 for v in vals]
    scale = (line_y - top) / 25.0
    bw = (right - left) / len(vals)
    for i, (n, o) in enumerate(zip(names, over)):
        x0 = left + i * bw + bw * 0.22
        x1 = left + (i + 1) * bw - bw * 0.22
        d.rectangle((x0, line_y - o * scale, x1, line_y), fill=INK)
        d.text((x0, line_y - o * scale - 30), f"{vals[i]:.0f}%", font=font(18), fill=INK)
        d.text((x0, line_y + 18), n, font=font(15), fill=FAINT)
    d.line((left - 20, line_y, right + 20, line_y), fill=ACCENT, width=2)
    d.text((left - 20, line_y + 48), "the line is the society's contract demand; bars are how far the worst 15 minutes went over it",
           font=font(15), fill=ACCENT)
    d.text((left - 20, H - 58), "a simulated summer month, one society of 600 flats · assumed data",
           font=font(15), fill=FAINT)
    save(img, "feedback-city")


if __name__ == "__main__":
    solar_city()
    # feedback_city(): retired 2026-12-14; the Feedback City cover is drawn by make-feedback-city-cover.py
