"""
make-feedback-city-figs.py: the drawn figures for the Feedback City page
(2026-12-13, final 2026-12-14). Every figure is an inline SVG in the page's own colours (var(--ink), var(--mute),
var(--line), var(--accent), var(--paper-2)) and type (var(--hand), 13px), so it follows the light, dark
and random themes, like the Solar City figures.

    python scripts/make-feedback-city-figs.py [path-to-feedback-city-cycle-02]

Default: D:/work/feedback-city/feedback-city-cycle-02 (read only; nothing there is written).

Reads
  audit/cycle-08/claims_register.json      C-FC003a2-02 (H1) and C-FC003a2-05 numbers.h4_by_condition (H4)
  results/fc003a2/principal_raw.csv.gz               FC003a-2 principal run (frontiers)
  results/fc003a2/principal_cstar.csv                C*(eps) per family, for the cross-check

Writes, under src/assets/projects/feedback-city/
  fig-loop.svg, fig-programme.svg, fig-worlds.svg,
  fig-sequence.svg                                     diagrams, no data
  fig-h1.svg, fig-h4.svg                               audited register values [SYN]
  fig-frontiers.svg                                    principal-run frontiers [SYN], C* cross-checked
  fig-loop-v.svg, fig-h1-v.svg                         the loop and H1 recomposed for phones
No figure reads observed (environment A-C) data: those stay unpublished until Solar City confirms
redistribution.
Deterministic. The sha256 of every input is written into each data figure as an XML comment.

Frontier check, last run 2026-12-13 (inputs: principal_raw.csv.gz sha256 25856b18ddf80c00277af0cbf23f205fd778b17996a52c6380cfd6414a50d5cb,
principal_cstar.csv sha256 c3c1d0e1f550c7ca30b18987d48a5021ab31486caddf4cf073885d42a4a2b4b2): C*(1%) recomputed from the plotted points equals
principal_cstar.csv for all 12 families shown (60 scenarios each). P1 and P3: infinite in C01, C02, C11.
P2 / P5: C01 39.9075 / 39.9438; C02 39.9075 / 39.5215; C11 49.3920 / 49.3993.
"""
import hashlib
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("D:/work/feedback-city/feedback-city-cycle-02")
OUT = ROOT / "src" / "assets" / "projects" / "feedback-city"
REG = SRC / "audit" / "cycle-08" / "claims_register.json"
RAW = SRC / "results" / "fc003a2" / "principal_raw.csv.gz"
CSTAR = SRC / "results" / "fc003a2" / "principal_cstar.csv"

T = "font-family:var(--hand);font-size:13px;"


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def txt(x, y, s, fill="var(--mute)", anchor="start", extra=""):
    s = str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" style="{T}fill:{fill}{extra}">{s}</text>'


def line(x1, y1, x2, y2, stroke="var(--line)", w=1, dash=None):
    d = f";stroke-dasharray:{dash}" if dash else ""
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" style="stroke:{stroke};stroke-width:{w}{d}"/>'


def svg(w, h, label, body, comment=""):
    c = f"<!-- {comment} -->" if comment else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{label}" '
            f'class="figsvg" preserveAspectRatio="xMidYMid meet">{c}' + "".join(body) + "</svg>\n")


def arrowhead(x, y, ang, stroke="var(--ink)", size=7):
    a1, a2 = ang + math.radians(152), ang - math.radians(152)
    return (f'<path d="M{x + size * math.cos(a1):.1f},{y + size * math.sin(a1):.1f} L{x:.1f},{y:.1f} '
            f'L{x + size * math.cos(a2):.1f},{y + size * math.sin(a2):.1f}" style="fill:none;stroke:{stroke};stroke-width:1.25"/>')


def write(name, s):
    p = OUT / name
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(s, encoding="utf-8", newline="\n")
    print("wrote", p.relative_to(ROOT), len(s), "bytes")


