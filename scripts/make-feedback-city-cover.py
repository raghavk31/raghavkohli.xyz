"""
make-feedback-city-cover.py: the Feedback City card cover (2026-12-14), drawn from the audited register,
not photographed: the H4 figure of the page (fig.06), the value of one first check without (open) and with
(filled) the option to over-request, in the 14 synthetic conditions of FC003a-2. Synthetic, C-FC003a2-05.

    python scripts/make-feedback-city-cover.py [path-to-feedback-city-cycle-02]

Reads audit/cycle-08/claims_register.json (read only). Writes 00.jpg (thumb), c1-f.jpg (frame, 1200x800)
and c1.jpg (400 square chip) under src/assets/projects/feedback-city/, in make-research-covers.py's naming
and palette. Deterministic.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("D:/work/feedback-city/feedback-city-cycle-02")
REG = SRC / "audit" / "cycle-08" / "claims_register.json"
PAPER, INK, LINE, ACCENT, FAINT = "#FAFAF8", "#1C1B18", "#C2C0B7", "#2E3A57", "#757467"
W, H = 1200, 800


def font(size):
    for f in (ROOT / "scripts/_fonts/GeistMono.ttf", Path("C:/Windows/Fonts/consola.ttf")):
        if f.exists():
            return ImageFont.truetype(str(f), size)
    return ImageFont.load_default()


def main():
    reg = json.loads(REG.read_text(encoding="utf-8"))
    rows = [c for c in reg["claims"] if c["id"] == "C-FC003a2-05"][0]["numbers"]["h4_by_condition"]
    assert len(rows) == 14
    S = 2  # draw at twice the size, then downsample, for clean circles
    img = Image.new("RGB", (W * S, H * S), PAPER)
    d = ImageDraw.Draw(img)
    x0, x1, vmax = 150 * S, 1080 * S, 7.0
    X = lambda v: x0 + (x1 - x0) * v / vmax
    top, rh = 120 * S, 40 * S
    for v in range(0, 8):
        d.line([(X(v), top - 30 * S), (X(v), top + rh * 13 + 30 * S)], fill=LINE, width=S)
    r = 9 * S
    for i, row in enumerate(rows):
        y = top + i * rh
        a, z = row["voi_no_redundancy"], row["voi_redundancy"]
        d.line([(X(z), y), (X(a), y)], fill=FAINT, width=2 * S)
        d.ellipse([X(a) - r, y - r, X(a) + r, y + r], fill=PAPER, outline=INK, width=3 * S)
        d.ellipse([X(z) - r, y - r, X(z) + r, y + r], fill=ACCENT)
    img = img.resize((W, H), Image.LANCZOS)
    d = ImageDraw.Draw(img)
    d.text((60, 740), "the value of one check · 14 synthetic conditions", font=font(18), fill=FAINT)
    out = ROOT / "src" / "assets" / "projects" / "feedback-city"
    img.save(out / "00.jpg", quality=88)
    img.save(out / "c1-f.jpg", quality=88)
    s = min(img.size)
    x = (img.size[0] - s) // 2
    img.crop((x, 0, x + s, s)).resize((400, 400), Image.LANCZOS).save(out / "c1.jpg", quality=88)
    print("wrote", out)


if __name__ == "__main__":
    main()
