---
title: Permutation City
subtitle: How differently would we design our cities if we were to begin with an understanding of their ecological systems?
question: Exploring how urban form could emerge from the ecological conditions of a place.
desc: generative design with nature · five indian sites
topics: [water, buildings, mobility]
size: lg
offset: ""
qsize: 21px
fig: fig.05 · one generated plan, bengaluru
role: Research · Computational design · Code
period: 2026, ongoing
context: Five Indian sites · Bengaluru's tank cascade as the demo
status: Live · Ongoing
live: true
# The repo's first commit is 15 October 2026; the earlier version of the story (/classic) is older.
date: 2026-10-15
card: M
# Every figure is a screenshot of the live workbench, 28 October 2026, Bengaluru, run number 1
# (15 generations of 30), taken headless at 1600x1000 and cropped; picks in images/_picks/permutation-city/.
thumb: /assets/projects/permutation-city/00.jpg
thumbw: 840
thumbh: 810
covers:
  - { t: /assets/projects/permutation-city/c1.jpg, f: /assets/projects/permutation-city/c1-f.jpg, w: 810, h: 810 }
  - { t: /assets/projects/permutation-city/c2.jpg, f: /assets/projects/permutation-city/c2-f.jpg, w: 844, h: 844 }
  - { t: /assets/projects/permutation-city/c3.jpg, f: /assets/projects/permutation-city/c3-f.jpg, w: 844, h: 844 }
  - { t: /assets/projects/permutation-city/c4.jpg, f: /assets/projects/permutation-city/c4-f.jpg, w: 810, h: 810 }
  - { t: /assets/projects/permutation-city/c5.jpg, f: /assets/projects/permutation-city/c5-f.jpg, w: 832, h: 832 }
# The one place the address lives. It may move to permutation.raghavkohli.xyz; change `href` here
# and the (live) row and the outcome link both follow (`*url` below is a YAML alias of it).
tool:
  href: &url "https://permutationcity.vercel.app/"
  label: the story
  also:
    - { path: "workbench?site=bengaluru-cascade", label: "the workbench" }
