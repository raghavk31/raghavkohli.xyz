/* Margin notes (design review 2026-12-07). His notes on the homepage are quiet sidenotes, not sticky notes:
   each project's notes (.notes, inside its card, after the link) and his notes that name no project
   (.margins__loose) sit in a 220px column on the right of the work, at 1200px and up. A project's notes
   start level with the top of its picture; when that place is taken they move down, so no note ever covers
   another, and the column is the notes' own, so none covers a picture, a caption or the counts. Below
   1200px the notes sit under their project's caption (CSS) and the loose ones are not shown.
   pins.js adds his pinned notes into these boxes and calls window.layoutMargins() when they change. */
(function () {
  "use strict";
  var body = document.querySelector("[data-margins]");
  if (!body) return;
  var loose = body.querySelector("[data-margins-loose]");
  var wide = window.matchMedia("(min-width: 1200px)");
  var GAP = 21, COL = 220;

  function visible(el) { return !!el.getClientRects().length && getComputedStyle(el).visibility !== "hidden"; }
  function pageTop(el) { return el.getBoundingClientRect().top + window.scrollY; }

  function layout() {
    var groups = Array.prototype.slice.call(body.querySelectorAll(".notes"));
    var looseNotes = loose ? Array.prototype.slice.call(loose.querySelectorAll(".mnote")) : [];
    groups.concat(looseNotes).forEach(function (n) { n.style.left = n.style.top = ""; });
    body.style.minHeight = "";
    var on = wide.matches;
    body.classList.toggle("has-margins", on);
    if (!on) return;

    var br = body.getBoundingClientRect(), colLeft = br.right - COL, top0 = pageTop(body);
    var taken = [];   // [top, bottom] in page px, kept sorted
    function fits(t, h) { return taken.every(function (r) { return t + h + GAP <= r[0] || t >= r[1] + GAP; }); }
    function slot(want, h) {
      var t = want;
      for (var guard = 0; guard < 400 && !fits(t, h); guard++) {
        // the next free place: just under whichever taken box we run into
        var hit = taken.filter(function (r) { return !(t + h + GAP <= r[0] || t >= r[1] + GAP); })[0];
        t = hit[1] + GAP;
      }
      return t;
    }
    function take(t, h) { taken.push([t, t + h]); taken.sort(function (a, b) { return a[0] - b[0]; }); }

    // each project's notes, level with its picture, in the order the pictures come down the page
    var items = groups.filter(function (g) {
      var card = g.closest(".card");
      return g.querySelector(".mnote") && card && visible(card) && !card.closest(".set__tray");
    }).map(function (g) {
      var card = g.closest(".card"), anchor = card.querySelector(".card__frame, .index__thumb") || card;
      return { g: g, card: card, want: pageTop(anchor) };
    }).sort(function (a, b) { return a.want - b.want; });
    items.forEach(function (it) {
      var h = it.g.offsetHeight, t = slot(it.want, h), cr = it.card.getBoundingClientRect();
      it.g.style.left = Math.round(colLeft - cr.left) + "px";
      it.g.style.top = Math.round(t - (cr.top + window.scrollY)) + "px";
      take(t, h);
    });
    // the notes that name no project fill the gaps, in the order he placed them down the page
    if (loose) {
      looseNotes.sort(function (a, b) { return (+a.dataset.y || 0) - (+b.dataset.y || 0); }).forEach(function (n) {
        var h = n.offsetHeight, want = Math.max(top0, top0 + (+n.dataset.y || 0));
        var t = slot(want, h);
        n.style.left = "0px";   // the loose column already sits in the margin
        n.style.top = Math.round(t - top0) + "px";
        take(t, h);
      });
    }
    var end = taken.reduce(function (m, r) { return Math.max(m, r[1]); }, 0);
    if (end - top0 > body.offsetHeight) body.style.minHeight = Math.ceil(end - top0 + GAP) + "px";
  }

  var t = null;
  function soon(ms) { clearTimeout(t); t = setTimeout(layout, ms == null ? 120 : ms); }
  window.layoutMargins = soon;
  window.addEventListener("resize", function () { soon(); });
  if (wide.addEventListener) wide.addEventListener("change", function () { soon(0); });
  // the grid moves under a filter or an arrangement: lay out again once it has settled
  var grid = body.querySelector("[data-grid]");
  // (only the grid, its rows and its cards: not the notes this moves, nor the covers turning inside a card)
  if (grid && window.MutationObserver) new MutationObserver(function (recs) {
    if (recs.some(function (r) { var x = r.target; return x === grid || (x.classList && (x.classList.contains("work__row") || x.classList.contains("card"))); })) soon(700);
  }).observe(grid, { attributes: true, attributeFilter: ["class", "style"], childList: true, subtree: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { soon(0); });
  window.addEventListener("load", function () { soon(0); });
  soon(0);
})();
