-- 2026-12-08: his highlights on the site's pages (src/assets/js/marks.js). A highlight is found again by its
-- words and a few words either side of them, so it survives small edits around it. For a database created
-- before this:
--   npx wrangler d1 execute thoughts --remote --file=migrations/0006-marks.sql
CREATE TABLE IF NOT EXISTS marks (
  id       TEXT PRIMARY KEY,
  page     TEXT NOT NULL,
  quote    TEXT NOT NULL,
  prefix   TEXT,
  suffix   TEXT,
  created  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS marks_page ON marks (page);
