// Sets: several projects shown on the homepage as one card (2026-10-19, from the cap-group mock).
// A set stands on the homepage where its projects would (its `home:` block below); the card opens a tray of
// them beside it (src/assets/js/sets.js). Each plan keeps its own page; (next) and the diagram's
// counts read through the set to its plans, in this order. Keyed by the set's title, as the homepage shows it.
//   id      the tray's id and the box's layout id (home-set-<id>)
//   card    L | M | S, as a project's `card:`
//   count   the quiet line after desc
module.exports = {
  "City Climate Action Plans": {
    id: "plans",
    card: "L",
    desc: "iclei · capacities · c40",
    count: "3 plans · 3 cities",
    question: "Understanding how cities consume resources, contribute to climate change and experience its consequences.",
    snippet: "Ahmedabad, Vadodara and Surat, three plans on a shared method.",
    plans: ["Ahmedabad Climate Action Plan", "Vadodara Climate Action Plan", "Surat Climate Action Plan"],
    // the homepage card (lib/home-cards.js): its group, its place in it, the line under its name, a picture per plan
    home: {
      group: "(plans & policy)",
      at: 10,
      info: ["Ahmedabad, Vadodara, Surat", "2022–2025", "Climate plans"],
      pics: [
        { key: "plans-ahmedabad", src: "ahmedabad-crcap/00.jpg", alt: "Ahmedabad: feel-like temperature by ward, May 2021" },   // feel-like temperature, May 2021
        { key: "plans-vadodara", src: "vadodara-crcap/15.jpg", box: [0.5, 0, 1, 1], alt: "Vadodara: flood-prone areas mapped ward by ward" },   // the map page of a spread
        { key: "plans-surat", src: "surat-crcap/00.jpg", alt: "Surat: every hazard against every fragile system, by zone" },
      ],
    },
  },
};
