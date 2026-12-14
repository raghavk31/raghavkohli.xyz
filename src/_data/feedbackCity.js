// Feedback City (final, 2026-12-14; visual enrichment the same night): the words, figures and captions of the
// research-notebook page (layout src/_includes/feedback-city.njk; the page's facts are in src/projects/24-feedback-city.md).
//
// Sources, read only, feedback-city-cycle-02 at d2fc3d2 (tag cycle-08-final): audit/cycle-08/PUBLIC_FINDINGS.md
// items 8-17 and DO_NOT_CLAIM.md (binding), claims_register.json, programme/PROGRAMME_MAP.md,
// docs/FUTURE_WORK.md, demonstrator/data/D/C01_base__pilot0.json (the public bundle the workbench serves);
// the October society simulation (D:/work/feedback-city: sim/, docs/system-map.md, outputs/);
// Solar City's LAB01 bench design (solar-city 20a4d2b, docs/sensing/LAB01_EXPERIMENT.md: designed, nothing bought).
//
// Publication boundary: nothing here is derived from the observed environments A-C (Solar City's
// fc-interface data) or states an observed-world finding; those wait for Solar City's redistribution answer.
// The observation sequence (fig observe) is an invented, seeded neighbourhood. Every quantitative claim from
// the coordination experiments is synthetic [SYN] and cites its claim id; the society numbers are from the
// October simulation on assumed data. Workbench screenshots are of the public production copy (D and E only).
// Drawings: scripts/make-feedback-city-figs.py (loop, worlds, sequence, H1, H4, frontiers; peak predates it) and
// scripts/make-feedback-city-visuals.py (everything added on 14 Dec).

const D = "/assets/projects/feedback-city/";

