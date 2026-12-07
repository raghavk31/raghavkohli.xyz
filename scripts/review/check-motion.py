"""Design review step 0 checks, at 1440 / 768 / 375 in light and dark:
- the first screen has its words at full opacity 100ms after load (no reveal holds text back)
- no figure on the first screen is waiting to reveal
- no note sits inside a link, and every card link's accessible name is its title
- no pin overlaps the masthead (name, statement, category counts, diagram)
- no JavaScript errors, and main.js has run

    python scripts/review/check-motion.py http://127.0.0.1:8080 [shots-dir]
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

PAGES = ["/work/feedback-city/", "/", "/work/solar-city/", "/work/water-urbanism/", "/work/koliwadas/", "/thoughts/"]
WIDTHS = [1440, 768, 375]

FIRST = r"""
() => {
  const vh = innerHeight, bad = [];
  const op = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o; };
  for (const el of document.querySelectorAll('h1, h2, p, .detail__qlabel, .story__facts, .detail__index')) {
    const r = el.getBoundingClientRect();
    if (!r.width || r.top > vh || r.bottom < 0) continue;
    if (el.closest('.card__overlay, .pv, .eco__callouts, [hidden], .story__beats .beat:not(.on)')) continue;
    if (getComputedStyle(el).visibility === 'hidden') continue;
    if (op(el) < 0.99) bad.push(el.tagName + '.' + (el.className || '') + ' ' + op(el).toFixed(2) + ' "' + el.textContent.trim().slice(0, 30) + '"');
  }
  for (const el of document.querySelectorAll('.rv-wait')) {
    const r = el.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) bad.push('waiting on screen: ' + el.className);
  }
  return bad;
}
"""
NOTES = r"""
() => {
  const bad = [];
  document.querySelectorAll('a .card__note, a .note__lbl, a .mnote, a .pin').forEach(n => bad.push('note inside link: ' + n.className));
  document.querySelectorAll('a.card__click, a.index__link').forEach(a => {
    const t = a.closest('.card, .index__row'); const h = t && t.querySelector('.name, .index__title');
    if (a.getAttribute('aria-label')) bad.push('aria-label on card link ' + a.href);
    if (h) {
      // the name a screen reader gets: text not under aria-hidden, plus alt text
      const walk = (n) => { if (n.nodeType === 3) return n.textContent; if (n.nodeType !== 1) return '';
        if (n.getAttribute('aria-hidden') === 'true') return ''; if (n.tagName === 'IMG') return n.alt || '';
        return Array.from(n.childNodes).map(walk).join(' '); };
      // aria-labelledby wins over the content, as it does in the browser's accessible-name computation
      const lb = a.getAttribute('aria-labelledby');
      const name = (lb ? lb.split(/\s+/).map(id => { const e = document.getElementById(id); return e ? e.textContent : ''; }).join(' ') : walk(a)).replace(/\s+/g, ' ').trim();
      if (name !== h.textContent.trim()) bad.push('link name "' + name.slice(0, 60) + '" is not the title "' + h.textContent.trim() + '"');
    }
  });
  const head = document.querySelector('.work__head');
  if (head) {
    const hr = head.getBoundingClientRect();
    document.querySelectorAll('.pins .pin').forEach(p => { const r = p.getBoundingClientRect();
      if (r.width && r.left < hr.right && r.right > hr.left && r.top < hr.bottom && r.bottom > hr.top) bad.push('pin over masthead: ' + p.textContent.slice(0, 30)); });
  }
  return bad;
}
"""


def main(base, shots=None):
    fails = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w in WIDTHS:
            for theme in ["light", "dark"]:
                ctx = b.new_context(viewport={"width": w, "height": 900 if w > 400 else 812})
                pg = ctx.new_page()
                errors = []
                pg.on("pageerror", lambda e: errors.append("js error: " + str(e)[:120]))
                for path in PAGES:
                    errors.clear()
                    pg.goto(f"{base}{path}?theme={theme}", wait_until="domcontentloaded")
                    pg.wait_for_timeout(100)
                    bad = pg.evaluate(FIRST)
                    pg.wait_for_load_state("networkidle")
                    pg.wait_for_timeout(500)
                    bad += pg.evaluate(NOTES)
                    # main.js must have run: the cv toggle is wired, so its panel is inert while closed
                    if path == "/" and not pg.evaluate("() => !!document.getElementById('about-cv') && document.getElementById('about-cv').inert"):
                        bad.append("main.js did not run")
                    bad += errors
                    if shots:
                        Path(shots).mkdir(parents=True, exist_ok=True)
                        name = path.strip("/").replace("/", "-") or "home"
                        pg.screenshot(path=f"{shots}/{name}-{w}-{theme}.png")
                    tag = f"{w} {theme} {path}"
                    if bad:
                        fails += len(bad)
                        print("FAIL", tag)
                        for x in bad[:12]:
                            print("   ", x)
                    else:
                        print("ok  ", tag)
                ctx.close()
        b.close()
    print("failures:", fails)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
