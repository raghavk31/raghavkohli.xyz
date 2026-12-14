/* sc-ix-walkthrough: the MVP01 walkthrough of the synthetic case h_record_contradicted in four states,
   record -> readings arrive -> contradiction detected -> refer to verification.
   Mounts every [data-sc-ix="walkthrough"]. Data: the fragment's embedded JSON, else data-src. Without JS
   the static four-panel drawing stays. Step with the buttons, or with the left / right arrow keys (Home,
   End) anywhere inside the figure. Drawn at the figure's own width; no animation. Classic script, defer. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var NAMES = ["the record", "readings arrive", "contradiction detected", "refer to verification"];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function T(x, y, s, c, z, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + (a || "start") +
      '" style="font-family:var(--hand);font-size:' + (z || 12) + "px;fill:var(--" + (c || "ink") + ')">' + esc(s) + "</text>";
  }
  function L(x1, y1, x2, y2, c, w, d) {
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
      '" style="stroke:var(--' + (c || "ink") + ");stroke-width:" + (w || 1) + (d ? ";stroke-dasharray:" + d : "") + '"/>';
  }
  function C(x, y, r, f, c) {
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" style="fill:var(--' + (f || "paper") + ");stroke:var(--" + (c || "ink") + ');stroke-width:1"/>';
  }
  function X(x, y, c) { return L(x - 3.5, y - 3.5, x + 3.5, y + 3.5, c || "accent", 1.3) + L(x - 3.5, y + 3.5, x + 3.5, y - 3.5, c || "accent", 1.3); }
  function D(x, y) { return '<path d="M' + x + " " + (y - 5) + " l5 5 l-5 5 l-5 -5 z" + '" style="fill:var(--paper);stroke:var(--accent);stroke-width:1.2"/>'; }
  function svg(W, H, label, body) {
    return '<svg xmlns="' + NS + '" viewBox="0 0 ' + W + " " + H + '" class="figsvg" role="img" aria-label="' + esc(label) +
      '"><title>' + esc(label) + "</title>" + body + "</svg>";
  }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* a schematic feeder: transformer, one line, customer ticks, the proposed installation filled.
     Not the network: the same small drawing stands for the record in every state. */
  function feeder(W, y, sensors) {
    var x0 = 34, x1 = W - 24, n = 12, px = 0, b = C(16, y, 8) + C(26, y, 8) + L(x0, y, x1, y);
    for (var i = 0; i < n; i++) {
      var x = x0 + 18 + i * (x1 - x0 - 30) / (n - 1);
      b += L(x, y, x, y + 12, "ink", 0.8);
      if (i === n - 3) px = x;
    }
    b += '<rect x="' + (px - 5).toFixed(1) + '" y="' + (y + 12) + '" width="10" height="10" style="fill:var(--accent);stroke:none"/>';
    if (sensors) b += D(21, y - 18) + D(px, y - 14);
    return { svg: b, px: px };
  }

  function state(k, d, W) {
    var n = W < 520, b = "", H, r = d.record, c = d.contradiction, o = d.outcome, f;
    if (k === 0) {
      f = feeder(W, 46, false);
      b += f.svg + T(4, 80, "DT " + r.dt_kva + " kVA (recorded)", "ink-2", 11) + T(f.px, 92, "proposed " + r.proposed_kw + " kW", "accent", 11, n ? "end" : "middle");
      b += T(n ? 0 : 34, 22, r.customers + " customers · " + r.lines + " lines, " + r.line_m + " m", "ink", 11);
      var pv = "PV " + r.pv_kw + " kW on " + r.pv_customers + " customers", lv = "last verified: " + r.last_verified;
      b += n ? T(0, 118, pv, "ink-2", 11) + T(0, 133, lv, "accent", 11) : T(4, 118, pv + " · ", "ink-2", 11) + T(4 + (pv.length + 3) * 6.6, 118, lv, "accent", 11);
      b += T(W - 2, n ? 152 : 140, "(schematic, not the network)", "mute", 10, "end");
      H = n ? 160 : 148;
    } else if (k === 1) {
      f = feeder(W, 40, true);
      b += f.svg + T(36, 18, "logger at the DT", "accent", 10) + T(f.px - 10, 20, n ? "end voltage" : "end-voltage reading", "accent", 10, "end");
      var lo = 0.97, hi = 1.03, p0 = 44, p1 = W - 10, y0 = 84, y1 = 214, lim = d.band.v_max_pu;
      var sy = function (v) { return y1 - (v - lo) / (hi - lo) * (y1 - y0); };
      var ts = [];
      d.readings.forEach(function (s) { if (ts.indexOf(s.t) < 0) ts.push(s.t); });
      ts.sort();
      var sx = function (t) { return p0 + ts.indexOf(t) / (ts.length - 1) * (p1 - p0); };
      b += L(p0, y1, p1, y1, "line") + L(p0, y0, p0, y1, "line") + L(p0, sy(lim), p1, sy(lim), "ink", 1, "3 3");
      b += T(p1, sy(lim) - 5, "upper limit " + lim + " pu (" + d.band.v_max_v + " V)", "mute", 10, "end");
      [0.98, 1.0, 1.02].forEach(function (v) { b += L(p0 - 3, sy(v), p0, sy(v), "mute") + T(p0 - 5, sy(v) + 3, v.toFixed(2), "mute", 10, "end"); });
      b += T(p0, y1 + 14, ts[0], "mute", 10) + T(p1, y1 + 14, ts[ts.length - 1] + " UTC, " + d.sensing.date, "mute", 10, "end");
      d.readings.forEach(function (s) {
        s.v.forEach(function (v) { b += s.excluded ? X(sx(s.t), sy(v)) : C(sx(s.t), sy(v), 2.4, s.kind === "end" ? "ink" : "paper"); });
      });
      b += T(4, y1 + 32, "open: busbar, three phases · filled: end of line", "mute", 10);
      b += T(4, y1 + 46, "x: excluded · band continues down to " + d.band.v_min_pu + " pu", "mute", 10);
      H = y1 + 54;
    } else if (k === 2) {
      var a0 = n ? 8 : 190, a1 = W - 14, zx = function (z) { return a0 + z / 10 * (a1 - a0); };
      var ra = n ? 40 : 30, rb = n ? 84 : 62;
      b += T(0, 12, "(readings against the network, RMS z; limit " + c.limit + ")", "mute", 11);
      if (n) b += T(0, ra - 12, "the record as written", "ink-2", 10) + T(0, rb - 12, "after HYB's corrections", "ink-2", 10);
      else b += T(0, ra + 4, "the record as written", "ink-2", 11) + T(0, rb + 4, "after HYB's corrections", "ink-2", 11);
      b += L(a0, ra, a1, ra, "line") + L(a0, rb, a1, rb, "line") + L(zx(c.limit), ra - 10, zx(c.limit), rb + 10, "ink", 1, "3 3");
      [0, 3, 5, 10].forEach(function (z) { b += T(zx(z), rb + 22, String(z), "mute", 10, "middle"); });
      b += L(zx(c.rms_z_record), ra - 8, zx(c.rms_z_record), ra + 8, "accent", 2.4) + T(zx(c.rms_z_record) - 6, ra - 6, String(c.rms_z_record), "accent", 11, "end");
      b += L(zx(c.rms_z_best), rb - 8, zx(c.rms_z_best), rb + 8, "ink", 2) + T(zx(c.rms_z_best) + 6, rb - 6, String(c.rms_z_best), "ink", 11);
      // the eight evidence checks: a tick for a pass, a cross for a fail
      var y = rb + 52, fails = [];
      b += T(0, y - 14, "(evidence checks, in the report's order)", "mute", 11);
      c.checks.forEach(function (ch, i) {
        var x = 8 + i * 22;
        if (ch.passed) b += L(x - 4, y, x - 1, y + 4, "ink", 1.2) + L(x - 1, y + 4, x + 5, y - 4, "ink", 1.2);
        else { b += X(x, y); fails.push(ch.check); }
      });
      b += T(8 + 8 * 22, y + 4, (c.checks.length - fails.length) + " pass, " + fails.length + " fail", "ink-2", 11);
      fails.forEach(function (s, i) { b += T(8, y + 24 + i * 15, "x " + s, "accent", 11); });
      // HYB's score, shown and set aside
      var s0 = 8, s1 = W - 14, sy2 = y + 24 + fails.length * 15 + (n ? 44 : 34), ss = function (v) { return s0 + v * (s1 - s0); }, hy = d.hyb;
      b += n ? T(0, sy2 - 34, "(HYB share feasible)", "mute", 11) + T(0, sy2 - 20, "NOT VALIDATED abstention score, not a probability", "ink", 10)
             : T(0, sy2 - 22, "(HYB share feasible: NOT VALIDATED abstention score, not a probability)", "mute", 11);
      b += L(s0, sy2, s1, sy2, "line");
      hy.thresholds.forEach(function (t) { b += L(ss(t), sy2 - 6, ss(t), sy2 + 6, "mute") + T(ss(t), sy2 + 17, String(t), "mute", 10, "middle"); });
      b += L(ss(hy.share), sy2 - 9, ss(hy.share), sy2 + 9, "accent", 2.2) + T(ss(hy.share) + 6, sy2 - 7, hy.share + " (not validated)", "accent", 11);
      b += T(s0, sy2 + 33, n ? "set aside: a failed check blocks any verdict" : "set aside: a failed evidence check blocks any electrical verdict", "mute", 10);
      H = sy2 + 42;
    } else {
      b += T(0, 16, o.outcome, "accent", 13) + T(0, 33, "further assessment required: " + (o.further_assessment ? "yes" : "no"), "ink-2", 11);
      var v0 = 0.94, v1 = 1.10, b0 = 16, b1 = W - 18, vx = function (v) { return b0 + (v - v0) / (v1 - v0) * (b1 - b0); }, ay = 84;
      b += T(0, 58, n ? "(modelled max voltage, HYB, p10 to p90)" : "(modelled maximum voltage, HYB, p10 to p90 over plausible states)", "mute", 11);
      b += L(b0, ay, b1, ay, "line") + L(vx(d.band.v_min_pu), ay, vx(d.band.v_max_pu), ay, "ink", 2.2) + L(vx(d.band.v_max_pu), ay - 14, vx(d.band.v_max_pu), ay + 8, "ink", 1, "3 3");
      b += L(vx(o.vmax[0]), ay - 8, vx(o.vmax[1]), ay - 8, "accent", 3.2);
      [0.94, 1.0, 1.06, 1.10].forEach(function (v) { b += T(vx(v), ay + 17, v.toFixed(2), "mute", 10, "middle"); });
      b += T(vx(o.vmax[1]) + 8, ay - 4, o.vmax[0] + " to " + o.vmax[1], "accent", 11);
      b += T(0, ay + 36, "band " + d.band.v_min_pu + " to " + d.band.v_max_pu + " pu, upper limit dashed", "mute", 10);
      b += T(0, ay + 51, "upper limit binding in states of weight " + o.v_high_weight, "mute", 10);
      H = ay + 60;
    }
    return svg(W, H, "State " + (k + 1) + " of 4, " + NAMES[k] + ": synthetic demonstration, simulated readings.", b);
  }

  function notes(d) {
    var r = d.record, s = d.sensing, c = d.contradiction, o = d.outcome;
    return [
      "This is the record the assessment gets: a " + r.dt_kva + " kVA transformer, " + r.customers + " customers, " + r.lines +
        " lines adding up to " + r.line_m + " m, " + r.pv_kw + " kW of PV already on " + r.pv_customers + " customers, and a request for " +
        r.proposed_kw + " kW more. It does not say when anyone last checked it. The record was generated with several kinds of error at once; the assessment is not told which.",
      "A simulated logger at the transformer and a voltage reading at the proposed customer, every ten minutes. " + s.raw_samples +
        " raw samples become " + s.records + " records; one window is dropped for a device fault and a gap. On their own the readings look ordinary: every value sits inside the band. " +
        "They are re-sampled from the case's own readings, so they agree with it by construction and add no new information.",
      "Set against the network as recorded, the readings miss by an RMS z of " + c.rms_z_record + "; the limit is " + c.limit +
        ". HYB can adjust line lengths, demand and PV until they fit (" + c.rms_z_best + "), but a fit bought with corrections may be hiding an error the method does not represent. " +
        "So the record as written fails its check, and so does the check on when it was last verified. HYB's share feasible, " + d.hyb.share + ", is a NOT VALIDATED abstention score. Here it decides nothing.",
      "MVP01 does not guess. It returns " + o.outcome + ", says further assessment is required, and names what would settle it. The modelled maximum voltage runs from " +
        o.vmax[0] + " to " + o.vmax[1] + " pu against an upper limit of " + d.band.v_max_pu + ", so it straddles the limit. What it asks for is verification, not more measurement."
    ];
  }

  function mount(root, d) {
    if (!d || !d.readings) return;
    var nojs = root.querySelector(".sc-ix-nojs");
    if (nojs) nojs.parentNode.removeChild(nojs);
    var N = notes(d), cur = 0, W = 0;
    var tag = h("p", "sc-ix-tag", "(<b>" + esc(d.evidence) + "</b> · simulated readings · one case, it says nothing about any real feeder)");
    var ctl = h("div", "sc-ix-ctl"), steps = h("ol", "sc-ix-steps"), nav = h("div", "sc-ix-nav");
    steps.setAttribute("aria-label", "Walkthrough states");
    var prev = h("button", null, "(&larr; previous)"), next = h("button", null, "(next &rarr;)");
    prev.type = next.type = "button";
    nav.appendChild(prev); nav.appendChild(next);
    ctl.appendChild(steps); ctl.appendChild(nav);
    var stage = h("div", "sc-ix-stage");
    stage.tabIndex = 0;
    stage.setAttribute("role", "group");
    stage.setAttribute("aria-roledescription", "step");
    var hint = h("p", "sc-ix-hint", "(left and right arrow keys step through)");
    hint.setAttribute("aria-hidden", "true");
    var live = h("p", "sc-ix-live");
    live.setAttribute("aria-live", "polite");
    [tag, ctl, stage, hint, live].forEach(function (e) { root.appendChild(e); });

    var btns = NAMES.map(function (nm, i) {
      var li = h("li"), b = h("button", null, "(" + (i + 1) + ") " + esc(nm));
      b.type = "button";
      b.addEventListener("click", function () { go(i); });
      li.appendChild(b); steps.appendChild(li);
      return b;
    });
    function width() { return Math.max(300, Math.min(760, Math.round(stage.clientWidth || root.clientWidth || 680))); }
    function draw() {
      W = width();
      stage.setAttribute("aria-label", "State " + (cur + 1) + " of 4: " + NAMES[cur]);
      stage.innerHTML = '<p class="sc-ix-title"><span class="sc-ix-key">(' + (cur + 1) + " of 4)</span> " + esc(NAMES[cur]) + "</p>" +
        state(cur, d, W) + '<p class="sc-ix-note">' + esc(N[cur]) + "</p>" +
        (cur === 3 ? '<ul class="sc-ix-list">' + d.outcome.verify.map(function (v) { return "<li>" + esc(v.label + ": " + v.verification) + "</li>"; }).join("") + "</ul>" : "");
    }
    function go(i) {
      cur = Math.max(0, Math.min(NAMES.length - 1, i));
      btns.forEach(function (b, k) { if (k === cur) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      prev.disabled = cur === 0; next.disabled = cur === NAMES.length - 1;
      draw();
      live.textContent = "Step " + (cur + 1) + " of 4: " + NAMES[cur] + ".";
    }
    prev.addEventListener("click", function () { go(cur - 1); });
    next.addEventListener("click", function () { go(cur + 1); });
    root.addEventListener("keydown", function (e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(e.target.tagName)) return;
      var k = e.key, i = cur;
      if (k === "ArrowRight") i = cur + 1; else if (k === "ArrowLeft") i = cur - 1;
      else if (k === "Home") i = 0; else if (k === "End") i = NAMES.length - 1; else return;
      e.preventDefault();
      go(i);
      // keep focus usable: a disabled button loses focus, so move it to the stage
      if (document.activeElement && document.activeElement.disabled) stage.focus();
    });
    var t = null;
    window.addEventListener("resize", function () {
      if (t) return;
      t = window.requestAnimationFrame(function () { t = null; if (Math.abs(width() - W) > 40) draw(); });
    });
    go(0);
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
  function all() { Array.prototype.forEach.call(document.querySelectorAll('[data-sc-ix="walkthrough"]'), init); }
  window.ScIxWalkthrough = { init: init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all); else all();
})();
