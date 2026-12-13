// Feedback City (final, 2026-12-14): the words, figures and captions of the research-notebook page
// (layout src/_includes/feedback-city.njk; the page's facts are in src/projects/24-feedback-city.md).
//
// Sources, read only, feedback-city-cycle-02 at d2fc3d2 (tag cycle-08-final): audit/cycle-08/PUBLIC_FINDINGS.md
// items 8-17 and DO_NOT_CLAIM.md (binding), claims_register.json, programme/PROGRAMME_MAP.md,
// docs/FUTURE_WORK.md; Solar City's handover of 13 Dec 2026 for the bench testbed (designed, not built).
// The society simulation (October 2026, assumed data) predates the claims register; its one number is
// from that simulation's outputs, as on the earlier page.
//
// Publication boundary: nothing here is derived from the observed environments A-C (Solar City's
// fc-interface data) or states an observed-world finding. Those wait for Solar City's redistribution
// answer. Every quantitative claim is synthetic [SYN] and cites its claim id.
// Figures are drawn by scripts/make-feedback-city-figs.py.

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
  peak: {
    inline: D + "fig-peak.svg",
    cap: "The hottest day of a simulated summer month in one housing society, in 15-minute steps: grid draw against the contract demand. Coordinating the society's own loads brings this day's peak from 123% to 107% of the contract.",
    src: "Society simulation, October 2026 · assumed data, before the claims register",
  },
  worlds: {
    inline: D + "fig-worlds.svg",
    cap: "Two worlds, never chained numerically: environments A–C on one real site, D and E in a synthetic, dimensionless model. What they share is the loop, not data.",
    src: "Diagram, after the audit's list of what may not be claimed.",
  },
  h1: {
    inline: D + "fig-h1.svg",
    narrow: D + "fig-h1-v.svg",
    cap: "The primary test (H1), rejected. Combining adaptive verification with over-requesting met a 1% expected-shortfall requirement 0.14% more cheaply than the better single mechanism (interval 0.04–0.26%), against 2% set in advance. It was clearly cheaper in 2 of 14 conditions. H1 had also failed in the pilot; the design was then corrected, so this is a replication on held-out seeds, for the planners tested.",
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
  programme: {
    inline: D + "fig-programme.svg",
    cap: "Feedback City between Solar City and Permutation City. Only the solid line exists: Solar City's census and detections, handed over as a versioned interface. The dashed lines are built but not delivered, or only proposed.",
    src: "Diagram, from the programme map.",
  },
};

