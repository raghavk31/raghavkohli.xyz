---
title: Generative Techniques
subtitle: A neighbourhood for 1,55,676 people in north Ahmedabad, written as a set of rules and searched with an evolutionary algorithm. My first attempt at computational urban design.
question: Can we design the rules through which a neighbourhood emerges?
desc: ahmedabad · evolutionary computation
topics: [buildings]
size: md
offset: ""
qsize: 21px
fig: fig.1 · density as a rule
role: Computational urban design · Grasshopper · Evolutionary search
period: 2020 · One semester
context: Sabarmati · North Ahmedabad · CEPT L2 studio
status: Studio
live: false
date: 2020-05-01
card: M
thumb: /assets/projects/generative-techniques/00.jpg
thumbw: 1200
thumbh: 848
covers:
  - { t: /assets/projects/generative-techniques/c1.jpg, f: /assets/projects/generative-techniques/c1-f.jpg, w: 1200, h: 848 }
  - { t: /assets/projects/generative-techniques/c2.jpg, f: /assets/projects/generative-techniques/c2-f.jpg, w: 1200, h: 848 }
  - { t: /assets/projects/generative-techniques/c3.jpg, f: /assets/projects/generative-techniques/c3-f.jpg, w: 758, h: 536 }
  - { t: /assets/projects/generative-techniques/c4.jpg, f: /assets/projects/generative-techniques/c4-f.jpg, w: 900, h: 636 }
  - { t: /assets/projects/generative-techniques/c5.jpg, f: /assets/projects/generative-techniques/c5-f.jpg, w: 1200, h: 848 }
