// The homepage cards come from each project's own `home:` block (lib/home-cards.js). These catch a slip in
// one before the build does: an unknown group, two cards in one place, a picture with no size file.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const home = require("../lib/home-cards.js");

const IMG_DIR = path.join(__dirname, "..", "src", "_data", "homeImages");

test("every card is in a known group, in a place of its own", () => {
  const cards = home.cards(); // throws on an unknown group, a missing at/info, or two cards sharing a place
  assert.ok(cards.length > 0);
  for (const c of cards) assert.ok(home.GROUPS.includes(c.group), c.title);
});

test("groups() lists every card once, in the homepage's group order", () => {
  const g = home.groups();
  assert.deepStrictEqual(g.map((x) => x[0]), home.GROUPS);
  const titles = g.flatMap((x) => x[1]);
  assert.strictEqual(new Set(titles).size, titles.length);
  assert.strictEqual(titles.length, home.cards().length);
});

test("every picture has its size file, and every size file a picture", () => {
  const keys = home.picks().map((p) => p.key);
  const files = fs.readdirSync(IMG_DIR).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
  for (const k of keys) assert.ok(files.includes(k), `no src/_data/homeImages/${k}.json: run scripts/make-home-images.py ${k}`);
  for (const f of files) assert.ok(keys.includes(f), `src/_data/homeImages/${f}.json belongs to no card`);
});

test("a picture's size file agrees with its card", () => {
  for (const p of home.picks()) {
    const s = JSON.parse(fs.readFileSync(path.join(IMG_DIR, p.key + ".json"), "utf8"));
    assert.strictEqual(s.src, p.src, `${p.key}: the card's src changed; rerun scripts/make-home-images.py ${p.key}`);
    assert.strictEqual(s.alt, p.alt, `${p.key}: the card's alt changed; rerun scripts/make-home-images.py ${p.key}`);
  }
});
