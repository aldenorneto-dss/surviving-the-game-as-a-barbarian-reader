/**
 * reader.js - shared client script of the web library.
 *
 * Published once at the library root (export-web.js copies this file there)
 * and loaded by every chapter page (<series>/N.html) through
 * <script src="../reader.js">. It renders the bar at the end of the chapter:
 *
 *     [ < Anterior ]  [ Lista ]  [ Proximo > ]      "Ep. N de M"
 *
 * The chapter list comes from the series' own index.html (same folder, one
 * small cached request), so gaps in numbering are respected and "Proximo"
 * is disabled on the last chapter instead of leading to a 404. If that
 * request fails the bar falls back to N-1 / N+1.
 *
 * Nothing here is required to read: the chapter's images are plain static
 * markup, so a failure to load this file only costs the bar.
 */
(function () {
  // The page can be reached as N.html or, on hosts that drop the extension, as /N.
  var m = location.pathname.match(/\/(\d+)(?:\.html)?\/?$/);
  if (!m) return;
  var current = parseInt(m[1], 10);

  var BTN =
    "flex:1;min-width:0;padding:12px 8px;text-align:center;text-decoration:none;font-weight:bold;" +
    "border-radius:8px;font-family:system-ui,sans-serif;color:#fff;";

  function button(label, href, bg) {
    var el = document.createElement(href ? "a" : "span");
    if (href) el.href = href;
    el.textContent = label;
    el.style.cssText = BTN + "background:" + (href ? bg : "#444") + ";" + (href ? "" : "opacity:.45;");
    return el;
  }

  function render(chapters) {
    var i = chapters.indexOf(current);
    var prev = i > 0 ? chapters[i - 1] : i === -1 && current > 1 ? current - 1 : null;
    var next = i === -1 ? current + 1 : i < chapters.length - 1 ? chapters[i + 1] : null;
    var total = chapters.length ? chapters[chapters.length - 1] : null;

    var bar = document.createElement("div");
    bar.id = "reader-nav";
    bar.style.cssText = "margin:16px auto;padding:0 12px;max-width:520px;font-family:system-ui,sans-serif;";

    var info = document.createElement("div");
    info.textContent = total ? "Ep. " + current + " de " + total : "Ep. " + current;
    info.style.cssText = "text-align:center;color:#999;font-size:13px;margin-bottom:8px;";
    bar.appendChild(info);

    var row = document.createElement("div");
    row.style.cssText = "display:flex;gap:8px;";
    row.appendChild(button("‹ Anterior", prev !== null ? prev + ".html" : null, "#333"));
    row.appendChild(button("Lista", "index.html", "#333"));
    row.appendChild(button("Próximo ›", next !== null ? next + ".html" : null, "#2a5"));
    bar.appendChild(row);

    document.body.appendChild(bar);
  }

  fetch("index.html")
    .then(function (res) {
      if (!res.ok) throw new Error("sem lista");
      return res.text();
    })
    .then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var nums = Array.prototype.map
        .call(doc.querySelectorAll(".chapter-link[data-num]"), function (a) {
          return parseInt(a.getAttribute("data-num"), 10);
        })
        .filter(function (n) {
          return !isNaN(n);
        })
        .sort(function (a, b) {
          return a - b;
        });
      render(nums);
    })
    .catch(function () {
      render([]);
    });
})();
