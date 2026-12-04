(function () {
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem("theme"); } catch (e) {}
  var theme = stored || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.setAttribute("data-theme", theme);

  function updateButton() {
    var btn = document.getElementById("theme-toggle");
    if (btn) btn.setAttribute("aria-label", root.getAttribute("data-theme") === "dark" ? "切换到浅色模式" : "切换到深色模式");
  }

  function syncGiscus(t) {
    var frames = document.querySelectorAll("iframe");
    frames.forEach(function (f) {
      try {
        if ((f.src || "").indexOf("giscus") !== -1) {
          f.contentWindow.postMessage({ giscus: { setTheme: t } }, "https://giscus.app");
        }
      } catch (e) {}
    });
  }

  window.toggleTheme = function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    updateButton();
    syncGiscus(next);
  };

  updateButton();
})();
