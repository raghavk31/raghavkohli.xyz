// Growing Up in Cities (/work/growing-up-in-cities/): the structured material. The words are in
// src/_includes/growing-up.njk; the pictures are made by scripts/make-growing-up.py.
//
// Three separate pieces of work share this page. Nothing here joins them into one project.
//
//   pairs   the paired drawings of the Everyday Streets sheet (CEPT Summer School 2019). `said` is the sheet's own
//           annotation, word for word, and is set only where the sheet ties that annotation to that drawing. `what`
//           is a plain description of what is drawn.
//   survey  figures from the PUBLISHED report only: ICLEI South Asia, "Study on Utilisation of Public Spaces by
//           Young Children, their Caregivers and Pregnant Women", February 2024. Each block names its figure or
//           table. The internal presentation of 17 January 2024 ("Internal & Client use only") is not a source for
//           anything here, and its breakdowns by socio-economic class, which the report does not print, are left out.
//   maps    the five steps of the Udaipur series (14 February 2024). `legend` repeats the drawing's own key.
const fs = require("fs");
const path = require("path");

const pairs = [
  { id: "poles", w: 835, h: 1078, what: "A traffic signal on a street corner",
    said: "Traffic poles as an element of play. Used for sense of movement by adults while kids move around it." },
  { id: "racks", w: 1200, h: 1135, what: "Bicycle racks and a railing by a canal",
    said: "Barriers for vehicles, elements dividing spaces, were used as play elements by children. Different colours and textures excite them." },
  { id: "fence", w: 1182, h: 1783, what: "A low planted fence along a pavement",
    said: "Kids look and peep through everything in front of them, while adults tend to miss this as it is below their eye level." },
  { id: "bench", w: 859, h: 562, what: "A long timber bench",
    said: "Elements that adults sit on, kids like to hop and jump on them." },
  { id: "platform", w: 1200, h: 803, what: "A raised platform in a square" },
  { id: "stoop", w: 835, h: 745, what: "The steps and railing of a canal house" },
  { id: "steps", w: 859, h: 566, what: "Steps down to the water" },
  { id: "plaza", w: 1200, h: 865, what: "Benches and a level change in a paved square" },
  { id: "fountain", w: 903, h: 626, what: "Low circular walls" },
  { id: "arch", w: 903, h: 720, what: "A brick arch" },
  { id: "seat", w: 879, h: 711, what: "A slatted seat" },
];

const maps = [
  { n: 1, name: "streets and contours", t: "The street network, over the contours of the ground.",
    d: "Udaipur between its lakes and hills, a frame of about 12 km a side. Streets from OpenStreetMap; lakes in lavender, open land in green." },
  { n: 2, name: "schools", t: "Schools, as points.",
    d: "Each magenta dot is a school. They cluster in the middle of the city and thin out towards its edges." },
  { n: 3, name: "circles of influence", t: "Around each school, circles of 500, 1,000 and 1,500 metres.",
    d: "The planner's reading of proximity. By these circles most of the built city is within 1,500 metres of a school." },
  { n: 4, name: "circles and streets", t: "The same distances, measured along the streets.",
    d: "The darker blocks are what can be reached on foot from each school, drawn over the circles they are supposed to fill." },
  { n: 5, name: "walkable areas", t: "Without the circles.",
    d: "What is left is smaller and ragged. Where the areas of neighbouring schools meet, they make corridors: the series calls them potential connections for safe play." },
];

