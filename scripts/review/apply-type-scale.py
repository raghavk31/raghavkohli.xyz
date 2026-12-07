"""One-off (design review step 1): replace every ad hoc font size in the site's stylesheets with a step of
the type scale defined in main.css :root. Kept for the record; running it again is a no-op.

  < 12px          -> var(--fs-cap)   12px   mono captions and labels, the floor anywhere
  12 .. 14.9px    -> var(--fs-sm)    14px   secondary text, nav, data
  15 .. 17.9px    -> var(--fs-body)  16px   body
  18 .. 26px      -> var(--fs-lead)  20px   titles, section heads, lead text
  27 .. 42px      -> var(--fs-h1)    36px
  > 42px          -> var(--fs-display) 46px
Rules that style SVG text (sized in viewBox units) are left alone; main.css handles those by hand.
"""
import re
import sys

SVG = re.compile(r"fill:|stroke|(^|[\s,>])text\b(?!-)|eco__|kmap__n|graph__label|graph__corner|graph__word|psp-chain|psp-kg")
MANUAL = {
    # clamps and rems, mapped by role
    "clamp(26.25px,3.6vw,42px)": "var(--fs-h1)",           # the name on the homepage
    "clamp(21px,3.4vw,40.25px)": "var(--fs-h1)",           # the about quote
    "clamp(22.75px,3.2vw,35px)": "var(--fs-h1)",           # the contact email
    "clamp(28px,4.6vw,52.5px)": "var(--fs-display)",       # a project's question (detail h1)
    "clamp(29.75px,4.8vw,57.75px)": "var(--fs-display)",   # a story's title
    "clamp(29.75px,4vw,49px)": "var(--fs-display)",
    "clamp(28px,5vw,59.5px)": "var(--fs-display)",         # the overlay's question
    "clamp(4.5rem,13vw,10rem)": "var(--fs-display)",
    "clamp(1.9rem,3.6vw,2.8rem)": "var(--fs-h1)",          # stat numbers
    "clamp(1.5rem,2.2vw,1.85rem)": "var(--fs-lead)",       # chapter titles
    "clamp(1.45rem,2.5vw,2.05rem)": "var(--fs-lead)",
    "clamp(1.2rem,1.7vw,1.4rem)": "var(--fs-lead)",
    "clamp(16.62px,1.8vw,20.12px)": "var(--fs-lead)",      # a beat's line
    "clamp(16.62px,1.5vw,19.25px)": "var(--fs-lead)",
    "clamp(15.75px,1.5vw,19.25px)": "var(--fs-lead)",      # a story's question
    "clamp(15.75px,1.5vw,17.5px)": "var(--fs-lead)",       # a project's deck
    "clamp(14.88px,1.7vw,18.38px)": "var(--fs-lead)",      # the overlay's lead
    "clamp(14.88px,1.5vw,17.5px)": "var(--fs-body)",       # the homepage statement
    "clamp(14.88px,1.3vw,17.5px)": "var(--fs-lead)",       # a story's subtitle
    "clamp(13.12px,1.5vw,15.75px)": "var(--fs-body)",
    "clamp(12.25px,8.5cqi,var(--cq,21px))": "var(--fs-body)",  # a card's question
    "clamp(11.38px,7cqi,14.88px)": "var(--fs-sm)",
    "1.0625rem": "var(--fs-body)",
    "1.2rem": "var(--fs-lead)",
    "1.15rem": "var(--fs-body)",
    "1.45rem": "var(--fs-lead)",
    ".8em": "var(--fs-cap)",
    ".9em": "var(--fs-sm)",
    ".86em": "var(--fs-cap)",
}


def step(px):
    if px < 12: return "var(--fs-cap)"
    if px < 15: return "var(--fs-sm)"
    if px < 18: return "var(--fs-body)"
    if px <= 26: return "var(--fs-lead)"
    if px <= 42: return "var(--fs-h1)"
    return "var(--fs-display)"


def size(v):
    v = v.strip()
    if v.startswith("var(") or v in ("inherit", "87.5%", "100%") or "--zoom" in v:
        return None
    if v in MANUAL:
        return MANUAL[v]
    m = re.fullmatch(r"(\d*\.?\d+)px", v)
    if m:
        return step(float(m.group(1)))
    return None


def fix_body(body):
    def fs(m):
        new = size(m.group(2).replace(" !important", ""))
        if not new: return m.group(0)
        return m.group(1) + new + (" !important" if "!important" in m.group(2) else "")
    body = re.sub(r"(font-size:\s*)([^;}]+)", fs, body)

    def short(m):   # font: [style] weight size[/lh] family
        pre, sz, rest = m.group(1), m.group(2), m.group(3)
        new = size(sz)
        return pre + (new or sz) + rest
    body = re.sub(r"(font:\s*(?:normal\s+|italic\s+)?\d{3}\s+)(\d*\.?\d+px)(/[^\s;]+)?", lambda m: short(type("M", (), {"group": lambda s, i: [m.group(0), m.group(1), m.group(2), m.group(3) or ""][i]})()), body)
    return body


def run(path):
    css = open(path, encoding="utf-8").read()

    def rule(m):
        sel, body = m.group(1), m.group(2)
        clean = re.sub(r"/\*[\s\S]*?\*/", "", sel)
        if SVG.search(clean) or SVG.search(re.sub(r"/\*[\s\S]*?\*/", "", body)):
            return m.group(0)
        return sel + "{" + fix_body(body) + "}"
    out = re.sub(r"([^{}]*)\{([^{}]*)\}", rule, css)
    open(path, "w", encoding="utf-8").write(out)


if __name__ == "__main__":
    for p in sys.argv[1:]:
        run(p)
        print("scaled", p)
