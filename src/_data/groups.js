// The homepage grid: groups by method (plan 2026-09-19, D4), each a (label) and its cards by title, in the
// order the homepage shows them. Read from each card's own `home:` block (lib/home-cards.js), so adding a
// project never touches this file. Shared by index.njk (the grid's index), homeGallery.js, ecologyViz.js and
// the `nextInGrid` filter (a story's (next) link follows this order, wrapping at the end). A title in
// src/_data/sets.js is a set: one card for its plans, which (next) and the diagram walk in the set's order.
module.exports = require("../../lib/home-cards.js").groups();
