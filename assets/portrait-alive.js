(function () {
  var REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)");

  function wrap(img) {
    if (img.closest(".portrait-alive")) return img.closest(".portrait-alive");
    var parent = img.parentNode;
    if (!parent) return null;
    var frame = document.createElement("span");
    frame.className = "portrait-alive";
    frame.setAttribute("aria-hidden", "true");
    parent.insertBefore(frame, img);
    frame.appendChild(img);
    return frame;
  }

  function scheduleBlink(frame) {
    if (REDUCE.matches || !frame.classList.contains("is-alive")) return;
    var wait = 4800 + Math.random() * 6200;
    frame._blinkTimer = window.setTimeout(function () {
      if (REDUCE.matches || !frame.isConnected) return;
      frame.classList.add("is-blinking");
      window.setTimeout(function () {
        frame.classList.remove("is-blinking");
        scheduleBlink(frame);
      }, 180);
    }, wait);
  }

  function awaken(frame) {
    if (REDUCE.matches) return;
    // One frame after load so shimmer/layout settle first
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        frame.classList.add("is-alive");
        scheduleBlink(frame);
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
      if (frame._blinkTimer) {
        window.clearTimeout(frame._blinkTimer);
        frame._blinkTimer = null;
      }
      frame.classList.remove("is-blinking");
      if (REDUCE.matches) {
        frame.classList.remove("is-alive");
      } else if (frame.querySelector(".brand-mark")) {
        frame.classList.add("is-alive");
        scheduleBlink(frame);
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
