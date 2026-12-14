---
title: Feedback City
subtitle: "What if a city could observe, evaluate and adapt its own functioning? Starting small: one gated housing society, its pumps, batteries, cars and rooftop solar, and the rules its residents might agree to."
question: Can governance be a continuous process rather than a periodic event?
desc: coordination · a housing society · simulation
topics: [energy, economy]
card: L
qsize: 19.25px
fig: one society · 600 flats · a simulated month
role: Research · Simulation · Python
period: 2026, ongoing
context: A reference gated society in the NCR · Simulated, assumed data
status: Exploratory · Simulation only
live: true
date: 2026-10-13
# Cover drawn by scripts/make-research-covers.py from outputs/summary.csv of the society simulation.
# A stand-in until Raghav picks images of his own.
thumb: /assets/projects/feedback-city/00.jpg
thumbw: 1200
thumbh: 800
covers:
  - { t: /assets/projects/feedback-city/c1.jpg, f: /assets/projects/feedback-city/c1-f.jpg, w: 1200, h: 800 }
lead: "Many housing societies around Delhi buy electricity in bulk through a single meter and distribute it to the flats themselves. In effect each one is already a small private grid, and its residents' association already sets the rules inside it. That made it a good place to start asking a bigger question: what would it take for the things in a neighbourhood (pumps, cars, batteries, air conditioners, rooftop solar) to coordinate with each other under rules that the residents agree on, and to keep adjusting? So far this is simulation on assumed data, plus decision experiments on one observed site; it is not a field project."
chapters:
  - n: "00"
    name: the society
    title: A small grid behind one meter
  - n: "01"
    name: decision rights
    title: Who gets to decide what
    side: left
  - n: "02"
    name: a summer month
    title: Simulating a summer month
    plates:
      - { inline: /assets/projects/feedback-city/fig-peak.svg, fig: fig.01, cap: "The hottest day of the simulated month, in 15-minute steps: the grid draw under business as usual and with full coordination, against the contract demand. On this day the peak falls from 123% to 107%; the month's worst under coordination is 109%." }
  - n: "03"
    name: the ledger
    title: Promises, meters and a shared record
    side: left
  - n: "04"
    name: observing
    title: Deciding with imperfect observations
  - n: "05"
    name: limitations
    title: What this does not show
    side: left
outcome:
  built: "A system map of a reference society (600 flats, 1,500 kVA contract demand, 200 kWp of rooftop solar); a simulation of a summer month in 15-minute steps under four scenarios; a signed, hash-chained ledger run over the same month with residents who do not always keep their promises; and early decision experiments on the Solar City census, whose observation method was later corrected."
  next: "The society work runs on assumed data. Before going further I need real load profiles from a society, and a way to model deterrence, which the ledger results suggest is where most of its value would be."
# the homepage card (lib/home-cards.js): its group, its place in it, the line under its name, its pictures
home:
  group: "(code & systems)"
  at: 10
  info: ["2026–", "Simulation"]   # no place for now (his call)
  pics:
    - { key: feedback-city, src: feedback-city/00.jpg, alt: "Bar chart: the worst peak of a simulated summer month, as a share of the society's contract demand, under four ways of running it" }   # the only figure: peak demand, simulated
---
## 00 the society

The question I started with was a large one: what if a city could observe how it is functioning,
evaluate it and adapt, continuously rather than once every few years? That is too big to work on
directly, so I looked for the smallest place where it could be tried.

Many societies in the NCR have a single-point connection. The society buys power through one
distribution company meter and passes it on to the flats through its own sub-meters, often prepaid.
The residents' association already makes most of the rules inside that boundary, and no change is
needed from the utility to try something different. My reference society has 8 towers of 14 floors,
about 600 flats and 2,000 residents, an 11 kV connection with a contract demand of 1,500 kVA, 200 kWp
of rooftop solar on the common roofs, three diesel generator sets, about 60 EV chargers, borewells,
tanks, a sewage treatment plant and 32 lifts.

Its problems are ordinary ones. Summer evenings go over the contract demand and get penalised. Diesel
costs Rs 25 to 30 a unit, pollutes, and is banned in NCR winters. The transformers were sized before
anyone had an electric car. And the bills are opaque. The biggest problem, as far as I could tell,
was trust over money: why is my diesel charge Rs 4,000 this month? That gave a shared record a real
job to do.

