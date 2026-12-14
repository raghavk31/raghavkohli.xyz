"""The homepage gallery's pictures (homepage refinement, 2026-12-08).

    python scripts/make-home-images.py

Each project's picture on the homepage is one of its own figures, chosen for the gallery (not always the
card's `thumb`): src/_data/homeGallery.js names them by key. This writes, for each key in PICKS,
src/assets/home/<key>-640.jpg and, if the source is wide enough, <key>-1280.jpg, and lists every key's
size in src/_data/homeImages.json so the page can reserve each picture's box before it loads.

Nothing is drawn or generated: a pick is resized, and at most windowed to a box of its own page
(`box` = left, top, right, bottom as fractions) when the figure sits on half of a two-page spread.
To change a project's picture, change its line here, run this, and commit the new files.
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "assets" / "projects"
OUT = ROOT / "src" / "assets" / "home"
DATA = ROOT / "src" / "_data" / "homeImages.json"
WIDTHS = (640, 1280)

# key: (source under src/assets/projects, box or None). Its alt text is in ALT below.
PICKS = {
    "resilience-ai":          ("resilience-ai/00.jpg", (0, .3, 1, 1)),   # sky cut: the water and the crop fill the card            # floodwater in a field by the Ghaghara, Bahraich, 18 Aug 2026
    "growing-up":             ("growing-up-in-cities/map-4.jpg", (.30, .16, .86, .58)),   # Udaipur: circles around schools, and what the streets reach
    "feedback-city":          ("feedback-city/00.jpg", None),            # the reference society, drawn (an illustration, 14 Dec 2026)
    "solar-city-1":           ("solar-city/home-network.jpg", None),     # a synthetic LV network, drawn (15 Dec 2026)
    "solar-city-2":           ("solar-city/detect-1.jpg", None),         # a panel the census missed and a model found
    "solar-city-3":           ("solar-city/home-records.jpg", None),     # the network beside a wrong record of it
    "permutation-city":       ("permutation-city/00.jpg", None),         # one generated plan, Bengaluru
    "climate-code":           ("climate-code/01.jpg", None),             # the 150 m city grid: buildings, Bengaluru
    "plans-ahmedabad":        ("ahmedabad-crcap/00.jpg", None),          # feel-like temperature, May 2021
    "plans-vadodara":         ("vadodara-crcap/15.jpg", (0.5, 0, 1, 1)), # the map page of a spread
    "plans-surat":            ("surat-crcap/00.jpg", None),
    "loss-and-damage":        ("loss-and-damage/00.jpg", None),          # the exploded drawing: the layers above the ground (make-loss-and-damage.py)
    "gcap":                   ("gcap/00.jpg", None),
    "state-of-cities":        ("state-of-cities/00.jpg", None),
    "urban-greening":         ("urban-greening/24.jpg", None),           # an aerial from the policy book
    "koliwadas":              ("koliwadas/00.jpg", None),
    "perspectives":           ("perspectives/cover-2400.jpg", None),     # a field of the maps drawn for conversations (make-perspectives-cover.py)
    "living-heritage":        ("living-heritage/04.jpg", None),          # the workshop with Ambli's children
    "rebel-bodies":           ("rebel-bodies/06.jpg", None),             # Bhadra, the market crowd
    "urban-performances":     ("urban-performances/00.jpg", None),
    "generative-techniques":  ("generative-techniques/00.jpg", None),
    "water-urbanism":         ("water-urbanism/00.jpg", None),
    "one-is-to-one":          ("one-is-to-one/14.jpg", None),            # the tower, built
    "eco-machine":            ("eco-machine/00.jpg", None),
    "utopias":                ("utopias/00.jpg", None),
    "majuli":                 ("majuli/00.jpg", None),
    "pune-metro":             ("pune-metro/00.jpg", None),
}


# what each picture shows, for its alt text (kept to what is visible; the link is named by the title)
ALT = {
    'resilience-ai': 'Young crop standing in floodwater in a field by the Ghaghara, Bahraich, the wide river beyond under a grey sky',
    'growing-up': 'A map of Udaipur: pale circles drawn around each school, and inside them the darker, smaller areas that can be reached along the streets',
    'feedback-city': "Drawing of the simulated housing society: eight towers with rooftop solar, shared services on the ground, and each meter linked to one coordinator",
    'solar-city-1': 'Drawing of a synthetic low-voltage network: a 100 kVA transformer, two feeders and 50 customers by phase, 12 with rooftop PV',
    'solar-city-2': 'A roof in Singh Nagar, Vijayawada, from above, a detection circled: a panel the hand census had missed',
    'solar-city-3': 'The same synthetic network beside a wrong record of it: far-end customers missing and customers on the wrong phase',
    'permutation-city': 'One generated plan for the Bengaluru site: blocks, open ground and water',
    'climate-code': 'Central Bengaluru drawn as a 150 m grid, each cell shaded blue by its floor area, with the main roads and rail over it',
    'plans-ahmedabad': 'Ahmedabad: feel-like temperature by ward, May 2021',
    'plans-vadodara': 'Vadodara: flood-prone areas mapped ward by ward',
    'plans-surat': 'Surat: every hazard against every fragile system, by zone',
    'loss-and-damage': 'An exploded drawing of a city: coloured building volumes, a land use plan and a mobility network lifted off a block of towers, river and forest',
    'gcap': 'Langkawi, Malaysia: land use, 2022',
    'state-of-cities': 'Cities at crossroads: a strip of drawn city scenes from the State of Cities report',
    'urban-greening': 'The Ahmedabad riverfront promenade and its terraced garden, from above',
    'koliwadas': 'Worli Koliwada drawn as a commons, the fishing village at the tip of the peninsula',
    'perspectives': 'A field of overlapping diagrams, each one a map drawn for a single conversation: circles, cycles, scales, grids and rings in soft colours',
    'living-heritage': 'Children of Ambli sitting in a circle at a workshop',
    'rebel-bodies': 'Bhadra plaza as a fairground: the market crowd seen from above',
    'urban-performances': 'The screen: a face projected large on a cloth hung between old walls, in black and white',
    'generative-techniques': 'Density as a rule: attractor points and their circles of influence over the site in north Ahmedabad',
    'water-urbanism': 'Rajgir across the centuries: the plan drawn over the aahar-pyne water system',
    'one-is-to-one': 'The small brick tower, finished, with its tile roof, on the CEPT campus',
    'eco-machine': "An illustrated view of the eco-machine along Mumbai's eastern waterfront",
    'utopias': 'A model of the housing clusters for Maan Darwaza, Surat',
    'majuli': 'A Majuli homestead, drawn in axonometric',
    'pune-metro': 'A section through a Pune Metro station',
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    sizes = {}
    for key, (rel, box) in PICKS.items():
        im = Image.open(SRC / rel).convert("RGB")
        if box:
            w, h = im.size
            im = im.crop((round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h)))
        w, h = im.size
        made = []
        for tw in WIDTHS:
            # never upscale; the smallest is always made, a larger one only if it adds a quarter or more
            if made and w < made[-1][1] * 1.25:
                break
            t = im if tw >= w else im.resize((tw, round(h * tw / w)), Image.LANCZOS)
            t.save(OUT / f"{key}-{tw}.jpg", quality=82, optimize=True, progressive=True)
            made.append([tw, min(tw, w)])
        sizes[key] = {"w": w, "h": h, "src": rel, "widths": [m[0] for m in made], "real": [m[1] for m in made], "alt": ALT[key]}
        print(key, w, h, [m[0] for m in made])
    DATA.write_text(json.dumps(sizes, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
