// The homepage gallery (homepage refinement, 2026-12-08): the work as a composed exhibition on a twelve-column
// grid. One list, in one order, shared by the three looks under review (/home/a/, /home/b/, /home/c/), so they
// differ only in where things sit and how big they are, never in what is shown.
//
//   kind     project | set (several plans as one exhibit) | type (no picture yet: the question, set in type)
//   title    the project's `title` (src/projects/*.md) or the set's (src/_data/sets.js)
//   imgs     keys of src/_data/homeImages.json (scripts/make-home-images.py makes them). Several = a row of them.
//   a, b, c  where it sits in each look on the desktop grid (1180px and up):
//              c   first column (1-12)       s   columns the picture spans
//              dy  drop from the row's top, in 14px steps (asymmetry; 0 in the quiet look)
//              n   its note: "r" right of it, "l" left of it, "b" below its caption, "-" not shown here
//              ns  columns the note spans when beside it (a column of space always separates the two)
//            Tablet and phone placements are worked out from these below, so a new project needs only this.
//   group    a section row: the group's (label), the same groups as src/_data/groups.js
//   slot     a cell for his pinned notes that name no project (gallery.js fills them in page order)
//
// Rows: CSS grid starts a new row whenever an item's first column is left of the one before it, or it would
// overlap. Empty cells are deliberate.
//
// To add a project: put its picture in make-home-images.py, then one line here in its group, with a place in
// each look. Change its prominence by changing `s`.

const P = (title, imgs, a, b, c) => ({ kind: "project", title, imgs, a, b, c });
const IMG = require("./homeImages.json");
// width over height of an exhibit's pictures side by side (a type tile is 4:3)
const ratio = (it) => it.imgs.length ? it.imgs.reduce((r, k) => r + IMG[k].w / IMG[k].h, 0) : 4 / 3;

const items = [
  { group: "(code & systems)", a: {}, b: {}, c: {} },
  P("Feedback City", ["feedback-city"],
    { c: 1, s: 6, n: "r", ns: 3 },
    { c: 1, s: 4 },
    { c: 1, s: 6, n: "b" }),
  P("Solar City", ["solar-city-1", "solar-city-2", "solar-city-3"],
    { c: 5, s: 6, dy: 2, n: "l", ns: 3 },
    { c: 5, s: 4 },
    { c: 8, s: 5, dy: 9, n: "b" }),
  P("Permutation City", ["permutation-city"],
    { c: 2, s: 4, dy: 7, n: "b" },
    { c: 9, s: 4 },
    { c: 2, s: 4, n: "b" }),
  P("Climate Code", ["climate-code"],
    { c: 8, s: 5, n: "b" },
    { c: 1, s: 4 },
    { c: 7, s: 6, dy: 6, n: "b" }),

  { group: "(participatory)", a: {}, b: {}, c: {} },
  { kind: "type", title: "Perspectives", imgs: [],
    a: { c: 1, s: 3, dy: 4, n: "b" }, b: { c: 1, s: 4 }, c: { c: 1, s: 4, n: "b" } },
  P("Living Heritage", ["living-heritage"],
    { c: 6, s: 7, n: "b" },
    { c: 5, s: 4 },
    { c: 5, s: 5, dy: 5, n: "r", ns: 2 }),
  P("Koliwadas", ["koliwadas"],
    { c: 4, s: 3, n: "r", ns: 2 },
    { c: 9, s: 4 },
    { c: 2, s: 3, n: "b" }),
  P("Rebel Bodies Rebel Cities", ["rebel-bodies"],
    { c: 2, s: 5, n: "b" },
    { c: 1, s: 4 },
    { c: 6, s: 5, dy: 7, n: "b" }),
  P("Urban Performances", ["urban-performances"],
    { c: 8, s: 2, dy: 10, n: "r", ns: 2 },
    { c: 5, s: 4 },
    { c: 11, s: 2, n: "-" }),

  { group: "(plans & policy)", a: {}, b: {}, c: {} },
  { kind: "set", title: "City Climate Action Plans", imgs: ["plans-ahmedabad", "plans-vadodara", "plans-surat"],
    a: { c: 1, s: 9, n: "b" }, b: { c: 1, s: 8 }, c: { c: 1, s: 7, n: "b" } },
  P("Malaysia GCAP", ["gcap"],
    { c: 10, s: 3, dy: 16, n: "b" },
    { c: 9, s: 4 },
    { c: 9, s: 3, dy: 11, n: "b" }),
  { slot: "s1", a: { c: 1, s: 2, dy: 2 }, b: null, c: { c: 1, s: 2, dy: 3 } },
  P("State of Cities", ["state-of-cities"],
    { c: 4, s: 5, dy: 4, n: "b" },
    { c: 1, s: 4 },
    { c: 4, s: 6, n: "b" }),
  P("Urban Greening Policy", ["urban-greening"],
    { c: 10, s: 3, n: "b" },
    { c: 5, s: 4 },
    { c: 11, s: 2, dy: 8, n: "-" }),

  { group: "(computational & spatial)", a: {}, b: {}, c: {} },
  P("Water Urbanism", ["water-urbanism"],
    { c: 2, s: 9, n: "b" },
    { c: 1, s: 4 },
    { c: 1, s: 7, n: "b" }),
  P("Generative Techniques", ["generative-techniques"],
    { c: 1, s: 4, n: "b" },
    { c: 5, s: 4 },
    { c: 9, s: 4, dy: 9, n: "b" }),
  P("One is to One", ["one-is-to-one"],
    { c: 7, s: 2, dy: 8, n: "r", ns: 2 },
    { c: 9, s: 4 },
    { c: 3, s: 3, n: "r", ns: 2 }),
  P("Eco-Machine", ["eco-machine"],
    { c: 3, s: 5, n: "b" },
    { c: 1, s: 4 },
    { c: 9, s: 4, dy: 5, n: "b" }),
  { slot: "s2", a: { c: 10, s: 3, dy: 6 }, b: null, c: null },

  { group: "(early work)", a: {}, b: {}, c: {} },
  P("Utopias to Heterotopias", ["utopias"],
    { c: 1, s: 2, n: "-" },
    { c: 1, s: 4 },
    { c: 1, s: 3, n: "-" }),
  P("Exploring Majuli", ["majuli"],
    { c: 4, s: 3, dy: 4, n: "-" },
    { c: 5, s: 4 },
    { c: 5, s: 3, dy: 3, n: "-" }),
  P("Pune Metro", ["pune-metro"],
    { c: 9, s: 4, n: "-" },
    { c: 9, s: 4 },
    { c: 9, s: 3, n: "-" }),
];

