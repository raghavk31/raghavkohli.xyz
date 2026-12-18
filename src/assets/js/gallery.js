/* The gallery's notes (homepage refinement, 2026-12-08). pins.js hands every one of his pinned notes to the
   notebook under the work ([data-margins-loose]); here each goes to the group it speaks to: by its id in
   homeGallery.noteGroups ([data-note-groups]), else by a label in it naming a group or a project, else it
   stays in the notebook. On a wide screen a group's notes share out over the white cells the look leaves
   at the group's end ([data-slot][data-group]); narrower, or where a look has no such cells, they sit in a
   strip under the group's work. pins.js calls window.layoutMargins() whenever it re-renders them.
   He can move a note (with the owner key, on a wide screen): dragged, it stays where he dropped it, kept
   as "gal:<group>" and x, y in thousandths of the grid's width from that group's label, so it holds its
   place beside the work at any width; narrower it joins that group's strip. (back to its group) undoes it. */
(function () {
  "use strict";
  var body = document.querySelector("[data-margins]");
  var gallery = body && body.querySelector("[data-gallery]");
  if (!gallery) return;
  var book = body.querySelector("[data-margins-loose]");
  var wide = window.matchMedia("(min-width: 1180px)");
  // desktop is drawn at 80% with CSS zoom (main.css, base.njk): screen pixels / Z() = the page's own. Every
  // reading here goes through these, so the sums are all in page px (gallerySpot takes page px too).
  function Z() { return window.siteZoom ? window.siteZoom() : 1; }
  function R(el) { var r = el.getBoundingClientRect(), z = Z(); return { left: r.left / z, top: r.top / z, right: r.right / z, bottom: r.bottom / z, width: r.width / z, height: r.height / z }; }
  var map = {}; try { map = JSON.parse((body.querySelector("[data-note-groups]") || {}).textContent || "{}"); } catch (e) {}
  var groups = Array.prototype.slice.call(gallery.querySelectorAll("[data-label]")).map(function (h) { return h.getAttribute("data-label"); });

  var U = 1000;
  function moved(n) { return /^gal:/.test(n.dataset.anchor || ""); }
  function labelOf(g) { return gallery.querySelector('.gal__label[data-label="' + g.replace(/"/g, '\\"') + '"]'); }
  function groupOf(n) {
    if (moved(n)) { var g = "(" + n.dataset.anchor.slice(4) + ")"; if (labelOf(g)) return g; }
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
    gallery.querySelectorAll("[data-slot] > .mnote, .gal__strip > .mnote, .gal > .mnote").forEach(function (n) {
      n.classList.remove("is-placed"); n.style.left = n.style.top = ""; book.appendChild(n); });
    gallery.querySelectorAll(".gal__strip").forEach(function (s) { s.remove(); });
    var notes = Array.prototype.slice.call(book.querySelectorAll(":scope > .mnote"));
    notes.sort(function (a, b) { return (+a.dataset.y || 0) - (+b.dataset.y || 0); });
    var by = {}, W = gallery.clientWidth;
    notes.forEach(function (n) {
      var g = groupOf(n);
      // a note he moved, on a wide screen: where he dropped it
      if (g && moved(n) && wide.matches) {
        var lab = labelOf(g);
        n.classList.add("is-placed");
        n.style.left = (+n.dataset.gx || 0) * W / U + "px";
        n.style.top = lab.offsetTop + (+n.dataset.gy || 0) * W / U + "px";
        gallery.appendChild(n); return;
      }
      if (g) (by[g] = by[g] || []).push(n); else book.appendChild(n);
    });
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
    if (window.pinPlace) gallery.querySelectorAll(".mnote").forEach(ownerTools);
  }

  // ---------- his hand: drag a note anywhere on the gallery (owner only, wide screens) ----------
  function ownerTools(n) {
    var tools = n.querySelector(".pin__tools");
    var back = n.querySelector("[data-unplace]");
    if (moved(n) && tools && !back) {
      back = document.createElement("a"); back.href = "#"; back.setAttribute("data-unplace", ""); back.textContent = "(back to its group)";
      tools.insertBefore(back, tools.firstChild); tools.insertBefore(document.createTextNode(" "), back.nextSibling);
    }
    if (!moved(n) && back) { if (back.nextSibling && back.nextSibling.nodeType === 3) back.nextSibling.remove(); back.remove(); }
  }
  // a point on the gallery (px from its top-left) -> where a note there is kept: the group whose label is the
  // last one above it, and x, y in thousandths of the grid's width from that label
  function spotAt(left, top) {
    var W = gallery.clientWidth;
    var labs = Array.prototype.slice.call(gallery.querySelectorAll(".gal__label[data-label]"));
    var lab = labs.filter(function (l) { return l.offsetTop <= top + 7; }).pop() || labs[0];
    var g = lab.getAttribute("data-label");
    return { anchor: "gal:" + g.slice(1, -1), x: Math.round(left / W * U * 10) / 10, y: Math.round((top - lab.offsetTop) / W * U * 10) / 10 };
  }
  // a new note (pins.js): kept where he clicked on the gallery, as a moved note is, so it is a sticky there
  // from the start and not a loose one in the notebook
  window.gallerySpot = function (pageX, pageY) {
    var g = R(gallery), W = gallery.clientWidth;
    // above the gallery too, in the top of the page (2026-12-12): it is kept from the first group's label
    var left = Math.max(0, Math.min(W - 203, pageX - (g.left + (scrollX / Z())))), top = Math.max(-(g.top + (scrollY / Z())), pageY - (g.top + (scrollY / Z())));
    return spotAt(left, top);
  };
  function save(n, f) {
    return window.pinPlace(n.dataset.id, f).then(function (pin) {
      n.dataset.anchor = pin.anchor; n.dataset.gx = pin.x; n.dataset.gy = pin.y; layout();
    }, function (err) { alert("could not move it: " + err.message); layout(); });
  }
  gallery.addEventListener("click", function (e) {
    var a = e.target.closest("[data-unplace]"); if (!a || !window.pinPlace) return;
    e.preventDefault(); e.stopPropagation();
    save(a.closest(".mnote"), { anchor: "top" });
  }, true);
  // from the gallery, or from the notebook under it (a note saved before it knew where it was), onto the gallery
  body.addEventListener("pointerdown", function (e) {
    var n = e.target.closest(".mnote");
    if (!n || !window.pinPlace || !wide.matches || e.button !== 0) return;
    if (e.target.closest("a, button, textarea, input, label, .grip") || n.classList.contains("is-editing")) return;
    var g0 = R(gallery), r = R(n);
    var ox = r.left - g0.left, oy = r.top - g0.top, sx = (e.clientX / Z()), sy = (e.clientY / Z()), going = false;
    function move(ev) {
      var dx = (ev.clientX / Z()) - sx, dy = (ev.clientY / Z()) - sy;
      if (!going) {
        if (Math.hypot(dx, dy) < 4) return;
        going = true;
        // out of its cell or strip and onto the gallery, where it is now
        n.classList.add("is-placed", "is-dragging"); gallery.appendChild(n);
        n.style.left = ox + "px"; n.style.top = oy + "px";
      }
      var g = R(gallery), W = gallery.clientWidth, pitch = (W + 21) / 12;
      var left = ox + dx + (g0.left - g.left), top = oy + dy + (g0.top - g.top);
      // its left edge comes to a column when it is near one (alt lets go)
      if (!ev.altKey) { var c = Math.round(left / pitch) * pitch; if (Math.abs(c - left) < 12) left = c; }
      n.style.left = left + "px"; n.style.top = top + "px";
    }
    function up() {
      n.removeEventListener("pointermove", move); n.removeEventListener("pointerup", up); n.removeEventListener("pointercancel", up);
      n.classList.remove("is-dragging");
      if (!going) return;
      n.dataset.dragged = "1"; setTimeout(function () { delete n.dataset.dragged; }, 80);
      // the group it now belongs to: the last label above where it was dropped
      save(n, spotAt(parseFloat(n.style.left), parseFloat(n.style.top)));
    }
    n.setPointerCapture(e.pointerId);
    n.addEventListener("pointermove", move); n.addEventListener("pointerup", up); n.addEventListener("pointercancel", up);
  });
  // the click a drag ends with is not a click on the note
  body.addEventListener("click", function (e) {
    var n = e.target.closest(".mnote"); if (n && n.dataset.dragged) { e.preventDefault(); e.stopPropagation(); }
  }, true);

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
