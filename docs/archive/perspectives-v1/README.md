# Perspectives page, first version (archived)

The case-study page that `/work/perspectives/` rendered until the exhibit replaced it: a layout with a methods box,
findings and three figures drawn at build time from `perspectives.json` (which held sample rows only), plus the
TKTK placeholders it still carried. Kept here, outside Eleventy's input, so nothing in it is built or served.

Copied from commit `9bcd739`. To restore, move the files back under `src/` at the same paths, put `"perspectives"` back in
`sheets` in `src/phone-css.11ty.js`, and set `layout: perspectives.njk` in `src/projects/5-perspectives.md`
(or `git checkout 9bcd739 -- <path>`).
