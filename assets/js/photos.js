// Photo rows: give each photo a width proportional to its aspect ratio so that
// photos of a row share one height and are never cropped (see .photo-row in site.css).
(function () {
  function update(row) {
    var figs = row.querySelectorAll("figure");
    var sum = 0;
    figs.forEach(function (fig) {
      var img = fig.querySelector("img");
      var ar = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : 4 / 3;
      fig.style.setProperty("--ar", ar);
      sum += ar;
    });
    var photos = row.querySelector(".photos");
    photos.style.setProperty("--sum", sum);
    photos.style.setProperty("--gaps", (figs.length - 1) * 10 + "px");
  }

  document.querySelectorAll(".photo-row").forEach(function (row) {
    update(row);
    row.querySelectorAll("img").forEach(function (img) {
      if (!img.complete) img.addEventListener("load", function () { update(row); });
    });
  });
})();
