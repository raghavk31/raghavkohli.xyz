# Homepage refinement, 2026-12-08

> **Outcome (same day):** Raghav chose **B, the quiet gallery**, and it is now the homepage (`src/index.njk`).
> His changes to it: under each name one line, Place · Years · Kind (`INFO` in `src/_data/homeGallery.js`);
> on hover the picture gives way to the paper and the project's `question:` shows (not the title again);
> pictures step through the project's `covers:` (gallery.js); his notes sit in white space under the group
> each speaks to (`noteGroups`), paper-shade sticky notes; no ASCII city. The review pages `/home/a|b|c/`
> and looks A and C are gone. What follows is the review as it was written.

Branch `homepage-refine`, not pushed. The live homepage (`/`) is unchanged: it builds byte for byte as before
(all 28 existing pages checked against `HEAD`, version stamps aside). Three looks sit beside it for review:

| URL         | look              | in one line                                                        |
|-------------|-------------------|--------------------------------------------------------------------|
| `/`         | original          | statement, the ecology diagram, four featured cards, then an index |
| `/home/a/`  | A · editorial grid | asymmetric, large anchors, notes in the gaps                      |
| `/home/b/`  | B · quiet gallery  | four across, captions above pictures, all notes in one notebook  |
| `/home/c/`  | C · composed archive | one grid, a few prominent pictures, notes placed beside the work |

The dock at the foot of every look has `(a) (b) (c) (original)` to step between them (review only).

Screenshots: `review-screenshots/homepage-refine/{original,a,b,c}/<width>-{first,full}.png` and
`states/_{a,b,c}.png` (rest · hover · focus). References: the six images in `reference/homepage ref/`.

## What the three looks share

- **The work starts in the first screen on a desktop.** The ecology diagram moves below the work as
  "(the work, by resource)". It is still the filter; choosing a node there brings the work back into view.
- **Every project has a picture** (the old page gave 16 of 20 a 64px thumbnail). Each picture is one of the
  project's own figures, chosen for the gallery, resized by `scripts/make-home-images.py`. Nothing is
  generated or cropped, except one Vadodara spread windowed to its map page.
- **One grid**: twelve columns, 21px apart, inside the site's page edge. Places and sizes live in
  `src/_data/homeGallery.js`, one line per project per look. Tablet and phone placements are worked out from
  the desktop one: pictures are packed two to a row on a tablet, upright pictures take fewer columns, and
  small ones pair up on a phone.
- **Hover**: the picture falls to about 14% on the paper and the title comes up large (Inter Tight, tight
  tracking, up to 60px, wrapping for long names), with what it is, its status, and `(view project)`.
  Opacity only, 220–260ms, no movement. The same on keyboard focus, with a ring. On touch screens there is
  no overlay: the caption under the picture is always there and one tap opens the project. Reduced motion
  turns the fades off.
- **Status is never hidden**: "simulation only", "ongoing", "wound down" are in the caption (C), the
  caption above (B) or the hover (A), and in every link's accessible description.
- **Filters**: the group counts (now under the question) and the resources as a quiet line of words over the
  work, plus the diagram. A filter dims the rest in place.
- **Notes**: each project's own note (`notes.js`) sits beside or under it. His pinned notes with no project
  go into empty cells left for them (A and C), and the rest into a "(notes)" page of short columns under the
  work. All 21 live pins appear. pins.js editing still works there.
- **About and contact are unchanged** (shared partials, the same markup as `/`).

## Comparison

| | A · editorial | B · quiet gallery | C · composed archive |
|---|---|---|---|
| page height at 1440 | 9,079px | 5,625px | 8,031px |
| page height at 390 | 11,706px | 8,429px | 11,939px |

The original is 6,166px at 1440 and 8,115px at 390. The looks are longer because every project now has a
real picture instead of a 64px thumbnail in an index row; B stays close to the original's length.
| first picture at 1440 | in the first screen | in the first screen | in the first screen |
| hierarchy | strongest: anchors 6–9 columns | none: every picture the same size | clear: key work 5–7 columns, early work 3 |
| notes | many, in the gaps; most personal | hidden from the grid, all in the notebook | the key ones beside their work |
| risk | the longest; reads as scattered in places | reads like a catalogue; the key work does not lead | a little less dramatic than A |

## Recommendation: C

