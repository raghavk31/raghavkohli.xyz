"""
make-feedback-city-visuals.py: the drawings added to the Feedback City page in the visual enrichment
of 14 December 2026. Same conventions as make-feedback-city-figs.py: inline SVG in the page's own colours
(var(--ink), var(--ink-2), var(--mute), var(--line), var(--accent), var(--paper), var(--paper-2)) and type
(var(--hand)), so every drawing follows the light, dark and random themes. Deterministic.

    python scripts/make-feedback-city-visuals.py [path-to-feedback-city-cycle-02] [path-to-society-sim]

Defaults: D:/work/feedback-city/feedback-city-cycle-02 and D:/work/feedback-city (read only).
Run with the society simulation's .venv (numpy, pandas) so fig-society-month.svg can be recomputed.

    python scripts/make-feedback-city-visuals.py --cover OUT.svg

writes the society drawing without labels, which was rendered at 1200 x 800 in the light theme for the
card cover (00.jpg, c1-f.jpg, and c1.jpg as a 400 px square), replacing the H4 cover of
make-feedback-city-cover.py on 14 Dec 2026.

What each drawing rests on
  fig-society-axo.svg      the reference society of the October simulation (sim/config.py, docs/system-map.md):
                           8 towers, about 600 flats, one meter, rooftop solar, pumps and tanks, EV chargers,
                           DG sets, the community battery of scenario 4. An illustration, not a surveyed site.
  fig-society-month.svg    the simulation's own month (outputs/month.png data, recomputed by sim/run.py's
                           functions in memory; nothing in outputs/ is written). Assumed data.
  fig-observe-1..6.svg     an invented neighbourhood, seeded here. No Solar City data, imagery or geometry.
  fig-mechanism.svg (+ -v) environment D's public preset C01_base pilot 0 (demonstrator/data/D/, the same
                           bundle the public workbench serves): reports, hidden capabilities, the P3 and P2
                           plans and their exact evaluation. Pilot-range seed: an example, not evidence.
  fig-vr.svg (+ -v)        the same preset: P3 (verify, no redundancy), P2 (redundancy only), P5 (both).
  fig-evolution.svg        documented events from the experiment register, the claims register and
                           DO_NOT_CLAIM.md. Observation-world events are named as process only, without results.
  fig-frag-qd.svg, fig-frag-leak.svg   two notebook fragments: FC003a's Q = D flaw and the FC-OBS-001 leak.
  fig-programme-axo.svg    the programme map's edges (programme/PROGRAMME_MAP.md) drawn on one invented block.
  fig-testbed.svg          Solar City's LAB01 bench design (solar-city docs/sensing/LAB01_EXPERIMENT.md, 20a4d2b:
                           designed, nothing bought or built) and, above it, Feedback City layers that are only
                           proposed.
  fig-physical-1..4.svg    the proposed physical loop, as four states of one drawing.
"""
import json
import math
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_args = [a for a in sys.argv[1:] if not a.startswith("--")]
SRC = Path(_args[0]) if _args and "--cover" not in sys.argv else Path("D:/work/feedback-city/feedback-city-cycle-02")
SIM = Path(_args[1]) if len(_args) > 1 and "--cover" not in sys.argv else Path("D:/work/feedback-city")
OUT = ROOT / "src" / "assets" / "projects" / "feedback-city"
DBUNDLE = SRC / "demonstrator" / "data" / "D" / "C01_base__pilot0.json"

INK, INK2, MUTE, LINE, ACC, PAPER, PAPER2 = ("var(--ink)", "var(--ink-2)", "var(--mute)", "var(--line)",
                                             "var(--accent)", "var(--paper)", "var(--paper-2)")


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def txt(x, y, s, fill=MUTE, anchor="start", size=13, extra=""):
    return (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" '
            f'style="font-family:var(--hand);font-size:{size}px;fill:{fill}{extra}">{esc(s)}</text>')


def ln(x1, y1, x2, y2, stroke=LINE, w=1.0, dash=None, cap=None):
    d = f";stroke-dasharray:{dash}" if dash else ""
    c = f";stroke-linecap:{cap}" if cap else ""
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke:{stroke};stroke-width:{w}{d}{c}"/>'


def poly(pts, fill="none", stroke=INK, w=1.0, dash=None, op=None, close=True):
    d = f";stroke-dasharray:{dash}" if dash else ""
    o = f";fill-opacity:{op}" if op is not None else ""
    tag = "polygon" if close else "polyline"
    p = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return f'<{tag} points="{p}" style="fill:{fill};stroke:{stroke};stroke-width:{w}{d}{o};stroke-linejoin:round"/>'


def rect(x, y, w, h, fill="none", stroke=INK, sw=1.0, dash=None, op=None):
    d = f";stroke-dasharray:{dash}" if dash else ""
    o = f";fill-opacity:{op}" if op is not None else ""
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" style="fill:{fill};stroke:{stroke};stroke-width:{sw}{d}{o}"/>'


def circ(x, y, r, fill="none", stroke=INK, w=1.0, dash=None):
    d = f";stroke-dasharray:{dash}" if dash else ""
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" style="fill:{fill};stroke:{stroke};stroke-width:{w}{d}"/>'


def path(d, stroke=INK, w=1.0, fill="none", dash=None):
    dd = f";stroke-dasharray:{dash}" if dash else ""
    return f'<path d="{d}" style="fill:{fill};stroke:{stroke};stroke-width:{w}{dd};stroke-linejoin:round;stroke-linecap:round"/>'


def arrowhead(x, y, ang, stroke=INK, size=6, w=1.1):
    a1, a2 = ang + math.radians(152), ang - math.radians(152)
    return (f'<path d="M{x + size * math.cos(a1):.1f},{y + size * math.sin(a1):.1f} L{x:.1f},{y:.1f} '
            f'L{x + size * math.cos(a2):.1f},{y + size * math.sin(a2):.1f}" style="fill:none;stroke:{stroke};stroke-width:{w}"/>')


def arrow(x1, y1, x2, y2, stroke=INK, w=1.0, dash=None, size=6):
    return ln(x1, y1, x2, y2, stroke, w, dash) + arrowhead(x2, y2, math.atan2(y2 - y1, x2 - x1), stroke, size)


def hatch(x, y, w, h, step=6, stroke=LINE, sw=0.8):
    """45-degree hatch clipped to an axis-aligned rectangle, drawn as plain segments (no pattern ids,
    so several inline figures on one page cannot collide)."""
    out = []
    k = -h
    while k < w:
        x1, y1 = x + k, y + h
        x2, y2 = x + k + h, y
        if x1 < x:
            y1 -= (x - x1)
            x1 = x
        if x2 > x + w:
            y2 += (x2 - (x + w))
            x2 = x + w
        if x2 > x1:
            out.append(ln(x1, y1, x2, y2, stroke, sw))
        k += step
    return "".join(out)


def leader(x, y, tx, ty, lines, anchor="start", fill=INK2, dot=True, stroke=MUTE, size=13):
    """A dot at (x, y), a thin leader to (tx, ty), and the label beside it."""
    o = [circ(x, y, 2.2, stroke, stroke, 0.8)] if dot else []
    o.append(ln(x, y, tx, ty, stroke, 0.7))
    dx = 5 if anchor == "start" else -5
    for i, s in enumerate(lines):
        o.append(txt(tx + dx, ty + 4 + i * (size + 3), s, fill if i == 0 else MUTE, anchor, size))
    return "".join(o)


def svg(w, h, label, body, comment=""):
    c = f"<!-- {esc(comment)} -->" if comment else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(label)}" '
            f'class="figsvg" preserveAspectRatio="xMidYMid meet">{c}' + "".join(body) + "</svg>\n")


def write(name, s):
    p = OUT / name
    p.write_text(s, encoding="utf-8", newline="\n")
    print("wrote", p.relative_to(ROOT), len(s), "bytes")


