/* Accounting for Loss and Damage (/work/loss-and-damage/): the five things on the page that move.
   1 the four dates of the growth maps · 2 the flood responsibility drawing · 3 the layers of the exploded drawing
   4 the zoom, one dialog for every drawing · 5 the report, loaded only when asked for.
   No dependencies. Each part works on its own and leaves the page readable if it does not run. */
(function () {
  "use strict";
  var root = document.querySelector("[data-ld]");
  if (!root) return;
  var $ = function (s, el) { return (el || root).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };

  /* ---- 1. the four dates: the same panel of each city's sheet, swapped; nothing is drawn between them */
  (function () {
    var fig = $("[data-years]");
    if (!fig) return;
    var years = ["1990", "2000", "2010", "2020"], btns = $$("[data-year]", fig), imgs = $$("img[data-city]", fig), outs = $$("[data-year-out]", fig);
    var base = imgs[0].getAttribute("src").replace(/ahd-\d{4}\.jpg$/, ""), warmed = false;
    function warm() {
      if (warmed) return; warmed = true;
      years.forEach(function (y) { ["ahd", "srt"].forEach(function (c) { new Image().src = base + c + "-" + y + ".jpg"; }); });
    }
    function show(y) {
      warm();
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.year === y)); });
      imgs.forEach(function (im) {
        im.src = base + im.dataset.city + "-" + y + ".jpg";
        im.alt = (im.dataset.city === "ahd" ? "Ahmedabad" : "Surat") + "'s built-up area in " + y;
      });
      outs.forEach(function (o) { o.textContent = y; });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () { show(b.dataset.year); });
      b.addEventListener("keydown", function (e) {
        var i = years.indexOf(b.dataset.year), d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = Math.max(0, Math.min(years.length - 1, i + d));
        show(years[n]); btns[n].focus();
      });
    });
    fig.addEventListener("pointerenter", warm, { once: true });
  })();

  /* ---- 2. the flood drawing: follow one task to its departments, or one department back to its tasks */
  (function () {
    var fig = $("[data-flood]");
    if (!fig) return;
    var nodes = $$(".node", fig), lines = $$(".lines path", fig), out = $("[data-flood-out]", fig), pinned = null;
    function name(n) { return n.querySelector("text").textContent; }
    function paint(n) {
      fig.classList.toggle("is-on", !!n);
      nodes.forEach(function (x) { x.classList.remove("on"); });
      lines.forEach(function (l) { l.classList.remove("on"); });
      if (!n) { out.textContent = "Select a task or a department."; return; }
      var isTask = n.hasAttribute("data-task"), id = isTask ? n.dataset.task : n.dataset.dept, others = [];
      n.classList.add("on");
      lines.forEach(function (l) {
        if ((isTask ? l.dataset.t : l.dataset.d) !== id) return;
        l.classList.add("on");
        var o = fig.querySelector(isTask ? '[data-dept="' + l.dataset.d + '"]' : '[data-task="' + l.dataset.t + '"]');
        o.classList.add("on"); others.push(name(o));
      });
      out.innerHTML = "<b></b> ";
      out.firstChild.textContent = name(n);
      out.appendChild(document.createTextNode((isTask ? "is shared by " : "has a part in ") + others.join(", ") + "."));
    }
    function pin(n) {
      pinned = pinned === n ? null : n;
      nodes.forEach(function (x) { x.setAttribute("aria-pressed", String(x === pinned)); });
      paint(pinned);
    }
    nodes.forEach(function (n) {
      n.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") paint(n); });
      n.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") paint(pinned); });
      n.addEventListener("focus", function () { paint(n); });
      n.addEventListener("blur", function () { paint(pinned); });
      n.addEventListener("click", function () { pin(n); });
      n.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pin(n); }
        if (e.key === "Escape") { pinned = null; pin(null); }
      });
    });
  })();

  /* ---- 3. the exploded drawing: a veil over the sheet with windows cut for one layer, or one half */
  (function () {
    var fig = $("[data-axo]");
    if (!fig) return;
    var layers = JSON.parse($("[data-axo-data]", fig).textContent), holes = $("[data-axo-holes]", fig), note = $("[data-axo-note]", fig);
    var btns = $$("button[data-layer],button[data-side]", fig), idle = note.textContent, on = null;
    var NS = "http://www.w3.org/2000/svg";
    var SIDES = {
      made: { at: [[0, 0, 1, 0.5]], note: "Above the dotted line: what is built. Building use, land use and mobility." },
      natural: { at: [[0, 0.5, 1, 1]], note: "Below the dotted line: what the city stands on. Topography, biodiversity and water." }
    };
    function set(btn) {
      on = on === btn ? null : btn;
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === on)); });
      while (holes.firstChild) holes.removeChild(holes.firstChild);
      fig.classList.toggle("is-on", !!on);
      if (!on) { note.textContent = idle; return; }
      var l = on.dataset.side ? SIDES[on.dataset.side] : layers.filter(function (x) { return x.id === on.dataset.layer; })[0];
      l.at.forEach(function (r) {
        var el = document.createElementNS(NS, "rect");
        el.setAttribute("x", r[0] * 1000); el.setAttribute("y", r[1] * 1000);
        el.setAttribute("width", (r[2] - r[0]) * 1000); el.setAttribute("height", (r[3] - r[1]) * 1000);
        holes.appendChild(el);
      });
      note.textContent = l.note;
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () { set(b); });
      b.addEventListener("keydown", function (e) { if (e.key === "Escape" && on) set(on); });
    });
  })();

  /* ---- 4. the zoom: drag to move, wheel or pinch to scale, + - 0 and the arrows on the keyboard, Esc to close */
  (function () {
    var dlg = document.querySelector("[data-ldz]");
    if (!dlg || !dlg.showModal) return;
    var view = dlg.querySelector("[data-ldz-view]"), img = dlg.querySelector("[data-ldz-img]");
    var W = 1, H = 1, s = 1, x = 0, y = 0, min = 1, opener = null, pts = {}, last = null;
    function draw() { img.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")"; }
    function clamp() {
      var vw = view.clientWidth, vh = view.clientHeight, w = W * s, h = H * s;
      x = w <= vw ? (vw - w) / 2 : Math.min(0, Math.max(vw - w, x));
      y = h <= vh ? (vh - h) / 2 : Math.min(0, Math.max(vh - h, y));
    }
    function fit() { min = Math.min(view.clientWidth / W, view.clientHeight / H); s = min; clamp(); draw(); }
    function zoom(f, cx, cy) {
      if (cx == null) { cx = view.clientWidth / 2; cy = view.clientHeight / 2; }
      var n = Math.max(min, Math.min(2, s * f));    // up to twice the file's own pixels
      x = cx - (cx - x) * (n / s); y = cy - (cy - y) * (n / s); s = n; clamp(); draw();
    }
    function open(src) {
      opener = document.activeElement;
      W = +src.dataset.zw; H = +src.dataset.zh;
      img.style.width = W + "px"; img.style.height = H + "px";
      var low = src.currentSrc || src.src;                                         // the page copy shows until the full file arrives
      img.style.backgroundImage = low ? "url('" + low + "')" : "none";
      img.alt = src.alt || src.dataset.alt || ""; img.src = src.dataset.zoom;
      dlg.showModal(); fit(); view.focus();
    }
    $$("[data-zoomable]").forEach(function (box) {
      var src = box.querySelector("[data-zoom]");
      if (!src) return;
      src.addEventListener("click", function () { open(src); });
      var fig = box.closest("figure") || box;
      $$("[data-zoom-for]", fig).forEach(function (b) { b.addEventListener("click", function () { open(src); }); });
    });
    dlg.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ldz-do]");
      if (!b) return;
      var d = b.dataset.ldzDo;
      if (d === "in") zoom(1.5); else if (d === "out") zoom(1 / 1.5); else if (d === "fit") fit(); else dlg.close();
    });
    dlg.addEventListener("close", function () { img.removeAttribute("src"); if (opener && opener.focus) opener.focus(); });
    view.addEventListener("wheel", function (e) {
      e.preventDefault();
      var r = siteRect(view);
      zoom(Math.exp(-e.deltaY * 0.0018), (e.clientX / siteZoom()) - r.left, (e.clientY / siteZoom()) - r.top);
    }, { passive: false });
    view.addEventListener("keydown", function (e) {
      var k = e.key, step = 80;
      if (k === "+" || k === "=") zoom(1.5); else if (k === "-") zoom(1 / 1.5); else if (k === "0") fit();
      else if (k === "ArrowLeft") { x += step; clamp(); draw(); } else if (k === "ArrowRight") { x -= step; clamp(); draw(); }
      else if (k === "ArrowUp") { y += step; clamp(); draw(); } else if (k === "ArrowDown") { y -= step; clamp(); draw(); }
      else return;
      e.preventDefault();
    });
    view.addEventListener("pointerdown", function (e) {
      view.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: (e.clientX / siteZoom()), y: (e.clientY / siteZoom()) }; last = null; view.classList.add("is-drag");
    });
    view.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId]) return;
      var p = pts[e.pointerId], ids = Object.keys(pts);
      if (ids.length === 1) { x += (e.clientX / siteZoom()) - p.x; y += (e.clientY / siteZoom()) - p.y; clamp(); draw(); }
      pts[e.pointerId] = { x: (e.clientX / siteZoom()), y: (e.clientY / siteZoom()) };
      if (ids.length === 2) {
        var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), r = siteRect(view);
        if (last) zoom(d / last, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        last = d;
      }
    });
    function up(e) { delete pts[e.pointerId]; last = null; if (!Object.keys(pts).length) view.classList.remove("is-drag"); }
    view.addEventListener("pointerup", up); view.addEventListener("pointercancel", up);
    view.addEventListener("dblclick", function (e) { var r = siteRect(view); zoom(s < min * 1.9 ? 2.2 : min / s, (e.clientX / siteZoom()) - r.left, (e.clientY / siteZoom()) - r.top); });
    window.addEventListener("resize", function () { if (dlg.open) { min = Math.min(view.clientWidth / W, view.clientHeight / H); if (s < min) s = min; clamp(); draw(); } });
  })();

  /* ---- 5. the report: the file is asked for only when someone chooses to read it here */
  (function () {
    var btn = $("[data-pdf]"), box = document.getElementById("ld-reader");
    if (!btn || !box) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      if (!open && !box.firstChild) {
        var f = document.createElement("iframe");
        f.src = btn.dataset.pdf + "#view=FitH"; f.title = "Assessing and Managing Loss and Damage, Part I-A: the full report";
        box.appendChild(f);
        var p = document.createElement("p");
        p.textContent = "If the report does not show here, your browser does not display PDFs in the page: use the download link above.";
        box.appendChild(p);
      }
      box.hidden = open;
      btn.setAttribute("aria-expanded", String(!open));
      btn.textContent = open ? "(read it here)" : "(close the reader)";
      if (!open) box.scrollIntoView({ block: "nearest" });
    });
  })();
})();