lead: "Permutation City reads a real site before it designs anything on it: the water, the ground, the heat and the wind. That reading, together with the local bye-laws, becomes a set of rules, and only then are streets, shared ground, blocks and buildings generated. An evolutionary search breeds the designs and tests each one against a 100-year rain, high-end sea-level rise and a heatwave. Much of it picks up from two studios at CEPT: Generative Techniques, where I first wrote a neighbourhood as rules, and Water Urbanism, where we drew the water before the city. I am less interested in an ideal plan than in what possibilities a site allows, and what each one costs."
next: Generative Techniques · a neighbourhood as rules, not a plan
open: { src: /assets/projects/permutation-city/01.jpg, w: 1600, h: 1000, fig: fig.01, cap: "The workbench during a run. Generation 10 of 15 on the Bengaluru tank cascade: the best design so far on the map, its five scores on the right, the three best so far under it, and the designs kept from an earlier run in the pen along the bottom." }
chapters:
  - n: "00"
    name: the question
    title: Designing with the ecological conditions of a place
  - n: "01"
    name: site
    title: Understanding the site
    side: left
    plates:
      - { src: /assets/projects/permutation-city/02.jpg, w: 730, h: 510, fig: fig.02, cap: "McHarg's layer cake, as a stack. Ground, water, green and the city today, each a map of the same 240 hectares, lifted apart so they can be read one over another." }
      - { src: /assets/projects/permutation-city/03.jpg, w: 860, h: 810, fig: fig.03, cap: "Water, flow, valleys, ridges. The Haralur to Saul Kere cascade: four tanks in a row, the flow lines traced over the whole upstream catchment, and the valleys that carry the water from one tank to the next." }
  - n: "02"
    name: rules
    title: Translating ecological conditions into design rules
    plates:
      - { src: /assets/projects/permutation-city/04.jpg, w: 1600, h: 1000, fig: fig.04, cap: "Twelve rules sort the ground into three kinds. 83 hectares never built (the lake buffer, 28 hectares at the 30 m the law asks, 83 at the 75 m chosen here), 91 built with limits (valleys, rain hollows, a breeze edge along the water, existing trees), 149 free to design. Change a number and the map follows." }
  - n: "03"
    name: streets
    title: Generating street networks
    side: left
    plates:
      - { src: /assets/projects/permutation-city/06.jpg, w: 840, h: 810, fig: fig.05, cap: "One generated plan. Primary streets of 18 m, secondary streets of 12 m found by merging routes on a cost surface over the ground, and local streets of 9, 7.5 or 6 m following tensor fields drawn from the land; the tanks and their buffers left whole. The block in orange is the one massed in fig.11." }
      - { src: /assets/projects/permutation-city/08.jpg, w: 844, h: 900, fig: fig.06, cap: "Street frontages. Active, with shops at the ground floor, on the main routes; residential; a green edge on the parks; a lake edge on the water." }
  - n: "04"
    name: shared ground
    title: Allocating land for collective use
    plates:
      - { src: /assets/projects/permutation-city/07.jpg, w: 844, h: 900, fig: fig.07, cap: "Shared ground, 46 % of the land in this design. Parks reserved first, fourteen squares at the important junctions. By the tool's own walking measure, all of the plan is within reach of a park and a neighbourhood park, and most of it has green at the doorstep." }
  - n: "05"
    name: building types
    title: Generating blocks and buildings
    side: left
    plates:
      - { src: /assets/projects/permutation-city/09.jpg, w: 844, h: 900, fig: fig.08, cap: "Building types, read through Spacematrix. 18 courtyard blocks, 89 perimeter blocks, 56 of row housing, no podium with towers in this design; a density of 2.00 asked, 1.80 given." }
  - n: "06"
    name: the search
    title: Evaluating spatial configurations
    plates:
      - { src: /assets/projects/permutation-city/10.jpg, w: 664, h: 760, fig: fig.09, cap: "Trade-offs between every pair of scores. Each square plots one score against another, better towards the top and right: flood storage, heat, embodied carbon, daylight and human scale. Ringed, the designs nothing else beats on every count." }
  - n: "07"
    name: the brief
    title: When the brief doesn't fit
    side: left
    plates:
      - { src: /assets/projects/permutation-city/05.jpg, w: 1600, h: 1000, fig: fig.10, cap: "The Brief step in the workbench. The brief asks for 591 hectares of floor area; the rules allow 181, so the designs aim for 181 and 69 % of the brief can't fit, on 240 hectares of design ground and a 150 mm design storm." }
  - n: "08"
    name: limitations
    title: Understanding trade-offs and limitations
  - n: "09"
    name: the workbench
    title: Changing the rules and seeing what follows
    plates:
      - { src: /assets/projects/permutation-city/11.jpg, w: 1320, h: 908, fig: fig.11, cap: "Massing for one block in 3D. Block 123, 0.57 hectares and six plots: buildings bred inside the envelope the setbacks and height limits make, scored on winter sun, hot-season shade, sky view and the wind they block, beside the existing buildings in grey." }
outcome:
  built: "A working tool, live: a Python pipeline that fetches and layers a site's data, a TypeScript engine that turns it into rules, streets, shared ground, building types and massing, an evolutionary search (NSGA-II and MAP-Elites) with a set of climate shocks, and a web workbench to run it. Five Indian sites. The research, the computational design and the code are mine."
  next: "The comparison this page is built around has not been reported yet: a plan generated from the land against the plan the same bye-laws give when plots come first, with the floor area given up stated beside the losses avoided. Until it is, the claim stays a hypothesis. More recent work has turned to smaller, focused briefs, starting with the Yamuna's edge between Agra Fort and the Taj."
  link: { lbl: live, label: "Open Permutation City", href: *url }
