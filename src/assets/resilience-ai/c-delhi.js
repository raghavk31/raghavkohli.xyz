/* /work/resilience-ai/ — chapter 02 Delhi: the figures that move. Loaded before ra.js, which mounts every
   [data-ra=name] with RA_REG[name](el, data); data = the page JSON (feedback, fbq, fbu, ...). Each figure keeps a
   readable static version in the HTML; this only adds interaction.

   Check of the text claims (fig.42, section 2.6), counted from bsesFeedback.json and fbq in resilienceAi.js:
     question →            1 data   2 causes   3 actions   4 invest   0 interface   total
     Sarita Vihar             2        2          6           5          2            17
     Nizamuddin              10        1          0           0          4            15
     New Friends Colony       2        2          0           0          3             7
     All                      0        3          0           0          1             4
     total                   14        8          6           5         10            43
   Nizamuddin mostly q1 (10 of 15); Sarita Vihar mostly q3 and q4 (11 of 17); New Friends Colony mostly the
   interface (3 of 7, the largest share). Status: 21 complete (all 21-Aug-26), 6 in progress, 7 discovery, 8 later,
   1 not applicable. Priority: 23 high, 12 medium, 8 low. */
(function () {
  "use strict";
  var REG = (window.RA_REG = window.RA_REG || {});
  function R() { return window.RA; }

  var QN = { 1: "is the data correct?", 2: "why is this asset at risk?", 3: "what should we do?", 4: "where should we invest?", 0: "the interface" };
  var QORDER = [1, 2, 3, 4, 0];
  var TEAMS = ["Sarita Vihar", "Nizamuddin", "New Friends Colony", "All"];
  var ST = ["Complete", "In progress", "Discovery", "Later", "Not Applicable"];
  function stKey(s) { return String(s).toLowerCase().replace(/\s+/g, "-"); }
  function qOf(data) {
    var m = {};
    QORDER.forEach(function (q) { (data.fbq[q] || []).forEach(function (n) { m[n] = q; }); });
    return m;
  }
  function mark(status) { return '<span class="rd-sq rd-sq--' + stKey(status) + '" aria-hidden="true"></span>'; }

  /* ---------- fig.38 the two geographies: show one plane at a time ---------- */
  REG.geo = function (el) {
    var box = el.querySelector("[data-geo]"); if (!box) return;
    var planes = box.querySelectorAll("[data-plane]");
    var opts = [["city", "(the city)"], ["ops", "(the operating map)"], ["net", "(the network)"], ["all", "(all)"]];
    var ctl = R().h("div", { class: "ra-btns rd-geo__ctl", role: "group", "aria-label": "show a plane" },
      opts.map(function (o) { return '<button class="ra-btn" data-show="' + o[0] + '" aria-pressed="' + (o[0] === "all") + '">' + o[1] + "</button>"; }).join(""));
    box.insertBefore(ctl, box.firstChild);
    ctl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-show]"); if (!b) return;
      var k = b.dataset.show;
      ctl.querySelectorAll("[data-show]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      planes.forEach(function (p) {
        var on = k === "all" || p.dataset.plane === k || (p.dataset.plane === "drops" && k === "net");
        p.classList.toggle("is-dim", !on);
      });
    });
  };

  /* ---------- fig.39 240 or 360 ---------- */
  REG.count = function (el, data) {
    var row = el.querySelector("[data-row]"); if (!row || !data.feedback) return;
    row.innerHTML = "";
    var S = R().svg;
    function panel(lbl, num, aria) {
      var p = R().h("div", { class: "rd-cnt__p" }, '<p class="rd-k">' + lbl + '</p><p class="rd-cnt__n">' + num + "</p>");
      var s = S("svg", { viewBox: "0 0 240 150", class: "ra-svg rd-cnt__svg", role: "img", "aria-label": aria });
      p.appendChild(s); row.appendChild(p); return s;
    }
    // the map: 240 dots, scattered (seeded, so it draws the same every time)
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var s1 = panel("(the map)", "240", "240 substations as dots scattered over a map");
    for (var i = 0; i < 240; i++) {
      var x = 6 + rnd() * 228, y = 6 + rnd() * 138;
      // a loose field: thin out towards the corners
      if (Math.abs(x - 120) / 120 + Math.abs(y - 75) / 75 > 1.55) { x = 120 + (x - 120) * .6; y = 75 + (y - 75) * .6; }
      S("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 1.7, class: "f-ink" }, s1);
    }
    // the table: 360 rows in a tight grid (24 columns x 15 rows)
    var s2 = panel("(the table)", "360", "360 substations as rows of a table");
    for (var r = 0; r < 15; r++) for (var c = 0; c < 24; c++)
      S("rect", { x: 6 + c * 9.5, y: 6 + r * 9.2, width: 7.5, height: 6.4, class: "f-ink" }, s2);
    // the network: not counted
    var s3 = panel("(the network)", "?", "The network itself: not counted in the record");
    S("rect", { x: 4, y: 4, width: 232, height: 142, class: "rd-cnt__none" }, s3);
    var t = S("text", { x: 120, y: 79, "text-anchor": "middle", class: "t-mute" }, s3); t.textContent = "not counted in the record";
    row.classList.add("rd-cnt__row");

    // the other requests about the picture matching the ground (question 1)
    var by = {}; data.feedback.forEach(function (f) { by[f.n] = f; });
    var list = (data.fbq[1] || []).map(function (n) { return by[n]; }).filter(Boolean);
    var ul = R().h("ol", { class: "rd-cnt__list", "aria-label": "requests about whether the data is correct" },
      list.map(function (f) {
        return '<li class="' + (f.n === 31 ? "is-here" : "") + '">' + mark(f.status) +
          '<span class="rd-cnt__no">#' + f.n + '</span><span class="rd-cnt__tm">' + R().esc(f.team) + "</span>" +
          '<span class="rd-cnt__ask">' + R().esc(f.ask) + "</span>" +
          '<span class="rd-cnt__st">' + R().esc(f.status.toLowerCase()) + (f.done ? " " + R().esc(f.done) : "") + "</span></li>";
      }).join(""));
    row.parentNode.insertBefore(ul, row.nextSibling);
  };

  /* ---------- fig.42 the 43: team x question, coloured by status ---------- */
  REG.feedback = function (el, data) {
    var ctl = el.querySelector("[data-ctl]"), grid = el.querySelector("[data-grid]"), det = el.querySelector("[data-detail]");
    if (!grid || !data.feedback) return;
    var esc = R().esc, Q = qOf(data), U = {};
    (data.fbu || []).forEach(function (n) { U[n] = true; });
    var items = data.feedback.slice().sort(function (a, b) { return a.n - b.n; });
    var by = {}; items.forEach(function (f) { by[f.n] = f; });
    var f = { pri: "all", st: "all", u: false };

    // controls
    function grp(label, key, opts) {
      return '<div class="ra-btns" role="group" aria-label="' + label + '"><span class="rd-fb__k">(' + label + ")</span>" +
        opts.map(function (o) { return '<button class="ra-btn" data-' + key + '="' + o[0] + '" aria-pressed="' + (o[0] === "all") + '">' + o[1] + "</button>"; }).join("") + "</div>";
    }
    ctl.innerHTML = grp("priority", "pri", [["all", "all"], ["High", "high"], ["Medium", "medium"], ["Low", "low"]]) +
      grp("status", "st", [["all", "all"]].concat(ST.map(function (s) { return [s, s.toLowerCase()]; }))) +
      '<div class="ra-btns"><button class="ra-btn" data-u aria-pressed="false">only items that need the utility\'s data</button></div>';
    ctl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-pri")) { f.pri = b.dataset.pri; ctl.querySelectorAll("[data-pri]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }
      else if (b.hasAttribute("data-st")) { f.st = b.dataset.st; ctl.querySelectorAll("[data-st]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }
      else if (b.hasAttribute("data-u")) { f.u = !f.u; b.setAttribute("aria-pressed", f.u); }
      apply();
    });

    // the matrix
    var html = '<div class="rd-fb__m" role="group" aria-label="requests by question and team">' +
      '<div class="rd-fb__hd rd-fb__corner" aria-hidden="true">(question) / (team)</div>' +
      TEAMS.map(function (t) { return '<div class="rd-fb__hd">' + esc(t) + "</div>"; }).join("") +
      '<div class="rd-fb__hd rd-fb__tot">(total)</div>';
    QORDER.forEach(function (q) {
      html += '<div class="rd-fb__rh"><span class="rd-fb__qn">' + (q || "·") + "</span>" + esc(QN[q]) + "</div>";
      TEAMS.forEach(function (t) {
        var cell = items.filter(function (x) { return Q[x.n] === q && x.team === t; });
        html += '<div class="rd-fb__cell" data-q="' + q + '" data-team="' + esc(t) + '"><span class="rd-fb__ct">' + esc(t) + "</span>" +
          cell.map(function (x) {
            return '<button class="rd-sq rd-sq--' + stKey(x.status) + (U[x.n] ? " is-u" : "") + '" data-n="' + x.n + '" tabindex="-1" title="#' + x.n + " · " + esc(x.ask) +
              '" aria-label="#' + x.n + ", " + esc(x.team) + ", " + esc(x.status) + (U[x.n] ? ", needs the utility's data" : "") + '">' + x.n + "</button>";
          }).join("") + "</div>";
      });
      html += '<div class="rd-fb__sum" data-rq="' + q + '"></div>';
    });
    html += '<div class="rd-fb__rh rd-fb__tot">(total)</div>' +
      TEAMS.map(function (t) { return '<div class="rd-fb__sum" data-ct="' + esc(t) + '"></div>'; }).join("") +
      '<div class="rd-fb__sum" data-all></div></div>';
    html += '<p class="rd-fb__key" aria-label="key">' +
      ST.map(function (s) { return "<span>" + mark(s) + s.toLowerCase() + "</span>"; }).join("") +
      '<span><span class="rd-sq rd-sq--discovery is-u" aria-hidden="true"></span>(needs the utility\'s data)</span></p>';
    grid.innerHTML = html;
    var btns = [].slice.call(grid.querySelectorAll("[data-n]"));

    var cur = 31;   // the square that holds the tab stop
    function ok(x) {
      return (f.pri === "all" || x.pri === f.pri) && (f.st === "all" || x.status === f.st) && (!f.u || U[x.n]);
    }
    function apply() {
      var filtered = f.pri !== "all" || f.st !== "all" || f.u;
      btns.forEach(function (b) {
        var off = !ok(by[b.dataset.n]);
        b.classList.toggle("is-off", off);
        if (off) { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); } else b.removeAttribute("aria-hidden");
      });
      // the one tab stop must sit on a square the filters leave in
      var vis = btns.filter(function (b) { return !b.classList.contains("is-off"); });
      if (vis.length && vis.indexOf(grid.querySelector('[data-n="' + cur + '"]')) < 0) cur = +vis[0].dataset.n;
      btns.forEach(function (b) { b.tabIndex = +b.dataset.n === cur && !b.classList.contains("is-off") ? 0 : -1; });
      function put(node, list) {
        var m = list.filter(ok).length;
        node.innerHTML = filtered ? m + '<span class="rd-fb__of">/' + list.length + "</span>" : String(list.length);
      }
      QORDER.forEach(function (q) { put(grid.querySelector('[data-rq="' + q + '"]'), items.filter(function (x) { return Q[x.n] === q; })); });
      TEAMS.forEach(function (t) { put(grid.querySelector('[data-ct="' + t + '"]'), items.filter(function (x) { return x.team === t; })); });
      put(grid.querySelector("[data-all]"), items);
    }

    function show(n) {
      var x = by[n]; if (!x) return;
      btns.forEach(function (b) { var on = +b.dataset.n === n; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      var head = ["#" + x.n, x.team, x.type, x.module + (x.sub ? " · " + x.sub : ""), (x.pri || "").toLowerCase() + " priority",
        x.status.toLowerCase() + (x.done ? " (" + x.done + ")" : "")];
      det.innerHTML = '<p class="rd-fb__dh">' + mark(x.status) + esc(head.join(" · ")) + (x.internal ? " · internal" : "") + "</p>" +
        '<p class="rd-fb__ask">' + esc(x.ask) + "</p>" +
        '<dl class="rd-fb__dl">' +
        (x.issue ? "<div><dt>(current issue)</dt><dd>" + esc(x.issue) + "</dd></div>" : "") +
        (x.change ? "<div><dt>(expected change)</dt><dd>" + esc(x.change) + "</dd></div>" : "") +
        (x.note ? "<div><dt>(comment)</dt><dd>" + esc(x.note) + "</dd></div>" : "") +
        "<div><dt>(my reading)</dt><dd>question: " + esc(QN[Q[x.n]]) + " · needs the utility's data: " + (U[x.n] ? "yes" : "no") + "</dd></div>" +
        "</dl>";
    }

    // keyboard: one tab stop; arrows move within the matrix (left/right along a row, up/down between questions)
    function cellsOf(q) { return TEAMS.map(function (t) { return [].slice.call(grid.querySelectorAll('.rd-fb__cell[data-q="' + q + '"][data-team="' + t + '"] [data-n]:not(.is-off)')); }); }
    function rowFlat(q) { return [].concat.apply([], cellsOf(q)); }
    function focusN(n) {
      btns.forEach(function (b) { b.tabIndex = +b.dataset.n === n ? 0 : -1; });
      var b = grid.querySelector('[data-n="' + n + '"]'); if (b) b.focus();
      cur = n; show(n);
    }
    grid.addEventListener("click", function (e) { var b = e.target.closest("[data-n]"); if (b) focusN(+b.dataset.n); });
    grid.addEventListener("keydown", function (e) {
      var b = e.target.closest("[data-n]"); if (!b) return;
      var n = +b.dataset.n, q = Q[n], qi = QORDER.indexOf(q), row = rowFlat(q), i = row.indexOf(b), to = null;
      if (e.key === "ArrowRight") to = row[i + 1] || null;
      else if (e.key === "ArrowLeft") to = row[i - 1] || null;
      else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        var d = e.key === "ArrowDown" ? 1 : -1;
        var ti = TEAMS.indexOf(by[n].team), pos = cellsOf(q)[ti].indexOf(b);
        for (var k = qi + d; k >= 0 && k < QORDER.length && !to; k += d) {
          var cs = cellsOf(QORDER[k]), c = cs[ti];
          if (c.length) to = c[Math.min(pos, c.length - 1)];
          else { var fl = rowFlat(QORDER[k]); if (fl.length) to = fl[0]; }
        }
      } else if (e.key === "Home" || e.key === "End") {
        var vs = btns.filter(function (x) { return !x.classList.contains("is-off"); });
        to = e.key === "Home" ? vs[0] : vs[vs.length - 1];
      }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(n); return; }
      if (to) { e.preventDefault(); focusN(+to.dataset.n); }
    });
    btns.forEach(function (b) { b.addEventListener("focus", function () { show(+b.dataset.n); }); });

    apply();
    show(cur);
  };
})();
