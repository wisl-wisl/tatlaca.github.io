/* Client-side substring search over the directory data.
 *
 * Loads /assets/search-data.json (one record per business, each with a
 * precomputed lowercase `blob` of every field) and filters records whose blob
 * contains the typed substring. Exact substring matching keeps phone-number and
 * address fragments predictable (e.g. "476-11").
 */
(function () {
  "use strict";

  var input = document.getElementById("dir-search-input");
  var results = document.getElementById("dir-search-results");
  var status = document.getElementById("dir-search-status");
  if (!input || !results) return;

  var script = document.currentScript;
  var dataUrl = (script && script.getAttribute("data-search-url")) || "/assets/search-data.json";

  var records = [];
  var ready = false;

  fetch(dataUrl)
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (data) {
      records = data;
      ready = true;
      if (status) status.textContent = records.length + " listings indexed. Type to search.";
      if (input.value) render(input.value);
    })
    .catch(function (err) {
      if (status) status.textContent = "Could not load directory data.";
      console.error("Search index failed to load:", err);
    });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function telHref(phone) {
    return "tel:" + String(phone).replace(/[\s-]/g, "");
  }

  function card(b) {
    var details = [];
    if (b.phone) details.push('<li>📞 <a href="' + esc(telHref(b.phone)) + '">' + esc(b.phone) + "</a></li>");
    if (b.email) details.push('<li>✉️ <a href="mailto:' + esc(b.email) + '">' + esc(b.email) + "</a></li>");
    if (b.website) {
      var label = b.website.replace(/^https?:\/\//, "");
      details.push('<li>🌐 <a href="' + esc(b.website) + '" target="_blank" rel="noopener">' + esc(label) + "</a></li>");
    }
    if (b.address) {
      var mapHref = "/map/?focus=" + encodeURIComponent(b.name) +
        (b.community ? "&community=" + encodeURIComponent(b.community) : "");
      details.push('<li>📍 <a href="' + esc(mapHref) + '" title="View on map">' + esc(b.address) + "</a></li>");
    }
    if (b.hours) details.push("<li>🕑 " + esc(b.hours) + "</li>");

    var tags = "";
    if (b.category) tags += '<span class="biz-tag">' + esc(b.category) + "</span>";
    if (b.community) tags += '<span class="biz-tag biz-tag--community">' + esc(b.community) + "</span>";

    return (
      '<div class="biz-card">' +
      '<h3 class="biz-card__name">' + esc(b.name) + "</h3>" +
      '<p class="biz-card__meta">' + tags + "</p>" +
      (b.description ? '<p class="biz-card__desc">' + esc(b.description) + "</p>" : "") +
      '<ul class="biz-card__details">' + details.join("") + "</ul>" +
      "</div>"
    );
  }

  function render(rawQuery) {
    var q = rawQuery.trim().toLowerCase();
    if (!q) {
      results.innerHTML = "";
      if (status && ready) status.textContent = records.length + " listings indexed. Type to search.";
      return;
    }
    var matches = records.filter(function (r) {
      return r.blob.indexOf(q) !== -1;
    });
    if (status) {
      status.textContent = matches.length
        ? matches.length + (matches.length === 1 ? " match" : " matches") + ' for "' + rawQuery.trim() + '"'
        : 'No matches for "' + rawQuery.trim() + '"';
    }
    results.innerHTML = matches.map(card).join("");
  }

  var timer = null;
  input.addEventListener("input", function () {
    var value = input.value;
    clearTimeout(timer);
    timer = setTimeout(function () {
      render(value);
    }, 120);
  });
})();