cites:
  - { a: "McHarg, I.L. (Penn)", y: 1969, t: "Design with Nature", in: "Natural History Press" }
  - { a: "Spirn, A.W. (Harvard)", y: 1984, t: "The Granite Garden: Urban Nature and Human Design", in: "Basic Books" }
  - { a: "Hillier, B. and Hanson, J. (UCL)", y: 1984, t: "The Social Logic of Space", in: "Cambridge University Press", href: "https://doi.org/10.1017/CBO9780511597237" }
  - { a: "Deb, K., Pratap, A., Agarwal, S. and Meyarivan, T. (IIT Kanpur)", y: 2002, t: "A fast and elitist multiobjective genetic algorithm: NSGA-II", in: "IEEE Transactions on Evolutionary Computation 6(2)", href: "https://doi.org/10.1109/4235.996017" }
  - { a: "Chen, G., Esch, G., Wonka, P., Müller, P. and Zhang, E. (Oregon State, Arizona State)", y: 2008, t: "Interactive procedural street modeling", in: "ACM Transactions on Graphics 27(3), SIGGRAPH 2008", href: "https://doi.org/10.1145/1360612.1360702" }
  - { a: "Otto, F. (Stuttgart)", y: 2009, t: "Occupying and Connecting: Thoughts on Territories and Spheres of Influence with Particular Reference to Human Settlement", in: "Edition Axel Menges" }
  - { a: "Berghauser Pont, M. and Haupt, P. (TU Delft)", y: 2010, t: "Spacematrix: Space, Density and Urban Form", in: "NAi Publishers" }
  - { a: "Mouret, J.-B. and Clune, J. (Pierre and Marie Curie, Wyoming)", y: 2015, t: "Illuminating search spaces by mapping elites", in: "arXiv:1504.04909", href: "https://arxiv.org/abs/1504.04909" }
  - { a: "Indian Roads Congress", y: 2018, t: "IRC:SP:118-2018, Manual for Planning and Development of Urban Roads and Streets", in: "Indian Roads Congress", href: "https://law.resource.org/pub/in/bis/irc/irc.gov.in.sp.118.2018.pdf" }
# the homepage card (lib/home-cards.js): its group, its place in it, the line under its name, its pictures
home:
  group: "(code & systems)"
  at: 30
  info: ["Five Indian sites", "2026–", "Computation"]
  pics:
    - { key: permutation-city, src: permutation-city/00.jpg, alt: "One generated plan for the Bengaluru site: blocks, open ground and water" }   # one generated plan, Bengaluru
---

## 00 the question

How differently would we design our cities if we began with an understanding of their ecological
systems? I have been coming back to this since Water Urbanism, where we drew the water network of
Rajgir before any street. Permutation City is my attempt to make that order computational, on real
Indian sites and under real plot rules, and to see what it changes.

The idea itself is old. Ian McHarg's *Design with Nature* laid a site out in layers and let the
land say where a city should not go; Anne Whiston Spirn's *The Granite Garden* read the city itself
as nature. What I wanted to add was a way of generating many plans from that reading, so that the
trade-offs between them become visible.

The working hypothesis is this. Under the same bye-laws and the same floor-area target, a plan
generated from the land should lose less floor area to rain, sea and heat shocks, and put more
people within a walk of green space, than the plan the same rules give when plots are laid out
first and water is handled afterwards. The floor area given back to water and green ground is part
of that comparison, and it should be stated, not hidden. The comparison has not been run to a
reported result yet, so on this page it is a hypothesis, not a finding.

## 01 site

The pipeline fetches a site's data and stacks it in layers. Terrain from FABDEM; mapped water from
Overture, OpenStreetMap and ESA WorldCover; flow lines traced over the whole upstream catchment
rather than only the site; seasonal ponds from every Sentinel-2 scene between August and October,
2019 to 2025; land surface temperature; regional wind from ERA5; the existing buildings and streets.

The main demo is the Haralur to Saul Kere tank cascade in Bengaluru: 240 hectares, gently sloping,
32 metres of relief, four tanks in a chain, each spilling into the next. Read together, the layers
describe what the land is already doing before anyone proposes anything on it.

## 02 rules

Next, the landform and the law say what is forbidden and what is constrained. From the land:
valleys, ridges, flood ground, lake and drain buffers. From the law: real plot rules, each figure
traced to a document and given a confidence level. For Bengaluru that means the Revised Master Plan
2015, the Building Bye-laws 2003 and Karnataka's lake buffer rules, which set floor-area ratio by
the width of the road a plot fronts, ground coverage by plot size, and setbacks that rise with
height.

