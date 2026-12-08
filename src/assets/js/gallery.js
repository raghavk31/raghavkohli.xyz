/* The gallery's notes (homepage refinement, 2026-12-08). pins.js hands every one of his pinned notes to the
   notebook under the work ([data-margins-loose]); here each goes to the group it speaks to: by its id in
   homeGallery.noteGroups ([data-note-groups]), else by a label in it naming a group or a project, else it
   stays in the notebook. On a wide screen a group's notes share out over the white cells the look leaves
   at the group's end ([data-slot][data-group]); narrower, or where a look has no such cells, they sit in a
   strip under the group's work. pins.js calls window.layoutMargins() whenever it re-renders them. */
(function () {
  "use strict";
  var body = document.querySelector("[data-margins]");
  var gallery = body && body.querySelector("[data-gallery]");
  if (!gallery) return;
  var book = body.querySelector("[data-margins-loose]");
  var wide = window.matchMedia("(min-width: 1180px)");
  var map = {}; try { map = JSON.parse((body.querySelector("[data-note-groups]") || {}).textContent || "{}"); } catch (e) {}
  var groups = Array.prototype.slice.call(gallery.querySelectorAll("[data-label]")).map(function (h) { return h.getAttribute("data-label"); });

  function groupOf(n) {
    if (map[n.dataset.id]) return map[n.dataset.id];
    var labels = (n.textContent || "").toLowerCase().match(/\(([^()]+)\)/g) || [];
    for (var i = 0; i < labels.length; i++) {
      var l = labels[i], name = l.slice(1, -1).split("·")[0].trim();
      if (groups.indexOf(l) >= 0) return l;
      var box = gallery.querySelector('.notes[data-notes-for="' + name.replace(/"/g, '\\"') + '"]');
      var ex = box && box.closest("[data-item]");
      if (ex) return ex.getAttribute("data-group");
    }
    return null;
  }
  // the last exhibit of a group, for the strip to follow
  function lastOf(g) {
    var all = gallery.querySelectorAll('[data-item][data-group="' + g.replace(/"/g, '\\"') + '"]');
    return all[all.length - 1];
  }

  function layout() {
    if (!book) return;
    // everything back to the notebook first, in the order he placed them down the page
    gallery.querySelectorAll("[data-slot] > .mnote, .gal__strip > .mnote").forEach(function (n) { book.appendChild(n); });
    gallery.querySelectorAll(".gal__strip").forEach(function (s) { s.remove(); });
    var notes = Array.prototype.slice.call(book.querySelectorAll(":scope > .mnote"));
    notes.sort(function (a, b) { return (+a.dataset.y || 0) - (+b.dataset.y || 0); });
    var by = {};
    notes.forEach(function (n) { var g = groupOf(n); if (g) (by[g] = by[g] || []).push(n); else book.appendChild(n); });
    Object.keys(by).forEach(function (g) {
      var cells = wide.matches ? Array.prototype.slice.call(gallery.querySelectorAll('[data-slot][data-group="' + g.replace(/"/g, '\\"') + '"]')) : [];
      if (cells.length) {
        // shared out across the cells, a few to each, in his order
        var per = Math.ceil(by[g].length / cells.length);
        by[g].forEach(function (n, i) { cells[Math.floor(i / per)].appendChild(n); });
        return;
      }
      var last = lastOf(g); if (!last) { by[g].forEach(function (n) { book.appendChild(n); }); return; }
      var strip = document.createElement("div");
      strip.className = "gal__strip"; strip.setAttribute("data-group", g);
      by[g].forEach(function (n) { strip.appendChild(n); });
      last.parentNode.insertBefore(strip, last.nextSibling);
    });
    gallery.querySelectorAll("[data-slot]").forEach(function (s) { s.classList.toggle("has-notes", !!s.querySelector(".mnote")); });
    book.classList.toggle("is-empty", !book.querySelector(":scope > .mnote"));
  }

  var t = null;
  window.layoutMargins = function (ms) { clearTimeout(t); t = setTimeout(layout, ms == null ? 60 : ms); };
  if (wide.addEventListener) wide.addEventListener("change", function () { layout(); });
  layout();
})();

/* The gallery's pictures step through the project's other pictures (2026-12-08, as the old cards' covers did,
   main.js): the gallery's own picture first, then its `covers:`, one every COVER_MS while it is in view, each
   picture offset by its place so the page never changes all at once. The pointer or focus on a project holds
   it. A cover is fetched only when it is next, so the page loads what it shows. Reduced motion: no stepping. */
(function () {
  "use strict";
  var COVER_MS = 5200, STAGGER = 900;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var pics = Array.prototype.slice.call(document.querySelectorAll("[data-gallery] [data-covers]"));
  pics.forEach(function (pic, ci) {
    var base = pic.querySelector("img");
    var urls = (pic.getAttribute("data-covers") || "").split(" ").filter(Boolean);
    if (!base || !urls.length) return;
    var imgs = [base], after = base;
    urls.forEach(function (u) {
      var im = document.createElement("img");
      im.className = "ex__alt"; im.alt = ""; im.decoding = "async"; im.setAttribute("aria-hidden", "true");
      im.dataset.src = u;
      after.parentNode.insertBefore(im, after.nextSibling); after = im;
      imgs.push(im);
    });
    var link = pic.closest(".ex__link") || pic, idx = 0, timer = null, inView = false, held = false;
    function load(im) { if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } }
    function show(i) {
      var next = (i + imgs.length) % imgs.length, im = imgs[next];
      load(im);
      var go = function () {
        idx = next;
        imgs.forEach(function (x, k) { x.classList.toggle("is-on", k === idx); });
        pic.classList.toggle("is-alt", idx !== 0);
        load(imgs[(idx + 1) % imgs.length]);   // the one after, ready in time
      };
      if (im.complete && im.naturalWidth) go(); else im.addEventListener("load", go, { once: true });
    }
    function tick() { timer = null; if (!inView || held || document.hidden) return; show(idx + 1); timer = setTimeout(tick, COVER_MS); }
    function sync(delay) {
      var run = inView && !held && !document.hidden;
      if (run && timer === null) timer = setTimeout(tick, delay == null ? COVER_MS : delay);
      if (!run && timer !== null) { clearTimeout(timer); timer = null; }
    }
    link.addEventListener("mouseenter", function () { held = true; sync(); });
    link.addEventListener("mouseleave", function () { held = false; sync(); });
    link.addEventListener("focusin", function () { held = true; sync(); });
    link.addEventListener("focusout", function () { held = false; sync(); });
    document.addEventListener("visibilitychange", function () { sync(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        inView = en[0].isIntersecting;
        if (inView) load(imgs[(idx + 1) % imgs.length]);
        sync(COVER_MS + (ci % 4) * STAGGER);
      }, { threshold: 0.35 }).observe(pic);
    }
  });
})();
