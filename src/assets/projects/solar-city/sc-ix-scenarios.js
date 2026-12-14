/* sc-ix-scenarios: the eight MVP01 demonstration cases (synthetic), one at a time.
   Mounts every [data-sc-ix="scenarios"] on the page. Data: the fragment's embedded
   <script type="application/json" class="sc-ix-data">, else fetched from data-src. Without JS, or if the
   data fails, the static drawing in .sc-ix-nojs stays. The picker is a radio group: Tab reaches it,
   arrow keys, Home and End move between cases. Drawings are redrawn at the figure's own width, so the
   type stays about 11-12 px on a phone and on a 1280 px page. No animation. Classic script, defer. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function T(x, y, s, c, z, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (a || "start") +
      '" style="font-family:var(--hand);font-size:' + (z || 12) + "px;fill:var(--" + (c || "ink") + ')">' + esc(s) + "</text>";
  }
  function L(x1, y1, x2, y2, c, w, d) {
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
      '" style="stroke:var(--' + (c || "ink") + ");stroke-width:" + (w || 1) + (d ? ";stroke-dasharray:" + d : "") + '"/>';
  }
  function C(x, y, r, f) {
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" style="fill:var(--' + (f || "paper") + ');stroke:var(--ink);stroke-width:1"/>';
  }
  function X(x, y) { return L(x - 3, y - 3, x + 3, y + 3, "mute", 1.2) + L(x - 3, y + 3, x + 3, y - 3, "mute", 1.2); }
  function svg(W, H, label, body) {
    return '<svg xmlns="' + NS + '" viewBox="0 0 ' + W + " " + H + '" class="figsvg" role="img" aria-label="' + esc(label) +
      '"><title>' + esc(label) + "</title>" + body + "</svg>";
  }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function hc(x) { return x.status === "determined" ? "; hosting capacity " + x.p10 + " / " + x.median + " / " + x.p90 + " kW (p10 / median / p90)" : ""; }

  /* the drawing: readings and HYB's modelled maximum on one voltage axis, then the share-feasible scale */
  function draw(c, d, W) {
    var n = W < 520, b = "", band = d.band, th = d.thresholds;
    var a0 = n ? 16 : 170, a1 = W - 18, V0 = 0.94, V1 = 1.10;
    var sx = function (v) { return a0 + (v - V0) / (V1 - V0) * (a1 - a0); };
    var r1 = n ? 50 : 42, r2 = n ? 86 : 72, ax = n ? 112 : 100;
    b += T(0, 14, "(voltage, pu of 240 V line-to-neutral)", "mute", 11);
    var m = c.measured, exB = m.excluded && m.excluded.m_dt, exE = m.excluded && m.excluded.m_end;
    if (n) {
      b += T(0, r1 - 12, (exB || exE) ? "readings, x: excluded (tap change after them)" : "readings (open: busbar, filled: end of line)", "mute", 10);
      b += T(0, r2 - 12, "HYB modelled maximum, plausible states", "mute", 10);
    }
    else {
      b += T(0, r1 + 4, "readings", "ink-2", 11) + T(0, r1 + 17, "open busbar · filled end", "mute", 10);
      b += T(0, r2 + 4, "HYB modelled max", "ink-2", 11) + T(0, r2 + 17, "over plausible states", "mute", 10);
    }
    // axis, band, upper limit
    b += L(a0, ax, a1, ax, "line") + L(sx(band.v_min_pu), ax, sx(band.v_max_pu), ax, "ink", 2.2);
    b += L(sx(band.v_max_pu), r1 - 8, sx(band.v_max_pu), ax + 6, "ink", 1, "3 3");
    [0.94, 1.0, 1.06, 1.10].forEach(function (v) { b += L(sx(v), ax + 2, sx(v), ax + 5, "mute") + T(sx(v), ax + 17, v.toFixed(2), "mute", 10, "middle"); });
    var bl = "band " + band.v_min_pu + " to " + band.v_max_pu + " pu (" + band.v_min_v + " to " + band.v_max_v + " V)";
    if (n) { b += T(0, ax + 33, bl, "mute", 10) + T(0, ax + 46, "dashed: upper limit", "mute", 10); }
    else b += T(a0, ax + 33, bl + " · dashed: upper limit", "mute", 10);
    // readings: busbar phases open, end of line filled; crossed out if the assessment excluded them
    m.v_bus.forEach(function (v) { b += exB ? X(sx(v), r1) : C(sx(v), r1, 3); });
    b += exE ? X(sx(m.v_end), r1) : C(sx(m.v_end), r1, 3, "ink");
    if (!n && (exB || exE)) b += T(a1, r1 - 9, "x: excluded, taken before a recorded tap change", "mute", 10, "end");
    var vm = c.hyb.vmax;
    if (vm) {
      b += L(sx(vm[0]), r2, sx(vm[1]), r2, "accent", 3.2) + L(sx(vm[0]), r2 - 5, sx(vm[0]), r2 + 5, "accent") + L(sx(vm[1]), r2 - 5, sx(vm[1]), r2 + 5, "accent");
      var lab = vm[0] + " to " + vm[1], right = sx(vm[1]) + 8 + lab.length * 6.6 < a1;
      b += T(right ? sx(vm[1]) + 8 : sx(vm[0]) - 8, r2 + 4, lab, "accent", 11, right ? "start" : "end");
    } else b += T(a0, r2 + 4, "not modelled: no valid busbar reading", "mute", 11);

    // share feasible: NOT VALIDATED abstention score on 0..1 with the a-priori thresholds
    var y = ax + (n ? 112 : 82), s0 = a0, s1 = a1, ss = function (v) { return s0 + v * (s1 - s0); };
    if (n) { b += T(0, y - 44, "(share feasible)", "mute", 11) + T(0, y - 30, "NOT VALIDATED abstention score, not a probability", "ink", 10); }
    else b += T(0, y - 22, "(share feasible: NOT VALIDATED abstention score, not a probability)", "mute", 11) + T(0, y + 4, "HYB", "ink-2", 11);
    b += L(s0, y, s1, y, "line");
    [th.infeasible_max, th.feasible_min].forEach(function (t) { b += L(ss(t), y - 6, ss(t), y + 6, "mute") + T(ss(t), y + 17, String(t), "mute", 10, "middle"); });
    b += T(s0, y + 31, "<- infeasible", "mute", 10) + T((s0 + s1) / 2, y + 31, "insufficient information", "mute", 10, "middle") + T(s1, y + 31, "feasible ->", "mute", 10, "end");
    b += T(s0, y + 45, "thresholds a priori, not validated", "mute", 10);
    if (c.hyb.share_withheld) b += T((s0 + s1) / 2, y - 7, "withheld: no valid busbar reading", "mute", 11, "middle");
    else {
      var v = c.hyb.share, lft = v > 0.75;
      b += L(ss(v), y - 9, ss(v), y + 9, "accent", 2.2) + T(ss(v) + (lft ? -6 : 6), y - 7, v + " (not validated)", "accent", 11, lft ? "end" : "start");
    }
    var label = "Case " + c.letter + ", synthetic demonstration: readings and HYB's modelled maximum voltage against the band; " +
      (c.hyb.share_withheld ? "share feasible withheld." : "share feasible " + c.hyb.share + ", a NOT VALIDATED abstention score.");
    return svg(W, y + 54, label, b);
  }

  function li(items) { return items.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join(""); }

  function render(root, d, i, W) {
    var c = d.cases[i], r = c.record, m = c.measured, out = root.querySelector(".sc-ix-body");
    var rec = [
      "DT " + r.dt_kva + " kVA (recorded)",
      r.customers + " customers, " + r.lines + " lines, " + r.line_m + " m of line",
      "existing PV on " + r.pv_customers + " customers; with the proposal " + r.cumulative_pv_kw + " kW, " + r.pv_per_kva + " kW per kVA",
      r.last_verified ? "last verified " + r.last_verified : "last verified: not stated",
      "proposed " + r.proposed_kw + " kW, " + (r.three_phase ? "three-phase" : "single-phase")
    ];
    var mea = [
      "busbar " + m.v_bus.join(" / ") + " pu",
      "end of line " + m.v_end + " pu",
      "DT active power " + m.p_kw + " kW",
      "taken " + m.taken.slice(0, 10) + ", simulated"
    ];
    if (m.tap_changes.length) mea.push("tap change recorded " + m.tap_changes[0].slice(0, 10) + ", after the readings");
    var fails = c.checks.filter(function (k) { return !k.passed; });
    var score = c.hyb.share_withheld ? "withheld (no valid busbar reading)" :
      c.hyb.share + ' <span class="sc-ix-nv">NOT VALIDATED</span> abstention score, not a probability';
    var why = fails.length ? "failed evidence check" + (fails.length > 1 ? "s" : "") + ": " + fails.map(function (k) { return k.check; }).join("; ") : "every evidence check passed";
    var words = c.hyb.reasons.length ? '<details><summary>(the report\'s own words)</summary>' + c.hyb.reasons.map(function (s) { return "<p>" + esc(s) + "</p>"; }).join("") + "</details>" : "";
    var scr = c.screening.result + " (" + c.screening.checks.map(function (k) { return k.check + ": " + k.text; }).join("; ") +
      "). A regulatory rule on recorded figures, a separate question from the model.";
    var res = "<dt>(record only)</dt><dd>" + esc(c.record_only.outcome + hc(c.record_only.hc)) + "</dd>" +
      "<dt>(HYB)</dt><dd>" + esc(c.hyb.outcome + hc(c.hyb.hc)) + "</dd>" +
      "<dt>(share feasible)</dt><dd>" + score + "</dd>" +
      '<dt>(decision)</dt><dd class="sc-ix-key">' + esc(c.hyb.outcome + " · further assessment required: " + c.further_assessment) + "</dd>" +
      "<dt>(why)</dt><dd>" + esc(why) + words + "</dd>" +
      "<dt>(screening)</dt><dd>" + esc(scr) + "</dd>";
    c.variants.forEach(function (v) {
      res += "<dt>(variant)</dt><dd>" + esc(v.label + ": " + v.outcome + (v.share == null ? ", share withheld" : ", share " + v.share + " (not validated)")) + "</dd>";
    });
    out.innerHTML =
      '<p class="sc-ix-title"><span class="sc-ix-key">(' + c.letter + ")</span> " + esc(c.title) + "</p>" +
      '<p class="sc-ix-note">' + esc(c.note) + "</p>" +
      '<div class="sc-ix-cols"><div><p class="sc-ix-h">(what the record says)</p><ul class="sc-ix-list">' + li(rec) +
      '</ul></div><div><p class="sc-ix-h">(what was measured)</p><ul class="sc-ix-list">' + li(mea) + "</ul></div></div>" +
      '<div class="sc-ix-svg">' + draw(c, d, W) + "</div>" +
      '<dl class="sc-ix-res">' + res + "</dl>";
  }

  function mount(root, d) {
    if (!d || !d.cases || !d.cases.length) return;
    var nojs = root.querySelector(".sc-ix-nojs");
    if (nojs) nojs.parentNode.removeChild(nojs);
    var tag = h("p", "sc-ix-tag", "(<b>" + esc(d.evidence) + "</b> · eight hand-picked development cases; they demonstrate the method and measure nothing about accuracy)");
    var pick = h("div", "sc-ix-pick");
    pick.setAttribute("role", "radiogroup");
    pick.setAttribute("aria-label", "Demonstration case");
    var body = h("div", "sc-ix-body"), live = h("p", "sc-ix-live");
    live.setAttribute("aria-live", "polite");
    root.appendChild(tag); root.appendChild(pick); root.appendChild(body); root.appendChild(live);

    var cur = 0, W = 0;
    var btns = d.cases.map(function (c, i) {
      var b = h("button", null, "(" + c.letter + ") " + esc(c.short));
      b.type = "button";
      b.setAttribute("role", "radio");
      b.addEventListener("click", function () { go(i, false); });
      pick.appendChild(b);
      return b;
    });
    function width() { return Math.max(300, Math.min(760, Math.round(body.clientWidth || root.clientWidth || 680))); }
    function go(i, focus) {
      cur = (i + btns.length) % btns.length;
      btns.forEach(function (b, k) { b.setAttribute("aria-checked", k === cur ? "true" : "false"); b.tabIndex = k === cur ? 0 : -1; });
      if (focus) btns[cur].focus();
      W = width();
      render(root, d, cur, W);
      var c = d.cases[cur];
      live.textContent = "Case " + c.letter + ", " + c.short + ". HYB: " + c.hyb.outcome + ".";
    }
    pick.addEventListener("keydown", function (e) {
      var k = e.key, i = cur;
      if (k === "ArrowRight" || k === "ArrowDown") i = cur + 1;
      else if (k === "ArrowLeft" || k === "ArrowUp") i = cur - 1;
      else if (k === "Home") i = 0;
      else if (k === "End") i = btns.length - 1;
      else return;
      e.preventDefault();
      go(i, true);
    });
    var t = null;
    window.addEventListener("resize", function () {
      if (t) return;
      t = window.requestAnimationFrame(function () { t = null; var w = width(); if (Math.abs(w - W) > 40) { W = w; render(root, d, cur, W); } });
    });
    go(0, false);
  }

  function init(root) {
    if (root.getAttribute("data-sc-ix-on")) return;
    root.setAttribute("data-sc-ix-on", "1");
    var js = root.querySelector(".sc-ix-data"), d = null;
    if (js) { try { d = JSON.parse(js.textContent); } catch (e) { d = null; } }
    if (d) return mount(root, d);
    var src = root.getAttribute("data-src");
    if (src && window.fetch) fetch(src).then(function (r) { return r.json(); }).then(function (x) { mount(root, x); }).catch(function () {});
  }
  function all() { Array.prototype.forEach.call(document.querySelectorAll('[data-sc-ix="scenarios"]'), init); }
  window.ScIxScenarios = { init: init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
})();