Twelve rules sort the ground into never built, built with limits, and free to design. They are
written as numbers on the page, so a designer can disagree with a particular one, change it, and
watch the map redraw.

## 03 streets

The main streets come from a method Frei Otto used for path systems. Routes between the site's
gates and centres are laid on a cost surface over the ground and merged where they run close, so
the network bends to share a street instead of cutting across the water. Local streets follow
tensor fields drawn from the land, after Chen and colleagues' work on procedural street modelling.

Gradients, curve radii and cross-sections follow the Indian road standards, IRC:86 and IRC:SP:118:
a primary street is 18 metres, a secondary 12, a local street 9, 7.5 or 6. Each street then gets a
frontage type (active, residential, green or lake), which decides what its ground floor faces.

## 04 shared ground

Squares at the important junctions and a hierarchy of parks within walking distance are reserved
before any plot is drawn. Usually parks get whatever is left over. Here the plots get what remains
after the water and the shared ground have taken theirs.

In the design shown that comes to 46 per cent of the land. By the tool's walking measure, all of
the plan is within reach of a park and a neighbourhood park, and most of it has green at the
doorstep. That measure is the tool's own and has not been checked against how people actually walk.

## 05 building types

Each block gets a building type (courtyard, perimeter block, row housing, or podium with towers)
chosen by the density it has to carry. I read the choice through Berghauser Pont and Haupt's
Spacematrix, which treats coverage, storeys and floor-area ratio together, so a type becomes a range
of densities rather than a style.

Depths, spacings and court sizes come from the bye-laws where they say something, and are marked as
assumed where they don't.

## 06 the search

An evolutionary algorithm breeds hundreds of designs. NSGA-II keeps the ones nothing else beats on
every count; MAP-Elites keeps one of every kind. Each design is scored on five measures (flood
storage, heat, embodied carbon, daylight and human scale) and tested under three shocks: a 100-year
rain, high-end sea-level rise by 2100, and a heatwave 4.5 °C above today's.

A run of 15 generations of 30 on Bengaluru breeds 480 designs in about a minute in the browser.
There is no single best design, only a set of trade-offs, and the designer chooses the balance with
the reasons in view. It is the method of the Generative Techniques studio six years later, with
water and heat now among the scores.

## 07 the brief

In Bengaluru, once the real plot rules apply and water and green ground come first, the plans can
hold about 181 hectares of floor area. The brief asks for 591. Floor-area ratio there applies to a
plot rather than the whole site, and once streets, lake edges, valleys and parks are taken out, the
plots are a fraction of the ground.

The tool reports that gap instead of quietly overbuilding to meet the number. At the 30-metre lake
buffer the law asks for, rather than the 75 metres I chose, the site holds about 222 hectares. The
591-hectare brief is itself an assumption: a floor-area ratio of 2.0 over the design ground.

## 08 limitations

Most of what the tool measures is simulated or a proxy, and it is worth being exact about which.
The software is tested, in the sense that the rules, streets and scores do what the code says they
do. Flood storage, access to green space and the shocks are computed on the tool's own models.
Heat is a proxy: when I checked the heat model against Landsat land surface temperature, agreement
was weak at two Mumbai sites and slightly negative (r = −0.10) at Wadaj in Ahmedabad. None of it has
been compared with how a built place actually performs.

One experiment went the other way from what I expected. Growing a site in three steps (2025, 2035
and 2050), with foresight about the final year, did worse than designing it in one go. It ended
hotter on all five sites, worse on flood storage on three, and much less varied; it did better only
on the wholeness of the part actually built. I have kept it in. Growing in steps may still be a
useful way of working, as a phased plan with each phase scored in its own year, but not as a better
optimiser.

## 09 the workbench

The workbench is where all of this gets used. A designer can edit any rule, draw constraints before
a run (a green spine, a main street, a plaza, ground left unbuilt, buildings to keep), run the
search, compare the designs it keeps, follow a design's family tree, and open any block in 3D to
breed its buildings inside the envelope the rules allow.

The plan on this page is one of thousands the same rules allow. What interests me is less any one
of them than being able to see why each is the shape it is, and how much a small change in a rule
moves the outcome.
