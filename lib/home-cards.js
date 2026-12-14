// The homepage's cards, read from where each one lives (2026-12-14), so a new project page touches only its
// own files: a project's `home:` block in its src/projects/*.md, a set's in src/_data/sets.js.
//
//   home:
//     group: "(participatory)"         one of GROUPS below
//     at: 30                           its place in the group, low to high; numbered in tens to leave room
//     info: ["Bahraich, Delhi", "2026", "Field research"]    the line under its name: place · years · kind
//     pics:                            none = the question set in type; several = a row of them
//       - { key: resilience-ai, src: resilience-ai/00.jpg, box: [0, 0.3, 1, 1], alt: "…" }
//
// `src` is under src/assets/projects; `box` (left, top, right, bottom, as fractions) windows it; `alt` says
// what is visible. scripts/make-home-images.py makes src/assets/home/<key>-640|1280.jpg and
// src/_data/homeImages/<key>.json from them.
//
// Used by src/_data/groups.js and homeGallery.js (the grid, (next), the diagram) and, through
// `node lib/home-cards.js picks`, by scripts/make-home-images.py. Files are read on every call, never cached,
// so `eleventy --serve` sees an edit.
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");

const ROOT = path.join(__dirname, "..");
const PROJECTS = path.join(ROOT, "src", "projects");
const SETS = path.join(ROOT, "src", "_data", "sets.js");

// the groups, in the order the homepage shows them
const GROUPS = ["(code & systems)", "(participatory)", "(plans & policy)", "(computational & spatial)", "(early work)"];

function cards() {
  const out = [];
  const add = (title, kind, home, where) => {
    if (!GROUPS.includes(home.group)) throw new Error(`${where}: home.group "${home.group}" is not one of ${GROUPS.join(", ")}`);
    if (typeof home.at !== "number") throw new Error(`${where}: home.at must be a number`);
    if (!Array.isArray(home.info) || !home.info.length) throw new Error(`${where}: home.info is missing`);
    for (const p of home.pics || []) {
      if (!p.key || !p.src || !p.alt) throw new Error(`${where}: each of home.pics needs key, src and alt`);
    }
    out.push({ title, kind, group: home.group, at: home.at, info: home.info, pics: home.pics || [], where });
  };

  for (const f of fs.readdirSync(PROJECTS).filter((f) => f.endsWith(".md")).sort()) {
    const d = matter(fs.readFileSync(path.join(PROJECTS, f), "utf8")).data;
    if (d.home) add(d.title, (d.home.pics || []).length ? "project" : "type", d.home, `src/projects/${f}`);
  }
  delete require.cache[require.resolve(SETS)];
  const sets = require(SETS);
  for (const [title, s] of Object.entries(sets)) if (s.home) add(title, "set", s.home, `src/_data/sets.js (${title})`);

  const seen = {};
  for (const c of out) {
    const k = c.group + " " + c.at;
    if (seen[k]) throw new Error(`${c.where} and ${seen[k]} share home.at ${c.at} in ${c.group}`);
    seen[k] = c.where;
  }
  const keys = {};
  for (const c of out) for (const p of c.pics) {
    if (keys[p.key]) throw new Error(`picture key "${p.key}" is used by ${keys[p.key]} and ${c.where}`);
    keys[p.key] = c.where;
  }
  return out.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || a.at - b.at);
}

// [[label, [title, …]], …] in the homepage's order: the shape src/_data/groups.js has always had
const groups = () => {
  const all = cards();
  return GROUPS.map((g) => [g, all.filter((c) => c.group === g).map((c) => c.title)]);
};

// every picture to make: { key, src, box, alt }
const picks = () => cards().flatMap((c) => c.pics);

module.exports = { GROUPS, cards, groups, picks };

if (require.main === module) {
  const what = process.argv[2];
  if (what === "picks") process.stdout.write(JSON.stringify(picks(), null, 1) + "\n");
  else if (what === "groups") process.stdout.write(JSON.stringify(groups(), null, 1) + "\n");
  else { console.error("usage: node lib/home-cards.js picks|groups"); process.exit(1); }
}