class Axo:
    """Isometric axonometric: x runs down to the right, y down to the left, z up."""

    def __init__(self, ox, oy, k, zk=None, ax=30, ay=30):
        self.ox, self.oy, self.k = ox, oy, k
        self.zk = zk if zk is not None else k
        self.xc, self.xs = math.cos(math.radians(ax)), math.sin(math.radians(ax))
        self.yc, self.ys = math.cos(math.radians(ay)), math.sin(math.radians(ay))

    def P(self, x, y, z=0.0):
        return (self.ox + (x * self.xc - y * self.yc) * self.k,
                self.oy + (x * self.xs + y * self.ys) * self.k - z * self.zk)

    def quad(self, pts3, **kw):
        return poly([self.P(*p) for p in pts3], **kw)

    def plane(self, x, y, pw, pd, z=0.0, **kw):
        return self.quad([(x, y, z), (x + pw, y, z), (x + pw, y + pd, z), (x, y + pd, z)], **kw)

    def box(self, x, y, z, w, d, h, stroke=INK, sw=1.0, top=PAPER, side=PAPER2, front=PAPER, dash=None):
        o = [self.quad([(x + w, y, z), (x + w, y + d, z), (x + w, y + d, z + h), (x + w, y, z + h)],
                       fill=front, stroke=stroke, w=sw, dash=dash),
             self.quad([(x, y + d, z), (x + w, y + d, z), (x + w, y + d, z + h), (x, y + d, z + h)],
                       fill=side, stroke=stroke, w=sw, dash=dash),
             self.quad([(x, y, z + h), (x + w, y, z + h), (x + w, y + d, z + h), (x, y + d, z + h)],
                       fill=top, stroke=stroke, w=sw, dash=dash)]
        return "".join(o)

    def line3(self, a, b, **kw):
        (x1, y1), (x2, y2) = self.P(*a), self.P(*b)
        return ln(x1, y1, x2, y2, **kw)

    def poly3(self, pts, **kw):
        return poly([self.P(*p) for p in pts], close=False, **kw)

    def hatch_top(self, x, y, w, d, z, step=1.6, stroke=INK2, sw=0.6, axis="x"):
        """Panel rows on a roof: lines parallel to one axis on the plane z."""
        o, n = [], int((d if axis == "x" else w) / step)
        for i in range(1, n + 1):
            t = i * step
            if axis == "x":
                o.append(self.line3((x, y + t, z), (x + w, y + t, z), stroke=stroke, w=sw))
            else:
                o.append(self.line3((x + t, y, z), (x + t, y + d, z), stroke=stroke, w=sw))
        return "".join(o)


# ============================================================ chapter 01: the reference society
def fig_society_axo(bare=False):
    W, H = 920, 690
    A = Axo(345, 180, 3.5, 2.8)
    b = []
    # ground: the site, and the road outside it
    b.append(A.plane(0, 0, 124, 84, fill=PAPER2, stroke=MUTE, w=1))
    b.append(A.plane(-14, -4, 10, 92, fill="none", stroke=LINE, w=1, dash="4 3"))
    # basement EV parking under the north row (below ground: dashed)
    b.append(A.plane(8, 6, 104, 22, z=-7, fill="none", stroke=MUTE, w=0.9, dash="3 3"))
    for i in range(12):
        x = 12 + i * 8.4
        b.append(A.line3((x, 9, -7), (x, 13, -7), stroke=ACC, w=1.4))
    # the 11 kV supply from outside, to one meter and the society's transformer
    b.append(A.line3((-9, -2, 0), (-9, 76, 0), stroke=INK, w=1.6))
    b.append(A.line3((-9, 76, 0), (2, 76, 0), stroke=INK, w=1.6))
    # internal distribution along the central street, to each tower
    b.append(A.line3((14, 76, 0), (14, 40, 0), stroke=INK2, w=1.1))
    b.append(A.line3((14, 40, 0), (118, 40, 0), stroke=INK2, w=1.1))
    for x in (17, 45, 73, 101):
        b.append(A.line3((x, 40, 0), (x, 30, 0), stroke=INK2, w=0.9))
        b.append(A.line3((x, 40, 0), (x, 50, 0), stroke=INK2, w=0.9))
    # water: borewell -> sump (below ground) -> pumps -> overhead tanks
    b.append(A.plane(56, 62, 14, 8, z=-5, fill="none", stroke=MUTE, w=0.9, dash="2 3"))
    b.append(A.line3((63, 66, -5), (63, 66, 0), stroke=MUTE, w=0.9, dash="2 3"))
    b.append(A.line3((63, 66, 0), (63, 40, 0), stroke=MUTE, w=0.9, dash="2 3"))
    # utilities in the front strip, back to front
    ut = [("tx", 2, 70, 12, 10, 7), ("dg1", 20, 72, 5, 7, 4), ("dg2", 27, 72, 5, 7, 4), ("dg3", 34, 72, 5, 7, 4),
          ("bat", 44, 72, 8, 7, 5), ("pump", 58, 72, 6, 6, 4), ("stp", 100, 70, 14, 10, 5)]
    # the eight towers, 14 floors each; back row first
    towers = [(x, y) for y in (8, 52) for x in (8, 36, 64, 92)]
    items = [("tower", x, y) for x, y in towers] + [("club", 50, 30)] + [(u[0], u) for u in ut]

    def depth(it):
        if it[0] == "tower":
            return it[1] + it[2] + 16
        if it[0] == "club":
            return 50 + 30 + 10
        u = it[1]
        return u[1] + u[2] + u[3]
    TH = 30
    for it in sorted(items, key=depth):
        if it[0] == "tower":
            _, x, y = it
            b.append(A.box(x, y, 0, 18, 18, TH, sw=1.1))
            for f in range(1, 14):
                z = f * TH / 14
                b.append(A.line3((x + 18, y, z), (x + 18, y + 18, z), stroke=LINE, w=0.6))
                b.append(A.line3((x, y + 18, z), (x + 18, y + 18, z), stroke=LINE, w=0.6))
            # rooftop solar on the common roofs, and an overhead tank
            b.append(A.plane(x + 2, y + 2, 11, 14, z=TH, fill=PAPER2, stroke=INK2, w=0.8))
            b.append(A.hatch_top(x + 2, y + 2, 11, 14, TH, step=1.75))
            b.append(A.box(x + 14, y + 11, TH, 3, 5, 2.4, sw=0.8))
        elif it[0] == "club":
            b.append(A.box(50, 30, 0, 16, 10, 5, sw=0.9))
        else:
            name, x, y, w, d, h = it[1]
            dash = "3 2" if name == "bat" else None
            b.append(A.box(x, y, 0, w, d, h, sw=0.9, dash=dash))
    # sensing: the main meter, charger meters, flat meters on opted-in flats, tank levels
    sens = [A.P(8, 75, 7), A.P(60, 11, -7), A.P(30, 11, -7)]
    for (x, y) in [(26, 70), (54, 70), (82, 26), (110, 26)]:
        sens.append(A.P(x, y, 18))
    for x, y in towers[::3]:
        sens.append(A.P(x + 15.5, y + 13.5, TH + 2.4))
    # the coordinator and the shared ledger, above the site: one record that no single party controls
    cx, cy = 712, 64
    b.append(rect(cx - 102, cy - 20, 204, 40, fill=PAPER, stroke=ACC, sw=1.1))
    b.append(txt(cx, cy - 3, "coordinator", ACC, "middle"))
    b.append(txt(cx, cy + 13, "shared ledger · RWA rules", MUTE, "middle", 12))
    for sx, sy in sens:
        b.append(path(f"M{sx:.1f},{sy:.1f} Q{(sx + cx) / 2 + 40:.1f},{min(sy, cy) - 30:.1f} {cx - 60:.1f},{cy + 20:.1f}",
                      stroke=ACC, w=0.7, dash="1.5 3"))
        b.append(circ(sx, sy, 3, PAPER, ACC, 1.2))
    if bare:  # the homepage cover: the drawing alone
        return svg(W, H, "The reference society of the simulation, an illustration", b)
    b.append(txt(cx - 82, cy + 40, "offers, commitments, meter readings,", MUTE, "start", 12))
    b.append(txt(cx - 82, cy + 55, "credits and votes, signed and kept", MUTE, "start", 12))
    b.append(txt(cx - 82, cy + 70, "dotted: sensing and communication", ACC, "start", 12))
    # labels
    L = []
    L.append(leader(*A.P(16, 52, TH * 0.75), 24, 110, ["8 towers × 14 floors", "about 600 flats"]))
    L.append(leader(*A.P(-9, 40, 0), 24, 410, ["11 kV supply", "one meter for the society"]))
    L.append(leader(*A.P(8, 75, 7), 24, 470, ["transformer · main meter", "contract demand 1,500 kVA"]))
    L.append(leader(*A.P(30, 76, 4), 24, 560, ["3 DG sets", "diesel, last resort"]))
    L.append(leader(*A.P(48, 76, 5), 230, 624, ["community battery", "scenario 4 only, proposed"]))
    L.append(leader(*A.P(61, 75, 4), 450, 624, ["pumps · sump", "tanks as a battery"]))
    L.append(leader(*A.P(107, 75, 5), 690, 560, ["sewage treatment"]))
    L.append(leader(*A.P(98, 58, TH), 720, 300, ["rooftop solar", "200 kWp, common roofs"]))
    L.append(leader(*A.P(108, 63, TH + 2.4), 720, 362, ["overhead tank", "level sensor"]))
    L.append(leader(*A.P(110, 26, 18), 720, 220, ["AC controller", "opted-in flats only"]))
    L.append(leader(*A.P(104, 12, -7), 720, 452, ["basement EV chargers", "metered by the society"]))
    b += L
    b.append(txt(24, H - 10, "illustration of the reference society in the simulation · assumed numbers · not a surveyed site", MUTE, "start", 12))
    return svg(W, H, "Axonometric of the reference housing society in the October simulation: eight towers of fourteen floors, "
               "rooftop solar, one 11 kV meter and transformer, diesel sets, pumps and tanks, basement EV chargers, a proposed "
               "community battery, sensors at meters and controllers, all reporting to a coordinator and a shared ledger. "
               "An illustration of the simulation's assumptions, not a surveyed site.", b,
               "Drawn from sim/config.py and docs/system-map.md (October 2026, assumed numbers).")