const figs = {
  sequence: {
    inline: D + "fig-sequence.svg",
    cap: "How the research moved: a simulated housing society, decisions on one real site seen through an imperfect detector, coordination in a synthetic model. The fourth step is proposed and has not started.",
    src: "Diagram, from the research charter's experiment register and the future-work register.",
  },
  loop: {
    inline: D + "fig-loop.svg",
    narrow: D + "fig-loop-v.svg",
    cap: "The loop the project started from. The city itself is never seen directly. Judging a decision against what was actually there happens afterwards, and separately.",
    src: "Diagram, after the project's first system map.",
  },
  society: {
    inline: D + "fig-society-axo.svg", spread: true,
    cap: "The reference society the simulation describes: eight towers, about 600 flats behind one 11 kV meter, rooftop solar on the common roofs, pumps and tanks, basement chargers, diesel sets, and the community battery of the fourth scenario. Meters and controllers report to a coordinator that keeps a shared, signed record.",
    src: "Drawing, from the simulation's assumptions (sim/config.py, the October system map) · an illustration, not a surveyed site",
  },
  peak: {
    inline: D + "fig-peak.svg",
    cap: "The hottest day of the simulated month in 15-minute steps: grid draw against the contract demand. Coordinating the society's own loads brings this day's peak from 123% to 107% of the contract.",
    src: "Society simulation, October 2026 · assumed data, before the claims register",
  },
  month: {
    inline: D + "fig-society-month.svg",
    cap: "The whole month, one point a day. As usual, all 30 days go over the contract; with coordination 7 do, with the battery 3. The hottest evenings stay over.",
    src: "Society simulation, October 2026 · recomputed from its own code, seed 42 · assumed data",
  },
  archive: {
    kind: "pair",
    a: { img: D + "sim-hottest-day.jpg", w: 1100, h: 1320, alt: "The October simulation's own chart of the hottest day: stacked loads of homes, air conditioners, common areas, EV charging and pumps against the contract demand, in four scenarios." },
    b: { pre: `=== Tamper tests ===
  Edit an old charger reading        -> REJECTED
  FM company re-signs a forged block -> REJECTED
  Promise for someone else's car     -> REJECTED

=== EV promises (charger meter = society-owned oracle) ===
  Promises: 1048   Overrides that changed the load: 38
  Caught: 38   False alarms on honest cars: 0

=== AC promises (AC controller = resident-owned oracle) ===
  Tampered controllers: 5   caught by the contract: 0
  credits they still collected: Rs 962
  Auditor's plausibility check, public chain data only:
    tampered flats flagged: 5 / 5
    honest flats wrongly flagged: 0 / 174` },
    cap: "As the simulation printed them in October. Left, the hottest day load by load in the four scenarios. Right, the ledger's report for the month, shortened: forged records are rejected and every overridden car is caught, because the society owns the charger meters. Five tampered air-conditioner controllers are not caught by the contract at all, only afterwards by an auditor reading the public record.",
    src: "Society simulation outputs (hottest_day.png, ledger_report.txt), unedited apart from shortening · assumed behaviour",
  },
  observe: {
    kind: "seq", cols: 3, spread: true,
    panels: [
      { svg: D + "fig-observe-1.svg", label: "what exists: rooftops with solar, filled. Never given to the system" },
      { svg: D + "fig-observe-2.svg", label: "what it observes: detections, some missed, one false; three cells unseen" },
      { svg: D + "fig-observe-3.svg", label: "what it believes: solar rooftops per cell, and ? where it saw nothing" },
      { svg: D + "fig-observe-4.svg", label: "where it looks next: the unseen cell that could change the choice" },
      { svg: D + "fig-observe-5.svg", label: "one survey: that cell is now known" },
      { svg: D + "fig-observe-6.svg", label: "the decision moves: one cell out, the surveyed cell in" },
    ],
    cap: "One decision in an invented neighbourhood: pick the three cells with the most rooftop solar. The system starts from (2), not (1). Judging its choice against (1) happens afterwards, by the evaluator, and is kept apart from what the system sees.",
    src: "Drawing · synthetic, seeded · no Solar City data, imagery or geometry",
  },
  worlds: {
    inline: D + "fig-worlds.svg",
    cap: "Two worlds, never chained numerically: environments A–C on one real site, D and E in a synthetic, dimensionless model. What they share is the loop, not data.",
    src: "Diagram, after the audit's list of what may not be claimed.",
  },
  mechanism: {
    inline: D + "fig-mechanism.svg",
    narrow: D + "fig-mechanism-v.svg",
    cap: "One coordination problem, step by step: twelve participants, a requirement of 31 units, at most 62 requested. Most report more than they can give. The adaptive planner checks six reports and asks for exactly 31; the redundancy planner checks none and asks for 44.",
    src: "Environment D, preset C01_base pilot 0, the same public bundle the workbench serves · synthetic · a pilot-range example, not evidence · C-FC003a2-01",
  },
  vr: {
    inline: D + "fig-vr.svg",
    narrow: D + "fig-vr-v.svg",
    cap: "Knowing against tolerating, on the same twelve participants. Checking reports makes the plan cheaper but leaves it short about one time in two. Asking for more nearly always meets the requirement, at a higher price. With redundancy in place, the planner that may also check makes one check and changes nothing.",
    src: "Environment D, preset C01_base pilot 0 · exact evaluation against the hidden capabilities · synthetic · one example, not evidence",
  },
  h1: {
    inline: D + "fig-h1.svg",
    narrow: D + "fig-h1-v.svg",
    cap: "The primary test (H1), rejected. Combining adaptive verification with over-requesting met a 1% expected-shortfall requirement 0.14% more cheaply than the better single mechanism (interval 0.04–0.26%), against 2% set in advance. It was clearly cheaper in 2 of 14 conditions. H1 had also failed in the pilot, and the design was then corrected: this is an evaluation on held-out seeds, not an independent or external replication, for the planners tested.",
    src: "C-FC003a2-02 · synthetic · preregistered primary",
  },
  h4: {
    inline: D + "fig-h4.svg",
    cap: "The value of one first check, before paying for it, without (open) and with (filled) the option to over-request; means over 60 held-out scenarios and three shortfall prices. It falls in all 14 conditions, from 1.40 to 0.24 in the base condition. This is the value of one check, not a cost saving. C12, a demanding condition with a severe outage, is the outlier at 6.80.",
    src: "C-FC003a2-05 · synthetic · secondary, uncorrected; rule written with pilot results known",
  },
  frontiers: {
    inline: D + "fig-frontiers.svg",
    cap: "Cost against expected shortfall for four planners in three conditions; each point a shortfall price, means over 60 held-out scenarios. Planners that cannot over-request level off near 10% and never reach the 1% requirement. Where over-request only and both coincide, one line hides the other. At 1%: 39.9 and 39.9 in the base condition, 39.9 and 39.5 with cheap checks, 49.4 and 49.4 under a correlated global outage. The base condition is not the outage's independent-failure twin; the matched comparison is in the note below.",
    src: "C-FC003a2-02 · C-FC003a2-06 · synthetic, principal run with documented execution deviations (C-FC003a2-01)",
  },
  evolution: {
    inline: D + "fig-evolution.svg", minw: 600,
    cap: "The research as it moved. Struck through: what I expected and did not find. Arrows: what came back. Indented: the correction, and what it changed in the next experiment. The observation-world entries name what happened to the method, not the site's results.",
    src: "From the experiment register, the claims register of 13 December 2026 and the audit's list of what may not be claimed",
  },
  frags: {
    kind: "pair",
    a: { inline: D + "fig-frag-qd.svg", label: "requests capped at the requirement made two rules identical" },
    b: { inline: D + "fig-frag-leak.svg", label: "the observation leak and its correction" },
    cap: "Two errors that changed the design. Left: in FC003a the planner could not ask for more than the requirement, so the two allocation rules being compared were the same rule. Right: the observations had been built with the census that was meant only for judging; they were rebuilt from the detector alone.",
    src: "C-FC003a-04 · C-OBS-01 · diagrams",
  },
  shots: {
    kind: "shots",
    items: [
      { src: D + "wb-d-start.jpg", w: 1600, h: 783, label: "environment D before anything is revealed: twelve synthetic participants, a requirement of 31, truth withheld" },
      { src: D + "wb-d-plan.jpg", w: 1600, h: 1128, label: "each participant's report (dashed) and the coordinator's belief; the redundancy planner asks for 44" },
      { src: D + "wb-d-verify.jpg", w: 1600, h: 1128, label: "the adaptive planner verifies six reports (V) and asks for exactly 31" },
      { src: D + "wb-d-planners.jpg", w: 1600, h: 553, label: "every planner on the same preset, and what each believed its plan would achieve" },
      { src: D + "wb-d-revealed.jpg", w: 1600, h: 1051, label: "evaluation: the hidden capabilities revealed and the plan's true shortfall, after the decision is frozen" },
    ],
    cap: "Environment D on the public workbench, in five states of one preset. Decisions come first; evaluation is a separate step that freezes them.",
    src: "Screenshots of the production workbench, 14 December 2026 · synthetic · preset C01_base pilot 0",
  },
  benchE: {
    kind: "pair",
    a: { img: D + "wb-e-steps.jpg", w: 1600, h: 1105, alt: "Workbench environment E: the adaptive planner's first step, the gross value of verifying each report against the price of a check; it verifies participant 3 and then stops." },
    b: { img: D + "wb-e-frontier.jpg", w: 1600, h: 1058, alt: "Workbench environment E: true cost against true expected shortfall for every planner along its knob, after evaluation." },
    cap: "Environment E. Left: the adaptive planner deciding, one check at a time, whether a check is worth its price; here it makes one and stops. Right: every planner's true cost against its true shortfall, once the truth is revealed.",
    src: "Screenshots of the production workbench, 14 December 2026 · synthetic · preset C01_base pilot 0",
  },
  programme: {
    inline: D + "fig-programme-axo.svg", spread: true,
    cap: "Three projects as three layers of one place. Only the solid lines exist: Solar City's census and detections, handed over as a versioned interface. Electrical states are built in Solar City but not delivered; design options and decisions from Permutation City are proposed. The census is never read as the network.",
    src: "Drawing of an invented block, from the programme map of 13 December 2026",
  },
  testbed: {
    inline: D + "fig-testbed.svg", spread: true,
    cap: "A proposed testbed, drawn apart. At the bottom, Solar City's LAB01 design: a 12 V, current-limited DC model of a four-segment feeder, its loads, a PV-like injection and four sensors logged on one bus. Above it, what Feedback City would add: an agent at each node, the messages between them, the coordination mechanisms, and people who set the objectives and can override.",
    src: "Proposed research · LAB01 from Solar City's design (designed, nothing bought or built) · upper layers not designed in detail",
  },
  physical: {
    kind: "seq", cols: 2,
    panels: [
      { svg: D + "fig-physical-1.svg", label: "sensing at every node" },
      { svg: D + "fig-physical-2.svg", label: "local agents, talking to each other" },
      { svg: D + "fig-physical-3.svg", label: "energy moved between nodes" },
      { svg: D + "fig-physical-4.svg", label: "people set the terms, and can override" },
    ],
    cap: "The physical loop I would like to test, as four states of one small feeder. Proposed, not built.",
    src: "Drawing · proposed research",
  },
};

