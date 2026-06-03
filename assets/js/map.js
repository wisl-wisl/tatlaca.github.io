/* Google Maps view of the directory.
 *
 * The Maps JS API script (loaded in map.md with the injected API key) calls
 * window.initDirMap once ready. We then fetch the same search index used by the
 * search page and drop a marker for every record.
 *
 * Placement: if a listing has exact lat/lng (in _data/businesses.yml) we use it.
 * Otherwise, if it has a street address, we place it at its community's centre
 * (from _data/communities.yml, fetched as /assets/communities.json) with a small
 * deterministic offset so multiple listings in the same town stay individually
 * clickable; those pins are APPROXIMATE — add exact lat/lng to pin it precisely.
 * Listings with neither coordinates nor an address are left off the map.
 */
(function () {
  "use strict";

  var mapEl = document.getElementById("dir-map");
  var dataUrl = (mapEl && mapEl.getAttribute("data-search-url")) || "/assets/search-data.json";
  var coverageUrl = (mapEl && mapEl.getAttribute("data-coverage-url")) || "/assets/cell-coverage.json";
  var communitiesUrl = (mapEl && mapEl.getAttribute("data-communities-url")) || "/assets/communities.json";

  // Roughly centres the Williams Lake -> Bella Coola corridor.
  var CORRIDOR_CENTER = { lat: 52.1, lng: -125.2 };

  // Dark Google Maps style (legacy JSON styling; applies because the map uses no
  // mapId). Used when the site is in dark mode so the map doesn't glow.
  var DARK_MAP_STYLE = [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#9aa1a9" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d3d8de" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#9aa1a9" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#263c2a" }] },
    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#6b9a76" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9ca5b3" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#746855" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1f2835" }] },
    { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#f3d19c" }] },
    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#515c6d" }] }
  ];

  // Dark mode flag, published by _includes/head_custom.html (set before this runs
  // and updated on toggle). A global is reliable; re-querying the DOM at init is
  // racy because the Maps script injects its own stylesheets.
  function isDark() {
    return !!window.__colorModeDark;
  }

  // Deterministic small offset (golden-angle spiral) so same-community markers
  // don't stack. `n` is the listing's index within its community.
  function spread(center, n) {
    if (n === 0) return { lat: center.lat, lng: center.lng };
    var angle = n * 2.399963229728653;           // golden angle (radians)
    var radius = 0.0035 * Math.sqrt(n);           // ~0.4 km * sqrt(n)
    var latScale = Math.cos(center.lat * Math.PI / 180) || 1;
    return {
      lat: center.lat + radius * Math.sin(angle),
      lng: center.lng + (radius * Math.cos(angle)) / latScale
    };
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function popupHtml(b) {
    var lines = [];
    lines.push("<strong>" + esc(b.name) + "</strong>");
    if (b.category) lines.push(esc(b.category));
    if (b.community) lines.push(esc(b.community));
    if (b.phone) lines.push('📞 <a href="tel:' + esc(String(b.phone).replace(/[\s-]/g, "")) + '">' + esc(b.phone) + "</a>");
    if (b.website) lines.push('🌐 <a href="' + esc(b.website) + '" target="_blank" rel="noopener">website</a>');
    if (b.address) lines.push("📍 " + esc(b.address));
    if (b._approx) lines.push('<em style="color:#777">Approximate location (community centre)</em>');
    return '<div class="biz-popup">' + lines.join("<br>") + "</div>";
  }

  // Approximate cellular coverage zones (green circles). Compiled from public
  // reports and APPROXIMATE — Highway 20 between communities is largely a dead
  // zone, so the popup is explicit that this is not guaranteed coverage.
  function drawCoverage(map, info) {
    fetch(coverageUrl)
      .then(function (r) { return r.json(); })
      .then(function (zones) {
        zones.forEach(function (z) {
          var center = { lat: Number(z.lat), lng: Number(z.lng) };

          function showInfo(at) {
            info.setContent(
              '<div class="biz-popup"><strong>📶 Approximate cell service — ' + esc(z.name) + "</strong><br>" +
              "Carriers: " + esc(z.carriers) + "<br>" + esc(z.note) +
              '<br><em style="color:#777">Approximate. Highway 20 between communities often has no signal — don\'t rely on cell service in an emergency.</em></div>'
            );
            info.setPosition(at);
            info.open(map);
          }

          // The approximate coverage area.
          var circle = new google.maps.Circle({
            map: map,
            center: center,
            radius: Number(z.radius_km) * 1000,
            strokeColor: "#2f7d32", strokeOpacity: 0.9, strokeWeight: 2,
            fillColor: "#2f7d32", fillOpacity: 0.28,
            clickable: true, zIndex: 1
          });
          circle.addListener("click", function (ev) { showInfo(ev.latLng); });

          // A zoom-independent 📶 badge at the centre of each site, so the zone
          // is visible (and obviously "cell service") even when the whole
          // corridor is in view, where the circle alone is tiny.
          var badge = new google.maps.Marker({
            position: center,
            map: map,
            title: "Cell service — " + z.name,
            zIndex: 2,
            label: { text: "📶", fontSize: "15px" },
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 11,
              fillColor: "#ffffff",
              fillOpacity: 0.95,
              strokeColor: "#2f7d32",
              strokeWeight: 1.5,
              labelOrigin: new google.maps.Point(0, 0)
            }
          });
          badge.addListener("click", function () { showInfo(center); });
        });
      })
      .catch(function (err) { console.error("Coverage data failed to load:", err); });
  }

  window.initDirMap = function () {
    if (!mapEl || typeof google === "undefined") return;

    var map = new google.maps.Map(mapEl, {
      center: CORRIDOR_CENTER,
      zoom: 7,
      mapTypeControl: true,
      styles: isDark() ? DARK_MAP_STYLE : [],
    });
    var info = new google.maps.InfoWindow();

    // Re-style the map when the dark-mode toggle fires.
    document.addEventListener("colormodechange", function (e) {
      map.setOptions({ styles: e.detail && e.detail.dark ? DARK_MAP_STYLE : [] });
    });

    drawCoverage(map, info);

    // Optional deep link: /map/?focus=<name>&community=<community> centres the
    // map on that listing and opens its popup (set by the address links on the
    // cards). `community` disambiguates names shared by several listings.
    var params = new URLSearchParams(window.location.search);
    var focusName = params.get("focus");
    var focusCommunity = params.get("community");

    Promise.all([
      fetch(communitiesUrl).then(function (r) { return r.json(); }),
      fetch(dataUrl).then(function (r) { return r.json(); })
    ])
      .then(function (results) {
        // Community centres come from _data/communities.yml (single source).
        var communityCoords = {};
        results[0].forEach(function (c) {
          communityCoords[c.name] = { lat: Number(c.lat), lng: Number(c.lng) };
        });
        var records = results[1];

        var bounds = new google.maps.LatLngBounds();
        var placed = 0;
        var communityCounts = {};
        var focusHit = null;

        records.forEach(function (b) {
          var pos;
          if (b.lat != null && b.lng != null) {
            pos = { lat: Number(b.lat), lng: Number(b.lng) };   // exact coords win
          } else if (b.address) {
            // Has a real street address but no exact coords: place at the
            // community centre with a small offset so addressed listings in the
            // same town stay clickable.
            var center = communityCoords[b.community];
            if (!center) return;                                // unknown community: skip
            var n = communityCounts[b.community] || 0;
            communityCounts[b.community] = n + 1;
            pos = spread(center, n);
            b._approx = true;
          } else {
            // No coordinates and no address: skip it rather than scatter an
            // awkward filler pin around the community centre.
            return;
          }
          var marker = new google.maps.Marker({ position: pos, map: map, title: b.name });
          marker.addListener("click", function () {
            info.setContent(popupHtml(b));
            info.open(map, marker);
          });
          bounds.extend(pos);
          placed++;

          if (!focusHit && focusName && b.name === focusName &&
              (!focusCommunity || b.community === focusCommunity)) {
            focusHit = { b: b, marker: marker, pos: pos };
          }
        });

        if (focusHit) {
          map.setCenter(focusHit.pos);
          map.setZoom(14);
          info.setContent(popupHtml(focusHit.b));
          info.open(map, focusHit.marker);
        } else if (placed > 1) {
          map.fitBounds(bounds);
        } else if (placed === 1) {
          map.setCenter(bounds.getCenter());
          map.setZoom(10);
        }
      })
      .catch(function (err) {
        console.error("Map data failed to load:", err);
      });
  };
})();