// ---- the survey, as published ------------------------------------------------------------------------------------
const survey = {
  cite: "ICLEI South Asia, Study on Utilisation of Public Spaces by Young Children, their Caregivers and Pregnant Women, February 2024",
  url: "https://southasia.iclei.org/wp-content/uploads/2026/02/Utilisation-of-Public-Spaces-by-Young-Children-their-Caregivers-and-Pregnant-Women-ICLEI-South-Asia.pdf",
  vlf: "https://vanleerfoundation.org/publications-reports/study-on-public-spaces-in-india/",

  // Table 6: the sampling frame. Surat has more than 40 lakh people and was placed in the middle band to represent the west.
  frame: {
    bands: ["under 10 lakh", "10 to 40 lakh", "over 40 lakh"],
    rows: [
      ["North", ["Shimla"], ["Chandigarh", "Lucknow"], ["Delhi"]],
      ["Central", ["Jhansi"], [], ["Indore"]],
      ["East", ["Bhubaneswar"], ["Raipur"], ["Kolkata"]],
      ["North-East", ["Shillong", "Dimapur"], ["Guwahati"], []],
      ["West", [], ["Surat", "Jaipur"], ["Mumbai"]],
      ["South", [], ["Vijayawada"], ["Chennai", "Bengaluru"]],
    ],
  },

  // Figure 17: how often people visit each kind of space, as % of those who answered for that space.
  often: {
    keys: ["every morning", "every evening", "some days", "once a month", "other"],
    rows: [
      { k: "Neighbourhood streets", n: 7169, nf: "7,169", v: [23, 36, 35, 5, 1] },
      { k: "Parks", n: 7393, nf: "7,393", v: [6, 22, 54, 16, 1] },
      { k: "Playgrounds", n: 1481, nf: "1,481", v: [8, 29, 52, 10, 1] },
      { k: "Crèches and anganwadis", n: 1749, nf: "1,749", v: [44, 29, 8, 16, 4], note: "asked of caregivers only" },
    ],
  },

  // Figure 18: how people travel to each kind of space. More than one answer was possible, so columns pass 100.
  travel: {
    places: [["Parks", 7393], ["Playgrounds", 1481], ["Crèches", 1749], ["Hospitals", 2998]],
    modes: [
      ["Walk", [80, 85, 88, 55]],
      ["Own motorcycle", [17, 19, 5, 28]],
      ["Rickshaw, e-rickshaw", [10, 8, 6, 17]],
      ["Taxi, auto, cab", [9, 4, 4, 23]],
      ["Bicycle", [5, 5, 2, 4]],
      ["Own car", [3, 2, 1, 5]],
      ["Bus, shuttle", [3, 1, 2, 13]],
    ],
  },

  // Figure 15: % who said there were not enough public spaces within 10 to 15 minutes' walk, by city. Overall 17%.
  enough: [
    ["Dimapur", 64, 600], ["Raipur", 59, 609], ["Shimla", 43, 601], ["Guwahati", 23, 647], ["Jhansi", 20, 630],
    ["Shillong", 19, 602], ["Indore", 18, 648], ["Jaipur", 12, 614], ["Kolkata", 12, 628], ["Chandigarh", 9, 601],
    ["Vijayawada", 9, 603], ["Bengaluru", 8, 651], ["Delhi", 8, 618], ["Chennai", 8, 613], ["Lucknow", 7, 601],
    ["Bhubaneswar", 2, 712], ["Mumbai", 1, 615], ["Surat", 0, 601],
  ],

  // The street, by what respondents said it has. Section 3.4, 3.5 and Figures 19, 21, 23, 26 (N = 7,169, those who
  // answered for streets), set against the same question for parks (N = 7,393).
  street: [
    { k: "feel safe there", street: 72, park: 75, src: "fig.19" },
    { k: "working lighting", street: 76, park: 89, src: "fig.21" },
    { k: "greenery", street: 56, park: 84, src: "fig.26" },
    { k: "speed-control signs", street: 48, park: 67, src: "fig.21" },
    { k: "proper footpaths", street: 43, park: null, src: "p.50" },
    { k: "somewhere to sit", street: 38, park: 90, src: "fig.23" },
  ],

  // Figure 29 and Table 11.
  digital: { uses: 54, n: 5565, with: 7, without: 9 },
};

// The whole neighbourhood collage is on this machine only (see scripts/make-growing-up.py and .gitignore).
const collage = fs.existsSync(path.join(__dirname, "..", "assets", "projects", "growing-up-in-cities", "private", "hood-collage.jpg"));

module.exports = { pairs, maps, survey, collage };
