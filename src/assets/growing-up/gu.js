/* /work/growing-up-in-cities/ — the three things that move. Each enhances markup that already reads without it:
   the wall of paired drawings (a switch between adult and child), the Udaipur maps (five registered drawings as
   steps) and the comparison (a line dragged across two of them). Plus the rail, and a drawing at full size. */
(function () {
  "use strict";
  var page = document.querySelector("[data-gu-page]");
  if (!page) return;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || page).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || page).querySelectorAll(s)); };

  /* ---- the rail: which chapter is on screen ---- */
  (function () {
    var links = $$("[data-rail] a"), secs = links.map(function (a) { return document.getElementById(a.dataset.go); });
    if (!links.length || !("IntersectionObserver" in window)) return;
    function mark() {
      var y = window.innerHeight * 0.35, cur = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle("on", i === cur); if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    }
    var t = 0;
    window.addEventListener("scroll", function () { if (!t) t = requestAnimationFrame(function () { t = 0; mark(); }); }, { passive: true });
    mark();
  })();

  /* ---- 01 · the wall: adults, children, or both ---- */
  (function () {
    var wall = $('[data-gu="wall"]');
    if (!wall) return;
    var btns = $$(".gu-switch button", wall), pairs = $$(".gu-pair", wall), touched = false;
    function label(p) {
      var v = wall.dataset.view, b = $(".gu-pair__flip", p), what = $("b", p).textContent;
      if (v === "both") { b.setAttribute("aria-label", what + ": adults and children, side by side"); b.tabIndex = -1; return; }
      var showing = (v === "adult") !== p.classList.contains("flip") ? "adults" : "children";
      b.tabIndex = 0;
      b.setAttribute("aria-label", what + ", drawn with " + showing + ". Turn over to see it with " + (showing === "adults" ? "children" : "adults") + ".");
    }
    function set(v) {
      wall.dataset.view = v;
      pairs.forEach(function (p) { p.classList.remove("flip"); label(p); });
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.view === v)); });
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { touched = true; set(b.dataset.view); }); });
    pairs.forEach(function (p) {
      $(".gu-pair__flip", p).addEventListener("click", function () {
        if (wall.dataset.view === "both") return;
        touched = true; p.classList.toggle("flip"); label(p);
      });
    });
    if (calm || !("IntersectionObserver" in window)) { set("both"); return; }
    /* It opens on the adults' street. The first time it is on screen it turns over to the children's, once, so
       nobody leaves having seen only half of it. Anything the reader does first cancels that. */
    set("adult");
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      setTimeout(function () { if (!touched) set("child"); }, 1600);
    }, { threshold: 0.18 });
    io.observe($(".gu-wall__grid", wall));
  })();

  /* ---- 03 · the maps as steps ---- */
  (function () {
    var fig = $('[data-gu="steps"]');
    if (!fig) return;
    var maps = $$(".gu-steps__maps li", fig), tabs = $$(".gu-steps__list button", fig), txt = $$(".gu-steps__txt > div", fig);
    var prev = $("[data-prev]", fig), next = $("[data-next]", fig), zoom = $("[data-zoom-current]", fig), cur = 1;
    fig.classList.add("is-on");
    maps.forEach(function (li) { var im = $("img", li); im.loading = "eager"; });   // all five are needed to cross-fade
    function go(n, focus) {
      n = Math.max(1, Math.min(maps.length, n));
      maps.forEach(function (li) {
        var k = +li.dataset.step;
        li.classList.toggle("under", k === cur && k !== n);   // the one being left stays beneath while the next fades in
        li.classList.toggle("on", k === n);
        li.setAttribute("aria-hidden", String(k !== n));
      });
      tabs.forEach(function (b) { var on = +b.dataset.go === n; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
      txt.forEach(function (d) { d.hidden = +d.dataset.for !== n; });
      prev.disabled = n === 1; next.disabled = n === maps.length;
      cur = n;
      zoom.dataset.zoom = $("img", maps[n - 1]).getAttribute("src").replace("-s.jpg", ".jpg");
      zoom.dataset.zw = zoom.dataset.zh = 2200;
    }
    tabs.forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.go); }); });
    prev.addEventListener("click", function () { go(cur - 1); });
    next.addEventListener("click", function () { go(cur + 1); });
    fig.addEventListener("keydown", function (e) {
      if (e.target.closest(".gu-zoom")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(cur + 1, e.target.closest("[role=tab]")); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(cur - 1, e.target.closest("[role=tab]")); }
    });
    go(1);
  })();

  /* ---- 03 · circles against streets ---- */
  (function () {
    var fig = $('[data-gu="compare"]');
    if (!fig) return;
    var stage = $(".gu-cmp__stage", fig), range = $(".gu-cmp__range", fig);
    function set() { stage.style.setProperty("--x", range.value + "%"); range.setAttribute("aria-valuetext", range.value + "% circles, " + (100 - range.value) + "% streets"); }
    range.addEventListener("input", set);
    /* a range input jumps to where it is pressed, so the line follows the finger from the first touch */
    set();
  })();

  /* ---- a drawing at full size: the picture at its own pixels in a box that scrolls and drags ---- */
  (function () {
    var dlg = document.querySelector("[data-gu-dlg]");
    if (!dlg || !dlg.showModal) return;
    var pan = $(".gu-dlg__pan", dlg), img = $("img", dlg);
    page.addEventListener("click", function (e) {
      var b = e.target.closest(".gu-zoom");
      if (!b || !b.dataset.zoom) return;
      e.preventDefault();
      var src = b.querySelector("img");
      img.alt = src ? src.alt : "The map at full size";
      img.width = +b.dataset.zw; img.height = +b.dataset.zh; img.src = b.dataset.zoom;
      var fit = Math.max(window.innerWidth / siteZoom() / img.width, window.innerHeight / siteZoom() / img.height, 0.45);
      img.style.width = Math.round(img.width * Math.max(fit * 1.35, Math.min(1, 1600 / img.width))) + "px"; img.style.height = "auto";
      dlg.showModal();
      pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) / 2; pan.scrollTop = 0;
      pan.focus();
    });
    var d = null;
    pan.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; d = { x: (e.clientX / siteZoom()), y: (e.clientY / siteZoom()), l: pan.scrollLeft, t: pan.scrollTop }; pan.classList.add("drag"); pan.setPointerCapture(e.pointerId); });
    pan.addEventListener("pointermove", function (e) { if (!d) return; pan.scrollLeft = d.l - ((e.clientX / siteZoom()) - d.x); pan.scrollTop = d.t - ((e.clientY / siteZoom()) - d.y); });
    ["pointerup", "pointercancel"].forEach(function (k) { pan.addEventListener(k, function () { d = null; pan.classList.remove("drag"); }); });
    pan.addEventListener("dragstart", function (e) { e.preventDefault(); });
    dlg.addEventListener("close", function () { img.removeAttribute("src"); });
  })();
})();
