/* Every stylesheet under src/assets, written to the same path with its viewport units divided by --z
   (lib/viewport-units.js: desktop is drawn at 80% with CSS zoom, and a vh must stay a screen's height).
   .eleventy.js leaves .css out of the assets passthrough, so this is the only copy. */
const fs = require("fs");
const path = require("path");
const { unzoomCss } = require("../lib/viewport-units.js");

const ROOT = path.join(__dirname, "assets");
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.name.endsWith(".css") ? [path.relative(ROOT, p).split(path.sep).join("/")] : [];
  });

module.exports = class {
  data() {
    return {
      pagination: { data: "sheets", size: 1, alias: "sheet" },
      sheets: walk(ROOT),
      permalink: (d) => `/assets/${d.sheet}`,
      eleventyExcludeFromCollections: true,
    };
  }
  render({ sheet }) {
    return unzoomCss(fs.readFileSync(path.join(ROOT, sheet), "utf8"));
  }
};
