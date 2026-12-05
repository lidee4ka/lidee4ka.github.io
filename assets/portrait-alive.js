(function () {
  var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)");

  function wrap(img) {
    var existing = img.closest(".portrait-alive");
    if (existing) return existing;

    var parent = img.parentNode;
    if (!parent) return null;

    var frame = document.createElement("span");
    frame.className = "portrait-alive";
    frame.setAttribute("aria-hidden", "true");

    var scene = document.createElement("span");
    scene.className = "portrait-alive__scene";

    img.classList.add("portrait-alive__torso");

    var head = img.cloneNode(false);
    head.className = "portrait-alive__head";
    head.removeAttribute("id");
    head.removeAttribute("fetchpriority");
    head.loading = "eager";
    head.alt = "";
    head.setAttribute("aria-hidden", "true");
    head.decoding = img.decoding || "async";
    if (img.currentSrc) head.src = img.currentSrc;
    else if (img.src) head.src = img.src;

    parent.insertBefore(frame, img);
    frame.appendChild(scene);
    scene.appendChild(img);
    scene.appendChild(head);

    return frame;
  }

  function awaken(frame) {
    if (REDUCE.matches) return;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        frame.classList.add("is-alive");
      });
    });
  }

  function bind(img) {
    var frame = wrap(img);
    if (!frame) return;

    var start = function () {
      awaken(frame);
    };

    if (img.complete && img.naturalWidth > 0) {
      start();
      return;
    }

    var onLoad = function () {
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onErr);
      start();
    };
    var onErr = function () {
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onErr);
    };
    img.addEventListener("load", onLoad);
    img.addEventListener("error", onErr);
  }

  function onReduceChange() {
    var frames = document.querySelectorAll(".portrait-alive");
    for (var i = 0; i < frames.length; i++) {
      var frame = frames[i];
      if (REDUCE.matches) {
        frame.classList.remove("is-alive");
      } else if (frame.querySelector(".portrait-alive__torso, .brand-mark")) {
        frame.classList.add("is-alive");
      }
    }
  }

  function init() {
    var imgs = document.querySelectorAll("img.brand-mark");
    for (var i = 0; i < imgs.length; i++) bind(imgs[i]);
    if (typeof REDUCE.addEventListener === "function") {
      REDUCE.addEventListener("change", onReduceChange);
    } else if (typeof REDUCE.addListener === "function") {
      REDUCE.addListener(onReduceChange);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
