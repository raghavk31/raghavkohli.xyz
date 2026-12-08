"""Design review step 2: margin notes never cover the work.

At 1440 / 1024 / 768 / 375, light and dark, on the homepage (with every note loaded), compares the bounding
box of every visible note against every image, every caption, the category counts and every other note, and
fails on any overlap. Also checks that each note's words are exactly his (the card note from notes.js, the
pin's body from the API) and that no note sits inside a link.

    python scripts/review/check-notes.py http://127.0.0.1:8080 [pins.json] [shots-dir]
"""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

WIDTHS = [1440, 1024, 768, 375]

JS = r"""
() => {
  const vis = (el) => { if (!el.getClientRects().length) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } return true; };
  const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY }; };
  const hit = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
  const notes = [...document.querySelectorAll('.mnote')].filter(vis);
  const others = [];
  const add = (sel, kind) => document.querySelectorAll(sel).forEach(el => { if (vis(el) && !el.closest('.mnote, .pv, .set__tray:not(.on)')) others.push([kind, el]); });
  add('.work img, .card__frame, .index__thumb', 'image');
  add('.work figcaption, .card__overlay, .index__text, .feature__cap', 'caption');
  add('.work__index > div, .work__index button', 'count');
  add('.eco__svg', 'diagram');
  const bad = [];
  const nb = notes.map(box);
  notes.forEach((n, i) => {
    if (n.closest('a')) bad.push('note inside a link: ' + n.textContent.slice(0, 40));
    others.forEach(([k, o]) => { if (hit(nb[i], box(o))) bad.push('note over ' + k + ': "' + n.textContent.trim().slice(0, 36) + '" / ' + (o.className && o.className.baseVal !== undefined ? o.className.baseVal : o.className || o.tagName)); });
    for (let j = i + 1; j < notes.length; j++) if (hit(nb[i], nb[j])) bad.push('note over note: "' + n.textContent.trim().slice(0, 30) + '" / "' + notes[j].textContent.trim().slice(0, 30) + '"');
  });
  const texts = notes.map(n => { const p = n.querySelector('p'); return { id: n.dataset.id || '', t: p ? p.textContent : '' }; });
  return { bad, count: notes.length, texts };
}
"""


def main(base, pins_file=None, shots=None):
    pins = {}
    if pins_file:
        pins = {p["id"]: p.get("body") or "" for p in json.load(open(pins_file, encoding="utf-8"))["pins"] if (p.get("kind") or "note") == "note"}
    fails = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w in WIDTHS:
            for theme in ["light", "dark"]:
                pg = b.new_page(viewport={"width": w, "height": 900})
                pg.goto(f"{base}/?theme={theme}", wait_until="networkidle")
                pg.wait_for_timeout(1500)
                r = pg.evaluate(JS)
                bad = r["bad"]
                sw = pg.evaluate("document.documentElement.scrollWidth")
                if sw > w + 1:
                    bad.append(f"page is {sw}px wide at a {w}px window")
                for t in r["texts"]:
                    if t["id"] and t["id"] in pins and t["t"] != pins[t["id"]]:
                        bad.append("note text changed: " + t["id"])
                if w >= 1200 and pins:
                    shown = {t["id"] for t in r["texts"] if t["id"]}
                    missing = [k for k in pins if k not in shown]
                    if missing:
                        bad.append(f"{len(missing)} pinned notes not shown: {missing[:4]}")
                if shots:
                    Path(shots).mkdir(parents=True, exist_ok=True)
                    pg.screenshot(path=f"{shots}/notes-{w}-{theme}.png", full_page=True)
                tag = f"{w} {theme}: {r['count']} notes"
                if bad:
                    fails += len(bad)
                    print("FAIL", tag)
                    for x in bad[:15]:
                        print("   ", x)
                else:
                    print("ok  ", tag)
                pg.close()
        b.close()
    print("failures:", fails)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    a = sys.argv[1:]
    main(a[0], a[1] if len(a) > 1 else None, a[2] if len(a) > 2 else None)
