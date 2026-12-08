/* His highlights, on every page of the site (2026-12-08).
   Everyone sees them. With the owner key (localStorage "thoughts-key", the same one the notes use) he
   selects any text and a small (highlight) appears beside it; clicking a highlight offers (remove).
   A highlight is kept by the thoughts worker (/marks) as its words plus a few words either side, and
   found again in the page's text by those, so it survives the page around it changing a little. When
   the words are gone from the page, the highlight simply does not show. */
(function () {
  var me = document.currentScript, api = me && me.dataset.api;
  if (!api || !window.fetch) return;
  var key = ""; try { key = localStorage.getItem("thoughts-key") || ""; } catch (e) {}
  var owner = !!key;
  var CTX = 32;                 // words either side kept with a highlight, in characters
  var SKIP = "script,style,noscript,textarea,input,select,svg,canvas,.dock,.pin,.mnote,.marks-ui,[data-no-mark]";

  var page = location.pathname, marks = [];

  // ---------- the page's text, with runs of white space as one space ----------
  function textOf() {
    var nodes = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var s = "", map = [], space = true;   // map[i] = [node, offset] of the flat text's i-th character
    for (var n = walk.nextNode(); n; n = walk.nextNode()) {
      nodes.push(n);
      var v = n.nodeValue;
      for (var i = 0; i < v.length; i++) {
        if (/\s/.test(v[i])) { if (space) continue; s += " "; space = true; }
        else { s += v[i]; space = false; }
        map.push([n, i]);
      }
    }
    return { s: s, map: map };
  }
  function flat(t) { return String(t || "").replace(/\s+/g, " "); }

  // where a highlight's words are: the place whose neighbours match best
  function find(t, m) {
    var q = flat(m.quote).trim(); if (!q) return -1;
    var best = -1, score = -1, from = 0, at;
    while ((at = t.s.indexOf(q, from)) >= 0) {
      var sc = 0, pre = flat(m.prefix), suf = flat(m.suffix);
      for (var i = 1; i <= pre.length && t.s[at - i] === pre[pre.length - i]; i++) sc++;
      for (var j = 0; j < suf.length && t.s[at + q.length + j] === suf[j]; j++) sc++;
      if (sc > score) { score = sc; best = at; }
      from = at + 1;
    }
    return best < 0 ? -1 : best;
  }

  // wraps flat text [a, b) in <mark>s, one for each piece of text it crosses
  function wrap(t, a, b, id) {
    var runs = [], cur = null;
    for (var i = a; i < b; i++) {
      var p = t.map[i];
      if (cur && cur.node === p[0]) cur.end = p[1] + 1;
      else { cur = { node: p[0], start: p[1], end: p[1] + 1 }; runs.push(cur); }
    }
    runs.reverse().forEach(function (r) {   // last first, so earlier offsets stay right
      var n = r.node;
      if (r.end < n.nodeValue.length) n.splitText(r.end);
      var mid = r.start > 0 ? n.splitText(r.start) : n;
      var mk = document.createElement("mark");
      mk.className = "hl"; mk.dataset.mark = id;
      mid.parentNode.insertBefore(mk, mid); mk.appendChild(mid);
    });
  }

  function unwrap(id) {
    document.querySelectorAll('mark.hl[data-mark="' + id + '"]').forEach(function (mk) {
      var p = mk.parentNode;
      while (mk.firstChild) p.insertBefore(mk.firstChild, mk);
      p.removeChild(mk); p.normalize();
    });
  }

  function apply() {
    marks.forEach(function (m) {
      if (document.querySelector('mark.hl[data-mark="' + m.id + '"]')) return;
      var t = textOf(), at = find(t, m);
      if (at >= 0) wrap(t, at, at + flat(m.quote).trim().length, m.id);
    });
  }

  function load() {
    var asked = page;
    fetch(api + "/marks?page=" + encodeURIComponent(asked)).then(function (r) { return r.json(); }).then(function (j) {
      if (asked !== page) return;
      marks = j.marks || [];
      // a project opened over the homepage fills in after its address changes: try again as it does
      apply(); setTimeout(apply, 400); setTimeout(apply, 1500);
    }).catch(function () {});
  }
  load();

  // the homepage opens projects over itself and changes the address: their highlights come with them
  function watch() {
    if (location.pathname === page) return;
    document.querySelectorAll("mark.hl").forEach(function (mk) { unwrap(mk.dataset.mark); });
    page = location.pathname; marks = []; load();
  }
  addEventListener("popstate", watch);
  ["pushState", "replaceState"].forEach(function (k) {
    var f = history[k];
    history[k] = function () { var r = f.apply(this, arguments); setTimeout(watch, 0); return r; };
  });

  if (!owner) return;

  // ---------- his hand: (highlight) beside a selection, (remove) on a highlight ----------
  var ui = document.createElement("div");
  ui.className = "marks-ui"; ui.hidden = true;
  ui.innerHTML = '<button type="button" data-act></button>';
  document.body.appendChild(ui);
  var btn = ui.firstChild, pending = null;

  function show(rect, label, act) {
    btn.textContent = label; pending = act; ui.hidden = false;
    var x = Math.min(Math.max(8, rect.left + rect.width / 2 - ui.offsetWidth / 2), innerWidth - ui.offsetWidth - 8);
    var y = rect.top - ui.offsetHeight - 8; if (y < 8) y = rect.bottom + 8;
    ui.style.left = x + scrollX + "px"; ui.style.top = y + scrollY + "px";
  }
  function hide() { ui.hidden = true; pending = null; }

  function selected() {
    var sel = getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    var r = sel.getRangeAt(0), box = r.commonAncestorContainer;
    var el = box.nodeType === 1 ? box : box.parentElement;
    if (!el || el.closest(SKIP) || el.closest("[contenteditable]")) return null;
    var q = flat(sel.toString()).trim();
    if (q.length < 2) return null;
    // where it starts in the flat text: the first character inside the range
    var t = textOf(), a = -1;
    for (var i = 0; i < t.map.length; i++) {
      var p = t.map[i];
      if (r.isPointInRange(p[0], p[1]) && /\S/.test(t.s[i])) { a = i; break; }
    }
    if (a < 0 || t.s.substr(a, q.length) !== q) return null;
    return { range: r, quote: q, prefix: t.s.slice(Math.max(0, a - CTX), a), suffix: t.s.substr(a + q.length, CTX) };
  }

  var timer;
  document.addEventListener("selectionchange", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var s = selected();
      if (!s) { if (pending && pending.kind === "add") hide(); return; }
      show(s.range.getBoundingClientRect(), "(highlight)", { kind: "add", sel: s });
    }, 250);
  });

  document.addEventListener("click", function (e) {
    var mk = e.target.closest && e.target.closest("mark.hl");
    if (mk && getSelection().isCollapsed) {
      e.preventDefault(); e.stopPropagation();
      show(mk.getBoundingClientRect(), "(remove highlight)", { kind: "remove", id: mk.dataset.mark });
      return;
    }
    if (!ui.contains(e.target) && pending && pending.kind === "remove") hide();
  }, true);

  function send(method, path, body) {
    var h = { "X-Owner-Key": key }; if (body) h["Content-Type"] = "application/json";
    return fetch(api + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "failed"); return j; });
    });
  }

  // a mousedown on the button would clear the selection before the click
  btn.addEventListener("mousedown", function (e) { e.preventDefault(); });
  btn.addEventListener("click", function () {
    var act = pending; if (!act) return;
    hide();
    if (act.kind === "add") {
      var s = act.sel;
      send("POST", "/marks", { page: page, quote: s.quote, prefix: s.prefix, suffix: s.suffix }).then(function (j) {
        marks.push(j.mark); getSelection().removeAllRanges(); apply();
      }, function (err) { alert("could not highlight it: " + (err.message === "no" ? "the key is not right" : err.message)); });
    } else {
      var id = act.id;
      unwrap(id);
      send("DELETE", "/marks/" + id).then(function () {
        marks = marks.filter(function (m) { return m.id !== id; });
      }, function (err) { alert("could not remove it: " + err.message); apply(); });
    }
  });
  addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
})();
