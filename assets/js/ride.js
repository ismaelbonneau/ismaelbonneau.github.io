// GPX handling for bicycle trips:
//  - #ride-map[data-gpx]  : OpenStreetMap map, one colour per stage, stats, stage list,
//                           elevation profile linked to the map
//  - #rides-map[data-rides] : all trips on one map (bicycle list page); legend is rendered by Liquid
(function () {
  var STAGE_COLORS = ["#e0412b", "#2366c9", "#0f8a5f", "#e8a200", "#1d3d6b", "#f07b1a", "#0f9aa0", "#9a5b34", "#7c9a1a", "#c99a00"];
  var INK = "#16191c";

  function parseGpx(text) {
    var doc = new DOMParser().parseFromString(text, "application/xml");
    var nodes = doc.getElementsByTagName("trkpt");
    if (!nodes.length) nodes = doc.getElementsByTagName("rtept");
    var pts = [];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var lat = parseFloat(n.getAttribute("lat"));
      var lon = parseFloat(n.getAttribute("lon"));
      if (isNaN(lat) || isNaN(lon)) continue;
      var e = n.getElementsByTagName("ele")[0];
      var ele = e ? parseFloat(e.textContent) : NaN;
      pts.push({ lat: lat, lon: lon, ele: isNaN(ele) ? null : ele });
    }
    var nameEl = doc.querySelector("trk > name") || doc.querySelector("name");
    // tools/prepare_gpx.py stores full-resolution stats: <desc>distance_m=...;gain_m=...</desc>
    var desc = doc.querySelector("metadata > desc");
    var exact = {};
    if (desc) desc.textContent.replace(/(\w+)=([\d.]+)/g, function (_, k, v) { exact[k] = parseFloat(v); });
    return {
      name: nameEl ? nameEl.textContent.trim() : "",
      pts: pts,
      distance: exact.distance_m,
      gain: exact.gain_m
    };
  }

  // One request per file, shared by every caller on the page.
  var gpxCache = {};
  function loadTrack(u) {
    if (!gpxCache[u]) {
      gpxCache[u] = fetch(u).then(function (r) {
        if (!r.ok) throw new Error(u + ": " + r.status);
        return r.text();
      }).then(parseGpx);
      gpxCache[u].catch(function () { delete gpxCache[u]; });
    }
    return gpxCache[u];
  }
  function loadTracks(urls) { return Promise.all(urls.map(loadTrack)); }

  function haversine(a, b) {
    var R = 6371008.8, k = Math.PI / 180;
    var dLat = (b.lat - a.lat) * k, dLon = (b.lon - a.lon) * k;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * k) * Math.cos(b.lat * k) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  // Per-track distance and climbing (exact values from the file when present),
  // plus a cumulative distance `d` on every point for the profile.
  function measure(tracks) {
    var offset = 0, all = [];
    tracks.forEach(function (t) {
      var dist = 0, gain = 0, ref = null;
      t.pts.forEach(function (p, i) {
        if (i > 0) dist += haversine(t.pts[i - 1], p);
        p.d = offset + dist;
        all.push(p);
        if (p.ele === null) return;
        if (ref === null) ref = p.ele;
        else if (p.ele - ref >= 5) { gain += p.ele - ref; ref = p.ele; }
        else if (ref - p.ele >= 5) ref = p.ele;
      });
      t.km = (t.distance != null ? t.distance : dist) / 1000;
      t.climb = t.gain != null ? t.gain : gain;
      t.hasEle = t.pts.some(function (p) { return p.ele !== null; });
      offset += dist;
    });
    return {
      km: tracks.reduce(function (s, t) { return s + t.km; }, 0),
      climb: tracks.reduce(function (s, t) { return s + t.climb; }, 0),
      hasEle: tracks.some(function (t) { return t.hasEle; }),
      points: all
    };
  }

  function fmt(n) { return Math.round(n).toLocaleString("fr-FR"); }

  // ---------- full map ----------

  function initMap(el) {
    var urls = JSON.parse(el.getAttribute("data-gpx"));
    if (!urls.length || typeof L === "undefined") return;

    // On touch screens one finger scrolls the page; the map pans only after a tap on it.
    var touch = window.matchMedia("(pointer: coarse)").matches;
    var map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25, tap: false, dragging: !touch });
    if (touch) {
      var hint = document.createElement("div");
      hint.className = "map-hint";
      hint.textContent = "Touchez la carte pour la déplacer";
      el.parentNode.appendChild(hint);
      map.once("click", function () { map.dragging.enable(); hint.remove(); });
    }
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);
    map.setView([46.6, 2.5], 5);

    loadTracks(urls).then(function (tracks) {
      tracks = tracks.filter(function (t) { return t.pts.length > 1; });
      if (!tracks.length) return;
      var m = measure(tracks);

      var bounds = L.latLngBounds([]);
      var lines = tracks.map(function (t, i) {
        var latlngs = t.pts.map(function (p) { return [p.lat, p.lon]; });
        L.polyline(latlngs, { color: "#ffffff", weight: 8, opacity: 0.9 }).addTo(map);
        var line = L.polyline(latlngs, { color: STAGE_COLORS[i % STAGE_COLORS.length], weight: 4.5, opacity: 1 }).addTo(map);
        bounds.extend(line.getBounds());
        return line;
      });

      var first = tracks[0].pts[0];
      var lastPts = tracks[tracks.length - 1].pts;
      var last = lastPts[lastPts.length - 1];
      var dot = { radius: 7, color: INK, weight: 3, fillColor: "#ffffff", fillOpacity: 1 };
      L.circleMarker([first.lat, first.lon], dot).addTo(map).bindTooltip("Départ");
      L.circleMarker([last.lat, last.lon], L.extend({}, dot, { fillColor: INK })).addTo(map).bindTooltip("Arrivée");
      map.fitBounds(bounds, { padding: [24, 24] });

      var distEl = document.querySelector('[data-stat="distance"]');
      var gainEl = document.querySelector('[data-stat="gain"]');
      if (distEl && !el.hasAttribute("data-fixed-distance")) distEl.textContent = fmt(m.km);
      if (gainEl && !el.hasAttribute("data-fixed-gain")) gainEl.textContent = m.hasEle ? fmt(m.climb) : "–";

      var list = document.getElementById("stages");
      if (list && tracks.length > 1) {
        tracks.forEach(function (t, i) {
          var li = document.createElement("li");
          li.style.setProperty("--c", STAGE_COLORS[i % STAGE_COLORS.length]);
          li.tabIndex = 0;
          var b = document.createElement("b");
          b.textContent = (t.name || "Étape " + (i + 1)).replace(/_/g, " ").replace(/\s+/g, " ").trim().replace(/\s+-\s+/g, " → ");
          var s = document.createElement("span");
          s.textContent = fmt(t.km) + " km" + (t.hasEle ? " · D+ " + fmt(t.climb) + " m" : "");
          li.appendChild(b);
          li.appendChild(s);
          // one stage at a time: hovering or choosing a stage dims the others
          function focus(on) {
            lines.forEach(function (l, k) { l.setStyle({ opacity: on && k !== i ? 0.25 : 1, weight: on && k === i ? 7 : 4.5 }); });
            if (on) lines[i].bringToFront();
          }
          li.addEventListener("mouseenter", function () { focus(true); });
          li.addEventListener("mouseleave", function () { focus(false); });
          li.addEventListener("focus", function () { focus(true); });
          li.addEventListener("blur", function () { focus(false); });
          function zoom() { map.fitBounds(lines[i].getBounds(), { padding: [24, 24] }); }
          li.addEventListener("click", zoom);
          li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); zoom(); } });
          list.appendChild(li);
        });
      }

      var profile = document.getElementById("elevation");
      if (profile) drawProfile(profile, m.points, map, m.km, tracks);
    }).catch(function (err) { console.error("GPX load failed", err); });
  }

  function drawProfile(box, points, map, exactKm, tracks) {
    // the drawn line is simplified; scale its distances to the exact total for labels
    var kmScale = 1;
    var pts = points.filter(function (p) { return p.ele !== null; });
    if (pts.length < 2) { box.style.display = "none"; return; }

    var step = Math.max(1, Math.ceil(pts.length / 800));
    var s = [];
    for (var i = 0; i < pts.length; i += step) s.push(pts[i]);
    if (s[s.length - 1] !== pts[pts.length - 1]) s.push(pts[pts.length - 1]);

    var total = s[s.length - 1].d || 1;
    if (exactKm) kmScale = (exactKm * 1000) / total;
    var minE = Infinity, maxE = -Infinity;
    s.forEach(function (p) { minE = Math.min(minE, p.ele); maxE = Math.max(maxE, p.ele); });
    var pad = Math.max(20, (maxE - minE) * 0.1);
    var lo = Math.max(0, minE - pad), hi = maxE + pad;

    var W = 1000, H = 130;
    function x(p) { return (p.d / total) * W; }
    function y(p) { return H - ((p.ele - lo) / (hi - lo)) * H; }
    var line = s.map(function (p, i) { return (i ? "L" : "M") + x(p).toFixed(1) + " " + y(p).toFixed(1); }).join(" ");
    // one filled area per stage, in the stage's map colour
    var areas = "";
    var start = 0;
    tracks.forEach(function (t, k) {
      var end = t.pts[t.pts.length - 1].d;
      var seg = s.filter(function (p) { return p.d >= start && p.d <= end; });
      if (seg.length > 1) {
        var d = seg.map(function (p, j) { return (j ? "L" : "M") + x(p).toFixed(1) + " " + y(p).toFixed(1); }).join(" ");
        areas += '<path d="' + d + " L" + x(seg[seg.length - 1]).toFixed(1) + " " + H + " L" + x(seg[0]).toFixed(1) + " " + H + ' Z" fill="' + STAGE_COLORS[k % STAGE_COLORS.length] + '" fill-opacity="0.8"></path>';
      }
      start = end;
    });

    box.innerHTML =
      '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" style="height:calc(100% - 20px)">' +
       areas + '<path class="line" d="' + line + '"></path></svg>' +
      '<div class="cursor"></div><div class="readout"></div>' +
      '<span class="axis min">0 km</span>' +
      '<span class="axis top">alt. max ' + fmt(maxE) + " m</span>" +
      '<span class="axis max">' + fmt(total * kmScale / 1000) + " km</span>";

    var cursor = box.querySelector(".cursor");
    var readout = box.querySelector(".readout");
    var marker = L.circleMarker([s[0].lat, s[0].lon], {
      radius: 8, color: INK, weight: 3, fillColor: "#ffffff", fillOpacity: 1, interactive: false
    });

    function nearest(d) {
      var a = 0, b = s.length - 1;
      while (b - a > 1) {
        var mid = (a + b) >> 1;
        if (s[mid].d < d) a = mid; else b = mid;
      }
      return d - s[a].d < s[b].d - d ? s[a] : s[b];
    }

    function move(clientX) {
      var r = box.getBoundingClientRect();
      var f = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
      var p = nearest(f * total);
      var px = (p.d / total) * r.width;
      cursor.style.left = px + "px";
      readout.style.left = Math.min(r.width - 70, Math.max(70, px)) + "px";
      readout.textContent = (p.d * kmScale / 1000).toFixed(1) + " km · " + fmt(p.ele) + " m";
      cursor.style.display = readout.style.display = "block";
      marker.setLatLng([p.lat, p.lon]);
      if (!map.hasLayer(marker)) marker.addTo(map);
    }

    function hide() {
      cursor.style.display = readout.style.display = "none";
      if (map.hasLayer(marker)) map.removeLayer(marker);
    }

    box.addEventListener("pointermove", function (e) { move(e.clientX); });
    box.addEventListener("pointerdown", function (e) { move(e.clientX); });
    box.addEventListener("pointerleave", hide);
  }

  // ---------- all rides on one map (bicycle list page) ----------

  function initOverview(el) {
    var note = document.getElementById("rides-map-note");
    if (typeof L === "undefined") { el.hidden = true; return; }   // Leaflet blocked: the legend still lists every trip
    var rides = JSON.parse(el.getAttribute("data-rides"));
    var touch = window.matchMedia("(pointer: coarse)").matches;
    var map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25, tap: false, dragging: !touch });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);
    // Bounds precomputed by tools/ride_stats.py: the map opens on the right area, no jump.
    var known = L.latLngBounds([]);
    rides.forEach(function (r) { if (r.bounds) known.extend(r.bounds); });
    var fitted = known.isValid();
    if (fitted) map.fitBounds(known, { padding: [20, 20] }); else map.setView([47.5, 3], 5);
    // Touch: the first tap only unlocks panning (the page keeps scrolling until then).
    // A tap on a route opens a small label with the link instead of leaving the page.
    if (touch) {
      var hint = document.createElement("div");
      hint.className = "map-hint";
      hint.textContent = "Touchez la carte pour la déplacer";
      el.appendChild(hint);
      var unlock = function () { map.dragging.enable(); hint.remove(); map.off("click popupopen", unlock); };
      map.on("click popupopen", unlock);   // a first tap on a route counts too
    }

    var links = document.querySelectorAll("#rides-legend a[data-i], .story-item[data-i]");
    var bounds = L.latLngBounds([]);
    var groups = [];
    function emphasise(i, on) {
      (groups[i] || []).forEach(function (l) { l.setStyle({ weight: on ? 7 : 4 }); if (on) l.bringToFront(); });
    }
    Array.prototype.forEach.call(links, function (a) {
      var i = +a.getAttribute("data-i");
      a.addEventListener("mouseenter", function () { emphasise(i, true); });
      a.addEventListener("mouseleave", function () { emphasise(i, false); });
      a.addEventListener("focusin", function () { emphasise(i, true); });
      a.addEventListener("focusout", function () { emphasise(i, false); });
    });

    var failed = [];
    Promise.all(rides.map(function (r, i) {
      return loadTracks(r.gpx).then(function (tracks) {
        groups[i] = tracks.filter(function (t) { return t.pts.length > 1; }).map(function (t) {
          var ll = t.pts.map(function (p) { return [p.lat, p.lon]; });
          L.polyline(ll, { color: "#ffffff", weight: 7, opacity: 0.9, interactive: false }).addTo(map);
          var line = L.polyline(ll, { color: r.color, weight: 4 }).addTo(map);
          if (touch) {
            var link = document.createElement("a");
            link.href = r.url;
            link.textContent = r.title + " →";
            line.bindPopup(link, { closeButton: false, className: "route-popup", maxWidth: 220, autoPanPadding: [12, 12] });
          } else {
            line.bindTooltip(r.title, { sticky: true });
            line.on("click", function () { window.location.href = r.url; });
          }
          bounds.extend(line.getBounds());
          return line;
        });
      }).catch(function (err) {
        console.error("GPX load failed", err);
        failed.push(r.title);
      });
    })).then(function () {
      map.invalidateSize();
      if (!fitted && bounds.isValid()) map.fitBounds(bounds, { padding: [20, 20] });
      if (failed.length && note) {
        note.textContent = (failed.length === 1 ? "Le tracé de « " + failed[0] + " » n'a pas pu être chargé" :
          "Certains tracés n'ont pas pu être chargés") + " : le récit reste accessible depuis la liste.";
        note.hidden = false;
      }
    });
  }

  var overview = document.getElementById("rides-map");
  if (overview) initOverview(overview);

  var mapEl = document.getElementById("ride-map");
  if (mapEl) initMap(mapEl);
})();
