const test = require("node:test");
const assert = require("node:assert");
const G = require("../src/assets/js/board-grid.js");

const W = 1155; // the page edge: four columns of 217 with 35 between
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test("columns and spans", () => {
  assert.strictEqual(G.cols(W), 4);
  assert.strictEqual(G.span(140, 4), 1);
  assert.strictEqual(G.span(400, 4), 2);
  assert.strictEqual(G.span(630, 4), 2); // never three: the 630 limit stays
  assert.strictEqual(G.width(2), 469);
  assert.strictEqual(G.span(469, 1), 1);
});

test("pack: on columns, no overlaps, holes filled", () => {
  const items = [
    { id: "a", s: 1, h: 400 },
    { id: "b", s: 1, h: 100 },
    { id: "c", s: 2, h: 200 },   // after b: columns 2-3 at the top
    { id: "d", s: 1, h: 100 },   // the hole under b, not under the tallest
    { id: "e", s: 1, h: 100 },
  ];
  const { spots, height } = G.pack(items, W);
  const rects = items.map((i) => ({ id: i.id, ...spots[i.id], h: i.h }));
  rects.forEach((r) => assert.strictEqual(r.x % G.PITCH, 0, r.id + " on a column"));
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++)
    assert.ok(!overlap({ ...rects[i], w: rects[i].w + 1 }, rects[j]), rects[i].id + " and " + rects[j].id + " overlap");
  assert.deepStrictEqual(spots.a, { x: 0, y: 0, w: 217 });
  assert.deepStrictEqual(spots.b, { x: 252, y: 0, w: 217 });
  assert.deepStrictEqual(spots.c, { x: 504, y: 0, w: 469 });
  assert.deepStrictEqual(spots.d, { x: 252, y: 135, w: 217 });   // straight under b, a gutter apart
  assert.deepStrictEqual(spots.e, { x: 504, y: 235, w: 217 });   // under c, higher than under d
  assert.strictEqual(height, 400);
});

test("pack: a short note goes back into a hole left above", () => {
  const { spots } = G.pack([
    { id: "a", s: 1, h: 100 }, { id: "b", s: 1, h: 500 }, { id: "c", s: 1, h: 500 }, { id: "d", s: 1, h: 500 },
    { id: "wide", s: 2, h: 100 },   // lands under a and b's shorter end: y = 535 at column 0? no: columns 0-1 free at 535
    { id: "small", s: 1, h: 100 },  // the hole under a, at 135
  ], W);
  assert.deepStrictEqual(spots.small, { x: 0, y: 135, w: 217 });
});

test("orderOf: new first, then by rank, then the old board as read", () => {
  const R = G.RANK0;
  const order = G.orderOf([
    { id: "old2", created: 1, L: { x: 0, y: 500, z: 3 } },
    { id: "r2", created: 2, L: { x: 0, y: 0, z: R + 2048 } },
    { id: "new1", created: 10, L: null },
    { id: "old1", created: 3, L: { x: 300, y: 0, z: 90 } },
    { id: "r1", created: 4, L: { x: 0, y: 0, z: R + 1024 } },
    { id: "new2", created: 20, L: null },
  ]);
  assert.deepStrictEqual(order, ["new2", "new1", "r1", "r2", "old1", "old2"]);
});

test("ranks: few changes", () => {
  const R = G.RANK0;
  // first time: all new, spaced out
  const first = G.ranks(["a", "b", "c"], {});
  assert.deepStrictEqual(first, { a: R, b: R + 1024, c: R + 2048 });
  // c moved to the front: only c changes
  const moved = G.ranks(["c", "a", "b"], first);
  assert.deepStrictEqual(moved, { c: R - 1024, a: R, b: R + 1024 });
  // b moved between c and a: one note changes
  const mid = G.ranks(["c", "b", "a"], moved);
  assert.strictEqual(["a", "b", "c"].filter((k) => mid[k] !== moved[k]).length, 1);
  // a new note at the front: only it
  const post = G.ranks(["n", "c", "b", "a"], mid);
  assert.strictEqual(post.n, R - 2048);
  assert.deepStrictEqual([post.c, post.b, post.a], [mid.c, mid.b, mid.a]);
  // no room left between two ranks: all renumbered, still rising
  const tight = G.ranks(["x", "z", "y"], { x: R, y: R + 1, z: R + 5 });
  assert.ok(tight.x < tight.z && tight.z < tight.y);
  // every result rises
  [first, moved, mid, post].forEach((m, k) => {
    const order = [["a", "b", "c"], ["c", "a", "b"], ["c", "b", "a"], ["n", "c", "b", "a"]][k];
    for (let i = 1; i < order.length; i++) assert.ok(m[order[i]] > m[order[i - 1]]);
  });
});

test("moveTo: forward goes after, back goes before", () => {
  assert.deepStrictEqual(G.moveTo(["a", "b", "c", "d"], "a", "c"), ["b", "c", "a", "d"]);
  assert.deepStrictEqual(G.moveTo(["a", "b", "c", "d"], "d", "b"), ["a", "d", "b", "c"]);
});
