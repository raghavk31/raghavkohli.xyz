// lib/viewport-units.js: viewport units divided by --z (desktop is drawn at 80% with CSS zoom), in stylesheets,
// <style> blocks and style="" only
const test = require("node:test");
const assert = require("node:assert");
const { unzoomCss, unzoomHtml } = require("../lib/viewport-units.js");

test("every viewport unit is divided by --z", () => {
  assert.equal(unzoomCss(".a{height:100vh}"), ".a{height:calc(100vh / var(--z,1))}");
  assert.equal(unzoomCss(".a{width:calc(100% - 2.5vw)}"), ".a{width:calc(100% - calc(2.5vw / var(--z,1)))}");
  assert.equal(unzoomCss(".a{margin-left:-50vw}"), ".a{margin-left:calc(-50vw / var(--z,1))}");
  assert.equal(unzoomCss(".a{min-height:80dvh;max-height:.9svh}"), ".a{min-height:calc(80dvh / var(--z,1));max-height:calc(.9svh / var(--z,1))}");
  assert.equal(unzoomCss(".a{font-size:clamp(14px,1.2vmin,20px)}"), ".a{font-size:clamp(14px,calc(1.2vmin / var(--z,1)),20px)}");
});

test("names, zeros and non-units are left alone", () => {
  for (const css of [".h100vh{}", "#x2vw{}", ".a{--gap-1vh:3px}", ".a{top:0vh}", ".a{width:100px}", ".a{width:var(--w100vw)}"]) {
    assert.equal(unzoomCss(css), css);
  }
});

test("html: <style> and style=\"\" change, sizes=\"…vw\" does not", () => {
  const html = '<style>.a{height:50vh}</style><img sizes="(min-width: 718px) 66vw, 100vw" style="max-height:70vh">';
  assert.equal(unzoomHtml(html),
    '<style>.a{height:calc(50vh / var(--z,1))}</style><img sizes="(min-width: 718px) 66vw, 100vw" style="max-height:calc(70vh / var(--z,1))">');
});
