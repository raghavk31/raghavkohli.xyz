"""Every computed font size and text colour, with its contrast ratio, on the homepage, one project page and
the thoughts page, in the light and dark themes (design review, step 1).

    python scripts/review/type-audit.py http://127.0.0.1:8080 [report.md]

A text element is anything with its own visible, non-empty text node (HTML or SVG). Its colour is `color`
(HTML) or `fill` (SVG); its ground is the first opaque-enough background up the tree, with translucent
grounds blended down onto the page paper. Hidden elements (display none, visibility hidden, zero size,
opacity 0 up the tree, aria-hidden decorative layers) are skipped. Reports: the size histogram, every
colour pair below 4.5:1 with an example, and the count of text under 12px.
"""
import json
import sys
from collections import Counter, defaultdict

from playwright.sync_api import sync_playwright

PAGES = {"home": "/", "solar-city": "/work/solar-city/", "thoughts": "/thoughts/"}

JS = r"""
() => {
  const parse = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const over = (top, under) => { const a = top[3]; return [0,1,2].map(i => top[i] * a + under[i] * (1 - a)).concat(1); };
  const page = parse(getComputedStyle(document.body).backgroundColor) || [250,250,248,1];
  const ground = (el) => {
    const stack = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const b = parse(getComputedStyle(e).backgroundColor);
      if (b && b[3] > 0) { stack.push(b); if (b[3] >= 0.999) break; }
    }
    let g = page.slice(0, 3).concat(1);
    for (let i = stack.length - 1; i >= 0; i--) g = over(stack[i], g);
    return g;
  };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = (c) => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const seen = (el) => {
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
      if (e.hidden) return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const out = [];
  const all = document.querySelectorAll('body *');
  for (const el of all) {
    if (['SCRIPT','STYLE','NOSCRIPT','TEMPLATE'].includes(el.tagName)) continue;
    let own = '';
    for (const n of el.childNodes) if (n.nodeType === 3) own += n.textContent;
    own = own.trim();
    if (!own) continue;
    if (!seen(el)) continue;
    const s = getComputedStyle(el);
    const svg = el instanceof SVGElement;
    let col = parse(svg ? s.fill : s.color);
    if (!col) continue;
    const g = ground(el);
    if (col[3] < 1) col = over(col, g);
    // an element's own opacity (and its ancestors') fades the text toward the ground
    let op = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) op *= +getComputedStyle(e).opacity;
    if (op < 1) col = over(col.slice(0, 3).concat(op), g);
    out.push({ tag: el.tagName.toLowerCase(), cls: (el.getAttribute('class') || '').split(' ')[0], text: own.slice(0, 40),
      // SVG text is sized in viewBox units: report what reaches the screen
      size: Math.round(parseFloat(s.fontSize) * (svg && el.getScreenCTM() ? el.getScreenCTM().a : 1) * 100) / 100, fam: s.fontFamily.split(',')[0].replace(/['"]/g, ''),
      color: hex(col), bg: hex(g), ratio: Math.round(ratio(col, g) * 100) / 100 });
  }
  return out;
}
"""


def run(base, out=None):
    lines = []
    say = lambda s="": lines.append(s)
    summary = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for theme in ["light", "dark"]:
            for name, path in PAGES.items():
                ctx = b.new_context(viewport={"width": 1440, "height": 900})
                pg = ctx.new_page()
                pg.emulate_media(reduced_motion="reduce")   # every reveal already in, so nothing is caught mid-fade
                pg.goto(f"{base}{path}?theme={theme}", wait_until="networkidle")
                pg.wait_for_timeout(600)
                # scroll to the foot and back so lazy content and scroll reveals have all fired
                pg.evaluate("""async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
                  window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); }""")
                pg.wait_for_timeout(1500)
                rows = pg.evaluate(JS)
                ctx.close()
                sizes = Counter(r["size"] for r in rows)
                small = [r for r in rows if r["size"] < 12]
                low = [r for r in rows if r["ratio"] < 4.5]
                pairs = defaultdict(list)
                for r in rows:
                    pairs[(r["color"], r["bg"], r["ratio"])].append(r)
                say(f"## {name} · {theme}")
                say()
                say(f"{len(rows)} text elements · {len(sizes)} distinct sizes · {len(small)} under 12px · {len(low)} under 4.5:1")
                say()
                say("| size px | count |")
                say("|---|---|")
                for s, c in sorted(sizes.items()):
                    say(f"| {s} | {c} |")
                say()
                say("| colour | ground | ratio | count | example |")
                say("|---|---|---|---|---|")
                for (c, g, rt), rs in sorted(pairs.items(), key=lambda kv: kv[0][2]):
                    ex = rs[0]
                    say(f"| {c} | {g} | {rt} | {len(rs)} | {ex['tag']}.{ex['cls']} \"{ex['text']}\" |")
                say()
                if low:
                    say("Below 4.5:1:")
                    for r in low[:40]:
                        say(f"- {r['ratio']} {r['color']} on {r['bg']} · {r['size']}px · {r['tag']}.{r['cls']} \"{r['text']}\"")
                    say()
                if small:
                    say("Under 12px:")
                    for r in small[:40]:
                        say(f"- {r['size']}px · {r['tag']}.{r['cls']} \"{r['text']}\"")
                    say()
                summary[f"{name}/{theme}"] = {"elements": len(rows), "sizes": len(sizes), "under12": len(small), "under4.5": len(low)}
        b.close()
    say("## summary")
    say()
    say("| page / theme | text elements | distinct sizes | under 12px | under 4.5:1 |")
    say("|---|---|---|---|---|")
    for k, v in summary.items():
        say(f"| {k} | {v['elements']} | {v['sizes']} | {v['under12']} | {v['under4.5']} |")
    text = "\n".join(lines)
    if out:
        open(out, "w", encoding="utf-8").write(text)
    print("\n".join(lines[-(len(summary) + 3):]))
    return summary


if __name__ == "__main__":
    run(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