lead: "Most of India's population growth will happen in cities that already exist, and the usual way of densifying, more floors on the same plan, uses up the open ground. In this studio we took a 1.45 sq km site beside the Sabarmati, between Gandhi Ashram and a sewage treatment plant, and instead of drawing a masterplan, tried writing the design as a set of relationships: what should be dense, what should stay quiet, what must be kept open. We then used an evolutionary algorithm to search the blocks those rules allow. Designing the system turned out to be as much of the work as designing the form."
next: Water Urbanism · the water drawn before the city
# Story and figures follow the studio portfolio, images/CEPT/Generative Techniques/
# UD2817_Kohli_Portfolio_Generative.pdf (34 spreads). 27–54 are cut from it; 00–26 were already here.
# Left out: the two Getty Images photographs of Hong Kong (spreads 10–11), and the population charts.
open: { src: /assets/projects/generative-techniques/27.jpg, w: 1777, h: 1800, fig: fig.1, tall: true, cap: "Twenty-five blocks from one procedure. The portfolio's cover: individuals from the evolutionary search, each a different result of the same rules." }
chapters:
  - n: "00"
    name: the problem
    title: Two current responses to urban growth
    pair:
      - { src: /assets/projects/generative-techniques/32.jpg, w: 1755, h: 1703, fig: fig.2, blend: true, cap: "The current response to urbanisation: unplanned growth past the existing city boundary, which brings urban sprawl." }
      - { src: /assets/projects/generative-techniques/33.jpg, w: 1800, h: 1780, fig: fig.3, blend: true, cap: "The current response to densification: floors stacked up and up on the same footprint to keep pace with the population." }
  - n: "01"
    name: site
    title: The site, and the swale through it
    side: left
    plates:
      - { src: /assets/projects/generative-techniques/30.jpg, w: 1800, h: 1252, fig: fig.4, blend: true, cap: "The entities that give the site its historical, cultural and resource identity: the green patch, Kalam Kush, the swale, the sewage treatment plant, Gandhi Ashram, the Sabarmati and its riverfront." }
      - { src: /assets/projects/generative-techniques/31.jpg, w: 1800, h: 1778, fig: fig.5, blend: true, cap: "Landscape. The larger green belt, and a section from upland through the network to the shoreline: the site functions as a retention basin, or would have before development." }
    pair:
      - { src: /assets/projects/generative-techniques/28.jpg, w: 1800, h: 1731, fig: fig.6, blend: true, cap: "The site, in the central north of Ahmedabad." }
      - { src: /assets/projects/generative-techniques/29.jpg, w: 1800, h: 1535, fig: fig.7, blend: true, cap: "Overlapping layers: transport, interconnectivity, street, identity." }
  - n: "02"
    name: the workshop
    title: Learning the method on a test block
    plates:
      - { src: /assets/projects/generative-techniques/06.jpg, w: 1552, h: 1610, fig: fig.8, blend: true, cap: "The test block as a procedure. A constant 200 × 120 m plot; offsets, divisions, staggering, heights and non-uniform scaling each given a range rather than a value. Every range is a gene." }
      - { src: /assets/projects/generative-techniques/08.jpg, w: 1640, h: 1570, fig: fig.9, blend: true, cap: "Pareto fronts. The individuals no other solution beats on every objective, each with its radar of density, sunlight, open space and shade; below them, the most and least fit of the population." }
    strip:
      col: true
      fig: fig.10
      cap: "Genepool against fitness criteria. What varies, and what each variation is judged on."
      items:
        - { src: /assets/projects/generative-techniques/07.jpg, w: 1030, h: 767, cap: "Genepool. Plaza width 18–30 m, corridor offset 6–10 m, unit width 31–35 m, terrace scaling 0.25–1.50, height 0–24 m, shop depth 15–25 m, against the fitness criteria: open space on ground and rooftops, shade in the plaza, sunlight in corridors, built volume." }
  - n: "03"
    name: how much to build
    title: How much to build, and where the open space goes
    side: left
    plates:
      - { src: /assets/projects/generative-techniques/34.jpg, w: 1800, h: 1739, fig: fig.11, blend: true, cap: "The 2050 scenario. 2025: 65,873 people, four floors. 2035: 92,921, seven. 2050 with open space on the ground only: 151 floors. 2050 with 5,64,795 sq m of the open space on rooftops: 12." }
    strip:
      col: true
      fig: fig.12
      cap: "The ambition, a liveable neighbourhood resilient to densification, with the strategies and methods under it: incremental densification, preserving the site's identity, an efficient land use pattern, an open and green space network, varied block typologies."
      items:
        - { src: /assets/projects/generative-techniques/35.jpg, w: 1800, h: 1794 }
  - n: "04"
    name: what to keep
    title: Density as a function of distance
    plates:
      - { src: /assets/projects/generative-techniques/02.jpg, w: 1468, h: 1540, fig: fig.13, blend: true, cap: "Retained areas. 1.45 sq km of site, 1.38 to develop. The STP (20,081 sq m), Gandhi Ashram (21,256), the bio-swale (15,000) and Kalam Kush (6,762), 63,350 sq m together, are taken off the table first." }
      - { src: /assets/projects/generative-techniques/01.jpg, w: 1674, h: 1357, fig: fig.14, blend: true, cap: "Attractors. Bus stops, street edges and junctions pull high density toward them so the most people sit closest to transit; the swale, Gandhi Ashram, Kalam Kush and the treatment plant push it away, to keep their value and identity." }
  - n: "05"
    name: three horizons
    title: 2025, 2035, 2050
    side: left
    plates:
      - { src: /assets/projects/generative-techniques/anim-horizons.mp4, poster: /assets/projects/generative-techniques/anim-horizons.jpg, w: 1400, h: 1316, fig: fig.15, cap: "The three horizons in one loop: the same attractors as the population grows from 65,873 in 2025 to 92,921 in 2035 and 1,55,676 in 2050. [draft caption]" }
  - n: "06"
    name: desire lines
    title: Street networks from desire lines
    plates:
      - { src: /assets/projects/generative-techniques/42.jpg, w: 1800, h: 1496, fig: fig.16, blend: true, cap: "All connections overlapped, bundled." }
    tiles:
      ar: 1.12
      min: 260
      fit: contain
      fig: fig.17–22
      cap: "One set of nodes at a time, drawn first as direct connections and then bundled up: street nodes, residential, commercial, social amenities, green open space, public transport."
      items:
        - { src: /assets/projects/generative-techniques/36.jpg, w: 1800, h: 1539, tile: /assets/projects/generative-techniques/36-t.jpg, tw: 640, th: 547, cap: "Street node connections across the site." }
        - { src: /assets/projects/generative-techniques/37.jpg, w: 1800, h: 1649, tile: /assets/projects/generative-techniques/37-t.jpg, tw: 640, th: 580, cap: "Residential node connections across the site." }
        - { src: /assets/projects/generative-techniques/38.jpg, w: 1800, h: 1581, tile: /assets/projects/generative-techniques/38-t.jpg, tw: 640, th: 557, cap: "Commercial node connections across the site." }
        - { src: /assets/projects/generative-techniques/39.jpg, w: 1800, h: 1693, tile: /assets/projects/generative-techniques/39-t.jpg, tw: 640, th: 597, cap: "Social amenities connections across the site." }
        - { src: /assets/projects/generative-techniques/40.jpg, w: 1560, h: 1800, tile: /assets/projects/generative-techniques/40-t.jpg, tw: 550, th: 640, cap: "Green open space connections across the site." }
        - { src: /assets/projects/generative-techniques/41.jpg, w: 1800, h: 1565, tile: /assets/projects/generative-techniques/41-t.jpg, tw: 640, th: 551, cap: "Public transport connections across the site." }
  - n: "07"
    name: the network
    title: Primary and background networks
    side: left
    plates:
      - { src: /assets/projects/generative-techniques/46.jpg, w: 1800, h: 1622, fig: fig.23, blend: true, cap: "Foreground and background network together." }
      - { src: /assets/projects/generative-techniques/45.jpg, w: 1686, h: 1800, fig: fig.24, blend: true, cap: "Background: the secondary and tertiary network as a grid woven at 130 m, each strand carrying a different mobility type." }
    pair:
      - { src: /assets/projects/generative-techniques/43.jpg, w: 1800, h: 1690, fig: fig.25, blend: true, cap: "Foreground: the primary network." }
      - { src: /assets/projects/generative-techniques/44.jpg, w: 1582, h: 1800, fig: fig.26, blend: true, cap: "Foreground: space syntax betweenness of the generated network." }
  - n: "08"
    name: land use
    title: Land use
    plates:
      - { src: /assets/projects/generative-techniques/47.jpg, w: 1800, h: 1667, fig: fig.27, blend: true, cap: "Residential, 85 %. High density toward the TOD edge, the bus and metro stops and the major nodes; low density along the STP, Kalam Kush and Gandhi Ashram. Dots for 87, 57 and 27 people." }
    strip:
      col: true
      fig: fig.28–29
      cap: "Commercial, 25 %, and open and green space, 35 %."
      items:
        - { src: /assets/projects/generative-techniques/48.jpg, w: 1800, h: 1641, cap: "Commercial, 25 %. High along the bus and metro stops, the major nodes and the primary junction; medium along the primary network; low up to 100 m from the primary node." }
        - { src: /assets/projects/generative-techniques/49.jpg, w: 1800, h: 1585, cap: "Open and green space, 35 %. The existing green patch along the swale is kept, and the rest distributed evenly across the site." }
  - n: "09"
    name: the precedent
    title: "Precedent: incremental housing in Bogotá"
    side: left
    pair:
      - { src: /assets/projects/generative-techniques/50.jpg, w: 1800, h: 1755, fig: fig.30, blend: true, cap: "Case study: Ciudad Bachué, Bogotá. Settlement, super block, block, plot cluster, unit; housing, housing with shops and commercial areas; parks and natural reserve. Source: Eliana Silva, thesis." }
      - { src: /assets/projects/generative-techniques/51.jpg, w: 1800, h: 1745, fig: fig.31, blend: true, cap: "The house types A1 to F, from their initial provision through planned to unplanned expansion. The largest grew by 280 %." }
  - n: "10"
    name: typologies
    title: Eight typologies from one rule set
    plates:
      - { src: /assets/projects/generative-techniques/09.jpg, w: 1800, h: 1240, fig: fig.32, cap: "The typology rules. Residential and mixed-use: staggered units so that they merge, courtyards for sunlight, voids for wind and communal open space, small parcels merged incrementally, stepped forms from low to high." }
    pair:
      - { src: /assets/projects/generative-techniques/52.jpg, w: 1714, h: 1800, fig: fig.33, blend: true, cap: "Four primitives (single courtyard, L, U, tower), each with a residential and a commercial body." }
      - { src: /assets/projects/generative-techniques/53.jpg, w: 1800, h: 1757, fig: fig.34, blend: true, cap: "Body plan, residential type 1. Genes against fitness criteria; plot size and the number of open spaces held constant." }
    tiles:
      ar: 1.46
      min: 200
      fig: fig.35–42
      cap: "Eight typologies from the same rule set. Each shown as its axonometric and the grid, floor plates and unit cells that generate it."
      items:
        - { src: /assets/projects/generative-techniques/10.jpg, w: 794, h: 545, cap: "Type 1. Perimeter block on a coarse grid, staggered slabs." }
        - { src: /assets/projects/generative-techniques/11.jpg, w: 793, h: 586, cap: "Type 2. Clusters of small units on a fine grid." }
        - { src: /assets/projects/generative-techniques/12.jpg, w: 798, h: 532, cap: "Type 3. A single deep courtyard, terraced." }
        - { src: /assets/projects/generative-techniques/13.jpg, w: 793, h: 532, cap: "Type 4. A stepped courtyard block, low at the centre." }
        - { src: /assets/projects/generative-techniques/14.jpg, w: 793, h: 536, cap: "Type 5. High, porous: many small voids through the block." }
        - { src: /assets/projects/generative-techniques/15.jpg, w: 795, h: 536, cap: "Type 6. Towers on a mat, the densest of the eight." }
        - { src: /assets/projects/generative-techniques/16.jpg, w: 793, h: 536, cap: "Type 7. A courtyard block with an open corner." }
        - { src: /assets/projects/generative-techniques/17.jpg, w: 791, h: 474, cap: "Type 8. A low mat around a large central void." }
  - n: "11"
    name: the search
    title: The evolutionary search
    side: left
    plates:
      - { src: /assets/projects/generative-techniques/18.jpg, w: 1650, h: 1620, fig: fig.43, blend: true, cap: "Type 1, pseudo-code. A 60 m block; offset 12–18 m for a court; divide into 3 to 7.5 m cells; stack plates at 3 m; cull cells at eight points to make voids; scale non-uniformly; extrude." }
    tiles:
      ar: 2.15
      min: 300
      fig: fig.44–49
      cap: "Generations two to four, and the individuals ranked. Each block beside its radar of eight fitness criteria. Click a sheet to read the numbers."
      items:
        - { src: /assets/projects/generative-techniques/19.jpg, w: 1800, h: 835, tile: /assets/projects/generative-techniques/19-t.jpg, tw: 640, th: 293, cap: "Generations two and three. The population, each individual with its fitness radar and the gene that changed." }
        - { src: /assets/projects/generative-techniques/20.jpg, w: 1800, h: 835, tile: /assets/projects/generative-techniques/20-t.jpg, tw: 640, th: 293, cap: "Generations three and four." }
        - { src: /assets/projects/generative-techniques/21.jpg, w: 1800, h: 835, tile: /assets/projects/generative-techniques/21-t.jpg, tw: 640, th: 295, cap: "Pareto fronts and the most fit individuals, with their eight fitness values." }
        - { src: /assets/projects/generative-techniques/22.jpg, w: 1800, h: 835, tile: /assets/projects/generative-techniques/22-t.jpg, tw: 640, th: 295, cap: "Most fit individuals, criteria five to eight; the least fit, one to four." }
        - { src: /assets/projects/generative-techniques/23.jpg, w: 1800, h: 835, tile: /assets/projects/generative-techniques/23-t.jpg, tw: 640, th: 297, cap: "Least fit individuals. The same block, G 4.03, at the bottom of every criterion." }
        - { src: /assets/projects/generative-techniques/24.jpg, w: 1800, h: 835, tile: /assets/projects/generative-techniques/24-t.jpg, tw: 640, th: 293, cap: "Inferences. Which individuals suit commercial and mixed use, which residential, and why." }
  - n: "12"
    name: the street
    title: At street level
    plates:
      - { src: /assets/projects/generative-techniques/25.jpg, w: 1800, h: 900, fig: fig.50, cap: "A street inside the block. Private terraces, cluster access, large communal voids; soft scape, street furniture, a street for walking and cycling." }
      - { src: /assets/projects/generative-techniques/26.jpg, w: 1800, h: 900, fig: fig.51, cap: "A court. Incremental spaces, community terraces, voids for ventilation and connection, and a courtyard for the community to gather in." }
