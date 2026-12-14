// The homepage gallery (homepage refinement, 2026-12-08: look B, "the quiet gallery", of three reviewed): the
// work on a twelve-column grid, four across in each group, a set two wide, one size and one rhythm.
//
//   kind     project | set (several plans as one exhibit) | type (no picture yet: the question, set in type)
//   title    the project's `title` (src/projects/*.md) or the set's (src/_data/sets.js)
//   imgs     keys of src/_data/homeImages.json (scripts/make-home-images.py makes them). Several = a row of them.
//   info     the line under its name: place · years · kind of work, in that order (a part may be left out). Years run open
//            ("2026–") while the work goes on; the kind keeps the facts straight (Feedback City is a
//            simulation, not a deployment). From each project's desc, period, role and status.
//   group    a section row: the group's (label), the same groups as src/_data/groups.js
//
// Places are worked out below (`b`, the name the template and main.css know the look by): desktop from the
// order, tablet and phone from the desktop. Each group ends in cells for his notes on it (noteGroups).
//
// To add a project: put its picture in make-home-images.py, then one line here in its group.

const IMG = require("./homeImages.json");
const P = (title, imgs, info) => ({ kind: "project", title, imgs, info });

const items = [
  { group: "(code & systems)" },
  P("Feedback City", ["feedback-city"], ["2026–", "Simulation"]),                       // no place for now (his call)
  P("Solar City", ["solar-city-1", "solar-city-2", "solar-city-3"], ["Vijayawada", "2026–", "Research"]),
  P("Permutation City", ["permutation-city"], ["Five Indian sites", "2026–", "Computation"]),
  P("Climate Code", ["climate-code"], ["World, city, household", "2026", "Tools"]),     // [confirm] place

  { group: "(participatory)" },
  P("Perspectives", ["perspectives"], ["Delhi, Bangalore", "2025–2026", "Venture"]),   // kind confirmed (Venture) · cover: scripts/make-perspectives-cover.py
  P("Living Heritage", ["living-heritage"], ["Ambli, Ahmedabad", "2019–2020", "Fieldwork"]),
  P("Resilience AI", ["resilience-ai"], ["Bahraich, Delhi", "2026", "Field research"]),
  P("Koliwadas", ["koliwadas"], ["Worli, Mumbai", "2022", "Thesis"]),
  P("Rebel Bodies Rebel Cities", ["rebel-bodies"], ["Bhadra, Ahmedabad", "2018", "Studio"]),
  P("Urban Performances", ["urban-performances"], ["Walled city, Ahmedabad", "2018", "Three performances"]),

  { group: "(plans & policy)" },
  { kind: "set", title: "City Climate Action Plans", imgs: ["plans-ahmedabad", "plans-vadodara", "plans-surat"],
    info: ["Ahmedabad, Vadodara, Surat", "2022–2025", "Climate plans"] },
  P("Accounting for Loss and Damage", ["loss-and-damage"], ["Ahmedabad, Surat", "2024", "Research"]),   // research 2024, report published 2026
  P("Malaysia GCAP", ["gcap"], ["Malaysia", "2023–2024", "Climate plans"]),
  P("State of Cities", ["state-of-cities"], ["Fifteen Indian cities", "2023", "Report"]),
  P("Urban Greening Policy", ["urban-greening"], ["Ahmedabad", "2024–2025", "Policy"]),

  { group: "(computational & spatial)" },
  P("Water Urbanism", ["water-urbanism"], ["Rajgir, Bihar", "2021", "Studio"]),
  P("Generative Techniques", ["generative-techniques"], ["Ahmedabad", "2020", "Studio"]),
  P("One is to One", ["one-is-to-one"], ["CEPT, Ahmedabad", "2018", "Built"]),
  P("Eco-Machine", ["eco-machine"], ["Mumbai", "2020", "Studio"]),
];

