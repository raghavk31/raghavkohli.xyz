/* Desktop is drawn at 80% with CSS `zoom` on the root (main.css, 2026-12-18), the way 80% browser zoom drew it.
   Under `zoom`, a viewport unit shrinks with everything else: 100vh would cover 80% of the screen, where browser
   zoom keeps it the full screen. So every vh / vw / vmin / vmax the site writes is divided by --z (.8 on desktop,
   1 everywhere else, and 1 when a page does not load main.css), and comes out the same size it did before.

   Done at build time, on every .css file (src/css.11ty.js) and on <style> blocks and style="" in the HTML
   (.eleventy.js), so the sources keep plain units: write 100vh, never the calc. Attributes such as an <img>'s
   sizes="…vw" are left alone: those are read against the real window, not inside the zoom. */
const UNIT = /(?<![\w.#$-])(-?\d*\.?\d+)((?:d|s|l)?(?:vh|vw|vmin|vmax))\b/g;
const unzoomCss = (css) => css.replace(UNIT, (m, n, u) => (+n === 0 ? m : `calc(${n}${u} / var(--z,1))`));

const unzoomHtml = (html) =>
  html
    .replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, css, b) => a + unzoomCss(css) + b)
    .replace(/(\sstyle=)("[^"]*"|'[^']*')/gi, (m, a, v) => a + unzoomCss(v));

module.exports = { unzoomCss, unzoomHtml };
