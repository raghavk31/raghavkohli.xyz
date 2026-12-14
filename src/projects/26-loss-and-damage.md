---
title: Accounting for Loss and Damage
# The page is laid out by src/_includes/loss-and-damage.njk from src/_data/lossDamage.js; what moves is
# src/assets/loss-and-damage/ld.js. Pictures come from scripts/make-loss-and-damage.py, which reads the supplied
# originals and never writes to them. Sources and what was taken from where: docs/loss-and-damage-sources.md.
layout: loss-and-damage.njk
question: How do cities account for what is lost to climate change?
subtitle: Understanding climate vulnerability across urban systems, communities and institutions.
description: "Accounting for Loss and Damage: mapping climate vulnerability across urban systems, communities and institutions in Ahmedabad and Surat. Research at ICLEI South Asia, 2024; published 2026."
desc: mapping climate vulnerability · ahmedabad, surat
topics: [water, economy]
card: M
qsize: 21px
fig: ahmedabad · surat · a published report
role: Project Officer, Climate & Energy · co-author
organisation: ICLEI South Asia
# Two dates, kept apart: the research was done in 2024; the report came out on 3 November 2026.
period: 2024 · published 2026
context: Ahmedabad and Surat, Gujarat, India
status: Published
live: false
# opens as a full page, never inside the homepage overlay, which runs no scripts
exhibit: true
date: 2024-12-01
thumb: /assets/projects/loss-and-damage/00.jpg
thumbw: 1200
thumbh: 1600
covers:
  - { t: /assets/projects/loss-and-damage/00.jpg, f: /assets/projects/loss-and-damage/00.jpg, w: 1200, h: 1600 }
# the link preview: Ahmedabad's growth map at 1200 x 630 (base.njk takes `open.src` first)
open: { src: /assets/projects/loss-and-damage/og.jpg }
# the homepage card (lib/home-cards.js): its group, its place in it, the line under its name, its pictures
home:
  group: "(plans & policy)"
  at: 20
  info: ["Ahmedabad, Surat", "2024", "Research"]   # research 2024, report published 2026
  pics:
    - { key: loss-and-damage, src: loss-and-damage/00.jpg, alt: "An exploded drawing of a city: coloured building volumes, a land use plan and a mobility network lifted off a block of towers, river and forest" }   # the exploded drawing: the layers above the ground (make-loss-and-damage.py)
---

{#- Nothing in this body is rendered: the page is src/_includes/loss-and-damage.njk. -#}