// (early work): a small archive under the grid, not a group (2026-12-14). Small pictures with a name and
// place · year; each opens the lightbox on every picture from its page, in the page's order (main.js), not
// the page itself. The pages stay at their URLs. A caption is the start of the page's own: its first
// sentence, and the next one too when the first is only a label ("Detail.").
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const GU = require("./growingUp.js");
const lead = (cap) => {
  const ss = String(cap || "").replace(/<[^>]+>/g, "").trim().split(/(?<=\.)\s+(?=[A-Z0-9(])/);
  return (ss[0].length < 30 && ss[1] ? ss[0] + " " + ss[1] : ss[0]).trim();
};
// every picture in a project's front matter (open, chapters, strips), in order; 00.jpg is the cover,
// the same picture as the opener
function pagePics(file) {
  const d = matter(fs.readFileSync(path.join(__dirname, "..", "projects", file), "utf8")).data;
  const out = [], seen = new Set();
  (function walk(o) {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    if (typeof o.src === "string" && /\.(jpe?g|png|webp)$/i.test(o.src) && !/\/00\.jpg$/.test(o.src) && !seen.has(o.src)) {
      seen.add(o.src); out.push({ src: o.src, w: o.w, h: o.h, t: lead(o.cap || o.alt) });
    }
    for (const k of Object.keys(o)) if (k !== "covers" && k !== "cites") walk(o[k]);
  })(d);
  return out;
}
// Growing Up in Cities draws its page from growingUp.js, not front matter: the sheet, each place drawn
// with adults and with children, the sketches, the five Udaipur maps, the neighbourhood centre. The
// survey figures are ICLEI's, not his, and are drawn in the page, so they are not here.
const A = "/assets/projects/growing-up-in-cities/";
const guPics = [
  { src: A + "ams-sheet-s.jpg", w: 1600, h: 1130, t: "Everyday Streets, the sheet as we submitted it." },
  ...GU.pairs.flatMap((p) => [
    { src: A + `ams-${p.id}-a.jpg`, w: p.w, h: p.h, t: `${p.what}, drawn with adults.` },
    { src: A + `ams-${p.id}-c.jpg`, w: p.w, h: p.h, t: `${p.what}, drawn with children.` },
  ]),
  { src: A + "ams-sketches.jpg", w: 2600, h: 239, t: "Sketches made on the walk, from the foot of the sheet." },
  ...GU.maps.map((m) => ({ src: A + `map-${m.n}-s.jpg`, w: 1100, h: 1100, t: `Udaipur. ${m.t}` })),
  { src: A + "hood-centre.jpg", w: 1800, h: 1800, t: "(proposed) The centre of the neighbourhood diagram." },
];
const E = (title, img, info, pics) => ({ title, img, info, pics });
const early = [
  E("Utopias to Heterotopias", "utopias", ["Surat", "2019"], pagePics("16-utopias.md")),
  E("Exploring Majuli", "majuli", ["Majuli, Assam", "2017"], pagePics("19-majuli.md")),
  E("Pune Metro", "pune-metro", ["Pune", "2021"], pagePics("7-pune-metro.md")),
  E("Growing Up in Cities", "growing-up", ["Amsterdam, Udaipur", "2019–2024"], guPics),
];
for (const e of early) e.r = +(IMG[e.img].w / IMG[e.img].h).toFixed(4);

// width over height of an exhibit's pictures side by side (a type tile is 4:3)
const ratio = (it) => it.imgs.length ? it.imgs.reduce((r, k) => r + IMG[k].w / IMG[k].h, 0) : 4 / 3;

// Desktop (1180px and up): four across in each group, a set two wide. Each group ends in cells for his notes
// on it: the empty cells its last row leaves, or, when that row is full, a row of four under it, so every
// group's notes sit in white space under its work.
(function place() {
  const out = [];
  let col = 1, g = null;
  const close = () => {
    if (!g) return;
    for (let c = col; c + 2 <= 12; c += 3) out.push({ slot: "n-" + g + "-" + c, noteGroup: g, b: { c, s: 3 } });
  };
  for (const it of items) {
    if (it.group) { close(); g = it.group; col = 1; out.push(it); continue; }
    if (!it.info) throw new Error(`homeGallery: no info line for ${it.title}`);
    const s = it.kind === "set" ? 6 : 3;
    if (col + s - 1 > 12) col = 1;
    it.b = { c: col, s };
    col += s;
    if (col > 12) col = 1;
    out.push(it);
  }
  close();
  items.splice(0, items.length, ...out);
})();

// Tablet (718-1179px, twelve columns) and phone (six columns), packed in order in each group: on a tablet a
// set takes eight columns on a row of its own, an upright picture four, the rest six (two to a row); on a
// phone a set or a row of pictures takes the width, an upright picture four, any other one three (a pair).
(function pack() {
  let tc = 1, pc = 1;
  for (const it of items) {
    if (it.group) { tc = 1; pc = 1; continue; }
    if (it.slot) continue;                       // the note cells are a desktop thing
    const p = it.b, r = ratio(it), tall = r < 1.15;
    Object.assign(p, { dy: 0, n: "b", ns: 2 });
    const ts = it.kind === "set" ? 8 : tall ? 4 : 6;
    if (tc + ts - 1 > 12) tc = 1;
    p.tc = tc; p.ts = ts; tc += ts;
    if (ts === 8) tc = 13;                       // a set has its row to itself, the rest left as air
    const ps = it.kind !== "set" && it.imgs.length < 2 ? (tall ? 4 : 3) : 6;
    if (pc + ps - 1 > 6) pc = 1;
    p.pc = pc; p.ps = ps; pc += ps;
  }
  for (const it of items) if (it.slot) Object.assign(it.b, { dy: 0, n: "b", ns: 2 });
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
  // the two that sat with (early work) — "cities of the past", "the world is now a network of network
  // states …" — go to the notebook under the work: the archive carries no notes
};

module.exports = { items, early, noteGroups };
