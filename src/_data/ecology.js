// What the work is for: ecology, branched into the resources we live on, with education and economy
// running across every one of them. The homepage draws it (ecologyViz.js) and its nodes filter the
// grid, so each `id` is also a `topics:` value in src/projects/*.md.
// Every sentence here is Raghav's own: the notes from his brief of 2026-12-07 (they replace the
// 2026-10-05 set), the statement from the same brief. Trim, don't rewrite.
// Every node has a callout box on the diagram (index.njk); a node without a `note` shows "[note]"
// until he writes one.
module.exports = {
  root: "ecology",
  resources: [
    { id: "energy",    label: "energy",    lead: true,   // drawn in the middle of the row, a size up
      note: "can we become participants in the production and management of the energy we consume?" },
    { id: "food",      label: "food",      note: "no one should have to be hungry. particularly when so much of what we produce goes to waste." },
    { id: "water",     label: "water",     note: "no one in dearth of water, no one dying due to an abundance of it." },
    { id: "waste",     label: "waste",     note: "at what point does a material cease to be a resource and become waste?" },
    { id: "air",       label: "air",       note: "no one should have to think twice about the air they breathe." },
    { id: "mobility",  label: "mobility",  note: "the ability to access things, rather than simply the ability to move." },
    { id: "buildings", label: "buildings", note: "where do our buildings come from, and where do they go once we're done with them?" },
  ],
  threads: [
    { id: "education", label: "education", note: "learning to understand the systems we inhabit and how we could contribute to them." },
    { id: "economy",   label: "economy",   note: "how we use our individual capabilities to serve one another, and sustain ourselves in the process.",
      along: ["produce", "consume", "re-produce"] },
  ],
  // his own words, 2026-12-07: the question first, then three paragraphs.
  statement: [
    "How is it that abundance and scarcity coexist within the same environment?",
    "We have developed extraordinary capabilities to produce resources, yet we haven't quite figured out how to manage, distribute and replenish them.",
    "I am curious about the way our resource systems work. How materials transform, how the consumption of one resource could lead to the production of another, how our individual actions influence collective outcomes, and what we could learn from the way nature works.",
    "Through my work, I try to understand some of these relationships and explore ways in which we could live better without consuming more.",
  ],
};