const chapters = [
  {
    n: "01", name: "the idea", title: "The city as a feedback system",
    rec: [["work", "society simulation · ledger"], ["world", "assumed data"], ["became", "a frozen prototype"], ["record", "October 2026"]],
    body: [
      { html: `<p>The question I started with was a large one: what if a city could observe how it is functioning,
evaluate it and adapt, continuously rather than once every few years? Drawn out, it is a loop.</p>` },
      { fig: "loop" },
      { html: `<p>I tried it first on a reference housing society in the NCR, described from typical numbers rather
than surveyed: about 600 flats behind one electricity meter, with a residents' association that already sets the
rules inside.</p>` },
      { fig: "society" },
      { html: `<p>I simulated a summer month, then the same month with every promise, meter reading and payment kept in
a signed, shared ledger.</p>` },
      { fig: "peak" },
      { fig: "month" },
      { fig: "archive" },
      { html: `<p>Coordination fixed ordinary days but not the hottest nights. The ledger could check only the sensors
the society owned. And the loop could only act on what it could see.</p>` },
    ],
  },
  {
    n: "02", name: "observing", title: "Deciding from what a detector reports",
    rec: [["work", "FC001, FC002, FC002b"], ["world", "observed · one site"], ["became", "the questions the later work kept"], ["reference", "my rooftop solar census for Solar City"]],
    body: [
      { html: `<p>So I turned to observation. For Solar City I had counted rooftop solar in one neighbourhood by hand,
and an open detection model had looked at the same roofs. The system was given only the detections; the count
stayed with the evaluator, to judge decisions afterwards. The drawing below uses an invented neighbourhood.</p>` },
      { fig: "observe" },
      { html: `<p>On the real site I asked whether it matters where a detector's misses fall, where the next costly
look should go, and which observations to trust. One site and one detector can raise these questions but not
generalise them, so the next experiments moved to a synthetic model.</p>` },
      { fig: "worlds" },
      { notes: "The results on the observed site are not shown here. They wait for Solar City to clear the data and imagery for publication." },
    ],
  },
  {
    n: "03", name: "coordinating", title: "Knowing or tolerating",
    rec: [["work", "FC003a, FC003a-2 · preregistered"], ["world", "synthetic"], ["became", "H1 rejected; verification and redundancy substitute"], ["claims", "C-FC003a2-01 · -02 · -05 · -06"]],
    body: [
      { html: `<p>The coordination experiments are synthetic: no households, no network, and no number from the
observed site. Participants promise capacity towards a shared requirement; some reports are wrong, and anyone may be
unavailable on the day. The planner can pay to check a report, which is knowing, or ask for more than it needs,
which is tolerating.</p>` },
      { fig: "mechanism" },
      { fig: "vr" },
      { html: `<p>That is one example. The preregistered test asked whether doing both is meaningfully cheaper than
the better of the two alone, over 14 conditions and held-out seeds. For the planners tested, it is not. The saving
was small, not zero.</p>` },
      { fig: "h1" },
      { html: `<p>A single check shows why: once the planner can over-request, a first check is worth much less, in
every condition.</p>` },
      { fig: "h4" },
      { html: `<p>What redundancy costs depends on how failures arrive.</p>` },
      { fig: "frontiers" },
      { notes: "Correlated failures: over-requesting alone cost 7.6 and 12.1 units more (about 20% and 32%) than with independent failures of the same average availability; a planner blind to the correlation was not shown to cost more (interval includes zero). The correlated conditions were recalibrated after a pilot in which this test failed · C-FC003a2-06 · synthetic. The principal run deviated in execution (a failed first attempt, six workers, a modified driver) without changing seeds, configuration or analysis · C-FC003a2-01." },
    ],
  },
  {
    n: "04", name: "what didn't hold", title: "What didn't hold",
    rec: [["work", "the whole sequence"], ["world", "assumed · observed · synthetic"], ["became", "rejected, inconclusive, untestable, corrected"], ["claims", "named in the drawing"]],
    body: [
      { html: `<p>Several tests did not hold up, and some of the most useful moments were errors of my own.</p>` },
      { fig: "evolution" },
      { fig: "frags" },
      { notes: "The coordination results are synthetic. Secondary tests are uncorrected for multiple testing. Most FC003a-2 decision rules were written with pilot results known, so its principal results are an evaluation on held-out seeds, not an independent or external replication." },
    ],
  },
  {
    n: "05", name: "workbench", title: "The workbench",
    rec: [["work", "demonstrator · cycle 08"], ["world", "synthetic release"], ["became", "public"], ["claims", "replays the audited bundles"]],
    body: [
      { html: `<p>The workbench lays the coordination experiments out as two environments, D and E. You change the
conditions, watch the planner decide, and only then ask to see what was actually there. It replays released
results; its presets come from the pilot range, so they are examples to explore, not evidence.</p>` },
      { bench: true },
      { fig: "shots" },
      { fig: "benchE" },
    ],
  },
  {
    n: "06", name: "three projects", title: "Beside Solar City and Permutation City",
    rec: [["work", "the research programme"], ["world", "three projects"], ["became", "one interface delivered"], ["record", "programme map"]],
    body: [
      { html: `<p>Feedback City sits between two other projects of mine. Permutation City generates spatial form from
a site's ecological conditions. Solar City asks what is physically there: rooftop solar, and the low-voltage network
it connects to. Feedback City asks how decisions get made when that is only partly known.</p>` },
      { fig: "programme" },
    ],
  },
  {
    n: "07", name: "proposed, not started", title: "Towards a physical loop", proposed: true,
    rec: [["work", "a bench testbed, then FC003b"], ["world", "physical"], ["became", "proposed, not started"], ["claims", "none"]],
    body: [
      { html: `<p>Everything so far is a model. The only real-world observations in the project are the rooftop census
and a detector's output for one neighbourhood; no electrical network has been observed or experimented on. The next
phase would close the loop on physical things, at a safe scale.</p>` },
      { fig: "testbed" },
      { html: `<p>The questions I want to take there are about where the intelligence sits: many small agents deciding
locally instead of one planner, software meeting the devices it controls, and people able to set the objectives,
grant permissions and override what the system decides.</p>` },
      { fig: "physical" },
      { notes: "Nothing in this entry has been bought, built or measured. FC003b, allocating the loads a community can shift, needs real load and flexibility data I don't have yet." },
    ],
  },
];

