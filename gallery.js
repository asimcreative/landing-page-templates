/* Scales each live preview so the 1280px-wide template fits its thumbnail exactly. */
(function () {
  "use strict";

  var RENDER_WIDTH = 1280;
  var thumbs = document.querySelectorAll("[data-thumb]");

  function fit(thumb) {
    thumb.style.setProperty("--scale", String(thumb.clientWidth / RENDER_WIDTH));
  }

  if ("ResizeObserver" in window) {
    var observer = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) { fit(entry.target); });
    });
    thumbs.forEach(function (thumb) { observer.observe(thumb); });
  } else {
    thumbs.forEach(fit);
    window.addEventListener("resize", function () { thumbs.forEach(fit); });
  }
})();
