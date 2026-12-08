"""Design review step 6: the share image, a 1200x630 crop of the concept map.

    python scripts/review/make-og.py http://127.0.0.1:8080

Draws the homepage at 1440 in the light theme, hides the city texture, pins and dock, takes the wide
concept map and sets it on the page paper at 1200x630: src/assets/og-concept-map.png.
"""
import io
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parents[2] / "src" / "assets" / "og-concept-map.png"
PAPER = (250, 250, 248)


def main(base):
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=2)
        pg.goto(f"{base}/?theme=light", wait_until="networkidle")
        pg.add_style_tag(content="canvas,.pins,.dock,.head,.eco__callouts{display:none!important}")
        pg.wait_for_timeout(1500)
        # the drawing's words run a little past its box (overflow visible): take a wider region
        r = pg.query_selector(".eco__svg--wide").bounding_box()
        y0 = pg.evaluate("scrollY")
        shot = pg.screenshot(clip={"x": r["x"] - 90, "y": r["y"] + y0 - 20, "width": r["width"] + 180, "height": r["height"] + 40}, full_page=True)
        b.close()
    im = Image.open(io.BytesIO(shot)).convert("RGB")
    W, H, pad = 1200, 630, 40
    im.thumbnail((W - 2 * pad, H - 2 * pad), Image.LANCZOS)
    out = Image.new("RGB", (W, H), PAPER)
    out.paste(im, ((W - im.width) // 2, (H - im.height) // 2))
    out.save(OUT, optimize=True)
    print("wrote", OUT, out.size)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080")
