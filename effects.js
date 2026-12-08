(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  function setupReveal() {
    var targets = [];
    var groups = [
      ".hero-badge",
      ".hero-title",
      ".hero-lede",
      ".hero-topics > *",
      ".section-head",
      ".topic-card",
      ".filters",
      ".search-hint",
      "#post-list .post-card",
      ".card",
      ".episode",
      ".season",
      ".section-title",
      ".site-header h1",
      ".site-header .subtitle",
      ".site-header .notice",
      ".page-header > *",
      ".channels a",
      ".page-footer p",
      ".back",
      ".btn",
      ".article-meta",
      ".article-title",
      ".article-lead",
      ".article-tags",
      ".article-body > *",
      ".post-nav-item",
      "#comments",
      ".site-footer p"
    ];

    groups.forEach(function (selector) {
      Array.prototype.forEach.call(document.querySelectorAll(selector), function (el) {
        if (targets.indexOf(el) === -1) targets.push(el);
      });
    });

    if (!targets.length) return;

    targets.forEach(function (el, index) {
      el.classList.add("reveal");
      el.style.setProperty("--reveal-delay", Math.min(index * 45, 420) + "ms");
    });

    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    targets.forEach(function (el) { observer.observe(el); });
  }

  function setupProgress() {
    var bar = document.getElementById("scroll-progress");
    if (!bar) return;

    var ticking = false;
    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var value = max > 0 ? doc.scrollTop / max : 0;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, value)) + ")";
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });

    update();
  }

  function setupCursorGlow() {
    var glow = document.getElementById("cursor-glow");
    if (!glow || !window.matchMedia("(pointer: fine)").matches) return;

    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight / 2;
    var currentX = targetX;
    var currentY = targetY;
    var frame = null;

    function loop() {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      glow.style.left = currentX + "px";
      glow.style.top = currentY + "px";

      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        frame = requestAnimationFrame(loop);
      } else {
        frame = null;
      }
    }

    window.addEventListener("pointermove", function (event) {
      targetX = event.clientX;
      targetY = event.clientY;
      glow.classList.add("is-on");
      if (!frame) frame = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener("pointerleave", function () {
      glow.classList.remove("is-on");
    });
  }

  function setupCardTilt() {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    var cards = document.querySelectorAll("#post-list .post-card, .card, .episode, .topic-card");
    Array.prototype.forEach.call(cards, function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        var rotateX = (-py * 2.2).toFixed(2);
        var rotateY = (px * 2.2).toFixed(2);
        card.style.transform =
          "perspective(900px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) translateY(-4px)";
      });

      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  function setupThemeFlash() {
    var button = document.getElementById("theme-toggle");
    if (!button || !document.body.animate) return;

    button.addEventListener("click", function () {
      document.body.animate(
        [{ opacity: 0.82 }, { opacity: 1 }],
        { duration: 260, easing: "ease-out" }
      );
    });
  }

  function init() {
    setupReveal();
    setupProgress();
    setupCursorGlow();
    setupCardTilt();
    setupThemeFlash();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