outcome:
  built: "A rule-based neighbourhood for north Ahmedabad. Density attractors at three horizons, a street network drawn from bundled desire lines, a land use distribution, eight typologies and a four-generation evolutionary search across eight fitness criteria. L2 studio, Bachelor of Urban Design, CEPT University, with Radhika Amin, Arpi Maheshwari and Anuradha Ramchandani. May 2020."
  next: "The fitness criteria here were all spatial: sunlight, shade, open space, volume. Six years later, Permutation City picks this method up again with flood storage, heat and embodied carbon among the scores."
cites:
  - { a: "Alexander, C. (Harvard, UC Berkeley)", y: 1964, t: "Notes on the Synthesis of Form", in: "Harvard University Press" }
  - { a: "Stiny, G. (MIT)", y: 1980, t: "Introduction to shape and shape grammars", in: "Environment and Planning B 7(3)", href: "https://doi.org/10.1068/b070343" }
  - { a: "Holland, J.H. (Michigan)", y: 1992, t: "Adaptation in Natural and Artificial Systems", in: "MIT Press", href: "https://doi.org/10.7551/mitpress/1090.001.0001" }
  - { a: "Batty, M. (UCL)", y: 2005, t: "Cities and Complexity: Understanding Cities with Cellular Automata, Agent-Based Models, and Fractals", in: "MIT Press", href: "https://mitpressbookstore.mit.edu/book/9780262524797" }
  - { a: "Nagy, D., Lau, D., Locke, J., Stoddart, J., Villaggi, L., Wang, R., Zhao, D. and Benjamin, D. (Autodesk Research, The Living)", y: 2017, t: "Project Discover: An Application of Generative Design for Architectural Space Planning", in: "SimAUD 2017", href: "https://doi.org/10.22360/simaud.2017.simaud.007" }