def sim_month():
    """The daily peaks of scenarios 1, 3 and 4 (% of contract demand, outage steps excluded, as in the
    simulation's own month chart outputs/month.png), recomputed in memory with the October simulation's
    functions (seed 42). Nothing in outputs/ is written. Needs numpy and pandas (the simulation's .venv)."""
    sys.path.insert(0, str(SIM / "sim"))
    import io
    import contextlib
    with contextlib.redirect_stdout(io.StringIO()):
        import config as C
        import run
    days = [run.build_day(n) for n in range(C.DAYS_IN_MONTH)]
    out = {}
    for key in ("business_as_usual", "full_coordination", "with_battery"):
        res, _ = run.simulate_month(key, days)
        out[run.SCENARIOS[key]] = [float(100 * r.net[~r.day.outage].max() / C.CONTRACT_DEMAND_KW) for r in res]
        if key == "business_as_usual":
            out["shed"] = [bool(r.day.outage.any()) for r in res]
    return out


def fig_society_month(series):
    """series: {scenario: [30 daily peaks in % of contract]}, plus 'shed': [bool x 30]."""
    W, H = 680, 300
    x0, x1, y0, y1 = 52, 576, 250, 30
    lo, hi = 90, 125
    X = lambda d: x0 + (x1 - x0) * (d - 1) / 29
    Y = lambda v: y0 - (y0 - y1) * (v - lo) / (hi - lo)
    b = []
    for d, s in enumerate(series["shed"], start=1):
        if s:
            b.append(rect(X(d) - 7, y1, 14, y0 - y1, fill=PAPER2, stroke="none"))
    for v in (90, 100, 110, 120):
        b.append(ln(x0, Y(v), x1, Y(v), LINE, 1))
        b.append(txt(x0 - 8, Y(v) + 4, f"{v}%", MUTE, "end"))
    b.append(ln(x0, Y(100), x1, Y(100), INK, 1.2, "5 3"))
    styles = {"1. Business as usual": (INK, 1.3, None), "3. Full coordination": (ACC, 1.3, None),
              "4. + Community battery": (ACC, 1.0, "3 3")}
    for k, (stroke, w, dash) in styles.items():
        pts = [(X(d), Y(v)) for d, v in enumerate(series[k], start=1)]
        b.append(poly(pts, stroke=stroke, w=w, dash=dash, close=False))
    last = {k: series[k][-1] for k in styles}
    b.append(txt(x1 + 8, Y(last["1. Business as usual"]) + 4, "as usual", INK))
    b.append(txt(x1 + 8, Y(last["3. Full coordination"]) + 4, "coordinated", ACC))
    b.append(txt(x1 + 8, Y(last["4. + Community battery"]) + 16, "+ battery", ACC))
    b.append(txt(x0 + 6, Y(100) - 6, "contract demand", INK, "start", 12))
    for d in (1, 10, 20, 30):
        b.append(txt(X(d), y0 + 20, f"day {d}", MUTE, "middle"))
    b.append(txt(x0, 18, "worst 15 minutes of each day, % of contract demand · grey: load-shedding evening", MUTE))
    return svg(W, H, "Daily peak over a simulated summer month, business as usual against coordinated loads and a community battery", b,
               "Recomputed with sim/run.py (seed 42); assumed data.")


# ============================================================ chapter 02: observing (an invented neighbourhood)
def observe_world():
    """The first seed from 20261214 up for which the illustration works: three clearly chosen cells
    (no tie at the boundary) and a hidden cell whose survey changes the choice. Invented data."""
    for seed in range(20261214, 20261214 + 500):
        w = _observe_world(seed)
        if w:
            return w
    raise RuntimeError("no seed")


def _observe_world(seed):
    rng = random.Random(seed)
    cells = {}
    for r in range(4):
        for c in range(4):
            blds = []
            n = rng.choice([3, 3, 4])
            n = 4 if (r, c) == (3, 1) else n
            slots = [(0, 0), (1, 0), (0, 1), (1, 1)]
            rng.shuffle(slots)
            for (i, j) in slots[:n]:
                w, h = rng.uniform(17, 24), rng.uniform(15, 22)
                x = c * 62 + 5 + i * 29 + rng.uniform(0, 26 - w + 4)
                y = r * 62 + 5 + j * 29 + rng.uniform(0, 26 - h + 4)
                blds.append({"x": x, "y": y, "w": w, "h": h, "pv": rng.random() < 0.45})
            cells[(r, c)] = blds
    # the hidden cell whose survey will change the choice: give it more solar than the prior expects
    U = (3, 1)
    for bl in cells[U]:
        bl["pv"] = True
    unobs = {U, (0, 3), (2, 0)}
    det = {}
    for k, blds in cells.items():
        det[k] = []
        if k in unobs:
            continue
        for i, bl in enumerate(blds):
            if bl["pv"] and rng.random() < 0.72:
                det[k].append(i)
    fpi = [i for i, bl in enumerate(cells[(1, 2)]) if not bl["pv"]]
    if not fpi:
        return None
    false_pos = ((1, 2), fpi[0])
    det[false_pos[0]].append(false_pos[1])
    truth = {k: sum(bl["pv"] for bl in v) for k, v in cells.items()}
    prior = 1.4
    # a simple belief: detections corrected for an assumed recall, plus a little for each roof without a
    # detection (missed panels are possible); a prior where nothing was seen
    belief = {k: (round(len(det[k]) / 0.8 + 0.25 * (len(cells[k]) - len(det[k])), 1) if k not in unobs else prior)
              for k in cells}
    before = sorted(cells, key=lambda k: -belief[k])[:3]
    after_b = dict(belief)
    after_b[U] = float(truth[U])
    after = sorted(cells, key=lambda k: -after_b[k])[:3]
    ranked = sorted(belief.values(), reverse=True)
    if not (ranked[2] - ranked[3] >= 0.2 and U not in before and U in after and truth[U] > ranked[2]):
        return None
    return dict(seed=seed, cells=cells, U=U, unobs=unobs, det=det, fp=false_pos, truth=truth, belief=belief,
                after_b=after_b, before=before, after=after)


