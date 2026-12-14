---
title: Solar City
subtitle: "How do we manage what we cannot see? A full census of rooftop solar in one neighbourhood of Vijayawada, used to test whether open detection models can find it."
question: Can open models find rooftop solar on Indian roofs?
desc: rooftop pv · vijayawada · detection models
topics: [energy]
card: M
qsize: 19.25px
fig: 1,053 cells · 63 installations
role: Research · Census · Python
period: 2026, ongoing
context: Singh Nagar · Vijayawada · 1.52 sq km · Drone imagery
status: Rung one done · Write-up in draft
live: true
date: 2026-11-27
# Covers drawn by scripts/make-research-covers.py from the public cell-level census, so no single
# household is placed. A stand-in until Raghav picks images of his own.
thumb: /assets/projects/solar-city/00.jpg
thumbw: 1200
thumbh: 800
covers:
  - { t: /assets/projects/solar-city/c1.jpg, f: /assets/projects/solar-city/c1-f.jpg, w: 1200, h: 800 }
lead: "India is adding rooftop solar quickly, mostly small residential systems of 1 to 3 kW. Distribution companies know about them through net-metering applications, but not where they sit on the low-voltage network, and nothing at all about systems installed outside the subsidy process. Open models exist for mapping rooftop solar from aerial imagery, trained almost entirely on American, European and Chinese roofs. I wanted to know how they would do on an Indian neighbourhood if you simply ran them, so I counted every installation in one first, by hand."
chapters:
  - n: "00"
    name: the question
    title: Who knows where the panels are?
  - n: "01"
    name: the census
    title: Counting every roof by hand
    plates:
      - { inline: /assets/projects/solar-city/fig-census.svg, fig: fig.01, cap: "The census grid: 1,053 cells of 40 m over Singh Nagar, Vijayawada. Each dot is one of the 63 PV installations counted by hand." }
    side: left
  - n: "02"
    name: off the shelf
    title: Running the models unchanged
  - n: "03"
    name: what they see
    title: What the models mistake for panels
    strip:
      fig: fig.02
      cap: "Zero-shot detections, circled, as I checked them by hand. The first three were panels; the last three were dark concrete roofs, the commonest false alarm."
      items:
        - { src: /assets/projects/solar-city/detect-1.jpg, w: 400, h: 400, cap: "A detection that was a panel." }
        - { src: /assets/projects/solar-city/detect-2.jpg, w: 400, h: 400, cap: "A detection that was a panel." }
        - { src: /assets/projects/solar-city/detect-3.jpg, w: 400, h: 400, cap: "A detection that was a panel." }
        - { src: /assets/projects/solar-city/detect-4.jpg, w: 400, h: 400, cap: "A false alarm on a dark concrete roof." }
        - { src: /assets/projects/solar-city/detect-5.jpg, w: 400, h: 400, cap: "A false alarm on a dark concrete roof." }
        - { src: /assets/projects/solar-city/detect-6.jpg, w: 400, h: 400, cap: "A false alarm on a dark concrete roof." }
    side: left
  - n: "04"
    name: training
    title: Training on the site
    plates:
      - { inline: /assets/projects/solar-city/fig-f1.svg, fig: fig.03, cap: "F1 on held-out halves of the site, each threshold chosen on the other half. The open models, one run each; the classifier trained on the site, the mean of five seeds, the line from the lowest run to the highest." }
  - n: "05"
    name: limitations
    title: Limitations
    side: left
outcome:
  link: { lbl: results, href: "https://solar-city-kappa.vercel.app", label: "The results page, with the cell-level census and every model run" }
  built: "Solar City, rung one. A census of 63 rooftop PV installations, 30 solar water heaters and 46 unsure objects across 1,053 cells of 40 m in Singh Nagar, Vijayawada; a zero-shot evaluation of NREL Panel-Segmentation and Roofpedia; a small patch classifier trained on the site, five seeds each; a public repository with the code, the decision log and the labels released at cell level."
  next: "A second labeller for part of the site, to measure how much one person misses. A second site with satellite imagery, ideally in north India where water heaters are common. And then the part I actually care about: estimating where rooftop generation sits on the low-voltage feeders, which is where knowing which roofs carry panels starts to matter."
