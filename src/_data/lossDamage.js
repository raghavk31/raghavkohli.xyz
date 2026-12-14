// Accounting for Loss and Damage (/work/loss-and-damage/): everything on the page that is structured rather than
// written. Each block says where it was read from; nothing here is estimated or filled in. The page is
// src/_includes/loss-and-damage.njk; the pictures come from scripts/make-loss-and-damage.py; the list of sources
// is docs/loss-and-damage-sources.md.

// (The matrices of Tables 11 and 14 are no longer set as a table: Table 11 is drawn in src/_data/ldDiagrams.js.)

// ---- The classification of loss, as drawn in section 1.1 of the report (p. 3): the groups and the words are the
// report's own, in its order.
const losses = {
  economic: [
    { group: "Income", items: ["Economic growth", "Business and trade", "Livelihood"] },
    { group: "Physical assets", items: ["Infrastructure", "Property"] },
  ],
  nonEconomic: [
    { group: "Individual", items: ["Loss of life", "Mental well-being"] },
    { group: "Society", items: ["Displacement and migration", "Socio-economic inequality", "Social cohesion", "Cultural heritage"] },
    { group: "Environment", items: ["Health system", "Biodiversity and ecosystem"] },
  ],
};

// ---- The flood responsibility drawing (Fig. 9 of the report, p. 72; the supplied "stakeholder mapping-02.jpg").
// Names are as lettered on the drawing. The links were first read off the black-line drawing, then checked one by
// one against the working file ("staeholder mapping copy.ai", page 2), where each department's lines have their own
// colour. 44 links. The check confirmed three uncertain readings, confirmed that two doubtful ones do not exist
// (Techno-legal Regime to Local Bodies, Safety Audit to COR) and removed one that had been misread (Development of
// Catchment to Central Design Organization: the only line to that office comes from Construction).
const tasks = [
  { id: "construction", name: "Construction", kind: "structural" },
  { id: "catchment", name: "Development of Catchment", kind: "structural" },
  { id: "proofing", name: "Flood Proofing", kind: "structural" },
  { id: "technolegal", name: "Techno-legal Regime", kind: "structural" },
  { id: "forecasting", name: "Forecasting and Warning", kind: "structural" },
  { id: "capacity", name: "Capacity Building", kind: "nonstructural" },
  { id: "awareness", name: "Awareness", kind: "nonstructural" },
  { id: "audit", name: "Safety Audit", kind: "nonstructural" },
  { id: "rules", name: "Review of Rules", kind: "nonstructural" },
];
const departments = [
  "Revenue Dept.", "COR", "Irrigation Dept.", "Central Design Organization", "R & B Dept.", "All line Dept.",
  "Forest & environment Dept.", "UDD, Panchayat & Rural", "Local Bodies", "CWC", "IMD", "Water and Land Management",
  "GIDM", "GSDMA", "Information Dept.", "UD & UHD Dept.",
];
const linkRows = [
  [0, 1, 2, 3, 4, 5],        // Construction
  [0, 1, 2, 6],              // Development of Catchment
  [0, 1, 2, 7, 8],           // Flood Proofing
  [0, 1, 2, 7, 9, 10],       // Techno-legal Regime
  [0, 1, 2, 9, 10],          // Forecasting and Warning
  [0, 1, 2, 5, 11, 12],      // Capacity Building
  [0, 1, 2, 13, 14],         // Awareness
  [0, 4, 5, 15],             // Safety Audit
  [0, 1, 2],                 // Review of Rules
];

// the drawing, laid out as the original is: tasks down the left, departments down the right and lower
const W = 792, H = 1130;
const TX = 196, DX = 566;                       // where a line leaves a task, and where it arrives
const ty = (i) => 62 + i * 76 + (i > 4 ? 14 : 0);
const dy = (j) => 292 + j * 51;
const curve = (i, j) => {
  const y0 = ty(i), y1 = dy(j), dx = DX - TX;
  return `M${TX},${y0} C${TX + dx * 0.45},${y0} ${DX - dx * 0.42},${y1} ${DX - 7},${y1}`;
};
const links = [];
linkRows.forEach((row, i) => row.forEach((j) => links.push({ t: i, d: j, path: curve(i, j) })));

