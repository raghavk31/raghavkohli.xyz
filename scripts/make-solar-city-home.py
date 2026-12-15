"""Solar City's homepage picture (15 Dec 2026): one 3:2 picture, the shape of Feedback City's, made of the
same three pieces the card showed side by side before.

    python scripts/make-solar-city-home.py      then      python scripts/make-home-images.py

Top: the synthetic network drawing (home-network.jpg), its legend cut. Under it: the detection crop
(detect-1.jpg) and the network beside a wrong record of it (home-records.jpg), its footer cut. Nothing is
drawn: the three are cropped, scaled and placed on the drawings' paper. Writes
src/assets/projects/solar-city/home-card.jpg (1800 x 1200).
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "src" / "assets" / "projects" / "solar-city"
W, H = 1800, 1200
PAPER = (250, 250, 248)          # the drawings' own background


def fit(im, box, h=None, w=None):
    im = im.crop(box)
    if h:
        return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def main():
    net = Image.open(D / "home-network.jpg").convert("RGB")       # 1800 x 1200; schematic y 98-889
    rec = Image.open(D / "home-records.jpg").convert("RGB")       # 1800 x 1200; drawing y 260-865
    det = Image.open(D / "detect-1.jpg").convert("RGB")           # 400 x 400

    out = Image.new("RGB", (W, H), PAPER)
    tb, rb, gap, m = (60, 70, 1760, 900), (30, 170, 1700, 880), 50, 40
    kt = (tb[3] - tb[1]) / (tb[2] - tb[0])                        # the network's height over width
    kr = (rb[2] - rb[0]) / (rb[3] - rb[1])                        # the record's width over height
    # one width for both rows, filling the height: wr*kt + gap + hb = H - 2m, with hb*(1 + kr) + gap = wr
    wr = round((H - 2 * m - gap + gap / (1 + kr)) / (kt + 1 / (1 + kr)))
    hb = round((wr - gap) / (1 + kr))
    x0 = (W - wr) // 2
    top = fit(net, tb, w=wr)                                      # the network, legend cut
    out.paste(top, (x0, m))
    y = m + top.height + gap
    ph = det.resize((hb, hb), Image.LANCZOS)                      # the detection crop
    out.paste(ph, (x0, y))
    r = fit(rec, rb, h=hb)                                        # the record beside the network, footer cut
    out.paste(r, (x0 + hb + gap, y))
    out.save(D / "home-card.jpg", quality=86, optimize=True, progressive=True)
    print("home-card.jpg", out.size, "top", top.size, "photo", ph.size, "record", r.size)


if __name__ == "__main__":
    main()
