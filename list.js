(function () {
  const tabs = document.getElementById("category-tabs");
  const cards = Array.prototype.slice.call(document.querySelectorAll("#post-list .post-card"));
  const hint = document.getElementById("search-hint");
  const searchInput = document.getElementById("post-search");
  if (!tabs || !searchInput) return;

  const categories = ["全部"].concat(
    Array.from(new Set(cards.map(function (c) { return c.dataset.category || "其他"; })))
  );
  let activeCategory = "全部";
  let query = "";

  function renderTabs() {
    tabs.innerHTML = "";
    categories.forEach(function (cat) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab" + (cat === activeCategory ? " is-active" : "");
      btn.setAttribute("aria-pressed", cat === activeCategory ? "true" : "false");
      btn.textContent = cat;
      btn.addEventListener("click", function () {
        activeCategory = cat;
        renderTabs();
        apply();
      });
      tabs.append(btn);
    });
  }

  function apply() {
    const parts = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach(function (card) {
      const okCat = activeCategory === "全部" || (card.dataset.category || "其他") === activeCategory;
      const haystack = card.dataset.search || "";
      const okQuery = parts.every(function (p) { return haystack.indexOf(p) !== -1; });
      const hidden = window.BlogReadState && window.BlogReadState.isHidden(card.dataset.postId);
      const visible = okCat && okQuery && !hidden;
      card.style.display = visible ? "" : "none";
      if (visible) shown++;
    });
    if (hint) {
      if (query.trim() || activeCategory !== "全部") {
        hint.hidden = false;
        hint.textContent = "筛选出 " + shown + " 篇" +
          (activeCategory !== "全部" ? "（分类：" + activeCategory + "）" : "");
      } else {
        hint.hidden = true;
      }
    }
  }

  window.addEventListener("blog:read-state-changed", apply);

  const params = new URLSearchParams(location.search);
  const q0 = params.get("q");
  if (q0) { query = q0; searchInput.value = q0; }
  let timer = null;
  searchInput.addEventListener("input", function () {
    query = searchInput.value || "";
    clearTimeout(timer);
    timer = setTimeout(function () {
      const url = new URL(location.href);
      if (query.trim()) url.searchParams.set("q", query.trim());
      else url.searchParams.delete("q");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      apply();
    }, 120);
  });

  renderTabs();
  apply();
})();
