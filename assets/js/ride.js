// GPX handling for bicycle trips:
//  - #ride-map[data-gpx]  : OpenStreetMap map, one colour per stage, stats, stage list,
//                           elevation profile linked to the map
//  - svg.route-sketch      : route outline on listing cards (+ total distance in [data-km])
(function () {
  var STAGE_COLORS = ["#ef5b3c", "#2f7fd1", "#12897c", "#e09a00", "#5c9e3f", "#1d2433"];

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

  function loadTracks(urls) {
    return Promise.all(urls.map(function (u) {
      return fetch(u).then(function (r) {
        if (!r.ok) throw new Error(u + ": " + r.status);
        return r.text();
      }).then(parseGpx);
    }));
  }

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

  function fmt(n) { return Math.round(n).toLocaleString("en-GB"); }

  // ---------- full map ----------

  function initMap(el) {
    var urls = JSON.parse(el.getAttribute("data-gpx"));
    if (!urls.length || typeof L === "undefined") return;

    var map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25, tap: false });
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
      var dot = { radius: 7, color: "#1d2433", weight: 3, fillColor: "#ffffff", fillOpacity: 1 };
      L.circleMarker([first.lat, first.lon], dot).addTo(map).bindTooltip("Start");
      L.circleMarker([last.lat, last.lon], L.extend({}, dot, { fillColor: "#1d2433" })).addTo(map).bindTooltip("Finish");
      map.fitBounds(bounds, { padding: [24, 24] });

      var distEl = document.querySelector('[data-stat="distance"]');
      var gainEl = document.querySelector('[data-stat="gain"]');
      if (distEl && !el.hasAttribute("data-fixed-distance")) distEl.textContent = fmt(m.km) + " km";
      if (gainEl && !el.hasAttribute("data-fixed-gain")) gainEl.textContent = m.hasEle ? fmt(m.climb) + " m" : "n/a";

      var list = document.getElementById("stages");
      if (list && tracks.length > 1) {
        tracks.forEach(function (t, i) {
          var li = document.createElement("li");
          li.innerHTML = '<i style="background:' + STAGE_COLORS[i % STAGE_COLORS.length] + '"></i>';
          var b = document.createElement("b");
          b.textContent = t.name || "Stage " + (i + 1);
          var s = document.createElement("span");
          s.textContent = fmt(t.km) + " km" + (t.hasEle ? " · +" + fmt(t.climb) + " m" : "");
          li.appendChild(b);
          li.appendChild(s);
          li.addEventListener("mouseenter", function () { lines[i].setStyle({ weight: 8 }).bringToFront(); });
          li.addEventListener("mouseleave", function () { lines[i].setStyle({ weight: 4.5 }); });
          li.addEventListener("click", function () { map.fitBounds(lines[i].getBounds(), { padding: [24, 24] }); });
          list.appendChild(li);
        });
      }

      var profile = document.getElementById("elevation");
      if (profile) drawProfile(profile, m.points, map, m.km);
    }).catch(function (err) { console.error("GPX load failed", err); });
  }

  function drawProfile(box, points, map, exactKm) {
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
    var area = line + " L" + W + " " + H + " L0 " + H + " Z";

    box.innerHTML =
      '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" style="height:calc(100% - 20px)">' +
      '<path class="area" d="' + area + '"></path><path class="line" d="' + line + '"></path></svg>' +
      '<div class="cursor"></div><div class="readout"></div>' +
      '<span class="axis min">0 km · ' + fmt(minE) + "–" + fmt(maxE) + " m</span>" +
      '<span class="axis max">' + fmt(total * kmScale / 1000) + " km</span>";

    var cursor = box.querySelector(".cursor");
    var readout = box.querySelector(".readout");
    var marker = L.circleMarker([s[0].lat, s[0].lon], {
      radius: 8, color: "#1d2433", weight: 3, fillColor: "#f5b52e", fillOpacity: 1, interactive: false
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

  // ---------- route sketches on listing cards ----------

  function drawSketch(svg) {
    var urls = JSON.parse(svg.getAttribute("data-gpx"));
    loadTracks(urls).then(function (tracks) {
      var all = [];
      tracks.forEach(function (t) { all = all.concat(t.pts); });
      if (all.length < 2) return;
      var minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
      all.forEach(function (p) {
        minLat = Math.min(minLat, p.lat); maxLat = Math.max(maxLat, p.lat);
        minLon = Math.min(minLon, p.lon); maxLon = Math.max(maxLon, p.lon);
      });
      var kx = Math.cos(((minLat + maxLat) / 2) * Math.PI / 180);
      var w = (maxLon - minLon) * kx || 1e-6, h = (maxLat - minLat) || 1e-6;
      var scale = Math.min(200 / w, 150 / h);
      var ox = (200 - w * scale) / 2, oy = (150 - h * scale) / 2;
      function px(p) { return [(ox + (p.lon - minLon) * kx * scale).toFixed(1), (oy + (maxLat - p.lat) * scale).toFixed(1)]; }
      var out = tracks.map(function (t) {
        var stepT = Math.max(1, Math.ceil(t.pts.length / 400));
        var d = "";
        for (var i = 0; i < t.pts.length; i += stepT) d += (d ? "L" : "M") + px(t.pts[i]).join(" ");
        return '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>';
      });
      var a = px(all[0]), z = px(all[all.length - 1]);
      out.push('<circle cx="' + a[0] + '" cy="' + a[1] + '" r="4" fill="#fff" stroke="#1d2433" stroke-width="2" vector-effect="non-scaling-stroke"></circle>');
      out.push('<circle cx="' + z[0] + '" cy="' + z[1] + '" r="4" fill="#1d2433"></circle>');
      svg.innerHTML = out.join("");

      var kmEl = svg.closest(".card") && svg.closest(".card").querySelector("[data-km]");
      if (kmEl) kmEl.textContent = fmt(measure(tracks).km) + " km";
    }).catch(function (err) { console.error("GPX load failed", err); });
  }

  var mapEl = document.getElementById("ride-map");
  if (mapEl) initMap(mapEl);
  document.querySelectorAll("svg.route-sketch[data-gpx]").forEach(drawSketch);
})();
