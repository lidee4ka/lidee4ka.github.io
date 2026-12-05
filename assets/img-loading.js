(function () {
  function done(slot, img) {
    img.classList.add("is-loaded");
    slot.classList.remove("is-loading");
    slot.classList.add("is-ready");
  }

  function wrap(img) {
    if (img.closest(".img-slot") || img.closest(".lightbox")) return null;
    var parent = img.parentNode;
    if (!parent) return null;

    var slot = document.createElement("span");
    slot.className = "img-slot is-loading";
    slot.setAttribute("aria-hidden", "true");

    // Preserve phone positioning classes on the slot (layout lives on .phone)
    if (img.classList.contains("phone")) {
      slot.className = img.className + " img-slot is-loading";
      img.className = "";
    }

    var w = img.getAttribute("width");
    var h = img.getAttribute("height");
    if (w && h) {
      slot.style.aspectRatio = String(Number(w) / Number(h));
    }

    parent.insertBefore(slot, img);
    slot.appendChild(img);
    return slot;
  }

  function bind(img) {
    var slot = wrap(img);
    if (!slot) {
      if (img.complete && img.naturalWidth) img.classList.add("is-loaded");
      return;
    }

    if (img.complete && img.naturalWidth > 0) {
      done(slot, img);
      return;
    }

    var onLoad = function () {
      done(slot, img);
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onErr);
    };
    var onErr = function () {
      slot.classList.remove("is-loading");
      slot.classList.add("is-error");
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onErr);
    };
    img.addEventListener("load", onLoad);
    img.addEventListener("error", onErr);
  }

  function init() {
    var imgs = document.querySelectorAll('img[loading="lazy"]');
    for (var i = 0; i < imgs.length; i++) bind(imgs[i]);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