const flood = {
  W, H, TX, DX,
  tasks: tasks.map((t, i) => ({ ...t, y: ty(i), to: linkRows[i] })),
  departments: departments.map((name, j) => ({ name, y: dy(j), from: linkRows.map((r, i) => (r.includes(j) ? i : -1)).filter((i) => i >= 0) })),
  links,
  boxes: { structural: [ty(0) - 36, ty(4) + 36], nonstructural: [ty(5) - 36, ty(8) + 36], dept: [dy(0) - 34, dy(15) + 34] },
  levels: [["rapid report", "4–8 hours"], ["preliminary report", "7 days"], ["detailed report", "21 days"]],
};

// ---- The exploded drawing: its seven layers, top to bottom, with the note lettered beside each (the drawing's own
// words, one spelling corrected) and the parts of the sheet each one occupies, as fractions (x0, y0, x1, y1), so a
// layer can be picked out without redrawing anything.
const layers = [
  { id: "building", name: "Building use", side: "made",
    note: "Building volume and its programmatic requirements are informed by climate resilience.",
    at: [[0.33, 0.008, 0.62, 0.15], [0.09, 0.09, 0.31, 0.2], [0.68, 0.112, 0.88, 0.162]] },
  { id: "land", name: "Land use", side: "made",
    note: "Land use characterisation based on the natural systems, historical and future growth patterns, climate vulnerabilities of the city.",
    at: [[0.305, 0.122, 0.695, 0.292], [0.09, 0.2, 0.31, 0.3], [0.68, 0.186, 0.89, 0.236]] },
  { id: "mobility", name: "Mobility", side: "made",
    note: "Mobility patterns according to the topography, climate risk areas, densities and programmes in the city.",
    at: [[0.305, 0.272, 0.695, 0.398], [0.09, 0.305, 0.31, 0.408], [0.68, 0.305, 0.89, 0.356]] },
  { id: "topography", name: "Topography", side: "natural",
    note: "Water flow and catchment system in accordance with the topography of the city, to create climate resilience and nature based solutions.",
    at: [[0.305, 0.598, 0.695, 0.772], [0.09, 0.65, 0.31, 0.757], [0.68, 0.648, 0.89, 0.708]] },
  { id: "biodiversity", name: "Biodiversity", side: "natural",
    note: "Natural vegetation system to delineate the buffer zones, a network of biodiversity zones.",
    at: [[0.37, 0.742, 0.695, 0.888], [0.09, 0.76, 0.31, 0.862], [0.68, 0.778, 0.89, 0.822]] },
  { id: "water", name: "Waterbody", side: "natural",
    note: "Water catchments as part of the water flow network of the city.",
    at: [[0.38, 0.868, 0.64, 0.968], [0.09, 0.864, 0.31, 0.968], [0.68, 0.912, 0.88, 0.958]] },
];

// ---- Credits, from the report's imprint page
const credits = {
  title: "Assessing and Managing Loss and Damage",
  sub: "Local-level evidence to inform global-level action in Gujarat, India",
  part: "Part I-A · Ex-Post Systems Analysis and Retrospective Loss and Damage Assessment",
  url: "https://southasia.iclei.org/publication/assessing-and-managing-loss-and-damage-gujarat-india-part-i/",
  pdf: "/assets/projects/loss-and-damage/assessing-and-managing-loss-and-damage-part-1a.pdf",
  supervisor: "Fatemeh Bakhtiari (UNEP Copenhagen Climate Centre)",
  authors: ["Emani Kumar", "Vikrom Mathur", "Divyaprakash Vyas", "Nisha Pandey", "Prerna Singh", "Bedoshruti Sadhukhan",
    "Ankit Makwana", "Manasa Garikaparthi", "Ronika Postaria", "Abhipsha", "Diksha Gupta", "Devas Pathak", "Gayatri Bhadra", "Raghav Kohli"],
};

// the page shows the sheet without its 1.5% white margin (make-loss-and-damage.py), so the windows move with it
const M = 0.015, fit = (v) => Math.round(((v - M) / (1 - 2 * M)) * 1000) / 1000;
layers.forEach((l) => { l.at = l.at.map((r) => r.map(fit)); });

module.exports = { losses, flood, layers, credits };
