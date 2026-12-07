/* raghavkohli.xyz — interactions ported from Portfolio.dc.html
   Everything is guarded so pages without a given block (e.g. /work/*) are safe. */
(function () {
  "use strict";

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal, [data-reveal]");
  if (reveals.length) {
    if (!("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- card: put the hover post-it on whichever side has room ---------- */
  document.querySelectorAll(".card__click").forEach(function (card) {
    card.addEventListener("mouseenter", function () {
      var meta = card.querySelector(".card__note");
      if (!meta) return;
      var r = card.getBoundingClientRect();
      var need = 190 - 28 + 16, vw = window.innerWidth;   // note width, less the overlap, plus a margin
      var rs = vw - r.right, ls = r.left;
      var side = rs >= need ? "right" : (ls >= need ? "left" : (rs >= ls ? "right" : "left"));
      meta.classList.remove("left", "right");
      meta.classList.add(side);
      // keep the note's foot above the frame's foot, so its overlap never reaches the strip below a
      // short landscape card; on a short card it rides up over the top edge instead
      var frame = card.querySelector(".card__frame");
      if (frame && window.matchMedia("(min-width: 788px)").matches) meta.style.top = Math.max(-21, Math.min(19.25, frame.offsetHeight - meta.offsetHeight - 10.5)) + "px";
    });
  });

  /* ---------- card: rotating covers ----------
     The frame holds the thumb plus N pre-cropped alternates (.card__alt); one is "on" at a time.
     While a card is in view it steps every COVER_MS, each card offset by its position so the grid
     never blinks in unison. Hovering a square in the strip shows that cover; the pointer over the
     card otherwise holds the current one. Reduced motion: the strip still works, nothing rotates. */
  (function () {
    var COVER_MS = 5200, STAGGER = 900;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cards = Array.prototype.slice.call(document.querySelectorAll(".card__click"));
    cards.forEach(function (card, ci) {
      var alts = Array.prototype.slice.call(card.querySelectorAll(".card__alt"));
      if (!alts.length) return;
      var squares = Array.prototype.slice.call(card.querySelectorAll(".card__thumb[data-i]"));
      var n = alts.length + 1, idx = 0, timer = null, inView = false, held = false;
      var frame = card.querySelector(".card__frame");
      function show(i) {
        idx = (i + n) % n;
        frame.classList.toggle("is-alt", idx !== 0); // the fig label names the thumb only
        alts.forEach(function (im, k) { im.classList.toggle("on", k + 1 === idx); });
        squares.forEach(function (sq, k) { sq.classList.toggle("on", k + 1 === idx); });
      }
      function tick() { timer = null; if (!inView || held || document.hidden) return; show(idx + 1); timer = setTimeout(tick, COVER_MS); }
      function sync(delay) {
        var run = inView && !held && !reduce && !document.hidden;
        if (run && timer === null) timer = setTimeout(tick, delay == null ? COVER_MS : delay);
        if (!run && timer !== null) { clearTimeout(timer); timer = null; }
      }
      squares.forEach(function (sq, k) {
        sq.addEventListener("mouseenter", function () { show(k + 1); });
        sq.addEventListener("focus", function () { show(k + 1); });
      });
      // the squares join the tab order only while the card holds focus (D12), so a keyboard
      // reader tabs card → its covers → next card, not through every square on the page
      card.addEventListener("focusin", function () { squares.forEach(function (sq) { sq.tabIndex = 0; }); });
      card.addEventListener("focusout", function (e) { if (!card.contains(e.relatedTarget)) squares.forEach(function (sq) { sq.tabIndex = -1; }); });
      card.addEventListener("mouseenter", function () { held = true; sync(); });
      card.addEventListener("mouseleave", function () { held = false; sync(); });
      document.addEventListener("visibilitychange", function () { sync(); });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          inView = en[0].isIntersecting;
          // first step after a stagger keyed to the card's place in the grid
          sync(COVER_MS + (ci % 4) * STAGGER);
        }, { threshold: 0.35 }).observe(card);
      }
    });
  })();

  /* ---------- (work) filter — the ecology diagram's nodes reorder + resize the grid, FLIP-animated ---------- */
  var grid = document.querySelector("[data-grid]");
  var eco = document.querySelector("[data-eco]");
  if (grid && eco) {
    // a set's plans live in its tray (sets.js), out of the rows: the set card stands for them here
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".card")).filter(function (c) { return !c.closest(".set__tray"); });
    // the authored structure: each group break followed by its cards, in resting order
    var resting = [];
    Array.prototype.forEach.call(Array.prototype.slice.call(grid.children), function (el) {
      if (el.classList.contains("work__break")) resting.push({ brk: el, cards: [] });
      else if (el.classList.contains("work__row")) {
        if (!resting.length) resting.push({ brk: null, cards: [] });
        Array.prototype.push.apply(resting[resting.length - 1].cards, Array.prototype.slice.call(el.children));
      }
    });

    var active = null;

    function topicsOf(card) {
      return (card.getAttribute("data-topics") || "").split(/\s+/);
    }

    function applyFilter(topic) {
      // boxes arranged by hand (pins.js, .is-free) stay where he put them: the matches stay, the rest recede
      if (grid.classList.contains("is-free")) {
        grid.classList.toggle("filtering", !!topic);
        cards.forEach(function (c) { c.classList.toggle("match", !!topic && topicsOf(c).indexOf(topic) !== -1); });
        return;
      }
      // FLIP: measure, mutate, invert, play — so the reflow animates smoothly
      var first = cards.map(function (c) { return c.getBoundingClientRect(); });

      // relevance re-weights the grid: the tag's position in a card's ordered topics decides its
      // width — first topic → two per row, a later topic → three, absent → four and receded.
      // Without a topic every card returns to its resting weight (data-weight).
      var SPAN = { 1: 6, 2: 4, 3: 3 };
      function pack(list, into) {
        // the same greedy packing as index.njk: rows of up to twelve units, cards grow by --span
        var row = null, fill = 0;
        list.forEach(function (c) {
          var span = +c.style.getPropertyValue("--span") || 4;
          if (!row || fill + span > 12) { row = document.createElement("div"); row.className = "work__row"; into.appendChild(row); fill = 0; }
          row.appendChild(c); fill += span;
        });
      }
      grid.querySelectorAll(".work__row, .work__rest").forEach(function (r) { r.remove(); });
      if (topic) {
        grid.classList.add("filtering");
        var primary = [], secondary = [], rest = [];
        cards.forEach(function (c) {
          var k = topicsOf(c).indexOf(topic);
          var w = k === 0 ? 1 : (k > 0 ? 2 : 3);
          c.classList.toggle("match", k !== -1);
          c.style.setProperty("--span", SPAN[w]);
          (k === 0 ? primary : (k > 0 ? secondary : rest)).push(c);
        });
        // matches first (primary, then secondary), the rest after; the breaks stay in place, hidden
        pack(primary.concat(secondary), grid);
        var restWrap = document.createElement("div"); restWrap.className = "work__rest"; pack(rest, restWrap); grid.appendChild(restWrap);
      } else {
        grid.classList.remove("filtering");
        cards.forEach(function (c) {
          c.classList.remove("match");
          c.style.setProperty("--span", SPAN[c.getAttribute("data-weight") || 2]);
        });
        // restore the authored structure: each break, then its cards repacked
        resting.forEach(function (seg) { if (seg.brk) grid.appendChild(seg.brk); pack(seg.cards, grid); });
      }

      cards.forEach(function (c, i) {
        var last = c.getBoundingClientRect();
        var dx = first[i].left - last.left;
        var dy = first[i].top - last.top;
        if (!dx && !dy) return;
        c.classList.remove("flip");
        c.style.transform = "translate(" + dx + "px," + dy + "px)";
      });
      // force reflow so the inverted start position is committed
      void grid.offsetWidth;
      requestAnimationFrame(function () {
        cards.forEach(function (c) {
          c.classList.add("flip");
          c.style.transform = "";
        });
      });
    }

    // the diagram's nodes (both drawings carry the same data-topic set), the bar over the grid, and
    // the caption that shows a node's note on hover
    var nodes = Array.prototype.slice.call(eco.querySelectorAll("[data-topic]"));
    var resetBtn = document.querySelector("[data-eco-reset]");
    var showing = document.querySelector("[data-eco-showing]");
    var callouts = Array.prototype.slice.call(eco.querySelectorAll("[data-for]"));
    var bar = document.querySelector(".work__filterbar");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // a node's callout box: stuck onto the node in whichever drawing is showing. A resource's sits
    // above its pill, overlapping the pill's inner end (so it never runs off the page edge); a
    // band's sits above the band past the hub's stem, where only wires run, clear of the pills.
    function placeCallout(c, t) {
      var node = null;
      eco.querySelectorAll('[data-topic="' + t + '"]').forEach(function (n) { if (!node && n.getBoundingClientRect().width) node = n; });
      if (!node) return false;
      var shape = node.querySelector(".eco__pill, .eco__band"), box = eco.getBoundingClientRect();
      var r = (shape || node).getBoundingClientRect(), cw = c.offsetWidth, ch = c.offsetHeight, x;
      if (shape && shape.classList.contains("eco__band")) x = r.left - box.left + r.width * .56;
      else if (shape && shape.getAttribute("data-anchor") === "end") x = r.left - box.left - cw + 28;
      else x = r.right - box.left - 28;
      var y = r.top - box.top - ch + 4;   // touching the pill's top edge, never over its label
      // the wide drawing's row (every label centred on it): the box sits up over the economy loop, its
      // corner on the pill's right end, clear of the words either side
      if (shape && shape.getAttribute("data-anchor") === "middle") x = r.right - box.left - 28;
      // the phone's column stacks the pills tight: there the box sits beside its pill, over the wires
      if (node.closest(".eco__svg--tall") && !shape.classList.contains("eco__band")) { x = r.right - box.left + 8.75; y = r.top - box.top + r.height / 2 - ch / 2; }
      // a band along the drawing's top (economy, on the wide one): its box hangs under it
      if (shape && shape.hasAttribute("data-below")) y = r.bottom - box.top - 4;
      x = Math.max(0, Math.min(box.width - cw, x));
      c.style.left = x + "px";
      c.style.top = y + "px";
      return true;
    }
    function setNote(t) {
      var show = t || active;
      callouts.forEach(function (c) {
        var on = c.getAttribute("data-for") === show && placeCallout(c, show);
        c.classList.toggle("on", !!on);
      });
    }
    window.addEventListener("resize", function () { setNote(null); });

    function setActive(topic) {
      active = topic || null;
      eco.classList.toggle("has-active", !!active);
      nodes.forEach(function (b) {
        var on = !!active && b.getAttribute("data-topic") === active;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (resetBtn) resetBtn.hidden = !active;
      if (showing) { showing.hidden = !active; showing.textContent = active ? "· " + active : ""; }
      peek(null);
      setNote(null);
      light(null);
      applyFilter(active);
      document.dispatchEvent(new Event("ecotopic"));
      // the grid starts below the diagram: bring it up so the change is seen
      if (active && bar && bar.getBoundingClientRect().top > window.innerHeight * 0.6) {
        bar.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    }

    // hover / focus a node: a light preview of which cards it holds, without repacking
    var hot = null;   // the node under the pointer / focus: its dots run faster
    function peek(topic) {
      hot = topic || null;
      var on = !!topic && !active;
      grid.classList.toggle("peek", on);
      cards.forEach(function (c) { c.classList.toggle("hint", on && topicsOf(c).indexOf(topic) !== -1); });
    }

    nodes.forEach(function (b) {
      var t = b.getAttribute("data-topic");
      b.addEventListener("click", function () { setActive(active === t ? null : t); });
      b.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(active === t ? null : t); }
      });
      b.addEventListener("mouseenter", function () { peek(t); setNote(t); light(t); });
      b.addEventListener("mouseleave", function () { peek(null); setNote(null); light(null); });
      b.addEventListener("focus", function () { peek(t); setNote(t); light(t); });
      b.addEventListener("blur", function () { peek(null); setNote(null); light(null); });
    });

    // the wide drawing's projects, as words: a resource (or the chosen one) lights the words it leads
    // to; a word lights its own lines and resources, previews its card, and opens it the way the card would
    var words = Array.prototype.slice.call(eco.querySelectorAll(".eco__pw"));
    function light(topic, word) {
      var t = topic || active, p = word ? word.getAttribute("data-pw") : null, ts = word ? word.getAttribute("data-ts").split(" ") : [];
      eco.querySelectorAll(".eco__svg--wide").forEach(function (svg) {
        svg.classList.toggle("pw-hot", !!(t || p));
        svg.classList.toggle("pw-one", !!p);
        words.forEach(function (w) { w.classList.toggle("lit", p ? w === word : !!t && w.getAttribute("data-ts").split(" ").indexOf(t) !== -1); });
        svg.querySelectorAll(".eco__edge").forEach(function (e) { e.classList.toggle("lit", !!p && (e.getAttribute("data-pw") || "").split(" ").indexOf(p) !== -1); });
        svg.querySelectorAll(".eco__node").forEach(function (n) { n.classList.toggle("lit", !!p && ts.indexOf(n.getAttribute("data-topic")) !== -1); });
      });
    }
    function cardFor(w) { return grid.querySelector('a.card__click[href="' + w.getAttribute("href") + '"]'); }
    words.forEach(function (w) {
      function over() {
        light(null, w);
        if (active) return;
        var c = cardFor(w), card = c && c.closest(".card");
        grid.classList.toggle("peek", !!card);
        cards.forEach(function (k) { k.classList.toggle("hint", k === card); });
      }
      function out() { light(null); peek(null); }
      w.addEventListener("mouseenter", over); w.addEventListener("focus", over);
      w.addEventListener("mouseleave", out); w.addEventListener("blur", out);
      w.addEventListener("click", function (e) {
        var c = cardFor(w);
        // stopped here: a set's tray (sets.js) shuts on any click that reaches the page outside it
        if (c) { e.preventDefault(); e.stopPropagation(); out(); c.click(); }
      });
    });

    if (resetBtn) resetBtn.addEventListener("click", function () { setActive(null); });

    // the ecology tile is the way back to everything
    eco.querySelectorAll("[data-eco-home]").forEach(function (h) {
      h.addEventListener("click", function () { setActive(null); });
      h.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(null); }
      });
    });

    // the label chips are sized at build time by an estimate; fit them to the real text once the
    // font is in (the text keeps its place and anchor, the chip wraps it)
    function fitPills() {
      eco.querySelectorAll(".eco__pill").forEach(function (r) {
        var t = r.nextElementSibling;
        if (!t || !t.getComputedTextLength || !t.getComputedTextLength()) return;
        var bb = t.getBBox();
        r.setAttribute("x", (bb.x - 12).toFixed(1)); r.setAttribute("width", Math.ceil(bb.width + 24));
      });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPills); else fitPills();

    // the loop, moving: dots run along every wire in its direction (resource → ecology → education
    // → economy → back out). The node under the pointer, or the chosen one, runs faster. Paused
    // offscreen; under reduced motion the dots are placed once and stay still. A wire's data-tint
    // names the dots' colours from its start to its end, so they change as they go round.
    var css = getComputedStyle(eco);
    function rgb(v) {
      v = (v || "").trim().replace("#", "");
      if (v.length === 3) v = v.replace(/./g, "$&$&");
      var n = parseInt(v, 16) || 0;
      return [n >> 16 & 255, n >> 8 & 255, n & 255];
    }
    var TINT = { ink: rgb(css.getPropertyValue("--ink")), ed: rgb(css.getPropertyValue("--ed-ink")), ec: rgb(css.getPropertyValue("--ec-ink")) };
    document.addEventListener("themechange", function () {   // css is live: read the new colours into the same arrays
      [["ink", "--ink"], ["ed", "--ed-ink"], ["ec", "--ec-ink"]].forEach(function (k) { var v = rgb(css.getPropertyValue(k[1])); TINT[k[0]].splice(0, 3, v[0], v[1], v[2]); });
      flows.forEach(function (f) { if (f.one) f.dots.forEach(function (c) { c.style.fill = tintAt([f.one, f.one], 0); }); });
    });
    function tintAt(stops, t) {
      var s = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(s)), f = s - i, a = stops[i], b = stops[i + 1];
      return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * f) + "," + Math.round(a[1] + (b[1] - a[1]) * f) + "," + Math.round(a[2] + (b[2] - a[2]) * f) + ")";
    }
    var flows = [];
    eco.querySelectorAll(".eco__svg").forEach(function (svg) {
      svg.querySelectorAll(".eco__wire").forEach(function (w) {
        // each wire's dots sit just above it, so whatever is drawn after the wire (a pill, a band's
        // words) stays on top and the dots pass underneath
        var layer = document.createElementNS("http://www.w3.org/2000/svg", "g");
        layer.setAttribute("class", "eco__dots");
        w.parentNode.insertBefore(layer, w.nextSibling);
        var len = 0;
        try { len = w.getTotalLength(); } catch (e) { len = 0; }   // 0 while its drawing is hidden: measured on first show
        var owner = w.closest("[data-topic]");
        var topic = owner ? owner.getAttribute("data-topic") : (w.getAttribute("data-of") || "");
        var tint = (w.getAttribute("data-tint") || "ink").split(" ").map(function (k) { return TINT[k] || TINT.ink; });
        // a topic's wire carries its projects, one dot each (data-p); the down wire carries the loop
        var work = null;
        try { work = w.hasAttribute("data-p") ? JSON.parse(w.getAttribute("data-p")) : null; } catch (e) { work = null; }
        var n = work ? work.length : (+w.getAttribute("data-n") || Math.max(1, Math.round((len || 400) / 110))), dots = [];
        for (var i = 0; i < n; i++) {
          var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          c.setAttribute("r", "2.2");
          c.setAttribute("class", work ? "eco__proj" : "eco__flow");
          if (work) { c.dataset.title = work[i][0]; c.dataset.url = work[i][1]; }
          if (tint.length === 1) c.style.fill = tintAt([tint[0], tint[0]], 0);
          layer.appendChild(c);
          dots.push(c);
        }
        var park = (w.getAttribute("data-park") || "0.2 0.8").split(" ").map(Number), pp = w;
        if (w.hasAttribute("data-ppath")) {   // parked somewhere other than its own wire
          pp = document.createElementNS("http://www.w3.org/2000/svg", "path");
          pp.setAttribute("d", w.getAttribute("data-ppath"));
          pp.setAttribute("class", "eco__ppath");
          w.parentNode.insertBefore(pp, w);
        }
        flows.push({ svg: svg, w: w, pp: pp, len: len, topic: topic, dots: dots, work: work, park: park, cur: [],
          tint: tint.length > 1 ? tint : null, one: tint.length === 1 ? tint[0] : null, p: Math.random() * (len || 400) });
      });
    });

    // a chosen topic's projects stop and line up along the quiet stretch of their wire (data-park),
    // larger, each one naming itself on hover and opening on click; the rest keep running
    function place(f, fast, dt) {
      if (!f.len) { try { f.len = f.w.getTotalLength(); } catch (e) {} if (!f.len) return; }
      var gap = f.len / f.dots.length;
      var dim = (hot || active) && !fast ? 0.35 : 1;
      var parked = !!f.work && !!active && f.topic === active;
      var ease = reduce ? 1 : Math.min(1, (dt || 0) * 7);
      f.dots.forEach(function (c, i) {
        var d = (f.p + i * gap) % f.len, t = d / f.len, pt;
        if (parked) {
          var a = f.park[0], b = f.park[1], pl = f.pp === f.w ? f.len : f.pp.getTotalLength();
          var q = f.pp.getPointAtLength(pl * (a + (b - a) * (i + 0.5) / f.dots.length));
          var o = f.cur[i] || q;
          pt = { x: o.x + (q.x - o.x) * ease, y: o.y + (q.y - o.y) * ease };
        } else pt = f.w.getPointAtLength(d);
        f.cur[i] = pt;
        c.setAttribute("cx", pt.x.toFixed(1));
        c.setAttribute("cy", pt.y.toFixed(1));
        c.setAttribute("r", parked ? "4.4" : f.work ? (fast ? "3.2" : "2.6") : (fast ? "2.4" : "1.8"));
        c.classList.toggle("is-parked", parked);
        c.style.opacity = parked ? "1" : ((f.work ? dim : dim * 0.6) * Math.min(1, t * 8, (1 - t) * 8)).toFixed(2);
        if (f.tint) c.style.fill = tintAt(f.tint, parked ? 0 : t);
      });
    }
    // a parked dot: its project's name over it, and a click opens it the way its card would
    var tip = document.createElement("div");
    tip.className = "eco__tip";
    tip.setAttribute("aria-hidden", "true");
    eco.appendChild(tip);
    eco.addEventListener("mouseover", function (e) {
      var c = e.target.closest && e.target.closest(".eco__proj.is-parked");
      if (!c) { tip.classList.remove("on"); return; }
      var r = c.getBoundingClientRect(), box = eco.getBoundingClientRect();
      tip.textContent = c.dataset.title;
      tip.style.left = (r.left + r.width / 2 - box.left) + "px";
      tip.style.top = (r.bottom - box.top + 7) + "px";   // under the dot: the topic's note sits above
      tip.classList.add("on");
    });
    eco.addEventListener("mouseleave", function () { tip.classList.remove("on"); });
    eco.addEventListener("click", function (e) {
      var c = e.target.closest && e.target.closest(".eco__proj.is-parked");
      if (!c) return;
      e.stopPropagation();   // not the node's click: that would unchoose the topic
      tip.classList.remove("on");
      var card = document.querySelector('a.card__click[href="' + c.dataset.url + '"]');
      if (card) card.click(); else location.href = c.dataset.url;
    }, true);
    document.addEventListener("ecotopic", function () { if (reduce) flows.forEach(function (f) { place(f, false, 1); }); });

    var running = false, last = 0;
    function frame(now) {
      if (!running) return;
      // nothing moves under an open project: the overlay re-blurs whatever changes behind it
      if (document.body.classList.contains("pv-open") || document.hidden) { last = now; requestAnimationFrame(frame); return; }
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      flows.forEach(function (f) {
        if (!f.svg.getClientRects().length) return;      // the drawing not shown at this width
        var fast = (hot && f.topic === hot) || (active && f.topic === active);
        f.p = (f.p + dt * (fast ? 110 : 34)) % (f.len || 1);
        place(f, fast, dt);
      });
      requestAnimationFrame(frame);
    }
    if (reduce || !("IntersectionObserver" in window)) {
      flows.forEach(function (f) { place(f, false); });
    } else {
      new IntersectionObserver(function (entries) {
        var vis = entries[0].isIntersecting;
        if (vis && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
        else if (!vis) running = false;
      }).observe(eco);
    }

    // Escape also resets, unless the project overlay is open (it owns Escape then)
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && active && !document.body.classList.contains("pv-open")) setActive(null);
    });
  }

  /* ---------- (about) full-cv disclosure ---------- */
  var cvBtn = document.querySelector(".about__expand");
  var cvPanel = document.getElementById("about-cv");
  if (cvBtn && cvPanel) {
    cvPanel.inert = true; // collapsed content shouldn't be tabbable
    cvBtn.addEventListener("click", function () {
      var open = cvPanel.classList.toggle("open");
      cvBtn.setAttribute("aria-expanded", open ? "true" : "false");
      cvPanel.inert = !open;
    });
  }

  /* ---------- project overlay — zooms open from the clicked card ---------- */
  var pv = document.getElementById("pv");
  var dataEl = document.getElementById("pvdata");
  if (pv && dataEl) {
    var DATA = {};
    try { DATA = JSON.parse(dataEl.textContent); } catch (e) { DATA = {}; }
    var accent = "#2E3A57", faint = "#8A887F";
    var panel = pv.querySelector(".pv__panel");
    var pairWrap = pv.querySelector("[data-pv-pair]");
    var heroWrap = pv.querySelector(".pv__hero");
    var galleryWrap = pv.querySelector("[data-pv-gallery]");
    var subEl = pv.querySelector('[data-pv="subtitle"]');
    var methodWrap = pv.querySelector("[data-pv-methodwrap]");
    var methodList = pv.querySelector("[data-pv-method]");
    var lastFocus = null;

    function setField(key, value) {
      pv.querySelectorAll('[data-pv="' + key + '"]').forEach(function (el) { el.textContent = value || ""; });
    }

    function openProject(key, originEl) {
      var d = DATA[key];
      if (!d) return false;

      setField("name", d.name);
      setField("question", d.question);
      setField("role", d.role);
      setField("period", d.period);
      setField("context", d.context);
      setField("lead", d.lead);
      setField("mediaHero", "(" + (d.mediaHero || "project media") + ")");
      setField("next", d.next);

      if (subEl) {
        subEl.textContent = d.subtitle || "";
        subEl.hidden = !d.subtitle;
      }

      pv.querySelectorAll('[data-pv="status"]').forEach(function (el) {
        el.textContent = d.status || "";
        el.style.color = d.live ? accent : faint;
      });

      // media: a real gallery replaces the placeholder hero + pair when present
      var gallery = d.gallery || [];
      galleryWrap.innerHTML = "";
      if (gallery.length) {
        if (heroWrap) heroWrap.hidden = true;
        pairWrap.hidden = true;
        galleryWrap.hidden = false;
        gallery.forEach(function (g) {
          var fig = document.createElement("figure");
          fig.className = "g g--" + (g.size || "md");
          var frame = document.createElement("div");
          frame.className = "g__frame";
          if (g.src) {
            var img = document.createElement("img");
            img.src = g.src;
            img.alt = g.cap || "";
            img.loading = "lazy";
            img.addEventListener("error", function () { img.remove(); });
            frame.appendChild(img);
          }
          var fg = document.createElement("div");
          fg.className = "g__fig";
          fg.textContent = g.fig || "";
          frame.appendChild(fg);
          fig.appendChild(frame);
          if (g.cap) {
            var cap = document.createElement("figcaption");
            cap.className = "g__cap";
            cap.textContent = g.cap;
            fig.appendChild(cap);
          }
          galleryWrap.appendChild(fig);
        });
      } else {
        if (heroWrap) heroWrap.hidden = false;
        pairWrap.hidden = false;
        galleryWrap.hidden = true;
      }

      // paired media placeholders
      pairWrap.innerHTML = "";
      (d.mediaPair || []).forEach(function (lbl) {
        var cell = document.createElement("div");
        var fig = document.createElement("div");
        fig.className = "fig";
        fig.textContent = "(" + lbl + ")";
        cell.appendChild(fig);
        pairWrap.appendChild(cell);
      });

      // method steps
      var method = d.method || [];
      if (method.length) {
        methodWrap.classList.remove("hide");
        methodList.innerHTML = "";
        method.forEach(function (m) {
          var row = document.createElement("div");
          row.className = "m";
          var n = document.createElement("span");
          n.className = "mn";
          n.textContent = m.n;
          var body = document.createElement("div");
          var t = document.createElement("div");
          t.className = "mt";
          t.textContent = m.title;
          var b = document.createElement("div");
          b.className = "mb";
          b.textContent = m.body;
          body.appendChild(t); body.appendChild(b);
          row.appendChild(n); row.appendChild(body);
          methodList.appendChild(row);
        });
      } else {
        methodWrap.classList.add("hide");
        methodList.innerHTML = "";
      }

      // zoom origin = centre of the clicked card, in viewport coords
      if (originEl) {
        var r = originEl.getBoundingClientRect();
        panel.style.setProperty("--pv-origin", (r.left + r.width / 2) + "px " + (r.top + r.height / 2) + "px");
      }
      if (panel) panel.scrollTop = 0;

      document.body.classList.add("pv-open");
      pv.setAttribute("aria-hidden", "false");
      // force a frame so the transition runs from the collapsed state
      requestAnimationFrame(function () { requestAnimationFrame(function () { pv.classList.add("open"); }); });
      return true;
    }

    function closeProject() {
      want++;   // a project still loading when the overlay closed does not open it afterwards
      if (!pv.classList.contains("open")) return;
      pv.classList.remove("open");
      document.body.classList.remove("pv-open");
      pv.setAttribute("aria-hidden", "true");
      document.title = homeTitle;
      if (storyCtl) { storyCtl.destroy(); storyCtl = null; }
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    }

    /* URLs. Opening pushes the project's own /work/<slug>/ (the links Raghav sends out); the state
       carries how many overlay entries deep we are, so (close), Esc and the margin all walk history
       back to the page the first one was opened from, and Back / Forward close and reopen it. */
    var homeTitle = document.title, storyCtl = null, want = 0;
    function go(url, originEl, push) {
      var d = DATA[url] || {}, my = ++want;
      if (push && history.state && history.state.pv === url) push = false;   // a second click on the same card
      var card = originEl || document.querySelector('.card__click[data-project="' + url + '"]');
      if (!pv.classList.contains("open")) lastFocus = card || document.activeElement;
      if (push) {
        var depth = history.state && history.state.pv ? history.state.d : 0;
        history.pushState({ pv: url, d: depth + 1 }, "", url);
      }
      // a page not fetched yet (no hover on a phone, a slow line): open the overlay at once with "(loading)",
      // so the click shows and (close), Esc and Back work while it comes
      var shell = setTimeout(function () { if (my === want && !pv.classList.contains("open")) loading(d.name, card); }, 120);
      fetchPage(url).then(function (art) {
        clearTimeout(shell);
        if (my === want) showPage(art, d.name, card);
      }).catch(function () {
        clearTimeout(shell);
        if (my !== want) return;
        // fallback: JSON reconstruction, or plain navigation if even that is missing
        pageBody.hidden = true;
        if (jsonBody) jsonBody.hidden = false;
        pv.classList.remove("pv--story");
        if (!openProject(url, card)) window.location.href = url;
      });
    }
    function requestClose() {
      if (!pv.classList.contains("open")) return;
      var st = history.state;
      if (st && st.pv && st.d > 0) history.go(-st.d);
      else closeProject();
    }
    window.addEventListener("popstate", function (e) {
      var st = e.state;
      if (st && st.pv && DATA[st.pv]) go(st.pv, null, false);
      else closeProject();
    });

    // The overlay shows the REAL project page: fetch /work/<slug>/, lift its <article class="detail">
    // into the panel, and reveal it with the same zoom. One template, one source of truth — chapter
    // pages and legacy pages both render exactly as they do standalone. The JSON path above is
    // only the fallback for when the fetch fails (offline, file://).
    var pageCache = {};
    var jsonBody = pv.querySelector(".pv__body");
    var pageBody = document.createElement("div");
    pageBody.className = "pv__page";
    pageBody.hidden = true;
    if (jsonBody) jsonBody.parentNode.insertBefore(pageBody, jsonBody.nextSibling);

    function fetchPage(url) {
      if (!pageCache[url]) {
        pageCache[url] = fetch(url, { credentials: "same-origin" }).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          return r.text();
        }).then(function (html) {
          var doc = new DOMParser().parseFromString(html, "text/html");
          var art = doc.querySelector("article.detail");
          if (!art) throw new Error("no article");
          return art;
        });
        pageCache[url].catch(function () { delete pageCache[url]; });
      }
      return pageCache[url];
    }

    function loading(name, originEl) {
      pageBody.innerHTML = '<p class="pv__loading">(loading)</p>';
      pageBody.hidden = false;
      if (jsonBody) jsonBody.hidden = true;
      pv.classList.remove("pv--story");
      setField("meta", ""); setField("name", name);
      if (originEl) {
        var r = originEl.getBoundingClientRect();
        panel.style.setProperty("--pv-origin", (r.left + r.width / 2) + "px " + (r.top + r.height / 2) + "px");
      }
      document.body.classList.add("pv-open");
      pv.setAttribute("aria-hidden", "false");
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        pv.classList.add("open");
        var closeBtn = pv.querySelector(".pv__close");
        if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }
      }); });
    }

    function showPage(art, name, originEl) {
      if (storyCtl) { storyCtl.destroy(); storyCtl = null; }
      var wasOpen = pv.classList.contains("open");
      pageBody.innerHTML = "";
      var clone = art.cloneNode(true);
      // in-page links back to the grid close the overlay instead of navigating
      clone.querySelectorAll('a[href^="/#"], a[href^="#"]').forEach(function (a) {
        var to = a.getAttribute("href").charAt(0) === "#" && clone.querySelector(a.getAttribute("href"));
        a.addEventListener("click", function (ev) {
          ev.preventDefault();
          // a jump inside the page (a story's "(the whole project)") scrolls the panel; the rest close
          if (to) to.scrollIntoView({ behavior: "smooth", block: "start" }); else requestClose();
        });
      });
      // a link to another project (a story's (next)) opens that project's overlay in place
      clone.querySelectorAll('a[href^="/work/"]').forEach(function (a) {
        var u = a.getAttribute("href");
        if (!DATA[u] || DATA[u].app) return;   // an app page (Climate Code) is followed as a plain link
        a.addEventListener("click", function (ev) {
          if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
          ev.preventDefault();
          go(u, null, true);
        });
      });
      // a story gets its own bar (meta line left, (close) esc right) and its own layout
      var isStory = clone.hasAttribute("data-story");
      pv.classList.toggle("pv--story", isStory);
      setField("meta", isStory ? clone.getAttribute("data-meta") : "");
      // the dialog is named by the page's own heading
      var h = clone.querySelector("h1");
      if (h) { h.id = "pv-title"; panel.setAttribute("aria-labelledby", "pv-title"); panel.removeAttribute("aria-label"); }
      pageBody.appendChild(clone);
      if (isStory && window.Story) storyCtl = window.Story.init(clone, { root: panel });
      document.title = (name ? name + " · " : "") + "Raghav Kohli";
      initCarousel(clone);
      initStack(clone);
      initSwap(clone);
      initCompare(clone);
      initLightbox(clone);
      pageBody.hidden = false;
      if (jsonBody) jsonBody.hidden = true;
      setField("name", name);
      // reveal-on-scroll inside the panel (the panel is the scroll container, not the window)
      var items = clone.querySelectorAll(".reveal, [data-reveal]");
      if ("IntersectionObserver" in window) {
        var pio = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); pio.unobserve(e.target); } });
        }, { root: panel, rootMargin: "0px 0px -8% 0px" });
        items.forEach(function (el) { pio.observe(el); });
      } else {
        items.forEach(function (el) { el.classList.add("in"); });
      }
      if (originEl) {
        var r = originEl.getBoundingClientRect();
        panel.style.setProperty("--pv-origin", (r.left + r.width / 2) + "px " + (r.top + r.height / 2) + "px");
      }
      if (panel) panel.scrollTop = 0;
      document.body.classList.add("pv-open");
      pv.setAttribute("aria-hidden", "false");
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        pv.classList.add("open");
        // focus moves into the dialog once it is visible (a hidden element cannot take focus)
        var closeBtn = pv.querySelector(".pv__close");
        if (!wasOpen && closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }
      }); });
    }

    document.querySelectorAll(".card__click[data-project]").forEach(function (card) {
      var url = card.getAttribute("data-project");
      // warm the cache on intent so the open feels instant
      card.addEventListener("mouseenter", function () { fetchPage(url).catch(function () {}); }, { passive: true });
      card.addEventListener("focus", function () { fetchPage(url).catch(function () {}); }, { passive: true });
      card.addEventListener("click", function (ev) {
        // let modifier / middle clicks open the real page in a new tab
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
        ev.preventDefault();
        go(url, card, true);
      });
    });

    pv.querySelectorAll("[data-pv-close]").forEach(function (el) {
      el.addEventListener("click", function (ev) { ev.preventDefault(); requestClose(); });
    });
    // a click on the overlay's empty margin (outside the page's content column) closes it
    panel.addEventListener("click", function (e) {
      var t = e.target;
      if (t === panel || t === pageBody || t === jsonBody || (t.parentNode === pageBody && t.matches("article.detail"))) requestClose();
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !document.body.classList.contains("lb-open")) requestClose();
    });
    // keep Tab inside the dialog while it is open
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !pv.classList.contains("open") || document.body.classList.contains("lb-open")) return;
      var f = Array.prototype.filter.call(
        panel.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'),
        function (el) { return el.getClientRects().length && getComputedStyle(el).visibility !== "hidden"; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1], a = document.activeElement;
      if (!panel.contains(a)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- lightbox — any project image opens the page's images as a carousel ----------
     Collects every plate / strip / gallery image inside an <article class="detail"> in page order.
     Runs on the standalone project page at load, and on the fetched article when the overlay
     shows it (see showPage). The markup is built once, on first open. */
  var lb = null, lbImg, lbN, lbT, lbCount, lbItems = [], lbIdx = 0, lbLastFocus = null;

  function buildLightbox() {
    lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("aria-hidden", "true");
    lb.innerHTML =
      '<div class="lb__backdrop" data-lb-close></div>' +
      '<div class="lb__panel" role="dialog" aria-modal="true" aria-label="Image">' +
        '<div class="lb__bar"><span class="lb__count"></span><button type="button" class="lb__nav" data-lb-close>(close)</button></div>' +
        '<div class="lb__stage">' +
          '<button type="button" class="lb__arrow lb__arrow--prev" data-lb-prev aria-label="previous image">(&larr; prev)</button>' +
          '<img class="lb__img" alt="" />' +
          '<button type="button" class="lb__arrow lb__arrow--next" data-lb-next aria-label="next image">(next &rarr;)</button>' +
        '</div>' +
        '<div class="lb__cap"><span class="n"></span><span class="t"></span></div>' +
      '</div>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector(".lb__img");
    lbN = lb.querySelector(".lb__cap .n");
    lbT = lb.querySelector(".lb__cap .t");
    lbCount = lb.querySelector(".lb__count");
    lb.querySelectorAll("[data-lb-close]").forEach(function (el) { el.addEventListener("click", closeLightbox); });
    lb.querySelector("[data-lb-prev]").addEventListener("click", function () { stepLightbox(-1); });
    lb.querySelector("[data-lb-next]").addEventListener("click", function () { stepLightbox(1); });
    // swipe on touch
    var px = null;
    var stage = lb.querySelector(".lb__stage");
    stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") px = e.clientX; }, { passive: true });
    stage.addEventListener("pointerup", function (e) {
      if (px === null) return;
      var dx = e.clientX - px; px = null;
      if (Math.abs(dx) > 40) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
    // capture phase so an open lightbox owns the keys before the overlay / filter handlers see them
    window.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") { e.stopPropagation(); closeLightbox(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); stepLightbox(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); stepLightbox(-1); }
    }, true);
  }

  // caption for one image: its figure's label + text. A strip shares one "fig.03–06" label, so
  // each photo in it gets its own number from that range.
  function captionFor(img) {
    var fig = img.closest("figure");
    var cap = fig && fig.querySelector("figcaption");
    var n = "", t = "";
    if (cap) {
      var nEl = cap.querySelector(".n, .g__fig");
      n = nEl ? nEl.textContent.trim() : "";
      var tEl = Array.prototype.filter.call(cap.children, function (c) { return c !== nEl; })[0];
      t = tEl ? tEl.textContent.trim() : "";
    }
    var strip = img.closest(".strip, .tiles");
    var m = /^(fig\.)(\d+)[–-](\d+)$/.exec(n);
    if (strip && m) {
      var i = Array.prototype.indexOf.call(strip.querySelectorAll("img"), img);
      var k = parseInt(m[2], 10) + i;
      if (k <= parseInt(m[3], 10)) n = m[1] + (k < 10 ? "0" + k : "" + k);
    }
    // a strip cell may carry its own caption (data-cap) for the carousel; the page keeps the shared one
    var cell = img.closest(".strip > div, .tiles > div");
    if (cell && cell.dataset.cap) t = cell.dataset.cap;
    return { n: n, t: t };
  }

  var lbToken = 0;
  function showLightbox(i) {
    lbIdx = (i + lbItems.length) % lbItems.length;
    var it = lbItems[lbIdx];
    // fade out, decode the next image off-screen, swap, fade in — never a blank stage (same as the city carousel)
    var my = ++lbToken;
    lb.classList.add("lb--swapping");
    var pre = new Image(); pre.src = it.src;
    (pre.decode ? pre.decode() : Promise.resolve()).then(function () {
      if (my !== lbToken) return;
      lbImg.src = it.src; lbImg.alt = it.alt;
      lb.classList.remove("lb--swapping");
    }, function () { if (my === lbToken) { lbImg.src = it.src; lbImg.alt = it.alt; lb.classList.remove("lb--swapping"); } });
    if (it.w && it.h) { lbImg.width = it.w; lbImg.height = it.h; }
    lbN.textContent = it.n;
    lbT.textContent = it.t;
    lbCount.textContent = (lbIdx + 1 < 10 ? "0" : "") + (lbIdx + 1) + " / " + (lbItems.length < 10 ? "0" : "") + lbItems.length;
    lb.classList.toggle("lb--single", lbItems.length < 2);
    // warm the neighbours so the step feels instant
    [1, -1].forEach(function (d) {
      var nx = lbItems[(lbIdx + d + lbItems.length) % lbItems.length];
      if (nx && nx.src !== it.src) { var im = new Image(); im.src = nx.src; }
    });
  }
  function stepLightbox(d) { if (lbItems.length > 1) showLightbox(lbIdx + d); }

  function openLightbox(items, i, originEl) {
    if (!lb) buildLightbox();
    lbItems = items;
    lbLastFocus = originEl;
    showLightbox(i);
    document.body.classList.add("lb-open");
    lb.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () { requestAnimationFrame(function () { lb.classList.add("open"); }); });
    var closeBtn = lb.querySelector(".lb__nav");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeLightbox() {
    if (!lb || !lb.classList.contains("open")) return;
    lb.classList.remove("open");
    document.body.classList.remove("lb-open");
    lb.setAttribute("aria-hidden", "true");
    if (lbLastFocus && lbLastFocus.focus) { try { lbLastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ---------- city carousel — one spread at full width; the ledger beside the text is its index ----------
     Prev / next links, the fifteen-segment rule and the ledger rows all turn to a city; arrow keys
     work while focus is inside the chapter; swipe on touch. The image is swapped only after it has
     decoded (a short fade out / in, never a pop). Clicking the image opens the lightbox on the full
     set at the current city. The 1024px renditions are prefetched once the carousel is near view. */
  function initCarousel(root) {
    if (!root) return;
    root.querySelectorAll(".chap--carousel").forEach(function (chap) {
      var car = chap.querySelector("[data-carousel]");
      var rows = Array.prototype.slice.call(chap.querySelectorAll(".ledger a[data-src]"));
      if (!car || !rows.length) return;
      var img = car.querySelector(".carousel__img"), capN = car.querySelector(".plate__cap .n"), capT = car.querySelector(".plate__cap .t");
      var prev = car.querySelector("[data-step='-1']"), next = car.querySelector("[data-step='1']"), pos = car.querySelector(".carousel__pos");
      var segs = Array.prototype.slice.call(car.querySelectorAll(".carousel__rule a"));
      var n = rows.length, idx = 0, token = 0;
      var two = function (k) { return (k < 10 ? "0" : "") + k; };

      function show(i, scroll) {
        idx = (i + n) % n;
        var row = rows[idx], my = ++token;
        rows.forEach(function (r, k) { r.classList.toggle("on", k === idx); });
        segs.forEach(function (a, k) { a.classList.toggle("on", k === idx); });
        var p = rows[(idx - 1 + n) % n], q = rows[(idx + 1) % n];
        prev.innerHTML = "(&larr;<span class=\"long\"> " + p.dataset.city.toLowerCase() + "</span>)"; prev.href = p.href;
        next.innerHTML = "(<span class=\"long\">" + q.dataset.city.toLowerCase() + " </span>&rarr;)"; next.href = q.href;
        pos.innerHTML = two(idx + 1) + " / " + two(n) + " · " + row.dataset.city.toLowerCase() + "<span class=\"long\"> · " + (row.dataset.cap.split(" · ")[1] || "").replace(" inventory", "") + "</span>";
        var im = new Image(); im.src = row.dataset.src;
        car.classList.add("is-swapping");
        (im.decode ? im.decode() : Promise.resolve()).then(function () {
          if (my !== token) return;
          img.src = row.dataset.src; img.alt = row.dataset.city;
          capN.textContent = row.dataset.fig; capT.textContent = row.dataset.cap;
          car.classList.remove("is-swapping"); row.classList.remove("err");
        }, function () { if (my === token) { car.classList.remove("is-swapping"); row.classList.add("err"); } });
        if (scroll) car.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      // autoplay: the spreads rotate while the carousel is in view; the pointer over the chapter
      // or keyboard focus inside it pauses; any manual step hands control to the reader for good
      var AUTO_MS = 4000, auto = null, inView = false, held = false, taken = false;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      function tick() { auto = null; if (!inView || held || taken || document.hidden) return; show(idx + 1); auto = setTimeout(tick, AUTO_MS); }
      function sync() {
        var run = inView && !held && !taken && !reduce && !document.hidden;
        if (run && auto === null) auto = setTimeout(tick, AUTO_MS);
        if (!run && auto !== null) { clearTimeout(auto); auto = null; }
        car.classList.toggle("is-auto", run);
      }
      function take() { taken = true; sync(); }
      chap.addEventListener("mouseenter", function () { held = true; sync(); });
      chap.addEventListener("mouseleave", function () { held = false; sync(); });
      chap.addEventListener("focusin", function () { held = true; sync(); });
      chap.addEventListener("focusout", function (e) { if (!chap.contains(e.relatedTarget)) { held = false; sync(); } });
      document.addEventListener("visibilitychange", sync);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { threshold: 0.4 }).observe(car);
      }
      prev.addEventListener("click", function (e) { e.preventDefault(); take(); show(idx - 1); });
      next.addEventListener("click", function (e) { e.preventDefault(); take(); show(idx + 1); });
      segs.forEach(function (a, k) { a.addEventListener("click", function (e) { e.preventDefault(); take(); show(k); }); });
      rows.forEach(function (r, k) { r.addEventListener("click", function (e) { e.preventDefault(); take(); show(k, true); }); });
      chap.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); take(); show(idx + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); take(); show(idx - 1); }
      });
      // swipe on touch
      var px = null, box = car.querySelector(".plate__img");
      box.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") px = e.clientX; }, { passive: true });
      box.addEventListener("pointerup", function (e) {
        if (px === null) return;
        var dx = e.clientX - px; px = null;
        if (Math.abs(dx) > 40) { e.preventDefault(); take(); show(dx < 0 ? idx + 1 : idx - 1); box.dataset.swiped = "1"; }
      });
      // the image opens the lightbox on the full set, at the current city
      var items = rows.map(function (row) {
        return { src: row.dataset.full || row.dataset.src, alt: row.dataset.city, w: row.dataset.w, h: row.dataset.h, n: row.dataset.fig, t: row.dataset.cap };
      });
      box.classList.add("lb-src");
      box.setAttribute("tabindex", "0");
      box.setAttribute("role", "button");
      box.setAttribute("aria-label", "open the city spreads");
      function openSet() { if (box.dataset.swiped) { delete box.dataset.swiped; return; } take(); openLightbox(items, idx, box); }
      box.addEventListener("click", openSet);
      box.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSet(); } });
      // prefetch the renditions once the carousel is near the viewport
      function prefetch() { rows.forEach(function (row) { var im = new Image(); im.src = row.dataset.src; }); }
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (en) {
          if (en.some(function (e) { return e.isIntersecting; })) { prefetch(); io.disconnect(); }
        }, { rootMargin: "300px" });
        io.observe(car);
      } else { prefetch(); }
      show(0);
    });
  }

  /* ---------- layer stack — registered drawings of one ground, built up a layer at a time ----------
     Every frame contains the ones before it, so fading the next frame in over the last reads as a
     layer being drawn. The stack builds itself once: when it scrolls into view and the frames have
     decoded, the whole dissolves to the first layer and the layers come back one a second, ending on
     the whole again. The key under it, the arrow keys and a swipe step it by hand, and any of those
     ends the build for good. Clicking the stage opens the lightbox on the frames at the current
     layer. Reduced motion: no build, the whole stands and the key steps it. Without JS: the last
     frame and its caption. */
  function initStack(root) {
    if (!root) return;
    root.querySelectorAll("[data-stack]").forEach(function (st) {
      var layers = Array.prototype.slice.call(st.querySelectorAll(".stack__stage > img"));
      var keys = Array.prototype.slice.call(st.querySelectorAll(".stack__key a"));
      var stage = st.querySelector(".stack__stage"), capN = st.querySelector(".plate__cap .n"), capT = st.querySelector(".plate__cap .t");
      var n = layers.length;
      if (n < 2 || !stage) return;
      var m = /^(fig\.)(\d+)/.exec(st.dataset.fig || ""), start = m ? parseInt(m[2], 10) : 0;
      var idx = n - 1, taken = false, built = false, auto = null, capTimer = null;
      var fig = function (k) { var v = start + k; return m ? m[1] + (v < 10 ? "0" : "") + v : (st.dataset.fig || ""); };
      var STEP_MS = 1000;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      st.classList.add("stack--js");

      function show(i) {
        idx = Math.max(0, Math.min(n - 1, i));
        layers.forEach(function (im, k) { im.classList.toggle("on", k <= idx); });
        keys.forEach(function (a, k) {
          a.classList.toggle("done", k <= idx); a.classList.toggle("on", k === idx);
          if (k === idx) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
        // the caption follows the layer: fade the old line out, swap, fade in
        st.classList.add("is-swapping");
        if (capTimer) clearTimeout(capTimer);
        capTimer = setTimeout(function () {
          if (m) capN.textContent = fig(idx);
          capT.textContent = layers[idx].dataset.cap || "";
          st.classList.remove("is-swapping");
        }, reduce ? 0 : 180);
      }
      function tick() {
        auto = null;
        if (taken || idx >= n - 1) { st.classList.remove("is-auto"); return; }
        if (document.hidden) { auto = setTimeout(tick, STEP_MS); return; }   // wait for the tab
        show(idx + 1);
        auto = setTimeout(tick, STEP_MS);
      }
      function take() { taken = true; if (auto !== null) { clearTimeout(auto); auto = null; } st.classList.remove("is-auto"); }
      function load() { layers.forEach(function (im) { im.loading = "eager"; }); }
      function build() {
        if (built || taken || reduce) return;
        built = true;
        load();
        Promise.all(layers.map(function (im) { return im.decode ? im.decode().catch(function () {}) : Promise.resolve(); })).then(function () {
          if (taken) return;
          st.classList.add("is-auto");
          auto = setTimeout(function () { show(0); auto = setTimeout(tick, STEP_MS + 200); }, 500);
        });
      }
      if ("IntersectionObserver" in window) {
        var near = new IntersectionObserver(function (en) {
          if (en.some(function (e) { return e.isIntersecting; })) { load(); near.disconnect(); }
        }, { rootMargin: "400px" });
        near.observe(st);
        var seen = new IntersectionObserver(function (en) {
          if (en.some(function (e) { return e.isIntersecting; })) { build(); seen.disconnect(); }
        }, { threshold: 0.45 });
        seen.observe(stage);
      } else { load(); }

      keys.forEach(function (a, k) { a.addEventListener("click", function (e) { e.preventDefault(); take(); show(k); }); });
      st.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); take(); show(idx + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); take(); show(idx - 1); }
      });
      // swipe on touch steps a layer
      var px = null;
      stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") px = e.clientX; }, { passive: true });
      stage.addEventListener("pointerup", function (e) {
        if (px === null) return;
        var dx = e.clientX - px; px = null;
        if (Math.abs(dx) > 40) { e.preventDefault(); take(); show(dx < 0 ? idx + 1 : idx - 1); stage.dataset.swiped = "1"; }
      });
      // the stage opens the lightbox on the frames, at the current layer
      var items = layers.map(function (im, k) {
        return { src: im.src, alt: im.alt, w: im.getAttribute("width"), h: im.getAttribute("height"), n: fig(k), t: im.dataset.cap || "" };
      });
      stage.classList.add("lb-src");
      stage.setAttribute("tabindex", "0");
      stage.setAttribute("role", "button");
      stage.setAttribute("aria-label", "open the layers");
      function openSet() { if (stage.dataset.swiped) { delete stage.dataset.swiped; return; } take(); openLightbox(items, idx, stage); }
      stage.addEventListener("click", openSet);
      stage.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSet(); } });
      show(n - 1);
    });
  }
  /* ---------- map swap — one ground, asked many questions ----------
     Every frame is the same registered base under a different overlay, so the stage cross-fades
     and the index beside it says which question is up. The reader steps; the only motion the page
     makes on its own is an opening sweep through the band openers, ending on the composite, which
     is where the set rests. Frames load as they are reached (a set is twenty-odd maps), and a step
     waits for its frame to decode so the stage never goes blank. */
  function initSwap(root) {
    if (!root) return;
    root.querySelectorAll("[data-swap]").forEach(function (sw) {
      var frames = Array.prototype.slice.call(sw.querySelectorAll(".swap__stage > img"));
      var keys = Array.prototype.slice.call(sw.querySelectorAll(".swap__key a"));
      var stage = sw.querySelector(".swap__stage");
      var capN = sw.querySelector(".plate__cap .n"), capT = sw.querySelector(".plate__cap .t");
      var pos = sw.querySelector(".swap__pos");
      var prev = sw.querySelector("[data-step='-1']"), next = sw.querySelector("[data-step='1']");
      var n = frames.length;
      if (n < 2 || !stage) return;
      var idx = n - 1, taken = false, auto = null, token = 0, capTimer = null;
      var STEP_MS = 760;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var two = function (k) { return (k < 10 ? "0" : "") + k; };
      sw.classList.add("swap--js");

      // the sweep samples the set: the first map of every band, then the composite
      var opens = keys.map(function (a, k) {
        return a.closest(".swap__grp").querySelector(".swap__key a") === a ? k : -1;
      }).filter(function (k) { return k >= 0; });
      if (opens[opens.length - 1] !== n - 1) opens.push(n - 1);

      function want(i) {   // pull a frame in, and the ones on either side of it
        for (var k = Math.max(0, i - 1); k <= Math.min(n - 1, i + 1); k++) frames[k].loading = "eager";
      }
      function show(i) {
        i = Math.max(0, Math.min(n - 1, i));
        var im = frames[i], my = ++token;
        want(i);
        keys.forEach(function (a, k) {
          a.classList.toggle("on", k === i);
          if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
        sw.classList.add("is-swapping");
        (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () {
          if (my !== token) return;   // the reader moved on while this frame loaded
          idx = i;
          frames.forEach(function (f, k) { f.classList.toggle("on", k === i); });
          var p = frames[(i - 1 + n) % n], q = frames[(i + 1) % n];
          prev.href = p.dataset.full; next.href = q.dataset.full;
          prev.innerHTML = "(&larr;<span class=\"long\"> " + p.dataset.name + "</span>)";
          next.innerHTML = "(<span class=\"long\">" + q.dataset.name + " </span>&rarr;)";
          pos.textContent = two(i + 1) + " / " + two(n);
          if (capTimer) clearTimeout(capTimer);
          capTimer = setTimeout(function () {
            capN.textContent = im.dataset.fig || "";
            capT.textContent = im.dataset.cap || "";
            sw.classList.remove("is-swapping");
          }, reduce ? 0 : 150);
        });
      }
      function step(d) { show((idx + d + n) % n); }
      function take() { taken = true; if (auto !== null) { clearTimeout(auto); auto = null; } sw.classList.remove("is-auto"); }
      function sweep() {
        if (taken || reduce) return;
        var k = 0;
        opens.forEach(function (i) { want(i); });
        sw.classList.add("is-auto");
        (function tick() {
          auto = null;
          if (taken || k >= opens.length) { sw.classList.remove("is-auto"); return; }
          if (document.hidden) { auto = setTimeout(tick, STEP_MS); return; }   // wait for the tab
          show(opens[k++]);
          auto = setTimeout(tick, STEP_MS);
        })();
      }
      if ("IntersectionObserver" in window) {
        var near = new IntersectionObserver(function (en) {
          if (en.some(function (e) { return e.isIntersecting; })) { want(n - 1); opens.forEach(function (i) { want(i); }); near.disconnect(); }
        }, { rootMargin: "400px" });
        near.observe(sw);
        var seen = new IntersectionObserver(function (en) {
          if (en.some(function (e) { return e.isIntersecting; })) { sweep(); seen.disconnect(); }
        }, { threshold: 0.35 });
        seen.observe(stage);
      } else { want(n - 1); }

      keys.forEach(function (a, k) { a.addEventListener("click", function (e) { e.preventDefault(); take(); show(k); }); });
      [prev, next].forEach(function (a) {
        a.addEventListener("click", function (e) { e.preventDefault(); take(); step(+a.dataset.step); });
      });
      sw.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); take(); step(1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); take(); step(-1); }
      });
      var px = null;
      stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") px = e.clientX; }, { passive: true });
      stage.addEventListener("pointerup", function (e) {
        if (px === null) return;
        var dx = e.clientX - px; px = null;
        if (Math.abs(dx) > 40) { e.preventDefault(); take(); step(dx < 0 ? 1 : -1); stage.dataset.swiped = "1"; }
      });
      // the stage opens the spreads themselves, at the map the reader is on: the legend is readable there
      var items = frames.map(function (f) {
        return { src: f.dataset.full, alt: f.alt, w: f.dataset.w, h: f.dataset.h, n: f.dataset.fig, t: f.dataset.cap || "" };
      });
      stage.classList.add("lb-src");
      stage.setAttribute("tabindex", "0");
      stage.setAttribute("role", "button");
      stage.setAttribute("aria-label", "open the spread this map came from");
      function openSet() { if (stage.dataset.swiped) { delete stage.dataset.swiped; return; } take(); openLightbox(items, idx, stage); }
      stage.addEventListener("click", openSet);
      stage.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSet(); } });
      show(n - 1);
    });
  }
  /* ---------- compare — one question asked of several places at once ----------
     Every window holds the same ordered frames; the key steps all of them together, so the row of
     places is the constant and the question is what moves. One sweep through the questions when the
     row first comes into view, then the reader has it. A window opens its own place's set in the
     lightbox, at the question currently up. */
  function initCompare(root) {
    if (!root) return;
    root.querySelectorAll("[data-compare]").forEach(function (cp) {
      var keys = Array.prototype.slice.call(cp.querySelectorAll(".compare__key a"));
      var stages = Array.prototype.slice.call(cp.querySelectorAll(".compare__stage"));
      var capN = cp.querySelector(".plate__cap .n"), capT = cp.querySelector(".plate__cap .t");
      var n = keys.length;
      if (n < 2 || !stages.length) return;
      cp.style.setProperty("--cmp-n", stages.length);
      var idx = 0, taken = false, auto = null, capTimer = null;
      var STEP_MS = 1100;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // the shared caption belongs to the step; the per-frame captions live in the lightbox
      var caps = keys.map(function (a, k) {
        var f = stages[0].children[k];
        return { n: a.dataset.fig || (f ? f.dataset.fig : ""), t: a.dataset.cap || (f ? f.dataset.cap : "") };
      });
      cp.classList.add("compare--js");

      function show(i) {
        idx = Math.max(0, Math.min(n - 1, i));
        stages.forEach(function (st) {
          Array.prototype.forEach.call(st.children, function (im, k) { im.classList.toggle("on", k === idx); });
        });
        keys.forEach(function (a, k) {
          a.classList.toggle("on", k === idx);
          if (k === idx) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
        cp.classList.add("is-swapping");
        if (capTimer) clearTimeout(capTimer);
        capTimer = setTimeout(function () {
          capN.textContent = caps[idx].n;
          capT.textContent = caps[idx].t;
          cp.classList.remove("is-swapping");
        }, reduce ? 0 : 150);
      }
      function take() { taken = true; if (auto !== null) { clearTimeout(auto); auto = null; } }
      function load() {
        stages.forEach(function (st) { Array.prototype.forEach.call(st.children, function (im) { im.loading = "eager"; }); });
      }
      function sweep() {
        if (taken || reduce) return;
        var k = 1;
        (function tick() {
          auto = null;
          if (taken || k >= n) return;
          if (document.hidden) { auto = setTimeout(tick, STEP_MS); return; }   // wait for the tab
          show(k++);
          auto = setTimeout(tick, STEP_MS);
        })();
      }
      if ("IntersectionObserver" in window) {
        var near = new IntersectionObserver(function (en) {
          if (en.some(function (e) { return e.isIntersecting; })) { load(); near.disconnect(); }
        }, { rootMargin: "400px" });
        near.observe(cp);
        var seen = new IntersectionObserver(function (en) {
          if (en.some(function (e) { return e.isIntersecting; })) { setTimeout(sweep, 700); seen.disconnect(); }
        }, { threshold: 0.3 });
        seen.observe(cp);
      } else { load(); }

      keys.forEach(function (a, k) { a.addEventListener("click", function (e) { e.preventDefault(); take(); show(k); }); });
      cp.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); take(); show(idx + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); take(); show(idx - 1); }
      });
      // each window opens its own place, at the question currently up
      stages.forEach(function (st) {
        var items = Array.prototype.map.call(st.children, function (im) {
          return { src: im.dataset.full, alt: im.alt, w: im.dataset.w, h: im.dataset.h, n: im.dataset.fig, t: im.dataset.cap || "" };
        });
        var px = null;
        st.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") px = e.clientX; }, { passive: true });
        st.addEventListener("pointerup", function (e) {
          if (px === null) return;
          var dx = e.clientX - px; px = null;
          if (Math.abs(dx) > 40) { e.preventDefault(); take(); show(dx < 0 ? idx + 1 : idx - 1); st.dataset.swiped = "1"; }
        });
        st.classList.add("lb-src");
        st.setAttribute("tabindex", "0");
        st.setAttribute("role", "button");
        st.setAttribute("aria-label", "open every question for this place");
        function openSet() { if (st.dataset.swiped) { delete st.dataset.swiped; return; } take(); openLightbox(items, idx, st); }
        st.addEventListener("click", openSet);
        st.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openSet(); } });
      });
      show(0);
    });
  }
  function initLightbox(root) {
    if (!root) return;
    var imgs = Array.prototype.slice.call(root.querySelectorAll(".plate__img img, .strip img, .tiles img, .g__frame img"))
      .filter(function (img) { return !img.closest("[data-carousel], [data-stack], [data-swap], [data-compare]"); }); // the carousel, the layer stack and the map swap register their own sets
    if (!imgs.length) return;
    var items = imgs.map(function (img) {
      var c = captionFor(img);
      // a tile shows a small file and names the full one (data-full, with its own size)
      return { src: img.dataset.full || img.currentSrc || img.src, alt: img.alt || c.t, w: img.dataset.w || img.getAttribute("width"), h: img.dataset.h || img.getAttribute("height"), n: c.n, t: c.t };
    });
    imgs.forEach(function (img, i) {
      var box = img.closest(".plate__img, .strip > div, .tiles > div, .g__frame") || img;
      box.classList.add("lb-src");
      box.setAttribute("tabindex", "0");
      box.setAttribute("role", "button");
      box.setAttribute("aria-label", "open image " + (i + 1) + " of " + imgs.length);
      box.addEventListener("click", function () { openLightbox(items, i, box); });
      box.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(items, i, box); }
      });
    });
  }
  /* ---------- thoughts: the wall ----------
     Anyone can post; nobody logs in. Posts come from the worker (data-api) and are merged with the
     markdown entries already on the page, newest first. Reading is open; writing is not — the
     composer stays hidden until the owner key is entered, and the worker refuses every write without
     it. The owner key, typed once via (key) and kept in localStorage,
     marks posts as Raghav's and opens the board for editing — the worker checks it, the page only
     remembers it.
     The board is a free canvas on desktop: a note that has been placed (worker: /layout/<id>) sits at
     its own x/y/width; every other note packs itself into the free space, newest first, top-left.
     With the key a note drags, scales from its corner (the type scales with the width), comes to the
     front when touched, and can be unpinned back into the flow; the composer takes images, which are
     downscaled here before they go up. Under 820px the notes keep the CSS-columns flow. */
  function initWall() {
    var wall = document.querySelector("[data-wall]");
    if (!wall || !wall.dataset.api) return;
    var api = wall.dataset.api.replace(/\/$/, "");
    var form = document.querySelector("[data-composer]"), msg = form && form.querySelector(".composer__msg");
    var keyLink = document.querySelector("[data-owner-key]");
    var key = ""; try { key = localStorage.getItem("thoughts-key") || ""; } catch (e) {}
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
    var day = function (ms) {
      var d = new Date(ms);
      return d.getDate() + " " + d.toLocaleString("en-GB", { month: "long" }).toLowerCase() + " " + d.getFullYear();
    };
    var NOTE_W = 217, GAP = 35, MIN_W = 140, MAX_W = 630;   // the flow width (matches .board columns), the gap, the scale limits
    var layout = {}, maxZ = 0;                                // id -> {x, y, w, z}, from the worker
    var notes = {};                                           // id -> the thought as the worker has it
    var free = window.matchMedia("(min-width: 718px)");      // the free canvas; below it, columns
    var idOf = function (art) { return art.dataset.id; };
    var imgUrl = function (id) { return api + "/images/" + id; };

    function render(t) {
      notes[t.id] = t;
      var art = document.createElement("article");
      art.className = "thought thought--live" + (t.owner ? " thought--owner" : "");
      art.dataset.created = t.created; art.dataset.id = t.id;
      var paras = String(t.body || "").split(/\n{2,}/).filter(Boolean).map(function (p) { return "<p>" + esc(p).replace(/\n/g, "<br />") + "</p>"; }).join("");
      var imgs = (t.images || []).map(function (id) { return '<img src="' + imgUrl(id) + '" alt="" draggable="false" />'; }).join("");
      art.innerHTML = (imgs ? '<div class="thought__imgs">' + imgs + "</div>" : "") +
        (t.title ? '<h2 class="thought__title">' + esc(t.title) + "</h2>" : "") +
        (paras ? '<div class="thought__body">' + paras + "</div>" : "") +
        '<span class="thought__date">' + day(t.created) + '<span class="thought__by"> · ' + esc(t.owner ? "raghav" : (t.name || "someone")) + "</span></span>";
      tools(art);
      return art;
    }
    // the owner's handles on a note: (delete) on live posts, (unpin) on a placed note, the corner grip
    function tools(art) {
      var old = art.querySelector(".thought__tools"); if (old) old.remove();
      var grip = art.querySelector(".thought__grip"); if (grip) grip.remove();
      if (!key) return;
      var html = "";
      if (art.classList.contains("thought--live")) html += '<a class="thought__del" href="#" data-edit>(edit)</a><a class="thought__del" href="#" data-del>(delete)</a>';
      if (layout[idOf(art)]) html += '<a class="thought__del" href="#" data-unpin>(unpin)</a>';
      art.insertAdjacentHTML("beforeend", '<span class="thought__tools">' + html + '</span><span class="thought__grip" data-grip aria-hidden="true"></span>');
    }
    // a note shows its first lines; one that runs longer opens in place on a click (a link still works)
    function clip(art) {
      var body = art.querySelector(".thought__body"); if (!body) return;
      art.classList.toggle("is-clipped", body.scrollHeight > body.clientHeight + 2);
    }
    var swallowClick = false; // the click that ends a drag is not a tap
    wall.addEventListener("click", function (e) {
      if (swallowClick) { swallowClick = false; e.preventDefault(); return; }
      if (e.target.closest("a")) return;
      var img = e.target.closest(".thought__imgs img");
      if (img) {
        // the note's images in the lightbox
        var art0 = img.closest(".thought"), all = Array.prototype.slice.call(art0.querySelectorAll(".thought__imgs img"));
        var t = art0.querySelector(".thought__title"), title = t ? t.textContent : "";
        openLightbox(all.map(function (im, i) { return { src: im.src, alt: title || "image " + (i + 1), n: "", t: title }; }), all.indexOf(img), img);
        return;
      }
      var art = e.target.closest(".thought"); if (!art || art.classList.contains("is-editing")) return;
      zoom(art);
    });

    /* Opening a note: the same element goes fixed and square, scaled from where it sat, so it reads
       as the note growing rather than a panel arriving. The scrim, Escape and a second click close
       it, and the note goes back to the board exactly where it was. */
    var zoomed = null, scrim = null, zoomFocus = null, zoomStyle = "", zoomAnim = null;
    // the house curve is so front-loaded that a grow reads as a jump; this one lets it be seen
    var MORPH = 420, EASE = "cubic-bezier(.32,.72,.32,1)";
    function closeZoom() {
      if (!zoomed) return;
      var art = zoomed; zoomed = null;
      var from = art.getBoundingClientRect();
      art.classList.remove("is-zoomed");
      art.setAttribute("style", zoomStyle);             // back to the width and spot it had
      morph(art, from);
      if (scrim) scrim.classList.remove("on");
      document.body.classList.remove("note-open");
      clip(art);
      if (zoomFocus && zoomFocus.focus) zoomFocus.focus();
      zoomFocus = null;
    }
    // grow (or shrink) the note from where it was to where it now is. The Web Animations API runs
    // this off its own timeline, so it does not fight the note's own transition or its inline styles.
    function morph(art, from) {
      var to = art.getBoundingClientRect();
      if (!to.width || !from.width || !art.animate) return;
      var sx = from.width / to.width, sy = from.height / to.height;
      var dx = from.left + from.width / 2 - (to.left + to.width / 2);
      var dy = from.top + from.height / 2 - (to.top + to.height / 2);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < .01) return;
      if (zoomAnim) zoomAnim.cancel();
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      zoomAnim = art.animate(
        [{ transform: "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")" }, { transform: "none" }],
        { duration: reduce ? 0 : MORPH, easing: EASE }
      );
    }
    function zoom(art) {
      if (zoomed === art) return closeZoom();
      if (zoomed) closeZoom();
      if (!scrim) {
        scrim = document.createElement("div");
        scrim.className = "board__scrim";
        scrim.addEventListener("click", closeZoom);
        document.body.appendChild(scrim);
      }
      zoomFocus = document.activeElement;
      var from = art.getBoundingClientRect();
      // a placed note carries its width, spot and --zoom inline, and inline beats the zoomed rule
      zoomStyle = art.getAttribute("style") || "";
      // a placed note carries its width, spot, stacking and --zoom inline, and inline beats the
      // stylesheet — the z-index especially, which otherwise leaves the card under the scrim
      art.style.width = ""; art.style.height = ""; art.style.left = ""; art.style.top = "";
      art.style.zIndex = ""; art.style.transform = ""; art.style.transition = "";
      art.style.removeProperty("--zoom");
      art.classList.add("is-zoomed");
      art.classList.remove("is-clipped");
      morph(art, from);
      scrim.offsetWidth; scrim.classList.add("on");
      document.body.classList.add("note-open");
      zoomed = art;
      art.setAttribute("tabindex", "-1");
      art.focus({ preventScroll: true });
    }
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && zoomed && !document.body.classList.contains("lb-open")) closeZoom();
    });
    wall.querySelectorAll(".thought").forEach(clip);
    function place(art) {
      // newest first: before the first entry that is older
      var c = Number(art.dataset.created);
      var rows = Array.prototype.slice.call(wall.querySelectorAll(".thought"));
      var next = rows.filter(function (r) { return Number(r.dataset.created) < c; })[0];
      art.classList.add("is-arriving");
      wall.insertBefore(art, next || null);
      clip(art);
      art.querySelectorAll("img").forEach(function (im) { if (!im.complete) im.addEventListener("load", schedule); });
      var empty = wall.querySelector("[data-empty]"); if (empty) empty.remove();
    }
    // tells the graph view (graph.js) what the board now holds: after the load and every post, edit, delete
    function announce() {
      var list = Object.keys(notes).map(function (id) { return notes[id]; });
      document.dispatchEvent(new CustomEvent("thoughts:loaded", { detail: { thoughts: list, owner: !!key } }));
    }
    function load() {
      // every page, not only the newest hundred (thoughts-fetch.js)
      var all = window.fetchAllThoughts ? window.fetchAllThoughts(api)
        : fetch(api + "/thoughts?limit=100").then(function (r) { return r.json(); });
      all.then(function (j) {
        // layouts are stored at the site's first size; the site is drawn at 87.5% of it since 2026-10-11
        layout = {}; var J = j.layout || {};
        Object.keys(J).forEach(function (id) { var L = J[id]; layout[id] = { x: L.x * .875, y: L.y * .875, w: L.w * .875, z: L.z }; });
        Object.keys(layout).forEach(function (id) { maxZ = Math.max(maxZ, layout[id].z || 0); });
        (j.thoughts || []).forEach(function (t) { if (!wall.querySelector('[data-id="' + t.id + '"]')) place(render(t)); else notes[t.id] = t; });
        wall.querySelectorAll(".thought").forEach(tools);
        relayout(); announce();
      }).catch(function () { relayout(); });
    }

    /* the board: pinned notes at their spot, the rest packed into the free space */
    var zoomFor = function (w) { return Math.sqrt(w / NOTE_W); };
    function size(art, w) { art.style.width = w + "px"; art.style.setProperty("--zoom", zoomFor(w).toFixed(3)); }
    function freeY(x, w, h, placed) {
      // the highest y at which a w×h box at x clears every placed rect, GAP included
      var y = 0, hits = placed.filter(function (r) { return r.x < x + w + GAP && x < r.x + r.w + GAP; }), moved = true;
      while (moved) {
        moved = false;
        for (var i = 0; i < hits.length; i++) {
          var r = hits[i];
          if (r.y < y + h + GAP && y < r.y + r.h + GAP) { y = r.y + r.h + GAP; moved = true; }
        }
      }
      return y;
    }
    var raf = 0;
    function schedule() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; relayout(); }); }
    function relayout() {
      if (drag && drag.moved) return; // the note in hand settles first; onUp lays out again
      var notes = Array.prototype.slice.call(wall.querySelectorAll(".thought"));
      if (!free.matches) {
        wall.classList.remove("board--free", "is-laid"); wall.style.height = "";
        notes.forEach(function (art) { art.style.cssText = ""; art.classList.remove("is-pinned"); });
        return;
      }
      wall.classList.add("board--free");
      var W = wall.clientWidth, placed = [], bottom = 0;
      notes.forEach(function (art) {
        if (art.classList.contains("is-zoomed")) return;
        var L = layout[idOf(art)];
        if (!L) { art.classList.remove("is-pinned"); art.style.zIndex = ""; if (art !== (drag && drag.art)) size(art, NOTE_W); return; }
        var w = Math.min(L.w, W); size(art, w);
        var x = Math.max(0, Math.min(L.x, W - w)), y = Math.max(0, L.y);
        art.style.left = x + "px"; art.style.top = y + "px"; art.style.zIndex = L.z || 1;
        art.classList.add("is-pinned");
        var h = art.offsetHeight; placed.push({ x: x, y: y, w: w, h: h }); bottom = Math.max(bottom, y + h);
      });
      var cols = Math.max(1, Math.floor((W + GAP) / (NOTE_W + GAP))), colX = [];
      for (var i = 0; i < cols; i++) colX.push(i * (NOTE_W + GAP));
      notes.forEach(function (art) {
        if (layout[idOf(art)] || art.classList.contains("is-zoomed")) return;
        var h = art.offsetHeight, best = null;
        colX.forEach(function (x) { var y = freeY(x, NOTE_W, h, placed); if (!best || y < best.y - 0.5) best = { x: x, y: y }; });
        art.style.left = best.x + "px"; art.style.top = best.y + "px";
        placed.push({ x: best.x, y: best.y, w: NOTE_W, h: h }); bottom = Math.max(bottom, best.y + h);
      });
      wall.style.height = (bottom + 24) + "px";
      // moves ease from the second layout on; a note that has just arrived takes its spot without easing
      requestAnimationFrame(function () { wall.classList.add("is-laid"); notes.forEach(function (art) { art.classList.remove("is-arriving"); }); });
    }
    free.addEventListener ? free.addEventListener("change", schedule) : free.addListener(schedule);
    window.addEventListener("resize", schedule);
    relayout();

    /* moving and scaling, with the key */
    var drag = null;
    function savePos(id) {
      var L = layout[id];
      fetch(api + "/layout/" + id, { method: "PUT", headers: { "Content-Type": "application/json", "X-Owner-Key": key }, body: JSON.stringify({ x: L.x / .875, y: L.y / .875, w: L.w / .875, z: L.z }) })
        .then(function (r) { if (!r.ok) throw 0; })
        .catch(function () { if (msg) msg.textContent = "that move did not save"; });
    }
    function pin(art) {
      var id = idOf(art), L = layout[id] || {};
      layout[id] = { x: parseFloat(art.style.left) || 0, y: parseFloat(art.style.top) || 0, w: art.offsetWidth, z: L.z || ++maxZ };
      tools(art);
      savePos(id);
    }
    wall.addEventListener("pointerdown", function (e) {
      if (!key || !free.matches || e.button !== 0) return;
      var art = e.target.closest(".thought");
      if (!art || e.target.closest("a") || art.classList.contains("is-zoomed") || art.classList.contains("is-editing")) return;
      e.preventDefault(); // no text selection or image drag while a note is in hand
      drag = { art: art, id: idOf(art), mode: e.target.closest("[data-grip]") ? "scale" : "move", sx: e.clientX, sy: e.clientY,
               ox: parseFloat(art.style.left) || 0, oy: parseFloat(art.style.top) || 0, ow: art.offsetWidth, moved: false, ptr: e.pointerId };
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
      document.addEventListener("pointercancel", onUp);
    });
    function onMove(e) {
      if (!drag || e.pointerId !== drag.ptr) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < 4) return;
        drag.moved = true;
        drag.art.classList.add("is-dragging");
        drag.art.style.zIndex = maxZ + 1;
      }
      var W = wall.clientWidth;
      if (drag.mode === "move") {
        // anywhere on the board, and the board is the page inside its gutter: a note stays whole
        // and inside it, and downward is open — the board grows to whatever it is given
        var w = drag.art.offsetWidth;
        drag.art.style.left = Math.max(0, Math.min(drag.ox + dx, W - w)) + "px";
        drag.art.style.top = Math.max(0, drag.oy + dy) + "px";
      } else {
        size(drag.art, Math.max(MIN_W, Math.min(drag.ow + dx, MAX_W, W - drag.ox)));
      }
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.ptr) return;
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      var d = drag; drag = null;
      d.art.classList.remove("is-dragging");
      if (!d.moved) return;
      swallowClick = true; setTimeout(function () { swallowClick = false; }, 0);
      if (d.mode === "move" || !layout[d.id]) layout[d.id] = { x: 0, y: 0, w: 0, z: ++maxZ };
      pin(d.art);
      clip(d.art);
      relayout();
    }
    wall.addEventListener("click", function (e) {
      var a = e.target.closest("[data-unpin]"); if (!a) return;
      e.preventDefault();
      var art = a.closest(".thought"), id = idOf(art);
      delete layout[id]; tools(art); relayout();
      fetch(api + "/layout/" + id, { method: "DELETE", headers: { "X-Owner-Key": key } }).catch(function () {});
    });

    /* the composer */
    var picks = [];  // {blob, url} — images chosen, downscaled, not yet posted
    var pickLabel = form && form.querySelector("[data-pick]"), pickInput = pickLabel && pickLabel.querySelector("input"), imgsBox = form && form.querySelector("[data-imgs]");
    function shrink(file) {
      // the long edge to 1600px, JPEG at .85 — a gif that is small enough goes up as it is
      if (file.type === "image/gif" && file.size < 1200000) return Promise.resolve(file);
      return new Promise(function (resolve, reject) {
        var url = URL.createObjectURL(file), im = new Image();
        im.onload = function () {
          URL.revokeObjectURL(url);
          var s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
          var c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
          var ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(im, 0, 0, c.width, c.height);
          c.toBlob(function (b) { b ? resolve(b) : reject(); }, "image/jpeg", 0.85);
        };
        im.onerror = function () { URL.revokeObjectURL(url); reject(); };
        im.src = url;
      });
    }
    function showPicks() {
      if (!imgsBox) return;
      imgsBox.innerHTML = picks.map(function (p, i) { return '<span class="composer__thumb"><img src="' + p.url + '" alt="" /><a href="#" data-rm="' + i + '">(×)</a></span>'; }).join("");
      form.body.required = !picks.length;
    }
    if (pickInput) {
      pickInput.addEventListener("change", function () {
        Array.prototype.slice.call(pickInput.files).slice(0, 6 - picks.length).forEach(function (f) {
          shrink(f).then(function (b) { picks.push({ blob: b, url: URL.createObjectURL(b) }); showPicks(); }, function () { msg.textContent = "could not read " + f.name; });
        });
        pickInput.value = "";
      });
      imgsBox.addEventListener("click", function (e) {
        var a = e.target.closest("[data-rm]"); if (!a) return;
        e.preventDefault(); URL.revokeObjectURL(picks[a.dataset.rm].url); picks.splice(a.dataset.rm, 1); showPicks();
      });
    }
    function upload(p) {
      return fetch(api + "/images", { method: "POST", headers: { "Content-Type": p.blob.type, "X-Owner-Key": key }, body: p.blob })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "upload failed"); return j.id; }); });
    }
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!key) return;
        var body = form.body.value.trim(); if (!body && !picks.length) return;
        var payload = { body: body, title: form.title.value.trim() };
        form.classList.add("is-busy"); msg.textContent = picks.length ? "sending the images…" : "";
        // the images go up one by one, then the note that carries them
        picks.reduce(function (chain, p) { return chain.then(function (ids) { return upload(p).then(function (id) { return ids.concat(id); }); }); }, Promise.resolve([]))
          .then(function (ids) {
            if (ids.length) payload.images = ids;
            return fetch(api + "/thoughts", { method: "POST", headers: { "Content-Type": "application/json", "X-Owner-Key": key }, body: JSON.stringify(payload) })
              .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); });
          })
          .then(function (res) {
            form.classList.remove("is-busy");
            if (!res.ok) { msg.textContent = res.j.error || "that did not go through"; return; }
            var art = render(res.j.thought); place(art); art.classList.add("in"); relayout(); announce();
            form.body.value = ""; form.title.value = ""; msg.textContent = "posted.";
            picks.forEach(function (p) { URL.revokeObjectURL(p.url); }); picks = []; showPicks();
          })
          .catch(function (err) { form.classList.remove("is-busy"); msg.textContent = (err && err.message) || "that did not go through"; });
      });
    }

    /* editing a note in place: the note becomes a small form over its own text, saves with PUT and
       renders again from what the worker returns. Only live notes — a markdown entry is a file. */
    function edit(art) {
      var t = notes[idOf(art)]; if (!t || art.classList.contains("is-editing")) return;
      var keep = art.innerHTML, imgs = (t.images || []).slice();
      var adds = [];  // {blob, url} chosen during this edit, uploaded on save
      art.classList.add("is-editing");
      function draw() {
        art.innerHTML =
          '<div class="edit__imgs">' + imgs.map(function (id) {
            return '<span class="edit__thumb"><img src="' + imgUrl(id) + '" alt="" /><a href="#" data-drop="' + id + '">(×)</a></span>';
          }).join("") + adds.map(function (a, i) {
            return '<span class="edit__thumb"><img src="' + a.url + '" alt="" /><a href="#" data-undo="' + i + '">(×)</a></span>';
          }).join("") + "</div>" +
          '<input class="edit__title" type="text" maxlength="80" placeholder="a title (optional)" value="' + esc(t.title || "") + '" />' +
          '<textarea class="edit__body" rows="6" placeholder="a thought…"></textarea>' +
          '<div class="edit__row"><label class="edit__pick">(+ image)<input type="file" accept="image/*" multiple hidden /></label>' +
          '<a href="#" data-cancel>(cancel)</a><a href="#" data-save>(save)</a></div>' +
          '<p class="edit__msg" aria-live="polite"></p>';
        art.querySelector(".edit__body").value = t.body || "";
      }
      draw();
      var stop = function (e) { e.stopPropagation(); };
      art.addEventListener("pointerdown", stop);   // typing in a note must not drag it
      function finish(next) {
        art.classList.remove("is-editing");
        art.removeEventListener("pointerdown", stop);
        adds.forEach(function (a) { URL.revokeObjectURL(a.url); });
        if (next) { notes[next.id] = next; art.innerHTML = render(next).innerHTML; announce(); }
        else art.innerHTML = keep;
        tools(art); clip(art); schedule();
      }
      art.addEventListener("click", function (e) {
        var a = e.target.closest("a"); if (!a || !art.classList.contains("is-editing")) return;
        e.preventDefault(); e.stopPropagation();
        if (a.dataset.drop !== undefined) { imgs = imgs.filter(function (i) { return i !== a.dataset.drop; }); draw(); return; }
        if (a.dataset.undo !== undefined) { URL.revokeObjectURL(adds[a.dataset.undo].url); adds.splice(a.dataset.undo, 1); draw(); return; }
        if (a.dataset.cancel !== undefined) { finish(null); return; }
        if (a.dataset.save === undefined) return;
        var m2 = art.querySelector(".edit__msg");
        var payload = { title: art.querySelector(".edit__title").value.trim(), body: art.querySelector(".edit__body").value.trim() };
        if (!payload.body && !imgs.length && !adds.length) { m2.textContent = "write something first"; return; }
        m2.textContent = adds.length ? "sending the images…" : "saving…";
        adds.reduce(function (chain, a2) { return chain.then(function (ids) { return upload(a2).then(function (id) { return ids.concat(id); }); }); }, Promise.resolve([]))
          .then(function (ids) {
            payload.images = imgs.concat(ids);
            return fetch(api + "/thoughts/" + t.id, { method: "PUT", headers: { "Content-Type": "application/json", "X-Owner-Key": key }, body: JSON.stringify(payload) })
              .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); });
          })
          .then(function (res) {
            if (!res.ok) { m2.textContent = res.j.error || "that did not save"; return; }
            finish(res.j.thought);
          })
          .catch(function (err) { m2.textContent = (err && err.message) || "that did not save"; });
      });
      art.addEventListener("change", function (e) {
        var input = e.target.closest(".edit__pick input"); if (!input) return;
        Array.prototype.slice.call(input.files).slice(0, 6 - imgs.length - adds.length).forEach(function (f) {
          shrink(f).then(function (b) { adds.push({ blob: b, url: URL.createObjectURL(b) }); draw(); }, function () {});
        });
        input.value = "";
      });
    }
    wall.addEventListener("click", function (e) {
      var a = e.target.closest("[data-edit]"); if (!a) return;
      e.preventDefault();
      var art = a.closest(".thought"); if (art) edit(art);
    });
    // delete, with the key
    wall.addEventListener("click", function (e) {
      var a = e.target.closest("[data-del]"); if (!a) return;
      e.preventDefault();
      var art = a.closest(".thought"); if (!art || !confirm("delete this thought?")) return;
      fetch(api + "/thoughts/" + art.dataset.id, { method: "DELETE", headers: { "X-Owner-Key": key } })
        .then(function (r) { if (r.ok) { delete layout[art.dataset.id]; delete notes[art.dataset.id]; art.remove(); relayout(); announce(); } });
    });
    // the owner key: typed once, kept on this device; with it the board is editable
    function applyKey() {
      wall.classList.toggle("is-editable", !!key);
      if (keyLink) keyLink.textContent = key ? "(key ✓)" : "(key)";
      // the composer is the owner's; the worker refuses a write without the key either way
      if (form) form.hidden = !key;
      if (!key) { picks.forEach(function (p) { URL.revokeObjectURL(p.url); }); picks = []; showPicks(); }
      wall.querySelectorAll(".thought").forEach(tools);
    }
    applyKey();
    if (keyLink) {
      keyLink.addEventListener("click", function (e) {
        e.preventDefault();
        var v = prompt("the owner key (leave empty to forget it)", key || "");
        if (v === null) return;
        key = v.trim();
        try { key ? localStorage.setItem("thoughts-key", key) : localStorage.removeItem("thoughts-key"); } catch (err) {}
        applyKey();
      });
    }
    load();
  }
  initWall();

  /* ---------- (margin notes) ----------
     index.njk puts his notes in an aside inside .work. Each project note goes in the side margin
     nearest its card (a set's notes beside the set card), its top level with the card's; general notes
     take turns on whichever side has more room, spread from the grid's top. Then each side is stacked
     down so no two notes overlap. Re-laid on resize, on a filter change and whenever the grid's height
     changes (covers loading, a set opening). Below 1360px CSS hides them: the margins are too narrow. */
  function initMargins() {
    var aside = document.querySelector(".work > .margins");
    var work = aside && aside.parentElement;
    var grid = work && work.querySelector(".work__grid");
    if (!aside || !grid) return;
    var notes = [].slice.call(aside.querySelectorAll(".mnote"));
    var wide = window.matchMedia("(min-width:1360px)");
    function cardFor(n) {
      var t = n.getAttribute("data-for"), s = n.getAttribute("data-set");
      if (s) return grid.querySelector('.card--set[data-set="' + s + '"]');
      if (!t) return null;
      var links = grid.querySelectorAll(".card__click");
      for (var i = 0; i < links.length; i++) if (links[i].getAttribute("aria-label") === t) return links[i].closest(".card");
      return null;
    }
    function activeTopic() {
      var b = document.querySelector(".eco [aria-pressed='true'][data-topic]");
      return b ? b.getAttribute("data-topic") : null;
    }
    function lay() {
      if (!wide.matches) { aside.hidden = true; return; }
      aside.hidden = false;
      var wb = work.getBoundingClientRect(), gb = grid.getBoundingClientRect();
      var mid = wb.left + wb.width / 2, top0 = gb.top - wb.top, topic = activeTopic();
      var sides = { l: [], r: [] }, loose = [];
      notes.forEach(function (n) {
        var c = cardFor(n);
        if (!c) { loose.push(n); return; }
        var r = c.getBoundingClientRect();
        var side = (r.left + r.width / 2) < mid ? "l" : "r";
        var far = !!topic && (" " + (c.getAttribute("data-topics") || "") + " ").indexOf(" " + topic + " ") === -1;
        n.classList.toggle("is-far", far);
        sides[side].push({ n: n, want: r.top - wb.top });
      });
      // general notes: spread down the grid, each to the side with fewer notes so far
      var step = loose.length ? (gb.height * 0.9) / loose.length : 0;
      loose.forEach(function (n, i) {
        n.classList.remove("is-far");
        var side = sides.l.length <= sides.r.length ? "l" : "r";
        sides[side].push({ n: n, want: top0 + step * (i + 0.5) });
      });
      ["l", "r"].forEach(function (side) {
        var list = sides[side].sort(function (a, b) { return a.want - b.want; });
        var floor = top0;
        list.forEach(function (o) {
          o.n.classList.toggle("l", side === "l");
          o.n.classList.toggle("r", side === "r");
          var y = Math.max(o.want, floor);
          o.n.style.setProperty("--top", Math.round(y) + "px");
          floor = y + o.n.offsetHeight + 17.5;
        });
      });
    }
    var queued = false;
    function soon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; lay(); }); }
    lay();
    window.addEventListener("resize", soon);
    window.addEventListener("load", soon);
    if (wide.addEventListener) wide.addEventListener("change", soon);
    // the grid's reflow animates (FLIP), so lay again once it has settled
    document.addEventListener("ecotopic", function () { soon(); setTimeout(soon, 700); });
    if (window.ResizeObserver) new ResizeObserver(soon).observe(grid);
  }
  initMargins();

  initCarousel(document.querySelector("article.detail"));
  initStack(document.querySelector("article.detail"));
  initSwap(document.querySelector("article.detail"));
  initCompare(document.querySelector("article.detail"));
  initLightbox(document.querySelector("article.detail"));
})();
