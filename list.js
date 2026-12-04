(function () {
  const site = window.SITE || { title: "码栈研说", lede: "" };
  document.title = site.title + " · AI 时代运维开发手记";

  const nav = document.getElementById("nav");
  if (nav) {
    (site.nav || []).forEach(function (item) {
      const a = el("a", { href: item.href, class: "nav-link" }, [item.label]);
      if (item.href && /^https?:/.test(item.href)) {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener");
      }
      nav.append(a);
    });
  }

  const lede = document.getElementById("hero-lede");
  if (lede) lede.textContent = site.lede || "";

  const posts = (window.POSTS || []).slice().sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  });

  const categories = ["全部"].concat(
    Array.from(new Set(posts.map(function (p) { return p.category || "其他"; })))
  );
  let activeCategory = "全部";
  let query = "";

  const tabs = document.getElementById("category-tabs");
  const list = document.getElementById("post-list");
  const hint = document.getElementById("search-hint");
  const count = document.getElementById("post-count");
  const searchInput = document.getElementById("post-search");

  function haystack(post) {
    return [post.title, post.summary, post.category, (post.tags || []).join(" ")]
      .join(" ").toLowerCase();
  }

  function filtered() {
    const q = query.trim().toLowerCase();
    const parts = q ? q.split(/\s+/) : [];
    return posts.filter(function (post) {
      if (activeCategory !== "全部" && (post.category || "其他") !== activeCategory) return false;
      if (!parts.length) return true;
      const text = haystack(post);
      return parts.every(function (p) { return text.indexOf(p) !== -1; });
    });
  }

  function renderTabs() {
    if (!tabs) return;
    tabs.innerHTML = "";
    categories.forEach(function (cat) {
      const btn = el("button", {
        type: "button",
        class: "tab" + (cat === activeCategory ? " is-active" : ""),
        "aria-pressed": cat === activeCategory ? "true" : "false",
      }, [cat]);
      btn.addEventListener("click", function () {
        activeCategory = cat;
        renderTabs();
        renderList();
      });
      tabs.append(btn);
    });
  }

  function renderList() {
    if (!list) return;
    list.innerHTML = "";
    const items = filtered();
    if (count) count.textContent = "共 " + posts.length + " 篇";
    if (hint) {
      if (query.trim() || activeCategory !== "全部") {
        hint.hidden = false;
        hint.textContent = "筛选出 " + items.length + " 篇" +
          (activeCategory !== "全部" ? "（分类：" + activeCategory + "）" : "");
      } else {
        hint.hidden = true;
      }
    }
    if (!items.length) {
      const msg = !posts.length
        ? "文章正在整理中，稍后更新。"
        : "没有匹配的文章，换个关键词或分类试试。";
      list.append(el("p", { class: "empty" }, [msg]));
      return;
    }
    items.forEach(function (post) {
      const tagRow = el("div", { class: "card-tags" },
        (post.tags || []).slice(0, 3).map(function (t) {
          return el("span", { class: "chip" }, [t]);
        })
      );
      const meta = el("div", { class: "card-meta" }, [
        el("span", { class: "cat-badge" }, [post.category || "其他"]),
        el("time", { datetime: post.date }, [post.date]),
        post.readTime ? el("span", { class: "read-time" }, [post.readTime]) : null,
      ]);
      const card = el("a", {
        class: "post-card",
        href: "post.html?id=" + encodeURIComponent(post.id),
      }, [
        meta,
        el("h3", { class: "card-title" }, [post.title]),
        post.summary ? el("p", { class: "card-summary" }, [post.summary]) : null,
        tagRow,
      ]);
      list.append(card);
    });
  }

  if (searchInput) {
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
        renderList();
      }, 120);
    });
  }

  renderTabs();
  renderList();
})();