# the homepage card (lib/home-cards.js): its group, its place in it, the line under its name, its pictures
home:
  group: "(code & systems)"
  at: 20
  info: ["Vijayawada", "2026–", "Research"]
  pics:
    - { key: solar-city-1, src: solar-city/detect-1.jpg, alt: "An aerial view of a roof in Singh Nagar, Vijayawada, with a detection circled: it was a panel" }   # detections he checked by hand: panels
    - { key: solar-city-2, src: solar-city/detect-2.jpg, alt: "Another roof from above, a detection circled: a panel" }
    - { key: solar-city-3, src: solar-city/detect-3.jpg, alt: "A third roof from above, a detection circled: a panel" }
---
## 00 the question

Rooftop solar is being installed one house at a time, and the people who run the distribution
network see it mostly as paperwork. Where a system sits on the network, and how much of it there is
on a given feeder, is something nobody really knows. How do we manage what we cannot see?

Mapping it from aerial imagery is the obvious first step, and there are open models that do this.
They were trained elsewhere. So the first question was narrow: take them off the shelf, run them
unchanged over one Indian neighbourhood, and see how much they find and what they get wrong. My
starting guess was that solar water heaters, flat-plate collectors that look a bit like panels from
above, would be the main false positive.

## 01 the census

I had planned to work on Delhi, but there is no free imagery of Delhi at 0.5 m per pixel or better
under a licence that allows this kind of use and publication. Instead I used a drone mosaic of Singh
Nagar in Vijayawada, published on OpenAerialMap under CC BY 4.0: flown during the September 2024
floods, about 0.03 m per pixel, 1.52 square kilometres of dense mixed housing. The uploader later
confirmed permission to use it.

A random sample of 300 rooftops found panels on only 2 of the 283 usable roofs, far too few to say
anything about what a model misses. So I switched to a full census. The site was cut into 1,053 cells
of 40 by 40 metres, and I went through every one at 0.06 m per pixel, clicking on every PV array and
water heater, before looking at any model output. The census found 63 PV installations, 30 water
heaters and 46 objects I marked unsure.

That took a long time, and it is also the part I would most like someone else to repeat. I was the
only labeller, and the models later found at least 14 installations I had missed.

## 02 off the shelf

Two open models with published weights were run without changes: NREL Panel-Segmentation and
Roofpedia's solar model, each at two pixel sizes, and Roofpedia before and after its own clean-up
step. A third, DeepSolar, needed TensorFlow 1.x and could not be set up within a day, so I dropped it.

At their default thresholds no run found more than 43% of the 63 installations, and none combined that
with useful precision. The best F1 was 0.39. Roofpedia's clean-up step made it precise (0.82) and
nearly blind (0.22 recall). Choosing the threshold on one half of the site and scoring on the other
kept F1 between 0.21 and 0.45, so tuning did not rescue them.

The misses were mostly small systems. 24 of the 63 installations have about four panels or fewer, and
the models found at most 12% of them. That is the part that matters most in India, where residential
systems are much smaller than the arrays these models learned from.

## 03 what they see

The water-heater hypothesis did not hold. Of the 216 detections that matched nothing in the census,
125 were dark or stained concrete roofs, shadows or wet surfaces, and 56 were metal or sheet roofs.
Only one was a water heater, and it was one I had missed. The models were mostly confusing the
ordinary Indian roof with a solar panel. The flood may have darkened some surfaces, but dark concrete
roofs are common in every Indian city.

## 04 training

Once those numbers were fixed, I trained a small patch classifier (an ImageNet-pretrained ResNet18) to
see what local labels would add. Three versions, each trained five times with different seeds,
because a single run turned out to be misleading: one on a public Chinese PV dataset only, one on
Singh Nagar only, and one that starts from the first and is fine-tuned on Singh Nagar.

Every trained version roughly doubled F1, from 0.36 to between 0.66 and 0.73, and that is the firm
result. But the version that never saw a local label already got most of the way there, so much of
the gain comes from working at the right pixel size with a threshold set on local data. The local
labels added a little more, mostly on small installations: 12 of 24 found on average after
fine-tuning, against 8 without the Chinese pre-training. Half of the small systems are still missed.

My first single run had suggested that local labels mainly removed the dark-roof false alarms. Over
five seeds that did not hold up, which is a good reason to never trust one run.

## 05 limitations

One neighbourhood, 63 installations: the numbers are indicative. Downsampled drone imagery is not
satellite imagery. One person made the census, the training labels and every check, and
installations that both I and the models missed are not counted anywhere, so true recall is
probably a little lower than reported. Water heaters are uncommon in Singh Nagar, so the original
hypothesis may still hold in north Indian cities.

The census itself may be the most useful output. I could not find another open, human-verified
rooftop PV dataset for an Indian city. It is released at the level of the 40 m cells, so that it does
not point to individual homes.