const chapters = [
  {
    n: "01", name: "the idea", title: "The city as a feedback system",
    rec: [["work", "society simulation · ledger"], ["world", "assumed data"], ["became", "a frozen prototype"], ["record", "October 2026"]],
    body: [
      { html: `<p>The question I started with was a large one: what if a city could observe how it is functioning,
evaluate it and adapt, continuously rather than once every few years? Drawn out, it is a loop. Observe,
form a belief about what is there, decide, act, and observe again.</p>` },
      { fig: "loop" },
      { html: `<p>I tried it first on a reference housing society in the NCR, described from typical numbers:
about 600 flats behind a single electricity meter, with pumps, lifts, cars, air conditioners and rooftop
solar, and a residents' association that already sets the rules inside. I simulated a summer month, then
the same month with every promise, meter reading and payment kept in a signed, shared ledger.</p>
<p>Coordinating the society's own loads fixed ordinary days but not the hottest nights. The ledger could
only check the sensors the society owned. And the loop could only act on what it could see.</p>` },
      { fig: "peak" },
    ],
  },
  {
    n: "02", name: "observing", title: "Deciding from what a detector reports",
    rec: [["work", "FC001, FC002, FC002b"], ["world", "observed · one site"], ["became", "the questions the later work kept"], ["reference", "my rooftop solar census for Solar City"]],
    body: [
      { html: `<p>So I turned to observation. For Solar City I had counted rooftop solar installations in one
neighbourhood by hand, and an open detection model had looked at the same roofs. That gave me an
imperfect observation of a real place, and a separate count to judge it against.</p>
<p>The experiments gave the system only the detections. The census stayed with the evaluator, to judge
decisions afterwards. I asked three things in turn: does it matter where a detector's misses fall, and
not only how many there are; where should the next costly look go; and which observations should be
trusted.</p>
<p>One site and one detector can raise these questions but not generalise them. The next experiments
took them into a synthetic model, where the conditions could be varied.</p>` },
      { fig: "worlds" },
    ],
  },
  {
    n: "03", name: "coordinating", title: "Knowing or tolerating",
    rec: [["work", "FC003a, FC003a-2 · preregistered"], ["world", "synthetic"], ["became", "H1 rejected; verification and redundancy substitute"], ["claims", "C-FC003a2-01 · -02 · -05 · -06"]],
    body: [
      { html: `<p>The coordination experiments are synthetic: no households, no network, and no number from the
observed site. Participants promise capacity towards a shared requirement. Some reports are wrong, and
some participants fail when they are needed. The planner can pay to verify a report, which is knowing,
or ask for more than it needs, which is tolerating.</p>
<p>The preregistered primary test asked whether doing both is meaningfully cheaper than the better of the
two alone. For the planners tested, in this model, it is not. The saving was a small fraction of the
threshold fixed in advance: small, not zero.</p>` },
      { fig: "h1" },
      { html: `<p>A single check shows why. Once the planner can over-request, a first check is worth much less,
in every condition. Here verification and redundancy substitute for each other.</p>` },
      { fig: "h4" },
      { html: `<p>What redundancy costs depends on how failures arrive. When participants fail together rather
than independently, meeting the same requirement by over-requesting costs much more.</p>` },
      { fig: "frontiers" },
      { notes: "Correlated failures: over-requesting alone cost 7.6 and 12.1 units more (about 20% and 32%) than with independent failures of the same average availability; a planner blind to the correlation was not shown to cost more (interval includes zero). The correlated conditions were recalibrated after a pilot in which this test failed · C-FC003a2-06 · synthetic. The principal run deviated in execution (a failed first attempt, six workers, a modified driver) without changing seeds, configuration or analysis · C-FC003a2-01." },
    ],
  },
  {
    n: "04", name: "what didn't hold", title: "What didn't hold",
    rec: [["work", "FC003a, FC003a-2"], ["world", "synthetic"], ["became", "rejected, inconclusive, untestable"], ["claims", "listed in the entry"]],
    body: [
      { html: `<p>Several tests did not hold up.</p>` },
      { list: [
        { s: "rejected", t: "Combining verification with redundancy was not meaningfully cheaper than redundancy alone.", c: "C-FC003a2-02 · preregistered primary" },
        { s: "rejected", t: "Deciding adaptively how many checks to make was not meaningfully cheaper than the best fixed number of checks.", c: "C-FC003a2-03" },
        { s: "inconclusive", t: "A planner blind to correlated failures was not shown to cost more; support in the pilot did not replicate.", c: "C-FC003a2-06 (H5b)" },
        { s: "rejected", t: "In the earlier coordination experiment, choosing which reports to verify by decision theory did no better than simple rules, where simple rules are close to the best possible.", c: "C-FC003a-01 · preregistered" },
        { s: "untestable", t: "One test could not be run as designed: with requests capped at the requirement, the two rules compared were identical.", c: "C-FC003a-04" },
      ] },
      { notes: "All synthetic. Secondary tests are uncorrected for multiple testing. The FC003a-2 design was corrected after a failed pilot, and most of its decision rules were written with pilot results known, so its results are replications on held-out seeds, not independent confirmations." },
    ],
  },
  {
    n: "05", name: "workbench", title: "The workbench",
    rec: [["work", "demonstrator · cycle 08"], ["world", "synthetic release"], ["became", "public"], ["claims", "replays the audited bundles"]],
    body: [
      { html: `<p>The workbench lays the coordination experiments out as two environments, D and E. You can
change the conditions, watch the planner decide, and only then ask to see what was actually there. It
replays released results. Its presets come from the pilot range: examples to explore, not evidence.</p>` },
      { bench: "open the workbench" },
    ],
  },
  {
    n: "06", name: "three projects", title: "Beside Solar City and Permutation City",
    rec: [["work", "the research programme"], ["world", "three projects"], ["became", "one interface delivered"], ["record", "programme map"]],
    body: [
      { html: `<p>Feedback City sits between two other projects of mine. Solar City asks what is physically there:
rooftop solar, and the low-voltage network it connects to. Permutation City generates urban form from
the ecological conditions of a site. Feedback City asks how decisions get made when what those projects
describe is only partly known.</p>
<p>Only one connection exists so far: Solar City's census and detections, handed over as a versioned
interface. The others are designed or proposed.</p>` },
      { fig: "programme" },
    ],
  },
  {
    n: "07", name: "proposed, not started", title: "Towards a physical loop", proposed: true,
    rec: [["work", "a bench testbed, then FC003b"], ["world", "physical"], ["became", "proposed, not started"], ["claims", "none"]],
    body: [
      { html: `<p>Everything so far is a model. The next phase would close the loop on physical things. Solar
City has designed a small extra-low-voltage bench model of a distribution network: real sensors, devices
and flows of energy at a safe scale. Nothing has been bought or built. FC003b would allocate
flexibility, the loads a community can shift, and needs real load and flexibility data that I don't
have yet.</p>
<p>The questions I want to take there are about where the intelligence sits: many small agents deciding
locally instead of one planner, the same participants meeting again and again, software meeting the
devices it controls, and people able to see, question and override what the system decides.</p>` },
    ],
  },
];

// figure numbers in page order: the contents figure first, then each entry's figures as they appear
const order = ["sequence"];
for (const c of chapters) for (const p of c.body) if (p.fig) order.push(p.fig);

module.exports = {
  figs,
  chapters,
  num: (k) => "fig." + String(order.indexOf(k) + 1).padStart(2, "0"),
  disclosure: "I set the research direction and the questions, and the interpretation is mine; the Solar City census is my own data. The code, the simulations and the experiments were implemented with AI coding assistants, and the later results were checked by an independent recomputation conducted by a separate AI agent within the research workflow. None of it has been peer reviewed, replicated outside that workflow or audited by an independent human.",
  sources: "Every number from the experiments is synthetic and comes from the audited claims register of 13 December 2026, cited by claim id; the society figure is from the October simulation on assumed data. The workbench's code is MIT-licensed; its documents, diagrams and synthetic data are CC BY 4.0.",
};