## 01 decision rights

Not everything should be negotiable. The system map splits the society's assets into three tiers.
Hard safety (fire pumps, lifts, transformer protection) stays local and automatic, and nobody
overrides it. Society assets (water pumps, the treatment plant, solar, the generators and a possible
community battery) run automatically under rules the association votes on. Resident assets (cars, air
conditioners, inverters) only ever make opt-in offers, which earn credits, and a resident can always
override.

The rulebook is a priority order: safety first, then essential needs, then staying under the contract
demand, avoiding diesel, using our own solar, minimising cost, and fairness, so that no one is
curtailed every day.

## 02 a summer month

The simulation runs 30 hot days in 15-minute steps, with different heat, car trips and, on about four
in ten evenings, announced load-shedding. Water is treated as a battery: filling the overhead tank is
measured in the kWh of pumping it needs. Four scenarios: business as usual; society assets only;
full coordination, where 70% of EV owners let the society choose when their car charges (it still has
to be full by morning) and 30% of flats let their ACs ease off slightly; and full coordination with a
250 kWh community battery.

The worst 15-minute peak of the month falls from 123% of the contract demand to 109% with
coordination, and 105% with the battery. Days over the contract demand fall from 30 to 7, and 3.
Coordination fixes ordinary days but not the hottest nights, when the ACs alone push the society close
to its limit and the flexible loads have already been moved.

The money was not where I expected. About 80% of the bill is grid energy, and coordination barely
changes it. The savings, about Rs 1.4 lakh a month or Rs 240 a flat, come from less diesel and
smaller penalties. The battery pays back in about five years at best, and that is optimistic,
because winter and monsoon months would save less. Emissions barely move: shifting load in time
doesn't cut much, and battery losses add a little. The climate case needs more solar, not only
smarter timing.

## 03 the ledger

Then the same month again, with every promise, meter reading and payment recorded in a signed,
hash-chained ledger co-signed by the association, the facility management company and a resident
nominee. This time residents don't always keep their word.

As a record, the ledger works: 18,956 transactions in a month, and anyone can replay it and get the
same balances. Editing an old reading, or the facility manager forging a block, gets caught. But what
it can check depends on who owns the sensor. Overrides on the society's EV chargers were caught every
time (38 of 38). Hacked AC controllers in residents' flats were not caught at all (0 of 5) by the
contract itself.

The rules turned out to matter as much as the technology. A strict "three broken promises and you're
out" rule suspended 17 flats, 13 of them ordinary residents; a rule based on track record suspended
only the 4 who were actually cheating. And suspending someone made the grid worse: a habitual cheater
still kept their promise 65% of the time, and once out of the scheme they charged at peak every night.
It is probably better to keep them in, pay them nothing and plan around them.

In rupees, verification barely paid for itself here: only about Rs 1,900 a month went to fake
flexibility. Its real value would be in settling disputes and in deterrence, and I haven't modelled
deterrence yet.

## 04 observing

The newest strand goes back to observation. A coordinator can only act on what it can see, and the
Solar City census showed how much a detection model misses. So I set up a small decision experiment
on that one site: if a pilot could only visit a few 160 m blocks, chosen from what a model had
detected, does it matter where the model's misses fall, and not only how many there are?

An earlier version of this page gave provisional numbers from a first run whose inputs were
transcribed by hand. Later experiments corrected how the system's observations are built: some runs
had drawn on the census itself rather than on the detector alone. I have taken the early numbers off
this page until the corrected results are written up.

## 05 limitations

All of this is simulation, on a reference society I described from typical numbers, not from one I
have measured, and on one observed site with one detector. None of it has been tried with residents.
The findings are about how the system behaves under my assumptions, and should be read that way.

I set the research direction and the questions, and the interpretation is mine; the Solar City census
is my own data. The code, the simulations and the experiments were implemented with AI coding
assistants, and the later results were checked by a separate AI agent within the same workflow. None
of it has been peer reviewed or replicated outside that workflow.

What I find myself thinking about most is less the technology and more the rules: how small a unit of
governance can be, who decides what counts as better performance, and whether incentives can change
as people's behaviour does.
