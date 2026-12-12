const test = require("node:test");
const assert = require("node:assert");
const G = require("../src/assets/js/board-grid.js");

const W = 1155; // the page edge: four columns of 217 with 35 between

test("columns and spans", () => {
  assert.strictEqual(G.cols(W), 4);
  assert.strictEqual(G.span(140, 4), 1);
  assert.strictEqual(G.span(217, 4), 1);
  assert.strictEqual(G.span(400, 4), 2);
  assert.strictEqual(G.span(630, 4), 2); // never three: the scale limit stays 630
  assert.strictEqual(G.width(2), 469);
  assert.strictEqual(G.span(469, 1), 1); // a one-column board
});

const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test("tidy: on columns, rows line up, nothing overlaps", () => {
  const items = [
    { id: "a", x: 10, y: 5, s: 1, h: 200, placed: true },
    { id: "b", x: 300, y: 40, s: 2, h: 320, placed: true },   // same row as a (above a's middle)
    { id: "c", x: 760, y: 30, s: 1, h: 150, placed: true },
    { id: "d", x: 760, y: 90, s: 1, h: 100, placed: true },   // same row as c, read after it
    { id: "e", x: 20, y: 600, s: 1, h: 180, placed: true },
    { id: "n1", x: 0, y: 0, s: 1, h: 220, placed: false },
    { id: "n2", x: 0, y: 0, s: 1, h: 220, placed: false },
  ];
  const { spots, height } = G.grid(items, W);
  const rects = items.map((i) => ({ id: i.id, ...spots[i.id], h: i.h }));
  rects.forEach((r) => assert.strictEqual(r.x % G.PITCH, 0, r.id + " on a column"));
  rects.forEach((r) => assert.ok(r.x + r.w <= W, r.id + " inside the board"));
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++)
    assert.ok(!overlap(rects[i], rects[j]), rects[i].id + " and " + rects[j].id + " overlap");
  // reading order a, b, c, d fills the first row across (b is two wide: four columns); e wraps
  assert.deepStrictEqual([spots.a.y, spots.b.y, spots.c.y], [0, 0, 0]);
  assert.deepStrictEqual([spots.a.x, spots.b.x, spots.c.x], [0, 252, 756]);
  assert.strictEqual(spots.d.y, 320 + G.GAP);
  assert.strictEqual(spots.d.x, 0);
  assert.deepStrictEqual([spots.e.y, spots.e.x], [spots.d.y, 252]);
  // the unplaced notes follow on, newest first, in the same row while there is room
  assert.deepStrictEqual([spots.n1.x, spots.n2.x], [504, 756]);
  assert.strictEqual(spots.n1.y, spots.d.y);
  assert.strictEqual(height, spots.d.y + 220);
});

test("readRows: reading order", () => {
  const rows = G.readRows([
    { id: "x", x: 500, y: 10, h: 100 }, { id: "y", x: 0, y: 30, h: 100 }, { id: "z", x: 0, y: 200, h: 100 },
  ]);
  assert.deepStrictEqual(rows.map((r) => r.map((p) => p.id)), [["y", "x"], ["z"]]);
});

test("snapMove: to a column, level with a neighbour", () => {
  const s = G.snapMove(240, 108, 217, 150, W, [{ x: 0, y: 100, w: 217, h: 200 }]);
  assert.deepStrictEqual(s, { x: 252, y: 100 });
  const far = G.snapMove(240, 160, 217, 150, W, [{ x: 0, y: 100, w: 217, h: 200 }]);
  assert.strictEqual(far.y, 160);
});
