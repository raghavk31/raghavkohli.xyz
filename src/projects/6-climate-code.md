---
title: Climate Code
layout: climate-code.njk
question: Understanding a city through its resource systems.
desc: sixteen climate tools · world, city grid, household
topics: [energy, buildings, mobility, water, food, waste, air]
card: L
qsize: 16.62px
fig: fig.05 · sixteen tools, one map
role: Research, design, code
period: 2026
context: Climate data · Global, from the country to a 150 m city grid to the household
status: Live
live: true
date: 2026-05-15
thumb: /assets/projects/climate-code.jpg
thumbw: 1200
thumbh: 630
covers:
  - { t: /assets/projects/climate-code/c1.jpg, f: /assets/projects/climate-code/c1-f.jpg, w: 1200, h: 630 }
  - { t: /assets/projects/climate-code/c2.jpg, f: /assets/projects/climate-code/c2-f.jpg, w: 1200, h: 630 }
  - { t: /assets/projects/climate-code/c3.jpg, f: /assets/projects/climate-code/c3-f.jpg, w: 1200, h: 630 }
  - { t: /assets/projects/climate-code/c4.jpg, f: /assets/projects/climate-code/c4-f.jpg, w: 1200, h: 630 }
  - { t: /assets/projects/climate-code/c5.jpg, f: /assets/projects/climate-code/c5-f.jpg, w: 1200, h: 630 }
lead: "Sixteen small tools, built one a day, each making one public climate or energy dataset readable. I later put them together as one explorer that moves from countries to a single city, read as a grid of 150 m cells, and then to one building. Most of its numbers are modelled or estimated, and each chapter says which."
next: Pune Metro · transit legibility
cites:
  - { a: "Zscheischler, J., Westra, S., van den Hurk, B., et al. (ETH Zürich)", y: 2018, t: "Future climate risk from compound events", in: "Nature Climate Change 8", href: "https://doi.org/10.1038/s41558-018-0156-3" }
  - { a: "Rentschler, J., Salhab, M. and Jafino, B.A.", y: 2022, t: "Flood exposure and poverty in 188 countries", in: "Nature Communications 13", href: "https://doi.org/10.1038/s41467-022-30727-4" }
  - { a: "Facebook Connectivity Lab and CIESIN, Columbia University", y: 2016, t: "High Resolution Settlement Layer", in: "Center for International Earth Science Information Network", href: "https://ciesin.columbia.edu/data/hrsl" }
  - { a: "Alonso, L., Zhang, Y.R., Grignard, A., et al. (MIT Media Lab)", y: 2018, t: "CityScope: A Data-Driven Interactive Simulation Tool for Urban Design. Use Case Volpe", in: "Unifying Themes in Complex Systems IX, Springer", href: "https://doi.org/10.1007/978-3-319-96661-8_27" }
  - { a: "Hillier, B. and Hanson, J. (UCL)", y: 1984, t: "The Social Logic of Space", in: "Cambridge University Press", href: "https://doi.org/10.1017/CBO9780511597237" }
  - { a: "McHarg, I.L. (Penn)", y: 1969, t: "Design with Nature", in: "Natural History Press" }
  - { a: "Nearing, G., Cohen, D., Dube, V., Gauch, M., et al. (Google Research)", y: 2024, t: "Global prediction of extreme floods in ungauged watersheds", in: "Nature 627", href: "https://doi.org/10.1038/s41586-024-07145-1" }
  - { a: "Sirko, W., Kashubin, S., Ritter, M., et al. (Google Research)", y: 2021, t: "Continental-Scale Building Detection from High Resolution Satellite Imagery", in: "arXiv:2107.12283", href: "https://arxiv.org/abs/2107.12283" }
  - { a: "Rolnick, D., Donti, P.L., Kaack, L.H., ... Hassabis, D., Platt, J.C., Chayes, J. and Bengio, Y.", y: 2022, t: "Tackling Climate Change with Machine Learning", in: "ACM Computing Surveys 55(2)", href: "https://doi.org/10.1145/3485128" }
# the homepage card (lib/home-cards.js): its group, its place in it, the line under its name, its pictures
home:
  group: "(code & systems)"
  at: 40
  info: ["World, city, household", "2026", "Tools"]   # [confirm] place
  pics:
    - { key: climate-code, src: climate-code/01.jpg, alt: "Central Bengaluru drawn as a 150 m grid, each cell shaded blue by its floor area, with the main roads and rail over it" }   # the 150 m city grid: buildings, Bengaluru
---

{#- The page is the explorer: src/_includes/climate-code.njk lays it out from src/_data/climateCode.js
    (the words) and src/assets/climate-code/ (the map, the tools, and the data synced from climate-30
    by scripts/sync-climate-code.py). Nothing in this body is rendered. -#}