# the homepage card (lib/home-cards.js): its group, its place in it, the line under its name, its pictures
home:
  group: "(computational & spatial)"
  at: 20
  info: ["Ahmedabad", "2020", "Studio"]
  pics:
    - { key: generative-techniques, src: generative-techniques/00.jpg, alt: "Density as a rule: attractor points and their circles of influence over the site in north Ahmedabad" }
---

The studio brief started from a projection: rural migration and urban growth will need the equivalent
of 3,000 new cities in the next twenty to thirty years. Could a neighbourhood take high density
without giving up spatial quality, climate comfort, access to open space and a mix of uses, while
keeping basic amenities within walking distance?

The two responses already in use both have problems. Unplanned growth spills past the city boundary
as sprawl. Planned densification stacks floors on the same footprint. Our premise was that density
could work if it was designed as a set of relationships, between built and open, people and space,
and not as a fixed drawing.

## 00 the problem

That is a lot to hold in one plan, so we didn't draw one. We wrote simple rules for how things should
relate, coded them into a computational model in Grasshopper, and built up the complexity a rule at a
time. Evolutionary algorithms then generated the variations those rules allow and searched them for
the fittest.

## 01 site

The site is in the central north of Ahmedabad, on the Sabarmati: 1.45 square kilometres connected to
the rest of the city by bus and metro stops and by primary and secondary junctions. Several networks
overlap within it: transport, connectivity, streets, and a network of places that matter.

