// Margin notes: small, informal thoughts pinned around the work (his brief, 2026-12-07). Content only;
// index.njk draws them and main.css styles them. To add a note, add a line; to move it, change
// `project`; to take it down without losing it, set `show: false`.
//
//   t        the note, lowercase and informal, as he writes it
//   project  optional. A project's `title` (as in its .md) or a set's title (src/_data/sets.js).
//            Leave it out for a general note.
//   about    optional. The aspect of the project the note is about ("the heat proxy"), shown small
//   card     optional. true = this is the note on the project's homepage card (the hover post-it).
//            One per project; the first one wins. Card notes stay off the (margin notes) desk.
//   status   optional. "still thinking about this" | "yet to test" | "something to revisit" | any text
//   date     optional. "2026-12" or "2026-12-07", shown as written
//   tags     optional. e.g. ["solar city"] for work that has no page of its own yet
//   show     optional. false hides the note everywhere
//
// Placement is fixed: the desk lays the notes out in this order, columns filling top to bottom, and
// each note's small tilt comes from its position in the list, so nothing moves between visits.
// Every note below is Raghav's own wording, from the brief. Ones he wrote that are held back are at
// the foot of the file with the reason.
module.exports = [
  // ---- on the cards (one per project, shown on hover) ----
  { project: "Permutation City", card: true, t: "a slight change in the rules can lead to a dramatically different city." },
  { project: "Climate Code", card: true, t: "can we make the consumption of resources more perceptible to the people consuming them?" },
  { project: "City Climate Action Plans", card: true, t: "i've spent years working on climate action plans. increasingly curious about what happens after a plan is made." },
  { project: "Malaysia GCAP", card: true, t: "how do we move from periodically assessing vulnerability to continuously responding to it?" },
  { project: "State of Cities", card: true, t: "a city's administrative boundary rarely coincides with the boundaries of its resource systems." },
  { project: "Koliwadas", card: true, t: "perhaps we underestimate how much knowledge already exists within the communities we design for." },
  { project: "Living Heritage", card: true, t: "what happens to a shared space when nobody has exclusive ownership over it?" },
  { project: "Rebel Bodies Rebel Cities", card: true, t: "how do we design for emergence?" },
  { project: "Generative Techniques", card: true, t: "how much of a neighbourhood should be designed by an urban designer?" },
  { project: "Water Urbanism", card: true, t: "i keep coming back to this project. much of what i'm exploring computationally now started here." },
  { project: "One is to One", card: true, t: "there are things about materials that you simply cannot understand through drawings." },
  { project: "Eco-Machine", card: true, t: "nature doesn't seem to distinguish between waste management and resource production." },
  { project: "Solar City", card: true, t: "how do we manage what we cannot see?" },
  { project: "Feedback City", card: true, t: "what if a city could observe, evaluate and adapt its own functioning?" },
  { project: "Perspectives", card: true, t: "we started with conversations and tried building a social network around them." },

  // ---- the desk: project notes ----
  { project: "Permutation City", t: "less interested in generating the perfect city. more interested in understanding the possibilities that exist." },
  { project: "Permutation City", t: "what happens when we design for water before we design for people?", status: "still thinking about this" },
  { project: "Permutation City", about: "the scores", t: "the parameters we choose to optimise for are themselves a reflection of our values." },
  { project: "Permutation City", about: "the heat proxy", t: "the simulation works. whether it represents reality is another question.", status: "yet to test" },
  { project: "Permutation City", t: "can an urban form emerge from its ecological conditions?", status: "still thinking about this" },
  { project: "City Climate Action Plans", about: "the ward maps", t: "who accounts for all the embodied energy that goes to waste in our cities?" },

  // ---- the desk: solar city ----
  { project: "Solar City", t: "spent a considerable amount of time looking at rooftops in vijayawada." },
  { project: "Solar City", about: "false alarms", t: "the model seemed to be particularly fascinated by dark concrete roofs." },
  { project: "Solar City", about: "small systems", t: "the smaller solar installations were also the ones the model struggled to see. quite consequential in the indian context." },
  { project: "Solar City", t: "eventually, i'd like to understand what's happening beneath these rooftops, within the grid itself.", status: "something to revisit" },

  // ---- the desk: feedback city ----
  { project: "Feedback City", t: "how small can a unit of governance be?", status: "still thinking about this" },
  { project: "Feedback City", t: "consensus doesn't necessarily mean agreement." },
  { project: "Feedback City", t: "can incentives evolve as the behaviours of people change?", status: "yet to test" },
  { project: "Feedback City", t: "who decides what constitutes better performance for a city?" },

  // ---- the desk: perspectives ----
  { project: "Perspectives", t: "something interesting happened when seekers started wanting to become initiators themselves." },
  { project: "Perspectives", t: "how much of human connection can be designed for?", status: "still thinking about this" },
  { project: "Perspectives", t: "perhaps belonging is something one participates in rather than consumes." },

  // ---- the desk: general ----
  { t: "i find myself oscillating between the scale of an individual and that of a city." },
  { t: "interested in the relationship between information, agency and responsibility." },
  { t: "what happens when people become aware of the systems they are a part of?" },
  { t: "i think a lot about feedback loops these days." },
  { t: "curiosity drives attention." },
  { t: "what constitutes intelligence at the scale of a city?", status: "still thinking about this" },
  { t: "still trying to understand the relationship between efficiency and resilience." },

  // ---- held back (his wording, not shown) ----
  // Perspectives: the page does not yet say why it wound down (its "what failed" section is TKTK),
  // so this waits until that section is written.
  { project: "Perspectives", show: false, t: "the economics of facilitating meaningful human connection turned out to be quite difficult." },
  // Solar City: the write-up says the opposite. Most of the gain came from the right pixel size and a
  // locally set threshold; local labels added only a little (0.03 F1, mostly on small systems).
  { project: "Solar City", show: false, t: "a few dozen locally labelled examples made a considerable difference." },
];
