/* /work/resilience-ai/ — the Bahraich chapter's figures that move: fig.15 water, fig.22 embankment, fig.27 network,
   fig.37 matrix. Registered here, mounted by ra.js (which loads after this file and defines window.RA). Every figure
   is drawn in the HTML by its partial in src/_includes/ra/; these only add interaction. */
(function () {
  "use strict";
  var REG = (window.RA_REG = window.RA_REG || {});
  function esc(s) { return window.RA && RA.esc ? RA.esc(s) : String(s == null ? "" : s); }
  function pressed(btns, b) { btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); }

  /* ---------- fig.15 what the water reaches: a box lights its lines and neighbours ---------- */
  REG.water = function (el, data) {
    var svg = el.querySelector(".rab-water"), info = el.querySelector("[data-info]");
    if (!svg || !info) return;
    var W = data.water || { nodes: [], links: [] }, name = {};
    W.nodes.forEach(function (n) { name[n.id] = n.t; });
    var nodes = [].slice.call(svg.querySelectorAll("[data-node]")), links = [].slice.call(svg.querySelectorAll(".rab-wl"));
    var idle = info.innerHTML, pinned = null;
    function src(a, b) { var s = ""; W.links.forEach(function (l) { if (l[0] === a && l[1] === b) s = l[2]; }); return s; }
    function on(id) {
      var near = {}; near[id] = 1;
      var ins = [], outs = [];
      links.forEach(function (l) {
        var f = l.dataset.f, t = l.dataset.t, hit = f === id || t === id;
        l.classList.toggle("on", hit);
        if (!hit) return;
        near[f] = near[t] = 1;
        if (t === id) ins.push(esc(name[f]) + " <span>" + esc(src(f, t)) + "</span>");
        else outs.push(esc(name[t]) + " <span>" + esc(src(f, t)) + "</span>");
      });
      nodes.forEach(function (n) { n.classList.toggle("on", !!near[n.dataset.node]); n.classList.toggle("is-me", n.dataset.node === id); });
      svg.classList.add("is-focus");
      info.innerHTML = "<b>" + esc(name[id]) + "</b>" +
        (ins.length ? " · <i>from</i> " + ins.join("; ") : "") +
        (outs.length ? " · <i>to</i> " + outs.join("; ") : "");
    }
    function off() {
      if (pinned) { on(pinned); return; }
      svg.classList.remove("is-focus");
      links.forEach(function (l) { l.classList.remove("on"); });
      nodes.forEach(function (n) { n.classList.remove("on", "is-me"); });
      info.innerHTML = idle;
    }
    nodes.forEach(function (n) {
      var id = n.dataset.node;
      n.addEventListener("mouseenter", function () { on(id); });
      n.addEventListener("mouseleave", off);
      n.addEventListener("focus", function () { on(id); });
      n.addEventListener("blur", function () { if (pinned === id) pinned = null; off(); });
      n.addEventListener("click", function (e) { e.stopPropagation(); pinned = pinned === id ? null : id; if (pinned) on(id); else off(); });
      n.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pinned = pinned === id ? null : id; if (pinned) on(id); else off(); }
        if (e.key === "Escape") { pinned = null; n.blur(); off(); }
      });
    });
    document.addEventListener("click", function (e) { if (pinned && !svg.contains(e.target)) { pinned = null; off(); } });
  };

  /* ---------- fig.22 the embankment: three states of one section, cross-faded ---------- */
  REG.embank = function (el) {
    var box = el.querySelector("[data-btns]"), now = el.querySelector("[data-now]");
    var groups = [].slice.call(el.querySelectorAll("[data-st]"));
    if (!box || !groups.length) return;
    var S = [["score", "what the score reads", "Terrain only: the low ground near water is read as high risk."],
             ["bank", "with the embankment", "The river is held at the bank; the field behind is protected while it holds."],
             ["fail", "if it is overtopped or fails", "The water reaches the field again: protection depends on the embankment's condition."]];
    box.innerHTML = S.map(function (s) {
      return '<button type="button" class="ra-btn" data-set="' + s[0] + '" aria-pressed="' + (s[0] === "bank") + '">' + s[1] + "</button>";
    }).join("");
    var btns = [].slice.call(box.querySelectorAll("button"));
    function set(st) {
      groups.forEach(function (g) {
        var on = g.dataset.st === st;
        g.classList.toggle("is-off", !on);
        if (on) g.removeAttribute("aria-hidden"); else g.setAttribute("aria-hidden", "true");
      });
      pressed(btns, box.querySelector('[data-set="' + st + '"]'));
      S.forEach(function (s) { if (s[0] === st && now) now.textContent = "(" + s[1] + ") " + s[2]; });
    }
    box.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) set(b.dataset.set); });
    set("bank");
    // phones: crop to the bank, the field and the village so the section reads without scrolling sideways
    var svg = el.querySelector("svg.rab-emb"), mq = window.matchMedia("(max-width: 640px)");
    function fit() { if (svg) svg.setAttribute("viewBox", mq.matches ? "110 98 890 252" : "0 0 1000 380"); }
    fit(); if (mq.addEventListener) mq.addEventListener("change", fit);
  };

  /* ---------- fig.27 the operating model: light one direction ---------- */
  REG.network = function (el) {
    var box = el.querySelector("[data-btns]"), svg = el.querySelector(".rab-net");
    if (!box || !svg) return;
    var S = [["both", "both"], ["down", "information down"], ["up", "observations up"]];
    box.innerHTML = S.map(function (s) {
      return '<button type="button" class="ra-btn" data-show="' + s[0] + '" aria-pressed="' + (s[0] === "both") + '">' + s[1] + "</button>";
    }).join("");
    var btns = [].slice.call(box.querySelectorAll("button"));
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      svg.setAttribute("data-show", b.dataset.show);
      pressed(btns, b);
    });
  };

  /* ---------- fig.37 research to product: a row or a use, and the evidence behind it ---------- */
  REG.matrix = function (el, data) {
    var P = data.product || {}, U = data.usecases || [], det = el.querySelector("[data-detail]");
    var table = el.querySelector(".rab-mx");
    if (!table || !det) return;
    var idle = det.innerHTML, cur = null;
    var btns = [].slice.call(table.querySelectorAll("button"));
    function use(n) { for (var i = 0; i < U.length; i++) if (U[i].n === n) return U[i]; return null; }
    function clear() {
      table.querySelectorAll(".on").forEach(function (x) { x.classList.remove("on"); });
      table.classList.remove("is-pick");
      btns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    }
    function pick(b) {
      var key = b.dataset.row ? "r" + b.dataset.row : "c" + b.dataset.col;
      clear();
      if (cur === key) { cur = null; det.innerHTML = idle; return; }
      cur = key; table.classList.add("is-pick"); b.setAttribute("aria-pressed", "true");
      if (b.dataset.row) {
        var p = b.dataset.row.split("-"), g = p[0], r = (P[g] || [])[+p[1]];
        if (!r) return;
        table.querySelector('tr[data-r="' + b.dataset.row + '"]').classList.add("on");
        det.innerHTML = '<p class="rab-mx__k">(' + g + ")</p><p class=\"rab-mx__t\">" + esc(r.t) + "</p>" +
          '<p class="rab-mx__why">' + esc(r.why) + "</p>" +
          '<p class="rab-mx__s"><i>serves</i> ' + r.uc.map(function (n) { var u = use(n); return n + ". " + esc(u ? u.t : ""); }).join(" · ") + "</p>" +
          '<p class="ra-src">' + esc(P.src || "") + "</p>";
      } else {
        var n = +b.dataset.col, u = use(n);
        if (!u) return;
        table.querySelectorAll('[data-c="' + n + '"]').forEach(function (c) { c.classList.add("on"); });
        b.parentNode.classList.add("on");
        det.innerHTML = '<p class="rab-mx__k">(use ' + n + " of 8)</p><p class=\"rab-mx__t\">" + esc(u.t) + "</p>" +
          '<p class="rab-mx__s"><i>for</i> ' + esc(u.who) + "</p>" +
          '<p class="rab-mx__why"><i>from the field</i> ' + esc(u.ev) + "</p>" +
          '<p class="ra-src">' + esc(u.src) + "</p>";
      }
    }
    btns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function () { pick(b); }); });
  };
})();
