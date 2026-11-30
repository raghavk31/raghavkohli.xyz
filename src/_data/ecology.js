// What the work is for: ecology, branched into the resources we live on, with education and economy
// running across every one of them. The homepage draws it (ecologyViz.js) and its nodes filter the
// grid, so each `id` is also a `topics:` value in src/projects/*.md.
// Every sentence here is Raghav's own, from his note of 2026-10-05. Trim, don't rewrite.
// Every node has a callout box on the diagram (index.njk); a node without a `note` shows "[note]"
// until he writes one.
module.exports = {
  root: "ecology",
  resources: [
    { id: "energy",    label: "energy", lead: true },   // drawn in the middle of the row, a size up
    { id: "food",      label: "food",      note: "no one has to be hungry" },
    { id: "water",     label: "water",     note: "no one in dearth of water, no one dying due to flooding" },
    { id: "waste",     label: "waste" },
    { id: "air",       label: "air",       note: "no one breathing in poisonous air" },
    { id: "mobility",  label: "mobility" },
    { id: "buildings", label: "buildings", note: "buildings and materiality" },
  ],
  threads: [
    { id: "education", label: "education", note: "we are educated to understand and study these resources" },
    { id: "economy",   label: "economy",   note: "to innovate with production, consumption and re-production, and to use our skills to serve and earn too",
      along: ["produce", "consume", "re-produce"] },
  ],
  // his own words, 2026-11-30: the question first, then three paragraphs.
  statement: [
    "How can abundance and scarcity coexist within the same environment?",
    "We have developed extraordinary ways of producing resources, yet we struggle to manage, distribute and replenish them in ways that enable everyone to live well.",
    "I am curious about how we can rethink these systems. How materials transform, how one resource feeds into another, how individual actions shape collective outcomes, and what we can learn from the way nature works.",
    "Much of my work is an attempt to understand these relationships and build things that help us live a little better, without costing the planet more.",
  ],
};
