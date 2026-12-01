
(function () {
  "use strict";
  var KEY = "lm-theme";
  function apply(t) { document.documentElement.setAttribute("data-theme", t); }
  try {
    var saved = localStorage.getItem(KEY);
    if (saved) apply(saved);
  } catch (e) {}
  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme");
        var sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        var curDark = cur ? cur === "dark" : sysDark;
        var next = curDark ? "light" : "dark";
        apply(next);
        try { localStorage.setItem(KEY, next); } catch (e) {}
      });
    }
    // Sortable tables: click a <th data-sort="num|text"> to sort its table by that column.
    document.querySelectorAll("table[data-sortable]").forEach(function (table) {
      var tbody = table.querySelector("tbody");
      table.querySelectorAll("th[data-sort]").forEach(function (th, idx) {
        th.addEventListener("click", function () {
          var rows = Array.prototype.slice.call(tbody.querySelectorAll("tr"));
          var kind = th.getAttribute("data-sort");
          var asc = th.getAttribute("data-dir") !== "asc";
          table.querySelectorAll("th[data-sort]").forEach(function (o) { o.removeAttribute("data-dir"); });
          th.setAttribute("data-dir", asc ? "asc" : "desc");
          rows.sort(function (ra, rb) {
            var a = ra.children[idx].getAttribute("data-value") || ra.children[idx].textContent;
            var b = rb.children[idx].getAttribute("data-value") || rb.children[idx].textContent;
            if (kind === "num") { a = parseFloat(a) || 0; b = parseFloat(b) || 0; }
            if (a < b) return asc ? -1 : 1;
            if (a > b) return asc ? 1 : -1;
            return 0;
          });
          rows.forEach(function (r) { tbody.appendChild(r); });
        });
      });
    });

    // Current members / past members (owner 2026-11-30), remembered like the theme.
    var MKEY = "lm-members";
    var root = document.documentElement;
    var search = document.getElementById("mgr-search");
    function members() {
      return root.classList.contains("only-past") ? "past" : (root.classList.contains("show-past") ? "all" : "current");
    }
    function filterCards() {
      var cards = document.querySelectorAll(".mgr-card");
      if (!cards.length) return;
      var q = search ? search.value.trim().toLowerCase() : "";
      var v = members();
      var shown = 0;
      cards.forEach(function (c) {
        var past = c.classList.contains("is-past");
        // A search looks through everyone, so a past member can still find their own card.
        var ok = q ? (c.getAttribute("data-search") || "").indexOf(q) !== -1
                   : (v === "all" || (v === "past" ? past : !past));
        c.style.display = ok ? "block" : "none";
        if (ok) shown++;
      });
      var none = document.getElementById("mgr-none");
      if (none) none.style.display = shown ? "none" : "block";
    }
    function syncMembers() {
      var v = members();
      document.querySelectorAll("[data-member-toggle]").forEach(function (cb) { cb.checked = v !== "current"; });
      var f = document.getElementById("member-filter");
      if (f) f.value = v;
      filterCards();
    }
    function setMembers(v) {
      root.classList.remove("show-past", "only-past");
      if (v === "all") root.classList.add("show-past");
      if (v === "past") root.classList.add("only-past");
      try { localStorage.setItem(MKEY, v); } catch (e) {}
      syncMembers();
    }
    document.querySelectorAll("[data-member-toggle]").forEach(function (cb) {
      cb.addEventListener("change", function () { setMembers(cb.checked ? "all" : "current"); });
    });
    var filter = document.getElementById("member-filter");
    if (filter) filter.addEventListener("change", function () { setMembers(filter.value); });
    if (search) search.addEventListener("input", filterCards);
    var sorter = document.getElementById("mgr-sort");
    if (sorter) sorter.addEventListener("change", function () {
      var grid = document.getElementById("mgr-grid");
      if (!grid) return;
      var key = sorter.value;
      var cards = Array.prototype.slice.call(grid.querySelectorAll(".mgr-card"));
      cards.sort(function (a, b) {
        if (key === "name") return (a.getAttribute("data-name") || "").localeCompare(b.getAttribute("data-name") || "");
        var x = (parseFloat(b.getAttribute("data-" + key)) || 0) - (parseFloat(a.getAttribute("data-" + key)) || 0);
        return x || ((parseFloat(a.getAttribute("data-order")) || 0) - (parseFloat(b.getAttribute("data-order")) || 0));
      });
      cards.forEach(function (c) { grid.appendChild(c); });
    });
    syncMembers();
  });
})();
