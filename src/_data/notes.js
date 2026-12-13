// Card notes: the hover post-it on each project's homepage card (his brief, 2026-12-07), read by the
// `cardNote` filter in .eleventy.js. To change one, edit its line; to take it down without losing it,
// set `show: false`. His other margin notes are homepage sticky notes (pins) now: see below.
//
//   t        the note, lowercase and informal, as he writes it
//   project  a project's `title` (as in its .md) or a set's title (src/_data/sets.js)
//   card     true. One per project; the first one wins.
//   show     optional. false hides the note
//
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
  // from his Resilience AI brief, 2026-12-14
  { project: "Resilience AI", card: true, t: "they didn't call it climate. they called it water." },
  { project: "Perspectives", card: true, t: "we started with conversations and tried building a social network around them." },

  // The other margin notes became homepage sticky notes (pins, ids mn01-mn24 in D1) on 2026-12-07,
  // so he can drag, edit and add images to them with the owner key. Edit them on the page, not here.

  // ---- held back (his wording, not shown) ----
  // Perspectives: the page (the exhibit) does not say why it wound down,
  // so this waits until it does.
  { project: "Perspectives", show: false, t: "the economics of facilitating meaningful human connection turned out to be quite difficult." },
  // Solar City: the write-up says the opposite. Most of the gain came from the right pixel size and a
  // locally set threshold; local labels added only a little (0.03 F1, mostly on small systems).
  { project: "Solar City", show: false, t: "a few dozen locally labelled examples made a considerable difference." },
];