def fig_observe(world, step):
    W, H = 300, 300
    ox, oy = 26, 26
    cells, U = world["cells"], world["U"]
    b = [rect(ox, oy, 248, 248, fill="none", stroke=LINE, sw=1)]
    for i in range(1, 4):
        b.append(ln(ox + 62 * i, oy, ox + 62 * i, oy + 248, LINE, 0.8, "2 3"))
        b.append(ln(ox, oy + 62 * i, ox + 248, oy + 62 * i, LINE, 0.8, "2 3"))
    surveyed = step >= 5

    def known(k):
        return k not in world["unobs"] or (surveyed and k == U)
    bel = world["after_b"] if step >= 5 else world["belief"]
    # cell layers first
    for (r, c), blds in cells.items():
        x, y = ox + c * 62, oy + r * 62
        if step >= 2 and not known((r, c)):
            b.append(hatch(x + 1, y + 1, 60, 60, 6, LINE, 0.8))
        if step >= 3:
            v = bel[(r, c)]
            op = min(0.30, 0.04 + v * 0.07)
            if known((r, c)):
                b.append(rect(x + 1, y + 1, 60, 60, fill=ACC, stroke="none", op=op))
    for (r, c), blds in cells.items():
        for i, bl in enumerate(blds):
            X, Y = ox + bl["x"], oy + bl["y"]
            if step == 1:
                b.append(rect(X, Y, bl["w"], bl["h"], fill=PAPER, stroke=INK, sw=1))
                if bl["pv"]:
                    b.append(rect(X + 3, Y + 3, bl["w"] - 6, bl["h"] - 6, fill=INK, stroke="none"))
            else:
                hidden = not known((r, c))
                faint = hidden or step >= 3
                b.append(rect(X, Y, bl["w"], bl["h"], fill="none" if step >= 3 else PAPER, stroke=LINE if faint else MUTE, sw=0.9))
                if surveyed and (r, c) == U and bl["pv"]:
                    b.append(rect(X + 3, Y + 3, bl["w"] - 6, bl["h"] - 6, fill=INK, stroke="none"))
                if step == 2 and i in world["det"].get((r, c), []):
                    b.append(circ(X + bl["w"] / 2, Y + bl["h"] / 2, 5.5, "none", ACC, 1.6))
    if step >= 3:
        for (r, c) in cells:
            x, y = ox + c * 62, oy + r * 62
            s = "?" if not known((r, c)) else (f"{bel[(r, c)]:.1f}" if not (surveyed and (r, c) == U) else f"{bel[(r, c)]:.0f}")
            b.append(txt(x + 31, y + 36, s, INK if known((r, c)) else MUTE, "middle", 15,
                         ";paint-order:stroke;stroke:var(--paper);stroke-width:4px"))

    def brackets(k, stroke, dash=None, w=1.8):
        r, c = k
        x, y = ox + c * 62 + 2, oy + r * 62 + 2
        o, s = [], 12
        for (px, py, dx, dy) in [(x, y, 1, 1), (x + 58, y, -1, 1), (x, y + 58, 1, -1), (x + 58, y + 58, -1, -1)]:
            o.append(path(f"M{px + dx * s:.1f},{py:.1f} L{px:.1f},{py:.1f} L{px:.1f},{py + dy * s:.1f}", stroke, w, dash=dash))
        return "".join(o)
    if step in (4, 5):
        for k in world["before"]:
            b.append(brackets(k, INK))
    if step == 4:
        r, c = U
        b.append(rect(ox + c * 62 + 1, oy + r * 62 + 1, 60, 60, fill="none", stroke=ACC, sw=2.2))
        b.append(arrow(ox + c * 62 + 31, oy + 248 + 22, ox + c * 62 + 31, oy + r * 62 + 64, ACC, 1.2))
    if step == 5:
        r, c = U
        b.append(rect(ox + c * 62 + 1, oy + r * 62 + 1, 60, 60, fill="none", stroke=ACC, sw=1.2, dash="3 2"))
    if step == 6:
        for k in world["before"]:
            if k not in world["after"]:
                b.append(brackets(k, MUTE, "3 2", 1.5))
        for k in world["after"]:
            b.append(brackets(k, INK))
    labels = {1: "the invented neighbourhood as it is: rooftops with solar filled",
              2: "detections (rings) and three cells with no imagery (hatched)",
              3: "estimated solar rooftops per cell; ? where nothing was seen",
              4: "the three chosen cells (brackets); the next look (blue)",
              5: "one survey: the cell is now known",
              6: "the choice moves: one cell out (dashed), the surveyed cell in"}
    return svg(W, H, f"Observation sequence, step {step}: {labels[step]}. Synthetic neighbourhood.", b)


# ============================================================ chapter 03: the mechanism, from preset C01_base pilot 0
def dpreset():
    b = json.loads(DBUNDLE.read_text(encoding="utf-8"))
    parts = b["participants"]
    ev = b["evaluation"]
    pol = {}
    for x in b["plans"]:
        if x["knob"] == "pi" and float(x["knob_value"]) == float(b["pi_ref"]) and x["policy"] not in pol:
            pol[x["policy"]] = x
    assert b["bundle_id"] == "D_C01_base__pilot0" and b["tier"] == "public" and b["world"] == "synthetic"
    return dict(
        report=[p["report"] for p in parts], group=[p["group"] for p in parts],
        belief=[p["belief_mean_deliverable"] for p in parts], cap=ev["capability"],
        D=b["environment"]["D"], Q=b["environment"]["Q"], avail=b["availability_marginal"],
        P3=pol["P3_adaptive_noredund"], P2=pol["P2_redund"], P5=pol["P5_adaptive_redund"],
        gamma=b["costs"]["gamma"], pi=b["pi_ref"])