Those places give the site its identity: a green patch, Kalam Kush, Gandhi Ashram, a sewage treatment
plant, the river and its riverfront, and a swale. The section explains the swale. The ground falls from
upland to the shore, and before it was developed the site worked as a retention basin.

## 02 the workshop

We learned the method first on a test block in an evolutionary computation workshop. The plot was
fixed at 200 by 120 metres. The block offset, the division into units, the staggering between them,
the depth of the shops, the number of floors and the scaling of the terraces were each given a range
instead of a single value. Those ranges are the genepool.

Against them sit the fitness criteria: maximise open space on the ground and rooftops, maximise shade
in the plaza, maximise sunlight in the corridors, maximise built volume. The solver breeds populations
of blocks, scores each one, and keeps the Pareto front, the blocks that no other block beats on every
objective. The radar charts show the trade-off directly: a block that does well on density does
worse on open space. There is no single best answer, and the designer chooses among compromises with
the reasons in view.

What I liked about working this way was that the design intent became something you could argue with
precisely. You can disagree with a rule in a way you can't disagree with a rendering.

## 03 how much to build

We worked out the numbers before any form. In 2025 the site holds 65,873 people, needs 16,46,825 square
metres of built space, and fits in four floors. By 2035 it is 92,921 people and seven floors. In 2050
it is 1,55,676 people, 38,91,900 square metres built and 14,01,084 of open space, which is more open
space than the site has. Put all of it on the ground and the buildings reach 151 floors.