// the looks under review: what each is, for the switch at the top of /home/<id>/
const looks = [
  { id: "a", name: "editorial grid", hint: "asymmetric, large anchors, notes in the gaps" },
  { id: "b", name: "quiet gallery", hint: "one size, one rhythm, maximum restraint" },
  { id: "c", name: "composed archive", hint: "one grid, a few prominent pictures, placed notes" },
];

// tablet (718-1179px, twelve columns) and phone (six columns): a picture keeps its rank, not its exact place.
// Each group is packed in order: on a tablet a large picture takes eight columns, a middle or small one six
// (two to a row); on a phone large and middle pictures take the width and small ones pair up, three and three.
function derive(p) {
  if (!p || p.s == null) return p;
  return Object.assign({ dy: 0, n: "b", ns: 2 }, p);
}
function pack(look) {
  let tc = 1, pc = 1;
  for (const it of items) {
    if (it.group) { tc = 1; pc = 1; continue; }
    if (it.slot) continue;                       // the note cells are a desktop thing
    const p = it[look];
    if (!p || p.s == null) continue;
    // an upright picture takes fewer columns, so a portrait map is not a column of its own down the page
    const r = ratio(it);
    const ts = p.s >= 7 || it.kind === "set" ? 8 : r < 1.15 ? 4 : 6;
    if (tc + ts - 1 > 12) tc = 1;
    p.tc = tc; p.ts = ts; tc += ts;
    if (ts === 8) tc = 13;                       // a large one has its row to itself, the rest left as air
    const ps = (p.s <= 3 || r < 1.15) && it.kind !== "set" && it.imgs.length < 2 ? (r < 1.15 ? 4 : 3) : 6;
    if (pc + ps - 1 > 6) pc = 1;
    p.pc = pc; p.ps = ps; pc += ps;
  }
}

function check(it, look) {
  const p = it[look];
  if (!p || p.s == null) return;
  const ns = p.n === "r" || p.n === "l" ? (p.ns || 2) + 1 : 0;
  const from = p.n === "l" ? p.c - ns : p.c, to = p.c + p.s - 1 + (p.n === "r" ? ns : 0);
  if (from < 1 || to > 12) throw new Error(`homeGallery: ${it.title || it.slot} in look ${look} runs off the grid (${from}-${to})`);
}

// B, the quiet gallery, is not hand-placed: four across in each group, a set two wide, no drops, every note
// in the notebook. Its `b` entries above are ignored.
// Each group ends in cells for his notes on it (noteGroups below): the empty cells its last row leaves, or,
// when that row is full, a row of four under it, so every group's notes sit in white space under its work.
(function quiet() {
  let col = 1;
  const out = [];
  const close = (g) => {
    if (!g) return;
    let c = col > 1 ? col : 1;
    for (; c + 2 <= 12; c += 3) out.push({ slot: "n-" + g + "-" + c, noteGroup: g, a: null, c: null, b: { c, s: 3, dy: 0, n: "b" } });
  };
  let g = null;
  for (const it of items) {
    if (it.group) { close(g); g = it.group; col = 1; out.push(it); continue; }
    if (it.slot) { it.b = null; out.push(it); continue; }
    const s = it.kind === "set" ? 6 : 3;
    if (col + s - 1 > 12) col = 1;
    it.b = { c: col, s, dy: 0, n: "b" };
    col += s;
    if (col > 12) col = 1;
    out.push(it);
  }
  close(g);
  items.splice(0, items.length, ...out);
})();