def _cols(x0, unit=34, gap=24):
    order = [j for g in range(3) for j in range(12) if j % 3 == g]  # groups are j mod 3
    xs = {}
    for i, j in enumerate(order):
        xs[j] = x0 + i * unit + (i // 4) * gap
    return order, xs


def mech_strip(d, step, x0, top, unit=34, gap=24, U=5.0, showgroups=False):
    """One step of the coordination sequence; the same twelve columns in every step."""
    o = []
    base = top + 78
    order, xs = _cols(x0, unit, gap)
    bw = 13
    P3, P2 = d["P3"], d["P2"]
    ver = P3["verified"]
    o.append(ln(x0 - 6, base, xs[order[-1]] + bw + 8, base, LINE, 1))
    for j in order:
        x = xs[j]
        cap, rep, bel = d["cap"][j], d["report"][j], d["belief"][j]
        if step == 1:
            o.append(rect(x, base - cap * U, bw, cap * U, fill=INK, stroke=INK, sw=0.8))
        elif step == 2:
            o.append(rect(x, base - cap * U, bw, cap * U, fill=PAPER2, stroke="none"))
            o.append(rect(x, base - rep * U, bw, rep * U, fill="none", stroke=INK, sw=1, dash="3 2"))
        elif step == 3:
            o.append(rect(x, base - rep * U, bw, rep * U, fill="none", stroke=LINE, sw=1, dash="3 2"))
            o.append(ln(x - 3, base - bel * U, x + bw + 3, base - bel * U, INK, 2))
        elif step == 4:
            if j in ver:
                o.append(rect(x, base - cap * U, bw, cap * U, fill=INK, stroke=INK, sw=0.8))
                o.append(circ(x + bw / 2, base - max(cap, rep) * U - 11, 7, PAPER, ACC, 1.2))
                o.append(txt(x + bw / 2, base - max(cap, rep) * U - 7, ver.index(j) + 1, ACC, "middle", 11))
                o.append(rect(x, base - rep * U, bw, rep * U, fill="none", stroke=LINE, sw=1, dash="3 2"))
            else:
                o.append(rect(x, base - rep * U, bw, rep * U, fill="none", stroke=LINE, sw=1, dash="3 2"))
                o.append(ln(x - 3, base - bel * U, x + bw + 3, base - bel * U, INK, 2))
        elif step in (5, 6, 7):
            plan = (P2 if step == 7 else P3)["plan"] if "plan" in (P2 if step == 7 else P3) else None
            src = P2 if step == 7 else P3
            plan = src["plan"]
            for u in range(plan[j]):
                o.append(rect(x + 1, base - (u + 1) * U + 0.6, bw - 2, U - 1.2, fill="none",
                              stroke=LINE if step in (6, 7) else ACC, sw=0.9))
            if step in (6, 7):
                ed = src["evaluation"]["expected_delivery"][j]
                o.append(rect(x + 4, base - ed * U, bw - 8, ed * U, fill=ACC, stroke="none"))
            if step == 5 and j in ver:
                o.append(txt(x + bw / 2, base - max(plan[j], 1) * U - 6, "✓", ACC, "middle", 10))
        o.append(txt(x + bw / 2, base + 14, j, MUTE, "middle", 11))
    if showgroups:
        for g in range(3):
            xa = xs[order[g * 4]]
            o.append(txt(xa, top + 2, f"group {g}", MUTE, "start", 11))
    return "".join(o)


MECH_TEXT = {
    1: ("participants", ["twelve, in three groups;", "solid: what each could", "really give (hidden)"]),
    2: ("their reports", ["dashed: what each says;", "most say more than", "they can"]),
    3: ("the coordinator's belief", ["bar: what it expects each", "to deliver, allowing for", "bias and outages"]),
    4: ("verification", ["six reports checked, in", "this order; a check", "reveals the truth"]),
    5: ("allocation", ["31 units asked for, exactly", "the requirement; mostly", "of checked participants"]),
    6: ("what arrives", ["expected delivery; anyone", "can be out on the day.", "Short 3.0 of 31, met p 0.51"]),
    7: ("or tolerate instead", ["no checks; ask for 44.", "Short 0.32, met p 0.92;", "cost 43.8, not 29.5"]),
}


def fig_mechanism(d, narrow=False):
    if not narrow:
        W, sh = 680, 112
        H = 7 * sh + 40
        b = []
        for s in range(1, 8):
            top = 22 + (s - 1) * sh
            name, lines = MECH_TEXT[s]
            b.append(txt(0, top + 18, f"({s}) {name}", ACC if s in (4, 7) else INK))
            for i, t in enumerate(lines):
                b.append(txt(0, top + 36 + i * 15, t, MUTE, "start", 12))
            b.append(mech_strip(d, s, 196, top, showgroups=(s == 1)))
            if s < 7:
                b.append(ln(0, top + sh - 6, W, top + sh - 6, LINE, 0.6, "1 3"))
    else:
        W, sh = 360, 186
        H = 7 * sh + 10
        b = []
        for s in range(1, 8):
            top = (s - 1) * sh
            name, lines = MECH_TEXT[s]
            b.append(txt(0, top + 16, f"({s}) {name}", ACC if s in (4, 7) else INK))
            b.append(txt(0, top + 34, " ".join(lines), MUTE, "start", 11))
            b.append(mech_strip(d, s, 6, top + 62, unit=27, gap=14, U=5.0, showgroups=(s == 1)))
    return svg(W, H, "The coordination mechanism in seven steps, drawn from environment D's public preset C01_base pilot 0: "
               "twelve synthetic participants, their hidden capabilities and reports, the coordinator's belief, six "
               "verifications by the adaptive planner, its allocation of 31 units and the expected delivery, and, instead, "
               "the redundancy planner asking for 44 units without checks.", b,
               f"From {DBUNDLE.name} (bundle D_C01_base__pilot0, public tier, synthetic, pilot-range seed), reference price pi = {d['pi']}.")


def _planner_block(d, key, x, y, w, title, sub):
    src = d[key]
    ev = src["evaluation"]
    plan = src["plan"]
    o = [txt(x, y, title, ACC if key != "P5" else INK), txt(x, y + 17, sub, MUTE, "start", 12)]
    # checks
    yy = y + 46
    o.append(txt(x, yy, "checks", MUTE, "start", 12))
    nv = len(src["verified"])
    for i in range(6):
        o.append(circ(x + 74 + i * 15, yy - 4, 5, ACC if i < nv else "none", ACC if i < nv else LINE, 1))
    # units asked, against the requirement
    yy += 28
    o.append(txt(x, yy, "asks", MUTE, "start", 12))
    sx = x + 70
    scale = (w - 80) / 46
    o.append(rect(sx, yy - 10, sum(plan) * scale, 10, fill=ACC, stroke="none", op=0.3))
    o.append(ln(sx + d["D"] * scale, yy - 15, sx + d["D"] * scale, yy + 4, INK, 1.4))
    o.append(txt(sx + sum(plan) * scale + 4, yy, sum(plan), INK, "start", 12))
    # shortfall distribution, t = 0 .. 15
    yy += 22
    o.append(txt(x, yy + 10, "shortfall", MUTE, "start", 12))
    pmf = ev["shortfall_pmf"]
    gx, gw, gh = x + 74, w - 84, 52
    bwid = gw / 16
    for t in range(16):
        p = pmf[t] if t < len(pmf) else 0
        hh = gh * p
        if hh > 0.2:
            o.append(rect(gx + t * bwid + 1, yy + gh - hh, bwid - 2, hh, fill=INK if t == 0 else MUTE, stroke="none"))
    o.append(ln(gx, yy + gh, gx + gw, yy + gh, LINE, 1))
    o.append(txt(gx, yy + gh + 14, "0", MUTE, "start", 11))
    o.append(txt(gx + gw, yy + gh + 14, "15 units short", MUTE, "end", 11))
    o.append(txt(x, yy + gh + 36, f"met with probability {ev['p_meet']:.2f}", INK2, "start", 12))
    o.append(txt(x, yy + gh + 52, f"expected shortfall {ev['es']:.2f}", MUTE, "start", 12))
    o.append(txt(x, yy + gh + 68, f"cost {ev['total_cost']:.1f}", MUTE, "start", 12))
    return "".join(o)


def fig_vr(d, narrow=False):
    blocks = [("P3", "knowing", "verify, then ask for exactly 31"),
              ("P2", "tolerating", "check no one, ask for more"),
              ("P5", "both", "one check, then ask for more")]
    if not narrow:
        W, H, cw = 680, 268, 222
        b = []
        for i, (k, t, s) in enumerate(blocks):
            b.append(_planner_block(d, k, i * (cw + 7), 18, cw - 10, t, s))
            if i:
                b.append(ln(i * (cw + 7) - 10, 4, i * (cw + 7) - 10, H - 8, LINE, 0.8))
    else:
        W, H, cw = 360, 3 * 250, 330
        b = []
        for i, (k, t, s) in enumerate(blocks):
            b.append(_planner_block(d, k, 0, 18 + i * 250, cw, t, s))
            if i:
                b.append(ln(0, i * 250 - 2, W, i * 250 - 2, LINE, 0.8))
    return svg(W, H, "Verification against redundancy on one synthetic preset: the adaptive planner checks six reports and asks "
               f"for 31 units (met with probability {d['P3']['evaluation']['p_meet']:.2f}, cost {d['P3']['evaluation']['total_cost']:.1f}); "
               f"redundancy checks none and asks for 44 (probability {d['P2']['evaluation']['p_meet']:.2f}, cost {d['P2']['evaluation']['total_cost']:.1f}); "
               f"both together check one and ask for 44 (probability {d['P5']['evaluation']['p_meet']:.2f}, cost {d['P5']['evaluation']['total_cost']:.1f}).", b,
               f"From {DBUNDLE.name}, public tier, synthetic, pilot-range seed; exact evaluation against the hidden capabilities.")


# ============================================================ chapter 04: the research as it moved
EVOLUTION = [
    ("Oct", "society simulation", "assumed data", [
        ("x", "coordinating the society's own loads keeps it under its contract"),
        ("r", "it fixed ordinary days, not the hottest: 7 of 30 still over"),
        ("p", "the ledger could check only the sensors the society owned"),
        ("c", "so: what can the loop see? Observation, on one real site"),
    ]),
    ("Dec 7", "FC001 · FC002 · FC002b", "observed, one site", [
        ("h", "where a detector's misses fall, where to look next, whom to trust"),
        ("p", "the system's observations had been built using the census,"),
        ("p", "the same labels later used to judge its decisions"),
        ("c", "rebuilt from detector output alone; affected runs repeated"),
        ("c", "observations and evaluation labels kept in separate tiers"),
        ("p", "a striking negative result about a simple planning rule"),
        ("c", "was a truncation error in our own exact planner; corrected"),
        ("n", "C-OBS-01 · C-FC002b-05 · results here wait for Solar City's clearance"),
    ]),
    ("Dec 8", "FC003a", "synthetic, preregistered", [
        ("x", "choosing whom to verify by decision theory beats simple rules"),
        ("r", "rejected: difference +0.002, interval -0.02 to +0.03"),
        ("x", "risk-aware allocation lowers the shortfall"),
        ("p", "untestable: with requests capped at the requirement (Q = D)"),
        ("p", "the two rules compared were identical"),
        ("c", "the next design lets the planner ask for up to twice the need"),
        ("n", "C-FC003a-01 · C-FC003a-04"),
    ]),
    ("Dec 10", "FC003a-2 gate and pilot", "synthetic", [
        ("p", "the identifiability gate and the pilot failed"),
        ("c", "design corrected; most decision rules then written with pilot"),
        ("c", "results known, so the principal run is an evaluation on held-out"),
        ("c", "seeds, not an independent or external replication"),
        ("n", "run deviated in execution: a failed first attempt, six workers · C-FC003a2-01"),
    ]),
    ("Dec 13", "FC003a-2 principal", "synthetic, preregistered", [
        ("x", "doing both is meaningfully cheaper than the better single mechanism"),
        ("r", "rejected: 0.14% cheaper, against 2% fixed in advance"),
        ("x", "deciding adaptively how many checks beats the best fixed number"),
        ("r", "rejected"),
        ("x", "a planner blind to correlated failures costs more"),
        ("r", "not shown: the pilot's support did not replicate"),
        ("h", "held: once over-requesting is possible, one check is worth less"),
        ("n", "C-FC003a2-02 · -03 · -06 · -05 · re-derived by a separate AI agent, not peer review"),
    ]),
]


def fig_evolution():
    W = 680
    lh = 17
    x0, xt = 0, 112
    b = []
    y = 18
    b.append(ln(xt - 22, 8, xt - 22, 10, LINE, 1))
    tops = []
    for date, name, world, rows in EVOLUTION:
        tops.append(y)
        b.append(txt(x0, y, date, ACC, "start", 12))
        b.append(circ(xt - 22, y - 4, 3.5, PAPER, INK, 1.2))
        b.append(f'<text x="{xt}" y="{y}" style="font-family:var(--hand);font-size:13px;fill:{INK}">{esc(name)}'
                 f'<tspan style="font-size:12px;fill:{MUTE}"> · {esc(world)}</tspan></text>')
        y += lh + 4
        for kind, t in rows:
            if kind == "x":
                b.append(txt(xt, y, t, INK2, "start", 12, ";text-decoration:line-through"))
            elif kind == "r":
                b.append(txt(xt + 14, y, "→ " + t, INK, "start", 12))
            elif kind == "p":
                b.append(txt(xt, y, t, INK2, "start", 12))
            elif kind == "c":
                b.append(txt(xt + 14, y, "↳ " + t, ACC, "start", 12))
            elif kind == "h":
                b.append(txt(xt, y, t, INK2, "start", 12))
            else:
                b.append(txt(xt, y, t, MUTE, "start", 11))
            y += lh
        y += 16
    b.append(ln(xt - 22, tops[0] - 4, xt - 22, tops[-1] - 4, LINE, 1))
    for t in tops:
        b.append(circ(xt - 22, t - 4, 3.5, PAPER, INK, 1.2))
    H = int(y)
    return svg(W, H, "The research as it moved, from October to December 2026: hypotheses crossed out where they failed, "
               "the problems found, and the corrections that shaped the next experiment.", b,
               "From the experiment register, the claims register (13 Dec 2026) and DO_NOT_CLAIM.md; observed-world events named as process only.")


def fig_frag_qd():
    W, H = 330, 240
    b = [txt(0, 14, "FC003a: requests capped at the requirement", INK, "start", 12)]
    base, U = 196, 9
    D = 12

    def col(x, label, cap, a, bb):
        o = [rect(x, base - cap * U, 56, cap * U, fill="none", stroke=LINE, sw=1, dash="3 2")]
        o.append(rect(x + 6, base - a * U, 18, a * U, fill=INK, stroke="none"))
        o.append(rect(x + 32, base - bb * U, 18, bb * U, fill="none", stroke=INK, sw=1.2))
        o.append(txt(x + 28, base + 16, label, INK2, "middle", 12))
        return "".join(o)
    b.append(col(40, "Q = D", D, D, D))
    b.append(col(200, "Q = 2D", 2 * D * 0.7, D, D * 1.3))
    for x in (40, 200):
        b.append(ln(x - 10, base - D * U, x + 66, base - D * U, ACC, 1.2))
    b.append(txt(30, base - D * U - 4, "D", ACC, "end", 12))
    b.append(txt(40, 44, "rule A (filled), rule B (open):", MUTE, "start", 11))
    b.append(txt(40, 58, "with Q = D both must ask for D,", MUTE, "start", 11))
    b.append(txt(40, 72, "so they are identical", INK2, "start", 11))
    b.append(txt(196, 210 + 18, "room above D: the rules can differ", MUTE, "start", 11))
    b.append(ln(0, base + 2, W, base + 2, LINE, 1))
    return svg(W, H, "Fragment: in FC003a requests were capped at the requirement, so the two allocation rules compared were identical; FC003a-2 allows asking for up to twice the requirement.", b)


def fig_frag_leak():
    W, H = 330, 236
    b = [txt(0, 14, "FC-OBS-001: an information leak", INK, "start", 12)]
    boxes = {"census": (0, 50, "census", "evaluation labels"), "det": (0, 140, "detector", "output only"),
             "obs": (150, 95, "observations", "the system's input"), "eval": (150, 186, "evaluator", "afterwards")}
    for k, (x, y, a, s) in boxes.items():
        b.append(rect(x, y - 16, 140 if k in ("obs", "eval") else 124, 38, fill=PAPER, stroke=ACC if k == "obs" else INK, sw=1))
        b.append(txt(x + 8, y, a, INK, "start", 12))
        b.append(txt(x + 8, y + 15, s, MUTE, "start", 11))
    b.append(arrow(124, 50, 150, 92, MUTE, 1, "3 3"))
    b.append(ln(130, 62, 144, 78, INK2, 1.4))
    b.append(ln(144, 62, 130, 78, INK2, 1.4))
    b.append(txt(296, 66, "before", MUTE, "end", 11))
    b.append(arrow(124, 142, 150, 108, ACC, 1.2))
    b.append(txt(296, 150, "after", ACC, "end", 11))
    b.append(path("M62,72 C62,200 100,192 150,190", MUTE, 1, dash="2 3"))
    b.append(arrowhead(150, 190, 0.05, MUTE))
    return svg(W, H, "Fragment: the system's observations had been built using the census labels used to judge it; they were rebuilt from detector output alone, and the census kept for the evaluator.", b)


# ============================================================ chapter 06: three projects, one block
def fig_programme_axo():
    W, H = 920, 720
    A = Axo(380, 480, 3.2, 1.0, ax=12, ay=34)
    rng = random.Random(20261206)
    BW, BD = 96, 64
    blds = []
    for i in range(4):
        for j in range(3):
            if (i, j) in ((1, 1), (2, 1)):
                continue
            x, y = 4 + i * 23 + rng.uniform(0, 3), 4 + j * 20 + rng.uniform(0, 2)
            blds.append((x, y, rng.uniform(13, 17), rng.uniform(11, 14), rng.uniform(5, 14), rng.random() < 0.55))
    Z = {"pc": 0, "sc": 170, "fc": 340}
    b = []
    # vertical connectors behind the planes, then planes bottom to top
    for name, z in (("pc", 0), ("sc", 170), ("fc", 340)):
        dash = None if name == "pc" else None
        b.append(A.plane(0, 0, BW, BD, z=z, fill=PAPER if name != "pc" else PAPER2, stroke=INK, w=1))
        if name == "pc":
            b.append(A.plane(27, 24, 42, 18, z=z, fill="none", stroke=MUTE, w=0.8, dash="2 2"))
            for k in range(6):
                b.append(A.line3((29 + k * 7, 26, z), (33 + k * 7, 40, z), stroke=MUTE, w=0.6))
            for (x, y, w, d, h, pv) in sorted(blds, key=lambda t: t[0] + t[1]):
                b.append(A.box(x, y, z, w, d, h, sw=0.9))
            # sun and wind: the site's conditions
            sx, sy = A.P(BW + 6, -10, 40)
            b.append(path(f"M{A.P(-8, BD + 8, 0)[0]:.1f},{A.P(-8, BD + 8, 0)[1] - 60:.1f} Q{A.P(BW / 2, BD / 2, 0)[0]:.1f},{A.P(BW / 2, BD / 2, 0)[1] - 150:.1f} {A.P(BW + 8, -8, 0)[0]:.1f},{A.P(BW + 8, -8, 0)[1] - 50:.1f}", MUTE, 0.8, dash="2 4"))
            for k in range(3):
                a0, a1 = A.P(-10, 10 + k * 16, 3), A.P(6, 10 + k * 16, 3)
                b.append(arrow(a0[0], a0[1], a1[0], a1[1], MUTE, 0.8, size=5))
        elif name == "sc":
            tx = (48, 32)
            for (x, y, w, d, h, pv) in blds:
                b.append(A.plane(x, y, w, d, z=z, fill="none", stroke=LINE, w=0.8))
                if pv:
                    b.append(A.plane(x + 2, y + 2, w - 6, d - 6, z=z, fill=INK, stroke="none"))
            for (x, y, w, d, h, pv) in blds:
                cxb, cyb = x + w / 2, y + d / 2
                b.append(A.poly3([(tx[0], tx[1], z), (cxb, tx[1], z), (cxb, cyb, z)], stroke=INK2, w=0.8))
            b.append(A.box(tx[0] - 2, tx[1] - 2, z, 4, 4, 3, sw=1))
        else:
            for i in range(1, 6):
                b.append(A.line3((i * 16, 0, z), (i * 16, BD, z), stroke=LINE, w=0.6, dash="2 3"))
            for j in range(1, 4):
                b.append(A.line3((0, j * 16, z), (BW, j * 16, z), stroke=LINE, w=0.6, dash="2 3"))
            for (x, y, w, d, h, pv) in blds:
                if pv:
                    px, py = A.P(x + w / 2, y + d / 2, z)
                    b.append(circ(px, py, 4.5, PAPER, ACC, 1.3))
            for (ci, cj) in ((0, 0), (3, 2), (5, 1)):
                b.append(A.plane(ci * 16, cj * 16, 16, 16, z=z, fill=ACC, stroke=ACC, w=1, op=0.18))
            nodes = [A.P(12, 52, z), A.P(40, 48, z), A.P(70, 14, z), A.P(86, 44, z)]
            for i in range(len(nodes)):
                for k in range(i + 1, len(nodes)):
                    b.append(ln(*nodes[i], *nodes[k], ACC, 0.7, "1.5 3"))
    # connections between layers
    pvb = [t for t in blds if t[5]]
    for (x, y, w, d, h, pv) in pvb[:4]:
        a, c = A.P(x + w / 2, y + d / 2, 170), A.P(x + w / 2, y + d / 2, 340)
        b.append(ln(a[0], a[1], c[0], c[1] + 5, ACC, 1.4))
    a, c = A.P(48, 32, 173), A.P(48, 32, 340)
    b.append(ln(a[0], a[1], c[0], c[1], INK2, 1.1, "5 4"))
    a, c = A.P(90, 56, 14), A.P(90, 56, 340)
    b.append(ln(a[0], a[1], c[0], c[1], MUTE, 1.1, "2 4"))
    # labels: the three projects on the left, the edges on the right
    L = []
    for name, z, lines in (("fc", 340, ["Feedback City", "observing, deciding,", "coordinating, adapting"]),
                           ("sc", 170, ["Solar City", "rooftop solar, the", "low-voltage network, flows"]),
                           ("pc", 0, ["Permutation City", "built and open space,", "environmental performance"])):
        px, py = A.P(0, BD, z)
        L.append(txt(24, py - 40, lines[0], INK))
        for i, t in enumerate(lines[1:]):
            L.append(txt(24, py - 22 + 16 * i, t, MUTE, "start", 12))
    r = 690
    L.append(ln(r - 10, 148, r + 26, 148, ACC, 1.4))
    L.append(txt(r + 32, 152, "exists", ACC, "start", 12))
    L.append(txt(r + 32, 168, "census and detections,", MUTE, "start", 12))
    L.append(txt(r + 32, 184, "handed over as fc-interface v1.0.0", MUTE, "start", 12))
    L.append(ln(r - 10, 228, r + 26, 228, INK2, 1.1, "5 4"))
    L.append(txt(r + 32, 232, "built, not delivered", INK2, "start", 12))
    L.append(txt(r + 32, 248, "electrical states", MUTE, "start", 12))
    L.append(ln(r - 10, 290, r + 26, 290, MUTE, 1.1, "2 4"))
    L.append(txt(r + 32, 294, "proposed", INK2, "start", 12))
    L.append(txt(r + 32, 310, "design options and", MUTE, "start", 12))
    L.append(txt(r + 32, 326, "decisions as inputs", MUTE, "start", 12))
    L.append(txt(r + 20, 392, "×", INK, "middle"))
    L.append(txt(r + 32, 392, "never: the census", INK2, "start", 12))
    L.append(txt(r + 32, 408, "does not show the", MUTE, "start", 12))
    L.append(txt(r + 32, 424, "low-voltage network", MUTE, "start", 12))
    L.append(txt(24, H - 30, "one invented block, three layers of the same place", MUTE, "start", 12))
    L.append(txt(24, H - 14, "the network is drawn as Solar City models it, not read from the census", MUTE, "start", 12))
    b += L
    return svg(W, H, "Exploded axonometric of one invented urban block in three layers: Permutation City's built and open space "
               "and site conditions, Solar City's rooftop solar and low-voltage network, and Feedback City's observation, decisions "
               "and coordination. Only the census and detections cross between layers today; electrical states are built but not "
               "delivered; design options and decisions are proposed.", b, "Edges from programme/PROGRAMME_MAP.md (13 Dec 2026).")


# ============================================================ chapter 07: towards a physical loop (proposed)
def fig_testbed():
    W, H = 960, 780
    A = Axo(310, 600, 3.2, 1.0, ax=9, ay=38)
    BW, BD = 118, 34
    b = []
    zs = {"bench": 0, "agents": 150, "comms": 260, "decide": 360, "people": 460}
    nodes_x = [30, 52, 74, 96]
    # vertical alignment lines through the layers, from each node
    for x in nodes_x:
        a, c = A.P(x, 17, 0), A.P(x, 17, 460)
        b.append(ln(a[0], a[1], c[0], c[1], LINE, 0.8, "1 4"))
    # ---- the bench, LAB01 as designed (nothing bought)
    b.append(A.plane(0, 0, BW, BD, z=0, fill=PAPER2, stroke=INK, w=1.1))
    b.append(A.line3((6, 30, 0), (114, 30, 0), stroke=INK, w=2.2))                      # return bus
    items = [("supply", 4, 8, 12, 12, 8), ("pv", 104, 8, 10, 12, 8), ("mcu", 40, 26, 10, 6, 2), ("laptop", 60, 25, 16, 7, 1)]
    b.append(A.line3((16, 14, 3), (104, 14, 3), stroke=INK, w=1.6))                        # the feeder
    for (n, x, y, w, d, h) in items[:2]:
        b.append(A.box(x, y, 0, w, d, h, sw=1))
    seg = [(18, 24), (41, 47), (63, 69), (85, 91)]
    for i, (sa, sb) in enumerate(seg):
        b.append(A.box(sa, 12.5, 2, sb - sa, 3, 2, sw=0.9))
        x = nodes_x[i]
        b.append(A.line3((x, 14, 3), (x, 22, 3), stroke=INK, w=1))
        b.append(A.box(x - 2, 21, 0, 4, 6, 4, sw=0.9))
    for (n, x, y, w, d, h) in items[2:]:
        b.append(A.box(x, y, 0, w, d, h, sw=0.9))
    sensors = [(15, 14), (30, 10), (74, 10), (101, 14)]
    for (x, y) in sensors:
        b.append(A.box(x - 1.5, y - 1.5, 3, 3, 3, 1.4, stroke=ACC, sw=1))
    pts = [A.P(x, y, 4.4) for (x, y) in sensors] + [A.P(45, 26, 2)]
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        b.append(ln(x1, y1, x2, y2, ACC, 0.9, "2 2"))
    # ---- proposed layers (dashed planes)
    b.append(A.plane(0, 0, BW, BD, z=zs["agents"], fill="none", stroke=MUTE, w=1, dash="5 4"))
    for x in nodes_x:
        b.append(A.box(x - 4, 12, zs["agents"], 8, 8, 3, sw=1, stroke=INK))
        b.append(A.box(x - 3, 23, zs["agents"], 6, 5, 3, sw=0.8, stroke=MUTE, dash="2 2"))
    b.append(A.plane(0, 0, BW, BD, z=zs["comms"], fill="none", stroke=MUTE, w=1, dash="5 4"))
    cp = [A.P(x, 16, zs["comms"]) for x in nodes_x]
    for i in range(4):
        b.append(circ(*cp[i], 4, PAPER, ACC, 1.2))
        for k in range(i + 1, 4):
            (x1, y1), (x2, y2) = cp[i], cp[k]
            b.append(path(f"M{x1:.1f},{y1:.1f} Q{(x1 + x2) / 2:.1f},{(y1 + y2) / 2 - 14 - 6 * (k - i):.1f} {x2:.1f},{y2:.1f}", ACC, 0.8, dash="1.5 3"))
    b.append(A.plane(0, 0, BW, BD, z=zs["decide"], fill="none", stroke=MUTE, w=1, dash="5 4"))
    dc = A.P(60, 17, zs["decide"])
    b.append(rect(dc[0] - 128, dc[1] - 15, 256, 30, fill=PAPER, stroke=INK, sw=1))
    b.append(txt(dc[0], dc[1] + 5, "verify · over-request · allocate", INK, "middle", 12))
    b.append(A.plane(0, 0, BW, BD, z=zs["people"], fill="none", stroke=MUTE, w=1, dash="5 4"))
    pc = A.P(60, 17, zs["people"])
    for i, t in enumerate(("objectives", "permissions", "override")):
        x = pc[0] - 150 + i * 104
        b.append(rect(x, pc[1] - 14, 92, 28, fill=PAPER, stroke=ACC if t == "override" else INK, sw=1))
        b.append(txt(x + 46, pc[1] + 5, t, ACC if t == "override" else INK, "middle", 12))
    # the override: a line straight down to the devices
    a = A.P(96, 16, zs["agents"] + 4)
    b.append(arrow(pc[0] + 104, pc[1] + 16, a[0], a[1] - 4, ACC, 1.1))
    # ---- labels: left, the layer and its status; right, what is in it
    L = []
    rows = [("people", zs["people"], ["people set objectives, grant", "permissions, can override"], "proposed"),
            ("decide", zs["decide"], ["decision mechanisms:", "the core of FC003a-2"], "proposed"),
            ("comms", zs["comms"], ["communication between", "local agents"], "proposed"),
            ("agents", zs["agents"], ["a microcontroller per node;", "switchable loads, storage"], "proposed, beyond LAB01"),
            ("bench", 0, ["LAB01, by Solar City:", "12 V DC, current-limited"], "designed · nothing bought")]
    for key, z, lines, status in rows:
        x, y = A.P(0, BD, z)
        L.append(txt(24, y - 26, status, ACC if "proposed" in status else INK, "start", 12))
        for i, t in enumerate(lines):
            L.append(txt(24, y - 9 + i * 15, t, MUTE, "start", 12))
    L.append(leader(*A.P(10, 14, 8), 700, 482, ["main supply", "stands in for the transformer"]))
    L.append(leader(*A.P(52, 14, 4), 700, 536, ["four 0.27 Ω segments", "a feeder, at bench scale"]))
    L.append(leader(*A.P(74, 24, 4), 700, 590, ["47 Ω loads"]))
    L.append(leader(*A.P(109, 14, 8), 700, 630, ["second supply", "a PV-like injection, via a diode"]))
    L.append(leader(*A.P(74, 10, 4.4), 700, 430, ["INA228 sensors on one I²C bus,", "an Arduino and a laptop logging"], stroke=ACC))
    L.append(leader(*A.P(96, 25, zs["agents"] + 3), 700, 330, ["dashed: storage or a", "switchable load (not in LAB01)"]))
    L.append(txt(24, H - 12, "proposed research · nothing here has been bought, built or measured · LAB01 has no battery and no mains circuit", MUTE, "start", 12))
    b += L
    return svg(W, H, "Exploded technical drawing of a proposed extra-low-voltage testbed. At the bottom, Solar City's LAB01 bench "
               "design: a 12 volt, current-limited DC model of a four-segment feeder with loads, a PV-like injection and four sensors "
               "logged by a microcontroller; designed, nothing bought. Above it, proposed layers: a microcontroller agent per node, "
               "communication between them, the coordination mechanisms, and people who set objectives, grant permissions and "
               "can override.", b, "Bench from solar-city docs/sensing/LAB01_EXPERIMENT.md (20a4d2b); upper layers proposed by Feedback City.")


def fig_physical(step):
    W, H = 300, 210
    b = []
    y = 150
    xs = [70, 130, 190, 250]
    b.append(rect(14, y - 14, 26, 28, fill=PAPER2, stroke=INK, sw=1))
    b.append(ln(40, y, 262, y, INK, 1.6))
    for i, x in enumerate(xs):
        b.append(ln(x, y, x, y + 22, INK, 1))
        b.append(rect(x - 9, y + 22, 18, 14, fill=PAPER, stroke=INK, sw=1))
    if step >= 1:
        for x in xs:
            b.append(circ(x, y, 3.2, PAPER, ACC, 1.2))
        if step == 1:
            for x in xs:
                b.append(arrow(x, y - 8, x, y - 38, ACC, 0.9, "2 2", 5))
            b.append(txt(150, y - 48, "readings: voltage, current", ACC, "middle", 12))
    if step >= 2:
        for x in xs:
            b.append(rect(x - 8, y - 46, 16, 16, fill=PAPER, stroke=INK, sw=1))
            b.append(ln(x, y - 30, x, y - 4, MUTE, 0.8, "1 2"))
        if step == 2:
            for a, c in zip(xs, xs[1:]):
                b.append(path(f"M{a + 8},{y - 46} Q{(a + c) / 2},{y - 76} {c - 8},{y - 46}", ACC, 0.9, dash="1.5 3"))
            b.append(path(f"M{xs[0] + 8},{y - 46} Q{(xs[0] + xs[3]) / 2},{y - 116} {xs[3] - 8},{y - 46}", ACC, 0.9, dash="1.5 3"))
            b.append(txt(150, 20, "local agents exchange offers", ACC, "middle", 12))
    if step == 3:
        b.append(rect(xs[2] - 12, y + 40, 24, 12, fill="none", stroke=INK, sw=1, dash="2 2"))
        b.append(txt(xs[2], y + 66, "storage", MUTE, "middle", 11))
        b.append(txt(xs[3], y + 66, "solar", MUTE, "middle", 11))
        for a, c in ((xs[3] - 6, xs[2] + 6), (xs[2] - 6, xs[1] + 6), (xs[1] - 6, xs[0] + 6)):
            b.append(arrow(a, y - 10, c, y - 10, ACC, 1.3, size=5))
        b.append(txt(150, 72, "energy moves where it is needed", ACC, "middle", 12))
    if step == 4:
        b.append(rect(40, 14, 220, 30, fill=PAPER, stroke=INK, sw=1))
        b.append(txt(150, 34, "objectives · permissions", INK, "middle", 12))
        b.append(arrow(xs[1], 44, xs[1], y - 50, ACC, 1.2))
        b.append(txt(xs[1] + 6, 76, "override", ACC, "start", 12))
        b.append(path(f"M{xs[3] + 14},{y - 40} C{xs[3] + 40},{y - 90} {xs[3] + 30},{40} {262},{30}", MUTE, 0.9, dash="2 3"))
        b.append(arrowhead(262, 30, math.pi, MUTE))
        b.append(txt(250, 92, "results", MUTE, "end", 11))
        b.append(txt(250, 106, "reported back", MUTE, "end", 11))
    names = {1: "distributed sensing", 2: "local agents talking", 3: "physical exchanges", 4: "people in the loop"}
    return svg(W, H, f"Proposed physical loop, {names[step]}: a small feeder with four nodes. Proposed, not built.", b)


def main():
    if "--cover" in sys.argv:
        # the card cover: the society drawing without its labels, written outside the site for rasterising
        # (rendered in the page's light colours at 1200 x 800, then saved as 00.jpg, c1-f.jpg and c1.jpg)
        Path(sys.argv[-1]).write_text(fig_society_axo(bare=True), encoding="utf-8")
        return
    write("fig-society-axo.svg", fig_society_axo())
    try:
        write("fig-society-month.svg", fig_society_month(sim_month()))
    except ImportError as e:
        print("skipped fig-society-month.svg (run with the simulation's .venv):", e)
    w = observe_world()
    for s in range(1, 7):
        write(f"fig-observe-{s}.svg", fig_observe(w, s))
    d = dpreset()
    write("fig-mechanism.svg", fig_mechanism(d))
    write("fig-mechanism-v.svg", fig_mechanism(d, narrow=True))
    write("fig-vr.svg", fig_vr(d))
    write("fig-vr-v.svg", fig_vr(d, narrow=True))
    write("fig-evolution.svg", fig_evolution())
    write("fig-frag-qd.svg", fig_frag_qd())
    write("fig-frag-leak.svg", fig_frag_leak())
    write("fig-programme-axo.svg", fig_programme_axo())
    write("fig-testbed.svg", fig_testbed())
    for s in range(1, 5):
        write(f"fig-physical-{s}.svg", fig_physical(s))


if __name__ == "__main__":
    main()