Move 5,64,795 square metres of that open space onto rooftops and the buildings come down to twelve
floors. That comparison set the direction for the rest of the project: a neighbourhood that stays
liveable as it densifies, with open space on more levels than the ground.

## 04 what to keep

Before writing any rule, we decided what the site should not lose. The treatment plant, Gandhi Ashram,
the bio-swale and Kalam Kush, 63,350 square metres together, are retained, leaving 1.38 of the 1.45
square kilometres to develop.

The retained places then act as low-density attractors, and the transit stops, junctions and the TOD
edge as high-density ones. Density is not zoned; it follows from distance. The most people live
closest to transit, the fewest closest to what has to be protected.

## 05 three horizons

So the density distribution is three drawings. The same attractors run at
2025, 2035 and 2050: the high-density radii around the stops widen from 150 to 250 metres, while the
low-density radii around the treatment plant and Kalam Kush tighten from 100 to 50. The high-density
share of the built area moves from a quarter to 43 per cent.

## 06 desire lines

We didn't draw the street network either. Each kind of destination was taken on its own: street
nodes, homes, shops, social amenities, green spaces, transit stops. Its nodes were joined by direct
lines across the site, and the lines were bundled where they ran together.

Six sets of bundled lines, laid over each other, show where movement across the site wants to go. The
primary network was drawn from that overlap.

## 07 the network

The primary network connects the north–south and east–west points of the site and takes in Gandhi
Ashram, the treatment plant and Kalam Kush. A space syntax betweenness analysis of the result shows
more choice of routes, less traffic near Gandhi Ashram, and direct connections across the site.

Behind it is a background network of secondary and tertiary streets, a grid woven at 130 metres. Each
strand carries a different kind of mobility, so the grid can support all of them.

## 08 land use

Land use follows the same attractors as density. Residential use, 85 per cent, is dense towards the
TOD edge, the stops and the major nodes, and sparse along the treatment plant, Kalam Kush and Gandhi
Ashram. Commercial use, 25 per cent, is high at the stops, the major nodes and the primary junction,
medium along the primary network, and low up to 100 metres from a primary node.

Open and green space is 35 per cent. The existing green patch along the swale is kept, and the rest is
spread evenly across the site.

## 09 the precedent

Our precedent was Ciudad Bachué in Bogotá, a planned settlement whose houses were designed to be
extended. Residents extended them further: horizontally onto community streets and open space, into
the backyard, and by pushing each upper floor 30 to 60 centimetres past the wall below; vertically, by
two storeys on average. Some house types grew to 280 per cent of their original size.

We took from it that incremental growth is something a plan should make room for, so it became one of
the fitness criteria.

## 10 typologies

The building types come from the same method. Four primitives (single courtyard, L, U and tower) are
given residential and commercial body plans. For residential type 1 the genes are a grid of 3 to 7.5
metres, a depth of 12 to 18, a height of 0 to 24, voids of 36 to 180 cubic metres, and staggering at
a factor of 1 to 1.5. The fitness criteria are shade in the courtyard, built volume, sunlight on the
rooftops, height difference, and open space on the ground and rooftops.

Eight typologies come out of one rule set, from a coarse perimeter block to towers on a mat, each drawn
with the grid, plates and cells that generate it.

## 11 the search

For type 1 the procedure is written out as pseudo-code (a 60-metre block, an offset for the court, a
division into cells, plates stacked at three metres, cells culled at eight points to make voids,
non-uniform scaling, extrusion) and run for four generations. Each individual is scored on eight
criteria and drawn beside its radar chart.

Some patterns came out of it. Blocks with larger unit cells produce larger open spaces and more access
points, are more porous, and suit commercial and mixed use. Blocks with smaller cells produce smaller,
more private voids, about the size of a community gathering, and suit housing. One individual, G 4.03,
came last on every criterion at once, which was informative in its own way.

## 12 the street

At eye level, the rules produce a brick neighbourhood where the voids culled from the mass become
shaded streets and courts, and the staggered plates become terraces carrying the open space the ground
could not. What I find interesting, looking back, is that the design process became as much about
designing the underlying system as about the form that came out of it.
