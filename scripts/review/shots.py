"""Screenshots for the design review: four pages x two widths x two themes, full page.

    python scripts/review/shots.py http://127.0.0.1:8091 review-screenshots/before

Scrolls each page to the foot first so lazy images and scroll reveals have fired, then back to the top.
Needs Python Playwright with its Chromium (pip install playwright; playwright install chromium).
"""
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

PAGES = {
    "home": "/",
    "solar-city": "/work/solar-city/",
    "water-urbanism": "/work/water-urbanism/",
    "thoughts": "/thoughts/",
}
WIDTHS = {1440: 900, 375: 812}
THEMES = ["light", "dark"]


def settle(page):
    h = page.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < h:
        page.evaluate(f"window.scrollTo(0, {y})")
        time.sleep(0.4)   # the reveal shows a figure 300ms after scrolling stops
        y += 600
        h = page.evaluate("document.documentElement.scrollHeight")
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(1.2)


def main(base, out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in WIDTHS.items():
            for theme in THEMES:
                ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
                page = ctx.new_page()
                for name, path in PAGES.items():
                    page.goto(f"{base}{path}?theme={theme}", wait_until="networkidle")
                    time.sleep(0.8)
                    # the first screen as a visitor sees it, before any scrolling
                    page.screenshot(path=str(out / f"{name}-{w}-{theme}-first.png"))
                    settle(page)
                    page.screenshot(path=str(out / f"{name}-{w}-{theme}.png"), full_page=True)
                    print("shot", name, w, theme)
                ctx.close()
        b.close()


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
