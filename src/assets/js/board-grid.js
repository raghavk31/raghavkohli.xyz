/* The (thoughts) board is a grid (main.js initWall; docs/plans/2026-12-12-thoughts-tidy.md). Its
   columns are a note's width (217) and the gutter (35), as many as fit, and a note is one or two of them
   wide (the 630 limit stays). The notes keep an order. Each one takes the highest free spot it fits in,
   leftmost on a tie, so it goes into the first hole big enough. Nothing overlaps and no space is left
   that a later note could fill. Dragging a note changes its place in the order, and resizing it changes
   its span. Either way the whole board packs again.
   The order is kept as each note's rank, in the worker's `layout.z` (RANK0 + rank). A z far below RANK0 is
   from before the grid (a stacking number), and those notes are read in the order they sit.
   Pure, so Node can test it (tests/board-grid.test.js). */
(function (root) {
"use strict";

const NOTE_W = 217, GAP = 35, PITCH = NOTE_W + GAP, MAX_SPAN = 2;
const RANK0 = 1e8, STEP = 1024;
const isRank = (z) => z >= RANK0 / 2;                    // a rank may go below RANK0 (posts land in front); stacking numbers stay far under

const cols = (W) => Math.max(1, Math.floor((W + GAP) / PITCH));
// a width as whole columns: one or two, never more than the board has
const span = (w, n) => Math.max(1, Math.min(MAX_SPAN, n || MAX_SPAN, Math.round((w + GAP) / PITCH)));
const width = (s) => s * PITCH - GAP;
const colX = (c) => c * PITCH;

/* items: [{id, s, h}] in order. Returns {spots: {id: {x, y, w}}, height}. */
function pack(items, W) {
  const n = cols(W), placed = [], spots = {};
  let height = 0;
  items.forEach((it) => {
    const s = Math.min(it.s || 1, n);
    let best = null;
    for (let c = 0; c + s <= n; c++) {
      const near = placed.filter((r) => r.c < c + s && c < r.c + r.s);
      const tops = [0].concat(near.map((r) => r.y + r.h + GAP)).sort((a, b) => a - b);
      for (const y of tops) {
        if (best && y >= best.y) break;
        if (near.every((r) => y + it.h + GAP <= r.y || r.y + r.h + GAP <= y)) { best = { c, y }; break; }
      }
    }
    placed.push({ c: best.c, s, y: best.y, h: it.h });
    spots[it.id] = { x: colX(best.c), y: best.y, w: width(s) };
    height = Math.max(height, best.y + it.h);
  });
  return { spots, height };
}

/* The order the notes are in. notes: [{id, created, L}], with L the note's layout or null.
   Notes never placed come first, newest first (a new post lands at the top left), then the ranked
   ones by rank, then any placed before the grid, in the order they are read (top, then left). */
function orderOf(notes) {
  const fresh = notes.filter((t) => !t.L).sort((a, b) => b.created - a.created);
  const ranked = notes.filter((t) => t.L && isRank(t.L.z)).sort((a, b) => a.L.z - b.L.z);
  const old = notes.filter((t) => t.L && !isRank(t.L.z)).sort((a, b) => (a.L.y - b.L.y) || (a.L.x - b.L.x));
  return fresh.concat(ranked, old).map((t) => t.id);
}

/* New ranks (as z) for an order, changing as few as it can: the longest run of notes whose ranks
   already rise keeps them (a longest increasing subsequence), and every other note takes a rank between
   its neighbours. current: {id: z}. */
function ranks(order, current) {
  const cur = order.map((id) => (isRank(current[id]) ? current[id] - RANK0 : null));
  // longest increasing subsequence over the notes that have a rank (O(n^2); a board holds tens)
  const len = cur.map(() => 0), back = cur.map(() => -1);
  let best = -1;
  cur.forEach((r, i) => {
    if (r == null) return;
    len[i] = 1;
    for (let j = 0; j < i; j++) if (cur[j] != null && cur[j] < r && len[j] + 1 > len[i]) { len[i] = len[j] + 1; back[i] = j; }
    if (best < 0 || len[i] > len[best]) best = i;
  });
  const keep = new Set();
  for (let i = best; i >= 0; i = back[i]) keep.add(i);
  const out = {};
  let prev = -Infinity;
  order.forEach((id, i) => {
    if (keep.has(i)) { prev = cur[i]; out[id] = RANK0 + prev; return; }
    let next = null;
    for (let j = i + 1; j < order.length; j++) if (keep.has(j)) { next = cur[j]; break; }
    let v;
    if (prev === -Infinity) v = next != null ? next - STEP : 0;
    else if (next != null) v = Math.floor((prev + next) / 2);
    else v = prev + STEP;
    out[id] = RANK0 + v; prev = v;
  });
  // squeezed out of room between two ranks: number them all afresh, once
  for (let i = 1; i < order.length; i++) if (out[order[i]] <= out[order[i - 1]]) {
    order.forEach((id, k) => { out[id] = RANK0 + k * STEP; });
    break;
  }
  return out;
}

/* A dragged note over another: where it goes in the order. Moving forward puts it after the note it
   is over, moving back puts it before. */
function moveTo(order, id, over) {
  const from = order.indexOf(id), to = order.indexOf(over);
  if (from < 0 || to < 0 || from === to) return order;
  const out = order.slice(); out.splice(from, 1); out.splice(to, 0, id);
  return out;
}

const api = { NOTE_W, GAP, PITCH, MAX_SPAN, RANK0, STEP, isRank, cols, span, width, colX, pack, orderOf, ranks, moveTo };
if (typeof module !== "undefined" && module.exports) module.exports = api;
else root.BoardGrid = api;
})(typeof window !== "undefined" ? window : globalThis);
