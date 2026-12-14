/* /work/resilience-ai/ — the page's figures that move. Every <div data-ra="name"> is mounted by the function registered
   under that name in window.RA_REG (this file registers the core ones; c-bahraich.js and c-delhi.js add theirs and load
   first). A mount gets (el, data) where data is the page's JSON (#ra-data: hazards, water, usecases, product, fbq, fbu,
   feedback). Each figure keeps a readable fallback in the HTML, so nothing here is needed to read the page. */
(function () {
  "use strict";
  var REG = (window.RA_REG = window.RA_REG || {});
  var NS = "http://www.w3.org/2000/svg";
  var RA = (window.RA = window.RA || {});
  RA.svg = function (tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  RA.h = function (tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  };
  RA.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- the rail: highlight the chapter, name the part ---------- */
  function rail() {
    var nav = document.querySelector("[data-rail]");
    if (!nav || !("IntersectionObserver" in window)) return;
    var links = {}; nav.querySelectorAll("[data-go]").forEach(function (a) { links[a.dataset.go] = a; });
    var now = nav.querySelector("[data-rail-now]");
    var head = document.querySelector(".head");
    function top() { nav.style.top = (head ? head.offsetHeight : 0) + "px"; }
    top(); window.addEventListener("resize", top);
    var chapterOf = {}, cur = "ra-00";
    document.querySelectorAll(".ra [data-name]").forEach(function (s) {
      if (links[s.id]) cur = s.id;
      chapterOf[s.id] = cur;
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id, ch = chapterOf[id];
        Object.keys(links).forEach(function (k) { links[k].classList.toggle("on", k === ch); });
        if (now) now.textContent = links[id] ? "" : "(" + e.target.dataset.name + ")";
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    document.querySelectorAll(".ra [data-name]").forEach(function (s) { if (s.id) io.observe(s); });
  }

  /* ---------- clips: play only while on screen, never with reduced motion ---------- */
  function clips() {
    var vs = document.querySelectorAll(".ra video[data-autoplay]");
    vs.forEach(function (v) { v.controls = true; });   // a looping clip must be stoppable (WCAG 2.2.2)
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    vs.forEach(function (v) { io.observe(v); });
  }

  /* ---------- fig.23 hazards: tabs ---------- */
  REG.hazards = function (el) {
    var tabs = [].slice.call(el.querySelectorAll("[role=tab]"));
    function show(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
      t.addEventListener("click", function () { show(t); });
      t.addEventListener("keydown", function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return; e.preventDefault();
        var n = tabs[(i + d + tabs.length) % tabs.length]; show(n); n.focus();
      });
    });
  };

  /* ---------- fig.36 schemes: the same tabs, a hazard at a time ---------- */
  REG.schemes = function (el) { REG.hazards(el); };

  /* ---------- fig.32 the form: a pin lights its row, a row its pin ---------- */
  REG.rescore = function (el) {
    var pins = el.querySelectorAll("[data-pin]"), rows = el.querySelectorAll("[data-row]");
    function on(n) {
      pins.forEach(function (p) { p.classList.toggle("on", p.dataset.pin === n); });
      rows.forEach(function (r) { r.classList.toggle("on", r.dataset.row === n); });
    }
    pins.forEach(function (p) {
      p.addEventListener("click", function () { on(p.dataset.pin); var r = el.querySelector('[data-row="' + p.dataset.pin + '"]'); if (r && window.innerWidth < 860) r.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
      p.addEventListener("mouseenter", function () { on(p.dataset.pin); });
    });
    rows.forEach(function (r) { r.addEventListener("mouseenter", function () { on(r.dataset.row); }); r.addEventListener("click", function () { on(r.dataset.row); }); });
    on("1");
  };

  /* ---------- fig.03 the walk: the river, the roads, the photographs where they were taken ---------- */
  REG.walk = function (el) {
    var box = el.querySelector("[data-map]"), ph = el.querySelector("[data-ph]"), A = el.dataset.a;
    fetch(el.dataset.src).then(function (r) { return r.json(); }).then(function (d) {
      var B = d.bbox, W = 1000, k = Math.cos((B[1] + B[3]) / 2 * Math.PI / 180);
      var H = Math.round(W * (B[3] - B[1]) / ((B[2] - B[0]) * k));
      function P(p) { return [((p[0] - B[0]) / (B[2] - B[0]) * W).toFixed(1), ((B[3] - p[1]) / (B[3] - B[1]) * H).toFixed(1)]; }
      function path(pts, close) { return "M" + pts.map(function (p) { return P(p).join(","); }).join("L") + (close ? "Z" : ""); }
      box.innerHTML = "";
      var s = RA.svg("svg", { viewBox: "0 0 " + W + " " + H, class: "ra-svg ra-walk__svg", role: "group", "aria-label": "Map of the Ghaghara near Ghureharipur with the places where each photograph was taken." }, box);
      RA.svg("rect", { x: 0, y: 0, width: W, height: H, class: "f-paper" }, s);
      var gR = RA.svg("g", {}, s);
      d.river.forEach(function (ring) { RA.svg("path", { d: path(ring, true), class: "f-water2", stroke: "none" }, gR); });
      d.streams.forEach(function (w) { RA.svg("path", { d: path(w.p), class: "s-water", "stroke-width": w.c === "river" ? 1.4 : .8, opacity: .8 }, gR); });
      d.roads.forEach(function (r) { RA.svg("path", { d: path(r.p), class: "s-line", "stroke-width": r.c === "trunk" ? 1.6 : 1 }, s); });
      var gP = RA.svg("g", {}, s);
      d.places.forEach(function (p) {
        var q = P(p.p); if (q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) return;
        RA.svg("circle", { cx: q[0], cy: q[1], r: 3, class: p.k === "stamp" ? "f-risk" : "f-ink" }, gP);
        var t = RA.svg("text", { x: +q[0] + 7, y: +q[1] + 4, class: p.k === "stamp" ? "t-risk" : "" }, gP); t.textContent = p.n;
      });
      var lbl = RA.svg("text", { x: W * 0.16, y: H * 0.55, class: "t-cap", transform: "rotate(-62 " + W * 0.16 + " " + H * 0.55 + ")" }, s); lbl.textContent = "GHAGHARA";
      // the photographs: one dot each, a ring for the one shown
      var gD = RA.svg("g", {}, s), dots = [];
      d.photos.forEach(function (p, i) {
        var q = P(p.p);
        var c = RA.svg("circle", { cx: q[0], cy: q[1], r: 6, class: "ra-walk__dot", tabindex: 0, role: "button", "aria-label": "photograph at " + hm(p.t) }, gD);
        c.addEventListener("click", function () { pick(i); });
        c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } });
        c.addEventListener("mouseenter", function () { pick(i); });
        dots.push(c);
      });
      // scale bar: 1 km
      var km = 1 / (111.32 * k) / (B[2] - B[0]) * W;
      RA.svg("path", { d: "M20," + (H - 20) + "h" + km.toFixed(1), class: "s-ink", "stroke-width": 1.5 }, s);
      var sb = RA.svg("text", { x: 20, y: H - 28, class: "t-cap" }, s); sb.textContent = "1 km";
      var nt = RA.svg("text", { x: W - 20, y: 28, class: "t-cap", "text-anchor": "end" }, s); nt.textContent = "N ↑";
      function hm(t) { var m = +t.slice(0, 2) * 60 + +t.slice(2) + 330; return ("0" + Math.floor(m / 60) % 24).slice(-2) + ":" + ("0" + m % 60).slice(-2); }
      function pick(i) {
        dots.forEach(function (c, j) { c.classList.toggle("on", j === i); });
        var p = d.photos[i];
        ph.innerHTML = '<img src="' + A + "ph-" + p.k + '-s.jpg" alt="Photograph taken here at ' + hm(p.t) + ', 18 August 2026." /><p class="ra-walk__t">' + hm(p.t) + " · 18 Aug 2026</p>";
      }
      var start = 0; d.photos.forEach(function (p, i) { if (p.k === "river-flat") start = i; }); pick(start);
    }).catch(function () { box.innerHTML = '<p class="ra-src">The map could not load.</p>'; });
  };

  /* ---------- fig.24 the forecast: an invented week, what still fits before the rain ---------- */
  REG.forecast = function (el) {
    var ctl = el.querySelector("[data-ctl]"), plot = el.querySelector("[data-plot]");
    var DAYS = 8, rain = 6, lead = 5;          // heavy rain on day 6; forecast seen 5 days ahead
    var STEPS = [["cut", 1], ["thresh", 1], ["move", 1]];   // days each step takes: my assumption, labelled
    var MM = [2, 0, 6, 12, 4, 0, 78, 41, 9];   // invented rainfall, mm (shape only)
    ctl.innerHTML = '<div class="ra-btns" role="group" aria-label="how far ahead the warning comes">' +
      '<span class="ra-fc__k">(the warning comes)</span>' +
      [[5, "five days ahead · a forecast"], [3, "three days ahead"], [1, "12 to 24 hours ahead · today"]].map(function (o) {
        return '<button class="ra-btn" data-lead="' + o[0] + '" aria-pressed="' + (o[0] === lead) + '">' + o[1] + "</button>";
      }).join("") + "</div>" +
      '<div class="ra-btns" role="group" aria-label="the day of heavy rain"><span class="ra-fc__k">(heavy rain on)</span>' +
      [4, 5, 6, 7].map(function (n) { return '<button class="ra-btn" data-rain="' + n + '" aria-pressed="' + (n === rain) + '">day ' + n + "</button>"; }).join("") + "</div>";
    ctl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.lead) lead = +b.dataset.lead; if (b.dataset.rain) rain = +b.dataset.rain;
      ctl.querySelectorAll("[data-lead]").forEach(function (x) { x.setAttribute("aria-pressed", +x.dataset.lead === lead); });
      ctl.querySelectorAll("[data-rain]").forEach(function (x) { x.setAttribute("aria-pressed", +x.dataset.rain === rain); });
      draw();
    });
    function draw() {
      var W = 900, H = 250, x0 = 70, cw = (W - x0 - 10) / DAYS;
      plot.innerHTML = "";
      var s = RA.svg("svg", { viewBox: "0 -14 " + W + " " + (H + 14), class: "ra-svg", role: "img" }, plot);
      var known = Math.max(1, rain - lead);   // the day the warning arrives
      var first = Math.max(known, 1), done = [];
      var d = first;
      STEPS.forEach(function (st) { done.push([st[0], d, d + st[1] - 1]); d += st[1]; });
      var fits = d - 1 < rain;
      s.setAttribute("aria-label", "Heavy rain on day " + rain + ", warning on day " + known + ". " + (fits ? "Cutting, threshing and moving the crop all fit before the rain." : "The crop cannot be cut, threshed and moved before the rain."));
      for (var i = 1; i <= DAYS; i++) {
        var x = x0 + (i - 1) * cw;
        RA.svg("line", { x1: x, x2: x, y1: 20, y2: H - 30, class: "s-line" }, s);
        var t = RA.svg("text", { x: x + 6, y: H - 12, class: "t-cap" }, s); t.textContent = "day " + i;
        var mm = i === rain ? 78 : i === rain + 1 ? 41 : MM[(i + 2) % 6];
        var h = Math.min(90, mm);
        RA.svg("rect", { x: x + cw * .3, y: 110 - h, width: cw * .4, height: h, class: i === rain ? "f-water" : "f-water2" }, s);
      }
      [["rain", 50], ["warning", 140], ["work", 190]].forEach(function (r) { var t = RA.svg("text", { x: 0, y: r[1], class: "t-cap" }, s); t.textContent = "(" + r[0] + ")"; });
      var kx = x0 + (known - 1) * cw;
      RA.svg("path", { d: "M" + (kx + 4) + ",132 l8,10 -8,10z", class: "f-ink" }, s);
      var kt = RA.svg("text", { x: kx + 18, y: 146 }, s); kt.textContent = lead >= 3 ? "forecast seen" : "warning arrives";
      done.forEach(function (st) {
        var xa = x0 + (st[1] - 1) * cw + 3, wa = (st[2] - st[1] + 1) * cw - 6, late = st[2] >= rain;
        RA.svg("rect", { x: xa, y: 176, width: wa, height: 22, class: late ? "f-risk" : "f-ink", opacity: late ? .85 : 1 }, s);
        var tt = RA.svg("text", { x: xa + 6, y: 191, class: "t-inv" }, s); tt.textContent = st[0] + (late ? " · in the rain" : "");
      });
      var out = RA.svg("text", { x: W - 10, y: 6, "text-anchor": "end", class: fits ? "" : "t-risk" }, s);
      out.textContent = fits ? "the crop is in before the rain" : "the crop is still in the field when the rain comes";
    }
    draw();
  };

  function boot() {
    var data = {};
    try { data = JSON.parse(document.getElementById("ra-data").textContent); } catch (e) {}
    RA.data = data;
    rail(); clips();
    document.querySelectorAll(".ra .ra-scroll, .ra .ra-fc__plot").forEach(function (b) {
      if (b.scrollWidth > b.clientWidth + 2 && !b.hasAttribute("tabindex")) { b.tabIndex = 0; b.setAttribute("role", "region"); b.setAttribute("aria-label", "figure, scrolls sideways"); }
    });
    document.querySelectorAll(".ra [data-ra]").forEach(function (el) {
      var f = REG[el.dataset.ra];
      if (!f) return;
      try { f(el, data); el.classList.add("is-live"); } catch (e) { if (window.console) console.error("ra:" + el.dataset.ra, e); }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
