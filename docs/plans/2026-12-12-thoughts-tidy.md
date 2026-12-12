# (thoughts) board: tidy the free layout

2026-12-12. Raghav chose to keep the hand-placed board and give it a (tidy), not
clusters, time bands or a filter. Tidy seeds the positions and he keeps dragging from there.

## Where it stands

- 50 live notes, no markdown entries. 38 of them are placed by hand (worker `layout`
  table), and 12 pack newest-first into the gaps (`relayout` in `src/assets/js/main.js` ~1441).
- The placements are free pixels, with no columns. Widths run from 140 to 630, so the edges never
  line up, notes overlap, and the packed ones fall into whatever holes are left.
- 1 stale placement (`mubp7zoajsv3zi`) belongs to a deleted note. The other 25 "extra" keys
  are `home-*` homepage boxes that share the table, and they must not be touched.
- The homepage already has this idea (`pins.js` (tidy), `colLeft`, `colWidth`, snap guides).
  The thoughts board reuses the same rules. No worker change is needed: `PUT /layout/<id>` exists.

## What gets built

1. **Columns.** The board's grid is the flow it already has: `NOTE_W 217` + `GAP 35`, as many
   columns as fit the wall. A note's width snaps to whole columns (1 col = 217, 2 cols = 469). A
   3-column width (721) exceeds MAX_W 630, so MAX_W rises to 721, or widths cap at 2 cols (decide when building).
2. **(tidy)**, owner-only, shown beside `(board) (graph)` once the key is set. After a `confirm()` it:
   - reads every note in its **current reading order** (top, then left, for placed notes, then
     the packed ones newest-first). His arrangement is the seed, so nothing jumps far.
   - snaps each note's left edge to the nearest column and its width to whole columns.
   - drops each note into its columns at `max(its own top, the lowest free y)`. That stacks
     notes without overlaps and pulls them up to close gaps (gravity), one gutter apart.
   - pins **every** note, including the 12 packed ones, so the board stops reshuffling when a
     new note arrives. A new note still lands at the top-left free slot.
   - saves all positions with parallel `PUT /layout/<id>` calls, the same pattern as homepage `save()`.
3. **(undo tidy).** The layout from before the tidy is kept in `localStorage` for the session, so one
   click restores it and re-PUTs it. This is a safety net, because tidy rewrites ~50 positions at once.
4. **Snap while dragging.** A drag pulls the left edge to a column, and the corner grip steps width by
   columns. Hairline column guides show only while a note is in hand. Alt switches snapping off.
   This is the homepage's `snapPin` behaviour, with the same 10px pull.
5. **Stale cleanup.** Tidy deletes layout rows whose id is not a note on the page **and** does not
   start with `home-`. Today that is only `mubp7zoajsv3zi`.

## Not changing

Phones (< 820px keep the CSS columns flow), the graph view, the composer, the worker,
and the 0.875 scale on stored layouts (positions are still saved at the old size).

## Checks

- headless at 1440 and 1024 wide: after (tidy), no two notes overlap (assert from rects) and every
  left edge is on a column.
- (undo tidy) restores the exact previous rects.
- drag a note with and without Alt, and scale with the grip.
- a new post lands without moving the tidied notes.
- `home-*` rows are untouched (GET /layout before and after).
- `npm test`. Add a unit test for the tidy pass as a pure function: notes in, positions out.

## Decided (2026-12-12, built)

- Widths cap at 2 columns; MAX_W stays 630.
- "Snap notes in a grid": rows whose tops line up, each row filled across, in his reading order
  (placed notes top-to-bottom, left-to-right, then the unplaced newest first). A first build that kept
  each note's own column left 20 sparse rows on his staggered layout, so rows fill across instead.
- `mubp7zoajsv3zi` is a live note, not stale; there were no stale rows. The cleanup stays in for later.
- Code: `src/assets/js/board-grid.js` (pure, tested in `tests/board-grid.test.js`), wired in main.js initWall.

## Replaced the same day: the grid is the board (no (tidy), no undo)

He asked for no (tidy)/(undo tidy) buttons. Instead the board is always the grid: the notes reorder
when one is dragged or resized, nothing overlaps, and empty space is filled by notes.

- `board-grid.js pack()`: the notes in order, each one or two columns wide, each in the highest hole it
  fits (leftmost on a tie). That is a dense masonry: rows no longer line up, so no holes stay open.
- Order: notes never placed come first, newest first (a post lands top-left), then by rank, kept in
  the worker's `layout.z` as RANK0 (1e8) + rank. A z far below RANK0 is an old stacking number, and
  those notes are read in the order they sit (top, then left). With the key, the first load saves ranks.
- Drag: the note in hand follows the pointer, and over another note it takes that note's place in the
  order (`moveTo`). The board repacks live. On drop it settles into its hole, and only changed ranks
  are saved (`ranks()` keeps the longest increasing run).
- Grip: one or two columns, repacking live.
- (unpin) and free x/y placement are gone. A ResizeObserver repacks when a note's height changes.
