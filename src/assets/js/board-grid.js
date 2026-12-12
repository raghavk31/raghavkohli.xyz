/* The grid the (thoughts) board tidies into (main.js initWall, (tidy); plan:
   docs/plans/2026-12-12-thoughts-tidy.md). The board's columns are the flow it already has, a note's
   width (217) and the gutter (35), as many as fit. A tidied note is one or two columns wide, never more
   (the scale limit stays 630). Notes sit in rows whose tops line up, one gutter under the tallest
   note of the row above, each row filled across. The order comes from where the notes are now: placed
   notes are read in rows, top to bottom, left to right; the notes that were never placed come after
   them, newest first. Pure, so Node can test it (tests/board-grid.test.js). */
(function (root) {
"use strict";

const NOTE_W = 217, GAP = 35, PITCH = NOTE_W + GAP, MAX_SPAN = 2;

const cols = (W) => Math.max(1, Math.floor((W + GAP) / PITCH));
// a width as whole columns: one or two, never more than the board has
const span = (w, n) => Math.max(1, Math.min(MAX_SPAN, n || MAX_SPAN, Math.round((w + GAP) / PITCH)));
const width = (s) => s * PITCH - GAP;
const colX = (c) => c * PITCH;
const nearestCol = (x, s, n) => Math.max(0, Math.min(n - s, Math.round(x / PITCH)));

/* Placed notes ({id, x, y, h}) into rows, in reading order. A note joins the row being read when its
   top is above the middle of that row's first note. Otherwise it starts the next row. */
function readRows(placed) {
  const byTop = placed.slice().sort((a, b) => a.y - b.y || a.x - b.x), rows = [];
  let row = null, line = 0;
  byTop.forEach((p) => {
    if (row && p.y < line) row.push(p);
    else { row = [p]; rows.push(row); line = p.y + (p.h || 0) / 2; }
  });
  return rows.map((r) => r.sort((a, b) => a.x - b.x));
}

/* items: [{id, x, y, s, h, placed}], with s already set (span) and h measured at that width.
   Every row is filled across before the next begins, in reading order (placed notes, then the rest),
   so the grid has no holes but the ones a two-column note leaves at a row's end.
   Returns {id: {x, y, w}} and the board's height. */
function grid(items, W) {
  const n = cols(W), out = {};
  const order = [].concat(...readRows(items.filter((i) => i.placed)), items.filter((i) => !i.placed));
  let top = 0, rowH = 0, cursor = 0;
  order.forEach((it) => {
    const s = Math.min(it.s, n);
    if (cursor + s > n) { top += rowH + GAP; rowH = 0; cursor = 0; }
    out[it.id] = { x: colX(cursor), y: top, w: width(s) };
    cursor += s; rowH = Math.max(rowH, it.h);
  });
  return { spots: out, height: top + rowH };
}

/* While a note is dragged: its left edge to the nearest column, its top level with another note's top
   or a gutter under one, when within reach. others: [{x, y, w, h}]. */
function snapMove(x, y, w, h, W, others, reach) {
  const n = cols(W), s = span(w, n);
  const sx = Math.min(colX(nearestCol(x, s, n)), Math.max(0, W - w));
  let best = null;
  others.forEach((o) => [o.y, o.y + o.h + GAP].forEach((t) => {
    const d = Math.abs(t - y);
    if (d <= (reach || 14) && (!best || d < best.d)) best = { d, t };
  }));
  return { x: sx, y: Math.max(0, best ? best.t : y) };
}

const api = { NOTE_W, GAP, PITCH, MAX_SPAN, cols, span, width, colX, readRows, grid, snapMove };
if (typeof module !== "undefined" && module.exports) module.exports = api;
else root.BoardGrid = api;
})(typeof window !== "undefined" ? window : globalThis);