C keeps the editorial freedom of the first references (different sizes, drops, notes in the margins of the
larger pictures) on the grid discipline of the gallery reference. Feedback City, Solar City, Permutation City and
Climate Code lead the page at the largest sizes; Perspectives opens the second section. Early work closes it,
small. A is more striking but 1,000px longer and loses its rhythm in the lower half. B is the most
restrained and the shortest, but it gives Pune Metro the same weight as Solar City and takes the notes out
of the work, which is what makes the site his.

If C is chosen, the next step is to make it `/` (move src/home.njk's look C to index.njk, retire the
look switch and the old featured/index markup), then delete the unused looks.

## Needs Raghav's input

1. **Perspectives has no picture.** It is shown as its own question, set in type, which is honest but
   the weakest exhibit. Pick two or three photographs of a circle in progress from `D:\Work\Perspectives`
   (CR2 + MOV, need exporting) and it becomes a picture like the rest.
2. **Feedback City's only figure is a bar chart.** It works as a figure, but a drawing of the society
   (the pumps, batteries, cars and roofs it coordinates) would make a stronger lead exhibit.
3. **Solar City's detection crops are 400px.** Fine at their size here; a larger export of the same crops
   (or one wider aerial with the census grid over it) would let it be a lead picture.
4. **Urban Greening Policy** now shows an aerial of the riverfront garden from the policy book, not the
   text-heavy heritage-tree page. Please confirm the photograph's credit allows it on the homepage.
5. **The cover rotation** is not on the gallery: each project shows one chosen picture, because the hover
   now belongs to the title. The covers stay in the frontmatter if you want rotation back on the large
   pictures.
6. **(free) arrangement** (owner only) arranges the old cards; the gallery has no free mode. Pins still
   become post-its in (free).
7. **Order**: (participatory) now comes second, so Perspectives is reached sooner. groups.js is unchanged,
   so project pages' (next) links are unchanged.

## Verification

- `npm test`: 22 of 22 pass. `npm run build`: clean, 33 files.
- `/` and every other existing page build the same as `HEAD` (28 of 28 pages, version stamps aside).
- Playwright, each look, 1440 and 390 (touch): 20 exhibits, 22 named links; resource, group and diagram
  filters, and reset; overlay opens at the project URL and closes on Escape; each CAP plan opens its own
  page; Tab reaches the first exhibit and focus shows the title with a ring; all 21 pinned notes shown;
  no console errors; phone captions always visible, one tap opens, no horizontal scroll at any of the six
  widths. Reduced motion: transitions fall to the site's existing 0.000001s.
- Lighthouse 13.7 (local, Chromium; scores on this machine are noisy, compare them side by side only):

| | original | A | B | C |
|---|---|---|---|---|
| mobile perf / LCP / CLS | 54 / 3.3s / 0.066 | 56 / 4.2s / 0.092 | 56 / 3.4s / 0.065 | 67 / 3.3s / 0 |
| desktop perf / LCP / CLS | 71 / 2.1s / 0.028 | 96 / 0.7s / 0.005 | 86 / 1.2s / 0.029 | 79 / 1.4s / 0.004 |
| bytes (mobile / desktop) | 1,889 / 2,285 KB | 1,278 / 1,263 KB | 1,278 / 2,009 KB | 1,277 / 1,167 KB |
| accessibility | 100 | 100 / 96 | 100 / 96 | 100 / 96 |

  The 96 on desktop was the review-only (a)(b)(c) switch's small targets, since fixed (24px). Every page,
  the original included, flags `label-content-name-mismatch` (experimental, not scored): each link's name is
  the project title alone, with its status and description attached as the link's description.

## Files

- `src/home.njk` — the three looks (one template, paginated over `homeGallery.looks`)
- `src/_data/homeGallery.js` — places and sizes per look; tablet/phone packing; a check that nothing runs
  off the grid
- `src/_data/homeImages.json`, `src/assets/home/*.jpg` — made by `scripts/make-home-images.py`
- `src/_includes/home/{about,contact,overlay}.njk` — moved out of index.njk unchanged
- `src/assets/js/gallery.js` — lends loose notes to the empty cells
- `src/assets/js/main.js` — resource words as filters, the new links for the overlay, scroll back to the work
- `src/assets/js/margins.js` — steps aside on gallery pages
- `src/assets/js/city.js` — clears the city under the gallery's text and pictures
- `src/_includes/base.njk` — the homepage scripts and dock on the looks too; noindex on them; the look switch
- `src/assets/css/main.css` — one block at the end, scoped to `.gal-work`, `.gal-eco`, `.dock__looks`
