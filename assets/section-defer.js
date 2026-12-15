/**
 * Progressive section deferral for the product CV.
 * - HTML stays in the document (works without JS).
 * - IntersectionObserver warms lazy images ~2 viewports ahead.
 * - After a short linger / idle, remaining section images prefetch.
 */
(function () {
  var LINGER_MS = 2800;
  var warmed = Object.create(null);

  function srcOf(img) {
    return img.currentSrc || img.getAttribute("src") || "";
  }

  function warm(root) {
    if (!root || !root.querySelectorAll) return;
    var imgs = root.querySelectorAll('img[loading="lazy"][src]');
    for (var i = 0; i < imgs.length; i++) {
      var src = srcOf(imgs[i]);
      if (!src || warmed[src]) continue;
      warmed[src] = 1;
      var pre = new Image();
      pre.decoding = "async";
      pre.src = src;
    }
  }

  function sections() {
    return document.querySelectorAll("[data-defer-section]");
  }

  function warmAll() {
    var list = sections();
    for (var i = 0; i < list.length; i++) warm(list[i]);
  }

  function initObserver() {
    var list = sections();
    if (!list.length) return;

    if (!("IntersectionObserver" in window)) {
      warmAll();
      return;
    }

    var near = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (!entry.isIntersecting) continue;
          var el = entry.target;
          el.setAttribute("data-defer-ready", "1");
          warm(el);
          near.unobserve(el);
        }
      },
      { root: null, rootMargin: "200% 0px", threshold: 0.01 }
    );

    for (var j = 0; j < list.length; j++) near.observe(list[j]);
  }

  function scheduleLingerPrefetch() {
    var ran = false;
    function run() {
      if (ran) return;
      ran = true;
      warmAll();
    }
    setTimeout(run, LINGER_MS);
    if ("requestIdleCallback" in window) {
      requestIdleCallback(run, { timeout: LINGER_MS + 1500 });
    }
  }

  function markAsyncDecode() {
    var imgs = document.querySelectorAll('img[loading="lazy"]');
    for (var i = 0; i < imgs.length; i++) {
      if (!imgs[i].hasAttribute("decoding")) imgs[i].setAttribute("decoding", "async");
    }
  }

  function start() {
    markAsyncDecode();
    initObserver();
    scheduleLingerPrefetch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