// His pinned notes (the thoughts worker's /pins), each with the group it speaks to, so the gallery puts it
// in that group's white space (gallery.js). Keyed by the pin's id, not its words, so an edit keeps its place.
// A note not listed here goes by a label in it, "(participatory)" or "(solar city)", or else to the notes
// under the work.
const noteGroups = {
  // (code & systems): a city that senses, decides and adjusts
  mxahz3hgloi9rr: "(code & systems)",   // what if a city could observe, evaluate and adapt its own functioning?
  mn13: "(code & systems)",             // can incentives evolve as the behaviours of people change?
  mn21: "(code & systems)",             // feedback loop
  mxai5qg2w9pwd5: "(code & systems)",   // what constitutes intelligence at the scale of a city?
  mn23: "(code & systems)",             // what constitutes intelligence at the scale of a city? / still thinking about this
  mn19: "(code & systems)",             // relationship between information, agency and responsibility
  mv6xnbnrwrnr8j: "(code & systems)",   // communicating grids / how do we map our cities better …
  // (participatory): people and connection
  mvb8oc3exsfmib: "(participatory)",    // can socially aware AI agents … reinforce human connections …
  mxai8172791yko: "(participatory)",    // perhaps belonging is something one participates in rather than consumes.
  mn16: "(participatory)",              // how much of human connection can be designed for
  mn18: "(participatory)",              // oscillating between the scale of an individual and that of a city
  // (plans & policy): who decides, and for whom
  mxai15u8pd5tlt: "(plans & policy)",   // who decides what constitutes better performance for a city?
  mxai9so0ooo9p3: "(plans & policy)",   // there is often a considerable distance between the people designing policies …
  mve3i1vydzt5lu: "(plans & policy)",   // governing the commons / can we make the consumption of resources more perceptible …
  mv82l8vp80t5l9: "(plans & policy)",   // how do we improve resource efficiency and close its loop?
  // (computational & spatial): form, ecology and movement
  mxai2cu18hlw7x: "(computational & spatial)",   // can an urban form emerge from its ecological conditions?
  mv50n97hls9281: "(computational & spatial)",   // how can cities function like nature? …
  mv6bob55103kuq: "(computational & spatial)",   // ecology, education and economy are the three loops …
  mv81qhvhlutyaf: "(computational & spatial)",   // how could shared autonomous micro-mobility systems manifest …
  // (early work)
  mxd7s95k18nhdq: "(early work)",       // cities of the past
  mwhvqpppeu8lfv: "(early work)",       // the world is now a network of network states …
};

// The line under each name: place · years · kind of work, in that order, every time. Years run open
// ("2026–") while the work goes on. The kind keeps the facts straight: Feedback City is a simulation,
// not a deployment. Taken from each project's desc, period, role and status; [confirm] marks a guess.
const INFO = {
  "Feedback City":               ["Delhi NCR", "2026–", "Simulation"],          // [confirm] place: the lead says "around Delhi"
  "Solar City":                  ["Vijayawada", "2026–", "Research"],
  "Permutation City":            ["Five Indian sites", "2026–", "Computation"],
  "Climate Code":                ["World, city, household", "2026", "Tools"],
  "Perspectives":                ["Delhi, Bangalore", "2025–2026", "Venture"],
  "Living Heritage":             ["Ambli, Ahmedabad", "2019–2020", "Fieldwork"],
  "Koliwadas":                   ["Worli, Mumbai", "2022", "Thesis"],
  "Rebel Bodies Rebel Cities":   ["Bhadra, Ahmedabad", "2018", "Studio"],
  "Urban Performances":          ["Khadia, Ahmedabad", "2018", "Performance"],
  "City Climate Action Plans":   ["Ahmedabad, Vadodara, Surat", "2022–2025", "Climate plans"],
  "Malaysia GCAP":               ["Malaysia", "2023–2024", "Climate plans"],
  "State of Cities":             ["Fifteen Indian cities", "2023", "Report"],
  "Urban Greening Policy":       ["Ahmedabad", "2024–2025", "Policy"],
  "Water Urbanism":              ["Rajgir, Bihar", "2021", "Studio"],
  "Generative Techniques":       ["Ahmedabad", "2020", "Studio"],
  "One is to One":               ["CEPT, Ahmedabad", "2018", "Built"],
  "Eco-Machine":                 ["Mumbai", "2020", "Studio"],
  "Utopias to Heterotopias":     ["Surat", "2019", "Studio"],
  "Exploring Majuli":            ["Majuli, Assam", "2017", "Documentation"],
  "Pune Metro":                  ["Pune", "2021", "Internship"],
};
for (const it of items) {
  if (it.group || it.slot) continue;
  if (!INFO[it.title]) throw new Error(`homeGallery: no info line for ${it.title}`);
  it.info = INFO[it.title];
}
for (const it of items) for (const l of ["a", "b", "c"]) { check(it, l); it[l] = derive(it[l]); }
for (const l of ["a", "b", "c"]) pack(l);

module.exports = { items, looks, noteGroups };