// an entry holding a spread (a figure as wide as margin and entry together) lets its margin scroll away,
// so the spread never runs under it
for (const c of chapters) c.spread = c.body.some((p) => p.fig && (figs[p.fig].spread || figs[p.fig].kind === "shots"));

// figure numbers in page order: the contents figure first, then each entry's figures as they appear
const order = ["sequence"];
for (const c of chapters) for (const p of c.body) if (p.fig) order.push(p.fig);
for (const k of order) if (!figs[k]) throw new Error("feedbackCity: unknown figure " + k);

module.exports = {
  figs,
  chapters,
  num: (k) => "fig." + String(order.indexOf(k) + 1).padStart(2, "0"),
  disclosure: "I set the research direction and the questions, and the interpretation is mine; the Solar City census is my own data. The code, the simulations and the experiments were implemented with AI coding assistants, and the later results were checked by an independent recomputation conducted by a separate AI agent within the research workflow. The drawings on this page were generated by scripts from the research record, also with AI assistance. None of it has been peer reviewed, replicated outside that workflow or audited by an independent human.",
  sources: "Every number from the experiments is synthetic and comes from the audited claims register of 13 December 2026, cited by claim id; the society figures are from the October simulation on assumed data. The neighbourhood in entry 02 is invented. The workbench's code is MIT-licensed; its documents, diagrams and synthetic data are CC BY 4.0.",
};