# ---------------------------------------------------------------- the loop (diagram, no data)
def fig_loop():
    W, H = 680, 340
    cx, cy, rx, ry = 330, 160, 190, 112
    b = [f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" style="fill:none;stroke:var(--ink);stroke-width:1.25"/>']
    # the city as it is: inside the loop, reached only through observation and, afterwards, evaluation
    b.append(f'<rect x="{cx - 92}" y="{cy - 32}" width="184" height="64" style="fill:var(--paper-2);stroke:var(--mute);stroke-width:1;stroke-dasharray:5 4"/>')
    b.append(txt(cx, cy - 5, "the city as it is", "var(--ink)", "middle"))
    b.append(txt(cx, cy + 14, "never seen directly", "var(--mute)", "middle"))
    stations = [  # angle (deg, 0 = right, clockwise on screen), name, note lines
        (180, "observe", ["detections,", "reports, meters"]),
        (270, "believe", ["what the system thinks is there"]),
        (0, "decide", ["where to look,", "whom to ask"]),
        (90, "act", ["survey, verify, request"]),
    ]
    for ang, name, note in stations:
        a = math.radians(ang)
        x, y = cx + rx * math.cos(a), cy + ry * math.sin(a)
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="6" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.5"/>')
        if ang in (180, 0):
            dx, anc = (-14, "end") if ang == 180 else (14, "start")
            b.append(txt(x + dx, y - 10, name, "var(--ink)", anc))
            for i, n in enumerate(note):
                b.append(txt(x + dx, y + 8 + 16 * i, n, "var(--mute)", anc))
        elif ang == 270:
            b += [txt(x, y - 28, name, "var(--ink)", "middle"), txt(x, y - 12, note[0], "var(--mute)", "middle")]
        else:
            b += [txt(x, y + 24, name, "var(--ink)", "middle"), txt(x, y + 40, note[0], "var(--mute)", "middle")]
    for d in (225, 315, 45, 135):  # direction of travel, clockwise
        a = math.radians(d)
        x, y = cx + rx * math.cos(a), cy + ry * math.sin(a)
        tang = math.atan2(ry * math.cos(a), -rx * math.sin(a))
        b.append(arrowhead(x, y, tang))
    # the only ways in and out of the city: acting on it, and observing it
    b.append(line(cx, cy + ry - 8, cx, cy + 34, "var(--mute)", 1, "3 3"))
    b.append(line(cx - 94, cy, cx - rx + 9, cy, "var(--mute)", 1, "3 3"))
    # evaluation: afterwards, from outside the loop
    b.append(line(cx + 92, cy + 32, 512, 266, "var(--accent)", 1, "2 3"))
    b.append(txt(520, 276, "evaluate:", "var(--accent)"))
    b.append(txt(520, 292, "afterwards, against", "var(--accent)"))
    b.append(txt(520, 308, "what was there", "var(--accent)"))
    return svg(W, H, "The feedback loop: observe, believe, decide, act, around a city that is never seen directly; evaluation happens afterwards", b)


# ---------------------------------------------------------------- the loop, vertical (phones)
def fig_loop_v():
    """The same loop recomposed for a phone: a tall, narrow ellipse, so the side labels fit beside it
    inside 360 units at the page's caption size, without scrolling."""
    W, H = 360, 560
    cx, cy, rx, ry = 180, 262, 62, 178
    b = [f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" style="fill:none;stroke:var(--ink);stroke-width:1.25"/>']
    b.append(f'<rect x="{cx - 50}" y="{cy - 44}" width="100" height="88" style="fill:var(--paper-2);stroke:var(--mute);stroke-width:1;stroke-dasharray:5 4"/>')
    b.append(txt(cx, cy - 22, "the city", "var(--ink)", "middle"))
    b.append(txt(cx, cy - 5, "as it is", "var(--ink)", "middle"))
    b.append(txt(cx, cy + 17, "never seen", "var(--mute)", "middle"))
    b.append(txt(cx, cy + 33, "directly", "var(--mute)", "middle"))
    pts = [(cx, cy - ry), (cx + rx, cy), (cx, cy + ry), (cx - rx, cy)]
    for x, y in pts:
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="6" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.5"/>')
    b += [txt(cx, cy - ry - 34, "believe", "var(--ink)", "middle"), txt(cx, cy - ry - 16, "what the system thinks is there", "var(--mute)", "middle")]
    R, L = cx + rx + 12, cx - rx - 12
    b += [txt(R, cy - 30, "decide", "var(--ink)"), txt(R, cy - 12, "where to"), txt(R, cy + 4, "look,"), txt(R, cy + 20, "whom to ask")]
    b += [txt(L, cy - 30, "observe", "var(--ink)", "end"), txt(L, cy - 12, "detections,", "var(--mute)", "end"), txt(L, cy + 4, "reports,", "var(--mute)", "end"), txt(L, cy + 20, "meters", "var(--mute)", "end")]
    b += [txt(cx, cy + ry + 24, "act", "var(--ink)", "middle"), txt(cx, cy + ry + 42, "survey, verify, request", "var(--mute)", "middle")]
    for d in (225, 315, 45, 135):
        a = math.radians(d)
        x, y = cx + rx * math.cos(a), cy + ry * math.sin(a)
        tang = math.atan2(ry * math.cos(a), -rx * math.sin(a))
        b.append(arrowhead(x, y, tang))
    b.append(line(cx, cy + ry - 8, cx, cy + 46, "var(--mute)", 1, "3 3"))
    b.append(line(cx - 52, cy, cx - rx + 9, cy, "var(--mute)", 1, "3 3"))
    # evaluation, afterwards, from outside the loop (lower right)
    b.append(line(cx + 50, cy + 44, cx + 118, cy + 132, "var(--accent)", 1, "2 3"))
    for i, s in enumerate(["evaluate:", "afterwards,", "against what", "was there"]):
        b.append(txt(W - 4, cy + 150 + 16 * i, s, "var(--accent)", "end"))
    return svg(W, H, "The feedback loop: observe, believe, decide, act, around a city that is never seen directly; evaluation happens afterwards", b)


# ---------------------------------------------------------------- three projects (diagram, no data)
def fig_programme():
    W, H = 680, 300
    b = []
    boxes = {  # x, y, w, h, title, line 2, line 3
        "sc": (0, 40, 200, 92, "Solar City", "what is on the roofs", "census, detectors"),
        "fc": (240, 40, 200, 92, "Feedback City", "deciding with what", "is partly known"),
        "pc": (480, 40, 200, 92, "Permutation City", "spatial form,", "generated from a site"),
    }
    for k, (x, y, w, h, t1, t2, t3) in boxes.items():
        st = "stroke:var(--ink);stroke-width:1.5" if k == "fc" else "stroke:var(--ink);stroke-width:1"
        b.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" style="fill:var(--paper);{st}"/>')
        b += [txt(x + 14, y + 28, t1, "var(--ink)", extra=";font-weight:500"), txt(x + 14, y + 52, t2), txt(x + 14, y + 70, t3)]
    # E1, exists: census and detections, fc-interface v1.0.0
    b.append(line(200, 70, 238, 70, "var(--ink)", 1.5)); b.append(arrowhead(238, 70, 0))
    # E4, built not delivered: electrical states
    b.append(line(200, 104, 238, 104, "var(--mute)", 1, "4 4")); b.append(arrowhead(238, 104, 0, "var(--mute)"))
    # E10/E11, proposed: option sets, decision log
    b.append(line(480, 86, 442, 86, "var(--mute)", 1, "4 4")); b.append(arrowhead(442, 86, math.pi, "var(--mute)"))
    # legend rows
    y0 = 170
    b.append(line(10, y0, 50, y0, "var(--ink)", 1.5))
    b.append(txt(62, y0 + 4, "exists: census and detections, fc-interface v1.0.0", "var(--ink)"))
    b.append(line(10, y0 + 26, 50, y0 + 26, "var(--mute)", 1, "4 4"))
    b.append(txt(62, y0 + 30, "built in Solar City, not delivered: electrical states"))
    b.append(line(10, y0 + 52, 50, y0 + 52, "var(--mute)", 1, "4 4"))
    b.append(txt(62, y0 + 56, "proposed: design options and decisions as inputs"))
    b.append(txt(30, y0 + 86, "×", "var(--accent)", "middle", ";font-size:16px"))
    b.append(txt(62, y0 + 82, "never: the census does not show the low-voltage network", "var(--accent)"))
    return svg(W, H, "Feedback City between Solar City and Permutation City: one connection exists, the others are planned or proposed", b)


# ---------------------------------------------------------------- the sequence (diagram, no data)
def fig_sequence():
    W, H = 680, 170
    st = [
        ("a society", ["simulation,", "ledger"], "assumed data", False),
        ("observing", ["FC001–FC002b"], "one real site", False),
        ("coordinating", ["FC003a,", "FC003a-2"], "synthetic", False),
        ("a physical loop", ["a bench model,", "then FC003b"], "proposed", True),
    ]
    bw, gap = 152, 24
    b = []
    for i, (name, lines, world, prop) in enumerate(st):
        x = i * (bw + gap) + 2
        d = ";stroke-dasharray:4 4" if prop else ""
        col = "var(--mute)" if prop else "var(--ink)"
        b.append(f'<rect x="{x}" y="10" width="{bw}" height="116" style="fill:none;stroke:{col};stroke-width:1{d}"/>')
        b.append(txt(x + 12, 34, f"0{i + 1}", "var(--accent)"))
        b.append(txt(x + 12, 56, name, "var(--ink)" if not prop else "var(--mute)", extra=";font-weight:500"))
        for j, l in enumerate(lines):
            b.append(txt(x + 12, 78 + 16 * j, l))
        b.append(txt(x + 12, 152, world, "var(--accent)" if prop else "var(--mute)"))
        if i < len(st) - 1:
            ax = x + bw + 3
            dash = "4 4" if st[i + 1][3] else None
            b.append(line(ax, 68, ax + gap - 6, 68, "var(--mute)" if dash else "var(--ink)", 1.25, dash))
            b.append(arrowhead(ax + gap - 6, 68, 0, "var(--mute)" if dash else "var(--ink)"))
    return svg(W, H, "The sequence of the research: a simulated society, observing one real site, coordinating in a synthetic model, and a proposed physical loop", b)


# ---------------------------------------------------------------- two worlds (diagram, no data)
def fig_worlds():
    W, H = 680, 250
    b = []
    cols = [
        (10, "observed", "one real site", [("A", "an imperfectly observed site"), ("B", "where to look next"), ("C", "which observations to trust")], "var(--ink)", None),
        (360, "synthetic", "a dimensionless model", [("D", "coordinating participants"), ("E", "verification or redundancy")], "var(--mute)", "4 4"),
    ]
    for x, name, sub, envs, stroke, dash in cols:
        d = f";stroke-dasharray:{dash}" if dash else ""
        b.append(f'<rect x="{x}" y="10" width="310" height="170" style="fill:none;stroke:{stroke};stroke-width:1{d}"/>')
        b.append(txt(x + 14, 36, name, "var(--ink)", extra=";font-weight:500"))
        b.append(txt(x + 14, 54, sub))
        for i, (k, t) in enumerate(envs):
            y = 86 + i * 28
            b.append(f'<rect x="{x + 14}" y="{y - 14}" width="20" height="20" style="fill:var(--paper-2);stroke:{stroke};stroke-width:1{d}"/>')
            b.append(txt(x + 24, y + 1, k, "var(--ink)", "middle"))
            b.append(txt(x + 46, y + 1, t, "var(--ink)"))
    # the wall between them
    b.append(txt(340, 98, "×", "var(--accent)", "middle", ";font-size:18px"))
    b.append(line(340, 14, 340, 80, "var(--accent)", 1)); b.append(line(340, 110, 340, 176, "var(--accent)", 1))
    b.append(txt(340, 206, "no number crosses between them; what they share is the loop:", "var(--accent)", "middle"))
    b.append(txt(340, 224, "belief, the value of looking, action, evaluation afterwards", "var(--accent)", "middle"))
    return svg(W, H, "Two worlds: observed environments A to C on one real site, synthetic environments D and E; no number is chained between them", b)


# ---------------------------------------------------------------- H1 [SYN], audited register
def fig_h1(reg):
    c = [x for x in reg["claims"] if x["id"] == "C-FC003a2-02"][0]["numbers"]
    G, (lo, hi), thr = c["G"], c["G_ci"], c["threshold"]
    W, H = 680, 118
    x0, x1, vmax = 20, 640, 0.025
    X = lambda v: x0 + (x1 - x0) * v / vmax
    b = [line(x0, 70, x1, 70, "var(--line)")]
    for v in (0, 0.005, 0.01, 0.015, 0.02, 0.025):
        b.append(line(X(v), 70, X(v), 75, "var(--line)"))
        b.append(txt(X(v), 92, f"{v * 100:.1f}%".replace(".0%", "%"), anchor="middle"))
    b.append(line(X(thr), 22, X(thr), 70, "var(--accent)", 1.5, "6 5"))
    b.append(txt(X(thr) - 8, 30, "preregistered threshold", "var(--accent)", "end"))
    b.append(line(X(lo), 54, X(hi), 54, "var(--ink)", 2))
    b.append(f'<circle cx="{X(G):.1f}" cy="54" r="4" style="fill:var(--ink)"/>')
    b.append(txt(X(hi) + 10, 50, "saving found", "var(--ink)"))
    b.append(txt(x0, 112, "lower cost of the combination than of the better single mechanism, at a 1% shortfall requirement"))
    return svg(W, H, "H1: pooled saving of combining verification and redundancy, 0.14 percent, against a preregistered 2 percent threshold", b,
               f"C-FC003a2-02 numbers G {G} CI {lo}-{hi} threshold {thr}; claims_register.json sha256 {sha(REG)}")


def fig_h1_v(reg):
    """H1 for phones: the same values on a 360-unit axis, so the 2% threshold stays on screen."""
    c = [x for x in reg["claims"] if x["id"] == "C-FC003a2-02"][0]["numbers"]
    G, (lo, hi), thr = c["G"], c["G_ci"], c["threshold"]
    W, H = 360, 168
    x0, x1, vmax = 14, 330, 0.025
    X = lambda v: x0 + (x1 - x0) * v / vmax
    b = [line(x0, 86, x1, 86, "var(--line)")]
    for v in (0, 0.01, 0.02):
        b.append(line(X(v), 86, X(v), 91, "var(--line)"))
        b.append(txt(X(v), 108, f"{v * 100:.0f}%", anchor="middle"))
    b.append(line(X(thr), 22, X(thr), 86, "var(--accent)", 1.5, "6 5"))
    b.append(txt(X(thr) - 8, 30, "preregistered", "var(--accent)", "end"))
    b.append(txt(X(thr) - 8, 46, "threshold", "var(--accent)", "end"))
    b.append(line(X(lo), 70, X(hi), 70, "var(--ink)", 2))
    b.append(f'<circle cx="{X(G):.1f}" cy="70" r="4" style="fill:var(--ink)"/>')
    b.append(txt(X(hi) + 10, 66, "saving found", "var(--ink)"))
    b.append(txt(x0, 134, "lower cost of the combination than of"))
    b.append(txt(x0, 150, "the better single mechanism, at a 1%"))
    b.append(txt(x0, 166, "shortfall requirement"))
    return svg(W, H + 4, "H1: pooled saving of combining verification and redundancy, 0.14 percent, against a preregistered 2 percent threshold", b,
               f"C-FC003a2-02 numbers G {G} CI {lo}-{hi} threshold {thr}; claims_register.json sha256 {sha(REG)}")


# ---------------------------------------------------------------- H4 [SYN], audited register
def fig_h4(reg):
    c = [x for x in reg["claims"] if x["id"] == "C-FC003a2-05"][0]["numbers"]
    rows = c["h4_by_condition"]
    assert len(rows) == 14
    short = {
        "C01_base": "base", "C02_verify_cheap": "cheap checks", "C03_verify_expensive": "expensive checks",
        "C04_redund_cheap": "cheap over-request", "C05_redund_expensive": "expensive over-request",
        "C06_reliable_reports": "near-exact reports", "C07_homogeneous_bias": "shared report bias",
        "C08_correlated_reports": "correlated report errors", "C09_no_outages": "no outages",
        "C10_group_shocks": "group outages", "C11_global_shock": "global outage",
        "C12_both_fail": "demanding, severe outage", "C14_misspecified_tails": "misspecified tails",
        "C15_limited_overrequest": "limited over-request",
    }
    W = 680; top = 46; rh = 24; H = top + rh * len(rows) + 46
    x0, x1, vmax = 262, 660, 7.0
    X = lambda v: x0 + (x1 - x0) * v / vmax
    b = []
    for v in range(0, 8):
        b.append(line(X(v), top - 10, X(v), top + rh * len(rows) - 6, "var(--line)", 1))
        b.append(txt(X(v), top + rh * len(rows) + 12, v, anchor="middle"))
    b.append(txt(x1, top + rh * len(rows) + 32, "value of one first check (model cost units)", anchor="end"))
    # legend
    b.append(f'<circle cx="{x0 + 6}" cy="14" r="4.5" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.5"/>')
    b.append(txt(x0 + 18, 18, "may not over-request", "var(--ink)"))
    b.append(f'<circle cx="{x0 + 206}" cy="14" r="4.5" style="fill:var(--accent)"/>')
    b.append(txt(x0 + 218, 18, "may over-request", "var(--accent)"))
    for i, r in enumerate(rows):
        y = top + i * rh
        code = r["condition"].split("_")[0]
        b.append(txt(10, y + 4, code, "var(--mute)"))
        b.append(txt(48, y + 4, short[r["condition"]], "var(--ink)"))
        a, z = r["voi_no_redundancy"], r["voi_redundancy"]
        b.append(line(X(z), y, X(a), y, "var(--mute)", 1.25))
        b.append(f'<circle cx="{X(a):.1f}" cy="{y}" r="4.5" style="fill:var(--paper);stroke:var(--ink);stroke-width:1.5"/>')
        b.append(f'<circle cx="{X(z):.1f}" cy="{y}" r="4.5" style="fill:var(--accent)"/>')
    return svg(W, H, "H4: the value of one first check with and without over-requesting, in each of 14 synthetic conditions, axis from zero", b,
               f"C-FC003a2-05 numbers.h4_by_condition (14 rows, verified by audit/cycle-08/verify_h4_table.py); claims_register.json sha256 {sha(REG)}")


# ---------------------------------------------------------------- frontiers [SYN], principal run
# Not the pilot frontiers in the E bundle (pilot results are never evidence: DO_NOT_CLAIM 18, 20, 26).
# The population frontier and C*(eps) are replicated line for line from fc003a2_analysis.py (frontier(),
# cstar_from_points()), the functions fc003a2_report.py used for principal_frontiers.png and
# principal_cstar.csv, in plain Python so the research tree is only read (no import, no __pycache__):
#   R_k = sum_s es / sum_s D_s ;  C_k = mean_s total_cost ;  C*(eps) = lower convex envelope at eps.
# Cross-check: C*(0.01) recomputed from the plotted points equals principal_cstar.csv for every family shown
# (asserted below, tolerance 1e-9 relative; the values are printed and written into the SVG comment).
FR_CONDS = [("C01_base", "C01 base"), ("C02_verify_cheap", "C02 cheap checks"), ("C11_global_shock", "C11 global outage")]
FR_PLANNERS = [
    ("P1_none_noredund", "neither", "var(--line)", "3", None),
    ("P3_adaptive_noredund", "verification only", "var(--mute)", "2", "5 3"),
    ("P2_redund", "over-request only", "var(--ink)", "1.75", None),
    ("P5_adaptive_redund", "both", "var(--accent)", "1.75", "2 3"),
]


def cstar_from_points(R, C, eps):  # = fc003a2_analysis.cstar_from_points
    best = math.inf
    ok = [r <= eps + 1e-15 for r in R]
    if any(ok):
        best = min(c for c, o in zip(C, ok) if o)
    for i, ri in enumerate(R):
        if ri > eps:
            for j, oj in enumerate(ok):
                if oj:
                    w = (ri - eps) / (ri - R[j])
                    best = min(best, C[i] + w * (C[j] - C[i]))
    return best


def principal_frontiers():
    import csv, gzip
    want = {c for c, _ in FR_CONDS}; pols = {p[0] for p in FR_PLANNERS}
    cell = {}   # (cond, pol, knob) -> {scenario: (es, cost)}
    D = {}      # (cond, pol, scenario) -> D
    with gzip.open(RAW, "rt", newline="") as f:
        for row in csv.DictReader(f):
            c, p = row["condition"], row["policy"]
            if c not in want or p not in pols:
                continue
            k = float(row["knob_value"]); sc = row["scenario"]
            d = cell.setdefault((c, p, k), {})
            assert sc not in d, "duplicate (knob, scenario) row"
            d[sc] = (float(row["es"]), float(row["total_cost"]))
            D.setdefault((c, p, sc), float(row["D"]))
    out = {}
    for c, _ in FR_CONDS:
        for p, *_ in FR_PLANNERS:
            knobs = sorted(k for (cc, pp, k) in cell if cc == c and pp == p)
            scen = sorted(cell[(c, p, knobs[0])])
            Dsum = sum(D[(c, p, s)] for s in scen)
            R = [sum(cell[(c, p, k)][s][0] for s in scen) / Dsum for k in knobs]
            C = [sum(cell[(c, p, k)][s][1] for s in scen) / len(scen) for k in knobs]
            out[(c, p)] = (knobs, R, C, len(scen))
    return out


def fig_frontiers():
    fr = principal_frontiers()
    ref = {}
    with open(CSTAR, newline="") as f:
        import csv
        for row in csv.DictReader(f):
            ref[(row["condition"], row["policy"])] = float(row["C*(0.01)"])
    checks = []
    for (c, p), (k, R, C, n) in fr.items():
        mine, theirs = cstar_from_points(R, C, 0.01), ref[(c, p)]
        same = (math.isinf(mine) and math.isinf(theirs)) or abs(mine - theirs) <= 1e-9 * max(1.0, abs(theirs))
        assert same, (c, p, mine, theirs)
        checks.append(f"{c}/{p} C*(1%) {mine:.4f} = csv {theirs:.4f} (n={n})")
    print("C* cross-check passed:"); print("  " + "\n  ".join(checks))
    allR = [r for (_, R, _, _) in fr.values() for r in R if r > 0]
    allC = [c for (_, _, C, _) in fr.values() for c in C]
    W, H = 680, 330
    pw, ph, gap, x0, y0 = 190, 210, 28, 44, 62
    xmin, xmax = math.log10(min(allR) * 0.8), math.log10(max(allR) * 1.25)
    ymax = 20.0 * math.ceil(max(allC) / 20.0)
    b = []
    lx = 44
    for k, (_, name, col, w, dash) in enumerate(FR_PLANNERS):
        if k:
            lx += 32 + len(FR_PLANNERS[k - 1][1]) * 7.8 + 26
        d = f";stroke-dasharray:{dash}" if dash else ""
        b.append(f'<line x1="{lx}" y1="14" x2="{lx + 26}" y2="14" style="stroke:{col};stroke-width:{w}{d}"/>')
        if FR_PLANNERS[k][0] in ("P1_none_noredund", "P3_adaptive_noredund"):  # the legend shows the end marker too
            b.append(f'<circle cx="{lx + 26}" cy="14" r="3.5" style="fill:var(--paper);stroke:{col};stroke-width:1.75"/>')
        b.append(txt(lx + 32, 18, name, "var(--ink)"))
    for ci, (cond, title) in enumerate(FR_CONDS):
        px = x0 + ci * (pw + gap)
        X = lambda v: px + pw * (xmax - math.log10(max(v, 10 ** xmin))) / (xmax - xmin)  # reversed: more reliable to the right
        Y = lambda v: y0 + ph - ph * v / ymax
        b.append(txt(px, y0 - 14, title, "var(--ink)"))
        for v in range(0, int(ymax) + 1, 20):
            b.append(line(px, Y(v), px + pw, Y(v), "var(--line)", 1))
            if ci == 0:
                b.append(txt(px - 8, Y(v) + 4, v, anchor="end"))
        for v, lab in ((0.1, "10%"), (0.01, "1%"), (0.001, "0.1%")):
            if xmin <= math.log10(v) <= xmax:
                b.append(txt(X(v), y0 + ph + 18, lab, anchor="middle"))
        b.append(line(X(0.01), y0 - 4, X(0.01), y0 + ph, "var(--accent)", 1, "6 5"))
        for key, _, col, w, dash in FR_PLANNERS:
            k, R, C, _ = fr[(cond, key)]
            pts = sorted(((X(r), Y(c)) for r, c in zip(R, C) if r > 0), key=lambda t: t[0])
            d = f";stroke-dasharray:{dash}" if dash else ""
            path = " ".join(("M" if i == 0 else "L") + f"{x:.1f},{y:.1f}" for i, (x, y) in enumerate(pts))
            b.append(f'<path d="{path}" style="fill:none;stroke:{col};stroke-width:{w}{d}"/>')
            if key in ("P1_none_noredund", "P3_adaptive_noredund"):  # where a planner that cannot over-request levels off
                x, y = pts[-1]
                b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.5" style="fill:var(--paper);stroke:{col};stroke-width:1.75"/>')
    b.append(txt(x0 + 3 * pw + 2 * gap, y0 + ph + 40, "expected shortfall, share of requirement (log; more reliable to the right)", anchor="end"))
    cy = y0 + ph / 2
    b.append(f'<text x="12" y="{cy:.1f}" text-anchor="middle" transform="rotate(-90 12 {cy:.1f})" style="{T}fill:var(--mute)">cost (model units)</text>')
    comment = ("principal run, 60 held-out scenarios per condition; frontier and C* as fc003a2_analysis.py; "
               f"principal_raw.csv.gz sha256 {sha(RAW)}; principal_cstar.csv sha256 {sha(CSTAR)}; C* cross-check: "
               + "; ".join(checks))
    return svg(W, H, "Cost against expected shortfall for four planners in three synthetic conditions, principal run", b, comment)


def main():
    reg = json.loads(REG.read_text())
    write("fig-loop.svg", fig_loop())
    write("fig-loop-v.svg", fig_loop_v())
    write("fig-programme.svg", fig_programme())
    write("fig-sequence.svg", fig_sequence())
    write("fig-worlds.svg", fig_worlds())
    write("fig-h1.svg", fig_h1(reg))
    write("fig-h1-v.svg", fig_h1_v(reg))
    write("fig-h4.svg", fig_h4(reg))
    write("fig-frontiers.svg", fig_frontiers())


if __name__ == "__main__":
    main()
